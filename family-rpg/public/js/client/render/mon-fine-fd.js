// 家族ダンジョンの 主と 小さな 魔物（はじめから こまかい 絵 res 8）
//   fd_nushi … 主「チョロマル」: 大きな 耳・ふさふさの しっぽ・赤い マフラー。すばしっこい いたずらっ子
//     ~run（走る）・~panic（囲まれて あわてる）・~tease（べーっ）・~dizzy（目を 回す）・~tired（へとへと）
//   fd_mame  … 小さな「チョロマメ」: まんまる・大きな 耳・頭に 葉。~panic
//     ~fake … 分身（みどりの マフラー・頭に 葉）／ fd_nushi2 … 弟分「チョロスケ」（だいだい色）
//   fd_mame2 …「トビマメ」（もも色・長い 耳。よく はねる）
//   fd_oni・fd_oni2 … 鬼ごっこの 鬼（まんまるな 体・とぼけた 顔・ぐるぐるの あめ）。~run ~dash ~laugh ~tired
//   ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）。左を 向く
import { M6, TAU } from './mon-fine-kit.js';
import { stand, E } from './mon-fine-c15a.js';
import { soft } from './mon-fine-d3.js';

const LINE = '#2a2038';
const FUR_ = soft(['#2c5a8c', '#3f7cb4', '#5aa2d6', '#86c4ec', '#bfe2fa', '#f2fbff'], '#1a3358');
const FURD_ = soft(['#234a78', '#33689c', '#4888bc', '#6caad4', '#a2ceea', '#dcf0fc'], '#152a4a');
const BELLY = soft(['#c8a888', '#e2c8a8', '#f6e4c8', '#fdf3e0', '#fffaf0', '#ffffff'], '#6a4a3a');
const PINK = soft(['#c4607c', '#dc7c96', '#f49eb2', '#ffc0cc', '#ffdee4', '#ffffff'], '#6a2c44');
const SCARF_ = soft(['#a82838', '#cc3c44', '#ee5c54', '#ff8872', '#ffb8a0', '#fff0e4'], '#5a1424');
const STAR = soft(['#c08a18', '#e0ac2c', '#ffd048', '#ffe27c', '#fff2b8', '#ffffff'], '#6a4a10');
const MAWS = M6(['#4a1228', '#6e1e38', '#96344c', '#c05066', '#e48894', '#ffc4c4'], '#300a1c');
const TON = soft(['#d04a68', '#e8667e', '#ff8a9a', '#ffaab4', '#ffd0d4', '#ffffff'], '#7a2038');
const NUT_ = soft(['#a86a34', '#c88a48', '#e4ac66', '#f6cc90', '#ffe8c0', '#fffaf0'], '#5a3418');
const NUTD_ = soft(['#8c5628', '#ac723a', '#cc9454', '#e2b47a', '#f4d4a8', '#fff0d8'], '#4a2a14');
const LEAF_ = soft(['#2f8a3e', '#45a84e', '#6cc862', '#98e084', '#c8f4b0', '#f4ffe8'], '#1a4a28');
const spiralEye = (K, x, y, r) => { K.ball(x, y, r, r * 1.05, BELLY, { cast: false, ol: 'soft' }); K.ink(Array.from({ length: 15 }, (_, i) => { const a = i * 0.8, q = r * 0.82 * (1 - i / 16); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), 4, LINE); };
const star5 = (x, y, r, a = -Math.PI / 2, q = 0.5) => Array.from({ length: 10 }, (_, i) => { const R = i % 2 ? r * q : r, t = a + i * TAU / 10; return [x + Math.cos(t) * R, y + Math.sin(t) * R, i % 2 ? 0 : 1]; });

// 耳: ねもと（x, y）から a の 向きへ。長い しずくの 形
const ear = (K, x, y, a, L, w, m, inn) => { const T = K.sub(x, y, a); T.poly([[-w * 0.6, 2], [-w, -L * 0.45], [-w * 0.55, -L * 0.86], [0, -L], [w * 0.55, -L * 0.86], [w, -L * 0.45], [w * 0.6, 2]], m); T.poly([[-w * 0.34, 0], [-w * 0.56, -L * 0.42], [0, -L * 0.8], [w * 0.56, -L * 0.42], [w * 0.34, 0]], inn, { ol: 'none', cast: false }); };

// ═════ チョロマル ═════
const ORG = { FUR: soft(['#a8501c', '#cc6c28', '#f09440', '#ffb868', '#ffd89c', '#fff6e4'], '#5a2810'), FURD: soft(['#8a4018', '#b05a22', '#d47c34', '#eca058', '#fcc88c', '#ffeed4'], '#4a200e'), SCARF: soft(['#1f6a5a', '#2c8c74', '#46b494', '#7cd8b4', '#b8f0d8', '#f0fff8'], '#123c34') };
const FAKE = { SCARF: soft(['#3a7a2c', '#52a03c', '#78c858', '#a4e484', '#d0f8b8', '#f8ffe8'], '#1e4418'), leaf: true };
function nushi(k = '', C = {}) {
  const FUR = C.FUR || FUR_, FURD = C.FURD || FURD_, SCARF = C.SCARF || SCARF_;
  return (cv, S) => {
    const run = k === 'run', diz = k === 'dizzy' || S.down, pan = k === 'panic', tea = k === 'tease', tir = k === 'tired';
    const K = stand(cv, S, { go: 12, fall: 0.06 }), t = S.t * TAU, w = S.sway;
    const hop = S.idle ? (run ? -Math.abs(Math.sin(t)) * 6 : pan ? Math.sin(t * 3) * 1 : 0) : 0, sq = (diz ? 5 : tir ? 3 : 0) + S.wind * 4 + S.down * 6;
    const by = Math.min(3, hop + sq - S.breath * (tir ? 1.4 : 0.7)), px = pan ? Math.sin(t * 3) * 1.4 : 0, B = K.sub(px, by, (run ? -0.12 : 0) + S.hit * -0.12);
    // しっぽ（星の さき）
    { const q = w * 3 + (run ? 6 : 0), lo = diz || tir ? 10 : 0, up = Math.max(0, by) + 1 + S.hit * 3, P = [[12, -10 - up], [26, -10 - up], [37 + q * 0.4, -21 - up + lo * 0.7], [37 + q, -36 + lo], [29 + q, -48 + lo * 1.2]];
      B.tube(P, [6, 9.5, 12, 11, 7], FURD, { root: true }); B.tube([[33 + q * 0.4, -20 + lo * 0.7], [33 + q, -34 + lo], [27 + q, -45 + lo * 1.2]], [4, 4.6, 2.4], FUR, { ol: 'none', cast: false });
      B.poly(star5(27 + q, -53 + lo * 1.25, 10.5, -1.4 + w * 0.12), STAR, {}, 2); }
    // 足
    const st = S.idle && run ? Math.sin(t) : 0;
    for (const [x, m, s] of [[9, FURD, -1], [-8, FUR, 1]]) { const f = [x + st * s * 9 - S.hit * 4 * s, -3 - S.hit * 1.6 - Math.max(0, st * s) * 5]; K.tube([[x * 0.8 + px, -13 + by * 0.5], [f[0], f[1] - 1]], [5.4, 4.6], m, { root: true }); K.ball(f[0] - 2.4, f[1], 6.6, 3.8, BELLY, { cast: false }); }
    // 体
    const id = B.ball(0, -19, 15.4, 14.6, FUR); B.ball(-4, -16, 10.4, 11, BELLY, { ol: 'none', clip: id, cast: false });
    // うしろの 手
    const arm = (x, s, m) => { const e = pan ? [x + s * 14, -36 + Math.sin(t * 3 + s) * 3] : tea && s < 0 ? [-23, -42] : diz ? [x + s * 7, -12] : [x + s * (7 + S.hit * 6) - S.hit * 8, -19 + S.flap * 1.2 - S.wind * 6 - (run ? 5 : 0)]; B.tube([[x, -24], [(x + e[0]) / 2 + s * 2.4, (-24 + e[1]) / 2 + 2], e], [4, 3.6, 3.8], m, { root: true }); B.ball(e[0], e[1], 4.4, 4.2, BELLY, { cast: false }); };
    arm(11, 1, FURD);
    // マフラー
    { const f = w * 2.4 + (run ? 10 : 0); B.tube([[10, -28], [22 + f * 0.5, -28 - (run ? 6 : -4)], [32 + f, -23 - (run ? 10 : -5) + w * 2]], [4.4, 5, 5.8], SCARF, { root: true }); }
    // 頭
    const hx = -4, hy = -48, H = B.sub(hx, hy + (tir ? 3 : 0), (diz && S.idle ? Math.sin(t) * 0.1 : w * 0.03) + S.hit * -0.1 + (tea ? 0.1 : 0) + (tir ? -0.06 : 0));
    const ea = diz || tir ? 1.15 : run ? 0.95 : pan ? 0.1 : 0.42, wig = S.ear * 0.1;
    ear(H, 11, -13, ea + wig, 30, 8.4, FURD, PINK); 
    const hd = H.ball(0, 0, 21.4, 19, FUR); H.ball(-5, 9.5, 14.6, 9.6, BELLY, { ol: 'none', clip: hd, cast: false }); H.poly([[-9, -20], [-4, -8], [3, -8], [8, -20]], FURD, { ol: 'none', clip: hd, cast: false });
    ear(H, -11, -13, -ea * (run ? -0.62 : 0.9) - wig, 31, 8.8, FUR, PINK);
    for (const [x, l, a] of [[-3, 9, -0.5], [0.6, 11, 0], [4, 8.6, 0.5]]) { const T = H.sub(x, -17, a + w * 0.06); T.lock([0, 2], [0.4, -l * 0.5], [1, -l], 2.4, FUR); }
    if (C.leaf) { const T = H.sub(1, -18, 0.1 + w * 0.08); T.tube([[0, 2], [0.4, -8]], [1.6, 1.3], LEAF_); T.poly([[0.4, -7, 1], [8, -17], [21, -15, 1], [13, -5]], LEAF_, {}, 3); T.poly([[0.4, -7, 1], [-7, -17], [-19, -13, 1], [-11, -4]], LEAF_, {}, 3); }
    // マフラーの わ
    B.tube([[-13, -29.6], [-5, -26.4], [4, -26.4], [12, -29.6]], [3.8, 4.4, 4.4, 3.8], SCARF, {});
    // 顔
    const ey = 0.5, ex = [-12, 6.4];
    if (diz) { spiralEye(H, ex[0], ey, 5.8); spiralEye(H, ex[1], ey, 6.2); }
    else if (tea) { H.ink([[ex[0] - 5, ey + 1], [ex[0], ey - 3], [ex[0] + 5, ey + 1]], 6, LINE); E(H, S, ex[1], ey, 11, 12.6, -1, { iris: ['#7a3a10', '#e89a30', '#ffe49a'], lid: 0.28, tilt: 0.12, pr: 0.56 }); }
    else for (const [x, d] of [[ex[0], 1], [ex[1], -1]]) E(H, S, x, ey, pan ? 12 : 11, pan ? 14.6 : tir ? 9 : 13, d, { iris: ['#7a3a10', '#e89a30', '#ffe49a'], lid: pan ? 0 : tir ? 0.45 : 0.06, tilt: pan ? -0.2 : tir ? 0.34 : -0.04, pr: pan ? 0.3 : 0.58, look: run ? [0.3, 0] : [-0.14, 0.04] });
    H.ball(-5.4, 7.2, 2.6, 1.9, soft(['#4a2a3a', '#6a4052', '#8a5a6c', '#b48494', '#e4c0c8', '#ffffff'], '#2a1420'), { cast: false });
    if (tea) { H.ink([[-10, 10.4], [-5, 12.4], [0.4, 10]], 5, LINE); H.poly([[-7.6, 11.6], [-2.4, 11.6], [-2.2, 17], [-5, 19.4], [-7.8, 17]], TON, { cast: false }, 3); }
    else if (pan || tir || S.open > 0.3 || run) { const o = pan ? 5 : tir ? 3.4 : 2.6 + S.open * 2.4; const m = H.ball(-5.2, 12.6 + o * 0.2, pan ? 4.2 : 4.8, o, MAWS, { cast: false }); H.ball(-5.2, 14.6 + o * 0.6, 3.6, 2, TON, { ol: 'none', clip: m, cast: false }); if (!pan) H.poly([[-7.4, 10], [-4.6, 10], [-6, 12.8]], BELLY, { ol: 'none', cast: false }, 1); }
    else { H.ink([[-11.4, 10], [-8.4, 12.2], [-5.4, 10.2], [-2.4, 12.2], [0.8, 9.8]], 5, LINE); H.poly([[-7, 11.4], [-4, 11.4], [-5.5, 14.4]], BELLY, { cast: false }, 1); }
    H.glow(-15.6, 7.4, 3.8, 2.4, '#ff8a90', 0.6); H.glow(8, 7.4, 3.8, 2.4, '#ff8a90', 0.6);
    arm(-11, -1, FUR);
  };
}
const nushiFx = (k = '') => (g, S) => {
  const t = S.idle ? S.t : 0;
  if (k === 'dizzy' || S.down) for (let i = 0; i < 4; i++) { const a = (t + i / 4) * TAU; g.star(-4 + Math.cos(a) * 24, -74 + Math.sin(a) * 6, 3.4 - Math.sin(a) * -0.8, '#ffe85a', 1); }
  if (k === 'run' && S.idle) for (const [x, p] of [[20, 0], [28, 0.4], [14, 0.7]]) { const q = (t + p) % 1; g.ell(x + q * 12, -2 - q * 4, 3 + q * 3, 2 + q * 2, '#ffffff', 0.7 * (1 - q)); }
  if (k === 'panic' || k === 'tired') for (const [x, y, p] of [[-28, -58, 0], [22, -62, 0.45], [-24, -44, 0.75]]) { const q = (t + p) % 1; g.ell(x + Math.sign(x) * q * 6, y - q * 5, 1.8, 2.8, '#8ad4ff', 1 - q * 0.8); }
};

// ═════ チョロマメ ═════
const BERRY = { NUT: soft(['#b04a7c', '#d0689a', '#f090bc', '#ffb4d4', '#ffd8ea', '#fff6fb'], '#5e1f42'), NUTD: soft(['#963c68', '#b85686', '#d878a6', '#f09cc2', '#ffc8de', '#ffeef6'], '#4e1836'), LEAF: soft(['#c08a18', '#e0ac2c', '#ffd048', '#ffe27c', '#fff2b8', '#ffffff'], '#6a4a10'), ear: 27 };
function mame(k = '', C = {}) {
  const NUT = C.NUT || NUT_, NUTD = C.NUTD || NUTD_, LEAF = C.LEAF || LEAF_, eL = C.ear || 18;
  return (cv, S) => {
    const pan = k === 'panic', K = stand(cv, S, { go: 9 }), t = S.t * TAU, st = S.idle ? Math.sin(t) : 0;
    const by = (S.idle ? -Math.abs(st) * (pan ? 1 : 4.6) : 0) + S.wind * 2 + S.down * 2, px = pan ? Math.sin(t * 3) * 1.2 : 0, B = K.sub(px, by, S.sway * 0.03 - S.hit * 0.1);
    B.tube([[13, -10], [22, -12], [27, -20 + S.sway * 2]], [3, 3.6, 4.4], NUTD, { root: true }); B.poly(star5(28, -23 + S.sway * 2, 6, -1.4), STAR, {}, 1);
    for (const [x, m, s] of [[7, NUTD, -1], [-6, NUT, 1]]) K.ball(x + (pan ? 0 : st * s * 4), -2.6 - Math.max(0, st * s) * 2, 5.4, 3.4, m);
    const ea = pan ? 0.15 : 0.7; ear(B, 9, -30, (eL > 20 ? 0.5 : 1) * ea + S.ear * 0.14, eL, 6.6, NUTD, PINK);
    const id = B.ball(0, -20, 18.4, 17.4, NUT); B.ball(-4, -13, 13, 10.4, BELLY, { ol: 'none', clip: id, cast: false }); ear(B, -10, -30, -ea * (eL > 20 ? 0.4 : 0.9) - S.ear * 0.14, eL, 6.8, NUT, PINK);
    { const T = B.sub(0, -36, S.sway * 0.1); T.tube([[0, 2], [0.6, -5]], [1.2, 1], LEAF); T.poly([[0.6, -5, 1], [5, -11], [13, -11, 1], [9, -5]], LEAF, {}, 3); T.poly([[0.6, -5, 1], [-4, -10], [-10, -9, 1], [-6, -4.6]], LEAF, {}, 3); }
    for (const [x, d] of [[-10, 1], [4, -1]]) E(B, S, x, -20, pan ? 9.4 : 8.6, pan ? 11.6 : 10.4, d, { iris: ['#2a4a6a', '#4aa0c8', '#c8f0ff'], lid: pan ? 0 : 0.04, tilt: pan ? -0.2 : 0, pr: pan ? 0.34 : 0.62 });
    if (pan || S.open > 0.3) B.ball(-4, -10.4, 3, pan ? 3.8 : 2.4, MAWS, { cast: false }); else B.ink([[-8.4, -12], [-6, -10.2], [-4, -11.8], [-2, -10.2], [0.4, -12]], 5, LINE);
    B.glow(-14, -13, 3, 2, '#ff8a90', 0.6); B.glow(6.4, -13, 3, 2, '#ff8a90', 0.6);
    const a = pan ? -14 : 0; for (const s of [-1, 1]) B.tube([[s * 17 - 1, -13], [s * 22 - 1, -10 + a * 0.8 + st * s * 2]], [3, 2.8], s < 0 ? NUT : NUTD, { root: true });
  };
}
const mameFx = (k) => (g, S) => { if (k === 'panic' && S.idle) for (const [x, p] of [[-22, 0], [20, 0.5]]) { const q = (S.t + p) % 1; g.ell(x + Math.sign(x) * q * 5, -38 - q * 4, 1.6, 2.5, '#8ad4ff', 1 - q * 0.8); } };

// ═════ 鬼ごっこの 鬼 ═════
const ONI_R = { S: soft(['#b03a34', '#d4544a', '#f07c66', '#ffa48a', '#ffccb8', '#fff2ea'], '#5c1a20'), D: soft(['#94302e', '#b8463e', '#d86a58', '#f08e78', '#ffbaa6', '#ffe8de'], '#4a141a'), H: soft(['#3a6a2c', '#50903a', '#76bc52', '#a2dc7c', '#ccf4ac', '#f6ffe8'], '#1e3c18') };
const ONI_B = { S: soft(['#2e6a9c', '#4288c0', '#66aae0', '#92ccf4', '#c2e6ff', '#f2fbff'], '#183a5c'), D: soft(['#265a86', '#3874a6', '#5894c6', '#80b6e0', '#b0d8f4', '#e4f4ff'], '#142e4a'), H: soft(['#a84a14', '#cc6a1e', '#f09030', '#ffb45c', '#ffd898', '#fff6e0'], '#58240a') };
const HORN = soft(['#c08a18', '#e0ac2c', '#ffd048', '#ffe27c', '#fff2b8', '#ffffff'], '#6a4a10'), PANTS = soft(['#b88418', '#dca428', '#fcc840', '#ffdc74', '#fff0b0', '#fffbe8'], '#5e3c10'), CANDY = soft(['#c04a86', '#e06aa4', '#ff94c4', '#ffb8da', '#ffdcee', '#ffffff'], '#6a2048'), STICK = soft(['#a89888', '#c8baaa', '#e8dece', '#f8f2e6', '#ffffff', '#ffffff'], '#5a4a44');
function oni(k, { S: SK, D: SD, H: HR }) {
  return (cv, S) => {
    const run = k === 'run' || k === 'dash', dash = k === 'dash', lau = k === 'laugh', tir = k === 'tired', t = S.t * TAU, st = S.idle && run ? Math.sin(t) : 0;
    const K = stand(cv, S, { go: 10 }), by = (run && S.idle ? -Math.abs(st) * 5 : lau ? Math.sin(t * 2) * 1.4 : 0) + (tir ? 4 : 0) - S.breath * 0.8, B = K.sub(0, by, (dash ? -0.14 : run ? -0.06 : 0) + S.sway * 0.02);
    // うしろの 手（ぐるぐるの あめ）
    { const a = lau ? -0.5 : run ? 0.25 + st * 0.12 : 0.1, A = B.sub(24, -36, a); A.tube([[0, 0], [7, 5], [12, 0]], [5.4, 4.8, 5], SD, { root: true }); const C = A.sub(12, 0, 0.12); C.tube([[0, 10], [0, -22]], [2, 2], STICK); C.ball(0, -33, 13, 13, CANDY); C.ink(Array.from({ length: 19 }, (_, i) => { const q = i * 0.72, r = 10.6 * (1 - i / 20); return [Math.cos(q) * r, -33 + Math.sin(q) * r]; }), 5, '#ffffff'); A.ball(12, 0, 5.4, 5.2, SD, { cast: false }); }
    // 足
    for (const [x, m, s] of [[12, SD, -1], [-11, SK, 1]]) { const fx = x + st * s * 10, fy = -6.2 - Math.max(0, st * s) * 6; K.tube([[x * 0.9, -14 + by * 0.5], [fx, fy - 1]], [7.4, 6.4], m, { root: true }); K.ball(fx - 3, fy, 9, 4.6, m, { cast: false }); }
    // 体（頭と ひとつの まんまる）
    const id = B.ball(0, -43, 31, 34, SK); B.ball(-6, -24, 19, 11, soft(['#c8a888', '#e2c8a8', '#f6e4c8', '#fdf3e0', '#fffaf0', '#ffffff'], '#6a4a3a'), { ol: 'none', clip: id, cast: false });
    // 星がらの パンツ
    B.poly([[-32, -22], [-10, -17], [12, -17], [32, -23], [27, -9], [12, -4], [0, -9], [-12, -4], [-26, -9]], PANTS, { clip: id, cast: false }); for (const [x, y, r] of [[-17, -13.5, 4], [1, -14, 3.6], [18, -13.5, 4]]) B.poly(star5(x, y, r, -1.4 + x), SD, { ol: 'none', clip: id, cast: false }, 1);
    // つの
    for (const [x, y, a] of [[-12, -72, -0.24], [13, -72, 0.3]]) { const T = B.sub(x, y, a); T.poly([[-6.4, 3], [-4, -8], [0.6, -18, 1], [4, -8], [6.4, 3]], HORN); T.crease([[-4.6, -3], [0, -1.6], [4.6, -3]], 0.7, -0.4); }
    // もじゃもじゃの 毛
    for (const [x, y, r] of [[17, -70, 8], [-17, -71, 7.6], [9, -75, 8], [-9, -76, 8], [0, -77.6, 8.6]]) B.ball(x, y + S.sway * 0.4, r, r * 0.86, HR, { cast: false });
    // 顔: 大きさの ちがう 目・つながった まゆ・大きな 鼻・歯が 1本
    if (lau) for (const [x, w] of [[-16, 8], [8, 9]]) B.ink([[x - w * 0.7, -49], [x, -55], [x + w * 0.7, -49]], 7, LINE);
    else { E(B, S, -16, -51, 13, tir ? 9 : 15, 1, { iris: ['#4a2a10', '#8a5a20', '#e8c070'], lid: tir ? 0.4 : dash ? 0.16 : 0, tilt: dash ? 0.24 : -0.1, pr: 0.42, look: [-0.3, 0.1] }); E(B, S, 8, -52, 17, tir ? 11 : 19, -1, { iris: ['#4a2a10', '#8a5a20', '#e8c070'], lid: tir ? 0.4 : dash ? 0.16 : 0, tilt: dash ? 0.24 : -0.1, pr: 0.36, look: [0.24, -0.2] }); }
    B.ink(dash ? [[-26, -66], [-14, -61], [-4, -58.6], [8, -62], [20, -68]] : lau ? [[-25, -61], [-15, -65], [-4, -61.4], [8, -67], [19, -62]] : [[-26, -60], [-16, -64], [-4, -60.6], [8, -67], [20, -64]], 11, LINE);
    B.ball(-5.4, -42, 6.4, 5, SD, { cast: false }); B.glow(-7.4, -44, 2.4, 1.6, '#ffffff', 0.6);
    if (lau) { const m = B.poly([[-18, -36], [-4, -33], [12, -36], [8, -24], [-4, -20], [-14, -25]], MAWS, { cast: false }); B.ball(-4, -21, 7, 4, TON, { ol: 'none', clip: m, cast: false }); B.poly([[-12, -35], [-6, -34], [-7, -29], [-11, -29.4]], BELLY, { cast: false }, 1); }
    else if (tir) { B.poly([[-12, -33], [-3, -35], [6, -32], [3, -27], [-9, -28]], MAWS, { cast: false }); B.poly([[-6, -30], [2, -30], [3, -22], [-1, -19], [-6, -22]], TON, { cast: false }, 3); }
    else { const o = run ? 5 + Math.abs(st) * 2 : 1.6 + S.open * 4; const m = B.poly([[-19, -36], [-6, -33], [10, -35], [14, -38], [9, -31 + o * 0.6], [-4, -29 + o], [-14, -31 + o * 0.7]], MAWS, { cast: false }); void m; B.poly([[-13, -35.4], [-7, -34], [-8, -28.4], [-12, -29]], BELLY, { cast: false }, 1); B.poly([[5, -30 + o * 0.3], [9, -31 + o * 0.3], [8, -36]], BELLY, { cast: false }, 1); }
    for (const [x, r] of [[-25, 1], [22, -1]]) { B.glow(x, -38, 5, 4, '#ff5a7a', 0.7); void r; }
    // 前の 手（つかまえようと のばす）
    { const e = lau ? [-14, -22] : tir ? [-30, -12] : run ? [-43, -40 + st * 5] : [-37, -30 + S.flap]; B.tube([[-25, -36], [(-25 + e[0]) / 2 - 3, (-36 + e[1]) / 2 + 5], e], [6.4, 5.4, 5.6], SK, { root: true }); const h = B.sub(e[0], e[1], run ? 0.2 : 0.6); for (const q of [-0.7, 0, 0.7]) h.tube([[0, 0], [-7 * Math.cos(q), 7 * Math.sin(q)]], [3, 2.2], SK, { cast: false }); h.ball(0, 0, 6, 5.6, SK, { cast: false }); }
  };
}
const oniFx = (k) => (g, S) => {
  const t = S.idle ? S.t : 0;
  if (k === 'dash') for (const [x, p] of [[28, 0], [38, 0.35], [22, 0.7]]) { const q = (t + p) % 1; g.ell(x + q * 6, -3 - q * 6, 4 + q * 3, 3 + q * 2, '#ffffff', 0.75 * (1 - q)); }
  if (k === 'tired') for (const [x, y, p] of [[-34, -62, 0], [32, -66, 0.4], [-30, -46, 0.75]]) { const q = (t + p) % 1; g.ell(x + Math.sign(x) * q * 4, y - q * 5, 2.2, 3.4, '#8ad4ff', 1 - q * 0.8); }
};

const sh = (w) => (g, S) => g.ell(S.hit * -8, 0.2, w, 2, '#141022', 0.34, true);
const N = { size: [50, 48], u: 2, pad: [9, 5], kind: 'dash', under: sh(26) }, M = { size: [32, 32], u: 2, pad: [5, 4], kind: 'dash', under: sh(17) }, O = { size: [54, 52], u: 2, pad: [9, 5], kind: 'dash', under: sh(32) };
export const FD_ART = Object.fromEntries([
  ...['', 'run', 'panic', 'tease', 'dizzy', 'tired'].map((k) => [`fd_nushi${k ? `~${k}` : ''}`, { ...N, paint: nushi(k), over: nushiFx(k) }]),
  ...['', 'run', 'panic', 'tease', 'dizzy', 'tired'].map((k) => [`fd_nushi2${k ? `~${k}` : ''}`, { ...N, paint: nushi(k, ORG), over: nushiFx(k) }]),
  ['fd_nushi~fake', { ...N, paint: nushi('run', FAKE), over: nushiFx('run') }],
  ...['', 'panic'].map((k) => [`fd_mame${k ? `~${k}` : ''}`, { ...M, paint: mame(k), over: mameFx(k) }]),
  ...['', 'panic'].map((k) => [`fd_mame2${k ? `~${k}` : ''}`, { ...M, size: [32, 37], paint: mame(k, BERRY), over: mameFx(k) }]),
  ...['', 'run', 'dash', 'laugh', 'tired'].flatMap((k) => [['fd_oni', ONI_R], ['fd_oni2', ONI_B]].map(([id, C]) => [`${id}${k ? `~${k}` : ''}`, { ...O, paint: oni(k, C), over: oniFx(k) }])),
]);
export const FD_ART_IDS = Object.keys(FD_ART);
