// 第137回 G（o12）: 守りの神「大結界」・トリプルフェイス「トリプル・ジャスティス」・総理大臣「日本列島大号令」・ゲームの神「パーフェクトクリア」
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex,
  spr, put, shape, fill, line, starD, heartD, glow, rays, flare, ring, smoke, ribbon,
  backdrop, skyFill, stars, ground, scene, hits, bless, scatter,
} from './axfx-o12-kit.js';

// ═════════════ 守りの神の大結界 ═════════════
const bigShield = () => spr('ggS', 104, 124, (g) => {
  shape(g, 'M0 -58Q24 -46 48 -48Q52 6 30 34Q16 50 0 60Q-16 50 -30 34Q-52 6 -48 -48Q-24 -46 0 -58Z', '#f0b83a', { hi: '#fff6c0', lo: '#8a4a14', lw: 1.6, e: 2.4 });
  shape(g, 'M0 -48Q20 -38 40 -40Q43 4 24 28Q12 42 0 50Q-12 42 -24 28Q-43 4 -40 -40Q-20 -38 0 -48Z', '#3a6ae0', { hi: '#a8d8ff', lo: '#141a6a', lw: 1.2, e: 2 });
  fill(g, 'M0 -48Q20 -38 40 -40Q43 4 24 28Q12 42 0 50Z', '#7ab8ff', 0.28);
  line(g, 'M0 -47L0 49M-41 -8Q0 2 41 -8', '#ffe08a', 3.4); line(g, 'M0 -47L0 49M-41 -8Q0 2 41 -8', '#fffbe0', 1.2);
  // まん中の 紋章（星 と きずなの 輪）
  shape(g, 'E0 -4 19 19', '#fff2c8', { lo: '#c0782a', lw: 1.2, e: 1.6 }); shape(g, 'E0 -4 14 14', '#2a4ac0', { lo: '#10145a' });
  shape(g, starD(0, -4, 13), '#ffd83a', { hi: '#ffffff', lo: '#d07a1a', rim: 0.9, e: 1.3 });
  for (const [px, py] of [[0, -53], [-43, -43], [43, -43], [-37, 14], [37, 14], [0, 53]]) { shape(g, `E${px} ${py} 3.6 3.6`, '#ff5a8a', { hi: '#ffd8e8', lo: '#7a1040', rim: 0.9 }); }
  for (const s of [-1, 1]) line(g, `M${s * 10} 14Q${s * 24} 12 ${s * 28} -2M${s * 12} -28Q${s * 26} -30 ${s * 32} -20`, '#bfe0ff', 1.3, 0.8);
}, 4);
// つばさ（右）
const wing = () => spr('ggW', 96, 96, (g) => {
  for (let k = 2; k >= 0; k--) for (let i = 0; i < 7; i++) {
    const L = (62 - i * 6) * (1 - k * 0.24), b = -1.05 + i * 0.27 + k * 0.05;
    g.save(); g.translate(-40, 18); g.rotate(b);
    shape(g, `M0 -3Q${L * 0.6} -8 ${L} 0Q${L * 0.6} 6 0 4Z`, k === 2 ? '#e8f2ff' : k === 1 ? '#ffffff' : '#fff2cc', { lo: '#9ab0e8', line: '#5a6ab0', lw: 0.8, e: 1.2 });
    line(g, `M4 0L${L * 0.86} 0`, '#a8b8e8', 0.6, 0.8);
    g.restore();
  }
}, 3.4);
const hexSpr = () => spr('ggH', 28, 28, (g) => {
  let d = ''; for (let i = 0; i < 6; i++) d += `${i ? 'L' : 'M'}${(cos(i * PI / 3) * 12.6).toFixed(2)} ${(sin(i * PI / 3) * 12.6).toFixed(2)}`; d += 'Z';
  const gr = g.createRadialGradient(0, 0, 2, 0, 0, 13); gr.addColorStop(0, 'rgba(120,200,255,0.06)'); gr.addColorStop(0.7, 'rgba(120,210,255,0.3)'); gr.addColorStop(1, 'rgba(255,250,200,0.85)');
  g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(cos(i * PI / 3) * 12.6, sin(i * PI / 3) * 12.6); g.closePath(); g.fill(); line(g, d, '#fff6c8', 1.1);
}, 4);
const HEX = [];
for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) HEX.push([i * 19.8, j * 22.8 + (i & 1 ? 11.4 : 0)]);

