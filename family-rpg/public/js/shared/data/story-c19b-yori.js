// 第6部 第2章 第2幕の 台本 5（物語の 係）: より道1 手の、当て読み・より道2 夕飯の、後・より道3 鳴りやまない 結晶 ※ ネタバレ注意（docs/part6/serifu-c19b.txt）
//   より道1: t0（手の 覚え書きが 開く）→ 塩を ほる 人に「布」を 返す t1・かごの 人に「石」を 返す t2（順番は 自由）→ はだしの子に「歌」を 返す t3 → tend と 結晶の 耳飾り
//     文の {t1}〜{t8} は、その 人の 当て読みで 字に なる（world/hand19.js）。まちがいを だれも とがめない。何度でも
//   より道2: y0 → 一晩に 1人（y1 モヘイ・y2 洗濯の 人・y3 ハコベ・y4 トヨと ツユ）→ 次の 朝 yend と 宿の 前かけ。来た 客は、夜だけ 日替わりで 宿に いる（c19b-rules.js の guest19）
//   より道3: 音の 島の おくの 金色の 結晶。勝つと zwon と 塩の 外とう。何度でも いどめる
//   ★「いつもの 分」・空いて いる いすが だれの 物かは、ここでも 言わせない
import { C19B_GIFT as G, C19B_ITEM as I } from '../maps/c19b-names.js';
import { C19B_BATTLE } from '../maps/c19b-flags.js';
import { hand18 } from './gift18.js';
import { ITEMS } from './items.js';
import { fight18b } from './story-c18b.js';
import { hb, ty } from './story-c19a-kit.js';
import { TOYO19 as TY, TSUYU19 as TU, HAKOBE19 as HK } from '../maps/c19a-names.js';
import { YADO19B } from './story-c19b-kem.js';
import { S, N, SP, NO, FK, MH, C, K, W, P, M, TE, SA, TJ, HD, PB, mark, hush, sfx, mv, gone, call, sp, no, crew, rustle, cloth, tap, man, tj, hada, sae, shio, thing19, hideN, sndB, fadeOut, fadeIn, toTime, light, NIGHT, NOW, saveNow, lookAll, folk, act, obj } from './story-c19b-kit.js';

