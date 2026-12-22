



const BW = 256, BH = 144;

export const C13C_BG = {
c13c_road: { sky: ['#7ab8e8', '#9acaf0', '#bcdcf4', '#dceaf4'], far: '#8a9ab0', near: '#6a8a5a', ground: ['#b8a860', '#a8984e'], deco: 'c13c_road' },
c13c_tower: { sky: ['#3a2e26', '#4a3a30', '#5a483a', '#6a5644'], far: '#4a3e34', near: '#3a3028', ground: ['#6a5a48', '#5a4a3a'], deco: 'c13c_tower' },
c13c_top: { sky: ['#2a3a34', '#3a4e44', '#4e6658', '#6a806e'], far: '#4a5a52', near: '#3a4842', ground: ['#6a6a70', '#5a5a62'], deco: 'c13c_top' },
};
export const C13C_DECOS = new Set(Object.keys(C13C_BG));

const rnd = (i, s = 1) => {
const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453;
return v - Math.floor(v);
};
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };

function windmill(x, cx, by, h, a, body = '#e8dcc8', roof = '#a8483a', vane = '#f4ecdc') {
x.fillStyle = body;
x.beginPath();
x.moveTo(cx - h * 0.22, by);
x.lineTo(cx + h * 0.22, by);
x.lineTo(cx + h * 0.14, by - h);
x.lineTo(cx - h * 0.14, by - h);
x.closePath();
x.fill();
x.fillStyle = roof;
x.beginPath();
x.moveTo(cx - h * 0.18, by - h);
x.lineTo(cx + h * 0.18, by - h);
x.lineTo(cx, by - h * 1.25);
x.closePath();
x.fill();
x.fillStyle = '#5a4030';
x.fillRect(Math.round(cx - h * 0.05), Math.round(by - h * 0.3), Math.max(1, Math.round(h * 0.1)), Math.round(h * 0.3));

const hx = cx, hy = by - h * 0.95;
x.strokeStyle = vane;
x.lineWidth = Math.max(1, h * 0.06);
for (let i = 0; i < 4; i++) {
const t = a + (i * Math.PI) / 2;
x.beginPath();
x.moveTo(hx, hy);
x.lineTo(hx + Math.cos(t) * h * 0.75, hy + Math.sin(t) * h * 0.75);
x.stroke();
x.fillStyle = vane;
const px = hx + Math.cos(t) * h * 0.45, py = hy + Math.sin(t) * h * 0.45;
x.save();
x.translate(px, py);
x.rotate(t);
x.fillRect(-h * 0.25, 0, h * 0.5, h * 0.12);
x.restore();
}
disc(x, hx, hy, Math.max(1, h * 0.06), '#5a4030');
}


function drawRoad(x, hor) {

for (const [cx, cy, r] of [[40, 22, 8], [52, 20, 10], [64, 23, 7], [180, 30, 9], [194, 28, 11], [208, 31, 7]]) disc(x, cx, cy, r, 'rgba(255,255,255,0.75)');

x.fillStyle = '#8a9ab0';
x.beginPath();
x.moveTo(0, hor - 18);
for (let px = 0; px <= BW; px += 16) x.lineTo(px, hor - 22 - Math.abs(Math.sin(px * 0.03)) * 22);
x.lineTo(BW, hor);
x.lineTo(0, hor);
x.closePath();
x.fill();

x.fillStyle = '#7a9a62';
x.beginPath();
x.moveTo(0, hor - 6);
x.quadraticCurveTo(70, hor - 24, 140, hor - 8);
x.quadraticCurveTo(200, hor - 22, BW, hor - 10);
x.lineTo(BW, hor);
x.lineTo(0, hor);
x.closePath();
x.fill();

windmill(x, 70, hor - 18, 24, 0.3);
windmill(x, 206, hor - 16, 18, 0.8);
windmill(x, 150, hor - 9, 11, 0.1);
}
function roadFloor(x, hor) {

for (let i = 0; i < 60; i++) {
const px = Math.round(rnd(i, 2.1) * 254);
const py = Math.round(hor + 4 + rnd(i, 3.7) * (BH - hor - 8));
x.fillStyle = 'rgba(120,96,40,0.6)';
x.fillRect(px, py - 6, 1, 6);
x.fillStyle = 'rgba(230,200,110,0.9)';
x.fillRect(px - 1, py - 8, 2, 3);
}

x.fillStyle = 'rgba(160,130,90,0.55)';
x.beginPath();
x.moveTo(116, hor);
x.lineTo(140, hor);
x.lineTo(182, BH);
x.lineTo(74, BH);
x.closePath();
x.fill();
}


