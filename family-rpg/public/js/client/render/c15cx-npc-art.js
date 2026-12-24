// 第5部 第1章 第3幕（第153回 物語の 係）の 遊びの 小物: 合図の 絵の 札・小さい 太鼓・木の 実・ドンドコ料理 8つ・見はりの 灯りの 輪・たるの かげ
//   c15cx_card_1〜5 / c15cx_drum / c15cx_fruit / c15cx_nut（つり橋に 落ちて くる 大きな 実）/ c15cx_dish_1〜8 / c15cx_pile（自分の 一品を 取る 所）/ c15cx_lamp・_lamp_off / c15cx_shade
import { Painter } from './pixel.js';
import { at, curve } from './mon-fine-kit.js';
import { ram, kit } from './c14b-npc-art.js';
import { render } from './c14a-npc-art.js';
import { paintC15cSpecial } from './c15c-npc-art.js';

const draw = (w, h, fn) => ({ done: render([w, h], 1, (cv) => fn(kit(cv, at(0, -0.6, 0, 1)), cv)) });
const plate = (K, c = '#fff4dc', r = 9) => { K.ball(0, -2, r, 3, ram('#c89a64')); K.ball(0, -3, r, 2.8, ram(c)); };
const steam = (K, f, l = [-3, 3]) => { for (const x of l) K.limb(curve([[x, -13], [x + (f ? 1.4 : -1.4), -16], [x, -19]], 4), 0.7, ram('#ffffff'), { ol: 'none', cast: false }); };
const DISH = [null,
  (K, f) => { plate(K, '#7a6a68'); K.limb([[-7, -9], [7, -7]], 1.6, ram('#fff4dc')); for (const x of [-7.6, 7.4]) K.ball(x, x < 0 ? -9.2 : -6.8, 1.9, 1.9, ram('#fff4dc')); K.ball(0, -8, 5.4, 4.4, ram('#b8562e')); K.ball(-1.4, -9.8, 2.4, 1.2, ram('#e08a4c'), { ol: 'none', cast: false }); steam(K, f); },
  (K, f) => { plate(K); for (const [x, y, c] of [[-4, -6, '#8ad04a'], [0, -5.4, '#ffc83a'], [4, -6, '#f07ab0'], [-2, -8.6, '#58c4e8'], [2.2, -8.8, '#ff8a4a']]) K.ball(x, y - (f && x > 0 ? 1.2 : 0), 2, 2, ram(c)); for (const [x, y] of f ? [[-7, -12], [6, -14]] : [[7, -11], [-4, -14]]) { K.dot(x, y, 1.5, 0.5, '#fff6a0'); K.dot(x, y, 0.5, 1.5, '#fff6a0'); } },
  (K) => { plate(K, '#e4f0c8'); K.limb([[-8, -4], [8, -10]], 0.8, ram('#c89a64')); for (const [x, y, c] of [[-4.4, -6.2, '#ffb0cc'], [0, -7.8, '#fff0b8'], [4.4, -9.4, '#c8a0f0']]) K.ball(x, y, 2.9, 2.9, ram(c)); K.ball(-1, -10, 1.4, 0.8, ram('#ffc83a'), { ol: 'none', cast: false }); },
  (K, f) => { K.ball(0, -2, 6, 2, ram('#a8703c')); K.poly([[-9, -9], [9, -9], [6, -1.6], [-6, -1.6]], ram('#b8804a')); K.ball(0, -9, 9, 2.8, ram('#4a8a3c')); K.ball(-2, -9.4, 3, 1, ram('#7ab84a'), { ol: 'none', cast: false }); K.poly([[2, -9], [4, -15], [7, -13], [4.4, -8.6]], ram('#58b04a')); steam(K, f, [-4, 0]); },
  (K, f) => { plate(K); K.poly([[-6, -4.4], [-4.6, -9], [0, -11.4], [5, -9], [8.4, -12 - f, 1], [6.6, -6], [2, -4]], ram('#f0402e')); K.limb([[-5, -9.4], [-8, -12]], 1, ram('#58b04a')); K.ball(-1, -8.4, 1.8, 0.9, ram('#ffb0a0'), { ol: 'none', cast: false }); },
  (K, f) => { plate(K); K.ball(-3, -7, 4, 3.4, ram('#fff8ec')); K.ball(4, -9 - f, 3.2, 2.8, ram('#fff8ec')); K.limb([[-1, -8], [2, -9.4 - f]], 2.2, ram('#fff8ec')); K.poly([[-7, -4], [-8, -9], [-3, -11], [-1, -6]], ram('#f0a090')); },
  (K, f) => { plate(K, '#cfe4f8'); for (const [x, y, r] of [[-4, -7, 4], [3.6, -7, 4.2], [0, -10.4 - f * 0.6, 4.4]]) K.ball(x, y, r, r * 0.86, ram('#ffffff')); K.ball(2, -12, 1, 1, ram('#ffb0cc'), { cast: false }); },
  (K, f) => { plate(K); for (const [x, y, s, c] of [[-3.6, -7.4, 4, '#ffe14a'], [4, -6.8, 3.4, '#c8e84a']]) K.poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 - 1.57 + (f ? 0.1 : 0), r = i % 2 ? s * 0.52 : s; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), ram(c)); },
];
function lamp(on, f) { // 灯りの 輪: うすい 点を ちりばめた 円と、2重の ふち（地面が すけて 見える）
  const p = new Painter(74, 54), [a, b] = on ? ['#fff0a0', '#ffb43a'] : ['#8a90b0', '#5a6080'];
  for (let y = 0; y < 54; y++) for (let x = 0; x < 74; x++) { const d = Math.hypot((x - 36.5) / 36, (y - 26.5) / 26); if (d < 0.9 && on && (x + y * 2 + f) % 4 === 0 && y % 2 === 0) p.set(x, y, '#fff6c8'); if (d >= 0.93 && d < 0.985) p.set(x, y, a); else if (d >= 0.9 && d < 1) p.set(x, y, b); }
  return { p, oc: null };
}
function shade() { const p = new Painter(44, 20); for (let y = 0; y < 20; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot((x - 21.5) / 21, (y - 9.5) / 9); if (d < 1 && (d < 0.78 ? (x + y) % 2 === 0 : (x + y * 2) % 4 === 0)) p.set(x, y, '#26305c'); } return { p, oc: null }; }
function card(n, f) { // 札: 丸太の 輪切りの 台に、合図の 絵
  const B = draw(42, 42, (K) => { K.ball(0, -19, 19.6, 19, ram('#a8703c')); K.ball(0, -19.6, 17.6, 17, ram('#fff0d0')); }).done, I = paintC15cSpecial(`c15c_sig_${n}`, 'down', f).done, dx = Math.round((B.w - I.w) / 2), dy = Math.round((B.h - I.h) / 2);
  for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) { const c = I.px[y * I.w + x]; if (c) B.px[(y + dy) * B.w + x + dx] = c; }
  return { done: B };
}
export function paintC15cxSpecial(kind, dir, f) {
  if (!kind.startsWith('c15cx_')) return null;
  const k = kind.slice(6), w = f % 2, c = /^card_([1-5])$/.exec(k), d = /^dish_([1-8])$/.exec(k);
  if (c) return card(c[1], w);
  if (d) return draw(33, 33, (K, cv) => DISH[d[1]](kit(cv, at(0, -0.6, 0, 1.3)), w));
  if (k === 'drum') return draw(24, 18, (K) => { K.poly([[-7, -9], [7, -9], [5.4, -1], [-5.4, -1]], ram('#c8643c')); for (const x of [-4, 0, 4]) K.limb([[x * 1.3, -8], [x, -1.6]], 0.5, ram('#ffd86a'), { ol: 'none', cast: false }); K.ball(0, -9.4, 7.6, 2.8, ram('#fff0d4')); K.ball(0, -9.6, 4, 1.3, ram('#ffd8a0'), { ol: 'none', cast: false }); });
  if (k === 'fruit') return draw(16, 18, (K) => { K.ball(0, -5, 4.8, 4.6, ram('#ff8a3a')); K.ball(-1.6, -6.8, 1.4, 1, ram('#ffd0a0'), { ol: 'none', cast: false }); K.poly([[0, -9], [4, -13], [6, -10]], ram('#58b04a')); });
  if (k === 'nut') return draw(34, 34, (K) => { K.ball(0, -11, 12, 11, ram('#8a5c34')); for (const x of [-6, 0, 6]) K.limb(curve([[x * 0.6, -21], [x * 1.4, -11], [x * 0.6, -1.4]], 5), 0.8, ram('#c08c50'), { ol: 'none', cast: false }); K.poly([[-2, -21], [-8, -27], [0, -24], [7, -28], [3, -21]], ram('#58b04a')); });
  if (k === 'leafheap') return draw(34, 26, (K) => { for (const [x, y, r, c] of [[-8, -5, 7, '#3e8a4c'], [8, -5, 7, '#4a9c44'], [0, -8, 9, '#58b04a'], [-4, -13, 5, '#7ccc58'], [5, -12, 5, '#6cc050']]) K.ball(x, y - (w && y < -10 ? 0.6 : 0), r, r * 0.72, ram(c)); K.dot(-2, -7, 1, 1.2, '#20180c'); K.dot(3, -7, 1, 1.2, '#20180c'); });
  if (k === 'pile') return draw(36, 20, (K) => { K.ball(0, -3, 15, 4, ram('#7ccc58')); for (const [x, y] of [[-6, -6], [6, -6], [0, -9]]) K.ball(x, y, 4.4, 2.6, ram('#fff4dc')); });
  if (k === 'vine' || k === 'fly_vine') return draw(18, 70, (K) => { const P = curve([[0, -66], [1.6, -44], [-1.2, -22], [0, -4]], 7); K.limb(P, 1.7, ram('#4a9c44')); for (const [y, d] of [[-56, 1], [-44, -1], [-33, 1], [-22, -1], [-13, 1]]) K.poly([[0, y], [d * 6, y - 4], [d * 7, y + 1], [d * 2, y + 2]], ram('#7ccc58')); K.ball(0, -4, 3, 3, ram('#ffb0cc')); });
  if (k === 'fly_flower') return draw(48, 58, (K) => { K.limb([[0, -14], [0, -34]], 1.6, ram('#58b04a')); for (let i = 0; i < 7; i++) { const a = Math.PI + (i + 0.5) / 7 * Math.PI, r = 15; K.ball(Math.cos(a) * r, -36 + Math.sin(a) * 9 - (w ? 1 : 0), 7.4, 5.4, ram(i % 2 ? '#ffb868' : '#ff8a5a')); } K.ball(0, -37, 9, 5, ram('#ffe08a')); });
  if (k === 'fly_splash') return draw(34, 20, (K) => { for (const [x, y, r] of [[-11, -5, 3.4], [-5, -9, 2.6], [5, -9, 2.6], [11, -5, 3.4], [0, -4, 3.4]]) K.ball(x, y - w, r, r * 1.2, ram('#bff0f8'), { ol: 'soft', cast: false }); });
  if (/^aim_/.test(k)) { const a = { right: 0, down: 1.571, left: 3.142, up: -1.571 }[k.slice(4)], R = ([x, y]) => [x * Math.cos(a) - y * Math.sin(a), -13 + x * Math.sin(a) + y * Math.cos(a)]; return draw(28, 28, (K) => { K.poly([[9 + w, 0, 1], [0, -8, 1], [0, -3.4, 1], [-8, -3.4, 1], [-8, 3.4, 1], [0, 3.4, 1], [0, 8, 1]].map((q) => [...R(q), q[2]]), ram('#ffd24a')); }); }
  if (k === 'hat') return draw(28, 22, (K) => { K.ball(0, -4, 11, 3.6, ram('#2a3a6a')); K.ball(0, -8, 7, 5.4, ram('#34488a')); K.limb([[-6, -5.6], [6, -5.6]], 0.9, ram('#ffd24a')); K.limb(curve([[4, -9], [9, -14], [13, -12 - w]], 5), 1.5, ram('#f06a5a')); }); // 船長の 忘れ物
  if (k === 'hook') return draw(22, 24, (K) => { K.limb(curve([[1, -18], [2, -9], [0, -3], [-5, -3], [-6, -7]], 8), 1.7, ram('#c8d0dc')); K.ball(1, -19, 2.6, 2.2, ram('#d85a5a')); });
  if (k === 'lamp' || k === 'lamp_off') return lamp(k === 'lamp', w);
  if (k === 'shade') return shade();
  return null;
}
export const C15CX_SPECIALS = [...[1, 2, 3, 4, 5].map((n) => `c15cx_card_${n}`), ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `c15cx_dish_${n}`), ...['drum', 'fruit', 'nut', 'pile', 'lamp', 'lamp_off', 'shade', 'leafheap', 'hat', 'hook', 'vine', 'fly_vine', 'fly_flower', 'fly_splash', 'aim_left', 'aim_right', 'aim_up', 'aim_down'].map((k) => `c15cx_${k}`)];
