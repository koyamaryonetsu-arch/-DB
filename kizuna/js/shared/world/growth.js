







import { JOB_MAX_LEVEL } from '../data/jobs.js?v=fa5bfdad8296';
import { grantSum, masterShare, masterRate, rateNote, breakCount, fmtBonusList } from '../job-bonus.js?v=fa5bfdad8296';

import { titleFor, jobTopCap, jobLevelCap, TITLE_LEVELS } from '../data/job-trials.js?v=fa5bfdad8296';
import { ABILITIES } from '../data/abilities.js?v=fa5bfdad8296';
import { abilityFor } from '../ability-label.js?v=fa5bfdad8296';
import { jobLabel } from '../job-label.js?v=fa5bfdad8296';

export const GROW_STATS = ['maxHp', 'maxMp', 'str', 'def', 'agi', 'mag', 'heal'];
const SHORT = { maxHp: 'HP', maxMp: 'MP', str: '力', def: '守り', agi: '素早さ', mag: '魔力', heal: '回復' };
export const statShort = (k) => SHORT[k] || k;


export function learnName(id, who = null) {
const a = abilityFor(id, who);
if (!a) return '';
return a.kind === 'combo' ? `掛け合わせ技「${a.name}」` : a.name;
}






export function jobUpBonus(job, from, to, jn = job, tr = 0) {
if (to <= from) return { line: null, master: null };
if (from < JOB_MAX_LEVEL && to >= JOB_MAX_LEVEL) {
const t = fmtBonusList(masterShare(job, to, tr));
return { line: null, master: t ? `これからは、どの職業でも\n${t}（${rateNote(job, tr, jn)}）` : null };
}
const t = fmtBonusList(grantSum(job, from, to));
if (!t) return { line: null, master: null };
const r = masterRate(job, tr);
const where = to <= JOB_MAX_LEVEL ? `${jn}の時` : r >= 1 ? 'どの職業でも' : `${jn}の時。ほかの職業の時は${Math.round(r * 100)}%`;
return { line: `ボーナス：${t}（${where}）`, master: null };
}




export function growthSummary(name, ups = [], jups = [], who = null, opt = {}) {
const lines = [], notes = [];
if (!ups.length && !jups.length) return { lines, notes };
const gains = {}, learned = [];
for (const u of [...ups, ...jups]) {
for (const [k, v] of Object.entries(u.gains || {})) if (v > 0) gains[k] = (gains[k] || 0) + v;
for (const id of u.learned || []) if (ABILITIES[id] && !learned.includes(id)) learned.push(id);
}
const head = [];
if (ups.length) head.push(`Lv${ups[0].level - 1}→${ups[ups.length - 1].level}`);

const byJob = new Map();
for (const u of jups) {
const r = byJob.get(u.job) || { from: u.lv - 1, to: u.lv };
r.to = u.lv;
byJob.set(u.job, r);
}
const jn = (j) => jobLabel(j, who) || j;
for (const [job, r] of byJob) head.push(`${jn(job)}Lv${r.from}→${r.to}`);
const st = GROW_STATS.filter((k) => gains[k] > 0).map((k) => `${statShort(k)}+${gains[k]}`).join('　');
lines.push(`${name}　${head.join('　')}！${st ? `　${st}` : ''}`);

const masterText = {};
for (const [job, r] of byJob) {
const bb = jobUpBonus(job, r.from, r.to, jn(job), breakCount(job, who?.jobs?.[job]));
if (bb.line) lines.push(bb.line);
if (bb.master) masterText[job] = bb.master;
}
if (learned.length) lines.push(`覚えた：${learned.map((id) => learnName(id, who)).join('、')}`);
for (const u of jups) {

if (u.lv === JOB_MAX_LEVEL) notes.push(`★ ${name}は${jn(u.job)}をマスターした！${masterText[u.job] ? `\n${masterText[u.job]}` : ''}`);
if (TITLE_LEVELS.includes(u.lv)) {
const t = titleFor(u.job, u.lv, who);
if (t) notes.push(`★ ${name}は、称号「${t}」を手に入れた！`);
}

if (opt.self && who && u.lv >= JOB_MAX_LEVEL && u.lv < jobTopCap(u.job) && u.lv >= jobLevelCap(who, u.job)) {
notes.push(`☆ ${jn(u.job)}の職業レベルが、今の上限になった。\n（ルミナの町の神殿の「試練の番人」の試練で、上限を上げられる）`);
}
for (const id of u.unlocked || []) notes.push(`★ ${name}は${jn(id)}になれるようになった！（ルミナの町の神殿で転職できる）`);
for (const id of u.hinted || []) notes.push(`☆ 新しい職業「${jn(id)}」のヒントを見つけた！（神殿で見られる）`);
}
return { lines, notes };
}
