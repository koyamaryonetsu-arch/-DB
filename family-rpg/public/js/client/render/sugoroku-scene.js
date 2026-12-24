// 第141回 B組: すごろくの 盤の 地面と 景色（草原・砂ばく・空・黄金・伝説・地下の 道）
//   うごかない 物（地面・道・木や 家・ほらあな）は 盤ごとに 1回だけ 1まいの 絵に して、毎コマは それを おくだけ（buildScene）
//   うごく 物（ちょうちょ・雲・星の またたき・風車の はね）だけ 毎コマ（drawMovers）
import { makeSprite, starD, boxD, tone, INK, GOLD, SILVER, WOOD, RED } from './sugoroku-pen.js';
import { roundRect, hash } from './sugoroku-deco.js';
import { chest, coin } from './sugoroku-icons.js';

const TAU = Math.PI * 2;
const FONT = "'KizunaDot', 'DotGothic16', monospace";
const LEAF = '#4fb04a', LEAF2 = '#7ac84e';
const cloudD = 'M-34 18Q-50 16-46 2Q-44-10-30-9Q-26-30-4-28Q14-32 22-14Q44-16 46 4Q46 18 32 18Z';
const gemD = 'M-22-12L-11-26H11L22-12L0 26Z';
const palm = (p, x, y, s) => p.at(x, y, s, 0, () => {
  p.rod('M0 44Q10 10 0-16', '#a5703a', 8);
  for (const [r, f] of [[-0.5, 1], [0.15, 1], [0.9, 1], [0.5, -1], [-0.2, -1], [-0.95, -1]]) p.at(0, -17, 1, r * f, () => { p.x.scale(f, 1); p.fill('M0 0Q22-22 44-2Q24-8 0 6Z', '#3fae58', { sh: 4, line: 4 }); });
  p.ball(-4, -11, 5, 5, '#8a5a2a', { line: 3, sh: 2 }); p.ball(5, -10, 5, 5, '#8a5a2a', { line: 3, sh: 2 });
});
const spruce = (p) => { p.fill(boxD(-6, 24, 12, 18, 2), WOOD, { sh: 3 }); p.fill('M0-46L22-14H12L30 12H16L36 32H-36L-16 12H-30L-12-14H-22Z', '#2f9a58', { sh: 8 }); };
const roundTree = (p) => { p.fill('M-7 14H7L10 42H-10Z', WOOD, { sh: 4 }); p.fill('M-22 18Q-44 14-38-8Q-40-26-20-28Q-10-46 10-40Q32-40 32-20Q46-8 36 8Q30 22 14 18Q0 26-22 18Z', LEAF, { sh: 9, hi: 5 }); p.stroke('M-22-8Q-16-16-8-12M8-22Q16-28 22-20M2 2Q10-4 16 2', tone(LEAF, 0.66), 3); for (const [x, y] of [[-16, 4], [18, -6], [2, -26]]) p.ball(x, y, 4.4, 4.4, '#ff5a5a', { line: 2.6, sh: 1.6 }); };
const flower = (p, x, y, s, c) => p.at(x, y, s, 0, () => { p.rod('M0 40V6', '#3b9a3a', 5); p.fill('M0 30Q18 26 20 12Q4 12 0 30Z', LEAF2, { sh: 3, line: 4 }); for (let i = 0; i < 5; i++) p.at(0, -6, 1, (i * TAU) / 5, () => p.ball(0, -14, 9, 11, c, { sh: 3, line: 4 })); p.ball(0, -6, 7.5, 7.5, '#ffd23a', { sh: 2, line: 3 }); });
const rock = (p, c = '#a8a4b4') => { p.fill('M-36 30L-32 4L-10-16L16-12L34 8L38 30Q0 40-36 30Z', c, { sh: 9, hi: 5 }); p.stroke('M-10-16L-2 8L16-12M-2 8L-12 30', tone(c, 0.7), 3); };
const crystal = (p, x, y, s, r, c) => p.at(x, y, s, r, () => { p.fill('M-13 34V-18L0-44L13-18V34L0 42Z', c, { sh: 6, hi: 4 }); p.stroke('M0-40V38M-12-17L0-10L12-17', tone(c, 1.55), 2.6); });

