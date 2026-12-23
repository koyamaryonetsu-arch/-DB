// 第139回 M1: はじめの 仲間の 進化 12しゅ（data/monsters-evo.js）と、自分だけの 技 30 の 絵（render/skfx-m1.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTERS_EVO, FRIENDS_EVO, EVOLVE_EVO, EVO_ABILITIES } from '../public/js/shared/data/monsters-evo.js';
import {
  MONSTER_FRIENDS, RANKS, rankOf, familyPool, mixPool, breedCandidates, bestiaryOrder, breedRumors, recipeHint, evolveNote, evolveTargets, evolveLosesRecipe, EVOLVE_FROM, gearOf, monsterLevelCap, RACE_NAMES,
} from '../public/js/shared/data/companions.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { OUGI_ABILITIES } from '../public/js/shared/data/abilities-ougi.js';
import { computeStats, learnedAbilities, expForLevel, monsterPower, newMonsterCompanion, gainExp, MAX_LEVEL } from '../public/js/shared/stats.js';
import { skillStdPower } from '../public/js/shared/skill-sort.js';
import { evolveAskSteps, evolveEntry } from '../public/js/shared/world/evolve.js';
import { addMonsterCompanion, growCompanion, partyOf, companionInfo } from '../public/js/shared/world/party.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { Battle } from '../public/js/shared/battle.js';
import { NEWS } from '../public/js/shared/data/news.js';
import * as ENC from '../public/js/shared/data/encounters.js';
import { NIGHT_ZONES } from '../public/js/shared/data/night.js';
import { ONE, THREE, FIVE, ALLY1, ALLY4, ALLY_FROM, fakeCtx, kanjiProblems } from './ax-check.js';
import { Effects } from '../public/js/client/render/battlefx.js';
import { drawUnder } from '../public/js/client/render/axfx-o12-kit.js';
import { k1Def, k1Time, playK1 } from '../public/js/client/render/skfx-k1.js';
import { k2Def, skDef } from '../public/js/client/render/skfx-k2.js';
import { M1, M1_STAR, m1Def, m1Ids } from '../public/js/client/render/skfx-m1.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG, COL } from '../public/js/client/render/skfx-k1-kit.js';
import { monsterSize } from '../public/js/client/render/monsters.js';
import { MONS, monReady, fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { Bot } from './helpers.js';

const LINES = [
  ['pururin', 'hane_pururin', 'pururin_tenshi'], ['tsunousagi', 'tsukimi_usagi', 'jugoya_usagi'], ['kobushi', 'genkotsu_kinoko', 'kinoko_daiou'],
  ['skeleton', 'gaikotsu_kengou', 'meifu_kensei'], ['fire_imp', 'homura_wakashu', 'homura_taishou'], ['snow_wisp', 'yuki_musume', 'fubuki_hime'],
];
const A = LINES.map((l) => l[1]), S = LINES.map((l) => l[2]), NEW = [...A, ...S];
const own = (sp) => MONSTER_FRIENDS[sp].learn.filter(([, id]) => EVO_ABILITIES[id]);
const lv = (species, level = 60) => ({ species, level, plus: 0 });

// ───────────── データ ─────────────
test('12しゅ: 名前・系統・ランク A と S・進化の つながり（Lv50・Lv100）・装備・図鑑の 文', () => {
  assert.equal(Object.keys(MONSTERS_EVO).length, 12);
  assert.deepEqual(Object.keys(MONSTERS_EVO).sort(), [...NEW].sort());
  assert.equal(Object.keys(EVOLVE_EVO).length, 12);
  for (const [base, a, s] of LINES) {
    assert.deepEqual(MONSTER_FRIENDS[base].evolve, { lv: 50, to: a });
    assert.deepEqual(MONSTER_FRIENDS[a].evolve, { lv: 100, to: s });
    assert.equal(MONSTER_FRIENDS[s].evolve, undefined);
    assert.equal(rankOf(a, MONSTERS), 'A');
    assert.equal(rankOf(s, MONSTERS), 'S');
    assert.equal(EVOLVE_FROM[a], base);
    for (const sp of [a, s]) {
      const M = MONSTERS[sp], f = MONSTER_FRIENDS[sp];
      assert.equal(M.race, MONSTERS[base].race, `${sp}: 系統は もとと 同じ`);
      assert.ok(M.name.length <= 8 && M.desc.length >= 20 && M.desc.length <= 70 && f.note.length <= 80, sp);
      assert.deepEqual(f.names, MONSTER_FRIENDS[base].names, `${sp}: 名前の 一覧（進化しても 名前が かわらない）`);
      // もとの 魔物が 装備できる 物は みんな 装備できる（進化で ふくろへ もどらない）
      const g0 = gearOf(base, M.race), g = gearOf(sp, M.race);
      for (const w of g0.weapons) assert.ok(g.weapons.includes(w), `${sp} ${w}`);
      for (const w of g0.armor) assert.ok(g.armor.includes(w), `${sp} ${w}`);
      assert.ok(!g0.shield || g.shield);
      assert.ok(!g0.head || g.head === g0.head || g.head === 'helm');
      // 絵: 絵の 係の 登録が あれば それ、なければ もとの 魔物の 絵
      assert.ok(MONSTERS[M.art] && monsterSize(sp).every((v) => v > 0), sp);
      for (const act of M.actions) assert.ok(act.id === 'attack' || ABILITIES[act.id], act.id);
    }
  }
});

test('強さ: のびかたは もとより 下がらない。合計・powerScore は 今の 同じ ランクの はばの 中（Lv60・100・130）', () => {
  const sum = (sp) => Object.values(MONSTER_FRIENDS[sp].growth).reduce((x, y) => x + y, 0);
  const now = (r) => Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !MONSTERS_EVO[sp] && rankOf(sp, MONSTERS) === r);
  for (const l of LINES) for (let i = 1; i < 3; i++) for (const k of ['hp', 'mp', 'str', 'def', 'agi', 'mag', 'heal']) {
    assert.ok(MONSTER_FRIENDS[l[i]].growth[k] >= MONSTER_FRIENDS[l[i - 1]].growth[k], `${l[i]} ${k}`);
  }
  for (const [list, r] of [[A, 'A'], [S, 'S']]) {
    const ref = now(r), s0 = ref.map(sum);
    for (const sp of list) assert.ok(sum(sp) >= Math.min(...s0) && sum(sp) <= Math.max(...s0) + 1e-9, `${sp} ${sum(sp)}`);
    for (const L of [60, 100, 130]) {
      const p0 = ref.map((sp) => monsterPower(sp, L, 10, {})), hi = Math.max(...p0), lo = Math.min(...p0);
      for (const sp of list) { const p = monsterPower(sp, L, 10, {}); assert.ok(p >= lo && p <= hi * 1.005, `${sp} Lv${L} ${Math.round(p)}（${Math.round(lo)}〜${Math.round(hi)}）`); }
    }
  }
});

