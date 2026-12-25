// 第158回の 届け物: べつべつに 作った 直しを 合わせた 形で たしかめる
//   大鳥フウラの 乗り換え（bird-ride）× 石の 上で 待つ 仲間（hold-wait）× 時間の わな（traps）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS, trapGate } from '../public/js/shared/maps/index.js';
import { HOLDS } from '../public/js/shared/data/holds.js';
import { FLUTE_ID, mountKind } from '../public/js/shared/data/sky.js';
import { canCall, canFlyMap, landingOk } from '../public/js/shared/world/travel.js';
import { holdOf, holdOn } from '../public/js/shared/world/hold.js';
import { recruitNpc, syncParty } from '../public/js/shared/world/party.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
import { DAY_MS, FIRE_HALF } from '../public/js/shared/world/clock.js';
import { TRAPS, TRAP_BACK } from '../public/js/shared/data/traps.js';
import { trapPoisonLeft, setTrapPoison } from '../public/js/shared/trap-poison.js';
import { trapPoisonWalk } from '../public/js/shared/world/traps.js';
import { hurtWalkers, walkersOf } from '../public/js/shared/world/party-hurt.js';
import { trapCells } from '../public/js/client/trap-view.js';
import { Bot, tickN } from './helpers.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const last = (b, t) => b.msgs.filter((m) => m.t === t).pop();
const F = Object.keys(HOLDS)[0], DEF = HOLDS[F];
const FLAGS = { c2_clear: true, sky_flute: true, c3_start: true, c3_dragon: true, c3_clear: true };

async function family() {
  const world = new GameWorld({ offline: false, rng: makeRng(29), checkPassword: () => true, rateLimit: false });
  const bots = [];
  for (const n of ['パパ', 'ユイ']) {
    const b = new Bot(world, n);
    await b.login('x');
    await b.createAndPlay('warrior');
    await b.settle();
    Object.assign(b.s.char.flags, FLAGS);
    b.s.char.keyItems.push(FLUTE_ID);
    b.s.repelUntil = 1e15;
    bots.push(b);
  }
  const [a, b] = bots;
  recruitNpc(world, a.s, 'npc_mina');
  recruitNpc(world, a.s, 'npc_gard');
  a.send({ t: 'party', action: 'invite', sid: b.s.id });
  b.send({ t: 'party', action: 'accept' });
  return { world, a, b, p: world.parties.get(a.s.partyId) };
}
function toGrass(world, bots) {
  const m = MAPS.overworld, s = bots[0].s;
  for (let y = 60; y < m.h - 4; y++) for (let x = 40; x < m.w - 4; x++) if ([0, 1].every((d) => landingOk(world, s, m, x + d + 0.5, y + 0.5))) {
    world.placeSession(s, 'overworld', x + 0.5, y + 0.5, 'down', true);
    if (!canCall(world, s).ok) continue;
    bots.slice(1).forEach((b, i) => world.placeSession(b.s, 'overworld', x + 1.5 + i, y + 0.5, 'left', true));
    return;
  }
  assert.fail('笛を 吹ける 所が ない');
}

test('待てる 地図は 空を 飛べない 所だけ（待つ 人を 残した まま 飛ぶ ことは ない）', () => {
  for (const d of Object.values(HOLDS)) for (const id of [...d.maps, d.at.map]) assert.ok(MAPS[id] && !canFlyMap(id), id);
});

test('仲間が 待つ → 外へ → 大鳥に 乗り換える → 家族も 乗る → 降りる: 仲間は もどって いて、だれも 消えない', async () => {
  const { world, a, b, p } = await family(), c = a.s.char;
  const keys = [...c.partyKeys], who = keys.at(-1);
  assert.equal(p.supports.length, 2);
  world.placeSession(a.s, DEF.at.map, DEF.at.x + 0.5, DEF.at.y + 0.5, 'down', true);
  world.placeSession(b.s, DEF.at.map, DEF.at.x + 0.5, DEF.at.y + 0.5, 'down', true);
  assert.ok(holdOn(world, a.s, F, who));
  assert.deepEqual(p.supports.map((x) => x.key), keys.filter((k) => k !== who));
  a.send({ t: 'fly', action: 'call' });
  a.send({ t: 'fly', action: 'swap' });
  assert.ok(!a.s.flying && c.skyMount === undefined && holdOf(world, p), '待って いる 間は 呼べない・何も かわらない');
  toGrass(world, [a, b]);
  assert.ok(!c.hold && !c.flags[F], '外へ 出ると もどる');
  a.send({ t: 'fly', action: 'call' });
  a.send({ t: 'fly', action: 'swap' });
  b.send({ t: 'fly', action: 'ride', id: last(b, 'flyAsk').id, yes: true });
  assert.ok(a.s.flying && b.s.flying);
  const full = () => { assert.deepEqual(p.supports.map((x) => x.key), keys); assert.deepEqual(c.partyKeys, keys); assert.equal(p.members.length, 2); };
  full();
  for (let i = 0; i < 3; i++) { a.send({ t: 'fly', action: 'swap' }); syncParty(world, p); full(); }
  await tickN(world, 4);
  const seen = last(b, 'snap').players.find((x) => x.sid === a.s.id);
  assert.equal(seen.mt || 'bird', mountKind(c));
  a.send({ t: 'fly', action: 'land' });
  assert.ok(!a.s.flying && !b.s.flying);
  full();
});

