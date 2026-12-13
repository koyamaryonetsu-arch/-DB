// 第4部 第2章 第4幕「四つの王の約束」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c13d_lake  … まんなかの湖: 夕方の 空・ひろい 湖・とおくの 島に 四つ角の 塔・水面の きらきら（湖の 魔物）
// ・c13d_tower … 四つ角の 塔の 中: 石の かべ・4つの 国の 色の たれ幕（水・実り・明かり・風）・しるしを のせる 台（塔の 魔物・ポケット団）
// ・c13d_top   … 塔の 上の 円い 部屋: まるい かべと 大きな まど（外は 夜の 湖）・まん中の 円い 話し合いの 机・4つの いす（ほしがりの影）
const BW = 256, BH = 144;

export const C13D_BG = {
  c13d_lake: { sky: ['#e8a070', '#f0b888', '#f4d0a8', '#f8e4c8'], far: '#6a7a9a', near: '#3a6a8a', ground: ['#3a6a9a', '#2e5a88'], deco: 'c13d_lake' },
  c13d_tower: { sky: ['#3a3a46', '#44444e', '#4e4e58', '#5a5a64'], far: '#3a3a44', near: '#30303a', ground: ['#6a6672', '#5a5662'], deco: 'c13d_tower' },
  c13d_top: { sky: ['#1a1830', '#24223e', '#2e2c4c', '#3a385a'], far: '#2a2840', near: '#22203a', ground: ['#5a5068', '#4a4258'], deco: 'c13d_top' },
};
export const C13D_DECOS = new Set(Object.keys(C13D_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
// 4つの 国の 色（水・実り・明かり・風）
const KINGDOM = ['#4aa0e8', '#e0b040', '#fff080', '#4ac08a'];
// 四つ角の 塔（cx・by … ねもと・h … 高さ）
function fourTower(x, cx, by, h, body = '#7a7a8a', roof = '#4a4a6a') {
  const w = h * 0.36;
  x.fillStyle = body;
  x.fillRect(Math.round(cx - w / 2), Math.round(by - h), Math.round(w), Math.round(h));
  // 四つ角の 小さな とんがり（4つの 国の 色）
  for (let i = 0; i < 4; i++) {
    const px = cx - w / 2 + (i * w) / 3;
    x.fillStyle = body;
    x.fillRect(Math.round(px - h * 0.04), Math.round(by - h - h * 0.12), Math.max(1, Math.round(h * 0.08)), Math.round(h * 0.12));
    x.fillStyle = KINGDOM[i];
    x.beginPath();
    x.moveTo(px - h * 0.06, by - h - h * 0.12);
    x.lineTo(px + h * 0.06, by - h - h * 0.12);
    x.lineTo(px, by - h - h * 0.24);
    x.closePath();
    x.fill();
  }
  // まん中の 円い 屋根
  x.fillStyle = roof;
  x.beginPath();
  x.arc(cx, by - h, w * 0.4, Math.PI, 0);
  x.fill();
  // まど
  x.fillStyle = '#ffe8a0';
  for (let i = 0; i < 3; i++) x.fillRect(Math.round(cx - 1), Math.round(by - h * (0.3 + i * 0.22)), 2, Math.max(1, Math.round(h * 0.08)));
}

// ── まんなかの湖 ──
function drawLake(x, hor) {
  // 夕日
  disc(x, 196, hor - 22, 14, 'rgba(255,220,150,0.85)');
  disc(x, 196, hor - 22, 10, 'rgba(255,240,200,0.95)');
  // 雲
  for (const [cx, cy, r] of [[34, 20, 7], [46, 18, 9], [58, 21, 6], [130, 28, 8], [142, 26, 10], [154, 29, 6]]) disc(x, cx, cy, r, 'rgba(255,236,220,0.7)');
  // とおくの 岸
  x.fillStyle = '#6a7a9a';
  x.beginPath();
  x.moveTo(0, hor - 8);
  for (let px = 0; px <= BW; px += 16) x.lineTo(px, hor - 9 - Math.abs(Math.sin(px * 0.05)) * 6);
  x.lineTo(BW, hor);
  x.lineTo(0, hor);
  x.closePath();
  x.fill();
  // 島と 四つ角の 塔
  x.fillStyle = '#4a6a5a';
  x.beginPath();
  x.ellipse(96, hor - 2, 30, 6, 0, Math.PI, 0);
  x.fill();
  fourTower(x, 96, hor - 6, 34);
}
function lakeFloor(x, hor) {
  // 水面の きらきら（夕日の 光の 道）
  for (let i = 0; i < 40; i++) {
    const px = Math.round(rnd(i, 2.1) * 254);
    const py = Math.round(hor + 3 + rnd(i, 3.7) * (BH - hor - 6));
    x.fillStyle = 'rgba(200,230,255,0.35)';
    x.fillRect(px, py, 3 + Math.round(rnd(i, 5.3) * 5), 1);
  }
  x.fillStyle = 'rgba(255,220,150,0.35)';
  for (let y = hor + 2; y < BH; y += 4) x.fillRect(190 - (y - hor) * 0.2, y, 12 + (y - hor) * 0.3, 1);
  // 手前の 船の へり
  x.fillStyle = '#6a4a2a';
  x.fillRect(0, BH - 8, BW, 8);
  x.fillStyle = '#8a6a3a';
  x.fillRect(0, BH - 8, BW, 2);
}

// ── 四つ角の 塔の 中 ──
function drawTower(x, hor) {
  // 石の かべ（れんが）
  x.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = 4; y < hor; y += 8) {
    x.fillRect(0, y, BW, 1);
    for (let px = (y / 8) % 2 ? 0 : 8; px < BW; px += 16) x.fillRect(px, y - 7, 1, 7);
  }
  // 4つの 国の たれ幕（水・実り・明かり・風）
  for (let i = 0; i < 4; i++) {
    const cx = 40 + i * 58;
    x.fillStyle = '#2a2a34';
    x.fillRect(cx - 12, 8, 24, 2);
    x.fillStyle = KINGDOM[i];
    x.beginPath();
    x.moveTo(cx - 10, 10);
    x.lineTo(cx + 10, 10);
    x.lineTo(cx + 10, 44);
    x.lineTo(cx, 38);
    x.lineTo(cx - 10, 44);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgba(255,255,255,0.35)';
    x.fillRect(cx - 8, 12, 2, 26);
    // しるしの もよう（まるい 印）
    disc(x, cx, 24, 4, 'rgba(255,255,255,0.6)');
  }
  // しるしを のせる 台（4つ）
  for (let i = 0; i < 4; i++) {
    const cx = 40 + i * 58;
    x.fillStyle = '#5a5a66';
    x.fillRect(cx - 7, hor - 14, 14, 14);
    x.fillStyle = '#7a7a86';
    x.fillRect(cx - 9, hor - 16, 18, 3);
    disc(x, cx, hor - 20, 3, KINGDOM[i]);
  }
  // はしら
  for (const px of [10, 246]) {
    x.fillStyle = '#34343e';
    x.fillRect(px - 6, 0, 12, hor);
    x.fillStyle = 'rgba(255,255,255,0.06)';
    x.fillRect(px - 6, 0, 2, hor);
  }
}
function towerFloor(x, hor) {
  // 石の ゆか
  x.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = hor + 8; y < BH; y += 10) x.fillRect(0, y, BW, 1);
  for (let i = 0; i < 14; i++) x.fillRect(Math.round(rnd(i, 1.9) * 250), hor + 2 + Math.round(rnd(i, 2.7) * (BH - hor - 8)), 1, 8);
  // 4つの 色の じゅうたん（まん中）
  for (let i = 0; i < 4; i++) {
    x.fillStyle = KINGDOM[i];
    x.globalAlpha = 0.35;
    x.fillRect(96 + i * 16, hor + 2, 16, BH - hor - 2);
  }
  x.globalAlpha = 1;
}

