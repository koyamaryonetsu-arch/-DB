// 第5部 第1章 第3幕（第153回）: 船団の 人・チクタク・たるの 形。地図の 人（c15c-crew-art.js）と 戦い（mon-fine-c15c-crew.js）で おなじ 形を つかう
//   K … c15-buddy-art.js の kit。ざひょうは 足もとが (0, 0)、上が −。むきは v: 'front'・'side'（左むき）・'back'
//   P … { v, w（−1・1 歩く 足）, b（上下）, mood, tu（顔の むき 0 まえ 〜 1 左ななめ）, shut, hurt, feet, hands, … }
import { curve, ouch, mixC } from './mon-fine-kit.js';
import { crisp, soft } from './mon-fine-d3.js';
import { CREW_LOOK } from './c15c-crew-look.js';

// 1つの 色から 6だんの 色（村の 人の c14b-npc-art.js と おなじ 作り方。戦いの Worker で 地図の 絵を よまないように、ここに もつ）
const RAMS = new Map();
export const ram = (c) => { if (!RAMS.has(c)) RAMS.set(c, soft([mixC(c, '#1a1038', 0.52), mixC(c, '#1e1440', 0.26), c, mixC(c, '#fff2d8', 0.2), mixC(c, '#fffaf0', 0.44), mixC(c, '#ffffff', 0.8)], mixC(c, '#120a24', 0.72), [-0.46, -0.12, 0.26, 0.64, 0.92])); return RAMS.get(c); };
const LINE = '#4a2630', TAU = Math.PI * 2, L = CREW_LOOK, TEAM = L.team;
const mir = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y, c]) => [-x, y, c])];
// かどの ある 形（3つめが 1の 点は とがる）
export const cp = (K, l, m, o = {}, n = 4) => { const id = K.cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast }), g = { n: 'sphere', ...o }; if (o.sph) { const c = K.F([o.sph[0], o.sph[1]]); g.sph = [c[0], c[1], o.sph[2] * K.s, o.sph[3] * K.s]; } K.cv.poly(crisp(K.F.all(l).map((v, i) => [...v, l[i][2]]), n), m, g); return id; };
export const on = (K, id, p, r, c) => { K.cv.part({ ol: 'none', clip: id, cast: false }); K.cv.stroke(curve(K.F.all(p), 4), r * K.s, ram(c), { n: [-0.1, -0.2] }); };
const stripes = (K, id, xs, y0, y1, r) => { for (const [a, b] of xs) on(K, id, [[a, y0], [(a + b) / 2, (y0 + y1) / 2], [b, y1]], r, TEAM.s); };
const float = (K, x, y, r, a = 0, top = TEAM.a) => { const T = K.sub(x, y, a); T.tube([[0, -r], [0, -r * 1.9]], r * 0.2, ram(TEAM.gold), { cast: false }); const id = T.ball(0, 0, r, r, ram(TEAM.b)); T.poly([[-r * 1.3, -r * 1.4], [r * 1.3, -r * 1.4], [r * 1.3, -r * 0.06], [-r * 1.3, -r * 0.06]], ram(top), { ol: 'none', clip: id, cast: false }, 0); return T; };
const scarf = (K, x, y, r, w = 0) => { const P = [[x - r, y - 1], [x, y + 1.6], [x + r, y - 1]]; const id = K.tube(P, 2, ram(TEAM.b)); for (let i = -2; i <= 2; i++) on(K, id, [[x + i * r * 0.42 - 0.5, y - 4], [x + i * r * 0.42 + 0.5, y + 4]], r * 0.1, TEAM.s); const k = cp(K, [[x - 1.6, y + 1.4], [x + 1.6, y + 1.4], [x + 3.6 + w * 0.4, y + 7, 1], [x, y + 5], [x - 3 + w * 0.4, y + 7.4, 1]], ram(TEAM.b)); on(K, k, [[x - 4, y + 5], [x + 4, y + 5]], 0.8, TEAM.s); K.ball(x, y + 1.6, 1.7, 1.5, ram(TEAM.a)); };

// ───── 目・まゆ・ほお・口 ─────
function look(K, side, P, o) {
  const m = P.hurt ? 'hurt' : P.mood, tu = side ? 0 : (P.tu || 0) * -1.9, cry = m === 'gaman' || m === 'sabishii';
  for (const d of side ? [-1] : [-1, 1]) {
    const x = side ? -(o.sx ?? 4.8) : d * o.ex + tu, y = o.ey, big = m === 'odoroku' ? 1.2 : 1, w = o.ew * big * (side ? 0.82 : 1 + (P.tu || 0) * 0.06 * d), h = o.eh * big;
    if (m === 'hurt') { K.cv.part({ ol: 'none', cast: false }); ouch(K.cv, ...K.F([x, y]), w * 0.42 * K.s, side ? 1 : d, LINE, 4); } else if (m === 'warau') K.ink([[x - w * 0.52, y + h * 0.16], [x, y - h * 0.26], [x + w * 0.52, y + h * 0.16]], 4.4, LINE); else if (P.shut) K.ink([[x - w * 0.5, y], [x, y + h * 0.24], [x + w * 0.5, y]], 4, LINE);
    else {
      K.eye(x, y, w, h, { side: side ? 1 : d, iris: o.iris, lid: m === 'odoroku' || m === 'gaman' ? 0.01 : m === 'sabishii' ? 0.22 : o.lid ?? 0.1, tilt: cry ? -0.2 : o.tilt ?? 0, pr: m === 'odoroku' ? 0.4 : 0.56, ir: m === 'odoroku' ? 0.58 : 0.9, look: P.look || (side ? [-0.26, 0] : m === 'sabishii' ? [0, 0.3] : [(P.tu || 0) * -0.24, 0.04]), bold: true, rim: LINE });
      K.cv.part({ ol: 'none', cast: false }); if (m !== 'odoroku') { K.dot(x - w * 0.2, y - h * 0.2, w * 0.14, h * 0.13, '#ffffff'); K.dot(x + w * 0.16, y + h * 0.22, w * 0.08, h * 0.07, '#ffffff'); }
    }
    if (m === 'gaman') { K.cv.part({ ol: 'none', cast: false }); const q = side ? 1 : d; K.dot(x, y + h * 0.36, w * 0.4, h * 0.12, '#d8f2ff'); K.dot(x + q * w * 0.44, y + h * 0.62, w * 0.26, h * 0.3, '#8ad4ff'); K.dot(x + q * w * 0.4, y + h * 0.54, w * 0.09, h * 0.1, '#ffffff'); } else if (m === 'sabishii' && d < 0) { K.cv.part({ ol: 'none', cast: false }); K.dot(x - w * 0.44, y + h * 0.62, w * 0.16, h * 0.2, '#8ad4ff'); }
    if (o.brow) { const up = m === 'odoroku' ? 2 : m === 'warau' ? 0.8 : 0, q = side ? 1 : d, k = cry ? 1.6 : m === 'hurt' ? -1.2 : (o.bt ?? 0.1) + (o.smug && !m && (side || d > 0) ? 0.6 : 0), lift = o.smug && !m && (side || d > 0) ? 1.7 : 0, by = o.by - up - lift; K.tube([[x - q * w * 0.5, by - k], [x, by - 0.9 - lift * 0.3], [x + q * w * 0.58, by + k * 0.8]], [o.br * 0.8, o.br, o.br * 0.5], ram(o.brow), { ol: 'soft', cast: false }); }
    K.glow(x + (side ? 2.4 : d * 2.4), y + h * 0.72, 2.6, 1.7, '#ff7f86', m === 'warau' ? 0.62 : 0.42);
  }
}
const MOUTH = ram('#8a2c44');
function mouth(K, x, y, m, k = 1, talk = 0) {
  if (m === 'odoroku') K.ball(x, y + 1 * k, 1.7 * k, 2.3 * k, MOUTH, { ol: 'soft', cast: false }); else if (m === 'warau' || talk) { const id = cp(K, [[x - 3.2 * k, y - 0.6 * k, 1], [x, y + 0.2 * k], [x + 3.2 * k, y - 0.6 * k, 1], [x + 1.8 * k, y + 3 * k], [x, y + 3.7 * k], [x - 1.8 * k, y + 3 * k]], MOUTH, { ol: 'soft', cast: false }); K.ball(x, y + 3.4 * k, 1.7 * k, 1.1 * k, ram('#f48a8c'), { ol: 'none', clip: id, cast: false }); }
  else if (m === 'gaman' || m === 'hurt') K.ink([[x - 3 * k, y + 1.4 * k], [x - 1.5 * k, y], [x, y + 0.9 * k], [x + 1.5 * k, y], [x + 3 * k, y + 1.4 * k]], 4.4, LINE); else if (m === 'sabishii') K.ink([[x - 2 * k, y + 1 * k], [x, y], [x + 2 * k, y + 1 * k]], 4, LINE); else K.ink([[x - 2.4 * k, y - 0.4 * k], [x - 0.4 * k, y + 0.7 * k], [x + 2.4 * k, y - 0.7 * k]], 4, LINE);
}
const FACE = mir([[0, -9.4], [7, -8.4], [10.4, -1.4], [9.8, 4.4], [5.4, 9], [0, 10]]), SIDEF = [[-9.6, -4], [-10, 1], [-10.4, 3], [-9.4, 5], [-7, 8.6], [-2, 9.8], [4, 7.6], [6, 0], [4, -8], [-6, -9.4]];
const headBase = (K, side, c, sx = 1, sy = 1) => K.poly((side ? SIDEF : FACE).map(([x, y]) => [x * sx, y * sy]), ram(c), { ol: 'soft', sph: [-2, -1, 14, 13] });
const boot = (K, x, y, c, k = 1, side = 0, high = 0) => { if (high) K.tube([[x, y - 8.4 * k], [x, y - 3 * k]], [2.9 * k, 2.8 * k], ram(c)); cp(K, side ? [[x + 3 * k, y], [x + 3 * k, y - 4 * k], [x - 1 * k, y - 4.8 * k], [x - 5.6 * k, y - 3 * k], [x - 6 * k, y]] : [[x - 4 * k, y], [x - 3.8 * k, y - 3 * k], [x - 1.4 * k, y - 4.8 * k], [x + 1.4 * k, y - 4.8 * k], [x + 3.8 * k, y - 3 * k], [x + 4 * k, y]], ram(c)); if (high) K.tube([[x - 2.9 * k, y - 8.2 * k], [x + 2.9 * k, y - 8.2 * k]], 1.1 * k, ram(TEAM.b), { cast: false }); };
// 足の いち（歩く 2コマ）
const steps = (P, x, side) => P.feet || (side ? [[P.w * -3.4, P.w > 0 ? 0 : -1], [P.w * 3.4, P.w > 0 ? -1 : 0]] : [[-x, P.w > 0 ? 0 : -1.6], [x, P.w > 0 ? -1.6 : 0]]);
const mitt = (K, x, y, r, c, th = 0) => { K.ball(x, y, r, r * 0.95, ram(c)); if (th) K.ball(x + th * r * 0.7, y - r * 0.7, r * 0.42, r * 0.55, ram(c), { ol: 'soft', cast: false }); };

