// 第4部 第2章 第1幕「食べ物の国」B班（戦いと 品）のテスト（docs/plan-part4.md の 11-3・11-4・さいごの 実装メモ）
// 名前の 約束・ふつうの 魔物 6しゅ・つまみぐい 3きょうだい（パンを 食べる 前ぶれ・止める・にげる）・みどりの グリンチョ（ごちそうを 投げる
// 前ぶれ・身を 守ると へる・すわりこむ）・オート（前ぶれの 子を ねらう・前ぶれの 間は 身を 守る）・人数合わせ・強さ（物さしの 4人）・
// 1回の 攻撃・品（店・グリンチョのごちそう袋・ごほうび）・ヒント・もとの 作品の 言葉を 使わない・絵・背景・えんしゅつ・文字
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle, dmgKFor } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { monsterDrops, MAT_DROPS } from '../public/js/shared/data/loot.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { isPart3 } from '../public/js/shared/data/era-r110.js';
import { REGION_NAMES } from '../public/js/shared/data/rare-loot.js';
import { mechBoss } from '../public/js/shared/ai.js';
import { C13A_BATTLE_B, C13A_TABLE_B, C13A_BG_B, C13A_TRACKS_B, C13A_LV_B, C13A_SHOWMON_B } from '../public/js/shared/data/c13a-names-b.js';
import {
  C13A_MINIONS, C13A_RECOLOR_BASE, C13A_RECOLOR_SCALE, C13A_SNACKS, C13A_SNACK_BASE, C13A_SNACK_SCALE, C13A_PACK, C13A_GRINCHO, C13A_GRINCHO_SIT,
  C13A_MEDAL, C13A_MAT_DROPS, MONSTERS_C13A,
} from '../public/js/shared/data/monsters-c13a.js';
import { C13A_ABILITIES, REACH, EAT, LIFT, THROW } from '../public/js/shared/data/abilities-c13a.js';
import { FIXED_C13A, ZONE_BG_C13A, C13A_ZONES } from '../public/js/shared/data/encounters-c13a.js';
import { FRIENDS_C13A } from '../public/js/shared/data/companions-c13a.js';
import { ITEMS_C13A, FEAST_SACK, C13A_FX_MATS, C13A_TOWN_ARMS, C13A_TOWN_TOOLS, C13A_SHOP_RANK } from '../public/js/shared/data/items-c13a.js';
import { C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS } from '../public/js/shared/data/items-c12c.js';
import { C13A_BOSS_HINTS, C13A_HINT_WHO } from '../public/js/shared/data/boss-hints-c13a.js';
import {
  c13aConf, c13aTurnStart, c13aAfter, c13aEffect, c13aPub, c13aTell, c13aPlan, snacksOf, snacksUp, reacherOf, grinchoOf, feastWarn, guardedNow, knowTarget,
} from '../public/js/shared/battle-c13a.js';
import { ch9Run, ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH13_IDS, CH13A_LV, ch13Ready } from '../tools/sim-ch13.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC13aFx } from '../public/js/client/render/battlefx-c13a.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C13A_BG } from '../public/js/client/render/c13a-bg.js';
import { C13A_SCREEN_ANIMS, C13A_ALLY_FX, C13A_SFX, c13aSprite, c13aArtOf, SIT_ART } from '../public/js/client/battle-c13a.js';
import { CH4_ALLY_FX } from '../public/js/client/battle-ch4.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...ORDER_FLAGS.c13a.grincho].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C13A_BATTLE_B.grincho, kinds = ['player', 'player', 'player', 'player'], seed = 3 } = {}) {
  const key = Object.keys(CH13_IDS).find((k) => CH13_IDS[k] === id);
  const four = ch9Party(key, CH13A_LV[key], 'shop');
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
// 敵の 番の はじめ（telegraph を けしながら 1回）
function turn(b, c) {
  const ev = ev0();
  c.telegraph = null;
  c13aTurnStart(b, c, ev, false);
  return ev;
}
const use = (b, c, id) => {
  const ev = ev0();
  c.telegraph = null;
  c13aEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev);
  return ev;
};
// グリンチョの 前ぶれ（ごちそうを 抱えあげる）まで すすめて、その 技を 使う
function doLift(b) {
  const g = grinchoOf(b);
  for (let i = 0; i < 10 && g.telegraph !== LIFT; i++) turn(b, g);
  assert.equal(g.telegraph, LIFT, '前ぶれの 番');
  return use(b, g, LIFT);
}
// 3きょうだいの 前ぶれ（パンに 手を のばす）まで すすめる（その 子を かえす）
function doReach(b, who = snacksUp(b)[0]) {
  who.hp = Math.floor(who.maxHp * 0.5);
  for (let i = 0; i < 10 && who.telegraph !== REACH; i++) turn(b, who);
  assert.equal(who.telegraph, REACH, '前ぶれの 番');
  use(b, who, REACH);
  return who;
}

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c13a_snack・c13a_grincho）・出現表の id（t13a_road・t13a_store・t13a_cave）・中み・背景・曲・Lv・にげられない・フィールドの 絵', () => {
  assert.deepEqual(C13A_BATTLE_B, { snack: 'c13a_snack', grincho: 'c13a_grincho' });
  assert.deepEqual(C13A_TABLE_B, { road: 't13a_road', store: 't13a_store', cave: 't13a_cave' });
  assert.deepEqual(groupOf(C13A_BATTLE_B.snack), C13A_SNACKS);
  assert.deepEqual(groupOf(C13A_BATTLE_B.grincho), [C13A_GRINCHO]);
  for (const id of Object.values(C13A_BATTLE_B)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C13A[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C13A[C13A_BATTLE_B.snack].bg, C13A_BG_B.store);
  assert.equal(FIXED_C13A[C13A_BATTLE_B.grincho].bg, C13A_BG_B.cave);
  assert.deepEqual(C13A_TRACKS_B, { snack: 'c13_nibble', grincho: 'c13_grincho' });
  assert.equal(FIXED_C13A[C13A_BATTLE_B.snack].bgm, C13A_TRACKS_B.snack);
  assert.equal(FIXED_C13A[C13A_BATTLE_B.grincho].bgm, C13A_TRACKS_B.grincho);
  assert.deepEqual(CH13A_LV, { snack: 138, grincho: 139 });
  assert.equal(C13A_LV_B.snack, 138);
  assert.equal(C13A_LV_B.grincho, 139);
  for (const sp of C13A_SNACKS) assert.equal(MONSTERS[sp].lv, 138, sp);
  assert.equal(MONSTERS[C13A_GRINCHO].lv, 139);
  assert.ok(['snack', 'grincho'].every(ch13Ready));
  assert.ok([...C13A_SNACKS, C13A_GRINCHO].every(isPart3), '第4部の ボス戦は 時代の 倍率を かけない');
  // フィールドの 絵（A班の showMon）・すわりこんだ すがたは 数えない 形（図鑑・魔物の 数に 出ない）
  assert.deepEqual(C13A_SHOWMON_B, { grincho: C13A_GRINCHO, sit: C13A_GRINCHO_SIT, snack: C13A_SNACKS });
  assert.ok(MONSTERS[C13A_GRINCHO_SIT] && !Object.keys(MONSTERS).includes(C13A_GRINCHO_SIT) && !MONSTERS_C13A[C13A_GRINCHO_SIT]);
  for (const sp of Object.values(C13A_SHOWMON_B).flat()) assert.ok(MONSTER_ART[sp], `${sp}: フィールドの 絵`);
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv137〜139・どれも 仲間に なる（系統配合の 子には ならない）・ランク F〜C・素材・技・色がえの 絵・出現表（道 2・食料庫 2・森の 洞窟 2）', () => {
  assert.equal(C13A_MINIONS.length, 6);
  for (const sp of C13A_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 137 && m.lv <= 139, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C13A[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C13A_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C13A_RECOLOR_BASE[sp];
    const k = C13A_RECOLOR_SCALE[sp] || 1;
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && MONSTER_ART[sp].draw === MONSTER_ART[base].draw, `${sp} は ${base} の 色がえ`);
    assert.deepEqual(MONSTER_ART[sp].size, MONSTER_ART[base].size.map((v) => Math.round(v * k)), `${sp}: 大きさ`);
    assert.ok(Math.max(...MONSTER_ART[sp].size) <= 70, `${sp}: ふつうの 魔物の 大きさ`);
  }
  // ランクは いろいろ（F・E・D・C が そろう。B〜S は いない）
  const ranks = new Set(C13A_MINIONS.map((sp) => MONSTER_RANKS[sp]));
  assert.deepEqual([...ranks].sort(), ['C', 'D', 'E', 'F']);
  // 出現表: この 幕の 魔物だけ・背景
  assert.deepEqual(C13A_ZONES, ['t13a_road', 't13a_store', 't13a_cave']);
  const inTable = (t) => [...new Set(ENCOUNTER_TABLES[t].flatMap((e) => e.group.map(([sp]) => sp)))].sort();
  assert.deepEqual(inTable('t13a_road'), ['c13a_bird', 'c13a_potato']);
  assert.deepEqual(inTable('t13a_store'), ['c13a_jam', 'c13a_rat']);
  assert.deepEqual(inTable('t13a_cave'), ['c13a_box', 'c13a_mush']);
  assert.deepEqual(ZONE_BG_C13A, { t13a_road: 'c13a_road', t13a_store: 'c13a_store', t13a_cave: 'c13a_cave' });
  for (const [z, bg] of Object.entries(ZONE_BG_C13A)) assert.equal(ZONE_BG[z], bg);
});

