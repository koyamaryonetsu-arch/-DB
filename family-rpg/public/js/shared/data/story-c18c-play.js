// 第6部 第1章 第3幕の しかけの 台本（しかけの 係）※ ネタバレ注意（docs/part6/serifu-c18c.txt の 9-4 巻き上げ機・寄り道2 引っ越し屋・寄り道3 夜の 屋根番）
//   ・どれも、さわった 人だけ（ほかの 人を 止めない）。屋根番の 終わりの 話だけ、帆の 上に いる 家族 みんなで
//   ・しくみは world/c18c-play.js（world.play18c）・world/c18c-watch.js・hikkoshi18.js（盤の きまり）・client/ui/hikkoshi18.js（盤の 画面）。人・さわる 所は maps/c18c-play.js
//   幕が 閉じて いる 間（open が false）は、どの 台本も [] を 返す
import { ITEMS } from './items.js';
import { addItem } from '../stats.js';
import { S, N, NO, hush, sfx, act, gone, call, next } from './story-c18a-kit.js';
import { C18C, C18C_MAP as W } from '../maps/c18c-flags.js';
import { C18C_GIFT as GIFT, C18C_ITEM as ITEM, C18C_MARK as K, FOLK18C as F } from '../maps/c18c-names.js';
import { HIKKOSHI18, solved18 } from '../hikkoshi18.js';
import { YANE_TALK } from './encounters-c18c-watch.js';
import { REELS18C, YANE_AT18, YANE_HOME18, YANE_ART18 } from '../maps/c18c-play.js';

const play = (x) => x.here?.world?.play18c;
// 1人ずつ 1回の 見た目の 品（品が まだ 無い 間は 何も 出ない。しるしも 付けない）
const gift = (who, flag, item, talk) => call((run) => {
  const need = who(run).filter((m) => !m.char.flags[flag]), it = ITEMS[item]; if (!need.length || !it) return [];
  return [...talk, ['call', (r) => { const l = need.filter((m) => r.everyone.includes(m) && !m.char.flags[flag]); if (!l.length) return; for (const m of l) { m.char.flags[flag] = true; addItem(m.char, item, 1); } r.batch.push(sfx('item')); r.say(`${l.map((m) => m.char.name).join('と')}は${it.name}を手に入れた！`); r.world.markDirty?.(); }]];
});

// ───── 9-4 巻き上げ機 ─────  二つ目からは、字を 出さない（選ぶだけ）
const turn = (id, tight, text) => [sfx('c18a_haul'), ['call', (run) => { run.world.play18c?.setSail(run.world, run.init, id, tight); }], sfx(tight ? 'c18a_creak' : 'c18a_cloth'), hush(500), ...(text ? N(text) : []), ['flag', K.reel]];
const reel = (id) => (x) => {
  const tight = play(x)?.tight(x.here.world, x.here.s, id), first = !x.flag(K.reel); if (tight === null || tight === undefined) return [];
  return [['choice', first ? '手で回す、巻き上げ機だ。' : '', [tight ? '帆をゆるめる' : '帆を張る', 'そのまま'], [turn(id, !tight, first ? (tight ? '帆が、ゆるんだ。\n底へ、すべって下りられる。' : '帆が、張った。よく、はずむ。') : ''), []]]];
};

// ───── 寄り道2 引っ越し屋 ─────  1段目の 滑車番の 話から（hikkoshiTalk）。できた 問いの 印は リーダーに のこる
const MARKS = [K.h1, K.h2, K.h3, K.h4, K.h5], KA = F.kassha;
const ASK = [
  [...S(F.tokei, 'あの家の、窓のすきまから、\n時計が見えるんだ。', '四分、遅れてる。気になる。')],
  [...S(F.nuno, '姉とは、同じ段がいい。'), ...S(F.arai, '妹とは、隣はいやだね。')],
  [...S(F.hi, '高い所の灯が、先に消える。\n……消えるんじゃない、暗くなる。')],
  [...S(F.nabe, '隣が、空いちゃったから。', '鍋を借りに来る人なら、\nだれでもいいのよ。')],
  [...S(KA, 'わしの家が、ない。'), ...S(NO, '……その、下だ。')],
];
const DONE = [
  S(F.tokei, '……直したら、言われた。\n遅らせてあるんだと。'), S(F.nuno, 'ちょうど、どなれば聞こえる。'), S(F.hi, '近い。これなら、五回で行ける。'), S(F.nabe, 'ふたは、無いけどね。'),
  S(KA, 'うん。ここだ。', 'ここなら、桟橋の人が\n帰って来た時、分かる。', '……いや、来ん方が、いいな。'),
];
const madoGift = () => gift((run) => [run.init], GIFT.mado, ITEM.mado, S(KA, '窓の、外したやつだ。\n二つあると、見晴らしがいい。'));
const work = () => ['call', async (run) => {
  for (;;) {
    const n = MARKS.findIndex((k) => !run.owner.char.flags[k]); if (n < 0) { await run.runSteps([madoGift()]); return; }
    await run.runSteps([...ASK[n]]); if (run.aborted) return;
    const end = await run.askTurn(run.init, ['hikkoshi18', n]); if (run.aborted || end === undefined) return;
    if (!solved18(n, end)) { await run.runSteps([...S(KA, '家は、にげんよ。\n……今日は、にげるがな。')]); return; }
    await run.runSteps([sfx('c18a_anchor'), hush(500), ...DONE[n], ['flag', MARKS[n]]]); if (run.aborted) return;
  }
}];
export const hikkoshiDone = (x) => MARKS.every((k) => x.flag(k));
export function hikkoshiTalk(x) { // 滑車番に 話した 時（home の 後）。する 事が 無い 時は null（ふだんの 話へ）
  if (!x.flag(C18C.home)) return null; if (hikkoshiDone(x)) return x.here?.s?.char?.flags?.[GIFT.mado] || !ITEMS[ITEM.mado] ? null : [madoGift()];
  return [...(x.flag(K.h1) ? [] : S(KA, '客間が空いたろう。', 'それで、みんな、急に、\n引っ越したくなってな。')), ['choice', '', ['手伝う', '今は、やめておく'], [[...(x.flag(K.h1) ? [] : S(KA, '家は、押さない。綱に、たのむ。')), work()], []]]];
}

