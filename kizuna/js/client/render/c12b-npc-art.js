// 第4部 第1章 第2幕「大うずの帯」の とくべつな え（render/c9a-npc-art.js が まぜる。第121回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 7）
// 人（C12B_NPC_LOOKS）: 灯台もりの トーマじい
// とくべつな え: 人魚の 長 マリーネ・人魚（3色）・人魚の 子ども（2人）・2ひきの うつぼ（館の 中ボスの すがた）・
//   海の 魔女（貝の いすの 大きな すがた・岩の 上の 小さな すがた）・ポケット団の いかだ
// paintFamilyShip … 大うずの 海で 乗って いる 時の 家族の 船（client/field.js の shipSprite。第1幕の 船と 同じ 色: 茶色の 船体・金の すじ・星の 帆・赤い 旗）
import { Painter } from './pixel.js?v=dcb34be5ca93';

export const C12B_NPC_LOOKS = {
  c12b_toma: { hair: 5, hairStyle: 'short', skin: 1, outfit: 'robe', robeMain: '#2a4a6a', robeTrim: '#e8e0c0', beard: true, hat: 'cap', hatColor: '#2a3a5a', cane: true },
};

// 家族の 船（乗って いる 時。30×26。shipSprite と 同じ 大きさ）
export function paintFamilyShip(dir, f) {
  const p = new Painter(30, 26);
  const b = f ? 1 : 0;
  const hull = '#9a5a32', hullD = '#6a3a1a', hullL = '#e8d8a8', gold = '#f0c040', sail = '#f8f4ff', star = '#ffe070';
  if (dir === 'left' || dir === 'right') {
    for (let x = 3; x <= 26; x++) {
      const top = 16 + b, bot = (x < 6 || x > 23 ? 19 : 21) + b;
      for (let y = top; y <= bot; y++) p.set(x, y, y === top ? hullL : y === bot ? hullD : hull);
    }
    p.hline(5, 24, 18 + b, gold);
    for (const x of [9, 15, 21]) p.set(x, 19 + b, '#2a1a10');
    p.vline(15, 2 + b, 15 + b, '#6a4a2a');
    for (let y = 4; y <= 14; y++) { const w = 5 + Math.round(Math.sin(((y - 4) / 10) * Math.PI) * 2); p.hline(15 - w, 15 + w, y + b, sail); }
    p.set(15, 8 + b, star); p.set(14, 9 + b, star); p.set(16, 9 + b, star); p.set(15, 10 + b, star);
    p.vline(15, 0 + b, 1 + b, '#e84a4a'); p.hline(16, 18, 1 + b, '#e84a4a');
  } else {
    for (let y = 15; y <= 21; y++) {
      const half = dir === 'up' ? 7 : y <= 18 ? 7 : y <= 20 ? 5 : 3;
      for (let x = 15 - half; x <= 14 + half; x++) p.set(x, y + b, y === 15 ? hullL : y === 21 ? hullD : hull);
    }
    p.hline(8, 21, 17 + b, gold);
    p.vline(14, 2 + b, 15 + b, '#6a4a2a');
    for (let y = 4; y <= 13; y++) p.hline(7, 22, y + b, sail);
    p.set(14, 8 + b, star); p.set(13, 9 + b, star); p.set(15, 9 + b, star); p.set(14, 10 + b, star);
    p.vline(14, 0 + b, 1 + b, '#e84a4a'); p.hline(15, 17, 1 + b, '#e84a4a');
  }
  p.set(4 + f, 23, '#c8e8ff'); p.set(25 - f, 23, '#c8e8ff');
  return p;
}

