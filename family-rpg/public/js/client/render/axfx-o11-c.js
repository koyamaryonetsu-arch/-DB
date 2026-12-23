// 第137回 F（o11）: 幻の 大技 その3（人と妖怪のきずな・たいほ霊丸・霊丸・昇天破・雨ふり飛竜昇天破・太極・ギガ・スレイブ・鬼の手・PTA総出動）
// ・構えの 技（きずな・霊丸・昇天破）は 味方の いる 画面の 下に 守りの 光。やり返す 時の 絵は ox_o11_kizuna_kaze・ox_o11_reitornado（battle-r86a.js・battle-r84b.js から よぶ）
import { sprite, back, cut, dome, fanFx, bglow, stream, dragon, puffs, quakeFx, hitFx, toParty, nOf, footY, hash, rnd, lerp, TAU, bez, bloom, partyXs } from './axfx-o11-kit.js';
import { archY } from './axfx-o11-art-scene3.js';
import { txt } from './axfx-o4-kit.js';

const mid = (c) => ({ x: c.center.x, y: Math.min(c.H - 34, Math.max(64, c.center.y)) });
// うず: まん中へ／上へ まきあがる 道
export const coil = (x, y0, y1, r0, r1, turns, ph = 0, sy = 0.34, n = 5) => { const N = Math.round(turns * n * 2); return Array.from({ length: N + 1 }, (_, i) => { const u = i / N, a = ph + u * turns * TAU, r = lerp(r0, r1, u); return [x + Math.cos(a) * r, lerp(y0, y1, u) + Math.sin(a) * r * sy]; }); };

