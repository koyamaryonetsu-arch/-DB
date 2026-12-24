// 第147回: わが家の一品の 絵（第4部 第3章 第4幕「わけあう日」）
//   dishCanvas(dish, size) … size は CSS の 大きさ（正方形）。画面の こまかさ（dpr 3 まで）で かいた canvas。同じ えらび方・大きさは 同じ 1まい
//     → まどに そのまま 入れる 時は 1か所だけ。いくつも おく 時は drawImage か dishURL で
//   dishURL(dish, size) … <img> 用
//   platterCanvas(だん 0〜4, はば) … 祭りの 食卓の 大皿（たては はばの 約0.86ばい = 190/220）。だんは shared/data/dishes.js の PLATTER_STAGES
//   絵は うつわ → 料理 → のせる かざり → そえる かざり の 層を 重ねる。形は dish-forms.js・道具と 味の 色は dish-kit.js
import { normDish, dishKey, PLATTER_STAGES } from '../../shared/data/dishes.js';
import { cv, INK, TASTE, TAU, E, R, L, path, ball, bits, lin, rad, star, suitPath, outlined, berry, drip, mark, tomato, lettuce, broccoli } from './dish-kit.js';
import { FORMS } from './dish-forms.js';

const N = 160;
// 1まいの 絵を 層ごとに ふちどって 重ねる
function painter(px, w = N, h = N, thin = 1) {
  const k = px / w, [c, x] = cv(px, h * k);
  const layer = (f, ring = true, view = null) => {
    const [l, y] = cv(c.width, c.height);
    y.scale(k, k);
    if (view) view(y);
    f(y);
    x.drawImage(ring ? outlined(l, Math.max(0.7, 1.7 * k * thin), INK) : l, 0, 0);
  };
  return { c, x, k, layer };
}

