// 横から見る 冒険: 攻撃は 続けて 5回まで（締めの 一振り → ひと休み）・ハートは 人数が 少ないほど 多い
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARMS, COMBO5, comboNext, comboOk, HEARTS_N, heartsOf } from '../public/js/shared/data/famact.js';
import { power } from '../public/js/shared/world/famact.js';
import { playSide, cutLine } from './famact-play.js';

const put = (p, f) => { for (const q of p.ps) q.g.read = f; };
// 1人目の 画面の 攻撃を 数える（[時こく, 何回目]）
const watch = (q) => { const l = [], ev = q.g.ev.bind(q.g); q.g.ev = (e) => { if (e[0] === 'a') l.push([e[6], e[5], e[4]]); ev(e); }; return l; };
const play = async (o, steps) => { const l = steps.slice(), out = {}; const r = await playSide({ n: 2, seed: 4, again: false, skill: 0.7, maxMin: 2, ...o, on: async (k, p) => { if (!k) put(p, () => ({ dx: 0 })); while (l.length && k >= l[0][0]) if ((await l.shift()[1](p, out, k)) === false) return false; return !!l.length; } }); return { r, out }; };

test('どの 武器も: 5回で 締め → ひと休み。押しっぱなしは 5回で 止まり、連打は 休んで また 1回目から', async () => {
  for (const arm of Object.keys(ARMS)) for (const mash of [false, true]) {
    const A = ARMS[arm]; let l, n = 0;
    await play({ up: 90, down: 90, jit: 60 }, [[60, (p) => { const q = p.ps[0]; q.g.st.my.A = A; q.g.st.my.arm = arm; [...p.run.st.ps.values()][0].arm = arm; l = watch(q); q.g.read = () => ({ dx: 0, atk: mash ? n++ % 6 < 3 : true }); }], [500, (p) => {
      const sw = [...p.run.st.ps.values()][0].sw; assert.ok([...sw.values()].every((k) => k > 0), 'サーバーは 1回も 消さない');
    }]]);
    if (!mash) { assert.deepEqual(l.map((e) => e[1]), [1, 2, 3, 4, 5], arm); continue; }
    assert.ok(l.length > 9, arm); l.forEach((e, i) => { assert.equal(e[1], (i % 5) + 1, `${arm} ${i}`); if (i) assert.ok(e[0] - l[i - 1][0] >= A.cd + (i % 5 ? 0 : COMBO5.rest) - 1, `${arm} ${i}`); });
  }
});

test('はなして 押し直すと また 始まる・間が 空くと 1回目から・空中の 攻撃も 数える・休む 間も 動ける', async () => {
  let l, x0; const go = (o) => (p) => { p.ps[0].g.read = () => ({ dx: 0, ...o }); };
  await play({}, [[60, (p) => { l = watch(p.ps[0]); go({ atk: true })(p); }], [200, (p) => { assert.equal(l.length, 5); x0 = p.ps[0].g.st.b.x; go({ dx: 1, atk: true })(p); }], [230, (p) => { assert.equal(l.length, 5, '押したまま'); assert.ok(p.ps[0].g.st.b.x > x0 + 1); go({})(p); }], [232, go({ atk: true })], [262, (p) => { assert.equal(l[5][1], 1); go({})(p); }], [262 + 80, (p) => { l.length = 0; go({ jump: true, held: true, atk: true })(p); }], [480, (p) => { assert.deepEqual(l.map((e) => e[1]).slice(0, 5), [1, 2, 3, 4, 5]); }]]);
});

test('サーバー: 6回目・休みの 間の 攻撃は 数えない。知らせが とんでも 消えない・締めは 強い・前の 版の 画面は 今までどおり', async () => {
  const A = ARMS.sword, q = { k: 5, t: 1000 };
  assert.ok(!comboOk(q, 1, 1000 + A.cd + COMBO5.rest - 60, A)); assert.ok(comboOk(q, 1, 1000 + A.cd + COMBO5.rest, A));
  assert.ok(!comboOk({ k: 3, t: 0 }, 1, A.cd * 2, A), '1回目へ もどして 数を ごまかせない'); assert.ok(comboOk({ k: 2, t: 0 }, 4, A.cd * 2, A)); assert.ok(!comboOk({ k: 2, t: 0 }, 3, 100, A));
  for (const [k, a] of Object.entries(ARMS)) { assert.ok(a.fin > a.dmg * 2 && a.fin < a.dmg * 3.5, k); assert.equal(power({ cheer: 0 }, a, 1, 5), a.fin); assert.equal(power({ cheer: 0 }, a, 1, 4), a.dmg); assert.equal(comboNext({ k: 5, t: 0 }, 9, a), 1); }
  const hit = (p, no, k, t) => { const s = p.bots[0].s, st = p.run.st, z = [...st.ps.values()][0], f = [...st.foes.values()][0]; f.hp = 500; f.sh = 0; p.world.handle(s, { t: 'fa', r: `${p.run.id}.1`, e: [['a', 5, 5, 1, no, k, t], ['h', f.id, 1, no]] }, p.bots[0].conn); assert.ok(z); return 500 - f.hp; };
  await play({}, [[60, (p) => {
    const z = [...p.run.st.ps.values()][0], a = ARMS[z.arm], n0 = 2e9; z.cb = null; let t = 1e6;
    for (let k = 1; k <= 5; k++) { assert.equal(hit(p, n0 + k, k, t), k === 5 ? a.fin : a.dmg, `${k}回目`); t += a.cd; }
    assert.equal(hit(p, n0 + 6, 1, t), 0, '休みの 間'); assert.equal(hit(p, n0 + 7, 1, t + COMBO5.rest), a.dmg);
    z.ver = 2; for (let k = 0; k < 9; k++) assert.equal(hit(p, n0 + 20 + k), a.dmg, '前の 版');
  }]]);
});

test('ハート: 1人 6・2人 5・3人 4・4人と 5人 3。回復・旗・起きた 時も その 数まで', async () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(heartsOf), HEARTS_N);
  for (const n of [1, 2, 3, 5]) await play({ n }, [[60, (p) => { for (const [i, z] of [...p.run.st.ps.values()].entries()) { assert.equal(z.hp, heartsOf(n)); assert.equal(p.ps[i].g.st.hp, heartsOf(n)); assert.equal(p.ps[i].g.st.max, heartsOf(n)); assert.ok([...p.ps[i].g.st.ps.values()].every((o) => o.max === heartsOf(n))); z.hp = 1; } p.ps[0].g.ev(['g', 0]); }], [100, (p) => { assert.ok([...p.run.st.ps.values()].every((z) => z.hp === heartsOf(n))); assert.ok(p.ps.every((q) => q.g.st.hp === heartsOf(n))); }]]);
});

test('ハート: 家族が 出て 行くと、のこりの 人の 上限が ふえる（回復は しない）。回線が 切れた だけでは、待つ 間 ふえない', async () => {
  await play({ n: 3 }, [[60, (p) => { cutLine(p, 2); }], [300, (p) => { assert.equal([...p.run.st.ps.values()][0].max, 4); p.ps[1].g.ev(['q']); p.ps[1].g.send(true); }], [360, (p) => { const z = [...p.run.st.ps.values()][0]; assert.equal(z.max, 5); assert.equal(z.hp, 4); assert.equal(p.ps[0].g.st.max, 5); assert.equal(p.ps[0].g.st.hp, 4); }]]);
});
