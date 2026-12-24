// 第156回 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」の 絵: 魔物 6・ノボセ（姿ちがい 3つ）・谷の 生き物
import test from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, paintMon, FRAMES } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { C16A } from '../public/js/client/render/mon-fine-c16a.js';
import { C16A_BOSS } from '../public/js/client/render/mon-fine-c16a-boss.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { paintC16aSpecial, C16A_SPECIALS } from '../public/js/client/render/c16a-npc-art.js';

const same = (a, b) => a.rgba.length === b.rgba.length && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));

test('魔物 6・ノボセ: 動く・姿ちがいは わくが おなじで 絵が ちがう・わくの はしで 切れない・古い 絵の 代わり', () => {
  assert.deepEqual(Object.keys(C16A).sort(), ['c16a_bird', 'c16a_half', 'c16a_icicle', 'c16a_pebble', 'c16a_steam', 'c16a_toad']); assert.deepEqual(Object.keys(C16A_BOSS), ['c16a_nobose', 'c16a_nobose~hot', 'c16a_nobose~cold', 'c16a_nobose~calm']);
  for (const id of [...Object.keys(C16A), ...Object.keys(C16A_BOSS)]) {
    assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id); const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), id);
    if (id.includes('~')) { const b = id.split('~')[0]; assert.deepEqual(MON_FINE[id].size, MON_FINE[b].size); assert.ok(!same(a, paintMon({ art: b, f: 0 })), id); }
    for (let f = 0; f < FRAMES; f++) { const m = paintMon({ art: id, f }); for (let y = 0; y < m.h; y++) assert.ok(m.rgba[y * m.w * 4 + 3] < 255 && m.rgba[((y + 1) * m.w - 1) * 4 + 3] < 255, `${id} ${f} よこ`); for (let x = 0; x < m.w; x++) assert.ok(m.rgba[x * 4 + 3] < 255, `${id} ${f} 上`); }
  }
});
// 熱い／冷たいは 色だけで なく 形でも わかる（白黒に しても りんかくが ちがう）
test('ノボセの ~hot と ~cold は 形も ちがう', () => {
  const sil = (id) => { const m = paintMon({ art: id, f: 0 }), o = []; for (let i = 3; i < m.rgba.length; i += 4) o.push(m.rgba[i] > 200 ? 1 : 0); return o; }, h = sil('c16a_nobose~hot'), c = sil('c16a_nobose~cold'); let n = 0; h.forEach((v, i) => { if (v !== c[i]) n++; }); assert.ok(n > 6000, `ちがう 点 ${n}`);
});
test('谷の 生き物: 名前が とうろくされて いて 2コマで 動く', () => {
  assert.deepEqual(C16A_SPECIALS, ['c16a_bather', 'c16a_bather_kid', 'c16a_napper']);
  for (const k of C16A_SPECIALS) { assert.ok(C9A_SPECIALS.includes(k), k); const a = paintC16aSpecial(k, 'down', 0).done.px, b = paintC16aSpecial(k, 'down', 1).done.px; assert.ok(a.some(Boolean)); assert.notEqual(a.join(), b.join(), k); }
  assert.equal(paintC16aSpecial('c16a_none', 'down', 0), null);
});
