// 第141回 A組: トランプの こまかい 絵（52枚・ジョーカーの 台紙・うら）
//   いちばん 大事なのは 小さくても 数と 印が 一目で 読める こと → 数は 自前の 太い 線（書体に たよらない）・印は 大きく 1つ
//   絵札（J・Q・K）は この ゲームの 人と おなじ 頭の 大きい 人物。印ごとに 髪と 服の 色が ちがう
//   ますめは 96×136（CARD_SIZE）。CARD_FINE ばいの こまかさで かく
import { cv, rr, lin, star, suitPath, outlined } from './room-casino-art.js';

export const CW = 96, CH = 136, CARD_FINE = 2.5;
const SUITS = ['spade', 'heart', 'diamond', 'club'];
const INK = { red: ['#d41f38', '#8e0f24'], black: ['#241c3e', '#0e0820'] };
// 数の 線（たて 28・よこ 20 の わく。10 だけ 24）
const NUM = {
  2: 'M3 8C3 1 17 .6 17 8.6C17 14.4 4.6 18 3 25.4H18', 3: 'M3 3H16.4L9.4 11.4C19.4 11 19.6 25.4 9.6 25.4C6 25.4 3.4 23.6 2.6 21', 4: 'M13.6 25.6V3L2.4 18.6H18.6',
  5: 'M16 3H5L4 13C10 9.4 18 11.4 17.6 18.4C17 26.4 6 27 2.6 22.4', 6: 'M14.6 2.8C7 5.4 3 11.6 3 18C3 27.8 17.4 27.8 17.4 18.2C17.4 10.6 6 10.4 3.4 16.6', 7: 'M2.6 3H17.4C12 10.6 9 17.8 8.4 25.6',
  8: 'M10 13.4C2 12 2.4 2.8 10 2.8C17.6 2.8 18 12 10 13.4C.2 14.8 1 25.4 10 25.4C19 25.4 19.8 14.8 10 13.4', 9: 'M5.4 25.6C13 23 17 16.8 17 10.4C17 .6 2.6 .6 2.6 10.2C2.6 17.8 14 18 16.6 11.8',
  10: 'M1.6 6.6L5.4 3V25.6M16.4 2.8C10.8 2.8 10.6 8 10.6 14.2C10.6 20.4 10.8 25.4 16.4 25.4C22 25.4 22.2 20.4 22.2 14.2C22.2 8 22 2.8 16.4 2.8',
  11: 'M6 3H17M13 3V19C13 27.6 3 27 2.4 20', 12: 'M10 2.8C.4 2.8 .4 25.4 10 25.4C19.6 25.4 19.6 2.8 10 2.8M11.4 18.6L18.6 26.8', 13: 'M4 3V25.6M17.4 3L4.8 16M9 12L18.2 25.6', 14: 'M2.4 25.6L10 3L17.6 25.6M5.6 18H14.4',
};
function num(x, r, px, py, h, col) {
  const k = h / 28;
  x.save(); x.translate(px, py); x.scale(k, k);
  x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = r === 10 ? 4.3 : 5; x.strokeStyle = col;
  x.stroke(new Path2D(NUM[r]));
  x.restore();
}
function paper(x, edge = '#2c2440') {
  x.fillStyle = edge; rr(x, 0, 0, CW, CH, 9); x.fill();
  x.fillStyle = lin(x, 0, 0, CW, CH, '#ffffff', '#fffaf0', '#f1e6d2'); rr(x, 2, 2, CW - 4, CH - 4, 7.4); x.fill();
}
const begin = () => { const [c, x] = cv(CW * CARD_FINE, CH * CARD_FINE); x.scale(CARD_FINE, CARD_FINE); return [c, x]; };
const done = (c) => { c.fine = true; c.res = 4 * CARD_FINE; return c; };