// ───── 丸い 釣り針（手の かわり）。根もと (0, 0) から 上へ。先は コルクの 玉 ─────
export function hook(K, k = 1) {
  const c = L.c15c_captain, Q = K.sub(0, 0, 0, k), P = [[0, 0], [0, -5]]; for (let i = 0; i <= 9; i++) { const a = Math.PI - i / 9 * Math.PI * 1.38; P.push([4.8 + Math.cos(a) * 4.8, -7.4 - Math.sin(a) * 4.8]); }
  Q.tube(P, 1.55, ram(c.hook)); { const e = P[P.length - 1]; Q.ball(e[0] - 0.2, e[1] + 0.6, 2.4, 2.2, ram(c.cork)); } Q.ball(0, 0.8, 3.4, 2.1, ram(c.cork)); Q.tube([[-3, 1.6], [3, 1.6]], 0.7, ram(TEAM.gold), { cast: false });
}
// ひげ: 左右に くるくる。いつも・up（びくっと 立つ）・droop（しょんぼり）
function moustache(K, side, kind, c, x0, wob = 0) {
  const G = { '': [[0.4, 0], [5, 1.8], [11, 2.2], [16.6, -0.4], [18, -5], [14.6, -7.2], [12, -4.6], [14, -2.6]], up: [[0.4, 0], [4, -0.6], [8, 0.6], [12, -1], [16, 0.4], [21.4, -1.4]], droop: [[0.4, 0], [5, 0.8], [9.4, 3.6], [11.4, 8], [10.4, 12], [7.2, 12], [6.8, 9.4], [8.8, 9]] }[kind || ''];
  for (const d of side ? [1] : [1, -1]) { const p = curve(G.map(([x, y], i) => side ? [x0 - 1.4 + x * 0.62, 3.4 + y * 0.96 + (i > 3 ? wob : 0)] : [x0 + d * x, 3.6 + y + (i > 3 ? wob * d : 0)]), 6), n = p.length - 1; K.tube(p, p.map((_, i) => 2.5 * (1 - i / n) ** 0.8 + 0.75), ram(c), { cast: true }); if (kind === 'up') for (const [x, y, X, Y] of [[8, 2.6, 13, -3], [9, 4, 14.4, 7]]) { const q = side ? 0.62 : 1; K.lock([x0 + (side ? 1 : d) * x * q, 3.6 + y - 1.6], [x0 + (side ? 1 : d) * (x + X) / 2 * q, 3.6 + (y + Y) / 2], [x0 + (side ? 1 : d) * X * q, 3.6 + Y], 1, ram(c)); } }
}

