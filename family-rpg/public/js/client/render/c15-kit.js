// 第5部の 絵の どうぐ kit（相棒の 絵 c15-buddy-art.js の kit と おなじ 物。船団の 人・チクタク・戦いの 絵が よむ）
//   ざひょうは F（at(...)）の 中。大きさを かえても おなじ 書き方で かける
import { shape, at, curve, lock, eye, ink, dot, mix } from './mon-fine-kit.js';

const LINE = '#4a2430';
export function kit(cv, F) {
  const s = F.s, R = (r) => (Array.isArray(r) ? r.map((v) => v * s) : r * s);
  return {
    cv, F, s, sub: (x, y, rot = 0, k = 1) => kit(cv, at(...F([x, y]), F.rot + rot, s * k)),
    part: (o = {}) => cv.part({ ol: 'line', ...o }),
    poly(l, m, o = {}, n = 4) { const id = cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast }); const g = { n: 'sphere', ...o }; if (o.sph) { const c = F([o.sph[0], o.sph[1]]); g.sph = [c[0], c[1], o.sph[2] * s, o.sph[3] * s]; } cv.poly(n ? shape(F.all(l), n) : F.all(l), m, g); return id; },
    ball(x, y, a, b, m, o = {}) { const id = cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast }); cv.ell(...F([x, y]), a * s, b * s, m, { ...o, rot: (o.rot || 0) + F.rot }); return id; },
    tube(p, r, m, o = {}) { const id = cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast, root: o.root }); const C = curve(F.all(p), 6), n = C.length - 1, q = R(r); cv.stroke(C, Array.isArray(q) ? C.map((_, i) => { const u = i / n * (q.length - 1), k = Math.min(q.length - 2, Math.floor(u)); return mix(q[k], q[k + 1], u - k); }) : q, m, { bias: o.bias || 0 }); return id; },
    lock(a, b, c, r, m, o = {}) { cv.part({ ol: 'line', cast: false }); lock(cv, F(a), F(b), F(c), r * s, m, { tip: 0.22, root: false, ...o }); },
    ink: (l, t = 3, c = LINE, n = 5) => ink(cv, n ? curve(F.all(l), n) : F.all(l), c, Math.max(2, Math.round(t * Math.sqrt(s)))),
    dot: (x, y, a, b, c) => dot(cv, ...F([x, y]), a * s, b * s, c),
    glow: (x, y, a, b, c, k) => cv.glaze(...F([x, y]), a * s, b * s, c, k),
    crease: (l, w, d, parts) => cv.crease(curve(F.all(l), 5), w * s, d, { parts }),
    eye: (x, y, w, h, o) => eye(cv, ...F([x, y]), w * s, h * s, o),
  };
}
