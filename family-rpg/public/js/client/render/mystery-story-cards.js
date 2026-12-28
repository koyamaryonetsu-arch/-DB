// 名探偵「1本の物語」の 札の 小さい 絵と、推理ショーの 人
//   TALK … 「話」の 札（話した 人の 顔と、話の 小さな 物。drawClue の 絵の 1つに なる）
//   drawCard(ctx, 札, w, h, done) … 一覧の 小さい 絵。done 0 調べる 前・1 調べ終わった 後（2まい あるのは CARD2 の 札だけ。ほかは drawClue の 1まい目）
//   drawCast(ctx, [人id…], w, h, { focus, mood }) … 推理ショーに 立つ 人。後ろは すきとおる。focus … 今 話して いる 人を 大きく
import { M, TAU, alpha, mixC, lin, cos, sin, max, min, PI, stage, vig, bust, whole, hexLamp } from './mystery-story-kit.js';
import { SKG, WH, gusHead } from './mystery-story-gus.js';
import { shard } from './mystery-story-clues2.js';
import { CLUES, sleeper, fireBack, hatOpen, green, boards, pot, soil, drawClue } from './mystery-story-clues.js';
const ROSE = 'c1_1', JONAS = 'c1_2', VIKTOR = 'c1_3', ELSA = 'c1_4', WALL = { [ROSE]: '#5c8450', [JONAS]: '#3c7470', [VIKTOR]: '#94405c', [ELSA]: '#4c6ca8' }, WET = { [ROSE]: { wet: 1, dry: 1 } };
// 話す 人と 吹き出し。まるい 虫めがねの 中（まん中から 48）に 全部 入る
const talk = (id, mood, obj, inner = ['#ffffff', '#f6efe0', '#d8cab4']) => [(f) => ({ paint(g) {
  const c = g.c, W = WALL[id]; c.fillStyle = lin(c, 0, f.y0, 0, f.y1, [0, mixC(W, '#140818', 0.35)], [1, mixC(W, '#140818', 0.68)]); c.fillRect(f.x0, f.y0, f.w, f.h); g.glow(-20, -8, 60, '#ffe0a8', 0.5); for (let i = -9; i < 10; i++) g.L([[i * 14 - 40, f.y1], [i * 14 + 40, f.y0]], 'rgba(255,255,255,0.05)', 4);
  g.at(-21, 1, 0, 0.98, () => bust(g, id, mood, { turn: 3, dry: 1, ...WET[id] })); vig(g, f, 0.4);
  g.at(24, -9, 0, 1, () => { g.E(1, 2.4, 25, 24, 'rgba(8,4,16,0.35)', { lw: 0 }); g.P([[-20, 8], [-27.6, 21], [-10, 19]], inner, { lw: 1.6 }); g.E(0, 0, 24.4, 23.4, inner, { lw: 1.6 }); g.P([[-19, 7], [-25.4, 18.6], [-9, 16]], inner[1], { lw: 0 }); g.clip((q) => q.ellipse(0, 0, 23.4, 22.4, 0, 0, TAU), () => obj(g)); });
} })];
const flake = (g, x, y, r) => { for (let i = 0; i < 3; i++) g.L([[x - cos(i * PI / 3) * r, y - sin(i * PI / 3) * r], [x + cos(i * PI / 3) * r, y + sin(i * PI / 3) * r]], '#ffffff', 0.9); };
export const TALK = {
  // ぬれ布: 水の 入った たらいと、かけた 布
  cloth: talk(ROSE, 'worry', (g) => { g.E(0, 15, 19, 3.6, 'rgba(60,40,40,0.2)', { lw: 0 }); g.S([[-18, -2], [18, -2], [15, 11], [8, 15.6], [-8, 15.6], [-15, 11]], ['#ffffff', '#cfdcec', '#8098b8'], { lw: 1.3 }); g.E(0, -2, 18.6, 5.4, ['#ffffff', '#e0e8f4', '#a8b8d0'], { lw: 1.2 }); g.E(0, -1.4, 15.8, 3.9, ['#c8ecfc', '#7cbce0', '#4c88b8'], { lw: 0.8 }); g.L([[-9, -2], [-3, -2.8], [2, -2]], '#ffffff', 0.9, { s: 1 });
    g.S([[0, -8.6], [10, -10], [16, -4], [16.6, 8], [12, 12.4], [7, 10], [3, 12], [1.4, 2]], ['#ffffff', '#f0f0f6', '#b8c0d4'], { lw: 1.2 }); for (const x of [5, 9.4, 13]) g.L([[x, -6], [x + 0.8, 8]], alpha('#8c98b4', 0.6), 0.8, { s: 1 }); for (const [x, y] of [[4, 17], [10, 17.4]]) g.S([[x, y - 2.8], [x + 1.7, y + 0.6], [x, y + 2], [x - 1.7, y + 0.6]], '#6cb8e4', { lw: 0.6 }); }),
  // 3年前の 朝: 雪に うもれた 山荘の 戸
  three: talk(ROSE, 'worry', (g) => { const c = g.c; c.fillStyle = lin(c, 0, -23, 0, 23, [0, '#7c9ccc'], [1, '#dce8f8']); c.fillRect(-26, -26, 52, 52); g.R(-13, -17, 26, 36, M.dark, { rad: 0.8, lw: 1.3 }); g.R(-10.4, -14.4, 20.8, 33, M.wood, { rad: 0.6, lw: 1 }); for (const x of [-4, 3.4]) g.L([[x, -14], [x, 18]], alpha('#2c1608', 0.6), 0.8); g.E(7, 3, 1.7, 1.9, M.brass, { lw: 0.8 }); g.S([[-17, -15], [-15, -20], [0, -23], [15, -20], [17, -15], [8, -16.4], [0, -14.6], [-9, -16.4]], ['#ffffff', '#f4f8fd', '#b8cce6'], { lw: 1 });
    g.S([[-28, 28], [-28, 9], [-14, 6], [-4, 11], [6, 9], [16, 3], [28, 7], [28, 28]], ['#ffffff', '#eef4fc', '#a8c0e0'], { lw: 1.1 }); for (const [x, y, r] of [[-19, -9, 2.2], [19, -7, 2.4], [-17, 1, 1.6], [18, 16, 1.8], [-6, 17, 1.6]]) flake(g, x, y, r); }),
  // 夜中の 薬: 点線の びん（無い 物）と 月
  empty: talk(ROSE, 'norm', (g) => { const c = g.c; c.fillStyle = lin(c, 0, -23, 0, 23, [0, '#1c2858'], [1, '#4c5c98']); c.fillRect(-26, -26, 52, 52); g.glow(-11, -12, 12, '#fff0b0', 0.5); c.save(); c.beginPath(); c.arc(-11, -12, 5.6, 0, TAU); c.fillStyle = '#ffe9a4'; c.fill(); c.beginPath(); c.arc(-8.4, -13.6, 5, 0, TAU); c.fillStyle = '#2c3870'; c.fill(); c.restore();
    for (const [x, y] of [[13, -15], [17, -5], [-17, 3], [-14, 14]]) g.E(x, y, 0.8, 0.8, '#ffffff', { lw: 0 }); c.save(); c.setLineDash([3, 2.4]); c.lineWidth = 1.7; c.lineCap = 'butt'; c.strokeStyle = '#ffffff'; c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.moveTo(0, -9); c.lineTo(8, -9); c.lineTo(8, -4); c.quadraticCurveTo(14, -1, 14, 4); c.lineTo(14, 16); c.lineTo(-6, 16); c.lineTo(-6, 4); c.quadraticCurveTo(-6, -1, 0, -4); c.closePath(); c.fill(); c.stroke(); c.strokeRect(-1.4, -14, 10.8, 4.6); c.restore(); }, ['#5c6cac', '#34427c', '#1c2650']),
  // 消えた 灯り: 夜の 窓と、けむりの のこる ランプ
  light: talk(JONAS, 'worry', (g) => { const c = g.c; c.fillStyle = '#5c3c24'; c.fillRect(-26, -26, 52, 52); for (let y = -22; y < 26; y += 8) g.L([[-26, y], [26, y]], alpha('#2c1608', 0.6), 1); g.R(-16, -18, 32, 32, M.dark, { rad: 0.8, lw: 1.3 }); c.fillStyle = lin(c, 0, -16, 0, 12, [0, '#0c1230'], [1, '#26305c']); c.fillRect(-13.6, -15.6, 27.2, 27.2); g.R(-0.8, -15.6, 1.6, 27, M.dark, { rad: 0, lw: 0.6 }); g.R(-19, 12.4, 38, 4.4, M.wood, { rad: 0.8, lw: 1.1 }); g.at(0, 13, 0, 0.5, () => hexLamp(g, {}));
    for (const [w, a] of [[2.6, 0.3], [1.3, 0.85]]) g.L([[0, -9], [-4, -12.4], [2.6, -15.4], [-1.4, -19], [2, -22]], `rgba(232,238,255,${a})`, w, { s: 1 }); g.S([[-20, 14], [-14, 11], [-6, 13], [-8, 15.4], [-19, 16]], '#eef4fc', { lw: 0.8 }); }),
  // 左の 耳
  ear: talk(VIKTOR, 'worry', (g) => { g.c.fillStyle = '#f3d3b4'; g.c.fillRect(-26, -26, 52, 52); for (const [x, y, a] of [[-15, -20, 0.5], [-18, -10, 0.2], [-19, 1, -0.1], [-17, 12, -0.4]]) g.at(x, y, a, 1, () => g.S([[9, -5], [2, -7], [-8, -3], [-13, 4], [-6, 3], [2, 5], [9, 3]], WH, { lw: 0.9 }));
    g.S([[-7, -8], [-5, -16], [3, -19], [12, -15], [15, -5], [12, 5], [6, 11], [2, 17], [-4, 17], [-7, 11], [-6, 2]], SKG, { lw: 1.6 }); const L = mixC(SKG[2], '#40181c', 0.35); g.L([[-3, -7], [-1, -13], [5, -14.6], [10, -10], [10.4, -3], [7, 4], [2, 9]], L, 1.5, { s: 1 }); g.L([[-1, -5], [4, -8], [6, -3], [2, 1], [1, 6]], L, 1.3, { s: 1 }); g.S([[-3.6, -1], [0.6, -2], [1, 3], [-2.6, 5]], L, { lw: 0 }); g.L([[-1, 13.6], [1.4, 12.6]], '#fff0e0', 1.4, { s: 1 }); }, ['#f8dcc0', '#f3d3b4', '#c89878']),
  // しばらくの 間: 砂時計
  awhile: talk(ELSA, 'norm', (g) => { g.E(0, 17, 14, 2.6, 'rgba(60,40,40,0.24)', { lw: 0 }); for (const d of [-1, 1]) g.R(d * 10.4 - 1.1, -15, 2.2, 30, M.brass, { rad: 0.5, lw: 0.9 }); g.S([[-8, -14], [8, -14], [7.6, -7], [1.4, 0], [7.6, 7], [8, 14], [-8, 14], [-7.6, 7], [-1.4, 0], [-7.6, -7]], ['#ffffff', '#dcecf6', '#a0bcd0'], { lw: 1.2 }); g.S([[-5.4, -6.4], [5.4, -6.4], [1, -0.8], [-1, -0.8]], ['#ffd890', '#e8a84c', '#b87828'], { lw: 0.7 }); g.L([[0, -1], [0, 8]], '#e0a044', 1.2); g.S([[-6.6, 13.6], [-4, 9.6], [0, 6.6], [4, 9.6], [6.6, 13.6]], ['#ffd890', '#e8a84c', '#b87828'], { lw: 0.7 }); g.L([[-5, -11], [-4.4, -7]], '#ffffff', 1.1); for (const y of [-17.4, 13.6]) g.R(-13, y, 26, 3.8, M.wood, { rad: 1, lw: 1.1 }); }),
};
Object.assign(CLUES, TALK);
export const CLUE_IDS = Object.keys(CLUES);

