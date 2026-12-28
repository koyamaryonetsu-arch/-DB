// テニスを する 人と ラケット。人は いつもの 主人公の 絵（hero-cache.js の 列に たのむ）に、ラケットを 持たせる
//   長さの 単位は「ドット」（主人公の 絵の 1ドット。背たけ 21）。足もとが (0, 0)・上が ＋。角度は 度で、0 … 右・-90 … 上（画面の 見た目どおり）
import { TAU, INK, sin, cos, cl, mix, ease, out, dprOf, ver, ell, line, store } from './tennis-kit.js';
import { HUES } from '../../shared/data/job-signs.js';
import { SKIN_RAMPS, heroCanvas, heroLookKey, paintHero } from './hero.js';
import { equipKey } from './chars.js';
import { SideArt } from './famact-art.js';

export const RACKETS = ['gold', 'red', 'blue', 'green', 'purple', 'pink', 'steel']; // ラケットの 色（HUES の 名前）
export const MAN = 1.42; // 人の 大きさ（フィールドの 何ばい）
const DOT = MAN / 16; // 1ドットは 何マスか
const kept = store(40);

// ───── ラケット（にぎりの まん中が (0, 0)・右むき）─────
const RS = 0.56, RL = 19.5 * RS, RH = 14.2; // 先までの 長さ・網の まん中
const racketArt = (hue, s) => kept(`r|${hue}|${s}`, 26 * s, 13 * s, (x) => {
  const C = HUES[hue] || HUES.gold; x.setTransform(s, 0, 0, s, 3.5 * s, 6.5 * s); x.lineCap = x.lineJoin = 'round';
  x.save(); ell(x, RH, 0, 5, 4.3, 'rgba(255,255,255,.3)'); x.clip(); for (let i = -4; i < 5; i++) for (const [c, w] of [['rgba(20,14,40,.55)', 0.62], ['#fffef4', 0.34]]) { line(x, [[RH + i * 1.25, -6], [RH + i * 1.25, 6]], c, w); line(x, [[RH - 7, i * 1.2], [RH + 7, i * 1.2]], c, w); } x.restore();
  const go = (w, c, dx = 0) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(2.5, dx); x.lineTo(5.6, dx); x.moveTo(5.6, dx); x.quadraticCurveTo(8.2, -0.6 + dx, 9.6, -2.4 + dx); x.moveTo(5.6, dx); x.quadraticCurveTo(8.2, 0.6 + dx, 9.6, 2.4 + dx); x.stroke(); x.beginPath(); x.ellipse(RH, dx, 5.1, 4.4, 0, 0, TAU); x.stroke(); };
  go(2.7, INK); go(1.6, ver(x, -5, 5, C[1], C[1], C[2])); go(0.45, C[0], -0.35);
  line(x, [[-1.6, 0], [3, 0]], INK, 3.1); line(x, [[-1.6, 0], [3, 0]], '#3b3450', 2); for (let i = 0; i < 4; i++) line(x, [[-1.4 + i * 1.2, -0.9], [-0.9 + i * 1.2, 0.9]], C[1], 0.45);
});
const putRacket = (x, hue, hx, hy, deg, d) => { const s = Math.min(12, Math.max(3, Math.ceil(d))), c = racketArt(hue, s); x.save(); x.translate(hx, -hy); x.rotate((deg * Math.PI) / 180); x.scale(RS, RS); x.drawImage(c, -3.5, -6.5, c.width / s, c.height / s); x.restore(); };

