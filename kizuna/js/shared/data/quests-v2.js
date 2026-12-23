












import { jobLine, jobLineNames } from './fq-common.js?v=fa5bfdad8296';
import { MONSTERS } from './monsters.js?v=fa5bfdad8296';
import { QV_ITEM } from './qv-items.js?v=fa5bfdad8296';
import { QV_MON } from './qv-monsters.js?v=fa5bfdad8296';

import { QV_TIERS, QV_TIER_TOP, TIER_SKIP_LV, tierName, tierMon, tierEnc, clampTier } from './qv-tiers.js?v=fa5bfdad8296';

export { QV_TIERS, QV_TIER_TOP, TIER_SKIP_LV, tierName, tierMon, tierEnc };

import { C13B, C13B_BATTLE, C13B_DAWN_ITEM } from '../maps/c13b-flags.js?v=fa5bfdad8296';

import { C13C, C13C_BATTLE, C13C_BOOTS_ITEM, C13C_PREP } from '../maps/c13c-flags.js?v=fa5bfdad8296';

import { C13D } from '../maps/c13d-flags.js?v=fa5bfdad8296';


export const QV_SNOOZE = 3;

export const QV_BEFRIEND = 0.2;

export const QV_TAKEN = 2;


export const qvFlag = {
met: (id) => `q${id}m`,
on: (id) => `q${id}s`,
done: (id) => `q${id}d`,
friend: (id) => `q${id}f`,
};
export const qvKey = (id, sub = '') => `q${id}${sub}`;

export const qvStep = (c, id) => Number(c?.quests?.[qvKey(id)]) || 0;
export const qvBits = (c, id) => Number(c?.quests?.[qvKey(id, 'b')]) || 0;
export const qvSnooze = (c, id) => Number(c?.quests?.[qvKey(id, 'z')]) || 0;
export function setQv(c, key, v) {
c.quests = c.quests && typeof c.quests === 'object' ? c.quests : {};
if (!v) delete c.quests[key];
else c.quests[key] = v;
}
export const bitCount = (b) => [1, 2, 4].filter((k) => b & k).length;







export const QV_MEET = [
{
id: 'a1', part: 1, name: '灯台の明かりをともせ', place: 'port', map: 'sea', town: 'カモメ港',
need: 'c5_clear', night: true, roots: ['setsubiya'], job: '設備屋',
who: '灯台守の孫ミナト', npc: 'qv_a1_host', sprite: 'fq_fisher_boy', spot: [14, 36],
cond: '設備屋の系統の人がパーティーにいて、夜にカモメ港に入る（第1部クリアのあと）',
reward: { vehicle: 'qv_lamp_car', items: [[QV_ITEM.jobSeed, 1]], gold: 3000, title: '灯台の明かり番' },
},
{
id: 'a2', part: 2, name: '白雪の里の、雪の竜まつり', place: 'p_shirayuki', map: 'c7i_snow', town: '白雪の里',
need: 'c7_clear', race: 'dragon', lv: 75,
who: '里の子どもユキマル', npc: 'qv_a2_host', sprite: 'snow_kid', spot: [56, 54],
cond: '竜の種族の魔物の仲間をパーティーに連れて、白雪の里に入る（第7章クリアのあと・レベル75から）',
reward: { egg: { theme: 'ice' }, gold: 2000, title: '雪の竜づくりの名人' },
},
{
id: 'a3', part: 3, name: '星の子のお弁当', place: 'c11a_perch', map: 'c11a_perch', town: '止まり木の島',
need: 'c11_act1', night: false, roots: ['cook'], job: '料理人', item: 'star_shard',
who: '星の子どものキラ', npc: 'qv_a3_host', sprite: 'c11a_folk1', spot: [10, 10],
cond: '料理人の系統の人がパーティーにいて、星のかけらを持って、昼に止まり木の島に入る（第3部第3章第1幕のあと）',
reward: { items: [[QV_ITEM.jobSeed, 3]], gold: 2000, title: '星の子のコックさん' },
},
{
id: 'a4', part: 4, name: '水の都の、家族自慢大会', place: 'c12c_capital', map: 'c12c_capital', town: '水の都アクアリア',
need: 'c12_act3', fam: 3,
who: '都の子どものシズク', npc: 'qv_a4_host', sprite: 'girl', spot: [14, 16],
cond: '家族が3人そろって、水の都アクアリアに入る（第4部第1章第3幕のあと）',
reward: { vehicle: 'qv_family_bike', items: [[QV_ITEM.jobSeed, 1]], gold: 3000, title: '自慢の家族' },
},

{
id: 'a5', part: 4, name: 'ハーベスタの、子ども会議', place: 'c13a_town', map: 'c13a_town', town: 'ハーベスタ',
need: C13D.start, night: false, roots: ['schoolkid'], job: '小学生',
who: '町の子どもモモ', npc: 'qv_a5_host', sprite: 'girl', spot: [20, 20],
cond: '小学生の系統の人がパーティーにいて、昼にハーベスタに入る（第4部第2章第4幕が始まったあと）',
reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 3000, title: '子ども会議の議長' },
},
];
export const QV_MEET_BY_ID = Object.fromEntries(QV_MEET.map((q) => [q.id, q]));
export const QV_MEET_BY_PLACE = Object.fromEntries(QV_MEET.map((q) => [q.place, q]));







