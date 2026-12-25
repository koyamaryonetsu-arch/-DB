// 家族ダンジョン「みんなで答えよう」: 答えが 本当の データと 合って いるか（まちがいの 札も、本当に まちがい）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_QUIZ, FD_QUIZ_MADE, drawQuiz } from '../public/js/shared/data/fd-quiz.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { POS } from '../public/js/shared/maps/index.js';
import { RACE_NAMES } from '../public/js/shared/data/companions.js';
import { FD_GATE } from '../public/js/shared/maps/family-dungeon.js';
import { makeRng } from '../public/js/shared/rng.js';

const plain = (t) => t.replace('／', '');
const inside = (p, x, y) => x >= p.x && y >= p.y && x < p.x + p.w && y < p.y + p.h;
const gap = (p) => Math.hypot(Math.max(p.x - FD_GATE.x, 0, FD_GATE.x - p.x - p.w), Math.max(p.y - FD_GATE.y, 0, FD_GATE.y - p.y - p.h));
const is = { // 札 o が 正しい 答えか
  name: (o, q) => MONSTERS[o.m].name === q.c[1],
  show: (o, q) => MONSTERS[q.show].name === plain(o.t),
  race: (o, q) => MONSTERS[o.m].race === q.c[1],
  not: (o, q) => MONSTERS[o.m].race !== q.c[1],
  lv: (o, q) => q.o.every((p) => p === o || MONSTERS[p.m].lv < MONSTERS[o.m].lv),
  cure: (o, q) => ITEMS[o.i].effect?.type === 'cure' && ITEMS[o.i].effect.statuses.includes(q.c[1]),
  effect: (o, q) => ITEMS[o.i].effect?.type === q.c[1],
  price: (o, q) => q.o.every((p) => p === o || ITEMS[p.i].price < ITEMS[o.i].price),
  spell: (o, q) => ABILITIES[o.s].effect.type === q.c[1],
  element: (o, q) => ABILITIES[o.s].effect.element === q.c[1],
  status: (o, q) => ABILITIES[o.s].effect.status === q.c[1],
  weapon: (o, q) => JOBS[o.j].weapons.includes(q.c[1]),
  start: (o, q, w) => inside(PLACES[o.p], w.x, w.y),
  gate: (o, q) => q.o.every((p) => p === o || gap(PLACES[p.p]) > gap(PLACES[o.p]) + 20), // 門から いちばん 近い
};
test('決まった 問題: 正しい 答えは はじめの 1つだけ。名前も データと 同じ', () => {
  const start = { x: POS.heroHome[0], y: POS.heroHome[1] }; // world.js の START_POS
  assert.ok(FD_QUIZ.length + Object.keys(FD_QUIZ_MADE).length >= 40);
  assert.equal(new Set(FD_QUIZ.map((q) => q.id)).size, FD_QUIZ.length);
  for (const q of FD_QUIZ) {
    assert.equal(q.o.length, 3);
    assert.deepEqual(q.o.map((o) => !!is[q.c[0]](o, q, start)), [true, false, false], `${q.id} ${q.q}`);
    if (q.c[0] === 'race' || q.c[0] === 'not') assert.ok(q.q.includes(RACE_NAMES[q.c[1]]), q.q);
    for (const o of q.o) {
      if (o.i) assert.equal(ITEMS[o.i].name, plain(o.t));
      if (o.s) assert.equal(ABILITIES[o.s].name, plain(o.t));
      if (o.j) assert.equal(JOBS[o.j].name, plain(o.t));
      if (o.p) assert.equal(PLACES[o.p].name, plain(o.t));
      if (o.t) assert.ok(o.t.split('／').every((l) => l.length <= 7), o.t);
    }
  }
});
test('その 場で 作る 問題: 1〜5人で、札は ぜんぶ ちがい、答えは 1つ', () => {
  const rng = makeRng(5), rnd = (n) => Math.floor(rng.next() * n);
  for (let n = 1; n <= 5; n++) for (let i = 0; i < 60; i++) {
    const names = ['ソラ', 'ママ', 'パパ', 'ハナ', 'リク'].slice(0, n), w = { n, names, jobs: names.map((x) => [x, '戦士']), rnd };
    for (const [id, f] of Object.entries(FD_QUIZ_MADE)) {
      const q = f(w); if (!q) { assert.ok(n < 2 && id === 'stranger'); continue; }
      assert.equal(new Set(q.o.map((o) => JSON.stringify(o))).size, 3, id);
      if (id === 'people') assert.equal(q.o[0].n, n);
      if (id === 'plus') assert.equal(q.o[0].t, `${n + 1}人`);
      if (id === 'eyes') assert.equal(q.o[0].t, `${n * 2}こ`);
      if (id === 'many') assert.ok(q.o[0].n > q.o[1].n && q.o[0].n > q.o[2].n && q.o[0].n <= 7);
      if (id === 'few') assert.ok(q.o[0].n < q.o[1].n && q.o[0].n < q.o[2].n);
      if (id === 'count') assert.equal(`${q.crowd.filter((m) => `「${MONSTERS[m].name}」` === q.q.slice(0, q.q.indexOf('」') + 1)).length}ひき`, q.o[0].t);
      if (id === 'stranger') assert.ok(!names.includes(q.o[0].t) && names.includes(q.o[1].t));
      if (id === 'job') assert.equal(q.o[0].t, '戦士');
    }
    const seen = [], l = drawQuiz(w, 1 + (i % 3), seen);
    assert.equal(l.length, 3); assert.equal(new Set(l.map((q) => q.id)).size, 3);
    for (const q of l) assert.equal(q.o.filter((o) => o.ok).length, 1);
  }
});
