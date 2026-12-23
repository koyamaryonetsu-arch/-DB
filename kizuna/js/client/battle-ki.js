



import { KI_MAX } from '../shared/data/ki-r119.js?v=920969a41edb';

const CSS = `
.b-mem .sts .bm.ki { color: #ffd23a; background: rgba(120, 80, 0, 0.35); font-weight: bold; letter-spacing: -0.05em; }
.b-mem .sts .bm.chg { color: #ffb070; background: rgba(140, 60, 0, 0.3); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r119-ki-css')) {
const s = document.createElement('style');
s.id = 'r119-ki-css';
s.textContent = CSS;
document.head.append(s);
}


export const kiText = (n, max = KI_MAX) => `気${'●'.repeat(Math.max(0, Math.min(max, n)))}${'○'.repeat(Math.max(0, max - Math.max(0, Math.min(max, n))))}`;


export function kiMarks(a) {
const out = [];
if (!a?.alive) return out;
if (a.ki > 0) out.push({ text: kiText(a.ki), cls: 'ki' });
if (a.chargeX > 1) out.push({ text: `ため${a.chargeX}倍`, cls: 'chg' });
return out;
}
