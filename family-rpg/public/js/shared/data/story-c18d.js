// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第4幕「からの巣」の 台本 1（物語の 係）※ ネタバレ注意（docs/part6/plan-c18d.md・docs/part6/serifu-c18d.txt の 場面 0・1）
//   2・3 三軒の 戸と 十六軒は story-c18d-doors.js、4・5 広場と 町の 外れは -out.js、6・7 森は -nest.js、8・9 幹は -trunk.js、10〜13 うろは -top.js、人の 一言・調べる 物・より道は -side.js、しかけは -play.js
//   story-c16bc.js の applyCh16bc から、第3幕の あとに まぜる。幕が 閉じて いる 間（open が false）は、どの 台本も [] を 返す
import { C18_CHAPTER_TITLE } from '../maps/c18a-flags.js';
import { C18D_ACT_TITLE, C18D_BATTLE } from '../maps/c18d-flags.js';
import { TN, OK } from '../maps/c18d-spots.js';
import { C18D_OBJ as OB } from './c18d-objective.js';
import { mergeBossHints } from './boss-hints.js';
import { nestScripts18d, NEST18D_STORY, NEST18D_TARGETS, NEST18D_TALK } from './story-c18d-nest.js';
import { trunkScripts18d, TRUNK18D_STORY, TRUNK18D_TARGETS, TRUNK18D_TALK } from './story-c18d-trunk.js';
import { topScripts18d, TOP18D_STORY, TOP18D_TARGETS, TOP18D_TALK } from './story-c18d-top.js';
import { yoriScripts18d, YORI18D_STORY } from './story-c18d-yori.js';
import { sideScripts18d, applySide18d } from './story-c18d-side.js';
import { S, SP, NO, HN, KG, SE, TW, MH, FK, C, C3, K, W3, M3, mark, hush, sfx, mv, gone, call, obj, DAY, sp, no, hk, man, set, tw, ku, prop, shot, pic, c, fadeOut, fadeIn, free, hideN, lookAll, folk, light, toTime, rustle, tap, cloth, rin, steps, T4, quietly } from './story-c18d-kit.js';
import { doorScripts18d, DOORS18D_STORY, DOORS18D_TARGETS, DOORS18D_TALK } from './story-c18d-doors.js';
import { outScripts18d, OUT18D_STORY, OUT18D_TARGETS, OUT18D_TALK } from './story-c18d-out.js';

export const C18D_TITLE = { chapter: `第1章　${C18_CHAPTER_TITLE}`, act: `第4幕　${C18D_ACT_TITLE}` };
export const c18dTitleSteps = () => [['chapter', C18D_TITLE.chapter, C18D_TITLE.act]];

