// 2D の 地面の 紙: 画面に 入る マスを 1まいの 小さな 紙に ならべて おき、画面へは まとめて かく（1コマ 約400回 → 1〜4回）
//   ・紙は 1マス 16ドット。マスの (x, y) は 紙の (x mod 横, y mod たて) に おく ＝ 歩いても、新しく 見えた 列だけ かけば よい
//   ・どの マスに どの 絵が かいて あるかを おぼえて おき、絵が かわった マス（水の 動き・とびら・色の ない 大地）だけ かき直す。地図が かわっても おなじ しくみで あう
//   ・画面の こまかさは 整数ばいで、なめらかに しないで かくので、1マスずつ かいた 時と おなじ 画素
import { makeCanvas } from './pixel.js';
const S = 16;
export class GroundLayer {
  constructor() { this.w = this.h = 0; }
  // vw, vh … 画面の 大きさ（ドット）。マスの 数が 足りる 紙に
  fit(vw, vh) {
    const w = Math.ceil(vw / S) + 1, h = Math.ceil(vh / S) + 1; if (w === this.w && h === this.h) return this;
    this.w = w; this.h = h; this.c = makeCanvas(w * S, h * S); this.g = this.c.getContext('2d'); this.g.imageSmoothingEnabled = false; this.on = new Array(w * h).fill(null); return this;
  }
  put(x, y, c) { // c … マスの 絵（null は すきま）
    const a = x % this.w, b = y % this.h, i = b * this.w + a; if (this.on[i] === c) return; this.on[i] = c; this.g.clearRect(a * S, b * S, S, S); if (c) this.g.drawImage(c, a * S, b * S);
  }
  draw(ctx, camX, camY, x0, y0, x1, y1) { // 紙の はしを またぐ 所で 分ける
    for (let y = y0; y <= y1;) { const b = y % this.h, n = Math.min(y1 - y + 1, this.h - b); for (let x = x0; x <= x1;) { const a = x % this.w, m = Math.min(x1 - x + 1, this.w - a); ctx.drawImage(this.c, a * S, b * S, m * S, n * S, x * S - camX, y * S - camY, m * S, n * S); x += m; } y += n; }
  }
}
