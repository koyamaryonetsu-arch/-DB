








import { OBJECTIVE_TARGETS, liveTargets, whereName, subQuests } from '../data/quest-targets.js?v=a8f9a6908581';
import { OBJECTIVE_TALK } from '../data/party-talk.js?v=a8f9a6908581';
import { subQuestHints, availableSubQuests, subQuestStarted } from '../data/subquest-hints.js?v=a8f9a6908581';
import { jobLine, inLine } from '../data/fq-common.js?v=a8f9a6908581';
import { ARENA_RANKS, rankOpen, rankCleared, rankLabel, arenaOpen } from '../data/arena.js?v=a8f9a6908581';
import { MONARENA_RANKS, MONARENA_OPEN_FLAG, monRankOpen, monRankCleared } from '../data/monarena.js?v=a8f9a6908581';
import { tmLvCap, tmTitle } from '../data/treasure.js?v=a8f9a6908581';
import { tmPlaceShort } from '../data/treasure-hint.js?v=a8f9a6908581';
import { tierInfo, TIER_MAX, tmClearCount } from '../data/casino-tier.js?v=a8f9a6908581';
import { sdRecordOf, SD_OPEN_FLAG, SD_GUARD_EVERY } from '../data/secret.js?v=a8f9a6908581';
import { phantomBook } from '../data/phantom.js?v=a8f9a6908581';
import { JOBS, JOB_MAX_LEVEL } from '../data/jobs.js?v=a8f9a6908581';
import { TRIALS, trialJob, trialsCleared, trialState } from '../data/job-trials.js?v=a8f9a6908581';
import { bestiaryOrder } from '../data/companions.js?v=a8f9a6908581';
import { MONSTERS } from '../data/monsters.js?v=a8f9a6908581';
import { medalsFound, medalsGiven, medalsHeld, nextMedalReward } from '../data/casino.js?v=a8f9a6908581';
import { ITEMS } from '../data/items.js?v=a8f9a6908581';
import { MAPS, condOk } from '../maps/index.js?v=a8f9a6908581';
import { jobLabel } from '../job-label.js?v=a8f9a6908581';

import { bossHintsSeen } from '../data/boss-hints.js?v=a8f9a6908581';

import { GACHA_PRICE, GACHA_PITY, gachaWorks, gachaPool, gachaGot, ORB_PLACES, orbChestId, orbsFound, SEVEN_ORBS, ownsR88 } from '../data/gacha-r88.js?v=a8f9a6908581';
import { workName } from '../data/works.js?v=a8f9a6908581';

import { DB_PLACES, dbChestId, ballsAll, ballsFound, hasRadar, wishWaitLeft, wishWaitDays, WISH_AT_FLAG, WISH_N_FLAG } from '../data/shenron-r88.js?v=a8f9a6908581';

import { rivalTrack, rivalRec } from '../rivals-r88.js?v=a8f9a6908581';

import { C12A, C12_CHAPTER_TITLE, C12A_ACT_TITLE } from '../maps/c12a-flags.js?v=a8f9a6908581';

import { C12B, C12B_ACT_TITLE } from '../maps/c12b-flags.js?v=a8f9a6908581';

import { C12C, C12C_ACT_TITLE } from '../maps/c12c-flags.js?v=a8f9a6908581';

import { C12D, C12D_ACT_TITLE } from '../maps/c12d-flags.js?v=a8f9a6908581';

import { C13_CHAPTER, C13_TITLE_TEXT, C13_KINGDOMS, C13_STARTS } from '../maps/c13-flags.js?v=a8f9a6908581';

import { C13D, C13D_ACT_TITLE } from '../maps/c13d-flags.js?v=a8f9a6908581';

const flagFn = (c) => (k) => !!c?.flags?.[k];
const npcWhere = (id) => whereName({ npc: id }) || '';




