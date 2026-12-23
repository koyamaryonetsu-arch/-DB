// 第137回 K1: 敵に かける 技の 動きかた（攻撃 21しゅ・弱体 9しゅ）。1つ = { u 敵の うしろ, f 手前 }
// ・何回も 当たる 技は c.pops 回、200ms おきに 当てる（数と いっしょ）。c.hit … さいしょに 当たる 時間
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, mixHex, rgba, spr, put, shape, fill, line, starD,
  glow, rays, flare, ring, smoke, ribbon, scatter, P, bg, tw, circle, mist, impact, over, hero, COL,
} from './skfx-k1-kit.js';
import { fire, helix, curve, dragon, crawl } from './axfx-o12-kit.js';
import { txt } from './skfx-k1-props.js';

const Q = (c, i) => { const q = c.row.q || c.row.p; return Array.isArray(q) ? q[i % q.length] : q; };
const QC = (c, i) => { const q = c.row.qc; return Array.isArray(q) ? q[i % q.length] : q ?? (c.row.q ? undefined : c.row.pc); };
const fin = (t, c, d = 240) => 1 - seg(t, c.len - d, c.len - 10);
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const end = (c) => c.hit + (c.pops - 1) * 200; // さいごに 当たる 時間
const after = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: end(c) + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };

// するどい 斬る 光（1まい 絵）: 右が 太い 三日月
const cut = (cols) => spr(`k1cut|${cols[0]}`, 120, 44, (g) => {
  for (const [w, col, a] of [[20, cols[0], 0.55], [12, cols[1], 0.9], [5.4, cols[2], 1]]) { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.moveTo(-58, 12); g.quadraticCurveTo(4, -w - 6, 58, -4); g.quadraticCurveTo(8, w * 0.34 - 6, -58, 12); g.closePath(); g.fill(); }
}, 4);
export function slashAt(x, cx, cy, L, ang, s, cols, o = {}) {
  if (s < 0 || s > 300) return; const u = easeOut(clamp01(s / 90)), a = 1 - seg(s, 110, 300);
  x.save(); x.translate(cx, cy); x.rotate(ang); glow(x, 0, 0, L * 0.42, cols[0], a * 0.6); put(x, cut(cols), (u - 1) * L * 0.4, 0, { s: L / 116, sx: 0.25 + u * 0.75, sy: (o.fat || 1) * (0.5 + a * 0.6), a }); x.restore();
  for (let i = 0; i < 5; i++) { const q = (hash(i * 3 + ang) - 0.5) * L * 0.9, d = s / 7; tw(x, cx + cos(ang) * q - sin(ang) * d * (i % 2 ? 1 : -1), cy + sin(ang) * q + cos(ang) * d * (i % 2 ? 1 : -1), 4, cols[1], a); }
}
// いなずま（上から 下へ）。seed で 形が きまる
export function boltAt(x, x0, y0, x1, y1, w, cols, a, seed) {
  if (!(a > 0.02)) return; const p = [], n = 9; for (let i = 0; i <= n; i++) { const u = i / n, k = i && i < n ? 1 : 0; p.push([lerp(x0, x1, u) + (hash(i * 7 + seed) - 0.5) * 24 * k, lerp(y0, y1, u) + (hash(i * 3 + seed) - 0.5) * 7 * k]); }
  x.save(); x.lineJoin = 'miter'; for (const [k, col, q] of [[3.4, cols[0], 0.45], [1.6, cols[1], 0.9], [0.7, cols[2], 1]]) { x.globalAlpha = a * q; x.strokeStyle = col; x.lineWidth = w * k; x.beginPath(); p.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); for (const b of [3, 6]) { const [bx, by] = p[b], s = hash(b + seed) > 0.5 ? 1 : -1; x.lineWidth = w * k * 0.5; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + s * 11, by + 8); x.lineTo(bx + s * 15, by + 20); x.stroke(); } } x.restore();
}

