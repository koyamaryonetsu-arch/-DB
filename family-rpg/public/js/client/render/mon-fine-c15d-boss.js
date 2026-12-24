// 第5部 第1章 第4幕（第154回）: ボス「大あごの王」と 中ボス「カゲバシリの長」の 絵
//   大あごの王 … 二本足の 大きな 竜。古い きず・片目の 上の 白い まゆの もよう・王らしい 背びれ。こわいが、さびしそう。部品は c15d-king-art.js（フィールドの 絵 c15d-king.js と おなじ 物）
//   ~open（大口）・~bone（口に 骨が 立って 閉じられない）・~roar（ほえる）・~kneel（頭を 下げる）・~egg（卵を 鼻先で そっと なでる）。わくは おなじ
//   たおれた 形は、血などは なく、すわって 頭を 下げる
import { shadeRunner } from './mon-fine-c15d.js';
import { at, curve } from './mon-fine-kit.js';
import { kit } from './c15-buddy-art.js';
import { kFins, kBody, kNeck, kHead, kThigh, kShin, kFoot, kArm, kTail, LEG, KSKIN, KDARK } from './c15d-king-art.js';
import { paintKingEgg } from './c15d-egg-art.js';

const SC = 0.7, rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
function leg(K, hip, toe, front, bend = 1, m = KSKIN) { // hip・toe … 場所。くるぶしは 足先の 上
  const an = [toe[0] + 9, toe[1] - LEG.foot + 1], dx = an[0] - hip[0], dy = an[1] - hip[1], d = Math.min(Math.hypot(dx, dy), (LEG.thigh + LEG.shin) * 0.995), a0 = Math.atan2(dy, dx), q = (LEG.thigh ** 2 - LEG.shin ** 2 + d * d) / (2 * d), A = Math.acos(Math.max(-1, Math.min(1, q / LEG.thigh))) * bend, kn = [hip[0] + Math.cos(a0 + A) * LEG.thigh, hip[1] + Math.sin(a0 + A) * LEG.thigh];
  kFoot(K.sub(an[0], an[1]), m); kShin(K.sub(kn[0], kn[1], Math.atan2(an[1] - kn[1], an[0] - kn[0]) - Math.PI / 2), m); kThigh(K.sub(hip[0], hip[1], Math.atan2(kn[1] - hip[1], kn[0] - hip[0]) - Math.PI / 2), m);
}
const king = (v = '') => (cv, S) => {
  const low = v === 'kneel' || v === 'egg' || S.down, K = kit(cv, at((S.wind * 5 - S.hit * 4 + S.hurt * 4 + (v === 'egg' ? 27 : v === 'roar' ? 2 : 4)) * SC, 0, 0, SC)), br = S.breath, roar = v === 'roar', open = v === 'open' || v === 'bone';
  const hipY = low ? -56 + br * 0.6 : -102 + br * 1.2 + S.wind * 5 + S.hit * 6 + (open ? 3 : 0), tilt = low ? -0.17 : roar ? 0.2 : S.hit ? -0.2 : S.wind ? 0.13 : open ? -0.1 : 0.03 + S.sway * 0.008, HP = [22, hipY], B = K.sub(HP[0], HP[1], tilt), P = (x, y) => { const [a, b] = rot(x, y, tilt); return [HP[0] + a, HP[1] + b]; };
  // しっぽ
  { const s = S.sway * 4, l = v === 'egg' ? [[30, 0], [56, 13], [76, 24], [94, 17 + s * 0.4], [94, 0 + s]] : low ? [[30, 0], [60, 14], [86, 25], [106, 20 + s * 0.4], [112, 6 + s]] : [[30, -4], [60, -2], [88, -10 + s * 0.4], [108, -26 + s], [119, -44 + s * 1.6]]; kTail(B, l.map(([x, y]) => [x, y])); }
  // おくの 足・うで
  const fx = low ? 26 : 40; leg(K, P(6, 6), [fx + (S.hit ? 10 : 0), -1], false, low ? 1.0 : 1, KDARK); kArm(B.sub(-46, 12, 0.24 + S.flap * 0.05), KDARK);
  kFins(B, S.sway); kBody(B);
  // くび → 頭
  const nk = v === 'egg' ? [-80, 2 + br] : low ? [-90, 12 + br * 0.8] : roar ? [-84, -36] : S.hit ? [-88, -20] : S.wind ? [-66, -46] : open ? [-88, -30] : [-84, -36 + br * 1.4], N = B.sub(-48, -10), t = [nk[0] + 48, nk[1] + 10]; kNeck(N, t);
  const hp = P(nk[0], nk[1]), ha = v === 'egg' ? -0.12 : low ? 0.02 + tilt * 0.2 : roar ? 0.5 : S.hit ? -0.04 : S.wind ? 0.3 : open ? 0.24 : 0.05 + S.sway * 0.012, op = S.down ? 0.02 : v === 'bone' ? 1.02 : v === 'open' ? 1.1 + br * 0.04 : roar ? 0.95 + br * 0.06 : low ? 0.02 : S.hit ? 0.9 : S.wind ? 1 : S.hurt ? 0.4 : 0.06 + Math.max(0, br) * 0.05;
  const H = K.sub(hp[0], hp[1], ha, 1.04);
  kHead(H, { open: op, shut: S.shut || v === 'kneel' || S.down ? 1 : 0, sad: low || !v, wide: v === 'bone' || S.hurt, mad: S.hit || S.wind || roar || v === 'open', bone: v === 'bone' && !S.down, warn: v === 'open' && !S.down, sway: S.sway, cry: v === 'egg', look: v === 'egg' ? [-0.3, 0.3] : [-0.18, 0.08] }); if (v === 'egg') paintKingEgg(K.sub(hp[0] - 93, -1, 0.06, 1.3), S);
  // 手前の 足・うで
  leg(K, P(-2, 4), low ? [-14, 1] : [-12 - (S.hit ? 9 : 0) + S.wind * 3, 1], true); const wave = v === 'bone' ? Math.sin(S.t * 12.56) * 0.5 : 0; kArm(B.sub(-54, 14, (low ? 0.2 : -0.06) + S.flap * 0.06 + wave + S.hit * 0.3));
};
const roarFx = (g, S) => { if (S.down) { dust(g, S); return; } for (let i = 0; i < 3; i++) { const q = ((S.idle ? S.t : 0.4) + i / 3) % 1, r = (16 + q * 28) * SC, x = -116 * SC, y = -150 * SC; g.line(curve([[x - r * 0.4, y - r * 0.9], [x - r, y - r * 0.2], [x - r * 0.9, y + r * 0.6]], 7), i ? '#ffe0a0' : '#ffb860', 1.6, 5); } };
const dust = (g, S) => { if (S.hit || S.wind) for (const [x, r] of [[-30, 7], [-14, 5], [36, 6], [50, 4.4]]) g.ell(x, -3, r, r * 0.5, '#e8d8c0', 0.7); if (S.down) for (const [x, r] of [[-60, 5], [10, 6], [60, 5]]) g.ell(x, -2, r, r * 0.4, '#e8d8c0', 0.5); };
const glint = (g, S) => { const k = S.idle ? 0.6 + 0.4 * Math.sin(S.t * 6.28) : 0.8; if (S.idle) g.ell(-104 * SC, -106 * SC, 20, 14, '#ff7a3a', 0.26 * k, true); dust(g, S); }, warm = (g, S) => { g.ell(-128 * SC, -20 * SC, 24, 18, '#ffe0a0', 0.34 + (S.idle ? S.breath * 0.06 : 0), true); };
const sweat = (g, S) => { if (!S.down) for (const [x, y, p] of [[-66, -150, 0], [-40, -166, 0.4], [-96, -152, 0.7]]) { const q = ((S.idle ? S.t : 0.3) + p) % 1; g.ell(x * SC, (y - q * 12) * SC, 1.8, 2.6, '#9ae4ff', 0.95 * (1 - q)); } dust(g, S); };
const box = { size: [150, 98], u: SC * 2, pad: [6, 6], kind: 'bite', over: dust };
// ═════ カゲバシリの長（群れを つれる）═════ うしろに なかま 2ひき。~call … 上を むいて 仲間を よぶ、~bow … みんなで 頭を 下げる
const PS = 0.85, pack = (v = '') => (cv, S) => {
  const K = kit(cv, at(0, 0, 0, PS)), o = { boss: true, call: v === 'call' && !S.down, bow: v === 'bow' }, p = { ...S, hit: 0, wind: 0, hurt: 0, down: 0, open: v === 'call' ? 0.7 : 0, shut: S.shut && !S.down, idle: true };
  shadeRunner(K.sub(-38, -17, 0, 0.86), cv, { ...p, t: S.t + 0.4 }, { call: v === 'call', bow: v === 'bow' }); shadeRunner(K.sub(64, -13, 0, 0.92), cv, p, { call: v === 'call', bow: v === 'bow' });
  shadeRunner(K.sub(12 + S.wind * 6 - S.hit * 16 + S.hurt * 6, 0, S.hurt * 0.05 - S.hit * 0.04, 1.5), cv, S, o);
};
const howl = (g, S) => { if (S.down) return; for (let i = 0; i < 3; i++) { const q = ((S.idle ? S.t : 0.4) + i / 3) % 1, r = (8 + q * 24) * PS, x = -44 * PS, y = -126 * PS; g.line(curve([[x - r, y + r * 0.2], [x - r * 0.8, y - r * 0.7], [x + r * 0.1, y - r]], 7), i ? '#c8f8fc' : '#ffe0a0', 1.4, 5); } };
const pbox = { size: [112, 74], u: PS * 2, pad: [6, 5], kind: 'bite' };
export const C15D_BOSS = { c15d_pack: { ...pbox, paint: pack() }, 'c15d_pack~call': { ...pbox, paint: pack('call'), over: howl }, 'c15d_pack~bow': { ...pbox, paint: pack('bow') }, c15d_king: { ...box, paint: king() }, 'c15d_king~open': { ...box, paint: king('open'), over: glint }, 'c15d_king~bone': { ...box, paint: king('bone'), over: sweat }, 'c15d_king~roar': { ...box, paint: king('roar'), over: roarFx }, 'c15d_king~kneel': { ...box, paint: king('kneel') }, 'c15d_king~egg': { ...box, paint: king('egg'), over: warm } };
