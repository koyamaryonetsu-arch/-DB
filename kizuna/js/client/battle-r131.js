



import './ui/r131-css.js?v=a8f9a6908581';
import { markProgScroll } from './ui/dom.js?v=a8f9a6908581';

export const SKILL_LIST_CLASS = 'b-skl';


export function skillListShown(scene, view = null, start = -1) {
scene.root?.classList?.add(SKILL_LIST_CLASS);
const m = scene.menu;
const li = m?.root?.children?.[m.idx];
if (!li?.getBoundingClientRect || !m.root.getBoundingClientRect) return;
watchSize(scene, m);
const br = m.root.getBoundingClientRect();

if (start >= 0 && view && Number.isFinite(view.off)) {
markProgScroll();
m.root.scrollTop = Math.max(0, m.root.scrollTop + li.getBoundingClientRect().top - br.top - view.off);
}
const r = li.getBoundingClientRect();
if (r.top >= br.top - 1 && r.bottom <= br.bottom + 1) {
alignRows(m, li);
return;
}

const prev = li.previousElementSibling;
const head = prev && String(prev.className || '').split(/\s+/).includes('hdr') ? prev : li;
const top = head.getBoundingClientRect().top;
markProgScroll();
m.root.scrollTop = Math.max(0, m.root.scrollTop + top - br.top - 2);

const r2 = li.getBoundingClientRect();
if (r2.top < br.top - 1 || r2.bottom > br.bottom + 1) m.scrollToSel();
else alignRows(m, li);
}



function alignRows(m, li) {
const box = m.root;
const br = box.getBoundingClientRect();
const r = li.getBoundingClientRect();
const max = box.scrollHeight - box.clientHeight;
if (!(max > 0)) return;
let best = null;
for (const k of box.children) {
const cls = String(k.className || '');
if (!/(^|\s)(item|hdr)(\s|$)/.test(cls)) continue;
const d = k.getBoundingClientRect().top - br.top;
const to = box.scrollTop + d;
if (to < 0 || to > max + 1) continue;

if (r.top - d < br.top - 1 || r.bottom - d > br.bottom + 1) continue;
if (!best || Math.abs(d) < Math.abs(best)) best = d;
}
if (best === null || Math.abs(best) < 1) return;
markProgScroll();
box.scrollTop += best;
}


function watchSize(scene, m) {
scene.sklRo?.disconnect();
scene.sklRo = null;
if (typeof ResizeObserver !== 'function') return;
const ro = new ResizeObserver(() => {
if (scene.menu !== m || !m.root.isConnected) {
ro.disconnect();
return;
}
const li = m.root.children[m.idx];
if (!li) return;
const r = li.getBoundingClientRect();
const br = m.root.getBoundingClientRect();
if (r.top < br.top - 1 || r.bottom > br.bottom + 1) m.scrollToSel();
});
ro.observe(m.root);
scene.sklRo = ro;
}


export function skillListHidden(scene) {
scene.root?.classList?.remove(SKILL_LIST_CLASS);
scene.sklRo?.disconnect();
scene.sklRo = null;
}
