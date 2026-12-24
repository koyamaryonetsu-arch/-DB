// 第143回: 2.5D の 地面の 天気（水たまり・雨の 波紋）。人の 絵の 下に なる ように、地面に ねかせた 絵を まとめて かく
// 量と 場所は render/sky-fx.js（2D と 同じ）。かく 回数は 5回だけ（InstancedMesh）
import * as THREE from '../../../vendor/three.min.js';
import { makeCanvas, ctxOf } from './pixel.js';
import { puddleAt, puddleShape, pavedAt, PUDDLE_KINDS } from './sky-fx.js';

const PUDDLES = 40, WET = 460, RINGS = 34, R = 12;
const ADD = 2; // THREE.AdditiveBlending

// ぬれた 道（少し 暗い ＋ うすい つや）
function wetTex() {
  const c = makeCanvas(64, 64), x = ctxOf(c);
  x.fillStyle = 'rgba(22,28,48,0.2)'; x.fillRect(0, 0, 64, 64);
  x.lineCap = 'round';
  for (const [px, py, w, a] of [[10, 14, 20, 0.34], [36, 33, 16, 0.22], [16, 50, 24, 0.26]]) { x.strokeStyle = `rgba(226,238,255,${a})`; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + w, py); x.stroke(); }
  return new THREE.CanvasTexture(c);
}
function ringTex() {
  const c = makeCanvas(48, 48), x = ctxOf(c);
  x.strokeStyle = '#fff';
  x.lineWidth = 3;
  x.beginPath(); x.arc(24, 24, 21, 0, 6.3); x.stroke();
  return new THREE.CanvasTexture(c);
}

export class Sky3D {
  constructor(scene) {
    this.scene = scene;
    this.m = new THREE.Matrix4();
    this.c = new THREE.Color();
  }

  make() {
    const flat = new THREE.PlaneGeometry(1, 1);
    flat.rotateX(-Math.PI / 2);
    this.geo = flat;
    const add = (tex, n, opt) => {
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: true, ...opt });
      const mesh = new THREE.InstancedMesh(flat, mat, n);
      mesh.count = 0;
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      return mesh;
    };
    this.wet = add(wetTex(), WET, {});
    this.pud = Array.from({ length: PUDDLE_KINDS }, () => add(null, PUDDLES, {}));
    this.ring = add(ringTex(), RINGS, { blending: ADD, fog: false });
    this.wet.renderOrder = 1;
    for (const p of this.pud) p.renderOrder = 2;
    this.ring.renderOrder = 3;
  }

  // r3d … Field3D（地面の 高さ）/ fx … SkyFx
  update(r3d, fx) {
    const l = fx.lv, on = fx.show > 0 && (l.wet > 0.02 || l.rain > 0.05);
    if (!on) { if (this.pud) for (const q of this.all()) q.visible = false; return; }
    if (!this.pud) this.make();
    const f = r3d.field, m = f.map;
    const cx = Math.floor(f.me.x), cy = Math.floor(f.me.y), key = `${f.mapId}|${cx}|${cy}`, wet = l.wet > 0.02;
    this.wet.visible = wet;
    for (const p of this.pud) p.visible = wet;
    if (wet) {
      if (this.key !== key) {
        this.key = key;
        const n = this.pud.map(() => 0);
        let w = 0;
        for (let y = Math.max(0, cy - R - 3); y <= Math.min(m.h - 1, cy + R - 2); y++) for (let x = Math.max(0, cx - R - 3); x <= Math.min(m.w - 1, cx + R + 3); x++) {
          if (!pavedAt(m, x, y)) continue;
          const h = r3d.floorAt(x + 0.5, y + 0.5);
          if (w < WET) this.wet.setMatrixAt(w++, this.m.makeTranslation(x + 0.5, h + 0.01, y + 0.5));
          if (!puddleAt(m, x, y)) continue;
          const q = puddleShape(x, y, m);
          if (n[q.n] >= PUDDLES) continue;
          this.pud[q.n].setMatrixAt(n[q.n]++, this.m.makeScale(1.7 * q.s, 1, 0.95 * q.s).setPosition(x + 0.5 + q.dx, h + 0.016 + n[q.n] * 1e-4, y + 0.5 + q.dy));
        }
        this.wet.count = w;
        this.wet.instanceMatrix.needsUpdate = true;
        this.pud.forEach((p, i) => { p.count = n[i]; p.instanceMatrix.needsUpdate = true; });
      }
      if (fx.puddleArt() || !this.pud[0].material.map) this.pud.forEach((p, i) => {
        const mat = p.material, first = !mat.map;
        mat.map?.dispose();
        mat.map = new THREE.CanvasTexture(fx.pud[i]);
        mat.map.colorSpace = THREE.SRGBColorSpace;
        if (first) mat.needsUpdate = true;
      });
      this.wet.material.opacity = l.wet * fx.show;
      for (const p of this.pud) p.material.opacity = l.wet * fx.show;
    }
    this.ring.visible = l.rain > 0.05;
    if (this.ring.visible) {
      fx.stepRings(1 / 60);
      let n = 0;
      for (const q of fx.rings) {
        if (n >= RINGS) break;
        const s = q.r * 2 * (0.25 + q.t * 0.75), k = 0.75 * (1 - q.t) * fx.show;
        this.m.makeScale(s, 1, s).setPosition(q.x, Math.max(-0.3, this.top(r3d, q.x, q.y)) + 0.03, q.y);
        this.ring.setMatrixAt(n, this.m);
        this.ring.setColorAt(n++, this.c.setRGB(k, k, k));
      }
      this.ring.count = n;
      this.ring.instanceMatrix.needsUpdate = true;
      if (this.ring.instanceColor) this.ring.instanceColor.needsUpdate = true;
    }
  }
  // 水の 上は 水面の 高さ
  top(r3d, x, y) {
    const h = r3d.topH?.(Math.floor(x), Math.floor(y));
    return typeof h === 'number' ? h : 0;
  }

  dispose() {
    for (const m of this.pud ? this.all() : []) { this.scene.remove(m); m.material.map?.dispose(); m.material.dispose(); m.dispose?.(); }
    this.geo?.dispose();
    this.pud = this.ring = this.wet = null;
  }
  all() { return [this.wet, ...this.pud, this.ring]; }
}
