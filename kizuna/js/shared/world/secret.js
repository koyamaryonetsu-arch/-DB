

















import { MAPS, isBlocked } from '../maps/index.js?v=9cac4326539a';
import { fullHeal, addItem } from '../stats.js?v=9cac4326539a';
import { MONSTERS } from '../data/monsters.js?v=9cac4326539a';
import { SD_HOOKS } from '../data/story-secret.js?v=9cac4326539a';
import { partyOf } from './party.js?v=9cac4326539a';
import { SD_DOOR_OUT, GATE_ARRIVE, SD_INN_KEEPER } from '../maps/secret-dungeon.js?v=9cac4326539a';
import {
SD_GATE, SD_NAME, SD_OPEN_FLAG, sdFloorId, sdFloorOf, isSdFloorId, isRestFloor, isGuardFloor, sdGuardian, sdGuardEncounter,
sdRecommendLv, sdBigReward, sdSmallReward, rewardText, sdMedalId, noteSdFloor, sdRecordOf, sdRecordText, sdBoardRows, sdBand,
sdSaveOf, noteSdSave, sdStartFloors, sdStartText, sdRunSeedOf, newSdSeed, sdInnPrice, sdKeyRewards,
} from '../data/secret.js?v=9cac4326539a';
import { ensureSdShop } from '../data/secret-shop.js?v=9cac4326539a';

import { r88SdExtra } from '../data/gacha-r88.js?v=9cac4326539a';
import {
SD_THEME, sdPartyMask, SD_CRAFTSMAN, SD_CRAFT_HELLO, SD_FAKE_STAIRS, SD_BOX_EMPTY, SD_BOX_JACK, SD_BOX_HIT, SD_TEA_LINES, SD_CART_LINE,
SD_KOTATSU_LINE, sdDirText,
} from '../data/secret-themes.js?v=9cac4326539a';

const GUIDE = '秘密のダンジョンの案内人';
const FAIRY = '休み所のようせい';

const floorKind = (mapId) => MAPS[mapId]?.sd?.kind || null;


function sdOf(c) {
if (!c.sd || typeof c.sd !== 'object') c.sd = { best: 0, got: [], tries: 0 };
if (!Array.isArray(c.sd.got)) c.sd.got = [];
return c.sd;
}
const runOf = (c) => (c?.sd?.run && typeof c.sd.run === 'object' ? c.sd.run : null);

function midRun(f, mapId) {
const run = { f, mid: true, took: [] };
const seed = sdRunSeedOf(mapId);
if (seed) run.seed = seed;
return run;
}


export function noteSecretMove(world, s, toMap) {
const c = s?.char;
if (!c || toMap === s.map) return;
const step = s.sdStep;
delete s.sdStep;
const f = sdFloorOf(toMap);
if (f) {

if (step === toMap) return;
sdOf(c).run = midRun(f, toMap);
return;
}
if (c.sd?.run) delete c.sd.run;

if (c.explored) for (const k of Object.keys(c.explored)) if (isSdFloorId(k)) delete c.explored[k];
}


export function fixSecretPos(pos) {
const m = MAPS[pos.map];
if (m?.sd?.floor) {
const inside = Number.isFinite(pos.x) && Number.isFinite(pos.y) && pos.x >= 0 && pos.y >= 0 && pos.x < m.w && pos.y < m.h;
if (inside && !isBlocked(m, Math.floor(pos.x), Math.floor(pos.y), () => false)) return pos;
return { map: pos.map, x: m.sd.arrive.x, y: m.sd.arrive.y, dir: 'down' };
}
return { map: SD_GATE, x: GATE_ARRIVE.x, y: GATE_ARRIVE.y, dir: 'down' };
}


export function secretRespawn(world, s, note = '') {
const f = MAPS[s.map]?.sd?.floor;
if (!f) return false;
fullHeal(s.char);
world.placeSession(s, SD_GATE, GATE_ARRIVE.x, GATE_ARRIVE.y, 'down', true);
const r = sdRecordOf(s.char);
world.send(s, {
t: 'toast', afterBattle: true,
text: `${s.char.name}は${SD_NAME}の入口で目を覚ました。\n（ここでは、お金はへらない）\n今回は地下${f}階まで。最高は地下${r.best}階${note ? `\n${note}` : ''}`,
});
return true;
}








