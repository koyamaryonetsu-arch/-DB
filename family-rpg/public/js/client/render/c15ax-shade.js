// 第5部 第1章 第1幕（第150回 物語の 係）: 船の 下を 通る、島ほどの 影（場面 1。台本の 役者 'c15_shadow' を、立てずに 海の 面へ 広げて 描く）
import { TS } from './tiles.js';
import { makeCanvas } from './pixel.js';

export const SHADE_SPRITE = 'c15_shadow';
const W = 17, H = 8, R = 24; // 大きさ（マス）・こまかさ
const made = [];
// eye … 目が 開いて いる（ぼんやり 光る）
function shade(eye) {
  if (made[eye]) return made[eye];
  const c = makeCanvas(W * R, H * R), g = c.getContext('2d'), im = g.createImageData(c.width, c.height);
  const cap = (x, y, ax, ay, ra, bx, by, rb) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) / (ra + (rb - ra) * t); };
  for (let py = 0; py < c.height; py++) for (let px = 0; px < c.width; px++) {
    const x = px / R - W / 2, y = py / R - H / 2, ay = Math.abs(y);
    // 体・首と 頭・しっぽ・4まいの ひれ（右が 前）
    const q = Math.min(Math.hypot((x + 0.4) / 4.4, y / 2), cap(x, y, 3, 0, 1.3, 6.2, -0.2, 0.75), Math.hypot((x - 6.7) / 1.25, (y + 0.2) / 0.85), cap(x, y, -3.6, 0, 1.2, -7.9, 0.35, 0.16), cap(x, ay, 2, 1.2, 0.7, 1.2, 2.7, 0.62), cap(x, ay, 1.2, 2.7, 0.62, -0.5, 3.3, 0.2), cap(x, ay, -2.6, 1, 0.55, -3.5, 2, 0.46), cap(x, ay, -3.5, 2, 0.46, -4.5, 2.3, 0.16));
    const a = Math.max(0, Math.min(1, (1.16 - q) / 0.4)), i = (py * c.width + px) * 4;
    im.data[i] = 6; im.data[i + 1] = 20; im.data[i + 2] = 62; im.data[i + 3] = a * a * (3 - 2 * a) * 150;
    const e = eye ? Math.max(0, 1 - Math.hypot((x - 6.75) / 0.42, (y + 0.42) / 0.26)) : 0;
    if (e > 0) { im.data[i] = 6 + e * 200; im.data[i + 1] = 20 + e * 230; im.data[i + 2] = 62 + e * 170; im.data[i + 3] = Math.max(im.data[i + 3], 90 + e * 130); }
  }
  g.putImageData(im, 0, 0);
  return (made[eye] = c);
}
const shadeOf = (f) => { for (const a of f.actors.values()) if (a.sprite === SHADE_SPRITE) return a; return null; };
// 止まって いる 間は、目が ゆっくり まばたきする
const eyeOf = (f, a) => (a.moving ? 1 : f.time % 2600 < 420 ? 0 : 1);

export function seaShade2D(f, ctx, camX, camY) {
  const a = shadeOf(f);
  if (!a) return;
  const s = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(shade(eyeOf(f, a)), a.x * TS - camX - (W * TS) / 2, a.y * TS - camY - (H * TS) / 2, W * TS, H * TS);
  ctx.imageSmoothingEnabled = s;
}
export class SeaShade3D {
  constructor(THREE, scene) {
    Object.assign(this, { THREE, scene });
    const tex = (c) => { const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; };
    this.tx = [tex(shade(0)), tex(shade(1))];
    this.mat = new THREE.MeshBasicMaterial({ map: this.tx[1], transparent: true, depthWrite: false });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), this.mat);
    this.mesh.renderOrder = 1; this.mesh.visible = false;
    scene.add(this.mesh);
  }
  static need(f) { return !!f.map?.c15 && !!shadeOf(f); }
  update(f) {
    const a = shadeOf(f);
    this.mesh.visible = !!a;
    if (!a) return;
    this.mesh.position.set(a.x, 0.03, a.y);
    this.mat.map = this.tx[eyeOf(f, a)];
  }
}
