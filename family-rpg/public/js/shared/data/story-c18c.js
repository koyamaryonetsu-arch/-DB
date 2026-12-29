// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第3幕「帆の下の町」の 台本 1（物語の 係）※ ネタバレ注意（docs/part6/plan-c18c.md・docs/part6/serifu-c18c.txt の 場面 0・1）
//   2・3 客間と しおり場は story-c18c-guest.js、4・5 返事と 桟橋は -home.js、6〜8 窓の 家は -window.js、9〜12 帆の 上は -top.js、人の 一言・調べる 物・より道は -side.js、しかけは -play.js
//   story-c16bc.js の applyCh16bc から、第2幕の あとに まぜる。幕が 閉じて いる 間（open が false）は、どの 台本も [] を 返す
import { C18_CHAPTER_TITLE } from '../maps/c18a-flags.js';
import { C18C_ACT_TITLE, C18C_BATTLE } from '../maps/c18c-flags.js';
import { TN, ED, OK } from '../maps/c18c-spots.js';
import { C18C_OBJ as OB } from './c18c-objective.js';
import { mergeBossHints } from './boss-hints.js';
import { S, SP, NO, HN, SE, TW, FK, B, C, K, W, M, mark, hush, sfx, mv, gone, call, obj, NOW, DAY, pic, sp, no, hk, act, man, set, tw, c, fadeOut, fadeIn, free, place, hideN, swap, needle, T4, at, lookAll, folk } from './story-c18c-kit.js';
import { guestScripts18c, GUEST18C_STORY, GUEST18C_TARGETS, GUEST18C_TALK } from './story-c18c-guest.js';
import { homeScripts18c, HOME18C_STORY, HOME18C_TARGETS, HOME18C_TALK } from './story-c18c-home.js';
import { windowScripts18c, WINDOW18C_STORY, WINDOW18C_TARGETS, WINDOW18C_TALK } from './story-c18c-window.js';
import { topScripts18c, TOP18C_STORY, TOP18C_TARGETS, TOP18C_TALK } from './story-c18c-top.js';
import { sideScripts18c, SIDE18C_STORY, applySide18c } from './story-c18c-side.js';
import { playScripts18c, PLAY18C_STORY } from './story-c18c-play.js';

export const C18C_TITLE = { chapter: `第1章　${C18_CHAPTER_TITLE}`, act: `第3幕　${C18C_ACT_TITLE}` };
export const c18cTitleSteps = () => [['chapter', C18C_TITLE.chapter, C18C_TITLE.act]];

