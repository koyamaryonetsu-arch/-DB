// 第4部 第3章 第2幕（第146回 C）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c14b.js・mon-fine-c14b-boss.js）を ちぢめて そのまま つかう
//   こまかい 絵が まだ できて いない 間・細かい絵を 切った おそい きかい・フィールドの 小さい 絵で 出る（色が まざらない ように 1つずつ 点で うつす）
//   render/c9b-art.js の addC9bArt の さいごで addC14bArt を よぶ
import { MON_FINE, paintMon, monBox } from './mon-fine.js';

const IDS = ['c14b_bean', 'c14b_vine', 'c14b_beetle', 'c14b_teapot', 'c14b_cushion', 'c14b_clock', 'c14b_goose', 'c14b_goose~shake', 'c14b_egg', 'c14b_egg~crack', 'c14b_gosling', 'c14b_giant', 'c14b_giant~nabe', 'c14b_giant~saji', 'c14b_giant~mame', 'c14b_giant~sara'];
const POSE = [0, 3]; // コマ 0・1 … 立つ
// ちかい 色を まとめる 表（paintVector が この 色に よせる）
const PAL = ['#ffffff', '#1b1330', '#0c060a', '#2f6a24', '#468c30', '#66b042', '#90d05c', '#c4ee90', '#1a3e16', '#6a3410', '#c0762a', '#e4a044', '#fcd080', '#543634', '#745048', '#987064', '#1c5a62', '#40a0a0', '#68c4bc', '#a8e8dc', '#d85c40', '#f08464', '#b04030', '#fff4d8', '#dcc090', '#4e5cac', '#6c7ed0', '#94a6ec', '#c6d2ff', '#ecb448', '#ffd878', '#a86410', '#3e7464', '#90c4b0', '#a45448', '#c87860', '#8c96b8', '#dbe1ee', '#f29030', '#d06a18', '#444c62', '#8a94ac', '#f6c8a2', '#c8825e', '#a8442e', '#5c7a3c'];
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
// ほかの 幕（第5部。c15a-art.js など）も おなじ 作り方
export function addFineArt(ART, ids, pal) { for (const id of ids) ART[id] = { size: MON_FINE[id].size.slice(), pal, draw: draw(id) }; }
export const addC14bArt = (ART) => addFineArt(ART, IDS, PAL);
