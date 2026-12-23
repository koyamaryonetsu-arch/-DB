







import { R86A_JOBS } from '../shared/battle-r86a.js?v=bcf5f347c9f8';
import { ELEMENT_NAMES } from '../shared/data/abilities.js?v=bcf5f347c9f8';

const CSS = `
.b-mem .sts .bm.tame86 { color: #fff4f0; background: rgba(220, 40, 40, 0.35); font-weight: bold; }
.b-mem .sts .bm.kizuna86 { color: #ffffff; background: rgba(255, 255, 255, 0.2); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r86a-css')) {
const s = document.createElement('style');
s.id = 'r86a-css';
s.textContent = CSS;
document.head.append(s);
}
export const R86A_CLIENT_JOBS = R86A_JOBS;


export function r86aMarks(a) {
const out = [];
if (!a?.alive) return out;
if (a.r86aTame > 0) out.push({ text: `ためた力${a.r86aTame}`, cls: 'tame86' });
if (a.r86aKizuna) out.push({ text: `きずな${a.r86aKizuna}`, cls: 'kizuna86' });
if (a.r86aGuard) out.push({ text: 'みんなを守る', cls: 'up' });
return out;
}


export function r86aPresent(view, ev, hitDelay = 0) {
const g = view.game;

const bu = ev.r86aBurst;
if (bu?.targets?.length) {
const pts = bu.targets.map((id) => view.c.get(id)).filter(Boolean).map((c) => view.center(c)).filter(Boolean);
if (pts.length) view.fx.play('r86a_burst', pts, 'wind', { fromAlly: true });
view.banner(bu.tame > 0 ? `ためた力${bu.tame}を、風にして返した！` : 'きずなの風！', 'combo');
g.audio.sfx('crit');
}
if (ev.r86aSigSet) view.banner('みんなを守る！（次の番に風で返す）', 'combo');

for (const id of Object.keys(ev.r86aStored || {})) view.fx.at(Math.max(0, hitDelay), () => { if (!view.destroyed) view.glowStatus(id, '#ff6a5a'); });
const by = ev.r86aCover?.by || ev.r86aCovers?.[0]?.by;
if (by) {
const who = view.c.get(by)?.name || '';
view.fx.at(Math.max(0, hitDelay - 120), () => { if (!view.destroyed) view.banner(`${who}が、仲間をかばった！`, 'combo'); });
}

const els = ev.r86aDual?.els;
const uniq = [...new Set(els || [])];
if (uniq.length > 1) {
view.fx.at(Math.max(0, hitDelay - 60), () => { if (!view.destroyed) view.banner(`${uniq.map((el) => ELEMENT_NAMES[el]).join('と')}の刀！`, 'combo'); });
}
}
