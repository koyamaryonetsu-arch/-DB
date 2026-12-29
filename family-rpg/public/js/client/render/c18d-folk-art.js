// 第6部 第1章 第4幕の 新しい 人と、町の 人の 礼（c18d-people.js が まぜる）※ ネタバレ注意
//   c18d_tomatta 止まった 時計の 人（カモメ港）: （なし）うでの 時計を 見る・_nigiru 時計を にぎる・_fukaku ぼうしを 深く かぶって 笑う
//   c18d_dote 土手の 家の 人（ホシフル村）: （なし）立つ・_sentaku 洗濯物を 取りこむ・_kami 手形の 紙を 見る・_sumi 真っ黒な 手で 新しい 手形を 渡す
//   c18c_<町の 人 だれでも>: _rei 礼（いつもの くせ）・_fukai 長い 礼。すそは 真下へ たれる
import { HEADS18B, so, SK, HR, CANV } from './c18b-heads.js';
import { figure, V, LG, BOOTB, BOOT, TROU, ROPE } from './c18b-npc-art.js';
import { WHO18C, dye, W, P0, F0, head, garb } from './c18c-folk-art.js';
const { sin, cos } = Math, SOOT = so(['#17141a', '#221d22', '#2f282c', '#40373a', '#584c4c', '#7a6c68'], '#0e0b10'), PAP = so(['#a89c84', '#c4b89e', '#ddd2b8', '#efe6cf', '#faf4e4', '#ffffff'], '#5a4c3c'), GOLD = dye('#c8a050'), FACE = so(['#9c988c', '#c0bcb0', '#dedacc', '#f2efe4', '#fcfaf2', '#ffffff'], '#4a4038');
const WHO = {
  tomatta: [{ ...F0, hk: 0.94, st: 0.08, hr: 1.95, ar: [2.6, 2.3, 1.9], old: 1, skin: SK.ruddy, slv: dye('#5c8078'), cuff: W.cream, trou: W.fawn, boot: BOOTB, slow: 1 }, { skin: SK.ruddy, hc: HR.ash, hs: 'short', hat: 'straw', hm: dye('#66708c'), hb: W.cream, br: 0.75, bt: -0.35, age: 1, eh: 0.98, jw: 0.96, blush: 0.28 }, { m: dye('#5c8078'), len: 8.4, scarf: W.must, belt: BOOTB, btn: '#d8c088' }],
  dote: [{ ...F0, hk: 0.92, hr: 1.9, skin: SK.pale, slv: W.pea, roll: 1, trou: TROU, boot: BOOT }, { skin: SK.pale, hc: HR.dark, hs: 'part', br: 0.5, bt: -0.5, by: -0.5, eh: 1.1, jw: 0.92, cl: -0.3, hat: 'band', hm: W.must, blush: 0.34 }, { m: W.pea, len: 5, apron: W.cream, belt: ROPE }], // 灯の番の 人と 同じ 髪の 色・細い あご（だれも 言わない）
};
const C18 = Object.fromEntries(Object.entries(WHO).map(([k, [p, h, b]]) => { HEADS18B[`d_${k}`] = head(h); return [k, { ...p, body: garb(b), g: b }]; }));
const wdOf = (C) => C.ar[0] + 3.2, on = (who, fn) => (K0, dir, f, S = {}) => { const C = C18[who]; return fn(K0.sub(0, 0, 0, C.hk), C, V[dir], f ? 1 : 0, S, (P) => figure(P.K, P.C || C, `d_${who}`, P)); };