export const QV_WANTED = [
{
id: 'w1', name: '黄金の角の大ジカ', mon: QV_MON.deer, enc: 'qv_w1', land: 'old', map: 'north', zone: 'n_forest', area: [18, 78, 22, 18],
mark: { map: 'north', x: 28, y: 86 }, need: 'c5_clear', night: false, glow: '#ffd84a',
where: 'シロガネ地方の西の、静か雪の森', base: 'moss_deer', color: 'gold',
drop: QV_ITEM.antler,
reward: { items: [[QV_ITEM.antler, 1], [QV_ITEM.jobSeed, 1]], gold: 5000, title: '黄金の角を見た人' },
eggs: ['forest', 'light'], seed: 'seed_agi', legend: 'shadow', star5: QV_ITEM.antler5, title5: '金色の森の王者',
},
{
id: 'w2', name: '青い火の鳥', mon: QV_MON.bird, enc: 'qv_w2', land: 'old', map: 'south', zone: 's_dune', area: [64, 24, 24, 20],
mark: { map: 'south', x: 76, y: 34 }, need: 'c7_clear', night: true, glow: '#58b4ff',
where: 'コガネ地方の真ん中の、コガネ砂丘（夜だけ）', base: 'ember_bird', color: 'shadow',
drop: QV_ITEM.plume,
reward: { egg: { theme: 'lava' }, items: [[QV_ITEM.plume, 1]], gold: 6000, title: '夜空の見張り番' },
eggs: ['lava', 'wind'], seed: 'seed_mag', legend: 'shadow', star5: QV_ITEM.plume5, title5: '青い夜空の王者',
},
{
id: 'w3', name: '雨よびの大ガエル', mon: QV_MON.frog, enc: 'qv_w3', land: 'new', map: 'c12c_field', zone: 't12c_field', area: [34, 26, 22, 10],
mark: { map: 'c12c_field', x: 44, y: 31 }, need: 'c12_act3', night: false, glow: '#5ae08a',
where: '大陸の、かれ川の道の南の岩場', base: 'c12c_frog', color: 'gold',
drop: QV_ITEM.rainOrb,
reward: { items: [[QV_ITEM.rainOrb, 1], [QV_ITEM.jobSeed, 2]], gold: 10000, title: '雨をよぶ人' },
eggs: ['bolt', 'water'], seed: 'seed_hp', legend: 'dark', star5: QV_ITEM.rainOrb5, title5: '雨雲の王者',
},
{
id: 'w4', name: '七色こうらの大ガニ', mon: QV_MON.crab, enc: 'qv_w4', land: 'new', map: 'c12d_lake', zone: 't12d_lake', area: [2, 14, 28, 7],
mark: { map: 'c12d_lake', x: 16, y: 16 }, need: 'c12_act4', night: false, glow: '#ff7ad0',
where: '大陸の、みなもと湖の南の岸', base: 'c12d_crab', color: 'red',
drop: QV_ITEM.shell,
reward: { egg: { theme: 'water' }, items: [[QV_ITEM.shell, 1]], gold: 10000, title: '七色の岸の主' },
eggs: ['water', 'light'], seed: 'seed_def', legend: 'red', star5: QV_ITEM.shell5, title5: '七色の湖の王者',
},
];
export const QV_WANTED_BY_ID = Object.fromEntries(QV_WANTED.map((w) => [w.id, w]));

