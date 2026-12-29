// 第6部 第1章 第2幕の 台本の 小さな 道具（物語の 係。story-c18b.js・-call.js・-bin.js・-side.js・-play.js）※ ネタバレ注意
//   第1幕の 道具（S・N・SP・NO・mark・hush・act・mv・gone・pic・voice・obj …）は そのまま ここから 出る。KA・A は 第1幕の 印、K・B が この 幕の 印
export { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, RB, A, K as KA, mark, w, hush, sfx, act, mv, call, obj, shout, toTime, NIGHT, DAY, NOW, pic, voice, names18, sp, no, cz, or, bd, fu, hk, next, list, lookAll } from './story-c18a-kit.js';
// lookAll に わたす 点: そこに 立って いる 人たち（頭から 足まで。大事な じゅん。入らない 時は 後ろの 人から あきらめる）
export const folk = (...l) => l.flatMap(([x, y]) => [[x - 0.5, y, 1.9], [x + 0.5, y, 0]]);
import { act, gone as gone0, hk, sp, no, NOW } from './story-c18a-kit.js';
import { C18B, C18B_MAP } from '../maps/c18b-flags.js';
import { C18B_MARK } from '../maps/c18b-names.js';
import { HARUKA18 } from '../maps/c18a-names.js';
import { BOTTLE_POS18B } from '../maps/c18b-rows.js';
export { KUGA18 as KG, SETO18 as SE, MEBARU18 as ME, ISAKI18 as IS, ISAKI18_0 as I0, HATA18 as KO, HAHA18 as HH, TSUGI18 as TG, FAR18 as FAR } from '../maps/c18b-names.js';

// 場面に スピカ・ノクトの 役者が いる 間は、ついて 来る スピカ・相棒を かくす（2人に ならない。第1幕の hill と 同じ）。役者が 帰ると もどる。次の 場面へ つづく 時は、次の はじめの guestHide true が また かくす
export const gone = (...ids) => [...gone0(...ids), ...(ids.includes('sp') || ids.includes('no') ? [['guestHide', false]] : [])];
export const B = C18B, K = C18B_MARK, W = C18B_MAP, HN = HARUKA18;
// 人（役者）。形は render/c18b-npc-art.js の あたま書き（ku クガ・se セト・hm 帆守り・is イサキ・me メバル・ko 旗を 持った 子・ha その 母）。art … '_te' など
const who = (id, base) => (art, x, y, dir = 'down', o) => act(id, `c18b_${base}${art}`, x, y, dir, o);
export const ku = who('ku', 'kuga'), se = who('se', 'seto'), is = who('is', 'chichi'), me = who('me', 'nakama'), ko = who('ko', 'ko'), ha = who('ha', 'haha');
export const hm = (n, art, x, y, dir = 'down', o) => act(`hm${n}`, `c18b_homori_${n % 2 ? 'a' : 'b'}${art}`, x, y, dir, o);
export const c = (p, a = 0.5, b = 0.5) => [p.x + a, p.y + b];
export const fadeOut = ['fade', 'out'], fadeIn = ['fade', 'in'], quietBgm = ['bgm', null], back = ['bgm', 'resume'];
export const cut = (id, ms) => [pic(`cut_${id}`), hush(ms)]; // 大写し（人の 係。絵が まだ 無い 間は、暗い 幕だけ）
export const free = (opts, steps, def) => ['choiceFree', '', opts, steps, { def, ms: 45000 }]; // 選ぶ 人が 切れた・長く 選ばない 時は def
export const ask = (go, no0 = [], yes = '行く') => ['choice', '', [yes, '準備をしてから'], [go, no0]];
import { pic, hush } from './story-c18a-kit.js';

// びんの 山の 入口に みんなを ならべる（7-1・7-2 の つづき 7-3 を、切れた 人が やり直す 時も）。more … 暗い 間に 足す 段
const P7 = BOTTLE_POS18B[0].arrive;
export const H7 = [P7.x - 0.9, P7.y - 1.4], U7 = [P7.x + 2, P7.y - 1.2]; // ハルカ・クガ … 入口の 門（柱と、足もとの びんの 束 ＝ x 19〜20・25〜26）の 間
export const stage7 = (more = [], light = NOW) => [
  fadeOut, ['guestHide', true], ['teleport', C18B_MAP.b1, ...c(P7), 'up'], ['hideNpc', 'c18b_haruka_b1'], ['hideNpc', 'c18b_yama_kuga'], light,
  hk('', ...H7, 'up'), ku('_hi', ...U7, 'up'), sp(P7.x - 1.2, P7.y + 1.3, 'up'), no(P7.x + 2, P7.y + 1.4, 'up'), ['look', P7.x + 0.5, P7.y - 2], ...more, fadeIn,
];
export const gone7 = () => [...gone('hk', 'ku', 'sp', 'no'), ['hideNpc', 'c18b_haruka_b1', false], ['hideNpc', 'c18b_yama_kuga', false], ['look'], NOW];
