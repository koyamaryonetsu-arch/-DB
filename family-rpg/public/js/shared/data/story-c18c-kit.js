// 第6部 第1章 第3幕の 台本の 小さな 道具（物語の 係。story-c18c.js・-guest.js・-home.js・-window.js・-top.js・-side.js・-play.js）※ ネタバレ注意
//   第1・2幕の 道具（S・N・mark・hush・act・mv・gone・pic・voice・obj …）は そのまま ここから 出る。C が 幕の 線・K が この 幕の 小さな 印・W が 地図
export { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, RB, A, KA, mark, hush, sfx, act, mv, gone, call, obj, toTime, NIGHT, DAY, NOW, pic, voice, names18, sp, no, hk, next, list, B, K as KB, W as WB, HN, KG, SE, ME, IS, KO, HH, TG, FAR, c, fadeOut, fadeIn, cut, free, ask, lookAll, folk } from './story-c18b-kit.js';
import { act, call, hush, voice, fadeOut, fadeIn } from './story-c18b-kit.js';
import { C18C, C18C_MAP, C18C_TRACKS, C18C_SHOP, C18C_SHOP_TSUGI } from '../maps/c18c-flags.js';
import { C18C_MARK, SHIP18C, FOLK18C, PORT18C, TOWA18, HATOME18, MADO18, NARABI18, HATSUSE18, NAMARI18, MOHEI18 } from '../maps/c18c-names.js';
import { FAR18 } from '../maps/c18b-names.js';
import { spr18c } from '../maps/c18c-looks.js';
import { SHOPS } from './shops.js';
import { C18B_SHOP } from './items-c18b.js';

export const C = C18C, K = C18C_MARK, W = C18C_MAP, M = C18C_TRACKS, SH = SHIP18C, FK = FOLK18C, PT = PORT18C;
export const TW = TOWA18, HT = HATOME18, MD = MADO18, NR = NARABI18, HZ = HATSUSE18, NM = NAMARI18, MH = MOHEI18, MA = '船長マリナ', SVN = 'ただいま号';

// 人（役者）: man('yohei', x, y, むき, 形, …)。役者の id は 名前と 同じ。絵は maps/c18c-looks.js
export const man = (id, x, y, dir = 'down', art = '', o) => act(id, spr18c(id, art), x, y, dir, o);
export const tw = (art, x, y, dir = 'down', o) => man('towa', x, y, dir, art, o), set = (art, x, y, dir = 'down', o) => man('seto', x, y, dir, art, o);
export const far = (t) => voice(t, { name: FAR18 }), ship = (t) => voice(t, { name: SVN }); // 夜の 声（名前の 札つき）
export const QUIET = 'hush17', quiet = () => act(QUIET, 'c17bx_none', 0.5, 0.5, 'down', { shadow: false }); // 静かな 場面: せりふの 間に、操作の ボタンと 目標を 出さない（css の body.hush17。第3章 第2幕と 同じ。見えない 役者なので、置く 所は 地図の すみ）
export const place = (map, x, y, dir, more = []) => [fadeOut, ['guestHide', true], ['teleport', map, x, y, dir], ...more, fadeIn];
export const swap = (...l) => l.map((k) => ['remove', k]); // 場面が まだ つづく 時の 役者の 出し直し（gone と ちがい、かくした スピカ・相棒を もどさない）
export const hideN = (l, back) => l.map((k) => (back ? ['hideNpc', k, false] : ['hideNpc', k]));
// トワの 手: すっ、もどって、すっ（一針。n … 何回・slow … おそい 一針）
export const needle = (n = 1, gap = 520) => Array.from({ length: n }, () => [['sfx', 'c18c_nui'], hush(gap), ['sfx', 'c18c_nui'], hush(gap)]).flat();
// 数の 漢字（十一・十二。人の 一覧の 長さから）
const D = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
export const kan = (n) => (n < 10 ? D[n] : `${n >= 20 ? D[Math.floor(n / 10)] : ''}十${D[n % 10]}`);
export const SHIPN = Object.keys(SHIP18C).length, BACKN = SHIPN + 1; // 帰った 人・イサキも 入れて
export const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid }), at = (map, p) => ({ map, x: p.x, y: p.y });
export const quietN = (l) => l.filter(Boolean);
// 店: 品の 係の 棚が まだ 無い 間は、前の 幕の 棚を 出す
const shopAt = (id) => () => [call(() => (SHOPS[id] ? [['shop', id]] : SHOPS[C18B_SHOP] ? [['shop', C18B_SHOP]] : []))];
export const SHOP_TSUGI18 = C18C_SHOP_TSUGI, shopT = shopAt(SHOP_TSUGI18), shopM = shopAt(C18C_SHOP); // shopT 帆の 上 2階の ツギ（27・28）・shopM 町の 市（28）
