// 第4部 第1章 第1幕「流れついた手紙」の とくべつな え（render/c9a-npc-art.js が まぜる。第120回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 6）
// 人（C12A_NPC_LOOKS）: オルカじいさん・ポケット団の ムーサと コージ・港の シェフ・港の 子ども
// とくべつな え: しゃべる ねこ ニャンジ・森の 長老（白い しか）・横たわる 大木と その あと・工房・船台と 船（骨組み → 船体 → 帆 → うかんだ 船）・
//   砂から 出た 船の へさき・大きな いかり・くぎの 箱・大ダコ・月の わた・星の 機織り機・古い ポンプ・海の 向こうの 大陸
import { Painter } from './pixel.js?v=bd2ce6914a77';

export const C12A_NPC_LOOKS = {
  c12a_orca: { hair: 5, hairStyle: 'bald', skin: 1, outfit: 'apron', cloth: '#7a5a3a', beard: true, hat: 'bandana', hatColor: '#3a6aa8' },
  c12a_musa: { hair: '#d83a5a', hairStyle: 'long', skin: 0, outfit: 'tunic', cloth: '#f4f4f8', female: true },
  c12a_koji: { hair: '#7a6ae0', hairStyle: 'short', skin: 0, outfit: 'vest', cloth: '#f4f4f8' },
  c12a_chef: { hair: 1, hairStyle: 'short', skin: 2, outfit: 'apron', cloth: '#f4f4f4', hat: 'bandana', hatColor: '#ffffff' },
  c12a_kid: { hair: 0, hairStyle: 'spiky', skin: 2, outfit: 'tunic', cloth: '#3a8ad8', small: true },
};

