// 第6部 第1章 第2幕の 空気（土地の 係）: 谷の 霧・頭の 上の 荷／びんの 山の 光。c18-air.js の drawAir18 から よぶ（2D と 2.5D で 同じ 絵）※ ネタバレ注意
//   ・荷: 静かな 間は 上に つってあり、床に うすい かげ。きしむ 1.5秒は 荷と かげが ゆれて こく なる → 落ちる → 引き上がる（時計は shared/c18b-rules.js）
//   ・びんの 光: 小さな 光の 絵 3まいを 使い回す（1コマに 16こまで）。昼は 水色と 緑、夕方は だいだい、夜は 青白い
//   ・びんの 坂で 走りだすと、足もとの びんが ころがる（くずれる 前の 知らせ）
import { hash2 } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';
import { GLASS18, GLASS_TILES18, loadAt, loadPose } from '../../shared/c18b-rules.js';
import { stamp18 } from './c18b-glass.js';
import { ropes18, dim18, dimCol18 } from './c18b-valley.js';
const H = (i, j, s) => hash2(i, j, 1890 + s), TAU = Math.PI * 2; let wisp = null, stars = null; const cargo = [];
const wispArt = () => { if (wisp) return wisp; const c = (wisp = makeCanvas(160, 60)), g = c.getContext('2d'); for (let i = 0; i < 16; i++) { const x = 26 + H(i, 1, 1) * 108, y = 22 + H(i, 2, 1) * 16, r = 10 + H(i, 3, 1) * 14; g.save(); g.translate(x, y); g.scale(1.9, 0.8); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, 'rgba(226,238,240,0.16)'); q.addColorStop(1, 'rgba(226,238,240,0)'); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); } return c; };
const starArt = () => (stars ||= ['200,240,255', '255,206,140', '190,212,255'].map((c) => { const v = makeCanvas(32, 32), g = v.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.16, `rgba(${c},0.8)`); q.addColorStop(0.5, `rgba(${c},0.2)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 32, 32); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(3, 15.4, 26, 1.2); g.fillRect(15.4, 3, 1.2, 26); return v; }));
const cargoArt = (k) => { // たる・いかり・石（64×64。底は y 60）
  if (cargo[k]) return cargo[k]; const c = (cargo[k] = makeCanvas(64, 64)), g = c.getContext('2d'); g.lineJoin = 'round'; g.strokeStyle = '#241a14'; g.lineWidth = 2.6;
  if (k === 0) { const q = g.createLinearGradient(10, 0, 54, 0); q.addColorStop(0, '#8c6a46'); q.addColorStop(0.35, '#c49c6a'); q.addColorStop(1, '#5c4430'); g.fillStyle = q; g.beginPath(); g.moveTo(16, 14); g.quadraticCurveTo(5, 37, 16, 60); g.lineTo(48, 60); g.quadraticCurveTo(59, 37, 48, 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#7c5c3e'; g.beginPath(); g.ellipse(32, 14, 16, 5, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = '#444a52'; g.lineWidth = 4; for (const y of [24, 48]) { g.beginPath(); g.moveTo(11.4, y); g.quadraticCurveTo(32, y + 6, 52.6, y); g.stroke(); } }
  else if (k === 1) { const p = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(32, 14); g.lineTo(32, 56); g.moveTo(8, 40); g.quadraticCurveTo(14, 57, 32, 57); g.quadraticCurveTo(50, 57, 56, 40); g.moveTo(20, 22); g.lineTo(44, 22); g.stroke(); g.beginPath(); g.arc(32, 9, 5, 0, TAU); g.stroke(); }; p(9, '#16181c'); p(5.4, '#565e68'); p(1.8, '#98a2aa'); }
  else { const q = g.createLinearGradient(8, 8, 54, 60); q.addColorStop(0, '#c8c8bc'); q.addColorStop(0.5, '#8c8e84'); q.addColorStop(1, '#54564f'); g.fillStyle = q; g.beginPath(); [[6, 58], [4, 36], [16, 18], [40, 13], [58, 30], [60, 57], [34, 61]].forEach((v) => g.lineTo(...v)); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#d0b078'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 16); g.quadraticCurveTo(18, 40, 26, 60); g.moveTo(5, 40); g.quadraticCurveTo(30, 46, 59, 40); g.stroke(); }
  return c;
};
export function drawValley18b(f, ctx, P, t) {
  const vw = f.vw, vh = f.vh, A = wispArt(), CX = 13, CY = 8, dx = t * 0.16, a = Math.floor((f.me.x - dx) / CX), b = Math.floor(f.me.y / CY);
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = (a + i + H(a + i, b + j, 2) * 0.8) * CX + dx, y = (b + j + H(a + i, b + j, 3) * 0.8) * CY, p = P(x, y), w = 13 * p.k, h = 4.6 * p.k; if (p.x + w / 2 < 0 || p.x - w / 2 > vw || p.y + h / 2 < 0 || p.y - h / 2 > vh) continue; ctx.drawImage(A, p.x - w / 2, p.y - h / 2, w, h); }
  ropes18(f, ctx, P);
  const now = f.game?.sky?.now?.() ?? Date.now(), na = f.nightAlpha?.() || 0;
  const rest = f.load18?.map === f.mapId ? f.load18.held : null; // 話の 間は 上で 止まって いる
  for (const [i, l] of (f.map.loads18 || []).entries()) {
    const p = P(l.x + 0.5, l.y + 0.7), k = p.k; if (p.x < -60 || p.x > vw + 60 || p.y < -20 || p.y > vh + 160) continue; const s = rest?.[i] ? { h: 1, shake: 0 } : loadPose(l, now), up = s.h * 5.4 * k, sw = Math.sin(t * 17) * s.shake * 0.16 * k + Math.sin(t * 0.9 + l.at) * 0.05 * k, z = 1.7 * k;
    ctx.fillStyle = `rgba(20,16,18,${0.2 + s.shake * 0.26 + (1 - s.h) * 0.24})`; ctx.beginPath(); ctx.ellipse(p.x + sw * 1.6, p.y, k * (0.78 + s.shake * 0.36 + (1 - s.h) * 0.3), k * (0.36 + s.shake * 0.16), 0, 0, TAU); ctx.fill(); if (s.shake > 0) { ctx.strokeStyle = `rgba(190,62,44,${0.35 + 0.55 * s.shake})`; ctx.lineWidth = Math.max(1.5, k * 0.09); ctx.beginPath(); ctx.ellipse(p.x, p.y, k * 1.24, k * 0.6, 0, 0, TAU); ctx.stroke(); }
    const y = p.y - up, X = p.x + sw; for (const [w, c] of [[0.2, '#4a3820'], [0.11, '#d2b47c']]) { ctx.strokeStyle = dimCol18(c, na); ctx.lineWidth = Math.max(1, k * w); ctx.beginPath(); ctx.moveTo(X, y - z * 0.8); ctx.lineTo(p.x, Math.min(-10, y - z * 0.8 - 8 * k)); ctx.stroke(); } ctx.drawImage(dim18(cargoArt(l.k), na), X - z / 2, y - z * 0.94, z, z);
    if (!rest?.[i] && loadAt(l, now) === 2 && s.h < 0.05) { ctx.strokeStyle = 'rgba(236,226,204,0.8)'; ctx.lineWidth = Math.max(1, k * 0.08); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + 0.3; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(q) * k, p.y + Math.sin(q) * k * 0.5); ctx.lineTo(p.x + Math.cos(q) * k * 1.6, p.y + Math.sin(q) * k * 0.8); ctx.stroke(); } }
  }
}
const glassAt = (f, x, y) => { const m = f.map, X = Math.floor(x), Y = Math.floor(y); return X >= 0 && Y >= 0 && X < m.w && Y < m.h && GLASS_TILES18.has(m.tiles[Y * m.w + X]); };
export function drawGlass18b(f, ctx, P, t) {
  const S = starArt(), sky = f.game?.sky, night = !!sky?.isNight?.(), u = sky?.frac?.() ?? 0.5, dusk = !night && u > 0.6, ci = night ? 2 : dusk ? 1 : 0, cx = Math.floor(f.me.x / 3), cy = Math.floor(f.me.y / 3); let n = 0;
  ctx.fillStyle = night ? 'rgba(40,64,140,0.14)' : dusk ? 'rgba(255,150,70,0.11)' : 'rgba(120,220,230,0.05)'; ctx.fillRect(0, 0, f.vw, f.vh); const op = ctx.globalAlpha;
  for (let j = -4; j < 5 && n < 16; j++) for (let i = -4; i < 5 && n < 16; i++) { const a = cx + i, b = cy + j, x = a * 3 + H(a, b, 5) * 3, y = b * 3 + H(a, b, 6) * 3; if (!glassAt(f, x, y)) continue; const l = 2.6 + H(a, b, 7) * 3.4, q = ((t + H(a, b, 8) * 9) % l) / l, k = Math.sin(Math.min(1, q / 0.36) * Math.PI); if (k < 0.04 || q > 0.36) continue; const p = P(x, y), r = p.k * (0.3 + H(a, b, 9) * 0.42) * k; if (p.x < -20 || p.x > f.vw + 20 || p.y < -20 || p.y > f.vh + 20) continue; ctx.globalAlpha = k; ctx.drawImage(S[ci], p.x - r, p.y - r, r * 2, r * 2); n++; }
  // 夜の 月の すき間: かべから 砂へ、まっすぐ 落ちる 青白い 光（びんの 山 3階）
  for (const g of f.map.moon18 || []) { if (!night) break; const p = P(g.x + 0.5, g.y + 1), k = p.k, a = 0.8 + 0.2 * Math.sin(t * 0.8); if (p.x < -6 * k || p.x > f.vw + 6 * k || p.y < -8 * k || p.y > f.vh + 6 * k) continue; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = op * a; const q = ctx.createLinearGradient(0, p.y, 0, p.y + 6 * k); q.addColorStop(0, 'rgba(176,204,255,0.5)'); q.addColorStop(1, 'rgba(176,204,255,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(p.x - 0.24 * k, p.y); ctx.lineTo(p.x + 0.24 * k, p.y); ctx.lineTo(p.x + 1.3 * k, p.y + 6 * k); ctx.lineTo(p.x - 1.3 * k, p.y + 6 * k); ctx.fill(); for (const [r, y] of [[2.6, -2.4], [1.5, -2]]) ctx.drawImage(S[2], p.x - r * k, p.y + (y - r) * k, r * 2 * k, r * 2 * k); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = op;
  if (f.me.running && glassAt(f, f.me.x, f.me.y)) { f.slip18 ??= f.time; const e = Math.min(1, (f.time - f.slip18) / GLASS18.grace), p = P(f.me.x, f.me.y + 0.2); for (let i = 0; i < 4 + e * 6; i++) { const a = i * 2.4 + 0.5, d = (0.3 + ((t * 2.2 + i * 0.37) % 1) * (0.5 + e)) * p.k; stamp18(ctx, p.x + Math.cos(a) * d, p.y + Math.abs(Math.sin(a)) * d * 0.7 + p.k * 0.1, p.k * 0.62, a + t * 7, i % 5, i % 5, 1); } } else f.slip18 = null;
}
