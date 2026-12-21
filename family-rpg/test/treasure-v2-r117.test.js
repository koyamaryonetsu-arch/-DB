// 第117回 T班: 宝の地図 2.0（docs/plan-treasure-v2.md・docs/plan-r117-now.md の T）
// 家族の 声:「宝の地図の 貴重さを 高めたい。かんたんに 手に 入りすぎる くせに、ダンジョンや ボスが 単調で あきる」
//   「炎の とか 氷の とか、名前が つくなら、それに 関係する ダンジョン（マップも 敵も）に」「ふつうの 敵の ドロップ率を 下げる（めずらしい 物だけ）」
//   「報酬に 魔物の 卵。レア度は 確率。卵は 歩いた 歩数で かえる」「光と 機械も 足して。謎の 地図も 入れて」
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS, POS } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTERS_TM } from '../public/js/shared/data/monsters-tm.js';
import { MONSTERS_TM2, TM2_BOSS_LINES } from '../public/js/shared/data/monsters-tm2.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS, ITEM_KANA } from '../public/js/shared/data/items.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { monsterDrops, rollDrops, RARE_DROP_DIV, isRareDrop } from '../public/js/shared/data/loot.js';
import {
  TM_THEMES, THEME_KEYS, TM_MAX, caveInfo, tmFlagsOf, tmTitle, tmMapName, tmThemeLabel, floorMapId, mapDropRate, tmBossRewards, chestLoot,
  tmBossPow, tmBossPowOf, bossLvOf, TM_GOLD_POW, TM_GOLD_LV, tmBossNextRate, tmPoolOf, tmMonFrom, seed36, repairTreasureMaps, mergeTreasureMaps,
  TM_DROP_NORMAL, TM_DROP_STRONG, TM_DROP_CAVE,
} from '../public/js/shared/data/treasure.js';
import {
  EGG_RATES, EGG_RARITIES, EGG_WARM_MAX, eggPool, rollEggRarity, rollHatch, eggStage, eggWords, makeEgg, repairEggs, mergeEggs, eggName,
} from '../public/js/shared/data/eggs.js';
import { grantEgg } from '../public/js/shared/world/eggs.js';
import { pickDigSpot } from '../public/js/shared/world/treasure.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { checkText } from '../tools/kanji-check.mjs';
import { mergeChars } from '../public/js/shared/world/merge.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { Bot, tickN } from './helpers.js';

const noBad = (s) => assert.deepEqual(checkText(s), [], s);

async function hero(seed = 7) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  for (const f of STORY_STEPS.slice(0, STORY_STEPS.indexOf('c1_clear') + 1)) c.flags[f] = true;
  return { world, bot, c };
}

// ───────────── 1. 手に 入りにくく ─────────────
test('拾う 率: ふつう 1/500・強い 敵 1/300・洞窟の 中 1/250', () => {
  assert.equal(TM_DROP_NORMAL, 1 / 500);
  assert.equal(TM_DROP_STRONG, 1 / 300);
  assert.equal(TM_DROP_CAVE, 1 / 250);
  assert.equal(mapDropRate({ maxEnemyLv: 10, playerLv: 40 }), 1 / 500, '弱い 敵');
  assert.equal(mapDropRate({ maxEnemyLv: 38, playerLv: 40 }), 1 / 300, '自分の レベル − 2 より 上は 強い 敵');
  assert.equal(mapDropRate({ maxEnemyLv: 60, playerLv: 40 }), 1 / 300);
  assert.equal(mapDropRate({ inCave: true, maxEnemyLv: 90, playerLv: 40 }), 1 / 250);
  assert.equal(mapDropRate({ fixed: true, boss: false }), 0);
  // 拾った 回数で たしかめる（ふつうの 戦い 50000回 → 100回 くらい）
  const rng = makeRng(117);
  let n = 0;
  for (let i = 0; i < 50000; i++) if (rng.chance(mapDropRate({ maxEnemyLv: 10, playerLv: 40 }))) n++;
  assert.ok(n > 70 && n < 135, `${n}/50000`);
});

