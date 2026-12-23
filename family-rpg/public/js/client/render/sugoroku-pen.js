// 第141回 B組: すごろくの 小さい 絵（マスの しるし・手に入れた 物）を かく どうぐ
//   ざひょう … まんなかが (0, 0)、わくは −50〜50。光は ひだりうえ。外の 線は こい むらさき（主人公・魔物の 線と おなじ）
//   1まい かいたら おぼえて おいて、毎コマは 絵を おくだけ（spriteOf）
export const INK = '#1b1330';
export const GOLD = '#f2b92e', SILVER = '#b9c6dc', WOOD = '#a5662c', WHITE = '#f6f1e4', RED = '#dd3b46';
const TAU = Math.PI * 2;

// k > 1 … 白へ・k < 1 … くらい（少し むらさきへ）
export function tone(hex, k) {
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255], to = k > 1 ? [255, 250, 232] : [30, 14, 52], t = k > 1 ? Math.min(1, k - 1) : 1 - k;
  return `rgb(${c.map((v, i) => Math.round(v + (to[i] - v) * t)).join(',')})`;
}

export class Pen {
  constructor(x) { this.x = x; this.lw = 5; }
  path(d) { return typeof d === 'string' ? new Path2D(d) : d; }
  // 形を ぬる: 外の 線 → 地の 色 → みぎしたの かげ → ひだりうえの 光
  //   o: { line … 線の 太さ, ink, sh … かげの 太さ, hi … 光の 太さ, flat }
  fill(d, col, o = {}) {
    const { x } = this, p = this.path(d), lw = o.line ?? this.lw;
    if (lw) { x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = o.ink || INK; x.lineWidth = lw * 2; x.stroke(p); }
    x.save();
    x.clip(p);
    x.fillStyle = col;
    x.fillRect(-90, -90, 180, 180);
    if (!o.flat) {
      const moon = (dx, dy, c) => {
        const q = new Path2D('M-200-200H200V200H-200Z');
        q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy]));
        x.fillStyle = c;
        x.fill(q, 'evenodd');
      };
      const s = o.sh ?? 6, h = o.hi ?? 3.4;
      moon(-s, -s, tone(col, 0.72));
      moon(-s * 0.45, -s * 0.45, tone(col, 0.55));
      moon(h, h, tone(col, 1.5));
    }
    x.restore();
    return p;
  }
  // 線だけ（中の もよう）
  stroke(d, col = INK, w = 3) {
    const { x } = this;
    x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = col; x.lineWidth = w;
    x.stroke(this.path(d));
  }
  // ふとい 線の 形（外の 線つき。つえ・旗ざお など）
  rod(d, col, w = 8) {
    const p = this.path(d);
    this.stroke(p, INK, w + this.lw * 2);
    this.stroke(p, tone(col, 0.66), w);
    const { x } = this;
    x.save(); x.translate(-w * 0.14, -w * 0.14);
    this.stroke(p, col, w * 0.66);
    x.translate(-w * 0.1, -w * 0.1);
    this.stroke(p, tone(col, 1.5), w * 0.2);
    x.restore();
  }
  ball(cx, cy, rx, ry, col, o) { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, TAU); return this.fill(p, col, o); }
  dot(cx, cy, r, col, ry = r) { const { x } = this; x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, r, ry, 0, 0, TAU); x.fill(); }
  glint(cx, cy, r = 7, col = '#ffffff') {
    const { x } = this;
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r);
    x.fill();
  }
  glow(cx, cy, r, col, a = 0.8) {
    const { x } = this, g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.save(); x.globalAlpha = a; x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore();
  }
  // 数や ×2（ふちどりの ある 字）
  text(t, cx, cy, size, col = '#fff', w = 9) {
    const { x } = this;
    x.font = `900 ${size}px 'Arial Rounded MT Bold', 'Hiragino Maru Gothic ProN', 'M PLUS Rounded 1c', Arial, sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.strokeStyle = INK; x.lineWidth = w; x.strokeText(t, cx, cy);
    x.fillStyle = tone(col, 0.72); x.fillText(t, cx, cy);
    x.save(); x.beginPath(); x.rect(cx - 90, cy - size, 180, size * 1.02); x.clip(); x.fillStyle = col; x.fillText(t, cx, cy); x.restore();
  }
  at(dx, dy, s, r, fn) { const { x } = this; x.save(); x.translate(dx, dy); if (r) x.rotate(r); if (s !== 1) x.scale(s, s); fn(this); x.restore(); }
  star(cx, cy, r, col, o = {}) { return this.fill(starD(cx, cy, r, o.n || 5, o.in || 0.5, o.rot || 0), col, o); }
}
export function starD(cx, cy, r, n = 5, k = 0.5, rot = 0) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + rot + (i * Math.PI) / n, q = i % 2 ? r * k : r;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * q).toFixed(2)} ${(cy + Math.sin(a) * q).toFixed(2)}`;
  }
  return `${d}Z`;
}
export const boxD = (x, y, w, h, r = 4) => { const p = new Path2D(); if (p.roundRect) p.roundRect(x, y, w, h, r); else p.rect(x, y, w, h); return p; };

// px 画素の 正方形に 1まい かく。fn(pen)
export function makeSprite(px, fn) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.max(8, Math.round(px));
  const x = c.getContext('2d');
  x.scale(c.width / 100, c.height / 100);
  x.translate(50, 50);
  fn(new Pen(x));
  return c;
}
