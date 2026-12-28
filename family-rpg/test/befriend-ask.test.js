// 家族と 一緒に 戦った 魔物を 仲間に するか、誘われた 側も ひとりずつ えらぶ
//   家族の 声（2026-12-28）「誘われた側は、魔物を仲間にするかしないか選べるようにして」「1人ずつ別々に選べるようにして」
//   world/recruit-share.js（shareBefriend・checkBefriendWait・pickWaiting・askLetGo）・world/world.js（offerBefriend・offerWaiting）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { gainExp, expForLevel, computeStats } from '../public/js/shared/stats.js';
import { ROSTER_MAX } from '../public/js/shared/data/companions.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { addMonsterEntry } from '../public/js/shared/world/party.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { queueBefriendWait, befriendWaitList, checkBefriendWait, BEFRIEND_WAIT_MAX } from '../public/js/shared/world/recruit-share.js';
import { askLetGo } from '../public/js/shared/world/ask-free.js';
import { Bot, tickN } from './helpers.js';

const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
const clone = (x) => JSON.parse(JSON.stringify(x));
const PURU = MONSTERS.pururin.name;
const ASK = `${PURU}を仲間にしてあげますか？`;

function level(world, bot, lv) {
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(lv) - c.exp);
  c.hp = computeStats(c).maxHp;
  world.sendSelf(bot.s);
}

// 家族 n人（はじめの 人が リーダー。みんな 同じ パーティー）
async function family(names = ['パパ', 'ユイ', 'ケン'], seed = 131) {
  const world = new GameWorld({ offline: false, rng: makeRng(seed), checkPassword: () => true, rateLimit: false });
  const bots = [];
  for (const [i, name] of names.entries()) {
    const b = new Bot(world, name);
    await b.login();
    await b.createAndPlay(['warrior', 'mage', 'priest'][i % 3]);
    await b.settle();
    level(world, b, 12);
    bots.push(b);
  }
  for (const b of bots.slice(1)) {
    bots[0].send({ t: 'party', action: 'invite', sid: b.s.id });
    b.send({ t: 'party', action: 'accept' });
  }
  for (const b of bots) {
    b.s.map = 'overworld';
    b.s.x = FIELD.x;
    b.s.y = FIELD.y;
  }
  const chars = bots.map((b) => world.data.characters[b.char.id]);
  chars[0].flags.monster_bond = true;
  return { world, bots, chars };
}

function fillRoster(c, n = ROSTER_MAX) {
  Object.assign(c, { companions: [], partyKeys: [], monsterSeq: 1 });
  for (let i = 0; i < n; i++) assert.ok(addMonsterEntry(c, 'goblin', 1).ok);
}

function fight(world, bot, group = ['pururin']) {
  const ms = world.mapStates.get(bot.s.map) || (world.tick(1), world.mapStates.get(bot.s.map));
  const sym = { id: 'ba' + Math.random(), sp: group[0], group, table: 'outskirts', zone: 'outskirts', x: bot.s.x, y: bot.s.y, busy: false, stun: 0, state: 'wander' };
  ms.symbols.set(sym.id, sym);
  bot.send({ t: 'touch', id: sym.id });
  return sym;
}

function forceBefriend(world) {
  const chance = world.rng.chance;
  world.rng.chance = (p) => (p >= 1 / 40 && p <= 0.5 && p !== 0.25 ? true : chance.call(world.rng, p));
  return () => { world.rng.chance = chance; };
}

// active の 人だけ すすめる（ほかの 人の へんじは まだ 出さない）
async function settleSome(world, active, max = 8000) {
  for (let i = 0; i < max; i++) {
    for (const b of active) b.flushQueue();
    await tickN(world, 1);
    for (const b of active) b.flushQueue();
    if (active.every((b) => !b.s.busy && !b.queue.length && !b.inBattle)) {
      await tickN(world, 3);
      for (const b of active) b.flushQueue();
      if (active.every((b) => !b.s.busy && !b.queue.length && !b.inBattle)) return true;
    }
  }
  return false;
}

