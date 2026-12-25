// 第5部 第3章 第4幕（第159回 土地の 絵の 係）: 谷の 北の、低い 丘と、すわった 船の 足もと。attachC17d（旗が 開いた 時だけ）が よぶ ※ ネタバレ注意
//   at … 船の NPC の マス（HILL17D.at）。場面の 船の 役者は (at.x + 0.5, at.y + 0.5)/ flag … これが ついた 後だけ 丘が ある。船の 下は 通れない（手前から 話しかけられる）。水・がけの マスは かえない
import { T } from '../tiles.js';
// lit … これが ついた 後の 夜は、船の まど・手すりの 明かりと、手前の 草に おちる だいだい色（field.js の c15Lamps。up … 地面からの 高さ）
const LAMP17 = [255, 104, 0];
export function putHill17(m, at, flag, lit = 'c17_clear') {
  if (!m || m.scenery?.some((s) => s.k === 'hill17')) return;
  (m.scenery = m.scenery || []).push({ k: 'hill17', x: at.x + 0.5, y: at.y + 0.42, flag });
  const has = new Set(m.gates.map((g) => g.y * m.w + g.x)), keep = new Set([T.C16A_CLIFF, T.C16A_RED, T.C16A_BLUE, T.C16A_RIM, T.C16A_HOLE]);
  for (let y = at.y - 1; y <= at.y + 1; y++) for (let x = at.x - 5; x <= at.x + 5; x++) {
    const i = y * m.w + x, t = m.tiles[i]; if (keep.has(t) || has.has(i)) continue;
    if (y <= at.y) m.gates.push({ x, y, open: T.C16A_FILL, closed: t, flag }); else if (![T.C16A_GRASS, T.C16A_FLOWER].includes(t)) m.gates.push({ x, y, open: T.C16A_GRASS, closed: t, flag });
  }
  for (let y = at.y + 2; y <= at.y + 6; y++) for (let x = at.x - 4; x <= at.x + 4; x++) { const i = y * m.w + x, t = m.tiles[i]; if (!has.has(i) && [T.C16A_TREE, T.C16A_BUSH, T.C16A_ROCK].includes(t)) m.gates.push({ x, y, open: T.C16A_GRASS, closed: t, flag }); } // 手前の 木と 岩は どく（南から 船が 見える）
  const glow = (dx, dy, r, up) => ({ x: at.x + dx, y: at.y + dy, r, up, flag: lit, col: LAMP17 });
  m.nightGlow = [...(m.nightGlow || []), glow(-5, 0, 0.7, 5.4), glow(-4, 0, 0.9, 3.8), glow(-2, 0, 1.05, 3), glow(0, 0, 1.1, 2.8), glow(2, 0, 1.05, 3), glow(4, 0, 0.9, 4), glow(-3, 1, 1, 0.3), glow(0, 1, 1.15, 0.3), glow(3, 1, 1, 0.3)];
  m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g]));
}
