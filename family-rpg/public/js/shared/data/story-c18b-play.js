// 第6部 第1章 第2幕の しかけの 台本（しかけの 係）※ ネタバレ注意（docs/part6/serifu-c18b.txt の 1-2・1-3・7-3・7-4・寄り道3）
//   ・場面と 歩きながらの ひとこと（PLAY18B_STORY）は 家族 みんなで。かご・布・山番の クガは、さわった 人だけ（ほかの 人を 止めない）
//   ・しくみは world/c18b-play.js（world.play18）・world/c18b-watch.js。線・人は maps/c18b-play.js
import { ITEMS } from './items.js';
import { addItem } from '../stats.js';
import { S, N, SP, NO, B, K, W, HN, KG, mark, hush, sfx, mv, gone, call, obj, NIGHT, sp, no, hk, ku, act, next, fadeOut, fadeIn, quietBgm, back, stage7, gone7, c, lookAll, folk } from './story-c18b-kit.js';
import { C18B_GIFT, C18B_ITEM } from '../maps/c18b-names.js';
import { ROPE_POS18B, BOTTLE_POS18B, CLOTHS18B } from '../maps/c18b-rows.js';
import { LOAD_NAMES18B, SCALES0, loadOf, scaleNow18b } from '../c18b-scales.js';
import { YAMA_TALK } from './encounters-c18b-watch.js';

const play = (x) => x.here?.world?.play18;
const setLoad = (pair, load, quiet = false) => ['call', (run) => { run.world.play18?.setScale(run.world, run.init, pair, load, quiet); }];

// ───── 1-2 つり合い（ハルカが やって 見せる）─────
const [CX, CY] = c(ROPE_POS18B[0].scale);
const basketScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W.r1, CX, CY + 2, 'up'], ['hideNpc', 'c18b_haruka_r1'], hk('', CX + 2.6, CY + 1, 'left'), sp(CX - 1.6, CY + 1.8, 'up'), no(CX + 1.3, CY + 2.8, 'up'), act('ba', 'c18x_barrel', CX + 1.5, CY + 1), ['look', CX, CY + 0.6], fadeIn, hush(1100),
  mv('hk', CX + 2.2, CY + 1, 5), sfx('hit'), mv('ba', CX + 0.3, CY + 0.3, 7, { keepDir: true }), ...gone('ba'), ['sync'], setLoad(1, 1, true), sfx('c18a_haul'), ['shake'], hush(2300), sfx('c18a_creak'), hush(700),
  ...S(HN, 'はい、二階。'), ...S(NO, '重すぎたら。'), ...S(HN, '三階。'), ...S(NO, '軽すぎたら。'), ...S(HN, 'そこにいる。'), ...mark(K.basket), ...gone('hk', 'sp', 'no'), ['hideNpc', 'c18b_haruka_r1', false], ['look'], obj(),
];
// かご: 置くと すぐ 動く。何度でも・どちらの 側からでも
const PUT = ['荷を下ろす', 'たるを置く', 'いかりを置く', '石を置く'];
const basket = (pair) => (x) => {
  const st = play(x)?.scales(x.here.world, x.here.s) || SCALES0, now = loadOf(st, pair), can = [1, 2, 3, 0].filter((k) => k !== now);
  return [['choice', `かごは、${now ? LOAD_NAMES18B[now] : '空だ'}。\n${scaleNow18b(pair, st)}。`, [...can.map((k) => PUT[k]), 'やめる'], [...can.map((k) => [sfx(k ? 'c18a_anchor' : 'c18a_cloth'), setLoad(pair, k)]), []]]];
};

// ───── 1-3 落ちて 来る 荷 ─────
const dropScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W.r1, CX, CY + 2, 'right'], ['hideNpc', 'c18b_haruka_r1'], hk('', CX + 1.6, CY + 0.8, 'right'), sp(CX - 2, CY + 1.2, 'right'), no(CX - 1.1, CY + 3, 'right'), ['look', CX + 1.4, CY + 1], fadeIn, act('ba', 'c18x_barrel', CX + 2.6, CY + 2, 'down', { lift: 9 }),
  sfx('c18a_creak'), hush(800), mv('ba', CX + 2.8, CY + 2, 0.6, { keepDir: true, lift: 8.6 }), sfx('c18a_creak'), mv('ba', CX + 2.5, CY + 2, 0.6, { keepDir: true, lift: 8.2 }), sfx('c18a_creak'), hk('_odoroku', CX + 1.6, CY + 0.8, 'down'), ...S(HN, '止まって！'),
  mv('ba', CX + 2.6, CY + 2, 26, { keepDir: true, lift: 0 }), sfx('trap_load18'), ['shake'], hush(500), ...gone('ba'), ...N('板が割れて、霧の中へ、\n落ちて行く。'), hush(2600), hk('', CX + 1.6, CY + 0.8, 'right'), ...S(NO, '……底は。'), ...S(HN, '聞いた事、ない。'), ...mark(K.drop), ...gone('hk', 'sp', 'no'), ['hideNpc', 'c18b_haruka_r1', false], ['look'],
];

