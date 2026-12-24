// 第153回 第5部 第1章 第3幕: 船団の 人・チクタク・ボス「ツリバリ船長と 大だる船」の 絵
import test from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, paintMon, FRAMES } from '../public/js/client/render/mon-fine.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { C15C_CREW } from '../public/js/client/render/mon-fine-c15c-crew.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { paintC15cCrew, C15C_CREW_SPECIALS } from '../public/js/client/render/c15c-crew-art.js';
import { CREW_NAME, CREW_LOOK } from '../public/js/client/render/c15c-crew-look.js';

const same = (a, b) => a.rgba.length === b.rgba.length && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));
const PEOPLE = ['c15c_captain', 'c15c_ukio', 'c15c_omori', 'c15c_reel', 'c15c_tick'];

test('船団の 人と チクタク: 4方向 × 2コマが ちがい、わくの はしで 切れない。気もちと 顔も ちがう', () => {
  for (const k of C15C_CREW_SPECIALS) assert.ok(C9A_SPECIALS.includes(k), k);
  for (const id of PEOPLE) {
    assert.ok(CREW_NAME[id] && CREW_LOOK[id], id);
    for (const d of ['down', 'left', 'right', 'up']) {
      const L = [0, 1].map((f) => paintC15cCrew(id, d, f).done); assert.notEqual(L[0].px.join(), L[1].px.join(), `${id} ${d}`);
      for (const p of L) { assert.ok(p.res > 7.9); for (let x = 0; x < p.w; x++) assert.ok(!p.px[x], `${id} ${d} 上`); for (let y = 0; y < p.h; y++) assert.ok(!p.px[y * p.w] && !p.px[(y + 1) * p.w - 1], `${id} ${d} よこ`); }
    }
    const faces = ['', '_odoroku', '_warau', '_sabishii', '_gaman'].map((m) => paintC15cCrew(`${id}_face${m}`, 'down', 0).done.px.join()); assert.equal(new Set(faces).size, 5, id);
  }
  assert.equal(paintC15cCrew('c15c_captain_xx', 'down', 0), null); assert.equal(paintC15cCrew('c15c_cook', 'down', 0), null); assert.ok(paintC15cCrew('c15c_tick_hug', 'left', 1));
  assert.equal(new Set([0, 1, 2, 3, 4, 5, 6, 7].map((i) => paintC15cCrew(`c15c_barrel_${i}`, 'left', 0).done.px.join())).size, 8);
});
test('ボス: 5つの すがたは おなじ わくで、どれも ちがう 絵。うごいて、わくの はしで 切れない', () => {
  const box = MON_FINE.c15c_captain.size, forms = ['', '~barrel', '~tick', '~run', '~tangle'].map((k) => `c15c_captain${k}`), first = forms.map((id) => paintMon({ art: id, f: 0 }));
  forms.forEach((id, i) => { assert.deepEqual(MON_FINE[id].size, box); for (let j = 0; j < i; j++) assert.ok(!same(first[i], first[j]), id); });
  for (const id of Object.keys(C15C_CREW)) {
    assert.ok(MON_FINE[id] && MONSTER_ART[id], id); assert.deepEqual(MONSTER_ART[id].size, MON_FINE[id].size, id); const a = paintMon({ art: id, f: 0 }); assert.ok(!same(a, paintMon({ art: id, f: 2 })), `${id} うごく`);
    for (let f = 0; f < FRAMES; f += id === 'c15c_captain' || id === 'c15c_captain~barrel' ? 1 : 4) { const m = paintMon({ art: id, f }); for (let y = 0; y < m.h; y++) { assert.ok(m.rgba[y * m.w * 4 + 3] < 255, `${id} ${f} 左`); if (id !== 'c15c_tick') assert.ok(m.rgba[((y + 1) * m.w - 1) * 4 + 3] < 255, `${id} ${f} 右`); } for (let x = 0; x < m.w; x++) assert.ok(m.rgba[x * 4 + 3] < 255, `${id} ${f} 上`); }
  }
});
