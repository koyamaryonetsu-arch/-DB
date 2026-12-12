// 第4部 第2章 第2幕「明かりの国」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c13b_road   … 暗い 道: よいやみの 空・三日月と 星・黒い 木の かげ・とおくの かべの 中だけ まぶしい 灯りの都と 大灯台（道・村の まわりの 魔物）
// ・c13b_castle … 古い 城: 石の かべの 長い ろうか・ろうそくの 燭台・肖像画・赤い じゅうたん（城の 魔物・フランケボルト）
// ・c13b_tower  … 塔の 上: 大きな 月・星空・石の ぎざぎざの かべ・とおくに 灯りの都の 明かり（ドラキュロン）
const BW = 256, BH = 144;

export const C13B_BG = {
  c13b_road: { sky: ['#0e0a24', '#1a1438', '#2a1e4a', '#3e2a5a'], far: '#1e1a30', near: '#141024', ground: ['#2a2638', '#201c2e'], deco: 'c13b_road' },
  c13b_castle: { sky: ['#1a1418', '#241c22', '#2e242a', '#3a2e34'], far: '#2a2228', near: '#1e181c', ground: ['#3a2e2e', '#2e2424'], deco: 'c13b_castle' },
  c13b_tower: { sky: ['#0a0820', '#141034', '#22184a', '#34245e'], far: '#2a2436', near: '#1e1a2a', ground: ['#4a4652', '#3a3642'], deco: 'c13b_tower' },
};
export const C13B_DECOS = new Set(Object.keys(C13B_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
function stars(x, n, top, s = 1) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = i % 4 ? 'rgba(220,220,255,0.7)' : 'rgba(255,240,180,0.9)';
    x.fillRect(Math.round(rnd(i, 1.7 * s) * 254), Math.round(rnd(i, 2.9 * s) * top), 1, 1);
  }
}

// ── 暗い 道 ──
function drawRoad(x, hor) {
  stars(x, 40, hor - 30);
  // 三日月
  disc(x, 206, 22, 9, '#fff4c0');
  disc(x, 211, 19, 8, '#1a1438');
  // とおくの 灯りの都（かべの 中だけ まぶしい）
  x.fillStyle = 'rgba(255,220,120,0.18)';
  x.beginPath();
  x.ellipse(70, hor - 20, 46, 20, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = '#4a3e3a';
  x.fillRect(36, hor - 24, 68, 14);
  for (let px = 36; px < 104; px += 6) x.fillRect(px, hor - 27, 4, 3);
  for (const [px, w, h] of [[46, 8, 10], [58, 10, 14], [74, 8, 9], [86, 10, 12]]) {
    x.fillStyle = '#5a4a40';
    x.fillRect(px, hor - 24 - h, w, h);
    x.fillStyle = '#ffd870';
    x.fillRect(px + 2, hor - 22 - h, 2, 2);
    x.fillRect(px + w - 4, hor - 20 - h, 2, 2);
  }
  // 大灯台（光の すじ）
  x.fillStyle = '#6a5a50';
  x.fillRect(68, hor - 52, 6, 28);
  disc(x, 71, hor - 54, 4, '#ffe890');
  x.fillStyle = 'rgba(255,230,140,0.22)';
  x.beginPath();
  x.moveTo(71, hor - 54);
  x.lineTo(150, hor - 76);
  x.lineTo(150, hor - 62);
  x.closePath();
  x.fill();
  // 黒い 木の かげ（右）
  x.fillStyle = '#0e0a1a';
  for (const [px, h] of [[160, 40], [186, 52], [214, 44], [240, 58]]) {
    x.beginPath();
    x.moveTo(px - 12, hor);
    x.lineTo(px, hor - h);
    x.lineTo(px + 12, hor);
    x.closePath();
    x.fill();
    x.fillRect(px - 1, hor - 6, 2, 6);
  }
  // 地平線の きり
  x.fillStyle = 'rgba(120,100,160,0.18)';
  x.fillRect(0, hor - 6, BW, 6);
}
function roadFloor(x, hor) {
  // まん中の 土の 道（月あかり）
  x.fillStyle = 'rgba(90,80,110,0.55)';
  x.beginPath();
  x.moveTo(112, hor);
  x.lineTo(144, hor);
  x.lineTo(186, BH);
  x.lineTo(70, BH);
  x.closePath();
  x.fill();
  // 草の かげ・小石
  x.fillStyle = 'rgba(40,36,60,0.8)';
  for (let i = 0; i < 24; i++) {
    const side = i % 2;
    const px = side ? 192 + rnd(i, 3.1) * 60 : 4 + rnd(i, 3.9) * 60;
    x.fillRect(Math.round(px), Math.round(hor + 6 + rnd(i, 4.3) * (BH - hor - 10)), 1, 4);
  }
  for (let i = 0; i < 8; i++) disc(x, 92 + rnd(i, 5.5) * 76, hor + 10 + rnd(i, 6.1) * (BH - hor - 14), 1.2, 'rgba(150,140,170,0.6)');
}

// ── 古い 城（長い ろうか）──
function candle(x, px, py) {
  x.fillStyle = 'rgba(255,200,100,0.16)';
  x.beginPath();
  x.arc(px, py - 4, 14, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = '#8a7a5a';
  x.fillRect(px - 4, py + 2, 8, 2);
  x.fillRect(px - 1, py + 2, 2, 6);
  x.fillStyle = '#f0e8d8';
  x.fillRect(px - 1, py - 3, 3, 5);
  disc(x, px + 0.5, py - 5, 1.6, '#ffd060');
}
function drawCastle(x, hor) {
  // 石の かべ（れんが）
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 4; y < hor; y += 8) {
    x.fillRect(0, y, BW, 1);
    for (let px = (y / 8) % 2 ? 0 : 8; px < BW; px += 16) x.fillRect(px, y - 7, 1, 7);
  }
  // おくへ つづく ろうか（まん中の 暗い 四角）
  x.fillStyle = '#120e12';
  x.fillRect(112, hor - 46, 32, 46);
  x.fillStyle = '#1e161a';
  x.fillRect(116, hor - 42, 24, 42);
  disc(x, 128, hor - 36, 1.5, '#ffd060');
  // 肖像画（金の わく）
  for (const [px, c] of [[40, '#5a2a3a'], [180, '#2a3a5a']]) {
    x.fillStyle = '#a8842a';
    x.fillRect(px, 18, 34, 42);
    x.fillStyle = c;
    x.fillRect(px + 3, 21, 28, 36);
    disc(x, px + 17, 33, 6, '#c8b8a8');
    x.fillStyle = '#1a1418';
    x.fillRect(px + 9, 40, 16, 16);
  }
  // 燭台
  for (const px of [26, 90, 166, 230]) candle(x, px, 74);
  // 柱
  for (const px of [10, 246]) {
    x.fillStyle = '#3a3036';
    x.fillRect(px - 6, 0, 12, hor);
    x.fillStyle = 'rgba(255,220,180,0.08)';
    x.fillRect(px - 6, 0, 2, hor);
  }
}
function castleFloor(x, hor) {
  // 石の ゆか
  x.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = hor + 8; y < BH; y += 10) x.fillRect(0, y, BW, 1);
  // 赤い じゅうたん（おくへ）
  x.fillStyle = '#6a1a24';
  x.beginPath();
  x.moveTo(116, hor);
  x.lineTo(140, hor);
  x.lineTo(184, BH);
  x.lineTo(72, BH);
  x.closePath();
  x.fill();
  x.fillStyle = '#a8842a';
  x.fillRect(80, BH - 3, 96, 1);
}