export const wantedSymId = (w) => `q${w.id}`;
export const QV_WANTED_BY_SYM = Object.fromEntries(QV_WANTED.map((w) => [wantedSymId(w), w]));





export const tierNow = (c, w) => clampTier(c?.quests?.[qvKey(w.id, 'k')]);

export const tierClearedOf = (q, done) => Math.max(Math.min(QV_TIERS.length, Math.floor(Number(q) || 0)), done ? 1 : 0);
export const tierCleared = (c, w) => tierClearedOf(c?.quests?.[qvKey(w.id, 'c')], !!c?.flags?.[qvFlag.done(w.id)]);

export const tierLv = (w, t) => MONSTERS[tierMon(w.mon, t)]?.lv || MONSTERS[w.mon]?.lv || 1;

export const tierSkipped = (bits, t) => !!((Number(bits) || 0) & (1 << t));
export const tierSkips = (c, w) => Number(c?.quests?.[qvKey(w.id, 'x')]) || 0;

export const tierBeaten = (c, w, t) => t < tierCleared(c, w) && !tierSkipped(tierSkips(c, w), t);

export function tierReach(w, cleared, avgLv = 0) {
let t = Math.min(QV_TIER_TOP, cleared);
while (t < QV_TIER_TOP && avgLv >= tierLv(w, t) + TIER_SKIP_LV) t++;
return t;
}

export const tierOpen = (w, cleared, t, avgLv = 0) => t >= 0 && t <= tierReach(w, cleared, avgLv);


export function tierWin(c, w, t, cleared = tierCleared(c, w)) {
let bits = tierSkips(c, w) & ~(1 << t);
for (let i = cleared; i < t; i++) bits |= 1 << i;
setQv(c, qvKey(w.id, 'x'), bits);
if (t > 0 && t + 1 > cleared) setQv(c, qvKey(w.id, 'c'), t + 1);
}

export const wantedEnc = (w, t) => tierEnc(w.enc, clampTier(t));


export function tierRepeatExp(b, c) {
for (const e of b?.enemies || []) {
const m = MONSTERS[e.species];
if (m?.qvTier !== QV_TIER_TOP) continue;
const w = QV_WANTED.find((x) => x.mon === m.qvBase);
if (!w || tierCleared(c, w) <= QV_TIER_TOP) continue;
e.rewardExpK = MONSTERS[m.qvBase].exp / m.exp; // 強さで かわる ほうしゅうの しくみ（data/treasure.js の scaledRewardBonus）
e.rewardGoldK = 1;
}
}


const TIER_GOLD = [1, 2, 3, 4, 6];
export function wantedTierReward(w, t) {
if (!(t > 0)) return w.reward;
const gold = w.reward.gold * TIER_GOLD[t];
switch (t) {

case 1: return { gold, items: [[w.drop, 3], ['star_shard', 5], ['silver_shard', 5]] };

case 2: return { gold, egg: { theme: w.eggs[0] }, items: [[QV_ITEM.jobSeed, 3], [w.seed, 3]] };

case 3: return { gold, egg: { theme: w.eggs[1] }, friend: { color: w.legend, plus: 5 }, items: [[w.drop, 2]] };

default: return { gold, title: w.title5, friend: { color: 'gold', plus: 10 }, items: [[w.star5, 2], [w.drop, 3]] };
}
}









export const QV_PREP = [
{ id: 'c1', kingdom: '明かりの国', open: true, fight: C13B_BATTLE.dracul, item: C13B_DAWN_ITEM, weak: 'こうもりのむれ', name: '朝日のかけら', found: C13B.village, end: C13B.act2 },
{ id: C13C_PREP, kingdom: '風の国', open: true, fight: C13C_BATTLE.witch, item: C13C_BOOTS_ITEM, weak: 'たつまき', name: '金のくつ', found: C13C.village, end: C13C.act3 },
];
export const QV_PREP_NAMES = new Set(QV_PREP.map((p) => p.name).filter(Boolean));
export const QV_PREP_BY_ID = Object.fromEntries(QV_PREP.map((p) => [p.id, p]));

