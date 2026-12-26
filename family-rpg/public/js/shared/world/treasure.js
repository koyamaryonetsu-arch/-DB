// 宝の地図（せかいの しくみ）: 手に入れる・ほる・洞窟に 入る／出る・洞窟の 主・ごほうび
// データと 洞窟の 形は data/treasure.js と maps/treasure-cave.js
import { MAPS, isBlocked, tileAt, POS, PLACES } from '../maps/index.js';
import { SEA_POS } from '../maps/sea.js';
import { SEA_PLACES } from '../maps/ch2.js';
import { caveLeft } from '../maps/treasure-cave.js';
import { TILE_INFO } from '../tiles.js';
import { makeRng } from '../rng.js';
import { MONSTERS } from '../data/monsters.js';
import { TM_HOOKS } from '../data/story-tm.js';
import { PAST_PLACES } from '../data/past-places.js';
import { TM_REGION, tmOpenRegions, tmRegionWeight, tmRegionOpen } from '../data/treasure-regions.js';
import { FIXED_ENCOUNTERS } from '../data/encounters.js';
import { ScriptRun } from './scripts.js';
import { partyOf } from './party.js';
import {
  TM_MAX, TM_THEMES, caveInfo, tmTitle, floorMapId, parseFloorId, isTreasureMapId, clearedFlag, foundFlag, seed36, bossLvOf, tmBossPowOf,
  mapDropRate, dropMapLevel, nextMapLevel, repairTreasureMaps, tmLvCap, tmFlagsOf, tmBossNextRate,
} from '../data/treasure.js';
// 第117回 T班: 新しい 主の せりふ（data/monsters-tm2.js）
import { TM2_BOSS_LINES } from '../data/monsters-tm2.js';

import { ensureTmClears, addTmClear } from '../data/casino-tier.js';

const HUNTER = '宝探しのダイゴ';
// 第117回 T班: 持てる 地図は 99まい（TM_MAX）。いっぱいの 時は もう 持てない（第75回の あずかり・第89回の その場で えらぶ まどは なくした）
const FULL_TEXT = 'しかし、地図がいっぱいで、もう持てない…\n（いらない地図は、メニューの「道具」で捨てられる）';

// ───────────── ほる 場所 ─────────────
// 地方ごとの 行ける 地面（data/treasure-regions.js の ground）。町・村・たいせつな 場所の そばは えらばない
//   has … フラグを しらべる かんすう。ない ときは 道が ぜんぶ 開いて いる と みる
//   第142回 T: gates の 地方（シロガネ・コガネ など）は、その 人が 今 行ける 所だけ（とざされた 道の 先は えらばない）
const spotCache = new Map();
const SPOT_CACHE_MAX = 60;
const allOpen = () => true;

function startOf(region, m) {
  if (region.map === 'sea') return [Math.floor(SEA_POS.arrive.x), Math.floor(SEA_POS.arrive.y)];
  if (region.map === 'overworld') return POS.villagePlaza;
  return region.start || m.timeHome;
}
// 道の しかけの フラグ（時こくで かわる '@am' などは のぞく）
const gateFlagCache = {};
function gateFlagsOf(m) {
  if (gateFlagCache[m.id]) return gateFlagCache[m.id];
  const out = new Set();
  for (const g of m.gates || []) {
    if (g.tm) continue;
    if (g.flag && g.flag[0] !== '@') out.add(g.flag);
    for (const [f] of g.levels || []) out.add(f);
  }
  return (gateFlagCache[m.id] = [...out]);
}
// 地方の うち 町・里の わく（少し ひろげて さける）
function townRects(mapId) {
  if (mapId === 'overworld') return Object.values(PLACES).map((p) => [p.x, p.y, p.w, p.h]);
  if (mapId === 'sea') return []; // 海の 港は zoneAt（isle だけ）で さける（前の まま）
  return [...Object.values(SEA_PLACES), ...Object.values(PAST_PLACES)]
    .filter((p) => p.map === mapId && p.rect && p.rect[2] * p.rect[3] < MAPS[mapId].w * MAPS[mapId].h * 0.4).map((p) => p.rect);
}
const zoneOk = (region, m, x, y) => (region.zone ? region.zone(m.zoneAt(x, y)) : !m.zoneAt(x, y).startsWith('safe'));