export const CHAPTERS = [
{ n: 0, part: 1, start: null, clear: 'p_attack', title: 'ホシフル村の祭り' },
{ n: 1, part: 1, start: 'p_attack', clear: 'c1_clear', title: '始まりの星' },
{ n: 2, part: 1, start: 'c2_start', clear: 'c2_clear', title: '海を渡る風' },
{ n: 3, part: 1, start: 'c3_start', clear: 'c3_clear', title: '星の竜がねむる山' },
{ n: 4, part: 1, start: 'c4_start', clear: 'c4_clear', title: '砂の海にしずむ星' },
{ n: 5, part: 1, start: 'c5_start', clear: 'c5_clear', title: '空にうかぶ大地' },
{
n: 6, part: 2, start: 'c6_start', clear: 'c6_clear', title: '時の砂時計',
acts: [
{ n: 1, start: 'c6_start' },
{ n: 2, start: 'c6_tree' },
{ n: 3, start: 'c6_flow', title: '星読みの社', seen: 'c6_flow' },
{ n: 4, start: 'c6_kanata', title: '止まった時計塔', seen: 'c6_kanata' },
],
},
{

n: 7, part: 2, start: 'c7_start', clear: 'c7_clear', title: '最初の紋章の勇者たち', titleSeen: 'c7_arrive',
acts: [
{ n: 1, start: 'c7_start' },
{ n: 2, start: 'c7_karim', title: '海の紋章', seen: 'c7s_arrive' },
{ n: 3, start: 'c7_kai', title: 'ひとりぼっちの星', seen: 'c7i_arrive' },
],
},
{
n: 8, part: 2, start: 'c8_start', clear: null, title: '千年の約束',
acts: [
{ n: 1, start: 'c8_start', title: '月の王宮の裏切り', seen: 'c8a_arrive', clear: 'c8_jafar' },
{ n: 2, start: 'c8_jafar', title: 'よみの青い火', seen: 'c8b_arrive', clear: 'c8_hades' },
{ n: 3, start: 'c8_hades', title: 'くろがねの空中要塞', seen: 'c8c_arrive', clear: 'c8_bowser' },
{ n: 4, start: 'c8_bowser', title: '時のはざま', seen: 'c8r_arrive', clear: 'c8_solitus' },
],
},
{

n: 9, part: 3, start: 'c9_festival', clear: null, title: '落ちてきた星の子',
acts: [
{ n: 1, start: 'c9_festival', title: '星ふるえの夜', seen: 'c9_festival', clear: 'c9_act1' },

{ n: 2, start: 'c9_ring2', title: '鉱山の底の先', seen: 'c9_ring2', clear: 'c9_act2' },

{ n: 3, start: 'c9_raft_go', title: 'さかさのピラミッド', seen: 'c9_raft_go', clear: 'c9_act3' },

{ n: 4, start: 'c9_song1', title: '星の墓場', seen: 'c9_song1', clear: 'c9_act4' },
],
},
{

n: 10, part: 3, start: 'c10_start', clear: null, title: '七つの星の音',
acts: [
{ n: 1, start: 'c10_start', title: '赤と緑', seen: 'c10_start', clear: 'c10_act1' },

{ n: 2, start: 'c10b_start', title: '青と白', seen: 'c10b_start', clear: 'c10_act2' },

{ n: 3, start: 'c10c_start', title: 'むらさきと、うばわれた音', seen: 'c10c_start', clear: 'c10_act3' },

{ n: 4, start: 'c10d_start', title: '金の音と、星の橋', seen: 'c10d_start', clear: 'c10_act4' },
],
},
{

n: 11, part: 3, start: 'c11a_start', clear: null, title: '星の海',
acts: [
{ n: 1, start: 'c11a_start', title: '星の船と、星座の島', seen: 'c11a_start', clear: 'c11_act1' },

{ n: 2, start: 'c11b_start', title: '月の都と、名前のランプ', seen: 'c11b_start', clear: 'c11_act2' },

{ n: 3, start: 'c11c_start', title: 'はかりの回廊と、二つの光', seen: 'c11c_start', clear: 'c11_act3' },

{ n: 4, start: 'c11d_start', title: 'かがやきの女王と、八つめの音', seen: 'c11d_start', clear: 'c11_act4', partClear: true },
],
},
{



n: 12, part: 4, start: C12A.start, clear: null, title: C12_CHAPTER_TITLE,
acts: [
{ n: 1, start: C12A.start, title: C12A_ACT_TITLE, seen: C12A.start, clear: C12A.act1 },

{ n: 2, start: C12B.start, title: C12B_ACT_TITLE, seen: C12B.start, clear: C12B.act2 },

{ n: 3, start: C12C.start, title: C12C_ACT_TITLE, seen: C12C.start, clear: C12C.act3 },

{ n: 4, start: C12D.start, title: C12D_ACT_TITLE, seen: C12D.start, clear: C12D.act4, chapterClear: true },
],
},
{



n: C13_CHAPTER, part: 4, start: C13_STARTS, clear: null, title: C13_TITLE_TEXT, anyOrder: true,
acts: [
...C13_KINGDOMS.map((k) => ({ n: k.n, start: k.start, title: k.title, seen: k.start, clear: k.clear })),

{ n: 4, start: C13D.start, title: C13D_ACT_TITLE, seen: C13D.start, clear: C13D.act4, chapterClear: true },
],
},
];
const PART_NAMES = { 1: '第1部', 2: '第2部', 3: '第3部', 4: '第4部' };


