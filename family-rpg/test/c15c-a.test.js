// 第5部 第1章 第3幕「ドンドコ村」（第153回 物語の 係）※ ネタバレ注意（docs/plan-part5.md の 6）。幕は 閉じた まま、開いた 形の 台本で ためす
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { PART5_C15C_OPEN, C15C, C15C_LINE, C15C_MAP, C15C_MAP_IDS, C15C_GO_OBJ } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_CHEST_IDS, C15C_FOLK } from '../public/js/shared/maps/c15c-names.js';
import { VIL_POS15C as V, JUN_POS15C as J, FALL_POS15C as F, COVE_POS15C as P } from '../public/js/shared/maps/c15c-rows.js';
import { FIXED_C15C, ZONE_BG_C15C } from '../public/js/shared/data/encounters-c15c.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { c15cScripts, objective15c, C15C_OBJ_ALL, CH15C_OBJECTIVE_TARGETS, CH15C_OBJECTIVE_TALK, TALK } from '../public/js/shared/data/story-c15c.js';
import { SIGS, hitsOf, drumLine, drumKnown, drumNoise, sigFlag, judgeBeat } from '../public/js/shared/drum-talk.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c15c-flags', 'maps/c15c-names', 'maps/c15c', 'data/story-c15c', 'data/c15c-crew', 'world/qv-scenes-c15c', 'world/qv-scenes-c15c2', 'world/qv-scenes-c15c3', 'world/qv-scenes-c15c4', 'data/quests-c15c', 'data/quests-c15c-scripts', 'drum-talk'].map((f) => `public/js/shared/${f}.js`);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

test('下じき: 名前の 約束・旗と 道が 合う・目標の 文と 行き先と ひとこと', () => {
  assert.deepEqual(C15C_LINE, ['c15c_start', 'c15c_words', 'c15c_feast', 'c15c_jungle', 'c15c_sneak', 'c15c_mid', 'c15c_boss', 'c15_act3']);
  const x = { flag: (f) => f !== C15C.act3, c: {} }, shut = c15cScripts(false);
  for (const k of Object.keys(shut)) if (k !== 'c15c_plate_fall1') assert.deepEqual(shut[k](x), [], k);
  assert.equal(MAPS.c15b_nest.warps.some((w) => w.to.map === C15C_MAP.village), PART5_C15C_OPEN, '北は 旗が 開いた 時だけ 通れる');
  for (const t of C15C_OBJ_ALL) { assert.ok(CH15C_OBJECTIVE_TARGETS[t]?.length, t); assert.ok(Object.values(CH15C_OBJECTIVE_TALK[t]).every((s) => s.length >= 9), t); }
  assert.equal(objective15c(() => false), C15C_GO_OBJ);
});

test('太鼓の 言葉: たたき方は 絵と 同じ・おぼえた 分だけ 読める・長さは のびない・数が 合えば よい', () => {
  const art = readFileSync(new URL('../public/js/client/render/c15c-npc-art.js', import.meta.url), 'utf8');
  for (const s of SIGS) assert.ok(art.includes(`${s.n}: '${s.beat}'`), `合図 ${s.n} の たたき方`);
  for (const [k, t] of Object.entries(TALK)) {
    assert.ok(C15C_FOLK[k], k); assert.equal(drumKnown(t.a, () => false), 0); assert.equal(drumKnown(t.a, () => true), 1);
    const none = drumLine(t.a, () => false), all = drumLine(t.a, () => true); assert.ok(!/[{}]/.test(none + all) && none !== all, k); assert.ok(none.split('\n').every((l) => [...l].length <= 32), none);
    let last = 0; for (let n = 1; n <= 5; n++) { const v = drumKnown(t.a, (f) => [1, 2, 3, 4, 5].slice(0, n).some((q) => sigFlag(q) === f)); assert.ok(v >= last); last = v; }
  }
  assert.equal(drumNoise('木の実'), drumNoise('木の実'));
  assert.deepEqual([hitsOf('DdD'), judgeBeat('DdD', [0, 430, 600, 860]), judgeBeat('DdD', [0, 100])], [4, { n: true, great: true }, { n: false, great: false }]);
});

