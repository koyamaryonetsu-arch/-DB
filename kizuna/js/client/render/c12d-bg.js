// 第4部 第1章 第4幕「みなもとの約束」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c12d_cave … みなもとの 山の 洞窟: こい 青みどりの 岩の かべ・おくに 滝の うらがわ（白い 水の すじ）・水の 流れる 道・光る こけ
//   （山の 洞窟の 魔物・ポケット団の ロボ）
// ・c12d_lake … みなもと湖: 高い 山の 空・雪の ある 山・広い 湖・ほとりの 岩と 草（湖の まわりの 魔物・ガブリュウ）
const BW = 256, BH = 144;

export const C12D_BG = {
  c12d_cave: { sky: ['#0e1e24', '#14282e', '#1a323a', '#203c44'], far: '#1e3a40', near: '#142a30', ground: ['#3a5048', '#30443e'], deco: 'c12d_cave' },
  c12d_lake: { sky: ['#6ab0e8', '#8ac4ee', '#aad6f4', '#cce6f8'], far: '#7a96b0', near: '#5a7a68', ground: ['#6a9a5a', '#5a8a4c'], deco: 'c12d_lake' },
};
export const C12D_DECOS = new Set(Object.keys(C12D_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };

// みなもとの 山の 洞窟（滝の うら）
function drawCave(x, hor) {
  // おくの 滝（白い 水の すじ。うらがわ から 見る）
  x.fillStyle = 'rgba(150,210,230,0.25)';
  x.fillRect(84, 0, 88, hor);
  for (let i = 0; i < 22; i++) {
    const sx = 86 + rnd(i, 1.3) * 84;
    x.fillStyle = `rgba(230,250,255,${0.25 + rnd(i, 2.1) * 0.35})`;
    x.fillRect(Math.round(sx), 0, 1 + Math.round(rnd(i, 3.7)), hor);
  }
  // 岩の かべ（左右から 入口の 形）
  x.fillStyle = '#18302e';
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(96, 0);
  x.lineTo(84, 30);
  x.lineTo(90, 62);
  x.lineTo(78, hor);
  x.lineTo(0, hor);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(BW, 0);
  x.lineTo(160, 0);
  x.lineTo(172, 26);
  x.lineTo(166, 58);
  x.lineTo(180, hor);
  x.lineTo(BW, hor);
  x.closePath();
  x.fill();
  // 岩の すじ
  x.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 8; i++) {
    x.fillRect(4 + i * 9, 14 + rnd(i, 4.1) * 40, 12, 1);
    x.fillRect(184 + i * 9, 10 + rnd(i, 5.3) * 44, 12, 1);
  }
  // 光る こけ
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : 0;
    const px = side ? 178 + rnd(i, 6.1) * 74 : 4 + rnd(i, 6.7) * 70;
    disc(x, px, 20 + rnd(i, 7.9) * (hor - 28), 1.2, 'rgba(140,255,190,0.75)');
  }
  // 天井の しずく
  x.fillStyle = 'rgba(180,230,255,0.7)';
  for (let i = 0; i < 6; i++) x.fillRect(20 + i * 40 + Math.round(rnd(i, 9.2) * 10), 4 + Math.round(rnd(i, 8.8) * 10), 1, 3);
}
function caveFloor(x, hor) {
  // 水の 流れる 道（まん中を 手前へ）
  x.fillStyle = 'rgba(90,170,210,0.45)';
  x.beginPath();
  x.moveTo(108, hor);
  x.lineTo(148, hor);
  x.lineTo(176, BH);
  x.lineTo(80, BH);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgba(230,250,255,0.5)';
  for (let i = 0; i < 8; i++) x.fillRect(96 + Math.round(rnd(i, 2.9) * 60), hor + 6 + i * 6, 6, 1);
  // 岩の すじ
  x.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = hor + 8; y < BH; y += 10) x.fillRect(0, y, 70, 1), x.fillRect(186, y, 70, 1);
}

// みなもと湖
function drawLake(x, hor) {
  // 雪の ある 遠くの 山
  x.fillStyle = '#8aa2bc';
  x.beginPath();
  x.moveTo(0, hor - 30);
  x.lineTo(40, hor - 62);
  x.lineTo(78, hor - 36);
  x.lineTo(120, hor - 72);
  x.lineTo(168, hor - 40);
  x.lineTo(208, hor - 66);
  x.lineTo(BW, hor - 34);
  x.lineTo(BW, hor);
  x.lineTo(0, hor);
  x.closePath();
  x.fill();
  x.fillStyle = '#f4f8ff';
  for (const [px, py, w] of [[40, hor - 62, 10], [120, hor - 72, 14], [208, hor - 66, 11]]) {
    x.beginPath();
    x.moveTo(px - w, py + w * 0.9);
    x.lineTo(px, py);
    x.lineTo(px + w, py + w * 0.9);
    x.closePath();
    x.fill();
  }
  // 白い 雲
  for (const [cx, cy] of [[54, 22], [180, 16]]) {
    disc(x, cx, cy, 7, 'rgba(255,255,255,0.85)');
    disc(x, cx + 9, cy + 2, 6, 'rgba(255,255,255,0.85)');
    disc(x, cx - 8, cy + 3, 5, 'rgba(255,255,255,0.85)');
  }
  // 湖（地平線の 少し 上まで 広がる 水面）
  x.fillStyle = '#3a86c8';
  x.fillRect(0, hor - 14, BW, 14);
  x.fillStyle = 'rgba(200,235,255,0.7)';
  for (let i = 0; i < 14; i++) x.fillRect(Math.round(rnd(i, 3.3) * 240), hor - 12 + Math.round(rnd(i, 4.4) * 10), 6 + Math.round(rnd(i, 5.5) * 8), 1);
}
function lakeFloor(x, hor) {
  // 手前の 湖の 水（地面の 上の 方）
  x.fillStyle = 'rgba(60,140,210,0.55)';
  x.fillRect(0, hor, BW, 10);
  x.fillStyle = 'rgba(220,245,255,0.6)';
  for (let i = 0; i < 10; i++) x.fillRect(Math.round(rnd(i, 6.6) * 240), hor + 2 + Math.round(rnd(i, 7.7) * 6), 8, 1);
  // ほとりの 草と 小石
  x.fillStyle = 'rgba(40,90,40,0.45)';
  for (let i = 0; i < 24; i++) x.fillRect(Math.round(rnd(i, 8.1) * 252), hor + 14 + Math.round(rnd(i, 9.3) * (BH - hor - 18)), 1, 3);
  for (let i = 0; i < 8; i++) disc(x, rnd(i, 2.2) * BW, hor + 16 + rnd(i, 1.7) * (BH - hor - 20), 1.5, 'rgba(200,200,190,0.7)');
}

export function drawC12dBg(x, d, hor) {
  if (d.deco === 'c12d_cave') drawCave(x, hor);
  else drawLake(x, hor);
}
export function drawC12dFloorBg(x, d, hor) {
  if (d.deco === 'c12d_cave') caveFloor(x, hor);
  else lakeFloor(x, hor);
}
