// 第158回: 通信が 切れて いる 家族・さかさのピラミッドの ちがう 向きの 家族と 宝箱は、2.5D の 画面でも 2D と おなじ ように うすく 見える（まるごと 消えない）
import test from 'node:test';
import assert from 'node:assert/strict';
import { Field, paleOf } from '../public/js/client/field.js';
import { c9cChestAlpha, c9cOtherAlpha } from '../public/js/client/c9c-view.js';
import { Field3D } from '../public/js/client/render/field3d.js';
import * as THREE from '../public/vendor/three.min.js';

const canvas = { width: 16, height: 24 };
function stage(map = {}) {
  let list = [];
  const r = {
    field: { map, entities3d: () => list }, sprites: new Map(), scene: new THREE.Scene(), tmp: new THREE.Vector3(), camera: new THREE.PerspectiveCamera(),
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
  assert.ok(at('p:1').renderOrder > 0 && !at('p:2').material.transparent, '足もとの 影の 後に かく');
  for (const k of ['p:2', 'me']) assert.deepEqual(look(at(k)), plain, k);
  at = draw(one('p:1', { alpha: 1, ghost: '#ffd66b' }));
  assert.deepEqual(look(at('p:1')), plain, 'つながったら もとどおり');
  assert.equal(at('p:1').renderOrder, at('p:2').renderOrder);
  // しるしの ない うすい 絵（飛び立つ 鳥）は 今までの まま
  at = draw(one('sky:bird', { alpha: 0.6 }));
  assert.equal(at('sky:bird').material.alphaTest, 0.5);
  assert.equal(at('sky:bird').material.depthWrite, true);
});

test('第5部の 地図（一色の 影）でも、切れて いる 家族は うすく のこる', () => {
  const at = stage({ _render: { under: true } })(one('p:1', { ...paleOf(0.45), lift: 0.5, ghost: '#ffd66b' }));
  assert.ok(seen(at('p:1')));
  assert.equal(at('p:1').material.opacity, 0.45);
});

test('さかさのピラミッド: ちがう 向きの 家族と 宝箱も、2D と おなじ こさで のこる', () => {
  const draw = stage();
  for (const flip of [false, true]) {
    const f = { map: { c9cPyr: true }, game: { me: { c9cFlip: flip } } };
    for (const [key, a, same] of [
      ['p:1', c9cOtherAlpha(f, { fp: 1 }), flip], ['p:2', c9cOtherAlpha(f, {}), !flip],
      ['c:ceil', c9cChestAlpha(f, { c9cSide: 'ceil' }), flip], ['c:floor', c9cChestAlpha(f, { c9cSide: 'floor' }), !flip], ['c:x', c9cChestAlpha(f, {}), true],
    ]) {
      const sp = draw(one(key, paleOf(a)))(key), m = sp.material;
      assert.ok(seen(sp), `${key} ${flip}`);
      assert.equal(m.opacity, a);
      assert.equal(a === 1, same);
      assert.deepEqual([m.transparent, m.alphaTest, m.depthWrite], same ? [false, 0.5, true] : [true, a / 2, false], `${key} ${flip}`);
    }
  }
});

test('field.js: うすくする 2つの 所（家族・宝箱）は paleOf を とおる', () => {
  const src = Field.prototype.entities3d.toString();
  assert.match(src, /paleOf\(o\.away \? 0\.45 : c9cOtherAlpha\(this, o\)\)/);
  assert.match(src, /paleOf\(c9cChestAlpha\(this, ch\)\)/);
  assert.ok(!/alpha:/.test(src), 'じかに alpha を 入れない（2.5D で 消える）');
});
