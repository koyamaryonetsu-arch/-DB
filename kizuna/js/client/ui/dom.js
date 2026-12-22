

import { kanaPad } from './kana-pad.js?v=d0c8a3112ff6';

export function el(tag, attrs = {}, ...kids) {
const e = document.createElement(tag);
for (const [k, v] of Object.entries(attrs || {})) {
if (v === undefined || v === null || v === false) continue;
if (k === 'class') e.className = v;
else if (k === 'text') e.textContent = v;
else if (k === 'html') e.innerHTML = v;
else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
else e.setAttribute(k, v === true ? '' : v);
}
for (const k of kids.flat()) {
if (k === null || k === undefined || k === false) continue;
e.append(k instanceof Node ? k : document.createTextNode(String(k)));
}
return e;
}

export const $ = (s, r = document) => r.querySelector(s);

export function esc(s) {
return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}




export class ListMenu {




























constructor(input, { items = [], cols = 1, onSelect, onCancel, onMove, onSide, sound, className = '', back, press = 0, start = -1, fit = false, tapConfirm = false, list = false, onLong = null, onY = null, onLR = null, onTab = null, onWide = null, preview = null, onPreview = null, sideKeys = false, onToggle = null } = {}) {
this.input = input;
this.onToggle = onToggle;
this.list = list;
this.armed = -1;
this.onLR = onLR;
this.onTab = onTab;
this.onWide = onWide;
this.preview = preview;
this.onPreview = onPreview;
this.sideKeys = sideKeys;
this.onY = onY;
this.tapConfirm = tapConfirm;
this.onLong = onLong;
this.fitText = fit;
this.onSide = onSide || null;
this.press = press;
this.pressing = false;
this.items = items;
this.cols = cols;
this.onSelect = onSelect;
this.onCancel = onCancel;
this.onMove = onMove;
this.sound = sound;
this.back = back === undefined ? (onCancel ? 'もどる' : null) : back;
this.idx = Math.max(0, items.findIndex((i) => !i.disabled && !i.header));
if (this.idx < 0) this.idx = 0;
if (start >= 0 && start < items.length && !items[start].header) this.idx = start;
this.root = el('ul', { class: `menu ${cols === 2 ? 'cols2' : ''} ${fit ? 'fit' : ''} ${className}`, role: 'listbox' });

const self = this;



this.handler = { onNav: (a, rep) => this.nav(a, rep), pad: true, el: this.root, menu: this, onGone: () => { this.active = false; }, get yKey() { return !!(self.onLong || self.onY); }, get lr() { return !!self.onLR; } };
this.active = false;
this.render();
}

setItems(items, keepIdx = true) {
this.items = items;
this.disarm();
if (!keepIdx || this.idx >= items.length || items[this.idx]?.header) this.idx = Math.max(0, items.findIndex((i) => !i.disabled && !i.header));
this.render();
}

render() {
this.root.innerHTML = '';
this.items.forEach((it, i) => {
if (it.header) {
this.root.append(el('li', { class: `hdr ${it.cls || ''}`, role: 'presentation', text: it.label }));
return;
}
const li = el('li', {
class: `item ${i === this.idx ? 'sel' : ''} ${it.disabled ? 'dis' : ''} ${it.cls || ''}`,
role: 'option',
title: it.title || null,
onclick: (e) => {
e.stopPropagation();
this.tap(i, e);
},


onpointerdown: (e) => { if (this.onLong) this.longStart(e, i); },
oncontextmenu: (e) => { if (this.onLong) e.preventDefault(); },


onmousemove: (e) => {
if (!e.movementX && !e.movementY) return;
if (this.idx !== i) {
this.idx = i;
this.updateSel();
this.onMove?.(this.items[i], i);
}
},
});
const lab = el('span', { class: 'l' });
if (it.html) lab.innerHTML = it.html;
else lab.textContent = it.label;
if (it.face) {
lab.classList.add('wf');
lab.prepend(el('img', { class: 'face', src: it.face, alt: '' }));
}
li.append(lab);
if (it.right !== undefined && it.right !== null && it.right !== '') li.append(el('span', { class: `r ${it.rightCls || ''}`, text: it.right }));
this.root.append(li);
});

if (this.back && this.onCancel) {
this.root.append(el('li', {
class: 'backchip',
role: 'button',
'aria-label': this.back,
text: this.back === '閉じる' ? '✕ 閉じる' : `← ${this.back}`,
onclick: (e) => {
e.stopPropagation();
this.cancel();
},
}));
}
this.scrollToSel();


if (this.fitText) {
requestAnimationFrame(() => this.fit());
document.fonts?.ready?.then(() => this.fit());
}
}


tap(i, e = null) {
const it = this.items[i];
if (!it || it.header) return;

if (tapStopped(this.root, e)) return;
const moved = this.idx !== i;
if (this.list && !ListMenu.tapOnce) {

if (this.armed === i && !moved) {
this.disarm();
this.choose();
return;
}
this.idx = i;
this.armed = i;
this.updateSel();
if (moved) this.onMove?.(it, i);
this.sound?.('cursor');
if (!it.disabled) showTapHint(this);
return;
}
this.idx = i;
this.render();

if (moved) this.onMove?.(this.items[i], i);
if (moved && this.tapConfirm) {
this.sound?.('cursor');
return;
}
this.choose();
}


disarm() {
this.armed = -1;
hideTapHint(this);
}



fit() {
const range = document.createRange();
for (const lab of this.root.querySelectorAll('.item > .l')) {
lab.style.fontSize = '';
const box = lab.clientWidth;
if (!box) continue;
const need = () => { range.selectNodeContents(lab); return range.getBoundingClientRect().width; };
let k = 1;
while (need() > box - 0.5 && k > 0.6) {
k -= 0.05;
lab.style.fontSize = `${k.toFixed(2)}em`;
}
}
}


longStart(e, i) {
if (e.button > 0 || this.items[i]?.header) return;
clearTimeout(this.longT);
const x0 = e.clientX, y0 = e.clientY;
const off = () => {
removeEventListener('pointermove', move);
removeEventListener('pointerup', stop);
removeEventListener('pointercancel', stop);
};
const stop = () => { clearTimeout(this.longT); off(); };
const move = (ev) => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) stop(); };
addEventListener('pointermove', move);
addEventListener('pointerup', stop);
addEventListener('pointercancel', stop);
this.longT = setTimeout(() => {
off();
if (!this.active || this.pressing || !this.root.isConnected) return;

const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
const release = () => {
removeEventListener('pointerup', release);
removeEventListener('pointercancel', release);
addEventListener('click', swallow, { capture: true, once: true });
setTimeout(() => removeEventListener('click', swallow, { capture: true }), 500);
};
addEventListener('pointerup', release);
addEventListener('pointercancel', release);
this.fireLong(i);
}, ListMenu.LONG_MS);
}

