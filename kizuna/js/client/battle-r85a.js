




import { isBig } from '../shared/battle-r85a.js?v=bcf5f347c9f8';

export const CHANT_COLOR = '#ffd36a';
const CSS = `
.b-mem .sts .bm.ch85 { color: ${CHANT_COLOR}; background: rgba(40, 24, 0, 0.6); font-weight: bold; }
`;
if (typeof document !== 'undefined' && !document.getElementById('r85a-chant-css')) {
const s = document.createElement('style');
s.id = 'r85a-chant-css';
s.textContent = CSS;
document.head.append(s);
}


export function r85aMarks(a) {
if (!a?.alive || !(a.r85aChant > 0)) return [];
return [{ text: `唱え${a.r85aChant}`, cls: 'ch85' }];
}


export function chantReady(a) {
const s = a?.status || [];
return a?.r85aChant > 0 && !s.includes('sleep') && !s.includes('paralyze') && !s.includes('silence');
}


export function r85aRow(ab, a) {
if (!isBig(ab) || chantReady(a)) return { off: false, tag: '' };
return { off: true, tag: '<span class="tag muted">唱えてから</span>' };
}


export function r85aPresent(view, ev) {
if (ev.r85aChant) view.glowStatus(ev.r85aChant, CHANT_COLOR);
if (ev.r85aHaya) view.banner('早口！すぐに動ける！', 'combo');
if (ev.r85aGiga) view.banner(`ギガ・スレイブ！（MP${ev.r85aGiga.used}）`, 'combo');
}
