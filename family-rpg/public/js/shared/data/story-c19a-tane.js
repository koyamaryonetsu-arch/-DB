// 第6部 第2章 第1幕の 台本 2（物語の 係）: 3 種の 島・5-1 きざみの 柱 ※ ネタバレ注意（docs/part6/serifu-c19a.txt）
//   3-1 浜（K.t1）→ 3-2 一つめの 土（K.t2）・ふうせん草（K.t3）→ 3-3 花壇（K.t4）→ 3-4 今日の 分（K.t5）→ 3-5 ねこそぎ（C.taneBoss は 戦いの 直後）→ 3-6〜3-8（K.tmai）→ 3-9・3-10（C.tane）
//   ★ 3-8 は 字なし・曲だけ。長い 絵の 秒は 絵の 係の cut_e_mau（58秒）と そろえる。けずらない
//   ★ 最後の 花が さがして いた 花か どうかは、だれも 言わない
import { C19A_BATTLE } from '../maps/c19a-flags.js';
import { PLAY19 } from '../maps/c19a-rows.js';
import { P19 } from '../maps/c19a-looks.js';
import { C19A_OBJ as OB } from './c19a-objective.js';
import { mon18b, fight18b } from './story-c18b.js';
import { offFamily, onFamily, S, N, SP, NO, HN, C, K, W, M, P, mark, hush, sfx, act, mv, gone, call, obj, sp, no, hk, pic, c, fadeOut, fadeIn, ask, free, T4, at, lookAll, folk, light, rustle, tap, cloth, saveNow, prop, shot19, snd, thing19, stage19, leave19, play19, second, hb, KS, HB, HK1, toTime, NOW } from './story-c19a-kit.js';

const [T1, T2, T3] = [P[W.t1], P[W.t2], P[W.t3]], soil = (map, id) => PLAY19[map].soils.find((s) => s.id === id), wind = (l = 1) => ['bgm', M.tane, { level: l }];

// ───── 3-1 それ、ふまないで ─────
const [IX, IY] = c(T1.ishi, 0.5, 0.7), [HX, HY] = c(T1.hakobe), HAMA = ['haruka_t1', 'okumi', 'okumi_n'];
const seeH = lookAll(IX + 1.6, IY + 0.2, folk([IX, IY], [HX, HY], [IX + 1.8, IY + 1.5]), 'talk');
const hamaScene = () => [
  ...stage19(W.t1, IX + 1.8, IY + 1.6, 'up', [hb('_kusa', HX, HY, 'right'), sp(IX - 0.4, IY + 1.8, 'up'), no(IX + 4.2, IY + 1.3, 'up'), hk('', IX + 5.4, IY + 1.9, 'up'), seeH], HAMA), hush(2200), ...S(SP, 'これ、うちの方の実だ。\nこっちは、砂漠の。'), mv('sp', IX - 1.4, IY + 1.2, 1.2), hush(300), ...S(KS, 'それ、ふまないで。'), ['face', 'no', 'down'], hush(700), ...S(NO, 'すまん。……どれだ。'), ...S(KS, 'それ。'), mv('no', IX + 3.8, IY + 1, 1), tap, hush(600), ...S(KS, 'そこも。'), mv('no', IX + 3, IY + 0.7, 1), tap, hush(900), ...S(KS, '……そこも。'), act('no', 'nocto', IX + 3, IY + 0.7, 'up', { lift: 0.12 }), hush(3000), ...S(NO, 'どこなら、いい。'), ...S(KS, '石の上。'), ['look', IX, IY], hush(1300),
  // みんなで 石の 上
  ...offFamily(IX, IY, 4), call((run) => run.everyone.slice(0, 6).flatMap(() => [snd('fumu'), hush(260)])), sp(IX - 0.35, IY + 0.05, 'up', { lift: 0.35 }), snd('fumu'), hush(420), no(IX + 0.1, IY - 0.1, 'up', { lift: 0.35 }), snd('fumu'), hush(420), hk('', IX + 0.5, IY + 0.05, 'up', { lift: 0.35 }), snd('fumu'), hush(2000), lookAll(IX + 1.4, IY - 0.4, folk([IX, IY], [HX, HY]), 'talk'), ...S(SP, 'せまいね。'), ...S(KS, '帰るなら、舟は、そっち。'), hush(500), ['move', 'hakobe', [[HX - 0.6, HY - 2.4], [HX - 1, HY - 4.6]], { speed: 0.8, keepDir: true, nowait: true }], rustle, hush(1100), rustle, hush(1100), rustle, hush(1600),
  fadeOut, ...mark(K.t1), ...onFamily, ...leave19(['hakobe', 'sp', 'no', 'hk'], HAMA), fadeIn, obj(),
];

