// 第6部 第1章 第4幕の 台本 5（物語の 係）: 8 幹・9 古い息 ※ ネタバレ注意（docs/part6/serifu-c18d.txt）
//   8-1 八つ（K.eight。1階に 入ると）→ 8-2 葉の 船（K.ha1）→ 8-3 かべ（K.words）→ 8-4 ツギ（K.tsugi。話した 時）→ 8-5 落ちて いた 枝（K.twig）→ 9 息づまり（C.iki）
//   ★ だれが 息を 止めたかは、だれも 言わない。六十一の どれが だれの 字かも 書かない
import { TK } from '../maps/c18d-spots.js';
import { LEAVES18D } from '../maps/c18d-rows.js';
import { C18D_BATTLE, C18D_SHOP } from '../maps/c18d-flags.js';
import { TSUGI18 as TG } from '../maps/c18b-names.js';
import { SHOPS } from './shops.js';
import { C18D_OBJ as OB } from './c18d-objective.js';
import { mon18b, fight18b } from './story-c18b.js';
import { S, SP, NO, HN, TW, C, K, W, mark, hush, sfx, mv, gone, call, obj, sp, no, hk, tw, man, fu, act, prop, shot, pic, c, fadeOut, fadeIn, ask, hideN, T4, at, lookAll, folk, rustle, cloth, tap, play18 } from './story-c18d-kit.js';

const [T1, T2] = TK, N1 = ['c18d_towa_t1', 'c18d_haruka_t1'], N2 = ['c18d_towa_t2', 'c18d_haruka_t2'], FUN = { [W.t1]: 'c18d_fuura_4', [W.t2]: 'c18d_fuura_5' };
const iki = [sfx('c18d_iki'), hush(2700)], modoru = [sfx('c18d_iki_modoru'), hush(2400)];
const stage = (map, x, y, dir, more, hideL) => [fadeOut, ['guestHide', true], ['teleport', map, x, y, dir], ['hideNpc', FUN[map]], ...hideN(hideL), ...more, fadeIn];
const leave = (map, who, hideL, o) => [...gone(...who), ...hideN(hideL, true), ...(o ? [play18((p, w, s) => p.set(w, s, map, o[0], o[1], { dir: 'up' }))] : []), ['hideNpc', FUN[map], false], ['look']];

// ───── 8-1 八つ ─────
const [AX, AY] = [20.5, 40.3], HAND = [22.4, 38.7];
const eightScene = () => [
  ...stage(W.t1, AX, AY, 'up', [tw('_kabe', ...HAND, 'up'), sp(AX - 1.9, AY + 0.2, 'up'), no(AX - 0.9, AY + 1.3, 'up'), hk('', AX + 3.8, AY + 0.4, 'up'), ['look', AX, AY - 2]], N1), hush(1500), ['look', AX - 0.6, 31], ...iki, hush(500), ...modoru, lookAll(AX, AY - 1.2, folk(HAND, [AX - 1.9, AY + 0.2], [AX - 0.9, AY + 1.3], [AX + 3.8, AY + 0.4]), 'talk'), hush(500),
  ...S(TW, '昔は、八つ数えると、上から、\n外へ出て行きました。'), ...iki, hush(900), ...modoru, ...S(TW, '八つ目が、ありません。'), hush(700), ...S(NO, '……息を、止めてるのか。'), ...S(TW, '止められて、いるんです。'), ['face', 'hk', 'left'], hush(3000),
  fadeOut, ...mark(K.eight), ...leave(W.t1, ['towa', 'sp', 'no', 'hk'], N1), fadeIn, obj(),
];

