// 第6部 第1章 第2幕の 見た目の品: 体に 見える アクセサリー（帯・めがね・かんざし）と、札だらけの前かけ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shownEquipKey, SHOWN_ACC } from '../public/js/shared/look-equip.js';
import { equipKey } from '../public/js/client/render/chars.js';
import { paintHero } from '../public/js/client/render/hero.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { ITEMS } from '../public/js/shared/data/items.js';

const DIRS = ['down', 'left', 'right', 'up'], ACC = [...SHOWN_ACC].filter((id) => ITEMS[id] || id !== 'c19bf_mimi'); // 第2章 第2幕: 絵が 先に 入る
const diff = (a, b) => { let n = 0; assert.equal(a.rgba.length, b.rgba.length); for (let i = 0; i < a.rgba.length; i += 4) if (a.rgba[i] !== b.rgba[i] || a.rgba[i + 1] !== b.rgba[i + 1] || a.rgba[i + 2] !== b.rgba[i + 2] || a.rgba[i + 3] !== b.rgba[i + 3]) n++; return n; };

test('装備の もじれつ: 体に 見える アクセサリーだけ 5つめに 入る', () => {
  const e = { weapon: null, armor: 'c18bf_maekake', shield: null, head: null };
  for (const acc of ACC) {
    assert.equal(ITEMS[acc].type, 'acc');
    const k = shownEquipKey({ equip: { ...e, acc } });
    assert.equal(k, `,c18bf_maekake,,,${acc}`);
    assert.equal(equipKey(k, 'mage'), k);
    assert.equal(equipKey({ ...e, acc }, 'mage'), k);
  }
  const other = Object.keys(ITEMS).find((id) => ITEMS[id].type === 'acc' && !SHOWN_ACC.has(id));
  assert.equal(shownEquipKey({ equip: { ...e, acc: other } }), ',c18bf_maekake,,');
  assert.equal(equipKey({ ...e, acc: other }, 'mage'), ',c18bf_maekake,,');
});
test('説明: アクセには 見た目の わくが ない → 着けると 今の アクセが 外れる 事を 書く', () => {
  for (const [id, it] of Object.entries(ITEMS)) if (it.type === 'acc') assert.ok(!/強さは変わらない/.test(it.desc || ''), id);
  for (const id of ACC) assert.match(ITEMS[id].desc, /今のアクセは袋にもどる/, id);
});
test('4方向・男女で 絵が かわる。後ろむきの めがねは 見えない', () => {
  for (const body of [0, 1]) for (const d of DIRS) for (const acc of ACC) {
    const look = { body, style: 'short' }, n = diff(paintHero(look, 'warrior', ',,,', d, 0, 8), paintHero(look, 'warrior', `,,,,${acc}`, d, 0, 8));
    if (['c18bf_megane', 'c18cf_eri'].includes(acc) && d === 'up') assert.equal(n, 0); else assert.ok(n > 40, `${acc} ${d} ${n}`);
  }
});
test('第3幕の 丸窓の耳飾り: 後ろむきの 長い 毛では かくれる', () => { const L = { body: 1, style: 'long' }; assert.equal(diff(paintHero(L, 'mage', ',,,', 'up', 0, 8), paintHero(L, 'mage', ',,,,c18cf_mado', 'up', 0, 8)), 0); assert.ok(SHOWN_ACC.has('c18cf_akari')); });
test('頭を ぜんぶ かくす 物・自分の めがねが ある 職業では、ぶつからない', () => {
  const same = (job, acc) => diff(paintHero({}, job, ',,,', 'down', 0, 8), paintHero({}, job, `,,,,${acc}`, 'down', 0, 8));
  assert.equal(same('neko_robot', 'c18bf_kanzashi'), 0);
  assert.equal(same('rakuten_cardman', 'c18bf_megane'), 0);
  assert.equal(same('kaito', 'c18bf_megane'), 0);
});
test('札の 絵が ある', () => { for (const id of [...ACC, 'c18bf_maekake']) assert.ok(paintGear(id)?.rgba.some((v) => v), id); });
