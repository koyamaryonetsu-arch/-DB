// 第139回 M1: 進化した 仲間（data/monsters-evo.js）の 自分だけの 技 30の えんしゅつ（しくみは skfx-k1.js。絵だけ。計算・待ち時間は かえない）
// ・1つの 技に 1つの 動き。主役は 使う 魔物の 体と 持ち物（下の M1_STAR）。小物・背景は skfx-m1-props.js
// ・battle.js は skDef（skfx-k2.js）で さがす。ここは k2・k1 に ない ev_〜 だけ
// ・動きの 中みは { u(x,t,c) 敵の うしろ, f(x,t,c) 手前 }。c … skfx-k1.js の playK1（T 敵・A 味方・F 使った 人・hit・pops・len）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない。光は 背景と いっしょに 1回 立ち上がって 1回 消える だけ
import {
  W, H, TAU, PI, sin, cos, seg, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, put, fill, line, starD,
  glow, rays, flare, ring, ribbon, scatter, P, bg, tw, circle, curtain, mist, allies, impact, over, hero, COL,
} from './skfx-k1-kit.js';
import { fire, shape } from './axfx-o12-kit.js';
import { slashAt } from './skfx-k1-foe.js';
import './skfx-k2-moves.js';
import './skfx-m1-props.js';
import { F } from './mon-fine.js';
import { B, SWAP, bodyUser, hasBody, starOf } from './skfx-m1-body.js'; // 細かい 姿の 絵が あれば それを 主役に

const fin = (t, c, d = 260) => 1 - seg(t, c.len - d, c.len - 20);
const end = (c) => c.hit + (c.pops - 1) * 200;
const imp = (c, o = {}) => ({ r: c.row.r, bits: c.row.bits, bc: c.row.bc, dust: c.row.dust, ...o });
const mark = (x, t, c) => { if (c.row.o) over(x, t, c, c.row.o, { at: end(c) + 60, c: c.row.oc, spin: c.row.ospin, up: 24 }); };
const heal = (x, t, c, o = {}) => allies(x, t, c, { icon: c.row.i, ic: c.row.ic, rise: c.row.rise, ...o });
// 1回ごとの 当たり k の ようす: s … 当たってからの ms（マイナスは 前）
const each = (t, c, fn) => { for (let k = 0; k < c.pops; k++) fn(t - c.hit - k * 200, k, k === c.pops - 1); };
const snowfall = (x, t, n, a, o = {}) => { for (let i = 0; i < n; i++) { const v = (t / (o.ms || 900) + hash(i)) % 1, px = (hash(i * 7.3) * 300 - 20 + v * (o.wind || 0) + 600) % 300 - 20, py = v * 160 - 8; P(x, 'snow', px + sin(t / 200 + i) * 4, py, (o.s || 7) + hash(i * 3) * 6, { a: a * 0.85, r: t / 500 + i }); } };
const featherfall = (x, t, n, a, t0 = 0) => { for (let i = 0; i < n; i++) { const u = (t - t0 - hash(i * 3) * 620) / 900; if (u <= 0 || u >= 1) continue; P(x, 'm1feather', hash(i * 7.7) * 260 + sin(u * 7 + i) * 12, lerp(-12, 132, u), 11 + hash(i) * 8, { a: a * sin(u * PI) ** 0.5, r: sin(u * 6 + i) * 0.9 }); } };
const flames = (x, t, a, y0 = 144, h = 46, seed = 0, cols) => { for (let i = 0; i < 6; i++) fire(x, i * 50 + 3, y0, 60, h * (0.8 + hash(i + seed) * 0.5), t, a, { seed: i * 3 + seed, cols }); };
// 花火
const boom = (x, t, t0, cx, cy, r, cols) => { const u = seg(t, t0, t0 + 560); if (t < t0 - 200 || u >= 1) return; if (t < t0) { const v = seg(t, t0 - 200, t0); ribbon(x, [[cx, lerp(140, cy + 30, v)], [cx, lerp(140, cy + 12, v)], [cx, lerp(140, cy, v)]], 3, cols, 0.9); return; } for (let q = 0; q < 2; q++) for (let i = 0; i < 16; i++) { const b = i / 16 * TAU + q * 0.2, d = r * easeOut(u) * (q ? 0.6 : 1), a = (1 - u) ** 0.8; ribbon(x, [[cx + cos(b) * d * 0.62, cy + sin(b) * d * 0.62 + u * 4], [cx + cos(b) * d * 0.84, cy + sin(b) * d * 0.84 + u * 6], [cx + cos(b) * d, cy + sin(b) * d + u * 9]], 3.4, q ? COL.gold : cols, a); tw(x, cx + cos(b) * d, cy + sin(b) * d + u * 9, 4, cols[1], a); } };

