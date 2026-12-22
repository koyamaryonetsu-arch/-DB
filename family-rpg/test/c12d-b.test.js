// 第4部 第1章 第4幕「みなもとの約束」B班（戦いと 品）のテスト（docs/plan-part4.md の 9-3・9-4・さいごの 実装メモ）
// 名前の 約束・ふつうの 魔物 6しゅ・ポケット団 ふたたび（ロボを こわすと 3人が 出て くる）・水のみ竜 ガブリュウ（水を 飲む 前触れ・
// 止める・ねむる）・オートの ねらい・人数合わせ・強さ（物さしの 4人）・1回の 攻撃・品（みなもとの首飾り・みなもとのしずく・ごほうび）・
// ヒント・もとの 作品の 言葉を 使わない・絵・背景・えんしゅつ・文字・曲
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle, dmgKFor } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { monsterDrops, MAT_DROPS } from '../public/js/shared/data/loot.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { isPart3 } from '../public/js/shared/data/era-r110.js';
import { REGION_NAMES, isShopItem, rareWhereText, starsOf, traitText } from '../public/js/shared/data/rare-loot.js';
import { itemSources, sourceText } from '../public/js/shared/item-sources.js';
import { mechBoss } from '../public/js/shared/ai.js';
import { C12D_BATTLE, C12D_TABLE, C12D_NECKLACE as NECK_FLAG } from '../public/js/shared/maps/c12d-flags.js';
import { C12D_BATTLE_B, C12D_TABLE_B, C12D_BG_B, C12D_TRACKS_B } from '../public/js/shared/maps/c12d-flags.js';
import {
  C12D_MINIONS, C12D_RECOLOR_BASE, C12D_RECOLOR_SCALE, C12D_ROBO, C12D_TRIO, C12D_GABRYU, C12D_GABRYU_SLEEP, C12D_MEDAL, C12D_MAT_DROPS, MONSTERS_C12D,
} from '../public/js/shared/data/monsters-c12d.js';
import { C12D_ABILITIES, LEAN, DRINK, COUGH } from '../public/js/shared/data/abilities-c12d.js';
import { FIXED_C12D, ZONE_BG_C12D, C12D_ZONES } from '../public/js/shared/data/encounters-c12d.js';
import { FRIENDS_C12D } from '../public/js/shared/data/companions-c12d.js';
import { ITEMS_C12D, C12D_NECKLACE, SPRING_DROP, C12D_FX_MATS, C12D_CAPITAL_ARMS, C12D_CAPITAL_TOOLS } from '../public/js/shared/data/items-c12d.js';
import { C12C_CAPITAL_ARMS } from '../public/js/shared/data/items-c12c.js';
import { C12D_BOSS_HINTS, C12D_HINT_WHO } from '../public/js/shared/data/boss-hints-c12d.js';
import {
  c12dConf, c12dTurnStart, c12dAfter, c12dEffect, c12dPub, c12dTell, c12dPlan, roboOf, trioOf, trioUp, gabryuOf, knowTarget, drinkWarn, stopGauge,
} from '../public/js/shared/battle-c12d.js';
import { ch9Run, ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH12_IDS, CH12D_LV, ch12Ready } from '../tools/sim-ch12.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC12dFx } from '../public/js/client/render/battlefx-c12d.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C12D_BG } from '../public/js/client/render/c12d-bg.js';
import { C12D_SCREEN_ANIMS, C12D_ALLY_FX, C12D_SFX, c12dSprite, c12dArtOf, SLEEP_ART } from '../public/js/client/battle-c12d.js';
import { CH4_ALLY_FX } from '../public/js/client/battle-ch4.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...ORDER_FLAGS.c12a.gabryu].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C12D_BATTLE.gabryu, kinds = ['player', 'player', 'player', 'player'], seed = 3 } = {}) {
  const key = Object.keys(CH12_IDS).find((k) => CH12_IDS[k] === id);
  const four = ch9Party(key, CH12D_LV[key], true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
// 本体の 番の はじめ（telegraph を けしながら 1回）
function turn(b, c) {
  const ev = ev0();
  c.telegraph = null;
  c12dTurnStart(b, c, ev, false);
  return ev;
}
// 前触れ（湖に 口を 近づける）まで すすめて、その 技を 使う
function doLean(b) {
  const g = gabryuOf(b);
  for (let i = 0; i < 10 && g.telegraph !== LEAN; i++) turn(b, g);
  assert.equal(g.telegraph, LEAN, '前触れの 番');
  g.telegraph = null;
  const ev = ev0();
  c12dEffect(b, g, ABILITIES[LEAN], ABILITIES[LEAN].effect, ev);
  return ev;
}
// ロボを こわす（HP 1 で 止まる → 行動の あと 3人が 出て くる）
function breakRobo(b) {
  const robo = roboOf(b);
  const hero = b.allies[0];
  const ev = ev0();
  b.damage(hero, robo, robo.hp + 100, ev, { element: 'phys' });
  c12dAfter(b, hero, ev);
  return ev;
}

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c12d_pocket・c12d_gabryu）・出現表の id（t12d_mt・t12d_lake）・A班の flags と 同じ・中み・背景・曲・にげられない', () => {
  assert.deepEqual(C12D_BATTLE_B, { pocket: 'c12d_pocket', gabryu: 'c12d_gabryu' });
  assert.deepEqual(C12D_BATTLE_B, C12D_BATTLE);
  assert.deepEqual(C12D_TABLE_B, { mt: 't12d_mt', lake: 't12d_lake' });
  assert.deepEqual(C12D_TABLE_B, C12D_TABLE);
  assert.equal(NECK_FLAG, C12D_NECKLACE, '首飾りの id は A班と 同じ');
  assert.deepEqual(groupOf(C12D_BATTLE.pocket), [C12D_ROBO]);
  assert.deepEqual(groupOf(C12D_BATTLE.gabryu), [C12D_GABRYU]);
  for (const id of Object.values(C12D_BATTLE)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C12D[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C12D[C12D_BATTLE.pocket].bg, C12D_BG_B.mt);
  assert.equal(FIXED_C12D[C12D_BATTLE.gabryu].bg, C12D_BG_B.lake);
  assert.deepEqual(C12D_TRACKS_B, { pocket: 'c12_pocket', gabryu: 'c12_gabryu' });
  assert.equal(FIXED_C12D[C12D_BATTLE.pocket].bgm, 'c12_pocket');
  assert.equal(FIXED_C12D[C12D_BATTLE.gabryu].bgm, 'c12_gabryu');
  assert.deepEqual(CH12D_LV, { robo: 134, gabryu: 135 });
  assert.equal(MONSTERS[C12D_ROBO].lv, 134);
  assert.equal(MONSTERS[C12D_GABRYU].lv, 135);
  assert.ok(['robo', 'gabryu'].every(ch12Ready));
  assert.ok(isPart3(C12D_ROBO) && isPart3(C12D_GABRYU), '第4部の ボス戦は 時代の 倍率を かけない');
  // 出て くる 3人・ねむった 竜の え は 数えない 形（図鑑・魔物の 数に 出ない）
  for (const sp of [...C12D_TRIO, C12D_GABRYU_SLEEP]) {
    assert.ok(MONSTERS[sp] && !Object.keys(MONSTERS).includes(sp) && !MONSTERS_C12D[sp], sp);
  }
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv133〜135・どれも 仲間に なる（系統配合の 子には ならない）・ランク・素材・技・色がえの 絵・出現表', () => {
  assert.equal(C12D_MINIONS.length, 6);
  for (const sp of C12D_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 133 && m.lv <= 135, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C12D[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C12D_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C12D_RECOLOR_BASE[sp];
    const k = C12D_RECOLOR_SCALE[sp] || 1;
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && MONSTER_ART[sp].draw === MONSTER_ART[base].draw, `${sp} は ${base} の 色がえ`);
    assert.deepEqual(MONSTER_ART[sp].size, MONSTER_ART[base].size.map((v) => Math.round(v * k)), `${sp}: 大きさ`);
    assert.ok(Math.max(...MONSTER_ART[sp].size) <= 70, `${sp}: ふつうの 魔物の 大きさ`);
  }
  const ranks = new Set(C12D_MINIONS.map((sp) => MONSTER_RANKS[sp]));
  assert.ok(ranks.size >= 3 && [...ranks].every((r) => 'FEDC'.includes(r)), [...ranks].join(''));
  // 湖の まわりの 魔物は 雷が よく 効く（水の 魔物）
  for (const sp of ['c12d_slime', 'c12d_crab', 'c12d_fish']) assert.ok(MONSTERS[sp].resist.bolt >= 1.2 && MONSTERS[sp].resist.water < 1, `${sp}: 雷・水`);
  // 出現表: この 幕の 魔物だけ（山の 洞窟 3・湖 3）・背景
  assert.deepEqual(C12D_ZONES, ['t12d_mt', 't12d_lake']);
  const inTable = (t) => new Set(ENCOUNTER_TABLES[t].flatMap((e) => e.group.map(([sp]) => sp)));
  assert.deepEqual([...inTable('t12d_mt')].sort(), ['c12d_bat', 'c12d_golem', 'c12d_mole']);
  assert.deepEqual([...inTable('t12d_lake')].sort(), ['c12d_crab', 'c12d_fish', 'c12d_slime']);
  assert.deepEqual(ZONE_BG_C12D, { t12d_mt: 'c12d_cave', t12d_lake: 'c12d_lake' });
  for (const [z, bg] of Object.entries(ZONE_BG_C12D)) assert.equal(ZONE_BG[z], bg);
});

