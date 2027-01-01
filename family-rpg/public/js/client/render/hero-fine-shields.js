// こまかい 盾（res 8）: 丸・カイト・ヒーター・タワー・紋章・竜・光・鏡・三日月・貝 と かばん・記念たて
//   ざひょう: u … よこ、v … たて（盾の まんなかが 0,0）。道具ばこは hero-fine-arms.js
//   おもては ふちの 彫り ＋ 面 ＋ 紋章。うら（うしろ姿・よこむきの おくの 手）は 板と 金の ふち だけ
//   ★4・★5 … ふちに 宝石（★4 は 青、★5 は 赤）。はじめの ほうの 盾 4形は hero-fine-gear.js の 絵の まま
import { armsKit, metal, tone, gem6, blade6, crystal, darkSteel, gloss, matte, BLACK, WHITE, mixC, stars, inkOf } from './hero-fine-arms.js';
import { N, both } from './hero-fine-weapons.js';
import { fineShield, hasFineShield } from './hero-fine-gear.js';

const PI = Math.PI;
const sides = (half) => half.concat(half.slice().reverse().filter(([u]) => Math.abs(u) > 1e-6).map(([u, v]) => [-u, v]));
const circle = (r, q = r, n = 28) => N(n, (t) => [Math.cos(t * PI * 2) * r, Math.sin(t * PI * 2) * q]).slice(0, -1);
const sc = (p, k, dv = 0) => p.map(([u, v]) => [u * k, (v - dv) * k + dv]);
const loop = (p) => [...p, p[0]];
// ── かたち ──
const SHAPE = {
  round: () => circle(3.7, 3.8),
  kite: () => sides([[0, -4.6], [1.9, -4.0], [3.5, -3.0], [3.4, -0.6], [2.0, 2.6], [0, 5.1]]),
  heater: () => sides([[0, -4.3], [1.7, -3.9], [3.6, -4.2], [3.7, -0.4], [2.8, 2.2], [1.4, 3.8], [0, 4.7]]),
  tower: () => sides([[0, -5.0], [1.6, -4.5], [3.3, -4.5], [3.7, -3.6], [3.4, -1.0], [3.6, 2.6], [2.0, 4.2], [0, 5.1]]),
  crest: () => sides([[0, -4.6], [1.2, -3.8], [2.6, -4.0], [4.1, -4.9], [3.7, -2.8], [3.8, 0.2], [2.7, 2.9], [0, 5.0]]),
  dragon: () => sides([[0, -4.2], [1.4, -3.5], [2.6, -3.6], [4.7, -5.4], [4.0, -2.6], [4.9, -0.8], [3.7, 0.2], [3.9, 2.0], [2.4, 2.8], [0, 5.2]]),
  mirror: () => circle(3.4, 4.4),
  moon: () => N(20, (t) => { const a = (-32 + 244 * t) * PI / 180; return [Math.cos(a) * 4.0, Math.sin(a) * 4.0 + 0.3]; }).concat(N(8, (t) => { const u = 3.0 * (1 - 2 * t) * -1; return [u, -0.6 + 1.4 * (1 - (u / 3) ** 2)]; }).slice(1, -1)),
  shell: () => { const p = [[-1.0, 3.6], [-1.6, 4.6]]; p.push([1.6, 4.6], [1.0, 3.6]); for (let i = 0; i <= 14; i++) { const a = (18 - i * 15.4) * PI / 180, r = i % 2 ? 0.93 : 1.03; p.push([Math.cos(a) * 4.0 * r, Math.sin(a) * 4.2 * r + 0.2]); } return p; },
  light: () => N(32, (t) => { const i = Math.round(t * 32), a = t * PI * 2 - PI / 2, r = i % 4 === 0 ? 4.7 : i % 4 === 2 ? 4.0 : 3.35; return [Math.cos(a) * r, Math.sin(a) * r]; }).slice(0, -1),
};
const outline = (k) => (SHAPE[k] || SHAPE.heater)();

