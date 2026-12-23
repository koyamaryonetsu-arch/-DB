// 第138回 W: 着がえ・転職・見た目装備の すぐ あとや、はじめて 向く 方向・乗り物に 乗った すぐ あとに、これまでの 粗い 絵が ちらっと 出ない
//   （render/hero-cache.js の keepLook・client/field.js の holdRide）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { MountCache } from '../public/js/client/render/vehicle-fine-cache.js';
import { equipKey } from '../public/js/client/render/chars.js';

const LOOK = { body: 0, style: 'short', hcol: 'brown', tone: 'light', face: 'std', color: 1 };
const E = (n) => ({ armor: n });
// うら（Worker）の ふり。work(n) … n まい とどく
const make = (over = {}) => {
  const q = [];
  const w = { postMessage: (m) => q.push(m), terminate() {} };
  const c = new HeroCache({ makeWorker: () => w, ...over });
  let time = 0;
  const show = (eq, dir = 'down', moving = false, o = {}) => { time += 16; const f = c.sprite(o.key || 'me', o.look || LOOK, o.job || 'warrior', dir, moving, eq, time); c.tick(); return f; };
  const work = (n = 1) => { for (let i = 0; i < n && q.length; i++) { const m = q.shift(); w.onmessage({ data: { id: m.id, f: { w: 4, h: 4, res: m.res || 4, ax: 1, ay: 1, rgba: Object.assign(new Uint8ClampedArray(64), { ek: m.ek, dir: m.dir, act: m.act }) } } }); } };
  show(E('a'));
  w.onmessage({ data: { ready: true } });
  return { c, q, show, work };
};
const ek = (n, job = 'warrior') => equipKey(E(n), job);
const isOf = (f, n, dir) => f && f.rgba.ek === ek(n) && (!dir || f.rgba.dir === dir);

test('はじめて 出る 人だけ、これまでの 絵（null）。1まい できたら すぐ 出る', () => {
  const { show, work } = make();
  assert.equal(show(E('a')), null);
  work(1);
  assert.ok(isOf(show(E('a')), 'a', 'down'));
});

test('着がえ: 新しい 絵が できるまで 着がえる 前の すがた（同じ 向き・うごき）。いまの 向きの 1まいを まっさきに かいて きりかえる', () => {
  const { c, q, show, work } = make();
  for (let i = 0; i < 300; i++) { show(E('a')); work(1); }
  for (const [dir, moving] of [['down', false], ['left', true], ['up', 'run']]) assert.ok(isOf(show(E('a'), dir, moving), 'a', dir));
  const f = show(E('b'), 'left', true);
  assert.ok(isOf(f, 'a', 'left'), '前の すがた');
  assert.equal(f.rgba.act, 'walk');
  assert.deepEqual([q[0].ek, q[0].dir, q[0].act], [ek('b'), 'left', 'walk'], 'まっさきに いまの 向き');
  assert.ok(isOf(show(E('b'), 'up', true), 'a', 'up'), '向きを かえても 前の すがた');
  // つぎは ほかの 向きの 1まいずつ（4まいで 4つの 向きが そろう）
  const dirs = new Set([q[0].dir]);
  for (let i = 0; i < 6 && dirs.size < 4; i++) { show(E('b'), 'left', true); work(1); for (const m of q) if (m.ek === ek('b')) dirs.add(m.dir); }
  work(3);
  assert.equal(dirs.size, 4);
  for (const d of ['left', 'up', 'right', 'down']) { const g = show(E('b'), d, false); assert.ok(isOf(g, 'b', d), `立つ ${d}`); }
  // 前の すがたは もう かき足さない
  for (let i = 0; i < 20; i++) { show(E('b')); assert.ok(q.every((m) => m.ek === ek('b'))); work(1); }
  assert.ok(c.bytes > 0);
});

test('着がえの とちゅうで また 着がえ・転職: さいごに 出た すがたの まま。1度も 粗い 絵に ならない', () => {
  const { show, work } = make();
  for (let i = 0; i < 200; i++) { show(E('a')); work(1); }
  assert.ok(isOf(show(E('b')), 'a'));
  assert.ok(isOf(show(E('c')), 'a'));
  assert.ok(show(E('c'), 'down', false, { job: 'mage' })?.rgba.ek === ek('a'));
  let ok = false;
  for (let i = 0; i < 12 && !ok; i++) { const f = show(E('c'), 'down', false, { job: 'mage' }); assert.ok(f); ok = f.rgba.ek === ek('c', 'mage'); work(1); }
  assert.ok(ok, 'すぐ きりかわる');
});

