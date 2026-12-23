// 乗り物・大鳥・竜・すごろくの こまに のせる 人の 絵の おきかた（こまかさ 4 と 8 の どちらでも おなじ いちに）
//
// 人の 絵は 3とおり:
//   ・これまでの 32×42 の わく いっぱいの キャンバス（res 4 の 64×84）
//   ・まわりに よはくの ある キャンバス（hero-preview.js の heroStill。c.mg … よはく）
//   ・よはくを 切りとった コマ（hero-cache.js。c.ax・c.ay … 足もと）
// riderPart → { c: キャンバス, k: 1マスの ドット数, x, y: わくの 左上からの ずれ, w, h: 大きさ（マス）}
export const FRAME_W = 32, FRAME_H = 42;

export function riderPart(r) {
  const c = r.ax !== undefined ? r.canvas() : r;
  if (!c) return null;
  const res = r.res || 4, k = res / 2;
  let x = 0, y = 0;
  if (r.ax !== undefined) { x = 16 - r.ax * 2; y = FRAME_H - 6 - r.ay * 2; } else if (r.mg) { x = -r.mg.l; y = -r.mg.t; }
  return { c, k, x, y, w: c.width / k, h: c.height / k };
}

// ctx は res 4 の ドットの ものさし（1マス = 2）。X・Y … わくの 左上、rows … わくの 上から 何マス 見せるか、flip … 左右 はんてん
export function drawRider(ctx, r, X, Y, rows = FRAME_H + 2, flip = false) {
  const p = riderPart(r);
  if (!p) return;
  const sh = Math.min(p.c.height, Math.round((rows - p.y) * p.k));
  if (sh <= 0) return;
  ctx.save();
  ctx.translate(X, Y);
  if (flip) { ctx.translate(FRAME_W * 2, 0); ctx.scale(-1, 1); }
  ctx.drawImage(p.c, 0, 0, p.c.width, sh, p.x * 2, p.y * 2, p.w * 2, (sh / p.k) * 2);
  ctx.restore();
}

// 絵の おぼえがき（大きさの 上限つき。長く 使って いない ものから、2.5D の テクスチャ（dropTex）も いっしょに すてる）
export class CanvasLru {
  constructor(mb) { this.cap = mb * 1048576; this.bytes = 0; this.m = new Map(); }
  get(k) {
    const c = this.m.get(k);
    if (c) { this.m.delete(k); this.m.set(k, c); }
    return c;
  }
  set(k, c) {
    this.m.set(k, c);
    this.bytes += c.width * c.height * 4;
    for (const [q, o] of this.m) {
      if (this.bytes <= this.cap || q === k) break;
      this.m.delete(q);
      this.bytes -= o.width * o.height * 4;
      o.dropTex?.();
    }
    return c;
  }
}
