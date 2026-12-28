// 名探偵「1本の物語」の 手掛かりの 大写し。drawClue(ctx, 札 id, w, h, 段)
import { M, LINE, TAU, alpha, mixC, rnd, K3, lin, mix, cos, sin, max, min, abs, PI, stage, vig, tint, hexLamp, lampUnder, redHat, swallow, knit, HAT, LB, text, penned, hand, arm } from './mystery-story-kit.js';
import { gus, gusBody, gusHead, bruise, SKG, KNIT, WH } from './mystery-story-gus.js';
import { CL2, FIT } from './mystery-story-clues2.js';
import { dinnerDef } from './mystery-story-scenes.js';
import { logs, planks, wingChair, wing, win, rope, WOODW } from './mystery-story-set.js';
// 眠る グスタフ: 右の 耳を いすの 背に おしつけ、左の 耳は 上を 向く
export function sleeper(g, o = {}) {
  wingChair(g); wing(g, -1); gusBody(g); g.at(-7, 24, -0.42, 1, () => g.at(0, -26, 0, 1, () => gusHead(g, 'sleep', { t: -0.75, ...o }))); wing(g, 1); g.at(0, 0, 0, 1, () => o.after?.());
}
const shard = (g, x, y, r, a, gl = 1) => g.at(x, y, a, r, () => { g.P([[-1, 0.4], [-0.2, -1], [1, 0.1], [0.2, 0.8]], ['#ffffff', '#c8ecfc', '#7cb4d4'], { lw: 0.4 }); if (gl) g.spark(0.1, -0.4, 1.5, '#ffffff', 0.9); });
export const fireBack = (g, f) => { logs(g, f.x0, f.y0, f.x1, f.y1, 12, { dim: 0.4, seed: 3 }); g.glow(f.x1 * 0.8, 30, 70, '#ff9040', 0.4); g.glow(-20, -20, 70, '#ffd8a0', 0.3); };
// うら返した 帽子（内がわが 見える。小さな しみ）
export function hatOpen(g, k = 1) { g.at(0, 0, 0, k, () => { for (const [d, two] of [[-1, 0], [1, 1]]) { if (two) g.S([[d * 14, -4], [d * 25, -7], [d * 29, 6], [d * 24, 12], [d * 15, 7]], HAT, { lw: 1 }); g.S([[d * 13, -2], [d * 23, -5], [d * 27, 6], [d * 22, 11], [d * 14, 8]], HAT, { lw: 1 }); g.rod([[d * 25, 7], [d * 29, 12], [d * 27, 18]], HAT, 1.4); } g.S([[-20, 0], [-18, 15], [0, 23], [18, 15], [20, 0]], HAT, { lw: 1.1 }); knit(g, (u, v) => { const a = (u - 0.5) * 2; return [a * (18 - v * 6), 6 + v * 13 - a * a * 4]; }, 11, 5, 3); g.E(0, 0, 20.6, 7.4, HAT, { lw: 1.1 }); g.E(0, 0.8, 17.4, 5.6, ['#8c1c24', '#a82830', '#c03838'], { lw: 0.8 }); knit(g, (u, v) => [(u - 0.5) * 28, -2 + v * 6], 10, 3, 2.2, ['#d8584c', '#a82830', '#5c0c18']); g.S([[3, 0], [7, -1.4], [10.4, 0.6], [8.6, 3.2], [4.4, 3]], 'rgba(60,24,24,0.6)', { lw: 0 }); for (const [x, y] of [[-5, 2], [0, 3.4], [5, 4.2]]) shard(g, x, y, 0.8, x); }); }
const BAND = ['#ffffff', '#eee8e0', '#b4a8a4'];
// ほどいた 包帯の 帯
const strip = (g, l, w) => { g.L(l, LINE, w + 1.1, { s: 1, cap: 'butt' }); g.L(l, BAND[1], w, { s: 1, cap: 'butt' }); g.L(l.map(([x, y]) => [x, y - w * 0.22]), '#ffffff', w * 0.4, { s: 1, cap: 'butt' }); g.L(l.map(([x, y]) => [x, y + w * 0.36]), alpha(BAND[2], 0.8), w * 0.16, { s: 1, cap: 'butt' }); };
// 丸い 虫めがねの わくの 中に、近くで 見た 絵
const round2 = (g, x, y, r, fn) => { g.at(x, y, 0, 1, () => { g.E(1, 2, r + 2, r + 2, 'rgba(8,4,16,0.4)', { lw: 0 }); g.clip((c) => c.arc(0, 0, r, 0, TAU), fn); g.E(0, 0, r, r, null, { lw: 6 }); g.E(0, 0, r, r, null, { line: '#e0a840', lw: 3.6 }); g.E(-0.5, -0.5, r, r, null, { line: 'rgba(255,240,180,0.8)', lw: 0.8 }); }); };
// 左の 耳当てを 近くで: 2まい重ね。はしの とじ目が 1か所 あいて いる
function flapBig(g) {
  g.at(0, 0, 0.08, 1, () => { g.S([[-62, -58], [66, -58], [60, -36], [0, -28], [-60, -36]], HAT, { lw: 1.6 }); knit(g, (u, v) => [-54 + u * 112, -56 + v * 22 + abs(u - 0.5) * -8], 16, 4, 6.4); const F = (dx, dy, m) => g.S([[-34 + dx, -34 + dy], [34 + dx, -34 + dy], [32 + dx, 10 + dy], [12 + dx, 40 + dy], [-12 + dx, 40 + dy], [-32 + dx, 10 + dy]], m, { lw: 1.5 }); F(6, 5, ['#b8342c', '#941c24', '#5c0c18']); g.S([[24, 12], [31, 9], [34, 14], [26, 28], [20, 30]], '#3c0810', { lw: 0.8 }); F(0, 0, HAT); knit(g, (u, v) => [(u - 0.5) * 56 * (1 - v * v * 0.5), -28 + v * 62], 9, 9, 6.2);
    const E = [[-30, -20], [-30, -8], [-28, 4], [-23, 16], [-16, 27], [-6, 33], [6, 33], [15, 28], [31, 0], [31.4, -10], [31, -20]]; for (const [x, y] of E) g.L([[x - 1.6, y - 1.6], [x + 2.4, y + 2]], '#ffe0d0', 1.5); // とじ目（右下だけ 糸が 無い）
    g.rod([[0, 38], [2, 46], [0, 60]], HAT, 5); for (const [a, b] of [[-10, -4], [8, 6], [-4, 18]]) g.L([[a - 9, b], [a, b - 1.6], [a + 9, b + 0.4]], alpha('#ffb8a8', 0.4), 1.6, { s: 1 }); }); // ごわごわ した でこぼこ
}
// 温室: 雪の つもった ガラスの やねと みどり
export function green(g, f) {
  const c = g.c; c.fillStyle = lin(c, 0, f.y0, 0, 24, [0, '#b8d0dc'], [1, '#dcebe8']); c.fillRect(f.x0, f.y0, f.w, f.h); g.S([[f.x0 - 5, 16], [f.x0 + 20, 6], [-10, 12], [20, 4], [f.x1 - 10, 11], [f.x1 + 5, 6], [f.x1 + 5, 30], [f.x0 - 5, 30]], ['#ffffff', '#f0f6fa', '#c4d8e4'], { lw: 0 }); for (let x = f.x0 - 2; x < f.x1 + 20; x += 26) { g.R(x - 1.2, f.y0, 2.4, 80, K3('#5c7c70'), { rad: 0, lw: 0.7 }); g.S([[x + 1, f.y0 - 2], [x + 25, f.y0 - 2], [x + 24, f.y0 + 6], [x + 12, f.y0 + 9], [x + 2, f.y0 + 5]], 'rgba(255,255,255,0.9)', { lw: 0 }); } g.R(f.x0, -14, f.w, 2.4, K3('#5c7c70'), { rad: 0, lw: 0.7 });
  const r = rnd(8); for (const [x, y, k] of [[f.x0 + 8, 20, 1.3], [f.x1 - 12, 18, 1.2], [f.x0 + 34, 14, 0.8], [f.x1 - 38, 14, 0.8]]) for (let i = 0; i < 11; i++) { const a = -PI / 2 + (i - 5) * 0.26 + (r() - 0.5) * 0.2, L = (22 + r() * 16) * k; g.S([[x, y], [x + cos(a - 0.14) * L * 0.6, y + sin(a - 0.14) * L * 0.6], [x + cos(a) * L, y + sin(a) * L], [x + cos(a + 0.14) * L * 0.6, y + sin(a + 0.14) * L * 0.6]], i % 2 ? M.leaf : M.green, { lw: 0.7 }); }
}
export const boards = (g, f, y) => { g.R(f.x0 - 2, y, f.w + 4, f.y1 - y + 2, ['#c08c5c', '#8c6038', '#5c3a20'], { rad: 0, lw: 1 }); g.grain(f.x0, y, f.w, f.y1 - y, '#2c1608', 7, 4); for (const k of [0.34, 0.68]) g.L([[f.x0, y + (f.y1 - y) * k], [f.x1, y + (f.y1 - y) * k]], alpha('#2c1608', 0.6), 0.8); };
export const pot = (g, x, y, k, i) => g.at(x, y, 0, k, () => { const r = rnd(i + 3); for (let j = 0; j < 9; j++) { const a = -PI / 2 + (j - 4) * 0.3, L = 13 + r() * 9; g.S([[0, -15], [cos(a - 0.2) * L * 0.6, -15 + sin(a - 0.2) * L * 0.6], [cos(a) * L, -15 + sin(a) * L], [cos(a + 0.2) * L * 0.6, -15 + sin(a + 0.2) * L * 0.6]], j % 2 ? M.leaf : M.green, { lw: 0.8 }); } if (i % 2 === 0) for (const [a, b] of [[-6, -31], [5, -34], [0, -26]]) { for (let q = 0; q < 5; q++) g.E(a + cos(q * TAU / 5) * 2, b + sin(q * TAU / 5) * 2, 1.7, 1.4, K3('#6c8ce0'), { lw: 0.5, r: q * TAU / 5 }); g.E(a, b, 1.2, 1.2, M.gold, { lw: 0.5 }); } g.P([[-9, -14], [9, -14], [7, 0], [-7, 0]], ['#f0a070', '#c06c40', '#7c3c20'], { lw: 1.1 }); g.R(-10.4, -17, 20.8, 4.6, ['#f4b080', '#cc7848', '#8c4828'], { rad: 1, lw: 1.1 }); g.E(0, -16.6, 8.4, 1.6, '#4c3020', { lw: 0.5 }); });
// 包帯の かたまり。けが人のように、ていねいに 巻いて ある（六角形の 角が 少し うつる）
export function bundle(g, x, y, k) { g.at(x, y, 0, k, () => { g.E(0, 1, 20, 4, 'rgba(8,4,16,0.35)', { lw: 0 }); g.S([[-15, 0], [-18, -8], [-15, -26], [-8, -36], [0, -39], [8, -36], [15, -26], [18, -8], [15, 0], [0, 2]], BAND, { lw: 1.3 }); g.clip((c) => { c.moveTo(-15, 0); c.quadraticCurveTo(-20, -18, -9, -34); c.quadraticCurveTo(0, -42, 9, -34); c.quadraticCurveTo(20, -18, 15, 0); c.closePath(); }, () => { for (let i = 0; i < 9; i++) { const Y = -1 - i * 4.4, s = i % 2 ? 1 : -1; g.L([[-20, Y + s * 3], [0, Y + 1.4], [20, Y - s * 3]], alpha(BAND[2], 0.95), 0.8, { s: 1 }); g.L([[-20, Y + s * 3 + 0.8], [0, Y + 2.2], [20, Y - s * 3 + 0.8]], 'rgba(255,255,255,0.8)', 0.6, { s: 1 }); } for (const X of [-8, 8]) g.L([[X, 0], [X * 1.04, -28]], alpha('#a08c80', 0.35), 1.2); }); g.S([[-2, -20], [-11, -26], [-12, -18]], BAND, { lw: 0.9 }); g.S([[2, -20], [11, -26], [12, -18]], BAND, { lw: 0.9 }); g.S([[-1, -19], [-6, -9], [-2, -8]], BAND, { lw: 0.8 }); g.S([[1, -19], [6, -10], [8, -13]], BAND, { lw: 0.8 }); g.E(0, -20, 2.6, 2.3, BAND, { lw: 0.9 }); }); }
// こぼれた 土
export const soil = (g, x, y, k) => { g.S([[x - 16 * k, y], [x - 6 * k, y - 4 * k], [x + 4 * k, y - 2.4 * k], [x + 15 * k, y + 1], [x + 6 * k, y + 5 * k], [x - 8 * k, y + 4.4 * k]], ['#7c5438', '#54341f', '#301c12'], { lw: 0.8 }); const r = rnd(4); for (let i = 0; i < 18; i++) g.E(x + (r() - 0.5) * 38 * k, y + (r() - 0.4) * 9 * k, 0.5 + r() * 0.9, 0.5 + r() * 0.5, '#54341f', { lw: 0.4 }); };
function shelfPots(g, f, open) {
  boards(g, f, 22);
  pot(g, -50, 30, 1.15, 1); pot(g, f.x1 - 14, 30, 1.15, 3); if (open) { bundle(g, -4, 33, 1.12); soil(g, 28, 41, 1); pot(g, 38, 42, 1.2, 2); } else { pot(g, -24, 30, 1.1, 5); g.at(10, 31, 0, 1, () => bundle(g, 0, 0, 0.62)); soil(g, 6, 42, 1.1); pot(g, 2, 41, 1.24, 2); }
}
export const CLUES = {
  // 2 帽子の 下の 傷: 0 かぶった まま ／ 1 取った あと ／ 2 左の 耳当て（2まい重ね）
  wound: [(f) => ({ paint(g) { fireBack(g, f); g.at(8, 14, 0, 1.36, () => sleeper(g, { hat: 1 })); vig(g, f, 0.5); } }),
    (f) => ({ paint(g) { fireBack(g, f); g.at(20, 24, 0, 1.62, () => sleeper(g, { wound: 1, extra: () => { for (const [x, y, r, a] of [[19, -7, 1.2, 0.4], [22.6, -1, 1, 2], [18.4, -16, 1, 1], [21.4, 5, 0.9, 3], [6, -22, 0.9, 0.2]]) shard(g, x, y, r, a); } })); g.at(f.x1 - 24, 20, -0.08, 0.84, () => hatOpen(g)); round2(g, f.x0 + 22, 26, 19, () => g.at(0, -1, 0, 0.44, () => { g.c.fillStyle = '#4c2c22'; g.c.fillRect(-60, -60, 120, 120); flapBig(g); })); vig(g, f, 0.42); } }),
    (f) => ({ paint(g) { fireBack(g, f); flapBig(g); vig(g, f, 0.42); } })],
  // 13 包帯の ランプ: 0 植木ばち（1つだけ 土が 新しく こぼれた）／ 1 うしろに 白い 包帯の かたまり ／ 2 ほどくと 割れた ランプ。底に つばめの 印
  lamp: [(f) => ({ paint(g) { green(g, f); shelfPots(g, f, 0); vig(g, f, 0.4); } }), (f) => ({ paint(g) { green(g, f); shelfPots(g, f, 1); vig(g, f, 0.4); } }),
    (f) => ({ paint(g) { green(g, f); boards(g, f, 18); const W = BAND; strip(g, [[-64, 44], [-52, 30], [-30, 40], [0, 46], [22, 36], [40, 44], [58, 40]], 7); strip(g, [[-40, 47], [-10, 38], [14, 47], [34, 40]], 6); g.at(-26, 38, -0.05, 1.86, () => hexLamp(g, { broken: 1 })); for (const [x, y, r, a] of [[-2, 38, 3, 0.4], [4, 42, 2.2, 2], [-50, 41, 2.4, 1], [-8, 43, 1.8, 3]]) shard(g, x, y, r, a); void W; g.at(-58, 38, 0.2, 1, () => { g.E(0, 0, 8, 7, BAND, { lw: 1.1 }); for (const q of [5.6, 3.6, 1.6]) g.E(0, 0, q, q * 0.86, null, { line: alpha(BAND[2], 0.95), lw: 1.1 }); }); round2(g, f.x1 - 32, -6, 28, () => { g.c.fillStyle = '#4c3424'; g.c.fillRect(-40, -40, 80, 80); lampUnder(g, 25); }); g.L([[-14, 34], [2, 26], [f.x1 - 56, 8]], '#fff4c0', 1, { s: 1 }); vig(g, f, 0.36); } })],
};
// 1 眠るような 姿（右の 耳を いすの 背に おしつけて いる）
CLUES.pose = [(f) => ({ paint(g) { fireBack(g, f); planks(g, f.x0, 40, f.x1, f.y1, { dim: 0.2 }); g.at(3, -4, 0, 0.92, () => sleeper(g, { hat: 1, after: () => { const B = K3('#4c6c94'); g.S([[-34, 60], [0, 53], [34, 60], [40, 80], [-40, 80]], B, { lw: 1.2 }); for (const d of [-1, 1]) arm(g, [[d * 32, 40], [d * 38, 58], [d * 12, 57]], KNIT, SKG, { w: 12, h: 1.5 }); } })); vig(g, f, 0.46); } })];
Object.assign(CLUES, CL2);
for (const [k, v] of [['lock', 'bolt'], ['horn', 'trumpet'], ['star', 'stone'], ]) { CLUES[k] = CLUES[v]; delete CLUES[v]; }
// 昨日の 夜の 鐘: 2つ 続けて、3つ目だけ 遅れて
const bellBig = (g, x, y, k, a = 0) => g.at(x, y, a, k, () => { g.R(-2.4, -17, 4.8, 5, M.brass, { rad: 1, lw: 1 }); g.E(0, 12.6, 3.4, 3.4, M.iron, { lw: 1 }); g.S([[-14, 10], [-10, 3], [-9, -7], [0, -14], [9, -7], [10, 3], [14, 10], [0, 12.6]], M.gold, { lw: 1.3 }); g.S([[-6.6, -5], [-4, -10], [-3.4, 4], [-6.8, 6]], 'rgba(255,255,255,0.6)', { lw: 0 }); g.L([[-11.6, 6.4], [0, 8.4], [11.6, 6.4]], alpha('#8c5a1c', 0.8), 1, { s: 1 }); });
CLUES.bell = [(f) => ({ paint(g) { const c = g.c; c.fillStyle = lin(c, 0, f.y0, 0, f.y1, [0, '#101a44'], [1, '#3c4c84']); c.fillRect(f.x0, f.y0, f.w, f.h); const r = rnd(5); for (let i = 0; i < 70; i++) g.E(f.x0 + r() * f.w, f.y0 + r() * f.h, 0.4 + r() * 0.9, 0.4 + r() * 0.9, alpha('#ffffff', 0.3 + r() * 0.5), { lw: 0 }); g.glow(0, -14, 50, '#ffd880', 0.45); for (const q of [24, 31]) for (const d of [-1, 1]) g.L([-0.5, 0, 0.5].map((a) => [d * cos(a) * q, -20 + sin(a) * q]), alpha('#ffe8a0', q < 28 ? 0.9 : 0.5), 1.8, { s: 1 }); g.R(f.x0, f.y0 - 1, f.w, 7, M.dark, { rad: 0, lw: 1.2 }); bellBig(g, 0, -20, 1.3, 0.08);
  // 下に ならぶ 3つ。虫めがねの 丸（まん中から 48）に 全部 入る 所に。3つ目だけ、離れて いる
  const Y = 20; g.L([[-41, Y + 8.6], [41, Y + 8.6]], 'rgba(255,255,255,0.4)', 1.2); for (const [x, n] of [[-32, 1], [-17, 2], [31, 3]]) { g.glow(x, Y, 11, n > 2 ? '#ff9050' : '#ffe0a0', 0.6); bellBig(g, x, Y, 0.5, n > 2 ? 0.14 : 0); } for (let x = -5; x < 21; x += 6) g.E(x, Y + 1, 1.1, 1.1, '#ffd880', { lw: 0 }); vig(g, f, 0.5); } })];