// ── 塔の 上 ──
function drawTower(x, hor) {
  stars(x, 60, hor - 20, 1.3);
  // 大きな 月
  x.fillStyle = 'rgba(255,244,200,0.12)';
  x.beginPath();
  x.arc(178, 34, 30, 0, Math.PI * 2);
  x.fill();
  disc(x, 178, 34, 20, '#fff2c8');
  disc(x, 172, 30, 4, 'rgba(220,210,170,0.8)');
  disc(x, 186, 40, 3, 'rgba(220,210,170,0.8)');
  // こうもりの かげ（月の 前）
  x.fillStyle = '#100c20';
  for (const [px, py] of [[166, 30], [190, 24], [182, 46]]) {
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px - 5, py - 3);
    x.lineTo(px - 3, py + 1);
    x.lineTo(px, py + 2);
    x.lineTo(px + 3, py + 1);
    x.lineTo(px + 5, py - 3);
    x.closePath();
    x.fill();
  }
  // とおくの 灯りの都の 明かり（下の ほう）
  for (let i = 0; i < 16; i++) disc(x, 20 + rnd(i, 4.1) * 100, hor - 14 + rnd(i, 5.3) * 8, 1, 'rgba(255,220,120,0.8)');
  // 石の ぎざぎざの かべ（手前）
  x.fillStyle = '#3a3642';
  x.fillRect(0, hor - 14, BW, 14);
  for (let px = 0; px < BW; px += 20) x.fillRect(px, hor - 22, 12, 8);
  x.fillStyle = 'rgba(0,0,0,0.25)';
  for (let px = 0; px < BW; px += 20) x.fillRect(px + 11, hor - 22, 1, 22);
}
function towerFloor(x, hor) {
  // 石だたみ
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = hor + 8; y < BH; y += 10) x.fillRect(0, y, BW, 1);
  for (let i = 0; i < 16; i++) x.fillRect(Math.round(rnd(i, 2.3) * 250), hor + 2 + Math.round(rnd(i, 3.3) * (BH - hor - 6)), 1, 8);
  // 月の 光
  x.fillStyle = 'rgba(255,240,200,0.08)';
  x.fillRect(0, hor, BW, BH - hor);
}

export function drawC13bBg(x, d, hor) {
  if (d.deco === 'c13b_road') drawRoad(x, hor);
  else if (d.deco === 'c13b_castle') drawCastle(x, hor);
  else drawTower(x, hor);
}
export function drawC13bFloorBg(x, d, hor) {
  if (d.deco === 'c13b_road') roadFloor(x, hor);
  else if (d.deco === 'c13b_castle') castleFloor(x, hor);
  else towerFloor(x, hor);
}
