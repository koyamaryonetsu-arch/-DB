// 「踏んで待つ」仲間は 本当に パーティーから はなれる（data/holds.js・world/hold.js）
// ※ ネタバレ注意（第5章〜第7章の しかけの 名前が 出る）
// 8か所（大地の神殿4階・影の城3階・7階・11階・星めぐりの古道6階・時計塔5階・水の神殿6階・灯台6階）で、
//   待つ → 後ろ・表・戦いに いない → どんな もどりかたでも 必ず もとの ならび・装備・HPで もどる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { SWITCH_WAIT, EARTH_POS, EF, earthMapId } from '../public/js/shared/maps/earth.js';
import { PAIR, CASTLE_POS, CF, DOOR1_FLAG, castleMapId } from '../public/js/shared/maps/castle.js';
import { HM_POS, WAIT6 as HM_WAIT, hmMapId } from '../public/js/shared/maps/hoshimichi.js';
import { TK_POS, WAIT5, TF } from '../public/js/shared/maps/tokei.js';
import { WAIT6 as C7_WAIT, TF7, c7tMapId } from '../public/js/shared/maps/c7-flags.js';
import { C7T_POS } from '../public/js/shared/maps/c7-temple.js';
import { WAIT6S, LF7, c7slMapId } from '../public/js/shared/maps/c7s-flags.js';
import { C7SL_POS } from '../public/js/shared/maps/c7s-light.js';
import { TIME_GLASS } from '../public/js/shared/world/time-glass.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { HOLDS, HOLD_FLAGS, cleanHold } from '../public/js/shared/data/holds.js';
import { holdOf, holdOn, tidyHold } from '../public/js/shared/world/hold.js';
import { recruitNpc, setPartyOrder, selfPosOf, companionWait, syncParty, addMonsterCompanion } from '../public/js/shared/world/party.js';
import { wagonEntries } from '../public/js/shared/world/wagon.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { battleTeamChars } from '../public/js/shared/world/perks.js';
import { pendingEvolve } from '../public/js/shared/world/evolve.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { repairChar, upgradeSave } from '../public/js/shared/world/save.js';
import { gainExp, expForLevel, computeStats, addItem } from '../public/js/shared/stats.js';
import { stepHazard, HEAT_GUARD } from '../public/js/shared/world/hazards.js';
import { newCharacter } from '../public/js/shared/stats.js';
import { T } from '../public/js/shared/tiles.js';
import { DAY_MS } from '../public/js/shared/world/clock.js';
import { Bot, tickN, freePort } from './helpers.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const UPTO = (f) => STORY_STEPS.slice(0, STORY_STEPS.indexOf(f) + 1);
const at = (map, p) => ({ map, x: p.x, y: p.y });
// f … 待ちの フラグ / ask … 待ってもらう 石 / step … もう 片方 / guest … 待つ ゲスト（ない 時は 仲間から えらぶ）
const PLACES = {
  大地4階: { f: SWITCH_WAIT.a, upto: 'c5_etemple', extra: [EF(4)], ask: at(earthMapId(4), EARTH_POS[4].switchA), step: at(earthMapId(4), EARTH_POS[4].switchB) },
  ...Object.fromEntries([3, 7, 11].map((n) => [`影の城${n}階`, {
    f: PAIR[n].wait.b, upto: 'c5_seal2', extra: [DOOR1_FLAG, CF(n)], ask: at(castleMapId(n), CASTLE_POS[n].plateB), step: at(castleMapId(n), CASTLE_POS[n].plateA),
  }])),
  古道6階: { f: HM_WAIT, upto: 'c6_road', guest: 'minamo', ask: at(hmMapId(6, true), HM_POS[6].plate2), step: at(hmMapId(6, false), HM_POS[6].plate1) },
  時計塔5階: { f: WAIT5, upto: 'c6_tower', extra: [TF(5)], guest: 'rion', ask: at('tokei_5f', TK_POS[5].plate2), step: at('tokei_5f', TK_POS[5].plate1) },
  水の神殿6階: { f: C7_WAIT, upto: 'c7_temple', extra: [TF7(6)], guest: 'karim', ask: at(c7tMapId(6), C7T_POS[6].plate2), step: at(c7tMapId(6, true), C7T_POS[6].plate1) },
  灯台6階: { f: WAIT6S, upto: 'c7_lamp', extra: [LF7(6)], guest: 'kai', ask: at(c7slMapId(6), C7SL_POS[6].plate2), step: at(c7slMapId(6, true), C7SL_POS[6].plate1) },
};
const NAMES = Object.keys(PLACES);
const OUT = { map: 'overworld', x: 60, y: 60 };

