// 第6部 第2章 第2幕の 戦いと 品（c19b-b.test.js が、旗を 開けた 形で 読む。test/c19b-open-hook.mjs）※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { ENCOUNTER_TABLES, FIXED_ENCOUNTERS, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { MAT_DROPS, monsterDrops } from '../public/js/shared/data/loot.js';
import { RECIPES } from '../public/js/shared/data/forge.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { SHOP_RANK_K, SHOP_RANK_TOP } from '../public/js/shared/data/shop-rank.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { C19B_BATTLE, C19B_BG, C19B_LV, C19B_SHOP, C19B_SHOP_OPEN, C19B_SHOP_RANK, C19B_TABLE } from '../public/js/shared/maps/c19b-flags.js';
import { C19B_CHESTS, C19B_ITEM, C19B_MARK } from '../public/js/shared/maps/c19b-names.js';
import { C19B_KUSU, C19B_MEDAL, C19B_MINIONS, C19B_NARI } from '../public/js/shared/data/monsters-c19b.js';
import { AOGU, AOGUB, C19B_ABILITIES, DAMARU, HAZE, KAERU, MIMI, NERAU, SUU } from '../public/js/shared/data/abilities-c19b.js';
import { C19B_CRAFT, C19B_FUN, C19B_FX_MATS, C19B_RECIPES, C19B_SHOP_ADD, C19B_SHOP_FUN, C19B_SHOP_K, ITEMS_C19B } from '../public/js/shared/data/items-c19b.js';
import { soundOf } from '../public/js/shared/battle-c19b.js';
import { m21Def, m21Ids, M21_STAR } from '../public/js/client/render/skfx-m21.js';
import { C19_AOGU, C19_DAMARU, KIT19B, POSES19B, targets19 } from '../public/js/client/battle-c19b.js';
import { body18, c18After, c18Damage, c18Effect, c18Plan, c18Pub, c18Tell, c18TurnStart, conf18 } from '../public/js/shared/battle-c18.js';
import { c9aHealMul } from '../public/js/shared/battle-c9a.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C18_CMDS, c18CmdItems, c18Mark, c18Present, c18Urgent, refresh18 } from '../public/js/client/battle-c18.js';
import { c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { checkFile } from '../tools/kanji-check.mjs';
const { ch9Party } = await import('../tools/sim-ch9.mjs');
const { CH18_FLAGS, CH18_IDS, ch18Run } = await import('../tools/sim-ch18.mjs');

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH18_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], C4 = ['companion', 'companion', 'companion', 'companion'];
function battle(sp, { kinds = FOUR, seed = 3, auto = true, hp = null, boss = true } = {}) {
  const four = ch9Party('nari', 180, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto, tactics: 'balanced' }));
  const b = new Battle({ rng: makeRng(seed), boss, canFlee: false, allies, enemies: [sp].flat(), hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
  if (hp) for (const a of b.allies) a.hp = a.maxHp = hp;
  return b;
}
const ev0 = () => ({ lines: [], upd: [], fx: {} });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body18(b); c.telegraph = null; c18TurnStart(b, c, ev0(), false); const t = c.telegraph; c.telegraph = null; return t; };
// その 命令を 使った ことに する（ボスの 技・だまる・あおぐ）
const use = (b, id, c = body18(b), target = null) => { const ev = { ...ev0(), id: c.id, ability: id }; b.actCmd = b.lastCmd = { type: 'ability', id, target }; b.cur = ev; c18Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c18After(b, c, ev); b.cur = null; return ev; };
// ふつうの 一手（音が 残る）
const act = (b, c, cmd, res = []) => { const ev = { ...ev0(), id: c.id, results: res }; b.lastCmd = b.actCmd = cmd; c18After(b, c, ev); return ev; };
const dmg = (b, c, cmd, n = 1000) => { const ev = { ...ev0(), id: c.id }; b.actCmd = cmd; b.cur = ev; const r = c18Damage(b, c, body18(b), n, {}, ev); b.cur = null; return r; };
const hurt = (b, t, n = 1000) => c18Damage(b, body18(b), t, n, {}, ev0());
const strike = (b, id, targets = []) => { const ev = { ...ev0(), ability: id, fx: { targets } }; c18After(b, body18(b), ev); return ev; }; // ボスの ふつうの 攻撃の あと
const heal = (b) => { for (const a of b.allies) { a.hp = a.maxHp; a.defending = false; } };
const no = (b, c, cmd) => { const r = b.validate(c, cmd); return r.ok ? '' : r.reason; };
const pub = (b) => c18Pub(body18(b));
const lost = (a) => (a.maxHp - a.hp) / a.maxHp, about = (a, k) => lost(a) <= k + 0.001 && lost(a) >= k * 0.93;
const HIT = { type: 'attack' }, GUARD = { type: 'defend' }, MANE = 'm21n_mane', IKI = 'm21k_iki';
const spellOf = (b, t) => { for (const a of b.allies) for (const id of a.abilities) if (soundOf({ type: 'ability', id }) === t) return { type: 'ability', id }; return null; };

