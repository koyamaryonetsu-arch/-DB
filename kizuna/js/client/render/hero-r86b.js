


















import { mat, ramp, TH } from './hero-raster.js?v=d0c8a3112ff6';

export const R86B_JOBS = ['tenkaichi_king', 'chaos_gunshi'];

export const R86B_OUTFIT = {
tenkaichi_king: { kind: 'gi', main: '#f6f4ee', trim: '#c81e2a', haori: { c: '#c81e2a', hem: 'flame' }, r86bBelt: true },
chaos_gunshi: { kind: 'robe', main: '#2a2056', trim: '#f2c14e', trimMetal: 'gold', gem: '#c08aff', cape: '#121018', capeLen: 38.8, r86bPad: 1.0 },
};


export const R86B_BODY = {
tenkaichi_king: { hair: 'braid', iris: '#2a5ab8', aura: 'tenka86' },
chaos_gunshi: { iris: '#8a4ad8', prop: 'taiji86', aura: 'chaos86' },
};


export const R86B_HAT = {
tenkaichi_king: { kind: 'headband', c: '#c81e2a' },
chaos_gunshi: { kind: 'circlet', mk: 'gold', gemc: '#c08aff' },
};


export const R86B_OLD_LOOK = {
tenkaichi_king: { outfit: 'gi', cloth: '#f6f4ee', giTrim: '#c81e2a', hat: 'headband', hatColor: '#c81e2a' },
chaos_gunshi: { outfit: 'robe', robeMain: '#2a2056', robeTrim: '#f2c14e', cape: '#121018', hat: 'circlet', hatColor: '#f2c14e' },
};


export const AURA86B = {
tenka86: { glow: 0.6, len: 3.8, wid: 1.2, up: 1.25, gap: 1.9, flicker: 0.2, cols: [['#ffffff', 215], ['#bfeaff', 186], ['#5ab8ff', 150], ['#2a6ad8', 112]] },
chaos86: { glow: 0.6, len: 3.5, wid: 1.25, up: 1.1, gap: 2.1, flicker: 0.18, cols: [['#ffffff', 205], ['#d8c8ff', 176], ['#7a3aa8', 146], ['#1a0a24', 118]] },
};


export function outfit86b(O, S, metal) {
if (S?.r86bBelt) O.belt = { m: metal('gold'), y: 28.3, sash: true, obi: true };
if (S?.r86bPad) O.pauldron = { m: metal('gold'), size: S.r86bPad, kind: 'plate', layers: 2 };
}


const cl = (c, o = {}) => mat({ r: ramp(c, 4, o), th: o.th || TH.cloth });
const pearl = mat({ r: ['#9a9aa8', '#d8d8e4', '#f6f6fc', '#ffffff'], th: TH.gem, spec: 0.92 });
const ink = mat({ r: ['#06060a', '#121218', '#24242e', '#3a3a48'], th: TH.gem, spec: 0.9 });
const gold = mat({ r: ['#5a3210', '#9c5e1a', '#d69a2e', '#f6d26c', '#fff6cc'], th: TH.metal, spec: 0.958, sc: '#ffffff' });
export function drawProp86b(cv, P, A, O) {
if (O.body?.prop !== 'taiji86') return false;
const [hx, hy] = A.hand;
const d = P.side ? P.facing : A.s || 1;

const cx = hx + d * 0.6, cy = hy - 3.4;
cv.part({ ol: 'line' });
cv.ell(cx, cy, 1.75, 1.75, gold, { bulge: 0.9 });
cv.part({ ol: 'none' });
cv.ell(cx, cy, 1.45, 1.45, pearl, { bulge: 0.9 });
cv.poly([[cx, cy - 1.45], [cx + 1.0, cy - 1.05], [cx + 1.45, cy], [cx + 1.0, cy + 1.05], [cx, cy + 1.45], [cx - 0.5, cy + 0.7], [cx, cy], [cx + 0.5, cy - 0.7]], ink, { n: [0, 0] });
cv.ell(cx, cy - 0.72, 0.28, 0.28, pearl, { n: [0, 0] });
cv.ell(cx, cy + 0.72, 0.28, 0.28, cl('#121218'), { n: [0, 0] });
return true;
}
