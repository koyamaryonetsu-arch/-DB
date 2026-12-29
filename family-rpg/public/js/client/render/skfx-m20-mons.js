// 第6部 第2章 第1幕: 魔物の 技の「小物」と 景色（書きかたは skfx-m19-props.js と おなじ。名前は m20〜）※ ネタバレ注意
// ・三つの 芽・空の 印・かさは 絵の 係の skfx-m20-props.js。ここは 魔物の 体（こまかい 絵が 使えない 時）・根の ひげ・種・しずく・土・雨雲
// ・景色（BG）: 種の 森（m20tane）・根の 穴（m20ana）・段の 水路（m20ame）
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS, BOX } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import { monsterCanvas } from './monsters.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const INK = '#1c1a1c', O = { lw: 0.9, e: 2, line: INK }, T = { lw: 0.7, e: 0.8, line: INK };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const rod = (g, d, w, c, k = INK) => { line(g, d, k, w + 1.8); line(g, d, c, w); };
const leaf = (g, x, y, r, c = '#6f9a4a', s = 1) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); shape(g, 'M-9 0Q-2 -7 9 0Q-2 7 -9 0Z', c, T); line(g, 'M-7 0L7 0', '#34543a', 0.8, 0.8); g.restore(); };
const ROOT = '#c4b498', DROOT = '#7c6c54', SOIL = '#6c4f3a', WATER = '#8cc4dc', STRAW = '#c8a868';
const burr = (g, x, y, r) => { for (let i = 0; i < 9; i++) { const b = i * 0.7; line(g, `M${x} ${y}L${x + Math.cos(b) * r * 1.5} ${y + Math.sin(b) * r * 1.5}`, INK, 1.1); } fill(g, `E${x} ${y} ${r} ${r}`, '#8c6c3c'); };

