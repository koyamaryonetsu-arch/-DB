// 第117回 G1班: 装備の 流れ（docs/plan-r117-now.md の「G の 決まり」1〜4）
//   1. メインストーリーの 宝箱から 装備を 出さない（data/chest-swap.js）
//   2. 錬金を なくし、効果は 鍛冶屋の「効果の わく」（data/forge-fx.js）・錬金の 品の うつし先（data/alchemy-move.js）
//   3. 限界突破・同じ 武具 2つ を なくす（前の ★の 品は その まま）
//   4. ガチャ・まぼろしの 回ろうの これから の 品は 写し（data/gacha-copy.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, sellPrice, EQUIP_RANKS } from '../public/js/shared/data/items.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { KEEP, COLLECT_ITEMS, GEAR_TYPES, keepWhy, swapOf, swapMedalId, MAT_BY_RANK, SEEDS } from '../public/js/shared/data/chest-swap.js';
import { fieldChestLootTable, FIELD_CHEST_ZONES } from '../public/js/shared/data/fieldchests.js';
import { itemSources } from '../public/js/shared/item-sources.js';
import { rareWhereText } from '../public/js/shared/data/rare-loot.js';
import { FX_BY_MAT, FX_SLOT_PLUS, FX_V_BY_STAR, fxSlotsOpen, fxSlotCount, fxOfMat, fxMatsFor, fxSlotBlock, fxSlotV, fxSlotCost, addFxMaterials, setFxSlot } from '../public/js/shared/data/forge-fx.js';
import { GEAR_FX, fxStars, gearFxTotals } from '../public/js/shared/data/gear-fx.js';
import { RECIPES as ALCH_RECIPES } from '../public/js/shared/data/alchemy.js';
import { moveOf, CUT, CUT_WHY, SHOP_ITEMS, SHOP_ADD } from '../public/js/shared/data/alchemy-move.js';
import { RECIPES, recipeOf, recipeOpen, upgradeCost, canUpgrade } from '../public/js/shared/data/forge.js';
import { lbId, upgradeId, upgradeLimit, upgradedItem, LB_MAX } from '../public/js/shared/data/items-forge.js';
import { SHOPS, shopItems } from '../public/js/shared/data/shops.js';
import { bossRareOf } from '../public/js/shared/data/rare-loot.js';
import { gachaWorks, gachaPool, gachaOwned } from '../public/js/shared/data/gacha-r88.js';
import { gachaSpin } from '../public/js/shared/world/gacha-r88.js';
import { COPY_RANKS, copyId, copyRankFor, shopRankNow, copyIdFor, origOf } from '../public/js/shared/data/gacha-copy.js';
import { RIVALS } from '../public/js/shared/data/rivals-r88.js';
import { giveRivalRewards } from '../public/js/shared/world/rivals-r88.js';
import { ownedIds, wearSetPower } from '../public/js/shared/gear-r88.js';
import { RECIPE_OPEN } from '../public/js/shared/data/forge.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { finishOldPot } from '../public/js/shared/world/alchemy.js';
import { newCharacter, addItem, itemCount, computeStats } from '../public/js/shared/stats.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { checkFile } from '../tools/kanji-check.mjs';
import { Bot } from './helpers.js';

const isGear = (id) => GEAR_TYPES.includes(ITEMS[id]?.type);
const storyChests = () => Object.entries(MAPS).flatMap(([mapId, m]) => (m.chests || []).map((ch) => ({ mapId, ch })));

async function solo(job = 'warrior', seed = 117) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay(job);
  await bot.settle();
  return { world, bot, c: world.data.characters[bot.char.id] };
}
const svc = (bot, msg) => {
  bot.send({ t: 'svc', ...msg });
  return bot.msgs.filter((m) => m.t === 'svcRes').pop();
};