// ふちどり: 外の 金（彫りの みぞ）→ 面。もどりち: 面の パーツ
//   体の 盾は 札の 絵より 大きいので、ふちは その ぶん ほそく（K.g: hero-shield-fit.js の 大きさ）
const rimK = (K, k) => 1 - (1 - k) / Math.sqrt(K.g);
function frame(K, p, rim, face, k = 0.8, n = 'sphere', op = {}) {
  const r = K.shape(p, rim, 'bevel', { bw: 0.75, bs: 1 });
  K.cut(loop(sc(p, 0.93)), 0.1, -0.34, [r]);
  const f = K.shape(sc(p, rimK(K, k)), face, n, { cx: 0.62, cy: 0.62, ...op });
  return [r, f];
}
const jewels = (K, list, r = 0.44) => { if (K.st >= 4) for (const [u, v] of list) { K.disc(u, v, r + 0.16, r + 0.16, tone('gold'), { ol: 'soft' }); K.disc(u, v, r, r, gem6(K.acc), { ol: 'none', bulge: 0.95 }); K.hi(u - 0.14, v - 0.18); } };
// 紋章: つばさの ある 小さな 盾 と 石（この ゲームの しるし）
function badge(K, u, v, z, col, wingM = tone('gold')) {
  both((d) => { for (const [a, b, w] of [[2.2, -2.0, 0.46], [2.9, -1.0, 0.44], [2.6, 0.1, 0.38]]) K.feather(u + 0.5 * d * z, v + 0.2 * z, u + a * d * z, v + b * z, w * z, wingM, { ol: 'soft' }); });
  const s = (k) => sides([[0, -1.45], [1.35, -1.75], [1.3, 0.4], [0, 2.0]]).map(([a, b]) => [u + a * z * k, v + b * z * k]);
  K.shape(s(1), tone('gold'), 'bevel', { bw: 0.42 }); K.gem(u, v - 0.05, 0.72 * z, col, { bezel: false });
}
const rimPts = (p, list, k = 0.88) => list.map((i) => p[i % p.length]).map(([u, v]) => [u * k, v * k]);

