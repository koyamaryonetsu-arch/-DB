// 第141回 B組: すごろくの マスの 絵（字の かわり。小さい 子も 絵で わかる）
//   どの マスの 絵も 1回だけ かいて おぼえる。色の 地（タイル）は sugoroku-deco.js の drawTile
import { makeSprite, starD, boxD, tone, INK, GOLD, SILVER, WOOD, WHITE, RED } from './sugoroku-pen.js';

// ───── 部品（ほかの 絵でも つかう）─────
// 剣（きっさきが 上。0, 0 が まんなか）
export function sword(p, blade = SILVER, grip = '#7a3b8f') {
  p.fill('M-7 16V-34L0-46L7-34V16Z', blade, { sh: 5 });
  p.stroke('M0-34V12', tone(blade, 0.7), 2);
  p.rod('M0 22V34', grip, 7);
  p.fill(boxD(-18, 14, 36, 8, 4), GOLD, { sh: 3 });
  p.ball(0, 40, 6, 6, GOLD, { sh: 2.5 });
}
// 宝箱（open 0〜1。下の まんなかが 0, 34）
export function chest(p, open = 0, { body = '#a4581f', rim = GOLD } = {}) {
  if (open > 0) {
    // うしろの ふた（上へ 開く）→ 中の 光
    p.fill('M-38-6L-34-34Q0-50 34-34L38-6Z', tone2(body, 0.7), { sh: 4 });
    p.stroke('M-24-9L-22-38M24-9L22-38', rim, 6);
    p.fill('M-38-6H38L34 6H-34Z', '#2a1230', { flat: true });
    p.glow(0, -8, 40, '#fff0a0', open);
  } else {
    p.fill('M-40-6V-16Q-40-34-20-34H20Q40-34 40-16V-6Z', tone2(body, 1.12), { sh: 7 });
    p.stroke('M-26-33V-8M26-33V-8', INK, 11);
    p.stroke('M-26-32V-8M26-32V-8', rim, 6);
  }
  p.fill('M-40-4H40V28Q40 34 34 34H-34Q-40 34-40 28Z', body, { sh: 7 });
  p.stroke('M-34 14H34', tone(body, 0.6), 2.5);
  p.stroke('M-26-2V32M26-2V32', INK, 11);
  p.stroke('M-26-1V31M26-1V31', rim, 6);
  p.fill('M-40-7H40V1H-40Z', rim, { sh: 2.5, hi: 2 });
  if (open <= 0) {
    p.fill(boxD(-10, -13, 20, 22, 5), rim, { sh: 4 });
    p.dot(0, -4, 3.4, INK); p.stroke('M0-3V4', INK, 3.4);
  }
}
const tone2 = (hex, k) => { const m = tone(hex, k).match(/\d+/g).map(Number); return `#${m.map((v) => v.toString(16).padStart(2, '0')).join('')}`; };
// さいころ（ななめから）
export function die(p, col = '#fbf8ee', pip = INK, one = RED) {
  p.fill('M0-40L36-22V18L0 38L-36 18V-22Z', col, { sh: 0.01, hi: 0.01 });
  p.x.save();
  p.fill('M0-2L36-22V18L0 38Z', tone2(col, 0.72), { line: 0, flat: true });
  p.fill('M0-2L-36-22V18L0 38Z', tone2(col, 0.9), { line: 0, flat: true });
  p.fill('M0-40L36-22L0-2L-36-22Z', tone2(col, 1.3), { line: 0, flat: true });
  p.x.restore();
  p.stroke('M0-2V36M0-2L-34-21M0-2L34-21', 'rgba(60,40,90,0.45)', 2.4);
  p.dot(0, -21, 8, one, 5);
  for (const [x, y] of [[-26, -5], [-10, 21]]) p.dot(x, y, 4.2, pip, 5.4);
  for (const [x, y] of [[9, 9], [18, 8], [27, -3], [9, 23], [27, 12]]) if (x !== 18) p.dot(x, y, 3.7, pip, 5);
  p.dot(18, 9.5, 3.7, pip, 5);
}
export function coin(p, cx, cy, r = 20, mark = true) {
  p.ball(cx, cy + r * 0.16, r, r, '#c07a14', { flat: true });
  p.ball(cx, cy, r, r, '#ffcf3a', { line: 0, sh: r * 0.2, hi: r * 0.12 });
  const q = new Path2D(); q.ellipse(cx, cy, r * 0.7, r * 0.7, 0, 0, 7);
  p.stroke(q, '#c98a1c', r * 0.1);
  if (mark) p.fill(starD(cx, cy, r * 0.46), '#fff0a8', { line: 0, sh: 1.5, hi: 0.5 });
}
export function heart(p, cx, cy, s, col = '#ff5f86') {
  p.at(cx, cy, s, 0, () => p.fill('M0 34C-46 4-40-30-18-30C-8-30-2-24 0-16C2-24 8-30 18-30C40-30 46 4 0 34Z', col, { sh: 8, hi: 4 }));
}
const arrow = (p, dir, col, n) => {
  p.at(0, n ? -10 : 0, 1, 0, () => {
    if (dir < 0) p.x.scale(-1, 1);
    p.fill('M-40-13H4V-32L42 0L4 32V13H-40Q-30 0-40-13Z', col, { sh: 7 });
  });
  if (n) p.text(String(n), dir * -14, 27, 40, '#ffffff', 12);
};
const qmark = (p, cx, cy, s, col) => p.at(cx, cy, s, 0, () => {
  const d = 'M-17-14C-17-36 17-36 17-14C17 0 0 0 0 14';
  p.stroke(d, INK, 25); p.dot(0, 34, 12.5, INK);
  p.stroke(d, tone(col, 0.68), 15); p.dot(0, 34, 7.5, tone(col, 0.68));
  p.x.save(); p.x.translate(-1.8, -1.8); p.stroke(d, col, 11.5); p.dot(0, 34, 6, col); p.x.restore();
  p.x.save(); p.x.translate(-4, -4); p.stroke('M-14-15C-12-28 4-31 10-24', '#ffffff', 3); p.x.restore();
});

