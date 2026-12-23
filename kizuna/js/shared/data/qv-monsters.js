











import { tierMon, tierName } from './qv-tiers.js?v=fa5bfdad8296';
import { QV_ITEM } from './qv-items.js?v=fa5bfdad8296';



export const QV_SOFT = { from: 0.6, k: 0.4, top: 0.9 };
const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };

export const QV_MON = {
deer: 'qv_w_deer',
bird: 'qv_w_bird',
frog: 'qv_w_frog',
crab: 'qv_w_crab',
};

export const MONSTERS_QV = {

[QV_MON.deer]: {
name: '黄金の角の大ジカ', short: '大ジカ', lv: 58, hp: 9800, mp: 200, str: 348, def: 196, agi: 132, mag: 195, exp: 9000, gold: 3000,
race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'moss_deer', artScale: 1.25, drops: {}, dmgK: 0.8, soft: QV_SOFT,
people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.58, 0.8, 0.88, 1, 1], spd: [0.7, 0.84, 1, 1, 1] },
tint: { hueTo: 46, sat: 1.4, light: 1.15 },
resist: { ...BOSS_STATUS, fire: 1.3, wind: 0.8, ice: 0.8 },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm6_md_horn' }, { w: 2, id: 'm6_md_stomp', cond: 'notRecent:m6_md_stomp' }, { w: 1, id: 'm6_md_call', cond: 'notRecent:m6_md_call' }],
desc: '静か雪の森を歩く、金色の角の大きなシカ。角が光ると、突進がくる。炎がよく効く。',
},

[QV_MON.bird]: {
name: '青い火の鳥', short: '火の鳥', lv: 84, hp: 11000, mp: 400, str: 2400, def: 220, agi: 250, mag: 1000, exp: 18000, gold: 5000,
race: 'beast', size: 'xl', flying: true, boss: true, turns: 1, speed: 2.3, hit: 'claw', art: 'ember_bird', artScale: 2.4, drops: {}, dmgK: 1.6, soft: QV_SOFT,
people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.27, 0.43, 0.55, 1, 1], spd: [0.55, 0.69, 0.86, 1, 1] },
tint: { hueTo: 205, sat: 1.3, light: 1.1 },
resist: { ...BOSS_STATUS, fire: 0.6, ice: 1.3, wind: 1.1, light: 1, dark: 1 },
actions: [{ w: 2, id: 'attack' }, { w: 3, id: 'm_spark_wing' }, { w: 2, id: 'm_dive' }, { w: 2, id: 'm8n_bs_flame' }],
desc: '夜の砂丘にだけ現れる、青い火をまとった大きな鳥。昼は、どこにいるのか、だれも知らない。氷がよく効く。',
},

[QV_MON.frog]: {
name: '雨よびの大ガエル', short: '大ガエル', lv: 133, hp: 9000, mp: 400, str: 2060, def: 470, agi: 260, mag: 1100, exp: 60000, gold: 12000,
race: 'beast', size: 'xl', boss: true, turns: 1, speed: 3.0, hit: 'bite', art: 'c12c_frog', artScale: 1.6, drops: {}, dmgK: 1, soft: QV_SOFT,
people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.5, 0.72, 0.88, 1, 1], spd: [0.7, 0.81, 0.9, 1, 1] },
tint: { hueTo: 150, sat: 1.2, light: 1.05 },
resist: { ...BOSS_STATUS, fire: 1.2, ice: 1, wind: 1, bolt: 1.2, light: 1, dark: 1 },
actions: [{ w: 3, id: 'm12c_fr_tongue' }, { w: 2, id: 'm12c_fr_dust', cond: 'notRecent:m12c_fr_dust' }, { w: 2, id: 'attack' }],
desc: 'かれ川の道の岩場にすむ、大きなカエル。鳴くと、遠くの空に雲が集まるという。炎と雷がよく効く。',
},

