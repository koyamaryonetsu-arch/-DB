// 第5部 第2章 第1幕「湯けむりの谷」（第156回）: さかい目に 立つと、体の 右半分だけに 雪が つもる
//   ・つもる 量は 人ごと（key … 2.5D の entities3d の 名前）。立ち止まると ゆっくり つもり、歩くと 少し 落ち、夏の がわへ 行くと とける。冬の 奥では 体 ぜんぶに うすく
//   ・台本: f.snow16 = 1（いる 人 みんなに ぜったい 半分）／0（出さない）／null（場所で きまる）。役者 'snow16' が いる 間も 1
//   ・人の 絵は かえない。「上を 向いた ふち」だけを 白く する
//     2.5D … 画面の 部品（GPU）が その場で ぬる ＝ 絵を ふやさない・計算しない
//     2D … 雪だけの 小さな 絵（res 4）を 作って おぼえ（多くて 36まい）、人の 上に かさねる
import { snowAt } from '../../shared/c16a-half.js';
import { makeCanvas } from './pixel.js';
import { buddies } from '../c15-view.js';

const cl = (v) => Math.max(0, Math.min(1, v)), STEPS = 5, MAX = 36;
// 人の いる 場所（2.5D の entities3d と おなじ 名前）
function folk(f) {
  const l = [['me', f.me.x, f.me.y, f.me.moving]];
  for (const o of f.others.values()) { l.push([`p:${o.sid}`, o.x, o.y, o.moving]); (o.fl || []).forEach((_, i) => { const q = f.followPos(o, i); if (q) l.push([`pf:${o.sid}:${i}`, q.x, q.y, o.moving]); }); }
  if (!f.stageView) (f.myFollowers?.() || []).forEach((_, i) => { const q = f.followPos(f.me, i); if (q) l.push([`mf:${i}`, q.x, q.y, f.me.moving]); });
  for (const a of f.actors.values()) if (a.id !== 'snow16' && a.shadow !== false) l.push([`a:${a.id}`, a.x, a.y, a.moving]);
  for (const { key, b } of buddies(f)) l.push([`bd:${key}`, b.x, b.y, b.moving]);
  return l;
}
// 毎コマ 1回（field.js の render の はじめ）。half の 無い 地図では なにも しない
export function stepSnow16(f, dt) {
  const m = f.map, on = f.actors?.has?.('snow16') ? 1 : f.snow16 ?? null;
  if ((!m?.half || m.half.air === false) && on !== 1) { f.snowMem = null; return; }
  const S = f.snowMem?.m === m ? f.snowMem : (f.snowMem = { m, at: new Map() }), was = S.at; S.at = new Map();
  for (const [key, x, y, mv] of folk(f)) {
    const s = snowAt(m, x, y) ?? 0.5, all = on !== 1 && s > 0.82, to = on === 0 ? 0 : on === 1 ? 1 : s < 0.2 ? 0 : all ? 0.42 : mv ? 0.45 : 1, o = was.get(key) || { k: 0 };
    if (!o.k && !to) continue;
    const d = dt / (to > o.k ? (on === 1 ? 700 : 3600) : 900); o.k += Math.max(-d, Math.min(d, to - o.k)); o.x = x; o.y = y; o.all = all; o.k = cl(o.k);
    if (o.k > 0) S.at.set(key, o);
  }
}
export const snowOf = (f, key) => f.snowMem?.at.get(key) || null;