const said = (bot, text, from = 0) => bot.msgs.slice(from).some((m) => (m.t === 'script' && JSON.stringify(m.steps).includes(text)) || (m.t === 'toast' && m.text.includes(text)));
const titles = (bot, from = 0) => bot.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps.filter((x) => x[0] === 'choice').map((x) => x[1]));

function level(c, lv) {
  gainExp(c, expForLevel(lv) - c.exp);
  c.hp = computeStats(c).maxHp;
}
// 台本を 進める（choice は bot.pick(題, えらぶ物) か 0）。戦いは そのまま のこす
async function play(...bots) {
  const world = bots[0].world;
  for (let i = 0; i < 4000; i++) {
    for (const b of bots) b.flushQueue();
    await tickN(world, 1);
    if (bots.every((b) => !b.s.busy && !b.queue.length)) {
      await tickN(world, 2);
      if (bots.every((b) => !b.s.busy && !b.queue.length)) return;
    }
  }
  assert.fail('台本が おわらない');
}
class PBot extends Bot {
  onMsg(m) {
    const last = m.t === 'script' && m.steps[m.steps.length - 1];
    if (last && last[0] === 'choice') this.choice = this.answer ? this.answer(last[1], last[2]) : 0;
    super.onMsg(m);
  }
}
const pickName = (name) => (q, o) => (q.startsWith('だれに') ? o.findIndex((x) => (x.label || x).startsWith(name)) : 0);

async function hero(name, { mates = [], wagon = [], offline = true, seed = 4242, family = false } = {}) {
  const P = PLACES[name];
  const world = new GameWorld({ offline, rng: makeRng(seed), rateLimit: false, checkPassword: () => true, now: () => 50 * DAY_MS + DAY_MS / 5 });
  const bot = new PBot(world, 'ソラ');
  await bot.login('x');
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  for (const f of [...UPTO(P.upto), ...(P.extra || [])]) c.flags[f] = true;
  if (!c.keyItems.includes(TIME_GLASS)) c.keyItems.push(TIME_GLASS);
  c.objective = objectiveFromFlags(c);
  c.timeShift = 0;
  level(c, 60);
  c.guests = P.guest ? [P.guest] : [];
  c.wagon = true;
  for (const k of [...mates, ...wagon]) assert.ok(recruitNpc(world, bot.s, k, { force: true }).ok, k);
  c.partyKeys = [...mates];
  c.wagonKeys = [...wagon];
  syncParty(world, world.parties.get(bot.s.partyId));
  bot.send({ t: 'resync' });
  let yui = null;
  if (family) {
    yui = new PBot(world, 'ユイ');
    await yui.login('x');
    await yui.createAndPlay('mage');
    await yui.settle();
    level(yui.s.char, 60);
    bot.send({ t: 'party', action: 'invite', sid: yui.s.id });
    yui.send({ t: 'party', action: 'accept' });
    await play(bot, yui);
    yui.s.repelUntil = 1e15;
  }
  bot.s.repelUntil = 1e15;
  go(bot, P.ask, 1);
  await play(bot, ...(yui ? [yui] : []));
  return { world, bot, c, P, yui, party: () => world.parties.get(bot.s.partyId) };
}
// 石の となりへ（dy … 石から はなす）
function go(bot, p, off = 0) {
  const m = MAPS[p.map], has = (f) => !!bot.s.char.flags[f];
  const [dx, dy] = off ? [[0, 1], [0, -1], [1, 0], [-1, 0]].find(([a, b]) => !isBlocked(m, p.x + a, p.y + b, has)) : [0, 0];
  bot.world.placeSession(bot.s, p.map, p.x + dx + 0.5, p.y + dy + 0.5, 'up', true);
}
async function step(bot, p, ...others) {
  go(bot, p, 1);
  await play(bot, ...others);
  bot.x = p.x + 0.5;
  bot.y = p.y + 0.5;
  bot.send({ t: 'move', x: bot.x, y: bot.y, dir: 'up', moving: true, seq: bot.seq });
  await tickN(bot.world, 1);
  await play(bot, ...others);
}
// 仲間の 全部（ならび・馬車・ゲスト・装備・袋・レベル）
const roster = (c) => copy({
  party: c.partyKeys, wagon: c.wagonKeys, guests: c.guests, self: c.selfPos || 0, equip: c.equip, items: c.items, look: c.lookEquip || null,
  mates: c.companions.map((e) => [e.key, e.char.level, e.char.equip, e.char.job, e.char.lookEquip || null]),
});
const inParty = (h) => [...h.party().supports.map((x) => x.key), ...h.party().guests.map((g) => 'guest:' + g.id), ...wagonEntries(h.world, h.c, h.party()).map((e) => e.key)];
const allOf = (h) => [...h.c.partyKeys, ...h.c.guests.map((g) => 'guest:' + g), ...h.c.wagonKeys];
const waits = (c) => HOLD_FLAGS.filter((f) => c.flags[f]);