const FACE = {
  // 丸い 盾: 木は 年輪と 金具、金ぞくは 星の 彫り
  round(K, S, p) {
    const wood = S.face === 'leather', stone = S.face === 'scale', c = S.c || '#9a6a3a', g = K.st >= 4 ? tone('gold') : metal(S.rim || 'bronze');
    const [, f] = frame(K, p, g, wood ? matte(c) : stone ? matte(c) : metal(S.mk === 'gold' ? 'steel' : S.mk || 'steel'), 0.8);
    if (wood) { for (const u of [-1.9, -0.7, 0.6, 1.8]) { K.cut([[u, -2.8], [u + 0.1, 2.8]], 0.13, -0.42, [f]); K.cut([[u + 0.32, -2.2], [u + 0.4, 1.6]], 0.1, 0.2, [f]); } both((d) => K.ink([[-2.9, 1.5 * d], [2.9, 1.5 * d]], 0.34, g, f)); if (K.st >= 4) both((d) => K.feather(0.8 * d, 1.2, 2.5 * d, -1.4, 0.6, gloss('#4fae48'), { ol: 'soft' })); } else if (stone) { for (const q of [[[-2.4, -1], [-0.8, -0.4], [0, -2.4]], [[-0.8, -0.4], [-1.2, 1.6], [-2.2, 1.8]], [[2.6, -0.8], [1.0, 0.4], [1.2, 2.4]]]) { K.cut(q, 0.14, -0.46, [f]); K.cut(q.map(([u, v]) => [u + 0.22, v + 0.16]), 0.1, 0.34, [f]); } } else { const s = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 - PI / 2, r = i % 2 ? 1.5 : i % 4 ? 2.3 : 2.95; s.push([Math.cos(a) * r, Math.sin(a) * r]); } K.on(f, s, tone('gold'), 'bevel', { bw: 0.4 }); }
    K.disc(0, 0, 1.45, 1.45, g, { bulge: 0.8 }); if (K.st >= 4) K.gem(0, 0, 0.82, K.acc, { bezel: false }); else K.disc(0, 0, 0.85, 0.85, g, { ol: 'soft', bulge: 1 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.5; if (K.st < 4) K.disc(Math.cos(a) * 3.25, Math.sin(a) * 3.35, 0.3, 0.3, tone(wood ? 'bronze' : 'silver'), { ol: 'none' }); } jewels(K, N(3, (t) => [Math.cos(t * PI * 1.5 + PI / 4) * 3.3, Math.sin(t * PI * 1.5 + PI / 4) * 3.4]), 0.36);
  },
  kite(K, S, p) {
    const c = S.c || '#2c4cb0', m = S.face === 'scale' ? c : inkOf(S), [, f] = frame(K, p, tone('gold'), gloss(m), 0.8);
    if (S.face === 'scale') scales(K, f); else both((d) => K.on(f, [[0, -4], [2 * d, -4], [3 * d, 0], [0, 0]], gloss(m, 1.2), d < 0 ? [-0.3, -0.4] : [0.2, 0.2]));
    if (S.fx === 'fire') K.shape(sides([[0, -2.6], [0.8, -1.0], [1.8, -1.4], [1.7, 0.6], [1.0, 1.9], [0, 2.4]]), blade6('#ffb43a'), 'bevel', { bw: 0.7 }); badge(K, 0, 0.1, 0.92, K.st >= 4 ? K.acc : '#e83848'); jewels(K, [[0, -3.9], [0, 4.1]]);
  },
  heater(K, S, p) {
    const m = S.mk === 'dark' ? '#33304a' : inkOf(S), [, f] = frame(K, p, tone('gold'), gloss(m), 0.8); K.on(f, [[-4, -1.0], [4, -1.0], [4, 0.6], [-4, 0.6]], WHITE(), [-0.1, -0.2]); badge(K, 0, -0.1, 1.05, K.acc); jewels(K, [[-2.9, -3.4], [2.9, -3.4], [0, 3.9]]);
  },
  // 大盾: 金の わくに 城の 門の ような 板・大きな 紋章
  tower(K, S, p) {
    const g = tone('gold'), base = S.mk === 'gold' ? tone('silver') : metal(S.mk === 'light' || S.mk === 'platinum' ? 'silver' : S.mk || 'steel'), ink = gloss(inkOf(S)), [r, f] = frame(K, p, g, base, 0.82, 'sphere', { cx: 0.8, cy: 0.35 });
    K.on(f, sides([[0, -4.2], [1.5, -3.5], [1.7, 0], [1.4, 3.2], [0, 4.4]]), ink, 'sphere', { cx: 0.7, cy: 0.4, ol: 'soft' }); both((d) => { K.ink([[1.62 * d, -3.6], [1.82 * d, 0], [1.5 * d, 3.4]], 0.18, g, null); for (const v of [-2.6, 0.2, 2.4]) K.disc(2.45 * d, v, 0.3, 0.3, g, { ol: 'soft' }); });
    K.star(0, -2.6, 1.0, g, { rot: -PI / 2, ol: 'soft' }); badge(K, 0, 0.5, 1.15, K.acc, WHITE()); jewels(K, [[-2.8, -3.9], [2.8, -3.9], [0, 4.3]]);
  },
  // 紋章の 盾: 四つに わけた 二色の 面・星・つばさの 紋章
  crest(K, S, p) {
    const g = tone('gold'), c = S.c || '#2a4a9a', star = S.fx === 'star', m = gloss(c), w = star ? metal('star') : WHITE(), [, f] = frame(K, p, g, m, 0.8);
    K.on(f, [[0, -6], [6, -6], [6, 0], [0, 0]], w, [0.02, -0.02]); K.on(f, [[0, 6], [-6, 6], [-6, 0], [0, 0]], w, [0.12, 0.14]); const all = Array.from({ length: K.cv.cur - f + 1 }, (_, i) => f + i); K.ink([[0, -4], [0, 4.6]], 0.17, g, all); K.ink([[-4, 0], [4, 0]], 0.17, g, all);
    if (star) for (const [u, v, r] of [[-1.7, -2.2, 0.75], [1.9, -1.9, 0.6], [-1.6, 1.7, 0.6], [1.5, 1.6, 0.7]]) K.star(u, v, r, WHITE(), { rot: -PI / 2, ol: 'none' });
    badge(K, 0, 0, 1.08, K.st >= 4 ? K.acc : S.gemc || '#e83848'); jewels(K, [[-3.4, -4.1], [3.4, -4.1], [0, 4.2], [-3.3, 0.3], [3.3, 0.3]], 0.4);
  },
  // 竜の 盾: うろこの 面に 金の 竜の 顔
  dragon(K, S, p) {
    const g = tone('gold'), c = S.c || '#2aa06a', [, f] = frame(K, p, g, gloss(c), 0.8); scales(K, f);
    both((d) => { K.shape([[0.8 * d, -1.4], [1.8 * d, -2.2], [2.2 * d, -4.0], [3.0 * d, -2.4], [2.4 * d, -1.0], [1.4 * d, -0.6]], g); K.shape([[1.2 * d, 0.2], [2.9 * d, -0.4], [2.0 * d, 1.2], [1.0 * d, 1.4]], g); });
    const h = K.shape(sides([[0, -2.3], [1.3, -1.8], [1.6, -0.4], [1.0, 1.0], [1.1, 2.2], [0, 3.1]]), g, 'bevel', { bw: 0.7, bs: 1 }); K.cut([[0, -1.8], [0, 1.4]], 0.14, 0.4, [h]); both((d) => { K.cut([[0.3 * d, 1.6], [0.7 * d, 2.0]], 0.16, -0.7, [h]); K.shape([[0.35 * d, -0.7], [1.3 * d, -1.2], [1.0 * d, -0.2]], gem6(K.st >= 4 ? K.acc : '#ff4a2a'), [-0.3, -0.4], { ol: 'line' }); }); K.gem(0, -1.5, 0.42, K.st >= 4 ? K.acc : '#ffcc3a', { bezel: false });
    jewels(K, [[-3.5, -3.9], [3.5, -3.9], [0, 4.4]], 0.4);
  },
  // 光の 盾: 太陽の ような ひかりの わ・七宝の わ・まんなかの 玉
  light(K, S, p) {
    const g = tone('gold'), col = inkOf(S), id = K.shape(p, g, 'bevel', { bw: 0.7, bs: 1 });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 - PI / 2, r = i % 2 ? 3.4 : 4.3; K.cut([[Math.cos(a) * 2.8, Math.sin(a) * 2.8], [Math.cos(a) * r, Math.sin(a) * r]], 0.11, i % 2 ? -0.42 : 0.4, [id]); }
    K.disc(0, 0, 3.05, 3.05, tone('silver'), { bulge: 0.8, seg: 26 }); K.disc(0, 0, 2.62, 2.62, gloss(col), { ol: 'soft', bulge: 0.6, seg: 24 }); const f = K.cv.cur;
    const s = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2 - PI / 2, r = i % 2 ? 1.35 : i % 4 ? 2.05 : 2.55; s.push([Math.cos(a) * r, Math.sin(a) * r]); } K.on(f, s, g, 'bevel', { bw: 0.45, bs: 1 });
    K.disc(0, 0, 1.35, 1.35, g, { bulge: 0.8 }); K.orb(0, 0, 1.0, K.st >= 5 ? '#ffb43a' : K.st >= 4 ? '#ffe066' : S.gemc || '#ffe27a', { swirl: false }); jewels(K, [[-2.0, -2.0], [2.0, -2.0], [2.0, 2.0], [-2.0, 2.0]].map(([u, v]) => [u * 1.0, v * 1.0]), 0.34);
  },
  // 鏡の 盾: 彫りの わくと くもりの ない 鏡
  mirror(K, S, p) {
    const g = tone(S.rim === 'silver' ? 'silver' : 'gold'), ice = S.rim === 'silver', c = S.c || '#c8dcf0', dark = /暗|影/.test(S.name || '');
    both((d) => { for (const [v, r] of [[-3.2, 0.9], [3.2, 0.9], [0, 1.0]]) K.disc((v ? 2.7 : 3.4) * d, v, r, r, g, { bulge: 0.9 }); }); both((d) => K.shape([[-1.4, 4.0 * d], [0, 5.6 * d], [1.4, 4.0 * d]], g));
    const [, f] = frame(K, p, g, crystal(dark ? '#4a4a86' : c), 0.76, [0.1, 0.12]); const q = sc(p, rimK(K, 0.76));
    K.on(f, [[-4, -5], [1.6, -5], [-3.2, 2.6]], crystal(dark ? '#4a4a86' : c), [-0.2, -0.3]); K.on(f, [[2.0, -4.6], [3.0, -3.8], [-1.8, 4.2], [-2.8, 3.4]], WHITE(), [-0.4, -0.5]); K.on(f, [[3.0, -2.6], [3.3, -2.0], [-0.2, 4.0], [-0.8, 3.8]], WHITE(), [-0.3, -0.4]); K.ink(loop(q), 0.16, ice ? tone('gold') : tone('silver'), null);
    if (ice) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 6, x = Math.cos(a), y = Math.sin(a) * 1.15; K.ink([[0, 0], [x * 2, y * 2]], 0.16, blade6('#5aa8e0'), null); K.ink([[x * 1.3 - y * 0.5, y * 1.3 + x * 0.5], [x, y], [x * 1.3 + y * 0.5, y * 1.3 - x * 0.5]], 0.12, blade6('#5aa8e0'), null); }
    const J = K.st >= 4 ? K.acc : S.gemc || '#e83a5a'; for (const [u, v] of [[0, -4.4], [0, 4.4], [-3.4, 0], [3.4, 0]]) K.gem(u, v, 0.5, J, { m: g });
  },
  // 三日月の 盾: 夜空と 金の 月
  moon(K, S, p) {
    const g = tone('gold'), sun = /太陽/.test(S.name || ''), [, f] = frame(K, p, g, gloss('#26347c'), 0.8); for (const [u, v, r] of [[2.3, 1.2, 0.6], [1.4, 2.7, 0.45], [-2.5, 0.8, 0.42], [2.6, -0.6, 0.36]]) K.star(u, v, r, WHITE(), { rot: -PI / 2, ol: 'none' });
    if (sun) { const s = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, r = i % 2 ? 1.6 : 2.5; s.push([-0.1 + Math.cos(a) * r, 1.4 + Math.sin(a) * r]); } K.shape(s, blade6('#ffb03a'), 'bevel', { bw: 0.5 }); } K.crescent(-0.2, 1.4, 2.1, 1.05, -0.5, g); if (K.st >= 4) K.gem(0.5, 1.2, 0.66, K.acc);
    both((d) => { K.shape([[3.0 * d, -0.6], [4.4 * d, -3.6], [2.4 * d, -1.6]], g); }); jewels(K, [[-3.2, -1.4], [3.2, -1.4], [0, 3.9]], 0.4);
  },
  // 貝の 盾: ひろがる すじ・しんじゅ
  shell(K, S, p) {
    const g = tone('gold'), top = (S.rank || 0) >= 7 || K.st >= 3, c = /こうら/.test(S.name || '') ? '#3f9a4c' : /王/.test(S.name || '') ? '#7a4ab0' : /大貝|乙姫/.test(S.name || '') ? '#4ab0c8' : '#f08a98', id = K.shape(p, gloss(c), 'sphere', { cx: 0.7, cy: 0.7 });
    for (let i = 0; i < 7; i++) { const a = (18 - (i * 2 + 1) * 15.4) * PI / 180, e = [Math.cos(a) * 3.8, Math.sin(a) * 4.0 + 0.2]; K.cut([[0, 3.6], e], 0.2, -0.46, [id]); K.cut([[0.2, 3.4], [e[0] + 0.45, e[1] + 0.1]], 0.13, 0.4, [id]); } for (const r of [0.55, 0.78]) K.cut(N(12, (t) => { const a = (10 - 200 * t) * PI / 180; return [Math.cos(a) * 4.0 * r, 1.2 + Math.sin(a) * 4.6 * r]; }), 0.11, 0.26, [id]);
    if (top) K.ink(p.slice(4), 0.24, g, id); K.shape([[-1.9, 3.3], [1.9, 3.3], [1.5, 4.9], [-1.5, 4.9]], top ? g : gloss(mixC(c, '#ffffff', 0.4))); K.disc(0, 2.6, 1.25, 1.25, WHITE(), { bulge: 1 }); K.hi(-0.4, 2.1); if (K.st >= 4) jewels(K, [[-1.2, 4.1], [1.2, 4.1]], 0.36);
  },
};
// うろこ: 半円を ずらして ならべる
function scales(K, f) {
 
  for (let j = 0; j < 8; j++) for (let i = -3; i <= 3; i++) { const u = i * 1.25 + (j & 1 ? 0.62 : 0), v = -4.2 + j * 1.15; K.cut([[u - 0.6, v - 0.3], [u - 0.42, v + 0.35], [u, v + 0.62], [u + 0.42, v + 0.35], [u + 0.6, v - 0.3]], 0.12, -0.42, [f]); K.cut([[u - 0.3, v - 0.1], [u - 0.05, v + 0.22]], 0.13, 0.36, [f]); }
}

