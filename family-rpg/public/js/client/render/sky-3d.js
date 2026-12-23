// 第143回: 2.5D の 地面の 天気（水たまり・雨の 波紋）。人の 絵の 下に なる ように、地面に ねかせた 絵を まとめて かく
// 量と 場所は render/sky-fx.js（2D と 同じ）。かく 回数は 2回だけ（InstancedMesh）
import * as THREE from '../../../vendor/three.min.js';
import { hash2 } from '../../shared/rng.js';
import { makeCanvas, ctxOf } from './pixel.js';
import { puddleAt } from './sky-fx.js';

const PUDDLES = 90, RINGS = 34, R = 12;
const ADD = 2; // THREE.AdditiveBlending

function puddleTex() {
  const c = makeCanvas(64, 64), x = ctxOf(c);
  for (const [k, a] of [[1, 0.55], [0.88, 1]]) {
    x.fillStyle = `rgba(255,255,255,${a})`;
    x.beginPath();
    for (let i = 0; i <= 48; i++) {
      const th = (i / 48) * Math.PI * 2, r = k * (0.78 + 0.1 * Math.sin(th * 2 + 1) + 0.09 * Math.sin(th * 3));
      const px = 32 + Math.cos(th) * 30 * r, py = 32 + Math.sin(th) * 30 * r;
      if (i) x.lineTo(px, py); else x.moveTo(px, py);
    }
    x.fill();
  }
  // 光る すじ（空が うつって いる 感じ。色は 下で かけるので、下地は 少し 暗く して おく）
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, 0, 64, 64); x.globalCompositeOperation = 'source-over'; x.lineCap = 'round';
  x.strokeStyle = 'rgba(255,255,255,0.9)';
  x.lineWidth = 3;
  x.beginPath(); x.arc(32, 32, 17, 3.5, 4.9); x.stroke(); x.beginPath(); x.arc(32, 32, 17, 0.5, 0.95); x.stroke();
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
    this.pud = add(puddleTex(), PUDDLES, {});
    this.ring = add(ringTex(), RINGS, { blending: ADD, fog: false });
    this.pud.renderOrder = 1;
    this.ring.renderOrder = 2;
  }

  // r3d … Field3D（地面の 高さ）/ fx … SkyFx
  update(r3d, fx) {
    const l = fx.lv, on = fx.show > 0 && (l.wet > 0.02 || l.rain > 0.05);
    if (!on) { if (this.pud) this.pud.visible = this.ring.visible = false; return; }
    if (!this.pud) this.make();
    const f = r3d.field, m = f.map;
    const cx = Math.floor(f.me.x), cy = Math.floor(f.me.y), key = `${f.mapId}|${cx}|${cy}`;
    this.pud.visible = l.wet > 0.02;
    if (this.pud.visible) {
      if (this.key !== key) {
        this.key = key;
        let n = 0;
        for (let y = Math.max(0, cy - R - 3); y <= Math.min(m.h - 1, cy + R - 2) && n < PUDDLES; y++) for (let x = Math.max(0, cx - R - 3); x <= Math.min(m.w - 1, cx + R + 3) && n < PUDDLES; x++) {
          if (!puddleAt(m, x, y)) continue;
          const h = hash2(x, y, 7), s = 0.92 + h * 0.3;
          this.m.makeRotationY(h * 6.28);
          this.m.scale({ x: s, y: 1, z: s * 0.8 });
          this.m.setPosition(x + 0.5, r3d.floorAt(x + 0.5, y + 0.5) + 0.012, y + 0.5);
          this.pud.setMatrixAt(n++, this.m);
        }
        this.pud.count = n;
        this.pud.instanceMatrix.needsUpdate = true;
      }
      const [r, g, b] = fx.waterColor();
      this.pud.material.color.setRGB((r / 255) ** 2.2, (g / 255) ** 2.2, (b / 255) ** 2.2);
      this.pud.material.opacity = 0.85 * l.wet * fx.show;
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
    for (const m of [this.pud, this.ring]) if (m) { this.scene.remove(m); m.material.map?.dispose(); m.material.dispose(); m.dispose?.(); }
    this.geo?.dispose();
    this.pud = this.ring = null;
  }
}
