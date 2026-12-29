// 旅の しくみ（サーバー）: 移動の 呪文ルーラ・風の大鳥フウラで 空を とぶ・時間の すず
//
// 空を とぶ きまり（s.flying）
// ・「風の笛」（第2章クリアの あと 風のさいだんで もらう）を もっていれば、フィールド（ミドリナ地方・風の海）で 呼べる
//   町・村・港の 中では 呼べない（大きな 鳥は 町に おりられない）
// ・とんでいる あいだは マップの はし まで どこでも いける（山・海・森の 上も）。まものには 会わない
//   出入り口（洞窟・塔）・イベントの 場所・たてものには 入れない。人とも 話せない
// ・おりられるのは、歩ける 地面（水・たてものの 中・出入り口・人の そば では ない ところ）
// ・ミドリナ地方の 南の はし ⇄ 風の海の 北の はしで、となりの 地方へ とんでいける（「別の地方へ飛ぶ」でも）
// ・第3章: ミドリナ地方の 北の はし ⇄ シロガネ地方の 南の はし（c3_start から）。
//   シロガネ地方は 星の竜が 目覚める（c3_dragon）まで ふぶきで、南の 雪原の 上しか とべない（data/sky.js の box）
// ・星の竜が 目覚めたら 竜に のって とぶ（すこし はやい。data/sky.js の flySpeed）
// ・竜が 目覚めた 人は 大鳥フウラと 竜アステルから えらべる: 地上で どちらを 呼ぶか えらぶ（{ action: 'call', mount }。えらんだ 方は c.skyMount。ないときは さいごに 乗った 方）
//   空の 上で えらぶ ボタンは ない。片方しか 乗れない 地方へ 入る 時・物語の 場面だけ、自動で 乗り換える（swapMount）
// ・パーティーの リーダーが よぶと、なかまに「いっしょに 乗る？」と きく（askRiders）。乗る なかまは リーダーの そばへ、
//   「ついていく」に なって いっしょに とび、いっしょに おりる・となりの 地方へ いく。乗らない なかまは 地上に のこる
// ・サーバーは とんでいない 人が 歩けない ところへ 入るのを みとめない（world.js の onMove）
import { MAPS, isBlocked, onWater, condOk } from '../maps/index.js';
import { PLACES } from '../maps/overworld.js';
import { SEA_PLACES } from '../maps/ch2.js';
import { ABILITIES } from '../data/abilities.js';
import { ITEMS } from '../data/items.js';
import { hasKeyItem, mpCost, removeItem, itemCount } from '../stats.js';
import { SKY_MAPS, FLUTE_ID, RIDE_ASK_MS, regionHop, edgeAt, edgeTarget, regionsFrom, skyBox, inSkyBox, mountKind, mountOfKind, canSwapMount, otherMount, mountsAt, callBlock, flySpeed, edgeLockedText, boxLockedText, VEIL, veilState, veilText } from '../data/sky.js';
import { runScript } from './scripts.js';
import { partyOf } from './party.js';
import { askLetGo } from './ask-free.js';
import { whoToAsk, sendWarpAsks } from './warp-ask.js'; // 家族に「一緒に行く？」と 聞く
import { warpDest } from './services.js';
import { advanceClock, clockOwner } from './clock.js';
import { PAST_PLACES, pastWarpTowns } from '../data/past-places.js';
import { ruraPlaceIds, ruraCastOk, VILLAGES } from '../data/rura-places.js';
import { noRuraText, noNameText } from '../data/warp-kinds.js';

const FOLLOW_RANGE = 12;

