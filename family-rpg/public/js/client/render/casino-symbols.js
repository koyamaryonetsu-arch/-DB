// 第141回 A組: スロットの 絵がら（7・BAR・星・ベル・チェリー）と、地図に 立つ スロット台の こまかい 絵
//   もとは 64×64 の ますめで かき、SYM_K ばいの こまかさ（ぷるりんの こまかい 絵と おなじ くらい）。1回だけ かく
import { cv, rr, lin, rad, star, outlined, once } from './room-casino-art.js';

export const SYM_K = 3;
const gold = (x, y0, y1) => lin(x, 0, y0, 0, y1, '#fff6c0', '#ffd84a', '#f0a82a', '#b8741a');

const DRAW = {
  seven(x) {
    const path = () => {
      x.beginPath();
      x.moveTo(8, 9); x.lineTo(56, 9); x.lineTo(56, 21);
      x.bezierCurveTo(45, 31, 38, 43, 36, 57); x.lineTo(19, 57);
      x.bezierCurveTo(20, 43, 27, 33, 37, 24); x.lineTo(18, 24);
      x.bezierCurveTo(16, 25, 16, 28, 16, 31); x.lineTo(8, 31); x.closePath();
    };
    x.lineJoin = 'round';
    path(); x.lineWidth = 7; x.strokeStyle = gold(x, 6, 60); x.stroke(); x.fillStyle = '#b8741a'; x.fill(); // 金の ふち
    path(); x.lineWidth = 2; x.strokeStyle = '#7a1020'; x.stroke();
    x.fillStyle = lin(x, 0, 9, 0, 57, '#ff8a7a', '#f0384a', '#d01c34', '#8e0f26'); x.fill();
    x.save(); path(); x.clip();
    x.fillStyle = 'rgba(255, 255, 255, 0.75)'; rr(x, 11, 11, 42, 4.4, 2.2); x.fill();
    x.fillStyle = 'rgba(255, 255, 255, 0.28)'; x.beginPath(); x.moveTo(41, 24); x.bezierCurveTo(30, 34, 25, 44, 24, 56); x.lineTo(20, 56); x.bezierCurveTo(21, 43, 28, 33, 37, 24); x.fill();
    x.fillStyle = 'rgba(90, 0, 24, 0.35)'; x.beginPath(); x.moveTo(56, 15); x.bezierCurveTo(44, 28, 35, 42, 33, 57); x.lineTo(38, 57); x.bezierCurveTo(40, 43, 47, 31, 58, 21); x.fill();
    x.restore();
    x.fillStyle = '#ffffff'; star(x, 51, 14, 4.6, 0.22, 4, 0); x.fill();
  },
  bar(x) {
    x.fillStyle = lin(x, 0, 14, 0, 51, '#fff6c0', '#ffd04a', '#c8841c', '#8a5210'); rr(x, 3, 14, 58, 36, 8); x.fill();
    x.fillStyle = '#6a3a0c'; rr(x, 6.5, 17.5, 51, 29, 5.5); x.fill();
    x.fillStyle = lin(x, 0, 18, 0, 46, '#4a3a8e', '#2a1f5e', '#170f3a'); rr(x, 8, 19, 48, 26, 4.5); x.fill();
    x.fillStyle = 'rgba(255, 255, 255, 0.14)'; rr(x, 9.5, 20, 45, 9, 3.5); x.fill();
    // 文字は 自前の 線（書体に たよらない）
    const word = () => {
      x.beginPath();
      x.moveTo(13.5, 24.5); x.lineTo(13.5, 39.5); x.lineTo(18, 39.5); x.bezierCurveTo(23.5, 39.5, 23.5, 32, 18, 32); x.lineTo(13.5, 32); x.moveTo(18, 32); x.bezierCurveTo(22.4, 32, 22.4, 24.5, 17.5, 24.5); x.lineTo(13.5, 24.5);
      x.moveTo(26.5, 39.5); x.lineTo(32, 24.5); x.lineTo(37.5, 39.5); x.moveTo(28.6, 35); x.lineTo(35.4, 35);
      x.moveTo(42, 39.5); x.lineTo(42, 24.5); x.lineTo(46.4, 24.5); x.bezierCurveTo(52, 24.5, 52, 32.4, 46.4, 32.4); x.lineTo(42, 32.4); x.moveTo(46.6, 32.4); x.lineTo(51, 39.5);
    };
    x.lineCap = x.lineJoin = 'round';
    word(); x.lineWidth = 6.4; x.strokeStyle = '#0c0626'; x.stroke();
    word(); x.lineWidth = 3.9; x.strokeStyle = lin(x, 0, 23, 0, 41, '#ffffff', '#fff0b8', '#ffc84a'); x.stroke();
    for (const [a, b] of [[7, 18], [57, 18], [7, 46], [57, 46]]) { x.fillStyle = '#7a4a10'; x.beginPath(); x.arc(a, b, 2, 0, 7); x.fill(); x.fillStyle = '#fff2b0'; x.beginPath(); x.arc(a - 0.5, b - 0.5, 1.2, 0, 7); x.fill(); }
  },
  star(x) {
    const c = 32, cy = 34, R = 27, r = 12.6;
    const pt = (i, q) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; return [c + Math.cos(a) * q, cy + Math.sin(a) * q]; };
    x.lineJoin = 'round';
    star(x, c, cy, R, r / R); x.lineWidth = 5; x.strokeStyle = '#d8921c'; x.stroke(); x.fillStyle = '#ffd040'; x.fill();
    // 10まいの 面（明るい がわ・かげの がわ）
    const K = ['#fff4b4', '#f0a828', '#ffd850', '#d88a1c', '#ffcc3c', '#c8781a', '#ffd850', '#e89c24', '#ffe884', '#ffe06a'];
    for (let i = 0; i < 10; i++) { const a = pt(i, i % 2 ? r : R), b = pt(i + 1, i % 2 ? R : r); x.beginPath(); x.moveTo(c, cy); x.lineTo(...a); x.lineTo(...b); x.closePath(); x.fillStyle = K[i]; x.fill(); x.lineWidth = 0.6; x.strokeStyle = K[i]; x.stroke(); }
    // 顔（星も 元気に）
    x.fillStyle = '#5a2a10'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(c + s * 5.6, cy - 0.5, 2.1, 3.3, 0, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; for (const s of [-1, 1]) { x.beginPath(); x.arc(c + s * 5.6 - 0.6, cy - 1.8, 0.95, 0, 7); x.fill(); }
    x.strokeStyle = '#8a3a14'; x.lineWidth = 1.5; x.lineCap = 'round'; x.beginPath(); x.arc(c, cy + 3, 3, 0.35, Math.PI - 0.35); x.stroke();
    x.fillStyle = 'rgba(255, 120, 90, 0.6)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(c + s * 9.6, cy + 3.6, 2.2, 1.3, 0, 0, 7); x.fill(); }
    x.fillStyle = '#ffffff'; star(x, 25, 21, 4.4, 0.22, 4, 0); x.fill();
  },
  bell(x) {
    x.fillStyle = '#8a4a14'; x.beginPath(); x.arc(32, 53, 6, 0, 7); x.fill(); x.fillStyle = rad(x, 32, 53, 0.5, 5.4, '#ffe08a', '#d88a24', '#8a4a14'); x.beginPath(); x.arc(32, 53, 5.2, 0, 7); x.fill();
    const body = () => { x.beginPath(); x.moveTo(32, 9); x.bezierCurveTo(47, 9, 48, 22, 49, 32); x.bezierCurveTo(49.6, 39, 53, 42, 57, 47); x.lineTo(7, 47); x.bezierCurveTo(11, 42, 14.4, 39, 15, 32); x.bezierCurveTo(16, 22, 17, 9, 32, 9); x.closePath(); };
    body(); x.fillStyle = lin(x, 8, 0, 56, 0, '#c8801c', '#ffe27a', '#fff6c4', '#ffcf48', '#e09a28', '#9a5a14'); x.fill();
    x.save(); body(); x.clip();
    x.fillStyle = 'rgba(140, 70, 10, 0.4)'; x.fillRect(4, 40, 56, 2); x.fillRect(4, 21, 56, 1.6);
    x.fillStyle = 'rgba(255, 250, 220, 0.65)'; x.fillRect(4, 42, 56, 1.4); x.fillRect(4, 22.6, 56, 1.1);
    x.fillStyle = 'rgba(255, 255, 255, 0.85)'; x.beginPath(); x.ellipse(23.5, 26, 2.6, 11, 0.16, 0, 7); x.fill();
    x.fillStyle = 'rgba(120, 50, 0, 0.25)'; x.beginPath(); x.ellipse(47, 34, 5, 17, -0.1, 0, 7); x.fill();
    x.restore();
    x.fillStyle = lin(x, 0, 44, 0, 51, '#fff0a8', '#eea830', '#a8661a'); rr(x, 5, 44, 54, 6.6, 3.3); x.fill();
    // 赤い リボン
    x.fillStyle = '#b81c38'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(32, 10); x.quadraticCurveTo(32 + s * 8, 0, 32 + s * 16, 4); x.quadraticCurveTo(32 + s * 18, 12, 32 + s * 14, 16); x.quadraticCurveTo(32 + s * 6, 16, 32, 10); x.fill(); }
    x.fillStyle = '#f0506a'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(32 + s * 3, 9.5); x.quadraticCurveTo(32 + s * 9, 3, 32 + s * 14.6, 5.6); x.quadraticCurveTo(32 + s * 10, 8.6, 32 + s * 3, 9.5); x.fill(); }
    x.fillStyle = '#e8304a'; rr(x, 28, 6, 8, 8.6, 3); x.fill(); x.fillStyle = 'rgba(255, 255, 255, 0.6)'; rr(x, 29.4, 7.2, 4, 2, 1); x.fill();
  },
  cherry(x) {
    x.lineCap = 'round';
    for (const [w, k] of [[4.6, '#1f5a24'], [2.6, '#6cc04e']]) {
      x.strokeStyle = k; x.lineWidth = w;
      x.beginPath(); x.moveTo(43, 9); x.bezierCurveTo(33, 15, 22, 25, 18, 37); x.stroke();
      x.beginPath(); x.moveTo(43, 9); x.bezierCurveTo(46, 19, 48, 28, 47, 39); x.stroke();
    }
    x.fillStyle = '#1f6a2a'; x.beginPath(); x.moveTo(43, 9); x.bezierCurveTo(32, -1, 16, 2, 10, 13); x.bezierCurveTo(22, 19, 34, 18, 43, 9); x.fill();
    x.fillStyle = '#58b848'; x.beginPath(); x.moveTo(42, 8.6); x.bezierCurveTo(32, 1.6, 19, 4, 12, 12.4); x.bezierCurveTo(22, 12.6, 33, 12, 42, 8.6); x.fill();
    x.strokeStyle = '#c4ee98'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(40, 9.4); x.quadraticCurveTo(26, 9.4, 14, 12.6); x.stroke();
    for (const [a, b] of [[17.5, 46], [46, 48]]) {
      x.fillStyle = '#7a0a20'; x.beginPath(); x.ellipse(a, b, 14.4, 13.6, 0, 0, 7); x.fill();
      x.fillStyle = rad(x, a, b, 1, 14, '#ff9a8c', '#f03a4c', '#d01c36', '#8a0c24'); x.beginPath(); x.ellipse(a, b - 0.4, 13.4, 12.6, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(255, 170, 160, 0.4)'; x.beginPath(); x.ellipse(a + 4, b + 7.4, 6.6, 2.6, -0.4, 0, 7); x.fill();
      x.fillStyle = 'rgba(255, 255, 255, 0.92)'; x.beginPath(); x.ellipse(a - 5.4, b - 5.6, 3.8, 2.5, -0.7, 0, 7); x.fill(); x.beginPath(); x.arc(a - 8.6, b + 0.4, 1.2, 0, 7); x.fill();
      x.fillStyle = 'rgba(90, 0, 20, 0.5)'; x.beginPath(); x.ellipse(a + 0.6, b - 11, 3.4, 1.3, 0, 0, 7); x.fill();
    }
  },
};
export const hasSymbol = (id) => !!DRAW[id];
// 絵がら（64 × SYM_K の 正方形。ふちどり つき）
export const drawSymbol = (id) => {
  const S = 64 * SYM_K, [c, x] = cv(S, S);
  x.scale(SYM_K, SYM_K);
  // ふちどりの ぶん すこし 小さく
  x.translate(32, 32); x.scale(0.95, 0.95); x.translate(-32, -32);
  DRAW[id](x);
  return outlined(c, 1.5 * SYM_K, id === 'bar' || id === 'star' || id === 'bell' ? '#4a2208' : '#3a0a16');
};

