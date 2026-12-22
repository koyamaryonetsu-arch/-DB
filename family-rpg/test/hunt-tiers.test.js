// 手配の 魔物の 強さの 段（H 係。docs/plan-job-quests-v2.md の 2 と「H 実装メモ」）
//   1. 表: 基本・上級・超級・伝説・幻。上の 段ほど Lv・HP・攻撃・技・行動が ふえる（超級から 2回 行動・伝説から しかけ）。幻は Lv180
//   2. ごほうび: 基本 ＝ 今の まま・上級 素材 多め・超級 めずらしい 卵と 種・伝説 卵 ＋ 色ちがいの 仲間・幻 しょうごう ＋ 金色の 仲間 ＋ ★5の 素材
//   3. 段えらび（手配書の 板）: まだ えらべない 段は 灰色・クリアすると 次の 段が えらべる（魔物ごと）・受けた 段の 魔物と 戦う
//   4. 人数で 合わせる しくみは そのまま（上の 段も）
//   5. 前の セーブ・セーブの 大きさ・やめる・仲間が いっぱいの 時
//   6. 強さの めやす（同じ Lv180 の 4人で、基本より 幻が ずっと 手ごわい）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ITEMS, ITEM_KANA } from '../public/js/shared/data/items.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MAT_DROPS } from '../public/js/shared/data/loot.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { variantFits } from '../public/js/shared/data/variants.js';
import { EXTRA_SOURCES } from '../public/js/shared/item-sources.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import {
  QV_WANTED, QV_TIERS, QV_TIER_TOP, qvFlag, qvKey, qvScreen, qvTitles, qvSubQuests, scaleByPeople, tierNow, tierCleared, tierClearedOf, tierOpen, tierReach, tierBeaten, tierRepeatExp,
  tierLv, tierMon, wantedEnc, wantedTierReward,
} from '../public/js/shared/data/quests-v2.js';
import { QV_TIER_STATS } from '../public/js/shared/data/qv-monsters.js';
import { QV_TIER_ABILITIES } from '../public/js/shared/data/abilities-qv.js';
import { QV_ITEM } from '../public/js/shared/data/qv-items.js';
import { tierRewardText } from '../public/js/shared/data/quests-v2-scripts.js';
import { qvMenu } from '../public/js/shared/world/quests-v2.js';
import { mapState } from '../public/js/shared/world/monsters.js';
import { advanceClock } from '../public/js/shared/world/clock.js';
import { addMonsterEntry, STORAGE_MAX } from '../public/js/shared/world/party.js';
import { ROSTER_MAX } from '../public/js/shared/data/companions.js';
import { itemCount } from '../public/js/shared/stats.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { checkFile } from '../tools/kanji-check.mjs';
import { setup as setup0, play, place, talkTo, said, CLEAR } from './fq-helpers.js';
import { tickN } from './helpers.js';

const QW = Object.fromEntries(QV_WANTED.map((w) => [w.id, w]));
async function setup(seed, flags = []) {
  const r = await setup0(seed, { flags: [...CLEAR, 'c2_port_seen', ...flags] });
  advanceClock(r.world, r.bot.s, 'morning');
  return r;
}
// 手配の 魔物の ところへ 行って ふれる → 勝つ（fq-helpers の play は 敵を たおす）
async function fight(bot, w) {
  await place(bot, w.map, w.mark.x, w.mark.y);
  await tickN(bot.world, 25);
  const ms = mapState(bot.world, w.map);
  const sym = ms.symbols.get(`q${w.id}`);
  assert.ok(sym, `${w.id} が 出て いる`);
  await place(bot, w.map, Math.floor(sym.x), Math.floor(sym.y));
  sym.x = bot.s.x;
  sym.y = bot.s.y + 1;
  bot.s.invuln = 0;
  const from = bot.msgs.length;
  bot.send({ t: 'touch', id: sym.id });
  await play(bot);
  return bot.msgs.slice(from);
}
const enemyOf = (msgs) => msgs.find((m) => m.t === 'battleStart')?.snap?.combatants?.find((x) => x.side === 'enemy')?.species
  ?? msgs.find((m) => m.t === 'battleStart')?.snap?.enemies?.[0]?.species;
