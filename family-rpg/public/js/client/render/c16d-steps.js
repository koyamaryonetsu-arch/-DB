// 第5部 第2章 第4幕「光る 森」（第158回）: 歩いた 足あとが、1人ずつ ちがう 色と ちがう くつの 形で 光って のこる
//   ・地図に steps16: 1 が ある 時だけ。画面の 中だけの おぼえ（サーバー・セーブには なにも 書かない）。地図を 出ると 消える
//   ・色 … その 人の 服の 色（look.color）を 明るく した 光。形 … 家族の ならび（sid の 順）で 4つ: 0 まるい くつ・1 とがった くつ・2 しましまの くつ・3 ハートの くつ
//   ・LIFE（90秒）光って、さいごの 6秒で ゆっくり うすく なる。ぴかぴかは しない
//   ・runLight16(f, from, to, 'red' | 'blue') … 心ぞうの 広間: 打った 石から 心ぞうへ、光の つぶが 床を 走る（1.1秒。点めつは しない）
import { CLOTH_COLORS } from '../../shared/data/looks.js';
import { makeCanvas } from './pixel.js';

export const LIFE = 90000, FADE = 6000, EACH = 70, MAX = 320, GAP = 0.6, SHAPES = 4;
const TS = 16, Z = 32, cl = (v) => Math.max(0, Math.min(1, v)), DOT = 4, RING = 5;
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// 服の 色 → 光の 色: いちばん 強い 色を 255 まで 上げ、白を 少し まぜる（むらさきや 青も くらい 床で 見える）
export function stepColor(i) { const c = rgb(CLOTH_COLORS[i] || CLOTH_COLORS[0]), m = Math.max(...c); return c.map((v) => Math.round(v / m * 255 * 0.8 + 51)); }
const RUN = { red: [255, 132, 112], blue: [112, 208, 255] };

// ───── 形（上が つま先。1まい 32×32 を よこに 6つ） ─────
const inside = [
  (x, y) => Math.hypot(x / 0.5, (y + 0.34) / 0.56) < 1 || Math.hypot(x / 0.36, (y - 0.62) / 0.28) < 1, // まるい つま先 と かかと
  (x, y) => (y < 0.16 && y > -0.96 && Math.abs(x) < 0.5 * Math.min(1, (y + 0.96) / 0.6)) || (Math.abs(x) < 0.17 && Math.abs(y - 0.66) < 0.2), // とがった つま先 と 四角い 小さな かかと
  (x, y) => Math.abs(x) < 0.46 && Math.abs(y) < 0.94 && Math.abs(x) + Math.abs(y) < 1.16 && ((y + 1) * 2.5) % 1 < 0.62, // よこの しま
  (x, y) => { const f = (a, b, s) => { const u = a / s, v = -b / s; return (u * u + v * v - 1) ** 3 - u * u * v ** 3 < 0; }; return f(x, y + 0.36, 0.46) || Math.hypot(x / 0.24, (y - 0.68) / 0.24) < 1; }, // ハート と まるい かかと
];
let sheet = null;
export function stepSheet() { // 白い 形 ＋ まわりの ぼんやりした 光
  if (sheet) return sheet;
  sheet = makeCanvas(Z * (SHAPES + 2), Z); const g = sheet.getContext('2d'), im = g.createImageData(sheet.width, Z), G = 12;
  for (let k = 0; k <= RING; k++) for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) {
    const i = (y * sheet.width + k * Z + x) * 4, u = (x + 0.5 - Z / 2) / G, v = (y + 0.5 - Z / 2) / G; let a, w;
    if (k === DOT) { const r = Math.hypot(u, v); w = cl(1.5 - r * 2.2); a = Math.max(w, 0.7 * cl(1.25 - r) ** 2); }
    else if (k === RING) { const r = Math.abs(Math.hypot(u, v) - 1.08); w = 0.5 * cl(1 - r * 12); a = Math.max(cl(1.5 - r * 14), 0.4 * cl(1 - r * 4.5) ** 2); } // 太鼓の 打つ 時を 知らせる 輪
    else if (inside[k](u, v)) { a = 0.96; w = inside[k](u - 0.14, v - 0.14) && inside[k](u + 0.14, v + 0.14) ? 0.55 : 0; }
    else { let d = 9; for (let q = -5; q <= 5; q++) for (let p = -5; p <= 5; p++) if (inside[k](u + p / G, v + q / G)) d = Math.min(d, Math.hypot(p, q)); a = d < 6 ? 0.42 * (1 - d / 6) ** 1.4 : 0; w = 0; }
    im.data[i] = w * 255; im.data[i + 1] = 0; im.data[i + 2] = 0; im.data[i + 3] = a * 255; // 赤 … 白く する 量
  }
  g.putImageData(im, 0, 0); return sheet;
}