function isHeld(h, who, why = '') {
  const x = holdOf(h.world, h.party());
  assert.equal(x?.who, who, `${why}: 待って いる`);
  assert.deepEqual(waits(h.c), [h.P.f], `${why}: しるしは 1つ`);
  assert.ok(!inParty(h).includes(who), `${why}: パーティーに いない`);
  const p = h.bot.party;
  assert.equal(p.hold?.key, who, `${why}: 画面へ 立つ 所が 届く`);
  assert.deepEqual([p.hold.map, p.hold.x, p.hold.y], [HOLDS[h.P.f].at.map, HOLDS[h.P.f].at.x, HOLDS[h.P.f].at.y]);
  assert.ok(!p.supports.some((s) => s.key === who) && !p.guests.some((g) => 'guest:' + g.id === who), `${why}: 表に 出ない`);
}
function isBack(h, before, why = '') {
  assert.equal(holdOf(h.world, h.party()), null, `${why}: 待って いない`);
  assert.deepEqual([waits(h.c), h.c.hold], [[], undefined], `${why}: しるしが のこらない`);
  assert.deepEqual(roster(h.c), before, `${why}: 人数・ならび・装備が 前と 同じ`);
  const L = h.world.sessions.get(h.party().leader);
  if (L === h.bot.s) assert.deepEqual(inParty(h).sort(), allOf(h).sort(), `${why}: みんな もどった`);
  assert.equal(h.bot.party.hold, undefined, `${why}: 石の 上に いない`);
}
// 石に のって 待ってもらう
async function ask(h, who = 'npc_gard') {
  const from = h.bot.msgs.length;
  await step(h.bot, h.P.ask, ...(h.yui ? [h.yui] : []));
  isHeld(h, h.P.guest ? 'guest:' + h.P.guest : who, 'たのんだ');
  return from;
}
function battle(h, bot = h.bot) {
  const ctx = startFieldBattle(h.world, bot.s, { id: 'w' + Math.random(), sp: 'royal_mummy', group: ['royal_mummy'], zone: 'outskirts', table: 'outskirts', busy: false });
  assert.ok(ctx, '戦いが 始まる');
  return ctx;
}
async function endBattle(h, ctx, win, ...others) {
  const b = ctx.battle;
  b.allyActs = 9;
  if (win) { for (const e of b.enemies) if (e.alive) b.kill(e); } else for (const a of b.allies) if (a.alive) b.kill(a);
  b.checkEnd();
  for (let i = 0; i < 400 && h.world.battles.has(h.bot.s.battleId); i++) { h.bot.flushQueue(); for (const o of others) o.flushQueue(); await tickN(h.world, 1); }
  await play(h.bot, ...others);
}
const MATES = { mates: ['npc_gard', 'npc_mina'], wagon: ['npc_poporo'] };
const HELD = (P) => (P.guest ? 'guest:' + P.guest : 'npc_gard');

test('表: 8か所（12の しるし）ぜんぶの 立つ 所が 本物の 石の 上・開くと とじる', () => {
  assert.equal(HOLD_FLAGS.length, 12);
  for (const n of NAMES) {
    const d = HOLDS[PLACES[n].f];
    assert.deepEqual(d.at, PLACES[n].ask, n);
    assert.ok(d.maps.includes(PLACES[n].step.map) && d.maps.every((m) => MAPS[m]) && d.place && d.open, n);
  }
});

