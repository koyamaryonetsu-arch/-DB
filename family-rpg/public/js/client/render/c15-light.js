// 第5部の 朝・夕方・夜の 光（第150回）。画面 ぜんぶに おなじ 色を「かけ算」する ＝ 砂も 草も 木も 人も おなじ 色の 光に なる
//   たき火・真珠の まわりは、かけ算の 色を 白く 暖かく する ＝ そこだけ 昼の 色が もどる
//   小さな 紙（画面の 1/3）に 光の 地図を かいて、のばして のせる。2D は 'multiply'、2.5D は 画面いっぱいの 板（Light3D）
import { makeCanvas } from './pixel.js';
import { sceneOf } from './c15-scenery.js';
import { dawn15 } from '../c15d-view.js';
import { white17 } from '../../shared/maps/c17b-names.js';
import { condOk } from '../../shared/maps/index.js';

const C = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const DAY = C('#ffffff'), GOLD = C('#ffd9a0'), ROSE = C('#f09a88'), NIGHT = C('#4c5fb0'), DAWN = C('#ffd2c4'), MOON17 = C('#b4bee2'); // MOON17 … 第159回: 思い出の 中の 夜（人や 卵が よく 見える 明るさ）
const WHITE17 = C('#dde3ee');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const along = (list, t) => { for (let i = 1; i < list.length; i++) if (t <= list[i][0]) return mix(list[i - 1][1], list[i][1], (t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])); return list[list.length - 1][1]; };
// 時こく（0 = 朝6時。0.6〜0.7 夕方、0.7〜0.95 夜）→ かける 色。昼は null
export function lightColor(frac) {
  if (frac >= 0.7 && frac < 0.95) return NIGHT;
  if (frac >= 0.95 || frac < 0.05) return along([[0, NIGHT], [0.5, DAWN], [1, DAY]], ((frac + 0.05) % 1) / 0.1);
  if (frac >= 0.56) return along([[0, DAY], [0.4, GOLD], [0.7, ROSE], [1, NIGHT]], (frac - 0.56) / 0.14);
  return null;
}
// この 地図・この 時間に つかう 色（第5部の 野外だけ。ほかの 地図は これまでの 夜）
export function c15Light(f) {
  if (f.map?.under16) return f.qs?.lt === undefined || f.game.battle ? null : lightColor(f.qs.lt); // 第158回: 地面の 下（光る 森の 暗い 沢の 間だけ 暗い）
  if (f.nightOverride === 'dusk') return lightColor(0.625); // 第6部: 場面の 夕方（町の 中でも）
  if (f.map?.kind !== 'field' || (!f.map.back17 && !sceneOf(f)?.any)) return null;
  if (f.nightMap18 && (f.nightOverride ?? null) === null) return NIGHT; // 第6部: 物語の 夜
  if (f.nightOverride !== null && f.nightOverride !== undefined) return f.nightOverride ? (f.map.past17 ? MOON17 : NIGHT) : null;
  if (f.map.ride15) return dawn15(f); // 第154回: 相棒の 背中で 走る 朝
  if (f.map.night15) return NIGHT; // 第153回: いつも 夜の 地図（船の 入江）
  if (f.map.morning && condOk(f.map.morning, (k) => f.hasFlag(k))) return lightColor(0.035); // 第151回: 群れの 場面の 朝
  if (f.qs?.lt !== undefined) return lightColor(f.qs.lt); // 第151回: 背中の 上の 1日
  const now = lightColor(f.game.sky?.frac?.() ?? 0.3);
  if (now && (f.map.back17 || white17(f.map, (k) => f.hasFlag(k)))) return mix(DAY, WHITE17, Math.min(1, (1 - (now[0] + now[1] + now[2]) / 765) * 2)); // 第159回: 白い 空の 下（お日様が ない ＝ 夕焼けも ない。夜は 目に やさしく 少しだけ 暗く）
  return now;
}
const K = 3;
let map = null;
// lamps … [{ x, y（画面）, r, col }]
function paint(w, h, base, lamps, t) {
  const W = Math.ceil(w / K), H = Math.ceil(h / K);
  if (!map || map.width !== W || map.height !== H) map = makeCanvas(W, H);
  const g = map.getContext('2d'), k = 1 - (base[0] + base[1]) / 510, add = 1 - Math.max(0, 1 - k * 1.7); // 暗いほど 明かりが きく
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${base.map(Math.round).join()})`; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  for (const l of lamps) {
    const x = l.x / K, y = l.y / K, r = (l.r / K) * (1 + Math.sin(t / 130 + l.x) * 0.018 + Math.sin(t / 47) * 0.01), q = g.createRadialGradient(x, y, r * 0.06, x, y, r), [a, b, c] = l.col || [255, 206, 128];
    const s = (v) => `rgba(${a}, ${b}, ${c}, ${v * add})`;
    q.addColorStop(0, s(0.95)); q.addColorStop(0.3, s(0.62)); q.addColorStop(0.65, s(0.2)); q.addColorStop(1, s(0));
    g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return map;
}
export function light2D(f, ctx, base, lamps) {
  const c = paint(f.vw, f.vh, base, lamps, f.time);
  ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, 0, 0, c.width * K, c.height * K);
  ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
}
// 2.5D: カメラの すぐ 前に 板を おいて、かけ算で のせる
export class Light3D {
  constructor(THREE, scene) {
    this.THREE = THREE;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 1, 0, -1, -1, 0, 1, -1, 0, 1, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 1, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.mat = new THREE.MeshBasicMaterial({ blending: 4, premultipliedAlpha: true, transparent: true, depthTest: false, depthWrite: false, fog: false }); // 4 … かけ算（MultiplyBlending）
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 900; this.mesh.visible = false;
    scene.add(this.mesh);
  }
  update(f, r3, base, lamps) {
    this.mesh.visible = !!base;
    if (!base) return;
    const cv = r3.renderer.domElement, k = r3.renderer.getPixelRatio(), w = cv.width / k, h = cv.height / k, c = paint(w, h, base, lamps, f.time);
    if (!this.tex || this.tex.image !== c) { this.tex?.dispose(); this.tex = new this.THREE.CanvasTexture(c); this.tex.colorSpace = this.THREE.SRGBColorSpace; this.tex.generateMipmaps = false; this.tex.minFilter = this.tex.magFilter = 1006; this.mat.map = this.tex; this.mat.needsUpdate = true; } else this.tex.needsUpdate = true;
    // カメラの すぐ 前（near より 先）に、画面 ぴったりの 大きさ
    const cam = r3.camera, H = Math.tan((cam.fov * Math.PI) / 360) / (cam.zoom || 1);
    this.mesh.position.copy(cam.position); this.mesh.quaternion.copy(cam.quaternion); this.mesh.translateZ(-1.5); this.mesh.scale.set(H * cam.aspect * 1.5, H * 1.5, 1);
  }
}
