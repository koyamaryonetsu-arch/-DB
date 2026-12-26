// 第5部 第3章の 軽さ: 色の ない 大地（render/c17c-pale.js）は、毎コマ 画面 ぜんぶに 重ねぬりを せず、先に 作った 紙の 色の 写しを つかう
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { C17C, C17C_CALLS, C17C_NEED } from '../public/js/shared/maps/c17c-flags.js';
import { palePick, paleGround2D, paleBoth, palePart, calmMap, paleState } from '../public/js/client/render/c17c-pale.js';
import { ruraPlaceTable, ruraPlaceIds, ruraShown } from '../public/js/shared/data/rura-places.js';

let made = 0, blends = 0;
const ctx = () => { const g = { save() {}, restore() {}, beginPath() {}, closePath() {}, lineTo() {}, moveTo() {}, rect() {}, clip() { g.clips = (g.clips || 0) + 1; }, clearRect() {}, drawImage() {}, fillRect() { if (g.globalCompositeOperation !== 'source-over') blends++; }, fill() { blends++; }, globalCompositeOperation: 'source-over' }; return g; };
globalThis.document ??= { createElement: () => { made++; const g = ctx(), c = { width: 0, height: 0, getContext: () => g }; return c; } };
const field = (id, flags, at) => ({ map: MAPS[id], hasFlag: (k) => flags.has(k), actors: new Map(), me: at, skyFx: { quality: 1 }, vw: 195, vh: 422 });
const tile = () => ({ width: 16, height: 16, res: 1 });

test('2D の 地面: 止まって いる 間は 重ねぬりを しない。マスの 写しは 1回だけ 作る', () => {
  const f = field('c15a_beach', new Set([C17C_NEED]), { x: 43, y: 40 }), g = ctx(), c = tile(), i = 40 * f.map.w + 43;
  const a = palePick(f, '#123456')(c, i); assert.notEqual(a, c); assert.equal(a.res, 1); const m0 = made, b0 = blends;
  for (let n = 0; n < 5; n++) { assert.equal(palePick(f, '#123456')(c, i), a); paleGround2D(f, g, 400, 400, 25, 25, 37, 51, () => assert.fail('輪の ない 時は かき直さない'), '#123456'); }
  assert.equal(made, m0); assert.equal(blends, b0);
  assert.notEqual(palePick(f, '#000000')(c, i), a, 'すきまの 下の 色が ちがう 地図では 作り直す');
});
test('輪が ひろがる 間: 外は 紙の 色の まま、輪の 中は かわった マスだけ、色の ある 絵で', () => {
  const flags = new Set([C17C_NEED]), f = field('c15a_beach', flags, { x: 43, y: 40 }), g = ctx(), c = tile(); palePick(f, '#000'); flags.add(C17C_CALLS.camp); paleState(f);
  const w = f.map.w, camp = 40 * w + 43, shore = 15 * w + 26, pick = palePick(f, '#000'); assert.ok(f.pale17s.busy); assert.notEqual(pick(c, camp), c); const seen = [];
  paleGround2D(f, g, 400, 400, 20, 10, 50, 50, (x, y, p) => { seen.push(y * w + x); assert.equal(p(c, y * w + x), c); }, '#000'); assert.ok(seen.includes(camp) && !seen.includes(shore) && g.clips === 1);
});
test('うしろの けしきが 見える 地図（首長の 背中・高い 岩）: ぜんぶ 色なしの 間は 写しで。輪が ひろがる 間は これまでの ぬり方', () => {
  for (const id of ['c15b_back', 'c15b_rock']) {
    const flags = new Set([C17C_NEED]), f = field(id, flags, { x: 18, y: 14 }), g = ctx(); assert.ok(palePick(f, '#000') && f.pale17s.whole, id); const b0 = blends; paleGround2D(f, g, 100, 0, 6, 0, 18, 25, () => {}, '#000'); assert.equal(blends, b0, id);
    flags.add(C17C.rest); assert.equal(palePick(f, '#000'), null, id); assert.ok(f.pale17s.busy && !f.pale17s.whole); f.pale17s.t0 -= 1500; paleGround2D(f, g, 100, 0, 6, 0, 18, 25, () => {}, '#000'); assert.ok(blends > b0, id);
  }
});
test('物: 部品ごとに 1回だけ 作る', () => { const A = { width: 400, height: 400 }, a = paleBoth(A, 0, 0, 40, 40), b = palePart(A, 0, 0, 40, 40), m = made; assert.equal(paleBoth(A, 0, 0, 40, 40), a); assert.equal(palePart(A, 0, 0, 40, 40), b); assert.equal(made, m); assert.notEqual(paleBoth(A, 40, 0, 40, 40), a); });
test('2.5D: 境目の ゆらぎを とばすのは、まわり 2マスが ぜんぶ おなじ 所だけ', () => {
  const w = 12, h = 9, a = new Uint8Array(w * h).fill(1), b = a.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < 5; x++) b[y * w + x] = a[y * w + x] = 0;
  const q = calmMap({ map: { w, h }, a, b }); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) assert.equal(q[y * w + x], x <= 2 || x >= 7 ? 1 : 0, `${x},${y}`);
  b.fill(0); assert.ok(calmMap({ map: { w, h }, a, b }).every((v, i) => v === (i % w <= 2 ? 1 : 0)), 'よぶ 前と 後が ちがう 所は、とばさない');
});
test('ルーラの 行き先の 表: 1つずつ 見ても、前と おなじ', () => {
  const t = ruraPlaceTable(), ids = Object.keys(t), been = new Set(ids.filter((_, i) => i % 2)), flags = Object.fromEntries(ids.map((k, i) => [t[k].need, i % 3 === 0]).filter(([k]) => k));
  const want = ids.filter((id) => id !== 'shrine' && (t[id].need ? !!flags[t[id].need] : been.has(id))); assert.deepEqual(ruraPlaceIds(been, flags), want); assert.ok(want.length > 5); assert.equal(ruraShown('nai', been, flags), false);
});