// ── 塔の 上の 円い 部屋 ──
function drawTop(x, hor) {
  // まるい かべ（上が 丸い）
  x.fillStyle = '#3a3450';
  x.beginPath();
  x.moveTo(0, hor);
  x.lineTo(0, 30);
  x.quadraticCurveTo(128, -16, BW, 30);
  x.lineTo(BW, hor);
  x.closePath();
  x.fill();
  // 大きな まど 3つ（外は 夜の 湖と 星）
  for (const [cx, w] of [[54, 36], [128, 44], [202, 36]]) {
    x.fillStyle = '#141a3a';
    x.beginPath();
    x.moveTo(cx - w / 2, hor - 14);
    x.lineTo(cx - w / 2, 34);
    x.arc(cx, 34, w / 2, Math.PI, 0);
    x.lineTo(cx + w / 2, hor - 14);
    x.closePath();
    x.fill();
    // 湖の 水面（まどの 下の 方）
    x.fillStyle = '#2a4a7a';
    x.fillRect(cx - w / 2, hor - 30, w, 16);
    x.fillStyle = 'rgba(200,230,255,0.4)';
    for (let i = 0; i < 4; i++) x.fillRect(Math.round(cx - w / 2 + rnd(i + cx, 2) * (w - 6)), hor - 26 + i * 3, 5, 1);
    // 星
    x.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) x.fillRect(Math.round(cx - w / 2 + 3 + rnd(i + cx, 3.1) * (w - 6)), Math.round(22 + rnd(i + cx, 4.3) * 30), 1, 1);
    // まどの わく
    x.strokeStyle = '#8a7aa0';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(cx - w / 2, hor - 14);
    x.lineTo(cx - w / 2, 34);
    x.arc(cx, 34, w / 2, Math.PI, 0);
    x.lineTo(cx + w / 2, hor - 14);
    x.stroke();
    x.fillStyle = '#8a7aa0';
    x.fillRect(cx - 1, 18, 2, hor - 32);
  }
  // 4つの 国の 色の 小さな 明かり（かべ）
  for (let i = 0; i < 4; i++) {
    const cx = 18 + i * 74;
    disc(x, cx, 28, 5, 'rgba(255,255,255,0.15)');
    disc(x, cx, 28, 3, KINGDOM[i]);
  }
}
function topFloor(x, hor) {
  // 石だたみ（円を かく）
  x.strokeStyle = 'rgba(0,0,0,0.25)';
  x.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.ellipse(128, hor + 30, 50 + i * 30, 10 + i * 6, 0, 0, Math.PI * 2);
    x.stroke();
  }
  // まん中の 円い 話し合いの 机（奥）と 4つの いす
  x.fillStyle = '#6a4a3a';
  x.beginPath();
  x.ellipse(128, hor + 6, 30, 6, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = '#8a6a4a';
  x.beginPath();
  x.ellipse(128, hor + 5, 28, 5, 0, 0, Math.PI * 2);
  x.fill();
  for (let i = 0; i < 4; i++) {
    const cx = 86 + i * 28;
    x.fillStyle = '#4a3a2e';
    x.fillRect(cx - 4, hor - 2, 8, 6);
    disc(x, cx, hor - 4, 2, KINGDOM[i]);
  }
}

export function drawC13dBg(x, d, hor) {
  if (d.deco === 'c13d_lake') drawLake(x, hor);
  else if (d.deco === 'c13d_tower') drawTower(x, hor);
  else drawTop(x, hor);
}
export function drawC13dFloorBg(x, d, hor) {
  if (d.deco === 'c13d_lake') lakeFloor(x, hor);
  else if (d.deco === 'c13d_tower') towerFloor(x, hor);
  else topFloor(x, hor);
}