for (const name of NAMES) {
  const P = PLACES[name];
  test(`${name}: 待つ → 戦いに 出ない・経験値は 同じだけ → 開いて もどる（ならび・装備は そのまま）`, { timeout: 120000 }, async () => {
    const h = await hero(name, MATES);
    const { world, bot, c } = h;
    const before = roster(c), who = HELD(P);
    if (P.guest) { h.party().guests[0].char.hp -= 7; }
    const gHp = P.guest && h.party().guests[0].char.hp;
    await ask(h);
    // 戦い: 待って いる 人は いない。ほかは みんな いる
    const ctx = battle(h);
    const names = ctx.battle.allies.map((a) => a.name);
    const heldName = bot.party.hold.name;
    assert.ok(heldName && !names.includes(heldName), `${heldName}は 戦わない（${names}）`);
    assert.equal(names.length, P.guest ? 3 : 2, 'ほかの 仲間は 戦う。かわりの 人は 入らない');
    const exp = () => Object.fromEntries(c.companions.map((e) => [e.key, e.char.exp]));
    if (!P.guest) assert.ok(battleTeamChars(world, ctx).some((x) => x.name === heldName));
    const e0 = exp();
    await endBattle(h, ctx, true);
    const e1 = exp();
    if (!P.guest) assert.ok(e1.npc_gard - e0.npc_gard > 0 && e1.npc_gard - e0.npc_gard === e1.npc_mina - e0.npc_mina, '待って いた 人も 同じ 経験値');
    isHeld(h, who, '戦いの あと');
    // もう 片方 → 開く
    const from = bot.msgs.length;
    await step(bot, P.step);
    assert.ok(c.flags[HOLDS[P.f].open], '開いた');
    assert.ok(said(bot, 'もどってきた', from));
    isBack(h, { ...before, items: c.items, mates: copy(roster(c).mates) }, '開いた');
    assert.deepEqual(roster(c).mates.map((m) => [m[0], m[2]]), before.mates.map((m) => [m[0], m[2]]), '装備は そのまま');
    if (P.guest) assert.equal(h.party().guests[0].char.hp, gHp, 'ゲストの HPも そのまま');
    // 開いた あとは もう 聞かない
    await step(bot, P.ask);
    isBack(h, roster(c), '開いた あと');
  });

  test(`${name}: 外へ・糸・ルーラ・全滅・入り直し・ほかの 階で 切れる の どれでも もどる`, { timeout: 180000 }, async () => {
    const h = await hero(name, MATES);
    const { world, bot, c } = h;
    addItem(c, 'guide_thread', 9);
    addItem(c, 'return_wing', 9);
    Object.assign(c.visited, { village: true, lumina: true });
    const who = HELD(P);
    const how = {
      外へ: () => world.placeSession(bot.s, OUT.map, OUT.x + 0.5, OUT.y + 0.5, 'down', true),
      糸: () => bot.send({ t: 'svc', kind: 'useItem', id: 'guide_thread' }),
      リレミト: () => {
        // ルーラは 天井に ぶつかる だけ（MPも へらない・待った まま）→ リレミトで 出ると もどる
        c.jobs.mage ||= { lv: 10, b: 999 };
        c.mp = 20;
        const map = bot.s.map, past = !!MAPS[map].past;
        if (past) c.visited.p_hamlet = true;
        bot.send({ t: 'menu', action: 'cast', id: 'rura', ref: 'self', place: past ? 'p_hamlet' : 'village' });
        assert.match(bot.msgs.filter((m) => m.t === 'menuRes').pop().text, /天井に頭をぶつけた/);
        assert.deepEqual([bot.s.map, c.mp], [map, 20]);
        isHeld(h, who, 'ルーラの あと');
        bot.send({ t: 'menu', action: 'cast', id: 'riremito', ref: 'self' });
        assert.notEqual(bot.s.map, map, bot.msgs.filter((m) => m.t === 'menuRes').pop().text);
      },
      '帰り道の羽（お祈りした 所）': () => bot.send({ t: 'menu', action: 'useItem', id: 'return_wing', place: 'pray' }),
      全滅: async () => endBattle(h, battle(h), false),
    };
    for (const [k, f] of Object.entries(how)) {
      await ask(h);
      const map0 = bot.s.map, before = roster(c), from = bot.msgs.length;
      await f();
      await play(bot);
      if (bot.s.map === map0 && k !== '全滅') { // 使えない 所（千年前など）: その 道具の かわりに 直に 出る
        how.外へ();
        await play(bot);
      }
      assert.notEqual(bot.s.map, map0, k);
      isBack(h, { ...before, items: c.items }, k);
      assert.ok(said(bot, 'もどってきた', from), `${k}: 知らせる`);
      if (k === '全滅') for (const e of c.companions) if (c.partyKeys.includes(e.key)) assert.equal(e.char.hp, computeStats(e.char).maxHp, 'みんな 元気');
    }
    // 同じ 階で 閉じて 入り直す → 待った まま
    await ask(h);
    const before = roster(c);
    bot.send({ t: 'quit' });
    bot.send({ t: 'play', id: c.id });
    await play(bot);
    isHeld(h, who, '入り直し');
    // サーバーの 立てなおし（セーブから）でも 待った まま → 片方を ふむと 開く
    bot.send({ t: 'quit' });
    const data = copy(world.data);
    upgradeSave(data);
    const w2 = new GameWorld({ offline: true, rng: makeRng(9), rateLimit: false, storage: { load: () => data, save() {} } });
    const b2 = new PBot(w2, 'ソラ');
    await b2.login('x');
    b2.send({ t: 'play', id: c.id });
    await play(b2);
    const h2 = { world: w2, bot: b2, c: w2.data.characters[c.id], P, party: () => w2.parties.get(b2.s.partyId) };
    isHeld(h2, who, '立てなおし');
    assert.deepEqual(roster(h2.c), before);
    b2.s.repelUntil = 1e15;
    // ちがう 階に いる セーブ（待ちの しるしが のこって いる）→ もどる
    b2.send({ t: 'quit' });
    h2.c.pos = { ...OUT, dir: 'down' };
    const n0 = b2.msgs.length;
    b2.send({ t: 'play', id: c.id });
    await play(b2);
    isBack(h2, before, 'ちがう 階から');
    assert.ok(said(b2, 'もどってきた', n0));
  });

  test(`${name}: 家族2人（リーダー交代・はなれる・切れて つなぎなおす・リーダーが 外へ）と、前の 版の しるしだけの セーブ`, { timeout: 180000 }, async () => {
    const h = await hero(name, { ...MATES, offline: false, family: true });
    const { world, bot, c, yui } = h;
    const who = HELD(P);
    const before = roster(c);
    // 2人が 同じ 階に いる 時は、ふむ 人を 家族に（仲間には たのまない）。ユイは 外に いて もらう
    const away = () => { if (yui.s.map !== OUT.map) world.placeSession(yui.s, OUT.map, OUT.x + 0.5, OUT.y + 0.5, 'down', true); };
    away();
    await play(bot, yui);
    await ask(h);
    // ユイの 戦いにも 出ない
    const ctx = battle(h, yui);
    assert.ok(!ctx.battle.allies.some((a) => a.name === bot.party.hold.name), '家族の 戦いにも 出ない');
    for (const e of ctx.battle.enemies) if (e.alive) ctx.battle.kill(e);
    ctx.battle.checkEnd();
    for (let i = 0; i < 300 && yui.s.battleId; i++) { yui.flushQueue(); await tickN(world, 1); }
    await play(bot, yui);
    isHeld(h, who, 'ユイの 戦いの あと');
    // 切れる → つなぎなおす: 待った まま
    world.disconnect(bot.s, bot.conn);
    await tickN(world, 3);
    assert.equal(holdOf(world, h.party())?.who, who, '切れて いる 間も 待つ');
    const b3 = new PBot(world, 'ソラ');
    await b3.login('x');
    b3.send({ t: 'play', id: c.id });
    await play(b3, yui);
    h.bot = b3;
    isHeld(h, who, 'つなぎなおし');
    // リーダー交代 → もどる（自分の 仲間は 自分の ならびに）
    let from = b3.msgs.length;
    b3.send({ t: 'party', action: 'leader', sid: yui.s.id });
    await play(b3, yui);
    assert.equal(h.party().leader, yui.s.id);
    isBack(h, { ...before, items: c.items, mates: roster(c).mates }, 'リーダー交代');
    assert.ok(said(b3, 'もどってきた', from));
    yui.send({ t: 'party', action: 'leader', sid: b3.s.id });
    await play(b3, yui);
    assert.ok(!waits(c).length && inParty(h).includes(who), 'もう 一度 リーダーに なっても のこりが 出ない');
    // もう 一度 待ってもらう → パーティーを 抜ける: 自分の 冒険は そのまま（待った まま）→ 相手の パーティーへ 入ると もどる
    await ask(h);
    b3.send({ t: 'party', action: 'leave' });
    await play(b3, yui);
    isHeld(h, who, '1人に なっても 待つ');
    from = b3.msgs.length;
    yui.send({ t: 'party', action: 'invite', sid: b3.s.id });
    b3.send({ t: 'party', action: 'accept' });
    await play(b3, yui);
    assert.equal(h.party().leader, yui.s.id);
    isBack(h, { ...before, items: c.items, mates: roster(c).mates }, 'ほかの パーティーへ');
    assert.ok(said(b3, 'もどってきた', from));
    b3.send({ t: 'party', action: 'leave' });
    away();
    await play(b3, yui);
    // 前の 版の セーブ: しるしだけ のこって いる
    go(b3, P.ask, 1);
    await play(b3, yui);
    b3.send({ t: 'quit' });
    c.flags[P.f] = true;
    const n0 = b3.msgs.length;
    b3.send({ t: 'play', id: c.id });
    await play(b3, yui);
    isBack(h, { ...before, items: c.items, mates: roster(c).mates }, '前の 版の しるし');
    assert.ok(said(b3, 'もう一度、待ってもらえるよ', n0));
    await ask(h); // もう 一度 たのめる
    await step(b3, P.step, yui);
    assert.ok(c.flags[HOLDS[P.f].open], 'つまらずに 開く');
    isBack(h, { ...before, items: c.items, mates: roster(c).mates }, '開いた');
  });
}

