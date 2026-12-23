// 第137回 G（o12）: 世界一の配信者「コメントの大嵐」・真理のとびらを開く者「真理のとびら・大錬成」・八竜の炎術士「八竜・同時しょうかん」
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, mixHex,
  spr, put, shape, fill, line, starD, heartD, glow, rays, flare, ring, smoke, ribbon, curve, fire,
  backdrop, skyFill, stars, ground, scene, hits, bless, scatter, dragon, crawl, helix,
} from './axfx-o12-kit.js';

// ═════════════ コメントの大嵐 ═════════════
const SAY = ['すごい！', 'きたー！', 'かわいい', 'さいこう！', 'WOW!', '888888', 'Bravo!', 'ナイス！', 'だいすき', 'かっこいい'];
const SC = ['#ff5a8a', '#4ab8ff', '#ffc83a', '#5ad88a', '#b07aff'];
const bubble = (i) => {
  const s = SAY[i % 10], w = Math.max(34, [...s].reduce((a, ch) => a + (ch < '\u007f' ? 5.4 : 8.4), 0) + 14);
  return spr(`wsB${i % 10}`, w + 6, 30, (g) => {
    const col = SC[i % 5], l = -w / 2, r = w / 2;
    shape(g, `M${l + 6} -11L${r - 6} -11Q${r} -11 ${r} -5L${r} 2Q${r} 8 ${r - 6} 8L${l + 18} 8L${l + 9} 14L${l + 11} 8L${l + 6} 8Q${l} 8 ${l} 2L${l} -5Q${l} -11 ${l + 6} -11Z`, '#ffffff', { lo: mixHex(col, '#ffffff', 0.55), line: col, lw: 1.5, rim: 0, e: 1.4 });
    g.fillStyle = mixHex(col, '#1a0a3a', 0.55); g.font = '900 8.4px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, -1);
  }, 5);
};
const good = (i) => spr(`wsG${i}`, 20, 20, (g) => {
  if (i === 0) shape(g, heartD(0, 0, 7.4), '#ff4a7a', { lw: 0.7, rim: 0.9 });
  else if (i === 1) shape(g, starD(0, 0.6, 8.4), '#ffd23a', { lw: 0.7, rim: 0.9 });
  else { shape(g, 'M-7 -1L-3 -1L-3 7L-7 7Z', '#4ab8ff', { lw: 0.6 }); shape(g, 'M-3 -1L1 -8Q4 -8 3 -3L7.6 -3Q9 -1 7 7L-3 7Z', '#ffdcb8', { lw: 0.7, rim: 0.8 }); }
}, 5);
// 回る 地球（f … 6まいの こま）
const globe = (f) => spr(`wsE${f}`, 88, 88, (g) => {
  const gr = g.createRadialGradient(-13, -15, 2, 0, 0, 41); gr.addColorStop(0, '#a8f0ff'); gr.addColorStop(0.5, '#2a7ae0'); gr.addColorStop(1, '#0a1a6a');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.clip(); g.translate(-f * 14, 0);
  for (const bx of [-70, 14, 98]) {
    g.save(); g.translate(bx, 0);
    for (const d of ['M-26 -24Q-14 -32 -2 -26Q6 -20 -2 -12Q-6 -4 -14 -6Q-24 -10 -26 -24Z', 'M-10 0Q2 -2 4 8Q0 20 -6 26Q-14 14 -10 0Z', 'M20 -28Q38 -32 48 -22Q50 -10 38 -8Q30 -2 24 -10Q14 -18 20 -28Z', 'M34 4Q44 2 46 10Q42 20 34 16Z']) shape(g, d, '#62dc82', { lo: '#1a7a5a', lw: 0.6 });
    g.restore();
  }
  g.restore();
  for (let i = -2; i <= 2; i++) { const q = Math.sqrt(1600 - (i * 13) ** 2); line(g, `M${-q} ${i * 13}Q0 ${i * 13 + 4} ${q} ${i * 13}`, '#d8f6ff', 0.6, 0.45); }
  for (const r of [14, 30]) line(g, `E0 0 ${r} 40`, '#d8f6ff', 0.6, 0.45);
  const sh = g.createRadialGradient(-12, -14, 20, 0, 0, 41); sh.addColorStop(0, 'rgba(0,0,40,0)'); sh.addColorStop(0.8, 'rgba(0,0,50,0.25)'); sh.addColorStop(1, 'rgba(0,0,40,0.6)');
  g.fillStyle = sh; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill(); line(g, 'E0 0 40 40', '#bff0ff', 1.6);
}, 4);
const PINK = ['#c02a90', '#ff8ad8', '#ffffff'];
const streamer = {
  charge: { color: '#ff7ab0', color2: '#ffffff' }, sfx: 'ax_o12_stream', allyFx: 'wind', pal: 'pink', rich: SC,
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, GX = 128, GY = 56, big = c.n > 1 ? 112 : 88;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 200, L - 340, L - 20), suck = easeIn(seg(t, 520, 800));
      backdrop(x, 'stream', a, (g) => {
        skyFill(g, [[0, '#0a0838'], [0.5, '#2a1a7a'], [0.8, '#8a2a9a'], [1, '#1a0a4a']]); stars(g, 120, 71, 144);
        // つながる 点と 線（世界の ネット）・動画の わく
        const P = Array.from({ length: 34 }, (_, i) => [hash(i * 3) * 260 - 2, hash(i * 7) * 96]);
        P.forEach(([px, py], i) => { P.forEach(([qx, qy], j) => { if (j > i && Math.hypot(px - qx, py - qy) < 44) line(g, `M${px} ${py}L${qx} ${qy}`, '#7ad8ff', 0.6, 0.3); }); glow(g, px, py, 6, i % 2 ? '#7ad8ff' : '#ff8ad0', 0.9); fill(g, `E${px} ${py} 1 1`, '#ffffff'); });
        [[22, 58], [62, 80], [196, 76], [236, 50], [30, 92], [226, 90]].forEach(([px, py], k) => { shape(g, `R${px - 16} ${py - 10} 32 20 2.4`, '#241a5e', { hi: '#6a5ad0', lo: '#120a3a', line: SC[k % 5], lw: 1.1, rim: 0.3 }); fill(g, `M${px - 3} ${py - 5}L${px + 5} ${py}L${px - 3} ${py + 5}Z`, '#ffffff', 0.85); fill(g, `R${px - 14} ${py + 7} ${8 + hash(k) * 18} 1.4 0.7`, '#ff4a6a'); });
        ground(g, 101, '#4a2ab0', '#0a0630', { lines: '#ff8ae0', la: 0.4 });
        g.save(); g.translate(128, 124); g.scale(1, 0.22); glow(g, 0, 0, 110, '#ff8ad8', 0.5); g.restore();
      });
      // 回る 地球 と とびかう 線
      const s = back(seg(t, 40, 280)) * (1 - suck) * a;
      if (s > 0.02) {
        glow(x, GX, GY, 66 * s, '#4ab8ff', 0.8); put(x, globe(Math.floor(t / 70) % 6), GX, GY, { s: s * 0.96 });
        for (let i = 0; i < 6; i++) {
          const u = (t / 620 + i / 6) % 1, b = i * 1.05 + 0.3, r = 40 * s, on = (k, q) => [GX + cos(b + k) * r * q, GY + sin(b + k) * r * q], p0 = on(0, 1), p1 = on(1.7, 1), m = on(0.85, 1.75), q = [];
          for (let k = 0; k <= 10; k++) { const v = clamp01(u * 1.4 - 0.4 + k * 0.04), z = 1 - v; q.push([z * z * p0[0] + 2 * z * v * m[0] + v * v * p1[0], z * z * p0[1] + 2 * z * v * m[1] + v * v * p1[1]]); }
          ribbon(x, q, 3.4, [SC[i % 5], '#ffffff', null], a);
        }
      }
      helix(x, C.x, 128, -8, 12, big, t, { back: 1, n: 3, w: 11, a: env(t, 480, 700, hit + 240, hit + 620), speed: 75, cols: PINK });
    }, { under: true });
    const N = 26;
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, L - 260, L - 20), wide = c.n > 1 ? 1.25 : 1;
      // はいしん中の しるし（左上）
      const la = env(t, 60, 180, L - 260, L - 60);
      if (la > 0) put(x, spr('wsLive', 44, 16, (g) => { shape(g, 'R-20 -6.5 40 13 3', '#ff2a4a', { lw: 0.9 }); fill(g, 'E-13 0 2.6 2.6', '#ffffff'); g.fillStyle = '#ffffff'; g.font = '900 8px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LIVE', 4.6, 0.6); }, 5), 25, 36, { a: la * (0.85 + 0.15 * sin(t / 130)) });
      // コメント: よこに 流れる → うずに のみこまれて 嵐に
      const g0 = env(t, 480, 700, hit + 240, hit + 620), items = [];
      for (let i = 0; i < N; i++) {
        const t0 = 60 + i * 24;
        if (t < t0) continue;
        const v = easeInOut(seg(t, 440 + (i % 6) * 34, 760 + (i % 6) * 34)), up = (i * 0.618) % 1, b = up * 9 + i * 1.7 + t / 150, r = (16 + up * 82) * wide;
        let px = lerp(290 - (t - t0) * (0.3 + hash(i) * 0.12), C.x + cos(b) * r, v), py = lerp(36 + ((i * 3) % 7) * 13, 122 - up * 112 + sin(b) * r * 0.2, v), al = 1;
        const z = v > 0.5 ? sin(b) : 1;
        let s = lerp(0.82, 0.56 + 0.2 * z, v);
        if (h > 0) { const e = easeOut(seg(h, 0, 520)), bb = (i / N) * TAU; px = lerp(px, C.x + cos(bb) * 190, e); py = lerp(py, C.y + sin(bb) * 120, e); s *= 1 + e * 0.6; al = 1 - seg(h, 120, 520); }
        items.push({ z, px, py, s, al, i });
      }
      items.sort((p, q) => p.z - q.z);
      for (const p of items) {
        if (p.i % 3 === 2) put(x, good((p.i % 9 - 2) / 3), p.px, p.py, { s: p.s * 1.1, a: p.al * out, r: sin(t / 100 + p.i) * 0.3 });
        else put(x, bubble(p.i), p.px, p.py, { s: p.s, a: p.al * (p.z < 0 ? 0.75 : 1) * out, r: sin(t / 160 + p.i) * 0.06 });
      }
      helix(x, C.x, 128, -8, 12, big, t, { n: 3, w: 8, a: g0 * 0.8, speed: 75, cols: PINK });
      helix(x, C.x, 128, -8, 8, big * 0.66, t, { n: 2, w: 7, a: g0 * 0.7, speed: 60, seed: 1 });
      if (h >= 0) { const u = seg(h, 0, 520), e = easeOut(u); glow(x, C.x, C.y, 40 + e * 60, '#ff6ac0', (1 - u) * 0.5); ring(x, C.x, C.y, 14 + e * 124, '#ffb8ea', 1 - u, { sy: 0.8 }); ring(x, C.x, 124, 20 + e * 160, '#7ad8ff', 1 - u, { sy: 0.24 }); flare(x, C.x, C.y, 20 + e * 44, '#ff6ab0', '#ffffff', (1 - u) ** 1.3, { n: 14 }); }
      hits(x, c, t, hit, { color: '#ff7ac0', r: 26 });
      scatter(t, hit, L - hit, 44, C.x, C.y - 6, { v: 330, up: 100, g: 150, seed: 47 }, (px, py, k, i, sp) => put(x, good(i % 3), px, py, { r: sp * 0.25, a: (1 - k * k) * out, s: 0.4 + hash(i) * 0.4 }));
      bless(x, t, hit + 100, L - hit - 120, '#ff9ad8', (g, px, py, k, i) => put(g, good(i % 3), px, py, { a: k, s: 0.6 }));
    });
    c.k.shake(300, 0.9, 620); c.k.shake(460, 3.2, hit);
  },
};