const PART_FIRST_CHAPTER = { 3: 9, 4: 12 };
export function partOfChapter(n) {
const p = CHAPTERS.find((C) => C.n === n)?.part;
if (p) return p;
if (n >= PART_FIRST_CHAPTER[4]) return 4;
return n >= PART_FIRST_CHAPTER[3] ? 3 : 0;
}


export function chapterLabel(n) {
if (!n) return '序章';
const first = PART_FIRST_CHAPTER[partOfChapter(n)];
return `第${first ? n - first + 1 : n}章`;
}


export function storyPlace(c) {
const f = flagFn(c);
let ch = CHAPTERS[0];

const begun = (C) => (Array.isArray(C.start) ? C.start.some(f) : !!C.start && f(C.start));
for (const C of CHAPTERS) if (begun(C)) ch = C;
let act = null;
for (const A of ch.acts || []) if (f(A.start)) act = A;

if (ch.anyOrder) act = (ch.acts || []).find((A) => f(A.start) && !(A.clear && f(A.clear))) || act;
const cleared = act?.clear ? f(act.clear) : !!(ch.clear && f(ch.clear) && ch.n > 0);
const chName = chapterLabel(ch.n);
const title = !ch.titleSeen || f(ch.titleSeen) ? ch.title : '';
const actTitle = act?.title && f(act.seen) ? act.title : '';
const parts = [ch.n === 0 ? '' : PART_NAMES[ch.part], chName, act ? `第${act.n}幕` : ''].filter(Boolean);


const chClear = !!act?.chapterClear && cleared;
const label = act?.partClear && cleared ? PART_NAMES[ch.part] : chClear ? parts.slice(0, -1).join(' ') : parts.join(' ');
return { part: ch.n === 0 ? 0 : ch.part, chapter: ch.n, act: act?.n || 0, label, title, actTitle, cleared, ...(act?.partClear && cleared ? { partClear: true } : {}), ...(chClear ? { chapterClear: true } : {}) };
}


export function storyNext(c) {
const obj = String(c?.objective || '');
const specs = OBJECTIVE_TARGETS[obj];

const names = specs ? liveTargets(c, specs).map((s) => whereName(s)).filter(Boolean) : [];
const where = obj.includes('\n') ? [...new Set(names)].join('／') : names[0] || '';
const talk = OBJECTIVE_TALK[obj];
const hint = talk ? talk.kind || '' : '';

const end = /アップデート/.test(obj);
return { objective: obj, where, hint, end };
}




const STATE_ORDER = { now: 0, open: 1, wait: 2, unknown: 3, done: 4 };
const byState = (a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state];

const BOARD_WHERE = () => npcWhere('fq_board') || 'ルミナの町';


