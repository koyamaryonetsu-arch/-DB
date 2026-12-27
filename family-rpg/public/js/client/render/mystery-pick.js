// 謎解きの扉の「どれで 遊ぶ？」の 札。pickMys('esc' ／ 'case', ★1〜5（0 = 遊び方）, はば, 高さ) → canvas
import { brush, M, alpha, mark, lens, keyhole, TAU } from './mystery-kit.js';
import { mysSpec } from './mystery-props.js';
import { drawMysBattle } from './mystery-bg.js';
const { gold: GOLD, paper: PAPER, dark: DARK, red: RED } = M, TINT = { esc: ['#e8b850', '#241038'], case: ['#b890f0', '#180c28'] };
// 前に 置く 物（名前, x, y, 大きさ, 状態）と、名探偵の 人かげの 数
const FRONT = { esc: [null, [['dev_digit', 62, 142, 1.5], ['candle', 212, 142, 1.5]], [['capsule', 58, 142, 1.5], ['dev_lamp', 206, 142, 1.4]], [['dev_clock', 58, 142, 1.5], ['gear', 206, 143, 1.45]], [['idol', 58, 142, 1.6], ['dev_scale', 206, 142, 1.45]], [['lantern', 56, 142, 1.9], ['chain', 208, 138, 1.35]]], case: [null, 5, 5, 6, 6, 7] };
// 人かげ i（ぼうし・髪の 形が ちがう。だれかは 分からない）
const HAIR = [(g) => { g.S([[-8, -26], [-9, -37], [0, -43], [9, -37], [8, -26], [5, -34], [-5, -34]], '#0c0614', { lw: 0 }); }, (g) => { g.S([[-10, -16], [-10, -36], [0, -43], [10, -36], [10, -16], [6, -20], [6, -34], [-6, -34], [-6, -20]], '#0c0614', { lw: 0 }); }, (g) => { g.E(0, -38.6, 13, 2.6, '#0c0614', { lw: 0 }); g.P([[-7.4, -39], [-6.4, -51], [6.4, -51], [7.4, -39]], '#0c0614', { lw: 0 }); }, (g) => { g.E(0, -44, 5, 4.6, '#0c0614', { lw: 0 }); g.S([[-8, -28], [-9, -38], [0, -43], [9, -38], [8, -28]], '#0c0614', { lw: 0 }); }, (g) => { g.S([[-9, -33], [-7, -42], [2, -43], [9, -39], [15, -34], [8, -34]], '#0c0614', { lw: 0 }); }, (g) => { for (const [x, y] of [[-7, -36], [-4, -41], [2, -42], [7, -37], [-8, -30], [8, -31]]) g.E(x, y, 4, 4, '#0c0614', { lw: 0 }); }, (g) => { g.E(0, -37.4, 15, 3.4, '#0c0614', { lw: 0 }); g.S([[-7, -37], [-6, -44], [6, -44], [7, -37]], '#0c0614', { lw: 0 }); g.L([[6, -42], [13, -49], [17, -46]], '#0c0614', 3, { s: 1 }); }];
export const shade = (g, i, x, y, k, rim) => g.at(x, y, 0, k, () => { for (const [dx, dy, c] of [[-1.1, -0.9, rim], [0, 0, '#0c0614']]) g.at(dx, dy, 0, 1, () => { const w = i % 2 ? 13 : 15; g.S([[-w, 2], [-w, -10], [-w + 5, -17], [-4, -20], [4, -20], [w - 5, -17], [w, -10], [w, 2]], c, { lw: 0 }); g.R(-3, -25, 6, 8, c, { rad: 1, lw: 0 }); g.E(0, -30, 7, 8.6, c, { lw: 0 }); if (c === rim) g.E(0, -34, 8.4, 8.4, c, { lw: 0 }); }); HAIR[i % 7](g); });
const quest = (g, x, y, s, c = '#fff4c0') => { const k = g.c; k.save(); k.font = `900 ${s}px "Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = s * 0.22; k.strokeStyle = '#1a0c28'; k.strokeText('？', x, y); k.fillStyle = c; k.fillText('？', x, y); k.restore(); };
const cache = new Map();
export function pickMys(kind, star = 1, w = 240, h = 170) {
  const id = kind === 'case' ? 'case' : 'esc', key = `${id}${star}:${w}x${h}`; if (cache.has(key)) return cache.get(key); if (cache.size > 24) cache.clear();
  const d = Math.min(3, Math.max(2, Math.ceil(globalThis.devicePixelRatio || 1))), c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const x = c.getContext('2d'), g = brush(x, true); x.scale(d, d);
  const [col, ink] = TINT[id], put = ([n, a, b, k, st = '']) => { const s = mysSpec(n); if (s) g.at(a, b, 0, k, () => s[3](g, st, 0.2)); };
  if (!star) { // 遊び方: 机の 上の 手帳
    const q = x.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h / 2, w * 0.7); q.addColorStop(0, id === 'esc' ? '#5c3c7c' : '#3c4478'); q.addColorStop(1, ink); x.fillStyle = q; x.fillRect(0, 0, w, h); const k = Math.min(w / 240, h / 170);
    g.at(w / 2, h / 2, 0, k, () => { for (let i = 0; i < 9; i++) g.spark(-104 + i * 26, -66 + ((i * 53) % 120), 2.6, '#ffffff', 0.35); g.at(0, 6, -0.05, 1, () => { g.R(-66, -50, 132, 96, DARK, { rad: 5, lw: 2 }); for (const s of [-1, 1]) g.R(s < 0 ? -62 : 1, -46, 61, 87, PAPER, { rad: 3, lw: 1.2 }); g.L([[0, -46], [0, 41]], 'rgba(120,80,40,0.6)', 2.4); for (let i = 0; i < 5; i++) g.L([[10, -32 + i * 13], [52 - (i % 2) * 12, -32 + i * 13]], '#a48c68', 2); if (id === 'esc') { keyhole(g, -31, -2, 5, ['#fff0b0', '#e0a838', '#8c5a18']); [0, 1, 5].forEach((m, i) => mark(g, m, 14 + i * 15, 34, 5)); } else { shade(g, 2, -31, 30, 1.3, '#d8b8f8'); quest(g, -31, -7, 15); } g.L([[60, -40], [60, 12], [54, 8], [48, 14]], '#d03c48', 3); }); if (id === 'esc') g.at(62, 26, 0.4, 1.5, () => { g.E(0, -13, 7, 7, null, { line: '#1a1220', lw: 9 }); g.E(0, -13, 7, 7, null, { line: '#e8b040', lw: 5 }); g.rod([[0, -6], [0, 18]], GOLD, 3.4); g.rod([[0, 12], [7, 12]], GOLD, 3); g.rod([[0, 18], [6, 18]], GOLD, 3); }); else lens(g, 48, 22, 3.6, 0.85); });
  } else {
    const n = Math.min(5, Math.max(1, star)), k = Math.max(w / 256, h / 144); x.save(); x.translate((w - 256 * k) / 2, h - 144 * k); x.scale(k, k); drawMysBattle(x, `${id === 'esc' ? 'e' : 'c'}${n}`, 78);
    x.fillStyle = alpha(ink, id === 'esc' ? 0.34 : 0.42); x.fillRect(0, 0, 256, 144); const lo = x.createLinearGradient(0, 60, 0, 144); lo.addColorStop(0, alpha(ink, 0)); lo.addColorStop(1, alpha(ink, 0.8)); x.fillStyle = lo; x.fillRect(0, 60, 256, 84);
    if (id === 'esc') { g.glow(128, 96, 62, '#ffe8a0', 0.7, 58); put(['exit', 128, 136, 1.5]); FRONT.esc[n].forEach(put); } else {
      const N = FRONT.case[n], W = 200 / N; for (let i = 0; i < N; i++) shade(g, (i + n) % 7, 128 + (i - (N - 1) / 2) * W, 134 + (i % 2) * 5, 1.42, ['#a8c8ff', '#ffd890', '#ff9ca8', '#b0e0e0', '#d8a8ff'][n - 1]); const a = 128 + ((n % 2 ? 1 : -1) * W) / (N % 2 ? 1 : 2); g.glow(a, 90, 34, '#fff0c0', 0.5); lens(g, a, 90, 3.9, 0.85, ['rgba(255,255,255,0.5)', 'rgba(255,240,190,0.28)', 'rgba(255,220,150,0.3)']); quest(g, a, 91, 27); }
    x.restore();
  }
  x.strokeStyle = alpha(col, 0.9); x.lineWidth = 2.4; x.strokeRect(1.2, 1.2, w - 2.4, h - 2.4); cache.set(key, c); return c;
}
void RED; void TAU;