export const M1 = {
  // ───────────── ぷるりんの 家族 ─────────────
  // 大きな 白い 羽が 左右に ゆっくり 広がって みんなを つつむ（まん中に ぷるりん）
  ev_haneyasume: ['wings', 'white', { bg: 'holy', i: 'heart', ic: '#ff9ac8' }, {
    u(x, t, c) {
      bg(x, t, c); const e = back(seg(t, 40, 420)), f = fin(t, c), b = sin(t / 260) * 0.05;
      glow(x, 128, 60, 80, '#ffffff', f * 0.5 * e); rays(x, 128, 58, 110, '#fff6d0', f * 0.4 * e, { r: t / 2600, n: 16 });
      P(x, 'm1wings', 128, 66, 190 * (0.35 + e * 0.65), { a: f, sx: 0.4 + e * 0.6 + b, sy: 0.9 - b }); B(x, c, 'm1puru', 128, 62 - sin(t / 200) * 2, 46 * back(seg(t, 0, 200)), { t, a: f });
    },
    f(x, t, c) { featherfall(x, t, 16, fin(t, c), 200); heal(x, t, c); c.A.forEach((p, i) => { const u = seg(t, c.hit + i * 60, c.hit + 420 + i * 60); if (u > 0 && u < 1) P(x, 'orb', p.x + 12, lerp(p.y + 8, p.y - 22, u), 9, { a: sin(u * PI), c: '#7ab8ff' }); }); },
  }],
  // 羽が じゅうたんに なって、みんなを のせて ふわふわ 上がる
  ev_fuwafuwa: ['float', 'cyan', { bg: 'holy', i: 'feather' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c);
      for (let i = 0; i < 7; i++) { const u = (t / 1500 + i / 7) % 1; P(x, 'm1feather', lerp(-20, 276, u), 24 + hash(i) * 62 + sin(t / 260 + i * 2) * 7, 26 + hash(i * 3) * 12, { a: f * 0.8, r: sin(t / 300 + i) * 0.5 }); }
      const y = 62 - easeOut(seg(t, 100, 700)) * 18 + sin(t / 190) * 4; if (!hasBody(c)) P(x, 'm1wings', 128, y + 2, 92, { a: f, sy: 0.8 + sin(t / 90) * 0.22 }); B(x, c, 'm1puru', 128, y + 2, hasBody(c) ? 76 : 50, { t, a: f, r: sin(t / 240) * 0.12 });
    },
    f(x, t, c) {
      const f = fin(t, c);
      c.A.forEach((p, i) => { const s = t - c.hit + 120 - i * 60, u = easeOut(seg(s, 0, 380)); if (u <= 0) return; const y = p.y + 16 - u * 9 + sin(t / 170 + i) * 3; glow(x, p.x, y, 26, '#aef4ff', f * 0.5 * u); P(x, 'm1feather', p.x, y, 42 * u, { a: f, r: 0.1 + sin(t / 210 + i) * 0.12 }); for (let k = 0; k < 3; k++) { const v = (s / 520 + k / 3) % 1; line(x, `M${p.x - 14 + k * 14} ${y - 4 - v * 26}L${p.x - 14 + k * 14} ${y - 12 - v * 26}`, '#e8ffff', 1.4, sin(v * PI) * f); } });
      allies(x, t, { ...c, lg: false }, { icon: null });
    },
  }],
  // 光の輪から 1てき こぼれて、ゆっくり 落ちて、ぽちゃん。水の 輪
  ev_tenshi_shizuku: ['drop1', 'cyan', { bg: 'holy', h: 560, i: 'heart', ic: '#8af0ff', rise: 'star' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = back(seg(t, 0, 240)); glow(x, 128, 30, 60, '#ffe9a0', f * 0.8 * e); B(x, c, '', 128, 50, 74 * e, { t, a: f }); if (!hasBody(c)) P(x, 'm1halo', 128, 26 + sin(t / 240) * 1.5, 88 * e, { a: f, sy: 0.9 + sin(t / 180) * 0.08 });
      const g = seg(t, 160, 330), d = easeIn(seg(t, 330, c.hit)), p = c.A[0]; if (t < c.hit && g > 0) { const y = lerp(hasBody(c) ? 24 : 38, 92, d); P(x, 'm1shizuku', 128, y, 14 + g * 26, { sy: 1 + d * 0.3 }); glow(x, 128, y, 26, '#aef4ff', 0.7); } void p;
    },
    f(x, t, c) {
      const f = fin(t, c), p = c.A[0], d = seg(t, 330, c.hit); if (d > 0.4 && t < c.hit) { const u = seg(d, 0.4, 1), px = lerp(128, p.x, easeIn(u)), py = lerp(70, p.y - 6, easeIn(u)); P(x, 'm1shizuku', px, py, 34, {}); glow(x, px, py, 26, '#aef4ff', 0.8); }
      for (let k = 0; k < 4; k++) { const u = seg(t, c.hit + k * 110, c.hit + 520 + k * 110); if (u > 0 && u < 1) ring(x, p.x, p.y + 8, 8 + easeOut(u) * 74, k % 2 ? '#ffffff' : '#7ae8ff', (1 - u) * 0.95, { sy: 0.34 }); }
      scatter(t, c.hit, 480, 16, p.x, p.y, { v: 150, up: 110, g: 420, seed: 4 }, (px, py, k, i) => P(x, 'sweat', px, py, 9 + hash(i) * 6, { a: 1 - k ** 2 })); heal(x, t, c); void f;
    },
  }],
  // 頭の 光の輪を なげる → 敵を 1体ずつ 打って 回る → 味方の 所へ もどって かがやく
  ev_hikarinowa: ['halo', 'gold', { bg: 'holy', r: 30, bits: 'star', i: 'heart', ic: '#ffd23a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), g = seg(t, 200, 330); if (!hasBody(c)) P(x, 'm1wings', 128, 40, 100 * back(seg(t, 0, 240)), { a: f * 0.95, sy: 0.9 + sin(t / 150) * 0.1 }); B(x, c, 'm1puru', 128, hasBody(c) ? 52 : 40, (hasBody(c) ? 72 : 44) * back(seg(t, 0, 200)), { t, a: f }); if (g < 1) P(x, 'm1halo', 128, hasBody(c) ? 22 : 16, 34, { a: f * (1 - g) }); },
    f(x, t, c) {
      const pts = [[128, 14], [-10 + 40, 40], ...c.T.map((p) => [p.x, p.y]), [240, 96], ...c.A.slice().reverse().map((p) => [p.x, p.y - 12])], n = pts.length - 1;
      const at = (v) => { const q = clamp01(v) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k) - sin(k * PI) * 9]; };
      const u = seg(t, 240, 900) , v = u < 1 ? u : 1, a = 1 - seg(t, 900, 1060);
      if (t > 230 && a > 0) { const tr = []; for (let i = 9; i >= 0; i--) tr.push(at(v - i * 0.022)); ribbon(x, tr, 17, COL.gold, a * 0.9, { prof: (q) => q }); const [px, py] = at(v); glow(x, px, py, 32, '#ffe06a', a * 0.8); P(x, 'm1halo', px, py, 48, { a, r: sin(t / 60) * 0.5, sy: 0.7 + Math.abs(sin(t / 70)) * 0.7 }); }
      impact(x, t, c, imp(c)); allies(x, t, c, { icon: 'heart', ic: '#ffd23a', at: Math.max(c.hit + 320, 800) });
    },
  }],
  // 雲が 割れて 天使の 光の 階段。ぷるりん天使が おりて くる。羽の 雨
  ev_shukufuku: ['heaven', 'gold', { bg: 'gold', h: 560, len: 1400, i: 'm1halo', rise: 'star' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), o = easeInOut(seg(t, 60, 520));
      for (let i = 0; i < 5; i++) curtain(x, 128 + (i - 2) * 26, 138, 34 + i % 2 * 14, 150, i % 2 ? '#fffbe0' : '#ffe08a', f * o * 0.75);
      const y = lerp(-26, 52, easeOut(seg(t, 160, 700))); glow(x, 128, y, 70, '#fff6d0', f * 0.8 * o); if (!hasBody(c)) P(x, 'm1wings', 128, y + 2, 132, { a: f, sy: 0.86 + sin(t / 130) * 0.16 }); B(x, c, 'm1puru', 128, y + (hasBody(c) ? 4 : 0), hasBody(c) ? 88 : 62, { t, a: f, c: '#7ad0ff' }); if (!hasBody(c)) P(x, 'm1halo', 128, y - 31, 46, { a: f });
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) fill(x, `E${128 + s * (30 + i * 28 + o * 40) + (k - 1.5) * 13} ${10 + (i % 2) * 7 + Math.abs(k - 1.5) * 3} 15 ${11 - Math.abs(k - 1.5) * 2}`, k % 2 ? '#ffffff' : '#fff0d8', f * 0.95 * Math.min(1, t / 160));
    },
    f(x, t, c) { featherfall(x, t, 30, fin(t, c), 260); heal(x, t, c); c.A.forEach((p, i) => { const u = seg(t, c.hit + i * 60, c.hit + 360 + i * 60); if (u > 0) P(x, 'm1wings', p.x, p.y + 2, 46 * back(u), { a: fin(t, c) * 0.85, sy: 0.9 + sin(t / 120 + i) * 0.12 }); }); },
  }],

  // ───────────── うさぎ ─────────────
  // うすの 中へ きねを ぺったん（1回ごとに 持ち上げて 落とす）。敵が もちに くっつく
  ev_mochitsuki: ['pettan', 'orange', { bg: 'm1tsuki', r: 26, bits: 'm1mochi', o: ['downarrow'] }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); P(x, 'm1mangetsu', 206, 30, 46 * back(seg(t, 0, 240)), { a: f }); P(x, 'm1susuki', 30, 84, 60, { a: f, r: sin(t / 300) * 0.06 }); P(x, 'm1susuki', 232, 88, 50, { a: f, sx: -1, r: sin(t / 280) * 0.06 }); },
    f(x, t, c) {
      const f = fin(t, c), p = c.C; let y = -1, sq = 0;
      each(t, c, (s, k) => { const d0 = k ? -170 : -260; if (s >= d0 && s < 60) y = s < 0 ? lerp(-1.25, 0.12, easeIn(seg(s, d0 * 0.55, 0))) : 0.12; if (s >= 0 && s < 170) sq = Math.max(sq, 1 - s / 170); });
      if (y === -1) y = t < c.hit ? lerp(-0.4, -1.25, easeOut(seg(t, 60, 250))) : -0.7;
      B(x, c, 'm1usagi', p.x + 62, p.y - 4, 58 * back(seg(t, 0, 180)), { t, a: f, sx: -1, r: y * 0.12 });
      each(t, c, (s, k) => { if (s > -20) P(x, 'm1mochi', p.x, p.y + 13, 40 + k * 7, { a: f * Math.min(1, (s + 20) / 60), sx: 1 + sq * 0.3, sy: 0.8 - sq * 0.3 }); });
      x.save(); x.translate(p.x + 48, p.y + 6); x.rotate(-y * 1.05 + 0.06); if (y < 0.1 && t > 60) for (let i = 1; i < 4; i++) P(x, 'm1kine', -50, -22, 62, { a: 0.14 * f, r: -0.42 - i * 0.16 }); P(x, 'm1kine', -46, -18, 74 * back(seg(t, 20, 200)), { a: f, r: -0.42 }); x.restore();
      impact(x, t, c, imp(c)); each(t, c, (s, k) => { const a = seg(s, 0, 60) * (1 - seg(s, 260, 420)); if (a > 0) for (let i = 0; i < 5; i++) { const b = PI + (i + 0.5) / 5 * PI; line(x, `M${p.x + cos(b) * 32} ${p.y + sin(b) * 26}L${p.x + cos(b) * (40 + k * 5)} ${p.y + sin(b) * (34 + k * 5)}`, '#ffffff', 2.4, a); } }); mark(x, t, c);
    },
  }],
  // うさぎが 月へ はね上がる → 月を けって まっすぐ 落ちて くる
  ev_tsuki_jump: ['moonjump', 'cyan', { bg: 'm1tsuki', h: 600, r: 36, bits: 'star', dust: '#c8d0f0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), z = 1 + seg(t, 80, 340) * 0.25 - seg(t, 340, 480) * 0.12; glow(x, 176, 32, 62, '#fff0a0', f * 0.7); P(x, 'm1mangetsu', 176, 32, 74 * z, { a: f });
      const u = seg(t, 90, 360); if (t < 400) { const px = lerp(40, 160, easeOut(u)), py = lerp(120, 40, easeOut(u)); for (let i = 3; i >= 0; i--) { const v = Math.max(0, u - i * 0.07); B(x, c, 'm1usagi', lerp(40, 160, easeOut(v)), lerp(120, 40, easeOut(v)), 40, { t, a: i ? 0.2 : 1, r: -0.7 }); } if (u > 0 && u < 1) ribbon(x, [[40, 122], [lerp(40, px, 0.6), lerp(122, py, 0.8)], [px, py]], 10, c.col, 0.7); }
      const k = seg(t, 380, 520); if (k > 0 && k < 1) ring(x, 164, 38, 10 + k * 34, '#ffffff', 1 - k);
    },
    f(x, t, c) {
      const p = c.C, u = easeIn(seg(t, 410, c.hit)), a = 1 - seg(t, c.hit + 60, c.hit + 220); if (t > 410 && a > 0) { const px = lerp(162, p.x, u), py = lerp(34, p.y - 8, u); ribbon(x, [[lerp(px, 162, 0.9), lerp(py, 30, 0.9)], [lerp(px, 162, 0.4), lerp(py, 30, 0.4)], [px, py]], 26, c.col, a * 0.9); glow(x, px, py, 30, '#8af0ff', a * 0.7); B(x, c, 'm1usagi', px, py, 62, { t, a, r: 1.3, sx: px > p.x ? -1 : 1 }); }
      const s = seg(t, c.hit + 200, c.hit + 520); if (s > 0 && s < 1) { const px = p.x - 14 - s * 74, py = p.y - sin(s * PI) * 40; B(x, c, 'm1usagi', px, py, 46, { t, a: 1 - s ** 4, sx: -1, r: 0.4 - s }); }
      impact(x, t, c, imp(c));
    },
  }],
  // きねが 何本にも 見える: 7つの 打ちこみ。打つ たびに ちがう 向きから
  ev_kine_midare: ['kinerush', 'gold', { bg: 'm1tsuki', r: 22, bits: 'star' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), n = 9; for (let i = 0; i < n; i++) { const b = i / n * TAU + t / 260, e = back(seg(t, i * 18, 190 + i * 18)); P(x, 'm1kine', 128 + cos(b) * 74 * e, 54 + sin(b) * 34 * e, 38, { a: f * 0.55, r: b }); } glow(x, 128, 54, 40, '#ffe06a', f * 0.6); B(x, c, 'm1usagi', 128, 54 + sin(t / 60) * 3, 58, { t, a: f, sx: Math.floor(t / 180) % 2 ? 1 : -1 }); },
    f(x, t, c) {
      const N = Math.max(5, c.pops * Math.max(1, Math.round(5 / c.pops)));
      for (let k = 0; k < N; k++) { const p = c.T[k % c.T.length], h = c.hit + k * (Math.max(1, c.pops - 1) * 200 + 160) / N, s = t - h; if (s < -150 || s > 190) continue; const b = -PI / 2 + (hash(k * 5) - 0.5) * 2.6, u = easeIn(seg(s, -150, 0)), a = 1 - seg(s, 60, 190), d = lerp(76, 14, u); for (let i = 2; i >= 0; i--) P(x, 'm1kine', p.x + cos(b) * (d + i * 12), p.y + sin(b) * (d + i * 12), 52, { a: a * (i ? 0.22 : 1), r: b + PI / 2 - 0.42 + (1 - u) * 1.2 }); if (s > 0) { flare(x, p.x, p.y, 20 + s / 14, COL.gold[1], '#ffffff', (1 - s / 190) * 0.9, { n: 9, seed: 2 + k % 3, r: k }); } }
      impact(x, t, c, imp(c));
    },
  }],
  // 満月を きねで 打つ → 月が 大きく なりながら 落ちて ドーン
  ev_mangetsu: ['moonfall', 'gold', { bg: 'm1tsuki', h: 620, r: 46, bits: 'star', dust: '#ffe8a0' }, {
    u(x, t, c) {
      bg(x, t, c); const u = easeIn(seg(t, 330, c.hit)), p = c.C; if (t < c.hit) { const px = lerp(128, p.x, u), py = lerp(26, p.y - 16, u), s = lerp(60, 128, u); glow(x, px, py, s * 0.8, '#ffe06a', 0.8); P(x, 'm1mangetsu', px, py, s, { r: u * 0.5 }); }
      const v = seg(t, 80, 330); if (v < 1 || t < 520) { const a = 1 - seg(t, 380, 520), sw = lerp(-1.7, 0.5, easeIn(v)); B(x, c, 'm1usagi', 74, 40, 56, { t, a: a * Math.min(1, t / 100), r: sw * 0.16 }); x.save(); x.translate(82, 40); x.rotate(sw); P(x, 'm1kine', 14, -24, 54, { a: a * Math.min(1, t / 100) }); x.restore(); const s = t - 330; if (s > 0 && s < 200) flare(x, 112, 26, 30 + s / 5, '#ffe06a', '#ffffff', 1 - s / 200, { n: 12, seed: 3 }); }
    },
    f(x, t, c) {
      const p = c.C, s = t - c.hit; if (s > 0) { const a = (1 - seg(s, 160, 420)); if (a > 0) { x.save(); x.globalAlpha = a; P(x, 'm1mangetsu', p.x, p.y - 16 + easeOut(seg(s, 0, 120)) * 8, 128 * (1 + s / 2600), { a, sy: 1 - (1 - seg(s, 0, 130)) * 0.16, r: 0.5 }); x.restore(); } for (let k = 0; k < 3; k++) { const u = seg(s, k * 90, 480 + k * 90); if (u > 0 && u < 1) ring(x, p.x, p.y + 22, 20 + easeOut(u) * 110, k % 2 ? '#ffffff' : '#ffd23a', 1 - u, { sy: 0.28 }); } }
      impact(x, t, c, imp(c)); scatter(t, c.hit + 40, 560, 18, p.x, p.y + 6, { v: 240, up: 120, g: 360, seed: 9 }, (px, py, k, i, sp) => P(x, i % 3 ? 'star' : 'm1mochi', px, py, 12, { a: 1 - k ** 2, r: sp }));
    },
  }],
  // 月見の えん: 満月・すすき・だんごの 山。だんごが みんなに とどき、うさぎたちが はねる
  ev_utage: ['utage', 'gold', { bg: 'm1tsuki', h: 560, len: 1400, i: 'm1dango' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = back(seg(t, 0, 300)), y = lerp(80, 38, easeOut(seg(t, 0, 420))); glow(x, 128, y, 92, '#ffe9a0', f * 0.7); P(x, 'm1mangetsu', 128, y, 112 * (0.6 + e * 0.4), { a: f });
      for (const [px, s, q] of [[18, 64, 1], [48, 50, 1], [240, 64, -1], [210, 52, -1]]) P(x, 'm1susuki', px, 84, s * e, { a: f, sx: q, r: sin(t / 260 + px) * 0.07 });
      for (let i = 0; i < 4; i++) { const h = Math.abs(sin(t / 150 + i * 0.9)) * 20, px = [62, 98, 160, 196][i]; B(x, c, 'm1usagi', px, 92 - h, 30 * back(seg(t, 80 + i * 50, 280 + i * 50)), { t, a: f, sx: i < 2 ? 1 : -1, r: -0.2 }); } P(x, 'm1dango', 128, 84, 46 * back(seg(t, 120, 340)), { a: f });
    },
    f(x, t, c) {
      c.A.forEach((p, i) => { for (let k = 0; k < 2; k++) { const u = seg(t, c.hit - 260 + i * 55 + k * 90, c.hit + 40 + i * 60 + k * 90); if (u > 0 && u < 1) { const e = easeInOut(u), px = lerp(128, p.x, e), py = lerp(78, p.y - 8, e) - sin(u * PI) * 26; glow(x, px, py, 12, '#ffe06a', 0.6); fill(x, `E${px} ${py} 5.6 5.6`, '#fffdf4'); line(x, `E${px} ${py} 5.6 5.6`, '#6a5a8a', 0.7); } } });
      heal(x, t, c); c.A.forEach((p, i) => { const s = t - c.hit - i * 60 - 160; if (s > 0) for (let k = 0; k < 3; k++) { const v = seg(s - k * 70, 0, 260); if (v > 0 && v < 1) P(x, 'downarrow', p.x + 15, lerp(p.y + 8, p.y - 24, v), 13, { a: sin(v * PI), r: PI, c: '#ffd23a' }); } });
    },
  }],

  // ───────────── キノコ ─────────────
  // げんこつを ぐっと 引く → 風を まいて ズドン
  ev_genkotsu: ['punch1', 'red', { bg: 'm1mori', r: 40, bits: 'leaf', dust: '#e0d0a0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) {
      const p = c.C, pull = easeOut(seg(t, 40, 280)), go = easeIn(seg(t, 290, c.hit)), a = 1 - seg(t, c.hit + 130, c.hit + 330), px = t < 290 ? lerp(52, 26, pull) : lerp(26, p.x - 26, go), S = lerp(64, 96, Math.max(pull * 0.4, go));
      if (t < 290) { for (let i = 0; i < 10; i++) { const b = hash(i) * TAU, v = (t / 240 + hash(i * 3)) % 1; line(x, `M${px + cos(b) * (60 - v * 40)} ${p.y + sin(b) * (46 - v * 30)}L${px + cos(b) * (50 - v * 40)} ${p.y + sin(b) * (38 - v * 30)}`, '#fff0a0', 1.8, v * 0.8); } glow(x, px, p.y, 50 * pull, '#ff8a3a', 0.6); }
      if (go > 0 && a > 0) for (let i = -2; i < 3; i++) ribbon(x, [[Math.max(-10, px - 150), p.y + i * 13], [px - 60, p.y + i * 11], [px + 14, p.y + i * 8]], 8, c.col, a * 0.7 * go);
      fist(x, c, px + (t > c.hit ? 6 : 0) + (t < 290 ? sin(t / 18) * pull * 1.4 : 0), p.y, S, { a: a * Math.min(1, t / 90), sx: 1 + (t > c.hit ? 0 : go * 0.14) });
      impact(x, t, c, imp(c)); const s = seg(t, c.hit, c.hit + 300); if (s > 0 && s < 1) for (let k = 0; k < 2; k++) ring(x, p.x + 14 + s * (40 + k * 26), p.y, 20 + s * 18, '#ffffff', (1 - s) * 0.9, { sy: 1.6 });
    },
  }],
  // 大きな かさが ふるえて 粉が ふき出し、きりが 広がる。きりの 中で 目が 光り、こぶしに 力
  ev_houshi: ['fog', 'green', { bg: 'm1mori', o: ['quest'], oc: '#d8ffb0', len: 1300 }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), q = sin(t / 34) * (1 - seg(t, 380, 520)) * 1.8; B(x, c, 'm1daiou', 128 + q, 48, 92 * back(seg(t, 0, 220)), { t, a: f, sx: 1 + sin(t / 60) * 0.04 });
      for (let i = 0; i < 26; i++) { const u = seg(t, 160 + hash(i) * 260, 760 + hash(i) * 260); if (u <= 0 || u >= 1) continue; const b = PI + (i + 0.5) / 26 * PI, d = easeOut(u) * (60 + hash(i * 3) * 60); fill(x, `E${128 + cos(b) * d * 1.3} ${34 + sin(b) * d * 0.5 + u * u * 60} ${1.4 + hash(i) * 1.6} ${1.4 + hash(i) * 1.6}`, i % 2 ? '#fff6b0' : '#c8ff9a', (1 - u) * f); }
    },
    f(x, t, c) {
      const f = fin(t, c, 320); for (let i = 0; i < 18; i++) { const e = easeOut(seg(t, 200 + hash(i) * 220, 760)), px = lerp(128, hash(i * 7) * 270 - 7, e), py = lerp(44, 64 + hash(i * 3) * 52, e); mist(x, px + sin(t / 400 + i) * 8, py, 16 + e * 17, i % 3 ? '#e4f4c8' : '#c0e0a0', f * e * 0.5, i); }
      mark(x, t, c); const p = c.F, s = t - c.hit; if (s > 0) { const u = easeOut(seg(s, 0, 360)); glow(x, p.x, p.y, 34 * u, '#ff9a3a', f * 0.7); fist(x, c, p.x, p.y - 12 - u * 6, 40 * back(seg(s, 0, 240)), { a: f, r: -PI / 2 }); for (let i = 0; i < 8; i++) { const v = (s / 420 + i / 8) % 1, b = i / 8 * TAU; tw(x, p.x + cos(b) * (34 - v * 30), p.y - 14 + sin(b) * (26 - v * 22), 5, '#ffd86a', sin(v * PI) * f); } }
    },
  }],
  // 特大の げんこつが 空から。大王が 敵の うしろに 立つ
  ev_daiou_genkotsu: ['kingfist', 'red', { bg: 'm1mori', h: 580, r: 46, bits: 'rock', dust: '#d8c8a0', o: ['crack'] }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = easeOut(seg(t, 0, 320)); B(x, c, 'm1daiou', 128, lerp(120, 46, e), 128, { t, a: f }); const s = t - c.hit; if (s > 0) { const p = c.C, a = 1 - seg(s, 260, 560); for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + 0.2; line(x, `M${p.x} ${p.y + 24}L${p.x + cos(b) * 34} ${p.y + 24 + sin(b) * 8}L${p.x + cos(b + 0.16) * 74} ${p.y + 24 + sin(b + 0.16) * 18}`, '#2a1a10', 2.8, a); } }
    },
    f(x, t, c) {
      const p = c.C, up = back(seg(t, 160, 380)), u = easeIn(seg(t, 440, c.hit)), a = 1 - seg(t, c.hit + 190, c.hit + 420), y = lerp(-8, p.y - 14, u), S = 60 + up * 56; if (t > 160 && a > 0) { if (u > 0 && t < c.hit) for (const q of [-28, 0, 28]) ribbon(x, [[p.x + q, y - 90], [p.x + q, y - 40], [p.x + q * 0.9, y]], 12, c.col, 0.7); fist(x, c, p.x + (t > 380 && t < 440 ? sin(t / 12) * 1.5 : 0), y, S, { a: a * seg(t, 160, 220), r: PI / 2, sy: 1 }); }
      impact(x, t, c, imp(c)); const s = seg(t, c.hit, c.hit + 420); if (s > 0 && s < 1) for (let k = 0; k < 2; k++) ring(x, p.x, p.y + 22, 24 + easeOut(s) * (80 + k * 40), k ? '#ffffff' : '#ffb03a', 1 - s, { sy: 0.28 }); mark(x, t, c);
    },
  }],
  // キノコの 兵隊が 列に なって ピッピッピ。1れつめ・2れつめ・3れつめが 敵の 上を ふんで いく
  ev_kinoko_koushin: ['march', 'orange', { bg: 'm1mori', r: 20, dust: '#d8c8a0', o: ['spiral'], oc: '#c8ff9a', ospin: 1 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); B(x, c, 'm1daiou', 128, 50 + Math.abs(sin(t / 100)) * -4, 74 * back(seg(t, 0, 220)), { t, a: f }); for (let k = 0; k < 9; k++) { const px = (t / 5.4 + k * 34) % 306 - 24; P(x, 'm1kinohei', px, 88 - Math.abs(sin(t / 70 + k)) * 6, 24, { a: f * 0.9, c: ['#e8504a', '#d83a3a'][k % 2], r: sin(t / 70 + k) * 0.1 }); } },
    f(x, t, c) {
      const f = fin(t, c); each(t, c, (s, k) => { const u = seg(s, -300, 330); if (u <= 0 || u >= 1) return; for (let i = 0; i < 7; i++) { const px = lerp(-190, 256, u) + i * 32, py = 100 + k * 3 - (k % 2) * 6; const ph = t / 62 + i * 0.8; P(x, 'm1kinohei', px, py - Math.abs(sin(ph)) * 12, 38, { a: f * Math.min(1, u * 8, (1 - u) * 8), c: ['#e8504a', '#d83a3a'][(i + k) % 2], r: sin(ph) * 0.14 }); if (Math.abs(sin(ph)) < 0.3) mist(x, px, py + 16, 8, '#e0d0a8', 0.6, i); } });
      impact(x, t, c, imp(c)); each(t, c, (s, k) => { const a = seg(s, -40, 20) * (1 - seg(s, 160, 260)); if (a > 0) P(x, 'note', 128 + (k - 1) * 30, 60, 18, { a, c: '#ffe06a' }); }); mark(x, t, c);
    },
  }],
  // 森の 木が みんな 光って 力が げんこつに あつまる → 地面を 打つ → 光の 木が はえる
  ev_mori_ichigeki: ['forest', 'green', { bg: 'm1mori', h: 640, len: 1400, r: 34, bits: 'leaf', dust: '#d8e8b0' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), g = seg(t, 60, 460); for (let i = 0; i < 9; i++) { const px = 12 + i * 29, e = back(seg(t, i * 24, 200 + i * 24)), py = 76 - (i % 2) * 8; glow(x, px, py - 4, 24, '#a8ff8a', f * (0.35 + 0.35 * g)); P(x, 'm1ki', px, py, 42 * e, { a: f }); }
      B(x, c, 'm1daiou', 128, lerp(66, 52, easeOut(g)), 88 * back(seg(t, 0, 240)), { t, a: f }); const s = t - c.hit; if (s > 0) { const a = 1 - seg(s, 380, 700); for (let i = 0; i < 13; i++) { const px = 8 + i * 20, u = back(seg(s, Math.abs(i - 6) * 26, 160 + Math.abs(i - 6) * 26)); if (u > 0.02) { glow(x, px, 100, 20, '#8aff7a', a * 0.5); P(x, 'm1ki', px, 122 - u * 24, 34 + 18 * u, { a }); } } }
    },
    f(x, t, c) {
      const g = seg(t, 120, 520), u = easeIn(seg(t, 520, c.hit)), a = 1 - seg(t, c.hit + 200, c.hit + 420), y = lerp(18, c.C.y + 2, u); if (t < 540) for (let i = 0; i < 26; i++) { const v = (g * 1.8 - hash(i) * 0.8); if (v <= 0 || v >= 1) continue; const b = hash(i * 5) * TAU, d = (1 - v) * 130; P(x, i % 3 ? 'leaf' : 'orb', 128 + cos(b) * d * 1.2, 18 + Math.abs(sin(b)) * d * 0.9, 10, { a: sin(v * PI), r: t / 100 + i, c: i % 3 ? undefined : '#c8ff9a' }); }
      if (t > 100 && a > 0) { glow(x, 128, y, 64, '#a8ff7a', a * 0.8 * g); fist(x, c, 128, y, 60 + g * 76, { a: a * seg(t, 100, 180), r: PI / 2 }); } impact(x, t, c, imp(c)); const s = seg(t, c.hit, c.hit + 520); if (s > 0 && s < 1) for (let k = 0; k < 3; k++) ring(x, 128, c.C.y + 26, 20 + easeOut(clamp01(s * 1.2 - k * 0.12)) * 150, k % 2 ? '#fffbe0' : '#7aff8a', (1 - s) * 0.95, { sy: 0.24 });
      scatter(t, c.hit, 620, 26, 128, c.C.y + 10, { v: 260, up: 150, g: 340, seed: 5 }, (px, py, k, i, sp) => P(x, 'leaf', px, py, 12 + hash(i) * 6, { a: 1 - k ** 2, r: sp * 2 }));
    },
  }],

  // ───────────── がいこつ剣士 ─────────────
  // 刀に 手を そえて 静か → 一しゅんの 線 → おくれて 斬れる
  ev_iai: ['iai1', 'white', { bg: 'night', h: 480, r: 34, bits: 'shard' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); P(x, 'crescent', 200, 28, 46, { a: f * 0.9 }); B(x, c, 'm1dokuro', 128, hasBody(c) ? 54 : 46, 64 * back(seg(t, 0, 200)), { t, a: f * (t < 330 ? 1 : 0.85) }); },
    f(x, t, c) {
      const p = c.C, d = seg(t, 330, 410), a = 1 - seg(t, 560, 760); if (t < 350) { const u = seg(t, 60, 300); P(x, 'm1katana', 40, p.y + 8, 78, { a: Math.min(1, t / 90) * (1 - seg(t, 320, 350)), r: 0.5 - u * 0.12 }); const g = sin(seg(t, 190, 330) * PI); tw(x, 40 + 22, p.y - 4, 26 * g, '#ffffff', g, t / 300); }
      if (d > 0 && a > 0) { const x1 = lerp(-20, 276, easeOut(d)); ribbon(x, [[-30, p.y + 14], [lerp(-30, x1, 0.5), p.y + 2], [x1, p.y - 12]], 11, COL.white, a); line(x, `M-10 ${p.y + 12}L${x1} ${p.y - 12}`, '#ffffff', 1.6, a); P(x, 'm1katana', Math.min(218, x1), p.y - 6, 72, { a: a * (1 - seg(t, 620, 760)), r: -0.1 }); }
      c.T.forEach((q) => slashAt(x, q.x, q.y, 130, -0.12, t - c.hit, COL.white, { fat: 1.5 })); impact(x, t, c, imp(c));
    },
  }],
  // ゆらりと 骨が ずれて、いくつもの 残ぞう。刀が ぐるりと 円を かく
  ev_hone_kamae: ['kamae', 'blue', { bg: 'night', len: 1200, i: 'shield', ic: '#7ac8ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); for (const k of [3, 2, 1, 0]) for (const s of k ? [-1, 1] : [0]) B(x, c, 'm1dokuro', 128 + s * k * (17 + sin(t / 260 + k) * 7), (hasBody(c) ? 54 : 48) + sin(t / 200 + k) * 2, 66 - k * 3, { t, a: f * (k ? 0.24 : 1) * back(seg(t, 0, 200)), r: s * k * 0.05 }); const w = lerp(-2.6, 0.5, easeInOut(seg(t, 120, 620))); for (let i = 9; i >= 0; i--) { const b = w - i * 0.13; P(x, 'm1katana', 128 + cos(b) * 62, 54 + sin(b) * 40, 58, { a: f * (i ? 0.07 : 1) * seg(t, 100, 200), r: b + PI / 4 + 0.5 }); } },
    f(x, t, c) { const f = fin(t, c), p = c.F; heal(x, t, c); const s = t - c.hit; if (s > -100) for (let k = 0; k < 3; k++) { const b0 = t / 260 + k / 3 * TAU, pts = []; for (let i = 0; i < 12; i++) { const b = b0 + i * 0.13; pts.push([p.x + cos(b) * 34, p.y - 6 + sin(b) * 13]); } ribbon(x, pts, 5, c.col, f * 0.9); } },
  }],
  // 全ての 音が 消える: 色が しずみ、花びら 1まい。まっすぐ 1本の 線だけ
  ev_muon: ['silent', 'white', { bg: 'dark', h: 620, len: 1340, r: 40, bits: 'petal' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), q = seg(t, 80, 300) * (1 - seg(t, c.hit - 10, c.hit + 60)); fill(x, 'R-10 -10 276 164 0', '#04030c', q * 0.55); circle(x, 128, 112, 118 * easeOut(seg(t, 60, 420)), '#8ab0ff', f * 0.35, t / 2600, 'seal', 0.24); B(x, c, 'm1kensei', 128, hasBody(c) ? 58 : 46, hasBody(c) ? 78 : 68, { t, a: f * seg(t, 60, 260) });
    },
    f(x, t, c) {
      const p = c.C, f = fin(t, c), u = seg(t, 60, c.hit), py = lerp(6, p.y, u), px = p.x + sin(u * 9) * 22 * (1 - u), s = t - c.hit; if (s < 0) P(x, 'petal', px, py, 15, { r: u * 7, a: 1 }); else for (const k of [-1, 1]) P(x, 'petal', p.x + k * (5 + s / 18), p.y + (k > 0 ? 1 : -1) * 4 + s / 14, 13, { sy: 0.5, r: k * 0.6 + s / 260, a: f });
      const w = seg(s, -12, 40), a = 1 - seg(s, 260, 520); if (w > 0 && a > 0) { const L = 140 * easeOut(w); for (const [ww, k, al] of [[9, '#7ab0ff', 0.35], [3.4, '#d8ecff', 0.9], [1.2, '#ffffff', 1]]) line(x, `M${p.x - L * 0.72} ${p.y + L * 0.66}L${p.x + L * 0.72} ${p.y - L * 0.66}`, k, ww * (0.4 + a * 0.6), al * a); }
      if (s > 130) { const c2 = { ...c, hit: c.hit + 130 }; impact(x, t, c2, imp(c, { r: 34 })); }
      if (s > -240 && s < 200) P(x, 'm1katana', 214, 46, 54, { a: seg(s, -240, -120) * (1 - seg(s, 80, 200)), r: s > 0 ? -1.2 : 0.3 });
    },
  }],
  // 青白い 舟が 川を すべって くる。通った あとに 刀の すじ
  ev_sanzu: ['boat', 'cyan', { bg: 'm1sanzu', h: 560, len: 1400, r: 28, bits: 'petal', bc: '#ff5a70' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); for (let i = 0; i < 7; i++) { const px = (i * 41 + t / 16) % 280 - 12; P(x, 'hitodama', px, 34 + (i % 3) * 14 + sin(t / 200 + i) * 5, 18, { a: f * 0.75, c: '#7ad8ff' }); } for (const [px, s2] of [[14, 30], [36, 24], [222, 24], [244, 30]]) P(x, 'm1higan', px, 88, s2, { a: f, r: sin(t / 300 + px) * 0.08 }); },
    f(x, t, c) {
      const f = fin(t, c), u = easeInOut(seg(t, 100, 900)), px = lerp(-50, 306, u), y = 84 + sin(t / 150) * 2.4; ribbon(x, [[px - 150, y + 22], [px - 70, y + 21], [px - 6, y + 19]], 12, COL.cyan, f * 0.8); for (let i = 0; i < 6; i++) { const q = px - 14 - i * 20; ring(x, q, y + 22, 10 + i * 4, '#c8f8ff', f * (1 - i / 6) * 0.6, { sy: 0.25 }); }
      glow(x, px, y, 46, '#7ad8ff', f * 0.5); if (!hasBody(c)) P(x, 'm1fune', px, y + 6, 88, { a: f, r: sin(t / 150) * 0.04 }); B(x, c, 'm1kensei', px + 1, y - (hasBody(c) ? 14 : 15), hasBody(c) ? 88 : 32, { t, a: f, r: hasBody(c) ? sin(t / 150) * 0.04 : 0 }); if (!hasBody(c)) P(x, 'm1katana', px + 22, y - 12, 44, { a: f, r: lerp(-0.6, 1, seg(t, 300, 700)) });
      c.T.forEach((p, i) => { const h = c.hit + (c.all ? i * 36 : 0); slashAt(x, p.x, p.y, 132, -0.32, t - h, COL.cyan, { fat: 1.5 }); slashAt(x, p.x, p.y, 96, 0.5, t - h - 110, COL.white, { fat: 0.9 }); }); impact(x, t, c, imp(c));
    },
  }],
  // 目が 開く → 五つの 太刀すじ（星の 形）→ さいごに 星が 光って 斬れる
  ev_kensei: ['fivecuts', 'purple', { bg: 'space', h: 440, len: 1400, r: 24, bits: 'shard', bc: '#c8a0ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), e = back(seg(t, 0, 200)); glow(x, 128, 36, 60, '#8a5aff', f * 0.7); B(x, c, 'm1kensei', 128, hasBody(c) ? 62 : 48, 84 * e, { t, a: f }); const g = sin(seg(t, 120, 420) * PI); for (const s of [-1, 1]) tw(x, 128 + s * (hasBody(c) ? 6 : 10.4), hasBody(c) ? 40 : 42, 14 * g, '#8af4ff', g, t / 500); for (let i = 0; i < 5; i++) { const b = -PI / 2 + i / 5 * TAU; P(x, 'm1katana', 128 + cos(b) * 88, 60 + sin(b) * 50, 40, { a: f * 0.8 * back(seg(t, 60 + i * 40, 240 + i * 40)), r: b + PI * 0.75 }); } },
    f(x, t, c) {
      const p = c.C, R = 48, V = (i) => { const b = -PI / 2 + i * 2 / 5 * TAU; return [p.x + cos(b) * R, p.y + sin(b) * R * 0.92]; }, a = 1 - seg(t, end(c) + 220, end(c) + 430), N = 5, gap = Math.max(1, c.pops - 1) * 200 / (N - 1);
      for (let k = 0; k < N; k++) { const h = c.hit + k * (c.pops > 1 ? gap : 60), u = easeOut(seg(t, h - 60, h + 40)); if (u <= 0) continue; const [x0, y0] = V(k), [x1, y1] = V(k + 1), ex = lerp(x0, x1, u * 1.12), ey = lerp(y0, y1, u * 1.12); ribbon(x, [[x0 - (x1 - x0) * 0.12, y0 - (y1 - y0) * 0.12], [lerp(x0, ex, 0.5), lerp(y0, ey, 0.5)], [ex, ey]], 9, k % 2 ? COL.cyan : COL.purple, a); line(x, `M${x0} ${y0}L${ex} ${ey}`, '#ffffff', 1.4, a); if (u < 1) P(x, 'm1katana', ex, ey, 46, { r: Math.atan2(y1 - y0, x1 - x0) + PI / 4 }); }
      impact(x, t, c, imp(c)); const s = t - end(c) - 100, v = seg(s, 0, 320); if (v > 0 && v < 1) { fill(x, starD(p.x, p.y, R * (1 + v * 0.4), 5, 0.4), '#e8d8ff', (1 - v) * 0.7); ring(x, p.x, p.y, R * (0.8 + v * 1.2), '#ffffff', 1 - v); }
    },
  }],

  // ───────────── ほむら ─────────────
  // 燃える 大太鼓を 2本の ばちが ドン・ドン・ドドン。音の 輪が みんなに
  ev_hi_taiko: ['drum', 'fire', { bg: 'yako', h: 520, len: 1240, i: 'bang', ic: '#ff6a2a', rise: 'note', rc: '#ffb03a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), H0 = [150, 330, 520, 640]; let hit = 0; for (const h of H0) if (t >= h && t < h + 150) hit = Math.max(hit, 1 - (t - h) / 150);
      flames(x, t, f * 0.85, 104, 40, 2); glow(x, 128, 48, 70, '#ff8a2a', f * (0.55 + hit * 0.25)); P(x, 'm1taiko', 128, 48, 92 * back(seg(t, 0, 200)) * (1 + hit * 0.05), { a: f }); B(x, c, '', 214, 68 - hit * 6, 66 * back(seg(t, 40, 240)), { a: f, f: hit > 0.35 ? F.hit : F.wind, sx: -1 });
      for (const h of H0) { const u = seg(t, h, h + 520); if (u > 0 && u < 1) ring(x, 128, 48, 38 + easeOut(u) * 120, '#ffc06a', (1 - u) * 0.9); }
      [-1, 1].forEach((s, i) => { let d = 1; H0.forEach((h, k) => { if (k % 2 === i || k === 3) d = Math.min(d, Math.abs(t - h) < 130 ? Math.abs(t - h) / 130 : 1); }); P(x, 'm1bachi', 128 + s * (30 + d * 26), 40 - d * 26, 46, { a: f, sx: s, r: s * (d * 0.5 - 0.3) }); });
    },
    f(x, t, c) { heal(x, t, c); },
  }],
  // 大きな 火の輪が 立つ → ほむらの 若者（炎の玉）が くぐりぬけて 敵へ
  ev_hinowa: ['firering', 'fire', { bg: 'fire', h: 540, r: 32, bits: 'star', bc: '#ffb03a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = back(seg(t, 20, 260)), R = Math.max(0.1, 42 * e); for (let i = 0; i < 22; i++) { const b = i / 22 * TAU + t / 900, px = 74 + cos(b) * R * 0.72, py = 54 + sin(b) * R; x.save(); x.translate(px, py); x.rotate(b + PI / 2); fire(x, 0, 4, 15, 19 + sin(t / 60 + i) * 3, t, f, { seed: i, n: 2 }); x.restore(); } x.save(); x.translate(74, 54); x.scale(0.72, 1); ring(x, 0, 0, R, '#fff2a0', f * 0.95); line(x, `E0 0 ${R} ${R}`, '#8a2a10', 3, f * 0.8); x.restore();
    },
    f(x, t, c) {
      const u = seg(t, 230, c.hit), a = 1 - seg(t, c.hit + 40, c.hit + 200), n = c.T.length; if (t > 120 && a > 0) for (let i = 0; i < Math.min(3, n); i++) { const p = c.T[i], P0 = (v) => v < 0.5 ? [lerp(14, 74, v * 2), lerp(118, 54, easeOut(v * 2))] : [lerp(74, p.x, easeIn((v - 0.5) * 2)), lerp(54, p.y, easeIn((v - 0.5) * 2))]; const tr = []; for (let k = 7; k >= 0; k--) tr.push(P0(Math.max(0, u - k * 0.04))); ribbon(x, tr, 24, COL.fire, a, { prof: (q) => 0.1 + q * 0.9 }); const [px, py] = P0(u); glow(x, px, py, 26, '#ff8a2a', a * 0.8); x.save(); x.translate(px, py); x.rotate(Math.atan2(tr[7][1] - tr[5][1], tr[7][0] - tr[5][0]) - PI / 2 || 0); fire(x, 0, 12, 26, 40, t, a, { seed: i }); x.restore(); if (hasBody(c) && !i) B(x, c, 'hitodama', px, py - 4, 40, { a, f: 8 }); else { fill(x, `E${px} ${py} 8 8`, '#fff2b0', a); fill(x, `E${px - 2.6} ${py} 1.2 2`, '#7a1a0a', a); fill(x, `E${px + 2.6} ${py} 1.2 2`, '#7a1a0a', a); } }
      c.T.forEach((p, i) => { const s = t - c.hit - i * 30, q = seg(s, 0, 80) * (1 - seg(s, 240, 480)); fire(x, p.x, p.y + 24, 52, 58 * q, t, q, { seed: i }); }); impact(x, t, c, imp(c));
    },
  }],
  // 大うちわを かかげて「しゅつじん！」。旗の 列が 炎の 道を 走る
  ev_shutsujin: ['sortie', 'red', { bg: 'fire', h: 540, len: 1320, i: 'bang', ic: '#ffd23a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), up = back(seg(t, 80, 360)); for (let i = 0; i < 9; i++) { const px = i * 31 + 4, e = back(seg(t, 60 + i * 26, 260 + i * 26)); P(x, 'flag', px, 78 - Math.abs(sin(t / 110 + i)) * 5, 34 * e, { a: f, c: i % 2 ? '#e8303a' : '#ffb01a', r: sin(t / 130 + i) * 0.12 }); } glow(x, 128, 40, 66, '#ffb03a', f * 0.7); rays(x, 128, 40, 100, '#ffe06a', f * 0.45 * up, { r: t / 1900, n: 18 });
      B(x, c, '', 128, 58, 86 * Math.max(0.3, up), { t, a: f }); P(x, 'm1uchiwa', hasBody(c) ? 188 : 128, lerp(74, 42, up), 88 * Math.max(0.3, up), { a: f, r: sin(t / 120) * 0.16 * (1 - seg(t, 360, 520)) - (t > 480 ? easeOut(seg(t, 480, 580)) * 0.5 : 0) });
    },
    f(x, t, c) {
      const f = fin(t, c), u = seg(t, 420, 1040); if (u > 0) { const px = lerp(-40, 330, u); for (let i = 0; i < 8; i++) fire(x, px - i * 24, 142, 34, (34 - i * 3) * f, t, f * (1 - i / 9), { seed: i }); }
      heal(x, t, c); c.A.forEach((p, i) => { const s = seg(t, c.hit + 80 + i * 60, c.hit + 420 + i * 60); if (s > 0 && s < 1) for (let k = 0; k < 3; k++) line(x, `M${p.x - 24 + s * 26} ${p.y - 8 + k * 9}L${p.x - 8 + s * 34} ${p.y - 8 + k * 9}`, '#fff0a0', 2, sin(s * PI)); });
    },
  }],
  // うちわを 横に 一ふり → 炎の 波が 生き物の ように 走る
  ev_taika: ['firewave', 'fire', { bg: 'fire', h: 580, len: 1340, r: 34, bits: 'star', bc: '#ff8a2a', o: ['crack', 'downarrow'] }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), sw = lerp(-1.2, 1.1, easeInOut(seg(t, 160, 440))); glow(x, 128, 44, 60, '#ff9a2a', f * 0.6); B(x, c, '', 58, 62, 84 * back(seg(t, 0, 200)), { t, a: f }); x.save(); x.translate(hasBody(c) ? 150 : 128, 84); x.rotate(sw); if (t > 180 && t < 480) for (let i = 1; i < 5; i++) { x.save(); x.rotate(-i * 0.13); P(x, 'm1uchiwa', 0, -44, 84, { a: f * 0.1 }); x.restore(); } P(x, 'm1uchiwa', 0, -44, 88 * back(seg(t, 0, 180)), { a: f }); x.restore(); },
    f(x, t, c) {
      const f = fin(t, c), u = seg(t, 300, 860); if (u > 0) { const head = lerp(-30, 300, u); for (let L = 0; L < 2; L++) for (let i = 0; i < 12; i++) { const px = head - i * 22 + L * 9; if (px < -40 || px > 290) continue; const h = (L ? 38 : 60) * (1 - i / 13) * (0.8 + sin(t / 90 + i) * 0.2); fire(x, px, 116 + L * 14, 38, h, t, f * (1 - i / 14), { seed: i + L * 7 }); } const hx = head, hy = 82 + sin(t / 80) * 5; if (hx < 285) { glow(x, hx, hy, 34, '#ffb03a', f * 0.7); fire(x, hx - 6, hy + 30, 46, 58, t, f, { seed: 9 }); } }
      c.T.forEach((p, i) => { const s = t - c.hit - i * 36, q = seg(s, -20, 80) * (1 - seg(s, 260, 540)); fire(x, p.x, p.y + 26, 58, 66 * q, t, q, { seed: i + 3 }); }); impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
  // みこしが わっしょい・花火が 3つ・炎の 波。みんなの 上にも 火が ともる
  ev_homura_matsuri: ['festival', 'orange', { bg: 'yako', h: 600, len: 1400, r: 34, bits: 'star', bc: '#ffd23a' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c); boom(x, t, 200, 48, 32, 40, COL.pink); boom(x, t, 360, 212, 28, 44, COL.cyan); boom(x, t, 620, 128, 24, 52, COL.gold); flames(x, t, f * 0.9 * seg(t, 60, 300), 106, 34, 6);
      const y = 68 - Math.abs(sin(t / 105)) * 11; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const px = 128 + s * (34 + i * 17); fire(x, px, 100, 14, 24, t, f, { seed: i * 3 + s }); fill(x, `E${px} 93 5 5.4`, '#fff2b0', f); fill(x, `E${px - 1.8} 92.6 0.9 1.5`, '#7a1a0a', f); fill(x, `E${px + 1.8} 92.6 0.9 1.5`, '#7a1a0a', f); } glow(x, 128, y, 60, '#ffb03a', f * 0.5); B(x, c, '', 212, 74 - Math.abs(sin(t / 105 + 1)) * 8, 68 * back(seg(t, 60, 260)), { t, a: f }); P(x, 'm1mikoshi', 128, y, 104 * back(seg(t, 0, 220)), { a: f, r: sin(t / 105) * 0.07 });
    },
    f(x, t, c) {
      const f = fin(t, c); c.T.forEach((p, i) => { const s = t - c.hit - i * 36, q = seg(s, -60, 60) * (1 - seg(s, 320, 620)); fire(x, p.x, p.y + 26, 60, 76 * q, t, q, { seed: i }); }); impact(x, t, c, imp(c));
      allies(x, t, c, { icon: 'bang', ic: '#ff8a2a', at: c.hit + 160 }); c.A.forEach((p, i) => { const q = seg(t, c.hit + 160 + i * 70, c.hit + 360 + i * 70) * f; if (q > 0) for (const s of [-1, 1]) fire(x, p.x + s * 17, p.y + 16, 12, 24 * q, t, q, { seed: i + s }); });
    },
  }],

  // ───────────── 雪 ─────────────
  // ゆきむすめが くるりと まい、粉雪の 帯が 敵を めぐる
  ev_konayuki: ['snowdance', 'cyan', { bg: 'snow', len: 1280, o: ['snow', 'downarrow'] }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), w = cos(seg(t, 80, 900) * TAU * 1.5); circle(x, 128, 98, 74 * easeOut(seg(t, 0, 400)), '#8ae4ff', f * 0.5, t / 700, 'magic', 0.28); glow(x, 128, 50, 54, '#c8f4ff', f * 0.6); B(x, c, 'm1mai', 128, 60 - Math.abs(sin(t / 210)) * 5, 86 * back(seg(t, 0, 220)), { t, a: f, sx: Math.sign(w || 1) * Math.max(0.25, Math.abs(w)), r: sin(t / 240) * 0.08 }); snowfall(x, t, 26, f, { wind: 40 }); },
    f(x, t, c) {
      const f = fin(t, c); for (let q = 0; q < 2; q++) { const pts = []; for (let i = 0; i < 26; i++) { const u = t / 520 - i * 0.05 + q * 2.6, k = clamp01(seg(t, 120, 480)); pts.unshift([128 + cos(u) * (30 + 92 * k), 84 + sin(u * 2 + q) * 16 - i * 0.3]); } ribbon(x, pts, 9, COL.cyan, f * 0.8, { prof: (v) => v }); pts.forEach(([px, py], i) => { if (i % 4 === 0) P(x, 'snow', px, py + sin(t / 90 + i) * 4, 9, { a: f * i / 26, r: t / 200 + i }); }); } snowfall(x, t + 300, 16, f, { wind: 60, s: 9, ms: 760 });
      if (c.dmg) impact(x, t, c, imp(c)); else c.T.forEach((p, i) => { const s = t - c.hit - i * 50; if (s > 0) { ring(x, p.x, p.y + 14, 30 - easeOut(seg(s, 0, 260)) * 10, '#aef4ff', f * 0.9, { sy: 0.36 }); mist(x, p.x, p.y + 12, 20, '#dff6ff', f * 0.5, i); } }); mark(x, t, c);
    },
  }],
  // 髪から すっと ぬいた つらら → 1本が まっすぐ → 敵が 氷の 花に とじこめられる
  ev_tsurara: ['icepin', 'blue', { bg: 'snow', h: 520, r: 34, bits: 'shard', bc: '#bff0ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); B(x, c, 'm1hime', 58, 54, 88 * back(seg(t, 0, 200)), { t, a: f }); const g = sin(seg(t, 120, 340) * PI); tw(x, 78, 28, 26 * g, '#ffffff', g, t / 400); snowfall(x, t, 14, f * 0.8, { wind: 30 }); },
    f(x, t, c) {
      const p = c.C, u = easeIn(seg(t, 350, c.hit)), a = 1 - seg(t, c.hit, c.hit + 60); if (t > 180 && a > 0) { const lift = seg(t, 180, 330), sx = 78 + lift * 10, sy = 30 - lift * 4, px = lerp(sx, p.x, u), py = lerp(sy, p.y, u), b = Math.atan2(p.y - sy, p.x - sx); if (u > 0) ribbon(x, [[lerp(px, sx, 0.9), lerp(py, sy, 0.9)], [lerp(px, sx, 0.4), lerp(py, sy, 0.4)], [px, py]], 15, COL.cyan, 0.9); glow(x, px, py, 22, '#8ae8ff', 0.8); P(x, 'm1kanzashi', px, py, 46, { a, r: lerp(0, b - PI / 2, seg(t, 300, 360)) }); }
      const s = t - c.hit, k = 1 - seg(s, 460, 700); if (s > 0 && k > 0) for (let i = 0; i < 9; i++) { const b = -PI / 2 + (i - 4) * 0.36, L = back(seg(s, i * 12, 130 + i * 12)) * (54 - Math.abs(i - 4) * 6); x.save(); x.translate(p.x, p.y + 20); x.rotate(b + PI / 2); if (L > 1) shape(x, `M-6 2L-3.6 ${-L * 0.72}L0 ${-L}L3.6 ${-L * 0.72}L6 2Z`, '#9ae8ff', { hi: '#ffffff', lo: '#3a8ae0', lw: 0.7, line: '#1a4a9a' }); x.restore(); } if (k < 1 && k > 0) { x.save(); x.globalAlpha = 1; x.restore(); } impact(x, t, c, imp(c));
    },
  }],
  // 雪の姫が 横から ふうっと。白い 息が 広がって こおりつく
  ev_shiroi_toiki: ['breath', 'white', { bg: 'snow', h: 560, len: 1360, r: 24, bits: 'snow', o: ['snow', 'downarrow'] }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), q = seg(t, 120, 340) * (1 - seg(t, 340, 460)); B(x, c, 'm1hime', 46, 58, 112 * back(seg(t, 0, 240)), { t, a: f, sy: 1 + q * 0.04, r: q * -0.05 + seg(t, 340, 460) * 0.07 }); },
    f(x, t, c) {
      const f = fin(t, c), n = 34; for (let i = 0; i < n; i++) { const t0 = 320 + (i / n) * 420, u = (t - t0) / 560; if (u <= 0 || u >= 1) continue; const e = easeOut(u), px = lerp(58, 266, e), py = 72 + (hash(i * 3) - 0.5) * (14 + e * 88) + e * 12; mist(x, px, py, 11 + e * 23, i % 3 ? '#ffffff' : '#c8ecff', sin(u * PI) ** 0.7 * f * 0.62, i); if (i % 2) P(x, 'snow', px + 8, py - 4, 8 + hash(i) * 7, { a: sin(u * PI) * f, r: u * 6 + i }); }
      for (let i = 0; i < 5; i++) { const u = seg(t, 330 + i * 60, 760 + i * 60); if (u > 0 && u < 1) ribbon(x, [[58, 72], [lerp(58, 200, u), 62 + i * 8], [lerp(58, 280, u), 44 + i * 19]], 5, COL.white, sin(u * PI) * 0.7); }
      impact(x, t, c, imp(c)); c.T.forEach((p, i) => { const s = seg(t, c.hit + i * 40, c.hit + 200 + i * 40) * f; if (s > 0) for (let k = 0; k < 5; k++) { const h = (13 - Math.abs(k - 2) * 3) * s, px = p.x + (k - 2) * 9; fill(x, `M${px - 4} ${p.y + 24}L${px} ${p.y + 24 - h * 1.4}L${px + 4} ${p.y + 24}Z`, k % 2 ? '#dff8ff' : '#9adcff', s); line(x, `M${px - 4} ${p.y + 24}L${px} ${p.y + 24 - h * 1.4}L${px + 4} ${p.y + 24}`, '#3a7ac0', 0.6, s); } }); mark(x, t, c);
    },
  }],
  // 雪が つみ上がって お宮が 建つ → とびらが 開いて ふぶき。味方の 前に 氷の かべ
  ev_fubuki_miya: ['palace', 'cyan', { bg: 'snow', h: 600, len: 1400, r: 30, bits: 'snow' }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = easeOut(seg(t, 40, 420)); glow(x, 128, 48, 84, '#aee8ff', f * 0.6 * e); x.save(); x.beginPath(); x.rect(0, 102 - 110 * e, W, 110 * e + 4); x.clip(); P(x, 'm1miya', 128, 50, 116, { a: f }); x.restore(); for (let i = 0; i < 12; i++) mist(x, 60 + i * 12.4, 100 - 104 * e * (i % 2 ? 1 : 0) + 4, 13, '#ffffff', f * (1 - e) * 0.8, i); B(x, c, '', 128, 68, 62 * easeOut(seg(t, 260, 480)), { t, a: f * seg(t, 260, 440) }); if (t > 430) { const g = seg(t, 430, 540); glow(x, 128, 80, 26, '#e8ffff', f * g * (hasBody(c) ? 0.4 : 0.9)); }
      snowfall(x, t, 24, f, { wind: 120, ms: 640 });
    },
    f(x, t, c) {
      const f = fin(t, c); for (let i = 0; i < 24; i++) { const u = (t - 460 - (i / 24) * 340) / 460; if (u <= 0 || u >= 1) continue; const b = hash(i * 3) * PI, d = easeOut(u) * 150, px = 128 + cos(b) * d, py = 80 + sin(b) * d * 0.5; ribbon(x, [[128 + cos(b) * d * 0.55, 80 + sin(b) * d * 0.27], [128 + cos(b) * d * 0.8, 80 + sin(b) * d * 0.4], [px, py]], 5, COL.cyan, sin(u * PI) * 0.8); P(x, 'snow', px, py, 12, { a: sin(u * PI), r: u * 9 }); }
      impact(x, t, c, imp(c)); c.A.forEach((p, i) => { const s = back(seg(t, c.hit + 120 + i * 60, c.hit + 360 + i * 60)); if (s <= 0.02) return; for (let k = -2; k < 3; k++) { const h = (30 - Math.abs(k) * 6) * s, px = p.x + k * 10; x.save(); x.globalAlpha = f * 0.92; shape(x, `M${px - 6} ${p.y + 20}L${px - 5} ${p.y + 20 - h * 0.8}L${px} ${p.y + 20 - h}L${px + 5} ${p.y + 20 - h * 0.8}L${px + 6} ${p.y + 20}Z`, '#a8ecff', { hi: '#ffffff', lo: '#4a9ae8', lw: 0.7, line: '#1a4a9a' }); x.restore(); } P(x, 'shield', p.x, p.y - 14, 19 * s, { a: f, c: '#7ad0ff' }); });
    },
  }],
  // 画面の 外から 銀色が 広がり、全てが 白い 森に。大きな 雪の 結晶が 開いて、カチン
  ev_ginsekai: ['silver', 'white', { bg: 'm1gin', h: 640, len: 1400, ba: 0.92, r: 32, bits: 'shard', bc: '#dff6ff', o: ['downarrow'] }, {
    u(x, t, c) {
      bg(x, t, c); const f = fin(t, c), e = easeOut(seg(t, 80, 560)); circle(x, 128, 112, 124 * e, '#6aa8e8', f * 0.6, t / 3000, 'tech', 0.24); for (const [q, a] of [[1, 1], [0.62, 0.8]]) P(x, 'snow', 128, 52, 118 * q * back(seg(t, 60, 420)), { a: f * a, r: (q === 1 ? 1 : -1) * t / 2200, c: '#8ac8f8' }); B(x, c, 'm1hime', 128, 56, 76 * back(seg(t, 0, 240)), { t, a: f }); snowfall(x, t, 30, f, { ms: 1500 });
    },
    f(x, t, c) {
      const f = fin(t, c), s = t - c.hit; for (let i = 0; i < 40; i++) { const a = sin(((t / 700 + hash(i)) % 1) * PI) * f; tw(x, hash(i * 7) * W, hash(i * 3) * H, 3 + hash(i) * 4, i % 2 ? '#ffffff' : '#b8dcff', a * 0.8); }
      if (s > -120) c.T.forEach((p, i) => { const g = back(seg(s, -110 + i * 24, 60 + i * 24)), k = 1 - seg(s, 420, 640); if (g <= 0.02 || k <= 0) return; x.save(); x.globalAlpha = 0.78 * k; const w = 27 * g, h = 58 * g; shape(x, `M${p.x - w} ${p.y + 26}L${p.x - w * 0.86} ${p.y + 26 - h * 0.72}L${p.x - w * 0.2} ${p.y + 26 - h}L${p.x + w * 0.7} ${p.y + 26 - h * 0.84}L${p.x + w} ${p.y + 26}Z`, '#bfe8ff', { hi: '#ffffff', lo: '#5a9ae0', lw: 1, line: '#2a5aa8' }); line(x, `M${p.x - w * 0.6} ${p.y + 20}L${p.x - w * 0.3} ${p.y + 26 - h * 0.8}M${p.x + w * 0.2} ${p.y + 22}L${p.x + w * 0.46} ${p.y + 26 - h * 0.7}`, '#ffffff', 1.4, 0.9); x.restore(); });
      impact(x, t, c, imp(c)); mark(x, t, c);
    },
  }],
};

