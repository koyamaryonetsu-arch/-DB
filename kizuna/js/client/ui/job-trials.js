


import { el } from './dom.js?v=920969a41edb';
import { JOBS, JOB_MAX_LEVEL } from '../../shared/data/jobs.js?v=920969a41edb';
import { jobProgress } from '../../shared/stats.js?v=920969a41edb';
import { trialState, trialName, jobTitle, jobTopCap, PHANTOM_NAME } from '../../shared/data/job-trials.js?v=920969a41edb';
import { breakCount, breakText } from '../../shared/job-bonus.js?v=920969a41edb';
import { jobLabel } from '../../shared/job-label.js?v=920969a41edb';


export function jobLevelText(c, j) {
const pg = jobProgress(c, j);
const lv = c.jobs?.[j]?.lv || 1;
if (!pg.done) return { text: pg.cap > JOB_MAX_LEVEL ? `Lv${lv}/${pg.cap}（あと${pg.next}回）` : `Lv${lv}（あと${pg.next}回）`, cls: lv >= JOB_MAX_LEVEL ? 'gold' : '' };
if (lv <= JOB_MAX_LEVEL) return { text: `Lv${lv} ★マスター`, cls: 'gold' };
return { text: lv >= jobTopCap(j) ? `Lv${lv} ★極めた` : `Lv${lv} ★上限`, cls: 'gold' };
}



export function trialRow(c, j) {
const st = trialState(c, j);
if (j === c.job && st.canTake) return { name: trialName(j, st.next.n, c), text: `${PHANTOM_NAME}と戦える！（星の神殿の試練の番人へ）`, ready: true };
return null;
}


export function trialRows(c) {
if (!c || c.species || !c.job) return [];
return [trialRow(c, c.job)].filter(Boolean);
}


export function breakRowsOf(c) {
const out = [];
for (const [j, info] of Object.entries(c?.jobs || {})) {
const tr = breakCount(j, info);
if (tr) out.push({ job: j, name: jobLabel(j, c), text: breakText(j, tr) });
}
return out.sort((a, b) => (b.job === c.job) - (a.job === c.job));
}



export function trialStatusBox(c, self = true) {
if (!c || c.species || !JOBS[c.job]) return null;
const box = el('div', { class: 'job-trial-box', style: { marginTop: '0.4em' } });
const t = jobTitle(c);
if (t) box.append(el('div', { class: 'kv small' }, el('span', { class: 'k', text: '称号' }), el('span', { class: 'gold', text: t })));

for (const r of breakRowsOf(c)) box.append(el('div', { class: 'small job-break' }, el('span', { class: 'k', text: `${r.name}　` }), el('span', { class: 'good', text: r.text })));
for (const r of self ? trialRows(c) : []) box.append(el('div', { class: 'kv small' }, el('span', { text: r.name }), el('span', { class: r.ready ? 'good' : 'muted', text: r.text })));
return box.childNodes.length ? box : null;
}


export function trialQuestBox(c) {
const rows = trialRows(c);
if (!rows.length) return null;
const box = el('div');
box.append(el('h3', { style: { marginTop: '0.6em' }, text: '職業の試練' }));
for (const r of rows) box.append(el('div', { class: 'kv' }, el('span', {}, el('i', { class: `qdot ${r.ready ? 'ready' : 'sub'}` }), r.name), el('span', { class: r.ready ? 'good' : 'muted', text: r.text })));
return box;
}