// ───────────── 地図に 立つ スロット台（16×24マスめ × MACH_K）─────────────
//   絵がらが 1つずつ 動いて 止まる・ランプが 追いかけっこ。8コマを 1回だけ かいて まわす（1コマ 0.18びょう）
export const MACH_K = 5, MACH_W = 18, MACH_H = 25, MACH_FRAMES = 8;
const REEL = ['cherry', 'seven', 'bell', 'star', 'bar'];
let sheet = null;
export function slotMachineFrame(sym, t = 0) {
  if (!sheet) sheet = new Array(MACH_FRAMES).fill(null);
  const f = Math.floor(t / 180) % MACH_FRAMES;
  return sheet[f] || (sheet[f] = drawMachine(sym, f));
}
function machineBody() {
  return once('machineBody', () => {
    const W = MACH_W * MACH_K, H = MACH_H * MACH_K, [c, x] = cv(W, H);
    const L = 9, R = 77, w = R - L; // 台の 左右
    // レバー
    x.fillStyle = '#6a6480'; rr(x, R - 1, 62, 9, 12, 3); x.fill();
    x.fillStyle = lin(x, R + 2, 0, R + 7, 0, '#ffffff', '#b4b8cc', '#6c6e88'); rr(x, R + 2, 34, 4.6, 34, 2); x.fill();
    x.fillStyle = rad(x, R + 4, 31, 0.5, 6.4, '#ffb0a4', '#f0384a', '#9a0f28'); x.beginPath(); x.arc(R + 4, 31, 6.4, 0, 7); x.fill();
    // 台
    x.fillStyle = lin(x, L, 0, R, 0, '#5a1a6e', '#a83cb0', '#8a2c98', '#4a1460'); rr(x, L, 30, w, 88, 6); x.fill();
    x.fillStyle = lin(x, L - 3, 0, R + 3, 0, '#8a5a1c', '#ffe89a', '#e0a63c', '#7a4a14'); rr(x, L - 3, 114, w + 6, 8, 3); x.fill();
    // 上の かんばん（まるい 屋根）
    x.fillStyle = lin(x, L, 0, R, 0, '#a86a1c', '#fff0b0', '#e8b040', '#8a5418'); x.beginPath(); x.moveTo(L - 3, 34); x.lineTo(L - 3, 20); x.quadraticCurveTo(43, -8, R + 3, 20); x.lineTo(R + 3, 34); x.closePath(); x.fill();
    x.fillStyle = lin(x, 0, 6, 0, 30, '#e8405c', '#a0183a'); x.beginPath(); x.moveTo(L + 3, 30); x.lineTo(L + 3, 21); x.quadraticCurveTo(43, -1, R - 3, 21); x.lineTo(R - 3, 30); x.closePath(); x.fill();
    // 窓の わく・ボタンの 台・コインの 受け皿
    x.fillStyle = lin(x, 0, 38, 0, 72, '#fff0b0', '#dca038', '#8a5418'); rr(x, L + 4, 38, w - 8, 34, 5); x.fill();
    x.fillStyle = '#170a22'; rr(x, L + 7, 41, w - 14, 28, 3); x.fill();
    x.fillStyle = lin(x, 0, 75, 0, 87, '#d05ad8', '#7a2488'); rr(x, L + 3, 75, w - 6, 13, 3); x.fill();
    for (const [i, k] of ['#ffd84a', '#5ad0f0', '#7ae06a', '#ff6a7a'].entries()) { x.fillStyle = '#2a0c34'; rr(x, L + 8 + i * 13.6, 77.6, 11, 7.4, 2.4); x.fill(); x.fillStyle = k; rr(x, L + 9 + i * 13.6, 78, 9, 5, 2); x.fill(); x.fillStyle = 'rgba(255, 255, 255, 0.6)'; x.fillRect(L + 10.4 + i * 13.6, 78.8, 6, 1.2); }
    x.fillStyle = '#3a1048'; rr(x, L + 8, 92, w - 16, 19, 5); x.fill(); x.fillStyle = lin(x, 0, 93, 0, 110, '#0e0418', '#2a0c38'); rr(x, L + 10, 94, w - 20, 15, 4); x.fill();
    for (const [a, b, r] of [[34, 105, 4.6], [43, 106, 4.8], [52, 105, 4.6], [39, 102, 4.4], [48, 102, 4.4]]) { x.fillStyle = '#8a5210'; x.beginPath(); x.ellipse(a, b, r, r * 0.62, 0, 0, 7); x.fill(); x.fillStyle = '#ffd44a'; x.beginPath(); x.ellipse(a, b - 1, r * 0.92, r * 0.55, 0, 0, 7); x.fill(); x.fillStyle = '#fff4b8'; x.beginPath(); x.ellipse(a - 1, b - 1.6, r * 0.4, r * 0.2, 0, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(255, 255, 255, 0.22)'; rr(x, L + 2, 33, 3, 80, 1.5); x.fill();
    return c;
  });
}
function drawMachine(sym, f) {
  const W = MACH_W * MACH_K, H = MACH_H * MACH_K, [c, x] = cv(W, H), L = 9, R = 77;
  x.drawImage(machineBody(), 0, 0);
  // 絵がら（左・まん中・右の じゅんに 2コマずつ 回って 止まる）
  for (let i = 0; i < 3; i++) {
    const X = L + 9 + i * 17.2, w = 15.2, moving = f >= 1 && f <= 2 + i * 2, k = moving ? (f * 2 + i) % REEL.length : [1, 3, 0][i];
    x.save(); rr(x, X, 43, w, 24, 2); x.clip();
    x.fillStyle = lin(x, 0, 43, 0, 67, '#a8a2c0', '#ffffff', '#ffffff', '#9c96b6'); x.fillRect(X, 43, w, 24);
    if (moving) {
      x.globalAlpha = 0.55;
      for (const [d, a] of [[0, -9], [1, 5], [2, 19]]) x.drawImage(sym(REEL[(k + d) % REEL.length]), X + 0.6, 47 + a - 4, 14, 14);
      x.globalAlpha = 1;
    } else x.drawImage(sym(REEL[k]), X - 0.4, 47, 16, 16);
    x.restore();
  }
  // かんばんの 7 と ランプ
  x.drawImage(sym('seven'), 33, 8, 20, 20);
  for (let i = 0; i < 9; i++) {
    const u = i / 8, a = L + 1 + u * (R - L - 2), b = 20 - Math.sin(u * Math.PI) * 13.6 + 0.5, on = (i + f) % 4 < 2;
    if (i === 4) continue;
    if (on) { const g = x.createRadialGradient(a, b, 0, a, b, 5); g.addColorStop(0, 'rgba(255, 240, 170, 0.95)'); g.addColorStop(1, 'rgba(255, 200, 80, 0)'); x.fillStyle = g; x.fillRect(a - 5, b - 5, 10, 10); }
    x.fillStyle = on ? '#fffbe0' : '#a05a2a'; x.beginPath(); x.arc(a, b, 1.9, 0, 7); x.fill();
  }
  for (const s of [L + 2.5, R - 2.5]) for (let j = 0; j < 4; j++) { const on = (j + f + (s > 40 ? 2 : 0)) % 4 < 2; x.fillStyle = on ? '#fff2a0' : '#6a2a5a'; x.beginPath(); x.arc(s, 43 + j * 8.6, 1.6, 0, 7); x.fill(); }
  const o = outlined(c, 1.6, '#1a0c1e');
  o.res = MACH_K;
  return o;
}
