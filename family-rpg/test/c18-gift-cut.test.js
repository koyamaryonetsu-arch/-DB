// 第6部: 人が 手渡す 見た目の 品は、渡す とちゅうで 切れても 2つに ならない・もらい損ねない（data/gift18.js の hand18。前の 形 gift16 は、品の 後で しるしが つくので 2つに なる）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { SCRIPTS } from '../public/js/shared/data/story.js';
const N = (t) => [['say', null, t]];
import { hand18 } from '../public/js/shared/data/gift18.js';
import { C18A_GIFT } from '../public/js/shared/maps/c18a-names.js';
import { C18B_GIFT, C18B_ITEM } from '../public/js/shared/maps/c18b-names.js';
import { C18C_GIFT, C18C_ITEM } from '../public/js/shared/maps/c18c-names.js';
import { person } from './c18a-play.mjs';
import { fixedWorld } from './c9a-play.js';
import { step, quiet } from './qb-helpers.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { cut, back } from './c18d-story.mjs';

const LIST = [['c18af_hane', C18A_GIFT.hane, 'c18a'], ['c18af_mimi', C18A_GIFT.mimi, 'c18a'], ['c18af_glove', C18A_GIFT.glove, 'c18a'], [C18B_ITEM.megane, C18B_GIFT.megane, 'c18b'], [C18B_ITEM.maekake, C18B_GIFT.maekake, 'c18b'], [C18C_ITEM.eri, C18C_GIFT.eri, 'c18c']];
const have = (c, id) => c.items.find((q) => q.id === id)?.n || 0;
const give = process.env.OLD16 ? (await import('../public/js/shared/data/story-c16b.js')).gift16 : (f, i, t) => hand18(f, i, N(t));
test('どの 所で 切れても、もどって 話すと ちょうど 1つ。前から 2つ 持って いる 人の 品は へらない', async () => {
  const bad = []; for (const [item, flag] of LIST) for (const offline of [true, false]) for (let k = 0; k <= 8; k++) {
    const w = fixedWorld(18795, ...(offline ? [] : [{ offline }])), a = await person(w, 'ソラ'); SCRIPTS.zz_gift = () => [give(flag, item, '品を、くれた。')];
    runScript(w, a.s, 'zz_gift'); for (let i = 0; i < k; i++) await step(w, [a]); cut(a); for (let i = 0; i < 20; i++) await step(w, []); const b = await back(a); await quiet(w, [b]); for (let i = 0; i < 3; i++) { runScript(w, b.s, 'zz_gift'); assert.ok(await quiet(w, [b])); }
    const n = have(b.s.char, item); if (n !== 1) bad.push(`${item} ${offline} ${k}: ${n}`); assert.ok(b.s.char.flags[flag]); b.s.char.items.find((q) => q.id === item).n = 2; runScript(w, b.s, 'zz_gift'); await quiet(w, [b]); assert.equal(have(b.s.char, item), 2);
  }
  delete SCRIPTS.zz_gift; assert.deepEqual(bad, []);
});
test('第1幕〜第4幕の 台本に、前の 渡し方（gift16）は のこって いない', () => {
  const d = new URL('../public/js/shared/data/', import.meta.url); for (const f of readdirSync(d)) if (/^story-c18/.test(f)) assert.ok(!/\bgift16\(/.test(readFileSync(new URL(f, d), 'utf8')), f);
});
