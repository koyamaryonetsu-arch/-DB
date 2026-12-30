// 第6部 第2章 第2幕の 台本 2（物語の 係）: 2〜4 音の 島 ※ ネタバレ注意（docs/part6/serifu-c19b.txt）
//   2-1 舟着き（K.o1）→ 2-2 手で 話す 人（K.o2）→ 2-3 残り足（K.o3）→ 3-1・3-2 毎晩の 石（K.o4）→ 3-3 鳴りやまず（K.o5。C.otoBoss は 戦いの 直後）→ 4-1・4-2（K.shizuka）→ 4-3・4-4（C.oto）
//   ★ E(人, 文, 終わり, x, y) … 話した 言葉の 終わりが、近くの 結晶の 上に のこる（通すまで）
//   ★ 4-2 は 字なし・曲なし。秒は 絵の 係の cut_f_kaeru（70秒）と そろえる。けずらない
//   ★ 3-2 は 1人ずつ 自分の 画面で 選ぶ。だれが 聞いたかは、どこにも 出さない。スピカが 3-1〜4-3 で 黙るのは わざと
import { C19B_BATTLE } from '../maps/c19b-flags.js';
import { P19 } from '../maps/c19a-looks.js';
import { C19B_OBJ as OB } from './c19b-objective.js';
import { mon18b, fight18b } from './story-c18b.js';
import { S, N, E, owari, oto, SP, NO, HN, C, K, W, P, M, SA, IS19, SI, PB, mark, hush, sfx, act, mv, gone, obj, sp, no, hk, pic, c, fadeOut, fadeIn, ask, T4, at, lookAll, folk, rustle, tap, cloth, saveNow, shotB, sndB, thing19, stageB, leaveB, playB, sae, shio, kago, hada, hori, light, toTime, NOW, hideN, eachChoice } from './story-c19b-kit.js';

const [O1, O2, O3] = [P[W.o1], P[W.o2], P[W.o3]];
export const ROKU = ['shio', 'kago', 'hada', 'ha', 'hb', 'hc']; // 塩を ほる 六人（役者の 名前）
const roku = (l, art = '', dir = 'down') => [shio(art, ...l[0], dir), kago(art === '_kuwa' ? '' : art, ...l[1], dir), hada('', ...l[2], dir), hori('a', art === '_kuwa' ? '' : art, ...l[3], dir), hori('b', art === '_kuwa' ? '' : art, ...l[4], dir), hori('c', art === '_kuwa' ? '' : art, ...l[5], dir)];
// 地図の 人（場面の 間は かくす。maps/c19b-people.js）
const O1N = ['shio', 'kago', 'hada', 'ha', 'hb', 'hc', 'okumi', 'haruka_o1', 'shio_a', 'kago_a', 'hada_a', 'ha_a', 'hb_a', 'hc_a', 'sae_a'], O2N = ['sae', 'haruka_o2', 'shio2', 'hori2'], O3N = ['haruka_o3'];

