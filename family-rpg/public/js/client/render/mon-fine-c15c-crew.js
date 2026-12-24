// 第5部 第1章 第3幕の ボス「ツリバリ船長と 大だる船」（第153回）と、横から 顔を 出す チクタク
//   c15c_captain … ふだん（えらそう。うしろの 大だる船から 子分3人が のぞく）
//     ~barrel … たるを 転がす（wind で ふりかぶり、hit で けり出す）・~tick … チクタクの 音に びくっと とび上がる
//     ~run … あわてて にげる（足が ぐるぐる）・~tangle … 自分の 釣り針が ロープと ぼうしに からまる
//   c15c_ship … 大だる船だけ（船首と 子分）・c15c_barrel … 転がる たる（1こ）。~back … 打ち返された たる（右へ 転がる）
//   c15c_tick … 画面の 右から 顔を 出す（右の はしで 体が 切れる 絵 ＝ 右の はしに つけて 出す）。hit で だきつこうと する
//   形は c15c-crew-parts.js、名前と 色は c15c-crew-look.js（1か所）。たおれた 形は、すわって 目が ぐるぐる（やっつけない）
import { at, curve } from './mon-fine-kit.js';
import { scaled, scaledFx } from './mon-fine-d3.js';
import { feet } from './mon-fine-c14a.js';
import { kit } from './c15-kit.js';
import { ram, captain, ukio, omori, reel, tick, barrel, heart } from './c15c-crew-parts.js';
import { CREW_LOOK } from './c15c-crew-look.js';

const TAU = Math.PI * 2, LINE = '#4a2630', C = CREW_LOOK.c15c_ship, TEAM = CREW_LOOK.team, CORK = CREW_LOOK.c15c_captain.cork, FLAG = ['#e2564c', '#f0b83c', '#48b0a4', '#8a6ad0', '#fff4e2'];

