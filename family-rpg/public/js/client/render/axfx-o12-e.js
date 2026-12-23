// 第137回 G（o12）: ロゼッタ「流星群とチコの大行進」・千年の大魔法使い「千年の花の大魔法」・ニューカワイイ「世界一かわいいライブ」・五つ星シェフ「五つ星のフルコース」
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex,
  spr, put, shape, fill, line, starD, heartD, glow, rays, flare, ring, smoke, ribbon, along, curve, fire,
  backdrop, skyFill, stars, ground, scene, hits, bless, scatter,
} from './axfx-o12-kit.js';

// ═════════════ 流星群とチコの大行進 ═════════════
const KID = ['#ffd23a', '#5ac8ff', '#ff8ac8', '#7ae08a', '#c89aff'];
// 星の 子（この ゲームの 子: とがった 5つの 角・小さな マント・ブーツ・すずの つえ）
const starKid = (i, f) => spr(`rzK${i}${f}`, 42, 46, (g) => {
  const col = KID[i], o = { hi: mixHex(col, '#ffffff', 0.7), lo: mixHex(col, '#6a2a8a', 0.4), line: mixHex(col, '#2a0a4a', 0.75), lw: 0.9, e: 1.5 };
  shape(g, 'M-9 -2Q-18 8 -17 17Q-10 14 -6 18Q0 14 6 18Q10 14 16 17Q17 8 9 -2Z', mixHex(col, '#4a2ac0', 0.6), { lw: 0.8 });
  shape(g, f ? 'M-7 12L-9 19Q-14 20 -11 22L-5 21L-3 13Z' : 'M-6 12L-5 20Q-9 22 -5 23L0 22L-1 13Z', '#ffffff', { lw: 0.8 }); shape(g, f ? 'M4 12L6 20Q3 23 8 23L12 21L8 12Z' : 'M5 12L9 18Q8 22 13 20L14 17L9 11Z', '#ffffff', { lw: 0.8 });
  shape(g, starD(0, 0, 17, 5, 0.62), col, o);
  fill(g, 'E-4.6 -1 1.9 2.8E4.6 -1 1.9 2.8', '#2a1440'); fill(g, 'E-5.2 -2 0.7 0.9E4 -2 0.7 0.9', '#ffffff'); fill(g, 'E-8 3 1.8 1.2E8 3 1.8 1.2', '#ff6a8a', 0.6); line(g, f ? 'M-2.4 3Q0 6.6 2.4 3' : 'M-2 3.4Q0 5 2 3.4', '#7a1a3a', 1);
  line(g, 'M13 6L18 -8', '#a86a2a', 1.6); shape(g, starD(18.4, -11, 4.6), '#fff6b0', { lw: 0.6, rim: 0.9 });
});
const meteor = (i) => spr(`rzM${i}`, 90, 30, (g) => {
  const col = KID[i]; const gr = g.createLinearGradient(-44, 0, 34, 0); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.6, rgba(col, 0.55)); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(-44, 0); g.quadraticCurveTo(0, -11, 32, -9); g.lineTo(32, 9); g.quadraticCurveTo(0, 11, -44, 0); g.fill();
  glow(g, 32, 0, 14, col, 1); shape(g, starD(32, 0, 10, 5, 0.55, 0.3), mixHex(col, '#ffffff', 0.35), { lw: 0.8, rim: 0.9, line: mixHex(col, '#2a0a4a', 0.6) });
}, 4);
const milky = curve([-14, 74], [60, 22], [180, 96], [272, 38], 40);
const rosetta = {
  charge: { color: '#8ad8ff', color2: '#ffffff' }, sfx: 'ax_o12_rosetta', allyFx: 'light', pal: 'light', rich: KID,
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 240, L - 340, L - 20);
      backdrop(x, 'rosetta', a, (g) => {
        skyFill(g, [[0, '#04042a'], [0.5, '#12226a'], [0.8, '#1a6a9a'], [1, '#0a2a5a']]);
        for (let i = 0; i < 90; i++) { const u = i / 90, [px, py] = along(milky, u), r = 16 + hash(i) * 22; glow(g, px + (hash(i * 3) - 0.5) * 20, py + (hash(i * 7) - 0.5) * 26, r, ['#5a7aff', '#c86ae0', '#4ad0e0'][i % 3], 0.2); }
        stars(g, 240, 51, 150);
        // うずまき 銀河・わっかの 星
        g.save(); g.translate(204, 30); g.rotate(-0.4); g.scale(1, 0.45); glow(g, 0, 0, 26, '#ffe9c0', 1); for (let k = 0; k < 2; k++) for (let i = 0; i < 60; i++) { const u = i / 60, b = k * PI + u * 5.4, r = 4 + u * 34; g.globalAlpha = 1 - u * 0.8; g.fillStyle = ['#ffffff', '#ffc8f0', '#8ad8ff'][i % 3]; g.beginPath(); g.arc(cos(b) * r, sin(b) * r, 2.2 - u, 0, TAU); g.fill(); } g.restore();
        shape(g, 'E38 34 15 15', '#ff9a7a', { hi: '#ffe0b0', lo: '#8a2a6a', lw: 0.8, e: 1.8 }); line(g, 'M27 30Q38 34 50 29M25 37Q38 41 52 36', '#ffd8b8', 1.6, 0.6); g.save(); g.translate(38, 34); g.rotate(-0.35); g.scale(1, 0.26); g.beginPath(); g.arc(0, 0, 25, -0.25, PI + 0.25); g.lineWidth = 4.4; g.strokeStyle = '#ffe9a0'; g.stroke(); g.restore();
        // ガラスの ゆか
        const fl = g.createLinearGradient(0, 100, 0, 150); fl.addColorStop(0, 'rgba(120,220,255,0.55)'); fl.addColorStop(1, 'rgba(20,30,110,0.9)'); g.fillStyle = fl; g.fillRect(-8, 101, 272, 60); g.fillStyle = '#d8f6ff'; g.fillRect(-8, 101, 272, 1.2);
        for (let i = 0; i < 26; i++) fill(g, starD(hash(i) * W, 106 + hash(i * 3) * 36, 1.4 + hash(i * 9) * 2.6), '#bfeaff', 0.4);
        g.save(); g.translate(128, 124); g.scale(1, 0.22); glow(g, 0, 0, 110, '#8ae0ff', 0.6); g.restore();
      });
      // 天の川の 道 が 光る
      const ra = env(t, 60, 260, hit + 60, hit + 300) * a, n = Math.max(3, Math.round(41 * easeOut(seg(t, 60, 420))));
      if (ra > 0) { const q = milky.slice(0, n).map(([px, py]) => [px, py + 17]); ribbon(x, q, 15, ['#3a8aff', '#a8e8ff', '#ffffff'], ra * 0.8, { prof: (u) => Math.min(1, (1 - u) * 6 + 0.1) }); for (let i = 0; i < 26; i++) { const [px, py] = along(milky, (i / 26 + t / 5000) % 1 * n / 41); put(x, spr('rzD', 8, 8, (g) => fill(g, starD(0, 0, 3.6, 4, 0.3), '#ffffff')), px, py + 17 + sin(i * 5) * 6, { a: ra * (0.5 + 0.5 * sin(t / 60 + i * 2)), s: 0.9 }); } }
      // 流れ星の 雨（おく）
      for (let i = 0; i < 16; i++) { const t0 = 120 + i * 62, u = (t - t0) / 420; if (u <= 0 || u >= 1) continue; const sx = 90 + hash(i * 3) * 220, sy = -20 - hash(i) * 30; put(x, meteor(i % 5), sx - u * 170, sy + u * 120, { r: PI - 0.615 + PI * 0, s: 0.42 + hash(i * 7) * 0.24, a: Math.min(1, (1 - u) * 4) * a * 0.9, sy: -1 }); }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, L - 260, L - 20);
      // 行進
      for (let i = 0; i < 8; i++) {
        const u = (t - 90 - i * 72) / 900; if (u <= 0) continue;
        const v = Math.min(u * 1.12, 0.94 - i * 0.112 + (h > 0 ? 0 : 0)), [px, py] = along(milky, Math.max(0, v));
        const bob = Math.abs(sin(t / 68 + i * 1.6)) * 6, jump = h > 60 ? Math.abs(sin((h - 60) / 95 + i * 0.8)) * 10 : 0;
        glow(x, px, py - bob - jump, 20, KID[i % 5], 0.55 * out);
        put(x, starKid(i % 5, sin(t / 68 + i * 1.6) > 0 ? 1 : 0), px, py - bob - jump, { s: 0.74, r: sin(t / 90 + i) * 0.12, a: out });
      }
      // 手前の 流れ星が 敵へ
      for (let i = 0; i < 9; i++) { const at = hit - 330 + i * 46, u = (t - at) / 250, p = c.targets[i % c.n]; if (u <= 0) continue; const ex = p.x + (hash(i) - 0.5) * 30, ey = p.y + (hash(i * 3) - 0.5) * 14; if (u < 1) put(x, meteor(i % 5), lerp(ex + 130, ex, u), lerp(ey - 124, ey, u), { r: PI - 0.76, sy: -1, s: 0.86 }); else if (u < 2) { const v = u - 1; flare(x, ex, ey, 9 + easeOut(v) * 17, KID[i % 5], '#ffffff', 1 - v, { n: 5, r: i }); } }
      // さいごの 大すい星
      const b = seg(t, hit - 260, hit), af = 1 - seg(h, 0, 160);
      if (b > 0 && af > 0) { const e = easeIn(b), px = lerp(290, C.x, e), py = lerp(-60, C.y - 4, e); glow(x, px, py, 60, '#8ad8ff', af * 0.9); put(x, meteor(0), px + 26, py - 24, { r: PI - 0.76, sy: -1, s: 2.1, a: af }); }
      if (h >= 0) {
        const u = seg(h, 0, 560), e = easeOut(u);
        glow(x, C.x, C.y, 40 + e * 90, '#9ae0ff', (1 - u) * 0.85); flare(x, C.x, C.y, 30 + e * 74, '#ffd23a', '#ffffff', (1 - u) ** 1.3 * 0.95, { n: 5, r: -0.3 + e * 0.5 });
        KID.forEach((col, i) => ring(x, C.x, C.y + 6, 12 + e * (58 + i * 25), col, (1 - u) * 0.9, { sy: 0.5 }));
      }
      hits(x, c, t, hit, { color: '#8ad8ff', r: 26, n: 10 });
      scatter(t, hit, L - hit, 46, C.x, C.y - 6, { v: 320, up: 80, g: 150, seed: 19 }, (px, py, k, i, sp) => put(x, spr(`rzs${i % 5}`, 10, 10, (g) => shape(g, starD(0, 0, 4.4, 5, 0.55), KID[i % 5], { lw: 0.4, rim: 0.9 })), px, py, { r: sp, a: 1 - k * k, s: 0.6 + hash(i) * 0.7 }));
      bless(x, t, hit + 120, L - hit - 140, '#8ae0ff', (g, px, py, k, i) => put(g, spr(`rzs${i % 5}`, 10, 10, (q) => shape(q, starD(0, 0, 4.4, 5, 0.55), KID[i % 5], { lw: 0.4, rim: 0.9 })), px, py, { a: k, r: t / 200 + i }));
    });
    c.k.shake(320, 1, hit - 300); c.k.shake(460, 3.4, hit);
  },
};

