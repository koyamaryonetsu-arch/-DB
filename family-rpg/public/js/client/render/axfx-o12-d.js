// 第137回 G（o12）: SMAP「世界に一つだけの花」・楽天ブラックカードマン・あの方「七つの子のメロディー」・ドラまた「ギガ・スレイブ」
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex,
  spr, put, shape, fill, line, starD, glow, rays, flare, ring, smoke, ribbon, curve,
  backdrop, skyFill, stars, ground, scene, hits, bless, scatter,
} from './axfx-o12-kit.js';

// ═════════════ 世界に一つだけの花 ═════════════
const FIVE = ['#ff4a5a', '#ffd23a', '#4a9aff', '#5ad86a', '#ff7ac8'];
// 5本とも ちがう 花（ばら・ひまわり・りんどう・チューリップ・ガーベラ）。花の まん中が (0,0)
const BLOOM = [
  (g) => { for (let k = 4; k >= 0; k--) for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + k * 0.6, r = 2 + k * 2.4; g.save(); g.translate(cos(b) * r, sin(b) * r * 0.92); g.rotate(b); shape(g, 'M-3 -5.4Q5 -7 6 0Q5 7 -3 5.4Q0 0 -3 -5.4Z', mixHex('#ff3a50', '#8a0a2a', k % 2 ? 0.25 : 0), { lw: 0.5 }); g.restore(); } shape(g, 'E0 0 2.6 2.6', '#c0142e', { lw: 0.5 }); },
  (g) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * TAU + k * 0.22); shape(g, 'M5 -2.4Q11 -3.6 16 0Q11 3.6 5 2.4Z', k ? '#ffd83a' : '#f0a01a', { lw: 0.5 }); g.restore(); } shape(g, 'E0 0 7 7', '#7a4218', { hi: '#c88a4a', lw: 0.8 }); for (let i = 0; i < 22; i++) { const b = i * 2.4, r = Math.sqrt(i) * 1.35; fill(g, `E${cos(b) * r} ${sin(b) * r} 0.6 0.6`, '#3a1a06'); } },
  (g) => { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * TAU); shape(g, 'M0 -3.4Q8 -7 15 0Q8 7 0 3.4Z', i % 2 ? '#3a7af0' : '#5a9aff', { lw: 0.6, e: 1.2 }); line(g, 'M3 0L12 0', '#d8ecff', 0.8, 0.8); g.restore(); } shape(g, 'E0 0 3.6 3.6', '#fff2a0', { lw: 0.6 }); for (let i = 0; i < 6; i++) fill(g, `E${cos(i * 1.05) * 5} ${sin(i * 1.05) * 5} 0.8 0.8`, '#ffd23a'); },
  (g) => { shape(g, 'M-11 -8Q-13 9 0 11Q13 9 11 -8Q7 -3 5 -11Q0 -3 -5 -11Q-7 -3 -11 -8Z', '#ff9a3a', { hi: '#ffe0a0', lo: '#c8401a', lw: 0.8, e: 1.5 }); shape(g, 'M-5 -11Q-7 6 0 11Q7 6 5 -11Q0 -14 -5 -11Z', '#ffb84a', { hi: '#fff2c0', lo: '#e0602a', lw: 0.7, e: 1.3 }); },
  (g) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU + k * 0.26); shape(g, `M4 -2Q9 -3.4 ${15 - k * 3} -1Q${16 - k * 3} 0 ${15 - k * 3} 1Q9 3.4 4 2Z`, k ? '#ff9ad8' : '#ff6ac0', { lw: 0.5 }); g.restore(); } shape(g, 'E0 0 4.4 4.4', '#fff2a0', { lo: '#e0902a', lw: 0.7 }); },
];
const bloom = (i) => spr(`smB${i}`, 38, 38, BLOOM[i], 5);
const stem = (i) => spr(`smT${i}`, 30, 62, (g) => { line(g, `M0 30Q${i % 2 ? 6 : -6} 6 0 -30`, '#14501e', 3.6); line(g, `M0 30Q${i % 2 ? 6 : -6} 6 0 -30`, '#4ab84a', 2.2); shape(g, 'M0 14Q-14 12 -14 0Q-4 0 0 14Z', '#4ac05a', { lw: 0.6 }); shape(g, 'M0 6Q14 4 13 -9Q3 -8 0 6Z', '#6ad86a', { lw: 0.6 }); }, 4);
// 空いっぱいの 花（5色の 花びら）
const hugePetal = (i, k) => spr(`smH${i}${k}`, 84, 52, (g) => { shape(g, 'M-40 0Q-20 -24 14 -24Q38 -22 40 -7Q36 0 40 7Q38 22 14 24Q-20 24 -40 0Z', mixHex(FIVE[i], '#ffffff', k ? 0.3 : 0), { hi: mixHex(FIVE[i], '#ffffff', 0.75), lo: mixHex(FIVE[i], '#3a0a5a', 0.35), lw: 1, e: 2.2, h: 1 }); for (const y of [-10, 0, 10]) line(g, `M-26 ${y * 0.3}Q4 ${y * 1.1} 30 ${y}`, '#ffffff', 1, 0.45); }, 2.8);