// ───── 止まった 時計の 人 ─────  うで時計: 皮の ひも・白い 文字ばん。針は 三時十分
const watch = (K, x, y, a = 0, k = 1) => { const T = K.sub(x, y, a, k); T.tube([[-0.2, -2.5], [0, 0], [-0.2, 2.5]], 0.95, BOOTB, { cast: false }); T.ball(0, 0, 2, 2, GOLD, { cast: true }); T.ball(0, 0, 1.4, 1.4, FACE, { cast: false, ol: 'none' }); T.ink([[0, 0], [1, 0.05]], 3, '#2a2026', 0); T.ink([[0, 0], [0.7, -0.8]], 3, '#2a2026', 0); };
const mite = on('tomatta', (K, C, v, f, S, go) => { // 時計を 見る（NPC の ふだん）
  const y = f ? 0.4 : 0, wd = wdOf(C), s = { ...S, w: f ? 0.6 : -0.6, down: 1, look: [0.2, 0.7] };
  if (v === 's') return go({ K, v, S: s, hip: [0, -20 + y], hd: [-0.4, 0.6, -0.1], arms: [[[-1.2, -25.4 + y], [-8, -27.4 + y]], [[3, -26.4], [2.2, -20.4]]], legs: LG.s, top: (Q) => watch(Q, -6, -27 + y, 0.2, 0.84) });
  if (v === 'b') return go({ K, v, S: s, hip: [0, -20 + y], hd: [0.4, 0.8, 0.03], arms: [[[-wd - 2.4, -26.4 + y], [-wd - 2.1, -20 + y]], [[wd + 2.8, -26 + y], [wd - 1, -27 + y]]], legs: LG.f });
  return go({ K, v, S: { ...s, turn: 0.5 }, hip: [0, -20 + y], hd: [0.7, 0.8, 0.06], arms: [[[-wd - 2.4, -26.4 + y], [-wd - 2.1, -20 + y]], [[wd + 3, -25 + y], [1, -26.4 + y]]], legs: LG.f, top: (Q) => watch(Q, 3.7, -26.1 + y, -0.1) });
});
const nigiru = on('tomatta', (K, C, v, f, S, go) => { // もう 片方の 手で、時計を にぎる
  const y = f ? 0.3 : 0, wd = wdOf(C), s = { ...S, w: 0, down: 1, mood: S.mood || 'tojiru' };
  if (v === 's') return go({ K, v, S: s, hip: [0, -20 + y], lean: -0.14, hd: [-0.6, 1, -0.16], arms: [[[-1, -24.8 + y], [-6.4, -27 + y], { grip: 1 }], [[-3, -25.4], [-9.4, -26.4 + y]]], legs: LG.s });
  if (v === 'b') return go({ K, v, S: s, hip: [0, -20 + y], hd: [0, 2, 0], arms: [[[-wd - 2, -26], [-wd + 1.4, -26.6]], [[wd + 2, -26], [wd - 1.4, -27]]], legs: LG.f });
  return go({ K, v, S: s, hip: [0, -20 + y], hd: [0, 1.6, 0], arms: [[[-wd - 2.4, -25.6 + y], [1.6, -26 + y], { grip: 1 }], [[wd + 2.6, -25 + y], [-1.8, -25.2 + y]]], legs: LG.f });
});
const fukaku = on('tomatta', (K, C, v, f, S, go) => { // ぼうしを 深く。笑った まま
  const y = f ? 0.3 : 0, wd = wdOf(C), s = { ...S, w: 0, low: 2.7, mood: S.mood || 'warau' };
  if (v === 's') return go({ K, v, S: s, hip: [0, -20 + y], hd: [-0.4, 0.8, -0.08], arms: [[[-7.4, -28.4], [-10.6, -40.6 + y], { grip: 1 }], [[2.6, -26.4], [1.4, -20.4]]], legs: LG.s });
  if (v === 'b') return go({ K, v, S: s, hip: [0, -20 + y], hd: [0, 0.8, 0], arms: [[[-wd - 2.4, -26.4], [-wd - 2.1, -20]], [[wd + 5, -30], [wd + 1.6, -38.6 + y]]], legs: LG.f });
  return go({ K, v, S: s, hip: [0, -20 + y], hd: [0, 0.8, 0], arms: [[[-wd - 5, -30.4], [-8.6, -41 + y], { grip: 1 }], [[wd + 2.4, -26.4], [wd + 2.1, -20]]], legs: LG.f, hf: 1, top: (Q) => watch(Q, wd + 2.1, -22.6, 1.5, 0.8) });
});