test('人を えらぶ: 仲間 → 馬車の 順で 出る。馬車の 人は 馬車へ もどる。やめる・石に 乗り直して もどってもらう・話しかける', { timeout: 120000 }, async () => {
  for (const name of NAMES.slice(0, 4)) {
    const h = await hero(name, MATES);
    const { bot, c, P } = h;
    const before = roster(c);
    let rows = null;
    bot.answer = (q, o) => { if (q.startsWith('だれに')) { rows = o; return o.length - 1; } return 0; };
    await step(bot, P.ask);
    assert.deepEqual(rows.map((r) => r.label || r).map((x) => x.slice(0, 3)), ['ガルド', 'ミーナ', 'ポポロ', 'やめる'].map((x) => x.slice(0, 3)), name);
    assert.ok(rows[2].label.includes('馬車'));
    isBack(h, before, 'やめる');
    for (const [who, nm] of [['npc_mina', 'ミーナ'], ['npc_poporo', 'ポポロ']]) {
      bot.answer = pickName(nm);
      const from = bot.msgs.length;
      await step(bot, P.ask);
      isHeld(h, who, nm);
      assert.equal(said(bot, '馬車からかけつけて', from), who === 'npc_poporo');
      assert.equal(h.party().supports.length, who === 'npc_poporo' ? 2 : 1, '席は あいた まま');
      // もう 一度 のる → そのまま
      await step(bot, P.ask);
      isHeld(h, who, 'そのまま');
      // 話しかける → もどってもらう
      bot.answer = () => 1;
      go(bot, P.ask, 1);
      bot.send({ t: 'interact', kind: 'hold' });
      await play(bot);
      isBack(h, before, '話しかけて もどる');
    }
  }
});