// ───── 3-2 一つだけの 種・ふうせん草 ─────  場面の 中で 1本 植えて、渡って 見せる（種は 向こうに 植わった まま 残る）
const s1 = soil(W.t1, 't1a'), [SX, SY] = [s1.a[0] + 0.5, s1.a[1] + 0.8], hide1 = ['haruka_t1'];
const tsuchiScene = () => [
  ...stage19(W.t1, SX - 1.8, SY + 1.2, 'up', [play19((p, w, s) => p.set(w, s, W.t1, { seeds: { bag: '', at: { t1h: '', t1f: '' } } })), sp(SX - 3.8, SY + 1.5, 'up'), no(SX + 1.9, SY + 1.5, 'up'), hk('', SX + 3.2, SY + 1, 'up'), lookAll(SX + 0.6, SY - 0.6, folk([SX, SY + 1], [SX + 3.2, SY + 1], [SX - 3.8, SY + 1.5]), 'talk')], hide1), hush(1500), thing19('fk', P19.bag('h'), SX + 1, SY + 0.4), ...shot19('chigau', 2600, { bag: 1 }), pic(), ...S(HN, '……ちがう、だって。何が。'), ...gone('fk'), rustle, hush(700), mv('no', SX, SY + 0.6, 1.6), ['face', 'no', 'up'], rustle, hush(1000), ['look', SX, SY - 3.2], play19((p, w, s) => p.set(w, s, W.t1, { seeds: { bag: '', at: { t1h: 't1a', t1f: '' } }, ends: { t1h: 'a' } })), snd('nobiru'), hush(3000), lookAll(SX + 0.6, SY - 0.6, folk([SX, SY + 0.6], [SX + 3.2, SY + 1], [SX - 3.8, SY + 1.5]), 'talk'), ...S(SP, 'はやい！'), mv('hk', SX + 1.4, SY + 0.6, 2.4), ...S(HN, '待って。わたしが、'), ...S(NO, '今度は、おれが先だ。'), ['look', SX, SY - 3.4], ['move', 'no', [[SX + 0.4, SY - 1.4], [SX + 0.4, SY - 6.4]], { speed: 1.6 }], hush(500), ['face', 'no', 'down'], hush(1300), ...N('抜けば、種にもどる。\n持てる種は、一つ。'),
  fadeOut, ...mark(K.t2), ...leave19(['no', 'sp', 'hk', 'fk'], hide1), fadeIn,
];
const s2 = soil(W.t1, 't1b'), [FX, FY] = [s2.a[0] + 0.5, s2.a[1] + 0.7];
const fuusenScene = () => [
  ...stage19(W.t1, FX + 1.6, FY + 1.6, 'up', [act('fg', P19.grow('f'), FX, FY, 'down', { shadow: false }), sp(FX - 1.7, FY + 1.5, 'up'), no(FX - 0.4, FY + 1.6, 'up'), hk('', FX + 3.8, FY + 1.2, 'left'), lookAll(FX + 0.5, FY - 0.6, folk([FX, FY], [FX + 3.8, FY + 1.2], [FX - 1.7, FY + 1.5]), 'talk')], hide1), hush(1500), mv('no', FX, FY + 0.9, 1), hush(700), cloth, ['move', 'no', [[FX, FY + 0.1, 0.4]], { speed: 2 }], snd('pon'), ['move', 'no', [[FX, FY - 2.6, 5]], { speed: 9, keepDir: true }], ...gone('no'), ['guestHide', true], hush(1700), ['look', FX, FY - 7], no(FX, FY - 6, 'down', { lift: 5 }), ['move', 'no', [[FX, FY - 6.4, 0]], { speed: 2.6, keepDir: true }], tap, hush(2000), lookAll(FX + 0.5, FY - 0.6, folk([FX, FY], [FX - 1.7, FY + 1.5], [FX + 1.6, FY + 1.6]), 'talk'), hush(500), ...S(SP, 'ノクト、飛んだ。'), fadeOut, ...offFamily(FX, FY, 5), ...gone('sp', 'hk'), ['guestHide', true], ['look', FX, FY - 6.8], fadeIn, hush(1200), ...S(NO, '……忘れろ。'),
  fadeOut, ...mark(K.t3), ...onFamily, ...leave19(['fg', 'sp', 'no', 'hk'], hide1), fadeIn,
];

