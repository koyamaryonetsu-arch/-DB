// 第5部 第3章 第3幕（第159回 土地の 絵の 係）: 番号の 大地 ＝ 地面と 物から 色を ぬいて「うすい 線と 白い 紙」に する。名前を よぶと、そこから 輪の ように 色が もどる
//   ・今 ある 地図の 絵は かき直さない。地図の マスと 同じ 大きさの 小さな 紙（mask）に「よぶ 前・よんだ 後に 色が ない マスか」を かいて おき、輪の 中は 後、外は 前を 見る
//   ・2.5D … 地面と 立って いる 物の 材料（build の materials）に、色を ぬく しきを 足す。人・竜・魔物の 絵には 足さない ＝ 色の まま
//   ・2D … おなじ しきを、重ねぬり（saturation → color-dodge → multiply → lighter）で。地面の マスも 物も、紙の 色の 写しを 1まいずつ 1回だけ 作って とって おく（画面 ぜんぶへの 重ねぬりは、毎コマだと とても 重い。第3章の 軽さの 直し）
//   ・色の ない 所が 1マスも ない 地図・前の 章の 人には、材料に 何も 足さない（render も 1回 しらべて おわり）
import { makeCanvas } from './pixel.js';
import { pale17, place17 } from '../../shared/maps/c17c-names.js';

export const INK17 = [156, 168, 180], PAPER17 = [248, 246, 238], GAIN17 = 1.55, WEIGH17 = [0.615, 0.363, 0.022], SKY17 = '#eceeea'; // 戦いの 背景（c17-bg.js の c17c_land）と おなじ 調子
const TS = 16, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { const u = clamp(v); return u * u * (3 - 2 * u); };
// 色を ぬく しき（0〜255）: 明るさを のばして、暗い 所だけ 線の 色に。明るさは 赤みを 多めに 見る ＝ 砂は 白く、海と 草には うすい 調子が のこる
export function paleRGB(r, g, b) { const l = Math.min(1, ((r * WEIGH17[0] + g * WEIGH17[1] + b * WEIGH17[2]) / 255) * GAIN17); return INK17.map((v, i) => v + (PAPER17[i] - v) * l); }

const SPREAD = 3.4, FAR = 34, FADE = 0.9; // 輪が ひろがる 時間（秒）・どこまで（マス）・おそい 機械の「すっと」
export const ringR = (t) => FAR * clamp(t / SPREAD) ** 1.6;
const keysOf = new WeakMap();
function gridOf(m) { // マス → 所の 番号（0 … はじめから 色が ある）
  let g = keysOf.get(m); if (g) return g; const names = [], at = new Uint8Array(m.w * m.h);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const k = place17(m, x, y); if (!k) continue; let i = names.indexOf(k); if (i < 0) i = names.push(k) - 1; at[y * m.w + x] = i + 1; }
  keysOf.set(m, (g = { names, at, spot: names.map((_, i) => { const q = at.indexOf(i + 1); return [q % m.w, Math.floor(q / m.w)]; }) })); return g;
}
function sheet(m, g, on, half) { // 1 … 色が ない
  const o = new Uint8Array(m.w * m.h); for (let i = 0; i < o.length; i++) if (g.at[i] && on[g.at[i] - 1] && !(half !== null && i % m.w < half)) o[i] = 1; return o;
}
const slow = (f) => (f.skyFx?.quality ?? 1) < 0.7;
// 今の ようす。null … この 地図には 色の ない 所が ない（ふだんは ここで おわり）
export function paleState(f, now = performance.now()) {
  const m = f.map; if (!m?.c15) return (f.pale17s = null); const old = f.pale17s?.map === m ? f.pale17s : null, has = (k) => f.hasFlag(k), g = gridOf(m); if (!g.names.length) return (f.pale17s = null);
  const on = g.spot.map(([x, y]) => pale17(m, x, y, has)), h = f.actors?.get?.('half17'), half = h ? Math.floor(h.x) : null, sig = `${on.map(Number).join('')}|${half}`;
  if (!old) { if (!on.includes(true)) return (f.pale17s = null); const s = sheet(m, g, on, half); return (f.pale17s = { map: m, sig, a: s, b: s, t0: 0, x: 0, y: 0, ver: 1, fade: false, r: FAR * 9, k: 1, busy: false }); }
  if (old.sig !== sig) { const c = f.lookAt || f.me; Object.assign(old, { sig, a: old.b, b: sheet(m, g, on, half), t0: now, x: c.x, y: c.y, ver: old.ver + 1, fade: slow(f), busy: true, done: false, any: on.includes(true) }); }
  if (old.busy) { const t = (now - old.t0) / 1000; old.k = old.fade ? ease(t / FADE) : 1; old.r = old.fade ? FAR * 9 : ringR(t); if (t >= (old.fade ? FADE : SPREAD)) { old.busy = false; old.a = old.b; old.r = FAR * 9; old.k = 1; old.ver++; if (!old.b.includes(1)) old.done = true; } }
  return old;
}
// その 場所の 色の なさ（0 色が ある 〜 1 紙）
export function paleAt(s, x, y) {
  if (!s) return 0; const m = s.map, X = Math.max(0, Math.min(m.w - 1, Math.floor(x))), Y = Math.max(0, Math.min(m.h - 1, Math.floor(y))), i = Y * m.w + X, a = s.a[i], b = s.b[i]; if (a === b) return a;
  const q = s.fade ? s.k : clamp((s.r - Math.hypot(x - s.x, y - s.y)) / 1.6 + 0.5); return a + (b - a) * q;
}