const mine = (x, f) => !!x.c?.flags?.[f], AR = FK.arai, [O1, O2, O3] = [P[W.o1], P[W.o2], P[W.o3]], q5 = (p) => [p.x + 0.5, p.y + 0.84];
// ───── より道1 手の、当て読み ─────
const [HX, HY] = q5(O2.hadashi), [SX, SY] = q5(O1.hori), [KX, KY] = q5(O1.kago), NOT = '今は、やめておく';
const show = (x, y, ...l) => [...l.flatMap((n) => [thing19('te', PB.te(n), x, y, { lift: 1.9 }), sndB('te'), hush(1500), ...gone('te'), hush(260)])];
const swap = (id, one, steps) => [...hideN([id, `${id}_a`].map((k) => `c19b_${k}`)), one, ...steps, ...gone(id), ...hideN([id, `${id}_a`].map((k) => `c19b_${k}`), true)];
// 八つの 形から 1つを 返す。ちがう 時は bad の 後に、もう一度（やめても よい）
const reply = (x, y, want, good, bad) => ['choice', '', [...Array.from({ length: 8 }, (_, i) => `{t${i + 1}}`), NOT], [...Array.from({ length: 8 }, (_, i) => [...show(x, y - 0.1, i + 1).map((s) => (s[0] === 'actor' ? mineTe(i + 1) : s)), ...(i + 1 === want ? good() : [...bad(), call(() => [reply(x, y, want, good, bad)])])]), []]];
const mineTe = (n) => call((run) => [thing19('te', PB.te(n), run.init.x, run.init.y, { lift: 1.9 })]); // 返す 手は、返した 人の 上に
const startTe = () => crew(['no', 'sp'], [
  ...show(HX, HY, 5, 7), hush(1100), ...S(NO, '……何か、聞かれたぞ。'), ...S(SP, 'うん、って言えば？'), ...S(NO, '中身が、分からんのにか。'),
  ['choice', '', ['手を、よく見る', NOT], [[...mark(K.t0), ...N('同じ形が、また出たら、\n意味を、当ててみる。'), ['te19']], []]],
]);
export const mimi = () => hand18(G.mimi, I.mimi, [hush(500), cloth, hush(900), cloth, hush(1200)], 'c19b_side');
export const mimiLeft = (x) => (x.flag(K.tend) && ITEMS[I.mimi] && !mine(x, G.mimi) ? [mimi()] : null);
const endTe = (oto) => [
  hush(900), ...crew(['no', 'sp'], [call((run) => [act('sp', 'c9a_spica', run.init.x + 1.3, run.init.y, 'up')]), hush(500), call((run) => [thing19('te', PB.te(2), run.init.x + 1.3, run.init.y, { lift: 1.6 })]), tap, hush(1700), ...gone('te'), ...S(`${TE}（${SP}）`, 'わたしは、{t2}です。'), hush(900), ...S(NO, '……おまえ、最初から、\nそう言ってたのか。'), ...S(SP, 'スピカです、って言ったの。'), ...swap('hada', hada('_hara', HX, HY, 'down'), [hush(2600)])]), mimi(), ...mark(K.tend), ...(oto ? [] : [hush(300)]),
];
const uta = (oto) => () => [...swap('hada', hada('_uta', HX, HY, 'down'), [hush(1500), ...show(HX, HY, 6), ...show(HX, HY, 6), ...['shio', 'kago'].flatMap((k, i) => [thing19('te', PB.te(6), HX + (i ? 3.4 : -3), HY - 2.4 - i, { lift: 1.6 }), hush(1100), ...gone('te')]), hush(900), ...(oto ? [sndB('uta')] : []), hush(1900)]), ...crew(['sp'], S(SP, '……みんな、歌ってる。')), ...mark(K.t3), ...endTe(oto)];
export const hadashiYori = (x) => {
  const f = x.flag, oto = f(C.oto); if (!f(K.o2)) return null; if (f(K.tend)) return mimiLeft(x); if (f(K.t3)) return endTe(oto); if (!f(K.t0)) return startTe(); if (!f(K.t1) || !f(K.t2)) return null;
  return [...show(HX, HY, 5, 7), ...S(TE, '{t7}に、{t6}がある？'), hush(700), ...(oto ? [...S(TE, 'うちは、{t8}、出て行った。\n{t4}の、つぼから。', '今日は、口でも、\nやってみる。')] : S(TE, 'うちは、ある。{t4}の、つぼの\n中。母さんが、入れた。', '小さいから、一回で、\n終わっちゃう。')),
    reply(HX, HY, 6, uta(oto), () => swap('hada', hada('_hara', HX, HY, 'down'), [hush(1700), tap, hush(700)]))];
};
export const shioYori = (x) => {
  const f = x.flag; if (!f(K.t0) || f(K.t1)) return null;
  return [...S(TE, '今日は、{t1}が、ぬるいね。', '{t4}は、{t8}の方が、\n白かった。'), ['look', SX - 0.4, SY - 2.4], hush(1400), ['look'], ...S(TE, ...(f(C.oto) ? ['あの{t3}は、もう、干した。\n{t8}の、わたしごと。'] : ['あの{t3}は、めくらない事。\n{t8}の、わたしがいる。'])),
    reply(SX, SY, 3, () => [...swap('shio', shio('', SX, SY, 'down'), [hush(700), cloth, hush(700), cloth, hush(1100)]), ...mark(K.t1), ...both()], () => swap('shio', shio('_warau', SX, SY, 'down'), [hush(1700)]))];
};
export const kagoYori = (x) => {
  const f = x.flag, oto = f(C.oto); if (!f(K.t0) || f(K.t2)) return null;
  return [...S(TE, ...(oto ? ['{t3}が、一まい、もどって来た。', 'だれの{t5}の分か、やっと、\n分かった。'] : ['{t3}が、一まい、足りない。', 'だれの{t5}に、かけたのか、\n忘れてしまって。'])), hush(1500), ...S(TE, oto ? '……{t2}に、返した。' : '……さがさない事にした。\n{t2}には、要るだろうから。'),
    reply(KX, KY, 2, () => [cloth, call((run) => [thing19('nu', PB.nuno, run.init.x, run.init.y, { lift: 0.9, front: 0.4 })]), hush(2400), ...show(KX, KY, 3), cloth, ...gone('nu'), hush(900), ...mark(K.t2), ...both()], () => [hush(900), tap, hush(1300)])];
};
const both = () => [call((run) => { const f = run.owner.char.flags; return f[K.t1] && f[K.t2] && !f[K.t3] ? N('はだしの子が、こっちを見て、\n手を動かしている。') : []; })];