test('主を たおした あとの 地図: 5わり（金の 地図の 主は いつも）', () => {
  let gold = 0, plain = 0;
  for (let s = 0; s < 3000; s++) {
    if (tmFlagsOf(s).gold) { gold++; assert.equal(tmBossNextRate(s), 1); } else { plain++; assert.equal(tmBossNextRate(s), 0.5); }
  }
  assert.ok(gold > 200 && plain > 2000);
});

test('金の 地図・謎の 地図は 1わりずつ（seed で きまる。レベルが かわっても おなじ）', () => {
  let gold = 0, myst = 0;
  const N = 20000;
  for (let s = 0; s < N; s++) {
    const f = tmFlagsOf(s * 7919 + 1);
    if (f.gold) gold++;
    if (f.mystery) myst++;
    if (s < 200) for (const lv of [1, 25, 50]) assert.equal(caveInfo(s * 7919 + 1, lv).gold, f.gold);
  }
  assert.ok(Math.abs(gold / N - 0.1) < 0.01, `金 ${gold / N}`);
  assert.ok(Math.abs(myst / N - 0.1) < 0.01, `謎 ${myst / N}`);
});

test('持てる 地図は 99まい（いっぱいの 時は もう 持てない）・拾った 地図の 1わりは 金の 地図', async () => {
  const { world, c } = await hero(3);
  const s = c;
  assert.equal(TM_MAX, 99);
  const { grantTreasureMap } = await import('../public/js/shared/world/treasure.js');
  let gold = 0;
  for (let i = 0; i < TM_MAX; i++) {
    const r = grantTreasureMap(world, s, { lv: 5 });
    assert.ok(r);
    if (tmFlagsOf(r.seed).gold) gold++;
  }
  assert.equal(grantTreasureMap(world, s, { lv: 5 }), null);
  assert.ok(gold >= 3 && gold <= 20, `金の 地図 ${gold}/99`);
});

// ───────────── 2. テーマ 10 ─────────────
test('テーマ 10: 名前 ＝ 中み（形・色・魔物・主・素材・★5・卵）', () => {
  assert.deepEqual(THEME_KEYS.slice().sort(), ['bolt', 'dark', 'earth', 'forest', 'ice', 'lava', 'light', 'machine', 'water', 'wind']);
  const labels = THEME_KEYS.map((k) => TM_THEMES[k].label);
  assert.deepEqual(labels.slice().sort(), ['光', '大地', '機械', '森', '水', '氷', '炎', '闇', '雷', '風'].sort());
  const shapes = new Set();
  for (const k of THEME_KEYS) {
    const th = TM_THEMES[k];
    shapes.add(th.shape);
    for (const n of th.names) noBad(n);
    noBad(th.place);
    assert.ok(th.mons.length >= 15, k);
    for (const sp of th.mons) assert.ok(MONSTERS[sp] && !MONSTERS[sp].boss, `${k}: ${sp}`);
    assert.equal(th.bosses.length, 3, k);
    for (const b of [...th.bosses, th.gold]) assert.ok(MONSTERS_TM[b], `${k}: ${b}`);
    assert.ok(MONSTERS_TM[th.gold].tmGold, `${k}: 金の 地図だけの 主`);
    assert.ok(ITEMS[th.mat]?.type === 'mat' && ITEMS[th.mat].sell > 0 && ITEM_KANA[th.mat], th.mat);
    for (const id of th.star5) assert.ok(ITEMS[id]?.type === 'weapon' && ITEMS[id].src === 'tm', id);
    for (const sp of th.eggSr) assert.ok(MONSTER_FRIENDS[sp], `${k}: ${sp}`);
  }
  assert.ok(shapes.size >= 7, `形 ${[...shapes]}`);
  // 主は 40しゅ（前の 6しゅ ＋ 新しい 34しゅ。どれも 1つの テーマだけ）
  const all = THEME_KEYS.flatMap((k) => [...TM_THEMES[k].bosses, TM_THEMES[k].gold]);
  assert.equal(all.length, 40);
  assert.equal(new Set(all).size, 40);
  assert.equal(Object.keys(MONSTERS_TM2).length, 34);
  assert.equal(Object.keys(MONSTERS_TM).length, 40);
});