test('名前・魔物 8しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所・背景・にげられない ボス・寄り道の ひとむれ', () => {
  assert.deepEqual(C19B_MINIONS.map((k) => MONSTERS[k].name), ['音ため貝', '塩角ジカ', 'おうむ石', '割れ鐘', 'すすだるま', 'けむり猫', 'ふたおどり', '五徳ガニ']);
  assert.deepEqual([C19B_NARI, C19B_KUSU].map((k) => MONSTERS[k].name), ['鳴りやまず', 'くすぶり']);
  assert.ok(MONSTERS.c19b_warekane.resist.ice > 1.3 && MONSTERS.c19b_susu.resist.water > 1.3, '図鑑の 文の 弱点');
  for (const sp of C19B_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C19B_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.lv === C19B_LV.oto && f.rate >= 1 / 22 && f.mix.length && !f.mix.includes(m.race) && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    for (const d of Object.values(m.drops)) assert.ok(ITEMS[d[0]], `${sp} ${d[0]}`);
    assert.ok(own.length === 2 && own.some(([l]) => l <= 10) && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M21_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.351, `${sp} ${sum}`);
  }
  for (const t of Object.values(C19B_TABLE)) assert.ok(new Set(ENCOUNTER_TABLES[t].flatMap((r) => r.group.map(([k]) => k))).size === 4 && ENCOUNTER_TABLES[t].length >= 6 && Object.values(C19B_BG).includes(ZONE_BG[t]), t);
  for (const [k, id] of [['nari', C19B_BATTLE.nariyamazu], ['kusu', C19B_BATTLE.kusuburi]]) { const e = FIXED_ENCOUNTERS[id], sp = e.group[0][0]; assert.ok(e.boss && e.canFlee === false && MONSTERS[sp].lv === C19B_LV.nariyamazu && MONSTERS[sp].drops.medal === C19B_MEDAL[sp] && CH18_IDS[k] === id && BOSS_HINTS[id].length === 3 && MONSTERS[sp].resist.water === 1, k); }
  const z = FIXED_ENCOUNTERS[C19B_BATTLE.naru]; assert.ok(!z.boss && z.canFlee && new Set(z.group.map(([k]) => k)).size === 4 && z.group.every(([k]) => C19B_MINIONS.slice(0, 4).includes(k)));
});

test('音: どの 命令も 四つの どれか（回復は いやし・強化は 守り・合体技も）・だまる と あおぐ は 音なし', () => {
  assert.deepEqual([HIT, GUARD, { type: 'flee' }, { type: 'ability', id: DAMARU }, { type: 'ability', id: AOGU }, null].map(soundOf), ['utsu', 'mamo', null, null, null, null]);
  for (const id of Object.keys(ABILITIES)) { const s = soundOf({ type: 'ability', id }); assert.ok(s === null ? ABILITIES[id].cmdOnly : ['utsu', 'toku', 'iya', 'mamo'].includes(s), `${id} ${s}`); }
  assert.deepEqual(['メラゾーマ', 'ベホマラー', 'スクルト'].map((n) => soundOf({ type: 'ability', id: Object.keys(ABILITIES).find((k) => ABILITIES[k].name === n) })), ['toku', 'iya', 'mamo']);
});