// ───── 0-1 椀 ─────  二日目の 昼。なべの 前に セト
const [SX, SY] = c(OK.seat), PX = 2.7, PY = 4.7;
const bowls = () => call((run) => Array.from({ length: Math.min(9, run.everyone.length + 3) }, (_, i) => prop(`w${i}`, 'owan', SX - 1 + (i % 5) * 0.5, SY - 1.2 + Math.floor(i / 5) * 0.4, { lift: 0.55 }))); // 人数分（スピカ・ノクトも）と、もう 一つ
const bowlsGone = () => gone(...Array.from({ length: 9 }, (_, i) => `w${i}`));
const bowlScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W3.intowa, SX, SY + 0.2, 'up'], DAY, ['bgm', M3.town, { level: 0.3 }], set('_nabe', PX, PY, 'up'), prop('ke', 'yuge', PX, PY - 1.4), sp(SX - 1.8, SY, 'up'), no(SX + 1.8, SY, 'up'), lookAll(SX - 0.4, SY - 2, folk([PX, PY], [SX - 1.8, SY], [SX + 1.8, SY], [SX, SY + 1.2]), 'talk'), sfx('door'), fadeIn, hush(1500), ...S(SE, 'ご飯の時間です。'),
  mv('seto', PX + 1.2, SY - 2.2, 1.6), ['face', 'seto', 'down'], bowls(), ...steps(3, 360), hush(900), ...S(NO, '……昨日も、こげてたな。'), ...S(SE, '昨日より、うすい色でございます。'), ['face', 'sp', 'right'], hush(900), ...S(SP, 'ほんとだ。茶色になってる。'), ...S(SE, 'おかみは、火を見ずに炊かれます。', 'わたくしは、ずっと見ております。\n……見ていても、こげるのですね。'), hush(1000), mv('seto', PX + 1.6, SY - 2.2, 0.8), ['face', 'seto', 'down'], tap, hush(900),
  ...mark(K.bowl), fadeOut, ...gone('seto', 'ke', 'sp', 'no'), ...bowlsGone(),
];
// ───── 0-2 へたな、ぬい目 ─────  はしごの 下
const [LX, LY] = [TN.ladderOut.x - 1.5, TN.ladderOut.y + 1.4], HB = [LX + 2.6, LY - 1.6], SEWERS = [['homori', LX - 3, LY - 1.4, 'right'], ['mohei', LX - 1.7, LY - 1.8, 'down'], ['nabe', LX - 4.2, LY - 0.6, 'right'], ['kassha', LX - 4.4, LY + 0.8, 'right']], TOWNN = ['c18d_seto_b', 'c18d_haruka_b', ...['nabe', 'ko', 'haha', 'kassha', 'ichi', 'arai', 'mado', 'homori', 'hatome', 'narabi'].map((k) => `c18c_${k}_n`)];
const sewScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W3.town, LX, LY, 'up'], DAY, ['bgm', M3.town, { level: 0.3 }], ...hideN(TOWNN), ...SEWERS.flatMap(([k, x, y, d], i) => [man(k, x, y, d, '_sit'), prop(`nu${i}`, 'nuno', x + (d === 'right' ? 0.3 : 0), y + 0.35)]), hk('_sit', ...HB, 'down'), prop('nh', 'nuno', HB[0], HB[1] + 0.35), sp(LX + 1.6, LY + 0.5, 'left'), no(LX + 1.9, LY + 1.7, 'left'),
  lookAll(LX - 1, LY - 0.8, folk([LX - 1.7, LY - 1.8], [LX - 3, LY - 1.4], HB, [LX, LY], [LX + 1.9, LY + 1.7]), 'talk'), fadeIn, cloth, hush(1500), ...S(FK.homori, 'そこは、少し、もどるんだ。'), ...S(MH, 'もどってるよ。'), ...S(FK.homori, 'もどり過ぎだ。\nもう、初めの所にいる。'), hush(2600), ...S(MH, '……半日、ぬったんだが。'), ['look', HB[0] - 0.8, HB[1] + 0.8], hush(1900),
  free(['屋根をぬう', 'こげた飯を直す', 'ハルカの隣に座る'], [
    [['look', LX - 2, LY - 1], cloth, hush(700), sfx('c18c_nui'), hush(900), sfx('c18c_nui'), hush(500), sfx('c18c_nui'), hush(1300), ['face', 'homori', 'down'], ...S(FK.homori, 'ほう。……ほう。', '明日、ほどくか。')],
    [fadeOut, ...gone('sp', 'no'), ['teleport', W3.intowa, SX, SY - 2.6, 'left'], prop('ke', 'yuge', PX, PY - 1.4), set('', PX + 1.4, PY + 0.6, 'left'), no(PX, PY, 'up'), sp(PX + 1.6, PY + 1.8, 'up'), lookAll(PX + 1, PY + 0.4, folk([PX, PY], [PX + 1.4, PY + 0.6], [PX + 1.6, PY + 1.8]), 'talk'), fadeIn, rustle, hush(700), rustle, hush(700), sfx('c18c_cha'), hush(1500), ...S(SE, 'それは、何という料理で。'), ...S(NO, 'こげた飯の、言い訳だ。'), prop('w0', 'owan', PX + 0.9, PY + 0.9, { lift: 0.5 }), hush(1500), ...S(SE, '……書き留めても、よろしいですか。'), ...mark(K.meshi), fadeOut, ...gone('ke', 'seto', 'no', 'sp', 'w0'), ['teleport', W3.town, LX, LY, 'up'], sp(LX + 1.6, LY + 0.5, 'left'), no(LX + 1.9, LY + 1.7, 'left'), fadeIn],
    [mv('sp', HB[0] - 1.3, HB[1] + 0.2, 2), ['face', 'sp', 'down'], hush(4000), ['face', 'hk', 'left'], ...S(HN, '……何か、聞かないの。'), ['face', 'sp', 'right'], ...S(SP, '聞いていいの？'), ...S(HN, 'だめ。')],
  ], 2),
  // 日が、かたむく
  ...light('dusk'), ['look', LX - 1, LY - 0.6], hush(1300), tap, hush(900), tap, hush(900), ...gone('nu0', 'nu1', 'nu2', 'nu3'), hk('_sit', ...HB, 'down'), ...S(HN, '二日だよ。', 'わたしなら、半日で行って来る。'), ...S(NO, 'びんが、四十本以上だ。重いぞ。'), ...S(HN, '……一本でも、重いよ。'), hk('', ...HB, 'down'), ...gone('nh'), hush(700), sfx('c18d_bin_43'), hush(900), ['face', 'sp', 'down'], ['face', 'no', 'down'], hush(900),
  ...mark(K.sew), fadeOut, ...gone(...SEWERS.map(([k]) => k), 'hk', 'sp', 'no'), ...hideN(TOWNN, true),
];
// ───── 1 かご ─────  町の 入口。曲は 無い（ガラスの 音だけ）
const [GX, GY] = c(TN.hem), LEFT = [['nabe', 0.2], ['arai', 1.3], ['ko', 2.4], ['haha', 3.5], ['mado', 4.6]], RIGHT = [['kassha', 0.2], ['ichi', 1.3], ['homori', 2.4], ['hatome', 3.5], ['narabi', 4.6]], CROWD = [...LEFT, ...RIGHT].map(([k]) => k);
const stand = (l, x, d) => l.map(([k, y]) => man(k, x, GY - 1.1 - y, d)), KUGA = [GX + 1.3, GY + 1.2], bin43 = sfx('c18d_bin_43');
const kagoStage = () => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W3.town, GX, GY - 5.6, 'down'], ...light('dusk'), ...hideN(TOWNN), ...stand(LEFT, GX - 2.8, 'right'), ...stand(RIGHT, GX + 2.8, 'left'), set('', GX + 1.5, GY - 3.2, 'down'), hk('', GX - 1.6, GY - 4.4, 'down'), sp(GX - 1.7, GY - 5.8, 'down'), no(GX + 1.7, GY - 5.8, 'down'),
];
const kagoScene = () => [
  ...kagoStage(), ['look', GX, GY - 1.6], fadeIn, hush(1100), cloth, hush(700), tw('_kago', GX - 0.6, GY + 1.6, 'up'), ku('_kago', ...KUGA, 'up'), hush(500), ...[0, 1, 2, 3].flatMap((i) => [bin43, mv('towa', GX - 0.6, GY + 1 - i * 0.8, 0.9), hush(420)]), ['face', 'towa', 'up'], hush(3000), ['look', GX + 0.8, GY - 1.2],
  ...S(SE, '先生。', 'お上がりの前に、砂を。'), rin, mv('kuga', GX + 1.2, GY + 0.4, 1.2), ku('_suna', GX + 1.2, GY + 0.4, 'left'), ...[0, 1, 2].flatMap(() => [tap, sfx('c18d_suna'), hush(1500)]), prop('sn', 'suna', GX + 1.8, GY + 0.7), sfx('c18d_suna'), hush(4000), ...S(KG, '……四十年分だ。待ってろ。'), ...S(HN, 'わたしより、ひどい。'), hush(900), bin43, hush(1600),
  // 1-2 四十三本（大写し 4秒。札の 名前は うつさない）
  mv('towa', GX - 0.4, GY - 2.4, 1), rin, tw('', GX - 0.4, GY - 2.4, 'up'), prop('kg', 'kago', GX + 0.3, GY - 1.9), cloth, hush(900), ...shot('kago', 4000), pic(), lookAll(GX, GY - 2.4, folk([GX - 0.4, GY - 2.4], [GX + 1.2, GY + 0.4], [GX + 1.5, GY - 3.2], [GX - 1.6, GY - 4.4], [GX - 1.7, GY - 5.8]), 'talk'), ku('', GX + 1.2, GY + 0.4, 'left'),
  ...S(KG, '四十三本。', '一本は、もう、開いてる。'), ['face', 'mado', 'down'], hush(1500), mv('nabe', GX - 2.4, GY - 0.4, 0.8), ['face', 'nabe', 'right'], ...S(FK.nabe, 'おかみ。お、'), hush(2000), ['face', 'towa', 'up'], ['look', GX, GY - 5], hush(3000), lookAll(GX, GY - 2.4, folk([GX - 0.4, GY - 2.4], [GX + 2.8, GY - 0.2], [GX + 1.5, GY - 3.2]), 'talk'), ...S(FK.kassha, '……閉めようか。'), ...S(TW, 'いいえ。'), cloth, hush(900), cloth, hush(700), ...S(TW, '今夜、配ります。'), ...S(SE, 'では、手分けをいたしましょう。'), ...S(TW, 'わたしが、配ります。'), set('_rei', GX + 1.5, GY - 3.2, 'left'), hush(900), mv('seto', GX + 2, GY - 3.6, 0.9), hush(1000), ...S(SE, '……ご飯が、ございます。'), ...S(TW, '後で、いただきます。'),
  ['face', 'hk', 'down'], ['look', GX - 0.6, GY - 2.2], hush(1900), lookAll(GX - 0.6, GY - 3.6, folk([GX - 0.4, GY - 2.4], [GX - 1.7, GY - 5.8], [GX - 1.6, GY - 4.4], [GX, GY - 5.6]), 'talk'), ...S(SP, '灯、持とうか。'), ['face', 'towa', 'up'], hush(1300), ...S(TW, '戸口を、照らしてください。', '字を読むには、暗いでしょうから。'), hush(700),
  ...mark(C.start), toTime('night'), fadeOut, ...gone(...CROWD, 'towa', 'kuga', 'seto', 'hk', 'sp', 'no', 'kg', 'sn'), ...hideN(TOWNN, true), ['look'], ['night'], ['bgm', 'resume'], fadeIn, obj(),
];
const startScene = (x) => [...(x.flag(K.sew) ? [] : [...(x.flag(K.bowl) ? [] : bowlScene()), ...sewScene()]), ...kagoScene()];
const startEvent = (x) => {
  const f = x.flag; if (!f(C3.act3) || f(C.start)) return []; if (f(K.bowl)) return startScene(x); // 切れた 所の 続きから
  return [...S(SE, 'お支度は、お済みですか。'), ['choice', '', ['ご飯にする', '準備をしてから'], [startScene(x), S(SE, 'お代わりは、ございます。\n……たくさん、ございます。')]]];
};