fireLong(i = this.idx) {
const it = this.items[i];
if (!this.onLong || !it || it.header) return;
if (this.idx !== i) {
this.idx = i;
this.updateSel();
this.onMove?.(it, i);
}
this.sound?.('cursor');
this.onLong(it, i);
}

cancel() {
if (!this.onCancel) return;
this.sound?.('cancel');
this.onCancel();
}

updateSel() {
[...this.root.children].forEach((li, i) => li.classList.toggle('sel', i === this.idx));
this.scrollToSel();
}

scrollToSel() {
const li = this.root.children[this.idx];
if (!li || !li.scrollIntoView) return;
markProgScroll();


let mt = parseFloat(getComputedStyle(li).scrollMarginTop) || 0;


const chip = this.root.lastElementChild;
const sticky = chip?.classList.contains('backchip') && getComputedStyle(chip).position === 'sticky' ? chip : null;
if (mt > 0 || sticky) {
let sc = li.parentElement;
while (sc && !(sc.scrollHeight > sc.clientHeight && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
if (sc) {
const top0 = sc.getBoundingClientRect().top + sc.clientTop;
if (sticky) {

const cs = getComputedStyle(sticky);
const gap = Math.max(parseFloat(cs.marginBottom) || 0, (parseFloat(cs.fontSize) || 16) * 0.4);
mt = Math.max(mt, sticky.getBoundingClientRect().bottom - top0 + gap);
}
const top = li.getBoundingClientRect().top - top0;
if (top < mt) {
sc.scrollTop += top - mt;
return;
}
}
}
li.scrollIntoView({ block: 'nearest' });
}

get current() { return this.items[this.idx]; }

focus() {
if (!this.active) {
this.input.push(this.handler);
this.active = true;
}
this.onMove?.(this.current, this.idx);
}

blur() {
this.disarm();
if (this.active) {
this.input.pop(this.handler);
this.active = false;
}
}


visualCols() {
if (this.cols > 1) return this.cols;
const lis = [...this.root.children].filter((li) => li.classList.contains('item'));
if (lis.length < 2 || !lis[0].offsetParent) return 1;
const top = lis[0].offsetTop;
let n = 0;
for (const li of lis) {
if (Math.abs(li.offsetTop - top) > 3) break;
n++;
}
return Math.max(1, n);
}



gridRows() {
const lis = [...this.root.children];
const rows = [];
this.items.forEach((it, i) => {
const li = lis[i];
if (it.header || !li?.offsetParent) return;
const row = rows.find((r) => Math.abs(r.y - li.offsetTop) <= 3);
const p = { i, x: li.offsetLeft + li.offsetWidth / 2 };
if (row) row.list.push(p);
else rows.push({ y: li.offsetTop, list: [p] });
});
rows.sort((p, q) => p.y - q.y);
for (const r of rows) r.list.sort((p, q) => p.x - q.x);
return rows;
}


atEdge(d, cols = this.cols) {
if (cols <= 1 && !this.items.some((it) => it.header)) {

const lis = [...this.root.children].filter((li) => li.classList.contains('item'));
if (!lis[0]?.offsetParent) return true;
}
const rows = this.gridRows();
const r = rows.find((row) => row.list.some((p) => p.i === this.idx));
if (r) {
const k = r.list.findIndex((p) => p.i === this.idx);
return d < 0 ? k === 0 : k === r.list.length - 1;
}
if (cols <= 1) return true;
const k = this.idx % cols;
return d < 0 ? k === 0 : k === cols - 1 || this.idx === this.items.length - 1;
}



pageTarget(d) {
const n = this.items.length;
if (!n) return this.idx;

if (this.items.some((it) => it.header)) return this.pageTargetRows(d);
const cols = Math.max(1, this.visualCols());
const rows = this.pageRows();
const block = rows * cols;
const col = this.idx % cols;
let to = this.idx + d * block;
if (to > n - 1) {

const lastRow = Math.floor((n - 1) / cols);
to = Math.min(n - 1, lastRow * cols + col);
} else if (to < 0) to = col;
return to;
}


pageRows() {
const lis = [...this.root.children].filter((li) => li.classList.contains('item'));
if (!lis[0]?.offsetParent) return 1;
const top = lis[0].offsetTop;
const next = lis.find((li) => li.offsetTop - top > 3);
const pitch = next ? next.offsetTop - top : lis[0].offsetHeight;
return Math.max(1, Math.floor((this.viewH() + 2) / Math.max(1, pitch)));
}



viewH() {
const sc = this.scrollBox();
if (sc === this.root) return this.root.clientHeight;
let h = Math.min(this.root.clientHeight, sc.clientHeight);

const li = [...this.root.children].find((e) => e.classList?.contains('item'));
if (li && typeof getComputedStyle === 'function') {
const cs = getComputedStyle(li);
h = Math.min(h, sc.clientHeight - (parseFloat(cs.scrollMarginTop) || 0) - (parseFloat(cs.scrollMarginBottom) || 0));
}
return Math.max(1, h);
}


scrollBox() {
const r = this.root;
if (r.scrollHeight - r.clientHeight > 2) return r;
try { return scrollerOf(r) || r; } catch { return r; }
}


listScrolls() {
const r = this.root;
if (!(r.clientHeight > 0)) return false;
if (r.scrollHeight - r.clientHeight > 2) return true;
const sc = this.scrollBox();
if (sc === r) return false;
if (r.offsetHeight > sc.clientHeight + 2) return true;

return sc.scrollHeight - sc.clientHeight > 2 && r.offsetHeight > this.viewH() + 2;
}


pageTargetRows(d) {
const rows = this.gridRows();
const r = rows.findIndex((row) => row.list.some((p) => p.i === this.idx));
if (r < 0) return this.idx;

const pitch = rows.slice(1).reduce((p, row, i) => Math.min(p, row.y - rows[i].y), Infinity);
const vis = Number.isFinite(pitch) ? Math.max(1, Math.floor((this.viewH() + 2) / Math.max(1, pitch))) : 1;
const t = Math.max(0, Math.min(rows.length - 1, r + d * vis));
const x = rows[r].list.find((p) => p.i === this.idx).x;
return rows[t].list.reduce((p, q) => (Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p)).i;
}




gridPageTarget(rows, r, k, d) {
const pitch = rows.slice(1).reduce((p, row, i) => Math.min(p, row.y - rows[i].y), Infinity);
const vis = Number.isFinite(pitch) ? Math.max(1, Math.floor((this.viewH() + 2) / Math.max(1, pitch))) : 1;
let t = Math.max(0, Math.min(rows.length - 1, r + d * vis));
while (t !== r && rows[t].list.length <= k) t -= d;
return rows[t].list[k]?.i ?? this.idx;
}



gridMove(a, go) {
const rows = this.gridRows();
const r = rows.findIndex((row) => row.list.some((p) => p.i === this.idx));
if (r < 0) return false;
const k = rows[r].list.findIndex((p) => p.i === this.idx);
if (a === 'up' || a === 'down') {


const t = (r + (a === 'up' ? -1 : 1) + rows.length) % rows.length;
const x = rows[r].list[k].x;
const best = rows[t].list.reduce((p, q) => (Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p));
if (best.i !== this.idx) go(best.i);
return true;
}
const d = a === 'left' ? -1 : 1;
const nb = rows[r].list[k + d];

if (nb) { go(nb.i); return true; }

this.pageJump(d, this.gridPageTarget(rows, r, k, d));
return true;
}


pageInfo() {
const box = this.root;
return {
scroll: box.scrollHeight - box.clientHeight > 2,
prev: this.pageTarget(-1) !== this.idx,
next: this.pageTarget(1) !== this.idx,
};
}


pageJump(d, to = this.pageTarget(d)) {
if (to === this.idx) {
this.sound?.('buzz');
return false;
}
const box = this.root;
const li0 = box.children[this.idx];
const li1 = box.children[to];


markProgScroll();
if (li0 && li1) (box.scrollHeight - box.clientHeight > 2 ? box : this.scrollBox()).scrollTop += li1.offsetTop - li0.offsetTop;
this.disarm();
this.idx = to;
this.sound?.('cursor');
this.updateSel();
this.onMove?.(this.current, this.idx);
return true;
}


previewBox() {
const p = typeof this.preview === 'function' ? this.preview() : this.preview;
return p || findPreview(this.root);
}


autoTab(d) {
return clickTab(this.root.closest?.('.panel') || this.root.parentElement, d);
}

nav(a, rep = false) {
const n = this.items.length;
const pad = this.input?.via === 'pad';


if (a === 'l' || a === 'r') {
const d = a === 'l' ? -1 : 1;
const f = pad ? this.onTab || this.onLR : this.onLR || this.onTab;
if (f) f(d);
else if (pad) this.autoTab(d);
return;
}

if (a === 'l2' || a === 'r2') {
const d = a === 'l2' ? -1 : 1;
if (this.onWide) return this.onWide(d);
const box = wideOf(this.previewBox()) || wideOf(findPreview(this.root, true));
if (box) wideScroll(box, d);
return;
}

if (a === 'toggle') {
if (this.onToggle && n && !this.current?.header) this.onToggle(this.current, this.idx);
return;
}

if (a === 'pup' || a === 'pdown') {
const d = a === 'pup' ? -1 : 1;
if (this.onPreview) return this.onPreview(d, rep);
const box = this.previewBox();
if (box) previewScroll(box, d, rep);
return;
}
if (!n && a !== 'b') return;
const arrow = ['up', 'down', 'left', 'right'].includes(a);
const hdr = arrow && this.items.some((it) => it.header);
const cols = arrow && !hdr ? this.visualCols() : this.cols;
const go = (i) => {
this.disarm();
this.idx = i;
this.sound?.('cursor');
this.updateSel();
this.onMove?.(this.current, this.idx);
};
const step = (d) => {
let i = this.idx;
for (let k = 0; k < n; k++) {
i = (i + d + n) % n;
if (!this.items[i].header) break;
}
go(i);
};

if (pad && arrow && !this.sideKeys && !this.current?.side) {
const horiz = a === 'left' || a === 'right';
const multi = hdr ? this.gridRows().some((row) => row.list.length > 1) : cols > 1;
const scrolls = this.listScrolls();
if (horiz && !(multi && scrolls)) {

if (!multi) {
this.pageJump(a === 'left' ? -1 : 1);
return;
}

return step(a === 'left' ? -1 : 1);
}


if (multi && (scrolls || !horiz) && this.gridMove(a, go)) return;
}

if (hdr) {
const rows = this.gridRows();
const r = rows.findIndex((row) => row.list.some((p) => p.i === this.idx));
if (r >= 0 && rows.some((row) => row.list.length > 1)) {
if ((a === 'left' || a === 'right') && this.onSide && this.atEdge(a === 'left' ? -1 : 1)) return this.onSide(a === 'left' ? -1 : 1);
if (a === 'left' || a === 'right') return step(a === 'left' ? -1 : 1);
const x = rows[r].list.find((p) => p.i === this.idx).x;
const to = rows[(r + (a === 'up' ? -1 : 1) + rows.length) % rows.length].list;
const best = to.reduce((p, q) => (Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p));
return go(best.i);
}
}

if (a === 'y' && this.onY) return this.onY(this.current, this.idx);

if ((a === 'left' || a === 'right') && this.onSide && this.atEdge(a === 'left' ? -1 : 1, cols)) return this.onSide(a === 'left' ? -1 : 1);
switch (a) {
case 'up': step(-cols); break;
case 'down': step(cols); break;
case 'left': if (cols > 1) step(-1); else this.onSide?.(-1); break;
case 'right': if (cols > 1) step(1); else this.onSide?.(1); break;
case 'a': this.choose(); break;
case 'b': this.cancel(); break;
case 'y': this.fireLong(); break;
default:
}
}

choose() {
const it = this.current;
if (!it || this.pressing) return;
this.disarm();
if (it.disabled) {
this.sound?.('buzz');
return;
}
this.sound?.('confirm');
if (!this.press) {
this.onSelect?.(it, this.idx);
return;
}
const idx = this.idx;
const li = this.root.children[idx];
li?.classList.add('press');
this.pressing = true;
setTimeout(() => {
this.pressing = false;
li?.classList.remove('press');

if (this.active) this.onSelect?.(it, idx);
}, this.press);
}
}


ListMenu.LONG_MS = 500;



export function tapOncePref() {
try { return localStorage.getItem('kizuna_tap1') === '1'; } catch { return false; }
}
export function setTapOncePref(on) {
ListMenu.tapOnce = !!on;
try { localStorage.setItem('kizuna_tap1', on ? '1' : ''); } catch { /* */ }
}
ListMenu.tapOnce = tapOncePref();




export const TAP = { SCROLL_STOP_MS: 160, DRAG_PX: 12, PROG_MS: 120, last: new WeakMap(), prog: 0, down: null };
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export function markProgScroll() { TAP.prog = now(); }
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
document.addEventListener('scroll', (ev) => {
if (now() - TAP.prog < TAP.PROG_MS) return;
if (ev.target && ev.target !== document) TAP.last.set(ev.target, now());
}, { capture: true, passive: true });
document.addEventListener('pointerdown', (ev) => {
TAP.down = { x: ev.clientX, y: ev.clientY, t: now(), target: ev.target };
}, { capture: true, passive: true });
}



