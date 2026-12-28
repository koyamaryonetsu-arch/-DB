// 「フウラと飛ぶ」の 大鳥フウラ（後ろ 上から 見た すがた。羽 1枚ずつを 部品に して、毎コマ 骨から ならべる）と、背に 乗る 家族
//   色は 街道で 乗る フウラ（render/vehicle-fine-sky.js の fuura）と 同じ: 体 クリーム色・翼 緑〜空色〜むらさき・羽先 ピンク・星・尾の かざり羽 5本・金と ピンクの かんむり
//   座標: X … 右・Y … 上・Z … 前（単位は 1マス。翼の はしから はしまで 約 5.4）。カメラは 後ろ 上（角 TILT）
import { TAU, cl, mix, ease, rnd, mk, lin, rad, hexA, mixC } from './tennis-kit.js';

const BODY = ['#7a6e84', '#b4a8b4', '#dcd2cc', '#f5eee0', '#fffdf6', '#ffffff'], TEAL = '#3fbfa4', SKY = '#7ad2f4', VIO = '#9a72de', PINK = '#f07ab4', GOLD = '#ffcf48', DEEP = '#2c8a86', BEAK = '#f2a03a';
export const TILT = 0.5; // 上から 見おろす 角（ラジアン）
const S = 220; // 部品の 絵の 長さ（羽 1枚の たて）

