// 第4部 第2章 第1幕「食べ物の国」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の まま かく。hor … 地面の たかさ）
// ・c13a_road  … ハーベスタへの 道: 青い 空・金色の 麦畑・とおくの 風車と 町の 屋根・かかし（道の 魔物）
// ・c13a_store … 大食料庫: 木の かべと 太い はしら・たなに ならんだ つぼ・たる・パンの 山・ランプの あかり（食料庫の 魔物・3きょうだい）
// ・c13a_cave  … 森の 洞窟: こけむした 岩の 入口・おくに ぬすんだ ごちそうの 山・森の 木の 根（洞窟の 魔物・グリンチョ）
const BW = 256, BH = 144;

export const C13A_BG = {
  c13a_road: { sky: ['#6ab4f0', '#8ac6f2', '#acd8f6', '#d0eaf8'], far: '#8ab06a', near: '#c8a040', ground: ['#c8a050', '#b08a40'], deco: 'c13a_road' },
  c13a_store: { sky: ['#2a1a10', '#3a2416', '#4a2e1c', '#5a3a22'], far: '#4a3020', near: '#3a2418', ground: ['#6a4a2e', '#5a3e26'], deco: 'c13a_store' },
  c13a_cave: { sky: ['#14201a', '#1a2a20', '#203426', '#283e2c'], far: '#2a3a2a', near: '#1e2e20', ground: ['#4a5236', '#3e462e'], deco: 'c13a_cave' },
};
export const C13A_DECOS = new Set(Object.keys(C13A_BG));

const rnd = (i, s = 1) => {
  const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };

// ── ハーベスタへの 道 ──
function drawRoad(x, hor) {
  // 白い 雲
  for (const [cx, cy] of [[46, 20], [150, 14], [214, 26]]) {
    disc(x, cx, cy, 7, 'rgba(255,255,255,0.9)');
    disc(x, cx + 9, cy + 2, 6, 'rgba(255,255,255,0.9)');
    disc(x, cx - 8, cy + 3, 5, 'rgba(255,255,255,0.9)');
  }
  // とおくの 丘
  x.fillStyle = '#8ab06a';
  x.beginPath();
  x.moveTo(0, hor - 16);
  x.quadraticCurveTo(60, hor - 34, 120, hor - 18);
  x.quadraticCurveTo(190, hor - 4, BW, hor - 22);
  x.lineTo(BW, hor);
  x.lineTo(0, hor);
  x.closePath();
  x.fill();
  // 町の 屋根（とおく 右）
  for (const [px, w, c] of [[188, 12, '#c8503a'], [202, 10, '#d8783a'], [214, 14, '#c8503a']]) {
    x.fillStyle = '#e8dcc0';
    x.fillRect(px, hor - 24, w, 8);
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(px - 2, hor - 24);
    x.lineTo(px + w / 2, hor - 32);
    x.lineTo(px + w + 2, hor - 24);
    x.closePath();
    x.fill();
  }
  // 風車（とおく 左）
  x.fillStyle = '#e8dcc0';
  x.fillRect(38, hor - 36, 8, 18);
  x.fillStyle = '#8a5a2a';
  x.beginPath();
  x.moveTo(36, hor - 36);
  x.lineTo(42, hor - 42);
  x.lineTo(48, hor - 36);
  x.closePath();
  x.fill();
  x.strokeStyle = '#6a4a2a';
  x.lineWidth = 1;
  for (const a of [0.4, 1.97, 3.54, 5.11]) {
    x.beginPath();
    x.moveTo(42, hor - 36);
    x.lineTo(42 + Math.cos(a) * 12, hor - 36 + Math.sin(a) * 12);
    x.stroke();
  }
  // 金色の 麦畑（地平線の 少し 上まで）
  x.fillStyle = '#e0b84a';
  x.fillRect(0, hor - 10, BW, 10);
  x.fillStyle = 'rgba(255,230,140,0.8)';
  for (let i = 0; i < 40; i++) x.fillRect(Math.round(rnd(i, 1.9) * 252), hor - 10 + Math.round(rnd(i, 2.7) * 8), 1, 3);
  // かかし
  x.fillStyle = '#6a4a2a';
  x.fillRect(150, hor - 22, 2, 16);
  x.fillRect(143, hor - 18, 16, 2);
  disc(x, 151, hor - 24, 3, '#f0d8a0');
  x.fillStyle = '#c8503a';
  x.fillRect(147, hor - 28, 8, 3);
}
function roadFloor(x, hor) {
  // まん中の 土の 道
  x.fillStyle = 'rgba(150,110,60,0.55)';
  x.beginPath();
  x.moveTo(110, hor);
  x.lineTo(146, hor);
  x.lineTo(184, BH);
  x.lineTo(72, BH);
  x.closePath();
  x.fill();
  // 道の わきの 麦の ほ
  x.fillStyle = 'rgba(240,200,90,0.8)';
  for (let i = 0; i < 30; i++) {
    const side = i % 2;
    const px = side ? 190 + rnd(i, 3.1) * 62 : 4 + rnd(i, 3.9) * 62;
    const py = hor + 6 + rnd(i, 4.3) * (BH - hor - 10);
    x.fillRect(Math.round(px), Math.round(py), 1, 4);
    x.fillRect(Math.round(px) - 1, Math.round(py), 3, 1);
  }
  // 小石
  for (let i = 0; i < 8; i++) disc(x, 90 + rnd(i, 5.5) * 80, hor + 10 + rnd(i, 6.1) * (BH - hor - 14), 1.2, 'rgba(110,90,60,0.7)');
}