// 人魚（16×22。岩に すわって、うろこの しっぽ）
const MER = {
  c12b_marine: { hair: '#7ad0c8', tail: '#3a9aa8', tailL: '#8ae0e0', crown: true },
  c12b_mermaid1: { hair: '#f0a8c8', tail: '#d86a9a', tailL: '#f8b8d0' },
  c12b_mermaid2: { hair: '#f0d070', tail: '#3a8ad8', tailL: '#8ac0f8' },
  c12b_mermaid3: { hair: '#a87ad8', tail: '#5ab88a', tailL: '#a8e8c0' },
  c12b_merkid: { hair: '#f8b8a0', tail: '#e88a5a', tailL: '#f8c8a0', small: true },
  c12b_merkid2: { hair: '#8ab8f0', tail: '#4a9ac8', tailL: '#a8d8f8', small: true },
};
function paintMermaid(kind, dir, f) {
  const M = MER[kind];
  const s = M.small ? 0.8 : 1;
  const W = 16, H = M.small ? 18 : 22;
  const p = new Painter(W, H);
  const k = f % 2;
  const skin = '#f8d8b8', y0 = M.small ? 2 : 2;
  p.ellipse(8, H - 1, 6, 1, '#1a2a3a');
  // 岩
  p.ellipse(8, H - 3, 6, 2.2, '#6a6a78'); p.hline(4, 11, H - 4, '#8a8a98');
  // しっぽ（よこに まがって 先が ひれ）
  const ty = Math.round(H - 7 * s);
  for (let y = ty; y < H - 4; y++) p.hline(5, 11, y, (y + k) % 2 ? M.tail : M.tailL);
  p.hline(11, 13, H - 5 - k, M.tail); p.set(14, H - 6 - k, M.tailL); p.set(14, H - 4, M.tailL); p.set(15, H - 7 - k, M.tailL);
  // 体
  const by = Math.round(y0 + 6 * s);
  p.rect(6, by, 4, Math.max(2, ty - by), skin);
  p.hline(6, 9, by + 1, M.tailL); // 貝の むね
  p.set(5, by + 2, skin); p.set(10, by + 2 + k, skin);
  // 頭と かみ
  p.ellipse(8, y0 + 3 * s, 3 * s, 3 * s, skin);
  p.ellipse(8, y0 + 1.5 * s, 3.4 * s, 2 * s, M.hair);
  p.vline(4, y0 + 2, by + 3, M.hair); p.vline(11, y0 + 2, by + 3, M.hair);
  if (dir !== 'up') { p.set(7, Math.round(y0 + 3 * s), '#2a2a3a'); p.set(9, Math.round(y0 + 3 * s), '#2a2a3a'); }
  if (M.crown) { p.set(7, y0 - 1, '#ffe070'); p.set(8, y0 - 2, '#ffe070'); p.set(9, y0 - 1, '#ffe070'); p.hline(6, 10, y0, '#f0c040'); }
  return { p, oc: '#1a2a3a' };
}
// 2ひきの うつぼ（48×30。まき貝の 部屋の 中ボス。2ひきが からまって いる）
function paintEels(f) {
  const p = new Painter(48, 30);
  const k = f % 2;
  p.ellipse(24, 28, 20, 1.6, '#0a1a2a');
  const eel = (ox, dirx, body, belly, eye) => {
    for (let i = 0; i < 26; i++) {
      const x = ox + dirx * i, y = 22 - Math.round(Math.sin((i + k * 2) / 4) * 4) - Math.round(i * 0.45);
      p.hline(x - 1, x + 1, y, body); p.set(x, y + 1, belly);
    }
    const hx = ox + dirx * 26, hy = 22 - Math.round(Math.sin((26 + k * 2) / 4) * 4) - 12;
    p.ellipse(hx, hy, 3.5, 2.6, body);
    p.set(hx + dirx * 1, hy - 1, '#ffffff'); p.set(hx + dirx * 1, hy - 1 + 0, eye);
    p.hline(hx + dirx * 2, hx + dirx * 3, hy + 1, '#ffd0d0');
  };
  eel(6, 1, '#4a6a3a', '#c8d890', '#ffe040');
  eel(42, -1, '#5a4a7a', '#d8c8f0', '#ffe040');
  return { p, oc: '#0a1410' };
}
// 海の 魔女（貝の いすの 大きな すがた 40×38 ／ 岩の 上の 小さな すがた 18×24）
function paintWitch(f, small) {
  const W = small ? 18 : 40, H = small ? 24 : 38;
  const p = new Painter(W, H);
  const k = f % 2;
  const cx = Math.floor(W / 2);
  const sc = small ? 0.45 : 1;
  const skin = '#b8a8e0', dress = '#3a1a4a', dressL = '#6a3a7a', hair = '#f4f4f8', tent = '#5a2a6a';
  p.ellipse(cx, H - 1, 14 * sc + 2, 1.5, '#0a0a1a');
  if (!small) {
    // 大きな 貝の いす
    // 大きな 貝の いす（おうぎ形。すじが 9本）
    for (let y = 2; y <= 24; y++) for (let x = 1; x < W - 1; x++) {
      const dx = x - cx, dy = 24 - y, r = Math.hypot(dx, dy);
      if (r > 18 || dy < 0) continue;
      const band = Math.floor((Math.atan2(dy, dx) / Math.PI) * 9);
      p.set(x, y, r > 16.5 ? '#a87898' : band % 2 ? '#c8a0b8' : '#e8c8d8');
    }
  }
  // 足（うねる 8本）
  for (let i = 0; i < 6; i++) {
    const bx = cx - Math.round(10 * sc) + Math.round(i * 4 * sc);
    for (let y = Math.round(H - 10 * sc); y < H - 1; y++) p.set(bx + Math.round(Math.sin((y + i + k * 2) / 2) * sc), y, tent);
  }
  // 体
  const top = Math.round(H - 26 * sc);
  for (let y = top + Math.round(8 * sc); y < H - Math.round(8 * sc); y++) { const w = Math.round((4 + (y - top) * 0.35) * sc) + 1; p.hline(cx - w, cx + w, y, y % 3 ? dress : dressL); }
  // むねの 大きな 貝（声が 入って いる）
  p.ellipse(cx, top + Math.round(11 * sc), Math.max(1.5, 3 * sc), Math.max(1.2, 2.4 * sc), k ? '#f8e8a0' : '#ffd8f0');
  // 頭・白い かみ
  p.ellipse(cx, top + Math.round(4 * sc), Math.max(2, 4 * sc), Math.max(2, 4 * sc), skin);
  p.ellipse(cx, top + Math.round(1 * sc), Math.max(2.5, 5.5 * sc), Math.max(1.5, 3 * sc), hair);
  p.vline(cx - Math.round(5 * sc), top + 1, top + Math.round(9 * sc), hair); p.vline(cx + Math.round(5 * sc), top + 1, top + Math.round(9 * sc), hair);
  p.set(cx - 1, top + Math.round(4 * sc), '#2a0a2a'); p.set(cx + 1, top + Math.round(4 * sc), '#2a0a2a');
  p.set(cx, top + Math.round(6 * sc), '#d83a6a');
  if (small) { p.ellipse(cx, H - 3, 7, 2, '#5a5a68'); }
  return { p, oc: '#14061a' };
}
// ポケット団の いかだ（30×14）
function paintRaft(f) {
  const p = new Painter(30, 14);
  const k = f % 2;
  for (let i = 0; i < 6; i++) p.rect(3 + i * 4, 6 + ((i + k) % 2), 3, 5, i % 2 ? '#a8784a' : '#c8945a');
  p.hline(2, 27, 8, '#6a4a2a');
  p.vline(25, 0, 7, '#6a4a2a'); p.rect(20, 1, 5, 4, '#f4f4f8'); p.set(22, 2, '#e84a6a'); // 小さな ほ（星つきの ポケット）
  for (let x = 0; x < 30; x += 3) p.set(x, 12 + ((x / 3 + k) % 2), '#c8e8ff');
  return { p, oc: '#2a1a0a' };
}

export function paintC12bSpecial(kind, dir, f) {
  if (MER[kind]) return paintMermaid(kind, dir, f);
  switch (kind) {
    case 'c12b_eels': return paintEels(f);
    case 'c12b_witch': return paintWitch(f, false);
    case 'c12b_witch_s': return paintWitch(f, true);
    case 'c12b_raft': return paintRaft(f);
    default: return null;
  }
}
export const C12B_SPECIALS = [...Object.keys(MER), 'c12b_eels', 'c12b_witch', 'c12b_witch_s', 'c12b_raft'];
