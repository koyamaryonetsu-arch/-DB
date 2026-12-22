








import { kizunaMap } from './data/kizuna.js?v=a8f9a6908581';
import { JOBS, JOB_MAX_LEVEL } from './data/jobs.js?v=a8f9a6908581';
import { ABILITIES } from './data/abilities.js?v=a8f9a6908581';
import { strengthenEnemy } from './data/difficulty.js?v=a8f9a6908581';
import { MONSTERS } from './data/monsters.js?v=a8f9a6908581';
import { mirrorSkillOk } from './battle-temple.js?v=a8f9a6908581';
import { PHANTOM_NAME, phantomLook, trialWords, masterName, TRIALS } from './data/job-trials.js?v=a8f9a6908581';


export const PHANTOM_MODS = { hp: 0.5, str: 1, def: 0.6, agi: 0.5, mag: 1, heal: 0.6 };
export const PHANTOM_MP = 3000;




export const PHANTOM_ADJ = {
dragon_knight: [1.56, 1.72, 2.39], archmage: [1.56, 1.64, 1.98], high_priest: [1.38, 0.87, 1.89], god_hand: [1.37, 0.89, 1.24], summoner: [1.52, 1.31, 2.25],
magic_swordsman: [1.3, 0.99, 1.76], guardian: [2, 2, 4], hero: [1.56, 1.59, 2.5], monster_master: [2, 2, 3.73], star_diva: [1.44, 1.37, 1.8],
sword_master: [0.65, 0.48, 0.5], shogun: [0.55, 0.37, 0.6], shacho: [1.56, 1.18, 1.72], nitoryu: [3.43, 2.59, 4], highschooler: [1.3, 1.15, 1.43],
career: [0.87, 0.7, 1.18], fruit_idol: [1.44, 1.18, 1.68], storm_idol: [1.44, 1.41, 2.39], keikyu_driver: [0.42, 0.35, 0.6], star_chef: [1.9, 1.95, 2.88],
tatakiage: [1.37, 1.21, 1.64], m1_champion: [0.96, 0.7, 1.33], daikenja: [1.59, 1.56, 2.13], datenshi: [1.31, 1.31, 2.03], ss2: [0.57, 0.45, 0.74],
ryonetsu: [0.89, 0.7, 1.64], rubber: [0.65, 0.43, 0.68], black_star: [1.41, 0.99, 1.76], enbashira: [1.34, 1.15, 1.72], black_org: [0.87, 0.65, 1.21],
doraemon: [2, 1.72, 2.45], kinniku_kappa: [1.07, 0.87, 1.3], konoha: [1.44, 1.04, 1.71], himura: [1.24, 1.01, 1.3], kaito_kid: [0.96, 0.46, 0.98],
harry: [0.85, 0.65, 1.18], fullmetal: [0.58, 0.43, 0.58], sailor_moon: [1.21, 1.18, 1.5], loto_hero: [1.3, 1.04, 2.28], ss3: [0.71, 0.48, 0.92],
nika: [0.61, 0.55, 0.98], maou: [0.75, 0.55, 1.18], facility_genius: [0.86, 0.74, 1.43], hakaishin: [0.6, 0.6, 1.1], hinokami: [0.63, 0.49, 1.05],
hokage: [0.53, 0.43, 0.92], abarenbo_shogun: [0.77, 0.7, 0.83], hiten: [0.68, 0.58, 0.71], homeroom_3b: [0.58, 0.68, 1.13],

ryumajin: [1.12, 1.19, 1.53], neo_queen: [0.52, 0.72, 1.21],

snow_queen: [1.56, 1.42, 2.39], fifth_spirit: [1.01, 0.91, 2.23],

keikyu_president: [0.64, 0.54, 0.96], hall_of_fame: [1.02, 0.89, 1.01],

mario: [1.48, 1.26, 1.61],

tenkou_tsukai: [1.24, 1.38, 1.72],

cosmic_okan: [1.06, 1.02, 1.27], chaos_creator: [0.53, 0.4, 0.59], dream_stadium: [0.57, 0.51, 0.64], weather_god: [0.75, 0.3, 1.68],

detective_king: [0.81, 0.47, 0.55], galaxy_queen: [1.02, 0.79, 1.53], grand_magus: [0.63, 0.7, 1.01], sword_saint: [0.47, 0.35, 0.4],

sun_hokage: [1, 1, 0.94], meitantei: [1, 1, 1.64], facility_ai: [1, 1, 1.61], pirate_king: [1, 1, 0.85], super_hero: [1, 1, 1.21],

new_kawaii: [1.35, 1.21, 1.76], smap: [1.68, 1.62, 1.86], oogosho: [0.82, 0.93, 1.29], five_star_chef: [1.6, 1.95, 1.98],

guard_god: [1.13, 0.75, 0.92], kenshin: [0.66, 0.49, 0.67], poke_master: [1.22, 0.85, 1.3], sennen_mage: [1.32, 1.08, 0.95],

gekka: [0.99, 0.62, 0.76], nobu_dora: [2.21, 1.72, 2.63], kappa_king: [1.15, 1, 1.24], truth_gate: [0.99, 0.78, 0.92], rosetta: [1.26, 1.35, 1.6],

koan_zero: [1.14, 0.82, 0.96], hyper_rescue: [2.12, 1.82, 2.16], top_streamer: [1.59, 1.82, 2.37],
triple_face: [1.15, 1.02, 1.05], hikeshi_god: [0.83, 0.83, 0.91], world_streamer: [1.62, 1.79, 2.15],

esports_king: [1, 0.81, 1.1], gold_cardman: [2.34, 2.2, 2.84], psychicer: [1.73, 1.75, 1.95],
game_god: [1.02, 0.83, 0.97], black_cardman: [1.07, 0.98, 1.15], saiki: [1.39, 1.28, 1.55],
};