// ───────────── つまみぐい 3きょうだい ─────────────
test('3きょうだい: 3びき・しくみの ある ボス・スピカ・eat.first 回 動くと HP の へった 子が パンに 手を のばす（攻撃 しない・つぎの 番まで 長い）→ つぎの 番に 食べて 回復', () => {
  const b = battle({ id: C13A_BATTLE_B.snack });
  const st = b.c13a;
  assert.equal(st.kind, 'snack');
  assert.deepEqual(snacksOf(b).map((e) => e.species), C13A_SNACKS);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c13aTell(b), 'snack');
  const [pack, mog] = snacksOf(b);
  const cf = c13aConf(C13A_PACK, b);
  // HP が へって いない 子は 手を のばさない
  for (let i = 0; i < cf.eat.first + 3; i++) turn(b, pack);
  assert.ok(!pack.telegraph && !st.reach, '元気な 子は 手を のばさない');
  // HP の へった 子が 手を のばす
  mog.hp = Math.floor(mog.maxHp * 0.5);
  turn(b, mog);
  assert.equal(mog.telegraph, REACH, 'つぎは 前ぶれ');
  const ev = use(b, mog, REACH);
  assert.equal(reacherOf(b), mog);
  assert.ok(ev.c13aReach && ev.warn && ev.atbAfter < 0, '前ぶれ・つぎの 番まで 長い');
  assert.match(lines(ev), /パンの山に、手を伸ばした/);
  assert.equal(c13aTell(b), 'reach');
  assert.equal(c13aPub(mog).reach13a, 1);
  assert.equal(c13aPub(pack).reach13a, 0);
  // ほかの 子は 手を のばさない（1ぴき ずつ）
  turn(b, pack);
  assert.notEqual(pack.telegraph, REACH);
  // つぎの 番: パンを 食べる
  const hp0 = mog.hp;
  turn(b, mog);
  assert.equal(mog.telegraph, EAT);
  const ev2 = use(b, mog, EAT);
  assert.equal(mog.hp, hp0 + Math.round(mog.maxHp * cf.eat.heal), 'HP 回復');
  assert.ok(!st.reach && st.eats === 1 && ev2.c13aEat);
  assert.match(lines(ev2), /むしゃむしゃと食べた/);
  assert.equal(c13aTell(b), 'snack');
});