test('鳴りやまず: 続けると 音が 重なって 強く なる（いやしも おなじ）・変えると 一つ目から・守りの 音は 受ける 傷が へる', () => {
  const b = battle(C19B_NARI), cf = conf18(C19B_NARI, b), [p, q] = b.allies; assert.ok(b.mechBoss && b.tellAll && b.allies.every((a) => a.abilities.includes(DAMARU)) && !Object.keys(pub(b).oto19).length);
  assert.equal(no(b, p, { type: 'ability', id: DAMARU }), 'まだ、音が無い'); assert.equal(dmg(b, p, HIT), 1000);
  assert.ok(!/重なった/.test(lines(act(b, p, HIT)))); assert.deepEqual(pub(b).oto19, { [p.id]: ['utsu', 1] }); assert.equal(no(b, p, { type: 'ability', id: DAMARU }), '');
  assert.equal(dmg(b, p, HIT), Math.round(1000 * cf.up[1])); assert.match(lines(act(b, p, HIT)), new RegExp(`${p.name}の音が、重なった！`)); assert.equal(dmg(b, p, HIT), Math.round(1000 * cf.up[2])); assert.match(lines(act(b, p, HIT)), /音が、鳴り響く！/); act(b, p, HIT); assert.deepEqual(pub(b).oto19[p.id], ['utsu', 3], '3つまで');
  const sp = spellOf(b, 'toku'), iy = spellOf(b, 'iya'); assert.equal(dmg(b, p, sp), 1000); act(b, p, sp); assert.deepEqual(pub(b).oto19[p.id], ['toku', 1], '番は 損しない');
  act(b, q, iy); b.actCmd = iy; b.cur = { id: q.id }; assert.equal(c9aHealMul(b, q), cf.up[1]); b.cur = null; act(b, q, GUARD); act(b, q, GUARD); assert.equal(hurt(b, q), Math.round(1000 * cf.mamo[1])); assert.equal(hurt(b, p), 1000);
});

test('鳴りやまず: 耳を すます → 重なった 数だけ 返る（満タンなら 倒れない・守ると 半分・打つ 人も いやす 人も 同じ）→ 消える', () => {
  const b = battle(C19B_NARI), cf = conf18(C19B_NARI, b), [p, q, r, s] = b.allies, one = (n) => assert.ok(cf.back[n - 1] < 1, '倒れない'); [1, 2, 3].forEach(one);
  for (let i = 0; i < cf.every[0]; i++) { assert.notEqual(turn(b), MIMI); strike(b, MANE); } assert.equal(turn(b), MIMI);
  const e = use(b, MIMI); assert.match(lines(e), /耳を、こちらへ向けた……。/); assert.ok(e.warn && e.atbAfter === -cf.wait.mimi && c18Tell(b) === 'mimi19b' && pub(b).mimi19 === 1 && turn(b) === KAERU);
  heal(b); const iy = spellOf(b, 'iya'); for (let i = 0; i < 3; i++) { act(b, p, HIT); act(b, q, iy); } act(b, r, HIT); act(b, s, GUARD); r.defending = true;
  const k = use(b, KAERU); assert.match(lines(k), new RegExp(`${p.name}の音が、返って来た！`)); assert.match(lines(k), new RegExp(`${s.name}の、小さな音が、返った。`));
  assert.ok(p.alive && q.alive && about(p, cf.back[2]) && about(q, cf.back[2]) && about(r, cf.back[0] / 2) && about(s, cf.backm[0]), [p, q, r, s].map(lost).join()); assert.ok(cf.back[2] * 0.5 < 0.5, '三つ 重ねても、守れば 半分 のこる'); assert.deepEqual(pub(b).oto19, {});
});

test('鳴りやまず: みんなの 音が 消えて いれば 自分の 音が ひびく（1回 休み・よく 効く）・半分からは 一つずつ のこる・動けない 人は 音が 無い', () => {
  const b = battle(C19B_NARI), g = body18(b), cf = conf18(C19B_NARI, b), [p, q] = b.allies; act(b, p, HIT); act(b, q, HIT); use(b, MIMI);
  assert.match(lines(use(b, DAMARU, p)), new RegExp(`${p.name}は、息を止めた。\n音が、消えた。`)); assert.ok(p.defending && pub(b).dama19.includes(p.id) && !pub(b).oto19[p.id]); assert.equal(no(b, p, { type: 'ability', id: DAMARU }), '', '前ぶれの 間は、音が 無くても 待てる');
  q.status.sleep = { left: 9 }; act(b, q, HIT); assert.ok(!pub(b).oto19[q.id]); q.status = {}; const f = use(b, KAERU); assert.match(lines(f), /……何も、返って来ない。\n自分の音が、体の中で、ひびいた！/); assert.ok(f.atbAfter === -cf.wait.rest && pub(b).open18 === 1 && c18Tell(b) === 'hibi19b' && dmg(b, p, HIT) === Math.round(1000 * cf.open)); turn(b); assert.equal(pub(b).open18, 0);
  g.hp = Math.floor(g.maxHp / 2); assert.match(lines(strike(b, MANE)), /かさが、一まい、割れた！\n音が、消えきらなくなった！/); assert.equal(pub(b).fast18, 1); heal(b); for (let i = 0; i < 3; i++) act(b, p, HIT); use(b, MIMI); use(b, KAERU); assert.deepEqual(pub(b).oto19, { [p.id]: ['utsu', 1] });
});

