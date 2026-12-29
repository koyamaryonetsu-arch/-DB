// 第6部 第2章 第2幕: 魔物の 技の「小物」と 景色（書きかたは skfx-m20-mons.js と おなじ。名前は m21〜）※ ネタバレ注意
// ・音の 印・火の 印・けむりは skfx-m21-props.js。ここは 魔物の 体（こまかい 絵が 使えない 時の 代わり）・音の 輪・塩・耳の 結晶・ふた・すす・湯気・火の粉
// ・景色（BG）: 塩の 原（m21shio）・塩の くぼ地（m21kubo）・えんとつの 町（m21machi）・古い えんとつの 根元（m21ne）
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS, BOX } from './skfx-k1-props.js';
import { puff } from './skfx-m21-props.js';
import { BG } from './skfx-k1-kit.js';
import { MONSTER_ART, monsterCanvas } from './monsters.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const INK = '#1c1a1c', O = { lw: 0.9, e: 2, line: INK }, T = { lw: 0.7, e: 0.8, line: INK };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const rod = (g, d, w, c, k = INK) => { line(g, d, k, w + 1.8); line(g, d, c, w); };
const IRON = '#5c5a60', SALT = '#e8dcdc', SOOT = '#38343a', BRASS = '#a88448', STONE = '#8c8078';