Object.assign(PHANTOM_ADJ, { souri: [1.29, 1.32, 1.6], kaichou: [1.1, 1.07, 1.23], hatarakikata: [0.95, 0.71, 1.05], ano_kata: [1.2, 1.06, 1.41] });

Object.assign(PHANTOM_ADJ, { inuyasha: [1.28, 1.02, 1.18], bakuryuha: [0.76, 0.49, 0.62] });

Object.assign(PHANTOM_ADJ, { yaiba: [1.12, 0.75, 1.07], ryujin_samurai: [0.71, 0.52, 0.49] });

Object.assign(PHANTOM_ADJ, { nube: [1.87, 1.4, 1.78], jigoku_sensei: [0.85, 0.6, 0.76] });


Object.assign(PHANTOM_ADJ, { taikobo: [3.08, 1.89, 1.82], hoshin_gunshi: [3.85, 3.11, 3.04] });

Object.assign(PHANTOM_ADJ, { ranma: [2.08, 1.78, 1.93], hiryu_master: [1.1, 0.88, 0.96] });

Object.assign(PHANTOM_ADJ, { yusuke: [1.25, 0.95, 1.31], makai_prince: [1.12, 0.91, 1.04] });

Object.assign(PHANTOM_ADJ, { enjutsushi: [1.08, 0.9, 1.05], rekka: [1.41, 1.17, 1.7] });


Object.assign(PHANTOM_ADJ, { lina: [1.6, 1.57, 1.51], doramata: [2.59, 2.41, 3.34] });

Object.assign(PHANTOM_ADJ, { tenkaichi_king: [0.99, 0.84, 0.91], chaos_gunshi: [1.89, 1.67, 1.86] });

Object.assign(PHANTOM_ADJ, { yokai_bridge: [0.7, 0.46, 0.51], ryujin_kenshi: [0.89, 0.91, 1.2] });

Object.assign(PHANTOM_ADJ, kizunaMap('trialAdj'));


Object.assign(PHANTOM_ADJ, {
rubber: [0.62, 0.43, 0.6], gold_cardman: [2.34, 2.05, 2.84], black_cardman: [0.99, 0.84, 1.01],
keikyu_president: [0.64, 0.54, 0.84], keikyu_driver: [0.42, 0.35, 0.56], hiryu_master: [0.84, 0.7, 0.72], kaichou: [1.1, 0.97, 1.15],
});




Object.assign(PHANTOM_ADJ, {
tatakiage: [1.41, 1.21, 1.64], summoner: [1.52, 1.31, 2.25], tenkou_tsukai: [1.24, 1.38, 1.81], ranma: [2.08, 1.78, 1.98],
loto_hero: [1.3, 1.04, 2.42], abarenbo_shogun: [0.77, 0.7, 0.86], neo_queen: [0.65, 0.72, 1.36], guard_god: [1.13, 0.81, 0.92],
new_kawaii: [1.35, 1.49, 1.95], game_god: [1.02, 0.83, 1.04], galaxy_queen: [1.02, 1.11, 1.72], archmage: [1.56, 1.64, 2.02],
chaos_creator: [0.53, 0.4, 0.67], meitantei: [1, 1, 1.71], sailor_moon: [1.21, 1.18, 1.62], yusuke: [1.37, 0.95, 1.31], yaiba: [1.12, 0.75, 1.19],
triple_face: [1.13, 1.02, 1.05], rekka: [1.34, 1.17, 1.7], grand_magus: [0.63, 0.74, 1.01],
highschooler: [1.3, 1.25, 1.43], sword_master: [0.65, 0.48, 0.55], keikyu_driver: [0.42, 0.35, 0.68],
doraemon: [2, 1.72, 2.63], snow_queen: [1.62, 1.42, 2.39], koan_zero: [1.14, 0.87, 1.08], nube: [1.87, 1.43, 1.78], enjutsushi: [1.12, 0.9, 1.05],
kappa_king: [1.15, 1, 1.27], saiki: [1.39, 1.36, 1.55], doramata: [2.63, 2.49, 3.34], sword_saint: [0.47, 0.35, 0.44],
weather_god: [0.83, 0.3, 2.21], god_hand: [1.37, 0.89, 1.36], black_star: [1.5, 0.99, 1.76], mario: [1.48, 1.26, 1.71],
psychicer: [1.73, 1.75, 2.06], sennen_mage: [1.35, 1.22, 0.95], bakuryuha: [0.76, 0.57, 0.62], detective_king: [0.81, 0.59, 0.55],
cosmic_okan: [1.06, 1.18, 1.27],
});


