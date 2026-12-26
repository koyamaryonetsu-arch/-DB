// 横から見る 冒険: 「もう一度」の 直後に、前の 回の 位置が おくれて とどいても、道を とばさない・勝った 後の「やめる」
import test from 'node:test';
import assert from 'node:assert/strict';
import { heartsOf } from '../public/js/shared/data/famact.js';
import { FD_LOBBY, fdOf, clearedOf, bestOf } from '../public/js/shared/data/family-dungeon.js';
import { SideGame } from '../public/js/client/famact.js';
import { playSide } from './famact-play.js';

const stand = (p) => { for (const q of p.ps) q.g.read = () => ({ dx: 0 }); };
const toBoss = (p) => { for (const q of p.ps) { const s = q.g.st, z = s.L.starts.at(-1); q.g.warp(z.x + 2 + s.me * 1.5, z.y, true); } };
const allFall = (p) => { for (const o of p.run.st.ps.values()) { o.hp = 1; o.inv = 0; } for (const q of p.ps) { q.g.st.hp = 1; q.g.st.inv = 0; q.g.hurt(performance.now(), -1); } };
const play = async (o, steps) => { const l = steps.slice(), out = {}; const r = await playSide({ n: 2, seed: 4, again: false, skill: 0.7, maxMin: 2, ...o, on: async (k, p) => { if (!k) stand(p); while (l.length && k >= l[0][0]) if ((await l.shift()[1](p, out, k)) === false) return false; return !!l.length; } }); return { ...r, out }; };
// 番号を 送らない 前の 版の 画面の まね
class Old extends SideGame { constructor(g) { const send = g.net.send; g.net.send = (m) => { if (m.t === 'fa') delete m.r; send(m); }; super(g); } }

for (const [name, games] of [['今の 画面', null], ['番号を 送らない 前の 画面', [Old, Old, Old, Old]]]) test(`ボスの 部屋で 全員 たおれて「もう一度」（片道 100±50ミリ秒）: かならず 道の 始めから … ${name}`, { timeout: 300000 }, async () => {
  for (const n of [2, 4]) for (let i = 0; i < 6; i++) await play({ n, star: 1, seed: 10 + i, up: 100, down: 100, jit: 50, games }, [[90, toBoss],
    [480, (p) => { assert.equal(p.run.st.ph, 'boss'); allFall(p); }],
    [640 + i * 4, (p) => { assert.ok(p.run.st.over); p.ps[0].g.ev(['R']); p.ps[0].g.send(true); }],
    [720, (p) => { assert.equal(p.run.st.tries, 2); }],
    [1000, (p) => { const st = p.run.st; assert.equal(st.ph, 'play', `${n}人 ${i}`); assert.ok(st.far < 20 && [...st.ps.values()].every((q) => q.x < 20 && q.hp === heartsOf(n)), `${n}人 ${i} ${st.far}`); assert.ok(p.ps.every((q) => q.g.st.stage === 0 && q.g.st.ph === 'play')); for (const q of p.ps) q.g.read = () => ({ dx: 1 }); }],
    [1060, (p) => { assert.ok([...p.run.st.ps.values()].every((q) => q.x > 5), '始まった 後の 動きは とどく'); }]]);
});
test('勝った 後、終わりの 部屋の 前に「やめる」: 印と 宝箱の 中身が 1回だけ・道を とばした タイムは 残さない', async () => {
  const d = fdOf('side'), c = (p, i) => p.bots[i].s.char;
  const steps = (slow) => [[90, (p, o) => { toBoss(p); o.gold = c(p, 0).gold; }], [480, (p) => { assert.equal(p.run.st.ph, 'boss'); if (slow) p.run.st.t0 -= 200000; p.run.st.boss.hp = 1; p.ps[0].g.ev(['h', 'B', 1, 1e12]); }],
    [500, (p) => { assert.equal(p.run.st.ph, 'win'); p.ps[0].g.ev(['q']); p.ps[0].g.send(true); }],
    [520, (p, o) => { assert.equal(p.bots[0].s.map, FD_LOBBY); assert.equal(clearedOf(c(p, 0), d), 1); assert.ok(c(p, 0).gold > o.gold); o.g2 = c(p, 0).gold; assert.equal(bestOf(c(p, 0), d, 1) > 0, slow); assert.equal(clearedOf(c(p, 1), d), 0); assert.ok(!p.run.hall, 'のこった 人は 続く'); }],
    [1900, (p, o) => { assert.ok(p.run.hall.got.has(c(p, 0).id ?? p.bots[0].s.charId)); assert.ok(!p.run.hall.got.has(p.bots[1].s.charId)); assert.equal(clearedOf(c(p, 1), d), 1); assert.equal(bestOf(c(p, 1), d, 1) > 0, slow); assert.equal(c(p, 0).gold, o.g2); }]];
  await play({}, steps(true)); await play({}, steps(false));
});
