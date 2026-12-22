





import { ITEMS } from '../data/items.js?v=9507974a6014';
import { workName } from '../data/works.js?v=9507974a6014';
import { addItem, removeItem } from '../stats.js?v=9507974a6014';
import {
DB_PLACES, dbChestId, dbChestScript, SHENRON, DRAGON_BALLS, ballsHeld, ballsAll, hasRadar, radarAreas,
wishWaitLeft, wishWaitDays, wishWorks, wishItems, grantWish, WISH_WAIT_DAYS,
} from '../data/shenron-r88.js?v=9507974a6014';
import { gachaOwned } from '../data/gacha-r88.js?v=9507974a6014';

const SHENRON_NAME = 'シェンロン';
const note = (t) => ['say', null, t];


function ballChest(p) {
return async (run) => {
const s = run.init;
const c = s.char;
const w = run.world;
const id = dbChestId(p);
c.chests = c.chests || {};
if (c.chests[id]) return run.runSteps([note('宝箱は空っぽだ。')]);
const left = wishWaitLeft(c, w.now());
if (left > 0) {
return run.runSteps([note(`宝箱は空っぽだ。\nドラゴンボールは石になって、まだどこかでねむっているらしい。\n（あと${wishWaitDays(left)}日くらい）`)]);
}
c.chests[id] = true;
addItem(c, p.item, 1);
w.sendSelf(s);
w.markDirty();
return run.runSteps([
['sfx', 'chest'], ['chestOpen', id],
note(`${c.name}は宝箱を開けた！\n${ITEMS[p.item].name}を手に入れた！`),
...(ballsAll(c) ? [note('ドラゴンボールが7つそろった！\n玉が、一斉にぴかぴか光っている…！')] : []),
]);
};
}


async function altarTalk(run) {
const c = run.init.char;
const n = ballsHeld(c);
if (n < DRAGON_BALLS.length) {
const steps = [note('石の祭壇だ。\n7つのくぼみの周りに、長い竜がまきついた絵が刻まれている。')];
steps.push(note(n ? `${c.name}の持っているドラゴンボールが、${n}つ、かすかに光った。\n（ドラゴンボール ${n}/7）` : '「7つの玉をそろえし者の、願いを1つかなえる」と書いてある。'));
const left = wishWaitLeft(c, run.world.now());
if (left > 0) steps.push(note(`ドラゴンボールは、石になってねむっている。\nまた集められるのは、${wishWaitDays(left)}日くらいあとだ。`));
else if (hasRadar(c)) {
const areas = radarAreas(c);
if (areas.length) steps.push(['sfx', 'cursor'], note(`ドラゴンレーダーが、ピコピコと鳴った！\nまだ見つけていない玉は…\n${areas.join('・')}の辺りだ。`));
}
return run.runSteps(steps);
}
return run.runSteps([
note('石の祭壇だ。\n7つのくぼみに、ドラゴンボールが、一斉に光り始めた！'),
['choice', 'シェンロンをよびますか？', ['よぶ', 'やめる'], [
[['call', summon]],
[note('ドラゴンボールの光が、静かに消えた。')],
]],
]);
}


async function summon(run) {
const actor = { sprite: 'r88_shenron', x: SHENRON.x + 0.5, y: SHENRON.y - 1.6, dir: 'down' };
await run.runSteps([
['bgm', null], ['night', true], ['sfx', 'rumble'], ['shake'],
note('「いでよ、シェンロン！そして、願いをかなえたまえ！」\n空が、みるみる暗くなっていく…！'),
['look', SHENRON.x + 0.5, SHENRON.y - 1.5], ['flash'], ['sfx', 'thunder'],
['actor', 'r88_shenron', actor],
['bgm', 'boss'],
['say', SHENRON_NAME, 'さあ、願いを言え。\nどんなねがいも1つだけかなえてやろう…。'],
]);
return pickWork(run);
}


function farewell(text) {
return [
['say', SHENRON_NAME, text],
['flash'], ['remove', 'r88_shenron'], ['night', false], ['look'], ['bgm', 'resume'],
];
}


async function pickWork(run) {
const works = wishWorks();
const c = run.init.char;
const own = gachaOwned(c);
const opts = works.map((w) => workName(w));
const info = works.map((w) => {
const list = wishItems(w);
const got = list.filter((id) => own.has(id)).length;
return `${workName(w)}の名品 ${list.length}こ（持っている ${got}こ）`;
});
return run.runSteps([
['choice', 'どの物語の品を願う？', [...opts, 'やめる'], [
...works.map((w) => [['call', (r) => pickItem(r, w)]]),
[...farewell('ねがいはないのか…。では、さらばだ。'), note('ドラゴンボールは、祭壇の上に残っている。')],
], [...info, 'ねがいをやめる（ドラゴンボールはなくならない）']],
]);
}


async function pickItem(run, work) {
const c = run.init.char;
const own = gachaOwned(c);
const list = wishItems(work);
const opts = list.map((id) => `${ITEMS[id].name}${own.has(id) ? '（持っている）' : ''}`);
const info = list.map((id) => ITEMS[id].desc || '');
return run.runSteps([
['choice', `${workName(work)}の、どの品を願う？`, [...opts, 'もどる'], [
...list.map((id) => [['call', (r) => wish(r, id)]]),
[['call', pickWork]],
], [...info, '物語を選びなおす']],
]);
}

async function wish(run, id) {
const s = run.init;
const c = s.char;
const w = run.world;
if (!grantWish(c, id, w.now(), { addItem, removeItem })) {
return run.runSteps(farewell('…ドラゴンボールが足りぬようだ。さらばだ。'));
}
w.sendSelf(s);
w.markDirty();
return run.runSteps([
['say', SHENRON_NAME, 'たやすいことだ…。'],
['sfx', 'key'], ['flash'],
note(`${c.name}は、${ITEMS[id].name}を手に入れた！`),
...farewell('ねがいはかなえてやった。\nでは、さらばだ…。'),
note(`7つのドラゴンボールは、空高く舞い上がり、\n世界のあちこちへ飛び散っていった…。\n（${WISH_WAIT_DAYS}日たつと、また宝箱から見つかる）`),
]);
}

export const SHENRON_SCRIPTS = {
r88_shenron: () => [['call', altarTalk]],
...Object.fromEntries(DB_PLACES.map((p) => [dbChestScript(p), () => [['call', ballChest(p)]]])),
};
