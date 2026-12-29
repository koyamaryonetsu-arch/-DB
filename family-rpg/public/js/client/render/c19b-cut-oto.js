// 第6部 第2章 第2幕の 大写し: 音の 島 ※ ネタバレ注意。名前と 長さの 表は docs/part6-c19b.md の 6
//   shio 塩の 原（先だけ 金色）・kaeru 音が 帰る（70秒。この 幕の 顔。遠くから 手前へ、時刻の 順に 光って、金色を 失う。五つ目は 光らない）
//   原は 奥行き p（1 = 目の前・0 = 地平線）で 置く。結晶は 金の 先の 絵と 白い 絵を かさねて 切りかえる
import { scene, fine, put, glow, vig, mix, sm, cl, rnd, full, box, lin, pg, sin, cos, PI, min, max, abs, floor, line, oval, zi, TAU, strokes } from './c19a-cut-kit.js';
import { sitBack19 } from './c19a-cut-ame.js';
import { so } from './c18a-cut-art.js';
import { M19B, crys, base19b, stone19b, drape19b, OTO19B } from './c19b-parts.js';
import { draw19b } from './c19b-people.js';
import { folkRow, putFolk } from './c18d-cut-folk.js';
const { CRY, GOLD, SALT, NUNO } = M19B;
Object.assign(strokes.zi, { す: '1,2.6 9,2.6|5.6,.6 5.6,5.4 4.4,6.9 3.2,5.6 4.4,4.4 5.6,5.4 5.4,7.8 3.6,9.6', ね: '2.6,.8 2.7,9.4|.8,3 4,2.6 1.2,7.6|1.8,5.6 5,3 7.6,3.4 8,6.4 6.8,9 4.6,8.8 5.4,7.4 9.4,9.2', る: '2.2,1.4 7,1 2.4,5.8 5.4,4.4 7.8,5.6 7.4,8.6 4.8,9.2 3.8,8 5.2,7.2 6.4,8.4', な: '1,2.6 5,2.2|3.4,.6 2.8,3.6 1,6.4|6.6,1.8 8.6,3.2|6.4,4.2 6.4,8 4.6,9.2 3.2,8.2 4.6,7 8.6,9' });

