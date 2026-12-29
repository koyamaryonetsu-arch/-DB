// 第6部 第1章 第2幕の 大写し（画面 いっぱいの 絵）※ ネタバレ注意。約束は c18a-cut-art.js と おなじ: (W, H) → { base, tick(g, 秒) }。短い 辺が 100たんい・原点は まん中・大事な 物は まん中の 90たんい
//   b_pier 呼ぶ 朝の 桟橋（海に 背を 向けて、町を 見て 立つ 人。4-4）・b_flag 父の 手の 中で 小さい 旗（4-4）・b_kite 青い 凧「ついた」を 書く（5-2。4秒で 書き おわる）・b_kited 書いて ある 凧だけ（6-1の 床）
//   b_forty 四十本の おなじ びんの たな。はしの 六本だけ 底に ぬれた 砂（10-1）・b_seto 灯を 持った セトの 礼（11-2。1.7秒で 深く 下げて、そのまま）・b_book 帳面（9-2。c18b-book-art.js。{ turn, at, k }）
import { scene, fine, put, glow, vig, tone, weave, folds, joint, nail, so, mix, sm, cl, rnd, YOUNG, YNAIL } from './c18a-cut-art.js';
import { drawC18b, FLAGC, NAVY, WOOD, ROPE } from './c18b-npc-art.js';
import { backStitch } from './c18a-stitch.js';
import { makeCanvas } from './pixel.js';
import { book } from './c18b-book-art.js';

const { sin, cos, min, max, abs, PI } = Math, TAU = PI * 2;
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const box = (g, f, c) => { g.fillStyle = c; g.fillRect(f.x0, f.y0, f.w, f.h); };
const full = (g, c) => g.drawImage(c, -c.width / 8, -c.height / 8, c.width / 4, c.height / 4);
const pg = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
// 色を かぶせた 写し（1回だけ 作る）
const tints = new WeakMap();
function tint(c, col) { let m = tints.get(c); if (m) return m; m = makeCanvas(c.width, c.height); const g = m.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(c, 0, 0); tints.set(c, m); return m; }
const PLANK = so(['#3a3a44', '#4e4e56', '#66646a', '#807c7e', '#a09a96', '#c8c2ba'], '#22222c'), PATCH = so(['#a09890', '#beb6a8', '#d8d2c2', '#ece8da', '#fbf8ee', '#ffffff'], '#544c4c'), DAD = so(['#6e3c2a', '#93563a', '#b8764e', '#d29566', '#e8b586', '#fcd8ae'], '#3c1e1a'), DNAIL = so(['#a0664c', '#c28a6a', '#dcac8c', '#eccab0', '#f8e2d0', '#ffffff'], '#58301f');
const SHELFW = so(['#281c1c', '#3a2a26', '#503a30', '#6a4e3e', '#8a6a52', '#b0906e'], '#170f12'), GLASS = so(['#24504e', '#336a66', '#4a8680', '#6ca49a', '#9cc8ba', '#dcf4e8'], '#122c2e'), CORK = so(['#5c4430', '#7c5e42', '#a08058', '#c0a076', '#dcc098', '#f6e2be'], '#30221a'), PAPER = so(['#8a8478', '#aaa494', '#c8c2ae', '#dcd6c2', '#ece8d8', '#fbf9f0'], '#4c4a44'), SAND = so(['#7c6c54', '#988668', '#b4a280', '#ccbc98', '#e0d4b4', '#f6eed6'], '#48402f');
const BAMB = so(['#6a4c28', '#8c6836', '#b08a4c', '#ceac6c', '#e6cc94', '#fbecc4'], '#38281a'), INKB = so(['#14141c', '#1e1e2a', '#2c2c3a', '#40404e', '#5e5e6c', '#8a8a96'], '#0c0c12'), REDB = so(['#782c30', '#9c3c38', '#c05444', '#d87454', '#eca078', '#ffd0ac'], '#421a24'), BRASS = so(['#8c5c20', '#b07c2c', '#d0a040', '#e8c468', '#f8e298', '#fff8d8'], '#4c3014'), POTC = so(['#30343e', '#444a56', '#5c6470', '#7c8490', '#a4acb4', '#d8dee2'], '#1a1c24');