test('技: A は 2つ・S は 3つ（ぜんぶで 30）。1つは Lv95〜120。もとの 技も ぜんぶ 覚えている（もとに ない 共通の 技は 足さない）', () => {
  assert.equal(Object.keys(EVO_ABILITIES).length, 30);
  const used = new Set();
  for (const [base, a, s] of LINES) {
    assert.deepEqual(own(a).map(([l]) => l), [50, 70], a);
    const mine = own(s).filter(([, id]) => !own(a).some((x) => x[1] === id));
    assert.deepEqual(mine.map(([l]) => l), [75, 90, 120], s);
    assert.equal(own(s).length, 5, `${s}: A の 技も`);
    for (const [, id] of [...own(a), ...mine]) { assert.ok(!used.has(id), id); used.add(id); }
    for (const sp of [a, s]) {
      const ids = MONSTER_FRIENDS[sp].learn.map((x) => x[1]), lvs = MONSTER_FRIENDS[sp].learn.map((x) => x[0]);
      assert.deepEqual(lvs, [...lvs].sort((x, y) => x - y), sp);
      assert.equal(new Set(ids).size, ids.length, sp);
      for (const id of ids) assert.ok(ABILITIES[id], id);
      const base0 = MONSTER_FRIENDS[base].learn.map((x) => x[1]);
      for (const id of ['m_tackle', 'sukara', 'hoimi', 'baikiruto']) assert.equal(ids.includes(id), base0.includes(id), `${sp} ${id}`);
      assert.ok(lvs.at(-1) >= 95, sp);
    }
  }
  assert.equal(used.size, 30);
  const old = new Set(Object.entries(ABILITIES).filter(([id]) => !EVO_ABILITIES[id]).map(([, x]) => x.name));
  for (const [id, x] of Object.entries(EVO_ABILITIES)) {
    assert.equal(ABILITIES[id], x);
    assert.ok(x.kind === 'monster' && x.kana && x.mp > 0 && x.cast.includes('{a}') && x.name.length <= 8 && x.desc.length <= 80, id);
    assert.ok(!old.has(x.name), `${x.name}: 今の 技と 名前が かさなる`);
  }
});

