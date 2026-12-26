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
import { Deck3D, deck2D } from './render/c17d-deck.js'; // 第159回 第3章 第4幕: 星の 甲板（m.deck17）
import { BACKS17, backSheet17, backs2D, farPale17 } from './render/c17c-back.js'; // 第159回 第3章: 友だちの 背中の 道（m.back17）
import { paleCopy, paleRGB } from './render/c17c-pale.js';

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
  if (!f.drumEl) { f.drumEl = document.createElement('div'); f.drumEl.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden'; f.drumEl.append(document.createElement('i')); under(f.drumEl); }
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
export function far2D(ctx, camX, camY, vw, vh, pale) { const c = pale ? paleCopy(farCanvas(), 'far17') : farCanvas(), ox = ((camX % 512) + 512) % 512, oy = ((camY % 512) + 512) % 512; ctx.imageSmoothingEnabled = true; for (let x = -ox; x < vw; x += 512) for (let y = -oy; y < vh; y += 512) ctx.drawImage(c, x, y); ctx.imageSmoothingEnabled = false; }
const PALE_SHADE = `rgba(${paleRGB(18, 44, 40).map(Math.round).join()},0.32)`;
export const driftX = (f) => ((f.game?.sky?.now?.() ?? f.time) / 1000) * (f.map.drift?.v || 0);
// pale … 第3章の 番号の 大地: ぜんぶ 紙の 色の 写しで（render/c17c-pale.js の palePick）
export function drift2D(f, ctx, camX, camY, vw, vh, pale) {
  if (f.map.deck17) return deck2D(f, ctx, camX, camY, vw, vh, TS);
  const b17 = f.map.back17, c = b17 ? farPale17(farCanvas()) : pale ? paleCopy(farCanvas(), 'far17') : farCanvas(), k = 1, off = (((b17 ? 0 : driftX(f) * TS * k) + camX * 0.8) % 512 + 512) % 512, oy = ((camY * 0.8 - (b17 ? driftX(f) * TS : 0)) % 512 + 512) % 512; // 友だちの 背中（back17）は 北へ 走る
  ctx.imageSmoothingEnabled = true;
  for (let x = -off; x < vw; x += 512) for (let y = -oy; y < vh; y += 512) ctx.drawImage(c, x, y);
  // 体の 影（草の 上に 大きく）
  const m = f.map; if (!b17) { ctx.fillStyle = pale ? PALE_SHADE : 'rgba(18,44,40,0.32)'; ctx.beginPath(); ctx.ellipse(m.w * TS * 0.44 - camX + 26, m.h * TS * 0.52 - camY + 60, m.w * TS * 0.42, m.h * TS * 0.36, 0, 0, 7); ctx.fill(); }
  if (m.back17) backs2D(ctx, camX, camY, vw, vh, TS); else ctx.drawImage(pale ? paleCopy(bodyCanvas(m)) : bodyCanvas(m), -camX, -camY, m.w * TS, m.h * TS);
  ctx.imageSmoothingEnabled = false;
}
// ───── のぞきこむ 大きな 顔（画面の 上に かさねる 紙）─────
// うしろの 1まい絵は、地図と 名前の 上・HUD（仲間の らん・地図・ボタン）の 下に 足す（#ui に 足すと「メニュー」の ボタンに かぶる）
const under = (c) => document.getElementById('hud').before(c);
// タイトルへ もどる 時（game.js の leaveField）: 画面に のこさない
export function clearBack15(f) {
  for (const k of ['faceEl', 'farEl', 'windEl', 'drumEl']) { f[k]?.remove(); f[k] = null; }
  f.faceK = f.farK = 0;
}
export function updateFace(f, dt) {
  const dark = !!document.getElementById('curtain')?.classList.contains('on'); // 幕が 暗い 間は 出さない（黒い 画面に 顔だけ のこらない ように）
  if (dark) f.faceK = 0;
  const to = f.qs?.id && f.qs.face && !dark ? 1 : 0;
  f.faceK = Math.max(0, Math.min(1, (f.faceK || 0) + (to ? dt / 1300 : -dt / 900)));
  if (f.faceK <= 0) { f.faceEl?.remove(); f.faceEl = null; return; }
  if (!f.faceEl) { f.faceEl = document.createElement('canvas'); f.faceEl.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'; under(f.faceEl); }
  const c = f.faceEl, W = c.clientWidth, H = c.clientHeight, r = Math.min(2, globalThis.devicePixelRatio || 1); // 紙の 大きさで（#ui は、メニューで 十字キーが 出ると せまく なる → 顔が のびた）
  if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); }
  const g = c.getContext('2d'), k = f.faceK * f.faceK * (3 - 2 * f.faceK);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(r, 0, 0, r, 0, 0);
  drawFace(g, W, H, k, f.time);
  const lt = c15Light(f); // 夜は 顔も くらく
  if (lt) { const d = 1 - (lt[0] + lt[1]) / 510; g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(20,34,80,${(d * 0.8).toFixed(2)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
}
// ───── 遠くの けしき（役者 'far' が いる 間、画面の 上に 1まい絵。向き left … 白い 大きな 輪・right … 赤い 山と 青い 山）─────
export function updateFar(f, dt) {
  const a = f.actors?.get?.('far');
  f.farK = Math.max(0, Math.min(1, (f.farK || 0) + (a ? dt / 1400 : -dt / 700)));
  if (a) f.farDir = a.dir;
  if (f.farK <= 0) { f.farEl?.remove(); f.farEl = null; return; }
  if (!f.farEl) {
    const c = f.farEl = document.createElement('canvas'); c.width = 640; c.height = 300;
    c.style.cssText = 'position:absolute;left:0;right:0;top:0;width:100%;height:38%;pointer-events:none;z-index:0;-webkit-mask-image:linear-gradient(#000 78%,transparent);mask-image:linear-gradient(#000 78%,transparent)';
    under(c); drawFar(c.getContext('2d'), f.farDir);
  }
  f.farEl.style.opacity = String(f.farK);
}
function drawFar(g, dir) {
  const W = 640, H = 300, sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7cc4ec'); sky.addColorStop(0.7, '#cdeef4'); sky.addColorStop(1, '#eef6d8'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (const [x, y, r] of [[90, 60, 26], [124, 66, 18], [470, 40, 22], [500, 46, 28], [536, 52, 16]]) { g.beginPath(); g.ellipse(x, y, r * 1.7, r * 0.6, 0, 0, 7); g.fill(); }
  const hill = (y, c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, y + Math.sin(x * 0.011 + k) * 12 + Math.sin(x * 0.027 + k * 2) * 5); g.lineTo(W, H); g.fill(); };
  hill(214, '#a8ccc8', 1);
  if (dir === 'left') { // 白い 大きな 輪（あばら骨みたいに ならぶ）
    for (let i = 0; i < 6; i++) { const x = 170 + i * 58, r = 62 - Math.abs(i - 2.5) * 9; for (const [w, c] of [[13, '#8ea4a8'], [9, '#f2f4ec']]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, 226, r * 0.42, r * 1.5, 0, Math.PI * 1.04, Math.PI * 1.96); g.stroke(); } }
  } else { // 赤い 山（けむり）と 青い 山（きらきら）が 背中合わせ
    const mt = (x, w, h, a, b) => { g.fillStyle = a; g.beginPath(); g.moveTo(x - w, 230); g.lineTo(x - w * 0.16, 230 - h); g.lineTo(x + w * 0.16, 230 - h); g.lineTo(x + w, 230); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(x + w * 0.02, 230 - h); g.lineTo(x + w * 0.16, 230 - h); g.lineTo(x + w, 230); g.lineTo(x + w * 0.3, 230); g.fill(); };
    mt(400, 120, 150, '#5f9cd8', '#4a80bc'); g.fillStyle = '#f4fcff'; g.beginPath(); g.moveTo(352, 134); g.lineTo(381, 80); g.lineTo(419, 80); g.lineTo(446, 130); g.lineTo(424, 118); g.lineTo(402, 138); g.lineTo(380, 116); g.fill();
    mt(262, 126, 144, '#c8604a', '#a24838'); g.strokeStyle = '#ffb04a'; g.lineWidth = 4; for (const d of [-10, 6]) { g.beginPath(); g.moveTo(262 + d, 90); g.lineTo(262 + d * 2.4, 128); g.lineTo(262 + d * 1.6, 160); g.stroke(); }
    g.fillStyle = 'rgba(120,104,112,0.55)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(262 - i * 13, 78 - i * 12, 13 + i * 5, 10 + i * 3, 0, 0, 7); g.fill(); }
    g.fillStyle = '#ffffff'; for (const [x, y] of [[372, 104], [430, 98], [398, 92], [452, 150], [350, 160]]) { g.fillRect(x - 1, y - 5, 2, 10); g.fillRect(x - 5, y - 1, 10, 2); }
  }
  hill(236, '#8cc474', 2.2); hill(262, '#5ea24e', 4);
}

// ───── 首長の 体（m.drift の 地図の 1まい絵。地図の マスに あわせる）─────
const U = 28; // 1マスの ドット
let body = null;
export function bodyCanvas(m) {
  if (body?.m === m) return body.c;
  const c = makeCanvas(m.w * U, m.h * U), g = c.getContext('2d'), rnd = (i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); };
  // 体・しっぽ・首・頭の 形（かげの ふち → 肌）
  const shape = (d) => {
    g.beginPath(); g.ellipse(19 * U, 12.2 * U, Math.max(0.1, 17.5 + d) * U, Math.max(0.1, 9.1 + d) * U, 0, 0, 7);
    g.moveTo(-U, (10.6 - d) * U); g.quadraticCurveTo(2 * U, (10.8 - d) * U, 5 * U, (8.6 - d) * U); g.lineTo(5 * U, (15.4 + d) * U); g.quadraticCurveTo(2 * U, (13.2 + d) * U, -U, (12.9 + d) * U); g.closePath();
    g.moveTo(32 * U, (9.6 - d) * U); g.lineTo(38.2 * U, (9.7 - d) * U); g.quadraticCurveTo(38.6 * U, (6 - d) * U, 41 * U, (5.4 - d) * U); g.quadraticCurveTo((43.9 + d) * U, (5.4 - d) * U, (43.8 + d) * U, 8.4 * U); g.quadraticCurveTo((43.9 + d) * U, (13.2 + d) * U, 39.6 * U, (13.4 + d) * U); g.lineTo(32 * U, (15 + d) * U); g.closePath();
  };
  shape(0.12); g.fillStyle = '#16343c'; g.fill();
  shape(0); const sk = g.createLinearGradient(0, 3 * U, 0, 22 * U); sk.addColorStop(0, '#5cb0b4'); sk.addColorStop(0.55, '#459aa6'); sk.addColorStop(1, '#2c7484'); g.fillStyle = sk; g.fill();
  g.save(); shape(0); g.clip(); hideSkin(g, m, rnd); g.restore();
  // 背中の 野原
  const h2 = makeCanvas(m.w * U, m.h * U), h = h2.getContext('2d');
  h.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, k = 1 + (Math.sin(a * 9 + 19) * 0.4 + Math.sin(a * 23) * 0.35 + Math.sin(a * 41) * 0.25) * 0.035; h.lineTo((19 + Math.cos(a) * 15.7 * k) * U, (11.5 + Math.sin(a) * 7.5 * k) * U); }
  h.fillStyle = '#8ec85c'; h.fill(); h.save(); h.clip();
  for (let i = 0; i < 2600; i++) { const x = rnd(i + 2000) * m.w * U, y = rnd(i + 5000) * m.h * U; h.fillStyle = ['#a6d86e', '#78b84c', '#9ad064', '#6cae48'][i & 3]; h.fillRect(x, y, 3, 5); if (i % 23 === 0) { h.fillStyle = ['#ffffff', '#ffd860', '#f49ab8'][i % 3]; h.fillRect(x + 4, y, 4, 4); h.fillStyle = '#f0a840'; h.fillRect(x + 5, y + 1, 2, 2); } }
  // 昼寝の 草
  const bd = m.bed15; if (bd) { h.fillStyle = '#c4c86c'; h.beginPath(); h.ellipse(bd.x * U, bd.y * U, 2.6 * U, 1.5 * U, 0, 0, 7); h.fill(); for (let i = 0; i < 90; i++) { const a = rnd(i + 9000) * 6.28, r = Math.sqrt(rnd(i + 9200)); h.strokeStyle = i % 2 ? '#a8a84e' : '#e0dc94'; h.lineWidth = 2; h.beginPath(); const x = bd.x * U + Math.cos(a) * r * 2.4 * U, y = bd.y * U + Math.sin(a) * r * 1.35 * U; h.moveTo(x, y); h.lineTo(x + 11, y + 3); h.stroke(); } }
  h.restore(); lawnLight(h, rnd); g.drawImage(h2, 0, 0);
  lawnEdge(g, rnd);
  backFins(g);
  body = { m, c };
  return c;
}
// 肌: まだら（こい 丸の 中に うすい 丸）・うろこの 弧・首と しっぽの しわ・ふちの かげ（第151回 絵の 係。形の 中だけに かかれる）
function hideSkin(g, m, rnd) {
  const dot = (x, y, r, c, q = 0.76, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x * U, y * U, r * U, r * q * U, a, 0, 7); g.fill(); };
  // 南の わきばら: おりかえしの かげと、下から うける 光
  for (let i = 0; i < 60; i++) { const a = 0.15 + i / 59 * 2.84, x = 19 + Math.cos(a) * 17.1, y = 12.2 + Math.sin(a) * 8.75; dot(x, y, 0.62, 'rgba(22, 74, 86, 0.16)'); dot(x, y + 0.28, 0.24, 'rgba(120, 200, 190, 0.2)'); }
  // まだら: 平らな こい 丸が 大小 まざる（第1幕の 首長の 体と おなじ）
  const spot = (x, y, r, a) => { dot(x, y, r, 'rgba(30, 104, 120, 0.86)', 0.66, a); dot(x - r * 0.1, y - r * 0.1, r * 0.5, 'rgba(90, 172, 172, 0.5)', 0.6, a); };
  for (let i = 0; i < 74; i++) { const a = i * 2.399, k = 0.9 + rnd(i + 140) * 0.1, t = Math.atan2(Math.sin(a) * 8.7, Math.cos(a) * 17); spot(19 + Math.cos(a) * 17 * k, 12.1 + Math.sin(a) * 8.75 * k, i % 4 === 0 ? 0.62 : 0.24 + rnd(i + 180) * 0.2, t + Math.PI / 2); }
  for (const [x, y, r] of [[33.6, 12.7, 0.62], [35.4, 13, 0.44], [37, 12.7, 0.58], [38.6, 12.5, 0.4], [40, 11.7, 0.5], [34.6, 11.8, 0.28], [36.4, 11.6, 0.24], [38, 11.4, 0.22], [2.8, 12.4, 0.46], [1.4, 12.1, 0.32], [0.3, 11.9, 0.2]]) spot(x, y, r, 0);
  // うろこ: 小さな 弧
  g.lineCap = 'round'; for (let i = 0; i < 420; i++) { const x = rnd(i + 700) * m.w, y = rnd(i + 1200) * m.h, r = (0.16 + rnd(i + 1700) * 0.12) * U; g.strokeStyle = i % 3 ? 'rgba(20, 74, 88, 0.34)' : 'rgba(176, 230, 214, 0.3)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x * U, y * U, r, 0.35, 2.8); g.stroke(); }
  // 首と しっぽの しわ
  const fold = (x, y, h, b) => { for (const [d, c, w] of [[0, 'rgba(18, 66, 80, 0.5)', 2.4], [3, 'rgba(176, 230, 214, 0.4)', 1.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x * U + d, (y - h) * U); g.quadraticCurveTo((x + b) * U + d, y * U, x * U + d, (y + h) * U); g.stroke(); } };
  for (let i = 0; i < 9; i++) fold(33.4 + i * 0.86, 11.5 - Math.max(0, i - 6) * 0.4, 2.1, 0.5); for (let i = 0; i < 6; i++) fold(3.6 - i * 0.72, 11.7, 1.5 - i * 0.13, -0.4);
}
// 野原の 光と かげの むら・ふみ分けた 小道（首の つけねから 昼寝の 所へ）
function lawnLight(h, rnd) {
  h.save(); h.globalCompositeOperation = 'source-atop'; const soft = (x, y, rx, ry, c) => { h.save(); h.translate(x * U, y * U); h.scale(1, ry / rx); const q = h.createRadialGradient(0, 0, 0, 0, 0, rx * U); q.addColorStop(0, `rgba(${c})`); q.addColorStop(1, `rgba(${c.split(',').slice(0, 3).join()},0)`); h.fillStyle = q; h.beginPath(); h.arc(0, 0, rx * U, 0, 7); h.fill(); h.restore(); };
  for (let i = 0; i < 16; i++) soft(5 + rnd(i + 60) * 28, 5.6 + rnd(i + 80) * 12, 2.2 + rnd(i + 100) * 2.6, 1 + rnd(i + 120) * 1.2, i % 2 ? '222,250,140,0.36' : '52,128,70,0.3'); soft(15, 8.6, 13, 4.2, '240,255,190,0.22');
  for (let i = 0; i < 26; i++) { const t = i / 25; soft(33 - t * 14, 11.4 + Math.sin(t * Math.PI) * 1.2 + t * 4, 0.85, 0.5, '196,176,112,0.34'); }
  h.restore();
}
// 野原の ふち: たれさがる 草・小さな 花・石（草の 上と 皮の さかい目）
function lawnEdge(g, rnd) {
  const E = (a) => { const k = 1 + (Math.sin(a * 9 + 19) * 0.4 + Math.sin(a * 23) * 0.35 + Math.sin(a * 41) * 0.25) * 0.035; return [(19 + Math.cos(a) * 15.7 * k) * U, (11.5 + Math.sin(a) * 7.5 * k) * U]; }, N = 230;
  const leaf = (x, y, dx, dy, w, c) => { const nx = -dy, ny = dx, l = Math.hypot(dx, dy) || 1, a = nx / l * w, b = ny / l * w; for (const [o, col] of [[1.7, '#1d4a38'], [0, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x - a - Math.sign(a) * o, y - b - Math.sign(b) * o); g.quadraticCurveTo(x + dx * 0.6 - a * 0.7, y + dy * 0.6 - b * 0.7, x + dx + dx / l * o, y + dy + dy / l * o); g.quadraticCurveTo(x + dx * 0.6 + a * 0.7, y + dy * 0.6 + b * 0.7, x + a + Math.sign(a) * o, y + b + Math.sign(b) * o); g.fill(); } };
  const L = []; for (let i = 0; i < N; i++) L.push([i / N * Math.PI * 2 + rnd(i + 20) * 0.02, i]); L.sort((p, q) => Math.sin(p[0]) - Math.sin(q[0]));
  for (const [a, i] of L) { const [x, y] = E(a), s = Math.sin(a), k = 8 + rnd(i + 300) * 9; leaf(x, y, Math.cos(a) * k * 0.9 + (rnd(i + 500) - 0.5) * 7, s > -0.2 ? 4 + s * k * 0.9 : -k * 0.75, 2.3 + rnd(i + 700) * 1.3, ['#6cb048', '#8ecc58', '#5a9e44', '#a4d868'][i & 3]); }
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + rnd(i + 30) * 0.12, [x0, y0] = E(a), x = x0 - Math.cos(a) * (6 + rnd(i + 5) * 16), y = y0 - Math.sin(a) * (5 + rnd(i + 5) * 12); if (i % 5 === 4) { for (const [r, c] of [[6, '#3c4a4c'], [4.8, '#9aa4a0'], [2.4, '#c8d0c8']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x - (r < 3 ? 1.4 : 0), y - (r < 3 ? 1.2 : 0), r, r * 0.72, 0, 0, 7); g.fill(); } continue; } const c = ['#ffffff', '#ffd860', '#f49ab8', '#c8a4f0'][i & 3]; g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 3.2, y + Math.sin(k * 1.257) * 3, 2.3, 0, 7); g.fill(); } g.fillStyle = '#e8982c'; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
}
// 背びれ: 葉の 形の さんご色（首の 北の ふち・しっぽの まん中）。第1幕の 首長と おなじ 形
function backFins(g) {
  const fin = (x, y, w, h, a) => { g.save(); g.translate(x, y); g.rotate(a); const path = (k) => { g.beginPath(); g.moveTo(-w * k, 3 * k); g.quadraticCurveTo(-w * 0.72 * k, -h * 0.66 * k, w * 0.44 * k, -h * k); g.quadraticCurveTo(w * 1.1 * k, -h * 0.4 * k, w * 0.8 * k, 3 * k); g.closePath(); }; path(1.14); g.fillStyle = '#5c2420'; g.fill(); path(1); g.fillStyle = '#e0684e'; g.fill(); path(0.6); g.fillStyle = '#f49070'; g.fill(); g.restore(); };
  for (let i = 0; i < 8; i++) fin((34 + i * 0.8) * U, (9.72 + (i > 4 ? -(i - 4) * 0.52 : 0)) * U, 11.5 - i * 0.3, 25 - Math.abs(i - 2) * 1.4, i > 4 ? -0.3 : 0.06); for (let i = 0; i < 6; i++) fin((2.8 - i * 0.74) * U, (11.3 + i * 0.06) * U, 8.4 - i * 0.7, 17 - i * 1.6, -0.1);
}
export const HIDDEN15 = new Set([T.VOID, T.C15BX_HIDE, T.C15BX_HIDE_EDGE, T.C15A_GRASS, T.C15A_FLOWER, T.C15BX_FLAT, T.C15B_PERCH, T.C17C_NECK, T.C17C_NECK_E, T.C17C_KING, T.C17C_KING_E, T.C17C_DORO, T.C17C_DORO_E, T.C17C_MOFU, T.C17C_MOFU_E, T.C17C_HAND, T.C17C_HAND_E, T.C17D_DECK, T.C17D_RAIL, T.C17D_BED]); // 流れる 地図で、絵を かかない マス
// 2.5D: 首長の 体の 1まい板と、下を 流れる けしき（far … 高い 岩の 下は 動かない）
export class Drift3D {
  constructor(THREE) { this.THREE = THREE; }
  build(f, group, materials) {
    this.tex = this.deck = null; const m = f.map, { THREE } = this; if (!m.drift && !m.far15) return; if (m.deck17) return (this.deck = new Deck3D(THREE)).build(f, group, materials);
    const tx = (c, rep) => { const x = new THREE.CanvasTexture(c); x.magFilter = x.minFilter = 1006; x.generateMipmaps = false; x.colorSpace = THREE.SRGBColorSpace; if (rep) x.wrapS = x.wrapT = 1000; return x; };
    const plane = (x0, z0, x1, z1, y, map, u, transparent) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z0, x0, y, z1, x1, y, z1, x1, y, z0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const mat = new THREE.MeshBasicMaterial({ map, transparent, alphaTest: transparent ? 0.02 : 0, depthWrite: !transparent, fog: !transparent }), me = new THREE.Mesh(g, mat); me.renderOrder = transparent ? 0 : -2; group.add(me); materials.push(mat); return me; };
    const R = 60, S = 32, y = -3.4; this.tex = tx(m.back17 ? farPale17(farCanvas()) : farCanvas(), true);
    plane(-R, -R, m.w + R, m.h + R, y, this.tex, [0, (m.h + 2 * R) / S, 0, 0, (m.w + 2 * R) / S, 0, (m.w + 2 * R) / S, (m.h + 2 * R) / S], false);
    if (m.back17) BACKS17.forEach(([k, x0, y0, x1, y1], i) => { plane(x0, y0, x1, y1, 0.004, tx(backSheet17(k)), [0, 1, 0, 0, 1, 0, 1, 1], true).renderOrder = i * 0.01; }); // 南の 友だちが 手まえ
    else if (m.drift) plane(0, 0, m.w, m.h, 0.004, tx(bodyCanvas(m)), [0, 1, 0, 0, 1, 0, 1, 1], true);
  }
  update(f) { this.deck?.update(f); if (this.tex && f.map.drift) this.tex.offset[f.map.back17 ? 'y' : 'x'] = (driftX(f) / 32) % 1; }
}