// ───── 一覧の 小さい 絵 ─────
export const CARD2 = {
  // 前: 赤い 帽子だけを 大きく（姿の 札と 見分ける）／ 後: 左の 耳の 上の あざ
  wound: [(f) => ({ paint(g) { fireBack(g, f); g.at(0, 39, 0, 2, () => gusHead(g, 'sleep', { t: 0, hat: 1 })); vig(g, f, 0.4); } }),
    (f) => ({ paint(g) { fireBack(g, f); g.at(24, 41, 0, 2.3, () => sleeper(g, { wound: 1, extra: () => { for (const [x, y, r, a] of [[19, -7, 1.2, 0.4], [22, -1, 1, 2], [18.4, -16, 1, 1]]) shard(g, x, y, r, a); } })); g.at(f.x1 - 25, 26, -0.08, 0.96, () => hatOpen(g)); vig(g, f, 0.4); } })],
  // 前: 土の こぼれた 植木鉢 ／ 後: 包帯の 中の 割れた ランプと、底の 印
  lamp: [(f) => ({ paint(g) { green(g, f); boards(g, f, 20); pot(g, f.x0 + 14, 27, 1.1, 1); pot(g, f.x1 - 12, 27, 1.1, 3); soil(g, 12, 41, 1.4); pot(g, 0, 41, 1.75, 2); vig(g, f, 0.4); } }), CLUES.lamp[2]],
};
export function drawCard(ctx, id, w, h, done = 0) { const l = CARD2[id], n = done ? 1 : 0; if (!l) return drawClue(ctx, id, w, h, 0); stage(ctx, `k:${id}${n}`, w, h, l[n], 0); }