// ───── 2D ─────
const mem = new Map(); let A = null, B = null;
function overlay(c, st, all) { // c … 人の 絵（キャンバス）
  let e = mem.get(c); const id = st * 2 + (all ? 1 : 0);
  if (e?.id === id) { mem.delete(c); mem.set(c, e); return e.cv; }
  const r = 4, w = c.width / (c.res || 1), h = c.height / (c.res || 1), k = st / STEPS, W = Math.ceil(w * r), H2 = Math.ceil((h + 4) * r);
  if (!A || A.width < W || A.height < H2) { A = makeCanvas(Math.max(W, A?.width || 0), Math.max(H2, A?.height || 0)); B = makeCanvas(A.width, A.height); }
  const cv = e?.cv?.width === W && e.cv.height === H2 ? e.cv : makeCanvas(W, H2), g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H2);
  const band = (T, up, col, wavy) => { // 上へ up ずらした 形 − 下へ T ずらした 形 ＝ 上の ふちだけ。下の ふちは 1ドットごとに 長さを かえて、たれた 形に
    const a = A.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.imageSmoothingEnabled = true; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, A.width, A.height);
    a.drawImage(c, 0, (4 - up) * r, W, h * r); a.globalCompositeOperation = 'destination-out'; const q = c.width / w;
    for (let x = all ? 0 : Math.floor(w / 2); x < w; x++) a.drawImage(c, x * q, 0, q, c.height, x * r, (4 + T * (wavy ? 0.62 + 0.5 * Math.abs(Math.sin(x * 0.92)) : 1)) * r, r, h * r);
    a.globalCompositeOperation = 'source-in'; a.fillStyle = col; a.fillRect(0, 0, W, H2); g.drawImage(A, 0, 0, W, H2, 0, 0, W, H2);
  };
  const b = B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, B.width, B.height);
  b.fillStyle = `rgba(255, 253, 250, ${0.1 * k})`; b.fillRect(0, 0, W, H2); // 顔と 服は うすく 明るく するだけ（青や 灰色は かぶせない ＝ 具合が わるそうに 見えない）
  b.fillStyle = '#ffffff'; for (let i = 0; i < Math.round(k * 10); i++) { b.beginPath(); b.arc((0.52 + ((i * 0.618) % 1) * 0.34 * (all && i & 1 ? -1 : 1)) * W, (4 + h * (0.58 + ((i * 0.377 + 0.1) % 1) * 0.34)) * r, (0.32 + (i % 3) * 0.12) * r, 0, 7); b.fill(); }
  b.globalCompositeOperation = 'destination-in'; b.drawImage(c, 0, 4 * r, W, h * r); g.drawImage(B, 0, 0, W, H2, 0, 0, W, H2);
  band(-k * 1.3 - 0.1, k * 1.5 + 0.7, '#5f7cab'); band(1.2 + k * 3.4, k * 1.5, '#9dbce2', 1); band(0.5 + k * 2.7, k * 1.5, '#ffffff', 1);
  if (!all) g.clearRect(0, 0, Math.round(W / 2), H2);
  mem.delete(c); mem.set(c, { id, cv }); if (mem.size > MAX) mem.delete(mem.keys().next().value);
  return cv;
}
// field.js の drawAt の おわりに: 人の 絵 c を (px, py) に w×h で かいた あと
export function snowOver2D(f, c, x, y, px, py, w, h) {
  let o = null; for (const e of f.snowMem.at.values()) if (Math.abs(e.x - x) < 0.03 && y - e.y < 0.3 && e.y - y < 2) { o = e; break; }
  if (!o || o.k < 0.1 || !c.width) return;
  const cv = overlay(c, Math.max(1, Math.round(o.k * STEPS)), o.all), g = f.ctx, was = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = true; g.drawImage(cv, px, py - 4, w, h + 4); g.imageSmoothingEnabled = was;
}
export const clearSnow2D = () => mem.clear();

// ───── 2.5D: 人の 板（Sprite）の ぬり方に 足す。uSnow … 量・はじまる 所（よこ 0〜1）・1ドットの よこ・たて ─────
const FRAG = `#include <map_fragment>
  if (uSnow.x > 0.01 && vMapUv.x > uSnow.y && diffuseColor.a > 0.5) {
    vec2 q16 = vMapUv; float y16 = uSnow.w, th16 = (0.9 + uSnow.x * 3.4 * (0.62 + 0.5 * abs(sin(floor(q16.x / uSnow.z * 2.0) * 0.46)))) * y16;
    float li16 = q16.y + 0.6 * y16 < 1.0 ? texture2D(map, q16 + vec2(0.0, 0.6 * y16)).a : 0.0, hi16 = q16.y + th16 < 1.0 ? texture2D(map, q16 + vec2(0.0, th16)).a : 0.0, hj16 = q16.y + th16 + 0.8 * y16 < 1.0 ? texture2D(map, q16 + vec2(0.0, th16 + 0.8 * y16)).a : 0.0;
    vec2 g16 = q16 / uSnow.zw / 3.6, e16 = fract(g16) - 0.5; float d16 = fract(sin(dot(floor(g16), vec2(12.99, 78.23))) * 43758.5);
    if (li16 < 0.5) diffuseColor.rgb = vec3(0.115, 0.2, 0.407);
    else if (hi16 < 0.5) diffuseColor.rgb = vec3(1.0);
    else if (hj16 < 0.5) diffuseColor.rgb = vec3(0.34, 0.5, 0.76);
    else { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.98, 0.95), 0.05 * uSnow.x); if (q16.y < 0.42 && d16 < uSnow.x * 0.16 && dot(e16, e16) < 0.026) diffuseColor.rgb = vec3(1.0); }
  }`;
export function snow3D(mat, canvas, o) {
  let u = mat.userData.snow16;
  if (!u) {
    if (!o) return;
    u = mat.userData.snow16 = { value: new Float32Array(4) };
    mat.onBeforeCompile = (s) => { s.uniforms.uSnow = u; s.fragmentShader = `uniform vec4 uSnow;\n${s.fragmentShader}`.replace('#include <map_fragment>', FRAG); };
    mat.customProgramCacheKey = () => 'kizuna-snow16'; mat.needsUpdate = true;
  }
  const r = canvas.res || 1; u.value = new Float32Array([o ? o.k : 0, o?.all ? 0 : canvas.ax !== undefined ? canvas.ax * r / canvas.width : 0.5, r / canvas.width, r / canvas.height]);
}
