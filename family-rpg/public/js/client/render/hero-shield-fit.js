// 盾の 大きさと かまえる 所（はじめの 盾 hero-fine-gear.js・上の 盾 hero-fine-shields.js・道具の 盾 hero-fine-marks.js で おなじ 表）
//   z … 大きさ（1 = 札の 絵の 大きさ）／ w … 絵に なった ときの よこの 半分（ふちどりも。えの はしで 切れない ために つかう）
//   x … 前から見て 体の 外へ よせる 分／ y … 盾の まんなかの 高さ（うでの まんなかから）
//   丸・貝・光・月は 胸〜こし、カイト・ヒーター・紋章・竜・鏡は 胸の 上〜もも、大盾は 肩〜ひざ。かばん・記念たては 手で さげる 物なので ひかえめ
const FIT = {
  round: { z: 1.34, w: 6, x: 1.6, y: -0.2 }, shell: { z: 1.22, w: 5.8, x: 1.6, y: -0.2 }, light: { z: 1.16, w: 6.5, x: 1.6, y: -0.2 }, moon: { z: 1.36, w: 6.8, x: 1.6, y: -0.8 },
  kite: { z: 1.38, w: 5.5, x: 1.6, y: 0.2 }, heater: { z: 1.38, w: 6.3, x: 1.6, y: 0.2 }, crest: { z: 1.3, w: 6.3, x: 1.6, y: 0.1 }, dragon: { z: 1.24, w: 7.1, x: 1.6, y: 0.1 }, mirror: { z: 1.16, w: 6.1, x: 1.6, y: 0.2 },
  tower: { z: 1.5, w: 6.5, x: 1.6, y: 0.7 }, plaque: { z: 1.15, w: 4.6, x: 1.2, y: 0.4 }, case: { z: 1, w: 4.8, x: 0.9, y: 0 },
};
const SIDE_TURN = 0.66; // よこむき: 盾は まわって 見えるので せまく
const SHIELD_AHEAD = 4.6; // よこむきの おくの 手: 盾は うでより まえ（体の むこうから はしが 見える）
// P・A: 体と うで（hero.js の pose）、T: 体の のばし方（cv.T）、room: まわりに よはくが あるか → { cx, cy, z, sx }。札の 絵（icon）は 形だけを まんなかに
export function shieldFit(S, P, A, T, icon, room) {
  const [ex, ey] = A.el, [wx, wy] = A.wr, mx = (ex + wx) / 2, my = (ey + wy) / 2;
  if (icon) return { cx: mx + A.s * 0.9, cy: my + 0.6, z: 1, sx: 1 };
  const F = FIT[S.kind] || FIT.heater, sx = P.side ? SIDE_TURN : 1;
  let cx = mx, cy = my + F.y;
  if (P.back) { cx = 16 + A.s * (F.x + (P.longHair ? 7.4 : P.slim ? 4.9 : 5.7)); cy = 27.4 + F.y; } // うしろむき: からだの まえに かまえた 盾の、そとの はし
  else if (!P.side) cx += A.s * F.x;
  else if (!A.near) cx += P.facing * SHIELD_AHEAD;
  // よはくの ない 絵（32×42）の はしを こえない
  const out = room && P.back && P.longHair ? 1 : 0; // よはくが あれば、長い 髪の よこへ もう すこし
  const lim = (v, w) => Math.max(w + 0.6 - out, Math.min(31.4 - w, v));
  if (T) cx = (lim(T.ax + cx * T.sx, F.w * sx * (T.sx / 1.2)) - T.ax) / T.sx;
  return { cx, cy, z: F.z, sx };
}
