// 横から見る 冒険（client/famact.js）の 人・魔物の 絵と、旗・乗る 床・つた・光の玉・きらめき
//   人と 魔物は 今 ある 絵を そのまま 使う（うらの はたらき手 hero-worker.js に、hero-cache.js の 列から たのむ）
import { sideFine, monBox } from './mon-fine.js';
import { heroCanvas, heroLookKey } from './hero.js';
import { equipKey } from './chars.js';

const TAU = Math.PI * 2;
export const HERO_K = 1.34; // 人の 絵の 大きさ（フィールドの 何ばい）
const LINE = '#241a2e';

export class SideArt {
  constructor(heroes) { this.H = heroes; this.m = new Map(); this.ask = new Set(); this.k = 80; }
  // k … 1マスが 何画素か
  size(k) { if (Math.abs(k - this.k) > this.k * 0.2) { for (const [key, c] of this.m) if (key[0] === 'm') { c.cv?.close?.(); this.m.delete(key); } } this.k = k; }
  put(key, job, first, made) {
    if (this.m.has(key)) return;
    if (this.ask.has(key)) { // 後まわしで たのんだ 物が 今 いる: 先の 列へ
      const i = first ? this.H.later.findIndex((j) => j.side === this && j.key === key) : -1;
      if (i >= 0) this.H.extra.push(this.H.later.splice(i, 1)[0]);
      return;
    }
    this.ask.add(key);
    const j = { ...job, side: this, key, done: (f) => { this.ask.delete(key); if (!f || this.gone) return; this.m.set(key, made(f)); } };
    if (first) this.H.extra.push(j); else this.H.later.push(j);
  }
  // 人の 1コマ（右むき。左は うらがえす）
  heroKey(o) { return (o.key ||= `h|${heroLookKey(o.look)}|${o.job}|${equipKey(o.eq, o.job)}`); }
  hero(o, act, i, first = true) {
    const base = this.heroKey(o), key = `${base}|${act}|${i}`, c = this.m.get(key);
    if (c) return c;
    this.put(key, { hero: { look: o.look, job: o.job, ek: equipKey(o.eq, o.job), dir: 'right', act, i, res: this.k * HERO_K > 72 ? 8 : 4 } }, first, (f) => {
      const cv = document.createElement('canvas'); cv.width = f.w; cv.height = f.h; cv.getContext('2d').putImageData(new ImageData(f.rgba, f.w, f.h), 0, 0);
      return { cv, w: f.w / f.res / 16, h: f.h / f.res / 16, ax: f.ax / 16, ay: f.ay / 16 };
    });
    for (const [a, b] of [[act, 0], ['run', 2], ['idle', 0]]) { const q = this.m.get(`${base}|${a}|${b}`); if (q) return q; }
    if (!o.rough) { const cv = heroCanvas(o.look, o.job, equipKey(o.eq, o.job), 'right', 0, 4); o.rough = { cv, w: cv.width / 64, h: cv.height / 64, ax: cv.width / 128, ay: cv.height / 64 - 3 / 16 }; }
    return o.rough;
  }
  warmHero(o) { for (const [a, n] of [['idle', 1], ['run', 8], ['swing', 6], ['idle', 8]]) for (let i = 0; i < n; i++) this.hero(o, a, i, a !== 'idle' || n === 1); }
  // 魔物の 1コマ。tall … 絵の 高さ（マス）
  mon(art, f, tall, first = true, tint = null) {
    const id = tint ? `${art}*${tint.hue ?? ''}${tint.hueTo ?? ''}` : art, key = `m|${id}|${f}`, c = this.m.get(key);
    if (c) return c;
    const A = sideFine(art), B = monBox(art), S = Math.min(B.res, (tall * this.k) / A.size[1]), W = Math.round((B.w / B.res) * S), H = Math.round((B.h / B.res) * S);
    this.put(key, { mon: { art, f, W, H, res: S, bmp: true, ...(tint ? { tint } : null) } }, first, (q) => {
      let cv = q.bmp;
      if (!cv) { cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; cv.getContext('2d').putImageData(new ImageData(q.rgba, q.w, q.h), 0, 0); }
      const z = tall / A.size[1] / S;
      return { cv, w: q.w * z, h: q.h * z, foot: (tall / A.size[1]) * 1.2 };
    });
    return f ? this.m.get(`m|${id}|0`) || null : null;
  }
  // 暗い 場面（★3）で 敵の ふちに 細く 入る 光: 絵の うしろに 重ねる 1まい（絵ごとに 1回だけ 作る）
  rim(c, col = '#ffc09a') {
    if (!c.rim) { const p = Math.max(1, Math.round(this.k * 0.045)), v = document.createElement('canvas'); v.width = c.cv.width + p * 2; v.height = c.cv.height + p * 2; const x = v.getContext('2d'); for (let i = 0; i < 8; i++) x.drawImage(c.cv, p + Math.round(Math.cos(i * 0.785) * p), p + Math.round(Math.sin(i * 0.785) * p)); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, v.width, v.height); const z = c.w / c.cv.width; c.rim = { ...c, cv: v, w: v.width * z, h: v.height * z, foot: c.foot + p * z, rim: null, white: null }; }
    return c.rim;
  }
  // まっ白な 影絵（当たった 時に 光る）
  white(c) {
    if (!c.white) { const v = document.createElement('canvas'); v.width = c.cv.width; v.height = c.cv.height; const x = v.getContext('2d'); x.drawImage(c.cv, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; x.fillRect(0, 0, v.width, v.height); c.white = v; }
    return c.white;
  }
  close() { this.gone = true; for (const l of [this.H.extra, this.H.later]) for (let i = l.length; i--;) if (l[i].side === this) l.splice(i, 1); for (const c of this.m.values()) c.cv.close?.(); this.m.clear(); }
}