// ───── 部品: 羽 1枚（根もとが 下・先が 上）。base … 根もとの 色・tip … 先の 色 ─────
function feather(wide, base, mid, tip, o = {}) {
  const W = Math.round(S * wide * 2 + 10), c = mk(W, S + 10), x = c.getContext('2d'), cx = W / 2, H = S, sweep = o.sweep || 0; x.translate(0, 5);
  const edge = (u, side) => { const k = Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.06) ** (o.round ? 0.72 : 0.62)) ** (o.round ? 0.62 : 0.72); return cx + sweep * u * u * W + side * k * wide * H * (side > 0 ? 0.92 : 0.62) * (o.round ? 1 : 1 - 0.18 * u); }; // 前の へりは 細い
  const path = () => { x.beginPath(); x.moveTo(cx, H); for (let i = 0; i <= 26; i++) x.lineTo(edge(i / 26, 1), H - (i / 26) * H); for (let i = 26; i >= 0; i--) x.lineTo(edge(i / 26, -1), H - (i / 26) * H); x.closePath(); };
  path(); x.fillStyle = lin(x, 0, H, 0, 0, [0, base], [0.45, mid], [0.86, tip], [1, mixC(tip, '#ffffff', 0.25)]); x.fill(); x.save(); path(); x.clip();
  x.fillStyle = lin(x, cx - wide * H, 0, cx + wide * H, 0, [0, 'rgba(255,255,255,.34)'], [0.4, 'rgba(255,255,255,.05)'], [0.56, 'rgba(20,20,60,.05)'], [1, 'rgba(20,20,60,.34)']); x.fillRect(0, 0, W, H);
  for (let i = 0; i < 62; i++) { const u = i / 62, y = H - u * H, a = 0.05 + 0.08 * rnd(i, 3); for (const sd of [-1, 1]) { x.strokeStyle = i % 3 ? `rgba(255,255,255,${a})` : `rgba(18,24,60,${a * 1.5})`; x.lineWidth = 1; x.beginPath(); x.moveTo(cx + sweep * u * u * W, y); x.quadraticCurveTo(cx + sd * wide * H * 0.5, y - 9, edge(Math.min(1, u + 0.12), sd), y - 24); x.stroke(); } } // 羽枝
  if (o.bar) for (const [u, col, al] of o.bar) { x.globalAlpha = al; x.fillStyle = col; x.beginPath(); x.moveTo(0, H - u * H); x.quadraticCurveTo(cx, H - u * H - 22, W, H - u * H); x.lineTo(W, H - u * H - 9); x.quadraticCurveTo(cx, H - u * H - 31, 0, H - u * H - 9); x.fill(); } x.globalAlpha = 1;
  if (o.eye) { const ey = H * 0.13, r = W * 0.27; for (const [k, col] of [[1.18, mixC(tip, '#ffffff', 0.55)], [0.95, mixC(tip, '#20205a', 0.55)], [0.66, GOLD], [0.36, '#2b2f6a']]) { x.fillStyle = col; x.beginPath(); x.ellipse(cx + sweep * 0.8 * W, ey, r * k, r * k * 1.25, 0, 0, TAU); x.fill(); } x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(cx + sweep * 0.8 * W - r * 0.1, ey - r * 0.14, r * 0.1, 0, TAU); x.fill(); }
  x.restore(); x.strokeStyle = o.shaft || 'rgba(255,250,235,.75)'; x.lineWidth = 2.2; x.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; x.lineTo(cx + sweep * u * u * W, H - u * H * 0.96); } x.stroke();
  path(); x.strokeStyle = 'rgba(24,30,70,.38)'; x.lineWidth = 1.4; x.stroke(); return { c, cx, W, H: S + 10 };
}
let KIT = null; const jobs = [];
export function warmBird() {
  if (!KIT) {
    KIT = {};
    jobs.push(() => { KIT.prim = Array.from({ length: 9 }, (_, i) => feather(0.066, mixC(TEAL, SKY, i / 14), mixC(SKY, VIO, 0.12 + i / 12), mixC(PINK, VIO, 0.16 * (i % 3)), { sweep: 0.05, bar: [[0.6, VIO, 0.5], [0.72, GOLD, 0.3]] })); },
      () => { KIT.sec = Array.from({ length: 10 }, (_, i) => feather(0.12, mixC(DEEP, TEAL, 0.5), mixC(TEAL, SKY, 0.25 + i / 24), mixC(SKY, VIO, 0.25 + 0.05 * (i % 3)), { round: 1, bar: [[0.74, VIO, 0.45]] })); },
      () => { KIT.cov = [[TEAL, '#59cbb0', '#8fe0d2'], ['#4cc3ae', '#67cfd6', '#a4e6f2'], ['#8ed2ca', '#c9e8e0', '#f4fbf4']].map(([a, b, d], i) => [0, 1, 2].map((q) => feather(0.2 + i * 0.03, a, mixC(b, '#ffffff', q * 0.06), d, { round: 1, shaft: 'rgba(255,255,255,.35)' }))); KIT.fluff = [0, 1].map((q) => feather(0.24, BODY[2], q ? BODY[3] : '#ece2d8', '#ffffff', { round: 1, shaft: 'rgba(255,255,255,.3)' })); },
      () => { KIT.tail = [PINK, GOLD, SKY, VIO, TEAL].map((c) => feather(0.062, mixC(c, '#ffffff', 0.35), c, mixC(c, '#ffffff', 0.12), { eye: 1, sweep: 0 })); KIT.fan = feather(0.1, BODY[2], TEAL, SKY, { round: 1 }); KIT.crest = [GOLD, PINK].map((c) => feather(0.07, mixC(c, '#ffffff', 0.4), c, mixC(c, '#ffffff', 0.3), { sweep: 0.06 })); KIT.down = feather(0.16, '#ffffff', '#fdf6ea', mixC(SKY, '#ffffff', 0.5), { round: 1 }); });
  }
  if (jobs.length) jobs.shift()(); return !jobs.length;
}
export const birdKit = () => KIT;

// ───── 立体 → 画面（鳥の まん中が 0,0。U … 1マスの 画素）─────
const ST = Math.sin(TILT), CT = Math.cos(TILT);
const proj = (p, U) => [p[0] * U, -(p[1] * CT + p[2] * ST) * U];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// 1枚 はる: 根もと a → 先 b（どちらも 画面の 点）。k … 横の 太さ
function put(c, F, a, b, k = 1, fold = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.5) return; const s = L / S; c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(dy, dx) + Math.PI / 2); c.scale(s * k * fold, s); c.drawImage(F.c, -F.cx, -S - 5); c.restore(); }