function questRows(c, board) {
const f = flagFn(c);
const ready = new Set(subQuests(c).filter((q) => q.ready).map((q) => q.name));

return subQuestHints().filter((q) => !!q.board === board && q.open.every(f) && (!q.retired || f(q.done) || subQuestStarted(c, q))).map((q) => {
const done = f(q.done);
const started = !done && subQuestStarted(c, q);
const right = done ? 'すんだ' : ready.has(q.name) ? '報告できる' : started ? '受けている' : '受けられる';
const can = board && q.roots && !done && !started ? ((q.jq ? inLine(c, q.roots) : jobLine(q.roots).has(c?.job)) ? '（今の職業かマスターした職業で解決できそう）' : `（${q.job}の職業）`) : '';
return { id: q.id, name: q.name, where: `${q.place}・${q.who}${can}`, state: done ? 'done' : started ? 'now' : 'open', right };
});
}

function boardTrack(c) {
const items = questRows(c, true);
if (!items.length) return null;
const done = items.filter((x) => x.state === 'done').length;
return {
id: 'board', name: 'お仕事いらい', now: done, total: items.length, unit: 'こ', where: `${BOARD_WHERE()}のお仕事いらい板`,
note: '張り紙を読むと、だれに会えば始まるか分かる。', items: items.sort(byState),
};
}

function sideTrack(c) {
const items = questRows(c, false);
if (!items.length) return null;
const done = items.filter((x) => x.state === 'done').length;
return { id: 'side', name: '寄り道（たのまれごと）', now: done, total: items.length, unit: 'こ', where: '', note: '町や村で、困っている人の話を聞こう。', items: items.sort(byState) };
}


function arenaTrack(c) {
const f = flagFn(c);
if (!arenaOpen(f)) return null;
const ranks = ARENA_RANKS.filter((R) => !R.needFlag || f(R.needFlag));
const items = ranks.map((R) => {
const done = rankCleared(c, R.rank);
const ok = rankOpen(R.rank, f, c).ok;
return { name: rankLabel(R.rank), where: `おすすめLv${R.lv}`, state: done ? 'done' : ok ? 'open' : 'wait', right: done ? '勝ち抜いた' : ok ? 'ちょうせんできる' : 'まだ' };
});
return {
id: 'arena', name: 'サファラ闘技場', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: 'ランク',
where: `${npcWhere('arena_desk') || '王都サファラ'}の闘技場`, note: '1つのランクは3連戦。物語を進めると、上のランクが開く。', items,
};
}


function monArenaTrack(c) {
const f = flagFn(c);
if (!f(MONARENA_OPEN_FLAG)) return null;
const ranks = MONARENA_RANKS.filter((R) => f(R.need));
const items = ranks.map((R) => {
const done = monRankCleared(c, R.rank);
const ok = monRankOpen(R.rank, f, c).ok;
return { name: `ランク${R.rank}「${R.title}」`, where: `魔物のおすすめLv${R.lv}`, state: done ? 'done' : ok ? 'open' : 'wait', right: done ? '勝ち抜いた' : ok ? 'ちょうせんできる' : 'まだ' };
});
if (!items.length) return null;
return {
id: 'monarena', name: 'モンスター闘技場', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: 'ランク',
where: 'ルミナの町の東門を出てすぐ北の、モンスター闘技場', note: '育てた魔物4ひきで戦う3連戦。', items,
};
}



function tmapTrack(c) {
const maps = Array.isArray(c?.treasureMaps) ? c.treasureMaps.filter((t) => t && Number.isFinite(t.lv)) : [];
const clears = tmClearCount(c);
if (!c?.flags?.tm_intro && !maps.length && !clears) return null;
const best = Math.max(0, ...maps.map((t) => t.lv));
const tier = tierInfo(c);
const left = maps.filter((t) => !t.cleared).sort((a, b) => a.lv - b.lv);
const items = left.map((t) => ({ name: tmTitle(t), where: tmPlaceShort(t), state: t.found ? 'now' : 'open', right: t.found ? '洞窟が開いた' : 'まだほっていない' }));
const casino = tier.tier >= TIER_MAX ? `カジノの段：${tier.name}（一番上）` : `カジノの段：${tier.name}（つぎの段まで、あと${tier.left}まい）`;
return {
id: 'tmap', name: '宝の地図', now: best, total: tmLvCap(c), unit: 'Lv', where: '地図の場所で地面を調べる',
note: `宝をほった地図：${clears}まい\n${casino}`, items,
};
}