// しゃべる ねこ（14×14。白と 茶の ねこ・ひたいに 小さな 金貨）
function paintCat(dir, f) {
  const p = new Painter(14, 14);
  const k = f % 2;
  p.ellipse(7, 13, 5, 1, '#1a1a24');
  p.ellipse(7, 10, 4.5, 3.2, '#f4ece0');
  p.ellipse(7, 5.5, 4, 3.6, '#f4ece0');
  p.set(3, 2, '#c8a070'); p.set(4, 1, '#c8a070'); p.set(10, 2, '#c8a070'); p.set(9, 1, '#c8a070');
  p.ellipse(7, 3, 1.2, 1, '#f0c030');
  if (dir !== 'up') { p.set(5, 6, '#2a2a2a'); p.set(9, 6, '#2a2a2a'); p.set(7, 7, '#e07a7a'); p.set(4, 7, '#a8a098'); p.set(10, 7, '#a8a098'); }
  p.vline(12, 7 - k, 10, '#c8a070');
  return { p, oc: '#3a2a1a' };
}
// 森の 長老（24×26。白い しか・大きな 角）
function paintDeer(dir, f) {
  const p = new Painter(24, 26);
  const k = f % 2;
  const W = '#f4f0e8', S = '#d8d0c0';
  p.ellipse(12, 25, 8, 1.2, '#1a2414');
  p.ellipse(12, 16, 7, 4, W);
  for (const x of [7, 9, 15, 17]) p.vline(x, 18, 24, S);
  p.rect(10, 8, 4, 8, W);
  p.ellipse(12, 8, 3.5, 3, W);
  p.set(12, 11, '#3a2a2a');
  if (dir !== 'up') { p.set(10, 7, '#2a2a3a'); p.set(14, 7, '#2a2a3a'); }
  // 角
  const A = '#c8b080';
  for (const s of [-1, 1]) {
    p.vline(12 + s * 2, 1, 5, A); p.hline(Math.min(12 + s * 2, 12 + s * 6), Math.max(12 + s * 2, 12 + s * 6), 2, A);
    p.set(12 + s * 6, 1, A); p.set(12 + s * 4, 0, A); p.set(12 + s * 7, 3, A);
  }
  if (k) { p.set(3, 6, '#e0f0c0'); p.set(21, 9, '#e0f0c0'); }
  return { p, oc: '#4a4a3a' };
}
// 横たわる 大木（48×22）と その あと（32×16。小さな 芽）
function paintBigTree(f) {
  const p = new Painter(48, 22);
  p.ellipse(24, 20, 22, 2, '#1a2414');
  p.rect(4, 9, 40, 10, '#7a5230');
  for (let x = 5; x < 43; x += 3) p.vline(x, 10, 17, '#5a3a20');
  p.hline(4, 43, 9, '#9a6a3a');
  p.ellipse(44, 14, 3, 5, '#c8a070'); p.ellipse(44, 14, 1.6, 3, '#a8804a');
  // 根っこ と 葉
  for (const [x, y] of [[2, 6], [1, 12], [3, 18], [0, 9]]) p.rect(x, y, 4, 2, '#6a4628');
  p.ellipse(10, 6, 6, 3, '#3a7a3a'); p.ellipse(26, 5, 7, 3, '#4a8a3a'); p.ellipse(36, 7, 5, 2.5, '#3a7a3a');
  if (f % 2) p.set(26, 3, '#8ac86a');
  return { p, oc: '#2a1a10' };
}
function paintStump(f) {
  const p = new Painter(32, 16);
  p.ellipse(16, 14, 12, 2, '#1a2414');
  p.rect(8, 8, 16, 6, '#7a5230'); p.ellipse(16, 8, 8, 2, '#c8a070'); p.ellipse(16, 8, 4, 1, '#a8804a');
  p.vline(16, 2, 7, '#4a9a3a'); p.ellipse(14, 3, 2, 1, '#6ac84a'); p.ellipse(18, 2 + (f % 2), 2, 1, '#6ac84a');
  return { p, oc: '#2a1a10' };
}
// 工房（48×40。木の 小屋・まどに 明かり・戸は 下の まん中）
function paintHut(f) {
  const p = new Painter(48, 40);
  p.ellipse(24, 38, 22, 2, '#1a2a3a');
  p.rect(4, 16, 40, 22, '#a87a4a');
  for (let y = 18; y < 38; y += 3) p.hline(4, 43, y, '#8a5a30');
  // 屋根
  for (let y = 2; y < 17; y++) { const w = 6 + Math.round((y - 2) * 1.35); p.hline(24 - w, 23 + w, y, y % 3 ? '#3a6aa8' : '#2a4a80'); }
  p.rect(32, 0, 4, 8, '#6a6a7a'); // えんとつ
  if (f % 2) { p.set(34, 0, '#d8d8e8'); p.set(35, 1, '#ffffff'); }
  // 戸・まど・かんばん
  p.rect(20, 26, 8, 12, '#5a3a20'); p.vline(23, 26, 37, '#3a2410'); p.set(26, 32, '#f0c040');
  p.rect(8, 22, 7, 6, '#ffe8a0'); p.hline(8, 14, 25, '#8a5a30'); p.vline(11, 22, 27, '#8a5a30');
  p.rect(33, 22, 7, 6, '#ffe8a0'); p.hline(33, 39, 25, '#8a5a30'); p.vline(36, 22, 27, '#8a5a30');
  p.rect(17, 18, 14, 5, '#e8d8b0'); p.hline(19, 28, 20, '#5a3a20'); // いかりの しるしの かんばん
  return { p, oc: '#1a1410' };
}
// 船台（48×30）の 上の 船。stage 0 … 台だけ・1 … 骨組み・2 … 船体・3 … 帆・4 … うかんだ 船
function paintShip(stage, f) {
  const H = stage >= 3 ? 52 : 30;
  const p = new Painter(48, H);
  const k = f % 2;
  const by = H - 4; // 船の そこ
  if (stage < 4) {
    p.ellipse(24, H - 1, 22, 1.5, '#1a2a3a');
    // 船台（ななめの 木の 台）
    for (const x of [6, 16, 30, 40]) { p.vline(x, by - 2, H - 2, '#6a4a2a'); p.vline(x + 1, by - 2, H - 2, '#8a6a3a'); }
    p.hline(2, 45, by - 2, '#9a7a4a');
  } else {
    for (let x = 0; x < 48; x += 4) p.hline(x, x + 2, H - 2 + (((x / 4) + k) % 2), '#a8d8ff');
  }
  if (stage === 1) {
    // 竜骨と あばら骨
    p.hline(6, 42, by - 3, '#c8a070'); p.hline(6, 42, by - 4, '#a8804a');
    for (let x = 9; x <= 39; x += 5) for (let y = by - 13; y < by - 3; y++) p.set(x + Math.round(Math.abs(y - (by - 8)) / 3), y, '#c8a070');
    p.vline(43, by - 14, by - 3, '#a8804a');
  }
  if (stage >= 2) {
    // 船体
    for (let y = by - 12; y <= by - 3; y++) {
      const t = (y - (by - 12)) / 9;
      const x0 = Math.round(4 + t * 6), x1 = Math.round(44 - t * 3);
      p.hline(x0, x1, y, y === by - 12 ? '#e8d8a8' : y % 3 === 0 ? '#7a4a2a' : '#9a5a32');
    }
    p.hline(6, 42, by - 9, '#f0c040'); // 金の すじ
    for (const x of [14, 22, 30]) p.ellipse(x, by - 7, 1.2, 1.2, '#2a1a10');
    p.vline(44, by - 15, by - 11, '#9a5a32'); p.set(45, by - 16, '#9a5a32');
  }
  if (stage >= 3) {
    // 帆柱と 星の 帆
    p.vline(24, 4, by - 12, '#6a4a2a'); p.hline(14, 34, 8, '#6a4a2a');
    for (let y = 9; y < by - 15; y++) {
      const w = 9 + Math.round(Math.sin(((y - 9) / (by - 24)) * Math.PI) * (2 + k));
      p.hline(24 - w, 24 + w, y, '#f8f4ff');
    }
    p.ellipse(24, 20, 3, 3, '#ffe070'); p.set(24, 16, '#ffe070'); p.set(24, 24, '#ffe070'); p.set(20, 20, '#ffe070'); p.set(28, 20, '#ffe070');
    p.vline(24, 0, 3, '#e84a4a'); p.hline(25, 28, 1 + k, '#e84a4a'); // 旗
  }
  return { p, oc: '#1a1410' };
}
// 砂から 出た 船の へさき（48×30）
function paintBow(f) {
  const p = new Painter(48, 30);
  p.ellipse(24, 27, 22, 3, '#c8a060');
  for (let y = 6; y < 26; y++) {
    const x0 = Math.round(8 + (y - 6) * 0.2), x1 = Math.round(40 - (26 - y) * 0.6);
    p.hline(x0, x1, y, y % 4 === 0 ? '#5a3a22' : '#7a4e2c');
  }
  p.hline(10, 34, 10, '#c8a040');
  p.vline(36, 0, 14, '#6a4a2a'); p.set(37, 0, '#6a4a2a'); // 折れた 柱
  p.rect(18, 20, 8, 5, '#1a120a'); // 入り口
  p.ellipse(24, 26, 20, 2, '#e8c880'); p.ellipse(12, 25, 8, 2, '#e2c27e');
  if (f % 2) p.set(30, 8, '#fff0c0');
  return { p, oc: '#2a1a10' };
}
// 大きな いかり（32×32）・くぎの 箱（12×10）
function paintAnchor(f) {
  const p = new Painter(32, 32);
  const C = '#7a7a8a', L = '#a8a8b8';
  p.ellipse(16, 31, 12, 1, '#1a1410');
  p.ellipse(16, 4, 4, 4, C); p.ellipse(16, 4, 2, 2, '#2a2a30');
  p.rect(15, 7, 3, 20, C); p.vline(15, 7, 26, L);
  p.hline(9, 23, 11, C);
  for (let x = 4; x <= 28; x++) { const y = 27 - Math.round(Math.sqrt(Math.max(0, 144 - (x - 16) ** 2)) * 0.45); p.set(x, y, C); p.set(x, y + 1, L); }
  p.rect(3, 19, 3, 3, C); p.rect(26, 19, 3, 3, C);
  if (f % 2) p.set(14, 12, '#ffffff');
  return { p, oc: '#1a1a24' };
}
function paintNails(f) {
  const p = new Painter(12, 10);
  p.rect(1, 3, 10, 6, '#8a5a30'); p.hline(1, 10, 3, '#b07a40');
  for (const x of [3, 5, 7, 9]) p.vline(x, 1 + ((x + f) % 2), 3, '#a8a8b8');
  return { p, oc: '#1a1410' };
}
// 大ダコ（64×44。赤い 大きな タコ・足 4本が 前に）
function paintOcto(dir, f) {
  const p = new Painter(64, 44);
  const k = f % 2;
  const R = '#d84a4a', D = '#a83030', L = '#f08a7a';
  p.ellipse(32, 42, 28, 2, '#1a2a4a');
  p.ellipse(32, 14, 16, 13, R); p.ellipse(28, 9, 6, 4, L);
  // 目
  p.ellipse(25, 18, 4, 4, '#ffffff'); p.ellipse(39, 18, 4, 4, '#ffffff');
  p.ellipse(25 + k, 19, 2, 2, '#2a1a2a'); p.ellipse(39 + k, 19, 2, 2, '#2a1a2a');
  // 足（4本）
  for (let i = 0; i < 4; i++) {
    const cx = 10 + i * 15;
    for (let y = 24; y < 41; y++) {
      const x = cx + Math.round(Math.sin((y + i * 3 + k * 2) / 3) * 2);
      p.hline(x - 2, x + 2, y, y % 3 ? R : D);
      if (y % 3 === 0) p.set(x, y, '#ffd0c0');
    }
  }
  return { p, oc: '#3a1010' };
}
// 月の わた（12×10。白い ふわふわが うすく 光る）
function paintCotton(f) {
  const p = new Painter(12, 10);
  const k = f % 2;
  p.vline(6, 6, 9, '#6a9a9a');
  p.ellipse(6, 4, 4.5, 3.2, k ? '#ffffff' : '#f0f4ff'); p.ellipse(4, 3, 2, 2, '#ffffff'); p.ellipse(8, 5, 2, 1.6, '#e8f0ff');
  p.set(1, 1 + k, '#fff8c0'); p.set(11, 2 - k, '#fff8c0');
  return { p, oc: '#4a5a8a' };
}
// 星の 機織り機（24×20）
function paintLoom(f) {
  const p = new Painter(24, 20);
  p.ellipse(12, 19, 10, 1, '#1a1a30');
  p.vline(2, 2, 18, '#8a6a4a'); p.vline(21, 2, 18, '#8a6a4a'); p.hline(2, 21, 2, '#a88a5a'); p.hline(2, 21, 12, '#a88a5a');
  for (let x = 4; x <= 19; x += 2) p.vline(x, 3, 11, '#d8dcff');
  p.rect(4, 7, 16, 4, (f % 2) ? '#fff8e0' : '#f0f0ff');
  p.set(12, 8, '#ffe070');
  return { p, oc: '#2a2a40' };
}
// 古い ポンプ（14×20）
function paintPump(f) {
  const p = new Painter(14, 20);
  p.ellipse(7, 19, 6, 1, '#1a1410');
  p.rect(3, 6, 8, 12, '#6a7a7a'); p.hline(3, 10, 6, '#8a9a9a'); p.rect(2, 16, 10, 3, '#4a5a5a');
  p.hline(10, 13, 9, '#6a7a7a'); p.vline(13, 9, 12, '#6a7a7a'); // 水の 口
  p.vline(5, 1, 6, '#5a4a3a'); p.hline(5, 9, 1 + (f % 2), '#7a6a4a'); // ハンドル
  p.set(6, 12, '#c87a3a'); p.set(8, 14, '#c87a3a'); // さび
  return { p, oc: '#1a1a20' };
}
// 海の 向こうの 大陸（112×44。雲の 切れ間に 見える 遠い 景色 … 空・海・山の ある 大きな 陸。まわりは 雲）
function paintLand(f) {
  const W = 112, H = 44, p = new Painter(W, H);
  const k = f % 2;
  const inWin = (x, y) => ((x - 56) / 52) ** 2 + ((y - 22) / 20) ** 2 < 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inWin(x, y)) continue;
    p.set(x, y, y < 14 ? '#bfe2ff' : y < 26 ? '#9fd0ff' : (y + x + k) % 7 ? '#3a78c8' : '#7ab0e8');
  }
  // 陸（山と 森）
  for (let x = 10; x < 102; x++) {
    const h = 5 + Math.round(Math.sin(x / 9) * 3 + Math.sin(x / 4.3) * 1.5 + (x > 40 && x < 70 ? 6 : 0));
    for (let y = 27 - h; y < 28; y++) if (inWin(x, y)) p.set(x, y, y < 27 - h + 2 && h > 11 ? '#f4f8ff' : y > 24 ? '#3a7a4a' : '#6a8aa8');
  }
  // まわりの 雲（ふちを ふわふわに）
  for (let a = 0; a < 64; a++) {
    const t = (a / 64) * Math.PI * 2;
    p.ellipse(56 + Math.cos(t) * 52, 22 + Math.sin(t) * 20, 6, 4, a % 2 ? '#ffffff' : '#eef4ff');
  }
  return { p, oc: null };
}