function gear(x, cx, cy, r, a, c = '#8a6a3a', cD = '#5a4428') {
x.fillStyle = cD;
for (let i = 0; i < 10; i++) {
const t = a + (i * Math.PI * 2) / 10;
x.save();
x.translate(cx + Math.cos(t) * r, cy + Math.sin(t) * r);
x.rotate(t);
x.fillRect(-2, -2, 5, 4);
x.restore();
}
disc(x, cx, cy, r, c);
disc(x, cx, cy, r * 0.55, cD);
disc(x, cx, cy, r * 0.2, c);
}
function drawTower(x, hor) {

x.fillStyle = 'rgba(0,0,0,0.2)';
for (let y = 4; y < hor; y += 8) {
x.fillRect(0, y, BW, 1);
for (let px = (y / 8) % 2 ? 0 : 8; px < BW; px += 16) x.fillRect(px, y - 7, 1, 7);
}

x.fillStyle = '#9acaf0';
x.fillRect(112, 14, 32, 40);
x.fillStyle = '#4a3a30';
x.fillRect(126, 14, 4, 40);
x.fillRect(112, 32, 32, 3);
x.strokeStyle = 'rgba(255,255,255,0.8)';
x.lineWidth = 1;
for (let i = 0; i < 4; i++) {
x.beginPath();
x.moveTo(100 + i * 4, 20 + i * 9);
x.quadraticCurveTo(128, 14 + i * 9, 158 - i * 3, 22 + i * 9);
x.stroke();
}

gear(x, 46, 40, 20, 0.2);
gear(x, 76, 62, 12, 0.6);
gear(x, 210, 46, 16, 0.4);

x.fillStyle = '#6a5440';
for (let i = 0; i < 6; i++) x.fillRect(196 + (i % 2) * 18, hor - 12 - i * 12, 26, 4);

for (const px of [10, 246]) {
x.fillStyle = '#4a3a2e';
x.fillRect(px - 6, 0, 12, hor);
x.fillStyle = 'rgba(255,230,190,0.08)';
x.fillRect(px - 6, 0, 2, hor);
}
}
function towerFloor(x, hor) {

x.fillStyle = 'rgba(0,0,0,0.22)';
for (let y = hor + 6; y < BH; y += 9) x.fillRect(0, y, BW, 1);
for (let i = 0; i < 14; i++) x.fillRect(Math.round(rnd(i, 1.9) * 250), hor + 2 + Math.round(rnd(i, 2.7) * (BH - hor - 8)), 1, 8);

x.strokeStyle = 'rgba(220,240,255,0.35)';
x.lineWidth = 1;
for (let i = 0; i < 5; i++) {
const y = hor + 10 + i * 12;
x.beginPath();
x.moveTo(20 + i * 14, y);
x.quadraticCurveTo(120, y - 5, 230 - i * 10, y + 2);
x.stroke();
}
}


function drawTop(x, hor) {

x.strokeStyle = 'rgba(200,230,210,0.35)';
x.lineWidth = 2;
for (let i = 0; i < 5; i++) {
x.beginPath();
x.ellipse(128, 30, 30 + i * 22, 8 + i * 5, -0.08, 0, Math.PI * 2);
x.stroke();
}
for (let i = 0; i < 14; i++) disc(x, 20 + rnd(i, 3.3) * 216, 10 + rnd(i, 4.7) * 30, 4 + rnd(i, 5.1) * 6, 'rgba(90,110,100,0.5)');

for (let i = 0; i < 5; i++) windmill(x, 30 + i * 46, hor - 16, 6, i * 0.7, '#c8bca8', '#7a3a30', '#e0d8c8');

x.fillStyle = '#5a5a62';
x.fillRect(0, hor - 14, BW, 14);
for (let px = 0; px < BW; px += 20) x.fillRect(px, hor - 22, 12, 8);
x.fillStyle = 'rgba(0,0,0,0.25)';
for (let px = 0; px < BW; px += 20) x.fillRect(px + 11, hor - 22, 1, 22);
}
function topFloor(x, hor) {

x.fillStyle = 'rgba(0,0,0,0.22)';
for (let y = hor + 8; y < BH; y += 10) x.fillRect(0, y, BW, 1);
for (let i = 0; i < 16; i++) x.fillRect(Math.round(rnd(i, 2.3) * 250), hor + 2 + Math.round(rnd(i, 3.3) * (BH - hor - 6)), 1, 8);

x.strokeStyle = 'rgba(210,240,220,0.25)';
x.lineWidth = 1;
for (let i = 0; i < 3; i++) {
x.beginPath();
x.ellipse(128, hor + 28, 40 + i * 26, 8 + i * 5, 0, 0, Math.PI * 2);
x.stroke();
}
}

export function drawC13cBg(x, d, hor) {
if (d.deco === 'c13c_road') drawRoad(x, hor);
else if (d.deco === 'c13c_tower') drawTower(x, hor);
else drawTop(x, hor);
}
export function drawC13cFloorBg(x, d, hor) {
if (d.deco === 'c13c_road') roadFloor(x, hor);
else if (d.deco === 'c13c_tower') towerFloor(x, hor);
else topFloor(x, hor);
}