export function drawCard(suitNo, rank) {
  const [c, x] = begin(), suit = SUITS[suitNo], red = suitNo === 1 || suitNo === 2, [ink, deep] = INK[red ? 'red' : 'black'];
  paper(x);
  const g = lin(x, 0, 8, 0, 100, red ? '#f04458' : '#4a3e78', ink, deep);
  const face = rank >= 11 && rank <= 13;
  if (face) {
    x.fillStyle = red ? '#fbe3da' : '#dfe2f4'; rr(x, 7, 45, CW - 14, CH - 52, 6); x.fill();
    x.strokeStyle = '#d8a030'; x.lineWidth = 2; rr(x, 7, 45, CW - 14, CH - 52, 6); x.stroke();
    x.save(); rr(x, 8, 46, CW - 16, CH - 54, 5); x.clip();
    x.fillStyle = red ? 'rgba(232, 120, 110, 0.2)' : 'rgba(90, 100, 180, 0.18)';
    for (let i = 0; i < 12; i += 2) { const a = (i / 12) * Math.PI * 2; x.beginPath(); x.moveTo(CW / 2, 92); x.arc(CW / 2, 92, 90, a, a + Math.PI / 6); x.fill(); }
    const [pc, px] = cv(CW * CARD_FINE, CH * CARD_FINE); px.scale(CARD_FINE, CARD_FINE);
    person(px, rank, suitNo);
    x.drawImage(outlined(pc, 1.5 * CARD_FINE, '#2a1020'), 0, 0, CW, CH);
    x.restore();
  } else if (rank === 14) {
    // A は 印を いちばん 大きく（金の ふちどり）
    suitPath(x, suit, CW / 2, 88, 80); x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = '#d8a030'; x.stroke(); x.lineWidth = 3; x.strokeStyle = '#fff4d0'; x.stroke(); x.fillStyle = g; x.fill();
    shine(x, suit, CW / 2, 88, 80);
    x.fillStyle = '#ffe9a0'; star(x, CW / 2, suit === 'heart' ? 86 : suit === 'diamond' ? 88 : 92, 9, 0.45); x.fill();
  } else {
    suitPath(x, suit, CW / 2, 88, 74); x.fillStyle = g; x.fill();
    shine(x, suit, CW / 2, 88, 74);
  }
  // 数（左上・大きく）と 印（右上）
  num(x, rank, 8, 7, 35, ink);
  suitPath(x, suit, CW - 23, 24, 34); x.fillStyle = ink; x.fill();
  return done(c);
}
function shine(x, suit, cx, cy, s) {
  x.save(); suitPath(x, suit, cx, cy, s); x.clip();
  x.fillStyle = 'rgba(255, 255, 255, 0.24)'; x.beginPath(); x.ellipse(cx - s * 0.2, cy - s * 0.2, s * 0.2, s * 0.32, 0.6, 0, 7); x.fill();
  x.restore();
}