// ───── 推理ショーの 人 ─────
const POSE = { [ROSE]: { ...WET[ROSE], arms: [[[-25, 37], [-32, 56], [-6, 56]], [[25, 37], [32, 56], [6, 58]]] }, [JONAS]: { arms: [[[-25, 37], [-34, 54], [8, 50]], [[25, 37], [34, 54], [-6, 55]]] }, [VIKTOR]: { dry: 1 }, [ELSA]: { dry: 1, arms: [[[-25, 37], [-30, 58], [-3, 66]], [[25, 37], [30, 58], [3, 68]]] } }, FACE = { [ROSE]: 'worry', [VIKTOR]: 'worry' }, TALLU = 194;
export function drawCast(ctx, ids, w, h, { focus = '', mood = 'norm' } = {}) {
  const big = POSE[focus] ? focus : '', l = ids.filter((i) => i !== big && POSE[i]), n = l.length; if (!n && !big) return;
  stage(ctx, `cast:${ids}:${big}:${big ? mood : ''}`, w, h, (f) => ({ paint(g) {
    // 1人の せたけは 約 194（足もと 0）
    const one = (id, x, y, k, o = {}) => { const q = g.lw0; g.E(x, y, 27 * k, 5 * k, 'rgba(8,4,16,0.4)', { lw: 0 }); g.lw0 = max(q, 0.6); g.at(x, y, 0, k, () => whole(g, id, FACE[id] || 'norm', { ...POSE[id], ...o })); g.lw0 = q; };
    if (!big) { const s = min(f.w / n, f.h * 0.42), k = min(s / 67, f.h / 130), y = max(f.y1 - 5, f.y0 + 5 + TALLU * k); l.forEach((id, i) => one(id, (i - (n - 1) / 2) * s, y, k)); return; } // はばに 合わせ、入らない 分は 足もとが 下へ かくれる
    const B = min(f.w, f.h) / 100 * (f.wide ? 0.82 : 0.74), side = f.w / 2 - 24 * B, half = Math.ceil(n / 2);
    for (const [d, P] of [[-1, l.slice(0, half)], [1, l.slice(half)]]) { const s = side / max(1, half), k = min(s / 66, f.h / 260); P.forEach((id, i) => one(id, d * (f.w / 2 - s * ((d < 0 ? i : P.length - 1 - i) + 0.5)), f.y1 - 4, k, { turn: -d * 4 })); } // 横の 人は、話す 人の 方を 見る
    g.at(0, f.y1 - 54 * B, 0, B, () => bust(g, big, mood, WET[big] ? { ...WET[big], dry: mood !== 'worry' } : {}));
  } }), 0);
}
void sin;