// ───── 3-3 ちがう → 3-4 今日の 分 ─────
const [QX, QY] = [T2.hakobe.x + 0.5, T2.hakobe.y + 0.84], [ZX, ZY] = [23.5, 41.4], T2N = ['kusa', 'hakobe', 'haruka_t2', 'ippon'];
const kadanScene = () => [
  wind(0.35), ...stage19(W.t2, ZX, ZY, 'up', [sp(ZX - 2.2, ZY + 0.2, 'up'), no(ZX + 2.2, ZY + 0.3, 'up'), hk('', ZX + 3.6, ZY, 'up'), hb('_kusa', QX, QY, 'left'), ['look', ZX, ZY - 3]], T2N), hush(900), ...shot19('kadan', 6000), pic(), lookAll(ZX, ZY - 1.4, folk([ZX, ZY], [ZX - 2.2, ZY + 0.2], [ZX + 2.2, ZY + 0.3]), 'talk'), ...S(SP, 'すごい。……なんて書いてあるの。'), mv('sp', ZX - 2, ZY - 1.2, 2), ['face', 'sp', 'left'], ...shot19('chigau', 2200), pic(), ...S(SP, '『ちがう』。'), mv('sp', ZX - 2, ZY - 3, 2), ['face', 'sp', 'left'], hush(400), ...S(SP, '『ちがう』。……『ちがう』。'), lookAll(ZX, ZY - 2.4, folk([ZX + 1.8, ZY - 4.2], [ZX + 2.2, ZY + 0.3], [ZX, ZY]), 'talk'), mv('sp', ZX + 1.8, ZY - 4.2, 4), ['face', 'sp', 'right'], ...S(SP, 'これも、『ちがう』！'), ...S(NO, '字は、丁寧だな。'),
  fadeOut, ...gone('sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.t2, QX + 1.4, QY + 1.7, 'left'], sp(QX + 3.6, QY + 1.6, 'left'), no(QX + 1.7, QY + 0.1, 'left'), hk('', QX + 3.4, QY - 0.2, 'left'), thing19('ok', P19.oke, QX - 1, QY + 0.5), lookAll(QX + 1, QY - 0.2, folk([QX, QY], [QX + 3.4, QY - 0.2], [QX + 1.4, QY + 1.7]), 'talk'), fadeIn, hush(1200), ...S(KS, '順番だから、さわらないで。'), ...S(HN, '何を、探してんの。'), ...S(KS, '花。'), ...S(HN, 'どんな。'), hb('_yubi', QX, QY, 'right'), hush(5000), ...S(KS, '……見れば、分かる。'), hush(2000), hb('_kusa', QX, QY, 'left'), rustle, hush(1000), ...S(KS, '分かる、はず。'), ['face', 'hk', 'down'], hush(1700), ...shot19('chigau', 3000, { old: 1 }), pic(), ...S(NO, '名前は。……花じゃない。あんたの。'), ...S(KS, 'ハコベ。'), ...S(NO, '上は。'), ...S(HB, '使わない。'),
  ...mark(K.t4),
];
const weed = (k, a, b, tail = []) => [...shot19(`kusa_${k}`, 900), ['choiceFree', '', ['抜く', '残す'], [[rustle, pic(), ...S(HB, a), ...tail], [pic(), ...S(HB, b), ...tail]], { def: 1, ms: 20000 }]];
const kyouStage = () => [wind(0.35), ...stage19(W.t2, QX + 1.4, QY + 1.7, 'left', [hb('_kusa', QX, QY, 'left'), sp(QX + 3.6, QY + 1.6, 'left'), no(QX + 1.7, QY + 0.1, 'left'), hk('', QX + 3.4, QY - 0.2, 'left'), thing19('ok', P19.oke, QX - 1, QY + 0.5), lookAll(QX + 1, QY - 0.2, folk([QX, QY], [QX + 3.4, QY - 0.2], [QX + 1.4, QY + 1.7]), 'talk')], T2N), hush(700)];
const kyouScene = () => [
  ...S(HN, 'この先に、穴があるの。根の。', '開けると、息が通る。'), hush(1900), ...S(HN, '……種は、出て行くと思う。'), ...S(HB, 'どれくらい。'), ...S(HN, 'たぶん。……全部。'), ['face', 'hakobe', 'left'], rustle, hush(1500), rustle, hush(2300), ...S(HB, '今日の分が、まだ。'), mv('no', QX + 1.1, QY + 0.3, 1), ['face', 'no', 'left'], cloth, hush(700), mv('sp', QX + 2.6, QY + 0.7, 1.4), ['face', 'sp', 'left'], hush(700), ['look', QX + 0.6, QY + 0.2],
  ...weed('ne', 'それは、いい。', 'それは、抜いて。'), ...weed('hana', '……植え直すから、いい。', 'そう。'), ...weed('ha', '待って。', 'それは。', S(HB, '……まだ、葉だけ。')), ...shot19('ippon', 2200), pic(),
  fadeOut, ...light('dusk'), hb('', QX, QY, 'right'), no(QX + 1.7, QY + 0.1, 'left'), sp(QX + 3.6, QY + 1.6, 'left'), lookAll(QX + 1, QY - 0.2, folk([QX, QY], [QX + 3.4, QY - 0.2], [QX + 1.4, QY + 1.7]), 'talk'), fadeIn, hush(1500), rustle, ...S(NO, '……毎日か、これ。'), ...S(HB, '雨の日は、休む。'), ...S(NO, '降るのか。'), ...S(HB, '降らない。'), hb('_fuku', QX, QY, 'right'), cloth, hush(900), cloth, hush(900), hb('_yubi', QX, QY, 'up'), ...S(HB, '穴は、あっち。'), hush(1500), ...S(HB, '根が、太ってる。気を付けて。'),
  fadeOut, ...mark(K.t5), ...leave19(['hakobe', 'sp', 'no', 'hk', 'ok'], T2N), NOW, ['bgm', 'resume'], fadeIn, obj(),
];
const kadanEvent = (x) => { const f = x.flag; return !f(K.t1) || f(K.t5) ? [] : f(K.t4) ? [...kyouStage(), ...kyouScene()] : [...kadanScene(), ...kyouScene()]; };

// ───── 3-5 ねこそぎ ─────
const [NX, NY] = [T3.boss.x + 0.5, T3.boss.y + 1], [EX, EY] = [NX, T3.bossStart.y + 1.2], T3N = ['haruka_t3', 'ana_t', 'ana', 'kabu'];
const neko = (v = '', o) => act('ne', mon18b(C19A_BATTLE.nekosogi, `${v}@132`, P19.kabu), NX, NY, 'down', { shadow: false, front: 1.6, ...o }), seeN = lookAll(NX, NY + 1.8, [...folk([EX, EY], [EX - 1.8, EY], [EX + 1.8, EY + 0.1], [EX + 3.2, EY - 0.1]), [NX - 2, NY, 5.4], [NX + 2, NY]], 'talk');
const nekoCrew = () => [sp(EX - 1.8, EY, 'up'), no(EX + 1.8, EY + 0.1, 'up'), hk('', EX + 3.2, EY - 0.1, 'up')], WHON = ['ne', 'sp', 'no', 'hk', 'me0', 'me1', 'me2'];
const nekoComes = () => [
  ['bgm', null], ...stage19(W.t3, EX, EY, 'up', [...nekoCrew(), ['look', NX, NY - 1]], T3N), hush(2300), sfx('rumble'), ['shake'], hush(1200), neko('', { lift: -1.2 }), rustle, ['move', 'ne', [[NX, NY, 0]], { speed: 0.5, keepDir: true }], sfx('rumble'), hush(1500), seeN, hush(1300), ...S(NO, '……四十年、抜かなかったのか、これ。'), ...S(HN, '抜けなかったんでしょ。'), rustle, ...[0, 1, 2].flatMap((i) => [thing19(`me${i}`, P19.ha, NX - 1.8 + i * 1.8, NY + 1.3), tap, hush(620)]), hush(700), ...S(SP, '育ててる。'), ...mark(K.t6),
];
const leaveN = [fadeOut, ...leave19(WHON, T3N), ['bgm', 'resume'], ['teleport', W.t3, NX, T3.bossTrig.y + 2.6, 'down'], fadeIn];
// ───── 3-6〜3-8 ─────  雨の 島の 4-7 と 同じ 手の 段（二つ目の 島では 文が かわる）
export const HODOKU = (x2) => (x2 ? [
  ...shot19('hodoku', 7200, { step: 'second' }), sfx('c18d_putsu'), hush(1100),
] : [
  ...shot19('hodoku', 3400, { step: 'miss1' }), hush(900), ...S(HN, '今のは、練習。'), ...shot19('hodoku', 3800, { step: 'miss2' }), hush(1500), ...S(HN, '……今のも。'), tap, hush(500), ...S(HN, '貸さないで。手。'), hush(700), ...shot19('hodoku', 8400, { step: 'third' }), sfx('c18d_putsu'), hush(1100),
]).concat([0, 1, 2, 3, 4].flatMap(() => [sfx('c18d_putsu'), hush(1000)]), [hush(2600), sfx('c18d_putsu'), hush(1100), pic()]);
const [AX, AY] = c(T3.ana, 0.5, 0.9), nekoAna = () => [thing19('an', P19.ana, AX, AY, { front: -1 }), thing19('nn', P19.nuno, AX, AY - 0.1)], seeA = lookAll(AX, AY + 0.8, folk([AX, AY + 1.2], [AX - 2.4, AY + 1], [AX + 2.4, AY + 1.3], [AX + 1.5, AY + 2.4]), 'talk');
const nekoEnd = (x2) => [
  ['bgm', null], ...stage19(W.t3, EX, EY, 'up', [...gone('me0', 'me1', 'me2'), ...nekoCrew(), neko('~tome'), seeN], T3N), hush(900), ...[0, 1, 2].flatMap(() => [rustle, hush(800)]), sfx('c18a_exhale'), ['move', 'ne', [[NX, NY + 0.1, -1.6]], { speed: 0.7, keepDir: true }], ...gone('ne'), thing19('kb', P19.kabu, NX, NY + 0.2), hush(1400), mv('no', NX + 0.9, NY + 0.7, 2), ['face', 'no', 'left'], ...gone('kb'), rustle, hush(900), ...S(NO, '……持って帰ったら、モヘイが煮るぞ。'),
  fadeOut, ...gone('sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.t3, AX + 1.5, AY + 2.5, 'up'], ...nekoAna(), hb('_ueru', AX + 2.4, AY + 0.6, 'down'), thing19('kb', P19.kabu, AX + 1.9, AY + 0.8), no(AX + 3.1, AY + 1.9, 'up'), sp(AX - 0.4, AY + 2.7, 'up'), hk('', AX - 1.2, AY + 1.6, 'up'), seeA, fadeIn, tap, hush(500), tap, hush(2000),
  // 3-7 ほどく
  hk('_crouch', AX - 0.8, AY + 0.9, 'up'), rustle, hush(2400), ...S(HN, '……ほどくよ。'), hush(1500), hb('_miru', AX + 2.4, AY + 0.9, 'down'), hush(2700), ...S(HB, 'ここは、全部、見た。'), hush(3000), ...S(HB, '無いなら、外に、ある。'), hush(2000), ...S(HB, 'いい。'), hush(700), ...HODOKU(x2),
  // 3-8 種が 舞う（字なし。58秒＋風 5秒）
  ['bgm', null], hush(900), ['bgm', M.tooru, { level: 1, phase: 0 }], pic('cut_e_mau'), hush(58000), sfx('c18c_kaze'), hush(5000), fadeOut, ...mark(K.tmai), ['bgm', null], pic(), ...gone('an', 'nn', 'kb', 'hakobe', 'sp', 'no', 'hk'), saveNow,
];
// ───── 3-9 一本 → 3-10 島の 名 ─────
const [LX, LY] = c(T2.ippon, 0.5, 0.84), [WX, WY] = [T1.ishi.x + 1.6, T1.ishi.y + 1.4];
const ipponScene = (x2) => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.t2, LX - 2.4, LY + 3.2, 'up'], ...T2N.map((k) => ['hideNpc', `c19a_${k}`]), thing19('hn', P19.tsubomi, LX, LY), hb('_miru', LX - 3, LY - 5, 'down'), sp(LX - 3.7, LY + 4.2, 'up'), no(LX - 0.6, LY + 3.6, 'up'), hk('', LX + 0.4, LY + 3.4, 'up'), ['look', LX - 1, LY - 2.4], fadeIn, hush(1200), ['move', 'hakobe', [[LX - 3, LY - 2.4], [LX - 2.6, LY - 0.9]], { speed: 0.9 }], hush(1500), ['look', LX - 0.6, LY + 1.5], mv('hakobe', LX - 0.9, LY + 0.1, 0.9), ['face', 'hakobe', 'right'], hush(1700), ...shot19('hana', 6500), pic(), thing19('hn', P19.hana, LX, LY), hb('_kusa', LX - 0.9, LY + 0.1, 'right'), hush(9500), hb('_fuda', LX - 0.9, LY + 0.1, 'right'), rustle, hush(900), ...shot19('fude', 6000), pic(), hb('_kusa', LX - 0.9, LY + 0.1, 'right'), thing19('sf', P19.fuda, LX - 1.5, LY + 0.5), tap, hush(1800), ...gone('sf'), rustle, hush(3000), ...S(HB, '……水を、やってない。'), hb('_oke', LX - 0.9, LY + 0.1, 'up'), ['move', 'hakobe', [[LX - 2.4, LY - 1.2], [LX - 2.4, LY - 8]], { speed: 3, nowait: true }], hush(3200), lookAll(LX - 1.4, LY + 1.8, folk([LX, LY], [LX - 3.7, LY + 4.2], [LX - 0.6, LY + 3.6]), 'talk'), ...S(SP, '踏まないように、しよう。'),
  // 3-10
  fadeOut, ...gone('hn', 'hakobe', 'sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.t1, WX + 0.2, WY + 0.9, 'up'], ...HAMA.map((k) => ['hideNpc', `c19a_${k}`]), hb('_kusa', WX + 1.6, WY - 1.2, 'left'), hk('', WX - 0.4, WY - 0.4, 'right'), sp(WX - 1.6, WY + 0.6, 'right'), no(WX + 2.2, WY + 0.6, 'left'), lookAll(WX + 0.4, WY - 0.6, folk([WX + 1.6, WY - 1.2], [WX - 0.4, WY - 0.4], [WX - 1.6, WY + 0.6], [WX + 2.2, WY + 0.6]), 'talk'), fadeIn, rustle, hush(1100), ...S(HN, 'ここ、名前、無いの？'), ...S(HB, '無い。'), ...S(HN, '……付けて。地図に、入れるから。'), rustle, hush(900), hb('_miru', WX + 1.6, WY - 1.2, 'left'), hush(3000), ...S(HB, '抜き残し。'), ...S(SP, 'ぬき、のこし。'), prop('zu', 'chart', WX - 1, WY + 0.9), rustle, hush(700), ...shot19('chizu', 3600, { name: '抜き残し', big: x2 ? 0 : 1 }), pic(), ...S(NO, '……いい名だ。'), ...S(HB, 'ふまないで。'), act('no', 'nocto', WX + 2.2, WY + 0.6, 'left', { lift: 0.12 }), hush(1500),
  fadeOut, ...mark(C.tane), ...leave19(['hakobe', 'hk', 'sp', 'no', 'zu'], [...HAMA, ...T2N, ...T3N]), ['bgm', 'resume'], saveNow, fadeIn, obj(),
];
const nekoEvent = (x) => {
  const f = x.flag, x2 = f(C.ame); if (f(C.tane) || !f(K.t5)) return []; if (f(K.tmai)) return ipponScene(x2); if (f(C.taneBoss)) return [...nekoEnd(x2), ...ipponScene(x2)];
  return [...(f(K.t6) ? [['bgm', null], ...stage19(W.t3, EX, EY, 'up', [...nekoCrew(), neko(), seeN], T3N)] : nekoComes()), ask([...fight18b(C19A_BATTLE.nekosogi), ['flag', C.taneBoss], ['sync'], saveNow, ...nekoEnd(x2), ...ipponScene(x2)], leaveN)];
};

// ───── 5-1 きざみの 柱 ─────  （雨の 島の 柱と 同じ 段。二つ目では ハルカが もどって 来る）
export const hashiraScene = (map, p, first, days, key) => (x) => {
  if (x.flag(key)) return N(`日を、数えたきざみだ。\n${days}。`); const [HX0, HY0] = [p.x + 0.5, p.y + 0.84], [MX, MY] = [HX0 + 0.3, HY0 + 1.5];
  return [
    fadeOut, ['guestHide', true], ['teleport', map, MX, MY, 'up'], sp(MX - 1.3, MY + 0.3, 'up'), no(MX + 1.4, MY + 0.2, 'up'), hk('', MX + 3.4, MY + 0.5, 'right'), lookAll(MX + 0.6, MY - 0.8, folk([HX0, HY0], [MX - 1.3, MY + 0.3], [MX + 1.4, MY + 0.2]), 'talk'), fadeIn, hush(900), ...shot19('kizami', 5000, { n: days === '三百十一' ? 311 : 406 }), pic(), ...N(`日を、数えたきざみだ。\n${days}。`), hush(700), ['look', MX + 1.6, MY + 0.4], hush(1100), ...N('舟を、引きずった跡だ。'),
    ...(x.flag(first) ? [mv('hk', MX + 1.9, MY - 0.4, 1.4), mv('hk', MX + 3.6, MY - 0.4, 1.4), hush(1300), ['face', 'hk', 'left'], hush(500), mv('hk', HX0 + 0.8, HY0 + 0.4, 1.2), ['face', 'hk', 'left'], lookAll(MX + 0.6, MY - 0.8, folk([HX0, HY0], [HX0 + 0.8, HY0 + 0.4], [MX + 1.4, MY + 0.2]), 'talk'), hush(3000), ...S(HN, '……同じ人だ。'), ['face', 'no', 'right'], hush(900), ...S(NO, '次へ、行ったのか。'), hush(4000)] : S(HN, '行くよ。')),
    fadeOut, ...mark(key), ...leave19(['sp', 'no', 'hk']), ['bgm', 'resume'], fadeIn,
  ];
};

const once = (need, k, scene) => (on) => Object.assign(on((x) => (x.flag(need) && !x.flag(k) ? scene(x) : [])), { late: scene });
export const taneScripts = (on) => ({
  c19a_hama_event: once(C.start, K.t1, hamaScene)(on), c19a_tsuchi_event: once(K.t1, K.t2, tsuchiScene)(on), c19a_fuusen_event: once(K.t2, K.t3, fuusenScene)(on),
  c19a_kadan_event: Object.assign(on(kadanEvent), { late: () => [...kadanScene(), ...kyouScene()] }), c19a_kyou_event: Object.assign(on(kadanEvent), { late: () => [...kyouStage(), ...kyouScene()] }),
  c19a_neko_event: Object.assign(on(nekoEvent), { late: () => [...nekoEnd(false), ...ipponScene(false)] }), c19a_hashira_t: on(hashiraScene(W.t1, T1.hashira, K.pa, '三百十一', K.pt)),
});
export const TANE_STORY = ['c19a_hama_event', 'c19a_tsuchi_event', 'c19a_fuusen_event', 'c19a_kadan_event', 'c19a_kyou_event', 'c19a_neko_event'];
const n1 = at(W.t1, T1.north[0]);
export const TANE_TARGETS = { [OB.tane1]: [{ map: W.t2, npc: 'c19a_kusa' }, { map: W.t2, npc: 'c19a_hakobe' }, n1], [OB.tane2]: [at(W.t3, { x: T3.boss.x, y: T3.bossTrig.y })] };
export const TANE_TALK = { [OB.tane1]: T4('浜から、すぐ奥だ。', '石の上、せまかったな。', '種は、抜いて持てます。', '後ろの橋、抜いちゃう？'), [OB.tane2]: T4('三つ目の森の、奥だ。', '腰が、まだ、いてえ。', '種の数を、数えましょう。', 'あの葉っぱ、大きいね。') };
void 0; void free; void HK1; void toTime; void second;
