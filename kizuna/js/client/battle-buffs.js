





import { el } from './ui/dom.js?v=a8f9a6908581';
import { buffMarks, regenMark, statusNames } from './ui/info.js?v=a8f9a6908581';

import { r82aMarks } from './battle-r82a.js?v=a8f9a6908581';

import { r82bMarks } from './battle-r82b.js?v=a8f9a6908581';

import { r83bMarks } from './battle-r83b.js?v=a8f9a6908581';

import { r83aMarks, paintPlanMarks } from './battle-r83a.js?v=a8f9a6908581';

import { r84bMarks, paintFormMarks } from './battle-r84b.js?v=a8f9a6908581';

import { r84aMarks } from './battle-r84a.js?v=a8f9a6908581';

import { r85bMarks } from './battle-r85b.js?v=a8f9a6908581';

import { r85aMarks } from './battle-r85a.js?v=a8f9a6908581';

import { r86aMarks } from './battle-r86a.js?v=a8f9a6908581';

import { r88mMarks } from './battle-r88m.js?v=a8f9a6908581';

import { kiMarks } from './battle-ki.js?v=a8f9a6908581';

import { stateMarks, hidesEva, R134_COLORS } from './battle-state-r134.js?v=a8f9a6908581';
import { BUFF_MARKS } from '../shared/buff-acts.js?v=a8f9a6908581';

const CSS = `
.b-mem .sts .bm { display: inline-block; font-size: 0.92em; line-height: 1.15; padding: 0 0.25em; margin: 0 0.2em 0.1em 0; border-radius: 4px; white-space: nowrap; border: 1px solid currentColor; }
.b-mem .sts .bm.up { color: #ffd66b; background: rgba(255, 170, 40, 0.16); }
.b-mem .sts .bm.dn { color: #9ec4ff; background: rgba(80, 120, 255, 0.18); }
.b-mem .sts .bm.rg { color: #8ff0a8; background: rgba(60, 200, 110, 0.16); }
.b-mem .sts .bm.cv { color: #e8c8ff; background: rgba(170, 110, 255, 0.16); }
.b-mem .sts .st { margin-right: 0.3em; }
.menu .tag.slv { color: #8ff0a8; font-size: 0.62em; }
@media (max-aspect-ratio: 1/1) {
  .b-mem .sts .bm { font-size: 0.86em; padding: 0 0.15em; margin-right: 0.12em; }
}
@media (orientation: landscape) and (max-height: 500px) {
  .b-mem .sts .bm { font-size: 0.86em; padding: 0 0.15em; margin-right: 0.12em; }
}
`;
if (typeof document !== 'undefined' && !document.getElementById('r38-buff-css')) {
const s = document.createElement('style');
s.id = 'r38-buff-css';
s.textContent = CSS;
document.head.append(s);
}


export function unitMarks(a) {

const evaMk = hidesEva(a) ? BUFF_MARKS.eva : null;
const out = buffMarks(a.buffs, a.buffLeft).filter((m) => !(evaMk && m.up && m.text.startsWith(evaMk))).map((m) => ({ text: m.text, cls: m.up ? 'up' : 'dn' }));
if (a.regen) out.push({ text: regenMark(a.regen), cls: 'rg' });
if (a.covering && a.side === 'ally') out.push({ text: `かばう${Number.isFinite(a.coverLeft) ? a.coverLeft : ''}`, cls: 'cv' });
out.push(...r82aMarks(a));
out.push(...r82bMarks(a));
out.push(...r83bMarks(a));
out.push(...r83aMarks(a));
out.push(...r84bMarks(a));
out.push(...r84aMarks(a));
out.push(...r85bMarks(a));
out.push(...r85aMarks(a));
out.push(...r86aMarks(a));
out.push(...r88mMarks(a));
out.push(...kiMarks(a));
out.push(...stateMarks(a));
return firstMarks(out);
}


const FIRST = ['tg', 'chg', 'cn'];
const firstMarks = (list) => {
const rank = (m) => { const i = FIRST.indexOf(m.cls); return i < 0 ? FIRST.length : i; };
return list.map((m, i) => ({ m, i })).sort((x, y) => rank(x.m) - rank(y.m) || x.i - y.i).map((x) => x.m);
};


export function fillStatusRow(box, a) {
box.replaceChildren();
if (!a.alive) {
box.textContent = '死んでいる';
return;
}
const st = [a.defending ? '防御' : '', statusNames(a.status)].filter(Boolean).join(' ');
if (st) box.append(el('span', { class: 'st', text: st }));
for (const m of unitMarks(a)) box.append(el('span', { class: `bm ${m.cls}`, text: m.text }));

for (const sp of box.querySelectorAll('.bm.tm')) sp.style.setProperty('--tm', unitMarks(a).find((m) => m.cls === 'tm')?.color || '');

paintPlanMarks(box, a);

paintFormMarks(box, a);
}



const COLORS = { up: ['#3a2406', '#ffd66b'], dn: ['#0c1a3a', '#9ec4ff'], rg: ['#0a2a16', '#8ff0a8'], cv: ['#22103a', '#e8c8ff'], ...R134_COLORS };
export function drawEnemyMarks(x, m, c, bottom, { below = 0, rows: maxRows = 2 } = {}) {
if (!c.alive || c.dead > 0 || c.burrow) return;
const marks = unitMarks(c);
if (!marks.length) return;
x.save();

x.globalCompositeOperation = 'source-over';
x.shadowBlur = 0;
x.shadowColor = 'transparent';
x.filter = 'none';
x.textAlign = 'left';
x.imageSmoothingEnabled = true;
x.font = 'bold 7px "M PLUS 1p", "KizunaDot", sans-serif';
x.textBaseline = 'middle';
const h = 8, gap = 1.5;
const widths = marks.map((k) => Math.ceil(x.measureText(k.text).width) + 3);


const need2 = marks.slice(0, 2).every((k) => FIRST.includes(k.cls)) && marks.length > 1 ? widths[0] + gap + widths[1] : 0;
const room = Math.max(m.w + 10, 34, need2);
const rows = [[]];
let used = 0, shown = 0;
for (let i = 0; i < marks.length; i++) {
if (rows[rows.length - 1].length && used + widths[i] > room) {
if (rows.length >= maxRows) break;
rows.push([]);
used = 0;
}
rows[rows.length - 1].push(i);
used += widths[i] + gap;
shown++;
}
const more = shown < marks.length;
const top = Math.min(bottom - h * rows.length - gap * (rows.length - 1), Math.round(m.y + m.h + 1.5 + below));
rows.forEach((row, r) => {
const last = r === rows.length - 1;
const total = row.reduce((sum, i) => sum + widths[i] + gap, 0) - gap + (last && more ? 7 : 0);
let px = Math.round(m.x + m.w / 2 - total / 2);
const py = top + r * (h + gap);
for (const i of row) {
const [bg, fg] = COLORS[marks[i].cls] || COLORS.up;
x.globalAlpha = 0.85;
x.fillStyle = bg;
x.fillRect(px, py, widths[i], h);
x.globalAlpha = 1;
x.strokeStyle = fg;
x.lineWidth = 0.6;
x.strokeRect(px + 0.3, py + 0.3, widths[i] - 0.6, h - 0.6);
x.fillStyle = fg;
x.fillText(marks[i].text, px + 1.5, py + h / 2 + 0.3);
px += widths[i] + gap;
}
if (last && more) {
x.fillStyle = '#ffffff';
x.fillText('…', px, py + h / 2);
}
});
x.restore();
}