const monsters = (c) => (c.companions || []).filter((e) => e.kind === 'monster');
const scripts = (bot, from = 0) => bot.msgs.slice(from).filter((m) => m.t === 'script' && !m.spectator);
const choicesOf = (bot, from = 0) => scripts(bot, from).flatMap((m) => m.steps.filter((st) => st[0] === 'choice'));
const said = (bot, re, from = 0) => scripts(bot, from).some((m) => m.steps.some((st) => st[0] === 'say' && re.test(st[2])));

// 台本の えらぶ文に こたえる（answers … えらぶ 文字。関数なら (question, options) → 文字）・画面が 開いたら onUi
function drive(bot, answers, onUi = null) {
  const orig = bot.onMsg.bind(bot);
  const log = [];
  bot.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator) {
      const last = m.steps.at(-1);
      if (last?.[0] === 'choice') {
        const a = answers.shift();
        const want = typeof a === 'function' ? a(last[1], last[2]) : a;
        const idx = last[2].indexOf(want);
        log.push([last[1], last[2], want]);
        bot.choice = idx >= 0 ? idx : last[2].length - 1;
      }
      const ui = m.steps.find((st) => st[0] === 'ui');
      if (ui && onUi) onUi(ui[1], ui[2]);
    }
    orig(m);
  };
  return { log, done: () => { bot.onMsg = orig; } };
}

// 魔物の まどが 出る まで すすめる（へんじは しない）
async function untilAsk(world, bot, others = []) {
  for (let i = 0; i < 4000 && !bot.s.befriendOffer; i++) {
    for (const b of others) b.flushQueue();
    if (!bot.s.busy) bot.queue = [];
    await tickN(world, 1);
  }
  return !!bot.s.befriendOffer;
}
const free = (...bots) => { for (const b of bots) { b.s.invuln = 0; b.s.reading = false; } };

test('3人: ユイは「いいえ」・ケンは「はい」。リーダーは 今の まま・まどは その 人だけ・顔ぶれは かわらない', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family();
  const [papa, yui, ken] = bots;
  const [pc, yc, kc] = chars;
  // ケンの パーティーは いっぱい でも、だれを もどすかは きかない
  for (let i = 0; i < 3; i++) kc.partyKeys = [...(kc.partyKeys || []), addMonsterEntry(kc, 'wolf', 5).key];
  const party = [...kc.partyKeys], wagon = clone(kc.wagonKeys || []);
  const dy = drive(yui, ['いいえ']), dk = drive(ken, ['はい']);
  const restore = forceBefriend(world);
  papa.choice = 0;
  fight(world, papa);
  assert.ok(await settleSome(world, bots));
  restore();
  assert.equal(monsters(pc).length, 1);
  assert.ok(pc.partyKeys.includes(monsters(pc)[0].key), 'リーダーは 今の まま パーティーへ');
  assert.deepEqual(dy.log, [[ASK, ['はい', 'いいえ'], 'いいえ']]);
  assert.deepEqual(dk.log, [[ASK, ['はい', 'いいえ'], 'はい']], 'ほかの 問いは 出ない');
  assert.equal(monsters(yc).length, 0, 'ユイには 入らない');
  assert.ok(!yc.bestiary?.pururin?.friend);
  assert.ok(said(yui, /さびしそうに去っていった/));
  const mine = monsters(kc).find((e) => e.species === 'pururin');
  assert.ok(mine, 'ケンの 酒場に');
  assert.equal(mine.char.level, 1);
  assert.deepEqual(kc.partyKeys, party, 'パーティーは かわらない');
  assert.deepEqual(kc.wagonKeys || [], wagon);
  assert.equal(kc.bestiary.pururin.friend, 1);
  for (const c of [yc, kc]) assert.equal(c.befriendWait, undefined);
  assert.equal(choicesOf(papa).filter((st) => st[1] === ASK).length, 1, 'リーダーの まどは 自分の 分だけ');
});

test('誘った 側は「いいえ」・ほかの 人は「はい」: 答えは 1人ずつ べつ', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family();
  const [papa, yui, ken] = bots;
  const ds = [drive(papa, ['いいえ']), drive(yui, ['はい']), drive(ken, ['いいえ'])];
  const restore = forceBefriend(world);
  fight(world, papa);
  assert.ok(await settleSome(world, bots));
  restore();
  for (const d of ds) assert.equal(d.log.length, 1, '1人 1回だけ');
  assert.deepEqual(chars.map((c) => monsters(c).length), [0, 1, 0]);
  for (const c of chars) assert.equal(c.befriendWait, undefined);
  const toasts = papa.msgs.filter((m) => m.t === 'toast').map((m) => m.text);
  assert.deepEqual(toasts.filter((t) => /仲間にした！/.test(t)), [`ユイが、${PURU}を仲間にした！`]);
});