// ═════ ツリバリ船長 ═════
function capHat(K, v, P) {
  const c = L.c15c_captain, side = v === 'side', back = v === 'back', w = (P.w || 0) * 0.5 + (P.sway || 0), H = P.hat ? K.sub(P.hat[0], P.hat[1], P.hat[2] || 0) : K, fx = side ? 7 : back ? -10 : 10, d = back ? -1 : 1;
  // 羽根
  { const p = curve([[fx, -13], [fx + d * 2.6, -23], [fx + d * 9 + w, -30], [fx + d * 18 + w * 1.6, -29], [fx + d * 23 + w * 2, -23.6]], 5), n = p.length - 1, up = [], lo = []; p.forEach(([x, y], i) => { const [q, r] = p[Math.min(n, i + 1)], [e, g] = p[Math.max(0, i - 1)], l = Math.hypot(q - e, r - g) || 1, nx = -(r - g) / l, ny = (q - e) / l, u = i / n, k = 0.7 + 4.4 * Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.94)) ** 0.8, z = i % 4 === 2 ? 0.62 : 1; up.push([x + nx * k * z, y + ny * k * z, i % 4 === 2 ? 1 : 0]); lo.push([x - nx * k * z * 0.9, y - ny * k * z * 0.9, i % 4 === 2 ? 1 : 0]); }); up[n][2] = 1;
    const id = cp(H, [...up, ...lo.reverse().slice(1)], ram(c.feather), {}, 2); on(H, id, p.slice(Math.round(n * 0.74)), 5, c.tip); H.tube(p.slice(0, -2), 0.55, ram('#d8a06c'), { ol: 'none', cast: false }); }
  H.poly(side ? [[-9.4, -5], [-9, -14], [-2, -18.4], [6, -17], [11, -12], [11.6, -4], [0, -5]] : mir([[0, -18.6], [7, -17], [11, -11], [11.4, -4.4], [0, -5]]), ram(c.hatIn));
  // 船の ように そった つば
  const br = side ? [[-19, -8.6, 1], [-12, -13], [-3, -17], [6, -17.6], [14, -14.6], [19, -11, 1], [15, -4.6], [6, -3.4], [-4, -5], [-12, -5.6]] : mir([[0, -20.4], [7, -19], [14, -14.6], [21.4, -10, 1], [17, -4.6], [9, -4.4], [0, -6.4]]);
  const id = cp(H, br, ram(c.hat), { sph: [-4, -15, 22, 13] }); H.tube(side ? [[-18.6, -8.9], [-12, -13.2], [-3, -17.2], [6, -17.8], [14, -14.8], [18.8, -11.2]] : [[-21, -10.2], [-14, -14.8], [-7, -19.2], [0, -20.6], [7, -19.2], [14, -14.8], [21, -10.2]], 1.05, ram(TEAM.gold), { cast: false });
  if (!back) { const x = side ? -5 : (P.tu || 0) * -2.4, Q = H.sub(x, -12); Q.poly([[-5.6, 0], [-2.6, -3], [1.4, -2.7], [3.6, -0.6], [6.4, -3.2], [6, 0], [6.6, 3], [3.6, 0.8], [1, 2.8], [-3, 2.6]], ram(TEAM.gold)); Q.dot(-3.4, -0.6, 0.75, 0.85, LINE); Q.ink([[-5, 1.1], [-3.6, 1.7], [-2.4, 1]], 2.6, LINE); } else on(H, id, [[-16, -9], [0, -12], [16, -9]], 0.8, TEAM.b);
  // つばの 先に さげた ルアーと ウキ
  const lure = (x, y, a, kind) => { const T = H.sub(x, y, a); T.ink([[0, 0], [0, 4.6]], 2.4, '#f4f0ff', 0); if (kind) float(T, 0, 7.4, 2.5, 0); else { T.poly([[0, 4], [2, 6.6], [1.6, 9.4], [0.6, 11], [2.4, 13.6], [0, 12.8], [-2.4, 13.6], [-0.6, 11], [-1.6, 9.4], [-2, 6.6]], ram(c.lure)); T.dot(-0.2, 6.6, 0.8, 0.8, '#ffffff'); T.dot(-0.3, 6.7, 0.42, 0.42, LINE); on(T, T.cv.cur, [[-2.4, 9], [2.4, 9]], 0.5, TEAM.b); } };
  if (side) lure(17.6, -10, -w * 0.3 - 0.06, 0); else lure(back ? 20.4 : -20.4, -9.6, w * 0.24, 0);
}
function capHead(K, v, P) {
  const c = L.c15c_captain, side = v === 'side', back = v === 'back', hair = ram(c.hair), m = P.hurt ? 'hurt' : P.mood || '', tu = side ? -8.6 : (P.tu || 0) * -2.6;
  for (const [x, y, r] of side ? [[8.6, 0, 4], [8.6, 5.4, 4], [6, 9.6, 3.2]] : [[-9.8, 2, 3.4], [9.8, 2, 3.4], [-9.4, 7, 3], [9.4, 7, 3]]) K.ball(x, y, r, r, hair);
  if (back) { for (const [x, y, r] of [[-6, 0, 5.6], [6, 0, 5.6], [0, 1, 6], [-6.6, 6.6, 4.6], [6.6, 6.6, 4.6], [0, 8, 5]]) K.ball(x, y, r, r, hair, { ol: 'soft' }); K.tube([[0, 11], [1 + (P.w || 0) * 0.6, 17], [-1 + (P.w || 0), 21]], [3, 2.6, 0.9], hair); K.ball(0, 11.6, 3, 1.8, ram(c.scarf)); capHat(K, v, P); return; }
  headBase(K, side, c.skin);
  look(K, side, P, { ex: 4.8, sx: 4, ey: -0.4, ew: 5.6, eh: 6.8, iris: c.iris, lid: 0.3, tilt: 0.05, brow: c.hair, br: 1.15, by: -5.2, bt: -0.2, smug: 1 });
  const my = m === 'odoroku' ? 7 : 7; mouth(K, side ? -6.4 : tu * 0.7, my, m, side ? 0.8 : 1.06, P.talk);
  { const x = side ? -3.4 : tu * 0.5; K.lock([x, 10], [x + 0.6, 13.4], [x + 2.8, 13.8], 1.8, ram(c.beard), { tip: 0.4 }); } // あごの ちょびひげ
  moustache(K, side, P.mus ?? (m === 'odoroku' ? 'up' : m === 'gaman' || m === 'sabishii' || m === 'hurt' ? 'droop' : ''), c.beard, side ? -6 : tu * 0.8, (P.w || 0) * 0.3 + (P.sway || 0) * 0.5);
  K.ball(side ? -10.2 : tu, 2, side ? 2.9 : 3.3, side ? 2.7 : 3, ram(c.nose)); K.dot((side ? -11 : tu) - 0.9, 0.9, 0.9, 0.7, '#ffe4d8');
  capHat(K, v, P);
}
export function captain(K, P) {
  const c = L.c15c_captain, v = P.v || 'front', side = v === 'side', back = v === 'back', b = P.b || 0, w = P.w || 0, sw = w * 0.6 + (P.sway || 0) * 0.6, F = steps(P, 5, side), red = ram(TEAM.a), wht = ram(TEAM.b);
  const B = P.body ? K.sub(P.body[0], P.body[1], P.body[2] || 0) : K.sub(0, b, 0), top = (x, y) => { const p = B.F([x, y]), o = K.F([0, 0]), q = [(p[0] - o[0]) / K.s, (p[1] - o[1]) / K.s], a = -K.F.rot; return [q[0] * Math.cos(a) - q[1] * Math.sin(a), q[0] * Math.sin(a) + q[1] * Math.cos(a)]; };
  // 足: ふくらんだ ズボンと 黄色い 長ぐつ
  const legs = () => F.forEach(([x, y], i) => { const h = top(side ? 0 : (i ? 4.4 : -4.4), -13), kn = P.knee ? P.knee[i] : [(h[0] + x) / 2 + (side ? -1 : i ? 1 : -1), (h[1] + y) / 2 - 2]; K.tube([h, kn, [x, y - 6]], [5, 4.6, 3.2], ram(c.pants)); if (P.toe) { const T = K.sub(x, y, P.toe[i]); boot(T, 0, 0, c.boot, 1.12, side || P.sideToe, 1); } else boot(K, x, y, c.boot, 1.12, side, 1); }); if (!P.sit) legs();
  const arm = (d, h, o = {}) => { const s = [side ? 1.6 : d * 10.6, -27.4], e = o.e || [(s[0] + h[0]) / 2 + (side ? 2.4 : d * 3), (s[1] + h[1]) / 2 + (h[1] < -30 ? -0.4 : 2)], id = B.tube([s, e, h], [3.9, 3.6, 3.3], red, { root: true }); void id; const a = Math.atan2(h[1] - e[1], h[0] - e[0]) + Math.PI / 2, C = B.sub(h[0], h[1], a); C.poly([[-4, 0.6], [-4.4, -3], [4.4, -3], [4, 0.6], [0, 1.4]], wht, {}, 2); return [C, a, h]; };
  const hookArm = (h, a, e) => { const [C, r] = arm(side ? 1 : back ? -1 : 1, h, { e }); hook(C.sub(0, -4, (a ?? 0) - r + 0, 1.12), 1); };
  const handArm = (h, e) => { const [C] = arm(side ? -1 : back ? 1 : -1, h, { e }); mitt(C, 0, -4.6, 2.9, c.skin, side ? 0 : 1); };
  const hr = P.hr || (side ? [-9.6 - w * 1.6, -14.5] : back ? [13.4, -15.4] : [-14.6, -15.6]), hl = P.hl || (side ? [8 + w, -18] : back ? [-16.4, -23 + w * 0.6] : [16.4, -23 - w * 0.6]), ha = P.ha ?? (side ? 0.7 : back ? -0.5 : 0.34);
  if (side) hookArm(hl, ha, P.el); if (back) { handArm(hr, P.er); hookArm(hl, ha, P.el); }
  // コート（赤と 白の しま。すそが ひろがる）
  { const id = B.poly(side ? [[-5, -31], [-10, -26], [-13, -18], [-12.4, -12], [-6, -9.4], [5, -8], [14 + sw, -7], [13, -14], [10, -24], [6, -31]] : mir([[0, -31.6], [6.4, -31], [11.4, -26], [14.4, -17], [16.8, -7.6], [9, -6.6], [0, -8]]).map(([x, y]) => [x + (y > -10 ? sw : 0), y]), wht, { sph: [-4, -22, 19, 17] }); stripes(B, id, side ? [[-3, -12], [1, -4], [4, 4], [8, 12.4]] : [[-1, -1.2 + sw], [-4.4, -8.6 + sw], [3.4, 6.8 + sw], [-8.6, -15 + sw], [8, 14 + sw]], -33, -5, side ? 1.7 : 1.75); on(B, id, side ? [[-6, -9.8], [5, -8.4], [14, -7.6]] : [[-17 + sw, -8], [0, -8.6], [17 + sw, -8]], 0.9, TEAM.gold);
    if (back) B.tube([[-6, -15], [0, -14], [6, -15]], 1.5, ram(TEAM.gold)); }
  if (!back) { // まるい おなか・ボタン・さかなの 金具
    const x = side ? -7.4 : (P.tu || 0) * -1.4, id = B.poly(side ? [[-4, -30], [-9.6, -26], [-13.6, -19], [-13, -12.4], [-8, -10.4], [-4.4, -13], [-5, -22]] : [[x - 4.6, -30.6], [x - 7.4, -23], [x - 8.2, -15], [x - 5, -10.4], [x + 5, -10.4], [x + 8.2, -15], [x + 7.4, -23], [x + 4.6, -30.6]], ram(c.shirt), { sph: [x - 2, -20, 11, 12] }); void id;
    for (const y of [-24.6, -20.4]) B.ball(side ? (y < -22 ? -9.4 : -11.8) : x, y, 1.2, 1.2, ram(TEAM.gold), { cast: false });
    B.tube(side ? [[-13.4, -15], [-6, -13.4], [2, -13.8], [10.6, -15]] : [[-13.6, -15.4], [x, -13.4], [13.6, -15.4]], 1.9, ram('#7a4c34')); { const q = side ? -10.8 : x; B.poly([[q - 3.6, -16.6], [q + 3.6, -16.6], [q + 3.6, -11.2], [q - 3.6, -11.2]], ram(TEAM.gold), {}, 2); B.ball(q, -13.9, 1.7, 1.4, ram('#7a4c34'), { ol: 'soft', cast: false }); }
    // えりの 折りかえし
    for (const d of side ? [1] : [-1, 1]) cp(B, side ? [[-4, -31], [-1, -30], [0.6, -23], [-3.4, -18, 1], [-5, -24]] : [[x * 0.4 + d * 3.6, -31.4], [d * 8.4 + x * 0.4, -30], [d * 10.4 + x * 0.4, -23, 1], [d * 6.8 + x * 0.6, -19, 1], [d * 6.6 + x * 0.6, -25]], ram(c.hat));
    B.ball(side ? -6 : x, -30.4, 3.4, 2.6, ram(c.scarf)); for (const d of side ? [1] : [-1, 1]) cp(B, side ? [[-6.4, -30], [-10.4, -27], [-8.6, -24, 1], [-5, -27]] : [[x, -30], [x + d * 5.4, -31.6], [x + d * 5, -26.6, 1]], ram(c.scarf)); }
  if (P.sit) legs();
  // 頭
  if (back) B.ball(0, -31, 6, 3, ram(c.scarf)); const Hd = B.sub((side ? -2 : (P.tu || 0) * -1.4) + (P.hx || 0), -41.6 + (P.hy || 0), P.ha2 ?? (P.lean || 0), 1.16); capHead(Hd, v, P);
  // うで・肩の ウキ
  if (!back) { if (!side) hookArm(hl, ha, P.el); handArm(hr, P.er); }
  for (const d of side ? [0] : [-1, 1]) float(B, side ? 1.6 : d * 11.6, -29.6, 3.5, side ? 0 : d * 0.4);
}