// ───── 大だる船: 横に ねかせた 大きな たるの 船。船首の 丸い ふたが あいて、中から たるが 転がり出る ─────
function ship(cv, S, k = '') {
  const K = kit(cv, at(S.hurt * 3 + S.sway * 0.6, 0, S.sway * 0.004 + S.hurt * 0.01, 1)), wood = ram(C.wood), dark = ram(C.dark), hoop = ram(C.hoop), rail = ram(C.rail), gold = ram(TEAM.gold), scare = k === 'tick' || k === 'run' || S.hurt || S.down, t = S.idle ? S.t : 0;
  // 帆柱・旗
  K.tube([[69, -112], [69, -214]], [3, 2.4], dark); { const w = S.sway * 1.6, id = K.poly([[70, -214], [84, -212 + w], [98, -215 - w], [109, -212 + w], [103, -203], [109, -193 + w], [96, -195 - w], [84, -193 + w], [70, -195]], rail, {}, 3); K.ball(86, -203.6 + w * 0.4, 5, 5, gold, { ol: 'soft', clip: id, cast: false }); } K.ball(69, -215, 3.4, 3.4, gold);
  for (const [a, b, d] of [[[-60, -166], [69, -206], 22], [[69, -206], [118, -126], 10]]) { const p = curve([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d], b], 10), n = p.length - 1; K.tube(p, 0.7, dark, { cast: false }); for (let i = 1; i < 9; i++) { const j = Math.round(i / 9 * n), [x, y] = p[j]; if (d < 20 && i % 2) continue; K.poly([[x - 4.4, y], [x + 4.4, y + 0.4], [x + S.sway * 0.8, y + 10]], ram(FLAG[i % 5]), { cast: false }, 0); } }
  // 船首の かざり: 緑の 首長竜（背景の 船と おなじ）。口から 釣り糸
  { const w = S.sway * 0.8, g = ram(C.head); K.tube([[-34, -96], [-58, -112], [-72, -134], [-68 + w * 0.4, -156]], [11, 9, 7.4, 6.6], g, { root: true }); const nk = K.cv.cur; for (const q of [[-50, -104], [-66, -120], [-72, -138]]) K.ball(q[0] - 1, q[1], 2.6, 2.2, ram('#46a064'), { ol: 'none', clip: nk, cast: false }); const H = K.sub(-70 + w * 0.4, -162, 0.06 + S.wind * 0.06); H.poly([[-24, 4], [-25, -2], [-14, -6], [-6, -13], [4, -13], [10, -5], [8, 5], [-4, 9], [-16, 8]], g); H.ball(-3, -8, 5, 5.4, ram('#fffaf0'), { ol: 'soft', cast: false }); H.dot(-4.4, -7.4, 2.2, 2.8, LINE); H.dot(-5.2, -8.8, 0.9, 1, '#ffffff'); H.ink([[-23, 4], [-14, 5], [-6, 3]], 5, LINE); H.dot(-20, -1.6, 1.1, 0.9, '#2c6a4c'); H.glow(0, 2.6, 4, 2.4, '#ff8a8a', 0.5);
    const lx = -92 + S.sway * 2.4; K.ink([[-92, -157], [lx, -144], [lx, -134]], 4, '#f4f0ff'); const T = K.sub(lx, -128, S.sway * 0.1); T.ball(0, 0, 6, 6, ram(TEAM.b)); const id = T.cv.cur; T.poly([[-8, -8], [8, -8], [8, -0.4], [-8, -0.4]], ram(TEAM.a), { ol: 'none', clip: id, cast: false }, 0); T.tube([[0, -6], [0, -9]], 1.2, gold); }
  // 子分（手すりの うしろ）
  const beat = (p) => Math.sin((t + p) * TAU), shut = S.shut, m = S.down ? 'gaman' : scare ? 'odoroku' : S.hit ? 'warau' : '', lk = scare ? [0.3, 0.1] : [-0.16, 0.16], tg = k === 'tangle';
  { const O = K.sub(97, -92, S.sway * 0.01, 1.08); omori(O, { v: 'front', b: S.breath * -0.8, tu: 1, shut: shut || (tg && S.idle), mood: S.down ? 'sabishii' : m, look: lk, hands: [[-13, -24], [13.4, -24]] }); }
  { const O = K.sub(47, -106, S.sway * -0.02, 1.04); reel(O, { v: 'front', b: beat(0.3) * 0.7, tu: 1, spin: t, shut, mood: tg ? 'odoroku' : m, w: S.hit ? 1 : 0, hands: tg ? [[-12, -22], [-7, -25]] : [[-11, -25], [13, -37 - beat(0.3) * 1.4]] }); }
  { const O = K.sub(-31, -97 - Math.max(0, beat(0.6)) * 3, beat(0.6) * 0.05, 1.08); ukio(O, { v: 'front', tu: 1, shut, mood: tg ? 'gaman' : m, look: lk, hands: scare || S.hit || S.wind ? [[-14, -29 - beat(0.1)], [14, -29 + beat(0.1)]] : [[-9.6, -20], [9.6, -20]] }); }
  // 船体（たる）
  for (const x of [-34, 26, 86]) { K.ball(x, -9, 10, 9.4, dark); K.ball(x, -9, 5.8, 5.4, hoop, { cast: false }); K.ball(x, -9, 2, 1.9, dark, { ol: 'soft', cast: false }); }
  const id = K.poly([[-52, -108], [-20, -118], [30, -121], [84, -117], [112, -104], [120, -64], [113, -26], [84, -12], [30, -8], [-20, -11], [-52, -20], [-62, -64]], wood, { sph: [18, -88, 128, 74] });
  for (let i = 1; i < 9; i++) { const q = Math.cos(i / 9 * Math.PI), y = -64 - q * 56, x = 1 - Math.abs(q) * 0.1; K.crease([[-60 * x, -64 - q * 44], [30, y], [118 * x, -64 - q * 42]], 1, -0.28, [id]); }
  for (const [x, h, b] of [[-26, 53, 8], [30, 57, 9], [86, 52, 8]]) { K.tube([[x - b * 0.6, -64 - h], [x + b, -64 - h * 0.5], [x + b * 1.3, -64], [x + b, -64 + h * 0.5], [x - b * 0.6, -64 + h]], 4, hoop, { ol: 'soft', cast: false }); for (const q of [-0.62, 0, 0.62]) K.ball(x + b * (1.3 - Math.abs(q) * 0.7), -64 + q * h, 1.6, 1.6, gold, { ol: 'soft', cast: false }); }
  for (const x of [64]) { K.ball(x, -66, 13, 13, gold); K.ball(x, -66, 9.6, 9.6, ram('#5a9ad0'), { ol: 'soft', cast: false }); K.glow(x - 3, -70, 4.6, 3, '#ffffff', 0.7); } // 丸い まど
  // ふた（あいた 口）
  K.ball(-56, -64, 20, 47, hoop); K.ball(-57, -64, 16.4, 41.6, ram('#dca468'), { ol: 'soft', cast: false }); const lid = K.cv.cur; for (const x of [-68, -62, -52, -46]) K.crease([[x, -104], [x, -24]], 0.8, -0.24, [lid]); const hole = K.ball(-57, -56, 12.4, 28, ram('#4a2c34'), { ol: 'line', cast: false }); if (k !== 'barrel' || !S.hit) { K.ball(-54, -47, 9, 17, dark, { ol: 'soft', clip: hole, cast: false }); K.ball(-55.6, -47, 6.6, 13.6, wood, { ol: 'soft', clip: hole, cast: false }); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; K.ball(-56 + Math.cos(a) * 18.2, -64 + Math.sin(a) * 44.4, 1.5, 1.7, gold, { ol: 'soft', cast: false }); }
  // 手すり（むらさき）
  const rl = [[-46, -119], [-6, -127], [36, -129], [80, -126], [112, -116]]; for (const [x, y] of [[-42, -119], [-14, -125], [14, -128], [41, -128.6], [69, -127], [96, -122]]) K.tube([[x, y], [x, y + 11]], 2, rail); K.tube(rl, 3, rail); K.tube(rl.map(([x, y]) => [x, y + 11]), 2.6, rail);
}