// ───── より道2 夕飯の、後 ─────
const { TX, TY: TB, JX, JY, seeT, wans, K2N, WHOI, UX, UY, DX, DY, YX, YY, seeH } = YADO19B, [VX, VY] = [36.4, 43.95], [IX, IY] = [37.5, 46.6], YS = [K.y1, K.y2, K.y3, K.y4], BACK = ['touji', ...K2N].filter((k, i, l) => l.indexOf(k) === i);
const GUEST = [(a, x, y, d) => man('mohei', x, y, d, a), (a, x, y, d) => man('arai', x, y, d, a), (a, x, y, d) => hb(a, x, y, d), (a, x, y, d) => ty(a, x, y, d)], GID = ['mohei', 'arai', 'hakobe', 'toyo'];
const kumu = sfx('c19a_kumu'), cha = sfx('c18c_cha'), taberu = (n = 5) => Array.from({ length: n }, (_, i) => [i % 2 ? sndB('wan') : cha, hush(900)]).flat();
const hiru = () => [fadeOut, ['guestHide', true], ['teleport', W.k2, TX, TB + 1.4, 'up'], ...light('night'), NIGHT, ['bgm', M.kemuri, { level: 0.4 }], ...hideN([...BACK, 'yoru_mohei', 'yoru_arai', 'yoru_hakobe', 'yoru_toyo'].map((k) => `c19b_${k}`)), tj('', JX, JY, 'left'), sp(TX - 1.9, TB + 0.4, 'right'), no(TX + 1.9, TB + 0.4, 'left'), wans()];
const comes = (i, art = '') => [seeT, fadeIn, hush(1100), sfx('c18d_to'), GUEST[i](art, IX, IY, 'up'), hush(700)], sits = (i, art = '') => [mv(GID[i], VX + 1.6, VY + 0.6, 1.7), mv(GID[i], VX, VY, 1.7), GUEST[i](art, VX, VY, 'down'), hush(700)];
const asa = (i, more = []) => [fadeOut, ...gone(...WHOI, GID[i], 'zz', ...more), ['bgm', 'inn'], ['heal'], hush(2200), toTime('morning'), NOW, ...mark(YS[i]), ['guestHide', false], ...hideN([...BACK, 'yoru_mohei', 'yoru_arai', 'yoru_hakobe', 'yoru_toyo'].map((k) => `c19b_${k}`), true), ['look'], ['teleport', W.k2, IX, IY, 'up'], ['bgm', 'resume'], saveNow, fadeIn];
const kura = () => [fadeOut, hush(1500)], ake = () => [fadeIn];
const g = (i) => (a, d = 'down') => GUEST[i](a, VX, VY, d);
const YORU = [
  () => [...hiru(), ...comes(0, '_himo'), ...S(MH, '朝、けむりが見えたんだ。\n一本だけ、曲がったのが。'), ...S(TJ, 'お帰……いらっしゃいませ。'), mv('mohei', JX - 1.1, JY + 0.1, 1.7), ['face', 'mohei', 'up'], tj('', JX, JY, 'up'), hush(500), sfx('c19a_nabe'), hush(300), sfx('c19a_nabe'), ['face', 'mohei', 'right'], tj('', JX, JY, 'left'), hush(1300), ...sits(0, '_himo'), ...taberu(), hush(2000),
    ['choice', '', ['皿を、ふく', 'なべを、みがく', '火を、見ている', '早く寝る'], [
      [mv('mohei', JX - 1.1, JY + 0.1, 2), GUEST[0]('_arau', JX - 1.1, JY + 0.1, 'up'), tj('', JX, JY, 'up'), ...Array.from({ length: 7 }, (_, k) => [k % 2 ? sndB('wan') : kumu, hush(420 - k * 30)]).flat(), hush(1700), ...S(MH, '……終わっちまった。')],
      [mv('mohei', JX - 1.1, JY + 0.1, 2), ['face', 'mohei', 'up'], tj('', JX, JY, 'up'), rustle, hush(700), rustle, hush(700), rustle, hush(1500), ...S(TJ, 'ここに、来ますね。同じ所に。'), hush(700), ...S(MH, 'うちのもだ。')],
      [mv('mohei', JX - 1.1, JY + 0.4, 2), ['face', 'mohei', 'up'], tj('_hi', JX, JY + 0.1, 'up'), sfx('c18c_kaze'), hush(2300), mv('mohei', JX - 1.1, JY, 1), hush(500), mv('mohei', JX - 1.1, JY + 0.4, 1), hush(1500), tj('', JX, JY, 'up'), hush(800), tj('_hi', JX, JY + 0.1, 'up'), hush(1700), ...S(MH, '何も、煮てないな。'), ...S(TJ, '煮てませんね。')],
      [...kura(), hush(1500), kumu, hush(700), tap, hush(900), GUEST[0]('', JX - 1.1, JY + 0.1, 'up'), tj('', JX, JY, 'up'), ...ake(), hush(900), ['face', 'mohei', 'right'], ['face', 'touji', 'left'], hush(1500), ...S(MH, '……明日の分だ。')],
    ]], hush(1500), ...asa(0)],
  () => [...hiru(), seeT, fadeIn, hush(900), ...S(AR, 'ここかい！　裏に、物干し場の\n無い家は！'), sfx('c18d_to'), GUEST[1]('', IX, IY, 'up'), hush(500), ...S(TJ, 'お帰りなさ……はい。'), ...sits(1), ...Array.from({ length: 6 }, (_, k) => [k % 2 ? sndB('wan') : cha, hush(420)]).flat(), hush(1300),
    ['choice', '', ['前かけを、洗う', '声の、大きさくらべ', '星を、数える', '布団を、しく'], [
      [mv('arai', JX - 1.1, JY + 0.2, 2.2), ['face', 'arai', 'up'], ...[0, 1, 2].flatMap((k) => [kumu, hush(500), rustle, hush(420), rustle, hush(900 + k * 300)]), ['face', 'arai', 'right'], ...S(AR, '四十年、煮しめたね！')],
      [...soto(1, '_oogoe'), hush(700), sndB('oogoe'), hush(1700), sfx('c19b_fuigo'), hush(1900), ['face', 'touji', 'up'], sndB('kogoe'), hush(2600), ['face', 'arai', 'left'], ...S(AR, '腹から！　飯は、入ってるだろ！')],
      [...soto(1, '_tatamu'), hush(1100), ...Array.from({ length: 6 }, () => [rustle, hush(480)]).flat(), hush(1500), ...S(TJ, '……わんより、早いですね。')],
      [fadeOut, ...gone('arai', 'touji'), thing19('zz', PB.mofu, TX + 0.2, TB - 1.2), g(1)('', 'down'), tj('', VX - 3.4, VY, 'right'), fadeIn, ...[0, 1].flatMap(() => [cloth, hush(700), rustle, hush(900)]), hush(900), ...S(AR, 'この布団、一人用だよ。'), hush(500), ...S(TJ, '全部、そうです。')],
    ]], hush(1500), ...asa(1)],
  () => [...hiru(), GUEST[2]('', VX, VY, 'down'), thing19('zz', PB.daikon, VX + 0.1, VY + 0.05, { lift: 0.5, front: 0.3 }), seeT, fadeIn, hush(1700), ['face', 'touji', 'left'], hush(900), ...S(HK, 'ふまないように、来た。'), ...S(TJ, 'いらっしゃい、ませ。'), hush(500), ...S(HK, 'これは、ちがわない。'), ['move', 'zz', [[JX - 0.6, JY + 0.05, 0.5]], { speed: 2, keepDir: true }], rustle, hush(900), ...gone('zz'), ...taberu(), hush(1300),
    ['choice', '', ['豆を、選り分ける', '薪を、数える', 'まどを、開ける', '何も、言わない'], [
      [mv('touji', VX + 1.4, VY + 0.1, 1.5), ['face', 'touji', 'left'], ...Array.from({ length: 8 }, (_, k) => [tap, hush(k % 3 === 2 ? 620 : 300)]).flat(), hush(1500), ...S(HK, 'これは、負ける。')],
      [mv('hakobe', JX - 1.3, JY + 0.1, 1.7), ['face', 'hakobe', 'right'], hush(500), tap, hush(1300), tap, hush(1100), ...S(TJ, 'そこは……'), sfx('rumble'), ['shake'], hush(1700), ...kura(), ...Array.from({ length: 5 }, () => [tap, hush(600)]).flat(), hush(700), fadeIn],
      [mv('touji', VX + 1.6, VY - 0.4, 1.5), ['face', 'touji', 'up'], sfx('c18a_creak'), hush(1500), sfx('c18a_creak'), hush(900), sfx('c18c_kaze'), hush(1300), prop1(VX + 1.4, VY - 1), ['move', 'zz', [[VX, VY, 1.1]], { speed: 0.7, keepDir: true }], hush(700), ...S(HK, '……うちの。'), ...gone('zz')],
      [mv('touji', VX + 1.5, VY + 0.2, 1.5), ['face', 'touji', 'down'], hush(1500), sndB('wan'), hush(10500), ...S(HK, '帰る。')],
    ]], hush(1500), ...asa(2)],
  () => [...hiru(), ...comes(3, '_onbu'), ...S(TY, '急に、来てしまって。\n……この子が、匂いで、起きて。'), hush(700), ...S(TY, '着く前に、寝ました。'), hush(700), tj('', JX, JY, 'up'), sndB('wan'), hush(700), sndB('wan'), hush(1100), tj('', JX, JY, 'left'), ...S(TJ, '朝の分に、しておきます。'), ...sits(3, '_onbu'), ...taberu(), hush(2000), ...S(TJ, '今夜は、わたしが、決めても。'), mv('touji', TX + 0.6, TB - 0.9, 1.5), ['face', 'touji', 'down'], ...[0, 1, 2].flatMap(() => [sndB('wan'), hush(420)]), ...gone(...Array.from({ length: 11 }, (_, i) => `w${i}`)), mv('touji', JX, JY, 1.5), ['face', 'touji', 'up'], kumu, hush(1900), mv('touji', IX, IY - 0.6, 1.7), hush(500),
    // 宿の 前
    fadeOut, ...gone('touji', 'toyo', 'sp', 'no'), ['guestHide', true], ['teleport', W.k2, YX - 0.6, YY + 0.4, 'up'], ['bgm', M.hoshi, { level: 0.7 }], thing19('i2', PB.isu, ...ISU[2]), tj('_sit', ISU[0][0], ISU[0][1] + 0.03, 'down', { lift: 0.2 }), ty('_onbu', ISU[1][0], ISU[1][1] + 0.03, 'down', { lift: 0.2 }), sp(YX - 2.4, YY - 0.3, 'up'), no(YX + 1.4, YY + 0.2, 'up'), seeH, fadeIn, hush(3000), sfx('c18c_kaze'), hush(2000), ty('_uchiwa', ISU[1][0], ISU[1][1] + 0.03, 'down', { lift: 0.2 }), hush(3500), ty('_onbu', ISU[1][0], ISU[1][1] + 0.03, 'down', { lift: 0.2 }), hush(3500), ...S(TJ, '……こういう物ですか。'), hush(900), ...S(TY, 'ええ。……こういう物です。'), hush(1500), ['look', ISU[2][0], ISU[2][1] - 0.6], tj('', ISU[0][0], ISU[0][1] + 0.5, 'right'), mv('touji', ISU[2][0] - 0.8, ISU[2][1] + 0.3, 1.3), ['face', 'touji', 'right'], rustle, hush(700), rustle, hush(3400), ...asa(3, ['i2'])],
];
function prop1(x, y) { return thing19('zz', PB.wata, x, y, { lift: 1.6 }); }
function soto(i, art) { return [fadeOut, ...gone('touji', GID[i], 'sp', 'no'), ['guestHide', true], ['teleport', W.k2, YX - 0.6, YY + 0.4, 'up'], ['bgm', M.hoshi, { level: 0.5 }], GUEST[i](art, YX + 0.9, UY + 0.1, 'up'), tj('', YX - 0.7, UY + 0.1, 'up'), sp(YX - 2.4, YY - 0.3, 'up'), no(YX + 1.4, YY + 0.2, 'up'), seeH, fadeIn]; }
const ISU = [[UX, UY], [UX + 1, UY], [UX + 2, UY]]; // 前からの 2つ＋1つ（1つ 空いて いる）
export const maekake = () => hand18(G.maekake, I.maekake, S(TJ, '洗い物が、残ってるんです。', '朝に、残ってるのは、\n初めてで。……手伝いませんか。'), 'c19b_side');
export const maekakeLeft = (x) => (x.flag(K.yend) && ITEMS[I.maekake] && !mine(x, G.maekake) ? [maekake()] : null);
const owaru = () => [maekake(), ...mark(K.yend)], tomaru = (x) => { const i = YS.findIndex((k) => !x.flag(k)); return i < 0 ? owaru() : [...YORU[i](), ...(i === 3 ? owaru() : [])]; };
export const toujiYori = (x, talk) => { // トウジに 話した 時（talk … いつもの 一言）
  const f = x.flag; if (!f(C.kemuri) || f(K.yend)) return maekakeLeft(x); if (f(K.y4)) return owaru();
  if (!f(K.y0)) return crew(['no'], [...S(TJ, '四十年、作るだけ、でしたので。\n食べた後が、分かりません。'), ...S(NO, 'ふつうは、寝る。'), ...S(TJ, 'すぐに、ですか。'), hush(1500), ...S(NO, '……いや。何か、してるな。'), ['choice', '', ['今夜、泊まる', NOT], [[...mark(K.y0), call(() => tomaru(x))], []]]]);
  return [...talk, ['choice', '', ['今夜、泊まる', NOT], [tomaru(x), []]]];
};
// 家族 みんなで 見る のは、より道の 間だけ（ふだんは ふつうの 町の 人。world/scripts.js の storyIf）。選ぶのは リーダー
export const STORY19B = { c19b_t_hadashi: (x) => !x.flag(K.tend) && !!hadashiYori(x), c19b_t_shio: (x) => !!shioYori(x), c19b_t_kago: (x) => !!kagoYori(x), c19b_t_touji: (x) => x.flag(C.kemuri) && !x.flag(K.yend) };
// 夜の 宿に いる 人（日替わり）
const YORUSAY = { mohei: [MH, 'ここの豆は、固い。\n……明日、水をかえる。'], arai: [AR, '夜でも、かわくんだ。\n干すだろ！'], hakobe: [HK, '大根、もう一本。'], toyo: [TY, 'この椅子、ねむくなりますね。', TU, '……おかわり。'] };
const yoru = (k) => () => { const l = YORUSAY[k]; return [...S(l[0], l[1]), ...(l[2] ? [hush(700), ...S(l[2], l[3])] : [])]; };