CLUES.dinner = [(f) => dinnerDef(f, {})];
// 体の 全体（顔と 姿・帽子・手 を 選ぶ 絵）
CLUES.body = [(f) => ({ paint(g) { fireBack(g, f); planks(g, f.x0, 34, f.x1, f.y1, { dim: 0.2 }); g.at(2, -12, 0, 0.74, () => sleeper(g, { hat: 1, after: () => { const B = K3('#4c6c94'); g.S([[-34, 62], [0, 55], [34, 62], [42, 92], [-42, 92]], B, { lw: 1.2 }); for (const d of [-1, 1]) arm(g, [[d * 32, 40], [d * 39, 60], [d * 12, 59]], KNIT, SKG, { w: 12, h: 1.6 }); } })); vig(g, f, 0.46); } })];
const PARTS = { hat: [-19, -27], pose: [-11, -3], hand: [2, 32] };
export function partSpot(part, w, h) { const u = min(w, h) / 100, q = PARTS[part] || [0, 0]; return [Math.round(w / 2 + q[0] * u), Math.round(h / 2 + q[1] * u), Math.round(max(22, 9 * u))]; }
// 形合わせ: 'hex'|'fire'|'rod'|'candle'|'mark'
export function drawFit(ctx, id, w, h) { const n = FIT[id] ? id : 'hex'; stage(ctx, `f:${n}`, w, h, (f) => ({ paint(g) { FIT[n](g, f); } }), 0); }
export const clueSteps = (id) => (CLUES[id] || []).length;
export function drawClue(ctx, id, w, h, st = 0) { const l = CLUES[id] || CLUES.wound, n = max(0, min(l.length - 1, st | 0)); stage(ctx, `c:${id}${n}`, w, h, l[n], 0); }
void LINE; void TAU; void alpha; void mixC; void rnd; void K3; void lin; void mix; void cos; void sin; void abs; void PI; void tint; void hexLamp; void lampUnder; void redHat; void swallow; void LB; void text; void penned; void hand; void arm; void gus; void bruise; void SKG; void KNIT; void WH; void planks; void win; void rope; void WOODW; void M;
