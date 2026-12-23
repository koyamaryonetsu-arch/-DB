



import { PARTY_ANIMS } from './render/battlefx-jobs2.js?v=9cac4326539a';
import { PARTY_ANIMS3 } from './render/battlefx-jobs3.js?v=9cac4326539a';
import { PARTY_ANIMS7 } from './render/battlefx-jobs7.js?v=9cac4326539a';
import { PARTY_ANIMS8 } from './render/battlefx-jobs8.js?v=9cac4326539a';
import { PARTY_ANIMS_R41B } from './render/battlefx-r41b.js?v=9cac4326539a';
import { PARTY_ANIMS_R41A } from './render/battlefx-r41a.js?v=9cac4326539a';
import { PARTY_ANIMS_R43J } from './render/battlefx-r43j.js?v=9cac4326539a';
import { PARTY_ANIMS_R66C } from './render/battlefx-r66c.js?v=9cac4326539a';
import { PARTY_ANIMS_R66E2 } from './render/battlefx-r66e2.js?v=9cac4326539a';
import { SIG4 } from './render/battlefx-jobs4.js?v=9cac4326539a';

const SETS = [PARTY_ANIMS, PARTY_ANIMS3, PARTY_ANIMS7, PARTY_ANIMS8, PARTY_ANIMS_R41B, PARTY_ANIMS_R41A, PARTY_ANIMS_R43J, PARTY_ANIMS_R66C, PARTY_ANIMS_R66E2, SIG4];

export const isPartyAnim = (anim) => SETS.some((s) => s.has(anim));


export const RELAY_GAP = 110;
const EACH = new Set(['r86a_mamori', 'r85b_kaina']);
const MID = new Set(['hoshin_gunshi_sig']);
const RELAY_COL = { heal: '#8af0b0', revive: '#fff2b0', shield: '#9ad8ff', up: '#ffd66b', charge: '#ffd66b' };

const midOf = (pts) => ({ x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length });


export function partyPt(view, t) {
const p = view.allyPt(t);
const n = Math.max(1, view.allies?.().length || 4);
const mid = view.fx.W / 2;
if (n === 1) return { x: 46, y: p.y };
const k = { 2: 78 / 29, 3: 78 / 58 }[n] || 1;
return { x: mid + (p.x - mid) * k, y: p.y };
}


function relay(fx, pts, color, delay = 0) {
pts.forEach((p, i) => {
const d = delay + i * RELAY_GAP;
if (i) {
const q = pts[i - 1];
for (let k = 0; k < 4; k++) {
const u = (k + 1) / 5;
fx.twinkle(q.x + (p.x - q.x) * u, q.y - 6 - Math.sin(u * Math.PI) * 12, { color, size: 3.4, delay: d - RELAY_GAP * (1 - u), life: 240 });
}
}
fx.glow(p.x, p.y, { color, r: 20, delay: d, life: 420, alpha: 0.6 });
fx.shock(p.x, p.y + 12, { r0: 4, r1: 24, color, w: 1.6, sy: 0.32, delay: d, life: 380 });
for (let k = 0; k < 3; k++) fx.twinkle(p.x + (k - 1) * 9, p.y + 6, { color: k === 1 ? '#ffffff' : color, size: 4, vy: -34, delay: d + 40 + k * 40, life: 460 });
});
}


export function playPartyFx(view, anim, allies, element, kind, opts = {}) {
const { fx } = view;
const row = allies.map((t) => ({ t, p: partyPt(view, t) })).sort((a, b) => a.p.x - b.p.x);
const pts = row.map((q) => q.p);

if (!pts.length) pts.push({ x: 46, y: fx.H - 22 });
const o = { fromAlly: true, party: true, ...opts };
if (pts.length === 1) { fx.play(anim, pts, element, o); return; }
if (EACH.has(anim)) pts.forEach((p, i) => fx.at(i * RELAY_GAP, () => { if (!view.destroyed) fx.play(anim, [p], element, o); }));
else fx.play(anim, MID.has(anim) ? [midOf(pts)] : pts, element, o);
const col = RELAY_COL[kind] || '#ffe8a0';
relay(fx, pts, col, 160);

row.forEach(({ t }, i) => fx.at(160 + i * RELAY_GAP, () => { if (!view.destroyed) view.glowStatus?.(t.id, col); }));
}
