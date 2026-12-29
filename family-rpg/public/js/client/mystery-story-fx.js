// 名探偵（1つの 物語の 事件）の 見せ場の 絵と 音。画面は mystery-story-ui.js、部屋・手掛かり・場面の 絵は render/mystery-story-pics.js
import { el } from './ui/dom.js';
import { paintPerson, isFace } from './render/mystery-face.js';
import { mysScene } from './render/mystery-find.js';
import { brush, M, TAU } from './render/mystery-kit.js';

const FONT = "'KizunaGothic','Hiragino Kaku Gothic ProN','Noto Sans JP',sans-serif";
// 顔の 上の はしが 切れない ための 背の 高さ（髪・帽子の 高い 人）
const TALL = { c1_1: 116, c1_1w: 116, c1_v: 112 };

export const wide = () => innerWidth > innerHeight;
export const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
export const quote = (who, t) => (!who ? t : /^（.+?）『/.test(t) ? t : `「${t}」`); // 人の せりふは かぎかっこで（手紙の 文は その まま）
const dpr = () => Math.min(3, Math.max(2, globalThis.devicePixelRatio || 1));
// 親の 大きさに 合わせて かく 絵。live … 動く（1びょうに 15回）
export function fill(box, draw, live = false) {
  const c = el('canvas'), x = c.getContext('2d'), t0 = performance.now(); let W = 0, H = 0, last = 0;
  const go = (force) => { const w = box.clientWidth, h = box.clientHeight, k = dpr(); if (!w || !h || (!force && w === W && h === H)) return; if (w !== W || h !== H) { W = w; H = h; c.width = Math.round(w * k); c.height = Math.round(h * k); } x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h); x.lineJoin = x.lineCap = 'round'; draw(x, w, h, performance.now() - t0); };
  c.redraw = () => go(true); c.fit = () => go(false); box.prepend(c);
  if (live) { const loop = (t) => { if (!c.isConnected) return; if (t - last > 66) { last = t; go(true); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  return c;
}

// 人の 大きな 絵。o … { z 大きさ, cx まん中, dy 下へ, nobg 後ろを かかない, under(x, w, h) 人の 後ろに かく 物, blink }
export function person(x, id, mood, w, h, o = {}) {
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
  if (!o.nobg) { x.save(); x.translate(-w * 0.2, -h * 0.05); mysScene(x, w * 1.4, h * 1.4, 'c1', 3, 0.8); x.restore(); x.fillStyle = 'rgba(16,8,28,0.34)'; x.fillRect(0, 0, w, h); brush(x).glow(w * 0.45, h * 0.4, Math.max(w, h) * 0.7, '#ffc878', 0.5); }
  o.under?.(x, w, h);
  if (id === 'c1_1' && isFace('c1_1w')) id = 'c1_1w'; // 朝からの ロザリーは、ほおに ぬれ布
  if (isFace(id)) { const s = (o.z || 1) * Math.min(w, h) / (TALL[id] || 108), g = brush(x, true); g.lw0 = 0.95; x.translate(w * (o.cx ?? 0.5), h - 56 * s + (o.dy || 0)); x.scale(s, s); paintPerson(g, id, mood || 'norm', !!o.blink); }
  x.restore();
}

// 集中線（赤い 後ろ）
export function rays(x, w, h) {
  x.fillStyle = 'rgba(60,4,20,.55)'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * 0.44); const R = Math.hypot(w, h), a0 = Math.min(w, h) * 0.3;
  for (let i = 0; i < 64; i++) { const a = i * Math.PI / 32 + (i % 3) * 0.02, r = a0 + (i * 37 % 40); x.fillStyle = `rgba(255,${200 + (i % 3) * 20},${170 + (i % 2) * 40},${0.34 + (i % 4) * 0.12})`; x.beginPath(); x.moveTo(Math.cos(a) * r, Math.sin(a) * r); x.lineTo(Math.cos(a - 0.028) * R, Math.sin(a - 0.028) * R); x.lineTo(Math.cos(a + 0.028) * R, Math.sin(a + 0.028) * R); x.fill(); }
  x.restore();
}
// ぎざぎざの 吹き出しと 大きな 字
export function shout(x, w, h, text, col = ['#ff6a5c', '#d8203c', '#8c0c28']) {
  const g = brush(x, true), W = w * 0.98, l = []; x.save(); x.translate(w / 2, h / 2); x.rotate(-0.055);
  for (let i = 0; i < 44; i++) { const a = i * Math.PI / 22, k = i % 2 ? 1 : 0.82 + (i % 4) * 0.02; l.push([Math.cos(a) * W * 0.49 * k, Math.sin(a) * h * 0.4 * k]); }
  g.P(l, col, { lw: 8, line: '#fff' });
  let s = Math.round(h * 0.27); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; do { x.font = `bold ${s}px ${FONT}`; s -= 1; } while (x.measureText(text).width > W * 0.84 && s > 12);
  x.lineWidth = s * 0.26; x.strokeStyle = '#2a0410'; x.strokeText(text, 0, 2); x.fillStyle = '#fff'; x.fillText(text, 0, 2); x.restore();
}
// 虫めがね。art(x, w, h) … 中に かく 絵（4:3）
export function loupe(x, size, art) {
  const g = brush(x, true), r = size * 0.375, c = size * 0.455, a = size / 230; x.save(); x.beginPath(); x.arc(c, c, r, 0, 7); x.clip(); x.fillStyle = '#4a3020'; x.fillRect(0, 0, size, size);
  const h = r * 2, w = h * 4 / 3; x.translate(c - w / 2, c - r); art(x, w, h); x.restore();
  const p = c + r * 0.73, q = size - 24 * a; g.L([[p, p], [q, q]], '#1a1220', 24 * a); g.L([[p, p], [q, q]], '#8a5630', 18 * a); g.L([[p - 2, p + 2], [q - 5, q - 1]], '#c68c58', 5 * a);
  g.E(c, c, r + 2, r + 2, null, { line: '#1a1220', lw: 34 * a }); g.E(c, c, r + 2, r + 2, null, { line: '#dca63c', lw: 22 * a }); g.E(c - 2, c - 2, r + 2, r + 2, null, { line: 'rgba(255,240,168,.9)', lw: 5 * a });
}
// 押せる 所の 印（52×52）。new 虫めがね・done 見た・talk 人
export function spotMark(x, kind, glow) {
  const g = brush(x, true); x.save(); x.translate(26, 26);
  if (kind === 'done') { g.E(0, 0, 14, 14, 'rgba(18,60,42,.92)', { lw: 0 }); g.E(0, 0, 14, 14, null, { line: '#8fe8b8', lw: 5 }); g.L([[-5.6, 0], [-1.4, 4.6], [6.6, -4.6]], '#d8ffe8', 3.2); }
  else {
    g.glow(0, 0, 26, glow ? '#fff2b0' : '#ffd860', glow ? 1 : 0.85); g.E(0, 0, 16, 16, 'rgba(20,14,40,.84)', { lw: 0 }); g.E(0, 0, 16, 16, null, { line: glow ? '#fff' : '#ffe08a', lw: 7 });
    if (kind === 'talk') { g.P([[-8.5, -7], [8.5, -7], [9.5, 2], [2, 4], [-3.4, 9], [-3, 4], [-9.5, 2]], '#fff', { lw: 0 }); for (const a of [-4.4, 0, 4.4]) g.E(a, -1.6, 1.3, 1.3, '#2a2440', { lw: 0 }); }
    else { g.E(-1.6, -1.6, 6, 6, 'rgba(190,228,248,.35)', { lw: 5.4, line: '#fff' }); g.L([[3, 3], [7.6, 7.6]], '#fff', 3.6); }
  }
  x.restore();
}
// 2つの 札を つなぐ 赤い 糸
export function thread(x, w, h, a, b, lit) {
  const g = brush(x, true), m = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + Math.min(h * 0.16, (b[0] - a[0]) * 0.24)], l = [a, [a[0] * 0.72 + m[0] * 0.28, a[1] * 0.35 + m[1] * 0.65], m, [b[0] * 0.72 + m[0] * 0.28, b[1] * 0.35 + m[1] * 0.65], b];
  x.save(); if (lit) for (const [s, k] of [[16, 0.25], [8, 0.5]]) { x.shadowColor = '#ffd860'; x.shadowBlur = 14; g.L(l, `rgba(255,216,96,${k})`, s, { s: 1 }); }
  g.L(l, lit ? '#e83c48' : 'rgba(232,60,72,.55)', 4.5, { s: 1 }); x.shadowBlur = 3; x.shadowColor = '#000'; for (const [X, Y] of [a, b]) g.E(X, Y, 7, 7, ['#ff9a94', '#d8283c', '#7c0c20'], { lw: 3 }); x.restore();
}
export function starburst(x, s) { const g = brush(x, true), k = s / 140; x.save(); x.translate(s / 2, s / 2); x.scale(k, k); g.glow(0, 0, 68, '#fff0a0', 1); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 2 ? 40 : 56; g.L([[Math.cos(a) * 26, Math.sin(a) * 26], [Math.cos(a) * r, Math.sin(a) * r]], '#fff6c8', i % 2 ? 2 : 3.4); } g.star(0, 0, 25, M.gold, { lw: 4 }); g.spark(-7, -8, 8); x.restore(); }
// 推理ショーの 舞台: 上からの 光
export function stageLight(x, w, h, cx = 0.5) {
  mysScene(x, w, h, 'c1', 5, 0.72); x.fillStyle = 'rgba(8,6,26,.66)'; x.fillRect(0, 0, w, h); const X = w * cx, d = Math.min(w, h) * 0.34;
  x.fillStyle = 'rgba(255,232,170,.2)'; x.beginPath(); x.moveTo(X - d * 0.2, 0); x.lineTo(X + d * 0.2, 0); x.lineTo(X + d, h); x.lineTo(X - d, h); x.fill(); brush(x).glow(X, h * 0.55, d * 1.3, '#ffd890', 0.5);
}
export function night(x, w, h) { mysScene(x, w, h, 'c1', 5, 0.7); x.fillStyle = 'rgba(8,6,26,.86)'; x.fillRect(0, 0, w, h); brush(x).glow(w / 2, h * 0.45, Math.max(w, h) * 0.5, '#ffd860', 0.5); }
// 紙に 写した 六角形の あざ（形合わせで 動かす 物）
export function hexPaper(x, w, h) {
  x.save(); x.fillStyle = 'rgba(255,248,226,.5)'; x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 2; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, 6); x.fill(); x.stroke();
  const r = Math.min(w, h) * 0.3; x.translate(w / 2, h / 2); x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + TAU / 12; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = 'rgba(150,40,110,.28)'; x.fill(); x.lineWidth = 4.5; x.lineJoin = 'round'; x.strokeStyle = '#a02868'; x.stroke(); x.restore();
}

