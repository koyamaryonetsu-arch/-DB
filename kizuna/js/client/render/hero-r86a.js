
















import { mat, TH } from './hero-raster.js?v=bcf5f347c9f8';

export const R86A_JOBS = ['yokai_bridge', 'ryujin_kenshi'];


export const R86A_OUTFIT = {
yokai_bridge: { kind: 'hakama', main: '#d0202c', hakama: '#a8142a', sheath: '#2a1a14', r82: true, beads82: true, cape: '#f8f6f0', capeIn: '#d0202c', capeLen: 36.6, r79: true, pad79: 'silver' },
ryujin_kenshi: { kind: 'plate', metal: 'royal', under: '#c8201c', trim: 'gold', cape: '#c8201c', capeIn: '#2a62d6', capeLen: 37.6, big: true, rank: 7, gemc: '#ffd04a', r79: true, pad79: 'gold' },
};


export const R86A_BODY = {
yokai_bridge: { hair: 'inu82', hcol: 'inugin', iris: '#f0b818', hand83: 'oni', aura: 'kizuna86' },
ryujin_kenshi: { hair: 'spiky', iris: '#2a6ae8', spark: true, kote86: true, aura: 'raien86' },
};


export const R86A_HAT = {
ryujin_kenshi: { kind: 'circlet', mk: 'gold', gemc: '#3a8aff' },
};


export const R86A_OLD_LOOK = {
yokai_bridge: { outfit: 'hakama', cloth: '#d0202c', hakama: '#a8142a', cape: '#f8f6f0' },
ryujin_kenshi: { outfit: 'armor', cloth: '#2c62d6', cape: '#c8201c', hat: 'crown', hatColor: '#f2c14e' },
};


export const AURA86A = {

kizuna86: { glow: 0.5, len: 3.0, wid: 1.1, up: 1.15, gap: 2.2, cols: [['#ffffff', 215], ['#f4f0f8', 186], ['#d8d0e8', 150], ['#a8a0c0', 112]], cols2: [['#fff0f0', 205], ['#ffa098', 176], ['#e8403a', 144], ['#a8141a', 108]] },

raien86: { glow: 0.6, len: 3.5, wid: 1.2, up: 1.15, gap: 2.0, cols: [['#f0f8ff', 215], ['#8ac0ff', 186], ['#3a7ae8', 152], ['#1a3aa8', 116]], cols2: [['#fff0a0', 215], ['#ffb040', 186], ['#ff6a1c', 152], ['#c8201c', 116]] },
};



const RED = mat({ r: ['#3a0a08', '#8a1a12', '#d0301c', '#ff7a4a', '#ffd0b0'], th: TH.metal, spec: 0.958, sc: '#ffffff' });
const BLUE = mat({ r: ['#0a1440', '#1a3a9c', '#2c62d6', '#72a6f6', '#e2f0ff'], th: TH.metal, spec: 0.958, sc: '#ffffff' });
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export function koteMark86(cv, A, P, O) {
if (!O.body?.kote86 || !A.el || !A.wr) return;
const m = A.right ? RED : BLUE;
const r2 = (P.fem ? 1.15 : 1.3) * 1.3;
cv.part({ ol: 'soft' });
cv.cap(...lerp(A.el, A.wr, 0.25), r2, A.wr[0], A.wr[1], r2 * 1.06, m, { n: [0, -0.1] });
cv.part({ ol: 'soft' });
const r = (P.fem ? 1.22 : 1.38) * 1.05;
cv.ell(A.hand[0], A.hand[1], r, r * 1.05, m, { bulge: 0.85 });

cv.part({ ol: 'none', cast: false });
const [mx, my] = lerp(A.el, A.wr, 0.6);
const x = cv.X(mx), y = cv.Y(my);
if (A.right) {
cv.px(x, y, '#ffd04a');
cv.px(x, y - 1, '#ff8a3a');
if (cv.k >= 4) { cv.px(x - 1, y, '#ff8a3a'); cv.px(x + 1, y - 1, '#ffd04a'); }
} else {
cv.px(x, y - 1, '#fff080');
cv.px(x + 1, y, '#fff080');
if (cv.k >= 4) { cv.px(x, y + 1, '#fff6b0'); cv.px(x - 1, y - 2, '#fff6b0'); }
}
}
