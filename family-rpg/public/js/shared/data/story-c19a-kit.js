// 第6部 第2章 第1幕の 台本の 小さな 道具（物語の 係。story-c19a.js・-tane.js・-ame.js・-kaeri.js・-side.js・-yori.js）※ ネタバレ注意
//   第1章の 道具（S・N・mark・hush・act・mv・gone・pic・voice・obj・quietly …）は そのまま ここから 出る。C が 幕の 線・K が この 幕の 小さな 印・W が 地図・P が 立つ 所、C4・K4・W4 が 第4幕の 物
//   ★ 大写し shot19('te', 5000) … 絵の 名前は cut_e_<k>（絵の 係。まだ 無い 間は 暗い 幕だけ）・音の 新しい 名前は c19a_…（曲の 係。まだ 無い 間は 鳴らない）
export { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, A, KB, B, mark, hush, sfx, act, mv, gone, call, obj, toTime, NIGHT, DAY, NOW, pic, voice, names18, sp, no, hk, next, HN, KG, SE, KO, TW, HT, MD, MH, FK, TG, SH, PT, c, fadeOut, fadeIn, free, ask, lookAll, folk, set, tw, far, ship, hideN, T4, at, man, ku, fu, siro, prop, rustle, tap, cloth, creak, steps, light, quietly, saveNow, rest, crew, C as C4, K as K4, W as W4, W3, M as M4 } from './story-c18d-kit.js';
import { act, pic, hush, sfx, call, gone, hideN, fadeOut, fadeIn, sp, no, hk } from './story-c18d-kit.js';
import { C19A, C19A_MAP, C19A_TRACKS } from '../maps/c19a-flags.js';
import { C19A_MARK, HAKOBE19, TOYO19, TSUYU19, OKUMI19, KUSA19, OBAA19, NEMU19 } from '../maps/c19a-names.js';
import { C19A_POS } from '../maps/c19a-rows.js';
import { spr19 } from '../maps/c19a-looks.js';

export const C = C19A, K = C19A_MARK, W = C19A_MAP, M = C19A_TRACKS, P = C19A_POS;
export const KS = KUSA19, HB = `${KUSA19}${HAKOBE19}`, HK1 = HAKOBE19, OB1 = OBAA19, OBT = `${OBAA19}${TOYO19}`, TY = TOYO19, NM1 = NEMU19, TU = TSUYU19, OK = `行商の${OKUMI19}`;
const who = (id) => (art, x, y, dir = 'down', o) => act(id, spr19(id, art), x, y, dir, o);
export const hb = who('hakobe'), ty = who('toyo'), tu = who('tsuyu'), okm = who('okumi');
export const thing19 = (id, kind, x, y, o = {}) => act(id, kind, x, y, 'down', { shadow: false, ...o });
export const shot19 = (k, ms, o) => [pic(`cut_e_${k}`, o), hush(ms)];
export const snd = (k) => sfx(`c19a_${k}`);
// 場面の はじめと 終わり: 家族を 1か所へ・地図の 人を かくす。hideL … この 幕の 人の id（'hakobe' …）
export const stage19 = (map, x, y, dir, more = [], hideL = []) => [fadeOut, ['guestHide', true], ['teleport', map, x, y, dir], ...hideN(hideL.map((k) => `c19a_${k}`)), ...more, fadeIn];
export const leave19 = (who0, hideL = []) => [...gone(...who0), ['guestHide', false], ...hideN(hideL.map((k) => `c19a_${k}`), true), ['look']];
export const trio = (x, y, dir = 'up') => [sp(x - 1.6, y + 0.3, dir), no(x + 1.6, y + 0.3, dir), hk('', x + 3, y - 0.3, dir)]; // スピカ・ノクト・ハルカが、先頭の 人の まわりに
export const play19 = (f) => ['call', (run) => { const p = run.world.play19; if (p) f(p, run.world, run.init, run); }]; // しかけ（world/c19a-play.js）
export const second = (x) => x.flag(C.tane) || x.flag(C.ame); // もう 1つの 島を 通した 後
export const byFlag = (f, a, b = []) => call((run) => (run.owner.char.flags?.[f] ? a : b));
// 家族 みんなを かくす・出す（hideMe は 自分だけ。box … 家族が 立って いる 所の まわり。役者は かくれない）
export const offFamily = (x, y, r = 3) => [['hideMe', true], ['stage', x - r, y - r, x + r, y + r]], onFamily = [['stage'], ['hideMe', false]];