test('テーマの 洞窟: 色（palette）・暗さ・形・階の 名前', () => {
  const seen = new Set();
  for (let s = 1; s < 3000 && seen.size < 10; s++) {
    const info = caveInfo(s, 20);
    if (seen.has(info.theme) || info.gold) continue;
    seen.add(info.theme);
    const th = TM_THEMES[info.theme];
    const m = MAPS[floorMapId({ seed: s, lv: 20, map: 'overworld', x: 1, y: 1 }, 1)];
    assert.equal(m.theme, th.palette || undefined, info.theme);
    assert.equal(m.dark, th.dark);
    assert.equal(m.tm.theme, info.theme);
    assert.equal(m.tm.shape, th.shape);
    assert.ok(m.name.startsWith(info.caveName));
    assert.match(m.name, th.up ? /　1階$/ : /　地下1階$/);
    // テーマの かざり（森は 木・工場は 歯車か レール）
    if (info.theme === 'forest') assert.ok([...m.tiles].includes(T.TREE), '森の 木');
    if (info.theme === 'machine') assert.ok([...m.tiles].some((t) => t === T.BIG_GEAR || t === T.RAIL), '工場の 歯車・レール');
  }
  assert.equal(seen.size, 10);
});

test('階の 数: レベルで 2〜5階・金の 地図は ＋1階', () => {
  for (let s = 0; s < 2000; s++) {
    for (const lv of [1, 12, 13, 30, 50]) {
      const info = caveInfo(s, lv);
      const base = info.floors - (info.gold ? 1 : 0);
      assert.ok(base >= 2 && base <= 5, `${lv}: ${base}`);
      if (lv === 1) assert.ok(base <= 3);
      if (lv === 50) assert.equal(base, 5);
    }
  }
});

test('敵: テーマの 魔物から 地図の レベルに 近い 物・めずらしい 魔物（経験値 多い）・ネタバレの 魔物は 出ない', () => {
  for (const k of THEME_KEYS) {
    for (const lv of [1, 10, 20, 30, 40, 45, 50]) {
      const pool = tmPoolOf(lv, k);
      assert.ok(pool.length >= 4 && pool.length <= 6, `${k} Lv${lv}`);
      for (const sp of pool) assert.ok(lv >= tmMonFrom(sp), `${k} Lv${lv}: ${sp}`);
    }
  }
  // 氷の 洞窟（地図 Lv10）は 氷の 魔物
  const icy = tmPoolOf(10, 'ice');
  assert.ok(icy.filter((sp) => (MONSTERS[sp].resist?.ice ?? 1) <= 0.6).length >= 3, icy.join(','));
  // 炎の 洞窟は 炎の 魔物
  const hot = tmPoolOf(10, 'lava');
  assert.ok(hot.filter((sp) => (MONSTERS[sp].resist?.fire ?? 1) <= 0.5).length >= 3, hot.join(','));
  // めずらしい 魔物（ゴールドの 色ちがい）
  const { ensureEncounterTable } = TM_ENC;
  const t = ENCOUNTER_TABLES[ensureEncounterTable(20, 'bolt')];
  const rare = t.find((e) => e.rare);
  const id = rare.group[0][0];
  assert.ok(MONSTERS[id].variant && MONSTERS[id].exp > MONSTERS[MONSTERS[id].variant.base].exp * 2, id);
  const total = t.reduce((a, e) => a + e.w, 0);
  assert.ok(rare.w / total < 0.05, 'まれ');
});
const TM_ENC = await import('../public/js/shared/data/treasure.js');