export const FOE = {
  // 1. ためて まっすぐ うつ（from: 'sky' は 空から）
  beam: {
    u(x, t, c) { bg(x, t, c); if (c.row.sky && c.row.p) hero(x, t, c, c.row.p, { y: 36, x: c.C.x, c: c.row.pc, s: c.lg ? 52 : 42 }); },
    f(x, t, c) {
      const sky = c.row.sky, h = c.hit, w0 = (c.row.w || 26) * (c.lg ? 1.25 : 1);
      c.T.forEach((p, i) => {
        const F = sky ? [p.x, 8] : [c.F.x, c.F.y - 6], E = [p.x, p.y + (sky ? 12 : 0)];
        const ch = seg(t, 0, h - 130), go = seg(t, h - 130 + i * 25, h - 10 + i * 25), a = 1 - seg(t, end(c) + 200, end(c) + 380);
        if (t < end(c) + 300 && (!i || sky)) { const r = (10 + ch * 14) * a; glow(x, F[0], F[1], r * 2.2, c.col[0], a); glow(x, F[0], F[1], r * 1.1, c.col[2], a); for (let k = 0; k < 10; k++) { const u = ((t + k * 60) / 420) % 1, b = k * 2.4; if (ch < 1) tw(x, F[0] + cos(b) * (1 - u) * 40, F[1] + sin(b) * (1 - u) * 30, 4, c.col[1], u); } if (!sky && c.row.p) P(x, c.row.p, F[0], F[1], (22 + ch * 14) * a, { c: c.row.pc, a, r: c.row.spin ? t / 140 : 0 }); }
        if (go <= 0 || a <= 0) return;
        const tip = [lerp(F[0], E[0], go), lerp(F[1], E[1], go)], w = w0 * (0.86 + sin(t / 26) * 0.14) * a * (c.all ? 0.8 : 1), mid = [lerp(F[0], tip[0], 0.5), lerp(F[1], tip[1], 0.5)];
        ribbon(x, [F, mid, tip], w * 1.7, [c.col[0], null, null], a * 0.8, { prof: (u) => 0.55 + u * 0.45 }); ribbon(x, [F, mid, tip], w, c.col, a, { prof: (u) => 0.55 + u * 0.45, over: true });
        if (go < 1) { glow(x, tip[0], tip[1], w * 1.1, c.col[1], a); glow(x, tip[0], tip[1], w * 0.6, c.col[2], a); }
        const an = Math.atan2(E[1] - F[1], E[0] - F[0]);
        for (let k = 0; k < 6; k++) { const v = ((t / 260) + k / 6) % 1; if (v > go) continue; const px = lerp(F[0], E[0], v), py = lerp(F[1], E[1], v); if (c.row.q) P(x, Q(c, k), px, py, 13 + v * 7, { a, c: QC(c, k), r: sin(t / 90 + k) * 0.4 }); else { x.save(); x.translate(px, py); x.rotate(an); ring(x, 0, 0, w * 0.9, c.col[1], a * 0.8 * sin(v * PI), {}); x.restore(); } }
        if (go >= 1) { const r = w * 1.5 + sin(t / 20) * 2; glow(x, E[0], E[1], r * 1.5, c.col[1], a); for (let k = 0; k < 7; k++) { const u = ((t / 210) + k / 7) % 1, b = an + PI + (hash(k * 3) - 0.5) * 2.6; line(x, `M${E[0] + cos(b) * 8} ${E[1] + sin(b) * 8}L${E[0] + cos(b) * (12 + u * 32)} ${E[1] + sin(b) * (12 + u * 32)}`, c.col[2], 1.6, (1 - u) * a); } }
      });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 2. 大きな 物が 空から ドーン（stay … 当たった あとも のこる）
  drop: {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 0, c.hit); for (const p of c.all ? c.T : [c.C]) { x.save(); x.globalAlpha = u * 0.5 * (t < end(c) + 200 ? 1 : 0); x.fillStyle = '#0a0418'; x.beginPath(); x.ellipse(p.x, p.y + 20, 8 + u * 30, 2 + u * 6, 0, 0, TAU); x.fill(); x.restore(); } },
    f(x, t, c) {
      const S = (c.row.s || (c.lg ? 74 : 58)) * (c.all ? 0.72 : 1), L = c.all ? c.T : [c.T[0]];
      if (c.row.dust !== 0) impact(x, t, c, imp(c, { dust: c.row.dust || '#d8c8a8' }));
      L.forEach((p, i) => {
        const h = c.hit + i * 36, u = seg(t, h - 170, h), s = t - h, in0 = back(seg(t, 40, 230)), a = s < 0 ? Math.min(1, in0) : 1 - seg(s, 170, 400); if (in0 <= 0.02 || a <= 0) return;
        const y = lerp(22 - (1 - in0) * 40 + sin(t / 60) * 1.2 - sin(seg(t, h - 260, h - 130) * PI / 2) * 14 * (1 - u), p.y - S * 0.3, easeIn(u)), sq = s < 0 ? 1 : 1 - Math.exp(-s / 60) * 0.34 * cos(s / 30), up = c.row.bounce && s > 0 ? sin(clamp01(s / 380) * PI) * 26 : 0;
        if (s < 0) { if (u > 0) ribbon(x, [[p.x, y - 70], [p.x, y - 30], [p.x, y]], S * 0.72, c.col, 0.7 * u); else rays(x, p.x, y, S * 1.2, c.col[1], in0 * 0.7, { r: t / 900 }); } glow(x, p.x, y, S * 0.72, c.col[1], a * 0.6);
        P(x, Q(c, i), p.x, y - up, S, { a, c: QC(c, i), sy: sq, sx: 2 - sq, r: (c.row.spin ? (1 - u) * 5 : 0) + (up ? s / 300 : 0) });
      });
      if (c.row.fire) for (const p of L) { const a = seg(t, c.hit, c.hit + 90) * (1 - seg(t, c.hit + 300, c.hit + 560)); fire(x, p.x, p.y + 24, 62, 56 * a, t, a * 0.9, { seed: p.x }); }
      if (c.row.mark) { const a = seg(t, c.hit, c.hit + 60) * fin(t, c); c.T.forEach((p) => put(x, spr('k1mark', 44, 44, (g) => { line(g, 'E0 0 18 18', '#e0201a', 3.4); shape(g, starD(0, 0, 12.5), '#e0201a', { lw: 0, hi: '#ff6a5a', lo: '#b0101a' }); }, 4), p.x, p.y, { a: a * 0.92, r: -0.2, s: 1.1 })); }
      after(x, t, c);
    },
  },
  // 3. 空から たくさん 降りそそぐ
  shower: {
    u(x, t, c) { bg(x, t, c); if (c.row.p && c.row.q) hero(x, t, c, c.row.p, { c: c.row.pc, y: 30, s: c.lg ? 58 : 44, t1: end(c) + 200 }); },
    f(x, t, c) {
      const n = c.row.n || (c.lg ? 44 : 30), E = end(c), dx = c.row.dx ?? 60;
      for (let i = 0; i < n; i++) { const h = c.hit - 90 + (i / n) * (E - c.hit + 260), u = (t - h + 330) / 330; if (u <= 0 || u >= 1) continue; const g = c.T[i % c.T.length], ex = g.x + (hash(i * 3) - 0.5) * (c.all ? 54 : 46), ey = g.y + (hash(i * 7) - 0.3) * 26, px = lerp(ex - dx, ex, u), py = lerp(-24, ey, u ** 1.15), S = (c.row.s || 17) * (0.8 + hash(i) * 0.5); if (c.row.trail !== 0) ribbon(x, [[lerp(px, ex - dx, 0.3), lerp(py, -24, 0.3)], [lerp(px, ex - dx, 0.14), lerp(py, -24, 0.14)], [px, py]], S * 0.62, c.col, 0.85); P(x, Q(c, i), px, py, S, { c: QC(c, i), r: c.row.dir ? Math.atan2(ey + 24, dx) + PI / 4 : t / 70 * (i % 2 ? 1 : -1) + i, sx: c.row.flip ? 0.3 + Math.abs(cos(t / 60 + i)) * 0.7 : 1 }); }
      for (let i = 0; i < n; i++) { const h = c.hit - 90 + (i / n) * (E - c.hit + 260), s = t - h; if (s < 0 || s > 190) continue; const g = c.T[i % c.T.length]; ring(x, g.x + (hash(i * 3) - 0.5) * 50, g.y + (hash(i * 7) - 0.3) * 26, 4 + s / 11, c.col[1], 1 - s / 190); }
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 4. こぶし・手・足が とんで くる（なん回も。さいごは 大きく）
  punch: {
    u(x, t, c) { bg(x, t, c); const s = t - end(c); if (s > -40 && s < 260) rays(x, c.C.x, c.C.y, 150, c.col[1], (1 - clamp01(s / 260)) * 0.8, { n: 26, seed: 4 }); },
    f(x, t, c) {
      const E = end(c), S = (c.row.s || (c.lg ? 58 : 48)) * (c.all ? 0.8 : 1), ex = c.row.n || (c.pops > 1 ? 3 : 1), N = c.all ? c.pops : c.pops;
      const go = (h, p, sd, big) => {
        const s = t - h; if (s < -150 || s > 150) return; const u = clamp01((s + 150) / 150), side = c.row.dirR ? 1 : big ? 1 : hash(sd * 3) > 0.42 ? 1 : -1, b = big ? -0.25 : (hash(sd * 7) - 0.5) * 1.1, D = 120;
        const oX = big ? 0 : (hash(sd * 5) - 0.5) * 24, oY = big ? 0 : (hash(sd * 11) - 0.5) * 22, e = easeIn(u), px = big && !c.row.up ? lerp(c.F.x, p.x - 8, e) : p.x + oX - side * cos(b) * D * (1 - e) - side * 8, py = big && !c.row.up ? lerp(c.F.y - 6, p.y, e) : p.y + oY - sin(b) * D * (1 - e) + (big ? (1 - e) * 40 : 0), a = Math.min(1, u * 4) * (1 - seg(s, 60, 150)), z = S * (big ? 1.45 : 0.72) * (0.8 + e * 0.2);
        ribbon(x, [[px - side * cos(b) * z * 1.7, py - sin(b) * z * 1.7 + (big ? 20 : 0)], [px - side * cos(b) * z * 0.8, py - sin(b) * z * 0.8 + (big ? 9 : 0)], [px, py]], z * 0.72, c.col, a * 0.85); if (c.row.glow !== 0) glow(x, px, py, z * 0.75, c.col[0], a * 0.7);
        if (c.row.bolt) for (let k = 0; k < 2; k++) boltAt(x, px - side * z, py + (k ? 12 : -12), px, py, 1.6, c.col, a, Math.floor(t / 40) + k + sd);
        P(x, Q(c, sd), px, py, z, { a, c: QC(c, sd), sx: side, r: c.row.up ? -PI / 2 * side : side * b + (c.row.pr || 0) });
      };
      // 構え: 手もとに 光が あつまり、ぐっと 引く
      { const a = seg(t, 20, 140) * (1 - seg(t, c.hit - 110, c.hit - 60)), pull = easeOut(seg(t, 160, c.hit - 140)), X = c.F.x + 12 - pull * 12, Y = c.F.y - 12 + pull * 6; if (a > 0 && !c.row.up) { glow(x, X, Y, S * 0.9, c.col[0], a * 0.8); for (let k = 0; k < 10; k++) { const u = ((t + k * 55) / 330) % 1, b = k * 2.4; tw(x, X + cos(b) * (1 - u) * 44, Y + sin(b) * (1 - u) * 34, 4.4, c.col[1], a * u); } ring(x, X, Y, 34 * (1 - ((t / 240) % 1)) + 6, c.col[1], a * 0.8); P(x, Q(c, 0), X, Y, S * 0.74, { a, c: QC(c, 0), r: -0.3 + (c.row.pr ? 0 : 0) }); } else if (a > 0) { circle(x, c.C.x, c.C.y + 24, 52 * easeOut(seg(t, 0, 200)), c.col[1], a, t / 500, 'alch', 0.3); for (let k = 0; k < 8; k++) P(x, 'rock', c.C.x + (k - 3.5) * 11, c.C.y + 24 - Math.abs(sin(t / 50 + k)) * 9, 8, { a }); } }
      if (c.row.jab) for (let i = 0; i < c.row.jab; i++) go(c.hit - (c.row.jab - i) * 90, c.T[0], i + 40, false);
      for (let k = 0; k < N; k++) for (let m = 0; m < (k === N - 1 ? 1 : ex); m++) c.T.forEach((p, i) => { if (c.all && (k + m + i) % 2 && k < N - 1) return; go(c.hit + k * 200 + m * 66 + (c.all ? i * 30 : 0), p, k * 7 + m * 3 + i, k === N - 1 && !c.all); });
      for (let k = 0; k < N - 1; k++) for (let m = 1; m < ex; m++) c.T.forEach((p, i) => { const s = t - c.hit - k * 200 - m * 66; if (s > 0 && s < 120) flare(x, p.x + (hash(k * 5 + m + i) - 0.5) * 30, p.y + (hash(k * 3 + m) - 0.5) * 24, 15 * c.sz, c.col[1], c.col[2], 1 - s / 120, { n: 8 }); });
      impact(x, t, c, imp(c)); if (c.row.swirl && t > E - 40) ribbon(x, curve([c.C.x - 50, c.C.y + 26], [c.C.x - 10, c.C.y + 40], [c.C.x + 44, c.C.y + 6], [c.C.x + 18, c.C.y - 44], 16), 16, c.col, 1 - seg(t, E + 60, E + 300)); after(x, t, c);
    },
  },
  // 5. 斬る。ang … 角度の ならび、blade … 刀の 小物、wave … 大きな 斬る 波が 地面を 走る
  slash: {
    u(x, t, c) { bg(x, t, c); if (c.row.moon) hero(x, t, c, 'moon', { x: 206, y: 32, s: 40, c: c.row.moon, light: true }); },
    f(x, t, c) {
      const A = c.row.ang || [-0.7, 0.7, 0.05, -1.3, 1.2, -0.3], L = (c.row.L || 112) * (c.lg ? 1.2 : 1) * (c.all ? 0.8 : 1), cs = c.row.cols, C1 = (k) => (cs ? COL[cs[k % cs.length]] : c.col);
      if (c.row.blade) { const u = seg(t, 40, c.hit + 40), a = Math.min(1, t / 120) * (1 - seg(t, c.hit + 90, c.hit + 220)), b = lerp(-1.5, 1.2, easeIn(u)), px = lerp(c.F.x, c.C.x - 26, easeInOut(u)), py = lerp(c.F.y - 12, c.C.y - 8, easeInOut(u)); if (a > 0) { glow(x, px, py, 38, c.col[0], a * 0.8); ribbon(x, [0, 1, 2, 3, 4, 5].map((k) => { const q = b - (5 - k) * 0.2 - PI / 4; return [px + cos(q) * 34, py + sin(q) * 34]; }), 14, c.col, a * u); P(x, c.row.blade, px, py, c.lg ? 66 : 54, { a, r: b, c: c.row.bcol }); if (c.row.gem) P(x, 'tama', px - cos(b - PI / 4) * 18, py - sin(b - PI / 4) * 18, 15, { c: c.row.gem, a }); } }
      else { const u = seg(t, 60, c.hit), a = sin(u * PI) ** 0.6; if (u > 0 && u < 1) { const pos = (v) => [lerp(c.F.x, c.C.x, easeIn(clamp01(v))), lerp(c.F.y, c.C.y, easeIn(clamp01(v))) - sin(clamp01(v) * PI) * 22]; ribbon(x, [0.3, 0.24, 0.18, 0.12, 0.06, 0].map((q) => pos(u - q)), 26, c.col, a); const [px, py] = pos(u); glow(x, px, py, 30, c.col[1], a); tw(x, px, py, 24 * a, c.col[1], a, t / 90); for (const p of c.T) ring(x, p.x, p.y, 48 - u * 34, c.col[1], a * 0.8); } }
      if (c.row.wave) for (let k = 0; k < c.pops; k++) for (let j = 0; j < (c.row.wn || 3); j++) { const s = t - c.hit - k * 200 + 190, u = s / 420; if (u <= 0 || u >= 1) continue; const lane = (j - ((c.row.wn || 3) - 1) / 2) * 22, px = lerp(c.F.x - 20, W + 40, u), py = lerp(c.F.y - 6, c.C.y + 4, clamp01(u * 1.8)) + lane * clamp01(u * 2), a = sin(u * PI) ** 0.6, z = (c.lg ? 66 : 50) * (0.7 + u * 0.7); ribbon(x, [0, 1, 2, 3, 4, 5, 6].map((q) => { const v = (q / 6 - 0.5) * 2; return [px - v * v * z * 0.5, py + v * z * 0.62]; }), z * 0.42, C1(k + j), a, { prof: (v) => sin(v * PI) ** 0.7, over: true }); ribbon(x, [[px - 90, py + 8], [px - 40, py + 6], [px, py]], z * 0.3, C1(k), a * 0.6); for (let q = 0; q < 3; q++) mist(x, px - 20 - q * 16, py + 28, 9 + q * 3, '#f4fff4', a * 0.6, q); if (c.row.q) P(x, Q(c, j), px + 6, py, 22, { r: PI / 2 + t / 90, c: QC(c, j), a }); }
      for (let k = 0; k < c.pops; k++) c.T.forEach((p, i) => { const m = c.row.x && k === c.pops - 1 ? 2 : 1; for (let q = 0; q < m; q++) slashAt(x, p.x, p.y, L, q ? -A[k % A.length] : A[(k + (c.all ? i : 0)) % A.length], t - c.hit - k * 200 - q * 60 - (c.all ? i * 36 : 0) + 40, C1(k), { fat: c.row.fat }); });
      impact(x, t, c, imp(c, { r: (c.row.r || 24), col: undefined })); after(x, t, c);
    },
  },
  // 6. なげる（回って とぶ・弧を えがく）
  toss: {
    u(x, t, c) { bg(x, t, c); if (c.row.p && c.row.q) hero(x, t, c, c.row.p, { c: c.row.pc, y: 34 }); },
    f(x, t, c) {
      const S = (c.row.s || (c.lg ? 34 : 30)) * (c.all ? 0.8 : 1), arc = c.row.arc ?? 40;
      c.T.forEach((p, i) => { for (let k = 0; k < c.pops; k++) { const h = c.hit + k * 200 + i * 36, u = seg(t, h - 330, h), s = t - h, side = k % 2 ? -1 : 1; if (u <= 0) continue; const e = u ** 1.2, x0 = k % 2 ? W + 14 : c.F.x, y0 = c.F.y - 8, pos = (v) => [lerp(x0, p.x, v), lerp(y0, p.y, v) - sin(v * PI) * arc * (k % 2 ? 0.4 : 1)];
        if (s < 0) { const pts = []; for (let q = 6; q >= 0; q--) pts.push(pos(clamp01(e - q * 0.05))); ribbon(x, pts, S * 0.9, c.col, 0.9); const [px, py] = pos(e); glow(x, px, py, S, c.col[1], 0.9); P(x, Q(c, k), px, py, S * (0.8 + e * 0.35), { c: QC(c, k), r: c.row.dir ? Math.atan2(p.y - y0, p.x - x0) + PI / 4 : t / 48 * side, sx: c.row.flip ? 0.25 + Math.abs(cos(t / 50)) * 0.75 : 1 }); }
        else if (c.row.stick) P(x, Q(c, k), p.x + (k ? 9 : -4), p.y - 6 - (c.row.suck ? sin(clamp01(s / 300) * PI) * 16 : 0), S * (1 + Math.exp(-s / 50) * 0.4), { a: fin(t, c), c: QC(c, k), r: (k ? 0.3 : -0.2) + (c.row.suck ? sin(s / 34) * 0.5 * Math.max(0, 1 - s / 520) : 0) });
        else { const v = s / 340; if (v < 1) P(x, Q(c, k), p.x + side * v * 46, p.y - sin(v * PI) * 38 + v * 30, S, { a: 1 - v, r: t / 48, c: QC(c, k) }); } } });
      if (c.row.suck) c.T.forEach((p) => { const s = t - c.hit; if (s > 60 && s < 420) { const u = (s - 60) / 360; for (let k = 0; k < 3; k++) ring(x, p.x, p.y, 44 * (1 - ((u * 2 + k / 3) % 1)), c.col[1], sin(u * PI)); } });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 7. のりもの・大きな 生きものが 走りぬける
  drive: {
    u(x, t, c) { bg(x, t, c); const a = env(t, 80, 200, c.hit + 160, c.hit + 420); for (let i = 0; i < 22; i++) { const v = (t / 260 + hash(i * 3)) % 1; line(x, `M${W + 60 - v * 380} ${8 + i * 6.2}L${W + 100 - v * 380 + hash(i) * 30} ${8 + i * 6.2}`, '#ffffff', 0.7 + hash(i) * 1.2, a * 0.55); } },
    f(x, t, c) {
      const S = c.row.s || (c.lg ? 88 : 74), u = (t - 60) / ((c.hit - 60) * 2), px = lerp(-60, 316, u < 0.5 ? 0.5 * (u * 2) ** 1.3 : 0.5 + (u - 0.5) * 1.3), py = Math.min(118, Math.max(...c.T.map((p) => p.y)) + 10);
      if (px > -58 && px < 320) { for (let k = 0; k < 7; k++) smoke(x, px - 34 - k * 13, py + 13 - (k % 3) * 3, 6 + k * 2, c.row.sm || '#e8e4f0', 0.75 - k * 0.1, k + Math.floor(t / 60)); for (const y of [-3, 3, 8]) ribbon(x, [[px - 120, py + y], [px - 60, py + y], [px - 20, py + y]], 5, c.col, 0.9); if (c.row.lamp !== 0) { const l = spr('k1lamp', 90, 40, (g) => { const gr = g.createLinearGradient(-45, 0, 45, 0); gr.addColorStop(0, 'rgba(255,250,200,0.85)'); gr.addColorStop(1, 'rgba(255,250,200,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-45, -3); g.lineTo(45, -19); g.lineTo(45, 19); g.lineTo(-45, 4); g.closePath(); g.fill(); }, 2); put(x, l, px + S * 0.46 + 42, py + 1, { a: 0.8, add: true }); } P(x, Q(c, 0), px, py - 2 - Math.abs(sin(t / 34)) * 1.4, S, { c: QC(c, 0), r: u < 0.3 ? -0.05 : 0 }); }
      impact(x, t, c, imp(c, { dust: '#d8d0c0' })); after(x, t, c);
    },
  },
  // 8. 竜巻・うず（小物を まき上げる）
  storm: {
    u(x, t, c) { bg(x, t, c); FOE.storm.go(x, t, c, 1); },
    f(x, t, c) { FOE.storm.go(x, t, c, 0); impact(x, t, c, imp(c)); after(x, t, c); },
    go(x, t, c, bk) {
      const E = end(c), a = seg(t, 40, 260) * (1 - seg(t, E + 180, E + 420)), L = c.all && c.T.length > 1 && !c.row.one ? [c.C] : [c.C], R = (c.all ? 96 : 46) * (c.row.wide || 1); if (a <= 0) return;
      L.forEach((p) => { const base = p.y + 30, g = easeOut(seg(t, 40, 380)), top = base - 118 * g; if (!bk) glow(x, p.x, p.y, R, c.col[0], a * 0.35);
        helix(x, p.x, base, top, R * 0.34, R * (0.7 + g * 0.35), t, { n: c.lg ? 6 : 4, turns: 1.7, speed: 84, w: c.lg ? 9 : 7.5, cols: c.col, a: a * 0.95, back: bk });
        for (let i = 0; i < (c.lg ? 22 : 15); i++) { const u = (t / 900 + hash(i * 3)) % 1, b = t / 90 + i * 2.4, r = lerp(R * 0.3, R, u) * (0.9 + hash(i) * 0.3), s = sin(b); if ((s < 0) !== !!bk) continue; if (c.row.q || c.row.p) P(x, Q(c, i), p.x + cos(b) * r, lerp(base, top, u) + s * r * 0.24, (c.row.s || 17) * (1 + s * 0.25), { a: a * sin(u * PI) ** 0.5, c: QC(c, i), r: t / 80 + i, sx: c.row.flip ? 0.3 + Math.abs(cos(t / 60 + i)) * 0.7 : 1 }); else tw(x, p.x + cos(b) * r, lerp(base, top, u) + s * r * 0.24, 4, c.col[1], a); }
        for (let i = 0; i < 6; i++) { const b = i / 6 * TAU + t / 150; if ((sin(b) < 0) === !!bk) mist(x, p.x + cos(b) * R * 0.6, base + sin(b) * 7, 12, c.row.sm || '#ffffff', a * 0.6, i); } });
    },
  },
  // 9. 爆発（はじめに 小物を おく）
  blast: {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const L = c.all ? c.T.concat(c.T.length < 4 ? [{ x: 24, y: c.C.y + 14 }, { x: 232, y: c.C.y + 14 }] : []) : c.T;
      L.forEach((p, i) => { if (!c.row.p || t > c.hit) return; const u = seg(t, i * 40, 220 + i * 40), py = p.y + 14 - Math.abs(cos(u * PI * 1.5)) * (1 - u) * 60; if (u > 0) { const k = 1 + (t > c.hit - 160 ? sin(t / 16) * 0.12 : 0); P(x, c.row.p, p.x, py, (c.lg ? 34 : 28) * k, { c: c.row.pc, r: (1 - u) * 3 }); glow(x, p.x + 8, py - 14, 9 + sin(t / 22) * 3, '#ffd23a', 0.9 * u); } });
      L.forEach((p, i) => { const s = t - c.hit - (i % 3) * 45, big = c.all ? 0.8 : 1.15; if (s < 0) return; const u = clamp01(s / 620); if (u >= 1) return; const R = 40 * big * (c.lg ? 1.1 : 0.9);
        if (c.row.pixel) { const n = 8, q = Math.floor(easeOut(u) * 6) / 6, S = 5.4 * big; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const d = Math.hypot(a, b) / n; if (d > q || d < q - 0.75 + u * 0.4 || hash(a * 3 + b * 7) < u * 0.8) continue; x.globalAlpha = 1; x.fillStyle = d > q * 0.8 ? '#c0301a' : d > q * 0.55 ? '#ff8a1a' : d > q * 0.28 ? '#ffd83a' : '#ffffff'; x.fillRect(p.x + a * S - S / 2, p.y + b * S - S / 2, S, S); } x.globalAlpha = 1; return; }
        glow(x, p.x, p.y, R * 1.9, '#ff8a2a', (1 - u) * 0.9); for (let k = 0; k < 9; k++) { const b = k / 9 * TAU + i, d = easeOut(u) * R * 0.75, z = R * (0.42 + hash(k + i) * 0.2) * (0.6 + easeOut(u) * 0.6); smoke(x, p.x + cos(b) * d, p.y + sin(b) * d * 0.8 - u * 16, z, u < 0.3 ? c.col[1] : u < 0.55 ? c.col[0] : '#5a3a3a', (1 - u) ** 0.7 * (u > 0.55 ? 0.6 : 1), k); } flare(x, p.x, p.y, R * (0.7 + easeOut(u) * 0.5), c.col[1], '#ffffff', (1 - clamp01(u * 2.4)), { n: 14 }); });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 10. 地面から とがった 岩・つらら・根が はえる
  spikes: {
    u(x, t, c) { bg(x, t, c); circle(x, c.C.x, c.C.y + 26, (c.all ? 118 : 54) * easeOut(seg(t, 0, 260)), c.col[1], 1 - seg(t, c.hit + 200, c.hit + 460), t / 700, c.row.kind || 'alch', 0.3); FOE.spikes.go(x, t, c, 0); },
    f(x, t, c) { FOE.spikes.go(x, t, c, 1); impact(x, t, c, imp(c, { dust: c.row.dust || '#c8b8a0' })); after(x, t, c); },
    go(x, t, c, fr) {
      const n = c.all ? 17 : 9, w = c.all ? 230 : 84, col = c.row.sc || '#9a8a78', f = 1 - seg(t, c.len - 280, c.len - 60);
      for (let i = 0; i < n; i++) { if ((i % 2) !== fr) continue; const px = c.C.x + (i / (n - 1) - 0.5) * w, d = (i / n) * (c.all ? 120 : 40), u = back(seg(t, c.hit - 150 + d, c.hit + 10 + d)); if (u <= 0.02) continue; const h = (fr ? 34 : 62) * (0.7 + hash(i * 3) * 0.6) * u * (c.lg ? 1.15 : 1), base = c.C.y + 26 + (fr ? 10 : 0), k = spr(`k1spk|${col}|${i % 3}`, 32, 72, (g) => { const v = i % 3; shape(g, v === 0 ? 'M-14 35L-7 -8L0 -35L6 -10L14 35Z' : v === 1 ? 'M-13 35L-10 2L-3 -30L4 -14L13 35Z' : 'M-13 35L-4 -12L4 -34L11 4L14 35Z', col, { lw: 1, e: 2, lo: mixHex(col, '#140a24', 0.6) }); fill(g, v === 1 ? 'M-3 -28L-6 34L4 34L4 -12Z' : 'M0 -32L-3 34L6 34L5 -10Z', '#ffffff', 0.2); line(g, 'M-3 -10L-6 10L-2 34M5 0L8 20', '#1a1020', 0.8, 0.5); }, 3); put(x, k, px, base - h / 2 + 4, { w: 30, h, a: f, r: (px - c.C.x) / w * 0.5 }); }
    },
  },
  // 11. むれ・大ぜいが つぎつぎ ぶつかる
  swarm: {
    u(x, t, c) { bg(x, t, c); if (c.row.p && c.row.q) hero(x, t, c, c.row.p, { c: c.row.pc, y: 40 }); },
    f(x, t, c) {
      const n = c.row.n || (c.lg ? 30 : 20), E = end(c), S = c.row.s || 22;
      for (let i = 0; i < n; i++) { const h = c.hit - 40 + (i / n) * (E - c.hit + 160), u = (t - h + 420) / 760; if (u <= 0 || u >= 1) continue; const g = c.T[i % c.T.length], L = c.row.left ? -1 : 1, x0 = L > 0 ? -26 : W + 26, x1 = L > 0 ? W + 30 : -30, v = 0.553, px = u < v ? lerp(x0, g.x, u / v) : lerp(g.x, x1, (u - v) / (1 - v)), run = c.row.run, py = run ? g.y + 12 - Math.abs(sin(t / 60 + i)) * 7 + (i % 3) * 5 : (u < v ? lerp(hash(i * 3) * 130, g.y, easeOut(u / v)) : lerp(g.y, hash(i * 7) * 60 - 10, easeIn((u - v) / (1 - v)))) + sin(t / 80 + i) * 4;
        if (c.row.glow) glow(x, px, py, S * 0.9, c.col[1], 0.7); P(x, Q(c, i), px, py, S * (0.85 + hash(i) * 0.4), { c: QC(c, i), sx: c.row.noflip ? 1 : L, sy: c.row.flap ? 0.62 + Math.abs(sin(t / 46 + i)) * 0.5 : 1, r: run ? sin(t / 60 + i) * 0.14 : c.row.spin ? t / 90 + i : 0 }); if (run) smoke(x, px - 12, g.y + 24, 5, '#e8e0d0', 0.5, i); }
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 12. 大波・放水。style … 'jet' まっすぐ・'swirl' うず・'cannon' 太い
  water: {
    u(x, t, c) { bg(x, t, c); if (c.row.style === 'swirl') FOE.storm.go(x, t, c, 1); },
    f(x, t, c) {
      const st = c.row.style, E = end(c), a = 1 - seg(t, c.hit + 330, c.hit + 520);
      if (st === 'swirl') { for (let i = 0; i < 3; i++) { const u = seg(t, 60 + i * 70, 420 + i * 70); if (u > 0) ribbon(x, curve([c.F.x, c.F.y], [30 - i * 20, 60], [230 + i * 10, 60 - i * 12], [c.C.x, c.C.y + 20], 24).slice(0, Math.max(2, Math.floor(u * 25))), 13, c.col, a, { over: true }); } FOE.storm.go(x, t, c, 0); }
      else { const w = (st === 'cannon' ? 46 : 34) * (0.94 + sin(t / 22) * 0.08), go = seg(t, c.hit - 200, c.hit - 10), F = [c.F.x + 14, c.F.y - 14], L = st === 'cannon' ? [W + 40, c.C.y - 4] : [c.C.x, c.C.y];
        const pts = curve(F, [lerp(F[0], L[0], 0.3), F[1] - 34], [lerp(F[0], L[0], 0.66), L[1] - 14], L, 20).slice(0, Math.max(2, Math.ceil(go * 21))); if (go > 0 && a > 0) { ribbon(x, pts, w * 1.35, [rgba(c.col[0], 1), null, null], a, { over: true, prof: (u) => 0.45 + u * 0.55 }); ribbon(x, pts, w, c.col, a, { over: true, prof: (u) => 0.45 + u * 0.55 }); for (let i = 0; i < 26; i++) { const v = (t / 230 + hash(i * 3)) % 1, q = pts[Math.min(pts.length - 1, Math.floor(v * pts.length))]; fill(x, `E${q[0] + (hash(i) - 0.5) * w * 1.3} ${q[1] + (hash(i * 7) - 0.5) * w * 1.3} ${1 + hash(i) * 2} ${1 + hash(i) * 2}`, '#ffffff', a * 0.85); } }
        if (c.row.p) P(x, c.row.p, c.F.x + (st === 'cannon' ? 4 : 0), c.F.y - 4, st === 'cannon' ? 58 : 38, { a: Math.min(1, t / 120) * a, r: st === 'cannon' ? 0 : -0.7 });
        if (go >= 1) for (const p of c.T) for (let i = 0; i < (c.all ? 9 : 18); i++) { const u = ((t + i * 53) / 380) % 1, b = -PI * (0.1 + hash(i * 3) * 0.8); P(x, 'sweat', p.x + cos(b) * u * 50, p.y + sin(b) * u * 44 + u * u * 40, 7 + hash(i) * 5, { a: (1 - u) * a, r: b + PI / 2 }); } }
      impact(x, t, c, imp(c)); void E; after(x, t, c);
    },
  },
  // 13. 念力: 輪で しめつけて、まわりの 物が うかぶ。mind: true … 心を 読む
  psy: {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), n = c.all ? 16 : 10; for (let i = 0; i < n; i++) { const u = seg(t, i * 14, 260 + i * 14), b = i / n * TAU + t / 700, sl = easeIn(seg(t, c.hit - 90, c.hit)), r = (c.all ? 112 : 66) * (1 - sl * 0.8), s = sin(b); if (c.row.mind) continue; P(x, Q(c, i) || 'rock', c.C.x + cos(b) * r, c.C.y + s * r * 0.4 - 12 * easeOut(u) + (1 - u) * 50, 18 + s * 5, { a: u * (1 - seg(t, c.hit + 40, c.hit + 240)) * f, r: t / 200 + i, c: QC(c, i) }); } if (c.row.mind) hero(x, t, c, c.row.p, { y: 34, c: c.row.pc }); },
    f(x, t, c) {
      c.T.forEach((p, i) => { const s = t - i * 36, k = seg(s, 60, c.hit), a = seg(s, 40, 180) * (1 - seg(s, c.hit + 60, c.hit + 260)); if (a <= 0) return; const R = 46 * c.sz; glow(x, p.x, p.y, R * (1.1 - k * 0.3), c.col[0], a * 0.75);
        for (let j = 0; j < 5; j++) { const v = (s / 420 + j / 5) % 1, r = R * (1.15 - v * 0.85) * (1 - k * 0.24); x.save(); x.globalAlpha = 1; ring(x, p.x, p.y, r, c.col[1], a * sin(v * PI), { sy: 0.42 + 0.5 * Math.abs(sin(j * 1.3)), r: j * 0.7 + s / 600 }); x.restore(); }
        if (c.row.mind) for (let j = 0; j < 3; j++) { const v = seg(s, 80 + j * 90, 240 + j * 90); P(x, j === 1 ? 'quest' : 'comment', p.x + (j - 1) * 26, p.y - 28 - (j === 1 ? 10 : 0) + sin(s / 130 + j) * 3, 21 * back(v), { a, c: j === 1 ? '#ffb0ff' : '#f4e0ff' }); }
        else for (let j = 0; j < 4; j++) { const b = j / 4 * TAU + s / 260; for (const d of [1]) line(x, `M${p.x + cos(b) * R * (1.3 - k * 0.5)} ${p.y + sin(b) * R * (1.3 - k * 0.5)}L${p.x + cos(b) * R * (1 - k * 0.5) * d} ${p.y + sin(b) * R * (1 - k * 0.5)}`, c.col[2], 2, a * k); } });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 14. 雷
  thunder: {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      for (let k = 0; k < 5; k++) { const s = t - 60 - k * 70; if (s > 0 && s < 130 && t < c.hit) boltAt(x, hash(k * 3) * W, 6, hash(k * 7) * W, 48, 1.6, c.col, 1 - s / 130, k * 9); }
      c.T.forEach((p, i) => { for (let k = 0; k < (c.lg ? 3 : 2); k++) { const s = t - c.hit - i * 36 + 50 - k * 70; if (s < 0 || s > 300) continue; const a = 1 - seg(s, 120, 300); boltAt(x, p.x + (hash(k * 3 + i) - 0.5) * 60, -8, p.x, p.y + 14, (c.lg ? 4.6 : 3.4) - k, c.col, a, Math.floor(s / 60) + k * 11 + i * 5); } const g = t - c.hit; if (g > 0 && g < 420) for (let k = 0; k < 4; k++) { const b = k / 4 * TAU + i; boltAt(x, p.x, p.y + 16, p.x + cos(b) * 44, p.y + 20 + sin(b) * 9, 1.4, c.col, 1 - g / 420, Math.floor(g / 50) + k); } });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 15. 大きな 石の 大男が 敵の うしろに 立ち、両手で たたく
  golem: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), u = easeOut(seg(t, 60, 340)), y = lerp(150, 54, u) + (t > 340 ? sin(t / 90) * 1.4 : 0), cx = c.C.x; circle(x, cx, 108, 110 * easeOut(seg(t, 0, 240)), c.col[1], f, t / 800, 'alch', 0.28);
      const body = spr('k1golem', 170, 120, (g) => { shape(g, 'M-34 -30L34 -30L46 4L34 58L-34 58L-46 4Z', '#8a8078', { lw: 1.2, e: 3 }); for (const s of [-1, 1]) { shape(g, `M${s * 34} -32L${s * 66} -34L${s * 78} -14L${s * 62} 4L${s * 40} -4Z`, '#a09488', { lw: 1.2, e: 2.6 }); } line(g, 'M-20 -26L-10 -4L-24 20M18 -20L8 6L26 34M-6 30L6 50', '#3a3028', 1.4, 0.7); shape(g, 'E0 0 11 11', '#5af0c8', { hi: '#ffffff', e: 2 }); shape(g, 'M-32 -30Q-20 -38 -4 -31Q-16 -26 -32 -30Z', '#6aa84a', { lw: 0.6 }); }, 3); put(x, body, cx, y + 52, { a: f }); glow(x, cx, y + 52, 26, '#5af0c8', f * 0.6); P(x, 'golemhead', cx, y, 58, { a: f }); if (u < 1) for (let i = 0; i < 9; i++) smoke(x, cx + (i - 4) * 18, 112, 10, '#c8b8a0', (1 - u) * 0.9, i);
    },
    f(x, t, c) {
      const f = fin(t, c); for (const [s, h] of [[-1, c.hit], [1, c.hit + (c.pops > 1 ? 200 : 0)]]) { const u = seg(t, h - 220, h), lift = t < h ? sin(seg(t, h - 420, h - 120) * PI / 2) : 1 - seg(t, h + 90, h + 300); if (t < h - 420) continue; const X = c.C.x + s * (c.all ? 52 : 18), y = u > 0 && t < h ? lerp(-6, c.C.y - 2, easeIn(u)) : t >= h ? c.C.y - 2 - (1 - lift) * 60 : lerp(60, -6, lift); if (t < h) ribbon(x, [[X, y - 50], [X, y - 24], [X, y]], 40 * u, ['#6a5a4a', '#b8a890', '#fff2d8'], u * 0.7); P(x, 'stonefist', X, y, 62, { r: PI / 2, sy: s, a: f * (t >= h ? lift : 1) }); }
      impact(x, t, c, imp(c, { dust: '#c8b8a0', bits: 'rock' }));
    },
  },
  // 16. カメラの フラッシュ（小さい 光が あちこち）。目が くらむ
  photo: {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const f = fin(t, c), n = 9; for (let i = 0; i < n; i++) P(x, 'camera', 14 + i * 28.5, 133 - (i % 2) * 11 - easeOut(seg(t, i * 16, 160 + i * 16)) * 4 + (1 - easeOut(seg(t, i * 16, 160 + i * 16))) * 40, 27, { a: f });
      for (let i = 0; i < 20; i++) { const t0 = 130 + i * 33, s = t - t0; if (s < 0 || s > 170) continue; const k = (i * 5) % n, px = 14 + k * 28.5, py = 124 - (k % 2) * 11, a = 1 - s / 170; glow(x, px, py, 24, '#ffffff', a); tw(x, px, py, 22 * a + 4, '#fff6c0', a, i); }
      c.T.forEach((p) => { const s = t - c.hit + 60; if (s > 0 && s < 420) { const a = sin(Math.min(1, s / 420) * PI); glow(x, p.x, p.y, 54 * c.sz, '#ffffff', a * 0.95); rays(x, p.x, p.y, 62 * c.sz, '#fff6d0', a, { n: 16, r: s / 700 }); } });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 17. しばる: 小物が まわりから あつまって 封じる（おふだ・手じょう・わな）
  bind: {
    u(x, t, c) { bg(x, t, c); for (const p of c.T) circle(x, p.x, p.y + 20, 44 * c.sz * easeOut(seg(t, 80, 340)), c.col[1], fin(t, c), t / 600, c.row.kind || 'seal', 0.32); },
    f(x, t, c) {
      const f = fin(t, c), n = c.row.n || 6, S = c.row.s || 24;
      c.T.forEach((p, i) => { const u = easeIn(seg(t, 40 + i * 40, c.hit)), tight = t > c.hit ? Math.exp(-(t - c.hit) / 70) * 0.2 : 0;
        for (let k = 0; k < n; k++) { const b = k / n * TAU + (1 - u) * 3 + (c.row.still ? 0 : t / 1400), r = lerp(100, (c.row.rr || 26) * c.sz, u) * (1 + tight); if (n === 2) { const sx = k ? 1 : -1; P(x, Q(c, k), p.x + sx * lerp(80, c.row.rr ?? 10, u), p.y + 4, S * (1 + tight), { a: Math.min(1, t / 160) * f, sx, c: QC(c, k) }); } else P(x, Q(c, k), p.x + cos(b) * r, p.y + sin(b) * r * 0.8, S * c.sz, { a: Math.min(1, t / 160) * f, r: c.row.face ? b + PI / 2 : sin(b) * 0.3, c: QC(c, k) }); }
        if (t > c.hit - 60) { const a = seg(t, c.hit - 60, c.hit + 40) * f; for (let k = 0; k < 3; k++) ring(x, p.x, p.y + (k - 1) * 10, (30 + sin(t / 90 + k) * 1.6) * c.sz, c.col[1], a * 0.9, { sy: 0.26, r: (k - 1) * 0.3 }); } });
      impact(x, t, c, imp(c, { r: 22 })); after(x, t, c);
    },
  },
  // 18. 足もとの わなが 口を とじる
  trap: {
    u(x, t, c) { bg(x, t, c); FOE.trap.go(x, t, c, -1); },
    f(x, t, c) { FOE.trap.go(x, t, c, 1); impact(x, t, c, imp(c)); after(x, t, c); },
    go(x, t, c, s) {
      const jaw = spr('k1jaw', 64, 34, (g) => { shape(g, 'M-31 14Q-30 -10 0 -12Q30 -10 31 14L24 14Q22 -2 0 -3Q-22 -2 -24 14Z', '#5a5a78', { hi: '#d0d0e8', lw: 1.2, e: 1.8 }); for (let i = 0; i < 7; i++) { const q = -21 + i * 7, y = -3 + Math.abs(i - 3) ** 1.7 * 1.6; shape(g, `M${q - 3} ${y}L${q} ${y + 12}L${q + 3} ${y}Z`, '#f4f4ff', { lw: 0.6 }); } }, 4), f = fin(t, c), cl = easeIn(seg(t, c.hit - 90, c.hit));
      c.T.forEach((p, i) => { const e = easeOut(seg(t, i * 40, 200 + i * 40)), z = 0.95 * c.sz * (1 + (t > c.hit ? Math.exp(-(t - c.hit) / 60) * 0.14 : 0)); put(x, jaw, p.x, p.y + 24 + s * 4 - cl * (s > 0 ? 10 : 20), { s: z, a: e * f, sy: s > 0 ? -0.35 - cl * 0.9 : 0.35 + cl * 0.9 }); if (s > 0) for (let k = 0; k < 6; k++) line(x, `M${p.x + (k - 2.5) * 5} 146L${p.x + (k - 2.5) * 3} ${p.y + 30}`, k % 2 ? '#8a8aa8' : '#c8c8e0', 1.6, e * f * 0.8); });
    },
  },
  // 19. おそろしい 黒い かげ・カラスの 羽が つつむ（けむり）
  murk: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, y: 38, light: true }); if (c.row.eyes) { const f = fin(t, c), u = seg(t, 160, 380) * f; for (const s of [-1, 1]) { glow(x, 128 + s * 34, 40, 22, c.col[1], u); fill(x, `M${128 + s * 14} 44Q${128 + s * 34} ${28 - 6 * u} ${128 + s * 58} 32Q${128 + s * 38} 50 ${128 + s * 14} 44Z`, '#ff3a5a', u); fill(x, `E${128 + s * 36} 38 2 5`, '#1a0410', u); } } },
    f(x, t, c) {
      c.T.forEach((p, i) => { for (let k = 0; k < (c.all ? 6 : 9); k++) { const s = t - k * 44 - i * 40, u = s / (c.len - 260); if (u <= 0 || u >= 1) continue; const b = k * 2.4 + u * 2.6, r = lerp(60, 16, easeOut(clamp01(u * 2))) * c.sz; mist(x, p.x + cos(b) * r, p.y + 8 + sin(b) * r * 0.5 - u * 14, (18 + hash(k) * 9) * c.sz, k % 3 ? c.row.sm || '#2a1c40' : mixHex(c.row.sm || '#2a1c40', c.col[1], 0.55), sin(u * PI) * (0.8 - seg(t, c.hit, c.hit + 200) * 0.36), k); } });
      if (c.row.q) for (let i = 0; i < 14; i++) { const u = (t / 900 + hash(i * 3)) % 1, g = c.T[i % c.T.length]; P(x, Q(c, i), g.x + sin(u * 7 + i) * 30, g.y + 22 - u * 60, 13, { a: sin(u * PI) * fin(t, c), c: QC(c, i), r: u * 5 }); }
      if (c.dmg) impact(x, t, c, imp(c)); after(x, t, c); if (!c.dmg && c.row.o == null) over(x, t, c, ['crack']);
    },
  },
  // 20. 手紙・カード・きびだんご などが 1体ずつに とどく → しるしが 出る
  letter: {
    u(x, t, c) { bg(x, t, c); if (c.row.p && c.row.q) hero(x, t, c, c.row.p, { c: c.row.pc, y: 36 }); },
    f(x, t, c) {
      const f = fin(t, c); c.T.forEach((p, i) => { const h = c.hit + i * 60, u = seg(t, h - 380, h); if (u <= 0) return; const e = easeInOut(u), px = lerp(c.F.x, p.x, e), py = lerp(-10, p.y - 4, e) + sin(u * PI * 2) * 14, a = 1 - seg(t, h + 260, h + 420); if (u < 1) ribbon(x, [0.16, 0.12, 0.08, 0.04, 0].map((q) => { const v = clamp01(u - q), w = easeInOut(v); return [lerp(c.F.x, p.x, w), lerp(-10, p.y - 4, w) + sin(v * PI * 2) * 14]; }), 14, c.col, 0.8); glow(x, px, py, 26, c.col[1], a * 0.8); P(x, Q(c, i), px, py, (c.row.s || 32) * (u < 1 ? 1 : 1 + sin(seg(t, h, h + 160) * PI) * 0.25), { a, r: u < 1 ? (1 - u) * 5 : -0.12, c: QC(c, i) }); });
      if (c.dmg) impact(x, t, c, imp(c)); else c.T.forEach((p, i) => { const s = (t - c.hit - i * 60) / 420; if (s > 0 && s < 1) { ring(x, p.x, p.y, 10 + s * 40, c.col[1], 1 - s); for (let k = 0; k < 3; k++) P(x, 'downarrow', p.x + (k - 1) * 15, p.y - 10 + s * 28 + (k % 2) * 5, 13, { a: sin(s * PI), c: c.col[0] }); } }); after(x, t, c); void f;
    },
  },
  // 21. 薬・水を かたむけて かける
  pour: {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const p = c.T[0], f = fin(t, c), til = easeInOut(seg(t, 160, 320)), bx = p.x - 30 + (1 - easeOut(seg(t, 0, 200))) * -60, by = Math.max(24, p.y - 50); const d = seg(t, 280, c.hit); if (d > 0) ribbon(x, curve([bx + 18, by + 2], [bx + 30, by + 4], [p.x, by + 14], [p.x, p.y - 4], 14).slice(0, Math.max(2, Math.ceil(d * 15))), 11, c.col, 1 - seg(t, c.hit + 200, c.hit + 340), { over: true, prof: () => 1 });
      P(x, c.row.p, bx, by, c.lg ? 46 : 38, { r: til * 1.9, a: 1 - seg(t, c.hit + 200, c.hit + 380), c: c.row.pc });
      for (let i = 0; i < 22; i++) { const u = ((t - c.hit + hash(i) * 500) / 560) % 1; if (t < c.hit || u < 0) continue; const px = p.x + (hash(i * 3) - 0.5) * 50, py = p.y + 20 - u * 50, r = 2 + hash(i) * 4; glow(x, px, py, r * 2, c.col[0], sin(u * PI) * f); line(x, `E${px} ${py} ${r} ${r}`, c.col[1], 1.1, sin(u * PI) * f); } for (let k = 0; k < 7; k++) { const s = (t - c.hit - k * 20) / 700; if (s > 0 && s < 1) mist(x, p.x + (k - 3) * 9, p.y + 14 - s * 26, 11 + s * 9, k % 2 ? c.col[0] : '#2a1c40', sin(s * PI) * 0.8, k); }
      after(x, t, c);
    },
  },
  // 22. しらべる: 虫めがね・水晶・画面が 敵を なぞり、弱い ところが 光る
  scan: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, y: 34 }); },
    f(x, t, c) {
      const f = fin(t, c), last = c.T[c.T.length - 1], u = easeInOut(seg(t, 60, c.hit)), px = lerp(c.T[0].x - 60, last.x + (c.all ? 40 : 0), u), py = c.C.y + sin(u * PI * 2) * 10, a = Math.min(1, t / 120) * (c.all ? 1 - seg(t, c.hit, c.hit + 140) : 1 - seg(t, c.hit + 160, c.hit + 300));
      ribbon(x, [[px - 5, 14], [px - 5, 70], [px - 5, 128]], 10, c.col, a * 0.7, { prof: () => 1 }); if (c.row.q) P(x, Q(c, 0), px, py, c.lg ? 52 : 44, { a, c: QC(c, 0) });
      c.T.forEach((p, i) => { const s = t - lerp(120, c.hit, c.all ? (i + 1) / c.T.length : 1); if (s < 0) return; const e = back(clamp01(s / 200)), r = lerp(46, 25, e) * c.sz * 1.1; x.save(); x.translate(p.x, p.y); x.rotate((1 - e) * 1.6); for (let k = 0; k < 4; k++) { x.rotate(PI / 2); line(x, `M${r} ${r - 11}L${r} ${r}L${r - 11} ${r}`, c.col[2], 3, f); line(x, `M${r} ${r - 11}L${r} ${r}L${r - 11} ${r}`, c.col[0], 1.6, f); } x.restore(); glow(x, p.x + 6, p.y - 2, 12 + sin(s / 80) * 3, '#ff4a5a', f * 0.9); tw(x, p.x + 6, p.y - 2, 9, '#ffe06a', f, s / 300); });
      over(x, t, c, c.row.o || ['crack'], { at: c.hit + 40, c: c.row.oc, up: 28 });
    },
  },
  // 23. びっくり・大笑い・おどろかす。sign … 出て くる かんばん、crowd … 客席
  shock: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, y: 40, s: c.lg ? 74 : 58 }); },
    f(x, t, c) {
      const f = fin(t, c), cols = ['#ff5a8a', '#ffd23a', '#4ab8ff', '#6ae87a', '#c07aff'];
      if (c.row.crowd) for (let i = 0; i < 15; i++) { const h = 128 + (i % 2) * 7 - Math.abs(sin(t / 80 + i * 1.7)) * 6 * f + (1 - easeOut(seg(t, i * 12, 180 + i * 12))) * 30; fill(x, `E${6 + i * 17.6} ${h} 8 8.6`, '#1c1436', f); fill(x, `E${6 + i * 17.6} ${h + 18} 12 11`, '#241a44', f); if (i % 3 === 0) for (const s of [-1, 1]) line(x, `M${6 + i * 17.6 + s * 9} ${h + 12}L${6 + i * 17.6 + s * 13} ${h - 9}`, '#1c1436', 4, f); }
      if (c.row.q) for (let i = 0; i < 9; i++) { const s = (t - 90 - i * 70) / 520; if (s <= 0 || s >= 1) continue; P(x, Q(c, i), 22 + hash(i * 7.7) * 212, 98 - hash(i * 3) * 62 - s * 16, (c.row.s || 34) * back(clamp01(s * 4)), { a: 1 - s ** 3, r: (hash(i) - 0.5) * 0.7 + sin(t / 50 + i) * 0.06, c: QC(c, i) || (c.row.rb ? cols[i % 5] : undefined) }); }
      scatter(t, c.hit - 60, 720, 46, 128, 104, { v: 330, up: 150, g: 260, seed: 9 }, (px, py, k, i, sp) => { x.save(); x.translate(px, py); x.rotate(sp); fill(x, 'R-2.4 -1.4 4.8 2.8 0', cols[i % 5], 1 - k ** 3); x.restore(); });
      if (c.dmg) impact(x, t, c, imp(c)); over(x, t, c, c.row.o || ['bang'], { c: c.row.oc, s: 22, spin: c.row.ospin });
    },
  },
  // 24. 長い 話・ことばの 帯が まきつく
  words: {
    u(x, t, c) { bg(x, t, c); hero(x, t, c, c.row.p, { c: c.row.pc, x: 46, y: 46, s: c.lg ? 56 : 46 }); },
    f(x, t, c) {
      const f = fin(t, c), p = c.T[0], S = 'アーデアルカラシテソノケンニツキマシテハケントウニケントウヲカサネ'; for (let k = 0; k < 3; k++) for (let i = 0; i < 17; i++) { const s = t - i * 24 - k * 90, u = s / 560; if (u <= 0) continue; const b = i / 17 * TAU + t / 420 + k, r = 32 + k * 6, v = Math.min(1, u), e = easeInOut(v), px = lerp(60, p.x + cos(b) * r * 1.2, e), py = lerp(44 + k * 5, p.y + (k - 1) * 15 + sin(b) * r * 0.26, e) - sin(v * PI) * 18; const ch = S[(i + k * 11) % S.length]; put(x, spr(`k1ch|${ch}`, 14, 14, (g) => txt(g, ch, 0, 0, 10, '#fff6d0', '#4a2a7a', 2.6), 4), px, py, { a: f * Math.min(1, u * 5), s: 0.8 + (sin(b) + 1) * 0.18 }); }
      if (c.dmg) impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 25. 竜・風の 竜が おそう / 自分の まわりに うずまく（かまえ）
  dragon: {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const f = fin(t, c, 320), F = c.row.stance ? [128, 146] : [c.F.x, c.F.y], road = c.row.stance ? [] : curve([F[0] - 30, F[1] + 20], [20, 30], [220, 10], [c.C.x, c.C.y], 40), D = { key: c.row.dc || 'k1w', c: c.row.dcol || '#3ab8d8', belly: '#e8fff8', mane: '#ffffff', horn: '#fff2c0', eye: '#ffd23a', glow: c.col[1] };
      if (c.row.stance) { for (let i = 0; i <= 90; i++) { const u = i / 90, b = u * TAU * 1.6 - 0.6; road.push([128 + cos(b) * lerp(128, 58, u), lerp(128, 26, u) + sin(b) * 22]); } }
      const u = seg(t, 40, c.row.stance ? c.len - 200 : c.hit + 60), pts = crawl(road, clamp01(u - 0.42), Math.min(1, u + 0.02), 5, 2, -t / 120, 26); for (let k = 0; k < 10; k++) { const v = (t / 500 + k / 10) % 1, q = k * 0.7; ribbon(x, [[128 + cos(q) * (40 + v * 100), 120 - v * 90], [128 + cos(q + 0.5) * (52 + v * 100), 112 - v * 90], [128 + cos(q + 1) * (62 + v * 100), 108 - v * 90]], 4, c.col, sin(v * PI) * f * 0.7); } dragon(x, pts, c.lg ? 16 : 14, D, { a: f });
      if (!c.row.stance) impact(x, t, c, imp(c));
    },
  },
  // 26. ゴルフ・バット: ふりぬいて 玉を とばす
  swing: {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const F = [Math.max(30, c.F.x - 8), c.F.y - 12]; for (let k = 0; k < c.pops; k++) { const h = c.hit + k * 200, s0 = h - 210, w = seg(t, s0 - 150, s0 + 70), a = env(t, s0 - 190, s0 - 120, s0 + 110, s0 + 200), b = lerp(1.9, -1.6, easeIn(w)), p = c.T[0], u = seg(t, s0, h);
        if (a > 0) { ribbon(x, [0, 1, 2, 3, 4, 5, 6].map((q) => { const v = b + (6 - q) * 0.2 * w + PI / 2; return [F[0] + cos(v) * 34, F[1] - 12 + sin(v) * 34]; }), 14, c.col, a * w); x.save(); x.translate(F[0], F[1] - 12); x.rotate(b); P(x, c.row.p, 0, 18, 46, { a, r: -0.5 }); x.restore(); }
        if (t < s0) P(x, c.row.q, F[0] + 8, F[1] + 24, 13, { a: seg(t, s0 - 160, s0 - 100) }); else if (u < 1) { const pos = (v) => [lerp(F[0], p.x, v), lerp(F[1] + 20, p.y, v) - sin(v * PI) * 30]; ribbon(x, [0.3, 0.2, 0.1, 0].map((q) => pos(clamp01(u - q))), 17, c.col, 0.95); const [px, py] = pos(u); glow(x, px, py, 18, c.col[1], 1); P(x, c.row.q, px, py, 17, { r: t / 30 }); } else { const s = (t - h) / 340; if (s < 1) P(x, c.row.q, p.x + (k ? -1 : 1) * s * 60, p.y - sin(s * PI) * 50, 16, { a: 1 - s, r: t / 30 }); } }
      impact(x, t, c, imp(c));
    },
  },
  // 27. フライパンの 炎・火柱
  flame: {
    u(x, t, c) { bg(x, t, c); const a = seg(t, c.hit - 170, c.hit) * (1 - seg(t, c.hit + 330, c.hit + 560)); if (a > 0) fire(x, c.C.x, c.C.y + 34, c.all ? 240 : 96, 118 * a, t, a * 0.95, { n: c.all ? 13 : 7, cols: c.row.fc }); },
    f(x, t, c) {
      if (c.row.p) { const f = 1 - seg(t, c.hit + 260, c.hit + 440), sh = sin(seg(t, 60, 330) * PI), px = c.F.x + 12, py = c.F.y - 4 - sh * 20; fire(x, px - 4, py, 40, 46 * seg(t, 60, 240) * f, t, f, { seed: 3, cols: c.row.fc }); P(x, c.row.p, px, py + 4, 46, { a: Math.min(1, t / 120) * f, r: -sh * 0.5, c: c.row.pc }); ribbon(x, curve([px, py - 14], [px + 10, -10], [c.C.x - 40, -20], [c.C.x, c.C.y], 20).slice(0, Math.max(2, Math.ceil(seg(t, 200, c.hit) * 21))), 30, COL.fire, (1 - seg(t, c.hit, c.hit + 160)) * seg(t, 190, 230)); }
      c.T.forEach((p, i) => { const a = seg(t, c.hit - 40 + i * 30, c.hit + 60) * (1 - seg(t, c.hit + 300, c.hit + 520)); fire(x, p.x, p.y + 26, 50 * c.sz, 44 * a, t, a * 0.72, { seed: i * 3, cols: c.row.fc }); });
      for (let i = 0; i < 26; i++) { const u = ((t + hash(i) * 600) / 600) % 1; if (t > c.hit - 100) tw(x, c.C.x + (hash(i * 3) - 0.5) * (c.all ? 230 : 90), c.C.y + 26 - u * 90, 4, i % 2 ? '#ffb03a' : '#ff6a1a', sin(u * PI) * fin(t, c)); }
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
};
void H;