test('ゲスト（4か所）: 話しかけると その 人の 声・もどってもらう。遠く・ちがう 地図からは 話せない', { timeout: 120000 }, async () => {
  for (const name of NAMES.slice(4)) {
    const h = await hero(name, MATES);
    const { bot, c, P } = h;
    const before = roster(c);
    await ask(h);
    const from = bot.msgs.length;
    bot.answer = () => 1;
    if (P.step.map !== P.ask.map) {
      go(bot, P.step, 1);
      await play(bot);
      isHeld(h, HELD(P), 'ちがう 時代');
      bot.send({ t: 'interact', kind: 'hold' });
      await play(bot);
      isHeld(h, HELD(P), 'ちがう 時代からは 話せない');
    }
    go(bot, P.ask, 1);
    bot.send({ t: 'interact', kind: 'hold' });
    await play(bot);
    assert.ok(said(bot, HOLDS[P.f].talk.split('\n')[0], from), name);
    isBack(h, before, name);
  }
});

test('1人に なる 時は 先に 聞く（やめる と 何も かわらない）。ほかに 仲間が いれば 聞かない', { timeout: 120000 }, async () => {
  for (const name of NAMES) {
    const P = PLACES[name];
    const h = await hero(name, { mates: P.guest ? [] : ['npc_gard'] });
    const { bot, c } = h;
    const before = roster(c);
    bot.answer = (q) => (q.startsWith('1人になる') ? 1 : 0);
    let from = bot.msgs.length;
    await step(bot, P.ask);
    assert.ok(titles(bot, from).includes('1人になるけど、いい？'), name);
    isBack(h, before, 'やめる');
    bot.answer = null;
    await ask(h);
    assert.equal(battle(h).battle.allies.length, 1, '本当に 1人');
    const h2 = await hero(name, { mates: ['npc_gard', 'npc_mina'] });
    from = h2.bot.msgs.length;
    await step(h2.bot, P.ask);
    assert.ok(!titles(h2.bot, from).includes('1人になるけど、いい？'), name);
  }
});

test('ならび: 待って いる 間に ならびかえても、待つ 人の 番目が もとに もどる', { timeout: 60000 }, async () => {
  for (const [selfPos, held, name] of [[0, 'npc_gard', 'ガルド'], [2, 'npc_gard', 'ガルド'], [1, 'npc_mina', 'ミーナ'], [3, 'npc_rin', 'リン']]) {
    const h = await hero('大地4階', { mates: ['npc_gard', 'npc_mina', 'npc_rin'] });
    const { world, bot, c } = h;
    c.selfPos = selfPos;
    const line = () => { const o = [...c.partyKeys]; o.splice(c.selfPos, 0, 'self'); return o; };
    const l0 = line();
    bot.answer = pickName(name);
    await ask(h, held);
    const shown = () => { const o = h.party().supports.map((x) => x.key); o.splice(selfPosOf(world, h.party()), 0, 'self'); return o; };
    assert.deepEqual(shown(), l0.filter((k) => k !== held), '見える ならび');
    assert.ok(setPartyOrder(world, bot.s, shown()).ok);
    assert.deepEqual(line(), l0, '同じ ならびを 送っても かわらない');
    const rev = shown().reverse();
    assert.ok(setPartyOrder(world, bot.s, rev).ok);
    assert.deepEqual(shown(), rev);
    assert.deepEqual([...c.partyKeys].sort(), ['npc_gard', 'npc_mina', 'npc_rin'], '1人も きえない');
    await step(bot, h.P.step);
    assert.deepEqual(line().filter((k) => k !== held), rev);
    assert.equal(h.party().supports.length, 3);
  }
});