test('くすぶり: けむりは いつも 二つ・包まれた 人は 傷も 力も 小さい・一人を ねらう 技は 外の 人だけ・もう 包まれて いる 人へは 送れない', () => {
  const b = battle(C19B_KUSU), g = body18(b), cf = conf18(C19B_KUSU, b), [p, q, r, s] = b.allies, k = b.c18; assert.equal(pub(b).kemu19.length, 2); k.kemu = [p.id, q.id];
  assert.equal(hurt(b, p), Math.round(1000 * cf.veil)); assert.equal(hurt(b, r), 1000); assert.equal(dmg(b, p, HIT), Math.round(1000 * cf.weak)); assert.equal(dmg(b, r, HIT), 1000);
  for (let i = 0; i < 60; i++) { const c = g.decideHook(b, g); if (c.id === IKI) assert.ok([r.id, s.id].includes(c.target)); }
  assert.equal(no(b, r, { type: 'ability', id: AOGU, target: p.id }), 'もう、けむりの中だ。'); assert.equal(no(b, r, { type: 'ability', id: AOGU, target: r.id }), '');
  assert.match(lines(use(b, AOGU, p, r.id)), new RegExp(`${p.name}は、けむりをあおいだ！\nけむりが、${r.name}を、包んだ！`)); assert.deepEqual([...pub(b).kemu19].sort(), [q.id, r.id].sort(), '自分の けむりが 動く');
  q.alive = false; q.hp = 0; act(b, p, GUARD); assert.ok(pub(b).kemu19.length === 2 && !pub(b).kemu19.includes(q.id), '倒れた 人の けむりは だれかへ');
});

test('くすぶり: ボスに 一つで 見えにくい・二つで せきこむ（番も 前ぶれも 止まる・よく 効く・だれも かくれて いない）→ けむりは 二人へ もどる', () => {
  const b = battle(C19B_KUSU), g = body18(b), cf = conf18(C19B_KUSU, b), [p, q, r] = b.allies, k = b.c18; k.kemu = [p.id, q.id]; heal(b);
  assert.match(lines(use(b, AOGUB, p)), /けむりが、くすぶりに、かかった！火が、見えにくい！/); assert.ok(dmg(b, r, HIT) === Math.round(1000 * cf.fog) && hurt(b, r) === Math.round(1000 * cf.dim)); k.iro = 'aka'; k.nera = r.id; g.telegraph = HAZE;
  assert.match(lines(use(b, AOGUB, q)), /くすぶりが、せきこんだ！火が、むき出しだ！/); assert.ok(pub(b).open18 === 1 && c18Tell(b) === 'seki19b' && g.telegraph === null && g.atb <= -cf.wait.seki && dmg(b, r, HIT) === Math.round(1000 * cf.open) && hurt(b, p) === 1000 && pub(b).nera19 === null); assert.equal(no(b, p, { type: 'ability', id: AOGU, target: p.id }), '今は、せきこんでいる');
  assert.equal(turn(b), NERAU); assert.match(lines(use(b, NERAU)), /せきといっしょに、けむりが、二人のところへ、もどった。\nくすぶりの火が、赤い。/); assert.ok(pub(b).open18 === 0 && pub(b).kemu19.every((id) => id !== g.id) && pub(b).iro19 === 'aka' && !pub(b).kemu19.includes(pub(b).nera19));
});