test('主 40しゅ: しくみ なし（ためる・手下・HP で かわる 動き なし）・テーマの 属性で 攻めて 反対に 弱い・絵は 今 ある 絵', () => {
  const OPP = { lava: 'ice', ice: 'fire', earth: 'bolt', bolt: 'blast', water: 'bolt', wind: 'blast', dark: 'light', forest: 'fire', light: 'dark', machine: 'bolt' };
  for (const k of THEME_KEYS) {
    for (const b of [...TM_THEMES[k].bosses, TM_THEMES[k].gold]) {
      if (!MONSTERS_TM2[b]) continue; // 前の 6しゅ（ひみつのダンジョン・すごろくでも 使う）は そのまま
      const m = MONSTERS[b];
      assert.ok(m.boss && m.tmBoss && m.turns === 2 && m.lv === 10, b);
      assert.ok(!m.phases, `${b}: HP で かわる 動き なし`);
      for (const a of m.actions) {
        if (a.id === 'attack') continue;
        const ab = ABILITIES[a.id];
        assert.ok(ab, `${b}: ${a.id}`);
        assert.ok(!['telegraph', 'callHelp'].includes(ab.effect?.type), `${b}: ${a.id} は しくみ`);
        assert.ok(!a.cond, `${b}: 条件つきの 技 なし`);
      }
      assert.ok((m.resist[OPP[k]] ?? 1) >= 1.4, `${b}: ${OPP[k]} に 弱い`);
      assert.ok(MONSTER_ART[m.art], `${b}: 絵 ${m.art}`);
      assert.ok(m.artScale >= 2 && m.tint, b);
      assert.equal(m.drops.bonus[0], TM_THEMES[k].mat, `${b}: テーマの 素材`);
      noBad(m.name);
      noBad(m.desc);
      assert.equal(TM2_BOSS_LINES[b].length, 2, b);
      for (const l of TM2_BOSS_LINES[b]) noBad(l);
    }
  }
  // 強さは 主の 強さの 表（tmBossPow）。金の 地図は TM_GOLD_POW・TM_GOLD_LV
  const goldSeed = [...Array(3000).keys()].find((s) => tmFlagsOf(s).gold);
  const plainSeed = [...Array(3000).keys()].find((s) => !tmFlagsOf(s).gold);
  assert.equal(tmBossPowOf(plainSeed, 20, 'tm_lich'), tmBossPow(20, 'tm_lich'));
  assert.equal(tmBossPowOf(goldSeed, 20, 'tm_bone_lord'), Math.round(tmBossPow(20, 'tm_bone_lord') * TM_GOLD_POW * 100) / 100);
  assert.equal(bossLvOf(goldSeed, 20), bossLvOf(plainSeed, 20) + TM_GOLD_LV);
  assert.equal(caveInfo(goldSeed, 20).boss, TM_THEMES[caveInfo(goldSeed, 20).theme].gold, '金の 地図は 金の 地図だけの 主');
});