const guard = {
  charge: { color: '#ffe08a', color2: '#ffffff' }, sfx: 'ax_o12_guard', allyFx: 'light', pal: 'holy', rich: ['#ffffff', '#ffe08a', '#9ad8ff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      backdrop(x, 'guard', env(t, 0, 240, L - 340, L - 20), (g) => {
        skyFill(g, [[0, '#0a1450'], [0.3, '#24449a'], [0.55, '#8a6ac0'], [0.64, '#f0a878']]);
        glow(g, 128, 6, 120, '#ffe09a', 0.55); rays(g, 128, -10, 210, '#ffe9a8', 0.4, { n: 20 });
        // 雲の 階段
        for (let i = 0; i < 60; i++) { const k = i / 60, px = hash(i) * 280 - 12, py = 58 + k * 26 + hash(i * 3) * 8, r = 8 + k * 12; g.fillStyle = mixHex('#c88ab8', '#ffe0c0', hash(i * 7)); g.globalAlpha = 0.85; g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); g.fillStyle = '#b8b0e0'; g.globalAlpha = 0.25; g.beginPath(); g.arc(px + 1, py + r * 0.4, r * 0.8, 0, TAU); g.fill(); }
        g.globalAlpha = 1; ground(g, 96, '#a890c8', '#2a2a6a', { lines: '#ffe9b0', la: 0.45 });
        // 神殿の 柱
        for (const px of [10, 40, 216, 246]) { shape(g, `R${px - 7} 22 14 82 1`, '#f4ecff', { h: 1, lo: '#7a78c0' }); for (let k = -2; k <= 2; k++) line(g, `M${px + k * 2.6} 30L${px + k * 2.6} 100`, '#8a88c8', 0.7, 0.6); shape(g, `R${px - 10} 18 20 7 2`, '#ffe6a0'); shape(g, `R${px - 10} 100 20 7 2`, '#ffe6a0'); }
      });
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, L - 280, L - 20);
      const down = easeOut(seg(t, 90, 480)), push = easeIn(seg(t, hit - 130, hit)), gone = seg(h, 0, 260);
      const sy = lerp(-90, 58, down) + push * (C.y - 66), s = lerp(0.72, 0.86, down) + push * 0.4 + gone * 0.5;
      // 結界の 六角が まん中から 外へ ならぶ
      const w1 = seg(t, 440, hit - 60) * 190;
      for (const [hx, hy] of HEX) {
        const d = Math.hypot(hx, hy * 1.3), on = clamp01((w1 - d) / 26);
        if (on <= 0) continue;
        const wv = h >= 0 ? Math.max(0, 1 - Math.abs(d - h * 0.42) / 34) : 0.35 + 0.35 * Math.max(0, 1 - Math.abs(w1 - d) / 40);
        const a = (h >= 0 ? wv * 1.0 + 0.16 : 0.55 * on + wv * 0.4) * out;
        put(x, hexSpr(), 128 + hx, 74 + hy, { a, s: back(on) * 0.98, add: wv > 0.5 });
      }
      // つばさ と たて
      if (gone < 1) {
        const a = (1 - gone) * Math.min(1, down * 3);
        glow(x, 128, sy, 90, '#ffd27a', a * 0.5);
        rays(x, 128, sy, 116, '#fff2b0', a * (0.4 + push * 0.5), { r: t / 1600, n: 18 });
        const f = back(seg(t, 300, 560)), fl = sin(t / 130) * 0.05;
        for (const k of [-1, 1]) put(x, wing(), 128 + k * (80 * s * lerp(0.5, 1, f)), sy - 10, { sx: k, s: s * lerp(0.4, 1.02, f), r: k * (fl + (1 - f) * 0.9), a });
        put(x, bigShield(), 128, sy, { s, a });
        const sh = (t - 520) / 260;
        if (sh > 0 && sh < 1) { glow(x, 128 - 46 + sh * 92, sy - 30 + sh * 40, 22, '#ffffff', sin(sh * PI)); flare(x, 128 - 38, sy - 40, 12 * sin(sh * PI) + 2, '#fff2b0', '#ffffff', sin(sh * PI), { n: 4 }); }
      }
      if (h >= 0) {
        const u = seg(h, 0, 540), e = easeOut(u);
        glow(x, C.x, C.y, 40 + e * 70, '#ffd98a', (1 - u) * 0.6);
        ring(x, C.x, C.y, 16 + e * 150, '#ffe08a', 1 - u, { sy: 0.7 }); ring(x, C.x, 122, 20 + e * 170, '#9ad8ff', 1 - u, { sy: 0.24 });
        rays(x, C.x, C.y, 50 + e * 90, '#ffe9b0', (1 - u) * 0.6, { n: 16, seed: 3 });
      }
      hits(x, c, t, hit, { color: '#ffd86a', r: 30, n: 8 });
      bless(x, t, hit + 80, L - hit - 100, '#ffe08a', (g, px, py, k, i) => put(g, spr(`ggb${i % 2}`, 12, 12, (q) => (i % 2 ? shape(q, 'M0 -5L4.5 -3Q5 2 0 5.4Q-5 2 -4.5 -3Z', '#6ab0ff', { rim: 0.8 }) : shape(q, 'M-1.6 -5L1.6 -5L1.6 -1.6L5 -1.6L5 1.6L1.6 1.6L1.6 5L-1.6 5L-1.6 1.6L-5 1.6L-5 -1.6L-1.6 -1.6Z', '#8af0a0', { rim: 0.8 }))), px, py, { a: k, s: 1.1 }));
      scatter(t, hit, L - hit, 22, C.x, C.y, { v: 240, up: 40, g: 70, seed: 3 }, (px, py, k, i, sp) => put(x, spr('ggF', 14, 6, (g) => shape(g, 'M-6 0Q0 -4 6 0Q0 2.6 -6 0Z', '#ffffff', { lo: '#a8b8f0', line: '#7a88c8', lw: 0.4 })), px, py, { r: sp * 0.4 + i, a: 1 - k }));
    });
    c.k.shake(420, 3, hit);
  },
};