// 手配書の 板の えらぶ文（段の 一覧）
const tierChoice = (msgs) => msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps).filter((st) => st[0] === 'choice').find((st) => Array.isArray(st[2]) && st[2].some((o) => o && typeof o === 'object'));

// ───────────── 1. 表 ─────────────
test('表: 5つの 段（職業と 同じ 名前）・上の 段ほど Lv・HP・攻撃・技・行動が ふえる・幻は Lv180', () => {
  assert.deepEqual(QV_TIERS, ['基本', '上級', '超級', '伝説', '幻']);
  assert.equal(QV_TIER_TOP, 4);
  for (const w of QV_WANTED) {
    assert.equal(QV_TIER_STATS[w.mon].length, 4, w.id);
    let prev = null;
    for (let t = 0; t <= QV_TIER_TOP; t++) {
      const id = tierMon(w.mon, t);
      const m = MONSTERS[id];
      assert.ok(m, id);
      assert.equal(tierLv(w, t), m.lv);
      // 戦いと 素材
      const enc = FIXED_ENCOUNTERS[wantedEnc(w, t)];
      assert.ok(enc && enc.group[0][0] === id && enc.canFlee && enc.boss, `${id} の 戦い`);
      assert.deepEqual(MAT_DROPS[id], t === 4 ? [w.star5, 4] : MAT_DROPS[w.mon], `${id} も 素材を 落とす（幻は ★5の 素材）`);
      // 図鑑・魔物の 数・配合の 一覧には 出さない
      assert.ok(!Object.keys(MONSTERS).includes(id), id);
      // 絵・弱点は もとの まま
      assert.equal(m.art, MONSTERS[w.mon].art);
      assert.deepEqual(m.resist, MONSTERS[w.mon].resist);
      if (prev) {
        assert.ok(m.lv > prev.lv && m.hp > prev.hp && m.str > prev.str && m.exp > prev.exp && m.gold > prev.gold, `${id}: 上の 段ほど 強い`);
        assert.ok(m.actions.length >= prev.actions.length, `${id}: 技が へらない`);
        assert.ok((m.turns || 1) >= (prev.turns || 1), `${id}: 行動が へらない`);
        assert.ok(m.dmgK > 0, id);
      }
      prev = m;
    }
    const top = (t) => MONSTERS[tierMon(w.mon, t)];
    assert.ok(top(1).actions.length > MONSTERS[w.mon].actions.length, `${w.id}: 上級から 技が ふえる`);
    assert.ok(top(3).actions.length > top(2).actions.length && top(4).actions.length > top(3).actions.length, `${w.id}: 伝説・幻で また ふえる`);
    for (const t of [2, 3, 4]) assert.ok(top(t).turns >= 2, `${w.id}: ${QV_TIERS[t]}は 2回 行動`);
    for (const t of [3, 4]) assert.ok(top(t).phases?.length && top(t).phases[0].hpBelow > 0, `${w.id}: ${QV_TIERS[t]}は HPが へると しかけ`);
    assert.ok(top(4).phases[0].turns >= 3, `${w.id}: 幻は 3回 行動に なる`);
    assert.equal(top(4).lv, 180, `${w.id}: 幻は Lv180`);
  }
  // 足した 技
  for (const [id, a] of Object.entries(QV_TIER_ABILITIES)) {
    assert.equal(ABILITIES[id], a, id);
    assert.ok(a.kind === 'monster' && a.name && a.desc && a.cast && a.anim, id);
  }
  for (const w of QV_WANTED) for (let t = 1; t <= 4; t++) for (const x of MONSTERS[tierMon(w.mon, t)].actions) assert.ok(ABILITIES[x.id] || x.id === 'attack', x.id);
});

