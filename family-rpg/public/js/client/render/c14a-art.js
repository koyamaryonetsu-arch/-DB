// 第4部 第3章 第1幕（第140回 C）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c14a.js・mon-fine-c14a-boss.js）を ちぢめて そのまま つかう
//   こまかい 絵が まだ できて いない 間・細かい絵を 切った おそい きかい・フィールドの 小さい 絵で 出る（色が まざらない ように 1つずつ 点で うつす）
//   render/c9b-art.js の addC9bArt の さいごで addC14aArt を よぶ
import { MON_FINE, paintMon, monBox } from './mon-fine.js';

const IDS = ['c14a_plate', 'c14a_mist', 'c14a_sack', 'c14a_mouse', 'c14a_spoon', 'c14a_barrel', 'c14a_bigrat', 'c14a_piper', 'c14a_piper~march', 'c14a_piper~lull', 'c14a_piper~dance'];
const POSE = [0, 3]; // コマ 0・1 … 立つ
// ちかい 色を まとめる 表（paintVector が この 色に よせる）
const PAL = ['#ffffff', '#1b1330', '#0c060a', '#dfe5f2', '#b4bcd8', '#8a90b4', '#5c6488', '#3c4468', '#2850a4', '#5c94e4', '#9cc4f8', '#6a4022', '#a06a38', '#c88e52', '#e8b478', '#fbd8a4', '#fff4dc', '#4a2a18', '#7e5e58', '#a296a8', '#c4bac6', '#5c5468', '#ec929a', '#cc6a78', '#ffd8d4', '#c03434', '#e2544a', '#94202a', '#ff8c78', '#f0b42c', '#ffd050', '#ffe894', '#a4680e', '#40a47e', '#1c5a4a', '#2a68a4', '#66b0f0', '#7a3aa8', '#40304e', '#7e688e', '#8a94ac', '#454b60'];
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
export function addC14aArt(ART) { for (const id of IDS) ART[id] = { size: MON_FINE[id].size.slice(), pal: PAL, draw: draw(id) }; }
