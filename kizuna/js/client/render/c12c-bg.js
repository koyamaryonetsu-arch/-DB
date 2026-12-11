// 第4部 第1章 第3幕「水をためる国」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c12c_valley  … かれ川の 谷: 白っぽい 暑い 空・赤茶の がけ・かれた 川の ひびわれた 川床・かれ木（かれ川の 道の 魔物）
// ・c12c_dam     … 大ダムの 中: コンクリートの かべ・太い パイプ・黄色と 黒の しま・赤い ランプ（大ダムの 魔物・バブルボーイ）
// ・c12c_control … ダムの 制御室: こい 紺の かべ・大きな まどの 向こうに ためた 水・メーターと ボタンの ならぶ 台・モニター（ワイダム）
const BW = 256, BH = 144;

export const C12C_BG = {
  c12c_valley: { sky: ['#e8d0a0', '#f0dcb0', '#f6e6c4', '#faf0d8'], far: '#c8946a', near: '#a8744a', ground: ['#c8a070', '#b48c5c'], deco: 'c12c_valley' },
  c12c_dam: { sky: ['#5a6070', '#6a7080', '#7a8090', '#8a90a0'], far: '#6a7080', near: '#4a5060', ground: ['#8a8e98', '#7a7e88'], deco: 'c12c_dam' },
  c12c_control: { sky: ['#101a30', '#18243e', '#20304e', '#283a5c'], far: '#1e2a46', near: '#141e36', ground: ['#3a4258', '#30384c'], deco: 'c12c_control' },
};
export const C12C_DECOS = new Set(Object.keys(C12C_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };

// かれ川の 谷
function drawValley(x, hor) {
  // あつい 太陽
  disc(x, 206, 22, 13, 'rgba(255,250,220,0.9)');
  disc(x, 206, 22, 18, 'rgba(255,240,180,0.25)');
  // とおくの 赤茶の がけ（左右）
  x.fillStyle = '#b07a50';
  x.beginPath();
  x.moveTo(0, hor);
  x.lineTo(0, hor - 60);
  x.lineTo(30, hor - 56);
  x.lineTo(52, hor - 40);
  x.lineTo(70, hor - 34);
  x.lineTo(96, hor);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(BW, hor);
  x.lineTo(BW, hor - 66);
  x.lineTo(226, hor - 58);
  x.lineTo(204, hor - 44);
  x.lineTo(180, hor - 36);
  x.lineTo(156, hor);
  x.closePath();
  x.fill();
  // がけの しま
  x.fillStyle = 'rgba(90,50,30,0.3)';
  for (let i = 0; i < 6; i++) {
    x.fillRect(0, hor - 52 + i * 8, 60 - i * 6, 1);
    x.fillRect(196 + i * 6, hor - 56 + i * 9, 60, 1);
  }
  // かれ木
  x.strokeStyle = '#5a3e2a';
  x.lineWidth = 2;
  for (const [tx, th] of [[112, 26], [146, 18]]) {
    x.beginPath();
    x.moveTo(tx, hor);
    x.lineTo(tx, hor - th);
    x.moveTo(tx, hor - th * 0.6);
    x.lineTo(tx - 7, hor - th * 0.9);
    x.moveTo(tx, hor - th * 0.75);
    x.lineTo(tx + 6, hor - th);
    x.stroke();
  }
}
function valleyFloor(x, hor) {
  // かれた 川床（まん中を 横に）と ひびわれ
  x.fillStyle = '#d8b888';
  x.fillRect(0, hor + 14, BW, 22);
  x.strokeStyle = 'rgba(90,60,30,0.45)';
  x.lineWidth = 1;
  for (let i = 0; i < 22; i++) {
    const cx = rnd(i, 3.3) * BW, cy = hor + 16 + rnd(i, 4.7) * 18;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx + 6 - rnd(i, 5.1) * 12, cy + 4);
    x.lineTo(cx + 10 - rnd(i, 6.3) * 20, cy + 1);
    x.stroke();
  }
  // 小石
  for (let i = 0; i < 12; i++) disc(x, rnd(i, 8.1) * 254, hor + 3 + rnd(i, 9.7) * (BH - hor - 6), 1.2, 'rgba(110,80,50,0.6)');
}