test('技の 強さ: 今の 同じ しゅるいの 技（奥義・S ランクの 技）の 1.25倍までの 中', () => {
  // ふつうの 人が 使った 強さ（skill-sort.js）。くらべる 物: 魔物の 仲間が 覚える 今の 技
  const learned = new Set(Object.keys(MONSTER_FRIENDS).filter((sp) => !MONSTERS_EVO[sp]).flatMap((sp) => MONSTER_FRIENDS[sp].learn.map((x) => x[1])));
  const ref = [...learned, ...Object.keys(OUGI_ABILITIES)].filter((id) => ABILITIES[id] && ABILITIES[id].effect.type !== 'random');
  const top = (kind) => Math.max(...ref.filter((id) => ABILITIES[id].target === kind).map(skillStdPower));
  for (const [id, x] of Object.entries(EVO_ABILITIES)) {
    if (!['enemy', 'enemies', 'ally', 'allies'].includes(x.target)) continue;
    const lim = top(x.target) * (x.target === 'enemy' || x.target === 'enemies' ? 1 : 1.25);
    assert.ok(skillStdPower(id) <= lim, `${x.name} ${skillStdPower(id)} > ${lim}`);
  }
  // みんなに かける 補助は 1.35倍まで（奥義と 同じ 決まり）
  for (const [id, x] of Object.entries(EVO_ABILITIES)) for (const p of x.effect.parts || [x.effect]) if (p.type === 'buff' && x.target !== 'self') assert.ok(!p.mult || p.mult <= 1.35, id);
});

// ───────────── 出かた ─────────────
test('やせい・系統配合・まぜ配合には 出ない。今の 配合の 子の 一覧は かわらない。同じ しゅぞく 2ひきの 配合は できる', () => {
  const enc = JSON.stringify([ENC, NIGHT_ZONES]);
  for (const sp of NEW) {
    assert.ok(!enc.includes(`"${sp}"`), `${sp}: 出現表に いる`);
    assert.ok(MONSTERS[sp].breedOnly && !MONSTER_FRIENDS[sp].rate);
    assert.ok(!familyPool(MONSTERS[sp].race, MONSTERS).includes(sp));
    for (const r of Object.keys(RACE_NAMES)) assert.ok(!mixPool(MONSTERS[sp].race, r, MONSTERS).includes(sp));
    assert.ok(breedCandidates(lv(sp), lv(sp), MONSTERS).list.includes(sp), '新生配合');
  }
  for (const [x, y] of [['pururin', 'pururin'], ['skeleton', 'wolf'], ['great_dragon', 'killer_karakuri'], ['queen_pururin', 'charizard']]) {
    assert.ok(!breedCandidates(lv(x, 130), lv(y, 130), MONSTERS).list.some((sp) => MONSTERS_EVO[sp]), `${x}＋${y}`);
  }
  assert.ok(!breedRumors({ bestiary: {}, kills: {} }, MONSTERS, 60).some((t) => /Lv50で進化|Lv100で進化/.test(t)));
});

test('図鑑: もとの 魔物 → A → S が となり。ヒントは「ぷるりんがLv50で進化」。もとの 魔物に「Lv50で進化する」', () => {
  const o = bestiaryOrder(MONSTERS);
  assert.equal(o.length, Object.keys(MONSTERS).length);
  assert.equal(new Set(o).size, o.length);
  for (const [base, a, s] of LINES) assert.deepEqual(o.slice(o.indexOf(base), o.indexOf(base) + 3), [base, a, s]);
  assert.equal(recipeHint('hane_pururin', MONSTERS), 'ぷるりんがLv50で進化');
  assert.equal(recipeHint('pururin_tenshi', MONSTERS), 'はねぷるりんがLv100で進化');
  assert.equal(evolveNote('pururin'), 'Lv50で進化する');
  const ch = newMonsterCompanion({ id: 'x', species: 'pururin', level: 5 });
  assert.match(companionInfo({ key: 'm1', kind: 'monster', species: 'pururin', char: ch }, new Set(), []).desc, /Lv50で進化する。$/);
  assert.match(readFileSync(new URL('../public/js/client/ui/menu.js', import.meta.url), 'utf8'), /仲間にすると、\$\{evolveNote\(sp\)\}/);
});

// ───────────── 進化 ─────────────
async function solo(seed, level = 30) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ユイ');
  bot.send({ t: 'hello' });
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.flags.monster_bond = true;
  c.level = level;
  c.exp = expForLevel(level);
  return { world, bot, c };
}
const join = (world, bot, sp, level) => {
  const c = world.data.characters[bot.char.id];
  const n = c.companions.length;
  addMonsterCompanion(world, bot.s, sp, level);
  const e = c.companions[n] || c.companions.at(-1);
  if (!c.partyKeys.includes(e.key)) c.partyKeys.push(e.key);
  return e;
};
const toLevel = (ch, L) => gainExp(ch, expForLevel(L) - ch.exp, { raw: true });
const steps = (bot, from) => bot.msgs.slice(from).filter((m) => m.t === 'script' && !m.spectator).flatMap((m) => m.steps);
const asks = (bot, from) => steps(bot, from).filter((st) => st[0] === 'choice' && st[2].includes('みまもる')).length;
const said = (bot, re, from) => steps(bot, from).some((st) => st[0] === 'say' && re.test(st[2]));
const check = async (bot, how = true) => { const n = bot.msgs.length; bot.s.evoCheck = how; await bot.settle(); return n; };

