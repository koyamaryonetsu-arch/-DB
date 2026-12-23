// 第137回 F（o11）: 敵の うしろの 背景 その2（雷と炎の 空・火の 里・とびらの 間・ビルの 中）
import { scene, art, S, F, L, el, P, box, poly, alpha, lite, shade, mix, vgrad, rgrad, glowA, at, clip, INK, TAU, starP, crest, hash, softGlow } from './axfx-o11-kit.js';
import { stars, twinkle, ridge } from './axfx-o11-art-scene1.js';

const zig = (x, a, b, h, seed, col, w) => { let d = `M${a} ${b}`; let px = a, py = b; for (let i = 0; i < 7; i++) { px += (hash(i + seed) - 0.5) * 18; py += h / 7; d += ` L${px} ${py}`; } L(x, P(d), alpha(col, 0.35), w * 3.2); L(x, P(d), col, w); L(x, P(d), '#ffffff', w * 0.4); };
// ── 竜神の 空: 左は 青い 雷雲、右は 赤い 炎の 空。まん中で まざる。黒い 岩の 地面
scene('raien', [(x) => {
  const g = x.createLinearGradient(0, 0, 256, 0); [[0, '#0a1a5a'], [0.4, '#2a3a9a'], [0.52, '#5a2a7a'], [0.64, '#a82a3a'], [1, '#5a0a14']].forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, 256, 144);
  x.fillStyle = vgrad(x, 0, 104, [[0, 'rgba(4,4,20,0.6)'], [0.6, 'rgba(4,4,20,0)'], [1, 'rgba(255,220,180,0.35)']]); x.fillRect(0, 0, 256, 144);
  glowA(x, 40, 60, 80, '#4a9aff', 0.5); glowA(x, 216, 66, 86, '#ff7a2a', 0.6); glowA(x, 128, 84, 60, '#ffe0f0', 0.4);
  for (let i = 0; i < 20; i++) { const a = (i % 10) * 28 - 6 + hash(i) * 10, b = i < 10 ? 12 + hash(i + 30) * 10 : 30 + hash(i + 30) * 14, z = 0.8 + hash(i + 60) * 0.5, blue = a < 128, C = blue ? ['#0c1646', '#24387e', '#4a68bc'] : ['#3a0a1a', '#7a1e26', '#c84a34'], B = [[-15, 2, 8], [-6, -3, 10], [6, -4, 10], [16, 1, 8], [0, 4, 9]]; B.forEach(([p, q, r]) => F(x, el(a + p * z, b + (q + 1.6) * z, r * z), C[0])); B.forEach(([p, q, r]) => F(x, el(a + p * z, b + q * z, r * z * 0.95), C[1])); B.forEach(([p, q, r]) => F(x, el(a + (p - r * 0.2) * z, b + (q - r * 0.3) * z, r * z * 0.55), C[2])); }
  zig(x, 34, 8, 84, 3, '#8ad0ff', 1.3); zig(x, 84, 0, 74, 8, '#8ad0ff', 0.9); zig(x, 12, 10, 60, 14, '#6ab0ff', 0.7);
}, (x) => {
  // 火の山・氷のような 岩山
  F(x, P('M150 104 L190 56 L200 58 L208 54 L250 104 Z'), '#3a0c18'); F(x, P('M190 56 L200 58 L208 54 L204 70 L198 64 L192 74 Z'), '#ff7a2a'); F(x, P('M197 64 L204 84 L196 104 L208 104 L212 84 L204 66 Z'), '#ff9a3a'); F(x, P('M200 66 L206 84 L201 104 L205 104 L209 84 L203 66 Z'), '#fff0a0');
  F(x, P('M0 104 L22 62 L34 78 L50 52 L70 86 L84 74 L108 104 Z'), '#101a4a'); F(x, P('M50 52 L70 86 L62 92 L52 70 Z M22 62 L34 78 L28 88 Z'), '#4a6ac0');
  x.fillStyle = vgrad(x, 98, 144, [[0, '#3a2a4a'], [0.3, '#241a34'], [1, '#0e0a1a']]); x.beginPath(); x.moveTo(-4, 102); for (let i = 0; i <= 26; i++) x.lineTo(i * 10.4 - 4, 100 + hash(i) * 5); x.lineTo(262, 146); x.lineTo(-4, 146); x.fill();
  // われめ（左 青・右 赤）
  for (const [d, c] of [['M20 116 L44 122 L52 134 L80 140', '#5ac8ff'], ['M44 122 L70 116 L84 122', '#5ac8ff'], ['M236 114 L214 122 L204 134 L176 141', '#ff8a2a'], ['M214 122 L190 117 L172 124', '#ff8a2a'], ['M100 134 L122 128 L140 136 L160 130', '#ffe0ff']]) { L(x, P(d), alpha(c, 0.35), 4); L(x, P(d), c, 1.6); L(x, P(d), '#ffffff', 0.6); }
  F(x, el(128, 126, 96, 9), 'rgba(0,0,0,0.3)');
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; const v = Math.max(0, Math.sin(p.age / 190)); softGlow(x, 40, 40, 60, '#6ab8ff', e * v * 0.3); softGlow(x, 200, 60, 40 + 4 * Math.sin(p.age / 80), '#ff9a3a', e * 0.5); for (let i = 0; i < 9; i++) { const u = (p.age / 1400 + hash(i)) % 1; softGlow(x, 150 + hash(i + 3) * 104 + Math.sin(u * 8 + i) * 4, 120 - u * 90, 2.4, '#ffb04a', e * Math.sin(u * Math.PI)); } });