// 結晶の 群れ 5とおり × 金・塩 × 大・小。根もとは 絵の 下から 6たんい
const SHAPE = [[[-9, 0, 24, 4.4, -0.24], [9, 0, 19, 4, 0.3], [0.6, 0, 42, 6.6, 0.03], [-3.6, 1, 14, 3, -0.12]], [[-6, 0, 34, 5.4, -0.12], [6.4, 0, 24, 4.6, 0.22], [0.4, 1, 15, 3.2, 0.04]], [[0, 0, 46, 7, -0.05], [9.4, 0, 14, 3, 0.36], [-9, 1, 12, 2.8, -0.4]], [[-11, 0, 17, 3.6, -0.36], [-3, 0, 28, 5, -0.06], [6, 0, 34, 5.4, 0.12], [12.4, 1, 13, 3, 0.4]], [[-5, 0, 18, 4, -0.2], [4.6, 0, 26, 4.8, 0.14]]];
const cry1 = (i, gold, k) => fine(48 * k + 2, 64 * k + 4, (K0) => { const K = K0.sub(0, 32 * k - 6 * k + 1, 0, k), m = gold ? CRY : SALT; SHAPE[i].forEach(([x, y, h, w, a], q) => crys(K, x, y, gold ? h : h * 0.88, w, a, m, gold ? GOLD : null, 11 + i * 9 + q)); base19b(K, 11, m, 7 + i); });
const bank = () => { const mem = new Map(); return (i, gold, big) => { const k = `${i}${gold ? 1 : 0}${big}`; if (!mem.has(k)) mem.set(k, cry1(i, gold, [0.24, 0.55, 1][big])); return mem.get(k); }; };
const LOD = [0.24, 0.55, 1];
// 原。o … { hz 地平線, L [{ x, p, i, k }] }
const dusk = (g, f, a) => { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(104,98,142,${a})`; g.fillRect(f.x0, f.y0, f.w, f.h); g.restore(); };
const plain = (f, L, hz) => {
  const B = bank(), Y = (p) => hz + (f.y1 + 6 - hz) * p, X = (x, p) => x * (0.12 + p * 0.88) * (f.wide ? 1.7 : 1), S = L.map((q, n) => ({ n, ...q, sx: X(q.x, q.p), sy: Y(q.p), sk: (q.k || 1) * (0.05 + q.p * (f.wide ? 1.02 : 1.24)) })).sort((a, b) => a.p - b.p);
  for (const q of S) for (const g of [1, 0]) B(q.i, g, q.sk > 0.62 ? 2 : q.sk > 0.26 ? 1 : 0);
  const CR = Array.from({ length: 34 }, (_, i) => { const p = 0.03 + rnd(i, 1) ** 1.5 * 0.97, x = (rnd(i, 2) - 0.5) * 220, w = 14 + rnd(i, 3) * 26, up = rnd(i, 4) - 0.5; return [[x - w, p], [x - w * 0.2, p * (1 + up * 0.1)], [x + w * 0.5, p * (1 - up * 0.14)], [x + w, p * (1 + up * 0.18)]].map(([a, b]) => [X(a, min(1.1, b)), Y(min(1.1, b))]); });
  // st(q) → [金色 0〜1, 光 0〜1]
  return { S, X, Y, draw(g, s, st, o = {}) {
    const W = o.white || 0; g.imageSmoothingEnabled = true; box(g, { x0: f.x0 * 2, y0: f.y0 * 3, w: f.w * 2, h: f.h * 3 }, lin(g, 0, hz - (f.wide ? 44 : 78), 0, hz, [0, '#c2c8d2'], [0.6, '#dfe1e4'], [1, '#f4f2ee']));
    for (let i = 0; i < 9; i++) glow(g, mix(f.x0, f.x1, rnd(i, 21)) + sin(s * 0.05 + i) * 6, mix(hz - (f.wide ? 32 : 60), hz - 8, rnd(i, 22)), 26 + rnd(i, 23) * 22, i % 2 ? '255,255,255' : '176,184,200', 0.36, 5 + rnd(i, 24) * 3);
    g.fillStyle = lin(g, 0, hz, 0, f.y1, [0, '#f0eeea'], [0.12, '#e2e0e2'], [1, '#c6c6d0']); g.fillRect(f.x0 * 2, hz, f.w * 2, f.y1 - hz + 30); for (const P of CR) { const w = 0.16 + (P[0][1] - hz) / (f.y1 - hz) * 0.6; line(g, P.map(([x, y]) => [x, y + w * 0.9]), w, 'rgba(255,255,255,0.7)'); line(g, P, w, 'rgba(128,130,152,0.5)'); }
    if (o.gold > 0) { g.save(); g.globalCompositeOperation = 'multiply'; glow(g, 0, Y(0.5), f.w, `255,226,160`, 0.55 * o.gold, (f.y1 - hz) * 0.6); g.restore(); }
    o.under?.(g);
    const vis = (q) => (o.cp ? 1 - sm(o.cp * 1.6 + 0.04, o.cp * 1.6 + 0.06, q.p) : 1), LI = []; for (const q of S) { const v = vis(q); if (v <= 0) continue; const [gd, li] = st(q), b = q.sk > 0.62 ? 2 : q.sk > 0.26 ? 1 : 0, k = q.sk / LOD[b], y = q.sy - 26 * q.sk; g.globalAlpha = v; glow(g, q.sx + 3 * q.sk, q.sy, 24 * q.sk, '78,76,104', 0.4 * v, 5 * q.sk); if (gd < 1) put(g, B(q.i, 0, b), q.sx, y, 0, k); if (gd > 0) { g.globalAlpha = gd * v; put(g, B(q.i, 1, b), q.sx, y, 0, k); g.globalAlpha = 1; } g.globalAlpha = 1; if (li > 0.01) LI.push([q, li * v, b, k, y]); }
    dusk(g, { x0: f.x0 * 2, y0: f.y0 * 3, w: f.w * 2, h: f.h * 3 }, o.dusk || 0);
    if (W > 0) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = `rgba(255,255,255,${W})`; g.fillRect(f.x0 * 2, f.y0 * 3, f.w * 2, f.h * 3); g.restore(); }
    for (const [q, li, b, k, y] of LI) { g.save(); g.globalAlpha = min(1, li * 1.4); put(g, B(q.i, 1, b), q.sx, y, 0, k); g.globalCompositeOperation = 'screen'; glow(g, q.sx, y - 4 * q.sk, 40 * q.sk + 2.4 / (o.z || 1), '255,176,64', 0.62 * min(1, li)); glow(g, q.sx, q.sy + 2 * q.sk, 40 * q.sk + 2, '255,196,96', 0.5 * min(1, li), 8 * q.sk + 0.6); g.restore(); } 
  } };
};

// ═════ 塩の 原 ═════
const FIELD = (n, s0 = 0) => Array.from({ length: n }, (_, i) => { const p = 0.02 + (i / n) ** 1.7 * 0.8, sd = rnd(i, 31 + s0) < 0.5 ? -1 : 1; return { x: sd * (6 + rnd(i, 32 + s0) * 62) * (0.75 + (1 - p) * 1.5), p, i: floor(rnd(i, 33 + s0) * 5), k: 0.7 + rnd(i, 34 + s0) * 0.5 }; });
export function shio(W, H) {
  return scene(W, H, (f) => { const P = plain(f, [...FIELD(54), { x: -40, p: 0.86, i: 0, k: 1 }, { x: 44, p: 0.92, i: 3, k: 1 }], f.wide ? -12 : -22);
    return { tick(g, s) { const z = 1.1 - 0.02 * s; g.save(); g.scale(z, z); P.draw(g, s, (q) => [1, 0], { gold: 0.5 }); g.restore(); vig(g, f, '70,68,96', 0.4); } }; });
}

// ═════ 音が 帰る ═════  時刻の 表は docs の「秒の表」
const HUM = [[45, 1.4], [46.3, 1.2], [47.4, 0.7]]; // 鼻歌
const NAMELESS = [30.2, 31.7, 33, 34.1, 35, 35.75, 36.35, 36.8, 37.15, 37.45, 37.75, 38.1, 38.55, 39.2, 40.1, 41.2]; // だんだん 早く、また、まばらに
const bump = (s, t, up, dn) => (s < t ? 0 : sm(t, t + up, s) * (1 - sm(t + up, t + up + dn, s)));
export function kaeru(W, H, o = {}, env) {
  return scene(W, H, (f) => {
    const wide = f.wide, hz = wide ? -14 : -24, L = [], add = (g, x, p, i, k = 1, n = 0) => L.push({ g, x, p, i, k, j: n });
    for (let i = 0; i < 15; i++) add('A', (i - 7) * 13 + (rnd(i, 1) - 0.5) * 8, 0.035 + rnd(i, 2) * 0.03, i % 5, i === 7 ? 1.5 : 0.8 + rnd(i, 3) * 0.3, i === 7 ? 0 : 1 + rnd(i, 4));
    for (let i = 0; i < 9; i++) add('B', [-78, -60, -44, 48, 62, 80, 96, -96, 34][i], 0.115 + rnd(i, 5) * 0.03, i % 5, 0.9, i);
    for (let i = 0; i < 15; i++) add('C', (i < 8 ? -1 : 1) * (14 + rnd(i, 6) * 62), 0.17 + rnd(i, 7) * 0.06, (i * 3) % 5, 0.7 + rnd(i, 8) * 0.3, i);
    add('D', 20, 0.3, 2, 1.25, 0); for (const [x, p, i] of [[-52, 0.286, 0], [-36, 0.31, 3], [56, 0.29, 1], [74, 0.33, 4]]) add('D', x, p, i, 0.9, 1);
    for (let i = 0; i < 5; i++) add('E', -36 + i * 18, 0.44 + (i % 2) * 0.012, [4, 1, 4, 1, 4][i], 0.74, i);
    [[-58, 0.515], [60, 0.52], [-34, 0.6], [38, 0.62], [-62, 0.66], [66, 0.69], [-40, 0.74], [44, 0.79], [-20, 0.56], [22, 0.58], [-66, 0.82], [30, 0.69], [-28, 0.67], [68, 0.85], [-46, 0.89], [48, 0.93]].forEach(([x, p], i) => add('F', x, p, i % 5, 0.8 + rnd(i, 9) * 0.24, i));
    const P = plain(f, L, hz), order = [2, 9, 5, 0, 12, 7, 3, 10, 1, 8, 14, 6, 11, 4, 15, 13];
    // [金色, 光]
    const st = (s) => (q) => { const j = q.j, pit = bump(s, 0.3 + (1 - q.p) * 0.5, 0.5, 2.2) * 0.8 * (0.8 + 0.2 * sin(s * 5 + q.n)); let l = 0, end = 99;
      if (q.g === 'A') { end = 8.2 + (j ? j * 0.3 - 0.3 : -0.2); l = j ? bump(s, 4.9 + j * 0.4, 0.5, 2) * 0.5 + bump(s, 6.6 + j * 0.3, 0.4, 1.2) * 0.35 : max(bump(s, 4, 0.18, 2.4), bump(s, 6.2, 0.18, 2.2)) * 1.3; } // 港の 鐘: 二つ
      if (q.g === 'B') { end = 13.4 + j * 0.05; for (let i = 0; i < 5; i++) l = max(l, bump(s, 9.2 + i * 0.72, 0.1, 0.7) * (0.45 + 0.4 * ((i + j) % 3 === 0))); } // 五歩
      if (q.g === 'C') { end = 18.6 + (j % 7) * 0.16; if (s > 14 && s < 19.6) l = max(0, sin(s * (1.7 + (j % 5) * 0.4) + j * 2.1)) * sm(14, 14.7, s) * (1 - sm(18, 19, s)) * 0.9; } // 市の 声: ばらばらに
      if (q.g === 'D') { end = 24.6; l = bump(s, 20 + j * 0.7, 0.7, 4) * (j ? 0.55 : 1.4); } // 長い 笛
      if (q.g === 'E') { end = 29.5; if (j < 4) l = max(bump(s, 25.1 + j * 0.92, 0.12, 1.1) * 1.3, sm(25.1 + j * 0.92, 25.3 + j * 0.92, s) * 0.3 * (1 - sm(28.8, 29.5, s))); } // 四つまで。五つ目は 光らない
      if (q.g === 'F') { const t = NAMELESS[order.indexOf(j)]; end = t + 0.5; l = bump(s, t, 0.1, 0.8) * 1.2; }
      return [1 - sm(end, end + 0.7, s), max(l, s < 3.6 ? pit : 0)]; };
    // カメラ [秒, 奥行き p, 倍]
    const CAM = [[0, 0.5, 1.04], [3.4, 0.5, 1.04], [4.6, 0.06, 3.1], [8.4, 0.07, 2.9], [9.4, 0.13, 2.5], [13.2, 0.14, 2.4], [14.4, 0.2, 2.1], [19, 0.21, 2], [20.2, 0.27, 1.66], [24.2, 0.28, 1.6], [25.2, 0.42, 1.44], [29.4, 0.42, 1.4], [30.6, 0.56, 1.06], [42, 0.56, 1], [99, 0.56, 1]];
    const cam = (s) => { let i = 0; while (s > CAM[i + 1][0]) i++; const a = CAM[i], b = CAM[i + 1], u = sm(a[0], b[0], s); return [mix(a[1], b[1], u), a[2] * (b[2] / a[2]) ** u]; };
    // 近くの 絵（42 くしゃみ・45 石）
    const Z = wide ? 2.2 : 2.25, near = (fn) => fine(100, 116, (K) => fn(K.sub(0, 44, 0, Z))), clothN = near((K) => drape19b(K, 30, 9, NUNO, 3)), sideG = near((K) => { crys(K, -14.6, -1, 15, 3, -0.3, CRY, GOLD, 3); crys(K, 15, 0, 12, 2.8, 0.34, CRY, GOLD, 4); }), sideS = near((K) => { crys(K, -14.6, -1, 13, 3, -0.3, SALT, null, 3); crys(K, 15, 0, 10, 2.8, 0.34, SALT, null, 4); });
    const sioP = [0, 1].map((i) => fine(112, 150, (K) => draw19b(K.sub(8, 66, 0, 2.05), 'shio', 'kushami', 'left', i)));
    const Q = wide ? 3 : 3.3, st2 = (m, g) => fine(136, 100, (K0) => { const K = K0.sub(0, 34, 0, Q); for (const [x, y, a, h] of [[-13.4, 0, -0.5, 9], [13, 1, 0.5, 9], [-11, 2, -0.2, 5]]) crys(K, x, y, h, 2, a, m, g, 9); stone19b(K, m); }), stoG = st2(CRY, GOLD), stoS = st2(SALT, null);
    const gnd = fine(f.w + 4, f.h + 4, (K) => { const id = K.poly([[f.x0 - 6, f.y0 - 6], [f.x1 + 6, f.y0 - 6], [f.x1 + 6, f.y1 + 6], [f.x0 - 6, f.y1 + 6]], SALT, { cast: false, n: 'flat', bias: -0.16 }, 0); for (let i = 0; i < 16; i++) { const x = mix(f.x0, f.x1, rnd(i, 61)), y = mix(f.y0, f.y1, rnd(i, 62)), w = 12 + rnd(i, 63) * 16; K.crease([[x - w, y + 2], [x - w * 0.2, y - 1.4], [x + w * 0.5, y + 1.6], [x + w, y - 1]], 0.8, -0.36, [id]); K.crease([[x - w, y + 3], [x - w * 0.2, y - 0.4], [x + w * 0.5, y + 2.6]], 0.6, 0.3, [id]); } for (let i = 0; i < 150; i++) K.crease([[mix(f.x0, f.x1, rnd(i, 64)), mix(f.y0, f.y1, rnd(i, 65))], [mix(f.x0, f.x1, rnd(i, 64)) + 1, mix(f.y0, f.y1, rnd(i, 65)) + 0.4]], 0.6, i % 2 ? 0.4 : -0.3, [id]); });
    // 62: 人の 背中
    const pk = wide ? 0.62 : 0.66, by = wide ? 30 : 46, bk = (fn, k = 1) => fine(58, 74, (K) => fn(K.sub(0, 32, 0, pk * k))), PP = [[bk((K) => draw19b(K, 'sae', '', 'up')), wide ? 2 : 3, -10, 1], [bk((K) => draw19b(K, 'c18a_haruka', 'te', 'up')), wide ? 24 : 22, -1, 1], ...['shio', 'kago', 'hori_a', 'hadashi', 'hori_b'].map((w, i) => [bk((K) => draw19b(K, w, w === 'kago' || w === 'shio' ? 'senaka' : '', 'up'), 0.72), (wide ? [-60, -46, 56, 70, 84] : [-42, -31, 34, 43, -20])[i], [-14, -17, -15, -12, -19][i], 1]),
      [bk((K) => sitBack19(K.sub(0, 0, 0, 0.74), so(['#a8842c', '#c8a444', '#e2c264', '#f2da8c', '#fcf0ba', '#ffffff'], '#5c4416'), so(['#b8a878', '#d4c694', '#e8deb4', '#f6f0d0', '#fffbe8', '#ffffff'], '#6a5c38'), { long: 1, star: 1 })), wide ? -20 : -15, -3, 1], [bk((K) => sitBack19(K.sub(0, 0, 0, 0.94), so(['#14142a', '#1c1c36', '#282846', '#38385c', '#54547c', '#8a8ab0'], '#0c0c1a'), so(['#141628', '#1c2036', '#282e4a', '#384064', '#525c86', '#8894c0'], '#0c0e1c'), { cape: 1 })), wide ? -36 : -32, -1, 1]].sort((a, b) => a[2] - b[2]);
    const fam = folkRow(env?.folk, { w0: f.w - (wide ? 40 : 10), z: wide ? 0.6 : 0.66, towa: 0 });
    return { tick(g, s) {
      const S = st(s), nr = s >= 42 && s < 54, u42 = s < 45;
      if (!nr) { const [cp, z0] = s < 54 ? cam(s) : [0.56, mix(1.16, 1, sm(62, 66, s))], cy = P.Y(cp) - (cp > 0.5 ? 10 : 6 * cp), z = z0; g.save(); g.translate(0, z > 1.1 ? 2 : 0); g.scale(z, z); g.translate(0, -(z > 1.02 || s < 54 ? cy * (1 - 1 / z) * 1.0 + 0 : 0) - 0);
        const goldL = s < 54 ? 1 - sm(4, 44, s) : 0; P.draw(g, s, S, { gold: goldL, z, cp: z > 1.1 && s < 54 ? cp : 0, dusk: s < 54 ? 0.62 : 0.62 * (1 - sm(54, 58, s)), white: s < 54 ? 0 : 0.2 * sm(54, 60, s) - 0.1 * sm(62, 64, s), under: s > 8.8 && s < 15 ? (q) => { for (let i = 0; i < 5; i++) { const t = 9.2 + i * 0.72; if (s < t) break; const p = 0.108 + i * 0.012, x = P.X(-14 + i * 9 , p), y = P.Y(p) + (i % 2) * 0.5, a = sm(t, t + 0.12, s) * (1 - sm(13.6, 14.8, s)); q.save(); q.globalAlpha = a; oval(q, x, y, 1.5, 0.5, '#8c8aa6', 0.08); oval(q, x - 1.5, y + 0.05, 0.6, 0.36, '#8c8aa6'); oval(q, x + 0.1, y - 0.12, 0.9, 0.2, '#fdf6e4'); glow(q, x, y, 5, '255,222,140', 0.8 * bump(s, t, 0.1, 0.7), 1.6); q.restore(); } } : null });
        if (s >= 20 && s < 25.4) { const v = sm(21, 25, s), a = bump(s, 20.2, 0.8, 4) * 0.8, x0 = P.X(20, 0.3), y0 = P.Y(0.3) - 8; for (let i = 0; i < 4; i++) { const w = v - i * 0.07; if (w <= 0) continue; glow(g, mix(x0, 0, w), mix(y0, hz - 1, w ** 0.7), mix(15, 5, w), '255,232,170', a * (0.6 - i * 0.12), mix(4, 1.2, w)); } } g.restore();
        if (s < 4.4) { const a = sm(0.7, 1.5, s) * (1 - sm(2.4, 3.8, s)); g.save(); g.globalAlpha = a * 0.62; const z1 = wide ? 9 : 9.4; zi(g, 'まねするな', -z1 * 2.7, hz + (wide ? -12 : -30) - 6 - s * 0.8, z1, '#fff6d8', { w: 0.12 }); g.globalAlpha = a * 0.5; zi(g, 'まねするな', -z1 * 2.7 + 0.3, hz + (wide ? -12 : -30) - 5.6 - s * 0.8, z1, '#a07a30', { w: 0.05 }); g.restore(); } }
      if (s >= 62) { const a = sm(62, 64.4, s), dy = (1 - a) * 10; g.save(); g.globalAlpha = a; for (const [c, x, y, k] of PP) { glow(g, x + 4, by + y + 1, 13 * k, '92,94,122', 0.5, 2.6); put(g, c, x, by + y - 32 * k + dy, 0, k); } for (const q of fam) { glow(g, q.x + 4, by + (wide ? 13 : 25) + q.y, 13, '92,94,122', 0.5, 2.8); putFolk(g, q, q.x, by + (wide ? 13 : 25) + q.y + dy, 0.1 * sin(s * 1.1 + q.i)); } g.restore(); }
      if (nr) { let LL = 0, ZZ = 1; g.imageSmoothingEnabled = true; const c = sm(42, 42.5, s); full(g, gnd); glow(g, 0, f.y0, f.w, '255,255,255', 0.6, f.h * 0.5);
        if (u42) { const b = bump(s, 43, 0.16, 1.1), pre = sm(42.4, 43, s) * (1 - sm(43, 43.1, s)), l = bump(s, 42.3, 0.7, 1.7), cx = wide ? 24 : 22, y = wide ? -4 : 8, SX = wide ? -30 : -21; glow(g, SX + 6, y + 44, 34, '70,68,98', 0.5, 7); put(g, sioP[s > 43.05 && s < 43.7 ? 1 : 0], SX, y - (wide ? 9 : 20), 0, wide ? 0.82 : 1); glow(g, cx + 8, y + 46, 42, '70,68,98', 0.5, 9); put(g, 1 - sm(44, 44.6, s) > 0.5 ? sideG : sideS, cx, y); g.save(); g.translate(cx, y + 44); g.scale(1 + b * 0.2 - pre * 0.05, 1 + b * 0.05 - pre * 0.03 + 0.01 * sin(b * 9)); g.translate(-cx, -y - 44); put(g, clothN, cx, y); g.save(); g.globalCompositeOperation = 'soft-light'; glow(g, cx, y + 6, 36, '255,214,120', 1 * l, 46); g.restore(); g.restore(); g.save(); g.globalCompositeOperation = 'screen'; glow(g, cx, y + 4, 56, '255,186,80', 0.34 * l); g.restore(); if (b > 0) for (let i = 0; i < 9; i++) { const v = (s - 43) * 1.3; oval(g, cx - 26 - v * (10 + rnd(i, 3) * 20), y + 30 - rnd(i, 2) * 26 + v * v * 6, 0.9, 0.9, `rgba(255,255,255,${0.9 * b})`); } }
        else { const t = s - 45, out = sm(51, 52.6, s); let l = 0; for (const [a, d] of HUM) l = max(l, bump(s, a, d * 0.45, d * 0.7) * 0.8); l = max(l, bump(s, 48.2, 0.06, 1) * 1.15, bump(s, 49.4, 0.14, 0.4) * 0.8, bump(s, 49.9, 0.14, 0.4) * 0.9, bump(s, 50.4, 0.16, 0.9) * 1.1, 0.32) * (1 - out); const z = 1 + t * 0.012, y = wide ? 0 : 4; LL = l; ZZ = z; g.save(); g.scale(z, z); glow(g, 8, y + 34, 50, '64,62,94', 0.55, 9); pg(g, [[-28, y + 36], [-52, y + 30], [-70, y + 31], [-54, y + 40], [-30, y + 42]], 'rgba(120,118,146,0.4)'); if (out > 0) put(g, stoS, 0, y); g.globalAlpha = 1 - sm(51.4, 53, s); put(g, stoG, 0, y); g.globalAlpha = 1; g.save(); g.restore(); g.restore(); }
        dusk(g, f, 0.46 * (1 - sm(52.6, 54, s))); if (!u42 && LL > 0) { g.save(); g.scale(ZZ, ZZ); g.globalAlpha = min(1, LL * 1.1); put(g, stoG, 0, wide ? 0 : 4); g.globalCompositeOperation = 'soft-light'; glow(g, -2, 4, 44, '255,200,100', 0.9 * LL); g.globalCompositeOperation = 'screen'; glow(g, -2, wide ? -4 : 0, 74, '255,170,60', 0.5 * LL); glow(g, 0, (wide ? 0 : 4) + 38, 64, '255,190,90', 0.5 * LL, 9); g.restore(); } void c; vig(g, f, '46,42,74', 0.56 * (1 - sm(52.6, 54, s) * 0.5)); }
      else { if (s >= 54) vig(g, f, '110,112,140', 0.3); else vig(g, f, '40,36,68', 0.55); }
      // 切りかえ: 白へ とけて もどる
      const cut = max(...[42, 45, 54].map((t) => (s < t ? sm(t - 0.35, t, s) : 1 - sm(t, t + 0.5, s)))); if (cut > 0) box(g, f, `rgba(${s > 50 ? '236,238,242' : '120,114,150'},${cut * (s > 50 ? 0.95 : 0.8)})`);
    } };
  });
}
void OTO19B; void PI; void cos; void cl; void TAU; void abs;
export { plain as plain19, FIELD as FIELD19 }; // 塩の 原（c19b-cut-mimi.js）