function sdTrack(c) {
if (!c?.flags?.[SD_OPEN_FLAG]) return null;
const r = sdRecordOf(c);
const goal = (Math.floor(r.best / SD_GUARD_EVERY) + 1) * SD_GUARD_EVERY;
return {
id: 'sd', name: 'ひみつのダンジョン', now: r.best, total: goal, unit: '階', where: 'ルミナの町の南門の近く',
note: `一番深い所：${r.best ? `${r.best}階` : 'まだ入っていない'}${r.save ? `\n記録した階：${r.save}階` : ''}\n10階ごとに番人がいる。`, items: [],
};
}


function jobsTrack(c) {
const ids = Object.keys(c?.jobs || {}).filter((id) => JOBS[id]);
if (!ids.length) return null;
const items = ids.map((id) => {
const lv = c.jobs[id]?.lv || 1;
const done = lv >= JOB_MAX_LEVEL;
return { name: jobLabel(id, c), where: id === c.job ? '今の職業' : '', state: done ? 'done' : id === c.job ? 'now' : 'open', right: done ? `マスター（Lv${lv}）` : `Lv${lv}/${JOB_MAX_LEVEL}` };
}).sort(byState);
return {
id: 'jobs', name: '職業のマスター', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: 'こ',
where: `${npcWhere('priestess') || 'ルミナの町'}の神殿`, note: 'ついたことのある職業の数。マスターすると、新しい職業への道が開くことがある。', items,
};
}


function trialsTrack(c) {
const ids = Object.keys(c?.jobs || {}).filter((id) => JOBS[id] && trialJob(id));
if (!ids.length) return null;
const f = flagFn(c);
const per = TRIALS.filter((T) => !T.flag || f(T.flag)).length;
const items = ids.map((id) => {
const n = Math.min(per, trialsCleared(id, c.jobs[id]));
const st = trialState(c, id);

const right = n >= per ? `${n}/${per}すんだ` : st.canTake ? `${st.next.name}を受けられる` : `${n}/${per}`;
return { name: jobLabel(id, c), where: st.why === 'lv' ? `職業Lv${st.next.needLv}で受けられる` : '', state: n >= per ? 'done' : st.canTake ? 'open' : 'wait', right };
}).sort(byState);
return {
id: 'trials', name: '職業の試練', now: ids.reduce((s, id) => s + Math.min(per, trialsCleared(id, c.jobs[id])), 0), total: ids.length * per, unit: 'こ',
where: `${npcWhere('trial_keeper') || 'ルミナの町'}の試練の番人`, note: '試練を越えると、職業レベルの上限が上がる。', items,
};
}


function phantomTrack(c) {
const rows = phantomBook(c);
if (!rows.some((r) => r.known)) return null;
const items = rows.map((r) => (r.known
? { name: r.name, where: '', state: r.got ? 'done' : r.ready ? 'open' : 'now', right: r.got ? 'なった' : r.ready ? 'なれる！' : `条件${r.conds.filter((x) => x.done).length}/${r.conds.length}` }
: { name: '？？？', where: '', state: 'unknown', right: '' })).sort(byState);
return {
id: 'phantom', name: '幻の職業', now: rows.filter((r) => r.got).length, total: rows.length, unit: 'こ',
where: `${npcWhere('priestess') || 'ルミナの町'}の神殿`, note: '詳しい条件は、メニューの「幻の書」で見られる。', items,
};
}


function limitTrack() {
return null;
}


