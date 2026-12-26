// 2D の 地面の 紙（render/ground-layer.js）と、草原の 草・部品の 軽い かき方（render/c15-scenery.js・c15-dino.js）
import test from 'node:test';
import assert from 'node:assert/strict';
const mk = () => { const c = { width: 0, height: 0 }, g = { canvas: c, log: [], clearRect(...q) { g.log.push(['clear', ...q]); }, drawImage(...q) { g.log.push(q); } }; c.getContext = () => g; c.g = g; return c; };
globalThis.document ??= { createElement: mk };
const { GroundLayer } = await import('../public/js/client/render/ground-layer.js');
const { lowSheet, piece2D } = await import('../public/js/client/render/c15-scenery.js');
const { drawQuads2D } = await import('../public/js/client/render/c15-dino.js');

// 画面へ かいた 四角から、画面の マス (x, y) に どの 絵が 出て いるかを 読む
function seen(L, x0, y0, x1, y1, camX, camY) {
  const out = new Map(), ctx = { drawImage(c, sx, sy, sw, sh, dx, dy, dw, dh) { assert.ok(c === L.c && sw === dw && sh === dh && sx >= 0 && sy >= 0 && sx + sw <= L.c.width && sy + sh <= L.c.height); for (let j = 0; j < sh / 16; j++) for (let i = 0; i < sw / 16; i++) { const k = `${(dx + camX) / 16 + i},${(dy + camY) / 16 + j}`; assert.ok(!out.has(k), '2回 かかない'); out.set(k, L.on[(sy / 16 + j) * L.w + sx / 16 + i]); } } };
  L.draw(ctx, camX, camY, x0, y0, x1, y1); return out;
}
test('地面の 紙: どこへ 歩いても、マスごとに かいた 時と おなじ 絵が おなじ 所に 出る。紙は 4回までで うつす', () => {
  const L = new GroundLayer().fit(195, 422), arts = Array.from({ length: 9 }, (_, i) => ({ i })), W = 96, H = 72; let camX = 300, camY = 200, s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 200; n++) {
    camX = Math.round(Math.max(0, Math.min(W * 16 - 195, camX + (rnd() - 0.5) * 60))); camY = Math.round(Math.max(0, Math.min(H * 16 - 422, camY + (rnd() - 0.5) * 60))); if (n % 50 === 49) { camX = Math.floor(rnd() * 1300); camY = Math.floor(rnd() * 700); }
    const art = (x, y) => ((x * 7 + y * 3) % 11 === 0 ? null : arts[(x * 5 + y * 13 + Math.floor(n / 20) * ((x + y) % 3 === 0)) % 9]); // null … すきま・ときどき かわる マス（水）
    const x0 = Math.floor(camX / 16), y0 = Math.floor(camY / 16), x1 = Math.min(W - 1, Math.floor((camX + 195) / 16)), y1 = Math.min(H - 1, Math.floor((camY + 422) / 16)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.put(x, y, art(x, y));
    const m = seen(L, x0, y0, x1, y1, camX, camY); assert.equal(m.size, (x1 - x0 + 1) * (y1 - y0 + 1)); for (const [k, c] of m) { const [x, y] = k.split(',').map(Number); assert.equal(c, art(x, y), k); }
  }
});
test('地面の 紙: 止まって いる 間は 1マスも かき直さない。かわった マスだけ、前の 絵を 消してから', () => {
  const L = new GroundLayer().fit(195, 422), a = {}, b = {}; for (let y = 0; y < 27; y++) for (let x = 0; x < 13; x++) L.put(x, y, a); L.g.log.length = 0; for (let y = 0; y < 27; y++) for (let x = 0; x < 13; x++) L.put(x, y, a); assert.equal(L.g.log.length, 0);
  L.put(3, 2, b); assert.deepEqual(L.g.log, [['clear', 48, 32, 16, 16], [b, 48, 32]]); L.g.log.length = 0; L.put(3, 2, null); assert.deepEqual(L.g.log, [['clear', 48, 32, 16, 16]]);
  const c = L.c; assert.equal(L.fit(195, 422).c, c); assert.notEqual(L.fit(422, 195).c, c, '画面の むきが かわったら 作り直す'); assert.ok(L.on.every((v) => v === null));
});
test('草むらの 写し: 画面が あらい 時だけ・1回だけ', () => { const c = { width: 464, height: 504 }, o = lowSheet(c, 2); assert.deepEqual([o.width, o.height], [232, 252]); assert.equal(o.g.imageSmoothingEnabled, false); assert.equal(lowSheet(c, 2), o); assert.equal(lowSheet(c, 4), c); assert.equal(lowSheet(c, 6), c); assert.equal(lowSheet(c, 1.5), c); });
test('部品: 1つずつの 紙に 1回だけ 切り出す', () => { const A = { k: 4, canvas: { width: 4000, height: 1344 }, at: { fern: [10, 20, 30, 40] } }, p = piece2D(A, 'fern'); assert.deepEqual([p.width, p.height], [120, 160]); assert.deepEqual(p.g.log, [[A.canvas, 40, 80, 120, 160, 0, 0, 120, 160]]); assert.equal(piece2D(A, 'fern'), p); });
test('首長: 画面の 外の 部品だけ とばす', () => {
  let n = 0; const M = { a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 }, ctx = { canvas: { width: 390, height: 844 }, getTransform: () => M, setTransform() {}, transform() {}, save() {}, restore() {}, drawImage() { n++; } }, A = { k: 4, canvas: {}, has: () => true, at: { body: [0, 0, 20, 10] } }, q = { part: 'body', sh: '', uv: [0, 0, 1, 1], p: [[-10, 5], [-10, -5], [10, -5], [10, 5]] };
  const at = (x, y) => { n = 0; drawQuads2D(ctx, A, [q], x, y); return n; };
  assert.equal(at(100, 200), 1); for (const [x, y] of [[-9, 200], [204, 200], [100, -4], [100, 426]]) assert.equal(at(x, y), 1, `はしに かかる ${x},${y}`); for (const [x, y] of [[-40, 200], [240, 200], [100, -30], [100, 460]]) assert.equal(at(x, y), 0, `外 ${x},${y}`);
  M.b = 0.5; assert.equal(at(-40, 200), 1, 'ねじれた 画面では とばさない');
});