// ───────────── 2. ごほうび ─────────────
test('ごほうび: 基本は 今の まま・上級 素材 多め・超級 卵と 種・伝説 卵と 色ちがいの 仲間・幻 しょうごう・金色の 仲間・★5の 素材', () => {
  const titles = new Set();
  for (const w of QV_WANTED) {
    assert.equal(wantedTierReward(w, 0), w.reward, '基本は 今の まま');
    const r = [0, 1, 2, 3, 4].map((t) => wantedTierReward(w, t));
    for (let t = 1; t <= 4; t++) assert.ok(r[t].gold > r[t - 1].gold, `${w.id}: お金が ふえる`);
    const n = (x) => (x.items || []).reduce((a, [, k]) => a + k, 0);
    assert.ok(n(r[1]) > n(r[0]) && r[1].items.some(([id, k]) => id === w.drop && k >= 3), `${w.id}: 上級は 素材が 多い`);
    assert.ok(r[2].egg && r[2].items.some(([id]) => id === QV_ITEM.jobSeed) && r[2].items.some(([id]) => /^seed_/.test(id) && ITEMS[id]), `${w.id}: 超級は 卵と 種`);
    assert.ok(r[3].egg && r[3].friend && variantFits(w.base, r[3].friend.color), `${w.id}: 伝説は 卵と 色ちがいの 仲間`);
    assert.ok(r[4].title && r[4].friend?.color === 'gold' && variantFits(w.base, 'gold'), `${w.id}: 幻は 金色の 仲間`);
    assert.ok(MONSTER_FRIENDS[w.base], `${w.id}: もとの 魔物は 仲間に なれる`);
    const star5 = r[4].items.find(([id]) => id === w.star5);
    assert.ok(star5 && ITEMS[w.star5]?.type === 'mat' && /★5/.test(ITEMS[w.star5].desc), `${w.id}: ★5の 素材`);
    assert.equal(FX_BY_MAT[w.star5]?.plus, 3, '★5の 素材は 値 +3（宝の地図の 素材より 上）');
    assert.ok(ITEM_KANA[w.star5] && EXTRA_SOURCES[w.star5]?.length, `${w.star5}: 読みがな・入手先`);
    assert.ok(!titles.has(r[4].title) && r[4].title !== w.reward.title);
    titles.add(r[4].title);
    for (let t = 0; t <= 4; t++) assert.ok(tierRewardText(w, t).length > 4, tierRewardText(w, t));
    assert.match(tierRewardText(w, 4), /ゴールド.*称号|称号/);
  }
});

