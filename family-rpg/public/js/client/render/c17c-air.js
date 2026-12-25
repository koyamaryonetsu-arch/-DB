// 第5部 第3章 第3幕（第159回 物語の 係）: 番号の 大地の うすい 紙の 色【仮】と、場面の 光。field.js の drawWeather から（2D と 2.5D で おなじ 物を 上に かさねる）
//   ・pale17 … まだ 名前を よんで いない 所: 紙の 色が うすく かかる（人の まわりは 色の まま）。よぶと 2びょうで はれる。本物の 見た目（地面だけ 色が ない）は 土地の 絵の 係（docs/part5-c17c.md）
//   ・役者: song17 空から 子守り歌（音符が ゆっくり 下りる）/ beam17 あたたかい 光の 柱（ねむった 相棒を 上へ）/ half17 右の 半分だけ 紙の 色 / tail17 しっぽの「ぱたん」
// 点めつは しない・白すぎない
import { pale17 } from '../../shared/maps/c17c-names.js';
const PAPER = '236,231,216', TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };
function since(f, id) { const m = (f.c17t ||= new Map()); if (!f.actors?.has?.(id)) { m.delete(id); return -1; } const t = performance.now(); if (!m.has(id)) m.set(id, t); return (t - m.get(id)) / 1000; }
function paper(f, g, P, W, H) {
  const at = f.lookAt || f.me, on = pale17(f.map, Math.floor(at.x), Math.floor(at.y), (k) => f.hasFlag(k)), now = performance.now(), st = (f.pale17 ||= { v: 0, t: now, map: null }); if (st.map !== f.mapId) { st.map = f.mapId; st.v = on ? 1 : 0; }
  st.v = clamp(st.v + ((on ? 1 : -1) * Math.min(100, now - st.t)) / 2000); st.t = now; if (st.v < 0.01) return;
  const half = since(f, 'half17'), a = ease(st.v), q = P(f.me.x, f.me.y - 0.6), r = Math.hypot(W, H), z = g.createRadialGradient(q.x, q.y, q.k * 0.7, q.x, q.y, r * 0.7), left = half < 0 ? 0 : (W / 2) * ease(half / 0.9);
  z.addColorStop(0, `rgba(${PAPER},${(0.16 * a).toFixed(3)})`); z.addColorStop(0.16, `rgba(${PAPER},${(0.46 * a).toFixed(3)})`); z.addColorStop(1, `rgba(${PAPER},${(0.6 * a).toFixed(3)})`); g.globalAlpha = 1; g.fillStyle = z; g.fillRect(left, 0, W - left, H);
}
const note = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, s * 0.6, s * 0.45, -0.3, 0, TAU); g.fill(); g.fillRect(x + s * 0.45, y - s * 1.9, s * 0.16, s * 1.9); g.beginPath(); g.moveTo(x + s * 0.45, y - s * 1.9); g.quadraticCurveTo(x + s * 1.4, y - s * 1.5, x + s * 1.1, y - s * 0.8); g.quadraticCurveTo(x + s * 1, y - s * 1.3, x + s * 0.45, y - s * 1.4); g.fill(); };
export function drawC17(f, g, P) {
  if (!f.map?.c15) return; const W = f.vw, H = f.vh, al = g.globalAlpha, op = g.globalCompositeOperation; g.globalCompositeOperation = 'source-over'; paper(f, g, P, W, H);
  const b = since(f, 'beam17'); if (b >= 0) { const a = f.actors.get('beam17'), p = P(a.x, a.y), w = p.k * 1.7, u = ease(b / 2.5), z = g.createLinearGradient(p.x - w, 0, p.x + w, 0); z.addColorStop(0, 'rgba(255,206,130,0)'); z.addColorStop(0.5, `rgba(255,214,146,${(0.42 * u).toFixed(3)})`); z.addColorStop(1, 'rgba(255,206,130,0)'); g.globalAlpha = 1; g.fillStyle = z; g.fillRect(p.x - w, 0, w * 2, p.y); g.fillStyle = `rgba(255,220,160,${(0.3 * u).toFixed(3)})`; g.beginPath(); g.ellipse(p.x, p.y, w, w * 0.4, 0, 0, TAU); g.fill(); }
  const s = since(f, 'song17'); if (s >= 0) for (let i = 0; i < 7; i++) { const t = s / 7 + i / 7, k = t % 1; if (t < 1 && k > s / 7 + 0.001 && s < 1) continue; g.globalAlpha = Math.sin(k * Math.PI) * 0.8 * ease(s / 1.5); note(g, W * (0.12 + ((i * 0.37) % 0.78)) + Math.sin(k * 5 + i) * 10, H * (0.02 + k * 0.42), Math.max(6, W / 70), i % 2 ? '#d89c4c' : '#8c84c4'); }
  const l = since(f, 'tail17'); if (l >= 0 && l < 1.4) { const a = f.actors.get('bd') || f.actors.get('tail17'), p = P(a.x, a.y); g.globalAlpha = clamp(1.4 - l); g.strokeStyle = '#fff4d0'; g.lineWidth = Math.max(1.5, p.k * 0.09); for (const d of [-0.5, 0, 0.5]) { const x = p.x - p.k * 1.9, y = p.y - (a.lift || 0) * p.k * 0.9 - p.k * 0.5, r0 = p.k * (0.35 + l * 0.2), r1 = r0 + p.k * 0.28; g.beginPath(); g.moveTo(x + Math.cos(Math.PI + d) * r0, y + Math.sin(Math.PI + d) * r0); g.lineTo(x + Math.cos(Math.PI + d) * r1, y + Math.sin(Math.PI + d) * r1); g.stroke(); } }
  g.globalAlpha = al; g.globalCompositeOperation = op;
}