export function c18dScripts(open) {
  const on = (f) => (x) => (open ? quietly(f(x)) : []), all = { c18d_start_event: Object.assign(on(startEvent), { late: kagoScene }), ...doorScripts18d(on), ...outScripts18d(on), ...nestScripts18d(on), ...trunkScripts18d(on), ...topScripts18d(on), ...yoriScripts18d(on), ...sideScripts18d(on) };
  for (const f of Object.values(all)) if (f.late) { const l = f.late; f.late = (...a) => quietly(l(...a)); }
  return all;
}
export const CH18D_STORY_SCRIPTS = ['c18d_start_event', ...DOORS18D_STORY, ...OUT18D_STORY, ...NEST18D_STORY, ...TRUNK18D_STORY, ...TOP18D_STORY, ...YORI18D_STORY];

// ───── 目標の 行き先・道連れの 一言 ─────
export const CH18D_OBJECTIVE_TARGETS = { [OB.go]: [{ map: W3.town, npc: 'c18d_seto_b' }], ...DOORS18D_TARGETS, ...OUT18D_TARGETS, ...NEST18D_TARGETS, ...TRUNK18D_TARGETS, ...TOP18D_TARGETS };
export const CH18D_OBJECTIVE_TALK = { [OB.go]: T4('おかみは、びんの山だ。', '飯は、出るらしいぞ。', 'お椀が、一つ多いですね。', 'あの一針、見てた？'), ...DOORS18D_TALK, ...OUT18D_TALK, ...NEST18D_TALK, ...TRUNK18D_TALK, ...TOP18D_TALK };
export function applyCh18d(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c18dScripts(open)); if (open) applySide18d(SCRIPTS);
  for (const id of CH18D_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
}
mergeBossHints({}, { retry: { [C18D_BATTLE.karisu]: 'c18d_kari_event', [C18D_BATTLE.ikizumari]: 'c18d_iki_event' }, who: { [C18D_BATTLE.karisu]: NO, [C18D_BATTLE.ikizumari]: NO } }); // ヒントの 文は 戦いの 係
