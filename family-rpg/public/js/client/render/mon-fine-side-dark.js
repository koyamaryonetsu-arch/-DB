// 横から見る 冒険（client/famact.js）の ★2・★3 の 主 ガオドンと 手下の こまかい 絵。mon-fine.js の sideFine から 読む（図鑑・戦いには 出ない）
//   ★2 … 傷だらけの 黒い よろい・折れた つの・細く 光る 目。★3 … さらに 重い よろい・赤く 光る ひび
//   手下は 役わり ごとに 形を のこす: 歩く 兵・とぶ こうもり・はねる どろ・たての 兵・ばくだんの 兵
//   ざひょうは 1ドット = 2マス（主は 1.5マス。x 0 … まん中、y 0 … 足もと）。左を 向く。大きさ・当たりは shared/data/famact.js の まま
import { M6, shape, at, curve, batWing, mirror, scales, spike, fang, mix, mouthIn, tongue } from './mon-fine-kit.js';
import { tube } from './mon-fine-rig.js';

const flat = (c) => M6([c, c, c, c, c, c], c), NIGHT = flat('#05050b'), TH = [-0.42, -0.08, 0.26, 0.62, 0.9];
const EDGE = M6(['#4a5068', '#737c96', '#9aa4ba', '#c2cad8', '#e6ebf2', '#ffffff'], '#1a1c2a'); // 刃・傷の 下から のぞく 鉄
const OLD = M6(['#3e3634', '#6b5f58', '#9a8c7c', '#c6b99e', '#e6dcc2', '#fffaea'], '#1c1618', [-0.4, -0.1, 0.2, 0.56, 0.9]); // 古い 骨・つの
// 段ごとの 色
const K2 = {
  n: 2, iron: M6(['#0b0c14', '#181b27', '#282d3d', '#434a5f', '#7a849c', '#dbe2ee'], '#05050b', TH), iron2: M6(['#07080e', '#10121b', '#1c1f2c', '#303546', '#535b71', '#98a2b6'], '#040409', TH),
  hide: M6(['#091413', '#112321', '#1b3733', '#2a5049', '#48766a', '#94bfae'], '#040a0a'), hide2: M6(['#060e0e', '#0c1918', '#142826', '#1f3c38', '#355a52', '#6d9386'], '#030707'),
  web: M6(['#1a0b16', '#301322', '#4a1c2a', '#692b36', '#92484a', '#cf8a7c'], '#0c050a'), cloth: M6(['#1c0a12', '#36101b', '#551a26', '#762832', '#a04646', '#dc8a78'], '#0e0509'), horn: OLD, trim: M6(['#33261a', '#574026', '#80623a', '#ab8a56', '#d6ba84', '#fbeccb'], '#1a110c'),
  eye: flat('#ffb52e'), core: flat('#fff6c8'), glow: '#ffa030', halo: '#aab6d8', heavy: 0,
};
const K3 = {
  n: 3, iron: M6(['#0c080d', '#19131b', '#2a212c', '#453844', '#7e6c78', '#e4d4d6'], '#050308', TH), iron2: M6(['#08060a', '#120d14', '#1f1820', '#342a34', '#584a56', '#a08e98'], '#040206', TH),
  hide: M6(['#12090d', '#221116', '#381b20', '#56292c', '#844642', '#cc9080'], '#080406'), hide2: M6(['#0d0609', '#190c10', '#291418', '#401f22', '#63342f', '#98665a'], '#060304'),
  web: M6(['#100508', '#220a0e', '#3c0f14', '#60171a', '#96302a', '#ea7a4c'], '#070204'), cloth: M6(['#1a0508', '#34090e', '#560f16', '#7e1a1e', '#b0342c', '#f08058'], '#0c0305'), horn: M6(['#1a1417', '#332a2b', '#564847', '#867470', '#bcaaa0', '#f0e6d8'], '#0c080a', [-0.4, -0.1, 0.2, 0.56, 0.9]), trim: M6(['#3a1a12', '#5e2c1a', '#8a4a28', '#b8743e', '#e4a866', '#ffe2b0'], '#1c0c0a'),
  eye: flat('#ff3a1e'), core: flat('#ffd27a'), glow: '#ff4a22', halo: '#ff8a5a', heavy: 1,
};
// 手下は 小さく 写る ので、暗い 洞くつでも 形が わかる ように 鉄を 1だん 明るく
const M2 = { ...K2, iron: M6(['#141724', '#262b3b', '#3a4257', '#5b657f', '#97a3bc', '#eef3fa'], '#06060d', TH), iron2: M6(['#0e101a', '#1b1f2d', '#2c3244', '#465068', '#73809a', '#bcc7d8'], '#05050b', TH), hide: M6(['#0e1f1d', '#1a3431', '#29504a', '#3d6f64', '#629483', '#b0d6c4'], '#060d0d') };
const M3 = { ...K3, iron: M6(['#170f18', '#2b2029', '#42343f', '#645062', '#a08a98', '#f4e6e8'], '#070409', TH), iron2: M6(['#100b12', '#201820', '#342932', '#50404e', '#7d6a78', '#c4b0be'], '#050307', TH), hide: M6(['#1e0f13', '#36191d', '#54282c', '#793d3b', '#a86058', '#e2a894'], '#0c0508') };
const LAVA = flat('#ff4420'), LAVA2 = flat('#ffb45a');

