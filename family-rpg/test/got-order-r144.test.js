// 第144回: 本当の 入手順（shared/got-order.js）と、装備の ならべかえ（shared/gear-sort.js）
//   2つめを 手に 入れても 新しく なる・外す・入れかえる・さいきょう装備・預かり所・使う では かわらない・前の セーブ・引っこし・データ合わせ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ITEMS, baseItemId } from '../public/js/shared/data/items.js';
import { addItem, returnItem, removeItem, changeJob } from '../public/js/shared/stats.js';
import { byGot, gotRank, gotDefault, repairGot, renameGot, mergeGot, slimGot, unslimGot } from '../public/js/shared/got-order.js';
import { sortGearList, LOOK_SORTS } from '../public/js/shared/gear-sort.js';
import { sortGearChoices } from '../public/js/shared/equip-plan.js';
import { bestEquipPlan } from '../public/js/shared/equip-plan.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { addMonsterEntry } from '../public/js/shared/world/party.js';
import { rarityOf } from '../public/js/shared/data/rare-loot.js';
import { Bot } from './helpers.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
async function hero(seed = 1) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.items = [];
  delete c.got;
  c.equip = { weapon: 'wood_sword', armor: 'cloth', shield: null, head: null, acc: null };
  return { world, bot, c };
}
const bag = (c) => byGot(c, c.items.map((e) => e.id));

test('2つめを 手に 入れると いちばん 新しい 物に なる・逆は 古い 物が 上', async () => {
  const { c } = await hero();
  for (const id of ['herb', 'iron_sword', 'antidote', 'bronze_sword']) addItem(c, id, 1);
  assert.deepEqual(bag(c), ['bronze_sword', 'antidote', 'iron_sword', 'herb']);
  addItem(c, 'herb', 2);
  addItem(c, 'iron_sword', 1);
  assert.deepEqual(bag(c), ['iron_sword', 'herb', 'bronze_sword', 'antidote']);
  assert.deepEqual(byGot(c, c.items.map((e) => e.id), true), bag(c).reverse());
  // 使って へる・売る
  removeItem(c, 'herb', 1);
  assert.deepEqual(bag(c), ['iron_sword', 'herb', 'bronze_sword', 'antidote']);
});

test('装備する・外す・入れかえる・さいきょう装備・預かり所・転職 では かわらない（サーバーの 本当の 命令で）', async () => {
  const { bot, c } = await hero(2);
  addMonsterEntry(c, 'pururin_knight', 20);
  const k = c.companions[0].key;
  c.partyKeys = [k];
  for (const id of ['iron_sword', 'bronze_sword', 'leather_armor', 'herb', 'silver_sword', 'leather_shield']) addItem(c, id, 1);
  const g0 = clone(c.got);
  const menu = (m) => bot.send({ t: 'menu', ...m });
  menu({ action: 'equip', id: 'iron_sword' });
  assert.equal(c.equip.weapon, 'iron_sword');
  assert.deepEqual(c.got, g0, '装備して いる 間も おぼえて いる');
  menu({ action: 'equip', id: 'bronze_sword' });
  menu({ action: 'unequip', slot: 'weapon' });
  menu({ action: 'bestEquip', who: 'self' });
  menu({ action: 'bestEquip', who: 'all' });
  menu({ action: 'equip', id: 'bronze_sword', who: k });
  menu({ action: 'swapEquip', slot: 'weapon', who: 'self', from: k });
  assert.deepEqual(c.got, g0);
  const { bankAction } = await import('../public/js/shared/world/bank.js');
  const reply = (ok, text) => assert.ok(ok, text);
  bankAction(bot.world, bot.s, { action: 'depositItem', id: 'herb', qty: 1 }, reply);
  assert.ok(!c.items.some((e) => e.id === 'herb'));
  bankAction(bot.world, bot.s, { action: 'withdrawItem', id: 'herb', qty: 1 }, reply);
  c.jobs.mage = { lv: 1, b: 0 };
  changeJob(c, 'mage');
  assert.deepEqual(c.got, g0);
  // ふくろの ならび（前の きまり）は かわって いる → 入手順は 正しい まま
  assert.deepEqual(bag(c).filter((id) => g0.includes(id)), g0.filter((id) => c.items.some((e) => e.id === id)).reverse());
  // 見こみの ふくろには 作らない
  const pool = { items: [{ id: 'iron_sword', n: 1 }] };
  bestEquipPlan([{ key: 'self', char: c }], pool);
  addItem({ items: pool.items, keyItems: [] }, 'herb', 1);
  assert.equal(pool.got, undefined);
});

