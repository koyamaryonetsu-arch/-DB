// 第141回 A組: カジノと すごろく場の へやの こまかい 絵（2.5D 用。render/room-casino.js が はる）
//   ゆか（織物・じゅうたん・すごろくの 道）・かべ紙・台の 上・台の 前・台に のる もの・看板・ランプ・スロット台
//   1マス = ゆかは 48ドット・ほかは 64ドット。人や 魔物の 絵と おなじ くらいの こまかさ
//   どの 絵も 1回だけ かいて おぼえておく（へやに 入る ときだけ。毎コマは かかない）
import { makeCanvas } from './pixel.js';
import { T } from '../../shared/tiles.js';

export const FLOOR_PX = 48, PX = 64;
const FONT = 'DotGothic16, monospace';
const OUT = '#1a0c1e';

export function cv(w, h) {
  const c = makeCanvas(Math.round(w), Math.round(h));
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = true;
  return [c, x];
}
const memo = new Map();
export const once = (k, f) => { let v = memo.get(k); if (!v) memo.set(k, (v = f())); return v; };
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// 形の まわりに こい ふちどり（人や 魔物と おなじ）
export function outlined(c, n = 2, col = OUT) {
  const [o, x] = cv(c.width, c.height);
  const [m, mx] = cv(c.width, c.height);
  mx.drawImage(c, 0, 0);
  mx.globalCompositeOperation = 'source-in';
  mx.fillStyle = col;
  mx.fillRect(0, 0, c.width, c.height);
  for (let a = 0; a < 12; a++) x.drawImage(m, Math.cos(a * Math.PI / 6) * n, Math.sin(a * Math.PI / 6) * n);
  x.drawImage(c, 0, 0);
  return o;
}
export function rr(x, a, b, w, h, r) {
  x.beginPath();
  x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r);
  x.closePath();
}
export function lin(x, x0, y0, x1, y1, ...st) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  st.forEach((c, i) => (Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / (st.length - 1), c)));
  return g;
}
export function rad(x, cx, cy, r0, r1, ...st) {
  const g = x.createRadialGradient(cx - r1 * 0.25, cy - r1 * 0.3, r0, cx, cy, r1);
  st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c));
  return g;
}

// トランプの 印（中心 cx, cy・大きさ s）。線で かく ので どの 大きさでも きれい
export function suitPath(x, id, cx, cy, s) {
  if (id === 'diamond') s *= 1.12; // 細いので すこし 大きく
  const p = (a, b) => [cx + a * s, cy + b * s];
  x.beginPath();
  if (id === 'heart') {
    x.moveTo(...p(0, 0.46));
    x.bezierCurveTo(...p(-0.62, 0.06), ...p(-0.52, -0.46), ...p(-0.24, -0.44));
    x.bezierCurveTo(...p(-0.08, -0.43), ...p(0, -0.3), ...p(0, -0.2));
    x.bezierCurveTo(...p(0, -0.3), ...p(0.08, -0.43), ...p(0.24, -0.44));
    x.bezierCurveTo(...p(0.52, -0.46), ...p(0.62, 0.06), ...p(0, 0.46));
  } else if (id === 'diamond') {
    x.moveTo(...p(0, -0.5)); x.quadraticCurveTo(...p(0.1, -0.2), ...p(0.36, 0)); x.quadraticCurveTo(...p(0.1, 0.2), ...p(0, 0.5));
    x.quadraticCurveTo(...p(-0.1, 0.2), ...p(-0.36, 0)); x.quadraticCurveTo(...p(-0.1, -0.2), ...p(0, -0.5));
  } else if (id === 'spade') {
    x.moveTo(...p(0, -0.5));
    x.bezierCurveTo(...p(0.1, -0.26), ...p(0.5, -0.06), ...p(0.46, 0.16));
    x.bezierCurveTo(...p(0.42, 0.36), ...p(0.14, 0.34), ...p(0.06, 0.18));
    x.quadraticCurveTo(...p(0.06, 0.4), ...p(0.2, 0.48)); x.lineTo(...p(-0.2, 0.48)); x.quadraticCurveTo(...p(-0.06, 0.4), ...p(-0.06, 0.18));
    x.bezierCurveTo(...p(-0.14, 0.34), ...p(-0.42, 0.36), ...p(-0.46, 0.16));
    x.bezierCurveTo(...p(-0.5, -0.06), ...p(-0.1, -0.26), ...p(0, -0.5));
  } else {
    const a = (q, r) => { const [u, v] = p(q, r); x.moveTo(u + 0.215 * s, v); x.arc(u, v, 0.215 * s, 0, Math.PI * 2); };
    a(0, -0.26); a(-0.25, 0.08); a(0.25, 0.08);
    x.moveTo(...p(-0.08, -0.1)); x.lineTo(...p(0.08, -0.1)); x.lineTo(...p(0.06, 0.2)); x.quadraticCurveTo(...p(0.08, 0.4), ...p(0.2, 0.48));
    x.lineTo(...p(-0.2, 0.48)); x.quadraticCurveTo(...p(-0.08, 0.4), ...p(-0.06, 0.2));
  }
  x.closePath();
}
export function star(x, cx, cy, r, k = 0.45, n = 5, rot = -Math.PI / 2) {
  x.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, q = i % 2 ? r * k : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
  x.closePath();
}

// ───────────── ゆか ─────────────
// 織物の もよう（4×4マスで くりかえす）
function weave(pal, motifs) {
  const n = FLOOR_PX * 4;
  const [c, x] = cv(n, n);
  x.fillStyle = pal.base; x.fillRect(0, 0, n, n);
  const q = n / 4;
  // なみの かごめ（2マスごとの たまご形）
  for (const [w, col] of [[7, pal.line], [2, pal.gold]]) {
    x.lineWidth = w; x.strokeStyle = col;
    for (let i = -1; i <= 4; i++) {
      for (const s of [1, -1]) {
        x.beginPath();
        for (let y = -8; y <= n + 8; y += 4) x.lineTo(i * q + q / 2 + s * Math.cos((y / n) * Math.PI * 4) * q * 0.5 + (0), y);
        x.stroke();
      }
    }
  }
  // 目の 中に もよう
  let k = 0;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const odd = j % 2;
    const cx = (i + (odd ? 0.5 : 0)) * q + q * (odd ? 0.5 : 0.5) - (odd ? 0 : 0), cy = j * q;
    const m = motifs[(i + j * 2 + (k++ % 1)) % motifs.length];
    for (const [ox, oy] of [[0, 0], [n, 0], [0, n], [-n, 0], [0, -n]]) {
      m(x, cx - (odd ? q * 0.5 : 0) + (odd ? q * 0.5 : 0) + ox - (odd ? q : 0), cy + oy);
    }
  }
  // 糸の 目（たて・よこに うすい すじ）
  const im = x.getImageData(0, 0, n, n), d = im.data, r = rng(77);
  for (let y = 0; y < n; y++) for (let a = 0; a < n; a++) {
    const v = ((a + y) % 4 === 0 ? 7 : 0) + ((a - y + n) % 4 === 0 ? -6 : 0) + (r() - 0.5) * 8;
    const i = (y * n + a) * 4;
    d[i] += v; d[i + 1] += v; d[i + 2] += v;
  }
  x.putImageData(im, 0, 0);
  return c;
}
const suitMotif = (id, col, hi) => (x, cx, cy) => {
  suitPath(x, id, cx, cy, 25); x.fillStyle = col; x.fill();
  x.lineWidth = 1.5; x.strokeStyle = hi; x.stroke();
};
const starMotif = (col, hi, n = 5) => (x, cx, cy) => { star(x, cx, cy, 12, 0.45, n); x.fillStyle = col; x.fill(); x.lineWidth = 1.5; x.strokeStyle = hi; x.stroke(); };
const pipMotif = (n, col, hi) => (x, cx, cy) => {
  rr(x, cx - 10, cy - 10, 20, 20, 5); x.fillStyle = col; x.fill(); x.lineWidth = 1.5; x.strokeStyle = hi; x.stroke();
  x.fillStyle = hi;
  for (const [a, b] of { 1: [[0, 0]], 2: [[-4, -4], [4, 4]], 3: [[-5, -5], [0, 0], [5, 5]], 5: [[-5, -5], [5, -5], [0, 0], [-5, 5], [5, 5]] }[n]) { x.beginPath(); x.arc(cx + a, cy + b, 2, 0, 7); x.fill(); }
};

const FLOORS = {
  casino: {
    pal: { base: '#2c1440', line: '#3c1f56', gold: '#6b4a5e' },
    motifs: () => [suitMotif('heart', '#7a2848', '#a8506a'), suitMotif('spade', '#3f2a72', '#6a52a4'), suitMotif('diamond', '#7a2848', '#a8506a'), suitMotif('club', '#3f2a72', '#6a52a4')],
    runner: { base: '#a01c34', dark: '#84142a', gold: '#f0c458', goldD: '#a8742a', hi: '#c43a4c' },
  },
  hall: {
    pal: { base: '#12304c', line: '#1b4264', gold: '#3f6f86' },
    motifs: () => [pipMotif(1, '#1f5578', '#5aa0bc'), starMotif('#2a4a86', '#6a8ac4'), pipMotif(5, '#1f5578', '#5aa0bc'), starMotif('#2a4a86', '#6a8ac4')],
    runner: null,
  },
};