// ───── 2-1 話すと ─────
const [RX, RY] = [O1.arrive.x + 0.5, O1.arrive.y - 0.8], LINE1 = [[20.4, 33.4], [23.9, 33.1], [26.4, 34], [18.4, 34.2], [22.1, 32.6], [28, 33]];
const see1 = lookAll(RX + 0.4, RY - 2.6, folk([RX, RY], [RX - 2, RY + 0.2], [RX + 2, RY + 0.3], [RX + 3.5, RY - 0.4], LINE1[0], LINE1[1]), 'talk');
const kitaScene = () => [
  ...stageB(W.o1, RX, RY, 'up', [...roku(LINE1, '_kuwa'), sp(RX - 2, RY + 0.2, 'up'), no(RX + 2, RY + 0.3, 'up'), hk('', RX + 3.5, RY - 0.4, 'up'), lookAll(RX + 0.6, RY - 0.8, folk([RX, RY], [RX - 2, RY + 0.2], [RX + 2, RY + 0.3], [RX + 3.5, RY - 0.4]), 'talk')], O1N), ...shotB('shio', 5000), pic(), hush(500),
  ...E(SP, 'きらきらだ！', '……らだ', RX - 3.6, RY - 2.2), ['face', 'sp', 'down'], hush(1500), ...E(NO, '何か、いるな。', '……るな', RX + 4.4, RY - 2), ['face', 'no', 'right'], tap, hush(700), owari('るな', RX - 4.2, RY - 1.6), ['face', 'no', 'left'], hush(1500), ...E(NO, 'まねするな。', '……するな', RX + 3.4, RY - 2.6), ['face', 'hk', 'left'], ...E(HN, '結晶だよ。言った事が、残るの。', '……るの', RX + 5, RY - 1.6), hk('_kuchi', RX + 3.5, RY - 0.4, 'left'), hush(2600),
  ['face', 'sp', 'up'], ['face', 'no', 'up'], see1, hush(2200), shio('_te', ...LINE1[0], 'down'), thing19('te', PB.te(5), LINE1[0][0], LINE1[0][1], { lift: 1.9 }), hush(1700), ...gone('te'), shio('', ...LINE1[0], 'down'), hush(1300), ...E(NO, '……静かに、か。', '……にか', RX + 3.8, RY - 2.4), ...['kago', 'ha', 'hb', 'hc'].map((k, i) => ['actor', k, { sprite: ['c19b_kago_warau', 'c19b_hori_a_kata', 'c19b_hori_b_kata', 'c19b_hori_c_kata'][i], x: LINE1[[1, 3, 4, 5][i]][0], y: LINE1[[1, 3, 4, 5][i]][1], dir: 'down' }]), hush(1900),
  fadeOut, ...mark(K.o1), ...leaveB([...ROKU, 'sp', 'no', 'hk'], O1N), saveNow, fadeIn, obj(),
];

// ───── 2-2 手で 話す 人 ─────
const [HX, HY] = [23, 32.6], LINE2 = [[21.4, 31.2], [25.6, 31.6], [27.2, 32.6], [19.6, 32.2], [18.4, 33.6], [28.6, 33.8]], WHO2 = [...ROKU, 'sp', 'no', 'hk', 'te', 'wa'];
const see2 = lookAll(HX, HY - 0.6, folk([HX, HY], LINE2[0], LINE2[1], [HX - 1.9, HY + 0.9], [HX + 2.4, HY + 0.7], [HX + 0.2, HY + 1.1], LINE2[3], LINE2[2]), 'talk');
const teScene = () => [
  ...stageB(W.o1, HX + 0.2, HY + 1.1, 'up', [...roku(LINE2), sp(HX + 2.4, HY + 0.7, 'up'), no(HX - 1.9, HY + 0.9, 'up'), hk('', HX + 3.4, HY + 1.4, 'up'), see2], O1N), hush(1100), shio('_wan', HX - 1.9, HY - 0.5, 'down'), thing19('te', PB.te(1), HX - 1.9, HY - 0.5, { lift: 1.9 }), hush(600), ...S('手', '{t1}を、どうぞ。'), ...gone('te'), thing19('wa', PB.wan, HX - 1.5, HY + 0.5, { lift: 0.5 }), shio('', HX - 1.9, HY - 0.5, 'down'), hush(500), sfx('c18c_cha'), hush(1200), ...gone('wa'), ['face', 'no', 'down'], hush(700), ['face', 'no', 'up'], hush(800),
  mv('sp', HX + 0.4, HY - 0.3, 1.6), ['face', 'sp', 'left'], hush(1200), thing19('te', PB.te(2), HX + 0.4, HY - 0.3, { lift: 1.6 }), tap, ['shake'], hush(1700), ...gone('te'), hush(800), ['face', 'shio', 'right'], ['face', 'kago', 'left'], ['face', 'ha', 'right'], ['face', 'hc', 'left'], hush(1300),
  shio('_warau', HX - 1.9, HY - 0.5, 'right'), ...['kago', 'ha', 'hb', 'hc'].map((k, i) => ['actor', k, { sprite: ['c19b_kago_warau', 'c19b_hori_a_kata', 'c19b_hori_b_kata', 'c19b_hori_c_kata'][i], x: LINE2[[1, 3, 4, 5][i]][0], y: LINE2[[1, 3, 4, 5][i]][1], dir: 'down' }]), hada('_hara', ...LINE2[2], 'left'), oto('肩が、ふるえ出す。\n音は、一つも、しない。'), hush(3600), act('sp', 'c9a_spica', HX + 0.4, HY - 0.3, 'down', { lift: 0.08 }), hush(260), act('sp', 'c9a_spica', HX + 0.4, HY - 0.3, 'down'), hush(260), act('sp', 'c9a_spica', HX + 0.4, HY - 0.3, 'down', { lift: 0.08 }), hush(260), act('sp', 'c9a_spica', HX + 0.4, HY - 0.3, 'down'), hush(1300),
  // 布の かかった 結晶
  mv('kago', 27.6, 31, 1.6), ['look', 28.6, 29.6], thing19('nu0', PB.nunok, 28.4, 29.6), thing19('nu1', PB.nunok, 30.2, 29.9), thing19('nu2', PB.nunok, 26.6, 29.5), hush(900), kago('_mekuru', 27.6, 30.5, 'right'), cloth, hush(600), owari('はっくしょん', 28.4, 29), sndB('kushami'), hush(1500), cloth, kago('', 27.6, 30.5, 'left'), hush(900), oto('布の下で、まだ、\n小さく、鳴っている。'), sndB('kushami'), hush(900), sndB('kushami'), hush(700), see2, ['face', 'shio', 'left'], hush(2200),
  fadeOut, ...mark(K.o2), ...leaveB([...WHO2, 'nu0', 'nu1', 'nu2'], O1N), fadeIn, obj(),
];