// ───── 船長の うごき ─────
const CX = -17, CK = 1.78;
function capt(cv, S, k = '') {
  const dn = S.down, r = S.idle ? S.t : 0, sn = Math.sin(r * TAU), P = { v: 'front', tu: 1, b: -S.breath * 0.8, sway: S.sway, shut: S.shut, hurt: S.hurt && !S.shut, mood: '', w: 0 }; let x = CX + S.wind * 7 - S.hit * 12 + S.hurt * 8, y = 0, rot = -S.hit * 0.08 + S.hurt * 0.1 + S.wind * 0.05;
  if (dn) { Object.assign(P, { sit: 1, body: [0, 7, 0.05], feet: [[-12, 0], [11, 0]], knee: [[-9, -7], [9, -7]], toe: [-0.3, 0.3], hr: [-19, -13], hl: [19.4, -14], ha: 0.7, mood: 'odoroku', hurt: true, mus: 'droop', hat: [3, 2, 0.24], hx: 0, hy: 0 }); x = CX; rot = 0; } else if (k === 'barrel') {
    if (S.wind) Object.assign(P, { feet: [[-4, 0], [13, -7]], toe: [0, 0.6], hr: [-19, -35], hl: [17, -34], ha: 0.6 }); else if (S.hit) Object.assign(P, { feet: [[-20, -11], [6, 0]], toe: [-0.7, 0], hr: [-20, -24], hl: [19, -32], ha: 0.7, talk: 1, body: [2, 0, 0.12] }); else if (!S.hurt) Object.assign(P, { hr: [-18.4, -23.4 + sn * 0.5], hl: [17, -30 - sn], ha: 0.24, talk: S.open > 0.5 });
  } else if (k === 'tick') { const j = S.idle ? Math.abs(Math.sin(r * TAU * 2)) : 0.6; y = -(14 + j * 9); x += S.idle ? Math.sin(r * TAU * 4) * 1.2 : 0; Object.assign(P, { mood: 'odoroku', feet: [[-11, -4 - j * 2], [11, -6 + j * 2]], toe: [0.5, -0.5], hr: [-19, -43 - j * 2], hl: [18, -40 + j * 2], ha: 0.5, hat: [1, -5 - j * 6, 0.1], tu: 0, look: [0.34, 0.04] }); if (S.hit) { rot = 0.1; x += 14; } } else if (k === 'run') {
    const a = (S.idle ? r * 2 : 0.1) * TAU, f = (q) => [Math.cos(q) * 13, Math.min(0, -5 + Math.sin(q) * 6.4)]; y = 0 - Math.abs(Math.sin(a)) * 3; Object.assign(P, { v: 'side', mood: S.hurt ? '' : 'gaman', feet: [f(a), f(a + Math.PI)], toe: [Math.cos(a) * -0.5, Math.cos(a) * 0.5], sideToe: 1, body: [1, -8, -0.04], hr: [-15 - Math.sin(a) * 3, -34 + Math.cos(a) * 4], hl: [14 + Math.sin(a) * 3, -34 - Math.cos(a) * 4], ha: 0.3, hat: [3, -3 - Math.abs(sn) * 2, 0.16], sway: 1.4 + S.sway }); rot = -0.12 - S.hit * 0.06; x += sn * 6; } else if (k === 'tangle') {
    const h = Math.max(0, sn); y = -h * 3; Object.assign(P, { mood: 'gaman', feet: [[-4, 0], [7, -9 - h * 2]], toe: [0, 0.7], hr: [-18, -30 - sn * 2], hl: [13.6, -47.6 + sn * 0.6], el: [20, -36], ha: -0.5, tu: 0.5, lean: 0.1, hat: [2, -2, 0.22], look: [0.3, -0.24] }); rot = 0.05 + sn * 0.03 + S.hit * 0.1; } else if (S.wind) Object.assign(P, { hl: [18, -42], ha: 0.1, hr: [-14.6, -16] }); else if (S.hit) Object.assign(P, { hr: [-26, -25], hl: [17, -32], ha: 0.5, talk: 1, feet: [[-9, 0], [7, 0]] }); else if (S.hurt) Object.assign(P, { hr: [-18, -30], hl: [18, -34], ha: 0.6, mood: 'odoroku', hat: [2, -4, 0.16] }); else { P.talk = S.open > 0.5; P.hl = [16.4, -24 - S.flap * 1.2]; }
  if (S.hurt && k !== 'tick' && !dn) P.hat = P.hat || [2, -4, 0.16];
  const K = kit(cv, at(x, y, rot, CK)), rope = ram('#e8c88c');
  if (k === 'tangle' && !dn) { // ロープ: 手すりの リール → 釣り針 → 体を ぐるぐる
    const Q = kit(cv, at(0, 0, 0, 1)); Q.tube([[36, -118], [30, -106 + sn * 2], [18, -99]], 1.5, rope); }
  captain(K, P);
  if (k === 'tangle' && !dn) { for (const [q, w] of [[-26.4, 12.4], [-21.6, 13.8], [-16.8, 14.6]]) K.tube([[-w, q - 1], [-w * 0.4, q + 1.8], [w * 0.4, q + 1.4], [w, q - 2]], 1.05, rope); K.tube([[13, -28], [17, -36], [16, -44]], 1.05, rope); K.tube([[-13, -17], [-18, -10], [-15, -4], [-20, -1]], 1, rope); const T = K.sub(-1, -20.6, 0.2); for (const d of [-1, 1]) T.tube([[0, 0], [d * 4, -3.4], [d * 5, 1], [0, 0]], 0.95, rope); }
  if (k === 'barrel' && !dn) { const B = kit(cv, at(S.wind ? -58 : S.hit ? -96 : -64, S.hit ? -26 : -23.4, 0, 1.18)); barrel(B, S.hit ? -1.9 : S.wind ? 0.5 : 0.16 + sn * 0.08); }
}
const boss = (k) => (cv, S) => { ship(cv, S, k); capt(cv, S, k); };
const drop = (g, x, y, q, d) => g.ell(x + d * q * 11, y - q * 7 + q * q * 12, 2.4, 3.6, '#a4e0ff', 1 - q * q);
const bossFx = (k) => (g, S) => {
  if (S.down) { for (let i = 0; i < 4; i++) { const a = S.t * TAU + i * 1.57; g.star(CX + 4 + Math.cos(a) * 30, -112 + Math.sin(a) * 7, 6, i % 2 ? '#ffe070' : '#ffffff'); } return; }
  if (k === 'barrel') { if (S.hit) { for (const [x, y] of [[-62, -44], [-58, -28], [-64, -12]]) g.line([[x, y], [x + 24, y]], '#ffffff', 0.9, 4); g.star(-68, -14, 10, '#fff4c0'); } }
  if (k === 'tick') { for (const [a, r, R] of [[-2.5, 66, 80], [-2.0, 74, 88], [-1.1, 76, 90], [-0.6, 66, 80]]) g.line([[CX + Math.cos(a) * r, -72 + Math.sin(a) * r], [CX + Math.cos(a) * R, -72 + Math.sin(a) * R]], '#fff4a0', 0.95, 5); const q = S.t % 1; for (const [x, y] of [[104, -60], [112, -84]]) for (const d of [0, 7]) g.line(curve([[x - d - q * 4, y - 9 + d * 0.4], [x - 5 - d - q * 4, y], [x - d - q * 4, y + 9 - d * 0.4]], 6), '#ffd850', 0.9, 5); g.ell(CX, -1, 26, 3, '#2a1a30', 0.28); }
  if (k === 'run') { for (const [x, y, p, d] of [[-26, -96, 0, -1], [14, -98, 0.4, 1], [26, -86, 0.7, 1]]) drop(g, x, y, (S.t * 2 + p) % 1, d); for (const p of [0, 0.33, 0.66]) { const q = (S.t * 2 + p) % 1; g.ell(CX + 26 + q * 26, -4 - q * 9, 5 + q * 6, 3.6 + q * 4, '#fff4e0', 0.8 * (1 - q)); } for (const y of [-40, -56, -72]) g.line([[28, y], [44, y + 1]], '#ffffff', 0.8, 4); for (const [a, k] of [[0, 1], [2.1, 1.14], [4.2, 1]]) { const l = []; for (let i = 0; i <= 6; i++) { const q = a + S.t * TAU * 2 + i * 0.16; l.push([CX - 4 + Math.cos(q) * 31 * k, -13 + Math.sin(q) * 12 * k]); } g.line(l, '#ffffff', 0.85, 4); } }
  if (k === 'tangle') { for (const [x, y, p, d] of [[-34, -92, 0.1, -1], [-28, -104, 0.6, -0.6]]) drop(g, x, y, (S.t * 2 + p) % 1, d); for (const [x, y] of [[34, -92], [40, -80]]) g.line([[x, y], [x + 8, y - 5]], '#ffffff', 0.9, 4); }
  if (!k && S.hit) for (const [x, y, X, Y] of [[-66, -64, -82, -70], [-68, -54, -86, -54], [-66, -44, -82, -38]]) g.line([[x, y], [X, Y]], '#ffffff', 0.95, 5);
};