// 赤い じゅうたんの はしの ふち（まわりの 8マスの ようす → 48×48 の 絵。おなじ 形は つかいまわす）
function runnerTile(R, m, vx, vy) {
  const n = FLOOR_PX;
  const [c, x] = cv(n, n);
  const im = x.createImageData(n, n), d = im.data;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const P = { b: hex(R.base), k: hex(R.dark), g: hex(R.gold), q: hex(R.goldD), h: hex(R.hi) };
  const has = (dx, dy) => (m >> ((dy + 1) * 3 + dx + 1)) & 1;
  const r = rng(vx * 31 + vy * 17 + 5);
  for (let y = 0; y < n; y++) for (let a = 0; a < n; a++) {
    let e = 99; // いちばん 近い はしまでの きょり
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || has(dx, dy)) continue;
      const ex = dx < 0 ? a : dx > 0 ? n - 1 - a : 0, ey = dy < 0 ? y : dy > 0 ? n - 1 - y : 0;
      e = Math.min(e, Math.hypot(ex, ey));
    }
    let col;
    if (e < 2) col = P.q;
    else if (e < 5) col = P.g;
    else if (e < 6.5) col = P.q;
    else if (e < 10) col = P.k;
    else if (e < 11.6) col = P.g;
    else {
      // なかの もよう: ひし形の 地もん と 金の つぶ（2マスで ひとまわり）
      const u = (a + vx * n) / (n * 2), v = (y + vy * n) / (n * 2);
      const g = Math.abs(((u + v) * 4) % 1 - 0.5) , h2 = Math.abs((((u - v) * 4) % 1 + 1) % 1 - 0.5);
      col = g < 0.05 || h2 < 0.05 ? P.k : g > 0.42 && h2 > 0.42 ? P.h : P.b;
      const du = Math.abs(u - 0.5), dv = Math.abs(v - 0.5);
      if (e > 14 && du + dv < 0.055) col = P.g;
      else if (e > 14 && du + dv < 0.085) col = P.q;
    }
    const w = (r() - 0.5) * 9 + ((a + y) % 3 === 0 ? 4 : 0);
    const i = (y * n + a) * 4;
    d[i] = col[0] + w; d[i + 1] = col[1] + w; d[i + 2] = col[2] + w; d[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return c;
}

const COUNTERISH = new Set([T.COUNTER, T.CHAIR]);

// へや ぜんぶの ゆか（1まい）
export function floorCanvas(map, style) {
  const F = FLOORS[style], n = FLOOR_PX, { w, h } = map;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? T.WALL_STONE : map.tiles[y * w + x]);
  const [c, x] = cv(w * n, h * n);
  x.fillStyle = x.createPattern(weave(F.pal, F.motifs()), 'repeat');
  x.fillRect(0, 0, c.width, c.height);
  if (style === 'casino') {
    // じゅうたんの マス（台と いすの 下も つながっている ように）
    const red = (a, b) => {
      const id = at(a, b);
      if (id === T.CARPET || (id === T.DOOR && at(a, b - 1) === T.CARPET)) return true;
      if (!COUNTERISH.has(id)) return false;
      let l = a, r = a;
      while (COUNTERISH.has(at(l, b))) l--;
      while (COUNTERISH.has(at(r, b))) r++;
      return at(l, b) === T.CARPET && at(r, b) === T.CARPET;
    };
    const cache = new Map();
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
      if (!red(a, b)) continue;
      let m = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (red(a + dx, b + dy) || (b + dy >= h)) m |= 1 << ((dy + 1) * 3 + dx + 1);
      const k = `${m}:${a & 1}:${b & 1}`;
      if (!cache.has(k)) cache.set(k, runnerTile(F.runner, m, a & 1, b & 1));
      x.drawImage(cache.get(k), a * n, b * n);
    }
    rug(x, 8 * n, 13.1 * n, 2.75 * n, 1.75 * n); // ルーレットの 台の 下の 丸い じゅうたん
    medallion(x, 14 * n, 14.4 * n, 0.86 * n); // 入り口の 金の 星
  } else {
    boardPath(x, map, n);
    hallCenter(x, 7.5 * n, 6.6 * n, n);
  }
  // 花だんの ところ（歩ける マス）は 金の もようの 丸い かざり
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (at(a, b) === T.TOWN_FLOWERS) rosette(x, (a + 0.5) * n, (b + 0.5) * n, n * 0.46, style);
  stools(x, map, at, n, style);
  // あかり（ランプの 下・台の 上）と かべぎわの かげ
  x.globalCompositeOperation = 'soft-light';
  const pool = (a, b, r, col) => {
    const g = x.createRadialGradient(a * n, b * n, 0, a * n, b * n, r * n);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(255, 210, 130, 0)');
    x.fillStyle = g; x.fillRect((a - r) * n, (b - r) * n, r * 2 * n, r * 2 * n);
  };
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (at(a, b) === T.LAMP) pool(a + 0.5, b + 0.9, 3.6, 'rgba(255, 226, 150, 0.9)');
  for (const [a, b, r] of style === 'casino' ? [[6, 8.6, 3.6], [22, 8.6, 3.6], [8, 12.6, 3.6], [14, 13, 3.4], [6, 1.6, 4], [21, 1.6, 4], [13.9, 6, 3]] : [[8, 3, 4], [7.5, 6.6, 4]]) pool(a, b, r, 'rgba(255, 226, 150, 0.6)');
  x.globalCompositeOperation = 'source-over';
  const edge = (x0, y0, x1, y1, a, b, ww, hh) => { x.fillStyle = lin(x, x0, y0, x1, y1, 'rgba(8, 2, 16, 0.6)', 'rgba(8, 2, 16, 0)'); x.fillRect(a, b, ww, hh); };
  edge(0, n, 0, n * 2, n, n, (w - 2) * n, n);
  edge(n, 0, n * 1.8, 0, n, n, n, (h - 2) * n);
  edge((w - 1) * n, 0, (w - 1.8) * n, 0, (w - 1.8) * n, n, n * 0.8, (h - 2) * n);
  // 台の 下の かげ
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (at(a, b) === T.COUNTER && at(a, b + 1) !== T.COUNTER) edge(0, (b + 1) * n, 0, (b + 1.55) * n, a * n, (b + 1) * n, n, n * 0.55);
  return c;
}

