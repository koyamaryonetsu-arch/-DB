// 第32回 C: れん金がま・同じ 武具で きたえる 回数を ふやす・生まれ変わり・ボスの 品は かならず
// 第117回 G1班: 錬金がまは なくした（家族が 決めた）。レシピの データは のこり、作る 物は 鍛冶屋の「作る」・道具屋へ（data/alchemy-move.js）。
//   かまの 中みは セーブを 読む 時に できあがり。前に ふやした 鍛える 回数は のこる。くわしくは test/gear-flow-r117.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, SLOTS, ITEM_KANA, baseItemId, sellPrice } from '../public/js/shared/data/items.js';
import { ALCHEMY_ITEMS, ALCHEMY_GEAR, REBORN_GEAR, REBIRTH, REBIRTH_START, ALCHEMY_POT, ALCHEMY_MEMO } from '../public/js/shared/data/items-alchemy.js';
import {
  RECIPES, RECIPE_BY_ID, STARTER_RECIPES, KEEPER_RECIPES, MERGE_RECIPE, CAP_UP_MAX, TIER_FLAG, POT_FLAG,
  matchPot, potSteps, knownRecipes, capUp, pickIngredients, recipeLack, learnableRecipes,
} from '../public/js/shared/data/alchemy.js';
import { upgradeLimit, upgradeId } from '../public/js/shared/data/items-forge.js';
import { maxPlus, forgeTop, canUpgrade, upgradeCost, rebirthOf, recipeOf, RECIPES as FORGE_RECIPES } from '../public/js/shared/data/forge.js';
import { rareIds, rarityOf, starsOf, bossRareOf, BOSS_RARE_N, REGION_RARE_N, traitText } from '../public/js/shared/data/rare-loot.js';
import { RARE_GEAR } from '../public/js/shared/data/items-rare.js';
import { SHOPS, shopItems } from '../public/js/shared/data/shops.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { rollDrops, monsterDrops } from '../public/js/shared/data/loot.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { mergeAlchemy } from '../public/js/shared/world/alchemy.js';
import { SHOP_ITEMS } from '../public/js/shared/data/alchemy-move.js';
import { fieldChestLootTable, FIELD_CHEST_ZONES } from '../public/js/shared/data/fieldchests.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { R88_REBIRTH } from '../public/js/shared/data/items-r88.js'; // G13班
import { mergeChars } from '../public/js/shared/world/merge.js';
import { newCharacter, itemCount, addItem, computeStats, gainExp, expForLevel, hasKeyItem } from '../public/js/shared/stats.js';
import { makeRng } from '../public/js/shared/rng.js';
import { checkFile } from '../tools/kanji-check.mjs';
import { Bot } from './helpers.js';

async function solo(seed = 32) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(20) - c.exp);
  c.hp = computeStats(c).maxHp;
  return { world, bot, c };
}
const lastSvc = (bot) => bot.msgs.filter((m) => m.t === 'svcRes').pop();
const svc = (bot, msg) => {
  bot.send({ t: 'svc', ...msg });
  return lastSvc(bot);
};
const givePot = (c) => {
  addItem(c, ALCHEMY_POT, 1);
  c.flags[POT_FLAG] = true;
};
const toasts = (bot) => bot.msgs.filter((m) => m.t === 'toast').map((m) => m.text);

