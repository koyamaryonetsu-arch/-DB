// 第137回 E2: 光の 柱（四角い 板を やめる）と、ボスの 大技 3つの 作り直し
// ・drawPillar … Effects の pillar（35の 技が 使う）。ふちが ぼけて まん中が 明るい、上へ 細く のびる 光の 柱
// ・e2lava（足もとから ふき上がる よみの 火）・e2breath（口から 味方の 方へ ひろがる 炎）・e2veil（体を つつむ 光。顔は かくさない）
// ・playE2Boss … b8h_erupt（よみの大噴火）・c8w_gigafire（ギガほのお）・c8g_final（さいごのすがた）
import { makeCanvas } from './pixel.js';
import { softGlow } from './axkit.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOut = (t) => 1 - (1 - t) * (1 - t);
// たてに のびた やわらかい 光（ang … のびる むき、k … のび）
const streak = (x, cx, cy, r, k, ang, color, a) => { x.save(); x.translate(cx, cy); x.rotate(ang); x.scale(k, 1); softGlow(x, 0, 0, r, color, a); x.restore(); };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// 色（#rgb・#rrggbb・rgba(…)）→ [r, g, b, a]
export function parseCol(c) {
  const m = /rgba?\(([^)]+)\)/.exec(c || '');
  if (m) { const v = m[1].split(',').map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; }
  let h = String(c || '#ffffff').replace('#', '');
  if (h.length === 3) h = [...h].map((x) => x + x).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1] : [255, 255, 255, 1];
}

const toHex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

// 柱の え（色ごとに 1まい だけ つくる）。よこは まん中ほど こく、上ほど 細く うすく
const SW = 40, SH = 96;
const sprites = new Map();
function pillarSprite(outer, core) {
  const key = outer.join() + '|' + core.join();
  let c = sprites.get(key);
  if (c) return c;
  if (sprites.size > 40) sprites.clear();
  c = makeCanvas(SW, SH);
  const x = c.getContext('2d');
  const im = x.createImageData(SW, SH);
  for (let j = 0; j < SH; j++) {
    const v = (j + 0.5) / SH; // 0 … 上の 先、1 … ねもと
    const half = 0.16 + 0.84 * Math.pow(v, 0.75);
    const up = Math.min(1, v / 0.4) ** 1.3 * (v > 0.95 ? (1 - v) / 0.05 : 1);
    for (let i = 0; i < SW; i++) {
      const u = Math.abs((i + 0.5) / SW * 2 - 1) / half;
      const a = u >= 1 ? 0 : (1 - u * u) ** 2 * up;
      const k = Math.exp(-u * u * 9); // まん中の 明るさ
      const o = (j * SW + i) * 4;
      for (let q = 0; q < 3; q++) im.data[o + q] = outer[q] + (core[q] - outer[q]) * k;
      im.data[o + 3] = 255 * a;
    }
  }
  x.putImageData(im, 0, 0);
  sprites.set(key, c);
  return c;
}

// 光の 柱。p: x・y（ねもと）・w・h・color・edge
export function drawPillar(x, p, t) {
  const col = parseCol(p.color), edge = parseCol(p.edge || '#ffffff');
  const dark = (col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11) < 70;
  // くらい 色は まわりだけ 光らせて、しんは くらいまま
  const outer = dark ? edge.slice(0, 3) : col.slice(0, 3);
  // 太い 柱ほど 白く しすぎない（色を のこす・画面を まっ白に しない）
  const wide = Math.round(clamp01((p.w - 12) / 24) * 2) / 2;
  const wt = 0.6 - 0.6 * wide;
  const core = dark ? col.slice(0, 3) : edge.map((v, q) => { const e = v + (255 - v) * wt; return e + (col[q] - e) * wide * 0.35; }).slice(0, 3);
  const fade = (0.35 + 0.65 * Math.min(1, col[3] * 1.2)) * clamp01(1 - Math.max(0, t - 0.5) * 2);
  if (fade <= 0) return;
  const h = p.h * 1.2 * easeOut(clamp01(t * 4));
  // きえる ときは 細く なる
  const w = p.w * (2.3 - 0.6 * wide) * (t > 0.5 ? 1 - (t - 0.5) * 1.3 : 1) * (1 + 0.05 * Math.sin((p.age || 0) / 40));
  if (h < 1 || w < 0.3) return;
  const s = pillarSprite(outer, core);
  const smooth = x.imageSmoothingEnabled;
  x.imageSmoothingEnabled = true;
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 0.8 * fade;
  x.drawImage(s, p.x - w / 2, p.y - h, w, h);
  if (!dark) {
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = (0.4 - 0.2 * wide) * fade;
    x.drawImage(s, p.x - w * 0.36, p.y - h, w * 0.72, h);
  }
  // 足もとの 光（ひらたい）
  x.globalCompositeOperation = 'lighter';
  x.save();
  x.translate(p.x, p.y - 1);
  x.scale(1, 0.32);
  softGlow(x, 0, 0, w * 0.75, toHex(outer), 0.7 * fade);
  x.restore();
  // 上へ のぼる 細い すじ
  if (p.w >= 8) {
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = toHex(core);
    x.lineWidth = 0.7;
    x.globalAlpha = 0.6 * fade;
    x.beginPath();
    for (let i = 0; i < 4; i++) {
      const u = (hash(i + 3) + (p.age || 0) / 420) % 1;
      const xx = p.x + (hash(i * 7 + 1) - 0.5) * p.w * 1.1 * (1 - u * 0.7), yy = p.y - h * u * 0.85;
      x.moveTo(xx, yy); x.lineTo(xx, yy - h * 0.09);
    }
    x.stroke();
  }
  x.globalCompositeOperation = 'source-over';
  x.imageSmoothingEnabled = smooth;
}

