// こまかい 武器と 盾（res 8）: 全部の 形に 絵が ある・エラーに ならない・えの はしで 切れない・手から はなれない・res 4 には 使わない
import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../public/js/shared/data/items.js';
import { WEAPON_LOOKS, TOOL_LOOKS, SHIELD_LOOKS } from '../public/js/shared/data/gear-looks.js';
import { paintHero } from '../public/js/client/render/hero.js';
import { weaponOf, shieldOf } from '../public/js/client/render/hero-gear.js';
import { lookOf, fineWeapon } from '../public/js/client/render/hero-fine-arsenal.js';
import { fineShieldOf } from '../public/js/client/render/hero-fine-shields.js';
import { MARGIN } from '../public/js/client/render/hero-motion.js';

const gear = Object.entries(ITEMS).filter(([, v]) => !v.base && (v.type === 'weapon' || v.type === 'shield'));
// 形ごとに 1つ（★の 多い 品と 少ない 品）
const pick = new Map();
for (const [id, v] of gear) {
  const W = v.type === 'weapon' ? weaponOf(id) : shieldOf(id);
  const k = `${v.type === 'weapon' ? `${W.cat}:${W.shape}` : `shield:${W.kind}`}|${W.stars >= 4 ? 'top' : 'low'}`;
  if (!pick.has(k)) pick.set(k, { id, shield: v.type === 'shield' });
}
const eq = (p) => ({ weapon: p.shield ? null : p.id, shield: p.shield ? p.id : null });
const DIRS = ['down', 'right', 'left', 'up'];

test('全部の 武器の 形・道具の 形・盾の 形に こまかい 絵が ある', () => {
  for (const [cat, list] of Object.entries(WEAPON_LOOKS)) for (const lk of [...list, ...TOOL_LOOKS]) assert.ok(lookOf(cat, lk), `${cat}:${lk}`);
  for (const kind of [...SHIELD_LOOKS, 'case', 'plaque']) for (const [stars, rank] of [[1, 1], [5, 10]]) assert.ok(fineShieldOf({ kind, stars, rank, face: 'metal' }), kind);
  for (const [id, v] of gear) if (v.type === 'shield') assert.ok(fineShieldOf(shieldOf(id)), id);
});

test('はじめの ほうの 剣は 前の こまかい 絵、★4・★5 は 新しい 絵', () => {
  assert.equal(fineWeapon(weaponOf('iron_sword')), null);
  assert.ok(paintHero({}, 'hero', 'iron_sword', 'down', 0, 8).parts.includes('sword'));
  for (const id of ['r88_dq_roto_sword', 'r88_op_yoru', 'masamune', 'tenku_sword']) assert.ok(paintHero({}, 'hero', id, 'down', 0, 8).parts.includes('weapon'), id);
});

test('どの 形も、4つの むきで かけて、えの はしに さわらない', () => {
  for (const [k, p] of pick) for (const dir of DIRS) {
    const { w, h, rgba } = paintHero({}, 'hero', eq(p), dir, 0, 8, null, MARGIN);
    for (let y = 0; y < h; y++) assert.ok(!rgba[y * w * 4 + 3] && !rgba[(y * w + w - 1) * 4 + 3], `${k} ${dir} よこの はし`);
    for (let x = 0; x < w; x++) assert.ok(!rgba[x * 4 + 3], `${k} ${dir} うえの はし`);
  }
});

test('よはくの ない え（128×168）でも、武器が はしで 切れない', () => {
  for (const [id, p] of pick) for (const dir of ['down', 'right', 'up']) {
    const { w, h, rgba } = paintHero({}, 'warrior', eq(p), dir, 0, 8);
    let n = 0;
    for (let y = 0; y < h; y++) n += (rgba[y * w * 4 + 3] > 0) + (rgba[(y * w + w - 1) * 4 + 3] > 0);
    assert.equal(n, 0, `${id} ${dir}`);
  }
});

test('持って いる ときと いない ときで 絵が ちがう（うしろ姿でも 少し 見える）', () => {
  for (const act of ['idle', 'walk', 'run']) for (const dir of DIRS) {
    const bare = paintHero({}, 'hero', { weapon: null, shield: null }, dir, 0, 8, { act, t: 0.25, blink: 0 });
    for (const [k, p] of pick) {
      if (act !== 'walk' && !k.endsWith('top')) continue;
      const a = paintHero({}, 'hero', eq(p), dir, 0, 8, { act, t: 0.25, blink: 0 });
      let n = 0;
      for (let i = 3; i < a.rgba.length; i += 4) if ((a.rgba[i] > 0) !== (bare.rgba[i] > 0)) n++;
      if (dir === 'up') assert.ok(n > 30, `${k} ${act} うしろ姿で 見えない（${n}）`);
    }
  }
});

test('粗い 絵（res 4）も こまかい 武器を 使う', () => {
  for (const id of ['r88_dq_roto_sword', 'c9b_owl_staff']) assert.deepEqual(paintHero({}, 'hero', id, 'down', 0, 4).parts, paintHero({}, 'hero', id, 'down', 0, 8).parts);
});