[QV_MON.crab]: {
name: '七色こうらの大ガニ', short: '大ガニ', lv: 136, hp: 9500, mp: 300, str: 2100, def: 600, agi: 220, mag: 950, exp: 64000, gold: 13000,
race: 'beast', size: 'xl', boss: true, turns: 1, speed: 3.0, hit: 'slash', art: 'c12d_crab', artScale: 1.6, drops: {}, dmgK: 1.02, soft: QV_SOFT,
people: { hp: [0.3, 0.5, 0.75, 1, 1], atk: [0.52, 0.7, 0.86, 1, 1], spd: [0.69, 0.82, 0.9, 1, 1] },
tint: { hueTo: 330, sat: 1.25, light: 1.1 },
resist: { ...BOSS_STATUS, fire: 1, ice: 0.9, wind: 1, bolt: 1.3, light: 1, dark: 1 },
actions: [{ w: 3, id: 'm12d_cr_pinch' }, { w: 1, id: 'm12d_cr_shell', cond: 'notRecent:m12d_cr_shell' }, { w: 2, id: 'attack' }],
desc: 'みなもと湖の岸を、横にゆっくり歩く大きなカニ。こうらが、日の光で七色に光る。雷がよく効く。',
},
};


export const QV_MAT_DROPS = {
[QV_MON.deer]: ['qv_gold_antler', 2],
[QV_MON.bird]: ['qv_blue_plume', 2],
[QV_MON.frog]: ['qv_rain_orb', 2],
[QV_MON.crab]: ['qv_rainbow_shell', 2],
};










