// 魔物預かり所 60 → 200（H 係。docs/plan-job-quests-v2.md の 3 と「H 実装メモ」）
//   1. 200ぴきまで（仲間 40 は そのまま）・あいさつの 数・いっぱいの 時
//   2. 一覧の ならびかえ（預けた順・種族順・ランク順・レベル順）・さがす（名前の 一部。ひらがな・カタカナ・種類の 名前）・ページ（20ぴきずつ）
//   3. 引っこしコード: 預けた 200ぴきも もどる（大きい 時は 今の しくみで 何通かに 分かれる）・ふつうの セーブは 1通（7000字）の まま
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ROSTER_MAX, RACE_NAMES, rankIdx } from '../public/js/shared/data/companions.js';
import { gainExp, expForLevel } from '../public/js/shared/stats.js';
import { addMonsterEntry, STORAGE_MAX } from '../public/js/shared/world/party.js';
import { storageInfo, depositMonster } from '../public/js/shared/world/storage.js';
import { canStore } from '../public/js/shared/world/farewell.js';
import { exportCode, parseCode, splitCode, LINE_MAX } from '../public/js/shared/world/transfer.js';
import {
  STORAGE_PAGE, STORAGE_SORTS, sortStored, findStored, pageOf, storageView, nextStorageSort, storageSortName, storageSortOk,
} from '../public/js/shared/storage-view.js';
import { typicalChar } from './transfer-big-save.js';
import { checkFile } from '../tools/kanji-check.mjs';
import { Bot } from './helpers.js';

async function solo(seed = 71) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ミオ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(30) - c.exp);
  c.flags.monster_bond = true;
  return { world, bot, c };
}
const SP = ['pururin', 'wolf', 'frog', 'goblin', 'bat', 'mushroom'].filter((sp) => MONSTERS[sp]);

test('預かり所は 200ぴきまで（仲間 40 は そのまま）・あいさつも 200・いっぱいなら あずけられない', async () => {
  assert.equal(STORAGE_MAX, 200);
  assert.equal(ROSTER_MAX, 40);
  const { world, bot, c } = await solo();
  const info = storageInfo(world, bot.s);
  assert.equal(info.storageMax, 200);
  assert.match(info.hello, /200ぴき/);
  assert.ok(!/60/.test(info.hello));
  assert.match(info.hello, /親になれる/);
  // 199ぴきまで 入れて、あと 1ぴき あずけられる → 200 で いっぱい
  const base = addMonsterEntry(c, 'wolf', 5);
  const e0 = c.companions.find((e) => e.key === base.key);
  c.storage = [];
  while (c.storage.length < STORAGE_MAX - 1) c.storage.push({ ...e0, key: `m${600 + c.storage.length}`, char: { ...e0.char, id: `${c.id}:m${600 + c.storage.length}` } });
  assert.ok(canStore(c), 'まだ 送れる');
  const r = depositMonster(world, bot.s, base.key);
  assert.ok(r.ok, r.reason);
  assert.equal(c.storage.length, 200);
  const k2 = addMonsterEntry(c, 'frog', 5).key;
  const r2 = depositMonster(world, bot.s, k2);
  assert.ok(!r2.ok && r2.full && /200ひき/.test(r2.reason));
  assert.ok(!canStore(c));
});

test('一覧の ならびかえ: 預けた順・種族順（系統 → 図鑑 → レベル）・ランク順（高い 順）・レベル順', () => {
  assert.deepEqual(STORAGE_SORTS.map(([k]) => k), ['got', 'race', 'rank', 'level']);
  assert.equal(nextStorageSort('got'), 'race');
  assert.equal(nextStorageSort('level'), 'got', 'ひとまわり');
  assert.equal(storageSortName('rank'), 'ランク順');
  assert.equal(storageSortName('xx'), '預けた順');
  assert.ok(storageSortOk('race') && !storageSortOk('kind'));
  const list = [];
  for (let i = 0; i < 30; i++) list.push({ key: `m${i}`, name: `${MONSTERS[SP[i % SP.length]].name}${i}`, species: SP[i % SP.length], level: (i * 7) % 50 + 1 });
  assert.deepEqual(sortStored(list, 'got'), list);
  const byLv = sortStored(list, 'level');
  for (let i = 1; i < byLv.length; i++) assert.ok(byLv[i - 1].level >= byLv[i].level);
  const races = Object.keys(RACE_NAMES);
  const byRace = sortStored(list, 'race');
  for (let i = 1; i < byRace.length; i++) {
    const a = races.indexOf(MONSTERS[byRace[i - 1].species].race), b = races.indexOf(MONSTERS[byRace[i].species].race);
    assert.ok(a <= b, '系統の じゅん');
    if (byRace[i - 1].species === byRace[i].species) assert.ok(byRace[i - 1].level >= byRace[i].level, '同じ 種類は レベルの 高い 順');
  }
  const byRank = sortStored(list, 'rank');
  for (let i = 1; i < byRank.length; i++) assert.ok(rankIdx(byRank[i - 1].species, MONSTERS) >= rankIdx(byRank[i].species, MONSTERS), 'ランクの 高い 順');
  // もとの 一覧は かえない
  assert.equal(list[0].key, 'm0');
});