test('進化: Lv50 で たずねる → みまもる。＋・受けついだ 物は そのまま・配合の お知らせ・覚えた 技。Lv100 で もう一度', { timeout: 60000 }, async () => {
  const { world, bot, c } = await solo(1391);
  const e = join(world, bot, 'pururin', 49), ch = e.char;
  Object.assign(ch, { name: 'ぷるりん', plus: 7, bonus: { str: 5 }, inherit: ['kabau'] });
  toLevel(ch, 50);
  assert.equal(ch.evolveTo, 'hane_pururin');
  let n = await check(bot);
  assert.equal(asks(bot, n), 1);
  assert.ok(said(bot, /ぷるりんにしかできない、特別な配合がある。\n進化すると、その配合の親になれなくなる/, n), '配合の お知らせ');
  assert.ok(said(bot, /ぷるりんははねぷるりんに進化した！/, n));
  assert.ok(said(bot, /「はねやすめ」を覚えた！/, n));
  assert.equal(e.species, 'hane_pururin');
  assert.deepEqual([ch.name, ch.plus, ch.bonus, ch.inherit], ['はねぷるりん', 7, { str: 5 }, ['kabau']]);
  assert.ok(learnedAbilities(ch).includes('kabau') && learnedAbilities(ch).includes('ev_haneyasume'));
  assert.equal(c.bestiary.hane_pururin.evolved, 1);
  toLevel(ch, 99);
  assert.equal(ch.evolveTo, undefined);
  toLevel(ch, 100);
  n = await check(bot);
  assert.ok(!said(bot, /特別な配合/, n), 'はねぷるりんは しゅぞくで きまる 配合の 親では ない');
  assert.equal(e.species, 'pururin_tenshi');
  assert.ok(said(bot, /「天使のしずく」を覚えた！\n.*「光の輪」を覚えた！/, n));
  toLevel(ch, 120);
  assert.ok(learnedAbilities(ch).includes('ev_shukufuku'));
});

test('進化で へる 物は ない: ポケモン（レベル・石）も はじめの 仲間も、どの レベルでも 前の 技を ぜんぶ 覚えて いる。＋・受けつぎ・種・色も 残る', () => {
  let n = 0;
  for (const from of Object.keys(MONSTER_FRIENDS)) for (const to of evolveTargets(from)) {
    n++;
    for (const L of [1, 10, 18, 25, 30, 50, 75, 100, 130, 180]) {
      const ch = newMonsterCompanion({ id: 'x', name: 'ポチ', species: from, level: L });
      Object.assign(ch, { plus: 9, bonus: { hp: 11, str: 4 }, inherit: ['behomara', 'kabau'], seeds: { agi: 2 }, lineage: { p: ['wolf', 'frog'], g: [null, null] }, ranked: 1 });
      const before = learnedAbilities(ch), keep = JSON.stringify([ch.name, ch.level, ch.exp, ch.plus, ch.bonus, ch.inherit, ch.seeds, ch.lineage, ch.ranked]);
      const c = { bestiary: {}, items: [] }, r = evolveEntry(c, { key: 'm1', kind: 'monster', species: from, char: ch }, to);
      assert.ok(r.ok);
      const after = learnedAbilities(ch);
      for (const id of before) assert.ok(after.includes(id), `${MONSTERS[from].name} → ${MONSTERS[to].name} Lv${L}: ${ABILITIES[id].name} を 忘れた`);
      assert.equal(JSON.stringify([ch.name, ch.level, ch.exp, ch.plus, ch.bonus, ch.inherit, ch.seeds, ch.lineage, ch.ranked]), keep);
      assert.ok(monsterLevelCap(ch, MONSTERS, MAX_LEVEL) >= monsterLevelCap({ ...ch, species: from }, MONSTERS, MAX_LEVEL));
    }
    const lvs = MONSTER_FRIENDS[to].learn.map((x) => x[0]), ids = MONSTER_FRIENDS[to].learn.map((x) => x[1]);
    assert.deepEqual(lvs, [...lvs].sort((x, y) => x - y), to);
    assert.equal(new Set(ids).size, ids.length, to);
  }
  assert.ok(n >= 23);
});