function rug(x, cx, cy, rx, ry) {
  const el2 = (k, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx * k, ry * k, 0, 0, Math.PI * 2); x.fill(); };
  el2(1.02, 'rgba(8, 2, 16, 0.45)'); el2(1, '#a8742a'); el2(0.985, '#f0c458'); el2(0.955, '#0e4a44'); el2(0.86, '#e8bc50'); el2(0.845, '#146054'); el2(0.56, '#e8bc50'); el2(0.545, '#0e4a44');
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const px = cx + Math.cos(a) * rx * 0.905, py = cy + Math.sin(a) * ry * 0.905;
    x.fillStyle = i % 2 ? '#d8404c' : '#f6e4b0';
    x.beginPath(); x.arc(px, py, 3.4, 0, 7); x.fill();
  }
  const S = ['heart', 'spade', 'diamond', 'club'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    suitPath(x, S[i % 4], cx + Math.cos(a) * rx * 0.7, cy + Math.sin(a) * ry * 0.7, 17);
    x.fillStyle = i % 2 ? '#0a322e' : '#e8bc50'; x.fill();
  }
}
function medallion(x, cx, cy, r) {
  const ci = (k, col) => { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r * k, 0, 7); x.fill(); };
  ci(1.03, '#6a3a14'); ci(1, '#f0c458'); ci(0.9, '#4a1238'); ci(0.82, '#f0c458'); ci(0.78, '#2c0c34');
  x.strokeStyle = '#8a5a24'; x.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
  star(x, cx, cy, r * 0.72, 0.42, 8, Math.PI / 8); x.fillStyle = '#a8742a'; x.fill();
  star(x, cx, cy, r * 0.76, 0.42, 5); x.fillStyle = '#8a4a14'; x.fill();
  star(x, cx, cy - 1.5, r * 0.7, 0.45, 5); x.fillStyle = lin(x, cx, cy - r * 0.7, cx, cy + r * 0.7, '#fff4b8', '#ffd458', '#e09a2c'); x.fill();
  // 星の 面（ひかりの ある がわ と かげの がわ）
  x.save(); x.clip(); x.fillStyle = 'rgba(140, 70, 10, 0.28)';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; x.beginPath(); x.moveTo(cx, cy - 1.5); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a + Math.PI / 5) * r, cy + Math.sin(a + Math.PI / 5) * r); x.fill(); }
  x.restore();
}
function rosette(x, cx, cy, r, style) {
  const [a, b, d] = style === 'casino' ? ['#e8bc50', '#7a1c40', '#f6e4b0'] : ['#e8bc50', '#1c6a8c', '#eafaff'];
  x.fillStyle = 'rgba(8, 2, 16, 0.4)'; x.beginPath(); x.arc(cx, cy + 1.5, r, 0, 7); x.fill();
  x.fillStyle = a;
  for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(t) * r * 0.62, cy + Math.sin(t) * r * 0.62, r * 0.34, 0, 7); x.fill(); }
  x.fillStyle = b;
  for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(t) * r * 0.6, cy + Math.sin(t) * r * 0.6, r * 0.26, 0, 7); x.fill(); }
  x.fillStyle = a; x.beginPath(); x.arc(cx, cy, r * 0.42, 0, 7); x.fill();
  x.fillStyle = b; x.beginPath(); x.arc(cx, cy, r * 0.34, 0, 7); x.fill();
  star(x, cx, cy, r * 0.28, 0.45, 4); x.fillStyle = d; x.fill();
}
// 丸い いす（台の 前。上から 見た 絵なので 人が 上に 立っても おかしくない）
function stools(x, map, at, n, style) {
  const [c0, c1, c2] = style === 'casino' ? ['#e8505a', '#b81c38', '#7a0e26'] : ['#5ac4e0', '#2286b0', '#145878'];
  for (let b = 0; b < map.h; b++) for (let a = 0; a < map.w; a++) {
    if (at(a, b) !== T.CHAIR) continue;
    const cx = (a + 0.5) * n, cy = (b + 0.52) * n;
    x.fillStyle = 'rgba(8, 2, 16, 0.5)'; x.beginPath(); x.ellipse(cx + 2, cy + 7, 16, 13, 0, 0, 7); x.fill();
    x.fillStyle = OUT; x.beginPath(); x.ellipse(cx, cy + 3, 16.5, 14.5, 0, 0, 7); x.fill();
    x.fillStyle = lin(x, cx - 15, 0, cx + 15, 0, '#8a5a20', '#ffe08a', '#c08830', '#6a4014'); x.beginPath(); x.ellipse(cx, cy + 3, 15, 13, 0, 0, 7); x.fill();
    x.fillStyle = c2; x.beginPath(); x.ellipse(cx, cy, 14, 12, 0, 0, 7); x.fill();
    x.fillStyle = rad(x, cx, cy, 1, 13, c0, c1, c2); x.beginPath(); x.ellipse(cx, cy - 1, 13, 11, 0, 0, 7); x.fill();
    x.strokeStyle = c2; x.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) { const t = (i / 6) * Math.PI * 2; x.beginPath(); x.moveTo(cx, cy - 1); x.lineTo(cx + Math.cos(t) * 11, cy - 1 + Math.sin(t) * 9.5); x.stroke(); }
    x.fillStyle = '#ffe08a'; x.beginPath(); x.arc(cx, cy - 1, 2, 0, 7); x.fill();
    x.fillStyle = 'rgba(255, 255, 255, 0.5)'; x.beginPath(); x.ellipse(cx - 5, cy - 6, 3.6, 1.8, -0.5, 0, 7); x.fill();
  }
}

// すごろく場: じゅうたんの マスを すごろくの 道に（時計回り。番号・印・矢じるし）
const SQ = [['#e2485a', '#a82238'], ['#f2b632', '#b47a10'], ['#46b05a', '#1f7434'], ['#3f8ee0', '#1c589c'], ['#a262d8', '#66309a'], ['#f08a3c', '#ac5010']];
function boardPath(x, map, n) {
  // 道は (2,4)〜(13,4)〜(13,8)〜(2,8) の わ
  const ring = [];
  for (let a = 7; a >= 2; a--) ring.push([a, 8]);
  for (let b = 7; b >= 4; b--) ring.push([2, b]);
  for (let a = 3; a <= 13; a++) ring.push([a, 4]);
  for (let b = 5; b <= 8; b++) ring.push([13, b]);
  for (let a = 12; a >= 8; a--) ring.push([a, 8]);
  // 下の 帯
  x.fillStyle = 'rgba(6, 12, 26, 0.5)';
  for (const [a, b] of ring) x.fillRect(a * n - 3, b * n - 1, n + 6, n + 6);
  x.fillStyle = '#f4e2b4';
  for (const [a, b] of ring) x.fillRect(a * n - 2, b * n - 2, n + 4, n + 4);
  const icons = [null, 'coin', 'step', 'q', 'star', 'step', 'heart', 'chest', 'step', 'coin'];
  ring.forEach(([a, b], i) => {
    const last = i === ring.length - 1;
    const [c0, c1] = i === 0 ? ['#fff6dc', '#d8a84a'] : last ? ['#ffd84a', '#c0801a'] : SQ[i % SQ.length];
    const X = a * n + 2, Y = b * n + 2, S = n - 4;
    rr(x, X, Y, S, S, 6); x.fillStyle = c1; x.fill();
    rr(x, X, Y, S, S - 3, 6); x.fillStyle = c0; x.fill();
    rr(x, X + 3, Y + 3, S - 6, S - 9, 4); x.strokeStyle = 'rgba(255, 255, 255, 0.4)'; x.lineWidth = 1.5; x.stroke();
    const cx = X + S / 2, cy = Y + S / 2 - 1;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (i === 0 || last) {
      x.fillStyle = '#7a2a10'; x.font = `bold 13px ${FONT}`;
      const s = i === 0 ? ['スタ', 'ート'] : ['ゴー', 'ル！'];
      x.fillText(s[0], cx, cy - 8); x.fillText(s[1], cx, cy + 8);
      return;
    }
    const ic = icons[i % icons.length];
    x.save(); x.translate(cx, cy);
    x.fillStyle = 'rgba(0, 0, 0, 0.22)';
    const plate = () => { x.beginPath(); x.arc(0, 1, 14, 0, 7); x.fill(); x.fillStyle = '#fff8e4'; x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill(); };
    if (ic === 'coin') { plate(); coinDot(x, 0, 0, 10); }
    else if (ic === 'star') { plate(); star(x, 0, 0.5, 11); x.fillStyle = '#f0a818'; x.fill(); x.strokeStyle = '#8a5208'; x.lineWidth = 1.5; x.stroke(); }
    else if (ic === 'heart') { plate(); suitPath(x, 'heart', 0, 1, 20); x.fillStyle = '#e8405a'; x.fill(); x.strokeStyle = '#8a1428'; x.lineWidth = 1.5; x.stroke(); }
    else if (ic === 'q') { plate(); x.fillStyle = '#4a2a8a'; x.font = `bold 22px ${FONT}`; x.fillText('？', 0, 1); }
    else if (ic === 'chest') {
      plate();
      x.fillStyle = '#5a3010'; rr(x, -10, -8, 20, 16, 3); x.fill(); x.fillStyle = '#b06a28'; rr(x, -8.5, -6.5, 17, 6, 2); x.fill(); x.fillRect(-8.5, 1, 17, 5.5);
      x.fillStyle = '#ffd458'; x.fillRect(-10, -1, 20, 2.4); x.fillRect(-2.5, -2.5, 5, 6); x.fillStyle = '#5a3010'; x.fillRect(-0.8, -0.8, 1.6, 2.6);
    } else {
      // すすむ むきの 矢じるし
      const [nx, ny] = ring[i + 1]; x.rotate(Math.atan2(ny - b, nx - a));
      x.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (const o of [-8, 3]) { x.beginPath(); x.moveTo(o - 3, -9); x.lineTo(o + 6, 0); x.lineTo(o - 3, 9); x.lineTo(o - 7, 9); x.lineTo(o + 1, 0); x.lineTo(o - 7, -9); x.fill(); }
    }
    x.restore();
  });
}
export function coinDot(x, cx, cy, r) {
  x.fillStyle = '#7a4a08'; x.beginPath(); x.arc(cx, cy + r * 0.12, r, 0, 7); x.fill();
  x.fillStyle = rad(x, cx, cy, 1, r, '#fff6c0', '#ffd44a', '#d8982a'); x.beginPath(); x.arc(cx, cy, r * 0.95, 0, 7); x.fill();
  x.strokeStyle = '#a86a10'; x.lineWidth = Math.max(1, r * 0.12); x.beginPath(); x.arc(cx, cy, r * 0.68, 0, 7); x.stroke();
  star(x, cx, cy + r * 0.04, r * 0.5); x.fillStyle = '#a86a10'; x.fill();
}
function hallCenter(x, cx, cy, n) {
  // まん中の 大きな 絵: 金の わ・星の 光・2つの さいころ
  x.save(); x.translate(cx, cy + n * 0);
  x.scale(1, 0.62);
  const R = n * 2.05;
  const ci = (k, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, R * k, 0, 7); x.fill(); };
  ci(1.02, 'rgba(4, 10, 24, 0.5)'); ci(1, '#e8bc50'); ci(0.965, '#8a5a1c'); ci(0.95, '#1c4a86'); ci(0.84, '#e8bc50'); ci(0.825, '#0e2a58');
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; x.fillStyle = i % 2 ? 'rgba(90, 160, 230, 0.28)' : 'rgba(255, 216, 100, 0.22)'; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R * 0.82, a, a + Math.PI / 16); x.fill(); }
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; x.fillStyle = i % 2 ? '#ffd458' : '#e2485a'; x.beginPath(); x.arc(Math.cos(a) * R * 0.895, Math.sin(a) * R * 0.895, 4, 0, 7); x.fill(); }
  x.restore();
  flatDie(x, cx - n * 0.62, cy - n * 0.06, n * 0.52, -0.22, 5, '#fdf8ea', '#d8cdb4', '#d02a3c');
  flatDie(x, cx + n * 0.66, cy + n * 0.1, n * 0.52, 0.3, 3, '#e2485a', '#a4243a', '#ffffff');
}
function flatDie(x, cx, cy, r, rot, n, col, dark, pip) {
  x.save(); x.translate(cx, cy); x.rotate(rot);
  x.fillStyle = 'rgba(4, 8, 20, 0.45)'; rr(x, -r + 5, -r + 9, r * 2, r * 2, r * 0.36); x.fill();
  x.fillStyle = OUT; rr(x, -r - 2, -r - 2, r * 2 + 4, r * 2 + 9, r * 0.4); x.fill();
  x.fillStyle = dark; rr(x, -r, -r, r * 2, r * 2 + 5, r * 0.36); x.fill();
  x.fillStyle = col; rr(x, -r, -r, r * 2, r * 2, r * 0.36); x.fill();
  x.fillStyle = 'rgba(255, 255, 255, 0.35)'; rr(x, -r * 0.84, -r * 0.88, r * 1.68, r * 0.24, r * 0.12); x.fill();
  pips(x, 0, 0, r, n, pip);
  x.restore();
}
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function pips(x, cx, cy, r, n, col) {
  for (const [a, b] of PIPS[n]) {
    const s = n === 1 ? r * 0.3 : r * 0.17;
    x.fillStyle = 'rgba(0, 0, 0, 0.25)'; x.beginPath(); x.arc(cx + a * r * 0.5, cy + b * r * 0.5 - 1, s, 0, 7); x.fill();
    x.fillStyle = n === 1 && col !== '#ffffff' ? '#d02a3c' : col; x.beginPath(); x.arc(cx + a * r * 0.5, cy + b * r * 0.5, s, 0, 7); x.fill();
  }
}
// 立体の さいころの 1つの 面
export const dieFace = (n, hue = 'white') => once(`die:${n}:${hue}`, () => {
  const S = 96, [c, x] = cv(S, S);
  const [a, b, p] = hue === 'white' ? ['#fffaf0', '#dccfb8', '#2a2440'] : ['#ee5266', '#b4283e', '#ffffff'];
  x.fillStyle = OUT; x.fillRect(0, 0, S, S);
  rr(x, 3, 3, S - 6, S - 6, 15); x.fillStyle = b; x.fill();
  rr(x, 5, 5, S - 10, S - 10, 14); x.fillStyle = lin(x, 0, 0, S, S, a, a, b); x.fill();
  pips(x, S / 2, S / 2, S * 0.46, n, n === 1 && hue !== 'white' ? '#ffffff' : p);
  return c;
});

