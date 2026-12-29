// 第108回: ルーラ・帰り道の羽の 行き先（今の 時代）と、ルーラを 唱えられる 所の きまりを 1か所に まとめる
//   行き先 … PLACES（ミドリナ地方の 村・町）と SEA_PLACES（ほかの 地図の 町・村・港・里）。星見の丘は のぞく
//     SEA_PLACES の 項目に 足せる もの（第108回）:
//       need … この フラグが ある 人だけ 出す（物語の とちゅうで 行けては こまる 時）。この フラグは「そこに 着いた」しるしなので、
//               前の 版で もう 行った 人（visited に まだ ない 人）にも 出す
//       cast … この 場所の わく（rect）の 中では、ダンジョンの 地図でも ルーラを 唱えられる（大地の下の ヒカリゴケの里 など）
//   行った ことが ある か（c.visited）は 今までと 同じ（わくの 中に 入ると おぼえる。world.js の onEnterTile）
//   ルーラを 唱えられる 所（地図の 分け方は data/warp-kinds.js）: 地上・町・大地の下・空の 見える 島や 森・たてものの 中 なら どこでも。
//     洞窟・塔・城の 中だけ 天井に ぶつかる（cast の ある 場所の わくの 中は べつ）。物語の とちゅうの 所（map.noRura）は しるしが 立つ まで だめ
//   VILLAGES … SEA_PLACES に 入れない 小さな 村（町の わく・依頼・目を 覚ます 所の きまりは 変えない。行き先に 出る だけ）
// world・client の どちらからも 読む（world の ファイルを import しない）
import { MAPS } from '../maps/index.js';
import { PLACES } from '../maps/overworld.js';
import { SEA_PLACES } from '../maps/ch2.js';
import { ruraMapOk, noRuraText } from './warp-kinds.js';
import { C13A_MAP, C13A_VILLAGE_NAME } from '../maps/c13a-names.js';
import { VILLAGE_POS13A } from '../maps/c13a-rows.js';
import { C13B } from '../maps/c13b-flags.js';
import { C13B_MAP, C13B_VILLAGE_NAME } from '../maps/c13b-names.js';
import { VILLAGE_POS13B } from '../maps/c13b-rows.js';
import { C13C } from '../maps/c13c-flags.js';
import { C13C_MAP, C13C_VILLAGE_NAME } from '../maps/c13c-names.js';
import { VILLAGE_POS13C } from '../maps/c13c-rows.js';
import { C15C, C15C_MAP } from '../maps/c15c-flags.js';
import { C16A, C16A_MAP, PART5_C16A_OPEN } from '../maps/c16a-flags.js';
import { VAL_POS16A } from '../maps/c16a-rows.js';
import { C18A, C18A_MAP, PART6_C18A_OPEN } from '../maps/c18a-flags.js';
import { C18A_DRIFT_NAME } from '../maps/c18a-names.js';
import { DRIFT_POS18A } from '../maps/c18a-rows.js';
import { C18C_MAP, PART6_C18C_OPEN } from '../maps/c18c-flags.js';
import { C18C_TOWN_NAME, C18C_MARK } from '../maps/c18c-names.js';
import { TOWN_POS18C } from '../maps/c18c-rows.js';
import { C18D, C18D_MAP, PART6_C18D_OPEN } from '../maps/c18d-flags.js';
import { C18D_NAME } from '../maps/c18d-names.js';
import { TOP_POS18D } from '../maps/c18d-rooms.js';
import { C19A, C19A_MAP, PART6_C19A_OPEN } from '../maps/c19a-flags.js';
import { C19A_NAME } from '../maps/c19a-names.js';
import { C19B, C19B_MAP, PART6_C19B_OPEN } from '../maps/c19b-flags.js';
import { C19B_NAME } from '../maps/c19b-names.js';
import { C19B_POS } from '../maps/c19b-rows.js';
import { T1_POS19, A1_POS19 } from '../maps/c19a-rows.js';
import { landName } from '../land-names.js';
import { C15C_VILLAGE_NAME } from '../maps/c15c-names.js';
import { VIL_POS15C } from '../maps/c15c-rows.js';