// ───── 2-3 残り足 ─────  最初の 印の 石（17,33）→ 戸（22〜23,26）・板（31,30）。八秒が 終わるまで 板に いる
const [MX, MY] = [17.5, 33.9], [DX, DY] = [22.6, 28.3], [IX, IY] = [31.5, 30.9], seeM = [['look', 24, 31.4]];
const walk = (id, base) => [['move', id, [[DX, DY]], { speed: 4.4 }], hush(700), ['face', id, 'left'], hush(380), ['face', id, 'down'], rustle, hush(620)];
const ashiScene = () => [
  ...stageB(W.o1, 20.6, 35.4, 'up', [no(MX - 1.8, MY + 0.8, 'right'), sp(18.2, 36.1, 'up'), hk('', 23, 36.1, 'up'), ['look', MX + 1, MY - 0.6]], O1N), hush(1000), mv('no', MX, MY, 2.2), sndB('rin'), hush(700), ...seeM, ...walk('no'), ['move', 'no', [[IX, IY]], { speed: 4.6 }], playB((p, w, s) => p.demo?.(w, s, 1500)), sndB('ita'), hush(1500), ['move', 'no', [[DX + 0.6, DY + 0.2]], { speed: 4.6 }], hush(600), tap, hush(900),
  sndB('rin'), act('gn', 'gold19:nocto', MX, MY, 'up', { shadow: false }), hush(700), ...['gn'].flatMap((g) => walk(g)), ['face', 'no', 'left'], ['move', 'gn', [[IX, IY]], { speed: 4.6 }], playB((p, w, s) => p.demo?.(w, s, 3600)), sndB('ita'), hush(700), mv('no', DX, 27.6, 2), ['face', 'no', 'down'], lookAll(23.6, 31.6, folk([DX, 27.6], [20.6, 35.4], [18.2, 36.1], [23, 36.1], [20.6, 36.4]), 'talk'), hush(700), ...E(SP, '背中、かいた。', '……いた', 17.6, 31.6), ...E(NO, '……そこは、要らないだろう。', '……ろう', 26.4, 29.2), ...N('印の石から、八秒。\n同じ道を、残り足が、もう一度歩く。'),
  fadeOut, ...mark(K.o3), ...leaveB(['no', 'gn', 'sp', 'hk'], O1N), fadeIn, obj(),
];
const yukaEvent = (x) => (x.flag(K.o4) && !x.flag(K.yuka) ? [...N('うすい床は、残り足しか、乗れない。\n通った後だけ、少しの間、固くなる。'), ...mark(K.yuka)] : []);