// 絵を おく: (X, Y) … 足もと、flip … 左むき、rot・sx・sy … かたむき・のびちぢみ
export function putHero(x, c, X, Y, face, { rot = 0, sx = 1, sy = 1, a = 1 } = {}) {
  x.save(); x.translate(X, Y); if (a < 1) x.globalAlpha *= a;
  if (rot) { x.translate(0, -0.75); x.rotate(rot); x.translate(0, 0.75); }
  x.scale(face * HERO_K * sx, HERO_K * sy); x.drawImage(c.cv, -c.ax, -c.ay, c.w, c.h); x.restore();
}
export function putMon(x, c, X, Y, face, { rot = 0, sx = 1, sy = 1, a = 1, white = null, wa = 0.85 } = {}) {
  x.save(); x.translate(X, Y); if (a < 1) x.globalAlpha *= a;
  if (rot) { x.translate(0, -c.h / 2); x.rotate(rot); x.translate(0, c.h / 2); }
  x.scale(-face * sx, sy); x.drawImage(c.cv, -c.w / 2, -c.h + c.foot, c.w, c.h);
  if (white) { x.globalAlpha *= wa; x.drawImage(white, -c.w / 2, -c.h + c.foot, c.w, c.h); }
  x.restore();
}
// 絵が まだ できて いない 敵: 当たる 大きさ（w × h マス）の 形。影だけに しない
export function stub(x, X, Y, d, w, h, white) {
  const r = Math.min(w, h) * 0.45, e = Math.min(w, h) * 0.13;
  x.beginPath(); x.moveTo(X - w / 2, Y); x.lineTo(X - w / 2, Y - h + r); x.quadraticCurveTo(X - w / 2, Y - h, X - w / 2 + r, Y - h); x.lineTo(X + w / 2 - r, Y - h); x.quadraticCurveTo(X + w / 2, Y - h, X + w / 2, Y - h + r); x.lineTo(X + w / 2, Y); x.closePath();
  x.lineWidth = 0.16; x.strokeStyle = '#f2e8ff'; x.stroke(); x.fillStyle = white ? '#fff' : '#4a3b66'; x.fill(); x.lineWidth = 0.07; x.strokeStyle = LINE; x.stroke();
  x.fillStyle = '#ffe45c'; for (const q of [0.06, 0.32]) { x.beginPath(); x.ellipse(X + d * w * q, Y - h * 0.68, e * 0.7, e, 0, 0, TAU); x.fill(); }
}
export const save = { q: 0 }; // 軽く する 段（0 … ぜんぶ 出す。client/famact.js の pace が きめる）
export function shadow(x, X, Y, r) { if (save.q > 1) return; x.fillStyle = 'rgba(20,14,30,0.25)'; x.beginPath(); x.ellipse(X, Y, r, r * 0.22, 0, 0, TAU); x.fill(); }