test('進化の 画面: 次の すがたの 細かい 絵を「みまもる」の 前から たのみ、できてから 見せる（ふつうは もう できて いる。とても おそい きかいでも 9びょうまで）', async () => {
  const ask = evolveAskSteps({ key: 'm1', char: { species: 'pururin', name: 'ぷる', evolveTo: 'hane_pururin' } });
  const i = ask.findIndex((s) => s[0] === 'monReady' && s[1] === 'hane_pururin' && !s[2]);
  assert.ok(i >= 0 && i < ask.findIndex((s) => s[0] === 'choice'));
  const src = readFileSync(new URL('../public/js/shared/world/evolve.js', import.meta.url), 'utf8');
  assert.match(src, /\['monReady', to, 9000\], \['sfx', 'sparkle'\], \['flash'\], \['showMon', to\]/);
  // 絵を かく 人（hero-worker）が いない・できない 時も 止まらない
  const t = Date.now();
  await monReady('pururin', 1500);
  assert.ok(Date.now() - t < 1600);
  assert.equal(monReady('pururin'), null, '待たない');
  // かいて いる 途中 → できたら すぐ・できなければ 時間切れ
  const heroes = { mode: 8, fineAllowed: () => true, extra: [], later: [], tick() {} }, was = globalThis.devicePixelRatio;
  globalThis.devicePixelRatio = 3;
  const doc = globalThis.document;
  globalThis.document ||= { createElement: () => ({ width: 0, height: 0, getContext: () => ({ putImageData() {}, createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }) }) };
  try {
    MONS.attach(heroes);
    const t1 = Date.now();
    await monReady('wolf', 200);
    assert.ok(Date.now() - t1 >= 190, '間に合わない 時は 時間切れ');
    MONS.stills.set(`${fineOf('wolf').key}|0`, { width: 1, height: 1 });
    const t2 = Date.now();
    await monReady('wolf', 1500);
    assert.ok(Date.now() - t2 < 300, 'もう できて いれば すぐ');
  } finally { MONS.attach(null); globalThis.devicePixelRatio = was; if (!doc) delete globalThis.document; }
});

test('とめる: いつまでも 今の ままで いられる（強さも 技も かわらない）。次に レベルが 上がったら また たずねる', { timeout: 60000 }, async () => {
  const { world, bot } = await solo(1392);
  const e = join(world, bot, 'skeleton', 49);
  toLevel(e.char, 50);
  const st = computeStats(e.char), ab = learnedAbilities(e.char).join();
  bot.choice = 1;
  let n = await check(bot);
  assert.ok(said(bot, /進化が止まった/, n));
  assert.equal(e.species, 'skeleton');
  assert.deepEqual(computeStats(e.char), st);
  assert.equal(learnedAbilities(e.char).join(), ab);
  n = await check(bot, 'battle');
  assert.equal(asks(bot, n), 0, 'レベルが 上がるまでは たずねない（上限では ない）');
  toLevel(e.char, 51);
  n = await check(bot);
  assert.equal(asks(bot, n), 1);
});

test('もう Lv50・100 を こえて いる 今の 仲間: 次の レベルで たずねる（1段ずつ）', { timeout: 60000 }, async () => {
  const { world, bot } = await solo(1393, 90);
  const e = join(world, bot, 'tsunousagi', 112);
  delete e.char.ranked; // 第35回より 前から いる 仲間（上限 180）
  assert.equal(asks(bot, await check(bot, 'battle')), 0, '何も していない 間は たずねない');
  toLevel(e.char, 113);
  assert.equal(e.char.evolveTo, 'tsukimi_usagi');
  const n = await check(bot);
  assert.equal(asks(bot, n), 2, 'つきみうさぎ → つづけて 十五夜うさぎ');
  assert.equal(e.species, 'jugoya_usagi');
  assert.equal(e.char.level, 113);
});

test('レベルの 上限で もう 上がらない 仲間: 戦いに 勝った あとに 1回の 遊びで 1回だけ たずねる。ログインの 時・酒場で 待つ 仲間には 聞かない', { timeout: 60000 }, async () => {
  const { world, bot, c } = await solo(1394, 90);
  const e = join(world, bot, 'pururin', 70), old = join(world, bot, 'kobushi', MAX_LEVEL);
  delete old.char.ranked;
  assert.equal(monsterLevelCap(e.char, MONSTERS, MAX_LEVEL), 70);
  growCompanion(e.char, 5e6);
  assert.equal(e.char.level, 70);
  assert.equal(e.char.evolveTo, undefined);
  const wait = join(world, bot, 'fire_imp', 70);
  c.partyKeys = c.partyKeys.filter((k) => k !== wait.key);
  bot.choice = 1;
  assert.equal(asks(bot, await check(bot, true)), 0);
  assert.equal(asks(bot, await check(bot, 'battle')) + asks(bot, await check(bot, 'battle')) - 2, 0, '2ひき 1回ずつ');
  assert.equal(e.species, 'pururin');
  assert.equal(asks(bot, await check(bot, 'battle')), 0, 'もう 聞かない');
  bot.s.evoAsked = undefined; // 次に 遊ぶ 時
  bot.choice = 0;
  const n = await check(bot, 'battle');
  await check(bot, 'battle');
  assert.ok(asks(bot, n) >= 3);
  assert.equal(e.species, 'hane_pururin');
  assert.equal(monsterLevelCap(e.char, MONSTERS, MAX_LEVEL), 120, 'まだ 育つ');
  assert.equal(old.species, 'kinoko_daiou', 'Lv180 は つづけて S まで');
  assert.equal(wait.species, 'fire_imp');
  // 戦いの おわりは 勝った 時だけ 'battle'
  assert.match(readFileSync(new URL('../public/js/shared/world/battles.js', import.meta.url), 'utf8'), /m\.evoCheck = outcome === 'win' \? 'battle' : true/);
});