test('3きょうだい: 前ぶれの 間に その 子に 攻撃を 当てると 食べるのを 止める（止めた 文・つぎの 番は ふつう）・ほかの 子に 当てても 止まらない', () => {
  const b = battle({ id: C13A_BATTLE_B.snack, seed: 7 });
  const st = b.c13a;
  const who = doReach(b);
  const other = snacksUp(b).find((e) => e !== who);
  const hero = b.allies[0];
  b.damage(hero, other, 10, ev0(), { element: 'phys' });
  assert.equal(st.reach, who.id, 'ほかの 子に 当てても 止まらない');
  const ev = ev0();
  b.damage(hero, who, 10, ev, { element: 'phys' });
  assert.ok(!st.reach && st.stops === 1 && ev.c13aStop && ev.warn);
  assert.match(lines(ev), /パンを落とした/);
  assert.match(lines(ev), /食べるのを止めた/);
  assert.equal(c13aTell(b), 'snack');
  // つぎの 番は ふつう（食べない）
  const hp0 = who.hp;
  turn(b, who);
  assert.notEqual(who.telegraph, EAT);
  assert.equal(who.hp, hp0);
});

test('3きょうだい: たおれない（HP 1 で にげる）・手を のばした 子が にげると 前ぶれも 消える・3びき そろって にげると 勝ち', () => {
  const b = battle({ id: C13A_BATTLE_B.snack, seed: 5 });
  const st = b.c13a;
  const hero = b.allies[0];
  const who = doReach(b);
  const order = [who, ...snacksUp(b).filter((e) => e !== who)];
  for (const [i, t] of order.entries()) {
    const ev = ev0();
    b.damage(hero, t, t.hp + 100, ev, { element: 'phys' });
    assert.ok(t.hp === 1 && t.c13s.out, 'HP 1');
    c13aAfter(b, hero, ev);
    assert.ok(!t.alive, 'にげた');
    assert.ok(b.killed.includes(t.species), 'たおした 数に 入る（経験値・メダル）');
    if (i === 0) assert.equal(st.reach, null, '前ぶれも 消える');
    if (i < 2) {
      assert.ok(!b.pendingEnd && ev.c13aOut?.left === 2 - i);
      assert.match(lines(ev), /にげていった/);
    } else {
      assert.equal(b.pendingEnd?.outcome, 'win');
      assert.equal(ev.c13aDown?.kind, 'snack');
      assert.match(lines(ev), /パンは、ぶじだった/);
    }
  }
  assert.equal(snacksUp(b).length, 0);
  assert.equal(c13aTell(b), null);
});

