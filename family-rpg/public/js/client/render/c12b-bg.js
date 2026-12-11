// 第4部 第1章 第2幕「大うずの帯」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c12b_ocean … 大うずの 海の 上: 青い 空・とおくの 白い うずの かべ・船の へり（海の 魔物）
// ・c12b_conch … うず巻き貝の 館の 中: 真珠色の まるい かべ・うずまきの もよう・あわ（館の 魔物・ヌルリと ニュルリ）
// ・c12b_hall  … 魔女の 広間: くらい むらさき・大きな まき貝の いす・光る あわ・ゆれる 海草（ウズーラ）
const BW = 256, BH = 144;

export const C12B_BG = {
  c12b_ocean: { sky: ['#3a80d0', '#5a98dc', '#7ab0e6', '#9ac8ee'], far: '#5a8ab8', near: '#3a6aa0', ground: ['#8a6a48', '#765a3c'], deco: 'c12b_ocean' },
  c12b_conch: { sky: ['#4a3048', '#6a4a62', '#8a6a7e', '#a88a9a'], far: '#7a5a72', near: '#5a3e56', ground: ['#d8c0c8', '#c0a6b0'], deco: 'c12b_conch' },
  c12b_hall: { sky: ['#0c0820', '#1a1236', '#281c4a', '#36285e'], far: '#2a1e4a', near: '#1e1438', ground: ['#2a2050', '#201840'], deco: 'c12b_hall' },
};
export const C12B_DECOS = new Set(Object.keys(C12B_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
const ring = (x, cx, cy, r, c, w = 1) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke(); };
// うずまき（cx, cy … まん中・r … 大きさ・turns … 回る 数）
function spiral(x, cx, cy, r, turns, c, w = 1, sy = 1) {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.beginPath();
  const n = Math.round(turns * 40);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * Math.PI * 2;
    const rr = r * t;
    const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * sy;
    if (i) x.lineTo(px, py);
    else x.moveTo(px, py);
  }
  x.stroke();
}
function puff(x, cx, cy, w, col) {
  x.fillStyle = col;
  for (let k = 0; k < 5; k++) {
    x.beginPath();
    x.ellipse(cx + (k - 2) * w * 0.22, cy - (k % 2) * w * 0.07, w * 0.2, w * 0.12, 0, 0, Math.PI * 2);
    x.fill();
  }
}

// 大うずの 海の 上
function drawOcean(x, hor) {
  for (const [cx, cy] of [[46, 18], [170, 12], [228, 30]]) puff(x, cx, cy, 34, 'rgba(255,255,255,0.8)');
  // 海
  x.fillStyle = '#2a68b0';
  x.fillRect(0, hor - 30, BW, 30);
  x.fillStyle = '#245aa0';
  x.fillRect(0, hor - 14, BW, 14);
  // とおくの 大うずの かべ（白い しぶき）
  x.fillStyle = 'rgba(240,250,255,0.85)';
  for (let i = 0; i < 26; i++) {
    const cx = i * 10 + (i % 2) * 4;
    const h = 6 + rnd(i, 2.3) * 8;
    x.beginPath();
    x.ellipse(cx, hor - 30, 7, h, 0, Math.PI, 0);
    x.fill();
  }
  // うず（海の 上）
  spiral(x, 190, hor - 20, 22, 2.2, 'rgba(255,255,255,0.55)', 1, 0.3);
  spiral(x, 60, hor - 10, 16, 2, 'rgba(255,255,255,0.45)', 1, 0.3);
  // 波の 線
  x.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 14; i++) x.fillRect(Math.round(rnd(i, 5.1) * 240), hor - 26 + Math.round(rnd(i, 6.7) * 22), 10, 1);
}
function oceanFloor(x, hor) {
  // 船の 甲板（板）と へり
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let cx = 6; cx < BW; cx += 16) x.fillRect(cx, hor + 2, 1, BH - hor);
  x.fillStyle = '#5a3a1e';
  x.fillRect(0, hor, BW, 3);
  x.fillStyle = 'rgba(255,240,200,0.12)';
  for (let i = 0; i < 10; i++) x.fillRect(Math.round(rnd(i, 3.9) * 246), hor + 5 + Math.round(rnd(i, 4.1) * (BH - hor - 8)), 8, 1);
  for (let i = 0; i < 8; i++) disc(x, rnd(i, 8.7) * 254, hor + 3 + rnd(i, 9.3) * 6, 1, 'rgba(255,255,255,0.7)');
}

