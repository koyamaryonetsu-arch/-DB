// 装備の ランクと、魔物が 落とす 物（長い 物語の ための ものさし）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, EQUIP_RANKS, RANK_MAX, SLOTS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTERS_TM2 } from '../public/js/shared/data/monsters-tm2.js';
import { MONSTERS_C12A } from '../public/js/shared/data/monsters-c12a.js';
// 第4部 第1章 第2幕 B班（ボスは 装備を 落とさない）
import { MONSTERS_C12B } from '../public/js/shared/data/monsters-c12b.js';
// 第4部 第1章 第3幕 B班（ボスは 装備を 落とさない）
import { MONSTERS_C12C } from '../public/js/shared/data/monsters-c12c.js';
// 第4部 第1章 第4幕 B班（ボスは 装備を 落とさない。第1章の 大事な 装備は 物語で 王が わたす）
import { MONSTERS_C12D } from '../public/js/shared/data/monsters-c12d.js';
import { MONSTERS_C13A } from '../public/js/shared/data/monsters-c13a.js';
import { MONSTERS_C13B } from '../public/js/shared/data/monsters-c13b.js';
import { MONSTERS_C13C } from '../public/js/shared/data/monsters-c13c.js';
import { MONSTERS_C13D } from '../public/js/shared/data/monsters-c13d.js';
import { MONSTERS_C14A } from '../public/js/shared/data/monsters-c14a.js';
import { MONSTERS_C14B } from '../public/js/shared/data/monsters-c14b.js';
import { MONSTERS_C14C } from '../public/js/shared/data/monsters-c14c.js';
import { MONSTERS_C14D } from '../public/js/shared/data/monsters-c14d.js';
import { MONSTERS_C15A } from '../public/js/shared/data/monsters-c15a.js';
import { MONSTERS_C15B } from '../public/js/shared/data/monsters-c15b.js';
import { MONSTERS_C15C } from '../public/js/shared/data/monsters-c15c.js';
import { MONSTERS_C15D } from '../public/js/shared/data/monsters-c15d.js';
import { MONSTERS_C16A } from '../public/js/shared/data/monsters-c16a.js';
import { MONSTERS_C16B, MONSTERS_C16C } from '../public/js/shared/data/monsters-c16bc.js';
import { MONSTERS_C16D } from '../public/js/shared/data/monsters-c16d.js';
import { MONSTERS_C17A } from '../public/js/shared/data/monsters-c17a.js';
import { MONSTERS_C17B } from '../public/js/shared/data/monsters-c17b.js';
import { MONSTERS_C17C } from '../public/js/shared/data/monsters-c17c.js';
import { MONSTERS_C18A } from '../public/js/shared/data/monsters-c18a.js';
import { MONSTERS_C18B } from '../public/js/shared/data/monsters-c18b.js';
import { MONSTERS_C18C } from '../public/js/shared/data/monsters-c18c.js';
import { MONSTERS_C18D } from '../public/js/shared/data/monsters-c18d.js';
import { MONSTERS_C19A } from '../public/js/shared/data/monsters-c19a.js';
import { MONSTERS_C19B } from '../public/js/shared/data/monsters-c19b.js';
import { C18B_FUN } from '../public/js/shared/data/items-c18b.js';
import { C18C_FUN } from '../public/js/shared/data/items-c18c.js';
import { C18D_FUN } from '../public/js/shared/data/items-c18d.js';
import { C19A_FUN, C19A_SHOP_FUN } from '../public/js/shared/data/items-c19a.js';
import { C19B_FUN, C19B_SHOP_FUN } from '../public/js/shared/data/items-c19b.js';
import { MONSTERS_C17D } from '../public/js/shared/data/monsters-c17d.js';
import { SHOPS, STAR_TRADES, shopItems } from '../public/js/shared/data/shops.js';
import { monsterDrops, rollDrops, stealPick, DROP_N, RARE_DROP_DIV } from '../public/js/shared/data/loot.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { mergeChars } from '../public/js/shared/world/merge.js';
import { newCharacter, itemCount, gainExp, expForLevel, computeStats, ownsItem } from '../public/js/shared/stats.js';
import { makeRng } from '../public/js/shared/rng.js';
import { Bot } from './helpers.js';

