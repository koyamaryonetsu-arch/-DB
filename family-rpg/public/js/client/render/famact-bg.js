// 横から見る 冒険（client/famact.js）の 景色: 遠い 空・山・木々（ずれて 動く 4まい）と、地面・板・草花（16マスずつ かいて おく）
//   ぜんぶ さいしょに 1回 かいて、毎コマは 絵を はるだけ（古い スマホでも 軽い）
import { cellAt } from '../../shared/famact-phys.js';
import { SIDE_H } from '../../shared/data/famact.js';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
// いつも 同じ「でたらめ」
export const rnd = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const grad = (x, y0, y1, l) => { const g = x.createLinearGradient(0, y0, 0, y1); l.forEach(([p, c]) => g.addColorStop(p, c)); return g; };

export const THEMES = {
  forest: {
    sky: [[0, '#5fb6e6'], [0.45, '#a9e0ee'], [0.75, '#e6f6d8'], [1, '#fbf2c4']],
    soil: ['#a87447', '#7d5233', '#4f3324'], line: '#2f2018', cap: ['#8be05a', '#58b944', '#2f8a3b'], capLight: '#c9f58a', deep: '#3d2820', stone: '#c79a6a', pit: ['rgba(38,92,74,0)', '#1f5446', '#0c2426'],
  },
  fort: {
    sky: [[0, '#1a1740'], [0.5, '#3b2a63'], [0.85, '#7a3f6b'], [1, '#b9605a']],
    soil: ['#8d8aa6', '#6a6786', '#45425f'], line: '#211e35', cap: ['#d6574f', '#b23c42', '#7f2838'], capLight: '#ff9a7a', deep: '#2c2942', stone: '#a9a6c0', pit: ['rgba(40,32,66,0)', '#241d40', '#0d0a1c'],
  },
};