// ───── おぼえる ─────
const order = (f) => { const p = f.game?.party?.members?.map?.((m) => m.sid ?? m), l = p?.length > 1 ? p : [f.game?.sid, ...f.others.keys()]; return [...new Set(l.filter((v) => v !== undefined && v !== null))].map(String).sort(); };
export function stepC16d(f) { // 毎コマ 1回（field.js の render の はじめ）
  const m = f.map; if (!m?.steps16 && !f.runs16?.length) { f.stepMem16 = null; return; }
  if (f.runs16) f.runs16 = f.runs16.filter((r) => f.time - r.t < r.dur + 200 && f.time >= r.t);
  if (!m?.steps16) { f.stepMem16 = null; return; }
  const S = f.stepMem16?.m === m ? f.stepMem16 : (f.stepMem16 = { m, at: new Map(), list: [], v: 0 }), T = f.time;
  const rank = order(f), one = (sid, o, look) => {
    let e = S.at.get(sid); if (!e) { S.at.set(sid, { x: o.x, y: o.y, s: 1 }); return; }
    const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy); if (d > 3) { e.x = o.x; e.y = o.y; return; } if (d < GAP) return;
    e.s = -e.s; e.x = o.x; e.y = o.y; const a = Math.atan2(dx, -dy), k = Math.max(0, rank.indexOf(String(sid))) % SHAPES;
    S.list.push({ sid, x: o.x - dx * 0.5 + Math.cos(a) * 0.13 * e.s, y: o.y - dy * 0.5 + Math.sin(a) * 0.13 * e.s, a, k, c: stepColor(look?.color ?? 0), t: T });
  };
  if (!f.hideMe) one(f.game.sid ?? 'me', f.me, f.game.me?.look); for (const o of f.others.values()) if (!o.air) one(o.sid, o, o.look);
  for (const sid of S.at.keys()) if (sid !== (f.game.sid ?? 'me') && !f.others.has(sid)) S.at.delete(sid);
  const n = new Map(); let out = S.list.filter((q) => T - q.t < LIFE && T >= q.t); for (const q of out) n.set(q.sid, (n.get(q.sid) || 0) + 1);
  out = out.filter((q) => { const c = n.get(q.sid); if (c > EACH) { n.set(q.sid, c - 1); return false; } return true; }); S.list = out.length > MAX - 40 ? out.slice(out.length - MAX + 40) : out;
}
export const stepAlpha = (q, T) => cl((T - q.t) / 260) * cl((LIFE - T + q.t) / FADE);
export function runLight16(f, from, to, color, dur = 1100) { (f.runs16 ||= []).push({ from, to, c: RUN[color] || RUN.red, t: f.time, dur }); if (f.runs16.length > 8) f.runs16.shift(); }
// 光の 輪（第158回 物語の 係）: 打つ 石の まわりで、大きな 輪が dur ミリ秒で 小さく なって、ちょうど 打つ 時に 石に かさなる（ゆっくり あらわれて、ふっと 消える。点めつは しない）
export function ring16(f, at, color, dur = 620) { const L = (f.runs16 ||= []); L.push({ ring: at, c: RUN[color] || RUN.red, t: f.time, dur }); if (L.length > 12) L.shift(); }
// 暗い 沢の「光る 足跡」（サーバーの 場面の 物。'step16:形'）
const STEP_COL = [[255, 176, 150], [150, 214, 255], [255, 232, 140], [214, 176, 255], [180, 255, 220]], stepCv = new Map();
export function step16Sprite(name, dir) {
  const id = `${name}|${dir}`; if (stepCv.has(id)) return stepCv.get(id); const k = Number(name.slice(7)) || 0, cv = makeCanvas(Z, Z), g = cv.getContext('2d'), a = { up: 0, right: 1, down: 2, left: 3 }[dir] || 0, s = tinted(Math.min(k, DOT), STEP_COL[k] || STEP_COL[4]);
  g.translate(Z / 2, Z / 2); g.rotate(a * Math.PI / 2); if (k === DOT) g.drawImage(s, -Z / 4, -Z / 4, Z / 2, Z / 2); else for (const q of [-1, 1]) g.drawImage(s, q * 7 - 9, q * 5 - 9, 18, 18);
  cv.res = 2; stepCv.set(id, cv); return cv;
}
// いま かく 物の ならび: [{ x, y, a, k, c, al, s（大きさ。マス） }]
export function stepList(f) {
  const T = f.time, L = (f.stepMem16?.list || []).map((q) => ({ x: q.x, y: q.y, a: q.a, k: q.k, c: q.c, al: stepAlpha(q, T), s: 1.04 }));
  for (const r of f.runs16 || []) if (r.ring) { const u = (T - r.t) / r.dur; if (u >= 0 && u < 1.25) for (const [x, y] of r.ring) L.push({ x, y, a: 0, k: RING, c: r.c, al: 0.95 * cl(u * 3) * cl((1.25 - u) * 5), s: 1.5 + 2.6 * Math.max(0, 1 - u) }); }
  for (const r of f.runs16 || []) if (!r.ring) for (let i = 0; i < 5; i++) { const u = (T - r.t) / r.dur - i * 0.05; if (u < 0 || u > 1) continue; const e = u * u * (3 - 2 * u); L.push({ x: r.from[0] + (r.to[0] - r.from[0]) * e, y: r.from[1] + (r.to[1] - r.from[1]) * e, a: 0, k: DOT, c: r.c, al: (1 - i * 0.17) * cl(u * 6) * cl((1 - u) * 6), s: 1.15 - i * 0.13 }); }
  return L.slice(-MAX);
}

