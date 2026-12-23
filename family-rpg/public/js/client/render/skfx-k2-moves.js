// 第137回 K2: 幻・伝説の職業の ふつうの 技の 動きかた（k1 に ない 物。敵に 13しゅ・味方に 7しゅ）。1つ = { u 敵の うしろ, f 手前 }
// ・c の 中みは skfx-k1.js と おなじ。c.me … 使った 人（見た目・職業・装備）。meAt() で その 人の いまの すがたの 絵を 出す（あたらしい 人の 絵は かかない）
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex, spr, put, shape, fill, line, starD,
  glow, rays, flare, ring, smoke, ribbon, scatter, P, bg, BG, tw, circle, curtain, mist, allies, impact, over, hero, deliver, COL,
} from './skfx-k1-kit.js';
import { fire, curve, dragon, crawl, skyFill, stars, ground } from './axfx-o12-kit.js';
import { slashAt, boltAt } from './skfx-k1-foe.js';
import { heroRoomy, heroLookKey } from './hero.js';
import { equipKey } from './chars.js';
import './skfx-k2-props.js';

const Q = (c, i) => { const q = c.row.q || c.row.p; return Array.isArray(q) ? q[i % q.length] : q; };
const QC = (c, i) => { const q = c.row.qc; return Array.isArray(q) ? q[i % q.length] : q ?? (c.row.q ? undefined : c.row.pc); };
const fin = (t, c, d = 240) => 1 - seg(t, c.len - d, c.len - 10);
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const end = (c) => c.hit + (c.pops - 1) * 200;
const after = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: end(c) + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };
const row = (c) => ({ icon: c.row.i, ic: c.row.ic, rise: c.row.rise, rc: c.row.rc });
const RB = ['#ff4a5a', '#ff9a2a', '#ffe23a', '#5ad86a', '#3ab0ff', '#6a6aff', '#c06aff'];

// 使った 人の すがた。h … 高さ
function meSpr(c) {
  const w = c.me;
  if (!w?.job) return null;
  const look = w.look || {}, ek = equipKey(w.eq || undefined, w.job);
  return spr(`k2me|${heroLookKey(look)}|${w.job}|${ek}`, 21, 25, (g) => g.drawImage(heroRoomy(look, w.job, ek, 'down', 0), -10.5, -12.5, 21, 25), 8);
}
export function meAt(x, c, cx, cy, h, o = {}) {
  const s = meSpr(c);
  if (!s) return false;
  put(x, s, cx, cy, { ...o, s: h / 25 });
  return true;
}

// ───────────── 背景の つづき ─────────────
const lamps = (g, y, n, col) => { for (let i = 0; i < n; i++) { const px = (i + 0.5) / n * W, py = y + sin((i + 0.5) / n * PI) * 9; glow(g, px, py, 9, col, 0.8); fill(g, `E${px} ${py} 3.4 4.4`, col); fill(g, `R${px - 1.6} ${py - 5.4} 3.2 1.4 0`, '#2a1a1a'); fill(g, `R${px - 1.6} ${py + 4} 3.2 1.4 0`, '#2a1a1a'); } };
Object.assign(BG, {
  stadium: (g) => { skyFill(g, [[0, '#0a1440'], [0.45, '#2a4a9a'], [0.66, '#7ab0e8']]); stars(g, 40, 3, 40); for (let r = 0; r < 5; r++) for (let i = 0; i < 74; i++) { g.fillStyle = ['#ff6a6a', '#ffe06a', '#ffffff', '#6ab8ff', '#8ae08a'][Math.floor(hash(i * 7 + r) * 5)]; g.globalAlpha = 0.75; g.beginPath(); g.arc(i * 3.6 - 3, 62 + r * 6.4 + sin(i / 11) * 2, 1.7, 0, TAU); g.fill(); } g.globalAlpha = 1; for (const px of [30, 226]) { fill(g, `R${px - 1.6} 24 3.2 50 0`, '#8a9ab8'); fill(g, `R${px - 15} 10 30 15 2`, '#3a4a6a'); for (let i = 0; i < 10; i++) { const a = px - 11.6 + (i % 5) * 5.8, b = 14 + (i > 4 ? 6.6 : 0); fill(g, `E${a} ${b} 2 2`, '#ffffff'); } glow(g, px, 17, 34, '#e8f4ff', 0.9); } ground(g, 96, '#7ad86a', '#1a6a3a'); fill(g, 'M128 98L214 150L42 150Z', '#e0a86a', 0.9); fill(g, 'M128 108L176 146L80 146Z', '#6ac85a'); line(g, 'M128 98L230 158M128 98L26 158', '#ffffff', 1.4); },
  meian: (g) => { const gr = g.createLinearGradient(60, 0, 196, 0); gr.addColorStop(0, '#ffe9a0'); gr.addColorStop(0.42, '#fff8e0'); gr.addColorStop(0.58, '#5a2aa0'); gr.addColorStop(1, '#12062e'); g.fillStyle = gr; g.fillRect(-10, -10, W + 20, H + 20); g.save(); g.beginPath(); g.rect(-10, -10, 124, H + 20); g.clip(); for (let i = 0; i < 9; i++) { g.save(); g.translate(20, 40); g.rotate(i / 9 * TAU); fill(g, 'M-4 0L-14 -180L14 -180L4 0Z', '#ffffff', 0.35); g.restore(); } g.restore(); for (let i = 0; i < 26; i++) fill(g, `E${150 + hash(i) * 106} ${hash(i * 3) * 100} ${0.6 + hash(i * 5)} ${0.6 + hash(i * 5)}`, '#e0b0ff', 0.9); g.save(); g.globalAlpha = 0.55; const gg = g.createLinearGradient(0, 98, 0, 144); gg.addColorStop(0, 'rgba(60,30,90,0.1)'); gg.addColorStop(1, 'rgba(20,8,40,0.75)'); g.fillStyle = gg; g.fillRect(-10, 98, W + 20, 56); g.restore(); },
  dohyo: (g) => { skyFill(g, [[0, '#1a3a3a'], [0.45, '#4a8a5a'], [0.68, '#d8f0a8']]); for (let i = 0; i < 20; i++) { const px = i < 10 ? i * 9 - 2 : W - (i - 10) * 9 + 2; line(g, `M${px} 100Q${px + 2} 50 ${px + (hash(i) - 0.5) * 12} -6`, i % 2 ? '#2a7a4a' : '#4aa85a', 3.4); } lamps(g, 12, 9, '#ff7a3a'); ground(g, 98, '#d8a868', '#6a3a1e'); fill(g, 'E128 124 104 17', '#eac088'); line(g, 'E128 124 100 15.4', '#8a5a2a', 5); line(g, 'E128 124 100 15.4', '#fff0c0', 3); for (const s of [-1, 1]) fill(g, `R${128 + s * 13 - 1.5} 118 3 12 0`, '#ffffff'); },
  beach: (g) => { skyFill(g, [[0, '#2a9af0'], [0.4, '#8ae0ff'], [0.62, '#f0ffff']]); glow(g, 206, 24, 40, '#fff6c0', 1); fill(g, 'E206 24 12 12', '#fffbe0'); for (let i = 0; i < 5; i++) fill(g, `E${30 + i * 40} ${26 + (i % 2) * 12} 17 5`, '#ffffff', 0.85); fill(g, 'R-10 84 280 30 0', '#2ab8d8'); for (let i = 0; i < 20; i++) line(g, `M${hash(i) * 250} ${87 + hash(i * 3) * 18}L${hash(i) * 250 + 16} ${87 + hash(i * 3) * 18}`, '#ffffff', 0.9, 0.7); fill(g, 'M-10 110Q60 102 128 108Q200 114 270 106L270 160L-10 160Z', '#ffe8b0'); line(g, 'M-10 110Q60 102 128 108Q200 114 270 106', '#ffffff', 3); },
  school: (g) => { skyFill(g, [[0, '#5aa8f0'], [0.42, '#bfe6ff'], [0.66, '#fff6e0']]); fill(g, 'R44 40 168 60 2', '#fff2dc'); fill(g, 'R38 35 180 7 1', '#c86a4a'); fill(g, 'R108 24 40 76 1', '#fffaf0'); fill(g, 'M104 26L128 10L152 26Z', '#c86a4a'); fill(g, 'E128 34 7 7', '#ffffff'); line(g, 'E128 34 7 7M128 34L128 29.4M128 34L131 36', '#3a3a5a', 1.2); for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const px = i < 5 ? 49 + i * 11.4 : 153 + (i - 5) * 11.4; fill(g, `R${px} ${48 + r * 22} 8 12 0.6`, '#7ac0f0'); line(g, `M${px + 4} ${48 + r * 22}L${px + 4} ${60 + r * 22}`, '#ffffff', 0.8); } fill(g, 'R120 78 16 22 1', '#8a5a3a'); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) fill(g, `E${128 + s * (98 + hash(i) * 30)} ${50 + hash(i * 3) * 34} ${9 + hash(i * 5) * 5} ${9 + hash(i * 5) * 5}`, i % 2 ? '#ffb0d0' : '#ffd0e4', 0.95); ground(g, 98, '#e8c890', '#9a6a3a'); },
  snow: (g) => { skyFill(g, [[0, '#0e2050'], [0.45, '#3a6ab8'], [0.68, '#c8ecff']]); stars(g, 40, 7, 50); for (let i = 0; i < 9; i++) { const px = i * 32 - 4, h = 20 + hash(i) * 22; for (let k = 0; k < 3; k++) fill(g, `M${px} ${98 - h - k * -9}L${px + 11 + k * 2} ${98 - h + 14 + k * 9}L${px - 11 - k * 2} ${98 - h + 14 + k * 9}Z`, k % 2 ? '#dff4ff' : '#9ac8ec'); } ground(g, 98, '#f4fcff', '#7aa8dc'); },
  arena: (g) => { skyFill(g, [[0, '#1a0a30'], [0.5, '#6a1a5a'], [0.7, '#ff9a4a']]); for (let r = 0; r < 5; r++) for (let i = 0; i < 40; i++) fill(g, `E${i * 6.6 + (r % 2) * 3.3} ${56 + r * 8} 3 3.4`, mixHex('#2a1038', '#8a3a5a', hash(i * 3 + r)), 0.95); for (const [px, b] of [[20, 0.5], [92, 0.16], [164, -0.16], [236, -0.5]]) { g.save(); g.translate(px, -6); g.rotate(-b); fill(g, 'M-3 0L3 0L20 120L-20 120Z', '#fff2c0', 0.22); g.restore(); } ground(g, 96, '#d8b088', '#5a2a2a'); fill(g, 'M34 104L222 104L256 150L0 150Z', '#fff0d8', 0.55); line(g, 'M34 104L222 104', '#e8303a', 2.4); },
  yako: (g) => { skyFill(g, [[0, '#0a0828'], [0.45, '#3a1a6a'], [0.68, '#e86a5a']]); stars(g, 60, 9, 60); glow(g, 200, 28, 34, '#ffe0a0', 0.9); fill(g, 'E200 28 15 15', '#fff0c0'); for (let i = 0; i < 10; i++) { const px = i * 29 - 6; fill(g, `R${px} 78 24 24 0`, '#160c2c'); fill(g, `M${px - 5} 79L${px + 12} 66L${px + 29} 79Z`, '#241440'); fill(g, `R${px + 5} 84 5 6 0`, '#ffb84a'); fill(g, `R${px + 14} 84 5 6 0`, i % 3 ? '#ffb84a' : '#3a2050'); } lamps(g, 10, 11, '#ff6a2a'); ground(g, 98, '#5a3a6a', '#140a24'); },
});