// ───── 小さい かざり（1マス）─────
const ART = {
  tree: roundTree, spruce,
  bush(p) { p.fill('M-38 32Q-48 8-26 4Q-20-16 2-12Q24-18 28 4Q48 8 38 32Q0 40-38 32Z', LEAF, { sh: 8, hi: 5 }); for (const [x, y] of [[-18, 14], [4, 2], [22, 16], [0, 22]]) p.ball(x, y, 5, 5, '#ff5a5a', { line: 3, sh: 2 }); },
  flowers(p) { flower(p, -20, 4, 0.8, '#ff86b0'); flower(p, 20, 6, 0.74, '#ffffff'); flower(p, 1, 14, 0.8, '#ffd84a'); },
  flowers2(p) { flower(p, -16, 8, 0.86, '#a98aff'); flower(p, 16, 12, 0.76, '#ff8a6a'); },
  mushroom(p) { p.at(18, 14, 0.62, 0.1, () => { p.fill('M-10 0H10L13 36Q0 42-13 36Z', '#fff2dc', { sh: 5 }); p.fill('M-34 4Q-30-34 0-34Q30-34 34 4Q0 14-34 4Z', '#ffb03a', { sh: 7 }); }); p.at(-8, 4, 0.94, -0.06, () => { p.fill('M-11 0H11L14 36Q0 42-14 36Z', '#fff2dc', { sh: 5 }); p.fill('M-34 4Q-30-34 0-34Q30-34 34 4Q0 14-34 4Z', '#f0484e', { sh: 7 }); for (const [x, y, r] of [[-15, -8, 6], [6, -20, 5.4], [17, -5, 5]]) p.dot(x, y, r, '#fff6e6'); }); },
  fence(p) { p.rod('M-44 2H44M-44 20H44', '#c98a4a', 6); for (const x of [-30, 0, 30]) p.fill(`M${x - 7} 34V-14L${x}-24L${x + 7}-14V34Z`, '#d99a58', { sh: 4 }); },
  rock: (p) => rock(p),
  cactus(p) { p.rod('M-26 8V-8M26-2V-18', '#3fae66', 13); p.rod('M-26 6Q-26 14-8 12M26-2Q26 8 8 8', '#3fae66', 13); p.fill('M-13 38V-26Q-13-42 0-42Q13-42 13-26V38Z', '#3fae66', { sh: 7 }); p.stroke('M-4-30V34M5-30V34', tone('#3fae66', 0.68), 2.6); for (let i = 0; i < 5; i++) p.at(0, -42, 0.36, (i * TAU) / 5, () => p.ball(0, -14, 9, 12, '#ff86b0', { line: 7, sh: 3 })); },
  barrel(p) { p.ball(0, 10, 32, 28, '#58b06a', { sh: 9, hi: 5 }); p.stroke('M0-16V36M-14-13Q-24 10-14 34M14-13Q24 10 14 34', tone('#58b06a', 0.66), 3); for (let i = 0; i < 6; i++) p.at(0, -18, 0.42, (i * TAU) / 6, () => p.ball(0, -14, 8, 12, '#ffcf3a', { line: 6, sh: 3 })); },
  palm: (p) => palm(p, -2, 0, 1), sandrock: (p) => rock(p, '#c49a66'),
  pot(p) { p.fill('M-14-22H14Q36-6 30 18Q24 38 0 38Q-24 38-30 18Q-36-6-14-22Z', '#d07a3e', { sh: 9 }); p.fill(boxD(-19, -32, 38, 12, 5), '#e08e50', { sh: 4 }); p.stroke('M-29 0L-18 10L-8 0L2 10L12 0L22 10L29 2', '#fff0d0', 4); },
  cloud(p) { p.fill(cloudD, '#ffffff', { sh: 8, hi: 4, ink: '#6f9cc8', line: 3 }); },
  balloon(p) { p.stroke('M0 12Q8 28 0 44', '#5a6a94', 3); p.fill('M0 14Q-28-4-24-22Q-20-44 0-44Q20-44 24-22Q28-4 0 14Z', '#ff6a7e', { sh: 8, hi: 5 }); p.fill('M-6 18L0 10L6 18Z', '#ff6a7e', { line: 3, sh: 1 }); },
  balloon2(p) { p.stroke('M0 12Q-8 28 0 44', '#5a6a94', 3); p.fill('M0 14Q-28-4-24-22Q-20-44 0-44Q20-44 24-22Q28-4 0 14Z', '#ffd23a', { sh: 8, hi: 5 }); p.fill('M-6 18L0 10L6 18Z', '#ffd23a', { line: 3, sh: 1 }); },
  skystar(p) { p.star(0, 0, 28, '#ffe66a', { sh: 6, hi: 4, line: 4 }); p.glint(26, -24, 9); },
  coins(p) { for (const [x, y] of [[-20, 28], [18, 30], [-2, 20]]) for (let i = 0; i < 3; i++) { p.ball(x, y + 3 - i * 8, 18, 8, '#c07a14', { flat: true, line: 4 }); p.ball(x, y - i * 8, 18, 8, '#ffcf3a', { line: 0, sh: 3, hi: 2 }); } p.glint(24, -20, 9); },
  gems(p) { p.at(-16, 12, 0.94, -0.15, () => { p.fill(gemD, '#ff5a8a', { sh: 6 }); p.stroke('M-22-12H22M-8-12L0 24L8-12', 'rgba(255,255,255,0.6)', 2.6); }); p.at(18, 14, 0.8, 0.2, () => { p.fill(gemD, '#4fc8ff', { sh: 6 }); p.stroke('M-22-12H22M-8-12L0 24L8-12', 'rgba(255,255,255,0.6)', 2.6); }); p.glint(0, -24, 10); },
  bars(p) { for (const [x, y] of [[-20, 26], [20, 26], [0, 4]]) p.at(x, y, 1, 0, () => { p.fill('M-22 11L-15-9H15L22 11Z', '#ffc93a', { sh: 5, line: 4 }); p.stroke('M-12-4H12', '#fff3b0', 3); }); p.glint(26, -16, 9); },
  vase(p) { p.fill('M-11-24H11Q6-14 24 0Q30 22 12 38H-12Q-30 22-24 0Q-6-14-11-24Z', '#ffc93a', { sh: 8 }); p.fill(boxD(-15, -34, 30, 11, 5), '#ffc93a', { sh: 3 }); p.stroke('M-24 8Q0 18 24 8', RED, 6); p.fill('M0 4L7 13L0 22L-7 13Z', '#4fc8ff', { line: 3, sh: 2 }); },
  candle(p) { p.rod('M-24-6Q-24 14 0 14Q24 14 24-6M0-14V38', '#ffc93a', 6); p.fill('M-20 42Q0 28 20 42Z', '#ffc93a', { sh: 3 }); for (const [x, y] of [[-24, -10], [0, -18], [24, -10]]) { p.fill(boxD(x - 5, y - 14, 10, 16, 2), '#fff6e4', { sh: 2, line: 3.6 }); p.fill(`M${x} ${y - 30}Q${x + 7} ${y - 19} ${x} ${y - 16}Q${x - 7} ${y - 19} ${x} ${y - 30}Z`, '#ffb03a', { line: 2.4, sh: 1 }); } },
  crystals(p) { crystal(p, -20, 10, 0.66, -0.3, '#a58aff'); crystal(p, 20, 12, 0.6, 0.3, '#6ae0ff'); crystal(p, 0, 0, 0.98, 0, '#7ab4ff'); p.glint(-24, -26, 9); },
  lamp(p) { p.rod('M0 40V-10', '#6a74b8', 7); p.fill('M-16 44Q0 30 16 44Z', '#6a74b8', { sh: 3 }); p.glow(0, -20, 40, '#fff3b0', 0.8); p.fill('M10-42A22 22 0 1 0 16-4A17 17 0 0 1 10-42Z', '#ffe98a', { sh: 4 }); },
  starstone(p) { p.fill('M-30 40L-22 12H22L30 40Z', '#5a62a8', { sh: 6 }); p.star(0, -12, 27, '#ffe25a', { sh: 5, hi: 4 }); p.glint(28, -32, 9); },
  miniplanet(p) { p.ball(0, 0, 22, 22, '#ff9a5a', { sh: 8 }); p.stroke('M-18-6Q0-2 20-10M-20 6Q0 12 20 4', tone('#ff9a5a', 0.7), 4); p.at(0, 0, 1, -0.32, () => { p.stroke('M-23-4Q-44 6-30 10Q0 14 30 4Q44-4 23-8', INK, 9); p.stroke('M-23-4Q-44 6-30 10Q0 14 30 4Q44-4 23-8', '#ffe0a0', 4.4); }); },
  // ───── 大きい 物（2マス〜）─────
  windmill(p) { p.fill('M-17 44L-11-16H11L17 44Z', '#fff4e0', { sh: 7, line: 3.4 }); p.fill('M-15-14L0-32L15-14Z', '#e2554e', { sh: 5, line: 3.4 }); p.fill('M-6 44V31Q0 24 6 31V44Z', '#8a5a2a', { line: 2.4, sh: 2 }); p.fill(boxD(-4, 4, 8, 9, 2), '#7ac8ff', { line: 2.4, sh: 2 }); },
  sails(p) { for (let i = 0; i < 4; i++) p.at(0, 0, 1, (i * TAU) / 4 + 0.4, () => { p.stroke('M0 0V-44', INK, 6); p.stroke('M0 0V-44', WOOD, 3); p.fill('M2-42H14V-12H2Z', '#ffffff', { line: 2.4, sh: 3, hi: 1 }); p.stroke('M8-42V-12M2-32H14M2-22H14', '#c9a878', 1.6); }); p.ball(0, 0, 5, 5, GOLD, { line: 2.4, sh: 2 }); },
  pond(p) { p.ball(0, 8, 46, 28, '#cfae74', { sh: 4, line: 3 }); p.ball(0, 7, 40, 22, '#4fb8f0', { line: 0, sh: 6 }); p.stroke('M-24 2Q-14-4-6 2M4 12Q14 6 22 12M-12 18Q-6 14 0 18', '#d8f4ff', 2.6); p.at(16, -1, 0.3, 0, () => { p.ball(0, 0, 26, 12, LEAF, { line: 6 }); flower(p, 0, -10, 0.7, '#ff9ac0'); }); p.at(-30, -12, 0.42, 0, () => { p.rod('M-10 40L-14-20M8 40L12-30', '#4f9a3a', 6); p.ball(-14, -24, 6, 14, '#8a5a2a', { line: 6 }); p.ball(12, -34, 6, 14, '#8a5a2a', { line: 6 }); }); },
  house(p) { p.at(0, 6, 1, 0, () => { p.fill(boxD(-28, -6, 56, 42, 3), '#fff0d8', { sh: 6, line: 3.4 }); p.fill(boxD(12, -38, 10, 20, 2), '#b8706a', { sh: 3, line: 3 }); p.fill('M-38-4L0-38L38-4L30 2H-30Z', '#e2664e', { sh: 7, line: 3.4 }); p.fill('M-8 36V14Q0 6 8 14V36Z', '#8a5a2a', { line: 2.6, sh: 3 }); for (const x of [-20, 14]) p.fill(boxD(x - 3, 6, 11, 11, 2), '#8ad0ff', { line: 2.6, sh: 2 }); }); },
  pyramid(p) { p.fill('M-46 38L-4-38L46 38Z', '#ecc06a', { sh: 0.01, hi: 0.01, line: 3.2 }); p.fill('M-4-38L46 38H8Z', '#c8924a', { line: 0, flat: true }); p.stroke('M-14-20L2-20L12-20M-24-2L4-2L22-2M-34 17L6 17L32 17', 'rgba(110,64,26,0.55)', 2.2); p.stroke('M-4-38L8 38', 'rgba(255,240,190,0.6)', 2); p.fill('M-16 38V26L-9 20L-2 26V38Z', '#5a3418', { line: 2.4, flat: true }); p.fill('M-4-38L-11-25L5-25L4-25Z', '#ffe08a', { line: 0, flat: true }); },
  oasis(p) { p.ball(4, 28, 42, 15, '#8fc65a', { sh: 4, line: 3 }); p.ball(6, 28, 30, 9, '#4fc0f0', { line: 0, sh: 3 }); p.stroke('M-6 26Q4 22 12 26', '#e0f8ff', 2.4); palm(p, -22, -8, 0.8); palm(p, 26, -2, 0.56); },
  ruins(p) { for (const [x, h] of [[-30, 58], [0, 40], [30, 66]]) { p.fill(boxD(x - 8, 34 - h, 16, h, 2), '#ead2a0', { sh: 5, line: 3.2 }); p.stroke(`M${x - 2} ${38 - h}V30M${x + 3} ${38 - h}V30`, 'rgba(130,90,40,0.5)', 2); p.fill(boxD(x - 12, 32, 24, 8, 2), '#ead2a0', { sh: 3, line: 3.2 }); } p.fill(boxD(-42, -34, 24, 9, 2), '#ead2a0', { sh: 3, line: 3.2 }); p.fill(boxD(18, -42, 24, 9, 2), '#ead2a0', { sh: 3, line: 3.2 }); },
  isle(p) { p.fill('M-42 4Q-20 46 2 44Q28 40 42 4Z', '#a5764a', { sh: 8, line: 3 }); p.stroke('M-20 14L-10 28M6 12L4 34M24 12L16 26', tone('#a5764a', 0.7), 3); p.ball(0, 3, 44, 11, '#7ac84e', { sh: 4, line: 3 }); p.at(-20, -16, 0.5, 0, () => roundTree(p)); p.at(16, -18, 0.62, 0, () => { p.fill('M-26 34V-16H26V34Z', '#fff4e0', { sh: 6 }); p.fill('M-32-14L-18-40L-4-14ZM4-14L18-40L32-14Z', '#5a8af0', { sh: 5 }); p.fill('M-8 34V14Q0 6 8 14V34Z', '#8a5a2a', { line: 4 }); }); },
  airship(p) { p.stroke('M-14 6L-8 26M14 6L8 26', INK, 2.6); p.fill('M0 14Q-34-2-30-22Q-24-46 0-46Q24-46 30-22Q34-2 0 14Z', '#ff6a5a', { sh: 9, hi: 5, line: 3 }); p.fill('M-10 11Q-20-30 0-46Q20-30 10 11L0 14Z', '#fff2d8', { line: 0, sh: 5, hi: 2 }); p.stroke('M-29-16Q0-6 29-16', GOLD, 4); p.fill(boxD(-11, 26, 22, 16, 4), '#b87434', { sh: 4, line: 3 }); p.stroke('M-9 32H9M-9 37H9', tone('#b87434', 0.66), 2); },
  sun(p) { p.glow(0, 0, 50, '#fff6c0', 0.9); p.fill(starD(0, 0, 40, 14, 0.76), '#ffb93a', { sh: 4, line: 3 }); p.ball(0, 0, 27, 27, '#ffe25a', { line: 0, sh: 6, hi: 4 }); p.dot(-9, -3, 3, INK, 4.4); p.dot(9, -3, 3, INK, 4.4); p.stroke('M-8 7Q0 15 8 7', INK, 3); p.dot(-15, 5, 4, 'rgba(255,120,90,0.5)'); p.dot(15, 5, 4, 'rgba(255,120,90,0.5)'); },
  hoard(p) { p.lw = 2.4; p.fill('M-46 40Q-34 4-14 0Q0-22 14-4Q36 4 46 40Z', '#ffc93a', { sh: 9, hi: 5, line: 3 }); for (const [x, y, r] of [[-26, 24, 8], [-6, 10, 8], [16, 16, 8], [30, 30, 7], [2, 30, 8], [-36, 34, 6]]) coin(p, x, y, r); p.at(12, -16, 0.5, 0.1, () => chest(p, 1)); p.at(-22, -2, 0.42, -0.3, () => p.fill(gemD, '#ff5a8a', { sh: 6, line: 6 })); p.at(-34, 14, 0.3, 0.3, () => p.fill(gemD, '#4fc8ff', { sh: 6, line: 7 })); p.glint(-10, -26, 8); p.glint(34, -20, 7); },
  palace(p) { p.fill(boxD(-32, -2, 64, 42, 2), '#fff0c8', { sh: 6, line: 3 }); p.fill('M-22-2Q-26-30 0-44Q26-30 22-2Z', '#ffc93a', { sh: 8, line: 3 }); for (const x of [-38, 38]) { p.fill(boxD(x - 6, -14, 12, 54, 2), '#fff0c8', { sh: 4, line: 3 }); p.fill(`M${x - 8}-14Q${x - 8}-26 ${x}-34Q${x + 8}-26 ${x + 8}-14Z`, '#ffc93a', { sh: 4, line: 3 }); } p.fill('M-10 40V20Q0 6 10 20V40Z', '#6a2a86', { line: 2.6, sh: 3 }); p.star(0, -45, 5, '#fff6c0', { line: 2, sh: 0.5 }); for (const x of [-22, 16]) p.fill(boxD(x, 10, 7, 13, 3), '#8a4aa8', { line: 2.4, sh: 2 }); },
  planet(p) { p.ball(0, 0, 28, 28, '#8a7af0', { sh: 10, hi: 6, line: 3 }); p.stroke('M-24-8Q0-2 26-12M-27 6Q0 13 27 2', '#b8a8ff', 4); p.dot(-8, -14, 4, '#6a58d0'); p.dot(10, 14, 5, '#6a58d0'); p.at(0, 0, 1, -0.3, () => { p.stroke('M-28-5Q-52 7-34 11Q0 16 36 5Q50-3 28-9', INK, 9); p.stroke('M-28-5Q-52 7-34 11Q0 16 36 5Q50-3 28-9', '#ffe08a', 5); }); },
  observatory(p) { p.fill('M-22 42L-16-2H16L22 42Z', '#8a94d8', { sh: 7, line: 3 }); p.fill('M-22 0Q-22-28 0-28Q22-28 22 0Z', '#c8d0ff', { sh: 7, line: 3 }); p.at(8, -20, 1, 0.7, () => { p.fill(boxD(-5, -28, 10, 30, 3), GOLD, { sh: 3, line: 3 }); p.ball(0, -28, 7, 3, '#8ae8ff', { line: 2.4, sh: 1 }); }); p.fill('M-6 42V26Q0 18 6 26V42Z', '#3a3a7a', { line: 2.4, flat: true }); p.fill(boxD(-4, 6, 8, 9, 3), '#ffe98a', { line: 2.4, sh: 1 }); },
  bigmoon(p) { p.glow(0, 0, 50, '#fff6c0', 0.7); p.fill('M14-40A40 40 0 1 0 34 26A32 32 0 0 1 14-40Z', '#ffe98a', { sh: 7, hi: 4, line: 3 }); p.stroke('M-20-4Q-15-9-10-4', INK, 3); p.stroke('M-18 12Q-10 17-4 11', INK, 3); p.star(26, -14, 9, '#fff6c0', { line: 2.4, sh: 1 }); },
  bigcrystal(p) { crystal(p, -26, 12, 0.66, -0.34, '#a58aff'); crystal(p, 28, 14, 0.62, 0.36, '#6ae0ff'); crystal(p, -12, 4, 0.82, -0.12, '#c8a0ff'); crystal(p, 10, -2, 1, 0.08, '#7ab4ff'); p.fill('M-42 44Q-30 30-14 36Q0 28 16 36Q34 30 42 44Z', '#4a4a86', { sh: 4, line: 3 }); p.glint(-28, -24, 8); p.glint(26, -32, 9); },
};
const THEME = {
  grass: { small: ['tree', 'flowers', 'bush', 'flowers2', 'mushroom', 'spruce', 'fence', 'flowers', 'rock'], big: ['windmill', 'pond', 'house'], road: ['#e6cf9a', '#b8925a', '#f7e8c0'], ink: 'rgba(70,46,20,0.55)' },
  desert: { small: ['cactus', 'sandrock', 'palm', 'barrel', 'pot', 'cactus', 'sandrock'], big: ['pyramid', 'oasis', 'ruins'], road: ['#fbe9bc', '#c8985a', '#fff8dc'], ink: 'rgba(120,70,26,0.5)' },
  sky: { small: ['cloud', 'balloon', 'cloud', 'skystar', 'cloud', 'balloon2'], big: ['isle', 'airship', 'sun'], road: ['#ffffff', '#a8cdf0', '#ffffff'], ink: 'rgba(60,110,170,0.45)' },
  gold: { small: ['coins', 'gems', 'bars', 'vase', 'candle', 'coins'], big: ['hoard', 'palace'], road: ['#c42f4e', '#ffc93a', '#e0506a'], ink: 'rgba(20,4,30,0.6)' },
  legend: { small: ['crystals', 'starstone', 'lamp', 'crystals', 'miniplanet'], big: ['planet', 'observatory', 'bigmoon', 'bigcrystal'], road: ['#4a54b8', '#a8c8ff', '#7a8cf0'], ink: 'rgba(5,3,24,0.65)' },
};
export const SCENE_KINDS = Object.keys(ART);
const sprites = new Map();
export function sceneSprite(kind, px) {
  const q = Math.ceil(px / 16) * 16, k = `${kind}|${q}`;
  let c = sprites.get(k);
  if (!c) { if (sprites.size > 80) sprites.clear(); c = makeSprite(q, ART[kind]); sprites.set(k, c); }
  return c;
}

