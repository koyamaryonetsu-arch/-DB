// 第6部 第1章 第4幕の 台本 2（物語の 係）: 2 一軒ずつ・3 無い 家 ※ ネタバレ注意（docs/part6/serifu-c18d.txt）
//   灯を つける（la・lb・lc）→ その 戸に トワが 来る（ha・hb・hc。じゅん番 自由・分かれて よい）→ 三軒 済むと 2-4（K.walk）→ 3（C.doors）
//   ★ 3-2 は 字を 足さない・40秒を けずらない。戸の 音は、閉まる 音 1 ＋ 遠い 音 15 ＝ 十六。十七の 家が だれかは、どこにも 書かない
import { TN, DOORS18D as D } from '../maps/c18d-spots.js';
import { C18D_OBJ as OB } from './c18d-objective.js';
import { S, SP, NO, KG, SE, TW, FK, C, K, W3, M, mark, hush, sfx, mv, gone, call, obj, toTime, NIGHT, DAY, NOW, sp, no, hk, man, set, tw, ku, prop, shot, pic, c, fadeOut, fadeIn, hideN, T4, lookAll, folk, rustle, tap, cloth, steps } from './story-c18d-kit.js';

const ton = [sfx('c18d_ton'), hush(1500)], to = sfx('c18d_to'), shut = sfx('c18d_shimaru'), tokei = sfx('c18d_tokei'), kago3 = sfx('c18d_bin_43');
const bgm = (phase, level = 1) => ['bgm', M.doors, { level, phase }];
export const PAPER18D = { lines: ['着いた。', '時計が、水で止まった。', '直せる人が、いない。'], day: '十年目の、春' }; // 三十年 前（嵐から 十年目）。日付は 絵の 下に 小さく
// 戸口: 灯 → トワが 来て、たたく → 戸が 開く。P 家の 人・T トワ・L 見る 所（戸の マスから）
const geo = (k) => { const [x, y] = c(D[k].door); const o = { x, y, P: [x, y + 0.9], T: [x + 0.2, y + 2.3], SPI: [x - 1.7, y + 2.5], NOK: [x + 1.9, y + 2.8], me: [x - 0.6, y + 3.7] }; return k === 'a' ? { ...o, SPI: [x + 1.9, y + 2.2], NOK: [x + 3, y + 2.7], me: [x + 1.6, y + 3.9] } : k === 'c' ? { ...o, SPI: [x - 2.2, y + 1.6], me: [x - 3, y + 2.4], NOK: [x + 1.7, y + 2.8] } : o; };
const npcT = (k) => `c18d_towa_${k}`;
const open = (k, more = [], knock = ton) => {
  const G = geo(k); return [
    fadeOut, ['guestHide', true], ['teleport', W3.town, ...G.me, 'up'], NIGHT, bgm(0), ['hideNpc', npcT(k)], sp(...G.SPI, k === 'a' ? 'left' : 'right'), no(...G.NOK, 'left'), tw('_kago', G.T[0] + 3.4, G.T[1], 'left'), ...more, lookAll(G.x, G.y + 1.6, folk(G.P, G.T, G.SPI, G.NOK, G.me), 'talk'), fadeIn, kago3, mv('towa', ...G.T, 1.2), ['face', 'towa', 'up'], hush(700), ...knock,
  ];
};
const osoku = (k, ph) => [tw('_kagorei', ...geo(k).T, 'up'), bgm(ph), hush(500), ...S(TW, 'おそくなりました。')];
const close = (k, ...l) => [...mark(K[`h${k}`]), fadeOut, ...gone('towa', 'sp', 'no', ...l), ['hideNpc', npcT(k), false], ['look'], NOW, ['bgm', 'resume'], fadeIn, obj()];

