// 第118回 R4: 家族の 答え「家族では 止めない」（docs/plan-r118-trim.md の R4の 実装メモ）
//   ・人が 動かす 家族の キャラが 2人 以上（家族の 戦い）は、ウェイトの 設定に かかわらず 選ぶ 間も ゲージが たまる
//   ・1人で 遊ぶ 時（酒場の 仲間・魔物の 仲間は 人に 数えない）だけ ウェイトの 設定（はじめから ON）が きく
//   ・とちゅう参加で 2人に なったら 止めない・1人に もどったら ウェイトに もどる
//   ・ボスの 前ぶれ（b.tell）: 家族の 戦いは R2 より 前の 形（1つの まどに つき 20びょうまで）。1人の 時は R2 の まま
//   ・魔物の 闘技場の その場の 対戦も 止めない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { addMonsterEntry } from '../public/js/shared/world/party.js';
import { Battle, pub, familyFight } from '../public/js/shared/battle.js';
import { TELL_HOLD_MAX } from '../public/js/shared/battle-tell.js';
import { DAY_MS } from '../public/js/shared/world/clock.js';
import { checkText } from '../tools/kanji-check.mjs';
import { Bot, tickN } from './helpers.js';

const src = (p) => fs.readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
const ch = (name, id) => ({ id, name, job: 'warrior', level: 20, jobs: { warrior: { lv: 1, b: 0 } }, equip: {}, hp: 200 });
const human = (name, id, sid, auto = false) => ({ char: ch(name, id), kind: 'player', controller: sid, auto });

function battle(allies, { wait = true, tell = null, tellAll = false } = {}) {
  const b = new Battle({ rng: makeRng(7), wait, canFlee: false, allies, enemies: ['golem'] });
  b.flush();
  b.lock = 0;
  for (const e of b.enemies) e.atb = 0;
  b.tell = tell;
  b.tellAll = tellAll;
  return b;
}
function run(b, ms, step = 100) {
  const evs = [];
  for (let t = 0; t < ms; t += step) {
    b.queue = [];
    b.lock = 0;
    evs.push(...b.tick(step));
  }
  return evs;
}
const moved = (b) => b.enemies.some((e) => e.atb > 0);

test('R4: 1人なら 選ぶ 間 止まる・家族 2人なら ウェイト ON でも 止まらない', () => {
  // 1人 ＋ 酒場の 仲間（自動）: 止まる
  const solo = battle([human('パパ', 'p', 's1'), { char: ch('ミーナ', 'm'), kind: 'support', controller: null, auto: true }]);
  assert.equal(solo.family(), false);
  assert.equal(solo.waitNow(), true);
  const [papa, mina] = solo.allies;
  papa.atb = 100;
  papa.ready = true;
  mina.atb = 10;
  run(solo, 2000);
  assert.equal(mina.atb, 10, '仲間も 止まる');
  assert.ok(!moved(solo), '敵も 止まる');
  // 1人 ＋「めいれいさせろ」の 仲間（人が 動かすが 人には 数えない）・魔物の 仲間: 1人の あつかい
  const manual = battle([human('パパ', 'p', 's1'), { char: ch('ミーナ', 'm'), kind: 'support', controller: 's1', auto: false }, { char: ch('スラ', 'x'), kind: 'monster', controller: 's1', auto: false }]);
  assert.equal(manual.family(), false);
  manual.allies[0].atb = 100;
  manual.allies[0].ready = true;
  run(manual, 1000);
  assert.ok(!moved(manual), '仲間が いても 1人なら 止まる');
  // 家族 2人: ウェイト ON でも 止めない
  const fam = battle([human('パパ', 'p', 's1'), human('ユイ', 'y', 's2')]);
  assert.equal(fam.family(), true);
  assert.equal(fam.waitNow(), false);
  const [p2, yui] = fam.allies;
  p2.atb = 100;
  p2.ready = true;
  yui.atb = 10;
  const evs = run(fam, 1000);
  assert.ok(yui.atb > 10, 'ユイの ゲージは たまる');
  assert.ok(moved(fam), '敵も 進む');
  assert.ok(!evs.some((e) => e.t === 'hold'), '前ぶれが なければ 待つ しるしも ない');
  // 家族の 1人が オートでも 家族の 戦い（人の キャラが 2人）
  assert.equal(battle([human('パパ', 'p', 's1'), human('ユイ', 'y', 's2', true)]).family(), true);
  // ウェイト OFF の 家族も 進む
  const off = battle([human('パパ', 'p', 's1'), human('ユイ', 'y', 's2')], { wait: false });
  off.allies[0].atb = 100;
  off.allies[0].ready = true;
  run(off, 500);
  assert.ok(moved(off));
});

