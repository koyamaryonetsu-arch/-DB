// 第6部 第2章 第2幕の 台本の 小さな 道具（物語の 係。story-c19b.js・-oto.js・-kem.js・-owari.js・-side.js・-yori.js）※ ネタバレ注意
//   第1章・第1幕の 道具（S・N・mark・hush・act・mv・gone・pic・obj・quietly …）は そのまま ここから 出る。C が 幕の 線・K が この 幕の 小さな 印・W が 地図・P が 立つ 所。C1・K1・W1・P1・M1 が 第1幕、C4・K4・W4 が 第1章 第4幕の 物
//   ★ 大写し shotB('shio', 5000) … 絵の 名前は cut_f_<k>（絵の 係。まだ 無い 間は 暗い 幕だけ）・音の 新しい 名前は c19b_…（曲の 係。まだ 無い 間は 鳴らない）
export { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, mark, hush, sfx, act, mv, gone, call, obj, toTime, NIGHT, DAY, NOW, pic, voice, sp, no, hk, next, HN, KG, SE, KO, TW, HT, MD, MH, FK, TG, SH, PT, c, fadeOut, fadeIn, free, ask, lookAll, folk, set, tw, hideN, T4, at, man, ku, fu, siro, prop, rustle, tap, cloth, creak, quietly, saveNow, rest, crew, C4, K4, W4, W3, M4, C as C1, K as K1, W as W1, P as P1, M as M1, HK1, TY, TU, OK, hb, ty, tu, okm, thing19, snd, offFamily, onFamily, byFlag, light } from './story-c19a-kit.js';
import { act, pic, hush, sfx, gone, hideN, fadeOut, fadeIn, S, SP, NO, HN } from './story-c19a-kit.js';
import { C19B, C19B_MAP, C19B_TRACKS } from '../maps/c19b-flags.js';
import { C19B_MARK, SAE19, TOUJI19, ISHI19, YADO19, SHIO19, KAGO19, HADASHI19 } from '../maps/c19b-names.js';
import { C19B_POS } from '../maps/c19b-rows.js';
import { spr19b, P19B } from '../maps/c19b-looks.js';
import { together } from '../world/together.js';

export const C = C19B, K = C19B_MARK, W = C19B_MAP, M = C19B_TRACKS, P = C19B_POS;
export const SA = SAE19, IS19 = ISHI19, TJ = `${YADO19}${TOUJI19}`, YD = YADO19, SI = SHIO19, KA = KAGO19, HD = HADASHI19, TE = '手';
const who = (id, art0 = id) => (art, x, y, dir = 'down', o) => act(id, spr19b(art0, art), x, y, dir, o);
export const sae = who('sae'), tj = who('touji'), shio = who('shio'), kago = who('kago'), hada = who('hada', 'hadashi'), hori = (k, art, x, y, dir = 'down', o) => act(`h${k}`, spr19b(`hori_${k}`, art), x, y, dir, o);
export const shotB = (k, ms, o) => [pic(`cut_f_${k}`, o), hush(ms)];
export const sndB = (k) => sfx(`c19b_${k}`);
// 場面の はじめと 終わり: 家族を 1か所へ・地図の 人を かくす。hideL … この 幕の 人の id（'sae' …）
export const stageB = (map, x, y, dir, more = [], hideL = []) => [fadeOut, ['guestHide', true], ['teleport', map, x, y, dir], ...hideN(hideL.map((k) => `c19b_${k}`)), ...more, fadeIn];
export const leaveB = (who0, hideL = []) => [...gone(...who0), ['guestHide', false], ...hideN(hideL.map((k) => `c19b_${k}`), true), ['look']];
export const playB = (f) => ['call', (run) => { const p = run.world.play19b; if (p) f(p, run.world, run.init, run); }]; // しかけ（world/c19b-play.js）
export const second = (x) => x.flag(C.oto) || x.flag(C.kemuri); // もう 1つの 島を 通した 後
// 音の 島の、言葉の 終わり: 話した 文の 後、近くの 結晶の 上（x, y）に うすく 浮いて 鳴る（通した 後は 使わない）
export const E = (who0, text, echo, x, y) => [...S(who0, text), owari(echo, x, y), hush(900)];
export const owari = (echo, x, y) => ['voice18', echo.startsWith('…') ? echo : `……${echo}`, { at: [x, y] }]; // 台本の ……つきの 書き方の ままでも、点は 1度だけ
// 場面の 間は、ついて 来る 仲間（酒場の 仲間・仲間の 魔物）も かくす: 同じ 所に 重なって、話す 人や 主人公が 見えなく なる。ほかの 人を かくす 段（guestHide）と いっしょに 席を からに して、いっしょに もどす
export const alone = (l) => (!Array.isArray(l) ? l : l.flatMap((s) => (s[0] === 'guestHide' ? [s, s[1] ? ['followSeats', []] : ['followSeats']] : [['choice', 'choiceFree'].includes(s[0]) && Array.isArray(s[3]) ? Object.assign([...s], { 3: s[3].map((b) => (Array.isArray(b) ? alone(b) : b)) }) : s])));
// 音の ない 人にも わかる ように、大事な 音の 所に 出す 短い 字（3-2 の 石の 音と 同じ 出し方。待たない）
export const oto = (t) => ['voice18', t, { note: 'side' }];
// 家族が 1人ずつ、自分の 画面で 選ぶ（3-2）。20秒 選ばない 人・切れた 人・後から 来た 人は out の 方。だれが どちらかは、どこにも 出さない・のこさない
export const eachChoice = (opts, inSteps, outSteps, ms = 20000) => ['call', async (run) => {
  const got = await together(run, { kind: 'stand', opts, auto: ms }); if (!got) return;
  run.in19 = new Set(got.filter((q) => q.v === 0).map((q) => q.id)); run.batch.push(['each19', inSteps, outSteps]);
}];
// いま いっしょに 食べる 数（家族・仲間・スピカ・ノクト・ハルカ）
export const mouths = (run) => Math.max(2, Math.min(9, run.everyone.length + run.partyNow().helpers.filter((h) => ![SP, NO, HN].includes(h.name)).length + 3));
export const PB = P19B;
