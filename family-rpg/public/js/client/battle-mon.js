// 戦いの こまかい 魔物（第138回）: いまの コマを えらぶ・わくから はみ出す 絵を おく・しろい 影絵
import { IDLE, F } from './render/mon-fine.js';
import { whiteCopy } from './render/pixel.js';

const STEP = 150; // 立つ 1コマ（ミリ秒）
// c … 戦いの 敵（battle.js）。たおれる → 当てられた → こうげき → ねむり → 立つ（3秒に 1回 まばたき）
export function monFrameAt(c, time) {
  if (c.dead > 0 || c.alive === false) return F.down;
  if (c.flash > 0) return F.hurt;
  if (c.act) {
    const t = c.act.age / c.act.dur;
    if (c.act.kind === 'charge') return F.wind;
    if (t < 0.32) return F.wind;
    if (t < 0.64) return F.hit;
    if (t < 0.86) return F.back;
  }
  if ((c.status || []).includes('sleep')) return F.blink;
  const k = Math.floor(time / STEP) + (c.slot || 0) * 2, f = k % IDLE;
  return f === 3 && Math.floor(k / IDLE) % 4 === (c.slot || 0) % 4 ? F.blink : f;
}
// over … [よこ, うえ]（わくに たいする わりあい）。null なら そのまま
export function monPut(x, img, over, X, Y, W, H) {
  if (over) { X -= W * over[0]; Y -= H * over[1]; W *= 1 + over[0] * 2; H *= 1 + over[1]; }
  x.drawImage(img, X, Y, W, H);
}
// しろい 影絵。コマが 多いので、さいきんの 10まい だけ おぼえる
const whites = new Map(), ids = new WeakMap();
let n = 0;
export function monWhite(img, color) {
  if (!ids.has(img)) ids.set(img, ++n);
  const k = ids.get(img) + color;
  let c = whites.get(k);
  if (c) { whites.delete(k); whites.set(k, c); return c; }
  c = whiteCopy(img, color);
  whites.set(k, c);
  if (whites.size > 10) whites.delete(whites.keys().next().value);
  return c;
}