export const O11_C = {
  // 人と妖怪のきずな（構え）: 夕やけの 赤い 橋 → 左から 人、右から 妖怪が わたって まん中で 手を つなぐ → 紋章が 天に のぼる → 味方の らんへ 光の 守り
  ox_o11_kizuna: {
    charge: { color: '#ffb0a0', color2: '#ffffff' }, sfx: 'ax_o11_kizuna', allyFx: 'shield', rich: ['#ffffff', '#ffd8a8', '#ff8a7a'],
    play(fx, c) {
      const { k } = c, H = c.hit;
      back(c, 'hashi');
      const walk = (n, i, s) => { const X0 = s > 0 ? -26 - i * 4 : 282 + i * 4, X1 = 128 - s * (13 + i * 23), K = [], d = i * 70, T = H - 260 - d; for (let q = 0; q <= 6; q++) { const x = lerp(X0, X1, q / 6); K.push([T * q / 6, x, archY(x) - 17, 1, 0, 1, 'lin']); } K.push([H - d, X1, archY(X1) - 17], [H - d + 90, X1, archY(X1) - 24, 1, 0, 1, 'out'], [H - d + 180, X1, archY(X1) - 17, 1, 0, 1, 'in'], [H - d + 270, X1, archY(X1) - 23, 1, 0, 1, 'out'], [H - d + 360, X1, archY(X1) - 17, 1, 0, 1, 'in']); sprite(c, n, { behind: true, keys: K, delay: d, life: c.len - d - 60, fout: 300, flip: s < 0, z: 0.86, sway: 0.09, swayMs: 85, ph: i * 1.7 }); };
      ['hito_jii', 'hito_mom', 'hito_dad', 'hito_girl', 'hito_kid'].forEach((n, q) => walk(n, 4 - q, 1));
      ['yk_oni', 'yk_chochin', 'yk_kasa', 'yk_neko', 'yk_kappa'].forEach((n, q) => walk(n, 4 - q, -1));
      sprite(c, 'rail', { behind: true, x: 128, y: 78, life: c.len, fin: 200, fout: 360 });
      // まん中で 手を つなぐ → 紋章
      fanFx(c, 128, 44, { behind: true, color: '#fff0b0', a: fx.tempo > 1.4 ? 0.12 : 0.3, n: 14, r: 210, delay: H - 180, life: 900 });
      bglow(c, 128, 58, 60, '#ffe8a0', { delay: H - 220, life: 760 });
      sprite(c, 'crest', { behind: true, keys: [[0, 128, 56, 0.1], [220, 128, 40, 1.7, 0, 1, 'back'], [560, 128, 38, 1.8], [760, 128, 20, 2.2, 0, 0, 'in']], delay: H - 200, life: 770, glow: '#ffe08a', glowA: 0.8 });
      for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.08 + i * 0.093), kind = i % 2 ? 'sakura' : 'leaf'; sprite(c, kind, { keys: [[0, 128, 52, 0.6], [320, 128 + Math.cos(a) * 80, 52 + Math.sin(a) * 34, 1.7, 3, 1, 'out'], [1000, 128 + Math.cos(a) * 112, 130, 1.4, 8]], delay: H - 60 + i * 12, life: 900, fout: 300, sway: 0.5, ph: i }); }
      // 味方の らんへ: 光の 守り
      toParty(c, H - 120, ['#ffffff', '#ffe8c0', '#ff8a7a'], { x: 128, y: 46 });
      partyXs(c).forEach((x, i) => { k.shockwave(x, c.H + 2, { r0: 6, r1: 34, color: i % 2 ? '#ffb0a0' : '#ffffff', w: 3, sy: 0.7, delay: H + 60 + i * 40, life: 640, n: 2, gap: 160 }); });
      dome(c, 128, c.H + 6, 150, ['#ff8a6a', '#ffd8b0', '#ffffff'], { delay: H + 60, life: 620, fout: 460, sy: 0.2, a: 0.55 });
      k.sparkles(128, 122, { n: 10, colors: ['#ffffff', '#ffd8a0'], r: 100, size: 6, delay: H + 80, life: 480 });
    },
  },
  // きずなの 風（ためた 力を 返す）: 人と 妖怪が 大きな 風に のって 左から 右へ
  ox_o11_kizuna_kaze: {
    sfx: 'ax_o11_kaze', allyFx: 'wind', rich: ['#ffffff', '#ffe8c0', '#ff8a7a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'hashi', { life: 1000, fin: 120, fout: 320 });
      ['hito_kid', 'yk_kitsune', 'yk_oni', 'yk_neko', 'hito_dad', 'yk_kappa'].forEach((n, i) => sprite(c, n, { keys: [[0, -40, 70 + (i % 3) * 22, 1], [H - 60 - i * 40, m.x - 20, m.y - 14 + (i % 3) * 14, 1.15, 0.2, 1, 'in'], [H + 200 - i * 30, 300, 40 + (i % 3) * 24, 1.2, 0.5, 1, 'lin']], delay: i * 46, life: H + 210, fin: 60, fout: 90, ghost: 3, ghostMs: 40, ghostCol: '#fff0d8', bob: 4, ph: i }));
      for (let i = 0; i < 5; i++) stream(c, bez(-30, m.y - 44 + i * 18, m.x - 30, m.y - 60 + i * 26, 290, m.y - 40 + i * 14), { cols: [i % 2 ? '#ff8a6a' : '#e8b0ff', '#ffe8d0', '#ffffff'], w: 8, grow: 300, tail: 200, life: 480, delay: H - 250 + i * 34, a: 0.85, ease: 'in' });
      bloom(c, m.x, m.y, H, '#e89a70', 110); quakeFx(c, m.x, 126, { col: '#ffe0c0', delay: H, h: 22 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 26, cols: ['#ffffff', '#ffe8c0', '#ff8a5a'], heavy: i === 0 }); cut(c, t.x - 56, t.y + 30, t.x + 56, t.y - 34, { w: 9, bow: 14, col: '#ffb08a', ink: '#8a2a3a', delay: H + d - 30, life: 420 }); });
    },
  },
  // 最後の一発・たいほ霊丸: 夜の 町・パトカー → 星の バッジの 入った 青い 玉が ふくらむ → まっすぐ とぶ → 大きな 手じょうに かわって ガシャン！
  ox_o11_taiho: {
    charge: { color: '#5ab8ff', color2: '#ffffff' }, sfx: 'ax_o11_taiho', allyFx: 'bolt', rich: ['#ffffff', '#a8ecff', '#3a8aff'],
    play(fx, c) {
      const { k } = c, H = c.hit, t = c.t, o = { x: Math.max(40, Math.min(c.W - 40, c.from.x - 26)), y: 108 };
      back(c, 'yorumachi');
      sprite(c, 'patrol', { behind: true, keys: [[0, -50, 98, 1.05], [330, 38, 98, 1.05, 0, 1, 'out'], [370, 36, 98, 1.05, -0.03], [430, 37, 98, 1.05, 0]], life: c.len - 60, fout: 300, delay: 40 });
      sprite(c, 'patrol', { behind: true, flip: true, keys: [[0, 306, 98, 1.05], [330, 218, 98, 1.05, 0, 1, 'out'], [370, 220, 98, 1.05, 0.03], [430, 219, 98, 1.05, 0]], life: c.len - 160, fout: 300, delay: 130 });
      // ためる: 光が 玉に あつまる
      k.gather(o.x, o.y - 24, { colors: ['#ffffff', '#8ae0ff', '#3a8aff'], n: 9, r: 70, waves: 2, gap: 140, life: 300 });
      for (let i = 0; i < 4; i++) stream(c, coil(o.x, o.y - 24, o.y - 24, 64 - i * 6, 6, 1.1, i * 1.57, 0.8), { cols: ['#1a5ae0', '#7ad8ff', '#ffffff'], w: 2.6, grow: 380, tail: 90, life: 420, delay: 60 + i * 40, ease: 'in', lines: 1 });
      sprite(c, 'reidan', { keys: [[0, o.x, o.y - 24, 0.1], [380, o.x, o.y - 24, 0.95, 0, 1, 'back'], [H - 210, o.x, o.y - 26, 1.05, 0.2], [H, t.x, t.y, 1.35, 3.2, 1, 'in']], life: H + 10, fin: 30, fout: 20, shakeA: 1.4, glow: '#3a9aff', glowR: 34, glowA: 0.8, ghost: 5, ghostMs: 22 });
      stream(c, [[o.x, o.y - 26], [lerp(o.x, t.x, 0.5), lerp(o.y - 26, t.y, 0.5)], [t.x, t.y]], { cols: ['#1a5ae0', '#7ad8ff', '#ffffff'], w: 12, grow: 200, life: 420, fout: 240, delay: H - 200, ease: 'in' });
      k.speedLines(t.x, t.y, { color: '#c8ecff', n: 22, r0: 26, r1: 180, delay: H - 90, life: 280 });
      hitFx(c, t, H, { r: 26, cols: ['#ffffff', '#c8f0ff', '#3a8aff'], heavy: true, n: 20 }); bloom(c, t.x, t.y, H, '#8ad0ff');
      dome(c, t.x, 126, 74, ['#2a6af0', '#8ae0ff', '#ffffff'], { delay: H, life: 380, fout: 280, a: 0.75 });
      // 手じょうが まわりながら 出て、ガシャン と しまる
      const D = H + 190;
      sprite(c, 'tejou', { keys: [[0, t.x, t.y - 46, 0.4, -3.4, 0], [190, t.x + 10, t.y - 40, 1.5, -0.3, 1, 'out'], [270, t.x + 20, t.y - 46, 1.6, 0], [350, t.x + 38, t.y - 4, 1.4, 0, 1, 'in'], [400, t.x + 38, t.y - 7, 1.48, 0.05], [460, t.x + 38, t.y - 5, 1.42, 0]], delay: D - 170, life: 900, fin: 30, fout: 260, flashAt: 350, glow: '#8ad8ff', glowR: 34, glowA: 0.4 });
      const G = D + 180; fx.hitStop(200, G, 1.8); k.shockwave(t.x, t.y + 4, { r0: 16, r1: 78, color: '#ffe08a', w: 3, delay: G, life: 380 }); fx.sparks(t.x, t.y + 6, { colors: ['#ffffff', '#ffe08a'], n: 16, speed: 170, delay: G, life: 420, len: 8 });
      txt(c, 'ガシャン!', t.x, Math.max(30, t.y - 46), { size: 19, color: '#ffffff', ink: '#1a3a9a', delay: G, life: 480, rot: -0.08 });
      for (let i = 0; i < 6; i++) sprite(c, 'star', { keys: [[0, t.x, t.y, 0.4], [420, t.x + Math.cos(i * 1.05) * 66, t.y + Math.sin(i * 1.05) * 40, 1.3, 5, 1, 'out']], delay: G, life: 460, fout: 240 });
    },
  },
  // 霊丸・昇天破（構え）: 雲の 上の 武舞台 → 風の 竜が ゆっくり うずを まいて とりまく → 青い 霊丸が 2つ そのまわりを まわる → 足もとに 力の うず
  ox_o11_shoutenha: {
    charge: { color: '#7af0c0', color2: '#8ad8ff' }, sfx: 'ax_o11_shoutenha', allyFx: 'wind', rich: ['#ffffff', '#c8ffe0', '#6ac8ff'],
    play(fx, c) {
      const { k } = c, H = c.hit;
      back(c, 'butai');
      for (let i = 0; i < 3; i++) stream(c, coil(128, 132, 14, 104 - i * 10, 40, 1.6, i * 2.1), { behind: i < 2, cols: ['#1f9a7a', '#8af0c8', '#ffffff'], w: 5, grow: 620, tail: 190, life: 900, fout: 240, delay: 40 + i * 90, ease: 'io', a: 0.75 });
      // 竜が まきつく → 正面で とまって ほえる
      dragon(c, 'wind', [[-40, 120], [60, 132], [200, 126], [226, 88], [120, 66], [34, 74], [60, 36], [140, 26], [196, 44], [172, 66]], { behind: true, w: 17, len: 330, travel: H + 40, life: c.len - 80, d1: 560, ease: 'io', glow: '#5affb8', fout: 320, amp: 3 });
      // 霊丸 2つ
      for (const s of [0, 1]) { const K = []; for (let i = 0; i <= 26; i++) { const a = s * Math.PI + i * 0.5, r = lerp(110, 62, Math.min(1, i / 12)); K.push([i * 62, 128 + Math.cos(a) * r, 82 + Math.sin(a) * r * 0.36, Math.sin(a) > 0 ? 0.72 : 0.52, i * 0.4, 1, 'lin']); } sprite(c, 'reidan', { keys: K, delay: 160, life: c.len - 330, fin: 160, fout: 260, glow: '#3a9aff', glowR: 26, glowA: 0.7, ghost: 4, ghostMs: 40 }); }
      txt(c, 'ゴゴゴゴ', 128, 36, { size: 15, color: '#e8fff4', ink: '#0a5a4a', delay: H - 300, life: 620, rot: -0.04 });
      bloom(c, 128, 70, H, '#8affd0'); fx.hitStop(300, H, 1.2);
      k.shockwave(128, 124, { r0: 20, r1: 190, color: '#a8ffe0', w: 3, sy: 0.3, delay: H, n: 3, gap: 110, life: 560 });
      quakeFx(c, 128, 126, { col: '#c8ffe8', delay: H, h: 18, r: 150 });
      k.debris(128, 126, { n: 14, colors: ['#e8e0cc', '#b8a890', '#ffffff'], up: 150, g: -20, spread: 1.4, delay: H - 60, size: 2 });
      toParty(c, H + 60, ['#ffffff', '#c8ffe8', '#4ae0b0'], { x: 128, y: 70 });
    },
  },
  // 霊丸・昇天破（やり返す）: 風の 竜が 地面から 天へ、敵を まきこんで のぼる。霊丸が 2つ いっしょに
  ox_o11_reitornado: {
    sfx: 'ax_o11_kaze', allyFx: 'wind', rich: ['#ffffff', '#c8ffe0', '#6ac8ff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, w = c.all ? 78 : 44;
      back(c, 'butai', { life: 1050, fin: 120, fout: 320 });
      for (let i = 0; i < 6; i++) stream(c, coil(m.x, 134, -20, w * 0.7, w * 1.3, 1.7, i * 1.05, 0.26), { behind: i % 2 > 0, cols: ['#148a6a', '#7af0c0', '#ffffff'], w: 7, grow: 460, tail: 260, life: 760, fout: 220, delay: 20 + i * 44, ease: 'io', a: 0.85 });
      dragon(c, 'wind', [[m.x - w, 170], ...coil(m.x, 126, -40, w * 0.8, w, 1.5, Math.PI * 0.8, 0.3)], { w: 15, len: 200, travel: 860, life: 900, delay: 60, exit: true, ease: 'io', glow: '#5affb8', fin: 60 });
      for (let s = 0; s < 2; s++) { const t = c.targets[s % c.n]; sprite(c, 'reidan', { keys: [[0, m.x + (s ? 90 : -90), 150, 0.4], [H - 40 + s * 130, t.x, t.y, 0.95, 4, 1, 'in']], life: H - 20 + s * 130, fin: 20, fout: 20, glow: '#3a9aff', glowR: 28, ghost: 5, ghostMs: 20 }); hitFx(c, t, H + s * 130, { r: 22, cols: ['#ffffff', '#c8f0ff', '#3a8aff'], heavy: s === 0 }); }
      c.each((t, i, d) => { hitFx(c, t, H + d + 60, { r: 22, cols: ['#ffffff', '#d0ffe8', '#3ad8a0'] }); k.debris(t.x, footY(t), { n: 4, up: 190, delay: H + d, colors: ['#e8e0cc', '#b8a890'] }); });
      bloom(c, m.x, m.y, H, '#70d8b0', 120); quakeFx(c, m.x, 126, { col: '#c8ffe8', delay: H - 60, h: 20 });
    },
  },
  // 雨ふり飛竜昇天破: 大雨 → 水の 竜が 敵を まきこんで 天へ のぼる 大竜巻 → 雨つぶの やり 4本 → 雲が われて 虹
  ox_o11_amefuri: {
    charge: { color: '#6ac8ff', color2: '#ffffff' }, sfx: 'ax_o11_amefuri', allyFx: 'ice', rich: ['#ffffff', '#c8f4ff', '#3aa8ff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, w = c.all ? 84 : 48;
      back(c, 'ooame');
      txt(c, 'ザーーッ', 58, 50, { size: 14, color: '#d8f4ff', ink: '#1a3a7a', delay: 100, life: 420, rot: 0.1 });
      k.splash(m.x, 122, { n: 16, power: 1.3, delay: 230 });
      for (let i = 0; i < 6; i++) stream(c, coil(m.x, 138, -24, w * 0.5, w * 1.35, 1.8, i * 1.05, 0.26), { behind: i % 2 > 0, cols: ['#1a6ad0', '#7ad8ff', '#ffffff'], w: c.all ? 8 : 6.5, grow: 560, tail: 300, life: 860, fout: 260, delay: H - 600 + i * 55, ease: 'io', a: 0.85 });
      dragon(c, 'water', [[m.x - w * 1.6, 190], [m.x - w, 134], ...coil(m.x, 116, 10, w * 0.95, w * 0.8, 1.35, Math.PI * 0.75, 0.32), [m.x + 20, -60], [m.x + 40, -130]], { w: 17, len: 210, travel: 1180, life: 1200, delay: H - 680, ease: 'io', glow: '#4ab8ff', fin: 80 });
      c.each((t, i, d) => { hitFx(c, t, H + d, { r: 24, cols: ['#ffffff', '#c8f4ff', '#2a9aff'], heavy: i === 0 }); k.splash(t.x, footY(t), { n: nOf(c, 14), power: 1.2, delay: H + d }); });
      bloom(c, m.x, m.y, H, '#a8e8ff'); quakeFx(c, m.x, 126, { col: '#a8e4ff', delay: H, h: 22, r: 150 });
      // 雨つぶの やり
      for (let q = 0; q < 4; q++) { const t = c.targets[(q * 2 + 1) % c.n], d = H + 200 + q * 170; sprite(c, 'mizuyari', { keys: [[0, t.x + 46, -40, 0.9, 0.42], [130, t.x, t.y, 1.2, 0.42, 1, 'in']], delay: d - 130, life: 150, fin: 10, fout: 20, ghost: 4, ghostMs: 14 }); k.splash(t.x, t.y + 6, { n: 6, delay: d }); k.shockwave(t.x, t.y, { r0: 4, r1: 36, color: '#c8f4ff', w: 2.2, delay: d, life: 300 }); }
      // 虹
      sprite(c, 'niji', { behind: true, x: 128, y: 74, delay: H + 420, life: c.len - H - 440, fin: 160, fout: 240, a: 0.85, wipe: 380, wipeDir: 'x' });
      if (!(fx.tempo > 1.4)) fanFx(c, 128, -10, { behind: true, color: '#fff6d0', a: 0.3, n: 12, r: 220, delay: H + 420, life: c.len - H - 440 });
    },
  },
  // 太極・ギガ・スレイブ: 太極の 宇宙 → 白い 竜と 黒い 竜が まわって 大きな 太極に → ちぢんで 金の ふちの 黒い 星 → おちて すいこみ → 金と むらさきの 大爆発
  ox_o11_taikyoku: {
    charge: { color: '#c08aff', color2: '#ffffff' }, sfx: 'ax_o11_taikyoku', allyFx: 'dark', rich: ['#ffffff', '#ffe08a', '#a05aff'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit, cy = 58;
      back(c, 'taikyoku');
      const ring = (ph) => Array.from({ length: 15 }, (_, i) => { const a = ph + i * 0.62, r = lerp(128, 34, Math.min(1, i / 11)); return [128 + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62]; });
      dragon(c, 'white', ring(Math.PI), { behind: true, w: 14, len: 150, travel: 720, life: 640, ease: 'io', glow: '#c8dcff', fin: 100, fout: 160 });
      dragon(c, 'black', ring(0), { behind: true, w: 14, len: 150, travel: 720, life: 640, ease: 'io', glow: '#8a3aff', fin: 100, fout: 160 });
      sprite(c, 'taiji', { behind: true, keys: [[0, 128, cy, 0.3, 0, 0], [240, 128, cy, 1.25, 3, 1, 'out'], [430, 128, cy, 1.32, 5.4, 1, 'lin'], [560, 128, 40, 0.3, 10, 1, 'in']], delay: 420, life: 570, fin: 100, fout: 30, glow: '#e8c8ff', glowR: 60, glowA: 0.6 });
      // 強くなった 力が ぬけて いく（敵から 白と 黒の 光）
      c.each((t, i) => { for (let q = 0; q < 3; q++) stream(c, bez(t.x, t.y, lerp(t.x, 128, 0.4) + (q - 1) * 40, 70, 128, cy), { cols: q % 2 ? ['#2a1a5a', '#8a5ae8', '#e8d8ff'] : ['#8a9ae0', '#e8f0ff', '#ffffff'], w: 3.2, grow: 260, tail: 60, life: 340, delay: 540 + q * 50 + i * 20, ease: 'in', lines: 1 }); });
      // 黒い 星 → おちる
      sprite(c, 'kuroboshi', { keys: [[0, 128, 40, 0.1], [140, 128, 36, 1.3, 0.6, 1, 'back'], [240, 128, 30, 1.4, 1], [380, m.x, m.y + 2, 1.05, 3, 1, 'in'], [470, m.x, m.y + 2, 0.5, 5, 1, 'in']], delay: H - 380, life: 480, fin: 20, fout: 30, glow: '#a05aff', glowR: 54, glowA: 0.9, ghost: 3 });
      k.gather(m.x, m.y, { colors: ['#ffffff', '#ffe08a', '#c08aff'], n: 16, r: 120, waves: 2, gap: 70, life: 220, delay: H - 130 });
      k.speedLines(m.x, m.y, { color: '#e8d0ff', n: 26, r0: 24, r1: 200, delay: H - 120, life: 300 });
      const E = H + 80;
      dome(c, m.x, 128, c.all ? 146 : 112, ['#6a2ae0', '#c89aff', '#ffffff'], { delay: E, life: 460, fout: 340, sy: 0.75 });
      puffs(c, m.x, 98, { behind: true, v: 'dark', n: 7, r: 104, s: 1.5, sy: 0.4, delay: E, life: 740, rise: 34 }); puffs(c, m.x, 104, { behind: true, v: 'gold', n: 5, r: 84, s: 1.1, sy: 0.4, delay: E + 60, life: 640, rise: 28 });
      bloom(c, m.x, 90, E, '#e0b0ff', 200); quakeFx(c, m.x, 126, { col: '#ffe08a', delay: E, h: 28, r: 160 });
      k.shockwave(m.x, m.y, { r0: 10, r1: 200, color: '#ffe08a', w: 4, delay: E, n: 2, gap: 120, life: 560 });
      c.each((t, i, d) => hitFx(c, t, H + d, { r: 26, cols: ['#ffffff', '#ffe8a0', '#a05aff'], heavy: i === 0, n: 18 }));
      for (let i = 0; i < 8; i++) sprite(c, i % 2 ? 'tama_violet' : 'star', { keys: [[0, m.x, m.y, 0.5], [700, m.x + Math.cos(i * 0.79) * 118, m.y - 10 + Math.sin(i * 0.79) * 56, 1.3, 4, 1, 'out']], delay: E + 30, life: 740, fout: 360 });
    },
  },
  // 鬼の手・PTA総出動: 夕方の 学校 → PTAの みんなが 旗を もって ならぶ「オーッ!!」→ 空から 大きな 鬼の げんこつが 3回 → お弁当が 味方へ
  ox_o11_pta: {
    charge: { color: '#ff8a6a', color2: '#ffe08a' }, sfx: 'ax_o11_pta', allyFx: 'heal', rich: ['#ffffff', '#ffe0a0', '#ff6a5a'],
    play(fx, c) {
      const { k } = c, m = mid(c), H = c.hit;
      back(c, 'gakkou');
      const team = [['hito_mom', 26, 114, 0], ['hito_dad', 230, 114, 1], ['hito_jii', 54, 124, 0], ['hito_girl', 202, 124, 1], ['hito_kid', 82, 130, 0]];
      for (const [x, d] of [[12, 0], [246, 60]]) sprite(c, 'pta_flag', { keys: [[0, x, 190, 1.2], [200, x, 88, 1.25, 0, 1, 'back'], [H + 560, x, 88, 1.25]], life: H + 600, fout: 200, delay: d, sway: 0.09, swayMs: 120, ph: d });
      team.forEach(([n, x, y, f], i) => sprite(c, n, { keys: [[0, x, 180, 1.1], [180, x, y - 6, 1.15, 0, 1, 'out'], [250, x, y, 1.1], [H - 260, x, y], [H - 180, x, y - 12, 1.12, 0, 1, 'out'], [H - 100, x, y, 1.1, 0, 1, 'in'], [H + 300, x, y], [H + 480, x, 190, 1.1, 0, 1, 'in']], flip: !!f, delay: 40 + i * 50, life: H + 490, sway: 0.05, swayMs: 100, ph: i * 2 }));
      txt(c, 'オーッ!!', 128, 60, { size: 20, color: '#ffffff', ink: '#c82a4a', delay: H - 260, life: 380, rot: -0.05 });
      // げんこつ 3回（数の 出る 間に 合わせる）
      for (let q = 0; q < 3; q++) {
        const t = c.targets[(q * 2) % c.n], d = H + q * 200, big = q === 2, s = big ? 1.5 : 1.12, px = c.all ? t.x : t.x + [-14, 14, 0][q];
        sprite(c, 'oni_fist', { keys: [[0, px + [-26, 26, 0][q], -80, s * 0.9, [0.24, -0.24, 0][q]], [150, px, t.y - 34 * s, s, 0, 1, 'in'], [190, px, t.y - 30 * s, s * 1.02], [260, px, t.y - 34 * s, s], [390, px, -96, s, 0, 1, 'in']], delay: d - 150, life: 400, fin: 30, fout: 50, ghost: 3, ghostMs: 22, ghostCol: '#ff6a5a' });
        fx.hitStop(big ? 260 : 150, d, big ? 2.4 : 1.6); quakeFx(c, px, 126, { col: '#ffd8a0', delay: d, h: big ? 26 : 16, r: big ? 150 : 80 });
        puffs(c, px, 120, { behind: true, v: 'smoke', n: big ? 6 : 3, r: big ? 60 : 34, s: 0.9, sy: 0.2, delay: d, life: 480 });
        if (big) { bloom(c, m.x, m.y, d, '#ffc08a'); dome(c, m.x, 126, c.all ? 116 : 80, ['#ff5a3a', '#ffc85a', '#fff8e0'], { delay: d, life: 360, fout: 260, a: 0.7 }); c.each((e) => hitFx(c, e, d, { r: 23, cols: ['#ffffff', '#ffe0a0', '#ff5a3a'] })); } else hitFx(c, { ...t, x: px }, d, { r: 23, cols: ['#ffffff', '#ffe0a0', '#ff5a3a'] });
        if (q === 0) c.each((e, i, dd) => { if (e !== t) hitFx(c, e, d + dd, { r: 16, cols: ['#ffffff', '#ffe0a0', '#ff5a3a'], n: 8 }); });
      }
      // お弁当と 光が 味方へ
      const E = H + 560;
      if (c.fromAlly) partyXs(c).forEach((x, i) => sprite(c, 'bento', { keys: [[0, 128, 60, 0.4], [260, x, 112, 1.1, 0.2, 1, 'out'], [420, x, 152, 0.9, 0, 1, 'in']], delay: E + i * 40, life: 420, fin: 40, fout: 60, glow: '#fff0a0', glowA: 0.5 }));
      toParty(c, E + 60, ['#ffffff', '#ffe8b0', '#7af0a0'], { x: 128, y: 60 });
    },
  },
};
