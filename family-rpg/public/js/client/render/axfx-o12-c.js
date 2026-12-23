// 第137回 G（o12）: 飛竜昇天破の達人「飛竜こうりんだん」・ポケモンマスター・月下の奇術師・会長
import {
  W, H, TAU, PI, sin, cos, seg, env, back, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex,
  spr, put, shape, fill, line, starD, heartD, glow, rays, flare, ring, smoke, ribbon, along, curve,
  backdrop, skyFill, stars, ground, scene, hits, bless, scatter, dragon, crawl, helix,
} from './axfx-o12-kit.js';
import { monsterCanvas } from './monsters.js';
import { miniBattle } from './mon-mini.js';

// ═════════════ 飛竜こうりんだん ═════════════
const JADE = { key: 'jade', c: '#2ab88a', belly: '#e8ffd8', mane: '#ffe07a', horn: '#fff6e0', eye: '#ff5a3a', glow: '#5affc0', line: '#06382e' };
const AQUA = { key: 'aqua', c: '#5ad8c8', belly: '#f4fff0', mane: '#c8fff0', horn: '#ffffff', eye: '#ff9a2a', glow: '#8affe0', line: '#0a4a4a' };
const hiryu = {
  charge: { color: '#7affc8', color2: '#ffffff' }, sfx: 'ax_o12_hiryu', allyFx: 'wind', pal: 'wind', rich: ['#c8ffe0', '#ffffff', '#ffe07a'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, wide = c.n > 1 ? 1.35 : 1;
    // 空の あなから 竜巻に まきついて おりて くる 道
    const road = [];
    for (let i = 0; i <= 90; i++) { const u = i / 90, b = u * TAU * 2.4 + 0.6, r = lerp(96, 16, u ** 0.8) * wide; road.push([lerp(128, C.x, u) + cos(b) * r, lerp(-46, C.y - 12, u ** 0.92) + sin(b) * r * 0.2]); }
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 240, L - 340, L - 20);
      backdrop(x, 'hiryu', a, (g) => {
        skyFill(g, [[0, '#04201e'], [0.35, '#0e5a54'], [0.62, '#5ab89a'], [0.66, '#d8ffd0']]);
        // 空に あいた あな（雲の うず）
        for (let i = 0; i < 130; i++) { const k = hash(i * 3) ** 0.7, b = hash(i) * TAU + k * 4, q = 30 + k * 170, r = 7 + k * 17, px = 128 + cos(b) * q, py = 14 + sin(b) * q * 0.24; const gr = g.createRadialGradient(px - 2, py - 3, 0, px, py, r); gr.addColorStop(0, ['rgba(20,90,90,0.85)', 'rgba(70,160,140,0.7)', 'rgba(170,230,200,0.55)'][i % 3]); gr.addColorStop(1, 'rgba(6,40,44,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); }
        g.save(); g.scale(1, 0.24); glow(g, 128, 58, 62, '#eafff0', 1); g.restore();
        fill(g, 'M96 14L160 14L190 150L66 150Z', '#c8ffe0', 0.16);
        // 竹ばやし の かげ
        for (let i = 0; i < 16; i++) { const px = i < 8 ? -4 + i * 9 : 194 + (i - 8) * 9, hh = 50 + hash(i) * 34; line(g, `M${px} 100L${px + (hash(i * 3) - 0.5) * 8} ${100 - hh}`, '#0a3430', 2.6); for (let k = 0; k < 5; k++) fill(g, `M${px} ${100 - hh + k * 8}q`.replace('q', `Q${px + (k % 2 ? 9 : -9)} ${97 - hh + k * 8} ${px + (k % 2 ? 14 : -14)} ${104 - hh + k * 8}Q${px + (k % 2 ? 7 : -7)} ${103 - hh + k * 8} ${px} ${100 - hh + k * 8}Z`), '#0e4a40'); }
        ground(g, 98, '#3a8a6a', '#06281e');
        g.save(); g.scale(1, 0.22); glow(g, 128, 540, 120, '#b8ffd8', 0.5); g.restore();
      });
      const g0 = env(t, 180, 420, L - 420, L - 80);
      helix(x, C.x, 126, -6, 13 * wide, 86 * wide, -t, { back: 1, n: 3, w: 11, a: g0 * 0.9, speed: 80, cols: ['#0e7a5a', '#6af0b0', '#f0fff4'] });
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, g0 = env(t, 180, 420, hit + 160, hit + 420);
      // 竜
      const u1 = easeInOut(seg(t, 60, hit)), da = 1 - seg(h, 40, 320);
      if (da > 0) {
        const p = crawl(road, Math.max(0, u1 - 0.46), u1, 3, 1.5, -t / 90, 34);
        dragon(x, p, 19, JADE, { a: da });
      }
      helix(x, C.x, 126, -6, 13 * wide, 86 * wide, -t, { n: 3, w: 8, a: g0 * 0.85, speed: 80, cols: ['#0e7a5a', '#6af0b0', '#f0fff4'] });
      // まき上がる 葉・石
      for (let i = 0; i < 34; i++) { const u = (t / 760 + hash(i)) % 1, b = -u * 11 + i, r = (16 + u * 74) * wide; x.save(); x.globalAlpha = g0 * sin(u * PI); x.translate(C.x + cos(b) * r, 128 - u * 128 + sin(b) * r * 0.2); x.rotate(b * 2); x.fillStyle = ['#8af0a0', '#ffe07a', '#ffffff'][i % 3]; x.beginPath(); x.ellipse(0, 0, 3, 1.1, 0, 0, TAU); x.fill(); x.restore(); }
      if (h >= 0) {
        const u = seg(h, 0, 500), e = easeOut(u);
        glow(x, C.x, C.y, 46 + e * 70, '#8affc8', (1 - u) * 0.85);
        ring(x, C.x, 124, 20 + e * 160, '#a8ffd8', 1 - u, { sy: 0.24 }); ring(x, C.x, C.y, 14 + e * 100, '#ffe07a', (1 - u) * 0.8, { sy: 0.85 });
        for (let i = 0; i < 10; i++) { const b = i / 10 * TAU; smoke(x, C.x + cos(b) * (24 + e * 90), 126 + sin(b) * 8 - e * 10, 8 + e * 10, '#8ab8a0', (1 - u) * 0.6, i); }
      }
      hits(x, c, t, hit, { color: '#6affb8', r: 30 });
      // 追い打ちの 小さな 竜巻 4つ
      for (let k = 0; k < 4; k++) {
        const at = hit + 160 + k * 130, v = (t - at) / 420; if (v <= 0 || v >= 1) continue;
        const p = c.targets[(k * 2 + 1) % c.n], cx = p.x + (hash(k * 7) - 0.5) * 26, a = sin(v * PI) ** 0.6;
        helix(x, cx, p.y + 22, p.y - 58, 5, 21, -t * 1.4, { n: 3, w: 6, a, speed: 60, seed: k, cols: ['#0e7a5a', '#8affc8', '#ffffff'] });
        const dr = crawl(curve([cx + (k % 2 ? 46 : -46), p.y - 84], [cx + (k % 2 ? -30 : 30), p.y - 60], [cx + (k % 2 ? 30 : -30), p.y - 20], [cx, p.y + 4], 20), Math.max(0, easeOut(v) - 0.75), easeOut(v), 2, 1, -t / 60, 16);
        dragon(x, dr, 9, AQUA, { a });
        if (v > 0.4) ring(x, cx, p.y + 20, (v - 0.4) * 60, '#c8ffe8', 1 - v, { sy: 0.3 });
      }
    });
    c.k.shake(300, 0.9, 260); c.k.shake(480, 3.4, hit);
  },
};