// ───────────── データ ─────────────
test('錬金: レシピは 30〜80こ。材料と できる 物が あり、組み合わせは かぶらない。章ごとに 増える', () => {
  // （第5章 Step 8 で 影の城の 素材の レシピを 足して 50を こえたので、上を 60に。第65回 D1 で 第6・7章を 足して 80に）
  assert.ok(RECIPES.length + 1 >= 30 && RECIPES.length + 1 <= 80, `${RECIPES.length + 1}こ`);
  const keys = new Set();
  for (const r of RECIPES) {
    assert.ok(ITEMS[r.out], `${r.id}: ${r.out}`);
    assert.ok(r.ins.length >= 2 && r.ins.length <= 3, r.id);
    for (const id of r.ins) assert.ok(ITEMS[id] && ITEMS[id].type !== 'key' && !ITEMS[id].base, `${r.id}: ${id}`);
    const k = [...r.ins].sort().join('|');
    assert.ok(!keys.has(k), `${r.id}: 組み合わせが かぶる`);
    keys.add(k);
    assert.ok(TIER_FLAG[r.tier] !== undefined, r.id);
    // 同じ 武具 2つ（きたえる 回数）と まちがえない
    assert.ok(!(r.ins.length === 2 && r.ins[0] === r.ins[1] && ['weapon', 'armor', 'shield', 'head'].includes(ITEMS[r.ins[0]].type)), r.id);
  }
  for (let t = 1; t <= 7; t++) assert.ok(RECIPES.filter((r) => r.tier === t).length >= 2, `第${t}章`);
  for (const id of [...STARTER_RECIPES, ...Object.values(KEEPER_RECIPES).flat()]) assert.ok(RECIPE_BY_ID[id], id);
  // 作って 売っても あまり もうからない（材料の ねだんの 1.6倍＋20 まで。★装備と 星の鉄〈材料に 使う 品〉は のぞく）
  for (const r of RECIPES) {
    if (ITEMS[r.out].src === 'alchemy' || r.out === 'star_iron') continue;
    const cost = r.ins.reduce((a, id) => a + Math.max(sellPrice(id), ITEMS[id].price || 0), 0);
    assert.ok(sellPrice(r.out) <= cost * 1.6 + 20, `${r.id}: ${sellPrice(r.out)} / ${cost}`);
  }
});

test('錬金で 作って いた ★装備: 10〜15こ（★2〜★4）。材料に その章の ボスの 品・地方の 品。第117回: 鍛冶屋の「作る」で 作る（店・宝箱では 手に入らない）', () => {
  assert.ok(ALCHEMY_GEAR.length >= 10 && ALCHEMY_GEAR.length <= 15, `${ALCHEMY_GEAR.length}こ`);
  const names = new Map();
  for (const [id, it] of Object.entries(ITEMS)) {
    // 第117回 G1班: ガチャ・まぼろしの 回ろうの 写し（orig）は もとの 品と 同じ 名前
    if (it.base || it.orig) continue;
    assert.ok(!names.has(it.name), `名前が かぶる: ${it.name}`);
    names.set(it.name, id);
  }
  for (const id of [...ALCHEMY_GEAR, ...REBORN_GEAR]) {
    const it = ITEMS[id];
    assert.ok(it === ALCHEMY_ITEMS[id], id);
    assert.ok(it.rarity >= 2 && it.rarity <= 4 && rarityOf(id) === it.rarity, id);
    assert.ok(it.desc && ITEM_KANA[id] && it.sell > 0 && !(it.price > 0), id);
    assert.ok(['sword', 'axe', 'dagger', 'spear', 'claw', 'whip', 'staff', 'fan', 'boomerang', 'bat'].includes(it.cat) || it.type !== 'weapon', id);
    assert.ok(ITEMS[upgradeId(id, 1)], `${id}: 鍛えられる`);
  }
  for (const id of ALCHEMY_GEAR) {
    const rs = RECIPES.filter((r) => r.out === id);
    assert.equal(rs.length, 1, id);
    // 材料に ボスの 品か 地方の 品（★の 品）
    assert.ok(rs[0].ins.some((x) => ['boss', 'region'].includes(ITEMS[x].src)), `${id}: ${rs[0].ins}`);
    assert.ok(traitText(id), `${id}: とくせい`);
    // 第117回 G1班: 鍛冶屋の「作る」（材料は 同じ）
    const fr = recipeOf(id);
    assert.ok(fr && fr.from === rs[0].id, `${id}: 鍛冶屋の レシピ`);
    assert.deepEqual(fr.mats.flatMap(([m, n]) => Array(n).fill(m)).sort(), [...rs[0].ins].sort(), `${id}: 材料`);
  }
  // 宝箱・ドロップ・ひみつのダンジョンの 品には ない
  for (const src of ['tm', 'boss', 'region', 'sd']) for (const id of rareIds(src)) assert.ok(!ALCHEMY_ITEMS[id], id);
  // 第117回 G1班: 上薬草・特薬草・万能薬は 道具屋で 買える（data/alchemy-move.js の SHOP_ITEMS）
  for (const id of Object.keys(SHOPS)) for (const it of shopItems(SHOPS[id], () => true)) assert.ok(!ALCHEMY_ITEMS[it] || SHOP_ITEMS[it] !== undefined, it);
  // 章が 進むほど 強い（武器の ランク）
  const rankOf = (tier) => Math.max(...RECIPES.filter((r) => r.tier === tier && ITEMS[r.out].src === 'alchemy').map((r) => ITEMS[r.out].rank));
  for (let t = 2; t <= 7; t++) assert.ok(rankOf(t) >= rankOf(t - 1), `第${t}章`);
});