test('謎の 地図: 名前と 一覧では テーマが「？」・入ると 分かる（known）・ごほうびが 少し よい', async () => {
  const myst = [...Array(5000).keys()].find((s) => tmFlagsOf(s).mystery && !tmFlagsOf(s).gold);
  const tm = { seed: myst, lv: 8, map: 'overworld', x: 1, y: 1 };
  const info = caveInfo(myst, 8);
  assert.equal(tmMapName(tm), '謎の地図');
  assert.equal(tmTitle(tm), '謎の地図 Lv8');
  assert.equal(tmThemeLabel(tm), '？');
  assert.equal(tmMapName({ ...tm, known: true }), `${info.caveName}の地図`);
  assert.equal(tmThemeLabel({ ...tm, known: true }), TM_THEMES[info.theme].label);
  // 中みは ふつうの テーマ
  assert.ok(THEME_KEYS.includes(info.theme));
  // ごほうび: 卵の レア度が 少し よい・主の 宝箱の 素材が 多い
  assert.ok(EGG_RATES.mystery.n < EGG_RATES.normal.n);
  const plainR = tmBossRewards(30, {}), mystR = tmBossRewards(30, { mystery: true });
  assert.ok(mystR.find((x) => x.k === 'star5').w > plainR.find((x) => x.k === 'star5').w);
  // 入ると 分かる（サーバー）
  const { world, bot, c } = await hero(41);
  const spot = pickDigSpot(myst, 'overworld');
  const rec = { id: seed36(myst), seed: myst, lv: 8, map: 'overworld', x: spot.x, y: spot.y, found: false, cleared: false };
  c.treasureMaps = [rec];
  world.placeSession(bot.s, 'overworld', rec.x + 0.5, rec.y + 1.5, 'up');
  Object.assign(bot, { map: 'overworld', x: rec.x + 0.5, y: rec.y + 1.5, seq: bot.s.posSeq });
  await bot.examine(rec.x, rec.y);
  assert.equal(bot.s.map, floorMapId(rec, 1));
  assert.ok(rec.known, '入ると 分かる');
  const says = bot.msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps).filter((s) => s[0] === 'say').map((s) => s[2]);
  assert.ok(says.some((t) => /謎の洞窟への入り口を見つけた/.test(t)));
  assert.ok(says.some((t) => t.includes(`「${info.caveName}」だった！`)));
  // セーブ・家族サーバーと 合わせても のこる
  const x = { treasureMaps: [JSON.parse(JSON.stringify(rec))] };
  repairTreasureMaps(x);
  assert.ok(x.treasureMaps[0].known);
  const merged = mergeTreasureMaps([{ ...rec, known: undefined }], [{ ...rec, known: undefined }], [rec]);
  assert.ok(merged[0].known);
});

test('金の 地図: 一覧で 金色・階が 深い・主が 強い・ごほうびが いちばん よい', () => {
  const g = [...Array(3000).keys()].find((s) => tmFlagsOf(s).gold && !tmFlagsOf(s).mystery);
  const info = caveInfo(g, 30);
  assert.match(tmTitle({ seed: g, lv: 30 }), /の金の地図 Lv30$/);
  assert.ok(info.floors >= 3);
  const gr = tmBossRewards(30, { gold: true }), nr = tmBossRewards(30, {});
  assert.ok(gr.find((x) => x.k === 'star5').w > nr.find((x) => x.k === 'star5').w * 4, '★5 が 出やすい');
  assert.ok(EGG_RATES.gold.sr > EGG_RATES.normal.sr * 2, '超レアの 卵が 出やすい');
});

// ───────────── 3. ごほうび ─────────────
test('主の 宝箱の ごほうびの 表: テーマの 素材・★5 の 武器（テーマに 合う 物）・前の 中み', () => {
  for (const k of THEME_KEYS) {
    const cave = { theme: k, word: TM_THEMES[k].words?.[0] };
    let mat = 0, s5 = 0;
    for (let i = 0; i < 1500; i++) {
      const r = chestLoot(makeRng(i * 13 + 5), 40, 'bossA', { ...cave, gold: true });
      if (r.item === TM_THEMES[k].mat) mat++;
      if (TM_THEMES[k].star5.includes(r.item)) s5++;
    }
    assert.ok(mat > 450 && mat < 750, `${k} 素材 ${mat}`);
    assert.ok(s5 > 300 && s5 < 600, `${k} ★5 ${s5}`);
  }
  // Lv25 までは ★5 なし
  for (let i = 0; i < 2000; i++) {
    const r = chestLoot(makeRng(i), 20, 'bossA', { theme: 'bolt', gold: true });
    assert.ok(!TM_THEMES.bolt.star5.includes(r.item));
  }
  // かくし部屋の 宝箱（ときどき）
  let hidden = 0;
  for (let s = 1; s < 200; s++) {
    const info = caveInfo(s, 20);
    if (!info.hiddenFloor) continue;
    const m = MAPS[floorMapId({ seed: s, lv: 20, map: 'overworld', x: 1, y: 1 }, info.hiddenFloor)];
    if (m.chests.some((c) => c.id.endsWith('_h'))) hidden++;
  }
  assert.ok(hidden > 30, `かくし部屋 ${hidden}`);
});