const EQUIPS = Object.entries(ITEMS).filter(([, it]) => SLOTS.includes(it.type));
const defOf = (it) => (it.def || 0) + (it.bonus?.def || 0);
// 1人 1つの 見た目の 品（第6部。物語・寄り道・宝箱が わたす。ボスの 品では ない。強さは 無し）: 服も ある
const LOOK = new Set([...C18B_FUN, ...C18C_FUN, ...C18D_FUN, ...C19A_FUN, ...C19B_FUN]), SOLD = new Set([...C19A_SHOP_FUN, ...C19B_SHOP_FUN]); // SOLD … 店で 買える 見た目だけの 品（宝箱に 出ない ように ★2 の まま）

test('装備: 全て ランクが あり、★は 店で 買えない', () => {
  assert.equal(EQUIP_RANKS.length, RANK_MAX);
  EQUIP_RANKS.forEach((r, i) => assert.equal(r.rank, i + 1));
  for (const [id, it] of EQUIPS) {
    assert.ok(Number.isInteger(it.rank) && it.rank >= 1 && it.rank <= RANK_MAX, `${id} の ランク`);
    if (SOLD.has(it.base || id)) { assert.ok(!it.unique && (it.base || (it.price > 0 && !it.atk && !defOf(it) && !it.bonus && !it.sell)), `${id}: 店で 買える 見た目だけの 品`); continue; }
    if (it.star || it.unique) assert.ok(!(it.price > 0), `${id} は 店の 品では ない`);
    if (LOOK.has(it.base || id)) assert.ok(it.unique && (it.base || (!it.atk && !defOf(it) && !it.bonus)), `${id}: 見た目だけの 品`); // 服は 鍛えられる（＋1〜）
    else if (it.unique && it.src !== 'c14dw') assert.equal(it.type, 'acc', `${id}: ボスの 品は アクセサリー`); // c14dw … 第148回: わけあう日の 大事な 装備（物語で 1人 1つ。武器 10種と エプロン）
    if (it.rank < RANK_MAX) assert.ok(!it.name.includes('伝説'), `${id}: 「伝説」は ランク10だけ`);
  }
});

