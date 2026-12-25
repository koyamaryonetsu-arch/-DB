// 第5部 第3章 第3幕「名前が消える朝」の 小さな しるし・場所・番号（第159回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { C17C, C17C_CALLS, C17C_HOME, C17C_NEED, PART5_C17C_OPEN } from './c17c-flags.js';
import { C15A_MAP } from './c15a-flags.js';
import { C15C_MAP } from './c15c-flags.js';
import { C15D_MAP } from './c15d-flags.js';
import { C16A_MAP } from './c16a-flags.js';
import { BEACH_POS15A as B } from './c15a-rows.js';
import { RUN_POS15D } from './c15d-rows.js';
import { VAL_POS16A as V } from './c16a-rows.js';

export const C17C_MARK = {
  own: 'c17c_m1', // 「全部、自分たちで よぶ」を えらんだ
  seen: 'c17c_m2', // ツマミーアに 会った（もう 一度の 時は 短い 話）
  won: 'c17c_m3', // ツマミーアの 戦いが おわった（とちゅうで 切れても ここから）
};
export const TSUMA17 = 'ツマミーア';
// 名前を よぶ 所。stand … 場面で 立つ 所 / zone … 歩いて 入ると はじまる 所 / no … 番号 / land … 楽器 / keys … よぶ 名前
const H = RUN_POS15D.hill, beach = C15A_MAP.beach, val = C16A_MAP.valley;
export const CALL17 = {
  camp: { map: beach, stand: { x: 43, y: 40 }, zone: { x: B.campRect.x - 1, y: B.campRect.y - 1, w: B.campRect.w + 2, h: B.campRect.h }, no: '002', inst: '木の音', keys: ['camp'] },
  beach: { map: beach, stand: { x: 24, y: 31 }, zone: { x: 20, y: 24, w: 8, h: 14 }, no: '001', inst: '波のような音', keys: ['beach'] },
  river: { map: beach, stand: { x: 44, y: 45 }, zone: { x: 38, y: 45, w: 18, h: 4 }, no: '003', inst: '笛の音', keys: ['river'] },
  hill1: { map: C15D_MAP.run, stand: { x: H.x, y: H.y }, zone: { x: H.x - 14, y: H.y - 9, w: 28, h: 18 }, no: '012', inst: '角笛の音', keys: ['hill1'] },
  cave: { map: beach, stand: { x: 33, y: 68 }, zone: { x: 28, y: 66, w: 13, h: 3 }, no: '005', inst: '貝の笛の音', keys: ['cave'] },
  valley1: { map: val, stand: { x: 36, y: 49 }, zone: { x: 24, y: 47, w: 26, h: 5 }, no: '021', inst: '小さな太鼓', keys: ['valley1'] },
  mt: { map: val, stand: { x: 36, y: 24 }, zone: { x: 28, y: 20, w: 17, h: 9 }, no: '030', inst: '鐘の音', keys: ['mt_red', 'mt_blue'] },
};
export const CALL17_KEYS = Object.keys(CALL17), TRIP17 = CALL17_KEYS.filter((k) => k !== 'camp'); // 野営地の あとの 6つ
export const left17 = (has) => TRIP17.filter((k) => !has(C17C_CALLS[k]));
export const CHIZU17 = 2; // のこりが この 数に なったら、チズが よんで くれる
// 海岸の 上（空に 浮いた 船・ツマミーア・相棒が ねむる 所）
export const SHORE17 = { map: beach, stand: { x: 26, y: 15 }, zone: { x: 20, y: 9, w: 14, h: 12 }, neck: { x: 24, y: 12 } };

// ───── 番号に なった 土地 ─────
// どの 所が、どの 名前で 色を とりもどすか（null … はじめから 色が ある ＝ 太鼓の 村・船の 中・遠い 海）
export function place17(map, x = 0, y = 0) {
  if (!map?.c15 || map.under16 || map.id === C15C_MAP.village || /^c17|^c15a_sea$/.test(map.id)) return null;
  if (map.id === beach) { const R = B.campRect; return x >= R.x - 2 && x < R.x + R.w + 2 && y >= R.y - 2 && y < 45 ? 'camp' : y >= 58 ? 'cave' : y >= 45 && x >= 30 ? 'river' : 'beach'; }
  if (/^c15a_cave/.test(map.id)) return 'cave';
  if (map.id === C15D_MAP.run) return 'hill1';
  if (map.id === val && y < 32) return 'mt'; // 谷の 北（星の 落ちた 穴の まわり。2つの 山が 見える 所）
  if (map.id === val || /^c16a_cave/.test(map.id)) return 'valley1';
  if (/^c16[bc]_/.test(map.id)) return 'mt';
  return 'rest';
}
export const pale17 = (map, x, y, has, open = PART5_C17C_OPEN) => { if (!open || !has(C17C_NEED) || has(C17C_HOME)) return false; const k = place17(map, x, y); return !!k && !has(C17C_CALLS[k] || C17C.rest); };
// 番号の 大地では、竜たちは 浮いて ねて いる: 歩いて いる 魔物は、船の 荷物に 見える（戦いも 荷物と。world/battles.js）。指名手配・めずらしい 魔物は その まま
export const PARCEL17 = 'c17c_parcel';
export const parcel17 = (map, s, has) => (!s.w && !s.nu && !s.qv && s.sp !== 'kirakira' && pale17(map, Math.floor(s.x), Math.floor(s.y), has) ? PARCEL17 : s.sp);
// 場所の 名前の かわりに 見える 番号（見せ方だけ。名前の データには さわらない）
const NO = { c15a_grass: '004', c15b_sea: '006', c15b_rock: '007', c15b_nest: '008', c15c_jungle: '009', c15c_fall: '010', c15c_cove: '011', c15d_bone: '013', c15d_deep: '014', c16a_road: '020' };
const KIND = { camp: '拠点', beach: '海岸', river: '川', cave: '貝', hill1: '丘', valley1: '谷', mt: '山' };
export function number17(map, x, y, has, name) {
  if (!pale17(map, x, y, has)) return name; const k = place17(map, x, y), ice = map.id.startsWith('c16c_');
  return KIND[k] ? `${KIND[k]}　${ice ? '031' : CALL17[k].no}` : `土地　${NO[map.id] || '099'}`;
}