// ───── 地面 ─────
function ground(x, theme, W, H, u) {
  const R = (i, k) => hash(i, k, 11);
  const grad = (cols) => { const g = x.createLinearGradient(0, 0, 0, H); cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const blob = (cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 14; i++) { const a = (i / 14) * TAU, q = r * (0.82 + 0.18 * Math.sin(a * 3 + cx)); x.lineTo(cx + Math.cos(a) * q * 1.4, cy + Math.sin(a) * q * 0.8); } x.fill(); };
  const n = Math.ceil((W * H) / (u * u));
  if (theme === 'grass') {
    grad(['#9ede6c', '#74c556', '#4fa648']);
    for (let i = 0; i < n / 7; i++) blob(R(i, 1) * W, R(i, 2) * H, u * (0.6 + R(i, 3)), i % 2 ? 'rgba(190,240,130,0.28)' : 'rgba(40,120,50,0.16)');
    x.lineCap = 'round';
    for (let i = 0; i < n * 1.3; i++) {
      const px = R(i, 4) * W, py = R(i, 5) * H, s = u * (0.07 + R(i, 6) * 0.06);
      x.strokeStyle = i % 3 ? 'rgba(42,112,44,0.6)' : 'rgba(214,250,160,0.7)'; x.lineWidth = u * 0.028;
      x.beginPath(); x.moveTo(px - s, py - s); x.lineTo(px - s * 0.3, py); x.moveTo(px, py - s * 1.4); x.lineTo(px, py); x.moveTo(px + s, py - s); x.lineTo(px + s * 0.3, py); x.stroke();
      if (i % 5 === 0) { x.fillStyle = ['#fff', '#ffe25a', '#ffb0cc'][i % 3]; x.beginPath(); x.arc(px + s * 2, py - s, u * 0.035, 0, TAU); x.fill(); }
    }
  } else if (theme === 'desert') {
    grad(['#fbe3a6', '#eec27a', '#d89a54']);
    for (let y = -1, i = 0; y * u < H; y += 1.15, i++) {
      const yy = y * u, a = u * 0.34, f = 2.6 * u, wave = (px) => yy + Math.sin(px / f + i * 1.9) * a;
      x.beginPath(); x.moveTo(0, wave(0)); for (let px = 0; px <= W + 8; px += 8) x.lineTo(px, wave(px)); x.lineTo(W, wave(W) + u * 0.8); for (let px = W; px >= -8; px -= 8) x.lineTo(px, wave(px) + u * (0.35 + 0.3 * Math.sin(px / f + i * 1.9 + 1))); x.closePath();
      const g = x.createLinearGradient(0, yy - a, 0, yy + u * 0.8); g.addColorStop(0, 'rgba(166,98,44,0.30)'); g.addColorStop(1, 'rgba(166,98,44,0)'); x.fillStyle = g; x.fill();
      x.strokeStyle = 'rgba(255,248,214,0.75)'; x.lineWidth = u * 0.035; x.beginPath(); for (let px = 0; px <= W + 8; px += 8) x.lineTo(px, wave(px) - u * 0.02); x.stroke();
    }
    for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? 'rgba(140,84,36,0.35)' : 'rgba(255,250,226,0.6)'; x.beginPath(); x.arc(R(i, 4) * W, R(i, 5) * H, u * 0.02, 0, TAU); x.fill(); }
  } else if (theme === 'sky') {
    grad(['#8fd2ff', '#b8e4ff', '#e8f6ff', '#ffe9d8']);
    ['#ff8a8a', '#ffc27a', '#fff09a', '#9ae8a0', '#8ac8ff', '#c0a0ff'].forEach((c, i) => { x.strokeStyle = c; x.globalAlpha = 0.5; x.lineWidth = u * 0.17; x.beginPath(); x.arc(W * 0.56, H * 1.02, Math.min(W, H) * 0.62 - i * u * 0.16, Math.PI, TAU); x.stroke(); });
    x.globalAlpha = 1;
    for (let i = 0; i < n / 7; i++) {
      const cx = R(i, 1) * W, cy = R(i, 2) * H, s = u * (0.5 + R(i, 3) * 0.7);
      for (const [dy, c] of [[0.12, 'rgba(120,170,220,0.35)'], [0, 'rgba(255,255,255,0.85)']]) { x.fillStyle = c; x.beginPath(); for (const [dx, d2, r] of [[-0.9, 0.1, 0.42], [-0.3, -0.14, 0.58], [0.4, -0.05, 0.5], [0.95, 0.12, 0.36]]) { x.moveTo(cx + (dx + r) * s, cy + (d2 + dy) * s); x.arc(cx + dx * s, cy + (d2 + dy) * s, r * s, 0, TAU); } x.fill(); }
    }
  } else if (theme === 'gold') {
    grad(['#6a2486', '#4a1668', '#2c0c48']);
    // ビロードの もよう（ひし形と 星）
    for (let j = 0, k = 0; j * u * 0.9 < H + u; j++) for (let i = 0; i * u * 1.1 < W + u; i++, k++) {
      const cx = i * u * 1.1 + (j % 2) * u * 0.55, cy = j * u * 0.9;
      x.strokeStyle = 'rgba(255,205,90,0.17)'; x.lineWidth = u * 0.03; x.beginPath(); x.moveTo(cx, cy - u * 0.45); x.lineTo(cx + u * 0.55, cy); x.lineTo(cx, cy + u * 0.45); x.lineTo(cx - u * 0.55, cy); x.closePath(); x.stroke();
      x.fillStyle = 'rgba(255,214,110,0.24)'; x.fill(new Path2D(starD(cx, cy, u * 0.1, 4, 0.36)));
    }
    x.save(); x.globalCompositeOperation = 'lighter';
    for (const [a, b] of [[0.12, 0.3], [0.5, 0.52], [0.86, 0.72]]) { const g = x.createLinearGradient(0, 0, 0, H * 0.8); g.addColorStop(0, 'rgba(255,220,130,0.26)'); g.addColorStop(1, 'rgba(255,220,130,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(W * a - u * 0.3, 0); x.lineTo(W * a + u * 0.3, 0); x.lineTo(W * b + u * 2, H * 0.8); x.lineTo(W * b - u * 2, H * 0.8); x.fill(); }
    x.restore();
  } else {
    grad(['#2a1c78', '#171150', '#0a0730']);
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const cx = R(i, 1) * W, cy = R(i, 2) * H, r = u * (2 + R(i, 3) * 2.4), g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, ['rgba(150,80,230,0.34)', 'rgba(50,140,230,0.30)', 'rgba(230,80,170,0.22)'][i % 3]); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
    x.restore();
    for (let i = 0; i < n * 1.6; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + R(i, 6) * 0.7})`; x.beginPath(); x.arc(R(i, 4) * W, R(i, 5) * H, u * (0.012 + R(i, 7) * 0.02), 0, TAU); x.fill(); }
    // 星座
    for (let i = 0; i < 5; i++) { let px = R(i, 21) * W, py = R(i, 22) * H; x.strokeStyle = 'rgba(180,210,255,0.35)'; x.lineWidth = u * 0.02; for (let k = 0; k < 4; k++) { const qx = px + (R(i * 7 + k, 23) - 0.3) * u * 1.6, qy = py + (R(i * 7 + k, 24) - 0.5) * u * 1.4; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); x.fillStyle = '#eaf2ff'; x.fill(new Path2D(starD(qx, qy, u * 0.08, 4, 0.3))); px = qx; py = qy; } }
  }
}

// ───── 道 ─────
function roads(x, b, sw, u) {
  const T = THEME[b.theme] || THEME.grass, cx = (s) => (s.x + 0.5) * u, cy = (s) => (s.y + 0.5) * u;
  const over = b.sq.filter((s) => !s.under);
  const slab = (list, grow, dy, c) => { x.fillStyle = c; x.beginPath(); for (const s of list) { const r = u * (0.5 + grow), p = boxD(cx(s) - r, cy(s) - r + dy, r * 2, r * 2, u * 0.26); x.fill(p);
      // つぎの マスまで まっすぐ つなぐ（空の 道は もこもこの まま）
      if (b.theme !== 'sky') for (const n of s.next) { const t = b.sq[n]; if (t.under || Math.abs(t.x - s.x) + Math.abs(t.y - s.y) > 1.01) continue; if (t.y === s.y) x.fillRect(Math.min(cx(s), cx(t)), cy(s) - r + dy, u, r * 2); else x.fillRect(cx(s) - r, Math.min(cy(s), cy(t)) + dy, r * 2, u); } } };
  // マスの 下に しく 道（ふち → 面）。となりの マスと つながって 1本に 見える
  slab(over, 0.13, u * 0.09, T.ink);
  slab(over, 0.11, 0, T.road[1]);
  slab(over, 0.045, 0, T.road[0]);
  x.save();
  x.beginPath(); for (const s of over) x.rect(cx(s) - u * 0.53, cy(s) - u * 0.53, u * 1.06, u * 1.06); x.clip();
  // 材質
  for (const s of over) {
    const sx = cx(s) - u * 0.5, sy = cy(s) - u * 0.5;
    for (let i = 0; i < 6; i++) {
      const r1 = hash(s.x * 7 + i, s.y, 31), r2 = hash(s.x, s.y * 7 + i, 32), px = sx + r1 * u, py = sy + (i % 2 ? (r2 < 0.5 ? 0.03 : 0.97) : r2) * u;
      if (b.theme === 'grass') { x.fillStyle = i % 2 ? 'rgba(150,110,60,0.4)' : 'rgba(255,250,225,0.7)'; x.beginPath(); x.ellipse(px, py, u * 0.05, u * 0.035, r1 * 3, 0, TAU); x.fill(); } else if (b.theme === 'sky') { x.fillStyle = 'rgba(168,205,240,0.45)'; x.beginPath(); x.arc(px, py, u * 0.09, 0, Math.PI); x.fill(); } else if (b.theme === 'legend') { x.fillStyle = 'rgba(220,235,255,0.8)'; x.fill(new Path2D(starD(px, py, u * 0.045, 4, 0.3))); }
    }
    if (b.theme === 'desert') { x.strokeStyle = 'rgba(160,104,50,0.5)'; x.lineWidth = u * 0.025; x.strokeRect(sx + u * 0.02, sy + u * 0.02, u * 0.96, u * 0.96); x.beginPath(); x.moveTo(sx + u * 0.5, sy - u * 0.04); x.lineTo(sx + u * 0.5, sy + u * 0.07); x.moveTo(sx + u * 0.5, sy + u * 0.93); x.lineTo(sx + u * 0.5, sy + u * 1.04); x.stroke(); }
    if (b.theme === 'gold') { x.fillStyle = 'rgba(255,214,110,0.75)'; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) x.fill(new Path2D(starD(sx + dx * u, sy + dy * u, u * 0.06, 4, 0.5))); }
  }
  x.restore();
  // つながり（マスと マスの 間の 橋）。とじた 道は 赤白の さく
  for (const s of b.sq) s.next.forEach((n, k) => {
    const t = b.sq[n], shut = s.gate !== undefined && s.next.length > 1 && k !== ((s.gate === 1) === !!sw ? 1 : 0);
    if (Math.abs(s.x - t.x) + Math.abs(s.y - t.y) > 1.01) return;
    x.save();
    x.translate((cx(s) + cx(t)) / 2, (cy(s) + cy(t)) / 2);
    if (s.x === t.x) x.rotate(Math.PI / 2);
    x.lineCap = 'butt';
    if (!shut) {
      x.fillStyle = INK; x.fillRect(-u * 0.13, -u * 0.18, u * 0.26, u * 0.36);
      x.fillStyle = s.under ? '#c79a62' : b.theme === 'legend' ? '#dff0ff' : b.theme === 'gold' ? '#ffe08a' : '#fffaf0'; x.fillRect(-u * 0.13, -u * 0.14, u * 0.26, u * 0.28);
      x.fillStyle = 'rgba(60,30,60,0.25)'; x.fillRect(-u * 0.13, u * 0.07, u * 0.26, u * 0.07);
    } else {
      x.fillStyle = INK; x.fill(boxD(-u * 0.1, -u * 0.36, u * 0.2, u * 0.72, u * 0.05));
      x.fillStyle = '#ffffff'; x.fillRect(-u * 0.062, -u * 0.32, u * 0.124, u * 0.64);
      x.fillStyle = '#f0424c'; for (let i = 0; i < 3; i++) x.fillRect(-u * 0.062, u * (-0.32 + i * 0.256), u * 0.124, u * 0.128);
    }
    x.restore();
  });
}

function cave(x, cells, u) {
  if (!cells.length) return;
  const xs = cells.map((s) => s.x), ys = cells.map((s) => s.y);
  const x0 = (Math.min(...xs) - 0.5) * u, y0 = (Math.min(...ys) - 0.6) * u, w = (Math.max(...xs) + 1.5) * u - x0, h = (Math.max(...ys) + 1.42) * u - y0;
  // 岩の ふち
  x.fillStyle = INK;
  const lumps = [];
  for (let i = 0; i < 30; i++) { const t = i / 30, per = 2 * (w + h), d = t * per, r = u * (0.13 + hash(i, 3, 41) * 0.07); lumps.push(d < w ? [x0 + d, y0, r] : d < w + h ? [x0 + w, y0 + d - w, r] : d < 2 * w + h ? [x0 + w - (d - w - h), y0 + h, r] : [x0, y0 + h - (d - 2 * w - h), r]); }
  x.beginPath(); for (const [a, b2, r] of lumps) { x.moveTo(a + r + u * 0.05, b2); x.arc(a, b2, r + u * 0.05, 0, TAU); } x.fill();
  roundRect(x, x0, y0, w, h, u * 0.3); const g = x.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#5a3c28'); g.addColorStop(1, '#2c1a14'); x.fillStyle = g; x.fill();
  for (const [a, b2, r] of lumps) { x.fillStyle = '#8a6a50'; x.beginPath(); x.arc(a, b2, r, 0, TAU); x.fill(); x.fillStyle = '#a98a6a'; x.beginPath(); x.arc(a - r * 0.25, b2 - r * 0.3, r * 0.5, 0, TAU); x.fill(); }
  // 線路
  const ry = (Math.min(...ys) + 0.5) * u;
  for (let px = x0 + u * 0.4; px < x0 + w - u * 0.3; px += u * 0.25) { x.fillStyle = '#7a4a26'; x.fillRect(px, ry - u * 0.5, u * 0.09, u); }
  x.fillStyle = '#9aa2b8'; x.fillRect(x0 + u * 0.3, ry - u * 0.485, w - u * 0.6, u * 0.05); x.fillRect(x0 + u * 0.3, ry + u * 0.435, w - u * 0.6, u * 0.05);
  // 光る 石
  for (let i = 0; i < 7; i++) { const px = x0 + u * 0.4 + hash(i, 5, 42) * (w - u * 0.8), py = y0 + h - u * 0.26; x.save(); x.translate(px, py); x.scale(u * 0.0036, u * 0.0036); x.fillStyle = ['#6ae0ff', '#ff8ac0', '#ffe25a'][i % 3]; x.strokeStyle = INK; x.lineWidth = 16; const q = new Path2D(gemD); x.stroke(q); x.fill(q); x.restore(); }
  x.font = `${Math.round(u * 0.27)}px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = u * 0.08; x.strokeText('地下の道', x0 + u * 0.3, y0 + u * 0.01); x.fillStyle = '#ffe9b8'; x.fillText('地下の道', x0 + u * 0.3, y0 + u * 0.01);
}