// ───── 遠くの 景色 ─────
// 返す: [{ cv, per（くり返す はば・マス）, f（ずれる わりあい）, base（絵の 下が 地面の 線から 何マス 下か）, tall }]
export function paintLayers(theme, u) {
  const out = [], layer = (per, tall, f, base, q, fn) => {
    const k = u * q, cv = mk(per * k, tall * k), x = cv.getContext('2d');
    x.scale(cv.width / per, k);
    x.lineJoin = x.lineCap = 'round';
    fn(x, per, tall);
    out.push({ cv, per, f, base, tall });
  };
  // はしを つなげる: 左右に はみ出した 分も かく
  const wrap = (x, per, fn) => { for (const d of [-per, 0, per]) { x.save(); x.translate(d, 0); fn(); x.restore(); } };
  if (theme === 'forest') {
    layer(30, 9, 0.1, 1, 0.5, (x, P, H) => {
      const hill = (seed, y, amp, c0, c1) => { x.fillStyle = grad(x, y - amp, H, [[0, c0], [1, c1]]); x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2; x.lineTo((i / 60) * P, y - amp * (0.5 * Math.sin(a * 2 + seed) + 0.32 * Math.sin(a * 3 + seed * 2.1) + 0.18 * Math.sin(a * 7 + seed * 3))); } x.lineTo(P, H); x.fill(); };
      hill(1.1, 3.6, 1.7, '#8fc7dd', '#c3e6dc');
      hill(4.2, 5.2, 1.2, '#86cdbb', '#b6e3bf');
      wrap(x, P, () => { for (let i = 0; i < 44; i++) { const X = rnd(i, 3) * P, Y = 6.6 + rnd(i, 4) * 1.4, r = 0.55 + rnd(i, 5) * 0.6; x.fillStyle = ['#79c3a0', '#6cb893', '#8acda6'][i % 3]; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); } });
      x.fillStyle = grad(x, 6.4, H, [[0, 'rgba(255,250,215,0)'], [1, 'rgba(255,250,215,0.55)']]); x.fillRect(0, 6.4, P, H);
    });
    layer(26, 13, 0.28, 1.5, 0.75, (x, P, H) => {
      wrap(x, P, () => {
        for (let i = 0; i < 11; i++) tree(x, (i + 0.2 + rnd(i, 11) * 0.6) * (P / 11), H, 5.2 + rnd(i, 12) * 3.6, 0.36 + rnd(i, 13) * 0.2, ['#7d8f72', '#6b7f68'], [['#57ad7c', '#3f9168', '#86d29a'], ['#64b483', '#469a6b', '#97dca2']][i % 2], i);
        for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? '#4fa572' : '#5bb07b'; x.beginPath(); x.arc(rnd(i, 21) * P, H - 0.5 - rnd(i, 22) * 0.5, 0.8 + rnd(i, 23) * 0.6, 0, 7); x.fill(); }
      });
      x.fillStyle = grad(x, H - 5, H, [[0, 'rgba(214,244,190,0)'], [1, 'rgba(214,244,190,0.4)']]); x.fillRect(0, H - 5, P, 5);
    });
    layer(22, 14, 0.52, 1.2, 1, (x, P, H) => {
      wrap(x, P, () => {
        for (let i = 0; i < 5; i++) tree(x, (i + 0.25 + rnd(i, 31) * 0.5) * (P / 5), H, 8.4 + rnd(i, 32) * 3, 0.62 + rnd(i, 33) * 0.2, ['#8a6446', '#5f4333'], [['#3f9a52', '#2b7a45', '#74cc62'], ['#4aa656', '#318048', '#86d86b']][i % 2], i + 40, true);
        for (let i = 0; i < 16; i++) bush(x, rnd(i, 41) * P, H - 0.15, 0.75 + rnd(i, 42) * 0.55, i % 2 ? ['#3b9450', '#2a7443', '#6fc961'] : ['#47a257', '#32804a', '#83d56c'], i);
      });
      x.fillStyle = 'rgba(150,214,196,0.36)'; x.globalCompositeOperation = 'source-atop'; x.fillRect(0, 0, P, H); x.globalCompositeOperation = 'source-over';
    });
  } else {
    layer(30, 12, 0.08, 1, 0.5, (x, P, H) => {
      x.fillStyle = '#ffe9b8'; x.globalAlpha = 0.9; x.beginPath(); x.arc(21, 3.1, 1.25, 0, 7); x.fill(); x.globalAlpha = 0.18; x.beginPath(); x.arc(21, 3.1, 2.4, 0, 7); x.fill(); x.globalAlpha = 1;
      for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,240,220,${0.3 + rnd(i, 1) * 0.6})`; x.beginPath(); x.arc(rnd(i, 2) * P, rnd(i, 3) * 6, 0.04 + rnd(i, 4) * 0.05, 0, 7); x.fill(); }
      x.fillStyle = grad(x, 5, H, [[0, '#4a3568'], [1, '#6a4470']]);
      x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 30; i++) x.lineTo(i, 9 - 1.6 * Math.abs(Math.sin(i * 0.63 + Math.sin(i * 0.2)))); x.lineTo(P, H); x.fill();
      for (const [X, w, h] of [[4, 1.5, 5.5], [5.8, 2.2, 4], [8, 1.3, 6.4], [9.6, 1.7, 4.4]]) { x.fillStyle = '#3b2a58'; x.fillRect(X, H - h, w, h); for (let j = 0; j < 3; j++) x.fillRect(X - 0.12 + j * (w * 0.4), H - h - 0.35, w * 0.28, 0.4); x.fillStyle = '#ffcf6b'; x.fillRect(X + w * 0.4, H - h + 1, 0.22, 0.45); }
    });
    layer(18, 13, 0.4, 1.2, 0.9, (x, P, H) => {
      // とりでの かべ・はしら・旗・たいまつ
      x.fillStyle = grad(x, 3, H, [[0, '#4b4468'], [1, '#343050']]); x.fillRect(0, 4.2, P, H);
      for (let i = 0; i < 9; i++) x.fillRect(i * 2, 3.3, 1.2, 1);
      x.strokeStyle = 'rgba(24,20,44,0.5)'; x.lineWidth = 0.05;
      for (let r = 0; r < 10; r++) for (let c = 0; c < 13; c++) { const X = c * (P / 12) - (r % 2) * (P / 24); x.strokeRect(X, 4.4 + r * 0.9, P / 12, 0.9); if (rnd(r, c) > 0.8) { x.fillStyle = 'rgba(150,140,190,0.13)'; x.fillRect(X, 4.4 + r * 0.9, P / 12, 0.9); } }
      for (const X of [2.2, 11.2]) {
        x.fillStyle = grad(x, 4, 12, [[0, '#c8424c'], [1, '#8c2440']]); x.beginPath(); x.moveTo(X, 5.3); x.lineTo(X + 2, 5.3); x.lineTo(X + 2, 9.4); x.lineTo(X + 1, 8.7); x.lineTo(X, 9.4); x.fill();
        x.strokeStyle = '#ffcf6b'; x.lineWidth = 0.09; x.beginPath(); x.moveTo(X + 0.18, 5.4); x.lineTo(X + 0.18, 9); x.moveTo(X + 1.82, 5.4); x.lineTo(X + 1.82, 9); x.stroke();
        x.fillStyle = '#ffcf6b'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 0.2 : 0.48; x.lineTo(X + 1 + Math.cos(a) * q, 7 + Math.sin(a) * q); } x.fill();
      }
      for (const X of [7.6, 16.6]) {
        const g = x.createRadialGradient(X, 6.6, 0.1, X, 6.6, 2.4); g.addColorStop(0, 'rgba(255,190,90,0.6)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(X - 2.4, 4.2, 4.8, 4.8);
        x.fillStyle = '#3a2a2a'; x.fillRect(X - 0.12, 6.9, 0.24, 1.1); x.fillStyle = '#ff9a3c'; x.beginPath(); x.ellipse(X, 6.6, 0.28, 0.5, 0, 0, 7); x.fill(); x.fillStyle = '#ffe79a'; x.beginPath(); x.ellipse(X, 6.72, 0.14, 0.28, 0, 0, 7); x.fill();
      }
      for (const X of [0, 9]) { x.fillStyle = '#5b5478'; x.fillRect(X, 3.6, 1.1, H); x.fillStyle = '#736b92'; x.fillRect(X + 0.12, 3.6, 0.3, H); x.fillStyle = '#6a6288'; x.fillRect(X - 0.2, 3.5, 1.5, 0.5); }
    });
  }
  return out;
}
function tree(x, X, base, h, w, wood, leaf, s, big = false) {
  x.fillStyle = wood[1]; x.beginPath(); x.moveTo(X - w * 1.5, base); x.quadraticCurveTo(X - w * 0.6, base - h * 0.2, X - w * 0.55, base - h * 0.7); x.lineTo(X + w * 0.55, base - h * 0.7); x.quadraticCurveTo(X + w * 0.6, base - h * 0.2, X + w * 1.5, base); x.fill();
  x.fillStyle = wood[0]; x.beginPath(); x.moveTo(X - w * 1.2, base); x.quadraticCurveTo(X - w * 0.5, base - h * 0.2, X - w * 0.45, base - h * 0.7); x.lineTo(X + w * 0.1, base - h * 0.7); x.quadraticCurveTo(X + w * 0.05, base - h * 0.2, X + w * 0.2, base); x.fill();
  // 葉: 小さな 丸を たくさん（かげ → 色 → 光）
  const R = h * (big ? 0.25 : 0.27), cy = base - h * 0.78, N = big ? 17 : 12, dots = [];
  for (let i = 0; i < N; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / N); dots.push([X + Math.cos(a) * q * R * 1.35, cy + Math.sin(a) * q * R * 0.85, R * (0.42 + rnd(s, i) * 0.14)]); }
  dots.sort((a, b) => a[1] - b[1]);
  x.fillStyle = leaf[1]; x.beginPath(); x.ellipse(X, cy + R * 0.1, R * 1.3, R * 0.85, 0, 0, 7); x.fill();
  for (const [px, py, r] of dots) { x.fillStyle = leaf[1]; x.beginPath(); x.arc(px, py + r * 0.24, r, 0, 7); x.fill(); x.fillStyle = leaf[0]; x.beginPath(); x.arc(px, py, r * 0.93, 0, 7); x.fill(); if (py < cy + R * 0.35) { x.fillStyle = leaf[2]; x.globalAlpha = 0.6; x.beginPath(); x.arc(px - r * 0.16, py - r * 0.22, r * 0.62, 0, 7); x.fill(); x.globalAlpha = 1; } }
  x.globalAlpha = 0.55; x.fillStyle = leaf[1]; for (let i = 0; i < N; i++) { const a = rnd(s, i + 50) * 6.3, q = rnd(s, i + 70); x.beginPath(); x.ellipse(X + Math.cos(a) * q * R * 1.3, cy + Math.sin(a) * q * R * 0.8, R * 0.09, R * 0.045, a, 0, 7); x.fill(); }
  x.globalAlpha = 1;
}
function bush(x, X, base, r, c, s) {
  for (const [k, dy, q] of [[1, 0.1, 1], [0, 0, 0.94], [2, -0.22, 0.45]]) { x.fillStyle = c[k]; for (let i = -1; i <= 1; i++) { x.beginPath(); x.arc(X + i * r * 0.75 * (k === 2 ? 0.7 : 1), base - r * (i ? 0.3 : 0.55) + dy * r, r * (0.62 + rnd(s, i + 5) * 0.15) * q, 0, 7); x.fill(); } }
}

// ───── 地面（16マスずつ）─────
export const CW = 16;
export function paintChunk(L, themeOf, cx, k) {
  const cv = mk(CW * k, SIDE_H * k), x = cv.getContext('2d'), x0 = cx * CW;
  x.scale(k, k); x.translate(-x0, 0); x.lineJoin = x.lineCap = 'round';
  const at = (a, b) => cellAt(L, a, b), solid = (a, b) => at(a, b) === 1;
  let any = false;
  for (let X = Math.max(0, x0 - 1); X <= Math.min(L.w - 1, x0 + CW); X++) {
    const id = themeOf(X), T = THEMES[id];
    for (let y = 0; y < SIDE_H; y++) {
      const c = at(X, y);
      if (!c) continue;
      any = true;
      if (c === 1) (id === 'forest' ? soil : brick)(x, T, X, y, solid);
    }
  }
  for (let X = Math.max(0, x0 - 1); X <= Math.min(L.w - 1, x0 + CW); X++) for (let y = 0; y < SIDE_H; y++) {
    const id = themeOf(X), T = THEMES[id], c = at(X, y);
    if (c === 1 && !solid(X, y - 1)) (id === 'forest' ? grass : carpet)(x, T, X, y, solid);
    if (c === 2) (id === 'forest' ? log : shelf)(x, T, X, y, at(X - 1, y) === 2, at(X + 1, y) === 2);
  }
  for (let X = Math.max(0, x0 - 1); X <= Math.min(L.w - 1, x0 + CW); X++) if (themeOf(X) === 'forest') for (let y = 1; y < SIDE_H; y++) if (solid(X, y) && !at(X, y - 1)) { decor(x, X, y, solid); break; }
  return any ? cv : null;
}
// 地面の もっと 下（たて持ちの スマホで ボタンの うしろに 見える 所）。16マスで くり返す
export function paintDeep(theme, k) {
  const T = THEMES[theme], H = 9, cv = mk(CW * k * 0.6, H * k * 0.6), x = cv.getContext('2d'); x.scale(k * 0.6, k * 0.6);
  x.fillStyle = grad(x, 0, H, [[0, T.soil[1]], [0.09, T.soil[1]], [0.16, T.soil[2]], [0.45, T.deep], [1, '#1b1220']]); x.fillRect(0, 0, CW, H);
  for (let i = 0; i < 46; i++) { const X = rnd(i, 201) * CW, Y = 0.3 + rnd(i, 202) * 7, r = 0.1 + rnd(i, 203) * 0.3; for (const d of [-CW, 0, CW]) { x.globalAlpha = 0.28 * (1 - Y / 8); x.fillStyle = '#120b14'; x.beginPath(); x.ellipse(X + d, Y + 0.07, r * 1.3, r, 0, 0, 7); x.fill(); x.fillStyle = T.stone; x.beginPath(); x.ellipse(X + d, Y, r * 1.25, r * 0.9, 0, 0, 7); x.fill(); } }
  return cv;
}
function soil(x, T, X, y, solid) {
  let d = 0; while (d < 5 && solid(X, y - 1 - d)) d++;
  x.fillStyle = T.soil[d < 1 ? 0 : 1];
  x.fillRect(X - 0.01, y - 0.01, 1.02, 1.02);
  if (d === 1) { x.fillStyle = T.soil[0]; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(X + 0.17 + i * 0.33, y, 0.16 + rnd(X * 3 + i, y) * 0.12, 0, 7); x.fill(); } }
  if (rnd(X, y + 50) > 0.55) { const px = X + 0.25 + rnd(X, y + 60) * 0.5, py = y + 0.35 + rnd(X, y + 70) * 0.4, r = 0.09 + rnd(X, y + 80) * 0.1; x.fillStyle = T.line; x.globalAlpha = 0.35; x.beginPath(); x.ellipse(px, py + 0.03, r * 1.35, r, 0, 0, 7); x.fill(); x.globalAlpha = 0.9; x.fillStyle = T.stone; x.beginPath(); x.ellipse(px, py, r * 1.25, r * 0.9, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
  side(x, T, X, y, solid);
}
function side(x, T, X, y, solid) {
  x.strokeStyle = T.line; x.lineWidth = 0.075;
  for (const [n, X1] of [[solid(X - 1, y), X], [solid(X + 1, y), X + 1]]) if (!n) { x.beginPath(); x.moveTo(X1, y); x.lineTo(X1, y + 1); x.stroke(); x.fillStyle = 'rgba(30,16,12,0.22)'; x.fillRect(X1 === X ? X : X + 0.82, y, 0.18, 1); }
}
function grass(x, T, X, y, solid) {
  const l = solid(X - 1, y) && !solid(X - 1, y - 1), r = solid(X + 1, y) && !solid(X + 1, y - 1), a = X - (l ? 0.05 : 0.1), b = X + 1 + (r ? 0.05 : 0.1);
  const blob = (dy, c, h) => { x.fillStyle = c; x.beginPath(); x.moveTo(a, y - 0.1); for (let i = 0; i <= 3; i++) { const p = a + ((b - a) * i) / 3; if (i) x.quadraticCurveTo(p - (b - a) / 6, y + h + dy + (rnd(X * 5 + i, y) - 0.5) * 0.16, p, y + h * 0.55 + dy); else x.lineTo(p, y + h * 0.55 + dy); } x.lineTo(b, y - 0.1); x.fill(); };
  blob(0.07, T.line, 0.44); blob(0, T.cap[2], 0.42); blob(-0.09, T.cap[1], 0.38); 
  x.fillStyle = T.cap[0]; x.fillRect(a, y - 0.12, b - a, 0.17);
  x.fillStyle = T.capLight; x.fillRect(a, y - 0.12, b - a, 0.06);
  x.strokeStyle = T.line; x.lineWidth = 0.06; x.beginPath(); x.moveTo(a, y - 0.14); x.lineTo(b, y - 0.14); x.stroke();
  // 草の 先
  for (let i = 0; i < 3; i++) { const p = X + 0.15 + i * 0.33 + rnd(X, i) * 0.1, h = 0.12 + rnd(X, i + 9) * 0.16; x.fillStyle = i % 2 ? T.cap[0] : T.cap[1]; x.beginPath(); x.moveTo(p - 0.07, y - 0.1); x.lineTo(p + (rnd(X, i + 3) - 0.5) * 0.14, y - 0.1 - h); x.lineTo(p + 0.07, y - 0.1); x.fill(); }
}
function log(x, T, X, y, l, r) {
  const a = X + (l ? 0 : 0.06), b = X + 1 - (r ? 0 : 0.06);
  x.fillStyle = T.line; x.beginPath(); x.roundRect?.(a - (l ? 0 : 0.05), y - 0.06, b - a + (l ? 0 : 0.05) + (r ? 0 : 0.05), 0.52, [l ? 0 : 0.2, r ? 0 : 0.2, r ? 0 : 0.2, l ? 0 : 0.2]); x.fill();
  x.fillStyle = '#a06a3e'; x.fillRect(a, y, b - a, 0.4); x.fillStyle = '#c98f56'; x.fillRect(a, y, b - a, 0.13); x.fillStyle = '#7a4c2e'; x.fillRect(a, y + 0.29, b - a, 0.11);
  x.strokeStyle = 'rgba(60,34,20,0.5)'; x.lineWidth = 0.035; x.beginPath(); x.moveTo(a, y + 0.2); x.quadraticCurveTo(X + 0.5, y + 0.16 + rnd(X, y) * 0.08, b, y + 0.2); x.stroke();
  x.fillStyle = T.cap[1]; for (let i = 0; i < 2; i++) { x.beginPath(); x.ellipse(X + 0.25 + i * 0.5, y + 0.01, 0.24, 0.1 + rnd(X, i) * 0.08, 0, 0, 7); x.fill(); } x.fillStyle = T.cap[0]; x.fillRect(a, y - 0.07, b - a, 0.08);
}
function brick(x, T, X, y, solid) {
  let d = 0; while (d < 4 && solid(X, y - 1 - d)) d++;
  x.fillStyle = T.soil[Math.min(2, d)]; x.fillRect(X - 0.01, y - 0.01, 1.02, 1.02);
  x.strokeStyle = 'rgba(28,24,48,0.55)'; x.lineWidth = 0.05; const o = y % 2 ? 0.5 : 0;
  x.beginPath(); x.moveTo(X, y + 0.5); x.lineTo(X + 1, y + 0.5); x.moveTo(X, y + 1); x.lineTo(X + 1, y + 1); x.moveTo(X + o, y); x.lineTo(X + o, y + 0.5); x.moveTo(X + 0.5 - o + 0.25, y + 0.5); x.lineTo(X + 0.5 - o + 0.25, y + 1); x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(X + o + 0.05, y + 0.05, 0.42, 0.1);
  side(x, T, X, y, solid);
}
function carpet(x, T, X, y) {
  x.fillStyle = T.line; x.fillRect(X, y - 0.13, 1, 0.44); x.fillStyle = T.cap[1]; x.fillRect(X, y - 0.08, 1, 0.32); x.fillStyle = T.cap[0]; x.fillRect(X, y - 0.08, 1, 0.12); x.fillStyle = '#ffd071'; x.fillRect(X, y + 0.15, 1, 0.07);
}
function shelf(x, T, X, y, l, r) {
  const a = X + (l ? 0 : 0.05), b = X + 1 - (r ? 0 : 0.05);
  x.fillStyle = T.line; x.fillRect(a - 0.05, y - 0.06, b - a + 0.1, 0.48); x.fillStyle = '#8f7b9c'; x.fillRect(a, y, b - a, 0.35); x.fillStyle = '#c2aecb'; x.fillRect(a, y, b - a, 0.11); x.fillStyle = '#ffd071'; x.fillRect(X + 0.42, y + 0.15, 0.16, 0.12);
  if (!l || !r) { const p = l ? b - 0.3 : a + 0.12; x.strokeStyle = '#211e35'; x.lineWidth = 0.1; x.beginPath(); x.moveTo(p + 0.1, y); x.lineTo(p + 0.1, y - 9); x.stroke(); x.strokeStyle = '#8a86a6'; x.lineWidth = 0.05; x.setLineDash([0.18, 0.12]); x.beginPath(); x.moveTo(p + 0.1, y); x.lineTo(p + 0.1, y - 9); x.stroke(); x.setLineDash([]); }
}
function decor(x, X, y, solid) {
  const q = rnd(X, 777), up = y - 0.1;
  if (!solid(X - 1, y) || !solid(X + 1, y) || solid(X - 1, y - 1) || solid(X + 1, y - 1)) return;
  if (q < 0.1) bush(x, X + 0.5, up + 0.12, 0.62, ['#4fae55', '#2f8246', '#93de6c'], X);
  else if (q < 0.26) { for (let i = 0; i < 2; i++) { const p = X + 0.3 + i * 0.4, h = 0.34 + rnd(X, i + 40) * 0.18; x.strokeStyle = '#3b9144'; x.lineWidth = 0.05; x.beginPath(); x.moveTo(p, up); x.lineTo(p, up - h); x.stroke(); x.fillStyle = ['#ffffff', '#ffd9ec', '#ffe98a', '#cfe2ff'][(X + i) & 3]; for (let k = 0; k < 5; k++) { const a = k * 1.257; x.beginPath(); x.arc(p + Math.cos(a) * 0.08, up - h + Math.sin(a) * 0.08, 0.065, 0, 7); x.fill(); } x.fillStyle = '#f2a72c'; x.beginPath(); x.arc(p, up - h, 0.05, 0, 7); x.fill(); } }
  else if (q < 0.33) { x.fillStyle = '#2f2018'; x.beginPath(); x.ellipse(X + 0.5, up - 0.3, 0.33, 0.24, 0, 0, 7); x.fill(); x.fillStyle = '#f6e6cb'; x.fillRect(X + 0.41, up - 0.26, 0.18, 0.28); x.fillStyle = '#7fb6e8'; x.beginPath(); x.ellipse(X + 0.5, up - 0.32, 0.29, 0.2, 0, Math.PI, 0); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + 0.42, up - 0.42, 0.05, 0, 7); x.arc(X + 0.6, up - 0.38, 0.04, 0, 7); x.fill(); }
  else if (q < 0.6) { for (let i = 0; i < 5; i++) { const p = X + 0.15 + i * 0.17; x.fillStyle = i % 2 ? '#58b944' : '#8be05a'; x.beginPath(); x.moveTo(p - 0.06, up); x.quadraticCurveTo(p, up - 0.3, p + (rnd(X, i + 20) - 0.5) * 0.35, up - 0.3 - rnd(X, i + 25) * 0.22); x.lineTo(p + 0.06, up); x.fill(); } }
}