// ═════ 1 呼ぶ 朝の 桟橋 ═════  町の ほうから 見る。海は 向こう。いつもの 場所に、こちらを 向いて 立つ 人
function pier(W, H) {
  return scene(W, H, (f) => {
    const HY = -13, yT = -3, row = (i) => mix(yT, f.y1 + 8, 1 / (1 + i * 0.36)), half = (y) => mix(6.4, 46, (y - yT) / (53 - yT));
    const st = fine(f.w, f.h, (K) => {
      // くい（左右）
      for (const y of [1.5, 6, 14, 28]) { const h = half(y), k = h / 40, w = 5.2 * k; for (const d of [-1, 1]) { const x = d * (h + w * 0.5); K.poly([[x - w, y - 24 * k], [x + w, y - 24 * k], [x + w * 1.05, y + 40 * k], [x - w * 1.05, y + 40 * k]], PLANK, { n: 'row', bias: -0.12 }, 0); K.ball(x, y - 24 * k, w, w * 0.4, PLANK, { bias: 0.12, cast: false }); for (const q of [15, 12]) K.tube([[x - w * 1.05, y - q * k], [x, y - (q - 1.4) * k], [x + w * 1.05, y - q * k]], 1.6 * k, ROPE, { cast: false }); } }
      // 板
      for (let i = 26; i >= 0; i--) { const y0 = row(i + 1), y1 = row(i), h0 = half(y0), h1 = half(y1), j = (rnd(i, 1) - 0.5) * 1.6 * (h1 / 40), b = y1 - 0.14 * (y1 - y0), a = K.poly([[-h0 - j, y0], [h0 + j, y0], [h1 + j, b], [-h1 - j, b]], PLANK, { n: [0, -0.24], bias: (rnd(i, 2) - 0.5) * 0.22, cast: false, ol: y1 - y0 > 2.4 ? 'line' : 'soft' }, 0); if (y1 - y0 > 3) for (let q = 0; q < 7; q++) { const x = (rnd(i, 10 + q) - 0.5) * 1.7 * h0, y = mix(y0, y1, 0.2 + rnd(i, 20 + q) * 0.5), l = h0 * (0.12 + rnd(i, 30 + q) * 0.2); K.crease([[x, y], [x + l * 0.5, y + 0.3], [x + l, y]], 0.5, q % 3 ? -0.22 : 0.16, [a]); } if (y1 - y0 > 2.4) for (const d of [-1, 1]) K.dot(d * h0 * 0.86, mix(y0, y1, 0.45), 0.5 * h1 / 40, 0.4 * h1 / 40, '#2a2a34'); }
      // 手前の くいの 上に、四つに たたんだ 前かけ
      { const y = 28, h = half(y), k = h / 40, T = K.sub(h + 2.6 * k, y - 24.4 * k, 0, k); T.poly([[-6, -3.4], [5.6, -3.8], [6.6, 0.4], [-6.4, 0.8]], PATCH, { cast: true }, 2); T.poly([[-5.8, -5.4], [5.4, -5.8], [5.8, -3], [-6, -2.6]], PATCH, { cast: false, bias: 0.1 }, 2); T.crease([[-5, -3], [0, -3.2], [5, -3.4]], 0.7, -0.3); }
    });
    const man = [0, 1].map((q) => fine(40, 60, (K) => drawC18b(K.sub(0, 27, 0, 0.62), 'chichi', '', 'down', 0, { w: q ? 1 : -1 })));
    const sea = (g, s) => { for (let i = 0; i < 90; i++) { const t = rnd(i, 1) ** 1.7, y = mix(HY + 0.8, f.y1, t), w = mix(1.6, 15, t) * (0.6 + rnd(i, 3)), x = mix(f.x0 - 8, f.x1 + 8, (rnd(i, 2) + s * 0.004 * (rnd(i, 4) - 0.3) + 1) % 1), a = (0.5 + 0.5 * sin(s * (0.7 + rnd(i, 5)) + i)) * (0.12 + 0.2 * (1 - t)); g.fillStyle = `rgba(${i % 3 ? '206,220,226' : '40,62,88'},${a})`; g.fillRect(x - w / 2, y + sin(s * 0.8 + i) * 0.3, w, mix(0.25, 0.8, t)); } };
    return {
      paint(g) { box(g, f, lin(g, 0, f.y0, 0, HY, [0, '#2c4468'], [0.5, '#54759a'], [0.86, '#a4b4be'], [1, '#e6d2ba'])); for (let i = 0; i < 16; i++) glow(g, mix(f.x0, f.x1, rnd(i, 71)), mix(f.y0, HY - 3, rnd(i, 70)), 16 + rnd(i, 72) * 26, i % 3 ? '176,190,206' : '52,76,112', 0.2, 1.6 + rnd(i, 73) * 2.4); g.fillStyle = lin(g, 0, HY, 0, f.y1, [0, '#c0bfba'], [0.06, '#7e97a8'], [0.4, '#466684'], [1, '#22385a']); g.fillRect(f.x0, HY, f.w, f.y1 - HY); glow(g, 0, HY, 64, '255,226,190', 0.6, 13); },
      tick(g, s) {
        sea(g, s); full(g, st); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, 0, HY - 6, 0, f.y1, [0, '#e4e4ea'], [0.3, '#a9b4cc'], [1, '#5a6c94']); g.fillRect(f.x0, HY, f.w, f.y1 - HY);
        // 人と、こちらへ のびる かげ
        const X = 0, Y = 4.4; pg(g, [[X - 2.6, Y], [X + 3, Y], [X + 7.4, Y + 26], [X - 6, Y + 26]], lin(g, 0, Y, 0, Y + 26, [0, 'rgba(40,52,84,0.75)'], [1, 'rgba(60,76,110,0)'])); g.restore();
        put(g, tint(man[Math.floor(s / 1.7) % 2], 'rgb(140,154,186)'), X, Y - 27, 0.012 + sin(s * 0.9) * 0.006); g.save(); g.globalCompositeOperation = 'screen'; glow(g, 0, HY - 1, 40, '255,214,170', 0.24 + 0.03 * sin(s * 0.5), 12);
        for (let i = 0; i < 9; i++) { const x = ((rnd(i, 80) * f.w + s * (0.8 + rnd(i, 81))) % (f.w + 60)) + f.x0 - 30; glow(g, x, HY + 2 + rnd(i, 82) * 10, 26 + rnd(i, 83) * 22, '190,206,222', 0.13, 3 + rnd(i, 84) * 3); } g.restore(); vig(g, f, '18,28,56', 0.6);
      },
    };
  });
}