// ───── 3-1 石の 人 → 3-2 少し、ずらす ─────  日の 暮れる 頃
const [SX, SY] = [O2.ishi.x + 0.5, O2.ishi.y + 0.84], [QX, QY] = [SX - 1, SY + 0.02], [FX, FY] = [35.4, 43.7], BACKS = [[31.6, 41.2], [30.2, 42.6], [29, 44], [33, 40.4], [30.6, 45.2], [28.4, 41.6]];
const seeS = lookAll(FX + 1.6, FY - 1.3, folk([QX, QY], [SX, SY], [FX, FY], [FX + 1.7, FY - 0.3], [FX - 1.8, FY + 0.4]), 'talk'), WHOS = [...ROKU, 'sae', 'sp', 'no', 'hk', 'te', 'nn'];
const ishiScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.o2, FX, FY, 'right'], ...light('dusk'), ...hideN(O2N.map((k) => `c19b_${k}`)), ...roku(BACKS, '', 'right'), sae('', QX, QY, 'right'), thing19('nn', PB.nuno, SX, SY + 0.02, { lift: 0.45 }), sp(FX - 1.8, FY + 0.4, 'right'), no(FX - 0.6, FY + 1.5, 'right'), hk('', FX + 1.7, FY - 0.3, 'right'), lookAll(31.4, 42.6, folk(BACKS[0], BACKS[1], BACKS[2], [FX, FY]), 'talk'), fadeIn, hush(1500), rustle, hush(700), tap, hush(900), ...['shio', 'kago', 'hada', 'ha', 'hb', 'hc'].map((k) => ['face', k, 'left']), hush(1100), ...roku(BACKS, '_senaka', 'left'), hush(1600), seeS, hush(1500), sae('_nuno', QX, QY, 'right'), cloth, ...gone('nn'), hush(1100), sae('_mimi', QX, QY, 'right'), hush(1200), ...shotB('mimi', 6000), pic(), hush(500),
  mv('hk', FX + 2.4, FY - 0.6, 1.2), ['face', 'hk', 'right'], ...E(HN, 'あの、穴を、', '……なを', SX + 0.8, SY - 1.6), owari('……なを', SX - 3.4, SY - 1.8), hk('_kuchi', FX + 2.4, FY - 0.6, 'right'), hush(3400), hk('_musubu', FX + 2.4, FY - 0.6, 'right'), ['face', 'sae', 'left'], hush(1600), tap, hush(900), hk('_musubu', FX + 2.4, FY - 0.6, 'down'), hush(1300), hk('_te', FX + 2.4, FY - 0.6, 'up'), hush(2200), sae('', QX, QY, 'left'), hush(1700), ['face', 'sae', 'up'], sndB('hikaru'), hush(1100), ['face', 'sae', 'down'], sndB('hikaru'), hush(1000), ['face', 'sae', 'right'], hush(1700), hk('', FX + 2.4, FY - 0.6, 'right'), hush(700), ['face', 'hk', 'down'], hush(700), ['face', 'hk', 'right'], hush(1100),
  // 3-2
  sae('_te', QX, QY, 'up'), ['look', 33, 34], hush(1700), ['look', 27, 26], hush(2600), seeS, hush(900), sae('', QX, QY, 'right'), hush(3000), sae('_osu', QX, QY, 'right'), sndB('zuru'), ...shotB('zurasu', 4000), pic(), hush(500), sae('_sit', QX + 0.25, QY - 0.55, 'down'), rustle, hush(1500),
  eachChoice(['いっしょに聞く', '外で待つ'],
    [pic('cut_f_mimi'), sndB('ishi'), hush(4400), ['voice18', '鼻歌。鍋の、ふたの音。\nだれかが、笑いかけて、やめる。', { note: 'side' }], hush(5600), pic()],
    [pic('cut_f_mimi', { far: 1 }), hush(10000), pic()]),
  hush(900), sae('_nuno', QX, QY, 'down'), cloth, hush(1500), cloth, hush(1300), sae('', QX, QY, 'down'), rustle, hush(1700), lookAll(33.4, 42.6, folk([QX, QY], [FX, FY], BACKS[0], BACKS[3], BACKS[1]), 'talk'), hush(1200), sae('_te', QX, QY, 'left'), sndB('pan'), hush(500), owari('ぱん', SX - 1.4, SY - 1.8), hush(700), ...roku(BACKS, '', 'right'), hush(1300), rustle, tap, hush(1500),
  fadeOut, ...mark(K.o4), ...leaveB(WHOS, O2N), NOW, ['bgm', 'resume'], saveNow, fadeIn, obj(),
];
const ishiEvent = (x) => {
  const f = x.flag; if (!f(K.o1) || f(K.o4)) return []; if (f('@tomosu') || f('@night')) return ishiScene(); // 夕方か 夜は すぐ
  const s = x.here?.s, line = s && s.x < 30; return [['look', O2.koshi.x + 2, O2.koshi.y], hush(1500), ['choice', '', ['日が暮れるまで、待つ', 'まだ歩く'], [ishiScene(), line ? [fadeOut, ['look'], ['teleport', W.o2, O2.arrive.x + 0.5, O2.yuka.y + 3.6, 'down'], fadeIn] : [['look']]]]];
};