// ───────────── グリンチョ ─────────────
test('グリンチョ: 1体・しくみの ある ボス・スピカ・feast.first 回 動くと 前ぶれ（ごちそうを 抱えあげる・攻撃 しない・つぎの 番まで 長い）→ つぎの 番に 投げる（みんな）', () => {
  const b = battle();
  const st = b.c13a;
  assert.equal(st.kind, 'grincho');
  const g = grinchoOf(b);
  assert.ok(g && g.species === C13A_GRINCHO && b.enemies.length === 1);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c13aTell(b), 'grincho');
  const cf = c13aConf(C13A_GRINCHO, b);
  for (let i = 0; i < cf.feast.first; i++) {
    turn(b, g);
    assert.ok(!g.telegraph, 'ふつうの 番');
  }
  turn(b, g);
  assert.equal(g.telegraph, LIFT, 'つぎは 前ぶれ');
  const ev = use(b, g, LIFT);
  assert.ok(st.warn && feastWarn(b) && ev.c13aLift && ev.warn);
  assert.match(lines(ev), /ごちそうの山を、全部抱えあげた/);
  assert.ok(ev.atbAfter <= -cf.feast.wait, 'つぎの 番まで 長い（身を 守る ための 間）');
  assert.equal(c13aTell(b), 'feast');
  assert.equal(c13aPub(g).lift13a, 1);
  // 絵: 抱えあげた すがた（コマ 2・3）
  assert.deepEqual(c13aArtOf({ species: C13A_GRINCHO, alive: true, lift13a: 1 }, 1), { sp: C13A_GRINCHO, frame: 3 });
  // つぎの 番: 投げる（みんなに 当たる）
  turn(b, g);
  assert.equal(g.telegraph, THROW);
  const hp0 = b.allies.map((a) => a.hp);
  const ev2 = use(b, g, THROW);
  assert.ok(b.allies.every((a, i) => a.hp < hp0[i]), 'みんなに 当たる');
  assert.ok(!st.warn && st.throws === 1 && ev2.c13aThrow && ev2.c13aThrow.n === 4);
  assert.match(lines(ev2), /ドドーンと投げつけた/);
  assert.equal(c13aTell(b), 'grincho');
  // その つぎは ふつうの 番（feast.every 回 あと また 前ぶれ）
  turn(b, g);
  assert.ok(!g.telegraph);
});

