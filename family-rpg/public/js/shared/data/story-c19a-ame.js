// 第6部 第2章 第1幕の 台本 3（物語の 係）: 4 雨の 島 ※ ネタバレ注意（docs/part6/serifu-c19a.txt）
//   4-1 舟着き（K.a1）→ 4-2 葉の 舟（K.a2）→ 4-3・4-4 船の 腹の 下（K.a3）→ 4-5（K.a4）→ 4-6 ながあめ（C.ameBoss は 戦いの 直後）→ 4-7・4-8（K.amai）→ 4-9〜4-11（C.ame）
//   ★ 4-8 は 字なし・曲なし（雨の 音だけ）。長い 絵の 秒は 絵の 係の cut_e_yamu（62秒）と そろえる。けずらない
//   ★ 天井の つぎの ぬい目が だれの 物か・ツユの 親の 事は、だれも 言わない・聞かない
import { C19A_BATTLE } from '../maps/c19a-flags.js';
import { P19 } from '../maps/c19a-looks.js';
import { C19A_OBJ as OB } from './c19a-objective.js';
import { mon18b, fight18b } from './story-c18b.js';
import { HODOKU, hashiraScene } from './story-c19a-tane.js';
import { S, N, SP, NO, HN, C, K, W, M, P, mark, hush, sfx, act, mv, gone, call, obj, sp, no, hk, pic, c, fadeOut, fadeIn, ask, T4, at, lookAll, folk, rustle, tap, cloth, saveNow, prop, shot19, snd, thing19, stage19, leave19, play19, ty, tu, OB1, OBT, TY, NM1, TU, toTime, NIGHT, NOW, hideN } from './story-c19a-kit.js';

const [A1, A2, A3] = [P[W.a1], P[W.a2], P[W.a3]];

// ───── 4-1 雨の 音 ─────
const [RX, RY] = [A1.arrive.x + 0.5, A1.arrive.y - 0.6], [UX, UY] = c(A1.tsuyu, 0.5, 0.9), A1N = ['obaa', 'nemu', 'toyo_a', 'tsuyu_a', 'haruka_a1', 'okumi_a', 'okumi_an'];
const ameScene = () => [
  ...stage19(W.a1, RX, RY, 'up', [tu('', UX, UY, 'down'), sp(RX - 2.2, RY + 0.1, 'up'), no(RX + 2.2, RY, 'up'), hk('', RX + 3.5, RY + 0.4, 'up'), lookAll(RX + 0.4, RY - 2, folk([UX, UY], [RX, RY], [RX - 2.2, RY + 0.1], [RX + 2.2, RY]), 'talk')], A1N), ...shot19('dan', 5000), pic(), hush(600), snd('kumu'), hush(700), snd('kumu'), hush(900), ...S(NM1, '雨の音、しない人だね。'), ...S(NO, '……どういう意味だ。'), ...S(NM1, '歩くと、かわいた音がする。'), snd('pasha'), hush(700), snd('pasha'), hush(700), ...S(NO, 'しないぞ。'), ...S(NM1, 'するよ。……ほら、今、やんだ。'), hush(2000), ty('', UX - 7, UY - 1.6, 'right'), snd('pasha'), mv('toyo', UX - 1.8, UY - 0.3, 2.2), ['face', 'toyo', 'down'], ...S(OB1, 'ぬれますよ。'), hush(1500), ...S(OB1, '……もう、ぬれてますね。'),
  fadeOut, ...mark(K.a1), ...leave19(['tsuyu', 'toyo', 'sp', 'no', 'hk'], A1N), fadeIn, obj(),
];