// ═════════════ トリプル・ジャスティス ═════════════
// 1人の 男が もつ 3つの 顔（どれも この ゲームの 人。ぼうし・服・持ち物で ちがいが わかる）
const FACES = [
  { bg: ['#0a2a5a', '#2a8ad8', '#b8ecff'], coat: '#8a6a48', tie: '#3a8ad8', glow: '#6ac8ff' },
  { bg: ['#14061e', '#5a1a7a', '#d06aff'], coat: '#221a30', tie: '#a03ad0', glow: '#c86aff' },
  { bg: ['#4a1206', '#d86a1a', '#ffe08a'], coat: '#2a3f7a', tie: '#1a2448', glow: '#ffd23a' },
];
const portrait = (k) => spr(`tfP${k}`, 108, 190, (g) => {
  const F = FACES[k], skin = k === 1 ? '#e8c8c8' : '#ffdcb8', sk = { lo: k === 1 ? '#7a5a8a' : '#e0a080', line: '#4a2030', lw: 1, e: 1.5 };
  g.translate(0, 6);
  shape(g, 'M-50 100Q-52 26 -18 18L0 26L18 18Q52 26 50 100Z', F.coat, { lw: 1.2, e: 2 });
  shape(g, 'M-9 14L-13 21L0 40L13 21L9 14Z', '#f4f4ff', { lw: 0.8 }); shape(g, 'M-3 24L3 24L4.4 44L0 50L-4.4 44Z', F.tie, { lw: 0.8 });
  shape(g, 'M-8 6L-8 17L0 26L8 17L8 6Z', skin, sk);
  shape(g, 'M-20 16L-6 24L-12 40L-26 24ZM20 16L6 24L12 40L26 24Z', mixHex(F.coat, '#ffffff', 0.12), { lw: 1, e: 1.5 });
  shape(g, 'E-17.5 -7 3 4.6E17.5 -7 3 4.6', skin, sk);
  shape(g, 'M-17 -16Q-18 4 -10 11Q0 19 10 11Q18 4 17 -16Q14 -30 0 -30Q-14 -30 -17 -16Z', skin, sk);
  // かみ
  shape(g, 'M-19 -4Q-23 -28 -8 -34Q8 -40 18 -28Q23 -18 19 -4Q17 -12 13 -17Q10 -12 6 -18Q0 -11 -6 -18Q-9 -12 -14 -17Q-17 -11 -19 -4Z', '#5a6a8a', { hi: '#b8d0e8', lo: '#1e2848', lw: 1, e: 1.6 });
  // 目・まゆ・口
  for (const s of [-1, 1]) { fill(g, `M${s * 3.4} -5Q${s * 7.6} -9.6 ${s * 12.6} -6Q${s * 8} -2.6 ${s * 3.4} -5Z`, '#ffffff'); fill(g, `E${s * 7.6} -5.6 2 2.3`, ['#2a7ac0', '#a02ae0', '#b06a1a'][k]); fill(g, `E${s * 7.6 - 0.7} -6.4 0.7 0.7`, '#ffffff'); line(g, `M${s * 3} -6Q${s * 7.6} -10 ${s * 13} -6.4`, '#2a1428', 1.2); line(g, `M${s * 2.6} -11.6Q${s * 8} -14.4 ${s * 13.6} -11`, '#2e3a5e', 1.6); }
  line(g, 'M0 -3L-1.6 2L0.6 2.4', '#a05a50', 0.8, 0.8); line(g, k === 2 ? 'M-5 7.4Q0 9 5 7.4' : 'M-5 7Q1 10 6.6 5.6', '#7a2a30', 1.2);
  if (k === 0) { // 探てい: つばの ある ぼうし・大きな 虫めがね
    shape(g, 'M-29 -20Q0 -32 29 -20Q31 -15 25 -15Q0 -25 -25 -15Q-31 -15 -29 -20Z', '#a07a4a', { lw: 1.1, e: 1.6 }); shape(g, 'M-17 -22Q-18 -42 -5 -40Q0 -37 5 -40Q18 -42 17 -22Q0 -29 -17 -22Z', '#b88a54', { lw: 1.1, e: 1.6 }); line(g, 'M-17 -25Q0 -32 17 -25', '#3a5a9a', 3.4);
    line(g, 'M26 38L38 54', '#3a2010', 6); line(g, 'M26 38L38 54', '#a0602a', 4); fill(g, 'E17 25 13 13', '#c8f0ff', 0.55); line(g, 'E17 25 13.4 13.4', '#5a3a08', 4.4); line(g, 'E17 25 13.4 13.4', '#ffd86a', 2.8); line(g, 'M9 22Q11 15 18 14.4', '#ffffff', 1.6, 0.9);
  } else if (k === 1) { // なぞの 組織: 黒い ぼうし・半分の 仮面・立てた えり
    shape(g, 'M-32 -20Q0 -34 32 -20Q34 -15 27 -15Q0 -26 -27 -15Q-34 -15 -32 -20Z', '#2a2038', { lw: 1.1, e: 1.6 }); shape(g, 'M-17 -22L-15 -44Q0 -48 15 -44L17 -22Q0 -29 -17 -22Z', '#362a4a', { lw: 1.1, e: 1.6 }); line(g, 'M-17 -26Q0 -33 17 -26', '#a03ad0', 3);
    fill(g, 'M-18 -16Q0 -24 18 -16L18 -8Q0 -16 -18 -8Z', '#0a0414', 0.5);
    shape(g, 'M0 -12Q9 -15 18 -11Q18 0 11 3Q4 1 0 -2Z', '#f0e8ff', { lo: '#7a5ac0', lw: 0.9 }); fill(g, 'M4 -5Q8 -9 13 -6Q9 -2 4 -5Z', '#ff3a6a');
    shape(g, 'M-34 34L-24 6L-8 24L-12 40ZM34 34L24 6L8 24L12 40Z', '#3a2a54', { lw: 1.1, e: 1.7 });
  } else { // 警察: 金の 星の ついた ぼうし・むねの 星
    shape(g, 'M-24 -24Q-30 -40 0 -44Q30 -40 24 -24Q0 -33 -24 -24Z', '#34508e', { lw: 1.1, e: 1.7 }); shape(g, 'M-20 -17Q-22 -24 -20 -27Q0 -34 20 -27Q22 -24 20 -17Q0 -24 -20 -17Z', '#1c2c5c', { lw: 1 }); shape(g, 'M-20 -17Q0 -25 20 -17Q16 -11 0 -14Q-16 -11 -20 -17Z', '#14203e', { lw: 1, rim: 0.7 });
    shape(g, starD(0, -34, 7), '#ffd83a', { hi: '#ffffff', lo: '#c07a10', rim: 0.8 }); shape(g, starD(-27, 37, 7.5), '#ffd83a', { hi: '#ffffff', lo: '#c07a10', rim: 0.8 });
    line(g, 'M-40 28L-30 24M40 28L30 24', '#ffd83a', 2.6);
  }
}, 4);
const badge = () => spr('tfB', 80, 80, (g) => {
  let d = ''; for (let i = 0; i < 10; i++) { const b = -PI / 2 + i * PI / 5, q = i % 2 ? 22 : 38; d += `${i ? 'L' : 'M'}${(cos(b) * q).toFixed(1)} ${(sin(b) * q).toFixed(1)}`; }
  shape(g, d + 'Z', '#ffc83a', { hi: '#fffbd0', lo: '#a0560a', lw: 1.6, e: 2.4 }); for (let i = 0; i < 5; i++) { const b = -PI / 2 + i * TAU / 5; shape(g, `E${(cos(b) * 36).toFixed(1)} ${(sin(b) * 36).toFixed(1)} 3.6 3.6`, '#ffe89a'); }
  shape(g, 'E0 0 17 17', '#2a4a9a', { hi: '#9ad0ff', lw: 1.2, e: 1.6 });
  for (let i = 0; i < 3; i++) { const b = -PI / 2 + i * TAU / 3; shape(g, `M0 0L${(cos(b - 0.5) * 12).toFixed(1)} ${(sin(b - 0.5) * 12).toFixed(1)}L${(cos(b) * 15).toFixed(1)} ${(sin(b) * 15).toFixed(1)}L${(cos(b + 0.5) * 12).toFixed(1)} ${(sin(b + 0.5) * 12).toFixed(1)}Z`, ['#6ac8ff', '#c86aff', '#ffd83a'][i], { lw: 0.7 }); }
}, 4);

