// そうびの 札の 絵（1まい）: 武器・よろい・たて・かぶと・アクセサリー。人は かかない
//   着た 絵と おなじ 部品（hero-fine-*.js）を、札の 大きさに 引きのばして かく ので、着た ときと おなじ 物に 見える
//   paintGear(id, size) → { w, h, res, rgba } か null（そうびでは ない 品）。画面の うら（hero-worker.js）でも テスト（node）でも うごく
import { FineCanvas, fineMat, skin6 } from './hero-fine-canvas.js';
import { paintHero } from './hero.js';
import { weaponOf, weaponIcon, groupOf, shieldOf, drawShield, headOf, drawHeadgear } from './hero-gear.js';
import { baseItem } from './hero-outfit.js';
import { lookBaseId } from '../../shared/data/items.js';
import { armsOf, shieldPart } from './hero-fine-marks.js';
import { crystal } from './hero-fine-arms.js';
import { HEAD, readLook } from './hero-fine-gear-list.js';
import { gearHat } from './hero-fine-gear-hats.js';
import { drawAcc, drawForm } from './gear-icon-acc.js';

export const ICON = 168; // 札の 絵の ドット（72px の 札を 2〜3ばいの 画面で 見る 大きさ）
const BODY_SX = 1.2; // からだの よこ（hero.js と おなじ）
const LINE = [22, 14, 40]; // そとの りんかく（OUTLINE と おなじ）

// 正方形の キャンバス。base: 絵 ぜんたいの 引きのばし
class IconCanvas extends FineCanvas {
  constructor(size, base) {
    const u = size / 4;
    super({ l: (u - 32) / 2, t: u - 42, b: 0 });
    this.ox = this.oy = 0;
    this.base = base;
    this.trial = true; // きらめきの 点（歩く コマで 動く もの）は かかない
    this.icon = true;
    this.xf(null);
  }
  xf(sx = null, sy = sx, px = 16, py = 21) {
    const { s, x, y } = this.base;
    if (sx === null) { this.T = { ax: x, ay: y, sx: s, sy: s, r: s, top: null }; return; }
    this.T = { ax: x + px * (1 - sx) * s, ay: y + py * (1 - sy) * s, sx: sx * s, sy: sy * s, r: Math.sqrt(sx * sy) * s, top: null };
  }
  setOff() {}
}

// ───────────── それぞれの 絵 ─────────────
const NONE = { fine: null };
const TILT = { spear: -47, staff: -50, flag: -50, claw: -62, whip: 0, fan: -58, boomerang: -45, light: -48, axe: -52, bat: -46 };
function drawWeaponIcon(cv, id) {
  const W = weaponOf(id);
  cv.fine = armsOf(W);
  cv.xf(BODY_SX, 1);
  weaponIcon(cv, W, W.shape === 'dashin' ? -45 : TILT[groupOf(W)] ?? -45);
}
function drawShieldIcon(cv, id) {
  const S = shieldOf(id), f = shieldPart(S);
  cv.fine = f ? { shield: f } : NONE.fine;
  cv.xf(BODY_SX, 1);
  drawShield(cv, { dir: 'down', f: 0, side: false, back: false, facing: 0, X: (u) => 16 + u }, { s: 1, near: true, right: false, sh: [16, 18], el: [15.1, 20], wr: [15.1, 21], hand: [15.1, 22] }, S);
}
// めがねの レンズ（人が いない ので、色の ついた ガラスを 入れる）
function lens(cv, H, id) {
  const S = readLook(HEAD.get(baseItem(id).id) || ['glasses']), r = S.wide ? 2.5 : 1.95;
  if (S.dark) return;
  for (const u of [-2.95, 2.95]) { cv.part({ ol: 'none' }); cv.ell(H.X(u), H.y + 1.4, r, S.wide ? 1.6 : 1.9, crystal(S.g || '#e8f4ff'), { bulge: 0.55 }); }
}
const ODD = { spy_glasses: { type: 'shades' }, kappa_sara: { type: 'sara' } }; // 職業の 顔・頭の 一部に なる 品（hero-gear.js の FACE_HEADS）
function drawHeadIcon(cv, id) {
  if (ODD[id]) { cv.xf(1, 1); drawForm(cv, ODD[id]); return; }
  const O = { clothC: '#3f7fd0' }, HD = headOf(id, null, null, O), K = {};
  cv.fine = K;
  gearHat(cv, { eq: { head: id }, O }, K);
  cv.xf(1, 1);
  const H = { x: 16, y: 21, rx: 7.2, ry: 7.0, k: cv.k, facing: 1, facing0: 1, side: false, X: (u) => 16 + u };
  const P = { dir: 'down', f: 0, side: false, back: false, facing: 0, head: H, X: (u) => 16 + u };
  const kind = HEAD.get(baseItem(id).id)?.[0] || HD?.kind;
  if (HOLE.has(kind)) cv.ell(16, 19.4, 6.7, 2.4, lining(), { bulge: 0.4 });
  if (kind === 'glasses') lens(cv, H, id);
  if (K.hat) K.hat(H, 'front'); else if (HD) drawHeadgear(cv, P, H, HD, 'front');
}
let line = 0;
const lining = () => line || (line = fineMat({ r: ['#1c1622', '#2a2230', '#3a3040'], th: [0.1, 0.6], ln: '#120c18' }));
// 頭の 物の 口（下から のぞく うらがわ）
const HOLE = new Set(['cap', 'helm', 'bandana', 'cowl', 'wizard', 'hood', 'turban', 'helmet', 'winged']);
const MODEL = { body: 0, style: 'none', hcol: 'black', tone: 'light', face: 'normal', color: 0 };
function drawArmorIcon(cv, id) {
  const r = paintHero(MODEL, null, { armor: id }, 'down', 0, 8, null, null, { cv });
  // はだ（うで・手）は けして、服だけに する。首もとに 見える はだは 服の うらがわ（くらい 色）に
  const a = r.Lk.skin, b = skin6(r.Lk.skinR), { m, w, fix } = cv, x0 = cv.tx(16 - 3.4) * cv.k, x1 = cv.tx(16 + 3.4) * cv.k, y1 = cv.ty(27) * cv.k, dark = lining();
  for (let i = 0; i < m.length; i++) if (m[i] === a || m[i] === b) { const x = i % w, y = (i / w) | 0; if (x > x0 && x < x1 && y < y1) m[i] = dark; else { m[i] = -1; fix[i] = -1; } }
}
const drawAccIcon = (cv, id) => { cv.xf(1, 1); drawAcc(cv, id, baseItem(id).it); };
const DRAW = { acc: drawAccIcon, weapon: drawWeaponIcon, shield: drawShieldIcon, head: drawHeadIcon, armor: drawArmorIcon };

