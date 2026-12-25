// 第5部 第1章 第4幕（第154回）: フィールドを 歩く 大あごの王（画面の 半分の 大きさ）。2D と 2.5D で おなじ 形
//   どこに いるか・足の 場所は shared/c15d-king.js（時刻だけで きまる）。部品の 絵は c15d-king-parts.js、つなぐ どうぐは 首長の c15-dino.js
//   地図: map.king ／ 台本: field.king15 = { x, y, dir（-1・1 か 'left'・'right'）, act: ''・'roar'（ほえる）・'sniff'（においを かぐ）・'kneel'（頭を 下げる）・'shut'（目を とじる）, s? }（null で 消す）
//   よぶ 所（field.js・field3d.js。首長の herdShadow2D・herdObjs2D・Herd3D の となり）: kingShadow2D・kingObjs2D・King3D
//   ※ 12/24 に 消えた ファイルを、合格した 画像と 説明から 書き直した もの
import { rigid, strip, chain, kneeOf, DinoSet, drawQuads2D, herdShadow } from './c15-dino.js';
import { KING, kingNow, kingFeet } from '../../shared/c15d-king.js';
import { LEG } from './c15d-king-art.js';
import { KING_NECK, KING_TAIL } from './c15d-king-parts.js';
import { kingQs, king17 } from '../c15d-view.js'; // 足音の 道（world/qv-scenes-c15d.js）

const TS = 16, TAU = Math.PI * 2, DZ = 0.8, mix = (a, b, t) => a + (b - a) * t;
const ORDER = ['torso', 'low', 'head_roar', 'head', 'head_shut', 'thigh', 'tail', 'shin', 'foot', 'arm'], DARK = ['thigh', 'shin', 'foot', 'arm'];
let set = null;
export function kingSet() { if (!set) set = new DinoSet('king', (globalThis.navigator?.deviceMemory || 8) <= 2, ORDER, DARK, 384); set.start(); return set; }

// 台本の monReady 'c15dx_king': 王の 部品が ぜんぶ できるまで 待つ（長くても ms）
export const kingReady = (ms) => new Promise((ok) => { const s = kingSet(), end = performance.now() + ms, go = () => (s.ready || performance.now() > end ? ok() : setTimeout(go, 60)); go(); });

// いまの 王（1フレームに 1回）→ 0 か 1ぴきの ならび
export function kingOf(f) {
  const now = f.game?.sky?.now?.() ?? Date.now(), m = f.map, M = f.kingMem;
  if (M?.now === now && M.m === m && M.k === f.king15) return M.list;
  if (m?.king || king17(f)) kingSet(); // 谷の 奥に 入ったら、出る 前に 絵を 作り はじめる
  let d = null; const k = m?.king, own = f.king15, qs = own ? null : kingQs(f);
  if (own) d = { x: own.x, y: own.y, dir: own.dir === 'right' || own.dir === 1 ? 1 : -1, s: own.s || k?.s || KING.s, dist: 0, go: 0, act: own.act || '', look: 0 };
  else if (qs) d = qs;
  else if (own !== null && k && (!k.flag || f.hasFlag(k.flag)) && !(k.not && f.hasFlag(k.not))) d = kingNow(k, now);
  if (d) { d.t = now; const o = M?.list[0]; d.at = o && o.act === d.act ? o.at : now; } // at … しぐさの はじまり
  f.kingMem = { now, m, k: own, list: d ? [d] : [] };
  return f.kingMem.list;
}