// ───── ふる・とばす ─────
// 武器の 光の あと。u 0〜1、alt … 1ふりごとに 上から・下から
export function slash(x, arm, X, Y, face, u, alt, k = 1) { // k … 大きさ（続けて ふるほど 少し・締めは 大きく）
  if (u >= 1) return;
  x.save(); x.translate(X, Y - 0.8); x.scale(face * k, k); x.globalAlpha = Math.min(1, (1 - u) * 1.7);
  if (arm === 'sword') {
    const a0 = alt ? 1.15 : -1.75, a1 = alt ? -1.75 : 1.15, e = 1 - (1 - Math.min(1, u * 1.9)) ** 2, head = a0 + (a1 - a0) * e, tail = a0 + (a1 - a0) * Math.max(0, u * 1.35 - 0.3);
    crescent(x, 0.15, 0, 1.75, head, tail, k > 1.3 ? 1.05 : 0.75, '#fff8d8', k > 1.3 ? '#ffb03a' : '#7fe0ff');
  } else if (arm === 'spear') {
    const e = 1 - (1 - Math.min(1, u * 2.6)) ** 2, L = 0.6 + 2.3 * e;
    x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(0.1, -0.05 - 0.14 * (1 - u)); x.lineTo(L, 0.05); x.lineTo(0.1, 0.15 + 0.14 * (1 - u)); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(L - 0.9, -0.12); x.lineTo(L + 0.18, 0.05); x.lineTo(L - 0.9, 0.22); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 0.05; for (const o of [-0.35, 0.42]) { x.beginPath(); x.moveTo(L * 0.35, o); x.lineTo(L * 0.8, o * 0.7); x.stroke(); }
  } else {
    const e = Math.min(1, u * 2.4);
    x.lineCap = 'round';
    for (let i = -1; i <= 1; i++) { const s = alt ? -1 : 1, y0 = -0.62 * s + i * 0.05, y1 = 0.55 * s; for (const [w, c] of [[0.17, '#ff9d5c'], [0.08, '#fff6d6']]) { x.strokeStyle = c; x.lineWidth = w * (1 - u * 0.6); x.beginPath(); x.moveTo(0.55 + i * 0.27, y0); x.quadraticCurveTo(1.15 + i * 0.27, (y0 + y1) / 2 * e, 0.62 + i * 0.27 + 0.2 * e, y0 + (y1 - y0) * e); x.stroke(); } }
  }
  if (k > 1.3) { x.globalAlpha = Math.max(0, 1 - u * 1.6); star(x, 1.45, 0.1, 0.75 * (1 - u), u * 2, '#fff', 4, 0.16); } // 締めの 光
  x.restore();
}
function crescent(x, cx, cy, R, head, tail, wide, c0, c1) {
  for (const [r, w, c, a] of [[R, wide, c1, 0.55], [R - 0.05, wide * 0.55, c0, 1]]) {
    x.globalAlpha *= a; x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, tail, head, head < tail);
    for (let i = 0; i <= 10; i++) { const q = i / 10, an = head + (tail - head) * q, rr = r - w * Math.sin(Math.PI * Math.min(1, (1 - q) * 0.9 + 0.1)) * (0.35 + 0.65 * (1 - q)); x.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); }
    x.fill(); x.globalAlpha /= a;
  }
}
export function shotDraw(x, X, Y, d, t, k = 1) {
  x.save(); x.translate(X, Y); x.scale(d * k, k);
  for (const [r, c, a] of [[0.55, '#7fd8ff', 0.25], [0.36, '#a9ecff', 0.6], [0.22, '#ffffff', 1]]) { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); }
  x.globalAlpha = 0.5; x.fillStyle = '#a9ecff'; x.beginPath(); x.moveTo(0, -0.24); x.lineTo(-1.2, 0); x.lineTo(0, 0.24); x.fill();
  x.globalAlpha = 1; star(x, 0, 0, 0.32, t / 90, '#fff8c8'); x.restore();
}
export function star(x, X, Y, r, rot, c, n = 4, inn = 0.32) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, q = i % 2 ? r * inn : r; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.fill(); }
// 文字と ハートは、いちど かいた 絵を おぼえて おく（ふちどりの 文字を 毎コマ かくと 古い スマホで 重い）
const kept = new Map();
function keep(key, w, h, fn) {
  let c = kept.get(key);
  if (c) { kept.delete(key); kept.set(key, c); return c; } // さいきん 使った 物を 後ろへ
  c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); fn(c.getContext('2d'), c);
  kept.set(key, c); if (kept.size > 90) kept.delete(kept.keys().next().value);
  return c;
}
const pxOf = (x, h) => { const m = x.getTransform(), p = h * Math.hypot(m.a, m.b); return p < 48 ? Math.max(4, Math.ceil(p)) : Math.ceil(p / 8) * 8; };
export function heart(x, X, Y, r, on = 1, c = '#ff4f6d') {
  const q = pxOf(x, r), v = keep(`h${q}|${on ? c : 0}`, q * 4, q * 4, (g) => heartPath(g, q * 2, q * 2, q, on, c));
  x.drawImage(v, X - r * 2, Y - r * 2, r * 4, r * 4);
}
function heartPath(x, X, Y, r, on, c) {
  const p = (k) => { x.beginPath(); x.moveTo(X, Y + r * 0.9 * k); x.bezierCurveTo(X - r * 1.5 * k, Y - r * 0.1, X - r * 0.8 * k, Y - r * 1.15 * k, X, Y - r * 0.35 * k); x.bezierCurveTo(X + r * 0.8 * k, Y - r * 1.15 * k, X + r * 1.5 * k, Y - r * 0.1, X, Y + r * 0.9 * k); x.fill(); };
  x.fillStyle = LINE; p(1.28); x.fillStyle = on ? c : '#5a5468'; p(1);
  if (on) { x.fillStyle = 'rgba(255,255,255,0.75)'; x.beginPath(); x.ellipse(X - r * 0.45, Y - r * 0.4, r * 0.24, r * 0.16, -0.6, 0, TAU); x.fill(); }
}

