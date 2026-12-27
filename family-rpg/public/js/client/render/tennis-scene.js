// テニスの コート 5種の 色・奥の 景色・地面・観客。どれも 大きな 1まいに 1回だけ かき、動く 物（旗・火・波・雪・雲・観客）は 小さな 絵を はる
import { TAU, INK, sin, cos, cl, mix, rnd, mk, lin, ver, rad, glow, poly, ell, line, hexA, mixC, store, starPath } from './tennis-kit.js';

// court 地面 2色・line 線・out まわり 2色・edge ふち・net ネットの 白・post 柱・cloth 観客の 服・skin 影の 色あい
export const LOOK = [null,
  { sky: ['#2c6cc0', '#7ebbe8', '#f6e9c8'], court: ['#3f7f45', '#4a8d4d'], line: '#fbfff0', out: ['#79a852', '#6b9a49'], edge: '#d8c08a', net: '#ffffff', post: ['#a8713c', '#6a4020'], cloth: ['#c8483c', '#3f6fb0', '#e0a83c', '#7a4a9a', '#f0ead8', '#4a8a5a'], shade: 'rgba(30,50,60,.0)', dust: '#cfe6a0' },
  { sky: ['#38246a', '#d0506a', '#ffb45c'], court: ['#8f5a4c', '#9a6453'], line: '#fff4de', out: ['#d9a26c', '#cc935f'], edge: '#5a3440', net: '#fff2dc', post: ['#c98a4a', '#6a3a30'], cloth: ['#f06a58', '#3a8a9a', '#ffd070', '#f4efe4', '#c84a7a', '#4a5a9a'], shade: 'rgba(90,20,60,.14)', dust: '#ffd9a0' },
  { sky: ['#080a22', '#1c2350', '#4a4a86'], court: ['#403a62', '#494270'], line: '#e8dcff', out: ['#2c2a48', '#262440'], edge: '#8a7a5a', net: '#e8e0f8', post: ['#8a8398', '#3a3650'], cloth: ['#4a3a6a', '#5a4a52', '#38507a', '#6a4a3a', '#54486e', '#3a5a5a'], shade: 'rgba(10,8,50,.38)', dust: '#c8b8ff' },
  { sky: ['#0b1c4c', '#2f6ba6', '#bfe4f4'], court: ['#2f659a', '#3a72a8'], line: '#f4fdff', out: ['#d5e6f4', '#c2d8ea'], edge: '#7fc4e8', net: '#ffffff', post: ['#d6eefa', '#5a8ab8'], cloth: ['#b04a44', '#4a6a9a', '#d8b070', '#5a7a5a', '#8a5a7a', '#e8e0d4'], shade: 'rgba(20,60,130,.10)', dust: '#ffffff' },
  { sky: ['#1a3a8c', '#5c98dc', '#ffe0ae'], court: ['#39437e', '#434e8d'], line: '#ffe9a8', out: ['#d8d0c4', '#c8bfb4'], edge: '#e6bc50', net: '#fff8e0', post: ['#f2cc62', '#8a5a1c'], cloth: ['#f4efe6', '#e6bc50', '#7a8ed0', '#d8d4e8', '#c86a6a', '#9ab8e0'], shade: 'rgba(60,40,120,.06)', dust: '#fff0b8' },
];
const P3 = (V, l) => l.map((p) => V.pt(p[0], p[1], p[2] || 0));