test('誘った 側が 答える 前に 切れた・答えないまま 閉じた: ほかの 人は 待たずに えらべる', { timeout: 120000 }, async () => {
  for (const how of ['away', 'quit', 'silent', 'inBattle']) {
    const { world, bots, chars } = await family();
    const [papa, yui, ken] = bots;
    const [pc, yc, kc] = chars;
    const dy = drive(yui, ['はい']), dk = drive(ken, ['いいえ']);
    const restore = forceBefriend(world);
    fight(world, papa);
    if (how === 'inBattle') { world.disconnect(papa.s, papa.conn); papa.queue = []; papa.inBattle = false; } else {
      assert.ok(await untilAsk(world, papa, bots));
      papa.queue = [];
      if (how === 'away') world.disconnect(papa.s, papa.conn);
      if (how === 'quit') papa.send({ t: 'quit' });
    }
    assert.ok(await settleSome(world, [yui, ken]), how);
    restore();
    assert.equal(dy.log.length, 1, how);
    assert.equal(dk.log.length, 1, how);
    assert.deepEqual([pc, yc, kc].map((c) => monsters(c).length), [0, 1, 0], how);
    if (how === 'silent') assert.ok(papa.s.befriendOffer, 'パパの まどは 出た まま');
    if (how !== 'away') continue;
    // もどった パパは、自分の まどの つづきから
    const papa2 = new Bot(world, 'パパ');
    const dp = drive(papa2, ['はい']);
    await papa2.login();
    papa2.send({ t: 'play', id: pc.id });
    papa2.send({ t: 'resultDone' });
    assert.ok(await settleSome(world, [papa2, yui, ken]));
    assert.equal(monsters(pc).length, 1);
    assert.deepEqual([yc, kc].map((c) => monsters(c).length), [1, 0], 'ほかの 人は 増えない');
    assert.equal(dp.log.length + dy.log.length + dk.log.length, 3);
  }
});

test('1ぴきに つき 1人 1回: 「はい」の あと 切れて もどっても・サーバーを 入れ直しても、また きかない', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [papa, ken] = bots;
  const [, kc] = chars;
  queueBefriendWait(kc, 'pururin', 1, 'パパ');
  await tickN(world, 2);
  // まだ 答えて いない セーブ → 入れ直した サーバーで 1回 きく
  const reload = async (save) => {
    const w2 = new GameWorld({ offline: false, rng: makeRng(9), checkPassword: () => true, rateLimit: false, data: upgradeSave(clone(save)).data });
    const b = new Bot(w2, 'ケン');
    const d = drive(b, ['はい']);
    await b.login();
    b.send({ t: 'play', id: kc.id });
    assert.ok(await settleSome(w2, [b]));
    return { n: d.log.length, c: w2.data.characters[kc.id], data: w2.data };
  };
  const r1 = await reload(world.data);
  assert.equal(r1.n, 1);
  assert.equal(monsters(r1.c).length, 1);
  const r2 = await reload(r1.data);
  assert.equal(r2.n, 0, '答えた あとは 出ない');
  assert.equal(monsters(r2.c).length, 1);
  // 「はい」の すぐ あと（ことばを 読んで いる 間）に 切れて もどる
  ken.queue = [];
  const last = scripts(ken).at(-1);
  ken.send({ t: 'ack', runId: last.runId, n: last.n, choice: 0 });
  await tickN(world, 1);
  assert.equal(kc.befriendWait, undefined);
  world.disconnect(ken.s, ken.conn);
  const ken2 = new Bot(world, 'ケン');
  const d = drive(ken2, []);
  await ken2.login();
  ken2.send({ t: 'play', id: kc.id });
  assert.ok(await settleSome(world, [ken2, papa]));
  assert.equal(d.log.length, 0);
  assert.equal(monsters(kc).length, 1);
});

