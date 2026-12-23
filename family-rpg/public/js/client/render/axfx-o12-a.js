// 第137回 G（o12）: のぶドラ「ひみつ道具大行進」・斉木楠雄「本気の超能力」・ばくりゅうはの大よう「真・ばくりゅうは」（構え と 返し）
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba,
  spr, put, shape, fill, line, starD, glow, rays, flare, ring, smoke, ribbon, along, curve,
  backdrop, skyFill, stars, ground, scene, hits, bless, scatter, dragon, crawl,
} from './axfx-o12-kit.js';

// ═════════════ ひみつ道具大行進 ═════════════
// 道具（どれも この ゲームの おもちゃの 国の 物。1つ 34×38 の 中に かく）
const shoes = (g, y = 14) => {
  for (const s of [-1, 1]) { line(g, `M${s * 5} ${y - 4}L${s * 5} ${y + 1}`, '#3a2a4a', 2); shape(g, `E${s * 6} ${y + 2.2} 4 2.4`, '#ffd23a', { rim: 0.4 }); }
};
const TOYS = [
  // たいこを たたく ブリキの ロボット
  (g) => {
    shoes(g, 14);
    line(g, 'M0 -13L0 -17', '#5a6a8a', 1.4); shape(g, 'E0 -17.5 1.8 1.8', '#ff5a5a');
    shape(g, 'R-8 -3 16 15 3', '#4ac8d8'); shape(g, 'R-9.5 -14 19 12 4', '#7ae4ea');
    fill(g, 'E-4 -8.5 3 3E4 -8.5 3 3', '#ffffff'); fill(g, 'E-3.4 -8.2 1.5 1.7E4.6 -8.2 1.5 1.7', '#1a2a4a'); line(g, 'M-3 -4.4Q0 -2.8 3 -4.4', '#1a4a5a', 0.8);
    shape(g, 'E0 7 9 3', '#fff2d0'); shape(g, 'M-9 7L-9 12Q0 16 9 12L9 7Q0 11 -9 7Z', '#ff6a5a'); line(g, 'M-9 8L-5 13L0 9.4L5 13L9 8', '#ffe08a', 0.8);
    line(g, 'M-12 0L-5 5M12 -2L6 4', '#c88a4a', 1.4); shape(g, 'E-5 5 1.6 1.6', '#fff2d0'); shape(g, 'E6 4 1.6 1.6', '#fff2d0');
  },
  // プロペラの ついた しましま ぼうし
  (g) => {
    shape(g, 'M-13 8Q-13 -9 0 -9Q13 -9 13 8Z', '#ff5a6a'); shape(g, 'M-6 8Q-6 -8 0 -9Q6 -8 6 8Z', '#ffe066', { rim: 0.3 });
    shape(g, 'M-15 7Q0 3 15 7Q17 12 13 12Q0 8 -13 12Q-17 12 -15 7Z', '#3a7ae0');
    line(g, 'M0 -9L0 -14', '#5a4a6a', 1.8); shape(g, 'M0 -14Q-8 -19 -16 -15Q-8 -11 0 -14Z', '#8af0b0'); shape(g, 'M0 -14Q8 -9 16 -13Q8 -19 0 -14Z', '#8af0b0'); shape(g, 'E0 -14 2 2', '#ffd23a');
    fill(g, starD(0, 0, 3.4), '#ffffff');
  },
  // 大きな じしゃく
  (g) => {
    shoes(g, 15);
    shape(g, 'M-14 -12L-14 2Q-14 14 0 14Q14 14 14 2L14 -12L6 -12L6 2Q6 6 0 6Q-6 6 -6 2L-6 -12Z', '#ff4a4a');
    shape(g, 'R-14 -15 8 7 1', '#e8f0ff'); shape(g, 'R6 -15 8 7 1', '#e8f0ff');
    fill(g, 'E-10 1 1.7 2.1E10 1 1.7 2.1', '#2a1030'); fill(g, 'E-9.4 0.4 0.6 0.6E10.6 0.4 0.6 0.6', '#ffffff'); line(g, 'M-3 9Q0 11.6 3 9', '#5a0a1a', 0.9);
    line(g, 'M-12 -19L-9 -17L-11 -23M12 -19L9 -17L11 -23', '#fff27a', 1.1);
  },
  // じゃばらの ついた ピコピコの つち
  (g) => {
    line(g, 'M0 0L0 17', '#5a3a1a', 4.2); line(g, 'M0 0L0 16.5', '#e0a050', 2.8);
    shape(g, 'R-6 -11 12 13 2', '#ffd23a'); for (const x of [-3, 0, 3]) line(g, `M${x} -11L${x} 2`, '#c07a1a', 0.8);
    shape(g, 'R-16 -14 10 19 4', '#ff5a5a'); shape(g, 'R6 -14 10 19 4', '#ff5a5a'); fill(g, starD(-11, -4.5, 3.2), '#fff2a0'); fill(g, starD(11, -4.5, 3.2), '#fff2a0');
  },
  // 星の まどの ある 木の とびら
  (g) => {
    shoes(g, 15);
    shape(g, 'M-11 15L-11 -9Q-11 -18 0 -18Q11 -18 11 -9L11 15Z', '#a86a3a'); shape(g, 'M-8 13L-8 -8Q-8 -15 0 -15Q8 -15 8 -8L8 13Z', '#ff8ac0');
    line(g, 'M-8 3L8 3', '#a03a6a', 0.8); shape(g, starD(0, -6, 5), '#fff27a', { rim: 0.8 }); shape(g, 'E5 6 1.4 1.4', '#ffd23a');
  },
  // 足の ある めざまし時計
  (g) => {
    shoes(g, 15);
    shape(g, 'E-8 -13 5 4', '#ffb03a'); shape(g, 'E8 -13 5 4', '#ffb03a'); line(g, 'M0 -14L0 -17', '#7a4a1a', 1.6);
    shape(g, 'E0 1 13 13', '#6a7aff'); shape(g, 'E0 1 9.6 9.6', '#fffdf0', { rim: 0, in: 0.18 });
    for (let i = 0; i < 12; i++) fill(g, `E${(cos(i * PI / 6) * 8).toFixed(1)} ${(1 + sin(i * PI / 6) * 8).toFixed(1)} 0.6 0.6`, '#3a3a6a');
    line(g, 'M0 1L0 -5M0 1L4.4 3.4', '#2a2050', 1.5); fill(g, 'E0 1 1.3 1.3', '#ff4a6a');
  },
  // わっかの ついた 光線じゅう（おもちゃ）
  (g) => {
    shape(g, 'M-8 2L-3 2L-6 14L-13 14Z', '#ff9a3a'); shape(g, 'M-14 -7Q-14 -12 -6 -12L4 -11L4 1L-8 3Q-14 3 -14 -7Z', '#8a6aff');
    for (const [x, r] of [[5, 8], [9, 6.4], [13, 4.8]]) shape(g, `E${x} -5 1.8 ${r}`, '#7af0ff', { rim: 0.7 });
    shape(g, 'E17 -5 2.6 2.6', '#ff5a8a'); shape(g, starD(-7, -5, 4), '#ffe066');
  },
];
const toy = (i) => spr(`nobu${i}`, 38, 42, TOYS[i % TOYS.length]);
const pocket = () => spr('nobuP', 84, 58, (g) => {
  // 口が 大きく ひらいた 白い ポケット（中は 宇宙）
  shape(g, 'M-38 -12Q-44 27 0 27Q44 27 38 -12Q0 -4 -38 -12Z', '#f4f0ff', { lo: '#9a90d0', lw: 1.1, e: 1.8 });
  const gr = g.createRadialGradient(0, -12, 2, 0, -12, 36);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, '#8af0ff'); gr.addColorStop(0.7, '#5a4aff'); gr.addColorStop(1, '#2a1070');
  g.beginPath(); g.ellipse(0, -12, 37, 6.5, 0, 0, TAU); g.fillStyle = gr; g.fill(); g.lineWidth = 2.6; g.strokeStyle = '#ffffff'; g.stroke(); g.lineWidth = 0.8; g.strokeStyle = '#5a4a9a'; g.stroke();
  g.setLineDash([2.4, 2]); line(g, 'M-33 -3Q-32 21 0 22Q32 21 33 -3', '#7a70c0', 1); g.setLineDash([]);
  shape(g, starD(0, 11, 8.5), '#ffd23a', { rim: 0.8 });
}, 4);