// 小さい 地図: まだ よんで いない 所の マスは 紙の 色（行って いない 所の 暗い 色とは はっきり ちがう。しるしは この 上に かくので その まま）
const mapMemo = new Map();
export function paleMap17(s, x, y, hex) {
  if (!s || paleAt(s, x + 0.5, y + 0.5) <= 0.5) return hex; let c = mapMemo.get(hex); if (c) return c;
  const n = parseInt(hex.length === 4 ? [...hex.slice(1)].map((v) => v + v).join('') : hex.slice(1), 16); if (!Number.isFinite(n)) return hex;
  const v = paleRGB(n >> 16, (n >> 8) & 255, n & 255).map((q) => Math.round(q * 0.9)); mapMemo.set(hex, c = `#${v.map((q) => q.toString(16).padStart(2, '0')).join('')}`); return c;
}

// ───── 2.5D ─────
// uCalm17 … 0 輪が ひろがって いる とき（ぜんぶの しき）/ 1 止まって いる（輪の 計算を とばす）/ 2 地図 ぜんぶ 色が ない（境目も 見ない）。紙の 青（calmMap）が 1 の 所 … まわりの マスも ぜんぶ おなじ ＝ 境目の ゆらぎを とばす。どれも 出て くる 色は おなじ
const FRAG = `{ float p17 = 1.0; if (uCalm17 < 1.5) { vec3 n17 = texture2D(uMask17, vec2(vW17.x / uSize17.x, 1.0 - vW17.y / uSize17.y)).rgb; p17 = n17.y; if (n17.z < 0.999) { vec2 u17 = vW17 + 0.55 * vec2(sin(vW17.y * 1.7) + 0.5 * sin(vW17.y * 4.1 + 1.0), sin(vW17.x * 1.5 + 2.0) + 0.5 * sin(vW17.x * 3.7)); vec2 m17 = texture2D(uMask17, vec2(u17.x / uSize17.x, 1.0 - u17.y / uSize17.y)).rg; p17 = m17.y; if (uCalm17 < 0.5) { vec2 d17 = vW17 - uRing17.xy; float an17 = atan(d17.y, d17.x), wo17 = sin(an17 * 5.0 + 1.3) * 0.35 + sin(an17 * 11.0) * 0.18 + sin(vW17.x * 2.3 + vW17.y * 1.7) * 0.22;
  float q17 = uRing17.w * smoothstep(-0.8, 0.8, uRing17.z - length(d17) + wo17 * min(1.0, uRing17.z * 0.3)); p17 = mix(m17.x, m17.y, q17); } } }
  if (p17 > 0.004) { float l17 = min(1.0, dot(pow(max(diffuseColor.rgb, vec3(0.0)), vec3(0.4545)), vec3(${WEIGH17.join()})) * ${GAIN17.toFixed(2)}); diffuseColor.rgb = mix(diffuseColor.rgb, pow(mix(vec3(${INK17.map((v) => (v / 255).toFixed(4)).join()}), vec3(${PAPER17.map((v) => (v / 255).toFixed(4)).join()}), l17), vec3(2.2)), p17); } }`;