test('R4: とちゅう参加で 2人に なったら 止めない・馬車へ 入れかえて 1人に もどったら ウェイトに もどる', () => {
  const b = battle([human('パパ', 'p', 's1')]);
  const papa = b.allies[0];
  papa.atb = 100;
  papa.ready = true;
  run(b, 1000);
  assert.ok(!moved(b), '1人の 間は 止まる');
  const yui = b.joinAlly(human('ユイ', 'y', 's2'));
  b.flush();
  assert.equal(b.family(), true);
  run(b, 1000);
  assert.ok(moved(b), 'ユイが 来たら 止めない');
  // ユイが 馬車の 仲間と 入れかわる（fled）→ 人は パパ 1人
  const sup = b.swapAlly(yui.id, { char: ch('ガルド', 'g'), kind: 'support', controller: null, auto: true });
  assert.ok(sup);
  assert.equal(b.family(), false);
  for (const e of b.enemies) e.atb = 0;
  sup.atb = 20;
  run(b, 1000);
  assert.ok(!moved(b), '1人に もどると また 止まる');
  assert.equal(sup.atb, 20);
});

test('R4: 前ぶれ（tellAll）: 家族の 時は 1つの まどに つき 20びょうまで 待つ（席を はなれても 止まった ままに ならない）', () => {
  assert.equal(TELL_HOLD_MAX, 20000);
  const b = battle([human('パパ', 'p', 's1'), human('ユイ', 'y', 's2')], { tell: 'suck', tellAll: true });
  const [papa, yui] = b.allies;
  papa.atb = 100;
  papa.ready = true; // パパが 選んで いる（席を はなれた）
  yui.atb = 10;
  const e1 = run(b, 15000, 500);
  assert.ok(e1.some((e) => e.t === 'hold' && e.on === true && e.all === true), '「選ぶまで、待っているよ」');
  assert.equal(yui.atb, 10, 'tellAll の ボスは 味方も 止まる');
  assert.ok(!moved(b));
  const e2 = run(b, 7000, 500);
  assert.ok(e2.some((e) => e.t === 'hold' && e.on === false), '20びょうを こえると 流れる');
  assert.ok(moved(b) && yui.atb > 10);
  // 選び終わると かぞえは 0 から（次の まどは また 20びょう 待つ）
  papa.ready = false;
  papa.atb = 0;
  run(b, 200);
  assert.ok(!papa.tellMs);
  papa.atb = 100;
  papa.ready = true;
  for (const e of b.enemies) e.atb = 0;
  const e3 = run(b, 1000);
  assert.ok(e3.some((e) => e.t === 'hold' && e.on === true));
  assert.ok(!moved(b));
});

test('R4: 前ぶれ（tellAll で ない）: 家族の 時は 敵の ゲージだけ 止める（R2 より 前の 形）', () => {
  const b = battle([human('パパ', 'p', 's1'), human('ユイ', 'y', 's2')], { tell: 'x', tellAll: false });
  const [papa, yui] = b.allies;
  papa.atb = 100;
  papa.ready = true;
  yui.atb = 10;
  const evs = run(b, 3000);
  assert.ok(evs.some((e) => e.t === 'hold' && e.on === true && e.all === false));
  assert.ok(!moved(b), '敵は 止まる');
  assert.ok(yui.atb > 10, '味方は 進む');
});

