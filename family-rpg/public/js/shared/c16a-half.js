// 第5部 第2章 第1幕「湯けむりの谷」（第156回 絵の 係）: どこが 夏で、どこが 冬か。雪の 量は この 1つの 式だけで きまる
//   地面（tiles-c16a.js）・立って いる 物（c15-scenery.js）・人に つもる 雪（c16a-snow.js）・空気（c16a-air.js）が 同じ 式を 見る ＝ さかい目が ずれない
//   地図に half: { x（さかい目の まん中。マス）, w?（夏から 冬へ かわる はば。マス。なければ 8）, fade?: [y0, y1]（y0 で うすく、y1 で ぜんぶ。北へ 行くほど はっきり） }
//   half が 無い 地図は null（GRASS は 夏・SNOW は 冬の 絵の まま）
const wig = (y) => Math.sin(y * Math.PI / 8 + 0.6) * 0.8 + Math.sin(y * Math.PI / 5.2 + 2) * 0.5; // さかい目の ゆらぎ
const cl = (v) => Math.max(0, Math.min(1, v));
// 0（夏）〜 1（冬）
export function snowAt(m, x, y) {
  const h = m?.half; if (!h) return null;
  const s = cl((x - h.x - wig(y)) / (h.w || 8) + 0.5);
  return h.fade ? s * cl((y - h.fade[0]) / (h.fade[1] - h.fade[0])) : s;
}
// さかい目に 立って いる ぐあい 0〜1（1 … まん中。体の 半分に 雪が つもる）
export const onEdge = (m, x, y) => { const s = snowAt(m, x, y); return s === null ? 0 : cl(1.5 - Math.abs(s - 0.5) * 4); };

// 星の 落ちた 穴（prints の starhole。p … { x, y, w = 15, h = 11 }）の 中か。x・y … マスの まん中。地図は ここを HOLE（入れない）、そとの 1〜2マスを RIM に する ＝ 絵と 通れる 所が 合う
export const inHole = (p, x, y) => Math.hypot((x - p.x - 0.5) / ((p.w || 15) / 2 - 1.5), (y - p.y - 0.3) / ((p.h || 11) / 2 - 1.25)) < 1;
