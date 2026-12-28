// 第131回 M: 家族の だれかの 冒険に 加わって いる 時、自分の 酒場が いっぱいでも ふだんと 同じ「どうする？」で 選べる
//   家族の 声（2026-12-13）「誰かの冒険に加わっている時に、酒場がいっぱいだと仲間にならない。普段の時と同じように、どうするか選ばせて」
//   world/recruit-share.js（shareBefriend → queueBefriendWait・checkBefriendWait）・world/world.js（offerBefriend の opts.wait・tick）
//   world/scripts.js（'befriend' で dropBefriendWait）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { gainExp, expForLevel, computeStats, newMonsterCompanion } from '../public/js/shared/stats.js';
import { ROSTER_MAX } from '../public/js/shared/data/companions.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { addMonsterEntry, ensureStorage } from '../public/js/shared/world/party.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
import {
  shareBefriend, queueBefriendWait, befriendWaitList, dropBefriendWait, checkBefriendWait, BEFRIEND_WAIT_MAX,
} from '../public/js/shared/world/recruit-share.js';
import { checkFile } from '../tools/kanji-check.mjs';
import { Bot, tickN } from './helpers.js';

const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
const clone = (x) => JSON.parse(JSON.stringify(x));
const PURU = MONSTERS.pururin.name;
const QUESTION = `${PURU}のために、どうする？`;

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

// 仲間を いっぱい（ROSTER_MAX）に（ゴブリン Lv1。配合できない）。pair … Lv12 の 2ひきを 先に（配合できる）
function fillRoster(c, { pair = false } = {}) {
  c.companions = [];
  c.partyKeys = [];
  c.monsterSeq = 1;
  const keys = pair ? [addMonsterEntry(c, 'wolf', 12).key, addMonsterEntry(c, 'frog', 12).key] : [];
  while (c.companions.length < ROSTER_MAX) {
    const i = c.companions.length + 1;
    const key = `m${c.monsterSeq++}`;
    c.companions.push({ key, kind: 'monster', species: 'goblin', char: newMonsterCompanion({ id: `${c.id}:${key}`, name: `ゴブ${i}`, species: 'goblin', level: 1 }) });
  }
  return keys;
}

function fight(world, bot, group = ['pururin']) {
  const ms = world.mapStates.get(bot.s.map) || (world.tick(1), world.mapStates.get(bot.s.map));
  const sym = { id: 'r131' + Math.random(), sp: group[0], group, table: 'outskirts', zone: 'outskirts', x: bot.s.x, y: bot.s.y, busy: false, stun: 0, state: 'wander' };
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
const toasts = (bot, from = 0) => bot.msgs.slice(from).filter((m) => m.t === 'toast').map((m) => m.text);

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

test('加わって いる 人（ケン）の 酒場が いっぱい → ケンだけに ふだんと 同じ まど → 預かり所へ送る → 仲間に なる', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family();
  const [papa, yui, ken] = bots;
  const [pc, yc, kc] = chars;
  fillRoster(kc);
  const d = drive(ken, ['はい', '預かり所へ送る', (q, opts) => opts[0]]);
  const restore = forceBefriend(world);
  papa.choice = 0;
  const n = { papa: papa.msgs.length, ken: ken.msgs.length };
  fight(world, papa);
  assert.ok(papa.inBattle && yui.inBattle && ken.inBattle, '3人で 戦う');
  assert.ok(await settleSome(world, bots));
  restore();
  d.done();
  // リーダーと ユイは 今の まま
  assert.equal(monsters(pc).length, 1);
  assert.equal(monsters(yc).length, 1);
  assert.ok(said(papa, /なんと.*が起き上がり/, n.papa), 'リーダーは ふだんと 同じ ことば');
  assert.ok(!said(papa, /ケン/, n.papa), 'リーダーの まどに ほかの 人の 事は 出ない');
  assert.ok(toasts(papa).some((t) => t === `ケンが、${PURU}を仲間にした！`), '短い 知らせ');
  assert.ok(!choicesOf(papa, n.papa).some((st) => st[1] === QUESTION), 'リーダーには ケンの まどは 出ない');
  assert.ok(!choicesOf(yui).some((st) => st[1] === QUESTION), 'ユイにも 出ない');
  // ケン: ふだんと 同じ「はい／いいえ」→ 4たく（配合できる 組が ないので 3つ）
  assert.ok(said(ken, /パパと一緒に倒した.+が\n起き上がり、ケンの仲間に/, n.ken));
  assert.equal(d.log[0][0], `${PURU}を仲間にしてあげますか？`);
  assert.deepEqual(d.log[1], [QUESTION, ['預かり所へ送る', 'だれかとさよならする', 'やめる'], '預かり所へ送る']);
  assert.ok(said(ken, /仲間がいっぱいだ/, n.ken));
  assert.ok(!toasts(ken).some((t) => /入れなかった/.test(t)), '前の「入れなかった」は 出ない');
  // 1ぴき 預かり所へ → ぷるりんが 入る
  assert.equal(kc.companions.length, ROSTER_MAX);
  assert.ok(kc.companions.some((e) => e.species === 'pururin'), 'ケンの 仲間に なった');
  assert.equal(ensureStorage(kc).storage.length, 1, '1ぴき 預かり所へ');
  assert.equal(kc.bestiary.pururin.friend, 1);
  assert.equal(kc.befriendWait, undefined, 'えらび おわったら けす');
  assert.ok(!ken.s.busy && !ken.s.befriendOffer);
});