// 絵の 係・ほかの 人への 一覧: 技 → [しゅぞくID, 主役の 体の 部分・持ち物]（docs/plan-r139-new-monsters.md の M1 の 節と 同じ）
export const M1_STAR = {
  ev_haneyasume: ['hane_pururin', '背中の白い羽（大きく広がる）'], ev_fuwafuwa: ['hane_pururin', '羽（じゅうたんになる1まいの羽根）'],
  ev_tenshi_shizuku: ['pururin_tenshi', '頭の光の輪としずく'], ev_hikarinowa: ['pururin_tenshi', '頭の光の輪（投げて、もどる）'], ev_shukufuku: ['pururin_tenshi', '全身（羽と光の輪。空からおりる）'],
  ev_mochitsuki: ['tsukimi_usagi', 'きね（両手）'], ev_tsuki_jump: ['tsukimi_usagi', '後ろ足'], ev_kine_midare: ['jugoya_usagi', 'きね'], ev_mangetsu: ['jugoya_usagi', 'きねと満月'], ev_utage: ['jugoya_usagi', '満月・月見だんご・すすき'],
  ev_genkotsu: ['genkotsu_kinoko', '右の大きなげんこつ'], ev_houshi: ['genkotsu_kinoko', '波の帯と星の紋のかさ（粉が出る）'], ev_daiou_genkotsu: ['kinoko_daiou', '特大のげんこつ'], ev_kinoko_koushin: ['kinoko_daiou', '旗を持ったキノコの兵隊'], ev_mori_ichigeki: ['kinoko_daiou', '右のげんこつ（森の木の力）'],
  ev_iai: ['gaikotsu_kengou', '刀と骨の手'], ev_hone_kamae: ['gaikotsu_kengou', '骨の体（残像）と刀'], ev_muon: ['meifu_kensei', '刀（音のない一本の線）'], ev_sanzu: ['meifu_kensei', '青白い舟'], ev_kensei: ['meifu_kensei', '青く光る目と刀'],
  ev_hi_taiko: ['homura_wakashu', '炎の紋の大太鼓と2本のばち'], ev_hinowa: ['homura_wakashu', '炎の体（火の輪をくぐる）'], ev_shutsujin: ['homura_taishou', '炎の紋の大うちわ'], ev_taika: ['homura_taishou', '大うちわ（横に一ふり）'], ev_homura_matsuri: ['homura_taishou', '炎のみこし'],
  ev_konayuki: ['yuki_musume', '着物の長いそで'], ev_tsurara: ['yuki_musume', 'つららの髪飾り'], ev_shiroi_toiki: ['fubuki_hime', '口（白い息）と横顔'], ev_fubuki_miya: ['fubuki_hime', '雪のお宮'], ev_ginsekai: ['fubuki_hime', '大きな雪の結晶と全身'],
};