// まわり 2マスまで ぜんぶ おなじ（よぶ 前も 後も）なら 1（ゆらぎは 0.83マスまで ＋ 絵の なめらかさ 1マス）
export function calmMap(s) {
  const { w, h } = s.map, o = new Uint8Array(w * h).fill(1), at = (x, y) => Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = s.b[y * w + x]; for (let j = -2; j <= 2 && o[y * w + x]; j++) for (let i = -2; i <= 2; i++) { const q = at(x + i, y + j); if (s.a[q] !== v || s.b[q] !== v) { o[y * w + x] = 0; break; } } }
  return o;
}
export class Pale3D {
  constructor(THREE) { this.THREE = THREE; this.uni = { uMask17: { value: null }, uSize17: { value: new THREE.Vector3(1, 1, 0) }, uRing17: { value: { x: 0, y: 0, z: 0, w: 1 } }, uCalm17: { value: 0 } }; this.on = null; }
  wrap(mat) {
    if (mat.userData.pale17) return; mat.userData.pale17 = true; const was = mat.onBeforeCompile, key = mat.customProgramCacheKey?.bind(mat), kind = Object.hasOwn(mat, 'customProgramCacheKey') ? key() : Object.hasOwn(mat, 'onBeforeCompile') ? was.toString() : '';
    mat.onBeforeCompile = (s, r) => {
      if (kind) was.call(mat, s, r); Object.assign(s.uniforms, this.uni);
      const foot = s.vertexShader.includes('vec3 b15 ='); // 立って いる 物は 根もとの 場所で きめる（幹だけ 色が つかない）
      s.vertexShader = `varying vec2 vW17;\n${s.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\n  { vec4 w17 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n  w17 = instanceMatrix * w17;\n#endif\n  vW17 = ' + (foot ? 'b15.xz' : '(modelMatrix * w17).xz') + '; }');
      s.fragmentShader = `uniform sampler2D uMask17; uniform vec3 uSize17; uniform vec4 uRing17; uniform float uCalm17; varying vec2 vW17;\n${s.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>\n  ${FRAG}`);
    };
    mat.customProgramCacheKey = () => `pale17|${kind}`; mat.needsUpdate = true;
  }
  update(f, r3) { // 毎コマ。色の ない 所が ある 地図だけ、材料に 足す（全部 よんだ 後に 入った 地図には 足さない）
    const s = paleState(f), st = r3.static; if (!s || !st) { if (this.on) { this.on = null; this.tex?.dispose(); this.tex = null; } return s; }
    if (this.on !== st) { if (s.done) return s; for (const m of st.materials) this.wrap(m); this.on = st; this.ver = 0; }
    if (this.ver !== s.ver) {
      const { w, h } = s.map, c = makeCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), q = calmMap(s); for (let i = 0; i < w * h; i++) { im.data[i * 4] = s.a[i] * 255; im.data[i * 4 + 1] = s.b[i] * 255; im.data[i * 4 + 2] = q[i] * 255; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0);
      this.tex?.dispose(); const x = (this.tex = new this.THREE.CanvasTexture(c)); x.magFilter = x.minFilter = 1006; x.generateMipmaps = false; this.uni.uMask17.value = x; this.uni.uSize17.value.set(w, h, 0); this.ver = s.ver; this.all = !s.b.includes(0);
    }
    Object.assign(this.uni.uRing17.value, { x: s.x, y: s.y, z: s.r, w: s.k }); this.uni.uCalm17.value = s.busy ? 0 : this.all ? 2 : 1; return s;
  }
}
// 遠くの かすみを 白くする 強さ（見て いる 所の 色の なさ。ゆっくり かわる）
export function paleSky(f, dt) { const s = f.pale17s, c = f.lookAt || f.me, v = paleAt(s, c.x, c.y); s.sky = s.sky === undefined ? v : s.sky + (v - s.sky) * Math.min(1, dt / 900); return s.sky; }

// ───── 2D ─────
const css = (a) => `rgb(${a.join()})`, DIFF = PAPER17.map((v, i) => v - INK17[i]), TINT = [255, 77, 26], DODGE = Math.round(255 * (1 - 1 / (GAIN17 / 0.488)));
export function wash17(g, fill) { // いま かいて ある 物を 紙の 色に（fill … ぬる しかた）
  for (const [op, c] of [['multiply', css(TINT)], ['saturation', '#808080'], ['color-dodge', css([DODGE, DODGE, DODGE])], ['multiply', css(DIFF)], ['lighter', css(INK17)]]) { g.globalCompositeOperation = op; g.fillStyle = c; fill(); } g.globalCompositeOperation = 'source-over';
}
function rects(s, sheetOf, x0, y0, x1, y1, add) { // 色の ない マスを 横に つなげて
  const m = s.map; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!sheetOf[y * m.w + x]) continue; let e = x; while (e < x1 && sheetOf[y * m.w + e + 1]) e++; add(x, y, e - x + 1); x = e; }
}
// 地面の マスの えらび方（field.js の 地面の ぬりの 前に 1回）: 色の ない マスは、先に 作って おいた 紙の 色の 写しに。輪が ひろがって いる 間は「よぶ 前」の ようす（輪の 中は paleGround2D が 上から）
//   うしろの けしきが 見える 地図（drift・far15 ＝ 首長の 背中・高い 岩）は、地図が ぜんぶ 紙の 色の 間（s.whole）だけ、けしきも 紙の 色の 写しで（c15b-view.js）。輪の 間などは null（これまでの 重ねぬり）
export function palePick(f, bg) {
  const s = paleState(f), m = f.map; if (!s || s.done) return null;
  if (m.drift || m.far15) { if (s.fullAt !== s.ver) { s.fullAt = s.ver; s.full = !s.b.includes(0); } s.whole = !s.busy && s.full; if (!s.whole) return null; }
  const sh = !s.busy ? s.b : s.fade && s.k >= 0.5 ? s.b : s.a; return (c, i) => (sh[i] ? paleTile(c, bg) : c);
}
const tiles = new WeakMap();
export function paleTile(c, bg) { // bg … すきまの ある マスの 下の 色
  let o = tiles.get(c); if (o && o.bg === bg) return o; o = makeCanvas(c.width, c.height); const g = o.getContext('2d'), W = c.width, H = c.height; g.fillStyle = bg; g.fillRect(0, 0, W, H); g.drawImage(c, 0, 0); wash17(g, () => g.fillRect(0, 0, W, H)); o.bg = bg; if (c.res !== undefined) o.res = c.res; tiles.set(c, o); return o;
}
const wave = (g, s, X, Y) => { const R = s.r * TS; for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, r = Math.max(0, R + (Math.sin(a * 5 + 1.3) * 0.35 + Math.sin(a * 11) * 0.18) * TS * Math.min(1, s.r * 0.3)); g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * r, Y + Math.sin(a) * r); } g.closePath(); };
// cell(x, y, sheet) … 1マスを かく（field.js。sheet で 色の ある・なしを えらぶ）
export function paleGround2D(f, g, camX, camY, x0, y0, x1, y1, cell, bg) { // 地面を かいた すぐ 後・人を かく 前に
  if (cell && ((!f.map.drift && !f.map.far15) || f.pale17s?.whole)) { // マスは もう えらんで ある（palePick）。輪の 中の かわった マスだけ、よんだ 後の 絵で
    const s = f.pale17s; if (!s?.busy || s.done || s.fade) return s; g.save(); g.beginPath(); wave(g, s, s.x * TS - camX, s.y * TS - camY); g.clip(); const w = s.map.w; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * w + x; if (s.a[i] !== s.b[i]) cell(x, y, (c) => (s.b[i] ? paleTile(c, bg) : c)); } g.restore(); return s;
  }
  const s = paleState(f); if (!s || s.done) return s; const lay = (sh, clip) => { g.save(); if (clip) clip(); g.beginPath(); let n = 0; rects(s, sh, x0, y0, x1, y1, (x, y, w) => { n++; g.rect(x * TS - camX, y * TS - camY, w * TS, TS); }); if (n) wash17(g, () => g.fill()); g.restore(); };
  if (!s.busy) lay(s.b); else if (s.fade) lay(s.k < 0.5 ? s.a : s.b); else {
    const ring = () => wave(g, s, s.x * TS - camX, s.y * TS - camY);
    lay(s.b, () => { g.beginPath(); ring(); g.clip(); }); lay(s.a, () => { g.beginPath(); g.rect(-9, -9, f.vw + 18, f.vh + 18); ring(); g.clip('evenodd'); });
  }
  return s;
}
const copies = new WeakMap();
export function paleCopy(canvas, ver = 0) { // 立って いる 物の 絵の、紙の 色の 写し
  let c = copies.get(canvas); if (c && c.ver === ver) return c; c = c && c.width === canvas.width ? c : makeCanvas(canvas.width, canvas.height); const g = c.getContext('2d'), W = c.width, H = c.height; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(canvas, 0, 0); wash17(g, () => g.fillRect(0, 0, W, H)); g.globalCompositeOperation = 'destination-in'; g.drawImage(canvas, 0, 0); g.globalCompositeOperation = 'source-over'; c.ver = ver; for (const k of ['res', 'ax', 'ay']) if (canvas[k] !== undefined) c[k] = canvas[k]; copies.set(canvas, c); return c;
}
// 色の ある 絵の 上に 紙の 色の 写しを 重ねた 1まい（色が ぜんぶ ない 物は これ 1回で かける。はしの うすい 所まで、2回 かいた 時と おなじ）。x, y, w, h … 部品の 紙の 中の 1つだけ（紙 ぜんぶの 写しは、部品が 1つ 届く たびに 作り直しに なる）
const memo2 = (mem, src, k, make) => { let m = mem.get(src); if (!m) mem.set(src, (m = new Map())); let c = m.get(k); if (!c) m.set(k, (c = make())); return c; };
const cut = (src, x, y, w, h) => { const c = makeCanvas(w, h); c.getContext('2d').drawImage(src, x, y, w, h, 0, 0, w, h); return c; };
const boths = new WeakMap(), parts = new WeakMap();
export function paleBoth(src, x = 0, y = 0, w = src.width, h = src.height) {
  return memo2(boths, src, `${x},${y},${w},${h}`, () => { const c = cut(src, x, y, w, h), p = paleCopy(cut(src, x, y, w, h)); c.getContext('2d').drawImage(p, 0, 0); return c; });
}
export const palePart = (src, x, y, w, h) => memo2(parts, src, `${x},${y},${w},${h}`, () => paleCopy(cut(src, x, y, w, h))); // 部品の 紙の 中の 1つの、紙の 色の 写し
// 浮いた なべ・まき・石: 置き物の 人（deco）も、よぶ 前は 紙の 色（竜は 生きて いるので 色の まま）
export function paleNpc(f, n, s, c) { return c && f.pale17s && n.deco && !/^mon/.test(n.sprite) && paleAt(f.pale17s, s.x, s.y) > 0.5 ? paleCopy(c) : c; }