// ───── 7-3 走るな（クガの 灯は、7-1 で 消した まま）─────  cont … 7-2 の 月の すぐ 後（人は もう 立って いる）。false … 切れた 人の やり直し
const P7 = BOTTLE_POS18B[0].arrive, HX = P7.x - 1.9, HY = P7.y - 1.7, UX = P7.x + 3, UY = P7.y - 1.4;
export const slopeScene18b = (cont = true) => [
  ...(cont ? [] : stage7([], NIGHT)), ['look', P7.x, P7.y - 2], ku('_kie', UX, UY, 'left'), ...S(KG, '上に、たながある。先に行け。', '一つだけだ。……走るな。'), hk('', HX, HY, 'right'), ...S(HN, 'なんで。'),
  hk('', HX, HY, 'up'), ['look', HX - 1.4, HY - 3], mv('hk', HX - 1, HY - 1.2, 5), mv('hk', HX - 2.6, HY - 3.2, 5.5), mv('hk', HX - 3.3, HY - 4.6, 6), sfx('trap_glass18'), ['shake'], hk('_fall', HX - 3.3, HY - 4.6, 'down'), hush(300), hk('_sit', HX - 3.3, HY - 4.6, 'down'), mv('hk', HX, HY - 0.4, 4.4, { keepDir: true }), sfx('hit'), hush(1600),
  ['look', P7.x, P7.y - 2], ...S(KG, '今、分かったか。'), hk('_sit', HX, HY - 0.4, 'right'), ...S(HN, '……先に言ってよ。'), ...S(KG, '言った。'), hush(700), hk('', HX, HY - 0.4, 'right'), ku('_kie', UX, UY, 'right'), lookAll(P7.x + 6, P7.y - 6, [[P7.x + 5, P7.y - 6, 0.5], [P7.x + 7, P7.y - 4], ...folk([UX, UY])], 'talk'), hush(1500), ...S(KG, '布の上は、走っていい。\nおれが、しいた。'), hush(500),
  ...mark(K.norun), ...gone7(), back, obj(),
];

// ───── 7-4 歩きながら（それぞれ 1回）─────
const sleepLine = () => [...N('眠っている。\n……足音を、立てなければ。'), ...mark(K.sleep)];
const blueLine = () => [...S(SP, '色で、分かれてる。'), ...S(NO, '重さだろう。風が、そろえたんだ。'), ...S(HN, '浜の、ぼうしと一緒か。'), ...mark(K.blue)];
const bigLine = () => [...S(HN, 'わたし、ここの上、\n何回も飛んでるはずなんだよ。', '……霧だと、思ってた。'), ...mark(K.big)];
const murmurLine = () => [quietBgm, hush(1200), ...N('ガラスの音の中に、\n人の話し声のような物が、まざる。'), hush(900), ...S(HN, 'だれか、いる？'), hush(1400), ...N('声が、止まった。'), hush(900), ...mark(K.murmur), back];
// 巻いた 布: ほどくと 近道（印が のこる）
const roll = (q) => (x) => (x.flag(q.flag) ? [] : [['choice', '巻いた布だ。ひもが、付いている。', ['ほどいて、しく', 'そのまま'], [[['look', q.strip.x + q.strip.w / 2, q.strip.y + 2], sfx('c18a_reel'), hush(500), ['flag', q.flag], ['flag', K.roll], ['sync'], sfx('c18a_cloth'), hush(1300), ['look', q.strip.x + q.strip.w / 2, q.strip.y + q.strip.h - 1], hush(900), ['look'], ...N('布が、坂を転がり下りて、\n道になった。')], []]]]);