export function tapStopped(root, e) {
const d = TAP.down;
if (!d || !e || !root) return false;
if (typeof e.clientX === 'number' && e.detail !== 0 && Math.hypot(e.clientX - d.x, e.clientY - d.y) > TAP.DRAG_PX) return true;
for (let n = root; n && n.nodeType === 1; n = n.parentElement) {
const t = TAP.last.get(n);
if (t === undefined) continue;

if (t > d.t - TAP.SCROLL_STOP_MS) return true;
}
return false;
}


let hintEl = null;
let hintOwner = null;
let hintTimer = 0;
export const TAP_HINT = 'もう一度タップで決定';
function showTapHint(menu) {
if (typeof document === 'undefined' || !document.body || !menu.root?.getBoundingClientRect) return;
if (!hintEl) hintEl = el('div', { class: 'tap-hint', role: 'status', 'aria-live': 'polite', text: TAP_HINT });
if (!hintEl.isConnected) document.body.append(hintEl);
hintOwner = menu;
const box = scrollerOf(menu.root) || menu.root;
const r = box.getBoundingClientRect();
const vh = innerHeight || r.bottom;
hintEl.style.left = `${Math.round(r.left + r.width / 2)}px`;

hintEl.style.top = `${Math.round(Math.min(r.bottom, vh - 14))}px`;
hintEl.classList.add('on');
clearTimeout(hintTimer);
hintTimer = setTimeout(() => hideTapHint(menu), 2600);
}
function hideTapHint(menu) {
if (!hintEl || (menu && hintOwner && hintOwner !== menu)) return;
hintEl.classList.remove('on');
hintOwner = null;
}