// ═════ 2 父の 手の 中で 小さい 旗 ═════
// 棒を にぎる 大きな 右手（指が 4本、手前を まわる）
function fist(K, part) {
  if (part === 'back') { K.tube([[52, 74], [33, 47], [22, 28]], [17, 14.6, 12.4], DAD); const c = K.tube([[74, 98], [54, 74], [45, 62]], [23, 21, 19.6], NAVY); K.crease([[60, 66], [58, 78], [62, 90]], 1.8, -0.3, [c]); K.tube([[30, 72], [44, 61], [58, 48]], [4.4, 4.8, 4.4], NAVY, { cast: true, bias: 0.14 }); K.poly([[-9, -14], [6, -19], [20, -15], [29, -2], [31, 15], [26, 30], [12, 34], [-1, 27], [-8, 12]], DAD, { sph: [8, 2, 26, 30], cast: false }, 5); return; }
  const P = [[[21, -13], [6, -17.4], [-7.4, -13.6], [-10, -9.6]], [[25, -2.4], [8, -6.8], [-8.4, -3.6], [-11.4, 0.8]], [[25.6, 9], [9, 4.8], [-7.4, 7.4], [-10.4, 11.4]], [[23, 19.4], [9.6, 15.8], [-3.8, 17.4], [-7, 20.6]]], R = [6.5, 6.8, 6.4, 5.5];
  for (let i = 3; i >= 0; i--) { const a = K.tube(P[i].slice(0, 3), [R[i], R[i] * 1.02, R[i] * 0.94], DAD, { cast: true }), b = K.tube(P[i].slice(1), [R[i] * 0.98, R[i] * 0.96, R[i] * 0.78], DAD, { cast: false, ol: 'none', bias: 0.02 }); joint(K, ...P[i][1], 0.2, R[i] * 0.9, 1, [a, b]); K.crease([[P[i][0][0] - 3, P[i][0][1] - 4], [P[i][0][0] - 1, P[i][0][1]], [P[i][0][0] - 3, P[i][0][1] + 4]], 1, 0.16, [a]); K.glow(P[i][1][0], P[i][1][1] - R[i] * 0.4, 3.4, 1.8, '#ffe0b8', 0.26); }
  // 親指: 棒に そって 上へ
  const t = K.tube([[22, 24], [13, 11], [6, -3]], [8.6, 7.8, 7], DAD, { cast: true }), u = K.tube([[7, -1], [2.6, -11], [0.4, -19.4]], [7, 6.4, 5.3], DAD, { cast: true, ol: 'soft' }); joint(K, 7, -2, 1.12, 6.4, 1, [t, u]); nail(K, 1.4, -16.4, 1.36, 9, 7.2, DNAIL, 1); K.crease([[16, 20], [20, 14], [26, 11]], 0.9, -0.3, [t]); K.ink([[10.6, 6.4], [13.6, 9.6]], 3, '#8c4a34', 0); K.ink([[14.8, 12.4], [16.4, 14.6]], 2, '#8c4a34', 0); K.glow(3, -9, 2.4, 3.6, '#ffe0b8', 0.3);
}
function flagCut(W, H) {
  return scene(W, H, (f) => {
    const back = fine(f.w, f.h, (K) => { const T = K.sub(6, 8), b = T.poly([[f.x0 - 40, 20], [-46, -10], [-22, -34], [22, -34], [50, -8], [f.x1 + 40, 24], [f.x1 + 40, 140], [f.x0 - 40, 140]], NAVY, { bias: -0.2, sph: [-10, 40, 100, 90] }, 4); folds(T, [[[[-30, -20], [-26, 14], [-30, 60]]], [[[30, -18], [28, 14], [34, 60]]], [[[-60, 10], [-44, 30], [-48, 70]]]], [b]); T.tube([[0, -34], [0, 60]], 0.9, NAVY, { cast: false, bias: 0.24 }); for (const y of [-6, 26]) T.ball(4, y, 2.6, 2.6, PATCH, { cast: false }); });
    const hB = fine(210, 210, (K) => fist(K, 'back')), hF = fine(210, 210, (K) => fist(K, 'front')), pole = fine(20, 120, (K) => { K.tube([[0, 26], [0, -40]], [1.35, 1.2], WOOD, { cast: false }); for (const y of [-34, -22, 21]) K.crease([[-1.4, y], [1.4, y + 0.4]], 0.6, -0.3); K.ball(0, -41.6, 2, 2, BRASS, { cast: false }); });
    const FW = 30, cloth = fine(48, 40, (K) => { const c = K.poly([[-15, -10.4, 1], [0, -11], [15, -10, 1], [14.6, 0], [15.4, 10, 1], [0, 9.6], [-15, 10.4, 1]], FLAGC, { cast: false, n: [-0.1, -0.2] }, 3); weave(K, c, -15, -10, 15, 10, 0, 1.6); K.poly([[-4, -6], [5, -5.4], [4.6, 3.8], [-4.6, 3]], PATCH, { clip: c, cast: false }, 0); for (const [a, b] of [[[-3.4, -5.4], [4.4, -4.8]], [[4.4, -4.8], [4, 3.2]], [[4, 3.2], [-4, 2.4]], [[-4, 2.4], [-3.4, -5.4]]]) backStitch(K, [a, b], 5, { t: 3, c: '#3a5a78' }); backStitch(K, [[-14, 8], [0, 7.6], [14, 8]], 15, { t: 3, c: '#dfe8ea' }); backStitch(K, [[-14, -8.6], [0, -9.2], [14, -8.2]], 15, { t: 3, c: '#dfe8ea' }); });
    return {
      paint(g) { box(g, f, lin(g, 0, f.y0, 0, f.y1, [0, '#7890ac'], [0.4, '#c8c4bc'], [0.52, '#7c98ac'], [1, '#34506e'])); const sb = makeCanvas(Math.ceil(back.width / 14), Math.ceil(back.height / 14)), sg = sb.getContext('2d'); sg.imageSmoothingEnabled = true; sg.imageSmoothingQuality = 'high'; sg.drawImage(back, 0, 0, sb.width, sb.height); g.save(); g.globalAlpha = 0.9; g.imageSmoothingEnabled = true; g.drawImage(sb, -back.width / 8, -back.height / 8, back.width / 4, back.height / 4); g.restore(); box(g, f, 'rgba(92,116,150,0.42)'); glow(g, -36, -34, 90, '255,226,190', 0.5); },
      tick(g, s) {
        const X = -1, Y = 12, a = -0.07 + 0.05 * sin(s * 1.5) * sm(0.6, 2, s), w = 0.7 + 0.5 * sin(s * 0.7); g.save(); g.translate(X, Y); g.rotate(a * 0.4); full(g, hB); g.rotate(a); full(g, pole);
        // 布: たての すじに 切って、波を 送る（棒の がわは 動かない）。左へ なびく
        const n = 60, cw = cloth.width, L = cw / n; for (let i = 0; i < n; i++) { const u = cl((i / n * 48 - 9) / FW), q = u * 5.2 - s * 4.4, dy = sin(q) * 2.6 * u * w + u * u * 3, sh = cos(q) * u * w, x = 7 - (i + 1) * 0.8; g.drawImage(cloth, i * L, 0, L + 0.5, cloth.height, x, -31 - cloth.height / 8 + dy, 0.92, cloth.height / 4); if (u > 0 && u < 1) { g.fillStyle = sh > 0 ? `rgba(230,244,255,${sh * 0.2})` : `rgba(16,32,60,${-sh * 0.3})`; g.fillRect(x, -41.4 + dy, 0.8, 20.6); } }
        g.rotate(-a); full(g, hF); g.restore();
        g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, -50, -40, 50, 50, [0, '#fff0de'], [0.5, '#c4c2d0'], [1, '#6e7ca4'])); g.globalCompositeOperation = 'screen'; glow(g, -44, -40, 70, '255,220,170', 0.22 + 0.03 * sin(s * 0.8)); g.restore(); vig(g, f, '20,28,54', 0.62);
      },
    };
  });
}