// ───── 0 帆の 下 ─────
const [EX, EY] = c(ED.stand), tap = sfx('c15c_tap');
const dustScene = () => [
  ['bgm', null], ...place(W.edge, EX, EY, 'up', [DAY, set('', EX + 2, EY - 1.4, 'down'), hk('', EX - 2.4, EY - 1.6, 'up'), sp(EX - 2, EY + 0.6, 'up'), no(EX + 2, EY + 0.8, 'up'), lookAll(EX, EY - 2, folk([EX + 2, EY + 0.8], [EX - 2, EY + 0.6], [EX + 2, EY - 1.4], [EX, EY + 1]), 'talk')]), hush(1700), ...S(SE, 'お上がりの前に、砂を、\nお落としください。'), ...S(NO, '……くつの、か。'), ...S(SE, 'すそと、ひざの裏も。'),
  ['look', EX - 1.6, EY - 1.4], hush(500), tap, hush(380), tap, hush(700), hk('_crouch', EX - 2.4, EY - 1.6, 'left'), sfx('c15b_rustle'), act('sn', 'c18x_suna', EX - 3.4, EY - 1.4, 'down', { shadow: false }), hush(1700), ['face', 'seto', 'left'], ...S(SE, '……毎日、どちらへ。'), hk('', EX - 2.4, EY - 1.6, 'right'), ...S(HN, '散歩。'),
  mv('seto', EX - 1.2, EY - 1.4, 1.4), hush(900), sfx('c15b_rustle'), hush(500), hk('_crouch', EX - 2.4, EY - 1.6, 'left'), ...[0, 1, 2].flatMap(() => [sfx('c15b_rustle'), hush(560)]), ...S(SP, '砂、きらいなの？'), set('', EX - 1.2, EY - 1.4, 'down'), ...S(SE, '昔、外の砂で、目をいためた子が、\nおりました。', 'それからの、決まりでございます。'), set('', EX - 1.2, EY - 1.4, 'left'), mv('seto', EX - 2.2, EY - 0.6, 1.2), sfx('c15b_rustle'), hush(900), ...gone('sn'), mv('seto', EX - 2.6, EY + 1.4, 1.2), sfx('c15b_rustle'), hush(1100),
];
// 帆の 空（ここは 字を 出さない。大写し 9秒: 白い 布の 空 → 6秒までに 下りて、町）
const [QX, QY] = c(TN.square), [RX, RY] = c(TN.road), [VX, VY] = c(TN.winSide);
const skyScene = () => [
  fadeOut, ...swap('seto', 'hk', 'sp', 'no'), ['teleport', W.town, QX, QY + 1.4, 'up'], NOW, hk('', QX - 2.2, QY + 0.8, 'up'), sp(QX - 2, QY + 2.2, 'up'), no(QX + 2, QY + 2.2, 'up'), set('', QX + 2.6, QY + 0.6, 'left'), ['look', QX, QY], hush(1300),
  pic('cut_c_sora'), fadeIn, ['bgm', M.town], hush(3800), sfx('c18a_reel'), hush(3400), sfx('c18a_reel'), hush(2000), pic(), hush(1300), ...S(SP, '……お家が、歩いてる。'), ...S(SE, '引っ越し屋で、ございます。'),
];
const shoeScene = () => [
  fadeOut, ['teleport', W.town, RX, RY + 0.6, 'down'], hk('', RX - 2.6, RY + 0.4, 'right'), sp(RX - 2, RY + 1.5, 'down'), no(RX + 2, RY + 0.4, 'down'), set('', RX + 3, RY - 0.4, 'down'), man('ko', RX + 0.9, RY + 2.1, 'up'), man('ko2', RX - 0.3, RY + 2.4, 'up'), man('haha', RX + 3.2, RY + 1.6, 'left'), man('nabe', RX - 4.4, RY + 1.6, 'right'), man('arai', RX - 5.2, RY + 0.2, 'right'), ['look', RX, RY + 1], fadeIn, hush(1500),
  ...S(FK.ko, '……それ、何。'), ...S(NO, '泥だ。'), ...S(FK.ko, 'ぬれてる。'), mv('ko', RX + 1.1, RY + 1.7, 0.8), man('ko', RX + 1.1, RY + 1.7, 'right'), hush(1500), ...S(FK.haha, 'こら。……すみません。'), mv('haha', RX + 2.2, RY + 2.1, 1.4), hush(2000), ...S(FK.haha, '……外は、ぬれるんですね。'), hush(600), ['move', 'haha', [[RX + 5, RY + 2.3]], { speed: 1.8, nowait: true }], ['move', 'ko', [[RX + 5.2, RY + 2.8]], { speed: 1.8, nowait: true }], mv('ko2', RX + 4.4, RY + 3, 1.8), hush(700), ...gone('ko', 'ko2', 'haha'),
  ['face', 'no', 'left'], ...S(HN, 'みんな、そうだよ。', '見るけど、聞かないの。'), ['look', RX - 1, RY + 2], hush(1900), ...S(NO, '……札が、ないな。'), ...S(HN, 'みんな、だれのか知ってるから。'),
  // 1つだけ、指 二本分 開いて いる 窓
  fadeOut, ...gone('nabe', 'arai', 'seto'), ['teleport', W.town, VX - 0.6, VY + 1.5, 'right'], hk('', VX - 2.6, VY + 0.2, 'right'), sp(VX - 2.4, VY + 1.7, 'right'), no(VX - 3.6, VY + 1.3, 'right'), ['look', VX, VY - 1.4], fadeIn, tap, mv('hk', VX - 1.6, VY + 0.2, 2.6), tap, hush(300), ['move', 'hk', [[VX + 1.2, VY + 0.2]], { speed: 0.9 }], hush(1100), sfx('c18a_creak'), hush(700),
];