// ───────────── 1. 宝箱 ─────────────
test('宝箱: 物語の マップの 宝箱に 装備は ない（大事な 1本・集める 品・だいほんの 宝箱 だけ）。かえた 数は 280こ いじょう', () => {
  const left = storyChests().filter(({ ch }) => ch.item && isGear(ch.item) && !ch.script);
  for (const { mapId, ch } of left) assert.ok(COLLECT_ITEMS.has(ch.item), `${mapId} ${ch.id}: ${ch.item}`);
  const swapped = storyChests().filter(({ ch }) => ch.was);
  assert.ok(swapped.length >= 280, `${swapped.length}こ`);
  for (const { ch } of swapped) assert.ok(isGear(ch.was), ch.id);
  // 物語で 大事な 装備は 1本（時計塔の てっぺんの 宝箱。だいほんで ★5の 武器を えらぶ）
  assert.deepEqual(Object.keys(KEEP), ['k6_top']);
  const top = storyChests().find(({ ch }) => ch.id === 'k6_top')?.ch;
  assert.ok(top && top.script === 'c6_top_chest' && !top.was);
  // 集める 品（七つの玉・ドラゴンボール）は そのまま
  assert.equal(COLLECT_ITEMS.size, 14);
  assert.ok(storyChests().filter(({ ch }) => COLLECT_ITEMS.has(ch.item)).every(({ ch }) => keepWhy(ch) === 'collect' || ch.script));
});

test('宝箱: 中みは お金・素材・たね・小さな メダル（いつも 同じ。その 場所の レベルに 合う 量）', () => {
  const kinds = { gold: 0, mat: 0, seed: 0, medal: 0 };
  for (const { mapId, ch } of storyChests().filter(({ ch: x }) => x.was)) {
    const rank = Math.max(1, Math.min(10, ITEMS[ch.was].rank || 1));
    // もう一度 決めても 同じ
    assert.deepEqual(swapOf({ ...ch, item: ch.was, gold: undefined, medal: undefined }, { field: MAPS[mapId].kind === 'field' }), ch.gold ? { gold: ch.gold } : ch.medal ? { medal: true } : { item: ch.item, n: ch.n || 1 }, ch.id);
    if (ch.gold) {
      kinds.gold++;
      assert.ok(ch.gold >= 50 && ch.gold <= sellPrice(ch.was) * 1.5 + 100, `${ch.id}: ${ch.gold}`);
      assert.equal(ch.item, undefined);
    } else if (ch.medal) {
      kinds.medal++;
      assert.equal(ch.medal, swapMedalId(ch.id));
      assert.ok(MEDAL_SPOT_BY_ID[ch.medal], `${ch.id}: メダルの 場所`);
      assert.equal(MEDAL_SPOT_BY_ID[ch.medal].how, 'chest');
    } else if (SEEDS.includes(ch.item)) {
      kinds.seed++;
      assert.equal(ch.n || 1, rank >= 8 ? 2 : 1);
    } else {
      kinds.mat++;
      assert.ok(MAT_BY_RANK[rank].some(([m, n]) => m === ch.item && n === (ch.n || 1)), `${mapId} ${ch.id}: ${ch.item}×${ch.n || 1}`);
    }
  }
  for (const [k, n] of Object.entries(kinds)) assert.ok(n > 10, `${k}: ${n}`);
  // フィールドの マップ（大陸・海）に メダルの 宝箱は おかない
  assert.ok(!storyChests().some(({ mapId, ch }) => ch.was && ch.medal && MAPS[mapId].kind === 'field'));
  // 後の 章ほど お金が 多い
  const g = (r) => storyChests().filter(({ ch }) => ch.gold && ch.was && ITEMS[ch.was].rank === r).map(({ ch }) => ch.gold);
  assert.ok(Math.min(...g(10)) > Math.max(...g(2)));
});

