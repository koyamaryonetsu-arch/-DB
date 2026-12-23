// 第139回 D1 4回目: のこりの 魔物の こまかい 絵（render/mon-fine-d1c*.js）・色ちがいの 絵・戦いの とちゅうで かわる 絵
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, MON_FINE, paintMon } from '../public/js/client/render/mon-fine.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { D1C } from '../public/js/client/render/mon-fine-d1c.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { NOTE_COLORS } from '../public/js/shared/battle-c10d.js';
import { monState, monNames, monNext } from '../public/js/client/battle-mon-state.js';

const ids = Object.keys(D1C), base = ids.filter((id) => !id.includes('~'));
test('のこりの 魔物が ぜんぶ とうろくされ、親の 絵を つかう 魔物も こまかく なる', () => {
  assert.equal(base.length, 29);
  for (const id of ids) assert.equal(fineOf(id)?.art, id);
  for (const [sp, art] of Object.entries({ kogane_gitsune: 'dark_wolf', dodeka_killer: 'killer', tm_killer_x: 'killer', tm_lava_genie: 'lamp_genie', ar_genie: 'lamp_genie', ss_shadow_king: 'shadow_king', ss_sky_giant: 'sky_giant', c7_gate_b: 'c7_gate', himawari_cannon: 'rose_queen' })) { const o = fineOf(sp); assert.equal(o?.art, art, sp); assert.ok(o.tint || sp.startsWith('ss_'), sp); }
  // のろいだま … たましいすい（まだ これまでの 絵）と べつの うちの 絵
  assert.equal(fineOf('curse_lump').tint, null);
  for (const sp of ['soul_eater', 'nocto_shadow', 'c8_solitus', 'faceless_shade']) assert.equal(fineOf(sp), null, sp);
});

for (const part of [0, 1, 2]) test(`どの コマも わくの はしで 切れない（倒れた 時も。${part + 1}/3）`, () => {
  for (const id of base.filter((_, i) => i % 3 === part)) for (let f = 0; f < FRAMES; f++) {
    const m = paintMon({ art: id, f }), at = (x, y) => m.rgba[(y * m.w + x) * 4 + 3] >= 250;
    let cut = 0;
    for (let x = 0; x < m.w; x++) cut += at(x, m.h - 1) + at(x, 0);
    for (let y = 0; y < m.h; y++) cut += at(0, y) + at(m.w - 1, y);
    assert.equal(cut, 0, `${id} コマ ${f}`);
  }
});

test('第3部の 色ちがい（親の 絵 ＋ 色がえ）は、親の こまかい 絵を おなじ 色がえ・大きさで つかう', () => {
  let n = 0;
  for (const [id, d] of Object.entries(MONSTER_ART)) {
    if (!d.tint || Object.hasOwn(MON_FINE, id) || !MONSTERS[id] || MONSTERS[id].art) continue;
    const o = fineOf(id);
    if (!o) continue;
    n++;
    assert.equal(MONSTER_ART[o.art].draw, d.draw, id);
    assert.ok(!MONSTER_ART[o.art].tint, id);
    assert.ok(Math.abs(o.k * MONSTER_ART[o.art].size[0] - d.size[0]) < 0.01, id);
    assert.equal(o.tint.hueTo, d.tint.hueTo, id);
  }
  assert.ok(n >= 48, String(n));
  assert.equal(fineOf('c13a_pack').art, 'goblin');
});

test('まくの 色・おこった うつぼ・デカ〜の 子分は その 絵を 先に たのみ、鏡の うつし身（人）は たのまない', () => {
  NOTE_COLORS.forEach((c, i) => { for (const sp of ['c10d_shard', 'c10d_shard_w', 'c10d_shard_m', 'c10d_shard_s']) assert.equal(monState({ species: sp, c10Kind: 'gate', veil10: [i], alive: true })?.sp, `${sp}~${c.id}`); });
  assert.equal(monState({ species: 'c10d_shard', c10Kind: 'gate', veil10: [], alive: true }), null);
  assert.equal(monState({ species: 'c12b_nururi', mad12b: true, alive: true }).sp, 'c12b_nururi_mad');
  assert.equal(monState({ species: 'c12b_nururi', mad12b: true, alive: false }), null);
  assert.equal(monState({ species: 'killer', giga: 1, alive: true }).k, 1.8);
  assert.equal(monState({ species: 'soul_eater', giga: 1, alive: true }), null);
  assert.deepEqual(monNames([{ species: 'utsushimi', mirror: true }, { species: 'gaia_eater', alive: true }, { species: 'pururin', alive: true }]), ['gaia_head', 'pururin']);
  assert.deepEqual(monNext([{ species: 'morgana_true' }, { species: 'c12b_nyururi' }]), ['water_prison', 'c12b_nyururi_mad']);
});
