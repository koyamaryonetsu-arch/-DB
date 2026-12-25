// ルーラ・帰り道の羽・リレミト・導きの糸を、馬車・大鳥や竜・乗り物・家族の 手伝い・夜・場面の 途中・前の 版の セーブ と いっしょに ※ ネタバレ注意（地図の 名前）
// （待って いる 仲間は test/hold-wait.test.js・全部の 地図は test/warp-escape.test.js・走る 朝は test/c15d-a.test.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { FLUTE_ID } from '../public/js/shared/data/sky.js';
import { canCall, landingOk } from '../public/js/shared/world/travel.js';
import { recruitNpc, syncParty } from '../public/js/shared/world/party.js';
import { wagonEntries, wagonHere } from '../public/js/shared/world/wagon.js';
import { buyVehicle, chooseVehicle, chosenVehicle, VEHICLES } from '../public/js/shared/data/vehicles.js';
import { C13B } from '../public/js/shared/maps/c13b-flags.js';
import { addItem, itemCount } from '../public/js/shared/stats.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { addPlayer, fixedWorld } from './c9a-play.js';
import { joinParty, quiet } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';

const LAST = STORY_STEPS[STORY_STEPS.length - 1];
const res = (b) => b.msgs.filter((m) => m.t === 'menuRes').pop();
const HOW = {
  リレミト: { action: 'cast', id: 'riremito', ref: 'self' }, 糸: { action: 'useItem', id: 'guide_thread' },
  ルーラ: { action: 'cast', id: 'rura', place: 'town' }, 羽: { action: 'useItem', id: 'return_wing', place: 'town' },
};
function use(b, how, extra = {}) {
  const c = b.s.char;
  c.mp = 90;
  for (const id of ['guide_thread', 'return_wing']) if (!itemCount(c, id)) addItem(c, id, 1);
  b.msgs.length = 0;
  b.send({ t: 'menu', ...HOW[how], ...extra });
  return res(b);
}
async function hero(world, name, upto = LAST) {
  const P = await addPlayer(world, name, upto, [], 'mage');
  P.c.visited = { ...P.c.visited, town: true, village: true, c9b_village: true };
  return P;
}
const IN = { map: 'c9b_hall', x: 15.5, y: 21.5 }; // 大王の 屋敷（大地の下）
const enter = (world, b) => { world.placeSession(b.s, 'c9b_under', 69.5, 14.5, 'up', true); world.placeSession(b.s, IN.map, IN.x, IN.y, 'up', true); };

test('馬車: 地下の ダンジョンから 出ても、地上へ 飛んでも、馬車の 仲間・ならびは そのまま（地上で また いっしょ）', async () => {
  const world = fixedWorld(31), { bot, c } = await hero(world, 'ソラ');
  for (const k of ['npc_gard', 'npc_mina', 'npc_poporo']) assert.ok(recruitNpc(world, bot.s, k, { force: true }).ok);
  c.wagon = true; c.partyKeys = ['npc_gard', 'npc_mina']; c.wagonKeys = ['npc_poporo'];
  const party = () => world.parties.get(bot.s.partyId);
  syncParty(world, party());
  for (const [out, map] of [['リレミト', 'c9b_under'], ['糸', 'c9b_under'], ['羽', 'overworld']]) {
    enter(world, bot);
    assert.ok(use(bot, out).ok, out);
    assert.equal(bot.s.map, map, out);
    if (map !== 'overworld') assert.ok(use(bot, 'ルーラ').ok);
    assert.equal(bot.s.map, 'overworld');
    assert.ok(wagonHere(bot.s.map));
    assert.deepEqual([c.partyKeys, c.wagonKeys], [['npc_gard', 'npc_mina'], ['npc_poporo']], out);
    assert.deepEqual(wagonEntries(world, c, party()).map((e) => e.key), ['npc_poporo'], out);
    assert.deepEqual(party().supports.map((x) => x.key), ['npc_gard', 'npc_mina'], out);
  }
});