const nobuRoad = curve([26, 106], [36, 16], [196, 20], [230, 92], 40);

const nobu = {
  charge: { color: '#7ae4ff', color2: '#ffffff' }, sfx: 'ax_o12_nobu', allyFx: 'bolt', rich: ['#ffd23a', '#ff7ab8', '#7af0ff', '#8af0b0', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 200, L - 340, L - 20);
      backdrop(x, 'nobu', a, (g) => {
        skyFill(g, [[0, '#1a1060'], [0.45, '#5a2ab0'], [0.7, '#c04ab0'], [1, '#3a1a70']]);
        // 時の トンネル（まん中へ すいこまれる 輪と すじ）
        for (let i = 0; i < 40; i++) { const b = i / 40 * TAU; g.globalAlpha = 0.1 + hash(i) * 0.12; g.fillStyle = i % 2 ? '#7af0ff' : '#ffb0f0'; g.beginPath(); g.moveTo(128, 56); g.lineTo(128 + cos(b) * 220, 56 + sin(b) * 220); g.lineTo(128 + cos(b + 0.07) * 220, 56 + sin(b + 0.07) * 220); g.fill(); }
        g.globalAlpha = 1; stars(g, 110, 3, 144);
        glow(g, 128, 56, 60, '#ffffff', 0.5); glow(g, 128, 132, 130, '#7a4aff', 0.5);
      });
      // 近づいて くる 輪
      for (let i = 0; i < 4; i++) { const u = (t / 900 + i / 4) % 1; ring(x, 128, 56, 10 + u * u * 190, i % 2 ? '#7af0ff' : '#ff9af0', a * 0.5 * sin(u * PI), { sy: 0.75, r: u * 0.6 }); }
    }, { under: true });
    const order = [0, 1, 2, 3, 4, 5, 6, 0, 2];
    scene(fx, L, (x, t) => {
      const out = 1 - seg(t, L - 260, L - 20);
      // にじの 道
      const ra = env(t, 80, 260, hit - 120, hit + 60), rn = Math.max(2, Math.round(41 * easeOut(seg(t, 80, 420))));
      if (ra > 0) {
        const pts = nobuRoad.slice(0, rn);
        ['#ff5a7a', '#ffb03a', '#fff27a', '#7af0a0', '#6ac8ff'].forEach((col, k) => {
          x.globalAlpha = ra * 0.85; x.strokeStyle = col; x.lineWidth = 3.2; x.lineCap = 'butt';
          x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py + 13 + k * 3) : x.moveTo(px, py + 13 + k * 3))); x.stroke();
        });
        x.globalAlpha = ra * 0.9; x.strokeStyle = '#ffffff'; x.lineWidth = 0.8; x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py + 11) : x.moveTo(px, py + 11))); x.stroke();
      }
      // ポケット
      const pk = back(seg(t, 0, 200)) * (1 - easeIn(seg(t, hit + 120, hit + 380)));
      if (pk > 0.01) {
        rays(x, 30, 110, 78 * pk, '#8af0ff', 0.75 * out, { r: t / 900, n: 14 });
        put(x, pocket(), 30, 121 + sin(t / 60) * 1.2, { s: pk * 0.86, sy: 1 + sin(t / 70) * 0.04 });
      }
      // 行進（ポケットから 出て 道を 歩き、いっせいに とびこむ）
      order.forEach((k, i) => {
        const t0 = 90 + i * 62, u = (t - t0) / 860;
        if (u <= 0) return;
        const goal = 0.98 - i * 0.105;
        const dive = easeIn(seg(t, hit - 210 + i * 6, hit));
        const [px, py] = along(nobuRoad, Math.min(goal, u * 1.5));
        const walk = u * 1.5 < goal, bob = Math.abs(sin(t / 62 + i * 1.3)) * 5;
        if (t < hit) {
          const tg = c.targets[i % c.n];
          const s = Math.min(1, 0.25 + u * 4) * (1 + dive * 0.25);
          put(x, toy(k), lerp(px, tg.x + (hash(i) - 0.5) * 20, dive), lerp(py - bob, tg.y - 6, dive) - sin(dive * PI) * 14, { s, r: (walk ? sin(t / 90 + i) * 0.16 : sin(t / 60 + i) * 0.1) + dive * 5 });
        } else {
          // はねかえって とびちる
          const s2 = (t - hit) / 1000, b = -PI / 2 + (i / 8 - 0.5) * 2.7;
          put(x, toy(k), C.x + cos(b) * 230 * s2, C.y - 12 + sin(b) * 210 * s2 + 330 * s2 * s2, { s: 0.95, r: s2 * (i % 2 ? 9 : -9), a: out });
        }
      });
      // ばくはつ
      const h = t - hit;
      if (h >= 0) {
        const u = seg(h, 0, 420);
        for (let i = 0; i < 9; i++) { const b = i / 9 * TAU, q = easeOut(u) * 62; smoke(x, C.x + cos(b) * q * 1.3, C.y + sin(b) * q * 0.6, 16 + u * 14, ['#ffd0ec', '#c8f0ff', '#fff2b0'][i % 3], (1 - seg(h, 160, 620)) * 0.85, i); }
        flare(x, C.x, C.y, 40 + easeOut(u) * 50, '#ff6ab0', '#fff6c0', (1 - u) * 0.95, { n: 14 });
        flare(x, C.x, C.y, 24 + easeOut(u) * 34, '#ffd23a', '#ffffff', (1 - u), { n: 9, r: 0.4 });
      }
      hits(x, c, t, hit, { color: '#ffd23a', r: 26 });
      scatter(t, hit, L - hit, 46, C.x, C.y - 6, { v: 330, up: 70, g: 260, seed: 5 }, (px, py, k, i, sp) => {
        x.save(); x.translate(px, py); x.rotate(sp); x.globalAlpha = 1 - k * k;
        const col = ['#ffd23a', '#ff6a9a', '#7af0ff', '#8af0b0', '#b08aff'][i % 5];
        if (i % 3) { x.fillStyle = col; x.fillRect(-2, -1.1, 4, 2.2 * Math.abs(cos(sp * 2)) + 0.4); } else fill(x, starD(0, 0, 3.6), col);
        x.restore();
      });
      bless(x, t, hit + 180, L - hit - 200, '#ffd23a', (g, px, py, k, i) => put(g, spr(`nst${i % 3}`, 10, 10, (q) => shape(q, starD(0, 0, 4), ['#ffd23a', '#ff8ac0', '#7af0ff'][i % 3])), px, py, { a: k, r: t / 300 + i }));
    });
    c.k.shake(360, 2.6, hit);
  },
};