test('きたえて 別の 物に なると 新しく なる・形を かえる 武器は 前の じゅんの まま', async () => {
  const { bot, c } = await hero(3);
  for (const id of ['iron_sword', 'herb']) addItem(c, id, 1);
  const { forgeAction } = await import('../public/js/shared/world/forge.js');
  const { upgradeCost } = await import('../public/js/shared/data/forge.js');
  const id = 'silver_sword';
  addItem(c, id, 1);
  addItem(c, 'antidote', 1);
  const cost = upgradeCost(id, c);
  if (cost && !cost.need) {
    c.gold = 1e6;
    for (const [m, n] of cost.mats) c.items.push({ id: m, n });
    c.flags.monster_bond = true;
    let ok = null, text = '';
    forgeAction(bot.world, bot.s, { action: 'upgrade', id }, (o, t) => { ok = o; text = t; }, {});
    assert.ok(ok, text);
    assert.equal(bag(c)[0], cost.to);
  }
  const x = { id: 'a', items: [], got: ['a1', 'b1', 'c1'] };
  renameGot(x, 'b1', 'b2');
  assert.deepEqual(x.got, ['a1', 'b2', 'c1']);
  renameGot(x, 'a1', 'a2', true);
  assert.deepEqual(x.got, ['a1', 'a2', 'b2', 'c1']);
});

test('前の セーブ: 今の ならびが そのまま じゅんに なる・こわれた 記録・もう ない 物', () => {
  const c = { id: 'x', name: 'ソラ', items: [{ id: 'herb', n: 1 }, { id: 'iron_sword', n: 1 }, { id: 'antidote', n: 2 }], equip: { weapon: 'bronze_sword' }, bank: { gold: 0, items: [{ id: 'katana', n: 1 }] } };
  const r = repairChar(clone(c), 'x');
  assert.deepEqual(r.got, ['bronze_sword', 'katana', 'herb', 'iron_sword', 'antidote']);
  assert.deepEqual(repairChar(clone(r), 'x').got, r.got, '何回 読んでも 同じ');
  const bad = { ...clone(c), got: ['antidote', 3, null, 'gone_item', 'herb', 'antidote'] };
  repairGot(bad);
  assert.deepEqual(bad.got, ['bronze_sword', 'katana', 'iron_sword', 'herb', 'antidote']);
  assert.deepEqual(repairChar({ ...clone(c), got: 'x' }, 'x').got, r.got);
  // 仲間には 作らない
  const w = repairChar({ ...clone(c), companions: [{ key: 'n1', kind: 'npc', char: { id: 'x:n1', name: 'ケン', job: 'warrior', items: [], equip: {} } }] }, 'x');
  assert.equal(w.companions[0].char.got, undefined);
});