// ───── 4-2 葉の 舟 ─────  舟の 所。場面の 後で、そのまま 家族が 乗る
const [HX, HY] = [21.5, 7.8], DECK = lookAll(HX + 1, HY + 1.6, folk([HX, HY], [HX + 2.2, HY - 0.3], [HX - 2, HY - 0.5], [HX - 4.4, HY + 0.1]), 'talk');
const haScene = () => [
  ...stage19(W.a1, HX, HY, 'right', [play19((p, w, s) => p.set(w, s, W.a1, { boards: { a1j: 'R' } })), thing19('hs', P19.happa('down'), 23, 10), ty('', HX - 2, HY - 0.5, 'right'), tu('', HX + 2.2, HY - 0.3, 'down'), no(HX - 3.4, HY + 0.1, 'right'), sp(HX - 4.4, HY - 0.2, 'right'), hk('', HX + 3.6, HY - 0.8, 'left'), DECK], A1N), tap, hush(600), tap, hush(900), ...S(OB1, '上がるなら、下りて下さい。'), ...S(NO, 'どっちだ。'), ...S(OB1, '下りると、上がれます。'), hush(500), mv('tsuyu', 23, 9.8, 2.6), snd('pasha'), ['look', 23, 14], ['move', 'tsuyu', [[23, 15.6]], { speed: 3, nowait: true, keepDir: true }], ['move', 'hs', [[23, 15.8]], { speed: 3, keepDir: true }], snd('ita'), hush(400), play19((p, w, s) => p.set(w, s, W.a1, { boards: { a1j: 'L' } })), ['look', 20, 18], ['move', 'tsuyu', [[15, 16.9], [15, 25]], { speed: 4, nowait: true }], ['move', 'hs', [[15, 17.1], [15, 25.2]], { speed: 4, nowait: true, keepDir: true }], hush(1500), ['look', 28, 18], snd('hiku'), hush(2600), ['look', 15, 26], hush(1500), DECK, ...S(SP, '道、できた。'), ...N('舟の行った方へ、水が行く。\nもう片方は、道になる。'),
  hush(500), thing19('hs', P19.happa('down'), 23, 10), ...S(SP, 'こわい？'), ['face', 'no', 'right'], hush(900), ...S(NO, '……座り心地を、見てる。'),
  fadeOut, ...mark(K.a2), ...leave19(['tsuyu', 'toyo', 'sp', 'no', 'hk', 'hs'], A1N), ['teleport', W.a1, 21.5, 7.6, 'right'], fadeIn,
];