Object.assign(PHANTOM_ADJ, { maou: [0.85, 0.78, 1.04] });

const NO_USE = new Set(['revive', 'reviveAll']);

for (const t of ['osuwari', 'youkaiCalm', 'daiyoukai', 'bakuryu']) NO_USE.add(t);

for (const t of ['oniHand', 'oniAwake', 'teShield', 'teKoe']) NO_USE.add(t);

for (const t of ['r83aSakusen', 'r83aGorei', 'r83aSaki', 'r83aHata', 'r83aKeikaku', 'r83aTreasure', 'r83aTaikyoku']) NO_USE.add(t);

for (const t of ['r84bForm', 'r84bHiryu', 'r84bKakehiki', 'r84bToubou', 'r84bKokoro']) NO_USE.add(t);

for (const t of ['r85bRyu', 'r85bHime']) NO_USE.add(t);

for (const t of ['r85aChant']) NO_USE.add(t);

for (const t of ['r86bReiHiryu', 'r86bChantAll']) NO_USE.add(t);

for (const t of ['r86aKabau', 'r86aKizuna', 'r86aSig']) NO_USE.add(t);

NO_USE.add('r88mTenchi');

const HEAL_TYPES = new Set(['heal', 'regen', 'cure', 'mpHeal']);
export const HEAL_BELOW = 0.4;

export const HEAL_CAP = { nitoryu: 3 };


HEAL_CAP.guard_god = 4;
HEAL_CAP.poke_master = 4;
HEAL_CAP.sennen_mage = 4;

HEAL_CAP.taikobo = 4;
HEAL_CAP.hoshin_gunshi = 4;
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});

const pow = (m, k) => Math.pow(Math.max(0.3, m || 1), k);


export function phantomSkills(job) {
const out = [];
for (const [, id] of JOBS[job]?.learn || []) {
const a = ABILITIES[id];
if (!a || a.fieldOnly || a.kind === 'bond' || !mirrorSkillOk(id) || NO_USE.has(prim(a).type) || out.includes(id)) continue;

if ((prim(a).atbAfter || 0) >= 80) continue;
out.push(id);
}
return out;
}


export function phantomStats(m, job) {
const mods = JOBS[job]?.mods || {};
const K = PHANTOM_MODS;
const R = (v) => Math.max(1, Math.round(v));
const maxHp = R(m.maxHp * pow(mods.hp, K.hp));
return {
maxHp, hp: maxHp, maxMp: PHANTOM_MP, mp: PHANTOM_MP,
atk: R(m.atk * pow(mods.str, K.str)), dfn: R(m.dfn * pow(mods.def, K.def)), agi: R(m.agi * pow(mods.agi, K.agi)),
mag: R(m.mag * pow(mods.mag, K.mag)), healPow: R(m.mag * pow(mods.heal, K.heal) * 0.7),
};
}



export function setupTrialPhantom(b, trial) {
const job = trial?.job;
const m = b.enemies.find((e) => /^trial_phantom/.test(e.species || ''));
if (!m || !JOBS[job]) return null;
const T = TRIALS[(trial.n || 1) - 1] || TRIALS[0];

const rate = b.enemyRate > 1 ? b.enemyRate : 1;
const base = rate > 1 ? { maxHp: m.maxHp / rate, atk: m.atk / rate, dfn: m.dfn / rate, agi: m.agi / rate, mag: m.mag / rate } : m;
Object.assign(m, phantomStats(base, job));
if (rate > 1) strengthenEnemy(m, rate);
const weapons = JOBS[job].weapons || [];
Object.assign(m, {
name: PHANTOM_NAME, baseName: PHANTOM_NAME, letter: '', lv: T.lv,

mirrorOf: 'trial', trialJob: job, trialN: T.n,

dmgRate: (MONSTERS[m.species]?.dmgRate || 1) * (PHANTOM_ADJ[job]?.[T.n - 1] ?? 1),
abilities: phantomSkills(job),
tactics: 'aggressive', autoOff: [],
penChar: { job, jobs: { [job]: { lv: JOB_MAX_LEVEL, b: 0 } } },
weaponCat: weapons.find((w) => w !== 'none') || 'none', onHit: null,
look: phantomLook(job, trial.who), job, eq: '',
});

const all = m.abilities;
const noHeal = all.filter((id) => !HEAL_TYPES.has(prim(ABILITIES[id]).type));

const healMax = HEAL_CAP[job] ?? Infinity;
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
const words = trialWords(job, trial.who);
b.emit({ t: 'msg', lines: [`${masterName(job, trial.who)}のまぼろしが、姿を現した！`, `「${words}」`], dur: 2000 });
return m;
}