// うら: 板・金の ふち・うでを とおす 革
function backSide(K, S, p) {
  const top = K.st >= 4 || (S.rank || 0) >= 7 || S.rim === 'gold', g = S.kind === 'shell' ? gloss('#d88a94') : tone(top ? 'gold' : 'bronze'), r = K.shape(p, g, 'bevel', { bw: 0.7, bs: 1 }), f = K.shape(sc(p, rimK(K, 0.84)), matte('#6a4730'), 'sphere', { cx: 0.5, cy: 0.5, ol: 'soft' });
  for (const u of [-2.0, -0.7, 0.7, 2.0]) K.cut([[u, -4.4], [u, 4.4]], 0.13, -0.42, [f]); K.cut(loop(sc(p, 0.92)), 0.1, -0.36, [r]);
  const b = K.shape([[-2.9, -0.8], [2.9, -0.8], [2.9, 0.6], [-2.9, 0.6]], matte('#8a3a34'), 'row', { cx: 0.5 }); K.cut([[-2.8, -0.3], [2.8, -0.3]], 0.1, 0.3, [b]); both((d) => K.disc(2.6 * d, -0.1, 0.36, 0.36, tone('gold'), { ol: 'soft' }));
  if (K.st >= 4) { const e = Math.max(...p.map((q) => q[0])); both((d) => K.disc(e * 0.9 * d, 0, 0.42, 0.42, gem6(K.acc), { ol: 'soft' })); }
}