test('ケンが「はい」の あと えらんで いる 間に 冒険が 進んでも、パパたちは 止まらない・魔物は 待っている（さよならで 入れる）', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family();
  const [papa, yui, ken] = bots;
  const [pc, , kc] = chars;
  fillRoster(kc);
  const restore = forceBefriend(world);
  papa.choice = 0;
  fight(world, papa);
  // ケンは まだ へんじを しない（けっかの まども とじない）
  ken.keepResult = true;
  assert.ok(await settleSome(world, [papa, yui]));
  restore();
  assert.equal(monsters(pc).length, 1);
  assert.equal(kc.befriendWait.length, 1, 'ケンの 魔物は 待っている');
  assert.ok(!scripts(ken).some((m) => m.steps.some((st) => st[0] === 'choice' && st[1] === `${PURU}を仲間にしてあげますか？`)), 'けっかを 読んでいる 間は 出さない');
  // ケンが けっかの まどを とじる → まどが 出る（でも まだ こたえない）
  ken.queue = [];
  ken.send({ t: 'resultDone' });
  ken.inBattle = false;
  await tickN(world, 3);
  assert.equal(ken.s.busy, 'script', 'ケンだけ まどが 出ている');
  assert.ok(!papa.s.busy && !yui.s.busy, 'パパと ユイは 動ける');
  // 「はい」→ どうやって あけるか（4たく）を 考えて いる
  for (let i = 0; i < 20 && !choicesOf(ken).some((st) => st[1] === QUESTION); i++) {
    const last = scripts(ken).at(-1);
    ken.queue = [];
    ken.send({ t: 'ack', runId: last.runId, n: last.n, choice: 0 });
    await tickN(world, 1);
  }
  assert.ok(choicesOf(ken).some((st) => st[1] === QUESTION));
  // その 間に パパたちは 次の 戦いへ（ケンは 入らない。えらびなおしに しない）
  ken.queue = [];
  papa.s.invuln = 0;
  yui.s.invuln = 0;
  fight(world, papa, ['goblin']);
  assert.ok(papa.inBattle && yui.inBattle);
  assert.ok(!ken.inBattle, 'えらんで いる ケンは 戦いに 引きこまない');
  assert.ok(await settleSome(world, [papa, yui]));
  assert.equal(kc.befriendWait.length, 1, 'まだ 待っている');
  // ケンが こたえる: はい → だれかとさよならする → さいしょの 人
  ken.queue = [];
  // まどの へんじは 1つ前の 台本の 物なので、通信が 切れた 時と 同じく 出しなおす
  world.disconnect(ken.s, ken.conn);
  const ken2 = new Bot(world, 'ケン');
  const d2 = drive(ken2, ['だれかとさよならする', (q, opts) => opts[0]]);
  await ken2.login();
  ken2.send({ t: 'play', id: kc.id });
  assert.ok(await settleSome(world, [ken2, papa, yui]));
  d2.done();
  assert.ok(kc.companions.some((e) => e.species === 'pururin'), '待っていた 魔物が 入った');
  assert.equal(kc.companions.length, ROSTER_MAX);
  assert.ok(!kc.companions.some((e) => e.char.name === 'ゴブ1'), 'さよならした');
  assert.equal(kc.befriendWait, undefined);
});

