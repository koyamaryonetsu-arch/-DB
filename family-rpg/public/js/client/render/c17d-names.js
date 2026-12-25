// 第5部 第3章 第4幕（第159回 土地の 絵の 係）: 星の 間に、つけた 名前が 1まいずつ 上がって 光る ※ ネタバレ注意
//   台本の ['names17'] で はじまり、さいごの 1まいが 止まるまで 待つ（A・タップの たびに 早く。3回めで さいごまで）。札は ['names17', 'off'] まで 光った まま（台本が おわった 時も 消える）。見て いる 間は 目標と ボタンを かくす（body の titling）
//   札の 中みは、画面が もう 知って いる 物だけ（つけた 名前 landNow・家族の 名前 game.chars）。セーブは さわらない
//   長さは いつも 同じ くらい（NAMES_SEC17）。名前が 多い 家族は だんだん 早く、少ない 家族は 1まいずつ ゆっくり
import { makeCanvas } from './pixel.js';
import { LAND, landNow, landEntry } from '../../shared/land-names.js';
import { uiFontFamily } from '../prefs.js';
import { PLACES17D, placePic17 } from './c17d-deck.js';

export const NAMES_SEC17 = 44;
// 大地を 歩いた 順。つけて いない 物は 出さない
const ORDER = ['beach', 'camp', 'river', 'hill', 'cave', ...Object.keys(LAND).filter((k) => /^[de]_/.test(k)), 'look1', 'look2', 'look3', 'fall1', 'hill1', 'valley1'];
const FRIENDS = ['ドコ', 'オオドン', 'ノシドコ', 'ヤドロック', 'チョキ', 'パチ', 'ドロドン', 'モフ大王', 'ノボセ', 'ヒエモエ', 'ツリバリ船長', 'ウキ', 'オモリ', 'リール', 'チクタク'];
const CREW = ['スピカ', 'チズ', 'ノクト', 'オルカじいさん'];
const chunk = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
// 1回に 上がる 札の 組 … [{ w 長さの わりあい, cards: [{ n, by, alt, key, g }] }]
export function steps17(land = landNow(), family = []) {
  const card = (k, g) => { const e = landEntry(k, land); return e && { n: e.n, by: e.by || '', alt: e.alt || null, key: k, g }; }, out = [], one = (l, w) => { const c = l.filter(Boolean); if (c.length) out.push({ w, cards: c }); };
  const L = ORDER.map((k) => card(k, /^[de]_/.test(k) ? 'find' : 'place')).filter(Boolean); L.forEach((c, i) => one([c], (c.g === 'find' ? 1 : 1.7) * (1.25 - 0.5 * i / Math.max(1, L.length)))); one([card('mt_red', 'place'), card('mt_blue', 'place')], 1.8);
  const plain = (n, g) => ({ n, by: '', alt: null, key: '', g }); for (const l of chunk(FRIENDS, 3)) one(l.map((n) => plain(n, 'friend')), 1);
  for (const l of family.length > 6 ? chunk(family, 2) : family.map((n) => [n])) one(l.map((n) => plain(n, 'family')), 1.2); for (const l of chunk(CREW, 2)) one(l.map((n) => plain(n, 'crew')), 1.1);
  one([card('land', 'place')], 2.4); one([card('keeper', 'keeper')], 2.4); one([card('buddy', 'buddy')], 4); return out;
}
// 時こく（秒）: 組ごとの はじまり t と 見せる 長さ d
export function times17(steps, total = NAMES_SEC17) { const s = steps.reduce((a, b) => a + b.w, 0) || 1; let t = 0; return steps.map((q) => { const d = q.w / s * total, r = { ...q, t, d }; t += d; return r; }); }
// 札が 止まる 所: 空の 中の ます目（しるしと ボタンの 所を さける）。数が 多い ほど 小さい ますに
export function slots17(n, W, H) {
  const cols = n > 30 ? 4 : 3, bad = (x, y) => (H > W && ((x + 0.5 / cols > 0.62 && y < 0.255) || (x - 0.5 / cols < 0.27 && y < 0.075)));
  for (let h = 0.062; h > 0.012; h -= 0.002) { const l = []; for (let y = 0.03, r = 0; y < 0.56; y += h, r++) for (let c = 0; c < cols; c++) { const x = (c + 0.5) / cols; if (!bad(x, y)) l.push([x + ((r & 1) - 0.5) * 0.03 / cols, y, h]); } if (l.length >= n) { const step = l.length / n; return Array.from({ length: n }, (_, i) => l[Math.floor(i * step)]); } } return Array.from({ length: n }, (_, i) => [0.5, 0.03 + i / n * 0.5, 0.012]);
}
const COL = { place: '#ffe9a0', find: '#c8f4b0', friend: '#bfe4ff', family: '#ffd0dc', crew: '#e4d4ff', keeper: '#d8f4c0', buddy: '#ffc470' };
const TAU = Math.PI * 2, cl = (v) => Math.max(0, Math.min(1, v)), ez = (v) => { const u = cl(v); return u * u * (3 - 2 * u); };
const font = (px, t) => { const f = `bold ${px}px ${uiFontFamily()}, sans-serif`; try { document.fonts?.load(f, t).catch(() => {}); } catch { /* */ } return f; };
const spark = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i & 1 ? r * 0.3 : r, a = i * TAU / 8; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); };
// 空に のこる 札: 小さな 星と 名前。1まいずつ 絵に して おく
function label(c, px) {
  const m = makeCanvas(4, 4), q = m.getContext('2d'); q.font = font(px, c.n); const w = Math.ceil(q.measureText(c.n).width + px * 1.7), h = Math.ceil(px * 1.7); m.width = w; m.height = h; q.font = font(px, c.n); q.textBaseline = 'middle'; q.lineJoin = 'round';
  spark(q, px * 0.62, h / 2, px * 0.56, '#fffbe0'); q.lineWidth = px * 0.3; q.strokeStyle = '#141c50'; q.strokeText(c.n, px * 1.25, h / 2); q.fillStyle = COL[c.g]; q.fillText(c.n, px * 1.25, h / 2); return m;
}
const fit = (g, t, px, w) => { g.font = font(px, t); const m = g.measureText(t).width; if (m > w) g.font = font(px * w / m, t); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
// 大きく 見せる 札（u … 001 の うらから くるり）
function plate(g, c, x, y, w, i, u, first) {
  const h = w * (c.alt ? 0.5 : 0.36), turn = Math.cos(cl(u) * Math.PI), back = turn > 0 && u < 1, k = u >= 1 ? 1 : Math.max(0.04, Math.abs(turn)); g.save(); g.translate(x, y); g.scale(k, 1);
  g.fillStyle = 'rgba(20,24,72,0.4)'; rr(g, -w / 2 + 2, -h / 2 + 3, w, h, h * 0.16); g.fill(); g.fillStyle = back ? '#e4e6ec' : '#fff6dc'; rr(g, -w / 2, -h / 2, w, h, h * 0.16); g.fill(); g.lineWidth = Math.max(1, w * 0.014); g.strokeStyle = back ? '#8c94ac' : '#b07c3c'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (back) { g.fillStyle = '#6c7490'; const t = String(i + 1).padStart(3, '0'); fit(g, t, w * 0.2, w * 0.8); g.fillText(t, 0, 0); }
  else { const y0 = c.by ? (c.alt ? -h * 0.24 : -h * 0.12) : 0; g.fillStyle = '#4c3020'; fit(g, c.n, w * (c.g === 'buddy' ? 0.17 : 0.14), w * 0.88); g.fillText(c.n, 0, y0); if (c.by) { g.fillStyle = '#8c6440'; const t = first ? `名前を付けた人　${c.by}` : c.by; fit(g, t, w * 0.066, w * 0.86); g.fillText(t, 0, y0 + w * 0.13); } if (c.alt) { g.fillStyle = '#6c74a4'; const t = `${c.alt.n}　${c.alt.by || ''}`; fit(g, t, w * 0.066, w * 0.86); g.fillText(t, 0, h * 0.3); } }
  g.restore();
}
const PLACE_OF = { mt_red: 'mt', mt_blue: 'mt' }, SPOTS = new Set(PLACES17D.map((p) => p[2]));
function picture(g, c, x, y, r, frame, npcSprite) { // 札の うしろの 絵: 大地の その 場所・発見帳の 花や 虫・卵番・相棒
  const k = PLACE_OF[c.key] || c.key; if (SPOTS.has(k)) { g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); placePic17(g, k, x, y, r); g.restore(); g.lineWidth = Math.max(1, r * 0.05); g.strokeStyle = '#fff6dc'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); return; }
  const s = c.g === 'find' ? (c.key[0] === 'd' ? `c15ax_${c.key.slice(2)}` : `c16sx_${c.key.slice(2)}`) : c.g === 'keeper' ? 'c17x_keeper' : c.g === 'buddy' ? 'c15_buddy_5_sleep' : ''; if (!s) return; const p = npcSprite(s, 'down', frame); if (!p) return;
  g.fillStyle = 'rgba(255,240,190,0.22)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); const q = r * 1.7 / Math.max(p.width, p.height); g.imageSmoothingEnabled = q < 1; g.drawImage(p, x - p.width * q / 2, y - p.height * q / 2, p.width * q, p.height * q); g.imageSmoothingEnabled = true;
}
const start = (f) => { const seen = new Set(CREW), fam = (f.game?.chars || []).map((c) => c.name).filter((n) => n && !seen.has(n) && seen.add(n)), s = { m: f.map, t: 0, last: performance.now(), speed: 1, steps: times17(steps17(landNow(), fam)) }; let i = 0; for (const q of s.steps) for (const c of q.cards) c.i = i++; s.n = i; return (f.names17 = s); };
const FADE17 = 1500, quiet = (f) => { if (f.end17?.end17 === 'names') f.end17 = null; }, clear = (f) => { f.names17 = null; quiet(f); };
// 台本の ['names17', 'off']: 札と 暗い 幕が うすく なって 消える（待たない。曲は すぐ つぎの だんへ）
export function hideNames17(g) { const f = g.field, s = f?.names17; if (!s || s.off) return; s.off = performance.now(); s.done = true; quiet(f); }
export function drawNames17(f, g, npcSprite) {
  const s = f.names17; if (!s) return; if (s.m !== f.map || (s.done && !f.game?.busy)) return clear(f); const left = s.off ? 1 - (performance.now() - s.off) / FADE17 : 1; if (left <= 0) return clear(f); const W = f.vw, H = f.vh, now = performance.now();
  s.t += Math.min(250, now - s.last) / 1000 * s.speed; s.last = now; const t = s.t; if (!s.off) f.end17 = { end17: 'names', names17: cl(t / NAMES_SEC17) }; const sc = Math.max(1, Math.min(6, g.getTransform().a)); if (s.W !== W || s.H !== H) { s.W = W; s.H = H; s.slot = slots17(s.n, W, H); s.lab = []; }
  const cols = s.n > 30 ? 4 : 3, px = Math.min(W / cols / 9.2, s.slot[0]?.[2] * H * 0.72 || 9); g.save(); g.textAlign = 'left'; g.imageSmoothingEnabled = true;
  const settled = [], show = []; for (const q of s.steps) { if (t < q.t) break; const end = q.t + q.d; if (t >= end + 0.9) settled.push(q); else if (!s.off) show.push(q); }
  const lab = (c, x, y, a, z = 1) => { const m = (s.lab[c.i] ||= label(c, px * sc * (c.g === 'buddy' ? 1.3 : 1))), w = m.width / sc * z, h = m.height / sc * z; g.globalAlpha = a * left; g.drawImage(m, x - w / 2, y - h / 2, w, h); };
  { const a = 0.62 * ez(t / 2.5) * left, v = g.createLinearGradient(0, 0, 0, H * 0.86); v.addColorStop(0, `rgba(16,22,74,${a})`); v.addColorStop(0.55, `rgba(16,22,74,${a * 0.92})`); v.addColorStop(1, 'rgba(16,22,74,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H * 0.86); } // 空が 深く なる（名前が 光って 見える ように。主人公の 所は 暗くしない）
  for (const q of settled) for (const c of q.cards) { const [x, y] = s.slot[c.i]; lab(c, x * W, y * H, 0.9 + 0.1 * Math.sin(now / 900 + c.i * 1.7)); }
  for (const q of show) { const n = q.cards.length, a = t - q.t, rise = Math.min(0.55, q.d * 0.4), b = t - q.t - q.d, big = q.cards[0].g === 'buddy' || q.cards[0].g === 'keeper';
    q.cards.forEach((c, j) => { const w = Math.min(W * (big ? 0.62 : n > 2 ? 0.3 : n > 1 ? 0.42 : 0.56), H * 0.5), x = W / 2 + (j - (n - 1) / 2) * w * 1.06, y = H * 0.5 + (n > 2 ? Math.abs(j - 1) * -w * 0.12 : 0), u = ez(a / rise), [sx, sy] = s.slot[c.i], v = ez(b / 0.9);
      if (b <= 0) { const y1 = H * 0.66 + (y - H * 0.66) * u, z = 0.4 + 0.6 * u; g.globalAlpha = cl(a / 0.18); if (c.g !== 'friend' && c.g !== 'family' && c.g !== 'crew') { g.globalAlpha *= u; picture(g, c, x, y1 - w * z * 0.44, w * z * 0.25, Math.floor(now / 500) % 2, npcSprite); g.globalAlpha = cl(a / 0.18); } plate(g, c, x, y1, w * z, c.i, a / rise, c.i === 0); }
      else { const X = x + (sx * W - x) * v, Y = y + (sy * H - y) * v - Math.sin(v * Math.PI) * H * 0.03; if (v < 0.5) { g.globalAlpha = 1 - v * 2; plate(g, c, X, Y, w * (1 - v), c.i, 1, c.i === 0); } lab(c, X, Y, cl(v * 2.4), 1 + (1 - v) * 0.8); } }); }
  g.restore();
}
const endOf = (s) => (s.steps.length ? NAMES_SEC17 : 0) + 1;
// 台本の ['names17']。どこで こわれても・戦いに なっても・地図が かわっても、かならず つぎへ 進む
export function showNames17(g) {
  return new Promise((resolve) => {
    let tap = 0, timer = null, done = false, h = null; const f = g.field, ui = document.getElementById('app'), t0 = performance.now();
    const fast = () => { const s = f.names17; if (s) { tap++; if (tap < 3) s.speed = [0, 3, 8][tap]; else s.t = Math.max(s.t, endOf(s)); } };
    const click = (e) => { if (!e.target?.closest?.('#touch, button')) fast(); }; // A ボタンは onNav が うける（2回 数えない）
    const end = () => { if (done) return; done = true; clearInterval(timer); try { if (h) g.input.pop(h); ui?.removeEventListener?.('click', click); if (f.names17) f.names17.done = true; } finally { document.body?.classList?.remove('titling'); resolve(); } };
    try { document.body?.classList?.add('titling'); start(f); h = { onNav: (a) => { if (a === 'a' || a === 'b') fast(); } }; g.input.push(h); ui?.addEventListener?.('click', click); timer = setInterval(() => { const s = f.names17; if (!s || g.battle || s.t >= endOf(s) || (performance.now() - t0) / 1000 > NAMES_SEC17 * 2.5) end(); }, 100); } catch { clear(f); end(); }
  });
}