const early = (S) => hasFineShield(S) && stars(S) < 4 && (S.rank || 1) < 7 && !(S.kind === 'round' && S.face !== 'leather');
export function fineShieldOf(S) {
  if (early(S)) return fineShield; // hero-fine-gear.js（はじめの ほうの 盾）
  if (S.kind === 'case') return briefcase;
  if (S.kind === 'plaque') return plaque;
  return FACE[S.kind] ? draw : null;
}
// もどりち: null（★の かざりは この なかで かく）
function draw(cv, P, A, S, cx, cy, sx, g) {
  const K = kit(cv, P, S, cx, cy, P.side ? sx * 1.2 : 1.06, S.rank >= 9 || S.stars >= 4 ? (cv.icon ? 1.12 : 1.06) : 1, g), p = outline(S.kind);
  if (P.back || (P.side && !A.near)) backSide(K, S, p); else {
    FACE[S.kind](K, S, p);
    K.glint([[-1.9, -2.6], [2.0, -3.0], [1.6, 2.2], [-2.4, 0.8]]);
  }
  return null;
}
// q: みための はば（よこむきは まわして 見えるので せまく）
function kit(cv, P, S, cx, cy, q, z, g = 1) {
  const K = armsKit(cv, { T: (u, v) => [cx + u, cy + v], c: 1, s: 0 }, { ...S, f: P.f || 0 }, 1, z * g, q);
  K.P = P; K.g = g;
  return K;
}
// かばん: 革の ひだ・ふたの 金具・もちて
function briefcase(cv, P, A) {
  const [hx, hy] = A.hand, K = kit(cv, P, { stars: 0 }, hx + (P.side ? 0 : A.s * 0.2), hy + 3.9, P.side ? 0.6 : 1.06, 1), m = matte('#6a4430');
  K.tube([[-1.5, -2.9], [-1.2, -4.2], [1.2, -4.2], [1.5, -2.9]], 0.34, matte('#3a2418')); const id = K.shape([[-3.6, -2.9], [3.6, -2.9], [3.9, 2.4], [3.5, 2.9], [-3.5, 2.9], [-3.9, 2.4]], m, 'sphere', { cx: 0.6, cy: 0.5 });
  K.on(id, [[-4, -3], [4, -3], [3.9, -0.4], [0, 0.3], [-3.9, -0.4]], m, [-0.16, -0.24], { ol: 'line' }); K.cut([[-3.4, -2.4], [3.4, -2.4]], 0.11, 0.36); for (const u of [-3.3, 3.3]) K.cut([[u, -0.2], [u, 2.5]], 0.11, -0.4, [id]);
  both((d) => K.shape([[1.9 * d - 0.5, -0.9], [1.9 * d + 0.5, -0.9], [1.9 * d + 0.5, 0.5], [1.9 * d - 0.5, 0.5]], tone('gold'), 'bevel', { bw: 0.3 })); K.disc(0, 0.1, 0.5, 0.5, tone('gold'), { ol: 'soft' });
  return null;
}
// 金の 記念たて: わくと さいせいの しるし・月けいじゅの 葉
function plaque(cv, P, A, S, cx, cy, sx, big) {
  const K = kit(cv, P, S, cx, cy, P.side ? sx * 1.2 : 1.06, 1, big), g = tone('gold'), box = (w, h, c = 0.5) => sides([[0, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [0, h]]);
  if (P.back || (P.side && !A.near)) { K.shape(box(3.1, 4.0), g, 'bevel', { bw: 0.5 }); K.shape(box(2.6, 3.5), BLACK(), 'sphere', { ol: 'soft' }); return null; }
  K.shape(box(3.1, 4.0), g, 'bevel', { bw: 0.7, bs: 1 }); const f = K.shape(box(2.4, 3.3), darkSteel('#3a2a3e'), 'sphere', { ol: 'soft', cx: 0.4, cy: 0.4 });
  both((d) => { for (const [a, b, u, v] of [[0.4, 2.6, 1.8, 2.0], [1.2, 1.9, 2.0, 0.8], [1.6, 0.8, 1.7, -0.6]]) K.feather(a * d, b, u * d, v, 0.42, g, { ol: 'none' }); });
  K.shape(box(1.5, 1.1, 0.4).map(([u, v]) => [u, v - 0.6]), g, 'bevel', { bw: 0.35 }); K.shape([[-0.45, -1.2], [0.7, -0.6], [-0.45, 0]], WHITE(), [-0.2, -0.3], { ol: 'none' }); K.star(0, -2.6, 0.6, g, { rot: -PI / 2, ol: 'none' }); K.glint([[1.8, -3.2]]);
  return null;
}