// ───────────── ポケット団 ふたたび ─────────────
test('ポケット団: はじめは ロボ 1体（中の 3人に 攻撃は とどかない）・しくみの ある ボス・スピカ・ロボを こわすと 3人が 出て くる', () => {
  const b = battle({ id: C12D_BATTLE.pocket });
  const st = b.c12d;
  assert.equal(st.kind, 'pocket');
  const robo = roboOf(b);
  assert.ok(robo && robo.species === C12D_ROBO && b.enemies.length === 1, 'はじめは ロボだけ');
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c12dTell(b), 'robo');
  assert.deepEqual(c12dPub(robo), { c12dKind: 'robo', broke12d: 0 });
  // HP 1 で 止まる（まだ こわれない。行動の あと）
  const hero = b.allies[0];
  const ev = ev0();
  b.damage(hero, robo, robo.hp + 100, ev, { element: 'phys' });
  assert.ok(robo.alive && robo.hp === 1 && robo.c12dBreak, 'HP 1 で 止まる');
  c12dAfter(b, hero, ev);
  assert.ok(!robo.alive && st.broke, 'ロボが こわれた');
  assert.ok(b.killed.includes(C12D_ROBO), 'ロボは たおした 数に 入る（経験値・メダル）');
  const trio = trioOf(b);
  assert.deepEqual(trio.map((e) => e.species), C12D_TRIO, '3人が 出て くる');
  assert.ok(trio.every((e) => e.alive && e.c12dp && !e.c12dp.out));
  assert.equal(ev.joined?.length, 3, 'がめんに 3人が 出る');
  assert.ok(ev.c12dBreak && ev.warn);
  assert.match(lines(ev), /ばらばらにこわれた/);
  assert.match(lines(ev), /飛び出してきた/);
  assert.ok(!b.pendingEnd, 'まだ 勝ちでは ない');
  assert.equal(c12dTell(b), 'pocket');
  assert.deepEqual(c12dPub(trio[0]), { c12dKind: 'pocket', role12d: 'musa', out12d: 0 });
  assert.equal(c12dPub(robo).broke12d, 1);
  // 3人の え は 第1幕の ポケット団と 同じ
  for (const [sp, from] of [['c12d_musa', 'c12a_musa'], ['c12d_koji', 'c12a_koji'], ['c12d_nyanji', 'c12a_nyanji']]) assert.equal(MONSTER_ART[sp], MONSTER_ART[from], sp);
});