function zukanTrack(c) {
const order = bestiaryOrder(MONSTERS);
const bs = c?.bestiary || {};
const kills = c?.kills || {};
let seen = 0, friend = 0, bred = 0;
for (const sp of order) {
const b = bs[sp] || {};
const fr = (b.friend || 0) > 0;
const br = (b.bred || 0) > 0;
if ((b.seen || 0) > 0 || (kills[sp] || 0) > 0 || fr || br) seen++;
if (fr) friend++;
if (br) bred++;
}
return {
id: 'zukan', name: '魔物図鑑', now: seen, total: order.length, unit: 'しゅ', where: 'メニューの「図鑑」',
note: `仲間にした魔物：${friend}しゅ\n配合で生んだ魔物：${bred}しゅ`, items: [],
extra: [{ name: '仲間にした魔物', right: `${friend}しゅ` }, { name: '配合で生んだ魔物', right: `${bred}しゅ` }],
};
}


function medalTrack(c) {
const found = medalsFound(c);
if (!found) return null;
const given = medalsGiven(c);
const held = medalsHeld(c);
const next = nextMedalReward(c);
return {
id: 'medal', name: '小さなメダル', now: given + held, total: next ? next.at : given + held, unit: 'まい', where: npcWhere('medal_king') || 'メダル王の城',
note: `見つけたメダル：${found}まい\nメダル王にわたした：${given}まい\n${next ? `つぎのごほうびは${next.at}まいで` : '今もらえるごほうびは、全部もらった'}`, items: [],
};
}


function chestGroups(c) {
const f = flagFn(c);
const opened = c?.chests || {};
const groups = new Map();
for (const m of Object.values(MAPS)) {
if (m.kind !== 'dungeon' || !m.chests?.length) continue;
const key = String(m.name || m.id).split('　')[0];
const g = groups.get(key) || { name: key, total: 0, open: 0 };
for (const ch of m.chests) {
if (!condOk(ch.show, f) && !opened[ch.id]) continue;
g.total++;
if (opened[ch.id]) g.open++;
}
groups.set(key, g);
}
return [...groups.values()].filter((g) => g.open > 0 && g.total > 0);
}
function chestTrack(c) {
const groups = chestGroups(c);
if (!groups.length) return null;
const items = groups.map((g) => ({ name: g.name, where: '', state: g.open >= g.total ? 'done' : 'now', right: g.open >= g.total ? '全部開けた' : `あと${g.total - g.open}こ` })).sort(byState);
return {
id: 'chest', name: 'ダンジョンの宝箱', now: groups.reduce((s, g) => s + g.open, 0), total: groups.reduce((s, g) => s + g.total, 0), unit: 'こ',
where: '', note: '宝箱を1つでも開けたダンジョンの数。', items,
};
}


function gachaTrack(c) {
if (!c?.flags?.r88_gacha_seen) return null;
const items = gachaWorks().map((w) => {
const n = gachaPool(w).all.length, got = gachaGot(c, w);
return { name: workName(w), where: '', state: got >= n ? 'done' : 'now', right: got >= n ? '全部そろった' : `${got}/${n}（残り${n - got}こ）` };
}).sort(byState);
return {
id: 'gacha', name: '作品のガチャガチャ', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: '作品', where: 'ルミナの町・王都サファラ',
note: `1回${GACHA_PRICE}ゴールド。まだ持っていない作品の品が1つ出る（同じ品は出ない）。\n${GACHA_PITY}回続けて名品が出ないと、次は必ず名品。`, items,
};
}
function orbTrack(c) {
const n = orbsFound(c);
if (!n && !c?.flags?.r88_orb_heard) return null;
const items = ORB_PLACES.map((p) => (c?.chests?.[orbChestId(p)]
? { name: ITEMS[p.item]?.name || p.item, where: '', state: 'done', right: '見つけた' }
: { name: '？？？', where: '', state: 'unknown', right: '' })).sort(byState);
return {
id: 'orbs', name: '七つの玉', now: n, total: ORB_PLACES.length, unit: 'つ', where: npcWhere('r88_gacha_keeper_0') || 'ルミナの町',
note: '世界のあちこちに1つずつねむる玉。\nガチャガチャ屋が、うわさを1つずつ教えてくれる。\n7つそろえて山の上のほこらへ。', items,
};
}


