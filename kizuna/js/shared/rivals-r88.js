


import { ITEMS } from './data/items.js?v=920969a41edb';
import { ownedIds } from './gear-r88.js?v=920969a41edb';
import { workName } from './data/works.js?v=920969a41edb';
import { RIVAL_DOORS, DOOR_NEED, rivalsOf, rivalWon, rivalOpen, rivalMembers, doorOf, doorFlag, doorWorks } from './data/rivals-r88.js?v=920969a41edb';
import { rivalToday, dailyRivalOf, weekdayOf, WEEKDAY_NAMES } from './data/rivals-r88.js?v=920969a41edb'; // G16班: 曜日で かわる ジムリーダー
import { GEAR_SETS } from './data/gear-sets.js?v=920969a41edb'; // G15班: 竜王のひ孫の じょうけん（ロトの装備 5つ）

export const HALL_NAME = 'まぼろしの回廊';


export function workOwned(c, work) {
const ws = doorWorks(work);
let n = 0;
for (const id of ownedIds(c)) if (ws.includes(ITEMS[id]?.work)) n++;
return n;
}

export const doorName = (work) => doorOf(work)?.name || workName(work);
export const doorOpen = (c, work) => workOwned(c, work) >= DOOR_NEED;

export const doorLeft = (c, work) => Math.max(0, DOOR_NEED - workOwned(c, work));


export function refreshDoorFlags(c) {
if (!c || c.species) return false;
c.flags = c.flags && typeof c.flags === 'object' ? c.flags : {};
let changed = false;
for (const d of RIVAL_DOORS) {
const f = doorFlag(d.work);
const open = doorOpen(c, d.work);
if (open && !c.flags[f]) {
c.flags[f] = true;
changed = true;
} else if (!open && c.flags[f]) {
delete c.flags[f];
changed = true;
}
}
return changed;
}


const itemName = (id) => ITEMS[id]?.name || '';
export const rewardIds = (rv) => (rv?.reward || []).filter((id) => ITEMS[id]);

export function missingRewards(c, rv) {
const own = ownedIds(c);
return rewardIds(rv).filter((id) => !own.has(id));
}






export function rivalPaper(c, work, now = Date.now()) {
const d = doorOf(work);
const list = rivalsOf(work).filter((rv) => rivalToday(rv, now)).map((rv) => {
const won = rivalWon(c, rv.id);

const state = won ? 'won' : !rivalOpen(c, rv.id) ? 'lock' : rivalNeedLack(c, rv) ? 'need' : 'next';
return {
id: rv.id, name: rv.name, lv: rv.lv, state, members: rivalMembers(rv).length > 1 ? rivalMembers(rv).map((m) => m.name) : null,
use: itemName(rv.use), rewards: rewardIds(rv).map((id) => ({ id, name: itemName(id) })),
words: state === 'lock' ? '' : rv.words,
miss: won ? missingRewards(c, rv).map(itemName) : [],
need: rivalNeedText(c, rv),
};
});
return {
kind: 'rival', work, workName: doorName(work), goodsName: doorGoods(work), mark: d?.mark || '', own: workOwned(c, work), need: DOOR_NEED,
rivals: list, ask: list.some((r) => r.state === 'next') ? 'だれにちょうせんする？' : 'もう一度、戦う？',
notes: dailyNotes(c, work, now), // G16班
};
}

export function rivalButtons(paper) {
const can = paper.rivals.filter((r) => r.state !== 'lock' && r.state !== 'need'); // G15班: じょうけんが たりない 人は ボタンを 出さない
can.sort((a, b) => (a.state === 'next' ? -1 : 0) - (b.state === 'next' ? -1 : 0));
return can.map((r) => ({ id: r.id, label: `${r.name}と戦う` }));
}



export function rivalTrack(c) {
const known = !!(c?.flags?.r88hall_seen || (c?.rivals && Object.keys(c.rivals).length) || RIVAL_DOORS.some((d) => workOwned(c, d.work) > 0));
if (!known || c?.species) return null;
const items = RIVAL_DOORS.map((d) => {
const all = rivalsOf(d.work);
const won = all.filter((r) => rivalWon(c, r.id)).length;
const left = doorLeft(c, d.work);
const state = won >= all.length ? 'done' : left ? 'wait' : 'open';
return { name: `${doorName(d.work)}のとびら`, where: left ? `品をあと${left}つ集めると開く` : '', state, right: `${won}/${all.length}人` };
});
return {
id: 'rival', name: HALL_NAME, now: items.reduce((s, x) => s + Number(x.right.split('/')[0]), 0),
total: RIVAL_DOORS.reduce((s, d) => s + rivalsOf(d.work).length, 0), unit: '人',
where: 'ルミナの町の星の神殿（試練の番人のとなりの階段）',
note: `星の神殿に、まぼろしの回廊がある。\n作品の品を${DOOR_NEED}つ集めると、その作品のとびらが開く。\nライバルのまぼろしに勝つと、その人の品がもらえる。`,
items,
};
}

export function rivalRec(c, now = Date.now()) {
for (const d of RIVAL_DOORS) {
if (!doorOpen(c, d.work)) continue;

const nx = rivalsOf(d.work).find((r) => !rivalWon(c, r.id) && (r.day === undefined || (rivalToday(r, now) && rivalOpen(c, r.id))));
if (nx && !rivalNeedLack(c, nx)) return { text: `まぼろしの回廊で、${doorName(d.work)}の${nx.name}に挑戦できます`, where: 'ルミナの町の星の神殿' };
}

for (const d of RIVAL_DOORS) {
if (!doorOpen(c, d.work)) continue;
for (const r of rivalsOf(d.work)) {
const add = rivalWon(c, r.id) ? (r.added || []).filter((id) => missingRewards(c, r).includes(id)) : [];
if (add.length) return { text: `まぼろしの回廊で、${r.name}にもう一度勝つと、${add.map(itemName).join('と')}がもらえます`, where: 'ルミナの町の星の神殿' };
}
}
return null;
}



export const doorGoods = (work) => doorOf(work)?.goods || doorName(work);

export function rivalNeedLack(c, rv) {
const ns = rv?.needSet;
if (!ns) return 0;
const own = ownedIds(c);
const have = (GEAR_SETS[ns.set]?.items || []).filter((id) => own.has(id)).length;
return Math.max(0, (ns.n || 0) - have);
}

export function rivalNeedText(c, rv) {
const ns = rv?.needSet;
if (!ns) return '';
const n = ns.n || 0;
const have = n - rivalNeedLack(c, rv);
return `${ns.text || `${GEAR_SETS[ns.set]?.name || ''}を${n}つそろえると、挑戦できる`}（今は${have}/${n}）`;
}

export const rivalReady = (c, rv, now = Date.now()) => !!rv && rivalOpen(c, rv.id) && !rivalNeedLack(c, rv) && rivalToday(rv, now); // G16班: 曜日




export function dailyNotes(c, work, now = Date.now()) {
const dl = doorOf(work)?.daily;
if (!dl) return [];
const rv = dailyRivalOf(work, dl.group, now);
const out = [`今日の${dl.label}：${rv ? rv.name : 'お休み'}（${WEEKDAY_NAMES[weekdayOf(now)]}曜日）`];
const set = GEAR_SETS[dl.set];
if (set) {
const own = ownedIds(c);
const have = set.items.filter((id) => own.has(id));
out.push(`持っている${set.name}：${have.length ? have.map(itemName).join('・') : 'まだない'}（${have.length}/${set.items.length}）`);
}
return out;
}