// ───── 寄り道3 夜の 屋根番 ─────
const HM = F.homori, NUM = ['', '一つ', '二つ', '三つ', '四つ', '五つ', '六つ'], start = ['call', (run) => { run.world.play18c?.startYane(run.world, run.init); }];
const homoriTalk = (x) => {
  const p = play(x); if (!p) return [];
  if (p.yaneOn(x.here.world, x.here.s)) return [['choice', '', ['続ける', '抜ける'], [[], [['call', (run) => { p.quitYane(run.world, run.init); }], ...S(HM, '下りる足が、一番大事だ。')]]]];
  return [...S(HM, '夜は、虫が来る。糸を、食う。', 'おかみが、いない晩くらい、\nぬい目を、へらしたくなくてな。'), ['choice', '', ['屋根番をする', 'やめておく'], [[...N('ぬい目を、守ります。\nいつでも、はしごから抜けられます。'), start], []]]];
};
const coat = () => gift((run) => run.everyone, GIFT.gaitou, ITEM.gaitou, S(HM, 'これは、わしの若い時のだ。', '風が、通らん。\n……通らんでも、よくなったら、返せ。'));
const AFTER = [['四十年、帆の上にいるがな。', '外を向いて、座った事がない。'], ['おまえさんら、外を向いて座るな。'], ['……ふうん。']];
YANE_TALK.end = ({ how, kept, lost }) => [
  ['fade', 'out'], ['teleport', W.s1, YANE_HOME18.x + 0.5, YANE_HOME18.y + 0.5, 'up'], ['hideNpc', 'c18c_homori'], act('hm', YANE_ART18, YANE_AT18.x + 0.5, YANE_AT18.y + 0.84, how === 'down' ? 'down' : 'left'), ['look', YANE_HOME18.x + 0.5, YANE_HOME18.y - 1], ['fade', 'in'], hush(500),
  ...(how === 'down' ? [...N('はしごの下に、もどっている。\n毛布が、人数分。'), ...S(HM, '落ちたのは、わしが数えて、\n……数えとらん。寝ろ。')]
    : [...N(how === 'all' ? 'ぬい目は、全部、残っている。' : `${NUM[lost]}、ほどけた。\n${kept ? '残りは、無事だ。' : '明日、ぬい直そう。'}`), ...(kept ? [['gold', kept * 2000]] : []),
      ...(how === 'all' ? [['call', (run) => { run.owner.char.flags[K.yane] = true; }], coat()] : []),
      ['call', async (run) => { const l = next({ c: run.owner.char }, 'yane18', AFTER); await run.runSteps([...(l === AFTER[2] ? [['face', 'hm', 'up'], hush(1200)] : []), ...S(HM, ...l)]); }]]),
  ...gone('hm'), ['hideNpc', 'c18c_homori', false], ['look'],
];

export function playScripts18c(open) {
  const on = (f) => (x) => (open ? f(x) || [] : []);
  return {
    ...Object.fromEntries(REELS18C.map((id) => [`c18c_reel_${id}`, on(reel(id))])),
    c18c_hikkoshi: on(hikkoshiTalk),
    c18c_homori: on((x) => (x.flag(C18C.tear) ? homoriTalk(x) : [])),
  };
}
export const PLAY18C_STORY = []; // 家族 みんなで 見る 場面の id（しかけの 台本には ない）