const recordLine = (f, r) => `今回は地下${f}階まで。${r.best > 0 ? `最高は地下${r.best}階` : ''}`;
export function secretEscape(world, s, how) {
const f = MAPS[s?.map]?.sd?.floor;
if (!f) return null;
const from = s.map;
const p = partyOf(world, s);
const people = [s];
for (const sid of p?.members || []) {
const m = world.sessions.get(sid);
if (!m || m === s || !m.inWorld || m.away || m.busy || m.map !== from) continue;
people.push(m);
}
const gate = MAPS[SD_GATE];
const offs = [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1], [2, 0], [0, 2], [2, 1]];
people.forEach((m, k) => {
let x = GATE_ARRIVE.x, y = GATE_ARRIVE.y;
for (let i = 0; i < offs.length; i++) {
const [ox, oy] = offs[(k + i) % offs.length];
if (!isBlocked(gate, Math.floor(x + ox), Math.floor(y + oy), () => false)) { x += ox; y += oy; break; }
}
world.placeSession(m, SD_GATE, x, y, 'down', true);
});
world.broadcastPlayers();

for (const m of people) {
if (m !== s) world.send(m, { t: 'toast', text: `${s.char.name}の${how}で、${SD_NAME}の入口へもどってきた。\n${recordLine(f, sdRecordOf(m.char))}` });
world.sendSelf(m);
}
world.markDirty();
return recordLine(f, sdRecordOf(s.char));
}


let pruneAt = 0;
export function pruneSecretStates(world, byMap) {
const now = world.now();
if (now - pruneAt < 10000) return;
pruneAt = now;
for (const id of [...world.mapStates.keys()]) if (isSdFloorId(id) && !byMap.has(id)) world.mapStates.delete(id);
}



function gather(run) {
const w = run.world, s = run.init;
const p = partyOf(w, s);
for (const sid of p?.members || []) {
const m = w.sessions.get(sid);
if (!m || m === s || run.parts.includes(m) || !m.inWorld || m.away || m.busy || m.map !== s.map) continue;
m.busy = 'script';
m.runId = run.id;
run.parts.push(m);
}
return run.everyone.filter((m) => m.map === s.map);
}


async function moveAll(run, people, to) {
const m = MAPS[to];
for (const x of people) x.sdStep = to;
await run.runSteps([['sfx', 'stairs'], ['teleport', to, m.sd.arrive.x, m.sd.arrive.y, 'down']]);
for (const x of people) delete x.sdStep;
}



function arriveFloor(world, people, f, seed = 0) {
const now = world.now();
const news = [];
for (const m of people) {
const c = m.char;
const sd = sdOf(c);
const r = runOf(c);
if (!r || r.mid || r.f !== f - 1 || (seed && r.seed && r.seed !== seed)) {
sd.run = midRun(f, sdFloorId(f, seed));
continue;
}
r.f = f;
if (seed) r.seed = seed;
const others = people.filter((o) => o !== m).map((o) => o.char.name);
if (noteSdFloor(c, f, others, now)) news.push(m);
}
world.markDirty();

const kind = floorKind(sdFloorId(f, seed));

const th = SD_THEME[MAPS[sdFloorId(f, seed)]?.sd?.theme];
const here = kind === 'inn' ? '\n不思議な宿屋がある！' : kind === 'shop' ? '\n不思議な店がある！' : th ? `\n（${th.label}）` : '';
for (const m of people) {
const mid = runOf(m.char)?.mid;
const isNew = news.includes(m);
world.send(m, { t: 'toast', text: `${SD_NAME}　地下${f}階${isNew ? '\n★新記録！' : mid ? '\n（途中から来たので、今回は記録にならない）' : ''}${here}` });
world.sendSelf(m);
}
return news;
}


async function doorEvent(run) {
const s = run.init;
if (!run.world.worldFlags(s)[SD_OPEN_FLAG]) {
await run.runSteps([['say', null, '古い石のとびらがある。\nかたくとざされていて、びくともしない…。']]);
return;
}
await run.runSteps([['sfx', 'stairs'], ['teleport', SD_GATE, GATE_ARRIVE.x, GATE_ARRIVE.y, 'down']]);
}