export function prepsFor(fight, has, list = QV_PREP) {
return list.filter((p) => p.open && p.fight === fight && p.item && has(p.item));
}

export const prepReady = (b, id) => (b?.prep?.[id] || 0) > 0;

export function prepUse(b, id, list = QV_PREP) {
if (!prepReady(b, id)) return null;
b.prep[id] -= 1;
const p = list.find((x) => x.id === id);
return p ? `先回りの品の力で、${p.weak}が1回弱まった！` : null;
}

export const prepNote = (p, itemName) => `${itemName}を持っている！\n${p.weak}が1回弱まる。`;



export function meetCondOk(q, env) {
if (q.need && !env.flag(q.need)) return false;
if (q.night === true && !env.night) return false;
if (q.night === false && env.night) return false;
if (q.roots && !(env.chars || []).some((c) => c && !c.species && jobLine(q.roots).has(c.job))) return false;
if (q.race && !env.races?.has(q.race)) return false;
if (q.fam && !((env.famN || 0) >= q.fam)) return false;
if (q.lv && !((env.level || 0) >= q.lv)) return false;
if (q.item && !env.has?.(q.item)) return false;
return true;
}

export function meetReady(q, c, env) {
const f = (k) => !!c?.flags?.[k];
if (f(qvFlag.done(q.id)) || f(qvFlag.on(q.id))) return false;

if (qvStep(c, q.id) >= QV_TAKEN) return false;
if (f(qvFlag.met(q.id)) && qvSnooze(c, q.id) > 0) return false;
return meetCondOk(q, env);
}

export function racesOf(chars) {
return new Set((chars || []).filter((c) => c?.species).map((c) => MONSTERS[c.species]?.race).filter(Boolean));
}
export const needJobText = (q) => {
const names = jobLineNames(q.roots);
return `${q.job}の人が、パーティーにいてくれたら…。\n（${names.slice(0, 4).join('・')}${names.length > 4 ? ' など' : ''}の人と、一緒に来よう）`;
};



export const wantedLive = (flags, w) => !!flags?.[qvFlag.on(w.id)] && (!!flags?.[w.need] || !w.need);

export const wantedOpen = (flags, w) => !w.need || !!flags?.[w.need];



export function qvTitles(c) {
const f = (k) => !!c?.flags?.[k];
const out = [...QV_MEET.filter((q) => f(qvFlag.done(q.id))), ...QV_WANTED.filter((w) => tierBeaten(c, w, 0))].map((q) => q.reward.title);

for (const w of QV_WANTED) if (w.title5 && tierCleared(c, w) > QV_TIER_TOP) out.push(w.title5);
return out;
}

export function meetText(q, c) {
const p = qvStep(c, q.id), b = qvBits(c, q.id);
switch (q.id) {
case 'a1': return p <= 2 ? '灯台島の発電機を調べよう' : p === 3 ? '発電機を直そう（設備屋の出番）' : p === 4 ? '灯台島の配電盤を調べよう' : 'カモメ港のミナトに知らせよう';
case 'a2': return p <= 2 ? `里の雪を集めよう ${bitCount(b)}/3` : 'ユキマルと、雪の竜を作ろう';
case 'a3': return p <= 2 ? `島の材料を集めよう ${bitCount(b)}/3` : 'キラにお弁当を作ろう（料理人の出番）';
case 'a4': return p <= 2 ? '広場の司会の人に話そう' : p === 3 ? `水おけを運ぶ人を手伝おう ${bitCount(b)}/3` : '司会の人に話そう（最後の出し物）';
case 'a5': return p <= 2 && bitCount(b) < 3 ? `町の子どもを集めよう ${bitCount(b)}/3` : 'モモと、子ども会議を開こう（小学生の出番）';
default: return '';
}
}