// ───────────── 3. 段えらび（手配書の 板）─────────────
test('段えらび: 基本だけ えらべる → クリアで 上級 → 受けた 段の 魔物 → 段ごとの ごほうび（はじめての 時だけ）→ 伝説・幻の 仲間と しょうごう', { timeout: 120000 }, async () => {
  const { world, bot, c } = await setup(901);
  const w = QW.w1;
  const chance0 = world.rng.chance;
  world.rng.chance = () => false; // ふつうの 仲間に なりたがるのは 出さない
  try {
    // はじめは 基本だけ（ほかは 灰色）
    let msgs = await talkTo(bot, 'qv_board', [0, 9]);
    const ch = tierChoice(msgs);
    assert.ok(ch, '段の 一覧');
    assert.deepEqual(ch[2].slice(0, 5).map((o) => o.label), QV_TIERS);
    assert.deepEqual(ch[2].slice(0, 5).map((o) => !!o.off), [false, true, true, true, true]);
    assert.match(ch[2][1].right, /おすすめLv80/);
    assert.equal(ch[2].at(-1), 'やめておく');
    assert.ok(Array.isArray(ch[3]) && /ごほうび/.test(ch[3][1]) && /「基本」をクリアするか、平均Lvが78以上なら、選べる/.test(ch[3][1]), '右の まどに ごほうびと 条件');
    // 灰色の 段は えらべない（えらんでも 受けない）
    msgs = await talkTo(bot, 'qv_board', [0, 2]);
    assert.ok(said(msgs, /まだ選べない/));
    assert.ok(!c.flags.qw1s);
    // 基本で 受けて たおす（今までと 同じ ごほうび）
    await talkTo(bot, 'qv_board', [0, 0]);
    assert.ok(c.flags.qw1s && tierNow(c, w) === 0 && !c.quests.qw1k, '基本は 段を 書かない');
    msgs = await fight(bot, w);
    assert.equal(enemyOf(msgs), w.mon);
    assert.ok(c.flags.qw1d && !c.flags.qw1s);
    assert.equal(tierCleared(c, w), 1);
    assert.ok(!('qw1c' in c.quests), '基本だけの 時は 書かない（おわった フラグで わかる）');
    assert.equal(itemCount(c, w.drop), 1);
    assert.ok(said(msgs, /次は「上級」の強さに、挑戦できる/), '基本の あとにも 次の 段の お知らせ');
    // 上級が えらべる
    msgs = await talkTo(bot, 'qv_board', [0, 9]);
    assert.deepEqual(tierChoice(msgs)[2].slice(0, 5).map((o) => !!o.off), [false, false, true, true, true]);
    assert.match(tierChoice(msgs)[2][0].label, /クリア/);
    await talkTo(bot, 'qv_board', [0, 1]);
    assert.ok(c.flags.qw1s);
    assert.equal(c.quests.qw1k, 1);
    assert.ok(qvScreen(c).active.some((x) => x.id === 'w1' && /上級/.test(x.text)));
    assert.ok(qvSubQuests(c).some((x) => /上級/.test(x.hint)));
    msgs = await fight(bot, w);
    assert.equal(enemyOf(msgs), tierMon(w.mon, 1), '上級の 魔物と 戦う');
    assert.ok(said(msgs, /上級/));
    assert.equal(tierCleared(c, w), 2);
    assert.ok(!c.quests.qw1k && !c.flags.qw1s);
    assert.ok(itemCount(c, w.drop) >= 4 && itemCount(c, 'star_shard') >= 5, '上級の 素材');
    // もう一度 上級: ごほうびは もう ない
    const shards = itemCount(c, 'star_shard');
    await talkTo(bot, 'qv_board', [0, 1]);
    msgs = await fight(bot, w);
    assert.ok(said(msgs, /もう一度倒した/));
    assert.equal(itemCount(c, 'star_shard'), shards);
    // 超級: 卵と 種
    await talkTo(bot, 'qv_board', [0, 2]);
    const eggs = (c.eggs || []).length + (c.eggBox || []).length;
    msgs = await fight(bot, w);
    assert.equal(enemyOf(msgs), tierMon(w.mon, 2));
    assert.equal((c.eggs || []).length + (c.eggBox || []).length, eggs + 1, '超レアの 卵');
    assert.ok([...(c.eggs || []), ...(c.eggBox || [])].some((e) => e.rar === 'sr' && e.theme === w.eggs[0]));
    assert.equal(itemCount(c, w.seed), 3);
    assert.equal(tierCleared(c, w), 3);
    // 伝説: 色ちがいの 仲間（かならず・＋5）
    await talkTo(bot, 'qv_board', [0, 3]);
    msgs = await fight(bot, w);
    assert.equal(enemyOf(msgs), tierMon(w.mon, 3));
    const legend = c.companions.find((e) => e.species === w.base && e.char.color === w.legend);
    assert.ok(legend && legend.char.plus === 5, '伝説の 仲間');
    assert.equal(tierCleared(c, w), 4);
    // 幻: 金色の 仲間・★5の 素材・しょうごう
    await talkTo(bot, 'qv_board', [0, 4]);
    msgs = await fight(bot, w);
    assert.equal(enemyOf(msgs), tierMon(w.mon, 4));
    const gold = c.companions.find((e) => e.species === w.base && e.char.color === 'gold' && e.char.plus === 10);
    assert.ok(gold, '金色の 仲間');
    assert.ok(itemCount(c, w.star5) >= 2, '★5の 素材');
    assert.equal(tierCleared(c, w), 5);
    assert.ok(qvTitles(c).includes(w.title5) && qvTitles(c).includes(w.reward.title));
    assert.ok(qvScreen(c).done.some((x) => x.id === 'w1' && /幻までクリア/.test(x.name) && x.title === w.title5));
    // 幻まで クリアしても、また さがせる（素材の ため）
    msgs = await talkTo(bot, 'qv_board', [0, 9]);
    assert.ok(said(msgs, /幻の強さまで/));
    assert.deepEqual(tierChoice(msgs)[2].slice(0, 5).map((o) => !!o.off), [false, false, false, false, false]);
    // ほかの 魔物は べつ（魔物ごと）
    assert.equal(tierCleared(c, QW.w2), 0);
  } finally {
    world.rng.chance = chance0;
  }
});

