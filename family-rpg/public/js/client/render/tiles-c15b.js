// 第5部 第1章 第2幕「草の海」の タイル（16×16 ドット。1441〜1500。第151回 絵の 係）。render/tiles-c9a.js が まぜる（かりの 絵 C15B_STUBS の 上に かさなる）
//   BELOW … 高い 岩の 下（絵は かかない。map.far15 で 下の けしきが 見える。ここの 色は 小さな 地図・かくせない 所だけ）
//   RTOP … 渡り鳥の 岩の 上（地図では c15b-ground.js の 1まい絵が 上に のる。もようは 4×4マスで つながる）
//   SPIRE・PERCH … 立って いる 物は c15b-scene-parts.js。ここは 足もとの 地面
import { T } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';

const mod = (a, n) => ((a % n) + n) % n;
// 岩の 板と ひび（64ドットで つながる）
function plate(X, Y) {
  let a = 99, b = 99, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = Math.floor(X / 21.34) + i, v = Math.floor(Y / 16) + j, h = (s) => hash2(mod(u, 3), mod(v, 4), s), d = Math.hypot((u + 0.2 + h(521) * 0.6) * 21.34 - X, ((v + 0.2 + h(522) * 0.6) * 16 - Y) * 1.2); if (d < a) { b = a; a = d; id = h(523); } else if (d < b) b = d; }
  return [b - a, id];
}
const rtop = (p, v) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const X = x + (v & 3) * 16, Y = y + ((v >> 2) & 3) * 16, [e, id] = plate(X, Y), t = hash2(X, Y, 524);
    p.set(x, y, e < 1.3 ? '#a08260' : e < 2.8 ? '#f4e6c8' : t > 0.97 ? '#fbf0d6' : t < 0.04 ? '#c4a67e' : id > 0.62 ? '#e4cda6' : id > 0.3 ? '#dcc49a' : '#d6bc92');
  }
};
const grass = (p) => { p.rect(0, 0, 16, 16, '#8ec85c'); for (let i = 0; i < 12; i++) p.set(Math.floor(hash2(i, 5, 525) * 16), Math.floor(hash2(i, 7, 526) * 16), i % 2 ? '#a6d86e' : '#78b84c'); };
export const C15B_PAINTERS = { [T.C15B_BELOW]: (p) => p.rect(0, 0, 16, 16, '#5f9f4c'), [T.C15B_RTOP]: rtop, [T.C15B_SPIRE]: rtop, [T.C15B_PERCH]: grass };
