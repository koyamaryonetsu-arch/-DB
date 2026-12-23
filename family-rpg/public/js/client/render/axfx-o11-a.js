// 第137回 F（o11）: 幻の 大技 その1（百鬼夜行・国を動かす大会議・七つ玉のひらめき）。c の 時間は はなつ しゅんかんが 0
import { sprite, back, cut, dome, fanFx, bglow, stream, puffs, quakeFx, hitFx, toParty, nOf, footY, hash, rnd, lerp, TAU, bloom } from './axfx-o11-kit.js';
import { txt } from './axfx-o4-kit.js';
import { BALLS, BALL } from './axfx-o11-art-prop1.js';

// 敵が いる 時の まん中・足もと
const mid = (c) => ({ x: c.center.x, y: Math.min(c.H - 34, Math.max(64, c.center.y)) });

export const O11_A = {
  // 百鬼夜行・ばくりゅうは: 赤い 月の 夜 → 妖怪の 大行列が 前と うしろを ねり歩く → いっせいに とび上がって 風の うずに → 3本の 大きな 風の つめ → 風が ばらばらに 追い打ち
  ox_o11_hyakki: {
    charge: { color: '#b88aff', color2: '#8ae8ff' }, sfx: 'ax_o11_hyakki', allyFx: 'wind', rich: ['#ffffff', '#c8f4ff', '#b88aff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'yako');
      k.tint('#2a1060', { a: 0.16, life: c.len, fin: 200, fout: 360 });
      const row = (list, y, s, t0, behind) => list.forEach((n, i) => {
        const x0 = -28, sp = 0.36 * s, dl = t0 + i * 94, t1 = H - 330 + i * 12 - dl, fly = n === 'momen' || n === 'tengu', yy = fly ? y - 26 : y, x1 = x0 + sp * t1 + 60;
        sprite(c, `yk_${n}`, { keys: [[0, x0, yy], [t1, x1, yy, 1, 0, 1, 'lin'], [t1 + 260, lerp(x1, m.x, 0.8), 34 + (i % 3) * 8, 0.45, 5 + i, 0.9, 'in'], [t1 + 330, m.x, 30, 0.1, 9 + i, 0]], z: s, delay: dl, life: t1 + 335, fin: 60, fout: 60, behind, bob: fly ? 2.4 : 5 * s, bobMs: fly ? 160 : 95, ph: i * 1.3, squash: fly ? 0 : 0.06, sway: 0.07, swayMs: 95 });
      });
      row(['tengu', 'kabe', 'rokuro', 'oni', 'chochin', 'kappa'], 96, 0.82, 0, true);
      row(['momen', 'kitsune', 'kasa', 'neko', 'hitotsu', 'oni'], 114, 1.12, 90, false);
      // 人だま
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, col = ['blue', 'violet', 'red'][i % 3]; sprite(c, `tama_${col}`, { keys: [[0, -10 - i * 12, 40 + hash(i) * 50], [H - 330, 20 + i * 25, 30 + hash(i + 4) * 44, 1, 0, 1, 'lin'], [H - 60, m.x + Math.cos(a) * 20, 34 + Math.sin(a) * 10, 0.8, 0, 1, 'in'], [H, m.x + Math.cos(a) * 60, m.y + Math.sin(a) * 36, 1, 0, 1, 'out'], [H + 700, m.x + Math.cos(a + 1) * 120, m.y - 50 + Math.sin(a + 1) * 40, 0.7, 0, 0.8, 'out']], life: H + 760, fout: 260, glow: ['#5ac8ff', '#b06aff', '#ff7a3a'][i % 3], glowR: 14, bob: 3, bobMs: 120, ph: i, z: 1.2 }); }
      // 風の うず（妖怪が とけて いく）
      for (let j = 0; j < 3; j++) stream(c, Array.from({ length: 9 }, (_, i) => { const a = j * 2.1 + i * 0.95, r = 66 - i * 6; return [m.x + Math.cos(a) * r * 1.35, 36 + Math.sin(a) * r * 0.42]; }), { cols: ['#6a3ad8', '#a8c8ff', '#ffffff'], w: 5, grow: 330, tail: 150, life: 400, delay: H - 380 + j * 30, ease: 'in', a: 0.9 });
      bglow(c, m.x, 34, 60, '#b88aff', { delay: H - 340, life: 420 });
      // 風の つめ 3本
      for (let i = 0; i < 3; i++) { const ox = (i - 1) * 46; cut(c, m.x + ox - 62, -8, m.x + ox + 54, 134, { w: 11, bow: -20, col: ['#a07aff', '#6ae0ff', '#a07aff'][i], ink: '#2a1060', sweep: 130, hold: 150, life: 560, delay: H - 80 + i * 55 }); }
      quakeFx(c, m.x, 126, { col: '#c8b0ff', delay: H, h: 22, r: 150 });
      puffs(c, m.x, 116, { behind: true, v: 'dark', n: 9, r: 92, s: 1.2, delay: H + 10, sy: 0.2, life: 700, rise: 24 });
      k.speedLines(m.x, m.y, { color: '#d8f4ff', n: 22, r0: 40, r1: 190, delay: H - 20, life: 300 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 22, cols: ['#ffffff', '#c8f4ff', '#a07aff'], heavy: i === 0, n: 14 }); });
      // ばらばらの 追い打ち（数の 出る 間に 合わせる）
      for (let q = 1; q < 4; q++) { const t = c.targets[(q * 2 + 1) % c.n], s = q % 2 ? 1 : -1, d = H + q * 200; cut(c, t.x - 34 * s, t.y - 26, t.x + 34 * s, t.y + 22, { w: 5, bow: 9 * s, col: q % 2 ? '#6ae0ff' : '#c08aff', delay: d - 40, life: 300 }); fx.sparks(t.x, t.y, { colors: ['#ffffff', '#a8e8ff'], n: 7, speed: 120, delay: d, life: 340 }); }
      toParty(c, H + 420, ['#ffffff', '#ffd8a0', '#ff7a4a'], { x: m.x, y: 40 });
    },
  },
  // 国を動かす大会議: 大会議場 → 大臣が つぎつぎ 手を 上げる → 国の 地図が 光って うかぶ → 大きな 木づちが ドドン！ → 「OK」の はんこ と 書類
  ox_o11_kaigi: {
    charge: { color: '#ffd23a', color2: '#ffffff' }, sfx: 'ax_o11_kaigi', allyFx: 'up', rich: ['#ffffff', '#fff6b0', '#ffd23a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'hall');
      // 国の 地図（敵の うしろで うかぶ）
      sprite(c, 'landmap', { behind: true, keys: [[0, 128, 96, 0.2, 0, 0], [240, 128, 62, 2.0, 0, 1, 'back'], [H - 60, 128, 58, 2.15], [H + 60, 128, 58, 3, 0, 0, 'out']], delay: 160, life: H + 60, pulse: 0.02 });
      fanFx(c, 128, 60, { behind: true, color: '#8af0ff', a: 0.15, n: 16, r: 170, delay: 260, life: H - 200 });
      // 大臣たち（左右から 立ち上がって 手を 上げる）
      const P6 = [['min_c', 22, 0], ['min_a', 234, 1], ['min_b', 62, 2], ['min_d', 194, 3]];
      P6.forEach(([n, px, i]) => { const y = i > 1 ? 121 : 110, s = i > 1 ? 1.3 : 1.45, d = 60 + i * 95; sprite(c, n, { keys: [[0, px, 176, s], [170, px, y - 5, s, 0, 1, 'out'], [250, px, y, s], [H + 240, px, y, s], [H + 460, px, 182, s, 0, 1, 'in']], flip: px > 128, delay: d, life: H + 460 - d + 200, sway: 0.03, swayMs: 120, ph: i }); });
      if (c.fromAlly) ['サンセイ!', 'サンセイ!', 'ハイ!'].forEach((s, i) => txt(c, s, [46, 208, 72][i], [58, 54, 80][i], { size: 11, color: '#ffffff', ink: '#8a1a2a', delay: 240 + i * 130, life: 420, rot: [-0.12, 0.1, -0.06][i] }));
      // 木づち: 右上から ふりおろす
      sprite(c, 'gavel', { z: fx.tempo > 1.4 ? 0.72 : 1, keys: [[0, 224, -50, 1.7, 0.9], [170, 204, 20, 1.9, 1.15, 1, 'out'], [270, 200, 10, 1.95, 1.25], [380, m.x + 18, m.y - 4, 2.1, 0, 1, 'in'], [470, m.x + 22, m.y - 20, 2.05, 0.1, 1, 'out'], [640, 250, -70, 1.9, 0.8, 1, 'in']], delay: H - 380, life: 650, fin: 40, fout: 40, ghost: 2, ghostCol: '#ffe08a' });
      dome(c, m.x, 126, c.all ? 128 : 84, ['#ffb02a', '#ffe27a', '#ffffff'], { delay: H, life: 380, fout: 260, a: 0.75 });
      quakeFx(c, m.x, 126, { col: '#ffd870', delay: H, h: 20, r: 150 });
      bloom(c, m.x, m.y, H, '#ffe08a');
      txt(c, 'ドドン!!', m.x, 46, { size: 25, color: '#fff27a', ink: '#8a1a1a', delay: H, life: 420, rot: -0.06 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 21, heavy: i === 0, n: 14 }); sprite(c, 'seal', { keys: [[0, t.x + 12, t.y + 12, 3, -0.5, 0], [110, t.x + 12, t.y + 12, 0.92, -0.22, 1, 'in'], [150, t.x + 12, t.y + 12, 1.02, -0.22], [600, t.x + 12, t.y + 12, 1, -0.22]], delay: H + 300 + d * 2, life: 600, fin: 30, fout: 260 }); });
      // 書類が まう
      for (let i = 0; i < 14; i++) { const a = rnd(-2.7, -0.4), r = 60 + hash(i) * 80; sprite(c, 'paper', { keys: [[0, m.x, m.y - 10, 0.6, 0], [260, m.x + Math.cos(a) * r, m.y - 20 + Math.sin(a) * r * 0.7, 1.4, 2 * (i % 2 ? 1 : -1), 1, 'out'], [840, m.x + Math.cos(a) * r * 1.2 + 10, m.y + 34 + Math.sin(a) * r * 0.5, 1.2, 5 * (i % 2 ? 1 : -1), 1, 'io']], delay: H + 10 + i * 8, life: 800, fout: 260, sway: 0.5, swayMs: 90, ph: i, flip: i % 2 > 0 }); }
      toParty(c, H + 430, ['#ffffff', '#fff6b0', '#ffc83a'], { x: 128, y: 58 });
    },
  },
  // 天かける七つ玉のひらめき: 雲の 上の 天の川 → 七つの 玉が 弓なりに ならぶ → 玉が 1つずつ 刀に やどって 七色の 太刀 7回 → さいごに 白い 大きな 一太刀が 空を 切る
  ox_o11_nanatsudama: {
    charge: { color: '#8ad8ff', color2: '#ffffff' }, sfx: 'ax_o11_nanatsudama', allyFx: 'claw', rich: ['#ffffff', '#bfe8ff', '#ffe08a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, G = 200;
      back(c, 'tengaku', { fin: 150, fout: 220 });
      const pos = BALLS.map((_, i) => { const a = Math.PI * (1.08 + i / 6 * 0.84); return [128 + Math.cos(a) * 112, 96 + Math.sin(a) * 62]; });
      // 玉を むすぶ 星の 線
      stream(c, pos, { cols: ['#3a6ae8', '#bfe8ff', '#ffffff'], w: 1.6, grow: 360, life: H + 200, delay: 60, taper: false, lines: 3, a: 0.7 });
      const T = c.targets;
      BALLS.forEach((b, i) => {
        const [bx, by] = pos[i], [col, dk] = BALL[b], t = T[i % T.length], at = H + i * G, last = i === 6;
        const ang = [-0.65, 0.7, -0.15, 1.25, -1.1, 0.3, 0][i], R = 76, dir = i % 2 ? -1 : 1, x0 = t.x - Math.cos(ang) * R * dir, y0 = t.y - Math.sin(ang) * R * dir, x1 = t.x + Math.cos(ang) * R * dir, y1 = t.y + Math.sin(ang) * R * dir;
        // 玉: ぽん と 出て ゆれて まつ → 刀の 所へ
        sprite(c, `ball_${b}`, { keys: [[0, bx, by + 18, 0.1], [140, bx, by, 1.4, 0, 1, 'back'], [at - 190 - i * 32, bx, by, 1.34], [at - 70 - i * 32, x0, y0, 0.7, 0, 1, 'in']], delay: i * 32, life: at - 60 - i * 32, fin: 30, fout: 20, glow: col, glowA: 0.6, bob: 1.6, bobMs: 200, ph: i, ghost: 3 });
        if (last) return;
        // 刀と 色の 太刀
        const ra = Math.atan2(y1 - y0, x1 - x0);
        sprite(c, 'katana', { keys: [[0, x0, y0, 1.3, ra - 0.9 * dir], [100, lerp(x0, x1, 0.86), lerp(y0, y1, 0.86), 1.5, ra + 0.5 * dir, 1, 'out'], [190, x1, y1, 1.5, ra + 0.6 * dir, 0]], delay: at - 70, life: 200, fin: 10, fout: 60, ghost: 4, ghostMs: 14, ghostCol: col, glow: col, glowA: 0.35 });
        cut(c, x0, y0, x1, y1, { w: 9, bow: 15 * dir, col, ink: dk, delay: at - 60, sweep: 80, hold: 70, life: 420 });
        fx.glow(t.x, t.y, { color: col, r: 34, delay: at, life: 260, alpha: 0.8 });
        fx.sparks(t.x, t.y, { colors: ['#ffffff', col], n: 10, speed: 160, delay: at, life: 360, len: 8 });
        if (i === 0) hitFx(c, t, at, { r: 18, cols: ['#ffffff', '#fff6b0', col] });
        if (b === 'bolt') k.bolt(t.x + 10, -8, t.x, t.y, { w: 2.4, color: '#fff6b0', glow: col, delay: at, life: 220 });
        else if (b === 'fire') k.flames(t.x, footY(t), { w: 34, h: 34, delay: at, life: 420, embers: false });
        else if (b === 'water') k.splash(t.x, t.y + 6, { n: 10, delay: at });
        else if (b === 'ice') k.shapes(t.x, t.y, { shape: 'flake', n: 9, colors: ['#ffffff', '#a8f0ff'], speed: 90, size: 4, delay: at, life: 480 });
        else if (b === 'wind') for (let q = 0; q < 3; q++) fx.gust(t.x - 40, t.y - 12 + q * 12, { len: 80, amp: 6, color: '#c8ffd0', w: 1.6, delay: at + q * 20, life: 320 });
        else if (b === 'blast') puffs(c, t.x, t.y, { v: 'pink', n: 5, r: 18, s: 0.7, delay: at, life: 420 });
      });
      // さいごの 一太刀
      const E = H + 6 * G, t = T[6 % T.length];
      sprite(c, 'katana', { keys: [[0, -30, t.y + 12, 2.4, -0.12], [120, c.W + 40, t.y - 12, 2.6, -0.04, 1, 'in']], delay: E - 120, life: 130, fin: 10, fout: 20, ghost: 5, ghostMs: 12, ghostCol: '#fff6b0', glow: '#ffe08a' });
      cut(c, -24, m.y + 14, c.W + 24, m.y - 16, { w: fx.tempo > 1.4 ? 8 : 15, bow: -7, col: '#ffe27a', ink: fx.tempo > 1.4 ? null : '#2a3a9a', delay: E - 70, sweep: 100, hold: 130, life: 560 });
      bloom(c, m.x, m.y, E, '#fff0b0', fx.tempo > 1.4 ? 80 : 190);
      c.each((q) => { hitFx(c, q, E, { r: 25, heavy: true, n: 18 }); });
      BALLS.forEach((b, i) => { const a = i / 7 * TAU - 1.57; k.shapes(m.x + Math.cos(a) * 26, m.y + Math.sin(a) * 20, { shape: 'twinkle', n: 3, colors: [BALL[b][0], '#ffffff'], speed: 90, ang: a, spread: 0.4, size: 4, delay: E + 20, life: 460 }); });
    },
  },
};