export const R137E_FINE = {
  // 足もとから ふき上がる 火（よみの 噴火）。x・y … 足もと、w … はば、h … 高さ。まん中は 低くして 顔を かくさない
  e2lava(x, p, t) {
    const up = easeOut(clamp01(t * 3.2)), fade = clamp01((1 - t) / 0.35);
    if (up * fade <= 0.01) return;
    x.save();
    x.globalCompositeOperation = 'lighter';
    // 地面の われめの 光
    x.save(); x.translate(p.x, p.y); x.scale(1, 0.22);
    softGlow(x, 0, 0, p.w * 1.1, '#ff5a1a', 0.9 * fade);
    softGlow(x, 0, 0, p.w * 0.6, '#ffe08a', 0.7 * fade);
    x.restore();
    // ふき上がる 火の たま（下は 明るく 太く、上ほど 赤く ひろがる）。左右に わかれて のぼる
    for (let i = 0; i < 60; i++) {
      const u = (hash(i * 3.7) + p.age / (480 + 240 * hash(i * 1.3))) % 1;
      if (u > up) continue;
      const side = i % 2 ? 1 : -1;
      const low = i % 8 === 0;
      const lane = low ? 0.14 : 0.36 + 0.2 * hash(i * 5.1);
      const hh = p.h * (low ? 0.28 : 0.8 + 0.4 * hash(i * 2.9));
      const px = p.x + side * p.w * lane * (0.85 + u * u * 0.6) + Math.sin(p.age / 70 + i) * 1.4;
      const py = p.y - hh * u * (2 - u) * 0.95;
      const r = (7.5 - 3.5 * u) * (0.8 + 0.5 * hash(i * 9.1));
      const a = fade * (1 - u) ** 0.7;
      const ang = -Math.PI / 2 + side * u * 0.35, k = 2.6 - 1.4 * u;
      streak(x, px, py, r * 1.7, k, ang, u < 0.35 ? '#ff8a1a' : '#e02a10', 0.7 * a);
      if (u < 0.8) streak(x, px, py + 1, r * 0.75, k, ang, u < 0.4 ? '#fff0b0' : '#ffa03a', 0.85 * a);
    }
    x.restore();
  },
  // 口から 味方の 方へ ひろがる 炎。x・y … 口、to … [{x, y}]
  e2breath(x, p, t) {
    const head = easeOut(clamp01(t * 2.6)), fade = clamp01((1 - t) / 0.25);
    if (fade <= 0) return;
    const to = p.to, x0 = Math.min(...to.map((q) => q.x)) - 14, x1 = Math.max(...to.map((q) => q.x)) + 14;
    const ty = Math.max(...to.map((q) => q.y));
    x.save();
    x.globalCompositeOperation = 'lighter';
    const N = 90;
    for (let i = 0; i < N; i++) {
      const u = (hash(i * 4.3) + p.age / 400) % 1;
      if (u > head) continue;
      const q = u * u * 0.5 + u * 0.5; // だんだん はやく
      const tx = x0 + (x1 - x0) * hash(i * 2.17);
      const px = p.x + (tx - p.x) * q + Math.sin(p.age / 60 + i * 2) * 3 * u;
      const py = p.y + (ty - p.y) * q - Math.sin(u * Math.PI) * 4;
      const r = 2.2 + 17 * q * (0.7 + 0.6 * hash(i * 7.7));
      const a = fade * (u < 0.85 ? 1 : (1 - u) / 0.15) * Math.min(1, 0.35 + u * 3);
      const ang = Math.atan2(ty - p.y, tx - p.x), k = 1.9 - 0.7 * u;
      streak(x, px, py, r * 1.35, k, ang, u < 0.2 ? '#ffb040' : u < 0.55 ? '#ff6a1a' : '#c8200a', 0.6 * a);
      streak(x, px, py, r * 0.55, k, ang, u < 0.5 ? '#fff0b0' : '#ffb84a', 0.6 * a);
    }
    // 口もとの 光
    softGlow(x, p.x, p.y, 6 + Math.sin(p.age / 40) * 0.8, '#ffe08a', 0.8 * fade);
    x.restore();
  },
  // 体を つつむ 光（すがたが かわる）。x・y … 体の まん中、w・h … 体の 大きさ。まん中は うすく、ふちが 明るい
  e2veil(x, p, t) {
    const a = clamp01(t / 0.18) * clamp01((1 - t) / 0.35);
    if (a <= 0) return;
    const pu = 1 + 0.04 * Math.sin(p.age / 70);
    const rx = Math.min(p.w * 0.5, p.h * 0.46) * pu, ry = p.h * 0.56 * pu;
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.translate(p.x, p.y);
    x.save();
    x.scale(1, ry / rx);
    const g = x.createRadialGradient(0, 0, rx * 0.35, 0, 0, rx * 1.35);
    g.addColorStop(0, 'rgba(216,168,240,0)');
    g.addColorStop(0.45, 'rgba(232,208,255,0.14)');
    g.addColorStop(0.68, 'rgba(240,224,255,0.5)');
    g.addColorStop(0.8, 'rgba(216,168,240,0.4)');
    g.addColorStop(1, 'rgba(160,90,220,0)');
    x.globalAlpha = a;
    x.fillStyle = g;
    x.beginPath(); x.arc(0, 0, rx * 1.35, 0, TAU); x.fill();
    x.restore();
    // 足もとから 胸まで のぼる 光の 輪（顔は 通らない）
    x.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const u = (p.age / 700 + i / 3) % 1;
      const y = p.h * 0.5 - p.h * 0.55 * u, r = rx * (1.4 - 0.4 * u);
      x.globalAlpha = a * Math.sin(u * Math.PI) * 0.9;
      x.strokeStyle = i % 2 ? '#e0b0ff' : '#ffffff';
      x.lineWidth = 1.8 - u;
      x.beginPath(); x.ellipse(0, y, r, r * 0.24, 0, 0, TAU); x.stroke();
    }
    x.restore();
  },
};