// 大ダムの 中
function drawDam(x, hor) {
  // コンクリートの かべの つなぎめ
  x.fillStyle = 'rgba(0,0,0,0.15)';
  for (let y = 10; y < hor; y += 22) x.fillRect(0, y, BW, 1);
  for (let i = 0; i < 9; i++) x.fillRect(14 + i * 30 + ((i % 2) * 10), 0, 1, hor);
  // 太い パイプ（2本）
  for (const [py, c, cd] of [[hor - 52, '#8a9aa8', '#5a6a78'], [hor - 30, '#a07a50', '#6a4a2a']]) {
    x.fillStyle = cd;
    x.fillRect(0, py, BW, 12);
    x.fillStyle = c;
    x.fillRect(0, py + 1, BW, 8);
    x.fillStyle = 'rgba(255,255,255,0.25)';
    x.fillRect(0, py + 2, BW, 2);
    x.fillStyle = cd;
    for (let i = 0; i < 6; i++) x.fillRect(20 + i * 44, py - 1, 4, 14);
  }
  // 赤い ランプ
  for (const lx of [40, 216]) {
    disc(x, lx, 16, 4, '#6a1a1a');
    disc(x, lx, 16, 3, '#ff4a4a');
    disc(x, lx, 16, 8, 'rgba(255,80,80,0.15)');
  }
}
function damFloor(x, hor) {
  // 黄色と 黒の しま（床の はし）
  for (let i = 0; i < 32; i++) {
    x.fillStyle = i % 2 ? '#1a1a1a' : '#e8c02a';
    x.beginPath();
    x.moveTo(i * 8, hor);
    x.lineTo(i * 8 + 8, hor);
    x.lineTo(i * 8 + 4, hor + 5);
    x.lineTo(i * 8 - 4, hor + 5);
    x.closePath();
    x.fill();
  }
  // 床の 鉄の 板
  x.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = hor + 12; y < BH; y += 12) x.fillRect(0, y, BW, 1);
  for (let i = 0; i < 10; i++) disc(x, rnd(i, 2.9) * 250, hor + 8 + rnd(i, 3.7) * (BH - hor - 10), 1, 'rgba(200,210,220,0.5)');
  // 水たまり
  x.fillStyle = 'rgba(90,160,220,0.35)';
  x.beginPath();
  x.ellipse(196, hor + 22, 20, 4, 0, 0, Math.PI * 2);
  x.fill();
}

// ダムの 制御室
function drawControl(x, hor) {
  // 大きな まど（向こうに ためた 水）
  x.fillStyle = '#0a1020';
  x.fillRect(40, 10, 176, hor - 40);
  x.fillStyle = '#2a68b0';
  x.fillRect(43, 13, 170, hor - 46);
  x.fillStyle = '#3a80c8';
  x.fillRect(43, 13 + (hor - 46) * 0.45, 170, (hor - 46) * 0.55);
  x.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 8; i++) x.fillRect(48 + rnd(i, 2.3) * 150, 18 + (hor - 46) * 0.45 + rnd(i, 4.1) * 30, 10, 1);
  // まどの わく
  x.fillStyle = '#0a1020';
  x.fillRect(126, 10, 3, hor - 40);
  // メーター（左右）
  for (const mx of [18, 238]) {
    disc(x, mx, 30, 9, '#c8ccd8');
    disc(x, mx, 30, 7, '#f0f0f8');
    x.strokeStyle = '#d8402a';
    x.lineWidth = 1.5;
    x.beginPath();
    x.moveTo(mx, 30);
    x.lineTo(mx + 5, 25);
    x.stroke();
  }
  // 台の ボタン（赤・青・黄）
  x.fillStyle = '#3a4258';
  x.fillRect(0, hor - 22, BW, 22);
  x.fillStyle = '#4a5670';
  x.fillRect(0, hor - 22, BW, 3);
  const cols = ['#ff4a4a', '#4a8aff', '#ffd02a', '#7dffb0'];
  for (let i = 0; i < 18; i++) disc(x, 10 + i * 14, hor - 12, 2.2, cols[i % cols.length]);
  // モニター
  for (const sx of [12, 214]) {
    x.fillStyle = '#0a1020';
    x.fillRect(sx, 46, 30, 22);
    x.fillStyle = '#1a6a4a';
    x.fillRect(sx + 2, 48, 26, 18);
    x.fillStyle = '#7dffb0';
    for (let k = 0; k < 4; k++) x.fillRect(sx + 4, 51 + k * 4, 8 + rnd(k + sx, 1.7) * 14, 1);
  }
}
function controlFloor(x, hor) {
  x.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = hor + 6; y < BH; y += 9) x.fillRect(0, y, BW, 1);
  for (let i = 0; i < 9; i++) x.fillRect(i * 30 + 6, hor, 1, BH - hor);
  // ケーブル
  x.strokeStyle = 'rgba(20,20,30,0.7)';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(0, hor + 18);
  x.bezierCurveTo(70, hor + 30, 150, hor + 8, BW, hor + 24);
  x.stroke();
}

export function drawC12cBg(x, d, hor) {
  if (d.deco === 'c12c_valley') drawValley(x, hor);
  else if (d.deco === 'c12c_dam') drawDam(x, hor);
  else drawControl(x, hor);
}
export function drawC12cFloorBg(x, d, hor) {
  if (d.deco === 'c12c_valley') valleyFloor(x, hor);
  else if (d.deco === 'c12c_dam') damFloor(x, hor);
  else controlFloor(x, hor);
}
