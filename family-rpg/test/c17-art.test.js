// 第159回: 第5部 第3章の ふつうの 魔物 9ひきの 絵。動く・はしで 切れない・足もとが 下に ある・古い 絵の 代わりも ある・戦いの 表に いる 魔物に ぜんぶ 絵が ある
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, FRAMES, paintMon } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { C17A_MINIONS } from '../public/js/shared/data/monsters-c17a.js';
import { C17B_MINIONS } from '../public/js/shared/data/monsters-c17b.js';
import { C17C_MINIONS } from '../public/js/shared/data/monsters-c17c.js';
import { C17D_MINIONS } from '../public/js/shared/data/monsters-c17d.js';

const ALL = [...C17A_MINIONS, ...C17B_MINIONS, ...C17C_MINIONS, ...C17D_MINIONS];
test('9ひき ぜんぶ 絵が ある（こまかい 絵・古い 絵の 代わり）', () => { assert.equal(ALL.length, 9); for (const id of ALL) { assert.ok(MONSTERS[id] && MON_FINE[id], id); assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id); assert.equal(fineOf(id)?.art, id); } });
for (const id of ALL) test(`${id}: 立つ 絵が 動く・攻撃と 当てられた 絵が ちがう・はしで 切れない`, () => {
  const seen = new Set(); let idle = 0;
  for (let f = 0; f < FRAMES; f++) {
    const m = paintMon({ art: id, f }), px = new Uint32Array(m.rgba.buffer), on = (i) => px[i] >>> 24 > 200; let h = 0, cut = 0, low = 0;
    for (let i = 0; i < px.length; i += 7) h = (h * 31 + px[i]) >>> 0; for (let y = 0; y < m.h; y++) { if (on(y * m.w)) cut++; if (on((y + 1) * m.w - 1)) cut++; } for (let x = 0; x < m.w; x++) if (on(x)) cut++; for (let y = Math.floor(m.h * 0.8); y < m.h; y++) for (let x = 0; x < m.w; x++) if (on(y * m.w + x)) low++;
    assert.equal(cut, 0, `${id} ${f} はしで 切れる`); assert.ok(low > 200, `${id} ${f} 足もと`); seen.add(h); if (f === 5) idle = seen.size;
  }
  assert.ok(idle >= 4, `${idle}`); assert.ok(seen.size >= 10, `${seen.size}`);
});
