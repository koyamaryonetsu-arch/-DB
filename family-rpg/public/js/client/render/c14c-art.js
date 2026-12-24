// 第4部 第3章 第3幕（第147回 C）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c14c.js・mon-fine-c14c-boss.js）を ちぢめて そのまま つかう
//   こまかい 絵が まだ できて いない 間・細かい絵を 切った おそい きかい・フィールドの 小さい 絵で 出る（色が まざらない ように 1つずつ 点で うつす）
//   render/c9b-art.js の addC9bArt の さいごで addC14cArt を よぶ
import { MON_FINE, paintMon, monBox } from './mon-fine.js';

const IDS = ['c14c_m_water', 'c14c_m_bread', 'c14c_m_lamp', 'c14c_m_wind', 'c14c_hw', 'c14c_hb', 'c14c_hl', 'c14c_hf', 'c14c_hw~weak', 'c14c_hb~weak', 'c14c_hl~weak', 'c14c_hf~weak'];
const POSE = [0, 3]; // コマ 0・1 … 立つ
// ちかい 色を まとめる 表（paintVector が この 色に よせる）
const PAL = ['#ffffff', '#1b1330', '#0a0612', '#1c1029', '#2e1a40', '#452a60', '#6a4a8a', '#b098d4', '#ffc848', '#ffe07a', '#e8a02c', '#c8781c', '#4a94dc', '#cfeaff', '#1e4a8a', '#7accfa', '#6a4020', '#8e5a30', '#b88048', '#dca668', '#f8d09a', '#38200e', '#3a4258', '#78849e', '#a2aec4', '#d4dcea', '#90765e', '#b69a7c', '#d4bc9e', '#eedec6', '#5a6cc8', '#ece8f2', '#c88c3c', '#ffdc94', '#8a9cbc', '#b0c0d8', '#f2e4c8', '#d8604c', '#4a86c8', '#ecb440', '#54ac84', '#efc4ac', '#fddcc6', '#ff8a8a', '#eceaf0', '#ccccd8', '#2e3c62', '#7a4c2c', '#f0d070'];
const seen = new Map();
function pixels(id, f, W, H) { // 絵 → W×H の 色（すける 所は null）
  const k = `${id}|${f}|${W}`; if (seen.has(k)) return seen.get(k);
  const B = monBox(id), m = paintMon({ art: id, f, W: Math.min(B.w - 1, W), H, res: 1 }), out = [];
  for (let y = 0; y < m.h; y++) { let run = null; for (let x = 0; x <= m.w; x++) { const i = (y * m.w + x) * 4, c = x < m.w && m.rgba[i + 3] >= 140 ? `#${((1 << 24) | (m.rgba[i] << 16) | (m.rgba[i + 1] << 8) | m.rgba[i + 2]).toString(16).slice(1)}` : null; if (run && run[3] === c) { run[2]++; continue; } if (run) out.push(run); run = c ? [x, y, 1, c] : null; } }
  const r = { w: m.w, h: m.h, out }; seen.set(k, r); if (seen.size > 40) seen.delete(seen.keys().next().value); return r;
}
function draw(id) {
  return (g, f) => {
    const [w, h] = MON_FINE[id].size, [px, pt] = MON_FINE[id].pad || [0, 0], K = Math.max(1, Math.round((g.w || w) / w * 2)), W = Math.round((w + 2 + px * 2) * K), H = Math.round((h + 2 + pt) * K), P = pixels(id, POSE[f % 2], W, H), x0 = (1 + px) * K, y0 = (1 + pt) * K;
    for (const [x, y, n, c] of P.out) g.rect((x - x0) / (w * K), (y - y0) / (h * K), (n + 0.2) / (w * K), 1.2 / (h * K), c);
  };
}
export function addC14cArt(ART) { for (const id of IDS) ART[id] = { size: MON_FINE[id].size.slice(), pal: PAL, draw: draw(id) }; }