// ───── 4-3 船の 腹の 下 → 4-4 やんだら → 4-5 日って、何 ─────
const [BX, BY] = [22.5, 41.8], [TX, TY0] = c(A2.toyo, 0.9, 0.84), [NX, NY] = [A2.nedoko[0].x + 0.5, A2.nedoko[0].y + 0.9], A2N = ['toyo', 'tsuyu', 'haruka_a2'];
const seeB = lookAll(BX + 0.8, BY - 1.4, folk([TX, TY0], [NX, NY], [BX, BY], [BX + 3.6, BY - 0.2], [BX - 2.1, BY + 0.2]), 'talk');
const haraStage = (more = []) => [sp(BX - 2.1, BY + 0.2, 'up'), no(BX + 2.2, BY + 0.3, 'up'), hk('', BX + 3.6, BY - 0.2, 'up'), ty('', TX, TY0, 'right'), tu('_sit', NX, NY + 0.1, 'left'), seeB, ...more];
const haraScene = () => [
  ...stage19(W.a2, BX, BY, 'up', haraStage(), A2N), ...shot19('hara', 6000), pic(), hush(700), ty('_yunomi', TX, TY0, 'right'), ...S(OB1, 'どうぞ。お茶です。'), prop('yu', 'yunomi', BX + 0.8, BY - 0.1, { lift: 0.4 }), sfx('c18c_cha'), hush(1500), sfx('c18c_cha'), hush(900), ...S(NO, 'うまい。'), ...S(OB1, '雨です。'), hush(1500), ...S(OB1, '四十年、同じ味です。'), hush(600), ...S(NM1, '今は、中降り。もうすぐ、本降り。\nそうしたら、夜……'), snd('zaa'), hush(1700), tu('_yoko', NX, NY - 0.1, 'left', { lift: 0.3 }), rustle, hush(2000), ...S(SP, '……早い！'), ...S(OB1, '本降りになると、ねむります。\n小降りになると、起きます。'), hush(500), ...S(OBT, 'わたしは、トヨ。この子は、ツユ。'), mv('toyo', NX - 1.1, NY + 0.2, 1.2), ['face', 'toyo', 'right'], cloth, hush(900), rustle, hush(1500), ...gone('yu'),
  // 4-4 やんだら
  hush(1500), hk('_harisasu', BX + 3.6, BY - 0.2, 'up'), hush(1300), ...S(TY, '上へ、行くんですね。'), hk('', BX + 3.6, BY - 0.2, 'left'), ...S(HN, '……なんで、分かるの。'), ...S(TY, '前に来た人も、そこを\n見ていましたから。'), hush(2000), ...S(HN, '穴を、開けたいの。根の、息の穴。', '……開けると、雨が、やむ。'), ty('_fukin', NX - 1.1, NY + 0.2, 'down'), cloth, hush(700), ty('', NX - 1.1, NY + 0.2, 'down'), hush(3600), ...S(TY, 'やんだら、あの子は、\nねむれません。'), hush(2500), ...S(TY, '生まれてから、一度も、\nやんだ事が、ないんです。'), hush(3000), ...S(TU, 'やんだ音、聞いてみたい。'), ['face', 'toyo', 'right'], ...S(TY, '……起きてたの。'), ...S(TU, '小降りだから。'), hush(2000), ...S(TY, 'やむと、音は、しませんよ。'), ...S(TU, 'しない音。'), hush(3000), ...S(TY, 'ねむれなくても？'), tu('_sit', NX, NY + 0.1, 'left'), ...S(TU, '起きてる。'), hush(5000), rustle, mv('toyo', NX - 1.1, NY + 0.7, 1), rustle, hush(900), cloth, hush(900), ty('_kasa', NX - 1.1, NY + 0.7, 'left'), mv('toyo', BX + 1.2, BY - 0.8, 1.2), ['face', 'toyo', 'down'], ...S(TY, '上は、よく降ります。'), ty('', BX + 1.2, BY - 0.8, 'down'), thing19('ks', P19.kasa, BX + 1.9, BY + 0.4), cloth, hush(900), ...S(TY, '骨の折れた所は、強く、\n開かないでください。'),
  ...mark(K.a3),
];
const [IX, IY] = [23.5, 38.4];
const hiScene = () => [ // 4-5 水路の 入口まで（切れた 時は ここから）
  ...stage19(W.a2, IX, IY, 'up', [...gone('ks', 'toyo'), ty('_yunomi', TX, TY0, 'right'), sp(IX - 2.2, IY - 0.3, 'right'), tu('', IX + 0.3, IY - 1.2, 'down'), no(IX - 2.3, IY + 1.2, 'right'), hk('', IX + 2.4, IY - 0.1, 'left'), lookAll(IX + 0.6, IY - 0.6, folk([IX + 0.3, IY - 1.2], [IX - 2.2, IY - 0.3], [IX, IY], [IX - 2.3, IY + 1.2], [IX + 2.4, IY - 0.1]), 'talk')], A2N), hush(900), ...S(TU, 'やんだら、何が見えるの。'), ...S(SP, '空！　あと、日。'), ...S(TU, '日って、何。'), ...S(SP, '丸くて、上にいる。'), tu('_ue', IX + 0.3, IY - 1.2, 'down'), hush(2300), ...S(SP, 'じっと見てると、怒られる。'), tu('', IX + 0.3, IY - 1.2, 'left'), ...S(TU, '……こわい人？'), hush(2000), ...S(SP, 'あったかい人。'), hush(900),
  fadeOut, ...mark(K.a4), ...leave19(['toyo', 'tsuyu', 'sp', 'no', 'hk'], A2N), saveNow, fadeIn, obj(),
];
const haraEvent = (x) => { const f = x.flag; return !f(K.a1) || f(K.a4) ? [] : [...(f(K.a3) ? [] : haraScene()), ...hiScene()]; };

