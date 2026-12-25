// 第5部 第3章 第1幕「とびらの中」（第159回 物語の 係）: 下じき・字・地図・名前・毛布配り・通し（通しは test/c17a-play.mjs を 幕を 開けた 形で べつの node で）
import { test } from 'node:test';
import { shutForm } from './shut-form.js';
import { PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
import { C17B_OBJ } from '../public/js/shared/data/c17b-objective.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { SCRIPTS, STORY_STEPS } from '../public/js/shared/data/story.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { PART5_C17A_OPEN, C17A, C17A_LINE, C17A_MAP, C17A_MAP_IDS, C17A_NEED, C17A_BATTLE } from '../public/js/shared/maps/c17a-flags.js';
import { C17B_MAP_IDS } from '../public/js/shared/maps/c17b-flags.js';
import { C16D, C16D_LINE, C16D_MAP } from '../public/js/shared/maps/c16d-flags.js';
import { C17A_MARK, C17A_ROBOS, C17A_CHEST_IDS, C17A_SHOP, roboArt17 } from '../public/js/shared/maps/c17a-names.js';
import { TE, TE_OLD } from '../public/js/shared/maps/c17a-tiles.js';
import { IRON_POS17A as P, ROOM_POS17A as R, ROBOS17A, PILES17A, PLATES17A, IRON_ROWS17A, TREES17A } from '../public/js/shared/maps/c17a-rows.js';
import { c17aScripts, CH17A_OBJECTIVE_TARGETS, CH17A_OBJECTIVE_TALK, C17A_AFTER } from '../public/js/shared/data/story-c17a.js';
import { C17A_OBJ, objective17a } from '../public/js/shared/data/c17a-objective.js';
import { C16D_OBJ, objective16d } from '../public/js/shared/data/c16d-objective.js';
import { BLANKET17 } from '../public/js/shared/world/qv-scenes-c17a.js';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { LAND, NAME_MAX, PLACE_KEYS, cleanLand, fillLand } from '../public/js/shared/land-names.js';
import { paintC17xSpecial, C17X_SPECIALS } from '../public/js/client/render/c17x-npc-art.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c17a-flags', 'maps/c17a-names', 'maps/c17a-tiles', 'maps/c17a-rows', 'maps/c17a', 'data/c17a-objective', 'data/story-c17a', 'world/qv-scenes-c17a'].map((f) => `public/js/shared/${f}.js`);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], { iron: IRON, room: ROOM } = C17A_MAP;
const src = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');