function missionTrack(c, ctx) {
const m = ctx?.missions;
if (!m || m.offline || !m.week) return null;
const list = m.week.list || [];
return {
id: 'mission', name: '家族ミッション', now: list.filter((x) => x.done).length, total: list.length, unit: 'つ', where: 'メニューの「家族ミッション」',
note: `今週のミッション（残り${m.week.days}日）。\n家族サーバーで、2人以上が一緒に遊ぶと進む。`,
items: list.map((x) => ({ name: x.text, right: x.done ? '達成！' : `${x.now}/${x.need}`, state: x.done ? 'done' : 'now' })),
};
}

const TRACKS = [missionTrack, boardTrack, sideTrack, arenaTrack, monArenaTrack, tmapTrack, sdTrack, limitTrack, phantomTrack, jobsTrack, trialsTrack, zukanTrack, medalTrack, chestTrack, gachaTrack, orbTrack];
export const TRACK_IDS = ['mission', 'board', 'side', 'arena', 'monarena', 'tmap', 'sd', 'limit', 'phantom', 'jobs', 'trials', 'zukan', 'medal', 'chest', 'gacha', 'orbs'];

TRACKS.splice(TRACKS.indexOf(trialsTrack) + 1, 0, rivalTrack);
TRACK_IDS.splice(TRACK_IDS.indexOf('trials') + 1, 0, 'rival');

TRACKS.splice(TRACKS.indexOf(orbTrack) + 1, 0, dballTrack);
TRACK_IDS.splice(TRACK_IDS.indexOf('orbs') + 1, 0, 'dballs');

export function shioriTracks(c, ctx = {}) {
const out = [];
for (const fn of TRACKS) {
const t = fn(c || {}, ctx || {});
if (t) out.push(t);
}
return out;
}



export const REC_MAX = 3;
function sideRecs(c, tracks) {
const f = flagFn(c);
const T = Object.fromEntries(tracks.map((t) => [t.id, t]));
const out = [];
const push = (go, text, where) => { if (!out.some((r) => r.go === go)) out.push({ kind: 'side', text, where, go }); };

const boardNames = new Set(subQuestHints().filter((q) => q.board).map((q) => q.name));
const ready = subQuests(c).find((q) => q.ready);
if (ready) push(boardNames.has(ready.name) ? 'board' : 'side', `たのまれごと「${ready.name}」を報告できます`, npcWhere(ready.who));

const ph = T.phantom?.items.find((x) => x.state === 'open');
if (ph) push('phantom', `幻の職業「${ph.name}」になれます`, T.phantom.where);

if (T.medal && T.medal.now >= T.medal.total && nextMedalReward(c)) push('medal', 'メダル王から、ごほうびがもらえます', T.medal.where);

const st = c?.job && JOBS[c.job] ? trialState(c, c.job) : null;

if (st?.canTake) push('trials', `${jobLabel(c.job, c)}の${st.next.name}で、師匠のまぼろしと戦えます`, T.trials?.where || '');

const rv = T.rival ? rivalRec(c) : null;
if (rv) push('rival', rv.text, rv.where);

const ar = T.arena?.items.find((x) => x.state === 'open');
if (ar) push('arena', `サファラ闘技場の${ar.name}に、挑戦できます`, T.arena.where);
const mr = T.monarena?.items.find((x) => x.state === 'open');
if (mr) push('monarena', `モンスター闘技場の${mr.name}に、挑戦できます`, T.monarena.where);

const avail = availableSubQuests(c);
const board = avail.filter((q) => q.board);
if (board.length) {
const mine = board.filter((q) => q.roots && (q.jq ? inLine(c, q.roots) : jobLine(q.roots).has(c?.job))).length;
push('board', `受けられるお仕事いらいが${board.length}つあります${mine ? `（今の職業で解決できそうなのが${mine}つ）` : ''}`, T.board?.where || BOARD_WHERE());
}
const side = avail.filter((q) => !q.board);
if (side.length) push('side', `困っている人が${side.length}人います`, side[0].place);


if (T.tmap?.items.length) push('tmap', `まだ宝をほっていない地図が${T.tmap.items.length}まいあります`, T.tmap.items[0].where);

const cur = c?.jobs?.[c?.job];
if (cur && (cur.lv || 1) >= JOB_MAX_LEVEL && (!st || st.why === 'tier' || st.all)) push('jobs', `${jobLabel(c.job, c)}はマスターずみ。神殿で、ほかの職業にもなってみよう`, T.jobs?.where || '');

const ch = T.chest?.items.find((x) => x.state === 'now');
if (ch) push('chest', `${ch.name}に、まだ開けていない宝箱があります`, ch.name);

if (T.orbs && SEVEN_ORBS.every((id) => ownsR88(c, id))) push('orbs', '七つの玉がそろいました。山の上のほこらへ行ってみよう', '');

if (T.dballs && ballsAll(c)) push('dballs', 'ドラゴンボールが7つそろいました。星見の丘の祭壇へ行ってみよう', '星見の丘');

if (T.sd && f(SD_OPEN_FLAG)) push('sd', `秘密のダンジョンの${T.sd.total}階をめざそう`, T.sd.where);
return out;
}