test('待つ 人を 酒場へ もどす・こわれた しるし・知らない しるし でも、仲間は きえない', { timeout: 60000 }, async () => {
  const h = await hero('大地4階', MATES);
  const { world, bot, c } = h;
  await ask(h);
  assert.ok(companionWait(world, bot.s, 'npc_gard').ok);
  assert.ok(c.companions.some((e) => e.key === 'npc_gard') && !c.hold && !waits(c).length);
  // たのめない 時は 何も かえない
  assert.equal(holdOn(world, bot.s, h.P.f, 'npc_gard'), false, 'パーティーに いない');
  assert.equal(holdOn(world, bot.s, WAIT5, 'npc_mina'), false, 'ちがう 階');
  assert.equal(holdOn(world, bot.s, 'zz', 'npc_mina'), false);
  assert.ok(!c.hold && !waits(c).length);
  for (const bad of [5, null, 'x', {}, { f: 1, who: 'm1' }, { f: h.P.f }, []]) {
    const x = { ...copy(c), hold: bad };
    assert.equal(cleanHold(x).hold, undefined);
    c.hold = bad;
    world.sendParty(h.party());
    assert.equal(holdOf(world, h.party()), null);
    repairChar(c);
    assert.equal(c.hold, undefined);
  }
  // あとの 版の 新しい 場面の しるしは のこす（仲間は ふつうに いる）
  c.hold = { f: 'zz_new_wait', who: 'npc_mina' };
  repairChar(c);
  tidyHold(world, h.party());
  assert.deepEqual(c.hold, { f: 'zz_new_wait', who: 'npc_mina' });
  assert.equal(h.party().supports.length, 1);
  // __proto__ など
  c.hold = { f: '__proto__', who: 'constructor' };
  assert.equal(holdOf(world, h.party()), null);
});

test('セーブ・引っこしコード・合わせる（merge）: 待ちの しるしが 1つ ふえるだけで、何も へらない', { timeout: 60000 }, async () => {
  const h = await hero('大地4階', MATES);
  const { world, bot, c } = h;
  const plain = copy(c);
  await ask(h);
  const held = copy(c);
  const extra = Object.keys(held).filter((k) => !(k in plain));
  assert.deepEqual(extra.filter((k) => k === 'hold'), ['hold']);
  assert.deepEqual(repairChar(copy(c)).hold, { f: h.P.f, who: 'npc_gard' });
  const code = parseCode(exportCode(copy(c)));
  assert.ok(code.ok, code.reason);
  const got = code.char || code.data?.char;
  assert.deepEqual([got.hold, roster(got)], [held.hold, roster(held)], '引っこしコード');
  // 片方では 待ち・片方では 開いた → 開いた ほう。仲間は みんな いる
  const base = { ...copy(plain), lastPlayed: 1000 }, a = { ...copy(held), lastPlayed: 2000 }, b = { ...copy(plain), lastPlayed: 3000 };
  b.flags[HOLDS[h.P.f].open] = true;
  for (const [x, y] of [[a, b], [b, a]]) {
    const r = mergeChars(copy(base), copy(x), copy(y));
    const m = r.char || r;
    assert.deepEqual([...m.partyKeys, ...m.wagonKeys].sort(), ['npc_gard', 'npc_mina', 'npc_poporo']);
    assert.equal(m.companions.length, 3);
    // その データで 遊ぶ → だれも 待って いない・みんな いる
    world.data.characters[c.id] = m;
    bot.send({ t: 'play', id: c.id });
    await play(bot);
    assert.deepEqual([waits(m), m.hold, h.party().supports.length], [[], undefined, 2]);
  }
});

test('待って いる 仲間に 呪文は かからない・たのめない／進化は もどってから／ミナモの 星読みは もどってから', { timeout: 60000 }, async () => {
  const h = await hero('大地4階', MATES);
  const { bot, c } = h;
  await ask(h);
  const n = bot.msgs.length;
  bot.send({ t: 'menu', action: 'cast', who: 'npc_gard', id: 'heal', target: 'self' });
  await play(bot);
  assert.ok(bot.msgs.slice(n).every((m) => !JSON.stringify(m).includes('唱えた')));
  const e = c.companions.find((x) => x.key === 'npc_gard');
  const k0 = e.kind;
  e.kind = 'monster';
  e.char.evolveTo = 'pururin';
  assert.ok(!pendingEvolve(c)?.key || pendingEvolve(c).key !== 'npc_gard');
  e.kind = k0;
  delete e.char.evolveTo;
  const g = await hero('古道6階', MATES);
  await ask(g);
  g.c.keyItems.push('c6s_star_reading');
  const from = g.bot.msgs.length;
  g.bot.send({ t: 'menu', action: 'starSight' });
  await play(g.bot);
  assert.ok(JSON.stringify(g.bot.msgs.slice(from)).includes('ミナモは、千年前の星の石の上で待っている'));
});