test('配合して あける（その 人の 酒場の 配合の 画面）→ 配合 → 仲間に なる', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [papa, ken] = bots;
  const [, kc] = chars;
  const [a, b] = fillRoster(kc, { pair: true });
  let ui = null;
  const d = drive(ken, ['はい', '配合してあける'], (kind, data) => {
    ui = { kind, data };
    ken.send({ t: 'svc', kind: 'tavern', action: 'breed', a, b });
  });
  const restore = forceBefriend(world);
  papa.choice = 0;
  fight(world, papa);
  assert.ok(await settleSome(world, bots));
  restore();
  d.done();
  assert.equal(ui?.kind, 'tavern');
  assert.equal(ui.data.makeRoom.name, PURU, '画面の 上に まっている 魔物');
  assert.equal(ui.data.roster.length, ROSTER_MAX, 'ケンの 酒場');
  assert.deepEqual(d.log[1][1], ['配合してあける', '預かり所へ送る', 'だれかとさよならする', 'やめる']);
  assert.ok(!kc.companions.some((e) => e.key === a || e.key === b), '親は 旅立った');
  assert.ok(kc.companions.some((e) => e.species === 'pururin'));
  assert.equal(kc.companions.length, ROSTER_MAX);
  assert.equal(kc.befriendWait, undefined);
});

test('いいえ・やめる なら 入らない（待っている 魔物も 消える）', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [papa, ken] = bots;
  const [, kc] = chars;
  fillRoster(kc);
  const before = clone(kc.companions);
  const d = drive(ken, ['はい', 'やめる']);
  const restore = forceBefriend(world);
  papa.choice = 0;
  fight(world, papa);
  assert.ok(await settleSome(world, bots));
  restore();
  d.done();
  assert.deepEqual(kc.companions, before);
  assert.ok(said(ken, /さびしそうに去っていった/));
  assert.equal(kc.befriendWait, undefined);
});

test('戦いの とちゅうで 通信が とぎれた 人: 魔物は キャラに 残り、もどった 時に えらべる（セーブ・データ合わせも）', { timeout: 120000 }, async () => {
  const { world, bots, chars } = await family(['パパ', 'ケン']);
  const [papa, ken] = bots;
  const [, kc] = chars;
  fillRoster(kc);
  const restore = forceBefriend(world);
  papa.choice = 0;
  fight(world, papa);
  assert.ok(ken.inBattle);
  world.disconnect(ken.s, ken.conn);
  ken.inBattle = false;
  assert.ok(await settleSome(world, [papa]));
  restore();
  assert.equal(befriendWaitList(kc).length, 1, 'キャラに 残る');
  assert.equal(kc.tavernNews, undefined, '「入れなかった」の 知らせは 残さない');
  // セーブ・データ合わせで 消えない
  assert.equal(befriendWaitList(upgradeSave({ version: 1, characters: { [kc.id]: clone(kc) } }).data.characters[kc.id]).length, 1);
  const base = clone(kc);
  delete base.befriendWait;
  assert.equal(befriendWaitList(mergeChars(base, clone(base), clone(kc))).length, 1);
  // もどる → まど → はい → 預かり所へ送る
  const ken2 = new Bot(world, 'ケン');
  const d = drive(ken2, ['はい', '預かり所へ送る', (q, opts) => opts[0]]);
  await ken2.login();
  ken2.send({ t: 'play', id: kc.id });
  // 戦いの けっかを 読みおわってから（ほんとうの 画面と 同じ）
  await tickN(world, 3);
  assert.ok(!ken2.s.busy, 'けっかの まどの 間は まだ 出さない');
  ken2.send({ t: 'resultDone' });
  assert.ok(await settleSome(world, [ken2, papa]));
  d.done();
  assert.ok(said(ken2, /パパと一緒に倒した/));
  assert.ok(kc.companions.some((e) => e.species === 'pururin'));
  assert.equal(kc.befriendWait, undefined);
});