// ───── 8-2 葉の 船 ─────  下の 足場（y 30〜33）→ 上の 足場（y 21〜25）
const L = LEAVES18D[0][1], [LX, LY] = [L.x + 1, L.y + 1.7], UP = [L.to.x + 0.5, L.to.y + 0.3], leaf = (x, y) => prop('ha', 'hafune', x, y);
const leafRide = (more = []) => [['move', 'ha', [[LX, LY - 3], [LX, UP[1] + 0.7]], { speed: 2.2, nowait: true }], ...more];
const leafScene = () => [
  ...stage(W.t1, LX + 4, LY - 0.4, 'left', [leaf(LX, LY), sp(LX + 4.8, LY - 1.8, 'left'), no(LX + 5.1, LY + 0.5, 'left'), hk('', LX + 3.1, LY - 1.6, 'left'), lookAll(LX + 2.6, LY - 1, folk([LX, LY], [LX + 4.8, LY - 1.8], [LX + 3.1, LY - 1.6]), 'talk')], N1), hush(900), ...[0, 1, 2, 3, 4].flatMap((i) => [['move', 'ha', [[LX + (i % 2 ? 0.1 : -0.1), LY]], { speed: 2, keepDir: true }], hush(160)]), sfx('c18d_iki'), hush(500), ...leafRide(), ['look', LX + 1, LY - 5], hush(2600), ...gone('ha'), leaf(LX, LY), ...modoru.slice(0, 1),
  lookAll(LX + 2.6, LY - 1, folk([LX, LY], [LX + 4.8, LY - 1.8], [LX + 3.1, LY - 1.6]), 'talk'), hush(700), ...S(SP, '乗れるよ、あれ！'), ...S(HN, '待って。わたしが先。'), hush(1100), ['face', 'hk', 'right'], ...S(HN, '……危ないから。'), mv('hk', LX, LY - 0.2, 2.4), ['face', 'hk', 'up'], hush(1500), sfx('c18d_iki'), hush(500), ...leafRide([['move', 'hk', [[LX, LY - 3.2], [LX, UP[1] + 2.2]], { speed: 2.2, nowait: true }]]), ['look', LX, LY - 6], hush(2300), hk('_uku', LX, UP[1] + 2.2, 'up', { lift: 0.4 }), cloth, ['move', 'hk', [[LX, UP[1] + 0.6, 1.1]], { speed: 0.6, keepDir: true, nowait: true }], hush(3000),
  // 上の 足場
  fadeOut, ...gone('ha', 'hk', 'sp', 'no'), ['guestHide', true], ['teleport', W.t1, UP[0] + 0.9, UP[1] + 1.4, 'up'], hk('_uku', UP[0] - 0.2, UP[1] - 0.6, 'up'), no(UP[0] - 1, UP[1] + 1.6, 'up'), sp(UP[0] + 2.6, UP[1] + 0.9, 'up'), lookAll(UP[0] + 0.4, UP[1], folk([UP[0] - 0.2, UP[1] - 0.6], [UP[0] - 1, UP[1] + 1.6], [UP[0] + 2.6, UP[1] + 0.9]), 'talk'), fadeIn, hush(3000), ...S(NO, 'どうした。危なかったか。'), hush(1500), ...S(HN, '…………なんでもない。'), hk('', UP[0] - 0.2, UP[1] - 0.6, 'down'), hush(600), ...S(HN, 'もう一回、確かめる。'),
  fadeOut, ...mark(K.ha1), ...leave(W.t1, ['hk', 'sp', 'no'], N1), fadeIn,
];