test('ボスの 品: 必ず 落とす。強さは その章の 店の 一番 よい 品と おなじ くらい ＋ とくせい 1つ（★2）', () => {
  assert.equal(BOSS_RARE_N, 1);
  assert.equal(REGION_RARE_N, 500);
  const shopBest = (it) => {
    const key = it.type === 'weapon' ? 'atk' : 'def';
    const same = Object.values(ITEMS).filter((x) => !x.base && x.price > 0 && x.type === it.type && x.rank === it.rank
      && (it.type !== 'weapon' || x.cat === it.cat) && (it.type !== 'armor' || x.armorType === it.armorType) && (it.type !== 'head' || !!x.helm === !!it.helm));
    return same.length ? Math.max(...same.map((x) => x[key] || 0)) : null;
  };
  const cats = (id) => {
    const it = ITEMS[id];
    const res = Object.keys(it.resist || {});
    return [res.some((k) => ['fire', 'ice', 'water', 'wind', 'bolt', 'dark', 'light', 'blast'].includes(k)), res.some((k) => ['sleep', 'paralyze', 'confuse', 'blind', 'poison', 'silence'].includes(k)), it.crit > 0, it.mpRegen > 0, !!it.onHit].filter(Boolean).length;
  };
  for (const id of rareIds('boss')) {
    const it = ITEMS[id];
    assert.equal(it.rarity, 2, id);
    assert.equal(cats(id), 1, `${id}: とくせいは 1つ（${traitText(id)}）`);
    const best = shopBest(it);
    const key = it.type === 'weapon' ? 'atk' : 'def';
    if (best) assert.ok(it[key] <= best * 1.05 + 1, `${id}: ${it[key]} / 店 ${best}`);
    // かならず 落とす
    const sp = it.boss;
    assert.ok(MONSTERS[sp], sp);
    const rng = makeRng(3);
    for (let i = 0; i < 20; i++) assert.ok(rollDrops(sp, rng).includes(id), `${sp}: ${id}`);
    assert.ok(monsterDrops(sp).some((d) => d.kind === 'brare' && d.rate === 1));
  }
  // 第1章の ボスの 品は 店の ランク3、第5章（アルゴス）は ランク7
  assert.equal(ITEMS[bossRareOf('goldoon')].rank, 3);
  assert.equal(ITEMS[bossRareOf('argos')].rank, 7);
});

