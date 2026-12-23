// 第137回 F（o11）: 幻の 大技 その2（竜神・火竜・二重の太刀 / 八竜影分身の術 / 真理のとびら・大呪文 / 熱と風の全館運転）
import { art, sprite, back, cut, dome, fanFx, bglow, stream, dragon, puffs, quakeFx, hitFx, toParty, nOf, footY, hash, rnd, lerp, TAU, O11_FINE, bez, bloom, spr, softGlow, clamp01, easeInOut, easeOut } from './axfx-o11-kit.js';
import { AX_BACK, backEnv } from './axfx-back.js';
import { txt } from './axfx-o4-kit.js';

const mid = (c) => ({ x: c.center.x, y: Math.min(c.H - 34, Math.max(64, c.center.y)) });

// 開ききった とびらの 中の 光（3つの 光を 1まいに）
art('gate_glow', 124, 124, (x) => { x.globalCompositeOperation = 'lighter'; softGlow(x, 0, 0, 62, '#ff1a3a', 1); softGlow(x, 0, 0, 34, '#ffb06a', 1); softGlow(x, 0, 0, 18, '#ffffff', 1); }, 1);
// とびら（開く: open0 → open1 ms）。x, y … まん中、s … 大きさ
AX_BACK.o11BGate = (x, p) => {
  const e = backEnv(p); if (e <= 0.004) return;
  const fr = spr('gate_frame'), l = spr('gate_l'), r = spr('gate_r'); if (!fr) return;
  const u = easeInOut(clamp01((p.age - p.open0) / (p.open1 - p.open0))), s = p.s * lerp(0.86, 1, easeOut(clamp01(p.age / 260)));
  const sh = p.age > p.open0 - 120 && p.age < p.open1 ? (hash(Math.floor(p.age / 28)) - 0.5) * 1.6 : 0;
  x.save(); x.imageSmoothingEnabled = true; x.translate(p.x + sh, p.y + (1 - easeOut(clamp01(p.age / 260))) * 46); x.scale(s, s);
  x.globalAlpha = e; x.fillStyle = '#2a0410'; x.beginPath(); x.moveTo(-35, 48); x.lineTo(-35, -36); x.quadraticCurveTo(-20, -47, 0, -45); x.quadraticCurveTo(20, -47, 35, -36); x.lineTo(35, 48); x.fill();
  // 中の 赤い 光（渦）
  x.save(); x.clip(); x.globalCompositeOperation = 'lighter'; if (u >= 1) { const g = spr('gate_glow'); x.globalAlpha = e; if (g) x.drawImage(g, -62, -58, 124, 124); } else { softGlow(x, 0, 4, 62, '#ff1a3a', e * (0.35 + 0.65 * u)); softGlow(x, 0, 4, 34 + 4 * Math.sin(p.age / 50), '#ffb06a', e * u); softGlow(x, 0, 4, 18, '#ffffff', e * u); }
  x.globalAlpha = e * 0.5 * u; x.strokeStyle = '#ffd8a0'; x.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = p.age / 160 + i * 1.05; x.beginPath(); x.ellipse(0, 4, 8 + i * 6, 12 + i * 8, 0, a, a + 2); x.stroke(); }
  x.restore(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = e;
  const w = Math.max(0.12, Math.cos(u * 1.42));
  x.save(); x.translate(-35, 4); x.scale(w, 1 + 0.1 * u); x.drawImage(l, -3, -54, 40, 104); x.restore();
  x.save(); x.translate(35, 4); x.scale(w, 1 + 0.1 * u); x.drawImage(r, -37, -54, 40, 104); x.restore();
  x.drawImage(fr, -52, -62, 104, 124);
  // すきまの 光
  if (u > 0.02) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = e * 0.5 * u; x.fillStyle = '#ff8a6a'; const g = 35 * (1 - w); x.beginPath(); x.moveTo(-g, 40); x.lineTo(g, 40); x.lineTo(g * 3 + 20, 74); x.lineTo(-g * 3 - 20, 74); x.fill(); }
  x.restore();
};
O11_FINE.o11BGate = () => {};

