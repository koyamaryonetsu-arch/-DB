// 第147回: 料理の 形（shared/data/dishes.js の forms ごとに 1つ）。ますめは 160×160
//   base … うつわ・food … 料理の 層（うしろから じゅんに。1つずつ ふちどり）
//   top [x, y, 横, 縦] … 上に のせる かざりの めん・face [x, y, 大きさ] … 顔・mark [x, y, 大きさ] … 味の しるし（null は なし）
import {
  TASTE, TAU, mix, mix3, rng, E, R, P, L, path, ball, clip, bits, drip, zig, lin, star,
  plate, board, slab, iron, bowl, liquid, broccoli, carrot, tomato, lettuce, cream, berry, mark,
} from './dish-kit.js';

const RICE = ['#ffffff', '#fffaf0', '#e4d8c4'], MEAT = ['#c87a4a', '#8e4a26', '#542610'], FRY = ['#ffd07a', '#e09a34', '#a05c12'], DOUGH = ['#ffe0a0', '#e8aa54', '#b06a20'], NORI = ['#4a6a5a', '#1e3a34', '#0e201e'];
const grain = (x, cx, cy, rx, ry, n, seed, C) => bits(x, cx, cy, rx, ry, n, seed, (a, b, r) => { const q = r() * 3; E(x, a, b, 2.9, 1.5, C[2], q); E(x, a - 0.3, b - 0.5, 2.6, 1.2, C[0], q); });
const riceOf = (t) => (t === 'shio' ? RICE : mix3(RICE, TASTE[t], t === 'shoyu' ? 0.4 : t === 'egg' ? 0.62 : 0.55));
const glaze = (C, t, k = 0.45) => (t === 'shio' ? C : mix3(C, TASTE[t], k));

const soupOf = (t) => (t === 'shio' ? ['#fbf8d0', '#ebe29a', '#b4a650'] : TASTE[t]); // 塩の スープは すきとおった うす黄色

const TRI = 'M80 42C90 42 95 50 100 59L121 98C127 110 122 119 109 119H51C38 119 33 110 39 98L60 59C65 50 70 42 80 42Z';
const FISHBODY = 'M22 92C34 66 72 58 104 72C114 77 120 82 126 82C134 74 142 70 148 72C143 82 143 96 149 108C141 109 133 104 126 97C120 97 114 103 104 108C70 122 34 116 22 92Z';