test('ポケット団: 3人とも たおれない（HP 1 で 目を 回して 下がる）・3人 そろって 下がると にげて いく（勝ち）', () => {
  const b = battle({ id: C12D_BATTLE.pocket, seed: 5 });
  breakRobo(b);
  const hero = b.allies[0];
  const trio = trioOf(b);
  for (const [i, t] of trio.entries()) {
    const ev = ev0();
    b.damage(hero, t, t.hp + 100, ev, { element: 'phys' });
    assert.ok(t.hp === 1 && t.c12dp.out, 'HP 1');
    c12dAfter(b, hero, ev);
    assert.ok(!t.alive, '下がった');
    assert.ok(b.killed.includes(t.species));
    if (i < 2) {
      assert.ok(!b.pendingEnd && ev.c12dOut?.left === 2 - i);
      assert.match(lines(ev), /目を回して/);
    } else {
      assert.equal(b.pendingEnd?.outcome, 'win');
      assert.equal(ev.c12dDown?.kind, 'pocket');
      assert.match(lines(ev), /にげていった/);
    }
  }
  assert.equal(trioUp(b).length, 0);
  assert.equal(c12dTell(b), null);
});

// ───────────── ガブリュウ ─────────────
test('ガブリュウ: 1体・しくみの ある ボス・スピカ・drink.first 回 動くと 前触れ（湖に 口を 近づける・攻撃 しない・つぎの 番まで 長い）→ つぎの 番に 水を 飲む（HP 回復・攻撃 アップ）', () => {
  const b = battle();
  const st = b.c12d;
  assert.equal(st.kind, 'gabryu');
  const g = gabryuOf(b);
  assert.ok(g && g.species === C12D_GABRYU && b.enemies.length === 1);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c12dTell(b), 'gabryu');
  const cf = c12dConf(C12D_GABRYU, b);
  // drink.first 回は ふつうに 動く
  for (let i = 0; i < cf.drink.first; i++) {
    turn(b, g);
    assert.ok(!g.telegraph, 'ふつうの 番');
  }
  turn(b, g);
  assert.equal(g.telegraph, LEAN, 'つぎは 前触れ');
  g.telegraph = null;
  const ev = ev0();
  c12dEffect(b, g, ABILITIES[LEAN], ABILITIES[LEAN].effect, ev);
  assert.ok(st.warn && drinkWarn(b) && ev.c12dWarn && ev.warn);
  assert.match(lines(ev), /湖の水に、口を近づけた/);
  assert.ok(ev.atbAfter < 0, 'つぎの 番まで 少し 長い（止める ための 間）');
  assert.equal(c12dTell(b), 'drink');
  assert.equal(c12dPub(g).warn12d, 1);
  // 絵: 口を 近づけた すがた（コマ 2・3）
  assert.deepEqual(c12dArtOf({ species: C12D_GABRYU, alive: true, warn12d: 1 }, 1), { sp: C12D_GABRYU, frame: 3 });
  // つぎの 番: 水を 飲む
  g.hp = Math.floor(g.maxHp * 0.5);
  const hp0 = g.hp;
  turn(b, g);
  assert.equal(g.telegraph, DRINK);
  g.telegraph = null;
  const ev2 = ev0();
  c12dEffect(b, g, ABILITIES[DRINK], ABILITIES[DRINK].effect, ev2);
  assert.equal(g.hp, hp0 + Math.round(g.maxHp * cf.drink.heal), 'HP 回復');
  assert.ok(g.dmgRate > (g._atk12d || 1), '攻撃 アップ');
  assert.ok(!st.warn && st.drinks === 1 && ev2.c12dDrink);
  assert.match(lines(ev2), /ごくごくと飲んだ/);
  assert.equal(c12dPub(g).drinkStage, 1);
  // drink.max 回で 攻撃は 止まる
  for (let i = 0; i < cf.drink.max + 1; i++) {
    doLean(b);
    turn(b, g);
    g.telegraph = null;
    c12dEffect(b, g, ABILITIES[DRINK], ABILITIES[DRINK].effect, ev0());
  }
  assert.ok(Math.abs(g.dmgRate - (g._atk12d || 1) * (1 + cf.drink.atkUp * cf.drink.max)) < 1e-9, '上限');
  assert.equal(c12dPub(g).drinkStage, 2);
});