export const O11_B = {
  // 竜神・火竜・二重の太刀: 雷と 炎の 空 → 青い 雷の 竜と 赤い 火の 竜が 敵の うしろを うねる → 雷の 太刀 → 炎の 太刀（×の 字）→ 2ひきが からみあって 天へ
  ox_o11_futae_ryu: {
    charge: { color: '#6ab8ff', color2: '#ff8a3a' }, sfx: 'ax_o11_futae', allyFx: 'bolt', rich: ['#ffffff', '#8ad8ff', '#ffb04a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, t = c.t, D2 = H + 200;
      back(c, 'raien');
      // うしろを うねる 2ひき
      dragon(c, 'bolt', [[-40, 30], [40, 74], [104, 40], [170, 62], [226, 30], [300, 58]], { behind: true, w: 15, len: 170, travel: H - 40, life: H - 40, d1: 300, ease: 'io', glow: '#4a9aff', fout: 90 });
      dragon(c, 'fire', [[296, 86], [214, 96], [150, 70], [88, 92], [30, 66], [-44, 88]], { behind: true, w: 15, len: 170, travel: H + 60, life: H + 80, delay: 60, d1: 310, glow: '#ff6a2a', fout: 90 });
      // 刀に 竜が とびこむ → 切る
      const X = (dir, col, ink, d, pal) => {
        dragon(c, pal, [[m.x - dir * 170, -40], [m.x - dir * 90, 6], [t.x, t.y], [m.x + dir * 100, 150], [m.x + dir * 150, 220]], { w: 17, len: 130, travel: 470, life: 540, delay: d - 250, d1: 390, ease: 'lin', glow: col, fin: 40, fout: 60 });
        cut(c, t.x - dir * 92, t.y - 66, t.x + dir * 92, t.y + 60, { w: 15, bow: 16 * dir, col, ink, delay: d - 40, sweep: 90, hold: 260, life: 720 });
      };
      X(1, '#5ac0ff', '#12206a', H, 'bolt'); X(-1, '#ff7a2a', '#5a0a14', D2, 'fire');
      c.each((q, i, d) => { hitFx(c, q, H + d, { r: 22, cols: ['#ffffff', '#c8f0ff', '#5ab8ff'], heavy: i === 0 }); hitFx(c, q, D2 + d, { r: 26, cols: ['#ffffff', '#fff0a0', '#ff7a2a'], heavy: i === 0 }); k.boltRain(q.x, footY(q), { n: 3, spread: 44, gap: 40, w: 2.6, color: '#e8f8ff', glow: '#5ab8ff', delay: H + d - 20 }); k.flames(q.x, footY(q) + 2, { w: 54, h: 46, n: 7, delay: D2 + d, life: 640 }); });
      puffs(c, t.x, footY(t) - 6, { behind: true, v: 'fire', n: 8, r: 58, s: 1.3, sy: 0.3, delay: D2 + 10, rise: 26, life: 680 });
      quakeFx(c, m.x, 126, { col: '#ffc08a', delay: D2, h: 24, r: 150 });
      bloom(c, t.x, t.y, D2, '#ffb070');
      // からみあって 天へ
      const up = (s) => Array.from({ length: 8 }, (_, i) => [m.x + s * Math.cos(i * 1.15) * (46 - i * 3), 128 - i * 26]);
      dragon(c, 'bolt', up(1), { behind: true, w: 9, len: 84, travel: 620, life: 640, delay: D2 + 220, glow: '#4a9aff', exit: true, fin: 80 });
      dragon(c, 'fire', up(-1), { behind: true, w: 9, len: 84, travel: 620, life: 640, delay: D2 + 220, glow: '#ff6a2a', exit: true, fin: 80 });
    },
  },
  // 八竜影分身の術: 火の 里 → けむりと ともに 影分身が ならんで 印を むすぶ → 八ひきの 火竜が つぎつぎに 天から おそいかかる → 火の 花
  ox_o11_hachiryu: {
    charge: { color: '#ff8a2a', color2: '#ffe27a' }, sfx: 'ax_o11_hachiryu', allyFx: 'fire', rich: ['#ffffff', '#ffe27a', '#ff7a2a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'hinosato');
      // 影分身（前の 左右に 6人）。ドロン
      const at6 = [[22, 116], [234, 116], [52, 124], [204, 124], [84, 131], [172, 131]];
      at6.forEach(([px, py], i) => { const d = i * 55; puffs(c, px, py - 6, { v: 'white', n: 3, r: 10, s: 0.75, delay: d, life: 420, gap: 14 }); sprite(c, 'hokage', { keys: [[0, px, py + 2, 0.7], [90, px, py - 4, 1.05, 0, 1, 'out'], [160, px, py, 1], [H - 260, px, py, 1], [H - 200, px, py + 3, 0.94], [H - 60, px + (px < 128 ? 14 : -14), py - 60, 0.7, px < 128 ? 0.5 : -0.5, 0.9, 'out']], delay: d + 40, life: H - 70, fin: 30, fout: 90, flip: px > 128, sway: 0.03, ph: i }); });
      // 八ひきの 火竜（1ぴきずつ 色が ちがう）
      const pals = ['fire', 'gold', 'pink', 'violet', 'fire', 'bolt', 'gold', 'wind'], gl = { fire: '#ff6a2a', gold: '#ffc03a', pink: '#ff6a9a', violet: '#b06aff', bolt: '#5aa8ff', wind: '#5affb0' };
      for (let i = 0; i < 8; i++) {
        const s = i % 2 ? 1 : -1, r = Math.floor(i / 2), t = c.targets[i % c.n], bx = m.x + s * (44 + r * 24), d0 = 250 + i * 46, hitAt = H - 40 + i * 62;
        // のぼる（敵の うしろ）→ おりて くる（手前）
        if (i < 6) dragon(c, pals[i], [[bx, 160], [bx + s * 14, 110], [bx - s * 8, 60], [bx + s * 10, 10], [bx, -60]], { behind: true, w: 8.5, len: 88, travel: hitAt - d0 - 120, life: hitAt - d0 - 100, delay: d0, d1: 300, ease: 'in', glow: gl[pals[i]], fin: 60, fout: 60 });
        dragon(c, pals[i], [[m.x + s * (60 + r * 30), -50], [m.x + s * (74 + r * 22), 16], [m.x + s * (40 + r * 10), 60], [t.x, t.y], [t.x - s * 20, t.y + 90]], { w: 12, len: 130, travel: 520, life: 560, delay: hitAt - 300, d1: 330, ease: 'lin', glow: gl[pals[i]], fin: 30, fout: 80 });
        fx.sparks(t.x, t.y, { colors: ['#ffffff', gl[pals[i]]], n: 6, speed: 150, delay: hitAt, life: 380, len: 8 });
        if (i % 2 === 0) puffs(c, t.x, t.y, { v: 'fire', n: 3, r: 18, s: 0.8, delay: hitAt, life: 420, gap: 10 });
      }
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 22, cols: ['#ffffff', '#fff0a0', '#ff7a2a'], heavy: i === 0 }); k.flames(t.x, footY(t) + 2, { w: 46, h: 44, n: 6, delay: H + d + 40, life: 700 }); });
      // さいごの 火の 花
      const E = H + 440;
      dome(c, m.x, 126, c.all ? 120 : 82, ['#ff5a1a', '#ffc03a', '#fff8d0'], { delay: E, life: 420, fout: 300, a: 0.7 });
      for (let i = 0; i < 12; i++) { const a = -Math.PI * (i + 0.5) / 12; stream(c, [[m.x, 120], [m.x + Math.cos(a) * 60, 112 + Math.sin(a) * 62], [m.x + Math.cos(a) * 118, 124 + Math.sin(a) * 76]], { cols: ['#ff4a1a', '#ffb02a', '#fff6c0'], w: 4, grow: 220, tail: 60, life: 380, fout: 160, delay: E, lines: 1, behind: true }); }
      quakeFx(c, m.x, 126, { col: '#ffb04a', delay: E, h: 22, r: 150 });
      bloom(c, m.x, 100, E, '#ffb050'); fx.hitStop(240, E, 2);
    },
  },
  // 真理のとびら・大呪文: とびらの 間 → 大きな 石の とびらが せり上がる → ゆっくり 開いて 赤い 光が もれる → とびらの 中から 赤い 大爆発
  ox_o11_tobira: {
    charge: { color: '#ff4a6a', color2: '#ffffff' }, sfx: 'ax_o11_tobira', allyFx: 'fire', rich: ['#ffffff', '#ffd0a0', '#ff3a4a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, gx = 128, gy = 66;
      back(c, 'tobira');
      fx.add({ kind: 'o11BGate', back: true, x: gx, y: gy, s: 1.02, open0: 380, open1: H - 40, life: c.len - 60, fin: 160, fout: 360 });
      quakeFx(c, gx, 122, { col: '#d8b8e8', h: 12, r: 90, delay: 60 }); fx.hitStop(260, 60, 0.8);
      fanFx(c, gx, gy, { behind: true, color: '#ff6a7a', a: 0.4, n: 18, r: 220, delay: 520, life: H - 360, spin: 0.8 });
      // とびらへ すいこまれる 光と 錬成の 字
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 120 + hash(i) * 40; sprite(c, i % 3 ? 'star' : 'crest_light', { keys: [[0, gx + Math.cos(a) * r, gy + Math.sin(a) * r * 0.7, 0.9], [420, gx + Math.cos(a + 1.4) * 14, gy + Math.sin(a + 1.4) * 14, 0.2, 4, 0.4, 'in']], delay: 260 + i * 16, life: 430, fin: 90, fout: 60, behind: true, add: true, a: 0.8 }); }
      k.bolt(gx - 40, 8, gx - 60, 118, { w: 1.8, color: '#ffd8e8', glow: '#ff3a5a', delay: 460, life: 260 }); k.bolt(gx + 40, 8, gx + 64, 118, { w: 1.8, color: '#ffd8e8', glow: '#ff3a5a', delay: 620, life: 260 });
      // 赤い 光の 川が とびらから 敵へ
      c.each((t, i, d) => k.beam(gx, gy + 4, t.x, t.y, { w: c.all ? 11 : 17, color: '#ff4a3a', glow: '#ff2a4a', core: '#fff0d0', delay: H - 150 + d, life: 420, burst: false }));
      fx.glow(gx, gy + 6, { color: '#ff5a4a', r: 96, delay: H - 170, life: 420, alpha: 0.7 }); fx.glow(gx, gy + 6, { color: '#fff4d8', r: 56, delay: H - 150, life: 360, alpha: 1 });
      dome(c, m.x, 128, c.all ? 142 : 104, ['#d8122a', '#ff7a2a', '#fff4d0'], { delay: H, life: 440, fout: 330, sy: 0.72 });
      puffs(c, m.x, 100, { v: 'red', n: 9, r: 100, s: 1.45, sy: 0.4, delay: H + 10, life: 760, rise: 34, behind: true }); puffs(c, m.x, 116, { v: 'fire', n: 4, r: 88, s: 0.8, sy: 0.15, delay: H + 60, life: 480, rise: 18 });
      quakeFx(c, m.x, 126, { col: '#ff9a7a', delay: H, h: 28, r: 160 });
      k.speedLines(gx, gy, { color: '#ffd0c0', n: 24, r0: 30, r1: 200, delay: H - 60, life: 340 });
      bloom(c, m.x, 90, H, '#ff8a6a', 200); k.shockwave(m.x, m.y, { r0: 20, r1: 190, color: '#ff8a7a', w: 4, delay: H + 20, n: 2, gap: 130, life: 520 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 27, cols: ['#ffffff', '#ffd8a0', '#ff3a3a'], heavy: i === 0, n: 18 }); k.debris(t.x, t.y + 8, { n: 5, colors: ['#8a7898', '#c8b8d0', '#4a3a58'], up: 150, delay: H + d + 20, size: 2.2 }); });
    },
  },
  // 熱と風の全館運転: 機械室 → 制御ばんの レバーが オン・大きな ファンが まわりだす → 赤い 火竜の 熱風 → 青い 冷風と 氷 → みどりの かん気の 風が 味方へ
  ox_o11_zenkan: {
    charge: { color: '#ff8a4a', color2: '#4ac8ff' }, sfx: 'ax_o11_zenkan', allyFx: 'wind', rich: ['#ffffff', '#ffb06a', '#8ae0ff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, D2 = H + 200;
      back(c, 'kikai');
      const F0 = { behind: true, life: c.len - 80, fin: 160, fout: 300 };
      sprite(c, 'fan_case', { ...F0, keys: [[0, 128, 66, 0.6], [200, 128, 66, 1.06, 0, 1, 'back']] });
      const spinK = [[0, 128, 66, 0.6, 0], [200, 128, 66, 1.06, 0.6, 1, 'back'], [500, 128, 66, 1.06, 6, 1, 'in'], [c.len, 128, 66, 1.06, 6 + (c.len - 500) / 1000 * 26, 1, 'lin']];
      sprite(c, 'fan_blade', { ...F0, keys: spinK, ghost: 2, ghostMs: 9 });
      sprite(c, 'fan_grill', { ...F0, keys: [[0, 128, 66, 0.6], [200, 128, 66, 1.06, 0, 1, 'back']] });
      sprite(c, 'panel', { keys: [[0, 28, 176, 1], [190, 28, 84, 1.05, 0, 1, 'back'], [700, 28, 84, 1.05], [900, 28, 184, 1, 0, 1, 'in']], life: 900, flashAt: 300 });
      txt(c, 'ウンテン カイシ!', 92, 46, { size: 12, color: '#ffffff', ink: '#0e2a4a', delay: 300, life: 480 });
      fx.sparks(38, 74, { colors: ['#ffffff', '#ffd83a'], n: 8, speed: 90, delay: 300, life: 320 });
      // 1) 熱風: 左の ダクトから 火竜
      dragon(c, 'fire', [[84, 20], [118, 30], [60, 58], [40, 100], [96, 112], [m.x, m.y + 4], [m.x + 70, 76], [220, 40], [300, 20]], { w: 14, len: 150, travel: 1000, life: 1040, delay: H - 640, d1: 470, ease: 'io', glow: '#ff6a2a', fin: 80, fout: 140 });
      for (let i = 0; i < 4; i++) stream(c, bez(82, 14 + i * 4, 90 + i * 6, m.y - 4 + i * 16, 284, m.y - 30 + i * 20), { cols: ['#e8341a', '#ff9a3a', '#fff0b0'], w: 5.5, grow: 300, tail: 170, life: 420, delay: H - 300 + i * 40, a: 0.8, ease: 'in' });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 21, cols: ['#ffffff', '#fff0a0', '#ff7a2a'], heavy: i === 0 }); k.flames(t.x, footY(t) + 2, { w: 40, h: 40, n: 6, delay: H + d - 30, life: 260, embers: false }); });
      // 2) 冷風: 右の ダクトから 氷の 風
      for (let i = 0; i < 6; i++) stream(c, bez(174, 12 + i * 4, 166 - i * 5, m.y - 10 + i * 13, -26, m.y - 34 + i * 15), { cols: ['#2a8ae8', '#a8ecff', '#ffffff'], w: 6, grow: 260, tail: 190, life: 460, delay: D2 - 170 + i * 26, a: 0.85, ease: 'in' });
      c.each((t, i, d) => { hitFx(c, t, D2 + d, { r: 24, cols: ['#ffffff', '#d8f8ff', '#5ac8ff'], heavy: i === 0 }); for (let q = 0; q < 5; q++) { const a = -Math.PI * (0.12 + q * 0.19); sprite(c, 'icicle', { keys: [[0, t.x, footY(t) + 2, 0.2, a + Math.PI / 2], [110, t.x + Math.cos(a) * 17, footY(t) + Math.sin(a) * 13, 1.15, a + Math.PI / 2, 1, 'back'], [520, t.x + Math.cos(a) * 17, footY(t) + Math.sin(a) * 13, 1.15]], delay: D2 + d + 10, life: 560, fin: 20, fout: 180 }); } k.shapes(t.x, t.y, { shape: 'flake', n: nOf(c, 9), colors: ['#ffffff', '#a8f0ff'], speed: 110, size: 4, delay: D2 + d, life: 560 }); });
      puffs(c, m.x, 112, { behind: true, v: 'aqua', n: 8, r: 96, s: 1.1, sy: 0.25, delay: D2 + 20, life: 620 });
      quakeFx(c, m.x, 126, { col: '#c8f0ff', delay: D2, h: 20, r: 150 }); bloom(c, m.x, 96, D2, '#a8ecff');
      // 3) かん気の 風
      toParty(c, D2 + 260, ['#ffffff', '#e0ffd0', '#5ae88a'], { x: 128, y: 66 });
      for (let i = 0; i < 8; i++) sprite(c, 'leaf_g', { keys: [[0, 128, 66, 0.6], [560, 20 + i * 31, 150, 1.2, 7 + i, 1, 'out']], delay: D2 + 240 + i * 18, life: 560, fout: 140, sway: 0.4, ph: i });
    },
  },
};