// ═════ ウキ（丸くて 軽い。体が ウキの 形）═════
export function ukio(K, P) {
  const c = L.c15c_ukio, v = P.v || 'front', side = v === 'side', back = v === 'back', w = P.w || 0, up = -1.6 - (w > 0 ? 1.8 : 0) + (P.b || 0), B = K.sub(P.bx || 0, up, (P.tilt || 0) + w * 0.03), F = steps(P, 3.6, side), sk = ram(c.skin);
  for (const [i, [x, y]] of F.entries()) { K.tube([[side ? x * 0.4 : x * 0.9, -9 + up], [x, y - 2.6]], 1.7, ram(c.pants)); boot(K, x, y, c.boot, 0.72, side); void i; }
  const arm = (d, h) => { const s = [side ? 0 : d * 8, -19]; B.tube([s, [(s[0] + h[0]) / 2 + (side ? 1 : d * 1.4), (s[1] + h[1]) / 2 + 1], h], [2.3, 2.1, 1.9], ram(c.top)); mitt(B, h[0], h[1], 2.1, c.skin); };
  const h = P.hands || (side ? [[-9, -20 - w], [6, -20 + w]] : [[-13.4, -21 - w * 1.4], [13.4, -21 + w * 1.4]]); if (side) arm(1, h[1]); if (back) h.forEach((q, i) => arm(i ? 1 : -1, q));
  const id = B.ball(0, -14.4, 10.6, 10, ram(c.top)); B.poly([[-13, -13.4], [0, -11.6], [13, -13.4], [13, -2], [-13, -2]], ram(c.low), { ol: 'none', clip: id, cast: false }, 0); on(B, id, [[-12, -13.6], [0, -11.8], [12, -13.6]], 0.9, TEAM.gold); if (!back) for (const y of [-18.6]) B.ball(side ? -8.6 : (P.tu || 0) * -2, y, 1.1, 1.1, ram(TEAM.gold), { cast: false }); B.glow(-4, -19, 3, 2, '#ffffff', 0.5);
  if (!back) scarf(B, side ? -2.6 : (P.tu || 0) * -1.2, -24, side ? 4.6 : 5.6, w); else B.tube([[-5.6, -24], [0, -23], [5.6, -24]], 2, ram(TEAM.a));
  // 頭
  const H = B.sub(side ? -1.4 : (P.tu || 0) * -1, -34.4 + (P.hy || 0), P.lean || 0, 1.12), hr = ram(c.hair), m = P.hurt ? 'hurt' : P.mood || '';
  if (back) { H.ball(0, 0, 11, 10, hr); for (const x of [-6, 0, 6]) H.lock([x, 5], [x * 1.1, 9], [x * 1.3 + 1, 12], 3, hr); } else {
    if (side) H.ball(3, -1, 9.6, 9.4, hr); else H.ball(0, -2, 11.4, 9.6, hr); headBase(H, side, c.skin); for (const d of side ? [] : [-1, 1]) H.lock([d * 9.4, -3], [d * 12.4, 1], [d * 13.6, 6 + w * 0.6], 2.6, hr);
    look(H, side, P, { ex: 4.9, sx: 4.6, ey: 0.6, ew: 5.4, eh: 7, iris: c.iris, lid: 0.12, tilt: -0.08, brow: '#5a9cc4', br: 0.6, by: -4.6, bt: 0.5 }); mouth(H, side ? -6.6 : (P.tu || 0) * -2, 5.8, m, side ? 0.7 : 0.86); H.dot(side ? -9.6 : (P.tu || 0) * -2.4, 3, 0.7, 0.5, '#e89a80');
    H.poly(side ? [[-10, -4], [-8, -9], [0, -11], [6, -8], [3, -3.6], [-3, -5.6], [-7, -3.4]] : mir([[0, -10.6], [7, -9.6], [11, -3.4], [8.6, -1.4], [6, -5], [2.6, -2.8], [0, -5.4]]), hr); }
  // 細長い 先の ぼうし（ウキの あたま）
  H.tube([[0, -14], [0.6 + w * 0.4, -21], [1.4 + w * 1.1, -26.4]], [1.5, 1.2, 0.9], ram(TEAM.a)); H.ball(1.4 + w * 1.1, -27, 1.9, 1.9, ram(TEAM.b)); H.tube([[-0.8, -18.4], [1.4, -18.4]], 1, ram(TEAM.b), { ol: 'soft', cast: false });
  { const q = H.poly(side ? [[-10.4, -6.6], [-8, -13], [0, -16.6], [8, -13.4], [11.4, -5.4], [0, -7.4]] : mir([[0, -16.8], [7, -14.4], [11.8, -6], [6, -7.6], [0, -8.4]]), ram(c.cap)); H.tube(side ? [[-10.6, -6.4], [0, -8], [11.6, -5.4]] : [[-12, -6], [0, -8.6], [12, -6]], 1.5, ram(TEAM.b)); void q; }
  if (!back) { arm(side ? -1 : -1, h[0]); if (!side) arm(1, h[1]); }
}