test('ガブリュウ: 前触れの 間に ある 量の ダメージを 当てると 飲むのを 止める（止めた 文・つぎの 番は せきこむ）・少しでは 止まらない', () => {
  const b = battle({ seed: 7 });
  const st = b.c12d;
  const g = gabryuOf(b);
  doLean(b);
  const hero = b.allies[0];
  const need = Math.round(g.maxHp * c12dConf(C12D_GABRYU, b).drink.stop);
  // 少しでは 止まらない
  b.damage(hero, g, Math.floor(need / 3), ev0(), { element: 'phys' });
  assert.ok(st.warn && stopGauge(b) > 0 && stopGauge(b) < 1);
  assert.ok(c12dPub(g).gauge12d > 0, 'ゲージ');
  const ev = ev0();
  b.damage(hero, g, need, ev, { element: 'phys' });
  assert.ok(!st.warn && st.cough && st.stops === 1 && ev.c12dStop);
  assert.match(lines(ev), /飲むのを止めた/);
  assert.equal(c12dTell(b), 'gabryu');
  // つぎの 番は せきこむ（何も しない）
  turn(b, g);
  assert.equal(g.telegraph, COUGH);
  g.telegraph = null;
  const hp0 = g.hp;
  const ev2 = ev0();
  c12dEffect(b, g, ABILITIES[COUGH], ABILITIES[COUGH].effect, ev2);
  assert.match(lines(ev2), /せきこんでいる/);
  assert.equal(g.hp, hp0, '回復 しない');
  assert.equal(st.drinks, 0);
  // その つぎは ふつうの 番
  turn(b, g);
  assert.ok(!g.telegraph);
});