// ───── 4-6 ながあめ ─────
const [GX, GY] = [A3.boss.x + 0.5, A3.boss.y + 0.2], [EX, EY] = [A3.bossStart.x - 1.6, A3.bossStart.y + 0.9], A3N = ['haruka_a3', 'ana_a'];
const naga = (v = '', o) => act('na', mon18b(C19A_BATTLE.nagaame, `${v}@132`, P19.kumo), GX, GY, 'down', { shadow: false, front: 1.6, lift: 0.4, ...o }), seeG = lookAll(GX + 1.2, GY + 2, [...folk([EX, EY], [EX - 1.7, EY], [EX + 1.7, EY]), [GX - 2.4, GY, 5], [GX + 2.4, GY]], 'talk'), WHOG = ['na', 'sp', 'no', 'hk', 'ks'];
const nagaCrew = () => [sp(EX - 1.7, EY, 'up'), no(EX + 1.7, EY, 'up'), hk('', EX + 3, EY + 0.2, 'up')];
const nagaComes = () => [
  ['bgm', null], ...stage19(W.a3, EX, EY, 'up', [...nagaCrew(), naga(), ['look', GX, GY]], A3N), hush(2300), snd('zaa'), hush(1500), seeG, ...S(NO, '……でかい、ぬれぞうきんだな。'), ...S(HN, '聞こえるよ。'), sfx('rumble'), ['shake'], ['move', 'na', [[GX, GY, 1]], { speed: 0.7, keepDir: true }], ...shot19('sora', 3600), pic(), creakKasa(), hush(1100), ...mark(K.a5),
];
function creakKasa() { return thing19('ks', P19.kasa, EX + 1.7, EY + 0.1, { lift: 1 }); }
const leaveG = [fadeOut, ...leave19(WHOG, A3N), ['bgm', 'resume'], ['teleport', W.a3, 36.5, 13.8, 'down'], fadeIn];
// ───── 4-7・4-8 ─────
const [QX, QY] = c(A3.ana, 0.5, 0.9), seeQ = lookAll(QX + 0.3, QY + 0.9, folk([QX, QY + 1.2], [QX - 2.2, QY + 1], [QX - 3.3, QY + 1.2], [QX + 1.6, QY + 2.4], [QX + 2.8, QY + 1.6]), 'talk'), WHOQ = ['an', 'nn', 'toyo', 'tsuyu', 'sp', 'no', 'hk'];
const nagaEnd = (x2) => [
  ['bgm', null], ...stage19(W.a3, EX, EY, 'up', [...nagaCrew(), naga('~tome', { lift: 1 }), seeG], A3N), hush(900), sfx('c18a_exhale'), ['move', 'na', [[GX, GY, 2.4]], { speed: 0.6, keepDir: true }], snd('pon'), ...gone('na'), hush(2400),
  fadeOut, ...gone('sp', 'no', 'hk', 'ks'), ['guestHide', true], ['teleport', W.a3, QX + 1.6, QY + 2.5, 'up'], thing19('an', P19.ana, QX, QY, { front: -1 }), thing19('nn', P19.nuno, QX, QY - 0.1), no(QX + 2.9, QY + 1.7, 'left'), sp(QX - 0.4, QY + 2.7, 'up'), hk('', QX - 0.2, QY + 1.8, 'up'), ty('', QX - 4.6, QY + 4, 'right'), tu('_sode', QX - 5.6, QY + 4.1, 'right'), seeQ, fadeIn, hush(700), mv('toyo', QX - 2.2, QY + 1.1, 1.4), mv('tsuyu', QX - 3.2, QY + 1.2, 2), ['face', 'toyo', 'right'], ['face', 'tsuyu', 'right'], hush(900), hk('_crouch', QX, QY + 1, 'up'), rustle, hush(2400), ...S(HN, '……ほどくよ。'), hush(1500), ['face', 'toyo', 'left'], hush(1300), tu('_ue', QX - 3.2, QY + 1.2, 'down'), hush(2300), ['face', 'toyo', 'right'], ...S(TY, 'お願いします。'), hush(700), ...HODOKU(x2),
  // 4-8 一段ずつ（字なし・曲なし。62秒）
  pic('cut_e_yamu'), hush(62000), fadeOut, ...mark(K.amai), pic(), ...gone(...WHOQ), saveNow,
];
// ───── 4-9 しない 音 → 4-10 日 → 4-11 島の 名 ─────
const [YX, YY] = [NX + 0.2, NY + 0.1], [OX, OY] = [A3.hi.x - 1.5, A3.hi.y + 1.2], [WX, WY] = [A1.arrive.x + 0.5, A1.arrive.y - 2];
const yoruScene = (x2) => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.a2, YX - 1.6, YY + 2.4, 'up'], NIGHT, ...hideN(A2N.map((k) => `c19a_${k}`)), prop('lp', 'akari', YX - 2.4, YY - 0.4), ty('_hari', YX - 3.6, YY + 0.3, 'right'), tu('_sit', YX - 0.3, YY, 'down'), hk('_sit', YX + 0.7, YY + 0.1, 'down'), sp(YX - 3.8, YY + 2.2, 'up'), no(YX + 2.6, YY + 1.8, 'left'), lookAll(YX - 1, YY + 0.4, folk([YX - 0.3, YY], [YX + 0.7, YY + 0.1], [YX - 3.6, YY + 0.3], [YX - 1.6, YY + 2.4]), 'talk'), fadeIn, hush(3000), ...S(HN, 'ねむくないの。'), ...S(TU, 'うん。'), hush(3000), ...S(TU, '何か、聞こえる。'), ...S(HN, '何が。'), tu('_shii', YX - 0.3, YY, 'down'), hush(1400), snd('neiki'), hush(2000), snd('neiki'), hush(1500), ...S(TU, 'おばあちゃんの、息。'), ty('_sit', YX - 3.6, YY + 0.3, 'right'), hush(3000), ...S(TY, '……うるさかったですか。'), tu('_sit', YX - 0.3, YY, 'left'), ...S(TU, 'ううん。'), hush(4000), ...S(TU, 'ずっと、してた？'), ...S(TY, 'ずっと、していましたよ。'), tu('_shii', YX - 0.3, YY, 'down'), ['face', 'hk', 'down'], snd('neiki'), hush(4000), snd('neiki'), hush(4000),
  // 4-10 日
  fadeOut, ...gone('lp', 'toyo', 'tsuyu', 'hk', 'sp', 'no'), ['guestHide', true], ['teleport', W.a3, OX - 1.6, OY + 1, 'up'], toTime('morning'), NOW, ...A3N.map((k) => ['hideNpc', `c19a_${k}`]), prop('mf', 'mofu', OX + 0.2, OY + 0.5), tu('_sit', OX, OY, 'up'), hk('_sit', OX + 0.9, OY + 0.05, 'up'), sp(OX - 1, OY + 0.05, 'up'), ty('_sit', OX + 2, OY + 0.05, 'up'), no(OX + 3.2, OY + 0.2, 'up'), lookAll(OX + 0.6, OY - 0.6, folk([OX, OY], [OX + 0.9, OY], [OX + 2, OY], [OX + 3.2, OY + 0.2], [OX - 1.6, OY + 1]), 'talk'), fadeIn, hush(1500), ...shot19('hi', 10000, { step: 'suji' }), pic('cut_e_hi', { step: 'hashi' }), hush(1800), ...S(TU, '……丸くない。'), ...S(SP, 'まだ、半分だから。'), pic('cut_e_hi', { step: 'zenbu' }), hush(6000), ['bgm', M.ame, { level: 0.8, dry: 1 }], hush(4000), ...S(TU, 'あったかい人。'), ...shot19('hi', 3600, { step: 'kao' }), pic(), tu('_ne', OX, OY, 'up'), hush(4000), hk('_sit', OX + 0.9, OY + 0.05, 'right'), hush(1200), ['face', 'no', 'right'], hush(3800), ...S(TY, '……困りました。'), ...S(HN, '何が。'), ...S(TY, 'わたしの方が、ねむれません。'), hush(6000),
  // 4-11 島の 名
  fadeOut, ...gone('mf', 'toyo', 'tsuyu', 'hk', 'sp', 'no'), ['guestHide', true], ['teleport', W.a1, WX, WY + 1, 'up'], ...A1N.map((k) => ['hideNpc', `c19a_${k}`]), tu('_nozoku', WX + 1.6, WY - 0.6, 'down'), ty('', WX - 1.7, WY - 0.7, 'right'), sp(WX + 0.3, WY - 0.5, 'right'), no(WX + 2.2, WY + 1.1, 'up'), hk('', WX + 3.7, WY + 0.5, 'left'), lookAll(WX + 0.6, WY - 0.2, folk([WX + 1.6, WY - 0.6], [WX - 1.7, WY - 0.7], [WX + 0.3, WY - 0.5], [WX + 2.2, WY + 1.1]), 'talk'), fadeIn, hush(1600), ...S(SP, 'この島、名前、なんていうの。'), ...S(TY, 'ありません。二人ですから。'), ...S(TU, 'あまやどり。'), ['face', 'tsuyu', 'left'], hush(1700), ...S(TY, '……もう、やみましたよ。'), ...S(TU, 'だから。'), rustle, ...shot19('chizu', 3600, { name: 'あまやどり', big: x2 ? 0 : 1 }), pic(), thing19('ks', P19.kasa, WX + 2.9, WY + 1.1), hush(500), ty('_furu', WX - 1.7, WY - 0.7, 'right'), ...S(TY, '持って行ってください。\n外は、降るんでしょう。'), ...S(NO, '……たまにな。'), ['move', 'ks', [[WX + 2.2, WY + 1.1, 0.5]], { speed: 1 }], ['face', 'no', 'left'], mv('sp', WX + 0.8, WY - 0.2, 1.6), tap, ['face', 'no', 'down'], hush(1200),
  fadeOut, ...mark(C.ame), ...leave19(['toyo', 'tsuyu', 'hk', 'sp', 'no', 'ks'], [...A1N, ...A2N, ...A3N]), ['bgm', 'resume'], saveNow, fadeIn, obj(),
];
const nagaEvent = (x) => {
  const f = x.flag, x2 = f(C.tane); if (f(C.ame) || !f(K.a4)) return []; if (f(K.amai)) return yoruScene(x2); if (f(C.ameBoss)) return [...nagaEnd(x2), ...yoruScene(x2)];
  return [...(f(K.a5) ? [['bgm', null], ...stage19(W.a3, EX, EY, 'up', [...nagaCrew(), naga('', { lift: 1 }), creakKasa(), seeG], A3N)] : nagaComes()), ask([...fight18b(C19A_BATTLE.nagaame), ['flag', C.ameBoss], ['sync'], saveNow, ...nagaEnd(x2), ...yoruScene(x2)], leaveG)];
};