shutForm(import.meta.url, PART5_C17A_OPEN, '下じき: 幕は 閉じて いる・今の ゲームから 入る 道も 目標も ルーラも ない・とびらは 前の まま', () => {
  assert.equal(PART5_C17A_OPEN, false); assert.equal(C17A_NEED, C16D.act4); assert.equal(C17A_LINE.at(-1), 'c17_act1');
  const shut = c17aScripts(false); for (const k of Object.keys(shut)) { for (const flag of [() => true, (f) => f === C17A_NEED]) assert.deepEqual(shut[k]({ flag, c: {} }), [], k); assert.ok(SCRIPTS[k], k); }
  const mine = new Set([...C17A_MAP_IDS, ...C17B_MAP_IDS]); // 第2幕の 地図から もどる 道は ある（第2幕の 地図へ 入る 道は ない。c17b-a.test.js） for (const m of Object.values(MAPS)) if (!mine.has(m.id)) { assert.ok(!m.warps.some((w) => mine.has(w.to?.map)), `${m.id} から 入れて しまう`); assert.ok(!m.triggers.some((t) => t.id.startsWith('c17a_')) && !(m.actions || []).some((a) => a.script.startsWith('c17a_')) && !m.gates.some((g) => String(g.flag).startsWith('c17')), m.id); }
  assert.ok(!C17A_LINE.some((f) => STORY_STEPS.includes(f))); assert.equal(objective16d((f) => C16D_LINE.includes(f)), C16D_OBJ.act4, '閉じて いる 間は 前の 目標の まま');
  assert.ok(!Object.keys(SHOPS).includes(C17A_SHOP)); assert.ok(!Object.keys(ruraPlaceTable()).includes(IRON)); assert.equal(MAPS[C16D_MAP.door].actions.filter((a) => a.script === 'c16d_x_door').length, 3);
  for (const id of Object.keys(C17A_AFTER)) { const t = JSON.stringify(SCRIPTS[id]({ flag: (f) => f !== 'c15d_missed', quest: () => 0, c: { quests: {}, flags: {} }, night: false }) || []); assert.ok(!t.includes(JSON.stringify(C17A_AFTER[id]()[0][2])), `${id} は 前の まま`); }
});
test('目標: どの 印でも 行き先と ひとことが ある', () => {
  const seen = []; for (let i = 0; i <= C17A_LINE.length; i++) seen.push(objective17a((f) => C17A_LINE.slice(0, i).includes(f))); assert.equal(seen[0], C17A_OBJ.go); assert.equal(seen.at(-1), PART5_C17B_OPEN ? C17B_OBJ.go : C17A_OBJ.act1);
  for (const [k, t] of Object.entries(C17A_OBJ)) { if (k !== 'act1') { assert.ok(CH17A_OBJECTIVE_TARGETS[t]?.length, t); for (const q of CH17A_OBJECTIVE_TARGETS[t]) assert.ok(MAPS[q.map] && q.x < MAPS[q.map].w && q.y < MAPS[q.map].h, `${t} ${q.map}`); } assert.ok(Object.values(CH17A_OBJECTIVE_TALK[t]).every((s) => s.length >= 6), t); }
});
test('字の きまり・せりふの 長さ・書かない こと', () => {
  let n = 0;
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const s = src(f).replace(/\$\{KP(17)?\}/g, '{n:keeper}').replace(/\$\{(l\[0\]\.char\.name|lead\(run\))\}/g, 'ああああああああ').replace(/\$\{[^}]*\}/g, '10');
    for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\\n]|\\.)*)`/g)) { const t = m[1] ?? m[2]; if (!/[ぁ-んァ-ン一-龠]/.test(t)) continue; n++; const ls = t.replace(/\{buddy\}/g, 'ああああ').replace(/\{n:\w+\}/g, 'ああああああああ').split('\\n'); assert.ok(ls.length <= 2 && ls.every((l) => [...l].length <= 28), `長い: ${t}`); }
    for (const w of ['カイ、', 'ゼロバン', 'ただいま号', '悪者', '白い光', '歯車', '船団', 'かける方だった']) assert.ok(!s.includes(w), `「${w}」を 書かない: ${f}`); assert.ok(!/(?<![0-9])0番/.test(s), f);
  }
  assert.ok(n > 230, `せりふ ${n}`); assert.deepEqual(C17A_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C17A_CHEST_IDS].sort());
});
test('地図: 行ける・場面の 線は すりぬけられない・木に とじこめられない', () => {
  const reach = (id, s, flags = [], wall = null) => { const m = MAPS[id], has = (f) => flags.includes(f), seen = new Set([s.y * m.w + s.x]), q = [[s.x, s.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || wall?.(X, Y) || isBlocked(m, X, Y, has)) continue; seen.add(k); q.push([X, Y]); } } return { m, has: (p) => seen.has(Math.floor(p.y) * m.w + Math.floor(p.x)), n: seen.size }; };
  const by = (r, p) => D4.some(([a, b]) => r.has({ x: p.x + a, y: p.y + b })), xy = ([x, y]) => ({ x, y });
  const r = reach(IRON, P.arrive), done = reach(IRON, P.arrive, C17A_LINE), o = reach(ROOM, R.arrive);
  for (const p of [...P.south, P.stand, P.robotStand, P.plaza, P.land, P.doorIn, P.pikaStand, { x: P.pika.x, y: P.pika.y + 1 }, P.after, ...PLATES17A.map(xy), ...ROBOS17A.map((q) => ({ x: q.x, y: q.y + 1 }))]) assert.ok(r.has(p), `鉄の森 ${p.x},${p.y}`);
  for (const p of [...PILES17A, ...ROBOS17A, P.first, P.leaf, P.trunk, P.word, P.hat, P.shop, ...P.crack]) assert.ok(by(r, p), `となり ${p.x},${p.y}`);
  assert.ok(!r.has(P.door) && done.has(P.door), '部屋は ピカピカンの あと'); for (const p of [...R.south, R.stand, R.seat, R.hole]) assert.ok(o.has(p), `部屋 ${p.x},${p.y}`); for (const p of [...R.stones, R.basket, R.back, R.lines]) assert.ok(by(o, p));
  for (const id of C17A_MAP_IDS) { const q = id === IRON ? done : o; for (const c of MAPS[id].chests) assert.ok(by(q, c), c.id); for (const t of MAPS[id].tiles) assert.ok(TILE_INFO[t], `${id}: タイル ${t}`); for (const n2 of MAPS[id].npcs) assert.ok(by(q, { x: Math.floor(n2.x), y: Math.floor(n2.y) }), n2.id); }
  for (const [z, from, to] of [[P.scene, P.arrive, P.stand], [P.robotScene, P.stand, P.robotStand], [P.plazaScene, P.robotStand, P.plaza], [P.pikaScene, P.plaza, P.pikaStand]]) { const wall = (x, y) => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h; assert.ok(!reach(IRON, from, [], wall).has(to), `${z.y} の 線を すりぬける`); }
  { const z = R.scene, wall = (x, y) => x >= z.x && y === z.y && x < z.x + z.w; assert.ok(!reach(ROOM, R.arrive, [], wall).has(R.stand)); }
  // 空いて いる 所の ほとんどに 行ける（木で とじた 小さな 所が ない）
  const free = MAPS[IRON].tiles.filter((t) => !TILE_INFO[t].solid).length; assert.ok(free - r.n < 12, `行けない マス ${free - r.n}`); assert.ok(TREES17A.length > 100, `木 ${TREES17A.length}`); assert.ok(IRON_ROWS17A.every((l) => l.length === IRON_ROWS17A[0].length));
  for (const [k, old] of Object.entries(TE_OLD)) { assert.ok(T[old] !== undefined, `${k} の 代わり ${old}`); assert.equal(!!TILE_INFO[TE[k]].solid, !!TILE_INFO[T[old]].solid, `${k} の 通れる・通れない`); }
});
test('名前: 卵番。8文字まで・場所の 一覧には 出ない・話す 人にも 入る・セーブの 形は 今まで どおり', () => {
  const L = LAND.keeper; assert.equal(L.ideas[0], 'コツン'); assert.equal(new Set(L.ideas).size, L.ideas.length); for (const n of L.ideas) assert.ok([...n].length <= NAME_MAX, n); assert.ok(!PLACE_KEYS.includes('keeper'));
  const e = { n: 'もこけ', by: 'ソラ', t: 5, ch: 0 }; assert.deepEqual(cleanLand({ names: { keeper: e } }).names.keeper, e); assert.equal(fillLand('{n:keeper}', { names: { keeper: e }, buddy: null }), 'もこけ'); assert.equal(fillLand('{n:keeper}', { names: {}, buddy: null }), '四角いひと');
});
test('仮の 絵: つかって いる 名前が ぜんぶ かける', () => {
  const used = new Set(FILES.flatMap((f) => [...src(f).matchAll(/c17x_[a-z0-9_]+/g)].map((m) => m[0]))); for (const s of ['_fly', '_hand', '_hold', '_sit', '_sleep', '_knock', '_land']) used.add(`c17x_keeper${s}`); for (const n of [1, 2, 3]) used.add(`c17x_hold${n}`); for (let i = 0; i < 4; i++) for (const s of ['', '_b', '_walk']) used.add(roboArt17(i, s)); used.delete('c17x_hold'); used.delete('c17x_wave'); used.delete('c17x_keeper_');
  for (const k of used) { assert.ok(C17X_SPECIALS.includes(k), k); for (const f of [0, 1]) for (const d of ['down', 'left']) { const a = paintC17xSpecial(k, d, f); assert.ok((a?.done || a?.p)?.px.some(Boolean), k); } }
  assert.equal(C17A_ROBOS.length, ROBOS17A.length); assert.ok(BLANKET17.base + 4 <= ROBOS17A.length); assert.equal(new Set([...C17A_LINE, ...Object.values(C17A_MARK), ...C17A_ROBOS]).size, C17A_LINE.length + 6 + C17A_ROBOS.length); assert.equal(C17A_BATTLE.pika, 'c17a_pikapikan'); assert.equal(C17A.act1, 'c17_act1');
});
const run = (args) => { const r = spawnSync(process.execPath, ['--import', './test/c17-open-hook.mjs', ...args], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 300000 }); assert.equal(r.status, 0, r.stderr.slice(-900)); return r.stdout; };
const play = (mode) => run(['test/c17a-play.mjs', mode]);
test('幕を 開けた 形: 前の 幕の 人の ひとこと・前からの 用事は のこる・目標の つながり', () => {
  run(['--input-type=module', '-e', `import assert from 'node:assert/strict'; import { SCRIPTS } from './public/js/shared/data/story.js'; import { C17A_AFTER } from './public/js/shared/data/story-c17a.js'; import { objective16 } from './public/js/shared/data/c16bc-objective.js'; import { C17A_OBJ } from './public/js/shared/data/c17a-objective.js';
    const ctx = (f) => ({ flag: (k) => k !== 'c15d_missed' && (k !== 'c17_act1' || f), quest: () => 0, c: { quests: {}, flags: {} }, night: false });
    for (const [id, add] of Object.entries(C17A_AFTER)) { assert.deepEqual(SCRIPTS[id](ctx(true)).slice(0, 1), add().slice(0, 1), id); assert.notDeepEqual(SCRIPTS[id](ctx(false)).slice(0, 1), add().slice(0, 1), id); }
    assert.ok(SCRIPTS.c16a_doko(ctx(true)).length > 2, 'おみやげは のこる'); const fl = (l) => (f) => l.some((p) => f.startsWith(p)); assert.equal(objective16(fl(['c16'])), C17A_OBJ.go); assert.equal(objective16(fl(['c16', 'c17'])), C17A_OBJ.act1);`]);
});
test('通し（1人）: とびらの たたき方・起こさない・起こして ばかり・名前', () => { play('one'); });
test('通し（2人・4人）', () => { play('two'); play('four'); });
test('毛布配り: 何も しなくても 終わる・分かれて いても 遊べる・山で もらう', () => { play('round'); });
test('とちゅうで 切れても 止まらない・つづきから', () => { play('cut'); });
test('どの 返事待ちで 切れても、その 時の セーブから 1つずつ 進める', () => { play('cuts'); });
test('負けても また いどめる・名前の いろいろ・あとの ひとことと 調べられる 物', () => { play('lose'); play('name'); play('after'); });
test('目標: 第2章の 終わりから 本当の 順で 進んでも、入り直しても「続きはアップデートで！」の まま 残らない', () => { play('goal'); });