// 翼 1つ。side … 1 右・-1 左。o { flap はばたき（-1 下〜1 上）, late 先の おくれ, open 開き（0〜1）, ruf 乱れ, t }
function wing(c, U, side, o) {
  const { flap, late, open, ruf, t } = o, dih1 = 0.1 + flap * 0.52, dih2 = -0.02 + late * 0.72 + flap * 0.16, sw = 0.2 + (1 - open) * 0.5, dir = (ang, d, back) => [side * Math.cos(d) * Math.cos(ang), Math.sin(d), back - Math.sin(ang) * 0.9];
  const sh = [side * 0.34, 0.16, 0.42], u1 = dir(-0.42, dih1, 0), el = add(sh, u1, 0.62), u2 = dir(0.12, mix(dih1, dih2, 0.35), 0), wr = add(el, u2, 0.78), u3 = dir(0.34 + sw * 0.4, dih2, 0), tip = add(wr, u3, 0.42);
  const on = (u) => (u < 0.4 ? add(sh, add(el, sh, -1), u / 0.4) : u < 0.82 ? add(el, add(wr, el, -1), (u - 0.4) / 0.42) : add(wr, add(tip, wr, -1), (u - 0.82) / 0.18));
  const qv = (i, k = 1) => ruf * (Math.sin(t / 47 + i * 1.9) * 0.09 + Math.sin(t / 31 + i * 3.1) * 0.05) * k, sag = -flap * 0.22;
  const P = (p) => proj(p, U), items = [];
  // 次列風切（内がわ 10枚）: うしろへ のびる
  for (let i = 0; i < 10; i++) { const u = 0.06 + (i / 9) * 0.72, r = on(u), a = 0.05 + (i / 9) * 0.34 + qv(i), L = 0.98 + 0.16 * Math.sin((i / 9) * Math.PI) + i * 0.012; items.push([KIT.sec[i], r, add(r, [side * Math.sin(a) * L, (sag - 0.06) * L * 0.5 + (dih1 * 0.12), -Math.cos(a) * L]), 1]); }
  // 初列風切（手 9枚）: おうぎに 開く。先は 上へ しなる
  for (let i = 0; i < 9; i++) { const v = i / 8, r = on(0.76 + v * 0.24), a = 0.46 + v * (0.62 + 0.42 * open) + qv(i + 12, 1.4), L = 1.16 + 0.48 * Math.sin((0.25 + v * 0.62) * Math.PI) - v * 0.12, bend = Math.max(0, -flap) * 0.42 + late * 0.35 + 0.1; items.push([KIT.prim[i], r, add(r, [side * Math.sin(a) * L, bend * L * (0.3 + v * 0.7), -Math.cos(a) * L]), 1]); }
  for (const [F, a, b, k] of items) put(c, F, P(a), P(b), k * 1.08, side > 0 ? 1 : -1);
  // 雨おおい 3だん（根もとほど 短く 白い）
  const rows = [[17, 0.66, 0.94, 0.02, 0], [17, 0.44, 0.96, 0.1, 1], [15, 0.27, 0.98, 0.17, 2]];
  for (const [n, L, to, fw, q] of rows) for (let i = 0; i < n; i++) { const v = i / (n - 1), u = 0.02 + v * (to - 0.02), r = add(on(u), [0, 0.02 + q * 0.012, fw]), a = 0.02 + v ** 1.6 * 1.05 + qv(i + q * 7 + 30, 0.6), l = L * (1 - 0.22 * v); put(c, KIT.cov[q][i % 3], P(r), P(add(r, [side * Math.sin(a) * l, sag * l * 0.3 + late * v * 0.1, -Math.cos(a) * l])), 1.12, side > 0 ? 1 : -1); }
  // 前の へり: まるい 腕
  const lead = [0, 0.14, 0.28, 0.4, 0.54, 0.68, 0.82, 0.92, 1].map((u) => P(add(on(u), [0, 0.05, 0.2 - 0.05 * u]))); c.lineCap = c.lineJoin = 'round'; for (const [w, col, dy] of [[0.17, mixC(TEAL, '#24405a', 0.45), 0.012], [0.135, '#a9ddd2', 0], [0.075, '#effaf3', -0.022]]) { c.strokeStyle = col; for (let i = 0; i < lead.length - 1; i++) { c.lineWidth = Math.max(0.6, U * w * (1 - i * 0.085)); c.beginPath(); c.moveTo(lead[i][0], lead[i][1] + dy * U); c.lineTo(lead[i + 1][0], lead[i + 1][1] + dy * U); c.stroke(); } }
  // 星（今の フウラの しるし）
  for (const [u, back, r] of [[0.34, 0.2, 0.05], [0.56, 0.34, 0.038], [0.74, 0.22, 0.032]]) { const [x, y] = P(add(on(u), [0, 0.06, -back])); star(c, x, y, U * r * 1.5, '#fff6cf'); } return { sh, wr, tip };
}
function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }

