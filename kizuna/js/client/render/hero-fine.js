


import { FineCanvas, FINE_RES, skin6, skinRamp, hairMat } from './hero-fine-canvas.js?v=9cac4326539a';
import * as body from './hero-fine-body.js?v=9cac4326539a';
import { drawFineFace, fineGlasses, EXPRESSIONS } from './hero-fine-face.js?v=9cac4326539a';
import { drawFineHair, hasFineHair, tieMat } from './hero-fine-hair.js?v=9cac4326539a';
import './hero-fine-hair-job.js?v=9cac4326539a'; // 職業 せんようの 髪を たす
import * as cloth from './hero-fine-cloth.js?v=9cac4326539a';
import { regalKit, regalBody, regalOn } from './hero-fine-regal.js?v=9cac4326539a';
import { fineWeapon } from './hero-fine-arsenal.js?v=9cac4326539a';
import { fineSword, hasFineSword } from './hero-fine-gear.js?v=9cac4326539a';
import { fineShieldOf } from './hero-fine-shields.js?v=9cac4326539a';

import { wearKit, hatExtra } from './hero-fine-wear.js?v=9cac4326539a';
import { hasFineProp, fineProp, hasFineMarks, fineMarks, cardFace } from './hero-fine-wear-props.js?v=9cac4326539a';
import { drawFineHat, hasFineHat } from './hero-fine-wear-hats.js?v=9cac4326539a';

export { FineCanvas, FINE_RES, EXPRESSIONS };


const OLD_FACE = (B) => !!B?.hana;


export function fineKit(cv, a) {
const own = regalBody(a);
const { Lk, B, O, HD, fem, faceO, W, SH } = a;
const base = { fem, skin: skin6(Lk.skinR) };
const K = {};
if (own) K.body = own;

K.headFront = (P, H) => body.headFront(cv, H, base);
K.headBack = (P, H) => body.headBack(cv, H, base);
K.headSide = (P, H) => body.headSide(cv, H, base);
K.neck = (P) => body.neck(cv, P, base);
if (!O.fingerless) K.hand = (A, P, grip) => body.hand(cv, A, P, base, grip, O.glove || base.skin, 1 + ((O.armW || 1) - 1) * 0.4);

if (!OLD_FACE(B)) {
const f = { face: faceO.face, fem, iris: faceO.iris, skin: skinRamp(Lk.skinR), brow: faceO.browCol, tired: faceO.tired, fire: faceO.fire, grin: faceO.grin, b: faceO.blink, expr: a.expr || 'normal' };
K.face = (H) => drawFineFace(cv, H, 'face', f);
K.brow = (H) => drawFineFace(cv, H, 'brow', f);
K.glasses = (H) => fineGlasses(cv, H);
}

if (hasFineHair(a.hairStyle)) {
const M = hairMat(a.hairM), o = { hat: a.hairO.hat, stubble: a.hairO.stubble, tie: tieMat(a.hairO.tie), mo: a.mo };
K.hair = (H, layer, view) => drawFineHair(cv, H, layer, view, a.hairStyle, M, o);
}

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

regalKit(cv, a, K, base.skin);
if (K.hat !== hat0) K.softHat = false;
if (hasFineProp(B?.prop)) K.prop = (P, A) => fineProp(cv, P, A, B); // hero-fine-wear-props.js
if (B?.cardGlasses) K.cardFace = (H, view) => cardFace(cv, H, view, hatExtra(a.job).lv);
if (hasFineMarks(B) && !O.handMark && !O.handCrest40) K.marks = (A, P) => fineMarks(cv, A, P, B);
if (!regalOn(a)) wearKit(cv, K, { job: a.job, O, fem, skin: base.skin }); // 道着・はかま・背広・作業服など（hero-fine-wear.js）

if (W) K.weapon = fineWeapon(W); // 上の 品（★4・★5・ランク7から）と、はじめの 剣に ない 形
if (!K.weapon) delete K.weapon;
if (W && !K.weapon && hasFineSword(W)) K.sword = fineSword;
const shield = SH && fineShieldOf(SH);
if (shield) K.shield = shield;
cv.fine = K;
return K;
}
