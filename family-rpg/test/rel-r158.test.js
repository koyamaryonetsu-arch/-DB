// 第158回の 届け物: べつべつに 作った 直しを 合わせた 形で たしかめる
//   大鳥フウラの 乗り換え（bird-ride）× 石の 上で 待つ 仲間（hold-wait）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { HOLDS } from '../public/js/shared/data/holds.js';
import { FLUTE_ID, mountKind } from '../public/js/shared/data/sky.js';
import { canCall, canFlyMap, landingOk } from '../public/js/shared/world/travel.js';
import { holdOf, holdOn } from '../public/js/shared/world/hold.js';
import { recruitNpc, syncParty } from '../public/js/shared/world/party.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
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
