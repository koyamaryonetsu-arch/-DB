










import { SOUTH_PLACES } from '../maps/south.js?v=920969a41edb';


export const ARENA_OPEN_FLAG = 'c4_clear';




const SAF = SOUTH_PLACES.safara;
const SF = (x, y) => ({ x: SAF.x + x, y: SAF.y + y });
export const ARENA_MAP = 'south';
export const ARENA_POS = {
desk: SF(41, 30), clerk: SF(43, 30), ring: SF(46, 30), wall: [SF(46, 24), SF(47, 24)], bet: SF(48, 28), sign: SF(40, 33),
fans: [SF(45, 34), SF(48, 34), SF(45, 26)],
};
export const ARENA_RANKS = [
{
rank: 1, lv: 36, champ: '力自慢の戦士', battles: ['ar1_1', 'ar1_2', 'ar1_3'],
first: { items: ['ar_power_bangle'], medals: 1 }, repeatGold: 600,
hint: '大きく息をすって力をためたら、次の番に「ばくれつかぶとわり」。身を守ろう。',
},
{
rank: 2, lv: 39, champ: '砂嵐三兄弟', battles: ['ar2_1', 'ar2_2', 'ar2_3'],
first: { items: ['ar_sand_bandana'], medals: 2 }, repeatGold: 900,
hint: '長男が口笛をふいたら、3人の合体技。弟たちを先に倒すと、合体技が弱くなる。',
},
{
rank: 3, lv: 42, champ: 'ランプの大魔人', battles: ['ar3_1', 'ar3_2', 'ar3_3'],
first: { items: ['ar_genie_cape'], medals: 2 }, repeatGold: 1200,
hint: '体が金色に光っている間は、呪文が跳ね返される。武器や特技で戦おう。',
},
{
rank: 4, lv: 45, champ: '太陽と月の剣士', battles: ['ar4_1', 'ar4_2', 'ar4_3'],
first: { items: ['ar_twin_shield'], medals: 3 }, repeatGold: 1600,
hint: '片方を倒すと、もう片方が「よみがえりのまい」。2人を同じころに倒そう。まいは大きなダメージで止められる。',
},
{
rank: 5, lv: 48, champ: '闘技場の王者ガルム', battles: ['ar5_1', 'ar5_2', 'ar5_3'],
first: { items: ['ar_champ_belt'], medals: 3 }, repeatGold: 2200,
hint: '大剣を天にかかげ、王者の気が集まったら、次は「王者の一撃」。身を守ろう。',
},
{
rank: 6, lv: 50, champ: '砂ザメの王', battles: ['ar6_1', 'ar6_2', 'ar6_3'], legend: true, needFlag: 'c5_gaia',
lockText: '（空にうかぶ大地の、島をくらう大きな魔物を倒すと、開くらしい）',
first: { items: ['ar_shark_charm'], medals: 3 }, repeatGold: 3500,
hint: '砂にもぐったら、次の番まで攻撃が届かない。砂がもり上がったら大ジャンプ。身を守ろう。',
},
{
rank: 7, lv: 53, champ: '七色の魔導王', battles: ['ar7_1', 'ar7_2', 'ar7_3'], legend: true, needFlag: 'c5_nshadow',
lockText: '（星読みの里の、思い出の迷宮の奥の影を倒すと、開くらしい）',
first: { items: ['ar_prism_crown'], medals: 4 }, repeatGold: 4500,
hint: 'よろいと同じ属性の攻撃は、吸い込まれて回復してしまう。弱点（炎⇔氷・雷⇔風）でよろいをくだこう。',
},
{
rank: 8, lv: 56, champ: '伝説のチャンピオン', battles: ['ar8_1', 'ar8_2', 'ar8_3'], legend: true, needFlag: 'c5_nocto1',
lockText: '（大地の神殿の奥で、ある少年と戦ったあとに、開くらしい）',
first: { items: ['ar_legend_belt', 'ar_legend_mantle'], medals: 5 }, repeatGold: 6000,


key: 'ryuou_seal',
hint: '剣を高くかかげたら、3人の合体技の合図。弟子を先に倒すと弱くなる。',
},


{
rank: 9, lv: 66, champ: '炎と氷の竜兄弟', battles: ['ar9_1', 'ar9_2', 'ar9_3'], legend: true, needFlag: 'c6_clear',
lockText: '（千年前の、大きな時計の戦いを乗り越えると、開くらしい）',
first: { items: ['ar_twin_dragon_charm'], mats: [['star_shard', 5], ['silver_shard', 5], ['limit_stone', 2]], medals: 6 }, repeatGold: 8000, repeatMats: [['limit_stone', 1]],
hint: '竜が大きく息をすったら、次はブレス。身を守ろう。炎の竜には氷、氷の竜には炎。2ひきを同じころに倒そう。',
},
{
rank: 10, lv: 74, champ: '星の大王者レグルス', battles: ['ar10_1', 'ar10_2', 'ar10_3'], legend: true, needFlag: 'c7_karim',
lockText: '（緑の王国の、水の神殿の戦いを乗り越えると、開くらしい）',
first: { items: ['ar_star_king_brooch'], mats: [['star_shard', 8], ['silver_shard', 6], ['limit_stone', 3]], medals: 8 }, repeatGold: 10000, repeatMats: [['limit_stone', 1]],
hint: 'よろいと同じ属性は吸い込まれる。弱点でくだこう。たてがみがかがやいたら合体技の合図。アルタとベガを先に倒そう。',
},

{
rank: 11, lv: 82, champ: '白銀の大王者ボレアス', battles: ['ar11_1', 'ar11_2', 'ar11_3'], legend: true, needFlag: 'c7_clear',
lockText: '（千年前の、雪と氷の山の戦いを乗り越えると、開くらしい）',
first: { items: ['ar_silver_north_star'], mats: [['star_shard', 10], ['silver_shard', 8], ['limit_stone', 4]], medals: 10 }, repeatGold: 12000, repeatMats: [['limit_stone', 1]],
hint: '凍った体には、炎いがいはほとんど効かない。炎でとかすと大チャンス！雪だるまと雪の子は、王者をまたこおらせる。先に倒そう。',
},

{
rank: 12, lv: 88, champ: '深海の大王者リヴァイアス', battles: ['ar12_1', 'ar12_2', 'ar12_3'], legend: true, needFlag: 'c8_hades',
lockText: '（千年前の、海の底の青い火の戦いを乗り越えると、開くらしい）',
first: { items: ['ar_deep_sea_pearl'], mats: [['star_shard', 12], ['silver_shard', 10], ['limit_stone', 5]], medals: 12 }, repeatGold: 14000, repeatMats: [['limit_stone', 1]],
hint: 'あわのよろいは、どんな攻撃でも1回当たると1つはじける。普通の攻撃や、みんなをねらう技で、あわをわろう。あわがなくなったら大チャンス！あわが多いほど、大渦潮は強いぞ。',
},

{
rank: 13, lv: 96, champ: '時の大王者クロノガルド', battles: ['ar13_1', 'ar13_2', 'ar13_3'], legend: true, needFlag: 'c8_solitus',
lockText: '（第8章を、最後までクリアすると、開くらしい）',
first: { items: ['ar_time_hourglass'], mats: [['star_shard', 14], ['silver_shard', 12], ['limit_stone', 6]], medals: 14 }, repeatGold: 16000, repeatMats: [['limit_stone', 1]],
hint: '砂時計を逆さまにしたら、次の番までに受けたダメージは、まきもどされてしまう。その間は、おともをねらうか、守りや回復をしよう。まきもどす時がないと、時がゆがんで大チャンス！',
},
];