// ───── 物 ─────
export function flagDraw(x, X, Y, on, t) {
  x.strokeStyle = LINE; x.lineCap = 'round'; x.lineWidth = 0.22; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - 3); x.stroke(); x.strokeStyle = '#d8b06a'; x.lineWidth = 0.12; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - 3); x.stroke();
  x.fillStyle = LINE; x.beginPath(); x.arc(X, Y - 3.05, 0.17, 0, TAU); x.fill(); x.fillStyle = '#ffd95a'; x.beginPath(); x.arc(X, Y - 3.05, 0.11, 0, TAU); x.fill();
  const top = on ? Y - 2.9 : Y - 1.5, w = 1.45, h = 0.95, wv = (i) => Math.sin(t / 170 + i * 1.6) * 0.1 * i;
  x.beginPath(); x.moveTo(X + 0.06, top); for (let i = 1; i <= 4; i++) x.lineTo(X + 0.06 + (w * i) / 4, top + wv(i / 2)); x.lineTo(X + 0.06 + w * 0.78, top + h / 2 + wv(1.6)); for (let i = 4; i >= 0; i--) x.lineTo(X + 0.06 + (w * i) / 4, top + h + wv(i / 2));
  x.closePath(); x.strokeStyle = LINE; x.lineWidth = 0.12; x.stroke(); x.fillStyle = on ? '#ff5d6c' : '#a9a6b4'; x.fill(); star(x, X + 0.62, top + h / 2 + wv(0.7), 0.3, -Math.PI / 2, on ? '#ffe37a' : '#d6d4dc', 5, 0.45);
}
export function liftDraw(x, l, y, n, t, theme) {
  const w = l.x1 - l.x0, X = l.x0;
  // 上への 道（つるの なわ）
  x.strokeStyle = theme === 'fort' ? '#5a5675' : '#5e4a2f'; x.lineWidth = 0.09; for (const q of [0.35, w - 0.35]) { x.beginPath(); x.moveTo(X + q, l.top - 2.4); x.lineTo(X + q, y); x.stroke(); }
  x.fillStyle = LINE; x.beginPath(); x.roundRect?.(X + 0.02, y - 0.05, w - 0.04, 0.5, 0.18); x.fill(); x.fillStyle = '#c58a4e'; x.fillRect(X + 0.1, y + 0.02, w - 0.2, 0.34); x.fillStyle = '#efc07c'; x.fillRect(X + 0.1, y + 0.02, w - 0.2, 0.11);
  // 2人の 足あと（乗ると 光る）
  for (let i = 0; i < 2; i++) { const on = n > i, X1 = X + w * (0.32 + i * 0.36); x.fillStyle = on ? '#fff3a0' : '#8a5a30'; x.beginPath(); x.ellipse(X1 - 0.12, y + 0.2, 0.09, 0.13, 0, 0, TAU); x.ellipse(X1 + 0.12, y + 0.2, 0.09, 0.13, 0, 0, TAU); x.fill(); }
  if (n < 2) {
    const by = y - 2.75 + Math.sin(t / 260) * 0.12, X1 = X + w / 2; // ふきだし: 2人で 乗る
    x.globalAlpha = 0.94; x.fillStyle = LINE; x.beginPath(); x.roundRect?.(X1 - 1.22, by - 0.62, 2.44, 1.24, 0.35); x.moveTo(X1 - 0.25, by + 0.55); x.lineTo(X1, by + 0.95); x.lineTo(X1 + 0.25, by + 0.55); x.fill(); x.fillStyle = '#fffdf2'; x.beginPath(); x.roundRect?.(X1 - 1.13, by - 0.53, 2.26, 1.06, 0.28); x.moveTo(X1 - 0.17, by + 0.5); x.lineTo(X1, by + 0.8); x.lineTo(X1 + 0.17, by + 0.5); x.fill(); x.globalAlpha = 1;
    for (let i = 0; i < 2; i++) person(x, X1 - 0.68 + i * 0.52, by + 0.36, i < n ? '#ff8a3c' : '#7d86a3');
    x.fillStyle = '#35a853'; const a = X1 + 0.72, b = by + Math.sin(t / 160) * 0.08; x.beginPath(); x.moveTo(a, b - 0.4); x.lineTo(a + 0.3, b); x.lineTo(a + 0.11, b); x.lineTo(a + 0.11, b + 0.34); x.lineTo(a - 0.11, b + 0.34); x.lineTo(a - 0.11, b); x.lineTo(a - 0.3, b); x.fill();
  }
}
export function person(x, X, Y, c) { x.fillStyle = c; x.beginPath(); x.arc(X, Y - 0.6, 0.16, 0, TAU); x.fill(); x.beginPath(); x.roundRect?.(X - 0.18, Y - 0.42, 0.36, 0.44, 0.13); x.fill(); }
export function vineDraw(x, v, p, t) {
  // のびる つた（p 0〜1）。のびきると 段に なる。わきの 絵: 肩に 乗る
  const X = (v.x0 + v.x1) / 2, H = (v.base - v.y + 0.1) * p;
  x.lineCap = 'round';
  if (p > 0.02) for (const s of [-1, 1]) { for (const [w, c] of [[0.3, LINE], [0.19, '#4fae4a']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X + s * 0.25, v.base); for (let i = 1; i <= 6; i++) x.lineTo(X + s * (0.25 + (i / 6) * p * 0.5) + Math.sin(i * 1.7 + s) * 0.12, v.base - (H * i) / 6); x.stroke(); } }
  if (p > 0.05) { const w = 1.5 * p; x.fillStyle = LINE; leaf(x, X, v.base - H, w + 0.09, 0.36); x.fillStyle = '#54b848'; leaf(x, X, v.base - H, w, 0.28); x.fillStyle = '#8fdf60'; leaf(x, X, v.base - H - 0.04, w * 0.9, 0.12); }
  if (p < 1) {
    const by = v.y - 0.75 + Math.sin(t / 260) * 0.12, a = v.x0 - 1.3;
    x.globalAlpha = 0.94; x.fillStyle = LINE; x.beginPath(); x.roundRect?.(a - 0.95, by - 0.85, 1.9, 1.75, 0.35); x.fill(); x.fillStyle = '#fffdf2'; x.beginPath(); x.roundRect?.(a - 0.86, by - 0.76, 1.72, 1.57, 0.28); x.fill(); x.globalAlpha = 1;
    person(x, a - 0.2, by + 0.7, '#4f86d8'); person(x, a - 0.2, by + 0.02 - Math.abs(Math.sin(t / 240)) * 0.12, '#ff8a3c');
    x.strokeStyle = '#35a853'; x.lineWidth = 0.11; x.beginPath(); x.moveTo(a + 0.15, by - 0.2); x.quadraticCurveTo(a + 0.45, by - 0.65, a + 0.62, by - 0.2); x.stroke(); x.fillStyle = '#35a853'; x.beginPath(); x.moveTo(a + 0.44, by - 0.24); x.lineTo(a + 0.8, by - 0.24); x.lineTo(a + 0.62, by + 0.06); x.fill();
  }
  // 上の ふむ 所
  x.fillStyle = LINE; x.beginPath(); x.roundRect?.(v.bx - 0.62, v.by - 0.3 + (p >= 1 ? 0.14 : 0), 1.24, 0.34, 0.1); x.fill(); x.fillStyle = p >= 1 ? '#8c7f55' : '#ffcf45'; x.beginPath(); x.roundRect?.(v.bx - 0.53, v.by - 0.22 + (p >= 1 ? 0.14 : 0), 1.06, 0.2, 0.08); x.fill();
}
function leaf(x, X, Y, w, h) { x.beginPath(); x.moveTo(X - w, Y); x.quadraticCurveTo(X - w * 0.5, Y - h, X, Y - h * 0.15); x.quadraticCurveTo(X + w * 0.5, Y - h, X + w, Y); x.quadraticCurveTo(X, Y + h * 1.5, X - w, Y); x.fill(); }
export function doorDraw(x, X, Y, t) {
  x.fillStyle = LINE; x.beginPath(); x.moveTo(X - 1.5, Y); x.lineTo(X - 1.5, Y - 2.2); x.arc(X, Y - 2.2, 1.5, Math.PI, 0); x.lineTo(X + 1.5, Y); x.fill(); x.fillStyle = '#8f8aa5'; x.beginPath(); x.moveTo(X - 1.4, Y); x.lineTo(X - 1.4, Y - 2.2); x.arc(X, Y - 2.2, 1.4, Math.PI, 0); x.lineTo(X + 1.4, Y); x.fill();
  const g = x.createRadialGradient(X, Y - 1.5, 0.1, X, Y - 1.5, 2); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd36b'); g.addColorStop(1, '#a8456b'); x.fillStyle = g; x.beginPath(); x.moveTo(X - 1.02, Y); x.lineTo(X - 1.02, Y - 2.2); x.arc(X, Y - 2.2, 1.02, Math.PI, 0); x.lineTo(X + 1.02, Y); x.fill();
  x.strokeStyle = LINE; x.lineWidth = 0.05; for (let i = 0; i < 7; i++) { const a = Math.PI + (i * Math.PI) / 6; x.beginPath(); x.moveTo(X + Math.cos(a) * 1.02, Y - 2.2 + Math.sin(a) * 1.02); x.lineTo(X + Math.cos(a) * 1.4, Y - 2.2 + Math.sin(a) * 1.4); x.stroke(); }
  const q = Math.sin(t / 220) * 0.18; x.fillStyle = LINE; arrow(x, X + q, Y - 4.55, 1.16); x.fillStyle = '#ffe14d'; arrow(x, X + q, Y - 4.55, 1);
}
function arrow(x, X, Y, k) { x.beginPath(); for (const [a, b] of [[-0.6, -0.2], [0.05, -0.2], [0.05, -0.5], [0.7, 0], [0.05, 0.5], [0.05, 0.2], [-0.6, 0.2]]) x.lineTo(X + a * k, Y + b * k); x.fill(); }
export function signDraw(x, X, Y) { x.fillStyle = LINE; x.fillRect(X - 0.14, Y - 1.3, 0.28, 1.3); x.fillRect(X - 0.85, Y - 1.75, 1.7, 0.98); x.fillStyle = '#a06a3e'; x.fillRect(X - 0.07, Y - 1.3, 0.14, 1.3); x.fillStyle = '#d9a566'; x.fillRect(X - 0.77, Y - 1.67, 1.54, 0.82); x.fillStyle = '#fff6da'; arrow(x, X, Y - 1.26, 0.8); }
// たおれた 人の 光の玉。k … もどる まで（0〜1）
export function orbDraw(x, X, Y, k, t, c = null) {
  const y = Y - 0.8 + Math.sin(t / 300) * 0.14, g = x.createRadialGradient(X, y, 0.1, X, y, 1.5);
  g.addColorStop(0, 'rgba(255,250,200,0.95)'); g.addColorStop(0.45, 'rgba(255,214,100,0.45)'); g.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, y, 1.5, 0, TAU); x.fill();
  if (c) { x.save(); x.beginPath(); x.arc(X, y, 0.72, 0, TAU); x.clip(); x.globalAlpha = 0.85; x.drawImage(c.cv, X - c.ax * 0.95, y + 0.62 - c.ay * 0.95, c.w * 0.95, c.h * 0.95); x.restore(); }
  x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 0.07; x.beginPath(); x.arc(X, y, 0.75, 0, TAU); x.stroke(); x.strokeStyle = '#ffb52e'; x.lineWidth = 0.13; x.beginPath(); x.arc(X, y, 0.86, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, k)); x.stroke();
  for (let i = 0; i < 3; i++) { const a = t / 420 + i * 2.1; star(x, X + Math.cos(a) * 1.1, y + Math.sin(a) * 0.9, 0.16, a, '#fffbe0'); }
}