test('グリンチョ: 前ぶれの 間に 防御・守りの 技（みんなの 守り・かばう）を した 人は 投げる ダメージが 大きく へる・前ぶれの 時に もう 身を 守って いた 人も 入る', () => {
  // 守る 人と 守らない 人の ダメージを くらべる（同じ たね・同じ 人）
  const dmgOf = (guardFn, seed = 11) => {
    const b = battle({ seed });
    for (const a of b.allies) a.defending = false;
    doLift(b);
    guardFn(b);
    const g = grinchoOf(b);
    turn(b, g);
    const hp0 = b.allies.map((a) => a.hp);
    const ev = use(b, g, THROW);
    return { b, ev, lost: b.allies.map((a, i) => hp0[i] - a.hp) };
  };
  const none = dmgOf(() => {});
  assert.deepEqual(none.ev.c13aThrow.kept, []);
  // 防御（前ぶれの 間に えらぶ … 本物の 入り口 command）
  const def = dmgOf((b) => {
    const a = b.allies[0];
    a.ready = true;
    assert.ok(b.command(a.id, { type: 'defend' }, a.controller).ok);
    assert.ok(guardedNow(b, a) && b.c13a.guard.includes(a.id), '守った 人を おぼえる');
  });
  assert.ok(def.lost[0] < none.lost[0] * 0.35, `防御で 大きく へる: ${def.lost[0]} / ${none.lost[0]}`);
  assert.deepEqual(def.ev.c13aThrow.kept, [def.b.allies[0].id]);
  assert.match(lines(def.ev), /身を守って、ごちそうを受け止めた/);
  // 守りの 技（みんなの 守りを 上げる スクルト … みんな 守れる）
  const all = dmgOf((b) => {
    const a = b.allies[0];
    c13aAfter(b, a, ev0(), { type: 'ability', id: 'sukuruto' });
    assert.equal(b.c13a.guard.length, 4);
  });
  for (let i = 0; i < 4; i++) assert.ok(all.lost[i] < none.lost[i] * 0.5, `スクルト ${i}: ${all.lost[i]} / ${none.lost[i]}`);
  // かばう（自分と かばった 人）
  const b = battle({ seed: 12 });
  doLift(b);
  c13aAfter(b, b.allies[1], ev0(), { type: 'ability', id: 'kabau', target: b.allies[2].id });
  assert.deepEqual(b.c13a.guard.sort(), [b.allies[1].id, b.allies[2].id].sort());
  // 攻撃や 回復は 守りに ならない
  c13aAfter(b, b.allies[3], ev0(), { type: 'attack', target: grinchoOf(b).id });
  c13aAfter(b, b.allies[3], ev0(), { type: 'ability', id: 'behomara' });
  assert.ok(!b.c13a.guard.includes(b.allies[3].id));
  // 前ぶれの 前から 身を 守って いた 人は 入る
  const b2 = battle({ seed: 13 });
  b2.allies[3].defending = true;
  doLift(b2);
  assert.ok(b2.c13a.guard.includes(b2.allies[3].id));
  // 前ぶれで ない 時の 防御は おぼえない
  const b3 = battle({ seed: 14 });
  c13aAfter(b3, b3.allies[0], ev0(), { type: 'defend' });
  assert.deepEqual(b3.c13a.guard, []);
});

test('グリンチョ: HP 1 に なると すわりこんで なく（たおさない・勝ち）・すわりこんだ え（消えない）', () => {
  const b = battle({ seed: 9 });
  const g = grinchoOf(b);
  const hero = b.allies[0];
  const ev = ev0();
  b.damage(hero, g, g.hp + 999, ev, { element: 'phys' });
  assert.ok(g.alive && g.hp === 1, 'たおれない');
  assert.equal(b.pendingEnd?.outcome, 'win');
  assert.equal(ev.c13aDown?.kind, 'grincho');
  assert.match(lines(ev), /座りこんだ/);
  assert.match(lines(ev), /ないてしまった/);
  assert.ok(b.killed.includes(C13A_GRINCHO), '経験値・メダル');
  assert.equal(c13aPub(g).sit13a, 1);
  assert.equal(c13aTell(b), null);
  const c = { species: C13A_GRINCHO, alive: true, sit13a: 1 };
  assert.deepEqual(c13aArtOf(c, 0), { sp: C13A_GRINCHO_SIT, frame: 0 });
  assert.equal(c.dead, -1, '消えない');
  assert.equal(SIT_ART, C13A_GRINCHO_SIT);
});