// ═════════════ 千年の花の大魔法 ═════════════
const circle = (v) => spr(`snC${v}`, 160, 160, (g) => {
  const A = ['#c8b0ff', '#8ad0ff', '#ffb8e8'][v], B = '#ffffff';
  glow(g, 0, 0, 78, A, 0.28); line(g, 'E0 0 76 76', A, 2.4); line(g, 'E0 0 76 76', B, 0.9); line(g, 'E0 0 66 66', A, 1.4); line(g, 'E0 0 30 30', A, 1.6); line(g, 'E0 0 27 27', B, 0.6);
  // 花びらの もよう
  const n = [8, 6, 12][v]; for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU); fill(g, 'M30 0Q46 -13 64 0Q46 13 30 0Z', A, 0.28); line(g, 'M30 0Q46 -13 64 0Q46 13 30 0Z', B, 0.9, 0.95); line(g, 'M34 0L58 0', A, 0.7); shape(g, 'E71 0 2.6 2.6', A, { lw: 0.4 }); g.restore(); }
  for (let i = 0; i < 48; i++) { g.save(); g.rotate(i / 48 * TAU); line(g, ['M68.6 -1.6L73.4 1.6', 'M68.6 0L73.4 0M71 -1.6L71 1.6', 'M68.6 1.4L71 -1.6L73.4 1.4'][i % 3], B, 0.6, 0.85); g.restore(); }
  for (let i = 0; i < 5; i++) { g.save(); g.rotate(i / 5 * TAU); fill(g, 'M4 0Q14 -9 24 0Q14 9 4 0Z', B, 0.5); g.restore(); } fill(g, 'E0 0 4.4 4.4', '#fff2b0');
}, 3);
const BLUE = ['#5a8aff', '#8ab8ff', '#c8a8ff', '#ffffff'];
const petalFlower = (i) => spr(`snF${i}`, 26, 26, (g) => { const col = BLUE[i]; for (let k = 0; k < 6; k++) { g.save(); g.rotate(k / 6 * TAU); shape(g, 'M1 0Q5 -5.6 11.4 -2Q12.4 0 11.4 2Q5 5.6 1 0Z', col, { lw: 0.45, line: mixHex(col, '#1a1a6a', 0.6) }); g.restore(); } shape(g, 'E0 0 2.8 2.8', '#ffe9a0', { lw: 0.5 }); }, 5);
const FIELD = Array.from({ length: 84 }, (_, i) => { const k = hash(i * 3) ** 0.8; return { x: hash(i * 7) * 272 - 8, y: 103 + k * 42, s: 0.36 + k * 0.62, v: i % 4 }; }).sort((a, b) => a.y - b.y);
const sennen = {
  charge: { color: '#c8b0ff', color2: '#ffffff' }, sfx: 'ax_o12_sennen', allyFx: 'light', pal: 'void', rich: ['#c8b0ff', '#8ad0ff', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 260, L - 340, L - 20), h = t - hit;
      backdrop(x, 'sennen', a, (g) => {
        // 夜明け前の 丘・古い 塔・大きな 月
        skyFill(g, [[0, '#0c1046'], [0.35, '#3a3a92'], [0.58, '#9a8ad8'], [0.66, '#ffd8d0']]); stars(g, 160, 61, 90);
        glow(g, 58, 34, 56, '#dfe6ff', 0.7); shape(g, 'E58 34 20 20', '#f4f2ff', { hi: '#ffffff', lo: '#b0b0e8', line: '#ffffff', lw: 0.5, rim: 0.4, in: 0.15 });
        fill(g, 'M-8 100L-8 78Q40 56 90 82Q130 60 180 80Q220 64 264 82L264 104Z', '#5a5aa8'); fill(g, 'M-8 106L-8 92Q70 74 140 92Q210 78 264 94L264 106Z', '#3a3c86');
        for (const [bx, s] of [[214, 1], [232, 0.7]]) { g.save(); g.translate(bx, 86); g.scale(s, s); shape(g, 'M-7 0L-6 -38L6 -38L7 0Z', '#6a6ab8', { lw: 0.7, h: 1 }); shape(g, 'M-9 -37L0 -58L9 -37Z', '#8a4a9a', { lw: 0.7 }); fill(g, 'R-2 -30 4 6 2R-2 -16 4 6 2', '#ffe9a0'); g.restore(); }
        ground(g, 100, '#4a6aa8', '#141a52'); for (let i = 0; i < 160; i++) { const k = hash(i * 3), px = hash(i * 7) * 270 - 6, py = 102 + k * 44; line(g, `M${px} ${py}Q${px + 1} ${py - 3} ${px + 2.4} ${py - 4 - k * 3}`, i % 2 ? '#7a9ae0' : '#2a3a8a', 0.7, 0.8); }
      });
      // 花畑: まん中から 波のように さく
      const w = seg(h, -40, 420) * 170;
      if (w > 0) for (const f of FIELD) { const u = back(clamp01((w - Math.abs(f.x - C.x) - (f.y - 104) * 0.4) / 34)); if (u > 0) put(x, petalFlower(f.v), f.x + sin(t / 260 + f.x) * 0.8, f.y - u * 3, { s: f.s * u, sy: 0.72, a, r: f.x }); }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(h, 40, 380);
      // 正面の 花の 魔法じん → 空に ならぶ 5だんの 魔法じん
      const f0 = env(t, 40, 220, 430, 560);
      if (f0 > 0) { const s = lerp(0.3, 0.86, easeOut(seg(t, 40, 360))) + seg(t, 430, 560) * 0.5; rays(x, 128, 64, 104, '#d8c8ff', f0 * 0.7, { r: t / 1500 }); put(x, circle(2), 128, 64, { s, r: t / 900, a: f0 }); put(x, circle(0), 128, 64, { s: s * 0.56, r: -t / 600, a: f0 }); }
      const n = 5;
      for (let k = 0; k < n; k++) {
        const u = back(seg(t, 380 + k * 70, 560 + k * 70)) * out; if (u <= 0.01) continue;
        const y = lerp(10, 92, k / (n - 1)), s = (1.12 - k * 0.15) * (1 + (h > 0 ? easeOut(seg(h, 0, 380)) * 0.6 : 0)), hot = Math.max(0, 1 - Math.abs(t - (hit - 150 + k * 32)) / 90);
        x.save(); x.translate(lerp(128, C.x, k / (n - 1)), y); x.scale(1, 0.24); put(x, circle(k % 3), 0, 0, { s: s * u * (1 + hot * 0.12), r: (k % 2 ? -1 : 1) * t / 700, a: Math.min(1, u) * (0.85 + hot * 0.15) }); x.restore();
        if (hot > 0) ring(x, lerp(128, C.x, k / 4), y, 80 * s, '#ffffff', hot, { sy: 0.24 });
      }
      // 白い 光の 柱
      const b = env(t, hit - 170, hit - 20, hit + 160, hit + 420);
      if (b > 0) {
        const wd = (c.n > 1 ? 60 : 40) * (0.4 + b * 0.6), top = -10, y1 = lerp(top, 128, easeIn(seg(t, hit - 170, hit)));
        put(x, spr('snB', 60, 60, (g) => { const gr = g.createLinearGradient(-30, 0, 30, 0); for (const [o, col] of [[0, 'rgba(120,90,255,0)'], [0.2, 'rgba(150,120,255,0.75)'], [0.38, '#e8e0ff'], [0.5, '#ffffff'], [0.62, '#e8e0ff'], [0.8, 'rgba(120,190,255,0.75)'], [1, 'rgba(90,150,255,0)']]) gr.addColorStop(o, col); g.fillStyle = gr; g.fillRect(-30, -30, 60, 60); }, 2), C.x, (top + y1) / 2, { w: wd * 2, h: y1 - top + 4, a: b * 0.92 });
        for (let i = 0; i < 3; i++) { const q = []; for (let k = 0; k <= 22; k++) { const v = k / 22, bb = v * 9 - t / 70 + i * TAU / 3; q.push([C.x + cos(bb) * wd * 0.7, lerp(top, y1, v) + sin(bb) * 6]); } ribbon(x, q, 5, ['#8a6aff', '#d8c8ff', '#ffffff'], b, { over: true }); }
      }
      if (h >= 0) { const u = seg(h, 0, 520), e = easeOut(u); glow(x, C.x, 112, 40 + e * 90, '#c8b0ff', (1 - u) * 0.9); ring(x, C.x, 122, 20 + e * 170, '#c8b8ff', 1 - u, { sy: 0.25 }); ring(x, C.x, C.y, 14 + e * 110, '#8ad0ff', (1 - u) * 0.8, { sy: 0.8 }); }
      hits(x, c, t, hit, { color: '#b8a0ff', r: 28, n: 12 });
      scatter(t, hit, L - hit, 54, C.x, C.y, { v: 300, up: 110, g: 50, seed: 33 }, (px, py, k, i, sp) => put(x, spr(`snP${i % 4}`, 11, 8, (g) => shape(g, 'M-4.6 0Q-1 -3.6 3.6 -2.4Q5 0 3.6 2.4Q-1 3.6 -4.6 0Z', BLUE[i % 4], { lw: 0.3, line: '#4a5ac0' })), px + sin(k * 10 + i) * 7, py, { r: sp * 0.3 + i, sy: 0.4 + Math.abs(cos(sp)) * 0.6, a: 1 - k ** 3, s: 0.8 + hash(i) * 0.6 }));
      bless(x, t, hit + 100, L - hit - 120, '#b8d0ff', (g, px, py, k, i) => put(g, petalFlower(i % 4), px, py, { a: k, s: 0.5, r: t / 500 + i }));
    });
    c.k.shake(420, 3, hit);
  },
};

