// 謎解きの扉の「調べる」窓の 大きな絵（4:3）。部屋の物と おなじ 絵を、細かく 大きく かいて、その 場所の 壁・床・灯りの 前に 置く
//   drawFind(ctx, 名前, 状態 { open, done, st, place:'e1' など }, { x, y, w, h }, ms)
//   知らない 名前でも 止まらない（虫めがねの 絵）。1まいの 絵は 1回だけ 作って とっておく
import { brush, M, alpha, mixC, rnd } from './mystery-kit.js';
import { mysSpec, mysLays } from './mystery-props.js';

// 場所の 色: 壁 [上, 下]・壁の 線・腰板 [明, 中, 暗]・床 [おく, 手前]・床の 線・灯りの 色・壁の もよう
const P = {
  e1: { wall: ['#2c4438', '#3c5c4a'], ln: '#d8b468', pan: M.dark, floor: ['#5c3826', '#8c5c3c'], fl: '#3c2016', light: '#ffd890', deco: 'dam' },
  e2: { wall: ['#1c3038', '#34545c'], ln: '#5ce0d8', pan: M.steel, floor: ['#28404a', '#486874'], fl: '#16262c', light: '#90f0ff', deco: 'plate' },
  e3: { wall: ['#3c2c1c', '#64492c'], ln: '#e0b050', pan: M.brass, floor: ['#54422f', '#8c7050'], fl: '#33261a', light: '#ffd880', deco: 'gear' },
  e4: { wall: ['#6c4c28', '#a87c44'], ln: '#3c68b0', pan: M.sand, floor: ['#7c5a30', '#c49858'], fl: '#54391c', light: '#ffe0a0', deco: 'glyph' },
  e5: { wall: ['#242c44', '#3c4864'], ln: '#90b8f0', pan: M.stone, floor: ['#333b54', '#5a6480'], fl: '#1c2234', light: '#b0d0ff', deco: 'brick' },
  c1: { wall: ['#54341c', '#8c5c34'], ln: '#d84848', pan: M.wood, floor: ['#64401f', '#a87444'], fl: '#40260f', light: '#ffcc80', deco: 'log' },
  c2: { wall: ['#c4b8a4', '#e8e0d0'], ln: '#28447c', pan: ['#ffffff', '#ece6da', '#b4aa98'], floor: ['#80522f', '#bc8452'], fl: '#573418', light: '#fff0c8', deco: 'panel' },
  c3: { wall: ['#3c1020', '#701c30'], ln: '#e8b850', pan: M.dark, floor: ['#38221e', '#64423a'], fl: '#20100e', light: '#ffc878', deco: 'curtain' },
  c4: { wall: ['#8c9894', '#ccd2ca'], ln: '#4c8088', pan: ['#c4dce0', '#84a8b0', '#4c6c78'], floor: ['#565a58', '#8c908a'], fl: '#343836', light: '#e8f4ff', deco: 'panel' },
  c5: { wall: ['#3c1838', '#6c2c54'], ln: '#ecc864', pan: M.marble, floor: ['#3a2c48', '#7c6c88'], fl: '#e8dce8', light: '#ffe0b0', deco: 'dam' },
};
// HZ … 壁と 床の 境目
export function mysScene(c, w, h, pl, seed, HZ = 0.66) {
  const p = P[pl] || P.e1, hz = h * HZ, u = w / 100, r = rnd(seed); let q = c.createLinearGradient(0, 0, 0, hz); q.addColorStop(0, p.wall[0]); q.addColorStop(1, p.wall[1]); c.fillStyle = q; c.fillRect(0, 0, w, hz);
  c.save(); c.beginPath(); c.rect(0, 0, w, hz); c.clip(); c.strokeStyle = alpha(p.ln, 0.2); c.fillStyle = alpha(p.ln, 0.13); c.lineWidth = u * 0.35;
  if (p.deco === 'dam') for (let y = 0; y < 6; y++) for (let x = 0; x < 11; x++) { const X = (x + (y % 2) * 0.5) * 10 * u, Y = (y * 10 + 3) * u; c.beginPath(); c.moveTo(X, Y - 5 * u); c.quadraticCurveTo(X + 3.6 * u, Y, X, Y + 5 * u); c.quadraticCurveTo(X - 3.6 * u, Y, X, Y - 5 * u); c.fill(); c.stroke(); }
  else if (p.deco === 'curtain') for (let x = 0; x < 18; x++) { q = c.createLinearGradient(x * 6 * u, 0, (x + 1) * 6 * u, 0); q.addColorStop(0, 'rgba(20,0,8,0.5)'); q.addColorStop(0.45, 'rgba(255,120,130,0.2)'); q.addColorStop(1, 'rgba(20,0,8,0.5)'); c.fillStyle = q; c.fillRect(x * 6 * u, 0, 6 * u, hz); }
  else if (p.deco === 'brick') for (let y = 0; y < 9; y++) for (let x = -1; x < 8; x++) { const X = (x * 14 + (y % 2) * 7) * u, Y = y * 6.6 * u; c.fillStyle = `rgba(${r() > 0.5 ? '190,205,255' : '0,0,20'},${0.04 + r() * 0.07})`; c.fillRect(X, Y, 13.4 * u, 6 * u); c.strokeStyle = 'rgba(8,10,28,0.5)'; c.strokeRect(X, Y, 13.4 * u, 6 * u); }
  else if (p.deco === 'log') for (let y = 0; y < 7; y++) { q = c.createLinearGradient(0, y * 9 * u, 0, (y + 1) * 9 * u); q.addColorStop(0, 'rgba(255,214,150,0.28)'); q.addColorStop(0.4, 'rgba(255,200,130,0.05)'); q.addColorStop(1, 'rgba(24,8,0,0.5)'); c.fillStyle = q; c.fillRect(0, y * 9 * u, w, 9 * u); }
  else if (p.deco === 'gear') for (const [X, Y, R, n] of [[16, 18, 17, 14], [86, 44, 21, 18], [82, 8, 10, 10]]) { brush(c, true).at(X * u, Y * u, 0, u, () => brush(c, true).gear(0, 0, R, n, [alpha(p.ln, 0.2), alpha(p.ln, 0.12), alpha('#8c5a18', 0.2)], X, { hole: 'rgba(20,10,0,0.3)' })); }
  else if (p.deco === 'glyph') { for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const X = (x * 12 + (y % 2) * 6) * u, Y = y * 12 * u; c.strokeStyle = 'rgba(60,34,10,0.35)'; c.strokeRect(X, Y, 12 * u, 12 * u); } c.fillStyle = alpha('#3c68b0', 0.35); for (let x = 0; x < 20; x++) if (x % 2) c.fillRect(x * 5 * u, 6 * u, 5 * u, 3 * u); }
  else for (let x = 0; x < 6; x++) { c.strokeStyle = 'rgba(20,24,40,0.28)'; c.strokeRect((x * 18 + 2) * u, 5 * u, 15 * u, hz - 18 * u); c.strokeStyle = 'rgba(255,255,255,0.22)'; c.strokeRect((x * 18 + 2.6) * u, 5.6 * u, 15 * u, hz - 18 * u); if (p.deco === 'plate') for (const [a, b] of [[4, 7], [15, 7], [4, 45], [15, 45]]) { c.fillStyle = 'rgba(220,245,250,0.35)'; c.beginPath(); c.arc((x * 18 + a) * u, b * u, 0.6 * u, 0, 7); c.fill(); } }
  c.restore();
  q = c.createLinearGradient(0, hz - 7 * u, 0, hz); p.pan.forEach((k, i) => q.addColorStop(i / 2, k)); c.fillStyle = q; c.fillRect(0, hz - 7 * u, w, 7 * u); c.fillStyle = 'rgba(16,8,20,0.6)'; c.fillRect(0, hz - 7.6 * u, w, 0.7 * u); c.fillRect(0, hz - 0.5 * u, w, 0.9 * u); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(0, hz - 6.7 * u, w, 0.5 * u);
  q = c.createLinearGradient(0, hz, 0, h); q.addColorStop(0, p.floor[0]); q.addColorStop(1, p.floor[1]); c.fillStyle = q; c.fillRect(0, hz + 0.4 * u, w, h - hz);
  c.strokeStyle = alpha(p.fl, 0.55); c.lineWidth = u * 0.3; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(w / 2 + i * 7 * u, hz); c.lineTo(w / 2 + i * 15 * u, h); c.stroke(); } for (const k of [0.1, 0.27, 0.54, 0.9]) { c.beginPath(); c.moveTo(0, hz + (h - hz) * k); c.lineTo(w, hz + (h - hz) * k); c.stroke(); }
}
const alias = {}; // 証拠の 名前 → 部屋の物の 名前（ちがう 時だけ）
export const addFindAlias = (o) => Object.assign(alias, o);
const nameOf = (n) => { const s = String(n || '').replace(/^mys_/, ''); return alias[s] || s; };
export const isFind = (name) => !!mysSpec(nameOf(name));
// 外に ある 物の うしろ（[空の 上, 空の 下], 遠くの かげ, 地面 [おく, 手前], 月か 日の 色）
const SKY = { c1: [['#5c78a8', '#c4d4e8'], '#7c98b8', ['#dce8f4', '#ffffff'], '#ffffff'], c2: [['#1c2c5c', '#6c84b0'], '#24406c', ['#80522f', '#b8804c'], '#fff4c8'], c3: [['#1c2448', '#5c4c78'], '#241c38', ['#4c3c48', '#6c5860'], '#fff4c8'], c4: [['#7c94a4', '#d4dcd8'], '#6c8490', ['#5c7c64', '#8ca884'], '#fffbe0'], c5: [['#1c1840', '#5c4488'], '#241c44', ['#2c4838', '#4c7050'], '#fff0c0'] };
const OUT = new Set(['boat', 'rail', 'soil', 'grave', 'cave', 'flowers', 'arbor', 'coach', 'telescope', 'lens', 'wall']);
function outside(c, w, h, pl, seed) {
  const [sky, far, gr, sun] = SKY[pl] || SKY.c4, u = w / 100, hz = h * 0.62, r = rnd(seed); let q = c.createLinearGradient(0, 0, 0, hz); q.addColorStop(0, sky[0]); q.addColorStop(1, sky[1]); c.fillStyle = q; c.fillRect(0, 0, w, hz + 1);
  const g = brush(c, true); g.glow(w * 0.8, h * 0.18, w * 0.2, sun, 0.5); c.fillStyle = sun; c.beginPath(); c.arc(w * 0.8, h * 0.18, w * 0.045, 0, 7); c.fill(); if (pl !== 'c4' && pl !== 'c1') for (let i = 0; i < 26; i++) g.spark(r() * w, r() * hz * 0.7, (0.5 + r()) * u, '#ffffff', 0.7);
  c.fillStyle = far; if (pl === 'c2') { c.fillRect(0, hz * 0.8, w, hz * 0.22); c.strokeStyle = 'rgba(200,225,255,0.4)'; c.lineWidth = 0.4 * u; for (let i = 0; i < 16; i++) { const a = r() * w, b = hz * (0.82 + r() * 0.14); c.beginPath(); c.moveTo(a, b); c.lineTo(a + 7 * u, b); c.stroke(); } } else { c.beginPath(); c.moveTo(0, hz + 2); for (let i = 0; i <= 20; i++) c.lineTo(i * 5 * u, hz - (4 + Math.abs(Math.sin(i * 1.3 + seed)) * (pl === 'c1' ? 16 : 9)) * u); c.lineTo(w, hz + 2); c.fill(); }
  if (pl === 'c4') for (const k of [0.8, 0.94]) { q = c.createLinearGradient(0, hz * (k - 0.1), 0, hz * (k + 0.1)); q.addColorStop(0, 'rgba(236,242,242,0)'); q.addColorStop(0.5, 'rgba(236,242,242,0.6)'); q.addColorStop(1, 'rgba(236,242,242,0)'); c.fillStyle = q; c.fillRect(0, hz * (k - 0.1), w, hz * 0.2); }
  q = c.createLinearGradient(0, hz, 0, h); q.addColorStop(0, gr[0]); q.addColorStop(1, gr[1]); c.fillStyle = q; c.fillRect(0, hz, w, h - hz); c.fillStyle = 'rgba(16,10,30,0.3)'; c.fillRect(0, hz - 0.3 * u, w, 0.7 * u);
  if (pl === 'c2') { c.strokeStyle = 'rgba(50,24,10,0.5)'; c.lineWidth = 0.4 * u; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(w / 2 + i * 6 * u, hz); c.lineTo(w / 2 + i * 14 * u, h); c.stroke(); } } else for (let i = 0; i < 46; i++) { const a = r() * w, b = hz + 2 * u + r() * (h - hz), k = 0.6 + (b - hz) / h; c.strokeStyle = pl === 'c1' ? 'rgba(130,160,200,0.35)' : alpha(gr[i % 2], 0.9); c.lineWidth = 0.5 * u * k; c.beginPath(); c.moveTo(a, b); c.lineTo(a + (pl === 'c1' ? 4 : 1) * u * k, b - (pl === 'c1' ? 0 : 3) * u * k); c.stroke(); }
}
const cache = new Map();
const SMALL = new Set(); // 小さな 物は 台（丸い 机の 上）に のせて うつす
export const addSmall = (l) => { for (const n of l) SMALL.add(n); };
addSmall(['paper', 'box', 'bucket']);
const WALL = new Set(['window', 'painting', 'porthole', 'relief', 'mark', 'look', 'vent', 'plan', 'poster', 'portrait', 'bell', 'bellpull', 'lamp', 'snow', 'planks']); // 壁に かかっている 物
export const addWall = (l) => { for (const n of l) WALL.add(n); };
export function drawFind(ctx, name, st, r, ms = 0) {
  const s0 = st || {}, n = nameOf(name), spec = mysSpec(n) || mysSpec('look'), s = s0.st ?? (s0.done ? 'done' : s0.open ? 'open' : ''), pl = P[s0.place] ? s0.place : 'e1';
  const k = Math.min(3, (ctx.getTransform?.().a || 1)), W = Math.max(8, Math.round(r.w * k)), H = Math.max(8, Math.round(r.h * k)), f = spec[2] > 1 ? Math.floor(ms / (spec[2] > 4 ? 130 : 210)) % spec[2] : 0, key = `${n}~${s}~${pl}~${W}x${H}`;
  let e = cache.get(key); if (!e) { if (cache.size > 5) cache.delete(cache.keys().next().value); e = { bg: null, fr: [] }; cache.set(key, e); }
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; }, p = P[pl], lay = mysLays(`mys_${n}`), small = SMALL.has(n), hang = WALL.has(n);
  e.bg ||= mk(W, H, (c) => {
    if (OUT.has(n)) outside(c, W, H, pl, n.length * 7 + 3); else mysScene(c, W, H, pl, n.length * 7 + 3);
    let q = c.createRadialGradient(W * 0.46, H * 0.4, 0, W * 0.46, H * 0.4, W * 0.62); q.addColorStop(0, alpha(p.light, 0.42)); q.addColorStop(0.5, alpha(p.light, 0.12)); q.addColorStop(1, alpha(p.light, 0)); c.fillStyle = q; c.fillRect(0, 0, W, H);
    if (small) { const g = brush(c, true), u = W / 60; c.save(); c.translate(W / 2, H * 0.97); c.scale(u, u); g.E(0, -7, 27, 8.6, M.dark); g.E(0, -9, 27, 8.6, ['#b07848', '#84502c', '#573018']); g.E(0, -9.4, 20, 5.8, [mixC(p.wall[1], '#ffffff', 0.35), p.wall[1], p.wall[0]], { lw: 0.6 }); g.E(0, -9.4, 18.6, 5.2, null, { line: p.ln, lw: 0.7 }); c.restore(); }
  });
  e.fr[f] ||= mk(W, H, (c) => {
    c.drawImage(e.bg, 0, 0); const [w, h, N, draw] = spec, z = small ? 0.52 : hang ? 0.6 : 0.84, u = Math.min((W * 0.86) / w, (H * z) / h), g = brush(c, true); c.save();
    if (lay) { c.translate(W / 2, H * 0.52); c.fillStyle = 'rgba(8,4,16,0.5)'; c.beginPath(); c.ellipse(0, h * u * 0.44, w * u * 0.52, h * u * 0.1, 0, 0, 7); c.fill(); } else c.translate(W / 2, H * (small ? 0.83 : hang ? 0.64 : 0.93));
    if (spec[4] === 'on') { const v = Math.min(W / 24, H / 19, (H * 0.91) / (h - 11)); c.translate(0, v * 8.6); c.scale(v, v); } else c.scale(u, u); // 小さな 机の 上の 物は 近くから
    draw(g, s, f / N); c.restore();
    const q = c.createRadialGradient(W / 2, H * 0.46, H * 0.46, W / 2, H * 0.5, W * 0.7); q.addColorStop(0, 'rgba(10,4,20,0)'); q.addColorStop(1, 'rgba(10,4,20,0.62)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
  });
  ctx.drawImage(e.fr[f], r.x, r.y, r.w, r.h);
}