const smap = {
  charge: { color: '#ffd86a', color2: '#ffffff' }, sfx: 'ax_o12_smap', allyFx: 'light', pal: 'light', rich: FIVE,
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    const xs = [26, 74, 128, 182, 230], up = (i) => 60 + i * 95;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 220, L - 340, L - 20), h = t - hit;
      const field = (g) => {
        skyFill(g, [[0, '#0e0a3a'], [0.4, '#3a2280'], [0.62, '#d06ab0'], [0.68, '#ffc89a']]); stars(g, 110, 31, 80);
        for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? '#2a1a5e' : '#38246e'; g.beginPath(); g.ellipse(i * 10 - 16, 98, 18, 8 + hash(i) * 10, 0, 0, TAU); g.fill(); }
        ground(g, 97, '#4a9a5a', '#123a3a');
        for (let i = 0; i < 260; i++) { const k = hash(i * 3) ** 0.7, py = 99 + k * 46, px = hash(i * 7) * W, s = 0.8 + k * 1.9; line(g, `M${px} ${py}L${px + 1} ${py - 3 * s}`, '#7ad87a', 0.6, 0.6); if (i % 3 === 0) { fill(g, starD(px, py - 3 * s, 1.5 * s, 5, 0.6), FIVE[i % 5]); fill(g, `E${px} ${py - 3 * s} ${0.5 * s} ${0.5 * s}`, '#ffffff'); } }
      };
      const lit = t > up(4) + 160; // スポットライトが ぜんぶ ついた
      if (!lit) backdrop(x, 'smap', a, field);
      // 5色の スポットライト（ぜんぶ ついたら 背景と 1まいの 絵に まとめる）
      const spot = (g, i, k) => {
        const gr = g.createLinearGradient(0, -16, 0, 108); gr.addColorStop(0, rgba(FIVE[i], 0.75 * k)); gr.addColorStop(1, rgba(FIVE[i], 0.12 * k));
        g.fillStyle = gr; g.beginPath(); g.moveTo(xs[i] - 3, -16); g.lineTo(xs[i] + 3, -16); g.lineTo(xs[i] + 27, 104); g.lineTo(xs[i] - 27, 104); g.closePath(); g.fill();
        g.save(); g.translate(xs[i], 103); g.scale(1, 0.18); glow(g, 0, 0, 32, FIVE[i], 0.9 * k); g.restore();
      };
      if (lit) backdrop(x, 'smapL', a, (g) => { field(g); g.globalAlpha = 1; xs.forEach((_, i) => spot(g, i, 1)); });
      else xs.forEach((_, i) => { const u = seg(t, up(i), up(i) + 160) * a; if (u > 0) spot(x, i, u); });
      // 大きな 花（1色ずつ 花びらが ひらく）
      const gone = seg(h, 30, 420), cy = lerp(52, C.y - 14, easeIn(seg(t, hit - 120, hit)));
      if (t > 560 && gone < 1) {
        const s0 = lerp(0.86, 1.02, seg(t, 700, hit)) + easeOut(gone) * 0.7, al = (1 - gone) * a;
        // 後光: ひろがり きったら 光と すじを 1まいに（かさねて かかない）
        if (t < 860) { glow(x, 128, cy, 96, '#fff0c0', al * 0.7); rays(x, 128, cy, 140, '#fff2c0', al * seg(t, 700, 860) * 0.75, { r: t / 1500, n: 20 }); }
        else rays(x, 128, cy, 140, '#fff2c0', al * 0.75, { r: t / 1500, n: 20, under: (g) => glow(g, 0, 0, 96 * 64 / 140, '#fff0c0', 0.93) });
        const petals = (g, T, sc) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) { const u = back(seg(T, 570 + i * 46 + k * 70, 770 + i * 46 + k * 70)); if (u <= 0.01) continue; const b = -PI / 2 + i * TAU / 5 + k * TAU / 10, q = (k ? 24 : 36) * u * sc; put(g, hugePetal(i, k), cos(b) * q, sin(b) * q, { r: b, s: u * sc * (k ? 0.66 : 0.92), a: T > 1e4 ? 1 : al }); } };
        // ひらき きったら 1まいの 絵に（軽くする）
        if (t < 1030) { x.save(); x.translate(128, cy); petals(x, t, s0); x.restore(); } else put(x, spr('smHall', 156, 156, (g) => petals(g, 1e5, 1), 3), 128, cy, { s: s0, a: al });
        const e = back(seg(t, 760, 900)); if (e > 0) put(x, spr('smHc', 40, 40, (g) => { shape(g, 'E0 0 17 17', '#ffd23a', { hi: '#fffbd0', lo: '#d0700a', lw: 1, e: 1.8 }); for (let i = 0; i < 46; i++) { const b = i * 2.4, r = Math.sqrt(i) * 2.2; fill(g, `E${cos(b) * r} ${sin(b) * r} 0.9 0.9`, i % 2 ? '#fff6c0' : '#c86a10'); } }), 128, cy, { s: e * s0, a: al });
      }
      // 5本の 花が のびて さく
      xs.forEach((bx, i) => {
        const u = back(seg(t, up(i), up(i) + 260)) * a; if (u <= 0.01) return;
        const hh = 58 * u, sw = sin(t / 220 + i) * 0.05;
        put(x, stem(i), bx + sw * 10, 104 - hh / 2, { sy: u, a, r: sw });
        const b = back(seg(t, up(i) + 170, up(i) + 340)); if (b > 0) { glow(x, bx + sw * 34, 104 - hh, 26, FIVE[i], b * 0.7 * a); put(x, bloom(i), bx + sw * 34, 103 - hh, { s: b * 0.9, a, r: (1 - b) * 2 + sw }); }
      });
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit;
      // 歌の 音ぷ
      for (let i = 0; i < 15; i++) { const t0 = 120 + i * 48, u = (t - t0) / 620; if (u <= 0 || u >= 1) continue; const bx = xs[i % 5]; put(x, spr(`smN${i % 5}`, 14, 16, (g) => { const col = FIVE[i % 5]; line(g, 'M2 3L2 -6Q6 -5 6 -1', '#2a1040', 2.8); shape(g, 'E-1 4 3.4 2.6', col, { lw: 0.9 }); line(g, 'M2 3L2 -6Q6 -5 6 -1', col, 1.5); }), lerp(bx, 128, u * u) + sin(u * 9 + i) * 8, lerp(54, 40, u) - sin(u * PI) * 16, { a: sin(u * PI), s: 1.05, r: sin(t / 120 + i) * 0.25 }); }
      if (h >= 0) {
        const u = seg(h, 0, 520), e = easeOut(u);
        glow(x, C.x, C.y, 40 + e * 80, '#ffe9b0', (1 - u) * 0.7);
        FIVE.forEach((col, i) => ring(x, C.x, C.y + 4, 14 + e * (60 + i * 26), col, (1 - u) * 0.95, { sy: 0.62 }));
      }
      hits(x, c, t, hit, { color: '#ffb8e0', r: 28, n: 10 });
      // 5色の 花びらの 風
      scatter(t, hit - 20, L - hit, 76, C.x, C.y - 12, { v: 380, up: 60, g: 90, seed: 17 }, (px, py, k, i, sp) => put(x, spr(`smP${i % 5}`, 12, 9, (g) => shape(g, 'M-5 0Q-2 -4 3 -3.4Q6 -1.6 4 0Q6 1.6 3 3.4Q-2 4 -5 0Z', FIVE[i % 5], { lw: 0.35 })), px + sin(k * 9 + i) * 6, py, { r: sp * 0.4 + i, a: 1 - k ** 3, sy: 0.4 + Math.abs(cos(sp)) * 0.6, s: 0.8 + hash(i) * 0.6 }));
      bless(x, t, hit + 100, L - hit - 120, '#ffd0e8', (g, px, py, k, i) => put(g, bloom(i % 5), px, py, { a: k, s: 0.36, r: t / 500 + i }));
    });
    c.k.shake(420, 2.6, hit);
  },
};