// ───── 2-1 時計を 直す 人 ─────
const tokeiScene = () => {
  const G = geo('a'), [px, py] = G.P, OUT = [px - 0.9, py + 3.3]; return [
    ...open('a'), to, hush(500), man('tokei', px, py, 'down'), hush(400), ...osoku('a', 1), ...S(FK.tokei, 'いや。時間は、合ってるよ。\n約束なんか、'), prop('b1', 'bin', px + 0.3, py + 0.7, { lift: 0.4 }), tokei, hush(3000), ...gone('b1'), sfx('c18c_sen'), hush(500), rustle, hush(600), pic('cut_c_tegami', { paper: PAPER18D.lines, day: PAPER18D.day }), tokei, hush(3000), tokei, hush(5000), pic(), hush(500),
    ...S(FK.tokei, '……あれは、水はだめなんだ。'), ['face', 'tokei', 'up'], hush(400), ...gone('tokei'), sfx('c18d_hikidashi'), hush(2400), sfx('c18d_tsutsumu'), hush(1600), ...steps(3, 320), man('tokei', px, py, 'down'), prop('bg', 'kaban', px - 0.6, py + 0.1), hush(500), ...S(SP, 'どこ行くの？'), ...S(FK.tokei, '直しに行く。'), ...S(NO, '夜だぞ。'), ...S(FK.tokei, '三十年、止まってるんだ。\n夜も朝も、あるか。'),
    ...gone('bg'), mv('tokei', px - 0.9, py + 0.9, 2.6), mv('tokei', ...OUT, 2.6), hush(700), ['face', 'tokei', 'left'], hush(1200), ['face', 'tokei', 'right'], hush(1200), ['face', 'tokei', 'down'], hush(1600), mv('tokei', px - 0.9, py + 0.9, 1.3), mv('tokei', px, py, 1.3), prop('bg', 'kaban', px + 0.8, py + 0.4), sfx('c15_stomp'), hush(900), ['face', 'tokei', 'down'], ...S(FK.tokei, '……いつでも、出られるように\nしておく。'), hush(1700), ...close('a', 'tokei', 'bg'),
  ];
};
// ───── 2-2 布屋 ─────
const nunoScene = () => {
  const G = geo('b'), [px, py] = G.P, AR = FK.arai; return [
    ...open('b'), to, hush(500), man('nuno', px, py, 'down'), hush(400), ...osoku('b', 2), ...S(FK.nuno, 'おそいよ。もう、閉めるとこ、'), prop('b1', 'binao', px + 0.4, py + 0.5, { lift: 0.7 }), ['face', 'nuno', 'left'], hush(3000), ...S(FK.nuno, '…………青いね。'), ['face', 'nuno', 'right'], ...S(AR, '来たのかい！'), ...S(FK.nuno, '来たよ！'), ...S(AR, '何て、書いてある！'), ...S(FK.nuno, '読んでない！'), ...S(AR, '読みな、アサギ！'), ...S(FK.nuno, '大声出すんじゃないよ！\n夜だよ！'),
    prop('mk', 'tomo1', G.x + 4.6, G.y + 4.2), sfx('fire'), ['face', 'sp', 'down'], ['face', 'no', 'down'], hush(1300), ['face', 'sp', 'right'], ['face', 'no', 'left'], ...gone('b1'), ['face', 'nuno', 'up'], ...[0, 1, 2].flatMap(() => [cloth, hush(620)]), sfx('c18a_rin'), hush(900), sfx('c18a_rin'), hush(700), ...shot('bin', 4000), pic(), hush(500), ...S(NO, '読まないのか。'), ...S(FK.nuno, '四十年、待ったんだよ。', '一晩で読んだら、もったいない。'), hush(2000), ...S(FK.nuno, '……今日は、見るだけでいいんだ。'), ...S(AR, '聞こえないよ！'), hush(900), ...close('b', 'nuno', 'mk'),
  ];
};
// ───── 2-3 灯の番の 人 ─────
const hiScene = () => {
  const G = geo('c'), [px, py] = G.P, HI = FK.hi, KX = G.T[0] + 1.3; return [
    ...open('c', [man('hi', px, py, 'down'), ku('_kago', G.T[0] + 5, G.T[1] + 0.5, 'left')], []), mv('kuga', KX, G.T[1] + 0.5, 1.6), ...osoku('c', 3), ...S(HI, 'うちは、ちがうよ、おかみ。', 'うちのは、字が、書けないはずだ。'), ...S(KG, '札は、合ってる。'), hush(2000), prop('b1', 'bin', px + 0.3, py + 0.7, { lift: 0.4 }), hush(700), rustle, hush(1100), ...gone('b1'), sfx('c18c_sen'), hush(700), prop('hn', 'ohana', px + 0.1, py + 0.55, { lift: 0.6 }), hush(1300), rustle, hush(900), ...S(HI, 'ほら。', '……書けてない。'),
    ['face', 'hi', 'left'], hush(750), ['face', 'hi', 'right'], hush(750), ['face', 'hi', 'down'], ...S(HI, 'しかし、こんなに手の小さい\n人だったかな。'), ...S(NO, '……子どもの手だ。'), ...S(HI, '子ども。', 'だれの。'), hush(4000), ...shot('tegata', 5000), pic(), ...gone('hn'), man('hi', px, py + 0.1, 'down', '_sit'), hush(1500), ...S(HI, '灯を、……もう一つ、\nくれるかい。', '細かい所が、よく見えなくてね。'), mv('sp', px - 1.3, py + 0.9, 1.4), prop('ak', 'akari', px - 0.6, py + 0.5), sfx('c15c_tap'), hush(900), tw('_kago', ...G.T, 'up'), hush(500), tw('_kagorei', ...G.T, 'up'), hush(2600), ...close('c', 'hi', 'kuga', 'ak'),
  ];
};
const SC = { a: tokeiScene, b: nunoScene, c: hiScene };
const doorEvent = (k) => (x) => {
  const f = x.flag; if (!f(C.start) || f(K[`h${k}`]) || f(C.doors)) return []; const lit = f(K[`l${k}`]);
  return [...(lit ? [] : [sfx('fire'), ...mark(K[`l${k}`]), hush(1500)]), ...SC[k]()];
};