// ───────────── しあげ ─────────────
// 絵の 大きさを はかって、札 いっぱいに 引きのばす
function fit(draw, id, size, pad) {
  const u = size / 4, base = { s: 0.9, x: u / 2 - 16 * 0.9, y: u / 2 - 21 * 0.9 };
  for (let n = 0; ; n++) {
    const cv = new IconCanvas(size, base);
    draw(cv, id);
    const b = cv.bounds();
    if (!b) return null;
    const edge = b.x0 <= 1 || b.y0 <= 1 || b.x1 >= size - 2 || b.y1 >= size - 2;
    if (!edge || n > 2) return { b, base };
    const s = base.s * 0.7; base.x = u / 2 - 16 * s; base.y = u / 2 - 21 * s; base.s = s;
  }
}
export function paintGear(id0, size = ICON) {
  const id = id0 && lookBaseId(id0), it = baseItem(id)?.it, draw = it && DRAW[it.type];
  if (!draw) return null;
  const pad = 6, r = fit(draw, id, size, pad);
  if (!r) return null;
  const { b, base } = r, k = 4, w = (b.x1 - b.x0 + 1) / k, h = (b.y1 - b.y0 + 1) / k, room = (size - pad * 2) / k;
  let q = Math.min(room / w, room / h, 4.3 / base.s), cv;
  const cx = (b.x0 + b.x1 + 1) / 2 / k, cy = (b.y0 + b.y1 + 1) / 2 / k, u = size / k / 2;
  for (let n = 0; n < 3; n++, q *= 0.96) { // 大きくすると 少し はみ出す 絵は、もう少し 小さく
    cv = new IconCanvas(size, { s: base.s * q, x: u + (base.x - cx) * q, y: u + (base.y - cy) * q });
    draw(cv, id);
    const e = cv.bounds();
    if (e.x0 > 3 && e.y0 > 3 && e.x1 < size - 4 && e.y1 < size - 4) break;
  }
  const img = cv.finish({ outline: 2, cast: Math.min(1.6, 0.8 * base.s * q) });
  bold(img);
  return img;
}
// そとの りんかくを 1ドット 太く（小さい 札でも 形が わかる）
function bold({ w, h, rgba }) {
  const a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = rgba[i * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (a[i] === 255) continue;
    const m = Math.max(x ? a[i - 1] : 0, x < w - 1 ? a[i + 1] : 0, y ? a[i - w] : 0, y < h - 1 ? a[i + w] : 0);
    const v = a[i] ? 255 : m ? 150 : 0;
    if (!v) continue;
    rgba[i * 4] = LINE[0]; rgba[i * 4 + 1] = LINE[1]; rgba[i * 4 + 2] = LINE[2]; rgba[i * 4 + 3] = v;
  }
}