test('えらぶ 前に 次の 戦い: ほかの 家族は 待たない・一緒に 戦う・あとで また きく', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [papa, ken] = bots;
  const [, kc] = chars;
  let restore = forceBefriend(world);
  papa.choice = 0;
  fight(world, papa);
  assert.ok(await untilAsk(world, papa, bots));
  assert.ok(await settleSome(world, [papa]));
  ken.queue = [];
  ken.inBattle = false;
  ken.send({ t: 'resultDone' });
  assert.ok(await untilAsk(world, ken));
  restore();
  assert.ok(!papa.s.busy, 'パパは 動ける');
  const old = scripts(ken).at(-1);
  // パパが 次の 魔物に ふれる → ケンの まどは とじて、一緒に 戦う
  free(papa, ken);
  ken.queue = [];
  const n = ken.msgs.length;
  fight(world, papa, ['goblin']);
  assert.ok(papa.inBattle && ken.inBattle, 'ケンも 一緒に');
  const kinds = ken.msgs.slice(n).map((m) => m.t);
  assert.ok(kinds.indexOf('scriptEnd') >= 0 && kinds.indexOf('scriptEnd') < kinds.indexOf('battleStart'), 'まどを とじてから 戦い');
  ken.send({ t: 'ack', runId: old.runId, n: old.n, choice: 0 }); // 遅れて とどいた 古い 返事
  await tickN(world, 2);
  assert.equal(ken.s.busy, 'battle');
  assert.equal(befriendWaitList(kc).length, 1, '消えない');
  // 戦いの あとで また きく
  ken.choice = 0;
  assert.ok(await settleSome(world, bots));
  assert.equal(monsters(kc).filter((e) => e.species === 'pururin').length, 1, '1ぴきだけ');
  assert.equal(kc.befriendWait, undefined);
});

test('えらぶ 前に 場所が かわる・物語が 始まる: 置いて いかれず、あとで また きく', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [papa, ken] = bots;
  const [, kc] = chars;
  queueBefriendWait(kc, 'pururin', 1, 'パパ');
  await tickN(world, 2);
  assert.equal(ken.s.busy, 'script');
  ken.queue = [];
  ken.s.follow = true;
  world.warpFollowers(papa.s, 'overworld', FIELD.x, FIELD.y, { map: 'cave_b1', x: 5.5, y: 5.5, dir: 'up' });
  assert.equal(ken.s.map, 'cave_b1', 'リーダーと 一緒に 移る');
  assert.ok(!ken.s.busy);
  await tickN(world, 2);
  assert.ok(ken.s.befriendOffer, 'また きく');
  // 物語（みんなで 見る 場面）
  papa.s.map = ken.s.map = 'overworld';
  Object.assign(ken.s, { x: papa.s.x, y: papa.s.y });
  assert.ok(runScript(world, papa.s, 'bond_dream', { story: true }));
  assert.equal(ken.s.runId, papa.s.runId, 'ケンも 場面に 入る');
  assert.equal(befriendWaitList(kc).length, 1);
  ken.queue = [];
  ken.choice = 0;
  assert.ok(await settleSome(world, bots));
  assert.equal(monsters(kc).filter((e) => e.species === 'pururin').length, 1);
});

test('えらんで いる 間に ゲームを とじる → 長く たって 入り直しても きく', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [, ken] = bots;
  const [, kc] = chars;
  queueBefriendWait(kc, 'pururin', 1, 'パパ');
  await tickN(world, 2);
  assert.ok(ken.s.befriendOffer);
  ken.send({ t: 'quit' });
  assert.equal(befriendWaitList(kc).length, 1);
  const ken2 = new Bot(world, 'ケン');
  const d = drive(ken2, ['いいえ']);
  await ken2.login();
  ken2.send({ t: 'play', id: kc.id });
  assert.ok(await settleSome(world, [ken2]));
  assert.equal(d.log.length, 1);
  assert.equal(monsters(kc).length, 0);
  assert.equal(kc.befriendWait, undefined);
});

