// 乗り物を ふやす: A 仲間の 職業でも 乗り物屋の 棚に 並ぶ（data/vehicles.js の mateJobs・vehicleBy）
//               B たのまれごと・より道の ごほうびの 乗り物 12（data/vehicles-side.js・world/side-rides.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { openService, serviceAction } from '../public/js/shared/world/services.js';
import { addMonsterCompanion } from '../public/js/shared/world/party.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';
import { VEHICLES, vehicleShelf, vehicleBy, mateJobs, jobsEver, buyVehicle, chooseVehicle } from '../public/js/shared/data/vehicles.js';
import { SIDE_VEHICLES, SIDE_RIDES, owedSideRides, rideOfQuest } from '../public/js/shared/data/vehicles-side.js';
import { giveSideRides } from '../public/js/shared/world/side-rides.js';
import { QV_MEET, qvFlag, qvKey, qvScreen, QV_TAKEN } from '../public/js/shared/data/quests-v2.js';
import { rewardSteps, rewardText } from '../public/js/shared/data/quests-v2-scripts.js';
import { C8BD_OPEN, TURTLE8 } from '../public/js/shared/maps/c8bd-side.js';
import { C9AD_OPEN, LOST9 } from '../public/js/shared/maps/c9ad-side.js';
import { C8BD_SIDE_QUESTS } from '../public/js/shared/data/sidequests-c8bd.js';
import { C9AD_SIDE_QUESTS } from '../public/js/shared/data/sidequests-c9ad.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { TYPES, typeOf, raceRides } from '../public/js/shared/data/race-rides.js';
import { VEHICLE_ART } from '../public/js/client/render/vehicle-art.js';
import { hasFine } from '../public/js/client/render/vehicle-fine.js';
import { checkFile } from '../tools/kanji-check.mjs';
import { setup, play } from './fq-helpers.js';
import { joinParty } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';

const src = (p) => fs.readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
async function player(job = 'warrior') {
  const world = new GameWorld({ offline: true, rng: makeRng(37), rateLimit: false });
  const bot = new Bot(world, 'ハル');
  await bot.login(); await bot.createAndPlay(job); await bot.settle();
  return { world, bot, c: world.data.characters[bot.char.id] };
}
const mate = (key, name, jobs, more = {}) => ({ key, kind: 'recruit', char: { name, job: Object.keys(jobs)[0], jobs, jobLv: {}, ...more } });
const lastSvc = (bot) => bot.msgs.filter((m) => m.t === 'svcRes').pop();

// ───────────── A. 乗り物屋 ─────────────
test('A: 仲間（連れて いる 人も 待って いる 人も）が なった 事の ある 職業の 乗り物が 並び、買える', async () => {
  const { world, bot, c } = await player();
  assert.ok(!vehicleShelf(c).includes('bukujutsu') && !vehicleShelf(c).includes('skateboard'));
  c.companions.push(mate('r1', 'ミナ', { mage: { lv: 3, b: 0 }, saiyan: { lv: 2, b: 0 } }), mate('r2', 'トム', { shonen_tantei: { lv: 1, b: 0 } }));
  c.partyKeys = ['r1']; // トムは 酒場で 待って いる
  const shelf = vehicleShelf(c);
  assert.ok(shelf.includes('bukujutsu') && shelf.includes('skateboard'));
  assert.equal(vehicleBy(c).bukujutsu, 'ミナ');
  assert.equal(vehicleBy(c).skateboard, 'トム');
  assert.ok(!jobsEver(c).has('saiyan'), '自分の 職業の 記録は かわらない');
  c.partyKeys = []; // 外しても 棚から 消えない
  assert.deepEqual(vehicleShelf(c), shelf);
  // 店の 返事にも 名前が のり、買うと 消える
  c.gold = 1e6;
  const open = openService(world, bot.s, 'vehicles');
  assert.ok(JSON.stringify(open).includes('"bukujutsu":"ミナ"'), '開いた 時の 返事');
  serviceAction(world, bot.s, { kind: 'vehicles', action: 'buy', id: 'bukujutsu' });
  await tickN(world, 1); // 返事は つぎの 時に 届く 事が ある
  assert.ok(c.vehicles.includes('bukujutsu'), JSON.stringify(lastSvc(bot)));
  assert.equal(lastSvc(bot).by.bukujutsu, undefined);
  assert.equal(lastSvc(bot).by.skateboard, 'トム');
  // 仲間と 別れても、買った 物は のこる
  c.companions = [];
  assert.ok(vehicleShelf(c).includes('bukujutsu') && !vehicleShelf(c).includes('skateboard'));
  assert.equal(buyVehicle(c, 'skateboard').ok, false, '並んで いない 物は 買えない');
});