// ───── 3-3 鳴りやまず ─────
const [GX, GY] = [O3.boss.x + 0.5, O3.boss.y + 0.3], [EX, EY] = [O3.bossStart.x + 0.5, O3.bossStart.y + 0.4], NARI = '鳴りやまず', WHOG = ['na', 'sp', 'no', 'hk'];
const nari = (v = '', o) => act('na', mon18b(C19B_BATTLE.nariyamazu, `${v}@132`, P19.tane), GX, GY, 'down', { shadow: false, front: 1.6, ...o }), seeG = lookAll(GX, GY + 2, [...folk([EX, EY], [EX - 1.8, EY], [EX + 1.8, EY]), [GX - 2.4, GY, 4.6], [GX + 2.4, GY]], 'talk');
const nariCrew = () => [sp(EX - 1.8, EY, 'up'), no(EX + 1.8, EY, 'up'), hk('', EX + 3.2, EY + 0.2, 'up')];
const nariComes = () => [
  ['bgm', null], ...stageB(W.o3, EX, EY, 'up', [...nariCrew(), nari(), ['look', GX, GY]], O3N), sfx('c18a_bell'), hush(500), tap, hush(300), tap, sndB('ichi'), hush(400), sndB('namonai'), hush(3300), seeG, mv('no', EX + 1.6, EY - 0.7, 1.4), hush(1300), nari('~mimi'), sndB('hikaru'), hush(700), sndB('hikaru'), hush(1900), ...S(NARI, '……まねするな。'), ['face', 'no', 'down'], hush(1500), ...S(SP, 'ノクトの声だ。'), ...S(NARI, '……声だ。声だ。\nまねするな。'), ['face', 'no', 'up'], ...S(NO, '先に言ったのは、おれだ。'), ...mark(K.o5),
];
const leaveG = [fadeOut, ...leaveB(WHOG, O3N), ['bgm', 'resume'], ['teleport', W.o3, O3.arrive.x + 0.5, O3.bossTrig.y + 3.4, 'down'], fadeIn];

