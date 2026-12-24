// 第5部 第2章の より道（第158回）の 絵: 溶岩すべり大会の カメ・水晶・岩・門／発見帳のつづき 10／氷の中の かげ
//   c16sx_ride … 上から 見た よう岩ガメ（人を のせる。地面に ねかせる）・c16sx_racer1〜3 … カメの 選手（頭の かざりが ちがう: 花・はちまき・葉っぱ）
//   c16sx_gem・c16sx_rock・c16sx_arch … 川に うかぶ 赤い 水晶・六角の 岩・出発と ゴールの 旗
//   c16sx_flower5〜7・bug4〜6・fish4〜6・mush1 … 発見帳の 物（c15ax-npc-art.js と 同じ 大きさ）
//   'ice16:<番号>:<すけぐあい 0〜3>' … 氷の かべと、中の かげ（0 ぼんやり・3 すっかり すき通った）
import { Painter, makeCanvas } from './pixel.js';
import { M6 } from './mon-fine-kit.js';
import { kit, renderNpc } from './c15-buddy-art.js';
import { lamper } from './c16bc-npc-art.js';
import { SHADOW28 } from '../../shared/data/quests-c16-scripts.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), TAU = Math.PI * 2;
const SKIN = so(['#b04a40', '#d86c50', '#f49468', '#ffbc8c', '#ffdcb8', '#fff8ea'], '#642a30'), SLAG = so(['#2c2438', '#40344c', '#584a64', '#766684', '#9c8ca8', '#d4c8dc'], '#181020'), GLOW = so(['#e0481c', '#f87428', '#ffa03c', '#ffc864', '#ffeca4', '#ffffff'], '#8a2818');
const MAT = so(['#2c6c8c', '#3c94b0', '#5cbcd0', '#94e0e4', '#d0fff4', '#ffffff'], '#1c4460'), GEM = so(['#a81c34', '#d8343c', '#f4584c', '#ff8c78', '#ffd0c0', '#ffffff'], '#5c1024'), GOLD = so(['#c08020', '#e8a830', '#ffd050', '#ffe890', '#fff8d0', '#ffffff'], '#6a4010');
const PINK = so(['#d06090', '#f088b0', '#ffb0cc', '#ffd4e4', '#ffffff', '#ffffff'], '#7a2c50'), LEAF = so(['#2c7c48', '#40a458', '#68c870', '#a0e898', '#d8ffd0', '#ffffff'], '#184828'), WHITE = so(['#c8d0e0', '#e4eaf4', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], '#58607c'), RED = so(['#b82c3c', '#e04848', '#ff7060', '#ffa898', '#ffe0d8', '#ffffff'], '#5c1424');
// 上から 見た カメ（頭が 北）。hat … 0 人を のせる（しきもの）・1〜3 選手
function shell(K, f, hat) {
  const s = f ? 1 : -1, O = K.sub(0, -25, 0);
  for (const d of [-1, 1]) { // ひれのような 足（泳ぐ）
    O.sub(d * 13, -9, d * (0.5 + s * 0.22)).ball(d * 5, 0, 7.6, 4, SKIN); O.sub(d * 12, 11, -d * (0.6 + s * 0.2)).ball(d * 4, 0, 5.6, 3.6, SKIN);
  }
  O.poly([[-2.4, 17], [0, 24], [2.4, 17]], SKIN, {}, 2);
  O.ball(0, -19.5, 6.4, 6.2, SKIN); for (const d of [-1, 1]) { O.dot(d * 3.1, -21.4, 1.5, 1.7, '#ffffff'); O.dot(d * 3.1, -22, 0.9, 1.1, '#241018'); }
  const sh = O.ball(0, 0, 16, 18, GLOW);
  const hex = (x, y, a) => Array.from({ length: 6 }, (_, i) => [x + Math.cos((i + 0.5) * TAU / 6) * a, y + Math.sin((i + 0.5) * TAU / 6) * a]);
  for (const [x, y, a] of [[0, 0, 7], [0, -12.4, 6.2], [0, 12.4, 6.2], [-11, -6.2, 6.2], [11, -6.2, 6.2], [-11, 6.2, 6.2], [11, 6.2, 6.2]]) O.poly(hex(x, y, a), SLAG, { clip: sh, cast: false, sph: [-4, -5, 20, 22] }, 0);
  if (!hat) { O.poly([[-8, -8], [8, -8], [9, 8], [-9, 8]], MAT, { cast: false }, 2); O.poly([[-8.6, 5], [8.6, 5], [9, 8], [-9, 8]], GOLD, { cast: false, ol: 'none' }, 0); return; }
  if (hat === 1) { for (let i = 0; i < 5; i++) O.ball(Math.cos(i * TAU / 5) * 2.8, -17 + Math.sin(i * TAU / 5) * 2.6, 2, 2, PINK, { cast: false }); O.ball(0, -17, 1.6, 1.5, GOLD, { cast: false }); }
  if (hat === 2) { O.poly([[-6.6, -18.6], [6.6, -18.6], [6.2, -15.6], [-6.2, -15.6]], WHITE, { cast: false }, 0); O.dot(0, -17.1, 1.4, 1.3, '#3c94d8'); O.poly([[5, -16.6], [11 + s, -13], [9, -11]], WHITE, { cast: false }, 0); }
  if (hat === 3) { O.poly([[0, -11], [-6, -16], [-4, -23], [2, -24], [6, -18]], LEAF, { cast: false }, 3); O.crease([[0, -12], [1, -22]], 0.6, -0.3, null); }
}
function gem(K, f) {
  const y = f ? -1.2 : 0; K.glow(0, -9 + y, 11, 12.5, '#fff6dc', 0.85);
  K.poly([[-6, -9 + y], [-1.5, -20 + y], [3, -17.6 + y], [6.4, -9 + y], [1, 0 + y], [-3, -1.6 + y]], GEM, { bias: -0.45 }, 0); K.poly([[-1.5, -20 + y], [3, -17.6 + y], [1, -9 + y], [-2.4, -9.4 + y]], GEM, { ol: 'none', cast: false, bias: 0.3 }, 0); K.poly([[-4.4, -9.4 + y], [-1.6, -17.4 + y], [-1.8, -9.8 + y]], WHITE, { ol: 'none', cast: false }, 0); K.poly([[1, -9 + y], [6.4, -9 + y], [1, 0 + y]], GEM, { ol: 'none', cast: false, bias: -0.3 }, 0);
}
function rock(K, f) {
  K.ball(0, -3, 15 + (f ? 0.8 : 0), 4.4, GLOW, { ol: 'none', cast: false });
  for (const [x, h, w] of [[-7, 13, 5.4], [7.4, 11, 5], [0, 20, 6.4]]) { K.poly([[x - w, -3], [x - w, -h], [x - w * 0.5, -h - 3], [x + w * 0.5, -h - 3], [x + w, -h], [x + w, -3], [x, -0.6]], SLAG, { bias: -0.05 }, 0); K.poly([[x - w, -h], [x - w * 0.5, -h - 3], [x + w * 0.5, -h - 3], [x + w, -h], [x + w * 0.5, -h + 2.6], [x - w * 0.5, -h + 2.6]], SLAG, { cast: false, bias: 0.45 }, 0); }
}
function arch(K, f) { // 川を またぐ 旗（はば 12マス）
  for (const d of [-1, 1]) { K.tube([[d * 94, 0], [d * 94, -52]], [3.4, 2.8], SLAG); K.ball(d * 94, -55, 5, 5, GEM); }
  const sag = (x) => -50 + 12 * (1 - (x / 94) ** 2); K.tube(Array.from({ length: 13 }, (_, i) => { const x = -94 + i * 94 / 6; return [x, sag(x)]; }), Array(13).fill(0.9), GOLD);
  for (let i = 0; i < 12; i++) { const x = -86 + i * 15.6, y = sag(x), w = (f ? 1 : -1) * (i % 2 ? 1 : -1); K.poly([[x - 5, y], [x + 5, y], [x + w, y + 12]], [RED, WHITE, GOLD, MAT][i % 4], { cast: false }, 0); }
}
const FINE = { c16sx_tub: [[70, 74], (K, f) => lamper(K.sub(0, 0, 0, 0.7), f, true, true)], /* 岸の 小さな お湯で 応援する 竜 */ c16sx_ride: [[60, 54], (K, f) => shell(K, f, 0)], c16sx_racer1: [[60, 54], (K, f) => shell(K, f, 1)], c16sx_racer2: [[60, 54], (K, f) => shell(K, f, 2)], c16sx_racer3: [[60, 54], (K, f) => shell(K, f, 3)], c16sx_gem: [[24, 24], gem], c16sx_rock: [[34, 26], rock], c16sx_arch: [[206, 64], arch] };

