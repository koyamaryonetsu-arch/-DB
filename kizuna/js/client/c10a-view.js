





import { lavaStageOfGap } from '../shared/maps/c10a-flags.js?v=d0c8a3112ff6';
import { TS } from './render/tiles.js?v=d0c8a3112ff6';
import { el } from './ui/dom.js?v=d0c8a3112ff6';


export function noteC10aSnap(field, d) {
if (!d) { field.c10 = null; return; }
field.c10 = { lava: d.lava, at: field.time, next: d.next, iv: d.iv || 3000, n: d.n || 0, hold: !!d.hold, map: field.mapId };
}
const stateOf = (field) => (field.c10 && field.c10.map === field.mapId && field.map?.c10Red ? field.c10 : null);
export const lavaRunning10a = (field) => !!stateOf(field);

export function lavaTop10a(field) {
const st = stateOf(field);
if (!st) return null;
if (st.hold) return st.lava;
const pass = Math.max(0, field.time - st.at);
const k = Math.min(1, Math.max(0, 1 - (st.next - pass) / st.iv));
return st.lava - k * 0.85;
}

export function lavaGapOf10a(field) {
const st = stateOf(field);
if (!st) return null;
return Math.floor(st.lava) - Math.floor(field.me.y);
}

export function noteC10aStage(field) {
const g = lavaGapOf10a(field);
field.lavaStage = g === null ? 0 : lavaStageOfGap(g);
}


export function drawC10aLava2D(field, camX, camY) {
noteC10aStage(field);
const top = lavaTop10a(field);
if (top === null) return;
const ctx = field.ctx;
const t = field.time;
const sy = top * TS - camY;
if (sy > field.vh + 40) return lavaGlowEdge(field, ctx, field.vh, 0.25 + 0.1 * Math.sin(t / 300));
const y0 = Math.max(-10, sy);

ctx.save();
ctx.fillStyle = 'rgba(200, 40, 10, 0.82)';
ctx.beginPath();
ctx.moveTo(0, field.vh);
for (let x = 0; x <= field.vw + 8; x += 8) ctx.lineTo(x, y0 + Math.sin(t / 220 + x / 23) * 2.5);
ctx.lineTo(field.vw, field.vh);
ctx.closePath();
ctx.fill();
ctx.fillStyle = 'rgba(255, 170, 40, 0.55)';
for (let x = ((t / 40) % 24) - 24; x < field.vw; x += 24) ctx.fillRect(x, y0 + 6 + Math.sin(t / 300 + x) * 3, 10, 2);
ctx.restore();
lavaGlowEdge(field, ctx, y0, 0.5);
}
function lavaGlowEdge(field, ctx, y0, a) {
const h = 70;
const gr = ctx.createLinearGradient(0, y0 - h, 0, y0);
gr.addColorStop(0, 'rgba(255, 80, 20, 0)');
gr.addColorStop(1, `rgba(255, 90, 20, ${a})`);
ctx.fillStyle = gr;
ctx.fillRect(0, y0 - h, field.vw, h);
}

export function lavaShake10a(field) {
const g = lavaGapOf10a(field);
if (g === null || g > 6) return 0;
return Math.sin(field.time / 37) * (g <= 3 ? 1.6 : 0.8);
}


export function drawC10aLava3D(field, ctx, P) {
noteC10aStage(field);
const top = lavaTop10a(field);
if (top === null) return;
const t = field.time;
const xs = [-12, -6, 0, 6, 12].map((dx) => P(field.me.x + dx, top, 0));
let y0 = Math.min(...xs.map((p) => p.y));
if (!Number.isFinite(y0)) return;
if (y0 > field.vh + 40) return lavaGlowEdge(field, ctx, field.vh, 0.25 + 0.1 * Math.sin(t / 300));
y0 = Math.max(-10, y0);
ctx.save();
ctx.fillStyle = 'rgba(200, 40, 10, 0.78)';
ctx.beginPath();
ctx.moveTo(0, field.vh);
for (let x = 0; x <= field.vw + 8; x += 8) ctx.lineTo(x, y0 + Math.sin(t / 220 + x / 23) * 2.5);
ctx.lineTo(field.vw, field.vh);
ctx.closePath();
ctx.fill();
ctx.restore();
lavaGlowEdge(field, ctx, y0, 0.5);
}