test('セーブ・引っ越しコード・同期: えらんだ のりもの と 待つ しるしが いっしょに のこる', async () => {
  const { world, a } = await family(), c = a.s.char, base = clone(c);
  world.placeSession(a.s, DEF.at.map, DEF.at.x + 0.5, DEF.at.y + 0.5, 'down', true);
  c.skyMount = 'bird';
  assert.ok(holdOn(world, a.s, F, c.partyKeys[0]));
  const now = { ...clone(c), lastPlayed: 2e12 }, both = (x, why) => assert.deepEqual([x.skyMount, x.hold, x.flags[F]], ['bird', now.hold, true], why);
  const fixed = clone(now);
  repairChar(fixed);
  both(fixed, '直し');
  const r = parseCode(exportCode(now));
  both(r.char || r.data.char, 'コード');
  both(mergeChars(base, base, now), '同期');
});

// ───────────── 待つ 仲間 × 時間の わな ─────────────
const DAY0 = Math.ceil(1.8e12 / DAY_MS) * DAY_MS;
const TRAP_HOLDS = Object.entries(HOLDS).filter(([, d]) => trapCells(MAPS[d.at.map]).length);

test('待てる 地図の うち わなが ある 2つ（影の城7階・時計塔5階）: 立って 待つ 所は わなの マスでは ない', () => {
  assert.deepEqual([...new Set(TRAP_HOLDS.map(([, d]) => d.at.map))].sort(), ['castle_7f', 'tokei_5f']);
  for (const [f, d] of TRAP_HOLDS) assert.equal(trapGate(MAPS[d.at.map], d.at.x, d.at.y), null, f);
});

test('わなに 当たる: 待って いる 人（仲間・馬車・ゲスト）は 無事で、いっしょの 人だけ 痛い・もどったら ふつうに 当たる', async () => {
  for (const [f, def] of TRAP_HOLDS) for (const who of ['npc_mina', 'npc_gard', 'npc_poporo', 'guest:rion']) {
    const clock = { now: DAY0 }, why = `${f} ${who}`;
    const world = new GameWorld({ offline: true, rng: makeRng(5), rateLimit: false, now: () => clock.now });
    const a = new Bot(world, 'パパ');
    await a.login(); await a.createAndPlay('warrior'); await a.settle();
    const s = a.s, c = s.char, p = () => world.parties.get(s.partyId);
    s.repelUntil = 1e15; c.timeShift = 0;
    Object.assign(c.flags, FLAGS);
    c.wagon = true;
    for (const n of ['npc_mina', 'npc_gard', 'npc_poporo']) assert.ok(recruitNpc(world, s, n, { force: true }).ok);
    c.partyKeys = ['npc_mina', 'npc_gard'];
    c.wagonKeys = ['npc_poporo'];
    c.guests = ['rion'];
    syncParty(world, p());
    const mates = () => ({ self: c, ...Object.fromEntries(c.companions.map((e) => [e.key, e.char])), 'guest:rion': (p().guests[0] || p().heldGuest).char });
    assert.equal(walkersOf(world, s).length, 5, '本人・仲間2・馬車1・ゲスト1');
    const cell = trapCells(MAPS[def.at.map])[0];
    // わなが 出て 1秒の ところで、わなの マスに 立つ
    const hit = () => {
      world.placeSession(s, def.at.map, cell.x + 0.5, cell.y + 0.5, 'up', true);
      s.busy = null; s.trapMap = null; s.trapSpot = null;
      world.tick(0);
      clock.now += TRAP_BACK + 1;
      const want = (cell.flag === '@fireA' ? 0 : FIRE_HALF) + 1000, cyc = FIRE_HALF * 2;
      clock.now += ((want - ((clock.now - DAY0) % cyc)) + cyc) % cyc;
      for (const x of Object.values(mates())) { x.hp = 100; x.level = 30; }
      const n = a.msgs.length;
      world.tick(0);
      assert.ok(a.msgs.slice(n).some((m) => m.t === 'hurt' && m.kind === 'trap'), `${why} 当たった`);
      return Object.fromEntries(Object.entries(mates()).filter(([, x]) => x.hp === 100).map(([k]) => [k, true]));
    };
    world.placeSession(s, def.at.map, def.at.x + 0.5, def.at.y + 0.5, 'down', true);
    assert.ok(holdOn(world, s, f, who), why);
    assert.deepEqual(Object.keys(hit()), [who], `${why}: 無事なのは 待って いる 人だけ`);
    assert.equal(holdOf(world, p())?.who, who, `${why}: 当たっても 待った まま`);
    // 溶岩・落石も 同じ 所を 通る（party-hurt.js）
    const held = mates()[who];
    hurtWalkers(world, s, () => 7);
    assert.equal(held.hp, 100, why);
    // わなの 毒を 持った まま 待つ: 待って いる 間は へらない・歩数も すすまない。もどれば つづきから
    setTrapPoison(held, 8);
    trapPoisonWalk(world, s, 8);
    assert.deepEqual([held.hp, trapPoisonLeft(held)], [100, 8], `${why} 毒`);
    delete c.hold; delete c.flags[f];
    syncParty(world, p());
    trapPoisonWalk(world, s, 8);
    assert.ok(held.hp < 100 && trapPoisonLeft(held) === 0, `${why} もどったら つづき`);
    assert.deepEqual(Object.keys(hit()), [], `${why}: もどったら みんな 当たる`);
  }
});

test('わなの 地図は 空を 飛べない・第5部には ない・どの わなにも 実害が ある（ただ 通れる だけの わなを 残さない）', () => {
  for (const m of Object.values(MAPS)) {
    const gates = (m.gates || []).filter((g) => trapGate(m, g.x, g.y));
    if (!gates.length) continue;
    assert.ok(!canFlyMap(m.id) && !m.c15 && !/c15/.test(m.id), m.id);
    for (const g of gates) for (const [, tile] of g.levels) assert.ok(TRAPS[tile]?.rate > 0, `${m.id} (${g.x},${g.y})`);
  }
});
