// レースの 画面（3D の 形）: 同じ 道・同じ カメラを three.js で。race-2d.js と 使い方は 同じ（どちらが 軽いか くらべる 試作）
import * as THREE from '../../../vendor/three.min.js';
import { SEG } from '../../shared/data/race.js';
import { LOOKS, prop, paintSky, paintFar, sideObjs } from './race-art.js';
import { SEE } from './race-2d.js';

const col = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = ''; t.generateMipmaps = false; t.minFilter = 1006; return t; };
const MAXQ = 700;
export class Race3D {
  constructor(canvas) {
    this.cv = canvas; this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); this.r.outputColorSpace = 'srgb-linear'; this.r.autoClear = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, 0.8, 460); this.back = new THREE.Scene(); this.ortho = new THREE.PerspectiveCamera(); this.ortho.projectionMatrix.makeOrthographic(0, 1, 1, 0, -1, 1); this.ortho.projectionMatrixInverse.copy(this.ortho.projectionMatrix).invert(); this.tx = new Map(); this.pool = [];
  }
  size(w, h, k) { if (this.w === w && this.h === h && this.k === k) return; this.w = w; this.h = h; this.k = k; this.r.setPixelRatio(k); this.r.setSize(w, h, false); this.sky = null; }
  setTrack(T) {
    this.T = T; const L = this.L = LOOKS[T.id]; this.sky = null; this.scene.clear(); this.scene.fog = new THREE.Fog(0, 130, SEE * SEG); this.scene.fog.color.setRGB(...col(L.haze));
    this.side = T.S.map((_, i) => sideObjs(T.id, i, T.w));
    // 道と 地面（節の じゅん。見える 分だけ かく）
    const pos = [], cc = [], land = L.land.map(col), road = L.road.map(col), edge = L.edge.map(col), line = col(L.line), ROAD = T.w, n = T.S.length - 1, E = ROAD * 1.13, FAR = 170;
    const pt = (i, x, y) => { const S = T.S[i]; return [S.X + Math.cos(S.a) * x, S.Y + y, S.Z - Math.sin(S.a) * x]; };
    const quad = (i, x0, x1, y0, y1, c, yb0 = y0, yb1 = y1) => { const a = pt(i, x0, y0), b = pt(i, x1, y1), d = pt(i + 1, x0, yb0), e = pt(i + 1, x1, yb1); for (const p of [a, b, d, b, e, d]) { pos.push(...p); cc.push(...c); } };
    for (let i = 0; i < n; i++) {
      const g = land[(i >> 2) & 1], ed = edge[(i >> 1) & 1];
      quad(i, -FAR, -E, -0.5, 0, g); quad(i, -E, -ROAD, 0, 0, ed); quad(i, -ROAD, ROAD, 0, 0, road[(i >> 2) & 1]); quad(i, ROAD, E, 0, 0, ed); quad(i, E, FAR, 0, -0.5, g);
      const q = (i >> 1) & 1 ? 0.03 : -0.3; for (const d of [-0.33, 0.33]) quad(i, ROAD * (d - 0.018), ROAD * (d + 0.018), q, q, line);
    }
    this.per = 42;
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); G.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cc), 3));
    this.road = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.road.frustumCulled = false; this.scene.add(this.road);
    // 道の 上の しるし（加速・足とり・ジャンプ台）
    pos.length = cc.length = 0;
    for (const o of T.objs) { if (o.i >= n) continue; const X = o.x; if (o.k === 'dash') { quad(o.i, X - ROAD * 0.24, X + ROAD * 0.24, 0.05, 0.05, col('#24407c')); for (const d of [0.2]) quad(o.i, X - ROAD * d, X + ROAD * d * 0.1, 0.07, 0.07, col('#7fd8ff')); } if (o.k === 'slow') quad(o.i, X - ROAD * 0.3, X + ROAD * 0.3, 0.05, 0.05, col(L.slow)); if (o.k === 'ramp') { quad(o.i, -ROAD * 0.5, ROAD * 0.5, 0.05, 0.05, col('#7a3038'), 1.5, 1.5); for (const d of [-0.3, 0, 0.3]) quad(o.i, ROAD * (d - 0.08), ROAD * (d + 0.08), 0.1, 0.1, col('#e8c25a'), 1.55, 1.55); } }
    const G2 = new THREE.BufferGeometry(); G2.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); G2.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cc), 3)); const M2 = new THREE.Mesh(G2, this.road.material); M2.frustumCulled = false; this.scene.add(M2);
    // 立てる 絵: 1まいの 絵に あつめて、1回で かく
    const names = [...new Set([...L.side.map((q) => q[0]), ...L.tuft, L.rock, 'gem', 'sign'])], at = document.createElement('canvas'); at.width = at.height = 1024; const ax = at.getContext('2d'); this.uv = {}; names.forEach((q, i) => { const X = (i % 4) * 256, Y = Math.floor(i / 4) * 256; ax.drawImage(prop(q), X, Y); this.uv[q] = [(X + 1) / 1024, 1 - (Y + 1) / 1024, (X + 255) / 1024, 1 - (Y + 255) / 1024]; });
    const Q = this.quads = new THREE.BufferGeometry(), idx = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) idx.set([0, 1, 2, 2, 1, 3].map((v) => v + i * 4), i * 6);
    Q.setIndex(new THREE.BufferAttribute(idx, 1)); this.qp = new THREE.BufferAttribute(new Float32Array(MAXQ * 12), 3).setUsage(35048); this.qu = new THREE.BufferAttribute(new Float32Array(MAXQ * 8), 2).setUsage(35048); Q.setAttribute('position', this.qp); Q.setAttribute('uv', this.qu);
    const m = new THREE.Mesh(Q, new THREE.MeshBasicMaterial({ map: tex(at), alphaTest: 0.5, side: THREE.DoubleSide })); m.frustumCulled = false; this.scene.add(m); this.pool = [];
  }
  draw(cam, things, now) {
    const { w, h, T, L } = this, H = h, W = w;
    if (!this.sky) { const k = Math.min(1.5, this.k), sw = Math.ceil(Math.max(W, H * 1.4) * k), sh = Math.ceil(H * k); const c = document.createElement('canvas'); c.width = sw; c.height = sh; const x = c.getContext('2d'), hy = cam.hor * sh; x.fillStyle = L.haze; x.fillRect(0, 0, sw, sh); x.drawImage(paintSky(T.id, sw, Math.ceil(hy + sh * 0.12)), 0, 0); for (const q of [0, 1, 2]) { const f = paintFar(T.id, q, sw, Math.ceil(sh * (0.2 - q * 0.03))); x.drawImage(f, 0, Math.round(hy - f.height + sh * 0.012)); } x.fillRect(0, hy + sh * 0.012, sw, sh); this.back.clear(); const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = (W * k) / sw; this.sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0), new THREE.MeshBasicMaterial({ map: t, depthTest: false, depthWrite: false })); this.back.add(this.sky); }
    this.sky.material.map.offset.x = (cam.a * 0.45 / 2.2 * 2) % 1;
    const C = this.cam; C.fov = (2 * Math.atan(H / 2 / cam.f) * 180) / Math.PI; C.aspect = W / H; C.setViewOffset(W, H, 0, H * (0.5 - cam.hor), W, H); C.up.set(0, 1, 0); C.position.set(cam.X, cam.Y, cam.Z); C.lookAt(cam.X + Math.sin(cam.a), cam.Y, cam.Z + Math.cos(cam.a)); C.scale.x = -1;
    const i0 = Math.max(0, Math.floor(cam.s / SEG)); let i1 = Math.min(T.S.length - 2, i0 + SEE); for (let i = i0 + 2; i < i1; i++) if (Math.abs(T.S[i].a - cam.a) > 1.5) { i1 = i; break; } this.road.geometry.setDrawRange(i0 * this.per, (i1 - i0) * this.per);
    const rx = Math.cos(cam.a), rz = -Math.sin(cam.a), P = this.qp.array, U = this.qu.array; let n = 0;
    const add = (name, X, Y, Z, s, flip, sx = 1) => { if (n >= MAXQ) return; const q = this.uv[name], a = (s / 2) * sx, b = n * 12, c = n * 8; P.set([X - rx * a, Y + s, Z - rz * a, X + rx * a, Y + s, Z + rz * a, X - rx * a, Y, Z - rz * a, X + rx * a, Y, Z + rz * a], b); const [l, t, r, d] = flip ? [q[2], q[1], q[0], q[3]] : q; U.set([l, t, r, t, l, d, r, d], c); n++; };
    for (let i = i0 + 1; i < i1; i++) { const S = T.S[i], sx = Math.cos(S.a), sz = -Math.sin(S.a), put = (nm, x, y, s, f, k) => add(nm, S.X + sx * x, S.Y + y, S.Z + sz * x, s, f, k); for (const o of this.side[i]) if (!o.small || i - i0 < 34) put(o.name, o.x, -0.05, o.h, o.flip); for (const o of T.at.get(i) || []) if (o.k === 'rock') put(L.rock, o.x, 0, 2.9); else if (o.k === 'gem') { if (!o.gone) put('gem', o.x, 0.5 + 0.15 * Math.sin(now / 200 + i), 1.9, 0, 0.55 + 0.45 * Math.abs(Math.cos(now / 420 + i))); } else if (o.k === 'sign') put('sign', o.x, 0, 4.2, o.d < 0); }
    this.quads.setDrawRange(0, n * 6); this.qp.needsUpdate = this.qu.needsUpdate = true;
    things.forEach((t, i) => { let m = this.pool[i]; if (!m) { m = this.pool[i] = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ alphaTest: 0.5, side: THREE.DoubleSide })); m.frustumCulled = false; this.scene.add(m); } m.visible = !!t.c; if (!t.c) return; let x = this.tx.get(t.c); if (!x) this.tx.set(t.c, (x = tex(t.c))); if (m.material.map !== x) { const had = !!m.material.map; m.material.map = x; if (!had) m.material.needsUpdate = true; } const f = Math.max(0, t.s / SEG), j = Math.min(T.S.length - 2, Math.floor(f)), u = f - j, A = T.S[j], B = T.S[j + 1], a = A.a; m.position.set(A.X + (B.X - A.X) * u + Math.cos(a) * t.x, A.Y + (B.Y - A.Y) * u + (t.y || 0) - (t.foot || 0) * t.h, A.Z + (B.Z - A.Z) * u - Math.sin(a) * t.x); m.rotation.set(0, cam.a, 0); m.scale.set((t.h * t.c.width) / t.c.height, t.h, 1); });
    for (let i = things.length; i < this.pool.length; i++) this.pool[i].visible = false;
    this.r.clear(); this.r.render(this.back, this.ortho); this.r.clearDepth(); this.r.render(this.scene, C);
  }
  close() { this.r.dispose(); }
}
