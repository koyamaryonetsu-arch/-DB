





import { ITEMS } from '../data/items.js?v=fa5bfdad8296';
import { MONSTERS } from '../data/monsters.js?v=fa5bfdad8296';
import { MONSTER_FRIENDS, ROSTER_MAX, monsterLevelCap } from '../data/companions.js?v=fa5bfdad8296';
import { JOBS, JOB_MAX_LEVEL } from '../data/jobs.js?v=fa5bfdad8296';
import { jobLevelCap } from '../data/job-trials.js?v=fa5bfdad8296';
import { VEHICLES, cleanVehicles } from '../data/vehicles.js?v=fa5bfdad8296';
import { PRIZES, MEDAL_REWARDS, prizesFor, medalRewardOpen } from '../data/casino.js?v=fa5bfdad8296';
import { STAR_TRADES, starTradesFor } from '../data/shops.js?v=fa5bfdad8296';
import { prizeCatOf } from '../data/prizes-r50.js?v=fa5bfdad8296';
import { expGain } from '../data/exp-slow.js?v=fa5bfdad8296';
import {
addItem, removeItem, itemCount, gainExp, gainJobBattles, expForLevel, MAX_LEVEL, newMonsterCompanion, catchUpLevel, computeStats,
} from '../stats.js?v=fa5bfdad8296';
import { ensureCompanions, ensureStorage, companionOf, addMonsterCompanion, afterRosterChange, partyOf, STORAGE_MAX } from './party.js?v=fa5bfdad8296';
import { jobLabel } from '../job-label.js?v=fa5bfdad8296';

import { jobUpBonus } from './growth.js?v=fa5bfdad8296';
import { breakCount } from '../job-bonus.js?v=fa5bfdad8296';


const SEEN_MAX = 400;

export const LEGACY = {
casino: new Set(PRIZES.filter((p) => !p.r).map((p) => p.id)),
star: new Set(STAR_TRADES.filter((t) => !t.r).map((t) => t.item)),
medal: new Set(MEDAL_REWARDS.filter((r) => !r.r).map((r) => String(r.at))),
};

function seenList(c, kind) {
const list = c?.prizeSeen && typeof c.prizeSeen === 'object' ? c.prizeSeen[kind] : null;
return Array.isArray(list) ? new Set(list.filter((x) => typeof x === 'string')) : null;
}

export function freshIds(c, kind, ids) {
const seen = seenList(c, kind) || LEGACY[kind] || new Set();
return ids.map(String).filter((id) => !seen.has(id));
}


export function markSeen(c, kind, ids) {
const seen = seenList(c, kind) || new Set();
for (const id of ids) seen.add(String(id));
if (!c.prizeSeen || typeof c.prizeSeen !== 'object') c.prizeSeen = {};
c.prizeSeen[kind] = [...seen].slice(-SEEN_MAX);
}

export function takeFresh(c, kind, ids) {
const fresh = freshIds(c, kind, ids);
markSeen(c, kind, ids);
return fresh;
}



export function prizeBlock(c, id) {
const eff = ITEMS[id]?.effect;
if (eff?.type === 'prizeRide') {
if (Array.isArray(c?.vehicles) && c.vehicles.includes(eff.vehicle)) return `${VEHICLES[eff.vehicle]?.name || 'その乗り物'}は、もう持っているようです`;
if (itemCount(c, id) > 0) return `${ITEMS[id].name}は、もう持っているようです`;
}
if (itemCount(c, id) >= 99) return 'それ以上は持てないようです';
return null;
}

export function prizeHave(c, id) {
const eff = ITEMS[id]?.effect;
if (eff?.type === 'prizeRide') return (Array.isArray(c?.vehicles) && c.vehicles.includes(eff.vehicle)) || itemCount(c, id) > 0;
return itemCount(c, id) > 0;
}