// ───── どこに 何を おくか（マスや 道に かからない あき地に、大きい 物から）─────
export function placeProps(b, ext) {
  const T = THEME[b.theme] || THEME.grass, out = [], taken = [];
  for (const s of b.sq) taken.push([s.x - 0.12, s.y - 0.12, s.x + 1.12, s.y + 1.12]);
  const ug = b.sq.filter((s) => s.under);
  if (ug.length) taken.push([Math.min(...ug.map((s) => s.x)) - 0.7, ug[0].y - 0.8, Math.max(...ug.map((s) => s.x)) + 1.7, ug[0].y + 1.7]);
  const free = (x, y, w, h) => taken.every((t) => x >= t[2] || x + w <= t[0] || y >= t[3] || y + h <= t[1]);
  const scan = (s, kinds, max, step, chance, salt) => {
    const spots = [];
    for (let y = -ext.t; y + s <= b.h + ext.b; y += step) for (let x = -ext.l; x + s <= b.w + ext.r; x += step) spots.push([x, y, hash(Math.round(x * 4) + 90, Math.round(y * 4) + 90, salt)]);
    spots.sort((p, q) => p[2] - q[2]);
    let n = 0;
    for (const [x, y, r] of spots) {
      if (n >= max) break;
      if (r > chance || !free(x, y, s, s)) continue;
      const lately = out.filter((o) => Math.hypot(o.x - x, o.y - y) < 3.2).map((o) => o.kind);
      const kind = kinds.find((_, i) => !lately.includes(kinds[(n + i) % kinds.length]) ) ? kinds[(n + kinds.findIndex((_, i) => !lately.includes(kinds[(n + i) % kinds.length]))) % kinds.length] : kinds[n % kinds.length];
      out.push({ kind, x, y, s }); taken.push([x, y, x + s, y + s]); n++;
    }
  };
  scan(2.6, T.big, 4, 0.5, 1, 51);
  scan(1.7, T.big, 4, 0.5, 0.8, 52);
  scan(0.92, T.small, 26, 0.5, 0.5, 53);
  scan(0.62, T.small, 34, 0.25, 0.16, 54); // だんと だんの 間
  return out.sort((p, q) => p.y + p.s - q.y - q.s);
}

