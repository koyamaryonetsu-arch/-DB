// 第117回 G2班: 職業ごとの ★5 の 武器（210本。data/items-r117-job5.js）と、宝の地図の 主の ごほうびに つなぐ 関数（shared/job5-loot.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, ITEM_KANA } from '../public/js/shared/data/items.js';
import { JOBS, ALL_JOBS } from '../public/js/shared/data/jobs.js';
import { ITEMS_R117_JOB5, JOB5_THEMES, JOB5_BY_JOB, JOB5_K, job5Atk } from '../public/js/shared/data/items-r117-job5.js';
import { jobStar5For, job5MaxTier, job5Theme, job5ByTheme, JOB5_TIER_LV } from '../public/js/shared/job5-loot.js';
import { isShopGear, starsFor } from '../public/js/shared/data/items-rare.js';
import { validWeaponLook } from '../public/js/shared/data/gear-looks.js';
import { GEAR_FX } from '../public/js/shared/data/gear-fx.js';
import { innateFx } from '../public/js/shared/gear-r88.js';
import { rareWhereText, rareIds } from '../public/js/shared/data/rare-loot.js';
import { itemSources, sourceText } from '../public/js/shared/item-sources.js';
import { r88Parts, r88Short } from '../public/js/shared/gear-r88-view.js';
import { maxPlus } from '../public/js/shared/data/forge.js';
import { makeRng } from '../public/js/shared/rng.js';
// T班の 主の 宝箱に つなぐ（data/treasure.js の chestLoot → world.js の openChest）
import { chestLoot, TM_THEMES } from '../public/js/shared/data/treasure.js';
import { job5ChestItem, job5OwnedBy } from '../public/js/shared/job5-loot.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { Bot } from './helpers.js';

const IDS = Object.keys(ITEMS_R117_JOB5);
const it = (id) => ITEMS[id];

test('210本・どの 職業も 1本ずつ', () => {
  assert.equal(IDS.length, 210);
  assert.equal(ALL_JOBS.length, 210);
  const jobs = IDS.map((id) => it(id).job);
  assert.equal(new Set(jobs).size, 210);
  for (const j of ALL_JOBS) assert.ok(JOB5_BY_JOB[j] && it(JOB5_BY_JOB[j]), `${j} の 武器`);
});

test('その 職業が 持てる 武器の 種類・段・形・ふつうの 装備の 形', () => {
  for (const id of IDS) {
    const w = it(id);
    const job = JOBS[w.job];
    assert.equal(w.type, 'weapon', id);
    assert.ok(job.weapons.includes(w.cat), `${id}: ${w.cat} は ${job.name} が 持てる`);
    assert.equal(w.jobTier, job.tier, `${id} の 段`);
    assert.ok(validWeaponLook(w.cat, w.look), `${id} の 形 ${w.look}`);
    assert.equal(starsFor(w), 5, `${id} は ★5`);
    assert.equal(w.rarity, 5);
    assert.equal(w.src, 'job5');
    assert.ok(!isShopGear(w));
    // 鍛えられる（ふつうの ★5 と 同じ。+1〜 が ある）
    assert.ok(maxPlus(id) > 0 && it(`${id}+1`), `${id} は 鍛えられる`);
    // 読み・説明
    assert.ok(ITEM_KANA[id], `${id} の 読み`);
    assert.ok(w.desc && w.desc.length <= 60, `${id} の 説明は 短く`);
  }
});

test('名前が かぶらない（ほかの 品とも）', () => {
  const names = IDS.map((id) => it(id).name);
  assert.equal(new Set(names).size, names.length);
  const other = new Set(Object.entries(ITEMS).filter(([id, x]) => !x.base && !ITEMS_R117_JOB5[id]).map(([, x]) => x.name));
  for (const n of names) assert.ok(!other.has(n), `${n} は ほかの 品と ちがう 名前`);
});