// 顔（まるい 目・ほっぺ・にっこり）
function face(x, cx, cy, s, dark = '#3a1a14') {
  for (const q of [-1, 1]) {
    E(x, cx + q * 15 * s, cy, 5.4 * s, 7.2 * s, dark); E(x, cx + q * 15 * s - 1.7 * s, cy - 2.6 * s, 2.1 * s, 2.5 * s, '#ffffff'); E(x, cx + q * 15 * s + 1.8 * s, cy + 2.8 * s, 1.1 * s, 1.2 * s, '#ffffff');
    E(x, cx + q * 26 * s, cy + 9 * s, 6 * s, 3.8 * s, 'rgba(255, 90, 110, 0.72)');
  }
  path(x, `M${cx - 9 * s} ${cy + 6 * s}Q${cx} ${cy + 19 * s} ${cx + 9 * s} ${cy + 6 * s}Z`, '#a8243a', 2.4 * s, dark);
  E(x, cx, cy + 11.6 * s, 3.8 * s, 2 * s, '#ff8a98');
}
// 上に のせる かざり
const ON_TOP = {
  cheese: (x, [cx, cy, rx, ry]) => { drip(x, cx, cy + 2, rx * 1.2, ry * 1.1, ['#fff2a8', '#ffcc3e', '#e89a18'], 26, 14); for (const [a, b, r] of [[-0.5, 0.4, 3.2], [0.42, 0, 2.6], [0.1, 0.9, 3.6]]) E(x, cx + rx * a, cy + 2 + ry * b, r, r * 0.6, '#e8a01c'); },
  egg: (x, [cx, cy, rx]) => { const s = Math.max(0.8, Math.min(1.25, rx / 24)); x.save(); x.translate(cx, cy); x.scale(s, s); path(x, 'M-29 3C-33 -6 -21 -13 -11 -11C-2 -17 14 -15 21 -9C32 -7 32 5 24 9C16 17 2 12 -6 14C-18 17 -28 11 -29 3Z', lin(x, 0, -14, 0, 15, '#ffffff', '#fff8ec', '#e8dac4')); ball(x, 1, -2, 12.6, 9.4, ['#fff09a', '#ffb81c', '#e88a08'], 0, 0.8); x.restore(); },
  negi: (x, [cx, cy, rx, ry]) => bits(x, cx, cy + 2, rx * 1.05, ry * 1.1, 15, 31, (a, b, r) => { const q = 3.6 + r() * 1.4; E(x, a, b, q, q * 0.72, '#3a9430'); E(x, a, b - 0.3, q * 0.72, q * 0.5, '#9adc5a'); E(x, a, b, q * 0.34, q * 0.24, '#f0ffd0'); }),
};
const stick = (x, a, b, h) => { L(x, [[a, b], [a, b - h]], 3.4, '#a87434'); L(x, [[a - 0.7, b], [a - 0.7, b - h]], 1.2, '#f0cc88'); };
const PICK = {
  flag: (x, a, b) => { stick(x, a, b, 40); path(x, `M${a + 1} ${b - 40}C${a + 12} ${b - 46} ${a + 20} ${b - 34} ${a + 32} ${b - 39}V${b - 20}C${a + 20} ${b - 15} ${a + 12} ${b - 27} ${a + 1} ${b - 21}Z`, '#ffffff'); path(x, `M${a + 1} ${b - 40}C${a + 12} ${b - 46} ${a + 20} ${b - 34} ${a + 32} ${b - 39}V${b - 32.6}C${a + 20} ${b - 27.6} ${a + 12} ${b - 39} ${a + 1} ${b - 33.6}Z`, '#ff5a6a'); path(x, `M${a + 1} ${b - 27}C${a + 12} ${b - 33} ${a + 20} ${b - 21} ${a + 32} ${b - 26}V${b - 20}C${a + 20} ${b - 15} ${a + 12} ${b - 27} ${a + 1} ${b - 21}Z`, '#4aa0f0'); star(x, a + 16, b - 29.6, 5, 0.45); x.fillStyle = '#ffc01e'; x.fill(); ball(x, a, b - 41, 3, 3, ['#fff6b0', '#ffd040', '#c08010'], 0, 0); },
  heart: (x, a, b) => { stick(x, a, b, 24); suitPath(x, 'heart', a, b - 31, 28); x.fillStyle = rad(x, a, b - 31, 1, 16, '#ff9aa8', '#ff4a6c', '#d01c44'); x.fill(); E(x, a - 6, b - 37, 2.6, 3.6, 'rgba(255, 255, 255, 0.85)', 0.6); },
  candle: (x, a, b) => { R(x, a - 5, b - 27, 10, 28, 2.4, '#ffffff'); x.save(); x.beginPath(); x.rect(a - 5, b - 27, 10, 28); x.clip(); for (let i = -1; i < 5; i++) L(x, [[a - 8, b - 22 + i * 8], [a + 8, b - 28 + i * 8]], 3.2, '#ff7aa0'); x.restore(); L(x, [[a, b - 27], [a, b - 31]], 1.6, '#4a2a1a'); path(x, `M${a} ${b - 48}C${a + 9} ${b - 38} ${a + 6} ${b - 29} ${a} ${b - 29}C${a - 6} ${b - 29} ${a - 9} ${b - 38} ${a} ${b - 48}Z`, '#ff9a1a'); path(x, `M${a} ${b - 41}C${a + 5} ${b - 35} ${a + 3} ${b - 30} ${a} ${b - 30}C${a - 3} ${b - 30} ${a - 5} ${b - 35} ${a} ${b - 41}Z`, '#fff29a'); },
};
// まわりに そえる かざり
const SIDE = {
  berry: (x) => { berry(x, 22, 126, 1.05); berry(x, 40, 134, 0.92); },
  flower: (x) => { for (const [a, b, r, k] of [[24, 124, 8.4, ['#ffffff', '#ffd8ec']], [41, 135, 6.6, ['#c4e4ff', '#8ab8ff']]]) { for (let i = 0; i < 5; i++) { const q = (i / 5) * TAU - Math.PI / 2; E(x, a + Math.cos(q) * r * 0.86, b + Math.sin(q) * r * 0.8, r * 0.66, r * 0.6, k[0]); E(x, a + Math.cos(q) * r * 0.7, b + Math.sin(q) * r * 0.66, r * 0.34, r * 0.3, k[1]); } ball(x, a, b, r * 0.46, r * 0.42, ['#fff4a0', '#ffc62a', '#d8900c'], 0, 0); } },
  star: (x) => { for (const [a, b, r, q] of [[20, 118, 13, -0.2], [42, 133, 11, 0.25], [142, 104, 9, 0.2]]) { x.save(); x.translate(a, b); x.rotate(q); star(x, 0, 0, r, 0.52); x.lineJoin = 'round'; x.lineWidth = 3; x.strokeStyle = '#ffc228'; x.stroke(); x.fillStyle = lin(x, 0, -r, 0, r, '#fff6a0', '#ffc828'); x.fill(); x.restore(); } },
  parsley: (x) => { for (const [a, b, s] of [[24, 118, 1.15], [40, 130, 0.9]]) { L(x, [[a, b + 14 * s], [a, b]], 2.6 * s, '#5cae38'); for (const [u, v, r] of [[-8, 0, 6], [8, 0, 6], [0, -8, 7], [-5, -5, 5], [5, -5, 5]]) { ball(x, a + u * s, b + v * s, r * s, r * s, ['#9ae05a', '#46a434', '#226a1c'], 0, 0); } } },
  ribbon: (x) => { const c = 80, b = 141; for (const q of [-1, 1]) { path(x, `M${c} ${b}L${c + q * 17} ${b + 14}L${c + q * 21} ${b + 5}L${c + q * 27} ${b + 8}L${c + q * 8} ${b - 3}Z`, '#d02a5a'); path(x, `M${c} ${b}C${c + q * 10} ${b - 17} ${c + q * 27} ${b - 15} ${c + q * 26} ${b - 1}C${c + q * 25} ${b + 9} ${c + q * 10} ${b + 9} ${c} ${b}Z`, lin(x, 0, b - 14, 0, b + 8, '#ff8ab0', '#f0467a')); path(x, `M${c + q * 5} ${b}Q${c + q * 13} ${b - 6} ${c + q * 18} ${b - 6}`, null, 2, '#c02454'); } ball(x, c, b, 6.4, 6.2, ['#ffb4cc', '#f0467a', '#b81c4c']); },
};
function steam(x, [cx, cy], high) {
  for (const [a, h, w] of [[-22, 34, 5], [0, 42, 6], [22, 34, 5]]) {
    const y0 = Math.max(cy - 10, high + 26);
    for (const [lw, col] of [[w + 3.4, 'rgba(150, 170, 200, 0.4)'], [w, 'rgba(255, 255, 255, 0.92)']]) path(x, `M${cx + a} ${y0}C${cx + a - 11} ${y0 - h * 0.3} ${cx + a + 11} ${y0 - h * 0.6} ${cx + a} ${y0 - h}`, null, lw, col);
  }
}
function sparkle(x) {
  for (const [a, b, r] of [[18, 40, 11], [142, 34, 13], [146, 84, 7], [12, 78, 7], [112, 14, 7], [48, 18, 8]]) { x.fillStyle = 'rgba(255, 214, 80, 0.5)'; star(x, a, b, r * 1.35, 0.24, 4); x.fill(); x.fillStyle = '#fffdf0'; star(x, a, b, r, 0.24, 4); x.fill(); x.strokeStyle = '#f0a820'; x.lineWidth = 1.2; x.stroke(); }
}