export function padScroll(menu, { ys = null, xs = null } = {}) {
const nav = menu.nav.bind(menu);
menu.nav = (a, rep) => {

if (a === 'pup' || a === 'pdown' || a === 'l2' || a === 'r2') {
const tate = a === 'pup' || a === 'pdown';
const t = tate ? ys : xs;
const box = typeof t === 'function' ? t() : t;
if (box) {
if (tate) previewScroll(box, a === 'pup' ? -1 : 1, rep);
else wideScroll(box, a === 'l2' ? -1 : 1);
}
return undefined;
}
const d = { up: -1, down: 1, left: -1, right: 1 }[a];
const tate = a === 'up' || a === 'down';
const t = tate ? ys : xs;
const box = typeof t === 'function' ? t() : t;
if (d && box && scrollStep(box, tate, d, rep)) return;
return nav(a, rep);
};
return menu;
}


export function scrollStep(box, tate, d, rep = false) {
const max = tate ? box.scrollHeight - box.clientHeight : box.scrollWidth - box.clientWidth;
if (!(max > 1)) return false;
const k = tate ? 'scrollTop' : 'scrollLeft';
markProgScroll();
const step = Math.max(40, (tate ? box.clientHeight : box.clientWidth) * (rep ? 0.25 : 0.4));
box[k] = Math.max(0, Math.min(max, (box[k] || 0) + d * step));
return true;
}



