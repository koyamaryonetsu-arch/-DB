


import { FineCanvas, FINE_RES, skin6, skinRamp, hairMat } from './hero-fine-canvas.js?v=920969a41edb';
import * as body from './hero-fine-body.js?v=920969a41edb';
import { drawFineFace, fineGlasses, EXPRESSIONS } from './hero-fine-face.js?v=920969a41edb';
import { drawFineHair, hasFineHair, tieMat } from './hero-fine-hair.js?v=920969a41edb';
import * as cloth from './hero-fine-cloth.js?v=920969a41edb';
import { fineSword, hasFineSword, fineShield, hasFineShield } from './hero-fine-gear.js?v=920969a41edb';

export { FineCanvas, FINE_RES, EXPRESSIONS };


const OLD_FACE = (B) => !!B?.hana;


export function fineKit(cv, a) {
const { Lk, B, O, HD, fem, faceO, W, SH } = a;
const base = { fem, skin: skin6(Lk.skinR) };
const K = {};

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

if (W && hasFineSword(W)) K.sword = fineSword;
if (SH && hasFineShield(SH)) K.shield = fineShield;
cv.fine = K;
return K;
}