// ───────────── 4. 人数 ─────────────
test('人数で 合わせる しくみは 上の 段も そのまま（HP・攻撃・速さ。4人・5人は 前の まま。上の 段ほど 少ない 人数でも 手ごわい）', () => {
  const P = (k) => ({ kind: k });
  for (const w of QV_WANTED) {
    for (let t = 1; t <= QV_TIER_TOP; t++) {
      const sp = tierMon(w.mon, t);
      const m = MONSTERS[sp];
      const mk = (n) => ({ allies: Array(n).fill(P('player')), enemies: [{ species: sp, maxHp: m.hp, hp: m.hp, atk: m.str, mag: m.mag, speed: m.speed, dmgK: m.dmgK }] });
      const one = mk(1), two = mk(2), four = mk(4), five = mk(5);
      for (const b of [one, two, four, five]) scaleByPeople(b);
      assert.equal(four.enemies[0].maxHp, m.hp);
      assert.equal(four.enemies[0].dmgK, m.dmgK);
      assert.equal(five.enemies[0].maxHp, m.hp);
      assert.ok(one.enemies[0].maxHp < two.enemies[0].maxHp && two.enemies[0].maxHp < m.hp, sp);
      assert.ok(one.enemies[0].atk < m.str && one.enemies[0].speed < m.speed, sp);
      // 人数の 表: 4人・5人は 1。少ない 人数の 時も 上の 段ほど 1 に 近い（少ない 人数でも 手ごわい）
      const prev = MONSTERS[tierMon(w.mon, t - 1)].people;
      for (const k of ['hp', 'atk', 'spd']) {
        assert.deepEqual(m.people[k].slice(3), [1, 1], `${sp} ${k}`);
        assert.ok(m.people[k].every((v, i) => v <= 1 && v >= prev[k][i] && (i === 0 || v >= m.people[k][i - 1])), `${sp} ${k}`);
      }
    }
  }
});

// ───────────── 5. 前の セーブ・やめる・いっぱいの 時 ─────────────
test('前の セーブ: 「おわった」フラグだけの 人は 基本 クリア・段の きろくは 小さい・引っこしコードで もどる・やめると 段も 消える', async () => {
  const old = repairChar({ id: 'x', name: 'むかし', job: 'warrior', flags: { c5_clear: true, qw1d: true } });
  assert.equal(tierCleared(old, QW.w1), 1);
  assert.equal(tierCleared(old, QW.w2), 0);
  assert.equal(tierNow(old, QW.w1), 0);
  assert.equal(tierClearedOf(undefined, false), 0);
  assert.equal(tierClearedOf(99, false), 5, 'こわれた 数は 5まで');
  assert.equal(tierClearedOf('x', true), 1);
  assert.ok(tierOpen(QW.w1, 0, 0) && !tierOpen(QW.w1, 0, 1) && tierOpen(QW.w1, 1, 1) && tierOpen(QW.w1, 5, 4) && !tierOpen(QW.w1, 5, 5));
  // 4体 とも 幻まで ＋ 1つ 受けて いる: ふえる 長さ
  const { world, bot, c } = await setup(902);
  const before = exportCode(c).length;
  for (const w of QV_WANTED) { c.flags[qvFlag.done(w.id)] = true; c.quests[qvKey(w.id, 'c')] = 5; }
  c.flags.qw2s = true;
  c.quests.qw2k = 3;
  const code = exportCode(c);
  assert.ok(code.length - before < 120, `ふえた 長さ ${code.length - before}文字`);
  const r = parseCode(code);
  assert.ok(r.ok, r.reason);
  assert.equal(tierCleared(r.char, QW.w4), 5);
  assert.equal(tierNow(r.char, QW.w2), 3);
  assert.deepEqual(qvTitles(r.char).filter((x) => QV_WANTED.some((w) => w.title5 === x)).length, 4);
  // クエストの 画面から やめる → 段も 消える
  let res = null;
  qvMenu(world, bot.s, { op: 'quit', id: 'w2' }, (ok, text) => { res = { ok, text }; });
  assert.ok(res.ok && !c.flags.qw2s && !('qw2k' in c.quests));
});

