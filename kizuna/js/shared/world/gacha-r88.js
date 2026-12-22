







import { ITEMS, SLOTS, baseItemId } from '../data/items.js?v=9507974a6014';
import { WORKS, workName } from '../data/works.js?v=9507974a6014';
import { addItem, removeItem, itemCount } from '../stats.js?v=9507974a6014';
import { trialsCleared } from '../data/job-trials.js?v=9507974a6014';
import {
GACHA_PRICE, GACHA_PITY, GACHA_MEI_RATE, gachaWorks, gachaPool, gachaLeft, gachaPity, gachaOwned, rollGacha,
ORB_PLACES, orbChestId, SEVEN_ORBS, RYUJIN_ORB, trialGiftOf, trialGiftFlag,
} from '../data/gacha-r88.js?v=9507974a6014';

import { SHENRON_SCRIPTS } from './shenron-r88.js?v=9507974a6014';

import { copyIdFor } from '../data/gacha-copy.js?v=9507974a6014';

import { GRAIL_SCRIPTS } from './grail-r88.js?v=9507974a6014';

import { FROZEN_SCRIPTS } from './frozen-r88.js?v=9507974a6014';

const GOLD_MAX = 9999999;




export function gachaView(c) {
const own = gachaOwned(c);
return {
price: GACHA_PRICE,
rate: Math.round(GACHA_MEI_RATE * 100),
pity: GACHA_PITY,
gold: c?.gold || 0,
works: gachaWorks().map((w) => {
const p = gachaPool(w);
const l = gachaLeft(w, own);
return {
id: w, name: workName(w), total: p.all.length, got: p.all.length - l.all.length, rest: l.all.length, done: !l.all.length,
mei: p.mei.length, fu: p.fu.length, left: l.mei.length && l.fu.length ? Math.max(0, GACHA_PITY - gachaPity(c, w)) : null,
items: p.all.map((id) => ({ id, own: own.has(id), mei: p.mei.includes(id) })),
};
}),
};
}


export function gachaAction(world, s, msg, reply) {
const c = s.char;
if (!c || c.species || !s.openGacha) return reply(false, '');
if (msg.action === 'view') return reply(true, '', { gacha: gachaView(c) });
if (msg.action !== 'spin') return reply(false, '');
const r = gachaSpin(c, msg.work, world.rng);
if (!r.ok) return reply(false, r.text, { gacha: gachaView(c) });
return reply(true, r.text, { gacha: gachaView(c), got: r.got });
}



export function gachaSpin(c, work, rng) {
if (typeof work !== 'string' || !WORKS[work] || !gachaPool(work).all.length) return { ok: false, text: 'その作品のガチャガチャは、まだないよ。' };
const own = gachaOwned(c);
const left = gachaLeft(work, own);
if (!left.all.length) return { ok: false, text: `${workName(work)}の品は、全部そろった！\nもう回さなくても大丈夫。`, done: true };
const gold = Number.isFinite(c.gold) ? c.gold : 0;
if (gold < GACHA_PRICE) return { ok: false, text: `お金が足りないみたいだね。\n1回${GACHA_PRICE}ゴールドだよ。` };
const pity = gachaPity(c, work);
const roll = rollGacha(rng, work, pity, own);
if (!roll || own.has(roll.id)) return { ok: false, text: 'その作品のガチャガチャは、まだないよ。' };
c.gold = gold - GACHA_PRICE;
c.gacha = c.gacha && typeof c.gacha === 'object' && !Array.isArray(c.gacha) ? c.gacha : {};

c.gacha[work] = roll.tier === 'mei' ? 0 : left.mei.length ? Math.min(GACHA_PITY, pity + 1) : pity;

const give = copyIdFor(c, roll.id);
addItem(c, give, 1);
const rest = left.all.length - 1;
const name = ITEMS[roll.id]?.name || roll.id;
const text = rest ? `${name}を手に入れた！\n（残り${rest}こ）` : `${name}を手に入れた！`;
return { ok: true, text, got: { id: give, orig: roll.id, name, tier: roll.tier, rest } };
}


function openGacha(keeper) {
return async (run) => {
const r = await run.flush();
if (r.aborted) return run.abort();
const s = run.init;
s.openGacha = true;
run.batch.push(['ui', 'gacha', { keeper, ...gachaView(s.char) }]);
const r2 = await run.flush();
if (r2.aborted) run.abort();
};
}


function orbHint(s) {
const c = s.char;
const left = ORB_PLACES.filter((p) => !c.chests?.[orbChestId(p)]);
if (!left.length) return null;
s.orbHintIx = ((s.orbHintIx ?? -1) + 1) % left.length;
return left[s.orbHintIx];
}

const keeperName = (run) => {
const s = run.init;
const map = s.map === 'south' ? 'ガチャガチャ屋のピン' : 'ガチャガチャ屋のポン';
return map;
};