// ═════════════ 真理のとびら・大錬成 ═════════════
// 石の とびら（s … −1 左・1 右）: 根を はる 木・宝石の 実・月と 太陽
const ROOTS = 'M-17 40Q-8 30 -9 12Q-10 0 -4 -8M-9 12Q0 8 6 -2M-9 22Q2 20 10 10M-4 -8Q-6 -18 -12 -24M-4 -8Q4 -14 5 -22M6 -2Q12 -4 14 -10';
const leaf = (s) => spr(`tgL${s}`, 46, 100, (g) => {
  g.scale(s, 1); // かがみ（まん中の 合わせ目が x = -21）
  shape(g, 'M-21 48L-21 -46Q8 -44 21 -22L21 48Z', '#7a7490', { hi: '#d8d2e8', lo: '#2a2440', line: '#120e22', lw: 1.3, e: 2.2, h: 1 });
  shape(g, 'M-17 43L-17 -40Q6 -38 17 -19L17 43Z', '#645e7c', { hi: '#a8a2c0', lo: '#262038', lw: 0.8, e: 1.6 });
  line(g, ROOTS, '#1a1430', 3); line(g, ROOTS, '#c0b8dc', 1.3);
  for (const [px, py] of [[-12, -25], [5, -23], [14, -11], [10, 9], [-1, -10]]) shape(g, `E${px} ${py} 2.9 2.9`, '#5ad8ff', { hi: '#ffffff', lo: '#1a5ac0', lw: 0.6, rim: 0.9 });
  if (s > 0) { shape(g, 'E4 30 6.4 6.4', '#ffd86a', { lw: 0.8 }); for (let i = 0; i < 8; i++) { const b = i / 8 * TAU; line(g, `M${4 + cos(b) * 7.6} ${30 + sin(b) * 7.6}L${4 + cos(b) * 10.4} ${30 + sin(b) * 10.4}`, '#ffd86a', 1.2); } }
  else shape(g, 'M8 23Q-4 23 -3 31Q-2 38 8 38Q2 34 2 30.6Q2 26 8 23Z', '#dfe6ff', { lw: 0.8 });
  shape(g, 'E-17.4 8 2.4 2.4', '#ffc83a', { lw: 0.6 });
}, 4);
const frame = () => spr('tgF', 126, 128, (g) => {
  shape(g, 'M-54 60L-54 -30Q-50 -58 0 -60Q50 -58 54 -30L54 60L42 60L42 -24Q38 -46 0 -48Q-38 -46 -42 -24L-42 60Z', '#8a849e', { hi: '#ece6f8', lo: '#2e2846', line: '#120e22', lw: 1.5, e: 2.6 });
  for (let i = 0; i < 13; i++) { const b = PI + (i / 12) * PI, px = cos(b) * 48, py = -25 + sin(b) * 29; line(g, `M${px * 0.89} ${py * 0.96 + 0.5}L${px * 1.1} ${py * 1.03 - 1}`, '#1a1430', 0.9, 0.7); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) line(g, `M${s * 42} ${-12 + i * 12}L${s * 54} ${-12 + i * 12}`, '#1a1430', 0.9, 0.7);
  shape(g, 'E0 -52 9 9', '#5a5478', { lw: 1 }); shape(g, starD(0, -52, 6.8), '#5ad8ff', { hi: '#ffffff', lo: '#1a5ac0', lw: 0.7, rim: 0.9 }); shape(g, 'R-62 55 124 8 2', '#6a6484', { lw: 1.1, e: 1.6 });
}, 4);
const inside = () => spr('tgI', 88, 100, (g) => {
  g.beginPath(); g.moveTo(-42, 49); g.lineTo(-42, -24); g.quadraticCurveTo(-38, -46, 0, -48); g.quadraticCurveTo(38, -46, 42, -24); g.lineTo(42, 49); g.closePath(); g.clip();
  const gr = g.createRadialGradient(0, 0, 2, 0, 0, 58); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, '#c8fbff'); gr.addColorStop(0.6, '#2a8ae8'); gr.addColorStop(1, '#0a0a4a'); g.fillStyle = gr; g.fillRect(-44, -50, 88, 100);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 40; i++) { const v = i / 40, b = k * TAU / 3 + v * 6, r = 3 + v * 50; g.globalAlpha = 1 - v * 0.5; g.fillStyle = i % 2 ? '#ffffff' : '#ffe9a0'; g.beginPath(); g.arc(cos(b) * r, sin(b) * r, 1.6 - v * 0.8, 0, TAU); g.fill(); }
});
const seal = () => spr('tgS', 180, 180, (g) => {
  const col = '#5ae0ff'; glow(g, 0, 0, 88, '#2a8aff', 0.35);
  for (const [r, w] of [[84, 2.6], [77, 1], [50, 1.8], [22, 1.8]]) line(g, `E0 0 ${r} ${r}`, col, w);
  line(g, starD(0, 0, 77, 3, 0.5), '#ffffff', 1.6); line(g, starD(0, 0, 77, 3, 0.5, PI / 2), col, 1.6); line(g, 'M-54 -54L54 -54L54 54L-54 54Z', col, 1);
  for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + PI / 6; line(g, `E${cos(b) * 63} ${sin(b) * 63} 9 9`, '#ffffff', 1.2); }
  for (let i = 0; i < 40; i++) { g.save(); g.rotate(i / 40 * TAU); line(g, i % 2 ? 'M79 -1.4L82 1.4' : 'M79 0L82 0', '#ffffff', 0.9); g.restore(); }
}, 2.6);
// つき出る 岩の 柱（青い 錬成の すじ つき）
const pillar = (v) => spr(`tgP${v}`, 40, 110, (g) => {
  const c0 = ['#a89a8a', '#8a8aa8', '#b8a078'][v], ln = '#1e1428';
  shape(g, 'M-14 54L-13 -30L-3 -52L8 -34L14 54Z', c0, { hi: '#fff2dc', lo: '#3a2a48', line: ln, lw: 1.2, e: 2.2, h: 1 }); fill(g, 'M-3 -52L8 -34L14 54L2 54L0 -30Z', '#1a1034', 0.3); line(g, 'M-3 -52L0 -30L2 54M-13 -30L0 -30L8 -34', ln, 0.9, 0.8);
  for (let i = 0; i < 4; i++) line(g, `M-12 ${-12 + i * 17}L-1 ${-9 + i * 17}M3 ${-4 + i * 17}L12 ${-8 + i * 17}`, ln, 0.8, 0.5);
  line(g, 'M-9 44L-6 26L-10 8M7 40L5 20L9 4', '#5ae0ff', 1.2, 0.95); glow(g, -6, 26, 9, '#5ae0ff', 0.8);
}, 4);
const truth = {
  charge: { color: '#5ae0ff', color2: '#ffffff' }, sfx: 'ax_o12_truth', allyFx: 'quake', pal: 'void', rich: ['#5ae0ff', '#ffffff', '#ffd86a'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, DY = 54;
    const rocks = Array.from({ length: 15 }, (_, i) => ({ x: C.x + (i - 7) * (c.n > 1 ? 18.5 : 14) + (hash(i) - 0.5) * 6, r: (i - 7) * 0.055 + (hash(i * 3) - 0.5) * 0.12, s: 0.72 + hash(i * 7) * 0.42 - Math.abs(i - 7) * 0.02, v: i % 3, d: Math.abs(i - 7) * 13, front: i % 4 === 1 }));
    const drawRock = (x, r, t) => {
      const u = back(seg(t - hit + 90 - r.d, 0, 170)) * (1 - easeIn(seg(t, L - 480, L - 200)));
      if (u <= 0.01) return;
      const hh = 104 * r.s;
      x.save(); x.beginPath(); x.rect(-8, -8, W + 16, (r.front ? 146 : 124) + 8); x.clip();
      put(x, pillar(r.v), r.x, (r.front ? 208 : 122) - hh * u + hh / 2, { s: r.s, r: r.r });
      x.restore();
    };
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 240, L - 340, L - 20);
      backdrop(x, 'truth', a, (g) => {
        // はてしない 青白い 空間
        skyFill(g, [[0, '#0e0c30'], [0.4, '#2e3c7a'], [0.68, '#8aa8d8']]);
        for (let i = 0; i < 40; i++) { const px = hash(i * 3) * 270 - 6, py = 6 + hash(i * 7) * 74; line(g, `M${px} ${py}L${px + 8 + hash(i) * 30} ${py}`, '#dfeaff', 0.7, 0.3); fill(g, `M${px} ${py + 8}L${px + 3} ${py + 4}L${px + 6} ${py + 8}L${px + 3} ${py + 13}Z`, '#8ab0e8', 0.25 + hash(i * 9) * 0.35); }
        glow(g, 128, 60, 110, '#bfe0ff', 0.45); ground(g, 100, '#8a8ab0', '#1e1c40', { lines: '#3a3a7a', la: 0.5 });
      });
      // 足もとの 錬成陣
      const m = env(t, 40, 300, hit + 100, hit + 380) * a;
      if (m > 0) { x.save(); x.translate(C.x, 121); x.scale(1, 0.24); put(x, seal(), 0, 0, { s: 0.6 + 0.62 * easeOut(seg(t, 40, 380)), r: t / 900, a: m }); x.restore(); }
      // とびら
      const u = back(seg(t, 90, 340)), gone = seg(t, hit + 60, hit + 340), da = Math.min(1, u) * (1 - gone) * a;
      if (da > 0) {
        const op = easeInOut(seg(t, 440, 860)), y = DY + (1 - u) * 70, s = 0.86 + gone * 0.2;
        glow(x, 128, y, 80, '#5ae0ff', da * (0.35 + op * 0.3));
        put(x, inside(), 128, y - 0.5, { s, a: da });
        for (const k of [-1, 1]) put(x, leaf(k), 128 + k * s * lerp(21, 40, op), y, { s, sx: Math.max(0.09, 1 - op * 0.9), a: da });
        put(x, frame(), 128, y - 1, { s, a: da });
        if (op > 0) { rays(x, 128, y, 60 + op * 100, '#bff4ff', da * op * 0.85, { r: t / 1700, n: 22 }); glow(x, 128, y, 20 + op * 30, '#ffffff', da * op * 0.6); }
      }
      for (const r of rocks) if (!r.front) drawRock(x, r, t);
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit;
      // とびらから 地面へ 走る 青い いなずま
      const b = env(t, 560, 680, hit - 40, hit + 140);
      if (b > 0) for (let i = 0; i < 6; i++) {
        const sd = Math.floor(t / 65) * 11 + i * 17, ex = C.x + (i - 2.5) * (c.n > 1 ? 44 : 30), q = [];
        for (let k = 0; k <= 8; k++) { const v = k / 8; q.push([lerp(128, ex, v) + (hash(sd + k) - 0.5) * 24 * sin(v * PI), lerp(DY + 10, 122, v) + (hash(sd + k * 5) - 0.5) * 10 * sin(v * PI)]); }
        ribbon(x, q, 5, ['#2a7aff', '#8af0ff', '#ffffff'], b, { prof: (v) => 1 - v * 0.55 }); glow(x, ex, 121, 13, '#8af0ff', b);
      }
      for (const r of rocks) if (r.front) drawRock(x, r, t);
      if (h >= 0) {
        const u = seg(h, 0, 540), e = easeOut(u);
        glow(x, C.x, 116, 40 + e * 90, '#7ae8ff', (1 - u) * 0.7); ring(x, C.x, 122, 20 + e * 170, '#aef4ff', 1 - u, { sy: 0.24 });
        for (let i = 0; i < 12; i++) smoke(x, C.x + (i - 5.5) * (18 + e * 5), 128 - e * 12 - hash(i) * 8, 8 + e * 10, '#b0a4b8', (1 - u) * 0.75, i);
      }
      hits(x, c, t, hit, { color: '#6ae4ff', r: 28 });
      scatter(t, hit - 40, L - hit + 20, 34, C.x, C.y + 14, { v: 250, up: 210, g: 420, seed: 53 }, (px, py, k, i, sp) => put(x, spr(`tgR${i % 3}`, 14, 14, (g) => shape(g, ['M-5 -2L-1 -6L5 -3L4 4L-3 5Z', 'M-4 -4L4 -5L6 2L0 6L-5 3Z', 'M-6 0L-1 -5L5 -1L2 5L-4 4Z'][i % 3], ['#a89a8a', '#8a8aa8', '#b8a078'][i % 3], { rim: 0.7 })), px, py, { s: 0.45 + hash(i) * 0.8, r: sp, a: 1 - k ** 3 }));
      bless(x, t, hit + 100, L - hit - 120, '#7ae4ff', (g, px, py, k, i) => put(g, spr('tgH', 14, 15, (q) => shape(q, 'M0 -6L5.2 -3L5.2 3L0 6L-5.2 3L-5.2 -3Z', '#6ad8ff', { rim: 0.9, lw: 0.6 })), px, py, { a: k, s: 0.9, r: t / 700 + i }));
    });
    c.k.shake(420, 0.8, 440); c.k.shake(560, 4, hit - 60);
  },
};