// ── 大食料庫 ──
function drawStore(x, hor) {
  // 木の かべの 板
  x.fillStyle = 'rgba(0,0,0,0.25)';
  for (let px = 0; px < BW; px += 16) x.fillRect(px, 0, 1, hor);
  // 太い はしら
  for (const px of [30, 222]) {
    x.fillStyle = '#5a3a20';
    x.fillRect(px - 5, 0, 10, hor);
    x.fillStyle = 'rgba(255,220,160,0.15)';
    x.fillRect(px - 5, 0, 2, hor);
  }
  // たな（2だん）と つぼ・パン
  for (const sy of [hor - 52, hor - 28]) {
    x.fillStyle = '#7a5230';
    x.fillRect(46, sy, 164, 3);
    for (let i = 0; i < 9; i++) {
      const px = 54 + i * 18;
      if ((i + sy) % 3 === 0) {
        // パンの 山
        disc(x, px, sy - 4, 5, '#e0a050');
        disc(x, px - 3, sy - 6, 3, '#f8d090');
      } else {
        // つぼ
        x.fillStyle = i % 2 ? '#b8784a' : '#9a6040';
        x.beginPath();
        x.ellipse(px, sy - 6, 5, 6, 0, 0, Math.PI * 2);
        x.fill();
        x.fillStyle = '#5a3a20';
        x.fillRect(px - 3, sy - 13, 6, 2);
      }
    }
  }
  // ランプの あかり
  for (const px of [76, 180]) {
    x.fillStyle = 'rgba(255,200,100,0.18)';
    x.beginPath();
    x.arc(px, 18, 22, 0, Math.PI * 2);
    x.fill();
    disc(x, px, 18, 3, '#ffd870');
    x.fillStyle = '#3a2416';
    x.fillRect(px - 1, 0, 2, 14);
  }
  // 大きな たる（左右の 手前）
  for (const px of [12, 244]) {
    x.fillStyle = '#8a5a30';
    x.beginPath();
    x.ellipse(px, hor - 12, 12, 14, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#4a3020';
    x.fillRect(px - 12, hor - 20, 24, 2);
    x.fillRect(px - 12, hor - 6, 24, 2);
  }
}
function storeFloor(x, hor) {
  // 石の ゆか
  x.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = hor + 8; y < BH; y += 10) x.fillRect(0, y, BW, 1);
  for (let i = 0; i < 14; i++) x.fillRect(Math.round(rnd(i, 2.3) * 250), hor + 2 + Math.round(rnd(i, 3.3) * (BH - hor - 6)), 1, 8);
  // こぼれた 麦と パンくず
  for (let i = 0; i < 18; i++) disc(x, rnd(i, 7.1) * BW, hor + 6 + rnd(i, 8.3) * (BH - hor - 10), 1, i % 2 ? 'rgba(240,200,110,0.8)' : 'rgba(224,160,80,0.8)');
}

