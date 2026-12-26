// レースの 画面（2D の 絵で 作る 形）: 本当の 場所の 道を、節ごとの 台形で おくから 手前へ かく
import { SEG } from '../../shared/data/race.js';
import { cl } from '../../shared/race-phys.js';
import { LOOKS, prop, paintSky, paintFar, mixC, sideObjs } from './race-art.js';

export const SEE0 = 100, FOG = 10; // 見える 節の 数・かすみの 段
export class Race2D {
  constructor(canvas) { this.cv = canvas; this.see = SEE0; this.x = canvas.getContext('2d', { alpha: false }); }
  setTrack(T) {
    this.T = T; this.L = LOOKS[T.id]; this.sky = null;
    const L = this.L; this.col = Array.from({ length: FOG + 1 }, (_, f) => { const t = (f / FOG) ** 1.6, m = (c) => mixC(c, L.haze, t); return { land: L.land.map(m), road: L.road.map(m), edge: L.edge.map(m), line: m(L.line), dash: m('#24407c'), dash2: m('#7fd8ff'), ramp: m('#7a3038'), ramp2: m('#e8c25a'), slow: m(L.slow) }; });
    this.side = T.S.map((_, i) => sideObjs(T.id, i, T.w));
  }
  size(w, h, k) { if (this.w === w && this.h === h && this.k === k) return; this.w = w; this.h = h; this.k = k; this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k); this.sky = null; }
  // cam … { X, Y, Z, a（向き）, s, hor（地平線の 高さ 0〜1）, f（ひろがり px） }、things … [{ s, x, y, c（絵）, h（大きさ m）, … }]（じゅんは 自由）
  draw(cam, things, now) {
    const SEE = this.see;
    const { x, w, h, k, T, L } = this, W = w * k, H = h * k, hy = cam.hor * H, F = cam.f * k, cx = W / 2, ca = Math.cos(cam.a), sa = Math.sin(cam.a);
    x.setTransform(1, 0, 0, 1, 0, 0);
    // 空と 遠くの 景色（向きに 合わせて 横へ ながれる）
    if (this.flat !== !!this.lite) { this.flat = !!this.lite; this.sky = null; }
    if (!this.sky) { const sw = Math.ceil(Math.max(W, H * 1.4)), sh = Math.ceil(hy + H * 0.12); this.sky = paintSky(T.id, sw, sh); this.far = [0, 1, 2].map((q) => paintFar(T.id, q, sw, Math.ceil(H * (0.2 - q * 0.03)))); if (this.lite) { const sx = this.sky.getContext('2d'); for (const c of this.far) sx.drawImage(c, 0, Math.round(hy - c.height + H * 0.012)); this.far = []; } } // 軽い 時は 空と 遠い 山を 1まいに
    const roll = (c, m, y) => { let q = Math.round((-(cam.a * m * c.width / 2.2) % c.width + c.width) % c.width) - c.width; for (; q < W; q += c.width) x.drawImage(c, q, y); };
    roll(this.sky, 0.25, 0); this.far.forEach((c, i) => roll(c, 0.35 + i * 0.16, Math.round(hy - c.height + H * 0.012)));
    // 節の かどを 画面へ
    const i0 = Math.max(0, Math.floor(cam.s / SEG)), pr = this.pr ||= []; let n = 0;
    for (let i = i0; i < Math.min(T.S.length, i0 + SEE); i++, n++) {
      const S = T.S[i]; if (n > 2 && Math.abs(S.a - cam.a) > 1.42) break; const dx = S.X - cam.X, dz = S.Z - cam.Z, z = Math.max(0.6, dx * sa + dz * ca), u = F / z, p = pr[n] ||= {}, rel = Math.cos(S.a - cam.a);
      p.i = i; p.z = z; p.x = cx + (dx * ca - dz * sa) * u; p.y = hy + (cam.Y - S.Y) * u; p.w = T.w * u * Math.max(0.3, rel); p.u = u;
    }
    x.fillStyle = L.haze; x.fillRect(0, hy - 1, W, H - hy + 1);
    const C = this.col, q4 = (c, ax, ay, aw, bx, by, bw) => { x.fillStyle = c; x.beginPath(); x.moveTo(ax - aw, ay); x.lineTo(ax + aw, ay); x.lineTo(bx + bw, by); x.lineTo(bx - bw, by); x.fill(); };
    const list = this.list ||= []; list.length = 0; this.cx = cx; this.hy = hy; this.F = F; for (const t of things) { const i = Math.floor(t.s / SEG) - i0; if (i >= 0 && i < n - 1) { t.n = i; list.push(t); } } list.sort((a, b) => b.s - a.s);
    let li = 0, skip = -1; const lite = this.lite, far2 = lite ? 14 : 30, flatAt = (i) => (T.at.get(i) || []).some((o) => o.k === 'dash' || o.k === 'slow' || o.k === 'ramp');
    for (let j = n - 2; j >= 0; j--) {
      let a = pr[j], b = pr[j + 1]; const a0 = a, m = pr[j - 1];
      // 遠くは、同じ 色の 2節を まとめて かく（見た目は 同じで、半分の 手間）
      const two = j > far2 && (a.i & 1) && m && m.y > a.y - 0.5 && a.y > b.y - 0.5 && !flatAt(a.i) && !flatAt(m.i); if (two) { a = m; skip = j - 1; }
      const fog = Math.min(FOG, Math.floor((j / SEE) * (FOG + 0.99))), c = C[fog], alt = (a.i >> 1) & 1;
      if ((two || skip !== j) && a.y > b.y - 0.5) {
        const y0 = Math.ceil(b.y), y1 = Math.ceil(a.y) + 1;
        if (y0 < H && y1 > 0) {
          x.fillStyle = c.land[(a.i >> 2) & 1]; x.fillRect(0, y0, W, Math.min(H, y1) - y0);
          q4(c.edge[alt], a.x, a.y + 1, a.w * 1.13, b.x, b.y, b.w * 1.13); q4(c.road[(a.i >> 2) & 1], a.x, a.y + 1, a.w, b.x, b.y, b.w);
          if (alt && j < (lite ? 30 : 60)) for (const d of [-0.33, 0.33]) q4(c.line, a.x + a.w * d, a.y, a.w * 0.018, b.x + b.w * d, b.y, b.w * 0.018);
          for (const o of T.at.get(a.i) || []) {
            const ox = o.x / T.w;
            if (o.k === 'dash') { q4(c.dash, a.x + a.w * ox, a.y, a.w * 0.22, b.x + b.w * ox, b.y, b.w * 0.22); const m = ((now / 240) % 1); q4(c.dash2, a.x + (b.x - a.x) * m + (a.w + (b.w - a.w) * m) * ox, a.y + (b.y - a.y) * m, a.w * 0.18, b.x + b.w * ox, b.y, b.w * 0.02); }
            if (o.k === 'slow') { x.fillStyle = c.slow; x.beginPath(); x.ellipse((a.x + b.x) / 2 + a.w * ox, (a.y + b.y) / 2, a.w * 0.3, Math.max(1, (a.y - b.y) * 0.62), 0, 0, 7); x.fill(); }
            if (o.k === 'ramp') { const up = b.u * 1.5; q4(c.ramp, a.x, a.y, a.w * 0.5, b.x, b.y - up, b.w * 0.5); for (const d of [-0.3, 0, 0.3]) q4(c.ramp2, a.x + a.w * d, a.y - (a.y - b.y + up) * 0.1, a.w * 0.1, b.x + b.w * d, b.y - up, b.w * 0.02); }
          }
        }
      }
      // この 節の 道ばたの 物と、乗り物
      a = a0; const S = this.side[a.i]; if (S) for (const o of S) { if (o.small && (lite || j > 34)) continue; this.put(prop(o.name), a.x + (o.x / T.w) * a.w, a.y, o.h * a.u, o.flip, j < 6 && !o.small ? cl((j - (o.h > 8 ? 2 : 0.5)) / 3.5, 0.0) : j > SEE - 14 ? (SEE - j) / 14 : 1, W); }
      for (const o of T.at.get(a.i) || []) { const X = a.x + (o.x / T.w) * a.w; if (o.k === 'rock') this.put(prop(L.rock), X, a.y, 2.9 * a.u, 0, 1, W); else if (o.k === 'gem') { if (!o.gone) this.put(prop('gem'), X, a.y - (0.5 + 0.15 * Math.sin(now / 200 + a.i)) * a.u, 1.9 * a.u, 0, 1, W, 0.55 + 0.45 * Math.abs(Math.cos(now / 420 + a.i))); } else if (o.k === 'sign') this.put(prop('sign'), X, a.y, 4.2 * a.u, o.d < 0, 1, W); }
      for (; li < list.length && list[li].n >= j; li++) { const t = list[li], v = t.s / SEG - i0 - j, X = a.x + (b.x - a.x) * v, Y = a.y + (b.y - a.y) * v, z = a.z + (b.z - a.z) * v, u = F / Math.max(0.6, z); this.thing(t, X + (t.x || 0) * u, Y, u); }
    }
  }
  put(c, X, Y, s, flip, al, W, sx = 1) { if (s < 2 || X + s < 0 || X - s > W) return; const x = this.x; if (al < 1) x.globalAlpha = al; const w = s * sx; if (flip) { x.save(); x.translate(X, 0); x.scale(-1, 1); x.drawImage(c, -w / 2, Y - s, w, s); x.restore(); } else x.drawImage(c, X - w / 2, Y - s, w, s); if (al < 1) x.globalAlpha = 1; }
  thing(t, X, Y, u) {
    const x = this.x; if (t.shadow !== 0) { x.fillStyle = 'rgba(30,20,50,.28)'; x.beginPath(); x.ellipse(X, Y, (t.shadow || 1.3) * u, 0.32 * u, 0, 0, 7); x.fill(); }
    if (!t.c) return; const h = t.h * u, w = h * t.c.width / t.c.height; x.save(); x.translate(X, Y - (t.y || 0) * u); if (t.under) t.under(x, u); if (t.rot) x.rotate(t.rot); if (t.sq) x.scale(1 / t.sq, t.sq); if (t.al !== undefined) x.globalAlpha = t.al; x.drawImage(t.c, -w / 2, -h + (t.foot || 0) * h, w, h); x.restore(); if (t.over) { x.save(); x.translate(X, Y - (t.y || 0) * u); t.over(x, u, h); x.restore(); }
  }
  close() { this.cv.width = this.cv.height = 1; }
}
