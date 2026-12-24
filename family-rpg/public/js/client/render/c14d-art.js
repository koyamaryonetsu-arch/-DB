// 第4部 第3章 第4幕（第148回 C）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c14d.js・mon-fine-c14d-boss.js）を ちぢめて そのまま つかう
//   こまかい 絵が まだ できて いない 間・細かい絵を 切った おそい きかい・フィールドの 小さい 絵で 出る（色が まざらない ように 1つずつ 点で うつす）
//   render/c9b-art.js の addC9bArt の さいごで addC14dArt を よぶ
import { MON_FINE, paintMon, monBox } from './mon-fine.js';

const IDS = ['c14d_m_plate', 'c14d_m_page', 'c14d_m_chair', 'c14d_m_mist', 'c14d_big', 'c14d_big~grow1', 'c14d_big~grow2', 'c14d_big~calm', 'c14d_big~small'];
const POSE = [0, 3]; // コマ 0・1 … 立つ
// ちかい 色を まとめる 表（paintVector が この 色に よせる）
const PAL = ['#ffffff', '#0c0818', '#1c1029', '#2e1a40', '#452a60', '#6a4a8a', '#9480bc', '#c0acdc', '#e8a02c', '#ffc848', '#fff4b8', '#3c4468', '#8a90b4', '#b4bcd8', '#dce2f0', '#3c70c8', '#9cc0ee', '#c84840', '#e87058', '#40a060', '#ecb048', '#ffd074', '#a88c68', '#e8d4ae', '#fffaec', '#54402c', '#8c4650', '#cc4456', '#26120e', '#6c402c', '#925c3c', '#b87e52', '#dcaa7c', '#3c4e88', '#5468ac', '#788cd0', '#38446a', '#7a8cb4', '#a0b2d2', '#c6d4ea', '#e6eefa', '#f89a2c', '#ff9ab0', '#a4deff', '#80306e'];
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
export function addC14dArt(ART) { for (const id of IDS) ART[id] = { size: MON_FINE[id].size.slice(), pal: PAL, draw: draw(id) }; }