// ───── 部品 ─────
// 板の よろい（角ばった ふち）・まるい 板
const plate = (cv, l, m, bw = 2.2) => { cv.part({ ol: 'line', cast: true }); cv.poly(l, m, { n: 'bevel', bw, bias: -0.36, bs: 0.95 }); return cv.cur; };
const round = (cv, l, m, o = {}) => { cv.part({ ol: 'line', cast: true }); cv.poly(shape(l, 4), m, { n: 'sphere', cx: 0.95, bias: -0.1, ...o }); return cv.cur; };
// 古い きず: 暗い みぞと、下から のぞく 明るい 鉄
function scar(cv, l, w, id) { cv.part({ ol: 'none', cast: false, ...(id === undefined ? null : { clip: id }) }); const n = l.length - 1; cv.stroke(l, l.map((_, i) => 0.3 + w * Math.sin(Math.PI * (0.12 + 0.76 * (i / n)))), NIGHT); cv.part({ ol: 'none', cast: false, ...(id === undefined ? null : { clip: cv.cur }) }); cv.stroke(l.map(([x, y]) => [x + w * 0.5, y + w * 0.4]), l.map((_, i) => 0.25 + w * 0.6 * Math.sin(Math.PI * (0.12 + 0.76 * (i / n)))), EDGE); }
// 赤く 光る ひび（★3）
function crack(cv, l, w, id) { cv.part({ ol: 'none', cast: false, ...(id === undefined ? null : { clip: id }) }); cv.stroke(l, l.map((_, i) => w * (1 - (i / l.length) * 0.7)), LAVA); if (w > 0.9) { cv.part({ ol: 'none', cast: false, clip: cv.cur }); cv.stroke(l.slice(0, -1), l.slice(0, -1).map((_, i) => w * 0.42 * (1 - (i / l.length) * 0.7)), LAVA2); } }
const rivet = (cv, x, y, r, m) => { cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, r, r, m); };
// 光る 細い 目（左を 向く。a … つり上がり）
function slit(cv, T, x, y, w, h, a, K, off) {
  const P = (l) => T.all(l.map(([p, q]) => [x + p, y + q + p * a]));
  cv.part({ ol: 'none', cast: false }); cv.poly(P([[-w * 1.3, 0], [-w * 0.2, -h * 1.5], [w * 1.3, -h * 0.9], [w * 0.9, h * 1.1], [-w * 0.5, h * 1.3]]), NIGHT, { n: [0, 0] });
  if (off) { cv.part({ ol: 'none', cast: false }); cv.stroke(P([[-w, 0], [0, h * 0.4], [w, 0]]), [0.3, 0.7, 0.3].map((v) => v * T.s), K.trim); return; }
  cv.part({ ol: 'none', cast: false }); cv.poly(P([[-w, 0.1], [w * 0.1, -h * 0.75], [w, -h * 0.5], [w * 0.6, h * 0.5], [-w * 0.4, h * 0.7]]), K.eye, { n: [0, 0] });
  cv.part({ ol: 'none', cast: false }); cv.poly(P([[-w * 0.55, 0.05], [w * 0.1, -h * 0.35], [w * 0.55, -h * 0.25], [w * 0.2, h * 0.3]]), K.core, { n: [0, 0] });
}
// まがった つの（cut … 折れて いる 所 0〜1）
function horn(cv, l, r, m, cut = 1) {
  const P = curve(l, 7), n = Math.round((P.length - 1) * cut), Q = P.slice(0, n + 1); cv.part({ ol: 'line', cast: true }); cv.stroke(Q, Q.map((_, i) => r * (1 - i / (P.length - 1)) ** 0.75 + 0.35), m); const id = cv.cur;
  for (let i = 2; i < n - 2; i += 3) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [-(b[1] - a[1]) / L * r, (b[0] - a[0]) / L * r]; cv.crease([[a[0] + q[0], a[1] + q[1]], [a[0] - q[0], a[1] - q[1]]], 0.6, -0.4, { parts: [id] }); }
  if (cut < 1) { const a = P[n], b = P[n - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(a[0] - b[0]) / L, (a[1] - b[1]) / L], v = [-u[1], u[0]], w = r * (1 - n / (P.length - 1)) ** 0.75 + 0.6; cv.part({ ol: 'line', cast: false }); cv.poly([[-w, -1], [-w * 0.6, 2.6], [-w * 0.1, 0.6], [w * 0.4, 3.4], [w, -1]].map(([s, t]) => [a[0] + v[0] * s + u[0] * t, a[1] + v[1] * s + u[1] * t]), m, { n: 'bevel', bw: 1 }); }
}
// 鉄の つめの 手
function talons(cv, p, a, L, r, m, n = 4) { for (let i = 0; i < n; i++) { const b = a + (i / (n - 1) - 0.5) * 1.5, q = [p[0] + Math.cos(b) * L * 0.34, p[1] + Math.sin(b) * L * 0.34]; cv.part({ ol: 'line', cast: true }); cv.lock(q, [q[0] + Math.cos(b) * L * 0.5 - Math.sin(b) * 1.4, q[1] + Math.sin(b) * L * 0.5 + Math.cos(b) * 1.4], [q[0] + Math.cos(b + 0.3) * L, q[1] + Math.sin(b + 0.3) * L], r, 0.12, m, { seg: 7, ease: 1.1, lw: 0.9 }); } }
// ぼろぼろの 布（上の ふち a→b、下の ぎざぎざ）
function rag(cv, a, b, len, n, m, sw = 0) { const l = [a, b]; for (let i = 0; i <= n; i++) { const u = 1 - i / n, h = len * (i % 2 ? 0.62 : 1) * (0.82 + 0.18 * Math.sin(i * 2.7)); l.push([mix(a[0], b[0], u) * 1.02 + sw * (h / len) * 3, mix(a[1], b[1], u) + h]); } cv.part({ ol: 'line', cast: true }); cv.poly(l, m, { n: 'sphere', cx: 0.7 }); const id = cv.cur; for (const u of [0.25, 0.52, 0.78]) cv.crease([[mix(a[0], b[0], u), mix(a[1], b[1], u) + 2], [mix(a[0], b[0], u) + sw * 2, mix(a[1], b[1], u) + len * 0.7]], 0.8, -0.36, { parts: [id] }); return id; }