// ───── 発見帳のつづき ─────
const GN = '#3f8a4a', GL = '#6cc06a', stem = (p, y0 = 9, c = GN, l = GL) => { p.vline(8, y0, 16, c); p.rect(5, 13, 3, 1, l); p.rect(9, 12, 3, 1, l); };
const FIND = {
  flower5: (p, f) => { stem(p); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU, x = 8 + Math.cos(a) * 4, y = 6 + Math.sin(a) * 3.8; p.ellipse(x, y, 2, 2, x > 8 ? '#f4fbff' : i % 2 ? '#ff8a5a' : '#ffa86a'); } p.ellipse(8, 6, 2, 2, '#ffd84a'); p.set(8, 5, '#fff2b0'); p.set(11, 0, '#ffffff'); p.set(14, f % 2 ? 3 : 4, '#ffffff'); p.set(13, 1, '#d8ecff'); },
  bug4: (p, f) => { const w = f % 2; p.ellipse(8, 10 - w, 5.4, 4.6, '#d8c8e8'); p.ellipse(7, 9 - w, 3.6, 2.8, '#f6eeff'); p.ellipse(3.4, 8 - w, 2, 2, '#a88cc8'); p.set(3, 8 - w, '#2a2430'); for (const x of [5, 8, 11]) p.set(x, 15 - w, '#7a5c98'); p.ellipse(12, 4, 2, 1.4, 'rgba(255,255,255,0.8)'); p.ellipse(9, 2 + w, 1.4, 1, 'rgba(255,255,255,0.7)'); },
  fish4: (p, f) => { const x = f % 2; p.ellipse(8, 13, 7, 3.2, '#fffaf0'); p.ellipse(7 + x, 9, 5, 3.6, '#eef0f6'); p.ellipse(7 + x, 8, 4, 2, '#ffffff'); p.rect(12 + x, 7, 2, 1, '#dfe4ee'); p.rect(12 + x, 10, 2, 1, '#dfe4ee'); p.rect(11 + x, 8, 2, 2, '#eef0f6'); p.set(4 + x, 8, '#20303a'); p.set(4 + x, 7, '#20303a'); p.hline(2 + x, 4 + x, 10, '#ffffff'); p.set(6 + x, 9, '#f4b8c0'); },
  flower6: (p, f) => { stem(p); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p.ellipse(8 + Math.cos(a) * 3.8, 7 + Math.sin(a) * 2.8, 2, 1.7, '#7a4a6a'); } p.ellipse(8, 7, 2.4, 1.6, '#4a2c48'); p.ellipse(8, 4.6, 1.6, 2.4, '#ff8a3a'); p.ellipse(8, 5.2, 0.9, 1.4, '#ffe88a'); p.set(8, f % 2 ? 1 : 2, '#ffb45a'); },
  bug5: (p, f) => { for (const x of [4, 8, 12]) { p.vline(x, 13, 15, '#2c2438'); p.set(x + (f % 2 ? 1 : -1), 15, '#2c2438'); } p.ellipse(8, 9.6, 6.4, 5, '#5a5066'); p.ellipse(7, 8, 4.6, 3, '#7c7088'); p.set(4, 7, '#a094ac'); p.set(10, 6, '#a094ac'); p.hline(8, 11, 11, '#443a50'); p.set(5, 11, '#ffffff'); p.set(5, 12, '#1c1424'); },
  fish5: (p, f) => { const y = f % 2; p.ellipse(8, 15, 6.6, 1.8, '#ff983c'); p.ellipse(8, 14.6, 4, 1, '#ffe08a'); p.ellipse(8, 8 - y, 3.4, 5, '#d8343c'); p.ellipse(7, 7 - y, 2, 3.4, '#ff8a5a'); p.set(6, 5 - y, '#ffffff'); p.set(9, 5 - y, '#ffffff'); p.set(7, 3 - y, '#7a1c28'); p.set(8, 3 - y, '#7a1c28'); p.rect(4, 8 - y, 1, 2, '#ffb84a'); p.rect(12, 8 - y, 1, 2, '#ffb84a'); p.set(2, 11, '#ffc04c'); p.set(14, 10 + y, '#ffc04c'); },
  flower7: (p, f) => { stem(p, 9, '#5a9ab0', '#a8dce8'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - 0.5; const x = 8 + Math.cos(a) * 4, y = 6 + Math.sin(a) * 3.8; p.ellipse(x, y, 1.9, 1.9, '#a8e0ff'); p.set(x, y - 1, '#ffffff'); } p.ellipse(8, 6, 1.8, 1.8, '#ffe06a'); p.set(f % 2 ? 2 : 13, 3, '#ffffff'); p.set(f % 2 ? 14 : 3, 9, '#ffffff'); },
  bug6: (p, f) => { p.ellipse(10.4, 8.6, 5.2, 5.4, '#e4f0fa'); p.ellipse(9.4, 7.2, 3.6, 3.4, '#ffffff'); if (f % 2) p.set(12, 11, '#b8d0e4'); else p.set(8, 11, '#b8d0e4'); p.ellipse(3, 13, 2.6, 2, '#4a5ca8'); p.set(3, 12, '#8a9ce0'); p.set(5, 11, '#2c3868'); p.set(2, 15, '#2c3868'); p.set(4, 15, '#2c3868'); },
  fish6: (p, f) => { p.ellipse(8, 13.4, 7, 2.8, '#8ad0e8'); p.ellipse(6.6, 10, 5, 3.2, '#6a8cd0'); p.ellipse(6, 9, 3.6, 1.8, '#a4c0f0'); p.hline(3, 4, 10, '#20303a'); p.rect(7, 8, 6, 5, '#e8f8ff'); p.rect(7, 8, 6, 1, '#ffffff'); p.set(9, 10, '#a8d8f0'); p.set(11, 11, '#a8d8f0'); const r = f % 2 ? 2 : 1.4; p.ellipse(3, 5, r, r, '#d8f4ff'); p.set(3, 4, '#ffffff'); },
  mush1: (p, f) => { const w = f % 2; p.rect(6, 9, 5, 6, '#f0e8d0'); p.vline(6, 9, 14, '#d0c4a4'); p.ellipse(8, 7, 6.4, 4, '#4a9ad0'); p.ellipse(8, 6, 5, 2.6, '#7ad8f0'); for (const [x, y] of [[5, 6], [9, 4], [11, 7]]) p.ellipse(x, y, 1, 1, '#f0fff0'); p.set(7, 11, '#2a2430'); p.set(10, 11, '#2a2430'); p.rect(5 - w, 15, 3, 1, '#d0c4a4'); p.rect(10 + w, 15, 3, 1, '#d0c4a4'); },
};
const small = (fn, f) => { const p = new Painter(17, 18); p.ellipse(8, 16.4, 4.5, 1.1, 'rgba(20,30,20,0.25)'); fn(p, f); return { p, oc: '#2a2430' }; };
export function paintC16sideSpecial(kind, dir, f = 0) {
  if (!kind.startsWith('c16sx_')) return null;
  const P = Object.hasOwn(FINE, kind) && FINE[kind]; if (P) return { done: renderNpc(P[0], 2, (cv, F) => P[1](kit(cv, F).sub(0, -0.6, 0, 2), f % 2)) };
  const k = kind.slice(6); return Object.hasOwn(FIND, k) ? small(FIND[k], f) : null;
}
export const C16SIDE_SPECIALS = [...Object.keys(FINE), ...Object.keys(FIND).map((k) => `c16sx_${k}`)];

