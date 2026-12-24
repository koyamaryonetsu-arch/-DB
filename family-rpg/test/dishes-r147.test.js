// 第147回: わが家の一品の 表
import test from 'node:test';
import assert from 'node:assert/strict';
import { DISH_KINDS, DISH_DECOS, DISH_DECO_MAX, DEFAULT_DISH, PLATTER_STAGES, normDish, dishKey, dishLabel } from '../public/js/shared/data/dishes.js';

test('一品の 表: 種類7・形4〜6・味6くらい・かざり12くらい、id は かさならない', () => {
  assert.equal(DISH_KINDS.length, 7);
  const uniq = (l) => assert.equal(new Set(l.map((x) => x.id)).size, l.length);
  uniq(DISH_KINDS); uniq(DISH_DECOS);
  uniq(DISH_KINDS.flatMap((k) => k.forms)); // 形の id は 種類が ちがっても かさならない
  for (const k of DISH_KINDS) { uniq(k.forms); uniq(k.tastes); assert.ok(k.forms.length >= 4 && k.forms.length <= 6 && k.tastes.length >= 6, k.id); for (const x of [...k.forms, ...k.tastes]) assert.ok(x.id && x.name, k.id); }
  assert.ok(DISH_DECOS.length >= 12);
  assert.equal(PLATTER_STAGES.length, 5);
});

test('normDish: こわれた 値でも 正しい 一品に なる・かざりの じゅんは 関係ない', () => {
  for (const v of [null, 5, 'x', [], {}, { k: '__proto__', f: 1, t: {}, d: 'a' }, { k: 'sweet', f: 'onigiri', t: 'shio', d: [null, 'zzz'] }]) {
    const d = normDish(v), K = DISH_KINDS.find((x) => x.id === d.k);
    assert.ok(K.forms.some((x) => x.id === d.f) && K.tastes.some((x) => x.id === d.t) && Array.isArray(d.d));
    assert.deepEqual(normDish(d), d);
  }
  assert.deepEqual(normDish(DEFAULT_DISH), DEFAULT_DISH);
  const a = { k: 'sweet', f: 'cake', t: 'berry', d: ['star', 'flag', 'star'] };
  assert.equal(dishKey(a), dishKey({ ...a, d: ['flag', 'star'] }));
  assert.equal(normDish({ ...a, d: DISH_DECOS.map((x) => x.id) }).d.length, DISH_DECO_MAX);
  assert.equal(dishLabel({ k: 'rice', f: 'onigiri', t: 'ume' }), '梅味のおにぎり');
});

test('絵: どの 形・味にも 絵の 部品が ある（ない id で こわれない）', async () => {
  const { FORMS } = await import('../public/js/client/render/dish-forms.js');
  const { TASTE } = await import('../public/js/client/render/dish-kit.js');
  for (const K of DISH_KINDS) {
    for (const t of K.tastes) assert.ok(TASTE[t.id]?.length === 3, t.id);
    for (const f of K.forms) for (const t of K.tastes) {
      const F = FORMS[f.id](t.id);
      assert.ok(F.food.length && F.food.every((g) => typeof g === 'function') && typeof F.base === 'function', f.id);
      assert.ok(F.top.length === 4 && F.face.length === 3, f.id);
    }
  }
  assert.deepEqual(Object.keys(FORMS).sort(), DISH_KINDS.flatMap((k) => k.forms.map((f) => f.id)).sort());
});