test('連戦で 3ひき: 1つの 一らんで えらぶ（1ぴき えらんで 残りは ことわる・もどる・みんな）', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [, ken] = bots;
  const [, kc] = chars;
  const put = () => { for (const sp of ['pururin', 'goblin', 'wolf']) queueBefriendWait(kc, sp, 1, 'パパ'); };
  const [P, G, W] = ['pururin', 'goblin', 'wolf'].map((k) => MONSTERS[k].name);
  put();
  let d = drive(ken, [G, '残りは断る', 'もどる', '残りは断る', '断る']);
  assert.ok(await settleSome(world, bots));
  d.done();
  assert.deepEqual(d.log[0][1], ['みんな仲間にする', P, G, W, 'みんな断る']);
  assert.match(d.log[1][0], /が仲間になった！\nどの魔物を仲間にする？$/);
  assert.deepEqual(d.log[1][1], [P, W, '残りもみんな仲間にする', '残りは断る']);
  assert.deepEqual(d.log[2], ['本当に、2ひきとも断る？', ['もどる', '断る'], 'もどる']);
  assert.equal(d.log.length, 5);
  assert.deepEqual(monsters(kc).map((e) => e.species), ['goblin']);
  assert.equal(kc.befriendWait, undefined);
  assert.equal(scripts(ken).filter((m) => m.steps.some((st) => st[0] === 'say' && /3ひき、\nケンの仲間に/.test(st[2]))).length, 1, '文の まどは 1回');
  // みんな
  put();
  d = drive(ken, ['みんな仲間にする']);
  assert.ok(await settleSome(world, bots));
  d.done();
  assert.equal(d.log.length, 1, 'まどは 1つ');
  assert.deepEqual(monsters(kc).map((e) => e.species), ['goblin', 'pururin', 'goblin', 'wolf']);
  assert.ok(!(kc.partyKeys || []).length, 'みんな 酒場で 待つ');
  put();
  d = drive(ken, [W, '残りもみんな仲間にする']);
  assert.ok(await settleSome(world, bots));
  d.done();
  assert.equal(d.log.length, 2);
  assert.equal(kc.befriendWait, undefined);
  assert.deepEqual(monsters(kc).slice(4).map((e) => e.species), ['wolf', 'pururin', 'goblin']);
  // さいごの 1ぴきは「はい／いいえ」
  put();
  d = drive(ken, [P, G, 'いいえ']);
  assert.ok(await settleSome(world, bots));
  d.done();
  assert.deepEqual(d.log[2][1], ['はい', 'いいえ']);
  assert.equal(monsters(kc).length, 9);
  assert.equal(kc.befriendWait, undefined);
});

test('連戦で 2ひき・酒場の あきは 1つ: 入る 分だけ 入り、いっぱいに なったら ふだんの 4たく', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [, ken] = bots;
  const [, kc] = chars;
  fillRoster(kc, ROSTER_MAX - 1);
  queueBefriendWait(kc, 'pururin', 1, 'パパ');
  queueBefriendWait(kc, 'wolf', 1, 'パパ');
  const d = drive(ken, [PURU, 'はい', 'だれかとさよならする', (q, opts) => opts[0]]);
  assert.ok(await settleSome(world, bots));
  d.done();
  assert.ok(!d.log[0][1].includes('みんな仲間にする'), '入りきらない 時は「みんな」を 出さない');
  assert.equal(d.log[2][0], `${MONSTERS.wolf.name}のために、どうする？`);
  assert.equal(kc.companions.length, ROSTER_MAX);
  assert.ok(kc.companions.some((e) => e.species === 'pururin') && kc.companions.some((e) => e.species === 'wolf'));
  assert.equal(kc.befriendWait, undefined);
});

test('ならびの 大きさ（30で 3KB たらず）・空の 上では 出さない・askLetGo は ほかの 台本を とじない', async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [papa, ken] = bots;
  const [, kc] = chars;
  for (let i = 0; i < BEFRIEND_WAIT_MAX; i++) queueBefriendWait(kc, 'pururin', 1, 'ケンタロウくん');
  assert.equal(BEFRIEND_WAIT_MAX, 30);
  assert.ok(JSON.stringify(kc.befriendWait).length < 3000);
  ken.s.flying = true;
  assert.equal(checkBefriendWait(world, ken.s), false);
  ken.s.flying = false;
  assert.ok(askLetGo(world, ken.s), '手が あいて いる');
  assert.ok(runScript(world, papa.s, 'bond_dream'));
  assert.equal(askLetGo(world, papa.s), false);
  assert.equal(papa.s.busy, 'script');
  papa.s.busy = 'battle';
  assert.equal(askLetGo(world, papa.s), false);
});