test('引っこしの コード: 入手順が もどる・同じ ならびなら 書かない', () => {
  const items = ['herb', 'iron_sword', 'antidote', 'katana', 'cloth', 'bronze_sword', 'silver_sword'];
  const c = { id: 'cabc12345', name: 'ソラ', job: 'warrior', items: items.map((id) => ({ id, n: 1 })), equip: {} };
  const r = repairChar(clone(c), c.id);
  assert.equal(slimGot(r), undefined);
  addItem(r, 'antidote', 1);
  returnItem(r, 'herb', 1);
  addItem(r, 'iron_sword', 1);
  const packed = slimGot(r);
  assert.ok(packed.length < r.got.length, JSON.stringify(packed));
  assert.deepEqual(unslimGot({ ...r, got: packed }), r.got);
  const p = parseCode(exportCode(r));
  assert.ok(p.ok, p.reason);
  assert.deepEqual(p.char.got, r.got);
  assert.deepEqual(unslimGot({ ...r, got: [0, -99, 5000, 'zz', -1] }).slice(-1), ['zz'], 'こわれた 数でも 止まらない');
});

test('データ合わせ: それぞれで ふえた 物が うしろに（あとで 遊んだ ほうが いちばん 新しい）', () => {
  assert.deepEqual(mergeGot(['a', 'b', 'c'], ['a', 'b', 'c', 'd'], (x) => x === 'a', (x) => x === 'd'), ['b', 'c', 'a', 'd']);
  const base = repairChar({ id: 'x', name: 'ソラ', job: 'warrior', items: ['herb', 'antidote', 'iron_sword'].map((id) => ({ id, n: 1 })), equip: {}, lastPlayed: 1 }, 'x');
  const a = clone(base), t = clone(base);
  addItem(a, 'herb', 1);
  addItem(t, 'katana', 1);
  t.lastPlayed = 9;
  const m = mergeChars(base, a, t);
  assert.deepEqual(m.got.slice(-2), ['herb', 'katana']);
  assert.deepEqual(new Set(m.got), new Set(gotDefault(m)));
});

test('ならべかえ: 入手順は 仲間が 装備して いる 物も まぜて・レア度・種類・見た目は もとの 品で', () => {
  const c = { id: 'x', items: [], got: ['silver_sword', 'iron_sword+2', 'katana', 'bronze_knuckle', 'iron_sword'] };
  const rank = gotRank(c);
  const list = [{ id: 'silver_sword', from: null }, { id: 'katana', from: 'm1' }, { id: 'bronze_knuckle', from: null }];
  assert.deepEqual(sortGearChoices(list, 'got', { rank }).map((x) => x.id), ['bronze_knuckle', 'katana', 'silver_sword']);
  assert.deepEqual(sortGearChoices(list, 'got', { rank, old: true }).map((x) => x.id), ['silver_sword', 'katana', 'bronze_knuckle']);
  const ids = ['silver_sword', 'iron_sword', 'katana', 'bronze_knuckle'];
  const base = gotRank(c, baseItemId);
  assert.deepEqual(sortGearList(ids, 'got', { rank: base }), ['iron_sword', 'bronze_knuckle', 'katana', 'silver_sword']);
  const rare = sortGearList(ids, 'rare');
  for (let i = 1; i < rare.length; i++) assert.ok(rarityOf(rare[i - 1]) >= rarityOf(rare[i]));
  const all = Object.keys(ITEMS).filter((id) => ITEMS[id].type === 'weapon' && !ITEMS[id].base);
  const cats = sortGearList(all, 'type').map((id) => ITEMS[id].cat);
  assert.equal(cats.filter((x, i) => x !== cats[i - 1]).length, new Set(cats).size, '同じ 種類が かたまる');
  for (const m of LOOK_SORTS) assert.equal(sortGearList(all, m, { rev: true }).length, all.length);
});

test('ふくろへ もどす 所は returnItem（addItem だと 入手順が 新しく なって しまう）', () => {
  const src = (f) => readFileSync(new URL(`../public/js/shared/${f}`, import.meta.url), 'utf8');
  for (const f of ['world/bank.js', 'world/storage.js', 'world/evolve.js', 'world/breed.js', 'world/party.js', 'equip-plan.js']) assert.ok(!/[^n]addItem\(/.test(src(f).replace(/\/\/.*/g, '')), f);
});