test('くすぶり: 赤い 火 → はぜ火。けむりの 中なら はずれるか かする・外なら 大きく、外の 人にも 火の粉・守ると 半分・白い 火は 熱い（倒れない）', () => {
  const b = battle(C19B_KUSU), cf = conf18(C19B_KUSU, b), [p, q, r, s] = b.allies, k = b.c18; for (let i = 0; i < cf.every; i++) { assert.notEqual(turn(b), NERAU); strike(b, IKI); } assert.equal(turn(b), NERAU);
  const e = use(b, NERAU); assert.ok(e.warn && e.atbAfter === -cf.wait.aka && c18Tell(b) === 'aka19b' && turn(b) === HAZE);
  k.kemu = [p.id, q.id]; k.nera = r.id; heal(b); r.defending = true; const h = use(b, HAZE); assert.match(lines(h), /火が、はぜた！[\s\S]*火の粉が、けむりの外へ、飛び散った！/); assert.ok(cf.haze < 1 && about(r, cf.haze / 2) && about(s, cf.kona) && lost(p) === 0 && lost(q) === 0 && pub(b).iro19 === 'shiro' && r.alive && s.alive);
  p.hp = 20; k.kemu = [q.id, r.id]; assert.match(lines(act(b, p, HIT, [{ id: body18(b).id, dmg: 100 }])), /白い火は、熱い！/); assert.ok(p.hp >= 1 && p.alive);
  let miss = 0, graze = 0; for (let i = 0; i < 60; i++) { heal(b); Object.assign(k, { iro: 'aka', nera: p.id, kemu: [p.id, q.id] }); const t = lines(use(b, HAZE)); if (/つきぬけた/.test(t)) miss++; else { assert.match(t, /かすった/); graze++; assert.ok(about(p, cf.graze)); } assert.ok(lost(r) === 0 && lost(s) === 0); } assert.ok(miss > 12 && graze > 12);
});

test('くすぶり: 半分から けむりを 一つ 吸い込む（1回ずつ）→ あと 一つで せきこむ・1人の 時も あおげる', () => {
  const b = battle(C19B_KUSU), g = body18(b), [p, q] = b.allies, k = b.c18; k.kemu = [p.id, q.id]; g.hp = Math.floor(g.maxHp / 2); assert.match(lines(strike(b, IKI)), /くすぶりが、けむりを、吸い込み始めた！/); assert.equal(turn(b), SUU); assert.match(lines(use(b, SUU)), /けむりを、一つ、吸い込んだ！/); assert.equal(pub(b).kemu19.filter((x) => x === g.id).length, 1); assert.notEqual(turn(b), SUU); use(b, AOGUB, p); assert.equal(pub(b).open18, 1);
  const o = battle(C19B_KUSU, { kinds: ['player'] }), [a] = o.allies; assert.deepEqual(pub(o).kemu19, [a.id, a.id]); use(o, AOGUB, a); use(o, AOGUB, a); assert.equal(pub(o).open18, 1);
});

test('オート: 三つ目の 前に 音を 変える・家族が だまるなら そろって だまる・ねらわれた 人へ 1人だけ あおぐ・家族が あおぐ 番は 送らない', () => {
  const hitter = () => ({ type: 'attack', target: 'e0' });
  const n = battle(C19B_NARI, { kinds: C4 }); heal(n); const p = n.allies[0]; n.c18.oto[p.id] = ['utsu', 2]; assert.notEqual(soundOf(c18Plan(n, p, hitter) || HIT), 'utsu'); n.c18.oto[p.id] = ['utsu', 1]; assert.equal(soundOf(c18Plan(n, p, hitter) || HIT), 'utsu');
  const m = battle(C19B_NARI, { kinds: ['player', 'companion', 'companion', 'companion'], auto: false }); heal(m); const [h, ...rest] = m.allies; for (const a of rest) a.auto = true; m.c18.mimi = 1; for (const a of m.allies) m.c18.oto[a.id] = ['utsu', 1]; assert.ok(rest.every((a) => c18Plan(m, a, hitter)?.id !== DAMARU)); m.c18.dama[h.id] = 2; assert.ok(rest.every((a) => c18Plan(m, a, hitter)?.id === DAMARU));
  const k = battle(C19B_KUSU, { kinds: ['player', 'companion', 'companion', 'companion'], auto: false }), [u, v, w, z] = k.allies; heal(k); for (const a of [v, w, z]) a.auto = true; Object.assign(k.c18, { iro: 'aka', nera: z.id, kemu: [v.id, w.id] }); const c = c18Plan(k, v, hitter); assert.ok(c?.id === AOGU && c.target === z.id); k.queue.push({ id: v.id, cmd: c }); assert.notEqual(c18Plan(k, w, hitter)?.id, AOGU, '1人だけ');
  k.queue = [{ id: u.id, cmd: { type: 'ability', id: AOGUB } }]; assert.ok([v, w, z].every((a) => ![AOGU, AOGUB].includes(c18Plan(k, a, hitter)?.id)));
});

