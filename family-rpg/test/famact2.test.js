// 横から見る 冒険の つづき: 新しい 敵と しかけ・1人〜5人と ★1〜3の 通し・本当に 回線が 切れる・サーバーの 再起動・前の セーブ
import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOf, BOMB, CRUM, FOES, heartsOf, SIDE_MAPS } from '../public/js/shared/data/famact.js';
import { newBody, stepBody, blocked, bombsOf, crumAt, moverAt, rockAt, foePos } from '../public/js/shared/famact-phys.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { FD_IN, FD_OUT } from '../public/js/shared/maps/family-dungeon.js';
import { FAMILY_DUNGEON_OPEN } from '../public/js/shared/data/family-dungeon.js';
import { crew, tick } from './famdun-play.js';
import { playSide, cutLine, comeBack } from './famact-play.js';

const bag = (c) => JSON.stringify([c.items, c.gold, c.exp, c.level, c.equip, c.story, c.partyKeys, c.party]);

test('たて: 前からは はじく・後ろからは 当たる・目を 回して いる 間は どこからでも', () => {
  const k = 'penguin', p = foePos(k, { t: 0, x: 10, y: 11, d: 1, a: 8, b: 14, k: 0, q: 1 }, 10);
  assert.equal(blocked(k, p, FOES[k].guard, -p.d), true); assert.equal(blocked(k, p, FOES[k].guard, p.d), false); assert.equal(blocked(k, p, 0, -p.d), false);
});
test('ばくだん: 落ちる 所の しるしは、はじける 1秒より 前から 出る', () => {
  const L = levelOf(1), f = L.foes.find((q) => FOES[q.kind].move === 'stand'), s = { t: 0, x: f.x, y: f.y, d: -1, a: f.x, b: f.x, k: 0, q: 1, p: [f.x - 4] };
  let mark = null, burst = null;
  for (let t = 0; t < BOMB.every; t += 10) for (const o of bombsOf(L, s, t)) { mark ??= t; if (o.st === 'burst' && burst === null) burst = t; }
  assert.ok(mark !== null && burst !== null && burst - mark >= 1000, `${mark} ${burst}`);
});
test('くずれる 板は もどる・動く 床は 乗れる 所を 行き来する・岩は 1人でも 動かせる', () => {
  assert.ok(crumAt(9, 9 + CRUM.shake - 50).st < 2); assert.ok(crumAt(9, 9 + CRUM.shake + 200).st >= 2); assert.ok(crumAt(9, 9 + CRUM.gone + 50).st < 2); assert.ok(crumAt(0, 9).st < 2);
  for (const star of [1, 2, 3]) {
    const L = levelOf(star); assert.ok(L.rocks.length && L.moves.length && L.crums.length && L.springs.length && L.fires.length, `★${star}`);
    for (const m of L.moves) for (let t = 0; t < 20000; t += 100) { const q = moverAt(m, t); assert.ok(q.x >= Math.min(m.x0, m.x1) - 0.01 && q.x <= Math.max(m.x0, m.x1) + 0.01); }
    for (const r of L.rocks) assert.ok(rockAt(r, { t: 0, x: r.x, v: 0.5 }, 60000).in >= 1, '1人でも 60秒より 早く 入る');
  }
  const L = levelOf(1), r = L.rocks[0], b = newBody(r.x - 2, r.y);
  for (let i = 0; i < 90; i++) stepBody(b, { dx: 1 }, 1 / 60, L, [], [{ id: r.id, x0: r.x, x1: r.x + 3, y0: r.y - 2.95, y1: r.y }]);
  assert.ok(Math.abs(b.x + 0.32 - r.x) < 0.02, '岩の 面に ぴったり つく');
});
test('1人でも・5人でも 通せる。★2・★3も（5人は 往復 0.3秒）', { timeout: 600000 }, async () => {
  for (const o of [{ n: 1, star: 1 }, { n: 3, star: 2 }, { n: 5, star: 3, up: 150, down: 150, jit: 60 }]) {
    const c0 = [], r = await playSide({ seed: 3, ...o, on: (k, p) => { if (!k) c0.push(...p.bots.map((b) => bag(b.s.char))); } });
    assert.ok(r.ok, JSON.stringify([o, r.marks]));
    assert.deepEqual(r.bots.map((b) => bag(b.s.char)), c0, '持ち物・仲間・物語は そのまま');
    for (const p of r.ps) assert.ok(p.sent / r.sec <= 15);
    assert.ok(r.bots.every((b) => b.s.map.startsWith('famdun_hall')), '全員 終わりの 部屋へ');
  }
});
test('ゲームオーバーに なっても、「もう一度」で 始めから 何度でも（敵も 旗も 元どおり・くり返すと 最後まで）', { timeout: 600000 }, async () => {
  let tries = 1, r = null, over = 0;
  for (const seed of [5, 9, 13]) {
    r = await playSide({ n: 2, up: 150, down: 150, jit: 100, maxMin: 25, star: 1, seed, skill: 0, on: (k, p) => { const st = p.run.st; if (!st) return; if (st.over) over++; if (st.tries > tries) { tries = st.tries; if (tries > 2) for (const q of p.ps) q.skill = 0.7; /* 2回 やられたら、なれて 来る */ assert.equal(st.flag, -1); assert.ok([...st.foes.values()].every((f) => f.hp > 0)); } } });
    assert.ok(r.ok, JSON.stringify([seed, r.marks])); tries = 1;
  }
  assert.ok(over, 'ゲームオーバーが 1回は 起きる');
});
test('リーダーの 回線が 切れても 続き、つなぎ直すと 先頭の 近くから。ボスの 間に 切れても 同じ', { timeout: 600000 }, async () => {
  let cut = 0, back = 0, gap = null, cutB = 0, backB = 0, hp = 0;
  const r = await playSide({ n: 3, seed: 7, skill: 0.9, up: 60, down: 60, on: async (k, p) => {
    if (k === 900) { cutLine(p, 0); cut = k; }
    if (cut && k === cut + 1200) { const b = await comeBack(p, 0, { up: 60, down: 60, skill: 0.9 }); assert.ok(SIDE_MAPS.includes(b.s.map), b.s.map); back = k; }
    if (back && k === back + 90) { const x = Math.max(...[1, 2].map((i) => p.ps[i].g.st.b.x)); gap = Math.abs(x - p.ps[0].g.st.b.x); hp = p.ps[0].g.st.hp; }
    if (!cutB && p.run.st?.ph === 'boss' && p.run.st.boss?.hp < p.run.st.boss?.max * 0.8) { cutLine(p, 1); cutB = k; }
    if (cutB && !backB && k === cutB + 300) { await comeBack(p, 1, { up: 60, down: 60, skill: 0.9 }); backB = k; }
  } });
  assert.ok(r.ok, JSON.stringify(r.marks)); assert.ok(back && gap !== null && gap < 12, `はなれ ${gap}`); assert.ok(hp > 0 && hp <= heartsOf(1));
  assert.ok(cutB && backB, 'ボスの 間にも 切った');
});
test('全員 切れて、サーバーも 新しく なった 後は、門の 広間（旗が 閉じて いる 間は 町の 入口）から（セーブは そのまま）', async () => {
  const { world, bots } = await crew(9, 2), before = bots.map((b) => bag(b.s.char));
  startFdRun(world, bots.map((b) => b.s), 'side', 1); await tick(world, bots, 20);
  assert.ok(bots.every((b) => SIDE_MAPS.includes(b.s.map)));
  const c = bots[0].s.char; world.disconnect(bots[0].s, bots[0].s.conn);
  const saved = JSON.parse(JSON.stringify(c)); assert.equal(bag(saved), before[0]);
  world.fdRuns.clear(); // 再起動: 冒険は のこらない
  const { Bot } = await import('./helpers.js'), b = new Bot(world, bots[0].name); await b.login(); b.send({ t: 'play', id: c.id }); await b.settle();
  assert.equal(b.s.map, (FAMILY_DUNGEON_OPEN ? FD_IN : FD_OUT).map); assert.equal(bag(b.s.char), before[0]);
});