const HEAVY = { ev_mangetsu: 'drop', ev_genkotsu: 'punch', ev_daiou_genkotsu: 'drop', ev_mori_ichigeki: 'drop', ev_tsuki_jump: 'drop', ev_homura_matsuri: 'blast', ev_mochitsuki: 'punch' }; // ゆれの 大きい 技（skfx-k1.js の HEAVY の 名前）
const DEF = new Map();
// 小物で 出す 時の 顔も、使った 姿に 合わせる
Object.assign(SWAP, { jugoya_usagi: { m1usagi: 'm1jugoya' }, genkotsu_kinoko: { m1daiou: 'm1genkinoko', m1daiken: 'm1genkotsu' }, kinoko_daiou: { m1genkotsu: 'm1daiken' }, meifu_kensei: { m1dokuro: 'm1kensei' }, yuki_musume: { m1hime: 'm1yuki' } });
const fist = (x, c, ...a) => P(x, SWAP[c.sp]?.m1genkotsu || 'm1genkotsu', ...a);
// 主役の しゅぞく（c.sp）を わたす
export const withStar = (M, sp) => { bodyUser(sp); return { u(x, t, c) { c.sp = starOf(c.user, sp); M.u(x, t, c); }, f(x, t, c) { c.sp = starOf(c.user, sp); M.f(x, t, c); } }; };
for (const [id, [move, col, row, M0]] of Object.entries(M1)) { const M = withStar(M0, M1_STAR[id][0]); DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: true, M }); }
export const m1Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m1Ids = () => [...DEF.keys()];
void put; void hero;
