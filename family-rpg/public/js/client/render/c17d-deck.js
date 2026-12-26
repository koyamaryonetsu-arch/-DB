// 第5部 第3章 第4幕「星の甲板」（第159回 土地の 絵の 係）※ ネタバレ注意
//   地図 c17d_deck（m.deck17）だけの 絵。マスの 絵では なく、船の 甲板を 1まいの 絵で かく（形は maps/c17d-rows.js の half17d）。c15b-view.js の Drift3D・drift2D から よぶ
//   おくから: 星の 空 → 下の 丸い 大地（白い 中に、よんだ 所だけ 家の 灯りの ように 色）→ 流れる 星 → 甲板（ふちの 手すりと 灯りも 絵の 中）。2.5D でも 4まいだけ
//   丸い 大地は、いつも カメラへ まっすぐ 向いた 板（まるく 見える）。ずっと 下に あるので、歩くと ゆっくり ずれる
import { makeCanvas } from './pixel.js';
import { DECK_C17D, DECK_CUE17D, half17d } from '../../shared/maps/c17d-rows.js';
import { since } from './c17c-air.js';
import { viewHalf } from './field-dot.js';

export const U17D = 40, BOX17D = [4, 10, 27, 43]; // 1マスの ドット・絵の 左 上 右 下（マス）
const TAU = Math.PI * 2, LINE = '#2c2440', rnd = (i, s = 0) => { const v = Math.sin(i * 91.7 + s * 37.3 + 4.3) * 43758.5453; return v - Math.floor(v); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const glow = (g, x, y, a, b, c, k) => { g.save(); g.translate(x, y); g.scale(1, b / a); const q = g.createRadialGradient(0, 0, 0, 0, 0, a); q.addColorStop(0, `rgba(${c},${k})`); q.addColorStop(0.5, `rgba(${c},${k * 0.36})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill(); g.restore(); };
const curve = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); if (P.length === 2) g.lineTo(...P[1]); for (let i = 1; i < P.length - 1; i++) { const [a, b] = P[i], [d, e] = P[i + 1], z = i === P.length - 2; g.quadraticCurveTo(a, b, z ? d : (a + d) / 2, z ? e : (b + e) / 2); } g.stroke(); };
const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i & 1 ? r * 0.3 : r, a = i * TAU / 8; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); };

// ═════ 甲板 ═════
const X = DECK_C17D.x, { y0: Y0, y1: Y1 } = DECK_C17D;
const EDGE = (() => { const l = []; for (let i = 0; i <= 160; i++) { const u = i / 160, y = Y0 + (Y1 - Y0) * (0.5 - 0.5 * Math.cos(u * Math.PI)); l.push([half17d(y), y]); } return l; })();
const hull = (g, d = 0, dy = 0) => { g.beginPath(); for (const [h, y] of EDGE) g.lineTo(X + Math.max(0, h + d), y + dy + (y < Y0 + 4 ? -d * 0.8 : y > Y1 - 2 ? d * 0.8 : 0)); for (const [h, y] of [...EDGE].reverse()) g.lineTo(X - Math.max(0, h + d), y + dy + (y < Y0 + 4 ? -d * 0.8 : y > Y1 - 2 ? d * 0.8 : 0)); g.closePath(); };
const moss = (g, x, y, r, i = 0) => { for (const [k, c] of [[1.1, '#2c4c40'], [1, '#54804c'], [0.8, '#74a45c'], [0.5, '#98c474']]) for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + rnd(i, j) * 0.7, q = r * (0.42 + rnd(i + j, 3) * 0.2); oval(g, x + Math.cos(a) * r * 0.52 - (1 - k) * r * 0.3, y + Math.sin(a) * r * 0.36 - (1 - k) * r * 0.34, q * k, q * k * 0.72, c); } for (let j = 0; j < 10; j++) oval(g, x + (rnd(i, j + 20) - 0.6) * r * 1.2, y + (rnd(i, j + 40) - 0.7) * r * 0.8, 0.045, 0.035, '#d4ecac'); };
const bloom = (g, x, y, r, c = '#ffffff') => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; oval(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86, r * 0.72, r * 0.64, c); } oval(g, x, y, r * 0.6, r * 0.52, '#ffd04c'); };
const RAIL = 0.78, rim = ([h, y], z) => [X + z * (h ? h + 0.34 : 0), y - (y < Y0 + 3 ? 0.2 : 0)]; // 手すりの 高さ・手すりの 線
const POSTS = (() => { const side = EDGE.filter(([, y]) => y <= Y1 - 0.9), l = [[X, Y0 - 0.2]]; let acc = 0; for (let i = 1; i < side.length; i++) { const [x, y] = rim(side[i], 1), [a, e] = rim(side[i - 1], 1); acc += Math.hypot(x - a, y - e); if (acc >= 2.05) { acc = 0; l.push([x, y], [2 * X - x, y]); } } return l.sort((a, e) => a[1] - e[1]); })();
const PORTS = Array.from({ length: 7 }, (_, j) => { const i = j - 3; return [X + i * 1.55, Y1 + 1.86 - Math.abs(i) ** 2.4 * 0.055]; }); // うしろの 丸い まど

// ═════ 船の 名前の 板（右の 船ばた。上から 下へ「ただいま号」、その 下に 竜と 三人）═════
const NAME = { y0: 21.9, y1: 30.9, w: 1.66 }, inner = (y) => X + half17d(y) - 0.1;
const PEN = { ta: [[[0.1, 0.25], [0.56, 0.2]], [[0.36, 0.04], [0.3, 0.4], [0.1, 0.92]], [[0.56, 0.48], [0.9, 0.44]], [[0.52, 0.74], [0.64, 0.92], [0.95, 0.86]]], i: [[[0.18, 0.2], [0.16, 0.64], [0.3, 0.88], [0.44, 0.64]], [[0.7, 0.24], [0.86, 0.42], [0.88, 0.66]]], ma: [[[0.14, 0.2], [0.86, 0.17]], [[0.2, 0.43], [0.8, 0.41]], [[0.52, 0.02], [0.54, 0.5], [0.54, 0.84], [0.34, 0.98], [0.16, 0.84], [0.36, 0.68], [0.62, 0.78], [0.9, 0.95]]], go: [[[0.28, 0.05], [0.28, 0.33]], [[0.27, 0.06], [0.74, 0.05]], [[0.74, 0.05], [0.72, 0.33]], [[0.28, 0.33], [0.73, 0.32]], [[0.05, 0.51], [0.95, 0.47]], [[0.4, 0.5], [0.32, 0.7]], [[0.32, 0.7], [0.79, 0.68]], [[0.79, 0.68], [0.78, 0.88], [0.66, 1], [0.46, 0.93]]] };
PEN.da = [...PEN.ta, [[0.74, 0.02], [0.8, 0.15]], [[0.9, -0.03], [0.96, 0.1]]];
function nameBoard(g) {
  const E = Array.from({ length: 25 }, (_, i) => { const y = NAME.y0 + (NAME.y1 - NAME.y0) * i / 24; return [inner(y), y]; }), P = (d) => { g.beginPath(); for (const [x, y] of E) g.lineTo(x - d, y + (y === NAME.y0 ? d : y === NAME.y1 ? -d : 0)); for (const [x, y] of [...E].reverse()) g.lineTo(x - NAME.w + d, y + (y === NAME.y0 ? d : y === NAME.y1 ? -d : 0)); g.closePath(); };
  P(-0.05); g.fillStyle = LINE; g.fill(); P(0); g.fillStyle = '#c8b488'; g.fill(); P(0.09); g.fillStyle = '#fbf4dc'; g.fill(); for (let i = 0; i < 26; i++) { const y = NAME.y0 + 0.2 + rnd(i, 101) * (NAME.y1 - NAME.y0 - 0.5), x = inner(y) - 0.2 - rnd(i, 102) * 1.2; curve(g, [[x, y], [x + 0.02, y + 0.3 + rnd(i, 103) * 0.4]], 0.03, 'rgba(180,150,104,0.3)'); }
  [['ta', '#dc5440', -0.09], ['da', '#3c7cc4', 0.08], ['i', '#e08a1c', -0.05], ['ma', '#3c9456', 0.1], ['go', '#8c54b0', -0.07]].forEach(([k, c, r], i) => { const y = NAME.y0 + 0.95 + i * 1.24, S = [1.12, 1.16, 1.04, 1.2, 1.18][i]; g.save(); g.translate(inner(y) - NAME.w / 2 + [0.04, -0.05, 0.03, -0.02, 0.02][i], y); g.rotate(r); g.scale(S, S); g.translate(-0.5, -0.5); for (const l of PEN[k]) curve(g, l, 0.135, c); for (const l of PEN[k]) curve(g, l.map(([x, y]) => [x - 0.018, y - 0.02]), 0.04, 'rgba(255,255,255,0.4)'); g.restore(); });
  // 竜と、小さな 人が 三人（船の 庭の 石の 板と おなじ 三人）。子どもの 絵
  g.save(); g.translate(inner(29.7) - NAME.w / 2 + 0.02, 30.62); g.scale(0.052, 0.052); const V = '#7c60a8', ln = (l, w = 1, c = V) => curve(g, l, w, c);
  oval(g, 3, -14, 9, 11, '#b49cdc'); oval(g, -3, -28, 6.4, 5.6, '#b49cdc'); g.fillStyle = '#b49cdc'; g.beginPath(); g.moveTo(-7, -26); g.lineTo(3, -27); g.lineTo(8, -12); g.lineTo(-6, -12); g.fill(); ln([[10, -8], [15, -7], [15.6, -13]], 3.2, '#b49cdc'); ln([[-7, -24], [-6, -15], [-7, -6]], 1.2); ln([[2.4, -26], [10, -22], [12.4, -12], [10, -4]], 1.2); ln([[-9.2, -29], [-7, -34], [-1, -34.6], [3.4, -30]], 1.2); ln([[-1, -34], [2, -37.6], [3.6, -33]], 1.4, '#e08a1c'); ln([[-6, -30], [-5, -31.4], [-4, -30]], 0.9, '#3c2c5c'); ln([[-9, -26.6], [-6.4, -25.2], [-3.6, -26.4]], 0.9, '#3c2c5c');
  [['#e8705c', -11, 1], ['#4c9cc8', -3.4, 1.12], ['#e8ac30', 4.6, 0.94]].forEach(([c, x, z]) => { g.save(); g.translate(x, -1); g.scale(z, z); g.fillStyle = c; g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, -8.4); g.lineTo(3, 0); g.fill(); ln([[-1.4, 0], [-1.6, 2.6]], 0.9, '#5c4438'); ln([[1.4, 0], [1.6, 2.6]], 0.9, '#5c4438'); ln([[-3.6, -7], [0, -4.6], [3.6, -7]], 0.9, '#5c4438'); oval(g, 0, -10.4, 3.1, 3, '#5c4438'); oval(g, 0, -10, 2.7, 2.6, '#ffdcc0'); ln([[-1.2, -9.6], [0, -8.7], [1.2, -9.6]], 0.6, '#5c4438'); oval(g, -1, -10.8, 0.4, 0.5, '#3c2c3c'); oval(g, 1, -10.8, 0.4, 0.5, '#3c2c3c'); g.restore(); });
  g.restore();
}
// こけ: 板を すっかり かくす。k … みがいた ぶん（0〜1。上から ジグザグに）
export const MOSS17D = [18.4, 21, 22.2, 31.8]; let mossFull = null, mossNow = null, mossK = -1;
export function mossSheet17(k = 0) {
  const [x0, y0, x1, y1] = MOSS17D, S = [Math.round((x1 - x0) * U17D), Math.round((y1 - y0) * U17D)], pen = (c) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ...S); g.scale(U17D, U17D); g.translate(-x0, -y0); return g; };
  if (!mossFull) { mossFull = makeCanvas(...S); mossNow = makeCanvas(...S); const g = pen(mossFull); let i = 0; for (let y = NAME.y0 + 0.1; y < NAME.y1; y += 0.5) for (const q of [1.42, 0.86, 0.3]) { i++; moss(g, inner(y) - q + (rnd(i, 111) - 0.5) * 0.22, y + (rnd(i, 112) - 0.5) * 0.2, 0.56 + rnd(i, 113) * 0.16, 40 + i); }
    for (let j = 0; j < 9; j++) { const y = NAME.y0 + 0.7 + j * 0.92; bloom(g, inner(y) - 0.3 - rnd(j, 114) * 1.1, y, 0.09 + rnd(j, 115) * 0.05, j % 3 ? '#ffffff' : '#ffe4ee'); } }
  if (mossK === k) return mossNow; mossK = k; const g = pen(mossNow); g.drawImage(mossFull, x0, y0, x1 - x0, y1 - y0); if (k <= 0) return mossNow;
  const Z = []; for (let i = 0; i <= 11; i++) { const y = NAME.y0 + 0.42 + i * 0.735; Z.push([inner(y) - (i & 1 ? 0.4 : NAME.w - 0.4), y]); } const n = Math.min(1, k) * 11, m = Math.floor(n), L = Z.slice(0, m + 1); if (m < 11) L.push([Z[m][0] + (Z[m + 1][0] - Z[m][0]) * (n - m), Z[m][1] + (Z[m + 1][1] - Z[m][1]) * (n - m)]);
  g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round'; for (const [w, a] of [[1.24, 0.5], [1.12, 1]]) { g.globalAlpha = a; g.lineWidth = w; g.strokeStyle = '#000'; g.beginPath(); for (const p of L) g.lineTo(...p); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (k < 1) { const [x, y] = L[L.length - 1]; glow(g, x, y, 0.8, 0.8, '255,250,220', 0.6); for (let i = 0; i < 4; i++) star(g, x + Math.cos(i * 1.7 + m) * 0.62, y + Math.sin(i * 1.7 + m) * 0.56, 0.12 + (i & 1) * 0.07, '#fffbe4'); } return mossNow;
}
// 船の 明かり: だいだい色の 灯りだけの 絵（甲板と 同じ 大きさ）。先から 順に ともる ところは STEPS17（灯りと 灯りの 間で 切る）
let lamps = null; export function lampSheet17() {
  if (lamps) return lamps; const [x0, y0, x1, y1] = BOX17D, c = makeCanvas((x1 - x0) * U17D, (y1 - y0) * U17D), g = c.getContext('2d'); g.scale(U17D, U17D); g.translate(-x0, -y0);
  for (const [x, Y] of POSTS) { const y = Y - RAIL - 0.32; glow(g, x, y, 1.5, 1.4, '255,160,64', 0.85); oval(g, x, y, 0.29, 0.29, '#7c4424'); oval(g, x, y, 0.235, 0.235, '#ffa43c'); oval(g, x, y - 0.01, 0.16, 0.16, '#ffd070'); oval(g, x - 0.05, y - 0.06, 0.09, 0.08, '#fff4c8'); } for (const [x, y] of PORTS) { glow(g, x, y, 1.4, 1.1, '255,160,64', 0.8); oval(g, x, y, 0.26, 0.22, '#ffa43c'); oval(g, x, y, 0.17, 0.14, '#ffdc84'); } return (lamps = c);
}
const STEPS17 = (() => { const ys = [...new Set(POSTS.map(([, y]) => +(y - RAIL - 0.32).toFixed(2)))], l = ys.slice(1).map((y, i) => (y + ys[i]) / 2); return [...l, ys[ys.length - 1] + 1.1, BOX17D[3]]; })();
export const lampTo17 = (k) => (k <= 0 ? BOX17D[1] : STEPS17[Math.min(STEPS17.length - 1, Math.floor(Math.min(1, k) * (STEPS17.length - 1) + 1e-6))]);
let warm = null; const warmSheet17 = () => { if (warm) return warm; const g = (warm = makeCanvas(128, 160)).getContext('2d'); glow(g, 64, 80, 64, 80, '255,168,84', 0.42); return warm; };
// 今の 形: 合図の 役者が いれば 秒で、いなければ 進みの 印で きめる（切れて もどった 人も、いつも どちらかの 形）
const soft = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
export function deckState17(f) { const o = {}; if (f.map.deck17 === 2) return { land: 1, moss: 1, lamp: 1 }; for (const [k, [id, sec, flag]] of Object.entries(DECK_CUE17D)) { const t = since(f, id); o[k] = t >= 0 ? (k === 'land' ? soft(t / sec) : Math.min(1, t / sec)) : f.hasFlag(flag) ? 1 : 0; } o.land = Math.round(o.land * 72) / 72; o.moss = Math.round(o.moss * 60) / 60; return o; }
// 入った 時の カメラ: 船の 先へ 動いて 大地を ぜんぶ 見せ、主人公へ もどる。歩き出したら すぐ もどる（台本の look が いつも 先）。12マスより はなすと カメラが とぶ
const LOOK17 = { x: 15.5, y: 21.6, from: 0.7, to: 4.2 };
// 丸い 大地の 場所と 大きさ（単位は、甲板の マス。画面の まん中から 右・上）。画面の 形で かえる:
//   たて長 … 船の 先の むこう（上）/ よこ長 … 船の 左の 空（上には すきまが ない）。せまい よこ長は、カメラを 少し 左へ
//   look … 台本の ['look', 15.5, 21.6]（EARTH17D）と 入った 時の カメラの、この 形での 所
const SHIP17 = 5.6, SN = Math.sin(55 * Math.PI / 180), CS = Math.cos(55 * Math.PI / 180), DEEP17 = 28.1, HALFTAN = Math.tan(17.5 * Math.PI / 180); // 船の はばの 半分・カメラの かたむき・大地の 深さ・FOV 35 の 半分
export function earthView17(three, w, h) { // 2.5D … 画面の 大きさ / 2D … f.vw・f.vh（ドット）
  const a = w / h, H = three ? viewHalf(w, h) : h / 32, W = H * a, dist = H / HALFTAN;
  if (a >= 1.15) { const r = Math.min(2.72, W * 0.3, H * 0.475), dx = Math.max(0, Math.min(3.4, SHIP17 + 0.4 + r * 2 - W)); return { side: true, r, x: r + 0.25 - W, y: H * 0.1, look: { x: LOOK17.x - dx, y: LOOK17.y } }; }
  const r = Math.min(H * 0.316, W * 0.72), up = H * 0.445, t = three ? up * dist / (SN * dist - up * CS) : up + 0.5; return { side: false, r, x: 0, y: H * 0.97 - r, look: { x: LOOK17.x, y: Math.min(LOOK17.y, 14 + t) } };
}
const viewOf = (f) => (f.view === '3d' ? earthView17(true, innerWidth, innerHeight) : earthView17(false, f.vw, f.vh));
// field.js の viewAt から: 大地を 見る カメラだけ、画面の 形に 合わせる
export const lookEarth17 = (f) => (f.lookAt && f.map?.deck17 === 1 && f.lookAt.x === LOOK17.x && f.lookAt.y === LOOK17.y ? viewOf(f).look : f.lookAt);
export function deckLook17(f) {
  const m = f.map; if (m?.deck17 !== 1) { f.look17 = null; return null; } const now = performance.now(), l = f.look17?.m === m ? f.look17 : (f.look17 = { m, t: now, s: 0, x: f.me.x, y: f.me.y, off: f.hasFlag(DECK_CUE17D.lamp[2]) });
  if (l.off) return null; l.s += Math.min(0.1, Math.max(0, now - l.t) / 1000); l.t = now; const t = l.s; /* 重い 時も コマの 数だけ 進む（見のがさない） */ if (t > LOOK17.to || f.game?.battle || Math.hypot(f.me.x - l.x, f.me.y - l.y) > 0.4) { l.off = true; return null; } return t < LOOK17.from ? null : viewOf(f).look;
}

let deck = null;
export function deckSheet17() {
  if (deck) return deck; const [x0, y0, x1, y1] = BOX17D, c = makeCanvas((x1 - x0) * U17D, (y1 - y0) * U17D), g = c.getContext('2d'); g.scale(U17D, U17D); g.translate(-x0, -y0); g.lineJoin = 'round';
  // 船の よこばら（甲板の 下に 見える 所）: にぶい 緑と クリーム色の 金ぞく・丸い まど・たれた こけ
  hull(g, 0.55, 2.7); g.strokeStyle = LINE; g.lineWidth = 0.2; g.stroke(); const b = g.createLinearGradient(0, 30, 0, 40.5); b.addColorStop(0, '#6c8878'); b.addColorStop(0.7, '#54706c'); b.addColorStop(1, '#3c5060'); g.fillStyle = b;
  for (let d = 2.7; d >= 0; d -= 0.15) { hull(g, 0.55, d); g.fill(); }
  g.save(); g.beginPath(); for (let d = 0; d <= 2.7; d += 0.3) for (const s of [1]) { void s; } hull(g, 0.55, 2.7); g.clip(); for (const [d, w, q] of [[0.85, 0.34, '#e4d8b4'], [0.98, 0.08, '#a89870'], [2.1, 0.1, 'rgba(200,220,196,0.4)']]) { hull(g, 0.55, d); g.strokeStyle = q; g.lineWidth = w; g.stroke(); }
  for (let i = -3; i <= 3; i++) { const x = X + i * 1.55, y = Y1 + 1.86 - Math.abs(i) ** 2.4 * 0.055; oval(g, x, y, 0.42, 0.36, LINE); oval(g, x, y, 0.35, 0.3, '#c8b488'); oval(g, x, y, 0.25, 0.21, '#e8f0fc'); glow(g, x, y, 1, 0.8, '206,222,255', 0.42); } g.restore();
  // ふち（クリーム色の 金ぞくの わく）
  hull(g, 0.6); g.strokeStyle = LINE; g.lineWidth = 0.16; g.stroke(); g.fillStyle = '#c8bc98'; g.fill(); hull(g, 0.5); g.strokeStyle = '#f4ecd0'; g.lineWidth = 0.1; g.stroke(); hull(g, 0.22); g.strokeStyle = '#8c8468'; g.lineWidth = 0.1; g.stroke();
  for (let i = 0; i < EDGE.length; i += 5) { const [h, y] = EDGE[i]; for (const s of [-1, 1]) if (h > 1) { oval(g, X + s * (h + 0.38), y, 0.07, 0.06, '#7c745c'); oval(g, X + s * (h + 0.37), y - 0.015, 0.045, 0.04, '#fffbe8'); } }
  // 木の 板
  g.save(); hull(g, 0.12); g.clip(); const w = g.createLinearGradient(X - 7, Y0, X + 7, Y1); w.addColorStop(0, '#d8bc8c'); w.addColorStop(0.5, '#c8a878'); w.addColorStop(1, '#b08c68'); g.fillStyle = w; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const P = 0.78; for (let i = -9; i < 9; i++) { const x = X + (i + 0.5) * P - P / 2; let y = Y0 - 1 - rnd(i + 20) * 3, n = 0; while (y < Y1 + 1) { const L = 3.2 + rnd(i * 7 + n, 5) * 2.4, v = rnd(i * 13 + n, 9); g.fillStyle = v > 0.72 ? 'rgba(255,238,200,0.3)' : v > 0.44 ? 'rgba(255,226,176,0.12)' : v > 0.2 ? 'rgba(116,76,64,0.1)' : 'rgba(96,60,64,0.2)'; g.fillRect(x, y, P, L);
      for (let j = 0; j < 4; j++) { const q = x + P * (0.16 + rnd(i * 5 + n, j + 11) * 0.68), t = y + 0.3 + rnd(i + n * 3, j + 15) * (L - 1.4); curve(g, [[q, t], [q + (rnd(j, i + 60) - 0.5) * 0.12, t + 0.5], [q, t + 0.7 + rnd(j + n, 17) * 0.7]], 0.026, 'rgba(120,80,60,0.38)'); }
      if (rnd(i * 3 + n, 21) > 0.7) { const q = x + P * 0.5, t = y + L * 0.5; oval(g, q, t, 0.1, 0.15, 'rgba(120,78,58,0.55)'); oval(g, q, t, 0.05, 0.08, 'rgba(90,54,48,0.6)'); }
      curve(g, [[x, y + L], [x + P, y + L]], 0.05, '#6c4c44'); curve(g, [[x + 0.03, y + L + 0.045], [x + P - 0.03, y + L + 0.045]], 0.026, 'rgba(255,240,206,0.7)'); for (const [a, e] of [[0.18, 0.16], [0.82, 0.16], [0.18, -0.16], [0.82, -0.16]]) { oval(g, x + P * a, y + L + e, 0.04, 0.034, '#7c5c48'); oval(g, x + P * a - 0.008, y + L + e - 0.01, 0.022, 0.018, '#f4e0b0'); } y += L; n++; }
    curve(g, [[x, Y0 - 1], [x, Y1 + 1]], 0.05, '#6c4c44'); curve(g, [[x + 0.045, Y0 - 1], [x + 0.045, Y1 + 1]], 0.026, 'rgba(255,240,206,0.55)'); }
  // ゆりかごの 下の 丸い 台: 星の もようと、金の 線。まわりに あたたかい 灯り
  const cy = 21.4; oval(g, X, cy, 3.56, 2.94, LINE); oval(g, X, cy, 3.48, 2.86, '#e8dcb8'); oval(g, X, cy, 3.3, 2.7, '#a8906c'); oval(g, X, cy, 3.22, 2.62, '#7c9c8c'); oval(g, X, cy, 2.9, 2.32, '#8cac98');
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; oval(g, X + Math.cos(a) * 3.08, cy + Math.sin(a) * 2.48, 0.055, 0.05, '#ffe8a8'); } for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; star(g, X + Math.cos(a) * 2.52, cy + Math.sin(a) * 1.98, 0.17, '#f8ecc0'); }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; oval(g, X + Math.cos(a) * 3.39, cy + Math.sin(a) * 2.78, 0.12, 0.1, '#7c5434'); oval(g, X + Math.cos(a) * 3.39, cy + Math.sin(a) * 2.78, 0.085, 0.07, '#ffe0a0'); } glow(g, X, cy + 0.4, 5.4, 4.4, '255,206,130', 0.34);
  for (let i = 0; i < 9; i++) oval(g, X + 0.06, 22.42, 2.62 - i * 0.1, 0.92 - i * 0.07, 'rgba(34,24,64,0.075)'); // ゆりかごの やわらかい 影（役者の 方は noShadow）
  // のぼって きた 所: 丸い ふたと、小さな 敷物
  { const y = 33.6; oval(g, X, y, 1.5, 1.16, LINE); oval(g, X, y, 1.42, 1.08, '#e4d8b4'); oval(g, X, y, 1.22, 0.92, '#6c8878'); oval(g, X, y, 1.14, 0.85, '#7c9c88'); for (let i = -2; i <= 2; i++) curve(g, [[X - Math.sqrt(1 - (i / 3.2) ** 2) * 1, y + i * 0.28], [X + Math.sqrt(1 - (i / 3.2) ** 2) * 1, y + i * 0.28]], 0.06, i & 1 ? '#5c7868' : '#a8c4ac'); glow(g, X, y, 2.2, 1.7, '255,214,150', 0.26); }
  // ふちの うちがわの かげ・まん中の 明るさ
  for (const [q, a] of [[2.6, 0.07], [1.5, 0.09], [0.7, 0.13]]) { hull(g, 0.1); g.strokeStyle = `rgba(44,28,72,${a})`; g.lineWidth = q; g.stroke(); } glow(g, X - 0.6, 26, 5.6, 7, '255,240,206', 0.22);
  // こけ: ふちに そって。右の 船ばただけ とくに 厚い（字の かくれた 所）
  for (const [s, y, r, i] of [[-1, 17.6, 0.62, 1], [-1, 18.5, 0.44, 2], [1, 19, 0.5, 3], [-1, 22.4, 0.56, 4], [-1, 29.6, 0.8, 5], [-1, 30.8, 0.66, 6], [-1, 31.9, 0.9, 7], [1, 31.8, 0.72, 8], [1, 33, 0.6, 9], [-1, 33.4, 0.6, 10]]) moss(g, X + s * (half17d(y) - r * 0.3), y, r, i);
  g.restore(); for (let i = 0; i < 9; i++) moss(g, X + half17d(22.4 + i * 1.02) + 0.36, 22.4 + i * 1.02, 0.34 + rnd(i, 72) * 0.16, 20 + i);
  for (const [x, y, r] of [[-1, 17.2, 0.09], [-1, 30.2, 0.12], [-1, 31.4, 0.1], [-1, 32.2, 0.11], [1, 31.6, 0.1]]) bloom(g, X + x * (half17d(y) - 0.45), y - 0.1, r, r > 0.11 ? '#ffe4ee' : '#ffffff');
  nameBoard(g);
  // 手すり（上から ななめに 見た 高さだけ 北へ ずらす）と、柱の 上の 丸い 灯り。うしろの まん中は あいて いる（船の 外から 見える 所）
  const H = RAIL, side = EDGE.filter(([, y]) => y <= Y1 - 0.9), line17 = [...[...side].reverse().map((e) => rim(e, -1)), ...side.map((e) => rim(e, 1))];
  const rail = (dy, q, col) => { g.beginPath(); for (const [x, y] of line17) g.lineTo(x, y - dy); g.strokeStyle = col; g.lineWidth = q; g.stroke(); };
  g.lineCap = 'round'; for (const [dy, q] of [[H * 0.45, 0.1], [H, 0.17]]) { rail(dy, q + 0.11, LINE); rail(dy, q, '#b89468'); rail(dy + q * 0.22, q * 0.34, '#fce8bc'); }
  for (const [x, Y] of POSTS) { for (const [q, col] of [[0.3, LINE], [0.2, '#c49c6c']]) curve(g, [[x, Y + 0.02], [x, Y - H - 0.12]], q, col); curve(g, [[x - 0.05, Y - 0.02], [x - 0.05, Y - H - 0.08]], 0.05, '#fce8bc'); glow(g, x, Y - H - 0.32, 0.9, 0.9, '206,222,255', 0.5); oval(g, x, Y - H - 0.32, 0.27, 0.27, '#54587c'); oval(g, x, Y - H - 0.32, 0.215, 0.215, '#dfe9f8'); oval(g, x - 0.05, Y - H - 0.38, 0.1, 0.09, '#ffffff'); }
  return (deck = c);
}

// ═════ 下の 丸い 大地 ═════
//   k … 色の もどった ぶん（0 第4幕の はじめ: よんだ 所だけ 〜 1 ぜんぶ）。海岸（下の 左）から 順に ひろがる
export const PLACES17D = [[-0.36, 0.5, 'beach'], [-0.12, 0.3, 'camp'], [0.2, 0.36, 'river'], [0.52, 0.18, 'hill1'], [-0.56, 0.12, 'cave'], [-0.2, -0.12, 'valley1'], [0.24, -0.26, 'mt']];
const N = 640, C = N / 2, R = 268;
const COAST = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * TAU; return [a, 0.82 + Math.sin(a * 3 + 1.1) * 0.055 + Math.sin(a * 5 + 0.3) * 0.045 + Math.sin(a * 9 + 2) * 0.024 + (Math.abs(a - 2.3) < 0.36 ? -0.17 * (1 - Math.abs(a - 2.3) / 0.36) : 0)]; });
const land = (g, k = 1) => { g.beginPath(); COAST.forEach(([a, r], i) => { const [b, q] = COAST[(i + 1) % 60], x = Math.cos(a) * r * R * k, y = Math.sin(a) * r * R * k * 0.96, x2 = Math.cos(b) * q * R * k, y2 = Math.sin(b) * q * R * k * 0.96; if (!i) g.moveTo((x + x2) / 2, (y + y2) / 2); else g.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); }); g.closePath(); };
// 大地の 上の 物。col … 色つき / でなければ 紙と 線
function world(g, col) {
  const L = col ? '#3c5c54' : '#9caab4', L2 = col ? '#5c8c54' : '#bcc6cc', P = (c, p = '#f8f6ee') => (col ? c : p), at = (u, v) => [u * R, v * R];
  const s = g.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.1, 0, 0, R * 1.05); s.addColorStop(0, P('#8cd8ec', '#eef2f4')); s.addColorStop(0.6, P('#54b0dc', '#dfe7ee')); s.addColorStop(1, P('#3c80c4', '#c4d2e4')); g.fillStyle = s; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  land(g, 1.05); g.fillStyle = P('#a8e4ec', '#e8eef2'); g.fill(); land(g); g.fillStyle = P('#8ccc70', '#f8f6ee'); g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke();
  g.save(); land(g); g.clip();
  if (col) { for (let i = 0; i < 70; i++) { const a = rnd(i, 81) * TAU, q = Math.sqrt(rnd(i, 82)) * 0.86; oval(g, Math.cos(a) * q * R, Math.sin(a) * q * R, 16 + rnd(i, 83) * 26, 10 + rnd(i, 84) * 14, i % 3 ? 'rgba(168,220,116,0.5)' : 'rgba(92,164,92,0.36)'); } glow(g, ...at(-0.36, 0.62), 120, 62, '252,232,180', 1); glow(g, ...at(-0.3, 0.6), 90, 44, '252,232,180', 0.9); glow(g, ...at(0.42, -0.36), 96, 76, '240,250,255', 1); glow(g, ...at(0.34, -0.24), 70, 56, '240,250,255', 0.8); }
  const riv = [at(0.3, -0.2), at(0.12, 0.02), at(0.28, 0.2), at(0.1, 0.44), at(0.24, 0.7), at(0.2, 0.9)]; curve(g, riv, 13, L); curve(g, riv, 9, P('#6cc4e8', '#eaf0f4')); if (col) curve(g, riv, 2.4, '#e0f8fc');
  const tree = (x, y, r, c) => { curve(g, [[x, y], [x, y - r]], r * 0.34, col ? '#8c5c3c' : L); oval(g, x, y - r * 1.5, r + 1.8, r + 1.6, L); oval(g, x, y - r * 1.5, r, r * 0.96, P(c)); if (col) oval(g, x - r * 0.3, y - r * 1.85, r * 0.42, r * 0.34, '#d4f0a0'); };
  const mt = (x, y, w, h, c, top) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.4, y - h * 0.5, x - w * 0.2, y - h); g.lineTo(x + w * 0.2, y - h); g.quadraticCurveTo(x + w * 0.4, y - h * 0.5, x + w, y); g.closePath(); g.fillStyle = P(c); g.fill(); g.strokeStyle = L; g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.moveTo(x - w * 0.42, y - h * 0.62); g.lineTo(x - w * 0.2, y - h); g.lineTo(x + w * 0.2, y - h); g.lineTo(x + w * 0.42, y - h * 0.62); g.lineTo(x + w * 0.16, y - h * 0.72); g.lineTo(x, y - h * 0.56); g.lineTo(x - w * 0.18, y - h * 0.72); g.closePath(); g.fillStyle = P(top, '#ffffff'); g.fill(); g.lineWidth = 1.6; g.stroke(); };
  const hill = (x, y, w, h, c) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - h * 2, x + w, y); g.closePath(); g.fillStyle = P(c); g.fill(); g.strokeStyle = L; g.lineWidth = 2.2; g.stroke(); };
  { const [x, y] = at(0.13, -0.16); mt(x, y, 46, 74, '#e07c5c', '#ffc45c'); mt(x + 66, y + 4, 48, 80, '#84b8e4', '#ffffff'); }
  { const [x, y] = at(0.55, 0.24); hill(x - 22, y - 3, 34, 24, '#78bc5c'); hill(x + 14, y + 4, 40, 28, '#98d068'); }
  { const [x, y] = at(-0.58, 0.2); oval(g, x, y - 18, 29, 25, L); oval(g, x, y - 18, 26, 22.4, P('#e0a8c8')); curve(g, Array.from({ length: 22 }, (_, i) => { const a = i * 0.62, q = 22 - i; return [x + Math.cos(a) * q, y - 18 + Math.sin(a) * q * 0.86]; }), 2.4, L); }
  { const [x, y] = at(-0.2, -0.06); for (const [d, c] of [[-1, '#a4d868'], [1, '#e4f2fc']]) { g.beginPath(); g.ellipse(x + d * 20, y - 6, 26, 15, d * 0.3, 0, TAU); g.fillStyle = P(c); g.fill(); g.strokeStyle = L; g.lineWidth = 2.2; g.stroke(); } oval(g, x, y - 8, 11, 7, L2); oval(g, x, y - 8, 8, 5, P('#84dce0', '#ffffff')); }
  { const [x, y] = at(-0.12, 0.36); g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x, y - 34); g.lineTo(x + 20, y); g.closePath(); g.fillStyle = P('#f8b46c'); g.fill(); g.strokeStyle = L; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x, y - 17); g.lineTo(x + 6, y); g.closePath(); g.fillStyle = col ? '#7c4c3c' : L2; g.fill(); }
  for (const [u, v, r, c] of [[-0.42, -0.42, 9, '#5cac5c'], [-0.34, -0.38, 11, '#6cb85c'], [-0.5, -0.32, 9, '#78c064'], [-0.1, -0.52, 9, '#5cac5c'], [0, -0.48, 11, '#6cb85c'], [-0.26, -0.58, 9, '#78c064'], [0.5, -0.02, 9, '#5cac5c'], [0.6, 0.02, 8, '#78c064'], [0, 0.6, 9, '#6cb85c'], [0.42, 0.54, 10, '#5cac5c'], [0.52, 0.48, 9, '#78c064'], [-0.44, 0.34, 9, '#f0a060'], [0, 0.16, 8, '#6cb85c'], [-0.4, 0, 8, '#5cac5c'], [0.32, -0.6, 8, '#a8d4e4']]) tree(...at(u, v), r, c);
  g.restore();
}
let W0 = null, W1 = null; const paint = (col) => { const c = makeCanvas(N, N), g = c.getContext('2d'); g.translate(C, C); world(g, col); return c; };
// 名前の 札の うしろの 絵: 色の ある 大地の、その 場所の まわり（c17d-names.js）
export function placePic17(g, id, x, y, r) { W1 ||= paint(true); const p = PLACES17D.find((q) => q[2] === id), z = id === 'mt' ? 92 : 58; if (p) g.drawImage(W1, C + p[0] * R + (id === 'mt' ? -20 : 0) - z, C + p[1] * R + 6 - z, z * 2, z * 2, x - r, y - r, r * 2, r * 2); }
let earth = null;
export function earthSheet17(k = 0) {
  if (!earth) { earth = { c: makeCanvas(N, N), k: -1 }; W0 = paint(false); W1 ||= paint(true); } if (earth.k === k) return earth.c; earth.k = k;
  const g = earth.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.translate(C, C);
  { const q = g.createRadialGradient(0, 0, R * 0.92, 0, 0, R * 1.19); q.addColorStop(0, 'rgba(200,226,255,0.75)'); q.addColorStop(0.35, 'rgba(150,190,255,0.34)'); q.addColorStop(1, 'rgba(130,170,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * 1.19, 0, TAU); g.fill(); }
  g.drawImage(W0, -C, -C);
  const t = makeCanvas(N, N), h = t.getContext('2d'); h.translate(C, C); const soft = (x, y, r, i = 0.55) => { const q = h.createRadialGradient(x, y, r * i, x, y, r); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = q; h.beginPath(); h.arc(x, y, r, 0, TAU); h.fill(); };
  for (const [u, v, id] of PLACES17D) soft(u * R, v * R, id === 'mt' ? 74 : 50); if (k > 0) soft(-0.36 * R, 0.5 * R, 60 + k * R * 2.4, 0.8); h.globalCompositeOperation = 'source-in'; h.drawImage(W1, -C, -C); g.drawImage(t, -C, -C);
  if (k > 0 && k < 1) { const r = 60 + k * R * 2.4, a = Math.min(1, k * 6, (1 - k) * 5); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); const q = g.createRadialGradient(-0.36 * R, 0.5 * R, Math.max(1, r * 0.72), -0.36 * R, 0.5 * R, r * 1.06); q.addColorStop(0, 'rgba(255,246,190,0)'); q.addColorStop(0.6, `rgba(255,244,190,${0.8 * a})`); q.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); } // 色の 波の 先
  if (k < 1) for (const [u, v] of PLACES17D) { glow(g, u * R, v * R + 8, 62, 54, '255,206,110', 0.6 * (1 - k)); glow(g, u * R, v * R + 14, 19, 18, '255,226,150', 0.95 * (1 - k)); g.globalAlpha = 1 - k; oval(g, u * R, v * R + 14, 6, 5.6, '#ffb84c'); oval(g, u * R, v * R + 13.6, 3.8, 3.5, '#fffbe0'); g.globalAlpha = 1; }
  // まるみ: 右下の かげ・左上の 光・ふち
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); const s = g.createRadialGradient(-R * 0.42, -R * 0.5, R * 0.5, -R * 0.2, -R * 0.24, R * 1.36); s.addColorStop(0, 'rgba(60,72,150,0)'); s.addColorStop(0.55, 'rgba(60,72,150,0.12)'); s.addColorStop(1, 'rgba(44,48,120,0.62)'); g.fillStyle = s; g.fillRect(-R, -R, R * 2, R * 2); const q = g.createRadialGradient(0, 0, R * 0.86, 0, 0, R); q.addColorStop(0, 'rgba(220,238,255,0)'); q.addColorStop(1, 'rgba(220,238,255,0.7)'); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2); g.restore();
  return earth.c;
}

// ═════ 星の 空・流れる 星 ═════
let sky = null, flow = null;
export function skySheet17() { // くりかえせる 正方形
  if (sky) return sky; const S = 512, g = (sky = makeCanvas(S, S)).getContext('2d'); g.fillStyle = '#1e2a66'; g.fillRect(0, 0, S, S); const wrap = (x, y, r, fn) => { for (const a of [0, -S, S]) for (const b of [0, -S, S]) if (x + a > -r && x + a < S + r && y + b > -r && y + b < S + r) fn(x + a, y + b); };
  for (const [x, y, r, c, k] of [[120, 130, 190, '92,84,190', 0.5], [390, 330, 210, '120,92,190', 0.42], [420, 90, 150, '60,110,190', 0.42], [150, 400, 170, '70,96,190', 0.42], [270, 240, 120, '190,130,190', 0.2]]) wrap(x, y, r, (a, b) => glow(g, a, b, r, r, c, k));
  for (let i = 0; i < 260; i++) { const x = rnd(i, 91) * S, y = rnd(i, 92) * S, r = 0.5 + rnd(i, 93) ** 3 * 1.6; oval(g, x, y, r, r, ['#ffffff', '#ffeec8', '#d4e4ff', '#f0dcff'][i & 3].replace('#', '#') + ['ff', 'c0', '90', 'e0'][(i >> 2) & 3]); }
  for (let i = 0; i < 12; i++) { const x = 20 + rnd(i, 94) * 472, y = 20 + rnd(i, 95) * 472, r = 4 + rnd(i, 96) * 4; glow(g, x, y, r * 2.4, r * 2.4, '255,240,200', 0.6); star(g, x, y, r, '#fff8dc'); } return sky;
}
export function flowSheet17() { // 上（北）から 下へ 流れる 星。しっぽは 北へ
  if (flow) return flow; const S = 512, g = (flow = makeCanvas(S, S)).getContext('2d'); for (let i = 0; i < 13; i++) { const x = 24 + ((i * 197 + 40) % 464), y = 150 + rnd(i, 97) * 340, r = 3.4 + rnd(i, 98) * 4.6, L = r * (12 + rnd(i, 99) * 8), c = ['255,236,170', '190,220,255', '255,206,220'][i % 3], q = g.createLinearGradient(0, y, 0, y - L); q.addColorStop(0, `rgba(${c},0.8)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x - r * 0.62, y); g.lineTo(x, Math.max(2, y - L)); g.lineTo(x + r * 0.62, y); g.fill(); glow(g, x, y, r * 3, r * 3, c, 0.7); star(g, x, y, r * 1.5, '#fffbe4'); } return flow;
}

