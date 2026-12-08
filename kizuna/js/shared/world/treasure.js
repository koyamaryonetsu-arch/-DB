// 宝の地図（せかいの しくみ）: 手に入れる・ほる・洞窟に 入る／出る・洞窟の 主・ごほうび
// データと 洞窟の 形は data/treasure.js と maps/treasure-cave.js
import { MAPS, isBlocked, tileAt, POS, PLACES } from '../maps/index.js?v=71877288ec11';
import { SEA_POS } from '../maps/sea.js?v=71877288ec11';
import { T, TILE_INFO } from '../tiles.js?v=71877288ec11';
import { makeRng } from '../rng.js?v=71877288ec11';
import { MONSTERS } from '../data/monsters.js?v=71877288ec11';
import { TM_HOOKS } from '../data/story-tm.js?v=71877288ec11';
import { FIXED_ENCOUNTERS } from '../data/encounters.js?v=71877288ec11';
import { ScriptRun } from './scripts.js?v=71877288ec11';
import { partyOf } from './party.js?v=71877288ec11';
import {
  TM_MAX, TM_THEMES, caveInfo, tmTitle, floorMapId, parseFloorId, isTreasureMapId, clearedFlag, foundFlag, seed36, bossLvOf, tmBossPowOf,
  mapDropRate, dropMapLevel, nextMapLevel, repairTreasureMaps, tmLvCap, tmFlagsOf, tmBossNextRate,
} from '../data/treasure.js?v=71877288ec11';
// 第117回 T班: 新しい 主の せりふ（data/monsters-tm2.js）
import { TM2_BOSS_LINES } from '../data/monsters-tm2.js?v=71877288ec11';

import { ensureTmClears, addTmClear } from '../data/casino-tier.js?v=71877288ec11';

const HUNTER = '宝探しのダイゴ';
// 第117回 T班: 持てる 地図は 99まい（TM_MAX）。いっぱいの 時は もう 持てない（第75回の あずかり・第89回の その場で えらぶ まどは なくした）
const FULL_TEXT = 'しかし、地図がいっぱいで、もう持てない…\n（いらない地図は、メニューの「道具」で捨てられる）';

// ───────────── ほる 場所 ─────────────
// 行ける 地面（草・花・砂・丘・森の ゆか）。町・村・たいせつな 場所の そばは えらばない
const SPOT_TILES = new Set([T.GRASS, T.FLOWERS, T.TALLGRASS, T.SAND, T.HILL, T.FOREST_FLOOR]);
const spotCache = {};

function spotCandidates(mapId) {
  if (spotCache[mapId]) return spotCache[mapId];
  const m = MAPS[mapId];
  const start = mapId === 'sea' ? [Math.floor(SEA_POS.arrive.x), Math.floor(SEA_POS.arrive.y)] : POS.villagePlaza;
  // 海は 嵐の うずの 中（嵐の島）を のぞく。ミドリナ地方は 橋が なおった あと
  const hasFlag = mapId === 'sea' ? () => false : () => true;
  const seen = new Uint8Array(m.w * m.h);
  const q = [start];
  seen[start[1] * m.w + start[0]] = 1;
  const out = [];
  const marks = [
    ...m.warps.map((w) => [w.x, w.y, 4]), ...(m.signs || []).map((s) => [s.x, s.y, 3]), ...m.chests.map((c) => [c.x, c.y, 3]),
    ...m.npcs.map((n) => [Math.floor(n.x), Math.floor(n.y), 4]), ...(m.sparkles || []).map((s) => [s.x, s.y, 1]),
  ];
  const places = mapId === 'overworld' ? Object.values(PLACES) : [];
  while (q.length) {
    const [x, y] = q.pop();
    const tile = tileAt(m, x, y);
    if (SPOT_TILES.has(tile) && !m.zoneAt(x, y).startsWith('safe') && (mapId !== 'sea' || m.zoneAt(x, y) === 'isle')
      && !places.some((p) => x >= p.x - 3 && y >= p.y - 3 && x < p.x + p.w + 3 && y < p.y + p.h + 3)
      && !marks.some(([mx, my, r]) => Math.abs(mx - x) <= r && Math.abs(my - y) <= r)
      && !isBlocked(m, x, y + 1, hasFlag)) out.push([x, y]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 1 || ny < 1 || nx >= m.w - 1 || ny >= m.h - 1 || seen[ny * m.w + nx]) continue;
      if (isBlocked(m, nx, ny, hasFlag)) continue;
      seen[ny * m.w + nx] = 1;
      q.push([nx, ny]);
    }
  }
  out.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  spotCache[mapId] = out;
  return out;
}