const triple = {
  charge: { color: '#ffd86a', color2: '#ffffff' }, sfx: 'ax_o12_triple', allyFx: 'claw', pal: 'gold', rich: ['#6ac8ff', '#c86aff', '#ffd83a', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, gap = 200;
    // 3まいの ななめの 絵（左・まん中・右）が かわるがわる 入る
    scene(fx, L, (x, t) => {
      const out = 1 - easeIn(seg(t, L - 320, L - 30));
      FACES.forEach((F, i) => {
        const u = easeOut(seg(t, 60 + i * 150, 260 + i * 150));
        if (u <= 0 || out <= 0) return;
        const dy = (i % 2 ? 1 : -1) * (1 - u) * 170, sk = 22, x0 = -34 + i * 104, wd = 104;
        x.save();
        x.globalAlpha = out;
        x.beginPath(); x.moveTo(x0 + sk, -8 + dy); x.lineTo(x0 + wd + sk + 1, -8 + dy); x.lineTo(x0 + wd - sk + 1, H + 8 + dy); x.lineTo(x0 - sk, H + 8 + dy); x.closePath(); x.clip();
        const cx = x0 + wd / 2, hot = Math.max(0, 1 - Math.abs(t - hit - i * gap) / 160);
        // 背景と 顔を 1まいに まとめて ある
        put(x, spr(`tfAll${i}`, 150, 164, (g) => {
          const gr = g.createLinearGradient(0, -82, 0, 82); gr.addColorStop(0, F.bg[0]); gr.addColorStop(0.55, F.bg[1]); gr.addColorStop(1, F.bg[2]); g.fillStyle = gr; g.fillRect(-75, -82, 150, 164);
          rays(g, 0, -4, 120, F.bg[2], 0.55, { n: 22, seed: i + 3 }); for (let k = 0; k < 14; k++) line(g, `M${-90 + k * 14} 85L${-54 + k * 14} -85`, F.bg[2], 0.8, 0.16);
          glow(g, 0, -16, 60, F.glow, 0.45); put(g, portrait(i), 0, -6);
        }, 3), cx + (1 - u) * 14, H / 2 + dy, {});
        if (hot > 0) glow(x, cx, 56 + dy, 60, F.glow, hot * 0.5);
        x.restore();
        // しきりの 光
        for (const [w, col, a] of [[4.4, '#120820', 1], [1.8, '#ffffff', 1]]) { x.globalAlpha = a * out; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(x0 + wd + sk, -8 + dy); x.lineTo(x0 + wd - sk, H + 8 + dy); x.stroke(); }
      });
    }, { under: true });
    scene(fx, L, (x, t) => {
      // 1. 虫めがねの 光
      const a1 = env(t, hit - 260, hit - 120, hit + 20, hit + 200);
      if (a1 > 0) c.targets.forEach((p) => {
        const mx = lerp(34, p.x - 22, 0.62), my = 34;
        ribbon(x, [[mx, my], [lerp(mx, p.x, 0.5), lerp(my, p.y, 0.5)], [p.x, p.y]], 26, ['#3a9aff', '#a8ecff', '#ffffff'], a1, { prof: (u) => 1 - u * 0.75 });
      });
      if (a1 > 0) { put(x, spr('tfL', 60, 60, (g) => { line(g, 'M14 14L27 27', '#3a2010', 8); line(g, 'M14 14L27 27', '#b06a30', 5.4); const gr = g.createRadialGradient(-6, -8, 1, 0, 0, 19); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(120,210,255,0.55)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.fill(); line(g, 'E0 0 19 19', '#5a3a08', 6); line(g, 'E0 0 19 19', '#ffd86a', 3.8); line(g, 'M-12 -5Q-9 -13 0 -13', '#ffffff', 2, 0.9); }), lerp(30, 58, easeOut(seg(t, hit - 260, hit))), 40, { a: a1, s: 1.15 }); }
      // 2. 黒い 二すじの 斬り
      const t2 = hit + gap;
      for (const k of [-1, 1]) {
        const u = seg(t, t2 - 130 + (k > 0 ? 50 : 0), t2), a = u > 0 ? 1 - seg(t, t2 + 60, t2 + 260) : 0;
        if (a > 0) { const pts = []; const e = easeOut(u); for (let i = 0; i <= 14; i++) { const v = (i / 14) * e; pts.push([C.x + k * lerp(-118, 118, v), lerp(26, 132, v) - sin(v * PI) * 16]); } ribbon(x, pts, 26, ['#12021e', '#8a2ad0', '#f4d8ff'], a, { over: true, prof: (v) => sin(clamp01(v) * PI) ** 0.7 }); }
      }
      // 3. 金の 星の バッジが 落ちる
      const t3 = hit + gap * 2, b = easeIn(seg(t, t3 - 230, t3)), af = 1 - seg(t, t3 + 40, t3 + 320);
      if (b > 0 && af > 0) { const s = lerp(1.7, 0.95, b) + seg(t, t3, t3 + 320) * 0.7; const by = lerp(-40, C.y - 10, b); glow(x, C.x, by, 74 * s, '#ffc83a', af * 0.7); rays(x, C.x, by, 90 * s, '#fff0a0', af * b * 0.9, { r: t / 700 }); put(x, badge(), C.x, by, { s, r: (1 - b) * 3, a: af }); }
      // 3回の 当たり
      const col = ['#4ab8ff', '#b04aff', '#ffc83a'];
      for (let i = 0; i < 3; i++) {
        const h = t - hit - i * gap;
        if (h < 0 || h > 520) continue;
        const u = seg(h, 0, 420);
        ring(x, C.x, C.y, 12 + easeOut(u) * (90 + i * 30), col[i], 1 - u, { sy: 0.8 });
        hits(x, c, t, hit + i * gap, { color: col[i], r: 24 + i * 5, n: 8 + i * 3, ms: 220 });
      }
      const h3 = t - t3;
      if (h3 > 0) { const u = seg(h3, 0, 480); glow(x, C.x, C.y, 50 + u * 80, '#ffe08a', (1 - u) * 0.8); }
      scatter(t, t3, L - t3 + 60, 40, C.x, C.y, { v: 300, up: 60, g: 240, seed: 6 }, (px, py, k, i, sp) => put(x, spr(`tfs${i % 3}`, 10, 10, (g) => shape(g, starD(0, 0, 4.4), col[i % 3], { rim: 0.8 })), px, py, { r: sp, a: 1 - k * k, s: 0.6 + hash(i) * 0.7 }));
    });
    c.k.shake(130, 1.6, hit); c.k.shake(130, 2, hit + gap); c.k.shake(420, 3.4, hit + gap * 2);
  },
};