test('ガブリュウ: HP 1 に なると 満足して ねむる（たおさない・勝ち）・ねむった え', () => {
  const b = battle({ seed: 9 });
  const g = gabryuOf(b);
  const hero = b.allies[0];
  const ev = ev0();
  b.damage(hero, g, g.hp + 999, ev, { element: 'phys' });
  assert.ok(g.alive && g.hp === 1, 'たおれない');
  assert.equal(b.pendingEnd?.outcome, 'win');
  assert.equal(ev.c12dDown?.kind, 'gabryu');
  assert.match(lines(ev), /ねむってしまった/);
  assert.ok(b.killed.includes(C12D_GABRYU), '経験値・メダル');
  assert.equal(c12dPub(g).sleep12d, 1);
  assert.equal(c12dTell(b), null);
  const c = { species: C12D_GABRYU, alive: true, sleep12d: 1 };
  assert.deepEqual(c12dArtOf(c, 0), { sp: C12D_GABRYU_SLEEP, frame: 0 });
  assert.equal(c.dead, -1, '消えない');
  assert.equal(SLEEP_ART, C12D_GABRYU_SLEEP);
});

// ───────────── オート ─────────────
test('オートの ねらい: 前触れの 間は 完全オートの 人も 攻撃を 集める（回復は HP の へった 仲間が いる 時だけ）・ポケット団は 知って いる 人が ロボ → HP の 少ない 人', () => {
  const b = battle({ seed: 11 });
  const g = gabryuOf(b);
  const a = b.allies.find((x) => x.abilities.length);
  const defend = () => ({ type: 'defend' });
  assert.equal(c12dPlan(b, a, defend, null), null, 'ふだんは ふつう');
  doLean(b);
  assert.deepEqual(c12dPlan(b, a, defend, null), { type: 'attack', target: g.id }, '前触れの 間は 攻撃に かえる');
  const best = { type: 'ability', id: 'x', target: g.id };
  assert.deepEqual(c12dPlan(b, a, defend, () => best), best, 'いちばん ダメージの 大きい 技');
  const atk = () => ({ type: 'attack', target: g.id });
  assert.deepEqual(c12dPlan(b, a, atk, null), { type: 'attack', target: g.id }, '攻撃は そのまま');
  const heal = Object.keys(ABILITIES).find((id) => ABILITIES[id].effect?.type === 'heal' && ABILITIES[id].target === 'ally');
  const healCmd = { type: 'ability', id: heal, target: a.id };
  for (const x of b.allies) x.hp = x.maxHp;
  assert.deepEqual(c12dPlan(b, a, () => healCmd, null), { type: 'attack', target: g.id }, 'みんな 元気なら 回復より 攻撃');
  b.allies[1].hp = Math.floor(b.allies[1].maxHp * 0.2);
  assert.deepEqual(c12dPlan(b, a, () => healCmd, null), healCmd, 'HP の へった 仲間が いる 時の 回復は そのまま');
  assert.equal(knowTarget(b), g);
  // ポケット団: 知って いる 人は ロボ → 3人の HP の 少ない 人。完全オートは ふつう
  const p = battle({ id: C12D_BATTLE.pocket, seed: 12 });
  const c = p.allies[0];
  const patk = () => ({ type: 'attack', target: 'x' });
  assert.equal(c12dPlan(p, c, patk, null), null);
  c.knows9 = 'know';
  assert.deepEqual(c12dPlan(p, c, patk, null), { type: 'attack', target: roboOf(p).id });
  breakRobo(p);
  const tr = trioOf(p);
  tr[2].hp = 5;
  assert.equal(knowTarget(p), tr[2]);
  assert.deepEqual(c12dPlan(p, c, patk, null), { type: 'attack', target: tr[2].id });
  // ほかの 戦いでは undefined
  const o = new Battle({ rng: makeRng(1), allies: [{ char: structuredClone(ch9Party('gabryu', 135, true)[0]), kind: 'player', controller: 'p', auto: true }], enemies: ['pururin'] });
  assert.equal(c12dPlan(o, o.allies[0], atk, null), undefined);
});