// ───── 手と ラケットの 動き ─────
// 後ろ向き（自分の 側）: [進み, 手の x, 高さ, 角度]
const UP = {
  swing: [[0, 7.4, 8.6, 8], [0.13, 8.6, 8.4, 34], [0.25, 9.4, 10, -14], [0.36, 6, 14, -84], [0.5, -0.5, 16, -148], [0.72, -1.5, 15.4, -156], [1, 6.6, 8, -58]],
  // 両手の バックハンド（左右を さかさまに かくので、数は 右がわで 書く）: 深く 引いて、下から 反対の 肩の 上へ 振りぬく
  back: [[0, 6.8, 8, 30], [0.12, 8.4, 6.8, 66], [0.24, 10, 8.8, 2], [0.36, 8.2, 12.6, -52], [0.52, 3.4, 17.6, -104], [0.74, 1.6, 18.2, -122], [1, 1.4, 11, -88]],
  backhigh: [[0, 6.8, 7, 50], [0.12, 7.4, 4.8, 86], [0.25, 9.4, 7.8, 14], [0.38, 8.6, 14.4, -56], [0.54, 5.6, 19, -92], [0.76, 4.8, 18.8, -100], [1, 1.4, 11, -88]],
  high: [[0, 7.4, 7.4, 40], [0.13, 7.6, 5.6, 76], [0.25, 9.2, 8.4, 6], [0.38, 8.2, 15, -62], [0.52, 5, 18.6, -96], [0.75, 4.2, 18.4, -104], [1, 6.6, 8, -58]],
};
// 前・右・左向き: 主人公の 絵の「ふる」動きの 手（6コマ）。[ぼうの まん中 x, 高さ, 角度]（ぼうの まん中から 2.2 もどると 手）
const KEY = { down: [[-4.5, 4.7, -110], [-6.9, 8.5, -146], [-5.4, 11.3, -92], [0.3, 3.1, 20], [1.9, 1.9, 48], [-0.4, 3.8, -24]], right: [[3.1, 5.2, -52], [-5.3, 8, -168], [-1.7, 11.9, -102], [5.6, 5.4, 8], [3.3, 1.6, 62], [3.7, 2.8, 10]], left: [[3.4, 5.1, -52], [-6.7, 8.9, -160], [-2, 13, -86], [6.2, 5.7, 8], [3.6, 1.8, 62], [4.1, 2.9, 10]] };
const lerp3 = (l, u) => { let i = 1; while (i < l.length - 1 && l[i][0] < u) i++; const a = l[i - 1], b = l[i], q = ease((u - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((k) => mix(a[k], b[k], q)); };
const swingI = (u, high) => (high ? (u < 0.12 ? mix(5, 4.2, u / 0.12) : u < 0.42 ? mix(4.2, 2, ease((u - 0.12) / 0.3)) : u < 0.7 ? 2 : mix(2, 0, (u - 0.7) / 0.3)) : u < 0.14 ? 1 + (u / 0.14) * 0.9 : u < 0.25 ? mix(1.9, 3, (u - 0.14) / 0.11) : u < 0.4 ? mix(3, 4, (u - 0.25) / 0.15) : mix(4, 6, (u - 0.4) / 0.6));
// → [手 x, 高さ, 角度, 体の むこうか]
//   back … バックハンド・how … 'volley'・'soft' は 小さく 前で とめる・'low' は 低く
function hold(dir, act, u, t, back = false, how = '') {
  if ((how === 'volley' || how === 'soft') && (act === 'swing' || act === 'high')) { const w = 0.25 + (cl(u) - 0.25) * (u < 0.25 ? 0.5 : 0.17), q = hold(dir, 'swing', w, t, back); return dir === 'up' ? [q[0], q[1] + (how === 'soft' ? -1.2 + 2.4 * ease(cl(u / 0.4)) : 1.6), q[2] + (how === 'soft' ? 14 - 34 * ease(cl(u / 0.5)) : -20), false] : q; }
  if (how === 'low') { const q = hold(dir, act, u, t, back); return dir === 'up' ? [q[0], q[1] - 2.6 * (1 - ease(cl((u - 0.3) / 0.4))), q[2], q[3]] : q; }
  const hit = act === 'high' ? 'high' : act === 'swing' || act === 'dive' ? 'swing' : '';
  if (dir === 'up') {
    if (hit) { const [a, b, c] = lerp3(UP[back ? (hit === 'high' ? 'backhigh' : 'back') : hit], u); return [a, b, c, u > 0.34 && u < 0.86]; } if (act === 'joy') return [6.4, 17.5, -72 + sin(t / 110) * 22, false]; if (act === 'sad') return [6.8, 5, 74, false];
    const r = act === 'run' ? sin(t / 90) : sin(t / 420) * 0.4; return [6.6 + r * 0.4, 8 + r * 0.7, -58 + r * 6, false];
  }
  const K = KEY[dir], m = dir === 'left' ? -1 : 1, at = (i) => { const f = ((i % 6) + 6) % 6, a = K[Math.floor(f)], b = K[(Math.floor(f) + 1) % 6], q = ease(f % 1), g = mix(a[2], b[2], q); return [mix(a[0], b[0], q) - 2.2 * cos((g * Math.PI) / 180), mix(a[1], b[1], q) + 2.2 * sin((g * Math.PI) / 180), g]; };
  const i = hit ? swingI(u, act === 'high') : act === 'joy' ? 2 : 0, [a, b, g] = at(i), r = act === 'run' ? sin(t / 90) * 5 : act === 'joy' ? sin(t / 110) * 20 : sin(t / 420) * 3, ang = act === 'sad' ? (dir === 'down' ? 104 : 74) : g + r;
  if (back && hit && dir === 'down') { const w = 1 - ease(cl((i - 2.6) / 0.8)); return [a * m, mix(b, Math.min(b, 4.6), w), act === 'high' ? mix(ang, -140, w) : mix(ang, 188, w), false]; } // 前の 姿の バックハンド: 引く 時の 手は 胸の 高さで、ラケットは 横へ（口元と 顔に かからない）
  return [a * m, b, m < 0 ? 180 - ang : ang, dir === 'left' && (!hit || i < 2.4) && act !== 'joy' ? true : false];
}
// ふった あとの 光の おび
function ribbon(x, dir, act, u, C, back, how) {
  const a = cl((0.62 - u) / 0.2) * cl((u - 0.13) / 0.06); if (a <= 0) return; const L = [], M = [], n = 8; for (let i = 0; i <= n; i++) { const w = u - 0.16 * (1 - i / n); if (w < 0.1) continue; const [hx, hy, g] = hold(dir, act, w, 0, back, how), r = (g * Math.PI) / 180, e = mix(15.5, 8.4, i / n); L.push([hx + cos(r) * RL, -hy + sin(r) * RL]); M.push([hx + cos(r) * e, -hy + sin(r) * e]); } if (L.length < 3) return;
  for (const [k, c, o] of [[1, C[1], 0.5], [0.55, C[0], 0.65], [0.2, '#ffffff', 0.95]]) { x.globalAlpha = a * o; x.fillStyle = c; x.beginPath(); for (const p of L) x.lineTo(p[0], p[1]); for (let i = L.length - 1; i >= 0; i--) x.lineTo(mix(L[i][0], M[i][0], k), mix(L[i][1], M[i][1], k)); x.closePath(); x.fill(); } x.globalAlpha = 1;
}
export function drawRacket(ctx, V, { x, y, face = 1, swing = null, high = false, hue = 'gold', back = false }) {
  const [X, Y, k] = V.pt(x, y), s = k * DOT, dir = back ? 'up' : face < 0 ? 'left' : face > 0 ? 'right' : 'down', act = swing === null ? 'idle' : high ? 'high' : 'swing', [hx, hy, g] = hold(dir, act, swing || 0, 0); ctx.save(); ctx.translate(X, Y); ctx.scale(s, s); if (swing !== null) ribbon(ctx, dir, act, swing, HUES[hue] || HUES.gold); putRacket(ctx, hue, hx, hy, g, s * dprOf(ctx)); ctx.restore();
}

// ───── 人 ─────
// o … { look, job, eq }（1人に 1つ、いつも 同じ 物を わたす。絵の 名前を おぼえる）
//   act … 'idle' 構え・'run' 走る・'swing' 打つ・'high' 高く 打つ・'dive' とびつき・'joy' 喜ぶ・'sad' くやしがる
//   dir … 'up' 後ろ向き（手前の 側）・'down' 前向き（奥の 側）・'left'・'right'、u … swing・high・dive の 進み 0〜1（0.25 くらいで 当たる）
//   lean … とびつく 向き（-1 左・1 右。なければ ラケットの 方）
const SW = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5];
export class TennisMen {
  constructor(heroes) { this.A = new SideArt(heroes); this.res = 8; this.t0 = 0; }
  key(o) { return (o.tkey ||= `t|${heroLookKey(o.look)}|${o.job}|${this.ek(o)}`); }
  ek(o) { if (!o.tek) { const l = equipKey(o.eq, o.job).split(','); l[0] = 'chalk'; l[2] = ''; o.tek = l.join(','); } return o.tek; } // 武器の 代わりに 短い 白い ぼう（ラケットの 柄に かくれる）・盾は なし
  // 1コマ。まだ 無ければ たのんで、いちばん 近い 絵を 出す
  frame(o, dir, act, i, first = true) {
    const b = this.key(o), key = `${b}|${dir}|${act}|${i}`, A = this.A, c = A.m.get(key); if (c) return c;
    A.put(key, { hero: { look: o.look, job: o.job, ek: this.ek(o), dir, act, i, res: this.res } }, first, (f) => { const cv = document.createElement('canvas'); cv.width = f.w; cv.height = f.h; cv.getContext('2d').putImageData(new ImageData(f.rgba, f.w, f.h), 0, 0); return { cv, w: f.w / f.res, h: f.h / f.res, ax: f.ax, ay: f.ay }; });
    if (act === 'swing') for (const d of [0.5, -0.5, 1, -1]) { const q = A.m.get(`${b}|${dir}|swing|${i + d}`); if (q) return q; } for (const [a, j] of [[act, 0], ['idle', 0]]) { const q = A.m.get(`${b}|${dir}|${a}|${j}`); if (q) return q; }
    const r = (o.trough ||= {}); if (!r[dir]) { const cv = heroCanvas(o.look, o.job, this.ek(o), dir, 0, 4); r[dir] = { cv, w: cv.width / 4, h: cv.height / 4, ax: cv.width / 8, ay: cv.height / 4 - 3 }; } return r[dir];
  }
  // 始まる 前に 毎こま よぶ。大事な 絵が そろったら true（7秒 たっても そろわない 時も）。dirOf(人) … その 人の 向き（はじめは みんな 後ろ向き）
  warm(list = [], dirOf = () => 'up') {
    const now = globalThis.performance ? performance.now() : 0; this.t0 ||= now; let all = true;
    for (const o of list) { if (!o?.look) continue; this.sleeve(o); const d = dirOf(o) || 'up'; for (const [a, i] of [['idle', 0], ...[2, 3, 4, 1].map((i) => ['swing', i]), ...[0, 2, 4, 6].map((i) => ['run', i])]) { this.frame(o, d, a, i); if (!this.A.m.has(`${this.key(o)}|${d}|${a}|${i}`)) all = false; } }
    if (all || this.w2) this.rest(list, dirOf); return all || now - this.t0 > 7000;
  }
  rest(list, dirOf) { if (this.w2) return; this.w2 = 1; for (const o of list) if (o?.look) { const d = dirOf(o) || 'up'; for (const i of SW) this.frame(o, d, 'swing', i, false); for (const D of [d, 'right', 'left']) for (let i = 0; i < 8; i += D === d ? 1 : 2) this.frame(o, D, 'run', i, false); for (const i of [2, 4, 6]) this.frame(o, d, 'idle', i, false); } }
  close() { this.A.close(); }
  draw(ctx, V, o, { x, y, z = 0, dir = 'up', act = 'idle', u = 0, t = 0, hue = 'gold', lean = 0, back = false, how = '' }) {
    const [X, Y, k] = V.pt(x, y, 0), s = k * DOT, d = dprOf(ctx) * s, C = HUES[hue] || HUES.gold, ph = (o.i || 0) * 137, hit = act === 'swing' || act === 'high' || act === 'dive', bh = back && hit; u = cl(u); t += ph; if (bh) lean = -lean; // バックハンド: 左右を さかさまに かく
    let f, sx = 1, sy = 1, rot = 0, dy = 0, dx = 0; const W = lean || (dir === 'left' ? -1 : dir === 'down' ? -1 : 1);
    if (hit) { const j = dir === 'up' ? 0 : cl(Math.round(swingI(u, act === 'high') * 2) / 2, 1, 5), low = bh && dir === 'down' && j < 3; /* 前の 姿の バックハンド: 引く 手は 胸の 高さ（hold）なので、体は 手の 下がった 構えの 絵 */ f = low ? this.frame(o, dir, 'idle', 0) : this.frame(o, dir, 'swing', dir === 'up' ? (u < 0.16 ? 1 : u < 0.27 ? 2 : u < 0.45 ? 3 : u < 0.8 ? 4 : 5) : j); const e = sin(Math.PI * cl(u / 0.5)); if (act === 'high') { dy = sin(Math.PI * cl((u - 0.12) / 0.5)) * 3; sy = 1 + e * 0.05; } else { sy = 1 - e * 0.04; dx = W * e * 0.8; } if (act === 'dive') { const q = u < 0.55 ? out(u / 0.3) : 1 - ease((u - 0.55) / 0.45); rot = W * 0.72 * q; dy = sin(Math.PI * cl(u / 0.45)) * 4.5; dx = W * q * 5; } } else if (act === 'run') { const i = Math.floor(t / 68) % 8; f = this.frame(o, dir, 'run', i, i % 2 === 0); rot = dir === 'left' ? -0.07 : dir === 'right' ? 0.07 : 0; } else if (act === 'joy') { const q = Math.abs(sin(t / 190)); f = this.frame(o, dir, dir === 'up' ? 'idle' : 'swing', dir === 'up' ? 0 : 2); dy = q * 6; sy = 0.95 + q * 0.08; sx = 2 - sy; } else { f = this.frame(o, dir, 'idle', act === 'sad' ? 0 : Math.floor(t / 210) % 4 * 2, act === 'sad'); const q = sin(t / 170); if (act === 'sad') { sy = 0.93; sx = 1.03; rot = sin(t / 260) * 0.03; } else { sy = 1 + q * 0.012; } }
    ctx.save(); ctx.translate(X, Y); ctx.scale(bh ? -s : s, s); ctx.imageSmoothingEnabled = true; if (bh && act !== 'dive') { rot += 0.13 * sin(Math.PI * 2 * cl(u / 0.72)); sy *= 1 - 0.05 * sin(Math.PI * cl(u / 0.4)); } if (hit && how === 'low') { sy *= 1 - 0.1 * sin(Math.PI * cl((u + 0.2) / 0.8)); sx *= 1.04; } const sh = 1 - cl((dy + z / DOT) / 40, 0, 0.5); ell(ctx, dx, 0, 7.6 * sh, Math.max(2, 7.6 * V.tilt * 0.55) * sh, 'rgba(10,6,26,.36)'); ctx.translate(dx, -dy - z / DOT); if (rot) { ctx.translate(0, -8); ctx.rotate(rot); ctx.translate(0, 8); }
    if (act === 'dive' && u < 0.6) for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.5 * (1 - u / 0.6); line(ctx, [[-W * (9 + i * 2), -5 - i * 5], [-W * (17 + i * 3), -5 - i * 5]], '#ffffff', 0.8); ctx.globalAlpha = 1; }
    const [hx, hy, g, far] = hold(dir, act, u, t, bh, how), two = bh && act !== 'dive', body = () => ctx.drawImage(f.cv, -f.ax * sx, -f.ay * sy, f.w * sx, f.h * sy), arm = () => { if (dir === 'up') this.arm(ctx, o, hx, hy); else { const S = SKIN_RAMPS[o.look?.tone] || SKIN_RAMPS.light; putRacket(ctx, hue, hx, hy, g, d); ell(ctx, hx, -hy, 1.75, 1.7, INK); ell(ctx, hx, -hy, 1.25, 1.2, S[2]); } };
    if (hit) ribbon(ctx, dir, act, u, C, bh, how); if (dir === 'up') { if (two) this.arm2(ctx, o, hx, hy, g, -4.6); if (far) { this.arm(ctx, o, hx, hy); putRacket(ctx, hue, hx, hy, g, d); body(); } else { body(); putRacket(ctx, hue, hx, hy, g, d); arm(); } } else if (far) { arm(); body(); } else { body(); arm(); if (two) this.arm2(ctx, o, hx, hy, g, 3.6, f); }
    if (act === 'sad') { const q = (t / 900) % 1; ctx.globalAlpha = 1 - q; for (const e of [-1, 1]) { ell(ctx, e * (8 + q * 2), -19 + q * 5, 1.1, 1.7, INK); ell(ctx, e * (8 + q * 2), -19 + q * 5, 0.75, 1.3, '#9fdcff'); } ctx.globalAlpha = 1; } if (act === 'joy') for (let i = 0; i < 3; i++) { const q = (t / 700 + i / 3) % 1, a = -1.57 + (i - 1) * 0.7; ctx.globalAlpha = 1 - q; line(ctx, [[cos(a) * (17 + q * 3), -8 + sin(a) * (17 + q * 3)], [cos(a) * (20 + q * 5), -8 + sin(a) * (20 + q * 5)]], '#ffe98a', 1); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // そでの 色（1人に 1回だけ しらべる）。髪が かたに かかる 人でも 髪の 色を とらない ように、髪の ない 前向きの 絵から とる
  sleeve(o) { if (o.tsl === undefined) { const q = paintHero({ ...o.look, style: 'bald' }, o.job, this.ek(o), 'down', 0, 4); o.tsl = sleeve({ rgba: q.rgba, w: q.w, ax: q.w / 8, ay: q.h / 4 - 3, res: 4 }); } return o.tsl; }
  // 後ろ向きの 右うで（元の 絵では 体に かくれる）
  arm(x, o, hx, hy) { const S = SKIN_RAMPS[o.look?.tone] || SKIN_RAMPS.light, a = [5, -10.2], h = [hx, -hy], e = [mix(a[0], h[0], 0.5) + (hx > 2 ? 0.9 : 0), mix(a[1], h[1], 0.5) + (hy < 13 ? 0.9 : 0)], col = this.sleeve(o) || S[1]; x.lineCap = x.lineJoin = 'round'; line(x, [a, e, h], INK, 3.9); line(x, [a, e, h], S[1], 2.7); line(x, [a, e], col, 2.8); ell(x, hx, -hy, 1.8, 1.8, INK); ell(x, hx, -hy, 1.3, 1.3, S[2]); }
  // バックハンドの もう 片方の うで（かた sx から、にぎりの 少し 先へ）
  arm2(x, o, hx, hy, g, sx, f = null) { const S = SKIN_RAMPS[o.look?.tone] || SKIN_RAMPS.light, r = (g * Math.PI) / 180, n = f ? 0.8 : 0, a = [sx, f ? -7.6 : -9.6], h = [hx + cos(r) * 2.1, -hy + sin(r) * 2.1], e = [mix(a[0], h[0], 0.5), mix(a[1], h[1], 0.5) + (f ? 1.6 : 2.8)], col = this.sleeve(o) || S[1]; x.lineCap = x.lineJoin = 'round'; line(x, [a, e, h], INK, 3.7 - n); line(x, [a, e, h], S[1], 2.5 - n); line(x, [a, e], col, 2.6 - n); ell(x, h[0], h[1], 1.7, 1.7, INK); ell(x, h[0], h[1], 1.2, 1.2, S[2]); }
}
// 右かたの 下あたりの 色（よく ある 明るめの 色。黒い 服は その 黒）
function sleeve(f) { let L = [], K = []; for (let x = 3.5; x < 6.5; x += 0.35) for (let y = 5.4; y < 8.6; y += 0.35) { const o = (Math.round((f.ay - y) * f.res) * f.w + Math.round((f.ax + x) * f.res)) * 4, p = f.rgba; if (p[o + 3] > 200) { const v = p[o] + p[o + 1] + p[o + 2]; (v > 130 ? L : K).push([v, p[o], p[o + 1], p[o + 2]]); } } if (L.length < 5) L = [...K, ...L]; if (L.length < 5) return null; L.sort((a, b) => a[0] - b[0]); const c = L[L.length >> 1]; return `rgb(${c[1]},${c[2]},${c[3]})`; }