test('わなの ダメージは 受けない／家族の うつし・モンスターの 仲間も 待てる（経験値も とどく。本人が 来たら もどる）', { timeout: 60000 }, async () => {
  const h = await hero('大地4階', { ...MATES, offline: false });
  const { world, bot, c } = h;
  delete c.flags[HEAT_GUARD];
  await ask(h);
  // 足元を ためしに ようがんに する
  const m = MAPS[bot.s.map], k = Math.floor(bot.s.y) * m.w + Math.floor(bot.s.x), t0 = m.tiles[k];
  const hp = () => Object.fromEntries([['self', c], ...c.companions.map((e) => [e.key, e.char])].map(([key, x]) => [key, x.hp]));
  const hp0 = hp();
  m.gateAt?.delete(k);
  const gate = m.gates.find((g) => g.y * m.w + g.x === k);
  m.tiles[k] = T.LAVA_FLOOR;
  const hurt = stepHazard(world, bot.s, Math.floor(bot.s.x), Math.floor(bot.s.y));
  m.tiles[k] = t0;
  if (gate) m.gateAt.set(k, gate);
  const hp1 = hp();
  assert.ok(hurt && hp1.self < hp0.self && hp1.npc_mina < hp0.npc_mina, 'いっしょの 人は いたい');
  assert.equal(hp1.npc_gard, hp0.npc_gard, '待って いる 人は いたくない');

  // 家族の うつしに 待ってもらう
  const f = await hero('影の城3階', { offline: false });
  const kid = newCharacter({ id: 'cyuki', name: 'ユキ', look: {}, job: 'mage' });
  level(kid, 40);
  f.world.data.characters.cyuki = kid;
  f.c.partyKeys = ['fam:cyuki'];
  syncParty(f.world, f.party());
  const cp = f.party().supports[0].char;
  cp.hp -= 5;
  const before = roster(f.c), hpF = cp.hp, e0 = kid.exp;
  await ask(f, 'fam:cyuki');
  const ctx = battle(f);
  assert.equal(ctx.battle.allies.length, 1);
  await endBattle(f, ctx, true);
  assert.ok(kid.exp > e0, '待って いた 家族にも 経験値');
  isHeld(f, 'fam:cyuki', '家族');
  await step(f.bot, f.P.step);
  isBack(f, { ...before, items: f.c.items }, '家族');
  assert.equal(f.party().supports[0].char.hp, hpF, 'HPも そのまま');
  // 待って いる 間に 本人が パーティーへ 来る → 二重に ならない
  delete f.c.flags[HOLDS[f.P.f].open];
  await ask(f, 'fam:cyuki');
  const yuki = new PBot(f.world, 'ユキ');
  await yuki.login('x');
  yuki.send({ t: 'play', id: 'cyuki' });
  await play(f.bot, yuki);
  f.bot.send({ t: 'party', action: 'invite', sid: yuki.s.id });
  yuki.send({ t: 'party', action: 'accept' });
  await play(f.bot, yuki);
  assert.deepEqual([holdOf(f.world, f.party()), waits(f.c), f.party().supports.length, f.party().members.length], [null, [], 0, 2]);
  assert.deepEqual(f.c.partyKeys, ['fam:cyuki'], 'ならびには のこる');

  // モンスターの 仲間
  const h3 = await hero('影の城7階', {});
  const add = addMonsterCompanion(h3.world, h3.bot.s, 'pururin', 5);
  assert.ok(add.ok);
  await play(h3.bot);
  const key = h3.c.partyKeys[0], b3 = roster(h3.c);
  await ask(h3, key);
  assert.equal(h3.bot.party.hold.species, 'pururin');
  await step(h3.bot, h3.P.step);
  isBack(h3, b3, '魔物');
});

test('家族サーバーが 立ち上がる（hold.js が 台本の 読みこみの 輪に 入ると、始まる 前に 止まる）', { timeout: 120000 }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-hold-'));
  const port = await freePort();
  const srv = spawn(process.execPath, ['server/main.js'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: ['ignore', 'ignore', 'pipe'],
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: dir, FAMILY_PASSWORD: 'x', KIZUNA_NO_UPDATE: '1' },
  });
  let err = '', gone = false, ok = false;
  srv.stderr.on('data', (d) => { err += d; });
  const end = new Promise((r) => srv.on('exit', () => { gone = true; r(); }));
  for (let i = 0; i < 500 && !ok && !gone; i++) {
    ok = await fetch(`http://127.0.0.1:${port}/api/info`).then((r) => r.ok, () => false);
    if (!ok) await new Promise((r) => setTimeout(r, 200));
  }
  srv.kill();
  await end;
  fs.rmSync(dir, { recursive: true, force: true });
  assert.ok(ok, err.slice(0, 400));
});
