// 第5部 第3章 第2幕（第159回 物語の 係）: 光と 空。field.js の drawWeather から、2D と 2.5D で おなじ 物を 上に かさねる
//   ・ゆりかごの 間（map.cradles17）… くらい 間。ゆりかごの 灯り（ご先祖当ての あと、1023ぜんぶ）・一番 奥の 1024番の 小さな 灯り。役者 dark17（まっ暗）・lit17（足もとの 灯りが 奥へ 走る）・bed17（1024番が ともる）
//   ・船の 庭（map.sky17: [南の y, 北の y]）… 北へ 行くと、うその 夜空と 二つの 月が 見える。役者 white17 で、空だけが 白く なる
//   ・昔の 海岸（map.past17）… 青い うすい 色・はしが けむる
//   ・鉄の 森 … 役者 open17（天井が われて 明るい）・white17（白い 空の 大きな 絵）。第2幕の あとは、上から 白い 光（maps/c17b-names.js の white17。ほかの 土地は 第3幕の 旗が 開いて いる 時だけ）
// 点めつは しない（どれも ゆっくり 変わる）。白は まぶしすぎない ように 少し 灰色・あたたかい 白
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { CRADLES17B, HALL_POS17B as P0, HALL_ROWS17B } from '../../shared/maps/c17b-rows.js';
import { stud17 } from './tiles-c17b.js';
import { C17B } from '../../shared/maps/c17b-flags.js';
import { white17 } from '../../shared/maps/c17b-names.js';

const WHITE = '236,238,234', TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };
const arts = new Map();
const pool = (c) => { if (!arts.has(c)) { const a = makeCanvas(64, 64), g = a.getContext('2d'), z = g.createRadialGradient(32, 32, 1, 32, 32, 32); z.addColorStop(0, `rgba(${c},1)`); z.addColorStop(0.4, `rgba(${c},0.5)`); z.addColorStop(1, `rgba(${c},0)`); g.fillStyle = z; g.fillRect(0, 0, 64, 64); arts.set(c, a); } return arts.get(c); };
// 役者が 出てからの 時間（びょう）。いない 時は -1
function since(f, id) { const m = (f.b17 ||= new Map()); if (!f.actors?.has?.(id)) { m.delete(id); return -1; } const t = f.clock17 ?? performance.now(); if (!m.has(id)) m.set(id, t); return (t - m.get(id)) / 1000; } // 時計は 本当の 時間（台本の 待つ 時間と おなじ。f.time は おそい 画面で おくれる）
// 灯りが 走る 道: 通り道の かどを むすぶ 線の 上に、2.6マスごと
const WAY = (() => { const R = [...P0.run].reverse(), l = []; let n = 0; for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], L = Math.hypot(b.x - a.x, b.y - a.y); for (let d = n; d < L; d += 2.6) l.push({ x: a.x + 0.5 + ((b.x - a.x) * d) / L, y: a.y + 0.5 + ((b.y - a.y) * d) / L, d: 0 }); n = 0; } let s = 0; l.forEach((q, i) => { if (i) s += Math.hypot(q.x - l[i - 1].x, q.y - l[i - 1].y); q.d = s; }); return l; })();

