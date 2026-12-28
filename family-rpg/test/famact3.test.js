// 横から見る 冒険: ゲームオーバー・もう一度・防御・はじき返し・職業の 技
import test from 'node:test';
import assert from 'node:assert/strict';
import { heartsOf, HEARTS, DOWN, LAST_MS, HELP_HP, BOSS, SIDE_STARS } from '../public/js/shared/data/famact.js';
import { GAUGE, GUARD, powerOf, moveOf } from '../public/js/shared/data/famact-skills.js';
import { jobSign } from '../public/js/shared/data/job-signs.js';
import { tierFx } from '../public/js/shared/data/job-tier.js';
import { bossAt, bossDur } from '../public/js/shared/famact-phys.js';
import { FD_LOBBY, fdOf, clearedOf, bestOf } from '../public/js/shared/data/family-dungeon.js';
import { playSide, cutLine } from './famact-play.js';
import { jobRun } from './famact-jobs.js';

const stand = (p) => { for (const q of p.ps) q.g.read = () => ({ dx: 0 }); }; // 立って いるだけ
const away = (p) => { p.ps[1].g.st.b.x += 5; }; // さわらない ように はなれる
const fall = (q) => { const s = q.g.st; s.hp = 1; s.inv = 0; q.g.hurt(performance.now(), -1); };
const weak = (p, i) => { const o = [...p.run.st.ps.values()][i]; o.hp = 1; o.inv = 0; };
const toBoss = (p) => { for (const q of p.ps) { const s = q.g.st, z = s.L.starts.at(-1); if (s.stage !== s.L.stages.length - 1) q.g.warp(z.x + 2 + s.me * 1.5, z.y, true); } };
// 台本: [何コマめ, すること]…。返した 値は out へ
const play = async (o, steps) => { const l = steps.slice(), out = {}; const r = await playSide({ n: 2, seed: 4, again: false, skill: 0.7, maxMin: 2, ...o, on: async (k, p) => { if (!k) stand(p); while (l.length && k >= l[0][0]) if ((await l.shift()[1](p, out, k)) === false) return false; return !!l.length; } }); return { ...r, out }; };