// ───── きらめき・はじける 絵 ─────
export class Sparks {
  constructor() { this.l = []; }
  add(o) { if (save.q && o.k !== 'text' && o.k !== 'flash' && o.k !== 'ring' && (this.n = (this.n || 0) + 1) % (save.q + 1)) return; if (this.l.length > 130 >> save.q) this.l.shift(); this.l.push({ t: 0, vx: 0, vy: 0, g: 0, r: 0.2, life: 400, c: '#fff', rot: 0, vr: 0, ...o }); }
  // 当たった
  hit(X, Y, d, big = 1) {
    this.add({ k: 'flash', x: X, y: Y, r: 0.95 * big, life: 130 }); this.add({ k: 'ring', x: X, y: Y, r: 0.9 * big, life: 220, c: '#fff3b0' });
    for (let i = 0; i < 7 * big; i++) { const a = (Math.random() - 0.5) * 2.4 + (d > 0 ? 0 : Math.PI), v = 5 + Math.random() * 8; this.add({ k: 'star', x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 16, r: 0.13 + Math.random() * 0.17, life: 280 + Math.random() * 220, c: ['#fff', '#ffe45c', '#ffae3d'][i % 3], vr: 9 }); }
  }
  // はじけた
  pop(X, Y, c = ['#ffd95a', '#ff9f43', '#ffffff'], n = 14, soft = false) {
    if (!soft) this.add({ k: 'flash', x: X, y: Y, r: 1.5, life: 170 }); this.add({ k: 'ring', x: X, y: Y, r: 1.8, life: 340, c: '#ffffff' });
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + Math.random() * 0.4, v = 4 + Math.random() * 6; this.add({ k: i % 3 ? 'star' : 'puff', x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, g: i % 3 ? 14 : 0, r: (i % 3 ? 0.18 : 0.1) + Math.random() * (i % 3 ? 0.22 : 0.12), a: i % 3 ? 1 : 0.8, life: 420 + Math.random() * 300, c: c[i % c.length], vr: 7 }); }
  }
  dust(X, Y, d = 0, n = 3) { for (let i = 0; i < n; i++) this.add({ k: 'puff', x: X + (Math.random() - 0.5) * 0.5, y: Y - 0.1, vx: (Math.random() - 0.5) * 2 - d * 2, vy: -0.6 - Math.random(), r: 0.13 + Math.random() * 0.12, life: 280 + Math.random() * 160, c: '#fff8e6', a: 0.7 }); }
  text(X, Y, s, c = '#fff3a0') { this.add({ k: 'text', x: X, y: Y, vy: -1.6, s, c, life: 950, r: 0.7 }); }
  draw(x, dt) {
    const s = dt / 1000;
    for (let i = this.l.length; i--;) {
      const p = this.l[i]; p.t += dt;
      if (p.t >= p.life) { this.l.splice(i, 1); continue; }
      p.vy += p.g * s; p.x += p.vx * s; p.y += p.vy * s; p.rot += p.vr * s;
      const u = p.t / p.life; x.globalAlpha = (p.a || 1) * Math.min(1, (1 - u) * 2.2);
      if (p.k === 'star') star(x, p.x, p.y, p.r * (1 - u * 0.5), p.rot, p.c);
      else if (p.k === 'puff') { x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r * (0.7 + u * 1.5), 0, TAU); x.fill(); } else if (p.k === 'ring') { x.strokeStyle = p.c; x.lineWidth = 0.17 * (1 - u); x.beginPath(); x.arc(p.x, p.y, p.r * (0.35 + 0.75 * Math.sqrt(u)), 0, TAU); x.stroke(); } else if (p.k === 'flash') { star(x, p.x, p.y, p.r * (0.7 + u * 0.5), 0.4, '#ffffff', 6, 0.42); star(x, p.x, p.y, p.r * 0.62, 0.9, '#fff2a0', 6, 0.45); } else if (p.k === 'text') words(x, p.s, p.x, p.y, p.r * (u < 0.15 ? 0.6 + u * 2.7 : 1), p.c);
    }
    x.globalAlpha = 1;
  }
}
export function words(x, s, X, Y, h, c = '#fff', align = 'center') {
  const q = pxOf(x, h), f = `bold ${q}px ${words.font || 'sans-serif'}`, key = `w${q}|${c}|${s}`;
  let v = kept.get(key);
  if (!v) { x.save(); x.font = f; const w = x.measureText(s).width; x.restore(); v = keep(key, w + q * 0.6, q * 1.7, (g, cv) => { g.font = f; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = LINE; g.lineWidth = q / 4; g.strokeText(s, q * 0.3, cv.height / 2); g.fillStyle = c; g.fillText(s, q * 0.3, cv.height / 2); }); } else keep(key);
  const z = h / q, w = v.width * z, H = v.height * z;
  x.drawImage(v, align === 'left' ? X - h * 0.3 : align === 'right' ? X - w + h * 0.3 : X - w / 2, Y - H / 2, w, H);
}