// ═════════════ 楽天ブラックカード！ ═════════════
const blackCard = () => spr('bcC', 118, 78, (g) => {
  shape(g, 'R-55 -35 110 70 7', '#24242e', { hi: '#8a8aa0', lo: '#04040a', line: '#ffd86a', lw: 1.8, rim: 0.7, e: 1.6 });
  g.save(); g.beginPath(); g.rect(-54, -34, 108, 68); g.clip();
  for (let i = 0; i < 40; i++) line(g, `M${-90 + i * 5} 36L${-54 + i * 5} -36`, '#ffffff', 0.5, 0.05 + (i % 7 === 0 ? 0.1 : 0));
  fill(g, 'M-60 -36L-10 -36L-52 36L-80 36Z', '#ffffff', 0.1); fill(g, 'M20 -36L30 -36L-12 36L-22 36Z', '#ffffff', 0.16); g.restore();
  shape(g, 'R-44 -13 19 15 2.6', '#ffcf5a', { hi: '#fffbd8', lo: '#a86a10', lw: 0.8, e: 1.2 }); line(g, 'M-44 -8L-37 -8L-37 -3L-44 -3M-25 -8L-32 -8L-32 -3L-25 -3M-34.5 -13L-34.5 2', '#8a5a10', 0.7);
  shape(g, starD(34, -15, 13), '#ffd23a', { hi: '#ffffff', lo: '#b86a08', lw: 0.8, e: 1.4, rim: 0.9 }); line(g, 'E34 -15 16 16', '#ffd86a', 1.1);
  for (let i = 0; i < 16; i++) fill(g, starD(-42 + i * 5 + Math.floor(i / 4) * 3, 14, 1.9), '#ffe9a0');
  g.fillStyle = '#ffd86a'; g.font = '900 8px Georgia, serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('BLACK', -44, 26); line(g, 'M10 26L44 26', '#ffd86a', 1); line(g, 'M-44 -24L-4 -24', '#ffd86a', 1.2);
}, 4);
const pCoin = () => spr('bcP', 22, 22, (g) => { shape(g, 'E0 0 9.6 9.6', '#ffc83a', { hi: '#fffbd0', lo: '#a85a08', lw: 0.9, e: 1.3 }); line(g, 'E0 0 7.2 7.2', '#a8640c', 0.8); g.fillStyle = '#8a4a06'; g.font = '900 10px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', 0.3, 0.8); }, 5);
const black = {
  charge: { color: '#ffd86a', color2: '#ffffff' }, sfx: 'ax_o12_black', allyFx: 'claw', pal: 'gold', rich: ['#ffd23a', '#ffffff', '#fff2b0'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 200, L - 340, L - 20);
      backdrop(x, 'black', a, (g) => {
        // 黒と 金の 大広間
        skyFill(g, [[0, '#07060e'], [0.5, '#1c1826'], [0.7, '#3a2c2a']]);
        glow(g, 128, 40, 120, '#c8923a', 0.5); rays(g, 128, 34, 180, '#ffd86a', 0.22, { n: 26 });
        for (let r = 0; r < 6; r++) for (let i = -1; i < 14; i++) { const px = i * 20 + (r % 2) * 10, py = 8 + r * 17; for (let k = 3; k > 0; k--) line(g, `M${px - k * 3.3} ${py}Q${px - k * 3.3} ${py - k * 4.4} ${px} ${py - k * 4.4}Q${px + k * 3.3} ${py - k * 4.4} ${px + k * 3.3} ${py}`, '#d8a83a', 0.6, 0.32); }
        for (const px of [16, 240]) { shape(g, `R${px - 9} -8 18 108 1`, '#2a2434', { h: 1, hi: '#7a6a80', lo: '#0a0810', lw: 0.6 }); fill(g, `R${px - 11} 22 22 3 1R${px - 11} 92 22 5 1`, '#ffd86a'); fill(g, `R${px - 1} 26 2 64 1`, '#ffd86a', 0.7); }
        ground(g, 100, '#2e2838', '#050409', { lines: '#ffd86a', la: 0.35 }); g.fillStyle = '#ffd86a'; g.fillRect(-8, 99, 272, 1.4);
        g.save(); g.translate(128, 124); g.scale(1, 0.22); glow(g, 0, 0, 110, '#ffce6a', 0.55); g.restore();
      });
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, L - 240, L - 20);
      // カードが 回りながら 大きく なる → 3かい 走って 切る → 大きな ひとふり
      const show = back(seg(t, 40, 330)), run = seg(t, 540, hit);
      if (t < 560) {
        const w = Math.cos((1 - easeOut(seg(t, 40, 460))) * PI * 3), y = 58 + sin(t / 200) * 2;
        glow(x, 128, y, 92 * show, '#ffc84a', 0.6 * show); rays(x, 128, y, 112 * show, '#ffe9a0', 0.65 * show, { r: t / 900, n: 18 });
        put(x, blackCard(), 128, y, { s: show * 1.05, sx: Math.abs(w) < 0.06 ? 0.06 : Math.abs(w), r: -0.12 + (1 - show) });
        const sh = seg(t, 400, 550); if (sh > 0 && sh < 1) { glow(x, 128 - 52 + sh * 104, y - 18 + sh * 30, 26, '#ffffff', sin(sh * PI)); flare(x, 164, y - 24, 16 * sin(sh * PI) + 1, '#ffe9a0', '#ffffff', sin(sh * PI), { n: 4 }); }
      } else if (h < 60) {
        // 折れ線で 走る
        const P = [[128, 58], [262, 30], [-10, 74], [270, 104], [C.x - 130, 18]], n = 4, f = Math.min(3.999, run * n), i = Math.floor(f), u = easeInOut(f - i);
        const at = (v) => { const j = Math.min(3, Math.floor(v)), w = easeInOut(v - j); return [lerp(P[j][0], P[j + 1][0], w), lerp(P[j][1], P[j + 1][1], w)]; };
        const pts = []; for (let k = 0; k <= 26; k++) pts.push(at(Math.max(0, Math.min(3.999, f - 0.9 + (k / 26) * 0.9))));
        ribbon(x, pts, 16, ['#ff9a1a', '#ffd86a', '#ffffff'], 0.95, { tip: 0.04 });
        const [px, py] = at(f), dir = P[i + 1][0] > P[i][0] ? 1 : -1;
        put(x, blackCard(), px, py, { s: 0.62, sy: 0.4 + 0.3 * Math.abs(cos(u * PI)), r: dir * 0.16 + u * 0.3 });
      }
      if (h >= -70) {
        // 画面を ななめに 切る 金の 線
        const u = seg(h, -70, 20), v = seg(h, 60, 460), q = [];
        const [ax, ay, bx, by] = [C.x - 170, C.y - 78, C.x + 170, C.y + 52];
        for (let i = 0; i <= 12; i++) q.push([lerp(ax, bx, (i / 12) * u), lerp(ay, by, (i / 12) * u)]);
        if (v < 1) { for (const s of [-1, 1]) { x.globalAlpha = (1 - v) * 0.5 * (h > 0 ? 1 : 0); x.fillStyle = s < 0 ? '#ffd86a' : '#0a0814'; x.beginPath(); const o = s * easeOut(v) * 26; x.moveTo(ax, ay + o); x.lineTo(bx, by + o); x.lineTo(bx, by + o * 1.6); x.lineTo(ax, ay + o * 1.6); x.closePath(); x.fill(); } ribbon(x, q, 30 * (1 - v), ['#ff8a0a', '#ffd86a', '#ffffff'], 1 - v * v, { prof: (w) => sin(clamp01(w) * PI) ** 0.5 }); }
        if (u > 0.95 && h < 260) put(x, blackCard(), lerp(C.x, bx + 40, easeOut(seg(h, 0, 200))), lerp(C.y, by + 20, easeOut(seg(h, 0, 200))), { s: 0.8, r: 0.36, sy: 0.5, a: 1 - seg(h, 100, 260) });
      }
      if (h >= 0) { const u = seg(h, 0, 480), e = easeOut(u); glow(x, C.x, C.y, 40 + e * 80, '#ffc84a', (1 - u) * 0.8); ring(x, C.x, C.y, 14 + e * 120, '#ffe9a0', 1 - u, { sy: 0.8 }); }
      hits(x, c, t, hit, { color: '#ffd23a', r: 28, n: 8 });
      for (let k = 0; k < 4; k++) { // 追い打ちの カード
        const at = hit + 170 + k * 120, p = c.targets[(k * 2 + 1) % c.n], u = seg(t, at - 160, at), v = (t - at) / 280, s = k % 2 ? 1 : -1;
        if (u > 0 && u < 1) { const e = easeIn(u); ribbon(x, [0.4, 0.2, 0].map((d) => { const w = Math.max(0, e - d); return [lerp(p.x + s * 130, p.x, w), lerp(p.y - 60, p.y, w)]; }), 12, ['#ff9a1a', '#ffd86a', '#ffffff'], 0.9); put(x, blackCard(), lerp(p.x + s * 130, p.x, e), lerp(p.y - 60, p.y, e), { s: 0.36, r: u * 13 }); }
        if (v >= 0 && v < 1) ribbon(x, [-1, -0.5, 0, 0.5, 1].map((w) => [p.x - s * w * (26 + easeOut(v) * 24), p.y + w * (16 + easeOut(v) * 14)]), 12 * (1 - v), ['#ff9a1a', '#ffd86a', '#ffffff'], 1 - v, { prof: (w) => sin(clamp01(w) * PI) });
      }
      scatter(t, hit + 40, L - hit - 40, 38, C.x, C.y, { v: 280, up: 150, g: 360, seed: 23 }, (px, py, k, i, sp) => put(x, pCoin(), px, py, { sx: Math.max(0.12, Math.abs(cos(sp + i))), s: 0.55 + hash(i) * 0.4, a: (1 - k ** 3) * out }));
      bless(x, t, hit + 200, L - hit - 220, '#ffd86a', (g, px, py, k, i) => put(g, pCoin(), px, py, { a: k, s: 0.5, sx: Math.max(0.15, Math.abs(cos(t / 130 + i))) }), 10);
    });
    c.k.shake(200, 0.8, 560); c.k.shake(460, 3.4, hit);
  },
};