test('仲間も 預かり所も いっぱいの 時: 伝説の 仲間は あとで 手配書の 板で 受け取れる', { timeout: 120000 }, async () => {
  const { world, bot, c } = await setup(903);
  const w = QW.w1;
  const chance0 = world.rng.chance;
  world.rng.chance = () => false;
  try {
    c.flags.qw1d = true;
    c.quests.qw1c = 3;
    while (c.companions.length < ROSTER_MAX) addMonsterEntry(c, 'pururin', 3);
    c.storage = [];
    const base = c.companions.at(-1);
    while (c.storage.length < STORAGE_MAX) c.storage.push({ ...base, key: `m${900 + c.storage.length}`, char: { ...base.char, id: `${c.id}:m${900 + c.storage.length}` } });
    await talkTo(bot, 'qv_board', [0, 3]);
    const msgs = await fight(bot, w);
    assert.ok(said(msgs, /いっぱい/));
    assert.equal(tierCleared(c, w), 4, '段は クリア');
    assert.equal(c.quests.qw1p, 3, 'わたせて いない 仲間');
    // あけて 板へ
    c.storage.pop();
    const m2 = await talkTo(bot, 'qv_board', [0, 9]);
    assert.ok(said(m2, /受け取れる/));
    assert.ok(c.storage.some((e) => e.species === w.base && e.char.color === w.legend && e.char.plus === 5));
    assert.ok(!('qw1p' in c.quests));
  } finally {
    world.rng.chance = chance0;
  }
});

// ───────────── 第135回: 段を 飛ばす・幻の 前ぶれと 2回目の 経験値 ─────────────
test('段を 飛ばす: 平均Lv が おすすめLv＋20 以上なら 倒して いなくても 次の 段・飛ばした 段の はじめての ごほうびは あとで もらえる・戦いの 名前に 段', { timeout: 120000 }, async () => {
  const w = QW.w1; // おすすめLv 58・80・105・140・180
  assert.deepEqual([57, 77, 78, 99, 100, 125, 160].map((lv) => tierReach(w, 0, lv)), [0, 0, 1, 1, 2, 3, 4]);
  assert.equal(tierReach(w, 3, 50), 3, 'クリアした 段の 次は 前と 同じ');
  const { world, bot, c } = await setup(905);
  const chance0 = world.rng.chance;
  world.rng.chance = () => false;
  try {
    c.level = 78;
    let msgs = await talkTo(bot, 'qv_board', [0, 9]);
    assert.deepEqual(tierChoice(msgs)[2].slice(0, 5).map((o) => !!o.off), [false, false, true, true, true]);
    await talkTo(bot, 'qv_board', [0, 1]);
    msgs = await fight(bot, w);
    assert.equal(enemyOf(msgs), tierMon(w.mon, 1));
    assert.match(MONSTERS[tierMon(w.mon, 1)].name, /（上級）$/);
    assert.ok(tierCleared(c, w) === 2 && tierBeaten(c, w, 1) && !tierBeaten(c, w, 0) && c.quests.qw1x === 1, '基本は 飛ばした');
    assert.ok(!qvTitles(c).includes(w.reward.title), '基本の しょうごうは まだ');
    // もう一度 上級 → ごほうびは ない。基本 → はじめての ごほうび
    msgs = await talkTo(bot, 'qv_board', [0, 9]);
    assert.ok(!/クリア/.test(tierChoice(msgs)[2][0].label) && /クリア/.test(tierChoice(msgs)[2][1].label));
    await talkTo(bot, 'qv_board', [0, 0]);
    msgs = await fight(bot, w);
    assert.ok(said(msgs, /手配書のごほうびをもらった/));
    assert.ok(tierCleared(c, w) === 2 && tierBeaten(c, w, 0) && !('qw1x' in c.quests));
    assert.ok(qvTitles(c).includes(w.reward.title));
    await talkTo(bot, 'qv_board', [0, 0]);
    msgs = await fight(bot, w);
    assert.ok(said(msgs, /もう一度倒した/));
  } finally {
    world.rng.chance = chance0;
  }
});
test('幻: 前ぶれの ある 大技が 1つ・2回目からの 経験値は 基本の 段と 同じ（お金は その まま）', async () => {
  const { scaledRewardBonus } = await import('../public/js/shared/data/treasure.js');
  for (const w of QV_WANTED) {
    const id = tierMon(w.mon, 4), m = MONSTERS[id];
    const tele = m.actions.filter((a) => ABILITIES[a.id]?.effect?.type === 'telegraph');
    assert.equal(tele.length, 1, id);
    assert.ok(tele[0].cond && ABILITIES[ABILITIES[tele[0].id].effect.next].target === 'enemies');
    for (const t of [0, 1, 2, 3]) assert.ok(!MONSTERS[tierMon(w.mon, t)].actions.some((a) => ABILITIES[a.id]?.effect?.type === 'telegraph'), '前ぶれは 幻だけ');
    const c = { flags: { [qvFlag.done(w.id)]: true }, quests: { [qvKey(w.id, 'c')]: 4 } };
    const foe = () => ({ species: id, side: 'enemy', alive: false });
    const total = (b) => m.exp + scaledRewardBonus({ combatants: b.enemies }).exp;
    let b = { enemies: [foe()] };
    tierRepeatExp(b, c);
    assert.equal(total(b), m.exp, 'はじめては その まま');
    c.quests[qvKey(w.id, 'c')] = 5;
    b = { enemies: [foe()] };
    tierRepeatExp(b, c);
    assert.equal(total(b), MONSTERS[w.mon].exp, '2回目からは 基本と 同じ');
    assert.equal(scaledRewardBonus({ combatants: b.enemies }).gold, 0);
  }
});