// ───── 奥の 景色（画面の 上から L の 線まで）─────
const cloud = (x, X, Y, s, c, lo) => { for (const [a, b, r] of [[-1.7, 0.1, 0.7], [-0.8, -0.35, 1], [0.3, -0.55, 1.15], [1.3, -0.05, 0.8]]) ell(x, X + a * s, Y + b * s, r * s, r * s * 0.8, lo); for (const [a, b, r] of [[-1.7, 0, 0.62], [-0.8, -0.5, 0.92], [0.3, -0.7, 1.05], [1.3, -0.18, 0.7]]) ell(x, X + a * s - s * 0.05, Y + b * s - s * 0.06, r * s, r * s * 0.72, c); };
const ridge = (x, w, y, h, f, c) => { x.beginPath(); x.moveTo(-9, y + h); for (let X = -9; X <= w + 9; X += 3) x.lineTo(X, y - f(X / w) * h); x.lineTo(w + 9, y + h); x.closePath(); x.fillStyle = c; x.fill(); };
const tree = (x, X, Y, s, c, hi) => { x.fillStyle = '#5a402c'; x.fillRect(X - s * 0.09, Y - s * 0.5, s * 0.18, s * 0.5); for (const [a, b, r] of [[-0.32, -0.62, 0.34], [0.32, -0.62, 0.34], [0, -0.95, 0.42]]) ell(x, X + a * s, Y + b * s, r * s, r * s, c); for (const [a, b, r] of [[-0.36, -0.72, 0.2], [-0.06, -1.08, 0.26]]) ell(x, X + a * s, Y + b * s, r * s, r * s, hi); };
const pine = (x, X, Y, s, c, snow) => { x.fillStyle = '#4a3a38'; x.fillRect(X - s * 0.06, Y - s * 0.2, s * 0.12, s * 0.2); for (const [b, w, h] of [[0.14, 0.42, 0.5], [0.42, 0.34, 0.48], [0.72, 0.24, 0.46]]) { poly(x, [[X - w * s, Y - b * s], [X, Y - (b + h) * s], [X + w * s, Y - b * s]], c); if (snow) poly(x, [[X - w * s * 0.62, Y - (b + h * 0.38) * s], [X, Y - (b + h) * s], [X + w * s * 0.4, Y - (b + h * 0.6) * s], [X - w * s * 0.1, Y - (b + h * 0.44) * s]], snow); } };
const house = (x, X, Y, s, wall, roof, lit) => { poly(x, [[X - 0.6 * s, Y], [X - 0.6 * s, Y - 0.62 * s], [X + 0.6 * s, Y - 0.62 * s], [X + 0.6 * s, Y]], wall); x.fillStyle = 'rgba(40,20,40,.22)'; x.fillRect(X + 0.12 * s, Y - 0.62 * s, 0.48 * s, 0.62 * s); poly(x, [[X - 0.78 * s, Y - 0.56 * s], [X - 0.1 * s, Y - 1.18 * s], [X + 0.12 * s, Y - 1.18 * s], [X + 0.78 * s, Y - 0.56 * s]], roof); poly(x, [[X + 0.02 * s, Y - 1.18 * s], [X + 0.12 * s, Y - 1.18 * s], [X + 0.78 * s, Y - 0.56 * s], [X + 0.12 * s, Y - 0.56 * s]], 'rgba(40,10,30,.25)'); x.fillStyle = lit; x.fillRect(X - 0.4 * s, Y - 0.42 * s, 0.2 * s, 0.2 * s); x.fillStyle = '#5a3a28'; x.fillRect(X - 0.06 * s, Y - 0.36 * s, 0.2 * s, 0.36 * s); };
const column = (x, X, Y, w, h, c, lo, hi, broken) => { const g = lin(x, X - w / 2, 0, X + w / 2, 0, hi, c, lo); x.fillStyle = g; const top = Y - h; if (broken) poly(x, [[X - w / 2, Y], [X - w / 2, top + w * 0.5], [X - w * 0.2, top], [X + w * 0.1, top + w * 0.7], [X + w / 2, top + w * 0.3], [X + w / 2, Y]], g); else { x.fillRect(X - w / 2, top, w, h); x.fillRect(X - w * 0.75, top - w * 0.35, w * 1.5, w * 0.4); } x.fillRect(X - w * 0.75, Y - w * 0.35, w * 1.5, w * 0.4); x.fillStyle = hexA(lo, 0.5); for (const a of [-0.22, 0.05, 0.3]) x.fillRect(X + a * w, top + w * 0.8, w * 0.07, h - w * 1.2); };