// ═════════════ 世界一かわいいライブ ═════════════
const idol = (f) => spr(`nkI${f}`, 58, 78, (g) => {
  const hair = { hi: '#ffe0f0', lo: '#b03a8a', line: '#5a1048', lw: 0.9, e: 1.5 };
  for (const s of [-1, 1]) { const d = f ? 2 : -2; shape(g, `M${s * 9} -24Q${s * 24} ${-28 + d} ${s * 24} ${-12 + d}Q${s * 26} ${2 + d} ${s * 17} ${8 + d}Q${s * 20} ${-4 + d} ${s * 9} -16Z`, '#ff8ac8', hair); shape(g, heartD(s * 12, -27, 4.4), '#ff3a7a', { lw: 0.6, rim: 0.9 }); }
  line(g, `M-4 22L${f ? -8 : -5} 34`, '#ffdcc8', 4); line(g, `M4 22L${f ? 6 : 9} 34`, '#ffdcc8', 4); shape(g, `E${f ? -9 : -6} 35 4 2.6`, '#ff5aa0', { lw: 0.6 }); shape(g, `E${f ? 7 : 10} 35 4 2.6`, '#ff5aa0', { lw: 0.6 });
  shape(g, 'M-7 4Q-22 18 -20 24Q-15 21 -12 25Q-7 21 -3 26Q0 22 4 26Q8 21 12 25Q15 21 20 24Q22 18 7 4Z', '#ff7ac0', { hi: '#fff0f8', lo: '#d02a80', lw: 0.9, e: 1.6 }); line(g, 'M-17 19Q0 13 17 19', '#ffffff', 1.6);
  shape(g, 'M-8 -6Q0 -3 8 -6L7 6Q0 9 -7 6Z', '#ffffff', { lo: '#ffb0d8', lw: 0.8 }); shape(g, heartD(0, -1, 3.2), '#ff3a7a', { lw: 0.5 });
  line(g, `M-8 -4L${f ? -17 : -16} ${f ? -14 : 4}`, '#ffdcc8', 3.6); line(g, 'M8 -4L11 -10', '#ffdcc8', 3.6); line(g, 'M11 -8L9 -15', '#5a5a7a', 2.2); shape(g, 'E8.6 -16.4 2.6 2.6', '#ffd23a', { lw: 0.6 });
  shape(g, 'M-12 -20Q-13 -8 -6 -5Q0 -2 6 -5Q13 -8 12 -20Q10 -30 0 -30Q-10 -30 -12 -20Z', '#ffe4d0', { lo: '#ffb8a8', lw: 0.8 });
  shape(g, 'M-13.6 -14Q-17 -35 0 -36Q17 -35 13.6 -14Q12 -22 8 -26Q4 -20 -1 -25Q-6 -19 -10 -24Q-12 -20 -13.6 -14Z', '#ff8ac8', hair);
  fill(g, 'E-5 -14 2.2 3E5 -14 2.2 3', '#7a1a6a'); fill(g, 'E-5.6 -15.2 0.9 1.1E4.4 -15.2 0.9 1.1', '#ffffff'); fill(g, 'E-8.4 -9.6 2 1.2E8.4 -9.6 2 1.2', '#ff6a9a', 0.6); shape(g, 'M-2.4 -9.6Q0 -5 2.4 -9.6Z', '#e03a5a', { lw: 0.5 });
  shape(g, 'M-7 -34L-8 -41L-3 -37L0 -43L3 -37L8 -41L7 -34Q0 -37 -7 -34Z', '#ffd23a', { lw: 0.7, rim: 0.9 });
}, 5);
const bigHeart = () => spr('nkH', 124, 116, (g) => {
  shape(g, heartD(0, 0, 46), '#ff5aa8', { hi: '#ffe8f6', lo: '#b01070', line: '#ffffff', lw: 2.6, e: 3, rim: 0.7 }); shape(g, heartD(0, 1, 33), '#ff8ac8', { hi: '#ffffff', lo: '#ff3a90', line: '#ffd8ee', lw: 1.2, e: 2.2 });
  fill(g, 'M-34 -16Q-34 -34 -20 -36Q-28 -28 -27 -14Z', '#ffffff', 0.85); fill(g, starD(0, -3, 13), '#fff2b0'); line(g, starD(0, -3, 13), '#ff9a3a', 1);
}, 3.6);
const HC = ['#ff5aa8', '#ffb0dc', '#ffd23a', '#8ad8ff', '#c89aff'];
const heart = (i) => spr(`nkh${i}`, 16, 15, (g) => shape(g, heartD(0, 0, 5.8), HC[i], { lw: 0.5, rim: 0.9 }), 5);
const kawaii = {
  charge: { color: '#ff8ac8', color2: '#ffffff' }, sfx: 'ax_o12_kawaii', allyFx: 'light', pal: 'pink', rich: HC,
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 200, L - 320, L - 20);
      backdrop(x, 'kawaii', a, (g) => {
        skyFill(g, [[0, '#2a0a5a'], [0.4, '#8a1a9a'], [0.75, '#ff5ab0'], [1, '#5a1a7a']]);
        // 大きな ハートの 門・リボン・LED の 点
        for (let j = 0; j < 14; j++) for (let i = 0; i < 38; i++) { g.fillStyle = HC[(i + j) % 5]; g.globalAlpha = 0.12 + hash(i * 7 + j * 3) * 0.3; g.beginPath(); g.arc(i * 7.2 - 4, j * 7 + 2, 1.5, 0, TAU); g.fill(); } g.globalAlpha = 1;
        glow(g, 128, 56, 100, '#ffb0e0', 0.7); for (const [r, w, col] of [[66, 7, '#ff3a90'], [66, 4.6, '#ffc8e8'], [66, 1.6, '#ffffff'], [55, 2.4, '#ffd23a']]) line(g, heartD(128, 58, r), col, w);
        for (let i = 0; i < 28; i++) { const u = i / 28 * TAU, hx = 16 * sin(u) ** 3, hy = -(13 * cos(u) - 5 * cos(2 * u) - 2 * cos(3 * u) - cos(4 * u)); glow(g, 128 + hx * 3.9, 54 + hy * 3.9, 7, '#fff6d0', 1); }
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) shape(g, `M${128 + s * (78 + i * 22)} -8Q${128 + s * (64 + i * 22)} 40 ${128 + s * (100 + i * 22)} 100L${128 + s * (118 + i * 22)} 100Q${128 + s * (86 + i * 22)} 40 ${128 + s * (98 + i * 22)} -8Z`, ['#d03a90', '#a02a8a', '#701a78'][i], { h: 1, lw: 0.6, rim: 0.3 });
        shape(g, 'M-8 100Q128 90 264 100L264 152L-8 152Z', '#ff8ac8', { hi: '#ffe0f2', lo: '#6a1a8a', lw: 0.8 }); for (let i = 0; i < 30; i++) glow(g, i * 9, 100 - sin(i / 29 * PI) * 5, 5, i % 2 ? '#ffffff' : '#ffe07a', 0.95);
        for (let i = 0; i < 9; i++) fill(g, heartD(16 + i * 28, 122 + (i % 2) * 9, 4.4), '#ffffff', 0.22);
      });
      // ライト
      for (let i = 0; i < 6; i++) { const b = sin(t / 260 + i * 1.1) * 0.34 + (i - 2.5) * 0.17; put(x, spr(`nkL${i % 5}`, 44, 150, (g) => { const gr = g.createLinearGradient(0, -75, 0, 75); gr.addColorStop(0, rgba(HC[i % 5], 0.7)); gr.addColorStop(1, rgba(HC[i % 5], 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(-2, -75); g.lineTo(2, -75); g.lineTo(20, 75); g.lineTo(-20, 75); g.fill(); }, 2), 18 + i * 44 - sin(b) * 70, 60, { r: b, a: a * 0.8 }); }
      // アイドル（うしろの 台の 上で おどる）
      const s = back(seg(t, 80, 300)) * a, jump = Math.abs(sin(t / 118)) * 6;
      if (s > 0) { const j2 = env(t, hit - 260, hit - 130, hit - 60, hit + 60) * 14; put(x, idol(Math.floor(t / 118 / PI * 1) % 2), 128, 66 - jump - j2 + (1 - s) * 40, { s: 0.98, a: Math.min(1, s), r: sin(t / 118) * 0.05 }); }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, L - 260, L - 20), q = env(t, 80, 260, L - 280, L - 40);
      // 客席の ペンライト（下の はし）
      for (let i = 0; i < 26; i++) { const px = i * 10.4 - 2, py = 148 - hash(i * 3) * 7, b = sin(t / 118 + (i % 3) * 0.3) * 0.42, col = HC[i % 5]; x.save(); x.globalAlpha = q; x.translate(px, py); x.rotate(b); fill(x, 'E0 6 4.6 5', '#2a0a3e', 1); line(x, 'M2 2L2 -6', '#2a0a3e', 2); line(x, 'M2 -6L2 -17', col, 3.2, q); line(x, 'M2 -7L2 -16', '#ffffff', 1.2, q); x.restore(); glow(x, px + sin(b) * 13 + 2, py - 12, 9, col, q * 0.7); }
      // うかぶ ハート
      for (let i = 0; i < 24; i++) { const u = (t / 1000 + hash(i)) % 1; put(x, heart(i % 5), hash(i * 5) * W + sin(u * 7 + i) * 7, 134 - u * 126, { a: q * sin(u * PI) * 0.95, s: 0.6 + hash(i * 3) * 0.6, r: sin(t / 200 + i) * 0.3 }); }
      // 特大の ハートが ふくらんで 敵へ
      const g0 = back(seg(t, 480, 760)), f = easeIn(seg(t, hit - 140, hit)), af = 1 - seg(h, 0, 280);
      if (g0 > 0 && af > 0) { const beat = 1 + Math.max(0, sin(t / 58)) * 0.05, s = g0 * lerp(0.7, 0.95, f) * beat + (h > 0 ? easeOut(seg(h, 0, 280)) * 1 : 0), px = lerp(128, C.x, f), py = lerp(46, C.y - 6, f); glow(x, px, py, 76 * s, '#ff8ac8', af * 0.8); rays(x, px, py, 96 * s, '#ffe0f2', af * 0.7, { r: t / 900, n: 18 }); put(x, bigHeart(), px, py, { s, a: af * (h > 0 ? 0.85 : 1), r: sin(t / 130) * 0.06 }); }
      if (h >= 0) { const u = seg(h, 0, 540), e = easeOut(u); for (let k = 0; k < 3; k++) { const v = clamp01(u * 1.3 - k * 0.14); if (v > 0 && v < 1) line(x, heartD(C.x, C.y, 12 + easeOut(v) * (70 + k * 18)), HC[k], 5 * (1 - v), 1 - v); } for (let i = 0; i < 18; i++) { const b = i / 18 * TAU; put(x, heart(i % 5), C.x + cos(b) * (14 + e * 104), C.y + sin(b) * (10 + e * 62), { s: 1.7 * (1 - u * 0.5), a: 1 - u * u, r: b }); } glow(x, C.x, C.y, 40 + e * 70, '#ffb0dc', (1 - u) * 0.8); }
      hits(x, c, t, hit, { color: '#ff8ac8', r: 24, n: 10 });
      scatter(t, hit + 60, L - hit - 60, 46, 128, 20, { v: 300, up: 0, g: 110, seed: 37, sy: 0.3 }, (px, py, k, i, sp) => { x.save(); x.translate(px, py); x.rotate(sp); x.globalAlpha = (1 - k * k) * out; x.fillStyle = HC[i % 5]; x.fillRect(-2.2, -1.2, 4.4, 2.4 * Math.abs(cos(sp * 1.7)) + 0.3); x.restore(); });
      bless(x, t, hit + 100, L - hit - 120, '#ff9ad0', (g, px, py, k, i) => put(g, heart(i % 5), px, py, { a: k, s: 0.9 }));
    });
    c.k.shake(420, 2.8, hit);
  },
};