// ───────────── 6. 強さの めやす ─────────────
test('強さの めやす: 同じ Lv180 の 4人（完全オート）で、基本は かんたん・幻は ずっと 手ごわい', { timeout: 300000 }, async () => {
  const { qvBatch, QV_SIM } = await import('../tools/sim-quests-v2.mjs');
  for (const id of ['w3']) {
    // 幻の 物さし（Lv180 の 4人）で 基本の 魔物と 戦う
    const top = QV_SIM[`${id}:4`];
    QV_SIM[`${id}:base180`] = { ...top, enc: QV_SIM[id].enc };
    const easy = qvBatch(`${id}:base180`, 'p4', 6, null, 'prep');
    const hard = qvBatch(`${id}:4`, 'p4', 10, null, 'prep'); // 第135回: 物さしは「準備」（★の 品＋5・突破3）
    assert.ok(easy.win >= 0.8, `基本 ${easy.win}`);
    assert.ok(hard.win >= 0.2 && hard.win <= 0.9 && hard.sec > easy.sec * 1.5, `幻 ${hard.win} ${hard.sec}秒（基本 ${easy.sec}秒）`);
  }
});

// ───────────── 7. 漢字・ネタバレ ─────────────
test('漢字・ネタバレ: 4項目 0件・ひみつの 名前を 出さない', () => {
  const files = ['public/js/shared/data/qv-tiers.js', 'public/js/shared/data/abilities-qv.js', 'public/js/shared/data/qv-monsters.js', 'public/js/shared/data/qv-items.js',
    'public/js/shared/data/quests-v2.js', 'public/js/shared/data/quests-v2-scripts.js', 'public/js/shared/world/quests-v2.js'];
  for (const f of files) {
    assert.deepEqual(checkFile(f), [], f);
    const text = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*)/.test(l)).map((l) => l.replace(/\/\/ .*$/, '')).join('\n');
    for (const word of ['カイ', 'ソリトゥス', '千年前', '紋章の勇者']) assert.ok(!text.includes(word), `${f}: ${word}`);
  }
  assert.ok(SCRIPTS.qv_board);
});
