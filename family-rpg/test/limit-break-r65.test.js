// 第65回: 限界とっぱ（かじ屋で 限界の石・れん金がまで 上限まで きたえた 同じ 装備 2つ）
// 第117回 G1班: 限界突破と「同じ 武具 2つで 鍛える 回数 +1」は なくした（家族が 決めた）。新しくは できない。
//   前の セーブの ★の 品は その まま の 強さ（id も データも のこす）。限界の石は 売る 品
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../public/js/shared/data/items.js';
import { upgradeCost, canUpgrade, maxPlus, canLimitBreak, LIMIT_STONE, rebirthOf } from '../public/js/shared/data/forge.js';
import { LB_MAX, lbId, upgradeId, upgradeLimit, CAP_UP_MAX } from '../public/js/shared/data/items-forge.js';
import { matchPot, limitMerge } from '../public/js/shared/data/alchemy.js';
import { fxSlotsOpen } from '../public/js/shared/data/forge-fx.js';
import { isShopGear } from '../public/js/shared/data/items-rare.js';
import { itemSources, sourceText } from '../public/js/shared/item-sources.js';
import { chestLoot } from '../public/js/shared/data/treasure.js';
import { sdBigReward } from '../public/js/shared/data/secret.js';
import { ARENA_RANKS } from '../public/js/shared/data/arena.js';
import { monsterDrops } from '../public/js/shared/data/loot.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { makeRng } from '../public/js/shared/rng.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

const pick = (pred) => Object.keys(ITEMS).find((k) => !ITEMS[k].base && !isShopGear(ITEMS[k]) && !rebirthOf(k) && pred(ITEMS[k]));
const SWORD = pick((it) => it.type === 'weapon' && (it.rank || 1) >= 5);
const char = (cap = 0) => ({ alchemy: { cap: cap ? { [SWORD]: cap } : {} } });

test('第65回 限界突破: 装備が ある・名前に ★・1回 鍛えた ぶん 強い', () => {
  const lim = upgradeLimit(ITEMS[SWORD]);
  for (let k = 1; k <= LB_MAX; k++) {
    const it = ITEMS[lbId(SWORD, lim, k)];
    assert.ok(it, `★${k}`);
    assert.equal(it.name, `${ITEMS[SWORD].name}+${lim}★${k}`);
    assert.equal(it.plus, lim);
    assert.equal(it.lb, k);
    assert.equal(it.atk, ITEMS[upgradeId(SWORD, lim + k)]?.atk ?? it.atk);
    assert.ok(it.atk > ITEMS[upgradeId(SWORD, lim)].atk);
  }
  assert.ok(ITEMS[lbId(SWORD, lim + CAP_UP_MAX, LB_MAX)], '回数を 増やした あとも');
  assert.equal(ITEMS[lbId(SWORD, lim, LB_MAX + 1)], undefined);
  // 第117回 G1班: 効果の わくは +3 で 1つ・+5 で 2つ。前の ★の 品は 前と 同じく 2つ
  assert.equal(fxSlotsOpen(upgradeId(SWORD, lim)), lim >= 5 ? 2 : lim >= 3 ? 1 : 0);
  assert.equal(fxSlotsOpen(lbId(SWORD, lim, 1)), 2);
});

