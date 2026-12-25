// 第157回 第5部 第2章 第2幕「火の山」・第3幕「氷の山」の 絵: 魔物 8・ドロドン（姿ちがい 3つ）・モフ大王（姿ちがい 2つ）・住む 者
import test from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, paintMon, FRAMES } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { C16B } from '../public/js/client/render/mon-fine-c16b.js';
import { C16B_BOSS } from '../public/js/client/render/mon-fine-c16b-boss.js';
import { C16C } from '../public/js/client/render/mon-fine-c16c.js';
import { C16C_BOSS } from '../public/js/client/render/mon-fine-c16c-boss.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { paintC16bcSpecial, C16BC_SPECIALS } from '../public/js/client/render/c16bc-npc-art.js';

const same = (a, b) => a.rgba.length === b.rgba.length && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));

test('名前が そろって いる', () => {
  assert.deepEqual(Object.keys(C16B).sort(), ['c16b_coal', 'c16b_crystal', 'c16b_moth', 'c16b_popper']); assert.deepEqual(Object.keys(C16B_BOSS), ['c16b_dorodon', 'c16b_dorodon~crack1', 'c16b_dorodon~crack2', 'c16b_dorodon~calm']);
  assert.deepEqual(Object.keys(C16C).sort(), ['c16c_lantern', 'c16c_owl', 'c16c_seal', 'c16c_yeti']); assert.deepEqual(Object.keys(C16C_BOSS), ['c16c_mofu', 'c16c_mofu~quake', 'c16c_mofu~calm']);
});
test('動く・姿ちがいは わくが おなじで 絵が ちがう・わくの はしで 切れない・古い 絵の 代わり', () => {
  for (const id of [C16B, C16B_BOSS, C16C, C16C_BOSS].flatMap((o) => Object.keys(o))) {
    assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id); const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), id);
    if (id.includes('~')) { const b = id.split('~')[0]; assert.deepEqual(MON_FINE[id].size, MON_FINE[b].size); assert.ok(!same(a, paintMon({ art: b, f: 0 })), id); }
    for (let f = 0; f < FRAMES; f++) { const m = paintMon({ art: id, f }); for (let y = 0; y < m.h; y++) assert.ok(m.rgba[y * m.w * 4 + 3] < 255 && m.rgba[((y + 1) * m.w - 1) * 4 + 3] < 255, `${id} ${f} よこ`); for (let x = 0; x < m.w; x++) assert.ok(m.rgba[x * 4 + 3] < 255, `${id} ${f} 上`); }
  }
});
test('住む 者: 名前が とうろくされて いて 2コマで 動く', () => {
  assert.deepEqual(C16BC_SPECIALS, ['c16b_lamper', 'c16b_lamper_kid', 'c16b_lamper_bath', 'c16b_lamper_warm', 'c16b_lamper_kid_warm', 'c16b_turtle', 'c16c_wool', 'c16c_wool_kid']);
  for (const k of C16BC_SPECIALS) { assert.ok(C9A_SPECIALS.includes(k), k); const a = paintC16bcSpecial(k, 'down', 0).done.px, b = paintC16bcSpecial(k, 'down', 1).done.px; assert.ok(a.some(Boolean)); assert.notEqual(a.join(), b.join(), k); }
  assert.equal(paintC16bcSpecial('c16b_none', 'down', 0), null);
});