// ───────────── 人数合わせ ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい', () => {
  for (const sp of [C12D_ROBO, ...C12D_TRIO, C12D_GABRYU]) {
    const m = MONSTERS[sp];
    const t = m.c12d;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
    const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  assert.ok(gabryuOf(battle({ kinds: ['player'] })).maxHp < gabryuOf(battle()).maxHp);
  assert.ok(roboOf(battle({ id: C12D_BATTLE.pocket, kinds: ['player', 'player', 'player', 'player', 'player'] })).maxHp > roboOf(battle({ id: C12D_BATTLE.pocket })).maxHp);
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（その ころの ★の 品・知って いる 人・2秒）で 半分より 多く 勝てる・勝った 時の 平均 3〜8分（tools/sim-ch12.mjs）', { timeout: 900000 }, () => {
  for (const key of ['robo', 'gabryu']) {
    const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch9Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4', flags: ORDER_FLAGS.c12a[key], react: 2000, kit: true }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 5, `${key}: ${wins.length}/8`);
    // 第135回 F5: たまに 長びく（60回で はかると 前の 版でも 780秒を こえる 戦いが 1回。たねの めぐりで ここの 8回に 入った）
    for (const r of wins) assert.ok(r.seconds <= 900, `${key}: ${r.seconds}秒`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg >= 180 && avg <= 480, `${key}: 勝った 時の 平均 ${Math.round(avg)}秒`);
  }
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 4わり6分 まで … 会心・弱点 なし・ちょくせつ 攻撃）', () => {
  const cases = [[C12D_BATTLE.pocket, null], [C12D_BATTLE.pocket, C12D_TRIO], [C12D_BATTLE.gabryu, null]];
  for (const [id, sps] of cases) {
    const mk = (seed) => {
      const b = battle({ id, seed });
      if (sps) breakRobo(b);
      return b;
    };
    const b0 = mk(21);
    for (const e0 of b0.enemies.filter((e) => e.alive)) {
      for (const a of e0.actions) {
        const ab = ABILITIES[a.id];
        if (!ab) continue;
        const eff = ab.effect.type === 'multi' ? ab.effect.parts[0] : ab.effect;
        if (eff.type !== 'phys') continue;
        const hits = [];
        for (let s = 0; s < 30; s++) {
          const bb = mk(100 + s);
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
test('第1章の 大事な 装備「みなもとの首飾り」: アクセサリー・★5・1人 1つ・店の アクセより 少し 上・時の魔物の アクセより 下・水に 強く ない・MPの いずみ・手に 入る 所・店にも ボスにも ない', () => {
  const it = ITEMS[C12D_NECKLACE];
  assert.ok(it && it === ITEMS_C12D[C12D_NECKLACE]);
  assert.equal(it.name, 'みなもとの首飾り');
  assert.ok(it.type === 'acc' && it.rank === 10 && it.rarity === 3 && it.unique && it.src === 'c12d' && it.price === 0 && it.sell > 0);
  assert.equal(starsOf(C12D_NECKLACE), 5);
  assert.ok(!isShopItem(C12D_NECKLACE) && PART3_LATE_ITEMS.has(C12D_NECKLACE) && ITEM_KANA[C12D_NECKLACE]);
  // 強さ: よい 力の 合計
  const bsum = (x) => Object.values(x.bonus || {}).reduce((t, v) => t + Math.max(0, v), 0);
  const shopIds = new Set(Object.values(SHOPS).flatMap((s) => [...(s.items || []), ...(s.more || []).flatMap((m) => m.items || [])]));
  const shopAcc = [...shopIds].filter((id) => ITEMS[id]?.type === 'acc');
  const shopTop = Math.max(...shopAcc.map((id) => bsum(ITEMS[id])));
  assert.ok(shopAcc.length && bsum(it) > shopTop, `店の アクセ（${shopTop}）より 上: ${bsum(it)}`);
  const pastTop = Math.max(...Object.values(ITEMS).filter((x) => x.type === 'acc' && x.src === 'pastboss' && !x.base).map(bsum));
  assert.ok(bsum(it) <= pastTop / 2, `時の魔物の アクセ（${pastTop}）の 半分 まで: ${bsum(it)}`);
  // 効果: MPの いずみ・炎に 少し 強い（水の 力）。水に 強い 装備は 作らない
  assert.ok(it.mpRegen > 0 && !it.resist?.water);
  assert.match(traitText(C12D_NECKLACE), /炎に強い/);
  assert.match(traitText(C12D_NECKLACE), /MP\+2/);
  assert.match(it.desc, /王家/);
  // 手に 入る 所の 文
  assert.equal(rareWhereText(C12D_NECKLACE), '水の国の王からしか手に入らない');
  const src = itemSources(C12D_NECKLACE).map((s) => sourceText(s));
  assert.ok(src.some((t) => t.includes('水の国の王')), src.join('/'));
  // 店・ボス・宝箱には ない（物語で 王が わたす）
  assert.ok(!shopIds.has(C12D_NECKLACE));
  for (const sp of Object.keys(MONSTERS)) assert.ok(!monsterDrops(sp).some((d) => d.item === C12D_NECKLACE), sp);
  // アクセサリーは 鍛えない きまり（items-forge.js の UPGRADE_TYPES。ほかの ★5 の アクセと 同じ）・ガチャの 写しにも ならない
  assert.ok(!Object.keys(ITEMS).some((id) => ITEMS[id].base === C12D_NECKLACE || ITEMS[id].orig === C12D_NECKLACE), '+1〜・写しは ない');
});

test('水の都の 店: ランク 17 の まま（第3幕と 同じ ならび。新しい 装備は 作らない）・新しい 素材 みなもとのしずく（鍛冶屋の 効果の わく）', () => {
  assert.deepEqual(C12D_CAPITAL_ARMS, C12C_CAPITAL_ARMS);
  assert.ok(C12D_CAPITAL_TOOLS.length && C12D_CAPITAL_TOOLS.every((id) => ITEMS[id]));
  for (const [id, it] of Object.entries(ITEMS_C12D)) assert.ok(it.type === 'mat' || id === C12D_NECKLACE, id);
  const d = ITEMS[SPRING_DROP];
  assert.ok(d && d.type === 'mat' && d.sell > 0 && ITEM_KANA[SPRING_DROP] && PART3_LATE_ITEMS.has(SPRING_DROP));
  assert.deepEqual(FX_BY_MAT[SPRING_DROP], C12D_FX_MATS[SPRING_DROP]);
  assert.deepEqual(FX_BY_MAT[SPRING_DROP], { weapon: 'drain', armor: 'regen', plus: 1, n: 1 });
});

test('ボスの ごほうび: お金・素材（みなもとのしずく）・小さな メダル（1人 1まい）。装備は 落とさない・出て くる 3人も 装備なし', () => {
  assert.ok(MONSTERS[C12D_GABRYU].drops.bonus.includes(SPRING_DROP));
  for (const sp of [C12D_ROBO, ...C12D_TRIO, C12D_GABRYU]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.deepEqual(Object.keys(C12D_MEDAL).sort(), [C12D_ROBO, C12D_GABRYU].sort());
  assert.equal(MONSTERS[C12D_ROBO].drops.medal, 'boss_c12d_pocket');
  assert.equal(MONSTERS[C12D_GABRYU].drops.medal, 'boss_c12d_gabryu');
  for (const sp of C12D_TRIO) assert.ok(!MONSTERS[sp].drops.medal, `${sp}: メダルは ロボ だけ`);
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん・40字 くらいまで', () => {
  for (const id of Object.values(C12D_BATTLE)) {
    assert.deepEqual(BOSS_HINTS[id], C12D_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C12D_HINT_WHO);
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
  assert.equal(C12D_HINT_WHO, 'ノクト');
  assert.match(BOSS_HINTS[C12D_BATTLE.pocket].join(''), /ロボ/);
  assert.match(BOSS_HINTS[C12D_BATTLE.gabryu].join(''), /飲む/);
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品の 名前は 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c12d.js', 'shared/data/abilities-c12d.js', 'shared/battle-c12d.js', 'shared/data/boss-hints-c12d.js', 'client/battle-c12d.js', 'shared/data/items-c12d.js', 'shared/data/companions-c12d.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  for (const w of ['ムサシ', 'コジロウ', 'ニャース', 'ロケット団', 'やなかんじ', 'ワイリー', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  assert.ok(strings.includes('ガブリュウ') && strings.includes('ポケットロボ'));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: ポケットロボ・ガブリュウ（2倍の こまかさ・口を 近づけた すがた）・ねむった すがた・背景 2つ・えんしゅつと 音', () => {
  for (const sp of [C12D_ROBO, C12D_GABRYU, C12D_GABRYU_SLEEP]) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64 && typeof d.draw === 'function', sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
    assert.equal(MONSTERS[sp].artScale, 0.5, `${sp}: 2倍の こまかさ`);
  }
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 4; f++) MONSTER_ART[C12D_GABRYU].draw(g, f);
  for (let f = 0; f < 2; f++) for (const sp of [C12D_ROBO, C12D_GABRYU_SLEEP]) MONSTER_ART[sp].draw(g, f);
  // ふだんは ふつうの え
  assert.equal(c12dSprite({ species: C12D_GABRYU, alive: true }, 0), null);
  assert.equal(c12dSprite({ species: C12D_ROBO, alive: true }, 0), null);
  for (const bg of Object.values(C12D_BG_B)) {
    assert.ok(C12D_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set(Object.values(C12D_ABILITIES).map((a) => a.anim))];
  for (const a of anims) {
    assert.equal(playC12dFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC12dFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C12D_SFX[a], `${a}: 音`);
  }
  for (const a of C12D_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C12D_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
});

test('pub: ロボ・3人・ガブリュウの しるし（がめんへ）', () => {
  const p = battle({ id: C12D_BATTLE.pocket });
  assert.deepEqual(c12dPub(roboOf(p)), { c12dKind: 'robo', broke12d: 0 });
  const b = battle();
  const g = gabryuOf(b);
  assert.deepEqual(c12dPub(g), { c12dKind: 'gabryu', warn12d: 0, gauge12d: 0, drinks12d: 0, cough12d: 0, sleep12d: 0, drinkStage: 0 });
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/monsters-c12d.js', 'public/js/shared/data/abilities-c12d.js', 'public/js/shared/data/encounters-c12d.js', 'public/js/shared/data/companions-c12d.js', 'public/js/shared/data/items-c12d.js', 'public/js/shared/data/boss-hints-c12d.js', 'public/js/shared/battle-c12d.js', 'public/js/client/battle-c12d.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});

// ───────────── 曲（F班の client/audio-c12d.js とつなぐ）─────────────
test('曲: ポケット団は c12_pocket・ガブリュウは c12_gabryu（水を 飲んだ 回数 drinkStage で だん 0 → 1 → 2。HP では かわらない）', async () => {
  const { battlePhase } = await import('../public/js/client/audio-scene.js');
  const { C12D_TRACKS } = await import('../public/js/client/audio-c12d.js');
  assert.ok(C12D_TRACKS.c12_gabryu);
  const snap = (b) => b.enemies.map((e) => ({ species: e.species, side: 'enemy', alive: e.alive, boss: e.boss, hp: e.hp, maxHp: e.maxHp, ...c12dPub(e, b) }));
  const b = battle({ seed: 13 });
  const g = gabryuOf(b);
  assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), 0);
  g.hp = Math.floor(g.maxHp * 0.3);
  assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), 0, 'HP では かわらない');
  for (const n of [1, 2]) {
    doLean(b);
    turn(b, g);
    g.telegraph = null;
    c12dEffect(b, g, ABILITIES[DRINK], ABILITIES[DRINK].effect, ev0());
    assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), n);
  }
});