test('第117回 限界突破: 鍛冶屋でも 新しくは できない（上限で おしまい。前の ★の 品は その まま。前に ふやした 回数は のこる）', () => {
  const c = char();
  const lim = maxPlus(SWORD, c);
  assert.ok(lim > 0);
  assert.ok(upgradeCost(upgradeId(SWORD, lim - 1), c), '上限より 下は 普通に 鍛える');
  const top = upgradeId(SWORD, lim);
  assert.equal(canLimitBreak(top, c), false);
  assert.equal(canUpgrade(top, c), false);
  assert.equal(upgradeCost(top, c), null, '上限で おしまい');
  for (let k = 1; k <= LB_MAX; k++) assert.equal(upgradeCost(lbId(SWORD, lim, k), c), null, `★${k} から 先も ない`);
  // 前に れん金で 回数を ふやした 人は ★の まま +1（前の セーブの まま）
  const c1 = char(1);
  const up = upgradeCost(lbId(SWORD, lim, 2), c1);
  assert.equal(up.limit, undefined);
  assert.equal(up.to, lbId(SWORD, lim + 1, 2));
  // 店の 品は できない
  const shop = Object.keys(ITEMS).find((k) => !ITEMS[k].base && ITEMS[k].type === 'weapon' && isShopGear(ITEMS[k]));
  assert.equal(canLimitBreak(shop, c), false);
});

test('第65回 限界突破: 錬金がまの 組み合わせの データ（もとの きまり。第117回 G1班から かまは 使えない ＝ 下の サーバーの テスト）', () => {
  const lim = upgradeLimit(ITEMS[SWORD]);
  const top = lim + CAP_UP_MAX;
  // 回数を ふやす うちは 今まで どおり
  assert.equal(matchPot([upgradeId(SWORD, lim), SWORD], char(0)).lb, undefined);
  const c = char(CAP_UP_MAX);
  assert.equal(matchPot([upgradeId(SWORD, top), SWORD], c).why, 'capMax', '片方が 上限 でない');
  const m = matchPot([upgradeId(SWORD, top), upgradeId(SWORD, top)], c);
  assert.equal(m.ok, true);
  assert.equal(m.lb, 1);
  assert.equal(m.out, lbId(SWORD, top, 1));
  assert.equal(matchPot([lbId(SWORD, top, 2), upgradeId(SWORD, top)], c).out, lbId(SWORD, top, 3));
  assert.equal(limitMerge([lbId(SWORD, top, 3), upgradeId(SWORD, top)], c).why, 'lbMax');
  // 回数を ふやす ときも ★の 物が のこる
  assert.equal(matchPot([upgradeId(SWORD, lim), lbId(SWORD, lim, 1)], char(0)).out, lbId(SWORD, lim, 1));
});

test('第65回 限界の石: 入手先（宝の地図 Lv30〜・闘技場 9・10・秘密のダンジョン 30階〜・第7章の ボス）。第117回: 売る 品', () => {
  assert.equal(ITEMS[LIMIT_STONE].type, 'mat');
  assert.ok(ITEMS[LIMIT_STONE].sell >= 1000, '店で 高く 売れる');
  assert.match(ITEMS[LIMIT_STONE].desc, /今は使わない/);
  let got = 0;
  for (let i = 0; i < 400; i++) if (chestLoot(makeRng(i + 1), 32, 'bossA').item === LIMIT_STONE) got++;
  assert.ok(got > 60 && got < 200, `主の 宝箱 ${got}/400`);
  for (let i = 0; i < 200; i++) assert.notEqual(chestLoot(makeRng(i + 1), 25, 'bossA').item, LIMIT_STONE, 'Lv25 までは 出ない');
  assert.ok(sdBigReward(30).some((e) => e.item === LIMIT_STONE));
  assert.ok(!sdBigReward(25).some((e) => e.item === LIMIT_STONE));
  const ranks = ARENA_RANKS.filter((r) => r.first?.mats?.some(([id]) => id === LIMIT_STONE));
  assert.equal(ranks.length, 5); // 第68回 C: ランク11 も・第74回 C: ランク12 も・第80回 C: ランク13 も
  const withStone = Object.keys(MONSTERS).filter((sp) => monsterDrops(sp).some((d) => d.item === LIMIT_STONE && d.kind === 'bonus'));
  assert.ok(withStone.length >= 4, withStone.join(','));
  const src = itemSources(LIMIT_STONE);
  assert.ok(src.some((s) => s.kind === 'note'));
  assert.ok(src.some((s) => s.kind === 'monster' && s.boss));
  for (const s of src) assert.ok(sourceText(s).length > 0);
});