// 1ぴきを 四角の ならびに（c15-dino.js の poseLongneck と おなじ 形）。dz … 手前・おくの 足の、画面での 上下の ずれ
export function poseKing(d, dz) {
  const s = d.s, out = [], t = d.t / 1000, ease = Math.min(1, (d.t - d.at) / 450), low = d.act === 'kneel' ? ease : 0, roar = d.act === 'roar' ? ease * (0.94 + 0.06 * Math.sin(t * 38)) : 0, sniff = d.act === 'sniff' ? ease : d.look || 0;
  const ph = d.dist / ((KING.stride / KING.duty / 16) * s) * TAU, br = Math.sin(t * 1.7), step = d.go ? Math.sin(ph * 2 + 0.7) : 0;
  const hip = mix(KING.hip, 56, low) + br * 0.9 + step * 2.2, tilt = mix(0.02, -0.17, low) + roar * 0.17 - sniff * 0.09 * (1 - low) + (d.go ? Math.sin(ph) * 0.012 : 0), H = hip * s, c = Math.cos(tilt), n = Math.sin(tilt);
  const B = (x, y) => [(x * c - y * n) * s, H - (x * n + y * c) * s], q = (part, g, p, a, sh = '') => rigid(out, 'king', part, g, p, a, s, 1, sh);
  const F = d.go || !low ? kingFeet(d) : kingFeet(d).map((f) => ({ ...f, dx: mix(f.dx, f.side > 0 ? 24 : -14, low) }));
  const leg = (f, g) => {
    const sh = f.side > 0 ? '' : '~d', gr = f.side > 0 ? -dz : dz, J = B(...(f.side > 0 ? [-2, 4] : [6, 6])); J[1] += gr * 0.4;
    const pitch = f.down ? 0 : -0.62 * Math.sin(Math.PI * Math.min(1, (f.p - KING.duty) / (1 - KING.duty) * 1.12)), an = [(-f.dx + 4) * s, gr + (LEG.foot - 1 + f.up) * s], k = Math.max(1, Math.hypot(an[0] - J[0], an[1] - J[1]) / ((LEG.thigh + LEG.shin) * 0.995 * s));
    const kn = kneeOf(J, an, LEG.thigh * s * k, LEG.shin * s * k, 1), ang = (a, b) => -(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2);
    rigid(out, 'king', 'foot', g, an, pitch, s, 1, sh); rigid(out, 'king', 'shin', g, kn, ang(kn, an), s, k, sh); rigid(out, 'king', 'thigh', g, J, ang(J, kn), s, k, sh);
    // 足が ついた 時の 砂ぼこり
    if (d.go && f.down && f.p < 0.16) { const u = f.p / 0.16; for (const e of [-1, 1]) { const r = (9 + 13 * u) * s, x = an[0] + (e * (14 + 18 * u) - 8) * s, y = gr + (4 + 7 * u) * s; out.push({ part: 'dust', g, sh: '', a: 0.66 * (1 - u), p: [[x - r, y + r * 0.7], [x - r, y - r * 0.7], [x + r, y - r * 0.7], [x + r, y + r * 0.7]], uv: [0, 0, 1, 1] }); } }
  };
  for (const f of F) if (f.side < 0) leg(f, 'far');
  const w1 = Math.sin(t * 1.05 + 0.4), w2 = Math.sin(t * 1.05 - 0.8);
  for (const n of [7, 9]) strip(out, 'king', 'tail', 'body', chain(B(30, -4), KING_TAIL * s, n, (u) => -tilt + mix(mix(-0.1, 0.78, u), mix(-0.5, 0.75, u * u), low) + w1 * 0.05 + w2 * 0.12 * u + (d.go ? Math.sin(ph - u * 2) * 0.05 * u : 0)), s, false); // 2かい かさねて、まがった 所の すき間を うめる
  q('arm', 'body', B(-46, 12), tilt + 0.24 + br * 0.05, '~d');
  const lo = low > 0.5, name = lo ? 'low' : 'torso'; q(name, 'body', B(0, 0), tilt);
  const blink = (d.t % 4700) < 160, part = d.act === 'roar' && roar > 0.3 ? 'head_roar' : d.act === 'shut' || lo || blink ? 'head_shut' : 'head';
  q(part, 'body', B(...KING_NECK[name]), lo ? 0 : 0.05 + roar * 0.44 - sniff * (0.32 + 0.05 * Math.sin(t * 3.1)) + (d.go ? Math.sin(ph * 2 + 1.6) * 0.022 : br * 0.012));
  q('arm', 'body', B(-54, 14), tilt - 0.06 + br * 0.07);
  for (const f of F) if (f.side > 0) leg(f, 'near');
  if (d.dir > 0) for (const o of out) o.p = o.p.map(([x, y]) => [-x, y]);
  return out;
}

// ───────────── 2D ─────────────
const SH = { w: 216, h: 48, x: 102, y: 24, k: 1.22 }; // 影（首長の herdShadow を つかう）
export function kingShadow2D(f, ctx, camX, camY, vw) {
  for (const d of kingOf(f)) {
    const x = d.x * TS - camX, y = d.y * TS - camY, k = d.s * SH.k; if (x < -230 || x > vw + 230) continue;
    ctx.imageSmoothingEnabled = true; ctx.save(); ctx.translate(x, y); if (d.dir > 0) ctx.scale(-1, 1); ctx.drawImage(herdShadow(), -SH.x * k, -SH.y * k, SH.w * k, SH.h * k); ctx.restore(); ctx.imageSmoothingEnabled = false;
  }
}
export function kingObjs2D(f, ctx, objs, camX, camY, vw) {
  for (const d of kingOf(f)) {
    const X = d.x * TS - camX, Y = (d.y - (d.up || 0)) * TS - camY; if (X < -260 || X > vw + 260) continue;
    const A = kingSet(), gz = KING.side * d.s, Q = poseKing(d, gz * TS * DZ), of = (g) => Q.filter((q) => q.g === g);
    objs.push({ y: d.y - gz, draw: () => drawQuads2D(ctx, A, of('far'), X, Y) }, { y: d.y - 0.1, draw: () => drawQuads2D(ctx, A, of('body'), X, Y) }, { y: d.y + gz, draw: () => drawQuads2D(ctx, A, of('near'), X, Y) });
  }
}

