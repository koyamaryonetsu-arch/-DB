



















import { ABILITIES, abilityRole, ELEMENT_ORDER } from './data/abilities.js?v=d0c8a3112ff6';
import { JOBS } from './data/jobs.js?v=d0c8a3112ff6';
import { skillStdPower, skillStdMp, favSection } from './skill-sort.js?v=d0c8a3112ff6';
import { effectTab } from './skill-tabs.js?v=d0c8a3112ff6';
import { skillSupersedes, lineTops } from './skill-line.js?v=d0c8a3112ff6';


export const FAV_MAX = 16;

export const FAV_TOTAL = FAV_MAX * 2;


export const FAV_GROUPS = [['spell', '呪文'], ['skill', '技']];


export function favGroup(id) {
return favSection(ABILITIES[id]) === 'spell' ? 'spell' : 'skill';
}


export const FAV_FULL_TEXTS = {
spell: `呪文のお気に入りは${FAV_MAX}個まで。「お気に入り」のタブで、使わない呪文を外してから入れよう。`,
skill: `技のお気に入りは${FAV_MAX}個まで。「お気に入り」のタブで、使わない技を外してから入れよう。`,
};
export const favFullText = (id) => FAV_FULL_TEXTS[favGroup(id)];

export const FAV_FULL_TEXT = FAV_FULL_TEXTS.skill;


export function favClean(cur) {
const out = [];
for (const x of Array.isArray(cur) ? cur : []) if (typeof x === 'string' && ABILITIES[x] && !out.includes(x)) out.push(x);
return out;
}


export function favCount(list, g) {
return favClean(list).filter((x) => favGroup(x) === g).length;
}


export function favCap(list) {
const n = { spell: 0, skill: 0 };
return favClean(list).filter((x) => ++n[favGroup(x)] <= FAV_MAX);
}



export function favFull(cur, learned = null, id = null) {
const list = favClean(cur).filter((x) => !learned || learned.has(x));
if (id) return favCount(list, favGroup(id)) >= FAV_MAX;
return favCount(list, 'spell') >= FAV_MAX && favCount(list, 'skill') >= FAV_MAX;
}



const AUTO_RANK = { heal: 0, buff: 1, debuff: 1, one: 2, all: 3, other: 4 };
export function favAutoRank(id) {
return AUTO_RANK[effectTab(ABILITIES[id])] ?? 4;
}


export function favAutoCmp(x, y) {
const r = favAutoRank(x) - favAutoRank(y);
if (r) return r;
const m = skillStdMp(x) - skillStdMp(y);
if (m) return m;
const px = skillStdPower(x), py = skillStdPower(y);
if ((px > 0) !== (py > 0)) return px > 0 ? -1 : 1;
if (px !== py) return px - py;
return x < y ? -1 : x > y ? 1 : 0;
}


export function favAutoOrder(list) {
const l = favClean(list);
return ['spell', 'skill'].flatMap((g) => l.filter((x) => favGroup(x) === g).sort(favAutoCmp));
}


export function favIsAuto(list) {
const l = favClean(list);
return ['spell', 'skill'].every((g) => {
const s = l.filter((x) => favGroup(x) === g);
return s.every((x, i) => i === 0 || favAutoCmp(s[i - 1], x) < 0);
});
}




export function favInsertAt(sec, id) {
const r = favAutoRank(id);
let best = 0, bestCost = Infinity;
for (let k = 0; k <= sec.length; k++) {
let cost = 0;
for (let i = 0; i < sec.length; i++) {
const c = favAutoCmp(sec[i], id);
if (i < k ? c > 0 : c < 0) cost += 2;
}

if (!(k > 0 && favAutoRank(sec[k - 1]) === r) && !(k < sec.length && favAutoRank(sec[k]) === r)) cost += 1;
if (cost < bestCost) {
best = k;
bestCost = cost;
}
}
return best;
}


export function favInsert(list, id) {
const l = favClean(list).filter((x) => x !== id);
const g = favGroup(id);
const sec = l.filter((x) => favGroup(x) === g);
const k = favInsertAt(sec, id);
if (k < sec.length) l.splice(l.indexOf(sec[k]), 0, id);
else if (sec.length) l.splice(l.indexOf(sec[sec.length - 1]) + 1, 0, id);
else if (g === 'spell') l.unshift(id);
else l.push(id);
return l;
}