// ───────────── ルーラ・帰り道の羽の 行き先 ─────────────
// 行った ことの ある 町・村・港（星見の丘は のぞく）
// 第59回: 「最後にいのった場所」（いのりの場所。ダンジョンの 泉・教会。world.js の prayDest）
export const PRAY_PLACE = 'pray';
export const PRAY_NAME = '最後に祈った場所';
const hasPray = (c) => !!c?.spawn && typeof c.spawn.map === 'string' && !!MAPS[c.spawn.map] && !/^(tm_|sd_)/.test(c.spawn.map);
// 第67回: 千年前に いる 時（past）は 千年前の 町だけ（data/past-places.js）
export function warpPlaces(c, past = false) {
  // 第108回: 今の 時代の 行き先は data/rura-places.js（行った 所・出す じょうけん。ヒカリゴケの里・ながれ星のくぼ地 など）
  const towns = past ? pastWarpTowns(c) : ruraPlaceIds(c?.visited, c?.flags);
  return hasPray(c) ? [PRAY_PLACE, ...towns] : towns;
}
export const isPastMap = (mapId) => !!MAPS[mapId]?.past;

// 千年前の 町の おりる 所（町の 下の はしの まん中から、歩ける マスを さがす。出入り口は さける）
const landCache = new Map();
export function pastLanding(id) {
  const p = PAST_PLACES[id];
  const m = p && MAPS[p.map];
  if (!m) return null;
  if (landCache.has(id)) return landCache.get(id);
  const [rx, ry, rw, rh] = p.rect;
  const cx = Math.floor(rx + rw / 2);
  const door = (x, y) => (m.warps || []).some((w) => w.x === x && w.y === y);
  let out = null;
  for (let y = ry + rh - 2; y >= ry && !out; y--) {
    for (let d = 0; d <= rw / 2 && !out; d++) {
      for (const x of d ? [cx + d, cx - d] : [cx]) {
        if (x < rx || x >= rx + rw || door(x, y) || isBlocked(m, x, y, () => true)) continue;
        out = { map: p.map, x: x + 0.5, y: y + 0.5, dir: 'down' };
        break;
      }
    }
  }
  landCache.set(id, out);
  return out;
}

// 行き先を きめる 人: パーティーで リーダーの 冒険に 来ている ときは リーダー（リーダーと おなじ 行き先に なる）
export function warpOwner(world, s) {
  return (world.hostOf?.(s) || s).char;
}

export function placeName(id) {
  if (id === PRAY_PLACE) return PRAY_NAME;
  if (PAST_PLACES[id]) return PAST_PLACES[id].name;
  return (PLACES[id] || SEA_PLACES[id] || VILLAGES[id])?.name || '';
}

// 自分は すぐ 飛ぶ。家族には「一緒に行く？」と 聞く（world/warp-ask.js）。聞かない 人は、「ついていく」なら いっしょに 動く
//   ask … { name: 行き先の 名前 } か { exit: true, name: 出た 洞窟の 名前, out: false なら name は 着いた 所の 名前 }（world/escape.js の exitPlace）
export function warpParty(world, s, to, ask = null) {
  const fromMap = s.map, fx = s.x, fy = s.y;
  const people = whoToAsk(world, s, to, ask);
  world.placeSession(s, to.map, to.x, to.y, to.dir || 'down', true);
  world.warpFollowers(s, fromMap, fx, fy, to, people);
  if (people.size && s.map === to.map) sendWarpAsks(world, s, people, ask);
  world.broadcastPlayers();
}

// 第6章: 千年前の マップ（map.past）では ルーラ・帰り道の羽は 使えない
export const PAST_WARP_TEXT = (head) => `${head}\nしかし、何も起こらなかった…\n（この時代には、まだその町はない。今へは、時の砂時計でもどろう）`;