// ───────────── 敵に ─────────────
export const FOE2 = {
  // てがかりの 板: はった 紙が 赤い 糸で つながる → 虫めがねが ピカッ → 1体ずつ 弱い ところを うちぬく
  board: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = easeOut(seg(t, 0, 200));
      const N = [[40, 28], [84, 50], [128, 24], [172, 50], [216, 28], [106, 74], [150, 74]], K = ['yokoku', 'paper', 'maskface', 'notebook', 'coin', 'ace', 'potion'];
      const L = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 3], [2, 5]];
      N.forEach(([px, py], i) => { const b = back(seg(t, i * 28, 180 + i * 28)); if (b > 0.02) { fill(x, `R${px - 13} ${py - 13} 26 26 1`, '#fff8e4', f * Math.min(1, b)); P(x, K[i], px, py, 21 * b, { a: f, r: (hash(i) - 0.5) * 0.3 }); fill(x, `E${px} ${py - 13} 2 2`, '#ff3a4a', f * Math.min(1, b)); } });
      L.forEach(([a, b], i) => { const u = seg(t, 160 + i * 34, 250 + i * 34); if (u > 0) { const [p, q] = [N[a], N[b]]; line(x, `M${p[0]} ${p[1] - 13}L${lerp(p[0], q[0], u)} ${lerp(p[1], q[1], u) - 13}`, '#ff3a4a', 1.7, f); } });
      const s = t - (c.hit - 130); if (s > 0) { const a = (1 - seg(s, 260, 520)) * f; rays(x, 128, 48, 120, '#fff6c0', a, { n: 22 }); P(x, 'magnifier', 128, 50, 66 * back(clamp01(s / 160)), { a: f }); } void e;
    },
    f(x, t, c) { c.T.forEach((p, i) => { const u = seg(t, c.hit - 110 + i * 36, c.hit + i * 36), a = 1 - seg(t, c.hit + 160, c.hit + 340); if (u > 0 && a > 0) ribbon(x, [[128, 50], [lerp(128, p.x, u * 0.5), lerp(50, p.y, u * 0.5)], [lerp(128, p.x, u), lerp(50, p.y, u)]], 15, i % 3 === 0 ? COL.fire : i % 3 === 1 ? COL.cyan : COL.gold, a, { prof: (v) => 0.3 + v * 0.7 }); }); impact(x, t, c, imp(c)); over(x, t, c, ['bang'], { at: c.hit + 50 }); },
  },
  // 三つの 魔法陣が ならび、炎・氷・雷が 順に
  triple: {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), K = [['fire', 56], ['cyan', 128], ['gold', 200]]; K.forEach(([k, px], i) => { const b = easeOut(seg(t, i * 90, 240 + i * 90)); circle(x, px, 42, 33 * b, COL[k][1], f, t / (i % 2 ? -420 : 420), 'magic', 0.96); glow(x, px, 42, 30 * b, COL[k][0], f * 0.7); }); P(x, 'rasen', 56, 42, 27 * back(seg(t, 160, 320)), { a: f, r: t / 160 }); P(x, 'snow', 128, 42, 29 * back(seg(t, 250, 410)), { a: f, r: t / 500 }); for (let k = 0; k < 3; k++) if (t > 340) boltAt(x, 188 + k * 11, 24, 192 + k * 9, 62, 1.7, COL.gold, f, Math.floor(t / 60) + k * 3); },
    f(x, t, c) {
      c.T.forEach((p, i) => {
        for (let k = 0; k < c.pops; k++) {
          const h = c.hit + k * 200 + i * 30, u = seg(t, h - 170, h), s = t - h, m = k % 3, sx = [56, 128, 200][m];
          if (u > 0 && u < 1 && m < 2) { const px = lerp(sx, p.x, u), py = lerp(42, p.y, easeIn(u)); ribbon(x, [[lerp(sx, px, 0.5), lerp(42, py, 0.5)], [lerp(sx, px, 0.8), lerp(42, py, 0.8)], [px, py]], 17, m ? COL.cyan : COL.fire, 0.95); P(x, m ? 'hail' : 'rasen', px, py, 23, { r: t / 60 }); }
          if (s > -20 && s < 330) { const a = 1 - seg(s, 120, 330); if (m === 0) fire(x, p.x, p.y + 24, 48, 46 * a, t, a, { seed: i }); else if (m === 1) for (let q = 0; q < 5; q++) P(x, 'diamond', p.x + (q - 2) * 9, p.y + 14 - (2 - Math.abs(q - 2)) * 7, 30 * easeOut(clamp01(s / 90)), { a, r: (q - 2) * 0.24 }); else boltAt(x, p.x + 12, -8, p.x, p.y + 14, 3.4, COL.gold, a, Math.floor(s / 60) + i * 5); }
        }
      });
      impact(x, t, c, imp(c));
    },
  },
  // 千本の 刀: うしろに おうぎの 形で ならび、つぎつぎ とんで いく
  fanblades: {
    u(x, t, c) { bg(x, t, c); const n = 21, f = fin(t, c); glow(x, 128, 74, 90, c.col[1], f * 0.6); for (let i = 0; i < n; i++) { const go = c.hit - 150 + (i * 8 % n) / n * (end(c) - c.hit + 190), b = back(seg(t, i * 14, 170 + i * 14)); if (b < 0.02 || t > go) continue; const a = -PI * 0.96 + i / (n - 1) * PI * 0.92, r = 78 * b; P(x, Q(c, i), 128 + cos(a) * r * 1.18, 92 + sin(a) * r, 40, { r: a + PI / 4, c: QC(c, i) }); } },
    f(x, t, c) {
      const n = 21, p = c.T[0]; for (let i = 0; i < n; i++) { const go = c.hit - 150 + (i * 8 % n) / n * (end(c) - c.hit + 190), u = (t - go) / 150; if (u <= 0 || u >= 1.9) continue; const a = -PI * 0.96 + i / (n - 1) * PI * 0.92, x0 = 128 + cos(a) * 92, y0 = 92 + sin(a) * 78, b = Math.atan2(p.y - y0, p.x - x0), e = easeIn(Math.min(1, u)), px = lerp(x0, p.x + (hash(i) - 0.5) * 16, e), py = lerp(y0, p.y + (hash(i * 3) - 0.5) * 14, e), al = 1 - seg(u, 1.1, 1.9); ribbon(x, [[px - cos(b) * 46, py - sin(b) * 46], [px - cos(b) * 20, py - sin(b) * 20], [px, py]], 10, c.col, al * 0.9); P(x, Q(c, i), px, py, 38, { a: al, r: b + PI / 4, c: QC(c, i) }); }
      for (let k = 0; k < c.pops * 3; k++) slashAt(x, p.x, p.y, 90, hash(k * 3) * PI, t - c.hit - k * 66 + 30, c.col, { fat: 0.8 }); impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // つかんで なげる: 左右から 手が つかむ → ぐるりと 持ち上げて → 地面へ ドシーン（pops 回）
  grab: {
    u(x, t, c) { bg(x, t, c); const p = c.C; for (let k = 0; k < c.pops; k++) { const s = t - c.hit - k * 200; if (s > 0 && s < 460) { const a = 1 - s / 460; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + k; line(x, `M${p.x} ${p.y + 22}L${p.x + cos(b) * 26} ${p.y + 22 + sin(b) * 6}L${p.x + cos(b + 0.14) * 58} ${p.y + 22 + sin(b + 0.14) * 14}`, '#3a1a14', 2.4 * a, a); } } } },
    f(x, t, c) {
      const p = c.C, S = c.lg ? 46 : 38; const g = easeIn(seg(t, 60, 250)), a = seg(t, 40, 110) * (1 - seg(t, c.hit - 70, c.hit));
      for (const s of [-1, 1]) P(x, c.row.p || 'hand', p.x + s * lerp(100, 20, g), p.y + 4, S, { a, c: c.row.pc, r: s * 1.35, sx: s });
      for (let k = 0; k < c.pops; k++) { const h = c.hit + k * 200, w = seg(t, h - (k ? 170 : 260), h), al = 1 - seg(t, h + 40, h + 200); if (w <= 0 || al <= 0) continue; const N = 44, pts = []; for (let i = 0; i <= N; i++) { const v = i / N * w, b = lerp(PI * 0.9, -PI * 1.6, easeInOut(v)) * (k % 2 ? -1 : 1), r = 52 * sin(v * PI) + 6; pts.push([p.x + cos(b) * r * (k % 2 ? -1 : 1), p.y - 10 - Math.abs(sin(v * PI)) * 40 + sin(b) * r * 0.36]); } ribbon(x, pts, 24, c.col, al, { prof: (v) => 0.15 + v * 0.85 }); const q = pts[N]; if (w < 1) P(x, c.row.p || 'hand', q[0], q[1], S * 0.9, { c: c.row.pc, r: w * 8, a: al }); }
      impact(x, t, c, imp(c, { dust: c.row.dust || '#e8d0a8' })); after(x, t, c);
    },
  },
  // 大きな 物が 回りながら 敵を なぎはらう。wind … 風の うず
  spin: {
    u(x, t, c) { bg(x, t, c); if (c.row.wind) for (let i = 0; i < 9; i++) { const u = ((t / 420) + i / 9) % 1, r = 20 + u * 100, a = sin(u * PI) * fin(t, c) * seg(t, 60, 200); const pts = []; for (let k = 0; k < 9; k++) { const b = t / 130 + i * 2 + k * 0.32; pts.push([c.C.x + cos(b) * r, 118 - u * 90 + sin(b) * r * 0.26]); } ribbon(x, pts, 8, c.col, a * 0.75); } },
    f(x, t, c) {
      const S = c.row.s || 74, n = c.row.turns || 2, u = seg(t, 40, end(c) + 240), w = lerp(PI * 0.9, PI * 0.9 + n * TAU, easeInOut(u)), a = Math.min(1, t / 140) * (1 - seg(t, end(c) + 140, end(c) + 340)), rx = c.all ? 96 : 60, P0 = (b) => [c.C.x + cos(b) * rx, c.C.y + 4 + sin(b) * 18 - (c.row.up || 0)];
      if (a > 0) { const pts = []; for (let i = 9; i >= 0; i--) pts.push(P0(w - i * 0.16)); ribbon(x, pts, S * 0.5, c.col, a * 0.9, { prof: (v) => v }); const [px, py] = P0(w); glow(x, px, py, S * 0.6, c.col[1], a * 0.8); for (let g = 2; g >= 1; g--) { const [gx, gy] = P0(w - g * 0.24); P(x, c.row.p, gx, gy, S * 0.94, { a: a * 0.3, r: c.row.fix ? -0.3 : t / 60 - g * 0.6, c: c.row.pc }); } P(x, c.row.p, px, py, S * (1 + sin(w) * 0.12), { a, r: c.row.fix ? sin(w) * 0.3 : t / 60, c: c.row.pc, sx: c.row.fix && cos(w + PI / 2) < 0 ? -1 : 1 }); }
      if (c.row.fire) c.T.forEach((p, i) => { const s = t - c.hit - i * 36, q = seg(s, 0, 60) * (1 - seg(s, 240, 460)); fire(x, p.x, p.y + 24, 46, 48 * q, t, q, { seed: i * 3 }); });
      if (c.row.q) for (let i = 0; i < 14; i++) { const v = ((t + hash(i) * 500) / 500) % 1, b = t / 160 + i; P(x, Q(c, i), c.C.x + cos(b) * (24 + v * 90), c.C.y + 20 - v * 60 + sin(b) * 14, 12, { a: sin(v * PI) * a, r: b * 2, c: QC(c, i) }); }
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 大きな きばが 上下から ガブッ
  bite: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) { const s = t - (c.hit - 60), a = fin(t, c) * (1 - seg(s, 60, 260) * 0.4); hero(x, t, c, c.row.p, { x: c.C.x, y: 48 + easeIn(seg(t, c.hit - 200, c.hit)) * 14, s: (c.row.s || 92) * (1 + seg(t, c.hit - 200, c.hit) * 0.25), c: c.row.pc }); void a; } },
    f(x, t, c) {
      const jaw = spr(`k2jaw|${c.col[1]}`, 90, 44, (g) => { const F = (px, w, h) => shape(g, `M${px - w} -14Q${px - w * 0.6} ${h * 0.3 - 10} ${px} ${h - 12}Q${px + w * 0.6} ${h * 0.3 - 10} ${px + w} -14Z`, '#ffffff', { lo: c.col[1], hi: '#ffffff', lw: 1, line: mixHex(c.col[0], '#101030', 0.5), e: 1.8 }); shape(g, 'M-42 -12Q-38 -20 0 -21Q38 -20 42 -12L40 -8Q0 -14 -40 -8Z', c.col[0], { lw: 0.8, hi: c.col[1] }); for (const [px, w, h] of [[-33, 7, 22], [-20, 6, 17], [-9, 5, 14], [0, 4.4, 12], [9, 5, 14], [20, 6, 17], [33, 7, 22]]) F(px, w, h); }, 4);
      c.T.forEach((p, i) => { for (let k = 0; k < c.pops; k++) { const h = c.hit + k * 200 + i * 40, u = easeIn(seg(t, h - 210, h)), a = seg(t, h - 260, h - 160) * (1 - seg(t, h + 90, h + 260)), d = lerp(70, 8, u), z = c.sz * (c.lg ? 1.25 : 1) * (c.all ? 0.8 : 1); if (a <= 0) continue; put(x, jaw, p.x, p.y - d + 2, { s: z, a }); put(x, jaw, p.x, p.y + d, { s: z, a, sy: -1 }); } });
      impact(x, t, c, imp(c)); after(x, t, c);
      if (c.row.suck) { const u = seg(t, end(c) + 80, c.len - 160); for (let k = 0; k < 9; k++) { const v = clamp01(u * 1.6 - k * 0.07); if (v > 0 && v < 1) { const px = lerp(c.C.x, c.F.x, easeInOut(v)), py = lerp(c.C.y, c.F.y, v) - sin(v * PI) * (16 + k * 3); glow(x, px, py, 9, c.col[1], 0.8); P(x, 'orb', px, py, 11, { c: c.col[1] }); } } }
    },
  },
  // 左から 熱、右から 冷たい 風が ぶつかる（cols: 2つの 色の 組・q: 2つの 小物）
  clash: {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = c.row.cols || ['fire', 'cyan']; for (const s of [0, 1]) { const sp = spr(`k2half|${k[s]}`, 128, 100, (g) => { const gr = g.createLinearGradient(s ? 64 : -64, 0, s ? -64 : 64, 0); gr.addColorStop(0, rgba(COL[k[s]][0], 0.85)); gr.addColorStop(1, rgba(COL[k[s]][0], 0)); g.fillStyle = gr; g.fillRect(-64, -50, 128, 100); }, 1); put(x, sp, s ? 192 : 64, 50, { a: f * 0.8 }); P(x, Q(c, s), s ? 214 : 42, 42, 46 * back(seg(t, 40 + s * 60, 240 + s * 60)), { a: f, r: s ? t / 700 : -t / 900, c: QC(c, s) }); } },
    f(x, t, c) {
      const p = c.C, k = c.row.cols || ['fire', 'cyan']; for (const s of [0, 1]) { const h = c.hit + s * (c.pops > 1 ? 200 : 0), u = easeIn(seg(t, h - 220, h)), a = 1 - seg(t, h + 160, h + 330), x0 = s ? W + 20 : -20; if (u <= 0 || a <= 0) continue; for (let j = 0; j < 3; j++) { const wv = (v) => [lerp(x0, p.x, v), p.y + (j - 1) * 13 * (1 - v) + sin(v * 7 + t / 90 + j * 2) * 9 * (1 - v)]; ribbon(x, [0, 0.2, 0.4, 0.6, 0.8, 1].map((q) => wv(q * u)), 20 - j * 3, COL[k[s]], a * 0.92, { prof: (v) => 0.45 + v * 0.55 }); } for (let i = 0; i < 6; i++) { const v = ((t / 240) + i / 6) % 1; if (v < u) P(x, s ? 'snow' : 'petal', lerp(x0, p.x, v), p.y + sin(v * 9 + i) * 14, 12, { a, r: t / 90 + i, c: s ? undefined : '#ffb03a' }); } }
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 居合: 刀に 光 → 一しゅんで かけぬける 光の 線 → おくれて みんな 斬れる
  iai: {
    u(x, t, c) { bg(x, t, c); const d = seg(t, 80, c.hit - 180) * (1 - seg(t, c.hit - 60, c.hit)); fill(x, `R-10 -10 ${W + 20} ${H + 20} 0`, '#060414', d * 0.45); if (c.row.hbolt) for (let k = 0; k < 3; k++) { const s = t - 120 - k * 90; if (s > 0 && s < 200) boltAt(x, 40 + k * 84, -8, 52 + k * 80, 96, 2.6, c.col, 1 - s / 200, k * 5 + 2); } },
    f(x, t, c) {
      const F = [Math.max(28, c.F.x - 8), c.F.y - 12], dash = c.hit - 90, a0 = seg(t, 40, 150) * (1 - seg(t, dash, dash + 60)), y = c.C.y + 2;
      if (a0 > 0) { P(x, c.row.blade || 'katana', F[0] + 14, F[1], 62, { a: a0, r: 0.4, c: c.row.bcol }); const g = seg(t, 160, dash); tw(x, F[0] + 14 - 14 + g * 34, F[1] + 12 - g * 22, 20 * sin(g * PI) + 3, c.col[2], a0, t / 120); if (c.row.gem) { P(x, 'tama', F[0] - 3, F[1] + 13, 15, { c: c.row.gem, a: a0 }); glow(x, F[0] - 3, F[1] + 13, 24, c.row.gem, a0); } ring(x, F[0] + 14, F[1], 44 - g * 30, c.col[1], a0 * 0.8); }
      const u = easeOut(seg(t, dash, dash + 90)), a = 1 - seg(t, c.hit + 90, c.hit + 320); if (u > 0 && a > 0) { const L = [[F[0] - 40, F[1] + 4], [lerp(F[0], 128, u), lerp(F[1], y, Math.min(1, u * 1.4))], [lerp(F[0], W + 40, u), lerp(F[1], y - 10, u)]]; ribbon(x, L, 30 * a, c.col, a, { prof: (v) => sin(v * PI) ** 0.5 }); ribbon(x, L.map(([p, q]) => [p, q + 1]), 6, ['#ffffff', '#ffffff', '#ffffff'], a, { over: true }); if (u < 1) { const e = L[2]; glow(x, Math.min(W, e[0]), e[1], 40, c.col[1], 1); } }
      if (c.me && u > 0 && u < 1) meAt(x, c, lerp(F[0], W + 20, u), lerp(F[1], y - 10, u), 40, { a: 0.85, r: 0.35 });
      for (let k = 0; k < c.pops; k++) c.T.forEach((p, i) => { slashAt(x, p.x, p.y, 104 * (c.all ? 0.85 : 1.2), [-0.5, 0.6, -0.1][(i + k) % 3], t - c.hit - k * 200 - i * 40 + 30, k % 2 && c.row.col2 ? COL[c.row.col2] : c.col, { fat: 1.2 }); if (c.row.hbolt) { const s = t - c.hit - k * 200 - i * 40; if (s > 0 && s < 240) boltAt(x, p.x + 14, -8, p.x, p.y + 14, 3, c.col, 1 - s / 240, i * 4 + Math.floor(s / 70)); } });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 虹の すべり台を 足が かけおりる
  rainbow: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), u = easeOut(seg(t, 60, c.hit - 140)), p = c.C, B = (v, o) => { const q = 1 - v; return [q * q * -14 + 2 * q * v * (p.x - 40) + v * v * p.x, q * q * 60 + 2 * q * v * -50 + v * v * p.y + o]; };
      if (u > 0) RB.forEach((col, i) => { const n = 18; let d = ''; for (let k = 0; k <= n; k++) { const [a, b] = B(k / n * u, (i - 3) * 4.6 * (1 - k / n * u * 0.6)); d += `${k ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`; } line(x, d, col, 5, f * 0.95); }); for (let i = 0; i < 16; i++) { const v = (t / 700 + hash(i)) % 1; if (v < u) { const [a, b] = B(v, (hash(i * 3) - 0.5) * 34); tw(x, a, b, 5, '#ffffff', sin(v * PI) * f, t / 200 + i); } }
    },
    f(x, t, c) {
      const p = c.C, B = (v) => { const q = 1 - v; return [q * q * -14 + 2 * q * v * (p.x - 40) + v * v * p.x, q * q * 60 + 2 * q * v * -50 + v * v * p.y]; }, u = easeIn(seg(t, c.hit - 260, c.hit)), a = seg(t, c.hit - 260, c.hit - 200) * (1 - seg(t, end(c) + 90, end(c) + 230)); if (a > 0) { const [px, py] = B(u), [qx, qy] = B(Math.max(0, u - 0.1)), r = Math.atan2(py - qy, px - qx); if (u < 1) ribbon(x, [B(Math.max(0, u - 0.3)), B(Math.max(0, u - 0.15)), [px, py]], 34, ['#ff8ad0', '#fff2a0', '#ffffff'], a * 0.8); P(x, c.row.p || 'foot', px - 10, py - 6, 64, { a, r: u < 1 ? r * 0.6 : 0.5, c: c.row.pc }); }
      impact(x, t, c, imp(c)); const s = t - end(c); if (s > 0 && s < 520) RB.forEach((col, i) => ring(x, p.x, p.y, 10 + s / 6 + i * 4.4, col, (1 - s / 520) * 0.9)); after(x, t, c);
    },
  },
  // 空から 1つの 大きな 足: ドシーン！ 地面が われる
  stomp: {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 100, c.hit); x.save(); x.globalAlpha = 0.5 * u * (1 - seg(t, c.hit + 200, c.hit + 400)); x.fillStyle = '#0a0418'; x.beginPath(); x.ellipse(c.C.x, 124, 30 + u * 60, 5 + u * 9, 0, 0, TAU); x.fill(); x.restore(); const s = t - c.hit; if (s > 0) { const a = 1 - seg(s, 380, 700); for (let i = 0; i < 13; i++) { const b = i / 13 * TAU + 0.2, g = easeOut(clamp01(s / 140)); line(x, `M${c.C.x + cos(b) * 20} ${124 + sin(b) * 5}L${c.C.x + cos(b + 0.1) * 60 * g} ${124 + sin(b + 0.1) * 13 * g}L${c.C.x + cos(b - 0.06) * 124 * g} ${124 + sin(b - 0.06) * 26 * g}`, '#2a1420', 3 * a, a); } } },
    f(x, t, c) {
      const u = easeIn(seg(t, c.hit - 200, c.hit)), up = easeOut(seg(t, 40, c.hit - 200)), s = t - c.hit, a = seg(t, 40, 160) * (1 - seg(s, 240, 420)), S = 128; impact(x, t, c, imp(c, { dust: '#e8d8b0' }));
      if (a > 0) { const py = s < 0 ? lerp(20 - up * 34, 70, u) : 70 - (s > 200 ? (s - 200) / 3 : 0), sq = s < 0 ? 1 : 1 - Math.exp(-s / 60) * 0.18 * cos(s / 30); if (u > 0 && s < 0) for (const q of [-40, -14, 14, 40]) ribbon(x, [[c.C.x + q, py - 100], [c.C.x + q, py - 40], [c.C.x + q, py]], 13, c.col, u * 0.8); P(x, c.row.p || 'ashi', c.C.x, py, S, { a: a * 0.96, c: c.row.pc, sy: sq, sx: 2 - sq }); }
      if (s > 0 && s < 620) { ring(x, c.C.x, 124, 20 + s / 3.2, c.col[1], 1 - s / 620, { sy: 0.24 }); ring(x, c.C.x, 124, 10 + s / 4.4, '#ffffff', 1 - s / 620, { sy: 0.24 }); for (let i = 0; i < 16; i++) { const v = s / 620, b = (i / 16 - 0.5) * 230; P(x, i % 3 ? 'rock' : Q(c, i), c.C.x + b * (0.5 + v * 0.6), 122 - sin(v * PI) * (26 + hash(i) * 46), 10 + hash(i) * 7, { a: 1 - v ** 3, r: v * 8 + i, c: i % 3 ? undefined : QC(c, i) }); } }
      after(x, t, c);
    },
  },
  // 風の むち: 大きく しなって ピシッ
  whip: {
    u(x, t, c) { bg(x, t, c); if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, y: 36 }); },
    f(x, t, c) {
      const F = [c.F.x, c.F.y - 10], p = c.T[0], w = seg(t, 60, c.hit), a = seg(t, 40, 140) * (1 - seg(t, end(c) + 140, end(c) + 330)), an = lerp(-2.7, -0.2, easeIn(w));
      for (let k = 0; k < 2; k++) { const N = 16, pts = [], g = easeIn(seg(t, c.hit - 190, c.hit)); for (let i = 0; i <= N; i++) { const v = i / N, L = 120, cx = F[0] + cos(an + v * 1.5 * (1 - g)) * L * v, cy = F[1] + sin(an + v * 1.5 * (1 - g)) * L * v * 0.9 - sin(v * PI) * 34, sx = lerp(F[0], p.x + 14, v), sy = lerp(F[1], p.y, v) + sin(v * PI * 2 + t / 70 + k) * 13 * (1 - v) - sin(v * PI) * 30; pts.push([lerp(cx, sx, g), lerp(cy, sy, g) + k * 5]); } ribbon(x, pts, k ? 10 : 18, c.col, a, { prof: (v) => 1.05 - v * 0.75, over: !k }); if (!k) for (let i = 2; i < N; i += 2) tw(x, pts[i][0], pts[i][1], 4, c.col[2], a * 0.9, t / 80 + i); }
      P(x, 'whipH', F[0], F[1], 40, { a, r: an + 0.7 }); slashAt(x, p.x, p.y, 110, -0.9, t - c.hit + 30, c.col, { fat: 1.1 });
      for (let i = 0; i < 4; i++) { const s = t - c.hit - i * 40, v = s / 460; if (v > 0 && v < 1) { const pts = []; for (let k = 0; k < 8; k++) { const b = t / 90 + i * 1.6 + k * 0.3; pts.push([p.x + cos(b) * (16 + v * 34), p.y + 24 - v * 80 + sin(b) * 9]); } ribbon(x, pts, 7, c.col, 1 - v); } } impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 指先に 玉を ためて ズドン（玉が まっすぐ とぶ。尾を ひく）
  gan: {
    u(x, t, c) { bg(x, t, c); const s = t - c.hit; if (s > 0 && s < 420) rays(x, c.C.x, c.C.y, 130, c.col[1], (1 - s / 420) * 0.8, { n: 24, seed: 5 }); },
    f(x, t, c) {
      const F = [c.F.x + 14, c.F.y - 22], p = c.T[0], S = c.row.s || 40, go = c.hit - 130, ch = seg(t, 30, go - 40), u = seg(t, go, c.hit), s = t - c.hit;
      if (u <= 0) { const sh = ch > 0.8 ? sin(t / 9) * 0.8 : 0; for (let k = 0; k < 14; k++) { const v = ((t + k * 47) / 330) % 1, b = k * 2.4; tw(x, F[0] + cos(b) * (1 - v) * 52, F[1] + sin(b) * (1 - v) * 40, 5, c.col[k % 2 ? 1 : 2], v * Math.min(1, ch * 3)); } for (let k = 0; k < 3; k++) ring(x, F[0], F[1], 10 + ch * 18, c.col[1], ch * 0.8, { sy: 0.34, r: t / 160 + k * TAU / 3 }); glow(x, F[0], F[1], 20 + ch * 26, c.col[0], ch); if (c.row.finger !== 0) P(x, 'fist', c.F.x - 4, c.F.y - 8, 26, { r: -0.7, c: '#ffd8b0' }); P(x, c.row.p || 'orb', F[0] + sh, F[1] - sh, S * (0.25 + 0.75 * easeOut(ch)), { c: c.row.pc, r: t / 80 }); }
      else if (u < 1) { const e = easeIn(u), px = lerp(F[0], p.x, e), py = lerp(F[1], p.y, e); ribbon(x, [F, [lerp(F[0], px, 0.5), lerp(F[1], py, 0.5)], [px, py]], S * 0.86, c.col, 0.95, { prof: (v) => 0.15 + v * 0.85 }); glow(x, px, py, S, c.col[1], 1); P(x, c.row.p || 'orb', px, py, S * 1.05, { c: c.row.pc, r: t / 40 }); for (let k = 1; k < 4; k++) ring(x, lerp(F[0], px, k / 4), lerp(F[1], py, k / 4), 9 + k * 3, c.col[1], 0.7, { sy: 1 }); }
      else { const a = 1 - seg(s, 60, 330); if (a > 0) { glow(x, p.x, p.y, S * 1.5, c.col[0], a); P(x, c.row.p || 'orb', p.x, p.y, S * (1.1 + easeOut(clamp01(s / 240)) * 0.9), { a: a * 0.8, c: c.row.pc, r: t / 30 }); } if (c.row.fire) { const q = 1 - seg(s, 260, 520); fire(x, p.x, p.y + 26, 62, 60 * q, t, q); } }
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
  // 大きな つめが 5本の すじで ひきさく（pops 回・左右 かわるがわる）
  claw: {
    u(x, t, c) { bg(x, t, c); const e = easeOut(seg(t, 40, 260)), a = fin(t, c) * (1 - seg(t, c.hit - 120, c.hit)); if (a > 0) { glow(x, c.hx, 46, 60, c.col[0], a * 0.8); P(x, Q(c, 0), c.hx, 46 + (1 - e) * 40, 84 * e, { a: a * 0.9, c: QC(c, 0) }); } },
    f(x, t, c) {
      for (let k = 0; k < c.pops; k++) c.T.forEach((p, i) => {
        const h = c.hit + k * 200 + i * 34, s = t - h, sd = k % 2 ? -1 : 1, u = seg(t, h - 160, h + 50), a = sin(clamp01(u) * PI) ** 0.5, S = 58 * (c.all ? 0.8 : 1), K = c.row.cols ? COL[c.row.cols[k % c.row.cols.length]] : c.col;
        if (u > 0 && u < 1) { const e = easeIn(u), px = p.x + sd * lerp(78, -40, e), py = p.y + lerp(-66, 34, e); ribbon(x, [[px + sd * 60, py - 52], [px + sd * 26, py - 22], [px, py]], S * 0.7, K, a * 0.7); P(x, Q(c, k), px, py, S, { a, sx: sd, r: sd * (-0.9 + e * 0.9), c: QC(c, k) }); }
        if (s > -30 && s < 340) for (let q = 0; q < 5; q++) { const g = easeOut(clamp01((s + 30 - q * 8) / 90)), al = 1 - seg(s, 130, 340), ox = (q - 2) * 9.4; if (g <= 0 || al <= 0) continue; const A = [p.x + sd * 30 + ox, p.y - 34 + Math.abs(q - 2) * 3], B = [p.x - sd * 26 + ox, p.y + 34 - Math.abs(q - 2) * 4], M = [(A[0] + B[0]) / 2 + sd * 7, (A[1] + B[1]) / 2 + 4]; const m2 = [lerp(A[0], M[0], g), lerp(A[1], M[1], g)], e2 = [lerp(A[0], B[0], g), lerp(A[1], B[1], g)]; ribbon(x, [A, m2, e2], 8, [mixHex(K[0], '#1a0420', 0.3), null, null], al, { prof: (v) => sin(v * PI) ** 0.6, over: true }); ribbon(x, [A, m2, e2], 5, K, al, { prof: (v) => sin(v * PI) ** 0.6, over: true }); }
      });
      impact(x, t, c, imp(c)); after(x, t, c);
    },
  },
};

// 大きな ボスが いる 時は、まん中の 人の 絵を 左へ よせる
const shy = (fn, dx) => (x, t, c) => { bg(x, t, c); const big = c.hx < 100; if (big) { x.save(); x.translate(dx, 0); } fn(x, t, c); if (big) x.restore(); };

// ───────────── 味方に ─────────────
export const PARTY2 = {
  // 大きな 手が そっと すくい上げる
  lift: {
    u(x, t, c) { bg(x, t, c); const p = c.A[0], f = fin(t, c), e = easeInOut(seg(t, 200, c.hit + 80)); curtain(x, p.x, 134, 90, 130, c.col[1], f * seg(t, 60, 300)); rays(x, p.x, 60, 110, c.col[2], f * 0.7 * e, { n: 20, r: t / 1500 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const b = (-0.25 + i * 0.24) * e, L = 60 - i * 6; put(x, spr('k2fe', 60, 18, (g) => shape(g, 'M-28 1Q-16 -8 10 -7Q26 -6 29 0Q22 8 6 7Q-14 7 -28 1Z', '#ffffff', { lo: '#ffe0a0', line: '#c89a5a', lw: 0.7 }), 3), p.x + s * cos(b) * L * 0.62, 66 + sin(b) * L * 0.7, { s: L / 46 * e, r: s > 0 ? b : -b, sx: s, a: f }); } },
    f(x, t, c) {
      const p = c.A[0], f = fin(t, c), e = easeInOut(seg(t, 160, c.hit + 60)), py = lerp(178, 122, e); glow(x, p.x, py - 16, 44, c.col[1], f * 0.8);
      P(x, c.row.p || 'hand', p.x, py + 10, 84, { a: f, c: c.row.pc, r: sin(t / 300) * 0.03 }); if (c.row.q) P(x, c.row.q, p.x, py - 26 + sin(t / 160) * 2, 30 * back(seg(t, c.hit - 80, c.hit + 120)), { a: f, c: c.row.qc }); allies(x, t, c, row(c)); for (let i = 0; i < 16; i++) { const v = ((t + hash(i) * 800) / 800) % 1; P(x, c.row.rise || 'feather', p.x + (hash(i * 3) - 0.5) * 90, 140 - v * 120, 11, { a: sin(v * PI) * f, r: v * 5 + i, c: c.row.rc }); }
    },
  },
  // 使った 人が ぐんぐん 大きく なる
  grow: {
    u: shy((x, t, c) => {
      const f = fin(t, c), G = [0.36, 0.62, 1], st = t < 230 ? 0 : t < 420 ? 1 : 2, T0 = [40, 230, 420][st], z = lerp(st ? G[st - 1] : 0.1, G[st], back(seg(t, T0, T0 + 150))), h = 104 * z, py = 126 - h * 0.46; rays(x, 128, py, 120, c.col[1], f * 0.8, { n: 20, r: t / 1300 }); glow(x, 128, py, h * 0.7, c.col[1], f * 0.8); if (!meAt(x, c, 128, py, h, { a: f })) P(x, c.row.p, 128, py, h * 0.8, { a: f, c: c.row.pc });
      for (let k = 0; k < 3; k++) { const s = t - [40, 230, 420][k]; if (s > 0 && s < 380) ring(x, 128, 124, 14 + s / 3, c.col[1], 1 - s / 380, { sy: 0.24 }); }
    }, -78),
    f(x, t, c) { const f = fin(t, c), u = easeIn(seg(t, 0, 200)); if (u < 1) P(x, c.row.q || 'tama', lerp(c.A[0].x, 128, u), lerp(c.A[0].y - 20, 90, u), 26, { c: c.row.qc, r: t / 80 }); allies(x, t, c, row(c)); if (t > 420) for (let i = 0; i < 10; i++) { const v = ((t - 420) / 520 + hash(i)) % 1; smoke(x, 128 + (i - 4.5) * 17, 128 - v * 8, 6 + v * 7, '#fff0d0', sin(v * PI) * 0.6 * f, i); } },
  },
  // 頭から 水と お湯: 左の 半分は 水、右の 半分は お湯（使った 人の すがたを はさんで）
  douse: {
    u: shy((x, t, c) => {
      const f = fin(t, c), e = back(seg(t, 40, 260)); if (c.hx > 100) for (const s of [0, 1]) { const sp = spr(`k2half|${s ? 'orange' : 'blue'}`, 128, 100, (g) => { const gr = g.createLinearGradient(s ? 64 : -64, 0, s ? -64 : 64, 0); gr.addColorStop(0, rgba(COL[s ? 'orange' : 'blue'][0], 0.85)); gr.addColorStop(1, rgba(COL[s ? 'orange' : 'blue'][0], 0)); g.fillStyle = gr; g.fillRect(-64, -50, 128, 100); }, 1); put(x, sp, s ? 192 : 64, 50, { a: f * 0.75 }); }
      const til = easeInOut(seg(t, 200, 360)); glow(x, 128, 70, 44, '#ffffff', f * 0.6); meAt(x, c, 128, 80, 82 * e, { a: f });
      for (const s of [0, 1]) { const bx = s ? 182 : 74, by = 26 + (1 - e) * -30, sd = s ? -1 : 1, d = seg(t, 300, 440) * (1 - seg(t, c.len - 420, c.len - 260)); if (d > 0) { ribbon(x, curve([bx + sd * 16, by + 4], [bx + sd * 32, by + 4], [128 - sd * 10, by + 24], [128 - sd * 12, 116], 14).slice(0, Math.max(2, Math.ceil(d * 15))), 14, COL[s ? 'orange' : 'blue'], f * d, { prof: () => 1, over: true }); for (let i = 0; i < 7; i++) { const v = ((t / 360) + i / 7) % 1; P(x, 'sweat', 128 - sd * (12 + v * 34), 112 - sin(v * PI) * 22, 8, { a: (1 - v) * d * f }); } } P(x, c.row.q[s], bx, by, 46, { a: f, r: sd * til * 1.15, sx: s ? -1 : 1 }); } for (let i = 0; i < 5; i++) { const v = ((t / 700) + i / 5) % 1; if (t > 380) mist(x, 148 + i * 9, 100 - v * 50, 9 + v * 8, '#ffffff', sin(v * PI) * 0.6 * f, i); }
    }, -74),
    f(x, t, c) { allies(x, t, c, row(c)); },
  },
  // 竜が うずを まいて 立ちのぼる（n ひき。dcs … 色）
  dragons: {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c, 300), n = c.row.n || 2, D = c.row.dcs || [['#f0502a', '#ffe0a0', '#ff9a2a'], ['#ffc82a', '#fff6d0', '#fff2a0']]; if (c.row.p) hero(x, t, c, c.row.p, { c: c.row.pc, y: 58, s: c.row.s || 58 });
      for (let i = 0; i < n; i++) { const d = D[i % D.length], road = [], ph = i / n * TAU; for (let k = 0; k <= 60; k++) { const v = k / 60, b = ph + v * TAU * (n > 4 ? 0.7 : 1.25) * (i % 2 && n < 4 ? -1 : 1); road.push([128 + cos(b) * lerp(n > 4 ? 112 : 88, n > 4 ? 78 : 26, v), lerp(140, n > 4 ? 26 : 12, v) + sin(b) * 14]); } const u = easeOut(seg(t, 20 + i * 26, c.hit + 160)) * (n > 4 ? 1 : 0.7 + seg(t, c.hit, c.len) * 0.08), pts = crawl(road, clamp01(u - 0.55), Math.min(1, u), n > 4 ? 6 : 4, 2, -t / 120, n > 4 ? 14 : 22); dragon(x, pts, c.row.w || (n > 4 ? 7.5 : 12), { key: `k2${d[0]}`, c: d[0], belly: d[1], mane: d[2], horn: '#fff2c0', eye: '#ffffff', glow: d[2] }, { a: f }); }
    },
    f(x, t, c) { allies(x, t, c, row(c)); if (c.row.fire) for (let i = 0; i < 5; i++) fire(x, 26 + i * 51, 150, 56, 30 * seg(t, 100 + i * 20, 320 + i * 20) * fin(t, c), t, fin(t, c) * 0.85, { seed: i }); },
  },
  // 風が ふきぬける: 悪い 空気を 吹きとばす
  breeze: {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); P(x, c.row.p, 34, 44, 66 * back(seg(t, 20, 220)), { a: f, r: c.row.fixp ? 0 : t / 60 }); PARTY2.breeze.go(x, t, c, 0); },
    f(x, t, c) { PARTY2.breeze.go(x, t, c, 1); allies(x, t, c, row(c)); },
    go(x, t, c, fr) {
      const f = fin(t, c); for (let i = fr; i < 14; i += 2) { const s = (t - 90 - hash(i) * 260) / 620; if (s <= 0 || s >= 1.25) continue; const y0 = fr ? 92 + hash(i * 3) * 46 : 24 + hash(i * 3) * 70, pts = []; for (let k = 0; k < 9; k++) { const v = s * 1.25 - k * 0.055; pts.unshift([lerp(20, W + 60, v), y0 + sin(v * 8 + i) * 8 * v]); } ribbon(x, pts, 9 + hash(i) * 6, c.col, 0.8 * f, { prof: (v) => sin(v * PI) }); }
      for (let i = fr; i < 26; i += 2) { const v = (t - 120 - hash(i) * 420) / 560; if (v <= 0 || v >= 1) continue; P(x, Q(c, i), lerp(20, W + 30, v), (fr ? 96 : 30) + hash(i * 7) * (fr ? 44 : 70) + sin(v * 9 + i) * 9, 12, { a: sin(v * PI) * f, r: v * 9 + i, c: QC(c, i) }); }
      if (fr) for (let i = 0; i < 7; i++) { const v = (t - c.hit + 120 - i * 20) / 460; if (v <= 0 || v >= 1) continue; mist(x, 30 + i * 34 + v * 120, 120 - v * 20, 10, '#5a4a7a', (1 - v) * 0.7, i); }
    },
  },
  // 重い マントを ぬぎすてる: 空へ とんで、地面に ズシーン → 体から 光
  cape: {
    u: shy((x, t, c) => { const f = fin(t, c), p = 128, L = c.hx < 100 ? 286 : 190; meAt(x, c, p - 26, 80, 86, { a: f * seg(t, 20, 160) }); glow(x, p - 26, 80, 50, c.col[1], f * seg(t, c.hit, c.hit + 160)); const u = seg(t, 160, c.hit - 40), s = t - c.hit + 40, px = lerp(p - 26, L, easeOut(u)), py = u < 1 ? lerp(84, 106, u) - sin(u * PI) * 74 : 108; if (s > 0 && s < 420) { ring(x, L, 124, 10 + s / 4, '#fff0d0', 1 - s / 420, { sy: 0.26 }); for (let i = 0; i < 9; i++) line(x, `M${L} 124L${L + cos(i * 0.7) * 24} ${124 + sin(i * 0.7) * 6}L${L + cos(i * 0.7 + 0.1) * 48} ${124 + sin(i * 0.7 + 0.1) * 12}`, '#2a1a30', 2, 1 - s / 420); } P(x, 'cape', px, py, 62, { a: f, r: u < 1 ? u * 5.6 : -0.5, sy: s > 0 ? 0.7 : 1 }); if (s > 0) for (let i = 0; i < 8; i++) { const v = s / 520; if (v < 1) smoke(x, L + (i - 3.5) * 13 * (1 + v), 126 - v * 10, 7 + v * 8, '#e8d8c0', (1 - v) * 0.8, i); } }, -66),
    f(x, t, c) { const f = fin(t, c), p = c.A[0], a = seg(t, c.hit, c.hit + 160) * f; fire(x, p.x, p.y + 22, 46, 58 * a, t, a * 0.6, { cols: [c.col[0], c.col[1], c.col[1], c.col[2]] }); allies(x, t, c, row(c)); },
  },
  // ほうき星が 長い しっぽを ひいて 仲間の 上を 通る
  comet: {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), u = seg(t, 40, c.len - 260), B = (v) => [lerp(-50, 316, v), 74 - sin(clamp01(v) * PI) * 46]; const pts = []; for (let i = 0; i <= 14; i++) pts.push(B(u - (14 - i) * 0.05)); [[34, ['#3a7aff', null, null]], [22, ['#5ae0ff', '#c8ffff', null]], [10, ['#ffffff', '#ffffff', '#ffffff']]].forEach(([w, k]) => ribbon(x, pts, w, k, f * 0.9, { prof: (v) => v ** 1.4 })); RB.forEach((col, i) => ribbon(x, pts.map(([a, b]) => [a - 6, b + (i - 3) * 4.6]), 4, [col, null, null], f * 0.7, { prof: (v) => v ** 0.8 * (1 - v * 0.3) })); const [px, py] = B(u); glow(x, px, py, 44, '#aef4ff', f); P(x, 'comet', px, py, 46, { a: f, r: t / 200 }); },
    f(x, t, c) { const f = fin(t, c), u = seg(t, 40, c.len - 260); for (let i = 0; i < 40; i++) { const v0 = hash(i), s = (u - v0 * 0.86) * (c.len - 300) / 520; if (s <= 0 || s >= 1) continue; tw(x, lerp(-50, 316, v0) - 20, lerp(40, 134, s), 4 + hash(i * 3) * 4, RB[i % 7], sin(s * PI) * f, t / 160 + i); } allies(x, t, c, row(c)); },
  },
};
void deliver; void flare; void env; void starD; void scatter; void hero;