function spotCandidates(mapId, has = null) {
  const region = TM_REGION[mapId];
  const m = region && MAPS[mapId];
  if (!m) return [];
  const flags = region.gates && has ? gateFlagsOf(m).filter((f) => has(f)) : null;
  const key = `${mapId}|${flags ? `=${flags.join(',')}` : '全部'}`;
  if (spotCache.has(key)) return spotCache.get(key);
  // 海は 嵐の うずの 中（嵐の島）を のぞく。ほかは（フラグを しらべない ときは）道が 開いた あと
  const open = flags ? new Set(flags) : null;
  const hasFlag = mapId === 'sea' ? () => false : open ? (f) => open.has(f) : allOpen;
  const start = startOf(region, m);
  const seen = new Uint8Array(m.w * m.h);
  const q = [start];
  seen[start[1] * m.w + start[0]] = 1;
  const out = [];
  const ground = new Set(region.ground);
  const marks = [
    ...m.warps.map((w) => [w.x, w.y, 4]), ...(m.signs || []).map((s) => [s.x, s.y, 3]), ...m.chests.map((c) => [c.x, c.y, region.chestR ?? 3]),
    ...m.npcs.map((n) => [Math.floor(n.x), Math.floor(n.y), 4]), ...(m.sparkles || []).map((s) => [s.x, s.y, 1]),
    // 第142回 T: 新しい 地方では、しかけ・調べる 所の そばも さける
    ...(region.gates || region.fly ? [...(m.actions || []).filter((a) => Number.isFinite(a.x)).map((a) => [a.x, a.y, 2]), ...(m.gates || []).filter((g) => !g.tm).map((g) => [g.x, g.y, 1])] : []),
  ];
  const near = new Uint8Array(m.w * m.h);
  for (const [mx, my, r] of marks) for (let y = Math.max(0, my - r); y <= Math.min(m.h - 1, my + r); y++) for (let x = Math.max(0, mx - r); x <= Math.min(m.w - 1, mx + r); x++) near[y * m.w + x] = 1;
  const places = townRects(mapId);
  const good = (x, y) => ground.has(tileAt(m, x, y)) && zoneOk(region, m, x, y)
    && !places.some(([px, py, pw, ph]) => x >= px - 3 && y >= py - 3 && x < px + pw + 3 && y < py + ph + 3)
    && !near[y * m.w + x] && !isBlocked(m, x, y + 1, hasFlag) && (mapId !== 'sand_sea' || !TILE_INFO[tileAt(m, x, y + 1)]?.sail);
  while (q.length) {
    const [x, y] = q.pop();
    if (good(x, y)) out.push([x, y]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 1 || ny < 1 || nx >= m.w - 1 || ny >= m.h - 1 || seen[ny * m.w + nx]) continue;
      if (isBlocked(m, nx, ny, hasFlag)) continue;
      seen[ny * m.w + nx] = 1;
      q.push([nx, ny]);
    }
  }
  // 空から どこへでも おりられる 地方（雲の上）は、はなれた 島も
  if (region.fly) for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if (!seen[y * m.w + x] && !isBlocked(m, x, y, hasFlag) && good(x, y)) out.push([x, y]);
  out.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  if (spotCache.size >= SPOT_CACHE_MAX) spotCache.delete(spotCache.keys().next().value);
  spotCache.set(key, out);
  return out;
}

// seed から ほる 場所を きめる（avoid … ほかの 地図の 場所の そばは さける / has … その 人の フラグ。ない ときは 道が ぜんぶ 開いて いる と みる）
export function pickDigSpot(seed, mapId, avoid = [], has = null) {
  const list = spotCandidates(mapId, has);
  if (!list.length) return null;
  const r = makeRng((seed ^ 0x2c1b3c6d) >>> 0);
  let pick = null;
  for (let i = 0; i < 24; i++) {
    const [x, y] = list[Math.floor(r.next() * list.length)];
    pick = { map: mapId, x, y };
    if (!avoid.some((a) => a.map === mapId && Math.abs(a.x - x) + Math.abs(a.y - y) < 8)) break;
  }
  return pick;
}

// その 場所で まだ ほれるか（ほかの 人が マップを かえて、たてものが 建った ときなど）
function spotOk(tm) {
  const m = MAPS[tm.map], region = TM_REGION[tm.map];
  if (!m || !region || tm.x < 0 || tm.y < 0 || tm.x >= m.w || tm.y >= m.h) return false;
  if (!region.ground.includes(tileAt(m, tm.x, tm.y))) return false;
  return region.zone && tm.map !== 'sea' ? region.zone(m.zoneAt(tm.x, tm.y)) : !m.zoneAt(tm.x, tm.y).startsWith('safe');
}

// ───────────── どの 地方の 地図か（第142回 T）─────────────
const hasOf = (c) => (f) => !!c?.flags?.[f];
const COUNT_MAX = 3; // もう 持って いる 地図を 移す 時に、ミドリナ地方に のこす 数

// まだ 見つけて いない 地図の 数（地方ごと）
export function openMapCounts(c) {
  const out = {};
  for (const t of c?.treasureMaps || []) if (t && !t.found) out[t.map] = (out[t.map] || 0) + 1;
  return out;
}

// 新しい 地図の 地方を seed で きめる。もう 行ける 地方の うち、まだ 見つけて いない 地図が 少ない 地方ほど えらばれやすい
//   regions … 候補（ない ときは その 人が 行ける 地方の 全部）
export function pickRegion(c, seed, regions = tmOpenRegions(c?.flags), has = hasOf(c)) {
  const counts = openMapCounts(c);
  const list = regions.filter((r) => spotCandidates(r.map, has).length).map((r) => ({ map: r.map, w: tmRegionWeight(r, counts[r.map]) }));
  if (!list.length) return null;
  return makeRng((seed ^ 0x71d3a5b9) >>> 0).weighted(list).map;
}

// ───────────── 地図を もらう・捨てる ─────────────
// plain … ふつうの 地図だけ（金の 地図・謎の 地図に しない。宝探しのダイゴの はじめの 地図）
function newSeed(world, c, plain = false) {
  const have = new Set((c.treasureMaps || []).map((t) => t.seed));
  for (let i = 0; i < 200; i++) {
    const s = Math.floor(world.rng.next() * 0x7fffffff);
    if (have.has(s)) continue;
    if (plain) {
      const f = tmFlagsOf(s);
      if (f.gold || f.mystery) continue;
    }
    return s;
  }
  return Math.floor(world.rng.next() * 0x7fffffff);
}