test('たおさない: 勝ちの 言葉・「倒した」と 言わない・最初の 一手は おくれる・おうむ石は 前の 音で 返す', () => {
  for (const [sp, re] of [[C19B_NARI, /鳴りやまずが、初めて、\nだまった。/], [C19B_KUSU, /火が、一つ、うなずくように、\nゆれて、消えた。/]]) {
    const b = battle(sp), g = body18(b), ev = ev0(); assert.ok(g.atb <= -300, sp); c18Damage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(b.c18.won && b.pendingEnd.outcome === 'win' && b.killed.includes(sp) && pub(b).down18 === 1 && c18Tell(b) === null); assert.ok(!/倒し|たおし|やっつけ/.test(lines(ev)) && re.test(lines(ev)), lines(ev));
  }
  for (const [cmd, type] of [[HIT, 'phys'], ['toku', 'magic']]) { const b = battle('c19b_oumu', { boss: false }), a = ABILITIES.m21_om_kaesu, seen = []; b.lastCmd = typeof cmd === 'string' ? spellOf(b, cmd) : cmd; b.applyAbility = (c, x) => seen.push(x.effect.type); assert.ok(!b.c18 && c18Effect(b, b.enemies[0], a, a.effect, ev0())); assert.deepEqual(seen, [type]); }
});

test('品: 店の ランク 31（10こ）・合わせの品 2つ・見た目 4こ（強さ なし・売れない）・素材・宝箱に 装備は 無い', () => {
  assert.ok(C19B_SHOP_ADD.length === 10 && C19B_CRAFT.length === 2 && SHOP_RANK_TOP === C19B_SHOP_RANK && C19B_SHOP_OPEN === C19B_MARK.o1); assert.deepEqual(SHOP_RANK_K[31], C19B_SHOP_K); assert.ok(C19B_SHOP_K.lo >= SHOP_RANK_K[30].lo);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C19B)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length === 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of C19B_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 105000 && it.price <= 112000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.type === 'weapon') assert.ok(it.atk <= Math.max(...Object.values(ITEMS).filter((x) => x.type === 'weapon' && x.cat === it.cat && x.rarity === 5).map((x) => x.atk)), id); }
  assert.deepEqual([...C19B_FUN].sort(), [C19B_ITEM.mimi, C19B_ITEM.maekake, C19B_ITEM.gaitou, C19B_ITEM.entotsu].sort());
  for (const id of C19B_FUN) { const it = ITEMS[id], shop = C19B_SHOP_FUN.includes(id); assert.ok(!it.sell && !!it.unique === !shop && (it.price > 0) === shop && !it.atk && !it.def && !Object.keys(it.bonus || {}).length && !it.fx && !it.resist, id); }
  assert.match(ITEMS[C19B_ITEM.mimi].desc, /アクセ/, '本物の 装備の 枠を 取る ことが 分かる');
  for (const m of Object.keys(C19B_FX_MATS)) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  for (const r of C19B_RECIPES) assert.ok(RECIPES.some((x) => x.id === r.id) && r.mats.every(([m, n]) => ITEMS[m] && n > 0), r.id);
  if (SHOPS[C19B_SHOP]) assert.ok([...C19B_SHOP_ADD, ...C19B_SHOP_FUN].every((id) => SHOPS[C19B_SHOP].items.includes(id)));
  const box = Object.values(C19B_CHESTS); assert.ok(box.length === 12 && box.every((c) => c.gold > 0 || (ITEMS[c.item] && !['weapon', 'armor', 'head', 'shield', 'acc'].includes(ITEMS[c.item].type)) && c.n > 0));
});