// ───────────── オート ─────────────
test('オート（グリンチョ）: 前ぶれの 間は 完全オートの 人・自動の 仲間も 身を 守る（1回 守ったら ふつう）・回復は HP の へった 仲間が いる 時だけ・知って いる 人は みんなの 守りの 技', () => {
  const b = battle({ kinds: ['player', 'support', 'monster', 'player'], seed: 21 });
  const atk = (bb, c) => ({ type: 'attack', target: grinchoOf(bb).id });
  const a = b.allies[0];
  assert.equal(c13aPlan(b, a, atk, null), null, 'ふだんは ふつう');
  doLift(b);
  for (const x of b.allies) assert.deepEqual(c13aPlan(b, x, atk, null), { type: 'defend' }, `${x.kind}: 身を 守る`);
  b.c13a.guard.push(a.id);
  assert.equal(c13aPlan(b, a, atk, null), null, '守った あとは ふつう');
  // 回復
  const heal = 'behomara';
  const healCmd = { type: 'ability', id: heal };
  const x1 = b.allies[1];
  for (const x of b.allies) x.hp = x.maxHp;
  assert.deepEqual(c13aPlan(b, x1, () => healCmd, null), { type: 'defend' }, 'みんな 元気なら 回復より 防御');
  b.allies[2].hp = Math.floor(b.allies[2].maxHp * 0.2);
  assert.deepEqual(c13aPlan(b, x1, () => healCmd, null), healCmd, 'HP の へった 仲間が いる 時の 回復は そのまま');
  // 知って いる 人: みんなの 守りを 上げる 技（スクルト）が あれば それ
  const k = battle({ seed: 22 });
  doLift(k);
  const p = k.allies.find((x) => x.abilities.includes('sukuruto'));
  assert.ok(p, 'スクルトを 覚えた 人が いる');
  p.knows9 = 'know';
  assert.deepEqual(c13aPlan(k, p, atk, null), { type: 'ability', id: 'sukuruto' });
  // ほかの 戦いでは undefined
  const o = new Battle({ rng: makeRng(1), allies: [{ char: structuredClone(ch9Party('grincho', 139, 'shop')[0]), kind: 'player', controller: 'p', auto: true }], enemies: ['pururin'] });
  assert.equal(c13aPlan(o, o.allies[0], atk, null), undefined);
});

test('オート（3きょうだい）: 前ぶれの 間は だれでも 手を のばした 子を ねらう（回復は そのまま）・ふだん 知って いる 人は HP の 少ない 子', () => {
  const b = battle({ id: C13A_BATTLE_B.snack, kinds: ['player', 'support', 'monster', 'player'], seed: 23 });
  const [s0, s1, s2] = snacksOf(b);
  const a = b.allies[0];
  const atk0 = () => ({ type: 'attack', target: s0.id });
  assert.equal(c13aPlan(b, a, atk0, null), null, 'ふだんは ふつう');
  a.knows9 = 'know';
  s2.hp = 50;
  assert.equal(knowTarget(b), s2);
  assert.deepEqual(c13aPlan(b, a, atk0, null), { type: 'attack', target: s2.id }, '知って いる 人は HP の 少ない 子');
  a.knows9 = undefined;
  s2.hp = s2.maxHp;
  const who = doReach(b, s1);
  for (const x of b.allies) assert.deepEqual(c13aPlan(b, x, atk0, null), { type: 'attack', target: who.id }, `${x.kind}: 手を のばした 子を ねらう`);
  const best = { type: 'ability', id: 'x', target: who.id };
  assert.deepEqual(c13aPlan(b, a, () => ({ type: 'defend' }), () => best), best, '守るより いちばん ダメージの 大きい 技');
  const healCmd = { type: 'ability', id: 'hoimi', target: a.id };
  b.allies[1].hp = Math.floor(b.allies[1].maxHp * 0.2);
  assert.deepEqual(c13aPlan(b, a, () => healCmd, null), healCmd, 'HP の へった 仲間の 回復は そのまま');
  assert.equal(knowTarget(b), who);
});

// ───────────── 人数合わせ ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい', () => {
  for (const sp of [...C13A_SNACKS, C13A_GRINCHO]) {
    const m = MONSTERS[sp];
    const t = m.c13a;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
    const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  assert.ok(grinchoOf(battle({ kinds: ['player'] })).maxHp < grinchoOf(battle()).maxHp);
  const five = battle({ id: C13A_BATTLE_B.snack, kinds: ['player', 'player', 'player', 'player', 'player'] });
  assert.ok(snacksOf(five)[0].maxHp > snacksOf(battle({ id: C13A_BATTLE_B.snack }))[0].maxHp);
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（店の いちばん よい 品・知って いる 人・2秒）で 勝てる 時も 負ける 時も ある・勝った 時の 平均 3〜8分（tools/sim-ch13.mjs）', { timeout: 900000 }, () => {
  for (const key of ['snack', 'grincho']) {
    const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch9Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4', flags: ORDER_FLAGS.c13a[key], react: 2000, kit: 'shop' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 2 && wins.length <= 8, `${key}: ${wins.length}/8`);
    for (const r of wins) assert.ok(r.seconds <= 660, `${key}: ${r.seconds}秒`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg >= 180 && avg <= 480, `${key}: 勝った 時の 平均 ${Math.round(avg)}秒`);
  }
});