// ───────────── かべ（4マスで くりかえす。高さ 2.2マス）─────────────
export const WALL_H2 = 2.2;
export const wallCanvas = (style) => once(`wall:${style}`, () => {
  const w = PX * 4, h = Math.round(PX * WALL_H2), [c, x] = cv(w, h);
  const P = style === 'casino'
    ? { a: '#7c1a3a', b: '#6a1432', m: '#98304e', wood: '#4a2414', wood2: '#6e3a20', wood3: '#8f5230' }
    : { a: '#1e5078', b: '#184468', m: '#3a7aa4', wood: '#3a2a4c', wood2: '#54406c', wood3: '#74608e' };
  const dado = h - 52;
  // かべ紙（たての しま と 花の もよう）
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? P.a : P.b; x.fillRect(i * 16, 0, 16, dado); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
    const cx = i * 32 + 16, cy = 34 + j * 32 + (i % 2) * 16;
    x.fillStyle = P.m;
    star(x, cx, cy, 9, 0.4, 4); x.fill();
    for (const [a, b] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) { x.beginPath(); x.arc(cx + a, cy + b, 2, 0, 7); x.fill(); }
  }
  x.fillStyle = lin(x, 0, 0, 0, dado, 'rgba(10, 0, 20, 0.5)', 'rgba(10, 0, 20, 0)', 'rgba(255, 200, 120, 0.12)'); x.fillRect(0, 0, w, dado);
  // 上の かざり（金の 帯）
  x.fillStyle = '#5a3410'; x.fillRect(0, 0, w, 17);
  x.fillStyle = lin(x, 0, 0, 0, 14, '#fff0b0', '#e8b848', '#9a6420'); x.fillRect(0, 1, w, 13);
  for (let i = 0; i < 16; i++) { x.fillStyle = '#7a4a14'; x.beginPath(); x.arc(i * 16 + 8, 8, 4.2, 0, 7); x.fill(); x.fillStyle = '#ffe490'; x.beginPath(); x.arc(i * 16 + 7.4, 7.2, 2.6, 0, 7); x.fill(); }
  // 下の 木の 羽目板
  x.fillStyle = P.wood; x.fillRect(0, dado, w, 52);
  x.fillStyle = lin(x, 0, dado, 0, dado + 7, '#ffe490', '#c08830', '#6a4014'); x.fillRect(0, dado, w, 6);
  for (let i = 0; i < 4; i++) {
    const X = i * 64 + 6;
    x.fillStyle = P.wood2; x.fillRect(X, dado + 11, 52, 33);
    x.fillStyle = P.wood3; x.fillRect(X, dado + 11, 52, 2); x.fillRect(X, dado + 11, 2, 33);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(X, dado + 42, 52, 2); x.fillRect(X + 50, dado + 11, 2, 33);
    x.fillStyle = P.wood; x.fillRect(X + 8, dado + 18, 36, 19);
    x.fillStyle = P.wood3; x.fillRect(X + 8, dado + 36, 36, 1.5); x.fillRect(X + 42.5, dado + 18, 1.5, 19);
    star(x, X + 26, dado + 27.5, 6, 0.4, 4); x.fillStyle = '#d8a440'; x.fill();
  }
  x.fillStyle = '#1a0c10'; x.fillRect(0, h - 4, w, 4);
  // 柱（4マスに 1本）
  const px = 0;
  for (const X of [px - 9, w - 9]) {
    x.fillStyle = OUT; x.fillRect(X - 1, 15, 20, h - 15);
    x.fillStyle = lin(x, X, 0, X + 18, 0, '#7a4a18', '#ffe9a8', '#d8a040', '#6a4012'); x.fillRect(X, 16, 18, h - 16);
    x.fillStyle = 'rgba(90, 48, 10, 0.5)'; x.fillRect(X + 5, 26, 1.5, h - 40); x.fillRect(X + 11, 26, 1.5, h - 40);
    x.fillStyle = '#b87c28'; x.fillRect(X - 1, 16, 20, 7); x.fillRect(X - 1, h - 12, 20, 9);
  }
  return c;
});
// ひくい かべの 上（金の ふちの 木）
export const railCanvas = (style) => once(`rail:${style}`, () => {
  const [c, x] = cv(PX, PX);
  const [a, b, d] = style === 'casino' ? ['#5a2c18', '#743e22', '#3e1c10'] : ['#46345c', '#5c4878', '#302244'];
  x.fillStyle = a; x.fillRect(0, 0, PX, PX);
  const r = rng(9);
  for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? b : d; x.fillRect(r() * PX, r() * PX, 10 + r() * 30, 1.2); }
  return c;
});