// ═════════════ めざせポケモンマスター ═════════════
// 仲間を よぶ 玉（この ゲームの 形: 青と 白・金の 帯・星の ボタン）
const capsule = (k) => spr(`pmC${k}`, 34, 34, (g) => {
  const col = ['#3a8af0', '#ff7a3a', '#8a5af0', '#2ab87a', '#ffb02a', '#ff5a9a'][k];
  shape(g, 'M-15 0Q-15 15 0 15Q15 15 15 0Z', '#f4f6ff', { lo: '#8a90c0', lw: 1.1, e: 1.5 });
  shape(g, 'M-15 0Q-15 -15 0 -15Q15 -15 15 0Z', col, { lw: 1.1, e: 1.6 });
  fill(g, 'M-10 -6Q-8 -12 -1 -12.6Q-6 -9 -7.4 -4Z', '#ffffff', 0.75);
  shape(g, 'R-15.6 -2 31.2 4 2', '#ffd23a', { hi: '#fffbd0', lo: '#b8700a', lw: 0.8 });
  shape(g, 'E0 0 5.6 5.6', '#ffffff', { lw: 1 }); shape(g, starD(0, 0.2, 4), col, { lw: 0.4, rim: 0.8 });
}, 5);
const TEAM = ['chibi_dragon', 'pururin', 'tsunousagi', 'wind_imp', 'thunder_imp', 'chibi_treant'];
const TCOL = ['#ff7a3a', '#4ab8ff', '#ffb0d8', '#8affc0', '#ffe83a', '#8ae05a'];
// 出る 前に たのんで、こまかい 絵が まに あった 仲間は その 絵（1まい）。とちゅうで かわらない ように、出る 時に きめる
const mate = (id, f, m) => {
  if (m === undefined) m = miniBattle(id, 40);
  if (m) return { fine: m, c: m, w: m.width / m.res, h: m.height / m.res };
  return coarse(id, f);
};
const coarse = (id, f) => { try { const c = monsterCanvas(id, f); return c && c.width ? { c, w: c.width / (c.res || 1), h: c.height / (c.res || 1) } : null; } catch { return null; } };