test('強さ: 全員 完全オートでも グリンチョに 勝てる 時が ある（前ぶれの 間は オートも 身を 守る）', { timeout: 900000 }, () => {
  const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch9Run('grincho', LV9.grincho, 'auto', 9090 + i * 7919, { party: 'p4', flags: ORDER_FLAGS.c13a.grincho, react: 2000, kit: 'shop' }));
  const wins = res.filter((r) => r.outcome === 'win').length;
  assert.ok(wins >= 1 && wins <= 7, `完全オート: ${wins}/8`);
  assert.ok(res.reduce((t, r) => t + (r.gAuto || 0), 0) > 0, 'オートで 身を 守った');
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 4わり6分 まで … 会心・弱点 なし・ちょくせつ 攻撃）', () => {
  for (const id of Object.values(C13A_BATTLE_B)) {
    const b0 = battle({ id, seed: 21 });
    for (const e0 of b0.enemies.filter((e) => e.alive)) {
      for (const a of e0.actions) {
        const ab = ABILITIES[a.id];
        if (!ab) continue;
        const eff = ab.effect.type === 'multi' ? ab.effect.parts[0] : ab.effect;
        if (eff.type !== 'phys') continue;
        const hits = [];
        for (let s = 0; s < 30; s++) {
          const bb = battle({ id, seed: 100 + s });
          const c = bb.enemies.find((x) => x.species === e0.species && x.alive);
          const t = bb.allies.find((x) => x.maxHp === Math.min(...bb.allies.map((y) => y.maxHp)));
          const hp0 = t.hp;
          bb.physHit(c, t, { mult: eff.mult, crit: false, acc: 99 }, ev0(), 'phys');
          hits.push((hp0 - t.hp) / t.maxHp);
        }
        const avg = hits.reduce((s, v) => s + v, 0) / hits.length;
        assert.ok(avg <= 0.46, `${e0.species} ${a.id}: ${(avg * 100).toFixed(0)}%`);
      }
    }
  }
});

// ───────────── 品 ─────────────
test('ハーベスタの 店: ランク 17 の まま（水の都と 同じ ならび。新しい 装備は 作らない）・新しい 素材 グリンチョのごちそう袋（鍛冶屋の 効果の わく）', () => {
  assert.deepEqual(C13A_TOWN_ARMS, C12C_CAPITAL_ARMS);
  assert.deepEqual(C13A_TOWN_TOOLS, C12C_CAPITAL_TOOLS);
  assert.equal(C13A_SHOP_RANK, 17);
  assert.ok(C13A_TOWN_ARMS.length && [...C13A_TOWN_ARMS, ...C13A_TOWN_TOOLS].every((id) => ITEMS[id]));
  for (const it of Object.values(ITEMS_C13A)) assert.equal(it.type, 'mat', '装備は 作らない');
  const d = ITEMS[FEAST_SACK];
  assert.ok(d && d === ITEMS_C13A[FEAST_SACK] && d.type === 'mat' && d.sell > 0 && ITEM_KANA[FEAST_SACK] && PART3_LATE_ITEMS.has(FEAST_SACK));
  assert.equal(d.name, 'グリンチョのごちそう袋');
  assert.deepEqual(FX_BY_MAT[FEAST_SACK], C13A_FX_MATS[FEAST_SACK]);
  assert.deepEqual(FX_BY_MAT[FEAST_SACK], { weapon: 'slay_demon', armor: 'hp', plus: 1, n: 1 });
});