// ───────────── 台 ─────────────
const WOOD = ['#3a1a0e', '#6a3618', '#9a5a2a', '#c88844'];
function woodRim(x, a, b, w, h, r) {
  x.fillStyle = OUT; rr(x, a, b, w, h, r); x.fill();
  x.fillStyle = lin(x, 0, b, 0, b + h, WOOD[3], WOOD[2], WOOD[1]); rr(x, a + 2, b + 2, w - 4, h - 4, r - 2); x.fill();
  x.save(); x.clip();
  const g = rng(Math.round(w) + 3);
  for (let i = 0; i < 60; i++) { x.fillStyle = i % 3 ? 'rgba(60, 24, 8, 0.28)' : 'rgba(255, 210, 140, 0.25)'; x.fillRect(a + g() * w, b + g() * h, 14 + g() * 40, 1.2); }
  x.restore();
}
function felt(x, a, b, w, h, r, c0, c1) {
  x.fillStyle = '#7a4a14'; rr(x, a - 3, b - 3, w + 6, h + 6, r + 3); x.fill();
  x.fillStyle = '#f0c458'; rr(x, a - 2, b - 2, w + 4, h + 4, r + 2); x.fill();
  x.fillStyle = lin(x, 0, b, 0, b + h, c1, c0, c1); rr(x, a, b, w, h, r); x.fill();
  x.save(); x.clip();
  const g = rng(41);
  for (let i = 0; i < w * h * 0.05; i++) { x.fillStyle = i % 2 ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.08)'; x.fillRect(a + g() * w, b + g() * h, 1.5, 1.5); }
  x.fillStyle = lin(x, 0, b, 0, b + 9, 'rgba(0, 0, 0, 0.4)', 'rgba(0, 0, 0, 0)'); x.fillRect(a, b, w, 9);
  x.restore();
}
export function miniCard(x, cx, cy, w, rot, suit, rank) {
  const h = w * 1.4;
  x.save(); x.translate(cx, cy); x.rotate(rot);
  x.fillStyle = 'rgba(0, 0, 0, 0.35)'; rr(x, -w / 2 + 1.5, -h / 2 + 2.5, w, h, 3); x.fill();
  x.fillStyle = OUT; rr(x, -w / 2 - 1, -h / 2 - 1, w + 2, h + 2, 3.5); x.fill();
  if (!suit) {
    x.fillStyle = '#f4ecd8'; rr(x, -w / 2, -h / 2, w, h, 3); x.fill();
    x.fillStyle = '#8a2450'; rr(x, -w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 2); x.fill();
    star(x, 0, 0, w * 0.26, 0.45, 4); x.fillStyle = '#ffd458'; x.fill();
  } else {
    const col = suit === 'heart' || suit === 'diamond' ? '#d8283c' : '#241c38';
    x.fillStyle = '#fffaf0'; rr(x, -w / 2, -h / 2, w, h, 3); x.fill();
    x.fillStyle = col; x.font = `bold ${Math.round(w * 0.48)}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(rank, -w * 0.2, -h * 0.28);
    suitPath(x, suit, w * 0.06, h * 0.14, w * 0.62); x.fill();
  }
  x.restore();
}
// 台の 上（w×h マス。ふちは 台より すこし はみ出す: OVER）
export const OVER = 0.14;
const topBase = (w, h) => cv((w + OVER * 2) * PX, (h + OVER * 2) * PX);
export const pokerTop = () => once('pokerTop', () => {
  const [c, x] = topBase(4, 1), w = c.width, h = c.height;
  woodRim(x, 0, 0, w, h, 34); felt(x, 11, 10, w - 22, h - 21, 26, '#1c8a4e', '#12653a');
  // 線と カードの わく
  x.strokeStyle = 'rgba(255, 236, 170, 0.75)'; x.lineWidth = 1.5;
  x.beginPath(); x.ellipse(w / 2, h * 0.3, w * 0.4, h * 0.44, 0, 0.12, Math.PI - 0.12); x.stroke();
  for (let i = 0; i < 5; i++) { rr(x, w / 2 - 66 + i * 27, h * 0.5, 23, 32, 3); x.stroke(); }
  const S = [['spade', 'A'], ['heart', 'K'], ['diamond', 'Q'], null, null];
  S.forEach((s, i) => miniCard(x, w / 2 - 54.5 + i * 27, h * 0.5 + 16, 22, (i - 2) * 0.02, s?.[0], s?.[1]));
  miniCard(x, w * 0.2, h * 0.36, 20, -0.35); miniCard(x, w * 0.23, h * 0.34, 20, -0.1); // ふせた カード
  for (const [i, a] of [[0, w * 0.13], [1, w * 0.87]].entries()) { suitPath(x, i ? 'club' : 'spade', a[1] ?? a, h * 0.62, 20); x.fillStyle = 'rgba(10, 60, 34, 0.7)'; x.fill(); }
  return c;
});
export const rouletteTop = () => once('rouletteTop', () => {
  const [c, x] = topBase(4, 1), w = c.width, h = c.height;
  woodRim(x, 0, 0, w, h, 24); felt(x, 9, 9, w - 18, h - 19, 16, '#177a50', '#0f5638');
  // 数字の 表（赤と 黒の マス）
  const X0 = w * 0.4, Y0 = 17, cw = 11.6, ch = 13;
  const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  x.fillStyle = '#f6e6b0'; x.fillRect(X0 - cw - 1, Y0 - 1, cw * 13 + 2, ch * 4 + 2);
  x.fillStyle = '#17963e'; x.fillRect(X0 - cw, Y0, cw - 1, ch * 3 - 1);
  for (let i = 0; i < 36; i++) { x.fillStyle = RED.has(i + 1) ? '#c8283a' : '#221c30'; x.fillRect(X0 + Math.floor(i / 3) * cw, Y0 + (2 - (i % 3)) * ch, cw - 1, ch - 1); }
  ['#1c6a42', '#c8283a', '#221c30'].forEach((k, i) => { x.fillStyle = k; x.fillRect(X0 + i * cw * 4, Y0 + ch * 3, cw * 4 - 1, ch); });
  for (const [a, b, k] of [[3, 0, '#3a7ae0'], [6, 2, '#ffc83a'], [9, 1, '#e8405a'], [1, 3.1, '#3a7ae0'], [6.2, 3.1, '#ffc83a']]) chipDot(x, X0 + a * cw + 5, Y0 + b * ch + 6, 6, k);
  return c;
});
function chipDot(x, cx, cy, r, col) {
  x.fillStyle = 'rgba(0,0,0,0.45)'; x.beginPath(); x.arc(cx + 1, cy + 2, r, 0, 7); x.fill();
  x.fillStyle = OUT; x.beginPath(); x.arc(cx, cy, r + 0.8, 0, 7); x.fill();
  x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  x.strokeStyle = '#fff8e8'; x.lineWidth = r * 0.34; x.setLineDash([r * 0.6, r * 0.45]); x.beginPath(); x.arc(cx, cy, r * 0.8, 0, 7); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#fff8e8'; x.beginPath(); x.arc(cx, cy, r * 0.42, 0, 7); x.fill();
}
// 回る 円ばん（まるい 絵。まわりの わくは wheelRim）
export const WHEEL_R = 0.6; // 円ばんの 半径（マス）
export const wheelDisc = () => once('wheelDisc', () => {
  const S = 128, [c, x] = cv(S, S), o = S / 2;
  const N = 24;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    x.fillStyle = i === 0 ? '#1f9a44' : i % 2 ? '#c8283a' : '#221c30';
    x.beginPath(); x.moveTo(o, o); x.arc(o, o, 54, a, a + Math.PI * 2 / N + 0.01); x.fill();
  }
  x.strokeStyle = '#f0c458'; x.lineWidth = 1.2;
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; x.beginPath(); x.moveTo(o + Math.cos(a) * 34, o + Math.sin(a) * 34); x.lineTo(o + Math.cos(a) * 54, o + Math.sin(a) * 54); x.stroke(); }
  x.lineWidth = 2; x.beginPath(); x.arc(o, o, 54, 0, 7); x.stroke();
  x.fillStyle = '#7a4a14'; x.beginPath(); x.arc(o, o, 36, 0, 7); x.fill();
  x.fillStyle = rad(x, o, o, 2, 35, '#fff0b8', '#dca040', '#8a5418'); x.beginPath(); x.arc(o, o, 34, 0, 7); x.fill();
  x.strokeStyle = '#fff6d0'; x.lineWidth = 5; x.lineCap = 'round';
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; x.beginPath(); x.moveTo(o, o); x.lineTo(o + Math.cos(a) * 22, o + Math.sin(a) * 22); x.stroke(); x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(o + Math.cos(a) * 23, o + Math.sin(a) * 23, 4.5, 0, 7); x.fill(); }
  x.fillStyle = '#a86a1c'; x.beginPath(); x.arc(o, o, 8, 0, 7); x.fill(); x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(o - 1, o - 1, 5, 0, 7); x.fill();
  // 玉
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(o + Math.cos(0.4) * 44, o + Math.sin(0.4) * 44, 5, 0, 7); x.fill(); x.strokeStyle = '#6a6480'; x.lineWidth = 1; x.stroke();
  return c;
});
export const wheelRim = () => once('wheelRim', () => {
  const S = 92, [c, x] = cv(S, S), o = S / 2;
  x.fillStyle = 'rgba(0, 0, 0, 0.4)'; x.beginPath(); x.arc(o + 1, o + 3, o - 3, 0, 7); x.fill();
  x.fillStyle = OUT; x.beginPath(); x.arc(o, o, o - 2, 0, 7); x.fill();
  x.fillStyle = lin(x, 0, 0, S, S, WOOD[3], WOOD[1], WOOD[2]); x.beginPath(); x.arc(o, o, o - 4, 0, 7); x.fill();
  x.strokeStyle = '#f0c458'; x.lineWidth = 2; x.beginPath(); x.arc(o, o, o - 5, 0, 7); x.stroke();
  x.fillStyle = '#241008'; x.beginPath(); x.arc(o, o, o - 10, 0, 7); x.fill();
  return c;
});
// たて長の 台（コイン売り場・景品）と 受付（よこ長）の 上
export const deskTop = (w, h, col) => once(`desk:${w}:${h}:${col}`, () => {
  const [c, x] = topBase(w, h), W = c.width, H = c.height;
  woodRim(x, 0, 0, W, H, 12);
  const [a, b, v] = { gold: ['#fff2cc', '#e8cf94', '#c8a462'], rose: ['#ffe2ea', '#e8b4c6', '#c4849e'], blue: ['#dff4ff', '#a8d4ea', '#74aac8'] }[col];
  x.fillStyle = '#7a4a14'; rr(x, 8, 8, W - 16, H - 17, 7); x.fill();
  x.fillStyle = '#f0c458'; rr(x, 9, 9, W - 18, H - 19, 6); x.fill();
  x.fillStyle = lin(x, 0, 0, W, H, a, b, a); rr(x, 12, 12, W - 24, H - 25, 5); x.fill();
  x.save(); x.clip(); x.strokeStyle = v; x.lineWidth = 1.2; // 大理石の すじ
  const g = rng(W * 3 + H);
  for (let i = 0; i < 9; i++) { let X = g() * W, Y = g() * H; x.globalAlpha = 0.55; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 7; k++) { X += 10 + g() * 16; Y += (g() - 0.4) * 18; x.lineTo(X, Y); } x.stroke(); }
  x.restore();
  return c;
});
// 台の 前の 面（1マス。よこに くりかえす）
export const deskFront = (style) => once(`front:${style}`, () => {
  const w = PX, h = Math.round(PX * 0.6), [c, x] = cv(w, h);
  const P = { green: ['#0f5638', '#17784c'], red: ['#7a1630', '#a42440'], blue: ['#174a74', '#246a9c'] }[style];
  x.fillStyle = lin(x, 0, 0, 0, h, WOOD[1], WOOD[0]); x.fillRect(0, 0, w, h);
  x.fillStyle = '#1a0a06'; x.fillRect(0, 0, w, 5);
  x.fillStyle = '#f0c458'; x.fillRect(0, 5, w, 2);
  x.fillStyle = '#7a4a14'; x.fillRect(5, 10, w - 10, h - 17); x.fillStyle = '#f0c458'; x.fillRect(6, 11, w - 12, h - 19);
  x.fillStyle = lin(x, 0, 11, 0, h - 8, P[1], P[0]); x.fillRect(8, 13, w - 16, h - 23);
  suitPath(x, style === 'blue' ? 'diamond' : 'spade', w / 2, 13 + (h - 23) / 2, 13); x.fillStyle = '#f0c458'; x.fill();
  x.fillStyle = '#f0c458'; for (const a of [14, w - 14]) { x.beginPath(); x.arc(a, 13 + (h - 23) / 2, 2, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(0, 0, 0, 0.4)'; x.fillRect(0, 0, 1.5, h); x.fillRect(w - 1.5, 0, 1.5, h);
  x.fillStyle = '#160806'; x.fillRect(0, h - 3, w, 3);
  return c;
});

// ───────────── 台に のる もの・たてる もの（ふちどり つき。下が 足もと）─────────────
const thing = (k, w, h, f) => once(`thing:${k}`, () => { const [c, x] = cv(w, h); f(x, w, h); return outlined(c, 2); });
const CHIPS = { red: ['#e8405a', '#a01c34'], blue: ['#3f86e8', '#1c4a9c'], gold: ['#ffc83a', '#b07a10'], white: ['#f6f2ea', '#b0a898'], violet: ['#a058d8', '#5e2a90'] };
function chipStack(x, cx, base, n, col) {
  const [a, b] = CHIPS[col], rx = 9.5, ry = 4.6, t = 4.2;
  for (let i = 0; i < n; i++) {
    const y = base - i * t, jx = ((i * 7) % 3) - 1;
    x.fillStyle = b; x.beginPath(); x.ellipse(cx + jx, y, rx, ry, 0, 0, Math.PI); x.lineTo(cx + jx - rx, y - t); x.lineTo(cx + jx + rx, y - t); x.closePath(); x.fill();
    x.fillStyle = '#fff8e8'; for (const k of [-0.62, 0, 0.62]) x.fillRect(cx + jx + k * rx - 1.4, y - t + ry * Math.sqrt(1 - k * k) , 2.8, t - 0.8);
    x.fillStyle = a; x.beginPath(); x.ellipse(cx + jx, y - t, rx, ry, 0, 0, 7); x.fill();
  }
  const y = base - n * t;
  x.fillStyle = '#fff8e8'; x.beginPath(); x.ellipse(cx + (((n - 1) * 7) % 3) - 1, y, rx * 0.62, ry * 0.6, 0, 0, 7); x.fill();
  x.fillStyle = a; x.beginPath(); x.ellipse(cx + (((n - 1) * 7) % 3) - 1, y, rx * 0.42, ry * 0.38, 0, 0, 7); x.fill();
}
export const chipsArt = (v = 0) => thing(`chips${v}`, 72, 48, (x) => {
  const S = v ? [[14, 36, 5, 'violet'], [34, 34, 7, 'gold'], [54, 37, 3, 'blue'], [40, 43, 2, 'white']] : [[14, 36, 6, 'red'], [34, 33, 4, 'blue'], [54, 36, 7, 'gold'], [27, 43, 2, 'white']];
  for (const s of S) chipStack(x, ...s);
});
export const coinsArt = (v = 0) => thing(`coins${v}`, 72, 54, (x) => {
  const S = v ? [[16, 46, 8], [38, 44, 5], [56, 47, 3]] : [[16, 46, 4], [36, 43, 8], [56, 46, 6]];
  for (const [cx, b, n] of S) for (let i = 0; i < n; i++) {
    const y = b - i * 4.4, j = ((i * 5) % 3) - 1;
    x.fillStyle = '#a86a10'; x.beginPath(); x.ellipse(cx + j, y, 10, 4.8, 0, 0, 7); x.fill();
    x.fillStyle = lin(x, cx - 10, 0, cx + 10, 0, '#ffe890', '#ffc83a', '#c88a1c'); x.beginPath(); x.ellipse(cx + j, y - 2, 10, 4.8, 0, 0, 7); x.fill();
    if (i === n - 1) { x.strokeStyle = '#a86a10'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(cx + j, y - 2, 6.4, 2.8, 0, 0, 7); x.stroke(); }
  }
});
export const giftArt = () => thing('gift', 56, 56, (x) => {
  x.fillStyle = '#a8243c'; rr(x, 8, 24, 40, 28, 3); x.fill(); x.fillStyle = '#d8405a'; x.fillRect(8, 24, 27, 28); x.fillStyle = '#e8607a'; rr(x, 5, 18, 46, 10, 2); x.fill();
  x.fillStyle = '#ffd458'; x.fillRect(23, 18, 9, 34); x.fillStyle = '#fff0a8'; x.fillRect(24, 18, 3, 34);
  x.fillStyle = '#ffd458'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(27.5 + s * 9, 12, 9, 5.5, s * 0.5, 0, 7); x.fill(); x.fillStyle = '#c08820'; x.beginPath(); x.ellipse(27.5 + s * 9, 12.5, 4.5, 2.2, s * 0.5, 0, 7); x.fill(); x.fillStyle = '#ffd458'; }
  x.beginPath(); x.arc(27.5, 15, 5, 0, 7); x.fill();
});
export const trophyArt = () => thing('trophy', 48, 64, (x) => {
  x.fillStyle = '#4a2414'; rr(x, 11, 50, 26, 11, 2); x.fill(); x.fillStyle = '#7a4424'; x.fillRect(11, 50, 26, 3);
  const g = lin(x, 8, 0, 40, 0, '#fff4c0', '#ffd04a', '#b87c1c');
  x.strokeStyle = '#d8a030'; x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.arc(24 + s * 14, 17, 7, 0, 7); x.stroke(); }
  x.fillStyle = g; x.beginPath(); x.moveTo(9, 6); x.lineTo(39, 6); x.quadraticCurveTo(38, 34, 27, 37); x.lineTo(28, 47); x.lineTo(33, 51); x.lineTo(15, 51); x.lineTo(20, 47); x.lineTo(21, 37); x.quadraticCurveTo(10, 34, 9, 6); x.fill();
  x.fillStyle = '#fff4c0'; x.beginPath(); x.ellipse(24, 6, 15, 3.6, 0, 0, 7); x.fill(); x.fillStyle = '#a86a14'; x.beginPath(); x.ellipse(24, 6.4, 12, 2.4, 0, 0, 7); x.fill();
  star(x, 24, 21, 8); x.fillStyle = '#fff8d8'; x.fill();
});
export const gemArt = () => thing('gem', 48, 52, (x) => {
  x.fillStyle = '#7a2a50'; rr(x, 7, 36, 34, 13, 5); x.fill(); x.fillStyle = '#a84470'; x.beginPath(); x.ellipse(24, 37, 17, 5, 0, 0, 7); x.fill();
  const P = [[10, 14], [17, 5], [31, 5], [38, 14], [24, 35]];
  x.beginPath(); P.forEach((p) => x.lineTo(...p)); x.closePath(); x.fillStyle = '#4ac0ec'; x.fill();
  const tri = (a, b, c, k) => { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...c); x.fillStyle = k; x.fill(); };
  tri([10, 14], [17, 5], [19, 14], '#a8ecff'); tri([17, 5], [31, 5], [24, 14], '#e4fbff'); tri([31, 5], [38, 14], [29, 14], '#7ad8f8');
  tri([10, 14], [19, 14], [24, 35], '#2e94d0'); tri([19, 14], [29, 14], [24, 35], '#7ad8f8'); tri([29, 14], [38, 14], [24, 35], '#1c6cac');
});
export const swordArt = () => thing('sword', 44, 72, (x) => {
  x.fillStyle = '#4a2414'; rr(x, 8, 58, 28, 11, 3); x.fill(); x.fillStyle = '#7a4424'; x.fillRect(8, 58, 28, 3);
  x.fillStyle = '#8a3a20'; x.fillRect(19.5, 6, 5, 12); x.fillStyle = '#ffd458'; x.beginPath(); x.arc(22, 5, 4, 0, 7); x.fill(); rr(x, 10, 17, 24, 6, 3); x.fill();
  x.fillStyle = '#c4d0e4'; x.beginPath(); x.moveTo(17, 23); x.lineTo(27, 23); x.lineTo(26, 52); x.lineTo(22, 60); x.lineTo(18, 52); x.fill();
  x.fillStyle = '#f4f8ff'; x.beginPath(); x.moveTo(17, 23); x.lineTo(21, 23); x.lineTo(21.5, 58); x.lineTo(18, 52); x.fill();
  x.fillStyle = '#e8405a'; x.beginPath(); x.arc(22, 20, 2.6, 0, 7); x.fill();
});
export const ticketsArt = () => thing('tickets', 64, 44, (x) => {
  for (const [a, b, r, k] of [[22, 26, -0.25, '#5ac4e0'], [30, 24, 0.02, '#ffd458'], [40, 26, 0.26, '#f08aa8']]) {
    x.save(); x.translate(a, b); x.rotate(r); x.fillStyle = k; rr(x, -13, -20, 26, 34, 3); x.fill(); x.fillStyle = 'rgba(255, 255, 255, 0.75)'; rr(x, -9, -16, 18, 18, 3); x.fill();
    x.fillStyle = '#d02a3c'; x.beginPath(); x.arc(0, -7, 4, 0, 7); x.fill(); x.fillStyle = 'rgba(0, 0, 0, 0.3)'; x.fillRect(-9, 6, 18, 2.5); x.restore();
  }
});
// 台の 上の 立てふだ（絵と 名前）
export const plateArt = (icon, text, col) => thing(`plate:${icon}:${text}`, 132, 108, (x, w) => {
  const [a, b] = { green: ['#16774a', '#0c4a2e'], red: ['#a8243e', '#6a1228'], gold: ['#7a3a90', '#4a1e60'], blue: ['#2470a8', '#144870'] }[col];
  x.fillStyle = '#7a4a18'; x.fillRect(w / 2 - 4, 72, 8, 30); x.fillStyle = '#ffd98a'; x.fillRect(w / 2 - 2, 72, 2.5, 30);
  x.fillStyle = '#5a3410'; rr(x, w / 2 - 22, 98, 44, 7, 3); x.fill(); x.fillStyle = '#e8b848'; rr(x, w / 2 - 22, 97, 44, 4, 2); x.fill();
  x.fillStyle = lin(x, 0, 4, 0, 76, '#fff0b0', '#e8b848', '#8a5a1c'); rr(x, 4, 4, w - 8, 74, 12); x.fill();
  x.fillStyle = '#3a1a10'; rr(x, 9, 9, w - 18, 64, 8); x.fill();
  x.fillStyle = lin(x, 0, 10, 0, 72, a, b); rr(x, 11, 11, w - 22, 60, 7); x.fill();
  for (let i = 0; i < 9; i++) for (const y of [6.6, 75]) { x.fillStyle = i % 2 ? '#fff8d8' : '#ff9a5a'; x.beginPath(); x.arc(16 + i * (w - 32) / 8, y, 2.2, 0, 7); x.fill(); }
  x.save(); x.translate(w / 2, 30);
  if (icon === 'card') { miniCard(x, -13, 0, 24, -0.2, 'heart', 'K'); miniCard(x, 9, 0, 24, 0.14, 'spade', 'A'); }
  else if (icon === 'wheel') { x.drawImage(wheelDisc(), -21, -21, 42, 42); }
  else if (icon === 'coin') { coinDot(x, -14, 2, 13); coinDot(x, 13, 3, 13); coinDot(x, 0, -3, 14); }
  else if (icon === 'gift') { x.drawImage(giftArt(), -22, -25, 44, 44); }
  else if (icon === 'die') { flatDie(x, -14, 0, 11, -0.2, 5, '#fdf8ea', '#d8cdb4', '#2a2440'); flatDie(x, 15, 1, 11, 0.25, 2, '#e2485a', '#a4243a', '#ffffff'); }
  x.restore();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `bold ${text.length > 4 ? 19 : 21}px ${FONT}`;
  x.lineWidth = 4; x.strokeStyle = '#1a0c10'; x.lineJoin = 'round'; x.strokeText(text, w / 2, 60); x.fillStyle = '#fff4c8'; x.fillText(text, w / 2, 60);
});
// かべの 大きな 看板（電球は べつの 2まい: 0 と 1 が かわりばんこに 光る）
const SIGN_W = 5.4 * PX, SIGN_H = 1.5 * PX;
const bulbAt = (() => {
  const P = [];
  for (let i = 0; i < 22; i++) { const a = 16 + i * (SIGN_W - 32) / 21; P.push([a, 9], [a, SIGN_H - 9]); }
  for (let j = 1; j < 5; j++) { const b = 9 + j * (SIGN_H - 18) / 5; P.push([10, b], [SIGN_W - 10, b]); }
  return P;
})();
export const bigSign = (text, style) => once(`sign:${text}`, () => {
  const [c, x] = cv(SIGN_W, SIGN_H), w = SIGN_W, h = SIGN_H;
  const [a, b, t0, t1] = style === 'casino' ? ['#5a1450', '#2a0a34', '#ffe88a', '#ff7ab0'] : ['#1c5a94', '#0c2a54', '#fff0a0', '#6ae0ff'];
  x.fillStyle = OUT; rr(x, 0, 0, w, h, 20); x.fill();
  x.fillStyle = lin(x, 0, 0, 0, h, '#fff0b0', '#d8a040', '#7a4a14'); rr(x, 2, 2, w - 4, h - 4, 18); x.fill();
  x.fillStyle = '#34101e'; rr(x, 17, 16, w - 34, h - 32, 9); x.fill();
  x.fillStyle = lin(x, 0, 18, 0, h - 18, a, b); rr(x, 19, 18, w - 38, h - 36, 8); x.fill();
  for (const [px, py] of bulbAt) { x.fillStyle = '#6a3a10'; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill(); x.fillStyle = '#c88a4a'; x.beginPath(); x.arc(px, py, 2.8, 0, 7); x.fill(); }
  const S = style === 'casino' ? ['heart', 'spade'] : null;
  for (const [i, s] of [-1, 1].entries()) {
    const cx = w / 2 + s * (w / 2 - 52);
    if (S) { suitPath(x, S[i], cx, h / 2, 40); x.fillStyle = i ? '#7ab8ff' : '#ff6a86'; x.shadowColor = x.fillStyle; x.shadowBlur = 10; x.fill(); x.shadowBlur = 0; }
    else flatDie(x, cx, h / 2 - 2, 17, s * 0.2, i ? 6 : 5, '#fdf8ea', '#d8cdb4', '#d02a3c');
  }
  x.font = `bold ${text.length > 3 ? 40 : 50}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.shadowColor = t1; x.shadowBlur = 14; x.lineWidth = 8; x.strokeStyle = t1; x.strokeText(text, w / 2, h / 2 + 2); x.shadowBlur = 0;
  x.lineWidth = 5; x.strokeStyle = '#4a0a30'; x.strokeText(text, w / 2, h / 2 + 2);
  x.fillStyle = lin(x, 0, h * 0.25, 0, h * 0.75, '#ffffff', t0, '#ffb040'); x.fillText(text, w / 2, h / 2 + 2);
  return c;
});
export const signBulbs = (k) => once(`bulbs:${k}`, () => {
  const [c, x] = cv(SIGN_W, SIGN_H);
  bulbAt.forEach(([px, py], i) => {
    if (((Math.floor(i / 2) + (i >= 44 ? 1 : 0)) % 2) !== k) return;
    const g = x.createRadialGradient(px, py, 0, px, py, 8);
    g.addColorStop(0, 'rgba(255, 252, 226, 1)'); g.addColorStop(0.4, 'rgba(255, 226, 120, 0.95)'); g.addColorStop(1, 'rgba(255, 190, 60, 0)');
    x.fillStyle = g; x.fillRect(px - 8, py - 8, 16, 16);
  });
  return c;
});
export const SIGN_SIZE = [SIGN_W / PX, SIGN_H / PX];

