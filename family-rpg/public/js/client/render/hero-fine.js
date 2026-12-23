// こまかい 部品の 登録（res 8 の とき、hero.js の paintHero が ここを みる）
//   fineKit(…) は、その 人の みため・そうびで つかえる こまかい 部品だけを かえす。ない ものは 今の 部品（hero-*.js）で かく
//   部品を ふやす ときは: hero-fine-*.js に 絵を かいて、下の fineKit で「どんな ときに つかうか」を きめる
import { FineCanvas, FINE_RES, skin6, skinRamp, hairMat } from './hero-fine-canvas.js';
import * as body from './hero-fine-body.js';
import { drawFineFace, fineGlasses, EXPRESSIONS } from './hero-fine-face.js';
import { drawFineHair, hasFineHair, tieMat } from './hero-fine-hair.js';
import './hero-fine-hair-job.js'; // 職業 せんようの 髪を たす
import * as cloth from './hero-fine-cloth.js';
import { regalKit, regalBody, regalOn } from './hero-fine-regal.js';
import { fineWeapon } from './hero-fine-arsenal.js';
import { fineSword, hasFineSword } from './hero-fine-gear.js';
import { fineShieldOf } from './hero-fine-shields.js';

import { wearKit, hatExtra } from './hero-fine-wear.js';
import { hasFineProp, fineProp, hasFineMarks, fineMarks, cardFace } from './hero-fine-wear-props.js';
import { drawFineHat, hasFineHat } from './hero-fine-wear-hats.js';
import { gearKit } from './hero-fine-gear-armor.js'; // 職業の 服いがいの よろい・服
import { gearHat, hatHides } from './hero-fine-gear-hats.js'; // そうびの かぶと・ぼうし

export { FineCanvas, FINE_RES, EXPRESSIONS };

// 今の 顔の ままに する 職業の からだ（hero-*.js の B）。目・口の かわりに 自分の 絵を かく もの
const OLD_FACE = (B) => !!B?.hana;

// a: { Lk, B, O, HD, fem, hairStyle, hairM, hairO, faceO, W, SH, expr, mo }
export function fineKit(cv, a) {
  const own = regalBody(a);
  if (a.job === 'kappa' && a.hairStyle === 'bob') a.hairStyle = 'short'; // お皿の まわりに 短い 髪だけ（顔・こうらが 見える）
  hatHides(a); // そうびの かぶり物に あわせて 髪を つぶす・つぶさない
  const { Lk, B, O, HD, fem, faceO, W, SH } = a;
  const base = { fem, skin: skin6(Lk.skinR) };
  const K = {};
  if (own) K.body = own;
  // ── からだ（全員） ──
  K.headFront = (P, H) => body.headFront(cv, H, base);
  K.headBack = (P, H) => body.headBack(cv, H, base);
  K.headSide = (P, H) => body.headSide(cv, H, base);
  K.neck = (P) => body.neck(cv, P, base);
  if (!O.fingerless) K.hand = (A, P, grip) => body.hand(cv, A, P, base, grip, O.glove || base.skin, 1 + ((O.armW || 1) - 1) * 0.4);
  // ── かお ──
  if (!OLD_FACE(B)) {
    const f = { face: faceO.face, fem, iris: faceO.iris, skin: skinRamp(Lk.skinR), brow: faceO.browCol, tired: faceO.tired, fire: faceO.fire, grin: faceO.grin, b: faceO.blink, expr: a.expr || 'normal' };
    K.face = (H) => drawFineFace(cv, H, 'face', f);
    K.brow = (H) => drawFineFace(cv, H, 'brow', f);
    K.glasses = (H) => fineGlasses(cv, H);
  }
  // ── かみ（えらべる 18種。職業 せんようの かみは 今の 絵） ──
  if (hasFineHair(a.hairStyle)) {
    const M = hairMat(a.hairM), o = { hat: a.hairO.hat, stubble: a.hairO.stubble, tie: tieMat(a.hairO.tie), mo: a.mo };
    K.hair = (H, layer, view) => drawFineHair(cv, H, layer, view, a.hairStyle, M, o);
  }
  // ── 勇者の 服（職業の 服を きている とき だけ。よろいに かえたら 今の 部品） ──
  if (O.spec?.hero) {
    const C = cloth.clothKit(O.spec.main, O.spec.cloak, fem);
    C.skin = base.skin;
    const bob = (P, fn) => { const b = P.side ? P.bob || 0 : 0; cv.oy += b; fn(); cv.oy -= b; };
    K.leg = (G, L, P) => cloth.leg(cv, G, L, P, C);
    K.arm = (A, P, upper) => cloth.arm(cv, A, P, C, upper);
    K.torso = (P) => (P.side ? bob(P, () => cloth.torsoSide(cv, P, C)) : cloth.torsoFront(cv, P, C));
    K.mantle = (P) => bob(P, () => cloth.mantleSide(cv, P, C));
    K.cape = (P, where) => bob(P, () => cloth.cape(cv, P, C, where));
  }
  if (HD?.kind === 'circlet') K.hat = (H, view) => cloth.circlet(cv, H, view, HD);
  if (hasFineHat(HD) || (HD?.kind === 'cowl' && hatExtra(a.job).cowl)) K.hat = (H, view) => drawFineHat(cv, H, view, HD, a.hairStyle === 'bald' || a.hairStyle === 'buzz' || a.hairStyle === 'none' ? { ...hatExtra(a.job), low: 0.92 } : hatExtra(a.job)); // hero-fine-wear-hats.js
  K.softHat = !!K.hat && HD?.kind !== 'circlet'; // ぬのの かぶりものは ゆれる
  const hat0 = K.hat;
  // ── 上の 職業の よろい・ローブ・マント・冠（hero-fine-regal.js の LOOKS） ──
  regalKit(cv, a, K, base.skin);
  if (K.hat !== hat0) K.softHat = false;
  gearHat(cv, a, K);
  if (hasFineProp(B?.prop)) K.prop = (P, A) => fineProp(cv, P, A, B); // hero-fine-wear-props.js
  if (B?.cardGlasses) K.cardFace = (H, view) => cardFace(cv, H, view, hatExtra(a.job).lv);
  if (hasFineMarks(B) && !O.handMark && !O.handCrest40) K.marks = (A, P) => fineMarks(cv, A, P, B);
  if (!regalOn(a)) wearKit(cv, K, { job: a.job, O, fem, skin: base.skin }); // 道着・はかま・背広・作業服など（hero-fine-wear.js）
  gearKit(cv, a, K, base.skin); // よろいを きた すがた（品の 表は hero-fine-gear-list.js）
  // ── ぶき・盾（hero-gear.js が cv.fine を みて よぶ） ──
  if (W) K.weapon = fineWeapon(W); // 上の 品（★4・★5・ランク7から）と、はじめの 剣に ない 形
  if (!K.weapon) delete K.weapon;
  if (W && !K.weapon && hasFineSword(W)) K.sword = fineSword;
  const shield = SH && fineShieldOf(SH);
  if (shield) K.shield = shield;
  cv.fine = K;
  return K;
}