const BACK = [null,
  (x, w, L, u) => { // 草原の村
    const y = L - u * 2.2; x.globalAlpha = 0.95; for (const [a, b, s] of [[0.1, 0.3, 1.1], [0.36, 0.16, 0.8], [0.7, 0.34, 1.3], [0.95, 0.12, 0.9]]) cloud(x, w * a, y * b, u * s, '#ffffff', '#c9dcec'); x.globalAlpha = 1;
    ridge(x, w, y + u * 0.7, u * 2.6, (q) => 0.55 + 0.35 * sin(q * 7 + 1) + 0.12 * sin(q * 17), '#8fb3cf'); ridge(x, w, y + u * 1.1, u * 2, (q) => 0.5 + 0.32 * sin(q * 9 + 3.4) + 0.08 * sin(q * 23), '#7fae9a'); ridge(x, w, y + u * 1.5, u * 1.3, (q) => 0.5 + 0.4 * sin(q * 6 + 5.2), '#6fa35c');
    for (const [a, s, q] of [[0.08, 1.5, 0], [0.2, 1.25, 1], [0.78, 1.3, 1], [0.9, 1.6, 2]]) house(x, w * a, y + u * (1.7 + s * 0.12), u * s, ['#f2e2c0', '#e8d4b4', '#efe6d4'][q], ['#c4553c', '#4a6e9c', '#b0683a'][q], '#ffe9a0');
    for (let i = 0; i < 22; i++) { const X = w * ((i + rnd(i, 1)) / 22), c = Math.abs(X / w - 0.5); if (c > 0.16) tree(x, X, L - u * (0.3 + rnd(i, 2) * 0.5), u * (1.1 + rnd(i, 3) * 0.7), i % 3 ? '#3f7a44' : '#4d8a42', i % 3 ? '#66a452' : '#86b856'); }
    x.fillStyle = '#6fa04c'; x.fillRect(0, L - u * 0.42, w, u * 0.6);
    x.strokeStyle = '#6a452a'; x.lineCap = 'round'; for (let X = 0; X < w + u; X += u * 0.8) line(x, [[X, L], [X, L - u * 0.75]], '#8a5e38', u * 0.13); for (const b of [0.28, 0.56]) line(x, [[0, L - u * b], [w, L - u * b]], '#a4733f', u * 0.1);
  },
  (x, w, L, u) => { // 夕方の 海
    const y = L - u * 1.7, X = w * 0.5, Y = y - u * 0.7; glow(x, X, Y, u * 7, 'rgba(255,190,90,.75)'); ell(x, X, Y, u * 1.7, u * 1.7, ver(x, Y - u * 1.7, Y + u * 1.7, '#fff6c8', '#ffc05c')); for (const [a, b, s] of [[0.13, 0.5, 1], [0.84, 0.36, 1.2], [0.3, 0.2, 0.7], [0.62, 0.1, 0.8]]) cloud(x, w * a, y * b, u * s, '#ffb08a', '#a84a78');
    x.fillStyle = ver(x, y, L, '#e07a62', '#7a3f78', '#3c2f6c'); x.fillRect(0, y, w, L - y + 2); poly(x, [[X - u * 0.6, y], [X + u * 0.6, y], [X + u * 2.6, L], [X - u * 2.6, L]], 'rgba(255,214,130,.45)');
    ridge(x, w, y + u * 0.02, u * 1.4, (q) => Math.max(0, 0.9 - q * 4.2) + 0.04 * sin(q * 60), '#4c2a56'); const lx = w * 0.09, ly = y - u * 0.75; poly(x, [[lx - u * 0.24, ly], [lx - u * 0.16, ly - u * 1.6], [lx + u * 0.16, ly - u * 1.6], [lx + u * 0.24, ly]], '#f4e4d8'); poly(x, [[lx - u * 0.21, ly - u * 0.5], [lx - u * 0.19, ly - u * 0.95], [lx + u * 0.19, ly - u * 0.95], [lx + u * 0.21, ly - u * 0.5]], '#c8483c'); x.fillStyle = '#ffeaa0'; x.fillRect(lx - u * 0.15, ly - u * 1.85, u * 0.3, u * 0.28); poly(x, [[lx - u * 0.24, ly - u * 1.82], [lx, ly - u * 2.2], [lx + u * 0.24, ly - u * 1.82]], '#8a2f3c');
    for (const [a, s] of [[0.72, 0.9], [0.9, 0.6]]) { const bx = w * a, by = y + u * 0.35 * s + u * 0.1; poly(x, [[bx - u * s, by - u * 0.2 * s], [bx + u * s, by - u * 0.2 * s], [bx + u * 0.7 * s, by + u * 0.12 * s], [bx - u * 0.7 * s, by + u * 0.12 * s]], '#3a2440'); poly(x, [[bx + u * 0.05 * s, by - u * 0.25 * s], [bx + u * 0.05 * s, by - u * 1.7 * s], [bx + u * 0.85 * s, by - u * 0.35 * s]], '#f6d8b8'); poly(x, [[bx - u * 0.05 * s, by - u * 0.25 * s], [bx - u * 0.05 * s, by - u * 1.5 * s], [bx - u * 0.6 * s, by - u * 0.35 * s]], '#e8b898'); }
    x.fillStyle = '#c98a58'; x.fillRect(0, L - u * 0.3, w, u * 0.5);
  },
  (x, w, L, u) => { // 夜の 遺跡
    for (let i = 0; i < 70; i++) ell(x, rnd(i, 1) * w, rnd(i, 2) * L * 0.8, u * 0.03 * (0.6 + rnd(i, 4)), u * 0.03 * (0.6 + rnd(i, 4)), `rgba(255,255,235,${0.35 + rnd(i, 3) * 0.6})`);
    const X = w * 0.5, Y = L * 0.4; glow(x, X, Y, u * 6, 'rgba(170,180,255,.5)'); ell(x, X, Y, u * 1.9, u * 1.9, ver(x, Y - u * 2, Y + u * 2, '#fffbe4', '#d6d2ee')); for (const [a, b, r] of [[-0.6, -0.4, 0.36], [0.5, 0.3, 0.5], [0.1, -0.9, 0.24], [-0.4, 0.8, 0.28]]) ell(x, X + a * u, Y + b * u, r * u, r * u, 'rgba(150,146,190,.35)');
    ridge(x, w, L - u * 1.2, u * 1.6, (q) => 0.5 + 0.4 * sin(q * 8 + 2), '#232850'); const c = ['#3c3c66', '#23234a', '#6e70a6'];
    for (const [a, s] of [[0.14, 1], [0.86, 1]]) { const ax = w * a, aw = u * 1.7 * s, ah = u * 3.4 * s; for (const d of [-1, 1]) column(x, ax + d * aw * 0.7, L - u * 0.2, u * 0.55, ah, c[0], c[1], c[2]); x.fillStyle = c[0]; x.fillRect(ax - aw * 1.05, L - ah - u * 0.75, aw * 2.1, u * 0.5); x.fillStyle = c[2]; x.fillRect(ax - aw * 1.05, L - ah - u * 0.75, aw * 2.1, u * 0.1); poly(x, [[ax - aw * 1.05, L - ah - u * 0.78], [ax, L - ah - u * 1.5], [ax + aw * 1.05, L - ah - u * 0.78]], '#32325a'); starPath(x, ax, L - ah - u * 1.05, u * 0.2, 0.5, 6); x.fillStyle = '#8a86c0'; x.fill(); }
    for (const [a, h, b] of [[0.31, 1.7, 1], [0.69, 2.1, 1], [0.02, 2.8, 0], [0.98, 2.5, 1]]) column(x, w * a, L - u * 0.15, u * 0.5, u * h, c[0], c[1], c[2], b);
    x.fillStyle = '#26264a'; x.fillRect(0, L - u * 0.55, w, u * 0.7); for (let i = 0; i < w / u; i++) { x.fillStyle = ['#33335c', '#2d2d54', '#3a3a64'][Math.floor(rnd(i, 7) * 3)]; x.fillRect(i * u + 1, L - u * 0.55, u - 2, u * 0.32); }
  },
  (x, w, L, u) => { // 氷の 山
    for (let i = 0; i < 40; i++) ell(x, rnd(i, 1) * w, rnd(i, 2) * L * 0.45, u * 0.03, u * 0.03, 'rgba(255,255,255,.7)');
    for (let k = 0; k < 2; k++) for (let X = 0; X < w; X += 2) { const y = L * (0.16 + k * 0.1) + sin(X / w * 9 + k * 2) * u * 0.5; x.fillStyle = ver(x, y, y + u * 2.4, ['rgba(120,255,214,.05)', 'rgba(150,200,255,.05)'][k], 'rgba(120,255,214,0)'); x.fillRect(X, y, 2, u * 2.4); }
    const pk = (X, h, W, c, s) => { const b = L - u * 0.6, t = b - h; poly(x, [[X - W, b], [X - W * 0.42, t + h * 0.4], [X - W * 0.2, t + h * 0.34], [X, t], [X + W * 0.24, t + h * 0.3], [X + W * 0.5, t + h * 0.55], [X + W, b]], c); poly(x, [[X, t], [X + W * 0.24, t + h * 0.3], [X + W * 0.5, t + h * 0.55], [X + W, b], [X + W * 0.1, b], [X + W * 0.02, t + h * 0.5]], 'rgba(20,50,110,.34)'); poly(x, [[X, t], [X - W * 0.2, t + h * 0.34], [X - W * 0.34, t + h * 0.4], [X - W * 0.22, t + h * 0.46], [X - W * 0.14, t + h * 0.4], [X - W * 0.04, t + h * 0.54], [X + W * 0.05, t + h * 0.36], [X + W * 0.13, t + h * 0.44], [X + W * 0.2, t + h * 0.27]], s); };
    pk(w * 0.24, u * 5, u * 4.4, '#6f9cc6', '#e6f4fc'); pk(w * 0.8, u * 5.6, u * 4.6, '#6a96c2', '#eaf6fd'); pk(w * 0.52, u * 4, u * 4, '#86b2d6', '#f4fbff'); pk(w * 0.02, u * 3.4, u * 3, '#5d8ab6', '#dfeefa'); pk(w * 0.99, u * 3, u * 3, '#5d8ab6', '#dfeefa');
    ridge(x, w, L - u * 0.7, u * 0.8, (q) => 0.4 + 0.3 * sin(q * 10), '#a8c8e0'); for (let i = 0; i < 20; i++) { const X = w * ((i + rnd(i, 1)) / 20); if (Math.abs(X / w - 0.5) > 0.17) pine(x, X, L - u * (0.2 + rnd(i, 2) * 0.35), u * (1.2 + rnd(i, 3) * 0.8), '#2f6474', '#eef8ff'); }
    x.fillStyle = '#dceaf6'; x.fillRect(0, L - u * 0.35, w, u * 0.6);
    for (const [a, h] of [[0.27, 1.8], [0.73, 2.1], [0.05, 2.4], [0.95, 2]]) { const X = w * a; poly(x, [[X - u * 0.45, L], [X - u * 0.3, L - u * h * 0.7], [X, L - u * h], [X + u * 0.34, L - u * h * 0.62], [X + u * 0.45, L]], '#7fcdf0'); poly(x, [[X - u * 0.2, L - u * 0.1], [X - u * 0.16, L - u * h * 0.66], [X, L - u * h * 0.94], [X, L - u * 0.1]], '#e4f8ff'); poly(x, [[X + u * 0.12, L], [X + u * 0.1, L - u * h * 0.7], [X + u * 0.34, L - u * h * 0.62], [X + u * 0.45, L]], '#4a95c8'); }
  },
  (x, w, L, u) => { // 雲の 上の 闘技場
    glow(x, w * 0.5, L * 0.62, u * 8, 'rgba(255,226,150,.6)'); for (const [a, b, s] of [[0.12, 0.5, 1.4], [0.88, 0.42, 1.5], [0.32, 0.76, 1.5], [0.7, 0.78, 1.7], [0.5, 0.86, 1.6], [0.02, 0.84, 1.6], [0.98, 0.84, 1.6]]) cloud(x, w * a, L * b, u * s, '#fffaf0', '#c8cce8');
    for (const [a, b, s] of [[0.24, 0.3, 0.9], [0.8, 0.2, 0.7]]) { const X = w * a, Y = L * b; poly(x, [[X - u * 1.5 * s, Y], [X + u * 1.5 * s, Y], [X + u * 0.8 * s, Y + u * 0.8 * s], [X + u * 0.1 * s, Y + u * 1.6 * s], [X - u * 0.7 * s, Y + u * 0.9 * s]], '#8a7f9a'); poly(x, [[X + u * 0.2 * s, Y], [X + u * 1.5 * s, Y], [X + u * 0.8 * s, Y + u * 0.8 * s], [X + u * 0.1 * s, Y + u * 1.6 * s]], '#6a6284'); ell(x, X, Y, u * 1.5 * s, u * 0.24 * s, '#8fbc70'); column(x, X - u * 0.5 * s, Y, u * 0.24 * s, u * 1.1 * s, '#ece6da', '#a8a0b4', '#ffffff'); column(x, X + u * 0.4 * s, Y, u * 0.24 * s, u * 0.8 * s, '#ece6da', '#a8a0b4', '#ffffff', 1); }
    const y = L - u * 0.7; for (let i = 0; i <= 10; i++) { const X = w * (i / 10), k = Math.abs(i - 5) / 5, h = u * (2.4 + k * 1.5); if (i === 5) continue; column(x, X, y + u * 0.4, u * 0.42, h, '#e2dace', '#988fa8', '#fffdf6'); }
    for (let i = 0; i < 10; i++) { if (i === 4 || i === 5) continue; const a = w * (i / 10), b = w * ((i + 1) / 10), ka = Math.abs(i - 5) / 5, kb = Math.abs(i + 1 - 5) / 5, ya = y + u * 0.4 - u * (2.4 + ka * 1.5), yb = y + u * 0.4 - u * (2.4 + kb * 1.5); poly(x, [[a - u * 0.3, ya - u * 0.5], [b + u * 0.3, yb - u * 0.5], [b + u * 0.3, yb - u * 0.12], [a - u * 0.3, ya - u * 0.12]], '#f2eadc'); poly(x, [[a - u * 0.3, ya - u * 0.6], [b + u * 0.3, yb - u * 0.6], [b + u * 0.3, yb - u * 0.46], [a - u * 0.3, ya - u * 0.46]], '#e6bc50'); }
    x.fillStyle = ver(x, y, L, '#efe7da', '#b8aebc'); x.fillRect(0, y, w, u); x.fillStyle = '#e6bc50'; x.fillRect(0, y, w, u * 0.12); x.fillStyle = 'rgba(110,96,130,.4)'; for (let i = 0; i < w / u / 1.2; i++) x.fillRect(i * u * 1.2, y + u * 0.12, 1.5, u);
  },
];

