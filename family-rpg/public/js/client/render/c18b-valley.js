// 第6部 第1章 第2幕（土地の 係）: 宙づりの 船団の 谷。底の 見えない 深さと、つり上がり・つり下がりの うごき（2D と 2.5D で 同じ 絵）※ ネタバレ注意
//   valley18(p) … 谷の 絵 1まい（c18-ground.js から。マスの すき間ごとに、北 ＝ 明るい 霧 → 南 ＝ 暗い 青）。下の 方の 小さな 船の かげ・横へ 流れる 霧 2まい・つられた 船の かげ。1秒に 8回だけ かきなおす（720×680）
//   rise18(f) … 船ごとの いまの 高さ（1〜6。かごの 荷が かわると、1.4秒 かけて うごく）／ropes18 … 甲板の 四すみから まっすぐ 上へ のびる 太い 綱（うごく 間は 綱の 目が 流れる）
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { SHIPS18B } from '../../shared/maps/c18b-rows.js';
import { C18B_MAP } from '../../shared/maps/c18b-flags.js';
const R = (i, s) => hash2(i, s, 1931), TAU = Math.PI * 2, cl = (v) => Math.max(0, Math.min(1, v)), ez = (v) => { const u = cl(v); return u * u * (3 - 2 * u); }, Z = 10, MOVE = 1400;
export const floor18 = (id) => [C18B_MAP.r1, C18B_MAP.r2, C18B_MAP.r3].indexOf(id);
export function rise18(f) {
  const n = floor18(f.map?.id), l = SHIPS18B[n]; if (!l) return []; const M = f.rise18?.id === f.map.id ? f.rise18 : (f.rise18 = { id: f.map.id, l: [] });
  return l.map((s, i) => { let h = s.lv; if (s.pair) { h = s.lv[0]; for (let k = 1; k < 4; k++) if (f.hasFlag(`@sc${s.pair}:${k}`)) h = s.lv[k]; } const q = (M.l[i] ||= { a: h, b: h, t: -1e9 }), v = q.a + (q.b - q.a) * ez((f.time - q.t) / MOVE); if (q.b !== h) Object.assign(q, { a: v, b: h, t: f.time }); return v; });
}
const soft = (r, c, a) => { const v = makeCanvas(64, 64), g = v.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(r, `rgba(${c},${a * 0.8})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return v; };
const RAMP = [[190, 208, 213], [150, 175, 187], [104, 134, 153], [62, 91, 115], [32, 54, 79]], ramp = (u) => { const v = cl(u) * 4, i = Math.min(3, Math.floor(v)), t = v - i; return RAMP[i].map((c, k) => Math.round(c + (RAMP[i + 1][k] - c) * t)); };
// 下の 方の 船: 南がわから 見た 小さな かげと、上へ のびる 綱
function farShip(g, x, y, z, a) { g.save(); g.translate(x, y); g.scale(z, z); g.globalAlpha = a; g.strokeStyle = g.fillStyle = '#152840'; g.lineWidth = 0.9; for (const u of [-13, 13]) { const q = g.createLinearGradient(0, -4, 0, -58); q.addColorStop(0, 'rgba(21,40,64,1)'); q.addColorStop(1, 'rgba(21,40,64,0)'); g.strokeStyle = q; g.beginPath(); g.moveTo(u, -4); g.lineTo(u, -58); g.stroke(); } g.beginPath(); g.moveTo(-20, -6); g.quadraticCurveTo(0, -1, 21, -8); g.quadraticCurveTo(18, 6, 8, 8); g.lineTo(-9, 8); g.quadraticCurveTo(-18, 5, -20, -6); g.fill(); g.fillRect(-1, -15, 2, 12); g.restore(); }
export function valley18(p) {
  const w = p.w, h = p.h, o = p.pad || 0, W = w * Z, H = h * Z, c = makeCanvas(W, H), g = c.getContext('2d'), fog = (x, y) => y < 0 || y >= h || x < 0 || x >= w || p.mask[y][x] === '~', U = new Float32Array(w * h);
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { let a = 1, b = 1; while (a < 16 && y - a >= 0 && fog(x, y - a)) a++; while (b < 16 && y + b < h && fog(x, y + b)) b++; if (y - a < 0) a = Math.max(a, 5 + y * 0.3); if (y + b >= h) b = Math.max(b, 4); U[y * w + x] = fog(x, y) ? a / (a + b) : -1; }
  const at = (x, y) => { let s = 0, n = 0; for (let j = -1; j < 2; j++) for (let i = -4; i < 5; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const v = U[Y * w + X], k = (5 - Math.abs(i)) * (j ? 0.6 : 1); if (v >= 0) { s += v * k; n += k; } } return n ? s / n : 0.5; };
  const low = makeCanvas(w, h), lg = low.getContext('2d'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, q, b] = ramp(at(x, y) * 1.12 - 0.06 + (y / h - 0.5) * 0.24); lg.fillStyle = `rgb(${r},${q},${b})`; lg.fillRect(x, y, 1, 1); }
  const base = makeCanvas(W, H), bg = base.getContext('2d'); bg.imageSmoothingEnabled = true; bg.drawImage(low, 0, 0, W, H);
  // 下の 船の 場所: 広い すき間を さがす
  const far = []; for (let i = 0; i < 900 && far.length < 6; i++) { const x = o + 4 + Math.floor(R(i, p.n + 3) * (w - o * 2 - 8)), y = o + 4 + Math.floor(R(i, p.n + 9) * (h - o * 2 - 4)); let ok = far.every(([a, b]) => Math.hypot(a - x, (b - y) * 1.2) > 8.5); for (let j = -2; j < 2 && ok; j++) for (let k = -2; k < 3; k++) if (!fog(x + k, y + j)) { ok = false; break; } if (ok) far.push([x, y, 0.72 + R(i, 5) * 0.36]); } c.far = far.map(([x, y]) => [x - o, y - o]);
  const strip = (s, a, r0) => { const v = makeCanvas(W, H), q = v.getContext('2d'), b = soft(0.2, '214,228,232', a); for (let i = 0; i < 54; i++) { const x = R(i, s) * W, y = R(i, s + 1) * H, r = (r0 + R(i, s + 2) * r0) * Z; for (const o of [-W, 0, W]) q.drawImage(b, x + o - r, y - r * 0.26, r * 2, r * 0.52); } return v; };
  const m1 = strip(21, 0.2, 4), m2 = strip(31, 0.26, 6), sh = soft(0.55, '10,20,36', 1), mask = makeCanvas(W, H), mg = mask.getContext('2d'); mg.fillStyle = '#000'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (fog(x, y)) mg.fillRect(x * Z, y * Z, Z, Z);
  const S = SHIPS18B[p.n]; let last = -1e9; c.pr = Z;
  c.live = (f) => {
    if (f && Math.abs(f.time - last) < 125) return false; const t = (f?.time || 0) / 1000; last = f?.time ?? 0; const hs = f ? rise18(f) : S.map(() => 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(base, 0, 0);
    far.forEach(([x, y, z], i) => farShip(g, (x + 0.5 + Math.sin(t * 0.33 + i * 2) * 0.25) * Z, (y + Math.sin(t * 0.47 + i) * 0.12) * Z, z, 0.66)); g.globalAlpha = 1; const d1 = (t * 3.4) % W, d2 = W - ((t * 5.6) % W); g.drawImage(m1, d1, 0); g.drawImage(m1, d1 - W, 0);
    S.forEach((s, i) => { const v = hs[i] ?? 2, rx = (s.rx * (1.08 - v * 0.06)) * Z, ry = rx * 0.34; g.globalAlpha = 0.62 - v * 0.07; g.drawImage(sh, (s.x + o + 0.5) * Z - rx * 1.2, (s.y + o + s.ry + 1.4 + v * 0.9) * Z - ry * 0.8, rx * 2.4, ry * 2.4); }); g.globalAlpha = 1; // 高い 船ほど、かげは 遠く・小さく・うすい
    g.drawImage(m2, d2, 0); g.drawImage(m2, d2 - W, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'source-over'; return true;
  };
  c.live(null); last = -1e9; return [c];
}
// 甲板と 船べりの 明るさ: 下の 船（1・2）は 青く 暗く、上の 船（4〜6）は 明るい 日の 色。tone18 … { lv, cells: [[x, y]…]（左上からの マス）, w, h }
const TONE = [null, ['16,30,56', 0.46], ['20,36,62', 0.26], null, ['255,236,196', 0.12], ['255,238,200', 0.2], ['255,240,206', 0.27]];
export function tone18(p) { const k = 8, c = makeCanvas(p.w * k, p.h * k), g = c.getContext('2d'), q = TONE[p.lv]; if (q) { g.fillStyle = `rgba(${q[0]},${q[1]})`; for (const [x, y] of p.cells) g.fillRect(x * k, y * k, k, k); } c.pr = k; return [c]; }
// 夜の 暗さ（field.js の 夜の 色 rgba(12,18,60,na) と 同じ。綱・荷は 夜の 色の 後に かくので、自分で 暗く する）
const dims = new Map(); export function dim18(c, na) { const n = Math.round(cl(na) * 10); if (!n) return c; let l = dims.get(c); if (!l) dims.set(c, l = []); if (l[n]) return l[n]; const v = l[n] = makeCanvas(c.width, c.height), g = v.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(12,18,60,${n / 10})`; g.fillRect(0, 0, c.width, c.height); return v; }
export const dimCol18 = (hex, na) => `rgb(${[12, 18, 60].map((q, i) => Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * (1 - na) + q * na)).join()})`;
// 綱の 後ろに 人（自分・家族・場面の 人）が いる 間は、綱を うすく する（人が かくれない）。近いほど うすい
const behind18 = (f, x, y) => { let v = 1; for (const q of [f.me, ...(f.others?.values() || []), ...(f.actors?.values() || [])]) if (y > q.y - 0.4 && !(q === f.me && f.hideMe)) v = Math.min(v, 0.3 + 0.7 * ez((Math.abs(q.x - x) - 0.7) / 0.6)); return v; };
let twist = null; const TW = 24, TH = 32;
const ropeArt = () => { if (twist) return twist; const c = (twist = makeCanvas(TW, TH * 2)), g = c.getContext('2d'); g.fillStyle = '#3f2e1b'; g.fillRect(0, 0, TW, TH * 2); g.save(); g.beginPath(); g.rect(3, 0, TW - 6, TH * 2); g.clip(); g.fillStyle = '#b4915c'; g.fillRect(0, 0, TW, TH * 2); g.lineCap = 'butt'; for (let y = -TH; y < TH * 3; y += 16) { g.strokeStyle = '#5c4426'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y + 15); g.quadraticCurveTo(12, y + 10, 24, y); g.stroke(); g.strokeStyle = '#e4c890'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(2, y + 9.4); g.quadraticCurveTo(9, y + 6.6, 14, y + 2.6); g.stroke(); } const q = g.createLinearGradient(3, 0, TW - 3, 0); q.addColorStop(0, 'rgba(255,240,200,0.14)'); q.addColorStop(0.5, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(30,18,10,0.5)'); g.fillStyle = q; g.fillRect(0, 0, TW, TH * 2); g.restore(); return c; };
export const anchors18 = (s) => { const dx = s.rx - 1.6, dy = s.ry * Math.sqrt(1 - (dx / s.rx) ** 2); return [[-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy]].map(([a, b]) => [s.x + 0.5 + a, s.y + 0.5 + b]); };
// 綱の すぐ 後ろに 調べる 物・人が いるか（その 列の y。いなければ 0）: 近くへ 来たら、綱を うすく して 印を かくさない
const behind = new Map(); function things18(f, x, y) { const k = `${f.map.id}:${x}:${y}`; if (!behind.has(k)) { const l = [...(f.map.actions || []), ...(f.map.npcs || []), ...(f.map.chests || [])].filter((q) => Math.abs(q.x + 0.5 - x) < 1.2 && q.y < y && q.y > y - 12).sort((a, b) => b.y - a.y); behind.set(k, l.length ? l[0].y + 0.5 : 0); } return behind.get(k); }
export function ropes18(f, ctx, P) {
  const n = floor18(f.map?.id); if (n < 0) return; const hs = rise18(f), na = f.nightAlpha?.() || 0, A = dim18(ropeArt(), na), op = ctx.globalAlpha, L = []; SHIPS18B[n].forEach((s, i) => { for (const [x, y] of anchors18(s)) L.push([x, y, hs[i]]); }); L.sort((a, b) => a[1] - b[1]);
  for (const [x, y, v] of L) { const p = P(x, y), k = p.k, w = 0.4 * k; if (p.x < -w || p.x > f.vw + w || p.y < 0 || p.y > f.vh + 26 * k) continue; const near = things18(f, x, y), over = Math.min(behind18(f, x, y), near ? 0.14 + 0.86 * ez((Math.hypot(near - f.me.y, x - f.me.x) - 3) / 3) : 1), sh = (w / TW) * TH, off = ((v * 1.3 * k) % sh + sh) % sh; // ひっぱり上げると、綱の 目が 上へ 流れる
    ctx.fillStyle = `rgba(18,14,14,${0.3 * over})`; ctx.beginPath(); ctx.ellipse(p.x + k * 0.1, p.y + k * 0.06, k * 0.5, k * 0.24, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.rect(p.x - w, -4, w * 2, p.y + 4); ctx.clip();
    for (let Y = p.y - off; Y > -sh; Y -= sh) { ctx.globalAlpha = op * over * Math.max(0.42, 1 - (p.y - Y) / (15 * k)); ctx.drawImage(A, 0, 0, TW, TH, p.x - w / 2, Y, w, sh + 0.6); if (Y - sh < -sh) break; } ctx.restore();
    ctx.globalAlpha = op * over; for (const [q, c] of [[0.24, '#33271a'], [0.17, '#c09c64']]) { ctx.strokeStyle = dimCol18(c, na); ctx.lineWidth = Math.max(1, k * q); for (const d of [0, 0.2, 0.4]) { ctx.beginPath(); ctx.ellipse(p.x, p.y - d * k, k * 0.3, k * 0.1, 0, 0, TAU); ctx.stroke(); } } } // むすび目
  ctx.globalAlpha = op;
}
