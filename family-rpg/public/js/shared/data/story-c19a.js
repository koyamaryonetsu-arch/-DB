// 第6部 第2章「ぬい閉じた空」第1幕「根の海」の 台本 1（物語の 係）: 0 二日 ねた 人・1 船出・2 根の 海・まとめ ※ ネタバレ注意（docs/part6/plan-c19.md・serifu-c19a.txt）
//   3 種の 島は story-c19a-tane.js、4 雨の 島は -ame.js、6 帰りと 夜の 声は -kaeri.js、より道は -yori.js、人の 一言・調べる 物は -side.js
//   story-c16bc.js の applyCh16bc から、第1章の あとに まぜる。幕が 閉じて いる 間（open が false）は、どの 台本も [] を 返す
import { UR } from '../maps/c18d-spots.js';
import { C18D_GIFT } from '../maps/c18d-names.js';
import { C19A_BATTLE } from '../maps/c19a-flags.js';
import { P19 } from '../maps/c19a-looks.js';
import { TOYO19, TSUYU19 } from '../maps/c19a-names.js';
import { TOWN_WAY19 } from '../maps/c19a.js';
import { C19A_OBJ as OB } from './c19a-objective.js';
import { hatGift } from './story-c18d-yori.js';
import { mergeBossHints } from './boss-hints.js';
import { ITEMS } from './items.js';
import { taneScripts, TANE_STORY, TANE_TARGETS, TANE_TALK } from './story-c19a-tane.js';
import { ameScripts, AME_STORY, AME_TARGETS, AME_TALK } from './story-c19a-ame.js';
import { kaeriScripts, KAERI_STORY, KAERI_TARGETS, KAERI_TALK } from './story-c19a-kaeri.js';
import { yoriScripts, YORI_STORY } from './story-c19a-yori.js';
import { sideScripts, applySide19a } from './story-c19a-side.js';
import { offFamily, onFamily, S, N, SP, NO, HN, KG, SE, TG, MH, FK, C, C4, K, K4, W, W4, W3, M4, P, mark, hush, sfx, mv, gone, call, obj, DAY, NOW, sp, no, hk, man, set, tw, ku, siro, fu, prop, pic, c, fadeOut, fadeIn, lookAll, folk, rustle, tap, cloth, creak, T4, quietly, saveNow, shot19, snd, thing19, leave19, hideN } from './story-c19a-kit.js';

