// 家族ダンジョンの 部屋と「リーダーの 所へ 動かす」道: 部屋に いる 人は 先に 広間へ・リーダーが 部屋の 中なら 広間まで（部屋へは 扉から）
//   前は、別の 冒険の 名ぼに 残った まま リーダーの 部屋に 立って、サーバーの エラーが 出つづけた
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';
import { FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, joinFdRun, fdRunOf, fdInside, leaveFd, endFd, fdOnPlay, fdMayEnter } from '../public/js/shared/world/family-dungeon.js';
import { answerRide } from '../public/js/shared/world/travel.js';
import { crew, extra, tick } from './famdun-play.js';

const OUT = 'overworld';
const accept = (A, B) => { A.send({ t: 'party', action: 'accept', sid: B.s.id }); };
const said = (b, re) => b.msgs.some((m) => m.t === 'toast' && re.test(m.text));
// その 間の サーバーの エラーを 数える
async function quiet(f) { const old = console.error, l = []; console.error = (...a) => l.push(a.map((e) => e?.stack || String(e)).join(' ')); try { await f(); } finally { console.error = old; } assert.deepEqual(l.slice(0, 2), [], 'サーバーの エラーは 出ない'); }
// 名ぼと 立って いる 所が 合って いる（部屋に いる 人は、その 冒険の 人だけ・1人 1つまで）
const sane = (world, bots) => { for (const b of bots) { assert.ok([...(world.fdRuns?.values() || [])].filter((r) => r.ids.has(b.s.charId)).length < 2); if (isFdRunMap(b.s.map)) assert.ok(fdMayEnter(world, b.s, b.s.map), b.s.map); else assert.ok(!fdRunOf(world, b.s)); } };
// A・Aの 家族（2人）と B・Bの 家族（2人）。AがBを さそって おく
async function four(seed) {
  const { world, bots } = await crew(seed, 2), [A, A2] = bots, B = await extra(world, 2), B2 = await extra(world, 3); bots.push(B, B2);
  B.send({ t: 'party', action: 'invite', sid: B2.s.id }); accept(B2, B); assert.equal(B2.s.partyId, B.s.partyId); delete B2.s.char.soloPos; // 1人に なっても 帰る 所が ない 人（部屋に 残る）
  for (const b of bots) { b.s.char.vehicles = ['horse']; world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); }
  A.send({ t: 'party', action: 'invite', sid: B.s.id }); await tick(world, bots, 3); return { world, bots, A, A2, B, B2 };
}

