





















import { mat, ramp, TH } from './hero-raster.js?v=9507974a6014';

import { DRAGON_STAMP } from './crest-shapes.js?v=9507974a6014';

export const R40_JOBS = ['ryumajin', 'neo_queen'];


const cl = (c, o = {}) => mat({ r: ramp(c, 4, o), th: o.th || TH.cloth });
const mt = (r) => mat({ r, th: TH.metal, spec: 0.958, sc: '#ffffff' });
const GOLD = ['#5a3210', '#9c5e1a', '#d69a2e', '#f6d26c', '#fff6cc'];

const crystalM = () => mat({ r: ['#6a64a8', '#a8a4dc', '#dcdcf6', '#f6f6ff', '#ffffff'], th: TH.gem, spec: 0.88, sc: '#ffffff' });

const featherM = () => mat({ r: ['#8a86aa', '#c4c2dc', '#e8e8f4', '#fafaff', '#ffffff'], th: TH.hair, spec: 0.965, sc: '#ffffff' });



export const R40_OUTFIT = {
ryumajin: { kind: 'plate', metal: 'ryuma', under: '#22305a', trim: 'gold', cape: '#7a1428', capeLen: 38.6, big: true, rank: 6, r40: true, spike40: true },
neo_queen: { kind: 'dress', main: '#fbfaff', trim: '#d8ccf6', r40: true, gown40: true },
};




export const R40_BODY = {
ryumajin: { aura: 'ryuma', iris: '#f2c430', crest40: true, handCrest40: '#ffd84a', r40: true },
neo_queen: { hair: 'moon33', hcol: 'r40silver', iris: '#7a6ad8', crescent40: true, wings40: true, prop: 'scepter40', r40: true },
};

export const R40_HAIR = {
r40silver: ['#5a5684', '#9692c0', '#cac6e6', '#ecebf8', '#ffffff'],
};

export const R40_OLD_LOOK = {
ryumajin: { outfit: 'armor', cloth: '#2e5e6e', cape: '#7a1428' },
neo_queen: { outfit: 'dress', cloth: '#fbfaff', hat: 'tiara', hatColor: '#f2c14e' },
};




export const R40_MASC = {
neo_queen: {
outfit: { kind: 'plate', metal: 'silver', under: '#22202e', trim: 'gold', cape: '#17151f', capeLen: 39.0, big: true, rank: 6 },
body: { crescent40: true, r40: true, prop: 'rose33', rose33: '#ec2a40', roseGlow33: true, r33: true },
hat: null,
old: { outfit: 'armor', cloth: '#b6bed2', cape: '#17151f', rose: 'glow' },
},
};


export function outfit40(O, S) {
if (!S.r40) return;
if (S.gown40) {

O.skirt = { ...O.skirt, y0: 28.4, y1: 39.4, flare: 3.8, kind: 'frill' };
if (O.torso) O.torso = { ...O.torso, bow: mt(GOLD) };
O.boots = { m: cl('#f6f4ff'), h: 0.4, cuff: cl(S.trim || '#d8ccf6') };
}

if (S.spike40 && O.pauldron) O.pauldron = { ...O.pauldron, spike: true };
}


export function body40(O, JB) {
if (!JB?.r40) return;
if (JB.wings40) O.wings = { m: featherM() };
if (JB.handCrest40) O.handCrest40 = JB.handCrest40;
}


export function face40(cv, H, B, view, phase) {
if (!B.r40 || view === 'back' || phase !== 'top') return;
if (B.crest40) foreheadMark(cv, H, view, 'crest');
if (B.crescent40) foreheadMark(cv, H, view, 'moon');
}

function foreheadMark(cv, H, view, kind) {
const x = view === 'side' ? cv.X(H.X(H.rx - 2.6)) : cv.X(H.x);
const y = cv.Y(H.y - 2.6);
cv.part({ ol: 'none', cast: false });
if (kind === 'crest') {

const C = { K: '#ffd84a', R: '#e8203a', W: '#fff6c0' };
if (cv.k >= 4) cv.stamp(x - 4, y - 5, DRAGON_STAMP.big, C);
else cv.stamp(x - 1, y - 1, DRAGON_STAMP.small, C);
} else {

const C = { K: '#f6d26c', D: '#b47a1a' };
if (cv.k >= 4) cv.stamp(x - 2, y - 2, ['K...K', 'K...K', 'DK.KD', '.KKK.'], C);
else cv.stamp(x - 1, y - 1, ['K.K', '.K.'], C);
}
}


export function drawProp40(cv, P, A, O) {
if (O.body?.prop !== 'scepter40') return false;
const [hx, hy] = A.hand;
const d = P.side ? P.facing : A.s || 1;

cv.part({ ol: 'line' });
cv.cap(hx - d * 0.3, hy + 4.0, 0.36, hx + d * 1.0, hy - 5.6, 0.36, mt(GOLD));
const id0 = cv.cur;
cv.part({ ol: 'none', clip: id0 });
cv.cap(hx + d * 0.5, hy - 2.2, 0.44, hx + d * 0.6, hy - 2.8, 0.44, cl('#ff9ac8'), { cap: false });
const cx = hx + d * 1.2, cy = hy - 7.0;
cv.part({ ol: 'line' });
cv.ell(cx, cy + 0.5, 1.9, 1.3, mt(GOLD), { bulge: 0.9 });
cv.part({ ol: 'line' });
cv.poly([[cx, cy - 2.2], [cx + 1.25, cy - 0.4], [cx, cy + 1.2], [cx - 1.25, cy - 0.4]], crystalM(), { cx: 0.5, cy: 0.3 });
return true;
}


export function handMark40(cv, A, P, O) {
if (!O.handCrest40) return;

if (P.side && !A.near) return;
cv.part({ ol: 'none', cast: false });
const x = cv.X(A.hand[0]), y = cv.Y(A.hand[1]);
const C = { c: O.handCrest40, r: '#e8203a' };
if (cv.k >= 4) cv.stamp(x - 2, y - 2, DRAGON_STAMP.hand, C);
else cv.stamp(x - 1, y - 1, DRAGON_STAMP.handSmall, C);
}
