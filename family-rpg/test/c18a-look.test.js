// 第6部 第1章: 見せたい 物を 画面に 入れる カメラ（client/render/look-fit.js）と、遠くの 声の 字の 高さ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fitView, fitFlat, clearArea, spotOn } from '../public/js/client/render/look-fit.js';
import { PITCH, viewHalf } from '../public/js/client/render/field-dot.js';
import { lookPerch } from '../public/js/shared/data/story-c18a-in.js';
import { TP } from '../public/js/shared/maps/c18a-spots.js';
import { MAPS } from '../public/js/shared/maps/index.js';

const SIZES = [[390, 844], [844, 390], [640, 360], [667, 375], [1280, 800], [1920, 1080], [360, 640]], FT = Math.tan(17.5 * Math.PI / 180);
const seen = (r, p, w, h) => spotOn(p, { x: r.x, z: r.y - 0.3 }, viewHalf(w, h) / FT * r.zoom, w / h);
const inArea = (q, c) => q[0] >= c[0] - 0.02 && q[1] >= c[1] - 0.02 && q[0] <= c[2] + 0.02 && q[1] <= c[3] + 0.02;

test('帆柱の 上の フウラ: どの 画面でも 体が ぜんぶ、文の 窓・声の 字に かからない 所に 入る', () => {
  for (const [w, h] of SIZES) for (const area of ['talk', 'voice']) {
    const [, x, y, o] = lookPerch(area), m = MAPS.c18a_drift, r = fitView({ x, y }, o.pts, area, { w, h, mw: m.w, mh: m.h });
    assert.ok(r.n >= 3, `${w}x${h} ${area} ${r.n}`); assert.ok(r.zoom <= 1.801);
    for (const p of o.pts.slice(0, r.n)) assert.ok(inArea(seen(r, p, w, h), clearArea(area, w, h)), `${w}x${h} ${area} ${p}`);
  }
});
test('夜の 頂上: 立って いる 家族 5人と、フウラ・ハルカが いっしょに 入る', () => {
  const m = MAPS.c18a_top, fire = TP.fire, pts = [[fire.x - 1.2, fire.y - 0.4, 3], [fire.x + 3.6, fire.y + 0.7, 0], [fire.x - 5.4, fire.y - 0.4, 0.4]];
  const fam = [[0, 0], [-1, 0], [1, 0], [0, 1], [-1, 1]].flatMap(([a, b]) => [[TP.stand.x + a, TP.stand.y + 0.5 + b, 2], [TP.stand.x + 1 + a, TP.stand.y + 0.5 + b, 0]]);
  for (const [w, h] of SIZES) { const l = [...fam, ...pts], r = fitView({ x: fire.x + 1, y: fire.y + 0.6 }, l, 'voice', { w, h, mw: m.w, mh: m.h }); assert.equal(r.n, l.length, `${w}x${h}`); for (const p of l) assert.ok(inArea(seen(r, p, w, h), clearArea('voice', w, h)), `${w}x${h} ${p}`); }
});
test('2D でも、大事な 物から 入る・点が ない 時は もとの 所', () => {
  const [, x, y, o] = lookPerch('talk');
  for (const [w, h, vw, vh] of [[390, 844, 195, 422], [844, 390, 422, 195], [1280, 800, 427, 267]]) { const r = fitFlat({ x, y }, o.pts, 'talk', { w, h, vw, vh }); assert.ok(r.n >= 1); const p = o.pts[0], top = 0.5 + (p[1] - p[2] - p[3] - r.y + 0.5) / (vh / 16); assert.ok(top >= clearArea('talk', w, h)[1] - 0.01 && top < 0.7, `${w}x${h} ${top}`); }
  assert.deepEqual(fitView({ x: 9, y: 9 }, [], 'voice', { w: 390, h: 844 }), { x: 9, y: 9, zoom: 1, n: 0 });
  assert.ok(Math.abs(PITCH - 55 * Math.PI / 180) < 1e-9);
});
test('遠くの 声の 字: 読む 間は 濃いまま・2だんとも、カメラが あけた 所より 上', () => {
  const css = readFileSync(new URL('../public/css/style.css', import.meta.url), 'utf8'), at = (re) => Number(re.exec(css)[1]);
  assert.match(css, /@keyframes voice18 \{ 0% \{ opacity: 0; \} 13%, 80% \{ opacity: 1; \}/);
  const tall = at(/\.voice18 \{ --top: (\d+)%/), wide = at(/orientation: landscape\) \{ \.voice18 \{ --top: (\d+)%/);
  for (const [w, h] of SIZES) { const fs = Math.max(14, Math.min(22, Math.min(w, h) * 0.016 + 8)), bottom = ((w > h ? wide : tall) / 100) * h + fs * (2.7 + 1.14 * 2.34); assert.ok(bottom / h <= clearArea('voice', w, h)[1] + 0.03, `${w}x${h} ${bottom / h}`); }
});