export function qvScreen(c) {
const f = (k) => !!c?.flags?.[k];
const active = [], found = [], done = [];
for (const q of QV_MEET) {
if (f(qvFlag.done(q.id))) done.push({ id: q.id, name: q.name, title: q.reward.title });
else if (f(qvFlag.on(q.id))) active.push({ id: q.id, name: q.name, text: meetText(q, c), quit: true });
else if (f(qvFlag.met(q.id))) found.push({ id: q.id, name: q.name, text: `${q.town}の${q.who}が「！」で待っている${qvStep(c, q.id) >= QV_TAKEN ? '（やめたところから、続きができる）' : ''}` });
}

for (const p of QV_PREP) {
if (!p.open || !p.name) continue;
if ((c?.keyItems || []).includes(p.item)) done.push({ id: p.id, name: `先回り「${p.name}」`, title: `${p.kingdom}のボスが1回弱まる` });
else if (f(p.found) && !f(p.end)) active.push({ id: p.id, name: `先回り「${p.name}」`, text: `${p.kingdom}のボスが楽になる品。行かなくても、先へ進める` });
}
for (const w of QV_WANTED) {
const t = tierNow(c, w), cl = tierCleared(c, w);
if (f(qvFlag.on(w.id))) active.push({ id: w.id, name: `手配書「${w.name}」`, text: `強さ：${tierName(t)}。最後に見たのは、${w.where}`, quit: true });

if (f(qvFlag.done(w.id))) done.push({ id: w.id, name: `手配書「${w.name}」${cl > 1 ? `（${tierName(cl - 1)}までクリア）` : ''}`, title: cl > QV_TIER_TOP ? w.title5 : tierBeaten(c, w, 0) ? w.reward.title : '' });
}
return { active, found, done };
}
export const qvHasList = (c) => {
const s = qvScreen(c);
return s.active.length + s.found.length + s.done.length > 0;
};



export function qvSubQuests(c) {
const f = (k) => !!c?.flags?.[k];
const out = [];
for (const q of QV_MEET) {
if (!f(qvFlag.on(q.id)) || f(qvFlag.done(q.id))) continue;
const p = qvStep(c, q.id), b = qvBits(c, q.id);
const base = { qv: true, name: q.name, text: meetText(q, c), hint: meetText(q, c) };
if (q.id === 'a1') out.push(p >= 5 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: p >= 4 ? 'qv_a1_panel' : 'qv_a1_gen', ready: false });
if (q.id === 'a2') out.push(p >= 3 || bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a2_snow${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
if (q.id === 'a3') out.push(p >= 3 || bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a3_item${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
if (q.id === 'a5') out.push(p >= 3 || bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a5_kid${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
if (q.id === 'a4') out.push(p === 3 && bitCount(b) < 3 ? { ...base, who: 'qv_a4_mc', find: `qv_a4_pail${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false } : { ...base, who: 'qv_a4_mc', ready: true });
}
for (const w of QV_WANTED) {
if (!f(qvFlag.on(w.id))) continue;
const tn = tierName(tierNow(c, w));
out.push({ qv: true, name: `手配書「${w.name}」`, at: w.mark, ready: false, text: `強さ：${tn}。最後に見たのは、${w.where}`, hint: `${w.name}（${tn}）を、最後に見たのは、${w.where}。光っている大きな魔物を探そう。` });
}
return out;
}



export function applyPrep(b, fight, has, list = QV_PREP) {
const ps = prepsFor(fight, has, list);
if (!ps.length || !b) return [];
b.prep = { ...(b.prep || {}) };
for (const p of ps) b.prep[p.id] = 1;
return ps;
}






export function peopleCount(allies) {
const n = (allies || []).reduce((s, a) => s + (a.kind === 'monster' || a.mon ? 0.5 : 1), 0);
return Math.max(1, Math.min(5, Math.round(n)));
}
export function scaleByPeople(b, monsters = MONSTERS) {
if (!b?.enemies?.length) return 0;
const n = peopleCount(b.allies);
for (const e of b.enemies) {
const t = monsters[e.species]?.people;
if (!t) continue;
const k = (key) => Number(t[key]?.[n - 1]) || 1;
e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * k('hp')));
e.atk = Math.round(e.atk * k('atk'));
e.mag = Math.round(e.mag * k('atk'));
e.speed = (e.speed || 1) * k('spd');
}
return n;
}