// 地図を 1まい わたす。返すのは 新しい 地図。いっぱい（99まい）の ときは null
// 第117回: 金の 地図・謎の 地図は seed で きまる（data/treasure.js の tmFlagsOf。1わりずつ）
export function grantTreasureMap(world, c, { lv = 1, map = null, plain = false } = {}) {
  c.treasureMaps = Array.isArray(c.treasureMaps) ? c.treasureMaps : [];
  if (c.treasureMaps.length >= TM_MAX) return null;
  const seed = newSeed(world, c, plain);
  // 第142回 T: 場所は もう 行ける 地方から かたよらない ように（前は ミドリナ地方と 風の海だけ）
  const mapId = map || pickRegion(c, seed) || 'overworld';
  const spot = pickDigSpot(seed, mapId, c.treasureMaps, hasOf(c));
  if (!spot) return null;
  // 第80回 C: 地図の レベルは その キャラの 上限まで（第8章クリアの 前は 45。data/treasure.js の tmLvCap）
  const rec = { id: seed36(seed), seed, lv: Math.max(1, Math.min(tmLvCap(c), Math.floor(lv))), map: spot.map, x: spot.x, y: spot.y, found: false, cleared: false, at: world.now() };
  c.treasureMaps.push(rec);
  world.markDirty();
  return rec;
}

// 地図を 手に入れた 時の 文（金の 地図は「金色に 光っている！」）
function gotLines(name, rec) {
  const gold = tmFlagsOf(rec.seed).gold;
  return [`${name}は宝の地図を見つけた！\n（${tmTitle(rec)}）`, ...(gold ? ['なんと！\nこの地図は、金色に光っている！'] : [])];
}

// その 地図を 今 捨てられるか（今 いる 洞窟の 地図は だめ。主の フラグが 消えて、主が また あらわれる ため）
function canDiscard(s, rec) {
  return !(MAPS[s.map]?.tm && parseFloorId(s.map)?.seed === rec.seed);
}

// その 地図の 洞窟の 中に 今 いる 人
const inCave = (world, seed) => [...(world?.sessions?.values?.() || [])].filter((x) => x.inWorld && x.map && MAPS[x.map]?.tm && parseFloorId(x.map)?.seed === seed);

// 地図を 手ばなす。world … 家族の 中に 同じ 地図を 持つ 人・洞窟の 中に いる 人が いるかを しらべる
//   第142回 T: その 人たちと また 同じ 洞窟に 入れる ので、宝箱の きろくは のこす（無くしてから もう 1回 開ける 抜け道を ふさぐ）。
//   中に まだ 人が いる ときは 主の フラグも のこす（中の 人の 前で 主が また あらわれない ように。あとの ログインで 消える）
export function removeTreasureMap(c, id, world = null) {
  const list = Array.isArray(c.treasureMaps) ? c.treasureMaps : [];
  const rec = list.find((t) => t.id === id);
  if (!rec) return null;
  c.treasureMaps = list.filter((t) => t !== rec);
  // その 地図の 宝箱・フラグ・地図の きろくを わすれる（セーブが ふえすぎない ように）
  const key = seed36(rec.seed);
  const mine = (k) => k.startsWith(`tm_${key}_`) || k === `tmc_${key}` || k === `tmf_${key}`;
  const inside = inCave(world, rec.seed).length > 0;
  const shared = inside || holdersOf(world, c, rec.seed).length > 0;
  for (const obj of [shared ? null : c.chests, inside ? null : c.flags, c.explored]) for (const k of Object.keys(obj || {})) if (mine(k)) delete obj[k];
  return rec;
}

// 同じ 地図（seed）を 持つ ほかの 家族 [{ c, rec }]
function holdersOf(world, c, seed) {
  const out = [];
  for (const o of Object.values(world?.data?.characters || {})) {
    if (!o || o === c || o.id === c.id) continue;
    const rec = Array.isArray(o.treasureMaps) && o.treasureMaps.find((t) => t && t.seed === seed);
    if (rec) out.push({ c: o, rec });
  }
  return out;
}

// 持っていない 地図の 洞窟の フラグと、主を たおした（持っていない）洞窟の 地図の きろくを わすれる（セーブが ふえすぎない ように）
// 宝箱は のこす（手伝った 洞窟の 宝箱を 何回も 開けない ように）
export function pruneTreasureData(c) {
  const list = c.treasureMaps || [];
  const held = new Set(list.map((t) => seed36(t.seed)));
  const active = new Set(list.filter((t) => !t.cleared).map((t) => seed36(t.seed)));
  for (const k of Object.keys(c.flags || {})) {
    if ((k.startsWith('tmc_') || k.startsWith('tmf_')) && !held.has(k.slice(4))) delete c.flags[k];
  }
  for (const k of Object.keys(c.explored || {})) if (k.startsWith('tm_') && !active.has(k.slice(3).split('_')[0])) delete c.explored[k];
}