// ───── 8-3 かべ ─────
const [CX, CY] = [T1.wall.x + 3.4, T1.wall.y + 1.3], WX = T1.wall.x + 0.5, WY = T1.wall.y - 0.4, SOOT = [23.5, WY + 0.6], TWW = c(T1.towa2);
const wordsScene = () => [
  ...stage(W.t1, CX, CY, 'up', [hk('', WX - 1.6, WY + 0.9, 'up'), sp(WX + 0.4, WY + 1.3, 'up'), no(CX + 1.7, CY + 0.3, 'up'), tw('', TWW[0], TWW[1], 'up'), ['look', CX - 1, CY - 1]], N1), hush(1400), ...shot('kabe', 5000), hush(800), pic(), mv('sp', SOOT[0] - 0.9, SOOT[1], 2), ['face', 'sp', 'up'], ['look', SOOT[0] - 0.6, SOOT[1] - 0.6], hush(2300), lookAll(CX + 1, CY - 0.8, folk([SOOT[0] - 0.9, SOOT[1]], [CX + 1.7, CY + 0.3], TWW, [CX, CY]), 'talk'), ...S(SP, '……字、書けない人だ。'), hush(900), ...S(NO, 'ここから、出て行ったのか。'), hush(700), ...S(TW, 'ここへ来るのは、閉じた日以来です。'),
  ['look', WX, WY + 1], mv('hk', WX - 0.7, WY + 0.5, 1), ['face', 'hk', 'up'], rustle, hush(1300), mv('hk', WX + 0.3, WY + 0.5, 0.8), ['face', 'hk', 'up'], rustle, hush(1300), mv('hk', WX + 1.3, WY + 0.5, 0.8), ['face', 'hk', 'up'], rustle, hush(1500), lookAll(CX, CY - 0.8, folk([WX + 1.3, WY + 0.5], TWW, [CX, CY]), 'talk'), ...S(HN, '……返事、だれも書いてない。'), hush(4000), ...S(TW, '…………ええ。'), hush(900),
  fadeOut, ...mark(K.words), ...leave(W.t1, ['hk', 'sp', 'no', 'towa'], N1, [19.5, 5.6]), fadeIn,
];

// ───── 8-4 ツギの 店 ─────
const [GX, GY] = c(T2.tsugi), TGN = TG, shop = (o) => call(() => (SHOPS[C18D_SHOP] ? [['shop', C18D_SHOP, ...(o ? [o] : [])]] : [])), mame = (i) => prop(`mm${i}`, 'mame', GX - 0.5 + i * 0.5, GY + 1.2, { lift: 0.7 });
const tsugiScene = () => [
  ...stage(W.t2, GX - 1.3, GY + 2.4, 'up', [man('tsugi', GX, GY, 'down'), no(GX + 1.4, GY + 2.3, 'up'), sp(GX - 3.2, GY + 1.6, 'up'), lookAll(GX + 0.4, GY + 1.6, folk([GX, GY], [GX + 1.4, GY + 2.3], [GX - 1.3, GY + 2.4], [GX + 2.6, GY + 2]), 'talk')], [...N2, 'c18d_tsugi_n']), hush(1100), ...S(TGN, 'いらっしゃい。', '今日は、大きい声でも、いいです。\n下まで、届かないので。'), ...S(NO, '……どうして、いる。'), ...S(TGN, 'おかみが来るなら、ぼくも来ます。'), tap, hush(500), tap, tw('', GX + 5.4, GY + 3.6, 'left'), mv('tsugi', GX, GY - 0.25, 2, { keepDir: true }), mv('towa', GX + 3, GY + 2.2, 1.1), hush(500), ...S(TGN, '……商売です。'),
  mv('no', GX + 2.7, GY + 2.8, 2), ['face', 'no', 'up'], mv('towa', GX + 1.2, GY + 2, 1), ['face', 'towa', 'up'], cloth, hush(2000), ...S(TW, 'いい所を、残しましたね。'), ...S(TGN, '……すみません。捨てるのが、'), ...S(TW, 'おいくらですか。'), hush(900), ...[0, 1, 2].flatMap((i) => [mame(i), tap, hush(420)]), hush(700), cloth, hush(900), mv('towa', GX + 4, GY + 1.4, 1), ['move', 'towa', [[GX + 9, GY + 0.6]], { speed: 1, nowait: true }], hush(3600), ['face', 'tsugi', 'down'], ...S(TGN, '……これは、売りません。'),
  fadeOut, ...mark(K.tsugi), ...leave(W.t2, ['tsugi', 'towa', 'sp', 'no', 'mm0', 'mm1', 'mm2'], [...N2, 'c18d_tsugi_n']), ['call', (run) => { run.world.markDirty?.(); run.world.saveNow?.({ urgent: true }); }], fadeIn, // 店は、次に 話した 時に（家族 みんなの 場面の 中で 開くと、リーダーが 買い物を 終えるまで ほかの 人が 動けない）
];

