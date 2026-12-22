





export const TEAM_MAX = 4;

export const WHERE_LABEL = { party: 'パーティー', wagon: '馬車', storage: '預かり所', tavern: '酒場' };
export const whereLabel = (w) => WHERE_LABEL[w] || '';

const num = (v) => (Number.isFinite(+v) ? +v : 0);


export function monPower(m) {
if (!m) return 0;
return num(m.hp) * 0.5 + num(m.mp) * 0.15 + num(m.atk) * 1.4 + num(m.def) + num(m.agi) * 0.9 + num(m.level) * 2;
}


export function normTeam(keys, monsters) {
const have = new Set((monsters || []).map((m) => m.key));
const out = [];
for (const k of Array.isArray(keys) ? keys : []) {
if (have.has(k) && !out.includes(k)) out.push(k);
if (out.length >= TEAM_MAX) break;
}
return out;
}


export function sortStrong(monsters) {
return [...(monsters || [])].sort((a, b) => monPower(b) - monPower(a) || num(b.level) - num(a.level) || String(a.name).localeCompare(String(b.name)) || String(a.key).localeCompare(String(b.key)));
}


export function autoTeam(monsters) {
return sortStrong(monsters).slice(0, TEAM_MAX).map((m) => m.key);
}


export function presetTeam(kind, st) {
const mons = st?.monsters || [];
if (kind === 'last') return normTeam(st?.team, mons);
if (kind === 'reg') return normTeam(st?.reg, mons);
if (kind === 'auto') return autoTeam(mons);
return [];
}


export function initialTeam(st, purpose = 'fight') {
const order = purpose === 'reg' ? ['reg', 'last', 'auto'] : ['last', 'reg', 'auto'];
for (const k of order) {
const t = presetTeam(k, st);
if (t.length) return t;
}
return [];
}


export function placeInSlot(team, i, key) {
const t = [...team];
const j = t.indexOf(key);
if (j >= 0) {
if (i >= t.length) {
t.splice(j, 1);
t.push(key);
} else [t[i], t[j]] = [t[j], t[i]];
return t;
}
if (i >= t.length) {
if (t.length < TEAM_MAX) t.push(key);
} else t[i] = key;
return t;
}
export const removeAt = (team, i) => team.filter((_, k) => k !== i);
export function moveUp(team, i) {
if (i <= 0 || i >= team.length) return [...team];
const t = [...team];
[t[i - 1], t[i]] = [t[i], t[i - 1]];
return t;
}
export const sameTeam = (a, b) => a.length === b.length && a.every((k, i) => k === b[i]);


export function rankState(r) {
if (!r?.open) return 'locked';
return r.cleared ? 'cleared' : 'open';
}
export const rankName = (r) => r?.name || `ランク${r?.rank ?? ''}`;


export function familyRows(st, myId) {
return (st?.family || []).filter((f) => f && f.charId !== myId && Array.isArray(f.reg) && f.reg.length);
}


export function teamStats(keys, monsters) {
const by = new Map((monsters || []).map((m) => [m.key, m]));
const list = keys.map((k) => by.get(k)).filter(Boolean);
const lv = list.length ? Math.round(list.reduce((s, m) => s + num(m.level), 0) / list.length) : 0;
return { list, n: list.length, avgLv: lv, power: Math.round(list.reduce((s, m) => s + monPower(m), 0)) };
}
export const avgLevel = (reg) => (reg?.length ? Math.round(reg.reduce((s, m) => s + num(m.level), 0) / reg.length) : 0);