test('字の きまり・せりふの 長さ・書かない こと・船団の 名前は 1つの ファイルだけ', () => {
  let n = 0;
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`);
    assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*(\/\/|cond:)/.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');
    // 船団の 戦いの 文（CREW_BATTLE。技の 説明・ヒント）は 長さの きまりが ちがう → test/c15c-b.test.js
    for (const m of src.split('export const CREW_BATTLE')[0].matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { if (!/[ぁ-んァ-ン一-龠]/.test(m[1])) continue; n++; const ls = m[1].replace(/\{buddy\}|\{name\}/g, 'ああああ').replace(/\{\d([^}]*)\}/g, '$1').split('\\n'); assert.ok(ls.length <= 2 && ls.every((l) => [...l].length <= 32), m[1]); }
    for (const w of ['鉄', 'カイ', 'ロボット', '卵から', '未開', 'おくれて', '原始']) assert.ok(!src.includes(w), `「${w}」を 書かない: ${f}`);
    if (!f.includes('crew')) for (const w of ['ツリバリ', 'チクタク', 'ウキ', 'オモリ', 'サーカス']) assert.ok(!src.includes(w), `船団の 名前は c15c-crew.js だけ: ${f}「${w}」`);
  }
  assert.ok(n > 200, `せりふ ${n}`);
  assert.deepEqual(C15C_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C15C_CHEST_IDS].sort());
});

test('地図: どこへも 行ける（はしご・つる・花・とび石で）・帰り道も ある', () => {
  // ワープ（同じ 地図）と つる・花を 道と 見て ひろがる
  const hops = { [C15C_MAP.jungle]: [...J.vines.flatMap((v) => [[v.a, v.b], [v.b, v.a]]), ...J.blooms.flatMap((b) => b.to.map(([, x, y]) => [b, { x, y }]))] };
  const reach = (id, s) => {
    const m = MAPS[id], seen = new Set(), q = [[s.x, s.y]], add = (x, y) => { const k = y * m.w + x; if (x < 0 || y < 0 || x >= m.w || y >= m.h || seen.has(k) || isBlocked(m, x, y, () => false)) return; seen.add(k); q.push([x, y]); };
    seen.add(s.y * m.w + s.x);
    while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) add(x + a, y + b); for (const w of m.warps) if (w.x === x && w.y === y && w.to.map === id) add(Math.floor(w.to.x), Math.floor(w.to.y)); for (const [a, b] of hops[id] || []) if (Math.hypot(a.x - x, a.y - y) < 1.2) { assert.ok(!isBlocked(m, b.x, b.y, () => false), `${id} 着く 所 ${b.x},${b.y}`); add(b.x, b.y); } }
    return seen;
  };
  const list = { [C15C_MAP.village]: [V.arrive, [V.east[1], V.decks.mid, V.decks.east, V.decks.west, ...V.hide, ...V.fruits, ...[1, 2, 3, 4, 5].flatMap((n) => V.sig[n].stands), V.south[0]]], [C15C_MAP.jungle]: [J.arrive, [J.north[0], J.west[0], ...J.blooms.map((b) => ({ x: b.x + 1, y: b.y })), { x: 37, y: 27 }]], [C15C_MAP.fall]: [F.arrive, [F.into[0], F.cave, F.east[0], F.south[0], { x: 74, y: 10 }]], [C15C_MAP.cove]: [P.arrive, [...P.cages.map((c) => ({ x: c.x, y: c.y + 2 })), ...P.hides.map(([x, y]) => ({ x, y: y + 1 })), { x: 45, y: 33 }, P.west[0]]] };
  for (const [id, [from, to]] of Object.entries(list)) {
    const m = MAPS[id], s = reach(id, from);
    for (const p of to) assert.ok(s.has(p.y * m.w + p.x), `${id} ${p.x},${p.y}`);
    for (const c of m.chests) assert.ok(D4.some(([a, b]) => s.has((c.y + b) * m.w + c.x + a)), c.id);
    for (const t of m.tiles) assert.ok(TILE_INFO[t] || t === T.VOID, `${id}: タイル ${t}`);
    for (const nn of m.npcs) assert.ok(TILE_INFO[m.tiles[nn.y * m.w + nn.x]] && !TILE_INFO[m.tiles[nn.y * m.w + nn.x]].solid, `${id} ${nn.id} の 足もと`);
  }
  for (const b of J.blooms) for (const [, x, y] of b.to) { const s = reach(C15C_MAP.jungle, { x, y }); assert.ok(s.has(J.arrive.y * MAPS[C15C_MAP.jungle].w + J.arrive.x), `花の 先 ${x},${y} から 帰れる`); }
});

test('遊び: 合図は きちんと・連打・絵の どれでも 進む（絵の 札は どこに 出ても えらべる）・おりは 1人でも 4人でも 開く（灯りを よけなくても 終わる）', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c15a-open-hook.mjs', 'test/c15c-play.mjs', 'check'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 });
  assert.equal(r.status, 0, r.stderr.slice(-800));
  for (const l of r.stdout.trim().split('\n').map((q) => JSON.parse(q))) assert.ok(l.ok, JSON.stringify(l));
});

test('クエスト a24〜a26: 1人でも 2人でも 終わる・でたらめに たたいても 進む', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c15a-open-hook.mjs', 'test/c15c-quests-play.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 });
  assert.equal(r.status, 0, r.stderr.slice(-800));
  assert.equal(Object.keys(JSON.parse(r.stdout.trim().split('\n').pop())).length, 8);
});

test('つなぎ（第153回）: 魔物の 表は 密林・滝・入江・入江は ボスの あとだけ・店の 8品・見た目の 6品は 別々の 所で 1回ずつ・負けた 時は 入江の 手前', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c15a-open-hook.mjs', 'test/c15c-wire-play.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 });
  assert.equal(r.status, 0, r.stderr.slice(-800));
});

test('入江は いつも 夜: 戦いの 背景も 夜の 絵', () => {
  assert.equal(MAPS[C15C_MAP.cove].night15, true);
  for (const bg of [...Object.values(FIXED_C15C).map((e) => e.bg), ZONE_BG_C15C.t15c_cove]) assert.ok(battleBgSpec(bg)?.night, bg);
});