export function casinoPrizeShelf(c, tier) {
const prizes = prizesFor(c.flags, tier);
const fresh = takeFresh(c, 'casino', prizes.map((p) => p.id));
return { prizes, fresh, cats: Object.fromEntries(prizes.map((p) => [p.id, prizeCatOf(ITEMS[p.id])])) };
}



export function medalRewardRows(c) {
const got = c.medalRewards && typeof c.medalRewards === 'object' ? c.medalRewards : {};
return MEDAL_REWARDS.map((r) => ({ at: r.at, items: r.items, got: !!got[r.at], ...(medalRewardOpen(c.flags, r) ? {} : { locked: true }) }));
}
export function medalFresh(c) {
return takeFresh(c, 'medal', MEDAL_REWARDS.filter((r) => medalRewardOpen(c.flags, r)).map((r) => r.at));
}


export function starTradeInfo(world, s) {
const c = s.char;
const trades = starTradesFor(c.flags);
const fresh = takeFresh(c, 'star', trades.map((t) => t.item));
world.markDirty();
return {
trades, fresh, more: trades.length < STAR_TRADES.length,
cats: Object.fromEntries(trades.map((t) => [t.item, prizeCatOf(ITEMS[t.item])])),
};
}

export function starTradeAction(world, s, msg, reply) {
const c = s.char;
const list = starTradesFor(c.flags);
const tr = typeof msg.item === 'string' ? list.find((t) => t.item === msg.item) : list[msg.index];
if (!tr || !ITEMS[tr.item]) return reply(false, '');
if (itemCount(c, 'star_shard') < tr.shards) return reply(false, '星のかけらが足りないねえ');
const block = prizeBlock(c, tr.item);
if (block) return reply(false, block);
removeItem(c, 'star_shard', tr.shards);
addItem(c, tr.item, 1);
return reply(true, `星のかけら${tr.shards}個と${ITEMS[tr.item].name}をこうかんした！`, { got: tr.item });
}


export const PRIZE_USE = new Set(['prizeRide', 'prizeMonster', 'jobBook', 'expBook']);


function bookTargetOk(world, s, t) {
const c = s.char;
if (!t) return false;
if (t === c) return true;
if ((c.companions || []).some((e) => e.char === t)) return true;
const p = partyOf(world, s);
return !!p?.members.some((sid) => world.sessions.get(sid)?.char === t);
}