const poke = {
  charge: { color: '#ffd23a', color2: '#ffffff' }, sfx: 'ax_o12_poke', allyFx: 'claw', pal: 'gold', rich: ['#ffd23a', '#4ab8ff', '#ff7a3a', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 200, L - 340, L - 20);
      backdrop(x, 'poke', a, (g) => {
        // 夕やけの 大きな 競技場
        skyFill(g, [[0, '#1a1a5a'], [0.3, '#7a3a9a'], [0.5, '#ff8a5a'], [0.56, '#ffe0a0']]);
        glow(g, 128, 70, 90, '#ffe9a8', 0.9); rays(g, 128, 74, 190, '#ffd08a', 0.45, { n: 24 });
        for (let r = 0; r < 5; r++) { shape(g, `M-10 ${66 + r * 7}Q128 ${46 + r * 8} 266 ${66 + r * 7}L266 ${80 + r * 7}Q128 ${60 + r * 8} -10 ${80 + r * 7}Z`, mixHex('#4a2a7a', '#2a1a4a', r / 5), { rim: 0.2, lw: 0.6 }); for (let i = 0; i < 66; i++) { const u = i / 65, px = u * 264 - 4, py = 68 + r * 7 - sin(u * PI) * (10 - r * 0.6) + 2; g.fillStyle = ['#ffd86a', '#ff8a8a', '#8ad8ff', '#ffffff', '#a8f0a0'][Math.floor(hash(i * 7 + r * 31) * 5)]; g.globalAlpha = 0.85; g.beginPath(); g.arc(px, py + hash(i + r) * 1.5, 1.5, 0, TAU); g.fill(); g.globalAlpha = 1; } }
        ground(g, 100, '#c88a5a', '#6a3a3a');
        g.save(); g.translate(128, 122); g.scale(1, 0.24); line(g, 'E0 0 118 118', '#ffffff', 3, 0.75); line(g, 'E0 0 40 40', '#ffffff', 2.4, 0.75); line(g, starD(0, 0, 38), '#ffffff', 2, 0.6); g.restore(); line(g, 'M6 122L88 122M168 122L250 122', '#ffffff', 1, 0.6);
        for (const px of [18, 238]) { line(g, `M${px} 70L${px} 26`, '#2a1a4a', 2.4); shape(g, `R${px - 11} 14 22 12 2`, '#3a2a6a'); for (let i = 0; i < 8; i++) glow(g, px - 7.5 + (i % 4) * 5, 17.5 + Math.floor(i / 4) * 5, 6, '#fff6d0', 1); }
      });
    }, { under: true });
    // 玉を 投げる → ひらく → 仲間が 出る → いっせいに とびかかる
    for (const id of TEAM) miniBattle(id, 40);
    const seen = [];
    const N = 6, seat = (i) => [128 + (i - 2.5) * 43, 58 + Math.abs(i - 2.5) * 5];
    scene(fx, L, (x, t) => {
      const h = t - hit;
      for (let i = 0; i < N; i++) {
        const t0 = 10 + i * 74, op = t0 + 300, [sx, sy] = seat(i), p = c.targets[i % c.n];
        const u = seg(t, t0, op);
        if (u > 0 && t < op + 120) {
          const px = lerp(128 + (i - 2.5) * 12, sx, u), py = lerp(158, sy, u) - sin(u * PI) * 34;
          if (u < 1) ribbon(x, [0.22, 0.14, 0.07, 0].map((d) => { const q = Math.max(0, u - d); return [lerp(128 + (i - 2.5) * 12, sx, q), lerp(158, sy, q) - sin(q * PI) * 34]; }), 12, [TCOL[i], '#ffffff', null], 0.6);
          put(x, capsule(i), px, py, { r: u * 13, s: 0.8, a: 1 - seg(t, op, op + 120) });
        }
        const o = seg(t, op, op + 260);
        if (o > 0 && o < 1) { flare(x, sx, sy, 12 + easeOut(o) * 26, TCOL[i], '#ffffff', 1 - o, { n: 10 }); glow(x, sx, sy, 34, '#ffffff', 1 - o); }
        // 仲間
        const m = o > 0.12 ? mate(TEAM[i], Math.floor(t / 130 + i) % 2, seen[i]) : null;
        if (!m) continue;
        seen[i] ??= m.fine || null;
        const go = easeIn(seg(t, hit - 230 + i * 8, hit)), ret = easeOut(seg(h, 40, 420)), out = 1 - seg(t, L - 240, L - 20);
        const hop = Math.abs(sin(t / 95 + i)) * 7 * (go > 0 ? 0 : 1);
        let px = lerp(sx, p.x + (hash(i) - 0.5) * 18, go), py = lerp(sy - hop, p.y - 4, go) - sin(go * PI) * 22, s = back(clamp01(o * 1.4)) * 0.92;
        if (h > 0) { px = lerp(px, sx, ret); py = lerp(p.y - 4, sy, ret) - sin(ret * PI) * 20 - (ret >= 1 ? Math.abs(sin(t / 80 + i)) * 9 : 0); }
        if (go > 0 && h <= 20) { const q = Math.max(0, go - 0.3); ribbon(x, [[lerp(sx, p.x, q), lerp(sy, p.y - 4, q) - sin(q * PI) * 22], [lerp(sx, p.x, (q + go) / 2), lerp(sy, p.y - 4, (q + go) / 2) - sin((q + go) / 2 * PI) * 22], [px, py]], 26, [TCOL[i], '#ffffff', null], 0.85, { prof: (v) => v }); }
        glow(x, px, py, 28, TCOL[i], 0.5 * out);
        put(x, m.c, px, py, { w: m.w, h: m.h, s, sx: i < 3 ? 1 : -1, r: go > 0 && h < 0 ? (i < 3 ? 1 : -1) * go * 0.5 : 0, a: out });
      }
      if (h >= 0) {
        const u = seg(h, 0, 460), e = easeOut(u);
        TCOL.forEach((col, i) => { const b = i / N * TAU + 0.3; flare(x, C.x + cos(b) * 34 * (c.n > 1 ? 1.9 : 1), C.y + sin(b) * 15, 14 + e * 22, col, '#ffffff', (1 - u) * 0.95, { n: 9, seed: i % 4 + 1 }); });
        ring(x, C.x, C.y, 18 + e * 120, '#ffe07a', 1 - u, { sy: 0.8 }); ring(x, C.x, 124, 20 + e * 150, '#ffffff', 1 - u, { sy: 0.24 });
        for (let i = 0; i < 9; i++) { const b = i / 9 * TAU; smoke(x, C.x + cos(b) * (20 + e * 70) * 1.3, C.y + 16 + sin(b) * 10, 8 + e * 9, '#e8c8a0', (1 - u) * 0.7, i); }
      }
      hits(x, c, t, hit, { color: '#ffd23a', r: 26 });
      scatter(t, hit + 120, L - hit - 120, 44, 128, 30, { v: 260, up: 10, g: 150, seed: 9, sy: 0.4 }, (px, py, k, i, sp) => { x.save(); x.translate(px, py); x.rotate(sp); x.globalAlpha = 1 - k * k; x.fillStyle = TCOL[i % 6]; x.fillRect(-2, -1.2, 4, 2.4 * Math.abs(cos(sp * 1.7)) + 0.3); x.restore(); });
    });
    c.k.shake(440, 3.2, hit);
  },
};