async function guideTalk(run) {
const c = run.init.char;
const r = sdRecordOf(c);
const say = (...lines) => lines.map((l) => ['say', GUIDE, l]);
const explain = say(
'このダンジョンには、終わりがない。\n下の階へ行くほど、魔物が強くなるぞ。',
'階の形は、入るたびに変わる。\n一緒に入った家族は、みんな同じ形じゃ。',
`5階ごとに休み所がある。\nごほうびの宝箱があるぞ。初めて着いた休み所の宝箱には、大きなごほうびが入っておる。`,
'休み所のようせいに話せば、その階を記録して地上へもどれる。\n次は、わしに話しかければ、記録した階から始められるぞ。',
'10階ごとの休み所では、強い番人が下り階段を守っておる。\n倒せば、HPとMPがすっかり回復するぞ。',
'回復の泉はない。運がよければ、宿屋やお店だけの階に出会えるぞ。',
'リレミトか導きの糸を使えば、この入口へもどってこられるぞ。\n帰り道の羽とルーラは使えん。',
'全滅しても、この入口にもどされる。でも、お金はへらんから安心せい。\n一番深く行けた階の記録も、ちゃんと残るぞ。',
'階には、今までのダンジョンをまねたものがある。\n行ったことのあるダンジョンだけじゃがな。',
'それから…ここの魔物は、なぜか仲間にならんのじゃ。',
'途中の階から始めても、一番深く行けた階が、となりの「家族の記録の板」に残るぞ。',
'パーティーを組んで入れば、一緒にいた家族みんなの記録になる。\n何階から始めるかはリーダーが決める。選べるのは、みんなが記録した階までじゃ。',
);
await run.runSteps([
...say(r.best > 0 ? `おお、${c.name}か。\n${c.name}の最高は、地下${r.best}階じゃったな。${r.save ? `\n地下${r.save}階まで記録してあるぞ。` : ''}` : `ようこそ、${SD_NAME}へ。\nわしは、このダンジョンの案内人じゃ。`),
['choice', '何をする？', ['挑戦を始める', 'このダンジョンのこと', '記録の板を見る', 'またこんど'], [
[['call', (x) => chooseStart(x, true)]],
explain,
[['call', boardOpen]],
say('うむ。気をつけてな。'),
]],
]);
}

export function boardData(world, s) {
return {
family: world.familyName || '',
offline: !!world.offline,
rows: sdBoardRows(world.data.characters),
me: { id: s.char.id, name: s.char.name, ...sdRecordOf(s.char), text: sdRecordText(sdRecordOf(s.char)) },
};
}

async function boardOpen(run) {
const r = await run.flush();
if (r.aborted) return run.abort();
run.batch.push(['ui', 'sdBoard', boardData(run.world, run.init)]);
const r2 = await run.flush();
if (r2.aborted) run.abort();
}



async function chooseStart(run, guide = false) {
const world = run.world, s = run.init;
const p = partyOf(world, s);
const leader = !p || p.members.length < 2 || p.leader === s.id;
const people = gather(run);
const floors = leader ? sdStartFloors(...people.map((m) => sdSaveOf(m.char))) : [1];
const notes = [];
if (!leader && sdSaveOf(s.char) > 0) notes.push('（何階から始めるかは、パーティーのリーダーが選ぶ）');
else if (people.length > 1) {
const low = people.filter((m) => sdSaveOf(m.char) < Math.max(...people.map((x) => sdSaveOf(x.char))));
if (low.length) notes.push(`（選べるのは、みんなが記録した階まで。${low.map((m) => `${m.char.name}は${sdSaveOf(m.char) ? `地下${sdSaveOf(m.char)}階` : 'まだ1階'}`).join('・')}）`);
}
if (floors.length === 1) {
const q = `${SD_NAME}の地下1階へ下りますか？\n（おすすめ: レベル${sdRecommendLv(1)}くらいから）${notes.length ? `\n${notes.join('\n')}` : ''}`;
await run.runSteps([
['choice', q, ['下りる', 'やめる'], [[['call', (x) => startRun(x, 1)]], guide ? [['say', GUIDE, 'うむ。準備ができたら、また来るがよい。']] : []]],
]);
return;
}
const label = (f) => (f === 1 ? '地下1階から' : `地下${f}階の休み所から（Lv${sdRecommendLv(f)}くらい）`);
await run.runSteps([
['choice', `何階から始める？${notes.length ? `\n${notes.join('\n')}` : ''}`, [...floors.map(label), 'やめる'], [
...floors.map((f) => [['call', (x) => startRun(x, f)]]),
guide ? [['say', GUIDE, 'うむ。準備ができたら、また来るがよい。']] : [],
]],
]);
}


async function enterEvent(run) {
await chooseStart(run, false);
}



async function startRun(run, f = 1) {
const people = gather(run);

const seed = newSdSeed(run.world.rng, sdPartyMask(people.map((m) => m.char)));
for (const m of people) {
const sd = sdOf(m.char);
sd.run = { f: f - 1, took: [], seed };
sd.tries = (sd.tries || 0) + 1;
}
await moveAll(run, people, sdFloorId(f, seed));
if (run.aborted) return;
arriveFloor(run.world, people, f, seed);
if (f > 1) {
const guard = isGuardFloor(f) ? `\n下り階段の前には、番人の${MONSTERS[sdGuardian(f)]?.name || '魔物'}がいる…。` : '';
await run.runSteps([['sfx', 'sparkle'], ['say', null, `地下${f}階の休み所から、挑戦を始めた！${guard}`]]);
}
}


