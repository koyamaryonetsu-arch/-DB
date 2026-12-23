// 第137回 F（o11）: 点検で とくに 弱かった 技 6つ（いちばん 強い 技の 絵を つかった 短い 版。合計 1.1〜1.3s）
//   国を一つにする演説・稲妻かかと落とし・属性斬り・二の太刀・かくほのタックル・スタジオ大爆笑・月曜日のロケットスタート
import { sprite, back, cut, dome, fanFx, puffs, quakeFx, hitFx, toParty, footY, hash, lerp, TAU, partyXs, art, S, F, L, el, P, box, starP, crest, INK } from './axfx-o11-kit.js';
import { txt } from './axfx-o4-kit.js';

const mid = (c) => ({ x: c.center.x, y: Math.min(c.H - 34, Math.max(64, c.center.y)) });
const EL = { bolt: ['#ffd21a', '#8a5a00'], fire: ['#ff5a2a', '#6a0a10'], water: ['#3a8aff', '#0a2a7a'], ice: ['#7ae0ff', '#1a5a9a'], wind: ['#4ad87a', '#0a5a3a'], blast: ['#ff8ad0', '#7a1a5a'], light: ['#ffe27a', '#9a6a1a'] };

// かかと（星の くつ。かかとが 下）・ロケット（右むき）・演だん
art('kakato', 64, 112, (x) => {
  S(x, P('M-13 -54 L15 -54 Q17 -20 11 8 L-9 8 Q-15 -20 -13 -54 Z'), '#ffffff', { d: 3, lw: 1.3 }); L(x, P('M-6 -50 Q-8 -20 -4 4'), 'rgba(90,110,170,0.5)', 1.6); S(x, P('M-14 -4 L15 -4 L13 9 L-12 9 Z'), '#ffd83a', { d: 1.2, lw: 1.2 });
  S(x, P('M-13 8 L12 8 Q26 16 28 28 Q26 34 14 33 L6 33 Q4 44 -6 46 Q-17 44 -16 30 Z'), '#e8343a', { d: 3, lw: 1.4 }); S(x, P('M-16 32 Q-16 44 -6 46 Q4 44 6 33 L14 33 Q26 34 28 28 L29 33 Q26 39 14 38 L10 38 Q7 50 -6 51 Q-20 49 -19 33 Z'), '#fff6e0', { d: 1.2, lw: 1.2 }); S(x, starP(-3, 22, 7), '#ffe04a', { d: 1, lw: 1 });
}, 4);
art('rocket', 110, 64, (x) => {
  for (const s of [-1, 1]) S(x, P(`M-24 ${s * 10} L-40 ${s * 27} L-14 ${s * 20} L-4 ${s * 12} Z`), '#e8343a', { d: 1.8, lw: 1.2 });
  S(x, P('M-34 -9 L-34 9 L-26 13 L-26 -13 Z'), '#6a7494', { d: 1.2, lw: 1.1 }); S(x, P('M-28 -14 Q10 -20 34 -10 Q48 -4 52 0 Q48 4 34 10 Q10 20 -28 14 Z'), '#ffffff', { g: [-16, 16], hi: '#ffffff', lo: '#b8c8e4', d: 2.4, lw: 1.3 }); S(x, P('M33 -10.4 Q48 -4 52 0 Q48 4 33 10.4 Q38 0 33 -10.4 Z'), '#e8343a', { d: 1.4, lw: 1.1 });
  S(x, el(14, -1, 9.6), '#ffd83a', { d: 1, lw: 1.1 }); S(x, el(14, -1, 7.4), '#7ad4ff', { d: 1.2, lw: 1 }); F(x, el(14, 1, 5), '#ffdcc0'); F(x, P('M9 -1 Q9 -6 14 -6 Q19 -6 19 -1 Q14 -4 9 -1 Z'), INK); F(x, el(12.4, 1, 0.9, 1.2), INK); F(x, el(16.4, 1, 0.9, 1.2), INK); L(x, P('M12.6 3.4 Q14.4 5 16.2 3.4'), INK, 0.8); S(x, starP(-10, 0, 6), '#ffd83a', { d: 0.9, lw: 0.9 }); L(x, P('M-22 -8 L-22 8'), '#3a9ae8', 3);
}, 4);
art('endan', 60, 62, (x) => { S(x, P('M-22 -14 L22 -14 L18 20 L-18 20 Z'), '#a85a2a', { g: [-14, 20], hi: '#d8884a', lo: '#6a2e16', d: 2, lw: 1.2 }); S(x, box(-26, -19, 52, 7, 2), '#ffd03a', { d: 1.2, lw: 1.1 }); crest(x, 0, 2, 10); for (const s of [-1, 1]) { L(x, P(`M${s * 8} -19 Q${s * 13} -22 ${s * 13} -24`), INK, 2.6); L(x, P(`M${s * 8} -19 Q${s * 13} -22 ${s * 13} -24`), '#8a94ac', 1.3); S(x, el(s * 13, -25, 2.4), '#2a2e44', { d: 0.5, lw: 0.7 }); } }, 4);