// ═════ 物語の あと（m.deck17 が 2）: 丘に すわった 船の まわり ═════
//   下の 大地と 流れる 星の かわりに、船の まわりの 丘の 草（hillSheet17。1マス 20ドット）と、先の むこうの 夜の 谷（valleySheet17）。合図 stars17 の 間は、名前の ない 星が ふえて またたく（twinkSheet17）
export const HILLBOX17D = [-9, 2, 40, 51]; let hillS = null, vale = null; const twink = [];
export function hillSheet17() {
  if (hillS) return hillS; const [x0, y0, x1, y1] = HILLBOX17D, U = 20, c = makeCanvas((x1 - x0) * U, (y1 - y0) * U), g = c.getContext('2d'); g.scale(U, U); g.translate(-x0, -y0);
  const cx = X, cy = 27.4, a = 17, b = 18.6; for (const [k, col] of [[1, 'rgba(52,84,108,0.5)'], [0.94, '#2f5a66'], [0.86, '#386a66'], [0.74, '#427864'], [0.6, '#4c8464']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 72; i++) { const q = i / 72 * TAU, r = k + Math.sin(q * 5 + k * 9) * 0.014 + Math.sin(q * 11 + k * 4) * 0.008; g.lineTo(cx + Math.cos(q) * a * r, cy + Math.sin(q) * (Math.sin(q) < 0 ? b - 2.6 : b) * r); } g.fill(); }
  for (let i = 0; i < 60; i++) { const q = rnd(i, 121) * TAU, r = Math.sqrt(rnd(i, 122)) * 0.8; oval(g, cx + Math.cos(q) * a * r, cy + Math.sin(q) * b * r, 1 + rnd(i, 123) * 1.6, 0.6 + rnd(i, 124), i % 2 ? 'rgba(112,176,128,0.16)' : 'rgba(32,64,88,0.18)'); }
  for (let i = 0; i < 9; i++) { hull(g, 1.9 - i * 0.16, 3.4); g.fillStyle = 'rgba(18,28,64,0.07)'; g.fill(); } // 船の 影
  for (let i = 0; i < 260; i++) { const q = rnd(i, 131) * TAU, r = 0.34 + rnd(i, 132) * 0.46, x = cx + Math.cos(q) * a * r, y = cy + Math.sin(q) * b * r, h = 0.3 + rnd(i, 133) * 0.3; for (const d of [-0.12, 0, 0.12]) curve(g, [[x + d * 0.5, y], [x + d * 1.4, y - h * (d ? 0.8 : 1)]], 0.07, i % 3 ? '#6ca878' : '#8cc488'); }
  for (let i = 0; i < 46; i++) { const q = rnd(i, 141) * TAU, r = 0.4 + rnd(i, 142) * 0.4; bloom(g, cx + Math.cos(q) * a * r, cy + Math.sin(q) * b * r, 0.1 + rnd(i, 143) * 0.05, ['#e8f0ff', '#f4dcec', '#d4e4ff'][i % 3]); } return (hillS = c);
}
export function valleySheet17() {
  if (vale) return vale; const w = 1024, h = 640, c = makeCanvas(w, h), g = c.getContext('2d'); glow(g, 512, 300, 500, 200, '150,150,230', 0.5);
  const ridge = (y, amp, sd, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.011 + sd) * amp + Math.sin(x * 0.027 + sd * 2.3) * amp * 0.4 + Math.abs(x / w - 0.5) ** 2 * 90); g.lineTo(w, h); g.fill(); };
  const peak = (x, y, W, H, col, top, lit) => { glow(g, x, y - H, W * 1.1, W * 0.8, lit, 0.4); g.fillStyle = col; g.beginPath(); g.moveTo(x - W, y); g.quadraticCurveTo(x - W * 0.36, y - H * 0.5, x - W * 0.17, y - H); g.lineTo(x + W * 0.17, y - H); g.quadraticCurveTo(x + W * 0.36, y - H * 0.5, x + W, y); g.fill(); g.fillStyle = top; g.beginPath(); g.moveTo(x - W * 0.34, y - H * 0.64); g.lineTo(x - W * 0.17, y - H); g.lineTo(x + W * 0.17, y - H); g.lineTo(x + W * 0.34, y - H * 0.64); g.lineTo(x + W * 0.14, y - H * 0.74); g.lineTo(0 + x, y - H * 0.58); g.lineTo(x - W * 0.16, y - H * 0.74); g.fill(); };
  ridge(250, 16, 0.6, '#4a5698'); peak(330, 330, 170, 196, '#6c4c84', '#ffa860', '255,170,90'); peak(690, 330, 176, 206, '#5674b8', '#e4f0ff', '190,220,255'); ridge(306, 14, 2.1, '#3e5c90'); ridge(350, 12, 4, '#386884');
  for (const [c, k] of [['#5c8cc0', 1], ['#8cb8e4', 0.5]]) { g.fillStyle = c; g.beginPath(); const L = Array.from({ length: 25 }, (_, i) => { const u = i / 24, v = u * u; return [512 + Math.sin(u * 8.4) * (10 + v * 46), 364 + v * 276, (3 + v * 34) * k]; }); for (const [x, y, w2] of L) g.lineTo(x - w2, y); for (const [x, y, w2] of L.reverse()) g.lineTo(x + w2, y); g.fill(); } ridge(452, 10, 1.2, 'rgba(52,104,112,0.72)');
  for (const [x, y, n] of [[404, 388, 6], [628, 402, 5], [250, 420, 4], [786, 424, 4], [560, 356, 3]]) for (let i = 0; i < n; i++) { const a = x + (rnd(i + x, 151) - 0.5) * 70, b = y + (rnd(i + x, 152) - 0.5) * 26; glow(g, a, b, 17, 15, '255,190,100', 0.75); oval(g, a, b, 3, 2.8, '#ffe4a4'); } // 野営地や 村の 明かり
  g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.16, '#000'); q.addColorStop(0.84, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); return (vale = c);
}
export function twinkSheet17(n) { if (twink[n]) return twink[n]; const S = 512, g = (twink[n] = makeCanvas(S, S)).getContext('2d'); for (let i = 0; i < 46; i++) { const x = 16 + rnd(i, 161 + n) * 480, y = 16 + rnd(i, 171 + n) * 480, r = 2.6 + rnd(i, 181 + n) ** 2 * 6; glow(g, x, y, r * 2.4, r * 2.4, ['255,240,200', '200,224,255', '255,214,232'][i % 3], 0.8); star(g, x, y, r, '#fffdf0'); } return twink[n]; }
// 2まいが かわるがわる（1.6秒で 1回）。4秒の はじめと おわりは ゆっくり
export const twinkAt17 = (f, n) => { const t = since(f, 'stars17'); return t < 0 ? 0 : soft(t / 0.8) * (0.62 + 0.38 * Math.sin(t * TAU / 1.6 + n * Math.PI)); };

