// 第5部 第3章 第3幕（第159回 物語の 係）: 場面の 光。field.js の drawWeather から（2D と 2.5D で おなじ 物を 上に かさねる）
//   ・色の ない 大地は c17c-pale.js（土地の 絵の 係）。half17 も そちら
//   ・役者: song17 空から 子守り歌（音符が ゆっくり 下りる）/ beam17 あたたかい 光の 柱（ねむった 相棒を 上へ）/ half17 右の 半分だけ 紙の 色 / tail17 しっぽの「ぱたん」
//   ・bow17 虹（二つの 山。左の 赤と 右の 青が いっぺんに 走って、まん中で つながる。役者は 虹の 足の 高さの まん中に 立てる）
// 点めつは しない・白すぎない
const TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };
export function since(f, id) { const m = (f.c17t ||= new Map()); if (!f.actors?.has?.(id)) { m.delete(id); return -1; } const t = performance.now(); if (!m.has(id)) m.set(id, t); return (t - m.get(id)) / 1000; }
const note = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s * 0.6, s * 0.45, -0.3, 0, TAU); g.fill(); g.fillRect(x + s * 0.45, y - s * 1.9, s * 0.16, s * 1.9); g.beginPath(); g.moveTo(x + s * 0.45, y - s * 1.9); g.quadraticCurveTo(x + s * 1.4, y - s * 1.5, x + s * 1.1, y - s * 0.8); g.quadraticCurveTo(x + s * 1, y - s * 1.3, x + s * 0.45, y - s * 1.4); g.fill(); };
// 虹: 1まいの 絵に かいて おき、足もとから 左右 いっしょに 見せて いく。はっきり した 色・足は 湯気と 雪の 小さな 雲
const BR = 240, RUN = 1.1, BOW = ['#f0625c', '#fb9a48', '#ffd850', '#7ccf6c', '#54b8ec', '#6c86e4', '#b07ce0']; let bowPic = null;
function bow() {
  if (bowPic) return bowPic; const c = (bowPic = document.createElement('canvas')); c.width = BR * 2 + 8; c.height = BR + 4; const x = c.getContext('2d'), arc = (r, w, s) => { x.lineWidth = w; x.strokeStyle = s; x.beginPath(); x.arc(BR + 4, BR + 4, r, Math.PI, TAU); x.stroke(); };
  arc(BR - 40, 80, 'rgba(255,255,255,0.75)'); BOW.forEach((q, i) => arc(BR - 9 - i * 10.4, 10.9, q)); arc(BR - 7, 1.6, 'rgba(255,255,255,0.7)'); return c;
}
function rainbow(f, g, P, W, H) {
  let t = since(f, 'bow17'), fade = 1; const a = f.actors?.get?.('bow17'); if (t >= 0) f.bow17 = { x: a.x, y: a.y, map: f.map, off: 0 };
  else { const b = f.bow17; if (!b) return; b.off ||= performance.now(); fade = 1 - (performance.now() - b.off) / 700; if (fade <= 0 || b.map !== f.map) { f.bow17 = null; return; } t = 9; }
  const b = f.bow17, p = P(b.x, b.y), rx = Math.min(p.k * 5.4, W * 0.46), ry = Math.min(rx, p.y - H * 0.04), u = ease(t / RUN), th = u * Math.PI / 2; if (ry < 20) return;
  g.save(); g.globalAlpha = fade; g.translate(p.x, p.y); g.scale(rx / BR, ry / BR);
  if (u < 1) { g.save(); g.beginPath(); for (const d of [-1, 1]) { g.moveTo(0, 0); g.lineTo(d * 400, 0); for (let i = 1; i <= 8; i++) { const q = th * i / 8; g.lineTo(d * Math.cos(q) * 400, -Math.sin(q) * 400); } g.closePath(); } g.clip(); }
  g.imageSmoothingEnabled = true; g.drawImage(bow(), -BR - 4, -BR - 4); if (u < 1) g.restore();
  const m = BR - 40, ball = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  if (u < 1) for (const [d, c] of [[-1, '#ff7a64'], [1, '#58b4f4']]) { const x = d * Math.cos(th) * m, y = -Math.sin(th) * m; g.globalAlpha = 0.45; ball(x, y, 58, c); g.globalAlpha = 1; ball(x, y, 40, c); ball(x - 8, y - 10, 15, '#fff6e4'); }
  for (const [d, c0, c1] of [[-1, '#f6cdb4', '#fff4e8'], [1, '#b4d2ea', '#f8fdff']]) { g.globalAlpha = fade * clamp(t * 3); const L = [[-44, -4, 22], [-20, -14, 27], [10, -16, 29], [38, -6, 24], [-4, 2, 26], [24, 4, 20]]; for (const [x, y, r] of L) ball(d * m + x, y + 3, r + 2.4, c0); for (const [x, y, r] of L) ball(d * m + x, y, r, c1); }
  if (t > RUN && t < RUN + 2.6) for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9 * Math.PI, v = (t - RUN - (i % 3) * 0.25) / 1.6; if (v <= 0 || v >= 1) continue; const x = -Math.cos(q) * (BR + 8 + v * 24), y = -Math.sin(q) * (BR + 8 + v * 24), r = 11 * Math.sin(v * Math.PI); g.globalAlpha = fade; g.fillStyle = '#fffbe0'; g.beginPath(); for (let j = 0; j < 8; j++) { const w = j * Math.PI / 4, z = j % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(w) * z, y + Math.sin(w) * z); } g.fill(); }
  g.restore();
}
export function drawC17(f, g, P) {
  if (!f.map?.c15) return; const W = f.vw, H = f.vh, al = g.globalAlpha, op = g.globalCompositeOperation; g.globalCompositeOperation = 'source-over';
  if (f.bow17 || f.actors?.has?.('bow17')) rainbow(f, g, P, W, H);
  const b = since(f, 'beam17'); if (b >= 0) { const a = f.actors.get('beam17'), p = P(a.x, a.y), w = p.k * 1.7, u = ease(b / 2.5), z = g.createLinearGradient(p.x - w, 0, p.x + w, 0); z.addColorStop(0, 'rgba(255,206,130,0)'); z.addColorStop(0.5, `rgba(255,214,146,${(0.42 * u).toFixed(3)})`); z.addColorStop(1, 'rgba(255,206,130,0)'); g.globalAlpha = 1; g.fillStyle = z; g.fillRect(p.x - w, 0, w * 2, p.y); g.fillStyle = `rgba(255,220,160,${(0.3 * u).toFixed(3)})`; g.beginPath(); g.ellipse(p.x, p.y, w, w * 0.4, 0, 0, TAU); g.fill(); }
  const s = since(f, 'song17'); if (s >= 0) for (let i = 0; i < 7; i++) { const t = s / 7 + i / 7, k = t % 1; if (t < 1 && k > s / 7 + 0.001 && s < 1) continue; g.globalAlpha = Math.sin(k * Math.PI) * 0.8 * ease(s / 1.5); note(g, W * (0.12 + ((i * 0.37) % 0.78)) + Math.sin(k * 5 + i) * 10, H * (0.02 + k * 0.42), Math.max(6, W / 70), i % 2 ? '#d89c4c' : '#8c84c4'); }
  const l = since(f, 'tail17'); if (l >= 0 && l < 1.4) { const a = f.actors.get('bd') || f.actors.get('tail17'), p = P(a.x, a.y); g.globalAlpha = clamp(1.4 - l); g.strokeStyle = '#fff4d0'; g.lineWidth = Math.max(1.5, p.k * 0.09); for (const d of [-0.5, 0, 0.5]) { const x = p.x - p.k * 1.9, y = p.y - (a.lift || 0) * p.k * 0.9 - p.k * 0.5, r0 = p.k * (0.35 + l * 0.2), r1 = r0 + p.k * 0.28; g.beginPath(); g.moveTo(x + Math.cos(Math.PI + d) * r0, y + Math.sin(Math.PI + d) * r0); g.lineTo(x + Math.cos(Math.PI + d) * r1, y + Math.sin(Math.PI + d) * r1); g.stroke(); } }
  g.globalAlpha = al; g.globalCompositeOperation = op;
}