export function moreMark(box) {
if (!box?.classList) return;
const f = () => box.classList.toggle('more', box.scrollHeight - box.clientHeight - box.scrollTop > 2);
if (!box.moreBound && box.addEventListener) {
box.moreBound = true;
box.addEventListener('scroll', f, { passive: true });
}
f();
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(f);
}



const PREVIEW_SEL = '[data-preview], .detail, .item-detail, .eq-compare, .ct-info, .b-info, .fav-info, .pb-detail, .win.main';


export function findPreview(node, wide = false) {
if (!node || typeof document === 'undefined') return null;
let a = node.parentElement;
for (let k = 0; a && k < 8 && a !== document.body; k++, a = a.parentElement) {

if (typeof a.querySelectorAll !== 'function' || a.id === 'ui') break;
const list = [...a.querySelectorAll(PREVIEW_SEL)].filter((e) => e !== node && !e.contains?.(node) && !node.contains?.(e) && e.offsetParent !== null);
list.sort((p, q) => (q.hasAttribute?.('data-preview') ? 1 : 0) - (p.hasAttribute?.('data-preview') ? 1 : 0));
const ok = list.find((e) => (wide ? !!wideOf(e) : e.scrollHeight - e.clientHeight > 1));
if (ok) return ok;
if (a.classList?.contains('panel')) break;
}
return null;
}