// ═════════════ 七つの子のメロディー ═════════════
const crow = (f) => spr(`akC${f}`, 64, 50, (g) => {
  const o = { hi: '#8a7ac8', lo: '#0a0618', line: '#05020c', lw: 0.9, e: 1.3 };
  shape(g, f ? 'M-2 2Q-10 -14 -28 -20Q-22 -13 -23 -10Q-17 -10 -18 -6Q-12 -6 -13 -2Q-8 -2 -6 4Z' : 'M-2 2Q-12 8 -28 20Q-20 17 -18 19Q-15 14 -12 16Q-9 11 -6 12Q-3 8 0 6Z', '#2a2050', o);
  shape(g, 'M-24 6Q-16 2 -8 1Q0 -5 11 -5Q15 -9 20 -7Q23 -5.6 23 -3.6L30 -1.6L22 0Q16 7 6 8Q-6 10 -14 8L-26 11L-22 8L-28 7Z', '#221a40', o);
  shape(g, f ? 'M2 3Q0 -16 16 -24Q15 -17 18 -15Q14 -12 17 -9Q13 -7 15 -3Q12 0 9 5Z' : 'M0 3Q-2 18 8 24Q9 19 12 20Q12 15 15 15Q14 9 12 3Z', '#3a2c6a', o);
  shape(g, 'M21.6 -4.6L30 -1.6L22 -0.2Z', '#c8a03a', { lw: 0.6 }); fill(g, 'E18 -4.4 1.7 1.5', '#ff2a3a'); fill(g, 'E17.6 -4.9 0.6 0.6', '#ffe0d0'); glow(g, 18, -4.4, 6, '#ff2a3a', 0.9);
}, 4.5);
const feather = () => spr('akF', 16, 7, (g) => { shape(g, 'M-7 0Q-1 -4 7 -1Q2 3.4 -7 0Z', '#2a2050', { hi: '#9a88e0', lo: '#0a0618', lw: 0.4 }); line(g, 'M-7 0L5 -0.6', '#8a7ac8', 0.5); }, 5);
const phone = () => spr('akP', 44, 74, (g) => {
  shape(g, 'R-16 -31 32 62 6', '#2a2838', { hi: '#8a88a8', lo: '#08070e', line: '#040308', lw: 1.3, e: 1.8 }); shape(g, 'R-12.6 -26 25.2 27 2', '#ff5a4a', { hi: '#ffe0b0', lo: '#7a0a2a', lw: 0.8, rim: 0.3 });
  shape(g, 'R-9 -18 18 12 1.5', '#fff6ec', { lw: 0.7 }); line(g, 'M-9 -17.4L0 -11L9 -17.4', '#a01a2a', 1);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) shape(g, `R${-11.4 + i * 8} ${6 + j * 5.6} 6.6 3.8 1.4`, '#6a6888', { lw: 0.4 });
  line(g, 'M11 -31L11 -37', '#08070e', 2.4); fill(g, 'E11 -37 1.6 1.6', '#ff4a4a');
}, 4);
const ano = {
  charge: { color: '#c83a5a', color2: '#ffb0a0' }, sfx: 'ax_o12_ano', allyFx: 'dark', pal: 'dark', rich: ['#ff5a6a', '#8a6ae0', '#ffd8b0'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    // 楽ふの 帯（左下の 電話から 空へ）
    const staff = curve([34, 104], [70, 10], [150, 84], [262, 26], 40);
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 240, L - 340, L - 20);
      backdrop(x, 'ano', a, (g) => {
        skyFill(g, [[0, '#12041e'], [0.35, '#5a0e30'], [0.56, '#e0402a'], [0.64, '#ffb05a']]);
        glow(g, 178, 62, 92, '#ff7a3a', 0.7); shape(g, 'E178 60 34 34', '#ff6a3a', { hi: '#ffd08a', lo: '#b81a2a', line: '#ffb07a', lw: 0.8, rim: 0.3, in: 0.1 });
        for (let i = 0; i < 9; i++) shape(g, `R${hash(i) * 230 - 10} ${14 + i * 8} ${40 + hash(i * 3) * 50} 4.6 2.3`, '#7a1a3a', { hi: '#ff8a5a', lo: '#3a0a2a', lw: 0 , rim: 0.15, in: 0 });
        // 山・枯れ木・電線
        fill(g, 'M-8 100L-8 84Q20 66 46 82Q70 60 104 84Q140 70 168 86Q206 62 264 84L264 104Z', '#2a0a26'); fill(g, 'M-8 104L-8 94Q60 80 128 94Q200 84 264 96L264 104Z', '#160618');
        const tree = (bx, s, d) => { g.save(); g.translate(bx, 104); g.scale(s * d, s); line(g, 'M0 0Q-2 -22 3 -42', '#0c0410', 5); line(g, 'M2 -34Q-4 -52 -16 -60M3 -40Q8 -56 20 -66M1 -24Q12 -32 24 -36M0 -20Q-10 -28 -20 -28M-10 -54Q-12 -64 -8 -70M12 -58Q18 -58 26 -56M16 -33Q20 -42 28 -44', '#0c0410', 2.2); g.restore(); }; tree(18, 1.3, 1); tree(240, 1.15, -1);
        ground(g, 103, '#5a1a2e', '#0c0412'); for (let i = 0; i < 60; i++) { const px = hash(i * 3) * W, py = 106 + hash(i * 7) * 38; line(g, `M${px} ${py}L${px + 2} ${py - 5}`, i % 2 ? '#a83a3a' : '#2a0a1e', 0.8, 0.8); }
        g.save(); g.translate(128, 124); g.scale(1, 0.22); glow(g, 0, 0, 110, '#ff6a4a', 0.4); g.restore();
      });
      // うしろの 大きな からすの かげ
      const s = env(t, 480, 760, hit + 200, hit + 460);
      if (s > 0) { const w = 1 + sin(t / 170) * 0.05; put(x, spr('akB', 220, 120, (g) => { const d = 'M0 -40Q10 -44 14 -36L24 -32L14 -28Q14 -18 24 -16Q60 -44 104 -46Q94 -34 100 -24Q86 -22 88 -8Q72 -10 70 6Q54 0 50 16Q34 12 22 26Q12 40 0 54Q-12 40 -22 26Q-34 12 -50 16Q-54 0 -70 6Q-72 -10 -88 -8Q-86 -22 -100 -24Q-94 -34 -104 -46Q-60 -44 -24 -16Q-14 -20 -13 -32Q-10 -42 0 -40Z'; fill(g, d, '#0a0212', 0.9); line(g, d, '#ff5a4a', 1.4, 0.7); fill(g, 'M-1 -35L7 -33L1 -30Z', '#ff2a3a'); glow(g, 3, -33, 12, '#ff2a3a', 1); }, 3), 128, 70 - (1 - s) * 20, { a: s * a, sx: w, s: 0.8 + s * 0.1 }); }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, L - 260, L - 20);
      // 楽ふ
      const sa = env(t, 120, 280, 700, 860), n = Math.max(2, Math.round(41 * easeOut(seg(t, 120, 520))));
      if (sa > 0) for (let k = -2; k <= 2; k++) { x.globalAlpha = sa * 0.85; x.strokeStyle = k ? '#ffb08a' : '#fff0d8'; x.lineWidth = 0.9; x.beginPath(); for (let i = 0; i < n; i++) { const [px, py] = staff[i]; const w = py + k * 5 + sin(i * 0.4 - t / 90) * 2.4; i ? x.lineTo(px, w) : x.moveTo(px, w); } x.stroke(); }
      // 電話（メールの 音）
      const pa = back(seg(t, 0, 200)) * (1 - seg(t, hit - 140, hit + 40)); if (pa > 0) { for (let i = 0; i < 3; i++) { const u = (t / 420 + i / 3) % 1; ring(x, 32, 98, 14 + u * 44, '#ff8a6a', (1 - u) * 0.7 * pa); } put(x, phone(), 32 + sin(t / 14) * 0.9, 104, { s: 0.86 * pa, r: -0.2 + sin(t / 17) * 0.04 }); }
      // 七つの 音ぷ → 七わの からす
      for (let i = 0; i < 7; i++) {
        const t0 = 200 + i * 55, turn = 560 + i * 24, u = seg(t, t0, turn), k = 6 + i * 5;
        const [nx, ny0] = staff[Math.min(40, k)], ny = ny0 + [4, -2, 6, -6, 0, -9, 3][i];
        if (u > 0 && t < turn + 90) put(x, spr('akN', 18, 26, (g) => { line(g, 'M3 6L3 -10Q9 -8 9 -1', '#3a0412', 3.8); shape(g, 'E-1.4 7 5 3.8', '#ff5a4a', { hi: '#ffe0b0', lo: '#8a0a2a', lw: 1 }); line(g, 'M3 6L3 -10Q9 -8 9 -1', '#ff8a6a', 2); }), nx, ny - Math.abs(sin(t / 90 + i)) * 4, { s: back(clamp01(u * 3)), a: 1 - seg(t, turn, turn + 90) });
        if (t < turn) continue;
        const p = c.targets[i % c.n], v = seg(t, turn, hit + (i % 3) * 14);
        const road = curve([nx, ny], [nx + (i % 2 ? 60 : -50), ny - 60], [p.x + (i - 3) * 34, 6], [p.x + (i - 3) * 4, p.y], 20);
        const f = (w) => { const q = clamp01(w) * 20, j = Math.min(19, Math.floor(q)), z = q - j; return [lerp(road[j][0], road[j + 1][0], z), lerp(road[j][1], road[j + 1][1], z)]; };
        const e = easeInOut(v), [px, py] = f(e), [qx, qy] = f(e - 0.06), fly = seg(h, 0, 420);
        let gx = px, gy = py, ang = Math.atan2(py - qy, px - qx);
        if (h > 14) { const b = -PI / 2 + (i - 3) * 0.42; gx = p.x + cos(b) * easeOut(fly) * 150; gy = p.y + sin(b) * easeOut(fly) * 130; ang = b; }
        const left = cos(ang) < 0; if (v > 0.45 && h < 20) ribbon(x, [0.2, 0.13, 0.06, 0].map((d) => f(e - d)), 13, ['#c81a3a', '#ff8a6a', null], 0.75);
        put(x, crow(sin(t / 34 + i * 2) > 0 ? 1 : 0), gx, gy, { s: (0.5 + e * 0.45) * back(clamp01((t - turn) / 160)), r: left ? ang + PI : ang, sx: left ? -1 : 1, a: (h > 0 ? 1 - fly : 1) });
      }
      if (h >= 0) {
        const u = seg(h, 0, 520), e = easeOut(u);
        for (let i = 0; i < 9; i++) { const b = i / 9 * TAU; smoke(x, C.x + cos(b) * (16 + e * 66) * 1.3, C.y + sin(b) * (10 + e * 24), 12 + e * 14, i % 2 ? '#3a1a5a' : '#6a1a3a', (1 - u) * 0.75, i); }
        glow(x, C.x, C.y, 40 + e * 70, '#ff4a4a', (1 - u) * 0.9); ring(x, C.x, C.y, 14 + e * 125, '#ff7a5a', 1 - u, { sy: 0.8 }); ring(x, C.x, 124, 18 + e * 150, '#b08aff', (1 - u) * 0.9, { sy: 0.24 });
        for (let i = 0; i < 7; i++) { const b = -2.6 + i * 0.36, r0 = 8, r1 = 26 + e * 60; ribbon(x, [[C.x + cos(b) * r1, C.y + sin(b) * r1 * 0.8], [C.x, C.y], [C.x - cos(b) * r1 * 0.6, C.y - sin(b) * r1 * 0.5]], (1 - u) * r0, ['#c81a3a', '#ffb09a', '#ffffff'], 1 - u, { prof: (w) => sin(clamp01(w) * PI) }); }
      }
      hits(x, c, t, hit, { color: '#ff5a5a', r: 26, n: 7 });
      scatter(t, hit, L - hit, 40, C.x, C.y - 10, { v: 260, up: 70, g: 60, seed: 31 }, (px, py, k, i, sp) => put(x, feather(), px + sin(k * 10 + i) * 5, py, { r: sp * 0.3 + i, a: (1 - k ** 3) * out, s: 0.8 + hash(i) * 0.6 }));
    });
    c.k.shake(440, 3.2, hit);
  },
};