test('同じ 武具を 2つ（第32回の きまりの データ）: 前に ふやした 回数は 今も 使える。第117回: 新しくは ふやせない・限界突破も ない', () => {
  const c = newCharacter({ id: 'a', name: 'ソラ', job: 'warrior' });
  assert.equal(maxPlus('stardust_sword', c), 3);
  const m = matchPot(['stardust_sword+2', 'stardust_sword'], c);
  assert.ok(m.ok && m.merge === 'stardust_sword' && m.out === 'stardust_sword+2' && m.recipe === MERGE_RECIPE, JSON.stringify(m));
  assert.ok(!matchPot(['power_ring', 'power_ring'], c).ok, 'アクセサリーは できない');
  c.alchemy = { cap: { stardust_sword: 2 } };
  assert.equal(capUp(c, 'stardust_sword+1'), 2);
  assert.equal(maxPlus('stardust_sword', c), 5, '前に ふやした 回数は のこる');
  assert.equal(maxPlus('stardust_sword', null), 3, 'ほかの 人は 変わらない');
  assert.ok(canUpgrade('stardust_sword+3', c) && upgradeCost('stardust_sword+3', c).to === 'stardust_sword+4');
  assert.equal(upgradeCost('stardust_sword+3', null), null, 'ふやして いない 人は +3 まで');
  assert.equal(upgradeCost('stardust_sword+4', c).to, 'stardust_sword+5');
  assert.equal(upgradeCost('stardust_sword+5', c), null, '第117回: 上限の あとは おしまい（限界突破は ない）');
  assert.equal(rarityOf('stardust_sword+5'), rarityOf('stardust_sword'));
  // 第35回: 店で 買える 装備（★1）は きたえられない（むかしの 記録が あっても 0）
  c.alchemy.cap.iron_sword = 2;
  assert.equal(maxPlus('iron_sword', c), 0);
  assert.equal(maxPlus('iron_sword+2', c), 0);
  assert.equal(upgradeCost('iron_sword+2', c), null);
});

test('第117回: 錬金がまに 入れる・中を 見る は もう できない（入れた 物は へらない）', async () => {
  const { bot, c } = await solo();
  givePot(c);
  c.items = [{ id: 'iron_sword', n: 2 }, { id: 'antidote', n: 2 }];
  for (const msg of [{ action: 'put', ids: ['iron_sword', 'iron_sword'] }, { action: 'put', ids: ['antidote', 'antidote'] }, { action: 'status' }]) {
    const r = svc(bot, { kind: 'alchemy', ...msg });
    assert.equal(r.ok, false);
    assert.match(r.text, /もう使えない/);
  }
  assert.equal(itemCount(c, 'iron_sword'), 2);
  assert.equal(itemCount(c, 'antidote'), 2);
  assert.equal(c.alchemy?.pot, undefined);
});