test('宝箱: 開けると 中みが もらえる。前の セーブで もう 開けた 宝箱は 空っぽの まま', async () => {
  const { world, bot, c } = await solo();
  const pick = (pred) => storyChests().find(({ ch }) => ch.was && !ch.show && pred(ch)).ch;
  const gold = pick((ch) => ch.gold);
  const mat = pick((ch) => ch.item && !ch.medal && !SEEDS.includes(ch.item));
  const medal = pick((ch) => ch.medal);
  const g0 = c.gold;
  world.openChest(bot.s, gold);
  await bot.settle();
  assert.equal(c.gold, g0 + gold.gold);
  world.openChest(bot.s, mat);
  await bot.settle();
  assert.equal(itemCount(c, mat.item), mat.n || 1);
  assert.equal(itemCount(c, mat.was), 0, '装備は 入らない');
  world.openChest(bot.s, medal);
  await bot.settle();
  assert.ok(c.medalSpots?.[medal.medal], '小さな メダル');
  // 前の セーブ: もう 開けた 宝箱（c.chests）は 何も もらえない
  const old = pick((ch) => ch.gold && ch.id !== gold.id);
  c.chests[old.id] = true;
  const g1 = c.gold;
  world.openChest(bot.s, old);
  await bot.settle();
  assert.equal(c.gold, g1);
});

test('宝箱: フィールドに 出る 宝箱にも 装備は ない。装備の 手に入る 所（item-sources・図鑑の 説明）も 合わせる', () => {
  for (const z of FIELD_CHEST_ZONES) for (const e of fieldChestLootTable(z)) assert.ok(!e.item || !isGear(e.item), `${z}: ${e.item}`);
  // 宝箱だけで 手に入った 品は 入手先が なくなる。宝箱の 入手先に 装備は ない
  const swappedIds = new Set(storyChests().filter(({ ch }) => ch.was).map(({ ch }) => ch.was));
  for (const id of swappedIds) assert.ok(!itemSources(id).some((s) => s.kind === 'chest'), id);
  assert.ok(!itemSources('stardust_sword').some((s) => s.kind === 'chest'));
  assert.ok(itemSources('stardust_sword').some((s) => s.kind === 'monster'), '星くずの剣は 魔物が まれに');
  // 説明の「〜の宝箱でしか手に入らない」は「前は〜にあった（今は手に入らない）」
  assert.match(rareWhereText('mem_scarf'), /^前は迷宮の宝箱にあった品（今は手に入らない）$/);
  assert.match(rareWhereText('c11dt_eight_mail+2'), /今は手に入らない/);
  assert.match(rareWhereText('ifrit_sword'), /鍛冶/);
  assert.match(rareWhereText('cs_alch_sword'), /前は錬金で作った品/);
});

// ───────────── 2. 効果の わく ─────────────
const SW = 'flame_sword'; // ランク3（+3 まで）
const AR = 'dragon_mail'; // ランク5（+4 まで）

test('わく: +3 で 1つ・+5 で 2つ。前の 限界突破の 品は 2つ。店の 品は ない', () => {
  assert.deepEqual(FX_SLOT_PLUS, [3, 5]);
  assert.deepEqual([0, 1, 2, 3].map((n) => fxSlotsOpen(upgradeId(SW, n))), [0, 0, 0, 1]);
  assert.equal(fxSlotsOpen(lbId(SW, 3, 1)), 2, '前の ★1');
  assert.equal(fxSlotsOpen(upgradeId('dragon_slayer', 5)), 2);
  assert.equal(fxSlotsOpen('iron_sword+3'), 0, '店の 品（★1）');
  assert.equal(fxSlotsOpen('power_ring'), 0, 'アクセ');
});