test('ボスの ごほうび: お金・素材（グリンチョのごちそう袋）・小さな メダル（1人 1まい）。装備は 落とさない', () => {
  assert.ok(MONSTERS[C13A_GRINCHO].drops.bonus.includes(FEAST_SACK));
  for (const sp of [...C13A_SNACKS, C13A_GRINCHO]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.deepEqual(Object.keys(C13A_MEDAL).sort(), [C13A_PACK, C13A_GRINCHO].sort());
  assert.equal(MONSTERS[C13A_PACK].drops.medal, 'boss_c13a_snack');
  assert.equal(MONSTERS[C13A_GRINCHO].drops.medal, 'boss_c13a_grincho');
  for (const sp of C13A_SNACKS.filter((s) => s !== C13A_PACK)) assert.ok(!MONSTERS[sp].drops.medal, `${sp}: メダルは パック だけ`);
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん・40字 くらいまで', () => {
  for (const id of Object.values(C13A_BATTLE_B)) {
    assert.deepEqual(BOSS_HINTS[id], C13A_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C13A_HINT_WHO);
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
  assert.equal(C13A_HINT_WHO, 'ノクト');
  assert.match(BOSS_HINTS[C13A_BATTLE_B.snack].join(''), /手を伸ばした/);
  assert.match(BOSS_HINTS[C13A_BATTLE_B.grincho].join(''), /身を守る|防御/);
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品・人物の 名前は 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c13a.js', 'shared/data/abilities-c13a.js', 'shared/battle-c13a.js', 'shared/data/boss-hints-c13a.js', 'client/battle-c13a.js', 'shared/data/items-c13a.js', 'shared/data/companions-c13a.js', 'shared/data/encounters-c13a.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  assert.ok(!/グリンチ(?!ョ)/.test(strings) && !/grinch(?!o)/i.test(strings), 'もとの 名前（グリンチ）');
  for (const w of ['Grinch', 'クリスマス', 'フーヴィル', 'フービル', 'シンディ', 'マックス', 'サンタ', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  assert.ok(strings.includes('グリンチョ') && strings.includes('パック') && strings.includes('モグ') && strings.includes('ペロ'));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: グリンチョ（2倍の こまかさ・ごちそうを 抱えあげた すがた）・すわりこんだ すがた・3きょうだい（いたずらゴブリンの 色がえ 3色）・背景 3つ・えんしゅつと 音', () => {
  for (const sp of [C13A_GRINCHO, C13A_GRINCHO_SIT]) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64 && typeof d.draw === 'function', sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
    assert.equal(MONSTERS[sp].artScale, 0.5, `${sp}: 2倍の こまかさ`);
  }
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 4; f++) MONSTER_ART[C13A_GRINCHO].draw(g, f);
  for (let f = 0; f < 2; f++) MONSTER_ART[C13A_GRINCHO_SIT].draw(g, f);
  // 3きょうだい（色が べつ べつ）
  const tints = new Set();
  for (const sp of C13A_SNACKS) {
    const d = MONSTER_ART[sp];
    assert.ok(d?.tint && d.draw === MONSTER_ART[C13A_SNACK_BASE].draw, `${sp}: ゴブリンの 色がえ`);
    assert.deepEqual(d.size, MONSTER_ART[C13A_SNACK_BASE].size.map((v) => Math.round(v * C13A_SNACK_SCALE[sp])), `${sp}: 大きさ`);
    tints.add(d.tint.hueTo);
  }
  assert.equal(tints.size, 3);
  // ふだんは ふつうの え
  assert.equal(c13aSprite({ species: C13A_GRINCHO, alive: true }, 0), null);
  assert.equal(c13aSprite({ species: C13A_PACK, alive: true }, 0), null);
  for (const bg of Object.values(C13A_BG_B)) {
    assert.ok(C13A_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set(Object.values(C13A_ABILITIES).map((a) => a.anim))];
  for (const a of anims) {
    assert.equal(playC13aFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC13aFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C13A_SFX[a], `${a}: 音`);
  }
  for (const a of C13A_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C13A_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
});

test('pub: 3きょうだい・グリンチョの しるし（がめんへ）', () => {
  const s = battle({ id: C13A_BATTLE_B.snack });
  assert.deepEqual(snacksOf(s).map((e) => c13aPub(e)), [
    { c13aKind: 'snack', role13a: 'pack', reach13a: 0, out13a: 0 },
    { c13aKind: 'snack', role13a: 'mog', reach13a: 0, out13a: 0 },
    { c13aKind: 'snack', role13a: 'pero', reach13a: 0, out13a: 0 },
  ]);
  const b = battle();
  const g = grinchoOf(b);
  assert.deepEqual(c13aPub(g), { c13aKind: 'grincho', lift13a: 0, sit13a: 0 });
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/c13a-names-b.js', 'public/js/shared/data/monsters-c13a.js', 'public/js/shared/data/abilities-c13a.js', 'public/js/shared/data/encounters-c13a.js', 'public/js/shared/data/companions-c13a.js', 'public/js/shared/data/items-c13a.js', 'public/js/shared/data/boss-hints-c13a.js', 'public/js/shared/battle-c13a.js', 'public/js/client/battle-c13a.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});