test('全員 たおれたら 終わり。だれか 1人の「もう一度」で、全員 同じ ★の 始めから（記録は そのまま）', async () => {
  const bag = (p) => p.bots.map((b) => JSON.stringify([b.s.char.items, b.s.char.gold, b.s.char.exp, b.s.char.quests?.fdBest, b.s.char.quests?.fdClr]));
  await play({ star: 2 }, [[90, (p, o) => { for (const b of p.bots) b.s.char.quests = { ...b.s.char.quests, fdBest: { side2: 200 }, fdClr: 9 }; o.bag = bag(p); away(p); weak(p, 0); weak(p, 1); fall(p.ps[0]); }],
    [150, (p) => { assert.equal(p.run.st.over, null, '1人 残って いる 間は 続く'); fall(p.ps[1]); }],
    [156, (p) => { assert.ok(p.ps[1].g.st.lastAt, '最後の 1人の 所は ゆっくり'); }],
    [250, (p) => { const O = p.run.st.over; assert.ok(O && O.p >= 0 && O.p < 10 && O.b === undefined, JSON.stringify(O)); assert.ok(p.ps.every((q) => q.g.st.over)); for (const f of p.run.st.foes.values()) f.hp = 0; p.ps[0].g.ev(['R']); p.ps[0].g.send(true); }],
    [320, (p, o) => { const st = p.run.st; assert.equal(st.tries, 2); assert.equal(st.L.star, 2); assert.ok(!st.over && [...st.ps.values()].every((q) => q.hp === heartsOf(2)) && [...st.foes.values()].every((f) => f.hp > 0)); assert.ok(p.ps.every((q) => q.g.st.tries === 2 && !q.g.st.over && !q.g.st.down && q.g.st.hp === heartsOf(2) && q.g.st.stage === 0)); assert.deepEqual(bag(p), o.bag); }]]);
});
test('記録: ゲームオーバーでは 何も 書かない・前の 印は へらない。「もう一度」の 後の クリアは、★と その 回だけの タイム', async () => {
  const d = fdOf('side'), c = (p, i) => p.bots[i].s.char;
  const r = await play({ star: 2, maxMin: 3 }, [[60, (p) => { c(p, 0).quests = { ...c(p, 0).quests, fdClr: 1 + 4 }; c(p, 1).quests = { ...c(p, 1).quests, fdClr: 3 + 12, fdStar: { side: 3 }, fdBest: { side2: 1, side3: 200 } }; }],
    [90, (p) => { away(p); weak(p, 0); weak(p, 1); fall(p.ps[0]); fall(p.ps[1]); }],
    [900, (p, o) => { assert.ok(p.run.st.over); assert.equal(clearedOf(c(p, 0), d), 1); assert.equal(bestOf(c(p, 0), d, 2), 0); assert.equal(clearedOf(c(p, 1), d), 3); p.ps[1].g.ev(['R']); p.ps[1].g.send(true); }],
    [960, (p) => { assert.equal(p.run.st.tries, 2); toBoss(p); }],
    [1300, (p) => { assert.equal(p.run.st.ph, 'boss'); p.run.st.t0 -= 1e5; p.run.st.boss.hp = 1; p.ps[0].g.ev(['h', 'B', 1, 1e12]); }], // 道を とばした（100秒 前に 始まった 事に する）
    [1310, (p, o) => { assert.equal(p.run.st.ph, 'win'); o.p = p; }], [9e9, () => 0]]);
  assert.ok(r.ok); const p = r.out.p, b = bestOf(c(p, 0), d, 2);
  assert.equal(clearedOf(c(p, 0), d), 2); assert.equal(c(p, 0).quests.fdStar.side, 2); assert.equal(c(p, 0).quests.fdClr, 1 + 8, '前の 版でも 見える・ほかの 扉の 印は そのまま');
  assert.ok(b > 100 && b < 130, `前の 回の 時間は 足さない ${b}`);
  assert.equal(clearedOf(c(p, 1), d), 3); assert.equal(c(p, 1).quests.fdClr, 15); assert.deepEqual(c(p, 1).quests.fdBest, { side2: 1, side3: 200 }, '速い ほうが のこる');
});
test('最後の 1人が たおれるのと 同時に 仲間を 助けた … 続く。ボスを たおしたのと 同時 … クリア', async () => {
  await play({}, [[90, (p) => { away(p); weak(p, 0); weak(p, 1); fall(p.ps[0]); }], [150, (p) => { fall(p.ps[1]); p.ps[1].g.ev(['r', 0]); }], [300, (p) => { assert.equal(p.run.st.over, null); assert.equal([...p.run.st.ps.values()][0].hp, Math.round(HELP_HP[0] * heartsOf(2) / HEARTS)); assert.ok(p.ps.every((q) => !q.g.st.lastAt || !q.g.st.over)); }]]);
  const r = await play({ maxMin: 3 }, [[60, toBoss], [400, (p) => { assert.equal(p.run.st.ph, 'boss'); weak(p, 0); weak(p, 1); fall(p.ps[0]); }], [420, (p) => { p.run.st.boss.hp = 1; fall(p.ps[1]); p.ps[1].g.ev(['h', 'B', 1, 1e12]); }], [470, (p) => { assert.equal(p.run.st.ph, 'win'); assert.equal(p.run.st.over, null); }], [600, (p) => { assert.ok(p.ps.every((q) => q.g.st.hp > 0 && !q.g.st.over), 'みんな 立って 喜ぶ'); }], [1700, (p, o) => { o.hall = !!p.run.hall; }]]);
  assert.ok(r.out.hall);
});
test('たおれた まま 回線が 切れた 人は 待たない: のこった 人が 全員 たおれたら 終わり。もどって 来た 人も「もう一度」に 入れる・広間へは 1人で もどれる', async () => {
  await play({ n: 3 }, [[90, (p) => { away(p); p.ps[2].g.st.b.x += 6; weak(p, 0); fall(p.ps[0]); }], [100, (p) => { assert.equal([...p.run.st.ps.values()][0].hp, 0); cutLine(p, 0); }], [120, (p) => { weak(p, 1); weak(p, 2); fall(p.ps[1]); fall(p.ps[2]); }], [420, (p) => { assert.ok(p.run.st.over); p.ps[1].g.ev(['q']); p.ps[1].g.send(true); }], [480, (p) => { assert.equal(p.bots[1].s.map, FD_LOBBY); p.ps[2].g.ev(['R']); p.ps[2].g.send(true); }], [540, (p) => { assert.equal(p.run.st.tries, 2); assert.equal(p.run.st.over, null); assert.equal(p.ps[2].g.st.hp, heartsOf(1)); assert.equal(p.run.st.n, 1, '残った 人数で 始まる'); }]]);
});
test('前の 画面の 人だけの 時（「もう一度」の まどが ない）は、ひとりでに 始めから', async () => {
  await play({}, [[90, (p) => { for (const q of p.run.st.ps.values()) q.ver = 0; weak(p, 0); weak(p, 1); fall(p.ps[0]); fall(p.ps[1]); }], [200, (p) => { assert.ok(p.run.st.over); }], [420, (p) => { assert.equal(p.run.st.tries, 2); assert.ok(!p.run.st.over); }]]);
});
test('光の玉からは 長く 待つと 自分でも もどれる（ハート1つ）。★が 上がるほど 長い', async () => {
  assert.ok(DOWN[0] < DOWN[1] && DOWN[1] < DOWN[2] && LAST_MS < 1000);
  await play({}, [[90, (p) => { away(p); p.run.st.foes.clear(); for (const q of p.ps) q.g.st.foes.clear(); weak(p, 0); fall(p.ps[0]); }], [90 + DOWN[0] * 0.06 - 40, (p) => assert.equal([...p.run.st.ps.values()][0].hp, 0)], [90 + DOWN[0] * 0.06 + 60, (p) => { assert.equal([...p.run.st.ps.values()][0].hp, 1); assert.equal(p.ps[0].g.st.hp, 1); }]]);
});
test('防御: 前からは 防ぐ・後ろは 防げない・直前なら はじき返す・使いつづけると くずれる', async () => {
  const set = (q, face) => { const s = q.g.st; Object.assign(s, { inv: 0, gd: 0, gdOff: -1e9, sh: 1, broke: 0, gp: 0, hp: 3 }); s.b.face = face; return s; };
  await play({}, [[90, (p) => {
    const g = p.ps[0].g, now = performance.now(), s = set(p.ps[0], 1), x = s.b.x;
    const G = (t, face = 1) => { set(p.ps[0], face); s.b.ground = true; for (let i = 0; i <= t; i += 10) g.stance({ guard: true }, now + i); return now + t; };
    let t = G(300); assert.ok(g.block(t, x + 1, 'B')); assert.ok(s.sh < 1 - GUARD.block && s.hp === 3 && s.gp === GAUGE.block, `${s.sh} ${s.gp}`);
    t = G(300); assert.equal(g.block(t, x - 1, 'B'), false, '後ろから');
    t = G(60); assert.ok(g.block(t, x + 1, 'B')); assert.equal(s.gp, GAUGE.parry); assert.equal(s.sh, 1, 'はじき返すと たての 力も もどる');
    G(3400); assert.ok(s.broke > now && !s.gd, '押しっぱなしは くずれる'); assert.equal(g.block(now + 3400, x + 1, 'B'), false);
    set(p.ps[0], 1); for (let i = 0; i < 900; i += 10) g.stance({ guard: i % 120 < 40 }, now + i); assert.equal(s.sharp, false, '連打では はじき返せない');
  }]]);
});
test('ボスの 技: 青（防げる）と 赤（よけるしか ない）が、しるしと 同じ', () => {
  for (const [m, blue] of [['fire', true], ['tail', true], ['breath', false], ['rocks', false]]) { const s = { m, t: 0, x: 12, to: 14, y: 11, d: 1, a: 0, b: 23, pts: [3, 9, 15, 20], dur: bossDur(m, false, 4) }; let n = 0; for (let t = 0; t < s.dur; t += 20) for (const q of bossAt(s, t).hurt) { n++; assert.equal(!!q.g, blue, m); } assert.ok(n, m); }
  const s = { m: 'stomp', t: 0, x: 12, to: 14, y: 11, d: 1, a: 0, b: 23 }; assert.ok(bossAt(s, BOSS.stomp.wind + BOSS.stomp.air * 0.9).hurt.every((q) => !q.g)); assert.ok(bossAt(s, BOSS.stomp.wind + BOSS.stomp.air + 300).hurt.every((q) => q.g));
});
test('防御を 押しっぱなしでは ★1でも 勝てない', { timeout: 300000 }, async () => {
  for (const seed of [1, 2]) { const r = await playSide({ n: 2, seed, star: 1, skill: 0.6, hold: true, plain: true, again: false, maxMin: 6, on: (k, p) => !p.run.st?.over }); assert.ok(!r.ok); }
});
test('技の 効き目: 回復は 遠くの 仲間も・守りは 全員・応援は 全員の 攻撃・足止めは ボスも。1回の 技で 入る 力には 上が ある', async () => {
  const S = (p, i, e) => { p.ps[i].g.ev(e); p.ps[i].g.send(true); }, x = (p, i) => p.ps[i].g.st.b;
  await play({ jobs: ['priest', 'guardian'] }, [[60, toBoss], [400, (p) => { p.run.st.boss.seg.dur = 1e9; weak(p, 1); fall(p.ps[1]); p.ps[1].g.st.b.x += 9; }], [440, (p) => S(p, 0, ['S', x(p, 0).x, 11, 1])], [520, (p) => { assert.equal(p.ps[1].g.st.hp, heartsOf(2), '回復の 技は 元気いっぱいに'); S(p, 1, ['S', x(p, 1).x, 11, 1]); }], [560, (p) => { assert.ok(p.ps.every((q) => q.g.st.wall > q.g.srv())); [...p.run.st.ps.values()][0].inv = 0; S(p, 0, ['o']); }], [580, (p) => assert.equal([...p.run.st.ps.values()][0].hp, heartsOf(2), '守りの 間は へらない')]]);
  await play({ jobs: ['idol', 'comedian'] }, [[60, toBoss], [400, (p, o) => { p.run.st.boss.seg = { ...p.run.st.boss.seg, m: 'fire', pts: [1], dur: 1e9 }; S(p, 0, ['S', x(p, 0).x, 11, 1]); o.gp = p.ps[1].g.st.gp; }], [430, (p, o) => { assert.ok(p.ps[1].g.st.gp >= o.gp + GAUGE.cheer, '応援は ゲージも'); const B = p.run.st.boss, h = B.hp; o.h = h; S(p, 0, ['h', 'B', 1, 1e12]); }], [440, (p, o) => { const d = o.h - p.run.st.boss.hp; assert.ok(d >= 6, `${d}`); S(p, 1, ['S', x(p, 1).x, 11, 1]); o.h = p.run.st.boss.hp; for (let i = 0; i < 9; i++) p.ps[1].g.ev(['H', 'B', 1]); }], [470, (p, o) => { const B = p.run.st.boss; assert.equal(B.seg.m, 'rest'); assert.ok(B.seg.z); assert.equal(o.h - B.hp, powerOf(jobSign('comedian'), true, tierFx('comedian').pow), '1つの 相手に 決まった 回数まで'); }]]);
  for (const j of ['warrior', 'mage', 'saiyan', 'okan', 'star_diva', 'monk', 'railman']) { const K = jobSign(j), n = (moveOf(K).n || 1) * powerOf(K, true); assert.ok(n >= 75 && n <= 100, `${j} ${n}`); }
});
test('形ごとに 1つの 職業: 使って いる 間に 切れる・場面が 変わる・全員 たおれる・ボスを たおす、でも 止まらない（絵も かく）', { timeout: 600000 }, async () => {
  const l = process.env.FAMACT_ALL ? Object.keys((await import('../public/js/shared/data/job-signs.js')).JOB_SIGNS) : ['railman', 'warrior', 'mage', 'saiyan', 'okan', 'star_diva', 'monk', 'priest', 'guardian', 'comedian', 'idol'];
  for (const [i, j] of l.entries()) { const r = await jobRun(j, { seed: i + 5 }); assert.ok(r.ok, `${j} ${JSON.stringify(r)}`); }
  assert.ok(SIDE_STARS.length >= 3);
});