test('大鳥・竜: 空の 上から ルーラ・羽で、いっしょに 乗る 家族も 町へ（おりて いる・また 呼べる）。リレミトと 糸は わけを 出して 断る', async () => {
  const world = fixedWorld(32, { offline: false }), a = await hero(world, 'ソラ'), b = await hero(world, 'ハナ');
  joinParty(world, a.bot, b.bot);
  for (const p of [a, b]) if (!p.c.keyItems.includes(FLUTE_ID)) p.c.keyItems.push(FLUTE_ID);
  b.bot.s.follow = true;
  const m = MAPS.overworld;
  const call = () => {
    for (let y = 60; y < m.h - 4; y++) for (let x = 40; x < m.w - 4; x++) if ([0, 1, 2].every((d) => landingOk(world, a.bot.s, m, x + d + 0.5, y + 0.5))) {
      world.placeSession(a.bot.s, 'overworld', x + 0.5, y + 0.5, 'down', true);
      if (!canCall(world, a.bot.s).ok) continue;
      world.placeSession(b.bot.s, 'overworld', x + 1.5, y + 0.5, 'left', true);
      a.bot.send({ t: 'fly', action: 'call' });
      const ask = b.bot.msgs.filter((q) => q.t === 'flyAsk').pop();
      if (ask) b.bot.send({ t: 'fly', action: 'ride', id: ask.id, yes: true });
      assert.ok(a.bot.s.flying && b.bot.s.flying, '2人で 空');
      return;
    }
    assert.fail('呼べる 所');
  };
  for (const mount of ['dragon', 'bird']) for (const how of ['ルーラ', '羽']) {
    call();
    if (mount === 'bird' && a.c.skyMount !== 'bird') a.bot.send({ t: 'fly', action: 'swap' });
    for (const no of ['リレミト', '糸']) { assert.ok(!use(a.bot, no).ok); assert.ok(a.bot.s.flying, '飛んだ まま'); }
    assert.ok(use(a.bot, how, { place: 'c9b_village' }).ok, res(a.bot)?.text);
    for (const p of [a, b]) {
      assert.deepEqual([p.bot.s.map, !!p.bot.s.flying], ['c9b_under', false], `${mount} ${how}`);
      assert.ok(canStand(MAPS.c9b_under, p.bot.s.x, p.bot.s.y, world.hasFlagFn(p.bot.s)), '立てる');
    }
    assert.ok(use(a.bot, 'ルーラ').ok);
  }
});

test('乗り物: えらんで いる 乗り物は、飛んでも 出ても かわらない', async () => {
  const world = fixedWorld(33), { bot, c } = await hero(world, 'ソラ');
  c.gold = 9e6;
  const id = Object.keys(VEHICLES).find((k) => buyVehicle(c, k).ok);
  assert.ok(id && chooseVehicle(c, id).ok);
  const v = chosenVehicle(c);
  for (const how of Object.keys(HOW)) { enter(world, bot); use(bot, how); assert.equal(chosenVehicle(c), v, how); }
});

test('夜・場面の 途中: 時計は うごかない・場面の 途中と 戦いの 間は 使えない（道具も MPも へらない）', async () => {
  const world = fixedWorld(34), { bot, c } = await hero(world, 'ソラ');
  c.timeShift = 12 * 60 * 1000;
  enter(world, bot);
  for (const how of ['リレミト', 'ルーラ']) assert.ok(use(bot, how).ok);
  assert.equal(c.timeShift, 12 * 60 * 1000);
  enter(world, bot);
  bot.s.busy = 'script';
  for (const how of Object.keys(HOW)) {
    const r = use(bot, how);
    assert.ok(!r?.ok, how);
    assert.deepEqual([bot.s.map, c.mp, itemCount(c, 'guide_thread'), itemCount(c, 'return_wing')], [IN.map, 90, 1, 1], how);
  }
  bot.s.busy = null;
});