const N0 = { id: 'e0', species: C19B_NARI, alive: true, c18Kind: 'nariyamazu', oto19: {}, mimi19: 0, dama19: [], fast18: 0, open18: 0, down18: 0 };
const K0 = { id: 'e0', species: C19B_KUSU, alive: true, c18Kind: 'kusuburi', kemu19: ['a0', 'a1'], iro19: 'ten', nera19: null, aogu19: {}, open18: 0, fast18: 0, down18: 0 };
const NS = [N0, { ...N0, oto19: { a0: ['utsu', 1] } }, { ...N0, oto19: { a0: ['iya', 2], a1: ['mamo', 1] } }, { ...N0, oto19: { a0: ['toku', 3] } }, { ...N0, oto19: { a0: ['toku', 3] }, mimi19: 1 }, { ...N0, oto19: { a1: ['utsu', 1] }, mimi19: 1, dama19: ['a0'] }, { ...N0, oto19: { a0: ['mamo', 1] }, mimi19: 1 }, { ...N0, mimi19: 1, dama19: ['a0', 'a1'] }, { ...N0, open18: 1 }, { ...N0, oto19: { a0: ['utsu', 1] }, mimi19: 1 }];
const KS = [K0, { ...K0, kemu19: ['a1', 'a2'] }, { ...K0, kemu19: ['a1', 'e0'] }, { ...K0, iro19: 'shiro' }, { ...K0, iro19: 'aka', nera19: 'a0', kemu19: ['a1', 'a2'] }, { ...K0, iro19: 'aka', nera19: 'a1', kemu19: ['a0', 'a2'] }, { ...K0, iro19: 'aka', nera19: 'a1', kemu19: ['a0', 'a2'], aogu19: { a2: 'a1' } }, { ...K0, iro19: 'aka', nera19: 'a0' }, { ...K0, iro19: 'aka', nera19: 'a1' }, { ...K0, open18: 1, kemu19: ['e0', 'e0'] }, { ...K0, iro19: 'aka', nera19: 'a0', kemu19: ['a1', 'a2'], aogu19: { a1: 'a0' } }];
test('がめん: どの 番にも 一行が 出る（48字まで）・札と 知らせは 16字まで・あおぐ 相手の まど・姿の 絵', () => {
  const me = { id: 'a0', name: 'ゆうた', alive: true, abilities: [] }, al = [me, { id: 'a1', name: 'さくらこひめ', alive: true }, { id: 'a2', name: 'ノクト', alive: true }, { id: 'a3', name: 'ハルカ', alive: false }], sent = [], who = new Map(al.map((a) => [a.id, a])), menus = []; let foe = N0;
  const sc = { allies: () => al, myActor: me, send: (m) => sent.push(m), c: who, enemies: () => [foe], info() {}, openCommand() {}, showMenu(items, pick, back, title, hover, start) { this.menu = { idx: start }; menus.push({ items, pick, title, start }); } }, see = (o) => { foe = o; return c18CmdItems(sc, me); };
  for (const x of [...NS, ...KS]) { const r = see(x), m = c18Mark(x, sc); assert.ok(r.info && [...r.info].length <= 48 && !r.info.includes('\n'), `${r.info}`); assert.ok(m && [...m.text].length <= 16, m?.text); }
  for (const x of NS) { const [i] = see(x).items; assert.ok(i.value === C19_DAMARU && i.disabled === (!x.mimi19 && !x.oto19.a0)); assert.equal(c18Urgent(sc, me), !!x.mimi19 && !!x.oto19.a0); }
  for (const x of KS) { const [i] = see(x).items; assert.ok(i.value === C19_AOGU && i.disabled === !!x.open18); assert.equal(c18Urgent(sc, me), x.iro19 === 'aka' && !x.kemu19.includes(x.nera19) && !Object.keys(x.aogu19).length); }
  assert.match(see(N0).info, /同じ事を続けると、強くなる。重なった分だけ、返る。/); assert.match(see(KS[1]).info, /けむりは、二つだけ。包まれた人は、当たらないが、弱い。/); assert.match(see(KS[5]).info, /さくらこひめが、ねらわれている/);
  see(N0); c8rCmdPick(sc, me, C19_DAMARU); assert.deepEqual(sent.at(-1), { type: 'ability', id: DAMARU });
  for (const x of KS) for (const i of targets19(x, sc)) assert.ok([...i.info].length <= 48 && !(i.value.target === 'a3'), i.info);
  see(KS[5]); c8rCmdPick(sc, me, C19_AOGU); let q = menus.at(-1); assert.ok(q.title === 'だれへあおぐ？' && q.items.length === 4 && q.start === 1 && q.items[0].disabled && q.items[2].disabled && !q.items[1].disabled); q.pick(q.items[1]); assert.deepEqual(sent.at(-1), { type: 'ability', id: AOGU, target: 'a1' });
  see(KS[2]); c8rCmdPick(sc, me, C19_AOGU); q = menus.at(-1); assert.equal(q.start, 3); q.pick(q.items[3]); assert.deepEqual(sent.at(-1), { type: 'ability', id: AOGUB });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C18_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { c: who, allies: () => al, myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, info() {} }; refresh18(s2, N0); assert.ok(!refresh18(s2, N0) && refresh18(s2, NS[4]) && open === 1);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [['nariyamazu', 'はじめて'], ['kusuburi', '']].map(([kind]) => ({ c18Down: { kind } })).concat([{ c19nHibi: {} }, { c19nWare: {} }, { c19nKaeru: { n: 1 } }, { c19nKaeru: { n: 3 } }, { c19nMimi: {} }, { c19kSeki: {} }, { c19kHaze: { hit: 1 } }, { c19kFast: {} }, { c19kSuu: {} }, { c19kAka: {} }]);
  for (const ev of evs) c18Present(scene, ev);
  assert.equal(out.length, evs.length); assert.equal(new Set(out).size, out.length); for (const t of out) assert.ok([...t].length <= 16, t);
  const sp = (x) => monState(x, () => true)?.sp || x.species, un = (x) => sp(x).split('~')[1] || '';
  assert.deepEqual([N0, NS[4], NS[8], { ...N0, fast18: 1 }, { ...NS[4], fast18: 1 }, { ...NS[8], fast18: 1 }, { ...N0, down18: 1 }].map(un), ['', 'mimi', 'hibi', 'ware', 'waremimi', 'warehibi', 'tome']);
  assert.deepEqual([K0, KS[4], KS[3], KS[9], { ...K0, fast18: 1 }, { ...KS[4], fast18: 1 }, { ...KS[3], fast18: 1 }, { ...KS[9], fast18: 1 }, { ...K0, down18: 1 }].map(un), ['', 'aka', 'shiro', 'seki', 'oki', 'okiaka', 'okishiro', 'okiseki', 'tome']); assert.ok(POSES19B.kusuburi.length === 8 && POSES19B.nariyamazu.length === 6 && KIT19B.nariyamazu);
});

