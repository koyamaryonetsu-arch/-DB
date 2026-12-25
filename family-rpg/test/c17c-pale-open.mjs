// c17c-pale.test.js から: 第3章 第3幕を 開けた 形で、色の ない 大地を 確かめる
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { CALL17, CALL17_KEYS, place17 } from '../public/js/shared/maps/c17c-names.js';
import { C17C, C17C_CALLS, C17C_HOME, C17C_NEED } from '../public/js/shared/maps/c17c-flags.js';
import { C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { paleState, paleAt, paleSky, Pale3D } from '../public/js/client/render/c17c-pale.js';
globalThis.document ??= { createElement: () => { const c = { width: 0, height: 0 }; c.getContext = () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData(im) { c.im = im; } }); return c; } };

const field = (map, flags, at, q = 1) => ({ map: MAPS[map], hasFlag: (k) => flags.has(k), actors: new Map(), me: at, skyFx: { quality: q } });
let n = 0; for (const k of CALL17_KEYS) {
  const c = CALL17[k], at = { x: c.stand.x + 0.5, y: c.stand.y + 0.5 }, flags = new Set([C17C_NEED]), f = field(c.map, flags, at), own = place17(MAPS[c.map], c.stand.x, c.stand.y);
  let s = paleState(f, 1000); assert.ok(s && paleAt(s, at.x, at.y) === 1 && !s.busy, k); paleSky(f, 16); assert.equal(s.sky, 1);
  if (own !== k) { n++; continue; } // 立つ 所が ほかの 名前の 土地（その 場面は べつの 地図で 色が もどる）
  flags.add(C17C_CALLS[k]); s = paleState(f, 2000); assert.ok(s.busy && paleAt(s, at.x, at.y) >= 0.4, `${k} はじめ`); let last = 1; for (let t = 0; t <= 4000; t += 50) { s = paleState(f, 2000 + t); const v = paleAt(s, at.x + 6, at.y); assert.ok(v <= last + 1e-9, `${k} 点めつ`); last = v; }
  assert.ok(!s.busy && paleAt(s, at.x, at.y) === 0, `${k} 後`);
  const g = field(c.map, new Set([C17C_NEED]), at, 0.4); paleState(g, 0); g.hasFlag = (z) => z === C17C_NEED || z === C17C_CALLS[k]; const w = paleState(g, 100); assert.ok(w.fade); paleState(g, 550); const a = paleAt(w, at.x, at.y), b = paleAt(w, at.x + 1, at.y + 1); assert.ok(a > 0 && a < 1 && a === b, `${k} おそい 機械: ぜんぶ いっしょに すっと`); paleState(g, 1100); assert.equal(paleAt(w, at.x, at.y), 0);
}
// 谷: 1回目は 左だけ
{ const c = CALL17.valley1, f = field(c.map, new Set([C17C_NEED]), { x: c.stand.x + 0.5, y: c.stand.y + 0.5 }); paleState(f, 0); f.actors.set('half17', { x: c.stand.x + 0.5, y: c.stand.y }); paleState(f, 10); const s = paleState(f, 5000); assert.ok(paleAt(s, c.stand.x - 5, c.stand.y) === 0 && paleAt(s, c.stand.x + 5, c.stand.y) === 1); }
// 前の 章の 人・相棒が 帰った あと・太鼓の 村・ぜんぶ よんだ 人の 地図には 何も 足さない
const all = new Set([C17C_NEED, C17C.rest, ...Object.values(C17C_CALLS)]), mats = [{ userData: {} }], p = new Pale3D({ Vector3: class { set() {} }, CanvasTexture: class { dispose() {} } }), before = JSON.stringify(mats);
for (const m of Object.values(MAPS)) for (const flags of [new Set(), new Set(['c15_clear', 'c17_act1']), new Set([C17C_NEED, C17C_HOME]), all]) { const f = field(m.id, flags, { x: 4, y: 4 }); p.update(f, { static: { materials: mats } }); assert.equal(f.pale17s ?? null, null, m.id); }
assert.equal(JSON.stringify(mats), before); assert.equal(paleState(field(C15C_MAP.village, new Set([C17C_NEED]), { x: 4, y: 4 })), null);
// 色の ない 間だけ 材料に 足す。もとの しきも そのまま 通る
{ let was = 0; const m = { userData: {}, map: 1, onBeforeCompile(s) { was++; s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 b15 = vec3(0.0); vec3 transformed = b15;'); } }, q = { userData: {} }, f = field('c15a_beach', new Set([C17C_NEED]), { x: 24, y: 31 }); q.onBeforeCompile = undefined; delete q.onBeforeCompile; Object.setPrototypeOf(q, { onBeforeCompile() {}, customProgramCacheKey() { return ''; } }); p.update(f, { static: { materials: [m, q] } });
  const sh = () => ({ uniforms: {}, vertexShader: 'void main() {\n#include <begin_vertex>\n#include <project_vertex>\n}', fragmentShader: 'void main() {\n#include <map_fragment>\n#include <color_fragment>\n}' }), a = sh(), b = sh(); m.onBeforeCompile(a); q.onBeforeCompile(b);
  assert.ok(was === 1 && a.vertexShader.includes('vW17 = b15.xz') && b.vertexShader.includes('modelMatrix * w17') && a.uniforms.uMask17 && a.fragmentShader.includes('uMask17') && m.customProgramCacheKey() !== q.customProgramCacheKey()); }
console.log(`よぶ 所 ${CALL17_KEYS.length}・ほかの 名前の 土地に 立つ 所 ${n}`);