test('効果 1つ（今 ある fx）・得意な 強さを のばす', () => {
  for (const id of IDS) {
    const w = it(id);
    assert.equal(w.fx.length, 1, id);
    const f = GEAR_FX[w.fx[0].k];
    assert.ok(f && f.slots.includes('weapon'), `${id}: ${w.fx[0].k} は 武器の 効果`);
    assert.ok(w.fx[0].v >= 6, id);
    const top2 = Object.entries(JOBS[w.job].mods).filter(([k]) => k !== 'hp' && k !== 'mp').sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k);
    const keys = Object.keys(w.bonus);
    assert.ok(top2.includes(keys[0]), `${id}: いちばん 上がる ${keys[0]} は ${JOBS[w.job].name} の 得意な 強さ（${top2}）`);
  }
  // 鍛えると 生まれつきの 効果が +3 ごとに 1 上がる（作品の 品と 同じ）
  assert.equal(innateFx('j5_warrior+3')[0].v, innateFx('j5_warrior')[0].v + 1);
});

test('強さ: その ころの 店の いちばん よい 武器より 強く、今 ある ★5 の いちばん 上 くらいまで。段で 少しずつ 上', () => {
  const shopTop = {}, starTop = {};
  for (const [id, x] of Object.entries(ITEMS)) {
    if (x.type !== 'weapon' || x.base || ITEMS_R117_JOB5[id]) continue;
    if (isShopGear(x)) shopTop[x.cat] = Math.max(shopTop[x.cat] || 0, x.atk);
    else if (starsFor(x) === 5) starTop[x.cat] = Math.max(starTop[x.cat] || 0, x.atk);
  }
  for (const id of IDS) {
    const w = it(id);
    assert.ok(w.atk > shopTop[w.cat], `${id}: ${w.atk} は 店の ${w.cat} ${shopTop[w.cat]} より 強い`);
    assert.ok(w.atk <= starTop[w.cat], `${id}: ${w.atk} は 今の ★5 の ${w.cat} ${starTop[w.cat]} より 上に ならない`);
    assert.equal(w.atk, job5Atk(w.cat, w.jobTier));
  }
  for (let t = 1; t < JOB5_K.length; t++) assert.ok(JOB5_K[t] > JOB5_K[t - 1]);
  assert.ok(job5Atk('sword', 4) > job5Atk('sword', 0));
});

test('図鑑・手に入る 所に「宝の地図の主」', () => {
  assert.equal(rareWhereText('j5_mage'), '宝の地図の主からしか手に入らない');
  assert.equal(rareWhereText('j5_mage+2'), '宝の地図の主からしか手に入らない');
  const src = itemSources('j5_mage').map(sourceText);
  assert.deepEqual(src, ['宝の地図の主（炎の地図・Lv30から。金の地図で出やすい）']);
  assert.match(itemSources('j5_pirate_king').map(sourceText)[0], /^宝の地図の主（水の地図・Lv46から/);
  // 宝の洞窟の ふつうの 宝箱・ひみつのダンジョンの 入れ物には 入らない
  for (const s of ['tm', 'boss', 'region', 'sd']) assert.ok(!rareIds(s).some((id) => ITEMS_R117_JOB5[id]), s);
  // 道具の まどの 効果の 行
  const p = r88Parts('j5_mage', null);
  assert.match(p.fx[0], /^職業の力：炎の力\+6/);
  assert.match(p.more[0], /^魔法使いの★5の武器（基本職）$/);
  assert.equal(r88Short('j5_mage'), '炎+6');
  // 男の子の 名前（セーラームーン → タキシード仮面）
  assert.match(r88Parts('j5_sailor_moon', { look: { body: 0 } }).more[0], /^タキシード仮面の/);
});