// ログインの ときに ととのえる（world.js の normalizeChar）
export function normalizeTreasure(c) {
  repairTreasureMaps(c); // 第117回: 前の あずかりの 地図も ここで 持って いる 地図に 入る
  if (!c.treasureMaps) return;
  for (const tm of c.treasureMaps) {
    // 同じ 地図を 持つ 家族と クリアした 時、見つけた しるしが 立たず、自分の 階段が 出なかった（前の セーブの 直し）
    if (tm.found && c.flags) c.flags[foundFlag(tm.seed)] = true;
    if (tm.found || spotOk(tm)) continue;
    const s = pickDigSpot(tm.seed, tm.map, c.treasureMaps.filter((x) => x !== tm), hasOf(c));
    if (s) Object.assign(tm, { x: s.x, y: s.y });
  }
  pruneTreasureData(c);
}

// ───────────── 第142回 T: 前から 持って いる 地図を ほかの 地方へ 移す（1回だけ）─────────────
// まだ 見つけて いない 地図が ミドリナ地方に 4まい 以上 ある 人は、3まいを こえる 分（新しい ほうから）を 行ける 地方へ
//   ・同じ 地図を 持つ 家族も いっしょに 同じ 場所へ（だれかが もう ほった 地図・だれかが 中に いる 洞窟は 動かさない）
//   ・みんなが 行ける 地方だけ。ほかの 地方へ まだ 行けない 人は、行ける ように なってから
export const SPREAD_FLAG = 'tm_spread';
export function spreadTreasureMaps(world, c) {
  if (!c?.flags || c.flags[SPREAD_FLAG]) return 0;
  const list = Array.isArray(c.treasureMaps) ? c.treasureMaps : [];
  const away = (flags) => tmOpenRegions(flags).filter((r) => r.map !== 'overworld');
  if (!away(c.flags).length) return 0;
  c.flags[SPREAD_FLAG] = true;
  world.markDirty();
  const home = list.filter((t) => !t.found && t.map === 'overworld');
  let over = home.length - COUNT_MAX, moved = 0;
  for (const rec of home.reverse()) {
    if (over <= 0) break;
    const others = holdersOf(world, c, rec.seed);
    const posIn = (o) => [o.pos, o.soloPos].some((p) => parseFloorId(p?.map)?.seed === rec.seed);
    if (others.some((o) => o.rec.found) || [c, ...others.map((o) => o.c)].some(posIn) || inCave(world, rec.seed).length) continue;
    const all = [c, ...others.map((o) => o.c)];
    const has = (f) => all.every((x) => !!x.flags?.[f]);
    const regions = away(c.flags).filter((r) => all.every((x) => tmRegionOpen(r, x.flags)));
    // 家族が 先に 移して いたら、同じ 場所へ（その 地方へ 行ける とき）
    const done = others.map((o) => o.rec).find((t) => t.moved && regions.some((r) => r.map === t.map));
    const map = done ? done.map : pickRegion(c, rec.seed, regions, has);
    const spot = done || (map && pickDigSpot(rec.seed, map, list.filter((t) => t !== rec), has));
    if (!spot) continue;
    for (const [who, t] of [[c, rec], ...others.map((o) => [o.c, o.rec])]) {
      if (t.map === spot.map && t.x === spot.x && t.y === spot.y) continue;
      Object.assign(t, { map: spot.map, x: spot.x, y: spot.y, moved: true });
      who.tmNote = { ...(who.tmNote || {}), [spot.map]: (who.tmNote?.[spot.map] || 0) + 1 };
    }
    over--;
    moved++;
  }
  return moved;
}

// 世界に 入った とき（world.js の onPlay。enter を 送る 前）
//   pos … セーブに あった 場所（宝の洞窟の 中で 終わって、外から 始まる 人にも「地図をどうする？」を 聞く）
export function treasureOnPlay(world, s, pos = null) {
  spreadTreasureMaps(world, s.char);
  if (pos?.map !== s.map) askOnLeave(world, s, pos?.map, s.map, false);
}

// 移した 知らせ（1回だけ。手が あいて いる とき。world.js の tick から）
export function checkTreasureNote(world, s) {
  const c = s.char;
  if (!c?.tmNote || s.busy || s.away || s.flying || (s.reading && s.invuln > 0)) return;
  const note = c.tmNote;
  delete c.tmNote;
  world.markDirty();
  const rows = Object.entries(note).filter(([id, n]) => MAPS[id] && n > 0);
  if (!rows.length) return;
  const total = rows.reduce((a, [, n]) => a + n, 0);
  new ScriptRun(world, s, [s], [
    ['sfx', 'sparkle'],
    ['say', null, `宝の地図が光って、絵が変わった！\n（ミドリナ地方に集まりすぎていた地図${total}まいの場所が、ほかの地方に移った）`],
    ...chunk(rows.map(([id, n]) => `${MAPS[id].name}：${n}まい`), 3).map((l) => ['say', null, l.join('\n')]),
    ['say', null, '（どこの地図かは、メニューの「道具」の「宝の地図」で見られる）'],
  ], {}).start();
}
const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

// ───────────── 洞窟の 出入り ─────────────
// 地上の 出口（地図の 場所の 1つ下。だめなら まわりの 歩ける ところ）
function exitPoint(spot) {
  const m = MAPS[spot.map];
  if (!m) return { map: 'overworld', x: POS.villagePlaza[0] + 0.5, y: POS.villagePlaza[1] + 0.5 };
  const ok = (x, y) => !isBlocked(m, x, y, () => true) && !TILE_INFO[tileAt(m, x, y)]?.water && !TILE_INFO[tileAt(m, x, y)]?.sail;
  for (const [dx, dy] of [[0, 1], [0, 0], [-1, 1], [1, 1], [-1, 0], [1, 0]]) {
    if (ok(spot.x + dx, spot.y + dy)) return { map: spot.map, x: spot.x + dx + 0.5, y: spot.y + dy + 0.5 };
  }
  for (let r = 2; r < 8; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (ok(spot.x + dx, spot.y + dy)) return { map: spot.map, x: spot.x + dx + 0.5, y: spot.y + dy + 0.5 };
    }
  }
  return { map: spot.map, x: spot.x + 0.5, y: spot.y + 0.5 };
}