test('A: 自分の 職業で 並ぶ 物・もう 持って いる 物・普通の 物には 仲間の 名前を 出さない。あと 少しで なれる だけの 職業は 入れない', async () => {
  const { c } = await player();
  const own = vehicleShelf(c).filter((id) => VEHICLES[id].jobs?.some((j) => jobsEver(c).has(j)));
  assert.ok(own.length, '自分の 職業の 乗り物');
  // 仲間も 同じ 職業・ほかに 上の 職業の もとを レベル 99 まで
  c.companions.push(mate('r1', 'ミナ', { [c.job]: { lv: 99, b: 0 }, monk: { lv: 99, b: 0 }, mage: { lv: 99, b: 0 } }));
  const by = vehicleBy(c);
  for (const id of own) assert.equal(by[id], undefined);
  for (const id of vehicleShelf(c)) if (!VEHICLES[id].jobs) assert.equal(by[id], undefined);
  assert.ok(!vehicleShelf(c).includes('bukujutsu'), 'まだ なって いない 職業の 物は 並ばない');
  for (const id of Object.keys(by)) assert.ok(vehicleShelf(c).includes(id));
});

test('A: 魔物の 仲間・こわれた 記録でも 安全', async () => {
  const { world, bot, c } = await player();
  const before = vehicleShelf(c);
  addMonsterCompanion(world, bot.s, 'pururin', 3);
  assert.ok(c.companions.some((e) => e.kind === 'monster' || e.species || e.char?.species), '魔物が 入った');
  assert.deepEqual(vehicleShelf(c), before);
  for (const bad of [undefined, null, 'x', [null, {}, { key: 'a' }, { key: 'b', char: null }, { key: 'c', char: 'x' }, { key: 'd', char: {} }, { key: 'e', char: { job: 'nai', jobs: null } }]]) {
    const q = { ...c, companions: bad };
    assert.doesNotThrow(() => { vehicleShelf(q); vehicleBy(q); mateJobs(q); });
    assert.deepEqual(vehicleShelf(q), before);
  }
});

test('A: 棚の 画面に「○○の職業で解放」を 出す', () => {
  assert.match(src('js/client/ui/vehicles.js'), /の職業で解放/);
});

// ───────────── B. クエストの 乗り物 ─────────────
const SR = Object.keys(SIDE_VEHICLES);
const V2 = SIDE_RIDES.filter((r) => /^q[ab]\d+d$/.test(r.done));
const quest = (r) => QV_MEET.find((q) => qvFlag.done(q.id) === r.done);
const ends = { // あと 1回 話すと おわる ところ
  sr_camel: { flags: ['q_camel_start', 'q_camel_found'], npc: 'q_camel_owner' },
  sr_squid_boat: { flags: ['q_kraken_start', 'q_kraken_win'], npc: 'q_fisher' },
  sr_turtle: { flags: [C8BD_OPEN, TURTLE8.start, TURTLE8.hatch], npc: 'c8bd_turtle_host' },
  sr_kite: { flags: [C9AD_OPEN, LOST9.start, LOST9.r4], npc: 'c9ad_host' },
};
const finish = (c, r) => {
  if (ends[r.id]) { for (const f of ends[r.id].flags) c.flags[f] = true; return SCRIPTS[ends[r.id].npc]({ c, flag: (f) => !!c.flags[f], chars: [c], partyChars: () => [c] }); }
  return rewardSteps(quest(r), 'away');
};

test('B: 12個（名前・説明・絵・レースの 種類・クエストの 名前）', () => {
  assert.equal(SR.length, 12);
  assert.deepEqual(SIDE_RIDES.map((r) => r.id).sort(), [...SR].sort());
  assert.equal(new Set(SIDE_RIDES.map((r) => r.done)).size, 12);
  const list = src('js/shared/data/race-rides.js');
  for (const id of SR) {
    const v = VEHICLES[id];
    assert.ok(v?.name && v.desc && v.gift && v.jobs.length === 0, id);
    assert.ok(VEHICLE_ART[id] && hasFine(id), `${id} の 絵`);
    assert.ok(TYPES[typeOf(id)] && new RegExp(`\\b${id}\\b`).test(list), `${id} の 種類`);
  }
  assert.ok(new Set(SR.map(typeOf)).size >= 6, '種類を 分ける');
  assert.equal(V2.length, 8);
  for (const r of V2) {
    const q = quest(r);
    assert.equal(q?.name, r.name);
    assert.equal(q.reward.vehicle, r.id);
    assert.ok(rewardText(q).includes(VEHICLES[r.id].name), 'ごほうびの 文');
  }
  const T = C8BD_SIDE_QUESTS.find((q) => q.name === '赤ちゃんウミガメの、初めての海'), L = C9AD_SIDE_QUESTS.find((q) => q.name === '星ふるえで、迷子になった物');
  assert.deepEqual([T.done, T.reward.vehicle, L.done, L.reward.vehicle], ['c8bd_turtle_done', 'sr_turtle', 'c9d_done', 'sr_kite']);
  for (const r of SIDE_RIDES) assert.equal(rideOfQuest(r.name), VEHICLES[r.id].name);
  assert.equal(rideOfQuest('ない クエスト'), '');
});