test('待っている 魔物の ならび（30まで・こわれた 物は 無視・手が ふさがって いる 時は 出さない）', async () => {
  const c = { name: 'ケン' };
  for (let i = 0; i < BEFRIEND_WAIT_MAX + 2; i++) assert.ok(queueBefriendWait(c, 'pururin', 1, `p${i}`));
  assert.equal(c.befriendWait.length, BEFRIEND_WAIT_MAX);
  assert.equal(c.befriendWait[0].from, 'p2', '古い 物から 消える');
  assert.ok(!queueBefriendWait(c, 'nanika', 1, 'x'), '知らない 魔物は 入れない');
  c.befriendWait.push(null, { id: 'z', species: 'nanika' }, 'こわれた');
  assert.equal(befriendWaitList(c).length, BEFRIEND_WAIT_MAX);
  for (const w of befriendWaitList(c)) dropBefriendWait(c, w.id);
  assert.equal(c.befriendWait, undefined);
  dropBefriendWait({}, 'x');
  assert.equal(befriendWaitList({ befriendWait: 'こわれた' }).length, 0);
  // 手が ふさがって いる 時（台本・戦い・けっか・いない）は 出さない
  const world = new GameWorld({ offline: true, rng: makeRng(3), rateLimit: false });
  const bot = new Bot(world, 'ケン');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const kc = world.data.characters[bot.char.id];
  queueBefriendWait(kc, 'pururin', 1, 'パパ');
  for (const [k, v] of [['busy', 'battle'], ['away', true], ['battleId', 'b1']]) {
    bot.s[k] = v;
    assert.equal(checkBefriendWait(world, bot.s), false, k);
    bot.s[k] = k === 'away' ? false : null;
  }
  bot.s.reading = true;
  bot.s.invuln = 1000;
  assert.equal(checkBefriendWait(world, bot.s), false, 'けっかを 読んでいる');
  bot.s.reading = false;
  bot.s.invuln = 0;
  // こわれた 物だけなら 消すだけ
  kc.befriendWait = [{ id: 'z', species: 'nanika' }];
  assert.equal(checkBefriendWait(world, bot.s), false);
  assert.equal(kc.befriendWait, undefined);
  // ひとりでも、待って いれば 出す（パーティーを ぬけた あと など）
  queueBefriendWait(kc, 'pururin', 1, 'パパ');
  bot.choice = 1;
  await tickN(world, 2);
  assert.ok(await bot.settle());
  assert.ok(said(bot, /パパと一緒に倒した/));
  assert.equal(kc.befriendWait, undefined);
});

test('shareBefriend: いっぱいの 人も あいて いる 人も、同じように 待っている 魔物に なる（かってに 入らない）', () => {
  const world = new GameWorld({ offline: true, rng: makeRng(5), rateLimit: false });
  const full = { id: 'k', name: 'ケン', companions: [], monsterSeq: 1 };
  for (let i = 0; i < ROSTER_MAX; i++) full.companions.push({ key: `m${i + 1}`, kind: 'monster', species: 'goblin', char: newMonsterCompanion({ id: `k:m${i + 1}`, name: `ゴブ${i}`, species: 'goblin', level: 1 }) });
  const room = { id: 'y', name: 'ユイ', companions: [], monsterSeq: 1 };
  world.data.characters.k = full;
  world.data.characters.y = room;
  const asked = shareBefriend(world, { char: { name: 'パパ' } }, 'pururin', 1, ['k', 'y']);
  assert.deepEqual(asked, ['k', 'y']);
  assert.equal(full.companions.length, ROSTER_MAX);
  assert.deepEqual(befriendWaitList(full).map((w) => [w.species, w.from]), [['pururin', 'パパ']]);
  assert.equal(full.tavernNews, undefined);
  assert.deepEqual(befriendWaitList(room).map((w) => [w.species, w.from]), [['pururin', 'パパ']]);
  assert.equal(room.companions.length, 0);
  assert.equal(room.tavernNews, undefined);
});

test('文字の チェック（さわった ファイル）', () => {
  for (const f of ['public/js/shared/world/recruit-share.js', 'public/js/shared/world/scripts.js', 'public/js/shared/world/world.js']) {
    assert.deepEqual(checkFile(f), [], f);
  }
});