test('R4: 前ぶれ: 1人の 時は R2 の まま（ウェイト OFF でも かぎり なく 待つ・ウェイト ON は しるしを 出さない）', () => {
  const off = battle([human('パパ', 'p', 's1'), { char: ch('ミーナ', 'm'), kind: 'support', controller: null, auto: true }], { wait: false, tell: 'suck', tellAll: true });
  off.allies[0].atb = 100;
  off.allies[0].ready = true;
  off.allies[1].atb = 10;
  const evs = run(off, 30000, 500);
  assert.ok(evs.some((e) => e.t === 'hold' && e.on === true && e.all === true));
  assert.ok(!evs.some((e) => e.t === 'hold' && e.on === false), '30びょう たっても 待つ');
  assert.ok(!moved(off));
  assert.equal(off.allies[1].atb, 10);
  const on = battle([human('パパ', 'p', 's1')], { wait: true, tell: 'suck', tellAll: true });
  on.allies[0].atb = 100;
  on.allies[0].ready = true;
  const ev2 = run(on, 30000, 500);
  assert.ok(!ev2.some((e) => e.t === 'hold'));
  assert.ok(!moved(on));
});

test('R4: 画面も 同じ きまり（familyFight は 画面の 味方の 写しでも 数えられる）', () => {
  const fam = battle([human('パパ', 'p', 's1'), human('ユイ', 'y', 's2'), { char: ch('ミーナ', 'm'), kind: 'support', controller: 's1', auto: false }]);
  assert.equal(familyFight(fam.combatants.map(pub)), true);
  const solo = battle([human('パパ', 'p', 's1'), { char: ch('ミーナ', 'm'), kind: 'support', controller: 's1', auto: false }]);
  assert.equal(familyFight(solo.combatants.map(pub)), false);
  // 馬車に もどった 人（fled）は 数えない
  const list = fam.combatants.map(pub);
  list[1].fled = true;
  assert.equal(familyFight(list), false);
  const cb = src('js/client/battle.js');
  assert.match(cb, /if \(familyFight\(this\.c\.values\(\)\)\) return false;/);
  assert.match(cb, /this\.tellHoldAll = !!ev\.all;/);
  // 設定の 説明
  const m = src('js/client/ui/menu.js');
  assert.match(m, /（初めはON）。家族で戦う時は止まらない。/);
  assert.deepEqual(checkText('家族で戦う時は止まらない。').filter((p) => p.kind !== 'kana'), []);
});

// ───────────── サーバー ─────────────
test('R4（サーバー）: 1人の 戦いは 止まる → 家族が とちゅうから 入ると 止まらない', { timeout: 60000 }, async () => {
  const t0 = Date.now();
  const world = new GameWorld({ offline: false, rng: makeRng(1186), checkPassword: () => true, rateLimit: false, now: () => 0.3 * DAY_MS + (Date.now() - t0) });
  const papa = new Bot(world, 'パパ');
  const kid = new Bot(world, 'ユイ');
  await papa.login();
  await kid.login();
  await papa.createAndPlay('warrior');
  await kid.createAndPlay('mage');
  await papa.settle();
  await kid.settle();
  papa.send({ t: 'party', action: 'invite', sid: kid.s.id });
  kid.send({ t: 'party', action: 'accept' });
  assert.equal(papa.party.members.length, 2);
  for (const x of [papa, kid]) { x.s.map = 'overworld'; x.s.x = FIELD.x; x.s.y = FIELD.y; }
  // パパだけで 戦いを 始める（ユイは 遠くに いて 入らない）
  kid.s.x = FIELD.x + 40;
  const ctx = startFieldBattle(world, papa.s, { id: 'r118d', sp: 'golem', group: ['golem'], zone: 'outskirts', table: 'outskirts', busy: false });
  const b = ctx.battle;
  for (const e of b.enemies) { e.atk = 1; e.hp = e.maxHp = 99999; }
  papa.queue = [];
  assert.ok(!b.allies.some((a) => a.controller === kid.s.id), 'ユイは まだ 入って いない');
  assert.equal(b.wait, true, 'はじめから ウェイト');
  assert.equal(b.family(), false);
  const pa = b.allies.find((a) => a.charId === papa.char.id);
  pa.atb = 100;
  pa.ready = true;
  for (const e of b.enemies) e.atb = 0;
  await tickN(world, 20);
  assert.ok(b.enemies.every((e) => e.atb === 0), '1人で 選んで いる 間は 止まる');
  // ユイが かけつける
  kid.s.x = FIELD.x + 1;
  kid.send({ t: 'joinBattle', sid: papa.s.id });
  assert.ok(ctx.sids.includes(kid.s.id), 'ユイが 入った');
  kid.queue = [];
  assert.equal(b.family(), true);
  pa.ready = true;
  await tickN(world, 10);
  assert.ok(b.enemies.some((e) => e.atb > 0), '家族が 2人に なると 止まらない');
  assert.equal(kid.msgs.filter((m) => m.t === 'battleStart').pop().snap.wait, true, '画面には 設定（家族かは 画面が 数える）');
});

