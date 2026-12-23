// 第142回 T: 宝の地図の 洞窟の 階段（フィールド）と、地図の 点・小さい 旗
//   まだ … 金色に 光る 階段（金の つぶが のぼる） / クリア済み … 青みの 灰色の 階段 ＋ 白い 小さい 旗（色だけで なく 形も かえる）
//   2D … ここの タイルの 絵と 旗の 絵 / 2.5D … field3d.js の 下り階段の 形に、ここの 色（EXTRA）を はる
import { T } from '../../shared/tiles.js';
import { Painter } from './pixel.js';

// まだ・クリア済みの 色（ui/treasure.js の 一覧の 字・地図の 点も 同じ 色）
export const TM_NEW_COLOR = '#ffc83a';
export const TM_DONE_COLOR = '#9fb4cc';
export const TM_STAIR_TILES = new Set([T.TM_STAIRS_NEW, T.TM_STAIRS_DONE]);

const LOOK = {
  [T.TM_STAIRS_NEW]: { hole: '#3a2208', rim: '#8a5a10', step: ['#ffd84e', '#f0b428', '#cf8f1c', '#a06a14'], lit: '#fff6c0' },
  [T.TM_STAIRS_DONE]: { hole: '#1a212c', rim: '#4c5a6e', step: ['#aebfd4', '#8fa4bc', '#70869e', '#566a82'], lit: '#dbe6f2' },
};
function stairs(p, id) {
  const L = LOOK[id];
  p.rect(0, 0, 16, 16, L.rim);
  p.rect(1, 1, 14, 14, L.hole);
  for (let i = 0; i < 4; i++) {
    const y = 12 - i * 3, x = 1 + i, w = 14 - i * 2; // 手前（下）の 段が 広く 明るい
    p.rect(x, y, w, 2, L.step[i]);
    p.hline(x, x + w - 1, y, i < 2 ? L.lit : L.step[Math.max(0, i - 1)]);
  }
  p.hline(0, 15, 0, L.step[1]); p.vline(0, 0, 15, L.step[1]); p.vline(15, 0, 15, L.step[2]); p.hline(0, 15, 15, L.step[2]);
}
export const TMAP_PAINTERS = {
  [T.TM_STAIRS_NEW]: (p) => stairs(p, T.TM_STAIRS_NEW),
  [T.TM_STAIRS_DONE]: (p) => stairs(p, T.TM_STAIRS_DONE),
};
// 2.5D の 段の 上・よこ（tex3d.js の EXTRA）
const top = (a, b) => (p) => { p.rect(0, 0, 16, 16, a); p.rect(1, 1, 14, 14, b); };
const side = (a, b) => (p) => { p.rect(0, 0, 16, 16, a); for (let y = 0; y < 16; y += 5) p.hline(0, 15, y, b); };
// 下りる 段（3だん。段ごとに 手前の ふちが 明るく、おくが こい）
const step = (base, lit, dark) => (p) => {
  p.rect(0, 0, 16, 16, base);
  for (const y of [0, 5, 11]) p.rect(0, y, 16, 2, dark);
  for (const y of [4, 10, 15]) p.hline(0, 15, y, lit);
};
export const TMAP_EXTRA = {
  tm_new_step: step('#ffd040', '#fffbe0', '#7a4c08'), tm_done_step: step('#a4b8ce', '#f2f7ff', '#36445a'),
  tm_new_top: top('#f0b428', '#ffd84e'), tm_new_side: side('#cf8f1c', '#8a5a10'),
  tm_done_top: top('#8fa4bc', '#b4c4d8'), tm_done_side: side('#70869e', '#4c5a6e'),
};
export const tmStairTex = (id) => (id === T.TM_STAIRS_NEW ? 'tm_new' : id === T.TM_STAIRS_DONE ? 'tm_done' : null);

// 小さい 旗（クリア済みの 階段の おくの かどに 立つ）
let flagC = null;
export function tmFlagCanvas() {
  if (flagC) return flagC;
  const p = new Painter(11, 16);
  p.vline(2, 2, 14, '#8a6a4a');
  p.set(2, 1, '#e8eef6');
  for (let y = 0; y < 5; y++) { const w = 5 - Math.abs(y - 2); p.hline(3, 2 + w, 2 + y, y < 3 ? '#ffffff' : '#d4deec'); }
  p.outline('#2a3346');
  return (flagC = p.toCanvas());
}

// まだの 階段から のぼる 金の つぶと、足もとの やわらかい 光（ひろえる きらきら〈白い 十字〉・宝の 場所〈赤むらさきの 柱〉と まぜない）
//   x, y … 階段の まん中（がめんの 座標）/ k … 1マス 16ドットの とき 1
export function drawStairShine(ctx, x, y, t, k = 1) {
  const pulse = 0.5 + 0.5 * Math.sin(t / 420);
  ctx.save();
  const R = 13 * k;
  const g = ctx.createRadialGradient(x, y, 1, x, y, R);
  g.addColorStop(0, `rgba(255, 214, 90, ${0.28 + 0.2 * pulse})`);
  g.addColorStop(1, 'rgba(255, 200, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - R, y - R, R * 2, R * 2);
  for (let i = 0; i < 4; i++) {
    const ph = (t / 1700 + i / 4) % 1;
    ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9;
    ctx.fillStyle = i % 2 ? '#fff2b0' : '#ffd24a';
    const s = (1.6 - ph * 0.6) * k;
    ctx.fillRect(x + Math.sin(i * 2.4 + t / 700) * 6 * k - s / 2, y - ph * 15 * k - s / 2, s, s);
  }
  ctx.restore();
}

// 地図の 点（小さい 階段の 形。クリア済みは 旗つき）。px, py … まん中 / r … 大きさの 半分
export function drawTmapDot(ctx, px, py, r, done) {
  const shape = (o) => {
    ctx.beginPath();
    ctx.moveTo(px - r - o, py + r + o);
    ctx.lineTo(px - r - o, py + r / 3 - o);
    ctx.lineTo(px - r / 3 - o, py + r / 3 - o);
    ctx.lineTo(px - r / 3 - o, py - r / 3 - o);
    ctx.lineTo(px + r / 3 - o, py - r / 3 - o);
    ctx.lineTo(px + r / 3 - o, py - r - o);
    ctx.lineTo(px + r + o, py - r - o);
    ctx.lineTo(px + r + o, py + r + o);
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = '#10131f';
  shape(1.2);
  ctx.fillStyle = done ? TM_DONE_COLOR : TM_NEW_COLOR;
  shape(0);
  if (!done) return;
  // 旗（左上の あいた 所に 立てる）
  const fx = px - r * 0.75, h = r * 1.5, y0 = py + r / 3 - h - 1;
  ctx.fillStyle = '#10131f';
  ctx.fillRect(fx - 1, y0 - 1, Math.max(3, r * 0.95) + 2, Math.max(2.5, r * 0.75) + 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(fx, y0, 1.2, h);
  ctx.fillRect(fx, y0, Math.max(3, r * 0.95), Math.max(2.5, r * 0.75));
}
