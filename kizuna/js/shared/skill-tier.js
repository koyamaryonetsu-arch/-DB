
















import { ABILITIES, abilityRole } from './data/abilities.js?v=bcf5f347c9f8';
import { JOBS } from './data/jobs.js?v=bcf5f347c9f8';
import { BUFF_ACTS } from './buff-acts.js?v=bcf5f347c9f8';

export const TIER_MODS = [
{ mpMul: 1, acts: BUFF_ACTS, stages: 1, healMul: 1 },
{ mpMul: 0.9, acts: BUFF_ACTS + 1, stages: 1, healMul: 1.05 },
{ mpMul: 0.8, acts: BUFF_ACTS + 1, stages: 2, healMul: 1.1 },
{ mpMul: 0.7, acts: BUFF_ACTS + 2, stages: 2, healMul: 1.2 },

{ mpMul: 0.65, acts: BUFF_ACTS + 3, stages: 2, healMul: 1.25 },
];
const TOP = TIER_MODS.length - 1;
export const DUAL_TIER = 2;
export const SUPPORT_TYPES = new Set(['buff', 'debuff', 'heal', 'regen', 'revive']);


function hasSupport(e, depth = 0) {
if (!e || depth > 3) return false;
if (SUPPORT_TYPES.has(e.type)) return true;
if (e.type === 'multi') return (e.parts || []).some((p) => hasSupport(p, depth + 1));
if (e.type === 'random') return (e.options || []).some((id) => hasSupport(ABILITIES[id]?.effect, depth + 1));
return false;
}
export function isSupportSkill(id) {
const a = ABILITIES[id];
return !!a && a.kind !== 'monster' && abilityRole(a) !== 'dmg' && hasSupport(a.effect);
}


let TIERS = null;
function build() {
const learners = {};
for (const j of Object.values(JOBS)) {
for (const [, id] of j.learn || []) learners[id] = Math.max(learners[id] ?? 0, j.tier || 0);
}
const map = {};
for (const [id, a] of Object.entries(ABILITIES)) {
if (a.kind === 'monster') continue;
let t = a.job && JOBS[a.job] ? JOBS[a.job].tier || 0 : learners[id] ?? 0;
if (a.kind === 'combo') t = Math.max(1, t, ...(a.requires || []).map((r) => (ABILITIES[r]?.job ? JOBS[ABILITIES[r].job]?.tier || 0 : 0)));
if (t) map[id] = Math.min(TOP, t);
}
return map;
}

export function skillTier(id) {
if (!TIERS) TIERS = build();
return TIERS[id] || 0;
}

export function tierMods(tier) {
return TIER_MODS[Math.max(0, Math.min(TOP, tier | 0))];
}


export function tierUser(char) {
return !!char && !char.species && !!JOBS[char.job];
}


let SUP = null;
export function skillMods(char, id) {
if (!tierUser(char)) return TIER_MODS[0];
if (!SUP) SUP = new Map();
if (!SUP.has(id)) SUP.set(id, isSupportSkill(id));
return SUP.get(id) ? tierMods(skillTier(id)) : TIER_MODS[0];
}


export function evMods(c, ev) {
return ev?.tier && ev.tier.by === c?.id ? ev.tier : TIER_MODS[0];
}


export function tierMp(char, id) {
const mp = ABILITIES[id]?.mp || 0;
if (mp < 1) return mp;
return Math.max(1, Math.round(mp * skillMods(char, id).mpMul));
}