// seed から ほる 場所を きめる（avoid … ほかの 地図の 場所の そばは さける）
export function pickDigSpot(seed, mapId, avoid = []) {
  const list = spotCandidates(mapId);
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
  const m = MAPS[tm.map];
  if (!m || tm.x < 0 || tm.y < 0 || tm.x >= m.w || tm.y >= m.h) return false;
  return SPOT_TILES.has(tileAt(m, tm.x, tm.y)) && !m.zoneAt(tm.x, tm.y).startsWith('safe');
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
  const canSail = !!c.flags?.c2_ship;
  const mapId = map || (canSail && makeRng(seed).chance(0.35) ? 'sea' : 'overworld');
  const spot = pickDigSpot(seed, mapId, c.treasureMaps);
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

export function removeTreasureMap(c, id) {
  const list = Array.isArray(c.treasureMaps) ? c.treasureMaps : [];
  const rec = list.find((t) => t.id === id);
  if (!rec) return null;
  c.treasureMaps = list.filter((t) => t !== rec);
  // その 地図の 宝箱・フラグ・地図の きろくを わすれる（セーブが ふえすぎない ように）
  const key = seed36(rec.seed);
  const mine = (k) => k.startsWith(`tm_${key}_`) || k === `tmc_${key}` || k === `tmf_${key}`;
  for (const obj of [c.chests, c.flags, c.explored]) for (const k of Object.keys(obj || {})) if (mine(k)) delete obj[k];
  return rec;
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
    if (tm.found || spotOk(tm)) continue;
    const s = pickDigSpot(tm.seed, tm.map, c.treasureMaps.filter((x) => x !== tm));
    if (s) Object.assign(tm, { x: s.x, y: s.y });
  }
  pruneTreasureData(c);
}

// ───────────── 洞窟の 出入り ─────────────
// 地上の 出口（地図の 場所の 1つ下。だめなら まわりの 歩ける ところ）
function exitPoint(spot) {
  const m = MAPS[spot.map];
  if (!m) return { map: 'overworld', x: POS.villagePlaza[0] + 0.5, y: POS.villagePlaza[1] + 0.5 };
  const ok = (x, y) => !isBlocked(m, x, y, () => true) && !TILE_INFO[tileAt(m, x, y)]?.water;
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
    // 手伝っている なかまの 画面の 光も けす（party.js の worldTreasure）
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
      rec.cleared = true; rec.found = true; m.char.flags[flag] = true;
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
  // 第117回: ダイゴが くれるのは ふつうの 地図（金の 地図・謎の 地図に しない）
  const give = (lv) => {
    const rec = grantTreasureMap(world, c, { lv, map: 'overworld', plain: true });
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
    if (!give(1)) return;
    c.flags.tm_intro = true;
    say('持っている地図は、メニューの「道具」で見られるぞ。',
      '洞窟から出たい時は、入ってきた階段か、帰り道の羽を使うとよい。',
      '魔物を倒すと、宝の地図を落とすこともあるそうじゃ。\nがんばりなされ！');
    world.markDirty();
    return;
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
    removeTreasureMap(c, rec.id);
    return reply(true, `${tmTitle(rec)}を捨てた。`);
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
