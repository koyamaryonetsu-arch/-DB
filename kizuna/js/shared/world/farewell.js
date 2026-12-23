








import { MONSTERS } from '../data/monsters.js?v=9cac4326539a';
import { ROSTER_MAX, BREED_MIN_LEVEL } from '../data/companions.js?v=9cac4326539a';
import { jobLabel } from '../job-label.js?v=9cac4326539a';
import { ensureCompanions, companionRelease, ensureStorage, STORAGE_MAX } from './party.js?v=9cac4326539a';


export function rosterIsFull(c) {
return ensureCompanions(c).companions.length >= ROSTER_MAX;
}


export function farewellList(c) {
ensureCompanions(c);
const busy = new Set([...(c.partyKeys || []), ...(c.wagonKeys || [])]);
return c.companions
.map((e, i) => ({ e, i }))
.sort((x, y) => busy.has(x.e.key) - busy.has(y.e.key) || (x.e.char.level || 1) - (y.e.char.level || 1) || x.i - y.i)
.map(({ e }) => ({
key: e.key, name: e.char.name, human: e.kind !== 'monster',
label: `${e.char.name}（${e.species ? MONSTERS[e.species]?.name || '' : jobLabel(e.char.job, e.char)} Lv${e.char.level}${busy.has(e.key) ? '・いっしょ' : ''}）`,
}));
}


export function farewellText(r) {
if (!r?.ok) return '';
return r.human ? `${r.name}とさよならした。\n「また酒場でさそってね！」` : `${r.name}とさよならした。\n「今までありがとう！」`;
}


export function sayFarewell(world, s, key) {
return farewellText(companionRelease(world, s, String(key || '')));
}



export function canBreedRoom(c) {
ensureStorage(ensureCompanions(c));
const ok = (e) => e?.kind === 'monster' && (e.char?.level || 1) >= BREED_MIN_LEVEL;
const mine = c.companions.filter(ok).length;
return mine >= 1 && mine + c.storage.filter(ok).length >= 2;
}


export function canStore(c) {
ensureStorage(ensureCompanions(c));
return c.storage.length < STORAGE_MAX && c.companions.some((e) => e.kind === 'monster');
}


export function storeList(c) {
return farewellList(c).filter((x) => !x.human);
}



export function befriendFullSteps(c, id, monName, again = false) {
const labels = [], branches = [];
const back = [['befriendFull', id]];
if (canBreedRoom(c)) {
labels.push('配合してあける');
branches.push([['breedOpen', id]]);
}
if (canStore(c)) {
const list = storeList(c);
labels.push('預かり所へ送る');
branches.push([['choice', 'だれを預かり所へ送る？', [...list.map((x) => x.label), 'もどる'], [
...list.map((x) => [['befriend', id, null, null, x.key]]),
back,
]]]);
}
const list = farewellList(c);
labels.push('だれかとさよならする');
branches.push([['choice', 'だれとさよならする？', [...list.map((x) => x.label), 'もどる'], [
...list.map((x) => [['befriend', id, null, x.key]]),
back,
]]]);
labels.push('やめる');
branches.push([['say', null, `${monName}はさびしそうに去っていった…`], ['befriend', id, false]]);
return [
...(again ? [] : [['say', null, `仲間がいっぱいだ（${ROSTER_MAX}）。\n1つあければ、${monName}を仲間にできる。`]]),
['choice', `${monName}のために、どうする？`, labels, branches],
];
}


export const befriendFarewellSteps = befriendFullSteps;