// ═════════════ 五つ星のフルコース ═════════════
const cloche = () => spr('fcC', 48, 36, (g) => { shape(g, 'M-20 12Q-20 -12 0 -12Q20 -12 20 12Z', '#e0e6f4', { hi: '#ffffff', lo: '#6a7aa8', line: '#2a3050', lw: 1, e: 1.8 }); fill(g, 'M-15 6Q-15 -6 -5 -9Q-11 -2 -11 7Z', '#ffffff', 0.9); shape(g, 'E0 -14 3 3', '#ffd23a', { lw: 0.7 }); shape(g, 'R-22 11 44 3.6 1.8', '#ffd86a', { lw: 0.7 }); }, 5);
const plate = 'E0 11 21 5';
const DISH = [
  (g) => { shape(g, 'M-15 0Q-14 12 0 12Q14 12 15 0Z', '#ffffff', { lo: '#a8b0d0', lw: 0.8 }); shape(g, 'E0 0 15 4.6', '#ffa03a', { hi: '#ffe0a0', lw: 0.6 }); fill(g, 'M-5 0Q0 -2.6 5 0Q0 2 -5 0Z', '#fff6e0'); fill(g, 'E3 -0.6 1.2 0.8E-7 0.6 1 0.7', '#4ab84a'); },
  (g) => { for (const [a, b, r, col] of [[-8, 4, 6, '#5ac04a'], [7, 4, 6.4, '#8ad85a'], [0, 1, 6.6, '#4aa03a'], [-3, -3, 4.4, '#a8e86a']]) shape(g, `E${a} ${b} ${r} ${r * 0.8}`, col, { lw: 0.6 }); for (const [a, b] of [[-9, 0], [5, -1], [9, 5]]) shape(g, `E${a} ${b} 2.8 2.8`, '#ff4a3a', { lw: 0.5, rim: 0.9 }); shape(g, starD(0, -6, 3), '#fff2a0', { lw: 0.4 }); },
  (g) => { shape(g, 'M-15 4Q-6 -8 8 -2L16 -8L15 8L8 5Q-6 12 -15 4Z', '#ff8a7a', { hi: '#ffe0d0', lo: '#b83a4a', lw: 0.8 }); line(g, 'M-7 -1Q-5 4 -7 7M-1 -3Q1 3 -1 8M5 -2Q6 2 5 6', '#ffffff', 0.9, 0.8); fill(g, 'E-10 2 1.2 1.2', '#1a1030'); shape(g, 'E11 9 3.4 2.4', '#ffe83a', { lw: 0.5 }); },
  (g) => { shape(g, 'M-14 5Q-16 -7 -2 -8Q14 -9 14 2Q14 9 2 10Q-12 11 -14 5Z', '#a84a2a', { hi: '#ffb07a', lo: '#4a140a', lw: 0.9, e: 1.6 }); line(g, 'M-9 -3L-3 7M-3 -6L4 7M4 -6L10 4', '#4a140a', 1.3); shape(g, 'M-3 -5L3 -7L5 -3L-1 -1Z', '#ffe9a0', { lw: 0.5 }); fill(g, 'E12 9 2.4 1.8E-13 9 2 1.6', '#4ab84a'); },
  (g) => { shape(g, 'M-13 9L-13 -1L13 -1L13 9Q0 13 -13 9Z', '#fff2e0', { lo: '#d89a7a', lw: 0.8 }); line(g, 'M-13 4Q0 8 13 4', '#ff6a8a', 2); shape(g, 'M-14 0Q-14 -6 0 -6Q14 -6 14 0Q10 4 7 1Q4 5 0 1Q-4 5 -7 1Q-10 4 -14 0Z', '#ff9ac0', { hi: '#fff0f6', lw: 0.7 }); shape(g, heartD(0, -10, 4.4), '#ff3a4a', { lw: 0.6, rim: 0.9 }); },
];
const dish = (i) => spr(`fcD${i}`, 48, 40, (g) => { shape(g, plate, '#ffffff', { lo: '#a8b0d0', line: '#3a4060', lw: 0.8 }); DISH[i](g); }, 5);
const pan = () => spr('fcP', 130, 56, (g) => { line(g, 'M30 -4L62 -18', '#14101e', 9); line(g, 'M30 -4L62 -18', '#6a3a1e', 6); fill(g, 'E59 -17 1.4 1.4', '#ffd86a'); shape(g, 'M-44 -6Q-40 18 -4 18Q32 18 36 -6Z', '#3a3a4e', { hi: '#9a9ab8', lo: '#0c0a16', lw: 1.3, e: 2 }); shape(g, 'E-4 -6 40 9', '#2a2838', { hi: '#8a88a0', lo: '#14121e', lw: 1.2 }); g.save(); g.translate(-4, -6); g.scale(1, 0.22); glow(g, 0, 0, 38, '#ff8a2a', 1); g.restore(); }, 4);
const chef = {
  charge: { color: '#ffb03a', color2: '#ffffff' }, sfx: 'ax_o12_chef', allyFx: 'fire', pal: 'fire', rich: ['#ffd23a', '#ff8a2a', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, X = [30, 79, 128, 177, 226], Y = 66;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 220, L - 340, L - 20);
      backdrop(x, 'chef', a, (g) => {
        // 夜の 高級レストラン
        skyFill(g, [[0, '#2a0a1e'], [0.5, '#7a1a2a'], [0.8, '#b8402a']]);
        for (let i = 0; i < 9; i++) { shape(g, `M${i * 32 - 14} -8L${i * 32 + 18} -8L${i * 32 + 18} 90L${i * 32 - 14} 90Z`, i % 2 ? '#6a1428' : '#7e1c30', { h: 1, lw: 0.4, rim: 0.12, in: 0.1 }); }
        for (const wx of [48, 208]) { shape(g, `M${wx - 22} 62L${wx - 22} 18Q${wx} -6 ${wx + 22} 18L${wx + 22} 62Z`, '#ffd86a', { lw: 1 }); fill(g, `M${wx - 19} 60L${wx - 19} 19Q${wx} -2 ${wx + 19} 19L${wx + 19} 60Z`, '#101a4a'); for (let i = 0; i < 26; i++) fill(g, `E${wx - 17 + hash(i * 3 + wx) * 34} ${14 + hash(i * 7 + wx) * 44} 0.7 0.7`, ['#ffffff', '#ffe08a'][i % 2]); line(g, `M${wx} 4L${wx} 60M${wx - 19} 34L${wx + 19} 34`, '#ffd86a', 1.2); }
        line(g, 'M128 -8L128 6', '#ffd86a', 1.6); for (let k = 0; k < 2; k++) line(g, `M${104 + k * 8} ${8 + k * 7}Q128 ${24 + k * 7} ${152 - k * 8} ${8 + k * 7}`, '#ffd86a', 2); for (let i = 0; i < 9; i++) { const u = i / 8, px = 104 + u * 48, py = 8 + sin(u * PI) * 8; line(g, `M${px} ${py}L${px} ${py - 5}`, '#fff6e0', 1.6); glow(g, px, py - 7, 9, '#ffe9a0', 1); }
        glow(g, 128, 24, 90, '#ffc86a', 0.55);
        // 白い クロスの 長い テーブル（料理の 台）
        shape(g, 'M-10 76L266 76L270 98Q128 104 -14 98Z', '#fff6ec', { hi: '#ffffff', lo: '#d8a890', line: '#8a4a3a', lw: 0.7 }); for (let i = 0; i < 15; i++) line(g, `M${i * 19 - 4} 78Q${i * 19 - 1} 90 ${i * 19 - 5} 99`, '#d8a890', 1, 0.6); fill(g, 'M-10 76L266 76L266 78.6L-10 78.6Z', '#ffd86a');
        ground(g, 99, '#a8502e', '#2e0a16'); for (let j = 0; j < 5; j++) for (let i = -9; i < 10; i++) if ((i + j) & 1) { const y0 = 99 + (j / 5) ** 1.5 * 52, y1 = 99 + ((j + 1) / 5) ** 1.5 * 52, q = (y) => 9 + (y - 99) * 0.5; fill(g, `M${128 + i * q(y0) * 1.6} ${y0}L${128 + (i + 1) * q(y0) * 1.6} ${y0}L${128 + (i + 1) * q(y1) * 1.6} ${y1}L${128 + i * q(y1) * 1.6} ${y1}Z`, '#ffe0b0', 0.24); }
      });
      // 5つの 皿: ふたが あいて 料理 → 上に 星が ともる
      X.forEach((px, i) => {
        const t0 = 70 + i * 50, op = 340 + i * 80, u = seg(t, t0, t0 + 170); if (u <= 0) return;
        const y = lerp(-30, Y, easeIn(u)) - (u >= 1 ? Math.abs(sin(seg(t, t0 + 170, t0 + 300) * PI)) * 5 * (1 - seg(t, t0 + 170, t0 + 300)) : 0), o = easeOut(seg(t, op, op + 240));
        if (o > 0) { glow(x, px, y, 34, '#ffd86a', a * 0.8); rays(x, px, y - 2, 44, '#fff2b0', a * (1 - o * 0.5) * 0.9, { n: 12, r: i }); put(x, dish(i), px, y, { a, s: 1 }); for (let k = 0; k < 3; k++) { const v = (t / 700 + k / 3 + i * 0.13) % 1; smoke(x, px + (k - 1) * 7 + sin(v * 6 + k) * 3, y - 8 - v * 22, 3.4 + v * 5, '#ffffff', a * sin(v * PI) * 0.4, k); } }
        if (o < 1) put(x, cloche(), px + (i - 2) * 3 * o, y - 2 - o * 46, { a: a * (1 - o * o), r: (i % 2 ? 1 : -1) * o * 0.9 });
        const s = back(seg(t, op + 90, op + 270)); if (s > 0) { glow(x, px, 34, 22 * s, '#ffc83a', a); put(x, spr('fcS', 30, 30, (g) => shape(g, starD(0, 0, 13, 5, 0.5), '#ffc83a', { hi: '#fffde0', lo: '#c86a08', lw: 1, e: 1.8, rim: 0.95 })), px, 36, { s: s * (0.95 + 0.06 * sin(t / 80 + i)), a, r: (1 - s) * 4 }); }
      });
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit;
      // フライパンの 大きな フランベ
      const p = back(seg(t, hit - 420, hit - 220)) * (1 - easeIn(seg(h, 160, 380)));
      if (p > 0.01) { const tilt = -0.25 * env(t, hit - 200, hit - 60, hit + 40, hit + 200), px = 128, py = 168 - p * 36; const fl = env(t, hit - 300, hit - 120, hit + 60, hit + 300); fire(x, px - 4, py - 5, 78, 30 + fl * 40, t, fl * 0.95, { seed: 1 }); put(x, pan(), px, py, { r: tilt, s: 0.98 }); }
      // 炎の 波が 敵を つつむ
      const f = env(t, hit - 70, hit + 40, hit + 260, hit + 560);
      if (f > 0) { const wd = c.n > 1 ? 190 : 84; glow(x, C.x, C.y + 6, wd * 0.62, '#ff8a2a', f * 0.7); c.targets.forEach((q, i) => fire(x, q.x, Math.min(130, q.y + 24), 54, 78 * f, t + i * 90, f * 0.62, { seed: i * 2 + 3 })); }
      if (h >= 0) {
        const u = seg(h, 0, 520), e = easeOut(u);
        ring(x, C.x, 124, 20 + e * 160, '#ffb03a', 1 - u, { sy: 0.24 }); ring(x, C.x, C.y, 14 + e * 116, '#ffe08a', (1 - u) * 0.9, { sy: 0.8 });
        for (let i = 0; i < 5; i++) { const b = -PI / 2 + i * TAU / 5 + e * 0.6, r = 16 + e * 70; put(x, spr('fcS', 30, 30, (g) => shape(g, starD(0, 0, 13, 5, 0.5), '#ffc83a', { hi: '#fffde0', lo: '#c86a08', lw: 1, e: 1.8, rim: 0.95 })), C.x + cos(b) * r * 1.2, C.y - 6 + sin(b) * r * 0.8, { s: 1.1, a: 1 - u * u, r: e * 5 }); }
      }
      hits(x, c, t, hit, { color: '#ffa02a', r: 28 });
      scatter(t, hit, L - hit, 40, C.x, C.y + 8, { v: 220, up: 190, g: -20, seed: 43 }, (px, py, k, i) => { const r = 1.9 * (1 - k); glow(x, px, py, 5, '#ff8a2a', 1 - k); fill(x, `E${px.toFixed(1)} ${py.toFixed(1)} ${r.toFixed(2)} ${r.toFixed(2)}`, i % 2 ? '#ffe07a' : '#ffffff', 1 - k); });
      bless(x, t, hit + 120, L - hit - 140, '#ffc86a', (g, px, py, k, i) => put(g, dish(i % 5), px, py, { a: k, s: 0.42 }), 11);
    });
    c.k.shake(120, 0.8, 240); c.k.shake(460, 3.4, hit);
  },
};

export const AX_O12_E = { ox_o12_rosetta: rosetta, ox_o12_sennen: sennen, ox_o12_kawaii: kawaii, ox_o12_chef: chef };
void H; void easeInOut;
