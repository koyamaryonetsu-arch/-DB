// 第137回 F（o11）: 伝説の 大技（鬼の手・最大出力 / 超・霊丸 / 日本中が大爆笑 / 光と闇の大剣神斬 / ホワイトきぎょうの星 / 大王の大パッカーン / 天の川大放水 / 竜神けん・七つ玉 / 封神計画）
import { put, meArt, sprite, back, cut, dome, fanFx, bglow, stream, dragon, puffs, quakeFx, hitFx, toParty, nOf, footY, hash, rnd, lerp, TAU, bez, bloom, partyXs } from './axfx-o11-kit.js';
import { coil } from './axfx-o11-c.js';
import { BALLS, BALL } from './axfx-o11-art-prop1.js';
import { txt } from './axfx-o4-kit.js';

const mid = (c) => ({ x: c.center.x, y: Math.min(c.H - 34, Math.max(64, c.center.y)) });

export const O11_D = {
  // 鬼の手・最大出力: 夜の 旧校舎 → おふだの わが 回って はじけ とぶ → やみの 中から 大きな 鬼の手が のびて、5本の つめで なぎはらう
  ox_o11_oni_saidai: {
    charge: { color: '#c06aff', color2: '#ff5a5a' }, sfx: 'ax_o11_oni', allyFx: 'claw', rich: ['#ffffff', '#ffb0a0', '#ff3a4a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'kyousitsu');
      bglow(c, 150, 52, 58, '#a03aff', { life: H + 200 });
      // おふだの 封印
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, K = []; for (let q = 0; q <= 8; q++) K.push([q * 55, 150 + Math.cos(a + q * 0.35) * 46, 54 + Math.sin(a + q * 0.35) * 32, 0.9, a + q * 0.35 + 1.57, 1, 'lin']); K.push([620, 150 + Math.cos(a + 3) * 170, 54 + Math.sin(a + 3) * 120, 1.3, a + 9, 1, 'in']); sprite(c, 'ofuda', { behind: true, keys: K, life: 620, fin: 120, fout: 90, glow: '#ff6a5a', glowR: 9, glowA: 0.4 }); }
      k.bolt(150, 54, 60, 20, { w: 1.8, color: '#ffd8f0', glow: '#c03aff', delay: 380, life: 240 }); k.bolt(150, 54, 240, 90, { w: 1.8, color: '#ffd8f0', glow: '#c03aff', delay: 420, life: 240 });
      // 鬼の手: 奥から 大きく せまる → ふりかぶる → なぎはらう
      sprite(c, 'oni_claw', { behind: true, keys: [[0, 152, 56, 0.2, -0.5], [250, 160, 44, 0.95, -0.2, 1, 'back']], delay: 330, life: 250, fin: 60, fout: 10, glow: '#ff3a4a', glowR: 40, glowA: 0.5 });
      sprite(c, 'oni_claw', { keys: [[0, 160, 44, 0.95, -0.2], [120, 212, 22, 1.4, 0.45, 1, 'out'], [260, m.x + 10, m.y - 22, 1.65, 0.05, 1, 'in'], [340, m.x - 70, m.y + 12, 1.65, -0.5, 1, 'out'], [560, -110, 60, 1.6, -0.9, 1, 'in']], delay: H - 260, life: 560, fin: 10, fout: 80, ghost: 4, ghostMs: 20, ghostCol: '#ff3a5a' });
      for (let i = 0; i < 5; i++) { const ox = (i - 2) * 17; cut(c, m.x + 98 + ox, m.y - 74 + i * 7, m.x - 104 + ox, m.y + 30 + i * 8, { w: 7.5, bow: 18, col: '#ff3a4a', core: '#fff0d8', ink: '#3a0628', delay: H - 50 + i * 16, sweep: 110, hold: 160, life: 600 }); }
      bloom(c, m.x, m.y, H, '#ff8a7a'); quakeFx(c, m.x, 126, { col: '#ff9a8a', delay: H, h: 22, r: 150 }); puffs(c, m.x, 112, { behind: true, v: 'dark', n: 8, r: 92, s: 1.1, sy: 0.25, delay: H + 10, life: 660, rise: 26 });
      k.speedLines(m.x, m.y, { color: '#ffd0d8', n: 20, r0: 36, r1: 190, delay: H - 60, life: 280 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 25, cols: ['#ffffff', '#ffd8c0', '#ff3a3a'], heavy: i === 0, n: 18 }); });
      for (let i = 0; i < 7; i++) sprite(c, 'tama_violet', { keys: [[0, m.x + (hash(i) - 0.5) * 150, 116, 0.5], [620, m.x + (hash(i) - 0.5) * 210, 20 + hash(i + 5) * 30, 1.1]], delay: H + 60 + i * 24, life: 620, fout: 320, sway: 0.25, ph: i, glow: '#a05aff', glowR: 12 });
    },
  },
  // 超・霊丸: 魔界の 空 → 青白い 玉が 4つ まわりだす → つぎつぎ うちこむ → さいごに 1つに なった 大きな 玉
  ox_o11_chou_reigan: {
    charge: { color: '#8ad8ff', color2: '#c06aff' }, sfx: 'ax_o11_chou', allyFx: 'bolt', rich: ['#ffffff', '#b8f4ff', '#a05aff'],
    play(fx, c) {
      const { k } = c, H = c.hit, t = c.t, o = { x: Math.max(46, Math.min(c.W - 46, c.from.x - 30)), y: 92 }, N = 4, E = H + N * 130 + 130;
      back(c, 'makai', { fout: 240 });
      for (let i = 0; i < N; i++) {
        const a0 = i / N * TAU, at = H + i * 130, K = [], T = at - 170; for (let q = 0; q <= 6; q++) { const a = a0 + q / 6 * (2.4 + i * 0.6); K.push([T * q / 6, o.x + Math.cos(a) * 27, o.y - 12 + Math.sin(a) * 21, 0.18 + 0.36 * Math.min(1, q / 3), a, 1, 'lin']); }
        const px = t.x + (hash(i + 2) - 0.5) * 22, py = t.y + (hash(i + 6) - 0.5) * 18; K.push([at, px, py, 0.72, 6, 1, 'in']);
        sprite(c, 'makaidan', { keys: K, life: at + 10, fin: 60, fout: 20, glow: '#8a5aff', glowR: 30, glowA: 0.6, ghost: 4, ghostMs: 18 });
        stream(c, bez(o.x, o.y - 12, lerp(o.x, px, 0.5), lerp(o.y, py, 0.5) + (i % 2 ? 34 : -34), px, py), { cols: ['#6a2ae0', '#8ae0ff', '#ffffff'], w: 7, grow: 160, life: 300, fout: 180, delay: at - 160, ease: 'in', lines: 2 });
        hitFx(c, { ...t, x: px, y: py }, at, { r: 17, cols: ['#ffffff', '#c8f4ff', i % 2 ? '#a05aff' : '#3a8aff'], n: 10 }); fx.hitStop(80, at, 1.2);
      }
      // 大きな 玉
      sprite(c, 'makaidan', { keys: [[0, o.x, o.y - 26, 0.1], [H + 60, o.x, o.y - 26, 0.4, 1], [E - 210, o.x + 2, o.y - 30, 1.7, 5, 1, 'out'], [E, t.x, t.y, 1.9, 12, 1, 'in']], life: E + 12, fin: 60, fout: 20, shakeA: 1.6, glow: '#8a5aff', glowR: 40, glowA: 0.8, ghost: 5, ghostMs: 18 });
      k.beam(o.x, o.y - 28, t.x, t.y, { w: 17, color: '#6a5aff', glow: '#8ae0ff', core: '#ffffff', delay: E - 110, life: 420, burst: false });
      hitFx(c, t, E, { r: 30, cols: ['#ffffff', '#c8f4ff', '#8a4aff'], heavy: true, n: 22 }); bloom(c, t.x, t.y, E, '#a8b8ff'); dome(c, t.x, 126, 92, ['#5a2ae0', '#8ad8ff', '#ffffff'], { delay: E, life: 420, fout: 320, a: 0.8 });
      puffs(c, t.x, 104, { behind: true, v: 'aqua', n: 6, r: 58, s: 1.2, sy: 0.4, delay: E, life: 560, rise: 26 }); puffs(c, t.x, 104, { behind: true, v: 'dark', n: 5, r: 70, s: 1.2, sy: 0.4, delay: E + 40, life: 560, rise: 22 }); quakeFx(c, t.x, 126, { col: '#c8b8ff', delay: E, h: 24 });
      k.speedLines(t.x, t.y, { color: '#e0d8ff', n: 22, r0: 30, r1: 190, delay: E - 80, life: 280 });
    },
  },
  // 日本中が大爆笑: 金の 舞台 → 大きな テレビで 太陽が 大わらい → 左右で みんなも 大わらい → 「ワッハッハ!」の 字の 波が ドッ！ → 紙ふぶき
  ox_o11_daibakushou: {
    charge: { color: '#ffd83a', color2: '#ff6a5a' }, sfx: 'ax_o11_warai', allyFx: 'up', rich: ['#ffffff', '#ffe25a', '#ff7a5a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'warai');
      sprite(c, 'tv', { behind: true, keys: [[0, 128, -60, 1], [230, 128, 62, 1.12, 0, 1, 'in'], [300, 128, 56, 1.16, 0.04, 1, 'out'], [370, 128, 62, 1.12, 0], [H - 40, 128, 62, 1.12], [H + 40, 128, 56, 1.34, 0, 1, 'out'], [H + 200, 128, 60, 1.16]], life: c.len - 60, fin: 30, fout: 300, sway: 0.05, swayMs: 60 });
      const P4 = [['hito_dad', 24, 112, 0], ['hito_mom', 232, 112, 1], ['hito_kid', 54, 124, 0], ['hito_girl', 204, 124, 1]];
      P4.forEach(([n, x, y, f], i) => sprite(c, n, { keys: [[0, x, 182, 1.08], [170, x, y - 6, 1.12, 0, 1, 'out'], [230, x, y, 1.08], [H + 160, x, y], [H + 330, x, 190, 1.08, 0, 1, 'in']], flip: !!f, delay: 90 + i * 50, life: H + 340, bob: 5, bobMs: 62, ph: i * 1.3, sway: 0.1, swayMs: 62 }));
      // わらいの 字が はねる
      const W = ['ワッ', 'ハッ', 'ハ!', 'ワハハ', 'ハハ!', 'アハハ'], C = ['#ffffff', '#fff27a', '#ff9a8a'];
      W.forEach((s, i) => { const x = [44, 208, 84, 176, 30, 224][i], y = [54, 48, 82, 78, 88, 84][i]; txt(c, s, x, y, { size: 13 + (i % 3) * 3, color: C[i % 3], ink: '#b01a2a', delay: 260 + i * 70, life: 420, rot: (i % 2 ? 0.2 : -0.2) }); });
      // ドッ！
      sprite(c, 'sensu', { keys: [[0, m.x - 150, 130, 1.2, -1.2], [180, m.x - 66, m.y - 6, 1.8, 0.3, 1, 'out'], [520, m.x - 72, m.y, 1.8, 0.2], [660, m.x - 190, 150, 1.4, -1, 1, 'in']], delay: H - 180, life: 660, fin: 20, fout: 60 }); sprite(c, 'sensu', { flip: true, keys: [[0, m.x + 150, 130, 1.2, 1.2], [180, m.x + 66, m.y - 6, 1.8, -0.3, 1, 'out'], [520, m.x + 72, m.y, 1.8, -0.2], [660, m.x + 190, 150, 1.4, 1, 1, 'in']], delay: H - 180, life: 660, fin: 20, fout: 60 });
      txt(c, 'ドッカーン!', m.x, 40, { size: 25, color: '#fff27a', ink: '#c81a2a', delay: H, life: 460, rot: -0.06 });
      dome(c, m.x, 126, c.all ? 126 : 84, ['#ff7a3a', '#ffe25a', '#ffffff'], { delay: H, life: 400, fout: 300, a: 0.75 }); bloom(c, m.x, m.y, H, '#ffe08a'); quakeFx(c, m.x, 126, { col: '#ffe27a', delay: H, h: 20 });
      k.shockwave(m.x, m.y, { r0: 14, r1: 150, color: '#ffffff', w: 3.4, delay: H, n: 3, gap: 90, life: 460 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 23, cols: ['#ffffff', '#fff6b0', '#ffc02a'], heavy: i === 0 }); txt(c, ['ハ', 'ワ', 'ハハ'][i % 3], t.x + 16, t.y - 18, { size: 15, color: '#ffffff', ink: '#d8343a', delay: H + 200 + d * 2, life: 420, rot: 0.2 }); });
      for (let i = 0; i < 22; i++) { const x = 8 + hash(i) * 240; fx.petal(x, -6 - hash(i + 3) * 20, { color: ['#ff5a5a', '#ffd83a', '#5ac8ff', '#7ae07a', '#ffffff'][i % 5], vx: (hash(i + 8) - 0.5) * 40, vy: 60, g: 90, size: 2.6, delay: H + i * 16, life: 640 }); }
    },
  },
  // 光と闇の大剣神斬: 左は 光、右は 闇 → 2本の 剣が 天で まじわる → 天まで とどく 大きな 剣に → まっすぐ ふりおろす → 光の 追い打ち
  ox_o11_hikari_yami: {
    charge: { color: '#ffe27a', color2: '#a05aff' }, sfx: 'ax_o11_kenshin', allyFx: 'claw', rich: ['#ffffff', '#ffe89a', '#a86aff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, G = 200;
      back(c, 'meian');
      sprite(c, 'sword_light', { keys: [[0, -30, 20, 0.7, 2.2], [260, 88, 72, 1.05, 0.42, 1, 'out'], [370, 90, 76, 1.08, 0.36], [450, 128, 66, 1.1, 0, 0.9, 'in']], life: 455, fin: 40, fout: 20, ghost: 4, ghostCol: '#ffe27a', glow: '#ffe27a', glowR: 34 });
      sprite(c, 'sword_dark', { keys: [[0, 286, 20, 0.7, -2.2], [260, 168, 72, 1.05, -0.42, 1, 'out'], [370, 166, 76, 1.08, -0.36], [450, 128, 66, 1.1, 0, 0.9, 'in']], life: 455, fin: 40, fout: 20, ghost: 4, ghostCol: '#8a4aff', glow: '#8a4aff', glowR: 34 });
      bloom(c, 128, 44, 440, '#e8c8ff', 120); k.shockwave(128, 44, { r0: 6, r1: 90, color: '#ffffff', w: 3, delay: 440, life: 340 }); fx.sparks(128, 44, { colors: ['#ffffff', '#ffe27a', '#c08aff'], n: 18, speed: 200, delay: 440, life: 400, len: 8 });
      // 大きな 剣: 天を さす → たおれる ように ふりおろす（剣先は 上。手もとが まん中の 下）
      sprite(c, 'sword_giant', { behind: true, keys: [[0, 128, 60, 0.2, 0, 0.6], [130, 128, 66, 0.62, 0, 1, 'back'], [190, 128, 70, 0.62], [270, 128, -170, 0.9, 0, 1, 'in']], delay: 430, life: 275, fin: 30, fout: 20, ghost: 3, ghostMs: 16, glow: '#ffffff', glowR: 60, glowA: 0.35 });
      sprite(c, 'sword_giant', { keys: [[0, m.x, -150, 1.05, Math.PI], [130, m.x, 16, 1.12, Math.PI, 1, 'in'], [420, m.x, 18, 1.12, Math.PI], [560, m.x, 10, 1.2, Math.PI, 0, 'in']], delay: H - 130, life: 560, fin: 10, fout: 200, ghost: 3, ghostMs: 14, flashAt: 130 });
      dome(c, m.x, 126, c.all ? 126 : 84, ['#ffd23a', '#fff0b0', '#ffffff'], { delay: H, life: 340, fout: 260, a: 0.7 }); bloom(c, m.x, m.y, H, '#ffe8a0'); quakeFx(c, m.x, 126, { col: '#ffe89a', delay: H, h: 26, r: 150 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 24, cols: ['#ffffff', '#fff6c8', '#ffd23a'], heavy: i === 0 }); hitFx(c, t, H + G + d, { r: 24, cols: ['#ffffff', '#d8b0ff', '#7a2ae8'] }); });
      for (const s of [-1, 1]) cut(c, m.x + s * 104, m.y - 40, m.x - s * 104, m.y + 34, { w: 10, bow: 16 * s, col: s > 0 ? '#9a5aff' : '#ffd84a', ink: s > 0 ? '#1a0640' : '#a8641a', delay: H + G - 40 + (s > 0 ? 0 : 60), life: 460 });
      puffs(c, m.x, 110, { behind: true, v: 'dark', n: 6, r: 90, s: 1.1, sy: 0.25, delay: H + G, life: 560 });
      for (let q = 2; q < 6; q++) { const t = c.targets[(q * 2 + 1) % c.n], d = H + q * 150; sprite(c, 'sword_light', { keys: [[0, t.x + (q % 2 ? 50 : -50), -50, 0.6, Math.PI + (q % 2 ? 0.5 : -0.5)], [120, t.x, t.y - 8, 0.72, Math.PI + (q % 2 ? 0.5 : -0.5), 1, 'in'], [230, t.x, t.y - 8, 0.72, Math.PI + (q % 2 ? 0.5 : -0.5), 0]], delay: d - 120, life: 230, fin: 10, fout: 80, ghost: 3, ghostMs: 14, ghostCol: '#ffe27a' }); fx.sparks(t.x, t.y, { colors: ['#ffffff', '#ffe27a'], n: 8, speed: 150, delay: d, life: 340 }); }
    },
  },
  // ホワイトきぎょうの星: 朝の 光の 白い 会社 → 定時の 時計が「ピンポーン!」→ みんなが バンザイ → 屋上の 星が 大きく なって ふってくる → 味方へ 元気の 光
  ox_o11_white_hoshi: {
    charge: { color: '#ffffff', color2: '#ffe27a' }, sfx: 'ax_o11_white', allyFx: 'heal', rich: ['#ffffff', '#fff6c0', '#8ad8ff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'kaisha');
      sprite(c, 'clock5', { keys: [[0, 212, -40, 1], [180, 212, 50, 1.2, 0, 1, 'back'], [560, 212, 50, 1.2], [700, 212, -50, 1, 0, 1, 'in']], life: 700, shakeA: 0.8, sway: 0.2, swayMs: 34, flashAt: 200 });
      txt(c, 'ピンポーン!', 200, 88, { size: 13, color: '#ffffff', ink: '#1a6ab8', delay: 220, life: 420, rot: 0.08 }); k.shockwave(212, 50, { r0: 20, r1: 60, color: '#ffffff', w: 2.4, delay: 210, n: 2, gap: 120, life: 360 });
      const P5 = [['hito_dad', 26, 112, 0], ['hito_mom', 56, 124, 0], ['hito_kid', 230, 116, 1], ['hito_jii', 198, 124, 1]];
      P5.forEach(([n, x, y, f], i) => sprite(c, n, { keys: [[0, x, 182, 1.06], [160, x, y - 5, 1.1, 0, 1, 'out'], [220, x, y, 1.06], [H - 260, x, y], [H - 160, x, y - 20, 1.08, 0, 1, 'out'], [H - 60, x, y, 1.06, 0, 1, 'in'], [H + 40, x, y - 16, 1.08, 0, 1, 'out'], [H + 140, x, y, 1.06, 0, 1, 'in'], [H + 200, x, y], [H + 360, x, 190, 1.06, 0, 1, 'in']], flip: !!f, delay: 80 + i * 45, life: H + 370, sway: 0.06, swayMs: 90, ph: i }));
      txt(c, 'バンザーイ!', 60, 74, { size: 13, color: '#ffffff', ink: '#d8743a', delay: H - 250, life: 420, rot: -0.1 });
      // 星が ふくらんで ふって くる
      fanFx(c, 128, 8, { behind: true, color: '#fffbe0', a: 0.45, n: 14, r: 210, delay: 260, life: H - 160, spin: 0.7 });
      sprite(c, 'bigstar', { keys: [[0, 128, 6, 0.2], [260, 128, 28, 1.05, 0, 1, 'back'], [380, 128, 22, 1.12, -0.12], [540, m.x, m.y - 2, 1.5, 6.28, 1, 'in']], delay: H - 540, life: 560, fin: 40, fout: 30, glow: '#fff6b0', glowR: 52, glowA: 0.8, ghost: 4, ghostMs: 20, ghostCol: '#ffe89a' });
      dome(c, m.x, 126, c.all ? 132 : 90, ['#ffd84a', '#fff4b8', '#ffffff'], { delay: H, life: 400, fout: 300, a: 0.8 }); bloom(c, m.x, m.y, H, '#fff6c8'); quakeFx(c, m.x, 126, { col: '#fff0b0', delay: H, h: 22 });
      c.each((t, i, d) => hitFx(c, t, H + d, { r: 25, cols: ['#ffffff', '#fff6c0', '#ffd02a'], heavy: i === 0, n: 18 }));
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; sprite(c, 'star', { keys: [[0, m.x, m.y, 0.4], [420, m.x + Math.cos(a) * 88, m.y + Math.sin(a) * 50, 1.5, 5, 1, 'out'], [700, m.x + Math.cos(a) * 100, m.y + 24 + Math.sin(a) * 54, 1.1, 7]], delay: H + 20, life: 660, fout: 300 }); }
      toParty(c, H + 300, ['#ffffff', '#fff6b0', '#7af0b0'], { x: m.x, y: m.y - 20 });
    },
  },
  // 大王の大パッカーン: 竹林の 池 → 使った 人が 水しぶきと いっしょに 大きく あらわれる（いまの すがたの まま）→ うしろで 赤い つぼみが ふくらむ → 画面 いっぱいの 赤い 花が パッカーン！ → 水と 花びら
  // c.sub（その 時の 花）は、当たった あとの 小さい 花と けむりの 色だけ
  ox_o11_pakkaan: {
    charge: { color: '#7ae08a', color2: '#ff6a7a' }, sfx: 'ax_o11_pakkaan', allyFx: 'quake', rich: ['#ffffff', '#ffd0b0', '#ff3a4a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, X = 128, me = meArt(c), FY = me ? 58 : 66;
      back(c, 'ike');
      const F4 = ['fl_bara', 'fl_tougarashi', 'fl_sakura', 'fl_ninniku'], at4 = ['バラ', 'トウガラシ', 'さくら', 'ニンニク'].findIndex((s) => (c.sub || '').includes(s)), w = at4 >= 0 ? at4 : 0;
      const LOOK = [['#ff3a4a', '#ffd0c8', 'red'], ['#ff6a1a', '#fff0a0', 'fire'], ['#ff8ac0', '#ffe8f4', 'pink'], ['#c8a0e8', '#ffffff', 'white']][w];
      // 水が 左右から まん中へ あつまって 立ちのぼる
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stream(c, [[X + s * 150, 128 - i * 5], [X + s * 90, 116 - i * 9], [X + s * (46 - i * 6), 124 - i * 7], [X + s * (34 + i * 5), 78 - i * 14], [X + s * (52 + i * 9), 26 - i * 12], [X + s * (66 + i * 12), -22]], { behind: true, cols: ['#1a8ac8', '#7ae8f0', '#ffffff'], w: 11 - i * 2, grow: 360, fall: 260, life: 760, fout: 220, delay: 90 + i * 70, ease: 'io', a: 0.9, flow: 240, lines: 4 });
      k.splash(X - 26, 114, { n: 12, power: 1.5, delay: 130 }); k.splash(X + 26, 114, { n: 12, power: 1.5, delay: 150 });
      // 赤い つぼみ → 画面 いっぱいの 花（敵の うしろ）
      bglow(c, X, FY, 70, '#ff5a5a', { delay: 260, life: H - 200 });
      put(c, 'o11BHana', { img: 'hana_petal', core: 'hana_core', back: true, x: X, y: FY + 4, r: 74, open: 620, delay: 240, life: H - 240 + 20, fout: 20, rot: 0.2 });
      put(c, 'o11BHana', { img: 'hana_petal', core: 'hana_core', back: true, x: X, y: 66, r: 136, open: 300, delay: H - 120, life: c.len - H + 60, fin: 30, fout: 280, n: 10 });
      if (me) sprite(c, me, { behind: true, keys: [[0, X, 176, 3.2], [210, X, 60, 3.9, 0, 1, 'out'], [290, X, 66, 3.8], [H - 190, X, 66, 3.8], [H - 80, X, 71, 3.7, 0, 1, 'out'], [H + 10, X, 50, 4.3, 0, 1, 'back'], [H + 260, X, 56, 4.1], [H + 420, X, 60, 4]], delay: 60, life: c.len - 110, fin: 40, fout: 260, glow: '#fff6d8', glowR: 15, glowA: 0.45 });
      // 手前へ 花びらが はじける
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2, r = 150 + hash(i) * 30; sprite(c, 'hana_petal', { keys: [[0, m.x, m.y - 6, 0.25, a + 1.57], [300, m.x + Math.cos(a) * r * 0.62, m.y - 6 + Math.sin(a) * r * 0.44, 0.62, a + 1.9, 1, 'out'], [620, m.x + Math.cos(a) * r, m.y + 16 + Math.sin(a) * r * 0.6, 0.5, a + 3]], delay: H - 10, life: 600, fin: 10, fout: 260 }); }
      txt(c, 'パッカーン!!', m.x, 40, { size: 25, color: '#fff27a', ink: '#8a0a2a', delay: H, life: 480, rot: -0.06 });
      bloom(c, m.x, m.y, H, '#ffb0a0'); quakeFx(c, m.x, 126, { col: '#ffd0c0', delay: H, h: 22 }); fx.hitStop(240, H, 2);
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 24, cols: ['#ffffff', LOOK[1], LOOK[0]], heavy: i === 0 }); k.splash(t.x, footY(t), { n: nOf(c, 12), power: 1.4, delay: H + d + 30 }); });
      puffs(c, m.x, 116, { v: 'aqua', n: 6, r: 96, s: 0.8, sy: 0.12, delay: H, life: 440, rise: 18 });
      if (w === 1) c.each((t, i, d) => k.flames(t.x, footY(t) + 2, { w: 42, h: 42, n: 6, delay: H + d + 40, life: 560 }));
      for (let i = 0; i < 6; i++) sprite(c, F4[w], { keys: [[0, m.x, m.y, 0.2], [440, m.x + Math.cos(i * 1.05) * 100, m.y - 6 + Math.sin(i * 1.05) * 46, 0.45, 5, 1, 'out'], [640, m.x + Math.cos(i * 1.05) * 108, m.y + 10 + Math.sin(i * 1.05) * 48, 0.4, 6]], delay: H + 60, life: 600, fout: 260 });
    },
  },
  // 天の川大放水: 江戸の 夜と 天の川 → 大きな まといが くるくる 回る → 天の川の 水が 星と いっしょに おちて くる → 大しぶき → 味方へ めぐみの 水
  ox_o11_amanogawa: {
    charge: { color: '#5ac8ff', color2: '#ffffff' }, sfx: 'ax_o11_amanogawa', allyFx: 'heal', rich: ['#ffffff', '#c8f4ff', '#3aa8ff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'amanogawa');
      sprite(c, 'matoi', { keys: [[0, 46, 190, 1], [200, 46, 84, 1.12, 0, 1, 'back'], [H - 300, 46, 80, 1.14, 0.1], [H - 190, 46, 74, 1.22, -0.5, 1, 'out'], [H - 40, 50, 84, 1.16, 0.45, 1, 'in'], [H + 420, 48, 84, 1.12, 0], [H + 600, 46, 194, 1, 0, 1, 'in']], delay: 40, life: H + 600, sway: 0.1, swayMs: 90, glow: '#8ad8ff', glowR: 30, glowA: 0.35 });
      txt(c, 'ソイヤッ!', 92, 50, { size: 16, color: '#ffffff', ink: '#c82a3a', delay: H - 330, life: 380, rot: -0.1 });
      // 天の川が あふれる: 空の 奥から まん中へ
      const w = c.all ? 1 : 0.66;
      for (let i = 0; i < 6; i++) { const ox = (i - 2.5) * 27 * w; stream(c, [[222 - i * 5, -14], [190 + ox * 0.2, 14], [150 + ox * 0.5, 40], [m.x + ox * 0.86, 78], [m.x + ox, 126], [m.x + ox * 1.05, 150]], { behind: i % 2 > 0, cols: [i % 2 ? '#4a6ae8' : '#1a7ae0', i % 2 ? '#a8c8ff' : '#7ae0ff', '#ffffff'], w: 19 * w + 2, grow: 300, fall: 260, life: 760, fout: 200, delay: H - 290 + Math.round(hash(i + 3) * 110), ease: 'in', a: 0.92, flow: 260, lines: 6 }); }
      for (let i = 0; i < 16; i++) { const x = m.x + (hash(i) - 0.5) * 150 * w; sprite(c, 'star', { keys: [[0, 210 - hash(i + 4) * 40, -10, 0.4], [280, x, 110, 0.9, 5, 1, 'in'], [560, x + (hash(i + 9) - 0.5) * 80, 60 + hash(i + 2) * 40, 0.6, 9, 1, 'out']], delay: H - 260 + i * 26, life: 560, fin: 30, fout: 200, glow: '#bfe8ff', glowR: 8 }); }
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 25, cols: ['#ffffff', '#c8f4ff', '#2a9aff'], heavy: i === 0 }); k.splash(t.x, footY(t), { n: nOf(c, 14), power: 1.4, delay: H + d }); });
      puffs(c, m.x, 118, { v: 'aqua', n: 6, r: 90 * w, s: 0.8, sy: 0.12, delay: H, life: 420, rise: 16 }); puffs(c, m.x, 110, { behind: true, v: 'aqua', n: 8, r: 104 * w, s: 1.3, sy: 0.25, delay: H + 10, life: 620, rise: 28 });
      bloom(c, m.x, m.y, H, '#a8e0ff'); quakeFx(c, m.x, 126, { col: '#d8f6ff', delay: H, h: 26, r: 150 }); k.shockwave(m.x, 122, { r0: 10, r1: 170, sy: 0.3, color: '#d8f6ff', w: 3, delay: H, n: 2, gap: 120, life: 480 });
      toParty(c, H + 320, ['#ffffff', '#c8f4ff', '#5ae0b0'], { x: m.x, y: 90 });
    },
  },
  // 竜神けん・七つ玉: 竜の 滝 → 金の 竜が 七つの 玉を つれて 滝を のぼる → 七色の 太刀が 星の 形に 走る → 竜が 下から つきぬけて 天へ
  ox_o11_ryu_nanatsu: {
    charge: { color: '#ffd84a', color2: '#ff7a5a' }, sfx: 'ax_o11_ryujinken', allyFx: 'claw', rich: ['#ffffff', '#ffe89a', '#ff9a3a'],
    play(fx, c) {
      const { k } = c, H = c.hit, t = c.t, G = 105, E = H + 7 * G + 60;
      back(c, 'taki', { fout: 240 });
      // 金の 竜が うしろを のぼる。玉が まわりを とぶ
      dragon(c, 'gold', [[60, 170], [92, 128], [158, 108], [170, 74], [108, 52], [112, 18], [160, -30], [180, -120]], { behind: true, w: 16, len: 170, travel: H + 160, life: H + 140, d1: 420, ease: 'io', glow: '#ffb03a', fin: 80, fout: 120 });
      BALLS.forEach((b, i) => { const a = -Math.PI / 2 + i / 7 * TAU, R = 47, x = t.x + Math.cos(a) * R * 1.3, y = t.y - 8 + Math.sin(a) * R * 0.74, at = H + i * G; sprite(c, `ball_${b}`, { keys: [[0, 128, 40, 0.1], [220, x, y, 0.92, 0, 1, 'back'], [at - 60, x, y, 0.86], [at + 20, x, y, 1.15, 0, 1, 'out'], [at + 160, x, y, 0.3, 0, 0, 'in']], delay: 90 + i * 20, life: at + 60, fin: 40, fout: 60, glow: BALL[b][0], glowR: 15, glowA: 0.6 }); });
      // 七角の 星を えがく 7太刀（玉から 3つ となりの 玉へ）
      BALLS.forEach((b, i) => {
        const p = (q) => { const a = -Math.PI / 2 + q / 7 * TAU; return [t.x + Math.cos(a) * 76, t.y - 6 + Math.sin(a) * 46]; }, [x0, y0] = p(i * 3), [x1, y1] = p(i * 3 + 3), d = H + i * G, col = BALL[b][0];
        cut(c, x0, y0, x1, y1, { w: 6.5, col, ink: BALL[b][1], delay: d - 50, sweep: 70, hold: E - d - 60, life: E - d + 260 });
        fx.sparks(t.x, t.y, { colors: ['#ffffff', col], n: 7, speed: 150, delay: d, life: 320, len: 7 }); fx.glow(t.x, t.y, { color: col, r: 26, delay: d, life: 200, alpha: 0.7 }); if (i % 2 === 0) fx.hitStop(60, d, 1);
      });
      hitFx(c, t, H, { r: 16, cols: ['#ffffff', '#fff6b0', '#ffd21a'], n: 8 });
      // 竜が 下から つきぬける
      dragon(c, 'gold', [[t.x - 60, 260], [t.x - 26, 180], [t.x, t.y + 14], [t.x + 14, 30], [t.x - 10, -60], [t.x - 40, -190]], { w: 21, len: 190, travel: 560, life: 620, delay: E - 190, d1: 395, ease: 'lin', glow: '#ffb03a', fin: 30, fout: 80 });
      hitFx(c, t, E, { r: 29, cols: ['#ffffff', '#fff0a0', '#ffb01a'], heavy: true, n: 22 }); bloom(c, t.x, t.y, E, '#ffe08a'); dome(c, t.x, 126, 86, ['#ff8a2a', '#ffe25a', '#ffffff'], { delay: E, life: 360, fout: 280, a: 0.75 }); quakeFx(c, t.x, 126, { col: '#ffe08a', delay: E, h: 24 });
      puffs(c, t.x, 112, { behind: true, v: 'gold', n: 6, r: 62, s: 1, sy: 0.3, delay: E, life: 480 }); for (let i = 0; i < 7; i++) k.shapes(t.x, t.y, { shape: 'twinkle', n: 2, colors: [BALL[BALLS[i]][0]], speed: 150, ang: i / 7 * TAU, spread: 0.3, size: 5, delay: E + 10, life: 420 });
    },
  },
  // 封神計画（味方に）: 雲の 上の 軍議 → 羽の うちわが ひるがえる → 星の 作戦図が ひらく → 5本の 旗が 立つ → 星の 光が 味方の らんへ わたる
  ox_o11_fuushin: {
    charge: { color: '#8ad8ff', color2: '#ffe27a' }, sfx: 'ax_o11_fuushin', allyFx: 'up', rich: ['#ffffff', '#fff6b0', '#8ad8ff'],
    play(fx, c) {
      const { k } = c, H = c.hit;
      back(c, 'gungi');
      sprite(c, 'makimono', { behind: true, x: 128, y: 58, keys: [[0, 128, 58, 0.94], [500, 128, 56, 1], [c.len, 128, 56, 1.02]], delay: 200, life: c.len - 260, fin: 60, fout: 280, wipe: 420, wipeDir: 'x' });
      fanFx(c, 128, 56, { behind: true, color: '#fff6c8', a: 0.35, n: 16, r: 200, delay: H - 160, life: c.len - H + 100 });
      sprite(c, 'uwauchi', { keys: [[0, 300, 120, 1, 1.4], [200, 214, 84, 1.05, 0.5, 1, 'out'], [380, 206, 78, 1.05, -0.45, 1, 'io'], [520, 210, 82, 1.05, 0.25], [H + 60, 204, 74, 1.12, -0.7, 1, 'in'], [H + 360, 212, 84, 1.05, 0.2], [H + 560, 300, 150, 1, 1.2, 1, 'in']], life: H + 560, fin: 30, fout: 60 });
      for (let i = 0; i < 3; i++) fx.gust(210 - i * 12, 60 + i * 16, { len: 150, amp: 7, color: '#ffffff', w: 1.8, dir: -1, delay: 330 + i * 40, life: 420 });
      // 5本の 旗（うしろに ドン ドン と 立つ）
      for (let i = 0; i < 5; i++) { const x = 24 + i * 52, y = 100 + (i % 2) * 5, d = 330 + i * 70; sprite(c, 'hata', { behind: true, keys: [[0, x, -50, 0.9], [130, x, y, 0.92, 0, 1, 'in'], [180, x, y - 4, 0.94, 0, 1, 'out'], [230, x, y, 0.92]], delay: d, life: c.len - d - 60, fin: 20, fout: 260, sway: 0.05, swayMs: 120, ph: i }); puffs(c, x, 122, { behind: true, v: 'white', n: 2, r: 10, s: 0.6, delay: d + 130, life: 380 }); }
      // 星が ともる → 味方へ
      const S14 = [[-70, -14], [-60, -20], [-50, -12], [-42, -2], [-52, 8], [-40, 14], [-64, 18], [40, -20], [52, -10], [64, -18], [72, -6], [58, 4], [70, 14], [44, 16]];
      S14.forEach(([a, b], i) => { const x = 128 + a, y = 56 + b, xs = partyXs(c), q = xs[i % xs.length], d = 560 + i * 24; fx.twinkle(x, y, { color: '#fff6b0', size: 9, delay: d, life: 380 }); sprite(c, 'star', { keys: [[0, x, y, 0.3], [140, x, y - 6, 1, 1, 1, 'back'], [420, q, 146, 0.8, 7, 1, 'in']], delay: H - 220 + i * 22, life: 430, fin: 40, fout: 30, glow: '#ffe27a', glowR: 9, ghost: 3, ghostMs: 24 }); });
      sprite(c, 'crest', { behind: true, keys: [[0, 128, 56, 0.4, 0, 0], [180, 128, 54, 2, 0, 1, 'back'], [520, 128, 54, 2.1], [700, 128, 50, 2.6, 0, 0, 'in']], delay: H - 120, life: 700, glow: '#ffe08a', glowA: 0.7 });
      toParty(c, H - 60, ['#ffffff', '#fff6b0', '#5ac8ff'], { x: 128, y: 60 });
      partyXs(c).forEach((x, i) => { k.shockwave(x, c.H - 2, { r0: 4, r1: 34, sy: 0.4, color: i % 2 ? '#8ad8ff' : '#ffe27a', w: 2.6, delay: H + 160 + i * 40, life: 460, n: 2, gap: 120 }); fx.arrows(x, c.H - 20, '#ffd83a', true, 3, H + 200 + i * 40); });
    },
  },
};