// ───── 1 おかみ ─────
const [TX, TY] = c(TN.towa), [WX, WY] = c(OK.towa), [SX, SY] = c(OK.seat), HOUSE = ['c18c_towa_n'];
const sit = (o = {}) => tw(o.art || '_nuu', WX, WY, 'down');
const namesOn = () => call((run) => run.everyone.flatMap((m) => [pic('cloth18', { name: String(m.char.name) }), hush(1500), ...S(TW, `${m.char.name}さん。`)])); // 白い 布に、名前が 一字ずつ ぬい上がる（render/c18-pics.js）
const okamiScene = () => [
  ['bgm', null], fadeOut, ...gone('hk', 'sp', 'no', 'seto'), ['guestHide', true], ['teleport', W.town, TX, TY + 1.6, 'up'], hk('', TX - 3, TY + 1.8, 'up'), sp(TX - 2, TY + 1.3, 'up'), no(TX + 2, TY + 1.8, 'up'), set('', TX + 1.4, TY + 0.3, 'left'), ['look', TX, TY - 0.6], fadeIn, hush(900), ...S(SP, 'ここ？'), ...S(SE, 'こちらで、ございます。'), ...S(NO, '一番大きい家かと、思ってた。'), ...S(SE, '一番上、でございます。\n何かあれば、すぐ、帆へ上がれます。'),
  fadeOut, ['teleport', W.intowa, OK.door.x + 0.5, OK.door.y + 0.4, 'up'], ...hideN(HOUSE), sit(), hk('', WX + 3.6, OK.door.y + 0.4, 'left'), sp(WX - 2, OK.door.y + 0.3, 'up'), no(WX + 2, OK.door.y + 0.5, 'up'), set('', WX + 4.6, OK.seto.y + 0.5, 'left'), lookAll(WX, WY + 1.4, folk([WX, WY], [WX - 2, OK.door.y + 0.3], [WX + 2, OK.door.y + 0.5], [OK.door.x + 0.5, OK.door.y + 1.4]), 'talk'), fadeIn, ['bgm', M.towa], ...needle(3), ...S(TW, 'すみません。手が、はなせません。', '先に、ご飯にしてください。'),
  // 1-2 ご飯
  ['teleport', W.intowa, SX, SY, 'up'], sp(SX - 1.8, SY - 0.2, 'up'), no(SX + 1.8, SY - 0.2, 'up'), act('yu', 'c18x_yuge', SX, SY - 1.2, 'down', { shadow: false }), lookAll(SX + 1, SY - 2, folk([SX - 1.8, SY - 0.2], [SX + 1.8, SY - 0.2], [WX, WY], [WX + 3.6, OK.door.y + 0.4]), 'talk'), hush(900), ...S(NO, '……いただきます。'), tap, hush(2000), ['face', 'sp', 'right'], ...S(SP, 'おいしい。'), ...S(TW, 'おかわりは、そこに。'), lookAll(WX, WY + 1, folk([WX, WY], [WX + 3.6, OK.door.y + 0.4]), 'talk'), ...needle(2), ...S(TW, 'お名前を。'), namesOn(), ...S(TW, '字は、これで、いいですか。'), pic(), lookAll((SX + WX) / 2, SY - 1, folk([SX - 1.8, SY - 0.2], [WX, WY]), 'talk'), hush(500), ...S(SP, '……もう、ぬったの？'), ...S(TW, '座ったら、いる物ですから。'),
  hush(700), lookAll(WX + 1.6, WY + 2, folk([WX, WY], [WX + 3.6, OK.door.y + 0.4]), 'talk'), tw('_tomete', WX, WY, 'right'), ...S(TW, 'ハルカ。左。'), hk('_odoroku', WX + 3.6, OK.door.y + 0.4, 'left'), sfx('c18a_rin'), set('', WX + 4.6, OK.seto.y + 0.5, 'down'), hush(2500), ...S(TW, '羽の、左です。ぬい目が、あらい。'), hk('', WX + 3.6, OK.door.y + 0.4, 'left'), ...S(HN, '……急いでたから。'), sit(), ...S(TW, '落ちるのは、急いだ所からです。'), hush(1500), set('', WX + 4.6, OK.seto.y + 0.5, 'left'),
  // 1-3 三つの 問い
  ['look', WX - 0.6, WY + 1.6], ...needle(1), ...S(TW, '三つだけ、聞かせてください。', '寒くは、なかったですか。'), ...S(NO, '大丈夫だ。'), ...S(TW, 'よかった。'), ...needle(2), ...S(TW, 'どなたか、待っていますか。'), ...S(SP, 'うん。毎晩、呼んでくれるよ。'), hush(500), set('', WX + 4.6, OK.seto.y + 0.5, 'up'), ...needle(1), ...S(TW, 'それは、……長い夜ですね。'), set('', WX + 4.6, OK.seto.y + 0.5, 'left'), ...needle(2), hush(2000), ...S(TW, '外は、', '雨が、降りますか。'),
  lookAll(WX, WY + 2, folk([WX + 4.6, OK.seto.y + 0.5], [WX + 3.6, OK.door.y + 0.4], [WX, WY], [SX - 1.8, SY - 0.2], [SX + 1.8, SY - 0.2]), 'ask'), // 選ぶ 窓を、ハルカと セトに 重ねない
  free(['降る', 'きのう、降った', '覚えていない'], [S(TW, 'そう。'), S(TW, 'きのう。……そう。'), S(TW, 'そう。', '覚えないくらい、\nよく降るんですね。')], 0),
  pic('cut_c_osoi'), hush(300), sfx('c18c_nui'), hush(1000), sfx('c18c_nui'), hush(2100), sfx('c18c_nui'), hush(900), pic(), hush(900), ...needle(2), ['face', 'sp', 'right'], hush(1300), ['face', 'no', 'down'], sfx('c18a_cloth'), hush(2000), ['face', 'sp', 'up'], ...S(SP, '……細かい、ぬい目だね。'), ...S(TW, 'ほどけては、困りますから。'),
  // 1-4 部屋の 案内
  hush(500), tap, hush(700), sfx('c18a_cloth'), hush(900), ...S(TW, '客間は、一段目です。', 'お湯は、いつでも。\n毛布は、二枚まで。', '好きなだけ、いてください。', '出口は、ありません。'), hush(2000), ['face', 'no', 'right'], ...S(NO, '……無い、っていうのは。'), ...S(TW, '閉まっているんです。'), ...needle(2), ...S(TW, 'おかわりは。'), ...S(SP, '……食べる。'), hk('', WX + 3.6, OK.door.y + 0.4, 'right'), ['look', WX + 2, OK.door.y - 1], hush(1700), ...mark(C.start),
  fadeOut, ...gone('towa', 'seto', 'hk', 'sp', 'no', 'yu'), ...hideN(HOUSE, true), ['teleport', W.intowa, OK.door.x + 0.5, OK.door.y + 0.4, 'down'], ['look'], ['bgm', 'resume'], NOW, fadeIn, obj(),
];
const startScene = () => [...dustScene(), ...skyScene(), ...shoeScene(), ...mark(K.came), ...okamiScene()];
const startEvent = (x) => {
  const f = x.flag; if (!f(B.act2) || f(C.start)) return []; if (f(K.came)) return okamiScene();
  return [...S(SE, 'お支度は、お済みですか。'), ['choice', '', ['町へ行く', '準備をしてから'], [startScene(), []]]];
};

