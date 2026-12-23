// 第137回 K1: 味方に かける 技の 動きかた（16しゅ）。1つ = { u(x,t,c) 敵の うしろ, f(x,t,c) 手前（画面の 下の 味方の 列だけ） }
// ・c.row の よみかた: p … 主役の 小物、q … 小さく 配る・降る 小物（ならび でも）、i … 味方の 頭の 上に 出る しるし、pc・ic … その 色
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, mixHex, rgba, spr, put, shape, fill, line, starD,
  glow, rays, ring, smoke, ribbon, P, bg, tw, circle, curtain, mist, allies, hero, deliver, COL,
} from './skfx-k1-kit.js';
import { fire } from './axfx-o12-kit.js';

const Q = (c, i) => { const q = c.row.q || c.row.p; return Array.isArray(q) ? q[i % q.length] : q; };
const QC = (c, i) => { const q = c.row.qc; return Array.isArray(q) ? q[i % q.length] : q; };
const row = (c) => ({ icon: c.row.i, ic: c.row.ic, rise: c.row.rise, rc: c.row.rc });
const fin = (t, c) => 1 - seg(t, c.len - 260, c.len - 20);

export const PARTY = {
  // 1. 大きな ごちそう・贈り物が 出て、みんなに 1つずつ 配る（dome: true … ふたが 開く）
  serve: {
    u(x, t, c) {
      bg(x, t, c);
      const open = seg(t, 180, 380);
      if (c.row.dome && open < 1) { hero(x, t, c, 'dome', { t1: c.len }); if (open > 0) { glow(x, c.hx, c.hy, 40, '#ffffff', open * 0.8); } } else hero(x, t, c, c.row.p, { t0: c.row.dome ? 150 : 0, c: c.row.pc });
      if (c.row.dome && open > 0) P(x, 'dome', c.hx + open * 46, c.hy - easeOut(open) * 44, c.lg ? 66 : 50, { a: 1 - open, r: open * 0.9 });
      if (t > 260) for (let i = 0; i < 7; i++) { const u = ((t - 260) / 700 + i / 7) % 1; mist(x, c.hx + (i - 3) * 12, c.hy - 12 - u * 30, 5 + u * 9, '#ffffff', sin(u * PI) * 0.5 * fin(t, c), i); }
    },
    f(x, t, c) { deliver(x, t, c, Q(c, 0), { c: QC(c, 0) }); allies(x, t, c, { ...row(c), icon: c.row.i || Q(c, 0), ic: c.row.ic || QC(c, 0) }); },
  },
  // 2. 空から 降る（コイン・花びら・星の かけら・札）
  rain: {
    u(x, t, c) {
      bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, y: c.hy - 8 });
      const n = c.lg ? 36 : 26;
      for (let i = 0; i < n; i++) { const t0 = hash(i * 3.3) * (c.len - 640), u = (t - t0) / 560; if (u <= 0 || u >= 1) continue; const px = hash(i * 7.7) * 270 - 7 + sin(u * 7 + i) * 6, py = lerp(-14, 126, u ** 1.25); if (i % 3 === 0) ribbon(x, [[px, py - 26], [px, py - 12], [px, py]], 3.4, [c.col[0], c.col[1], c.col[2]], 0.55); P(x, Q(c, i), px, py, (c.lg ? 14 : 12) + hash(i) * 6, { r: t / 170 * (i % 2 ? 1 : -1) + i, c: QC(c, i), sx: c.row.flip ? 0.35 + Math.abs(cos(t / 90 + i)) * 0.65 : 1, a: Math.min(1, u * 5) }); }
    },
    f(x, t, c) {
      allies(x, t, c, row(c));
      c.A.forEach((p, i) => { for (let k = 0; k < 4; k++) { const u = (t - c.hit + 200 - k * 90 - i * 50) / 300; if (u <= 0 || u >= 1) continue; P(x, Q(c, i + k), p.x + (k - 1.5) * 9, lerp(p.y - 34, p.y + 6, u), 12, { r: u * 4 + k, c: QC(c, i + k), a: 1 - u ** 4 }); } });
    },
  },
  // 3. なかまが 輪に なって 画面を まわる（おく と 手前）
  orbit: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc }); PARTY.orbit.go(x, t, c, false); },
    f(x, t, c) { PARTY.orbit.go(x, t, c, true); allies(x, t, c, row(c)); },
    go(x, t, c, front) {
      const n = c.row.n || (c.lg ? 9 : 7), out = easeIn(seg(t, c.len - 380, c.len)), a = Math.min(1, t / 160) * (1 - out);
      for (let i = 0; i < n; i++) for (let k = front ? 0 : 0; k < 3; k++) {
        const b = i / n * TAU + (t - k * 34) / 330, s = sin(b); if ((s > 0.12) !== front) continue;
        const px = 128 + cos(b) * (70 + easeOut(clamp01(t / 380)) * 42), py = lerp(66, 122, (s + 1) / 2) - Math.abs(sin(t / 110 + i)) * 7;
        if (k) glow(x, px, py, 9, c.col[1], a * 0.4 / k); else { glow(x, px, py, 15, c.col[1], a * 0.6); P(x, Q(c, i), px, py, 17 + s * 5, { a, c: QC(c, i), r: sin(t / 130 + i) * 0.3 }); }
      }
    },
  },
  // 4. 幕が 開いて スポットライト
  stage: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), o = easeInOut(seg(t, 60, 460));
      const cols = ['#ff5aa8', '#ffd23a', '#4ab8ff', '#6ae87a', '#c07aff'];
      cols.forEach((k, i) => { if (i === 2) return; const x0 = 28 + i * 50, b = sin(t / 260 + i * 1.7) * 0.34, a = seg(t, 160 + i * 50, 320 + i * 50) * f * 0.55; if (a <= 0) return; const s = spr(`k1spot|${k}`, 60, 130, (g) => { const gr = g.createLinearGradient(0, -65, 0, 65); gr.addColorStop(0, rgba(k, 0.95)); gr.addColorStop(1, rgba(k, 0.08)); g.fillStyle = gr; g.beginPath(); g.moveTo(-3, -65); g.lineTo(3, -65); g.lineTo(28, 65); g.lineTo(-28, 65); g.closePath(); g.fill(); }, 2); x.save(); x.translate(x0, -8); x.rotate(b); put(x, s, 0, 64, { a, add: true }); x.restore(); });
      hero(x, t, c, c.row.p, { t0: 200, c: c.row.pc });
      if (o < 1 || f < 1) for (const s of [-1, 1]) { const cur = spr('k1curt', 140, 160, (g) => { const gr = g.createLinearGradient(-70, 0, 70, 0); for (let i = 0; i <= 14; i++) gr.addColorStop(i / 14, i % 2 ? '#d8304e' : '#9a1030'); g.fillStyle = gr; g.fillRect(-70, -80, 140, 160); g.fillStyle = '#ffd23a'; g.fillRect(-70, 68, 140, 4); for (let i = 0; i < 20; i++) { g.beginPath(); g.arc(-67 + i * 7, 75, 3, 0, TAU); g.fill(); } }, 2); put(x, cur, 128 + s * (66 + o * 116), 70, { a: Math.min(1, t / 90) * (o < 1 ? 1 : 0), sx: s }); }
    },
    f(x, t, c) {
      const f = fin(t, c), a = seg(t, 100, 260) * f, cols = ['#ff5aa8', '#ffd23a', '#4ab8ff', '#6ae87a', '#c07aff'];
      for (let i = 0; i < 17; i++) { const px = 6 + i * 15.4; P(x, c.row.q ? Q(c, i) : 'penlight', px, 140 - Math.abs(sin(t / 150 + i * 0.5)) * 6, 20, { a, c: c.row.q ? QC(c, i) : cols[i % 5], r: sin(t / 170 + i * 0.25) * 0.4 }); }
      allies(x, t, c, row(c));
      for (let i = 0; i < 26; i++) { const u = (t - c.hit - hash(i) * 200) / 620; if (u <= 0 || u >= 1) continue; fill(x, `R${(hash(i * 3) * W).toFixed(0)} ${(lerp(-6, 96, u) | 0)} 3 4 0`, cols[i % 5], (1 - u) * 0.95); }
    },
  },
  // 5. 地面から さく・生える
  bloom: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc }); PARTY.bloom.go(x, t, c, 0); },
    f(x, t, c) { PARTY.bloom.go(x, t, c, 1); allies(x, t, c, row(c)); },
    go(x, t, c, fr) {
      const n = c.lg ? 62 : 40, f = fin(t, c);
      for (let i = 0; i < n; i++) {
        const d = i / n, py = 97 + d * d * 46, px = hash(i * 7.1) * 268 - 6; if ((py > 113 ? 1 : 0) !== fr) continue;
        const t0 = 60 + Math.abs(px - 128) * 2 + hash(i) * 120, u = back(seg(t, t0, t0 + 260)); if (u <= 0.02) continue;
        const s = (8 + d * 11) * u, sw = sin(t / 260 + px / 20) * 2;
        line(x, `M${px} ${py + 5}Q${px} ${py - s * 0.3} ${px + sw} ${py - s * 0.8}`, '#2a8a3a', 1.6, f); P(x, Q(c, i), px + sw, py - s * 0.9, s, { a: f, c: QC(c, i), r: (1 - u) * 2 });
      }
      if (fr) for (let i = 0; i < 20; i++) { const u = ((t + hash(i) * 900) / 900) % 1; P(x, 'petal', hash(i * 3) * W + sin(u * 6 + i) * 8, 130 - u * 60, 8, { a: sin(u * PI) * f * seg(t, 200, 400), c: i % 2 ? '#ffd0e4' : c.col[1], r: u * 6 + i }); }
    },
  },
  // 6. 壁・バリアが 組み上がる（tile: 1まいの 小物）
  wall: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc }); },
    f(x, t, c) {
      const f = fin(t, c), solid = c.row.solid, s = solid ? 34 : 27, cols = solid ? 9 : 12, k = c.row.tile;
      if (c.row.flames) for (let i = 0; i < 7; i++) fire(x, 20 + i * 36, 146, 44, 30 * seg(t, 60 + i * 30, 300 + i * 30) * f, t, f * 0.9, { seed: i, cols: c.row.flames });
      else for (let r = solid ? 0 : 2; r >= 0; r--) for (let i = 0; i < cols; i++) {
        const px = (i + (r % 2) * 0.5) * (solid ? 31 : 23.5) + (solid ? 3 : -4), py = solid ? 130 : 132 - r * 18.6, d = Math.abs(px - 128) * 1.3 + r * 60, u = seg(t, 40 + d, 240 + d); if (u <= 0) continue;
        const b = back(u), sh = sin(clamp01((t - c.hit - px * 1.1) / 200) * PI);
        P(x, k, px, py + (solid ? (1 - easeOut(u)) * 44 : 0), s * (solid ? 1 : b), { a: f * (solid ? 0.96 : 0.62 + sh * 0.38), c: c.row.tc }); if (sh > 0.3) glow(x, px, py, 18, c.col[2], sh * 0.6 * f);
      }
      allies(x, t, c, row(c));
      const w = seg(t, c.hit, c.hit + 420); if (w > 0 && w < 1) { ribbon(x, [[w * 300 - 60, 150], [w * 300 - 34, 118], [w * 300 - 8, 84]], 18, [c.col[1], c.col[2], '#ffffff'], sin(w * PI) * 0.8); }
    },
  },
  // 7. 力が 燃え上がる（自分・みんな）。小物が らせんで のぼる
  aura: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, x: c.A.length === 1 ? c.A[0].x + 4 : c.hx, y: c.A.length === 1 ? 58 : c.hy, s: c.lg ? 58 : 46 }); },
    f(x, t, c) {
      const f = fin(t, c), one = c.A.length === 1;
      c.A.forEach((p, i) => {
        const a = seg(t, 40 + i * 60, 240 + i * 60) * f; if (a <= 0) return; const h = (one ? 62 : 44) * (0.9 + sin(t / 50 + i) * 0.06), w = one ? 48 : 38;
        fire(x, p.x, p.y + 22, w, h * easeOut(a), t, a * 0.62, { cols: [c.col[0], c.col[1], c.col[1], c.col[2]], seed: i * 2, n: 5 });
        for (let k = 0; k < (one ? 7 : 4); k++) { const u = ((t / 760) + k / (one ? 7 : 4)) % 1, b = u * 9 + k; P(x, Q(c, k), p.x + cos(b) * w * 0.52, p.y + 18 - u * (h + 6), 11 + sin(b) * 3, { a: sin(u * PI) * a, c: QC(c, k), r: b * 0.6 }); }
      });
      allies(x, t, c, row(c));
    },
  },
  // 8. 大きな つばさが つつむ
  wings: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), o = back(seg(t, 40, 420)), cl = easeInOut(seg(t, c.hit, c.hit + 260)) * 0.35; if (o <= 0) return;
      glow(x, 128, 66, 90, c.col[2], f * 0.7); rays(x, 128, 60, 120, c.col[1], f * 0.5, { r: t / 1800 });
      // つばさ 1まいを 1つの 絵に（はね 27まい）。ひらく・つつむ のは 回す・のばす だけ（軽い）
      const w = spr('k1wingAll', 130, 150, (g) => {
        for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
          const q = -0.5 + i * 0.19 + r * 0.12, L = 98 - r * 26 - i * 3.6;
          g.save(); g.translate(-64 + 8 + cos(q) * L * 0.6, -16 + sin(q) * L * 0.6); g.rotate(q); g.scale(L / 62, L / 62);
          shape(g, 'M-40 1Q-24 -10 12 -9Q34 -8 41 0Q30 9 8 8Q-20 8 -40 1Z', r === 2 ? '#ffffff' : r ? '#f4f8ff' : '#e4eeff', { hi: '#ffffff', lo: '#b4c8f4', line: '#6a86c8', lw: 0.7, e: 1.6 }); g.restore();
        }
      }, 3);
      for (const s of [-1, 1]) { x.save(); x.translate(128, 58); x.scale(s, 1); x.rotate((1 - o) * 0.9 + cl); put(x, w, 64 * (0.3 + 0.7 * o), 16, { sx: 0.3 + 0.7 * o, sy: 0.6 + 0.4 * o, a: f }); x.restore(); }
      hero(x, t, c, c.row.p, { y: 56, s: 46, c: c.row.pc, light: false });
    },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 18; i++) { const u = (t - 260 - i * 34) / 620; if (u <= 0 || u >= 1) continue; P(x, 'feather', hash(i * 5) * W + sin(u * 6 + i) * 12, lerp(66, 138, u), 13, { a: sin(u * PI) * f, r: sin(u * 5 + i) * 0.9 }); } allies(x, t, c, row(c)); },
  },
  // 9. 演説・号令: マイクから 声の 輪、味方の 前に 旗や ふきだし
  speech: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c);
      for (let i = 0; i < 6; i++) { const u = (t - 120 - i * 120) / 560; if (u <= 0 || u >= 1) continue; ring(x, c.hx, c.hy, 18 + u * 92, c.col[1], (1 - u) * 0.9 * f, { sy: 0.72 }); }
      hero(x, t, c, c.row.p, { c: c.row.pc });
      const n = 6; for (let i = 0; i < n; i++) { const u = seg(t, 180 + i * 70, 340 + i * 70), s = i % 2 ? 1 : -1, px = c.hx + s * (50 + (i >> 1) * 28), py = c.hy - 10 + ((i * 7) % 5) * 7; P(x, Q(c, i), px, py, 25 * back(u), { a: f * u, c: QC(c, i), sx: c.row.q ? 1 : s, r: sin(t / 160 + i) * 0.12 }); }
    },
    f(x, t, c) {
      const f = fin(t, c), wave = (t - 120) / 520; if (wave > 0 && wave < 1.2) for (let k = 0; k < 3; k++) { const u = clamp01(wave - k * 0.14); if (u > 0 && u < 1) ring(x, 128, 96, 30 + u * 130, c.col[1], (1 - u) * 0.6 * f, { sy: 0.3 }); }
      allies(x, t, c, row(c));
    },
  },
  // 10. 行進: 小物が 列に なって 味方の 前を 走る
  march: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc }); },
    f(x, t, c) {
      allies(x, t, c, row(c)); const n = c.row.n || 7, s = c.row.s || (c.lg ? 34 : 30), f = fin(t, c), mid = n === 1 ? c.A[0].x : 128;
      for (let i = 0; i < n; i++) { const u = seg(t, i * 40, 420 + i * 40), stop = c.row.stop, px = stop ? lerp(-60, mid + (i - (n - 1) / 2) * (232 / n), easeOut(u)) : -30 - i * 34 + t / (c.len - 200) * (W + n * 34 + 60), py = 128 - (stop && u >= 1 ? 0 : Math.abs(sin(t / 70 + i * 1.3)) * 7); if (px < -30 || px > W + 30) continue; if (!stop || u < 1) smoke(x, px - 15, 140, 6, '#fff6e0', 0.4 * f, i); P(x, Q(c, i), px, py, s, { a: f, c: QC(c, i), r: stop && u >= 1 ? 0 : sin(t / 70 + i) * 0.1 }); }
    },
  },
  // 11. ふん水: まん中から 吹き上がって みんなに 落ちる
  fountain: {
    u(x, t, c) {
      bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, y: 92, s: c.lg ? 58 : 44 });
      const n = c.lg ? 60 : 38; for (let i = 0; i < n; i++) { const u = (t - 120 - hash(i * 3) * 460) / 620; if (u <= 0 || u >= 1) continue; const g = c.A[i % c.A.length], px = lerp(128, g.x + (hash(i) - 0.5) * 34, u), py = lerp(80, 128, u) - sin(u * PI) * (74 + hash(i * 7) * 26); glow(x, px, py, 9, c.col[1], 0.4); P(x, Q(c, i), px, py, 12 + hash(i) * 6, { r: t / 80 + i, c: QC(c, i), sx: c.row.flip === false ? 1 : 0.3 + Math.abs(cos(t / 70 + i)) * 0.7 }); }
      const a = env(t, 80, 200, 560, 800); if (a > 0) ribbon(x, [[128, 96], [128, 60], [128, 14]], 34, c.col, a * 0.7, { prof: (u) => 1 - u * 0.5 });
    },
    f(x, t, c) { allies(x, t, c, row(c)); },
  },
  // 12. 書類に ハンコを ドン
  stamp: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = easeOut(seg(t, 0, 200)), hitS = c.hit - 140, s = seg(t, hitS - 160, hitS), lift = seg(t, hitS + 90, hitS + 260);
      for (let i = 0; i < 4; i++) P(x, 'paper', c.hx + (i - 1.5) * 34, c.hy + 6 + (1 - e) * 60, 44, { a: f * 0.8, r: (i - 1.5) * 0.18 });
      glow(x, c.hx, c.hy, 56, c.col[2], f * 0.6); P(x, 'paper', c.hx, c.hy + (1 - e) * 60, c.lg ? 78 : 64, { a: f, r: -0.05 });
      if (t > hitS) { const k = back(seg(t, hitS, hitS + 120)); ring(x, c.hx + 6, c.hy + 8, 14 + seg(t, hitS, hitS + 300) * 60, '#ff5a4a', 1 - seg(t, hitS, hitS + 300)); put(x, spr('k1seal', 40, 40, (g) => { line(g, 'E0 0 16 16', '#e0201a', 3); shape(g, starD(0, 0, 11), '#e0201a', { lw: 0, hi: '#ff5a4a', lo: '#b0101a' }); }, 4), c.hx + 6, c.hy + 8, { s: k * 0.9, a: f, r: -0.2 }); }
      if (s > 0) P(x, 'hanko', c.hx + 6 + lift * 30, c.hy - 16 - (1 - easeIn(s)) * 60 - lift * 46, 52, { a: Math.min(1, s * 4) * (1 - lift) });
    },
    f(x, t, c) { deliver(x, t, c, 'paper', { s: 16 }); allies(x, t, c, row(c)); },
  },
  // 13. 静かな 水: しずくが 落ちて 輪が 広がる
  ripple: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), cx = c.A.length === 1 ? c.A[0].x : 128;
      for (let i = 0; i < 26; i++) { const py = 100 + (i / 26) ** 1.5 * 44, w = 8 + hash(i) * 26; line(x, `M${hash(i * 5) * W - w} ${py}L${hash(i * 5) * W + w} ${py}`, c.col[1], 0.8, f * 0.5 * (0.5 + 0.5 * sin(t / 240 + i))); }
      const d = seg(t, 60, 300); if (d < 1) { P(x, 'sweat', cx, lerp(4, 116, easeIn(d)), 18, {}); } hero(x, t, c, c.row.p, { t0: 260, x: cx, y: 58, s: 46, c: c.row.pc });
    },
    f(x, t, c) {
      const f = fin(t, c), cx = c.A.length === 1 ? c.A[0].x : 128;
      for (let k = 0; k < 4; k++) { const u = (t - 300 - k * 130) / 700; if (u > 0 && u < 1) ring(x, cx, 128, 8 + easeOut(u) * 110, c.col[1], (1 - u) * f, { sy: 0.26 }); }
      const s = (t - 300) / 320; if (s > 0 && s < 1) for (let i = 0; i < 10; i++) { const b = i / 10 * PI; P(x, 'sweat', cx - cos(b) * 30 * s, 124 - sin(b) * 34 * sin(s * PI), 8, { a: 1 - s }); }
      allies(x, t, c, row(c));
    },
  },
  // 14. すがたが 消える・いくつにも 分かれる。style … 'smoke' けむり・'warp' しゅんかん移動
  vanish: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, x: c.A.length === 1 ? 74 : c.hx, y: 44, s: c.lg ? 60 : 46 }); },
    f(x, t, c) {
      const f = fin(t, c), warp = c.row.style === 'warp';
      const man = (px, py, s, a, col) => { const k = spr(`k1man|${col}`, 34, 46, (g) => { const L = mixHex(col, '#ffffff', 0.65); shape(g, 'M-4 -8L4 -8L13 22L-13 22Z', col, { line: L, lw: 1, hi: L }); shape(g, 'E0 -13 7 7.4', col, { line: L, lw: 1, hi: L }); shape(g, 'M-4 -7Q-13 2 -15 18L-8 20Z', col, { line: L, lw: 0.8 }); }, 3); put(x, k, px, py, { s, a, sx: 1 }); };
      c.A.forEach((p, i) => {
        const T = t - i * 50, spd = 105, st = Math.floor(clamp01(T / (c.hit + 160)) * 6), u = (T % spd) / spd, pos = [0, 30, -16, 52, 14, 34, 0];
        for (let k = 0; k < 4; k++) { const j = st - k; if (j < 0) continue; const px = p.x + pos[j] * (c.A.length > 1 ? 0.45 : 1.3); man(px, p.y - 2, 1, f * (k ? 0.5 / k : 0.9) * (T > c.hit + 160 ? (k ? 0 : 1 - seg(T, c.hit + 260, c.hit + 520)) : 1), c.col[k ? 1 : 0]); if (!k && T < c.hit + 160) { if (warp) { ribbon(x, [[px, p.y + 24], [px, p.y - 10], [px, p.y - 56]], 20 * (1 - u), c.col, 1 - u); ring(x, px, p.y + 14, 6 + u * 26, c.col[1], 1 - u, { sy: 0.3 }); } } }
        if (!warp) for (let k = 0; k < 7; k++) { const v = (T - 60 - k * 26) / 640; if (v <= 0 || v >= 1) continue; const b = k / 9 * TAU; mist(x, p.x + cos(b) * (8 + v * 26), p.y + 6 + sin(b) * (4 + v * 9) - v * 16, 11 + v * 12, c.row.sm || '#e8ecff', sin(v * PI), k); }
      });
      allies(x, t, c, row(c));
    },
  },
  // 15. 5つの 光が つながって 大きな 星に
  five: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), n = 5, pt = [], cy = c.hy + 6, cols = c.row.qc || ['#ff5a6a', '#ffd23a', '#4a9aff', '#5ad86a', '#ff8ad0'];
      for (let i = 0; i < n; i++) { const b = -PI / 2 + i * TAU / n + (1 - easeOut(seg(t, 0, 400))) * 2.4, r = lerp(110, 40, easeOut(seg(t, 0, 400))); pt.push([c.hx + cos(b) * r * 1.25, cy + sin(b) * r]); }
      const l = seg(t, 360, 560); if (l > 0) { for (let i = 0; i < n; i++) { const a = pt[i], b = pt[(i + 2) % n]; ribbon(x, [a, [lerp(a[0], b[0], l / 2), lerp(a[1], b[1], l / 2)], [lerp(a[0], b[0], l), lerp(a[1], b[1], l)]], 5, c.col, f * 0.95, { prof: () => 1 }); } glow(x, c.hx, cy, 60, c.col[1], l * f * 0.8); rays(x, c.hx, cy, 100, c.col[2], l * f * 0.6, { r: t / 1500 }); if (c.row.p) P(x, c.row.p, c.hx, cy, 34 * back(l), { a: f, c: c.row.pc }); }
      pt.forEach(([px, py], i) => { glow(x, px, py, 22, cols[i], f * 0.9); P(x, Q(c, i), px, py, 24 * back(seg(t, i * 40, 200 + i * 40)), { c: c.row.q && c.row.keep ? undefined : cols[i], a: f }); });
      if (t > c.hit - 60) c.A.forEach((p) => { const u = seg(t, c.hit - 60, c.hit + 60); ribbon(x, [[c.hx, cy], [lerp(c.hx, p.x, u * 0.5), lerp(cy, p.y, u * 0.5)], [lerp(c.hx, p.x, u), lerp(cy, p.y, u)]], 12, c.col, (1 - seg(t, c.hit + 120, c.hit + 320)) * 0.85, { prof: (v) => 0.4 + v * 0.6 }); });
    },
    f(x, t, c) { allies(x, t, c, { ...row(c), rise: c.row.rise || c.row.q }); },
  },
  // 16. まほうじん・錬成陣から 光が のぼり、小物が すがたを あらわす。kind … 陣の もよう
  circle: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), one = c.A.length === 1, cx = one ? c.A[0].x : 128, e = easeOut(seg(t, 0, 320));
      circle(x, cx, 122, (one ? 62 : 132) * e, c.col[1], f, t / 900, c.row.kind || 'magic', 0.27); circle(x, cx, 122, (one ? 40 : 92) * e, c.col[0], f * 0.8, -t / 700, c.row.kind || 'magic', 0.27);
      const g = seg(t, 200, 420) * f; for (let i = 0; i < (one ? 3 : 9); i++) curtain(x, cx + (i - (one ? 1 : 4)) * (one ? 26 : 27), 126, 24, (40 + hash(i) * 46) * easeOut(g), c.col[1], g * 0.75);
      for (let i = 0; i < 24; i++) { const u = ((t + hash(i) * 700) / 700) % 1, q = one ? 50 : 116, b = hash(i * 3) * TAU; tw(x, cx + cos(b) * q, 122 + sin(b) * q * 0.24 - u * 60, 4, c.col[1], sin(u * PI) * f * seg(t, 160, 300)); }
      if (c.row.p) hero(x, t, c, c.row.p, { t0: 220, c: c.row.pc, x: one ? cx + 2 : c.hx, y: one ? 56 : c.hy });
    },
    f(x, t, c) { if (c.row.q) deliver(x, t, c, Q(c, 0), { x: c.A.length === 1 ? c.A[0].x : undefined, c: QC(c, 0) }); allies(x, t, c, row(c)); },
  },
  // 17. 光の ドームが みんなを つつむ
  dome: {
    u(x, t, c) { bg(x, t, c); hero(x, t, c, c.row.p, { c: c.row.pc }); },
    f(x, t, c) {
      const f = fin(t, c), e = back(seg(t, 80, 420)); if (e <= 0) return;
      const s = spr(`k1dome|${c.col[1]}`, 260, 72, (g) => { const col = c.col[1]; g.beginPath(); g.ellipse(0, 36, 126, 68, 0, PI, TAU); g.closePath(); const gr = g.createLinearGradient(0, -34, 0, 36); gr.addColorStop(0, rgba(c.col[2], 0.75)); gr.addColorStop(0.35, rgba(col, 0.34)); gr.addColorStop(1, rgba(col, 0.12)); g.fillStyle = gr; g.fill(); g.save(); g.clip(); g.strokeStyle = rgba('#ffffff', 0.6); g.lineWidth = 0.7; for (let r = 0; r < 7; r++) for (let i = -9; i < 10; i++) { const cx = i * 15 + (r % 2) * 7.5, cy = -30 + r * 12; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(cx + sin(k * PI / 3) * 8, cy + cos(k * PI / 3) * 8); g.closePath(); g.stroke(); } g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 36, 125, 67, 0, PI, TAU); g.stroke(); }, 3);
      put(x, s, 128, 144 - 30 * e, { a: f * 0.9, sy: e, sx: 0.6 + e * 0.4 });
      const w = seg(t, c.hit, c.hit + 460); if (w > 0 && w < 1) { const b = PI + w * PI; glow(x, 128 + cos(b) * 122, 146 + sin(b) * 62, 26, c.col[2], sin(w * PI)); tw(x, 128 + cos(b) * 122, 146 + sin(b) * 62, 15, c.col[1], sin(w * PI), t / 200); }
      allies(x, t, c, row(c));
    },
  },
  // 18. 画面・スマホ: 声援の コメントが 流れて とどく
  screen: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), s = c.lg ? 92 : 76;
      for (let i = 0; i < 16; i++) { const v = 0.24 + hash(i) * 0.2, px = 300 + hash(i * 3) * 120 - t * v, py = 10 + (i * 11.3) % 78; if (px < -20 || px > 276) continue; P(x, 'comment', px, py, 22 + hash(i * 5) * 8, { a: f * 0.96, c: ['#ffffff', '#ffd0e4', '#d0ecff', '#fff2b0', '#d8ffd0'][i % 5] }); }
      hero(x, t, c, c.row.p || 'monitor', { s, c: c.row.pc });
      if (c.row.q) for (let i = 0; i < 4; i++) { const b = back(seg(t, 200 + i * 60, 360 + i * 60)); P(x, Q(c, i), c.hx + (i - 1.5) * 15, c.hy - 5 + sin(t / 130 + i) * 3, 17 * b, { a: f, c: QC(c, i) }); }
    },
    f(x, t, c) { deliver(x, t, c, c.row.d || 'heart', { m: 2, s: 14, c: c.row.dc }); allies(x, t, c, row(c)); },
  },
  // 19. 落ちて くる 隕石を 念力で とめる
  halt: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), u = easeOut(seg(t, 0, 340)), jig = t > 340 && t < c.hit + 200 ? sin(t / 14) * 1.2 : 0, px = lerp(290, 128, u) + jig, py = lerp(-60, 44, u);
      if (t < 420) fire(x, px + 22, py + 4, 46, 60 * (1 - seg(t, 260, 420)), t, 0.8, { seed: 2 }); if (t < 400) ribbon(x, [[px + 90, py - 60], [px + 40, py - 26], [px, py]], 52 * (1 - seg(t, 250, 400)), COL.fire, 0.8);
      glow(x, px, py, 52, c.col[1], f * seg(t, 260, 420)); P(x, 'meteor', px, py, 74, { a: f, r: -t / 2600 });
      for (let k = 0; k < 4; k++) { const v = ((t - 280) / 520 + k / 4) % 1; if (t > 280) ring(x, px, py, 64 - v * 26, c.col[1], sin(v * PI) * f, { sy: 0.8 }); }
    },
    f(x, t, c) { const f = fin(t, c) * seg(t, 240, 380); for (let i = 0; i < 12; i++) { const u = ((t + i * 80) / 800) % 1; P(x, 'rock', hash(i * 5) * W, 142 - u * 40, 7 + hash(i) * 5, { a: f * sin(u * PI), r: t / 300 + i, c: '#8a7a9a' }); } allies(x, t, c, row(c)); },
  },
};