// ═════════════ やれやれ、本気の超能力 ═════════════
// うき上がる 地面の かたまり（v0 … 木、v1 … 岩、v2 … 道しるべ）
const chunk = (v) => spr(`skC${v}`, 52, 60, (g) => {
  shape(g, 'M-22 2L-16 14L-9 17L-5 26L2 20L8 27L13 15L20 11L23 1L12 -4L-12 -4Z', '#8a5a4a', { hi: '#b98468', lo: '#2a1440', lw: 1, e: 1.6 });
  line(g, 'M-12 5L-7 12L-9 16M4 6L6 14L2 19M14 4L12 11', '#3a1a3a', 0.9, 0.7);
  fill(g, 'M-5 5L-1 4L-2 9ZM10 8L14 6L13 11Z', '#d8a888', 0.7);
  shape(g, 'M-24 2Q-23 -6 -12 -7Q0 -10 12 -7Q24 -6 24 2Q18 6 15 2Q11 7 7 3Q2 8 -2 3Q-7 7 -11 3Q-16 6 -24 2Z', '#5aa84a', { lo: '#1e5a4a', lw: 1 });
  if (v === 0) {
    shape(g, 'M-3 -6L-2 -16L3 -16L4 -6Z', '#8a5a3a');
    shape(g, 'M0 -29Q-9 -29 -10 -21Q-16 -19 -13 -13Q-7 -9 0 -12Q8 -9 13 -13Q16 -19 10 -21Q9 -29 0 -29Z', '#4a9a4a', { lo: '#1a4a4a', lw: 1 });
    fill(g, 'E-5 -21 2.6 2E4 -24 2 1.6E6 -17 1.6 1.2', '#a8e07a', 0.7);
  } else if (v === 1) {
    shape(g, 'M-13 -5L-10 -17L-1 -23L9 -18L14 -5Z', '#8a90a8', { lw: 1, e: 1.4 }); line(g, 'M-1 -23L1 -14L-4 -6M1 -14L8 -10', '#3a3a5a', 0.8, 0.8);
  } else {
    line(g, 'M0 -6L0 -24', '#4a2a1a', 3.4); line(g, 'M0 -6L0 -24', '#b07a48', 2); shape(g, 'M-9 -25L9 -25L14 -20.5L9 -16L-9 -16Z', '#e0b070', { lw: 0.9 }); fill(g, starD(-1, -20.5, 3), '#7a3a2a');
  }
}, 4.5);
const psyOrb = () => spr('skO', 120, 120, (g) => {
  const gr = g.createRadialGradient(-14, -18, 2, 0, 0, 58);
  gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.25, 'rgba(240,150,255,0.35)'); gr.addColorStop(0.75, 'rgba(120,30,220,0.42)'); gr.addColorStop(0.96, 'rgba(255,120,240,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 59, 0, TAU); g.fill();
}, 3);