export const O11_E = {
  ox_o11_enzetsu: {
    charge: { color: '#ffd23a', color2: '#ffffff' }, sfx: 'ax_o11_kaigi', allyFx: 'up', rich: ['#ffffff', '#fff6b0', '#ffd23a'],
    play(fx, c) {
      const { k } = c, H = c.hit;
      back(c, 'hall', { fout: 240 }); fanFx(c, 128, 60, { behind: true, color: '#ffe8a0', a: 0.3, n: 14, r: 210, delay: 120, life: c.len - 160 });
      sprite(c, 'min_e', { behind: true, keys: [[0, 128, 150, 1.5], [170, 128, 60, 1.55, 0, 1, 'out'], [c.len, 128, 60, 1.55]], life: c.len - 40, fout: 220, sway: 0.05, swayMs: 90 }); sprite(c, 'endan', { behind: true, keys: [[0, 128, 170, 1.3], [170, 128, 96, 1.35, 0, 1, 'out'], [c.len, 128, 96, 1.35]], life: c.len - 40, fout: 220 });
      txt(c, 'ミンナデ', 58, 58, { size: 15, color: '#ffffff', ink: '#8a1a2a', delay: 180, life: 460, rot: -0.1 }); txt(c, 'イクゾ!!', 198, 58, { size: 17, color: '#fff27a', ink: '#8a1a2a', delay: 330, life: 460, rot: 0.1 });
      for (let i = 0; i < 3; i++) k.shockwave(128, 62, { r0: 14, r1: 130, color: i % 2 ? '#ffffff' : '#ffe27a', w: 2.6, delay: 200 + i * 130, life: 460 });
      toParty(c, H - 120, ['#ffffff', '#fff6b0', '#ffc83a'], { x: 128, y: 70 }); partyXs(c).forEach((x, i) => fx.arrows(x, c.H - 20, '#ffd83a', true, 3, H + 60 + i * 40));
    },
  },
  ox_o11_kakato: {
    charge: { color: '#ffe27a', color2: '#ffffff' }, sfx: 'ax_o11_kakato', allyFx: 'bolt', rich: ['#ffffff', '#fff6b0', '#ffd21a'],
    play(fx, c) {
      const { k } = c, H = c.hit, t = c.t;
      back(c, 'ooame', { fout: 240 }); for (const [s, d] of [[-70, 60], [74, 150]]) k.bolt(t.x + s, -8, t.x + s * 0.9, 112, { w: 1.8, color: '#fffbe0', glow: '#ffd21a', delay: d, life: 220 });
      sprite(c, 'kakato', { keys: [[0, t.x + 30, -70, 0.9, -1.2], [170, t.x + 16, 8, 1.15, -0.7, 1, 'out'], [H - 80, t.x + 14, 2, 1.2, -0.75], [H, t.x + 2, t.y - 44, 1.3, 0, 1, 'in'], [H + 170, t.x + 2, t.y - 42, 1.3], [H + 320, t.x + 20, -90, 1.2, -0.3, 1, 'in']], life: H + 320, fin: 40, fout: 40, ghost: 5, ghostMs: 16, ghostCol: '#ffe27a', glow: '#ffe27a', glowR: 34, glowA: 0.4 });
      k.bolt(t.x, -10, t.x, footY(t), { w: 6, color: '#ffffff', glow: '#ffd21a', forks: 4, delay: H - 20, life: 320 }); k.boltRain(t.x, footY(t), { n: 3, spread: 40, gap: 50, w: 2.4, color: '#fffbe0', glow: '#ffd21a', delay: H + 20 });
      hitFx(c, t, H, { r: 25, cols: ['#ffffff', '#fff6b0', '#ffd21a'], heavy: true }); dome(c, t.x, 126, 66, ['#ffb01a', '#fff08a', '#ffffff'], { delay: H, life: 320, fout: 240, a: 0.7 }); quakeFx(c, t.x, 126, { col: '#ffe89a', delay: H, r: 110, h: 20 }); txt(c, 'ピシャーン!', Math.min(206, t.x + 52), 50, { size: 15, color: '#fff27a', ink: '#1a2a6a', delay: H, life: 380, rot: 0.12 });
    },
  },
  ox_o11_ninotachi: {
    charge: { color: '#c8e8ff', color2: '#ffffff' }, sfx: 'ax_o11_ninotachi', allyFx: 'claw', rich: ['#ffffff', '#c8e8ff', '#ffe08a'],
    play(fx, c) {
      const { k } = c, H = c.hit, t = c.t, e = EL[c.element] ? c.element : 'light', [col, ink] = EL[e];
      back(c, 'tengaku', { fout: 240 });
      sprite(c, `ball_${e}`, { keys: [[0, t.x - 60, 60, 0.2], [130, t.x - 58, 44, 1.4, 0, 1, 'back'], [H - 60, t.x - 84, t.y - 40, 0.5, 0, 1, 'in']], life: H - 50, fin: 30, fout: 20, glow: col, ghost: 3 });
      [[1, H, 11], [-1, H + 190, 15]].forEach(([s, d, w]) => { const x0 = t.x - s * 92, y0 = t.y - 50, x1 = t.x + s * 92, y1 = t.y + 46, r = Math.atan2(y1 - y0, x1 - x0); sprite(c, 'katana', { keys: [[0, x0, y0, 1.4, r - 0.8 * s], [100, lerp(x0, x1, 0.86), lerp(y0, y1, 0.86), 1.7, r + 0.4 * s, 1, 'out'], [200, x1, y1, 1.7, r + 0.5 * s, 0]], delay: d - 70, life: 210, fin: 10, fout: 60, ghost: 4, ghostMs: 14, ghostCol: col }); cut(c, x0, y0, x1, y1, { w, bow: 16 * s, col, ink, delay: d - 50, sweep: 80, hold: 120, life: 460 }); hitFx(c, t, d, { r: s > 0 ? 18 : 24, cols: ['#ffffff', '#fff6e0', col], heavy: s < 0 }); });
      const d = H + 200; if (e === 'fire') k.flames(t.x, footY(t), { w: 46, h: 42, delay: d, life: 480 }); else if (e === 'bolt') k.boltRain(t.x, footY(t), { n: 3, spread: 36, delay: d, w: 2.6 }); else if (e === 'water') k.splash(t.x, footY(t), { n: 16, power: 1.3, delay: d });
      else puffs(c, t.x, t.y, { behind: true, v: { wind: 'green', blast: 'pink', ice: 'aqua' }[e] || 'gold', n: 6, r: 40, s: 1, delay: d, life: 460 });
    },
  },
  ox_o11_kakuho: {
    charge: { color: '#ff5a5a', color2: '#5a9aff' }, sfx: 'ax_o11_kakuho', allyFx: 'quake', rich: ['#ffffff', '#c8ecff', '#ffd83a'],
    play(fx, c) {
      const { k } = c, H = c.hit, t = c.t;
      back(c, 'yorumachi', { fout: 240 });
      sprite(c, 'patrol', { keys: [[0, -60, 108, 1.5], [H - 40, t.x - 58, 106, 1.6, 0, 1, 'in'], [H + 10, t.x - 44, 104, 1.62, -0.1, 1, 'out'], [H + 160, t.x - 56, 108, 1.6, 0], [H + 420, -80, 108, 1.5, 0, 1, 'in']], life: H + 420, fin: 20, fout: 40, ghost: 3, ghostMs: 26, bob: 1.6, bobMs: 34 });
      for (let i = 0; i < 4; i++) puffs(c, 20 + i * 24, 124, { v: 'smoke', n: 2, r: 8, s: 0.6, delay: 80 + i * 60, life: 320 });
      k.streaks({ color: '#c8ecff', n: 16, delay: 60, life: H, alpha: 0.5 }); txt(c, 'カクホー!', Math.min(196, t.x + 40), 48, { size: 17, color: '#ffffff', ink: '#c81a2a', delay: H - 160, life: 460, rot: 0.08 });
      hitFx(c, t, H, { r: 27, cols: ['#ffffff', '#fff6b0', '#ff9a2a'], heavy: true }); quakeFx(c, t.x, 126, { col: '#c8d8ff', delay: H, r: 120, h: 20 }); puffs(c, t.x, 112, { behind: true, v: 'smoke', n: 5, r: 46, s: 0.9, sy: 0.3, delay: H, life: 460 });
      for (let i = 0; i < 6; i++) sprite(c, 'star', { keys: [[0, t.x, t.y, 0.4], [380, t.x + Math.cos(i * 1.05) * 62, t.y + Math.sin(i * 1.05) * 38, 1.2, 5, 1, 'out']], delay: H, life: 420, fout: 200 });
    },
  },
  ox_o11_studio: {
    charge: { color: '#ffd83a', color2: '#ff6a5a' }, sfx: 'ax_o11_warai', allyFx: 'up', rich: ['#ffffff', '#ffe25a', '#ff7a5a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'warai', { fout: 240 });
      [['hito_jii', 24, 112, 0], ['hito_girl', 232, 112, 1], ['hito_dad', 54, 126, 0], ['hito_mom', 204, 126, 1]].forEach(([n, x, y, f], i) => sprite(c, n, { keys: [[0, x, 182, 1.08], [140, x, y, 1.08, 0, 1, 'out'], [H + 160, x, y], [H + 330, x, 190, 1.08, 0, 1, 'in']], flip: !!f, delay: i * 30, life: H + 330, bob: 6, bobMs: 58, ph: i, sway: 0.14, swayMs: 58 }));
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = 128 + Math.cos(a) * 88, y = 58 + Math.sin(a) * 26; txt(c, i % 2 ? 'ハ' : 'ワ', x, y, { keys: [[0, x, y, 0.6], [H - 100 - i * 20, x, y - 6, 1.1], [H - i * 20 + 20, m.x, m.y, 1.6]], size: 17, color: ['#ffffff', '#fff27a', '#ff9a8a'][i % 3], ink: '#b01a2a', delay: i * 22, life: H - i * 20 + 30, rot: i % 2 ? 0.25 : -0.25 }); }
      txt(c, 'ドッ!!', m.x, 44, { size: 28, color: '#fff27a', ink: '#c81a2a', delay: H, life: 420, rot: -0.08 }); k.shockwave(m.x, m.y, { r0: 14, r1: 150, color: '#ffffff', w: 3.4, delay: H, n: 2, gap: 90, life: 420 }); quakeFx(c, m.x, 126, { col: '#ffe27a', delay: H, h: 16 });
      c.each((t, i, d) => hitFx(c, t, H + d, { r: 21, cols: ['#ffffff', '#fff6b0', '#ffc02a'], heavy: i === 0 }));
    },
  },
  ox_o11_rocket: {
    charge: { color: '#ffb04a', color2: '#ffffff' }, sfx: 'ax_o11_rocket', allyFx: 'fire', rich: ['#ffffff', '#ffe08a', '#ff7a2a'],
    play(fx, c) {
      const { k } = c, H = c.hit, t = c.t, r = Math.atan2(t.y - 96, t.x + 70) * 0.4;
      back(c, 'kaisha', { fout: 240 });
      const K = [[0, -60, 100, 1.1, -0.1], [160, 26, 98, 1.15, -0.06], [H - 170, 32, 98, 1.15, -0.02], [H, t.x - 14, t.y, 1.5, r, 1, 'in'], [H + 160, t.x + 110, t.y - 70, 1.5, -0.6, 1, 'out'], [H + 260, 330, -40, 1.4, -0.6]];
      for (let i = 0; i < 3; i++) sprite(c, 'puff_fire', { keys: K.map(([q, x, y, s, a, , e]) => [q, x - Math.cos(a) * (48 + i * 15) * s, y - Math.sin(a) * (48 + i * 15) * s, 1.05 - i * 0.24, 0, 1 - i * 0.2, e || 'io']), life: H + 250, fin: 20, fout: 40, shakeA: 5, ph: i });
      sprite(c, 'rocket', { keys: K, life: H + 260, fin: 20, fout: 30, shakeA: 1.4, ghost: 4, ghostMs: 18, ghostCol: '#ffb04a' });
      txt(c, 'ゲツヨービ!', 70, 60, { size: 14, color: '#ffffff', ink: '#c84a1a', delay: 90, life: 380, rot: -0.08 }); k.streaks({ color: '#ffffff', n: 18, delay: H - 180, life: 300, alpha: 0.7 });
      hitFx(c, t, H, { r: 28, cols: ['#ffffff', '#fff0a0', '#ff8a2a'], heavy: true }); puffs(c, t.x, t.y, { behind: true, v: 'fire', n: 8, r: 44, s: 1.1, delay: H, life: 520 }); quakeFx(c, t.x, 126, { col: '#ffe0a0', delay: H, r: 120, h: 20 });
    },
  },
};