// 盤の 1まいの 絵。c … 1マス（css の 画素）/ ext … まわりの よはく（マス: l・t・r・b）
// vis … かざりを おく はんい（いつも 見える 所。はしで 切れない ように）
export function buildScene(b, c, dpr, ext, sw = 0, vis = ext) {
  const gw = b.w + ext.l + ext.r, gh = b.h + ext.t + ext.b;
  let u = c * dpr;
  const max = 3.4e6; // これより 大きい 絵には しない（ちいさく かいて のばす）
  if (gw * gh * u * u > max) u = Math.sqrt(max / (gw * gh));
  const cv = document.createElement('canvas');
  cv.width = Math.round(gw * u); cv.height = Math.round(gh * u);
  const x = cv.getContext('2d');
  ground(x, b.theme, cv.width, cv.height, u);
  x.translate(ext.l * u, ext.t * u);
  const props = placeProps(b, vis);
  cave(x, b.sq.filter((s) => s.under), u);
  roads(x, b, sw, u);
  for (const p of props) {
    if (!['cloud', 'balloon', 'balloon2', 'skystar', 'isle', 'airship', 'sun', 'planet', 'bigmoon', 'miniplanet'].includes(p.kind)) {
      x.fillStyle = 'rgba(20,10,40,0.22)'; x.beginPath(); x.ellipse((p.x + p.s * 0.52) * u, (p.y + p.s * 0.92) * u, p.s * u * 0.4, p.s * u * 0.1, 0, 0, TAU); x.fill();
    }
    x.drawImage(sceneSprite(p.kind, p.s * u), p.x * u, p.y * u, p.s * u, p.s * u);
  }
  return { cv, ext, gw, gh, sw, c, props, movers: props.filter((p) => p.kind === 'windmill') };
}