// ルーラ（menuAction の 'cast' から）。reply(ok, text)
export function castRura(world, s, caster, id, msg, reply) {
  const a = ABILITIES[id];
  // 第6章: 千年前では 使えない（MPは へらない。帰りは 時の砂時計で）
  const place = typeof msg.place === 'string' ? msg.place : '';
  // 第59回: 「最後にいのった場所」は 千年前の フィールドからも 飛べる（いのりの場所は 時代を こえて おぼえている）
  // 第67回: 千年前では 千年前の 町へ（行った ことの ある 町が ない ときは 今までの ことば）
  const past = isPastMap(s.map);
  if (past && place !== PRAY_PLACE && !PAST_PLACES[place]) return reply(false, PAST_WARP_TEXT(`${caster.name}は${a.name}を唱えた！`));
  // 物語の とちゅうの 所（map.noRura。相棒の 背中で 走る 朝）: わけを 出す（MPは へらない）
  const wait = noRuraText(MAPS[s.map], warpOwner(world, s)?.flags);
  if (wait) return reply(false, `${caster.name}は${a.name}を唱えようとした…。\n（${wait}）`);
  // 洞窟や 塔の 中では 天井に 頭を ぶつける（MPは へらない）。ほかは どこでも（data/warp-kinds.js）
  if (!ruraCastOk(s.map, s.x, s.y, warpOwner(world, s)?.flags)) return reply(false, `${caster.name}は${a.name}を唱えた！\nしかし天井に頭をぶつけた！\n（洞窟や塔の中では使えない。外へ出てから唱えよう）`);
  if (!warpPlaces(warpOwner(world, s), past).includes(place)) return reply(false, 'どこへ行く？');
  const to = place === PRAY_PLACE ? world.prayDest(s) : PAST_PLACES[place] ? pastLanding(place) : warpDest(place);
  if (!to) return reply(false, 'どこへ行く？');
  const num = noNameText(s.map, to.map, warpOwner(world, s)?.flags); // 番号の 大地の 中どうし（MPは へらない）
  if (num) return reply(false, `${caster.name}は${a.name}を唱えようとした…。\n（${num}）`);
  const cost = mpCost(caster, id);
  if (caster.mp < cost) return reply(false, 'MPが足りない！');
  caster.mp -= cost;
  warpParty(world, s, to, { name: placeName(place) });
  return reply(true, `${caster.name}は${a.name}を唱えた！\n${placeName(place)}へ飛んでいく…！`);
}

// 夜明けのすず・夕焼けのすず（menuAction の 'useItem' から）
export function useTimeBell(world, s, itemId, reply) {
  const it = ITEMS[itemId];
  if (clockOwner(world, s) !== s) return reply(false, '時間を変えられるのは、パーティーのリーダーだけ。');
  if (itemCount(s.char, itemId) < 1) return reply(false, '持っていない');
  removeItem(s.char, itemId, 1);
  const shift = advanceClock(world, s, it.effect.until);
  const p = partyOf(world, s);
  if (p) world.broadcastToParty(p, { t: 'clock', shift });
  return reply(true, it.effect.until === 'night'
    ? `${s.char.name}は${it.name}を鳴らした！\n空があかね色に染まり…夜になった！`
    : `${s.char.name}は${it.name}を鳴らした！\n東の空が明るくなり…朝になった！`);
}

// ───────────── 空を とぶ ─────────────
export const canFlyMap = (mapId) => !!SKY_MAPS[mapId];
// のりものを きめる 人: リーダーの のりものに いっしょに 乗って いる（ついていって いる）ときは リーダー、ほかは その人
function mountOwner(world, s) {
  const L = s.flying && s.follow ? world.hostOf?.(s) : null;
  return L?.flying && L.map === s.map ? L : s;
}
// のりものの え の 名前（'bird' / 'dragon' / 'star_dragon'。みんなの 画面の いちの 知らせ mt にも つかう）
export const mountKindFor = (world, s) => mountKind(mountOwner(world, s).char);
// のりもの（大鳥フウラ か 星の竜アステル）の よび名
const mountFor = (world, s) => mountOfKind(mountKindFor(world, s));
// 空を とぶ はやさ（歩く はやさの ばい）
export const flySpeedFor = (world, s) => flySpeed(world.worldFlags?.(s) || s.char?.flags);

// とんでいる かどうかを きめる（キャラにも のこす: セーブから つづける ため）
export function setFlying(s, on) {
  s.flying = !!on;
  if (!s.char) return;
  if (s.flying) s.char.riding = 'bird';
  else delete s.char.riding;
}

