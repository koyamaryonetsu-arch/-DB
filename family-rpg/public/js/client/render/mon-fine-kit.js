// 魔物の こまかい 絵の どうぐ。絵は mon-fine-*.js、登録と よびだしは mon-fine.js
//   ざひょう … x = 0 が まんなか、y = 0 が 足もと（上が マイナス）。1マス = 4ドット
//   大きさ … 今の 絵の わく（size）と おなじ。u = 1ドットあたりの マス（2 → 今の 2倍の こまかさ res 8。大きい 魔物は 小さく して 重さを おさえる）
//   光は ひだりうえ。線は 主人公より すこし 太い（今の 魔物の 線の かんじ）
import { FineCanvas } from './hero-fine-canvas.js';
import { OUTLINE, hex } from './hero-raster.js';
import { cloth6, clothRamp, fineMat, tone, gem6, mixC, shape, at, curve, bez, arc, lock, knee, eye, dot, ink, wing, batWing, scales, fur, tufted, starPts, crest, tassel, Glow, wave, mix, clamp, INK, TAU } from './vehicle-fine-kit.js';

export { cloth6, clothRamp, fineMat, tone, gem6, mixC, shape, at, curve, bez, arc, lock, knee, eye, dot, ink, wing, batWing, scales, fur, tufted, starPts, crest, tassel, wave, mix, clamp, INK, TAU };

export class MonCanvas extends FineCanvas {
  constructor(W, H, foot) {
    super({ l: (W - 32) / 2, t: H - 42, b: 0 });
    this.W = W; this.H = H; this.foot = foot;
    this.move();
  }
  move(dx = 0, dy = 0) {
    this.ox = this.W / 2 + Math.round(dx * 4) / 4;
    this.oy = this.H - this.foot + Math.round(dy * 4) / 4;
  }
}
// 光・けむり・火（すきとおった 層）。ざひょうは MonCanvas と おなじ
export class MonGlow extends Glow {
  constructor(W, H, foot) { super([W, H]); this.X = W / 2; this.Y = H - foot; }
}

// 外の 線を 1ドット 太く する（かげの がわは 2ドット。小さく しても 形が はっきり 見える）
export function thicken(img) {
  const { w, h } = img, px = new Uint32Array(img.rgba.buffer), full = (v) => (v >>> 24) === 255;
  const ink32 = (() => { const c = hex(OUTLINE); return ((255 << 24) | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0; })();
  const add = [];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (full(px[i])) continue;
    if ((x && full(px[i - 1])) || (x < w - 1 && full(px[i + 1])) || (y && full(px[i - w])) || (y < h - 1 && full(px[i + w]))) add.push(i);
  }
  for (const i of add) px[i] = ink32;
  const soft = (ink32 & 0xffffff) | (150 << 24);
  for (const i of add) {
    const x = i % w;
    for (const j of [x ? i - 1 : i, x < w - 1 ? i + 1 : i, i >= w ? i - w : i, i < w * (h - 1) ? i + w : i]) if (!(px[j] >>> 24)) px[j] = soft >>> 0;
  }
  return img;
}

// 色ちがい（themes.js の tintCanvas と おなじ 計算。うらで かける ように キャンバスを つかわない）
export function tintPixels(d, tint) {
  const dh = (tint.hue || 0) / 360, ks = tint.sat ?? 1, kl = tint.light ?? 1, memo = new Map(), px = new Uint32Array(d.buffer, d.byteOffset, d.length / 4);
  for (let i = 0; i < px.length; i++) {
    const v = px[i];
    if (!(v >>> 24)) continue;
    const rgb = v & 0xffffff;
    let o = memo.get(rgb);
    if (o === undefined) {
      let [h, s, l] = toHsl((v & 255) / 255, ((v >> 8) & 255) / 255, ((v >> 16) & 255) / 255);
      if (l < 0.13) o = rgb;
      else {
        h = tint.hueTo !== undefined ? tint.hueTo / 360 : (h + dh + 1) % 1;
        s = Math.min(1, s * ks); l = Math.min(0.97, l * kl);
        const [r, g, b] = toRgb(h, s, l);
        o = r | (g << 8) | (b << 16);
      }
      memo.set(rgb, o);
    }
    px[i] = ((v & 0xff000000) | o) >>> 0;
  }
  return d;
}
function toHsl(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  return [(max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6, s, l];
}
function toRgb(h, s, l) {
  if (!s) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)];
}

// ───────────── ざいしつ ─────────────
const memo = new Map();
export const mat = (key, make) => { let v = memo.get(key); if (v === undefined) { v = make(); memo.set(key, v); } return v; };
// 6色を じかに きめる（かげ → ひかり）
export const M6 = (r, ln, th) => mat(r.join() + (ln || '') + (th || ''), () => fineMat({ r, ln: ln || mixC(r[0], '#140c26', 0.55), ...(th ? { th } : {}) }));
export const bone = M6(['#6a5462', '#a8947e', '#dacca8', '#f3ead0', '#fffbec', '#ffffff'], '#3a2c3c', [-0.44, -0.14, 0.18, 0.56, 0.9]);
export const claw = M6(['#6a5648', '#a08a6a', '#d6c49a', '#f4e8c4', '#fffbe8', '#ffffff'], '#3c2c30');
export const mouthIn = M6(['#2a0a1a', '#4a1226', '#701c34', '#94304a', '#b84a62', '#d86a80'], '#1e0814', [-0.3, 0.2, 0.6, 0.85, 0.97]);
export const tongue = M6(['#8a2a4a', '#b8445e', '#dc6478', '#f08a98', '#ffb4bc', '#ffe0e0'], '#5a1830');

// ───────────── よく つかう 形 ─────────────
// 左右 おなじ 形: 右半分（上 → 下）から
export const mirror = (half) => [...half, ...half.slice().reverse().filter(([x]) => Math.abs(x) > 0.01).map(([x, y]) => [-x, y])];
// とげ（ねもと p、むき a、ながさ L、太さ r）
export function spike(cv, p, a, L, r, m, o = {}) {
  cv.part({ ol: o.ol || 'line', cast: !!o.cast });
  const q = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], b = o.bend || 0;
  cv.lock(p, [mix(p[0], q[0], 0.55) - Math.sin(a) * b, mix(p[1], q[1], 0.55) + Math.cos(a) * b], q, r, o.tip ?? 0.16, m, { ease: o.ease ?? 1.15, bias: o.bias || 0, lw: 0.9 });
}
// きば（下むき dir 1 / 上むき -1）
export function fang(cv, x, y, w, h, dir = 1, m = claw) { cv.part({ ol: 'line', cast: false }); cv.poly([[x - w, y], [x + w, y], [x + w * 0.1, y + h * dir]], m, { n: [-0.3, -0.35] }); }
// 怒った／笑った まゆ
export function brow(cv, pts, r, m) { cv.part({ ol: 'none', cast: false }); const P = curve(pts, 5); cv.stroke(P, P.map((_, i) => r * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, i / (P.length - 1) + 0.12)))), m); }
export const blush = (cv, x, y, rx, ry, col = '#ff8a9a', a = 0.5) => cv.glaze(x, y, rx, ry, col, a);
// 当てられた 時の 目（＞ ＜）。d … 1: 右の 目
export function ouch(cv, x, y, r, d, col = INK, t = 3) { ink(cv, [[x + d * r, y - r * 0.8], [x - d * r * 0.8, y], [x + d * r, y + r * 0.8]], col, t); }
