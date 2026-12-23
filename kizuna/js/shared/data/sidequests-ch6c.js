




import { ORN, ORN_SPOTS, ORN_NEED } from '../maps/ch6c-side.js?v=920969a41edb';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const ALL = ORN_SPOTS.length;
const countOf = (f) => ORN_SPOTS.filter((_, i) => f(ORN.got(i + 1))).length;

function tokineSteps(x) {
if (!x.flag(ORN.start)) {
return [
...S('トキネ', '{name}、ちょっと聞いて。', 'わたしの砂時計にはね、周りに12のかざりがついていたの。\n…でも、千年ねむっている間に、時の流れに、散らばってしまって。'),
...S('トキネ', '今の時代にも、千年前の時代にも、1つずつ落ちているはずよ。', 'もし見つけたら、拾ってくれる？\n…6つ集まったら、お礼をするわ！'),
['flag', ORN.start], ['sync'],
...N('（地図に、つぎのかざりの場所がしるされる。クエストの画面でも見られる）'),
];
}
if (x.flag(ORN.done)) return S('トキネ', 'ほら、見て！\n砂時計、きらきらでしょう？', '時を越える時、12のかざりが光るのよ。\n…ありがとう、{name}。');
const n = countOf((f) => x.flag(f));
return S('トキネ', `かざりは、あと${ALL - n}こ。`, '地図のしるしの所を、探してみて。\n今の時代と、千年前の時代の、両方にあるわ。');
}
function ornSteps(x, i) {
if (!x.flag(ORN.start) || x.flag(ORN.got(i))) return [];
const n = countOf((f) => x.flag(f)) + 1;
const steps = [['sfx', 'sparkle'], ['flag', ORN.got(i)], ['sync'], ...N(`砂時計のかざりを見つけた！（${n}/${ALL}）`)];
if (n >= ORN_NEED && !x.flag(ORN.half)) {
steps.push(
...S('トキネの声', '（6つも集めてくれたのね！\nお礼に、これをどうぞ）'),
['item', 'c6s_orn_brooch', 1],
['flag', ORN.half], ['sync'],
);
}
if (n >= ALL && !x.flag(ORN.done)) {
steps.push(
['sfx', 'sparkle'], ['flash'],
...N('時の砂時計が、ぱあっと光った…！', '12のかざりが、砂時計の周りに、もどっていく…。'),
...S('トキネの声', '（ありがとう！\n砂時計が、千年前の姿に、もどったわ）', '（それと…これは、砂時計の中で千年ねむっていた、不思議な種よ）'),
['item', 'seed_str', 2], ['item', 'seed_def', 2], ['item', 'seed_agi', 2], ['item', 'seed_mag', 2], ['item', 'seed_hp', 2],
['flag', ORN.done], ['sync'],
);
} else if (n < ALL) steps.push(...N(`（残りは、あと${ALL - n}こ）`));
return steps;
}


export const CH6C_SIDE_QUESTS = [
{ id: 'orn_half', name: 'トキネの砂時計のかざり（6こ）', done: ORN.half },
{ id: 'orn', name: 'トキネの砂時計のかざり', done: ORN.done },
];
export function ch6cSubQuests(c, f) {
if (!f('c6_kanata') || !f(ORN.start) || f(ORN.done)) return [];
const n = countOf(f);
const next = ORN_SPOTS.findIndex((_, i) => !f(ORN.got(i + 1)));
return [{
name: 'トキネの砂時計のかざり', who: 'tokine_c6', find: `orn_${next + 1}`, ready: false, text: `砂時計のかざり ${n}/${ALL}`,
hint: '砂時計のかざりは、今の時代と千年前の時代の、フィールドやダンジョンに1つずつある。地図のしるしの所を探そう。',
}];
}
export function ch6cDoneQuests(c) {
return CH6C_SIDE_QUESTS.filter((q) => c?.flags?.[q.done]).map((q) => q.name);
}


export function applyCh6cSide(SCRIPTS) {
SCRIPTS.c6_tokine = (x) => tokineSteps(x);
ORN_SPOTS.forEach((_, i) => { SCRIPTS[`c6_orn_${i + 1}`] = (x) => ornSteps(x, i + 1); });
}