// 足もとの 灯りの 玉（床の 絵 AISLE の はし。tiles-c17b.js の stud17）と、灯りが 走って くる 順（d）
const STUDS = (() => { const R = HALL_ROWS17B, soft = (x, y) => 'ocs'.includes(R[y]?.[x] || '?'), l = []; R.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === 'a' && stud17(x, y, soft)) { let q = WAY[0], b = 1e9; for (const w of WAY) { const d = (w.x - x) ** 2 + (w.y - y) ** 2; if (d < b) { b = d; q = w; } } l.push({ x: x + 0.5, y: y + 0.48, d: q.d }); } }); return l; })();
// 上から ぱらぱら 落ちて くる 土: 1つの 場所で 3びょうごと。いつも 主人公から 2マス いじょう はなれた 所に、小さく（大きな 岩は 落とさない）
function falling(f, g, P, q) {
  g.globalCompositeOperation = 'source-over'; const N = q < 0.7 ? 3 : 6;
  for (let i = 0; i < N; i++) {
    const T = f.time / 1000 / 3 + i / N, n = Math.floor(T), u = T - n, a = hash2(i, n, 1741) * TAU, r = 2.4 + hash2(i, n, 1742) * 4, x = Math.floor(f.me.x) + Math.cos(a) * r, y = Math.floor(f.me.y) - 1 + Math.sin(a) * r, p = P(x, y), k = p.k; if (Math.hypot(x - f.me.x, y - f.me.y) < 2) continue;
    const t = clamp(u / 0.4), h = (1 - t * t) * 7 * k, e = clamp((u - 0.4) / 0.45);
    if (t < 1) { g.globalAlpha = 0.3 * t; g.fillStyle = '#141c24'; g.beginPath(); g.ellipse(p.x, p.y, k * 0.2, k * 0.09, 0, 0, TAU); g.fill(); g.globalAlpha = Math.min(1, u * 14); for (let j = 0; j < 4; j++) { const s = k * (0.25 - j * 0.045), X = p.x + (hash2(i, j, 1743) - 0.5) * k * 0.6, Y = p.y - h - j * k * 0.5; g.fillStyle = j === 3 ? '#8cb06c' : '#6c5444'; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill(); g.fillStyle = j === 3 ? '#b4d08c' : '#a08264'; g.beginPath(); g.arc(X - s * 0.2, Y - s * 0.24, s * 0.62, 0, TAU); g.fill(); } }
    else if (e < 1) { g.globalAlpha = 0.34 * (1 - e); g.fillStyle = '#b8a488'; for (const d of [-1, 0, 1]) { g.beginPath(); g.ellipse(p.x + d * k * (0.2 + e * 0.4), p.y - k * (0.05 + e * 0.16), k * (0.16 + e * 0.2), k * (0.1 + e * 0.1), 0, 0, TAU); g.fill(); } }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
}
function hall(f, g, P, W, H) {
  const dark = since(f, 'dark17'), lit = since(f, 'lit17'), bed = since(f, 'bed17'), on = f.hasFlag(C17B.guess), last = f.hasFlag(C17B.last), open = f.hasFlag(C17B.found) || lit >= 0, q = f.skyFx?.quality ?? 1;
  const A = dark < 0 ? 0.36 : lit < 0 ? 0.93 : 0.93 - 0.57 * ease(lit / 2.6), me = P(f.me.x, f.me.y - 0.5), z = g.createRadialGradient(me.x, me.y, me.k * 0.6, me.x, me.y, me.k * 5); z.addColorStop(0, `rgba(8,16,24,${(A * 0.45).toFixed(3)})`); z.addColorStop(1, `rgba(8,16,24,${A.toFixed(3)})`); g.fillStyle = z; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  const spot = (x, y, r, a, c) => { const p = P(x, y), s = r * p.k; if (p.x + s < 0 || p.x - s > W || p.y + s < 0 || p.y - s > H) return; g.globalAlpha = a; g.drawImage(pool(c), p.x - s, p.y - s * 0.62, s * 2, s * 1.24); };
  if (open) for (const w of WAY) { const a = lit < 0 ? 1 : clamp((lit * 26 - w.d + 3) / 4); if (a > 0) spot(w.x, w.y, 2.4, 0.2 * a, '255,190,110'); }
  const out = f.hasFlag(C17B.wake) && !f.hasFlag(C17B.act2); // 出口まで 走る: 灯りの 明るい 所が、出口（南）へ ゆっくり 流れて 道を おしえる
  if (open) for (const w of STUDS) { const a = lit < 0 ? 1 : clamp((lit * 26 - w.d + 3) / 3), k = out ? 0.5 + 0.5 * (0.5 + 0.5 * Math.cos((w.d / 14 + f.time / 1500) * TAU)) ** 2 : 0.8; if (a > 0) spot(w.x, w.y, out ? 1 : 0.8, k * a, '255,206,130'); }
  if (on) { // 1つずつの 小さな 灯り。画面に 入る 物だけ（主人公に 近い 列から）。力の 弱い 機械では へらす
    const w = W / me.k / 2 + 1.5, up = me.y / me.k * 1.5 + 2, dn = (H - me.y) / me.k + 1, max = Math.round(110 * Math.max(0.4, q)), l = CRADLES17B.filter((c) => Math.abs(c.x - f.me.x) < w * (c.y < f.me.y ? 1.4 : 1) && c.y > f.me.y - up && c.y < f.me.y + dn); if (l.length > max) l.sort((a, b) => Math.abs(a.y - f.me.y) - Math.abs(b.y - f.me.y));
    for (const c of l.slice(0, max)) spot(c.x + 0.5, c.y + 0.42, 1.15, 0.62 + 0.06 * Math.sin(f.time / 900 + c.x * 1.7 + c.y), '255,204,120');
  }
  if (out) falling(f, g, P, q);
  const b = bed >= 0 ? ease(bed / 2.4) : last ? 1 : 0; if (b > 0) spot(P0.last.x + 0.5, P0.last.y + 0.5, 1.2 + b * 1.2, b * 0.5, '255,210,130');
}

// ───── 庭の うその 空 ─────
const SW = 256, SH = 104, Z = 3, skies = {};
function skyArt() {
  if (skies.night) return skies.night; const c = (skies.night = makeCanvas(SW * Z, SH * Z)), x = c.getContext('2d'); x.scale(Z, Z);
  const g = x.createLinearGradient(0, 0, 0, SH); for (const [a, k] of [[0, '#120f3c'], [0.4, '#2a2468'], [0.72, '#5c4494'], [0.9, '#9a74b8'], [1, '#c8a4cc']]) g.addColorStop(a, k); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
  for (let i = 0; i < 150; i++) { const a = hash2(i, 1, 1702) * SW, b = hash2(i, 2, 1702) ** 1.3 * SH * 0.86, r = hash2(i, 3, 1702); x.fillStyle = `rgba(255,${240 - r * 30 | 0},${230 - r * 20 | 0},${(0.35 + r * 0.6).toFixed(2)})`; x.beginPath(); x.arc(a, b, 0.3 + r * 0.5, 0, TAU); x.fill(); }
  for (const [a, b, r, k, l] of [[84, 34, 13, '#f8e8c8', '#e0c498'], [164, 26, 8, '#c8dcf4', '#98b4dc']]) { const h = x.createRadialGradient(a, b, r * 0.7, a, b, r * 3); h.addColorStop(0, 'rgba(255,240,220,0.4)'); h.addColorStop(1, 'rgba(255,240,220,0)'); x.fillStyle = h; x.fillRect(a - 60, b - 60, 120, 120); x.fillStyle = k; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.save(); x.clip(); x.fillStyle = l; for (const [u, v, w] of [[-0.35, 0.1, 0.26], [0.3, -0.35, 0.2], [0.2, 0.45, 0.3]]) { x.beginPath(); x.arc(a + u * r, b + v * r, w * r, 0, TAU); x.fill(); } x.restore(); }
  hills(x, ['#6c549c', '#4c4484', '#343468']); return c;
}
// 近くへ 行くほど 見えて くる、はって ある 空の つぎ目・金の びょう・めくれた かど
function seamArt() {
  if (skies.seam) return skies.seam; const c = (skies.seam = makeCanvas(SW * Z, SH * Z)), x = c.getContext('2d'); x.scale(Z, Z); const L = [32, 68, 102, 136, 172, 206, 236];
  for (const a of L) { x.fillStyle = 'rgba(12,8,40,0.5)'; x.fillRect(a, 0, 0.8, SH - 12); x.fillStyle = 'rgba(190,176,246,0.4)'; x.fillRect(a + 0.8, 0, 0.5, SH - 12); } x.fillStyle = 'rgba(12,8,40,0.42)'; x.fillRect(0, 46, SW, 0.8); x.fillStyle = 'rgba(190,176,246,0.34)'; x.fillRect(0, 46.8, SW, 0.5);
  for (const a of L) for (const b of [43, 50.4]) for (const d of [-3, 4]) { x.fillStyle = '#5c4430'; x.beginPath(); x.arc(a + d + 0.3, b + 0.4, 1.1, 0, TAU); x.fill(); x.fillStyle = '#ffe4a0'; x.beginPath(); x.arc(a + d, b, 0.95, 0, TAU); x.fill(); }
  for (const [a, d] of [[103.4, 1], [205.4, -1]]) { x.fillStyle = '#b07858'; x.beginPath(); x.moveTo(a, 47.4); x.lineTo(a + d * 13, 47.4); x.lineTo(a, 60); x.fill(); x.fillStyle = 'rgba(12,8,40,0.4)'; x.beginPath(); x.moveTo(a + d * 13, 47.4); x.lineTo(a, 60); x.lineTo(a + d * 11, 60.6); x.fill(); x.fillStyle = '#d8d0ea'; x.beginPath(); x.moveTo(a + d * 13, 47.4); x.lineTo(a, 60); x.lineTo(a + d * 9.4, 58); x.fill(); }
  return c;
}
function whiteArt() { if (skies.white) return skies.white; const c = (skies.white = makeCanvas(SW * Z, SH * Z)), x = c.getContext('2d'); x.scale(Z, Z); x.fillStyle = `rgb(${WHITE})`; x.fillRect(0, 0, SW, SH); hills(x, ['#d4d8d8', '#bcc4c8', '#9ca8b0']); return c; }
// はるかな 草の 丘。下は とけて 消える
function hills(x, C) { C.forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.moveTo(-4, SH); for (let a = -4; a <= SW + 4; a += 2) x.lineTo(a, SH - 18 + i * 5 - Math.sin(a / (23 - i * 4) + i * 2) * 3 - Math.sin(a / 51 + i) * 4); x.lineTo(SW + 4, SH); x.fill(); }); x.globalCompositeOperation = 'destination-out'; const m = x.createLinearGradient(0, SH - 9, 0, SH); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = m; x.fillRect(0, SH - 9, SW, 10); }
// 空の 帯: 画面の 上から おりて くる。人の 頭・となりを 歩く 相棒には かからない。北の 石の 板・その前に すわる 相棒にも かからない（下の はしは いつも row の 列より 上。横長の 画面は 帯が 高く なるので、これが ないと 絵が ぜんぶ かくれる）
function strip(f, g, P, W, H, k, art, a, low, row) {
  const s = Math.max(W / 236, (H * low) / SH), w = SW * s, h = SH * s, y = Math.min(0, Math.min(P(f.me.x, f.me.y).y - 60, P(f.me.x, row).y) - h) - (1 - k) * h; if (y + h < 1) return; g.globalAlpha = a; g.drawImage(art, (W - w) / 2, y, w, h);
}
function yard(f, g, P, W, H) {
  const [a, b] = f.map.sky17, k = ease((a - f.me.y) / (a - b)), w = since(f, 'white17'), u = ease(w / 3.2); g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1; g.fillStyle = `rgba(52,36,104,${(0.2 * (1 - u)).toFixed(3)})`; g.fillRect(0, 0, W, H); if (u > 0) { g.fillStyle = `rgba(${WHITE},${(0.13 * u).toFixed(3)})`; g.fillRect(0, 0, W, H); }
  if (k < 0.02) return; const low = W < H ? 0.3 : 0.36, al = Math.min(1, k * 5), row = 18 + 2 * u; strip(f, g, P, W, H, k, skyArt(), al, low, row); const near = ease((19 - f.me.y) / 9) * (1 - u); if (near > 0.02) strip(f, g, P, W, H, k, seamArt(), al * near, low, row); if (u > 0) strip(f, g, P, W, H, k, whiteArt(), al * u, low, row);
}
const spotAt = (g, x, y, r, a, c) => { g.globalAlpha = a; g.drawImage(pool(c), x - r, y - r, r * 2, r * 2); };
// 昔の 夜: 思い出の 絵の ように、色を うすくする（青じろい もや）。まわりは 紙の ように 白く とける。海には 月の 光の すじが ゆっくり ゆれる
function past(f, g, P, W, H) {
  g.fillStyle = 'rgba(176,184,206,0.24)'; g.fillRect(0, 0, W, H); const day = f.nightOverride === false, h = P(f.me.x, 0).y;
  for (let i = 0; i < 22; i++) { const y = 2 + i * 1.32, p = P(9 + Math.sin(i * 2.1) * 1.3, y); if (p.y < -20 || p.y > H + 20) continue; const w = p.k * (0.6 + 0.5 * hash2(i, 1, 1731)) * (0.8 + 0.2 * Math.sin(f.time / 900 + i * 1.7)); g.globalAlpha = 0.3 + 0.12 * Math.sin(f.time / 1100 + i); g.fillStyle = day ? '#fff4d8' : '#f0f0e4'; g.beginPath(); g.ellipse(p.x, p.y, Math.max(1, w), Math.max(1, p.k * 0.055), 0, 0, TAU); g.fill(); }
  g.globalAlpha = 1; if (h > 0) { // 海の むこうの 空（夜は 月が 1つ。明るく なっても 雲は 無い）
    const z = g.createLinearGradient(0, 0, 0, h + 14); for (const [a, c] of day ? [[0, '#b8c8e0'], [0.7, '#e8dcd8'], [0.92, '#f4e4d0'], [1, 'rgba(236,224,214,0)']] : [[0, '#6c78a4'], [0.6, '#8c98bc'], [0.92, '#acb6d0'], [1, 'rgba(172,182,208,0)']]) z.addColorStop(a, c); g.fillStyle = z; g.fillRect(0, 0, W, h + 14);
    if (!day) { g.fillStyle = '#f8f6ea'; for (let i = 0; i < 16; i++) { const s = hash2(i, 2, 1733) > 0.7 ? 2 : 1.2; g.fillRect(hash2(i, 3, 1733) * W, hash2(i, 4, 1733) * h * 0.8, s, s); } const x = W * 0.2, y = h * 0.46, r = Math.min(20, h * 0.2); spotAt(g, x, y, r * 3, 0.5, '240,240,226'); g.globalAlpha = 1; g.fillStyle = '#f6f2e2'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  }
  g.globalAlpha = 1; const r = Math.hypot(W, H) / 2, z = g.createRadialGradient(W / 2, H * 0.5, r * 0.5, W / 2, H * 0.5, r); z.addColorStop(0, 'rgba(214,220,234,0)'); z.addColorStop(0.6, 'rgba(214,220,234,0.3)'); z.addColorStop(1, 'rgba(222,226,238,0.9)'); g.fillStyle = z; g.fillRect(0, 0, W, H);
}

// ───── 白い 空 ─────
// 大きな 絵: 画面の 上 7わりが 白い 空（雲も 鳥も お日様も ない）。下に 森の 天井の われめの ふちと、葉の 頭
// 森の 天井の われめの ふち: 奥から 手前へ 4だんの 葉の 頭。1つの 葉まで かく（はじめの 1回だけ）
const LW = 220, LH = 74;
function leafEdge() {
  if (skies.leaf) return skies.leaf; const c = (skies.leaf = makeCanvas(LW * Z, LH * Z)), x = c.getContext('2d'); x.scale(Z, Z);
  [[4, '#c0cac6', '#d2dad4', 9], [13, '#9eb0a6', '#b8c8bc', 10], [23, '#7c9486', '#a0b8a2', 11], [35, '#5c7868', '#8ca88a', 12]].forEach(([y0, a, b, r], l) => {
    x.fillStyle = a; x.fillRect(0, y0 + 12, LW, LH); for (let i = -1; i < 27; i++) { const X = i * 8.8 + hash2(i, l, 1751) * 5, Y = y0 + 9 + hash2(i, l, 1752) * 7; x.fillStyle = a; x.beginPath(); x.arc(X, Y, r * (0.7 + hash2(i, l, 1753) * 0.3), 0, TAU); x.fill();
      for (let k = 0; k < 9; k++) { const q = Math.PI * (1.05 + hash2(i, k + l * 9, 1754) * 0.9), d = r * (0.35 + hash2(i, k + l * 9, 1755) * 0.62), u = X + Math.cos(q) * d, v = Y + Math.sin(q) * d; x.fillStyle = k % 3 ? b : a; x.beginPath(); x.ellipse(u, v, 2.5, 1.2, q + 1.2 + hash2(i, k, 1756), 0, TAU); x.fill(); } }
  });
  x.globalCompositeOperation = 'destination-out'; const m = x.createLinearGradient(0, LH - 20, 0, LH); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); x.fillStyle = m; x.fillRect(0, LH - 20, LW, 20); return c;
}
// 空の 下の はしは、主人公の 頭より 上まで（見上げて いる 人が、いつも 見える）
function bigWhite(f, g, P, W, H, t) {
  const s = Math.max(W / LW, 1.6), me = P(f.me.x, f.me.y), u = ease(t / 1.8), h = Math.max(H * 0.3, Math.min(H * 0.7, me.y - me.k * 3.2 - 34 * s)), z = g.createLinearGradient(0, 0, 0, h); z.addColorStop(0, '#e2e6e6'); z.addColorStop(0.55, '#eceeea'); z.addColorStop(1, '#f2f1ea'); g.globalAlpha = u; g.fillStyle = z; g.fillRect(0, 0, W, h + 1);
  const w = LW * s, y = h - 26 * s + (1 - u) * 18 * s; for (let x = (W - w) / 2 - (W > w ? w : 0); x < W; x += w) g.drawImage(leafEdge(), x, y, w, LH * s);
}
// 天井が 割れて 広がる: まん中から 白い 光が 左右へ ひらく（まぶしくない 明るさまで。1回だけ、ゆっくり）
function opening(g, W, H, t) {
  const u = ease(t / 2.6), out = 1 - ease((t - 3.4) / 2.4); if (out <= 0) return; const a = W * (0.02 + 0.3 * u), b = W * (0.05 + 0.62 * u), z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, `rgba(${WHITE},${(0.62 * out).toFixed(3)})`); z.addColorStop(0.5, `rgba(${WHITE},${(0.3 * out).toFixed(3)})`); z.addColorStop(0.9, `rgba(${WHITE},0)`);
  g.globalAlpha = 1; g.fillStyle = z; for (const k of [1, 0.72, 0.44]) { g.globalAlpha = 0.5; g.beginPath(); g.moveTo(W / 2 - a * k, 0); g.lineTo(W / 2 + a * k, 0); g.lineTo(W / 2 + b * k, H); g.lineTo(W / 2 - b * k, H); g.fill(); }
}
function veil(g, W, H, a) { if (a < 0.005) return; g.globalAlpha = 1; const z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, `rgba(${WHITE},${Math.min(0.85, a * 3.2).toFixed(3)})`); z.addColorStop(0.32, `rgba(${WHITE},${(a * 1.1).toFixed(3)})`); z.addColorStop(1, `rgba(${WHITE},${(a * 0.6).toFixed(3)})`); g.fillStyle = z; g.fillRect(0, 0, W, H); }

