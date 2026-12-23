















import { mat, ramp, TH } from './hero-raster.js?v=fa5bfdad8296';

export const R82A_JOBS = ['hanyo_boy', 'tessaiga_user', 'inuyasha', 'bakuryuha'];



export const R82A_OUTFIT = {
hanyo_boy: { kind: 'hakama', main: '#d8323e', hakama: '#c42a36', r82: true, beads82: true },
tessaiga_user: { kind: 'hakama', main: '#c42030', hakama: '#a81c2a', sheath: '#6a5a44', r82: true, beads82: true },
inuyasha: { kind: 'hakama', main: '#d0202c', hakama: '#b01826', sheath: '#2a1a14', r82: true, beads82: true },
bakuryuha: { kind: 'hakama', main: '#a8142a', hakama: '#7a1020', sheath: '#1a1014', r82: true, beads82: true, cape: '#f2efe6', capeLen: 34.6 },
};

export const R82A_BODY = {
hanyo_boy: { hair: 'inu82', hcol: 'inugin', iris: '#e8b020' },
tessaiga_user: { hair: 'inu82', hcol: 'inugin', iris: '#e8b020' },
inuyasha: { hair: 'inu82', hcol: 'inugin', iris: '#f0b818' },
bakuryuha: { hair: 'inu82', hcol: 'inugin', iris: '#e83a3a', aura: 'blackred' },
};

export const R82A_HAIR = {
inugin: ['#6e6c88', '#a8a8be', '#d6d6e4', '#f2f2f8', '#ffffff'],
};

export const R82A_OLD_LOOK = {
hanyo_boy: { outfit: 'hakama', cloth: '#d8323e', hakama: '#c42a36' },
tessaiga_user: { outfit: 'hakama', cloth: '#c42030', hakama: '#a81c2a' },
inuyasha: { outfit: 'hakama', cloth: '#d0202c', hakama: '#b01826' },
bakuryuha: { outfit: 'hakama', cloth: '#a8142a', hakama: '#7a1020', cape: '#f2efe6' },
};


const bead = mat({ r: ['#120c1a', '#2a2036', '#4a3c5c', '#8a7aa0', '#e0d8f0'], th: TH.metal, spec: 0.95, sc: '#ffffff' });
const fang = mat({ r: ramp('#f4f0e2', 4, { light: 1.1 }), th: TH.cloth, spec: 0.9, sc: '#ffffff' });
export function outfit82(O, S) {
if (!S.r82) return;
O.r82 = { beads: S.beads82 ? { bead, fang } : null };
}


export function drawR82(cv, P, O, layer) {
const R = O.r82;
if (!R?.beads || layer !== 'neck' || P.back) return;
const B = R.beads;
const pts = [];
if (P.side) {
const X = P.X, b = P.bob || 0;
for (let i = 0; i <= 5; i++) {
const u = i / 5;
pts.push([X(-0.8 + u * 3.6), 21.0 + Math.sin(u * Math.PI * 0.9) * 2.8 + b, i === 3]);
}
} else {
for (let i = 0; i <= 8; i++) {
const u = i / 8;
pts.push([12.4 + u * 7.2, 21.0 + Math.sin(u * Math.PI) * 3.8, i === 2 || i === 4 || i === 6]);
}
}
for (const [x, y, isFang] of pts) {
cv.part({ ol: 'line' });
if (isFang) cv.ell(x, y + 0.3, 0.5, 0.85, B.fang, { bulge: 0.85 });
else cv.ell(x, y, 0.62, 0.62, B.bead, { bulge: 0.9 });
}
}