export const ARENA_LEGEND_RANK = 8;
export const ARENA_MAX_RANK = ARENA_RANKS.length;
export const rankInfo = (n) => ARENA_RANKS[n - 1] || null;
export const rankLabel = (n) => (rankInfo(n)?.legend ? `伝説の部・ランク${n}` : `ランク${n}`);


export const arenaOpen = (flag) => !!flag(ARENA_OPEN_FLAG);


export function arenaRecord(c) {
const a = c?.arena && typeof c.arena === 'object' ? c.arena : {};
const r = a.r && typeof a.r === 'object' ? a.r : {};
return { r, rep: Number.isFinite(a.rep) ? a.rep : 0 };
}
export const rankCleared = (c, n) => (arenaRecord(c).r[n]?.n || 0) > 0;

export function bestRank(c) {
let best = 0;
for (const R of ARENA_RANKS) if (rankCleared(c, R.rank)) best = R.rank;
return best;
}



export function rankOpen(n, flag, c) {
const R = rankInfo(n);
if (!R) return { ok: false, why: 'none' };
if (!arenaOpen(flag)) return { ok: false, why: 'closed' };
if (R.needFlag && !flag(R.needFlag)) return { ok: false, why: 'story' };
if (n > 1 && !rankCleared(c, n - 1)) return { ok: false, why: 'prev' };
return { ok: true };
}