export function usePrizeItem(world, s, id, target, reply) {
const c = s.char;
const it = ITEMS[id];
const eff = it.effect;
const used = `${c.name}は${it.name}を使った！`;
switch (eff.type) {
case 'prizeRide': {
const v = VEHICLES[eff.vehicle];
if (!v || c.species) return reply(false, '今は使えない');
cleanVehicles(c);
if (c.vehicles.includes(eff.vehicle)) return reply(false, `${v.name}は、もう持っている。`);
removeItem(c, id, 1);
c.vehicles.push(eff.vehicle);
return reply(true, `${used}\n${v.name}を手に入れた！\n（メニューの「乗り物」で選ぶと、走る時に乗れる）`);
}
case 'prizeMonster': {
const r = grantPrizeMonster(world, s, eff.species);
if (!r.ok) return reply(false, r.reason || '今は使えない');
removeItem(c, id, 1);
const where = { party: 'パーティーに加わった！', wagon: '馬車に乗った！', tavern: '酒場で待っている。', storage: '仲間がいっぱいなので、魔物預かり所で待っている。' }[r.where];
return reply(true, `${c.name}は${it.name}をふいた！\n${MONSTERS[eff.species].name}がやってきた！\n${r.name}が仲間になった！\n${r.name}は${where}`);
}
case 'jobBook': {
if (!bookTargetOk(world, s, target)) return reply(false, 'その人には使えない');
if (target.species || !JOBS[target.job]) return reply(false, `${target.name}は職業の修行ができない`);
const jn = jobLabel(target.job, target);
if ((target.jobs?.[target.job]?.lv || 1) >= jobLevelCap(target, target.job)) return reply(false, `${target.name}の${jn}は、これ以上修行できない`);
removeItem(c, id, 1);
const ups = gainJobBattles(target, eff.n);
const lines = [`${used}`, `${target.name}の${jn}の修行が${eff.n}回分進んだ！`];
if (ups.length) {
const to = ups[ups.length - 1].lv;
lines.push(`${jn}のレベルが${to}になった！`);

const bb = jobUpBonus(target.job, ups[0].lv - 1, to, jn, breakCount(target.job, target.jobs?.[target.job]));
if (bb.line) lines.push(bb.line);
if (ups.some((u) => u.lv === JOB_MAX_LEVEL)) lines.push(`★ ${target.name}は${jn}をマスターした！${bb.master ? `\n${bb.master}` : ''}`);
}
if (ups.some((u) => u.learned?.length)) lines.push(`${target.name}は新しい技を覚えた！`);
return reply(true, lines.join('\n'));
}
case 'expBook': {
if (!bookTargetOk(world, s, target)) return reply(false, 'その人には使えない');
const cap = target.species ? monsterLevelCap(target, MONSTERS, MAX_LEVEL) : MAX_LEVEL;
if ((target.level || 1) >= cap) return reply(false, `${target.name}は、これ以上レベルが上がらない`);
const lv = target.level || 1;
const exp = Math.max(1, Math.ceil((expForLevel(lv + 1) - expForLevel(lv)) * eff.k));
removeItem(c, id, 1);

const keep = target.catchUp;
delete target.catchUp;

const got = expGain(target, exp);
const ups = gainExp(target, exp);
if (keep !== undefined && keep > (target.level || 1)) target.catchUp = keep;
const lines = [used, `${target.name}は${got}ポイントの経験値をかくとく！`];
if (ups.length) lines.push(`${target.name}はレベル${target.level}になった！`);
return reply(true, lines.join('\n'));
}
default:
return reply(false, '今は使えない');
}
}




export function grantPrizeMonster(world, s, species) {
const c = ensureStorage(ensureCompanions(s.char));
if (!MONSTERS[species] || !MONSTER_FRIENDS[species]) return { ok: false, reason: '' };
const catchUp = catchUpLevel(c, c);
if (c.companions.length < ROSTER_MAX) {
const r = addMonsterCompanion(world, s, species, 1);
if (!r.ok) return r;
const e = companionOf(c, r.key);
if (e && catchUp > 1) e.char.catchUp = catchUp;
return { ok: true, key: r.key, name: r.name, where: r.joined ? r.where : 'tavern' };
}
if (c.storage.length >= STORAGE_MAX) {
return { ok: false, full: true, reason: `仲間も魔物預かり所もいっぱいです（${ROSTER_MAX}・${STORAGE_MAX}）。\n酒場でだれかと別れてから使おう` };
}
while ([...c.companions, ...c.storage].some((e) => e.key === `m${c.monsterSeq}`)) c.monsterSeq++;
const key = 'm' + (c.monsterSeq++);
const ch = newMonsterCompanion({ id: `${c.id}:${key}`, name: prizeMonsterName(c, species), species, level: 1 });
if (catchUp > 1) ch.catchUp = catchUp;
const st = computeStats(ch);
ch.hp = st.maxHp;
ch.mp = st.maxMp;
c.storage.push({ key, kind: 'monster', species, char: ch });
c.bestiary = c.bestiary || {};
const b = c.bestiary[species] || (c.bestiary[species] = {});
b.friend = (b.friend || 0) + 1;
afterRosterChange(world, s);
return { ok: true, key, name: ch.name, where: 'storage' };
}


function prizeMonsterName(c, species) {
const used = new Set([...c.companions, ...(c.storage || [])].map((e) => e.char.name));
for (const n of MONSTER_FRIENDS[species]?.names || []) if (!used.has(n)) return n;
const base = MONSTERS[species]?.name || '魔物';
for (let i = 2; i < 99; i++) if (!used.has(`${base}${i}`.slice(0, 8))) return `${base}${i}`.slice(0, 8);
return base;
}
