// 第5部 第2章 第2幕「火の山」・第3幕「氷の山」（第157回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch2.md）。幕は 閉じた まま、開いた 形で ためす（受け渡しの 記録は test/pass16.test.js）
import { test } from 'node:test';
import { shutForm } from './shut-form.js';
import { PART5_C16D_OPEN } from '../public/js/shared/maps/c16d-flags.js';
import { C16D_OBJ } from '../public/js/shared/data/c16d-objective.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { TILE_INFO } from '../public/js/shared/tiles.js';
import { PART5_C16B_OPEN, C16B, C16B_LINE, C16B_MAP, C16B_MAP_IDS, C16B_NEED } from '../public/js/shared/maps/c16b-flags.js';
import { PART5_C16C_OPEN, C16C, C16C_LINE, C16C_MAP, C16C_MAP_IDS, C16C_NEED } from '../public/js/shared/maps/c16c-flags.js';
import { C16B_CHEST_IDS } from '../public/js/shared/maps/c16b-names.js';
import { C16C_CHEST_IDS, C16C_LAMPS } from '../public/js/shared/maps/c16c-names.js';
import { FOOT_POS16B as F, RIVER_POS16B as R, RIVERS16B, HALL_POS16B as H } from '../public/js/shared/maps/c16b-rows.js';
import { FOOT_POS16C as G, LAMPS16C, TER16C, CAVE_POS16C as V, HALL_POS16C as I } from '../public/js/shared/maps/c16c-rows.js';
import { c16bScripts, CH16B_OBJECTIVE_TARGETS, CH16B_OBJECTIVE_TALK } from '../public/js/shared/data/story-c16b.js';
import { c16cScripts, CH16C_OBJECTIVE_TARGETS, CH16C_OBJECTIVE_TALK } from '../public/js/shared/data/story-c16c.js';
import { C16B_OBJ, C16C_OBJ, C16BC_GO, objective16 } from '../public/js/shared/data/c16bc-objective.js';
import { SCRIPTS, STORY_STEPS } from '../public/js/shared/data/story.js';
import { KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { cellAt16, life16, ROAD16 } from '../public/js/shared/world/qv-scenes-c16b.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c16b-flags', 'maps/c16c-flags', 'maps/c16b-names', 'maps/c16c-names', 'maps/c16b', 'maps/c16c', 'data/c16bc-objective', 'data/story-c16b', 'data/story-c16c', 'world/pass16', 'world/pass-table16', 'world/qv-scenes-c16b', 'world/qv-scenes-c16c'].map((f) => `public/js/shared/${f}.js`);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