export function setWide10a(field, on) {
if (!field) return;
field.wide10a = !!on;
field.resize?.();
}

export const wideScale10a = (field, scale) => (field.wide10a ? Math.max(1, Math.round(scale * 0.55)) : scale);


const CSS = `
.c10-lava { position: fixed; left: 50%; top: calc(env(safe-area-inset-top, 0px) + 64px); transform: translateX(-50%); z-index: 30;
  padding: 4px 14px; border-radius: 10px; background: rgba(40, 6, 2, 0.82); border: 2px solid #ff7a3a; color: #ffe0c0;
  font-weight: bold; font-size: 18px; pointer-events: none; white-space: nowrap; text-shadow: 0 1px 2px #000; }
.c10-lava.near { color: #fff; border-color: #ffd040; background: rgba(120, 16, 4, 0.9); }
.c10-lava b { color: #ffd060; font-size: 22px; margin: 0 2px; }
.hud-obj { white-space: pre-line; }
@media (max-width: 600px) { .c10-lava { top: calc(env(safe-area-inset-top, 0px) + 96px); font-size: 15px; } .c10-lava b { font-size: 18px; } }
`;
export const lavaHudText10a = (gap) => `溶岩まで、あと${Math.max(0, gap)}だん`;
export class C10aLavaHud {
constructor(game) {
this.game = game;
this.held = false;
this.rumbleAt = 0;
if (typeof document === 'undefined') return;
if (!document.getElementById('c10-lava-css')) document.head.append(el('style', { id: 'c10-lava-css', text: CSS }));
this.box = el('div', { class: 'c10-lava' });
this.box.hidden = true;
document.getElementById('ui')?.append(this.box);
}
update() {
const g = this.game;
const f = g.field;
const run = g.state === 'field' && !!f && lavaRunning10a(f);

const hold = run && !!g.menuOpen;
if (hold !== this.held) {
this.held = hold;
g.net?.send?.({ t: 'menu', action: 'c10Hold', on: hold });
}
if (!this.box) return;
if (!this.box.isConnected) document.getElementById('ui')?.append(this.box);
if (!run) { if (!this.box.hidden) this.box.hidden = true; return; }
const gap = lavaGapOf10a(f);
const near = gap <= 3;
const html = `溶岩まで、あと<b>${Math.max(0, gap)}</b>だん`;
if (this.box.innerHTML !== html) this.box.innerHTML = html;
this.box.classList.toggle('near', near);
if (this.box.hidden) this.box.hidden = false;

if (gap <= 4 && f.time - this.rumbleAt > 2600 && !g.busy) {
this.rumbleAt = f.time;
g.audio?.sfx?.('rumble');
}
}
}


export function drawC10aSpores(field, ctx) {
const t = field.time / 1000;
const W = field.vw, H = field.vh;

const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
vg.addColorStop(0, 'rgba(4, 10, 14, 0)');
vg.addColorStop(1, 'rgba(4, 10, 14, 0.55)');
ctx.fillStyle = vg;
ctx.fillRect(0, 0, W, H);
ctx.save();
ctx.globalCompositeOperation = 'lighter';
const n = Math.round((W * H) / 9000) + 18;
for (let i = 0; i < n; i++) {
const a = (i * 0.618034) % 1, b = (i * 0.414214) % 1;
const sp = 10 + b * 16;
const y = H + 10 - ((t * sp + a * (H + 20)) % (H + 20));
const x = (a * W + Math.sin(t * (0.6 + b) + i) * 14 + W) % W;
const r = 1 + (i % 3) * 0.6;
const k = 0.45 + 0.35 * Math.sin(t * 2 + i);
const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
g.addColorStop(0, `rgba(170, 255, 220, ${k})`);
g.addColorStop(1, 'rgba(120, 255, 200, 0)');
ctx.fillStyle = g;
ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
}
ctx.restore();
}