const T = (lv, hp, str, def, agi, mag, dmgK, turns, speed, add, phase, k) => ({ lv, hp, str, def, agi, mag, dmgK, turns, speed, add, phase, k });
const PH = (hpBelow, msg, o = {}) => ({ hpBelow, msg: [msg], ...o });
export const QV_TIER_STATS = {
[QV_MON.deer]: [
T(80, 17000, 462, 250, 170, 420, 5.16, 2, 1.05, ['mqv_sweep'], null, 2),
T(105, 22000, 607, 300, 210, 700, 4.9, 2, 1.15, ['mqv_sweep', 'mqv_crush'], null, 3),
T(140, 34000, 835, 400, 260, 1100, 2.69, 2, 1.25, ['mqv_sweep', 'mqv_crush', 'mqv_deer_light', 'mqv_dispel'],
PH(0.5, '大ジカの角が、金色にもえ上がった！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
T(180, 46000, 1133, 480, 300, 1500, 2.18, 2, 1.3, ['mqv_sweep', 'mqv_crush', 'mqv_deer_light', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
PH(0.5, '大ジカの角が、金色にもえ上がった！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
],
[QV_MON.bird]: [
T(100, 15000, 2520, 260, 280, 1200, 1.01, 1, 2.3, ['m8n_bs_flame', 'mqv_sweep'], null, 2),
T(120, 19000, 2640, 300, 300, 1300, 0.96, 2, 1.3, ['mqv_sweep', 'mqv_crush'], null, 3),
T(150, 28000, 2760, 400, 320, 1400, 1.03, 2, 1.35, ['mqv_sweep', 'mqv_crush', 'mqv_bird_storm', 'mqv_dispel'],
PH(0.5, '青い火の鳥の火が、白くかがやいた！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
T(180, 37000, 2880, 480, 340, 1500, 0.82, 2, 1.4, ['mqv_sweep', 'mqv_crush', 'mqv_bird_storm', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
PH(0.5, '青い火の鳥の火が、白くかがやいた！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
],
[QV_MON.frog]: [
T(145, 12000, 2163, 480, 280, 1200, 1.09, 1, 3.0, ['mqv_sweep'], null, 2),
T(155, 15500, 2266, 500, 290, 1300, 0.93, 2, 1.65, ['mqv_sweep', 'mqv_crush'], null, 3),
T(165, 22000, 2369, 520, 300, 1400, 0.87, 2, 1.75, ['mqv_sweep', 'mqv_crush', 'mqv_frog_rain', 'mqv_dispel'],
PH(0.5, '大ガエルが鳴くと、空が真っ暗になった！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
T(180, 30000, 2472, 540, 320, 1500, 0.68, 2, 1.8, ['mqv_sweep', 'mqv_crush', 'mqv_frog_rain', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
PH(0.5, '大ガエルが鳴くと、空が真っ暗になった！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
],
[QV_MON.crab]: [
T(148, 13000, 2205, 620, 240, 1100, 1.08, 1, 3.0, ['mqv_sweep'], null, 2),
T(158, 17000, 2310, 640, 250, 1200, 0.95, 2, 1.65, ['mqv_sweep', 'mqv_crush'], null, 3),
T(168, 23000, 2415, 660, 260, 1300, 0.89, 2, 1.75, ['mqv_sweep', 'mqv_crush', 'mqv_crab_wave', 'mqv_dispel'],
PH(0.5, '大ガニのこうらが、七色にまぶしく光った！\n力が、どんどんわいてくる…！', { buff: { atk: 1.2 } }), 5),
T(180, 31000, 2520, 680, 280, 1400, 0.67, 2, 1.8, ['mqv_sweep', 'mqv_crush', 'mqv_crab_wave', 'mqv_dispel', 'mqv_roar', 'mqv_gather'],
PH(0.5, '大ガニのこうらが、七色にまぶしく光った！\n動きが、とても速くなった！', { turns: 3, buff: { atk: 1.15 } }), 8),
],
};

const STAR5_MAT = { [QV_MON.deer]: QV_ITEM.antler5, [QV_MON.bird]: QV_ITEM.plume5, [QV_MON.frog]: QV_ITEM.rainOrb5, [QV_MON.crab]: QV_ITEM.shell5 };

const ADD_W = { mqv_sweep: [2, null], mqv_crush: [1, 'notRecent:mqv_crush'], mqv_dispel: [1, 'notRecent:mqv_dispel'], mqv_roar: [1, 'notRecent:mqv_roar'] };
const addAction = (id) => {
const [w, cond] = ADD_W[id] || [2, `notRecent:${id}`];
return cond ? { w, id, cond } : { w, id };
};



const PEOPLE_ATK = {
[QV_MON.deer]: [[0.67, 0.83, 0.88], [0.78, 0.86, 0.88]],
[QV_MON.bird]: [[0.5, 0.76, 0.83], [0.62, 0.79, 0.87]],
[QV_MON.frog]: [[0.55, 0.73, 0.88], [0.62, 0.79, 0.89]],
[QV_MON.crab]: [[0.53, 0.71, 0.86], [0.64, 0.79, 0.89]],
};
const PEOPLE_PULL = { [QV_MON.deer]: 0.2, [QV_MON.bird]: 0.35, [QV_MON.frog]: 0.08, [QV_MON.crab]: 0.06 };

function makeTier(id, t, s) {
const m = MONSTERS_QV[id];
const have = new Set(m.actions.map((a) => a.id));
const actions = [...m.actions, ...s.add.filter((a) => !have.has(a)).map(addAction)];
const out = {
...m, name: `${m.name}（${tierName(t)}）`, short: `${m.short}（${tierName(t)}）`, lv: s.lv, hp: s.hp, str: s.str, def: s.def, agi: s.agi, mag: s.mag, mp: 9999,
exp: Math.round(m.exp * s.k), gold: Math.round(m.gold * s.k),
turns: s.turns, speed: s.speed, dmgK: s.dmgK, actions,

people: Object.fromEntries(Object.entries(m.people).map(([k, a]) => [k, a.map((v) => Math.round((v + (1 - v) * PEOPLE_PULL[id] * (t / 4)) * 100) / 100)])),
artScale: Math.round(m.artScale * (1 + 0.02 * t) * 100) / 100, // 上の 段ほど 少し 大きい（幻で 8%）
qvTier: t, qvBase: id,
};
const [mid, top] = PEOPLE_ATK[id], base = m.people.atk;
out.people.atk = base.map((v, i) => (i > 2 ? v : Math.round((t === 1 ? (v + mid[i]) / 2 : t === 2 ? mid[i] : t === 3 ? (mid[i] + top[i]) / 2 : top[i]) * 100) / 100));
if (s.phase) out.phases = [{ ...s.phase, addActions: (s.phase.addActions || []).map(addAction) }];
return out;
}
for (const [id, list] of Object.entries(QV_TIER_STATS)) {
list.forEach((s, i) => {
const t = i + 1;
MONSTERS_QV[tierMon(id, t)] = makeTier(id, t, s);

QV_MAT_DROPS[tierMon(id, t)] = t === 4 ? [STAR5_MAT[id], 4] : QV_MAT_DROPS[id];
});
}


export function addQvHidden(table) {
for (const [id, v] of Object.entries(MONSTERS_QV)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
}