// ───────────── 2.5D ─────────────
export class King3D {
  constructor(THREE, scene, UP) {
    Object.assign(this, { THREE, scene, UP }); this.list = []; this.g = new THREE.BufferGeometry(); this.cap = 0;
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: 2, vertexColors: true }); this.mesh = new THREE.Mesh(this.g, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
  }
  room(n) {
    if (n <= this.cap) return;
    this.cap = Math.ceil(n * 1.3); const { THREE } = this, idx = [], c = this.cap, B = (k, v = 0) => new THREE.Float32BufferAttribute(new Float32Array(c * 4 * k).fill(v), k);
    this.pos = B(3); this.uv = B(2); this.col = B(4, 1); for (let i = 0; i < c; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    this.g.setAttribute('position', this.pos); this.g.setAttribute('uv', this.uv); this.g.setAttribute('color', this.col); this.g.setIndex(idx);
  }
  update(f, cam, PULL, SIN) {
    const list = (this.list = kingOf(f)), { THREE, UP } = this;
    if (!list.length) { this.clear(); return; }
    const A = kingSet();
    if (this.ver !== A.ver) {
      const t = performance.now(); // できた 物から（まとめて 送る）
      if (A.ready || !this.tex || t - (this.at || 0) > 400) { this.at = t; this.ver = A.ver; if (!this.tex) { this.tex = new THREE.CanvasTexture(A.canvas); this.tex.colorSpace = 'srgb'; this.tex.generateMipmaps = true; this.tex.magFilter = 1006; this.tex.minFilter = 1008; this.mat.map = this.tex; this.mat.needsUpdate = true; } else this.tex.needsUpdate = true; }
    }
    if (!this.shade) { const t = new THREE.CanvasTexture(herdShadow()), g = new THREE.PlaneGeometry(SH.w / TS, SH.h / TS); t.colorSpace = 'srgb'; g.rotateX(-Math.PI / 2); g.translate((SH.w / 2 - SH.x) / TS, 0, 0); this.shade = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); this.shade.renderOrder = 1; this.scene.add(this.shade); }
    const d = list[0], on = Math.abs(d.x - f.me.x) < 36, gz = KING.side * d.s, lift = gz * TS * SIN, Q = on ? poseKing(d, lift).filter((q) => q.part === 'dust' || A.has(q.part)) : []; // 手前・おくの 足は、ほんとうの 場所に 立てる（画面での 場所は おなじ）
    this.room(Math.max(1, Q.length)); const P = this.pos.array, U = this.uv.array, C = this.col.array;
    Q.forEach((q, i) => {
      const [ax, ay, w, h] = A.at[q.part + q.sh], [u0, v0, u1, v1] = q.uv, u = [u0, u0, u1, u1], v = [v0, v1, v1, v0], z = q.g === 'far' ? -gz : q.g === 'near' ? gz : 0, up = q.g === 'far' ? -lift : q.g === 'near' ? lift : 0;
      for (let k = 0; k < 4; k++) { const Y = (q.p[k][1] + up) / TS + (d.up || 0), o = i * 12 + k * 3, lay = i * 0.0006; P[o] = d.x + q.p[k][0] / TS + UP.x * Y; P[o + 1] = UP.y * Y + lay * 0.6; P[o + 2] = d.y + z + UP.z * Y + lay; U[i * 8 + k * 2] = (ax + 0.15 + u[k] * (w - 0.3)) / A.w; U[i * 8 + k * 2 + 1] = 1 - (ay + 0.15 + v[k] * (h - 0.3)) / A.h; C[i * 16 + k * 4 + 3] = q.a ?? 1; }
    });
    this.g.setDrawRange(0, Q.length * 6); this.pos.needsUpdate = this.uv.needsUpdate = this.col.needsUpdate = true; this.mesh.visible = Q.length > 0 && !!this.tex;
    this.shade.visible = on; this.shade.material.opacity = d.up ? 0.5 : 1; this.shade.position.set(d.x, 0.02, d.y); this.shade.scale.set(d.s * SH.k * (d.dir > 0 ? -1 : 1), 1, d.s * SH.k); void cam; void PULL;
  }
  // 体に かくれて いるか（人の 影を 出す）
  covers(x, y) { return this.list.some((d) => { const u = (x - d.x) * d.dir / d.s, w = (d.y - y) / d.s; return w > 0.6 && ((Math.abs(u) < 3.6 && w < 9) || (u >= 3.6 && u < 10 && w > 5 && w < 11.4) || (u <= -3.6 && u > -9 && w > 4.4 && w < 9.4)); }); }
  clear() { this.list = []; this.mesh.visible = false; if (this.shade) this.shade.visible = false; }
}
