// 第137回 T: 仲間の 上限 40 → 100
//   1. 40ひきまでの 古い セーブは そのまま 続けられて 100まで ふやせる・100ひき（＋ 預かり 200）の 引っこしコードも もとどおり
//   2. 'self' は かわった 仲間だけ 送る（shared/slim-self.js）: 画面の キャラは いつも サーバーと 同じ・前の 版の 画面には 全部
//   3. 配合の さがし表（作れる魔物から 選ぶ）: 近道の 計算（monsterPower・覚えて おく 候補）は もとの 計算と まったく 同じ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTER_FRIENDS, ROSTER_MAX, breedCandidates, breedCandMemo } from '../public/js/shared/data/companions.js';
import { gainExp, expForLevel, monsterPower } from '../public/js/shared/stats.js';
import { bareStats, powerScore, breedForecast, breedTrend, breedTrendMemo } from '../public/js/shared/breed-calc.js';
import { breedParents, breedMatrix, kidList } from '../public/js/shared/breed-finder.js';
import { addMonsterEntry, recruitNpc, tavernInfo, STORAGE_MAX } from '../public/js/shared/world/party.js';
import { depositMonster } from '../public/js/shared/world/storage.js';
import { breedMonsters } from '../public/js/shared/world/breed.js';
import { repairChar, upgradeSave } from '../public/js/shared/world/save.js';
import { exportCode, parseCode, splitCode, LINE_MAX } from '../public/js/shared/world/transfer.js';
import { packSelf, unpackSelf } from '../public/js/shared/slim-self.js';
import { typicalChar } from './transfer-big-save.js';
import { Bot } from './helpers.js';

const copy = (v) => JSON.parse(JSON.stringify(v));
const SPS = Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp]);

// slim: true … 今の 画面（軽い 'self' を 読む）と 同じ ように うけとる ロボット
class SlimBot extends Bot {
  onMsg(m) {
    if (m.t === 'self') {
      this.sizes = [...(this.sizes || []), JSON.stringify(m).length];
      const char = unpackSelf(m.char, this.char);
      assert.ok(char, '軽い self が 読めない');
      m = { ...m, char };
    }
    super.onMsg(m);
  }

  async login() { this.send({ t: 'hello', slim: 1 }); return this.welcome; }
}
async function solo(seed, B = Bot, stored = 0, roster = ROSTER_MAX) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new B(world, 'ミオ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  const r = makeRng(seed + 1).next;
  gainExp(c, expForLevel(60) - c.exp);
  c.flags.monster_bond = true;
  const add = () => {
    const x = addMonsterEntry(c, SPS[Math.floor(r() * SPS.length)], 10 + Math.floor(r() * 80));
    assert.ok(x.ok, x.reason);
    Object.assign(x.char, { plus: Math.floor(r() * 40), bonus: { hp: Math.floor(r() * 90), str: Math.floor(r() * 30), mag: Math.floor(r() * 30) } });
    return c.companions.at(-1);
  };
  c.storage = [];
  while (c.storage.length < stored) c.storage.push(add()) && c.companions.pop();
  for (const id of ['npc_gard', 'npc_mina']) recruitNpc(world, bot.s, id, { join: false });
  while (c.companions.length < roster) add();
  return { world, bot, c };
}

test('古い セーブ（40ひき）は そのまま・100まで ふやせる・100で いっぱい', async () => {
  assert.equal(ROSTER_MAX, 100);
  const { c } = await solo(11, Bot, 0, 40);
  const old = copy(c);
  const up = upgradeSave({ version: 1, characters: { [c.id]: copy(c) } }).data.characters[c.id];
  assert.deepEqual(up.companions.map((e) => [e.key, e.species, e.char.level, e.char.name]), old.companions.map((e) => [e.key, e.species, e.char.level, e.char.name]));
  for (let i = 40; i < 100; i++) assert.ok(addMonsterEntry(up, 'pururin', 1).ok, `${i + 1}ひきめ`);
  const r = addMonsterEntry(up, 'pururin', 1);
  assert.ok(!r.ok && r.full && /100ひきまで/.test(r.reason), r.reason);
  assert.equal(new Set(up.companions.map((e) => e.key)).size, 100, '番号は かさならない');
});

test('引っ越しコード: 仲間 100・預かり 200 でも もとどおり（LINE の 1通に 入らない 時は 分かれる）', { timeout: 120000 }, async () => {
  const base = await typicalChar();
  for (const stored of [0, STORAGE_MAX]) {
    const { c } = await solo(12, Bot, stored);
    const ch = { ...copy(base), companions: copy(c.companions), storage: copy(c.storage), monsterSeq: c.monsterSeq };
    const code = exportCode(ch);
    const parts = splitCode(code);
    console.log(`仲間 100・預かり ${stored}: ${code.length}文字・${parts.length}通`);
    assert.ok(parts.length <= (stored ? 3 : 2) && parts.every((p) => p.length <= LINE_MAX), `${code.length}文字 ${parts.length}通`);
    const r = parseCode([...parts].reverse().join('\n'));
    assert.ok(r.ok, r.reason);
    const want = repairChar(copy(ch));
    assert.deepEqual(r.char.companions, want.companions);
    assert.deepEqual(r.char.storage, want.storage);
  }
});