// ═════ オモリ（大きくて 重い。体が おもりの 形）═════
export function omori(K, P) {
  const c = L.c15c_omori, v = P.v || 'front', side = v === 'side', back = v === 'back', w = P.w || 0, B = K.sub(P.bx || 0, (P.b || 0) + (w > 0 ? 0.6 : 0), P.tilt || 0), F = P.feet || (side ? [[-w * 2.6, 0], [w * 2.6, 0]] : [[-7, w > 0 ? 0 : -0.8], [7, w > 0 ? -0.8 : 0]]);
  for (const [x, y] of F) { K.tube([[x * 0.9, -10], [x, y - 4]], 4.6, ram(c.pants)); boot(K, x, y, c.boot, 1.24, side); }
  const arm = (d, h) => { const s = [side ? 1 : d * 11.4, -29]; B.tube([s, [(s[0] + h[0]) / 2 + (side ? 2 : d * 3.4), (s[1] + h[1]) / 2 + 0.6], h], [4.9, 4.7, 4.3], ram(TEAM.b)); const id = B.cv.cur; for (const k of [0.3, 0.62]) on(B, id, [[s[0] + (h[0] - s[0]) * k - 6, s[1] + (h[1] - s[1]) * k + 1], [s[0] + (h[0] - s[0]) * k + 8, s[1] + (h[1] - s[1]) * k - 0.6]], 1.2, TEAM.s); mitt(B, h[0], h[1] + 1, 4.2, c.skin, side ? 0 : -d); };
  const h = P.hands || (side ? [[-7 - w * 1.4, -12], [7 + w * 1.4, -12]] : [[-19, -12], [19, -12]]); if (side) arm(1, h[1]); if (back) h.forEach((q, i) => arm(i ? 1 : -1, q));
  const id = B.poly(side ? [[-3, -36], [-10, -29], [-15, -17], [-14.6, -8], [-8, -5], [7, -5], [14, -8], [14, -18], [9, -30], [4, -36]] : mir([[0, -36.6], [5.6, -35.4], [11.4, -28], [16.6, -16], [16.8, -8.4], [11, -4.8], [0, -4.4]]), ram(c.top), { sph: [-5, -21, 19, 18] });
  B.glow(side ? -8 : -8.6, -24, 2.4, 6.4, '#ffffff', 0.4, 0.3); on(B, id, [[-18, -10.6], [0, -7.4], [18, -10.6]], 1.5, '#5e6888'); if (!back) { const x = side ? -9 : (P.tu || 0) * -1.6; const q = B.poly([[x - 4.6, -21.6], [x + 4.6, -21.6], [x + 4, -14.4], [x, -12.6], [x - 4, -14.4]], ram(c.low), { ol: 'soft' }, 3); void q; for (const d of side ? [1] : [-1, 1]) B.ball(side ? -4 : x + d * 7.6, -26.4, 1.4, 1.4, ram(TEAM.gold), { cast: false }); }
  if (!back) scarf(B, side ? -3 : (P.tu || 0) * -1.2, -34, side ? 6 : 7.6, w * 0.4); else B.tube([[-7, -34], [0, -33], [7, -34]], 2.2, ram(TEAM.a));
  const H = B.sub(side ? -2 : (P.tu || 0) * -1.2, -44 + (P.hy || 0), P.lean || 0, 1.2), hr = ram(c.hair), m = P.hurt ? 'hurt' : P.mood || '';
  if (back) { H.ball(0, 0, 11.4, 10, ram(c.skin)); H.poly(mir([[0, 5.4], [6, 5], [11, 1], [11.6, -6], [0, -10]]), hr); } else {
    if (side) H.ball(3, -1, 9, 9, hr); else for (const d of [-1, 1]) H.ball(d * 10.8, 1.4, 2.2, 2.8, ram(c.skin)); headBase(H, side, c.skin, 1.04, 0.98); if (side) H.ball(3.4, 1.4, 2, 2.6, ram(c.skin));
    look(H, side, P, { ex: 4.8, sx: 4.4, ey: 0.4, ew: 5, eh: 5.6, iris: c.iris, lid: 0.42, tilt: -0.06, brow: c.hair, br: 1.35, by: -3.8, bt: 0.2 }); H.ball(side ? -10 : (P.tu || 0) * -2.4, 3.2, 2.1, 1.7, ram('#e49a78'), { ol: 'soft', cast: false }); mouth(H, side ? -6.4 : (P.tu || 0) * -1.8, 6.6, m, side ? 0.66 : 0.8); }
  // おもりの ぼうし（上に 金具の わ）
  { const T = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU; T.push([Math.cos(a) * 3, -18.4 + Math.sin(a) * 3]); } H.tube(T, 1.05, ram('#c8d0e0')); H.poly(side ? [[-11.4, -4.6], [-9, -11], [-2, -15.4], [6, -14.4], [11.6, -8], [12.2, -2.6], [0, -5]] : mir([[0, -15.8], [6.4, -14.2], [11.6, -7.4], [12.6, -3], [6, -5.6], [0, -6.4]]), ram(c.cap)); H.glow(-4, -11.6, 3, 1.4, '#ffffff', 0.5); H.tube(side ? [[-11.6, -4.4], [0, -6], [12.4, -2.6]] : [[-12.8, -3.2], [0, -6.6], [12.8, -3.2]], 1.6, ram(c.low)); }
  if (!back) { arm(-1, h[0]); if (!side) arm(1, h[1]); }
}