// ───── 2-4 四十軒 ─────  40秒。せりふ 無し（外から 見る。戸口の 灯が 1つずつ）
const [TX] = c(TN.towa), H2 = 21.5, H3 = 7.7, lampAt = (id, x, y) => prop(id, 'tomo1', x, y);
const walkScene = () => {
  const people = ['ichi', 'kassha', 'haha', 'ko', 'nabe', 'mohei', 'homori', 'hatome'], houses = ['ie_b', 'ie_c', 'ie_d', 'ie_e'], bow = (x, y) => [tw('_kagorei', x, y, 'up'), hush(900)];
  return [
    fadeOut, ['guestHide', true], ['teleport', W3.town, 25.5, 26.4, 'left'], ['hideMe', true], ['stage', 0, 0, 60, 60], NIGHT, bgm(4), tw('_kago', 28, 24.4, 'left'), ku('_kago', 28.4, 25.4, 'left'), lampAt('k0', 27.6, 22.6), ['look', 25, 23.6], fadeIn, kago3, ['move', 'kuga', [[26.4, 24.8]], { speed: 0.9, nowait: true }], mv('towa', 23.7, 23.8, 1.1), lampAt('k1', 21.4, 22.6), sfx('c18d_to'), man('ichi', 23.1, H2 + 0.8, 'down'), man('kassha', 24, H2 + 0.8, 'down'), ...bow(23.7, 23.8), hush(1300), // 戸口に 立った まま 読む 二人
    fadeOut, ...gone('ichi', 'kassha', 'kuga', 'k0', 'k1'), prop('ie_b', 'ie', 31.9, H3 - 0.2), prop('ie_c', 'ie2', 36.4, H3 - 0.2), lampAt('k0', 30, H3 + 1.2), tw('_kago', 30.2, H3 + 2.2, 'right'), ['look', 34, H3 + 1], sfx('c18d_bin_10'), fadeIn, sfx('c18d_to'), man('haha', 31.5, H3 + 0.5, 'down', '_sit'), man('ko', 32.4, H3 + 0.6, 'down', '_sit'), mv('towa', 31.9, H3 + 2, 1.6), ...bow(31.9, H3 + 2), tw('_kago', 31.9, H3 + 2, 'right'), mv('towa', 36.4, H3 + 2, 2.2), lampAt('k1', 38.4, H3 + 1.2), sfx('c18d_to'), man('nabe', 36.1, H3 + 0.5, 'down'), prop('nb', 'nabe', 37, H3 + 0.8), sfx('c18c_cha'), ...bow(36.4, H3 + 2), // 子を 起こす 人・なべに 水を 一人分
    fadeOut, ...gone('haha', 'ko', 'nabe', 'nb', 'ie_b', 'ie_c', 'k0', 'k1'), prop('ie_d', 'ie2', 25.6, 34.6), prop('ie_e', 'ie', 32, 34.6), lampAt('k0', 27.6, 35.3), lampAt('k1', 30.3, 35.3), man('mohei', 25.6, 35.4, 'down', '_sit'), prop('kt', 'kutsu', 25.9, 36), tw('_kago', 27.4, 37.2, 'right'), ['look', 29, 35.6], sfx('c18d_bin_5'), fadeIn, cloth, hush(500), cloth, mv('towa', 32, 37, 1.7), sfx('c18d_to'), man('homori', 32, 35.4, 'down', '_sit'), prop('tg', 'tegami', 32.1, 35.9, { lift: 0.4 }), ...bow(32, 37), hush(700), // くつを みがく 人・封を した まま ひざに のせる 人
    fadeOut, ...gone('mohei', 'homori', 'kt', 'tg', 'ie_d', 'ie_e', 'k0', 'k1'), lampAt('k0', 43, 22.6), prop('y1', 'yunomi', 45.6, 22.2), prop('yu', 'yuge', 45.6, 21.5), tw('_kago', 41.6, 24, 'right'), ['look', 44.4, 23], sfx('c18d_bin_3'), fadeIn, mv('towa', 45.3, 23.8, 1.5), ['face', 'towa', 'up'], hush(1100), tw('_kagorei', 45.3, 23.8, 'up'), hush(1700), tw('_kago', 45.3, 23.8, 'right'), mv('towa', 48.4, 24, 1.3), // 窓の 家（飲まずに 行く）
    fadeOut, ...gone('y1', 'yu', 'k0'), lampAt('k0', 21.8, 10.4), tw('_kago', TX - 3, 10.4, 'right'), ['look', TX + 1, 9.6], fadeIn, ['move', 'towa', [[TX + 4.4, 10.4]], { speed: 1.05, nowait: true }], sfx('c18d_bin_2'), hush(2400), sfx('c18d_bin_1'), hush(3600), shut, hush(1500),
    ...mark(K.walk), fadeOut, ...gone(...people, ...houses, 'towa', 'k0'), ['stage'], ['hideMe', false], ['look'],
  ];
};