export const PROPS_M20M = {
  // ───── ふつうの 魔物（右むき）─────
  m20jishi: (g) => { for (const x of [-16, -7, 9, 17]) rod(g, `M${x} 14L${x + 1} 27`, 5, '#5c4838'); shape(g, 'M-30 8Q-32 -18 -4 -20Q16 -22 24 -8L38 2Q40 10 28 12Q18 20 -8 19Q-28 20 -30 8Z', '#8c6c50', { ...O, hi: '#c4a47c', lo: '#4c382c' }); shape(g, 'E37 5 4.4 5', '#c89c84', T); line(g, 'M27 10Q33 6 31 0', '#f4ecd8', 2.6); fill(g, 'E23 -4 1.8 1.8', INK); for (const [x, y, r] of [[-20, -10, 3.4], [-8, -18, 3], [4, -14, 3.6], [-14, 2, 3], [0, -2, 2.6]]) burr(g, x, y, r); rod(g, 'M-3 -20L-2 -30', 1.8, '#6f9a4a'); leaf(g, 5, -31, -0.4); leaf(g, -9, -30, 3.6); },
  m20hamaki: (g) => { for (const x of [18, 23, 28]) rod(g, `M${x} 8Q${x + 5} 14 ${x + 2} 22`, 2, '#c8b078'); shape(g, 'M-32 -6Q-34 14 -18 17L24 13Q32 10 32 -2Q32 -14 24 -15L-18 -19Q-32 -18 -32 -6Z', '#6f9a4a', { ...O, hi: '#b8d488', lo: '#34543a' }); shape(g, 'E27 -1 7 13', '#34442c', T); for (const x of [-18, -4, 10]) line(g, `M${x} -18Q${x + 9} 0 ${x - 2} 16`, '#cfe0a0', 1.3, 0.9); line(g, 'M-31 -2L20 -2', '#cfe0a0', 1.6, 0.8); line(g, 'M30 -8Q42 -16 40 -28', '#f4f0e4', 1.2); },
  m20kusa: (g) => { for (let i = 0; i < 20; i++) { const b = i * 2.4, r = 12 + hash(i) * 15; rod(g, `M${Math.cos(b) * r} ${Math.sin(b) * r}Q${Math.cos(b + 1) * 27} ${Math.sin(b + 1) * 27} ${Math.cos(b + 2) * r} ${Math.sin(b + 2) * r}`, 1.9, i % 3 ? STRAW : '#a4804c', '#4c3820'); } for (let i = 0; i < 9; i++) { const b = i * 0.7; line(g, `M${Math.cos(b) * 26} ${Math.sin(b) * 26}L${Math.cos(b + 0.3) * 35} ${Math.sin(b + 0.3) * 35}`, '#a4804c', 1.8); } fill(g, 'E3 0 8 7', '#3c2c1c', 0.75); },
  m20saya: (g) => { both((s) => rod(g, `M${s * 5} 20Q${s * 10} 26 ${s * 17} 28`, 3, ROOT)); shape(g, 'M-3 -31Q18 -24 19 -2Q18 18 3 25Q-14 18 -15 -2Q-14 -22 -3 -31Z', '#a4b04c', { ...O, hi: '#e4e89c', lo: '#5c6428' }); shape(g, 'M0 -24Q9 -4 1 19Q-7 -4 0 -24Z', '#3c4420', T); for (const y of [-13, -2, 9]) shape(g, `E0.6 ${y} 3.6 4.6`, '#d8c078', T); rod(g, 'M-3 -30Q-8 -35 -14 -33', 2, '#6f9a4a'); },
  m20wkasa: (g) => { rod(g, 'M0 -18L0 24Q0 30 6 29', 2.6, '#a88458'); shape(g, 'M-34 2Q-28 -26 0 -29Q28 -26 34 2Q28 -3 22.6 2Q17 -3 11 2Q5.6 -3 0 2Q-5.6 -3 -11 2Q-17 -3 -22.6 2Q-28 -3 -34 2Z', '#6c7f96', { ...O, hi: '#b8c8d8', lo: '#38465c' }); for (const x of [-22, -11, 11, 22]) line(g, `M0 -28Q${x * 0.8} -18 ${x} 1`, '#38465c', 1.2, 0.8); for (const [x, y] of [[-20, 10], [-9, 15], [10, 11], [21, 16], [-15, 22], [16, 24]]) line(g, `M${x} ${y}L${x} ${y + 6}`, WATER, 2.2); },
  m20gutu: (g) => { for (const [dx, dy, c] of [[-13, -3, '#4c6c84'], [13, 3, '#5c8098']]) { shape(g, `M${dx - 10} ${dy - 22}L${dx + 7} ${dy - 22}L${dx + 7} ${dy + 6}Q${dx + 18} ${dy + 8} ${dx + 18} ${dy + 18}L${dx - 10} ${dy + 18}Z`, c, { ...O, hi: '#a4c4d8', lo: '#2c4054' }); shape(g, `E${dx - 1.5} ${dy - 22} 8.6 3`, WATER, T); line(g, `M${dx - 10} ${dy + 15}L${dx + 18} ${dy + 15}`, '#2c4054', 2); line(g, `M${dx + 7} ${dy - 20}Q${dx + 11} ${dy - 14} ${dx + 9} ${dy - 8}`, WATER, 2); } },
  m20tori: (g) => { for (const r of [30, 21, 12]) line(g, `E0 12 ${r} ${r * 0.34}`, '#c4e0ec', 1.4, 0.8); shape(g, 'M-34 -4Q-16 -20 -6 -6L0 -8Q4 -24 22 -26Q14 -16 10 -6Q22 -8 34 -2Q18 8 2 8Q-14 12 -34 -4Z', '#2c3850', { ...O, hi: '#5c7490', lo: '#101828' }); line(g, 'M20 -4L38 -8', '#2c3850', 3); fill(g, 'E22 -4 1.6 1.6', '#c4e0ec'); },
  m20seki: (g) => { shape(g, 'M-38 16Q-38 -4 -18 -12Q4 -20 24 -10Q38 -2 38 16Q0 24 -38 16Z', '#7c8078', { ...O, hi: '#b4b8a8', lo: '#444840' }); for (const [x, y, r] of [[-18, -8, 8], [-2, -13, 9], [15, -9, 7]]) shape(g, `E${x} ${y} ${r} ${r * 0.45}`, '#6f8c4c', { ...T, hi: '#a8c078' }); both((s) => shape(g, `M${s * 26} 14L${s * 40} 22L${s * 22} 22Z`, '#5c605c', T)); line(g, 'M24 8Q32 10 37 7', INK, 1.8); fill(g, 'E27 0 2 1.4', '#ece4b0'); },
  // ───── 根・種・水・土 ─────
  m20hige: (g) => { for (const [w, c] of [[9, INK], [6.4, ROOT], [2, '#f0e6d0']]) line(g, 'M-34 20Q-22 -20 -2 -2Q14 14 24 -10Q28 -20 36 -22', c, w); for (const [a, b, c, d] of [[-20, 2, -30, -8], [-2, -2, 2, -18], [14, 8, 18, 22], [25, -12, 18, -24]]) { line(g, `M${a} ${b}L${c} ${d}`, INK, 3.4); line(g, `M${a} ${b}L${c} ${d}`, ROOT, 1.8); } },
  m20nuki: (g) => { for (const [w, c] of [[17, INK], [13, ROOT], [3, '#f0e6d0']]) line(g, 'M0 -34Q-8 -12 2 4Q8 16 0 30', c, w); both((s) => { for (const y of [-14, 2, 16]) { line(g, `M${s * 5} ${y}Q${s * 16} ${y + 2} ${s * 24} ${y - 8}`, INK, 4.4); line(g, `M${s * 5} ${y}Q${s * 16} ${y + 2} ${s * 24} ${y - 8}`, DROOT, 2.4); } }); },
  m20tane: (g) => { shape(g, 'M0 -26Q18 -8 14 10Q8 24 0 24Q-8 24 -14 10Q-18 -8 0 -26Z', '#8c6c3c', { ...O, hi: '#d8b878', lo: '#4c3820' }); line(g, 'M0 -20Q-6 0 0 20', '#4c3820', 1.6, 0.8); },
  m20toge: (g) => { g.scale(1.9, 1.9); burr(g, 0, 0, 9); },
  m20shizuku: (g) => { shape(g, 'M0 -32Q22 0 19 12Q14 30 0 30Q-14 30 -19 12Q-22 0 0 -32Z', WATER, { ...O, hi: '#f4fcff', lo: '#3c7090' }); fill(g, 'E-7 8 4 7', '#ffffff', 0.8); },
  m20tsuchi: (g) => { shape(g, 'M-24 29Q-19 20 -8 19Q2 16 11 19.6Q20 21 25 29Q0 32 -24 29Z', SOIL, { ...O, hi: '#a4836a', lo: '#3a281e' }); for (const [x, y, r] of [[-13, 25, 2.2], [3, 23, 1.8], [14, 26, 2]]) fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#93765c', 0.8); },
  m20kare: (g) => { rod(g, 'M-28 14Q-4 4 28 -14M-4 5L-10 -12M10 -4L20 8', 3.4, STRAW, '#4c3820'); },
  m20ha: (g) => { leaf(g, 0, 0, -0.5, '#8cb45c', 2.6); },
  m20kumo: (g) => { shape(g, 'M-34 8Q-42 -4 -31 -11Q-28 -25 -13 -21Q-4 -32 8 -24Q22 -28 27 -15Q40 -12 37 2Q32 12 20 9Q8 16 -4 10Q-20 17 -34 8Z', '#5c6c84', { ...O, hi: '#b8c8d8', lo: '#262f42', e: 3 }); line(g, 'M-18 -8Q-8 -18 4 -11Q12 -3 4 1', '#262f42', 1.8, 0.7); },
};
// 魔物の 体は、戦いの 画面と 同じ 絵を 右むきで（絵が 使えない 所 … テスト など では、上の 代わりの 絵）。[魔物, うらがえす, 大きさ]
const REAL20 = { m20jishi: ['jishi', 1, 74], m20hamaki: ['hamaki', 0, 70], m20kusa: ['korogari', 0, 70], m20saya: ['tamari', 0, 74], m20wkasa: ['kasa', 0, 72], m20gutu: ['nagagutu', 0, 68], m20tori: ['kagetori', 0, 76], m20seki: ['sekitome', 1, 80] };
for (const [k, [id, flip, size]] of Object.entries(REAL20)) {
  const old = PROPS_M20M[k];
  PROPS_M20M[k] = (g) => {
    let c = null;
    try { c = typeof document === 'undefined' ? null : monsterCanvas(`c19a_${id}`); } catch { /* 絵が まだ ない */ }
    if (!c?.width) return old(g);
    const s = size / Math.max(c.width, c.height);
    g.save(); g.scale(flip ? -s : s, s); g.imageSmoothingEnabled = false; g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
  };
}
Object.assign(PROPS, PROPS_M20M);
for (const k of Object.keys(PROPS_M20M)) BOX[k] = 80;

// ───────────── 景色（256×144。空の 高さ 84）─────────────
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
function tane(g) {
  g.fillStyle = grad(g, -20, 96, '#a8c4bc', '#cfdcc0', '#e8e8cc'); g.fillRect(-40, -40, 336, 224);
  for (const [x, w, c] of [[30, 10, '#a4b498'], [86, 7, '#b4c0a4'], [170, 8, '#b4c0a4'], [222, 11, '#a4b498']]) { line(g, `M${x} 98Q${x + 5} 40 ${x - 3} -40`, c, w); for (const [dx, dy, r] of [[-14, 10, 20], [12, 0, 22], [0, -14, 24]]) fill(g, `E${x + dx} ${dy} ${r} ${r * 0.6}`, '#8cac7c', 0.8); }
  g.fillStyle = grad(g, 84, 156, '#8c9a5c', '#5c6438'); g.fillRect(-40, 90, 336, 100);
  for (let i = 0; i < 44; i++) { const x = hash(i * 3) * 300 - 20, y = 96 + hash(i * 7) * 48; line(g, `M${x} ${y}L${x - 2} ${y - 6}M${x} ${y}L${x + 3} ${y - 5}`, i % 3 ? '#3c4c28' : '#c4cc84', 1.4, 0.7); }
}
function ana(g) {
  g.fillStyle = grad(g, -20, 100, '#c8d4c0', '#5c4434', '#4c3428'); g.fillRect(-40, -40, 336, 224);
  fill(g, 'E128 -12 104 34', '#dce8d4'); line(g, 'E128 -12 106 36', '#3a281e', 5, 0.7);
  for (let i = 0; i < 13; i++) { const x = -20 + i * 25, k = hash(i) * 30 - 15, y = 40 + hash(i * 5) * 46; line(g, `M${x} 8Q${x + k} ${y * 0.6} ${x + k * 0.5} ${y}`, '#2c1e18', 5, 0.5); line(g, `M${x} 8Q${x + k} ${y * 0.6} ${x + k * 0.5} ${y}`, DROOT, 3, 0.9); }
  g.fillStyle = grad(g, 86, 150, '#7c5c44', '#3a281e'); g.fillRect(-40, 90, 336, 100);
  for (let i = 0; i < 30; i++) fill(g, `E${hash(i * 3) * 300 - 20} ${98 + hash(i * 7) * 46} ${2 + hash(i) * 4} ${1 + hash(i) * 2}`, i % 3 ? '#4c3428' : '#a4836a', 0.7);
}
function ame(g) {
  g.fillStyle = grad(g, -20, 90, '#4c5c74', '#7c90a4', '#a8b8c0'); g.fillRect(-40, -40, 336, 224);
  for (let i = 0; i < 9; i++) fill(g, `E${-10 + i * 34} ${-6 + hash(i) * 14} 30 14`, '#445068', 0.55);
  for (let i = 0; i < 4; i++) { const y = 58 + i * 11; g.fillStyle = ['#7c9084', '#6c8478', '#5c746c', '#4c645c'][i]; g.fillRect(-40, y, 336, 12); line(g, `M-40 ${y}L296 ${y}`, '#c4dce4', 1.8, 0.8); for (let k = 0; k < 4; k++) { const x = hash(i * 7 + k) * 250; line(g, `M${x} ${y}L${x} ${y + 11}`, '#c4dce4', 4, 0.45); } }
  g.fillStyle = grad(g, 100, 150, '#6c94a4', '#3c5c70'); g.fillRect(-40, 100, 336, 90);
  for (let i = 0; i < 16; i++) line(g, `E${hash(i * 3) * 270 - 6} ${106 + hash(i * 7) * 36} ${5 + hash(i) * 8} ${1.6 + hash(i) * 2}`, '#c4e0ec', 1.1, 0.6);
  for (let i = 0; i < 26; i++) { const x = hash(i * 11) * 290 - 16, y = hash(i * 13) * 100 - 10; line(g, `M${x} ${y}L${x - 1} ${y + 12}`, '#dcecf4', 1, 0.4); }
}
Object.assign(BG, { m20tane: tane, m20ana: ana, m20ame: ame });