// ランプ（背の 高い 金の 燭台）
export const lampArt = (style) => thing(`lamp:${style}`, 84, 168, (x, w) => {
  const cx = w / 2, gold = lin(x, cx - 8, 0, cx + 8, 0, '#8a5a1c', '#fff0b0', '#d8a040', '#7a4a14');
  x.fillStyle = gold; rr(x, cx - 20, 156, 40, 9, 4); x.fill(); rr(x, cx - 13, 148, 26, 10, 4); x.fill();
  rr(x, cx - 4, 52, 8, 100, 3); x.fill();
  for (const y of [66, 100, 134]) { rr(x, cx - 8, y, 16, 8, 4); x.fill(); }
  x.strokeStyle = '#d8a040'; x.lineWidth = 4.5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx, 66); x.quadraticCurveTo(cx + s * 26, 70, cx + s * 26, 46); x.stroke(); }
  const col = style === 'casino' ? ['#fff8dc', '#ffd878', '#f09a4a'] : ['#f4ffff', '#a8e8ff', '#4aa8dc'];
  for (const [a, b, r] of [[cx - 26, 34, 12], [cx + 26, 34, 12], [cx, 24, 16]]) {
    x.fillStyle = '#b07a28'; rr(x, a - r * 0.55, b + r * 0.7, r * 1.1, 6, 2); x.fill();
    x.fillStyle = rad(x, a, b, 1, r, ...col); x.beginPath(); x.arc(a, b, r, 0, 7); x.fill();
    x.fillStyle = 'rgba(255, 255, 255, 0.9)'; x.beginPath(); x.ellipse(a - r * 0.35, b - r * 0.4, r * 0.26, r * 0.18, -0.6, 0, 7); x.fill();
  }
});
export const glowArt = (rgb) => once(`glow:${rgb}`, () => {
  const [c, x] = cv(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${rgb}, 0.8)`); g.addColorStop(0.4, `rgba(${rgb}, 0.3)`); g.addColorStop(1, `rgba(${rgb}, 0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return c;
});
export const potArt = () => thing('pot', 60, 72, (x) => {
  const g = lin(x, 6, 0, 54, 0, '#7a2238', '#d84a62', '#a02a44', '#5a1426');
  x.fillStyle = g; x.beginPath(); x.moveTo(20, 12); x.bezierCurveTo(20, 24, 4, 24, 5, 44); x.bezierCurveTo(6, 62, 18, 67, 30, 67); x.bezierCurveTo(42, 67, 54, 62, 55, 44); x.bezierCurveTo(56, 24, 40, 24, 40, 12); x.fill();
  x.fillStyle = '#e8b848'; rr(x, 15, 5, 30, 8, 4); x.fill(); x.fillStyle = '#3a1a10'; x.beginPath(); x.ellipse(30, 7, 11, 2.6, 0, 0, 7); x.fill();
  x.save(); x.beginPath(); x.moveTo(5, 38); x.lineTo(55, 38); x.lineTo(55, 50); x.lineTo(5, 50); x.clip();
  x.fillStyle = '#ffd458'; x.fillRect(5, 38, 50, 12); x.fillStyle = '#a03048'; for (let i = 0; i < 6; i++) { star(x, 10 + i * 8, 44, 4, 0.4, 4); x.fill(); } x.restore();
  x.fillStyle = 'rgba(255, 255, 255, 0.55)'; x.beginPath(); x.ellipse(15, 32, 3, 7, 0.35, 0, 7); x.fill();
  x.fillStyle = '#e8b848'; rr(x, 18, 64, 24, 5, 2); x.fill();
});
export const barrelArt = () => thing('barrel', 64, 80, (x) => {
  x.fillStyle = '#6a3a1a'; x.beginPath(); x.moveTo(10, 12); x.quadraticCurveTo(0, 42, 10, 72); x.quadraticCurveTo(32, 82, 54, 72); x.quadraticCurveTo(64, 42, 54, 12); x.fill();
  x.save(); x.clip();
  ['#7a4420', '#a8683a', '#c4854e', '#b07040', '#8a5028', '#6a3a1a'].forEach((k, i) => { x.fillStyle = k; x.fillRect(4 + i * 9.6, 0, 9, 80); });
  x.fillStyle = lin(x, 4, 0, 60, 0, '#8a5a1c', '#ffe08a', '#c08830', '#6a4014'); for (const y of [20, 56]) { x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(32, y + 9, 64, y); x.lineTo(64, y + 7); x.quadraticCurveTo(32, y + 16, 0, y + 7); x.fill(); }
  x.restore();
  x.fillStyle = '#4a2410'; x.beginPath(); x.ellipse(32, 12, 22, 7, 0, 0, 7); x.fill(); x.fillStyle = '#c48a54'; x.beginPath(); x.ellipse(32, 11.5, 19, 5.2, 0, 0, 7); x.fill();
  x.strokeStyle = '#8a5028'; x.lineWidth = 1.2; for (const a of [24, 32, 40]) { x.beginPath(); x.moveTo(a, 7); x.lineTo(a, 16); x.stroke(); }
});
export const boardArt = (style) => thing(`board:${style}`, 84, 92, (x, w) => {
  x.fillStyle = '#6a3a18'; x.fillRect(w / 2 - 5, 50, 10, 38); x.fillStyle = '#a86a34'; x.fillRect(w / 2 - 4, 50, 3.5, 38);
  x.fillStyle = lin(x, 0, 4, 0, 58, '#ffe9a8', '#d8a040', '#8a5a1c'); rr(x, 4, 4, w - 8, 54, 9); x.fill();
  x.fillStyle = '#4a2410'; rr(x, 9, 9, w - 18, 44, 6); x.fill(); x.fillStyle = lin(x, 0, 10, 0, 52, '#fff4d8', '#ecd4a0'); rr(x, 11, 11, w - 22, 40, 5); x.fill();
  if (style === 'down') {
    flatDie(x, 27, 31, 10, -0.15, 5, '#ffffff', '#d8cdb4', '#d02a3c');
    x.fillStyle = '#5a3aa0'; // 階段と 下の 矢じるし
    x.beginPath(); x.moveTo(56, 44); x.lineTo(46, 32); x.lineTo(52, 32); x.lineTo(52, 18); x.lineTo(60, 18); x.lineTo(60, 32); x.lineTo(66, 32); x.fill();
  } else {
    [['#e2485a', 18], ['#f2b632', 34], ['#46b05a', 50]].forEach(([k, a]) => { x.fillStyle = k; rr(x, a, 18, 14, 11, 2); x.fill(); });
    x.fillStyle = '#8a6a48'; x.fillRect(19, 35, 46, 2.6); x.fillRect(19, 41, 34, 2.6);
  }
});
// たな（ブロックの 前の 面 1×1.1マス と 上）
export const shelfFront = () => once('shelf', () => {
  const w = PX, h = Math.round(PX * 1.1), [c, x] = cv(w, h);
  x.fillStyle = WOOD[1]; x.fillRect(0, 0, w, h); x.fillStyle = WOOD[2]; x.fillRect(0, 0, w, 5); x.fillStyle = '#f0c458'; x.fillRect(0, 5, w, 1.6);
  x.fillStyle = '#1c0c10'; x.fillRect(5, 9, w - 10, 25); x.fillRect(5, 38, w - 10, 25);
  const bottle = (a, b, k, k2) => { x.fillStyle = k; rr(x, a - 4, b - 13, 8, 13, 2.5); x.fill(); x.fillRect(a - 1.6, b - 20, 3.2, 8); x.fillStyle = k2; x.fillRect(a - 2.6, b - 12, 2, 10); x.fillStyle = '#f0c458'; x.fillRect(a - 2.2, b - 21.5, 4.4, 2.6); };
  [['#2a9a6a', '#8af0c0'], ['#c83a50', '#ffa0b0'], ['#3f7ad8', '#a8d0ff'], ['#d8902a', '#ffe08a'], ['#8a4ac0', '#d8a8ff']].forEach(([k, l], i) => bottle(12 + i * 10, 34, k, l));
  coinDot(x, 15, 54, 7); x.drawImage(trophyArt(), 23, 36, 21, 28); coinDot(x, 50, 54, 7);
  x.fillStyle = 'rgba(255, 255, 255, 0.1)'; x.beginPath(); x.moveTo(8, 34); x.lineTo(22, 9); x.lineTo(30, 9); x.lineTo(16, 34); x.fill();
  x.fillStyle = WOOD[0]; x.fillRect(0, h - 4, w, 4);
  return c;
});