test('わく: 素材で 効果が 決まる（ランダム なし）。武器と 防具で ちがう。どの 効果も どれかの 素材で つく', () => {
  const W = new Set(), A = new Set();
  for (const [mat, e] of Object.entries(FX_BY_MAT)) {
    assert.ok(ITEMS[mat], mat);
    if (e.weapon) { assert.ok(GEAR_FX[e.weapon].slots.includes('weapon'), mat); W.add(e.weapon); }
    if (e.armor) { assert.ok(GEAR_FX[e.armor].slots.includes('armor'), mat); A.add(e.armor); }
  }
  for (const [k, f] of Object.entries(GEAR_FX)) {
    if (f.slots.includes('weapon')) assert.ok(W.has(k), `武器: ${k}`);
    if (f.slots.includes('armor')) assert.ok(A.has(k), `防具: ${k}`);
  }
  assert.equal(fxOfMat('flame_stone', SW), 'el_fire');
  assert.equal(fxOfMat('flame_stone', AR), 'res_fire');
  assert.equal(fxOfMat('herb', SW), null);
  assert.ok(fxMatsFor(SW).every((m) => GEAR_FX[m.k].slots.includes('weapon')));
  // 強さは ★で 決まる
  assert.equal(fxSlotV(SW), FX_V_BY_STAR[fxStars(SW)]);
  assert.ok(FX_V_BY_STAR[5] > FX_V_BY_STAR[2]);
  // 宝の地図 2.0 の テーマの 素材 10しゅ（1こ で 入れられ、値が +2）
  const tm = Object.keys(ITEMS).filter((id) => ITEMS[id].tmMat);
  assert.equal(tm.length, 10);
  for (const id of tm) {
    assert.ok(FX_BY_MAT[id]?.weapon && FX_BY_MAT[id]?.armor, id);
    assert.equal(fxSlotV(SW, id), fxSlotV(SW) + 2, id);
    assert.deepEqual(fxSlotCost(SW, id).mats[0], [id, 1]);
    assert.match(ITEMS[id].desc, /わくに入れられる/);
  }
  assert.equal(fxOfMat('tm_mat_fire', SW), 'el_fire');
  assert.equal(fxOfMat('tm_mat_machine', AR), 'counter');
  // あとから 素材を 足せる（T班の テーマの 素材 など）
  addFxMaterials({ __test_mat: { weapon: 'el_bolt', armor: 'nope' } });
  assert.deepEqual(FX_BY_MAT.__test_mat, { weapon: 'el_bolt' });
  delete FX_BY_MAT.__test_mat;
});

test('わく: 鍛冶屋の「効果」で 入れる・つけかえる（素材と お金が へる）。2つの わくに 同じ 効果は だめ', async () => {
  const { bot, c } = await solo();
  c.gold = 99999;
  c.equip.weapon = upgradeId('dragon_slayer', 5);
  c.items = [{ id: 'flame_stone', n: 9 }, { id: 'cs_wind_feather', n: 3 }, { id: 'star_shard', n: 9 }, { id: 'herb', n: 3 }];
  const fx = (index, mat) => svc(bot, { kind: 'forge', action: 'fx', who: 'self', slot: 'weapon', index, mat });
  assert.equal(fx(0, 'herb').ok, false, '入れられない 素材');
  let r = fx(0, 'flame_stone');
  assert.equal(r.ok, true, r.text);
  const v = fxSlotV('dragon_slayer');
  assert.deepEqual(c.gearFx.dragon_slayer, [{ k: 'el_fire', v }]);
  assert.equal(itemCount(c, 'flame_stone'), 6);
  assert.equal(itemCount(c, 'star_shard'), 8);
  assert.ok(c.gold < 99999);
  assert.match(r.text, /炎の力/);
  r = fx(1, 'flame_stone');
  assert.equal(r.ok, false, '同じ 効果は べつの わくに 入らない');
  assert.match(r.text, /もう別のわく/);
  r = fx(1, 'cs_wind_feather');
  assert.equal(r.ok, true, r.text);
  assert.deepEqual(c.gearFx.dragon_slayer.map((x) => x.k), ['el_fire', 'chase']);
  // つけかえ（同じ わくに 入れなおす）
  r = fx(0, 'flame_stone');
  assert.equal(r.ok, true, r.text);
  assert.equal(fx(2, 'flame_stone').ok, false, 'わくは 2つ まで');
  // 戦いの 強さに 入る（鍛えた 分 +1）
  assert.ok(gearFxTotals(c).chase >= v);
  // わくが まだ ない 装備
  c.equip.weapon = SW;
  r = fx(0, 'flame_stone');
  assert.equal(r.ok, false);
  assert.match(r.text, /\+3まで鍛えると/);
});