// ───── ボスの わざ ─────
// 青い しるし（たて）… 防御で 防げる ／ 赤い しるし … よけるしか ない
const GUARD_C = ['#2f8cff', '#bfe6ff'], DODGE_C = ['#ff3b30', '#ffd34d'];
export function bossMarks(x, o, t) { // 床の しるし（体の 下に かく）
  if (o.zone) { const Z = o.zone, w = Z.x1 - Z.x0; x.globalAlpha = 0.18 + 0.24 * Z.k * (0.6 + 0.4 * Math.sin(t / 70)); x.fillStyle = '#ff3b30'; x.fillRect(Z.x0, Z.y0, w, Z.y1 - Z.y0); x.globalAlpha = 0.9; x.strokeStyle = '#ffd34d'; x.lineWidth = 0.08; x.setLineDash([0.35, 0.25]); x.lineDashOffset = -t / 200; x.strokeRect(Z.x0, Z.y0, w, Z.y1 - Z.y0); x.setLineDash([]); x.save(); x.beginPath(); x.rect(Z.x0, Z.y0, w, Z.y1 - Z.y0); x.clip(); x.globalAlpha = 0.3 + 0.25 * Z.k; x.lineWidth = 0.14; x.beginPath(); for (let X = Z.x0 - 3; X < Z.x1 + 1; X += 0.9) { x.moveTo(X, Z.y1); x.lineTo(X + (Z.y1 - Z.y0), Z.y0); } x.stroke(); x.restore(); x.globalAlpha = 1; }
  if (o.land) mark(x, o.land.x, o.y0 ?? o.y, 1.7, o.land.k, t, DODGE_C);
  if (o.tail && o.tail.i < 0) { const w = o.tail.len * (0.4 + 0.6 * o.tail.k), y = o.y0 ?? o.y; x.globalAlpha = 0.16 + 0.24 * o.tail.k; x.fillStyle = GUARD_C[0]; x.fillRect(o.x - w, y - o.tail.h, w * 2, o.tail.h); x.globalAlpha = 0.9; x.strokeStyle = GUARD_C[1]; x.lineWidth = 0.08; x.beginPath(); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const X = o.x + d * w * (((t / 700 + i / 3) % 1)); x.moveTo(X - d * 0.25, y - o.tail.h * 0.8); x.lineTo(X, y - o.tail.h * 0.5); x.lineTo(X - d * 0.25, y - o.tail.h * 0.2); } x.stroke(); x.globalAlpha = 1; }
  for (const b of o.balls) if (!b.burst) mark(x, b.to, o.y0 ?? o.y, 0.95, b.f, t, GUARD_C);
  for (const r of o.rocks) if (r.q < 1) mark(x, r.x, o.y, 0.85, r.k, t, DODGE_C);
}
// 床の 輪: 赤（よける）は ふちが ギザギザ・下に「！」、青（防げる）は 丸い 二重の 輪・下に たて。色が 見分けにくくても 形で 分かる
const mark = (x, X, Y, r, k, t, C) => floorMark(x, X, Y, r, 0.24, k, t, C === GUARD_C);
export function floorMark(x, X, Y, r, ry, k, t, ok) {
  const C = ok ? GUARD_C : DODGE_C, z = 1.6 - 0.6 * k + Math.sin(t / 60) * 0.02, y = Y - 0.05;
  x.globalAlpha = 0.35 + 0.4 * k; x.fillStyle = C[0]; x.beginPath(); x.ellipse(X, y, r, ry, 0, 0, TAU); x.fill(); x.globalAlpha = 0.95; x.strokeStyle = C[1]; x.lineWidth = 0.09; x.beginPath();
  if (ok) { x.ellipse(X, y, r * z, ry * 1.4 * z, 0, 0, TAU); x.stroke(); x.beginPath(); x.ellipse(X, y, r * 0.72, ry * 0.7, 0, 0, TAU); x.lineWidth = 0.06; } else { const n = Math.max(9, Math.round(r * 9)); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * TAU, q = i % 2 ? 1.02 : 1.3; x.lineTo(X + Math.cos(a) * r * (z + q - 1), y + Math.sin(a) * ry * z * (i % 2 ? 1 : 1.9)); } }
  x.stroke(); x.globalAlpha = 1; markIcon(x, X, Y + 0.62, ok, 0.62);
}
const markIcon = (x, X, Y, ok, s) => { x.save(); x.translate(X, Y); x.scale(s, s); for (const [w, c] of [[0.26, LINE], [0, ok ? '#fff' : DODGE_C[1]]]) { x.fillStyle = x.strokeStyle = c; x.lineWidth = w; glyph(x, ok, w); } x.restore(); };
// ボスが 画面の 外（か ボタンの 下）なら、はしに よせて 向きの 矢印を つける。l・r … 見える はし
export function edgeSign(x, X, Y, ok, k, t, [l, r]) { const X1 = Math.max(l + 1, Math.min(r - 1, X)), d = X < l + 0.3 ? -1 : X > r - 0.3 ? 1 : 0; bossSign(x, d ? X1 - d * 0.75 : X1, Y, ok, k, t); if (d) { x.fillStyle = LINE; tri(x, X1 + d * 0.2, Y, d, 0.6); x.fillStyle = ok ? GUARD_C[1] : DODGE_C[1]; tri(x, X1 + d * 0.24, Y, d, 0.4); } }
const tri = (x, X, Y, d, s) => { x.beginPath(); x.moveTo(X, Y - s); x.lineTo(X + d * s, Y); x.lineTo(X, Y + s); x.fill(); };
function glyph(x, ok, w = 0) { const go = () => { if (w) x.stroke(); x.fill(); }; x.beginPath();
  if (ok) { x.moveTo(0, -0.44); x.quadraticCurveTo(0.2, -0.3, 0.38, -0.3); x.quadraticCurveTo(0.4, 0.22, 0, 0.46); x.quadraticCurveTo(-0.4, 0.22, -0.38, -0.3); x.quadraticCurveTo(-0.2, -0.3, 0, -0.44); go(); return; }
  x.moveTo(-0.13, -0.44); x.lineTo(0.13, -0.44); x.lineTo(0.07, 0.14); x.lineTo(-0.07, 0.14); x.closePath(); go(); x.beginPath(); x.arc(0, 0.33, 0.1, 0, TAU); go();
}
// かまえて いる ボスの 頭の 上: 青い たて か 赤い「！」
export function bossSign(x, X, Y, ok, k, t) {
  const z = Math.min(1, k * 5) * (1 + Math.sin(t / 70) * 0.06); x.save(); x.translate(X, Y); x.scale(z, z); x.fillStyle = LINE; x.beginPath(); x.arc(0, 0, 0.78, 0, TAU); x.fill(); x.fillStyle = ok ? GUARD_C[0] : DODGE_C[0]; x.beginPath(); x.arc(0, 0, 0.66, 0, TAU); x.fill(); x.fillStyle = '#fff';
  glyph(x, ok); x.restore();
}
const FIRE = [[1.4, 'rgba(255,80,30,0.3)'], [1.04, '#ff5a26'], [0.74, '#ffa336'], [0.42, '#fff0a8']];
// 火の かたまり（いくつでも。外がわの 色から じゅんに かくので、つながって 見える）
export function fire(x, l, t) { for (const [k, c] of FIRE) { x.fillStyle = c; for (const [X, Y, r, o = 0] of l) { x.beginPath(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, q = r * k * (1 + 0.12 * Math.sin((t + o) / 45 + (i % 14) * 2.3)); x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.fill(); } } }
export const fireBall = (x, X, Y, r, t) => fire(x, [[X, Y, r]], t);
export function bossShots(x, o, t, floor) {
  for (const b of o.balls) if (b.burst) { x.globalAlpha = 1 - b.burst; fireBall(x, b.to, floor - 0.5, 0.7 + b.burst * 0.8, t); x.globalAlpha = 1; } else { x.strokeStyle = GUARD_C[0]; x.lineWidth = 0.2; x.beginPath(); x.arc(b.x, b.y, 0.72, 0, TAU); x.stroke(); x.strokeStyle = GUARD_C[1]; x.lineWidth = 0.08; x.stroke(); fireBall(x, b.x, b.y, 0.42, t + b.i * 99); }
  for (const w of o.waves) { x.save(); x.translate(w.x, floor); x.scale(w.d, 1); for (const [k, c] of [[1.25, LINE], [1.1, '#2f8cff'], [0.75, '#c9ecff']]) { x.fillStyle = c; x.beginPath(); x.moveTo(-0.75 * k, 0); x.quadraticCurveTo(-0.1, -0.35 * k, 0.12, -0.95 * k); x.quadraticCurveTo(0.6 * k, -0.6 * k, 0.5 * k, 0); x.fill(); } x.restore(); }
  for (const r of o.rocks) if (r.q > 0) { if (r.q < 1.02) { x.fillStyle = LINE; blobRock(x, r.x, r.y - 0.62, 0.78); x.fillStyle = '#9b91a8'; blobRock(x, r.x, r.y - 0.62, 0.68); x.fillStyle = '#c7bed0'; blobRock(x, r.x - 0.12, r.y - 0.78, 0.36); } }
  if (o.tail?.i >= 0) { const T = o.tail, a = 1 - T.u * 0.35; for (const w of [-1, 1]) { const X = o.x + w * (1.2 + (T.len - 1.2) * T.u); x.save(); x.translate(X, floor); x.scale(w, 1); for (const [k, c] of [[1.12, LINE], [1, '#2f8cff'], [0.62, '#c9ecff']]) { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.moveTo(-2.2 * k, 0); x.quadraticCurveTo(-0.6, -0.5 * k, 0.1, -1.75 * k); x.quadraticCurveTo(1.15 * k, -0.95 * k, 0.55 * k, 0); x.fill(); } x.restore(); } x.globalAlpha = 1; }
  if (o.zone?.on) { const Z = o.zone, d = Z.x0 < o.x ? -1 : 1, X0 = d > 0 ? Z.x0 : Z.x1, L = (Z.x1 - Z.x0) * Math.min(1, Z.on * 5), my = floor - 1.05; const l = []; for (let i = 0; i < 24; i++) { const q = ((i / 24 + t / 420) % 1), n = o.mouth ? Math.max(0, 1 - (q * (Z.x1 - Z.x0)) / 3.2) : 0, r = (0.42 + q * 0.7) * (1 - n * 0.35); if (q * (Z.x1 - Z.x0) <= L) l.push([X0 + d * q * (Z.x1 - Z.x0), my + n * 0.78 - (o.mouth ? 0 : 2.3 * (1 - q) ** 7) + Math.sin(i * 5 + t / 90) * 0.25 * (1 - n), r, i * 77]); } if (o.mouth) for (let i = 0; i < 6; i++) { const q = (i / 6 + t / 300) % 1, e = q * q; l.push([o.x + d * (o.mouth[0] + q * 2), floor - o.mouth[1] + (o.mouth[1] - 1.1) * e, 0.26 + q * 0.42, i * 91]); } fire(x, l, t); }
}
function blobRock(x, X, Y, r) { x.beginPath(); [1, 0.86, 1.02, 0.9, 1, 0.84, 0.98].forEach((q, i) => { const a = (i / 7) * TAU; x.lineTo(X + Math.cos(a) * r * q, Y + Math.sin(a) * r * q); }); x.fill(); }