const once = (need, k, scene) => (on) => Object.assign(on((x) => (x.flag(need) && !x.flag(k) ? scene(x) : [])), { late: scene });
export const ameScripts = (on) => ({
  c19a_ame_event: once(C.start, K.a1, ameScene)(on), c19a_ha_event: once(K.a1, K.a2, haScene)(on), c19a_hara_event: Object.assign(on(haraEvent), { late: () => [...haraScene(), ...hiScene()] }), c19a_hi_event: Object.assign(on(haraEvent), { late: hiScene }),
  c19a_naga_event: Object.assign(on(nagaEvent), { late: () => [...nagaEnd(false), ...yoruScene(false)] }), c19a_hashira_a: on(hashiraScene(W.a1, A1.hashira, K.pt, '四百六', K.pa)),
});
export const AME_STORY = ['c19a_ame_event', 'c19a_ha_event', 'c19a_hara_event', 'c19a_hi_event', 'c19a_naga_event'];
export const AME_TARGETS = { [OB.ame1]: [{ ...at(W.a1, { x: 22, y: 8 }), unless: K.a2 }, at(W.a2, { x: A2.arrive.x, y: A2.koshi.y - 2 })], [OB.ame2]: [at(W.a3, { x: A3.bossTrig.x + 2, y: A3.bossTrig.y })] };
export const AME_TALK = { [OB.ame1]: T4('さかさの段の、真ん中だ。', '下りると、上がれるんだと。', 'かわいた方が、道です。', '温かいお茶、飲みたい。'), [OB.ame2]: T4('水のない方が、道になる。', 'かさは、おれが持つ。', '板は、何度でも直せます。', '空、暗くなって来たね。') };
void call;
