// 第50回 D2 → 第141回 B組: すごろくの マス（色の 地と 絵）。1まい かいたら おぼえて、毎コマは おくだけ
//   絵は sugoroku-icons.js・地面と 景色は sugoroku-scene.js。render/sugoroku.js の SgBoardView が つかう
import { squareArt } from './sugoroku-icons.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k))));
  return `rgb(${ch.join(',')})`;
};
// きまった 数の 乱数（マスの 場所ごとに おなじ かざり）
export const hash = (x, y, k = 0) => {
  let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// ───── マスの 地（色の いた）─────
const tiles = new Map();
const SPECIAL = new Set(['goal', 'vault', 'bonus', 'wheel', 'boss']);
// 1マスの 絵（まわりに 1わりの よはく）。px … 1マスの 画素
function tileSprite(col, special, px) {
  const q = Math.ceil(px / 8) * 8, k = `${col}|${special}|${q}`;
  let cv = tiles.get(k);
  if (cv) return cv;
  if (tiles.size > 90) tiles.clear();
  cv = document.createElement('canvas');
  cv.width = cv.height = Math.round(q * 1.2);
  const x = cv.getContext('2d'), c = q, o = c * 0.1 + c * 0.06, s = c * 0.88, r = c * 0.19;
  const box = (d, dy, rr = r) => roundRect(x, o + d, o + d + dy, s - d * 2, s - d * 2, Math.max(1, rr - d * 0.8));
  // 外の 線と あつみ
  box(-c * 0.028, c * 0.075); x.fillStyle = '#1b1330'; x.fill();
  box(-c * 0.028, 0); x.fill();
  box(0, c * 0.075); x.fillStyle = shade(col, 0.55); x.fill();
  // ふち（明るい）→ 中の 面
  box(0, 0); x.fillStyle = special ? '#ffe9a0' : shade(col, 1.42); x.fill();
  if (special) { box(c * 0.02, 0); x.fillStyle = '#d99a22'; x.fill(); }
  box(c * 0.05, 0);
  const g = x.createLinearGradient(0, o, 0, o + s);
  g.addColorStop(0, shade(col, 1.2)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, 0.8));
  x.fillStyle = g; x.fill();
  // まんなかの あかり（絵が うき出る）と 上の てかり
  x.save(); x.clip();
  const m = x.createRadialGradient(o + s / 2, o + s * 0.52, 0, o + s / 2, o + s * 0.52, s * 0.52);
  m.addColorStop(0, 'rgba(255,255,255,0.34)'); m.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = m; x.fillRect(o, o, s, s);
  x.fillStyle = 'rgba(255,255,255,0.2)';
  x.beginPath(); x.moveTo(o, o); x.lineTo(o + s, o); x.lineTo(o + s, o + s * 0.13); x.quadraticCurveTo(o + s / 2, o + s * 0.24, o, o + s * 0.13); x.fill();
  x.restore();
  tiles.set(k, cv);
  return cv;
}

// L … SQ_LOOK の 色 / done … とった 星・たおした ボス / res … 1css画素の 画素数
export function drawTile(ctx, s, x, y, c, L, { done = false, now = 0, res = 1 } = {}) {
  const t = tileSprite(done ? '#5a5a66' : L.c, SPECIAL.has(s.t) && !done, c * res);
  ctx.drawImage(t, x - c * 0.1, y - c * 0.1, c * 1.2, c * 1.2);
  // ゴール・ボーナスは ふちが ゆっくり 光る
  if ((s.t === 'goal' || s.t === 'bonus') && !done) {
    ctx.strokeStyle = `rgba(255,246,170,${0.45 + 0.4 * Math.sin(now / 320 + s.x)})`;
    ctx.lineWidth = Math.max(2, c * 0.055);
    roundRect(ctx, x + c * 0.02, y + c * 0.02, c * 0.96, c * 0.96, c * 0.23);
    ctx.stroke();
  }
}

// ───── マスの 絵 ─────
// ゆれる 物（はやさ・はば）
const BOB = { gold: [420, 0.02], star: [520, 0.03], gift: [380, 0.03], cheer: [300, 0.03], event: [460, 0.03], bonus: [260, 0.025], goal: [600, 0.012] };
// かいたら true（boss の 魔物は 盤の がわで）
export function drawIcon(ctx, t, cx, cy, sz, now = 0, s = null, { done = false, res = 1 } = {}) {
  const key = done ? (t === 'star' ? 'starDone' : t === 'boss' ? 'bossDone' : t) : t;
  const w = sz * 1.02, put = (k, rot = 0, n = 0, dy = 0) => {
    const im = squareArt(k, w * res, n);
    if (!im) return false;
    if (rot) { ctx.save(); ctx.translate(cx, cy + dy); ctx.rotate(rot); ctx.drawImage(im, -w / 2, -w / 2, w, w); ctx.restore(); } else ctx.drawImage(im, cx - w / 2, cy - w / 2 + dy, w, w);
    return true;
  };
  if (t === 'wheel') return put('wheel', now / 1400) && put('wheelPin');
  const b = done ? null : BOB[t];
  return put(key, 0, t === 'fwd' || t === 'back' ? s?.n || 0 : 0, b ? Math.sin(now / b[0] + (s ? s.x * 1.7 + s.y : 0)) * b[1] * sz : 0);
}