test('テーマ: 10の テーマ ぜんぶに 武器が ある（どの テーマも 12本 以上）', () => {
  const n = {};
  for (const id of IDS) n[it(id).theme] = (n[it(id).theme] || 0) + 1;
  assert.deepEqual(Object.keys(n).sort(), JOB5_THEMES.slice().sort());
  for (const t of JOB5_THEMES) assert.ok(n[t] >= 12, `${t} ${n[t]}本`);
  // 属性の 効果は その テーマ（炎の 力 → 炎・氷の 力 → 氷 か 水・雷 → 雷 …）が 多い
  const EL_THEME = { el_fire: ['fire'], el_ice: ['ice', 'water'], el_bolt: ['thunder'], el_wind: ['wind', 'forest', 'machine', 'water'], el_light: ['light'], el_dark: ['dark'] };
  for (const id of IDS) {
    const k = it(id).fx[0].k;
    if (EL_THEME[k]) assert.ok(EL_THEME[k].includes(it(id).theme), `${id}: ${k} と テーマ ${it(id).theme}`);
  }
});

test('jobStar5For: テーマに 合う 武器を 出す', () => {
  const rng = makeRng(117);
  for (const t of JOB5_THEMES) {
    for (let i = 0; i < 30; i++) {
      const id = jobStar5For(t, 50, rng, { gold: i % 2 === 0 });
      assert.ok(ITEMS_R117_JOB5[id], `${t} → ${id}`);
      assert.equal(it(id).theme, t);
    }
  }
  // 今の テーマの 名前（lava）・漢字の 名前でも よい
  assert.equal(job5Theme('lava'), 'fire');
  assert.equal(job5Theme('炎'), 'fire');
  assert.equal(it(jobStar5For('lava', 40, rng)).theme, 'fire');
  // 謎の 地図・知らない テーマは ぜんぶから
  assert.equal(job5ByTheme('mystery').length, 210);
  const seen = new Set();
  for (let i = 0; i < 400; i++) seen.add(it(jobStar5For('mystery', 50, rng)).theme);
  assert.equal(seen.size, 10);
});

test('jobStar5For: 地図の Lv で 出る 段・金の 地図・パーティーの 職業・持って いる 物', () => {
  const rng = makeRng(5);
  // 地図 Lv30 より 下は 出ない（金の 地図は Lv25 から）
  assert.equal(jobStar5For('fire', 29, rng), null);
  assert.equal(job5MaxTier(29), -1);
  assert.equal(job5MaxTier(25, true), 0);
  assert.equal(job5MaxTier(30), 0);
  assert.equal(job5MaxTier(46), 4);
  assert.equal(job5MaxTier(41, true), 4);
  assert.deepEqual(JOB5_TIER_LV, [30, 33, 36, 41, 46]);
  // Lv35 の ふつうの 地図は 基本職・上級職だけ
  for (let i = 0; i < 100; i++) assert.ok(it(jobStar5For('mystery', 35, rng)).jobTier <= 1);
  // その テーマに まだ 出る 段が ない 時（氷の 基本職は ない）は、その テーマの いちばん 下の 段
  for (let i = 0; i < 20; i++) assert.equal(it(jobStar5For('ice', 30, rng)).jobTier, 1);
  // 金の 地図は 上の 段が 出やすい
  const avg = (gold) => {
    let s = 0;
    for (let i = 0; i < 600; i++) s += it(jobStar5For('mystery', 50, rng, { gold })).jobTier;
    return s / 600;
  };
  assert.ok(avg(true) > avg(false) + 0.3);
  // パーティーの 職業の 武器が 出やすい（テーマに 合う 時）
  let hit = 0;
  for (let i = 0; i < 200; i++) if (jobStar5For('fire', 50, rng, { jobs: ['mage', 'warrior'] }) === 'j5_mage') hit++;
  assert.ok(hit > 70, `魔法使いの 武器 ${hit}/200`);
  // もう 持って いる 物は 後まわし
  const fire = job5ByTheme('fire');
  const owned = new Set(fire.filter((id) => id !== 'j5_rekka'));
  for (let i = 0; i < 20; i++) assert.equal(jobStar5For('fire', 50, rng, { owned }), 'j5_rekka');
  assert.equal(jobStar5For('fire', 50, rng, { owned: (id) => id !== 'j5_cook' }), 'j5_cook');
  // ぜんぶ 持って いても 何か 出る
  assert.ok(ITEMS_R117_JOB5[jobStar5For('fire', 50, rng, { owned: fire })]);
  // 関数の 乱数でも よい
  assert.ok(ITEMS_R117_JOB5[jobStar5For('wind', 50, () => 0.3)]);
});