// ───── マスの 絵 ─────
const ART = {
  start(p) {
    p.rod('M-24 40V-40', '#d9dfea', 7);
    p.fill('M-20-38Q0-48 14-36T40-36V-4Q26 4 12-6T-20-6Z', '#41c46a', { sh: 6 });
    p.fill('M-4-31L20-21L-4-11Z', '#ffffff', { line: 0, flat: true });
    for (const [x, y] of [[2, 26], [28, 16]]) p.at(x, y, 1, 0.5, () => { p.fill('M-8 14C-14-8-8-18 0-18C8-18 12-8 6 14C4 20-6 20-8 14Z', WHITE, { line: 4, sh: 4 }); p.stroke('M-7 6H6', tone(WHITE, 0.6), 2.5); });
  },
  goal(p) {
    p.rod('M-26 42V-34', '#e9edf6', 8);
    p.star(-26, -38, 12, GOLD, { sh: 3 });
    const d = 'M-21-30Q2-40 18-28T46-30V8Q32 18 16 8T-21 10Z';
    p.fill(d, '#ffffff', { sh: 0.01, hi: 0.01 });
    const { x } = p;
    x.save(); x.clip(new Path2D(d)); x.fillStyle = '#231b3a';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(-21 + i * 12, -38 + j * 13 + Math.sin(i * 0.9) * 3, 12, 13);
    x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(-6, -44, 10, 60); x.fillStyle = 'rgba(20,10,50,0.22)'; x.fillRect(18, -44, 12, 64);
    x.restore();
    p.fill('M-42 44Q-26 28-8 44Z', '#7a4a1c', { sh: 3 });
    p.star(22, 32, 13, '#ffe25a', { sh: 3 }); p.star(41, 40, 7, '#ffe25a', { sh: 2, line: 4 });
  },
  none(p) {
    p.stroke('M-14-22Q-22-32-14-42M4-22Q-4-32 4-42', 'rgba(255,255,255,0.85)', 5);
    p.ball(-4, 34, 38, 8, '#e4e8f4', { sh: 3 });
    p.at(0, 0, 1, 0, () => { const q = new Path2D(); q.ellipse(30, 6, 12, 11, 0, 0, 7); p.stroke(q, INK, 17); p.stroke(q, '#f3f4fb', 7); });
    p.fill('M-34-12H26V6Q26 32-4 32Q-34 32-34 6Z', '#f3f4fb', { sh: 8 });
    p.ball(-4, -12, 30, 8, '#ffffff', { sh: 1, hi: 1 }); p.dot(-4, -11, 24, '#b8743a', 5);
    p.at(-6, 10, 0.32, 0, () => heart(p, 0, 0, 1, '#ff8aa4'));
  },
  gold(p) {
    for (const [x, y] of [[-20, 28], [18, 30]]) for (let i = 0; i < 3; i++) coinFlat(p, x, y - i * 9);
    coin(p, 0, -12, 27);
    p.glint(26, -34, 11);
  },
  item(p) {
    // かばんと 薬びん
    p.at(20, -20, 0.62, 0.3, () => bottle(p, '#5fb8ff'));
    p.rod('M-20-14Q-20-36-2-36Q16-36 16-14', '#8a4a1c', 7);
    p.fill('M-34-8Q-34-18-24-18H20Q30-18 32-8L38 26Q40 40 26 40H-28Q-42 40-40 26Z', '#e08a35', { sh: 8 });
    p.fill('M-36-6Q-34-18-24-18H20Q30-18 32-6L34 6Q-2 22-38 6Z', '#f4a94c', { sh: 5 });
    p.fill(boxD(-10, 4, 18, 18, 5), GOLD, { sh: 4 }); p.dot(-1, 13, 3, INK);
  },
  inn(p) {
    p.x.globalAlpha = 1;
    p.fill('M12-42C2-40-2-26 6-18C14-10 28-12 32-22C20-18 10-28 12-42Z', '#ffe98a', { sh: 3 });
    p.rod('M-42-18V38M42 6V38', WOOD, 8);
    p.fill(boxD(-42, 6, 84, 22, 4), '#fdf6ea', { sh: 4 });
    p.ball(-25, 3, 15, 10, '#ffffff', { sh: 4 });
    p.fill('M-10-4Q14-14 36-2Q42 0 42 8V28H-10Z', '#4c8df0', { sh: 7 });
    p.fill('M-12-5Q-2-9 2-7V28H-12Z', '#d8ecff', { sh: 3 });
    p.glint(-24, -30, 6, '#fff3b8');
  },
  trap(p) {
    // 地面から 出る とげ
    p.ball(0, 32, 44, 12, '#4b3a66', { sh: 4 });
    for (const [x, h, w] of [[-27, 44, 12], [27, 44, 12], [0, 68, 15]]) {
      p.fill(`M${x - w} 32Q${x - w * 0.4} ${32 - h * 0.45} ${x} ${32 - h}Q${x + w * 0.4} ${32 - h * 0.45} ${x + w} 32Q${x} 40 ${x - w} 32Z`, '#d5dcec', { sh: 6 });
      p.fill(`M${x - w * 0.3} ${32 - h * 0.66}L${x} ${32 - h}L${x + w * 0.3} ${32 - h * 0.66}Q${x} ${32 - h * 0.58} ${x - w * 0.3} ${32 - h * 0.66}Z`, '#ff5a66', { line: 0, sh: 2, hi: 1 });
    }
    p.glint(-34, -26, 8, '#ffe98a'); p.glint(33, -30, 7, '#ffe98a');
  },
  fwd(p, n) { arrow(p, 1, '#ffd84a', n); },
  back(p, n) { arrow(p, -1, '#ffe3c4', n); },
  warp(p) {
    p.glow(0, 0, 50, '#d8fbff', 0.95);
    for (let k = 0; k < 3; k++) {
      let d = '';
      for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * 4.6 + k * 2.094, r = 40 * (1 - t * 0.86); d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r * 0.94).toFixed(1)}`; }
      p.stroke(d, INK, 15); p.stroke(d, ['#8af4ff', '#ffffff', '#c59bff'][k], 8);
    }
    p.dot(0, 0, 7, '#ffffff');
    p.glint(-32, -32, 8); p.glint(35, 26, 7);
  },
  event(p) { qmark(p, 0, -3, 1.12, '#ffe25a'); p.glint(-34, -26, 9); p.glint(35, 20, 8); },
  battle(p) {
    p.at(3, 2, 1.2, -0.76, () => sword(p, '#dbe5f5', '#3b63c4'));
    p.at(-3, 2, 1.2, 0.76, () => sword(p, '#dbe5f5', '#8b2f52'));
    p.star(0, -4, 11, '#fff0a0', { n: 4, in: 0.4, line: 3, sh: 1 });
  },
  chest(p) { p.at(0, 2, 1.02, 0, () => chest(p, 0)); },
  chestOpen(p) { p.at(0, 10, 1.02, 0, () => chest(p, 1)); },
  switch(p) {
    p.fill('M-36 40V22Q-36 12-26 12H26Q36 12 36 22V40Z', '#8d97b4', { sh: 6 });
    p.ball(0, 13, 21, 8, '#59627e', { sh: 3 });
    p.rod('M0 12L22-24', '#e6ebf6', 9);
    p.ball(24, -29, 13, 13, '#ff4f58', { sh: 6, hi: 4 });
    p.stroke('M-30-14Q-24-34-4-38', '#ffe25a', 5); p.fill('M-37-18L-30-4L-22-17Z', '#ffe25a', { line: 3, flat: true });
    p.dot(-22, 28, 4, '#6cf09a'); p.dot(-8, 28, 4, '#3f475f');
  },
  dice(p) { p.at(0, 0, 1.08, 0, () => die(p)); },
  slot(p) {
    p.rod('M40-4V-22', '#dfe5f2', 6); p.ball(40, -27, 8, 8, RED, { sh: 3 });
    p.fill('M-36 40V-22Q-36-42-14-42H12Q34-42 34-22V40Z', '#7a37b8', { sh: 7 });
    p.fill(boxD(-29, -20, 56, 30, 4), '#fffdf4', { sh: 3 });
    p.stroke('M-10-18V8M9-18V8', '#8a7aa8', 2.5);
    for (const x of [-19.5, -0.5, 18.5]) { p.stroke(`M${x - 5}-12H${x + 5}L${x - 1} 3`, '#8c1224', 6.4); p.stroke(`M${x - 5}-12H${x + 5}L${x - 1} 3`, '#ff4450', 4); }
    for (let i = 0; i < 5; i++) p.dot(-24 + i * 11.5, -31, 3.6, i % 2 ? '#fff6c0' : '#ffb52e');
    p.fill(boxD(-22, 20, 42, 12, 5), '#2b1640', { line: 3, flat: true }); coinFlat(p, -1, 27, 9);
  },
  boss(p) { p.fill('M-36 28L-42-20L-18 0L0-34L18 0L42-20L36 28Z', GOLD, { sh: 7 }); p.fill(boxD(-37, 22, 74, 14, 5), GOLD, { sh: 4 }); for (const [x, y, c] of [[0, -36, RED], [-42, -23, '#5ad8ff'], [42, -23, '#5ad8ff']]) p.ball(x, y, 6, 6, c, { sh: 2.5 }); },
  bossDone(p) {
    // たおした あと: われた かんむりと 白い 花
    p.at(0, 8, 0.86, 0.16, () => p.fill('M-36 28L-42-20L-18 0L-6-20L4 2L-4 14L6 30Z', '#a8a6b4', { sh: 6 }));
    p.at(6, 10, 0.86, -0.1, () => p.fill('M10-22L18 0L42-20L36 28H14L6 14L14 2L4-10Z', '#a8a6b4', { sh: 6 }));
    p.stroke('M-20-22L20 30', 'rgba(255,255,255,0.0)', 1);
  },
  vault(p) {
    // 宝の とびら
    p.fill('M-40 42V-6Q-40-44 0-44Q40-44 40-6V42Z', '#a8b0c8', { sh: 6 });
    p.fill('M-29 42V-4Q-29-32 0-32Q29-32 29-4V42Z', '#8a3f1b', { sh: 5 });
    p.stroke('M0-30V42', INK, 4);
    p.stroke('M-27 4H-4M4 4H27M-27 28H-4M4 28H27', GOLD, 6);
    p.ball(-7, 17, 5, 5, GOLD, { line: 3, sh: 2 }); p.ball(7, 17, 5, 5, GOLD, { line: 3, sh: 2 });
    p.fill('M0-48L11-37L0-24L-11-37Z', '#5fe0ff', { sh: 4 });
    p.glint(-31, -33, 8, '#fff6c0'); p.glint(33, 0, 7, '#fff6c0');
  },
  shop(p) {
    // やたい
    p.rod('M-32-10V38M32-10V38', WOOD, 6);
    p.fill(boxD(-37, 12, 74, 28, 3), '#c98240', { sh: 6 });
    p.at(-17, 4, 0.34, 0, () => bottle(p, '#ff6a8a')); p.at(1, 4, 0.34, 0, () => bottle(p, '#6ad0ff')); p.ball(18, 6, 8, 8, '#ffd84a', { line: 3.5, sh: 3 });
    p.fill('M-34-40H34L44-12Q38-3 29-10Q21-1 11-10Q0-1-11-10Q-21-1-29-10Q-38-3-44-12Z', '#ffffff', { sh: 0.01, hi: 0.01 });
    const { x } = p;
    x.save(); x.clip(new Path2D('M-34-40H34L44-12Q38-3 29-10Q21-1 11-10Q0-1-11-10Q-21-1-29-10Q-38-3-44-12Z'));
    x.fillStyle = '#ff5964';
    for (const i of [-2, 0, 2]) { x.beginPath(); x.moveTo(i * 13.6 * 0.8 - 5.4, -42); x.lineTo(i * 13.6 * 0.8 + 5.4, -42); x.lineTo(i * 20 * 0.5 + i * 0.6 + 9, 2); x.lineTo(i * 20 * 0.5 + i * 0.6 - 9, 2); x.fill(); }
    x.fillStyle = 'rgba(30,10,50,0.2)'; x.fillRect(-50, -15, 100, 16);
    x.restore();
  },
  star(p) { p.star(0, 3, 44, '#ffdc3a', { sh: 8, hi: 5, in: 0.5 }); p.fill('M-9-6Q-6-18 0-24', '#ffffff', { line: 0, flat: true }); p.dot(-9, 2, 3.6, INK, 5.4); p.dot(9, 2, 3.6, INK, 5.4); p.stroke('M-5 12Q0 16 5 12', INK, 3); p.glint(32, -28, 9); },
  starDone(p) { p.x.globalAlpha = 0.55; p.fill(starD(0, 3, 40), '#4a4a58', { line: 3, sh: 6, hi: 0.01 }); },
  dragon(p) {
    // 竜の 顔（まえから）
    p.fill('M-22-20Q-40-24-44-46Q-24-42-10-28Z', '#f1dfae', { sh: 4 }); p.fill('M22-20Q40-24 44-46Q24-42 10-28Z', '#f1dfae', { sh: 4 });
    p.fill('M-26-6L-48-12L-40 8L-46 22L-26 18Z', '#1f8f57', { sh: 5 }); p.fill('M26-6L48-12L40 8L46 22L26 18Z', '#1f8f57', { sh: 5 });
    p.fill('M0-32Q28-32 30-6Q30 8 24 16Q26 42 0 42Q-26 42-24 16Q-30 8-30-6Q-28-32 0-32Z', '#35b873', { sh: 8, hi: 4 });
    p.fill('M0-34L7-20L0-8L-7-20Z', '#ffd84a', { line: 3.4, sh: 3 });
    p.ball(0, 25, 22, 15, '#8fe3a8', { line: 0, sh: 4, hi: 2 });
    p.dot(-8, 20, 3, INK, 4); p.dot(8, 20, 3, INK, 4);
    p.stroke('M-15 31Q0 39 15 31', INK, 3.6); p.fill('M-12 32L-8 41L-4 34Z', '#ffffff', { line: 2.4, flat: true }); p.fill('M12 32L8 41L4 34Z', '#ffffff', { line: 2.4, flat: true });
    for (const s of [-1, 1]) { p.ball(s * 15, -2, 8.5, 9.5, '#fff8d8', { line: 3.4, sh: 1, hi: 1 }); p.dot(s * 13, 0, 4, '#c8281e', 6.5); p.dot(s * 13, 0, 1.8, INK, 5); p.dot(s * 15 - 2, -4, 1.8, '#fff'); p.stroke(`M${s * 5}-12L${s * 24}-15`, INK, 5); }
  },
  sand(p) {
    p.fill('M-22-34H22Q22-10 5 0Q22 10 22 34H-22Q-22 10-5 0Q-22-10-22-34Z', '#d9f1ff', { sh: 5 });
    p.fill('M-15-18H15Q12-7 2 0H-2Q-12-7-15-18Z', '#ffb63a', { line: 0, sh: 3, hi: 2 });
    p.stroke('M0 0V20', '#ffb63a', 3); p.fill('M-18 33Q-14 18 0 16Q14 18 18 33Z', '#ffb63a', { line: 0, sh: 3, hi: 2 });
    p.stroke('M-15-28Q-14-14-7-8', '#ffffff', 3.4);
    p.fill(boxD(-30, -44, 60, 12, 5), '#b0692a', { sh: 4 }); p.fill(boxD(-30, 32, 60, 12, 5), '#b0692a', { sh: 4 });
  },
  bonus(p) {
    p.glow(0, 0, 50, '#fff3b0', 0.8);
    p.fill(starD(0, 0, 48, 12, 0.78), '#ff5fae', { sh: 5, line: 4 });
    p.text('×2', 0, 3, 47, '#ffe84a', 14);
    p.glint(-33, -31, 9); p.glint(35, 29, 8);
  },
  wheelPin(p) { p.fill('M0-26L-11-48H11Z', '#ff3f4a', { sh: 3 }); p.ball(0, 0, 8, 8, GOLD, { sh: 3 }); },
  wheel(p) {
    p.ball(0, 0, 40, 40, '#6d3a14', { sh: 3 });
    const { x } = p, cols = ['#ffcf3a', '#3fae66', '#3a9be8', '#ee6a9c', '#f08a34', '#a56a2a', '#8f6ad8', '#f04a4a'];
    cols.forEach((c, i) => { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 34, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4); x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = '#fff6e0'; x.lineWidth = 2.4; x.stroke(); });
    for (let i = 0; i < 8; i++) p.dot(Math.cos((i * Math.PI) / 4) * 37.5, Math.sin((i * Math.PI) / 4) * 37.5, 2.6, '#fff0a0');
  },
  hunt(p) {
    // 宝の 地図と 虫めがね
    p.fill('M-42-28L-16-36L10-28L36-36V22L10 30L-16 22L-42 30Z', '#f2dca4', { sh: 6 });
    p.stroke('M-16-35V21M10-27V29', '#cba868', 2.6);
    p.stroke('M-34 14Q-24-2-12 6T8-8', '#b0632a', 3.6);
    p.stroke('M14-22L28-8M28-22L14-8', '#e0323c', 6.4);
    p.rod('M20 24L36 42', WOOD, 8);
    p.ball(10, 13, 17, 17, '#bfeaff', { sh: 0.01, hi: 0.01 });
    const q = new Path2D(); q.ellipse(10, 13, 15, 15, 0, 0, 7); p.stroke(q, GOLD, 5);
    p.stroke('M1 9Q3 2 10 1', '#ffffff', 4);
  },
  merchant(p) {
    // 大きな ふくろと 赤い ねふだ（下むき ＝ 安い）
    p.fill('M-12-24Q-26-34-18-42Q-8-36 0-44Q8-36 18-42Q24-34 12-24Z', '#d99a52', { sh: 4 });
    p.fill('M-12-22H12Q42 2 38 28Q36 42 18 42H-18Q-36 42-38 28Q-42 2-12-22Z', '#e3a75c', { sh: 9 });
    p.rod('M-14-22H14', '#b0323c', 5);
    p.at(-13, 12, 0.72, 0, () => coin(p, 0, 0, 20));
    p.at(18, 14, 1, 0.2, () => { p.fill('M-15-18H9L19-8V26H-15Z', '#f0424c', { sh: 4 }); p.dot(-7, -11, 3, INK); p.stroke('M2-8V14M-6 7L2 16L10 7', '#ffffff', 5); });
  },
  gift(p) {
    p.fill(boxD(-34, -8, 68, 48, 4), '#ff6fa3', { sh: 8 });
    p.fill(boxD(-40, -20, 80, 18, 4), '#ff8db8', { sh: 4 });
    p.fill('M-8-20H8V40H-8Z', '#ffe25a', { line: 2.5, sh: 3 });
    p.fill('M0-21Q-34-24-30-40Q-24-52-10-40Q-2-32 0-21Z', '#ffe25a', { sh: 4 }); p.fill('M0-21Q34-24 30-40Q24-52 10-40Q2-32 0-21Z', '#ffe25a', { sh: 4 });
    p.ball(0, -22, 7, 6, '#ffd23a', { sh: 2 });
  },
  cheer(p) {
    // メガホンと ハート
    p.at(-8, 8, 1, -0.32, () => {
      p.rod('M-14 12Q-12 30 2 28', '#5d76c9', 7);
      p.fill('M-30-9L22-27V27L-30 9Z', '#ffffff', { sh: 7 }); p.fill('M-8-17L8-22V22L-8 17Z', '#4f8bff', { line: 0, sh: 6, hi: 2 });
      p.ball(22, 0, 9, 28, '#ffd84a', { sh: 4 }); p.ball(23, 0, 5, 20, '#8a4a1c', { line: 0, flat: true });
      p.ball(-31, 0, 6, 10, '#4f8bff', { sh: 3 });
    });
    heart(p, 30, -28, 0.42); heart(p, 6, -38, 0.24, '#ff93b2'); heart(p, 41, 4, 0.22, '#ff93b2');
  },
  hole(p) {
    p.ball(0, 6, 44, 32, '#8d6a4a', { sh: 5 });
    p.ball(0, 9, 34, 22, '#1a0d1e', { line: 0, flat: true });
    p.dot(0, 15, 24, '#000000', 13);
    for (const [x, y, s] of [[-38, -10, 9], [-14, -23, 10], [16, -22, 9], [38, -7, 10], [32, 27, 9], [-28, 29, 9]]) p.ball(x, y, s, s * 0.72, '#b39372', { line: 3.5, sh: 3 });
    p.fill('M-9-46H9V-32H18L0-14L-18-32H-9Z', '#ffd84a', { line: 4, sh: 3 });
  },
  ladder(p) {
    p.stroke('M-19 44L-12-42M19 44L12-42', INK, 19);
    for (let i = 0; i < 5; i++) p.rod(`M${-18 + i * 1.3} ${32 - i * 16.5}H${18 - i * 1.3}`, '#d79a4e', 7);
    p.rod('M-19 44L-12-42M19 44L12-42', '#b87434', 8);
    p.at(32, -18, 0.8, 0, () => p.fill('M-8 22V-2H-20L0-26L20-2H8V22Z', '#8dfa9a', { sh: 4 }));
  },
};
function coinFlat(p, x, y, r = 19) { p.ball(x, y + 3, r, r * 0.42, '#c07a14', { flat: true }); p.ball(x, y, r, r * 0.42, '#ffcf3a', { line: 0, sh: 3, hi: 2 }); }
export function bottle(p, col) {
  p.fill('M-9-34H9V-14Q28-4 28 14Q28 38 0 38Q-28 38-28 14Q-28-4-9-14Z', '#e4f6ff', { sh: 5, line: 6 });
  p.fill('M-23 8Q-10 2 0 8T23 8Q26 33 0 33Q-26 33-23 8Z', col, { line: 0, sh: 7, hi: 3 });
  p.fill(boxD(-11, -46, 22, 14, 4), '#b87434', { sh: 4, line: 6 });
  p.stroke('M-17 4Q-19 12-16 20', '#ffffff', 5);
}

// ───── おぼえて ある 絵 ─────
const cache = new Map();
export const SQ_ART_KEYS = Object.keys(ART);
// key: マスの しゅるい（たおした ボスは bossDone・ひろった 星は starDone）。n … 前へ・後ろへ の 数
export function squareArt(key, px, n = 0) {
  if (!ART[key]) return null;
  const q = Math.max(16, Math.min(192, Math.ceil(px / 8) * 8)), k = `${key}|${n}|${q}`;
  let c = cache.get(k);
  if (!c) {
    if (cache.size > 160) cache.clear();
    c = makeSprite(q, (p) => { p.x.scale(0.94, 0.94); ART[key](p, n); });
    cache.set(k, c);
  }
  return c;
}
// ボタンや 説明に つかう 画像
const urls = new Map();
export function squareURL(key, n = 0) {
  const k = `${key}|${n}`;
  if (!urls.has(k)) urls.set(k, typeof document === 'undefined' ? '' : squareArt(key, 96, n)?.toDataURL() || '');
  return urls.get(k);
}
// 宝箱の 大きい 絵（0 とじた・1 開いた）
const boxes = new Map();
export function chestURL(open = 0) {
  if (!boxes.has(open)) boxes.set(open, typeof document === 'undefined' ? '' : makeSprite(192, (p) => p.at(0, open ? 10 : 2, 1.05, 0, () => chest(p, open))).toDataURL());
  return boxes.get(open);
}
