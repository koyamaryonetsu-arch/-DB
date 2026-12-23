





import { C11D_SONG_ORDER } from '../shared/maps/c11d-flags.js?v=920969a41edb';
import { PAD_COLORS11D } from './render/tiles-c11d.js?v=920969a41edb';
import { TS } from './render/tiles.js?v=920969a41edb';


const PAD_HZ = [587.3, 1046.5, 659.3, 698.5, 784.0, 880.0, 987.8];


export function noteC11dSnap(field, d) {
const prev = field.c11d && field.c11d.map === field.mapId ? field.c11d : null;
field.c11d = d ? { ...d, map: field.mapId } : null;

if (d && prev && !d.d && d.n > prev.n) {
const i = C11D_SONG_ORDER[d.n - 1];
try { field.game?.audio?.tone?.(PAD_HZ[i], 0.6, { vol: 0.12, type: 'sine' }); } catch { /* 音が 出せない 時は 何も しない */ }
(field.c11dFlash || (field.c11dFlash = {}))[i] = field.time;
}
}
const stateOf = (field) => (field.map?.c11dPads && field.c11d && field.c11d.map === field.mapId ? field.c11d : null);

export function noteC11dStage(field) {
field.towerStage = field.map?.c11dTower || 0;
}


const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)}, ${a})`;

function padGlow(ctx, x, y, k, col, t, flash) {
ctx.save();
ctx.globalCompositeOperation = 'lighter';
const r = k * (0.75 + 0.06 * Math.sin(t / 200) + flash * 0.4);
const g = ctx.createRadialGradient(x, y, 0, x, y, r);
g.addColorStop(0, rgba(col, 0.55 + flash * 0.3));
g.addColorStop(1, rgba(col, 0));
ctx.fillStyle = g;
ctx.fillRect(x - r, y - r, r * 2, r * 2);
ctx.restore();
}

function orderNum(ctx, x, y, k, n, next, t) {
ctx.save();
const s = Math.max(10, Math.round(k * (next ? 0.6 : 0.46)));
ctx.font = `bold ${s}px sans-serif`;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
const yy = y - k * 0.75 - (next ? Math.abs(Math.sin(t / 220)) * k * 0.15 : 0);
ctx.lineWidth = Math.max(2, k * 0.12);
ctx.strokeStyle = 'rgba(20, 16, 50, 0.85)';
ctx.strokeText(String(n), x, yy);
ctx.fillStyle = next ? '#fff080' : '#ffffff';
ctx.fillText(String(n), x, yy);
ctx.restore();
}

const MURAL_X = [4.5, 6, 7.5, 9, 12.5, 14.5, 16.5];
function muralNote(ctx, x, y, k, col, n) {
ctx.save();
ctx.fillStyle = col;
ctx.strokeStyle = 'rgba(40, 30, 60, 0.8)';
ctx.lineWidth = Math.max(1, k * 0.05);
ctx.beginPath(); ctx.ellipse(x - k * 0.12, y + k * 0.12, k * 0.2, k * 0.15, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
ctx.fillRect(x + k * 0.05, y - k * 0.35, Math.max(1.5, k * 0.06), k * 0.45);
ctx.font = `bold ${Math.max(8, Math.round(k * 0.3))}px sans-serif`;
ctx.textAlign = 'center';
ctx.fillStyle = '#3a3458';
ctx.fillText(String(n), x, y + k * 0.45);
ctx.restore();
}
function drawRoom(field, ctx, at, wallY = 7.45) {
const m = field.map;
const st = stateOf(field);
const t = field.time;

C11D_SONG_ORDER.forEach((i, n) => {
const p = at(MURAL_X[n], wallY, 0.8); // かべの 南の 面
muralNote(ctx, p.x, p.y, p.k, PAD_COLORS11D[i][0], n + 1);
});
if (!st || st.d) return;

for (let n = 0; n < st.n; n++) {
const i = C11D_SONG_ORDER[n];
const P = m.c11dPads[i];
const p = at(P.x + 0.5, P.y + 0.5, 0.05);
const fl = field.c11dFlash?.[i];
padGlow(ctx, p.x, p.y, p.k, PAD_COLORS11D[i][1], t, fl != null && t - fl < 500 ? 1 - (t - fl) / 500 : 0);
}

if (st.h) {
C11D_SONG_ORDER.forEach((i, n) => {
if (n < st.n) return;
const P = m.c11dPads[i];
const p = at(P.x + 0.5, P.y + 0.5, 0.5);
orderNum(ctx, p.x, p.y, p.k, n + 1, n === st.n, t);
});
}
}


export function drawC11d2D(field, camX, camY) {
if (!field.map?.c11dPads) return;
drawRoom(field, field.ctx, (x, y) => ({ x: x * TS - camX, y: y * TS - camY, k: TS }));
}

export function drawC11d3D(field, ctx, P) {
if (!field.map?.c11dPads) return;
drawRoom(field, ctx, (x, y, up) => P(x, y, up), 8.02);
}
