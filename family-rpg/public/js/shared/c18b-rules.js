// 第6部 第1章 第2幕の しかけの きまり（土地の 係。画面と サーバーで おなじ 計算）※ ネタバレ注意
//   ・つり合い: 取っ手（SCALES18B）を 引くと、荷が 反対の かごへ うつり、印が つく／消える。わたり板（PLANKS18B）が つけかわる
//   ・落ちる 荷（LOADS18B）: 1まわり = 静か → きしむ（1.5秒。かげが ゆれて こくなる）→ 落ちる → 引き上がる。落ちた 時に 下に いると 痛い
//   ・走ると くずれる（SLIDES18B）: びんの 坂（C18B_GLA・GLB・GLC）で GLASS18.grace より 長く 走ると、痛い上に 坂の 下（back）へ 流される。歩けば 安全・布（C18B_CLOTH）と 砂（C18B_GSAND）は 走れる
import { T } from './tiles.js';
export const LOAD18 = { period: 6400, warn: 1500, hit: 420, up: 1500, rate: 0.08 };
// 0 静か・1 きしむ・2 落ちた・3 引き上がる
export function loadAt(l, now) {
  const P = LOAD18, t = (((now + (l.at || 0)) % P.period) + P.period) % P.period, a = P.period - P.warn - P.hit - P.up;
  return t < a ? 0 : t < a + P.warn ? 1 : t < a + P.warn + P.hit ? 2 : 3;
}
// その 時の 荷の 高さ（1 … 上で 止まって いる・0 … 床）と、きしみの 強さ 0〜1（絵が つかう）
export function loadPose(l, now) {
  const P = LOAD18, t = (((now + (l.at || 0)) % P.period) + P.period) % P.period, a = P.period - P.warn - P.hit - P.up;
  if (t < a) return { h: 1, shake: 0 }; if (t < a + P.warn) return { h: 1, shake: (t - a) / P.warn };
  const u = t - a - P.warn; return u < P.hit ? { h: Math.max(0, 1 - (u / 160) ** 2), shake: 0 } : { h: (u - P.hit) / P.up, shake: 0 };
}
// 話・場面の 間（busy）は、荷を 上で 止めて おく。落ちて いる とちゅうの 物は、上がりきってから。終わった 後は、つぎの 静かな 所から また 動く（その 間は サーバーの TRAP_BACK が 守る）
export const holdLoad = (held, st, busy) => (busy ? held || st <= 1 : held && st !== 0);
export const underLoad = (l, x, y) => Math.hypot(x - (l.x + 0.5), (y - (l.y + 0.6)) * 1.15) < 1.25;
export const GLASS18 = { grace: 650, rate: 0.06, wake: 7 }; // wake … くずれた 音で 起きる 魔物の 広さ（マス）
export const GLASS_TILES18 = new Set([T.C18B_GLA, T.C18B_GLB, T.C18B_GLC]);
export const slideAt = (slides, x, y) => (slides || []).find((q) => x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h) || null;