test('B: まだ 終えて いない 人の 棚・レースには 名前が 出ない・買えない', async () => {
  const { c } = await player();
  c.gold = 1e6;
  const r = JSON.stringify(raceRides(c));
  for (const id of SR) {
    assert.ok(!vehicleShelf(c).includes(id) && !r.includes(id), id);
    assert.equal(buyVehicle(c, id).ok, false);
    assert.equal(chooseVehicle(c, id).ok, false);
  }
});

test('B: 12個とも、クリアで パーティーの みんなに 渡る・レースで 選べる・2つに ならない', async () => {
  const { world, bot, c } = await setup(61);
  const b2 = new Bot(world, 'リク');
  await b2.login(); await b2.createAndPlay('priest'); await b2.settle();
  b2.s.repelUntil = 1e15;
  joinParty(world, bot, b2);
  await b2.settle();
  const c2 = world.data.characters[b2.char.id];
  for (const r of SIDE_RIDES) {
    const n0 = bot.msgs.length;
    new ScriptRun(world, bot.s, [bot.s, b2.s], finish(c, r), {}).start();
    for (let i = 0; i < 3; i++) { await play(bot); b2.flushQueue(); }
    assert.ok(c.flags[r.done], `${r.id}: 終わった しるし`);
    assert.equal(c.vehicles.filter((x) => x === r.id).length, 1, r.id);
    assert.ok(c2.vehicles?.includes(r.id), `${r.id}: 一緒の 家族も`);
    assert.ok(JSON.stringify(bot.msgs.slice(n0)).includes(VEHICLES[r.id].name), `${r.id}: もらった 文`);
    assert.ok(JSON.stringify(raceRides(c)).includes(r.id), `${r.id}: レース`);
  }
  assert.deepEqual(owedSideRides(c), []);
  assert.equal(giveSideRides(c), '');
});

test('B: もう 終えて いる 人は 次に 入った 時に まとめて 届く・知らせは 1回・何回 入っても 1つずつ・前の 版で 消えた 後も もどる', async () => {
  const { world, bot, c } = await player();
  for (const r of SIDE_RIDES) c.flags[r.done] = true;
  c.vehicles = ['horse', 'mirai_no_norimono']; // 知らない id は のこす
  c.vehicle = 'horse';
  let now = bot;
  const again = async () => {
    now.world.disconnect(now.s);
    const b = now = new Bot(world, 'ハル');
    await b.login();
    b.send({ t: 'play', id: c.id });
    await b.settle();
    return b.msgs.filter((m) => m.t === 'toast' && /お礼に/.test(m.text));
  };
  let t = await again();
  assert.equal(t.length, 1, JSON.stringify(t));
  assert.match(t[0].text, /12個の乗り物が届いた/);
  for (const id of ['horse', 'mirai_no_norimono', ...SR]) assert.equal(c.vehicles.filter((x) => x === id).length, 1, id);
  assert.equal(c.vehicle, 'horse', '乗って いる 物は かえない');
  assert.equal((await again()).length, 0, '2回目は 出ない');
  c.vehicles = c.vehicles.filter((id) => !id.startsWith('sr_') || id === 'sr_kite');
  t = await again();
  assert.match(t[0].text, /11個の乗り物が届いた/);
  assert.equal(c.vehicles.filter((id) => id.startsWith('sr_')).length, 12);
});

test('B: 1個・2個の 時の 文・魔物や こわれた 記録でも 安全', () => {
  assert.match(giveSideRides({ flags: { qb7d: true } }), /「雑貨屋の配達三輪」が届いた/);
  assert.match(giveSideRides({ flags: { qb7d: true, qb9d: true }, vehicles: null }), /「雑貨屋の配達三輪」「大きな湯おけ」が届いた/);
  for (const c of [null, {}, { species: 'slime', flags: { qb7d: true } }, { flags: {}, vehicles: 'x' }]) assert.equal(giveSideRides(c), '');
});

test('B: クエストの 画面に ごほうびの 乗り物', async () => {
  const { c } = await setup(62);
  const q = quest(SIDE_RIDES.find((r) => r.id === 'sr_shop_trike'));
  if (q.need) c.flags[q.need] = true;
  c.flags[qvFlag.met(q.id)] = c.flags[qvFlag.on(q.id)] = true;
  c.quests = { ...(c.quests || {}), [qvKey(q.id)]: QV_TAKEN };
  assert.ok(JSON.stringify(qvScreen(c)).includes('"ride":"sr_shop_trike"'));
  assert.match(src('js/client/ui/quests-v2.js'), /ごほうび：乗り物/);
  assert.match(src('js/client/ui/menu.js'), /rideOfQuest/);
});

test('漢字', () => {
  for (const f of ['data/vehicles-side.js', 'world/side-rides.js']) assert.deepEqual(checkFile(new URL(`../public/js/shared/${f}`, import.meta.url).pathname), []);
});