function draw(dish, px, small) {
  const F = FORMS[dish.f](dish.t), has = (id) => dish.d.includes(id), p = painter(px, N, N, small ? 1.35 : 1);
  // 小さい 時は すこし 大きく うつす（まわりの あきを へらす）
  const view = small ? (x) => { x.translate(80, 88); x.scale(1.06, 1.06); x.translate(-80, -88); } : null;
  const lay = (f, ring) => p.layer(f, ring, view);
  const T = F.top;
  if (has('sparkle')) lay((x) => { x.fillStyle = rad(x, 80, 84, 10, 78, 'rgba(255, 246, 170, 0.95)', 'rgba(255, 224, 110, 0.4)', 'rgba(255, 214, 90, 0)'); x.fillRect(0, 0, N, N); }, false);
  lay((x) => E(x, 80, 138, 66, 12, 'rgba(70, 36, 20, 0.22)'), false);
  if (F.base) lay(F.base);
  for (const f of F.food) lay(f, !f.bare);
  if (F.mark && !(small && F.mark[2] < 0.7)) lay((x) => mark(x, dish.t, ...F.mark));
  if (has('face') && !F.eyes) lay((x) => { if (F.faceBg) E(x, F.face[0], F.face[1] + 3, F.face[2] * 39, F.face[2] * 20, F.faceBg); face(x, ...F.face); for (const q of F.faces || []) face(x, ...q); }, false);
  else if (has('face')) lay((x) => { const [a, b, s] = F.face; for (const q of [-1, 1]) E(x, a + q * 24 * s, b + 6 * s, 6 * s, 3.8 * s, 'rgba(255, 200, 150, 0.85)'); path(x, `M${a - 10 * s} ${b}Q${a} ${b + 15 * s} ${a + 10 * s} ${b}Z`, '#6a0c18', 2.4 * s, '#3a0a0a'); }, false);
  for (const id of ['cheese', 'egg', 'negi']) if (has(id)) lay((x) => ON_TOP[id](x, T));
  // さす 物は ならべて（1つなら 右よりの まん中）
  const up = ['heart', 'candle', 'flag'].filter(has), w = Math.min(T[2], 24);
  const A = F.pick || [T[0], T[1] + 1]; // さす 所
  if (has('steam')) lay((x) => steam(x, A, up.length ? 30 : 20), false);
  up.forEach((id, i) => lay((x) => PICK[id](x, A[0] + (up.length === 1 ? 0 : -w + (2 * w * i) / (up.length - 1)) - (id === 'flag' && up.length > 1 ? 4 : 0), Math.max(A[1], 50))));
  const side = ['star', 'flower', 'parsley', 'berry'].filter(has);
  // 2つ目からは 右がわへ
  side.forEach((id, i) => lay((x) => { if (i === 1) { x.translate(160, 0); x.scale(-1, 1); } else if (i === 2) { x.translate(50, 6); } SIDE[id](x); }));
  if (has('ribbon')) lay(SIDE.ribbon);
  if (has('sparkle')) lay(sparkle, false);
  return p.c;
}