export const FORMS = {
  // ───────── ごはん ─────────
  onigiri: (t) => { const C = riceOf(t); return {
    base: (x) => plate(x, '#7ab86a'),
    food: [
      (x) => { x.save(); x.translate(34, 24); x.scale(0.72, 0.72); path(x, TRI, lin(x, 40, 42, 120, 119, C[1], C[2])); grain(x, 80, 86, 34, 28, 50, 4, C); x.restore(); },
      (x) => { x.save(); x.translate(-10, 4); path(x, TRI, lin(x, 50, 42, 110, 122, C[0], C[1], C[2])); clip(x, TRI, () => { grain(x, 80, 84, 46, 40, 120, 7, C); if (t === 'goma' || t === 'shio') return; bits(x, 80, 80, 44, 36, 16, 21, (a, b) => E(x, a, b, 2, 1.5, TASTE[t][1])); }); x.restore(); },
      (x) => { x.save(); x.translate(-10, 4); path(x, 'M61 94H99V119.6H61Z', lin(x, 61, 94, 99, 120, NORI[0], NORI[1], NORI[2])); for (let i = 0; i < 6; i++) L(x, [[64 + i * 6, 97 + (i % 2) * 3], [66 + i * 6, 115]], 0.9, 'rgba(150, 200, 170, 0.28)'); x.restore(); },
    ], top: [70, 50, 20, 8], face: [70, 82, 0.8], mark: [118, 116, 1.05] }; },
  curry: (t) => { const C = mix3(TASTE.curry, TASTE[t], t === 'spice' ? 0.2 : t === 'shio' ? 0.42 : 0.55); return {
    base: (x) => plate(x, '#f0a030', 116, 74, 32),
    food: [
      (x) => { path(x, 'M14 112C16 98 44 90 84 90C122 90 146 98 146 112C146 128 118 138 80 138C42 138 12 128 14 112Z', lin(x, 0, 90, 0, 138, C[1], C[0], C[1])); path(x, 'M24 118C30 128 60 133 88 132', null, 3, 'rgba(255, 255, 255, 0.35)'); },
      (x) => { path(x, 'M56 110C54 74 78 60 102 62C130 64 146 84 142 110C130 122 74 124 56 110Z', lin(x, 0, 60, 0, 118, RICE[0], RICE[1], RICE[2])); clip(x, 'M56 110C54 74 78 60 102 62C130 64 146 84 142 110C130 122 74 124 56 110Z', () => grain(x, 100, 90, 44, 28, 110, 12, RICE)); },
      (x) => { carrot(x, 34, 114, 8); P(x, [[52, 124], [64, 121], [70, 129], [58, 134]], '#ffe08a'); P(x, [[52, 124], [64, 121], [65, 125], [54, 128]], '#fff4c0'); ball(x, 44, 102, 9, 6, MEAT); carrot(x, 92, 128, 7); ball(x, 112, 127, 8, 5, MEAT); E(x, 76, 131, 3.4, 2.4, '#6ac04a'); E(x, 27, 104, 3.2, 2.2, '#6ac04a'); E(x, 126, 124, 3, 2.2, '#6ac04a'); },
    ], top: [100, 66, 24, 8], face: [99, 90, 0.82], mark: [134, 128, 0.8] }; },
  omurice: (t) => { const S = t === 'shio' ? TASTE.cream : TASTE[t]; return {
    base: (x) => plate(x, '#f06a5a', 118, 74, 29),
    food: [
      (x) => { lettuce(x, 128, 112, 34, 9); broccoli(x, 134, 100, 0.95); },
      (x) => { path(x, 'M16 104C20 74 52 60 78 60C106 60 132 76 136 104C130 124 24 126 16 104Z', lin(x, 0, 60, 0, 122, '#fff6b4', '#ffdc58', '#f4b52a', '#cc8412')); path(x, 'M30 88C44 72 64 66 82 67', null, 5, 'rgba(255, 255, 255, 0.55)'); path(x, 'M28 110C52 118 100 118 124 110', null, 1.6, 'rgba(180, 100, 10, 0.4)'); },
      (x) => zig(x, 78, 80, 76, 13, 7, S, 6.4),
    ], top: [78, 64, 28, 8], face: [78, 99, 0.76], mark: [128, 124, 0.8] }; },
  don: (t) => { const C = glaze(MEAT, t, 0.4), rt = t === 'egg' ? 'egg' : t; return {
    base: (x) => bowl(x, ['#4a7ac8', '#2e5aa4', '#183468'], '#f4ead8'),
    food: [
      (x) => { E(x, 80, 80, 56, 20, RICE[1]); grain(x, 80, 76, 50, 15, 70, 8, RICE); },
      (x) => { const r = rng(5); for (const [a, b, q] of [[48, 78, -0.3], [66, 70, 0.1], [96, 68, -0.1], [113, 78, 0.35], [58, 86, 0.2], [84, 84, -0.15], [104, 87, 0.2]]) { x.save(); x.translate(a, b); x.rotate(q); E(x, 0, 1.6, 17, 8.4, C[2]); E(x, 0, 0, 17, 7.6, lin(x, 0, -8, 0, 8, C[0], C[1])); path(x, 'M-12 0Q-4 -5 4 -1T13 0', null, 2.4, mix(C[0], '#ffe4c4', 0.65)); x.restore(); r(); } },
      (x) => { if (rt === 'egg') { E(x, 82, 72, 19, 11, '#fffdf4'); ball(x, 82, 70, 10, 8, ['#ffe88a', '#ffb81c', '#e08a08']); } else mark(x, t, 82, 70, 1.05); for (const [a, b] of [[52, 72], [110, 72], [68, 88], [98, 86]]) { E(x, a, b, 3.4, 2.4, '#4eaa3c'); E(x, a, b, 1.5, 1, '#d8f0a0'); } },
    ], top: [80, 64, 26, 9], face: [80, 112, 0.7], mark: null }; },
  sushi: (t) => { const one = (x, ox, C, st) => {
      R(x, ox - 20, 92, 40, 22, 10, lin(x, 0, 92, 0, 114, RICE[0], RICE[2])); grain(x, ox, 104, 15, 7, 22, 3, RICE);
      path(x, `M${ox - 25} 98C${ox - 23} 80 ${ox - 6} 76 ${ox + 6} 77C${ox + 21} 78 ${ox + 27} 88 ${ox + 26} 99C${ox + 10} 90 ${ox - 10} 90 ${ox - 25} 98Z`, lin(x, 0, 76, 0, 100, C[0], C[1], C[2]));
      if (st) for (const q of [-13, -3, 7]) path(x, `M${ox + q} 92Q${ox + q + 3} 84 ${ox + q + 8} 79`, null, 1.7, 'rgba(255, 255, 255, 0.6)');
    }; const Z = t === 'shio' ? ['#ff9a90', '#ec4a4e', '#b02430'] : mix3(['#ff9a90', '#ec4a4e', '#b02430'], TASTE[t], 0.5); return {
    base: (x) => { board(x, 8, 104, 144, 22); R(x, 24, 130, 18, 9, 3, '#8a5026'); R(x, 118, 130, 18, 9, 3, '#8a5026'); },
    food: [(x) => one(x, 34, ['#ffc890', '#ff9446', '#d8661e'], 1), (x) => one(x, 80, Z, 1), (x) => { one(x, 126, ['#fff2a0', '#ffd44a', '#e0a21e'], 0); R(x, 121, 78, 10, 36, 2, lin(x, 121, 0, 131, 0, NORI[0], NORI[1])); }],
    top: [80, 76, 18, 7], face: [80, 104, 0.52], mark: [80, 122, 0.8] }; },
  bento: (t) => { const C = riceOf(t); return {
    base: (x) => { R(x, 12, 68, 136, 66, 12, '#7a1c24'); R(x, 12, 62, 136, 66, 12, lin(x, 0, 62, 0, 128, '#f0545a', '#c22a36')); R(x, 19, 69, 122, 52, 8, '#5e1218'); R(x, 21, 71, 118, 48, 7, '#fff4e0'); },
    food: [
      (x) => { R(x, 22, 72, 58, 46, 6, C[1]); grain(x, 51, 95, 25, 19, 90, 6, C); },
      (x) => { lettuce(x, 110, 104, 56, 10); R(x, 86, 74, 26, 18, 5, '#ffd44a'); for (const r of [7, 4]) { x.strokeStyle = '#e8a020'; x.lineWidth = 2; x.beginPath(); x.ellipse(99, 83, r, r * 0.8, 0, 0.4, 5.6); x.stroke(); } broccoli(x, 126, 82, 0.9); },
      (x) => { path(x, 'M90 112C86 98 92 92 99 92C106 92 112 98 108 112L104 108L99 113L94 108Z', lin(x, 0, 92, 0, 113, '#ff8a70', '#e23c2c')); E(x, 96, 100, 1.4, 1.8, '#3a1010'); E(x, 102, 100, 1.4, 1.8, '#3a1010'); tomato(x, 124, 108, 9); },
      (x) => mark(x, t, 51, 95, t === 'shio' ? 0.8 : 1),
    ], top: [51, 82, 22, 8], face: [51, 96, 0.62], mark: null, behind: 62 }; },

  // ───────── 肉 ─────────
  steak: (t) => { const C = glaze(MEAT, t, 0.28); return {
    base: (x) => iron(x),
    food: [
      (x) => { broccoli(x, 126, 102, 1); carrot(x, 112, 122, 9); carrot(x, 126, 119, 8); for (const [a, b, q] of [[34, 98, -0.5], [42, 94, 0.1], [50, 92, 0.5]]) { x.save(); x.translate(a, b); x.rotate(q); R(x, -4, -14, 8, 26, 2, '#e8a832'); R(x, -4, -14, 4, 26, 2, '#ffdc7a'); x.restore(); } },
      (x) => { path(x, 'M24 112C20 92 42 82 68 82C98 80 116 92 112 108C108 128 78 132 58 130C38 130 28 124 24 112Z', C[2]); path(x, 'M24 107C20 88 42 78 68 78C98 76 116 88 112 103C108 122 78 126 58 124C38 124 28 119 24 107Z', lin(x, 0, 76, 0, 126, C[0], C[1], C[2])); path(x, 'M31 104C29 92 46 84 68 84', null, 4, mix(C[0], '#ffe8c8', 0.55)); for (const a of [42, 58, 74, 90]) L(x, [[a, 118], [a + 14, 84]], 3.6, 'rgba(50, 18, 4, 0.6)'); },
      (x) => { if (t !== 'shio') drip(x, 68, 93, 28, 9, TASTE[t], 15, 4); },
    ], top: [68, 86, 28, 9], face: [68, 106, 0.72], mark: [68, 92, t === 'shio' ? 0.9 : 0.8] }; },
  hamburg: (t) => { const S = t === 'shio' ? ['#e0b070', '#b07a3a', '#744a1a'] : TASTE[t]; return {
    base: (x) => plate(x, '#e0862e', 118, 74, 29),
    food: [
      (x) => { broccoli(x, 126, 98, 1.05); carrot(x, 124, 118, 9); tomato(x, 34, 104, 10); },
      (x) => { path(x, 'M32 104C32 82 54 72 80 72C106 72 126 84 124 104C122 126 100 131 78 131C54 131 33 124 32 104Z', lin(x, 0, 72, 0, 130, MEAT[0], MEAT[1], MEAT[2])); bits(x, 78, 108, 40, 18, 30, 6, (a, b, r) => E(x, a, b, 2.4, 1.5, r() > 0.5 ? 'rgba(255, 200, 140, 0.35)' : 'rgba(50, 16, 0, 0.35)')); },
      (x) => drip(x, 78, 86, 40, 13, S, 20, 8),
    ], top: [78, 80, 34, 11], face: [78, 110, 0.74], mark: t === 'cheese' || t === 'hot' ? [78, 84, 1] : [40, 126, 0.75] }; },
  karaage: (t) => { const C = glaze(FRY, t, t === 'shio' ? 0 : 0.34), nug = (x, a, b, s, q, sd) => { x.save(); x.translate(a, b); x.rotate(q); x.scale(s, s); const d = 'M-24 4C-27 -10 -14 -19 -3 -17C8 -22 24 -13 24 0C27 13 12 19 1 17C-10 21 -23 15 -24 4Z'; path(x, d, lin(x, -10, -18, 12, 18, C[0], C[1], C[2])); clip(x, d, () => bits(x, 0, 0, 23, 17, 34, sd, (u, v, r) => { E(x, u, v + 0.8, 3, 1.9, C[2], r() * 3); E(x, u - 0.4, v, 2.6, 1.5, r() > 0.4 ? C[0] : C[1], r() * 3); })); x.restore(); }; return {
    base: (x) => plate(x, '#e8b43a', 120, 72, 27),
    food: [(x) => lettuce(x, 80, 108, 122, 14), (x) => nug(x, 54, 84, 1, -0.2, 3), (x) => nug(x, 104, 84, 1, 0.25, 5), (x) => nug(x, 80, 66, 0.98, 0.05, 11), (x) => nug(x, 42, 108, 0.96, 0.15, 7), (x) => nug(x, 118, 108, 0.94, -0.2, 13), (x) => nug(x, 80, 106, 1.12, 0, 9)],
    top: [80, 56, 22, 9], face: [80, 106, 0.7], mark: [136, 126, 0.9] }; },
  bone: (t) => { const C = glaze(['#e89a5a', '#b05e2a', '#6a2e0e'], t, 0.3); return {
    base: (x) => plate(x, '#d85a4a', 122, 74, 26),
    food: [
      (x) => { lettuce(x, 80, 118, 104, 9); },
      (x) => { x.save(); x.translate(80, 88); x.rotate(-0.12); for (const s of [-1, 1]) { R(x, s < 0 ? -66 : 24, -8, 42, 16, 5, lin(x, 0, -8, 0, 8, '#ffffff', '#f4e8d0', '#ccb890')); for (const b of [-7, 7]) ball(x, s * 63, b, 9.5, 9, ['#ffffff', '#f8eed8', '#cfbc94'], 0, 0); } x.restore(); },
      (x) => { x.save(); x.translate(80, 88); x.rotate(-0.12); const d = 'M-44 0C-44 -28 -26 -39 0 -39C27 -39 44 -27 44 0C44 28 26 38 0 38C-26 38 -44 28 -44 0Z'; path(x, d, lin(x, 0, -39, 0, 38, C[0], C[1], C[2])); E(x, 35, 0, 9, 24, mix(C[0], '#ffd8b8', 0.55)); E(x, 35, 0, 5.4, 16, mix(C[1], '#ffb0a0', 0.5)); path(x, 'M-32 -17C-22 -30 -4 -33 10 -31', null, 6, 'rgba(255, 240, 210, 0.6)'); for (const a of [-28, -13, 2, 17]) path(x, `M${a} 27Q${a + 5} 12 ${a + 1} -4`, null, 2.6, 'rgba(70, 24, 4, 0.32)'); x.restore(); },
    ], top: [80, 53, 26, 8], face: [74, 92, 0.86], mark: [132, 124, 0.95] }; },
  yakitori: (t) => { const C = glaze(['#e8a868', '#b8702e', '#743c10'], t, 0.36), sk = (x, ox, q) => { x.save(); x.translate(ox, 84); x.rotate(q); L(x, [[0, 54], [0, -44]], 4.6, '#c8924a'); L(x, [[-0.8, 54], [-0.8, -44]], 1.5, '#f4d08a'); for (const [b, g] of [[-30, 0], [-13, 1], [4, 0], [21, 1]]) { if (g) { R(x, -13, b - 6, 26, 12, 4, lin(x, -13, 0, 13, 0, '#e8f4c0', '#8ccc50', '#4a9a34')); for (const u of [-6, 0, 6]) L(x, [[u, b - 5], [u, b + 5]], 1, 'rgba(255, 255, 255, 0.5)'); } else { path(x, `M-16 ${b}C-17 ${b - 10} -7 ${b - 11} 1 ${b - 10}C11 ${b - 11} 17 ${b - 7} 16 ${b + 1}C17 ${b + 10} 8 ${b + 10} -1 ${b + 10}C-11 ${b + 11} -16 ${b + 8} -16 ${b}Z`, lin(x, 0, b - 10, 0, b + 10, C[0], C[1], C[2])); path(x, `M-10 ${b - 5}Q-3 ${b - 8} 6 ${b - 6}`, null, 2.4, 'rgba(255, 244, 214, 0.6)'); L(x, [[-9, b + 7], [-3, b - 1]], 2, 'rgba(60, 20, 0, 0.45)'); L(x, [[3, b + 7], [9, b - 1]], 2, 'rgba(60, 20, 0, 0.45)'); } } x.restore(); }; return {
    base: (x) => slab(x), food: [(x) => sk(x, 48, -0.2), (x) => sk(x, 112, 0.2), (x) => sk(x, 80, 0)],
    top: [80, 48, 16, 7], face: [80, 88, 0.52], mark: [134, 120, 0.9] }; },
  sausage: (t) => { const C = glaze(['#ff9a78', '#dc5034', '#8e2414'], t, 0.22), sg = (x, ox, oy, q) => { x.save(); x.translate(ox, oy); x.rotate(q); path(x, 'M-46 6C-44 -12 -20 -18 0 -18C22 -18 44 -12 47 6C46 15 34 13 28 7C10 0 -10 0 -28 7C-35 13 -46 15 -46 6Z', lin(x, 0, -18, 0, 10, C[0], C[1], C[2])); path(x, 'M-34 -4C-20 -12 0 -13 14 -12', null, 3.6, 'rgba(255, 255, 255, 0.5)'); for (const a of [-20, 0, 20]) L(x, [[a - 5, 1 - Math.abs(a) * 0.02], [a + 5, -11 + Math.abs(a) * 0.1]], 3, mix(C[2], '#3a0c04', 0.4)); x.restore(); }; return {
    base: (x) => plate(x, '#f0c03a', 120, 72, 27),
    food: [(x) => { lettuce(x, 112, 100, 58, 14); tomato(x, 130, 100, 10); }, (x) => sg(x, 74, 82, -0.16), (x) => sg(x, 80, 103, -0.02), (x) => { if (t !== 'shio') zig(x, 80, 95, 64, 8, 8, TASTE[t], 4.4); }, (x) => sg(x, 72, 122, 0.1)],
    top: [76, 70, 28, 8], face: [72, 118, 0.52], mark: [130, 124, 0.9] }; },

  // ───────── 魚 ─────────
  grill: (t) => { const C = glaze(['#dfe8f0', '#9ab0c0', '#566a7c'], t, 0.36); return {
    base: (x) => slab(x, ['#8ac0a8', '#5a9a84', '#356a58']),
    food: [
      (x) => { path(x, 'M66 66C76 48 98 48 104 74Z', C[1]); path(x, 'M70 112C74 126 92 126 94 110Z', C[1]); path(x, FISHBODY, lin(x, 0, 62, 0, 116, C[2], C[1], C[0])); clip(x, FISHBODY, () => { for (const a of [54, 72, 90, 108]) L(x, [[a - 8, 112], [a + 10, 66]], 5, 'rgba(90, 40, 10, 0.66)'); path(x, 'M46 70C54 82 54 100 46 112', null, 2.4, C[2]); }); path(x, 'M36 80C52 70 74 67 92 71', null, 4, 'rgba(255, 255, 255, 0.6)'); E(x, 36, 88, 6, 6, '#ffffff'); E(x, 36, 88, 3.4, 3.6, '#1c1a28'); E(x, 34.8, 86.6, 1.3, 1.3, '#ffffff'); path(x, 'M24 97Q29 100 34 98', null, 1.8, C[2]); },
      (x) => { ball(x, 126, 118, 13, 9, RICE, 0, 0); bits(x, 126, 117, 10, 6, 12, 3, (a, b) => E(x, a, b, 1.6, 1.1, '#d8ccb8')); path(x, 'M104 126C108 116 118 112 122 114C118 122 112 128 104 126Z', '#5cae38'); },
    ], top: [80, 66, 26, 7], face: [34, 97, 0.46], eyes: 1, mark: [30, 120, 0.95] }; },
  ebifry: (t) => { const C = FRY, S = t === 'shio' ? TASTE.mayo : TASTE[t], eb = (x, ox, oy, q, sd) => { x.save(); x.translate(ox, oy); x.rotate(q); path(x, 'M-2 -38C-14 -48 -16 -58 -12 -62C-6 -60 -2 -56 0 -50C2 -58 8 -62 14 -60C16 -54 10 -44 4 -38Z', lin(x, 0, -62, 0, -38, '#ff8a5a', '#e23c24')); const d = 'M-10 -40C-16 -18 -17 12 -13 28C-9 40 9 40 13 28C17 12 16 -18 10 -40C4 -45 -4 -45 -10 -40Z'; path(x, d, lin(x, -15, 0, 15, 0, C[0], C[1], C[2])); clip(x, d, () => bits(x, 0, -2, 16, 40, 60, sd, (u, v, r) => { E(x, u, v + 0.8, 2.6, 1.6, C[2], r() * 3); E(x, u, v, 2.4, 1.4, r() > 0.45 ? '#ffe4a4' : C[1], r() * 3); })); x.restore(); }; return {
    base: (x) => plate(x, '#5ab0d8', 122, 72, 26),
    food: [(x) => { lettuce(x, 60, 112, 88, 16); tomato(x, 30, 108, 10); }, (x) => eb(x, 60, 88, -0.36, 3), (x) => eb(x, 104, 88, 0.34, 9), (x) => eb(x, 82, 90, 0, 6), (x) => drip(x, 82, 108, 19, 8, S, 11, 5)],
    top: [82, 56, 14, 7], face: [82, 84, 0.5], mark: [130, 118, 0.95] }; },
  sashimi: (t) => { const sl = (x, a, b, q, C) => { x.save(); x.translate(a, b); x.rotate(q); path(x, 'M-19 10C-21 -4 -12 -13 1 -13C13 -13 21 -5 19 9C8 14 -8 14 -19 10Z', C[2]); path(x, 'M-19 7C-21 -7 -12 -16 1 -16C13 -16 21 -8 19 6C8 11 -8 11 -19 7Z', lin(x, 0, -16, 0, 10, C[0], C[1])); for (const u of [-10, -1, 8]) path(x, `M${u - 3} 7Q${u} -4 ${u + 6} -12`, null, 1.8, 'rgba(255, 255, 255, 0.55)'); x.restore(); }, A = ['#ff8a88', '#e23a4a', '#a01c30'], B = ['#ffc48a', '#ff8c3c', '#cc5a14'], W = ['#ffffff', '#fbe6e2', '#dcb4b0']; return {
    base: (x) => slab(x, ['#6a5a50', '#44362e', '#241a16'], 10, 100, 140, 32),
    food: [(x) => { for (const [a, q] of [[40, -0.5], [118, 0.5], [80, 0]]) { x.save(); x.translate(a, 94); x.rotate(q); path(x, 'M0 14C-20 6 -20 -22 0 -40C20 -22 20 6 0 14Z', lin(x, 0, -40, 0, 14, '#7ad05a', '#3a8a34')); L(x, [[0, 10], [0, -34]], 1.6, '#2a6a26'); x.restore(); } }, (x) => { for (let i = 0; i < 3; i++) sl(x, 30 + i * 13, 100 - i * 3, -0.22, W); }, (x) => { for (let i = 0; i < 3; i++) sl(x, 104 + i * 13, 94 + i * 4, 0.22, B); }, (x) => { for (let i = 0; i < 3; i++) sl(x, 64 + i * 15, 112, 0, t === 'shio' ? A : mix3(A, TASTE[t], 0.3)); }],
    top: [80, 84, 22, 8], face: [94, 108, 0.48], mark: [132, 122, 0.95] }; },
  crab: (t) => { const C = t === 'shio' ? ['#ff9a72', '#e8432a', '#9a1a0e'] : mix3(['#ff9a72', '#e8432a', '#9a1a0e'], TASTE[t], 0.26); return {
    base: (x) => plate(x, '#4a9ad0', 124, 74, 26),
    food: [
      (x) => { for (const s of [-1, 1]) { for (const [a, b, c, d] of [[46, 100, 66, 98], [44, 110, 64, 116], [38, 116, 54, 128]]) { L(x, [[80 + s * 26, a + 50], [80 + s * a, b - 8], [80 + s * c, d]], 8, C[2]); L(x, [[80 + s * 26, a + 49], [80 + s * a, b - 9], [80 + s * c, d - 1]], 5, C[1]); } L(x, [[80 + s * 30, 88], [80 + s * 50, 76], [80 + s * 50, 60]], 11, C[2]); L(x, [[80 + s * 30, 87], [80 + s * 50, 75], [80 + s * 50, 60]], 7.4, C[1]); path(x, `M${80 + s * 50} 66C${80 + s * 32} 60 ${80 + s * 34} 36 ${80 + s * 46} 32C${80 + s * 44} 42 ${80 + s * 48} 46 ${80 + s * 52} 47C${80 + s * 56} 42 ${80 + s * 60} 36 ${80 + s * 58} 30C${80 + s * 74} 38 ${80 + s * 70} 62 ${80 + s * 50} 66Z`, lin(x, 0, 30, 0, 66, C[0], C[1], C[2])); } },
      (x) => { path(x, 'M36 96C36 74 56 66 80 66C104 66 124 74 124 96C124 114 104 122 80 122C56 122 36 114 36 96Z', lin(x, 0, 66, 0, 122, C[0], C[1], C[2])); path(x, 'M46 88C52 78 66 74 80 74', null, 5, 'rgba(255, 255, 255, 0.5)'); for (const [a, b] of [[52, 104], [108, 104], [104, 80], [116, 92]]) E(x, a, b, 3, 2.2, C[0]); for (const s of [-1, 1]) { L(x, [[80 + s * 10, 70], [80 + s * 12, 58]], 4, C[2]); ball(x, 80 + s * 12, 55, 5.4, 5.6, ['#5a5468', '#1c1826', '#080610']); } },
    ], top: [80, 74, 26, 8], face: [80, 98, 0.76], mark: [134, 130, 0.85], eyes: 1, pick: [104, 74] }; },
  takoyaki: (t) => { const S = t === 'shio' ? ['#d8a060', '#a86a2c', '#6a3c10'] : mix3(TASTE.sauce, TASTE[t], 0.62), b1 = (x, a, b) => { ball(x, a, b, 19, 18, DOUGH, 0, 0); drip(x, a, b - 8, 16.5, 8.6, S, 12, Math.round(a + b)); L(x, [[a - 10, b - 11], [a + 8, b - 6]], 1.9, '#fffbe8'); L(x, [[a - 7, b - 6], [a + 11, b - 10]], 1.9, '#fffbe8'); bits(x, a, b - 9, 11, 4.4, 8, Math.round(a), (u, v) => E(x, u, v, 1.6, 1, '#3f8a30')); }; return {
    base: (x) => { path(x, 'M8 96L152 96L138 134H22Z', lin(x, 0, 96, 0, 134, '#f0cc8a', '#cc9a50')); path(x, 'M8 96L30 78H130L152 96Z', '#a87434'); L(x, [[28, 108], [132, 108]], 1.4, 'rgba(120, 70, 20, 0.45)'); L(x, [[30, 121], [128, 121]], 1.4, 'rgba(120, 70, 20, 0.45)'); },
    food: [(x) => { b1(x, 44, 78); b1(x, 80, 74); b1(x, 116, 78); }, (x) => { b1(x, 36, 98); b1(x, 124, 98); b1(x, 80, 97); }, (x) => { path(x, 'M8 100L152 100L138 134H22Z', lin(x, 0, 100, 0, 134, '#f8d898', '#d8a65a')); L(x, [[28, 112], [132, 112]], 1.4, 'rgba(120, 70, 20, 0.35)'); }, (x) => { L(x, [[104, 78], [128, 36]], 3, '#e0b060'); }],
    top: [80, 66, 20, 7], face: [80, 118, 0.52], mark: [128, 122, 0.75] }; },

  // ───────── 野菜 ─────────
  salad: (t) => ({
    base: (x) => bowl(x, ['#fffaf0', '#f0e0c4', '#cdb48a'], '#ffffff', 88, 62, 18, 138),
    food: [
      (x) => { lettuce(x, 80, 84, 112, 20); lettuce(x, 58, 74, 62, 17); lettuce(x, 104, 72, 60, 18); lettuce(x, 80, 66, 50, 16); },
      (x) => { for (const [a, b, q] of [[60, 82, -0.3], [106, 84, 0.3]]) { x.save(); x.translate(a, b); x.rotate(q); E(x, 0, 0, 11, 7.6, '#4a9a34'); E(x, 0, -0.6, 9.4, 6.2, '#dcf4a8'); for (let i = 0; i < 6; i++) E(x, Math.cos(i * 1.05) * 4.6, Math.sin(i * 1.05) * 2.8, 1.2, 0.8, '#a4cc6a'); x.restore(); } tomato(x, 38, 80, 10); tomato(x, 122, 78, 10); tomato(x, 82, 62, 10); },
      (x) => { bits(x, 82, 78, 38, 11, 14, 5, (a, b) => { E(x, a, b + 0.8, 3, 2.4, '#d89a14'); E(x, a, b, 2.8, 2.1, '#ffe25a'); }); if (t !== 'shio' && t !== 'goma') zig(x, 80, 75, 68, 10, 7, TASTE[t], 3.6); if (t === 'goma') mark(x, t, 80, 76, 1.9); },
    ], top: [82, 62, 28, 9], face: [80, 114, 0.7], mark: t === 'goma' ? null : [104, 94, 0.72] }),
  corn: (t) => { const C = glaze(['#fff29a', '#ffd22e', '#e0980e'], t, 0.2), cob = (x, a, b, q) => { x.save(); x.translate(a, b); x.rotate(q); const d = 'M0 -54C15 -52 20 -28 20 0C20 22 14 36 0 36C-14 36 -20 22 -20 0C-20 -28 -15 -52 0 -54Z'; path(x, d, lin(x, -20, 0, 20, 0, C[1], C[0], C[1], C[2])); clip(x, d, () => { for (let j = 0; j < 14; j++) for (let i = -3; i <= 3; i++) { const u = i * 6.4 + (j % 2 ? 3.2 : 0), v = -52 + j * 6.6; R(x, u - 2.9, v - 2.9, 5.8, 5.8, 2.4, 'rgba(210, 130, 0, 0.4)'); R(x, u - 2.6, v - 3, 5, 4.8, 2.2, 'rgba(255, 246, 170, 0.62)'); } }); for (const s of [-1, 1]) path(x, `M0 46C${s * 26} 40 ${s * 32} 6 ${s * 24} -20C${s * 14} 0 ${s * 6} 14 0 24Z`, lin(x, 0, -20, 0, 46, '#b4e46a', '#4a9a34')); x.restore(); }; return {
    base: (x) => plate(x, '#8ac84a', 122, 72, 26), food: [(x) => cob(x, 54, 84, -0.42), (x) => cob(x, 108, 84, 0.42), (x) => { if (t !== 'shio' && t !== 'goma') { x.save(); x.translate(98, 56); x.rotate(0.42); drip(x, 13, 3, 15, 7, TASTE[t], 18, 5); x.restore(); } }],
    top: [80, 60, 20, 8], face: [118, 74, 0.55], mark: [80, 124, 1] }; },
  potato: (t) => ({
    base: (x) => plate(x, '#c8925a', 122, 70, 26),
    food: [
      (x) => { path(x, 'M22 98C22 74 48 64 80 64C112 64 138 74 138 98C138 120 112 130 80 130C48 130 22 120 22 98Z', lin(x, 0, 64, 0, 130, '#dca464', '#b07434', '#74440e')); bits(x, 80, 114, 52, 12, 16, 4, (a, b) => E(x, a, b, 2.4, 1.4, 'rgba(80, 40, 6, 0.4)')); },
      (x) => { path(x, 'M36 88C50 68 66 74 80 66C96 74 112 68 124 88C112 104 96 100 80 108C64 100 48 104 36 88Z', lin(x, 0, 66, 0, 108, '#fffbe0', '#ffe99a', '#f0c65a')); bits(x, 80, 88, 36, 13, 24, 8, (a, b) => E(x, a, b, 3, 1.8, 'rgba(255, 255, 255, 0.55)')); },
      (x) => { if (t !== 'shio' && t !== 'goma') drip(x, 80, 80, 24, 9, TASTE[t], 14, 6); },
    ], top: [80, 74, 24, 8], face: [80, 113, 0.62], mark: [80, 84, 0.95] }),
  stick: (t) => { const S = t === 'shio' ? TASTE.mayo : TASTE[t], st = (x, a, q, h, C, top) => { x.save(); x.translate(a, 106); x.rotate(q); R(x, -7, -h, 14, h, 3, lin(x, -7, 0, 7, 0, C[0], C[1], C[2])); if (top === 1) for (const u of [-5, 0, 5]) path(x, `M0 ${-h + 2}Q${u} ${-h - 10} ${u * 1.8} ${-h - 16}`, null, 4, '#4eaa3c'); if (top === 2) R(x, -7, -h, 5, h, 2, '#4a9a34'); x.restore(); }; return {
    base: (x) => plate(x, '#7ac8a0', 126, 66, 22),
    food: [
      (x) => { st(x, 46, -0.24, 66, ['#ffc078', '#ff8a2a', '#d05c0c'], 1); st(x, 62, -0.08, 74, ['#f4ffd0', '#c4e87a', '#84b83a'], 2); st(x, 78, 0.06, 68, ['#ffffff', '#fbf6ec', '#d8ccb8'], 1); st(x, 92, 0.22, 72, ['#ff9a78', '#ec4630', '#a81e12'], 0); st(x, 54, -0.16, 54, ['#fff49a', '#ffd22e', '#dca010'], 0); },
      Object.assign((x) => { path(x, 'M36 76H98L92 128H42Z', 'rgba(200, 238, 250, 0.62)', 3.4, '#3a1a10'); path(x, 'M38 78H96L95.4 84H38.6Z', 'rgba(255, 255, 255, 0.85)'); L(x, [[45, 90], [49, 120]], 4, 'rgba(255, 255, 255, 0.85)'); }, { bare: true }), // すきとおる コップ
      (x) => { path(x, 'M100 104H140C140 122 132 128 120 128C108 128 100 122 100 104Z', lin(x, 100, 0, 140, 0, '#ffffff', '#cfc4b8')); E(x, 120, 104, 20, 7.4, '#ffffff'); E(x, 120, 104, 17, 5.6, S[1]); E(x, 115, 102.4, 7, 1.8, S[0]); },
    ], top: [70, 46, 22, 8], face: [67, 104, 0.6], mark: t === 'mayo' || t === 'shio' || t === 'dressing' ? null : [120, 102, 0.6] }; },
  pumpkin: (t) => { const C = glaze(['#ffb85a', '#f08420', '#b0500a'], t, 0.12), S = t === 'shio' ? TASTE.butter : TASTE[t]; return {
    base: (x) => plate(x, '#b87ad0', 124, 70, 24),
    food: [
      (x) => { for (const [a, r] of [[-38, 26], [38, 26], [-20, 30], [20, 30], [0, 32]]) { E(x, 80 + a, 98, r, 32, lin(x, 80 + a - r, 0, 80 + a + r, 0, C[1], C[0], C[1], C[2])); } for (const a of [-52, -30, -10, 10, 30, 52]) path(x, `M${80 + a * 0.5} 68Q${80 + a} 98 ${80 + a * 0.6} 128`, null, 2.2, 'rgba(150, 60, 0, 0.35)'); },
      (x) => { E(x, 80, 72, 36, 11, C[2]); E(x, 80, 72, 32, 8.8, '#ffe28a'); E(x, 80, 72, 27, 6.6, lin(x, 0, 65, 0, 79, S[1], S[0])); },
      (x) => { x.save(); x.translate(124, 60); x.rotate(0.5); for (const a of [-14, 14, 0]) E(x, a, 0, 13, 10, lin(x, 0, -10, 0, 10, C[0], C[1])); path(x, 'M-3 -8C-4 -18 2 -22 8 -22L9 -17C5 -16 4 -12 4 -8Z', '#5a8a30'); x.restore(); },
    ], top: [78, 68, 26, 8], face: [80, 104, 0.9], mark: [34, 126, 0.95] }; },

  // ───────── パン ─────────
  toast: (t) => { const S = TASTE[t]; return {
    base: (x) => plate(x, '#6ab0e0', 124, 70, 24),
    food: [
      (x) => { x.save(); x.translate(12, -6); path(x, 'M34 72C24 56 38 40 80 40C122 40 136 56 126 72V120C126 126 122 128 116 128H44C38 128 34 126 34 120Z', '#8a4a14'); x.restore(); },
      (x) => { path(x, 'M30 74C20 56 36 42 78 42C120 42 134 56 124 74V122C124 128 120 131 114 131H40C34 131 30 128 30 122Z', lin(x, 0, 42, 0, 131, '#d8923e', '#a8601a')); path(x, 'M38 76C29 60 44 50 78 50C110 50 125 60 116 76V118C116 122 114 124 110 124H44C40 124 38 122 38 118Z', lin(x, 0, 50, 0, 124, '#fff2c8', '#f8d48a')); bits(x, 78, 90, 36, 32, 20, 9, (a, b) => E(x, a, b, 1.8, 1.1, 'rgba(200, 130, 50, 0.4)')); },
      (x) => { path(x, 'M46 78C38 64 54 57 78 58C100 56 114 64 108 78C112 92 106 98 108 108C100 118 90 108 80 116C66 122 60 110 48 112C40 104 48 92 46 78Z', lin(x, 0, 56, 0, 118, S[0], S[1], S[2])); path(x, 'M54 74C58 65 70 64 80 65', null, 4.4, 'rgba(255, 255, 255, 0.6)'); if (t === 'cheese') for (const [a, b] of [[62, 90], [94, 82], [86, 104]]) E(x, a, b, 4, 2.6, '#c87a10'); },
    ], top: [78, 66, 28, 9], face: [78, 92, 0.9], mark: t === 'cheese' ? null : [80, 62, 0.95] }; },
  melon: (t) => { const C = t === 'butter' ? ['#fff4b0', '#f4cc64', '#c08c24'] : mix3(['#fff4b0', '#f4cc64', '#c08c24'], TASTE[t], 0.66); return {
    base: (x) => plate(x, '#8ad06a', 124, 70, 24),
    food: [(x) => { const d = 'M18 104C18 66 46 50 80 50C114 50 142 66 142 104C142 126 118 131 80 131C42 131 18 126 18 104Z'; path(x, d, lin(x, 0, 50, 0, 131, C[0], C[1], C[2])); clip(x, d, () => { for (let i = -5; i < 8; i++) for (const s of [0, 1]) { const f = s ? (u) => 160 - u : (u) => u; path(x, `M${f(i * 22 - 20)} 134Q${f(i * 22 + 18)} 92 ${f(i * 22 + 34)} 46`, null, 4.4, C[2]); path(x, `M${f(i * 22 - 21)} 133Q${f(i * 22 + 17)} 91 ${f(i * 22 + 33)} 45`, null, 1.4, C[0]); } bits(x, 80, 84, 56, 32, 60, 5, (a, b) => R(x, a, b, 2.2, 1.8, 0.4, 'rgba(255, 255, 255, 0.85)')); }); path(x, 'M38 80C46 66 60 60 76 60', null, 6, 'rgba(255, 255, 255, 0.4)'); }],
    top: [80, 60, 28, 9], face: [80, 96, 0.96], mark: [132, 124, 0.95] }; },
  sand: (t) => { const S = TASTE[t], tri = (x, ox, oy) => { path(x, `M${ox - 34} ${oy + 30}L${ox + 6} ${oy - 32}L${ox + 40} ${oy + 30}Z`, '#e8d0a4', 6, '#e8d0a4'); path(x, `M${ox - 34} ${oy + 24}L${ox + 6} ${oy - 38}L${ox + 40} ${oy + 24}Z`, lin(x, 0, oy - 38, 0, oy + 24, '#ffffff', '#fff2da'), 5, '#fff6e6'); }, layerS = (x, ox, oy) => { R(x, ox - 38, oy + 18, 82, 9, 4, '#fff6e2'); lettuce(x, ox + 3, oy + 30, 84, 6); R(x, ox - 37, oy + 32, 80, 7, 3, S[1]); R(x, ox - 37, oy + 32, 80, 3, 1.5, S[0]); R(x, ox - 36, oy + 38, 78, 6, 3, '#ff9a90'); R(x, ox - 38, oy + 43, 82, 9, 4, lin(x, 0, oy + 43, 0, oy + 52, '#fff6e2', '#e8c890')); }; return {
    base: (x) => { board(x); }, food: [
      (x) => { x.save(); x.translate(30, -12); tri(x, 74, 62); layerS(x, 74, 62); x.restore(); }, (x) => { x.save(); x.translate(-16, 4); tri(x, 76, 62); layerS(x, 76, 62); x.restore(); }, (x) => { L(x, [[66, 24], [66, 70]], 2.6, '#e0b060'); ball(x, 66, 24, 6, 6, ['#ff9a80', '#ee3a2a', '#a81410']); }],
    top: [92, 38, 16, 7], face: [66, 74, 0.56], mark: [132, 118, 0.95] }; },
  burger: (t) => { const S = TASTE[t]; return {
    base: (x) => plate(x, '#e84a3a', 126, 68, 22),
    food: [
      (x) => { path(x, 'M30 112H130C132 126 122 133 108 133H52C38 133 28 126 30 112Z', lin(x, 0, 112, 0, 133, DOUGH[0], DOUGH[1], DOUGH[2])); },
      (x) => { R(x, 27, 98, 106, 17, 8, lin(x, 0, 98, 0, 115, MEAT[0], MEAT[1], MEAT[2])); P(x, [[30, 97], [130, 97], [118, 108], [100, 100], [84, 113], [66, 100], [46, 107]], '#ffc83a'); },
      (x) => { lettuce(x, 80, 94, 112, 8); R(x, 34, 82, 92, 9, 4, '#ee3a2a'); R(x, 34, 82, 92, 3.4, 2, '#ff8a70'); R(x, 38, 77, 84, 7, 3.4, S[1]); for (const a of [50, 74, 104]) ball(x, a, 85, 5, 7, S, 0, 0); },
      (x) => { path(x, 'M28 78C28 48 52 36 80 36C108 36 132 48 132 78C126 84 34 84 28 78Z', lin(x, 0, 36, 0, 82, '#ffd890', '#e8a04a', '#b4681c')); path(x, 'M42 62C48 50 62 45 74 44', null, 5.4, 'rgba(255, 255, 255, 0.5)'); for (const [a, b] of [[60, 52], [76, 46], [94, 48], [108, 56], [84, 56], [52, 62], [116, 66]]) E(x, a, b, 3, 1.9, '#fff4d0', a); },
    ], top: [80, 42, 26, 8], face: [80, 66, 0.66], mark: [136, 122, 0.95] }; },
  hotdog: (t) => { const S = t === 'butter' ? TASTE.ketchup : TASTE[t]; return {
    base: (x) => plate(x, '#f0b030', 122, 74, 26),
    food: [
      (x) => path(x, 'M14 92C14 72 34 66 80 66C126 66 146 72 146 92C146 112 126 118 80 118C34 118 14 112 14 92Z', lin(x, 0, 66, 0, 118, '#e8a854', '#b87024')),
      (x) => { lettuce(x, 80, 88, 128, 9); path(x, 'M8 88C10 74 28 72 80 72C132 72 150 74 152 88C150 102 132 102 80 102C28 102 10 102 8 88Z', lin(x, 0, 72, 0, 102, '#ff9a78', '#dc5034', '#8e2414')); path(x, 'M24 80C40 76 60 76 84 76', null, 4, 'rgba(255, 255, 255, 0.5)'); },
      (x) => { path(x, 'M14 100C16 92 40 96 80 96C120 96 144 92 146 100C146 122 126 128 80 128C34 128 14 122 14 100Z', lin(x, 0, 94, 0, 128, '#ffdc98', '#e8a450', '#b46a1e')); path(x, 'M28 107C50 103 90 103 112 104', null, 3.6, 'rgba(255, 255, 255, 0.4)'); },
      (x) => zig(x, 80, 84, 112, 12, 12, S, 5.4),
    ], top: [80, 76, 34, 8], face: [80, 113, 0.56], mark: [138, 128, 0.85] }; },
  pizza: (t) => { const C = mix3(['#fff0a0', '#ffd050', '#e8a020'], TASTE[t], t === 'cheese' || t === 'butter' ? 0.1 : 0.5); return {
    base: (x) => { board(x, 12, 116, 136, 20); },
    food: [
      (x) => { E(x, 80, 100, 70, 36, '#a8641c'); E(x, 80, 95, 70, 36, lin(x, 0, 60, 0, 131, '#f8cc80', '#d8923a')); E(x, 80, 95, 60, 29, '#d83a20'); E(x, 80, 94, 57, 27, lin(x, 0, 68, 0, 121, C[0], C[1], C[2])); bits(x, 80, 94, 50, 22, 22, 6, (a, b) => E(x, a, b, 6, 2.8, 'rgba(255, 255, 230, 0.45)')); },
      (x) => { for (const [a, b] of [[48, 88], [104, 82], [70, 108], [112, 106], [78, 80]]) { E(x, a, b + 1.6, 9.4, 5.8, '#8e1c14'); E(x, a, b, 9.4, 5.6, lin(x, 0, b - 5, 0, b + 5, '#ff7a5a', '#d8301e')); E(x, a - 3, b - 1, 1.8, 1, '#ffb09a'); } for (const [a, b] of [[60, 98], [92, 96], [94, 114]]) { E(x, a, b, 5, 3, '#2e8a34'); E(x, a, b, 2.4, 1.3, C[1]); } for (const [a, b, q] of [[36, 100, 0.4], [124, 92, -0.4], [62, 76, 0.2]]) E(x, a, b, 6, 2.8, '#5cb840', q); },
      Object.assign((x) => { for (const q of [0.35, 1.4, 2.45]) L(x, [[80 - Math.cos(q) * 62, 95 - Math.sin(q) * 31], [80 + Math.cos(q) * 62, 95 + Math.sin(q) * 31]], 1.3, 'rgba(130, 60, 10, 0.45)'); }, { bare: true }),
    ], top: [80, 82, 34, 11], face: [80, 94, 0.72], mark: [138, 124, 0.95] }; },

  // ───────── あまい物 ─────────
  cake: (t) => { const S = t === 'vanilla' ? ['#ffffff', '#fff6e4', '#ead2ac'] : mix3(['#ffffff', '#fff6e4', '#ead2ac'], TASTE[t], t === 'choco' ? 0.86 : 0.55), I = t === 'choco' ? ['#a86a40', '#7a4422', '#4a2410'] : ['#ffeab0', '#f8cc74', '#d89a3c']; return {
    base: (x) => { E(x, 80, 136, 30, 7, '#c8bcb0'); plate(x, '#ff9ab4', 122, 70, 23); },
    food: [
      (x) => { path(x, 'M28 78V112C28 122 52 130 80 130C108 130 132 122 132 112V78Z', lin(x, 28, 0, 132, 0, I[0], I[1], I[2])); path(x, 'M28 92C40 103 60 106 80 106C100 106 120 103 132 92V100C120 111 100 114 80 114C60 114 40 111 28 100Z', S[0]); for (const [a, b] of [[44, 104], [66, 109], [92, 109], [114, 104]]) E(x, a, b, 5, 3.2, TASTE.berry[1]); },
      (x) => { E(x, 80, 76, 52, 18, S[1]); const n = 9; x.fillStyle = lin(x, 0, 62, 0, 100, S[0], S[1], S[2]); x.beginPath(); x.ellipse(80, 76, 53, 18, 0, Math.PI, 0); for (let i = n; i > 0; i--) { const a = 27 + (106 * i) / n, b = 27 + (106 * (i - 1)) / n, m = (a + b) / 2, y = (u) => 76 + 17 * Math.sqrt(Math.max(0, 1 - ((u - 80) / 53) ** 2)); x.lineTo(a, y(a)); x.bezierCurveTo(a, y(m) + 15 + (i % 3) * 4, b, y(m) + 15 + (i % 3) * 4, b, y(b)); } x.closePath(); x.fill(); E(x, 80, 74, 47, 14.6, lin(x, 0, 60, 0, 90, S[0], S[1])); },
      (x) => { for (const [a, b] of [[40, 74], [58, 66], [102, 66], [120, 74], [54, 84], [106, 84]]) cream(x, a, b, 0.66, S); },
      (x) => { if (t === 'vanilla') { berry(x, 72, 72, 1); berry(x, 92, 74, 0.9); } else { mark(x, t, 70, 72, 1.1); mark(x, t, 92, 74, 1); } },
    ], top: [80, 62, 26, 9], face: [80, 115, 0.72], faceBg: I[1], mark: null }; },
  pudding: (t) => { const C = t === 'vanilla' ? ['#fff0a8', '#ffd45e', '#e8a428'] : mix3(['#fff0a8', '#ffd45e', '#e8a428'], TASTE[t], 0.72); return {
    base: (x) => { E(x, 80, 137, 26, 6, '#c8bcb0'); plate(x, '#ffc84a', 122, 66, 22); },
    food: [
      (x) => { path(x, 'M46 62C48 56 112 56 114 62L130 116C128 128 104 132 80 132C56 132 32 128 30 116Z', lin(x, 34, 0, 126, 0, C[1], C[0], C[1], C[2])); path(x, 'M44 78L36 112', null, 6, 'rgba(255, 255, 255, 0.5)'); },
      (x) => drip(x, 80, 62, 35, 11, t === 'choco' ? ['#8a5030', '#4a2410', '#2a1006'] : ['#c87a30', '#8a4412', '#4e2006'], 24, 6),
      (x) => { cream(x, 80, 54, 1.15); if (t === 'vanilla') path(x, 'M82 26C88 18 98 18 100 16', null, 2, '#3f8a30'); },
      (x) => { if (t === 'vanilla') { ball(x, 81, 34, 8.4, 8.2, ['#ff9a90', '#e8263e', '#980a20']); path(x, 'M83 27C88 20 94 18 100 18', null, 2.2, '#3f8a30'); } else mark(x, t, 81, 33, 0.95); },
    ], top: [80, 54, 24, 8], face: [80, 104, 0.86], mark: null, pick: [98, 62] }; },
  ice: (t) => { const A = t === 'vanilla' ? ['#ffffff', '#fff2cc', '#e4c890'] : TASTE[t], B = t === 'berry' ? ['#ffffff', '#fff2cc', '#e4c890'] : ['#ffc4d0', '#ff8ca8', '#d85078'], sc = (x, a, b, r, C, sd) => { ball(x, a, b, r, r * 0.95, C); bits(x, a, b, r * 0.8, r * 0.7, 14, sd, (u, v, q) => E(x, u, v, 1.6 + q() * 1.4, 1, q() > 0.5 ? C[0] : C[2])); path(x, `M${a - r - 2} ${b + r * 0.55}q${r * 0.25} ${r * 0.42} ${r * 0.5} 0q${r * 0.28} ${r * 0.5} ${r * 0.56} 0q${r * 0.28} ${r * 0.46} ${r * 0.54} 0q${r * 0.25} ${r * 0.4} ${r * 0.52} 0L${a + r * 0.8} ${b + r * 0.2}H${a - r * 0.8}Z`, C[1]); }; return {
    base: (x) => { E(x, 80, 140, 30, 6, 'rgba(120, 90, 70, 0.28)'); path(x, 'M70 118H90L92 134H104C108 134 108 140 104 140H56C52 140 52 134 56 134H68Z', lin(x, 56, 0, 104, 0, '#eafaff', '#a8d4e8')); },
    food: [
      (x) => { x.save(); x.translate(116, 48); x.rotate(0.5); R(x, -9, -30, 18, 56, 3, lin(x, -9, 0, 9, 0, '#ffd890', '#dc9840')); for (let i = 0; i < 6; i++) L(x, [[-8, -24 + i * 9], [8, -18 + i * 9]], 1.2, 'rgba(140, 70, 10, 0.5)'); for (let i = 0; i < 6; i++) L(x, [[8, -24 + i * 9], [-8, -18 + i * 9]], 1.2, 'rgba(140, 70, 10, 0.5)'); x.restore(); },
      (x) => sc(x, 58, 74, 25, B, 4), (x) => sc(x, 102, 74, 25, ['#ffffff', '#fff2cc', '#e4c890'], 7), (x) => sc(x, 80, 58, 28, A, 9),
      (x) => { path(x, 'M24 82H136C134 106 112 122 80 122C48 122 26 106 24 82Z', lin(x, 24, 0, 136, 0, '#d4f2fc', '#ffffff', '#b4dcee', '#90c4dc')); E(x, 80, 83, 56, 7, 'rgba(255, 255, 255, 0.85)'); path(x, 'M38 92C42 104 52 111 62 114', null, 5, 'rgba(255, 255, 255, 0.85)'); },
    ], top: [80, 38, 20, 7], face: [80, 62, 0.74], mark: [120, 104, 0.8] }; },
  dango: (t) => { const C = t === 'vanilla' ? RICE : TASTE[t], sk = (x, ox, q, L3) => { x.save(); x.translate(ox, 84); x.rotate(q); L(x, [[0, 58], [0, -40]], 4.6, '#c8924a'); L(x, [[-0.8, 58], [-0.8, -40]], 1.5, '#f4d08a'); L3.forEach((c, i) => ball(x, 0, -26 + i * 27, 16.6, 14.8, c)); x.restore(); }, PK = ['#ffd4e0', '#ff9ab8', '#dc5f86'], GR = ['#dcf0a8', '#a4cc5a', '#6a942a']; return {
    base: (x) => slab(x, ['#c86a6a', '#a04050', '#6a2434']),
    food: [(x) => sk(x, 46, -0.24, [PK, RICE, GR]), (x) => sk(x, 114, 0.24, [PK, RICE, GR]), (x) => sk(x, 80, 0, [C, C, C])],
    top: [80, 46, 16, 7], face: [80, 59, 0.44], faces: [[80, 86, 0.44], [80, 113, 0.44]], mark: [136, 122, 0.95] }; },
  cookie: (t) => { const C = mix3(['#ffdc98', '#e8a850', '#b06c1e'], TASTE[t], t === 'vanilla' ? 0 : 0.5), ck = (x, a, b, r, sd, kind) => { E(x, a, b + 3.4, r, r * 0.86, C[2]); if (kind === 2) { star(x, a, b, r * 1.22, 0.6); x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = C[1]; x.stroke(); x.fillStyle = lin(x, 0, b - r, 0, b + r, C[0], C[1]); x.fill(); } else { ball(x, a, b, r, r * 0.86, C, 0, 0.35); } bits(x, a, b, r * 0.72, r * 0.6, kind === 2 ? 5 : 9, sd, (u, v) => { E(x, u, v + 0.8, 3.6, 2.7, '#3e1c0c'); E(x, u, v, 3.4, 2.4, t === 'choco' ? '#fff0d0' : '#7a4424'); }); }; return {
    base: (x) => plate(x, '#b48ae0', 122, 70, 25),
    food: [(x) => ck(x, 80, 66, 25, 3, 0), (x) => ck(x, 46, 88, 25, 5, 0), (x) => ck(x, 114, 88, 23, 8, 2), (x) => ck(x, 80, 104, 29, 12, 0)],
    top: [80, 54, 20, 8], face: [80, 103, 0.8], mark: [136, 124, 0.95] }; },
  donut: (t) => { const S = t === 'vanilla' ? ['#ffffff', '#fff4e2', '#e8d0a8'] : TASTE[t]; return {
    base: (x) => plate(x, '#ff9ad0', 124, 70, 24),
    food: [(x) => {
      const hole = (cy, rx, ry, o) => { const p = new Path2D(); p.ellipse(80, cy, rx, ry, 0, 0, TAU); p.ellipse(80, o, 19, 9.6, 0, 0, TAU); return p; };
      x.fillStyle = lin(x, 0, 60, 0, 130, '#f4bc64', '#d08a34', '#8a4e10'); x.fill(hole(96, 60, 35, 86), 'evenodd');
      const g = new Path2D('M20 88C18 58 48 50 80 50C112 50 142 58 140 88C136 104 126 96 118 106C108 116 98 100 86 110C74 118 66 102 54 108C42 112 26 104 20 88Z'); g.ellipse(80, 80, 20, 9.4, 0, 0, TAU); x.fillStyle = lin(x, 0, 50, 0, 112, S[0], S[1], S[2]); x.fill(g, 'evenodd');
      path(x, 'M36 78C42 64 58 58 74 57', null, 6, 'rgba(255, 255, 255, 0.55)'); x.save(); x.clip(g, 'evenodd'); const K = ['#ffe04a', '#5ad0f0', '#ff6a8a', '#8ae05a', '#ffffff']; bits(x, 80, 78, 56, 26, 34, 4, (a, b, r, i) => { x.save(); x.translate(a, b); x.rotate(r() * 3); R(x, -3.6, -1.4, 7.2, 2.9, 1.4, K[i % 5]); x.restore(); }); x.restore();
    }], top: [80, 58, 28, 8], face: [80, 116, 0.5], mark: [138, 124, 0.9] }; },

  // ───────── スープ ─────────
  miso: (t) => { const C = mix3(TASTE.miso, soupOf(t), 0.92); return {
    base: (x) => { bowl(x, ['#d8404a', '#a82030', '#5e0e1a'], '#2a1014', 80, 62, 25); liquid(x, C, 82, 56, 20.5); path(x, 'M34 108C60 124 100 124 126 108', null, 3, '#ffd45e'); },
    food: [(x) => { for (const [a, b] of [[48, 78], [98, 74], [72, 92]]) { P(x, [[a - 9, b - 2], [a, b - 7], [a + 10, b - 3], [a + 1, b + 3]], '#ffffff'); P(x, [[a - 9, b - 2], [a + 1, b + 3], [a + 1, b + 9], [a - 9, b + 4]], '#f0e6d4'); P(x, [[a + 1, b + 3], [a + 10, b - 3], [a + 10, b + 3], [a + 1, b + 9]], '#dccdb4'); } for (const [a, b, q] of [[112, 88, 0.4], [72, 70, 0.2]]) E(x, a, b, 9, 3.4, '#2e6a44', q); for (const [a, b] of [[98, 94], [54, 92], [84, 80], [120, 80]]) { E(x, a, b, 4, 2.6, '#4eaa3c'); E(x, a, b, 2, 1.2, '#e0f4a8'); } }],
    top: [80, 80, 30, 9], face: [80, 112, 0.66], mark: [128, 132, 0.8] }; },
  stew: (t) => { const C = mix3(TASTE.cream, soupOf(t), 0.86); return {
    base: (x) => { for (const s of [-1, 1]) R(x, 80 + s * 66 - 11, 86, 22, 13, 5, '#e89a3a'); bowl(x, ['#ffc46a', '#ee9636', '#a85e10'], '#fff0d4', 82, 62, 26, 138); liquid(x, C, 84, 56, 21.5); },
    food: [(x) => { carrot(x, 46, 84, 9); carrot(x, 104, 92, 8); for (const [a, b] of [[76, 72], [62, 97]]) { ball(x, a, b, 9, 6.6, ['#fffbe0', '#ffe494', '#d8a83e'], 0, 0.4); } broccoli(x, 112, 74, 0.72); ball(x, 84, 97, 9, 6, MEAT); for (const [a, b] of [[96, 80], [60, 74], [122, 88], [70, 86]]) E(x, a, b, 3, 2.2, '#6ac04a'); }],
    top: [80, 78, 30, 9], face: [80, 118, 0.66], mark: [128, 134, 0.8] }; },
  potage: (t) => { const C = mix3(['#fff4b0', '#ffdc64', '#dca428'], TASTE[t], t === 'cream' ? 0.4 : 0.9); return {
    base: (x) => { plate(x, '#7ab8e8', 128, 62, 19); L(x, [[128, 82], [148, 84], [146, 106], [122, 110]], 11, '#c8d8e8'); L(x, [[128, 82], [147, 85], [145, 105], [122, 109]], 6, '#ffffff'); path(x, 'M26 72H130C130 108 116 128 78 128C40 128 26 108 26 72Z', lin(x, 26, 0, 130, 0, '#dce8f4', '#ffffff', '#ffffff', '#b8c8dc')); path(x, 'M32 96C50 108 106 108 124 96', null, 4, '#7ab8e8'); E(x, 78, 72, 52, 21, '#ffffff'); E(x, 78, 73, 46, 17, lin(x, 0, 56, 0, 90, C[2], C[1], C[0])); },
    food: [(x) => { x.strokeStyle = '#fffdf2'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.24, r = 4 + i * 0.46; x.lineTo(78 + Math.cos(a) * r, 73 + Math.sin(a) * r * 0.36); } x.stroke(); }, (x) => { for (const [a, b, q] of [[56, 70, 0.3], [98, 68, -0.3], [84, 80, 0.1], [106, 78, 0.5]]) { x.save(); x.translate(a, b); x.rotate(q); R(x, -5.4, -4, 11, 9, 2, '#a8661c'); R(x, -5.4, -5.4, 11, 7.4, 2, '#f4c060'); x.restore(); } }],
    top: [78, 68, 28, 8], face: [78, 110, 0.66], mark: [134, 134, 0.75] }; },
  ramen: (t) => { const C = mix3(['#ffd890', '#e8a850', '#b0702a'], soupOf(t), 0.88); return {
    base: (x) => { bowl(x, ['#f25a4a', '#cc2e2a', '#781414'], '#fff4e0', 82, 66, 25, 138); liquid(x, C, 84, 60, 21.4); for (let i = 0; i < 7; i++) { const a = 36 + i * 14.6, y = 112 + Math.sin(((i + 0.5) / 7) * Math.PI) * 6; path(x, `M${a - 5} ${y + 4}V${y - 5}H${a + 5}V${y + 2}H${a - 1}V${y - 1}`, null, 1.9, '#ffd45e'); } },
    food: [
      (x) => { for (let i = 0; i < 9; i++) path(x, `M${36 + i * 9} ${84 + (i % 3) * 3}Q${46 + i * 9} ${74 + (i % 2) * 4} ${58 + i * 8} ${88 - (i % 2) * 5}`, null, 4.6, '#d8a030'); for (let i = 0; i < 9; i++) path(x, `M${36 + i * 9} ${83 + (i % 3) * 3}Q${46 + i * 9} ${73 + (i % 2) * 4} ${58 + i * 8} ${87 - (i % 2) * 5}`, null, 2.6, '#ffe894'); },
      (x) => { R(x, 104, 52, 24, 32, 2, lin(x, 104, 52, 128, 84, NORI[0], NORI[1], NORI[2])); },
      (x) => { for (const [a, b] of [[48, 78], [60, 86]]) { E(x, a, b + 2, 15, 9, '#8a4424'); E(x, a, b, 15, 9, '#f4c0a0'); E(x, a, b, 12, 6.8, '#d88a64'); path(x, `M${a - 8} ${b}Q${a} ${b - 5} ${a + 8} ${b + 1}`, null, 2, '#ffe4cc'); } },
      (x) => { E(x, 92, 80, 13, 9, '#ffffff'); ball(x, 92, 80, 7.4, 5.4, ['#ffd45a', '#ff9a1a', '#cc6208'], 0, 0.4); E(x, 112, 90, 10, 7, '#ffffff'); x.strokeStyle = '#ff7a9a'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 26; i++) x.lineTo(112 + Math.cos(i * 0.4) * i * 0.24, 90 + Math.sin(i * 0.4) * i * 0.16); x.stroke(); for (const [a, b] of [[76, 92], [84, 96], [70, 74], [100, 98]]) { E(x, a, b, 3.8, 2.5, '#4eaa3c'); E(x, a, b, 1.8, 1.1, '#e0f4a8'); } },
    ], top: [74, 70, 26, 9], face: [80, 119, 0.64], faceBg: '#cc2e2a', mark: [134, 134, 0.75] }; },
  nabe: (t) => { const C = mix3(['#ffe0a0', '#e8b45a', '#a8762a'], soupOf(t), 0.88); return {
    base: (x) => { R(x, 40, 132, 80, 9, 4, '#5a4a44'); for (const s of [-1, 1]) path(x, `M${80 + s * 60} 88C${80 + s * 84} 82 ${80 + s * 84} 104 ${80 + s * 58} 100Z`, '#6a4a3a'); path(x, 'M14 88H146C146 118 124 134 80 134C36 134 14 118 14 88Z', lin(x, 14, 0, 146, 0, '#8a6450', '#b88a6c', '#8a6450', '#54382a')); path(x, 'M22 104C48 120 112 120 138 104', null, 4, '#e8d0b0'); E(x, 80, 86, 66, 24, '#d8b494'); E(x, 80, 86, 60, 20.4, '#4a3024'); liquid(x, C, 88, 57, 18.6); },
    food: [
      (x) => { for (const [a, b] of [[40, 80], [52, 74], [64, 80]]) path(x, `M${a - 9} ${b + 10}C${a - 12} ${b - 8} ${a - 2} ${b - 18} ${a + 4} ${b - 14}C${a + 12} ${b - 6} ${a + 10} ${b + 6} ${a + 6} ${b + 10}Z`, lin(x, 0, b - 16, 0, b + 10, '#b8e470', '#fdfff0')); path(x, 'M100 90C98 68 104 60 114 62C122 64 120 76 118 90Z', '#f4e4cc'); E(x, 110, 63, 15, 9, lin(x, 0, 54, 0, 72, '#b87440', '#6a3a18')); L(x, [[104, 62], [116, 62]], 2, '#fff0d4'); L(x, [[110, 58], [110, 66]], 2, '#fff0d4'); },
      (x) => { P(x, [[72, 78], [86, 73], [98, 78], [84, 84]], '#ffffff'); P(x, [[72, 78], [84, 84], [84, 94], [72, 88]], '#f0e6d4'); P(x, [[84, 84], [98, 78], [98, 88], [84, 94]], '#dccdb4'); carrot(x, 60, 94, 9); star(x, 60, 93, 6, 0.6, 5); x.fillStyle = '#ffd08a'; x.fill(); ball(x, 112, 94, 9.4, 7, ['#ffd0b0', '#e8946a', '#a85a34'], 0, 0.4); ball(x, 98, 98, 8.4, 6.2, ['#ffd0b0', '#e8946a', '#a85a34'], 0, 0.4); L(x, [[40, 96], [30, 88]], 5, '#e8f4c0'); L(x, [[46, 98], [36, 90]], 5, '#8ccc50'); },
    ], top: [80, 74, 32, 9], face: [80, 116, 0.68], mark: [132, 132, 0.8] }; },
};