// ═════ 3 青い 凧「ついた」 ═════
// 字は 上から 下へ。だんだん 大きく、右へ よって、さいごの「た」が 布から はみ出す。[点の れつ, はじまる 秒, おわる 秒]
const INKS = [[[[-13, -30], [-5, -34], [5, -34.4], [9.4, -30], [7.4, -23.6], [0, -20]], 0.5, 1.2], [[[-10, -11], [-11, -4], [-8.6, 3.4], [-4.6, 0.6]], 1.4, 1.75], [[[8, -9.4], [11.4, -4.6], [12, 0.6]], 1.9, 2.15], [[[-7, 15.6], [2, 14.8], [11.6, 13]], 2.4, 2.65], [[[4, 8.6], [1.6, 17], [-3.4, 26.6], [-9.4, 35.6]], 2.75, 3.1], [[[10.4, 21.6], [18, 20], [26.4, 20.6]], 3.25, 3.45], [[[9, 28.6], [9.6, 34.4], [17.6, 36.8], [29.4, 34.8]], 3.55, 3.95]];
const along = (P, u) => { const C = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 10; k++) { const t = k / 10, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)], q = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); C.push([q(0), q(1)]); } C.push(P[P.length - 1]); const n = u * (C.length - 1), i = min(C.length - 2, Math.floor(n)); return [C, n, [mix(C[i][0], C[i + 1][0], n - i), mix(C[i][1], C[i + 1][1], n - i)]]; };
function strokeInk(g, P, u, seed) { const [C, n] = along(P, u), l = C.length - 1; g.fillStyle = '#1c2030'; for (let i = 0; i <= n; i += 0.25) { const k = Math.floor(i), a = C[k], b = C[min(l, k + 1)], v = i / l; g.beginPath(); g.arc(mix(a[0], b[0], i - k), mix(a[1], b[1], i - k), 2.35 * (1.12 - 0.34 * v + 0.12 * sin(v * 9 + seed)), 0, TAU); g.fill(); } g.fillStyle = 'rgba(96,144,180,0.5)'; for (let i = 0; i <= n; i += 1.4) if (i / l > 0.55 && rnd(i, seed) < 0.5) { const a = C[Math.floor(i)]; g.fillRect(a[0] - 1 + rnd(i, seed + 1) * 2, a[1] - 1 + rnd(i, seed + 2) * 2, 0.9, 0.35); } }
// 子どもの 手: 筆を 上から にぎる（穂先が 原点）
function brushHand(K) {
  K.tube([[27, -47], [12, -21], [3.4, -6]], [1.6, 1.5, 1.35], BAMB, { cast: true }); K.poly([[1.9, -6.6], [5, -5], [2.6, -1], [0, 0, 1], [0, -3]], INKB, { cast: false }, 3); K.tube([[2, -6.4], [5, -4.8]], 0.7, REDB, { cast: false, ol: 'soft' });
  K.tube([[62, 26], [42, 6], [31, -5]], [10, 8.4, 7.2], YOUNG); const s = K.tube([[84, 50], [58, 23], [50, 15]], [14, 13, 12], NAVY); K.crease([[60, 18], [62, 28], [70, 34]], 1.4, -0.3, [s]); K.tube([[43, 25], [50.6, 15], [57, 5]], [2.6, 2.9, 2.6], NAVY, { cast: true, bias: 0.12 });
  const p = K.poly([[15, -17], [23, -22], [33, -17], [37, -6], [33, 3], [22, 4], [14, -3]], YOUNG, { sph: [21, -12, 18, 18], cast: false }, 5); for (const [P, r] of [[[[28, 1], [19, 3.4], [11.4, 0.4]], 3.9], [[[25, -3], [15.4, -2.6], [8.4, -5.4]], 4.1], [[[25, -13], [15, -14.4], [7.6, -9.6]], 4.2]]) { const a = K.tube(P, [r, r * 0.96, r * 0.8], YOUNG, { cast: true }); joint(K, P[1][0], P[1][1], 0.1, r * 0.9, 0, [a]); } nail(K, 8.6, -10, -0.6, 5, 4, YNAIL, 0);
  const t = K.tube([[25, -20], [17.6, -21], [10.8, -15]], [4.8, 4.4, 3.7], YOUNG, { cast: true }); nail(K, 12, -16.2, -0.8, 5, 4, YNAIL, 0); K.crease([[28, -12], [29.4, -7], [27, -2]], 0.8, -0.2, [p, t]); K.dot(18.4, -20.8, 0.9, 0.7, '#22242e'); K.dot(23, 2.8, 1, 0.7, '#22242e');
}
// 父の 手: 布の かどを 指先で 押さえる（指先の まん中が 原点。左上から）
function pressHand(K) {
  K.tube([[-58, -46], [-34, -26], [-24, -17]], [16, 13.6, 12], DAD); const s = K.tube([[-84, -68], [-56, -44], [-47, -36]], [22, 20, 18.6], NAVY); K.crease([[-60, -40], [-66, -50], [-64, -58]], 1.6, -0.3, [s]); K.tube([[-56, -22], [-46.6, -35], [-36, -48]], [4.2, 4.6, 4.2], NAVY, { cast: true, bias: 0.12 }); const p = K.poly([[-32, -16], [-24, -27], [-12, -26], [-5, -17], [-8, -6], [-19, -3], [-29, -6]], DAD, { sph: [-22, -20, 22, 20], cast: false }, 5);
  for (const [P, r] of [[[[-8, -20], [2, -16], [9.6, -7.4]], 5], [[[-9, -14], [0, -8.4], [5.6, 0.6]], 5.3], [[[-13, -9], [-6, -2], [-2, 6]], 5]]) { const a = K.tube(P, [r, r * 0.98, r * 0.78], DAD, { cast: true }), d = Math.atan2(P[1][1] - P[2][1], P[1][0] - P[2][0]); joint(K, P[1][0], P[1][1], d, r * 0.92, 1, [a]); nail(K, P[2][0] - cos(d) * 0.4, P[2][1] - sin(d) * 0.4, d, r * 1.45, r * 1.15, DNAIL, 1); }
  const t = K.tube([[-22, -7], [-17, 3], [-11, 10]], [6.4, 6, 4.8], DAD, { cast: true }); joint(K, -17, 2.4, -2.2, 5.4, 1, [t, p]);
}
function kiteCut(W, H, done) {
  return scene(W, H, (f) => {
    const Q = [[-26, -43], [25, -45], [23.6, 41], [-23, 43]], st = fine(f.w, f.h, (K) => {
      const N = Math.ceil(f.w / 17) + 1; for (let i = 0; i < N; i++) { const x = -(N / 2) * 17 + i * 17 + 3, a = K.poly([[x, f.y0 - 6], [x + 16.4, f.y0 - 6], [x + 16.4, f.y1 + 6], [x, f.y1 + 6]], WOOD, { n: [-0.08, -0.12], bias: -0.24 + (rnd(i, 1) - 0.5) * 0.2, cast: false }, 0); for (let q = 0; q < 9; q++) { const X = x + 1.4 + rnd(i, q + 5) * 13, y = mix(f.y0, f.y1, rnd(i, q + 20)), l = 14 + rnd(i, q + 40) * 30; K.crease([[X, y - l / 2], [X + (rnd(i, q + 60) - 0.5) * 2, y], [X, y + l / 2]], 0.6, q % 3 ? -0.2 : 0.12, [a]); } if (rnd(i, 3) < 0.6) K.ball(x + 8, mix(f.y0, f.y1, rnd(i, 4)), 1.8, 2.8, WOOD, { bias: -0.34, cast: false, ol: 'soft' }); }
      if (done) for (const [a, b, c] of [[[-6, 43], [-22, 47], [-20, 62]], [[8, 42], [18, 50], [12, 64]]]) K.tube([a, b, c], 1.2, FLAGC, { cast: true });
      const c = K.poly([[...Q[0], 1], [-2, -43.4], [...Q[1], 1], [25.4, -2], [...Q[2], 1], [1, 41], [...Q[3], 1], [-25.6, 0]], FLAGC, { cast: true, n: [-0.1, -0.2] }, 3); weave(K, c, -25, -43, 25, 42, 0, 2.2);
      for (const l of [[Q[0], [0, -1], Q[2]], [Q[1], [0, -1], Q[3]]]) { K.crease(l, 2.6, 0.12, [c]); K.crease(l.map(([x, y]) => [x + 1.4, y + 1]), 1, -0.22, [c]); } // うらの 骨が すける
      folds(K, [[[[-20, -14], [-10, -10], [-4, -14]], 0.8], [[[12, 4], [17, 8], [23, 6]], 0.8], [[[-22, 24], [-14, 20], [-8, 24]], 0.7]], [c]); for (const [l, n] of [[[[-24, -41], [0, -41.4], [23, -43]], 26], [[[-21.4, 40.4], [1, 38.8], [21.6, 38.8]], 24], [[[-24, -40], [-23.6, 0], [-21.4, 40]], 40], [[[23, -42], [23.4, -2], [21.6, 38]], 40]]) backStitch(K, l, n, { t: 3, c: '#dfe8ea' });
      for (const [x, y] of Q) { const T = K.sub(x * 0.9, y * 0.94, 0.785); T.tube([[-2.4, 0], [2.4, 0]], 0.7, ROPE, { cast: false }); T.tube([[0, -2.4], [0, 2.4]], 0.7, ROPE, { cast: false }); }
    });
    const bh = done ? null : fine(210, 210, brushHand), ph = done ? null : fine(210, 210, pressHand), pot = done ? null : fine(40, 40, (K) => { K.ball(0, 0, 11, 9.4, POTC); K.ball(0, -1, 8.2, 6.6, INKB, { cast: false, sph: [-3, -4, 12, 10] }); });
    const words = (g, s) => INKS.forEach(([P, a, b], i) => { const u = done ? 1 : cl((s - a) / (b - a)); if (u > 0) strokeInk(g, P, u, i * 7 + 1); });
    const tip = (s) => { for (let i = 0; i < INKS.length; i++) { const [P, a, b] = INKS[i], e = i ? INKS[i - 1][2] : 0; if (s < a) { const q = i ? INKS[i - 1][0].at(-1) : [34, -14], u = sm(e, a, s); return [mix(q[0], P[0][0], u), mix(q[1], P[0][1], u) - sin(u * PI) * 3, sin(u * PI) + (i ? 0 : 1 - u)]; } if (s <= b) { const r = along(P, cl((s - a) / (b - a)))[2]; return [r[0], r[1], 0]; } } const p = INKS.at(-1)[0].at(-1), u = sm(4.1, 5.4, s); return [p[0] + u * 26, p[1] + u * 14, u]; };
    return {
      paint(g) { full(g, st); if (pot) put(g, pot, -39, 34); },
      tick(g, s) {
        g.save(); if (done) { g.beginPath(); [[-26, -43], [-2, -43.4], [25, -45], [25.4, -2], [23.6, 41], [1, 41], [-23, 43], [-25.6, 0]].forEach((p) => g.lineTo(...p)); g.clip(); } words(g, s); g.restore(); if (!done) { const [x, y, up] = tip(s); g.save(); g.globalCompositeOperation = 'multiply'; glow(g, -30, -30, 26, '40,40,70', 0.5, 20); glow(g, x + 22 + up * 4, y + up * 6, 26, '40,40,70', 0.5 - up * 0.2, 16); g.restore(); put(g, ph, -21, -40); put(g, bh, x + up * 1.4, y - up * 4, sin(s * 9) * 0.012 * (1 - up)); }
        // 光が ゆっくり わたる
        const u = (s * 0.16) % 1.4; g.save(); g.globalCompositeOperation = 'soft-light'; glow(g, 20 + sin(s * 0.5) * 6, -44, 96, '255,240,206', 0.75); glow(g, -40, 50, 70, '20,26,60', 0.6); g.globalCompositeOperation = 'screen'; glow(g, mix(-50, 50, u), mix(-30, 30, u), 26, '190,220,236', 0.09 * sin(min(1, u) * PI)); g.restore(); if (done) tone(g, f, 'rgba(196,186,206,1)', 'multiply'); vig(g, f, '24,18,34', 0.5);
      },
    };
  });
}