test('配合の お知らせ: しゅぞくで きまる 組み合わせの ある 4ひきだけ。ポケモンの 進化の ことばは 前の まま', () => {
  const lose = (sp) => evolveLosesRecipe(sp, MONSTER_FRIENDS[sp].evolve.to);
  assert.deepEqual(Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTER_FRIENDS[sp].evolve && lose(sp)).sort(), ['fire_imp', 'pururin', 'skeleton', 'snow_wisp']);
  const ask = evolveAskSteps({ key: 'm1', char: { species: 'pikachu', name: 'ピカ', evolveTo: 'raichu' } });
  assert.deepEqual(ask.map((s) => s[0]), ['monReady', 'showMon', 'monReady', 'sfx', 'say', 'choice', 'showMon']);
});

// ───────────── 今の セーブ ─────────────
test('今の 版の セーブ・引っ越しコード: 今の 仲間は そのまま（しゅぞく・レベル・技・強さ）。進化した 仲間も 残る', { timeout: 60000 }, async () => {
  const { world, bot, c } = await solo(1395);
  for (const [base] of LINES) join(world, bot, base, 66);
  const before = c.companions.map((e) => [e.key, e.species, e.char.level, learnedAbilities(e.char).join(), JSON.stringify(computeStats(e.char))]);
  const c2 = upgradeSave(JSON.parse(JSON.stringify(world.data))).data.characters[c.id];
  assert.deepEqual(c2.companions.map((e) => [e.key, e.species, e.char.level, learnedAbilities(e.char).join(), JSON.stringify(computeStats(e.char))]), before);
  // 前からの 数: ぷるりん Lv66（この 数が かわったら、今の 仲間の 強さが かわって いる）
  const st = computeStats(newMonsterCompanion({ id: 'x', species: 'pururin', level: 66 }));
  assert.deepEqual([st.maxHp, st.str, st.agi], [Math.round((26 + 3.6 * 65 + 0.015 * 65 * 65) * 0.9 * 1.6), Math.round(78 * 0.85 * 1.6), Math.round((13 + 0.9 * 65) * 1.6)]);
  for (const [, a] of LINES) evolveEntry(c, c.companions.find((x) => MONSTER_FRIENDS[x.species]?.evolve?.to === a), a);
  const r = parseCode(exportCode(c));
  assert.ok(r.ok, r.reason);
  assert.deepEqual(r.char.companions.map((e) => e.species), A);
  assert.deepEqual(r.char.companions.map((e) => e.char.species), A);
  assert.ok(partyOf(world, bot.s));
});

// ───────────── 戦い ─────────────
test('戦い: 30の 技が ぜんぶ 使えて、せつめいの とおりに はたらく。ことばに undefined などが 出ない', () => {
  for (const [id, a] of Object.entries(EVO_ABILITIES)) {
    const sp = NEW.find((x) => own(x).some((y) => y[1] === id));
    const mk = (i, s) => { const ch = newMonsterCompanion({ id: `m${i}`, name: `なかま${i}`, species: s, level: 120 }); return { char: ch, kind: 'monster', auto: true, tactics: 'balanced' }; };
    const b = new Battle({ rng: makeRng(7), allies: [mk(1, sp), mk(2, 'wolf'), mk(3, 'golem')], enemies: ['wolf', 'goblin', 'wolf'], canFlee: false });
    const me = b.allies[0];
    for (const f of b.enemies) { f.hp = f.maxHp = 99999; }
    b.allies[1].hp = 5; b.allies[2].hp = 0; b.allies[2].alive = false;
    const mp = me.mp, ev = { lines: [], upd: [] };
    b.cur = ev;
    b.perform(me, { type: 'ability', id, target: a.target === 'enemy' ? b.enemies[0].id : a.target === 'ally' ? b.allies[1].id : undefined }, ev);
    assert.ok(ev.lines.length >= 2, `${a.name}: ${ev.lines}`);
    assert.ok(!/undefined|NaN|\{[at]\}/.test(ev.lines.join()), `${a.name}: ${ev.lines}`);
    const parts = a.effect.parts || [a.effect];
    if (!parts.some((p) => p.type === 'mpHeal')) assert.equal(me.mp, mp - a.mp, a.name);
    if (parts.some((p) => p.type === 'phys' || p.type === 'magic')) assert.ok((ev.results || []).some((r) => r.dmg > 0) || b.enemies.some((f) => f.hp < 99999), `${a.name}: ダメージ`);
    if (parts.some((p) => p.type === 'heal') && ['ally', 'allies'].includes(a.target)) assert.ok(b.allies[1].hp > 5, a.name);
    if (parts.some((p) => p.type === 'revive')) assert.ok(b.allies[2].alive, a.name);
    if (id === 'ev_hone_kamae') assert.ok(me.stance?.kind === 'counter' && me.buffs.def && me.buffs.eva);
    if (id === 'ev_houshi') assert.equal(me.charge, 2.2);
    if (id === 'ev_muon') assert.ok(ev.results.every((r) => r.crit), 'かならず 会心');
    if (id === 'ev_homura_matsuri') assert.ok(me.buffs.atk && b.allies[1].buffs.mag);
  }
});