const saiki = {
  charge: { color: '#ff7af0', color2: '#ffffff' }, sfx: 'ax_o12_saiki', allyFx: 'dark', pal: 'void', rich: ['#ffffff', '#ff9af4', '#b08aff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, still = hit - 270, crush = hit - 170;
    const R0 = c.n > 1 ? 86 : 62;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 240, L - 360, L - 20);
      backdrop(x, 'saiki', a, (g) => {
        skyFill(g, [[0, '#0c0630'], [0.35, '#3a1068'], [0.6, '#a02a9a'], [0.68, '#ff8ac8']]);
        stars(g, 70, 9, 60);
        // ゆがんだ 空の うずの 層
        for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#ff8af0' : '#8a6aff'; g.globalAlpha = 0.16; g.lineWidth = 5; g.beginPath(); for (let k = 0; k <= 40; k++) { const px = -8 + k * 6.8, py = 14 + i * 9 + sin(k * 0.35 + i * 0.8) * (6 - i * 0.3); k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
        g.globalAlpha = 1;
        ground(g, 92, '#5a2a7a', '#12062a', { lines: '#ff7af0', la: 0.28 });
        // 地面の ひび
        g.strokeStyle = '#ff9af4'; g.lineWidth = 1.1;
        for (let i = 0; i < 9; i++) { g.globalAlpha = 0.8; g.beginPath(); let px = 128, py = 122; g.moveTo(px, py); const b = i / 9 * TAU; for (let k = 0; k < 7; k++) { px += cos(b + (hash(i * 7 + k) - 0.5) * 1.6) * 20; py += sin(b + (hash(i * 3 + k) - 0.5) * 1.6) * 5; g.lineTo(px, py); } g.stroke(); }
        g.globalAlpha = 1; glow(g, 128, 120, 110, '#ff5af0', 0.4);
      });
    }, { under: true });
    const N = 11;
    const pose = (i, t) => {
      // うかぶ → 止まる → まん中へ
      const b = (i / N) * TAU + 0.35, far = 0.72 + hash(i * 3) * 0.45;
      const gx = C.x + cos(b) * 112 * far, gy = 60 + sin(b) * 40 * far;
      const u = easeOut(seg(t, 60 + i * 26, 520 + i * 16)), d = easeIn(seg(t, crush + (i % 4) * 10, hit + 10));
      const w = Math.min(t, still);
      return { x: lerp(lerp(C.x + (gx - C.x) * 1.15, gx + sin(w / 260 + i) * 3, u), C.x, d), y: lerp(lerp(162, gy + cos(w / 210 + i * 2) * 3, u), C.y, d), r: (hash(i) - 0.5) * 0.9 + (hash(i * 5) - 0.5) * w / 420 + d * 2.4, s: (0.62 + hash(i * 9) * 0.55) * (1 - d * 0.75), d, near: i % 3 === 0 };
    };
    const rocks = (x, t, front) => {
      if (t > hit + 20) return;
      for (let i = 0; i < N; i++) {
        const p = pose(i, t);
        if (p.near !== front) continue;
        if (p.d > 0.05) { const q = pose(i, t - 45); ribbon(x, [[q.x, q.y], [lerp(q.x, p.x, 0.5), lerp(q.y, p.y, 0.5)], [p.x, p.y]], 16 * p.s, ['#c04aff', '#ff9af4', '#ffffff'], 0.8 * (1 - p.d)); }
        glow(x, p.x, p.y, 30 * p.s, '#d05aff', 0.5);
        put(x, chunk(i % 3), p.x, p.y, { s: p.s, r: p.r });
        ring(x, p.x, p.y + 2, 28 * p.s, '#ff8af4', 0.32 + 0.12 * sin(t / 80 + i), { sy: 0.5, r: p.r * 0.4 });
      }
    };
    scene(fx, hit + 30, (x, t) => rocks(x, t, false), { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit;
      // 念力の 輪（下から 上へ 波うつ）
      const wa = env(t, 40, 200, still, still + 60);
      for (let i = 0; i < 5; i++) { const u = (t / 620 + i / 5) % 1; ring(x, C.x, 128 - u * 96, 60 + u * 80, '#c86aff', wa * 0.6 * sin(u * PI), { sy: 0.24 }); }
      rocks(x, t, true);
      // 時が 止まる: 色が ぬけて 時計の めもりが 光る
      const st = env(t, still - 30, still + 40, crush + 60, hit);
      if (st > 0) {
        x.save(); x.globalCompositeOperation = 'saturation'; x.globalAlpha = st * 0.75; x.fillStyle = '#808080'; x.fillRect(-8, -8, W + 16, H + 16); x.restore();
        x.save(); x.globalCompositeOperation = 'lighter'; x.translate(C.x, C.y - 14); x.rotate(-t / 5000); x.globalAlpha = st;
        for (let i = 0; i < 60; i++) { const b = i / 60 * TAU, r1 = i % 5 ? 88 : 80; x.strokeStyle = i % 5 ? '#e0b0ff' : '#ffffff'; x.lineWidth = i % 5 ? 0.8 : 2; x.beginPath(); x.moveTo(cos(b) * r1, sin(b) * r1 * 0.72); x.lineTo(cos(b) * 94, sin(b) * 94 * 0.72); x.stroke(); }
        x.restore();
      }
      // 空間を にぎりつぶす 球（たて・よこの 線が ゆがむ）
      const oa = env(t, still, still + 90, hit - 10, hit + 60);
      if (oa > 0) {
        const r = lerp(R0, 7, easeIn(seg(t, crush, hit)));
        put(x, psyOrb(), C.x, C.y, { w: r * 2.1, h: r * 2.1, a: oa * 0.9 });
        x.save(); x.globalCompositeOperation = 'lighter'; x.translate(C.x, C.y); x.globalAlpha = oa * 0.85; x.strokeStyle = '#ffc8ff'; x.lineWidth = 0.9;
        for (let i = 0; i < 6; i++) { const q = ((i / 6 + t / 900) % 1) * 2 - 1; x.beginPath(); x.ellipse(0, 0, Math.abs(q) * r, r, 0, 0, TAU); x.stroke(); }
        for (let i = 1; i < 6; i++) { const v = (i / 6) * 2 - 1; x.beginPath(); x.ellipse(0, v * r, r * Math.sqrt(1 - v * v), r * 0.13, 0, 0, TAU); x.stroke(); }
        x.restore();
      }
      if (h >= 0) {
        const u = seg(h, 0, 560), e = easeOut(u);
        glow(x, C.x, C.y, 40 + e * 120, '#d05aff', (1 - u) * 0.9);
        put(x, psyOrb(), C.x, C.y, { w: (20 + e * 250), h: (20 + e * 250) * 0.72, a: (1 - u) * 0.95, add: true });
        ring(x, C.x, C.y + 10, 20 + e * 170, '#ff9af4', 1 - u, { sy: 0.32 });
        ring(x, C.x, C.y, 10 + e * 120, '#ffffff', (1 - u) * 0.8, { sy: 0.8 });
        rays(x, C.x, C.y, 60 + e * 90, '#ffb0ff', (1 - u) * 0.9, { n: 22, seed: 4 });
      }
      hits(x, c, t, hit, { color: '#e07aff', r: 28 });
      // くだけた かけらが ふる
      scatter(t, hit, L - hit, 34, C.x, C.y, { v: 330, up: 90, g: 300, seed: 8 }, (px, py, k, i, sp) => put(x, spr(`skR${i % 3}`, 14, 14, (g) => shape(g, ['M-5 -2L-1 -6L5 -3L4 4L-3 5Z', 'M-4 -4L4 -5L6 2L0 6L-5 3Z', 'M-6 0L-1 -5L5 -1L2 5L-4 4Z'][i % 3], ['#a87ac0', '#7a6a9a', '#e08ad8'][i % 3], { rim: 0.7 })), px, py, { s: 0.5 + hash(i) * 0.9, r: sp, a: 1 - k * k }));
    });
    c.k.shake(260, 0.8, 120); c.k.shake(480, 3.4, hit);
  },
};