export function c18cScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c18c_start_event: Object.assign(on(startEvent), { late: startScene }),
    ...guestScripts18c(on), ...homeScripts18c(on), ...windowScripts18c(on), ...topScripts18c(on), ...sideScripts18c(on), ...playScripts18c(open),
  };
}
export const CH18C_STORY_SCRIPTS = ['c18c_start_event', ...GUEST18C_STORY, ...HOME18C_STORY, ...WINDOW18C_STORY, ...TOP18C_STORY, ...SIDE18C_STORY, ...PLAY18C_STORY];

// ───── 目標の 行き先・道連れの 一言 ─────
export const CH18C_OBJECTIVE_TARGETS = { [OB.go]: [{ map: 'c18b_rope_3', npc: 'c18c_seto_g' }], [OB.start]: [at(W.town, TN.guest)], ...GUEST18C_TARGETS, ...HOME18C_TARGETS, ...WINDOW18C_TARGETS, ...TOP18C_TARGETS };
export const CH18C_OBJECTIVE_TALK = { [OB.go]: T4('セトは、町側の道で待っている。', '礼が、きれいすぎるな。', '失礼の、ないように。', 'あの人、鐘のとき、止まったよ。'), [OB.start]: T4('客間は、一段目だ。', '飯は、うまかったな。', 'ごみ一つ、落ちていませんね。', 'みんな、くつを見てたね。'), ...GUEST18C_TALK, ...HOME18C_TALK, ...WINDOW18C_TALK, ...TOP18C_TALK };
export function applyCh18c(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c18cScripts(open));
  for (const id of CH18C_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
  if (open) applySide18c(SCRIPTS);
}
mergeBossHints({}, { retry: { [C18C_BATTLE.hikui]: 'c18c_moth_event', [C18C_BATTLE.hokorobi]: 'c18c_tear_event' }, who: { [C18C_BATTLE.hikui]: NO, [C18C_BATTLE.hokorobi]: NO } }); // ヒントの 文は 戦いの 係