// 笛を ふけるか（{ ok, reason }）
export function canCall(world, s) {
  const own = hasKeyItem(s.char, FLUTE_ID) && s.char.flags?.c2_clear;
  const host = world.hostOf?.(s);
  const hosted = host && hasKeyItem(host.char, FLUTE_ID) && host.char.flags?.c2_clear;
  if (!own && !hosted) return { ok: false, reason: '' };
  if (s.flying) return { ok: false, reason: 'もう空を飛んでいる。' };
  if (s.busy) return { ok: false, reason: '今はできません' };
  const mount = mountFor(world, s);
  // 空を とべない フィールド（第4章 Step 6 の 砂の港ドゥナ・砂の海。がけと 砂嵐に かこまれている）
  // map.noFlyText … その 場所の ことば（第5章の 雲の上の町ハネノ）
  if (!canFlyMap(s.map) && MAPS[s.map]?.kind === 'field') return { ok: false, reason: MAPS[s.map].noFlyText || `${ITEMS[FLUTE_ID].name}をふいた！\nしかし何も起こらなかった…\n（ここには、${mount.btn}は来られないようだ）` };
  if (!canFlyMap(s.map)) return { ok: false, reason: MAPS[s.map]?.noFlyText || `${ITEMS[FLUTE_ID].name}をふいた！\nしかし何も起こらなかった…\n（洞窟や塔の中では、${mount.btn}は来られない）` };
  const no = callBlock(s.map, s.x, s.y, world.hasFlagFn(s));
  if (no === 'town') return { ok: false, reason: `${ITEMS[FLUTE_ID].name}をふいた！\nしかし${mount.name}は町の中にはおりられない。\n（町の外でふこう）` };
  // ふぶき・砂嵐の 地方（シロガネ地方は 星の竜が 目覚めるまで・コガネ地方は 砂嵐の あいだ）: とべる 場所でしか よべない
  if (no) return { ok: false, reason: boxLockedText(s.map, ITEMS[FLUTE_ID].name, mount.name, skyBox(s.map, world.hasFlagFn(s))) };
  return { ok: true };
}

// 「ついていく」なかま（同じ マップの ちかく）
function followers(world, s) {
  const p = partyOf(world, s);
  if (!p || p.leader !== s.id) return [];
  return p.members.map((sid) => world.sessions.get(sid)).filter((m) => m && m !== s && m.follow && !m.busy && !m.away && m.inWorld
    && m.map === s.map && Math.hypot(m.x - s.x, m.y - s.y) <= FOLLOW_RANGE);
}

// おりられる ところか（プレイヤーの あしもとの はこが ぜんぶ 歩ける 地面）
export function landingOk(world, s, map, x, y) {
  if (!map || !canFlyMap(map.id)) return false;
  if (x < 0.5 || y < 0.5 || x > map.w - 0.5 || y > map.h - 0.5) return false;
  const has = world.hasFlagFn(s);
  const pts = [[x - 0.28, y - 0.3], [x + 0.28, y - 0.3], [x - 0.28, y + 0.08], [x + 0.28, y + 0.08], [x, y]];
  for (const [px, py] of pts) {
    const tx = Math.floor(px), ty = Math.floor(py);
    if (isBlocked(map, tx, ty, has) || onWater(map, px, py, has)) return false;
    const k = ty * map.w + tx;
    if (map.warpAt?.has(k) || map.chestAt?.has(k)) return false;
  }
  // たてものの 中（やねの 下）
  if ((map.roofs || []).some((r) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h)) return false;
  // 人の そば（人の 上に おりると うごけなく なる）
  if (map.npcs.some((n) => n.solid && condOk(n.show, has) && Math.abs(n.x + 0.5 - x) < 1.1 && Math.abs(n.y + 0.5 - y) < 1.1)) return false;
  return true;
}

// ちかくで おりられる ところ（まんなかから じゅんに さがす）
export function findLanding(world, s, map, x, y, r = 1.5) {
  if (landingOk(world, s, map, x, y)) return { x, y };
  let best = null;
  for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
      const cx = Math.floor(x) + dx + 0.5, cy = Math.floor(y) + dy + 0.5;
      const d = Math.hypot(cx - x, cy - y);
      if (d > r + 0.01 || (best && d >= best.d)) continue;
      if (landingOk(world, s, map, cx, cy)) best = { x: cx, y: cy, d };
    }
  }
  return best ? { x: best.x, y: best.y } : null;
}