// ═════ リール（ひょろ長い。胴が 糸を まいた リール。ぐるぐる めがね）═════
export function reel(K, P) {
  const c = L.c15c_reel, v = P.v || 'front', side = v === 'side', back = v === 'back', w = P.w || 0, B = K.sub(P.bx || 0, P.b || 0, P.tilt || 0), F = steps(P, 3.4, side), gold = ram(TEAM.gold);
  for (const [x, y] of F) { K.tube([[x * 0.6, -15], [x + (side ? 0.6 : 0), y - 3]], 2, ram(c.pants)); boot(K, x, y, c.boot, 0.86, side); }
  const arm = (d, h, pt) => { const s = [side ? 0.6 : d * 6, -30], e = [(s[0] + h[0]) / 2 + (side ? 2 : d * 2), (s[1] + h[1]) / 2 + (h[1] < -30 ? 1 : 2.4)]; B.tube([s, e, h], [2.4, 2.1, 1.9], ram(TEAM.b)); const id = B.cv.cur; for (const k of [0.34, 0.7]) on(B, id, [[s[0] + (h[0] - s[0]) * k - 4, s[1] + (h[1] - s[1]) * k + 2], [s[0] + (h[0] - s[0]) * k + 5, s[1] + (h[1] - s[1]) * k + 1]], 0.7, TEAM.s); if (pt) B.tube([[h[0], h[1]], [h[0] + pt[0], h[1] + pt[1]]], [1.1, 0.9], ram(c.skin)); mitt(B, h[0], h[1], 2.1, c.skin); };
  const h = P.hands || (side ? [[-9.4, -33 - w], [5, -19]] : [[-10.6, -18], [11.6, -36 - w]]); if (side) arm(1, h[1]); if (back) { arm(1, [-h[0][0], h[0][1]]); arm(-1, [-h[1][0], h[1][1]], [-0.6, -4.4]); }
  // 取っ手（クランク）
  if (!side) { const d = back ? -1 : 1, a = (P.spin || 0) * TAU + (w > 0 ? 0.9 : 0), q = [d * 11.6, -22]; if (P.hands || !back) { B.tube([[d * 6, -22], q], 1.1, gold); B.tube([q, [q[0] + d * 0.8, q[1] + Math.cos(a) * 4.8]], 1.1, gold); B.ball(q[0] + d * 1.2, q[1] + Math.cos(a) * 5.4, 1.9, 1.7, ram(c.cap)); } }
  const k = side ? 0.8 : 1; B.poly([[-6.6 * k, -31], [6.6 * k, -31], [5.6 * k, -24], [5.4 * k, -19], [6.6 * k, -13], [-6.6 * k, -13], [-5.4 * k, -19], [-5.6 * k, -24]], ram(c.top), {}, 3); const id = B.cv.cur; for (let i = 0; i < 6; i++) B.crease([[-7 * k, -28.6 + i * 2.5], [0, -27.6 + i * 2.5], [7 * k, -29 + i * 2.5]], 0.5, i % 2 ? -0.26 : 0.3, [id]); on(B, id, [[-6 * k, -25], [6 * k, -20.6]], 0.36, '#e8ffe8');
  for (const y of [-31, -13.6]) { B.ball(0, y, 8.4 * k, 2.4, gold); B.ball(0, y - 0.7, 6 * k, 1.2, ram('#d89a2c'), { ol: 'none', cast: false }); } if (!back) scarf(B, side ? -2 : (P.tu || 0) * -1, -34, side ? 4 : 4.8, w * 0.6); else B.tube([[-4.6, -34], [0, -33.2], [4.6, -34]], 1.9, ram(TEAM.a));
  const H = B.sub(side ? -1.4 : (P.tu || 0) * -1, -43.6 + (P.hy || 0), P.lean || 0, 1.06), hr = ram(c.hair), m = P.hurt ? 'hurt' : P.mood || '';
  // うずまきの 高い かみ
  if (back) H.poly(mir([[0, 7], [6, 5], [10, -1], [10, -8], [0, -12]]), hr); else { if (side) H.ball(3, -1.6, 9, 9, hr); else for (const d of [-1, 1]) { H.ball(d * 9.4, 1.6, 1.8, 2.4, ram(c.skin)); H.ball(d * 9.4, -4, 3, 3.4, hr); } headBase(H, side, c.skin, 0.92, 1.06); }
  for (const [x, y, a, r] of [[0, -9.6, 11, 4.4], [0.8, -14.6, 9, 4], [1.8, -19, 6.6, 3.4], [3 + w * 0.3, -22.8, 4, 2.6]]) { H.ball(x, y, a, r, hr); H.ink([[x - a * 0.8, y + r * 0.1], [x, y + r * 0.66], [x + a * 0.8, y - r * 0.1]], 2.6, '#7a4aa4'); } H.lock([3.4, -24.4], [6 + w * 0.4, -28], [9 + w * 0.6, -26], 1.5, hr);
  if (!back) {
    for (const d of side ? [-1] : [-1, 1]) { const x = side ? -4.4 : d * 4.7 + (P.tu || 0) * -1.6, y = 0, gx = side ? 3.7 : 4.5; H.ball(x, y, gx, 4.5, ram('#fff0b8')); H.ball(x, y, gx - 1, 3.5, ram('#f4fbff'), { ol: 'none', cast: false }); if (m === 'warau') H.ink([[x - 2.2, y + 0.8], [x, y - 1.4], [x + 2.2, y + 0.8]], 4, LINE); else if (P.shut) H.ink([[x - 2.2, y], [x, y + 1], [x + 2.2, y]], 4, LINE); else { const n = 22, sp = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU * 1.9 * d + (P.spin || 0) * TAU * d + (w > 0 ? 1 : 0), r = 0.3 + i / n * (m === 'odoroku' ? 1.7 : 2.7); sp.push([x + Math.cos(a) * r * (gx - 1) / 3.4, y + Math.sin(a) * r]); } H.ink(sp, 3, '#5a3a7a', 2); } if (m === 'gaman' || m === 'sabishii') { H.dot(x + d * 2, y + 5.4, 1.2, 1.7, '#8ad4ff'); H.dot(x + d * 1.7, y + 4.8, 0.4, 0.5, '#ffffff'); }
      const cr = m === 'gaman' || m === 'sabishii' ? 1.4 : m === 'hurt' ? -1.2 : -0.1, by = -6 - (m === 'odoroku' ? 1.4 : 0); H.ink([[x - d * 2.4, by - cr], [x, by - 0.8], [x + d * 2.6, by + cr]], 4.4, '#6a3a94'); H.glow(x + d * 1.8, 5.6, 2.2, 1.4, '#ff7f86', 0.45); } if (!side) H.ink([[(P.tu || 0) * -1.6 - 0.8, -0.4], [(P.tu || 0) * -1.6 + 0.8, -0.4]], 4, '#e0b040', 0);
    H.lock([side ? -8.4 : (P.tu || 0) * -2, 2], [side ? -11 : (P.tu || 0) * -2 - 1.4, 3.6], [side ? -11.8 : (P.tu || 0) * -2 - 2, 4.4], 1.3, ram(c.skin), { tip: 0.9, ol: 'soft' }); mouth(H, side ? -5.8 : (P.tu || 0) * -1.8, 6.6, m, side ? 0.66 : 0.8, !m && w > 0);
    arm(-1, h[0], side ? [-0.6, -4.4] : 0); if (!side) arm(1, h[1], [0.8, -4.6]); }
}