// ★5 の 口に なった 主の 宝箱（金の 地図）
function star5Chest(theme = 'lava', lv = 40) {
  for (let i = 0; i < 500; i++) {
    const r = chestLoot(makeRng(i * 7 + 1), lv, 'bossA', { theme, gold: true });
    if (r.job5) return r;
  }
  return null;
}

test('主の 宝箱の ★5 の 口: 開けた 人の 職業の ★5 → 持って いれば テーマに 合う ほかの ★5 → 出ない 時は もとの 中み', () => {
  const ch = star5Chest('lava', 40);
  assert.ok(ch && TM_THEMES.lava.star5.includes(ch.item), '宝箱の もとの 中みは T班の ★5');
  assert.deepEqual(ch.job5, { theme: 'lava', lv: 40, gold: true });
  const rng = makeRng(3);
  // 開けた 人の 今の 職業
  assert.equal(job5ChestItem({ job: 'mage', items: [] }, ch, rng), 'j5_mage');
  assert.equal(job5ChestItem({ job: 'pirate_king', items: [] }, ch, rng), 'j5_pirate_king');
  // もう 持って いる（鍛えた +2 を 装備）→ 炎の テーマの ほかの ★5（持って いない 物）
  const c = { job: 'mage', items: [{ id: 'j5_cook', n: 1 }], equip: { weapon: 'j5_mage+2' } };
  assert.deepEqual([...job5OwnedBy(c)].sort(), ['j5_cook', 'j5_mage']);
  for (let i = 0; i < 30; i++) {
    const id = job5ChestItem(c, ch, rng);
    assert.equal(it(id).theme, 'fire', id);
    assert.ok(id !== 'j5_mage' && id !== 'j5_cook', id);
  }
  // 地図 Lv が 足りない（Lv26〜29 の ふつうの 地図）で 自分の 武器を 持って いれば もとの 中み
  const low = { ...ch, job5: { theme: 'lava', lv: 27, gold: false } };
  assert.equal(job5ChestItem({ job: 'mage', items: [{ id: 'j5_mage', n: 1 }] }, low, rng), ch.item);
  // ★5 で ない 宝箱は そのまま
  assert.equal(job5ChestItem({ job: 'mage' }, { item: 'herb' }, rng), 'herb');
});

test('主の 宝箱を 開けると、開けた 人の 職業の ★5 の 武器が 入る（world.js の openChest）', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(11), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const s = [...world.sessions.values()].find((x) => x.char?.id === bot.char.id);
  const c = s.char;
  const ch = { id: 'tm_test_b0', x: 0, y: 0, ...star5Chest('bolt', 46) };
  world.openChest(s, ch);
  assert.ok(c.items.some((e) => e.id === 'j5_warrior' && e.n === 1), '戦士の ★5');
  assert.ok(!c.items.some((e) => e.id === ch.item), 'もとの 中みは 入らない');
  // 2つめの 宝箱（もう 持って いる）→ 雷の テーマの ほかの ★5
  world.openChest(s, { ...ch, id: 'tm_test2_b0' });
  const got = c.items.map((e) => e.id).filter((id) => ITEMS_R117_JOB5[id] && id !== 'j5_warrior');
  assert.equal(got.length, 1);
  assert.equal(it(got[0]).theme, 'thunder');
});