test('装備: おなじ 種類なら ランクが 上がるほど 強い（店の 品）', () => {
  // [グループ名, 強さ]
  const groups = new Map();
  const put = (key, id, it, power) => {
    if (it.star || !(it.price > 0) || SOLD.has(id)) return;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ id, rank: it.rank, power });
  };
  for (const [id, it] of EQUIPS) {
    if (it.type === 'weapon') put(`weapon:${it.cat}`, id, it, it.atk);
    else if (it.type === 'armor') put(`armor:${it.armorType}`, id, it, defOf(it));
    else if (it.type === 'shield') put('shield', id, it, defOf(it));
    else if (it.type === 'head') put(`head:${it.helm ? 'helm' : 'hat'}`, id, it, defOf(it));
  }
  for (const [key, list] of groups) {
    for (const a of list) {
      for (const b of list) {
        if (a.rank < b.rank) assert.ok(a.power <= b.power, `${key}: ${a.id}（ランク${a.rank} ${a.power}）より ${b.id}（ランク${b.rank} ${b.power}）が 強い`);
      }
    }
  }
  // 竹のバットで 木→金属の あいだが うまる（第3章で はがねの バット・第4章 王都で ヤシの木のバット・ドゥナで いかりのバット・第5章 ハネノで 雷雲のバット・
  // 第5章 Step 6・7 の ハネノの ランク9の 店で あかつきのバット）
  const bats = groups.get('weapon:bat').map((x) => x.rank).sort((a, b) => a - b);
  // 第6章の 千年前の 里（ランク10）で 古木のバット
  assert.deepEqual([...new Set(bats)], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('お店: 売るのは その章の ランク。★や ボスの 品は 売らない', () => {
  const all = (id) => shopItems(SHOPS[id], () => true);
  const ranks = (list) => list.filter((id) => SLOTS.includes(ITEMS[id].type)).map((id) => ITEMS[id].rank);
  assert.ok(ranks(all('village')).every((r) => r === 1), 'ホシフル村は ランク1');
  assert.ok(ranks(SHOPS.weapon.items).every((r) => r <= 2), 'ルミナの 武器屋は はじめ ランク2まで');
  assert.ok(ranks(SHOPS.armor.items).every((r) => r <= 2));
  assert.ok(ranks(all('weapon')).some((r) => r === 3), '森の主の 後で ランク3');
  // 第120回 A班: 第4部が 始まると（c12a_start）カモメ港の 武具屋に 店の ランク 17 の 潮風の 品（c12as_）も ならぶ
  assert.ok(ranks(all('port_arms').filter((id) => !/^c1[28]as_/.test(id))).every((r) => r === 4), 'カモメ港は ランク4');
  for (const id of Object.keys(SHOPS)) for (const it of all(id)) assert.ok(!ITEMS[it].star && !ITEMS[it].unique, `${id}: ${it}`);
  for (const t of STAR_TRADES) assert.ok(ITEMS[t.item], t.item);
});

test('落とす物: 普通の 魔物は「よく」と「レア」、ボスは 必ず 落とす', () => {
  for (const [sp, m] of Object.entries(MONSTERS)) {
    const list = monsterDrops(sp);
    for (const d of list) assert.ok(ITEMS[d.item], `${sp}: ${d.item}`);
    if (m.breedOnly || !(m.exp > 0)) continue; // 配合だけ・物語の 敵
    // 第117回: 宝の地図 2.0 の 主 34しゅは ボスの 品で なく テーマの 素材を かならず 落とす（ごほうびは 主の 宝箱。test/treasure-v2-r117.test.js）
    if (m.boss && MONSTERS_TM2[sp]) {
      const bonus = list.filter((d) => d.kind === 'bonus');
      assert.equal(bonus.length, 1, `${sp} の 素材`);
      assert.equal(ITEMS[bonus[0].item].type, 'mat', `${sp}: 素材`);
      continue;
    }
    // 第4部 第1章 第1幕 B班: 第4部の ボスは 装備を 落とさない（第117回の きまり。ごほうびは お金・素材・小さな メダル）
    if (m.boss && (MONSTERS_C12A[sp] || MONSTERS_C12B[sp] || MONSTERS_C12C[sp] || MONSTERS_C12D[sp] || MONSTERS_C13A[sp] || MONSTERS_C13B[sp] || MONSTERS_C13C[sp] || MONSTERS_C13D[sp] || MONSTERS_C14A[sp] || MONSTERS_C14B[sp] || MONSTERS_C14C[sp] || MONSTERS_C14D[sp] || MONSTERS_C15A[sp] || MONSTERS_C15B[sp] || MONSTERS_C15C[sp] || MONSTERS_C15D[sp] || MONSTERS_C16A[sp] || MONSTERS_C16B[sp] || MONSTERS_C16C[sp] || MONSTERS_C16D[sp] || MONSTERS_C17A[sp] || MONSTERS_C17B[sp] || MONSTERS_C17C[sp] || MONSTERS_C17D[sp] || MONSTERS_C18A[sp] || MONSTERS_C18B[sp] || MONSTERS_C18C[sp] || MONSTERS_C18D[sp] || MONSTERS_C19A[sp] || MONSTERS_C19B[sp])) {
      assert.ok(list.every((d) => !SLOTS.includes(ITEMS[d.item].type)), `${sp}: 装備は 落とさない`);
      assert.ok(list.filter((d) => d.kind === 'bonus').every((d) => ITEMS[d.item].type === 'mat'), `${sp}: 素材`);
      continue;
    }
    if (m.boss) {
      const boss = list.filter((d) => d.kind === 'boss');
      assert.equal(boss.length, 1, `${sp} の ボスの 品`);
      assert.ok(ITEMS[boss[0].item].unique, `${sp}: 1人 1つの 品`);
      continue;
    }
    const common = list.find((d) => d.kind === 'common');
    const rare = list.find((d) => d.kind === 'rare');
    assert.ok(common && rare, `${sp} に よく落とす物と レアが ある`);
    // 第50回: 種の レアは 前の 1/3（96〜384回に 1回。test/seeds-r50.test.js）
    //   第117回: ふつうの 敵の めずらしい 物は 半分（rare.n は 2倍）。きまりの 数は 前の 数（baseRate）で しらべる
    assert.equal(rare.n, rareBaseN(rare) * RARE_DROP_DIV, `${sp}: めずらしい 物は 半分`);
    if (ITEMS[rare.item].effect?.type === 'seed') assert.ok(rareBaseN(rare) >= 96 && rareBaseN(rare) <= 384, `${sp}: 種の レアは 96〜384回に 1回`);
    else assert.ok(rareBaseN(rare) >= 32 && rareBaseN(rare) <= 128, `${sp}: レアは 32〜128回に 1回`);
    assert.ok(rareBaseN(common) <= 32, `${sp}: よく落とす物は 32回に 1回より よく出る（装備・種は 半分の 前の 数）`);
    const r = ITEMS[rare.item];
    assert.ok(r.type === 'use' || r.type === 'acc' || SLOTS.includes(r.type), `${sp}: レアは 装備か 種`);
    if (r.type === 'use') assert.ok(r.effect?.type === 'seed', `${sp}: 道具の レアは 種`);
  }
  assert.equal(DROP_N.rare, 64);
});

test('落とす物: 1体から 1つまで・レアは まれ・ボスは 必ず・ぬすむと レアが 出やすい', () => {
  const rng = makeRng(11);
  let rare = 0, common = 0;
  const N = 64000;
  for (let i = 0; i < N; i++) {
    const got = rollDrops('wolf', rng);
    assert.ok(got.length <= 1);
    if (got[0] === 'iron_claw') rare++;
    if (got[0] === 'herb') common++;
  }
  // 第117回: めずらしい 物は 半分（64回に 1回 → 128回に 1回）
  assert.ok(rare > N / 128 * 0.8 && rare < N / 128 * 1.2, `レア ${rare}`);
  assert.ok(common > N / 6 * 0.85 && common < N / 6 * 1.15, `よく ${common}`);
  // ボスの 品は かならず（第31回: ちなんだ レア装備も ときどき。1体から ボスの 品 ＋ 1つまで）
  for (let i = 0; i < 20; i++) {
    const got = rollDrops('goldoon', rng);
    assert.equal(got[0], 'rock_bangle');
    assert.ok(got.length <= 2 && got.slice(1).every((id) => id === 'goldoon_fist'), got.join());
  }
  let stolen = 0;
  for (let i = 0; i < 8000; i++) {
    const id = stealPick('wolf', rng);
    assert.ok(id === 'iron_claw' || id === 'herb');
    if (id === 'iron_claw') stolen++;
  }
  assert.ok(stolen > 8000 / 8 * 0.8 && stolen < 8000 / 8 * 1.2, `ぬすんだ レア ${stolen}`);
  assert.equal(stealPick('goldoon', rng), null, 'ボスの 品は ぬすめない');
});

// その まものの 落とす 物を 一時的に かえて たたかう
async function fightWith(drops, runs = 1) {
  const world = new GameWorld({ offline: true, rng: makeRng(21), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(12) - c.exp);
  c.hp = computeStats(c).maxHp;
  const keep = MONSTERS.pururin.drops;
  MONSTERS.pururin.drops = drops;
  try {
    for (let i = 0; i < runs; i++) {
      startFieldBattle(world, bot.s, { id: 'test' + i, sp: 'pururin', group: ['pururin'], zone: 'outskirts', table: 'outskirts', busy: false });
      await bot.settle(8000);
    }
  } finally {
    MONSTERS.pururin.drops = keep;
  }
  return { c, bot };
}

test('落とす物: 手に入れると 図鑑に のる', { timeout: 60000 }, async () => {
  // 第117回: ふつうの 敵の めずらしい 物（装備）は 半分に なり「かならず」に できない。かならず 出る よく落とす 物（薬草）で しらべる
  const { c, bot } = await fightWith({ common: ['herb', 1] });
  assert.equal(bot.battles.length, 1);
  assert.ok(itemCount(c, 'herb') >= 1);
  assert.equal(c.bestiary.pururin.drop_herb, 1, '図鑑に 記録');
  assert.ok(!c.bestiary.pururin.drop_jelly, 'まだ 手に入れていない 物は ？？？のまま');
  const lines = bot.battles[0].result?.lines || bot.battles[0].lines || [];
  assert.ok(JSON.stringify(bot.battles[0]).includes('薬草を持っていた'), JSON.stringify(lines).slice(0, 200));
});

test('ボスの 品は 1人 1つ（2回 倒しても 増えない）', { timeout: 60000 }, async () => {
  const { c } = await fightWith({ boss: ['rock_bangle'] }, 2);
  assert.equal(itemCount(c, 'rock_bangle'), 1);
  assert.ok(ownsItem(c, 'rock_bangle'));
});

test('セーブの ひきつぎ: もう 倒した ボスの 品を 渡す（もう 持っていれば 渡さない）', () => {
  const c = newCharacter({ id: 'hina', name: 'ヒナ', job: 'warrior' });
  c.flags = { c1_treant: true, c1_boss: true, c2_kraken: true };
  c.equip.acc = 'rock_bangle';
  const up = upgradeSave({ version: 3, characters: { [c.id]: c } }).data.characters[c.id];
  assert.equal(itemCount(up, 'forest_necklace'), 1, '森の首飾り');
  assert.equal(itemCount(up, 'deep_ring'), 1, '深海の指輪');
  assert.equal(itemCount(up, 'rock_bangle'), 0, '装備して いるので 増やさない');
  assert.equal(up.equip.acc, 'rock_bangle');
  assert.equal(itemCount(up, 'storm_bangle'), 0, 'まだ たおして いない');
  assert.equal(up.bestiary.dark_treant.drop_forest_necklace, 1);
  // もう いちど 読んでも ふえない
  const again = upgradeSave({ version: 3, characters: { [up.id]: JSON.parse(JSON.stringify(up)) } }).data.characters[up.id];
  assert.equal(itemCount(again, 'forest_necklace'), 1);
  // 新しい セーブは そのまま
  const fresh = newCharacter({ id: 'n', name: 'n', job: 'mage' });
  const up2 = upgradeSave({ version: 3, characters: { n: fresh } }).data.characters.n;
  assert.ok(!up2.items.some((e) => ITEMS[e.id]?.unique));
});

test('家族の データを 合わせる: 両方で ボスの 品を もらっても 1つ', () => {
  const base = newCharacter({ id: 'hina', name: 'ヒナ', job: 'warrior' });
  const a = JSON.parse(JSON.stringify(base));
  const t = JSON.parse(JSON.stringify(base));
  a.items.push({ id: 'rock_bangle', n: 1 }, { id: 'herb', n: 2 });
  t.items.push({ id: 'rock_bangle', n: 1 }, { id: 'herb', n: 3 });
  t.lastPlayed = (a.lastPlayed || 0) + 1000;
  const m = mergeChars(base, a, t);
  assert.equal(itemCount(m, 'rock_bangle'), 1, 'ボスの 品は 増えない');
  assert.equal(itemCount(m, 'herb'), itemCount(base, 'herb') + 5, '普通の 道具は たす');
  // 片方で 売ったら なくなる
  const b2 = JSON.parse(JSON.stringify(m));
  const a2 = JSON.parse(JSON.stringify(m));
  const t2 = JSON.parse(JSON.stringify(m));
  a2.items = a2.items.filter((e) => e.id !== 'rock_bangle');
  assert.equal(itemCount(mergeChars(b2, a2, t2), 'rock_bangle'), 0);
});

// 第117回: ふつうの 敵の めずらしい 物は 出る 数が 半分（loot.js RARE_DROP_DIV）。ここでは 前の 数（baseRate）で しらべる
function rareBaseN(d) {
  return Math.round(1 / (d.baseRate ?? d.rate));
}