// 洞窟の 中の セーブの 場所（ログインしなおし）。かべの 中なら 入り口へ、わからない 洞窟なら 地上の 地図の 場所へ
export function fixTreasurePos(pos) {
  const m = MAPS[pos.map];
  if (m?.tm) {
    const inside = Number.isFinite(pos.x) && Number.isFinite(pos.y) && pos.x >= 0 && pos.y >= 0 && pos.x < m.w && pos.y < m.h;
    if (inside && !isBlocked(m, Math.floor(pos.x), Math.floor(pos.y), () => false)) return pos;
    return { map: pos.map, x: m.tm.arrive.x, y: m.tm.arrive.y, dir: 'down' };
  }
  const p = parseFloorId(pos.map);
  if (!p || !MAPS[p.spot.map]) return null;
  return { ...exitPoint(p.spot), dir: 'down' };
}

// 洞窟の 外の 出口（みちびきの糸。world/escape.js）。宝の洞窟で ないと null
export function treasureExitPoint(mapId) {
  const p = parseFloorId(mapId);
  return p ? { ...exitPoint(p.spot), dir: 'down' } : null;
}

// 第142回 T: 洞窟から 外へ 出た（どの 出方でも。world.js の placeSession・onPlay から）
//   主を たおした 洞窟の 地図を 持って いれば、しるし（ask）を つける → 画面が「この地図をどうする？」を 1回だけ 聞く（ui/treasure.js の updateTreasureAsk）
//   「残す」を えらんだ 地図（keep）は もう 聞かない。家族と 入った ときは、同じ 地図を 持つ 人 それぞれに
function askOnLeave(world, s, from, to, tell = true) {
  if (!isTreasureMapId(from) || isTreasureMapId(to)) return;
  const seed = parseFloorId(from)?.seed;
  const rec = (s.char?.treasureMaps || []).find((t) => t.seed === seed);
  if (!rec?.cleared || rec.keep || rec.ask) return;
  rec.ask = true;
  world.markDirty();
  if (tell) world.sendSelf(s);
}
export const noteTreasureMove = (world, s, toMap) => askOnLeave(world, s, s.map, toMap);

function moveParty(world, s, to) {
  const from = { map: s.map, x: s.x, y: s.y };
  world.placeSession(s, to.map, to.x, to.y, to.dir || 'down', true);
  world.warpFollowers(s, from.map, from.x, from.y, { dir: 'down', ...to });
  world.broadcastPlayers();
}

async function enterCave(run, rec) {
  const r = await run.flush();
  if (r.aborted) return;
  const m = MAPS[floorMapId(rec, 1)];
  if (!m) return;
  moveParty(run.world, run.init, { map: m.id, x: m.tm.arrive.x, y: m.tm.arrive.y, dir: 'down' });
  // 第117回: 謎の 地図は 入ると テーマが 分かる（known）
  const cave = caveInfo(rec.seed, rec.lv);
  if (cave.mystery && !rec.known) {
    rec.known = true;
    run.world.markDirty();
    run.batch.push(['sfx', 'sparkle'], ['say', null, `謎の地図の洞窟は…\n「${cave.caveName}」だった！（${TM_THEMES[cave.theme].label}の${TM_THEMES[cave.theme].place}）`]);
  }
}

// しらべる（A）: 地図の 場所の そばなら ほる。手伝っている ときは リーダーの 地図
export function tryTreasureDig(world, s, tx, ty) {
  const owner = world.hostOf(s) || s;
  const list = owner.char?.treasureMaps;
  if (!Array.isArray(list) || !list.length) return false;
  for (const rec of list) {
    if (rec.map !== s.map) continue;
    const near = (rec.x === tx && rec.y === ty) || Math.hypot(rec.x + 0.5 - s.x, rec.y + 0.5 - s.y) <= 1.3;
    if (!near) continue;
    digAt(world, s, owner, rec);
    return true;
  }
  return false;
}

function digAt(world, s, owner, rec) {
  const cave = caveInfo(rec.seed, rec.lv);
  const enter = ['call', (run) => enterCave(run, rec)];
  let steps;
  if (!rec.found) {
    rec.found = true;
    owner.char.flags[foundFlag(rec.seed)] = true;
    world.markDirty();
    // 手伝う 人が ほった 時は、リーダーの 画面にも すぐ（自分の 地図が「発見」に・階段）
    if (owner !== s) world.sendSelf(owner);
    // 手伝っている なかまの 画面の 光を けして、階段を 出す（party.js の worldTreasure・worldCaves）
    const party = partyOf(world, owner);
    if (party && party.members.length > 1) world.sendParty(party);
    steps = [
      ['sfx', 'dig'],
      ['say', null, `${s.char.name}は地面をほった！`],
      ['shake'],
      ['say', null, 'なんと！\n地面にぽっかりと大きな穴があいた！'],
      ['sfx', 'sparkle'],
      ['say', null, cave.mystery && !rec.known ? `謎の洞窟への入り口を見つけた！\n（${tmTitle(rec)}）` : `「${cave.caveName}」への入り口を見つけた！\n（${tmTitle(rec)}）`],
      enter,
    ];
  } else {
    steps = [['choice', `${cave.mystery && !rec.known ? '謎の洞窟' : cave.caveName}に入りますか？`, ['入る', 'やめる'], [[enter], []]]];
  }
  const run = new ScriptRun(world, s, [s], steps, {});
  run.start();
}