// ═════ 4 四十本の おなじ びんの たな ═════  4だん × 10本。さいごの 6本（いちばん 下の 右はし）だけ、底に ぬれた 砂
function oneBottle(K, sand) {
  const b = K.poly([[-3.5, 0], [3.5, 0], [3.9, -1.2], [3.8, -9.4], [3, -11.6], [1.5, -13], [1.4, -15.4], [-1.4, -15.4], [-1.5, -13], [-3, -11.6], [-3.8, -9.4], [-3.9, -1.2]], GLASS, { cast: true, sph: [-1.6, -8, 6.4, 11] }, 3);
  K.poly([[-1.9, -1.2], [0.4, -1.6], [1.9, -9.6], [-0.3, -9.8]], PAPER, { clip: b, cast: false, ol: 'soft', bias: -0.16 }, 0); K.crease([[-0.8, -1.8], [0.8, -9.4]], 0.4, -0.3); for (const y of [-3.4, -5, -6.6]) K.glow(0.2 - (y + 5) * 0.14, y, 0.9, 0.24, '#5c6c78', 0.4); // にじんだ 字
  if (sand) { K.poly([[-3.7, 0.4], [3.7, 0.4], [3.85, -3.6], [1.6, -4.5], [-1, -3.8], [-3.9, -4.9]], SAND, { clip: b, cast: false, ol: 'soft' }, 3); K.poly([[-3.7, 0.4], [3.7, 0.4], [3.8, -1.7], [0.4, -2.3], [-3.9, -2]], SAND, { clip: b, cast: false, ol: 'none', bias: -0.55 }, 3); K.ink([[-2.8, -4], [-1.4, -3.4]], 2, '#fffaea', 0); for (const [x, y] of [[2.6, -5.4], [2.9, -7.2], [-2.8, -6], [1.4, -6.2]]) K.dot(x, y, 0.26, 0.4, '#e4f4ee'); }
  K.ink([[-2.9, -9.6], [-3, -5], [-2.8, -2]], 3, '#e8fbf2', 4); K.ink([[2.9, -8.6], [3, -5.6]], 2, '#8cc0b2', 0); K.tube([[-1.7, -13.4], [1.7, -13.4]], 0.5, GLASS, { cast: false, bias: 0.2 });
  // けずった 栓: 角を 一つずつ 落として ある
  const c = K.poly([[-1.5, -15], [1.5, -15], [1.9, -18], [1.3, -19], [-1.3, -19], [-1.9, -18]], CORK, { cast: false, n: 'row' }, 0); K.poly([[-0.7, -15], [0.6, -15], [0.8, -18.2], [-0.8, -18.2]], CORK, { clip: c, cast: false, ol: 'none', bias: 0.16 }, 0); K.poly([[-1.9, -18], [1.9, -18], [1.3, -19], [-1.3, -19]], CORK, { cast: false, ol: 'soft', bias: 0.26 }, 0);
}
function shelf(W, H) {
  return scene(W, H, (f) => {
    const RY = [-22.6, 0.2, 23, 45.8], st = fine(f.w, f.h, (K) => {
      K.poly([[f.x0 - 6, f.y0 - 6], [f.x1 + 6, f.y0 - 6], [f.x1 + 6, f.y1 + 6], [f.x0 - 6, f.y1 + 6]], SHELFW, { bias: -0.6, n: [0, -0.1] }, 0); for (let i = 0; i * 14 < f.w + 20; i++) { const x = f.x0 + i * 14; K.crease([[x, f.y0], [x + 0.4, 0], [x, f.y1]], 1, -0.4); for (let q = 0; q < 4; q++) { const X0 = x + 2 + rnd(i, q) * 10, y = mix(f.y0, f.y1, rnd(i, q + 9)); K.crease([[X0, y - 12], [X0 + 0.7, y], [X0, y + 12]], 0.5, -0.2); } }
      const ys = [...RY]; for (let y = RY[0] - 22.8; y > f.y0 - 10; y -= 22.8) ys.push(y); for (let y = RY[3] + 22.8; y < f.y1 + 10; y += 22.8) ys.push(y);
      for (const y of ys) { const a = K.poly([[f.x0 - 6, y - 0.6], [f.x1 + 6, y - 0.6], [f.x1 + 6, y + 0.9], [f.x0 - 6, y + 0.9]], SHELFW, { cast: true, bias: 0.24, n: [0, -0.4] }, 0), b = K.poly([[f.x0 - 6, y + 0.8], [f.x1 + 6, y + 0.8], [f.x1 + 6, y + 2.8], [f.x0 - 6, y + 2.8]], SHELFW, { cast: true, bias: -0.06, n: [0, 0.1] }, 0); for (let i = 0; i < 14; i++) { const x = mix(f.x0, f.x1, rnd(i, y)); K.crease([[x, y + 1.6 + rnd(i, y + 1)], [x + 6, y + 1.8 + rnd(i, y + 2)], [x + 12, y + 1.6]], 0.4, i % 3 ? -0.24 : 0.14, [a, b]); } }
      for (const d of [-1, 1]) { const x = d * 48.6; K.poly([[x - 1.7, f.y0 - 6], [x + 1.7, f.y0 - 6], [x + 1.7, f.y1 + 6], [x - 1.7, f.y1 + 6]], SHELFW, { cast: true, bias: 0.06, n: 'row' }, 0); }
    }), bt = [0, 1].map((q) => fine(12, 26, (K) => oneBottle(K.sub(0, 11), q)));
    const each = (fn) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) fn(-40.5 + i * 9, RY[r], r * 10 + i); };
    return {
      paint(g) { full(g, st); each((x, y, n) => { g.save(); g.globalCompositeOperation = 'multiply'; glow(g, x + 1.6, y - 6, 8, '10,10,24', 0.5, 11); g.restore(); const c = bt[n >= 34 ? 1 : 0]; g.drawImage(c, x - c.width / 8, y - 11.4 - c.height / 8, c.width / 4, c.height / 4); }); },
      tick(g, s) {
        const u = mix(-58, 34, sm(0, 4.6, s)), band = (y) => u - y * 0.5; tone(g, f, 'rgba(98,112,158,1)', 'multiply'); // 月の 光が ゆっくり 横へ
        g.save(); g.globalCompositeOperation = 'soft-light'; pg(g, [[band(f.y0) - 14, f.y0], [band(f.y0) + 30, f.y0], [band(f.y1) + 38, f.y1], [band(f.y1) - 20, f.y1]], 'rgba(214,234,255,0.7)'); g.globalCompositeOperation = 'screen'; for (const [a, b, q] of [[-14, 34, 0.1], [-6, 24, 0.09], [2, 15, 0.08]]) pg(g, [[band(f.y0) + a, f.y0], [band(f.y0) + b, f.y0], [band(f.y1) + b, f.y1], [band(f.y1) + a, f.y1]], `rgba(150,190,236,${q})`);
        each((x, y, n) => { if (n >= 34) { g.globalCompositeOperation = 'soft-light'; glow(g, x, y - 2.8, 4.4, '255,214,140', 1, 2.6); g.globalCompositeOperation = 'screen'; glow(g, x, y - 3, 4, '200,160,100', 0.3, 2); } const k = 1 - abs(x - band(y - 8) - 8) / 22; if (k > 0) { glow(g, x - 2.8, y - 7.6, 2, '214,246,255', 0.5 * k, 5.4); glow(g, x + 1, y - 17.4, 2, '255,232,190', 0.26 * k); } }); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(220,234,250,${0.16 + 0.16 * sin(s + i)})`; g.fillRect(band(0) + (rnd(i, 90) - 0.4) * 40 + sin(s * 0.3 + i) * 3, mix(f.y0, f.y1, (rnd(i, 91) + s * 0.008) % 1), 0.4, 0.4); } g.restore(); vig(g, f, '8,10,28', 0.66);
      },
    };
  });
}

// ═════ 5 灯を 持った セトの 礼 ═════
function reiCut(W, H) {
  return scene(W, H, (f) => {
    const G = 41, N = 9, k = 1.72, E = (t) => mix(-1.5, 1.35, t), seto = Array.from({ length: N }, (_, i) => fine(130, 130, (K) => drawC18b(K.sub(13, G + 1, 0, k), 'seto', '', 'left', 0, {}, { hi: 1, e: E(i / (N - 1)) })));
    const row = ['homori_a', 'homori_b', 'homori_b', 'homori_a'].map((w) => fine(60, 70, (K) => drawC18b(K.sub(0, 28, 0, 0.86), w, 'hi', 'left', 0, {}))), RX = f.wide ? [46, 64, 82, 100] : [32, 47, -47, 62];
    return {
      paint(g) { box(g, f, lin(g, 0, f.y0, 0, f.y1, [0, '#0e1430'], [0.5, '#222c50'], [0.74, '#343e62'], [0.78, '#262c44'], [1, '#12162a'])); for (let i = 0; i < 60; i++) glow(g, mix(f.x0, f.x1, rnd(i, 2)), mix(G - 14, f.y1, rnd(i, 1)), 5 + rnd(i, 3) * 12, i % 2 ? '84,92,122' : '10,12,28', 0.3, 0.8 + rnd(i, 4)); },
      tick(g, s) {
        const t = sm(0.2, 1.7, s);
        for (let j = 0; j < 4; j++) { const x = RX[j]; g.save(); g.globalAlpha = 0.8; put(g, tint(row[j], 'rgb(170,174,206)'), x, G - 37); g.restore(); }
        g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 12; i++) { const x = ((rnd(i, 80) * f.w + s * (1 + rnd(i, 81) * 1.6)) % (f.w + 80)) + f.x0 - 40; glow(g, x, G - 16 + rnd(i, 82) * 18, 30 + rnd(i, 83) * 26, '120,134,176', 0.15, 5 + rnd(i, 84) * 5); }
        const lx = 13 + (-9.6 - E(t) * 2) * k, ly = G + 1 + (-17.6 + 9) * k; glow(g, lx, G + 1, 46, '255,234,184', 0.34, 8); g.globalCompositeOperation = 'multiply'; glow(g, 16, G + 1.6, 24, '6,8,24', 0.8, 3.2); g.restore(); put(g, seto[Math.round(t * (N - 1))], 0, 0.06 * sin(s * 1.2));
        // 灯の がわは あたたかく、せなかは 夜の 色
        g.save(); g.globalCompositeOperation = 'multiply'; const m = g.createRadialGradient(lx, ly, 6, lx, ly, 74); m.addColorStop(0, '#fff6dc'); m.addColorStop(0.3, '#e6d2b4'); m.addColorStop(0.62, '#7e80a4'); m.addColorStop(1, '#454c78'); box(g, f, m); g.globalCompositeOperation = 'screen'; for (let j = 0; j < 4; j++) { const x = RX[j] - 8.6 * 0.86; glow(g, x, G - 18, 17, '255,236,184', 0.4 + 0.03 * sin(s * 3 + j)); glow(g, x, G - 18, 4.4, '255,250,226', 0.75); glow(g, x, G - 8, 16, '255,232,180', 0.2, 3); } glow(g, lx, ly, 34, '255,236,180', 0.46 + 0.03 * sin(s * 4.1)); glow(g, lx, ly, 9, '255,250,226', 0.6); g.restore(); vig(g, f, '6,8,24', 0.7);
      },
    };
  });
}
const CUTS = { b_pier: pier, b_flag: flagCut, b_kite: (w, h) => kiteCut(w, h, 0), b_kited: (w, h) => kiteCut(w, h, 1), b_forty: shelf, b_seto: reiCut, b_book: book };
export const CUTS18B = Object.keys(CUTS);
export const paintCut18b = (id, W, H) => CUTS[id]?.(W, H) || null;
export { oneBottle, SHELFW, GLASS, CORK, PAPER }; // 第4幕の 大写しで つかう
