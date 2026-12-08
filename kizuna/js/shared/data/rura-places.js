// 第108回: ルーラ・帰り道の羽の 行き先（今の 時代）と、ルーラを 唱えられる 所の きまりを 1か所に まとめる
//   行き先 … PLACES（ミドリナ地方の 村・町）と SEA_PLACES（ほかの 地図の 町・村・港・里）。星見の丘は のぞく
//     SEA_PLACES の 項目に 足せる もの（第108回）:
//       need … この フラグが ある 人だけ 出す（物語の とちゅうで 行けては こまる 時）。この フラグは「そこに 着いた」しるしなので、
//               前の 版で もう 行った 人（visited に まだ ない 人）にも 出す
//       cast … この 場所の わく（rect）の 中では、ダンジョンの 地図でも ルーラを 唱えられる（大地の下の ヒカリゴケの里 など）
//   行った ことが ある か（c.visited）は 今までと 同じ（わくの 中に 入ると おぼえる。world.js の onEnterTile）
//   ルーラを 唱えられる 所: フィールド（kind 'field'）・町の 地図（kind 'town'）の 町の わくの 中・cast の ある 場所の わくの 中
//   （前は フィールド だけで、とまり木の島・月の都・ヒカリゴケの里の 中では「天井に頭をぶつけた」に なって いた）
// world・client の どちらからも 読む（world の ファイルを import しない）
import { MAPS } from '../maps/index.js?v=a5dfaa0fd71d';
import { PLACES } from '../maps/overworld.js?v=a5dfaa0fd71d';
import { SEA_PLACES } from '../maps/ch2.js?v=a5dfaa0fd71d';

const inRect = (x, y, r) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];

// 今の 時代の 行き先の 表（id → 場所）
export function ruraPlaceTable() {
  return { ...PLACES, ...SEA_PLACES };
}
// その 人に 出す 行き先か（行った ことが ある・出す じょうけんの フラグが ある）
// been … 行った ことの ある 場所の id の 集まり（Set か c.visited の 表）
export function ruraShown(id, been, flags) {
  if (id === 'shrine') return false;
  const p = ruraPlaceTable()[id];
  if (!p) return false;
  if (p.need) return !!flags?.[p.need];
  return been instanceof Set ? been.has(id) : !!been?.[id];
}
// 行き先の id の じゅん（表の じゅん）
export function ruraPlaceIds(been, flags) {
  return Object.keys(ruraPlaceTable()).filter((id) => ruraShown(id, been, flags));
}
// ルーラを 唱えられる 所か（mapId の x, y）。flags … その 人の フラグ（ある 時は、cast の 場所は need の あとだけ）
export function ruraCastOk(mapId, x, y, flags = null) {
  const m = MAPS[mapId];
  if (!m) return false;
  if (m.kind === 'field') return true;
  const tx = Math.floor(x), ty = Math.floor(y);
  return Object.values(SEA_PLACES).some((p) => p.map === mapId && p.rect && (m.kind === 'town' || (p.cast && (!flags || !p.need || flags[p.need]))) && inRect(tx, ty, p.rect));
}
