// 空の 旅と 夜の 人の ドット絵（すべて オリジナル）
// ・風の大鳥フウラ（ひとりで とぶ すがた・人を のせた すがた）
// ・ゆうれいの 女の子・星見の丘で 光る もの
import { slotMachineFrame } from './casino-symbols.js';
import { symbolCanvas } from './casino.js';
import { Painter, scale2x, rimShade, outline2, makeCanvas, ctxOf, flipCanvas } from './pixel.js';
import { paintHuman, npcOpts, CW, CH } from './chars.js';
import { drawRider, CanvasLru } from './rider.js';
import { dragonCanvas } from './dragon-art.js';
import { starDragonCanvas } from './ch5-dragon.js';
import { FINE, paintMount } from './vehicle-fine.js';

const OUT = '#1b1330';
function fine(p) {
  const q = scale2x(scale2x(p));
  rimShade(q, 0.2, 0.16);
  outline2(q, OUT, 0.4);
  return q;
}
const cache = new Map();

// ───── 大鳥フウラ ─────（絵は vehicle-fine-sky.js・fuura-art.js の 1しゅるい だけ。ここは res 4 の 画面と、こまかい 絵が できる までの つなぎ）
const birds = new CanvasLru(8), rides = new CanvasLru(8);
function layers(view, frame) { // 2コマ（羽を 上げる・下げる）を 半分の 大きさで
  const k = `${view}|${frame}`, hit = birds.get(k); if (hit) return hit.l;
  const m = paintMount({ id: 'sky_bird', view, f: frame ? 3 : 0 }), [w, h] = FINE.sky_bird.size, all = [m.lo, m.hi].filter(Boolean), pad = Math.ceil(Math.max(0, ...all.map((l) => Math.max(-l.x, l.x + l.w - w * 4))) / 2) + 1, top = Math.ceil(Math.max(0, ...all.map((l) => -l.y)) / 2) + 1;
  const one = (l) => { const c = makeCanvas(w * 2 + pad * 2, h * 2 + top); if (!l) return c; const q = makeCanvas(l.w, l.h); q.getContext('2d').putImageData(new ImageData(l.rgba, l.w, l.h), 0, 0); const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(q, pad + l.x / 2, top + l.y / 2, l.w / 2, l.h / 2); return c; };
  const l = { lo: one(m.lo), hi: one(m.hi), pad, top }; birds.set(k, { l, width: l.lo.width, height: l.lo.height * 2 }); return l;
}
const viewOf = (dir) => (dir === 'up' ? 'back' : dir === 'down' ? 'front' : 'side');
function birdWith(rider, dir, frame) {
  const v = viewOf(dir), L = layers(v, frame), [sx, sy] = FINE.sky_bird.seat(v); let c = makeCanvas(L.lo.width, L.lo.height); const x = c.getContext('2d');
  c.res = 4; x.imageSmoothingEnabled = false; x.drawImage(L.lo, 0, 0); if (rider) drawRider(x, rider, L.pad + sx * 2, L.top + sy * 2, FINE.sky_bird.crop, dir === 'right'); x.drawImage(L.hi, 0, 0);
  if (dir === 'right') { c = flipCanvas(c); c.res = 4; } return c;
}
// 大鳥だけ（よぶ・かえる ときの えんしゅつ・イベントの 役者）。みぎむきは はんてん
export function birdCanvas(dir, frame) { const k = `b|${dir}|${frame}`; return rides.get(k) || rides.set(k, birdWith(null, dir, frame)); }
// 人を のせた 大鳥（rider: 人の え。うえの ほう だけ 見える）
export function birdRideCanvas(riderKey, rider, dir, frame) { const k = `r|${riderKey}|${dir}|${frame}`; return rides.get(k) || rides.set(k, birdWith(rider, dir, frame)); }

// ───── 夜の 人 ─────
// ゆうれいの 女の子（すきとおった 青白い すがた。あしもとは うすく きえる）
function ghostCanvas(dir, frame) {
  const k = `g|${dir}|${frame}`;
  if (cache.has(k)) return cache.get(k);
  const src = paintHuman(dir, frame, npcOpts('girl')).toCanvas();
  const c = makeCanvas(src.width, src.height);
  c.res = src.res;
  const x = ctxOf(c);
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(205, 228, 255, 0.68)';
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in';
  const g = x.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, 'rgba(0,0,0,0.85)');
  g.addColorStop(0.62, 'rgba(0,0,0,0.75)');
  g.addColorStop(1, 'rgba(0,0,0,0.05)');
  x.fillStyle = g;
  x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-over';
  cache.set(k, c);
  return c;
}

// 星見の丘で 光る もの（オルゴール）
function glintCanvas(frame) {
  const k = `l|${frame}`;
  if (cache.has(k)) return cache.get(k);
  const p = new Painter(CW, CH);
  // 草の 中の 小さな はこ
  p.rect(5, 16, 6, 3, '#8a5a32'); p.hline(5, 10, 15, '#c89a5a'); p.set(7, 17, '#f2c14e'); p.set(8, 17, '#f2c14e');
  // きらきら
  const r = frame ? 4 : 3;
  const cx = 8, cy = 11 - frame;
  for (let i = -r; i <= r; i++) { p.set(cx + i, cy, '#fff6b0'); p.set(cx, cy + i, '#fff6b0'); }
  p.set(cx, cy, '#ffffff'); p.set(cx - 1, cy - 1, '#ffffff'); p.set(cx + 1, cy + 1, '#ffffff');
  const c = fine(p).toCanvas();
  cache.set(k, c);
  return c;
}

// field.js の npcSprite から: この ファイルで かく 人・もの（ないときは null）
export function skyNpcSprite(kind, dir, frame) {
  switch (kind) {
    case 'sky_bird': return birdCanvas(dir, frame);
    // 星の竜アステル（第3章。render/dragon-art.js）
    case 'sky_dragon': return dragonCanvas(dir, frame);
    // 第5章: 星の羽を えた アステル（render/ch5-dragon.js）
    case 'star_dragon': return starDragonCanvas(dir, frame);
    case 'ghost_girl': return ghostCanvas(dir, frame);
    // 第141回: カジノの スロット台（こまかい 絵・ランプと 絵がらが 動く。render/casino-symbols.js）
    case 'slot': return slotMachineFrame(symbolCanvas, performance.now());
    case 'night_glint': return glintCanvas(frame);
    default: return null;
  }
}

export { CH as RIDER_H };