// ───── 転がる たる（1こ）─────
const roll = (back) => (cv, S) => {
  const d = back ? 1 : -1, K = kit(cv, at((back ? 3 : 0) + (S.wind * 4 - S.hit * 7) * -d, 0, 0, 1)); if (S.down) { for (const [x, y, a] of [[-15, -3, 0.06], [2, -4, -0.1], [16, -3, 0.12], [-4, -9, 0.3], [9, -10, -0.34]]) { const T = K.sub(x, y, a); T.poly([[-12, -2.6], [0, -3.6], [12, -2.6], [12, 2.4], [0, 3], [-12, 2.4]], ram(C.wood), {}, 2); T.crease([[-10, 0], [10, 0]], 0.5, -0.24, [T.cv.cur]); } const p = Array.from({ length: 17 }, (_, i) => [20 + Math.cos(i / 16 * TAU) * 10, -11 + Math.sin(i / 16 * TAU) * 9]); K.tube(p, 1.7, ram(C.hoop)); K.ball(-15, -13, 9, 8, ram(CORK)); K.ink([[-20, -13], [-17, -15.6], [-13, -13], [-17, -10.4], [-20, -13]], 4, '#8a4a30'); K.ink([[-13, -13], [-10, -15.4], [-10, -10.6], [-13, -13]], 4, '#8a4a30', 0); return; }
  const h = S.idle ? Math.abs(Math.sin(S.t * TAU)) * 2.4 : S.hit * 4; barrel(K.sub(2, -20 - h, S.hurt * 0.2 + S.wind * 0.1 * d), d * (S.idle || S.shut ? S.t * TAU : S.hit * 1.4 + S.wind * 0.4));
};
const rollFx = (back) => (g, S) => { if (S.down) return; const d = back ? -1 : 1; for (const y of [-30, -20, -10]) g.line([[d * 26, y], [d * (32 + (y === -20 ? 6 : 0)), y]], '#ffffff', 0.85, 4); for (const p of [0, 0.5]) { const q = (S.t * 2 + p) % 1; g.ell(d * (18 + q * 12), -2 - q * 5, 3 + q * 3, 2 + q * 2, '#fff4e0', 0.7 * (1 - q)); } if (back) for (const [x, y] of [[-24, -40], [22, -42]]) g.star(x, y, 5, '#ffe070'); };