export const PROPS_M21M = {
  // ───── ふつうの 魔物（右むき。代わりの 絵）─────
  m21kai: (g) => { shape(g, 'M-34 18Q-36 -20 -6 -28Q18 -30 22 -8Q38 -12 38 8Q36 22 18 22L-22 24Z', '#c4a48c', { ...O, hi: '#f0dcc4', lo: '#6c4c44' }); line(g, 'M-28 14Q-26 -16 -6 -20Q10 -20 10 -6Q8 6 -4 4Q-12 0 -8 -7', '#6c4c44', 2.4, 0.8); shape(g, 'M20 -8Q38 -12 38 8Q36 20 20 21Q28 6 20 -8Z', '#e8c4b4', T); },
  m21shika: (g) => { for (const x of [-18, -10, 10, 18]) rod(g, `M${x} 6L${x + 1} 31`, 3, '#8c7460'); shape(g, 'M-26 -2Q-14 -12 14 -8Q26 -14 32 -20L38 -14Q34 -2 22 2Q8 12 -20 9Q-30 8 -26 -2Z', '#b89c80', { ...O, hi: '#e4d0b8', lo: '#6c5444' }); for (const [x, y] of [[26, -36], [34, -38], [20, -30], [40, -28]]) rod(g, `M30 -18L${x} ${y}`, 3, SALT); },
  m21ishi: (g) => { for (const [x, y, w] of [[-2, 20, 32], [3, 4, 28], [-3, -12, 24]]) { shape(g, `M${x - w} ${y}Q${x - w + 4} ${y - 10} ${x} ${y - 10}Q${x + w} ${y - 10} ${x + w} ${y}Q${x + w - 4} ${y + 9} ${x} ${y + 9}Q${x - w} ${y + 8} ${x - w} ${y}Z`, STONE, { ...O, hi: '#c8bcb0', lo: '#4c4440' }); } },
  m21kane: (g) => { both((s) => { for (const x of [12, 20, 27]) rod(g, `M${s * x} 18Q${s * (x + 8)} 20 ${s * (x + 7)} 31`, 2.4, '#a8604c'); }); shape(g, 'M-30 20Q-24 8 -22 -8Q-18 -28 0 -29Q18 -28 22 -8Q24 8 30 20Q0 28 -30 20Z', BRASS, { ...O, hi: '#e4c88c', lo: '#5c4424' }); line(g, 'M6 -27L0 -12L7 -2L1 8L6 22', INK, 2.6); line(g, 'M-25 12Q0 19 25 12', '#5c4424', 2, 0.8); },
  m21daruma: (g) => { shape(g, 'M-28 6Q-32 -20 -8 -26Q16 -32 26 -10Q36 12 14 24Q-14 32 -28 6Z', SOOT, { ...O, hi: '#6c6470', lo: '#141216' }); for (let i = 0; i < 14; i++) fill(g, `E${hash(i * 3) * 48 - 24} ${hash(i * 7) * 42 - 21} 2.6 1.8`, '#8c848c', 0.5); both((s) => fill(g, `E${8 + s * 7} -5 3.4 4.2`, '#fff0c8')); },
  m21neko: (g) => { line(g, 'M-24 8Q-40 0 -34 -18Q-28 -30 -36 -38', '#8c8898', 8, 0.7); shape(g, 'M-28 8Q-26 -10 -4 -8Q8 -10 12 -16L14 -30L22 -20L32 -20L38 -30L38 -10Q38 2 26 4Q22 16 4 17Q-26 20 -28 8Z', '#b8b4c0', { ...O, hi: '#f0ecf4', lo: '#6c6878' }); both((s) => fill(g, `E${27 + s * 6} -10 2 3`, '#3c4454')); for (const x of [-18, -6, 8, 18]) line(g, `M${x} 14L${x + 1} 29`, '#a8a4b0', 5, 0.8); },
  m21futa: (g) => { for (const [y, w, r] of [[24, 34, -0.05], [12, 30, 0.08], [0, 26, -0.1], [-12, 22, 0.1], [-26, 18, -0.16]]) { g.save(); g.translate(0, y); g.rotate(r); shape(g, `M${-w} 3Q${-w * 0.7} -8 0 -8Q${w * 0.7} -8 ${w} 3Q0 8 ${-w} 3Z`, '#8c9098', { ...O, hi: '#d8dce0', lo: '#44484e' }); shape(g, 'E0 -9 3.4 2.6', '#5c4030', T); g.restore(); } },
  m21kani: (g) => { both((s) => { for (const x of [16, 24]) rod(g, `M${s * x} 10Q${s * (x + 12)} 12 ${s * (x + 9)} 27`, 3, '#c0583c'); rod(g, `M${s * 20} 2Q${s * 36} -4 ${s * 34} -14`, 4, '#c0583c'); shape(g, `E${s * 33} -18 7 8`, '#d46c48', T); }); shape(g, 'E0 8 26 15', '#c0583c', { ...O, hi: '#f4a880', lo: '#642818' }); both((s) => { rod(g, `M${s * 6} -4L${s * 7} -11`, 2, '#c0583c'); fill(g, `E${s * 7} -12 2.6 2.6`, INK); }); rod(g, 'M-20 -6L20 -6M-14 -6L-14 -14M14 -6L14 -14M0 -6L0 -14', 3, IRON); fill(g, 'M0 -34Q9 -22 7 -16Q4 -11 0 -11Q-5 -11 -7 -16Q-7 -22 -3 -25Q-1 -28 0 -34Z', '#f08838'); fill(g, 'E0 -16 3 4', '#ffe08c'); },
  // ───── 物 ─────
  // 耳の 形に そろった 結晶（とがった 面。人の 耳には 見せない）
  m21mimi: (g) => { shape(g, 'M-6 31L-20 12L-22 -12L-9 -31L5 -26L20 -32L23 -8L12 10L6 26Z', '#d8c8e0', { ...O, hi: '#ffffff', lo: '#7c6890' }); shape(g, 'M-4 18L-11 4L-11 -10L-3 -19L9 -17L12 -6L4 4Z', '#8c78a4', { ...T, hi: '#c4b4d4', lo: '#54446c' }); for (const d of ['M-6 31L-4 18M-20 12L-11 4M-22 -12L-11 -10M-9 -31L-3 -19M5 -26L9 -17M23 -8L12 -6M12 10L4 4']) line(g, d, '#a490b8', 1.2, 0.9); fill(g, 'M-20 -11L-9 -29L-4 -20L-12 -10Z', '#ffffff', 0.7); },
  m21enban: (g) => { shape(g, 'M-34 6Q-24 -12 0 -13Q24 -12 34 6Q0 16 -34 6Z', '#8c9098', { ...O, hi: '#e4e8ec', lo: '#44484e' }); shape(g, 'E0 -14 6 4.4', '#5c4030', T); line(g, 'M-24 2Q0 9 24 2', '#f4f8fc', 1.6, 0.7); },
  m21shiokona: (g) => { for (let i = 0; i < 12; i++) { const x = hash(i * 3) * 46 - 23, y = hash(i * 7) * 46 - 23, r = 2 + hash(i) * 3.4; g.save(); g.translate(x, y); g.rotate(i); g.fillStyle = '#a894b0'; g.fillRect(-r - 0.7, -r - 0.7, r * 2 + 1.4, r * 2 + 1.4); g.fillStyle = i % 3 ? '#fff8f4' : '#f0dce4'; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); } },