test('R4（サーバー）: 魔物の 闘技場の その場の 対戦は 止めない', { timeout: 60000 }, async () => {
  const clock = { t: 1_800_000_000_000 };
  const world = new GameWorld({ offline: false, rng: makeRng(1187), checkPassword: () => true, rateLimit: false, now: () => clock.t });
  class LiveBot extends Bot {
    onMsg(m) {
      if (m.t === 'battleStart') {
        this.msgs.push(m);
        this.inBattle = true;
        return;
      }
      super.onMsg(m);
    }
  }
  const mk = async (name) => {
    const bot = new LiveBot(world, name);
    await bot.login('x');
    await bot.createAndPlay('warrior');
    await bot.settle();
    const c = world.data.characters[bot.char.id];
    c.flags.monster_bond = true;
    for (const sp of ['pururin_knight', 'wolf', 'dark_bat', 'fuwari', 'frog']) addMonsterEntry(c, sp, 16);
    c.companions[0].char.tactics = 'manual';
    bot.s.repelUntil = 1e15;
    Object.assign(bot.s, { map: 'monarena', x: 13.5, y: 13.5 });
    return { bot, c, keys: c.companions.map((e) => e.key) };
  };
  const A = await mk('ソラ');
  const B = await mk('ユイ');
  const live = (bot, msg) => {
    const from = bot.msgs.length;
    bot.send({ t: 'svc', kind: 'monlive', ...msg });
    return bot.msgs.slice(from).filter((m) => m.t === 'svcRes').pop();
  };
  const last = (bot) => bot.msgs.filter((m) => m.t === 'monLive').pop();
  assert.equal(live(A.bot, { op: 'invite', sid: B.bot.s.id, even: false }).ok, true);
  const ask = last(B.bot);
  assert.equal(live(B.bot, { op: 'answer', id: ask.id, ok: true }).ok, true);
  assert.equal(live(A.bot, { op: 'team', id: ask.id, team: A.keys.slice(0, 4) }).ok, true);
  assert.equal(live(B.bot, { op: 'team', id: ask.id, team: B.keys.slice(0, 4) }).go, true);
  for (let i = 0; i < 2; i++) {
    for (const x of [A.bot, B.bot]) x.flushQueue();
    await tickN(world, 1);
  }
  const ctx = [...world.battles.values()].find((x) => x.live?.id === ask.id);
  assert.ok(ctx);
  const b = ctx.battle;
  assert.equal(b.family(), true);
  assert.equal(b.wait, false);
  // ソラの「めいれいさせろ」の 魔物が 選んで いる 間も 進む
  const mine = b.allies.find((a) => a.controller === A.bot.s.id && !a.auto);
  assert.ok(mine);
  mine.atb = 100;
  mine.ready = true;
  for (const e of b.enemies) e.atb = 0;
  for (let i = 0; i < 10; i++) {
    b.queue = [];
    b.lock = 0;
    b.tick(100);
  }
  assert.ok(b.enemies.some((e) => e.atb > 0));
});