// ───── 0-1 当番 ─────  うろの 朝。帆の すその 方
const [AX, AY] = [30.5, 29.2], NUI = [['kassha', AX - 2.4, AY - 1.8, 'down'], ['mohei', AX - 0.2, AY - 2.1, 'down'], ['tsugi', AX + 1.2, AY - 1.5, 'left']], TOPN = ['c18d_towa_u', 'c18d_haruka_u', 'c18d_tsugi_u', 'c18d_kuga_u', 'c18d_homori_u', 'c19a_haruka_u', 'c19a_uwagi', 'c18d_nigiri'];
const [TX, TY] = c(UR.towa), HK0 = [TX - 3.2, TY + 0.6], KUG = [TX - 0.4, TY - 1.6];
const nui = sfx('c18c_nui'), hem = lookAll(AX - 0.4, AY - 0.9, folk([AX - 0.2, AY - 2.1], [AX - 2.4, AY - 1.8], [AX + 1.2, AY - 1.5], [AX, AY], [AX + 1.9, AY + 0.2]), 'talk');
const startStage = (more = []) => [fadeOut, ['guestHide', true], ['teleport', W4.top, AX, AY, 'up'], DAY, ['bgm', M4.top, { level: 0.3 }], ...hideN(TOPN), ...more];
const tobanScene = () => [
  ...startStage([...NUI.map(([k, x, y, d]) => man(k, x, y, d, k === 'tsugi' ? '' : '_sit')), prop('su0', 'nuno', AX - 2.2, AY - 1.4), prop('su1', 'nuno', AX, AY - 1.7), sp(AX - 2.3, AY + 0.5, 'up'), no(AX + 1.9, AY + 0.2, 'up'), hem]), fadeIn, hush(900),
  ...[0, 1].flatMap(() => [man('kassha', AX - 2.4, AY - 1.8, 'down'), nui, hush(650), man('kassha', AX - 2.4, AY - 1.8, 'down', '_sit'), hush(550)]), hush(2000), ...S(FK.kassha, '……四十年、綱しか、引いて\nおらんからな。'), rustle, hush(700), ...S(TG, 'モヘイさん。'), ...S(MH, '話しかけるな。今、いい所だ。'), ...S(TG, 'それ、前かけです。'), man('mohei', AX - 0.2, AY - 2.3, 'down'), cloth, ['move', 'su1', [[AX, AY - 1.95]], { speed: 1 }], hush(1500), man('mohei', AX - 0.2, AY - 2.1, 'down', '_sit'), ...S(MH, '……どうりで、動きにくい。'), ...S(SP, 'お店の味が、するかも。'), ...S(NO, '帆だ。食うな。'),
  // 0-2 セトの 番
  hush(600), tap, hush(500), tap, hush(500), tap, set('_hi', AX + 6, AY - 0.4, 'left'), ['look', AX + 1.6, AY - 0.9], mv('seto', AX + 2.6, AY - 1, 1.6), ['face', 'seto', 'left'], hem, ...S(SE, '交代の、お時間で\nございます。'), mv('tsugi', AX + 3.4, AY - 2, 1.6), ['face', 'tsugi', 'left'], ['move', 'mohei', [[AX - 1.2, AY - 2.3]], { speed: 1 }], ['face', 'mohei', 'right'], mv('seto', AX + 0.5, AY - 1.8, 1.1), prop('hi', 'tomo1', AX + 1.3, AY - 1.7), set('_sit', AX + 0.5, AY - 1.8, 'down'), cloth, hush(1300),
  ...[0, 1, 2].flatMap(() => [nui, hush(880)]), ['face', 'kassha', 'right'], ['face', 'mohei', 'right'], nui, hush(880), nui, hush(880), nui, hush(1500), ...shot19('nuime', 4000), pic(), hush(500), cloth, hush(900), rustle, hush(700), ...S(SE, 'お昼は、下に、ございます。'), ...gone('hi'), set('_hi', AX + 0.5, AY - 1.8, 'right'), ['move', 'seto', [[AX + 2.6, AY - 0.9], [AX + 5.6, AY - 0.6]], { speed: 1.7, nowait: true }], ...[0, 1, 2, 3, 4].flatMap(() => [tap, hush(480)]), hush(1200), ...gone('seto'), mv('tsugi', AX + 1.2, AY - 1.6, 1.2), ['face', 'tsugi', 'down'], hush(1500), ['face', 'tsugi', 'right'], hush(1900), ...S(FK.kassha, '……わしの番は、もう、\nいいんじゃないか。'),
  // 0-3 トワの 手
  fadeOut, ...gone('kassha', 'mohei', 'tsugi', 'su0', 'su1', 'sp', 'no'), ['guestHide', true], ['teleport', W4.top, TX - 1.6, TY + 2.1, 'up'], tw('_nemuru', TX, TY, 'left'), prop('uw', 'uwagi', TX - 0.4, TY + 0.1, { lift: 0.15 }), ku('', ...KUG, 'down'), hk('', ...HK0, 'right'), sp(TX - 3.8, TY + 2, 'up'), no(TX + 0.7, TY + 2.3, 'up'), lookAll(TX - 1.4, TY + 0.5, folk([TX, TY], KUG, HK0, [TX - 3.8, TY + 2], [TX - 1.6, TY + 2.1]), 'talk'), fadeIn, hush(1500), ...S(KG, '二日だ。まだ、ねる。', '三日目には、起きる。\n……腹が、へるからな。'), ...shot19('te', 5000), pic(), hush(400), ...S(SP, 'まだ、ぬってる。'), mv('hk', TX - 1.1, TY + 0.4, 1.4), hk('_crouch', TX - 1.1, TY + 0.4, 'right'), rustle, hush(900), thing19('kr', P19.shinobu, TX - 0.5, TY + 0.6), ...shot19('te', 5600, { cloth: 1 }), pic(), hush(400), ...S(NO, '何針目だ。'), ...S(HN, '数えてない。'), hush(1500), ...S(HN, '……二百と、ちょっと。'), hush(2200), hk('_harisasu', TX - 1.1, TY + 0.4, 'left'), rustle, hush(900), hk('', TX - 1.1, TY + 0.4, 'down'), hush(400), ...S(HN, '舟、あるんだって。町の、下に。'),
];
const WHO0 = ['towa', 'uw', 'kuga', 'hk', 'sp', 'no', 'kr'], end0 = (f) => [fadeOut, ...gone(...WHO0), ...hideN(TOPN, true), ['look'], NOW, ['bgm', 'resume'], ...(f ? mark(K.neta) : []), ['teleport', W4.top, TX - 3.5, TY + 2.4, 'down'], ...(f ? [saveNow] : []), fadeIn, ...(f ? [obj()] : [])];
const sita = (x) => { // 0 の 前: まだ もらって いない 品が あれば、先に
  const f = x.flag; if (!f(C4.act4) || f(K.neta)) return [];
  if (f(K4.sall) && !x.c?.flags?.[C18D_GIFT.su] && ITEMS.c18df_su) return [hatGift()];
  return [...tobanScene(), ['choice', '', ['行く', '準備をしてから'], [[...S(HN, '……音、立てないでよ。'), ...end0(true)], end0(false)]]];
};