// ═════════════ 日本列島大号令 ═════════════
// 海岸線（経度・緯度の あらい 点）→ 画面に ねかせて ならべる
const LAND = [
  [140, 41.5, 140.3, 42.3, 139.8, 42.6, 140.5, 43.2, 141.3, 43.3, 141.7, 44.3, 141.7, 45.4, 142.1, 45.4, 142.9, 44.6, 144.3, 44, 145.3, 44.3, 145.1, 43.7, 145.7, 43.3, 144.4, 43, 143.3, 42, 141.8, 42.6, 141, 42.3, 140.9, 41.8],
  [140.9, 41.4, 141.4, 41.3, 141.5, 40.4, 142, 39.6, 141.5, 38.3, 140.9, 38, 141, 37, 140.6, 36.2, 140.8, 35.7, 140.3, 35.1, 139.8, 35, 139.8, 35.6, 139.2, 35.2, 138.8, 34.6, 138.5, 35.1, 138.2, 34.6, 137, 34.6, 136.9, 35, 136.5, 34.6, 136.9, 34.3, 135.8, 33.5, 135.1, 34, 135.1, 34.6, 133.9, 34.5, 132.5, 34.2, 131.8, 34, 130.9, 34, 131, 34.4, 132, 34.9, 132.6, 35.4, 133.4, 35.5, 135.3, 35.7, 136, 35.7, 136.1, 36.3, 136.7, 36.9, 136.8, 37.4, 137.3, 37.5, 137, 36.9, 137.4, 36.8, 138.6, 37.3, 139.4, 38.2, 139.9, 39, 139.9, 40, 140, 40.6, 140.3, 41.1, 140.7, 40.9],
  [132.1, 33.3, 132.7, 33.8, 133.6, 34.1, 134.5, 34, 134.7, 33.6, 134.2, 33.1, 133.5, 33.3, 132.9, 32.6],
  [130.7, 33.8, 131.6, 33.6, 131.9, 33, 131.4, 31.9, 131.1, 31.3, 130.6, 31.2, 130.2, 31.4, 130.2, 32.1, 129.8, 32.7, 129.6, 33.2, 130.2, 33.6],
  [138.2, 37.9, 138.5, 38.3, 138.5, 37.95], [129.2, 28.1, 129.6, 28.5, 129.4, 28], [127.6, 26.1, 128.2, 26.9, 128, 26.4],
];
const TH = -0.66, proj = (lo, la) => { const u = (lo - 137) * 0.8, v = la - 37; const px = u * cos(TH) - v * sin(TH), py = u * sin(TH) + v * cos(TH); return [122 + px * 13.4, 60 - py * 13.4]; };
const ISLES = LAND.map((a) => { let d = ''; for (let i = 0; i < a.length; i += 2) { const [px, py] = proj(a[i], a[i + 1]); d += `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`; } return d + 'Z'; });
// 町の 明かり（北 → 南）
const CITY = [[144.4, 43.1], [142.4, 43.8], [141.4, 43], [143.2, 42.8], [141, 42.5], [140.8, 40.8], [141.2, 39.7], [140.1, 39.7], [140.9, 38.3], [140.3, 38.2], [140.4, 37.4], [139.1, 37.7], [140.1, 36.4], [139.7, 35.8], [139.5, 36.3], [138.6, 35.6], [138.2, 36.6], [137.2, 36.6], [136.7, 36.4], [138.3, 35], [137, 35.2], [136.2, 35.4], [135.5, 34.7], [135.8, 35], [135.6, 34.1], [134.2, 35.3], [134.6, 34.8], [133.2, 35.3], [132.5, 34.5], [133.5, 34.7], [131.5, 34.2], [134, 33.9], [133, 33.4], [130.4, 33.5], [131.4, 33.2], [130.7, 32.8], [131.3, 32], [130.6, 31.6], [129.5, 28.3], [127.9, 26.4]].map(([a, b]) => proj(a, b));
const sunSeal = () => spr('soS', 90, 90, (g) => {
  // 金の 大きな しるし（日の光の 輪 と きずなの 星）
  let d = ''; for (let i = 0; i < 32; i++) { const b = i / 32 * TAU, q = i % 2 ? 34 : 42; d += `${i ? 'L' : 'M'}${(cos(b) * q).toFixed(1)} ${(sin(b) * q).toFixed(1)}`; }
  shape(g, d + 'Z', '#ffc83a', { hi: '#fffbd8', lo: '#c0600a', lw: 1.4, e: 2 });
  shape(g, 'E0 0 29 29', '#ff5a3a', { hi: '#ffc8a0', lo: '#a01020', lw: 1.4, e: 2 }); line(g, 'E0 0 25 25', '#ffe9a0', 1.4);
  shape(g, starD(0, 1, 20, 5, 0.5), '#fff2c0', { hi: '#ffffff', lo: '#ffb03a', lw: 1, e: 1.5 }); shape(g, 'E0 1 6.4 6.4', '#ff7a4a', { lw: 0.8 });
}, 4);

