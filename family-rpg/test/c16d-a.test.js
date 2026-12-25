// 第5部 第2章 第4幕「燃える氷」（第158回 物語の 係）: 下じき・字・地図・暗い 沢・太鼓・名前の 1組・通し（通しは test/c16d-play.mjs を 幕を 開けた 形で べつの node で）
import { test } from 'node:test';
import { shutForm } from './shut-form.js';
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { C17A_OBJ } from '../public/js/shared/data/c17a-objective.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked, effectiveTile } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { PART5_C16D_OPEN, C16D, C16D_LINE, C16D_MAP, C16D_MAP_IDS, C16D_NEED } from '../public/js/shared/maps/c16d-flags.js';
import { C16D_MARK, C16D_LAMPS, C16D_CHEST_IDS } from '../public/js/shared/maps/c16d-names.js';
import { ROOT_POS16D as R, FOREST_POS16D as F, SWAMP16D as W, LAMPS16D, HEART_POS16D as H, DOOR_POS16D as O } from '../public/js/shared/maps/c16d-rows.js';
import { c16dScripts, CH16D_OBJECTIVE_TARGETS, CH16D_OBJECTIVE_TALK, bothSides } from '../public/js/shared/data/story-c16d.js';
import { C16D_OBJ, objective16d } from '../public/js/shared/data/c16d-objective.js';
import { C16B_OBJ, objective16 } from '../public/js/shared/data/c16bc-objective.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { buddyStage } from '../public/js/shared/world/c15a-steps.js';
import { offBeat, BEAT16 } from '../public/js/shared/world/qv-scenes-c16d.js';
import { LAND, NAME_MAX, PLACE_KEYS, pairKey, joinPair, splitPair, pairIdea, cleanLand } from '../public/js/shared/land-names.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c16d-flags', 'maps/c16d-names', 'maps/c16d-rows', 'maps/c16d', 'data/c16d-objective', 'data/story-c16d', 'world/qv-scenes-c16d'].map((f) => `public/js/shared/${f}.js`);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