// ───── 3-1 からの かご ─────
const [EX, EY] = c(TN.end);
const emptyScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W3.town, EX - 3.6, EY + 0.3, 'right'], NIGHT, bgm(0), tw('_kago', EX + 0.6, EY - 0.6, 'right'), ku('_kago', EX + 2, EY + 0.2, 'left'), sp(EX - 3.4, EY - 1, 'right'), no(EX - 4.8, EY - 1.1, 'right'), lookAll(EX - 0.4, EY - 0.6, folk([EX + 0.6, EY - 0.6], [EX + 2, EY + 0.2], [EX - 3.4, EY - 1], [EX - 4.8, EY - 1.1], [EX - 3.6, EY + 0.3]), 'talk'), fadeIn, hush(1300), cloth, ku('', EX + 2, EY + 0.2, 'left'), prop('kg', 'kago0', EX + 2.9, EY + 0.7), hush(1500), ...S(KG, '終わりだ。'), hush(900), ['face', 'towa', 'left'], hush(700), mv('towa', EX - 0.8, EY - 0.5, 0.9), ...S(KG, 'おかみ。その先は、びんがねえ。'), ...S(TW, 'ええ。'), ...S(KG, '丸を、付けてねえ家だ。', '……どんな顔で、行くんだ。'), ['face', 'towa', 'right'], hush(1100), ...S(TW, 'この顔で。'), hush(2000),
  set('_hi', EX + 5, EY + 0.6, 'left'), mv('seto', EX + 1, EY - 1.2, 1.4), hush(700), ...S(SE, '足元が、暗うございます。'), hush(1500), ['face', 'towa', 'left'], ['move', 'towa', [[EX - 7, EY - 0.5]], { speed: 1, nowait: true }], hush(900), ['move', 'seto', [[EX - 4, EY - 0.9]], { speed: 1, nowait: true }], hush(2600), fadeOut, ...gone('towa', 'kuga', 'seto', 'sp', 'no', 'kg'),
];
// ───── 3-2 十六軒 ─────  絵の 中の 灯が 止まる 時こく（client/render/c18d-cut-machi.js の MACHI18D.ton と 同じ。test/c18d-story.test.js が くらべる）
export const TON18D = (() => { const o = []; let t = 1.4; for (let i = 0; i < 16; i++) { const a = i < 3 ? 1.5 : 0.78, b = i < 3 ? 2.6 : 1.16; o.push(Math.round((t + a + 0.1) * 100) / 100); t += a + b; } return o; })();
export const doors16 = (k) => Math.max(0, Math.min(5, Math.ceil((16 - k) / 3))) / 5; // 弦の 数（client/audio-c18d.js の doorsLevel と 同じ）
const machi = () => { // 1軒目は 近くで 見た 家（戸を たたかない）。2〜16軒目は 遠い 音
  const out = [pic('cut_d_machi')]; let t = 0;
  TON18D.forEach((s, i) => { if (!i) return; out.push(hush(Math.round((s - t) * 1000)), sfx('c18d_ton_far'), ['bgm', M.doors, { level: doors16(i + 1), phase: 0 }]); t = s; });
  return [...out, hush(Math.round((40 - t) * 1000)), ['bgm', null]];
};
const [NX, NY] = c(TN.narabi);
const houseScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W3.town, NX + 5.2, NY + 2.2, 'left'], NIGHT, ['bgm', M.doors, { level: 1, phase: 0 }], man('narabi', NX, NY - 0.1, 'down'), lampAt('k0', NX - 1.4, NY + 0.1), tw('_kago', NX + 3.4, NY + 1.6, 'left'), set('_hi', NX + 6, NY + 1.8, 'left'), ['hideNpc', 'c18c_narabi_n'], ['look', NX + 1.6, NY + 0.6], fadeIn, mv('towa', NX + 0.1, NY + 1.5, 1), ['face', 'towa', 'up'], mv('seto', NX + 3, NY + 1.7, 1.2), hush(1100), ...S(TW, 'ありませんでした。'), tw('_kagorei', NX + 0.1, NY + 1.5, 'up'), hush(1100), man('narabi', NX, NY - 0.1, 'down', '_fukai'), hush(7000), shut, hush(1200), ...machi(), pic('dark'), fadeOut, ...gone('narabi', 'towa', 'seto', 'k0'), ['hideNpc', 'c18c_narabi_n', false], pic(),
];
// ───── 3-3 十七 ─────  道の 上。戸の 前では ない
const [RX, RY] = c(TN.road17);
const seventeenScene = () => [
  ['teleport', W3.town, RX - 6, RY - 1.1, 'right'], NIGHT, ['hideMe', true], ['stage', 0, 0, 60, 60], tw('_kago', RX + 1.4, RY - 0.4, 'left'), set('_hi', RX + 4.4, RY - 0.3, 'left'), ['look', RX - 0.4, RY - 0.4], fadeIn, ['move', 'seto', [[RX + 1.8, RY - 0.3]], { speed: 0.9, nowait: true }], mv('towa', RX - 1.2, RY - 0.4, 0.9), hush(1200), ['face', 'towa', 'right'], hush(4000), ...shot('juunana', 8000), pic(), ...S(SE, '……存じております。'), hush(4000), hk('', RX - 5.6, RY + 0.9, 'right'), ['look', RX - 4.4, RY + 0.4], hush(1900), hk('', RX - 5.6, RY + 0.9, 'left'), hush(1700),
  fadeOut, hush(2000), ...mark(C.doors), ...gone('towa', 'seto', 'hk'), ['guestHide', false], ['stage'], ['hideMe', false], toTime('morning'), ['look'], NOW, DAY, ['bgm', 'resume'], fadeIn, hush(900), NOW, obj(),
];
const walkEvent = (x) => { const f = x.flag; return ![K.ha, K.hb, K.hc].every(f) || f(C.doors) ? [] : [...(f(K.walk) ? [] : walkScene()), ...emptyScene(), ...houseScene(), ...seventeenScene()]; };

export const doorScripts18d = (on) => ({
  ...Object.fromEntries(['a', 'b', 'c'].map((k) => [`c18d_d${k}_event`, Object.assign(on(doorEvent(k)), { late: SC[k] })])),
  c18d_walk_event: Object.assign(on(walkEvent), { late: () => [...houseScene(), ...seventeenScene()] }),
});
export const DOORS18D_STORY = ['c18d_da_event', 'c18d_db_event', 'c18d_dc_event', 'c18d_walk_event'];
export const DOORS18D_TARGETS = { [OB.start]: ['a', 'b', 'c'].map((k) => ({ map: W3.town, x: D[k].lamp.x, y: D[k].lamp.y, unless: K[`h${k}`] })), [OB.doors]: [{ map: W3.town, x: TN.square.x, y: TN.stage.y + 2 }] };
export const DOORS18D_TALK = {
  [OB.start]: T4('三軒だけ、暗い家がある。', '分かれて行こうぜ。', '火は、手の灯から移せます。', 'トワさん、後ろにいるよ。'),
  [OB.doors]: T4('町の一段目、広場だ。', '……寝たか？　おれは寝てない。', 'もう、集まっているようです。', 'みんな、起きてるね。'),
};