// ───── 主 ガオドン ─────
// 前かがみの 大きな 竜。頭は 左の 前へ 低く つき出す。だいたい 体の はば ±35・高さ 98 が 当たり（つの・つばさ・尾は その 外）
const gaodon = (K) => (cv, S) => {
  const H = K.heavy, br = S.breath * 0.9, up = -br + S.wind * 5 + S.hurt * 3 + S.down * 24 - S.hit * 1, fw = -S.hit * 3 + S.wind * 5 + S.hurt * 5, fl = S.flap * 4 - S.wind * 8 + S.hit * 6 - S.down * 34;
  const U = (x, y) => { const k = Math.min(1, Math.max(0, (-y - 22) / 40)); return [x + fw * k, y + up * k]; }, V = (l) => l.map((p) => U(...p));
  // つばさ（★2 は やぶれて 穴、★3 は 鉄の 骨）
  for (const d of [1, -1]) {
    batWing(cv, U(d * 10 + 4, -78), U(d * 34 + 4, -102 - fl * 0.5), U(d * 45 + 3, -118 - fl * 0.9), [U(d * 68, -92 - fl * 1.3), U(d * 70, -66 - fl), U(d * 64, -40 - fl * 0.7), U(d * 47, -26 - fl * 0.3)], { web: K.web, bone: H ? K.iron2 : K.hide2, claw: K.horn, end: U(d * 18 + 4, -34), cs: d, dip: 0.3, bias: d < 0 ? -0.06 : 0 });
    for (const [x, y, r] of H ? [[60, -78, 2.6]] : [[57, -84, 3.6], [49, -62, 3], [63, -62, 2.6]]) { cv.part({ ol: 'line', cast: false }); const p = U(d * x + 1, y - fl); cv.poly([[-r, 0.4], [-0.2 * r, -r * 1.7], [r * 0.9, -r * 0.2], [r * 0.2, r * 1.5]].map(([a, b]) => [p[0] + a * d, p[1] + b]), flat('#0c0a14'), { n: [0, 0] }); }
    if (H) spike(cv, U(d * 45 + 3, -117 - fl * 0.9), -Math.PI / 2 + d * 0.5, 9, 3, K.horn);
  }
  // 尾（右の 下から 上へ）。先は 鉄の 刃
  const w = S.sway * 3, tp = [[16, -16], [37, -8], [53, -11], [62 + w * 0.4, -26], [59 + w, -44]], t = tube(cv, tp, [15, 11.5, 8.4, 5.6, 3.4], K.hide2, { n: 7 }); scales(cv, t.id, 16, -26, 72, 0, { gap: 6, h: 4.6, d: 0.2 });
  for (const [x, y, a, r] of [[33, -19, -1.35, 8.6], [47, -18, -1.2, 7], [56, -24, -2.6, 5.6]]) plate(cv, [[x - r, y + 3], [x + Math.cos(a) * r * 1.9 - 1, y + Math.sin(a) * r * 1.7], [x + r, y + 2], [x + r * 0.4, y + 6], [x - r * 0.6, y + 6]], K.iron, 1.6);
  { const T = at(59 + w, -44, -0.18 + S.sway * 0.1); for (const l of [[[-3, 3], [-13, -7], [-9, -19], [-5, -9], [0, -4]], [[3, 3], [11, -5], [11, -17], [5, -9], [0, -4]], [[-4, 4], [-4.6, -9], [0.6, -27], [4.8, -9], [4, 4]]]) plate(cv, T.all(l), K.iron, 1.8); if (H) crack(cv, T.all([[0, 2], [1, -6], [-0.6, -11], [0.6, -20]]), 1.1); }
  // 足（かぎ形に まがる。すねあて・三本の つめ）
  for (const d of [1, -1]) {
    const X = d > 0 ? 25 : -21, b = d > 0 ? K.hide2 : K.hide, kn = [X + d * 4 - 5, -31 + S.down * 8], an = [X + 7, -15];
    round(cv, [[X - 15, -28], [X - 11, -45 + S.down * 8], [X + 2, -51 + S.down * 10], [X + 14, -43 + S.down * 8], [X + 15, -28], [X + 7, -20], [X - 7, -19]], b); scales(cv, cv.cur, X - 14, -48, X + 15, -22, { gap: 6, h: 4.6, d: 0.2 });
    tube(cv, [kn, [mix(kn[0], an[0], 0.6) + 2, mix(kn[1], an[1], 0.5)], an, [X - 1, -6]], [10, 8.6, 7, 6.4], b);
    round(cv, [[X - 17, -1], [X - 14, -7], [X - 4, -10.6], [X + 8, -9.6], [X + 13, -3], [X + 11, 0.4], [X - 15, 0.4]], K.iron2); for (const k of [-12, -3.4, 5.4]) { cv.part({ ol: 'line', cast: true }); cv.poly([[X + k - 3, -5.4], [X + k + 1, -7], [X + k + 3, -4.6], [X + k - 2.6, 2.2], [X + k - 5.4, 1.6]], K.horn, { n: 'bevel', bw: 1.4 }); }
    const s = plate(cv, [[X - 13, -31], [X - 6, -40], [X + 5, -37], [X + 6, -24], [X + 3, -11], [X - 6, -10], [X - 11, -20]], K.iron, 2.6); spike(cv, [X - 8, -35 + S.down * 2], -2.5, H ? 15 : 11, 3.6, K.horn);
    if (H) crack(cv, [[X - 4, -36], [X - 1, -29], [X - 5, -25], [X - 1, -16]], 1.1, s); else if (d < 0) { scar(cv, [[X - 11, -30], [X - 2, -24], [X + 5, -21]], 1.3, s); scar(cv, [[X - 9, -24], [X - 2, -18]], 1, s); }
  }
  // 体: うろこの はら → むねの よろい
  const bd = round(cv, V([[-6, -92], [12, -92], [28, -80], [32, -60], [28, -40], [18, -27], [2, -22], [-14, -27], [-24, -42], [-28, -62], [-22, -82]]), K.hide, { sph: [...U(-6, -62), 36, 42] }); scales(cv, bd, ...U(-28, -60), ...U(32, -26), { gap: 6, h: 4.6, d: 0.2 });
  // 腹の 板（下へ かさなる 鉄）
  for (const [y, w1, h] of H ? [[-34, 21, 12], [-43, 24, 12], [-52, 26, 12]] : [[-42, 21, 11], [-51, 24, 11]]) { const q = plate(cv, V([[-w1 - 3, y - h * 0.5], [w1 - 1, y - h * 0.5], [w1 - 4, y + h * 0.25], [2, y + h * 0.72], [-4, y + h * 0.9], [-9, y + h * 0.7], [-w1, y + h * 0.2]]), K.iron2, 1.8); void q; }
  // 腰ぬの（ぼろ）
  { const a = U(-16, -33), b = U(9, -33); rag(cv, a, b, 27 - S.down * 6, 6, K.cloth, S.sway); plate(cv, V([[-24, -39], [-4, -35], [20, -39], [19, -31], [-3, -27], [-23, -31]]), K.iron, 1.8); for (const x of [-18, -11, 7, 14]) { const p = U(x, -33.6); rivet(cv, p[0], p[1], 1.5, K.trim); } const p = U(-4, -31); round(cv, [[-6, -5], [0, -7.4], [6, -5], [5, 2], [2.4, 6], [-2.4, 6], [-5, 2]].map(([x, y]) => [p[0] + x, p[1] + y]), K.horn); for (const d of [-1, 1]) { cv.part({ ol: 'none', cast: false }); cv.ell(p[0] + d * 2.5, p[1] - 1.4, 1.6, 1.8, NIGHT); } }
  // むねの よろい
  const ch = round(cv, V([[-10, -98], [10, -98], [28, -88], [31, -72], [24, -58], [8, -50], [-6, -47], [-20, -54], [-28, -68], [-26, -88]]), K.iron, { sph: [...U(-10, -80), 36, 36] });
  for (const dy of [0, 1.8]) { const c = dy ? 0.34 : -0.55, r = dy ? 0.6 : 1.1; cv.crease(curve(V([[-27, -66 + dy], [-14, -62 + dy], [-5, -58 + dy], [10, -62 + dy], [29, -71 + dy]]), 4), r, c, { parts: [ch] }); cv.crease(V([[-6 + dy * 0.7, -92], [-7 + dy * 0.7, -76], [-5 + dy * 0.7, -50]]), r, c, { parts: [ch] }); }
  if (H) { // 二まい目の むね板と ひび
    const c2 = plate(cv, V([[-22, -86], [-8, -80], [12, -86], [24, -80], [20, -68], [4, -58], [-6, -52], [-14, -58], [-25, -70]]), K.iron, 3);
    crack(cv, V([[-6, -78], [-2, -72], [-8, -67], [-4, -61], [-7, -54]]), 2, c2); crack(cv, V([[-3, -73], [5, -76], [9, -72], [18, -76]]), 1.4, c2); crack(cv, V([[-7, -67], [-13, -70], [-16, -66], [-22, -69]]), 1.3, c2); crack(cv, V([[-4, -62], [4, -63], [8, -60]]), 1, c2);
  } else { // 古い きず: 三本の つめあと・ほころび
    for (const [a, b] of [[-17, 0], [-10, 1], [-3, 3]]) scar(cv, V([[a + 20, -92 + b], [a + 15, -80 + b], [a + 7, -68 + b], [a + 3, -58 + b]]), 1.7, ch);
    scar(cv, V([[-24, -80], [-17, -76], [-13, -78]]), 1.1, ch); for (const [x, y] of [[-21, -88], [24, -82], [-22, -60], [19, -60]]) { const p = U(x, y); rivet(cv, p[0], p[1], 1.6, K.trim); }
    for (const [x, y, a, L] of [[17, -92, -0.72, 27], [26, -84, -0.35, 22]]) { // 背に ささった ままの 折れ槍
      const p = U(x, y), q = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L]; cv.part({ ol: 'line', cast: true }); cv.stroke([p, q], [1.5, 1.4], M6(['#2a1c18', '#463028', '#68483a', '#8c6650', '#b48c70', '#e0c0a0'], '#140c0c')); cv.part({ ol: 'line', cast: false }); cv.poly([[q[0] - 1.6, q[1] - 1.4], [q[0] + 3.4, q[1] - 3], [q[0] + 1.6, q[1]], [q[0] + 4, q[1] + 1.2], [q[0], q[1] + 2]], OLD, { n: [0, 0] });
    }
  }
  // 奥の うで → 手前の うで。ためる … ふり上げる、うつ … たたきつける
  const arm = (d) => {
    const m = d > 0 ? K.hide2 : K.hide, sh = U(d > 0 ? 29 : -29, -82), sw = S.swing, u = Math.max(0, -sw), dn = Math.max(0, sw), el = [sh[0] + d * (14 - u * 1) - dn * 4, sh[1] + 23 - u * 21 + S.down * 4], ha = [el[0] - (d > 0 ? 2 : 6 - S.down * 8) - dn * 3 + u * d * 2, el[1] + 25 - u * 45 - dn * 1 - S.down * 6];
    tube(cv, [sh, [mix(sh[0], el[0], 0.5) + d * 2, mix(sh[1], el[1], 0.5)], el], [12, 11, 9], m); scales(cv, cv.cur, Math.min(sh[0], el[0]) - 10, Math.min(sh[1], el[1]) - 6, Math.max(sh[0], el[0]) + 10, Math.max(sh[1], el[1]) + 6, { gap: 6, h: 4.6, d: 0.2 });
    const a = Math.atan2(ha[1] - el[1], ha[0] - el[0]), T = at(el[0], el[1], a), L = Math.hypot(ha[0] - el[0], ha[1] - el[1]);
    talons(cv, ha, a + (d > 0 ? 0.1 : 0.05) - dn * 0.3, 16.4, 3.6, K.horn); cv.part({ ol: 'line', cast: true }); cv.ell(ha[0], ha[1], 8, 7, K.iron2);
    const g = plate(cv, T.all([[-5, -9], [L * 0.5, -11.6], [L + 1, -8], [L + 3, 0], [L + 1, 8], [L * 0.5, 11], [-4, 9]]), K.iron, 3.2); for (const k of [0.35, 0.7]) cv.crease(T.all([[L * k, -10], [L * k + 2, 0], [L * k, 10]]), 0.9, -0.5, { parts: [g] });
    spike(cv, T([-3, d * -5]), a + Math.PI + d * 0.5, H ? 19 : 14, 4, K.horn);
    if (H) { crack(cv, T.all([[L * 0.1, -4], [L * 0.4, 1], [L * 0.6, -3], [L * 0.95, 2]]), 1.5, g); } else if (d < 0) { scar(cv, T.all([[L * 0.2, -8], [L * 0.45, 0], [L * 0.6, 7]]), 1.4, g); }
  };
  arm(1);
  // かたよろい（★3 は 三段と 大とげ）
  const pauld = (d) => {
    const L = H ? [[31, -78, 17, 11], [32, -87, 20, 13], [29, -96, 20, 13]] : [[31, -79, 15, 10], [30, -88, 18, 13]];
    for (const [x, y, w1, h] of L) { const p = U(d * x, y - Math.max(0, -S.swing) * 5), q = round(cv, [[-w1, h * 0.7], [-w1 * 0.84, -h * 0.6], [-w1 * 0.1, -h], [w1 * 0.76, -h * 0.55], [w1, h * 0.55], [w1 * 0.5, h * 0.95], [-w1 * 0.3, h * 0.72]].map(([a, b]) => [p[0] + d * a, p[1] + b]), K.iron); cv.crease(curve([[-w1 * 0.9, h * 0.3], [0, h * 0.26], [w1 * 0.92, h * 0.4]].map(([a, b]) => [p[0] + d * a, p[1] + b]), 4), 0.9, 0.42, { parts: [q] }); if (!H && d < 0) scar(cv, [[p[0] - w1 * 0.5, p[1] - h * 0.8], [p[0] - w1 * 0.1, p[1]], [p[0] + w1 * 0.1, p[1] + h * 0.7]], 1.5, q); if (H) crack(cv, [[p[0] - d * w1 * 0.4, p[1] - h * 0.5], [p[0] + d * 1, p[1] - 1], [p[0] + d * w1 * 0.3, p[1] - h * 0.2], [p[0] + d * w1 * 0.8, p[1] + h * 0.3]], 1.4, q); }
    for (const [x, y, a, l, r] of H ? [[17, -105, -1.3, 19, 4.6], [29, -106, -0.95, 27, 5.4], [42, -100, -0.6, 25, 5], [48, -89, -0.12, 17, 4.2]] : d < 0 ? [[20, -98, -1.35, 16, 4.2], [33, -98, -0.95, 21, 4.8], [44, -90, -0.4, 16, 4.2]] : [[22, -98, -1.3, 8, 4.2], [34, -97, -0.9, 20, 4.8], [44, -89, -0.3, 15, 4]]) { const p = U(d * x, y - Math.max(0, -S.swing) * 5); spike(cv, p, d > 0 ? a : Math.PI - a, l, r, K.horn, { bend: -3 * d }); }
  };
  pauld(1); arm(-1); pauld(-1);
  // くびと えりの くさり
  const hx = -24 - S.hit * 5 + S.wind * 7 + S.hurt * 5 - S.down * 6, hy = -97 + S.hit * 7 - S.wind * 3 + S.down * 14, hp = U(hx, hy);
  tube(cv, [U(4, -86), U(-6, -97), [hp[0] + 8, hp[1] + 2]], [17, 14, 11.5], K.hide2);
  { const q = U(4, -86); for (const [u, a, L, w] of [[0.05, -0.35, 15, 5], [0.42, -0.75, 17, 5], [0.8, -1.05, 15, 4.4]]) { const c = [mix(q[0], hp[0] + 8, u) + Math.cos(a) * 11, mix(q[1], hp[1], u) + Math.sin(a) * 11]; plate(cv, [[-w * 1.5, 3], [-w * 0.6, -w * 0.7], [w * 0.2, -L], [w, -w * 0.6], [w * 1.5, 4]].map(([x, y]) => { const b = a + Math.PI / 2; return [c[0] + x * Math.cos(b) - y * Math.sin(b), c[1] + x * Math.sin(b) + y * Math.cos(b)]; }), K.iron, 1.8); } }
  for (const [u, r] of H ? [[0.1, 20], [0.45, 17]] : [[0.3, 17]]) { const p = [mix(U(4, -86)[0], hp[0] + 9, u), mix(U(4, -86)[1], hp[1], u)]; plate(cv, [[-r * 0.86, r * 0.16], [-r * 0.5, r * 0.62], [0, r * 0.84], [r * 0.6, r * 0.5], [r * 0.9, -r * 0.1], [r * 0.95, r * 0.4], [r * 0.5, r * 1.02], [-r * 0.1, r * 1.3], [-r * 0.72, r * 0.96], [-r, r * 0.4]].map(([x, y]) => [p[0] + x, p[1] + y]), K.iron, 1.8); }
  gaoHead(cv, at(hp[0], hp[1], 0.04 + S.hit * -0.1 + S.wind * -0.1 + S.hurt * -0.2 + S.down * 0.24, 0.86), S, K);
};
// 頭（左向き。口先 x -40）。鉄の かぶとの ふちの 下から、細い 目だけが 光る
function gaoHead(cv, T, S, K) {
  const H = K.heavy, op = S.open, J = ([x, y]) => { const k = op * 0.5, a = x - 6, b = y - 5; return [6 + a * Math.cos(k) + b * Math.sin(k), 5 - a * Math.sin(k) + b * Math.cos(k)]; }, P = (l) => T.all(l), Q = (l) => T.all(l.map(J));
  // うしろの つの（★3 は 4本・★2 の 手前は 折れて いる）
  horn(cv, P([[8, -14], [24, -20], [38, -27], [42, -40]]), 6.4, K.horn); if (H) horn(cv, P([[12, -4], [28, -3], [44, -9], [54, -21]]), 5, K.horn);
  // えらの とげ
  for (const [x, y, a, L] of [[12, 2, 0.1, 17], [10, 9, 0.55, 15], [6, 14, 1.0, 12]]) spike(cv, T([x, y]), a + T.rot, L, 3.6, K.horn);
  // 下あご
  if (op > 0.05) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([...P([[-32, 3], [-14, 2], [8, 4]]), ...Q([[6, 13], [-12, 12], [-30, 9]])], 3), mouthIn, { n: [0, 0] }); if (op > 0.3) { cv.part({ ol: 'none', cast: false }); cv.lock(T(J([2, 9])), T(J([-10, 7])), T(J([-23, 8])), 3, 0.3, tongue, { seg: 8, ease: 1.2 }); const id = cv.cur; void id; cv.glaze(...T([2, 8]), 13, 9, '#ff9a3a', 0.8); } }
  for (const [x, h] of [[-29, 8], [-23, 5], [-17.5, 6.4], [-12, 4.6], [-7, 5]]) fang(cv, ...T(J([x, 8.4])), 1.7, h, -1, OLD);
  const jw = round(cv, Q([[8, 5], [-8, 8], [-22, 7.4], [-33, 7], [-35, 11], [-29, 16.4], [-14, 18.6], [2, 18], [12, 12]]), H ? K.iron : K.hide); if (H) { crack(cv, Q([[2, 12], [-6, 14], [-12, 11.6], [-22, 13]]), 1.2, jw); spike(cv, T(J([-30, 15])), 1.9 + T.rot, 10, 3, K.horn); } else scales(cv, jw, ...T([-30, 6]), ...T([12, 24]), { gap: 5, h: 3.8, d: 0.2 });
  // 上あご・はなづら
  const id = round(cv, P([[15, -3], [13, -13], [4, -18], [-8, -14], [-15, -8.6], [-20, -9.4], [-27, -7], [-34, -8.6], [-40, -5.4], [-43, 0.6], [-41, 5.4], [-34, 3], [-26, 5.6], [-18, 3.4], [-9, 5.4], [0, 9], [10, 7]]), K.hide, { sph: [...T([-10, -8]), 32, 20] }); scales(cv, id, ...T([-38, -8]), ...T([14, 8]), { gap: 5, h: 3.8, d: 0.2 });
  for (const [x, h] of [[-37, 9.6], [-31, 6], [-25.4, 8.6], [-19.6, 5.4], [-14, 6.4], [-8, 4.6]]) fang(cv, ...T([x, 4.6]), 1.8, h, 1, OLD);
  cv.part({ ol: 'none', cast: false }); cv.poly(P([[-37.4, -1.6], [-34, -4], [-32.4, -2.6], [-35, -0.4]]), NIGHT, { n: [0, 0] }); for (const l of [[[-30, -7], [-27, -3], [-31, 1]], [[-25, -6], [-21, -2], [-25, 2]], [[-19, -4], [-15, 0], [-18, 3]]]) { cv.crease(P(l), 1.1, -0.5, { parts: [id] }); cv.crease(P(l.map(([x, y]) => [x + 1.2, y])), 0.5, 0.32, { parts: [id] }); }
  spike(cv, T([-36, -6]), -1.9 + T.rot, 12 * T.s, 3.6 * T.s, K.horn);
  // 目
  slit(cv, T, -9, -4.4, 7, 1.9, -0.34, K, S.shut || S.hurt);
  if (!H) scar(cv, P([[-15, -12], [-11, -5], [-12.4, 3], [-9, 8]]), 1.3, id);
  // かぶと: ひたいから はなすじへ のびる ひさし
  const hm = plate(cv, P(H ? [[17, 6], [18, -9], [11, -21], [0, -25], [-10, -21], [-18, -14], [-30, -12.6], [-38, -9], [-33, -6.6], [-22, -7.4], [-15, -8.8], [-7, -9.4], [0, -6], [4, 1], [7, 8], [12, 11]] : [[16, 2], [17, -9], [11, -19], [1, -22], [-9, -18.6], [-17, -12.6], [-27, -10.4], [-20, -7.2], [-14, -8.8], [-7, -9.6], [0, -7], [4, -1], [9, 4]]), K.iron, 3);
  cv.crease(P([[-14, -13], [-4, -15], [6, -13], [12, -6]]), 0.9, -0.5, { parts: [hm] }); cv.crease(P([[-14, -11.6], [-4, -13.6], [6, -11.6], [12, -4.6]]), 0.5, 0.36, { parts: [hm] });
  // ひたいの 刃
  plate(cv, P([[-15, -14], [-6, -19], [-6, -32 - H * 4], [-14, -24 - H * 2]]), K.iron, 1.8); plate(cv, P([[-6, -18], [5, -21], [8, -37 - H * 5], [-3, -28]]), K.iron, 1.8);
  if (H) { crack(cv, P([[-4, -20], [0, -15], [-4, -12], [2, -9], [6, -1]]), 1.5, hm); crack(cv, P([[-2, -14], [8, -15], [12, -10]]), 1.1, hm); spike(cv, T([-28, -11]), -2.1 + T.rot, 12, 3, K.horn); } else { scar(cv, P([[9, -18], [5, -11], [9, -5]]), 1.4, hm); for (const p of [[13, -3], [-3, -11.6]]) rivet(cv, ...T(p), 1.4, K.trim); }
  // 手前の つの
  horn(cv, P([[4, -12], [18, -15], [30, -10], [37, -18], [35, -37]]), 6.2, K.horn, H ? 1 : 0.56);
}
const gaoOver = (K) => (g, S) => {
  const off = S.shut || S.hurt, hx = -24 - S.hit * 8 + S.wind * 12, hy = -97 - S.breath * 0.9 + S.hit * 6 + S.wind * 2;
  if (!off) { g.ell(hx - 8, hy - 5, 10, 5, K.glow, 0.34, true); g.line([[hx - 2, hy - 6], [hx + 8, hy - 9.4], [hx + 17, hy - 10]], K.glow, 0.5, 3); g.line([[hx - 2, hy - 6], [hx + 8, hy - 9.4]], '#ffe6b0', 0.7, 1); }
  if (S.hit) for (let i = 0; i < 5; i++) g.ell(hx - 10 - i * 6, hy + 7 + i * 1.4, 7 - i * 0.7, 6 - i * 0.7, i % 2 ? '#ff8a3a' : '#fff0c0', 0.4, true);
  if (K.heavy && !S.down) { const k = 0.2 + 0.08 * Math.sin(S.t * 6.28); g.ell(-7 + S.wind * 5 - S.hit * 6, -66, 22, 20, '#ff4a1e', k, true); for (let i = 0; i < 14; i++) { const u = (S.t + i * 0.37) % 1, x = -58 + ((i * 47) % 118); g.ell(x + Math.sin(i + u * 5) * 2, -12 - u * 84 - ((i * 23) % 24), 1.1, 1.1, i % 2 ? '#ff6a2a' : '#ffc870', (1 - u) * 0.85, true); } }
};
// 体の うしろの うすい 明かり（暗い 石かべに よろいが とけこまない ように）
const halo = (K, x, y, rx, ry, a = 0.2) => (g, S) => { if (!S.down) for (const k of [1, 0.8, 0.6]) g.ell(x, y, rx * k, ry * k, K.halo, a * 0.5, true); };