test('家族の 手伝い: 行き先と しるしは リーダーの 物・手伝いの 人だけ 使うと その 人だけ・リーダーが 使うと ついて いく', async () => {
  const world = fixedWorld(35, { offline: false }), a = await hero(world, 'ソラ', 'c12_act4'), b = await hero(world, 'ハナ');
  joinParty(world, a.bot, b.bot);
  // ハナは 自分の 物語では よいやみ村へ 行って いるが、リーダーの ソラは まだ
  b.c.flags[C13B.village] = true; b.c.visited.c13b_village = true;
  assert.ok(!a.c.flags[C13B.village]);
  for (const p of [a, b]) enter(world, p.bot);
  b.bot.s.follow = false;
  assert.ok(use(b.bot, 'リレミト').ok);
  assert.deepEqual([a.bot.s.map, b.bot.s.map], [IN.map, 'c9b_under'], '手伝いの 人だけ 出た');
  assert.ok(!use(b.bot, 'ルーラ', { place: 'c13b_village' }).ok, 'リーダーが まだの 町へは 飛べない');
  assert.ok(!use(b.bot, '羽', { place: 'c13b_village' }).ok);
  assert.equal(itemCount(b.c, 'return_wing'), 1);
  assert.ok(use(b.bot, 'ルーラ').ok);
  assert.deepEqual([a.bot.s.map, b.bot.s.map], [IN.map, 'overworld']);
  // ダンジョンへ もどって、ついて いく → リーダーの 糸で いっしょに
  enter(world, b.bot);
  b.bot.s.follow = true;
  for (const [how, map] of [['糸', 'c9b_under'], ['ルーラ', 'overworld']]) {
    assert.ok(use(a.bot, how).ok, how);
    assert.deepEqual([a.bot.s.map, b.bot.s.map], [map, map], how);
  }
  await quiet(world, [a.bot, b.bot]);
  assert.equal(world.parties.get(a.bot.s.partyId).members.length, 2);
});

test('前の 版の セーブ（大地の下・島・さかさのピラミッド など。入ってきた 所の きろくが ある・ない・もう ない 所・立てない 所）: 入り直して 4つとも はたらく', async () => {
  const world = fixedWorld(36), { bot, c } = await hero(world, 'ソラ');
  const id = c.id;
  bot.send({ t: 'quit' });
  const base = JSON.stringify(world.data);
  const inside = (map) => { const m = MAPS[map]; for (let y = m.h - 2; y > 0; y--) for (let x = 1; x < m.w - 1; x++) if (canStand(m, x + 0.5, y + 0.5, () => true) && !m.warpAt.has(y * m.w + x)) return { map, x: x + 0.5, y: y + 0.5, dir: 'up' }; };
  // [地図, リレミトと 糸の 先, ルーラが 使えるか]
  const SPOTS = [['c9b_under', 'north', true], ['c9b_hall', 'c9b_under', false], ['c9c_river', 'north', true], ['c9c_p1', 'c9c_river', false], ['c9c_p4', 'c9c_river', false], ['c10c_isles1', 'kumoi', true], ['c10c_fort1', 'c9b_under', false],
    ['c11b_towerb1', 'c11b_front', false], ['c12b_shell_b3', 'c12b_sea', false], ['pyramid4', 'south', false], ['temple_b2', 'sand_sea', false], ['lab_b5', 'lab_city', false], ['c15a_cave_3', 'c15a_beach', false]];
  // 前の 版は 地上から はじめの 洞窟へ 入った 時だけ きろくした（大地の下の 中では 鉱山の 入口の まま）
  const FROM = { 'きろくなし': undefined, '鉱山の 入口': { map: 'north', x: 114.5, y: 30.5, dir: 'down', in: 'mine1' }, 'もう ない 所': { map: 'zz_gone', x: 3, y: 3, dir: 'down', in: 'zz_f1' }, 'こわれた 物': { map: 'overworld', x: null, y: null } };
  for (const [map, out, rura] of SPOTS) for (const [why, from] of Object.entries(FROM)) for (const how of Object.keys(HOW)) {
    const data = JSON.parse(base), d = data.characters[id], at = `${map} ${why} ${how}`;
    d.pos = inside(map);
    if (MAPS[map].layoutVer) d.pos.lv = MAPS[map].layoutVer;
    if (from) d.dungeonFrom = from; else delete d.dungeonFrom;
    upgradeSave(data);
    const w = fixedWorld(37, { data }), b = new Bot(w, 'ソラ');
    await b.login();
    b.send({ t: 'play', id });
    await tickN(w, 2);
    b.s.repelUntil = 1e15;
    assert.equal(b.s.map, map, `${at}: 同じ 所から`);
    b.s.busy = null; // 入った 所の 場面は ここでは 見ない
    const r = use(b, how), up = how === 'リレミト' || how === '糸', ok = up || how === '羽' || rura;
    assert.equal(!!r?.ok, ok, `${at}: ${r?.text}`);
    assert.equal(b.s.map, up ? out : ok ? 'overworld' : map, at);
    assert.ok(canStand(MAPS[b.s.map], b.s.x, b.s.y, w.hasFlagFn(b.s)), `${at}: 立てる`);
  }
});
