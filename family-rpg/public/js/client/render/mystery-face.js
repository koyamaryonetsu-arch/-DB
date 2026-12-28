// 名探偵の 人の 顔（四角の むねから 上）と、地図に 立つ 姿
//   drawFace(ctx, 'c1_1'〜'c5_7', 'norm'|'worry'|'angry'|'smile', { x, y, w, h }, ms)
//   mysMan('mysman:c1_1', 向き, ms) → canvas（field.js の npcSprite から）
import { brush, M, LINE, alpha, mixC, TAU } from './mystery-kit.js';
import { PEOPLE } from './mystery-people.js';
import { face, sweat } from './mystery-face-kit.js';
import { mysScene } from './mystery-find.js';
import { GUS, gus, gusHead } from './mystery-story-gus.js'; // 物語の 主人（c1_v: norm・smile・sleep）
import { wetCloth } from './mystery-story-kit.js';
export const MYS_FACES = Object.keys(PEOPLE);
const ALL = { ...PEOPLE, c1_v: { ...GUS, tall: 1, gus: 1 }, c1_1w: { ...PEOPLE.c1_1, wet: 1 } }; // c1_1w … ロザリー（ほおに ぬれ布。物語の 中だけ）
export const isFace = (id) => Object.hasOwn(ALL, id);
const MOOD = new Set(['norm', 'worry', 'angry', 'smile', 'sleep']), GL = { c1: '#ffc878', c2: '#ffe8b8', c3: '#ff9c88', c4: '#c8e8f0', c5: '#d0a8ff' };
export function paintPerson(g, id, mood, blink) { const P = ALL[id], m = P.hair; if (P.gus) return gus(g, mood, { blink }); if (mood === 'sleep') { mood = 'norm'; blink = true; } P.back?.(g, m); P.body(g, P); face(g, P, mood, blink); P.hairF(g, m); P.top?.(g, m); if (P.wet) wetCloth(g); if (mood === 'worry') sweat(g); }
const cache = new Map();
export function drawFace(ctx, id, mood, r, ms = 0) {
  const n = isFace(id) ? id : 'c1_1', md = MOOD.has(mood) ? mood : 'norm', k = Math.min(3, ctx.getTransform?.().a || 1), W = Math.max(8, Math.round(r.w * k)), H = Math.max(8, Math.round(r.h * k)), blink = md !== 'smile' && md !== 'sleep' && ms > 0 && (ms + n.charCodeAt(3) * 700) % 4300 < 130, key = `${n}|${md}|${blink}|${W}x${H}`;
  let c = cache.get(key);
  if (!c) {
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), cs = n.slice(0, 2);
    x.save(); x.translate(-W * 0.2, -H * 0.05); mysScene(x, W * 1.4, H * 1.4, cs, 3, 0.8); x.restore(); x.fillStyle = 'rgba(16,8,28,0.34)'; x.fillRect(0, 0, W, H); let q = x.createRadialGradient(W * 0.42, H * 0.4, 0, W * 0.42, H * 0.4, Math.max(W, H) * 0.7); q.addColorStop(0, alpha(GL[cs], 0.55)); q.addColorStop(1, alpha(GL[cs], 0)); x.fillStyle = q; x.fillRect(0, 0, W, H);
    const s = Math.min(W, H) / (ALL[n].tall ? 118 : 106), g = brush(x, true); g.lw0 = 0.95; x.save(); x.translate(W / 2, H - 58 * s); x.scale(s, s); paintPerson(g, n, md, blink); x.restore();
    q = x.createLinearGradient(0, H * 0.7, 0, H); q.addColorStop(0, 'rgba(16,8,28,0)'); q.addColorStop(1, 'rgba(16,8,28,0.4)'); x.fillStyle = q; x.fillRect(0, 0, W, H); cache.set(key, c);
  }
  ctx.drawImage(c, r.x, r.y, r.w, r.h);
}
// ───── 地図の 姿（16 = 1マス。頭が 大きめの 小さな 人） ─────
const SW = 26, SH = 34, RES = 8, men = new Map();
export const isMysMan = (kind) => kind.startsWith('mysman:') && isFace(kind.slice(7));
export function mysMan(kind, dir = 'down', ms = 0) {
  const id = kind.slice(7), P = ALL[id]; if (!P) return null; const b = Math.floor(ms / 600 + id.charCodeAt(3)) % 2, key = `${id}|${dir}|${b}`; let c = men.get(key); if (c) return c; if (men.size > 160) men.clear();
  c = document.createElement('canvas'); c.width = SW * RES; c.height = SH * RES; c.res = RES; c.sw = 11; const x = c.getContext('2d'), g = brush(x); x.scale(RES, RES); x.translate(SW / 2, SH - 2.4); if (dir === 'right') x.scale(-1, 1);
  const S = P.small, side = dir === 'left' || dir === 'right', up = dir === 'up', w = S.wide ? 5.4 : 4.6, lift = b * 0.3, sk = P.skin; g.lw0 = 0.8;
  if (S.k === 'dress' || S.k === 'robe') { for (const d of [-1, 1]) g.E(d * 1.7, -0.3, 1.6, 0.9, '#3c2838', { lw: 0.8 }); g.S([[-3.2, -9.4], [3.2, -9.4], [w, -5], [w + 1.6, -0.6], [0, 0], [-w - 1.6, -0.6], [-w, -5]], S.m); g.L([[-2.4, -5], [-3.2, -1]], alpha(S.m[2], 0.7), 0.5); g.L([[2.4, -5], [3.2, -1]], alpha(S.m[2], 0.7), 0.5); } else { const p = [mixC(S.p, '#ffffff', 0.25), S.p, mixC(S.p, '#140818', 0.4)]; for (const d of [-1, 1]) { g.R(d * 2 - 1.6, -4.6, 3.2, 4, p, { rad: 0.7 }); g.E(d * 2.1 - (side ? 0.6 : 0), -0.4, 2, 1, '#3c2838', { lw: 0.8 }); } const y = S.k === 'coat' ? -2.6 : -3.8; g.S([[-3.4, -9.6], [3.4, -9.6], [w, -7], [w + 0.4, y], [0, y + 0.6], [-w - 0.4, y], [-w, -7]], S.m); if (S.jest) g.clip((q) => q.rect(0, -12, 9, 12), () => g.S([[-3.4, -9.6], [3.4, -9.6], [w, -7], [w + 0.4, y], [0, y + 0.6], [-w - 0.4, y], [-w, -7]], M.purple)); if (!up) { if (S.k === 'work') g.P([[-2.8, -6.6], [2.8, -6.6], [3, y], [-3, y]], p, { lw: 0.7 }); else { g.P([[-1.6, -9.4], [1.6, -9.4], [0, -5.6]], M.cloth, { lw: 0.6 }); g.L([[0, -5.6], [0, y]], alpha(S.m[2], 0.9), 0.4); } } if (S.arm) for (const d of [-1, 1]) g.E(d * 4.4, -8.2, 1.8, 1.4, M.silver, { lw: 0.7 }); }
  if (S.a && !up) g.S([[-2.4, -7.6], [2.4, -7.6], [3.4, -1.4], [0, -0.6], [-3.4, -1.4]], M.cloth, { lw: 0.7 });
  for (const d of [-1, 1]) { g.S([[d * 3.2, -9], [d * 5.2, -7.8], [d * 5.8, -4.6 - lift], [d * 4, -4.2 - lift], [d * 3.4, -6.6]], S.m, { lw: 0.9 }); g.E(d * 4.9, -4 - lift, 1.05, 1.05, sk, { lw: 0.8 }); }
  if (S.mk) g.S([[3.4, -5.6], [5, -5], [7.4, -5.8], [7, -3.6], [5.6, -3], [3.8, -3.6]].map(([a, q]) => [a, q - lift]), [S.mk, S.mk, mixC(S.mk, '#140818', 0.4)], { lw: 0.8 });
  x.translate(0, -15.6 + lift); x.scale(0.292, 0.292); g.lw0 = 2.1; const T = { ...P, turn: side ? -4.4 : 0 };
  if (P.gus) { if (up) { gusHead(g, 'norm', { t: 0, sm: 1, blink: true }); g.S([[-18, 4], [-19, -12], [-13, -25], [0, -28], [13, -25], [19, -12], [18, 4], [12, 17], [0, 21], [-12, 17]], P.skin); g.S([[-19, -4], [-12, 2], [0, 4], [12, 2], [19, -4], [18, 10], [11, 19], [0, 22], [-11, 19], [-18, 10]], P.hair); } else gusHead(g, 'norm', { t: side ? -1 : 0, sm: 1 }); men.set(key, c); return c; }
  g.clip((q) => q.rect(-60, -70, 120, 104), () => P.back?.(g, P.hair)); if (up) { face(g, { ...P, eye: { ...P.eye } }, 'norm', true, true); P.hairF?.(g, P.hair); const m = S.hood ? [mixC(S.hood, '#ffffff', 0.3), S.hood, mixC(S.hood, '#140818', 0.4)] : P.hair; g.S([[-19, 2], [-20.6, -14], [-13, -27], [0, -30], [13, -27], [20.6, -14], [19, 2], [13, 16], [0, 20], [-13, 16]], m); for (const a of [-9, 0, 9]) g.L([[a * 0.5, -24], [a, -4], [a * 0.9, 13]], alpha(m[2], 0.6), 1.2, { s: 1 }); } else { face(g, T, 'norm', false, true); x.save(); x.beginPath(); x.rect(-60, -70, 120, 106); x.clip(); if (side) x.translate(-1.6, 0); P.hairF?.(g, P.hair); if (!S.mk) P.top?.(g, P.hair); if (P.wet) wetCloth(g); x.restore(); }
  men.set(key, c); return c;
}
void LINE; void TAU;
