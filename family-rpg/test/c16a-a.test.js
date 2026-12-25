// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」（第156回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch2.md）。幕は 閉じた まま、開いた 形は べつの node で ためす
import { test } from 'node:test';
import { shutForm } from './shut-form.js';
import { PART5_C16D_OPEN, C16D, C16D_MAP } from '../public/js/shared/maps/c16d-flags.js';
import { VALLEY_POS16D } from '../public/js/shared/maps/c16d-rows.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { TILE_INFO } from '../public/js/shared/tiles.js';
import { PART5_C16A_OPEN, C16A, C16A_MAP, C16A_MAP_IDS } from '../public/js/shared/maps/c16a-flags.js';
import { C16A_CHEST_IDS, C16A_SHOP } from '../public/js/shared/maps/c16a-names.js';
import { C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { ROAD_POS16A as R, VAL_POS16A as V, CAVE_POS16A as K } from '../public/js/shared/maps/c16a-rows.js';
import { C16A_HOOKS, c16aScripts, objective16a, C16A_OBJ, C16A_OBJ_ALL, CH16A_OBJECTIVE_TARGETS, CH16A_OBJECTIVE_TALK } from '../public/js/shared/data/story-c16a.js';
import { MAX16, NEED16, yuOf } from '../public/js/shared/world/qv-scenes-c16a.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const FILES = ['maps/c16a-flags', 'maps/c16a-names', 'maps/c16a-rows', 'maps/c16a', 'data/story-c16a', 'world/qv-scenes-c16a'].map((f) => `public/js/shared/${f}.js`);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

shutForm(import.meta.url, PART5_C16A_OPEN, '下じき: 幕は 閉じて いる・どこからも 入れない・目標の 文と 行き先と ひとこと', () => {
  assert.equal(PART5_C16A_OPEN, false);
  const x = { flag: (f) => f !== C16A.act1, c: {} }, shut = c16aScripts(false);
  for (const k of Object.keys(shut)) { assert.deepEqual(shut[k](x), [], k); assert.ok(SCRIPTS[k], k); }
  for (const m of Object.values(MAPS)) if (!C16A_MAP_IDS.includes(m.id)) assert.ok(!(m.warps || []).some((w) => /^c16a/.test(w.to.map)), `${m.id} から 入れない`);
  assert.ok(!MAPS[C15C_MAP.village].triggers.some((t) => /^c16a/.test(t.id)), '村の 話も まだ');
  assert.ok(!Object.keys(SHOPS).includes(C16A_SHOP), '店は 一覧に 出ない');
  for (const t of C16A_OBJ_ALL) { assert.ok(CH16A_OBJECTIVE_TARGETS[t]?.length, t); assert.ok(Object.values(CH16A_OBJECTIVE_TALK[t]).every((s) => s.length >= 9), t); }
  assert.equal(objective16a(() => false), C16A_OBJ.go); assert.equal(objective16a(() => true), C16A_OBJ.act1);
});

test('字の きまり・せりふの 長さ・書かない こと', () => {
  let n = 0;
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`);
    assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/ \/\/ .*$/, '')).join('\n');
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { if (!/[ぁ-んァ-ン一-龠]/.test(m[1])) continue; n++; const ls = m[1].replace(/\{n:\w+\}/g, 'ああああああああ').replace(/\{buddy\}|\{name\}/g, 'ああああ').split('\\n'); assert.ok(ls.length <= 2 && ls.every((l) => [...l].length <= 28), `長い: ${m[1]}`); }
    for (const w of ['カイ', 'ロボット', '卵から', 'お母さん', '悪者', '鉄', '倒し']) assert.ok(!src.includes(w), `「${w}」を 書かない: ${f}`);
  }
  assert.ok(n > 180, `せりふ ${n}`);
  assert.deepEqual(C16A_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C16A_CHEST_IDS].sort());
});

test('地図: どこへも 行ける・場面の トリガーは すりぬけられない', () => {
  const list = { [C16A_MAP.road]: [R.arrive, [R.south[0], R.north[1], R.northIn]], [C16A_MAP.valley]: [V.arrive, [V.south[0], V.caveIn, { x: 36, y: 20 }, { x: 10, y: 15 }]], [C16A_MAP.cave_1]: [K.arrive1, [K.in1[0], K.up1[0], K.back1]], [C16A_MAP.cave_2]: [K.arrive2, [K.in2[0], { x: 17, y: 16 }]] };
  for (const [id, [from, to]] of Object.entries(list)) {
    const m = MAPS[id];
    for (const has of [() => false, () => true]) { // 湯を ほる 前も あとも
      const s = new Set([from.y * m.w + from.x]), q = [[from.x, from.y]];
      while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || s.has(k) || isBlocked(m, X, Y, has)) continue; s.add(k); q.push([X, Y]); } }
      for (const p of to) assert.ok(s.has(p.y * m.w + p.x), `${id} ${p.x},${p.y}`);
      for (const c of m.chests) assert.ok(D4.some(([a, b]) => s.has((c.y + b) * m.w + c.x + a)), c.id);
      for (const t of m.triggers) assert.ok(Array.from({ length: t.w * t.h }, (_, i) => (t.y + Math.floor(i / t.w)) * m.w + t.x + (i % t.w)).some((k) => s.has(k)), t.id);
      // この 幕の 場面の 線だけ（先の 幕の 所は、よけて 通って よい 物。必要な 場面かは 先の 幕の テストが 見る）
      // 2つの 山の 名前の つづき（c16d_name_event）は、谷の まん中を 広く かこむ 所。道を ふさぐ 線では ない: 場面の とちゅうで 切れた 人は、この 中に 立って いる。
      //   谷を よけて 歩いても、山の 心ぞうの 同じ 場面で つづきに なる（名前が つくまで 先の とびらへは 行けない）
      for (const t of m.triggers.filter((q) => q.script.startsWith('c16a_'))) for (let x = 0; x < m.w; x++) if (s.has(t.y * m.w + x) && !(t.id === 'c16a_hole_event' && (x < 22 || x > 49))) assert.ok(x >= t.x && x < t.x + t.w, `${t.id} の すき間 ${x}`);
    }
    for (const t of m.tiles) assert.ok(TILE_INFO[t], `${id}: タイル ${t}`);
  }
});

test('2つの 山の 名前の とちゅうで 切れた 人: 谷に いても つづきが 始まる・谷を よけても 先へ ぬけられない', { skip: !PART5_C16D_OPEN }, () => {
  const v = MAPS[C16A_MAP.valley], h = MAPS[C16D_MAP.heart], S = VALLEY_POS16D.stand, t = v.triggers.find((q) => q.script === 'c16d_name_event');
  for (const [a, b] of [[0, 0], ...D4]) assert.ok(S.x + a > t.x && S.x + a < t.x + t.w - 1 && S.y + b > t.y && S.y + b < t.y + t.h - 1, '立つ 所は 場面の まん中');
  assert.ok(condOk(t.show, (f) => f === C16D.boss) && !condOk(t.show, () => true) && !condOk(t.show, () => false));
  assert.ok(h.triggers.some((q) => q.script === 'c16d_name_event' && condOk(q.show, (f) => f === C16D.boss)), '山の 心ぞうでも つづきから');
  const up = h.warps.filter((w) => w.to.map === C16D_MAP.door); assert.ok(up.length); for (const w of up) assert.ok(!condOk(w.show, (f) => f !== C16D.name), 'とびらへは 名前の あと');
});

test('湯かげん: どんな 開け方を しても ちょうど よく できる（しっぱいが ない）', () => {
  assert.equal(yuOf(2, 0), 'hot'); assert.equal(yuOf(0, 2), 'cold'); assert.equal(yuOf(3, 3), 'good');
  for (let r = 0; r <= MAX16; r++) for (let b = 0; b <= MAX16; b++) { const z = Math.max(r, b, NEED16); assert.ok(z <= MAX16 && yuOf(z, z) === 'good'); }
});

const run = (mode) => { const r = spawnSync(process.execPath, ['--import', './test/c15a-open-hook.mjs', 'test/c16a-play.mjs', mode], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000 }); assert.equal(r.status, 0, r.stderr.slice(-900)); return r.stdout.trim().split('\n').map((q) => JSON.parse(q)); };
test('通し: 1人で・3人で、はじめから 幕の 終わりまで。見た目の 品は 1人 1つずつ・店・村との 行き来', () => assert.equal(run('story').length, 2));
test('とちゅうで 切れても つづきから・負けても また いどめる', () => assert.equal(run('cut').length, 4));
test('台本の あとかたづけ: かくした 人・置いた 役者・かくした 仲間は、場面の 中で もどす', () => {
  const flat = (l) => l.flatMap((q) => (Array.isArray(q?.[0]) ? flat(q) : q?.[0] === 'choice' ? [q, ...flat(q[3].flat())] : [q]));
  const s = c16aScripts(true), has = (...on) => ({ flag: (f) => on.includes(f), c: {} });
  const scenes = { start: s.c16a_start_event(has('c15_clear')), see: s.c16a_see_event(has(C16A.start)), nobose: s.c16a_nobose_event(has(C16A.drum)), hole: s.c16a_hole_event(has(C16A.cave)), bath: C16A_HOOKS.bathScene() };
  for (const [k, list] of Object.entries(scenes)) {
    const st = { npc: new Set(), act: new Set(), guest: false, night: false }; assert.ok(list.length > 5, k);
    for (const [op, a, b] of flat(list)) { if (op === 'hideNpc') b === false ? st.npc.delete(a) : st.npc.add(a); if (op === 'actor') st.act.add(a); if (op === 'remove') st.act.delete(a); if (op === 'guestHide') st.guest = a; if (op === 'night') st.night = a !== undefined; }
    assert.deepEqual([[...st.npc], [...st.act], st.guest, st.night], [[], [], false, false], k);
  }
});