// ═════ チクタク（目ざまし時計を のみこんだ、大きな ワニ竜。船長が 大すき）═════
//   P … { v, w, mood, sway（しっぽ −1〜1）, t（時計の はり 0〜1）, glow（0〜1）, open（口）, shut, hug（うでを 前へ）, noBody（頭と くびだけ）}
function bellyClock(K, x, y, r, kx, P) {
  const c = L.c15c_tick, g = P.glow ?? 0.6, Q = K.sub(x + (g > 0.7 ? 0.3 : -0.3), y, g > 0.7 ? 0.06 : -0.05), X = (l) => l.map(([a, b, q]) => [a * kx, b, q]);
  K.glow(x, y, r * 2.2 * kx, r * 2.1, c.glow, 0.3 + g * 0.5); K.ball(x, y, r * 1.44 * kx, r * 1.44, ram(g > 0.7 ? '#fff27c' : '#ffeeb0'), { ol: 'none', cast: false, bulge: 0.2 }); if (g > 0.7) for (const d of kx < 1 ? [1] : [-1, 1]) for (const q of [1.5, 1.78]) K.ink([[x + d * r * q * kx, y - r * (q - 0.9)], [x + d * r * (q + 0.13) * kx, y - r * 0.1], [x + d * r * q * kx, y + r * (q - 1)]], 3.4, '#f0a030');
  for (const d of [-1, 1]) { Q.ball(d * r * 0.62 * kx, -r * 0.92, r * 0.4 * kx, r * 0.34, ram(TEAM.gold), { ol: 'soft', rot: d * 0.6 }); Q.tube(X([[d * r * 0.5, r * 0.8], [d * r * 0.78, r * 1.12]]), r * 0.11, ram('#c84a40'), { ol: 'soft', cast: false }); }
  Q.ball(0, 0, r * kx, r, ram(c.clock)); Q.ball(0, 0, r * 0.78 * kx, r * 0.78, ram('#fffbe8'), { ol: 'soft', cast: false });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; Q.dot(Math.cos(a) * r * 0.6 * kx, Math.sin(a) * r * 0.6, r * 0.07, r * 0.07, '#c84a40'); } const a = (P.t || 0) * TAU - 1.57; Q.ink(X([[0, 0], [Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52]]), 5, LINE, 0); Q.ink(X([[0, 0], [Math.cos(a * 0.3 - 2.4) * r * 0.36, Math.sin(a * 0.3 - 2.4) * r * 0.36]]), 5, LINE, 0); Q.ball(0, 0, r * 0.12, r * 0.12, ram('#c84a40'), { ol: 'none', cast: false });
  K.glow(x - r * 0.4 * kx, y - r * 0.5, r * 0.5, r * 0.3, '#ffffff', 0.7);
}
const heart = (K, x, y, r, c) => { cp(K, [[x, y + r, 1], [x - r * 1.05, y - r * 0.1], [x - r * 0.6, y - r * 0.9], [x, y - r * 0.42, 1], [x + r * 0.6, y - r * 0.9], [x + r * 1.05, y - r * 0.1]], ram(c), { ol: 'soft', cast: false }); };
export { heart };
function tickEye(K, x, y, r, d, P) {
  const m = P.mood || '', c = L.c15c_tick; if (P.hurt) { K.cv.part({ ol: 'none', cast: false }); ouch(K.cv, ...K.F([x, y]), r * 0.8 * K.s, d, LINE, 5); return; } if (m === 'warau') { K.ink([[x - r, y + r * 0.34], [x, y - r * 0.6], [x + r, y + r * 0.34]], 5, LINE); return; } if (P.shut) { K.ink([[x - r, y], [x, y + r * 0.44], [x + r, y]], 5, LINE); return; }
  K.eye(x, y, r * 2, r * 2.2, { side: d, iris: c.iris, lid: m === 'sabishii' || m === 'gaman' ? 0.18 : 0.04, tilt: m === 'sabishii' || m === 'gaman' ? -0.24 : -0.06, pr: m === 'odoroku' ? 0.4 : 0.64, ir: m === 'odoroku' ? 0.62 : 0.94, look: P.look || [P.v === 'side' ? -0.2 : 0, 0.06], bold: true, rim: LINE }); K.cv.part({ ol: 'none', cast: false }); K.dot(x + r * 0.34, y + r * 0.46, r * 0.22, r * 0.2, '#ffffff'); if (m === 'gaman' || m === 'sabishii') K.dot(x + d * r * 0.8, y + r * 1.3, r * 0.28, r * 0.36, '#8ad4ff');
}
const spikes = (K, l, r, c = L.c15c_tick.spike) => { for (const [x, y, a, k = 1] of l) { const T = K.sub(x, y, a, r * k); T.poly([[-3, 1.6], [-2.4, -2.4], [0, -5.4], [2.4, -2.4], [3, 1.6]], ram(c), {}, 4); } };
export function tick(K, P) {
  const c = L.c15c_tick, v = P.v || 'front', side = v === 'side', back = v === 'back', w = P.w || 0, s = P.sway ?? w, b = P.b ?? (w > 0 ? 1 : 0), body = ram(c.body), dark = ram(c.back), cream = ram(c.belly), B = K.sub(0, b, P.lean || 0), m = P.mood || '', op = P.open ?? (m === 'warau' ? 0.7 : m === 'odoroku' ? 0.9 : 0);
  const foot = (x, y, r = 7.4) => { K.poly(side ? [[x - r * 1.4, y], [x - r * 1.3, y - r * 0.6], [x - r * 0.2, y - r * 0.9], [x + r * 0.8, y - r * 0.6], [x + r * 0.8, y]] : [[x - r, y], [x - r * 0.9, y - r * 0.66], [x, y - r * 0.92], [x + r * 0.9, y - r * 0.66], [x + r, y]], body); for (const q of side ? [-1.1, -0.6, -0.1] : [-0.6, 0, 0.6]) K.ball(x + q * r, y - r * 0.16, r * 0.22, r * 0.24, cream, { cast: false }); };
  const spot = (id, l) => { for (const [x, y, r] of l) B.ball(x, y, r, r * 0.8, dark, { ol: 'none', clip: id, cast: false, bulge: 0.35 }); };
  if (side) {
    // しっぽ → うしろの 足 → 体 → おなかの 時計 → 前の 足 → 頭
    { const T = curve([[10, -15], [22, -11], [34, -9 - s * 2], [44, -13 - s * 6], [50, -21 - s * 8]], 6), n = T.length - 1; spikes(B, [0.3, 0.46, 0.62, 0.78].map((u) => { const i = Math.round(u * n), [x, y] = T[i], [q, r] = T[i - 1], a = Math.atan2(y - r, x - q); return [x + Math.sin(a) * (10.4 - u * 9), y - Math.cos(a) * (10.4 - u * 9), a, 1.1 - u * 0.5]; }), 1.1); B.tube(T, T.map((_, i) => 11.6 - i / n * 9.6), body, { root: true }); }
    foot(7 + w * 4, w > 0 ? -1.4 : 0, 7); K.tube([[7, -14], [7 + w * 4, -6]], [7, 5.6], dark);
    spikes(B, [[13.4, -44, 0.6, 1], [17.4, -34, 0.95, 1.1], [18.6, -24, 1.25, 1.1]], 1.2);
    B.tube([[5, -26], [8, -23 - s]], 1, dark, { ol: 'none', cast: false });
    const id = B.poly([[-6, -52], [-12, -42], [-17.6, -30], [-18, -18], [-11, -9], [4, -7.4], [15, -11], [19, -22], [16.4, -36], [10, -49]], body, { sph: [-3, -30, 22, 24] }); spot(id, [[11, -40, 3], [14.4, -30, 3.4], [9, -32, 2.2], [12, -20, 2.8]]);
    B.poly([[-9, -52], [-4, -42], [-1.6, -30], [-2.4, -17], [-8, -7], [-24, -6], [-26, -40]], cream, { ol: 'soft', clip: id, cast: false }); for (const y of [-41, -12.4]) B.crease([[-20, y - 1], [-10, y + 1.4], [-3, y]], 0.6, -0.2, [id]);
    bellyClock(B, -10.4, -25.6, 7.4, 0.8, P);
    foot(-3 - w * 4, w > 0 ? 0 : -1.4, 7.6); K.poly([[-4, -13], [-1, -20], [5.6, -21.6], [11, -16], [9.4, -9], [3.4 - w * 3, -3.4], [-7 - w * 4, -3.4], [-6 - w * 2.4, -8.6]], body, { sph: [2, -16, 13, 14] });
    const hd = P.hug ? [-27, -40 - s] : [-16, -39.6 - s * 1.4]; B.tube([[3, -43], [hd[0] * 0.36, -38], hd], [4.4, 3.8, 3.4], body); for (const k of [-1.7, 0, 1.7]) B.ball(hd[0] - 2.4, hd[1] + k, 1.3, 1.2, cream, { cast: false });
    // 頭: 長い 口さき。上に まるい 目
    const H = B.sub(-4, -58 + (P.hy || 0), P.nod || 0), o = op * 8; spikes(H, [[8, -8, 0.4, 0.9], [11, -1, 0.9, 1]], 1.1);
    if (op > 0.05) { H.poly([[-34, 4], [-10, 5], [4, 4], [2, 8 + o * 0.6], [-14, 7.6 + o], [-32, 5 + o * 0.9]], MOUTH); H.ball(-14, 7 + o * 0.8, 9, 2.4, ram('#f48a8c'), { ol: 'none', clip: H.cv.cur, cast: false }); }
    H.poly([[-33.4, 5 + o], [-31, 8.6 + o], [-14, 10.4 + o], [2, 9 + o * 0.5], [8, 3], [0, 4.6 + o * 0.4], [-14, 6.6 + o * 0.9], [-26, 5.6 + o]], cream);
    const hid = H.poly([[-37, 1], [-36.4, -5], [-31, -7], [-20, -5], [-12, -8.6], [-4, -12], [5, -11], [11, -4], [10.6, 4], [4, 8], [-6, 7], [-20, 6.4], [-32, 6.4]], body, { sph: [-6, -4, 24, 12] }); spot(hid, []); for (const [x, y, r] of [[6, -5, 2.4], [3, 2.6, 1.7]]) H.ball(x, y, r, r * 0.8, dark, { ol: 'none', clip: hid, cast: false }); H.poly([[-37, 5], [-37, -1], [-27, 0.4], [-27, 7]], ram(c.nose), { ol: 'none', clip: hid, cast: false }); H.ball(-33.6, -4.8, 1.5, 1, ram('#2c6a4c'), { ol: 'none', cast: false });
    if (op <= 0.05) H.ink([[-35, 5], [-24, 5.4], [-12, 6.6], [-3, 4.4], [0.6, 1.4]], 4, LINE); for (const x of op > 0.05 ? [-29, -21.6, -14] : [-27.6, -18]) H.poly([[x - 1.9, 5.4], [x + 1.9, 5.6], [x + 1, 8.8], [x - 1, 8.8]], ram('#fffdf2'), { cast: false }, 4);
    H.ball(-5.4, -13, 7, 6.6, body); tickEye(H, -6.6, -13.2, 4.7, 1, P); H.glow(0, 1.4, 4.4, 2.8, '#ff8a8a', 0.55); return;
  }
  // しっぽ（右から まわって 見える）
  const tail = () => { const T = curve(back ? [[0, -16], [s * 6, -9], [s * 17, -7], [s * 27, -12], [s * 32, -20]] : [[6, -14], [18, -9], [29, -10 - s * 2], [35 + s, -19 - s * 4], [34 + s * 3, -28 - s * 5]], 6), n = T.length - 1; spikes(B, [0.4, 0.56, 0.72].map((u) => { const [x, y] = T[Math.round(u * n)], [q, r] = T[Math.round(u * n) - 1], a = Math.atan2(y - r, x - q), z = back ? (x < 0 ? -1 : 1) : 1; return [x + z * Math.sin(a) * (9 - u * 7), y - z * Math.cos(a) * (9 - u * 7), a + (z < 0 ? Math.PI : 0), 1.1 - u * 0.5]; }), 1); B.tube(T, T.map((_, i) => 10 - i / n * 7.6), body, { root: true }); };
  if (!back) tail();
  for (const [d, y] of [[-1, w > 0 ? 0 : -2], [1, w > 0 ? -2 : 0]]) { K.tube([[d * 10, -14], [d * 11, -6 + y]], [7.6, 6.4], body); foot(d * 11.4, y); }
  const id = B.poly(mir([[0, -52], [7, -50.4], [13, -42], [18.6, -30], [20, -18], [14, -8.6], [0, -6.6]]), body, { sph: [-5, -30, 24, 25] });
  if (back) { spot(id, [[-10, -34, 3], [10, -30, 3.4], [-12, -22, 2.6], [12, -19, 2.4]]); tail(); } else {
    B.poly(mir([[0, -50], [8, -44], [13, -31], [13.6, -18], [8, -8.4], [0, -7]]), cream, { ol: 'soft', clip: id, cast: false }); for (const y of [-41.6, -12]) B.crease([[-10, y - 1], [0, y + 1], [10, y - 1]], 0.6, -0.2, [id]); spot(id, [[-16.4, -30, 2.4], [17, -26, 2.8], [-17, -20, 2]]); bellyClock(B, 0, -26, 8.6, 1, P);
  }
  for (const d of [-1, 1]) { const h = P.hug ? [d * 21, -46 - s * d * 2] : [d * 21.4, -31 + s * d * 2]; B.tube([[d * 13, -41], [d * 19, P.hug ? -41 : -38], h], [4.8, 4.2, 3.8], body); if (!back) for (const k of [-1.8, 0, 1.8]) B.ball(h[0] + k, h[1] + (P.hug ? -2.8 : 2.8), 1.3, 1.4, cream, { cast: false }); }
  const H = B.sub(P.hx || 0, -56 + (P.hy || 0), P.nod || 0);
  if (back) { for (const d of [-1, 1]) H.ball(d * 8, -12, 6.8, 6.4, body); const q = H.poly(mir([[0, -12], [9, -10.6], [15, -4], [14, 4], [7, 8], [0, 8.6]]), body); for (const [x, y, r] of [[-8, -1, 2.4], [9, -3, 2]]) H.ball(x, y, r, r * 0.8, dark, { ol: 'none', clip: q, cast: false }); spikes(H, [[0, -10, 0, 0.9], [0, -1, 0, 1.05], [0, 9, 0, 1.2]], 1.2); spikes(B, [[0, -37, 0, 1.2], [0, -27, 0, 1.2]], 1.2); return; }
  const o = op * 9; if (op > 0.05) { H.poly(mir([[0, 6], [15, 4], [16, 6 + o * 0.5], [10, 9 + o], [0, 10 + o]]), MOUTH); H.ball(0, 9 + o, 8, 3.4, ram('#f48a8c'), { ol: 'none', clip: H.cv.cur, cast: false }); }
  if (op > 0.05) H.poly([[-16.4, 5 + o * 0.4], [-11, 8 + o], [0, 9.4 + o], [11, 8 + o], [16.4, 5 + o * 0.4], [13, 10.6 + o], [0, 13 + o], [-13, 10.6 + o]], cream); else H.poly(mir([[0, 12], [10, 11], [16.4, 6], [14, 2], [0, 3]]), cream);
  for (const d of [-1, 1]) H.ball(d * 8, -11.4, 7.2, 6.8, body);
  const q = H.poly(mir([[0, -10.4], [8, -9], [14, -4], [17.6, 1.4], [16.4, 6.6], [9, 9.4], [0, 10]]), body, { sph: [-4, -3, 20, 14] }); H.poly(mir([[0, -3], [8, -1.6], [11.6, 3.4], [9, 12], [0, 13]]), ram(c.nose), { ol: 'none', clip: q, cast: false }); for (const [x, y, r] of [[-13, -1.4, 1.8], [12.4, -3, 2]]) H.ball(x, y, r, r * 0.8, dark, { ol: 'none', clip: q, cast: false });
  for (const d of [-1, 1]) { H.ball(d * 4, -0.6, 1.5, 1.1, ram('#2c6a4c'), { ol: 'none', cast: false }); H.glow(d * 13.4, 3.6, 3.4, 2.2, '#ff8a8a', 0.6); tickEye(H, d * 8, -11.6, 4.9, d, P); }
  if (op <= 0.05) H.ink([[-16, 4], [-11, 8], [0, 9], [11, 8], [16, 4]], 4.4, LINE); for (const x of [-11, -4, 4, 11]) H.poly([[x - 1.8, 8.4 - Math.abs(x) * 0.08], [x + 1.8, 8.4 - Math.abs(x) * 0.08], [x + 1, 11.8 - Math.abs(x) * 0.08], [x - 1, 11.8 - Math.abs(x) * 0.08]], ram('#fffdf2'), { cast: false }, 4);
}

