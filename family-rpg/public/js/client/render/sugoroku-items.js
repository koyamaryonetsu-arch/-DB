// 第141回 B組: すごろくで 手に入る 物の 絵（盤の 上の カード・ゴールの 景品・宝箱の 中）
//   ITEM_ART に 物ごとの 形と 色。ない 物（あとから ふえた 物）は しゅるいの 絵（武器・よろい・薬 など）
import { ITEMS } from '../../shared/data/items.js';
import { makeSprite, starD, boxD, tone, INK, GOLD, SILVER, WOOD, RED } from './sugoroku-pen.js';
import { sword, die, coin, bottle, squareArt } from './sugoroku-icons.js';

const hexOf = (hex, k) => `#${tone(hex, k).match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('')}`;
const gem = (p, cx, cy, s, col) => p.at(cx, cy, s, 0, () => { p.fill('M-22-12L-10-26H10L22-12L0 26Z', col, { sh: 6 }); p.stroke('M-22-12H22M-8-12L0 24L8-12L0-26Z', 'rgba(255,255,255,0.6)', 2.4); });
const S = {
  // ── 薬・道具
  herb(p, c, n = 1) {
    p.rod('M0 42Q-2 10 2-10', '#3b8a3a', 6);
    const leaf = 'M0 0C-20-6-30-26-24-44C-4-42 8-22 0 0Z';
    for (const [x, y, r, s] of [[-2, 24, -0.75, 0.9], [2, 24, 1.75, 0.9], [2, 0, -0.35, 1.1], [2, 0, 1.2, 1.1]]) p.at(x, y, s, r, () => { p.fill(leaf, c, { sh: 6 }); p.stroke('M-2-4Q-12-20-20-38', tone(c, 0.6), 2.6); });
    for (let i = 1; i < n; i++) p.star(i === 1 ? 30 : -32, i === 1 ? -30 : 2, 11, '#ffe25a', { sh: 2, line: 4 });
  },
  potion(p, c) { bottle(p, c); p.glint(30, -26, 9); },
  holy(p, c) { bottle(p, c); p.stroke('M0 4V26M-9 13H9', '#ffffff', 6); p.glint(-31, -24, 8); },
  flower(p, c) { p.rod('M2 44Q-4 20 0-2', '#3b8a3a', 6); p.at(0, 28, 0.6, 1.9, () => p.fill('M0 0C-20-6-30-26-24-44C-4-42 8-22 0 0Z', '#58b84e')); for (let i = 0; i < 6; i++) p.at(0, -14, 1, (i * Math.PI) / 3, () => p.fill('M0 0C-15-12-13-32 0-34C13-32 15-12 0 0Z', c, { sh: 5 })); p.ball(0, -14, 9, 9, '#ffd84a', { sh: 3 }); },
  drop(p, c) { p.fill('M0-44Q32-2 32 14A32 30 0 0 1-32 14Q-32-2 0-44Z', c, { sh: 9, hi: 5 }); p.fill('M12-4A17 17 0 1 0 14 24A20 20 0 0 1 12-4Z', '#fff3b0', { line: 0, sh: 2 }); },
  candy(p, c) { const cs = [c, '#ff9ac0', '#8fd8ff', '#b7f09a']; [[-18, 12, 17], [18, 14, 17], [0, -18, 19], [2, 26, 13]].forEach(([x, y, r], i) => { p.fill(starD(x, y, r, 9, 0.8), cs[i], { sh: 4 }); p.dot(x - r * 0.3, y - r * 0.35, 3, '#fff'); }); },
  feather(p, c, tip = '#ffe25a') { p.at(0, 0, 1.05, 0.62, () => { p.fill('M0 34C-26 20-24-26 2-46C24-24 24 18 0 34Z', c, { sh: 8, hi: 4 }); p.fill('M-6-34Q0-46 2-46C12-38 18-24 18-12Q6-14-6-34Z', tip, { line: 0, sh: 3 }); p.stroke('M0 46V-26', '#fff6dc', 4); p.stroke('M-18 6L-6 14M-17-8L-5 0M18 4L6 14M18-10L6 0', tone(c, 0.6), 3); }); p.glint(32, 24, 8, '#fff3b0'); },
  bell(p, c) { p.ball(0, 32, 9, 9, '#ff8a3a', { sh: 3 }); p.fill('M0-34Q26-32 28-2Q29 16 38 26H-38Q-29 16-28-2Q-26-32 0-34Z', c, { sh: 9, hi: 5 }); p.stroke('M-33 18H33', tone(c, 0.62), 4); const q = new Path2D(); q.ellipse(0, -39, 7, 7, 0, 0, 7); p.stroke(q, INK, 11); p.stroke(q, RED, 5); p.glint(28, -26, 9); },
  ticket(p, c) { p.at(0, 0, 1, -0.16, () => { p.fill('M-44-24H44V-9A9 9 0 0 0 44 9V24H-44V9A9 9 0 0 0-44-9Z', c, { sh: 6 }); p.stroke('M20-18V18', tone(c, 0.6), 3); p.at(-12, 0, 0.5, 0, () => die(p)); p.star(31, 0, 8, '#fff6c0', { line: 0, sh: 1 }); }); },
  // ── 素材
  shard(p, c) { p.fill('M-34 22L-26-18L0-40L30-22L38 14L10 38L-20 36Z', c, { sh: 9, hi: 5 }); p.stroke('M-26-18L4-4L30-22M4-4L10 38M4-4L-34 22', tone(c, 0.62), 3); p.glint(-10, -20, 10); },
  powder(p, c) { p.fill('M-10-20Q-22-32-14-38Q0-32 14-38Q22-32 10-20Z', c, { sh: 4 }); p.fill('M-10-18H10Q38 4 34 26Q32 40 16 40H-16Q-32 40-34 26Q-38 4-10-18Z', c, { sh: 9 }); p.rod('M-12-19H12', GOLD, 5); p.star(0, 13, 14, '#ffe98a', { n: 4, in: 0.4, line: 3, sh: 1 }); p.glint(34, -24, 8); p.glint(-34, -14, 6); },
  fang(p, c) { p.fill('M-30-32Q-2-44 24-30Q34 6 2 44Q8 4-30-32Z', c, { sh: 9, hi: 5 }); p.fill('M-30-32Q-2-44 24-30L26-14Q0-26-18-18Z', '#8a5a3a', { sh: 4 }); },
  shell(p, c) { p.fill('M0 36L-14 30Q-48 6-36-16Q-28-36 0-38Q28-36 36-16Q48 6 14 30Z', c, { sh: 8, hi: 5 }); p.stroke('M0 30V-32M-8 28L-22-26M8 28L22-26M-12 26L-36-6M12 26L36-6', tone(c, 0.68), 3.4); p.fill('M-14 30H14L8 42H-8Z', c, { sh: 3 }); },
  scale(p, c) { for (const [x, y, s] of [[0, -14, 0.8], [-19, 10, 0.8], [19, 10, 0.8]]) p.at(x, y, s, 0, () => { p.fill('M0-30Q34-24 30 6Q24 28 0 38Q-24 28-30 6Q-34-24 0-30Z', c, { sh: 8, hi: 5 }); p.stroke('M0-20V26', tone(c, 0.62), 3); }); },
  stone(p, c, kind) {
    p.fill('M-36 10L-26-24L2-38L30-24L38 8L18 34L-18 36Z', c, { sh: 9, hi: 5 });
    const w = '#fff8d8';
    if (kind === 'fire') p.fill('M0 26C-22 22-18-2-6-10C-6-2 0-2 0-8C2-18-2-24-4-28C16-20 24 14 0 26Z', '#ffd23a', { line: 3, sh: 4 });
    else if (kind === 'water') p.fill('M0-26Q18 0 18 8A18 17 0 0 1-18 8Q-18 0 0-26Z', '#d8f6ff', { line: 3, sh: 5 });
    else if (kind === 'thunder') p.fill('M8-30L-16 4H-2L-8 28L18-8H3Z', '#fff06a', { line: 3, sh: 4 });
    else if (kind === 'moon') p.fill('M8-24A24 24 0 1 0 22 14A19 19 0 0 1 8-24Z', w, { line: 3, sh: 4 });
    p.glint(26, -30, 9);
  },
  cotton(p, c) { p.fill('M-28 26Q-46 24-42 6Q-40-10-26-10Q-24-34 0-34Q22-34 26-14Q44-12 42 8Q42 26 26 26Z', c, { sh: 8, hi: 5 }); p.stroke('M-20-4Q-14-14-4-10M8-14Q18-18 22-8', tone(c, 0.76), 3.4); p.glint(-32, -28, 7); p.glint(33, -28, 6); },
  jar(p, c) { p.fill('M-22-22H22Q34-10 34 10Q34 38 0 38Q-34 38-34 10Q-34-10-22-22Z', '#def2ff', { sh: 6 }); p.fill('M-29 4Q-12-6 0 2T29 4Q34 33 0 33Q-34 33-29 4Z', c, { line: 0, sh: 7 }); for (const [x, y, r] of [[-12, 16, 5], [8, 10, 4], [14, 22, 5], [-2, 26, 3.4]]) p.fill(starD(x, y, r + 2), '#ffffff', { line: 0, flat: true }); p.fill(boxD(-24, -36, 48, 16, 6), WOOD, { sh: 5 }); p.glint(-34, -22, 7); },
  ore(p, c) { p.star(0, 4, 42, c, { sh: 9, hi: 5, in: 0.6 }); p.stroke('M0-30L6 4L-24 24M6 4L34-6', tone(c, 0.62), 3); p.glint(-14, -12, 10); p.glint(32, -28, 8, '#fff3b0'); },
  hourglass(p) { const c = squareArt('sand', 128); p.x.drawImage(c, -50, -50, 100, 100); p.glint(34, -14, 9, '#fff3b0'); },
  // ── 武器
  dagger(p, c) { p.at(0, 0, 1.06, 0.66, () => { p.fill('M-11 12V-26L0-46L11-26V12Z', c, { sh: 6 }); p.rod('M0 18V34', '#7a3b8f', 8); p.fill(boxD(-20, 10, 40, 9, 4), GOLD, { sh: 3 }); p.at(0, 42, 0.3, 0, () => die(p)); }); },
  blade(p, c) { p.at(0, 0, 1.12, 0.66, () => { sword(p, c, '#4a3bb0'); p.at(0, 18, 0.34, 0, () => die(p)); }); p.glint(24, -34, 9); },
  claw(p, c) { for (const [x, r] of [[-20, -0.25], [0, 0], [20, 0.25]]) p.at(x * 0.7, 4, 1, r, () => p.fill('M-8 8Q-14-26 6-46Q12-22 8 8Z', c, { sh: 5 })); p.fill('M-34 4Q0-10 34 4L30 34Q0 44-30 34Z', '#8a4a2c', { sh: 7 }); p.stroke('M-30 20H30', GOLD, 5); p.ball(0, 19, 7, 7, RED, { sh: 3 }); },
  axe(p, c) { p.rod('M-24 44L18-38', WOOD, 8); p.fill('M4-36Q28-52 44-24Q46-2 24 10Q26-8 0-14Z', c, { sh: 7 }); p.fill('M4-36L-8-40Q-18-28-12-18L0-14Z', c, { sh: 4 }); p.ball(8, -22, 5, 5, RED, { sh: 2 }); },
  boomerang(p, c) { p.at(0, 6, 1, 0, () => { p.fill('M-44 26Q-46-34 8-36Q40-36 44-18Q30-14 12-18Q-20-18-22 28Q-34 40-44 26Z', c, { sh: 8 }); p.stroke('M-36 16Q-34-26 10-28', tone(c, 1.6), 4); p.at(26, -26, 0.24, 0.2, () => die(p)); }); p.stroke('M8 14Q22 8 26-2M16 28Q34 20 40 4', 'rgba(255,255,255,0.8)', 4); },
  staff(p, c) { p.at(0, 0, 1, 0.4, () => { p.rod('M0 46V-16', '#c8953a', 8); p.stroke('M-16-20Q-20-44 0-46Q20-44 16-20', INK, 15); p.stroke('M-16-20Q-20-44 0-46Q20-44 16-20', GOLD, 6); p.star(0, -26, 17, c, { sh: 4 }); }); p.glint(-26, -20, 8); },
  fan(p, c) { const cs = ['#ff7a8a', '#ffb45a', '#ffe66a', '#8ae89a', '#7ac8ff']; for (let i = 0; i < 5; i++) p.at(0, 30, 1, (i - 2) * 0.42, () => p.fill('M0 0L-14-60Q0-70 14-60Z', cs[i], { sh: 4, line: 4 })); p.ball(0, 30, 8, 8, c, { sh: 3 }); },
  whip(p, c) { p.rod('M-30 40L-14 18', WOOD, 10); p.stroke('M-14 18C10-20 44 0 26 20C8 38-10 6 8-20C18-36 34-36 40-44', INK, 15); p.stroke('M-14 18C10-20 44 0 26 20C8 38-10 6 8-20C18-36 34-36 40-44', c, 7); p.star(40, -40, 8, '#fff0a0', { line: 3, sh: 1 }); },
  bat(p, c) { p.at(0, 0, 1.04, 0.6, () => { p.fill('M-5 40V10Q-14-8-12-32Q-10-48 0-48Q10-48 12-32Q14-8 5 10V40Z', c, { sh: 6 }); p.ball(0, 42, 9, 5, c, { sh: 2 }); p.stroke('M-5 26H5M-5 34H5', RED, 4); p.star(0, -26, 9, RED, { line: 0, sh: 1 }); }); p.glint(-24, -24, 9); },
  spear(p, c) { p.rod('M-32 44L16-18', '#7a4ac0', 7); p.at(22, -26, 0.9, 0.66, () => p.fill('M-10 12L0-28L10 12L0 6Z', c, { sh: 5 })); p.fill('M2-2L34 8L26 30L-10 20Q-2 8 2-2Z', RED, { sh: 5 }); p.star(12, 14, 7, '#ffe25a', { line: 0, sh: 1 }); },
  // ── 盾・頭・体・かざり
  shield(p, c, mark) { p.fill('M0-44Q20-34 38-34Q42 20 0 44Q-42 20-38-34Q-20-34 0-44Z', GOLD, { sh: 6 }); p.fill('M0-32Q16-24 28-24Q30 14 0 32Q-30 14-28-24Q-16-24 0-32Z', c, { line: 3, sh: 7 }); if (mark === 'die') p.at(0, 0, 0.52, 0, () => die(p)); else if (mark === 'cloud') p.at(0, 0, 0.5, 0, () => S.cotton(p, '#ffffff')); else p.stroke('M-18-4Q-8-12 0-4T18-4M-14 10Q-6 4 0 10T14 10', tone(c, 1.6), 4); },
  hat(p, c) { p.fill('M-26 10Q-24-38 0-40Q24-38 26 10Z', c, { sh: 8 }); p.fill('M-26 2Q0 12 26 2L27 12Q0 22-27 12Z', RED, { line: 0, sh: 3 }); p.ball(0, 18, 44, 12, c, { sh: 5 }); p.fill('M-26 8Q0 20 26 8L26 14Q0 26-26 14Z', hexOf(c, 0.7), { line: 0, flat: true }); p.at(18, -6, 0.34, 0.2, () => die(p)); },
  koma(p, c) { p.fill('M-34 30Q-30-10-8-20Q-20-44 0-44Q20-44 8-20Q30-10 34 30Q0 42-34 30Z', c, { sh: 8 }); p.stroke('M-30 18Q0 30 30 18', '#ffffff', 5); p.star(0, 2, 11, '#ffe25a', { line: 3, sh: 2 }); },
  turban(p, c) { p.fill('M-40 20Q-44-34 0-38Q44-34 40 20Q0 36-40 20Z', c, { sh: 8 }); p.stroke('M-38 10Q-10-18 28-28M-30 20Q2 0 40-4M-40-6Q-22-28 4-36', tone(c, 0.66), 3.6); gem(p, 0, -4, 0.55, '#3fc0ff'); },
  band(p, c) { p.fill('M20 2L42 34L28 32L24 44L10 10Z', c, { sh: 4 }); p.fill('M-42-12Q0-30 42-12L40 10Q0-6-40 10Z', c, { sh: 6 }); p.fill('M6-24L-10-4H0L-6 12L12-8H2Z', '#ffe84a', { line: 3, sh: 2 }); },
  crown(p, c) { p.fill('M-34 24L-42-20L-18 0L0-36L18 0L42-20L34 24Z', c, { sh: 8 }); p.fill(boxD(-37, 20, 74, 16, 5), c, { sh: 4 }); p.ball(-42, -22, 6, 6, '#5ad8ff', { sh: 2 }); p.ball(42, -22, 6, 6, '#5ad8ff', { sh: 2 }); p.ball(0, -38, 7, 7, RED, { sh: 3 }); p.at(0, 14, 0.36, 0, () => die(p)); p.glint(24, -34, 9); },
  ring(p, c, g) { const q = new Path2D(); q.ellipse(0, 14, 26, 26, 0, 0, 7); p.stroke(q, INK, 22); p.stroke(q, tone(c, 0.7), 12); p.x.save(); p.x.translate(-1.6, -1.6); p.stroke(q, c, 7); p.x.restore(); if (g === '7') { p.ball(0, -20, 19, 17, '#fffbe8', { sh: 4 }); p.stroke('M-7-28H7L-1-10', RED, 6); } else gem(p, 0, -20, 0.8, g || '#3fc0ff'); p.glint(28, -24, 8); },
  dieacc(p, c) { p.stroke('M-16-20Q-30-44 0-44Q30-44 16-20', INK, 11); p.stroke('M-16-20Q-30-44 0-44Q30-44 16-20', GOLD, 5); p.at(0, 8, 0.9, 0, () => die(p, c)); p.glint(33, -14, 9); },
  beetle(p, c) { p.stroke('M-20-4L-40-16M-22 10L-42 10M-20 22L-38 34M20-4L40-16M22 10L42 10M20 22L38 34', INK, 7); p.ball(0, -22, 15, 12, hexOf(c, 0.8), { sh: 4 }); p.ball(0, 10, 25, 30, c, { sh: 8, hi: 5 }); p.stroke('M0-16V38', tone(c, 0.5), 3.4); gem(p, 0, 4, 0.4, '#3fe0c0'); },
  cat(p) {
    p.fill('M-28 42Q-36 8-20 0H20Q36 8 28 42Z', '#fffaf0', { sh: 7 }); p.fill('M-28-8L-30-42L-8-28H8L30-42L28-8Q28 10 0 10Q-28 10-28-8Z', '#fffaf0', { sh: 6 });
    p.fill('M26 4Q24-28 36-32Q48-28 42-8Q40 10 30 16Z', '#fffaf0', { sh: 4 }); p.stroke('M-14-10Q-10-15-6-10M6-10Q10-15 14-10M-4 0Q0 3 4 0', INK, 3); p.dot(0, -5, 2.6, '#ff7a8a'); p.stroke('M-19 9Q0 16 19 9', RED, 6); p.ball(0, 15, 5, 5, GOLD, { line: 3, sh: 2 }); p.at(-2, 31, 0.5, 0, () => coin(p, 0, 0, 20));
  },
  boots(p, c) { for (const [x, y, s] of [[14, -4, 0.86], [-12, 4, 1]]) p.at(x, y, s, 0, () => { p.fill('M-14-36H12V6Q34 8 36 28H-16Z', c, { sh: 7 }); p.fill(boxD(-17, -42, 32, 13, 5), '#ffffff', { sh: 4 }); }); p.at(-6, 38, 0.6, 0, () => S.cotton(p, '#ffffff')); },
  vest(p, c) { p.fill('M-18-40L-42-26L-34-4L-26-8V40H26V-8L34-4L42-26L18-40L0-22Z', c, { sh: 8 }); p.fill('M-18-40L-6-40V40H6V-40L18-40L0-22Z', '#ffffff', { line: 0, flat: true }); p.stroke('M-8-32V38M8-32V38', INK, 3); p.stroke('M-24 28H-10M10 28H24', '#ffffff', 5); p.star(-17, 8, 7, '#ffe25a', { line: 0, sh: 1 }); p.star(17, 8, 7, '#ffe25a', { line: 0, sh: 1 }); },
  robe(p, c, t = GOLD) { p.fill('M-14-42L-44-6L-30 6L-22-4L-32 42H32L22-4L30 6L44-6L14-42L0-32Z', c, { sh: 9 }); p.stroke('M-14-41L0-16L14-41M0-16V40M-30 36H30', INK, 9); p.stroke('M-14-41L0-16L14-41M0-16V40M-30 36H30', t, 4.4); p.star(0, 6, 9, '#fff0a0', { line: 3, sh: 1 }); },
  gi(p, c) { p.fill('M-16-40L-42-26L-34 0L-24-6V38H24V-6L34 0L42-26L16-40L0-26Z', c, { sh: 9 }); p.stroke('M-16-38L6-2M16-38L-2-10', tone(c, 0.6), 5); p.rod('M-24 14H24', '#a83240', 9); p.rod('M-2 16L-10 34M4 16L10 32', '#a83240', 6); },
  mail(p, c) { p.fill('M-14-34L-30-36Q-46-30-44-8L-28-4L-26 26L0 42L26 26L28-4L44-8Q46-30 30-36L14-34Q0-22-14-34Z', c, { sh: 9 }); p.stroke('M0-20V36M-26 8Q0 22 26 8', tone(c, 0.6), 3.4); p.star(0, -2, 13, '#ffe25a', { sh: 3 }); p.ball(-33, -22, 5, 5, GOLD, { line: 3, sh: 2 }); p.ball(33, -22, 5, 5, GOLD, { line: 3, sh: 2 }); },
  cape(p, c) { p.fill('M-16-38H16Q38 0 40 38Q26 32 20 42Q8 34 0 42Q-8 34-20 42Q-26 32-40 38Q-38 0-16-38Z', c, { sh: 9 }); p.stroke('M-10-26Q-18 4-20 32M10-26Q18 4 20 32M0-24V32', tone(c, 0.62), 3.4); p.fill(boxD(-20, -44, 40, 13, 6), '#fff6e4', { sh: 4 }); p.star(0, -28, 9, '#ffe25a', { sh: 2 }); },
};
const G = '#5cc24e';
export const ITEM_ART = {
  herb: ['herb', G], jou_herb: ['herb', '#38b46a', 2], toku_herb: ['herb', '#2aa7a0', 3], antidote: ['potion', '#8ad84a'], magic_water: ['potion', '#4f8bff'], holy_water: ['holy', '#7ad8ff'],
  revive_flower: ['flower', '#ff8ac0'], moon_drop: ['drop', '#5a78e8'], elf_drink: ['potion', '#e86ae0'], panacea: ['potion', '#ffb52e'], hoshi_konpeito: ['candy', '#ffe25a'], sd_phoenix: ['feather', '#ff5a3a'],
  sd_heal_bell: ['bell', '#ffcf3a'], sugoroku_ticket: ['ticket', '#ffd98a'],
  fire_stone: ['stone', '#f0603a', 'fire'], flame_stone: ['stone', '#c8402a', 'fire'], water_stone: ['stone', '#3a9be8', 'water'], thunder_stone: ['stone', '#6a8a4a', 'thunder'], moon_stone: ['stone', '#6a5aa8', 'moon'],
  iron_shard: ['shard', '#8d97ac'], silver_shard: ['shard', '#dbe6f6'], magic_powder: ['powder', '#a87ae8'], beast_fang: ['fang', '#fff3da'], pretty_shell: ['shell', '#ffb0c4'], dragon_scale: ['scale', '#3fb878'],
  cloud_cotton: ['cotton', '#ffffff'], wind_feather: ['feather', '#b8f0e0', '#ffffff'], star_sand: ['jar', '#ffd23a'], star_iron: ['ore', '#8fb4f0'], p6_time_sand: ['hourglass', ''],
  sg_dice_dagger: ['dagger', SILVER], desert_wind_claw: ['claw', '#ffe0a0'], sg_dune_axe: ['axe', '#e0b45a'], wind_cutter: ['boomerang', '#7ad8c0'], sky_dice_staff: ['staff', '#8ad0ff'], sg_rainbow_fan: ['fan', GOLD],
  golden_whip: ['whip', '#ffcf3a'], midas_axe: ['axe', '#ffcf3a'], sg_jackpot_bat: ['bat', '#ffcf3a'], heaven_dice_sword: ['blade', '#d8f0ff'], goal_flag_spear: ['spear', '#ffe07a'], lucky_star_staff: ['staff', '#ffe25a'],
  sg_dragon_dice_claw: ['claw', '#9af0b0'], sg_comet_boomerang: ['boomerang', '#8a7aff'],
  sg_sandglass_shield: ['shield', '#d8a45a'], sg_cloud_shield: ['shield', '#6ab8f0', 'cloud'], rainbow_dice_shield: ['shield', '#c07af0', 'die'],
  sg_koma_hat: ['koma', '#ff6a5a'], sand_turban: ['turban', '#f4e4b8'], sg_thunder_band: ['band', '#4a5ad8'], gambler_hat: ['hat', '#3a3350'], sugoroku_crown: ['crown', '#ffcf3a'],
  lucky_dice: ['dieacc', '#fbf8ee'], gold_dice: ['dieacc', '#ffd84a'], oasis_ring: ['ring', GOLD, '#3fd0e0'], seven_ring: ['ring', GOLD, '7'], sg_scarab_charm: ['beetle', '#f0b428'], sg_lucky_cat: ['cat', ''], cloud_boots: ['boots', '#8ac8f8'],
  sg_start_vest: ['vest', '#3f7ae0'], sky_robe: ['robe', '#6ab4f4'], golden_gi: ['gi', '#ffcf3a'], sg_golden_robe: ['robe', '#ffcf3a', '#ffffff'], star_road_mail: ['mail', '#7f9cf0'], sg_legend_cape: ['cape', '#7a3ad0'], fortune_cape: ['cape', '#c8303c'],
};
// ない 物は しゅるいで
const BY_TYPE = { weapon: ['blade', SILVER], armor: ['mail', '#9fb0d0'], shield: ['shield', '#6a8ad8'], head: ['hat', '#6a5ab0'], acc: ['ring', GOLD, '#ff6a8a'], mat: ['shard', '#b8a0e0'], use: ['potion', '#6ad0a0'] };
// 物で ない もの
const EXTRA = {
  $gold: (p) => p.x.drawImage(squareArt('gold', 160), -52, -52, 104, 104),
  $coin: (p) => { coin(p, 12, -12, 25); coin(p, -10, 12, 30); p.glint(30, -34, 10); },
  $die: (p) => die(p), $double: (p) => { p.at(-17, -8, 0.68, -0.1, () => die(p)); p.at(18, 12, 0.68, 0.12, () => die(p)); }, $pick: (p) => { die(p, '#bfe4ff'); p.glint(34, -30, 10); }, $golddie: (p) => { die(p, '#ffd84a'); p.glint(34, -30, 10); },
  $roll: (p) => { p.at(-6, 4, 0.9, 0, () => die(p)); p.at(26, -24, 0.6, 0, () => p.fill('M-9-30H9V-9H30V9H9V30H-9V9H-30V-9H-9Z', '#6cf09a', { sh: 5, line: 8 })); },
  $empty: (p) => { p.ball(0, 26, 34, 9, 'rgba(0,0,0,0.3)', { line: 0, flat: true }); p.fill('M-26 20Q-40 18-34 4Q-30-6-20-4Q-16-22 2-18Q16-22 20-8Q36-8 34 8Q32 22 20 20Z', '#b8b4c8', { sh: 6 }); p.stroke('M-8-2L-2 4M-2-2L-8 4M8-2L14 4M14-2L8 4M-4 12Q4 7 10 12', INK, 3); },
};
export const ITEM_ART_IDS = [...Object.keys(ITEM_ART), ...Object.keys(EXTRA)];

const cache = new Map();
// 物の 絵（キャンバス）。id … 物の id か '$gold' など
export function itemArt(id, px = 128) {
  const k = `${id}|${px}`;
  let c = cache.get(k);
  if (!c) {
    const [shape, ...a] = ITEM_ART[id] || BY_TYPE[ITEMS[id]?.type] || BY_TYPE.use;
    c = makeSprite(px, (p) => { p.x.scale(0.94, 0.94); if (EXTRA[id]) EXTRA[id](p); else S[shape](p, ...a); });
    if (cache.size > 90) cache.clear();
    cache.set(k, c);
  }
  return c;
}
const urls = new Map();
export function itemArtURL(id, px = 128) {
  const k = `${id}|${px}`;
  if (!urls.has(k)) urls.set(k, typeof document === 'undefined' ? '' : itemArt(id, px).toDataURL());
  return urls.get(k);
}
