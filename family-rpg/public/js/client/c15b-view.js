// 第5部 第1章 第2幕「草の海」（第151回 物語の 係）: かき分けた 草の 道・太鼓の 聞こえる 方・首長の 背中の 下を 流れる けしき（2D と 2.5D）
//   ・道（m.trail）: ふんだ マスは サーバー（world/c15b-steps.js）が 送る。自分の ふんだ 所は まって いないで すぐ たおす
//     地面 … 1マス 1ドットの 小さな 紙を のばして のせる（ふちが やわらかい）。草 … たおれた ままに（c15-scenery.js の trail15）
//   ・まだ たおれて いない 草は 少し 歩きにくい（trailSlow）。道に なった 所は ふつうの 速さ
import { makeCanvas } from './render/pixel.js';
import { tileCanvas } from './render/tiles.js';
import { isTall, stepCells, emptyTrail, hasBit, setBit, unpackTrail } from '../shared/c15b-trail.js';
import { c15Light } from './render/c15-light.js';
import { drawFace } from './render/c15-dino.js';
import { condOk } from '../shared/maps/index.js';
import { T } from '../shared/tiles.js';

const TS = 16;
const store = (f) => (f.trail15 ||= new Map());
export function trailOf(f, m = f.map) {
  if (!m?.trail) return null;
  const all = store(f);
  let t = all.get(m.id);
  if (!t) all.set(m.id, t = { b: emptyTrail(m), ver: 0, at: new Map(), c: null });
  return t;
}
function put(f, m, t, i) {
  if (!setBit(t.b, i)) return false;
  t.ver++; t.at.set(i, f.time || 0);
  if (t.c) dot(t, m, i);
  return true;
}
// game.js から: { t: 'trail', map, b（ぜんぶ）| add（ふえた 分）}
export function noteTrail(f, maps, msg) {
  const m = maps[msg.map];
  if (!m?.trail) return;
  const t = trailOf(f, m);
  if (msg.b !== undefined) f.trailAt = null;
  if (msg.b !== undefined) { const n = unpackTrail(msg.b, t.b.length); t.b = t.b.map((v, i) => v | n[i]); t.ver++; t.all = true; t.c = null; }
  for (const i of msg.add || []) put(f, m, t, i);
}
export const pressed = (f, x, y) => { const t = f.map?.trail && trailOf(f); return !!t && hasBit(t.b, y * f.map.w + x); };
// 毎フレーム（field.js の update）: 自分の 足もと
export function stepTrail(f) {
  const m = f.map;
  if (!m?.trail || f.game?.sky?.flying) return;
  const x = Math.floor(f.me.x), y = Math.floor(f.me.y - 0.1);
  const i = y * m.w + x;
  if (f.trailAt === i) return;
  f.trailAt = i;
  const t = trailOf(f);
  if (stepCells(m, x, y).filter((k) => put(f, m, t, k)).length) f.game.audio?.sfx?.('c15b_rustle');
}
export const trailSlow = (f, x, y) => (f.map?.trail && isTall(f.map, Math.floor(x), Math.floor(y - 0.1)) && !pressed(f, Math.floor(x), Math.floor(y - 0.1)) ? 0.8 : 1);

// 道の 地面: 1マス = 4ドットの 紙（まるい はんこを 重ねる）
const Q = 4;
function dot(t, m, i) {
  const g = t.c.getContext('2d'), x = (i % m.w) * Q + Q / 2, y = Math.floor(i / m.w) * Q + Q / 2, r = Q * 0.92, q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, 'rgba(222, 206, 132, 0.95)'); q.addColorStop(0.5, 'rgba(206, 196, 118, 0.8)'); q.addColorStop(1, 'rgba(170, 186, 90, 0)');
  g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2);
  t.cver = (t.cver || 0) + 1;
}
export function trailCanvas(f) {
  const m = f.map, t = trailOf(f);
  if (!t) return null;
  if (!t.c) { t.c = makeCanvas(m.w * Q, m.h * Q); for (let i = 0; i < m.w * m.h; i++) if (hasBit(t.b, i)) dot(t, m, i); t.cver = (t.cver || 0) + 1; }
  return t.c;
}
export function trailGround2D(f, ctx, camX, camY, vw, vh) {
  const c = trailCanvas(f);
  if (!c) return;
  ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.85;
  ctx.drawImage(c, camX / TS * Q, camY / TS * Q, vw / TS * Q, vh / TS * Q, 0, 0, vw, vh);
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
}
// 2.5D: 地面の すぐ 上に 1まいの 板
export class Trail3D {
  constructor(THREE) { this.THREE = THREE; }
  update(f, scene) {
    const m = f.map, { THREE } = this;
    if (!m?.trail) { if (this.mesh) { scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.map.dispose(); this.mesh.material.dispose(); this.mesh = null; } return; }
    const c = trailCanvas(f), t = trailOf(f);
    if (this.mesh && this.c !== c) { this.mesh.material.map.dispose(); this.mesh.material.map = null; }
    if (!this.mesh) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.012, 0, 0, 0.012, m.h, m.w, 0.012, m.h, m.w, 0.012, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 1, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.85 })); this.mesh.renderOrder = 1; scene.add(this.mesh);
    }
    if (!this.mesh.material.map) { const x = new THREE.CanvasTexture(c); x.magFilter = x.minFilter = 1006; x.generateMipmaps = false; x.colorSpace = THREE.SRGBColorSpace; this.mesh.material.map = x; this.mesh.material.needsUpdate = true; this.c = c; this.ver = t.cver; }
    if (this.ver !== t.cver) { this.ver = t.cver; this.mesh.material.map.needsUpdate = true; }
  }
}

