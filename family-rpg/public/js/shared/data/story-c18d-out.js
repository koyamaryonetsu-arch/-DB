// 第6部 第1章 第4幕の 台本 3（物語の 係）: 4 わたしが、閉じました・5 出口へ ※ ネタバレ注意（docs/part6/serifu-c18d.txt）
//   4（K.shut）→ 5-1（K.out）→ 5-2（C.told）は つづけて。切れた 時は、町・しおり場の どこに いても 続きから（deru）
//   ★ 4 は 曲 無し・間を けずらない。立つ 所は 1人ずつ（20秒 選ばない 人は「ここにいる」）。選んだ 後、だれも 何も 言わない。ノクトと スピカは 動かない
import { TN, ED } from '../maps/c18d-spots.js';
import { C18D_OBJ as OB } from './c18d-objective.js';
import { standWhere } from '../world/stand18.js';
import { S, SP, NO, HN, KG, SE, TW, HT, FK, C, K, W3, M, mark, hush, sfx, mv, gone, obj, DAY, NOW, sp, no, hk, man, set, tw, ku, fu, prop, shot, pic, c, fadeOut, fadeIn, hideN, T4, at, lookAll, folk, rustle, tap, cloth, steps, nuno } from './story-c18d-kit.js';

// ───── 広場の 形 ─────  トワが まん中。前に 半円
const [QX, QY] = [TN.square.x + 0.5, TN.stage.y + 3.4], TP = [QX, QY + 1.7], HP = [QX + 4.9, QY + 3.1], ME = [QX + 2.9, QY + 3.2], KP = [QX - 1.2, QY + 5], SEP = [QX + 0.4, QY + 4.2];
const RING = [['tokei', QX - 3.2, QY + 1.2, 'right'], ['nuno', QX - 4.4, QY + 0.6, 'right'], ['arai', QX - 5, QY + 1.6, 'right'], ['narabi', QX - 4.3, QY + 2.4, 'right'], ['haha', QX - 2.6, QY + 3.8, 'up'], ['ko', QX - 1.7, QY + 3.2, 'up'], ['homori', QX + 3.4, QY + 0.3, 'left'], ['kassha', QX + 2.7, QY + 1.2, 'left'], ['mohei', QX + 4.4, QY + 1.1, 'left'], ['mado', QX - 3.4, QY - 0.2, 'right'], ['hatome', QX + 5.3, QY + 2, 'left'], ['nabe', QX + 5.4, QY + 0.4, 'left'], ['ichi', QX - 3.6, QY + 3.3, 'up']];
const TOWNN = ['kassha', 'ichi', 'nabe', 'haha', 'ko', 'ko2', 'hatome', 'homori', 'hi', 'arai', 'nuno', 'tokei', 'narabi', 'mado', 'seto'].map((k) => `c18c_${k}_n`), HIDE = [...TOWNN, 'c18c_seto_a', 'c18d_haruka_d'];
const LK = [QX, QY + 1.4], CAST = [...RING.map(([k]) => k), 'towa', 'kuga', 'seto', 'hk', 'sp', 'no', 'bg'], view = (l, o) => lookAll(...LK, folk(...l), 'talk', o);
const T = [QX, QY], NEAR = view([T, TP, ME, [QX + 2.7, QY + 1.2], [QX - 3.2, QY + 1.2], KP]);
const square = (tk = [RING[0][1], RING[0][2]]) => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W3.town, ...ME, 'up'], DAY, ...hideN(HIDE), ...RING.map(([k, x, y, d]) => (k === 'tokei' ? man(k, ...tk, tk[1] === RING[0][2] ? d : 'up') : man(k, x, y, d))), prop('bg', 'kaban', tk[0] - (tk[1] === RING[0][2] ? 0.35 : 0), tk[1] + 0.03, { lift: 0.4 }), ku('', ...KP, 'up'), set('_hi', ...SEP, 'up'), hk('', ...HP, 'left'), sp(QX + 1.8, QY + 2.3, 'up'), no(QX + 3.2, QY + 2.4, 'up'),
];
const bow = (l) => l.map((k) => { const r = RING.find((q) => q[0] === k); return man(k, r[1], r[2], r[3], '_rei'); }), stand = (l) => l.map((k) => { const r = RING.find((q) => q[0] === k); return man(k, r[1], r[2], r[3]); });
// 立つ 所（1人ずつ）: 時計を 直す 人の 横・トワの 横・ハルカの 横・ここ
const SLOTS = [[[TP[0] - 1, TP[1] + 0.1], [TP[0] + 1, TP[1] + 0.3], [TP[0] - 1.9, TP[1] + 0.4], [TP[0] - 1.1, TP[1] + 1], [TP[0] - 2, TP[1] - 0.5], [TP[0] - 0.2, TP[1] + 1.2]], [[QX + 1.1, QY + 0.1], [QX - 1.1, QY + 0.1], [QX + 1.9, QY - 0.5], [QX - 1.9, QY - 0.5], [QX + 0.8, QY - 0.9], [QX - 0.8, QY - 0.9]], [[HP[0] + 1, HP[1] + 0.2], [HP[0] - 0.4, HP[1] + 1.2], [HP[0] + 1.6, HP[1] - 0.6], [HP[0] + 0.6, HP[1] + 1.2], [HP[0] - 1.4, HP[1] + 1.2], [HP[0] + 1.5, HP[1] + 1.2]], null];
const closedScene = () => [
  ...square(), tw('', QX + 0.2, QY - 2.2, 'down'), ['look', QX, QY + 1], fadeIn, hush(2300), mv('towa', ...T, 0.9), ['face', 'towa', 'down'], cloth, NEAR, hush(3000), ...S(TW, 'お早うございます。'), ...bow(['homori', 'narabi', 'arai', 'nabe']), hush(1500), ...stand(['homori', 'narabi', 'arai', 'nabe']), hush(700), ...S(TW, '出口を、閉じたのは、わたしです。'), hush(3000), ...S(TW, 'みな、落ちたと、思いました。', '残った子が、九人、いました。'), ...shot('ashi', 7000), pic(), hush(500), ...S(TW, 'わたしが、閉じました。', '四十四人が、着いていました。'), tw('_fukai', ...T, 'down'), hush(6000),
  // 4-3 知ってたよ
  tw('', ...T, 'down'), tap, hush(700), tap, hush(900), ...S(FK.kassha, '知ってたよ、おかみ。'), hush(3000), ...S(FK.kassha, 'わしらも、頼んだんだ。\n閉めてくれ、ってな。'), ['face', 'homori', 'down'], cloth, hush(1900), ...S(FK.kassha, '……言わなかったなあ。\n四十年も。'), ['face', 'kassha', 'up'], ['face', 'homori', 'down'], hush(800), ['face', 'hatome', 'up'], hush(1200), ['face', 'hatome', 'left'], ...S(HT, '……ぼくは、聞いていません。'), ['face', 'homori', 'right'], hush(3000), ['face', 'homori', 'down'], ...S(FK.ko, 'おかみ、悪い事したの？'), ['face', 'haha', 'right'], hush(1200), ['face', 'haha', 'up'], rustle, hush(1800), ...S(FK.haha, '……今、考えてるの。'), hush(1500),
  // 4-4 三十年
  sfx('c18a_rin'), ['move', 'bg', [[TP[0] - 1, TP[1] + 0.33], [TP[0], TP[1] + 0.03]], { speed: 2, nowait: true }], ['move', 'tokei', [[TP[0] - 1, TP[1] + 0.3], TP], { speed: 2 }], ['face', 'tokei', 'up'], hush(700), ...S(FK.tokei, 'うちのは、三十年前に、着いてた。'), ...S(TW, 'はい。'), ...S(FK.tokei, '止まった時計を持って、\n三十年、待ってた。'), ...S(TW, 'はい。'), ...S(FK.tokei, '九億、四千六百万秒だ。'), hush(1700), ...S(TW, 'はい。'), hush(900), ...S(KG, 'びんは、おれのたなに、あった。', '知ってて、置いてた。'), ['face', 'haha', 'left'], mv('ko', QX - 2.4, QY + 3.2, 1.4), ['face', 'ko', 'right'], mv('seto', QX + 1.1, QY + 4.4, 1.4), ['face', 'tokei', 'down'], hush(1800), ['face', 'tokei', 'up'], hush(2200), ...S(FK.tokei, '……どっちに、どなればいい。'), ...S(TW, 'わたしに。'), ...S(KG, 'おれだ。'), hush(4000), ...S(FK.tokei, '…………三十年だぞ。'), hush(3000), ['face', 'no', 'left'], hush(1100), ['face', 'no', 'up'], hush(900),
  Object.assign(standWhere(['時計を直す人の横', 'トワの横', 'ハルカの横', 'ここにいる'], SLOTS, { look: [LK[0] + 0.6, LK[1] + 0.4] }), { asks: true }), hush(4000),
  // 4-5 じゃあ
  NEAR, mv('ko', QX - 1.6, QY + 2.9, 1.6), ['face', 'ko', 'up'], ...S(FK.ko, 'じゃあ、開くの？'), ...RING.filter(([k]) => k !== 'ko').map(([k, x]) => ['face', k, k === 'tokei' ? 'up' : x < QX ? 'right' : 'left']), hush(4000), ...S(TW, '……開けて来ます。'), hush(900), ...mark(K.shut),
];
// ───── 5-1 セト ─────
const SX = SEP[0], SY = SEP[1];
const setoScene = (from) => [
  ...(from ? [...square(TP), tw('', ...T, 'down'), NEAR, fadeIn, hush(900)] : []), cloth, hush(900), ['move', 'bg', [[QX - 2.5, QY + 1.63]], { speed: 1.4, nowait: true }], ['move', 'tokei', [[QX - 2.2, QY + 1.6]], { speed: 1.4, nowait: true }], ['move', 'kuga', [[QX - 2, QY + 5.2]], { speed: 1.4, nowait: true }], mv('seto', SX, SY, 1.2), ['face', 'seto', 'up'], ['face', 'tokei', 'right'], mv('towa', QX + 0.2, QY + 2.4, 0.9), ['face', 'towa', 'down'], view([[QX + 0.2, QY + 2.4], [SX, SY], ME]), hush(900), ...S(SE, '呼ばれれば、出られます。', '開けずとも。'), hush(1700), ...S(TW, '人は。', '鳥は、だれも、呼びません。'), hush(3000), ...S(SE, '開ければ、また、行きます。', '行けば、また、十七が。'), hush(4000), ...S(TW, 'ええ。'), hush(5000), ['move', 'seto', [[SX - 1.1, SY]], { speed: 0.35, keepDir: true }], hush(900),
  prop('ts', 'tsutsumi', SX - 0.4, SY + 0.5, { lift: 0.3 }), cloth, hush(700), ...S(SE, 'お昼で、ございます。', '……こげて、おります。'), mv('no', SX + 0.9, SY - 0.4, 1.8), ['face', 'no', 'left'], ...gone('ts'), hush(500), ['face', 'sp', 'down'], ...S(SP, '一つ、多いよ。'), ...S(SE, '数を、まちがえました。'), hush(900), set('_kesu', SX - 1.1, SY, 'down'), hush(1900), set('_kie', SX - 1.1, SY, 'down'), hush(900), ['move', 'towa', [[SX, SY + 3.4]], { speed: 1, nowait: true }], hush(1200), ['move', 'no', [[SX + 0.8, SY + 3]], { speed: 1.3, nowait: true }], ['move', 'sp', [[SX + 1, SY + 2.2]], { speed: 1.3, nowait: true }], ...steps(3, 520), lookAll(QX, SY + 0.6, folk([QX - 2.6, QY + 3.8], [SX + 0.8, SY + 3], [SX + 1, SY + 2.2]), 'talk'), hush(2000), ...S(FK.haha, '……お気を付けて。'),
  ...mark(K.out), fadeOut, ...gone(...CAST, 'ts'), ...hideN(HIDE, true), ['look'],
];
// ───── 5-2 町の 外れ ─────
const [FX, FY] = c(ED.fuura), [PX, PY] = c(ED.stop);
const edgeScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W3.edge, PX - 2.6, PY + 1.4, 'right'], DAY, ['bgm', M.nest, { phase: 1 }], ['hideNpc', 'c18d_fuura_e'], fu('', PX + 1.4, PY + 0.2, 'right'), tw('', PX - 3.6, PY - 0.2, 'right'), sp(PX - 0.8, PY + 1.9, 'right'), no(PX - 3.9, PY + 2.2, 'right'), hk('', PX - 1.8, PY - 1.4, 'right'), ['look', 27, 17], fadeIn, hush(2300), ['look', PX - 1, PY + 1], hush(1700), lookAll(PX - 0.8, PY + 0.6, folk([PX + 1.4, PY + 0.2], [PX - 0.8, PY + 1.9], [PX - 3.6, PY - 0.2], [PX - 1.8, PY - 1.4], [PX - 2.6, PY + 1.4]), 'talk'), ...S(SP, '歩いて来たの？'), hush(1700), mv('towa', PX - 0.4, PY + 0.2, 0.8), hush(3200), cloth, mv('sp', PX - 0.7, PY + 1.2, 1.4), ...S(SP, 'これ、この子の足に、付いてたの。'), ['face', 'towa', 'down'], hush(500), ...shot('nade', 5000), ...S(TW, '……最初の年の、ですね。'), pic(), hush(2000), cloth, hush(900), nuno('{n:nuno}って、いうんだよ。'), ...S(TW, '名前が、あるんですか。'), ...S(NO, '……いろいろ、あってな。'), hush(700),
  fu('_aruku', PX + 1.4, PY + 0.2, 'right'), ['move', 'fu', [[FX, FY]], { speed: 0.9 }], fu('_furi', FX, FY, 'left'), ['look', FX - 2, FY + 0.6], hush(1900), ...S(HN, '道、知ってるの。鳥が。'), hush(1700),
  ...mark(C.told), fadeOut, ...gone('fu', 'towa', 'sp', 'no', 'hk'), ['hideNpc', 'c18d_fuura_e', false], ['look'], NOW, ['bgm', 'resume'], fadeIn, obj(),
];
const hirobaEvent = (x) => (x.flag(C.doors) && !x.flag(K.shut) ? [...closedScene(), ...setoScene(false), ...edgeScene()] : []);
const deruEvent = (x) => (x.flag(K.shut) && !x.flag(C.told) ? [...(x.flag(K.out) ? [] : setoScene(true)), ...edgeScene()] : []);

export const outScripts18d = (on) => ({ c18d_hiroba_event: Object.assign(on(hirobaEvent), { late: closedScene }), c18d_deru_event: Object.assign(on(deruEvent), { late: () => [...setoScene(true), ...edgeScene()] }) });
export const OUT18D_STORY = ['c18d_hiroba_event', 'c18d_deru_event'];
export const OUT18D_TARGETS = { [OB.told]: [at(W3.edge, ED.fuura)] };
export const OUT18D_TALK = { [OB.told]: T4('少し先で、待っている。', '歩くの、速いぞ、あいつ。', '止まり木で、呼べるそうです。', 'ほら、こっち見てる。') };