test('はじめて 向く 方向: いま 出て いる コマの まま 少し 待つ（待ちすぎたら これまでの 絵）', () => {
  const real = performance.now.bind(performance);
  let shift = 0;
  performance.now = () => real() + shift;
  try {
    const { show, work } = make();
    work(1);
    const f = show(E('a'));
    assert.ok(f);
    assert.equal(show(E('a'), 'left'), f);
    shift += 1500;
    assert.equal(show(E('a'), 'left'), null);
  } finally { performance.now = real; }
});

test('仲間の ならびが かわった（ちがう 人）時は、前の 人の すがたを 出さない。家族（p:）は 同じ 人', () => {
  const { show, work } = make();
  const other = { ...LOOK, hcol: 'red', style: 'long' };
  for (const key of ['mf:0', 'p:x']) for (let i = 0; i < 60; i++) { show(E('a'), 'down', false, { key }); work(1); }
  assert.equal(show(E('b'), 'down', false, { key: 'mf:0', look: other }), null);
  assert.ok(isOf(show(E('b'), 'down', false, { key: 'mf:0' }), 'a'));
  assert.ok(isOf(show(E('b'), 'down', false, { key: 'p:x', look: other }), 'a'));
});

test('メモリの 上限: 出して いる 前の すがたは すてない。使わなく なったら すてる（漏れない）', () => {
  const real = performance.now.bind(performance);
  let shift = 0;
  performance.now = () => real() + shift;
  try {
    const { c, show, work } = make({ cap: 64 * 110 });
    for (let i = 0; i < 80; i++) { show(E('a')); work(1); shift += 16; }
    for (let i = 0; i < 100; i++) { shift += 40; assert.ok(isOf(show(E('b')), 'a'), 'まだ とどかない'); }
    c.evict();
    assert.ok(isOf(show(E('b')), 'a'), '上限を こえても 出して いる 物は のこる');
    for (let i = 0; i < 400; i++) { shift += 16; assert.ok(show(E(i > 200 ? 'c' : 'b'), ['down', 'left', 'up', 'right'][(i >> 4) % 4], true)); work(1); assert.ok(c.bytes <= c.cap); }
    assert.ok(![...c.people.keys()].some((k) => k.endsWith(ek('a'))) || c.bytes <= c.cap);
    const sum = [...c.strips.values()].reduce((a, s) => a + s.frames.filter(Boolean).length * 64, 0);
    assert.equal(sum, c.bytes);
    c.clear();
    assert.equal(c.last.size, 0);
  } finally { performance.now = real; }
});

test('乗り物: 乗って いるのに 絵が 1まいも ない 時は、いる コマを まっさきに たのむ', () => {
  const c = new HeroCache({ makeWorker: () => null, paint: () => ({ lo: null, hi: null, bufs: [] }) });
  const m = new MountCache(c);
  m.want('horse');
  assert.equal(m.ride('horse', 'k', () => null, 'left', 200), null);
  const j = c.next();
  assert.equal(j.mount.view, 'side');
  assert.equal(j.now, true);
  assert.equal(c.extra.length + c.later.length, 21, '同じ コマを 2回 たのまない');
});

test('乗り物: 乗った すぐ あとは 走る すがた、こまかい 絵が できたら それ、また まだに なったら いま 出て いる 絵（粗い 絵は 1.2びょう 待った 後だけ）', async () => {
  const { Field } = await import('../public/js/client/field.js');
  const real = performance.now.bind(performance);
  let shift = 0;
  performance.now = () => real() + shift;
  try {
    const f = Object.create(Field.prototype);
    f.heroes = { res: 8 };
    const foot = {}, a = {};
    assert.equal(f.holdRide('me', 'horse', () => null, () => foot), foot);
    assert.equal(f.holdRide('me', 'horse', () => a, () => foot), a);
    assert.equal(f.holdRide('me', 'horse', () => null, () => foot), a);
    assert.equal(f.holdRide('me', 'pegasus', () => null, () => foot), foot, 'ちがう 乗り物の 絵は 使わない');
    for (let i = 0; i < 5; i++) { shift += 300; f.holdRide('me', 'pegasus', () => null, () => foot); }
    assert.equal(f.holdRide('me', 'pegasus', () => null, () => foot), null);
    f.heroes.res = 4;
    assert.equal(f.holdRide('me', 'horse', () => null, () => foot), null);
  } finally { performance.now = real; }
});
