





const COLORS = {
past: { base: [196, 150, 82], hi: [255, 228, 160], dark: [92, 60, 26] },
present: { base: [176, 196, 220], hi: [250, 246, 220], dark: [60, 70, 110] },
};
let layer = null;

function ensureLayer() {
if (layer && layer.canvas.isConnected) return layer;
const host = document.getElementById('fx') || document.body;
const canvas = document.createElement('canvas');
canvas.className = 'time-shift';
Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5 });
host.append(canvas);
layer = { canvas, ctx: canvas.getContext('2d'), level: 0, era: 'past', seed: Math.random() * 1000 };
return layer;
}


export function drawSwirl(L, level, t) {
const c = L.canvas;
const w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight;
const k = Math.min(2, devicePixelRatio || 1);
if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
const x = L.ctx;
x.setTransform(k, 0, 0, k, 0, 0);
x.clearRect(0, 0, w, h);
if (level <= 0.001) return;
const C = COLORS[L.era] || COLORS.past;
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
const cx = w / 2, cy = h / 2, R = Math.hypot(w, h) / 2;

const g = x.createRadialGradient(cx, cy, 0, cx, cy, R);
g.addColorStop(0, rgba(C.hi, Math.min(1, level * 1.1)));
g.addColorStop(0.55, rgba(C.base, Math.min(1, level * 0.95)));
g.addColorStop(1, rgba(C.dark, Math.min(1, level * 0.9)));
x.fillStyle = g;
x.fillRect(0, 0, w, h);

const n = 260;
for (let i = 0; i < n; i++) {
const arm = i % 6;
const f = (i * 0.6180339) % 1;
const rr = R * (1.15 - level * 0.85) * (0.12 + f * 0.95);
const ang = arm * (Math.PI / 3) + f * 5.2 + t / 380 + L.seed;
const px = cx + Math.cos(ang) * rr, py = cy + Math.sin(ang) * rr * 0.92;
const s = 1.5 + (i % 4);
x.fillStyle = rgba(i % 3 ? C.hi : C.base, Math.min(1, 0.35 + level * 0.65));
x.fillRect(Math.round(px), Math.round(py), s, s);
}

if (level > 0.5) {
const a = (level - 0.5) * 2;
x.fillStyle = rgba([255, 255, 240], a * 0.9);
const s = 10 + a * 8;
x.beginPath();
x.moveTo(cx - s, cy - s * 1.4); x.lineTo(cx + s, cy - s * 1.4); x.lineTo(cx, cy);
x.lineTo(cx + s, cy + s * 1.4); x.lineTo(cx - s, cy + s * 1.4); x.lineTo(cx, cy);
x.closePath();
x.fill();

if (L.deco) {
for (let i = 0; i < 12; i++) {
const ang = (i * Math.PI) / 6 + t / 900;
const rr = s * 2.3;
x.fillStyle = rgba(i % 3 ? [255, 228, 140] : [255, 255, 255], a);
x.fillRect(Math.round(cx + Math.cos(ang) * rr) - 2, Math.round(cy + Math.sin(ang) * rr) - 2, 4, 4);
}
}
}
}

function animate(L, from, to, ms) {
return new Promise((resolve) => {
const t0 = performance.now();
const step = (now) => {
const p = Math.min(1, (now - t0) / ms);
const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
L.level = from + (to - from) * e;
drawSwirl(L, L.level, now);
if (p < 1) requestAnimationFrame(step);
else resolve();
};
requestAnimationFrame(step);
});
}


export async function timeShiftFx(game, phase, ids = null, era = 'past') {
if (Array.isArray(ids) && game?.sid && !ids.includes(game.sid)) return;
const L = ensureLayer();
L.deco = !!(game?.me?.flags?.c6_orn_done || game?.worldFlagSet?.has?.('c6_orn_done'));
if (phase === 'in') {
L.era = era === 'present' ? 'present' : 'past';
game?.audio?.sfx('wind');
await animate(L, L.level, 1, 900);
return;
}
L.era = era === 'present' ? 'present' : 'past';
game?.audio?.sfx('sparkle');
await animate(L, Math.max(L.level, 1), 0, 700);
L.canvas.remove();
layer = null;
}


export function clearTimeShift() {
if (layer?.canvas) layer.canvas.remove();
layer = null;
}