// ═════════════ 八竜・同時しょうかん ═════════════
// 8ひき それぞれ ちがう 色の 火竜 [からだ, はら, たてがみ, まわりの 光]
const FLAME = [
  ['#e8301a', '#ffe0a0', '#ff9a2a', '#ff5a2a'], ['#ff8a1a', '#fff2c0', '#ffd83a', '#ffb03a'], ['#f0c020', '#fffbe0', '#ff8a2a', '#ffe06a'], ['#d8206a', '#ffe0e8', '#ff8ac0', '#ff5aa0'],
  ['#8a3ae0', '#f0dcff', '#d08aff', '#b06aff'], ['#2a6af0', '#dff2ff', '#7ae0ff', '#5a9aff'], ['#1aa88a', '#e4ffe8', '#9affc0', '#4affb0'], ['#e8e8f8', '#ffffff', '#ffc88a', '#ffe8c0'],
].map(([col, belly, mane, gl], i) => ({ key: `rk${i}`, c: col, belly, mane, horn: '#fff2d8', eye: i === 0 || i === 3 ? '#ffe83a' : '#ff3a2a', glow: gl, line: mixHex(col, '#1a0410', 0.8) }));
const rekka = {
  charge: { color: '#ff7a2a', color2: '#ffe08a' }, sfx: 'ax_o12_rekka', allyFx: 'fire', pal: 'fire', rich: ['#ffd23a', '#ff6a1a', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    // 地面の 印から 左右に ひろがり、空から まいもどる 8本の 道
    const roads = FLAME.map((_, i) => { const k = (i - 3.5) / 3.5, s = Math.sign(k), p = c.targets[Math.floor((i * c.n) / 8)]; return curve([128 + k * 60, 170], [128 + k * 196, 96 - (i % 2) * 34], [128 + k * 128 - s * 20, -34 + (i % 3) * 14], [p.x + k * 10, p.y + 2], 34); });
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 240, L - 340, L - 20);
      backdrop(x, 'rekka', a, (g) => {
        skyFill(g, [[0, '#120416'], [0.4, '#4a0a1e'], [0.62, '#d8401a'], [0.68, '#ffc05a']]);
        glow(g, 128, 38, 74, '#ff7a2a', 0.7); shape(g, 'E128 38 26 26', '#ffb05a', { hi: '#fff2c0', lo: '#e0401a', line: '#ffe0a0', lw: 0.6, rim: 0.3, in: 0.1 });
        fill(g, 'M-8 104L-8 74L14 60L30 76L52 48L62 50L92 90L128 96L170 88L196 44L208 42L232 78L248 66L264 80L264 104Z', '#2a0814');
        for (const [px, py] of [[57, 49], [202, 43]]) { // 火山
          glow(g, px, py, 24, '#ff6a1a', 1); line(g, `M${px} ${py}Q${px - 4} ${py + 14} ${px + 4} ${py + 26}Q${px} ${py + 38} ${px + 9} ${py + 50}`, '#ffb03a', 2.2); line(g, `M${px} ${py}Q${px - 4} ${py + 14} ${px + 4} ${py + 26}`, '#fff2b0', 0.9);
          for (let i = 0; i < 9; i++) { const q = i / 9; g.fillStyle = 'rgba(70,20,40,0.35)'; g.beginPath(); g.arc(px + sin(i) * 6 + q * 16, py - 6 - q * 40, 6 + q * 12, 0, TAU); g.fill(); }
        }
        ground(g, 101, '#6a1a1a', '#14040c');
        for (let i = 0; i < 16; i++) { let px = hash(i * 3) * 260, py = 106 + hash(i * 7) * 38, d = `M${px} ${py}`; for (let k = 0; k < 4; k++) { px += (hash(i * 5 + k) - 0.4) * 24; py += (hash(i * 9 + k) - 0.5) * 7; d += `L${px} ${py}`; } line(g, d, '#ff6a1a', 1.8, 0.8); line(g, d, '#ffe07a', 0.7, 0.9); }
        g.save(); g.translate(128, 124); g.scale(1, 0.22); glow(g, 0, 0, 120, '#ff8a2a', 0.6); g.restore();
      });
      // 地面の 炎の 輪・八つの 印
      const m = env(t, 40, 260, hit + 60, hit + 340) * a;
      if (m > 0) {
        ring(x, 128, 124, 112 * easeOut(seg(t, 40, 360)), '#ffb03a', m, { sy: 0.22 }); ring(x, 128, 124, 86 * easeOut(seg(t, 80, 400)), '#ff6a2a', m, { sy: 0.22 });
        for (let i = 0; i < 8; i++) { const b = i / 8 * TAU + t / 1100, px = 128 + cos(b) * 99, py = 124 + sin(b) * 21.8, u = seg(t, 90 + i * 30, 240 + i * 30) * m; if (u > 0) { glow(x, px, py, 14, FLAME[i].glow, u); fire(x, px, py + 2, 12, 20 * u, t + i * 70, u, { n: 2, seed: i, cols: [FLAME[i].c, FLAME[i].mane, '#ffffff'] }); } }
      }
      const w = env(t, 200, 460, hit + 240, hit + 560) * a;
      if (w > 0) for (let i = 0; i < 6; i++) fire(x, i * 51, 104, 60, (24 + hash(i) * 18) * w, t + i * 120, w * 0.75, { seed: i, n: 4, cols: ['#c81a0a', '#ff8a1a', '#ffe07a'] });
    }, { under: true });
    const pack = (x, t, set) => {
      const da = 1 - seg(t - hit, 30, 230);
      if (da <= 0) return;
      for (const i of set) { const t0 = 90 + (i % 4) * 46 + (i > 3 ? 20 : 0), u = easeInOut(seg(t, t0, hit + (i % 3) * 10)); if (u > 0.03) dragon(x, crawl(roads[i], Math.max(0, u - 0.6), u, 5, 1.5, -t / 85 + i * 1.3, 20), 14, FLAME[i], { a: da }); }
    };
    scene(fx, hit + 240, (x, t) => pack(x, t, [1, 6, 3, 4]), { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit;
      pack(x, t, [0, 7, 2, 5]);
      if (h >= -30) {
        // 八色の 火柱
        const f = env(h, -30, 90, 260, 620), wd = c.n > 1 ? 172 : 74, u = seg(h, 0, 560), e = easeOut(u);
        if (f > 0) { glow(x, C.x, C.y, wd * 0.6, '#ff8a2a', f * 0.5); fire(x, C.x, 136, wd * 1.25, 150 * f, t, f * lerp(0.92, 0.45, seg(h, 60, 260)), { seed: 5, n: 7 }); for (let i = 0; i < 8; i++) fire(x, C.x + (i - 3.5) * wd / 7, 138, wd / 5, (126 - Math.abs(i - 3.5) * 12) * f, t + i * 60, f * lerp(0.85, 0.4, seg(h, 60, 260)), { n: 2, seed: i * 1.7, cols: [FLAME[i].c, FLAME[i].glow, FLAME[i].mane] }); }
        if (h >= 0) { ring(x, C.x, 124, 20 + e * 172, '#ffb03a', 1 - u, { sy: 0.24 }); ring(x, C.x, C.y, 14 + e * 124, '#fff0b0', (1 - u) * 0.9, { sy: 0.85 }); flare(x, C.x, C.y, 26 + e * 48, '#ff7a1a', '#fffbd0', (1 - u) ** 1.4 * 0.9, { n: 8 }); }
      }
      hits(x, c, t, hit, { color: '#ff9a2a', r: 28 });
      // 追い打ちの 小さな 火竜 4ひき
      for (let k = 0; k < 4; k++) {
        const v = (t - hit - 20 - k * 120) / 400, P = FLAME[(k * 3 + 1) % 8], p = c.targets[(k * 2 + 1) % c.n], s = k % 2 ? 1 : -1;
        if (v <= 0 || v >= 1) continue;
        const e = easeInOut(Math.min(1, v * 1.7));
        dragon(x, crawl(curve([p.x + s * 90, 150], [p.x + s * 80, 40], [p.x + s * 10, 20], [p.x, p.y + 2], 18), Math.max(0, e - 0.6), e, 3, 1.2, -t / 60, 14), 8.4, P, { a: 1 - seg(v, 0.62, 1) });
        if (v > 0.58) flare(x, p.x, p.y, 8 + (v - 0.58) * 48, P.glow, '#ffffff', (1 - v) * 2.2, { n: 9, seed: k + 1 });
      }
      for (let i = 0; i < 40; i++) { const u = (t / 900 + hash(i)) % 1, q = env(t, 160, 400, L - 400, L - 80) * sin(u * PI); if (q > 0.02) fill(x, `E${(hash(i * 3) * W + sin(u * 8 + i) * 7).toFixed(1)} ${(144 - u * 130).toFixed(1)} 1.1 1.5`, i % 3 ? '#ffb03a' : '#fff2b0', q); }
      bless(x, t, hit + 120, L - hit - 140, '#ffa04a', (g, px, py, k, i) => put(g, spr(`rkf${i % 2}`, 11, 14, (q) => shape(q, 'M0 -6Q5 0 4 3Q3 6 0 6Q-3 6 -4 3Q-5 1 -2 -1Q-1 -3 0 -6Z', i % 2 ? '#ffb03a' : '#8af0a0', { hi: '#ffffff', lw: 0.5, rim: 0.8 })), px, py, { a: k, s: 0.95 }));
    });
    c.k.shake(560, 1, 240); c.k.shake(560, 4, hit);
  },
};

export const AX_O12_F = { ox_o12_stream: streamer, ox_o12_truth: truth, ox_o12_rekka: rekka };
void H;