test('骨の構え: 敵が なぐる → 受け流して 反撃（本当の 戦いの 流れ）。次の 番で とける。呪文・ねむりでは 反撃しない', () => {
  const act = (b, c, cmd) => { b.queue.length = 0; b.lock = 0; b.enqueue(c, cmd); const n = b.log?.length; void n; for (let i = 0; i < 400 && b.queue.length; i++) b.tick(50); };
  const run = (how) => {
    const evs = [];
    const mk = (i, s) => ({ char: newMonsterCompanion({ id: `m${i}`, name: `なかま${i}`, species: s, level: 100 }), kind: 'monster', auto: false, controller: 'x', tactics: 'balanced' });
    const b = new Battle({ rng: makeRng(how === 'hit' ? 3 : 5), allies: [mk(1, 'gaikotsu_kengou')], enemies: ['golem'], canFlee: false });
    const own0 = b.execute?.bind(b);
    void own0;
    const me = b.allies[0], foe = b.enemies[0];
    foe.hp = foe.maxHp = 5000; foe.atk = 300; foe.mp = 99;
    const pf = b.perform.bind(b);
    b.perform = (c, cmd, ev) => { evs.push(ev); return pf(c, cmd, ev); };
    act(b, me, { type: 'ability', id: 'ev_hone_kamae' });
    assert.equal(me.stance?.kind, 'counter');
    assert.ok(me.buffs.def && me.buffs.eva);
    if (how === 'sleep') me.status.sleep = { turns: 3 };
    me.buffs.eva.add = 0; // よけた 時は 反撃しない（ここでは かならず 当てる）
    foe.atb = 0;
    evs.length = 0;
    let tries = 0;
    do { act(b, foe, how === 'magic' ? { type: 'ability', id: 'merami', target: me.id } : { type: 'attack', target: me.id }); tries++; } while (how === 'hit' && !evs.at(-1)?.counter && tries < 6 && me.stance);
    return { me, foe, ev: evs.find((e) => e.counter) || evs.at(-1), b };
  };
  const { me, foe, ev, b } = run('hit');
  assert.ok(ev.counter?.some((k) => k.actor === me.id && k.target === foe.id), JSON.stringify(ev.lines));
  assert.ok(ev.lines.some((l) => /の反撃！/.test(l)), ev.lines.join('/'));
  assert.ok(foe.hp < 5000, '敵に ダメージ');
  assert.ok(me.hp < me.maxHp, '味方も 当たって いる');
  act(b, me, { type: 'attack', target: foe.id });
  assert.equal(me.stance, null, '次の 番で 構えは おわり');
  for (const how of ['magic', 'sleep']) { const q = run(how); assert.equal(q.foe.hp, 5000, how); assert.ok(!q.ev?.counter); }
});