async function exitCave(run) {
  const s = run.init;
  const p = parseFloorId(s.map);
  if (!p) return;
  moveParty(run.world, s, { ...exitPoint(p.spot), dir: 'down' });
}

// ───────────── 洞窟の 主 ─────────────
const BOSS_LINES = {
  tm_golem: ['…ゴゴゴ…', 'この宝は…だれにも…渡さぬ…！'],
  tm_king: ['ぷるるん！ここまで来るとは、なかなかやるぷる！', 'でも、宝石は全部王様のものぷる！'],
  tm_dragon: ['グオオオ…！', '宝をねらう者は、この炎で追い払ってくれる！'],
  tm_knight: ['…よくぞここまで来た、冒険者よ。', 'だが、宝がほしくば、この剣を越えてゆけ！'],
  tm_serpent: ['シャアアア…', '冷たい水の底で、ずっと宝を守ってきたのだ…！'],
  tm_panther: ['…グルルル…', '（暗闇の中で、あやしい目が光っている！）'],
  ...TM2_BOSS_LINES,
};

function bossEncounter(p) {
  const cave = caveInfo(p.seed, p.lv);
  const id = `tmboss_${seed36(p.seed)}_${p.lv}`;
  FIXED_ENCOUNTERS[id] = {
    group: [[cave.boss, 1, 1]], bg: TM_THEMES[cave.theme].bossBg, bgm: 'boss', canFlee: false, boss: true,
    enemyLv: bossLvOf(p.seed, p.lv), enemyPow: tmBossPowOf(p.seed, p.lv, cave.boss), enemyCurve: true,
  };
  return id;
}

async function bossEvent(run) {
  const world = run.world;
  const s = run.init;
  const p = parseFloorId(s.map);
  if (!p) return;
  const owner = run.owner.char;
  const flag = clearedFlag(p.seed);
  if (owner.flags[flag]) return;
  const cave = caveInfo(p.seed, p.lv);
  const boss = MONSTERS[cave.boss];
  const enc = bossEncounter(p);
  await run.runSteps([
    ['bgm', null],
    ['showMon', cave.boss],
    ['say', null, `${cave.caveName}の主、${boss.name}が現れた！`],
    ...(BOSS_LINES[cave.boss] || []).map((l) => ['say', boss.name, l]),
    ['showMon', null],
    ['battle', enc],
  ]);
  if (run.aborted) return;
  // 勝った: 主は いなくなり、宝箱と 出口が あらわれる。地図は「主を たおした」に
  // 第37回 B: 宝の地図の クリア数（c.tmClears。カジノの 段）… 数えなおしは フラグを たてる 前に（data/casino-tier.js）
  ensureTmClears(owner);
  for (const m of run.everyone) ensureTmClears(m.char);
  owner.flags[flag] = true;
  for (const m of run.everyone) {
    const rec = (m.char.treasureMaps || []).find((t) => t.seed === p.seed);
    // おなじ 地図を 持っている 人は みんな「主を たおした」（家族と 入った 時も、あとで ひとりで 来て 主が いない）
    if (rec) {
      if (!rec.cleared) addTmClear(m.char);
      rec.cleared = true; rec.found = true; m.char.flags[flag] = m.char.flags[foundFlag(rec.seed)] = true;
    }
    pruneTreasureData(m.char);
  }
  const steps = [
    ['bgm', 'resume'],
    ['sfx', 'key'],
    ['say', null, `${boss.name}を倒した！\n${cave.caveName}に静けさがもどった…`],
    ['say', null, '奥に宝箱が現れた！\nそして、出口への階段も見える。'],
    // 第117回: 主の いた 所に 魔物の 卵の 宝箱（1人 1こ。maps/treasure-cave.js・world/eggs.js）
    ['say', null, '主がいた所に、不思議な宝箱がある…\n（魔物の卵が入っているらしい。1人1こずつ）'],
  ];
  // 新しい 宝の地図（おなじ か 上の レベル）。いっしょに 戦った みんなに
  // 第117回: 5わり（金の 地図の 主は いつも。tmBossNextRate）。1人ずつ きめる
  const rng = makeRng((p.seed ^ 0x6a09e667) >>> 0);
  const lv = nextMapLevel(rng, p.lv);
  const rate = tmBossNextRate(p.seed);
  for (const m of run.everyone) {
    if (!(rate >= 1 || world.rng.chance(rate))) continue;
    const got = grantTreasureMap(world, m.char, { lv });
    if (got) steps.push(['sfx', 'item'], ...gotLines(m.char.name, got).map((l) => ['say', null, l]));
    else steps.push(['say', null, `${m.char.name}は宝の地図を見つけた！\n${FULL_TEXT}`]);
  }
  world.markDirty();
  await run.runSteps(steps);
  for (const m of run.everyone) world.sendSelf(m);
}