// ═════════════ 月下のロイヤルストレートフラッシュ ═════════════
const RANK = ['10', 'J', 'Q', 'K', 'A'];
const spadeD = (x, y, r) => `M${x} ${y - r}C${x + r * 0.4} ${y - r * 0.4} ${x + r * 1.1} ${y - r * 0.1} ${x + r} ${y + r * 0.4}C${x + r * 0.9} ${y + r * 0.8} ${x + r * 0.35} ${y + r * 0.8} ${x + r * 0.12} ${y + r * 0.45}L${x + r * 0.35} ${y + r}L${x - r * 0.35} ${y + r}L${x - r * 0.12} ${y + r * 0.45}C${x - r * 0.35} ${y + r * 0.8} ${x - r * 0.9} ${y + r * 0.8} ${x - r} ${y + r * 0.4}C${x - r * 1.1} ${y - r * 0.1} ${x - r * 0.4} ${y - r * 0.4} ${x} ${y - r}Z`;
const card = (i) => spr(`gkC${i}`, 44, 60, (g) => {
  shape(g, 'R-19 -27 38 54 4', '#fffdf4', { hi: '#ffffff', lo: '#c8c4e8', line: '#1a1440', lw: 1, rim: 0 }); line(g, 'R-16.6 -24.6 33.2 49.2 2.6', '#d8a83a', 1);
  g.fillStyle = '#1c1650'; g.font = '900 10px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const r of [0, PI]) { g.save(); g.rotate(r); g.fillText(RANK[i], -11, -18); fill(g, spadeD(-11, -9.6, 3), '#1c1650'); g.restore(); }
  const S = { lo: '#0a0828', hi: '#6a5ac8', line: '#0a0620', lw: 0.7 };
  if (i === 4) { shape(g, spadeD(0, 0, 14), '#2a2080', S); fill(g, starD(0, 1, 6), '#ffd86a'); }
  else if (i === 0) for (const [px, py] of [[-5, -13], [5, -13], [-5, -4], [5, -4], [-5, 5], [5, 5], [-5, 14], [5, 14], [0, -8.6], [0, 9.6]]) fill(g, spadeD(px, py, 3.6), '#1c1650');
  else { // 絵ふだ: かんむり・羽根・杖
    shape(g, 'M-10 15Q-10 4 0 4Q10 4 10 15Z', ['', '#3a7ad8', '#c84a8a', '#8a3ac0'][i], { lw: 0.8 }); shape(g, 'E0 -2 6.4 7', '#ffdcb8', { lw: 0.7 }); fill(g, 'E-2.4 -2 0.8 1.1E2.4 -2 0.8 1.1', '#1c1650'); line(g, 'M-2 1.6Q0 3 2 1.6', '#a03a4a', 0.7);
    if (i === 1) { shape(g, 'M-8 -5L-7 -10L8 -10L9 -5Z', '#3a7ad8', { lw: 0.7 }); shape(g, 'M6 -9Q14 -14 12 -20Q6 -17 4 -10Z', '#ff8a5a', { lw: 0.6 }); }
    else { shape(g, `M-8 -5L-9 ${i === 3 ? -16 : -13}L-4 -10L0 ${i === 3 ? -18 : -15}L4 -10L9 ${i === 3 ? -16 : -13}L8 -5Z`, '#ffc83a', { lw: 0.7 }); fill(g, 'E0 -8 1.3 1.3', '#ff4a6a'); }
    if (i === 3) shape(g, 'M-6 2Q0 13 6 2Q0 6 -6 2Z', '#8a90b8', { lw: 0.5 });
    if (i === 2) { fill(g, 'M-7 -4Q-11 6 -7 9L-5 2ZM7 -4Q11 6 7 9L5 2Z', '#e0a04a'); }
  }
}, 5);
const trickster = () => spr('gkM', 64, 84, (g) => {
  // 屋根の 上の 奇術師（この ゲームの 人: 紺の 夜会服・星の うらじの マント・はねの ついた ぼうし・目だけの 仮面）
  shape(g, 'M-5 -18Q-28 -6 -30 26Q-24 22 -20 30Q-14 24 -8 34Q0 26 8 34Q14 24 20 30Q24 22 28 24Q24 -8 5 -18Z', '#6a2ac0', { hi: '#c890ff', lo: '#220a5a', line: '#100430', lw: 1.2, e: 1.8 });
  for (const [px, py, r] of [[-18, 6, 2.6], [-22, 18, 1.8], [18, 4, 2.4], [21, 17, 1.8], [-13, 19, 1.5], [13, 20, 1.6]]) fill(g, starD(px, py, r), '#ffd86a');
  shape(g, 'M-7 -17L-9 12L-6 38L-1 38L0 20L1 38L6 38L9 12L7 -17Z', '#23306a', { hi: '#6a80d0', lo: '#0c1030', line: '#080820', lw: 1 }); shape(g, 'M-4 -17L0 0L4 -17Z', '#ffffff', { lw: 0.6 }); shape(g, 'M-4.6 -15L0 -12.4L4.6 -15L4.6 -10L0 -12.4L-4.6 -10Z', '#ff4a7a', { lw: 0.6 }); fill(g, 'E0 -5 0.8 0.8E0 -1 0.8 0.8', '#ffd86a');
  shape(g, 'E0 -25 7.4 8', '#ffdcb8', { lw: 0.9 }); shape(g, 'M-8 -27Q-4 -30 0 -27Q4 -30 8 -27Q7 -21.6 3.4 -22.6Q0 -25 -3.4 -22.6Q-7 -21.6 -8 -27Z', '#ffd23a', { lw: 0.7 }); fill(g, 'E-3.6 -25.4 1.2 1E3.6 -25.4 1.2 1', '#1a1030'); line(g, 'M-2.4 -20.4Q0 -18.6 3 -21', '#a03a4a', 0.9);
  shape(g, 'M-15 -29Q0 -36 15 -29Q17 -25.6 11 -26.6Q0 -31 -11 -26.6Q-17 -25.6 -15 -29Z', '#2a1a5a', { lw: 0.9 }); shape(g, 'M-8 -30Q-9 -41 0 -42Q9 -41 8 -30Q0 -34 -8 -30Z', '#3a2478', { lw: 0.9 }); line(g, 'M-8 -32Q0 -36 8 -32', '#ffd23a', 2); shape(g, 'M6 -33Q18 -40 20 -48Q10 -46 4 -35Z', '#ff7ab8', { lw: 0.7 });
  line(g, 'M7 -13Q19 -14 23 -25', '#080820', 5); line(g, 'M7 -13Q19 -14 23 -25', '#3a4a98', 3.6); shape(g, 'E23.4 -26 2.8 2.8', '#ffffff', { lw: 0.6 }); glow(g, 24, -29, 9, '#ffe9a0', 1);
}, 4);
const gekka = {
  charge: { color: '#c8d8ff', color2: '#ffffff' }, sfx: 'ax_o12_gekka', allyFx: 'claw', pal: 'light', rich: ['#ffffff', '#ffe07a', '#8ab0ff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center, gap = 200;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 200, L - 320, L - 20);
      backdrop(x, 'gekka', a, (g) => {
        skyFill(g, [[0, '#060824'], [0.5, '#1c2468'], [0.72, '#4a5ab0']]); stars(g, 120, 21, 100);
        glow(g, 128, 56, 118, '#a8b8ff', 0.75);
        shape(g, 'E128 58 52 52', '#fff6d8', { hi: '#ffffff', lo: '#d8b888', line: '#fffbe8', lw: 1, rim: 0.4, in: 0.12 });
        for (const [px, py, r] of [[110, 44, 9], [146, 70, 12], [134, 34, 5], [104, 74, 7], [152, 46, 4]]) { fill(g, `E${px} ${py} ${r} ${r * 0.9}`, '#e0c898', 0.55); line(g, `M${px - r * 0.8} ${py + r * 0.3}Q${px} ${py + r} ${px + r * 0.8} ${py + r * 0.3}`, '#ffffff', 0.8, 0.6); }
        // 夜の 町
        for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) { const bw = 9 + hash(i * 3 + k) * 9, hh = 16 + hash(i * 7 + k * 9) * (k ? 26 : 40), bx = i * 11.4 - 8; g.fillStyle = k ? '#0c0e34' : '#1a205a'; g.fillRect(bx, 104 - hh, bw, 60); if (hash(i * 5) > 0.7) fill(g, `M${bx} ${104 - hh}L${bx + bw / 2} ${92 - hh}L${bx + bw} ${104 - hh}Z`, k ? '#0c0e34' : '#1a205a'); for (let w = 0; w < 7; w++) if (hash(i * 13 + w + k * 5) > 0.55) { g.fillStyle = '#ffd86a'; g.globalAlpha = 0.8; g.fillRect(bx + 2 + (w % 2) * 4, 107 - hh + w * 4.2, 1.8, 2.2); g.globalAlpha = 1; } }
        ground(g, 104, '#2a2e6e', '#080a26'); for (let i = 0; i < 16; i++) line(g, `M${i * 18 - 20} 144L${i * 14 + 12} 104`, '#5a66b8', 0.6, 0.4); line(g, 'M-8 112L264 112M-8 124L264 124', '#5a66b8', 0.6, 0.4);
        glow(g, 128, 122, 80, '#8a9aff', 0.4);
      });
      // 奇術師
      const m = back(seg(t, 60, 260)) * a;
      if (m > 0) { put(x, trickster(), 128, 62 + (1 - m) * 24 + sin(t / 190) * 1.5, { s: 0.92, a: Math.min(1, m) }); }
      // 白い ハト（つばさを 上げる・下げる の 2まい）
      const dove = (up) => spr(`gkD${up}`, 24, 22, (g) => {
        const o = { lw: 0.6, lo: '#98a4e0', line: '#3a4488' };
        shape(g, up ? 'M1 0Q-2 -6 -8 -10Q-1 -10 5 -1Z' : 'M1 1Q-3 6 -8 8Q0 9 5 2Z', '#e0e6ff', o);
        shape(g, 'M-11 1L-5 0Q0 -4 6 -3Q8 -5.4 10 -3.6L12 -2.4L9.6 -1.8Q7 4 0 3.6Q-4 3.4 -11 5Q-9 3 -11 1Z', '#ffffff', o); fill(g, 'E9 -3.2 0.6 0.6', '#1a1a40');
        shape(g, up ? 'M-2 1Q-1 -8 5 -11Q6 -5 5 0Z' : 'M-2 0Q0 8 5 10Q6 5 5 0Z', '#ffffff', o);
      });
      for (let i = 0; i < 7; i++) { const u = (t / 1400 + i / 7) % 1, wx = (i % 2 ? 1 : -1) * (26 + u * 108); put(x, dove(sin(t / 45 + i * 2) > 0 ? 1 : 0), 128 + wx, 84 - u * 56 + sin(t / 90 + i) * 2, { sx: i % 2 ? 1 : -1, r: i % 2 ? -0.25 : 0.25, a: a * Math.min(1, sin(u * PI) * 1.6), s: 0.85 }); }
    }, { under: true });
    const fan = (i) => [128 + (i - 2) * 41, 46 + (i - 2) ** 2 * 5.4, (i - 2) * 0.2];
    const last = hit + gap * 4;
    scene(fx, L, (x, t) => {
      const out = 1 - seg(t, L - 220, L - 20);
      for (let i = 0; i < 5; i++) {
        const [fxx, fy, fr] = fan(i), at = hit + i * gap;
        const d = back(seg(t, 80 + i * 60, 290 + i * 60));
        if (d <= 0) continue;
        const p = c.targets[(i * 2) % c.n], tx = c.n > 1 ? C.x + (i - 2) * 12 : p.x, ty = C.y - 2;
        const go = easeIn(seg(t, at - 170, at)), ret = easeOut(seg(t, at + 40, at + 330));
        // うらから おもてへ 1まいずつ めくれる
        let px = lerp(128, fxx, d), py = lerp(150, fy, d), r = fr * d + (1 - d) * 6, sx = cos((1 - clamp01(seg(t, 80 + i * 60, 330 + i * 60))) * PI * 2), s = 0.86;
        if (go > 0) { px = lerp(px, tx, go); py = lerp(py, ty, go) - sin(go * PI) * 10; r = fr + go * TAU * 1.5; sx = 1; s = lerp(0.86, 1, go); }
        if (t > at + 40) { px = lerp(tx, fxx, ret); py = lerp(ty, fy, ret) - sin(ret * PI) * 24; r = fr + (1 - ret) * TAU; }
        const lit = t > last + 60 ? 1 : 0;
        if (go > 0 && go < 1) ribbon(x, [0.3, 0.2, 0.1, 0].map((k) => { const q = Math.max(0, go - k); return [lerp(fxx, tx, q), lerp(fy, ty, q) - sin(q * PI) * 10]; }), 22, ['#5a7aff', '#ffffff', null], 0.8);
        glow(x, px, py, 34 + lit * 12, lit ? '#ffd86a' : '#8ab0ff', (0.45 + lit * 0.4) * out);
        put(x, card(i), px, py, { r, sx: Math.abs(sx) < 0.08 ? 0.08 : sx, s: s * (1 + lit * 0.12 * Math.max(0, sin((t - last - 60) / 90 - i * 0.7))), a: out });
        const h = t - at;
        if (h >= 0 && h < 440) {
          const v = h / 440, b = -0.7 + i * 0.36, len = 40 + easeOut(v) * 90;
          const q = [-1, -0.5, 0, 0.5, 1].map((k) => [C.x + cos(b) * k * len, C.y + sin(b) * k * len * 0.6]);
          ribbon(x, q, 15 * (1 - v), i === 4 ? ['#ff9a1a', '#ffe07a', '#ffffff'] : ['#3a5aff', '#b0c8ff', '#ffffff'], 1 - v, { prof: (w) => sin(clamp01(w) * PI) });
          hits(x, c, t, at, { color: i === 4 ? '#ffd23a' : '#7a9aff', r: 20 + i * 3, n: 8, ms: 210 });
        }
      }
      const h = t - last;
      if (h > 0) {
        const u = seg(h, 0, 480), e = easeOut(u);
        glow(x, C.x, C.y, 40 + e * 80, '#ffe07a', (1 - u) * 0.75); ring(x, C.x, C.y, 14 + e * 130, '#ffe9a0', 1 - u, { sy: 0.8 });
        rays(x, 128, 50, 150, '#ffe9a0', env(h, 40, 160, 320, 520) * 0.7, { r: t / 1300, n: 20 });
      }
      scatter(t, last, L - last + 80, 40, C.x, C.y - 10, { v: 280, up: 90, g: 190, seed: 14 }, (px, py, k, i, sp) => put(x, i % 2 ? spr('gkR', 9, 9, (g) => { shape(g, 'M0 4Q-5 1 -3 -3Q0 -5 3 -3Q5 1 0 4Z', '#ff4a6a', { lw: 0.4 }); line(g, 'M-1.6 -2Q0 1 1.6 -2', '#7a0a2a', 0.5); }) : spr('gkS', 10, 10, (g) => fill(g, spadeD(0, 0, 4), '#ffe07a')), px, py, { r: sp * 0.6 + i, a: 1 - k * k, s: 0.9 }));
    });
    for (let i = 0; i < 5; i++) c.k.shake(110, 1 + i * 0.35, hit + i * gap); c.k.shake(360, 3, last);
  },
};

