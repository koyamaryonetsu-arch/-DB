// 第5部 第2章 第4幕（第158回）: 地面に しく 1まいの 絵（map.prints の art つき。c15-scenery.js の printCanvas から よぶ）
//   { art: 'rootjoin', x, y, w: 15, h: 11 } … 赤い 根（左上）と 青い 根（右上）が まがって 下り、ねじれて 1本（MEET の もよう）に なる 所。合わせ目が 見えない
//     置き方: ROOTR は 絵の まん中から 左へ 5マスの 所を まん中に よこ 5マス、ROOTB は 右へ 5マス。どちらも 絵の 上から 2行めまで のばす（絵の 下に かくれる）。MEET は まん中に よこ 5マスで、絵の いちばん 下の 行から はじめる。ほかの マスは GROUND で よい
//     x・y は 絵の まん中の マス（せいすう）。w・h は きすう。もようは 地図の 場所で きまる ＝ となりの タイルと すじが つながる
import { rrPx, rbPx, meetPx } from './tiles-c16d.js';
import { wide } from './tiles-c15a.js';
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const ARM = 5; // 上の はしで、根の まん中が 絵の まん中から 何マス 横か
export function rootJoinSheet(p, makeCanvas) {
  const w = p.w || 15, h = p.h || 11, W = w * 16, H = h * 16, X0 = (p.x - (w - 1) / 2) * 16, Y0 = (p.y - (h - 1) / 2) * 16, cv = makeCanvas(W, H), g = cv.getContext('2d'), im = g.createImageData(W, H), memo = new Map(), col = (c) => { if (!memo.has(c)) memo.set(c, rgb(c)); return memo.get(c); };
  for (let y = 0; y < H; y++) {
    const u = y / H, off = 15 + (ARM * 16 - 15) * (1 - sm(0.12, 0.62, u)), hw = 33 - 14 * sm(0.14, 0.62, u), tw = sm(0.42, 0.9, u); // 横の はなれ・太さの 半分・ねじれの 強さ
    for (let x = 0; x < W; x++) {
      const X = X0 + x, Y = Y0 + y, dx = x + 0.5 - W / 2, s = dx < 0 ? -1 : 1, e = Math.abs(Math.abs(dx) - off), inner = Math.abs(dx) < off, wob = (wide(X, Y, 8, 1101) - 0.5) * 5 + (wide(X, Y, 4, 1103) - 0.5) * 2, d = hw + wob - e; if (d <= 0 && !(inner && off - hw < 1.5)) continue;
      const edge = inner && off - hw < 1.5 ? 99 : d, i = (y * W + x) * 4; let c;
      if (edge < 1.6) c = '#2c2850'; else {
        const own = (s < 0 ? rrPx : rbPx)(X + Math.round(-s * (ARM * 16 - off)), Y), a = X + Y * 0.5 + Math.sin(Y * Math.PI / 32) * 2, q = ((a % 16) + 16) % 16, k = Math.floor((((a % 32) + 32) % 32) / 16), mineK = s < 0 ? 0 : 1, seam = Math.abs(dx + Math.sin(Y * 0.13) * 3) < 1.2;
        // ちがう 色の 帯は、下へ 行くほど 太く なって まきつく
        if (tw > 0.985) c = meetPx(X, Y); else if (k !== mineK) { const r = Math.abs(q - 8.6), R0 = 8.4 * Math.min(1, tw * 1.25) - Math.max(0, Math.abs(dx) - 26) * 0.06 * (1 - tw); c = r < R0 - 1.4 ? meetPx(X, Y) : r < R0 ? '#2c2850' : own; } else c = tw * 1.3 + (wide(X, Y, 8, 1105) - 0.5) * 0.5 > 0.62 ? meetPx(X, Y) : own;
        if (seam && tw < 0.3 && off - hw < 1.5) c = '#2c2850';
        if (edge < 4 && c !== '#2c2850') { const v = col(c); im.data[i] = v[0] * 0.78; im.data[i + 1] = v[1] * 0.78; im.data[i + 2] = v[2] * 0.84; im.data[i + 3] = 255; continue; }
      }
      const v = col(c); im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0); cv.pr = 16; return cv;
}