test('さがす（名前の 一部。ひらがな・カタカナ・種類の 名前でも）・ページ（20ぴきずつ）', () => {
  const list = [
    { key: 'a', name: 'プルリン', species: 'pururin', level: 3 },
    { key: 'b', name: 'ぷるちゃん', species: 'wolf', level: 9 },
    { key: 'c', name: 'ポチ', species: 'wolf', level: 5 },
    { key: 'd', name: 'Ｋｉｎｇ', species: 'frog', level: 7 },
  ];
  assert.deepEqual(findStored(list, 'ぷる').map((e) => e.key), ['a', 'b'], 'ひらがなで カタカナも');
  assert.deepEqual(findStored(list, 'プル').map((e) => e.key), ['a', 'b'], 'カタカナで ひらがなも');
  assert.deepEqual(findStored(list, 'king').map((e) => e.key), ['d'], '全角・大文字');
  assert.deepEqual(findStored(list, MONSTERS.wolf.name.slice(0, 2)).map((e) => e.key).sort(), ['b', 'c'], '種類の 名前');
  assert.equal(findStored(list, '').length, 4);
  assert.equal(findStored(list, ' ').length, 4);
  assert.equal(findStored(list, 'ないない').length, 0);
  // ページ
  const many = Array.from({ length: 200 }, (_, i) => ({ key: `m${i}`, name: `まもの${i}`, species: 'pururin', level: i % 99 + 1 }));
  assert.equal(STORAGE_PAGE, 20);
  const p0 = pageOf(many, 0);
  assert.deepEqual([p0.rows.length, p0.page, p0.pages, p0.total], [20, 0, 10, 200]);
  assert.equal(pageOf(many, 9).rows.at(-1).key, 'm199');
  assert.equal(pageOf(many, 99).page, 9, 'はみ出す ページは さいご');
  assert.equal(pageOf(many, -3).page, 0);
  assert.deepEqual(pageOf([], 0), { rows: [], page: 0, pages: 1, total: 0 });
  // まとめて: さがす → ならびかえ → ページ
  const v = storageView(many, { sort: 'level', word: 'まもの1', page: 0 });
  assert.equal(v.total, 111, 'まもの1・まもの10〜19・まもの100〜199');
  assert.equal(v.pages, 6);
  assert.ok(v.rows.every((e, i) => i === 0 || v.rows[i - 1].level >= e.level));
  assert.equal(storageView(many, { sort: 'bad' }).rows[0].key, 'm0', 'しらない ならびは 預けた順');
});

test('引っこしコード: 預けた 200ぴきも もどる（1通に 入らない 時は 今の しくみで 分ける）・ふつうの セーブは 1通（7000字）の まま', { timeout: 120000 }, async () => {
  const typical = await typicalChar();
  const plain = exportCode(typical, 1794488401253);
  assert.ok(plain.length <= LINE_MAX * 0.7, `ふつうの セーブ ${plain.length}文字`);
  // ふつうの セーブ ＋ 預かり 200ぴき（いろいろな 魔物・名前・レベル。預けた 魔物は 装備を 持たない）
  const c = JSON.parse(JSON.stringify(typical));
  const sps = Object.keys(MONSTERS).filter((sp) => !MONSTERS[sp].boss).slice(0, 120);
  c.storage = [];
  for (let i = 0; i < STORAGE_MAX; i++) {
    const sp = sps[(i * 37) % sps.length];
    const k = `m${700 + i}`;
    c.storage.push({ key: k, kind: 'monster', species: sp, char: { id: `${c.id}:${k}`, name: `${MONSTERS[sp].name}`.slice(0, 8), species: sp, level: 1 + ((i * 13) % 99), exp: i * 977, equip: { weapon: null, armor: null, shield: null, head: null, acc: null }, joinedAt: 1794000000000 + i * 3600000 } });
  }
  const code = exportCode(c, 1794488401253);
  const parts = splitCode(code);
  for (const p of parts) assert.ok(p.length <= LINE_MAX, `${p.length}`);
  console.log(`預かり 200ぴき: KIZUNA-6 ${code.length}文字・${parts.length}通（預かり なし ${plain.length}文字。1ぴき ${((code.length - plain.length) / STORAGE_MAX).toFixed(1)}文字）`);
  assert.ok(parts.length <= 3, `${parts.length}通`);
  const r = parseCode([...parts].reverse().join('\n'));
  assert.ok(r.ok, r.reason);
  assert.equal(r.char.storage.length, STORAGE_MAX);
  assert.deepEqual(r.char.storage.map((e) => [e.key, e.species, e.char.level, e.char.name]), c.storage.map((e) => [e.key, e.species, e.char.level, e.char.name]));
});

test('漢字: 預かり所の 文字（4項目 0件）', () => {
  for (const f of ['public/js/shared/world/storage.js', 'public/js/client/ui/storage.js', 'public/js/shared/storage-view.js']) assert.deepEqual(checkFile(f), [], f);
});
