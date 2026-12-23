








import { JOBS, JOB_MAX_LEVEL } from './data/jobs.js?v=9cac4326539a';
import { ABILITIES } from './data/abilities.js?v=9cac4326539a';
import { strengthenEnemy } from './data/difficulty.js?v=9cac4326539a';
import { MONSTERS } from './data/monsters.js?v=9cac4326539a';
import { phantomStats, phantomSkills, HEAL_BELOW, HEAL_CAP } from './battle-trial.js?v=9cac4326539a';
import { rivalMembers, sigId, sigChargeId, SIG_AT, SIG_AFTER, SAME_WORDS, doorOf } from './data/rivals-r88.js?v=9cac4326539a';


export const GROUP_HP = { 2: 0.6, 3: 0.45 };
export const GROUP_DMG = { 2: 0.65, 3: 0.5 };

export const RIVAL_HEAL_CAP = 4;

const HEAL_TYPES = new Set(['heal', 'regen', 'cure', 'mpHeal']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});


export function sameWayIn(b, rv) {
const jobs = new Set(doorOf(rv.work)?.jobs || []);
return (b.allies || []).some((a) => a.kind !== 'monster' && jobs.has(a.job));
}


export function rivalDecide(b, m) {
const R = m.rivalSig;
if (!R) return null;
if (m.telegraph) {
const id = m.telegraph;
m.telegraph = null;
m.chant = null;
R.used = true;

return { type: 'ability', id, big: true };
}
if (!R.used && !R.charging && (m.hp <= m.maxHp * R.at || R.acts >= R.after)) {
R.charging = true;
return { type: 'ability', id: R.charge };
}
R.acts++;
return null;
}



export function setupRivalPhantom(b, rv) {
const ms = b.enemies.filter((e) => /^rival_phantom/.test(e.species || ''));
const mem = rivalMembers(rv);
if (!ms.length || !rv) return [];
const k = mem.length;
const tune = rv.tune || {};
const rate = b.enemyRate > 1 ? b.enemyRate : 1;
const out = [];
ms.forEach((m, i) => {
const who = mem[i] || mem[0];
const job = JOBS[who.job] ? who.job : 'hero';

const base = rate > 1 ? { maxHp: m.maxHp / rate, atk: m.atk / rate, dfn: m.dfn / rate, agi: m.agi / rate, mag: m.mag / rate } : m;
const st = phantomStats(base, job);
const hpK = (tune.hp ?? 1) * (GROUP_HP[k] ?? 1);
st.maxHp = st.hp = Math.max(1, Math.round(st.maxHp * hpK));
Object.assign(m, st);
if (rate > 1) strengthenEnemy(m, rate);
const weapons = JOBS[job].weapons || [];
Object.assign(m, {
name: who.name, baseName: who.name, letter: '', lv: rv.lv,

mirrorOf: 'rival', rivalId: rv.id,
dmgRate: (MONSTERS[m.species]?.dmgRate || 1) * (tune.dmg ?? 1) * (GROUP_DMG[k] ?? 1),
abilities: phantomSkills(job),
tactics: 'aggressive', autoOff: [],
penChar: { job, jobs: { [job]: { lv: JOB_MAX_LEVEL, b: 0 } } },
weaponCat: weapons.find((w) => w !== 'none') || 'none', onHit: null,
look: { ...(who.look || {}) }, job, eq: '',
});

const all = m.abilities;
const noHeal = all.filter((id) => !HEAL_TYPES.has(prim(ABILITIES[id]).type));
const healMax = Math.min(HEAL_CAP[job] ?? Infinity, RIVAL_HEAL_CAP);
let lastHp = m.hp;
let heals = 0;
Object.defineProperty(m, 'abilities', {
get() {
if (this.hp > lastHp + 1) heals++;
lastHp = this.hp;
return this.hp < this.maxHp * HEAL_BELOW && heals < healMax ? all : noHeal;
},
set() {}, enumerable: true, configurable: true,
});

if (i === 0 && rv.sig && ABILITIES[sigId(rv.id)]) {
m.rivalSig = { charge: sigChargeId(rv.id), at: rv.sig.at ?? SIG_AT, after: rv.sig.after ?? SIG_AFTER, acts: 0, used: false, charging: false };
m.decideHook = rivalDecide;
}
out.push(m);
});
const names = mem.map((x) => x.name).join('と');
const words = sameWayIn(b, rv) ? rv.same || SAME_WORDS : rv.words;
b.emit({ t: 'msg', lines: [`${k > 1 ? names : rv.name}のまぼろしが、姿を現した！`, `「${words}」`], dur: 2200 });
return out;
}