async function keeperTalk(run, machine = false) {
const s = run.init;
const c = s.char;
const who = keeperName(run);
const say = (t) => ['say', who, t];
const steps = [];
if (!c.flags?.r88_gacha_seen) {
c.flags = c.flags || {};
c.flags.r88_gacha_seen = true;
steps.push(
say('いらっしゃい！ここは作品のガチャガチャ。\n物語にでてくる品が、カプセルに入っているよ。'),
say(`1回${GACHA_PRICE}ゴールド。作品を選んで回してね。\n${GACHA_PITY}回続けて名品が出なかったら、次は必ず名品だよ！`),
say('出てくるのは、まだ持っていない品だけ。\n全部そろうまで、同じ品は出ないからね。'),
);
}
if (machine) steps.push(['say', null, 'カプセルがたくさん入った、ガチャガチャの台だ。']);
const opts = ['回す', 'うわさを聞く', 'やめる'];
steps.push(['choice', machine ? 'ガチャガチャを回す？' : 'どうする？', opts, [
[['call', openGacha(who)]],
[['call', (r) => rumor(r, who)]],
[say('またおいでね！')],
]]);
return run.runSteps(steps);
}

async function rumor(run, who) {
const s = run.init;
const c = s.char;
const p = orbHint(s);
c.flags = c.flags || {};
c.flags.r88_orb_heard = true;
if (!p) {
return run.runSteps([['say', who, 'うわさの七つの玉、全部見つけたんだって？\nすごいなあ！山の上のほこらに、持っていってごらん。']]);
}
return run.runSteps([
['say', who, '七つの玉って知ってる？\n世界のあちこちに、不思議な玉が1つずつねむっているんだって。'],
['say', who, p.hint],
['say', who, '全部そろえると、いいことがあるらしいよ。\n…ほかのうわさは、また今度ね。'],
]);
}



function orbHave(c, id) {
return itemCount(c, id) > 0 || Object.values(c.equip || {}).some((x) => x && baseItemId(x) === id);
}

function takeOrb(c, id) {
if (removeItem(c, id, 1)) return true;
for (const sl of SLOTS) {
if (c.equip?.[sl] && baseItemId(c.equip[sl]) === id) {
c.equip[sl] = null;
return true;
}
}
return false;
}
export function hokoraExchange(c) {
if (!SEVEN_ORBS.every((id) => orbHave(c, id))) return false;
for (const id of SEVEN_ORBS) takeOrb(c, id);
addItem(c, RYUJIN_ORB, 1);
return true;
}
async function hokoraTalk(run) {
const s = run.init;
const c = s.char;
const n = SEVEN_ORBS.filter((id) => orbHave(c, id)).length;
const note = (t) => ['say', null, t];
if (n < SEVEN_ORBS.length) {
return run.runSteps([
note('小さな石のほこらだ。\n7つのくぼみがあって、真ん中に竜の絵が刻まれている。'),
note(n ? `${c.name}の持っている玉が、${n}つ、かすかに光った。\n（七つの玉 ${n}/7）` : '「七つの玉をささげよ」と書いてある。'),
]);
}
return run.runSteps([
note('小さな石のほこらだ。\n7つのくぼみに、持っている七つの玉が、\n一斉に光り始めた！'),
['choice', '七つの玉を、竜神の玉と引き換えますか？\n（七つの玉は、なくなります）', ['引き換える', 'やめる'], [
[['call', (r) => hokoraDo(r)]],
[note('玉の光が、静かに消えた。')],
]],
]);
}
async function hokoraDo(run) {
const s = run.init;
const c = s.char;
if (!hokoraExchange(c)) return run.runSteps([['say', null, '…何も起こらなかった。']]);
run.world.sendSelf(s);
run.world.markDirty();
return run.runSteps([
['sfx', 'key'], ['flash'],
['say', null, '七つの玉が、くぼみに吸い込まれていく…！'],
['say', null, `${c.name}は、${ITEMS[RYUJIN_ORB].name}を手に入れた！`],
]);
}



export function trialGiftSteps(c, who) {
const out = [];
for (const [job, info] of Object.entries(c?.jobs || {})) {
if (trialsCleared(job, info) < 1) continue;
const id = trialGiftOf(job);
const f = trialGiftFlag(job);
if (!id || c.flags?.[f]) continue;
c.flags = c.flags || {};
c.flags[f] = true;
addItem(c, id, 1);
out.push(['sfx', 'key'], ['say', who, '一の試練を越えた者に、これをさずけよう。\n物語の主人公が持っていた品じゃ。'], ['say', null, `${c.name}は、${ITEMS[id].name}を手に入れた！`]);
}
return out;
}

export const GACHA_R88_SCRIPTS = {
r88_gacha_keeper: () => [['call', (r) => keeperTalk(r, false)]],
r88_gacha: () => [['call', (r) => keeperTalk(r, true)]],
r88_hokora: () => [['call', hokoraTalk]],
};

Object.assign(GACHA_R88_SCRIPTS, SHENRON_SCRIPTS);

Object.assign(GACHA_R88_SCRIPTS, GRAIL_SCRIPTS);

Object.assign(GACHA_R88_SCRIPTS, FROZEN_SCRIPTS);