// ───── 手下（同じ 軍の 兵: 黒い 鉄・ぼろの 赤い 布・細く 光る 目）─────
// かぶと。T … あたまの まんなか（半径 12 くらい）。o: brim つば・spike 先の とげ・horns 横の つの・jaw あごまで おおう
function helm(cv, T, S, K, o = {}) {
  const P = (l) => T.all(l), H = K.heavy;
  if (o.horns) horn(cv, P([[8, -7], [17, -10], [23, -18], [20, -28]]), 3.6 * T.s, K.horn);
  cv.part({ ol: 'line', cast: true }); cv.poly(shape(P([[-12, -2], [-8, -9], [3, -10], [11, -4], [11, 6], [4, 12], [-7, 11], [-12, 5]]), 3), NIGHT, { n: [0, 0] }); // 顔は まっくら
  const off = S.hurt || S.shut; slit(cv, T, -5.4, 1.4, 4.6, 1.7, -0.3, K, off);
  if (o.jaw) { const j = plate(cv, P([[-14, 4], [-9, 6], [0, 7], [6, 2], [12, 0], [11, 9], [4, 15], [-6, 16], [-13, 11]]), K.iron, 1.8); for (const x of [-9, -5.4, -1.8]) cv.crease(P([[x, 8], [x + 0.6, 13.6]]), 0.9, -0.6, { parts: [j] }); if (H) crack(cv, P([[8, 3], [4, 7], [6, 11]]), 1, j); } else if (o.maw) { for (const [x, y, h] of [[-12, 5, 11], [-7.6, 6.4, 5], [-3.6, 6, 10], [0.4, 4.6, 5]]) fang(cv, ...T([x, y]), 1.7 * T.s, h * T.s, 1, OLD); } else { const j = round(cv, P([[-11, 6], [-6, 5], [1, 3], [7, 5], [6, 11], [0, 14.6], [-8, 14.6], [-12, 11]]), OLD, { bias: -0.3 }); for (const x of [-9, -6.2, -3.4, -0.6, 2.2]) cv.crease(P([[x, 6.4], [x + 0.3, 11.4]]), 0.7, -0.8, { parts: [j] }); cv.crease(P([[-11, 8.8], [-4, 8.4], [4, 6.8]]), 0.8, -0.9, { parts: [j] }); }
  const d = plate(cv, P([[-15, -1.4], [-13, -9], [-6, -15], [3, -16.6], [11, -13], [15, -5], [15, 7], [10, 10], [8, 1], [2, -3.4], [-6, -2.6]]), K.iron, 2.6);
  cv.crease(P([[-12, -5.4], [-3, -8], [6, -7.4], [12, -1]]), 0.8, 0.4, { parts: [d] });
  if (o.brim) plate(cv, P([[-22, 0.6], [-14, -5], [0, -7.4], [12, -5], [20, 1], [12, -0.6], [0, -2.4], [-13, -0.6]]), K.iron2, 1.4);
  if (o.spike) { plate(cv, P([[-6, -14], [-2.6, -19], [0.6, -30 - H * 4], [4, -19], [8, -14], [1, -12.6]]), K.iron, 1.8); }
  if (H) { crack(cv, P([[1, -16], [4, -11], [0, -8], [3, -4.6]]), 1.2, d); for (const [x, y, a] of o.brim ? [[-19, 0, 2.9], [17, 0, 0.3]] : [[-9, -13, -2.1], [10, -13, -1]]) spike(cv, T([x, y]), a, 9 * T.s, 2.4 * T.s, K.horn); } else scar(cv, P([[-9, -11], [-5, -7], [-6, -3.4]]), 1.2, d);
  if (o.horns) horn(cv, P([[5, -8], [13, -13], [21, -12], [26, -20], [23, -31]].map(([x, y]) => [x - 2, y])), 4.2 * T.s, K.horn, H ? 1 : 0.62);
}
// すねあての 足（つま先は 左）
function boot(cv, hip, x, lift, K, far) { const m = far ? K.iron2 : K.iron, y = -lift; tube(cv, [hip, [mix(hip[0], x, 0.5) - 1.6, mix(hip[1], y - 8, 0.5)], [x + 1.4, y - 7]], [5.6, 5, 4.4], K.hide2); plate(cv, [[x - 5, y - 14], [x + 1, y - 17], [x + 6, y - 13], [x + 5, y - 3], [x - 4, y - 3]], m, 1.8); plate(cv, [[x - 11, y + 0.4], [x - 9, y - 4], [x - 3, y - 6.6], [x + 6, y - 5], [x + 6.6, y + 0.4]], m, 1.6); }
// かたあて ＋ とげ
function guard(cv, x, y, r, d, K, n = 2) { const q = round(cv, [[x - r, y + r * 0.5], [x - r * 0.8, y - r * 0.5], [x, y - r * 0.9], [x + r * 0.8, y - r * 0.5], [x + r, y + r * 0.5], [x, y + r * 0.7]], K.iron); for (let i = 0; i < n; i++) spike(cv, [x + d * (i * 5 - 2), y - r * 0.6 + i * 2], -Math.PI / 2 + d * (0.3 + i * 0.6), r * (K.heavy ? 1.3 : 0.95), 2.4, K.horn); if (K.heavy) crack(cv, [[x - r * 0.6, y - r * 0.1], [x, y + r * 0.1], [x + r * 0.5, y - r * 0.2]], 1, q); return q; }
const cape = (cv, S, K, x0, x1, y, len) => rag(cv, [x0, y], [x1, y], len, 7, K.cloth, 1.4 + S.sway * 1.6);