test('第65回 限界突破: 漢字の 決まり', () => {
  for (const f of gameFiles().filter((x) => /forge|alchemy|gear-fx|item-sources|items-forge/.test(x))) {
    const bad = checkFile(f).filter((p) => p.kind !== 'kana');
    assert.deepEqual(bad, [], f);
  }
});

// ───── サーバーの うごき（かじ屋・れん金がま）─────
import { GameWorld } from '../public/js/shared/world/world.js';
import { ALCHEMY_POT, POT_FLAG } from '../public/js/shared/data/alchemy.js';
import { addItem, itemCount, computeStats } from '../public/js/shared/stats.js';
import { Bot } from './helpers.js';

async function solo() {
  const world = new GameWorld({ offline: true, rng: makeRng(65), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  return { world, bot, c: world.data.characters[bot.char.id] };
}
const svc = (bot, msg) => {
  bot.send({ t: 'svc', ...msg });
  return bot.msgs.filter((m) => m.t === 'svcRes').pop();
};

test('第117回 限界突破: 鍛冶屋で 上限の 物を 鍛えても ★に ならない（石も お金も へらない）。前の ★の 品は その まま 使える', async () => {
  const { bot, c } = await solo();
  const lim = upgradeLimit(ITEMS.flame_sword);
  const top = upgradeId('flame_sword', lim);
  c.equip.weapon = top;
  c.gold = 99999;
  c.items = [{ id: LIMIT_STONE, n: 1 }, { id: 'star_shard', n: 3 }];
  const atk0 = computeStats(c).atk;
  const r = svc(bot, { kind: 'forge', action: 'upgrade', id: top, who: 'self' });
  assert.equal(r.ok, false, r.text);
  assert.match(r.text, /これ以上鍛えられない/);
  assert.equal(c.equip.weapon, top);
  assert.equal(computeStats(c).atk, atk0);
  assert.equal(itemCount(c, LIMIT_STONE), 1);
  assert.equal(c.gold, 99999);
  // 前の セーブの ★1（+3★1）は 前と 同じ 強さで 装備できる。鍛冶屋では「もう 限界突破して ある 品」
  const old = lbId('flame_sword', lim, 1);
  c.equip.weapon = old;
  assert.equal(ITEMS[old].atk, ITEMS[upgradeId('flame_sword', lim + 1)]?.atk ?? ITEMS[old].atk);
  assert.ok(computeStats(c).atk > atk0, '前の ★の 品は 強い まま');
  const no = svc(bot, { kind: 'forge', action: 'upgrade', id: old, who: 'self' });
  assert.equal(no.ok, false);
  assert.match(no.text, /限界突破してある品/);
});

test('第117回 限界突破: 錬金がまで 同じ 物 2つ も もう できない（袋の 物は そのまま）', async () => {
  const { bot, c } = await solo();
  addItem(c, ALCHEMY_POT, 1);
  c.flags[POT_FLAG] = true;
  const top = upgradeLimit(ITEMS.flame_sword) + CAP_UP_MAX;
  c.alchemy = { ...(c.alchemy || {}), cap: { flame_sword: CAP_UP_MAX } };
  c.items.push({ id: upgradeId('flame_sword', top), n: 2 });
  const put = svc(bot, { kind: 'alchemy', action: 'put', ids: [upgradeId('flame_sword', top), upgradeId('flame_sword', top)] });
  assert.equal(put.ok, false);
  assert.match(put.text, /もう使えない/);
  assert.equal(itemCount(c, upgradeId('flame_sword', top)), 2);
  assert.equal(itemCount(c, lbId('flame_sword', top, 1)), 0);
  // 前に ふやした 回数（cap）は のこる ＝ +top まで 鍛えた 品は その まま
  assert.equal(maxPlus('flame_sword', c), top);
});
