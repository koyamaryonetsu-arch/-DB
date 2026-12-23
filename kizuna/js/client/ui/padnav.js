








import './r35-css.js?v=fa5bfdad8296';
import { clickTab, findPreview, previewScroll, scrollerOf, wideOf, wideScroll } from './dom.js?v=fa5bfdad8296';

const SEL = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [data-pad]';


function targets(root) {
return [...root.querySelectorAll(SEL)].filter((e) => e.offsetParent !== null && !e.closest('[hidden]') && !e.classList.contains('no-pad'));
}

const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });


export function nearest(from, list, d) {
const a = center(from);
let best = null;
let bestScore = Infinity;
for (const r of list) {
if (r === from) continue;
const b = center(r);
const dx = b.x - a.x, dy = b.y - a.y;
const horiz = d === 'left' || d === 'right';
const main = d === 'left' ? -dx : d === 'right' ? dx : d === 'up' ? -dy : dy;

const cross = horiz ? Math.max(0, r.top - from.bottom, from.top - r.bottom) : Math.max(0, r.left - from.right, from.left - r.right);
if (main <= 2) continue;

const score = horiz ? (cross > 0 ? 1e5 : 0) + main + cross * 4 : main + cross * 2;
if (score < bestScore) { bestScore = score; best = r; }
}
return best;
}



export function padNav(root, { onB = null, start = null, sound = null, onFocus = null, pad = false, preview = null } = {}) {
let cur = null;
const mark = (e) => {
for (const x of root.querySelectorAll('.pad-focus')) x.classList.remove('pad-focus');
cur = e;
if (!e) return;
e.classList.add('pad-focus');
e.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
onFocus?.(e);
};
const first = () => {
const list = targets(root);
const s = typeof start === 'function' ? start() : start;
return (s && list.includes(s) ? s : null) || list.find((e) => e.classList.contains('sel') || e.classList.contains('primary')) || list[0] || null;
};
const h = {
pad,
el: root,
onNav: (a, rep) => {
if (!root.isConnected) return;


if (a === 'l' || a === 'r') {
if (clickTab(root, a === 'l' ? -1 : 1)) sound?.('cursor');
return;
}
if (a === 'pup' || a === 'pdown') {
const box = (typeof preview === 'function' ? preview() : preview) || findPreview(cur || root.firstElementChild || root) || scrollerOf(cur || root);
if (box) previewScroll(box, a === 'pup' ? -1 : 1, rep);
return;
}
if (a === 'l2' || a === 'r2') {
const box = wideOf(root);
if (box) wideScroll(box, a === 'l2' ? -1 : 1);
return;
}

if (!['up', 'down', 'left', 'right', 'a', 'b'].includes(a)) return;
const list = targets(root);
if (!cur || !list.includes(cur)) {
if (a === 'b') return onB?.();
mark(first());
if (!cur) return;

if (a !== 'a') { sound?.('cursor'); return; }
}
if (a === 'b') {
if (document.activeElement === cur && /^(INPUT|TEXTAREA)$/.test(cur.tagName)) { cur.blur(); return; }
return onB?.();
}
if (a === 'a') {
if (/^(INPUT|TEXTAREA)$/.test(cur.tagName)) {
cur.focus();
return;
}
cur.click();

if (!cur.isConnected) mark(null);
return;
}
if (!['up', 'down', 'left', 'right'].includes(a)) return;
if (document.activeElement === cur) cur.blur?.();
const rects = list.map((e) => e.getBoundingClientRect());
const from = cur.getBoundingClientRect();
const r = nearest(from, rects, a);
if (!r) return;
sound?.('cursor');
mark(list[rects.indexOf(r)]);
},
refresh() {
if (cur && !targets(root).includes(cur)) mark(first());
},
focusEl(e) { mark(e); },
get current() { return cur; },
};

for (const inp of root.querySelectorAll('input')) {
inp.addEventListener('keydown', (e) => {
if (e.key !== 'Enter' || e.isComposing) return;
e.preventDefault();

e.stopPropagation();
inp.blur();
mark(inp);
});
}
return h;
}