// ───── 土手の 家の 人 ─────
// 手形: 五本の 指。小指は、少し 曲がって いる。k … 大きさ・c 色
const tegata = (K, x, y, k, c = '#2c2428') => { const T = K.sub(x, y, 0, k), l = (P, w) => T.tube(P, w, SOOT, { cast: false, ol: 'none' }); T.ball(0, 0.7, 1.35, 1.25, SOOT, { cast: false, ol: 'none' }); l([[-1, 0.3], [-2.1, -0.7]], 0.42); l([[-0.6, -0.2], [-0.9, -2.3]], 0.38); l([[0.05, -0.3], [0.05, -2.7]], 0.38); l([[0.65, -0.2], [0.95, -2.3]], 0.38); l([[1.15, 0.2], [1.75, -0.8], [1.55, -1.7]], 0.36); T.dot(0, 0.7, 0.3, 0.3, c); };
const paper = (K, x, y, a, big, k = 1) => { const T = K.sub(x, y, a, k); T.poly([[-4.4, -5], [4.4, -5.2], [4.6, 4.6], [-4.4, 4.8]], PAP, { cast: true }, 0); tegata(T, 0, 0.6, big ? 1.5 : 0.72); };
const tatsu = on('dote', (K, C, v, f, S, go) => { // 立つ。手は 前かけの 前
  const y = f ? 0.5 : 0, wd = wdOf(C), s = { ...S, w: f ? 0.8 : -0.8 };
  if (v === 's') return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-0.6, -25.6 + y], [-5.4, -21.6 + y]], [[-1.2, -26], [-6, -20.8 + y]]], legs: LG.s });
  if (v === 'b') return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-wd - 2.2, -26.2 + y], [-wd - 0.6, -21 + y]], [[wd + 2.2, -26.2 + y], [wd + 0.6, -21 + y]]], legs: LG.f });
  return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-wd - 2.2, -25.8 + y], [-2, -20.6 + y]], [[wd + 2.2, -25.8 + y], [1.8, -21.4 + y]]], legs: LG.f });
});
const sentaku = on('dote', (K, C, v, f, S, go) => { // 取りこんだ 洗濯物を かかえる（白い 布・青い 布・子どもの くつ下）
  const y = f ? 0.5 : 0, wd = wdOf(C), s = { ...S, w: f ? 1 : -1 }, pile = (Q, x, h) => { Q.poly([[x - 6.6, h + 2.4], [x - 7, h - 1], [x - 3, h - 3.4], [x + 3, h - 3], [x + 7, h - 0.6], [x + 6.4, h + 2.6]], W.cream, { cast: true }, 4); Q.poly([[x - 5.6, h - 1.4], [x - 5, h - 4.6], [x, h - 6.2], [x + 5.4, h - 4.4], [x + 5.8, h - 1.2], [x, h - 2.2]], W.sky, { cast: true }, 4); Q.poly([[x - 3.6, h - 4.8], [x - 1, h - 7.6], [x + 3.6, h - 6.6], [x + 3.8, h - 4.6], [x, h - 5]], CANV, { cast: true }, 4); Q.crease([[x - 4, h], [x, h - 0.8], [x + 4, h + 0.2]], 0.6, -0.26); Q.poly([[x + 3, h + 1], [x + 6.6, h + 0.6], [x + 7.4 + s.w * 0.3, h + 6.6], [x + 4.6 + s.w * 0.3, h + 7]], W.cream, { cast: true }, 3); };
  if (v === 's') return go({ K, v, S: s, hip: [0.6, -20 + y], lean: 0.05, arms: [[[-0.4, -25 + y], [-8, -22.4 + y], { grip: 1 }], [[-1.8, -25.6 + y], [-9.4, -23.4 + y], { grip: 1 }]], legs: LG.s, mid: (Q) => pile(Q, -8.4, -26 + y) });
  if (v === 'b') return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-wd - 2.4, -25.8 + y], [-wd + 0.4, -23.4 + y]], [[wd + 2.4, -25.8 + y], [wd - 0.4, -23.4 + y]]], legs: LG.f, pre: (Q) => pile(Q, 0, -25 + y) });
  return go({ K, v, S: s, hip: [0, -20 + y], arms: [[[-wd - 2.6, -25 + y], [-3.8, -21.4 + y], { grip: 1 }], [[wd + 2.6, -25 + y], [3.4, -21.8 + y], { grip: 1 }]], legs: LG.f, hf: 1, mid: (Q) => pile(Q, 0, -24.6 + y) });
});
const kami = (sumi) => on('dote', (K, C0, v, f, S, go) => { // 紙を 見る／黒い 手で 渡す
  const y = f ? 0.3 : 0, wd = wdOf(C0), s = { ...S, w: 0, down: sumi ? 0 : 1, look: sumi ? [0, 0] : [-0.1, 0.8] }, C = sumi ? { ...C0, glove: SOOT } : C0, h = sumi ? -25.4 : -23.6;
  if (v === 's') return go({ K, C, v, S: s, hip: [0, -20], hd: sumi ? [0, 0, 0] : [-0.6, 1, -0.16], arms: [[[-3, -25], [sumi ? -11 : -7, h + 1 + y], { grip: 1 }], [[-4, -25.6], [sumi ? -12 : -8.4, h - 0.4 + y], { grip: 1 }]], legs: LG.s, mid: (Q) => paper(Q.sub(sumi ? -13.6 : -10, h - 3 + y, sumi ? -0.1 : -0.4, 1), 0, 0, 0, sumi, 0.72) });
  if (v === 'b') return go({ K, C, v, S: s, hip: [0, -20], hd: [0, sumi ? 0 : 1.6, 0], arms: [[[-wd - 2.2, -26], [-wd + 0.6, -24.4]], [[wd + 2.2, -26], [wd - 0.6, -24.4]]], legs: LG.f });
  return go({ K, C, v, S: s, hip: [0, -20], hd: [0, sumi ? 0 : 1.4, 0], arms: [[[-wd - 2.6, -25], [-4.6, h + 1.4 + y], { grip: 1 }], [[wd + 2.6, -25], [4.6, h + 1.4 + y], { grip: 1 }]], legs: LG.f, hf: 1, mid: (Q) => paper(Q, 0, h + y - (sumi ? 3 : 0), 0.03, sumi, sumi ? 1.12 : 1) });
});