// ───── 横から 顔を 出す チクタク ─────
const peek = (cv, S) => {
  const go = S.hit * 20 - S.wind * 12 - S.hurt * 10 - S.down * 6, K = kit(cv, at(54 - go + S.sway * 2, 0, S.sway * 0.012 - S.hit * 0.05, 2.02)), beat = S.idle ? (Math.floor(S.t * 4) % 2 ? 1 : 0.3) : 1;
  tick(K, { v: 'side', w: 0, b: -S.breath * 0.7, sway: S.sway * 1.2, glow: beat, t: S.idle ? S.t : 0.1, mood: S.hit ? 'warau' : S.down ? 'sabishii' : '', shut: S.shut, hurt: S.hurt && !S.shut, hug: S.hit || S.wind, open: S.hit ? 0.9 : S.open * 0.6, nod: S.sway * 0.02 - S.wind * 0.06, hy: S.down * 6 });
  if (!S.hurt && !S.down) { const Q = kit(cv, at(0, 0, 0, 1)), h = S.idle ? S.t : 0.3; for (const [x, y, r, p] of [[-44, -150, 6, 0], [-64, -138, 4.6, 0.5]]) { const q = (h + p) % 1; heart(Q, x + Math.sin(q * TAU) * 3, y - q * 12, r * (0.7 + 0.3 * Math.sin(q * Math.PI)), '#ff7a96'); } }
};
const peekFx = (g, S) => { const q = S.idle ? (S.t * 2) % 1 : 0.4; for (const d of [0, 8]) g.line(curve([[-6 - d - q * 5, -66 + d * 0.4], [-11 - d - q * 5, -54], [-6 - d - q * 5, -42 - d * 0.4]], 6), '#ffd850', 0.9 * (1 - q * 0.5), 5); };