// ───── 音 ─────
// 場面の 音。鐘は 1つずつ（3つ目の 遅れは、台本の wait で）
const SOUND = {
  bell: (a) => { for (const [k, v, d] of [[1, 0.2, 3.4], [2.02, 0.1, 2.4], [2.76, 0.07, 1.6], [4.1, 0.045, 1.1], [5.43, 0.03, 0.7]]) a.tone(294 * k, d, { type: 'sine', vol: v, attack: 0.004 }); a.noise(0.05, { vol: 0.12, type: 'bandpass', from: 2400, to: 1200, q: 2 }); },
  knock: (a) => { for (const d of [0, 0.34, 0.68]) { a.noise(0.07, { vol: 0.42, delay: d, from: 900, to: 160 }); a.tone(150, 0.1, { type: 'triangle', vol: 0.22, delay: d, slide: 90 }); } },
  slam: (a) => { a.noise(0.28, { vol: 0.6, from: 900, to: 60 }); a.tone(84, 0.26, { type: 'triangle', vol: 0.32, slide: 42 }); },
  crash: (a) => { a.noise(0.4, { vol: 0.6, from: 2600, to: 90 }); a.tone(76, 0.4, { type: 'triangle', vol: 0.3, slide: 36 }); for (const d of [0.12, 0.22, 0.36]) a.noise(0.06, { vol: 0.24, delay: d, type: 'bandpass', from: 1700, to: 700, q: 3 }); },
  drip: (a) => { a.tone(620, 0.09, { type: 'sine', vol: 0.16, slide: 1180 }); a.noise(0.12, { vol: 0.12, delay: 0.03, type: 'bandpass', from: 1500, to: 700, q: 3 }); a.tone(760, 0.07, { type: 'sine', vol: 0.09, slide: 1300, delay: 0.16 }); },
  glass: (a) => { a.noise(0.22, { vol: 0.4, type: 'highpass', from: 3200, to: 7000 }); [2637, 3322, 4186, 3520, 4699].forEach((f, i) => a.tone(f, 0.24, { type: 'triangle', vol: 0.07, delay: 0.02 + i * 0.05 })); },
  wind: (a, v = 1) => { a.noise(2.6, { vol: 0.16 * v, type: 'bandpass', from: 420, to: 260, q: 3 }); a.noise(2.2, { vol: 0.09 * v, delay: 0.5, type: 'bandpass', from: 900, to: 380, q: 5 }); },
  fire: (a) => { for (let i = 0; i < 7; i++) a.noise(0.04, { vol: 0.1, delay: i * 0.19 + (i % 3) * 0.05, type: 'highpass', from: 1800, to: 900 }); },
  odd: (a) => { a.sfx('smash'); [440, 554, 740].forEach((f) => a.tone(f, 0.5, { type: 'pulse', vol: 0.06, delay: 0.06 })); a.noise(0.35, { vol: 0.16, type: 'highpass', from: 3000, to: 7000, delay: 0.04 }); },
  yes: (a) => { a.sfx('bond'); a.sfx('hirameki'); },
};
export function sound(audio, name, v) { const f = SOUND[name]; try { if (!f) audio?.sfx(name); else if (audio?.ctx) f(audio, v); } catch { /* 音が 出せなくても 進める */ } }
// 音楽だけを 消す・もどす（曲は その まま。効果音は 鳴る）
export function hush(audio, on) { const g = audio?.musicGain?.gain, t = audio?.ctx?.currentTime; if (!g) return; try { g.cancelScheduledValues(t); g.setTargetAtTime(on ? 0.0001 : audio.musicVol, t, on ? 0.18 : 0.6); } catch { g.value = on ? 0 : audio.musicVol; } }