// ───── より道3 鳴りやまない 結晶 ─────
const [NX, NY] = [O3.naruStart.x + 0.5, O3.naruStart.y + 0.84], tried = new WeakSet();
export const gaitou = () => hand18(G.gaitou, I.gaitou, [cloth, hush(900)], 'c19b_side');
const withSae = (steps) => [call((run) => [sae('', run.init.x - 1.5, run.init.y + 0.1, 'right')]), hush(300), ...steps, ...gone('sae')];
const win = () => [sndB('naru'), hush(2600), ...withSae([...S(SA, '鳴ってて、いいよ。'), gaitou()]), ...mark(K.zwon)];
const fight = () => [...fight18b(C19B_BATTLE.naru), call((run) => (run.owner.char.flags[K.zwon] ? (run.init.char.flags[G.gaitou] ? [] : withSae([gaitou()])) : win()))];
const naru = (x) => {
  const f = x.flag; if (!f(C.oto)) return [hush(500), ...[0, 1, 2].flatMap(() => [sndB('ashi'), hush(420)])]; const go = ['choice', '', ['いどむ', NOT], [fight(), []]];
  if (f(K.zwon)) return [sndB('naru'), hush(900), ...(ITEMS[I.gaitou] && !mine(x, G.gaitou) ? withSae([gaitou()]) : []), go];
  const first = !x.c || !tried.has(x.c); if (x.c) tried.add(x.c); return [sndB('ashi'), hush(420), sndB('ashi'), hush(420), sndB('ashi'), hush(1100), ...(first ? withSae([...S(SA, 'それは、帰る所が、\nまだ、無いの。'), hush(2000), ...S(SA, '……うるさいよ。強いし。')]) : []), go];
};
export const yoriScripts = (on) => ({ c19b_x_naru: on(naru), ...Object.fromEntries(Object.keys(YORUSAY).map((k) => [`c19b_t_yoru_${k}`, on(yoru(k))])) });
void NX; void NY; void DX; void DY; void obj; void lookAll; void folk; void HD; void mv;