// 歩く 兵: つばの ある とがった かぶと・のこぎり刃の なた
const trooper = (K) => (cv, S) => {
  const b = -S.breath * 0.7 + S.hurt * 2, w = S.sway * 5, lx = S.hurt * 4;
  cape(cv, S, K, 2 + lx, 19 + lx, -38 + b, 31);
  boot(cv, [7, -19], 9 + w, Math.max(0, S.sway2) * 3, K, true); boot(cv, [-3, -19], -5 - w, Math.max(0, -S.sway2) * 3, K, false);
  // 奥の うで
  tube(cv, [[-8 + lx, -34 + b], [-16, -27 + b], [-21, -26 + b]], [5, 4.4, 4], K.hide2);
  const bd = round(cv, [[-13, -37 + b], [-4, -42 + b], [9, -41 + b], [16, -33 + b], [14, -21], [6, -15], [-7, -15], [-13, -23]].map(([x, y]) => [x + lx * 0.6, y]), K.iron); for (const y of [-28, -22]) { cv.crease(curve([[-13, y + b * 0.5], [-3, y + 3], [14, y]], 4), 1, -0.55, { parts: [bd] }); cv.crease(curve([[-13, y + 1.6 + b * 0.5], [-3, y + 4.6], [14, y + 1.6]], 4), 0.5, 0.34, { parts: [bd] }); }
  if (K.heavy) crack(cv, [[-8, -37], [-4, -32], [-8, -27], [-3, -20]], 1.4, bd); else { scar(cv, [[-9, -36], [-4, -28], [-4, -22]], 1.4, bd); scar(cv, [[-3, -36], [1, -29]], 1.1, bd); }
  rag(cv, [-9, -18], [9, -18], 11, 5, K.cloth, S.sway); plate(cv, [[-12, -20], [11, -20], [11, -15], [-12, -15]], K.iron2, 1.4);
  // なた
  const T = at(-20 + lx, -26 + b + S.sway2 * 1.2, 0.86 + S.sway2 * 0.06, 0.94); cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[6, 2], [-4, -1]]), [1.8, 1.8], K.horn);
  const bl = plate(cv, T.all([[-4, -4], [-9, -8], [-25, -13], [-31, -9 - K.heavy * 4], [-27, -2], [-23, 0], [-20, -1.6], [-17, 3], [-13, 0.6], [-10, 4.6], [-6, 2]]), K.iron, 2.2); cv.part({ ol: 'none', clip: bl, cast: false }); cv.stroke(T.all([[-29, -5], [-23, 0.6], [-17, 2.4], [-10, 4]]), [0.6, 1.5, 1.5, 1], K.heavy ? LAVA : EDGE);
  cv.part({ ol: 'line', cast: true }); cv.ell(-20 + lx, -26 + b, 4.4, 4.2, K.iron2);
  guard(cv, 11 + lx, -37 + b, 8.4, 1, K); helm(cv, at(-6 + lx * 1.4, -46 + b * 1.3, -0.06 + S.hurt * 0.2, 0.84), S, K, { brim: true, spike: true });
  guard(cv, -10 + lx, -32 + b, 6, -1, K, 0);
};
// とぶ 兵: 鉄の かぶとの こうもり
const raider = (K) => (cv, S) => {
  const f = S.flap * 9, y0 = -29 - S.breath * 1.4 + S.hurt * 3;
  for (const d of [1, -1]) { batWing(cv, [d * 6, y0 - 6], [d * 19, y0 - 17 - f * 0.6], [d * 27, y0 - 25 - f], [[d * 45, y0 - 10 - f * 1.4], [d * 44, y0 + 4 - f], [d * 35, y0 + 13 - f * 0.6], [d * 22, y0 + 15 - f * 0.2]], { web: K.web, bone: K.heavy ? K.iron : K.hide2, claw: K.horn, end: [d * 8, y0 + 8], cs: d, dip: 0.34 }); const p = [d * 34, y0 - 6 - f]; cv.part({ ol: 'line', cast: false }); cv.poly([[-2.6, 0], [0, -4.4], [2.4, -0.6], [0.4, 4]].map(([a, b]) => [p[0] + a, p[1] + b]), flat('#0c0a14'), { n: [0, 0] }); }
  // 尾・足の かぎづめ
  tube(cv, [[4, y0 + 10], [10, y0 + 19], [18 + S.sway * 3, y0 + 21]], [3.6, 2.6, 1.4], K.hide2); { const q = [18 + S.sway * 3, y0 + 21]; plate(cv, [[q[0] - 2, q[1] - 3], [q[0] + 9, q[1] - 2], [q[0] + 3, q[1] + 1], [q[0] + 5, q[1] + 6], [q[0] - 2, q[1] + 2.4]], K.iron, 1.2); }
  for (const x of [-7, 3]) { tube(cv, [[x + 2, y0 + 8], [x, y0 + 15], [x - 2, y0 + 17]], [3.2, 2.6, 2.4], K.hide2); talons(cv, [x - 2, y0 + 17], Math.PI * 0.62, 11, 2, K.horn, 3); }
  const bd = round(cv, [[-11, y0 - 6], [0, y0 - 10], [11, y0 - 5], [11, y0 + 5], [3, y0 + 13], [-6, y0 + 11], [-12, y0 + 3]], K.iron); for (const dy of [2, 7]) cv.crease(curve([[-12, y0 + dy], [-2, y0 + dy + 3], [11, y0 + dy - 1]], 4), 0.9, -0.55, { parts: [bd] }); if (K.heavy) crack(cv, [[-5, y0 - 4], [-1, y0 + 2], [-5, y0 + 5], [-1, y0 + 11]], 1.4, bd); else scar(cv, [[-7, y0 - 2], [0, y0 + 4], [2, y0 + 9]], 1.3, bd);
  const T = at(-7 + S.hurt * 4, y0 - 9, -0.05 + S.hurt * 0.25, 0.84); for (const [a, b, c] of [[[7, -8], [12, -20], [17, -29]], [[-6, -10], [-7, -20], [-3, -29]]]) { cv.part({ ol: 'line', cast: true }); cv.poly(T.all([[a[0] - 5, a[1] + 1], [b[0] - 4, b[1]], c, [b[0] + 4, b[1] + 3], [a[0] + 6, a[1] + 3]]), K.hide, { n: 'sphere' }); }
  helm(cv, T, S, K, { maw: true });
};
// はねる 兵: われた 鉄の からを かぶった 黒い どろ。中は きばの 口
const sludge = (K) => (cv, S) => {
  const b = S.breath * 1.4, q = S.hurt * 3, H = -36 - b + q, m = K.heavy ? M6(['#0c0508', '#1c0d12', '#33171d', '#54272b', '#8a4a44', '#e8a48c'], '#040203') : M6(['#0c1820', '#1b2f3b', '#2f4b5a', '#4b7182', '#7ba6b2', '#d2ecf0'], '#04070b');
  for (const [x, y, w] of [[24, 0, 7], [-25, 0, 6]]) { cv.part({ ol: 'line' }); cv.poly(shape([[x - w, y], [x - w * 0.6, y - 4], [x + w * 0.4, y - 4.6], [x + w, y]], 3), m, { n: 'sphere' }); }
  const bd = round(cv, [[-22, 0], [-25, -6], [-21, -13], [-22, -22 - b], [-13, H], [2, H - 4], [15, H + 1], [23, -21 - b], [21, -12], [26, -5], [22, 0], [14, -1.6], [8, 0.4], [-2, -1.4], [-10, 0.4]], m, { sph: [-4, -20, 28, 24] }); void bd;
  // きばの 口（よこに さけた）
  { const o = S.breath * 1.4 + S.hurt * 3, id = cv.cur; cv.part({ ol: 'line', cast: false }); cv.poly([[-25, -5], [-22, -13], [-14, -18.6], [-4, -19.6], [6, -19], [14, -14], [18, -6], [11, -4], [3, -6 + o * 0.4], [-7, -5 + o * 0.5], [-17, -3.4]], NIGHT, { n: [0, 0] }); if (K.heavy) cv.glaze(-4, -9, 17, 7, '#ff5a22', 0.55);
    for (const [x, y, h] of [[-21, -12.6, 8], [-16, -17, 6], [-10.4, -18.6, 11], [-4.6, -19, 6], [1.4, -18.8, 9.6], [7.4, -17.6, 6], [12.4, -14.4, 7.4]]) fang(cv, x, y, 2.1, h, 1, OLD); for (const [x, y, h] of [[-19, -4, 6], [-13, -4, 8], [-7, -4.6, 5], [-1.6, -5, 8.4], [4.4, -5, 5.4], [10, -4.6, 7]]) fang(cv, x, y + o * 0.4, 2, h, -1, OLD);
    for (const l of [[[-26, -16], [-22, -20], [-17, -22]], [[13, -20], [18, -16], [20, -10]]]) cv.crease(l, 1, -0.4, { parts: [id] }); }
  // 鉄の から
  const T = at(1 + q, H + 9, S.sway * 0.03 + q * 0.03); for (const [x, y, a, l] of [[-13, -13, -2.2, 12], [0, -19, -1.6, 17], [13, -14, -1, 14], [19, -4, -0.4, 10]]) spike(cv, T([x, y + 3]), a, l * (K.heavy ? 1.2 : 0.95), 3.8, K.horn);
  const sh = plate(cv, T.all([[-27, 2], [-22, -9], [-11, -16], [2, -18], [16, -14], [25, -4], [25, 9], [19, 4], [15, 9], [9, 1], [3, -1], [-5, -3], [-13, -2], [-21, 1]]), K.iron, 3.4); cv.crease(T.all([[-19, -6], [-8, -11], [6, -11], [19, -3]]), 0.9, -0.5, { parts: [sh] }); cv.crease(T.all([[-19, -4.4], [-8, -9.4], [6, -9.4], [19, -1.4]]), 0.5, 0.36, { parts: [sh] });
  if (K.heavy) { crack(cv, T.all([[4, -17], [7, -10], [3, -6], [8, 0]]), 1.7, sh); crack(cv, T.all([[7, -9], [14, -8], [20, 0]]), 1.2, sh); } else { scar(cv, T.all([[-2, -17], [4, -9], [4, -2]]), 1.7, sh); scar(cv, T.all([[5, -16], [11, -8], [12, 0]]), 1.4, sh); }
  for (const p of [[-15, -5], [17, 2]]) rivet(cv, ...T(p), 1.5, K.trim);
  slit(cv, at(...T([0, 0]), 0, 1), -13, 0, 6, 1.5, -0.42, K, S.hurt || S.shut); slit(cv, at(...T([0, 0]), 0, 1), 3, 0.4, 5, 1.4, 0.4, K, S.hurt || S.shut);
};
// たての 兵: 体を かくす 大だて・長い やり
const warden = (K) => (cv, S) => {
  const b = -S.breath * 0.7 + S.hurt * 2, lx = S.hurt * 4, w = S.sway * 3;
  cape(cv, S, K, 1 + lx, 22 + lx, -54 + b, 45);
  boot(cv, [9, -26], 11 + w, Math.max(0, S.sway2) * 2, K, true); boot(cv, [-2, -26], -3 - w, Math.max(0, -S.sway2) * 2, K, false);
  // やり（うしろの 手）
  { const x = 19 + lx, t = 0.12, T = at(x, -34 + b, t); cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[0, 34], [0, -40]]), [1.7, 1.7], M6(['#1a1216', '#2c2024', '#443236', '#664c4c', '#947468', '#d0b098'], '#0c080a')); plate(cv, T.all([[-3, -37], [-6, -42], [0, -58], [6, -42], [3, -37], [0, -35]]), K.iron, 2); cv.part({ ol: 'none', cast: false }); cv.stroke(T.all([[0, -55], [-3, -43]]), [0.6, 1.3], K.heavy ? LAVA : EDGE); }
  const bd = round(cv, [[-14, -53 + b], [-3, -59 + b], [10, -58 + b], [18, -48 + b], [15, -32], [7, -23], [-8, -23], [-14, -34]].map(([x, y]) => [x + lx * 0.6, y]), K.iron); for (const y of [-41, -34, -27]) { cv.crease(curve([[-14, y], [-2, y + 3], [16, y]], 4), 1, -0.55, { parts: [bd] }); cv.crease(curve([[-14, y + 1.6], [-2, y + 4.6], [16, y + 1.6]], 4), 0.5, 0.34, { parts: [bd] }); }
  if (K.heavy) crack(cv, [[7, -55], [11, -47], [7, -42], [12, -33]], 1.4, bd); rag(cv, [-8, -26], [12, -26], 15, 5, K.cloth, S.sway); plate(cv, [[-13, -29], [14, -29], [13, -23], [-12, -23]], K.iron2, 1.4);
  tube(cv, [[14 + lx, -50 + b], [22 + lx, -40 + b], [19 + lx, -33 + b]], [5.6, 5, 4.4], K.hide2); cv.part({ ol: 'line', cast: true }); cv.ell(19 + lx, -33 + b, 5, 4.6, K.iron2);
  guard(cv, 13 + lx, -53 + b, 9.6, 1, K); helm(cv, at(-4 + lx * 1.4, -64 + b * 1.3, S.hurt * 0.2, 0.94), S, K, { horns: true, jaw: true });
  // 大だて
  const T = at(-17 + lx * 0.6, -28 + b * 0.6, -0.03 + S.hurt * 0.1), O = K.heavy ? 1.06 : 1;
  for (const [x, y, a] of [[-14, -14, 2.9], [-14, 2, 3.05], ...(K.heavy ? [[-13, 14, 2.8]] : [])]) spike(cv, T([x, y]), a, 8, 2.6, K.horn);
  const rim = plate(cv, T.all([[0, -30], [8, -25], [15, -26], [15, -4], [13, 12], [6, 23], [0, 28], [-6, 23], [-13, 12], [-15, -4], [-15, -26], [-8, -25]].map(([x, y]) => [x * O, y * O])), K.iron2, 2); void rim;
  const f = plate(cv, T.all([[0, -25], [7, -21], [11.6, -21.6], [11.6, -4], [10, 10], [4, 19], [0, 22.6], [-4, 19], [-10, 10], [-11.6, -4], [-11.6, -21.6], [-7, -21]]), K.iron, 3);
  if (K.heavy) { crack(cv, T.all([[1, -22], [-3, -13], [3, -7], [-2, 1], [3, 8], [0, 18]]), 2, f); crack(cv, T.all([[3, -7], [8, -10], [11, -7]]), 1.3, f); crack(cv, T.all([[-2, 1], [-7, 3], [-10, 0]]), 1.3, f); } else { for (const x of [-6, 0, 6]) scar(cv, T.all([[x + 3, -17], [x + 1, -5], [x - 3, 9]]), 1.9, f); scar(cv, T.all([[3, 12], [8, 5]]), 1.2, f); }
  for (const p of [[-9, -17], [9, -17], [0, 17]]) rivet(cv, ...T(p), 1.5, K.trim);
};
// ばくだんの 兵: 鉄の めんと ずきん。とげの ある 黒い たまを かかげる
const bomber = (K) => (cv, S) => {
  const b = -S.breath * 0.8 + S.hurt * 2, lx = S.hurt * 4;
  boot(cv, [8, -20], 11, 0, K, true); boot(cv, [-4, -20], -7, 0, K, false);
  // せおった たまの かご
  round(cv, [[8, -46 + b], [18, -50 + b], [27, -43 + b], [27, -28], [18, -20], [8, -24]], K.iron2); for (const [x, y, r] of [[14, -50, 6], [23, -47, 5.6]]) { cv.part({ ol: 'line', cast: true }); cv.ell(x, y + b, r, r, K.iron); }
  const bd = round(cv, [[-13, -40 + b], [-4, -47 + b], [8, -46 + b], [15, -37 + b], [14, -23], [6, -16], [-8, -16], [-14, -25]].map(([x, y]) => [x + lx * 0.6, y]), K.hide); void bd; plate(cv, [[-13, -39 + b], [-7, -43 + b], [13, -26], [12, -19], [6, -18]], K.iron, 1.8); for (const [x, y] of [[-6, -36], [1, -30], [7, -25]]) { cv.part({ ol: 'line', cast: false }); cv.ell(x, y + b, 3.2, 3.4, K.iron2); if (K.heavy) { cv.part({ ol: 'none', cast: false }); cv.ell(x - 0.4, y + b, 1.3, 1.4, LAVA); } }
  rag(cv, [-11, -19], [12, -19], 13, 5, K.cloth, S.sway);
  // 奥の うで: つめ
  tube(cv, [[-9 + lx, -39 + b], [-18, -31 + b], [-22, -24 + b]], [5, 4.4, 3.8], K.hide2); talons(cv, [-22, -24 + b], Math.PI * 0.62, 10, 2.1, K.horn, 3); plate(cv, [[-22, -34 + b], [-15, -37 + b], [-15, -29 + b], [-21, -24 + b], [-25, -27 + b]], K.iron, 1.6);
  // かぶと（ずきん）
  const T = at(-6 + lx * 1.4, -50 + b * 1.3, S.hurt * 0.2, 0.92); { cv.part({ ol: 'line', cast: true }); cv.poly(shape(T.all([[-13, -6], [-8, -17], [4, -20], [15, -14], [24, -4], [15, 3], [15, 13], [4, 18], [2, 6]]), 4), K.cloth, { n: 'sphere' }); }
  cv.part({ ol: 'line', cast: true }); cv.poly(T.all([[-9, 2], [-26, 0], [-18, 5], [-20, 8], [-10, 8]]), K.hide, { n: 'sphere' }); // とがった 耳
  helm(cv, T, S, K, { jaw: true });
  // 手前の うで ＋ たま（頭の 上の うしろ）
  const p = [20 + lx, -60 + b + S.sway2 * 0.8]; tube(cv, [[10 + lx, -39 + b], [21 + lx, -39 + b], [20 + lx, -50 + b]], [5.4, 4.8, 4], K.hide); plate(cv, [[14 + lx, -47 + b], [25 + lx, -47 + b], [24 + lx, -38 + b], [16 + lx, -37 + b]], K.iron, 1.8); guard(cv, 11 + lx, -40 + b, 7.6, 1, K, 1);
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; spike(cv, [p[0] + Math.cos(a) * 7, p[1] + Math.sin(a) * 7], a, 7, 2.2, K.horn); } cv.part({ ol: 'line', cast: true }); cv.ell(p[0], p[1], 9, 9, K.iron); const bm = cv.cur; if (K.heavy) crack(cv, [[p[0] - 5, p[1] - 5], [p[0] - 1, p[1]], [p[0] - 4, p[1] + 3], [p[0] + 1, p[1] + 7]], 1.6, bm); else scar(cv, [[p[0] - 5, p[1] - 3], [p[0], p[1] + 2], [p[0] + 1, p[1] + 6]], 1.2, bm);
};
const fuse = (g, S) => { const y = -73 - S.breath * 0.8 + S.sway2 * 0.8 + S.hurt * 2, x = 24 + S.hurt * 4; g.ell(x, y, 5, 5, '#ff8a2a', 0.4, true); g.star(x, y, 4 + Math.abs(S.sway) * 1.2, '#ffd86a'); };