// のりものを きめる: えらんだ 方（なければ さいごに 乗った 方）。その 地方で 乗れない 方なら、乗れる 方
function pickMount(world, s, pick) {
  const list = mountsAt(s.char, s.map), last = mountKind(s.char) === 'bird' ? 'bird' : 'dragon';
  const want = [pick, last].find((k) => list.includes(k)) || list[0];
  if (want === last) return;
  s.char.skyMount = want;
  world.sendSelf(s);
}

// 笛を ふく → 大鳥（竜）が おりてきて のる（pick … 'dragon' / 'bird'。前の 版の 画面は 送らない）
export function callBird(world, s, pick = null) {
  const r = canCall(world, s);
  if (!r.ok) {
    if (r.reason) world.send(s, { t: 'toast', text: r.reason });
    return false;
  }
  pickMount(world, s, pick);
  setFlying(s, true);
  s.moving = false;
  world.send(s, { t: 'fly', on: true, anim: 'call' });
  askRiders(world, s);
  world.markDirty();
  return true;
}

// 空の 上で 乗り換える（大鳥フウラ ⇄ 星の竜アステル）。いまの 画面に ボタンは なく、自動の 時（fitMount・needDragon）と 前の 版の 画面からだけ。いっしょに 乗って いる なかまも 同じ 方に なる
export function swapMount(world, s) {
  if (!s.flying || s.busy || !canSwapMount(s.char) || !mountsAt(s.char, s.map).includes(otherMount(s.char))) return false;
  if (mountOwner(world, s) !== s) {
    world.send(s, { t: 'toast', text: '乗り換えられるのは、パーティーのリーダーだけ。' });
    return false;
  }
  s.char.skyMount = otherMount(s.char);
  const kind = mountKind(s.char), mount = mountOfKind(kind);
  world.sendSelf(s);
  world.send(s, { t: 'fly', on: true, swap: kind });
  for (const m of followers(world, s)) if (m.flying) world.send(m, { t: 'fly', on: true, swap: kind, ride: true });
  // まだ こたえて いない「いっしょに 乗る？」の 名前も あわせる
  for (const [sid, a] of world.flyAsks || []) {
    if (a.leader !== s.id || world.now() > a.until) continue;
    a.until = world.now() + RIDE_ASK_MS; // 画面の まども 出し直し: こたえられる 時間を そろえる
    world.send(world.sessions.get(sid), { t: 'flyAsk', id: a.id, name: s.char.name, mount: mount.name, title: mount.title });
  }
  world.broadcastPlayers();
  world.markDirty();
  return true;
}
// 片方しか 乗れない 地方へ 入った: 乗れる 方へ
const fitMount = (world, s) => { if (!mountsAt(s.char, s.map).includes(mountKind(s.char) === 'bird' ? 'bird' : 'dragon')) swapMount(world, s); };
// 物語で 竜が 話す 空の 場面: 大鳥に 乗って いたら 先に 竜へ
const needDragon = (world, s) => { if (mountKindFor(world, s) === 'bird') swapMount(world, s); };

// ───────────── なかまも いっしょに 乗る？ ─────────────
// リーダーが 大鳥（竜）を よんだ: なかま みんなに「いっしょに 乗る？」を きく
// こたえは { t: 'fly', action: 'ride', id, yes }。きいてから RIDE_ASK_MS たつと むこう
function askRiders(world, s) {
  const p = partyOf(world, s);
  if (!p || p.leader !== s.id || p.members.length < 2) return;
  const mount = mountFor(world, s);
  world.flyAsks = world.flyAsks || new Map();
  world.flyAskSeq = (world.flyAskSeq || 0) + 1;
  const id = `${s.id}:${world.flyAskSeq}`;
  for (const sid of p.members) {
    const m = world.sessions.get(sid);
    if (!m || m === s || m.away || m.flying) continue;
    world.flyAsks.set(m.id, { id, leader: s.id, until: world.now() + RIDE_ASK_MS });
    world.send(m, { t: 'flyAsk', id, name: s.char.name, mount: mount.name, title: mount.title });
  }
}