// ───────────── 技の 絵 ─────────────
const ALLY = /^(self|ally|allies|deadAlly|deadAllies)$/;
test('M1 の 絵: 30の 技に 1つずつ ちがう 動き。色・背景・小物が ある。K1・K2 と かさならない。主役の 一覧も 30', () => {
  assert.deepEqual(m1Ids().sort(), Object.keys(EVO_ABILITIES).sort());
  assert.deepEqual(Object.keys(M1_STAR).sort(), Object.keys(EVO_ABILITIES).sort());
  const bad = [];
  assert.equal(new Set(Object.values(M1).map((v) => v[0])).size, 30, '動きの 名前');
  assert.equal(new Set(Object.values(M1).map((v) => String(v[3].f))).size, 30, '動きの 中み');
  for (const id of m1Ids()) {
    const d = m1Def(id), r = d.row;
    assert.equal(skDef(id), d);
    if (k1Def(id) || k2Def(id)) bad.push(`${id}: K1・K2 にも ある`);
    if (!COL[d.col]) bad.push(`${id}: 色 ${d.col}`);
    if (!BG[r.bg]) bad.push(`${id}: 背景 ${r.bg}`);
    for (const k of ['i', 'o', 'bits', 'rise']) for (const n of [].concat(r[k] ?? [])) if (!PROPS[n]) bad.push(`${id}: 小物 ${n}`);
    for (const m of `${M1[id][3].u}${M1[id][3].f}`.matchAll(/[PB]\((?:x|x, c), '(\w+)'/g)) if (!PROPS[m[1]]) bad.push(`${id}: 小物 ${m[1]}`);
    if (!own(M1_STAR[id][0]).some((y) => y[1] === id)) bad.push(`${id}: ${M1_STAR[id][0]} は 覚えない`);
    const T = k1Time(d);
    if (!(T.len >= 800 && T.len <= 1400 && T.hit >= 300 && T.hit <= 650)) bad.push(`${id}: ${T.hit} ${T.len}`);
  }
  assert.deepEqual(bad, []);
});

test('M1 の 絵: 敵 1・3・5体、味方 1・4人、速い・おそい、大きな ボスで エラーなく かけて、おわる', () => {
  const bad = [];
  for (const id of m1Ids()) {
    const d = m1Def(id), a = EVO_ABILITIES[id], party = ALLY.test(a.target), both = !party && (a.effect.parts || []).some((p) => p.target === 'allies');
    for (const [pts, tempo, pops, big] of party ? [[ALLY1, 1, 1, false], [ALLY4, 2, 1, true]] : [[ONE, 1, 7, false], [THREE, 0.6, 1, false], [FIVE, 2, 5, true]]) {
      const fx = new Effects();
      fx.tempo = tempo;
      const { ctx, log } = fakeCtx();
      let t = 0;
      try {
        const T = playK1(fx, d, { foes: party ? [] : pts, allies: party ? pts : both ? ALLY4 : [], from: ALLY_FROM, pops, dmg: !party, dur: 1500 / tempo, tempo, big });
        assert.ok(fx.parts.some((p) => p.under), `${id}: 背景`);
        while (fx.parts.length && t < 6000) { fx.update(16); t += 16; if (t % 48 === 0) { drawUnder(fx, ctx); fx.draw(ctx); } }
        if (t > T.len / tempo + 500) bad.push(`${id}: ${t}ms まで 残る`);
      } catch (e) { bad.push(`${id}: ${String(e.stack || e).slice(0, 300)}`); }
      if (log.nan.length) bad.push(`${id}: NaN ${[...new Set(log.nan)]}`);
      if (log.neg.length) bad.push(`${id}: マイナスの 半径 ${[...new Set(log.neg)]}`);
    }
  }
  assert.deepEqual(bad.slice(0, 12), []);
});

test('文字: 絵の 中の 字は ひらがな・カタカナ・記号だけ。お知らせ（題14字・文170字まで・何に なるかは 書かない）', () => {
  for (const f of ['skfx-m1-props', 'skfx-m1']) {
    const src = readFileSync(new URL(`../public/js/client/render/${f}.js`, import.meta.url), 'utf8').replace(/export const M1_STAR = \{[\s\S]*?\n\};/, '');
    assert.deepEqual(kanjiProblems(src, f), []);
  }
  const n = NEWS.find((x) => x.id === 'r139-evolve');
  assert.ok(n && n.title.length <= 14 && n.text.length <= 170);
  for (const sp of NEW) assert.ok(!n.text.includes(MONSTERS[sp].name), sp);
  for (const [base] of LINES) assert.ok(n.text.includes(MONSTERS[base].name), base);
  assert.ok(RANKS.includes('S'));
  assert.equal(Object.keys(FRIENDS_EVO).length, 12);
});

test('進化した 仲間・配合だけの 仲間・幻の主は、宝の地図の 強さの めやす（tm-curve）に 入らない', async () => {
  const { CURVE_SKIP, CURVE_LV_MAX } = await import('../public/js/shared/data/tm-curve.js');
  const files = ['monsters-evo.js', 'monsters-breed8.js', 'monsters-nushi.js'];
  for (const f of files) {
    const mod = await import(`../public/js/shared/data/${f}`);
    const table = Object.values(mod).find((v) => v && typeof v === 'object' && Object.values(v)[0]?.race && Object.values(v)[0]?.hp);
    assert.ok(table, f);
    for (const [id, m] of Object.entries(table)) assert.ok(m.lv > CURVE_LV_MAX || CURVE_SKIP.has(id), `${id} Lv${m.lv}`);
  }
});