export function favApply(cur, id, op, learned = null) {
let list = favClean(cur);
if (typeof id !== 'string' || !ABILITIES[id]) return { ok: false, list };
const i = list.indexOf(id);
if (op === 'add') {
if (i >= 0) return { ok: true, list };

const g = favGroup(id);
if (favCount(list, g) >= FAV_MAX && learned) list = list.filter((x) => favGroup(x) !== g || learned.has(x));
if (favCount(list, g) >= FAV_MAX) return { ok: false, full: true, list: favClean(cur) };

list = favInsert(list, id);
} else if (op === 'remove') {
if (i >= 0) list.splice(i, 1);
} else if (op === 'up' || op === 'down') {
const j = op === 'up' ? i - 1 : i + 1;
if (i >= 0 && j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
} else return { ok: false, list };
return { ok: true, list };
}





export function favRepair(c) {
if (!c || typeof c !== 'object' || c.species) return c;

if (c.favorites !== undefined) c.favorites = favCap(c.favorites);
if (c.favSets !== undefined) {
const src = c.favSets && typeof c.favSets === 'object' && !Array.isArray(c.favSets) ? c.favSets : {};
const out = {};
for (const [jid, list] of Object.entries(src)) {
if (!Object.prototype.hasOwnProperty.call(JOBS, jid) || jid === c.job) continue;
out[jid] = favCap(list);
}
if (Object.keys(out).length) c.favSets = out;
else delete c.favSets;
}
return c;
}


export function favSetOf(c, jobId) {
if (!c) return null;
if (jobId === c.job) return Array.isArray(c.favorites) ? c.favorites : null;
const l = c.favSets?.[jobId];
return Array.isArray(l) ? l : null;
}



export function favSwitchJob(c, fromJob, toJob, recommend) {
if (!c || c.species || !toJob || fromJob === toJob) return false;
const sets = c.favSets && typeof c.favSets === 'object' && !Array.isArray(c.favSets) ? c.favSets : {};
if (fromJob && JOBS[fromJob]) sets[fromJob] = favCap(c.favorites);
const had = Array.isArray(sets[toJob]);

c.favorites = had ? favCap(sets[toJob]) : favAutoOrder(favCap(recommend ? recommend() : []));
delete sets[toJob];
if (Object.keys(sets).length) c.favSets = sets;
else delete c.favSets;
return !had;
}




export function favLearned(c, ids) {
if (!c || c.species || !Array.isArray(ids) || !ids.length) return false;
const news = ids.filter((id) => typeof id === 'string' && ABILITIES[id]);
if (!news.length) return false;
let changed = false;
const fix = (list) => {
if (!Array.isArray(list) || !list.length) return list;

const auto = favIsAuto(list);
let mine = false;
let out = list.slice();
for (const h of news) {
if (out.some((x) => skillSupersedes(x, h))) continue;
const lows = out.filter((x) => skillSupersedes(h, x));
if (!lows.length) continue;
const at = out.indexOf(lows[0]);
out = out.filter((x, i) => i === at || !lows.includes(x));
const j = out.indexOf(lows[0]);
if (out.includes(h)) out.splice(j, 1);
else out[j] = h;
changed = mine = true;
}
return auto && mine ? favAutoOrder(out) : out;
};
if (Array.isArray(c.favorites)) c.favorites = fix(c.favorites);
if (c.favSets && typeof c.favSets === 'object') for (const k of Object.keys(c.favSets)) c.favSets[k] = fix(c.favSets[k]);
return changed;
}


export function favStatMod(job, id) {
const a = ABILITIES[id];
const m = JOBS[job]?.mods || {};
const t = a?.effect?.type;
if (abilityRole(a) === 'heal' || ['heal', 'regen', 'revive', 'reviveAll'].includes(t) || a?.effect?.stat === 'heal') return m.heal || 1;
if (t === 'magic' || a?.kind === 'spell' || a?.spellLike) return m.mag || 1;
return m.str || 1;
}


function jobOwns(job, id) {
return ABILITIES[id]?.job === job || (JOBS[job]?.learn || []).some(([, x]) => x === id);
}






export function favRecommend(job, learned, { usable = null, score = null } = {}) {
const pool0 = favClean(learned).filter((id) => {
const a = ABILITIES[id];
if (!a || a.kind === 'monster' || a.kind === 'bond' || a.fieldOnly || a.hidden || a.cmdOnly) return false;
return usable ? usable(id) : true;
});
const pool = lineTops(pool0);
const sc = score || ((id) => skillStdPower(id) * favStatMod(job, id));
const pw = new Map(pool.map((id) => [id, sc(id)]));
const strong = (ids) => ids.filter((id) => pw.get(id) > 0).sort((x, y) => pw.get(y) - pw.get(x) || (ABILITIES[x].mp || 0) - (ABILITIES[y].mp || 0));
const out = [];
const put = (id) => {
if (id && out.length < FAV_MAX && !out.includes(id)) out.push(id);
};
const tab = (id) => effectTab(ABILITIES[id]);
const atk = strong(pool.filter((id) => abilityRole(ABILITIES[id]) === 'dmg' && (tab(id) === 'one' || tab(id) === 'all')));
const heals = strong(pool.filter((id) => tab(id) === 'heal'));

put(atk.find((id) => tab(id) === 'one'));
put(atk.find((id) => tab(id) === 'all'));

const tgt = (id) => ABILITIES[id].target;
put(heals.find((id) => tgt(id) === 'ally' || tgt(id) === 'self'));
put(heals.find((id) => tgt(id) === 'allies'));
put(heals.find((id) => tgt(id) === 'deadAlly'));

const learnOrder = (JOBS[job]?.learn || []).map(([, x]) => x);
const own = pool.filter((id) => jobOwns(job, id)).sort((x, y) => (learnOrder.indexOf(x) + 1 || 99) - (learnOrder.indexOf(y) + 1 || 99));
for (const id of own) put(id);

for (const el of ELEMENT_ORDER) put(atk.find((id) => ABILITIES[id].effect?.element === el));

for (const id of strong([...atk, ...heals])) put(id);
return out;
}