const RED = ['#ff8a2a', '#ffe06a', '#e0301a', '#ffffff'];
const PEARL = ['#ffffff', '#e0b0ff', '#d8a8f0', '#fff6d0'];

// opts: actorPt … 使う 敵の いち（x・y・w・h・foot）、ally … 味方の いち。どちらも battle-ch4.js が わたす
export function playE2Boss(fx, anim, targets, opts = {}) {
  const W = fx.W || 256, H = fx.H || 144;
  const b = opts.actorPt || opts.from || targets[0] || {};
  const c = { x: b.x ?? W / 2, y: b.y ?? H * 0.45, w: b.w || 60, h: b.h || 80 };
  c.foot = b.foot ?? c.y + c.h / 2;
  const ally = opts.ally?.length ? opts.ally : [0.2, 0.4, 0.6, 0.8].map((k) => ({ x: W * k, y: H - 22 }));
  switch (anim) {
    // よみの大噴火: 足もとが われて、体の 左右から 火が 天井まで ふき上がり、火の 雨が 味方へ
    case 'b8h_erupt':
      fx.tintAt('rgba(90,10,0,0.5)', 2000);
      fx.vignette?.('#e0301a', 1600, 0.5);
      fx.crack(c.x, c.foot - 2, { n: 8, len: c.w * 0.6, hi: '#ffb04a', delay: 0 });
      fx.add({ kind: 'e2lava', x: c.x, y: c.foot - 1, w: Math.max(56, c.w * 1.05), h: c.foot + 14, life: 1250, delay: 60 });
      // 左右に 火の 柱（まん中は あけて、王の 顔を 見せる）
      [-0.5, 0.5, -0.78, 0.78].forEach((k, i) => fx.pillar(c.x + c.w * k, c.foot + 3, '#f0401a', { w: i < 2 ? 15 : 10, h: i < 2 ? c.foot + 10 : c.foot * 0.66, delay: 120 + i * 60, life: 1000, edge: '#ffe08a' }));
      fx.add({ kind: 'axFlame', x: c.x, y: c.foot + 3, w: c.w * 1.3, h: 26, cols: ['#e0301a', '#ff8a2a', '#ffe06a'], n: 8, delay: 100, life: 1150, seed: 3 });
      fx.sparks(c.x, c.foot - 4, { colors: RED, n: 26, speed: 190, ang: -Math.PI / 2, spread: 0.8, g: 160, delay: 80, life: 800, len: 7 });
      fx.debris(c.x, c.foot - 2, ['#5a3a3a', '#3a2028', '#ff8a2a'], 12, 80, 150);
      for (let i = 0; i < 20; i++) {
        const t = ally[i % ally.length], dl = 420 + i * 34;
        fx.proj(t.x + (Math.random() - 0.5) * 34, t.y + Math.random() * 10, RED, { size: 1.4 + Math.random() * 1.6, travel: 420, delay: dl, from: { x: c.x + (Math.random() - 0.5) * W * 0.8, y: -8 } });
      }
      ally.forEach((t, i) => {
        fx.add({ kind: 'axFlame', x: t.x, y: H + 2, w: 40, h: 34, cols: ['#e0301a', '#ff8a2a', '#ffe06a'], n: 5, delay: 860 + i * 80, life: 620, seed: i * 7 });
        fx.impact(t.x, t.y, { r: 18, color: '#ffe06a', delay: 940 + i * 80 });
      });
      fx.flashAt(140, '#ffc878', 900);
      fx.hitStop(240, 60, 1.6);
      fx.hitStop(240, 960, 2.6);
      return true;
    // ギガほのお: 口へ 火が あつまって、味方の 方へ 炎の 海が ひろがる
    case 'c8w_gigafire': {
      const m = { x: c.x - c.w * 0.03, y: c.foot - c.h * 0.57 };
      fx.tintAt('rgba(120,20,0,0.5)', 2200);
      fx.vignette?.('#e0301a', 1700, 0.55);
      fx.converge(m.x, m.y, { colors: RED, n: 24, r: 44, life: 420 });
      fx.glow(m.x, m.y, { color: '#ffb040', r: 10, delay: 160, life: 420, alpha: 0.9 });
      fx.add({ kind: 'e2breath', x: m.x, y: m.y, to: ally.map((t) => ({ x: t.x, y: H - 6 })), life: 1250, delay: 460 });
      ally.forEach((t, i) => {
        fx.add({ kind: 'axFlame', x: t.x, y: H + 2, w: 46, h: 44, cols: ['#c8200a', '#ff7a1a', '#ffe06a'], n: 6, delay: 780 + i * 50, life: 900, seed: i * 5 });
        fx.impact(t.x, t.y, { r: 20, color: '#ffe06a', delay: 960 + i * 60 });
      });
      fx.flashAt(140, '#ffb868', 940);
      fx.hitStop(260, 980, 2.8);
      return true;
    }
    // さいごのすがた: 光の つぶが あつまり、体を 光が つつむ（顔は 見える）。細い 光の 柱が 左右に
    case 'c8g_final':
      fx.tintAt('rgba(30,0,50,0.6)', 2200);
      fx.vignette?.('#d8a8f0', 1700, 0.5);
      fx.converge(c.x, c.y, { colors: PEARL, n: 30, r: 74, life: 800 });
      fx.add({ kind: 'e2veil', x: c.x, y: c.y, w: c.w, h: c.h, life: 1500, delay: 500 });
      [-0.72, 0.72, -1.05, 1.05].forEach((k, i) => fx.pillar(c.x + c.w * k, c.foot + 2, '#e8d0ff', { w: i < 2 ? 12 : 7, h: c.foot + (i < 2 ? 10 : -20), delay: 760 + (i >> 1) * 120, life: 1100, edge: '#ffffff' }));
      fx.burst(c.x, c.y + c.h * 0.15, PEARL, 34, 140, { delay: 1000 });
      for (let i = 0; i < 12; i++) fx.twinkle(c.x + (hash(i * 3) - 0.5) * c.w * 1.6, c.y + (hash(i * 5) - 0.5) * c.h, { color: PEARL[i % 4], size: 5, delay: 1000 + i * 50, life: 600 });
      fx.shock(c.x, c.foot - 2, { r0: 10, r1: 100, sy: 0.3, color: '#ffffff', w: 2.4, delay: 1000, life: 520 });
      fx.flashAt(200, '#f4e8ff', 1000);
      fx.hitStop(260, 1000, 3);
      return true;
    default:
      return false;
  }
}