// ═════════════ 真・ばくりゅうは ═════════════
// 牙の 大だち（刃 … 上向き。長さ 120）
const fangBlade = () => spr('bkB', 60, 150, (g) => {
  // 刃: 反った 太い 牙。みねは 青い 鉄、はは 白く 光る
  shape(g, 'M-9 34Q-21 -6 -13 -34Q-7 -58 18 -70Q15 -46 17 -22Q19 8 11 34Z', '#d4e0f4', { hi: '#ffffff', lo: '#6a7ab8', lw: 1.3, e: 2.4, h: 1 });
  fill(g, 'M4 34Q11 0 9 -26Q9 -50 17 -68Q15 -46 17 -22Q19 8 11 34Z', '#ffffff', 0.85);
  line(g, 'M-3 32Q-10 -4 -4 -32Q0 -48 11 -60', '#5a6aa0', 1.1, 0.8);
  // はもん
  line(g, 'M5 32Q3 22 7 16Q4 8 8 0Q5 -8 8 -16Q6 -26 10 -34Q9 -44 14 -54', '#8ac8ff', 1.2, 0.9);
  // つばの 毛皮
  shape(g, 'M-17 40Q-21 32 -14 31Q-12 26 -6 30Q0 25 5 30Q12 26 13 32Q20 33 16 40Q19 47 11 45Q6 50 0 45Q-7 50 -11 45Q-20 47 -17 40Z', '#f0e8dc', { lo: '#8a7a90', lw: 1.1, e: 1.6 });
  line(g, 'M-10 34L-8 41M-3 33L-3 42M4 33L4 41M10 35L9 41', '#a89aa8', 0.9);
  // つか
  shape(g, 'R-4.5 44 9 28 3', '#6a2a3a', { lw: 1 }); for (let i = 0; i < 4; i++) line(g, `M-4 ${48 + i * 6}L4 ${52 + i * 6}M4 ${48 + i * 6}L-4 ${52 + i * 6}`, '#e0b060', 1);
  shape(g, 'E0 73 5 2.6', '#e0b060');
}, 4);
const stormSky = (g) => {
  skyFill(g, [[0, '#060a24'], [0.4, '#16305a'], [0.62, '#3a7a9a'], [0.66, '#8ad0d0']]);
  // うずを まく 雲
  for (let i = 0; i < 70; i++) {
    const b = hash(i) * TAU, q = 26 + hash(i * 3) * 150, r = 9 + hash(i * 7) * 15;
    const px = 128 + cos(b) * q, py = 20 + sin(b) * q * 0.26;
    const gr = g.createRadialGradient(px - 2, py - 3, 0, px, py, r);
    gr.addColorStop(0, i % 3 ? 'rgba(90,120,170,0.75)' : 'rgba(160,190,220,0.6)'); gr.addColorStop(1, 'rgba(20,30,70,0)');
    g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2);
  }
  g.fillStyle = 'rgba(8,14,40,0.9)'; g.beginPath(); g.moveTo(-8, 94); for (let i = 0; i <= 26; i++) g.lineTo(-8 + i * 10.6, 86 - hash(i * 5) * 13 - (i % 5 === 0 ? 6 : 0)); g.lineTo(W + 8, 96); g.fill();
  glow(g, 128, 20, 60, '#aee8ff', 0.45); glow(g, 128, 60, 120, '#3a7ad8', 0.3);
  ground(g, 92, '#2a5a5a', '#0a1a2a');
  for (let i = 0; i < 90; i++) { const px = hash(i * 3) * W, py = 96 + hash(i * 9) * 46; g.strokeStyle = i % 2 ? '#4a8a7a' : '#1a3a4a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 5, py - 3); g.stroke(); }
};
// うずの すじ（よこから 見た らせん）。cx … まん中、y0 → y1、半径は 下 r0・上 r1
function helix(x, cx, y0, y1, r0, r1, t, o = {}) {
  const { n = 3, turns = 1.6, speed = 120, w = 6, cols = ['#1a5ae0', '#4ab8ff', '#e8faff'], a = 1, seed = 0, back: bk = 0 } = o;
  for (let k = 0; k < n; k++) {
    // 前（手前）と 後ろに 分けて かく
    let run = [];
    const flush = () => { if (run.length > 2) ribbon(x, run, w, cols, a * (bk ? 0.5 : 0.95), { over: true, prof: (u) => sin(clamp01(u) * PI) ** 0.6 }); run = []; };
    for (let i = 0; i <= 42; i++) {
      const u = i / 42, b = u * turns * TAU + k * TAU / n + t / speed + seed, r = lerp(r0, r1, u);
      if ((sin(b) < 0) === !!bk) run.push([cx + cos(b) * r + sin(u * 5 + t / 200) * 2, lerp(y0, y1, u) + sin(b) * r * 0.24]);
      else flush();
    }
    flush();
  }
}

