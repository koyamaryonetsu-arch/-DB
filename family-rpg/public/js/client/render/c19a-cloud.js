// 第6部 第2章 第1幕: ながあめの 体（渦に 巻いた 雨雲）※ ネタバレ注意。大写しと 戦いの 絵で おなじ 形
//   原点は 体の まん中の 下（渦の 中心は 0,-22）。はば 約100・高さ 約90。o … { dark 起きて 暗い・pale うすい（ほどける 前）}
import { M6 } from './mon-fine-kit.js';
const { sin, cos, PI, max } = Math, so = (r, l) => M6(r, l, [-0.5, -0.2, 0.12, 0.46, 0.82]);
export const CLD = { mid: so(['#56657a', '#73839a', '#93a3b4', '#b4c1cc', '#d6dfe4', '#ffffff'], '#364256'), dark: so(['#2a3448', '#3b475e', '#515f78', '#6c7b92', '#92a0b2', '#ccd6de'], '#182032'), hem: so(['#14161f', '#1e222e', '#2c3240', '#404858', '#5e687a', '#96a2b2'], '#0a0c14'), pale: so(['#8e9eac', '#a9b7c2', '#c4cfd6', '#dce4e7', '#f0f4f4', '#ffffff'], '#66768a') };
// 渦: 外から 中へ 2まき。こぶを ならべて 1本の 太い 体に 見せる
export function cloudBody19(K, o = {}) {
  const B = o.pale ? CLD.pale : o.dark ? CLD.dark : CLD.mid, H = o.pale ? CLD.mid : CLD.hem, t = o.t || 0, L = [], N = 25, rn = (i, k) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i <= N; i++) { const u = i / N, a = PI * 0.62 + u * PI * 3.5, r = 42 * (1 - u) ** 0.9 + 1.5; L.push([cos(a) * r * 1.14, -22 + sin(a) * r * 0.84 + sin(u * 9 + t) * 0.8, (15 * (1 - u) ** 0.62 + 4) * (0.8 + rn(i, 1) * 0.42), u, a]); }
  for (const [x, y, r] of [[-24, 12, 12], [-7, 17, 11], [12, 15, 12], [28, 8, 11], [42, -4, 9], [-39, 2, 10], [2, 10, 10]]) K.ball(x + sin(t + x) * 0.8, y, r * 1.3, r * 0.78, H, { cast: true, bias: -0.1 }); // 重い すそ
  K.ball(0, -22, 42, 34, B, { cast: true, bias: -0.34 });
  L.forEach(([x, y, r, u, a], i) => { for (const q of [0, 1, 2]) { const d = a + (rn(i, q + 3) - 0.5) * 1.5, z = r * (0.44 + rn(i, q + 7) * 0.3); K.ball(x + cos(d) * r * 0.8, y + sin(d) * r * 0.62, z * 1.16, z * 0.92, B, { cast: false, ol: u < 0.5 ? 'line' : 'soft', bias: max(-0.24, 0.06 - u * 0.2) }); } K.ball(x, y, r * 1.12, r * 0.84, B, { cast: u > 0.3, ol: 'none', bias: max(-0.2, 0.1 - u * 0.2) }); });
  // 渦の すじ: 巻きの 内がわに、暗い みぞと 明るい へり
  const G = (k, d) => Array.from({ length: 40 }, (_, i) => { const u = 0.18 + i / 39 * 0.8, a = PI * 0.62 + u * PI * 3.5 + d, r = (42 * (1 - u) ** 0.9 + 1.5) * k; return [cos(a) * r * 1.14, -22 + sin(a) * r * 0.84]; }); K.crease(G(0.8, 0), 2.6, -0.42); K.crease(G(0.86, 0), 1.1, 0.34);
}