const K = 0.72, FIT = { size: [128, 116], u: 2 * K, pad: [10, 4], kind: 'swing' }, sh = (w, x = 0) => scaledFx(K, (g) => g.ell(x, 0.3, w, 4, '#1c1430', 0.36, true)), form = (k) => ({ ...FIT, paint: scaled(K, feet(boss(k))), under: sh(108, 8), over: scaledFx(K, bossFx(k)) });
export const C15C_CREW = {
  c15c_captain: form(''), 'c15c_captain~barrel': form('barrel'), 'c15c_captain~tick': form('tick'), 'c15c_captain~run': form('run'), 'c15c_captain~tangle': form('tangle'),
  c15c_ship: { ...FIT, paint: scaled(K, feet((cv, S) => ship(cv, S))), under: sh(108, 8) },
  c15c_barrel: { size: [34, 28], u: 2, pad: [6, 4], kind: 'dash', paint: feet(roll(false)), over: rollFx(false) }, 'c15c_barrel~back': { size: [34, 28], u: 2, pad: [6, 4], kind: 'dash', paint: feet(roll(true)), over: rollFx(true) },
  c15c_tick: { size: [90, 88], u: 2 * K, pad: [0, 4], kind: 'bite', paint: scaled(K, feet(peek)), over: scaledFx(K, peekFx) },
};