// ── 森の 洞窟（グリンチョの すみか）──
function drawCave(x, hor) {
  // 洞窟の 入口の 外の 森（上の すきまから 少し 光）
  x.fillStyle = 'rgba(120,180,110,0.2)';
  x.fillRect(96, 0, 64, 24);
  // 岩の かべ
  x.fillStyle = '#223024';
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(100, 0);
  x.lineTo(88, 34);
  x.lineTo(94, 70);
  x.lineTo(80, hor);
  x.lineTo(0, hor);
  x.closePath();
  x.fill();
  x.beginPath();
  x.moveTo(BW, 0);
  x.lineTo(156, 0);
  x.lineTo(170, 30);
  x.lineTo(162, 64);
  x.lineTo(178, hor);
  x.lineTo(BW, hor);
  x.closePath();
  x.fill();
  // こけ
  for (let i = 0; i < 18; i++) {
    const side = i % 2;
    const px = side ? 176 + rnd(i, 6.1) * 76 : 4 + rnd(i, 6.7) * 72;
    disc(x, px, 14 + rnd(i, 7.9) * (hor - 20), 2, 'rgba(110,170,90,0.6)');
  }
  // 木の 根（上から たれる）
  x.strokeStyle = '#4a3a24';
  x.lineWidth = 2;
  for (const [px, len] of [[104, 18], [124, 26], [146, 14]]) {
    x.beginPath();
    x.moveTo(px, 0);
    x.quadraticCurveTo(px + 6, len / 2, px - 2, len);
    x.stroke();
  }
  // おくの ぬすんだ ごちそうの 山
  x.fillStyle = '#c89a5a';
  x.beginPath();
  x.moveTo(98, hor);
  x.quadraticCurveTo(128, hor - 30, 158, hor);
  x.closePath();
  x.fill();
  for (let i = 0; i < 14; i++) {
    const px = 104 + rnd(i, 2.2) * 48, py = hor - 4 - rnd(i, 3.1) * 18;
    const c = ['#e0a050', '#e84030', '#8a3ab8', '#f8d090', '#a8582a'][i % 5];
    disc(x, px, py, 2.5, c);
  }
  // ケーキ（てっぺん）
  x.fillStyle = '#fff0f4';
  x.fillRect(122, hor - 32, 12, 8);
  disc(x, 128, hor - 33, 2, '#e8384a');
}
function caveFloor(x, hor) {
  // 土と 落ち葉
  x.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = hor + 8; y < BH; y += 10) x.fillRect(0, y, 70, 1), x.fillRect(186, y, 70, 1);
  for (let i = 0; i < 20; i++) disc(x, rnd(i, 4.4) * BW, hor + 6 + rnd(i, 5.2) * (BH - hor - 10), 1.4, i % 3 ? 'rgba(170,120,50,0.7)' : 'rgba(110,150,70,0.7)');
  // こぼれた パンくず
  for (let i = 0; i < 10; i++) disc(x, 96 + rnd(i, 9.1) * 64, hor + 4 + rnd(i, 1.3) * 20, 1, 'rgba(240,200,110,0.9)');
}

export function drawC13aBg(x, d, hor) {
  if (d.deco === 'c13a_road') drawRoad(x, hor);
  else if (d.deco === 'c13a_store') drawStore(x, hor);
  else drawCave(x, hor);
}
export function drawC13aFloorBg(x, d, hor) {
  if (d.deco === 'c13a_road') roadFloor(x, hor);
  else if (d.deco === 'c13a_store') storeFloor(x, hor);
  else caveFloor(x, hor);
}
