// 第5部 第3章「鉄の森」（第159回）: 板の 葉が 風で ゆれて 光る。c15-scenery.js が 2D と 2.5D の 両方で つかう（SCENE_PARTS の glint: 1 の 絵だけ）
//   ・いつも: 西の 割れ目から 来る 風の 帯が、9秒に 1回 森を 通る（うすく 光る）
//   ・森が 鳴る 場面: 役者 'ring17'（絵は c17x_wave ＝ 見えない）を 置くと、その 木から 光が 広がる。曲 c17a の 始めの 12秒と 同じ 時計:
//       0秒 1枚め → 3秒 森へ 広がり はじめる（5.5秒で すみまで）→ 3拍ずつ 波が 通る → 12秒 さいごの 1枚 → 14秒で おわり
//   ・明るさは なめらか。点めつは しない（いちばん 早い 波でも 1秒に 1回 より 少し 早い だけ）
//   ・式は JS（2D・テスト）と GLSL（2.5D）で おなじ。かえる 時は 両方
import { makeCanvas } from './pixel.js';
export const RING17 = { start: 3, spread: 2.5, reach: 60, fade: 10.6, last: 12, end: 14.5, beat: 0.75, low: 0.72 };
const sm = (a, b, v) => { const q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
const frac = (v) => v - Math.floor(v);
export const gust = (x, y, now) => 0.42 * Math.max(0, Math.cos((now / 9 - (x + y * 0.35) / 34) * Math.PI * 2)) ** 14; // 風の 帯
// t … 始まってから 何秒（−1 … 鳴って いない）・d … 始めの 木からの マス
export function ringGlow(t, d) {
  if (t < 0 || t > RING17.end) return 0;
  const one = d < 1 ? Math.max(sm(0, 0.25, t) * (1 - sm(0.6, 2.6, t)), sm(RING17.last, RING17.last + 0.25, t) * (1 - sm(RING17.last + 0.6, RING17.end, t))) : 0;
  const on = sm(0, 6, ((t - RING17.start) / RING17.spread) * RING17.reach - d) * (1 - sm(0, 1.2, t - RING17.fade - (1 - Math.min(1, d / RING17.reach)) * 0.6));
  return Math.max(one, on * (RING17.low + (1 - RING17.low) * Math.cos(((t - RING17.start) / (RING17.beat * 2) - d / 13) * Math.PI * 2)));
}
// いまの 場面: { x, y, t }（t は 秒。鳴って いなければ −1）。役者が 先に いなくなっても、14秒まで つづく
// 時計は 本当の 時間（曲と おなじ）。f.time は 画面が おそい 機械（1秒 20まいより 少ない）で おくれて いき、曲と ずれる
const clock = (f) => f.clock17 ?? performance.now(); // clock17 … テスト用
export function ringNow(f) {
  const a = f.actors?.get?.('ring17'), m = f.map;
  if (a && (f.ring17?.a !== a || f.ring17.m !== m)) f.ring17 = { a, m, x: a.x, y: a.y, at: clock(f) };
  const r = f.ring17; if (!r || r.m !== m) return { x: 0, y: 0, t: -1 };
  const t = (clock(f) - r.at) / 1000; return t > RING17.end || t < 0 ? { x: r.x, y: r.y, t: -1 } : { x: r.x, y: r.y, t };
}
export const glint = (ring, x, y, now) => Math.max(gust(x, y, now), ringGlow(ring.t, Math.hypot(x - ring.x, y - ring.y)));
export const glintLean = (g, x, now) => g * 0.045 * Math.sin(now * 5.2 + x * 1.7);
const F = (v) => v.toFixed(3);
export const GLINT_VERT = `
float gl17(vec2 p, float now, vec3 r) {
  float w = 0.42 * pow(max(0.0, cos((now / 9.0 - (p.x + p.y * 0.35) / 34.0) * 6.283185)), 14.0);
  if (r.z < 0.0) return w;
  float t = r.z, d = distance(p, r.xy), one = d < 1.0 ? max(smoothstep(0.0, 0.25, t) * (1.0 - smoothstep(0.6, 2.6, t)), smoothstep(${F(RING17.last)}, ${F(RING17.last + 0.25)}, t) * (1.0 - smoothstep(${F(RING17.last + 0.6)}, ${F(RING17.end)}, t))) : 0.0;
  float on = smoothstep(0.0, 6.0, (t - ${F(RING17.start)}) / ${F(RING17.spread)} * ${F(RING17.reach)} - d) * (1.0 - smoothstep(0.0, 1.2, t - ${F(RING17.fade)} - (1.0 - min(1.0, d / ${F(RING17.reach)})) * 0.6));
  return max(w, max(one, on * (${F(RING17.low)} + ${F(1 - RING17.low)} * cos(((t - ${F(RING17.start)}) / ${F(RING17.beat * 2)} - d / 13.0) * 6.283185))));
}`;
// 葉の 絵の 中で、光の すじが ななめに 流れる
export const GOLD17 = [255, 222, 120];
export const GLINT_FRAG = `if (vGl17.z > 0.004) { float q17 = 0.5 + 0.5 * sin(vGl17.x * 2.6 + vGl17.y * 3.4 - uNow * 4.6), l17 = dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)); diffuseColor.rgb = mix(diffuseColor.rgb, ${`vec3(${GOLD17.map((v) => F(v / 255)).join(', ')})`} * (0.45 + 1.15 * l17), min(0.92, vGl17.z * (0.72 + 0.28 * q17)) * smoothstep(0.03, 0.3, l17)); }`;
// 2D: 同じ 色に した 葉（1まいずつ 1回だけ 作って とって おく）
export function goldLeaf(src, x, y, w, h) {
  const c = makeCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, x, y, w, h, 0, 0, w, h); const im = g.getImageData(0, 0, w, h), D = im.data;
  for (let i = 0; i < D.length; i += 4) { if (!D[i + 3]) continue; const l = (D[i] * 0.3 + D[i + 1] * 0.5 + D[i + 2] * 0.2) / 255, k = 0.92 * sm(0.03, 0.3, l); for (let j = 0; j < 3; j++) D[i + j] = Math.min(255, D[i + j] * (1 - k) + GOLD17[j] * (0.45 + 1.15 * l) * k); }
  g.putImageData(im, 0, 0); return c;
}
// 鳴って いる 間、まわりを 少し だけ くらく する（金色が よく 見える）
export const ringDim = (t) => (t < 0 ? 0 : 0.3 * sm(0, 1.4, t) * (1 - sm(12.4, RING17.end, t)));