// ═════ 2.5D ═════
const NN = [0, Math.sin(55 * Math.PI / 180), Math.cos(55 * Math.PI / 180)], UPV = [0, NN[2], -NN[1]]; // カメラの 方・画面の 上（field3d.js の PITCH）
const EARTH = { x: X, y: -14.8, z: -6.2 }, SPEED = 1.5; // 谷の けしきの まん中（せかい）。丸い 大地は earthView17
const clock = (f) => (f.game?.sky?.now?.() ?? f.time ?? 0) / 1000;
export class Deck3D {
  constructor(THREE) { this.THREE = THREE; }
  build(f, group, materials) {
    const { THREE } = this, tx = (c, rep) => { const x = new THREE.CanvasTexture(c); x.magFilter = x.minFilter = 1006; x.generateMipmaps = false; x.colorSpace = THREE.SRGBColorSpace; if (rep) x.wrapS = x.wrapT = 1000; return x; };
    const quad = (pos, uv, map, order, alpha = true) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const mat = new THREE.MeshBasicMaterial({ map, transparent: alpha, depthWrite: false, fog: false }), me = new THREE.Mesh(g, mat); me.renderOrder = order; me.frustumCulled = false; group.add(me); materials.push(mat); return me; };
    const face = (cx, cy, cz, a, b = a) => [[-1, 1], [-1, -1], [1, -1], [1, 1]].map(([s, t]) => [cx + s * a, cy + UPV[1] * t * b, cz + UPV[2] * t * b]), UV = [0, 1, 0, 0, 1, 0, 1, 1];
    quad(face(X, -52, -14, 90), [0, 6, 0, 0, 6, 0, 6, 6], tx(skySheet17(), true), -9, false);
    if ((this.hill = f.map.deck17 === 2)) { quad(face(EARTH.x, EARTH.y + 1.4 - UPV[1] * 2.1, EARTH.z - UPV[2] * 2.1, 17, 10.6), UV, tx(valleySheet17()), -8); const [a, b, c, d] = HILLBOX17D; quad([[a, -3, b], [a, -3, d], [c, -3, d], [c, -3, b]], UV, tx(hillSheet17()), -7); this.tw = [0, 1].map((n) => { const m = quad(face(X, -51.9 + n * 0.05, -14, 60), [0, 6, 0, 0, 6, 0, 6, 6], tx(twinkSheet17(n), true), -8.5); m.visible = false; return m; }); }
    else {
      this.et = tx(earthSheet17(0)); this.em = quad(face(0, 0, 0, C / R), UV, this.et, -8); this.size = '';
      this.fl = tx(flowSheet17(), true); const A = 48, q = A * 2 / 16; quad([[X - A, -3, 24 - A], [X - A, -3, 24 + A], [X + A, -3, 24 + A], [X + A, -3, 24 - A]], [0, q, 0, 0, q, 0, q, q], this.fl, -7);
    }
    const [x0, y0, x1, y1] = BOX17D; quad([[x0, 0.004, y0], [x0, 0.004, y1], [x1, 0.004, y1], [x1, 0.004, y0]], UV, tx(deckSheet17()), -6);
    const flat = ([a, b, c, d], y) => [[a, y, b], [a, y, d], [c, y, d], [c, y, b]]; this.mt = tx(mossSheet17(0)); quad(flat(MOSS17D, 0.006), UV, this.mt, -5); this.st = { land: 0, moss: 0 };
    const hid = (me) => { me.visible = false; return me; }; this.warm = hid(quad(flat([X - 9, 14, X + 9, 38], 0.007), UV, tx(warmSheet17()), -4)); this.lamp = hid(quad(flat(BOX17D, 0.008), UV, tx(lampSheet17()), -3)); this.to = -1; this.update(f);
  }
  update(f) {
    if (!this.mt) return; const size = `${innerWidth}x${innerHeight}`;
    if (this.em && this.size !== size) { // 画面の 所 → せかいの 所（ずっと 下に あるので、歩くと ゆっくり ずれる）
      this.size = size; const v = earthView17(true, innerWidth, innerHeight), dist = viewHalf(innerWidth, innerHeight) / HALFTAN, k = (dist + DEEP17) / dist; this.em.scale.setScalar(v.r * k);
      this.em.position.set(v.look.x + v.x * k, UPV[1] * v.y * k - NN[1] * DEEP17, v.look.y + UPV[2] * v.y * k - NN[2] * DEEP17);
    }
    if (this.fl) this.fl.offset.y = (clock(f) * SPEED / 16) % 1; if (this.tw) this.tw.forEach((m, n) => { const a = twinkAt17(f, n); m.visible = a > 0; m.material.opacity = a; }); const s = deckState17(f), o = this.st;
    if (this.et && s.land !== o.land) { earthSheet17(o.land = s.land); this.et.needsUpdate = true; } if (s.moss !== o.moss) { mossSheet17(o.moss = s.moss); this.mt.needsUpdate = true; }
    this.warm.visible = this.lamp.visible = s.lamp > 0; if (s.lamp > 0) this.warm.material.opacity = s.lamp;
    const to = lampTo17(s.lamp); if (to !== this.to) { this.to = to; const g = this.lamp.geometry, p = g.attributes.position, u = g.attributes.uv, v = 1 - (to - BOX17D[1]) / (BOX17D[3] - BOX17D[1]); for (const i of [1, 2]) { p.setZ(i, to); u.setY(i, v); } p.needsUpdate = u.needsUpdate = true; }
  }
}
// ═════ 2D ═════
export function deck2D(f, ctx, camX, camY, vw, vh, TS) {
  const tile = (c, S, ox, oy) => { for (let x = -(((ox % S) + S) % S); x < vw; x += S) for (let y = -(((oy % S) + S) % S); y < vh; y += S) ctx.drawImage(c, x, y, S, S); }, [x0, y0, x1, y1] = BOX17D; ctx.imageSmoothingEnabled = true;
  tile(skySheet17(), 256, camX * 0.3, camY * 0.3); const st = deckState17(f), hill = f.map.deck17 === 2; if (hill) { for (const n of [0, 1]) { const a = twinkAt17(f, n); if (a > 0) { ctx.globalAlpha = a; tile(twinkSheet17(n), 256, camX * 0.3, camY * 0.3); ctx.globalAlpha = 1; } } const [a, b, c, d] = HILLBOX17D; ctx.drawImage(valleySheet17(), (X - 11) * TS - camX, (9.4 * TS - camY) * 0.8 - 2.4 * TS, 22 * TS, 13.75 * TS); ctx.drawImage(hillSheet17(), a * TS - camX, b * TS - camY, (c - a) * TS, (d - b) * TS); }
  else { const v = earthView17(false, vw, vh), S = v.r * TS * C / R, ox = vw / 2 + v.x * TS + (v.look.x * TS - camX - vw / 2) * 0.5, oy = vh / 2 - v.y * TS + ((v.look.y - 0.5) * TS - camY - vh / 2) * 0.5; ctx.drawImage(earthSheet17(st.land), ox - S, oy - S, S * 2, S * 2); }
  if (!hill) tile(flowSheet17(), 256, camX, camY - clock(f) * SPEED * TS); ctx.drawImage(deckSheet17(), x0 * TS - camX, y0 * TS - camY, (x1 - x0) * TS, (y1 - y0) * TS);
  { const [a, b, c, d] = MOSS17D; ctx.drawImage(mossSheet17(st.moss), a * TS - camX, b * TS - camY, (c - a) * TS, (d - b) * TS); }
  if (st.lamp > 0) { ctx.globalAlpha = st.lamp; ctx.drawImage(warmSheet17(), (X - 9) * TS - camX, 14 * TS - camY, 18 * TS, 24 * TS); ctx.globalAlpha = 1; const h = lampTo17(st.lamp) - y0; if (h > 0) ctx.drawImage(lampSheet17(), 0, 0, (x1 - x0) * U17D, h * U17D, x0 * TS - camX, y0 * TS - camY, (x1 - x0) * TS, h * TS); }
  ctx.imageSmoothingEnabled = false;
}