// きいている ことを とりけす（リーダーが おりた など）
function endAsks(world, leader) {
  for (const [sid, a] of world.flyAsks || []) {
    if (a.leader !== leader.id) continue;
    world.flyAsks.delete(sid);
    const m = world.sessions.get(sid);
    if (m) world.send(m, { t: 'flyAskEnd', id: a.id });
  }
}

// なかまの こたえ
export function answerRide(world, m, msg) {
  const a = world.flyAsks?.get(m.id);
  if (!a || a.id !== msg.id) return false;
  world.flyAsks.delete(m.id);
  const L = world.sessions.get(a.leader);
  const p = partyOf(world, m);
  const mount = L ? mountFor(world, L) : null;
  if (!msg.yes) {
    // 乗らない: 地上に のこる（「ついていく」も やめる。空の リーダーを 追いかけない）
    m.follow = false;
    if (L && p && p.leader === L.id) world.send(L, { t: 'toast', text: `${m.char.name}は乗らずに、地上に残った。` });
    return true;
  }
  if (!L || !p || p.leader !== L.id || !L.flying || world.now() > a.until) {
    world.send(m, { t: 'toast', text: 'リーダーは、もう行ってしまった…' });
    return false;
  }
  if (m.flying || !askLetGo(world, m)) {
    world.send(m, { t: 'toast', text: '今は乗れない…' });
    return false;
  }
  // リーダーの そばの 空へ（ほかに 乗っている なかまと 重ならない ように ならべる）
  const n = followers(world, L).filter((x) => x.flying).length;
  const ox = (n % 2 ? 1 : -1) * (0.6 + 0.5 * (n >> 1));
  world.placeSession(m, L.map, L.x + ox, L.y + 0.6, L.dir, true, { fly: true });
  m.follow = true;
  m.moving = false;
  world.send(m, { t: 'fly', on: true, ride: true, mount: mountKindFor(world, m) });
  world.send(L, { t: 'toast', text: `${m.char.name}も${mount.name}に乗った！` });
  world.broadcastPlayers();
  world.markDirty();
  return true;
}

// おりる（x, y … おりたい ところ。ないときは 今の ところ）
export function landBird(world, s) {
  if (!s.flying) return false;
  const map = MAPS[s.map];
  const spot = findLanding(world, s, map, s.x, s.y);
  if (!spot) {
    world.send(s, { t: 'fly', on: true, refuse: true });
    world.send(s, { t: 'toast', text: 'ここには降りられない…\n（歩ける地面の上で降りよう。町や建物の中、水の上はだめ）' });
    return false;
  }
  const riders = followers(world, s).filter((m) => m.flying);
  endAsks(world, s);
  setFlying(s, false);
  world.placeSession(s, s.map, spot.x, spot.y, s.dir, true);
  world.send(s, { t: 'fly', on: false, anim: 'land' });
  // いっしょに のっていた なかまも そばに おりる
  const offs = [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1]];
  let i = 0;
  for (const m of riders) {
    let at = null;
    for (let k = 0; k < offs.length && !at; k++) {
      const [ox, oy] = offs[(i + k) % offs.length];
      if (landingOk(world, m, map, spot.x + ox, spot.y + oy)) at = { x: spot.x + ox, y: spot.y + oy };
    }
    i++;
    at = at || spot;
    world.placeSession(m, s.map, at.x, at.y, s.dir, true);
    world.send(m, { t: 'fly', on: false, anim: 'land', ride: true });
  }
  world.markDirty();
  return true;
}

// となりの 地方へ（edge: マップの はしを こえた / dest: 「別の地方へ飛ぶ」で えらんだ 地方）
export function flyRegion(world, s, edge, dest = null) {
  if (!s.flying || s.busy) return false;
  if (!edge && dest === VEIL.id) return flyVeil(world, s);
  const map = MAPS[s.map];
  const has = world.hasFlagFn(s);
  let to;
  if (edge) {
    const e = edgeAt(s.map, s.y, map.h);
    if (!e) return false;
    if (!edgeTarget(s.map, e, has)) {
      world.send(s, { t: 'toast', text: edgeLockedText(s.map, e, has) });
      return false;
    }
    to = regionHop(s.map, s.x, s.y, e, null, has);
  } else {
    const list = regionsFrom(s.map, has);
    const pick = typeof dest === 'string' && list.includes(dest) ? dest : list[0];
    if (!pick) return false;
    to = regionHop(s.map, s.x, s.y, null, pick, has);
  }
  if (!to || !MAPS[to.map]) return false;
  hopTo(world, s, to);
  world.send(s, { t: 'toast', text: `${mountFor(world, s).name}は${MAPS[to.map].name}へ飛んでいく！` });
  return true;
}

