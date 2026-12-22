






const DMG = new Set(['phys', 'magic', 'drainHp', 'drainMp', 'mahouken', 'telegraph', 'goldThrow', 'gamble', 'fixed', 'allMp', 'gather', 'genki', 'destroy', 'deduce']);

const HEAL = new Set(['heal', 'revive', 'reviveAll', 'cure', 'mpHeal', 'regen']);

const BUFF = new Set(['buff', 'charge', 'cover', 'veil', 'veilCharge', 'reflect', 'stance', 'overtime']);

const DEBUFF = new Set(['debuff', 'status', 'dispel']);


export const SKILL_TABS = [
{ id: 'fav', label: '★', title: 'お気に入り' },
{ id: 'job', label: '今の職業', title: '今の職業' },
{ id: 'one', label: '攻撃1体', title: '攻撃（1体）' },
{ id: 'all', label: '攻撃全体', title: '攻撃（全体）' },
{ id: 'heal', label: '回復', title: '回復' },
{ id: 'buff', label: '強くする', title: '強くする' },
{ id: 'debuff', label: '弱くする', title: '弱くする・状態異常' },
{ id: 'other', label: 'そのほか', title: 'そのほか' },
];


const FOE = new Set(['enemy', 'group', 'enemies']);


function partKind(p, target) {
const t = p?.type;
if (!t) return null;
if (DMG.has(t)) return 'dmg';
if (HEAL.has(t)) return 'heal';
if (BUFF.has(t)) return 'buff';
if (DEBUFF.has(t)) return t === 'dispel' && !FOE.has(target) ? 'heal' : 'debuff';

if (t === 'atbSet') return FOE.has(target) ? 'debuff' : 'buff';
return null;
}


export function effectTab(ab) {
const e = ab?.effect;
if (!e) return 'other';
const target = ab.target;
const parts = e.type === 'multi' ? (e.parts || []) : [e];
const kinds = parts.map((p) => partKind(p, p.target || target));

if (kinds.includes('dmg')) {
if (target === 'enemy' && !e.random) return 'one';
if (FOE.has(target) || e.random) return 'all';
}
if (kinds.includes('heal')) return 'heal';
if (kinds.includes('buff')) return 'buff';
if (kinds.includes('debuff')) return 'debuff';
return 'other';
}


export function abilityElements(ab) {
const e = ab?.effect;
if (!e) return [];
const parts = e.type === 'multi' ? (e.parts || []) : [e];
const out = [];
for (const p of parts) if (p?.element && p.element !== 'phys' && !out.includes(p.element)) out.push(p.element);
return out;
}




export function skillTabs(ids, { abs, job, favs = [] } = {}) {
const get = (id) => abs?.(id);
const lists = { fav: favs.filter((id) => ids.includes(id)), job: [], one: [], all: [], heal: [], buff: [], debuff: [], other: [] };
for (const id of ids) {
const ab = get(id);
if (!ab) continue;
if (job && ab.job === job) lists.job.push(id);
lists[effectTab(ab)].push(id);
}
return SKILL_TABS.filter((t) => lists[t.id].length).map((t) => ({ ...t, ids: lists[t.id] }));
}


export function startTab(tabs, last) {
if (!tabs.length) return null;
return (tabs.find((t) => t.id === last) || tabs.find((t) => t.id === 'fav') || tabs.find((t) => t.id === 'job') || tabs[0]).id;
}




export const OTHER_PAGE_LABEL = 'ほかの技';
export function battleStartTab(tabs, last) {
if (tabs.some((t) => t.id === 'fav')) return 'fav';
return startTab(tabs, last === 'fav' ? null : last);
}


export function otherStartTab(tabs, last) {
const others = tabs.filter((t) => t.id !== 'fav');
return (others.find((t) => t.id === last) || others[0])?.id || null;
}