// ───── 4-1 玉が 二つ ─────  （夕けむりの 島の 7-1 と 同じ 段。susu … 灰で つめが 白い）
export const TAMA = (x2, susu = 0) => [...shotB('tama', x2 ? 9000 : 6000, { n: x2 ? 2 : 1, ...(susu ? { susu: 1 } : {}) }), pic(), hush(900)];
export const tamaHands = (x2, x, y) => (x2 ? [hush(900), hk('_tsume', x, y, 'up'), rustle, hush(3600), rustle, hush(2400)] : [hk('_harisasu', x, y, 'up'), cloth, hush(900), hk('_crouch', x, y, 'up'), hush(1300), rustle, hush(1700), tap, hush(3000), tap, hk('_musubu', x, y, 'up'), hush(1500), tap, hush(1300), hk('_tsume', x, y, 'up'), rustle, hush(2300)]);
const [AX, AY] = [O3.ana.x + 0.5, O3.ana.y + 1.4], RIM = [[14.6, 8.6], [16, 9.6], [17.2, 10.6], [13.4, 7.4], [15, 10.6], [12.6, 9.2]], WHOA = [...ROKU, 'sae', 'nn', 'sp', 'no', 'hk'];
const seeA = lookAll(AX - 0.6, AY + 1.2, folk([AX, AY + 1.2], [AX - 3.4, AY + 1.5], [AX + 1.7, AY + 2.4], [AX - 1.6, AY + 2.4], [AX + 2.9, AY + 1.2]), 'talk');
const tamaScene = (x2) => [
  ['bgm', null], ...stageB(W.o3, EX, EY, 'up', [...nariCrew(), nari('~tome'), seeG], O3N), hush(1100), ...[0, 1, 2].flatMap(() => [sndB('hikaru'), hush(700)]), sfx('c18a_exhale'), ['move', 'na', [[GX, GY, -1.4]], { speed: 0.6, keepDir: true }], ...gone('na'), hush(1200),
  fadeOut, ...gone('sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.o3, AX + 1.7, AY + 2.4, 'up'], thing19('nn', P19.nuno, AX, AY - 0.1), ...roku(RIM, '', 'right'), sae('', AX - 6.4, AY + 2.2, 'right'), no(AX + 2.9, AY + 1.2, 'left'), sp(AX - 1.6, AY + 2.4, 'up'), hk('', AX, AY + 1.6, 'up'), lookAll(17.4, AY + 2.6, folk([AX, AY + 1.6], RIM[0], RIM[1], [AX - 6.4, AY + 2.2]), 'talk'), fadeIn, hush(1700), mv('sae', AX - 3.4, AY + 1.5, 1.1), ['face', 'sae', 'right'], seeA, hush(900), hk('_crouch', AX, AY + 0.9, 'up'), rustle, hush(1500), sfx('c18a_exhale'), hush(1300), ...tamaHands(x2, AX, AY + 0.9), ...TAMA(x2),
];
// ───── 4-2 順番 ─────  せりふなし・曲なし。67秒（絵 cut_f_kaeru の 秒の 表）。音を 切って いる 人にも わかる ように、大事な 音の 所だけ、短い 字
const at19 = (l) => { let t = 0; return l.flatMap(([s, k, n]) => { const w = Math.round((s - t) * 1000); t = s; return [...(w > 0 ? [hush(w)] : []), ...(k ? [k.startsWith('c18') ? sfx(k) : sndB(k)] : []), ...(n ? [oto(n)] : [])]; }); }; // [秒, 音, 字]
const kaeruScene = () => [['bgm', null], pic('cut_f_kaeru'), ...at19([[0, 'c18a_inhale'], [4, 'c18a_bell'], [9, 'yuki'], [14, 'ichi', '市の声。いくつも。'], [20, 'kiteki'], [25, 'kazoe', '数え歌。四つまで。'], [30, 'namonai', '戸。はし。だれかの、せき。'], [42, 'kushami'], [45, 'ishi_mijika', '鼻歌。鍋の、ふたの音。'], [51, 'hikaru'], [56, '', '何も、鳴らない。'], [67, '']]), fadeOut, ...mark(K.shizuka), pic(), ...gone(...WHOA), saveNow];
// ───── 4-3 三度目 → 4-4 島の 名 ─────
const [ZX, ZY] = [AX - 3.4, AY + 1.5], BEHIND = [[ZX - 1.8, ZY + 1.4], [ZX - 3.2, ZY + 0.6], [ZX - 0.6, ZY + 2.4], [ZX - 4, ZY + 1.9], [ZX - 2.4, ZY + 2.8], [ZX - 4.8, ZY + 0.9]], seeZ = lookAll(ZX + 0.6, ZY + 0.8, folk([ZX, ZY], BEHIND[0], BEHIND[1], [AX, AY + 1.6], BEHIND[2], [AX + 1.7, AY + 2.4]), 'talk');
const [WX, WY] = [O1.arrive.x + 0.5, O1.arrive.y - 1.6], ROW4 = [[WX - 3.4, WY - 1.2], [WX - 4.8, WY - 0.5], [WX + 4.4, WY - 1.1], [WX - 5.6, WY + 0.5], [WX + 5.6, WY - 0.3], [WX + 6.6, WY + 0.6]]; // 右の 三人は、前へ 出る ハルカと 重ならない 所
const naniScene = (x2) => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.o3, AX + 1.7, AY + 2.4, 'left'], ...hideN(O3N.map((k) => `c19b_${k}`)), ...roku(BEHIND, '', 'right'), sae('', ZX, ZY, 'right'), no(AX + 2.9, AY + 1.6, 'left'), sp(AX - 1, AY + 3.2, 'left'), hk('', AX, AY + 1.6, 'left'), seeZ, fadeIn, hush(1500), sae('_kuchi', ZX, ZY, 'right'), sfx('c18a_exhale'), hush(1100), sae('', ZX, ZY, 'right'), hush(1200), sae('_kuchi', ZX, ZY, 'right'), sfx('c18a_exhale'), hush(1000), sae('_te', ZX, ZY, 'down'), hush(1400), sae('', ZX, ZY, 'up'), hush(600), ...shotB('nani', 5000), pic(), ...S(IS19, '……なあに。'), hush(6000), ['face', 'sae', 'down'], hush(1800), sae('_warau', ZX, ZY, 'down'), sndB('warau'), hush(1100), sae('_kuchi', ZX, ZY, 'down'), hush(1500), shio('_kushami', ...BEHIND[0], 'right'), hush(1400), sndB('kushami'), ...S(SI, 'はっ……くしょん。'), ...['kago', 'hada', 'ha', 'hb', 'hc', 'shio'].map((k) => ['face', k, 'up']), hush(3000), shio('', ...BEHIND[0], 'up'), hush(700), ...S(SI, '…………一回だ。'), ['bgm', M.oto, { level: 0.5 }], hush(2600),
  // 4-4
  fadeOut, ...gone(...WHOA), ['guestHide', true], ['teleport', W.o1, WX, WY + 1, 'up'], toTime('morning'), NOW, ['bgm', M.oto, { level: 0.5 }], ...hideN(O1N.map((k) => `c19b_${k}`)), ...roku(ROW4, ''), sae('', WX - 1.8, WY - 0.9, 'down'), sp(WX + 0.3, WY - 0.6, 'left'), no(WX + 2, WY + 0.9, 'up'), hk('', WX + 3.4, WY + 0.8, 'left'), ['look', 13.4, 29.6], fadeIn, sfx('c18c_kaze'), hush(3400), lookAll(WX, WY - 0.2, folk([WX - 1.8, WY - 0.9], [WX + 0.3, WY - 0.6], [WX, WY + 1], [WX + 2, WY + 0.9], ROW4[0], ROW4[2]), 'talk'), hush(1200), ...S(SP, 'この島、名前、なんていうの。'), ['face', 'shio', 'left'], ['face', 'kago', 'right'], ['face', 'hc', 'left'], hush(2400), ...S(IS19, '……なあに？'), prop19('zu'), rustle, ...shotB('chizu', 3600, { name: 'なあに' }), pic(), ...S(SP, '『なあに』。書けた。'), ...gone('zu'), sae('_te', WX - 1.8, WY - 0.9, 'down'), hush(1500), sae('', WX - 1.8, WY - 0.9, 'down'), hush(700), ...S(NO, 'いいのか。'), ...S(IS19, '……いい。'), hush(2000), sae('_mune', WX - 1.8, WY - 0.9, 'right'), ...S(SA, 'サエ。'), mv('hk', WX + 1.2, WY - 0.9, 1.5), ['face', 'hk', 'left'], ...S(HN, '……ハルカ。'), sae('_musubu', WX - 1.8, WY - 0.9, 'right'), hush(2600), hk('_musubu', WX + 1.2, WY - 0.9, 'left'), hush(1500), sae('_te', WX - 1.8, WY - 0.9, 'right'), hush(1700),
  fadeOut, ...mark(C.oto), ...leaveB([...ROKU, 'sae', 'hk', 'sp', 'no'], [...O1N, ...O2N, ...O3N]), ['bgm', 'resume'], saveNow, fadeIn, obj(),
];
function prop19(id) { return thing19(id, 'c18x_chart', WX + 0.1, WY + 0.1); }
const nariEvent = (x) => {
  const f = x.flag, x2 = f(C.kemuri); if (f(C.oto) || !f(K.o4)) return []; if (f(K.shizuka)) return naniScene(x2); if (f(C.otoBoss)) return [...tamaScene(x2), ...kaeruScene(), ...naniScene(x2)];
  return [...(f(K.o5) ? [['bgm', null], ...stageB(W.o3, EX, EY, 'up', [...nariCrew(), nari('~mimi'), seeG], O3N)] : nariComes()), ask([...fight18b(C19B_BATTLE.nariyamazu), ['flag', C.otoBoss], ['sync'], saveNow, ...tamaScene(x2), ...kaeruScene(), ...naniScene(x2)], leaveG)];
};

