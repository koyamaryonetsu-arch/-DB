// 第6部「行ってらっしゃい」第2章「ぬい閉じた空」第2幕（残った音） の 名前の 約束（物語の 係。地図・戦い・絵・曲の 係は ここから 読む。表は docs/part6-c19b.md）
// ※ ネタバレ注意（docs/part6/plan-c19b.md・serifu-c19b.txt）。家族に 届ける 版で 開ける
//   ★ 開く 時は、第1章の 旗（c18a〜c18d-flags.js）と 第1幕（c19a-flags.js）も かならず true。勝った 印（*_boss）は 戦いの 直後・場面を 見終えた 印は べつ
import { C19A } from './c19a-flags.js';

export const PART6_C19B_OPEN = false;
export function hideC19b(table, add, open = PART6_C19B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C19B_NEED = C19A.act1; // 第1幕の 題の あと

// ───── 物語の すすみぐあい（セーブは この 印が ふえるだけ）─────  音と けむりは どちらが 先でも よい
export const C19B = {
  start: 'c19b_start', // 0・1 二本の しわ
  otoBoss: 'c19b_oto_boss', // 3-5 鳴りやまずに 勝った（戦いの 直後）
  oto: 'c19b_oto', // 4 を 見終えた
  kemuriBoss: 'c19b_kemuri_boss', // 6-5 くすぶりに 勝った（戦いの 直後）
  kemuri: 'c19b_kemuri', // 7 を 見終えた
  act2: 'c19_act2', // 9 題の あと（第2幕 クリア）
};
export const C19B_ACT_TITLE = '残った音';

// ───── 地図 ─────  oto 音の 島・kemuri 夕けむりの 島（どちらも 3まい。3 の おくに 根の 穴）
export const C19B_MAP = {
  o1: 'c19b_oto_1', o2: 'c19b_oto_2', o3: 'c19b_oto_3',
  k1: 'c19b_kemuri_1', k2: 'c19b_kemuri_2', k3: 'c19b_kemuri_3',
};
export const C19B_MAP_IDS = Object.values(C19B_MAP);
export const C19B_TILES = { land: [2501, 2580], story: [2581, 2600] }; // タイルの 番号（絵の 係 C19B_・物語の 係 C19BX_）

// ───── 魔物・戦い ─────
export const C19B_MON_PREFIX = 'c19b_';
export const C19B_BATTLE = { nariyamazu: 'c19b_nariyamazu', kusuburi: 'c19b_kusuburi', naru: 'c19b_naru' }; // naru … より道3の きまった 組（強い ひとむれ。ボスでは ない）
export const C19B_TABLE = { oto: 't19b_oto', kemuri: 't19b_kemuri' }; // 4ひきずつ
export const C19B_LV = { oto: 180, kemuri: 180, nariyamazu: 180, kusuburi: 180, naru: 180 }; // ★ 強さは ここ 1つ
export const C19B_SHOP_RANK = 31;
export const C19B_SHOP_OPEN = 'c19b_m_o1'; // 店が 開く 印（C19B_MARK.o1。ここは 名前の ファイルを 読まない）
export const C19B_SHOP = 'c19b_shop'; // 行商の オクミ（音の 島の 舟着き）
export const C19B_BG = { oto: 'c19b_oto', kubo: 'c19b_kubo', machi: 'c19b_machi', ne: 'c19b_ne' }; // 塩の 原・くぼ地（鳴りやまず）・えんとつの 間・古い えんとつの 根元（くすぶり）
export const C19B_TRACKS = { oto: 'c19_oto', kemuri: 'c19_kemuri', boss: 'c19_boss2', hoshi: 'c19_hoshi', iki: 'c19_iki' };