// ── 火の 里: 夜の 赤い 空・五重の塔・屋根の ならび・火の 紋章の 旗
const pagoda = (x, cx, base, s, n, c0, c1) => at(x, cx, base, s, () => { let w = 22, y = 0; for (let i = 0; i < n; i++) { S(x, box(-w * 0.55, y - 11, w * 1.1, 11), c0, { d: 0.8, lw: 0.7 }); for (let q = -1; q <= 1; q++) F(x, box(q * w * 0.32 - 1.8, y - 8, 3.6, 5), '#ffd070'); S(x, P(`M${-w * 0.95} ${y - 9.6} Q${-w * 0.5} ${y - 12} 0 ${y - 17} Q${w * 0.5} ${y - 12} ${w * 0.95} ${y - 9.6} L${w * 1.02} ${y - 12.6} Q${w * 0.4} ${y - 15} 0 ${y - 19} Q${-w * 0.4} ${y - 15} ${-w * 1.02} ${y - 12.6} Z`), c1, { d: 0.8, lw: 0.7 }); y -= 15; w *= 0.84; } L(x, P(`M0 ${y - 2} L0 ${y - 12}`), '#ffd070', 1.3); });
scene('hinosato', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#1c0618'], [0.4, '#5a0e22'], [0.75, '#c83a22'], [1, '#ffb04a']]); x.fillRect(0, 0, 256, 144); stars(x, 40, 40, 9, 0.8);
  glowA(x, 128, 96, 120, '#ff9a3a', 0.55);
  for (const [a, b, w] of [[30, 26, 70], [214, 34, 80], [120, 14, 60], [90, 48, 60], [190, 56, 50]]) { F(x, el(a, b, w / 2, 4), 'rgba(40,4,20,0.5)'); F(x, el(a + 8, b - 2, w / 3, 2), 'rgba(255,140,80,0.25)'); }
  // がけと 火の 紋章
  F(x, P('M70 104 L78 46 Q128 36 178 46 L186 104 Z'), '#4a1420'); F(x, P('M78 46 Q128 36 178 46 L176 52 Q128 42 80 52 Z'), '#8a3028'); L(x, P('M92 54 L88 100 M110 50 L108 96 M148 50 L150 96 M164 54 L168 100'), 'rgba(20,4,14,0.6)', 1.2);
  at(x, 128, 70, 1.5, () => { L(x, el(0, 0, 11), '#ffb03a', 1.6); S(x, P('M0 -8 C2 -3 7 -2 6 3 C5.4 7 2 8 0 8 C-3 8 -6.4 6 -6 2 C-5.6 -1 -3 -2 -2.6 -5 C-1.4 -4 -0.6 -6 0 -8 Z'), '#ff8a2a', { d: 0.8, lw: 0.6 }); F(x, P('M0 -1 C1.4 1.4 3 2.4 2.4 4.6 C2 6.4 -2 6.4 -2.4 4.4 C-2.8 2 -0.6 1.6 0 -1 Z'), '#fff0a0'); });
}, (x) => {
  pagoda(x, 38, 104, 0.95, 5, '#8a2a2a', '#2a1626'); pagoda(x, 222, 104, 0.8, 4, '#8a2a2a', '#2a1626');
  for (let i = 0; i < 13; i++) { const a = i * 22 - 6, h = 8 + hash(i) * 8, w = 22; if (a > 96 && a < 152) continue; S(x, box(a - w * 0.4, 104 - h, w * 0.8, h + 2), '#4a1a26', { d: 0.6, lw: 0.6 }); F(x, box(a - 3, 104 - h + 3, 4, 4), '#ffc050'); S(x, P(`M${a - w * 0.6} ${105 - h} L${a} ${97 - h} L${a + w * 0.6} ${105 - h} Z`), '#2a1226', { d: 0.6, lw: 0.6 }); }
  x.fillStyle = vgrad(x, 102, 144, [[0, '#7a2c26'], [0.4, '#4a1a22'], [1, '#1e0a16']]); x.fillRect(0, 103, 256, 42); L(x, P('M0 103.6 L256 103.6'), '#ffb050', 0.8);
  for (let i = 0; i < 16; i++) F(x, el(hash(i) * 256, 110 + hash(i + 20) * 32, 6 + hash(i + 40) * 8, 1.2), 'rgba(255,150,80,0.16)');
  F(x, el(128, 126, 96, 9), 'rgba(0,0,0,0.28)');
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; softGlow(x, 128, 70, 26 + 3 * Math.sin(p.age / 70), '#ff8a2a', e * 0.5); for (let i = 0; i < 16; i++) { const u = (p.age / 1200 + hash(i)) % 1; softGlow(x, hash(i + 3) * 256 + Math.sin(u * 9 + i) * 6, 130 - u * 110, 2.2, '#ffb04a', e * Math.sin(u * Math.PI) * 0.9); } });

