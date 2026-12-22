












import { mat, TH } from './hero-raster.js?v=d0c8a3112ff6';

export const R83B_JOBS = ['elem_teacher', 'nube', 'jigoku_sensei'];


export const R83B_OUTFIT = {
elem_teacher: { kind: 'suit', main: '#7a8a5a', tie: '#e0a830', pants: '#4a4a58', lanyard: '#2a9a5a' },
nube: { kind: 'suit', main: '#3a3644', tie: '#c8302a', pants: '#2e2a36' },
jigoku_sensei: { kind: 'suit', main: '#24202c', tie: '#d8202a', pants: '#1e1a24', cape: '#6a1a2a', capeLen: 35.4 },
};

export const R83B_BODY = {
elem_teacher: { iris: '#4a3a2a' },
nube: { iris: '#3a2a1a', hand83: 'black' },
jigoku_sensei: { iris: '#c83a2a', hand83: 'oni', aura: 'blackred' },
};

export const R83B_OLD_LOOK = {
elem_teacher: { outfit: 'suit', cloth: '#7a8a5a', tie: '#e0a830' },
nube: { outfit: 'suit', cloth: '#3a3644', tie: '#c8302a' },
jigoku_sensei: { outfit: 'suit', cloth: '#24202c', tie: '#d8202a', cape: '#6a1a2a' },
};


const BLACK = mat({ r: ['#08080c', '#16141e', '#2a2834', '#4e4c5c'], th: TH.matte, spec: 0.96 });
export function handMark83(cv, A, P, O) {
const kind = O.body?.hand83;
if (!kind || A.right) return;
const r = (P.fem ? 1.22 : 1.38) * (1 + ((O.armW || 1) - 1) * 0.4);
cv.part({ ol: 'soft' });
cv.ell(A.hand[0], A.hand[1], r * 1.04, r * 1.08, BLACK, { bulge: 0.85 });
if (kind !== 'oni') return;

cv.part({ ol: 'none', cast: false });
const x = cv.X(A.hand[0]), y = cv.Y(A.hand[1]);
const n = cv.k >= 4 ? 2 : 1;
for (let i = -n; i <= n; i++) cv.px(x + i, y - Math.abs(i), i === 0 ? '#ff6a4a' : '#d0201c');
}
