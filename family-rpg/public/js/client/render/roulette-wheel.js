// 第141回 A組: ルーレットの 円ばん（木目の わく・金具・ポケットの しきり・玉）
//   わく と 回る 円ばんは 1回だけ かいて、毎コマは 回して はるだけ。止まって いる 間は 1びょうに 20回
import { cv, lin, rad, star, once } from './room-casino-art.js';
import { WHEEL, numColor } from '../../shared/data/roulette.js';

export const W = 320; // 円ばんの ますめ（ドット）
export const STEP = (Math.PI * 2) / WHEEL.length;
export const WIDX = Object.fromEntries(WHEEL.map((n, i) => [n, i]));
export const LAMPS = 24, LAMP_R = 149.6;
const C = W / 2, TAU = Math.PI * 2;
export const COLOR_FILL = { red: '#d0283a', black: '#1c1c2a', green: '#1f8a3a' };
const PK = { red: ['#ee4a58', '#a01830'], black: ['#3a3650', '#14101f'], green: ['#36b05a', '#126a30'] };
const FONT = 'DotGothic16, monospace';
export const TRACK = 133, POCKET = 100; // 玉の 通る 道・止まる 所の 半径

export const circ = (x, r, k, cx = C, cy = C) => { x.fillStyle = k; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
export const ring = (x, r, w, k, cx = C, cy = C) => { x.strokeStyle = k; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); };