const KEEP = 90;
const cache = new Map();
const hold = (key, make) => {
  let c = cache.get(key);
  if (c) { cache.delete(key); cache.set(key, c); return c; } // 使った じゅんに ならべて、古い ものから すてる
  c = make();
  cache.set(key, c);
  while (cache.size > KEEP) cache.delete(cache.keys().next().value);
  return c;
};
const dprOf = () => Math.max(1, Math.min(3, globalThis.devicePixelRatio || 1));
export function dishCanvas(dish, size = 160) {
  const d = normDish(dish), px = Math.max(16, Math.round(size * dprOf()));
  return hold(`d|${dishKey(d)}|${px}|${size}`, () => {
    // 小さい 絵は 2ばいで かいて ちぢめる（ふちが がたつかない）
    const small = size <= 60, big = small ? Math.max(px * 2, 128) : px, a = draw(d, big, small);
    if (big === px) return a;
    const [c, x] = cv(px, px);
    x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, px, px);
    return c;
  });
}
const urls = new Map();
export function dishURL(dish, size = 48) {
  const key = `${dishKey(dish)}|${size}`;
  if (!urls.has(key)) { if (urls.size > 200) urls.clear(); urls.set(key, dishCanvas(dish, size).toDataURL()); }
  return urls.get(key);
}