test("'self' は かわった 仲間だけ: 画面の キャラは いつも サーバーと 同じ・ずっと 小さい", async () => {
  const { world, bot, c } = await solo(13, SlimBot, 60);
  const same = (why) => assert.deepEqual(bot.char, copy(c), why);
  const last = () => bot.sizes.at(-1);
  world.sendSelf(bot.s);
  same('はじめ');
  const full = last();
  world.sendSelf(bot.s);
  same('何も かわって いない');
  assert.ok(last() < full / 4, `${full} → ${last()}`);
  // 1ぴきだけ かわる
  c.companions[50].char.hp = 1;
  world.sendSelf(bot.s);
  same('HP');
  // あずける・配合・別れる・ならびが かわる
  assert.ok(depositMonster(world, bot.s, c.companions.find((e) => e.kind === 'monster').key).ok);
  world.sendSelf(bot.s);
  same('あずける');
  const [a, b] = c.companions.filter((e) => e.kind === 'monster' && e.char.level >= 10);
  const br = breedMonsters(world, bot.s, { a: a.key, b: b.key, name: 'ハイゴ' });
  assert.ok(br.ok, br.reason);
  world.sendSelf(bot.s);
  same('配合');
  c.companions.reverse();
  world.sendSelf(bot.s);
  same('ならび');
  // enter（全部）の あとは 全部から おぼえなおす: もとに もどった 値も 正しく 届く
  const e = c.companions[10].char, hp = e.hp;
  e.hp = hp + 7;
  bot.s.lastResync = 0;
  bot.send({ t: 'resync' });
  same('enter');
  e.hp = hp;
  world.sendSelf(bot.s);
  same('enter の あと もとの 値');
  // 読めなかった 時（ふつうは おきない）は 全部 もらいなおす
  assert.equal(unpackSelf({ id: c.id, companions: ['m999'] }, bot.char), null);
  bot.send({ t: 'selfAll' });
  assert.ok(last() > full / 2);
  same('selfAll');
});

test('前の 版の 画面（slim を 言わない）には 今までどおり 全部 送る・番号が かさなって いても こわれない', async () => {
  const { world, bot, c } = await solo(14, Bot, 5);
  for (let i = 0; i < 2; i++) world.sendSelf(bot.s);
  assert.deepEqual(bot.char, copy(c));
  const conn = { slim: true };
  const ch = { id: 'x', companions: [{ key: 'm1', char: { hp: 1 } }, { key: 'm1', char: { hp: 2 } }], storage: [{ key: 'm1', char: { hp: 3 } }] };
  let me = null;
  for (let i = 0; i < 3; i++) {
    me = unpackSelf(copy(packSelf(conn, ch)), me);
    assert.deepEqual(me, ch, `${i + 1}回め`);
  }
  // ほかの キャラに かわったら 全部
  const other = { ...copy(ch), id: 'y' };
  assert.deepEqual(copy(packSelf(conn, other)), other);
});

test('さがし表の 近道の 計算は もとの 計算と 同じ（全部の 魔物・レベル・＋・受けつぎ）', async () => {
  const r = makeRng(5).next;
  for (const sp of SPS) {
    for (let i = 0; i < 6; i++) {
      const x = { species: sp, level: 1 + Math.floor(r() * 180), plus: Math.floor(r() * 110), bonus: i ? { hp: Math.floor(r() * 300), mp: Math.floor(r() * 90), agi: Math.floor(r() * 90), heal: Math.floor(r() * 90) } : null };
      assert.equal(monsterPower(x.species, x.level, x.plus, x.bonus), powerScore(bareStats(x)), JSON.stringify(x));
    }
  }
  const { c } = await solo(15, Bot, 20);
  c.items.push({ id: 'rock_bangle', n: 1 });
  const ps = breedParents(c), memo = breedTrendMemo(), cmemo = breedCandMemo();
  for (let i = 0; i < ps.length; i += 3) {
    for (let j = i + 1; j < ps.length; j += 5) {
      const plain = breedCandidates(ps[i], ps[j], MONSTERS, c), fast = breedCandidates(ps[i], ps[j], MONSTERS, c, cmemo);
      const by = (l) => copy(l).sort((x, y) => (x.sp < y.sp ? -1 : 1));
      assert.deepEqual(by(fast.items), by(plain.items));
      const kid = plain.items[j % plain.items.length].sp;
      assert.equal(breedTrend(ps[i], ps[j], kid, 12, memo), breedForecast(ps[i], ps[j], kid, 12).trend);
    }
  }
});

test('仲間 100 ＋ 預かり 200: 酒場の 一覧・作れる魔物の 計算が 終わる', { timeout: 60000 }, async () => {
  const { world, bot, c } = await solo(16, Bot, STORAGE_MAX);
  const info = tavernInfo(world, bot.s);
  assert.equal(info.roster.length, 100);
  assert.equal(info.rosterMax, 100);
  assert.equal(info.stored.length, 200);
  const ps = breedParents(c), t = process.cpuUsage();
  const m = breedMatrix(ps, MONSTERS, c);
  console.log(`親 ${ps.length}ひき・${m.pairs}組・子 ${m.kids.size}種: ${Math.round(process.cpuUsage(t).user / 1000)}ミリ秒`);
  assert.equal(m.pairs, ps.length * (ps.length - 1) / 2);
  assert.ok(kidList(m.kids, MONSTERS).length > 50);
});