const once = (need, k, scene) => (on) => Object.assign(on((x) => (x.flag(need) && !x.flag(k) ? scene(x) : [])), { late: scene });
export const otoScripts = (on) => ({
  c19b_oto_event: once(C.start, K.o1, kitaScene)(on), c19b_te_event: once(K.o1, K.o2, teScene)(on), c19b_ashi_event: once(K.o2, K.o3, ashiScene)(on), c19b_yuka_event: on(yukaEvent),
  c19b_ishi_event: Object.assign(on(ishiEvent), { late: ishiScene }), c19b_nari_event: Object.assign(on(nariEvent), { late: () => [...tamaScene(false), ...kaeruScene(), ...naniScene(false)] }),
});
export const OTO_STORY = ['c19b_oto_event', 'c19b_te_event', 'c19b_ashi_event', 'c19b_ishi_event', 'c19b_nari_event'];
export const OTO_TARGETS = { [OB.oto1]: [{ ...at(W.o1, { x: 22, y: 30 }), unless: K.o3 }, at(W.o2, { x: O2.sae.x - 3, y: O2.sae.y + 2 })], [OB.oto2]: [at(W.o3, { x: 22, y: O3.bossTrig.y })] };
export const OTO_TALK = { [OB.oto1]: T4('印の石を、順にたどる。', '残り足が、まねして来る。', 'うすい床は、割れますよ。', '下に落ちても、平気だよ。'), [OB.oto2]: T4('あの人が、指した方だ。', '音が、いっぺんに鳴ってる。', '準備を、しておきましょう。', 'ノクトの声、しなかった？') };