// ───────── 祭りの 食卓の 大皿 ─────────
// 0 空（みがいた 皿）・1 少し・2 半分・3 いっぱい・4 山もり（てっぺんに 旗・湯気・きらきら）
const FEAST = [ // [何だん目から, 形, 味, x, y, 大きさ]（後ろから じゅん）
  [4, 'pudding', 'vanilla', 112, 44, 0.44], [4, 'cake', 'berry', 68, 66, 0.5], [4, 'crab', 'shio', 156, 70, 0.52], [4, 'bone', 'shoyu', 112, 74, 0.54],
  [3, 'corn', 'shio', 54, 100, 0.52], [3, 'grill', 'shio', 108, 98, 0.62], [3, 'pizza', 'tomato', 162, 104, 0.5],
  [2, 'karaage', 'shio', 124, 116, 0.5], [2, 'sand', 'cheese', 58, 124, 0.46], [2, 'sushi', 'shio', 146, 132, 0.5], [3, 'dango', 'berry', 182, 126, 0.44],
  [1, 'onigiri', 'shio', 100, 128, 0.54],
];
// mine … わが家の一品（ある 時は 手前の おにぎりの 代わりに。5つ まで）
const MINE_AT = [[[100, 128, 0.56]], [[82, 126, 0.54], [130, 130, 0.54]], [[66, 124, 0.5], [108, 132, 0.52], [150, 126, 0.5]], [[56, 122, 0.46], [92, 132, 0.46], [130, 132, 0.46], [166, 122, 0.46]], [[50, 120, 0.42], [80, 130, 0.42], [112, 134, 0.42], [144, 130, 0.42], [172, 120, 0.42]]];
export function platterCanvas(stage = 0, width = 320, mine = []) {
  mine = mine.slice(0, 5).map(normDish);
  const s = Math.max(0, Math.min(PLATTER_STAGES.length - 1, Math.floor(stage) || 0)), px = Math.round(width * dprOf());
  return hold(`p|${s}|${px}${s ? mine.map((d) => `|${dishKey(d)}`).join('') : ''}`, () => {
    const W = 220, H = 190, Y = 146, p = painter(px, W, H, 0.9), lay = p.layer;
    lay((x) => { x.save(); x.translate(110, Y + 12); x.scale(1, 0.3); x.fillStyle = rad(x, 0, 0, 40, 108, 'rgba(60, 28, 14, 0.5)', 'rgba(60, 28, 14, 0.4)', 'rgba(60, 28, 14, 0)'); x.beginPath(); x.arc(0, 0, 108, 0, TAU); x.fill(); x.restore(); }, false);
    lay((x) => { // 大皿（金の ふちと 青い もよう）
      E(x, 110, Y + 6, 96, 29, '#8a7a72'); E(x, 110, Y, 104, 33, '#ffffff'); E(x, 110, Y, 102, 32, lin(x, 8, 0, 212, 0, '#e8b848', '#fff4bc', '#e0a838')); E(x, 110, Y, 98, 30, '#ffffff'); E(x, 110, Y, 92, 27.4, '#3a78c4'); E(x, 110, Y, 83, 23.6, '#ffffff');
      for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; E(x, 110 + Math.cos(a) * 87.4, Y + Math.sin(a) * 25.5, i % 2 ? 2.6 : 1.7, i % 2 ? 1.5 : 1, i % 2 ? '#ffe08a' : '#ffffff'); }
      E(x, 110, Y + 1, 80, 22, lin(x, 0, Y - 21, 0, Y + 23, '#dcd2c8', '#fffdf8', '#ffffff')); path(x, `M50 ${Y - 10}C64 ${Y - 17} 84 ${Y - 20} 102 ${Y - 20}`, null, 3.4, 'rgba(255, 255, 255, 0.95)');
      if (s === 0) { // 皿の まん中の 花
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; E(x, 110 + Math.cos(a) * 17, Y + 1 + Math.sin(a) * 5.4, 9, 3.4, 'rgba(74, 136, 212, 0.5)', Math.atan2(Math.sin(a) * 0.32, Math.cos(a))); } E(x, 110, Y + 1, 7, 2.6, '#ffd45e');
        for (const [a, b, r] of [[62, Y - 6, 8], [156, Y + 6, 6]]) { star(x, a, b, r, 0.22, 4); x.fillStyle = '#ffffff'; x.fill(); x.strokeStyle = '#f0c040'; x.lineWidth = 0.9; x.stroke(); }
      }
    });
    if (s >= 2) lay((x) => lettuce(x, 110, Y + 2, 164, 12));
    // 料理は うつわ なしで、皿の 上に つみあげる
    for (const [at, f, t, cx, cy, k] of mine.length ? [...FEAST.filter((q) => q[0] > 1), ...mine.map((d, i) => [1, d.f, d.t, ...MINE_AT[mine.length - 1][i]])] : FEAST) {
      if (s < at) continue;
      // 1品ずつ 小さい 紙に かいてから のせる（大皿ぜんぶの 大きさで ふちどると 重い）
      const q = painter(Math.ceil(N * k * p.k), N, N, 0.9 / k);
      for (const g of FORMS[f](t).food) q.layer(g, !g.bare);
      p.x.drawImage(q.c, (cx - 80 * k) * p.k, (cy - 90 * k) * p.k, N * k * p.k, N * k * p.k);
    }
    if (s === 1) lay((x) => { tomato(x, 66, Y + 4, 9); tomato(x, 150, Y + 7, 8); broccoli(x, 136, Y - 6, 0.9); });
    if (s >= 2) lay((x) => { tomato(x, 40, Y + 4, 8); ball(x, 184, Y + 6, 8, 7.6, TASTE.orange); tomato(x, 66, Y + 13, 8); tomato(x, 156, Y + 14, 8); broccoli(x, 88, Y + 14, 0.9); broccoli(x, 134, Y + 15, 0.9); berry(x, 111, Y + 18, 0.8); });
    if (s >= 4) {
      lay((x) => { PICK.flag(x, 62, 49); PICK.heart(x, 176, 58); });
      lay((x) => { for (const [a, b] of [[24, 78], [200, 82]]) { path(x, `M${a} ${b}C${a - 9} ${b - 10} ${a + 9} ${b - 18} ${a} ${b - 29}`, null, 5, 'rgba(255, 255, 255, 0.85)'); } for (const [a, b, r] of [[16, 108, 8], [206, 104, 9], [150, 14, 9], [36, 24, 8]]) { star(x, a, b, r, 0.24, 4); x.fillStyle = '#fffdf0'; x.fill(); x.strokeStyle = '#f0a820'; x.lineWidth = 1.2; x.stroke(); } }, false);
    }
    return p.c;
  });
}