// ───── 太鼓の 聞こえる 方 ─────
//   5びょうごとに「ドン、ドコ、ドン」。近いほど 大きい。画面の はしの、その 方が 音に 合わせて ゆれる（音が なくても 分かる）
const DRUM = 5200, HITS = [0, 420, 600, 1020];
const drumOn = (f) => { const d = f.map?.drum15; return d && condOk(d.show, (k) => f.hasFlag(k)) ? d : null; };
export const drumTo = (f) => { const d = drumOn(f); return d ? { x: d.x, y: d.y } : null; };
// 埋まった 品（m.digs。まだ 掘って いない 物が 7マス いない）
export function digTo(f) {
  const l = f.map?.digs;
  if (!l || !f.hasFlag('c15b_start')) return null;
  const b = Number(f.game.me?.quests?.c15bDig) || 0;
  let best = null, bd = 7;
  l.forEach((p, i) => { const d = Math.hypot(p.x + 0.5 - f.me.x, p.y + 0.5 - f.me.y); if (!(b & (1 << i)) && d < bd) { best = p; bd = d; } });
  return best;
}
export function updateDrum(f) {
  const d = drumOn(f), hide = !d || f.game.busy || f.game.battle || document.body.classList.contains('talking');
  if (hide) { if (f.drumEl) { f.drumEl.remove(); f.drumEl = null; } f.drumN = null; return; }
  const now = f.game.sky?.now?.() ?? Date.now(), n = Math.floor(now / DRUM), p = now % DRUM, dx = d.x + 0.5 - f.me.x, dy = d.y + 0.5 - f.me.y, far = Math.hypot(dx, dy);
  if (f.drumN !== n) { if (f.drumN !== null && f.drumN !== undefined) f.game.audio?.sfx?.(far < 14 ? 'c15_dondoko' : 'c15_dondoko_far'); f.drumN = n; }
  if (!f.drumEl) { f.drumEl = document.createElement('div'); f.drumEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden'; f.drumEl.append(document.createElement('i')); document.getElementById('ui').append(f.drumEl); }
  const e = f.drumEl.firstChild, W = f.drumEl.clientWidth, H = f.drumEl.clientHeight, a = Math.atan2(dy, dx);
  let k = 0;
  for (const h of HITS) { const q = (p - h) / 380; if (q >= 0 && q < 1) k = Math.max(k, (1 - q) * (1 - q)); }
  const lim = Math.min((W / 2) / Math.max(0.001, Math.abs(Math.cos(a))), (H / 2) / Math.max(0.001, Math.abs(Math.sin(a)))), x = W / 2 + Math.cos(a) * lim, y = H / 2 + Math.sin(a) * lim, R = Math.min(W, H) * (0.34 + 0.16 * k + (far < 14 ? 0.1 : 0));
  e.style.cssText = `position:absolute;left:${x - R}px;top:${y - R}px;width:${R * 2}px;height:${R * 2}px;border-radius:50%;opacity:${(0.1 + 0.62 * k).toFixed(3)};background:radial-gradient(circle, rgba(255,214,110,0.95) 0%, rgba(255,170,70,0.5) 38%, rgba(255,150,60,0) 70%);box-shadow:inset 0 0 0 ${2 + 5 * k}px rgba(255,236,170,${0.55 * k})`;
}

// ───── 背中の 下を 流れる けしき（m.drift）─────
//   上から 見た 草の 海（木・川・足跡）を 1まい かいて、右から 左へ 流す。下に 首長の 影
let far = null;
function farCanvas() {
  if (far) return far;
  const N = 512, c = makeCanvas(N, N), g = c.getContext('2d'), rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = (x, y, r, fn) => { for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) if (x + ox > -r && x + ox < N + r && y + oy > -r && y + oy < N + r) fn(x + ox, y + oy); };
  g.fillStyle = '#5f9f4c'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 90; i++) { const x = rnd(i) * N, y = rnd(i + 200) * N, r = 24 + rnd(i + 400) * 46; g.fillStyle = i % 3 ? 'rgba(142,196,92,0.32)' : 'rgba(56,122,62,0.34)'; wrap(x, y, r, (a, b) => { g.beginPath(); g.ellipse(a, b, r, r * 0.6, 0, 0, 7); g.fill(); }); }
  g.strokeStyle = '#6cc4d8'; g.lineWidth = 11; g.beginPath(); for (let x = -8; x <= N + 8; x += 8) { const y = 330 + Math.sin(x / N * Math.PI * 2) * 38 + Math.sin(x / N * Math.PI * 4) * 12; if (x < 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); g.strokeStyle = 'rgba(226,250,250,0.75)'; g.lineWidth = 2; g.stroke();
  for (let i = 0; i < 1500; i++) { const x = rnd(i + 900) * N, y = rnd(i + 2900) * N; g.fillStyle = i % 2 ? 'rgba(196,228,128,0.5)' : 'rgba(44,104,56,0.4)'; g.fillRect(x, y, 2, 3); }
  for (let i = 0; i < 46; i++) { const x = rnd(i + 5000) * N, y = rnd(i + 5200) * N, r = 6 + rnd(i + 5400) * 7; if (Math.abs(y - 330) < 60) continue; wrap(x, y, r + 8, (a, b) => { g.fillStyle = 'rgba(28,66,44,0.4)'; g.beginPath(); g.ellipse(a + 4, b + 5, r, r * 0.7, 0, 0, 7); g.fill(); g.fillStyle = '#356f3c'; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.fillStyle = '#5ba052'; g.beginPath(); g.arc(a - r * 0.25, b - r * 0.3, r * 0.62, 0, 7); g.fill(); }); }
  return (far = c);
}
// 高い 岩の 下（m.far15。動かない。地図の マスに あわせる）
export function far2D(ctx, camX, camY, vw, vh) { const c = farCanvas(), ox = ((camX % 512) + 512) % 512, oy = ((camY % 512) + 512) % 512; ctx.imageSmoothingEnabled = true; for (let x = -ox; x < vw; x += 512) for (let y = -oy; y < 
export const driftX = (f) => ((f.game?.sky?.now?.() ?? f.time) / 1000) * (f.map.drift?.v || 0);
export function drift2D(f, ctx, camX, camY, vw, vh) {
  const c = farCanvas(), k = 1, off = ((driftX(f) * TS * k + camX * 0.8) % 512 + 512) % 512, oy = ((camY * 0.8) % 512 + 512) % 512;
  ctx.imageSmoothingEnabled = true;
  for (let x = -off; x < vw; x += 512) for (let y = -oy; y < vh; y += 512) ctx.drawImage(c, x, y);
  // 体の 影（草の 上に 大きく）
  const m = f.map; ctx.fillStyle = 'rgba(18,44,40,0.32)'; ctx.beginPath(); ctx.ellipse(m.w * TS * 0.44 - camX + 26, m.h * TS * 0.52 - camY + 60, m.w * TS * 0.42, m.h * TS * 0.36, 0, 0, 7); ctx.fill();
  ctx.drawImage(bodyCanvas(m), -camX, -camY, m.w * TS, m.h * TS);
  ctx.imageSmoothingEnabled = false;
}
// ───── のぞきこむ 大きな 顔（画面の 上に かさねる 紙）─────
export function updateFace(f, dt) {
  const to = f.qs?.id && f.qs.face ? 1 : 0;
  f.faceK = Math.max(0, Math.min(1, (f.faceK || 0) + (to ? dt / 1300 : -dt / 900)));
  if (f.faceK <= 0) { f.faceEl?.remove(); f.faceEl = null; return; }
  const ui = document.getElementById('ui');
  if (!f.faceEl) { f.faceEl = document.createElement('canvas'); f.faceEl.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2'; ui.prepend(f.faceEl); }
  const W = ui.clientWidth, H = ui.clientHeight, r = Math.min(2, globalThis.devicePixelRatio || 1), c = f.faceEl;