// ───────────── 宝探しのダイゴ（ルミナの町）─────────────
async function hunterTalk(run) {
  const world = run.world;
  const c = run.init.char;
  const say = (...lines) => lines.forEach((l) => run.say(l, HUNTER));
  const list = c.treasureMaps || [];
  // 第117回: ダイゴが くれるのは ふつうの 地図（金の 地図・謎の 地図に しない）。はじめの 1まいは ミドリナ地方
  const give = (lv, map = null) => {
    const rec = grantTreasureMap(world, c, { lv, map, plain: true });
    if (!rec) {
      say('おや、地図がいっぱいじゃな…\nいらない地図を捨ててから、また来なされ。');
      return null;
    }
    run.batch.push(['sfx', 'key']);
    run.say(`${c.name}は${tmTitle(rec)}を手に入れた！`);
    return rec;
  };
  if (!c.flags.tm_intro) {
    say('やあ、わしは宝探しのダイゴ。\n世界中の宝の地図を集めておる。',
      '宝の地図には、宝がねむる場所の周りの地形がかいてあるんじゃ。',
      '地図とにた場所を見つけたら、そこで地面を調べてみなされ。\n（Aボタン・「調べる」）',
      '地面をほると、宝の洞窟への入り口が現れる！\n洞窟は、地図ごとに形がちがうんじゃよ。',
      '一番奥には、宝を守る洞窟の主がおる。\n倒せば宝箱と、また新しい地図が手に入るじゃろう。',
      'わしはもう年でな…。\n代わりに、この地図の宝を見つけてきてくれんか？');
    if (!give(1, 'overworld')) return;
    c.flags.tm_intro = true;
    say('持っている地図は、メニューの「道具」で見られるぞ。',
      '洞窟から出たい時は、入ってきた階段か、導きの糸か、帰り道の羽を使うとよい。',
      '魔物を倒すと、宝の地図を落とすこともあるそうじゃ。\nがんばりなされ！');
    world.markDirty();
    return;
  }
  // 第142回 T: クリアした 地図を まとめて 手ばなす
  if (list.some((t) => t.cleared)) {
    let pick = 'talk';
    const set = (v) => [['call', () => { pick = v; }]];
    await run.runSteps([['say', HUNTER, 'やあ、よく来たな。\n今日は、どうしたんじゃ？'], ['choice', '', ['話を聞く', 'クリアした地図をまとめて整理する', 'やめる'], [set('talk'), set('tidy'), set('no')]]]);
    if (run.aborted || pick === 'no') return;
    if (pick === 'tidy') return hunterTidy(run, say);
  }
  const open = list.filter((t) => !t.cleared);
  if (!open.length) {
    say('おお、地図の宝はもう見つけたのか！たいしたものじゃ。');
    const best = Math.max(0, ...list.map((t) => t.lv));
    if (!list.length || best <= 1) {
      say('地図がないなら、もう1まいやろう。');
      give(1);
    } else say('主を倒して手に入れた地図を、ためしてみるとよい。\nレベルが高い地図ほど、魔物も宝も強くなるぞ。');
    return;
  }
  const tips = [
    ['地図の中の、森や山や水のかたちをよく見るんじゃ。', '「ミドリナ平原」「ささやきの森」など、地図の下の名前もヒントになるぞ。'],
    ['地図のレベルが高いほど、洞窟は深く、魔物も強くなる。', 'その代わり、宝箱にはよい物が入っておるぞ。'],
    ['洞窟の主は、大技の前に力をためる。', '力をためたら、守りを固めるか、回復の準備をするんじゃ。'],
    ['家族と一緒なら、洞窟の主もこわくない。', '主を倒すと、1人1こずつ魔物の卵がもらえるぞ。'],
    // 第117回: 名前 ＝ 中み・金の 地図・謎の 地図
    ['地図の名前をよく見るんじゃ。', '「灼熱の溶岩洞」なら炎の魔物、「白銀の氷河迷宮」なら氷の魔物が出るぞ。\n主の弱点も、その反対じゃ。'],
    ['まれに、金色に光る地図があるそうじゃ。', '洞窟は深く主は強いが、宝は一番よいらしい。'],
    ['「謎の地図」は、入ってみるまで何の洞窟か分からん。', 'その代わり、宝は少しよいらしいぞ。'],
    ['魔物の卵は、温めながら歩くとかえるんじゃ。', 'めずらしい卵ほど、たくさん歩かないと、かえらないんじゃ。'],
  ];
  say(...tips[Math.floor(world.rng.next() * tips.length)]);
}

