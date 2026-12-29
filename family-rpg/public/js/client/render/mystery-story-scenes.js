// 名探偵「1本の物語」の 場面の 絵。drawPic(ctx, id, w, h, ms, { pad 下の 文の 窓の 高さ, tags 右・左の 札 })
import { M, LINE, TAU, alpha, mixC, rnd, K3, lin, mix, sm, cl, cos, sin, max, min, abs, PI, floor, stage, part, putPart, vig, tint, snowfall, bust, whole, arm, hand, hexLamp, lampGlow, redHat, swallow, text, penned, PEOPLE, HAT } from './mystery-story-kit.js';
import { gus, gusBody, gusHead, SKG, KNIT } from './mystery-story-gus.js';
import { logs, planks, win, rope, candle, flame, bowl, spoon, bread, chairBack, wingChair, wing, WOODW, LEATH } from './mystery-story-set.js';
import { PICS2 } from './mystery-story-scenes2.js';
import { PICS3 } from './mystery-story-scenes3.js';
import { mysSpec } from './mystery-props.js';
const prop = (g, n, x, y, k, st = '', a = 0) => { const s = mysSpec(n); if (s) g.at(x, y, 0, k, () => s[3](g, st, a)); };
// 夕食の 席の 場所（x は f.sp で 広がる）。グスタフの 右（画面の 左）に ヴィクトル。左（画面の 右）は 空いた いす・ロザリー・エルザ・ヨナス
const SEAT = (f) => { const q = 1 + (f.sp - 1) * 0.55; return { q, vic: -36 * q, gus: -10.5 * q, gap: 10 * q, elsa: 32.6 * q, jon: 35.4 * q }; };
export const tag = (g, s, x, y) => { g.R(x - 9, y - 4, 18, 8, ['#2c3c78', '#1c2858', '#101838'], { rad: 2, lw: 1.4, line: '#ffe08a' }); text(g, s, x, y + 0.3, 4.6, '#ffffff'); };
export function hallBack(g, f, o = {}) {
  logs(g, f.x0, f.y0, f.x1, 34, 9.4, { seed: 7 }); planks(g, f.x0, 34, f.x1, f.y1); const c = g.c, S = SEAT(f), wx = -20 * S.q; g.glow(0, -10, 80, '#ffc070', 0.34, 60);
  const gl = win(g, wx, -35, 24, 21, { lamp: !o.noLamp, lk: 0.36, lx: 0 }); rope(g, f.wide ? -58 * S.q * 0.72 : -45, f.y0, -30, 8); if (f.wide) { prop(g, 'fireplace', f.x0 + 34, 34, 1.5); prop(g, 'stones', f.x1 - 26, 34, 1.2); }
  // 戸（ヨナスの うしろ）
  const dx = S.jon + (f.wide ? 8 : 3); g.R(dx - 13, -52, 27, 90, M.dark, { rad: 1, lw: 1.2 }); g.R(dx - 10.6, -49, 22, 90, WOODW, { rad: 0.6, lw: 1 }); g.grain(dx - 10.6, -49, 22, 90, '#2c1608', 5, 3, true); for (const y of [-42, -18]) g.R(dx - 10.6, y, 22, 2.4, M.iron, { rad: 0.4, lw: 0.7 }); void c; return { S, gl, wx };
}
export function table(g, f, S, y = 17) {
  const c = g.c, L = max(f.x0 - 4, -62 * S.q), R = min(f.x1 + 4, 62 * S.q); g.P([[L + 9, y - 3], [R - 9, y - 3], [R, y + 17], [L, y + 17]], ['#fffaf0', '#f0e2cc', '#d4bc9c'], { lw: 1.2 }); g.P([[L, y + 17], [R, y + 17], [R - 1, f.y1 + 4], [L + 1, f.y1 + 4]], ['#f4e6d0', '#d8c0a0', '#8c6c58'], { lw: 1 }); // 白い 布
  g.clip((q) => q.rect(L, y + 17, R - L, f.y1), () => { for (let x = L; x < R; x += 9) { c.fillStyle = lin(c, x, 0, x + 9, 0, [0, 'rgba(120,80,60,0.28)'], [0.5, 'rgba(255,255,255,0.2)'], [1, 'rgba(120,80,60,0.28)']); c.fillRect(x, y + 17, 9, f.y1); } c.fillStyle = '#a83840'; c.fillRect(L, y + 22, R - L, 2.6); for (let x = L; x < R; x += 5) g.P([[x, y + 28.4], [x + 2.5, y + 25.8], [x + 5, y + 28.4], [x + 2.5, y + 31]], '#a83840', { lw: 0 }); }); g.glow(0, y + 6, 46, '#ffe0a0', 0.4, 12);
}
// o: vicLean 右の 耳もとへ・mute 声が 聞こえない（左の 人は 口だけ）・gusMood
function dinner(f, o = {}) {
  const Y = 17, k = 0.4, by = Y - 66 * k + 3; let S, gl; return {
    paint(g) {
      ({ S, gl } = hallBack(g, f, {}));
      const at = (x, y, s, fn) => g.at(x, y, 0, s, fn);
      // ヨナス（うしろに 立つ。上着から 赤い 毛糸が 1本）
      at(S.jon, by - 21, 0.35, () => { bust(g, 'c1_2', o.jon || 'norm', { turn: -4, dry: 1 }); if (o.mute) { for (const [q, k] of [[LINE, 1.7], ['#e8402c', 1.1]]) g.L([[14, 58], [16, 64], [13, 70], [17, 77]], q, k, { s: 1 }); return; } const Y0 = [[23, 34], [26, 40], [21.4, 45], [27, 50], [23, 56], [27, 62], [24, 68]]; g.L(Y0, LINE, 3.6, { s: 1 }); g.L(Y0, '#ff4830', 2.2, { s: 1 }); g.E(23, 33.6, 2, 1.7, LINE, { lw: 0 }); g.E(23, 33.6, 1.3, 1.1, '#ff4830', { lw: 0 }); }); // むねの 毛糸（座席の 1まい）
      // グスタフの 大きな いすと、左の 空いた いす
      chairBack(g, S.gus, Y, 30, 36, { crest: 1 });
      // ロザリー（グスタフの 左に 立って、皿を 置く）
      at(S.gap + 2, by - 11, 0.41, () => bust(g, 'c1_1', o.ros || 'norm', { turn: -4.4, wet: 0 }));
      g.R(S.gap - 10, Y - 14, 25, 18, K3('#5c8c54'), { rad: 3, lw: 0 }); g.S([[S.gap - 5, Y - 16], [S.gap + 9, Y - 16], [S.gap + 10, Y + 4], [S.gap - 6, Y + 4]], M.cloth, { lw: 0.8 });
      chairBack(g, S.gap + 3.4, Y + 1, 19, 17, { pad: 1 });
      // ヴィクトル（右どなり）
      if (!o.lean) chairBack(g, S.vic, Y, 22, 24); at(o.lean ? S.vic + 9 : S.vic, by + 2, 0.4, () => bust(g, 'c1_3', o.vic || 'smile', { turn: 4.4, tilt: o.lean ? 0.16 : 0.03, dry: 1 }));
      at(S.gus, by - 1.6, 0.47, () => gus(g, o.gus || 'norm', { t: o.t ?? 0.25, look: o.look || [0, 1.1] }));
      // エルザ（離れて すわる）
      chairBack(g, S.elsa, Y, 21, 22); at(S.elsa, by + 4, 0.38, () => bust(g, 'c1_4', o.elsa || 'norm', { turn: -4.4, dry: 1 }));
      table(g, f, S, Y);
      // うで: グスタフの さじ・ロザリーの 皿・エルザの 止まった さじ・ヴィクトルの 手
      g.lw0 *= 0.9; const bs = 1.05; bowl(g, S.vic + 1, Y + 6, bs); bowl(g, S.gus - 1, Y + 7, bs * 1.1); bowl(g, S.elsa - 1, Y + 6, bs); spoon(g, S.elsa - 6, Y + 0.6, -0.35, 0.9); arm(g, [[S.elsa + 9, Y - 6], [S.elsa + 11, Y + 6], [S.elsa + 5.4, Y - 1.4]], K3('#5c7c9c'), PEOPLE.c1_4.skin, { w: 4, h: 0.46 });
      if (!o.lean) { spoon(g, S.gus - 6.4, Y - 1.4, 0.5, 0.95); arm(g, [[S.gus - 14, Y - 4], [S.gus - 14.4, Y + 7], [S.gus - 3.6, Y + 1.6]], KNIT, SKG, { w: 5.2, h: 0.62 }); }
      arm(g, [[S.vic + 9, Y - 5], [S.vic + 10, Y + 8], [S.vic + 4, Y + 9.6]], K3('#8c2440'), PEOPLE.c1_3.skin, { w: 4.4, h: 0.5 });
      const px = S.gus + 9.4; g.E(px, Y + 3.6, 7.4, 2.7, ['#ffffff', '#eceaf2', '#a8a2b8'], { lw: 0.9 }); g.E(px, Y + 3, 5.2, 1.7, ['#dcd8e6', '#f6f4fa', '#ffffff'], { lw: 0.5 }); for (const [a, b, r, m] of [[-2, 0.4, 2, K3('#b86c34')], [1.6, 0.8, 1.7, K3('#b86c34')], [0, -0.6, 1.8, K3('#c87c3c')], [3, -0.2, 0.9, K3('#6ca048')], [-3.8, 1.2, 0.8, K3('#e88034')]]) g.E(px + a, Y + 2 + b, r, r * 0.76, m, { lw: 0.6 }); // 自信作の 煮こみ
      arm(g, [[S.gap - 4, Y - 14], [S.gap - 5, Y - 3], [px + 9.4, Y + 1.4]], K3('#5c8c54'), PEOPLE.c1_1.skin, { w: 4.6, h: 0.5 });
      bread(g, -20 * S.q, Y + 12.4, 0.8); candle(g, S.gap + 7 * S.q, Y + 13, 0.86); if (f.wide) { candle(g, -52 * S.q, Y + 10, 0.86); bowl(g, 54 * S.q, Y + 9, bs, { empty: 1 }); }
      if (o.shade) { const c = g.c, X = S.gus + 6; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = lin(c, X - 6, 0, X + 8, 0, [0, 'rgba(128,128,128,0)'], [1, 'rgba(128,128,128,0.85)']); c.fillRect(X - 6, f.y0, f.x1 - X + 8, f.h); c.globalCompositeOperation = 'multiply'; c.fillStyle = lin(c, X - 6, 0, X + 8, 0, [0, 'rgba(120,136,200,0)'], [1, 'rgba(120,136,200,0.75)']); c.fillRect(X - 6, f.y0, f.x1 - X + 8, f.h); c.restore(); }
      vig(g, f, 0.62, '30,10,16');
    },
    tick(g, s) {
      const c = g.c; g.clip((q) => q.rect(gl[0], gl[1], gl[2] - gl[0], gl[3] - gl[1] - 1), () => { snowfall(g, { x0: gl[0], y0: gl[1], x1: gl[2], y1: gl[3] }, s, 46, { wind: 34, fall: 13, streak: 1, size: 0.5, a: 0.7 }); }); lampGlow(g, -20 * S.q, -29, 26, 0.95 + sin(s * 7) * 0.05); g.at(-20 * S.q, -29, 0, 0.36, () => g.fire(0, 6, 1.25, (s * 0.8) % 1));
      flame(g, S.gap + 7 * S.q, Y + 13 - 11.4, 0.86, s); if (f.wide) flame(g, -52 * S.q, Y + 10 - 11.4, 0.86, s + 3);
      if (!o.mute) for (const x of [S.vic + 1, S.gus - 1, S.elsa - 1]) for (let i = 0; i < 2; i++) { const t = (s * 0.3 + i * 0.5 + x * 0.013) % 1; c.globalAlpha = sin(t * PI) * 0.3; g.L([[x - 1 + i * 2, Y + 4 - t * 9], [x + sin(s + i) - 1 + i * 2, Y + 1 - t * 9], [x - 1 + i * 2.4, Y - 2 - t * 9]], '#ffffff', 0.8, { s: 1 }); c.globalAlpha = 1; }
      o.over?.(g, s, S, f, Y);
      if (o.tags) { tag(g, '右', S.vic + 2, Y + 27); tag(g, '左', S.gap + 6, Y + 27); }
    } };
}
export const dinnerDef = dinner;
export const PICS = { dinner: (f, o) => dinner(f, o), ...PICS2, ...PICS3 };
export const PIC_IDS = Object.keys(PICS);
export function drawPic(ctx, id, w, h, ms = 0, o = {}) { const n = PICS[id] ? id : 'dinner', pad = o.pad ?? (h > 260 ? min(150, h * (h > w ? 0.27 : 0.385)) : 0); stage(ctx, `p:${n}${o.tags ? 't' : ''}`, w, h, (f) => PICS[n](f, o), ms, pad); }
void TAU; void mixC; void rnd; void mix; void sm; void cl; void cos; void abs; void floor; void part; void putPart; void tint; void whole; void hand; void hexLamp; void redHat; void swallow; void penned; void HAT; void gusBody; void gusHead; void planks; void wingChair; void wing; void LEATH;