// 月の 小舟（20×12。三日月の 形・白い 木）
function paintBoat(f) {
  const p = new Painter(20, 12);
  const k = f % 2;
  for (let y = 4; y < 10; y++) { const w = 9 - Math.max(0, y - 6) * 2; p.hline(10 - w, 9 + w, y, y === 4 ? '#fff8e0' : '#e8e0c8'); }
  p.set(0, 2 + k, '#e8e0c8'); p.set(1, 3, '#e8e0c8'); p.set(19, 2 + k, '#e8e0c8'); p.set(18, 3, '#e8e0c8');
  p.ellipse(10, 11, 8, 1, k ? '#a8b8ff' : '#c8d8ff');
  return { p, oc: '#4a4a6a' };
}

export function paintC12aSpecial(kind, dir, f) {
  switch (kind) {
    case 'c12a_nyanji': return paintCat(dir, f);
    case 'c12a_deer': return paintDeer(dir, f);
    case 'c12a_bigtree': return paintBigTree(f);
    case 'c12a_stump': return paintStump(f);
    case 'c12a_hut': return paintHut(f);
    case 'c12a_slip': return paintShip(0, f);
    case 'c12a_ship1': return paintShip(1, f);
    case 'c12a_ship2': return paintShip(2, f);
    case 'c12a_ship3': return paintShip(3, f);
    case 'c12a_ship_done': return paintShip(4, f);
    case 'c12a_bow': return paintBow(f);
    case 'c12a_anchor': return paintAnchor(f);
    case 'c12a_nails': return paintNails(f);
    case 'c12a_octo': return paintOcto(dir, f);
    case 'c12a_cotton': return paintCotton(f);
    case 'c12a_loom': return paintLoom(f);
    case 'c12a_pump': return paintPump(f);
    case 'c12a_land': return paintLand(f);
    case 'c12a_boat': return paintBoat(f);
    default: return null;
  }
}
export const C12A_SPECIALS = ['c12a_nyanji', 'c12a_deer', 'c12a_bigtree', 'c12a_stump', 'c12a_hut', 'c12a_slip', 'c12a_ship1', 'c12a_ship2', 'c12a_ship3',
  'c12a_ship_done', 'c12a_bow', 'c12a_anchor', 'c12a_nails', 'c12a_octo', 'c12a_cotton', 'c12a_loom', 'c12a_pump', 'c12a_land', 'c12a_boat'];