// ───── 2D ─────
const tint = new Map();
function tinted(k, c) {
  const id = `${k}|${c}`; if (tint.has(id)) return tint.get(id);
  const s = stepSheet().getContext('2d').getImageData(k * Z, 0, Z, Z), cv = makeCanvas(Z, Z), g = cv.getContext('2d'), im = g.createImageData(Z, Z);
  for (let i = 0; i < im.data.length; i += 4) { const w = s.data[i] / 255; for (let q = 0; q < 3; q++) im.data[i + q] = c[q] + (255 - c[q]) * w; im.data[i + 3] = s.data[i + 3]; }
  g.putImageData(im, 0, 0); if (tint.size > 60) tint.clear(); tint.set(id, cv); return cv;
}
export function drawSteps2D(f, ctx, camX, camY, vw, vh) {
  const L = stepList(f); if (!L.length) return; const was = ctx.imageSmoothingEnabled; ctx.save(); ctx.imageSmoothingEnabled = true;
  for (const q of L) { const x = q.x * TS - camX, y = q.y * TS - camY, w = q.s * TS; if (q.al <= 0.01 || x < -w || y < -w || x > vw + w || y > vh + w) continue; ctx.save(); ctx.globalAlpha = q.al; ctx.translate(x, y); ctx.rotate(q.a); ctx.drawImage(tinted(q.k, q.c), -w / 2, -w / 2, w, w); ctx.restore(); }
  ctx.restore(); ctx.imageSmoothingEnabled = was;
}

// ───── 2.5D: 1つの 形（四角 MAX まい）で いちどに かく ─────
export class Steps3D {
  static need(f) { return !!(f.stepMem16?.list.length || f.runs16?.length); }
  constructor(T3, scene) {
    this.scene = scene; const g = this.geo = new T3.BufferGeometry(), idx = []; for (let i = 0; i < MAX; i++) idx.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3); g.setIndex(idx);
    const at = (n) => { const b = new T3.BufferAttribute(new Float32Array(MAX * 4 * n), n); b.setUsage(35048); return b; }; g.setAttribute('position', at(3)); g.setAttribute('uv', at(2)); g.setAttribute('aCol', at(4));
    const tx = this.tx = new T3.CanvasTexture(stepSheet()); tx.generateMipmaps = false; tx.minFilter = 1006; const m = this.mat = new T3.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: true });
    m.onBeforeCompile = (s) => { s.vertexShader = `attribute vec4 aCol; varying vec4 vCol;\n${s.vertexShader}`.replace('#include <uv_vertex>', '#include <uv_vertex>\n  vCol = aCol;'); s.fragmentShader = `varying vec4 vCol;\n${s.fragmentShader}`.replace('#include <map_fragment>', 'vec4 q16d = texture2D(map, vMapUv); vec3 c16d = mix(vCol.rgb, vec3(1.0), q16d.r); diffuseColor = vec4(c16d * c16d, q16d.a * vCol.a);'); }; m.customProgramCacheKey = () => 'kizuna-steps16d';
    this.mesh = new T3.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
  }
  update(f, floorAt) {
    const L = stepList(f), P = this.geo.attributes.position, U = this.geo.attributes.uv, C = this.geo.attributes.aCol, n = SHAPES + 2; this.mesh.visible = L.length > 0; this.geo.setDrawRange(0, L.length * 6); if (!L.length) return;
    L.forEach((q, i) => { const y = (floorAt?.(q.x, q.y) || 0) + 0.035, c = Math.cos(q.a), s = Math.sin(q.a), h = q.s / 2; for (let j = 0; j < 4; j++) { const u = j & 1, v = j >> 1, a = (u ? h : -h), b = (v ? h : -h); P.setXYZ(i * 4 + j, q.x + a * c - b * s, y, q.y + a * s + b * c); U.setXY(i * 4 + j, (q.k + (u ? 0.98 : 0.02)) / n, 1 - v); C.setXYZW(i * 4 + j, q.c[0] / 255, q.c[1] / 255, q.c[2] / 255, q.al); } }); for (const a of [P, U, C]) a.needsUpdate = true;
  }
  dispose() { this.scene.remove(this.mesh); this.geo.dispose(); this.mat.dispose(); this.tx.dispose(); }
}