const souri = {
  charge: { color: '#ffd86a', color2: '#ffffff' }, sfx: 'ax_o12_souri', allyFx: 'light', pal: 'gold', rich: ['#ffffff', '#ffe08a', '#ff8a5a'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    const on = (i) => 300 + i * 8.5;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 220, L - 340, L - 20);
      backdrop(x, 'souri', a, (g) => {
        skyFill(g, [[0, '#0a1a4a'], [0.5, '#0e4a8a'], [1, '#062a5a']]);
        // 青い 波の もよう
        for (let r = 0; r < 11; r++) for (let i = -1; i < 14; i++) { const px = i * 20 + (r % 2) * 10, py = 12 + r * 14; for (let k = 3; k > 0; k--) { g.globalAlpha = 0.14; g.strokeStyle = '#8ad8ff'; g.lineWidth = 0.9; g.beginPath(); g.arc(px, py, k * 3.3, PI, TAU); g.stroke(); } }
        g.globalAlpha = 1; glow(g, 232, 8, 90, '#ffb06a', 0.75); glow(g, 128, 60, 110, '#2a8ad8', 0.5);
        // 金の 雲
        for (const [cx, cy, n] of [[14, 14, 7], [240, 126, 8], [22, 134, 7], [214, 14, 5]]) for (let i = 0; i < n; i++) shape(g, `R${cx - 30 + i * 5} ${cy - 9 + (i % 3) * 6} ${34 + (i % 2) * 14} 7 3.5`, '#e8b84a', { hi: '#fff2b8', lo: '#a8701a', line: '#7a4a0e', lw: 0.5 });
      });
      // 列島（1つずつ せり上がる）
      const isle = (g, d) => {
        fill(g, d.replace(/([ML])([\d.-]+) ([\d.-]+)/g, (_, m, p, q) => `${m}${p} ${+q + 8}`), '#021030', 0.5);
        for (let k = 6; k > 0; k--) { g.save(); g.translate(0, k); fill(g, d, k > 4 ? '#0e3a3a' : '#1a6a4a'); g.restore(); }
        shape(g, d, '#5ac06a', { hi: '#e8f8a0', lo: '#1a8a5a', line: '#fff6c0', lw: 0.9, e: 1.2 });
      };
      const lamp = (g, px, py, pop, q) => { glow(g, px, py, 8 * pop, '#ffd86a', q * 0.95); fill(g, `E${px.toFixed(1)} ${py.toFixed(1)} 1.3 1.3`, '#fffdf0', q); };
      // ぜんぶ 出そろったら 1まいの 絵に まとめる（軽くする）
      const whole = (key, lit) => backdrop(x, key, a, (g) => { ISLES.forEach((d) => isle(g, d)); if (lit) CITY.forEach(([px, py]) => lamp(g, px, py, 1, 1)); });
      const lit = t > on(CITY.length) + 110;
      if (t > 560) whole(lit ? 'souriL' : 'souriI', lit);
      else ISLES.forEach((d, i) => {
        const u = back(seg(t, 90 + [0, 60, 120, 160, 100, 190, 210][i], 330 + [0, 60, 120, 160, 100, 190, 210][i])) * a;
        if (u <= 0.02) return;
        const n = d.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, k) => k % 2 === 0), ys = n.filter((_, k) => k % 2);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
        put(x, spr(`soI${i}`, Math.max(...xs) - Math.min(...xs) + 6, Math.max(...ys) - Math.min(...ys) + 24, (g) => { g.translate(-cx, -cy); isle(g, d); }, 3), cx, cy + (1 - u) * 26, { a: Math.min(1, u) });
      });
      // 明かりが 北から 南へ
      if (!lit) CITY.forEach(([px, py], i) => {
        const u = seg(t, on(i), on(i) + 110);
        if (u > 0) lamp(x, px, py, 1 + (1 - u) * 1.6, a);
      });
      // 北から 南へ 走る 号令の 光
      const v = seg(t, 290, 660);
      if (v > 0 && v < 1) { const i = Math.min(CITY.length - 1, Math.floor(v * CITY.length)); ring(x, CITY[i][0], CITY[i][1], 27 + 12 * sin(v * 40), '#fff2b0', 0.8); }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, sx = 128, sy0 = 40;
      const g0 = easeOut(seg(t, 640, 860)), fall = easeIn(seg(t, hit - 120, hit));
      const px = lerp(sx, C.x, fall), py = lerp(sy0, C.y, fall);
      // 町ごとの 光の 糸が 1つに あつまる
      if (t < hit) CITY.forEach(([ax, ay], i) => {
        const u = seg(t, 600 + (i % 9) * 14, 830 + (i % 9) * 14);
        if (u <= 0 || i % 2) return;
        const pts = []; const b0 = Math.max(0, u - 0.5), mx = lerp(ax, sx, 0.4) + (hash(i) - 0.5) * 60, my = Math.min(ay, sy0) - 34;
        for (let k = 0; k <= 10; k++) { const w = lerp(b0, u, k / 10), z = 1 - w; pts.push([z * z * ax + 2 * z * w * mx + w * w * sx, z * z * ay + 2 * z * w * my + w * w * sy0]); }
        ribbon(x, pts, 4, ['#ff9a3a', '#ffe08a', '#ffffff'], 1 - easeIn(u) * 0.2);
      });
      const af = 1 - seg(h, 0, 260);
      if (g0 > 0 && af > 0) {
        const s = g0 * (0.95 + fall * 0.35) + seg(h, 0, 260) * 0.9;
        glow(x, px, py, 88 * s, '#ffb03a', 0.7 * af); rays(x, px, py, 110 * s, '#fff0a8', 0.85 * af, { r: t / 1100, n: 24 });
        put(x, sunSeal(), px, py, { s, r: (1 - g0) * -2.4, a: af });
      }
      if (h >= 0) {
        const u = seg(h, 0, 560), e = easeOut(u);
        put(x, spr('soD', 200, 110, (g) => { const gr = g.createRadialGradient(0, 50, 6, 0, 50, 98); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#fff0b0'); gr.addColorStop(0.85, '#ff9a3a'); gr.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 52, 98, 100, 0, PI, TAU); g.fill(); }, 2), C.x, 128 - 50 * (0.25 + e), { s: 0.25 + e, a: (1 - u) ** 1.3 * 0.9 });
        ring(x, C.x, 124, 20 + e * 170, '#ffd86a', 1 - u, { sy: 0.26 }); ring(x, C.x, C.y, 14 + e * 120, '#ff8a5a', (1 - u) * 0.8, { sy: 0.8 });
      }
      hits(x, c, t, hit, { color: '#ffc04a', r: 30 });
      bless(x, t, hit + 100, L - hit - 120, '#ffd86a', (g, qx, qy, k, i) => put(g, spr('sob', 12, 14, (q) => shape(q, 'M0 -6L5.4 0L2.2 0L2.2 6L-2.2 6L-2.2 0L-5.4 0Z', ['#ffd23a'][0], { hi: '#ffffff', lo: '#ff7a2a', rim: 0.8 })), qx, qy, { a: k, s: 0.9 + (i % 3) * 0.15 }));
      scatter(t, hit, L - hit, 30, C.x, C.y - 8, { v: 300, up: 70, g: 130, seed: 12 }, (qx, qy, k, i, sp) => put(x, spr(`sop${i % 2}`, 8, 8, (g) => shape(g, 'M0 3.4Q-4 0 -2 -3L0 -1.8L2 -3Q4 0 0 3.4Z', i % 2 ? '#ffb8d0' : '#ffe08a', { line: '#c05a7a', lw: 0.4 })), qx, qy, { r: sp * 0.5 + i, a: 1 - k * k, s: 0.8 + hash(i) * 0.5 }));
    });
    c.k.shake(300, 0.8, 90); c.k.shake(480, 3.4, hit);
  },
};