// ───── 寄り道3 夜の 山番 ─────
const [YX, YY] = [P7.x + 3.5, P7.y - 0.4], MET = K.yama; // MET … クガの 話を 聞いた
const hello = () => [...S(KG, '夜は、上の連中が、起きる。', '放っておくと、坂が流れる。\n流れると、たなまで来る。'), ...S(NO, '何匹だ。'), ...S(KG, '数えられるなら、おれが行く。'), ['flag', MET]];
const begin = () => [...N('5分の間に、山をしずめます。\nいつでも、入口から抜けられます。'), ['call', (run) => { run.world.play18?.startYama(run.world, run.init); }]];
const kugaTalk = (x) => {
  const p = play(x); if (!p) return [];
  if (p.yamaOn(x.here.world, x.here.s)) return [['choice', '', ['続ける', '抜ける'], [[], [['call', (run) => { p.quitYama(run.world, run.init); }], ...S(KG, '引き際を知ってるやつは、\n長持ちする。')]]]];
  return [...(x.flag(MET) ? [] : hello()), ['choice', '', ['山番をする', 'やめておく'], [begin(), []]]];
};
// はじめて よく できた 人へ（1人ずつ 1回。品が まだ 無い 間は 何も 出ない）
const gift = () => call((run) => {
  const need = run.everyone.filter((m) => !m.char.flags[C18B_GIFT.kanzashi]), it = ITEMS[C18B_ITEM.kanzashi]; if (!need.length || !it) return [];
  return [...S(KG, '山から、いい色のが出た。\nとがった所は、丸めてある。'), ['call', (r) => { const l = need.filter((m) => r.everyone.includes(m) && !m.char.flags[C18B_GIFT.kanzashi]); for (const m of l) { m.char.flags[C18B_GIFT.kanzashi] = true; addItem(m.char, C18B_ITEM.kanzashi, 1); } r.batch.push(sfx('item')); r.say(`${l.map((m) => m.char.name).join('と')}は${it.name}を手に入れた！`); r.world.markDirty?.(); }]];
});
YAMA_TALK.end = (how) => [
  fadeOut, ['teleport', W.b1, ...c(P7), 'right'], ['hideNpc', 'c18b_yama_kuga'], ['hideNpc', 'c18b_yama_kuga2'], ku('_hi', YX, YY, 'left'), ['look', P7.x + 2, P7.y - 1], fadeIn, hush(500),
  ...(how === 'lost' ? [...N('入口に、もどっている。\n毛布が、人数分。'), ...S(KG, '起きたか。……もう一回か、\n帰って寝るか、選べ。'), ['choice', '', ['もう一回', '帰って寝る'], [[['call', (run) => { run.world.play18?.startYama(run.world, run.init); }]], []]]]
    : [...(how === 'good' ? N('山は、朝まで動かなかった。') : N('坂が、少し流れた。\nたなは、無事だ。')), call((run) => S(KG, next({ c: run.owner.char }, 'yama18', ['けが人、なし。よし。', '灯の油を、足しておけ。\n次のやつの分だ。', 'おまえら、寝る前に、足を洗え。']))), ...(how === 'good' ? [gift()] : [])]),
  ...gone('ku'), ['hideNpc', 'c18b_yama_kuga', false], ['hideNpc', 'c18b_yama_kuga2', false], ['look'],
];

export function playScripts18b(open) {
  const on = (f) => (x) => (open ? f(x) : []), once = (need, done, f) => on((x) => (x.flag(need) && !x.flag(done) ? f(x) : []));
  return {
    c18b_basket_event: once(K.ship, K.basket, basketScene), c18b_drop_event: once(K.basket, K.drop, dropScene),
    c18b_sleep_event: once(K.norun, K.sleep, sleepLine), c18b_blue_event: once(K.norun, K.blue, blueLine), c18b_big_event: once(K.norun, K.big, bigLine), c18b_murmur_event: once(K.norun, K.murmur, murmurLine),
    ...Object.fromEntries([1, 2, 3, 4, 5].map((p) => [`c18b_basket_${p}`, on(basket(p))])),
    ...Object.fromEntries(CLOTHS18B.flat().map((q) => [`c18b_roll_${q.flag}`, on(roll(q))])),
    c18b_yama_kuga: on((x) => (x.flag(B.eater) ? kugaTalk(x) : [])),
  };
}
export const PLAY18B_STORY = ['c18b_basket_event', 'c18b_drop_event', 'c18b_sleep_event', 'c18b_blue_event', 'c18b_big_event', 'c18b_murmur_event'];