test('ふつうの 敵の めずらしい 物だけ 半分（ふつうの 素材は 今の まま）', () => {
  assert.equal(RARE_DROP_DIV, 2);
  const d = monsterDrops('wolf');
  const rare = d.find((x) => x.kind === 'rare');
  const mat = d.find((x) => x.kind === 'mat');
  assert.ok(isRareDrop(rare));
  assert.equal(rare.rate, rare.baseRate / 2, 'めずらしい 物は 半分');
  assert.ok(!isRareDrop(mat) && mat.baseRate === undefined, '素材は そのまま');
  // ボスは かわらない
  const boss = Object.keys(MONSTERS).find((sp) => MONSTERS[sp].boss && MONSTERS[sp].drops?.rare);
  if (boss) assert.equal(monsterDrops(boss).find((x) => x.kind === 'rare').baseRate, undefined);
  // じっさいの 回数
  let r = 0;
  const rng = makeRng(5);
  for (let i = 0; i < 40000; i++) if (rollDrops('wolf', rng).includes(rare.item)) r++;
  assert.ok(Math.abs(r / 40000 - rare.rate) < rare.rate * 0.4, `${r}/40000`);
});

// ───────────── 4. 魔物の 卵 ─────────────
test('卵の レア度は 確率: ふつうの 地図 7・2.5・0.5わり／金の 地図 4・4.5・1.5わり', () => {
  assert.deepEqual(EGG_RATES.normal, { n: 0.7, r: 0.25, sr: 0.05 });
  assert.deepEqual(EGG_RATES.gold, { n: 0.4, r: 0.45, sr: 0.15 });
  const cnt = (cave) => {
    const rng = makeRng(77);
    const o = { n: 0, r: 0, sr: 0 };
    for (let i = 0; i < 20000; i++) o[rollEggRarity(rng, cave)]++;
    return o;
  };
  const a = cnt({}), b = cnt({ gold: true });
  assert.ok(Math.abs(a.n / 20000 - 0.7) < 0.02 && Math.abs(a.r / 20000 - 0.25) < 0.02 && Math.abs(a.sr / 20000 - 0.05) < 0.01, JSON.stringify(a));
  assert.ok(Math.abs(b.n / 20000 - 0.4) < 0.02 && Math.abs(b.r / 20000 - 0.45) < 0.02 && Math.abs(b.sr / 20000 - 0.15) < 0.015, JSON.stringify(b));
  assert.deepEqual(Object.fromEntries(Object.entries(EGG_RARITIES).map(([k, v]) => [k, v.steps])), { n: 1000, r: 3000, sr: 6000 }); // 第134回 B1: 2倍
});

test('かえる 魔物: その テーマの 仲間に なれる 魔物・超レアは 主の 子どもや ふだん 仲間に ならない 魔物・まれに 色ちがい', () => {
  for (const k of THEME_KEYS) {
    for (const lv of [5, 25, 45]) {
      for (const rar of ['n', 'r']) {
        const pool = eggPool(k, rar, lv);
        assert.ok(pool.length >= 1, `${k} ${rar}`);
        for (const sp of pool) {
          assert.ok(MONSTER_FRIENDS[sp]?.rate > 0 && TM_THEMES[k].mons.includes(sp), `${k} ${rar}: ${sp}`);
          assert.ok(lv >= tmMonFrom(sp), `${k} Lv${lv}: ${sp} は まだ 会わない`);
        }
      }
    }
    const sr = eggPool(k, 'sr', 20);
    assert.ok(sr.length >= 2, k);
    for (const sp of sr) assert.ok(MONSTER_FRIENDS[sp] && (!MONSTER_FRIENDS[sp].rate || [...TM_THEMES[k].bosses, TM_THEMES[k].gold].some((b) => MONSTERS[b].art === sp)), `${k} 超レア: ${sp}`);
  }
  assert.ok(eggPool('lava', 'sr', 20).includes('chibi_dragon'), 'ガルドラの 子ども');
  // 色ちがい 1/64
  const rng = makeRng(64);
  let shiny = 0;
  for (let i = 0; i < 12800; i++) if (rollHatch(rng, { theme: 'lava', rar: 'n', lv: 20 }).color) shiny++;
  assert.ok(shiny > 120 && shiny < 290, `色ちがい ${shiny}/12800`);
});