// ═════════════ パーフェクトクリア ═════════════
// ドットの 絵（1文字 = 1マス。色は pal）
const bits = (key, rows, pal, u = 2, o = {}) => {
  const w = rows[0].length, h = rows.length;
  return spr(`px|${key}`, (w + 2) * u, (h + 2) * u, (g) => {
    const at = (i, j) => pal[rows[j]?.[i]] || null;
    g.translate((-w * u) / 2, (-h * u) / 2);
    g.fillStyle = o.line || '#140a2e'; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (at(i, j)) g.fillRect(i * u - 1, j * u - 1, u + 2, u + 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = at(i, j); if (!c) continue; g.fillStyle = c; g.fillRect(i * u, j * u, u, u); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(i * u, j * u, u, u * 0.22); g.fillRect(i * u, j * u, u * 0.2, u); g.fillStyle = 'rgba(20,0,60,0.3)'; g.fillRect(i * u, (j + 0.78) * u, u, u * 0.22); g.fillRect((i + 0.8) * u, j * u, u * 0.2, u); }
  }, 3);
};
const PX = {
  sword: [['.........ww', '........wbw', '.......wbw.', '......wbw..', '.....wbw...', 'g...wbw....', 'gg.wbw.....', '.ggbw......', '..ggg......', '.r.ggg.....', 'rr...gg....'], { w: '#ffffff', b: '#8ae0ff', g: '#ffc83a', r: '#c03a5a' }],
  bomb: [['......oy.', '.....w.o.', '...www...', '..kkkkk..', '.kwwkkkk.', '.kwkkkkk.', '.kkkkkkk.', '.kkkkkkk.', '..kkkkk..'], { k: '#4a3a8a', w: '#d8d8ff', o: '#ff7a2a', y: '#fff27a' }],
  bolt: [['....yyy', '...yyy.', '..yyy..', '.yyyyy.', '...yy..', '..yy...', '.yy....', '.y.....'], { y: '#ffe83a' }],
  star: [['.....y.....', '....yyy....', '....yyy....', 'yyyyywyyyyy', '.yyykykyyy.', '..yykykyy..', '..yyyyyyy..', '..yyy.yyy..', '.yy.....yy.'], { y: '#ffd23a', w: '#ffffff', k: '#5a2a0a' }],
  heart: [['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], { r: '#ff4a6a', w: '#ffffff' }],
};
const px = (k, u) => bits(k + u, PX[k][0], PX[k][1], u);
const FONT = { P: ['1111.', '1...1', '1...1', '1111.', '1....', '1....', '1....'], E: ['11111', '1....', '1....', '1111.', '1....', '1....', '11111'], R: ['1111.', '1...1', '1...1', '1111.', '1.1..', '1..1.', '1...1'], F: ['11111', '1....', '1....', '1111.', '1....', '1....', '1....'], C: ['.1111', '1....', '1....', '1....', '1....', '1....', '.1111'], T: ['11111', '..1..', '..1..', '..1..', '..1..', '..1..', '..1..'], '!': ['.11..', '.11..', '.11..', '.11..', '.....', '.11..', '.11..'] };
const COLS = ['#ff5a7a', '#ffa03a', '#ffe03a', '#5ae08a', '#4ac8ff', '#8a8aff', '#ff7ad8', '#ffffff'];
const letter = (ch, i) => bits(`f${ch}${i}`, FONT[ch], { 1: COLS[i] }, 3.6);
const pad = (b) => spr(`gmP${b}`, 112, 66, (g) => {
  shape(g, 'M-50 -8Q-50 -22 -36 -23L36 -23Q50 -22 50 -8L54 18Q55 30 43 30Q34 30 28 16L-28 16Q-34 30 -43 30Q-55 30 -54 18Z', '#5a5ad8', { hi: '#c8c8ff', lo: '#1e1a6a', lw: 1.6, e: 2.4 });
  shape(g, 'M-37 -14L-29 -14L-29 -6L-21 -6L-21 2L-29 2L-29 10L-37 10L-37 2L-45 2L-45 -6L-37 -6Z', '#2a2658', { rim: 0.7, lw: 1 });
  shape(g, 'R-14 -17 28 17 3', '#0e1030', { lw: 1.2 }); fill(g, starD(0, -8.4, 6), '#7af0a0'); shape(g, 'R-11 4 8 3.6 1.8', '#c8c8e8'); shape(g, 'R3 4 8 3.6 1.8', '#c8c8e8');
  [[33, -13, '#ffd23a'], [42, -3, '#ff4a6a'], [33, 7, '#4ae08a'], [24, -3, '#4ab8ff']].forEach(([cx, cy, col], i) => { shape(g, `E${cx} ${cy + (i === b ? 1 : 0)} 5 5`, i === b ? '#ffffff' : col, { rim: 0.9, lw: 1 }); if (i === b) glow(g, cx, cy, 13, col, 1); });
}, 4);

const game = {
  charge: { color: '#7af0ff', color2: '#ffffff' }, sfx: 'ax_o12_game', allyFx: 'bolt', pal: 'gold', rich: ['#ff5a7a', '#ffe03a', '#5ae08a', '#4ac8ff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, gap = 200;
    const icons = ['sword', 'bomb', 'bolt', 'star'], ic = ['#8ae0ff', '#ff8a3a', '#ffe83a', '#ffd23a'];
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 180, L - 320, L - 20);
      backdrop(x, 'game', a, (g) => {
        const B = 6;
        skyFill(g, [[0, '#0a0628'], [0.3, '#1e1058'], [0.6, '#5a2a9a'], [0.75, '#ff6a9a']]);
        for (let i = 0; i < 70; i++) { g.fillStyle = ['#ffffff', '#7af0ff', '#ffb0f0'][i % 3]; g.globalAlpha = 0.4 + hash(i) * 0.6; const q = hash(i * 9) > 0.85 ? 2 : 1; g.fillRect(Math.floor(hash(i * 3) * 128) * 2, Math.floor(hash(i * 5) * 36) * 2, q, q); }
        g.globalAlpha = 1;
        // カクカクの 山・城
        for (const [y0, amp, col, hi, sd] of [[80, 34, '#3a1a7a', '#6a3ab0', 2], [94, 26, '#22104e', '#4a2490', 8]]) for (let i = -2; i < 45; i++) { const hh = Math.round((sin(i * 0.33 + sd) * 0.5 + sin(i * 0.87 + sd) * 0.25 + 0.6) * amp / B) * B; g.fillStyle = col; g.fillRect(i * B, y0 - hh, B, 80); g.fillStyle = hi; g.fillRect(i * B, y0 - hh, B, 2); }
        for (const [bx, bw, bh] of [[96, 12, 40], [116, 24, 58], [148, 12, 40]]) { g.fillStyle = '#160a36'; g.fillRect(bx, 98 - bh, bw, bh); for (let k = 0; k < bw; k += 8) g.fillRect(bx + k, 98 - bh - 4, 4, 4); g.fillStyle = '#ffd86a'; for (let k = 0; k < bh - 12; k += 12) g.fillRect(bx + bw / 2 - 1.5, 98 - bh + 7 + k, 3, 5); }
        // レンガの 床
        for (let j = 0; j < 7; j++) for (let i = -1; i < 24; i++) { const bx = i * 12 + (j % 2) * 6, by = 98 + j * 8; g.fillStyle = mixHex('#c05a3a', '#4a1a4a', j / 7 + hash(i * 7 + j) * 0.15); g.fillRect(bx, by, 11.4, 7.4); g.fillStyle = 'rgba(255,230,190,0.35)'; g.fillRect(bx, by, 11.4, 1); }
        g.fillStyle = '#7af0a0'; g.fillRect(-8, 95, 272, 4); g.fillStyle = '#2a9a5a'; for (let i = 0; i < 46; i++) g.fillRect(i * 6 - 8, 98, 3, 3);
        g.fillStyle = 'rgba(0,0,0,0.10)'; for (let y = -8; y < 152; y += 2) g.fillRect(-8, y, 272, 0.8);
      });
      // 落ちて つみ重なる ブロック（左右の はし）
      const SH = [[[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]]];
      for (let i = 0; i < 12; i++) {
        const u = easeIn(seg(t, 60 + i * 55, 330 + i * 55)); if (u <= 0) continue;
        const side = i % 2, lay = Math.floor(i / 2), bx = side ? 220 - (lay % 2) * 9 : 6 + (lay % 2) * 9, by = lerp(-34, 82 - lay * 16, u);
        for (const [a1, b1] of SH[(i * 7) % 4]) put(x, spr(`bk${i % 6}`, 9, 9, (g) => { g.fillStyle = '#140a2e'; g.fillRect(-4.5, -4.5, 9, 9); g.fillStyle = COLS[i % 6]; g.fillRect(-3.8, -3.8, 7.6, 7.6); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(-3.8, -3.8, 7.6, 1.6); g.fillRect(-3.8, -3.8, 1.6, 7.6); g.fillStyle = 'rgba(20,0,60,0.4)'; g.fillRect(-3.8, 2.2, 7.6, 1.6); g.fillRect(2.2, -3.8, 1.6, 7.6); }), bx + a1 * 8.6 + 6, by + b1 * 8.6, { a: a * 0.96 });
      }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const out = 1 - seg(t, L - 260, L - 20);
      // コントローラー（押した ボタンが 光る）
      const up = back(seg(t, 40, 280)) * (1 - easeIn(seg(t, hit + gap * 3 + 120, hit + gap * 3 + 360)));
      let b = -1; for (let i = 0; i < 4; i++) if (Math.abs(t - (hit + i * gap - 240)) < 70) b = i;
      if (up > 0.01) { glow(x, 128, 128, 60 * up, '#8a8aff', 0.6 * out); put(x, pad(b), 128, 168 - up * 35 + (b >= 0 ? 1.5 : 0), { s: 0.62, r: sin(t / 90) * 0.02, a: out }); }
      // 4つの わざ
      for (let i = 0; i < 4; i++) {
        const at = hit + i * gap, u = seg(t, at - 240, at);
        if (u > 0 && u < 1) {
          const e = easeIn(u), sx = 128 + [-70, 80, 0, 0][i], sy = [40, 36, -20, -20][i];
          const ix = u < 0.35 ? lerp(128, sx, easeOut(u / 0.35)) : lerp(sx, C.x, easeIn((u - 0.35) / 0.65)), iy = u < 0.35 ? lerp(126, sy, easeOut(u / 0.35)) : lerp(sy, C.y - 4, easeIn((u - 0.35) / 0.65));
          glow(x, ix, iy, 40, ic[i], 0.9);
          put(x, px(icons[i], 4), ix, iy, { s: 0.7 + e * 0.5 + (i === 3 ? 0.25 : 0), r: i === 0 ? u * 8 : i === 1 ? u * 5 : 0 });
        }
        const h = t - at;
        if (h >= 0 && h < 420) {
          // カクカクの ばくはつ
          const v = h / 420;
          for (let k = 0; k < 24; k++) { const q = k / 24 * TAU, r = (14 + (k % 3) * 9 + easeOut(v) * (38 + i * 12)), s = (1 - v) * (7 + (k % 3) * 2); x.globalAlpha = 1 - v * v; x.fillStyle = [ic[i], '#ffffff', COLS[(k + i) % 7]][k % 3]; x.fillRect(Math.round((C.x + cos(q) * r * 1.25) / 2) * 2 - s / 2, Math.round((C.y + sin(q) * r * 0.8) / 2) * 2 - s / 2, s, s); }
          glow(x, C.x, C.y, 40 + v * 60, ic[i], (1 - v) * 0.7);
          hits(x, c, t, at, { color: ic[i], r: 22 + i * 3, n: 8, ms: 200 });
        }
        // コンボの マーク（ハートが たまる）
        const hp = back(seg(t, at, at + 140)) * out; if (hp > 0) put(x, px('heart', 1.8), 98 + i * 20, 36, { s: hp * (1 - seg(t, hit + gap * 3 + 60, hit + gap * 3 + 200)) });
      }
      // PERFECT!
      const T = hit + gap * 3 + 90;
      if (t > T) {
        glow(x, 128, 46, 120, '#ffd86a', 0.55 * out);
        [...'PERFECT!'].forEach((ch, i) => { const u = seg(t, T + i * 26, T + i * 26 + 200); if (u <= 0) return; put(x, letter(ch, i), 128 + (i - 3.5) * 25, 50 - (1 - back(u)) * 40 - Math.max(0, sin((t - T) / 110 - i * 0.5)) * 4, { a: Math.min(1, u * 3) * out }); });
        // 花火
        for (let k = 0; k < 4; k++) { const u = seg(t, T + 40 + k * 70, T + 440 + k * 70); if (u <= 0 || u >= 1) continue; const fxx = [44, 210, 84, 172][k], fy = [60, 54, 30, 28][k]; for (let i = 0; i < 18; i++) { const q = i / 18 * TAU, r = easeOut(u) * 30, s = 3.4 * (1 - u); x.globalAlpha = (1 - u) * out; x.fillStyle = COLS[(i + k) % 7]; x.fillRect(fxx + cos(q) * r - s / 2, fy + sin(q) * r + u * u * 10 - s / 2, s, s); } }
      }
      bless(x, t, T, L - T - 40, '#7af0a0', (g, qx, qy, k, i) => put(g, i % 2 ? px('heart', 1.3) : bits('shd', ['bbbbb', 'bwbbb', 'bwbbb', '.bbb.', '..b..'], { b: '#4ab8ff', w: '#ffffff' }, 1.6), qx, qy, { a: k }));
    });
    for (let i = 0; i < 4; i++) c.k.shake(120, 1.4 + i * 0.6, hit + i * gap);
  },
};

export const AX_O12_B = { ox_o12_guard: guard, ox_o12_triple: triple, ox_o12_souri: souri, ox_o12_game: game };
void smoke; void stars; void heartD; void easeInOut; void rgba;
