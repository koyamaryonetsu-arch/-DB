

import { N } from './fq-common.js?v=920969a41edb';
import { medalSteps } from './story-lab.js?v=920969a41edb';
import { jqf, jqStage, jqNeedText, jqCluesDone, JQ_CLUES } from './job-quests.js?v=920969a41edb';
import { JQ_ENTRIES, JQ_AT } from '../maps/job-quests.js?v=920969a41edb';

export const F = jqf;
export const stageOf = (x, q) => jqStage((k) => x.flag(k), q);
export const need = (q) => N(...jqNeedText(q));
export const dirty = ['call', (run) => run.world.markDirty()];


export function clueGot(x, q, k) {
const n = jqCluesDone((f) => x.flag(f), q) + (x.flag(F(q, k)) ? 0 : 1);
return [
['flag', F(q, k)], ['sync'], dirty,
['sfx', 'sparkle'],
...N(n >= JQ_CLUES.length ? `（手掛かりが、全部そろった！\n${q.who}に、話してみよう）` : `（手掛かり ${n}/3）`),
];
}

export function rewardSteps(q) {
const r = q.reward;
return [
['item', r.item, 1],
...(r.goods || []).map(([id, n]) => ['item', id, n]),
['gold', r.gold],
...medalSteps(q.id, r.medals),
['unflag', F(q, 'met')], ['flag', F(q, 'done')], ['sync'], dirty,
['sfx', 'sparkle'],
['call', (run) => run.say(`★ ${run.owner.char.name}は、称号「${r.title}」を手に入れた！\n（メニューの「クエスト」の、終わったたのまれごとで見られる）`)],
];
}

export function koBoss(b, sprite, o = {}) {
const e = { x: b.x + (o.dx || 0), y: b.y };
return [
look({ x: b.x + (o.dx || 0) / 2, y: b.y - 0.5 }), put('ko', `mon:${sprite}`, b), ...hop(['ko'], [b], 1), ['sfx', 'smash'],
...(o.flip || o.dx ? [go('ko', [[(b.x + e.x) / 2, b.y, 1], [e.x, e.y, 0]], { speed: 5, keepDir: true })] : []),
...(o.flip ? [...rm('ko'), put('ko', `monv:${sprite}`, e)] : []), ['shake'],
put('st', 'mon:jq_dizzy', e, { lift: o.lift ?? 1.7, shadow: false }), W(500),
];
}
export const koEnd = () => rm('ko', 'st');

export const entry = (id, look) => (x) => {
const e = JQ_ENTRIES[id];
if (!e) return N(...look);
return [
...N(...look),
['choice', '中に入る？', ['入る', 'やめる'], [
[['fade', 'out'], ['sfx', 'door'], ['teleport', e.room, e.x, e.y, 'up'], ['fade', 'in']],
[],
]],
];
};

export function bossSteps(q, o) {
return [
...o.pre,
['bgm', null],
['battle', `jq_${q.line}_boss`],
['call', async (run) => {
if (run.lastBattle === 'win') {
await run.runSteps([['flag', F(q, 'boss')], ['sync'], dirty, ['bgm', 'resume'], ['sfx', 'sparkle'], ...o.win, ...N(`（${q.who}に、知らせよう）`)]);
} else {
await run.runSteps([['bgm', 'resume'], ...o.lose, ...N('（負けても、大丈夫。HPとMPは、元にもどった。\n準備をして、もう一度話しかけると、また戦える）')]);
}
}],
];
}
export const bossSpot = (q, o) => (x) => {
if (x.flag(F(q, 'boss')) || !x.flag(F(q, 'skill'))) return null;

const met = F(q, 'met');
const first = o.enter && !x.flag(met);
return [...(first ? [...o.enter(), ['flag', met], ['sync'], dirty] : N(...o.again)), ['choice', `${o.name}と戦う？`, ['戦う', 'まだ'], [bossSteps(q, { ...o, pre: [] }), []]]];
};


export function orderPick(ask, list, answer, picked, wrong, ok) {
const i = picked.length;
if (i >= answer.length - (answer.length === list.length ? 1 : 0)) return ok;
const left = list.map((_, k) => k).filter((k) => !picked.includes(k));
return [['choice', `${ask}（${i + 1}番目）`, [...left.map((k) => list[k]), 'やめる'], [...left.map((k) => (k === answer[i] ? orderPick(ask, list, answer, [...picked, k], wrong, ok) : wrong(k, answer[i]))), []]]];
}




export function at(id, dx = 0, dy = 0) {
const a = JQ_AT[id];
return a ? { x: a.x + 0.5 + dx, y: a.y + 0.5 + dy } : { x: 0.5, y: 0.5 };
}

export const put = (id, sprite, p, o = {}) => ['actor', `jq:${id}`, { sprite, x: p.x, y: p.y, ...o }];
const pathOf = (path) => (Array.isArray(path) ? path : [path]).map((p) => (Array.isArray(p) ? p : p.lift === undefined ? [p.x, p.y] : [p.x, p.y, p.lift]));
export const go = (id, path, o = {}) => ['move', `jq:${id}`, pathOf(path), o];
export const fly = (id, path, o = {}) => ['move', `jq:${id}`, pathOf(path), { ...o, nowait: true }];
export const rm = (...ids) => ids.map((id) => ['remove', `jq:${id}`]);
export const look = (p) => ['look', p.x, p.y];

export const stageOn = (p, w, y0, y1, keep) => ['stage', p.x - w, p.y + y0, p.x + w, p.y + y1, keep];
export const stageOff = ['stage'];
export const turn = (id, dir) => ['face', `jq:${id}`, dir];
export const W = (ms) => ['wait', ms];

export const later = (fn) => [['call', (run) => run.runSteps(fn(run) || [])]];

export const hide = (...ids) => ids.map((id) => ['hideNpc', id]);
export const unhide = (...ids) => ids.map((id) => ['hideNpc', id, false]);

export const cast = (list) => list.map(([id, sprite, p, o]) => put(id, sprite, p, o));
export const uncast = (list) => rm(...list.map(([id]) => id));

export const hop = (ids, pos, n = 1) => Array.from({ length: n }).flatMap(() => [...ids.map((id, i) => fly(id, [[pos[i].x, pos[i].y, 0.45], [pos[i].x, pos[i].y, 0]], { speed: 3.6, keepDir: true })), W(280)]);



export function takeJob(x, q, ask, opts, yes, no) {
const on = [['flag', jqf(q, 'on')], ['sync'], dirty, ...yes];
if (x.flag(`fq_take_${q.id}`)) return [...N('（お仕事いらい板で受けた、たのみごとだ）'), ...on];
return [['choice', ask, opts, [on, no]]];
}

export const nowJob = (pro, q) => !!pro && q.roots.includes(pro.job);



export function bossCome(q, sprite, path, talk, o = {}) {
const b = at(q.boss.at);
return [
look({ x: b.x, y: b.y - 0.5 }), put('boss', `mon:${sprite}`, path[0], { lift: path[0].lift || 0 }), ['sfx', o.sfx || 'dark'],
go('boss', [...path.slice(1), { ...b, lift: 0 }], { speed: o.speed || 5, keepDir: true }), ['shake'],
['flag', F(q, 'skill')], ['sync'], dirty, ...rm('boss'),
['showMon', sprite], ...talk, ['showMon', null],
];
}