test('生まれ変わり（隠し要素）: 1だん目は「店の 武器＋素材＋星のかけら」（第117回: 鍛冶屋の「作る」で）。1だん目から 上限＋3 まで 鍛えて もう1回 → 2だん目', () => {
  // 第35回: 5つの 系統。1だん目は れん金（店の 品は きたえられない）
  assert.equal(REBIRTH_START.length, 5);
  assert.deepEqual(REBIRTH_START.map((x) => x.from).sort(), ['bronze_sword', 'oak_staff', 'wood_bat', 'wood_boomerang', 'wood_sword']);
  const c = newCharacter({ id: 'a', name: 'ソラ', job: 'warrior' });
  for (const x of REBIRTH_START) {
    assert.ok(ITEMS[x.from].price > 0 && rarityOf(x.from) === 0 && starsOf(x.from) === 1, `${x.from}: 店の 品（★1）`);
    assert.equal(maxPlus(x.from, null), 0, `${x.from}: 鍛えられない`);
    assert.equal(upgradeCost(x.from, null), null);
    assert.equal(ITEMS[x.to].src, 'reborn');
    assert.equal(ITEMS[x.to].cat, ITEMS[x.from].cat);
    assert.equal(starsOf(x.to), 2, `${x.to}: 1だん目は ★2`);
    const m = matchPot([x.from, x.mat, 'star_shard'], c);
    assert.ok(m.ok && m.out === x.to && m.recipe === x.id, JSON.stringify(m));
    assert.ok(RECIPE_BY_ID[x.id].reborn && !RECIPE_BY_ID[x.id].hidden, '隠さない（第36回）');
    // 第117回 G1班: 鍛冶屋の「作る」に ある（材料は 同じ。カモメ港に 着いた ころから）
    const fr = recipeOf(x.to);
    assert.ok(fr && fr.from === x.id, x.to);
    assert.deepEqual(fr.mats.map(([id]) => id).sort(), [x.from, x.mat, 'star_shard'].sort());
    assert.equal(fr.open, POT_FLAG);
    // 1だん目 → 2だん目
    assert.ok(REBIRTH[x.to], x.to);
  }
  // 第36回: 本だな・メモで わかる。親方も（どこかの 親方が 1つずつ 教える）… 第117回: 鍛冶屋の「作る」に いつも 出る ので、覚える しくみは ない
  for (const x of REBIRTH_START) assert.ok(FORGE_RECIPES.some((r) => r.id === x.to), x.id);
  // 第88回: 作品の 品（work）の 生まれ変わりは test/gear-r88.test.js で たしかめる
  // G13班: 前から ある 品に 作品を つけた 物（r88Tag。魔法学校のつえ）は 前の 生まれ変わりの まま 数える（作品の 生まれ変わりの 表 R88_REBIRTH に ない 物）
  const OLD_REBIRTH = Object.entries(REBIRTH).filter(([from]) => !ITEMS[from].work || (ITEMS[from].r88Tag && !R88_REBIRTH[from]));
  assert.equal(OLD_REBIRTH.length, 5);
  for (const [from, rb] of OLD_REBIRTH) {
    const r = rebirthOf(from);
    assert.ok(r && ITEMS[rb.to] && ITEMS[rb.to].cat === ITEMS[from].cat, from);
    assert.equal(r.at, upgradeLimit(ITEMS[from]) + CAP_UP_MAX);
    assert.ok(ITEMS[upgradeId(from, r.at)], `${from}+${r.at}`);
    assert.ok(ITEMS[rb.to].atk > ITEMS[upgradeId(from, r.at)].atk, `${from}: 強く なる`);
    for (const [m] of rb.mats) assert.ok(ITEMS[m], m);
    assert.ok(starsOf(rb.to) > starsOf(from), '2だん目は ★が 増える');
  }
  // あかがねの剣（ランク4・+3まで）は +6 まで きたえられ、+6 を きたえると 太陽の剣
  assert.equal(maxPlus('akagane_sword', null), 3, '説明には +3 まで（秘密）');
  assert.equal(forgeTop('akagane_sword', null), 6);
  const c4 = upgradeCost('akagane_sword+3', null);
  assert.ok(c4 && c4.to === 'akagane_sword+4' && c4.over && !c4.reborn);
  assert.equal(upgradeCost('akagane_sword+6', null).to, 'sun_sword');
  assert.ok(upgradeCost('akagane_sword+6', null).reborn);
  assert.equal(upgradeCost('sun_sword+5', null), null, '2だんめで おしまい');
  // 店の 武器は もう 生まれ変わらない（むかしの とちゅうの +5 も）
  assert.equal(rebirthOf('bronze_sword'), null);
  assert.equal(upgradeCost('bronze_sword+5', null), null);
  assert.equal(upgradeCost('iron_sword+3', null), null);
});