test('わく: 鍛えて +3 に すると「わくが 開いた」。鍛冶屋の 画面の 文は 漢字の 決まり', async () => {
  const { bot, c } = await solo();
  c.gold = 99999;
  c.items = [{ id: upgradeId(SW, 2), n: 1 }, { id: 'iron_shard', n: 20 }, { id: 'star_shard', n: 9 }];
  const r = svc(bot, { kind: 'forge', action: 'upgrade', id: upgradeId(SW, 2) });
  assert.equal(r.ok, true, r.text);
  assert.equal(r.slotOpen, true);
  assert.match(r.text, /効果のわくが開いた/);
  for (const f of ['public/js/client/ui/forge.js', 'public/js/shared/world/forge.js', 'public/js/shared/data/forge-fx.js', 'public/js/shared/data/chest-swap.js', 'public/js/shared/data/gacha-copy.js', 'public/js/shared/data/alchemy-move.js']) {
    assert.deepEqual(checkFile(f), [], f);
  }
});

test('錬金の 効果の 引きつぎ: 前に ついた 効果は その まま（わくに 入って いる あつかい。わくが 足りなくても 消さない・入れかえられる）', () => {
  const c = newCharacter({ id: 'o', name: 'オト', job: 'warrior' });
  c.equip.weapon = SW; // +0（わくは まだ ない）
  c.gearFx = { [SW]: [{ k: 'chase', v: 12 }, { k: 'drain', v: 4 }] };
  const up = upgradeSave({ version: 4, characters: { o: c } }).data.characters.o;
  assert.deepEqual(up.gearFx[SW], [{ k: 'chase', v: 12 }, { k: 'drain', v: 4 }]);
  assert.equal(gearFxTotals(up).chase, 12);
  assert.equal(fxSlotCount(up, SW), 2, '前の 効果の 数だけ わくが ある');
  assert.equal(fxSlotBlock(up, SW, 0, 'flame_stone'), null, '入れかえは できる');
  assert.deepEqual(setFxSlot(up.gearFx[SW], 1, { k: 'el_fire', v: 5 }), [{ k: 'chase', v: 12 }, { k: 'el_fire', v: 5 }]);
});

// ───────────── 錬金の 品の ゆくえ ─────────────
test('錬金の 品の ゆくえ: どの レシピも 道具屋・鍛冶屋・けずる の どれか。鍛冶屋の 材料は 手に 入る 物', () => {
  const where = { shop: 0, forge: 0, cut: 0 };
  const madeAt = new Set(RECIPES.map((r) => r.id));
  for (const r of ALCH_RECIPES) {
    const m = moveOf(r);
    where[m]++;
    if (m === 'shop') assert.ok(SHOP_ITEMS[r.out] !== undefined, r.id);
    if (m === 'cut') assert.ok(CUT_WHY[CUT[r.id]], r.id);
    if (m !== 'cut') assert.ok(madeAt.has(r.out) || SHOP_ITEMS[r.out] !== undefined, `${r.id}: ${r.out}`);
  }
  assert.ok(where.shop >= 3 && where.forge >= 30 && where.cut >= 10, JSON.stringify(where));
  // 鍛冶屋に うつした レシピの 材料は 手に 入る（魔物・店・宝箱・ボスの 品・鍛冶屋で 作れる・道具屋）
  const shopAll = new Set(Object.values(SHOPS).flatMap((sh) => shopItems(sh, () => true)));
  const bossItems = new Set(Object.keys(ITEMS).filter((id) => ITEMS[id].boss && bossRareOf(ITEMS[id].boss) === id));
  for (const fr of RECIPES.filter((x) => x.from)) {
    assert.ok(fr.gold > 0 && fr.open, fr.id);
    const cost = fr.gold + fr.mats.reduce((a, [m, n]) => a + sellPrice(m) * n, 0);
    assert.ok(sellPrice(fr.id) < cost, `${fr.id}: 売っても もうからない`);
    for (const [m] of fr.mats) assert.ok(itemSources(m).length || shopAll.has(m) || bossItems.has(m) || madeAt.has(m) || ITEMS[m].boss || ['region', 'pastboss', 'bossrare'].includes(ITEMS[m].src), `${fr.id}: ${m}`);
  }
  // 道具屋: 値段は 売り値より 高い・カモメ港から
  for (const [id, p] of Object.entries(SHOP_ITEMS)) {
    assert.equal(ITEMS[id].price, p);
    assert.ok(p > sellPrice(id), id);
  }
  for (const [sid, list] of Object.entries(SHOP_ADD)) for (const id of list) assert.ok(shopItems(SHOPS[sid], () => false).includes(id), `${sid}: ${id}`);
  assert.ok(!shopItems(SHOPS.item, () => true).includes('jou_herb'), 'ルミナ（カモメ港の 前）には ない');
  // 作れる ころ: カモメ港に 着いてから（前に かまを もらえた ころ）
  assert.equal(recipeOpen(recipeOf('revive_flower'), () => false), false);
  assert.equal(recipeOpen(recipeOf('revive_flower'), (f) => f === 'c2_port_seen'), true);
});

