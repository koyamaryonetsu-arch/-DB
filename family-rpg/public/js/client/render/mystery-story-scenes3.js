// 名探偵「1本の物語」の 場面の 絵 その3（mystery-story-scenes.js から 読む）
//   hallam 朝の 広間（火は 消えかけ・食卓は 空・4人が 離れて 立つ）／ alone 犯人が 分かった 時の 静かな 絵 ／ fin 「おわり」の 1まい
import { M, LINE, TAU, alpha, rnd, K3, lin, sin, PI, vig, tint, snowfall, hexLamp, lampGlow, text, PEN } from './mystery-story-kit.js';
import { logs, planks, win, rope, candle, chairBack, WOODW } from './mystery-story-set.js';
import { ember, prop } from './mystery-story-rooms.js';
import { pine, stand, stoneG, flowersB } from './mystery-story-scenes2.js';
const glassOf = (g, b, fn) => g.clip((q) => q.rect(b[0], b[1], b[2] - b[0], b[3] - b[1] - 1), fn);
const SNOW = ['#dce8ff', '#9cb4e4', '#5c74b4'];
// 鐘（(x, y) は つるした 所。a ゆれ）
const bell = (g, x, y, k, a = 0) => g.at(x, y, a, k, () => { g.E(0, 11.6, 1.7, 1.7, M.iron, { lw: 0.8 }); g.S([[-7.4, 10], [-5.4, 6], [-4.8, 1], [0, -2], [4.8, 1], [5.4, 6], [7.4, 10], [0, 11.4]], M.gold, { lw: 1.1 }); g.S([[-3.6, 2], [-2, 0], [-2, 7], [-4, 8]], 'rgba(255,255,255,0.6)', { lw: 0 }); });
export const PICS3 = {
  hallam: (f) => { const w = f.wide, fx = w ? -6 : 0, wx = w ? 74 : 38; let b; return { paint(g) {
    logs(g, f.x0, f.y0, f.x1, 24, 9.4, { seed: 7, dim: 0.12 }); planks(g, f.x0, 24, f.x1, f.y1, { dim: 0.1 }); g.R(f.x0 - 2, f.y0 - 2, f.w + 4, 8, M.dark, { rad: 0, lw: 1.2 }); for (let x = f.x0 + 12; x < f.x1; x += 30) g.P([[x - 4, f.y0 + 6], [x + 4, f.y0 + 6], [x + 3, f.y0 + 11], [x - 3, f.y0 + 11]], M.dark, { lw: 1 });
    b = win(g, wx, -26, w ? 36 : 19, 25, { day: 1, snow: 0.4 }); ember(g, fx, 27, w ? 1.75 : 1.5); rope(g, w ? 42 : -40, f.y0, -16, 13); if (w) { prop(g, 'shelf', -112, 28, 1.6); prop(g, 'stones', -62, 28, 1.2); prop(g, 'door1', 122, 28, 1.6); }
    g.E(0, 45, w ? 118 : 60, 14, K3('#3c5c8c'), { lw: 1 }); g.E(0, 45, w ? 110 : 55, 12, null, { line: '#f0c878', lw: 1.4 });
    // 横を 向けた ままの グスタフの いすと、かたづいた 食卓
    if (w) chairBack(g, 0, 44, 20, 17, { crest: 1 }); g.R(-1.8, 52, 3.6, 14, M.dark, { rad: 0.6, lw: 1 }); g.E(0, 50, 17, 5.4, M.dark, { lw: 1.1 }); g.E(0, 48, 17, 5.4, ['#fffaf0', '#f0e2cc', '#d4bc9c'], { lw: 1.1 }); g.E(0, 48, 14, 4.1, null, { line: '#a83840', lw: 1.1 }); candle(g, 0, 48.4, 0.62);
    tint(g, f, '#8ca0cc', 'multiply', 0.42); { const c = g.c; c.save(); c.globalCompositeOperation = 'lighter'; g.glow(wx, -22, 56, '#a8c8f4', 0.3); g.glow(fx, 24, 16, '#ff7030', 0.14); c.restore(); }
    const q = w ? 1.9 : 1, L = [['c1_3', 'worry', -36, 50, { turn: 4, dry: 1 }], ['c1_1', 'worry', w ? -21 : -17.5, 41, { turn: 4, wet: 1, dry: 1, arms: [[[-25, 37], [-32, 56], [-6, 56]], [[25, 37], [32, 56], [6, 58]]] }], ['c1_2', 'norm', w ? 21 : 17.5, 41, { turn: -4, arms: [[[-25, 37], [-34, 54], [8, 50]], [[25, 37], [34, 54], [-6, 55]]] }], ['c1_4', 'norm', 36, 50, { turn: -3, dry: 1, arms: [[[-25, 37], [-30, 58], [-3, 66]], [[25, 37], [30, 58], [3, 68]]] }]];
    L.sort((a, d) => a[3] - d[3]).forEach(([id, m, x, y, o]) => stand(g, id, x * q, y, 0.42, m, o)); vig(g, f, 0.56, '10,10,34');
  }, tick(g, s) { g.clip((q) => { q.rect(b[0], b[1], b[2] - b[0], -25 - b[1]); if (w) q.rect(79, -25, b[2] - 79, b[3] + 24); }, () => snowfall(g, { x0: b[0], y0: b[1], x1: b[2], y1: b[3] }, s, w ? 44 : 26, { wind: 26, fall: 12, streak: 1, size: 0.55, a: 0.85 })); const a = 0.24 + sin(s * 1.7) * 0.12 + sin(s * 3.1) * 0.08; g.c.save(); g.c.globalCompositeOperation = 'lighter'; g.glow(fx, 23, 9, '#ff6a28', a); g.c.restore(); } }; },
  // 光も 音も 無い 1まい: 暗い 広間に、目を ふせて 立つ エルザ。窓の 雪だけが 動く
  alone: (f) => { const w = f.wide, wx = w ? -34 : -22, ex = w ? 16 : 13; let b; return { paint(g) {
    const c = g.c; logs(g, f.x0, f.y0, f.x1, 30, 9.4, { seed: 7, dim: 0.2 }); planks(g, f.x0, 30, f.x1, f.y1, { dim: 0.2 }); b = win(g, wx, -18, w ? 44 : 34, 38, { day: 1, snow: 0.34 }); if (w) { rope(g, 62, f.y0, -20, 14); chairBack(g, 98, 38, 20, 26, { crest: 1 }); } tint(g, f, '#38447c', 'multiply', 0.82);
    c.save(); c.globalCompositeOperation = 'lighter'; g.glow(wx, -16, 52, '#7c9cdc', 0.3); c.fillStyle = lin(c, 0, -20, 0, 60, [0, 'rgba(130,165,230,0.32)'], [1, 'rgba(130,165,230,0)']); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[2], b[1]); c.lineTo(b[2] + 46, 62); c.lineTo(b[0] + 26, 62); c.fill(); c.restore(); // 窓からの 青い 光
    g.S([[ex - 7, 47], [ex + 8, 47], [ex + 50, 60], [ex + 44, 65], [ex + 18, 60]], 'rgba(6,5,12,0.55)', { lw: 0 }); stand(g, 'c1_4', ex, 48, 0.53, 'norm', { turn: -4, dry: 1, blink: 1, tilt: -0.1, arms: [[[-25, 37], [-30, 58], [-3, 66]], [[25, 37], [30, 58], [3, 68]]] });
    vig(g, f, 0.82, '4,5,22');
  }, tick(g, s) { glassOf(g, b, () => snowfall(g, { x0: b[0], y0: b[1], x1: b[2], y1: b[3] }, s, 34, { wind: 2, fall: 4, size: 0.7, a: 0.8 })); } }; },
  // 夜の 白峰荘。窓辺に ランプ、屋根に 鐘、戸は 開いて いる。手前に 2つの 墓と、その 間の ランプ
  fin: (f) => { const w = f.wide, hx = w ? 14 : 8, k = 0.92, by = 32, gy = w ? 45 : 46, gx = w ? -62 : -27, H = (x, y) => [hx + x * k, by + y * k], bp = H(0, -51), lp = H(-13, -7); return { paint(g) {
    const c = g.c; c.fillStyle = lin(c, 0, f.y0, 0, 20, [0, '#0a1034'], [0.6, '#24346c'], [1, '#4c60a0']); c.fillRect(f.x0 - 1, f.y0 - 1, f.w + 2, f.h + 2); const r = rnd(12); for (let i = 0; i < (w ? 90 : 56); i++) g.E(f.x0 + r() * f.w, f.y0 + r() * 52, 0.25 + r() * 0.5, 0.25 + r() * 0.5, alpha('#ffffff', 0.35 + r() * 0.6), { lw: 0 });
    g.S([[f.x0 - 5, 12], [f.x0 + f.w * 0.14, -10], [f.x0 + f.w * 0.3, 4], [f.x0 + f.w * 0.52, -16], [f.x0 + f.w * 0.76, 2], [f.x0 + f.w * 0.9, -9], [f.x1 + 5, 4], [f.x1 + 5, 30], [f.x0 - 5, 30]], ['#7c94cc', '#4c64a4', '#34488c'], { lw: 0 }); for (let i = 0, n = w ? 15 : 8; i < n; i++) pine(g, f.x0 + (i + 0.5) * f.w / n, 18 + (i % 3) * 1.6, 0.5 + (i % 2) * 0.1, 0, 0);
    g.S([[f.x0 - 6, 24], [f.x0 + f.w * 0.25, 19], [f.x0 + f.w * 0.6, 22], [f.x1 + 6, 18], [f.x1 + 160, 44], [f.x1 + 160, f.y1 + 200], [f.x0 - 160, f.y1 + 200], [f.x0 - 160, 44]], SNOW, { lw: 0 });
    g.at(hx, by, 0, k, () => {
      g.E(0, 1, 38, 5, 'rgba(20,30,80,0.45)', { lw: 0 }); g.R(17, -50, 8, 22, M.stone, { rad: 0.6, lw: 1 }); g.S([[15.6, -50], [21, -53.6], [26.4, -50], [21, -48.6]], ['#ffffff', '#dce8fa', '#a4b8dc'], { lw: 0.8 }); // えんとつ
      g.P([[-28, 0], [-28, -22], [0, -42], [28, -22], [28, 0]], WOODW, { lw: 1.3 }); g.clip((q) => { q.moveTo(-27.6, -0.4); q.lineTo(-27.6, -22); q.lineTo(0, -41.6); q.lineTo(27.6, -22); q.lineTo(27.6, -0.4); q.closePath(); }, () => { logs(g, -30, -44, 30, 0, 5.4, { seed: 4 }); g.P([[-30, -46], [30, -46], [30, 2], [-30, 2]], 'rgba(40,48,120,0.42)', { lw: 0 }); g.glow(-13, -8, 22, '#ffb050', 0.55); g.glow(12, -6, 20, '#ffb050', 0.45); });
      for (const d of [-1, 1]) g.P([[0, -49], [d * 36, -23], [d * 33.6, -17.4], [0, -42]], M.dark, { lw: 1.2 }); g.S([[0, -56], [10, -48], [38, -26], [39, -21], [34, -22], [0, -46], [-34, -22], [-39, -21], [-38, -26], [-10, -48]], ['#ffffff', '#d4e2fa', '#8ca4d8'], { lw: 1.1 }); for (const [x, l] of [[-31, 4], [-25, 2.6], [27, 3], [33, 4.4]]) g.P([[x - 1, -20.4], [x + 1, -20.4], [x, -20 + l]], M.ice, { lw: 0.5 });
      // 鐘の やぐら
      for (const d of [-1, 1]) g.R(d * 8.6 - 1, -67, 2, 17, M.wood, { rad: 0.3, lw: 0.9 }); g.S([[-11, -47], [0, -53], [11, -47], [7, -45], [-7, -45]], ['#ffffff', '#d4e2fa', '#8ca4d8'], { lw: 0.8 }); g.P([[-13, -66], [0, -74], [13, -66]], M.dark, { lw: 1.1 }); g.S([[-14, -66], [-8, -71.4], [0, -77], [8, -71.4], [14, -66], [7, -67.6], [0, -69.4], [-7, -67.6]], ['#ffffff', '#e4eefc', '#9cb2dc'], { lw: 0.9 });
      // 窓と ランプ
      g.R(-22, -17.6, 18, 15, M.dark, { rad: 0.6, lw: 1.1 }); c.fillStyle = lin(c, 0, -16, 0, -4, [0, '#ffcf70'], [1, '#fff0b8']); c.fillRect(-20.4, -16, 14.8, 11.8); g.R(-13.5, -16, 1, 11.8, M.dark, { rad: 0, lw: 0.4 }); g.R(-20.4, -11.4, 14.8, 0.9, M.dark, { rad: 0, lw: 0.4 }); g.at(-13, -3.4, 0, 0.27, () => hexLamp(g, { lit: 1 })); g.S([[-24, -2], [-20, -3.8], [-13, -3], [-6, -3.9], [-2, -2], [-4, -0.6], [-22, -0.6]], ['#ffffff', '#dce8fa', '#a4b8dc'], { lw: 0.7 });
      // 開いた 戸
      g.R(4, -23, 16, 23.4, M.dark, { rad: 0.6, lw: 1.1 }); c.fillStyle = lin(c, 0, -21, 0, 0, [0, '#ffc060'], [1, '#fff0bc']); c.fillRect(6, -21, 12, 21); g.P([[18, -21.4], [25, -23], [25, 2.6], [18, 0.2]], WOODW, { lw: 1 }); g.E(23.4, -9.6, 0.8, 1, M.brass, { lw: 0.5 });
    });
    c.save(); c.globalCompositeOperation = 'lighter'; const [dx, dy] = H(12, 0); c.fillStyle = lin(c, 0, dy, 0, dy + 24, [0, 'rgba(255,190,90,0.6)'], [1, 'rgba(255,180,90,0)']); c.beginPath(); c.moveTo(dx - 5.4, dy); c.lineTo(dx + 5.6, dy); c.lineTo(dx + 12, dy + 24); c.lineTo(dx - 16, dy + 24); c.fill(); g.glow(...lp, 30, '#ffb050', 0.36); c.restore();
    for (let i = 0; i < 7; i++) { const t = i / 6; g.E(dx + (i % 2 ? 1.5 : -1.5) * (0.6 + t) - t * t * 4, dy + 3 + t * 25, 0.9 + t * 0.9, 0.5 + t * 0.5, 'rgba(60,76,140,0.75)', { lw: 0 }); } // 戸口へ つづく 足あと
    if (w) { pine(g, f.x0 + 14, 50, 1.7); pine(g, f.x1 - 14, 48, 1.6); pine(g, f.x1 - 40, 38, 1.1); } else pine(g, f.x1 - 3, 48, 1.3);
    // 2つの 墓と 直した ランプ
    { const z = 0.5; for (const [d, n] of [[-1, 'エミル'], [1, 'グスタフ']]) { const X = gx + d * 12.5; stoneG(g, X, gy, z, n); g.S([[X - 7.6, gy - 13], [X - 5, gy - 17.4], [X, gy - 19.4], [X + 5, gy - 17.4], [X + 7.6, gy - 13], [X, gy - 16.6]], ['#ffffff', '#e8f0fd', '#a8bce4'], { lw: 0.7 }); } g.at(gx, gy + 1, 0, 0.36, () => hexLamp(g, { lit: 1 })); for (const d of [-1, 1]) flowersB(g, gx + d * 19, gy + 3.4, 0.36, 4); g.S([[gx - 24, gy + 4], [gx - 14, gy + 1.4], [gx - 3, gy + 3], [gx + 8, gy + 1.6], [gx + 23, gy + 4], [gx + 10, gy + 8], [gx - 12, gy + 8]], ['#e8f0ff', '#acc0ec', '#7c94cc'], { lw: 0 }); }
    vig(g, f, 0.5, '6,8,34');
    [...'おわり'].forEach((ch, i) => { const x = (w ? -88 : -33) + i * (w ? 19 : 12), y = w ? -26 : -40; g.glow(x, y, 11, '#ffd890', 0.16); text(g, ch, x, y, w ? 15 : 11, '#fff6dc', { font: PEN, edge: 'rgba(10,14,48,0.75)', ew: 2 }); });
  }, tick(g, s) {
    const c = g.c, Y = bp[1] - 13.2 * k, a = sin(s * 1.5) * 0.2; bell(g, bp[0], Y, 0.94 * k, a); g.L([[bp[0] - 8 * k, Y - 0.6], [bp[0] + 8 * k, Y - 0.6]], LINE, 1.3);
    for (const d of [0, PI]) { const t = ((s * 1.5 + d) / TAU) % 1; c.globalAlpha = (1 - t) * 0.45; for (const e of [0, PI]) { c.beginPath(); c.arc(bp[0], Y + 5, 11 + t * 17, e - 0.5, e + 0.5); c.strokeStyle = '#ffe6a0'; c.lineWidth = 0.9; c.stroke(); } } c.globalAlpha = 1; // 鐘の 音
    const [sx, sy] = H(21, -55); for (let i = 0; i < 5; i++) { const t = (s * 0.09 + i / 5) % 1; c.globalAlpha = sin(t * PI) * 0.26; g.E(sx + t * 9 + sin(s * 0.5 + i * 2) * 1.4, sy - t * 20, 2 + t * 4, 1.6 + t * 3, '#dce6ff', { lw: 0 }); } c.globalAlpha = 1;
    lampGlow(g, lp[0], lp[1], 11, 0.8 + sin(s * 6) * 0.08); lampGlow(g, gx, gy - 5, 12, 0.8 + sin(s * 7 + 2) * 0.08); snowfall(g, f, s, w ? 90 : 50, { wind: 1.4, fall: 4, size: 0.55, a: 0.8 });
  } }; },
};