// 動かない わく（木目・金の わ・ランプの 台座・玉の 道と はね板）
export const frame = (k) => once(`rlFrame${k}`, () => {
  const [c, x] = cv(W * k, W * k);
  x.scale(k, k);
  circ(x, 159.5, '#1a0a08'); circ(x, 158, lin(x, 0, 0, W, W, '#c88444', '#8a4a20', '#5a2a12', '#7a3e1a'));
  // 木目（わに そった すじ。8枚の 板を つないだ ように）
  x.save(); x.beginPath(); x.arc(C, C, 157, 0, TAU); x.arc(C, C, 141, 0, TAU, true); x.clip();
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 150; i++) { const a = r() * TAU; x.strokeStyle = i % 3 ? 'rgba(60, 22, 6, 0.36)' : 'rgba(255, 200, 130, 0.32)'; x.lineWidth = 0.5 + r() * 0.9; x.beginPath(); x.arc(C, C, 141.5 + r() * 15, a, a + 0.12 + r() * 0.5); x.stroke(); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 16; x.strokeStyle = 'rgba(40, 12, 2, 0.75)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(C + Math.cos(a) * 141, C + Math.sin(a) * 141); x.lineTo(C + Math.cos(a) * 157, C + Math.sin(a) * 157); x.stroke(); }
  x.restore();
  ring(x, 157, 2, '#f0c458'); ring(x, 158.4, 0.9, '#7a4a14'); ring(x, 142, 3.4, '#7a4a14'); ring(x, 142, 2.2, lin(x, 0, 0, W, W, '#fff4bc', '#d8a038', '#8a5418'));
  for (let i = 0; i < LAMPS; i++) { const a = (i / LAMPS) * TAU - Math.PI / 2, px = C + Math.cos(a) * 149.6, py = C + Math.sin(a) * 149.6; circ(x, 4.8, '#4a200c', px, py); circ(x, 4, '#d8a038', px, py); circ(x, 3, '#6a3410', px, py); }
  // 玉の 道（すりばち）
  const g = x.createRadialGradient(C, C, 118, C, C, 141);
  g.addColorStop(0, '#1c0c06'); g.addColorStop(0.45, '#5a2c14'); g.addColorStop(0.8, '#7e4420'); g.addColorStop(1, '#3a1a0a');
  circ(x, 140.4, g);
  // 金の はね板（ひし形 8つ）
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16;
    x.save(); x.translate(C + Math.cos(a) * 131.5, C + Math.sin(a) * 131.5); x.rotate(a + (i % 2 ? Math.PI / 2 : 0));
    x.fillStyle = 'rgba(0, 0, 0, 0.5)'; x.beginPath(); x.moveTo(-6, 1.4); x.lineTo(0, -1.6); x.lineTo(6, 1.4); x.lineTo(0, 4.4); x.fill();
    x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(-6, 0); x.lineTo(0, -3); x.lineTo(6, 0); x.fill(); x.fillStyle = '#b87c24'; x.beginPath(); x.moveTo(-6, 0); x.lineTo(0, 3); x.lineTo(6, 0); x.fill();
    x.restore();
  }
  return c;
});
// 回る 円ばん（数字の わ・ポケット・すりばちの 木）。まん中の 金具（塔）は べつの 1まい（立体の ときに もち上げる）
export const plate = (k) => once(`rlPlate${k}`, () => {
  const [c, x] = cv(W * k, W * k);
  x.scale(k, k);
  circ(x, 125.4, '#1a0a08'); circ(x, 124.6, '#f0c458');
  const wedge = (a0, a1, r0, r1, f) => { x.beginPath(); x.arc(C, C, r1, a0, a1); x.arc(C, C, r0, a1, a0, true); x.closePath(); x.fillStyle = f; x.fill(); };
  WHEEL.forEach((n, i) => {
    const m = i * STEP - Math.PI / 2, a0 = m - STEP / 2, a1 = m + STEP / 2, [hi, lo] = PK[numColor(n)];
    const g = x.createRadialGradient(C, C, 106, C, C, 124); g.addColorStop(0, lo); g.addColorStop(1, hi);
    wedge(a0, a1, 107, 123.4, g);
    const p = x.createRadialGradient(C, C, 90, C, C, 107); p.addColorStop(0, lo); p.addColorStop(0.7, lo); p.addColorStop(1, '#0c0610');
    wedge(a0, a1, 90, 107, p);
    x.save(); x.translate(C + Math.cos(m) * 115.4, C + Math.sin(m) * 115.4); x.rotate(m + Math.PI / 2);
    x.fillStyle = '#ffffff'; x.font = `bold 12.5px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 0, 0.4);
    x.restore();
  });
  for (let i = 0; i < WHEEL.length; i++) { // 金の しきり
    const a = i * STEP - Math.PI / 2 - STEP / 2, l = (r0, r1, w, col) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(C + Math.cos(a) * r0, C + Math.sin(a) * r0); x.lineTo(C + Math.cos(a) * r1, C + Math.sin(a) * r1); x.stroke(); };
    l(107, 123.6, 1, '#e8bc50'); l(90, 107, 2.6, '#6a4010'); l(90, 107, 1.4, '#ffe08a');
  }
  ring(x, 107, 1.8, '#f0c458'); ring(x, 90, 3.4, '#6a4010'); ring(x, 90, 2, '#ffe08a');
  // すりばちの 木（放しゃの 木目）と 金の 花びら
  circ(x, 88.6, rad(x, C, C, 8, 88, '#d8945a', '#a05a2a', '#6a3216', '#43200e'));
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; x.strokeStyle = i % 2 ? 'rgba(50, 18, 4, 0.34)' : 'rgba(255, 206, 140, 0.16)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(C + Math.cos(a) * 36, C + Math.sin(a) * 36); x.lineTo(C + Math.cos(a + 0.03) * 87, C + Math.sin(a + 0.03) * 87); x.stroke(); }
  for (let i = 0; i < 8; i++) { x.save(); x.translate(C, C); x.rotate((i / 8) * TAU); x.fillStyle = 'rgba(240, 196, 88, 0.92)'; x.beginPath(); x.moveTo(0, -78); x.quadraticCurveTo(7, -64, 0, -48); x.quadraticCurveTo(-7, -64, 0, -78); x.fill(); x.fillStyle = 'rgba(120, 70, 16, 0.75)'; x.beginPath(); x.moveTo(0, -78); x.quadraticCurveTo(7, -64, 0, -48); x.fill(); x.restore(); }
  ring(x, 82, 1, 'rgba(240, 196, 88, 0.6)'); ring(x, 44, 1.4, '#e8bc50');
  return c;
});
// まん中の 塔（4本の とって）
export const turret = (k) => once(`rlTurret${k}`, () => {
  const [c, x] = cv(W * k, W * k);
  x.scale(k, k);
  for (let i = 0; i < 4; i++) {
    x.save(); x.translate(C, C); x.rotate((i / 4) * TAU); x.lineCap = 'round';
    x.strokeStyle = 'rgba(0, 0, 0, 0.4)'; x.lineWidth = 8; x.beginPath(); x.moveTo(2, 2); x.lineTo(2, -38); x.stroke();
    x.strokeStyle = '#7a4a14'; x.lineWidth = 7.4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.stroke(); x.strokeStyle = '#ffd868'; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#fff6cc'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(-1, -6); x.lineTo(-1, -38); x.stroke();
    circ(x, 7.4, '#7a4a14', 0, -42); circ(x, 6.4, rad(x, 0, -42, 0.5, 6.4, '#fff8d8', '#ffd458', '#b0741c'), 0, -42);
    x.restore();
  }
  circ(x, 22, '#7a4a14'); circ(x, 20.6, rad(x, C, C, 1, 20.6, '#fff8d8', '#ffd458', '#b0741c')); circ(x, 12, '#a86a1c'); circ(x, 10.8, rad(x, C, C, 0.5, 10.8, '#ffffff', '#ffe28a', '#d0902c'));
  star(x, C, C + 0.5, 6.4); x.fillStyle = '#a03048'; x.fill();
  return c;
});
const disc = (k) => once(`rlDisc${k}`, () => {
  const [c, x] = cv(W * k, W * k);
  x.drawImage(plate(k), 0, 0); x.drawImage(turret(k), 0, 0);
  return c;
});
// 上からの 光（回らない）
export const gloss = (k) => once(`rlGloss${k}`, () => {
  const [c, x] = cv(W * k, W * k);
  x.scale(k, k);
  x.beginPath(); x.arc(C, C, 124, 0, TAU); x.clip();
  x.fillStyle = lin(x, 40, 30, 280, 290, 'rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.04)', 'rgba(255, 255, 255, 0)', 'rgba(10, 0, 20, 0.34)'); x.fillRect(0, 0, W, W);
  return c;
});

// ついて いる ランプ [角度, 色]（回る 間は 追いかけっこ・止まる まえは 赤・当たりは にじ色）
export function litLamps(a, now) {
  const spinning = !!a.to, u = spinning ? a.x || 0 : 1, age = a.pop ? now - a.pop.t0 : Infinity, out = [];
  for (let i = 0; i < LAMPS; i++) {
    let on, col = '#ffd84a';
    if (a.win && age < 3000) { on = (i + Math.floor(now / 200)) % 3 !== 0; if (a.win >= 3) col = ['#ffd84a', '#5ae0ff', '#ff7ad8', '#8aff6a'][(i + Math.floor(now / 200)) % 4]; }
    else if (spinning && u < 1) { const n = Math.floor(now * (u > 0.72 ? 0.007 : 0.012 * (1 - u) + 0.004)); on = (i + n) % 4 < 2; if (u > 0.72) col = '#ff6a5a'; }
    else on = (i + Math.floor(now / 700)) % 2 === 0;
    if (on) out.push([(i / LAMPS) * TAU - Math.PI / 2, col]);
  }
  return out;
}

// 円ばんを かく。a: ui/roulette.js の anim。もどり … かいたら true
export function drawWheel(x, a, k = 2) {
  const now = a.now || 0, spinning = !!a.to, popAge = a.pop ? now - a.pop.t0 : Infinity;
  if (!spinning && popAge > 4200 && now - (a.drawn || -1e9) < 48) return false;
  a.drawn = now;
  x.clearRect(0, 0, W, W);
  x.drawImage(frame(k), 0, 0, W, W);
  const lamps = litLamps(a, now).map(([g, col]) => [C + Math.cos(g) * LAMP_R, C + Math.sin(g) * LAMP_R, col]);
  x.globalAlpha = 0.38;
  for (const [p, q, c] of lamps) circ(x, 6.8, c, p, q);
  x.globalAlpha = 1;
  for (const [p, q, c] of lamps) { circ(x, 3.2, c, p, q); circ(x, 1.8, '#fffbe6', p - 0.3, q - 0.4); }
  x.save(); x.translate(C, C); x.rotate(a.wheel); x.drawImage(disc(k), -C, -C, W, W); x.restore();
  x.drawImage(gloss(k), 0, 0, W, W);
  // 当たった ポケット
  if (a.pop && popAge < 4000) {
    const m = a.wheel + WIDX[a.pop.n] * STEP - Math.PI / 2, p = 0.55 + 0.45 * Math.sin(now / 170);
    for (const [w, c] of [[9, `rgba(255, 216, 74, ${0.35 * p})`], [3.4, `rgba(255, 246, 170, ${0.55 + 0.45 * p})`]]) {
      x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(C, C, 125, m - STEP / 2, m + STEP / 2); x.arc(C, C, 89, m + STEP / 2, m - STEP / 2, true); x.closePath(); x.stroke();
    }
  }
  // 玉
  let r = POCKET - 1.5, g = a.wheel + a.landed * STEP - Math.PI / 2;
  if (spinning) {
    r = a.r ?? TRACK; g = a.ball;
    x.globalCompositeOperation = 'lighter';
    (a.trail || []).forEach(([tx, ty], i) => { const q = 1 - i / 9; circ(x, 6 * q + 1, `rgba(255, 224, 160, ${0.24 * q})`, C + tx, C + ty); });
    x.globalCompositeOperation = 'source-over';
  }
  const bx = C + Math.cos(g) * r, by = C + Math.sin(g) * r;
  circ(x, 6.4, 'rgba(0, 0, 0, 0.45)', bx + 2, by + 3); circ(x, 6.8, '#4a4460', bx, by); circ(x, 6, rad(x, bx, by, 0.5, 6, '#ffffff', '#eceaf6', '#a8a4c0'), bx, by); circ(x, 1.7, '#ffffff', bx - 1.9, by - 2.2);
  // 上の しるし（金の 矢）
  x.fillStyle = '#3a1408'; x.beginPath(); x.moveTo(C - 14, 0); x.lineTo(C + 14, 0); x.lineTo(C, 27); x.closePath(); x.fill();
  x.fillStyle = lin(x, C - 10, 0, C + 10, 0, '#fff6c4', '#ffd24a', '#c0801e'); x.beginPath(); x.moveTo(C - 10.4, 2); x.lineTo(C + 10.4, 2); x.lineTo(C, 22.6); x.closePath(); x.fill();
  circ(x, 3, '#e8304a', C, 7.4); circ(x, 1, '#ffc0c0', C - 0.8, 6.6);
  if (a.pop) popNumber(x, a.pop.n, popAge);
  else if (a.bye) popNumber(x, a.bye.n, 1e6, Math.min(0.999, (now - a.bye.t0) / 220));
  return true;
}
// 出た 数を まん中に 大きく（ポンと はずんで 出る）
export function popNumber(x, n, age, bye = 0) {
  age = Math.max(0, age); bye = Math.max(0, bye);
  const t = Math.min(1, age / 380), s = t < 1 ? 1.25 * Math.sin(t * Math.PI * 0.5) + 0.25 * Math.sin(t * Math.PI) : 1 - bye, [hi, lo] = PK[numColor(n)];
  x.save(); x.translate(C, C); x.scale(s, s);
  if (age < 1400) { const k = age / 1400; ring(x, 50 + k * 56, 4, `rgba(255, 246, 160, ${1 - k})`, 0, 0); }
  circ(x, 51, 'rgba(0, 0, 0, 0.4)', 2, 4); circ(x, 50, '#5a3208', 0, 0); circ(x, 48.6, lin(x, -40, -40, 40, 40, '#fff8d0', '#f0c04a', '#9a6218'), 0, 0); circ(x, 42, '#3a1a08', 0, 0); circ(x, 40.6, rad(x, 0, 0, 2, 41, hi, lo), 0, 0);
  x.fillStyle = 'rgba(255, 255, 255, 0.16)'; x.beginPath(); x.ellipse(0, -20, 28, 14, 0, 0, TAU); x.fill();
  x.font = `bold 50px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 7; x.strokeStyle = 'rgba(20, 6, 20, 0.75)'; x.strokeText(String(n), 0, 3); x.fillStyle = '#ffffff'; x.fillText(String(n), 0, 3);
  x.restore();
}