test('前の セーブの 錬金がまの 中み: 読みこむと できあがって 袋に（同じ 武具 2つは 鍛える 回数も）', () => {
  const c = newCharacter({ id: 'p', name: 'ポポ', job: 'mage' });
  c.alchemy = { pot: { out: 'moonherb', recipe: 'r_moonherb', left: 12, ins: ['antidote', 'antidote'] } };
  const up = upgradeSave({ version: 4, characters: { p: c } }).data.characters.p;
  assert.equal(itemCount(up, 'moonherb'), 1);
  assert.equal(up.alchemy.pot, undefined);
  const again = upgradeSave({ version: 4, characters: { p: up } }).data.characters.p;
  assert.equal(itemCount(again, 'moonherb'), 1, '2回は もらえない');
  const d = newCharacter({ id: 'q', name: 'キキ', job: 'mage' });
  d.alchemy = { pot: { out: 'stardust_sword+2', recipe: 'r_merge', merge: 'stardust_sword', left: 3 } };
  assert.equal(finishOldPot(d), 'stardust_sword+2');
  assert.equal(d.alchemy.cap.stardust_sword, 1);
});

// ───────────── 3. 限界突破の 品 ─────────────
test('限界突破の 品: 前の セーブの ★の 品は 今の 強さの まま（id・強さ・わく 2つ）。新しくは 作れない', () => {
  const lim = upgradeLimit(ITEMS.dragon_slayer);
  for (let k = 1; k <= LB_MAX; k++) {
    const id = lbId('dragon_slayer', lim, k);
    assert.ok(ITEMS[id], id);
    assert.equal(ITEMS[id].atk, upgradedItem('dragon_slayer', ITEMS.dragon_slayer, lim + k).atk, `★${k} は もう${k}回 鍛えた 強さ`);
  }
  const c = newCharacter({ id: 'l', name: 'リオ', job: 'warrior' });
  c.equip.weapon = lbId('dragon_slayer', lim, 2);
  c.gearFx = { dragon_slayer: [{ k: 'atk', v: 5 }] };
  const before = computeStats(c).atk;
  const up = upgradeSave({ version: 4, characters: { l: c } }).data.characters.l;
  assert.equal(up.equip.weapon, lbId('dragon_slayer', lim, 2));
  assert.equal(computeStats(up).atk, before);
  assert.equal(canUpgrade(upgradeId('dragon_slayer', lim), c), false);
  assert.equal(upgradeCost(upgradeId('dragon_slayer', lim), c), null);
  assert.ok(ITEMS.limit_stone.sell >= 1000);
});