// 印ごとの 色（髪・髪の かげ・服・服の かげ・目）
const PAL = [
  { hair: '#4a3a78', hairD: '#2c2050', cloth: '#3a4a9c', clothD: '#222c68', eye: '#4a5ad0' }, // スペード: 夜の 色
  { hair: '#d8602c', hairD: '#96361a', cloth: '#d02a48', clothD: '#8a1430', eye: '#a8482a' }, // ハート
  { hair: '#f0c04a', hairD: '#b87c20', cloth: '#e0702a', clothD: '#9a4214', eye: '#3a88b0' }, // ダイヤ
  { hair: '#3f7a5a', hairD: '#24503a', cloth: '#2a8a5e', clothD: '#165a3a', eye: '#2a7a50' }, // クラブ
];
const SKIN = ['#ffe2c8', '#f2b994'];
function person(x, rank, s) {
  const P = PAL[s], cx = 48, cy = 86;
  const el = (a, b, w, h, k, r = 0) => { x.fillStyle = k; x.beginPath(); x.ellipse(a, b, w, h, r, 0, 7); x.fill(); };
  const gold = lin(x, 24, 0, 72, 0, '#b8761c', '#fff0a8', '#f0b838', '#a8661a');
  // うしろの 髪
  if (rank === 12) { x.fillStyle = P.hairD; x.beginPath(); x.moveTo(24, 82); x.bezierCurveTo(20, 104, 18, 116, 14, 126); x.lineTo(82, 126); x.bezierCurveTo(78, 116, 76, 104, 72, 82); x.fill(); }
  else if (rank === 11) { x.fillStyle = P.hairD; x.beginPath(); x.moveTo(25, 84); x.quadraticCurveTo(22, 104, 28, 107); x.lineTo(68, 107); x.quadraticCurveTo(74, 104, 71, 84); x.fill(); }
  // 体
  x.fillStyle = lin(x, 0, 106, 0, 132, P.cloth, P.clothD); x.beginPath(); x.moveTo(12, 136); x.bezierCurveTo(14, 114, 26, 107, 40, 105); x.lineTo(56, 105); x.bezierCurveTo(70, 107, 82, 114, 84, 136); x.fill();
  if (rank === 13) {
    // 白い 毛の マント
    x.fillStyle = '#fbf4ea'; x.beginPath(); x.moveTo(20, 118); x.quadraticCurveTo(34, 106, 48, 110); x.quadraticCurveTo(62, 106, 76, 118); x.quadraticCurveTo(62, 124, 48, 122); x.quadraticCurveTo(34, 124, 20, 118); x.fill();
    for (const [a, b] of [[28, 116], [38, 117], [58, 117], [68, 116]]) el(a, b, 1.3, 2.4, '#4a3040');
  } else if (rank === 12) {
    x.fillStyle = '#fff6ee'; x.beginPath(); x.moveTo(32, 110); x.quadraticCurveTo(48, 126, 64, 110); x.lineTo(60, 106); x.quadraticCurveTo(48, 114, 36, 106); x.fill();
    el(48, 118, 3.4, 4, '#ff5a7a'); el(47, 116.6, 1.2, 1.2, '#ffffff'); x.fillStyle = gold; for (const q of [-1, 1]) { x.beginPath(); x.arc(48 + q * 10, 115, 2, 0, 7); x.fill(); }
  } else {
    x.fillStyle = '#fff6ee'; x.beginPath(); x.moveTo(36, 107); x.lineTo(48, 120); x.lineTo(60, 107); x.lineTo(55, 104); x.lineTo(41, 104); x.fill();
    x.fillStyle = gold; for (const b of [122, 128]) { x.beginPath(); x.arc(48, b, 1.8, 0, 7); x.fill(); }
    for (const q of [-1, 1]) { x.fillStyle = gold; rr(x, q < 0 ? 17 : 65, 113, 14, 5, 2.5); x.fill(); }
  }
  // 首・顔・耳
  x.fillStyle = SKIN[1]; x.fillRect(42, 100, 12, 8);
  for (const q of [-1, 1]) el(cx + q * 21.4, cy + 3, 4, 5, SKIN[1]);
  el(cx, cy, 22, 20.5, SKIN[1]); el(cx, cy - 0.8, 21.4, 19.6, SKIN[0]);
  // ほっぺ・目・口
  for (const q of [-1, 1]) {
    el(cx + q * 13.4, cy + 8, 4, 2.4, 'rgba(255, 120, 110, 0.5)');
    const ex = cx + q * 8.8, ey = cy + 1.6;
    el(ex, ey, 4, 5.8, '#241430'); el(ex, ey + 1.6, 2.9, 3.8, P.eye); el(ex, ey + 0.4, 1.7, 2.6, '#180c24'); el(ex - 1.1, ey - 2.4, 1.6, 1.9, '#ffffff'); el(ex + 1.3, ey + 2.8, 0.9, 1, '#ffffff');
    x.strokeStyle = P.hairD; x.lineWidth = rank === 13 ? 2.8 : 1.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex - q * 4.4, ey - 9.4); x.quadraticCurveTo(ex, ey - 11.4, ex + q * 4, ey - 8.6); x.stroke();
    if (rank === 12) { x.strokeStyle = '#241430'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(ex + q * 3, ey - 3.6); x.lineTo(ex + q * 6.2, ey - 5.8); x.moveTo(ex + q * 3.6, ey - 1.4); x.lineTo(ex + q * 6.8, ey - 2.4); x.stroke(); }
  }
  el(cx, cy + 7.2, 1.5, 1, '#e89a78');
  if (rank === 13) {
    // 王さま: ふさふさの ひげ
    const hb = s === 1 ? '#c8551f' : s === 2 ? '#e8b440' : s === 0 ? '#e6e2f2' : '#d8d2c4', hd = s === 1 ? '#8a3010' : s === 2 ? '#a86c1c' : '#a49cb8';
    x.fillStyle = hd; x.beginPath(); x.moveTo(27, 88); x.bezierCurveTo(26, 106, 36, 122, 48, 123); x.bezierCurveTo(60, 122, 70, 106, 69, 88); x.bezierCurveTo(66, 98, 58, 98, 48, 97); x.bezierCurveTo(38, 98, 30, 98, 27, 88); x.fill();
    x.fillStyle = hb; x.beginPath(); x.moveTo(27, 87); x.bezierCurveTo(27, 104, 37, 118, 48, 119); x.bezierCurveTo(59, 118, 69, 104, 69, 87); x.bezierCurveTo(66, 97, 58, 97, 48, 95); x.bezierCurveTo(38, 97, 30, 97, 27, 87); x.fill();
    x.strokeStyle = hd; x.lineWidth = 1.1; for (const q of [-9, 0, 9]) { x.beginPath(); x.moveTo(48 + q, 101); x.quadraticCurveTo(48 + q * 0.8, 108, 48 + q * 0.6, 114); x.stroke(); }
    x.fillStyle = '#c8485a'; x.beginPath(); x.ellipse(48, 99, 4, 2.4, 0, 0, 7); x.fill();
    x.fillStyle = hb; for (const q of [-1, 1]) { x.beginPath(); x.moveTo(48, 93.4); x.quadraticCurveTo(48 + q * 9, 91, 48 + q * 15, 95.4); x.quadraticCurveTo(48 + q * 9, 100, 48, 97); x.fill(); x.strokeStyle = hd; x.lineWidth = 0.8; x.stroke(); }
  } else { x.strokeStyle = '#a83a3a'; x.lineWidth = 1.7; x.beginPath(); x.arc(cx, cy + 9, rank === 12 ? 2.8 : 4, 0.3, Math.PI - 0.3); x.stroke(); if (rank === 12) el(cx, cy + 11.6, 2.3, 1.2, '#e0485e'); }
  // 前髪
  const bang = (k, pts) => { x.fillStyle = k; x.beginPath(); x.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) x.quadraticCurveTo(...pts[i], ...pts[i + 1]); x.closePath(); x.fill(); };
  const top = [[25, 90], [22, 62], [48, 61], [74, 62], [71, 90], [70, 82], [66, 78]];
  if (rank === 11) bang(P.hair, [...top, [60, 80], [57, 73], [53, 82], [45, 73], [40, 83], [35, 76], [29, 80], [25, 90]]);
  else if (rank === 12) bang(P.hair, [...top, [58, 78], [49, 68], [40, 80], [29, 80], [26, 84], [25, 90]]);
  else bang(s === 0 ? '#cfc9e4' : s === 3 ? '#c4bcaa' : P.hair, [...top, [62, 74], [48, 73], [34, 74], [30, 78], [26, 82], [25, 90]]);
  x.strokeStyle = 'rgba(255, 255, 255, 0.5)'; x.lineWidth = 2; x.beginPath(); x.arc(48, 88, 21, -2.35, -1.75); x.stroke();
  if (rank === 12) for (const q of [-1, 1]) { x.fillStyle = P.hair; x.beginPath(); x.moveTo(48 + q * 22, 80); x.bezierCurveTo(48 + q * 30, 92, 48 + q * 22, 102, 48 + q * 29, 114); x.bezierCurveTo(48 + q * 20, 112, 48 + q * 16, 100, 48 + q * 19, 88); x.fill(); x.fillStyle = gold; x.beginPath(); x.arc(48 + q * 21, 95, 2.2, 0, 7); x.fill(); }
  // かんむり・ぼうし
  if (rank === 11) {
    x.fillStyle = P.clothD; x.beginPath(); x.moveTo(20, 74); x.quadraticCurveTo(48, 62, 78, 72); x.quadraticCurveTo(72, 50, 46, 51); x.quadraticCurveTo(22, 52, 20, 74); x.fill();
    x.fillStyle = lin(x, 0, 51, 0, 72, P.cloth, P.clothD); x.beginPath(); x.moveTo(23, 69); x.quadraticCurveTo(48, 59, 75, 68); x.quadraticCurveTo(69, 52, 46, 52.6); x.quadraticCurveTo(26, 54, 23, 69); x.fill();
    x.strokeStyle = gold; x.lineWidth = 3.4; x.beginPath(); x.moveTo(20.6, 73); x.quadraticCurveTo(48, 61.6, 77, 71); x.stroke();
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(66, 66); x.bezierCurveTo(74, 60, 86, 58, 86, 48); x.bezierCurveTo(74, 47, 64, 54, 63, 64); x.fill(); x.strokeStyle = '#c4bcd4'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(65, 65); x.quadraticCurveTo(74, 56, 84, 50); x.stroke();
    el(64.6, 66, 3, 3, '#ffd84a');
  } else {
    const big = rank === 13, y0 = big ? 69 : 67, tall = big ? 18 : 15, wd = big ? 21 : 17;
    x.fillStyle = gold; x.beginPath(); x.moveTo(48 - wd, y0); x.lineTo(48 - wd - 2.5, y0 - tall + 3); x.lineTo(48 - wd * 0.48, y0 - tall * 0.44); x.lineTo(48, y0 - tall - 1); x.lineTo(48 + wd * 0.48, y0 - tall * 0.44); x.lineTo(48 + wd + 2.5, y0 - tall + 3); x.lineTo(48 + wd, y0); x.quadraticCurveTo(48, y0 - 5, 48 - wd, y0); x.fill();
    x.strokeStyle = '#a8661a'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(48 - wd, y0 - 5); x.quadraticCurveTo(48, y0 - 10, 48 + wd, y0 - 5); x.stroke();
    for (const [a, b, k] of [[48, y0 - tall - 1.6, '#ff5a78'], [48 - wd - 2.5, y0 - tall + 2, '#6ad0ff'], [48 + wd + 2.5, y0 - tall + 2, '#6ad0ff']]) { el(a, b, 2.7, 2.7, k); el(a - 0.8, b - 0.8, 0.9, 0.9, '#ffffff'); }
    el(48, y0 - 6, 2.6, 2.6, '#e8304a'); for (const q of [-1, 1]) el(48 + q * wd * 0.56, y0 - 5.2, 1.9, 1.9, '#3ab88a');
  }
}