// 第142回 T: クリアした 地図を まとめて 手ばなす（はい／いいえで たしかめる。宝箱が のこって いる 地図は 分けて 知らせる）
async function hunterTidy(run, say) {
  const world = run.world;
  const s = run.init, c = s.char;
  const done = (c.treasureMaps || []).filter((t) => t.cleared && canDiscard(s, t));
  const full = done.filter((t) => leftTotal(caveLeft(c.chests, t)) > 0);
  const rest = done.length - full.length;
  let pick = 'no';
  const set = (v) => [['call', () => { pick = v; }]];
  // 字の まどと えらぶ まどが 重ならない ように、数と 問いを 分けて 言う
  const tell = !full.length ? `クリアした地図は、${done.length}まいじゃな。\n宝箱も、全部開けてあるようじゃ。`
    : rest ? `クリアした地図は、${done.length}まいじゃな。\nそのうち${full.length}まいは、宝箱が残っておるぞ。`
      : `クリアした地図は、${done.length}まいじゃな。\nどれも、まだ宝箱が残っておるぞ。`;
  const opts = [];
  if (full.length && rest) opts.push([`宝箱を開け終えた${rest}まいだけなくす`, 'rest']);
  opts.push([full.length ? `はい（${done.length}まい全部なくす）` : 'はい', 'all'], ['いいえ', 'no']);
  await run.runSteps([['say', HUNTER, tell], ['say', HUNTER, '手放した地図は、もどってこん。\n無くしてもよいか？'], ['choice', '', opts.map((o) => o[0]), opts.map((o) => set(o[1]))]]);
  if (run.aborted) return;
  const drop = pick === 'all' ? done : pick === 'rest' ? done.filter((t) => !full.includes(t)) : [];
  if (!drop.length) return say('うむ、そのままにしておこう。\nまた、いつでも言うんじゃぞ。');
  for (const t of drop) removeTreasureMap(c, t.id, world);
  world.markDirty();
  world.sendSelf(s);
  run.batch.push(['sfx', 'item']);
  run.say(`クリアした地図を${drop.length}まい、ダイゴにわたした。`);
  say('よし、これですっきりしたのう。\nまた、新しい地図の宝を見つけてきなされ。');
}
const leftTotal = (l) => l.chests + l.eggs;

// だいほんの しょり（data/story-tm.js の tm_hunter・tm_exit・tm_boss）
Object.assign(TM_HOOKS, { hunter: hunterTalk, exit: exitCave, boss: bossEvent });

// ───────────── メニュー（world.js の onMenu から）─────────────
export function treasureMenu(world, s, msg) {
  const c = s.char;
  const reply = (ok, text) => {
    world.send(s, { t: 'menuRes', ok, text });
    world.sendSelf(s);
    world.markDirty();
  };
  if (s.busy) return reply(false, '今はできません');
  const rec = (c.treasureMaps || []).find((t) => t.id === msg.id);
  if (!rec) return reply(false, '');
  if (msg.op === 'dig') {
    if (rec.map === s.map && Math.hypot(rec.x + 0.5 - s.x, rec.y + 0.5 - s.y) <= 1.6) {
      world.send(s, { t: 'menuRes', ok: true, text: '' });
      return digAt(world, s, s, rec);
    }
    return reply(false, `${c.name}は地面をほった！\nしかし、何も見つからなかった…`);
  }
  if (msg.op === 'discard') {
    if (!canDiscard(s, rec)) return reply(false, 'この洞窟の地図は、今は捨てられない');
    removeTreasureMap(c, rec.id, world);
    return reply(true, `${tmTitle(rec)}を捨てた。`);
  }
  // 第142回 T:「地図を残す」（もう 聞かない）
  if (msg.op === 'keep') {
    if (!rec.cleared) return reply(false, '');
    delete rec.ask;
    rec.keep = true;
    return reply(true, `${tmTitle(rec)}を残した。\n（フィールドの階段は、旗のついた、青みの灰色になる）`);
  }
  return reply(false, '');
}

// ───────────── 戦いの あと（battles.js の finishBattle から）─────────────
// 第1章を クリアした あとは、ときどき 宝の地図を 拾う（強い 魔物・ボスほど 出やすい）
export function treasureAfterBattle(world, ctx, sessions, perSession) {
  const b = ctx.battle;
  if (b.result?.outcome !== 'win' || String(ctx.opts.fixed || '').startsWith('tmboss_')) return;
  const inCave = !!MAPS[ctx.map]?.tm;
  const maxEnemyLv = Math.max(1, ...b.combatants.filter((x) => x.side === 'enemy').map((x) => x.lv || MONSTERS[x.species]?.lv || 1));
  for (const m of sessions) {
    const c = m.char;
    if (!c?.flags?.c1_clear || !perSession[m.id]) continue;
    const p = mapDropRate({ inCave, boss: b.boss, fixed: !!ctx.opts.fixed, maxEnemyLv, playerLv: c.level });
    if (!(p > 0) || !world.rng.chance(p)) continue;
    const rec = grantTreasureMap(world, c, { lv: dropMapLevel(world.rng, maxEnemyLv) });
    if (rec) perSession[m.id].lines.push(`${c.name}は宝の地図を拾った！`, `（${tmTitle(rec)}）`, ...(tmFlagsOf(rec.seed).gold ? ['なんと！金色に光る地図だ！'] : []));
    // 第117回: いっぱい（99まい）
    if (!rec && (c.treasureMaps || []).length >= TM_MAX) perSession[m.id].lines.push(`${c.name}は宝の地図を見つけた！`, 'しかし、地図がいっぱいで、もう持てない…');
  }
}

// だれも いない 洞窟の 魔物は わすれる（world.js の tick から。ときどき）
let pruneAt = 0;
export function pruneTreasureStates(world, byMap) {
  const now = world.now();
  if (now - pruneAt < 10000) return;
  pruneAt = now;
  for (const id of [...world.mapStates.keys()]) {
    if (isTreasureMapId(id) && !byMap.has(id)) world.mapStates.delete(id);
  }
}
