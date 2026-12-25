// 第158回: 通信が 切れて いる 家族は、2.5D の 画面でも 2D と おなじ ように うすく 見える（まるごと 消えない）
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Field3D } from '../public/js/client/render/field3d.js';
import * as THREE from '../public/vendor/three.min.js';

const canvas = { width: 16, height: 24 };
function stage() {
  let list = [];
  const r = {
    field: { entities3d: () => list }, sprites: new Map(), scene: new THREE.Scene(), tmp: new THREE.Vector3(), camera: new THREE.PerspectiveCamera(),
    shadows: { count: 0, setMatrixAt() {}, instanceMatrix: {} }, floorAt: () => 0, hiddenByRoof: () => false, tex: (c) => (c.t ||= {}),
  };
  r.camera.position.set(0, 10, 10);
  return (...l) => { list = l; Field3D.prototype.updateSprites.call(r); return (k) => r.sprites.get(k); };
}
const one = (key, more = {}) => ({ key, canvas, x: 1, y: 1, ...more });
// three.js は「絵の こさ × opacity」が alphaTest より 小さい 点を すてる
const seen = (sp, a = 1) => sp.visible && !(a * sp.material.opacity < sp.material.alphaTest);

test('切れて いる 家族: うすく のこる・つながったら もとどおり・ほかの 人は そのまま', () => {
  const draw = stage();
  const plain = { alphaTest: 0.5, depthWrite: true, transparent: false, opacity: 1 };
  const look = (sp) => Object.fromEntries(Object.keys(plain).map((k) => [k, sp.material[k]]));
  let at = draw(one('p:1', { alpha: 1, ghost: '#ffd66b' }), one('p:2', { alpha: 1 }), one('me'));
  for (const k of ['p:1', 'p:2', 'me']) assert.deepEqual(look(at(k)), plain, k);
  at = draw(one('p:1', { alpha: 0.45, faint: true, ghost: '#ffd66b' }), one('p:2', { alpha: 1 }), one('me'));
  assert.ok(seen(at('p:1')), 'まるごと 消えない');
  assert.ok(!seen(at('p:1'), 0.4), '絵の 外がわ（すける 点）は 今までと おなじ さかい');
  assert.equal(at('p:1').material.opacity, 0.45);
  assert.equal(at('p:1').material.transparent, true);
  for (const k of ['p:2', 'me']) assert.deepEqual(look(at(k)), plain, k);
  at = draw(one('p:1', { alpha: 1, ghost: '#ffd66b' }));
  assert.deepEqual(look(at('p:1')), plain, 'つながったら もとどおり');
  // しるしの ない うすい 絵（宝箱・向きの ちがう 家族）は 今までの まま
  at = draw(one('c:1', { alpha: 0.5 }));
  assert.equal(at('c:1').material.alphaTest, 0.5);
  assert.equal(at('c:1').material.depthWrite, true);
});

test('しるしは 切れて いる 家族の 絵だけに つく', () => {
  const src = readFileSync(new URL('../public/js/client/field.js', import.meta.url), 'utf8');
  assert.equal(src.match(/faint/g).length, 1);
  assert.match(src, /key: 'p:' \+ o\.sid,.*alpha: o\.away \? 0\.45 : c9cOtherAlpha\(this, o\), \.\.\.\(o\.away \? \{ faint: true \} : \{\}\)/);
});