// ───────────── 4. ガチャ・まぼろしの 回ろう ─────────────
test('ガチャの 新しい 品: 写しの 強さは その ランクの 店の 品 まで。戦いの 効果は なし・鍛えられない', () => {
  const ids = [...new Set([...gachaWorks().flatMap((w) => gachaPool(w).all), ...RIVALS.flatMap((r) => r.reward || [])])];
  let n = 0;
  for (const orig of ids) {
    for (const r of COPY_RANKS) {
      const id = copyId(orig, r);
      if (r > ITEMS[orig].rank) { assert.equal(ITEMS[id], undefined, id); continue; }
      const it = ITEMS[id];
      assert.ok(it, id);
      n++;
      assert.equal(it.orig, orig);
      assert.equal(it.name, ITEMS[orig].name, '名前は 同じ');
      assert.equal(it.look, ITEMS[orig].look, '見た目は 同じ');
      assert.equal(it.copyWork, ITEMS[orig].work); assert.equal(it.work, undefined, '作品の 品の 数には 入らない');
      for (const k of ['fx', 'use', 'reach', 'orb', 'resist', 'crit', 'set', 'onHit', 'mpRegen']) assert.equal(it[k], undefined, `${id}: ${k}`);
      assert.ok(it.noForge && !ITEMS[upgradeId(id, 1)] && upgradeCost(id) === null, `${id}: 鍛えられない`);
      const shop = EQUIP_RANKS[r - 1];
      if (it.type === 'weapon') assert.ok(it.atk <= Math.max(1, Math.round(shop.sword * 1.1)) && it.atk <= ITEMS[orig].atk, `${id}: ${it.atk}`);
      if (['armor', 'shield', 'head'].includes(it.type)) assert.ok(it.def <= Math.round(shop.cloth * 1.65) && it.def <= (ITEMS[orig].def || 0), `${id}: ${it.def}`);
      for (const [k, v] of Object.entries(it.bonus || {})) if (v > 0) assert.ok(v <= ITEMS[orig].bonus[k], `${id}: ${k}`);
      assert.ok(sellPrice(id) > 0 && sellPrice(id) <= sellPrice(orig));
      assert.equal(origOf(id), orig);
    }
  }
  assert.ok(n > 1500, `${n}こ`);
});

test('ガチャの 新しい 品: ランクは その 時の 店の いちばん よい 品（物語の 進み）で 決まる', () => {
  const c = newCharacter({ id: 'g', name: 'ガガ', job: 'warrior' });
  c.flags = {};
  assert.equal(shopRankNow(c), 2);
  const mei = gachaPool('yaiba').mei[0];
  assert.equal(copyRankFor(c, mei), 2);
  c.flags = Object.fromEntries(Object.values(RECIPE_OPEN).filter(Boolean).slice(0, 4).map((f) => [f, true])); // ランク6 まで
  assert.equal(shopRankNow(c), 6);
  assert.equal(copyRankFor(c, mei), 6);
  c.flags = Object.fromEntries(Object.values(RECIPE_OPEN).filter(Boolean).map((f) => [f, true]));
  assert.equal(shopRankNow(c), 10);
  assert.equal(copyRankFor(c, mei), Math.min(10, ITEMS[mei].rank) - (ITEMS[mei].rank % 2), 'もとの 品の ランクより 上に しない');
  assert.equal(copyIdFor(c, mei), copyId(mei, copyRankFor(c, mei)));
  // 回すと 写しが 袋に。図鑑（のこり）は もとの 品で 数える
  const d = newCharacter({ id: 'h', name: 'ハハ', job: 'warrior' });
  d.gold = 100000;
  d.flags = { c1_treant: true, c2_port: true };
  const r = gachaSpin(d, 'yaiba', makeRng(3));
  assert.equal(r.ok, true, r.text);
  assert.ok(ITEMS[r.got.id].orig === r.got.orig && ITEMS[r.got.id].rank <= 4);
  assert.equal(itemCount(d, r.got.id), 1);
  assert.ok(gachaOwned(d).has(r.got.orig));
});