test('卵の ようす: ひびの 段と ことば（あと 何歩 かは 数で 出さない）', () => {
  const e = { theme: 'ice', rar: 'r', steps: 0, need: 1500 };
  assert.equal(eggStage(e), 0);
  assert.equal(eggStage({ ...e, steps: 400 }), 1);
  assert.equal(eggStage({ ...e, steps: 800 }), 2);
  assert.equal(eggStage({ ...e, steps: 1200 }), 3);
  assert.equal(eggStage({ ...e, steps: 1500 }), 4);
  for (let s = 0; s <= 1500; s += 100) {
    const w = eggWords({ ...e, steps: s });
    noBad(w);
    assert.ok(!/\d/.test(w), w);
  }
  assert.equal(eggName(e), '氷の卵');
});

test('卵を 歩いて あたためる: あたためる 卵は 3こ まで（ほかは あずかり所）・歩くと かえって 仲間に', async () => {
  const { world, bot, c } = await hero(9);
  for (let i = 0; i < 5; i++) assert.ok(grantEgg(world, c, { theme: 'lava' }, 10));
  assert.equal(c.eggs.length, EGG_WARM_MAX);
  assert.equal(c.eggBox.length, 2);
  // 預ける・温める（メニュー）
  bot.send({ t: 'menu', action: 'egg', op: 'warm', id: c.eggBox[0].id });
  assert.equal(bot.msgs.filter((m) => m.t === 'menuRes').pop().ok, false, '3こ まで');
  const w0 = c.eggs[0].id;
  bot.send({ t: 'menu', action: 'egg', op: 'store', id: w0 });
  assert.ok(bot.msgs.filter((m) => m.t === 'menuRes').pop().ok);
  assert.equal(c.eggs.length, 2);
  assert.ok(c.eggBox.some((e) => e.id === w0));
  bot.send({ t: 'menu', action: 'egg', op: 'warm', id: c.eggBox[0].id });
  assert.ok(bot.msgs.filter((m) => m.t === 'menuRes').pop().ok);
  assert.equal(c.eggs.length, 3);
  // 歩く（村の 中。どこを 歩いても 数える）
  const egg = c.eggs[0];
  egg.steps = egg.need - 3;
  const boxEgg = c.eggBox[0];
  const before = boxEgg.steps;
  const comps = (c.companions || []).length;
  const [vx, vy] = POS.villagePlaza;
  world.placeSession(bot.s, 'overworld', vx + 0.5, vy + 0.5, 'down');
  Object.assign(bot, { map: 'overworld', x: vx + 0.5, y: vy + 0.5, seq: bot.s.posSeq });
  const others = c.eggs.slice(1).map((e) => e.steps);
  for (let k = 1; k <= 6 && c.eggs.includes(egg); k++) {
    const x = vx + 0.5 + (k % 2 ? 1 : 0);
    bot.send({ t: 'move', x, y: vy + 0.5, dir: 'right', moving: true, seq: bot.s.posSeq });
    await tickN(world, 1);
    bot.flushQueue();
  }
  await bot.settle();
  assert.ok(!c.eggs.includes(egg), 'かえった');
  assert.equal((c.companions || []).length + (c.storage || []).length, comps + 0 + 1, '仲間が ふえた');
  assert.ok(c.eggs.every((e, i) => e.steps > others[i]), 'ほかの 温めて いる 卵も 歩数が 進む');
  assert.equal(boxEgg.steps, before, '預かり所の 卵は 進まない');
  const steps = bot.msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps);
  assert.ok(steps.some((s) => s[0] === 'say' && /卵がかえった！/.test(s[2])), '「卵がかえった！」');
  assert.ok(steps.some((s) => s[0] === 'showEgg' && s[1]?.hatching), '卵の 絵');
  const kid = [...(c.companions || []), ...(c.storage || [])].find((e) => e.char.hatched);
  assert.ok(kid && TM_THEMES.lava.mons.concat(eggPool('lava', 'sr', 10)).includes(kid.species), kid?.species);
  assert.equal(c.bestiary[kid.species].hatch, 1, '図鑑に きろく');
});