// ───── 1 船出 ─────  船着き場
const D = P[W.dock], [BX, BY] = [D.boat.x + 1, D.boat.y + 0.9], [KX, KY] = c(D.kuga, 0.5, 0.84), [ME0, ME1] = [13, 12.2], DH = ['haruka_d', 'kuga', 'fune'], SPD = [10.6, 12.6], NOD = [11.7, 13.5], HKD = [14.9, 12.5];
const dockLook = lookAll(12.2, 12.4, folk([KX, KY], SPD, HKD, [ME0, ME1], [BX, BY + 0.4]), 'talk'), kumu = [snd('kumu'), hush(620)], boat19 = (y = BY) => thing19('fune', P19.boat('down'), BX, y), ride2 = (y) => [thing19('funeb', P19.boat('down', '_b'), BX, y, { front: -1.2 }), thing19('fune', P19.boat('down', ''), BX, y)]; // ride2 … 人が 乗って いる 舟（後ろの ふちと 手前の ふち）
const naga = (hana) => thing19('na', hana ? P19.nagahana : P19.naga, KX + 0.5, KY + 0.05, { lift: 0.45 });
const dockStage = (more = []) => [['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.dock, ME0, ME1, 'down'], ...hideN(DH.map((k) => `c19a_${k}`)), ku('_sit', KX, KY, 'right'), ...more];
const deruScene = () => [
  ...dockStage([boat19(), sp(...SPD, 'down'), no(...NOD, 'down'), hk('', ...HKD, 'down'), dockLook]), ...shot19('dock', 5000), pic(), fadeIn, hush(1500), ...S(NO, '……乗る前から、しずんでるぞ。'), ...S(KG, 'しずんでねえ。\nたまってんだ。'), prop('yu', 'yunomi', KX + 0.6, KY + 0.2), ['move', 'yu', [[NOD[0] - 0.7, NOD[1]]], { speed: 5, keepDir: true }], tap, hush(600), ...S(KG, '四十年分だ。くめ。'), ...gone('yu'),
  ...[0, 1, 2, 3].flatMap(() => kumu), mv('sp', BX - 1.6, 13.75, 2), ['face', 'sp', 'down'], ...kumu, mv('hk', BX + 1.7, 13.75, 2), ['face', 'hk', 'left'], ...[0, 1, 2].flatMap(() => kumu), fadeOut, ...[0, 1, 2].flatMap(() => kumu), fadeIn, hush(700), rustle, naga(false), ...gone('na'), thing19('na', P19.naga, BX - 1.1, BY - 0.6), hush(900), snd('kumu'), hush(1100), ['face', 'sp', 'left'], ['look', KX + 1, KY + 0.6], ['move', 'na', [[KX + 0.6, KY + 0.05, 0.45]], { speed: 2.2, keepDir: true }], hush(3000), dockLook,
  // 1-2 動かない 船
  ['face', 'no', 'left'], ...S(NO, '乗らないのか。'), ...S(KG, '船医が、船に乗らねえで、\n四十年だ。'), ...S(NO, '乗ってただろう。\n船の上の、町に。'), ...S(KG, '動かねえ船は、床だ。'), hush(1900), ku('', KX, KY, 'right'), mv('kuga', KX + 1.6, KY + 1.4, 1.3), ['face', 'kuga', 'right'], tap, ['move', 'fune', [[BX, BY + 0.35]], { speed: 0.5, keepDir: true }], snd('kogu'), hush(1700), ...S(KG, 'けが人を、出すな。\n……出たら、持って来い。'), prop('ts', 'tsutsumi', NOD[0] - 0.5, NOD[1] - 0.2), rustle, hush(700), ...S(NO, '……多くないか。'), ...S(KG, 'ひまだったんだ。'),
  // 1-3 行く、だけ
  fadeOut, ...gone('ts', 'na', 'sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.dock, BX, BY + 0.2, 'down'], ...offFamily(BX, BY), ku('_sit', KX, KY, 'right'), naga(false), ...ride2(BY + 0.4), hk('', BX, BY + 0.3, 'down'), sp(BX - 0.45, BY - 0.1, 'down'), no(BX + 0.45, BY - 0.1, 'down'), lookAll(BX - 1, BY - 0.6, folk([KX, KY], [BX, BY + 0.3], [BX - 0.5, BY]), 'talk'), fadeIn, hush(3000), ...S(SP, '行かないの？'), ...S(HN, '……行くよ。'), hush(3800), ...S(HN, '……行く、だけ言っとく。'), hush(2500), ...S(KG, '……ああ。', '行け。'),
  ...['fune', 'funeb', 'hk', 'sp', 'no'].map((k, i) => ['move', k, [[BX + [0, 0, 0, -0.45, 0.45][i], BY + [4.4, 4.4, 4.3, 3.9, 3.9][i]]], { speed: 1, nowait: true, keepDir: true }]), snd('kogu'), hush(1900), snd('kogu'), hush(1700), ['look', KX + 1, KY + 1], hush(1200), snd('kogu'), hush(2900), pic('white'), hush(1500),
  fadeOut, ...mark(C.start), ...onFamily, ...leave19(['fune', 'funeb', 'hk', 'sp', 'no', 'kuga', 'na'], DH), ['teleport', W.sea, P[W.sea].arrive.x + 0.5, P[W.sea].arrive.y + 0.5, 'up'], pic(), ['bgm', 'resume'], fadeIn, obj(),
];
const startEvent = (x) => (x.flag(K.neta) && !x.flag(C.start) ? deruScene() : []);

// ───── 2 根の 海 ─────  舟の 上。せりふの 間は 舟は 止まって いる
const seaLook = [['look', P[W.sea].arrive.x + 0.5, P[W.sea].arrive.y - 2]];
const umiScene = () => [
  ...shot19('umi', 7000), pic(), hush(500), ...S(SP, '……線、消えないよ。'), ...S(NO, '波が、ないんだ。'), ['look', P[W.sea].arrive.x + 0.5, P[W.sea].arrive.y + 2], hush(2200), ...seaLook, ...S(NO, '迷子には、ならないな。'), ...S(HN, '……ここから先は、知らない。'), hush(1500), ...S(HN, '何。知らない所ぐらい、ある。'),
  ...shot19('yottsu', 5000), pic(), ...S(SP, '右が、いろんな色。\n左が、雨。'), ...S(NO, '後の二つは、もやだな。'), ...S(HN, '見える方から、行く。'), ...mark(K.umi), ['look'], obj(),
];
const umiEvent = (x) => (x.flag(C.start) && !x.flag(K.umi) ? umiScene() : []);

export const C19A_ALL = (on) => ({
  c19a_start0_event: Object.assign(on(sita), { late: tobanScene }), c19a_start_event: Object.assign(on(startEvent), { late: deruScene }), c19a_umi_event: Object.assign(on(umiEvent), { late: umiScene }),
  ...taneScripts(on), ...ameScripts(on), ...kaeriScripts(on), ...yoriScripts(on), ...sideScripts(on),
});
export function c19aScripts(open) {
  const on = (f) => (x) => (open ? quietly(f(x)) : []), all = C19A_ALL(on);
  for (const f of Object.values(all)) if (f.late) { const l = f.late; f.late = (...a) => quietly(l(...a)); }
  return all;
}
export const CH19A_STORY_SCRIPTS = ['c19a_start0_event', 'c19a_start_event', 'c19a_umi_event', ...TANE_STORY, ...AME_STORY, ...KAERI_STORY, ...YORI_STORY];

// ───── 目標の 行き先・道連れの 一言 ─────
const S1 = P[W.sea], tane = { map: W.sea, x: S1.tane[0].x, y: S1.tane[0].y }, ame = { map: W.sea, x: S1.ame[0].x, y: S1.ame[0].y };
export const CH19A_OBJECTIVE_TARGETS = {
  [OB.go]: [{ map: W4.top, npc: 'c19a_haruka_u' }], [OB.neta]: [{ map: W.dock, npc: 'c19a_haruka_d' }, { map: W3.town, ...TOWN_WAY19.hatch }], [OB.start]: [{ map: W.sea, x: S1.arrive.x, y: S1.arrive.y - 4 }], [OB.umi]: [tane, ame], [OB.tane]: [tane], [OB.ame]: [ame], ...TANE_TARGETS, ...AME_TARGETS, ...KAERI_TARGETS,
};
export const CH19A_OBJECTIVE_TALK = {
  [OB.go]: T4('うろへは、ルーラで行ける。', 'ずっと、起きてるらしいぞ。', '静かに、行きましょう。', 'トワさん、まだ、寝てる。'), [OB.neta]: T4('町の、一番下まで下りる。', '舟、ひっくり返ってたって。', '根の間に、板があるそうです。', 'クガさん、先に行ったよ。'), [OB.start]: T4('根の間を、ぬけた先だ。', 'こぐのは、任せろ！', '波が、無いそうです。', '下、見て。根っこ。'), [OB.umi]: T4('どちらからでも、いい。', '色の方か、雨の方か、だな。', 'もやの方は、もどされます。', 'わたしは、どっちも！'),
  [OB.tane]: T4('残りは、色の島だ。', '足の置き場に、気を付けろ。', '種を、一つずつですね。', 'ぴょんって、飛ぶ草ある？'), [OB.ame]: T4('残りは、雨の島だ。', '着がえは、あきらめた。', '左右を、選べる舟です。', 'ねえ、かさ、持ってる？'), ...TANE_TALK, ...AME_TALK, ...KAERI_TALK,
};
export function applyCh19a(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c19aScripts(open)); if (open) applySide19a(SCRIPTS);
  for (const id of CH19A_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
}
// 負けた 後の ヒント（はじめの 文は ここ。戦いの 係が 足して よい）
mergeBossHints({ [C19A_BATTLE.nekosogi]: ['実を、食わせるな。\nあれで、太る。', 'いらない芽を、先につむの。\nそしたら、残りが、早く育つ。', '次に打つ人が、つむと、いいよ。\n力が、わいてたもん。'], [C19A_BATTLE.nagaame]: ['次と、その次だ。\n二つとも、見てから開け。', '雷の時は、ぬれた方が、\nいいんですよ。', 'だれもさしてないと、雷は、\n一番高いのに、落ちるよ。'] }, { retry: { [C19A_BATTLE.nekosogi]: 'c19a_neko_event', [C19A_BATTLE.nagaame]: 'c19a_naga_event' }, who: { [C19A_BATTLE.nekosogi]: NO, [C19A_BATTLE.nagaame]: NO }, say: { [C19A_BATTLE.nekosogi]: [NO, HN, SP], [C19A_BATTLE.nagaame]: [NO, TOYO19, TSUYU19] } });
void N; void siro; void fu; void creak; void call;