m21yuge: (g) => { for (const [x, y, r] of [[-14, 14, 17], [11, 11, 19], [-4, -7, 18], [12, -20, 13], [-16, -20, 10]]) { puff(g, x, y + 2, r, '#a4a0b0', 0.45); puff(g, x - 1, y - 2, r * 0.86, '#ffffff', 0.62); } },
  m21hinoko: (g) => { shape(g, 'M0 -26Q13 -6 12 6Q10 20 0 20Q-11 20 -12 6Q-11 -4 -4 -10Q-2 -4 0 -26Z', '#f08030', { ...O, hi: '#ffe088', lo: '#a03018' }); fill(g, 'E0 8 5 7', '#fff0b0'); },
  m21kasa: (g) => { shape(g, 'M-38 14Q-32 -14 0 -22Q32 -14 38 14Q18 6 0 7Q-18 6 -38 14Z', SALT, { ...O, hi: '#ffffff', lo: '#9c84a4', e: 3 }); for (const x of [-24, -12, 0, 12, 24]) line(g, `M0 -20Q${x * 0.8} -8 ${x} 8`, '#b49cbc', 1.4, 0.8); },
};
// 魔物の 体は、戦いの 画面と 同じ 絵を 右むきで（絵が 使えない 所 … テスト など では、上の 代わりの 絵）。[魔物, うらがえす, 大きさ]
export const REAL21 = { m21kai: ['otogai', 1, 78], m21shika: ['shiotsuno', 1, 78], m21ishi: ['oumu', 0, 72], m21kane: ['warekane', 0, 74], m21daruma: ['susu', 0, 70], m21neko: ['kemuneko', 1, 76], m21futa: ['futa', 0, 74], m21kani: ['gotoku', 0, 74] };
for (const [k, [id, flip, size]] of Object.entries(REAL21)) {
  const old = PROPS_M21M[k];
  PROPS_M21M[k] = (g) => {
    let c = null;
    try { c = typeof document === 'undefined' || !MONSTER_ART[`c19b_${id}`] ? null : monsterCanvas(`c19b_${id}`); } catch { /* 絵が まだ ない */ }
    if (!c?.width) return old(g);
    const s = size / Math.max(c.width, c.height);
    g.save(); g.scale(flip ? -s : s, s); g.imageSmoothingEnabled = false; g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
  };
}
Object.assign(PROPS, PROPS_M21M);
for (const k of Object.keys(PROPS_M21M)) BOX[k] = 84;