shutForm(import.meta.url, PART5_C16D_OPEN, '下じき: 幕は 閉じて いる・今の ゲームから 入る 道も 目標も ない・はじまりは 2つの 山の 両方の あと', () => {
  assert.equal(PART5_C16D_OPEN, false); assert.deepEqual(C16D_NEED, ['c16_act2', 'c16_act3']); assert.equal(C16D_LINE.at(-1), 'c16_act4');
  const shut = c16dScripts(false); for (const k of Object.keys(shut)) { assert.deepEqual(shut[k]({ flag: () => true, c: {} }), [], k); assert.deepEqual(shut[k]({ flag: (f) => C16D_NEED.includes(f), c: {} }), [], k); assert.ok(SCRIPTS[k], k); }
  const mine = new Set(C16D_MAP_IDS); for (const m of Object.values(MAPS)) if (!mine.has(m.id)) { assert.ok(!m.warps.some((w) => mine.has(w.to?.map)), `${m.id} から 入れて しまう`); assert.ok(!m.triggers.some((t) => t.id.startsWith('c16d_')), m.id); }
  assert.ok(!C16D_LINE.some((f) => STORY_STEPS.includes(f))); assert.equal(objective16((f) => [...C16B_LINE, ...C16C_LINE].includes(f)), C16B_OBJ.act2, '閉じて いる 間は 前の 目標の まま');
  assert.equal(buddyStage({ c15d_start: true }), 4); assert.equal(buddyStage({ c15d_start: true, [C16D.side]: true }), 5);
});
test('目標: どの 印でも 行き先と ひとことが ある', () => {
  const seen = []; for (let i = 0; i <= C16D_LINE.length; i++) seen.push(objective16d((f) => C16D_LINE.slice(0, i).includes(f))); assert.equal(seen[0], C16D_OBJ.go); assert.equal(seen.at(-1), PART5_C17A_OPEN ? C17A_OBJ.go : C16D_OBJ.act4);
  for (const [k, t] of Object.entries(C16D_OBJ)) { if (k === 'act4') continue; assert.ok(CH16D_OBJECTIVE_TARGETS[t]?.length, t); assert.ok(Object.values(CH16D_OBJECTIVE_TALK[t]).every((s) => s.length >= 6), t); }
});
test('字の きまり・せりふの 長さ・書かない こと', () => {
  let n = 0;
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { if (!/[ぁ-んァ-ン一-龠]/.test(m[1])) continue; n++; const ls = m[1].replace(/\{buddy\}/g, 'ああああ').replace(/\{n:\w+\}/g, 'ああああああああ').split('\\n'); assert.ok(ls.length <= 2 && ls.every((l) => [...l].length <= 28), `長い: ${m[1]}`); }
    for (const w of ['カイ、', 'ロボット', '悪者', '星の正体', '船団', '鉄の足', '王の卵']) assert.ok(!src.includes(w), `「${w}」を 書かない: ${f}`);
  }
  assert.ok(n > 130, `せりふ ${n}`); assert.deepEqual(C16D_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C16D_CHEST_IDS].sort());
});
test('地図: 行ける・行けない・場面の 線は すりぬけられない・道は 2マス いじょう', () => {
  const reach = (id, s, flags = [], wall = null, open = null) => { const m = MAPS[id], has = (f) => flags.includes(f), a0 = Math.floor(s.x), b0 = Math.floor(s.y), seen = new Set([b0 * m.w + a0]), q = [[a0, b0]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || wall?.(X, Y) || (isBlocked(m, X, Y, has) && !open?.has(`${X},${Y}`))) continue; seen.add(k); q.push([X, Y]); } } return { has: (p) => seen.has(Math.floor(p.y) * m.w + Math.floor(p.x)), m }; };
  const road = new Set(W.cells.map(([x, y]) => `${x},${y}`));
  for (const [id, from, flags, open, to] of [
    [C16D_MAP.root, R.redIn, [], null, [...R.red, ...R.blue, R.blueIn, R.stand, ...R.south, R.southIn]], [C16D_MAP.forest, F.arrive, [], road, [...F.north, F.stand, F.mouse, W.near, W.far, F.darkStand, F.nap, ...F.east, F.eastIn, ...LAMPS16D.map((q) => ({ x: q.x, y: q.y + 1 }))]],
    [C16D_MAP.heart, H.arrive, [], null, [...H.west, H.stand, { x: H.stand.x, y: H.stand.y + 1 }, H.northIn, ...H.north, ...H.drums.map((q) => ({ x: q.x, y: q.y + 1 }))]], [C16D_MAP.door, O.arrive, [], null, [...O.south, O.stand, { x: O.door.x, y: O.door.y + 1 }]],
  ]) {
    const r = reach(id, from, flags, null, open), m = r.m; for (const p of to) assert.ok(r.has(p), `${id} ${p.x},${p.y}`);
    for (const c of m.chests) assert.ok(D4.some(([a, b]) => r.has({ x: c.x + a, y: c.y + b })), c.id);
    for (const t of m.tiles) assert.ok(TILE_INFO[t], `${id}: タイル ${t}`); for (const q of m.npcs) assert.ok(r.has(q), q.id);
    for (const t of m.triggers) assert.ok(Array.from({ length: t.w * t.h }, (_, i) => ({ x: t.x + (i % t.w), y: t.y + Math.floor(i / t.w) })).some((p) => r.has(p)), t.id);
  }
  assert.ok(!reach(C16D_MAP.forest, F.arrive).has(W.far), '沢は 道が できるまで 入れない'); assert.ok(reach(C16D_MAP.forest, F.arrive, [C16D.dark]).has(F.eastIn), 'わたった あとは 道が のこる');
  for (const [id, z, from, to, flags = []] of [[C16D_MAP.root, R.redScene, R.redIn, R.stand], [C16D_MAP.root, R.blueScene, R.blueIn, { x: 28, y: 33 }], [C16D_MAP.root, R.meetScene, { x: 18, y: 34 }, R.southIn], [C16D_MAP.forest, F.scene, F.arrive, W.near], [C16D_MAP.forest, F.swampScene, F.stand, W.near], [C16D_MAP.forest, F.darkScene, W.far, F.eastIn, [C16D.dark]], [C16D_MAP.heart, H.scene, H.arrive, H.stand], [C16D_MAP.heart, H.light, H.stand, H.northIn], [C16D_MAP.door, O.scene, O.arrive, O.stand]]) {
    const wall = (x, y) => x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + (z.h || 1); assert.ok(!(id === C16D_MAP.root && z === R.redScene ? reach(id, from, flags, wall).has({ x: 12, y: 20 }) : reach(id, from, flags, wall).has(to)), `${id} ${z.y} の 線を すりぬける`); assert.ok(MAPS[id].triggers.some((t) => t.x === z.x && t.y === z.y), `${id} 線`);
  }
  for (const [x, y] of W.cells) assert.ok([[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([a, b]) => [[0, 0], [1, 0], [0, 1], [1, 1]].every(([p, q]) => road.has(`${x + a + p},${y + b + q}`))), `浅い 所 ${x},${y} は 2マス はば`);
  const h = MAPS[C16D_MAP.heart], at = (l) => effectiveTile(h, H.heart.x, H.heart.y, (f) => l.includes(f)); assert.deepEqual([at([]), at([C16D_MARK.b1]), at([C16D_MARK.b1, C16D.beat])], [T.C16D_HEART1, T.C16D_HEART2, T.C16D_HEART3]);
  assert.ok(C16D_LAMPS.length === LAMPS16D.length); assert.ok(bothSides([{ x: 18 }, { x: 28 }]) && !bothSides([{ x: 18 }, { x: 19 }]));
});
test('太鼓: いちばん 近い「打つ 時」からの ずれ', () => { const u = BEAT16.u; assert.equal(offBeat(0), 0); assert.equal(offBeat(u), 0); assert.equal(offBeat(u * 2 + 90), 90); assert.equal(offBeat(u * 4 - 100), -100); assert.equal(offBeat(u * 8 + u * 1.5 - 40), -40); });
test('名前: 2つで 1組。案は 同じ 番めどうし・どれも 8文字まで・ちがう 名前。2つを 1つの 答えで 送る', () => {
  assert.equal(pairKey('mt_red'), 'mt_blue'); assert.equal(pairKey('mt_blue'), null); assert.equal(pairKey('valley1'), null); assert.ok(PLACE_KEYS.includes('mt_red') && PLACE_KEYS.includes('mt_blue'));
  const a = LAND.mt_red.ideas, b = LAND.mt_blue.ideas; assert.equal(a.length, b.length); assert.equal(new Set([...a, ...b]).size, a.length * 2); for (const n of [...a, ...b]) assert.ok([...n].length <= NAME_MAX, n); assert.equal(pairIdea('mt_red', 'ドン山'), 'ドコ山');
  assert.deepEqual(splitPair('mt_red', joinPair('ドン山', 'ドコ山')), ['ドン山', 'ドコ山']); assert.deepEqual(splitPair('mt_red', ''), [a[0], b[0]]); assert.deepEqual(splitPair('mt_red', '|アア山'), [a[0], 'アア山']);
  const e = { n: 'ドン山', by: 'ソラ', t: 5, ch: 0 }; assert.deepEqual(cleanLand({ names: { mt_red: e } }).names.mt_red, e, 'セーブに 入る 形は 今までと 同じ');
});
const play = (mode) => { const r = spawnSync(process.execPath, ['--import', './test/c16-open-hook.mjs', 'test/c16d-play.mjs', mode], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 }); assert.equal(r.status, 0, r.stderr.slice(-900)); return r.stdout.trim().split('\n').map((q) => JSON.parse(q)); };
test('通し（1人）: 赤い 山から・青い 山から。沢は まっすぐ 歩くだけの 人でも わたれる', () => { for (const r of play('one')) { assert.ok(r.swamp.sec < 60); assert.ok(r.beat >= 20 && r.beat <= 45, `太鼓 ${r.beat}びょう`); } });
test('通し（2人が べつべつの 山から）・名前を 2つ 書く', () => { play('two'); });
test('通し（4人）: 1人だけが 沢を わたる・ほかの 人は 動かない', () => { play('four'); });
test('太鼓: ずれても・れんだでも・見て いるだけでも 進む', () => { const [{ out }] = play('drum'); assert.ok(out['ずれ'] < 60 && out['れんだ'] < 30 && out['見てるだけ'] < 120, JSON.stringify(out)); });
test('とちゅうで 切れても 止まらない・つづきから・名前は 片方だけに ならない', () => { play('cut'); });
test('負けても また いどめる・名前の いろいろ', () => { play('lose'); play('name'); });

test('とびら: 別の 地図の 家族を 呼ぶ・来なかった 人は 後で 自分で 見られる（品は 1回）。太鼓・沢: 話を 読んで いる 家族を 待つ', () => { play('door'); });