// ───── 8-5 落ちて いた 枝 ─────
const [BX, BY] = c(T2.twig, 0.5, 0.84), CLAW = [T2.claws.x + 1.5, T2.claws.y + 1.4], [FX, FY] = [BX - 3.2, BY + 0.2];
const twigScene = () => [
  ...stage(W.t2, FX, FY, 'up', [sp(FX + 1.6, FY + 0.6, 'right'), no(FX - 2.3, FY + 1.2, 'right'), hk('', FX - 2.9, FY - 0.3, 'right'), tw('', CLAW[0] + 1.6, CLAW[1] + 0.3, 'up'), fu('_nobori', BX + 2.4, BY + 1.3, 'up'), ['look', CLAW[0], CLAW[1] - 1.6]], N2), hush(2300), ['look', CLAW[0], CLAW[1]], mv('towa', CLAW[0] + 0.4, CLAW[1], 0.9), tw('_kabe', CLAW[0] + 0.4, CLAW[1], 'up'), rustle, hush(3000),
  lookAll(BX, BY, folk([BX, BY], [FX, FY], [FX + 1.6, FY + 0.6], [CLAW[0] + 0.4, CLAW[1]], [BX + 2.4, BY + 1.3]), 'talk'), fu('_furi', BX + 2.4, BY + 1.3, 'left'), hush(2300), fu('_aruku', BX + 2.4, BY + 1.3, 'left'), ['move', 'fu', [[BX + 1.3, BY + 0.5]], { speed: 1.2 }], hush(900), rustle, ['flag', K.twig], fu('_kuwae', BX + 1.3, BY + 0.5, 'left'), hush(2100), fu('_kuwaru', BX + 1.3, BY + 0.5, 'left'), ['move', 'fu', [[FX + 0.4, FY - 1.5], [14.8, 14.4], [14.8, 11]], { speed: 2, nowait: true }], hush(1500), ...S(SP, '……それ、'), hush(900), ['face', 'sp', 'left'], hush(1700), ['face', 'no', 'right'], hush(2200), sfx('c18d_ho'), ['look', FX, FY - 5], hush(3200),
  fadeOut, ['sync'], ...leave(W.t2, ['sp', 'no', 'hk', 'towa', 'fu'], N2, [14.8, 11]), fadeIn, obj(),
];