// 空の 上で べつの 地方へ（いっしょに 乗っている なかまも）
function hopTo(world, s, to) {
  const riders = followers(world, s).filter((m) => m.flying);
  world.placeSession(s, to.map, to.x, to.y, to.dir, true, { fly: true });
  riders.forEach((m, i) => world.placeSession(m, to.map, to.x + (i % 2 ? 1 : -1) * (1 + (i >> 1)) * 0.8, to.y, to.dir, true, { fly: true }));
  fitMount(world, s);
  world.broadcastPlayers();
}

// 第5章: 星の羽の 竜で「雲の上へ」（data/sky.js の VEIL）。はじめては だいほん（天のとばりに はじかれる。c5_veil）
// とばりが 開いた あと（c5_sky）は 雲の上の クモイ地方へ（Step 3。はじめて 着いた ときは だいほん c5_kumoi_event）
export function flyVeil(world, s) {
  const has = world.hasFlagFn(s);
  const st = veilState(has);
  if (!st) return false;
  if (st === 'first') {
    needDragon(world, s);
    return runScript(world, s, 'c5_veil_event');
  }
  if (st === 'open' && SKY_MAPS[s.map] && !SKY_MAPS[s.map].aboveVeil) {
    const to = regionHop(s.map, s.x, s.y, null, 'kumoi', has);
    if (!to || !MAPS[to.map]) return false;
    if (!has('c5_kumoi')) needDragon(world, s);
    hopTo(world, s, to);
    world.send(s, { t: 'toast', text: veilText(has) });
    if (!has('c5_kumoi')) runScript(world, s, 'c5_kumoi_event');
    return true;
  }
  world.send(s, { t: 'toast', text: veilText(has) });
  return true;
}

// なかまの 大鳥に いっしょに のっている（すがたを 出さない）
export function ridingAlong(world, s) {
  if (!s.flying || !s.follow) return false;
  const p = partyOf(world, s);
  const l = p && p.leader !== s.id ? world.sessions.get(p.leader) : null;
  return !!(l && l.flying && l.map === s.map && Math.hypot(l.x - s.x, l.y - s.y) < 3);
}

// クライアントからの { t: 'fly', action } を うける
export function onFly(world, s, msg) {
  switch (msg.action) {
    case 'call': return callBird(world, s, msg.mount);
    case 'land': return landBird(world, s);
    case 'region': return flyRegion(world, s, !!msg.edge, msg.to);
    case 'ride': return answerRide(world, s, msg);
    case 'swap': return swapMount(world, s); // 前の 版の 画面の「乗り換える」
    default: return false;
  }
}

// とんでいない 人は、歩けない ところへ 入れない（とんでいる 人は とべる マップの 中なら どこでも）
export function moveAllowed(world, s, map, x, y) {
  // とんでいる 人は とべる マップの 中（ふぶきの 地方は とべる 場所の 中）なら どこでも
  if (s.flying) {
    if (!canFlyMap(map.id)) return false;
    const box = skyBox(map.id, world.hasFlagFn(s));
    // 外に いる ときは とじこめない（外へ 出る 動きだけ だめ）
    return inSkyBox(box, x, y) || !inSkyBox(box, s.x, s.y);
  }
  const tx = Math.floor(x), ty = Math.floor(y);
  const ox = Math.floor(s.x), oy = Math.floor(s.y);
  if (tx === ox && ty === oy) return true;
  const has = world.hasFlagFn(s);
  if (!isBlocked(map, tx, ty, has)) return true;
  // もう 歩けない ところに いる（むかしの セーブ など）ときは 出ていける
  return isBlocked(map, ox, oy, has);
}