// ───── 氷の中の かげ ─────
const R = 4, IW = 74, IH = 62, ices = new Map();
// 氷の かたまりの 形（1 ＝ 1ドット）
const BODY = [[5, 60], [3, 40], [6, 22], [14, 9], [26, 4], [40, 2], [54, 6], [66, 15], [71, 32], [70, 60]];
function path(g, l) { g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
const hold = (w, h) => makeCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
// ぼかし: 小さく ちぢめて のばす（ctx.filter の ない 端末でも 同じ）
function soft(src, k) { if (k <= 1) return src; const a = hold(src.width / k, src.height / k), x = a.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(src, 0, 0, a.width, a.height); const b = hold(src.width, src.height), y = b.getContext('2d'); y.imageSmoothingEnabled = true; y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, b.width, b.height); return b; }
export function ice16(kind, sprite) { // sprite(名前) … その 生き物の 絵
  const had = ices.get(kind); if (had) return had;
  const [, i, h] = kind.split(':').map(Number), q = SHADOW28[i], src = q && sprite(q.npc ? q.mon : `mon:${q.mon}`);
  const c = hold(IW * R, IH * R), g = c.getContext('2d'); c.res = R; g.scale(R, R); g.imageSmoothingEnabled = true; g.lineJoin = 'round';
  const fill = g.createLinearGradient(0, 0, IW, IH); fill.addColorStop(0, '#dcf6ff'); fill.addColorStop(0.4, h > 2 ? '#c0ecff' : '#9cd4f4'); fill.addColorStop(1, h > 2 ? '#8cccf0' : '#5c9cd4');
  path(g, BODY); g.fillStyle = fill; g.fill(); g.save(); path(g, BODY); g.clip();
  const lit = g.createRadialGradient(38, 34, 4, 38, 34, 34); lit.addColorStop(0, h > 2 ? 'rgba(255,255,240,0.95)' : 'rgba(236,252,255,0.75)'); lit.addColorStop(1, 'rgba(236,252,255,0)'); g.fillStyle = lit; g.fillRect(0, 0, IW, IH);
  if (src) {
    const k = Math.min(52 / src.width, 38 / src.height), w = src.width * k, y1 = 49, w0 = Math.round(src.width * k * R), h0 = Math.round(src.height * k * R);
    const col = hold(w0, h0), x = col.getContext('2d'); x.imageSmoothingEnabled = k * R < 1; x.drawImage(src, 0, 0, w0, h0);
    const sh = hold(w0 + 40, h0 + 40), y = sh.getContext('2d'); y.drawImage(col, 20, 20); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#23467c'; y.fillRect(0, 0, sh.width, sh.height);
    const at = [38 - w / 2, y1 - src.height * k], pad = 20 / R;
    if (h < 3) { g.globalAlpha = [0.72, 0.84, 0.92][h]; g.drawImage(soft(sh, [9, 4, 1][h]), at[0] - pad, at[1] - pad, sh.width / R, sh.height / R); if (h === 2) { g.globalAlpha = 0.22; g.drawImage(col, at[0], at[1], w0 / R, h0 / R); } } else g.drawImage(col, at[0], at[1], w0 / R, h0 / R);
    g.globalAlpha = 1;
  }
  // 氷の 中の あわ・しも（すけて いない ほど 多い）
  const rnd = (n) => { const v = Math.sin(n * 91.7 + i * 13.3) * 43758.5; return v - Math.floor(v); };
  for (let n = 0; n < [26, 14, 7, 3][h]; n++) { g.fillStyle = `rgba(255,255,255,${0.3 + rnd(n) * 0.4})`; g.beginPath(); g.arc(8 + rnd(n + 50) * 58, 8 + rnd(n + 90) * 50, 0.4 + rnd(n + 130) * 1.1, 0, TAU); g.fill(); }
  if (h < 2) for (let n = 0; n < (h ? 3 : 7); n++) { const a = rnd(n + 7) * 74, b = rnd(n + 17) * 60, gr = g.createRadialGradient(a, b, 1, a, b, 13); gr.addColorStop(0, `rgba(240,252,255,${h ? 0.4 : 0.62})`); gr.addColorStop(1, 'rgba(240,252,255,0)'); g.fillStyle = gr; g.fillRect(a - 13, b - 13, 26, 26); }
  // 面の ひかり・ふち
  g.fillStyle = 'rgba(255,255,255,0.4)'; for (const l of [[[10, 56], [8, 30], [14, 16], [18, 14], [13, 32], [15, 56]], [[60, 14], [63, 17], [66, 34], [64, 40]], [[26, 8], [40, 5], [38, 8], [27, 11]]]) { path(g, l); g.fill(); }
  g.restore(); path(g, BODY); g.lineWidth = 1.6; g.strokeStyle = '#3c70a8'; g.stroke(); path(g, BODY.map(([x, y]) => [38 + (x - 38) * 0.955, 32 + (y - 32) * 0.95])); g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke();
  // 足もとの 雪
  g.fillStyle = '#eef8ff'; g.beginPath(); g.moveTo(0, 62); for (let x = 0; x <= IW; x += 6) g.lineTo(x, 57.4 + Math.sin(x * 0.7 + i) * 1.2); g.lineTo(IW, 62); g.fill();
  ices.set(kind, c); return c;
}