test('生まれ変わり: 鍛冶屋の「作る」で 1だん目 → 鍛冶屋で 鍛えると「〇〇は△△に生まれ変わった！」（装備していても）', async () => {
  const { bot, c } = await solo();
  c.flags[POT_FLAG] = true;
  c.gold = 99999;
  c.items = [{ id: 'bronze_sword', n: 1 }, { id: 'iron_shard', n: 99 }, { id: 'star_shard', n: 40 }, { id: 'silver_shard', n: 30 }, { id: 'star_iron', n: 1 }, { id: 'flame_stone', n: 3 }];
  // かじ屋では きたえられない（店の 品）
  const no = svc(bot, { kind: 'forge', action: 'upgrade', id: 'bronze_sword' });
  assert.equal(no.ok, false);
  assert.match(no.text, /店の品（★1）は、鍛えられない/);
  // 第117回 G1班: 鍛冶屋の「作る」（銅の剣・銀のかけら・星のかけら）
  const made = svc(bot, { kind: 'forge', action: 'craft', id: 'akagane_sword' });
  assert.equal(made.ok, true, made.text);
  assert.equal(itemCount(c, 'akagane_sword'), 1);
  assert.equal(itemCount(c, 'bronze_sword'), 0);
  let id = 'akagane_sword';
  for (let n = 1; n <= 6; n++) {
    const r = svc(bot, { kind: 'forge', action: 'upgrade', id });
    assert.equal(r.ok, true, r.text);
    id = r.upgraded;
  }
  assert.equal(id, 'akagane_sword+6');
  c.equip.weapon = id;
  c.items = c.items.filter((e) => e.id !== id);
  const r = svc(bot, { kind: 'forge', action: 'upgrade', id, who: 'self' });
  assert.equal(r.ok, true, r.text);
  assert.equal(r.reborn, true);
  assert.match(r.text, /あかがねの剣\+6は、太陽の剣に生まれ変わった！/);
  assert.equal(c.equip.weapon, 'sun_sword');
  assert.equal(svc(bot, { kind: 'forge', action: 'upgrade', id: 'sun_sword', who: 'self' }).ok, true, 'また 鍛えられる');
});

// ───────────── かま（第117回 G1班: なくした）─────────────
test('第117回: 鍛冶屋で 錬金がまを もらわない・親方も レシピを 教えない（作れる 物は「作る」に ならぶ）', async () => {
  const { world, bot, c } = await solo();
  const open = async () => {
    const smith = MAPS.sea.npcById.port_smith;
    world.placeSession(bot.s, 'sea', smith.x + 0.5, smith.y + 2.5, 'up');
    bot.send({ t: 'interact', kind: 'npc', id: 'port_smith' });
    await new Promise((r) => setImmediate(r));
    return bot.msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps).filter((st) => st[0] === 'ui').pop()[2];
  };
  c.flags[POT_FLAG] = true;
  const ui = await open();
  assert.ok(!ui.gift && !ui.tip, 'かまも コツも ない');
  assert.ok(!hasKeyItem(c, ALCHEMY_POT));
  assert.deepEqual(knownRecipes(c), []);
  assert.ok(ui.recipes.includes('jou_herb') === false, '上薬草は 道具屋');
  assert.ok(ui.recipes.includes('revive_flower') && ui.recipes.includes('silver_shard') && ui.recipes.includes('akagane_sword'), '錬金の 品も「作る」に');
  await bot.settle();
});

test('第117回: 本棚に 錬金の 本は ない・錬金のメモは 使えない（売る 品）・フィールドの 宝箱に メモは 入らない', async () => {
  const { world, bot, c } = await solo();
  const s = bot.s;
  const m = MAPS.overworld;
  let shelf = null;
  for (let i = 0; i < m.tiles.length && !shelf; i++) if (m.tiles[i] === T.BOOKSHELF) shelf = { x: i % m.w, y: Math.floor(i / m.w) };
  assert.ok(shelf);
  givePot(c);
  world.placeSession(s, 'overworld', shelf.x + 0.5, shelf.y + 1.5, 'up');
  const before = bot.msgs.length;
  world.searchTile(s, shelf.x, shelf.y, T.BOOKSHELF);
  await bot.settle();
  assert.ok(!bot.msgs.slice(before).some((x) => JSON.stringify(x).includes('錬金の本')), 'かまを 持って いても 普通の 本棚');
  assert.deepEqual(knownRecipes(c), []);
  // メモ: 使えない・売れる
  addItem(c, ALCHEMY_MEMO, 1);
  const res = () => bot.msgs.filter((x) => x.t === 'menuRes').pop();
  bot.send({ t: 'menu', action: 'useItem', id: ALCHEMY_MEMO, ref: 'self' });
  assert.notEqual(res()?.ok, true);
  assert.equal(itemCount(c, ALCHEMY_MEMO), 1);
  assert.ok(sellPrice(ALCHEMY_MEMO) > 0);
  assert.equal(ITEMS[ALCHEMY_MEMO].effect, undefined);
  for (const z of FIELD_CHEST_ZONES) assert.ok(!fieldChestLootTable(z).some((e) => e.item === ALCHEMY_MEMO), z);
});