// ───── 町の 人の 礼 ─────  a … かたむき。長い すそ・前かけは 体と いっしょに たおれず、真下へ
const suso = (K, C, v, x, a) => {
  const o = C.g; if (!o || (o.len ?? 0) < 4) return; const u = o.skirt ? 1 : 0, r = o.r || 1, b = -20 + o.len, q = sin(a) * 2, ap = Math.min(b - 1.4, -9);
  if (v !== 's') return; const id = K.poly([[x - 4.2 * r, -21.6], [x - 4.8 * r, -15], [x - (4.8 + u) * r, b], [x + (4.8 + u) * r, b + 0.2], [x + 5.6 * r + q, -14], [x + 4.8 * r + q, -21], [x + 1, -23]], o.m, { cast: true }, 4); for (const e of [-1.6, 2.6]) K.crease([[x + e, -18], [x + e * 1.2, (b - 18) / 2], [x + e * 1.3, b - 1]], 0.7, -0.26, [id]);
  if (o.apron) K.poly([[x - 4.4 * r, -21], [x - 5.2 * r, -14], [x - 5.6 * r, ap], [x + 0.2, ap + 0.4], [x + 0.4, -20.6]], o.apron, { cast: true }, 2);
};
const rei = (who, a) => (K0, dir, f, S = {}) => {
  const C = WHO18C[who], K = K0.sub(0, 0, 0, C.hk), v = V[dir], id = `c_${who}`, e = a / 0.75, sk = C.g?.skirt, s = { ...S, w: 0, down: 1, mood: S.mood || 'tojiru' }, wd = wdOf(C), y = e * 5.4;
  if (v === 's') { const c = cos(a), q = sin(a), p = (x, t) => [1.6 + x * c + t * q, -20 - x * q + t * c]; return figure(K, C, id, { v, S: { ...s, rei: 1 }, hip: [1.6 * e, -20], lean: -a, hd: [-0.6 * e, 1.4 * e, -a * 0.8], arms: sk ? [[p(0.4, -6), p(-4.6, -2.8)], [p(1.6, -6), p(-4.4, -1.8)]] : [[p(-2.6, -6.4), [-5.2 - e * 1.6, -16.4]], [p(-1.6, -6.4), [-6.4 - e * 1.6, -16]]], legs: LG.s, lap: (Q) => suso(Q, C, v, 1.6 * e, a) }); }
  if (v === 'b') return figure(K, C, id, { v, S: s, hd: [0, y * 1.5, 0], arms: [[[-wd - 1.6, -26], [-wd + 0.4, -20.6]], [[wd + 1.6, -26], [wd - 0.4, -20.6]]], legs: LG.f });
  return figure(K, C, id, { v, S: s, hd: [0, y, 0], arms: sk ? [[[-wd - 1.6, -25.4], [-1.6, -21.6]], [[wd + 1.6, -25.4], [1.4, -22.4]]] : [[[-wd - 1.4, -25], [-wd + 1.2, -17.6]], [[wd + 1.4, -25], [wd - 1.2, -17.6]]], legs: LG.f });
};
export const FOLK18D_MOODS = ['', 'warau', 'odoroku', 'tojiru', 'nayamu', 'kuchi'];
export const FOLK18D = {
  c18d_tomatta: { '': [mite, [40, 32]], nigiru: [nigiru, [40, 32]], fukaku: [fukaku, [46, 34]] },
  c18d_dote: { '': [tatsu, [38, 32]], sentaku: [sentaku, [44, 32]], kami: [kami(0), [42, 32]], sumi: [kami(1), [46, 32]] },
  ...Object.fromEntries(Object.keys(WHO18C).map((w) => [`c18c_${w}`, { rei: [rei(w, 0.62), [48, 32]], fukai: [rei(w, 0.98), [52, 32]] }])),
};