// ═════════════ ギガ・スレイブ ═════════════
const voidOrb = () => spr('drO', 130, 130, (g) => {
  // 光を のみこむ 黒い 玉（金の ふち・中に 星の うず）
  const co = g.createRadialGradient(0, 0, 40, 0, 0, 64); co.addColorStop(0, 'rgba(255,200,60,1)'); co.addColorStop(0.18, 'rgba(255,170,40,0.75)'); co.addColorStop(0.5, 'rgba(200,60,160,0.35)'); co.addColorStop(1, 'rgba(60,10,90,0)'); g.fillStyle = co; g.fillRect(-65, -65, 130, 130);
  const gr = g.createRadialGradient(-10, -12, 2, 0, 0, 45); gr.addColorStop(0, '#2a0a4a'); gr.addColorStop(0.6, '#0a0216'); gr.addColorStop(0.93, '#000004'); gr.addColorStop(1, '#ffd86a'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 45, 0, TAU); g.fill();
  for (let k = 0; k < 3; k++) for (let i = 0; i < 30; i++) { const u = i / 30, b = k * TAU / 3 + u * 5, r = 4 + u * 36; g.globalAlpha = (1 - u) * 0.9; g.fillStyle = ['#ffd86a', '#ff6ab0', '#ffffff'][(i + k) % 3]; g.beginPath(); g.arc(cos(b) * r, sin(b) * r, 1.5 - u, 0, TAU); g.fill(); }
  g.globalAlpha = 1; line(g, 'E0 0 45 45', '#fff2b0', 1.4);
}, 4);
const dora = {
  charge: { color: '#ffc83a', color2: '#c84aff' }, sfx: 'ax_o12_dora', allyFx: 'dark', pal: 'void', rich: ['#ffd23a', '#c86aff', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, OY = 44;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 260, L - 380, L - 20);
      backdrop(x, 'dora', a, (g) => {
        // 混とんの 海: 黒い 空・金の 海
        skyFill(g, [[0, '#050010'], [0.4, '#220a3e'], [0.62, '#6a1a5a'], [0.66, '#ffb02a']]); stars(g, 60, 41, 90, ['#ffd86a', '#ff9ad0', '#ffffff']);
        for (let i = 0; i < 60; i++) { const b = hash(i) * TAU, q = 34 + hash(i * 3) * 150, r = 9 + hash(i * 7) * 16, px = 128 + cos(b) * q, py = 40 + sin(b) * q * 0.4; const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, i % 2 ? 'rgba(120,30,120,0.4)' : 'rgba(60,20,110,0.5)'); gr.addColorStop(1, 'rgba(20,0,40,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); }
        ground(g, 95, '#ffd23a', '#7a2a0a');
        for (let i = 0; i < 90; i++) { const k = hash(i * 3) ** 1.4, py = 97 + k * 48, px = hash(i * 9) * 280 - 12, w = 8 + k * 26; line(g, `M${px} ${py}Q${px + w / 2} ${py - 2 - k * 3} ${px + w} ${py}`, i % 3 ? '#fff6b0' : '#a8480a', 0.7 + k, 0.75); }
        glow(g, 128, 96, 100, '#ffe07a', 0.55);
      });
      // 空の われ目
      const cr = env(t, 160, 420, hit + 120, hit + 360) * a;
      if (cr > 0) for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + 0.2, pts = [[128, OY]]; let px = 128, py = OY; for (let k = 0; k < 7; k++) { px += cos(b + (hash(i * 9 + k) - 0.5) * 1.5) * 22; py += sin(b + (hash(i * 5 + k) - 0.5) * 1.5) * 13; pts.push([px, py]); } const m = Math.max(2, Math.round(cr * pts.length)); ribbon(x, pts.slice(0, m), 5, ['#ff3a8a', '#ffc86a', '#ffffff'], cr * (0.6 + 0.4 * sin(t / 40 + i * 2)), { prof: (u) => 1 - u * 0.85 }); }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit;
      // 魔法じん 3まい（玉の まわりを かこむ）
      const ma = env(t, 60, 260, hit - 170, hit - 20);
      if (ma > 0) for (let k = 0; k < 3; k++) put(x, spr(`drG${k}`, 150, 150, (g) => { const col = ['#ffd86a', '#ff7ac0', '#c88aff'][k]; line(g, 'E0 0 70 70', col, 1.8); line(g, 'E0 0 62 62', col, 1); line(g, starD(0, 0, 62, [7, 6, 5][k], [0.6, 0.577, 0.382][k]), col, 1.2); for (let i = 0; i < 18; i++) { g.save(); g.rotate(i / 18 * TAU); line(g, ['M64 -2L68 0L64 2', 'M64 0L68 -2L68 2Z', 'M64 -2L68 2M64 2L68 -2'][i % 3], '#ffffff', 0.8); g.restore(); } }, 3), 128, OY, { s: (0.95 + k * 0.24) * easeOut(seg(t, 60 + k * 70, 300 + k * 70)), sy: 0.36 + k * 0.13, r: 0, a: ma * 0.85, add: true });
      // 黒い 玉
      const gr = easeOut(seg(t, 140, 760)), fall = easeIn(seg(t, hit - 200, hit - 10)), gone = seg(h, -10, 90);
      const px = lerp(128, C.x, fall), py = lerp(OY, C.y - 6, fall);
      if (gr > 0 && gone < 1) {
        const s = gr * 0.88 * (1 - gone * 0.9) + fall * 0.12, pul = 1 + sin(t / 38) * 0.025;
        rays(x, px, py, 116 * s, '#ffb03a', 0.75, { r: -t / 700, n: 24 }); put(x, voidOrb(), px, py, { s: s * pul, r: -t / 260 });
        // すいこまれる 光
        for (let i = 0; i < 30; i++) { const u = (t / 520 + hash(i)) % 1, b = i * 2.4 + u * 2.6, r = lerp(130, 40 * s, easeIn(u)); ribbon(x, [0, 0.12, 0.24].map((d) => { const bb = b + d * 1.2 * -1, rr = r + d * 60; return [px + cos(bb) * rr, py + sin(bb) * rr * 0.75]; }).reverse(), 2.6, ['#ff7a2a', '#ffe07a', null], sin(u * PI) * 0.9 * gr); }
        // 金の かみなり
        if (t > 420) for (let i = 0; i < 3; i++) { const sd = Math.floor(t / 70) * 7 + i * 31, b = hash(sd) * TAU, q = []; for (let k = 0; k <= 6; k++) q.push([px + cos(b + (hash(sd + k) - 0.5) * 0.7) * (40 * s + k * 9), py + sin(b + (hash(sd + k * 3) - 0.5) * 0.7) * (40 * s + k * 8)]); ribbon(x, q, 4, ['#ff5ab0', '#ffe07a', '#ffffff'], 0.9, { prof: (u) => 1 - u * 0.8 }); }
      }
      if (h >= -10) {
        // つぶれて 金と 黒の 大爆発
        const u = seg(h, 0, 640), e = easeOut(u), f = (1 - u) ** 1.3;
        const dome = spr('drD', 220, 116, (g) => { const q = g.createRadialGradient(0, 56, 6, 0, 56, 108); q.addColorStop(0, '#fffbe0'); q.addColorStop(0.32, '#ffd23a'); q.addColorStop(0.55, '#e0501a'); q.addColorStop(0.72, '#5a0a5a'); q.addColorStop(0.93, '#0a0014'); q.addColorStop(0.97, '#ffd86a'); q.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 57, 109, 112, 0, PI, TAU); g.fill(); }, 2.4);
        put(x, dome, C.x, 140 - 58 * (0.2 + e * 1.05), { s: 0.2 + e * 1.05, a: f });
        for (let i = 0; i < 8; i++) { const q = []; for (let k = 0; k <= 12; k++) { const v = k / 12, b = i / 8 * TAU + v * 1.5 + h / 420; q.push([C.x + cos(b) * v * (30 + e * 130), C.y + 6 + sin(b) * v * (20 + e * 60)]); } ribbon(x, q, 12 * (1 - u), i % 2 ? ['#ff8a1a', '#ffd86a', '#ffffff'] : ['#7a1aa0', '#e07aff', '#ffffff'], f, { prof: (v) => sin(clamp01(v) * PI) }); }
        ring(x, C.x, 124, 20 + e * 175, '#ffd86a', 1 - u, { sy: 0.24 }); ring(x, C.x, C.y, 16 + e * 140, '#e07aff', (1 - u) * 0.9, { sy: 0.8 });
      }
      hits(x, c, t, hit, { color: '#ffb82a', r: 32 });
      scatter(t, hit, L - hit, 40, C.x, C.y + 4, { v: 300, up: 170, g: 300, seed: 27 }, (px2, py2, k, i) => { x.globalAlpha = 1 - k * k; glow(x, px2, py2, 5, '#ffb02a', 1 - k); fill(x, `E${px2.toFixed(1)} ${py2.toFixed(1)} ${(1.8 - k).toFixed(1)} ${(1.8 - k).toFixed(1)}`, '#fff2a0'); });
    });
    c.k.shake(500, 0.9, 420); c.k.shake(620, 4, hit);
  },
};

export const AX_O12_D = { ox_o12_smap: smap, ox_o12_black: black, ox_o12_ano: ano, ox_o12_dora: dora };
void H;