// ───── うごく 物 ─────
const wrap = (v, m) => ((v % m) + m) % m;
export function drawMovers(x, theme, sc, w, h, now, ox, oy, c) {
  for (const p of sc.movers) {
    const s = p.s * c, px = ox + (p.x + p.s * 0.5) * c, py = oy + (p.y + p.s * 0.31) * c;
    if (px < -s || py < -s || px > w + s || py > h + s) continue;
    x.save(); x.translate(px, py); x.rotate(now / 1800); x.drawImage(sceneSprite('sails', s * 1.5), -s * 0.33, -s * 0.33, s * 0.66, s * 0.66); x.restore();
  }
  if (theme === 'grass') {
    for (let i = 0; i < 3; i++) {
      const px = wrap(i * 190 + now / 25 + Math.sin(now / 700 + i) * 30, w + 40) - 20, py = wrap(i * 230 + 70 + Math.sin(now / 400 + i * 2) * 25, h), f = 0.25 + Math.abs(Math.sin(now / 90 + i)) * 0.75;
      x.fillStyle = INK; x.beginPath(); x.ellipse(px - 4 * f, py, 5 * f + 1, 5, 0, 0, TAU); x.ellipse(px + 4 * f, py, 5 * f + 1, 5, 0, 0, TAU); x.fill();
      x.fillStyle = ['#fff06a', '#ff9ad0', '#8ad8ff'][i]; x.beginPath(); x.ellipse(px - 4 * f, py, 5 * f, 4, 0, 0, TAU); x.ellipse(px + 4 * f, py, 5 * f, 4, 0, 0, TAU); x.fill();
    }
  } else if (theme === 'desert') {
    const px = wrap(now / 11, w + 160) - 80, py = h * 0.7 - Math.abs(Math.sin(now / 220)) * 12;
    x.save(); x.translate(px, py); x.rotate(now / 130); x.strokeStyle = '#8a5a26'; x.lineWidth = 1.8; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(9, 0); x.ellipse(0, 0, 9, 3 + i * 2, i * 0.8, 0, TAU); } x.stroke(); x.restore();
  } else if (theme === 'sky') {
    const cl = sceneSprite('cloud', 160);
    for (let i = 0; i < 3; i++) { const s = 74 + i * 26, px = wrap(i * 230 + now / (34 - i * 6), w + s * 2) - s; x.globalAlpha = 0.72; x.drawImage(cl, px - s / 2, wrap(i * 190 + 60, h) - s / 2, s, s); }
    x.globalAlpha = 1;
  } else {
    // きらめき（黄金・伝説）
    x.fillStyle = theme === 'gold' ? '#ffe68a' : '#ffffff';
    for (let i = 0; i < 14; i++) {
      const t = (now / 1500 + hash(i, 1, 61)) % 1, k = Math.sin(t * Math.PI), n = Math.floor(now / 1500 + hash(i, 1, 61)), px = hash(i, n, 62) * w, py = hash(i, n, 63) * h, r = 7 * k;
      x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px, py, px + r, py); x.quadraticCurveTo(px, py, px, py + r); x.quadraticCurveTo(px, py, px - r, py); x.quadraticCurveTo(px, py, px, py - r); x.fill();
    }
    if (theme === 'legend') { const t = (now % 5200) / 5200; if (t < 0.18) { const k = t / 0.18, px = w * (0.95 - k * 0.8), py = h * (0.08 + k * 0.35), g = x.createLinearGradient(px, py, px + 70, py - 34); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(180,210,255,0)'); x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 70, py - 34); x.stroke(); } }
  }
}
// 地下の たいまつの ゆらぎ
export function drawCaveLight(x, cells, ox, oy, c, now) {
  if (!cells.length) return;
  const xs = cells.map((s) => s.x), y = oy + (cells[0].y - 0.34) * c;
  for (const [i, gx] of [Math.min(...xs) + 1.9, Math.max(...xs) + 1.1].entries()) {
    const px = ox + gx * c, f = 1 + Math.sin(now / 90 + i * 4) * 0.14, g = x.createRadialGradient(px, y, 0, px, y, c * 0.9);
    g.addColorStop(0, 'rgba(255,190,90,0.42)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    x.fillStyle = g; x.fillRect(px - c, y - c, c * 2, c * 2);
    x.fillStyle = INK; x.fillRect(px - c * 0.05, y, c * 0.1, c * 0.24); x.fillStyle = '#a5662c'; x.fillRect(px - c * 0.03, y, c * 0.06, c * 0.22);
    x.fillStyle = '#ff8a2a'; x.beginPath(); x.ellipse(px, y - c * 0.04, c * 0.085 * f, c * 0.14 * f, 0, 0, TAU); x.fill(); x.fillStyle = '#fff0a0'; x.beginPath(); x.ellipse(px, y - c * 0.02, c * 0.04 * f, c * 0.08 * f, 0, 0, TAU); x.fill();
  }
}