test('ガチャ・まぼろしの 回ろう: 今 持って いる もとの 品は 前の 強さの まま。写しは そろいの 強さに 数えない', () => {
  const ids = ['r88_kenkonken', 'r88_kontenryo', 'r88_kinsen'];
  const c = newCharacter({ id: 'n', name: 'ナタ', job: 'warrior' });
  c.items = [];
  for (const id of ids) addItem(c, id, 1);
  c.equip.acc = undefined;
  const wearOrig = { ...c, equip: { ...c.equip, [ITEMS[ids[0]].type]: ids[0] } };
  const withOrig = wearSetPower(wearOrig).add.agi || 0;
  assert.ok(withOrig > 0, 'もとの 品は そろいの 強さ');
  const d = newCharacter({ id: 'm', name: 'ナタ2', job: 'warrior' });
  d.items = [];
  const copies = ids.map((id) => copyId(id, 6));
  for (const id of copies) addItem(d, id, 1);
  const wearCopy = { ...d, equip: { ...d.equip, [ITEMS[copies[0]].type]: copies[0] } };
  assert.equal(wearSetPower(wearCopy).add.agi || 0, 0, '写しは そろいの 強さに ならない');
  for (const id of ids) assert.ok(ownedIds(d).has(id), '図鑑・とびらでは 持って いる');
  assert.ok(!ownedIds(d, { copies: false }).has(ids[0]));
  // 前の セーブの もとの 品は そのまま
  const up = upgradeSave({ version: 4, characters: { n: c } }).data.characters.n;
  for (const id of ids) assert.equal(itemCount(up, id), 1, id);
  assert.ok(ITEMS[ids[0]].fx || ITEMS[ids[0]].bonus || ITEMS[ids[0]].atk, 'もとの 品の 強さは かわらない');
});

test('まぼろしの 回ろう: ごほうびは 写し（もう もとの 品か 写しを 持って いれば お金）', () => {
  const rv = RIVALS.find((x) => (x.reward || []).length);
  const c = newCharacter({ id: 'r', name: 'ルル', job: 'warrior' });
  c.items = [];
  c.flags = Object.fromEntries(Object.values(RECIPE_OPEN).filter(Boolean).map((f) => [f, true]));
  const lines = giveRivalRewards([c], rv);
  for (const id of rv.reward) {
    assert.equal(itemCount(c, id), 0, 'もとの 品は 入らない');
    assert.equal(itemCount(c, copyIdFor(c, id)), 1, '写しが 入る');
  }
  assert.ok(lines.length);
  const g = c.gold;
  giveRivalRewards([c], rv);
  assert.ok(c.gold > g, '2回めは お金');
});

// ───────────── G2班の ★5 武器（職業ごと 210本）と わく ─────────────
test('★5 武器（G2班）: +5 まで 鍛えると わく 2つ。生まれつきの 効果は +3 ごとに 1 上がり、わくの 効果と 合わせて 効く', async () => {
  const { job5Ids } = await import('../public/js/shared/job5-loot.js');
  const { innateFx } = await import('../public/js/shared/gear-r88.js');
  const ids = job5Ids();
  assert.equal(ids.length, 210);
  for (const id of ids) {
    const top = upgradeId(id, 5);
    assert.ok(ITEMS[top], top);
    assert.equal(fxSlotsOpen(upgradeId(id, 3)), 1, id);
    assert.equal(fxSlotsOpen(top), 2, id);
    assert.equal(fxSlotV(top), FX_V_BY_STAR[5], '★5 の 値');
  }
  const id = ids[0];
  const base = innateFx(id)[0];
  const top = upgradeId(id, 5);
  assert.equal(innateFx(top)[0].v, base.v + 1, '+3 ごとに 1');
  const c = newCharacter({ id: 'j', name: 'ジョブ', job: 'warrior' });
  c.equip.weapon = top;
  const v = fxSlotV(top, 'tm_mat_fire');
  c.gearFx = { [id]: [{ k: 'el_fire', v }] };
  const t = gearFxTotals(c);
  assert.equal(t.el_fire, v + 1 + (base.k === 'el_fire' ? base.v + 1 : 0), 'わくの 効果（鍛えた 分 +1）');
  if (base.k !== 'el_fire') assert.equal(t[base.k], base.v + 1, '生まれつきの 効果も 効く');
});