// ───── 地面 ─────
// 1ますの 四角（コートの 上の もよう）
const cell = (x, V, a, b, c, d, col) => poly(x, P3(V, [[a, b], [c, b], [c, d], [a, d]]), col);
function ground(x, V, star, L) {
  const C = LOOK[star], { w, h } = V, big = 34, yB = 15.6;
  x.fillStyle = ver(x, L, h, C.out[1], C.out[0]); x.fillRect(0, L - 1, w, h - L + 1);
  // まわりの 地面
  if (star === 1) { for (let y = -13; y < yB; y += 2) cell(x, V, -big, y, big, y + 1, 'rgba(255,255,220,.06)'); for (let i = 0; i < 240; i++) { const [X, Y, u] = V.pt((rnd(i, 1) - 0.5) * 40, -14 + rnd(i, 2) * 29); x.strokeStyle = i % 2 ? 'rgba(50,90,40,.55)' : 'rgba(180,210,110,.6)'; x.lineWidth = u * 0.05; for (const d of [-0.1, 0, 0.1]) { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + d * u, Y - u * 0.18); x.stroke(); } if (i % 9 === 0) ell(x, X, Y - u * 0.2, u * 0.07, u * 0.07, ['#fff4c0', '#ffb0b8', '#ffffff'][i % 3]); } }
  if (star === 2) for (let i = 0; i < 150; i++) { const [X, Y, u] = V.pt((rnd(i, 1) - 0.5) * 40, -14 + rnd(i, 2) * 29); if (i % 3) { x.strokeStyle = 'rgba(140,84,60,.28)'; x.lineWidth = u * 0.05; x.beginPath(); x.moveTo(X - u * 0.8, Y); x.quadraticCurveTo(X, Y - u * 0.16, X + u * 0.8, Y); x.stroke(); } else ell(x, X, Y, u * 0.09, u * 0.06, ['#ffe8c8', '#e8a088', '#9a6a58'][i % 7 % 3]); }
  if (star === 3) for (let y = -17; y < yB; y += 1.5) for (let a = -18; a < 18; a += 2) { const o = (Math.round(y / 1.5) & 1) * 1, r = rnd(a, y); cell(x, V, a + o + 0.04, y + 0.04, a + o + 1.96, y + 1.46, r < 0.16 ? '#3a4a4a' : mixC('#24223c', '#3a3858', r)); }
  if (star === 4) for (let i = 0; i < 130; i++) { const [X, Y, u] = V.pt((rnd(i, 1) - 0.5) * 40, -14 + rnd(i, 2) * 29); ell(x, X, Y, u * (0.4 + rnd(i, 3) * 1.2), u * (0.1 + rnd(i, 4) * 0.12), i % 2 ? 'rgba(255,255,255,.6)' : 'rgba(130,170,210,.24)'); }
  if (star === 5) { // 台の 外は 雲の 海
    x.fillStyle = ver(x, L, h, '#8fb0e4', '#4f7cc8'); x.fillRect(0, L, w, h - L); for (let i = 0; i < 46; i++) { const y = 15 - i * 0.66, [, Y, u] = V.pt(0, y), sd = i % 2 ? 1 : -1, X = V.cx + sd * u * (9 + rnd(i, 1) * 7); cloud(x, X, Y, u * (0.9 + rnd(i, 2) * 0.7), i % 3 ? '#f4f4ff' : '#ffeedd', '#b0bce4'); }
    const e = [[-8, -17], [8, -17], [8, 15.8], [-8, 15.8]]; poly(x, P3(V, [[-8, -17], [-8, 15.8], [-8, 15.8, -1.2], [-8, -17, -1.2]]), '#8a8098'); poly(x, P3(V, [[8, -17], [8, 15.8], [8, 15.8, -1.2], [8, -17, -1.2]]), '#8a8098'); poly(x, P3(V, e), '#cfc6ba');
    for (let y = -18; y < 15; y += 2) for (let a = -8; a < 8; a += 2) cell(x, V, a + 0.05, y + 0.05, a + 1.95, Math.min(15.7, y + 1.95), mixC('#c4bab2', '#e4dccf', rnd(a, y)));
    for (const s of [-1, 1]) { cell(x, V, s * 7.4, -17, s * 7.7, 15.8, '#d8aa44'); }
  }
  // コートの 台と 地面
  cell(x, V, -5.9, -12.1, 5.9, 12.1, mixC(C.court[0], '#08061a', star === 5 ? 0.3 : 0.22)); poly(x, P3(V, [[-5.9, -12.1], [5.9, -12.1], [5.9, -12.1, -0.2], [-5.9, -12.1, -0.2]]), 'rgba(10,6,20,.35)');
  x.strokeStyle = C.edge; x.lineWidth = V.k * 0.09; x.lineJoin = 'round'; poly(x, P3(V, [[-5.9, -12.1], [5.9, -12.1], [5.9, 12.1], [-5.9, 12.1]])); x.stroke();
  x.save(); poly(x, P3(V, [[-5.9, -12.1], [5.9, -12.1], [5.9, 12.1], [-5.9, 12.1]])); x.clip();
  if (star === 1) for (let i = -12; i < 13; i++) cell(x, V, -5.9, i, 5.9, i + 1, C.court[i & 1]);
  if (star === 2) { cell(x, V, -5.9, -12.1, 5.9, 12.1, C.court[0]); for (let i = 0; i < 60; i++) { const y = -12 + i * 0.41, l = []; for (let a = -6; a <= 6; a += 0.75) l.push(V.pt(a, y + sin(a * 1.4 + i * 0.9) * 0.12)); line(x, l, i % 2 ? 'rgba(255,210,160,.12)' : 'rgba(60,20,40,.14)', V.k * 0.06); } }
  if (star === 3) for (let y = -12; y < 12; y++) for (let a = -6; a < 6; a++) { const r = rnd(a + 40, y); cell(x, V, a + 0.025, y + 0.025, a + 0.975, y + 0.975, mixC('#3b355c', '#514a7a', r)); if (r > 0.9) line(x, P3(V, [[a + 0.2, y + 0.9], [a + 0.5, y + 0.5], [a + 0.4, y + 0.2], [a + 0.8, y]]), 'rgba(16,12,36,.6)', V.k * 0.04); }
  if (star === 4) { cell(x, V, -5.9, -12.1, 5.9, 12.1, ver(x, V.pt(0, 12)[1], V.pt(0, -12)[1], '#4b88ba', '#2c5f94')); for (let i = 0; i < 26; i++) { const a = (rnd(i, 1) - 0.5) * 12, y = (rnd(i, 2) - 0.5) * 24, s = 0.6 + rnd(i, 3) * 1.4; line(x, P3(V, [[a - s, y - s * 0.7], [a, y], [a + s * 0.5, y + s * 0.2], [a + s, y + s]]), 'rgba(200,236,255,.22)', V.k * 0.035); if (i % 3 === 0) line(x, P3(V, [[a, y], [a + s * 0.2, y - s * 0.8]]), 'rgba(200,236,255,.2)', V.k * 0.03); } for (let i = -3; i < 4; i++) cell(x, V, i * 2.4 - 0.5, -12, i * 2.4 + 0.1, 12, 'rgba(255,255,255,.035)'); }
  if (star === 5) { for (let y = -12; y < 12; y += 2) for (let a = -6; a < 6; a += 2) cell(x, V, a + 0.03, y + 0.03, a + 1.97, y + 1.97, mixC(C.court[0], C.court[1], rnd(a, y + 3) * 1.3 > 1 ? 1 : rnd(a, y + 3))); const ring = (r0, col, lw) => { const l = []; for (let i = 0; i <= 48; i++) l.push(V.pt(cos(i / 48 * TAU) * r0, sin(i / 48 * TAU) * r0)); line(x, l, col, lw * V.k); }; ring(4.2, 'rgba(255,220,130,.28)', 0.09); ring(3.8, 'rgba(255,220,130,.2)', 0.05); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; poly(x, P3(V, [[cos(a - 0.1) * 1.6, sin(a - 0.1) * 1.6], [cos(a) * 3.7, sin(a) * 3.7], [cos(a + 0.1) * 1.6, sin(a + 0.1) * 1.6]]), 'rgba(255,220,130,.13)'); } }
  x.restore();
  // 線
  const lw = (l, wd = 0.1) => { const [[a, b], [c, d]] = l; if (a === c) cell(x, V, a - wd / 2, b, a + wd / 2, d, C.line); else cell(x, V, a, b - wd * 0.8, c, b + wd * 0.8, C.line); };
  x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2; for (const l of [[[-5, -11], [5, -11]], [[-5, 11], [5, 11]], [[-5, 6], [5, 6]], [[-5, -6], [5, -6]], [[-5, -11], [-5, 11]], [[5, -11], [5, 11]], [[0, -6], [0, 6]], [[0, -11], [0, -10.6]], [[0, 10.6], [0, 11]]]) lw(l); x.restore();
  // 全体の 光と かげ
  x.fillStyle = C.shade; x.fillRect(0, L, w, h - L); if (star === 3) { for (const [a, y] of TORCH) { const [X, Y, u] = V.pt(a, y); glow(x, X, Y, u * 4.4, 'rgba(255,140,50,.42)'); } const [X, Y, u] = V.pt(0, 0); glow(x, X, Y, u * 8, 'rgba(140,150,255,.16)'); }
  if (star === 2) { const [X, Y] = V.pt(0, 14); x.fillStyle = rad(x, X, Y, h * 0.5, 'rgba(255,190,110,.34)', 'rgba(255,170,90,0)'); x.fillRect(0, L, w, h); }
  if (star === 1) { const g = lin(x, 0, L, w, h, 'rgba(255,250,200,.16)', 'rgba(255,250,200,0)', 'rgba(10,40,40,.16)'); x.fillStyle = g; x.fillRect(0, L, w, h); }
}
const TORCH = [[-6.7, 11], [6.7, 11], [-6.7, 4], [6.7, 4], [-6.7, -4], [6.7, -4]];