// ── とびらの 間: 白と むらさきの はてしない 部屋・ゆかの 錬成の わ・うかぶ 石の 柱
scene('tobira', [(x) => {
  x.fillStyle = vgrad(x, 0, 100, [[0, '#2a1440'], [0.45, '#5a2a78'], [0.8, '#b088c8'], [1, '#f4e0f0']]); x.fillRect(0, 0, 256, 144);
  glowA(x, 128, 70, 120, '#ffd8f0', 0.6);
  for (let i = 0; i < 9; i++) { L(x, el(128, 58, 30 + i * 18, (30 + i * 18) * 0.66), `rgba(255,220,255,${0.16 - i * 0.012})`, 1); }
  for (const [a, b, s, r] of [[26, 34, 1, -0.2], [230, 28, 1.1, 0.24], [54, 72, 0.7, 0.16], [206, 74, 0.72, -0.2], [12, 86, 0.6, 0.1], [246, 88, 0.6, 0.05]]) at(x, a, b, s, () => { S(x, box(-7, -18, 14, 34, 1), '#8a70a8', { gx: [-7, 7], g: [0, 0], hi: '#d8c0e8', lo: '#4a3468', d: 1, lw: 0.8 }); S(x, box(-9, -22, 18, 6, 1), '#b8a0d0', { d: 0.8, lw: 0.8 }); S(x, P('M-8 16 L8 16 L4 24 L0 20 L-5 26 Z'), '#6a5088', { d: 0.8, lw: 0.8 }); L(x, P('M-3 -14 L-3 12 M3 -14 L3 12'), 'rgba(60,30,90,0.5)', 0.8); }, r);
}, (x) => {
  x.fillStyle = vgrad(x, 98, 144, [[0, '#f8e8f6'], [0.35, '#c8a4d8'], [1, '#6a4090']]); x.fillRect(0, 99, 256, 46);
  x.save(); x.translate(128, 122); x.scale(1, 0.24); for (const [r, w] of [[112, 3], [104, 1.4], [70, 2], [40, 1.6]]) L(x, el(0, 0, r), '#c01a3a', w); const st = (n, r, k) => { const q = new Path2D(); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i * k / n) * TAU; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } L(x, q, '#c01a3a', 2); }; st(5, 104, 2); st(6, 70, 1); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; L(x, P(`M${Math.cos(a) * 104} ${Math.sin(a) * 104} L${Math.cos(a) * 112} ${Math.sin(a) * 112}`), '#c01a3a', 2.4); } x.restore();
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; x.save(); x.translate(128, 122); x.scale(1, 0.24); softGlow(x, 0, 0, 120, '#ff4a6a', e * (0.25 + 0.2 * Math.sin(p.age / 110))); x.restore(); });
// とびら（わく・左・右）
const SW = 34, SH2 = 88;
const panel = (x, sgn) => {
  const q = P(`M0 ${-SH2 / 2 + 8} Q${sgn * -SW * 0.45} ${-SH2 / 2 - 2} ${sgn * -SW} ${-SH2 / 2 - 5} L${sgn * -SW} ${SH2 / 2} L0 ${SH2 / 2} Z`);
  x.save(); x.translate(sgn * SW / 2, 0);
  S(x, q, '#7c6a86', { g: [-46, 44], hi: '#c0aec8', lo: '#40304e', d: 1.8, lw: 1 });
  clip(x, q, () => {
    const lx = (v) => sgn * -v; const Q = (d) => L(x, P(d), 'rgba(40,20,52,0.75)', 1.1), H = (d) => { x.save(); x.translate(0.7, 0.8); L(x, P(d), 'rgba(255,240,255,0.5)', 0.8); x.restore(); };
    for (const f of [H, Q]) { f(`M${lx(4)} -34 L${lx(4)} 40 M${lx(30)} -42 L${lx(30)} 40 M${lx(4)} 40 L${lx(30)} 40 M${lx(4)} 12 L${lx(30)} 12`); // わく
      f(`M${lx(34)} 34 Q${lx(24)} 26 ${lx(27)} 12 M${lx(34)} 22 Q${lx(18)} 20 ${lx(14)} 32 M${lx(34)} -6 Q${lx(20)} -8 ${lx(17)} 6 Q${lx(16)} -2 ${lx(9)} 2 M${lx(34)} -20 Q${lx(24)} -22 ${lx(21)} -12 Q${lx(20)} -20 ${lx(12)} -18 M${lx(27)} -28 Q${lx(20)} -32 ${lx(14)} -26`); } // 木の えだ
    for (const [a, b] of [[17, 6], [9, 2], [21, -12], [12, -18], [14, -26], [14, 32], [24, -34]]) { S(x, el(lx(a), b, 3), '#b8923a', { d: 0.7, lw: 0.6 }); F(x, starP(lx(a), b, 1.7), '#fff0b0'); }
  });
  S(x, el(sgn * -5, 2, 3.2), '#ffd03a', { d: 0.8, lw: 0.8 }); L(x, el(sgn * -5, 6.4, 3.4), INK, 2.4); L(x, el(sgn * -5, 6.4, 3.4), '#ffd03a', 1.2);
  x.restore();
};
art('gate_l', SW + 6, 104, (x) => panel(x, 1), 4);
art('gate_r', SW + 6, 104, (x) => panel(x, -1), 4);
art('gate_frame', 104, 124, (x) => {
  const o = P('M-48 50 L-46 -40 Q-30 -56 0 -58 Q30 -56 46 -40 L48 50 L35 50 L35 -36 Q20 -47 0 -45 Q-20 -47 -35 -36 L-35 50 Z');
  S(x, o, '#8a7898', { g: [-58, 50], hi: '#d8c8e0', lo: '#44324e', d: 2.2, lw: 1 }); L(x, P('M-41.6 46 L-40.6 -37 Q-27 -51 0 -52 Q27 -51 40.6 -37 L41.6 46'), 'rgba(40,20,52,0.6)', 1); 
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) S(x, el(s * 41, -24 + i * 13, 2.4), '#b8923a', { d: 0.6, lw: 0.6 });
  S(x, P('M-54 50 L54 50 L56 58 L-56 58 Z'), '#6a5878', { d: 1.2, lw: 0.9 }); crest(x, 0, -52, 8.6);
}, 4);

