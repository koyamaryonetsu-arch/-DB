





import { ITEMS } from '../data/items.js?v=9507974a6014';
import { addItem } from '../stats.js?v=9507974a6014';
import { ownedIds } from '../gear-r88.js?v=9507974a6014';
import { TALISMANS, HOLY_GRAIL } from '../data/items-r88-sailormoon.js?v=9507974a6014';

export const talismansOf = (c) => {
const own = ownedIds(c);
return TALISMANS.filter((id) => own.has(id));
};

export function grailState(c) {
if (ownedIds(c).has(HOLY_GRAIL)) return 'have';
return talismansOf(c).length >= TALISMANS.length ? 'ok' : 'lack';
}

export function grantGrail(c) {
if (grailState(c) !== 'ok') return false;
addItem(c, HOLY_GRAIL, 1);
return true;
}

async function altarTalk(run) {
const s = run.init;
const c = s.char;
const note = (t) => ['say', null, t];
const st = grailState(c);
if (st === 'have') {
return run.runSteps([note('透き通った水晶の台だ。\n湖の水が、月の光のように、きらきらとうつっている。'), note(`${c.name}の${ITEMS[HOLY_GRAIL].name}が、優しく光った。`)]);
}
if (st === 'lack') {
const n = talismansOf(c).length;
return run.runSteps([
note('透き通った水晶の台だ。\n3つのくぼみがあって、剣・鏡・玉の形が刻まれている。'),
note(n ? `${c.name}の持っているタリスマンが、${n}つ、かすかに光った。\n（タリスマン ${n}/3）` : '「3つのタリスマンが、ここでめぐりあう」と書いてある。'),
]);
}
grantGrail(c);
run.world.sendSelf(s);
run.world.markDirty();
return run.runSteps([
note('透き通った水晶の台だ。\n持っている3つのタリスマンが、一斉に光り始めた！'),
['sfx', 'sparkle'], ['flash'],
note('剣と鏡と玉の光が、台の上で1つになっていく…！\n光の中から、金色のさかずきが現れた！'),
['sfx', 'key'],
note(`${c.name}は、${ITEMS[HOLY_GRAIL].name}を手に入れた！\n（タリスマンは、そのまま手元に残った）`),
]);
}

export const GRAIL_SCRIPTS = {
r88_grail: () => [['call', altarTalk]],
};