async function downEvent(run) {
const world = run.world;
const here = run.init.map;
const f = sdFloorOf(here);
if (!f) return;
const people = gather(run);

const seed = sdRunSeedOf(here) || runOf(run.init.char)?.seed || newSdSeed(world.rng, sdPartyMask(people.map((m) => m.char)));
if (isGuardFloor(f)) {
const sp = sdGuardian(f);
const name = MONSTERS[sp]?.name || '番人';
const enc = sdGuardEncounter(f);
await run.runSteps([
['bgm', null],
['showMon', sp],
['say', null, `下り階段の前に、番人の${name}が立ちはだかった！`],
['say', name, '…ここから先へ進みたくば、力を見せてみよ！'],
['showMon', null],
['battle', enc],
]);
if (run.aborted) return;

await run.runSteps([
['bgm', 'resume'], ['sfx', 'key'], ['say', null, `番人の${name}を倒した！\n下り階段への道が開いた！`],
['flash'], ['heal'], ['sfx', 'heal'], ['say', null, '不思議な光が、みんなを包み込んだ…。\nHPとMPがすっかり回復した！'],
]);
if (run.aborted) return;
}
const next = f + 1;
const go = people.filter((m) => world.sessions.has(m.id) && m.map === here);
await moveAll(run, go, sdFloorId(next, seed));
if (run.aborted) return;
arriveFloor(world, go, next, seed);
if (isRestFloor(next)) {
const guard = isGuardFloor(next) ? `\n下り階段の前には、番人の${MONSTERS[sdGuardian(next)]?.name || '魔物'}がいる…。` : '';
await run.runSteps([['sfx', 'sparkle'], ['say', null, `地下${next}階の休み所に着いた！\nごほうびの宝箱がある。（地上へもどる時は、ようせいに話しかけよう）${guard}`]]);
} else if (sdBand(next) !== sdBand(f)) {
await run.runSteps([['say', null, `辺りの様子が変わった…。\n（${sdBand(next).label}）`]]);
}
}


async function restTalk(run) {
const f = sdFloorOf(run.init.map);
if (!isRestFloor(f)) return;
await run.runSteps([
['say', FAIRY, `ここは地下${f}階の休み所。\n魔物は来ないから、一休みしていってね。`],
['choice', 'どうする？', ['先へ進む', 'この階を記録して地上へもどる', 'やめる'], [
[['call', downEvent]],
[['choice', `地上へもどると、今回の挑戦はおしまい。\n地下${f}階を記録しておくと、次は入口の案内人に話して、この階から始められるよ。\nもどる？`, ['もどる', 'やめる'], [[['call', exitEvent]], []]]],
[['say', FAIRY, 'いってらっしゃい。むりはしないでね。']],
]],
]);
}

async function exitEvent(run) {
const world = run.world;
const f = sdFloorOf(run.init.map);
const people = gather(run);

const saved = [];
for (const m of people) {
const r = runOf(m.char);
if (!r || r.mid || r.f !== f || !isRestFloor(f)) continue;
noteSdSave(m.char, f);
saved.push(m);
}
world.markDirty();
const lines = people.map((m) => {
const rec = sdRecordOf(m.char);
const sv = saved.includes(m)
? (rec.save > f ? `地下${f}階を記録した！（記録は地下${rec.save}階まであるよ）` : `地下${f}階を記録した！`)
: '（途中から来たので、記録できなかった）';
return `${m.char.name}: ${sv}\n最高は地下${rec.best}階。${sdStartText(rec.save)}`;
});
for (const m of people) world.sendSelf(m);
await run.runSteps([
['say', FAIRY, `おつかれさま！\n今回は地下${f}階まで来られたね。`],
['fade', 'out'],
['sfx', 'stairs'],
['teleport', SD_GATE, GATE_ARRIVE.x, GATE_ARRIVE.y, 'down'],
['fade', 'in'],
...lines.map((l) => ['say', null, l]),
]);
}