// ───── フウラ 1羽 ─────
// o { x, y 画面の 所, U 1マスの 画素, t ミリ秒, ph はばたきの 位相, power はばたきの 大きさ, roll かたむき, pitch 上下（+ 上）, ruf 風の 乱れ 0〜1, hurt 当たった 後 0〜1, dive 0〜1 落ちる, light { lit, side, a 光の 色 }, shade [色, 強さ], riders(c, U) }
export function drawBird(c, o) {
  const { U, t } = o, s = Math.sin(o.ph), flap = (s > 0 ? s : s * 0.72) * o.power + 0.12, late = Math.sin(o.ph - 0.85) * o.power, open = cl(0.62 + 0.38 * (1 - Math.max(0, s) * 0.7) - o.dive * 0.6), bob = -s * 0.07 * o.power, P = (p) => proj(p, U);
  c.save(); c.translate(o.x, o.y + (-bob) * U); c.rotate(o.roll * 0.62); const lean = o.roll;
  // 尾: まん中の 短い おうぎ と、かざり羽 5本（風に なびく）
  const wav = (i, k) => Math.sin(t / 420 + i * 1.1) * 0.07 * k + Math.sin(t / 97 + i * 2.3) * 0.035 * o.ruf * k;
  [0, 1, 2, 3, 4].sort((a, b) => Math.abs(b - 2) - Math.abs(a - 2)).forEach((i) => { const v = i - 2, a = v * 0.2 - lean * 0.24 + wav(i, 1), L = 2.15 - Math.abs(v) * 0.2, r = [v * 0.07, 0.02, -0.72], m = add(r, [Math.sin(a * 0.5) * L * 0.5, -0.04, -L * 0.5]), e = add(r, [Math.sin(a) * L, -0.1 - o.pitch * 0.25 + wav(i + 3, 1), -Math.cos(a) * L]); void m; put(c, KIT.tail[i], P(r), P(e), 1.2); });
  for (const i of [0, 6, 1, 5, 2, 4, 3]) { const v = i - 3, a = v * (0.13 + 0.05 * o.ruf) - lean * 0.16, r = [v * 0.055, 0.05, -0.62]; put(c, KIT.fan, P(r), P(add(r, [Math.sin(a) * 0.8, -0.03 - o.pitch * 0.12, -Math.cos(a) * 0.8])), 1.15); }
  const far = lean > 0 ? 1 : -1; for (const side of [far, -far]) wing(c, U, side, { flap: cl(flap + side * lean * -0.1, -1, 1.1), late, open, ruf: o.ruf + o.hurt * 0.8, t: t + side * 60 });
  // 体: 後ろから 見た たまご形（光は 上・かげは 下）
  const [bx, by] = P([0, 0.06, -0.1]), [nx, ny] = P([lean * 0.1, 0.26, 0.98]);
  const body = new Path2D(); body.moveTo(0, by + U * 0.74); body.bezierCurveTo(U * 0.44, by + U * 0.62, U * 0.6, by - U * 0.1, U * 0.38, by - U * 0.5); body.bezierCurveTo(U * 0.27, by - U * 0.72, U * 0.2, ny + U * 0.2, nx + U * 0.19, ny); body.lineTo(nx - U * 0.19, ny); body.bezierCurveTo(-U * 0.2, ny + U * 0.2, -U * 0.27, by - U * 0.72, -U * 0.38, by - U * 0.5); body.bezierCurveTo(-U * 0.6, by - U * 0.1, -U * 0.44, by + U * 0.62, 0, by + U * 0.74); void bx;
  c.fillStyle = lin(c, 0, by - U * 0.9, 0, by + U * 0.74, [0, BODY[4]], [0.45, BODY[3]], [0.78, BODY[2]], [1, BODY[1]]); c.fill(body); c.save(); c.clip(body); c.fillStyle = lin(c, -U * 0.55, 0, U * 0.55, 0, [0, 'rgba(90,80,120,.42)'], [0.24, 'rgba(90,80,120,.05)'], [0.62, 'rgba(255,255,255,0)'], [1, 'rgba(70,60,110,.5)']); c.fillRect(-U, by - U * 1.4, U * 2, U * 2.4);
  for (let j = 0; j < 9; j++) for (let i = -4; i <= 4; i++) { const v = j / 8, X = (i + (j % 2) * 0.5) * 0.13 * (1 - 0.35 * Math.abs(v - 0.55)), Y = by - U * 0.86 + v * U * 1.42; c.globalAlpha = 0.6; put(c, KIT.fluff[(i + j + 8) % 2], [X * U, Y], [X * U * 1.08, Y + U * 0.26 + Math.sin(t / 60 + i * 2 + j) * o.ruf * U * 0.012], 1.05); } c.globalAlpha = 1; c.restore();
  // 肩の 羽（翼の つけ根を かくす）
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const a = P([sd * (0.2 + i * 0.045), 0.24, 0.44 - i * 0.1]); put(c, KIT.cov[2][i % 3], a, [a[0] + sd * U * (0.17 + i * 0.01), a[1] + U * (0.26 + i * 0.03)], 1.2, sd); }
  // 首と 頭（後ろ頭）・かんむり羽・くちばしの 先
  const hx = nx + lean * U * 0.14, hy = ny - U * 0.13 - o.pitch * U * 0.1; c.fillStyle = BEAK; c.beginPath(); c.moveTo(hx - U * 0.055, hy - U * 0.13); c.lineTo(hx + lean * U * 0.12, hy - U * 0.31); c.lineTo(hx + U * 0.055, hy - U * 0.13); c.fill();
  c.fillStyle = rad(c, hx - U * 0.07, hy - U * 0.09, U * 0.32, [0, '#ffffff'], [0.5, BODY[3]], [0.85, BODY[2]], [1, BODY[1]]); c.beginPath(); c.ellipse(hx, hy, U * 0.2, U * 0.205, 0, 0, TAU); c.fill(); for (let i = 0; i < 11; i++) { const a = Math.PI * (0.08 + 0.84 * (i / 10)), x = hx + Math.cos(a) * U * 0.12, y = hy + Math.sin(a) * U * 0.09; put(c, KIT.fluff[i % 2], [x, y], [x + Math.cos(a) * U * 0.09, y + U * 0.17], 1.05); }
  for (const [i, a, L] of [[1, -0.5, 0.42], [1, 0.5, 0.42], [0, -0.24, 0.52], [0, 0.24, 0.52], [1, 0, 0.56]]) { const w2 = a - lean * 0.3 + Math.sin(t / 160 + a * 9) * (0.05 + 0.1 * o.ruf); put(c, KIT.crest[i], [hx + a * U * 0.12, hy - U * 0.1], [hx + a * U * 0.12 + Math.sin(w2) * U * L, hy - U * 0.1 + Math.cos(w2) * U * L * 0.62 - U * 0.1], 1.25); }
  o.riders?.(c, U, P);
  c.restore();
}
// ふわりと 散る 羽（当たった 時）。l … [{ x, y, a, r, k }]
export function drawDown(c, x, y, s, a, al) { c.globalAlpha = al; c.save(); c.translate(x, y); c.rotate(a); const k = s / S; c.scale(k, k * (0.55 + 0.45 * Math.abs(Math.cos(a * 1.7)))); c.drawImage(KIT.down.c, -KIT.down.cx, -S / 2); c.restore(); c.globalAlpha = 1; }
void ease; void hexA;