// ═════ 転がる たる（ふたが 手前。a … まわる かく度。左へ 転がる 時は へらす）═════
export function barrel(K, a = 0, o = {}) { // まん中が (0, 0)、はんけい 20 くらい
  const c = L.c15c_ship, wood = ram(o.wood || c.wood), fx = -4, fy = 2, bx = 11, by = -5.4, R = 16, ring = (x, y, r, q0, q1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const q = q0 + (q1 - q0) * i / n; return [x + Math.cos(q) * r * 0.94, y + Math.sin(q) * r]; });
  // 胴（ふたの うしろ。まん中が ふくらむ）
  const id = K.poly([[-10, -14.4], [-1, -20.8], [9, -22], [19, -18.6], [25.4, -9], [25, 2], [18.6, 10.6], [10, 17], [2, 18.6], [-6, 16]], wood, { sph: [3, -10, 27, 25] });
  for (let i = 0; i < 14; i++) { const q = a + i / 14 * TAU, m = [Math.cos(q), Math.sin(q)]; K.crease([[fx + m[0] * R, fy + m[1] * R], [(fx + bx) / 2 + 0.6 + m[0] * R * 1.16, (fy + by) / 2 + m[1] * R * 1.16], [bx + m[0] * R * 0.96, by + m[1] * R * 0.96]], 0.6, -0.3, [id]); }
  for (const [u, k] of [[0.3, 1.09], [0.8, 1.05]]) K.tube(ring(fx + (bx - fx) * u, fy + (by - fy) * u, R * k, -2.1, 1.24), 1.2, ram(c.hoop), { ol: 'soft', clip: id, cast: false });
  { const q = a + 5.4, x = 4.4 + Math.cos(q) * R * 0.98, y = -2 + Math.sin(q) * R * 0.98; if (Math.cos(q + 0.5) > 0) K.ball(x, y, 2.6, 3.2, ram(TEAM.a), { ol: 'none', clip: id, cast: false, rot: q }); }
  // ふた: 金の わと、にっこり 魚の 焼き印
  const F = K.sub(fx, fy, 0); F.ball(0, 0, R * 1.02, R * 1.06, ram(c.hoop)); F.ball(-0.2, 0, R * 0.84, R * 0.88, ram(o.lid || '#dca468'), { ol: 'soft', cast: false }); const e = F.cv.cur, T = F.sub(-0.2, 0, a); for (const x of [-8.4, -4.2, 0, 4.2, 8.4]) { const h = Math.sqrt(R * R * 0.7 - x * x); T.crease([[x, -h], [x, h]], 0.55, -0.24, [e]); }
  T.ink([[-8.4, 0.4], [-4, -4.6], [2, -4], [5.4, 0], [2, 4], [-4, 4.6], [-8.4, 0.4]], 5, '#8a4a30'); T.ink([[5.4, 0], [9.6, -3.8], [9.2, 3.8], [5.4, 0]], 5, '#8a4a30', 0); T.dot(-4.4, -1.2, 1, 1.2, '#8a4a30'); T.ink([[-7, 2], [-5, 2.6], [-3.4, 1.6]], 4, '#8a4a30'); F.glow(-6, -7.6, 4, 2.4, '#ffffff', 0.4);
}