async function innTalk(run) {
const here = run.init.map;
const f = sdFloorOf(here);
if (floorKind(here) !== 'inn') return;
gather(run);
const price = sdInnPrice(f);
const stay = async (x) => {
const c = x.init.char;
if ((c.gold || 0) < price) {
await x.runSteps([['say', SD_INN_KEEPER, 'おや、ゴールドが足りないようだね…。\nまたおいで。']]);
return;
}
c.gold -= price;
x.world.markDirty();
await x.runSteps([
['fade', 'out'], ['bgm', 'inn'], ['wait', 1800], ['heal'], ['bgm', 'resume'], ['fade', 'in'],
['sfx', 'heal'], ['say', null, 'HPとMPがすっかり回復した！'],
]);
};
await run.runSteps([
['choice', `${SD_INN_KEEPER}「ようこそ。\n一休み${price}ゴールドで、HPとMPがすっかり回復するよ。休んでいくかい？」`, ['休む', 'やめる'], [
[['call', stay]],
[['say', SD_INN_KEEPER, '気をつけて行くんだよ。']],
]],
]);
}



async function shopTalk(run) {
const here = run.init.map;
if (floorKind(here) !== 'shop') return;
const f = sdFloorOf(here);
const seed = sdRunSeedOf(here);
await run.runSteps([['shop', ensureSdShop(f, seed)]]);
}


async function chestEvent(run) {
const world = run.world;
const f = sdFloorOf(run.init.map);
if (!isRestFloor(f)) return;
const people = gather(run);
const steps = [];
for (const m of people) {
const c = m.char;
const sd = sdOf(c);
let r = runOf(c);
if (!r || r.f !== f) r = sd.run = midRun(f, run.init.map);
if (!Array.isArray(r.took)) r.took = [];
if (r.took.includes(f)) continue;
r.took.push(f);
const big = !r.mid && !sd.got.includes(f);


const list = [...(big ? sdBigReward(f) : [sdSmallReward(f, world.rng)]), ...sdKeyRewards(f, c), ...r88SdExtra(f, world.rng)];
if (big) sd.got.push(f);
for (const e of list) {
if (e.gold) c.gold = Math.min(9999999, (c.gold || 0) + e.gold);
else if (e.medal) {
c.medalSpots = c.medalSpots && typeof c.medalSpots === 'object' ? c.medalSpots : {};
c.medalSpots[sdMedalId(f)] = world.now();
} else addItem(c, e.item, e.n || 1);
}
steps.push(['sfx', big ? 'key' : 'item']);
if (big) steps.push(['say', null, `★地下${f}階に初めて着いたごほうび！\n${c.name}は${list.map(rewardText).join('と')}を手に入れた！`]);
else steps.push(['say', null, `${c.name}は${list.map(rewardText).join('と')}を手に入れた！`]);
world.sendSelf(m);
}
world.markDirty();
if (!steps.length) {
await run.runSteps([['say', null, '宝箱は空っぽだ。\n（次の挑戦で来ると、また何か入っているよ）']]);
return;
}
await run.runSteps([['sfx', 'chest'], ['say', null, 'ごほうびの宝箱を開けた！'], ...steps]);
}



const spotNo = (s) => Math.floor(s.x) * 7 + Math.floor(s.y) * 13;

async function fakeStairs(run) {
await run.runSteps([['sfx', 'stairs'], ['say', null, SD_FAKE_STAIRS[spotNo(run.init) % SD_FAKE_STAIRS.length]]]);
}

const boxOpen = (kind) => async (run) => {
const s = run.init;
const d = MAPS[s.map]?.sd?.down;
const text = kind === 'hit' ? SD_BOX_HIT(d ? sdDirText(d.x + 0.5 - s.x, d.y + 0.5 - s.y) : 'すぐ近く')
: kind === 'jack' ? SD_BOX_JACK : SD_BOX_EMPTY[spotNo(s) % SD_BOX_EMPTY.length];
await run.runSteps([['sfx', 'chest'], ['say', null, text]]);
};

async function teaTalk(run) {
await run.runSteps([['say', '休憩中の魔物', SD_TEA_LINES[spotNo(run.init) % SD_TEA_LINES.length]]]);
}

async function craftTalk(run) {
const th = SD_THEME[MAPS[run.init.map]?.sd?.theme];
await run.runSteps([['say', SD_CRAFTSMAN, SD_CRAFT_HELLO], ...(th ? [['say', SD_CRAFTSMAN, th.craft]] : [])]);
}


Object.assign(SD_HOOKS, {
door: doorEvent, guide: guideTalk, board: boardOpen, enter: enterEvent, down: downEvent, rest: restTalk, chest: chestEvent, inn: innTalk, shop: shopTalk,
fake: fakeStairs, boxHit: boxOpen('hit'), boxEmpty: boxOpen('empty'), boxJack: boxOpen('jack'), tea: teaTalk, craft: craftTalk,
cart: (run) => run.runSteps([['say', null, SD_CART_LINE]]),
kotatsu: (run) => run.runSteps([['say', null, SD_KOTATSU_LINE]]),
});

export { SD_DOOR_OUT };
