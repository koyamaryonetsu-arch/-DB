// 第6部 第2章 第2幕「音の島と夕けむりの島」の 品の 形（札の 絵・手に 持つ 絵。品の 表は hero-fine-marks.js の「o=otokemuri」）
//   音の 島: 白い 塩の 結晶（かどの ある 面・先だけ 金色）／夕けむりの 島: 台所の 道具（黒い 鉄・使いこんだ 木・ほうろう・すす）。道具ばこ（K）は gear-icon-acc.js
import { curve } from './hero-fine-canvas.js';
import { metalOf } from './hero-fine-regal-kit.js';
import { matte, gloss } from './hero-fine-arms.js';
import { FORMS as F, flat, rot } from './gear-icon-acc.js';

Object.assign(F, {
  otokemuri(K, S) {
    const f = S.form, o = { ol: 'none', cast: false }, ed = flat('#ffffff'), wood = matte('#a87c50'), dkw = matte('#5e4434'), cloth = matte('#e8e4dc'), iron = metalOf('#5c5a64'), steel = metalOf('#aab4c0'), salt = matte('#e6e6f2'), sh = flat('#b8b8d2'), hi = flat('#ffffff'), gold = gloss('#f0c050'), brass = metalOf('bronze'), hot = gloss('#f08a3c'), leather = matte('#8c4e34'), stone = matte('#8c8a94');
    const grip = (w = 1.4, m = dkw, c = cloth) => { K.L([[-10.4, 10.4], [-4.8, 4.8]], w, m); for (const u of [-9.0, -7.6, -6.2]) K.L(rot([[-1.7, 0], [1.7, 0]], 45, u, -u), 0.5, c); };
    // 六角の 結晶 1本: 根もと x,y・長さ l・はば w・向き a（0 が 上）。面が 三つ、先は 金色
    const cry = (x, y, l, w, a, g = 1) => { const q = (p) => rot(p, a, x, y), id = K.P(q([[-w, 0], [-w, -l * 0.72], [-w * 0.3, -l], [w * 0.4, -l * 0.94], [w, -l * 0.66], [w, 0]]), salt, { n: 'bevel', bw: 0.3 }); K.P(q([[-w * 1.2, 0.4], [-w * 1.2, -l * 0.8], [-w * 0.3, -l], [-w * 0.3, 0.4]]), hi, { clip: id, ...o }); K.P(q([[w * 0.42, 0.4], [w * 0.42, -l], [w * 1.3, -l], [w * 1.3, 0.4]]), sh, { clip: id, ...o }); if (g) K.P(q([[-w * 1.3, -l * 0.74], [w * 0.1, -l * 0.66], [w * 1.3, -l * 0.7], [w * 1.3, -l * 1.1], [-w * 1.3, -l * 1.1]]), gold, { clip: id, ...o }); return id; };
    if (f === 'shiokiri') { // 塩切りの剣: 真っ直ぐで 先の 四角い、のみの ような 刃。鏡の ように 光る
      const q = (l) => rot(l, 45, -1.6, 1.6), id = K.P(q([[-2.5, 2.4], [-2.5, -14.6], [2.5, -17.6], [2.5, 2.4]]), steel, { n: 'bevel', bw: 0.7 });
      K.P(q([[-2.6, -4.0], [2.6, -9.6], [2.6, -6.0], [-2.6, -0.4]]), hi, { clip: id, ...o }); K.P(q([[-2.6, -8.6], [2.6, -14.2], [2.6, -13.0], [-2.6, -7.4]]), hi, { clip: id, ...o }); K.L(q([[-2.6, -14.2], [2.6, -17.2]]), 0.5, hi, { clip: id, ...o });
      K.P(q([[-4.2, 2.2], [4.2, 2.2], [4.2, 4.4], [-4.2, 4.4]]), iron, { n: 'bevel', bw: 0.5 }); grip(1.5); K.O(-11.0, 11.0, 1.5, 1.5, iron); for (const [u, v, l, a] of [[-2.0, 5.0, 3.4, -28], [1.4, 5.4, 4.2, 18]]) if (K.cv.icon) { const [x, y] = q([[u * 2.4, v]])[0]; cry(x, y, l, 1.0, 45 + a); } return;
    }
    if (f === 'hibashi') { // 火ばしのヤリ: 一本の 柄から 二本の 長い 鉄の はし。先が 赤く 熱い
      K.L([[-11.4, 11.4], [1.0, -1.0]], 1.2, wood); const q = (l) => rot(l, 45, 1.0, -1.0); for (const s of [-1, 1]) { const p = q(curve([[s * 0.7, 2.0], [s * 2.7, -1.6], [s * 2.5, -8.0], [s * 1.3, -14.8]], 7)), n = p.length; K.L(p, p.map((_, i) => 0.92 - i / n * 0.4), iron); K.L(p.slice(-9), p.slice(-9).map((_, i) => 0.7 - i * 0.03), hot, { ol: 'soft' }); K.L(p.slice(-4), 0.36, flat('#ffe4a0'), o); }
      K.P(q([[-1.7, 0.4], [1.7, 0.4], [1.5, 3.8], [-1.5, 3.8]]), iron, { n: 'bevel', bw: 0.5 }); K.R(...q([[0, -1.8]])[0], 1.2, 1.2, 0.5, brass); for (const u of [-6.6, -5.2, -3.8]) K.L(rot([[-1.5, 0], [1.5, 0]], 45, u, -u), 0.5, cloth); return;
    }
    if (f === 'maki') { // 薪割りのオノ: くさびの 形の 厚い 頭。柄の 手の 当たる 所だけ 色が ちがう。まきが 一本 ささる
      K.L([[-9.8, 10.8], [5.6, -4.6]], 1.55, wood); K.L([[-9.4, 10.4], [-5.2, 6.2]], 1.56, dkw, { ol: 'soft' }); const q = (l) => rot(l, 45, 3.2, -2.2), id = K.P(q([[3.8, -3.4], [3.8, 3.2], [-1.6, 3.6], [-9.6, 6.4], [-10.8, 0], [-9.6, -6.6], [-1.6, -3.8]]), metalOf('#4c4a56'), { n: 'bevel', bw: 0.8 });
      K.P(q([[-6.2, -6.6], [-11, -7], [-11.4, 0], [-11, 7], [-6.2, 6.2], [-7.6, 0]]), metalOf('#ccd6e0'), { clip: id, ol: 'soft' }); K.L(q(curve([[-9.4, -6.0], [-10.4, 0], [-9.4, 5.8]], 5)), 0.4, ed, { clip: id, ...o }); for (const v of [-1.6, 0.2, 1.9]) K.L(q([[-0.6, v], [-5.6, v * 1.3]]), 0.24, flat('#3c3a44'), { clip: id, ...o });
      if (K.cv.icon) { const l = K.P([[1.6, 6.0], [8.6, 3.0], [10.8, 8.8], [3.6, 11.8]], dkw, { n: 'sphere' }); for (const d of [0.3, 0.64]) K.L([[1.6 + d * 2, 6.0 + d * 5.8], [8.6 + d * 2, 3.0 + d * 5.8]], 0.3, flat('#3c2a24'), { clip: l, ...o }); K.O(9.7, 5.9, 2.0, 3.2, matte('#e8cc98'), { ol: 'soft' }); K.R(9.7, 5.9, 1.1, 1.9, 0.24, flat('#b08850'), 0, 360, o); K.O(9.7, 5.9, 0.3, 0.5, flat('#b08850'), o); K.L([[4.4, 4.4], [6.2, 6.4]], 0.5, flat('#e8cc98'), { clip: l, ...o }); } return;
    }
    if (f === 'fuigo') { // ふいごのおうぎ: 皮の ひだ 七つ。両はしは 木の 板、根もとは しんちゅうの 口
      const A = [-66, -47, -28, -9, 10, 29, 48, 66], at = (a, r) => [Math.sin(a * Math.PI / 180) * r, 8.4 - Math.cos(a * Math.PI / 180) * r]; for (let i = 0; i < 7; i++) { const a = A[i], b = A[i + 1], m = (a + b) / 2, id = K.P([at(a, 4.6), at(a, 16.4), at(m, 18.2), at(b, 16.4), at(b, 4.6)], leather, { n: 'flat', bias: i % 2 ? 0.16 : -0.02 }); K.P([at(m, 4), at(m, 19), at(b, 18), at(b, 4)], flat('#5c2e24'), { clip: id, ...o }); K.L([at(m, 5), at(m, 18.0)], 0.34, flat('#d89a70'), { clip: id, ...o }); }
      for (const r of [8.0, 14.4]) K.L(A.flatMap((a, i) => (i < 7 ? [at(a, r), at((a + A[i + 1]) / 2, r + 1.1)] : [at(a, r)])), 0.32, flat('#f0c890'), o); for (const a of [-68, 68]) { K.L([at(a, 3), at(a, 17.6)], 1.15, wood); K.O(...at(a, 16.6), 0.5, 0.5, brass, { ol: 'soft' }); }
      K.P([[-2.4, 5.4], [2.4, 5.4], [1.4, 9.0], [1.2, 12.4], [-1.2, 12.4], [-1.4, 9.0]], brass, { n: 'bevel', bw: 0.5 }); K.O(0, 7.0, 0.7, 0.7, iron); return;
    }
    if (f === 'nabebuta') { // なべぶたのブーメラン: 木の つまみの ついた、青い ほうろうの ふた。ふちが 一か所 はげて いる
      K.O(0, 0, 12.0, 11.0, metalOf('#4c5870'), { bulge: 0.3 }); const e = gloss('#5a88a8'), id = K.O(0, -0.3, 10.8, 9.8, e, { bulge: 0.9 }); K.R(0, -0.3, 8.0, 7.2, 0.4, flat('#a8d0e0'), 0, 360, { clip: id, ...o }); K.L(curve([[-8.0, -3.0], [-5.4, -7.0], [-1.0, -8.6]], 5), 0.9, ed, { clip: id, ...o }); K.P([[7.0, 5.4], [9.4, 3.4], [11.4, 5.0], [9.0, 8.8], [6.0, 8.0]], flat('#3c3a48'), { clip: id, ...o }); K.P([[-10.6, 2.0], [-9.4, 1.4], [-8.8, 3.4], [-10.2, 4.4]], flat('#3c3a48'), { clip: id, ...o });
      K.O(0.5, 0.5, 4.2, 3.6, flat('#2c4c64'), { clip: id, ...o }); K.O(0, -0.6, 3.6, 3.2, wood, { bulge: 1 }); K.O(0, -1.0, 1.5, 1.3, dkw, { ol: 'soft' }); K.O(-0.4, -1.4, 0.5, 0.4, flat('#e0c090'), o); if (K.cv.icon) for (const s of [-1, 1]) K.L(curve([[s * 11.6, -8.0], [s * 13.0, -4.6], [s * 13.2, -1.2]], 4), 0.4, flat('#ffffff'), o); return;
    }
    if (f === 'naruishi') { // 鳴り石のつえ: 又に なった 木。上の 石が、下の 石の 少し 上に、さわらずに ある
      K.L([[-10.8, 11.0], [2.4, -2.2]], 1.25, wood); for (const l of [[[2.0, -1.8], [-0.4, -6.4], [1.4, -11.0], [4.4, -13.2]], [[2.0, -1.8], [6.8, -0.4], [11.2, -2.6], [13.2, -5.4]]]) { const p = curve(l, 6), n = p.length; K.L(p, p.map((_, i) => 1.15 - i / n * 0.7), wood); } K.L(rot([[-1.8, 0], [1.8, 0]], 45, 1.0, -0.8), 0.7, cloth); for (const u of [-6.8, -5.4]) K.L(rot([[-1.6, 0], [1.6, 0]], 45, u, -u + 0.2), 0.5, cloth);
      const st = (x, y, rx, ry, a) => { const id = K.P(rot([[-rx, 0.2], [-rx * 0.8, -ry * 0.8], [0, -ry], [rx * 0.8, -ry * 0.7], [rx, 0.1], [rx * 0.7, ry * 0.8], [-rx * 0.6, ry * 0.9]], a, x, y), stone, { n: 'sphere' }); K.L(rot([[-rx, -ry * 0.1], [rx, -ry * 0.24]], a, x, y), 0.34, flat('#e4e2ea'), { clip: id, ...o }); }; st(4.6, -4.4, 3.2, 2.0, 45); st(8.0, -7.8, 2.6, 1.7, 45);
      if (K.cv.icon) for (const [r, a] of [[4.6, 0.9], [6.4, 0.7]]) K.R(6.4, -6.2, r + 1.4, r + 1.4, 0.3, flat('#f4d880'), -45 - 26 * a, -45 + 26 * a, o); return;
    }
    if (f === 'shiozume') { // 鳴り塩のツメ: 指の 先に 塩の 花（六まい）が 四つ。長い 結晶の つめ
      K.P(curve([[-9.6, 3.6], [-8.0, 10.0], [3.8, 10.4], [7.2, 4.6], [3.2, 0.4], [-6.4, 0.2]], 4, true), matte('#6a688c'), { n: 'sphere' }); K.L([[-9.2, 3.4], [6.8, 3.8]], 1.0, gold);
      for (const [i, x] of [-7.0, -3.2, 0.8, 4.8].entries()) { cry(x, 2.6, 13.0 - Math.abs(i - 1.4) * 1.3, 1.35, -5 + i * 6); } for (const [i, x] of [-7.0, -3.2, 0.8, 4.8].entries()) { const X = x + (i - 1) * 0.2, Y = 2.2; for (let k = 0; k < 6; k++) K.P(rot([[0, 0], [-0.62, -1.0], [0, -2.1], [0.62, -1.0]], k * 60, X, Y), k % 2 ? hi : salt, { n: 'flat', ol: 'soft', cast: false }); K.O(X, Y, 0.5, 0.5, gold, o); }
      for (const u of [-5.4, -1.0, 3.2]) K.L([[u, 5.8], [u - 0.6, 9.8]], 0.36, flat('#a8a6c8')); return;
    }
    if (f === 'mimi') { // 結晶の耳飾り: 小さな 結晶が 一つずつ、銀の かぎに 下がる
      for (const [x, y] of [[-5.0, -1.4], [5.4, 0.8]]) { K.R(x, y - 7.2, 2.1, 2.4, 0.5, metalOf('silver'), 150, 400); K.L([[x + 1.0, y - 5.4], [x, y - 3.6]], 0.45, metalOf('silver')); K.O(x, y - 3.2, 1.1, 0.9, metalOf('silver')); const id = K.P([[x, y + 9.6], [x - 2.9, y + 5.6], [x - 3.1, y - 0.4], [x - 1.2, y - 2.8], [x + 1.4, y - 2.8], [x + 3.1, y - 0.2], [x + 2.8, y + 5.8]], salt, { n: 'bevel', bw: 0.4 }); K.P([[x - 3.4, y - 4], [x - 1.0, y - 4], [x - 1.0, y + 10], [x - 3.4, y + 10]], hi, { clip: id, ...o }); K.P([[x + 1.2, y - 4], [x + 3.6, y - 4], [x + 3.6, y + 10], [x + 1.2, y + 10]], sh, { clip: id, ...o }); K.P([[x - 4, y + 5.4], [x - 1.0, y + 6.4], [x + 1.2, y + 6.2], [x + 4, y + 5.4], [x + 4, y + 11], [x - 4, y + 11]], gold, { clip: id, ...o }); } return;
    }
    // kessho 結晶のたて: 一まいの 大きな 塩の 結晶。へりは けずった 面、まん中は すけて 向こうが 曲がる
    const B = [[-7.0, -11.0], [5.6, -11.8], [10.2, -4.8], [9.4, 5.2], [2.6, 12.0], [-5.4, 10.4], [-10.0, 2.8], [-10.2, -5.0]], I = B.map(([x, y]) => [x * 0.66, y * 0.66]), id = K.P(B, salt, { n: 'bevel', bw: 0.4 }); B.forEach((p, i) => { const j = (i + 1) % 8, c = ['#ffffff', '#f6f4fc', '#d0d0e4', '#a8a8c8', '#9896bc', '#b8b6d2', '#dcdaea', '#f8f8fe'][i]; K.P([p, B[j], I[j], I[i]], flat(c), { clip: id, ...o }); });
    const g = K.P(I, gloss('#c8d4ec'), { n: 'flat', clip: id, ol: 'soft' }); K.P([[-7, 1.6], [-2, -4.6], [2.0, -8.4], [5.6, -8.4], [0.4, -1.4], [-5.4, 5.4]], hi, { clip: g, ...o }); K.L([[-1.8, 7.4], [6.4, -3.6]], 0.6, hi, { clip: g, ...o }); K.L(curve([[-6.4, 3.0], [-1.6, 4.0], [1.6, 1.4], [6.6, 2.2]], 6), 0.4, flat('#8c9cc0'), { clip: g, ...o });
    K.P([B[1], B[2], [8.0, -6.0], [4.4, -9.6]], gold, { clip: id, ...o }); K.P([B[0], [-3.0, -11.6], [-3.6, -9.8], [-6.4, -9.2]], gold, { clip: id, ...o }); K.L([I[1], B[1]], 0.3, hi, { clip: id, ...o });
  },
});