// ───────────── セーブ ─────────────
test('セーブ: こわれた 形を なおす・もう 倒した ボスの 品を 渡す（1回だけ）・データ合わせ', () => {
  const c = newCharacter({ id: 'o', name: 'オト', job: 'mage' });
  c.kills = { goldoon: 1, giant_squid: 2, wolf: 30 };
  c.items.push({ id: 'kraken_whip', n: 1 });
  c.alchemy = { known: ['r_jou_herb', 'nope', 3, 'r_jou_herb'], shelves: 'x', cap: { iron_sword: 9, nope: 1, wood_sword: -1 }, pot: { out: 'nope', left: 3, recipe: 'r_jou_herb' }, fxPending: { who: 'self' } };
  const up = upgradeSave({ version: 4, characters: { o: c } }).data.characters.o;
  assert.deepEqual(up.alchemy.known, ['r_jou_herb']);
  assert.deepEqual(up.alchemy.shelves, []);
  assert.deepEqual(up.alchemy.cap, { iron_sword: CAP_UP_MAX });
  assert.equal(up.alchemy.pot, undefined);
  assert.equal(up.alchemy.fxPending, undefined, '第117回: 入れかえの まちは すてる');
  assert.equal(itemCount(up, 'goldoon_fist'), 1, '倒した ボスの 品');
  assert.equal(itemCount(up, 'kraken_whip'), 1, 'もう 持っている 物は 増えない');
  assert.equal(up.bestiary.goldoon.drop_goldoon_fist, 1);
  const again = upgradeSave({ version: 4, characters: { o: up } }).data.characters.o;
  assert.equal(itemCount(again, 'goldoon_fist'), 1, '2回めは 渡さない');
  // データ合わせ: レシピ・本だなは 両方、回数は 多い ほう
  const m = mergeAlchemy({ known: ['a'] }, { known: ['r_jou_herb'], cap: { iron_sword: 1 } }, { known: ['r_panacea'], cap: { iron_sword: 2 }, shelves: ['k'] }, true);
  assert.deepEqual(m.known.sort(), ['r_jou_herb', 'r_panacea']);
  assert.equal(m.cap.iron_sword, 2);
  assert.deepEqual(m.shelves, ['k']);
  const A = { ...newCharacter({ id: 'a', name: 'ア', job: 'mage' }), alchemy: { known: ['r_jou_herb'] }, savedAt: 1 };
  const B = { ...newCharacter({ id: 'a', name: 'ア', job: 'mage' }), alchemy: { known: ['r_panacea'] }, savedAt: 2 };
  const merged = mergeChars(newCharacter({ id: 'a', name: 'ア', job: 'mage' }), A, B);
  assert.deepEqual([...merged.alchemy.known].sort(), ['r_jou_herb', 'r_panacea']);
});

test('文字の 決まり（錬金がま・生まれ変わり）', () => {
  for (const f of ['public/js/shared/data/items-alchemy.js', 'public/js/shared/data/alchemy.js', 'public/js/shared/world/alchemy.js', 'public/js/shared/data/alchemy-move.js', 'public/js/client/ui/forge.js']) {
    assert.deepEqual(checkFile(f), [], f);
  }
  for (const id of Object.keys(ALCHEMY_ITEMS)) assert.ok(!/ /.test(ITEMS[id].name + ITEMS[id].desc), id);
  assert.equal(baseItemId('akagane_sword+2'), 'akagane_sword');
  assert.ok(SLOTS.includes(ITEMS.dragon_slayer.type));
});