// need の ない 村は、入ると おぼえる（world.js の onEnterTile）
const vil = (map, name, p, need) => ({ name, map, x: p.x, y: p.y, ...(need ? { need } : {}) });
export const VILLAGES = {
  [C13A_MAP.village]: vil(C13A_MAP.village, C13A_VILLAGE_NAME, { x: VILLAGE_POS13A.arriveE.x - 1, y: VILLAGE_POS13A.arriveE.y }),
  [C13B_MAP.village]: vil(C13B_MAP.village, C13B_VILLAGE_NAME, { x: VILLAGE_POS13B.arrive.x - 1, y: VILLAGE_POS13B.arrive.y }, C13B.village),
  [C13C_MAP.village]: vil(C13C_MAP.village, C13C_VILLAGE_NAME, { x: VILLAGE_POS13C.arrive.x - 1, y: VILLAGE_POS13C.arrive.y }, C13C.village),
  [C15C_MAP.village]: vil(C15C_MAP.village, C15C_VILLAGE_NAME, VIL_POS15C.arrive, C15C.start),
  // 谷の 野営地（お湯が わいて、ドコの 店が 来てから。2つの 山の あいだ）。名前は 家族が つけた 谷の 名前
  ...(PART5_C16A_OPEN ? { [C16A_MAP.valley]: { get name() { return landName('valley1') || '名もない谷'; }, map: C16A_MAP.valley, x: VAL_POS16A.sign.x + 1, y: VAL_POS16A.sign.y + 1, need: C16A.bath } } : {}),
  // 吹きだまりの浜（嵐の かべを 飛び終えて、浜に 着いてから）。丘の フウラに 話して 入る 時と 同じ 所
  ...(PART6_C18A_OPEN ? { [C18A_MAP.drift]: vil(C18A_MAP.drift, C18A_DRIFT_NAME, DRIFT_POS18A.stand, C18A.through) } : {}),
  // 帆の下の町（1度 入ってから）。しおり場から 入る 時と 同じ 所
  ...(PART6_C18C_OPEN ? { [C18C_MAP.town]: vil(C18C_MAP.town, C18C_TOWN_NAME, TOWN_POS18C.arrive, C18C_MARK.came) } : {}),
  // うろ（第4幕が 終わってから。トワたちが いる 所。町から 歩くと 森と 幹で 170マス）。森・幹の 途中は 足さない（幕の 間は しおりで もどれる）
  ...(PART6_C18D_OPEN ? { [C18D_MAP.top]: vil(C18D_MAP.top, C18D_NAME.top, TOP_POS18D.arrive, C18D.act4) } : {}),
  // 根の海の 二つの 島（島の 人が 名前を 付けて から。着くのは 舟着き）
  ...(PART6_C19A_OPEN ? { [C19A_MAP.t1]: vil(C19A_MAP.t1, C19A_NAME.t2, T1_POS19.arrive, C19A.tane), [C19A_MAP.a1]: vil(C19A_MAP.a1, C19A_NAME.a2, A1_POS19.arrive, C19A.ame) } : {}),
  // 第2幕の 二つの 島（同じ。着くのは 舟着き）
  ...(PART6_C19A_OPEN && PART6_C19B_OPEN ? { [C19B_MAP.o1]: vil(C19B_MAP.o1, C19B_NAME.o2, C19B_POS[C19B_MAP.o1].arrive, C19B.oto), [C19B_MAP.k1]: vil(C19B_MAP.k1, C19B_NAME.k2, C19B_POS[C19B_MAP.k1].arrive, C19B.kemuri) } : {}),
};

const inRect = (x, y, r) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];

// 今の 時代の 行き先の 表（id → 場所）
export function ruraPlaceTable() {
  return { ...PLACES, ...SEA_PLACES, ...VILLAGES };
}
// その 人に 出す 行き先か（行った ことが ある・出す じょうけんの フラグが ある）
// been … 行った ことの ある 場所の id の 集まり（Set か c.visited の 表）
export function ruraShown(id, been, flags) {
  if (id === 'shrine') return false;
  const p = VILLAGES[id] ?? SEA_PLACES[id] ?? PLACES[id]; // 表を 作らずに 見る（しるしの 道さがしが 1秒に 1回、何千回も よぶ）
  if (!p) return false;
  if (p.need) return !!flags?.[p.need];
  return been instanceof Set ? been.has(id) : !!been?.[id];
}
// 行き先の id の じゅん（表の じゅん）
export function ruraPlaceIds(been, flags) {
  return Object.keys(ruraPlaceTable()).filter((id) => ruraShown(id, been, flags));
}
// ルーラを 唱えられる 所か（mapId の x, y）。flags … 物語の もちぬしの フラグ（ある 時は、cast の 場所・noRura は その しるしを 見る）
export function ruraCastOk(mapId, x, y, flags = null) {
  const m = MAPS[mapId];
  if (!m || (flags && noRuraText(m, flags))) return false;
  if (ruraMapOk(m)) return true;
  const tx = Math.floor(x), ty = Math.floor(y);
  return Object.values(SEA_PLACES).some((p) => p.map === mapId && p.rect && p.cast && (!flags || !p.need || flags[p.need]) && inRect(tx, ty, p.rect));
}