export function drawB17(f, g, P) {
  const m = f.map; if (!m) return; const hush = !!f.actors?.has?.('hush17'); if (hush !== !!f.hush17) { f.hush17 = hush; document.body.classList.toggle('hush17', hush); } { const s = !!((f.names17 && !f.names17.off) || (m.deck17 && f.actors?.has?.('end17_dawn'))); if (s !== !!f.nohud17) { f.nohud17 = s; document.body.classList.toggle('nohud17', s); } } // 文の ない 場面: ボタンや 目標を しまう（css の body.hush17）
  const o = since(f, 'open17'), w = since(f, 'white17'), sky = white17(m, (k) => f.hasFlag(k)); if (!m.cradles17 && !m.sky17 && !m.past17 && !sky && o < 0 && w < 0) return;
  const W = f.vw, H = f.vh, was = g.imageSmoothingEnabled, al = g.globalAlpha, op = g.globalCompositeOperation; g.imageSmoothingEnabled = true;
  if (m.cradles17) hall(f, g, P, W, H); else if (m.sky17) yard(f, g, P, W, H); else if (m.past17) past(f, g, P, W, H);
  else { veil(g, W, H, sky ? 0.2 : o < 0 ? 0 : 0.2 * ease(o / 2.4)); if (o >= 0) opening(g, W, H, o); if (w >= 0) bigWhite(f, g, P, W, H, w); }
  g.globalAlpha = al; g.globalCompositeOperation = op; g.imageSmoothingEnabled = was;
}