// うら（えんじ色に 金の 星。4つの 印の もよう）
export function drawBack() {
  const [c, x] = begin();
  x.fillStyle = '#2c1028'; rr(x, 0, 0, CW, CH, 9); x.fill();
  x.fillStyle = '#fff8ea'; rr(x, 2, 2, CW - 4, CH - 4, 7.4); x.fill();
  x.fillStyle = lin(x, 0, 0, CW, CH, '#a02a5c', '#7a1a4a', '#4e0f38'); rr(x, 6.5, 6.5, CW - 13, CH - 13, 5); x.fill();
  x.save(); rr(x, 6.5, 6.5, CW - 13, CH - 13, 5); x.clip();
  x.strokeStyle = 'rgba(255, 200, 140, 0.32)'; x.lineWidth = 1.1;
  for (let i = -CH; i < CW + CH; i += 14) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + CH, CH); x.moveTo(i, 0); x.lineTo(i - CH, CH); x.stroke(); }
  for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) { if ((i + j) % 2) continue; suitPath(x, SUITS[(i + j * 3) % 4], i * 14 - 8 + 0, j * 14 - 2, 7); x.fillStyle = 'rgba(255, 170, 190, 0.34)'; x.fill(); }
  x.restore();
  x.strokeStyle = '#f0c458'; x.lineWidth = 2; rr(x, 10, 10, CW - 20, CH - 20, 4); x.stroke();
  x.fillStyle = '#f0c458'; x.beginPath(); x.ellipse(48, 68, 29, 33, 0, 0, 7); x.fill(); x.fillStyle = '#3c0c30'; x.beginPath(); x.ellipse(48, 68, 26.4, 30.4, 0, 0, 7); x.fill();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; x.fillStyle = 'rgba(255, 216, 100, 0.22)'; if (i % 2) { x.beginPath(); x.moveTo(48, 68); x.ellipse(48, 68, 26, 30, 0, a, a + Math.PI / 8); x.fill(); } }
  x.lineJoin = 'round'; star(x, 48, 69, 19, 0.46); x.lineWidth = 5; x.strokeStyle = '#7a3a10'; x.stroke(); x.fillStyle = lin(x, 0, 50, 0, 86, '#fff6c0', '#ffd040', '#e0902a'); x.fill();
  x.fillStyle = '#ffffff'; star(x, 42, 62, 3.6, 0.22, 4, 0); x.fill();
  return done(c);
}
// ジョーカーの 台紙（まん中に ぷるりんが のる）と 上に かさねる ぼうし
export function drawJoker(putFace) {
  const [c, x] = begin();
  paper(x, '#3a1a5a');
  x.save(); rr(x, 6, 25, CW - 12, CH - 50, 6); x.clip();
  const K = ['#ffd84a', '#ff7a9a', '#7ad8f0', '#b48af0'];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; x.fillStyle = K[i % 4]; x.beginPath(); x.moveTo(48, 72); x.arc(48, 72, 90, a, a + Math.PI / 8 + 0.01); x.fill(); }
  x.fillStyle = 'rgba(255, 255, 255, 0.4)'; x.fillRect(0, 0, CW, CH);
  x.fillStyle = 'rgba(255, 255, 255, 0.85)'; x.beginPath(); x.arc(48, 74, 32, 0, 7); x.fill();
  x.restore();
  x.strokeStyle = '#8a4ac8'; x.lineWidth = 2; rr(x, 6, 25, CW - 12, CH - 50, 6); x.stroke();
  for (const [i, k] of ['#e8405a', '#f0a020', '#2f9a58', '#2f7ad0', '#8a40c0'].entries()) for (const up of [0, 1]) {
    x.save(); if (up) { x.translate(CW, CH); x.rotate(Math.PI); }
    x.translate(12.4 + i * 15.6, 8); x.scale(0.46, 0.46); x.lineCap = x.lineJoin = 'round'; x.lineWidth = 5.4; x.strokeStyle = k;
    x.stroke(new Path2D([NUM[11], 'M10 2.8C.4 2.8 .4 25.4 10 25.4C19.6 25.4 19.6 2.8 10 2.8', NUM[13], 'M17 3H4V25.6H17M4 14H14', 'M4 25.6V3H10.6C19.4 3 19.4 15 10.6 15H4M10.6 15L17.6 25.6'][i]));
    x.restore();
  }
  putFace?.(x);
  // 道化の ぼうし
  const [h, y] = cv(CW * CARD_FINE, CH * CARD_FINE); y.scale(CARD_FINE, CARD_FINE);
  for (const [q, a, b] of [[-1, '#e8405a', '#a01c38'], [1, '#3f86e8', '#1c4a9c']]) { y.fillStyle = lin(y, 0, 34, 0, 62, a, b); y.beginPath(); y.moveTo(48 - q * 6, 60); y.quadraticCurveTo(48 - q * 2, 40, 48 + q * 14, 38); y.quadraticCurveTo(48 + q * 28, 40, 48 + q * 30, 56); y.quadraticCurveTo(48 + q * 22, 50, 48 + q * 18, 62); y.closePath(); y.fill(); y.fillStyle = '#ffd84a'; y.beginPath(); y.arc(48 + q * 30, 58, 4, 0, 7); y.fill(); y.fillStyle = '#fff8d0'; y.beginPath(); y.arc(48 + q * 30 - 1.2, 56.8, 1.3, 0, 7); y.fill(); }
  y.fillStyle = lin(y, 0, 56, 0, 64, '#fff0a8', '#e0a030'); rr(y, 28, 57, 40, 6.4, 3.2); y.fill();
  if (putFace) x.drawImage(outlined(h, 1.4 * CARD_FINE, '#2a1020'), 0, 0, CW, CH);
  return done(c);
}
