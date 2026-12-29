// 第6部 第1章 第4幕: 枝の 向きを 直す 動き（6秒）※ ネタバレ注意。フウラ（巣）と 白い 大鳥（うろ）は、かならず ここの 1つを つかう（同じ 形・同じ 速さ）
//   reach 首が のびる 0〜1・open くちばしの あき 0〜1・turn 枝が 回る 0〜1・away はなした あと 首が 上がる 0〜1
const sm = (a, b, v) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
export const TURN18D = 6; // 秒
export const TURN_A = 0.46; // 回る 角度（ラジアン）
export const turn18 = (s) => ({ reach: sm(0, 1.5, s), open: sm(0.7, 1.3, s) * (1 - sm(1.55, 1.95, s)) + sm(4.6, 4.95, s) * (1 - sm(5.3, 5.9, s)), turn: sm(2.3, 4.2, s), away: sm(4.95, 6.2, s) });