test('卵の セーブ: こわれた 卵は すてる・4こめ から あずかり所・家族サーバーと 合わせる', () => {
  const rng = makeRng(1);
  const e = (i) => ({ ...makeEgg(rng, { theme: 'water' }, 5, 1000 + i), id: `e${i}` });
  const c = { eggs: [e(1), e(2), e(3), e(4), null, { id: 'x', theme: 'nope', rar: 'n' }], eggBox: [e(5), e(1)] };
  repairEggs(c);
  assert.deepEqual(c.eggs.map((x) => x.id), ['e1', 'e2', 'e3']);
  assert.deepEqual(c.eggBox.map((x) => x.id), ['e4', 'e5']);
  const z = { eggs: [] };
  repairEggs(z);
  assert.ok(!('eggs' in z));
  // 合わせる: 両方で ふえた 卵は 両方・片方で かえった 卵は 消す・歩数は 多い ほう
  const b = [e(1), e(2)];
  const a = [{ ...e(1), steps: 300 }, e(3)];
  const t = [{ ...e(1), steps: 100 }, e(2), e(4)];
  const m = mergeEggs(b, a, t);
  assert.deepEqual(m.map((x) => x.id), ['e1', 'e3', 'e4']);
  assert.equal(m[0].steps, 300);
  const cb = { id: 'z', name: 'Z', level: 5, exp: 100, gold: 0, flags: {}, items: [], equip: {}, eggs: b };
  const r = mergeChars(cb, { ...cb, eggs: a, lastPlayed: 2 }, { ...cb, eggs: t, lastPlayed: 1 });
  assert.deepEqual(r.eggs.map((x) => x.id).sort(), ['e1', 'e3', 'e4']);
  // 前の セーブ（卵 なし）も 読める
  const up = upgradeSave({ characters: { a: { id: 'a', name: 'むかし', level: 3, flags: {}, items: [], equip: {} } } });
  assert.equal(up.data.characters.a.eggs, undefined);
});

test('卵は 1人ずつ（家族で 主を たおしたら、たおした 人 みんなが 1こずつ。卵の 宝箱は 1人 1回）', async () => {
  const world = new GameWorld({ offline: false, rng: makeRng(23), checkPassword: () => true, rateLimit: false });
  const papa = new Bot(world, 'パパ');
  const yui = new Bot(world, 'ユイ');
  for (const b of [papa, yui]) { await b.login('x'); await b.createAndPlay('warrior'); await b.settle(); }
  const P = world.sessions.get(papa.sid), Y = world.sessions.get(yui.sid);
  const seed = 12345;
  const info = caveInfo(seed, 3);
  const id = floorMapId({ seed, lv: 3, map: 'overworld', x: 10, y: 10 }, info.floors);
  const m = MAPS[id];
  const chest = m.chests.find((x) => x.egg);
  assert.ok(chest && chest.egg.theme === info.theme && chest.egg.lv === 3);
  for (const [b, S] of [[papa, P], [yui, Y]]) {
    S.char.flags[`tmc_${seed36(seed)}`] = true;
    world.placeSession(S, id, chest.x + 0.5, chest.y + 1.5, 'up');
    Object.assign(b, { map: id, x: chest.x + 0.5, y: chest.y + 1.5, seq: S.posSeq });
    await b.examine(chest.x, chest.y);
    await b.examine(chest.x, chest.y);
    assert.equal(S.char.eggs?.length, 1, `${S.char.name}に 1こ`);
    assert.equal(S.char.eggs[0].theme, info.theme);
  }
});