export function visibleRanks(flag) {
return ARENA_RANKS.filter((R) => !R.needFlag || flag(R.needFlag) || R.rank === 6).map((R) => R.rank);
}


export function noteClear(c, n, now, withNames = []) {
const a = arenaRecord(c);
const prev = a.r[n];
const first = !(prev?.n > 0);
const r = { ...a.r, [n]: first ? { n: 1, at: now, with: withNames.slice(0, 5) } : { ...prev, n: (prev.n || 0) + 1 } };
c.arena = { ...(c.arena && typeof c.arena === 'object' ? c.arena : {}), r, rep: a.rep };
return first;
}

export function nextRepeatMedal(c) {
const a = arenaRecord(c);
const rep = a.rep + 1;
c.arena = { ...(c.arena && typeof c.arena === 'object' ? c.arena : {}), r: a.r, rep };
return `arena_rep_${rep}`;
}
export const firstMedalId = (n, i) => `arena_r${n}_${i}`;


export function mergeArena(b, a, t) {
if (!a && !t) return undefined;
const A = arenaRecord({ arena: a }), T = arenaRecord({ arena: t }), B = arenaRecord({ arena: b });
const r = {};
for (const k of new Set([...Object.keys(A.r), ...Object.keys(T.r)])) {
const x = A.r[k], y = T.r[k], z = B.r[k];
const n = Math.max(x?.n || 0, y?.n || 0, (x?.n || 0) + (y?.n || 0) - (z?.n || 0));
if (!(n > 0)) continue;
const ats = [x?.at, y?.at].filter(Number.isFinite);
const first = x?.n > 0 && (!(y?.n > 0) || (x.at ?? 9e15) <= (y.at ?? 9e15)) ? x : y;
r[k] = { n, at: ats.length ? Math.min(...ats) : undefined, with: Array.isArray(first?.with) ? first.with.slice(0, 5) : [] };
}
const out = { r, rep: Math.max(A.rep, T.rep) };

for (const k of ['bets', 'betWins']) {
const v = Math.max(0, (a?.[k] || 0) + (t?.[k] || 0) - (b?.[k] || 0));
if (v) out[k] = v;
}
return out;
}



export function wallRows(characters, limit = 30) {
const rows = [];
for (const c of Object.values(characters || {})) {
if (!c || c.species) continue;
const best = bestRank(c);
if (!best) continue;
const rec = arenaRecord(c).r;
rows.push({
id: c.id, name: c.name, best, at: rec[best]?.at, with: rec[best]?.with || [],
ranks: ARENA_RANKS.map((R) => rec[R.rank]?.n || 0),
});
}
rows.sort((x, y) => y.best - x.best || (x.at ?? 9e15) - (y.at ?? 9e15) || (x.name < y.name ? -1 : 1));
return rows.slice(0, limit);
}





export const BET_LV = 30;
export const BET_POOL = [
'king_pururin', 'golem', 'chibi_dragon', 'star_panther', 'demon_knight', 'yeti', 'ice_golem', 'kiba_walrus',
'fire_hound', 'obsidian_knight', 'star_wyvern', 'frost_drake', 'scorpion_soldier', 'sandstone_golem', 'lamp_genie', 'sand_shark',
'castle_armor', 'water_dragon', 'pegasus', 'bone_dragon', 'gargoyle', 'fairy_dragon', 'headless', 'gold_golem',
];
export const BET_AMOUNTS = [10, 100, 500, 1000, 5000];

export const BET_PAIRS = [[0, 1], [2, 3]];

export const BET_HOUSE = 0.12;
export const ODDS_MIN = 1.1;
export const ODDS_MAX = 50;


export const ODDS_TRIES = 14;

export const duelRate = (wins, tries) => (wins + 1) / (tries + 2);


export function winChances(pw) {
const p = (i, j) => pw[i][j];
const semi = [p(0, 1), 1 - p(0, 1), p(2, 3), 1 - p(2, 3)];
return pw.map((_, i) => {
const others = i < 2 ? [2, 3] : [0, 1];
return semi[i] * others.reduce((s, j) => s + semi[j] * p(i, j), 0);
});
}

export function oddsOf(chance) {
const raw = (1 - BET_HOUSE) / Math.max(0.0001, chance);
return Math.max(ODDS_MIN, Math.min(ODDS_MAX, Math.floor(raw * 10) / 10));
}

export const payout = (bet, odds, hit) => (hit ? Math.floor(bet * odds) : 0);