// ───── 9 古い 息 ─────
const [KX, KY] = [T2.boss.x + 0.5, T2.boss.y + 1], [IX, IY] = [KX, T2.bossStart.y + 1.2], SPI = [IX - 1.8, IY], NOI = [IX + 1.8, IY + 0.1], HKI = [IX - 3.3, IY + 0.3], TWI = [IX + 3.4, IY + 0.4], TARU = [31.5, 4.4];
const bo = (v = '', o) => act('bo', mon18b(C18D_BATTLE.ikizumari, `${v}@132`, 'c18x_kuroi'), KX, KY, 'down', { shadow: false, front: 1.6, ...o }), boLook = lookAll(KX, KY + 1.6, [...folk(SPI, NOI, HKI, TWI, [IX, IY]), [KX - 2, KY, 6.4], [KX + 2, KY]], 'talk'), WHOI = ['bo', 'sp', 'no', 'hk', 'towa', 'fu'];
const ikiStage = (more) => stage(W.t2, IX, IY, 'up', [sp(...SPI, 'up'), no(...NOI, 'up'), hk('', ...HKI, 'up'), tw('', ...TWI, 'up'), fu('_kuwae', 27, 6.6, 'left'), ...more, boLook], N2);
const ikiComes = () => [
  ['bgm', null], ...ikiStage([]), hush(900), ...shot('ho', 6500), pic(), hush(700), sfx('c18d_ho'), bo('~tome'), hush(1500), bo(''), sfx('c18a_inhale'), hush(2300), bo('~tome'), hush(1700), ...S(HN, '……苦しそう。'), ...S(TW, 'ええ。'), mv('towa', IX + 2.9, IY - 1.2, 0.9), ['face', 'towa', 'up'], mv('no', IX + 1.9, IY - 1.2, 2.2), ['face', 'no', 'right'], hush(500), ...S(NO, 'あんたは、針だ。'), hush(1000), mv('towa', ...TWI, 0.9), ['face', 'towa', 'up'], mv('no', ...NOI, 1.6), ['face', 'no', 'up'], ...S(TW, '一度に、出さないでください。', '一人ずつ。少しずつ。'), ...mark(K.try2),
];
const ikiEnd = () => [
  ['bgm', null], ...ikiStage([bo('~hodoke')]), sfx('c18a_exhale'), hush(3400), ...gone('bo'), rustle, ['look', KX, KY - 1], hush(1700), sfx('c18d_ho'), hush(1900), sfx('c18d_iki_modoru'), hush(1500), boLook, ...S(HN, '……消えて、ない。'), hush(700), ...S(NO, '行く所が、ないんだ。'), hush(1100), fu('_kuwaru', 27, 6.6, 'right'), ['look', TARU[0] - 2, TARU[1] + 1.6], ['move', 'fu', [[29.6, 6], [TARU[0], TARU[1]]], { speed: 1.8 }], cloth, ...gone('fu'), hush(2200),
  fadeOut, ...mark(C.iki), ...gone('sp', 'no', 'hk', 'towa'), ...hideN(N2, true), ['hideNpc', FUN[W.t2], false], ['look'], ['bgm', 'resume'], ['teleport', W.t2, T2.back.x + 0.5, T2.back.y + 1, 'up'], ['call', (run) => { run.world.markDirty?.(); run.world.saveNow?.({ urgent: true }); }], fadeIn, obj(),
];
const leaveIki = [fadeOut, ...gone(...WHOI), ...hideN(N2, true), ['hideNpc', FUN[W.t2], false], ['look'], ['bgm', 'resume'], ['teleport', W.t2, 14.5, 14.6, 'down'], fadeIn];
const ikiEvent = (x) => { const f = x.flag; return !f(C.nest) || f(C.iki) ? [] : f(K.won2) ? ikiEnd() : [...(f(K.try2) ? [['bgm', null], ...ikiStage([bo('~tome')])] : ikiComes()), ask([...fight18b(C18D_BATTLE.ikizumari), ['flag', K.won2], ['sync'], ...ikiEnd()], leaveIki)]; };

const once = (need, k, scene) => (on) => Object.assign(on((x) => (x.flag(need) && !x.flag(k) ? scene() : [])), { late: scene });
export const trunkScripts18d = (on) => ({
  c18d_miki_event: once(C.nest, K.eight, eightScene)(on), c18d_leaf_event: once(K.eight, K.ha1, leafScene)(on), c18d_words_event: once(K.eight, K.words, wordsScene)(on), c18d_twig_event: once(C.nest, K.twig, twigScene)(on),
  c18d_iki_event: Object.assign(on(ikiEvent), { late: () => [...ikiComes(), ...ikiEnd()] }),
});
export { tsugiScene, shop as shop18d };
export const TRUNK18D_STORY = ['c18d_miki_event', 'c18d_leaf_event', 'c18d_words_event', 'c18d_twig_event', 'c18d_iki_event'];
export const TRUNK18D_TARGETS = { [OB.nest]: [{ ...at(W.t2, T2.twig), unless: K.twig }, at(W.t2, { x: 14, y: T2.bossTrig.y })], [OB.iki]: [at(W.t2, { x: 14, y: T2.bossTrig.y })] };
export const TRUNK18D_TALK = { [OB.nest]: T4('木の中に、入れる。', '行くぞ。置いてかれる。', 'あの木の、上の方でした。', '……上から、だったよね。'), [OB.iki]: T4('葉がふるえたら、風が来る。', 'ハルカ、また乗ってるぞ。', '止まっている間は、はしごを。', 'フウラ、枝くわえてた。') };