shutForm(import.meta.url, PART5_C16B_OPEN || PART5_C16C_OPEN, '下じき: 幕は 閉じて いる・今の ゲームから 入る 道も 目標も ない・始まる 条件は どちらも 第1幕の おわり だけ', () => {
  assert.equal(PART5_C16B_OPEN, false); assert.equal(PART5_C16C_OPEN, false); assert.equal(C16B_NEED, 'c16_act1'); assert.equal(C16C_NEED, 'c16_act1');
  assert.equal(C16B_LINE.at(-1), 'c16_act2'); assert.equal(C16C_LINE.at(-1), 'c16_act3');
  const x = { flag: () => true, c: {} }, y = { flag: (f) => !/act|boss/.test(f), c: {} };
  for (const shut of [c16bScripts(false), c16cScripts(false)]) for (const k of Object.keys(shut)) { assert.deepEqual(shut[k](x), [], k); assert.deepEqual(shut[k](y), [], k); assert.ok(SCRIPTS[k], k); }
  const mine = new Set([...C16B_MAP_IDS, ...C16C_MAP_IDS]);
  for (const m of Object.values(MAPS)) if (!mine.has(m.id)) assert.ok(!m.warps.some((w) => mine.has(w.to?.map)), `${m.id} から 入れて しまう`);
  for (const id of mine) assert.ok(MAPS[id].warps.every((w) => mine.has(w.to.map)), id);
  for (const t of [C16BC_GO, ...Object.values(C16B_OBJ), ...Object.values(C16C_OBJ)]) assert.ok(!KNOWN_OBJECTIVES.has(t), t);
  // 1本の 線に 入れない（入れると、片方の 山の 印が もう片方を うめて しまう）
  assert.ok(![...C16B_LINE, ...C16C_LINE].some((f) => STORY_STEPS.includes(f)));
});
test('目標: 好きな 順・とちゅうで 行き来・両方 終わったら 第4幕へ。行き先と ひとことも ある', () => {
  const o = (...l) => objective16((f) => l.includes(f));
  assert.equal(o(), C16BC_GO); assert.equal(o(...C16B_LINE), C16C_OBJ.go); assert.equal(o(...C16C_LINE), C16B_OBJ.go); assert.equal(o(...C16B_LINE, ...C16C_LINE), PART5_C16D_OPEN ? C16D_OBJ.go : C16B_OBJ.act2); assert.equal(C16B_OBJ.act2, C16C_OBJ.act3);
  assert.equal(o(C16C.start, C16C.wool), C16C_OBJ.wool); assert.equal(o(...C16C_LINE, C16B.start), C16B_OBJ.start);
  for (const [O, targets, talk, end] of [[C16B_OBJ, CH16B_OBJECTIVE_TARGETS, CH16B_OBJECTIVE_TALK, 'act2'], [C16C_OBJ, CH16C_OBJECTIVE_TARGETS, CH16C_OBJECTIVE_TALK, 'act3']]) for (const [k, t] of Object.entries(O)) { if (k !== 'go' && k !== end) assert.ok(targets[t]?.length, t); if (k !== end) assert.ok(Object.values(talk[t]).every((s) => s.length >= 6), t); }
});
test('字の きまり・せりふの 長さ・書かない こと', () => {
  let n = 0;
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`); assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { if (!/[ぁ-んァ-ン一-龠]/.test(m[1])) continue; n++; const ls = m[1].replace(/\{buddy\}/g, 'ああああ').split('\\n'); assert.ok(ls.length <= 2 && ls.every((l) => [...l].length <= 28), `長い: ${m[1]}`); }
    for (const w of ['カイ、', 'ロボット', '悪者', '星の正体', '船団', '鉄の足']) assert.ok(!src.includes(w), `「${w}」を 書かない: ${f}`);
  }
  assert.ok(n > 200, `せりふ ${n}`);
  assert.deepEqual([...C16B_MAP_IDS, ...C16C_MAP_IDS].flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C16B_CHEST_IDS, ...C16C_CHEST_IDS].sort());
});
test('地図: 行ける・行けない・ボスの 前は すりぬけられない', () => {
  const reach = (id, s, flags = [], open = new Set()) => { const m = MAPS[id], has = (f) => flags.includes(f), seen = new Set([s.y * m.w + s.x]), q = [[s.x, s.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || (isBlocked(m, X, Y, has) && !open.has(`${X},${Y}`))) continue; seen.add(k); q.push([X, Y]); } } return { has: (p) => seen.has(Math.floor(p.y) * m.w + Math.floor(p.x)), m, seen }; };
  const road = new Set(RIVERS16B.flatMap((r) => r.cells.map(([x, y]) => `${x},${y}`)));
  const list = [
    [C16B_MAP.foot, F.arrive, [], null, [F.north[1], F.northIn, { x: F.table.x, y: F.table.y + 1 }, F.south[0], F.lampScene]], [C16B_MAP.river, R.arrive, [], road, [R.north[1], ...RIVERS16B.flatMap((r) => [r.near, r.far, { x: r.a.x, y: r.a.y + 1 }, { x: r.b.x, y: r.b.y + 1 }])]], [C16B_MAP.hall, H.arrive, [C16B.act2, 'c16b_m5'], null, [H.root, H.stand]],
    [C16C_MAP.foot, G.arrive, [C16C.door, C16C.slope, ...C16C_LAMPS], null, [G.south[1], G.southIn, G.west[0], { x: G.table.x, y: G.table.y + 1 }, { x: G.lamp0.x, y: G.lamp0.y + 1 }, { x: G.kiln.x, y: G.kiln.y + 1 }, ...LAMPS16C.map((q) => ({ x: q.x, y: q.y + 1 }))]], [C16C_MAP.cave, V.arrive, [], null, [V.north[1], ...V.walls.map((q) => ({ x: q.x, y: q.y + 1 })), { x: V.fossil.x, y: V.fossil.y + 1 }]], [C16C_MAP.hall, I.arrive, [C16C.act3, 'c16c_m4'], null, [I.root, I.stand, { x: I.letter.x, y: I.letter.y + 1 }]],
  ];
  for (const [id, from, flags, open, to] of list) {
    const r = reach(id, from, flags, open || undefined), m = r.m; for (const p of to) assert.ok(r.has(p), `${id} ${p.x},${p.y}`);
    for (const c of m.chests) assert.ok(D4.some(([a, b]) => r.has({ x: c.x + a, y: c.y + b })), c.id);
    for (const t of m.tiles) assert.ok(TILE_INFO[t], `${id}: タイル ${t}`);
    for (const t of m.triggers) assert.ok(Array.from({ length: t.w * t.h }, (_, i) => ({ x: t.x + (i % t.w), y: t.y + Math.floor(i / t.w) })).some((p) => r.has(p)), t.id);
    for (const q of m.npcs) assert.ok(!TILE_INFO[m.tiles[q.y * m.w + q.x]].solid, `${id} ${q.id} の 足もと`);
  }
  // 石の 道が ない 間・戸が 開く 前・灯りが そろう 前は 先へ 行けない
  const a = reach(C16B_MAP.river, R.arrive); assert.ok(!a.has(RIVERS16B[0].far)); assert.ok(reach(C16B_MAP.river, R.arrive, [C16B.act2]).has(R.north[1]), 'クリアの あとは 道が のこる');
  assert.ok(!reach(C16C_MAP.foot, G.arrive).has({ x: 32, y: 30 })); assert.ok(!reach(C16C_MAP.foot, G.arrive, [C16C.door]).has(G.southIn)); assert.ok(!reach(C16C_MAP.hall, I.arrive).has(I.root));
  // 場面の 線を ふまずに 先へは 行けない
  for (const [id, z, from, to] of [[C16B_MAP.hall, H.scene, H.arrive, H.stand], [C16B_MAP.foot, F.lampScene, F.arrive, F.grove], [C16B_MAP.river, R.look, R.arrive, RIVERS16B[0].near], [C16B_MAP.river, R.crossScene, RIVERS16B[2].far, R.northIn], [C16C_MAP.hall, I.scene, I.arrive, I.stand], [C16C_MAP.foot, G.woolScene, G.arrive, G.kid], [C16C_MAP.foot, G.startScene, G.arrive, { x: 10, y: 14 }], [C16C_MAP.cave, V.crackScene, V.arrive, V.northIn]]) {
    const m = MAPS[id], line = m.triggers.find((t) => t.x === z.x && t.y === z.y); assert.ok(line, id);
    const seen = new Set([Math.floor(from.y) * m.w + Math.floor(from.x)]), q = [[Math.floor(from.x), Math.floor(from.y)]];
    while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || isBlocked(m, X, Y, () => false) || (X >= z.x && Y >= z.y && X < z.x + (z.w || 1) && Y < z.y + (z.h || 1))) continue; seen.add(k); q.push([X, Y]); } }
    assert.ok(!seen.has(Math.floor(to.y) * m.w + Math.floor(to.x)), `${id} の 線を すりぬける`); assert.ok(!isBlocked(m, Math.floor(to.x), Math.floor(to.y), () => false), `${id} 先`);
  }
});
test('坂: どの 道を すべっても 下の 段に 着く・上にも もどれる（氷の 上で 動けなく ならない）', () => {
  const m = MAPS[C16C_MAP.foot], slide = (x, y) => TILE_INFO[m.tiles[y * m.w + x]]?.slide, wall = (x, y) => isBlocked(m, x, y, () => false);
  const run = (x, y, dx, dy) => { do { if (wall(x + dx, y + dy)) return [x, y]; x += dx; y += dy; } while (slide(x, y)); return [x, y]; };
  for (let i = 0; i < 5; i++) for (const up of [false, true]) for (let x = 11; x < 55; x++) {
    const y0 = up ? TER16C[i + 1].y0 : TER16C[i].y1; if (wall(x, y0) || wall(x, y0 + (up ? -1 : 1))) continue;
    const seen = new Set(), q = [run(x, y0, 0, up ? -1 : 1)]; let ok = false;
    while (q.length) { const [a, b] = q.pop(); if (!slide(a, b)) { if (up ? b <= TER16C[i].y1 : b >= TER16C[i + 1].y0) ok = true; continue; } const k = `${a},${b}`; if (seen.has(k)) continue; seen.add(k); for (const [dx, dy] of D4) q.push(run(a, b, dx, dy)); }
    assert.ok(ok, `段 ${i} ${up ? '上' : '下'} x=${x}`);
  }
});
test('石の 道: のびてから しずむ・歩く 速さで まに合う・おそい 人には 長もちに なる', () => {
  assert.equal(cellAt16(5, 0), 0); assert.equal(cellAt16(5, 5 * ROAD16.grow), 1); assert.equal(cellAt16(0, life16(0) - 100), 3); assert.equal(cellAt16(0, life16(0) + 1), 0); assert.ok(cellAt16(5, life16(0) + 1) > 0, '手前から');
  for (const r of RIVERS16B) { const n = r.cells.length / 2; assert.ok(n * 1000 / 4.6 + 1500 < life16(Math.floor(n)), '歩いて まに合う'); assert.ok(9000 + n * 1000 / 2 < life16(Math.floor(n), ROAD16.max), '小さい 子でも'); }
});
const play = (mode) => { const r = spawnSync(process.execPath, ['--import', './test/c16-open-hook.mjs', 'test/c16bc-play.mjs', mode], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 }); assert.equal(r.status, 0, r.stderr.slice(-900)); return r.stdout.trim().split('\n').map((q) => JSON.parse(q)); };
test('通し（1人）: 火の 山。相棒が 氷を 運んで くる', () => { const [l] = play('fire'); assert.ok(l.wait > 5 && l.wait < 25, `待つ ${l.wait}びょう`); assert.ok(l.rivers.every((q) => q.tries === 1)); });
test('通し（1人）: 氷の 山', () => { const [l] = play('ice'); assert.ok(l.wait < 25); assert.ok(l.r.lost <= 1); });
test('通し（2人が 分かれて）: 片方が 置いた 物が もう片方に 出る。同じ パーティーでも', () => assert.equal(play('split').length, 2));
test('通し: 1人で 2つの 山を 順番に・のんびりの 3人', () => assert.equal(play('order').length, 2));
test('とちゅうで 切れても つづきから・負けても また いどめる', () => { play('cut'); });

test('同じ パーティーで 分かれた 時: 主の ごほうびは みんなに 1回ずつ・目標は いる 山の 物・台の 待ち方・火の もち', () => { play('apart'); });