test('さそいを 受ける: Aが 練習・本番の 中、Bが 別の 本番の 中（どの 組み合わせでも）→ Bは 広間へ。名ぼから 消え、エラーは 出ず、扉の「とちゅうから入る」で 入れる', async () => {
  let n = 0;
  for (const [ga, pa] of [['chase', true], ['chase', false], ['side', true], ['race', false]]) for (const gb of ['chase', 'side', 'race']) await quiet(async () => {
    const { world, bots, A, A2, B, B2 } = await four(600 + n++), k = `${ga}${pa ? '練習' : ''} ← ${gb}`;
    const rb = startFdRun(world, [B.s, B2.s], gb, 1), ra = startFdRun(world, pa ? [A.s] : [A.s, A2.s], ga, 1, pa); assert.ok(ra && rb, k); await tick(world, bots, 10); const lead = [A.s.map, A.s.x, A.s.y];
    accept(B, A); assert.equal(B.s.partyId, A.s.partyId, k); assert.equal(B.s.map, FD_LOBBY, k); assert.ok(!rb.ids.has(B.s.charId) && !ra.ids.has(B.s.charId) && !B.s.prac, k); assert.ok(said(B, /扉の中にいる/)); assert.equal(B.s.char.soloPos.map, FD_LOBBY); assert.deepEqual([A.s.map, A.s.x, A.s.y], lead);
    await tick(world, bots, 40); sane(world, bots); assert.equal(B.s.map, FD_LOBBY); assert.ok(rb.ids.has(B2.s.charId) && isFdRunMap(B2.s.map), '残った 家族は 続けられる');
    joinFdRun(world, ra, B.s); await tick(world, bots, 20); assert.equal(B.s.map, A.s.map, k); assert.equal(!!B.s.prac, pa); sane(world, bots);
    // パーティーから はなれる: 部屋では なく 広間へ もどる
    B.send({ t: 'party', action: 'leave' }); await tick(world, bots, 40); assert.equal(B.s.map, FD_LOBBY, k); assert.ok(!B.s.prac); sane(world, bots);
  });
});
test('外・広間に いる 人が 受けた 時・リーダーが 終わりの 部屋に いる 時は 広間まで。リーダーが 外・広間なら その そばへ（今まで どおり。本番の 部屋からは 先に 出る）。同じ 冒険の 中なら そのまま', () => quiet(async () => {
  for (const at of ['out', 'lobby', 'hall']) {
    const { world, bots, A, A2, B } = await four(630), ra = startFdRun(world, [A.s, A2.s], 'side', 1); if (at !== 'lobby') world.placeSession(B.s, OUT, 18.5, 95.5, 'up', true); if (at === 'hall') endFd(world, ra, { ms: 9e4 });
    const x = B.s.x; accept(B, A); assert.equal(B.s.map, FD_LOBBY, at); if (at === 'lobby') assert.equal(B.s.x, x); else assert.equal(B.s.char.soloPos.map, OUT, '帰る 所は 元の 町'); await tick(world, bots, 20); sane(world, bots);
  }
  for (const map of [OUT, FD_LOBBY]) {
    const { world, bots, A, B, B2 } = await four(640), rb = startFdRun(world, [B.s, B2.s], 'race', 1); if (map !== FD_LOBBY) world.placeSession(A.s, map, 18.5, 95.5, 'up', true);
    accept(B, A); assert.equal(B.s.map, map); assert.ok(Math.hypot(B.s.x - A.s.x, B.s.y - A.s.y) <= 6 && !rb.ids.has(B.s.charId)); assert.equal(B.s.char.soloPos.map, FD_LOBBY); await tick(world, bots, 20); sane(world, bots);
  }
  const { world, bots, A, A2, B, B2 } = await four(650), r = startFdRun(world, [A.s, A2.s], 'chase', 1); void B2; joinFdRun(world, r, B.s); await tick(world, bots, 5); assert.equal(B.s.map, A.s.map); const xy = [B.s.map, B.s.x, B.s.y];
  accept(B, A); assert.deepEqual([B.s.map, B.s.x, B.s.y], xy); assert.ok(r.ids.has(B.s.charId) && B.s.partyId === A.s.partyId); assert.equal(B.s.char.soloPos.map, FD_LOBBY); await tick(world, bots, 20); sane(world, bots); assert.equal(fdInside(world, r).length, 3);
}));
test('ほかの 道: 空の さそい・1人に なって 帰る・入り直し・直に 部屋へ 置く … 名ぼは いつも 立って いる 所と 同じ', () => quiet(async () => {
  // 本番の 部屋から 空へ
  { const { world, bots, A, B, B2 } = await four(660), rb = startFdRun(world, [B.s, B2.s], 'side', 1); void B2; A.send({ t: 'party', action: 'invite', sid: B.s.id }); B.s.partyId = A.s.partyId; world.parties.get(A.s.partyId).members.push(B.s.id); world.placeSession(A.s, 'overworld', 40, 90, 'up', true, { fly: true }); A.s.flying = true; (world.flyAsks ||= new Map()).set(B.s.id, { id: 'r', leader: A.s.id, until: world.now() + 1e5 });
    const ok = answerRide(world, B.s, { id: 'r', yes: true }); if (ok) assert.ok(B.s.map === 'overworld' && !rb.ids.has(B.s.charId)); await tick(world, bots, 5); sane(world, bots); }
  // 部屋へ 直に 置かれる（ほかの 組・ほかの ダンジョン・外から）: 広間へ
  { const { world, bots, A, A2, B, B2 } = await four(670), ra = startFdRun(world, [A.s, A2.s], 'chase', 1), rb = startFdRun(world, [B.s, B2.s], 'race', 1); assert.ok(ra && rb); world.placeSession(B.s, A.s.map, A.s.x, A.s.y, 'up', true); assert.equal(B.s.map, FD_LOBBY); assert.ok(!rb.ids.has(B.s.charId)); await tick(world, bots, 30); sane(world, bots);
    // 帰る 所が 部屋の セーブ（前の 版で できた 物）でも、広間へ
    B.s.char.soloPos = { map: A.s.map, x: A.s.x, y: A.s.y, dir: 'up' }; world.returnHome(B.s); assert.equal(B.s.map, FD_LOBBY); await tick(world, bots, 10); sane(world, bots);
    // 入り直し: ほかの 組の 部屋に いる 事に なって いる 人・外に いるのに 名ぼに 残って いる 人
    ra.ids.add(B.s.charId); B.s.map = B2.s.map; fdOnPlay(world, B.s); assert.equal(B.s.map, FD_LOBBY); assert.ok(!ra.ids.has(B.s.charId)); ra.ids.add(B.s.charId); B.s.map = OUT; fdOnPlay(world, B.s); assert.ok(B.s.map === OUT && !ra.ids.has(B.s.charId));
    // 自分の 冒険へは、これまで どおり もどれる
    const map = A.s.map; fdOnPlay(world, A.s); assert.ok(A.s.map === map && ra.ids.has(A.s.charId)); leaveFd(world, A.s); assert.equal(A.s.map, FD_LOBBY); sane(world, [A, A2]); }
}));