// ── 空調の 機械室: 大きな ダクト・配管・制御ばん・ビルの まど
scene('kikai', [(x) => {
  x.fillStyle = vgrad(x, 0, 104, [[0, '#16263e'], [0.6, '#2c4a6a'], [1, '#4a7090']]); x.fillRect(0, 0, 256, 144);
  // 大きな まど（夜の ビル）
  for (const a of [14, 176]) { S(x, box(a, 34, 66, 44, 2), '#0e1a38', { d: 0.8, lw: 0.9 }); clip(x, box(a, 34, 66, 44, 2), () => { x.fillStyle = vgrad(x, 34, 78, [[0, '#1a2a6a'], [1, '#e0709a']]); x.fillRect(a, 34, 66, 44); for (let i = 0; i < 9; i++) { const h = 12 + hash(i + a) * 22, c = a + i * 8; F(x, box(c, 78 - h, 7, h), '#141a3a'); for (let q = 0; q < h / 4 - 1; q++) for (let r = 0; r < 2; r++) if (hash(i * 9 + q * 3 + r + a) > 0.4) { x.fillStyle = '#ffe08a'; x.fillRect(c + 1.2 + r * 2.8, 80 - h + q * 4, 1.6, 1.8); } } }); L(x, P(`M${a + 22} 34 L${a + 22} 78 M${a + 44} 34 L${a + 44} 78 M${a} 56 L${a + 66} 56`), '#8aa4c0', 1.4); }
  // 上の 大きな ダクト（左 赤い 温風・右 青い 冷風）
  const duct = (d, c0, c1) => { L(x, P(d), INK, 21); L(x, P(d), '#a8b8c8', 19); L(x, P(d), '#d8e4ee', 8); x.setLineDash([1.2, 9]); L(x, P(d), '#6a7a90', 19); x.setLineDash([]); };
  duct('M-10 20 L70 20'); duct('M266 20 L186 20'); duct('M34 20 L34 -12'); duct('M222 20 L222 -12');
  S(x, P('M66 8 L84 4 L84 36 L66 32 Z'), '#c8d4e0', { d: 1.2, lw: 1 }); F(x, P('M80 7 L84 4 L84 36 L80 33 Z'), '#ff6a3a'); S(x, P('M190 8 L172 4 L172 36 L190 32 Z'), '#c8d4e0', { d: 1.2, lw: 1 }); F(x, P('M176 7 L172 4 L172 36 L176 33 Z'), '#4ac8ff');
  F(x, box(6, 27, 50, 3, 1), '#ff6a3a'); F(x, box(200, 27, 50, 3, 1), '#4ac8ff');
}, (x) => {
  // 配管・メーター・ばん
  for (const [y, c] of [[86, '#e8503a'], [93, '#3a8ae8']]) { L(x, P(`M-4 ${y} L260 ${y}`), INK, 5.6); L(x, P(`M-4 ${y} L260 ${y}`), c, 4); L(x, P(`M-4 ${y - 1.1} L260 ${y - 1.1}`), lite(c, 0.5), 1); for (let i = 0; i < 6; i++) S(x, box(18 + i * 44, y - 3.6, 4, 7.2, 0.8), '#c8d4e0', { d: 0.4, lw: 0.6 }); }
  x.fillStyle = vgrad(x, 99, 144, [[0, '#5a7088'], [0.4, '#3a4e66'], [1, '#1c2a3e']]); x.fillRect(0, 99, 256, 46); L(x, P('M0 99.6 L256 99.6'), '#a8c0d8', 1);
  L(x, P('M20 144 L64 100 M84 144 L104 100 M172 144 L152 100 M236 144 L192 100 M0 112 L256 112 M0 128 L256 128'), 'rgba(160,190,220,0.18)', 0.8); for (let i = 0; i < 20; i++) F(x, poly([[i * 13.6 - 6, 137], [i * 13.6 + 1, 137], [i * 13.6 - 4, 143], [i * 13.6 - 11, 143]]), '#e8b82a');
  F(x, el(128, 126, 96, 8), 'rgba(0,0,0,0.28)');
}], (x, p, e) => { x.globalCompositeOperation = 'lighter'; softGlow(x, 82, 20, 24, '#ff7a3a', e * (0.5 + 0.2 * Math.sin(p.age / 60))); softGlow(x, 174, 20, 24, '#4ac8ff', e * (0.5 + 0.2 * Math.cos(p.age / 60))); });
// 大きな ファン（わく・はね）と 制御ばん
art('fan_case', 84, 84, (x) => { S(x, box(-39, -39, 78, 78, 7), '#c8d6e4', { g: [-39, 39], hi: '#f4faff', lo: '#7a8ea8', d: 2.4, lw: 1.1 }); for (const a of [-33, 33]) for (const b of [-33, 33]) { S(x, el(a, b, 2.6), '#8a9cb4', { d: 0.6, lw: 0.6 }); L(x, P(`M${a - 1.4} ${b} L${a + 1.4} ${b}`), INK, 0.6); } F(x, el(0, 0, 34), INK); x.fillStyle = rgrad(x, 0, 0, 33, [[0, '#0a1424'], [0.7, '#1a2c48'], [1, '#3a5474']]); x.fill(el(0, 0, 32.6)); }, 4);
art('fan_blade', 68, 68, (x) => { for (let i = 0; i < 6; i++) at(x, 0, 0, 1, () => { S(x, P('M2 -5 Q8 -22 4 -30 Q16 -31 21 -23 Q19 -12 6 -3 Z'), i % 2 ? '#4ac8ff' : '#ff8a4a', { d: 1.4, lw: 0.9 }); }, i * TAU / 6); S(x, el(0, 0, 8), '#ffd83a', { d: 1.4, lw: 1 }); F(x, starP(0, 0.3, 4.6), '#ffffff'); }, 4);
art('fan_grill', 72, 72, (x) => { for (const r of [12, 20, 28, 33]) L(x, el(0, 0, r), 'rgba(230,242,255,0.75)', r === 33 ? 1.8 : 0.8); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; L(x, P(`M${Math.cos(a) * 9} ${Math.sin(a) * 9} L${Math.cos(a) * 33} ${Math.sin(a) * 33}`), 'rgba(230,242,255,0.6)', 0.7); } }, 4);
art('panel', 46, 54, (x) => { S(x, box(-20, -24, 40, 48, 3), '#e8eef6', { g: [-24, 24], hi: '#ffffff', lo: '#a8b8cc', d: 1.8 }); S(x, box(-16, -20, 32, 14, 1.6), '#0e2a3a', { d: 0.6, lw: 0.7 }); L(x, P('M-13 -10 L-8 -13 L-4 -11 L1 -17 L6 -14 L12 -17.6'), '#5affb0', 1.2); F(x, el(-11, -1, 2.6), '#ff5a3a'); F(x, el(0, -1, 2.6), '#ffd83a'); F(x, el(11, -1, 2.6), '#3affa0'); for (const a of [-11, 0, 11]) { L(x, el(a, -1, 2.6), INK, 0.7); F(x, el(a - 0.8, -1.8, 0.8), '#ffffff'); } S(x, box(-14, 7, 28, 12, 2), '#8a9cb4', { d: 0.8, lw: 0.7 }); S(x, P('M4 13 L10 4 L13 5.6 L8 14.6 Z'), '#e8343a', { d: 0.6, lw: 0.7 }); S(x, el(12.4, 3.6, 3), '#ff5a4a', { d: 0.7, lw: 0.7 }); }, 4);