export function shioriRecs(c, tracks = shioriTracks(c)) {
const next = storyNext(c);
const out = [];
if (next.objective && !next.end) {
out.push({ kind: 'story', text: next.where ? `物語のつぎの場所は「${next.where}」です` : '物語のつぎの目標があります', where: next.where, go: 'story' });
}
for (const r of sideRecs(c, tracks)) {
if (out.length >= REC_MAX) break;
out.push(r);
}
return out;
}



export function shioriOf(c, ctx = {}) {
const ch = c || {};
const tracks = shioriTracks(ch, ctx);
return { story: { ...storyPlace(ch), ...storyNext(ch), bossHints: bossHintsSeen(ch) }, tracks, recs: shioriRecs(ch, tracks) };
}


export function trackCount(t) {
if (t.unit === 'Lv') return `Lv${t.now}/${t.total}`;
if (t.unit === '階') return `${t.now}階`;
return t.total === null || t.total === undefined ? `${t.now}${t.unit}` : `${t.now}/${t.total}`;
}

export function trackRate(t) {
if (!t.total) return 0;
return Math.max(0, Math.min(1, t.now / t.total));
}



function dballTrack(c, ctx) {
const n = ballsFound(c);
const radar = hasRadar(c);
const wished = Number(c?.flags?.[WISH_N_FLAG]) || 0;
if (!n && !radar && !wished) return null;
const items = DB_PLACES.map((p) => (c?.chests?.[dbChestId(p)]
? { name: ITEMS[p.item]?.name || p.item, where: p.where, state: 'done', right: '見つけた' }
: { name: '？？？', where: radar ? p.area : '', state: 'unknown', right: radar ? 'レーダーに反応' : '' })).sort(byState);
const wait = c?.flags?.[WISH_AT_FLAG] ? wishWaitLeft(c, ctx?.now || Date.now()) : 0;
const note = [
'世界のダンジョンの宝箱に、1つずつねむる7つの玉。',
radar ? 'ドラゴンレーダーで、まだの玉の地方が分かる。' : 'ドラゴンレーダーがあれば、玉の地方が分かる。',
'7つそろえて星見の丘の祭壇へ。願いを1つかなえてもらえる。',
...(wished ? [`これまでの願い ${wished}回。`] : []),
...(wait > 0 ? [`玉は石になってねむっている。また集められるのは、${wishWaitDays(wait)}日くらいあと。`] : []),
].join('\n');
return { id: 'dballs', name: 'ドラゴンボール', now: n, total: DB_PLACES.length, unit: 'つ', where: '星見の丘', note, items };
}