// ═════════════ 黄金の大判ぶるまい ═════════════
const oban = () => spr('kcO', 74, 108, (g) => {
  shape(g, 'E0 0 34 51', '#ffc83a', { hi: '#fffbd0', lo: '#a85a08', line: '#5a2e04', lw: 1.6, e: 2.6 });
  for (let i = -8; i <= 8; i++) { const py = i * 5.6, hw = Math.sqrt(Math.max(0, 1 - (py / 47) ** 2)) * 30; line(g, `M${-hw} ${py + 1}Q0 ${py - 1.4} ${hw} ${py + 1}`, '#b8700e', 0.9, 0.6); line(g, `M${-hw} ${py + 2}Q0 ${py - 0.4} ${hw} ${py + 2}`, '#fff6b8', 0.6, 0.6); }
  for (const [px, py] of [[0, -38], [0, 38], [-22, 0], [22, 0]]) { shape(g, `E${px} ${py} 6.4 6.4`, '#ffd86a', { lo: '#b0640c', lw: 0.8 }); fill(g, starD(px, py, 4.4), '#8a4a08'); }
  shape(g, 'E0 0 13.5 16', '#ffe07a', { lo: '#c07a14', lw: 1, e: 1.4 }); shape(g, starD(0, 0, 10.6), '#e8562a', { hi: '#ffb89a', lo: '#8a1a10', lw: 0.8, e: 1.2 });
}, 4);
const koban = () => spr('kcK', 16, 24, (g) => { shape(g, 'E0 0 7 11', '#ffc83a', { hi: '#fffbd0', lo: '#a85a08', line: '#6a3a06', lw: 0.8 }); for (let i = -2; i <= 2; i++) line(g, `M-5 ${i * 3.4}L5 ${i * 3.4}`, '#b8700e', 0.6, 0.6); fill(g, starD(0, 0, 3), '#c0521a'); }, 5);
const mallet = () => spr('kcM', 76, 76, (g) => {
  g.rotate(-0.5); line(g, 'M0 6L0 34', '#3a1206', 7.4); line(g, 'M0 6L0 34', '#c03a2a', 5); shape(g, 'E0 34 4.4 3', '#ffd23a');
  shape(g, 'M-25 -20Q0 -26 25 -20L25 8Q0 14 -25 8Z', '#e8582a', { hi: '#ffc09a', lo: '#7a1408', lw: 1.4, e: 2.2 });
  for (const s of [-1, 1]) { shape(g, `M${s * 25} -21Q${s * 31} -6 ${s * 25} 9L${s * 20} 10Q${s * 25} -6 ${s * 20} -22Z`, '#ffd23a', { lw: 1 }); }
  shape(g, 'E0 -6 11 11', '#ffd86a', { lo: '#b8700e', lw: 1 }); shape(g, starD(0, -6, 8.4), '#ffffff', { lo: '#ffb03a', lw: 0.7 }); line(g, 'M-17 -16Q-15 -4 -17 4M17 -16Q15 -4 17 4', '#ffd86a', 1.4);
}, 4);
const kaichou = {
  charge: { color: '#ffd23a', color2: '#ffffff' }, sfx: 'ax_o12_kaichou', allyFx: 'quake', pal: 'gold', rich: ['#ffd23a', '#fff6b0', '#ffffff'],
  play(fx, c) {
    const L = c.len, hit = c.hit, C = c.center;
    scene(fx, L, (x, t) => {
      const a = env(t, 0, 220, L - 340, L - 20);
      backdrop(x, 'kaichou', a, (g) => {
        // 金びょうぶ と 松・赤い じゅうたん
        for (let i = 0; i < 6; i++) { const x0 = -8 + i * 45.4, gr = g.createLinearGradient(x0, 0, x0 + 45.4, 0); gr.addColorStop(0, i % 2 ? '#a8680e' : '#ffe08a'); gr.addColorStop(1, i % 2 ? '#ffd86a' : '#c8860e'); g.fillStyle = gr; g.fillRect(x0, -8, 45.4, 110); g.fillStyle = 'rgba(90,40,0,0.5)'; g.fillRect(x0, -8, 0.9, 110); for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(255,250,200,0.16)'; g.fillRect(x0 + (k % 4) * 11.4, -8 + Math.floor(k / 4) * 28, 10.6, 27); } }
        line(g, 'M-8 74Q30 66 52 40Q66 24 104 26M52 40Q50 20 34 12', '#4a2a10', 6); line(g, 'M-8 74Q30 66 52 40Q66 24 104 26M52 40Q50 20 34 12', '#7a4a20', 3.4);
        for (const [px, py, r] of [[22, 12, 19], [48, 6, 15], [104, 24, 20], [80, 32, 14], [20, 60, 17]]) { shape(g, `M${px - r} ${py + 5}Q${px - r} ${py - 4} ${px - r * 0.5} ${py - 4}Q${px} ${py - 12} ${px + r * 0.5} ${py - 4}Q${px + r} ${py - 4} ${px + r} ${py + 5}Z`, '#2a7a4a', { hi: '#8ad88a', lo: '#0a3a2a', lw: 0.9, e: 1.4 }); }
        shape(g, 'E212 36 24 24', '#f0502a', { hi: '#ff9a6a', lo: '#b81a1a', line: '#8a1010', lw: 0.8 });
        for (let i = 0; i < 4; i++) shape(g, `R${150 + i * 26} ${58 + (i % 2) * 8} 46 6 3`, '#fff0b8', { lo: '#d8a03a', line: '#9a6414', lw: 0.5 });
        ground(g, 100, '#d8283a', '#5a0a1e'); g.fillStyle = '#ffd86a'; g.fillRect(-8, 100, 272, 2.4); g.fillRect(-8, 138, 272, 1.6); for (let i = 0; i < 12; i++) fill(g, starD(i * 24 - 2, 107, 2.6), '#ffb84a', 0.8);
        g.fillStyle = 'rgba(60,20,0,0.34)'; g.fillRect(-8, -8, 272, 160); glow(g, 128, 60, 110, '#ffd86a', 0.3);
      });
      // うしろに つもる 小判の 山
      const m = easeOut(seg(t, 260, hit)) * a;
      if (m > 0) for (let i = 0; i < 46; i++) { const u = hash(i * 3), side = i % 2 ? 1 : -1, px = 128 + side * (126 - u * 74), py = 118 - (1 - u) * 40 * hash(i * 7) * m; put(x, koban(), px, py + (1 - m) * 50, { r: hash(i) * 6, a: Math.min(1, m * 2), s: 0.95 }); }
    }, { under: true });
    scene(fx, L, (x, t) => {
      const h = t - hit, out = 1 - seg(t, L - 240, L - 20);
      // うちでの 小づち を ふる
      const ma = env(t, 40, 160, hit - 140, hit + 20), sw = sin(t / 62), mx = 206, my = 46;
      if (ma > 0) { rays(x, mx, my, 66, '#fff2a8', ma * 0.8, { r: t / 600, n: 14 }); put(x, mallet(), mx, my, { r: sw * 0.5, a: ma, s: 0.98 * back(seg(t, 40, 240)) }); }
      // ふりそそぐ 小判
      for (let i = 0; i < 54; i++) {
        const t0 = 130 + hash(i * 3) * (hit - 260), dur = 460 + hash(i) * 160, u = (t - t0) / dur; if (u <= 0 || u >= 1) continue;
        const from = i % 2 === 0 && t0 < hit - 200;
        const px = from ? lerp(mx - 10, hash(i * 7) * 220 + 10, u) : hash(i * 7) * W + (u - 0.5) * 12, py = from ? my + 10 - sin(u * 2) * 26 + u * u * 118 : -14 + u * u * 148;
        put(x, koban(), px, py, { sx: cos(t / 55 + i), r: hash(i) * 3 + u * 3, a: Math.min(1, (1 - u) * 6) * out, s: 0.8 + hash(i * 5) * 0.5 });
      }
      // 大判が 落ちる
      const f = seg(t, hit - 330, hit), af = 1 - seg(h, 60, 320);
      if (f > 0 && af > 0) {
        const s = lerp(1.5, 0.92, easeIn(f)) + seg(h, 60, 320) * 0.3, py = lerp(-96, C.y - 22, easeIn(f));
        glow(x, C.x, py, 80 * s, '#ffb02a', 0.45 * af); rays(x, C.x, py, 104 * s, '#ffe08a', 0.6 * af * f, { r: t / 800, n: 20 });
        put(x, oban(), C.x, py, { s, sx: Math.max(0.12, Math.abs(cos((1 - f) * 7))), r: (1 - f) * 0.5, a: af });
        const sh = seg(t, hit - 90, hit + 60); if (sh > 0 && sh < 1) glow(x, C.x - 24 + sh * 48, py - 34 + sh * 60, 26, '#ffffff', sin(sh * PI));
      }
      if (h >= 0) {
        const u = seg(h, 0, 520), e = easeOut(u);
        glow(x, C.x, 118, 40 + e * 70, '#ffb02a', (1 - u) * 0.55); ring(x, C.x, 124, 18 + e * 165, '#fff0a0', 1 - u, { sy: 0.24 }); ring(x, C.x, C.y, 14 + e * 105, '#ffb03a', (1 - u) * 0.8, { sy: 0.8 });
      }
      hits(x, c, t, hit, { color: '#ffc83a', r: 28 });
      scatter(t, hit, L - hit, 40, C.x, C.y + 6, { v: 300, up: 170, g: 420, seed: 4 }, (px, py, k, i, sp) => put(x, koban(), px, py, { sx: cos(sp * 1.5 + i), r: sp * 0.5, a: 1 - k ** 3, s: 0.95 }));
      // 追い打ちの 小判 4まい
      for (let k = 0; k < 4; k++) { const at = hit + 180 + k * 120, p = c.targets[(k * 2 + 1) % c.n], u = seg(t, at - 150, at); if (u > 0 && u < 1) { const sx = p.x + (k % 2 ? 80 : -80); ribbon(x, [0.4, 0.2, 0].map((d) => [lerp(sx, p.x, easeIn(Math.max(0, u - d))), lerp(10, p.y, easeIn(Math.max(0, u - d)))]), 12, ['#ff9a1a', '#ffe07a', '#ffffff'], 0.9); put(x, koban(), lerp(sx, p.x, easeIn(u)), lerp(10, p.y, easeIn(u)), { s: 1.7, r: u * 14 }); } const v = (t - at) / 260; if (v >= 0 && v < 1) flare(x, p.x, p.y, 10 + easeOut(v) * 18, '#ffb03a', '#ffffff', 1 - v, { n: 9, seed: k + 1 }); }
      bless(x, t, hit + 120, L - hit - 140, '#ffd23a', (g, px, py, k, i) => put(g, koban(), px, py, { a: k, s: 0.75, sx: cos(t / 120 + i) }));
    });
    c.k.shake(520, 3.8, hit);
  },
};

export const AX_O12_C = { ox_o12_hiryu: hiryu, ox_o12_poke: poke, ox_o12_gekka: gekka, ox_o12_kaichou: kaichou };
void H; void heartD; void along; void rgba; void smoke;
