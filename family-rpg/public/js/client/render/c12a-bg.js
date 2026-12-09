// 第4部 第1章 第1幕「流れついた手紙」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c12a_forest … ミドリナの 森の おく: 大きな 古い 木の みき・木もれ日・こけ（森の 魔物）
// ・c12a_ship   … 砂に うもれた 大昔の 船の 中: 木の かべと はしら・まるい まど（砂が さらさら 入る）・たる（船の 魔物・ポケット団）
// ・c12a_isle   … 月の わたの 島: 夜空と 大きな 月・ふわふわの 月の わた（島の 魔物）
// ・c12a_port   … カモメ港の 進水式: 青い 空・かもめ・港の 家と 灯台・できた ばかりの 船の へさき・旗（大ダコ）
const BW = 256, BH = 144;

export const C12A_BG = {
  c12a_forest: { sky: ['#0e2a16', '#1a3a20', '#24502a', '#2e6232'], far: '#1e4424', near: '#163a1c', ground: ['#3a5a2a', '#2e4a22'], deco: 'c12a_forest' },
  c12a_ship: { sky: ['#1e140c', '#2a1c10', '#3a2816', '#4a321c'], far: '#3a2614', near: '#2e1e10', ground: ['#6a4a2a', '#5a3e22'], deco: 'c12a_ship' },
  c12a_isle: { sky: ['#0a0c28', '#141a48', '#202a66', '#2e3a80'], far: '#2a3270', near: '#1e2658', ground: ['#d8d0b8', '#c0b89e'], deco: 'c12a_isle' },
  c12a_port: { sky: ['#4a9ae0', '#6ab0ea', '#8ac4f0', '#aad6f6'], far: '#6a8aa8', near: '#5a7896', ground: ['#8a6a48', '#765a3c'], deco: 'c12a_port' },
};
export const C12A_DECOS = new Set(Object.keys(C12A_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
function puff(x, cx, cy, w, col) {
  x.fillStyle = col;
  for (let k = 0; k < 5; k++) {
    x.beginPath();
    x.ellipse(cx + (k - 2) * w * 0.22, cy - (k % 2) * w * 0.07, w * 0.2, w * 0.12, 0, 0, Math.PI * 2);
    x.fill();
  }
}

// 森の おく
function drawForest(x, hor) {
  // 木もれ日（ななめの 光）
  x.fillStyle = 'rgba(255,240,170,0.08)';
  for (const sx of [40, 120, 190]) {
    x.beginPath();
    x.moveTo(sx, 0);
    x.lineTo(sx + 18, 0);
    x.lineTo(sx + 50, hor);
    x.lineTo(sx + 26, hor);
    x.closePath();
    x.fill();
  }
  // 大きな 古い 木の みき（おく と 手前）
  for (const [cx, w, col] of [[30, 26, '#2a2014'], [100, 16, '#342818'], [176, 20, '#2e2416'], [234, 30, '#2a2014']]) {
    x.fillStyle = col;
    x.fillRect(cx - w / 2, 0, w, hor);
    x.fillStyle = 'rgba(120,180,90,0.35)';
    for (let y = 10; y < hor; y += 14) x.fillRect(cx - w / 2, y + (cx % 7), Math.round(w * 0.4), 3);
  }
  // 葉の かたまり（上）
  for (let i = 0; i < 8; i++) puff(x, 16 + i * 32, 10 + (i % 2) * 6, 40, i % 2 ? '#1e4a22' : '#245a28');
  // 光る 小さな つぶ
  for (let i = 0; i < 14; i++) disc(x, rnd(i, 3.1) * 250, 20 + rnd(i, 4.3) * (hor - 30), 0.9, i % 3 ? '#d8ffb0' : '#fff2a0');
}
function forestFloor(x, hor) {
  x.fillStyle = 'rgba(160,220,120,0.3)';
  for (let i = 0; i < 22; i++) x.fillRect(Math.round(rnd(i, 2.7) * 250), hor + 3 + Math.round(rnd(i, 3.9) * (BH - hor - 6)), 3, 1);
  // 木の 根
  x.strokeStyle = 'rgba(40,28,16,0.6)';
  x.lineWidth = 2;
  for (const [a, b] of [[20, 60], [150, 210]]) {
    x.beginPath();
    x.moveTo(a, hor + 2);
    x.quadraticCurveTo((a + b) / 2, hor + 14, b, hor + 6);
    x.stroke();
  }
}
// 砂に うもれた 船の 中
function drawShip(x, hor) {
  // 木の かべ（板）
  x.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 6; y < hor; y += 9) x.fillRect(0, y, BW, 1);
  // はしら
  for (const cx of [22, 128, 234]) {
    x.fillStyle = '#2a1a0c';
    x.fillRect(cx - 5, 0, 10, hor);
    x.fillStyle = '#5a3e22';
    x.fillRect(cx - 4, 0, 3, hor);
  }
  // まるい まど（砂が さらさら）
  for (const cx of [72, 182]) {
    disc(x, cx, hor - 50, 11, '#2a1a0c');
    disc(x, cx, hor - 50, 9, '#e8c878');
    x.fillStyle = '#c8a050';
    x.fillRect(cx - 9, hor - 50, 18, 9);
    x.fillStyle = 'rgba(232,200,120,0.5)';
    for (let k = 0; k < 6; k++) x.fillRect(cx - 2 + (k % 3), hor - 40 + k * 6, 1, 3);
  }
  // たる・ロープ
  for (const cx of [44, 206]) {
    x.fillStyle = '#5a3a1a';
    x.fillRect(cx - 10, hor - 22, 20, 22);
    x.fillStyle = '#3a2410';
    x.fillRect(cx - 10, hor - 18, 20, 2);
    x.fillRect(cx - 10, hor - 6, 20, 2);
  }
  x.strokeStyle = '#b89a60';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(100, 8);
  x.quadraticCurveTo(128, 30, 156, 8);
  x.stroke();
}
function shipFloor(x, hor) {
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = hor + 5; y < BH; y += 7) x.fillRect(0, y, BW, 1);
  // 床に たまった 砂
  x.fillStyle = 'rgba(232,200,120,0.55)';
  for (let i = 0; i < 6; i++) {
    x.beginPath();
    x.ellipse(rnd(i, 5.3) * 250, hor + 6 + rnd(i, 6.1) * (BH - hor - 10), 14, 3, 0, 0, Math.PI * 2);
    x.fill();
  }
}
// 月の わたの 島
function drawIsle(x, hor) {
  for (let i = 0; i < 30; i++) {
    x.fillStyle = i % 5 ? '#ffffff' : '#fff0b0';
    x.fillRect(Math.round(rnd(i, 1.9) * 254), Math.round(rnd(i, 2.7) * (hor - 30)), 1, 1);
  }
  // 大きな 月
  disc(x, 196, 34, 20, '#fff4c8');
  disc(x, 190, 30, 5, '#f0e0a8');
  disc(x, 204, 42, 3, '#f0e0a8');
  // 遠くの 月の都（三日月の 形の かげ）
  x.fillStyle = '#3a4480';
  x.fillRect(30, hor - 26, 4, 26);
  x.fillRect(44, hor - 34, 5, 34);
  x.fillRect(58, hor - 22, 4, 22);
  // 月の わた（ふわふわ）
  for (let i = 0; i < 7; i++) puff(x, 12 + i * 40, hor - 4 + (i % 2) * 3, 40, i % 2 ? '#e8e0c8' : '#f4eed8');
}
function isleFloor(x, hor) {
  for (let i = 0; i < 12; i++) puff(x, rnd(i, 3.3) * 250, hor + 8 + rnd(i, 4.7) * (BH - hor - 14), 14, 'rgba(255,250,230,0.55)');
}
// カモメ港の 進水式
function drawPort(x, hor) {
  // 雲・かもめ
  for (const [cx, cy] of [[40, 20], [150, 14], [220, 28]]) puff(x, cx, cy, 34, 'rgba(255,255,255,0.85)');
  x.strokeStyle = '#ffffff';
  x.lineWidth = 1;
  for (const [cx, cy] of [[90, 30], [104, 24], [176, 40]]) {
    x.beginPath();
    x.moveTo(cx - 4, cy);
    x.quadraticCurveTo(cx - 2, cy - 3, cx, cy);
    x.quadraticCurveTo(cx + 2, cy - 3, cx + 4, cy);
    x.stroke();
  }
  // 港の 家と 灯台（左 おく）
  for (const [cx, w, h, col] of [[12, 16, 18, '#e8d8b8'], [30, 14, 24, '#d8c8a8'], [48, 18, 16, '#f0e0c0']]) {
    x.fillStyle = col;
    x.fillRect(cx - w / 2, hor - 14 - h, w, h);
    x.fillStyle = '#c85a3a';
    x.beginPath();
    x.moveTo(cx - w / 2 - 2, hor - 14 - h);
    x.lineTo(cx, hor - 22 - h);
    x.lineTo(cx + w / 2 + 2, hor - 14 - h);
    x.closePath();
    x.fill();
  }
  x.fillStyle = '#f4f4f4';
  x.fillRect(64, hor - 64, 8, 50);
  x.fillStyle = '#c83a3a';
  x.fillRect(64, hor - 50, 8, 6);
  x.fillRect(64, hor - 34, 8, 6);
  disc(x, 68, hor - 68, 4, '#ffe080');
  // 海（とおく）
  x.fillStyle = '#3a78c0';
  x.fillRect(0, hor - 14, BW, 14);
  x.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 12; i++) x.fillRect(Math.round(rnd(i, 7.7) * 240), hor - 12 + (i % 3) * 4, 10, 1);
  // できた ばかりの 船の へさき（右）・旗の ロープ
  x.fillStyle = '#7a4a24';
  x.beginPath();
  x.moveTo(196, hor - 6);
  x.lineTo(256, hor - 6);
  x.lineTo(256, hor - 40);
  x.lineTo(214, hor - 30);
  x.closePath();
  x.fill();
  x.fillStyle = '#a86a34';
  x.fillRect(214, hor - 30, 42, 3);
  x.fillStyle = '#5a3418';
  x.fillRect(236, hor - 96, 4, 70);
  x.fillStyle = '#f8f4e8';
  x.beginPath();
  x.moveTo(240, hor - 92);
  x.lineTo(256, hor - 84);
  x.lineTo(256, hor - 44);
  x.lineTo(240, hor - 50);
  x.closePath();
  x.fill();
  x.strokeStyle = '#8a7a60';
  x.beginPath();
  x.moveTo(72, hor - 60);
  x.lineTo(236, hor - 94);
  x.stroke();
  const flags = ['#e84a4a', '#ffd040', '#4ab04a', '#4a8ae8', '#e87ac8'];
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const fx = 72 + (236 - 72) * t, fy = hor - 60 + (-34) * t + 3;
    x.fillStyle = flags[i % flags.length];
    x.beginPath();
    x.moveTo(fx - 3, fy - 2);
    x.lineTo(fx + 3, fy - 2);
    x.lineTo(fx, fy + 4);
    x.closePath();
    x.fill();
  }
}
function portFloor(x, hor) {
  // 港の 板の 道（さんばし）
  x.fillStyle = 'rgba(0,0,0,0.2)';
  for (let cx = 8; cx < BW; cx += 18) x.fillRect(cx, hor + 2, 1, BH - hor);
  x.fillStyle = 'rgba(255,240,200,0.15)';
  for (let i = 0; i < 10; i++) x.fillRect(Math.round(rnd(i, 3.7) * 246), hor + 4 + Math.round(rnd(i, 4.9) * (BH - hor - 8)), 8, 1);
  // しぶき
  for (let i = 0; i < 8; i++) disc(x, rnd(i, 8.3) * 254, hor + 3 + rnd(i, 9.1) * 8, 1, 'rgba(255,255,255,0.7)');
}

export function drawC12aBg(x, d, hor) {
  if (d.deco === 'c12a_forest') drawForest(x, hor);
  else if (d.deco === 'c12a_ship') drawShip(x, hor);
  else if (d.deco === 'c12a_isle') drawIsle(x, hor);
  else drawPort(x, hor);
}
export function drawC12aFloorBg(x, d, hor) {
  if (d.deco === 'c12a_forest') forestFloor(x, hor);
  else if (d.deco === 'c12a_ship') shipFloor(x, hor);
  else if (d.deco === 'c12a_isle') isleFloor(x, hor);
  else portFloor(x, hor);
}