// ───── 観客（1人 2コマ: 立つ・手を 上げる）─────
const kept = store(90);
function person(star, i, f) {
  return kept(`p${star}|${i}|${f}`, 64, 84, (x) => {
    const C = LOOK[star], cloth = C.cloth[i % 6], skin = ['#f2c8a0', '#e0aa80', '#c88a60'][i % 3], hair = ['#3a2430', '#7a4a2c', '#c8a060', '#8a8494', '#5a2a2a', '#2a3048'][(i * 5 + 1) % 6], o = 'rgba(30,16,36,.85)';
    x.lineWidth = 3; x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = o; const g = (c) => { x.fillStyle = c; x.fill(); x.stroke(); };
    if (f) for (const s of [-1, 1]) { line(x, [[32 + s * 14, 52], [32 + s * 22, 24]], o, 11); line(x, [[32 + s * 14, 52], [32 + s * 22, 24]], cloth, 7); ell(x, 32 + s * 22.5, 20, 4.6, 4.6, skin); x.strokeStyle = o; x.lineWidth = 3; x.stroke(); }
    x.beginPath(); x.moveTo(12, 84); x.quadraticCurveTo(12, 46, 32, 46); x.quadraticCurveTo(52, 46, 52, 84); g(lin(x, 12, 0, 54, 0, mixC(cloth, '#ffffff', 0.18), cloth, mixC(cloth, '#1a1030', 0.35)));
    ell(x, 32, 32, 15, 16); g(skin); x.beginPath(); x.moveTo(17, 34); x.quadraticCurveTo(14, 13, 32, 13); x.quadraticCurveTo(50, 13, 47, 34); x.quadraticCurveTo(44, 24, 32, 25); x.quadraticCurveTo(20, 24, 17, 34); g(hair);
    for (const s of [-1, 1]) ell(x, 32 + s * 6, 34, 1.7, 2.6, '#2a1a2c'); if (f) ell(x, 32, 41, 3, 2.6, '#7a2a34'); else { x.lineWidth = 1.8; x.beginPath(); x.arc(32, 38, 3.4, 0.3, 2.8); x.stroke(); } x.lineWidth = 3;
    if (star === 1 && i % 3 === 0) { ell(x, 32, 18, 21, 5.4); g('#e6c070'); x.beginPath(); x.ellipse(32, 17, 12, 11, 0, Math.PI, TAU); g('#f0d088'); }
    if (star === 2 && i % 3 === 1) { x.beginPath(); x.moveTo(17, 25); x.quadraticCurveTo(32, 14, 47, 25); g('#fff2d8'); }
    if (star === 3) { x.beginPath(); x.moveTo(15, 48); x.quadraticCurveTo(8, 10, 32, 8); x.quadraticCurveTo(56, 10, 49, 48); x.quadraticCurveTo(47, 22, 32, 21); x.quadraticCurveTo(17, 22, 15, 48); g(mixC(cloth, '#1a1236', 0.3)); }
    if (star === 4) { x.lineWidth = 9; x.strokeStyle = o; x.beginPath(); x.arc(32, 32, 18, 2.5, 0.65); x.stroke(); x.lineWidth = 6; x.strokeStyle = '#f6f2ec'; x.stroke(); }
    if (star === 5) { x.lineWidth = 3; line(x, [[19, 23], [32, 18], [45, 23]], '#f0c850', 4); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = ver(x, 10, 84, 'rgba(24,14,52,.10)', 'rgba(24,14,52,.42)'); x.fillRect(0, 0, 64, 84); // コートより 目立たない ように
  });
}
// 席: 横（左右）と 奥。[x, y, z, 番号]
const SEATS = (() => { const l = []; for (let i = 0; i < 11; i++) for (const s of [-1, 1]) for (const r of [0, 1]) { if (rnd(i * 2 + r, s + 5) < 0.14) continue; l.push([s * (7.5 + r * 1.35 + rnd(i, r) * 0.3), 11.4 - i * 2.15 - r * 0.6, r * 0.55, l.length]); } for (let i = 0; i < 6; i++) for (const s of [-1, 1]) l.push([s * (4.6 + i * 1.25), 13.6 + (i % 2) * 0.45, 0.25, l.length]); return l.sort((a, b) => b[1] - a[1]); })();
function stands(x, V, star) { // だん（横の 席）
  const c = [null, ['#a8794a', '#7a5230'], ['#b07a5a', '#7a4a4a'], ['#4a4670', '#2c2a4c'], ['#b8d6ea', '#7fa8cc'], ['#f0e8da', '#a89cb4']][star];
  for (const s of [-1, 1]) for (const r of [0, 1]) { const a = s * (6.95 + r * 1.35), b = s * (8.2 + r * 1.35), z = r * 0.55, y0 = -12.4, y1 = 12.2; poly(x, P3(V, [[a, y0, z - 0.55], [a, y1, z - 0.55], [a, y1, z], [a, y0, z]]), c[1]); poly(x, P3(V, [[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]]), c[0]); for (let i = 0; i < 13; i++) line(x, P3(V, [[a, y0 + i * 1.95, z], [b, y0 + i * 1.95, z]]), 'rgba(20,10,30,.22)', V.k * 0.04); line(x, P3(V, [[a + s * 0.62, y0, z], [a + s * 0.62, y1, z]]), 'rgba(20,10,30,.16)', V.k * 0.04); line(x, P3(V, [[a, y0, z], [a, y1, z]]), star === 5 ? '#e6bc50' : mixC(c[0], '#ffffff', 0.3), V.k * 0.06); }
}
// 奥から 手前へ。だれが いつ 手を 上げるか … t から きまる
export function crowd(ctx, V, star, t, cheer = 0) {
  for (const [a, y, z, i] of SEATS) { const [X, Y, u] = V.pt(a, y, z); if (X < -u || X > V.w + u || Y > V.h + u * 1.5) continue; const w = sin(t / 900 + i * 1.7) + sin(t / 2300 + i * 0.6), up = w > 1.25 - cheer * 1.6 ? 1 : 0, hop = up ? Math.abs(sin(t / 130 + i)) * 0.1 : Math.max(0, sin(t / 700 + i)) * 0.03, k = u * 1.5; ctx.drawImage(person(star, i % 12, up), X - k * 0.38, Y - k + 0.0 - hop * u, k * 0.762, k); }
}

// ───── 1まいの 下絵 ─────
export function paintBase(V, star, d) {
  const c = mk(V.w * d, V.h * d), x = c.getContext('2d', { alpha: false }), L = V.pt(0, 15)[1], u = V.pt(0, 15)[2], C = LOOK[star]; x.setTransform(d, 0, 0, d, 0, 0);
  x.fillStyle = ver(x, 0, L, ...C.sky); x.fillRect(0, 0, V.w, L + 1); BACK[star](x, V.w, L, Math.max(u, Math.min(V.w / 26, L / 7))); ground(x, V, star, L); stands(x, V, star);
  return c;
}
export { TORCH, cloud };