export const SIDE_DARK = {};
for (const [K, M] of [[K2, M2], [K3, M3]]) Object.assign(SIDE_DARK, {
  [`side_gaodon${K.n}`]: { size: [96, 88], u: 1.5, pad: [2, 1], kind: 'swing', paint: gaodon(K), over: gaoOver(K), under: halo(K, 0, -64, 66, 63) },
  [`side_trooper${K.n}`]: { size: [30, 31], u: 2, pad: [3, 6], kind: 'swing', paint: trooper(M), under: halo(M, 0, -31, 32, 31, 0.34) },
  [`side_raider${K.n}`]: { size: [34, 26], u: 2, pad: [5, 7], kind: 'bite', paint: raider(M), under: halo(M, 0, -34, 34, 28, 0.34) },
  [`side_sludge${K.n}`]: { size: [30, 29], u: 2, pad: [3, 3], kind: 'bite', paint: sludge(M), under: halo(M, 0, -27, 32, 26, 0.34) },
  [`side_warden${K.n}`]: { size: [36, 42], u: 2, pad: [1, 5], kind: 'swing', paint: warden(M), under: halo(M, 0, -43, 34, 42, 0.34) },
  [`side_bomber${K.n}`]: { size: [34, 38], u: 2, pad: [1, 1], kind: 'swing', paint: bomber(M), under: halo(M, 0, -36, 32, 36, 0.34), over: fuse },
});
export { flat, NIGHT, EDGE, OLD, LAVA, LAVA2, M3 as DARK_M3, plate, round, rivet, scar, crack, slit, horn, talons, rag, halo, boot, guard, cape }; // ★4 の 手下（mon-fine-side-storm.js）も 同じ 部品で かく