const bakuryu = {
  calm: true,
  charge: { color: '#7ad8ff', color2: '#ffe08a' }, sfx: 'ax_o12_bakuryu', allyFx: 'wind', pal: 'wind', rich: ['#c8f0ff', '#ffe08a', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit;
    const bx = c.n === 1 && Math.abs(c.t.x - 128) < 30 ? 84 : 128, by = 92; // 大だちは 画面の 手前（味方の がわ）に 立つ
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 260, L - 340, L - 20);
      backdrop(x, 'bakuryu', a, stormSky);
      // 空の 目
      for (let i = 0; i < 3; i++) ring(x, 128, 20, 26 + ((t / 12 + i * 45) % 136), '#8ac8ff', a * 0.4 * (1 - ((t / 12 + i * 45) % 136) / 136), { sy: 0.26 });
    }, { under: true });
    scene(fx, L, (x, t) => {
      const out = 1 - seg(t, L - 320, L - 20);
      const up = back(seg(t, 40, 300)), full = seg(t, hit - 260, hit);
      const pw = 1 + 0.12 * sin(t / 45);
      const g0 = env(t, 200, 420, L - 300, L - 40);
      const GOLD = ['#d06a10', '#ffb83a', '#fff6c8'];
      // 後ろがわの うず
      helix(x, bx, 140, 14, 40, 88 + full * 20, t, { back: 1, n: 2, w: 9, a: g0, cols: GOLD });
      helix(x, bx, 142, 4, 60, 116, t, { back: 1, n: 2, w: 11, a: g0, speed: 150, seed: 1 });
      glow(x, bx, by - 30, 80 * pw, '#3a9aff', 0.7 * up * out);
      rays(x, bx, by - 34, 100 * pw, '#bfeaff', (0.3 + full * 0.5) * up * out, { r: t / 1400, n: 20 });
      put(x, fangBlade(), bx + 1, by - 4 + (1 - up) * 90, { s: 1, r: 0.16 + (1 - up) * 0.7, a: Math.min(1, up * 1.4) * out });
      // 刃を 光が 走る
      const s = (t - 330) / 300;
      if (s > 0 && s < 1) { const yy = by + 28 - s * 96; glow(x, bx + 6 + s * 10, yy, 24, '#ffffff', sin(s * PI)); }
      // 前がわの うず（青 と 金）
      helix(x, bx, 140, 14, 40, 88 + full * 20, t, { n: 2, w: 7, a: g0, cols: GOLD });
      helix(x, bx, 142, 4, 60, 116, t, { n: 2, w: 8, a: g0, speed: 150, seed: 1 });
      // 足もとの 輪
      for (let i = 0; i < 3; i++) { const u = (t / 520 + i / 3) % 1; ring(x, bx, 136, 20 + u * 120, i % 2 ? '#ffe08a' : '#8ad8ff', g0 * (1 - u) * 0.8, { sy: 0.2 }); }
      // 構えが できた 光
      const k = seg(t, hit, hit + 420);
      if (t >= hit) { ring(x, bx, by - 20, 20 + easeOut(k) * 150, '#ffe9a0', (1 - k), { sy: 0.8 }); flare(x, bx + 14, by - 68, 16 + easeOut(k) * 14, '#8ad8ff', '#ffffff', 1 - k, { n: 4 }); }
      // まき上がる 葉
      for (let i = 0; i < 26; i++) { const u = (t / 900 + hash(i)) % 1, b = u * 9 + i; const r = 50 + u * 74; x.save(); x.globalAlpha = g0 * sin(u * PI); x.translate(bx + cos(b) * r, 140 - u * 136 + sin(b) * r * 0.2); x.rotate(b * 2); x.fillStyle = i % 3 ? '#9af0b0' : '#ffe08a'; x.beginPath(); x.ellipse(0, 0, 2.6, 1, 0, 0, TAU); x.fill(); x.restore(); }
    });
    // 刃に あつまる 風の つぶ（敵には 当てない）
    for (let i = 0; i < 5; i++) fx.sparks(bx, by - 78 + i * 26, { colors: ['#c8f0ff', '#ffe08a', '#ffffff'], n: 26, speed: 190, g: -60, delay: hit - 40 + i * 20, life: 460, len: 6 });
    c.k.shake(L - 500, 0.7, 260); c.k.shake(220, 1.8, hit);
  },
};
const WIND_B = { key: 'wb', c: '#3a9af0', belly: '#d8f6ff', mane: '#8af0ff', horn: '#f0faff', eye: '#ffd23a', glow: '#3a9aff', line: '#0a2468' };
const WIND_G = { key: 'wg', c: '#f0a02a', belly: '#fff4c8', mane: '#ffe07a', horn: '#fffaf0', eye: '#3a7aff', glow: '#ffa02a', line: '#6a2a06' };
const bakuryuRet = {
  charge: {}, sfx: 'ax_o12_bakuryu_ret', allyFx: 'wind', pal: 'wind', rich: ['#c8f0ff', '#ffe08a', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 200, L - 340, L - 20);
      backdrop(x, 'bakuryu', a, stormSky);
    }, { under: true });
    // 4本の 竜の うずが 手前から 走って、敵の 上で たばに なる
    const lanes = [-1.35, -0.45, 0.45, 1.35].map((k, i) => ({ gold: i % 2 === 0, k, pts: curve([128 + k * 26, 162], [128 + k * 128, 84], [C.x + k * 96, -6], c.n > 1 ? [c.targets[Math.floor((i * c.n) / 4)].x, c.targets[Math.floor((i * c.n) / 4)].y + 4] : [C.x + k * 12, C.y + 6], 30), i }));
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, hit + 260, L - 60);
      // ふりぬいた 大だち
      const sw = easeOut(seg(t, 0, 200)), sa = env(t, 0, 40, 300, 520);
      if (sa > 0) {
        const an = -2.5 + sw * 2.9;
        const arc = [];
        for (let i = 0; i <= 22; i++) { const b = -2.5 + (an + 2.5) * (i / 22) - PI / 2 + 0.9; arc.push([128 + cos(b) * 104, 152 + sin(b) * 104]); }
        ribbon(x, arc, 34, ['#2a8aff', '#a8e8ff', '#ffffff'], sa, { tip: 0.02 });
        put(x, fangBlade(), 128 + cos(an - PI / 2 + 0.9) * 66, 152 + sin(an - PI / 2 + 0.9) * 66, { r: an + 0.9, a: sa, s: 1.05 });
      }
      // 風の 竜（金 と 青）
      for (const l of lanes) {
        const u1 = easeInOut(seg(t, 170 + l.i * 45, hit + 10)), da = 1 - seg(h, 0, 160);
        if (u1 <= 0.02 || da <= 0) continue;
        dragon(x, crawl(l.pts, Math.max(0, u1 - 0.62), u1, 7, 1.6, -t / 90 + l.i, 22), 15, l.gold ? WIND_G : WIND_B, { a: da * 0.95 });
      }
      if (h >= -60) {
        // 敵を のみこむ 大竜巻
        const g = env(h, -60, 60, 420, 780), wd = c.n > 1 ? 1.5 : 1;
        helix(x, C.x, 130, 2, 18 * wd, 84 * wd, t, { back: 1, n: 3, w: 12, a: g, speed: 70 });
        helix(x, C.x, 130, 2, 13 * wd, 64 * wd, t, { n: 2, w: 9, a: g * 0.8, speed: 55, cols: ['#d06a10', '#ffb83a', '#fff6c8'] });
        helix(x, C.x, 130, 2, 18 * wd, 84 * wd, t, { n: 3, w: 9, a: g * 0.8, speed: 70 });
      }
      if (h >= 0) {
        const u = seg(h, 0, 480), e = easeOut(u);
        glow(x, C.x, C.y, 50 + e * 90, '#8ad8ff', (1 - u) * 0.9);
        ring(x, C.x, 124, 24 + e * 160, '#bfeaff', 1 - u, { sy: 0.24 });
        ring(x, C.x, C.y, 14 + e * 110, '#ffe08a', (1 - u) * 0.9, { sy: 0.85 });
        for (let i = 0; i < 10; i++) { const b = i / 10 * TAU; smoke(x, C.x + cos(b) * (30 + e * 90), 126 + sin(b) * 9 - e * 8, 9 + e * 9, '#8aa0b8', (1 - u) * 0.6, i); }
      }
      hits(x, c, t, hit, { color: '#7ad0ff', r: 32 });
    });
    c.k.shake(420, 1, 160); c.k.shake(560, 3.6, hit);
  },
};

export const AX_O12_A = { ox_o12_nobu: nobu, ox_o12_saiki: saiki, ox_o12_bakuryu: bakuryu, ox_o12_bakuryu_ret: bakuryuRet };
void H; void rgba;