export function wideOf(box) {
if (!box || typeof getComputedStyle !== 'function') return null;
if (box.scrollWidth - box.clientWidth > 1 && /auto|scroll/.test(getComputedStyle(box).overflowX)) return box;
for (const e of box.querySelectorAll?.('*') || []) {
if (e.scrollWidth - e.clientWidth > 1 && e.offsetParent !== null && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e;
}
return null;
}


export function previewScroll(box, d, rep = false) {
const max = box.scrollHeight - box.clientHeight;
if (!(max > 1)) return false;
markProgScroll();
const h = box.clientHeight;
const step = rep ? Math.max(14, h * 0.07) : Math.max(40, h * 0.3);
box.scrollTop = Math.max(0, Math.min(max, (box.scrollTop || 0) + d * step));
return true;
}


export function wideScroll(box, d) {
const max = box.scrollWidth - box.clientWidth;
if (!(max > 1)) return false;
markProgScroll();
box.scrollLeft = Math.max(0, Math.min(max, (box.scrollLeft || 0) + d * Math.max(60, box.clientWidth * 0.6)));
return true;
}


export function clickTab(scope, d) {
if (!scope?.querySelectorAll) return false;
const tabs = [...scope.querySelectorAll('[role="tab"]')].filter((e) => !e.disabled && e.offsetParent !== null);
if (tabs.length < 2) return false;
const i = tabs.findIndex((e) => e.classList.contains('sel') || e.classList.contains('on') || e.getAttribute('aria-selected') === 'true');
const to = tabs[((i < 0 ? (d > 0 ? -1 : 0) : i) + d + tabs.length) % tabs.length];
to.click();
return true;
}


export function scrollerOf(node) {
for (let e = node; e && e !== document.body; e = e.parentElement) {
if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e;
}
return null;
}


export function toast(text, ms = 3200) {
const box = document.getElementById('toast');
const t = el('div', { class: 'win t', text });
box.append(t);
setTimeout(() => t.remove(), ms);
}


export function askText(input, { title, placeholder = '', max = 40, initial = '', numeric = false } = {}) {
return new Promise((resolve) => {
const ui = document.getElementById('ui');

const back = el('div', { class: 'modal-back', onclick: () => field.blur() });
const field = el('input', { class: 'textin', type: 'text', maxlength: String(max), placeholder, value: initial, inputmode: numeric ? 'numeric' : null, autocomplete: 'off', enterkeyhint: 'done' });
const done = (v) => {
input.pop(h);
back.remove();
box.remove();
resolve(v);
};
const ok = el('button', { class: 'btn primary', text: '決定', onclick: () => done(field.value.trim()) });
const cancel = el('button', { class: 'btn', text: 'やめる', onclick: () => done(null) });

let pad = false;
try { pad = [...(globalThis.navigator?.getGamepads?.() || [])].some((p) => p?.connected); } catch { /* */ }

const sound = (x) => { try { globalThis.__game?.audio?.sfx?.(x); } catch { /* */ } };
const kp = pad ? kanaPad(field, { max, numeric, onDone: (v) => done(v), sound }) : null;
const box = el('div', { class: `win panel center-panel ${kp ? 'has-kpad' : ''}` },
el('h2', { text: title }),
field,
kp ? el('div', { class: 'small muted', style: { marginTop: '0.3em' }, text: 'コントローラー：十字キーで選んでAで入れる・Bで1字けす' }) : null,
kp ? kp.root : null,
kp ? null : el('div', { class: 'row end', style: { marginTop: '0.6em' } }, cancel, ok));
field.addEventListener('keydown', (e) => {
if (e.key === 'Enter' && !e.isComposing) done(field.value.trim());
if (e.key === 'Escape') done(null);
});


const h = { onNav: (a) => {
if (kp) {

if (document.activeElement !== field || !['a', 'b'].includes(a)) { kp.nav(a); return; }
}
if (a === 'a') done(field.value.trim()); else if (a === 'b') done(null);
} };
input.push(h);
ui.append(back, box);

if (!kp) setTimeout(() => field.focus(), 30);
});
}



export const CONFIRM_Z = 20;
export function confirmBox(input, text, yes = 'はい', no = 'いいえ', sound) {
return new Promise((resolve) => {
const ui = document.getElementById('ui');
const back = el('div', { class: 'modal-back', style: { zIndex: CONFIRM_Z }, onclick: () => finish(false) });
const menu = new ListMenu(input, {
items: [{ label: yes, value: true }, { label: no, value: false }],
sound,
back: null,
onSelect: (it) => finish(it.value),
onCancel: () => finish(false),
});
const box = el('div', { class: 'win panel center-panel', style: { width: 'min(90vw, 520px)', zIndex: CONFIRM_Z + 1, background: 'var(--win-solid)' } }, el('div', { style: { whiteSpace: 'pre-line', marginBottom: '0.5em' }, text }), menu.root);
const finish = (v) => {
menu.blur();
back.remove();
box.remove();
resolve(v);
};
ui.append(back, box);
menu.focus();
});
}


export function bar(ratio, cls = '') {
const r = Math.max(0, Math.min(1, ratio || 0));
return el('div', { class: `bar ${cls} ${r < 0.26 && !cls.includes('mp') ? 'low' : ''}` }, el('i', { style: { width: `${Math.round(r * 100)}%` } }));
}