test('技の 絵（主役・小物・景色が そろう）・文字', () => {
  const mine = [DAMARU, AOGU, AOGUB]; for (const a of Object.keys(C19B_ABILITIES)) assert.ok(m21Def(a) && (mine.includes(a) || foeDef(a, false)), a);
  assert.equal(m21Ids().length, Object.keys(C19B_ABILITIES).length);
  for (const a of m21Ids()) { const d = m21Def(a); assert.ok(MONSTERS[M21_STAR[a][0]] && BG[d.row.bg] && d.row.len <= 1700 && d.row.h >= 300 && d.row.h <= 800, `${a} ${d.row.bg} ${d.row.len} ${d.row.h}`); }
  for (const f of ['skfx-m21', '../battle-c19b']) { const src = readFileSync(new URL(`../public/js/client/render/${f}.js`, import.meta.url), 'utf8'); for (const [, n] of src.matchAll(/'(m21[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n); }
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints'].map((k) => `shared/data/${k}-c19b.js`), 'shared/battle-c19b.js', 'client/battle-c19b.js', 'client/render/skfx-m21.js', 'client/render/skfx-m21-mons.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname).filter((x) => x.kind !== 'kana'); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 13分 いない', { skip: !!process.env.NO_POWER }, () => {
  for (const boss of ['nari', 'kusu']) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'know']]) {
    const l = [0, 1, 2, 3, 4, 5].map((i) => ch18Run(boss, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.some((r) => r.outcome === 'win') && l.every((r) => r.seconds <= 780), `${boss} ${party} ${mode} ${l.map((r) => `${r.outcome} ${Math.round(r.seconds)}`)}`);
  }
});