// うず巻き貝の 館の 中
function drawConch(x, hor) {
  // まるい かべ（真珠色の 帯）
  for (let i = 0; i < 6; i++) {
    x.fillStyle = i % 2 ? 'rgba(255,230,240,0.10)' : 'rgba(255,255,255,0.06)';
    x.beginPath();
    x.ellipse(128, hor + 10, 150 - i * 22, hor - i * 14, 0, Math.PI, 0);
    x.fill();
  }
  // 大きな うずまきの もよう（おく）
  spiral(x, 128, hor - 46, 46, 2.6, 'rgba(255,220,235,0.4)', 2, 0.8);
  // かべの すじ
  x.strokeStyle = 'rgba(80,40,70,0.35)';
  x.lineWidth = 1;
  for (const a of [-1, 1]) for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.moveTo(128 + a * (40 + i * 26), 0);
    x.quadraticCurveTo(128 + a * (70 + i * 30), hor * 0.5, 128 + a * (50 + i * 28), hor);
    x.stroke();
  }
  // あわ
  for (let i = 0; i < 16; i++) ring(x, rnd(i, 2.9) * 250, 10 + rnd(i, 3.7) * (hor - 20), 1 + rnd(i, 4.4) * 2, 'rgba(230,250,255,0.6)');
  // 真珠
  for (const [cx, cy] of [[24, hor - 8], [232, hor - 10], [70, hor - 4]]) {
    disc(x, cx, cy, 4, '#f4eef4');
    disc(x, cx - 1, cy - 1, 1.5, '#ffffff');
  }
}
function conchFloor(x, hor) {
  x.fillStyle = 'rgba(120,70,100,0.25)';
  for (let y = hor + 6; y < BH; y += 9) x.fillRect(0, y, BW, 1);
  for (let i = 0; i < 7; i++) {
    x.fillStyle = 'rgba(255,240,248,0.35)';
    x.beginPath();
    x.ellipse(rnd(i, 5.9) * 250, hor + 6 + rnd(i, 6.3) * (BH - hor - 10), 10, 2, 0, 0, Math.PI * 2);
    x.fill();
  }
}

// 魔女の 広間
function drawHall(x, hor) {
  // 海草（左右で ゆれる 形）
  for (const [cx, h, col] of [[14, 70, '#2a5a3a'], [30, 52, '#1e4a30'], [226, 64, '#2a5a3a'], [244, 80, '#1e4a30']]) {
    x.strokeStyle = col;
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(cx, hor);
    x.bezierCurveTo(cx - 8, hor - h * 0.4, cx + 8, hor - h * 0.7, cx - 2, hor - h);
    x.stroke();
  }
  // 大きな まき貝の いす（おく）
  x.fillStyle = '#5a3a6a';
  x.beginPath();
  x.ellipse(128, hor - 34, 40, 34, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = '#7a5a8a';
  x.beginPath();
  x.ellipse(128, hor - 36, 34, 28, 0, 0, Math.PI * 2);
  x.fill();
  spiral(x, 128, hor - 36, 30, 2.4, 'rgba(40,20,60,0.7)', 2, 0.85);
  x.fillStyle = '#3a2448';
  x.fillRect(100, hor - 10, 56, 10);
  // 光る あわ（声の 玉の ような）
  for (let i = 0; i < 12; i++) {
    const cx = rnd(i, 1.7) * 250, cy = 8 + rnd(i, 2.1) * (hor - 30);
    disc(x, cx, cy, 2.5, i % 3 ? 'rgba(160,240,255,0.25)' : 'rgba(255,240,160,0.25)');
    disc(x, cx, cy, 1, i % 3 ? '#c0f4ff' : '#fff0b0');
  }
  // 上から さす 光（ほそい）
  x.fillStyle = 'rgba(160,200,255,0.06)';
  for (const sx of [60, 170]) {
    x.beginPath();
    x.moveTo(sx, 0);
    x.lineTo(sx + 12, 0);
    x.lineTo(sx + 34, hor);
    x.lineTo(sx + 18, hor);
    x.closePath();
    x.fill();
  }
}
function hallFloor(x, hor) {
  x.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = hor + 5; y < BH; y += 8) x.fillRect(0, y, BW, 1);
  // 床の うずの もよう
  spiral(x, 128, hor + 24, 40, 2, 'rgba(180,140,220,0.25)', 1, 0.3);
  for (let i = 0; i < 6; i++) disc(x, rnd(i, 7.3) * 250, hor + 4 + rnd(i, 7.9) * (BH - hor - 8), 1, 'rgba(160,240,255,0.5)');
}

export function drawC12bBg(x, d, hor) {
  if (d.deco === 'c12b_ocean') drawOcean(x, hor);
  else if (d.deco === 'c12b_conch') drawConch(x, hor);
  else drawHall(x, hor);
}
export function drawC12bFloorBg(x, d, hor) {
  if (d.deco === 'c12b_ocean') oceanFloor(x, hor);
  else if (d.deco === 'c12b_conch') conchFloor(x, hor);
  else hallFloor(x, hor);
}