// ───────────── 景色（256×144。空の 高さ 84）─────────────
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
const spike = (g, x, y, h, w, c, lo) => { fill(g, `M${x - w} ${y}L${x - w * 0.3} ${y - h}L${x + w * 0.5} ${y - h * 0.8}L${x + w} ${y}Z`, c); fill(g, `M${x + w * 0.1} ${y}L${x - w * 0.3} ${y - h}L${x + w * 0.5} ${y - h * 0.8}L${x + w} ${y}Z`, lo, 0.7); };
function shio(g) {
  g.fillStyle = grad(g, -20, 96, '#b4bcd0', '#dcd4dc', '#f0e4dc'); g.fillRect(-40, -40, 336, 224);
  for (const [x, h, w] of [[22, 34, 10], [44, 22, 8], [196, 40, 12], [222, 26, 9], [120, 18, 8]]) spike(g, x, 92, h, w, '#e8dce8', '#b8a4bc');
  g.fillStyle = grad(g, 88, 152, '#e4d8d4', '#b8a4a8'); g.fillRect(-40, 90, 336, 100);
  for (let i = 0; i < 26; i++) { const x = hash(i * 3) * 300 - 20, y = 96 + hash(i * 7) * 46; line(g, `M${x - 9} ${y}L${x} ${y - 3}L${x + 10} ${y}L${x + 2} ${y + 4}Z`, '#a08c98', 1, 0.45); }
}
function kubo(g) {
  g.fillStyle = grad(g, -20, 100, '#8c90ac', '#b0a4b8', '#c8b8c0'); g.fillRect(-40, -40, 336, 224);
  for (let i = 0; i < 11; i++) spike(g, -16 + i * 29, 94, 40 + hash(i) * 44 + Math.abs(i - 5) * 6, 13, '#cfc0d0', '#8c7898');
  g.fillStyle = grad(g, 88, 152, '#bcaab4', '#7c6c80'); g.fillRect(-40, 92, 336, 100);
  for (const r of [120, 84, 48]) line(g, `E128 122 ${r} ${r * 0.24}`, '#ece0ec', 1.6, 0.5);
}
function machi(g) {
  g.fillStyle = grad(g, -20, 96, '#8c5c5c', '#d48c60', '#f0bc80'); g.fillRect(-40, -40, 336, 224);
  for (const [x, w, h] of [[14, 13, 72], [52, 10, 50], [92, 12, 62], [166, 11, 54], [204, 14, 76], [240, 10, 48]]) { g.fillStyle = '#5c3c3c'; g.fillRect(x - w / 2, 92 - h, w, h); g.fillStyle = '#7c5048'; g.fillRect(x - w / 2, 92 - h, w * 0.4, h); g.fillRect(x - w / 2 - 2, 90 - h, w + 4, 5); fill(g, `E${x + 8} ${80 - h} 16 7`, '#d8b8a8', 0.5); fill(g, `E${x + 22} ${70 - h} 22 8`, '#d8b8a8', 0.36); }
  g.fillStyle = grad(g, 88, 152, '#8c6454', '#4c3434'); g.fillRect(-40, 91, 336, 100);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) line(g, `M${i * 28 - 20 + (r % 2) * 14} ${97 + r * 10}l24 0`, '#3c2828', 1.4, 0.45);
}
function ne(g) {
  g.fillStyle = grad(g, -20, 100, '#2c2024', '#4c3030', '#7c4430'); g.fillRect(-40, -40, 336, 224);
  for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) { g.fillStyle = (i * 3 + r * 5) % 4 ? '#5c3a34' : '#6c443a'; g.fillRect(i * 34 - 20 + (r % 2) * 17, -6 + r * 11, 32, 9.6); }
  both((s) => fill(g, `M${128 + s * 150} -40L${128 + s * 84} -40Q${128 + s * 74} 40 ${128 + s * 96} 100L${128 + s * 150} 100Z`, '#20181c', 0.6));
  g.fillStyle = grad(g, 88, 152, '#5c4c4c', '#2c2428'); g.fillRect(-40, 92, 336, 100);
  for (let i = 0; i < 30; i++) fill(g, `E${hash(i * 3) * 300 - 20} ${98 + hash(i * 7) * 44} ${4 + hash(i) * 7} ${1.6 + hash(i) * 2}`, i % 4 ? '#8c8084' : '#d86c3c', 0.5);
}
Object.assign(BG, { m21shio: shio, m21kubo: kubo, m21machi: machi, m21ne: ne });
