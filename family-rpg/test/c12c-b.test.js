// 第4部 第1章 第3幕「水をためる国」B班（戦いと 品）のテスト（docs/plan-part4.md の 8-3・8-4・さいごの 実装メモ）
// 名前の 約束・ふつうの 魔物 6しゅ・バブルボーイ（あわで つつむ・あわを こわすと 出られる）・ワイダムマシン（ボディの 色で 弱点が かわる・
// カプセルで にげる）・オートの ねらい・人数合わせ・強さ（物さしの 4人）・1回の 攻撃・品（水の都の 店・ワイダムの歯車・ごほうび）・ヒント・
// もとの 作品の 言葉を 使わない・絵・背景・えんしゅつ・文字・曲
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
import { REGION_NAMES, isShopItem } from '../public/js/shared/data/rare-loot.js';
import { mechBoss } from '../public/js/shared/ai.js';
import { C12C_BATTLE, C12C_TABLE } from '../public/js/shared/maps/c12c-flags.js';
import { C12C_BATTLE_B, C12C_TABLE_B, C12C_BG_B, C12C_TRACKS_B } from '../public/js/shared/data/c12c-names-b.js';
import {
  C12C_MINIONS, C12C_RECOLOR_BASE, C12C_RECOLOR_SCALE, C12C_BUBBLEBOY, C12C_BALL, C12C_WAIDAM, C12C_MEDAL, C12C_MAT_DROPS, WAIDAM_COLORS, WAIDAM_ACTIONS, MONSTERS_C12C,
} from '../public/js/shared/data/monsters-c12c.js';
import { C12C_ABILITIES, TRAP } from '../public/js/shared/data/abilities-c12c.js';
import { ENCOUNTERS_C12C, FIXED_C12C, ZONE_BG_C12C, C12C_ZONES } from '../public/js/shared/data/encounters-c12c.js';
import { FRIENDS_C12C } from '../public/js/shared/data/companions-c12c.js';
import { ITEMS_C12C, C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS, C12C_CAPITAL_ADD, WAIDAM_GEAR, C12C_FX_MATS } from '../public/js/shared/data/items-c12c.js';
import { C12A_SHOP_WEAPONS, C12A_SHOP_ARMOR } from '../public/js/shared/data/items-c12a.js';
import { C12C_BOSS_HINTS, C12C_HINT_WHO } from '../public/js/shared/data/boss-hints-c12c.js';
import {
  c12cConf, c12cTurnStart, c12cAfter, c12cDamage, c12cEffect, c12cPub, c12cTell, c12cPlan, bubbleOf, ballOf, waidamOf, heldOf, knowTarget, trapPick, colorOf, weakHit,
} from '../public/js/shared/battle-c12c.js';
import { prisonTurn } from '../public/js/shared/battle-temple.js';
import { ch9Run, ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH12_IDS, CH12C_LV, ch12Ready } from '../tools/sim-ch12.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC12cFx } from '../public/js/client/render/battlefx-c12c.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C12C_BG } from '../public/js/client/render/c12c-bg.js';
import { C12C_SCREEN_ANIMS, C12C_ALLY_FX, C12C_SFX, c12cSprite, WAIDAM_ART, CAPSULE_ART, colorTagText } from '../public/js/client/battle-c12c.js';
import { CH4_ALLY_FX } from '../public/js/client/battle-ch4.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...ORDER_FLAGS.c12a.bubble].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C12C_BATTLE.waidam, kinds = ['player', 'player', 'player', 'player'], seed = 3 } = {}) {
  const key = Object.keys(CH12_IDS).find((k) => CH12_IDS[k] === id);
  const four = ch9Party(key, CH12C_LV[key], 'shop');
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
// 本体の 番の はじめを n 回（前ぶれの 数え方を 見る）
function turns(b, c, n) {
  let ev = ev0();
  for (let i = 0; i < n; i++) {
    ev = ev0();
    c.telegraph = null;
    c12cTurnStart(b, c, ev, false);
  }
  return ev;
}
// 前ぶれ → あわで つつむ（つつまれた 人を かえす）
function doTrap(b) {
  const bb = bubbleOf(b);
  for (let i = 0; i < 10 && !b.c12c.warn; i++) turns(b, bb, 1);
  assert.ok(b.c12c.warn, '前ぶれ');
  const ev = ev0();
  c12cTurnStart(b, bb, ev, false);
  assert.equal(bb.telegraph, TRAP);
  bb.telegraph = null;
  const ev2 = ev0();
  c12cEffect(b, bb, ABILITIES[TRAP], ABILITIES[TRAP].effect, ev2);
  return { who: heldOf(b), ev: ev2 };
}

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c12c_bubble・c12c_waidam）・出現表の id（t12c_field・t12c_dam）・A班の flags と 同じ・中み・背景・曲・にげられない', () => {
  assert.deepEqual(C12C_BATTLE_B, { bubble: 'c12c_bubble', waidam: 'c12c_waidam' });
  assert.deepEqual(C12C_BATTLE_B, C12C_BATTLE);
  assert.deepEqual(C12C_TABLE_B, { field: 't12c_field', dam: 't12c_dam' });
  assert.deepEqual(C12C_TABLE_B, C12C_TABLE);
  assert.deepEqual(groupOf(C12C_BATTLE.bubble), [C12C_BUBBLEBOY]);
  assert.deepEqual(groupOf(C12C_BATTLE.waidam), [C12C_WAIDAM]);
  for (const id of Object.values(C12C_BATTLE)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C12C[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C12C[C12C_BATTLE.bubble].bg, C12C_BG_B.dam);
  assert.equal(FIXED_C12C[C12C_BATTLE.waidam].bg, C12C_BG_B.control);
  assert.equal(FIXED_C12C[C12C_BATTLE.bubble].bgm, 'c12_bubble');
  assert.equal(FIXED_C12C[C12C_BATTLE.waidam].bgm, 'c12_waidam');
  assert.deepEqual(C12C_TRACKS_B, { bubble: 'c12_bubble', waidam: 'c12_waidam' });
  assert.deepEqual(CH12C_LV, { bubble: 132, waidam: 133 });
  assert.equal(MONSTERS[C12C_BUBBLEBOY].lv, 132);
  assert.equal(MONSTERS[C12C_WAIDAM].lv, 133);
  assert.ok(['bubble', 'waidam'].every(ch12Ready));
  assert.ok(isPart3(C12C_BUBBLEBOY) && isPart3(C12C_WAIDAM), '第4部の ボス戦は 時代の 倍率を かけない');
  // あわ・色の え・カプセルは 数えない 形（図鑑・魔物の 数に 出ない）
  for (const sp of [C12C_BALL, 'c12c_waidam_blue', 'c12c_waidam_yellow', 'c12c_capsule', 'c12c_doctor']) {
    assert.ok(MONSTERS[sp] && !Object.keys(MONSTERS).includes(sp) && !MONSTERS_C12C[sp], sp);
  }
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv131〜133・どれも 仲間に なる（系統配合の 子には ならない）・ランク・素材・技・色がえの 絵', () => {
  assert.equal(C12C_MINIONS.length, 6);
  for (const sp of C12C_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 131 && m.lv <= 133, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C12C[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C12C_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C12C_RECOLOR_BASE[sp];
    const k = C12C_RECOLOR_SCALE[sp] || 1;
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && MONSTER_ART[sp].draw === MONSTER_ART[base].draw, `${sp} は ${base} の 色がえ`);
    assert.deepEqual(MONSTER_ART[sp].size, MONSTER_ART[base].size.map((v) => Math.round(v * k)), `${sp}: 大きさ`);
    assert.ok(Math.max(...MONSTER_ART[sp].size) <= 70, `${sp}: ふつうの 魔物の 大きさ`);
  }
  const ranks = new Set(C12C_MINIONS.map((sp) => MONSTER_RANKS[sp]));
  assert.ok(ranks.size >= 3 && [...ranks].every((r) => 'FEDC'.includes(r)), [...ranks].join(''));
  // かれ川の 道の 魔物は 水・ダムの 機械は 雷が よく 効く（この 幕の 弱点の れんしゅう）
  for (const sp of ['c12c_frog', 'c12c_vulture', 'c12c_bonefish']) assert.ok(MONSTERS[sp].resist.water >= 1.2, `${sp}: 水`);
  for (const sp of ['c12c_guard', 'c12c_beetle', 'c12c_spider']) assert.ok(MONSTERS[sp].resist.bolt >= 1.2, `${sp}: 雷`);
  // 出現表: この 幕の 魔物だけ（道 3・ダム 3）・背景
  assert.deepEqual(C12C_ZONES, ['t12c_field', 't12c_dam']);
  const inZone = (z) => new Set(ENCOUNTERS_C12C[z].flatMap((e) => e.group.map(([sp]) => sp)));
  assert.deepEqual([...inZone('t12c_field')].sort(), ['c12c_bonefish', 'c12c_frog', 'c12c_vulture']);
  assert.deepEqual([...inZone('t12c_dam')].sort(), ['c12c_beetle', 'c12c_guard', 'c12c_spider']);
  for (const z of C12C_ZONES) {
    assert.equal(ENCOUNTER_TABLES[z], ENCOUNTERS_C12C[z]);
    assert.equal(ZONE_BG[z], ZONE_BG_C12C[z]);
  }
  assert.equal(ZONE_BG.t12c_field, C12C_BG_B.field);
  assert.equal(ZONE_BG.t12c_dam, C12C_BG_B.dam);
});

// ───────────── バブルボーイ ─────────────
test('バブルボーイ: 1体・しくみの ある ボス・スピカ・前ぶれ（大きく 息を すいこむ）→ つぎの 番に あわで 1人を つつむ（動けない）', async () => {
  const b = battle({ id: C12C_BATTLE.bubble });
  const st = b.c12c;
  assert.equal(st.kind, 'bubble');
  const bb = bubbleOf(b);
  assert.ok(bb && bb.species === C12C_BUBBLEBOY && !ballOf(b));
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c12cTell(b), 'bubble');
  const cf = c12cConf(C12C_BUBBLEBOY, b);
  // trap.first 回 動くと 前ぶれ（その 前は なし）
  const evA = turns(b, bb, cf.trap.first - 1);
  assert.ok(!st.warn && !evA.c12cWarn);
  const ev = turns(b, bb, 1);
  assert.ok(st.warn && ev.c12cWarn && ev.warn);
  assert.match(lines(ev), /息を吸い込んだ/);
  assert.equal(c12cTell(b), 'trap');
  assert.equal(c12cPub(bb).trap12c, 1);
  // つぎの 番: あわで つつむ（回復の 技を いちばん 多く 持つ 人から。ゲストは のぞく）
  const ev2 = ev0();
  c12cTurnStart(b, bb, ev2, false);
  assert.equal(bb.telegraph, TRAP);
  assert.ok(!st.warn);
  bb.telegraph = null;
  const pick = trapPick(b);
  assert.ok(pick && pick.kind !== 'guest');
  const ev3 = ev0();
  c12cEffect(b, bb, ABILITIES[TRAP], ABILITIES[TRAP].effect, ev3);
  const who = heldOf(b);
  const p = ballOf(b);
  assert.ok(who && p?.alive && p.species === C12C_BALL && p.holds === who.id);
  assert.ok(who.status.prison?.bubble && who.status.prison.by === p.id, '動けない（水のろうと 同じ しくみ）');
  // 味方の まどの しるしは「あわ」（水のろう では ない）
  const { statusNames } = await import('../public/js/client/ui/info.js');
  assert.equal(statusNames(Object.keys(who.status)), 'あわ');
  assert.ok(ev3.c12cTrap?.id === who.id && ev3.joined?.length === 1, 'あわが 敵の がわに 出る');
  assert.match(lines(ev3), /すっぽりと包み込んだ/);
  assert.equal(p.inside.name, who.name, 'あわの 中に 見える 人');
  assert.equal(c12cTell(b), 'held');
  assert.equal(c12cPub(p).heldName12c, who.name);
  assert.equal(c12cPub(bb).held12c, 1);
  // つつまれた 人の 番は とばされる（battle.js の onReady → doIncapacitated → prisonTurn。あわの ことば）
  const ev4 = ev0();
  prisonTurn(b, who, ev4);
  assert.match(lines(ev4), /あわの中で、じたばた/);
  assert.equal(ev4.name, 'あわ');
  // あわが ある 間は つぎの あわを 作らない
  turns(b, bb, 10);
  assert.ok(!st.warn);
});

test('バブルボーイ: ほかの 人が あわを こわすと 出られる（たおした 数に 入れない）・だれも こわさないと 自分で はじける・2回めは 同じ あわ', () => {
  const b = battle({ id: C12C_BATTLE.bubble, seed: 5 });
  const st = b.c12c;
  const { who } = doTrap(b);
  const p = ballOf(b);
  const hero = b.allies.find((a) => a !== who && a.alive);
  // ほかの 人が あわを こわす（ふつうの ダメージ → kill）
  const ev = ev0();
  b.damage(hero, p, p.hp + 10, ev, { element: 'phys' });
  assert.ok(!p.alive);
  c12cAfter(b, hero, ev);
  assert.ok(!who.status.prison && !who.status.bubble, '出られた');
  assert.equal(st.pops, 1);
  assert.ok(ev.c12cPop?.byHit);
  assert.match(lines(ev), /パチーンとわれた/);
  assert.match(lines(ev), new RegExp(`${who.name}は、あわから出られた`));
  assert.ok(!lines(ev).includes('あわを倒した'), '「倒した」とは 言わない');
  assert.ok(!b.killed.includes(C12C_BALL), '経験値・図鑑に 入れない');
  assert.equal(c12cTell(b), 'bubble');
  // 2回め: 同じ あわを また ふくらませる（名前に A・B が つかない）
  const n0 = b.enemies.length;
  const { who: who2 } = doTrap(b);
  assert.equal(b.enemies.length, n0);
  assert.equal(ballOf(b), p);
  assert.ok(p.alive && p.hp === p.maxHp && p.name === 'あわ');
  // だれも こわさない: つつまれた 人の 番が hold 回 くると はじける
  const cf = c12cConf(C12C_BUBBLEBOY, b);
  let evh;
  for (let i = 0; i < cf.hold; i++) {
    evh = ev0();
    prisonTurn(b, who2, evh);
    c12cAfter(b, who2, evh);
  }
  assert.ok(!who2.status.prison && !p.alive);
  assert.match(lines(evh), /あわがはじけて/);
  assert.equal(st.selfPops, 1);
});

test('バブルボーイ: HP 1 で 止まって 勝ち（あわも われて 中の 人も 出る）・動ける 人が 1人だけの 時は つつまない', () => {
  const b = battle({ id: C12C_BATTLE.bubble, seed: 7 });
  const { who } = doTrap(b);
  const bb = bubbleOf(b);
  const hero = b.allies.find((a) => a !== who);
  const ev = ev0();
  const d = c12cDamage(b, hero, bb, 9999999, {}, ev);
  assert.equal(d, bb.hp - 1);
  assert.ok(b.c12c.won && b.pendingEnd?.outcome === 'win' && bb.alive);
  assert.ok(!who.status.prison && !ballOf(b).alive);
  assert.match(lines(ev), /動かなくなった/);
  assert.equal(b.killed.filter((s) => s === C12C_BUBBLEBOY).length, 1);
  assert.equal(c12cPub(bb).bDown12c, 1);
  assert.equal(c12cTell(b), null);
  // ひとり: つつまない（だれも あわを こわせない）
  const s = battle({ id: C12C_BATTLE.bubble, kinds: ['player'] });
  assert.equal(trapPick(s), null);
  const sb = bubbleOf(s);
  turns(s, sb, 20);
  assert.ok(!s.c12c.warn);
});

// ───────────── ワイダムマシン ─────────────
test('ワイダムマシン: はじめは 赤（水に 弱そうだ）・HP の 区切りで 青（雷）→ 黄（氷）・色ごとに 弱点と 技が かわる・弱点で 大きく へる', () => {
  const b = battle();
  const st = b.c12c;
  assert.equal(st.kind, 'waidam');
  const wd = waidamOf(b);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp);
  assert.equal(c12cTell(b), 'waidam');
  assert.deepEqual(WAIDAM_COLORS.map((c) => [c.key, c.weak]), [['red', 'water'], ['blue', 'bolt'], ['yellow', 'ice']]);
  // はじめの 文
  assert.equal(colorOf(b).key, 'red');
  assert.ok(wd.resist.water >= 1.8 && wd.resist.fire < 1, '赤 … 水に 弱い');
  assert.deepEqual(wd.actions.map((a) => a.id), WAIDAM_ACTIONS.red.map((a) => a.id));
  const hero = b.allies[0];
  // 弱点の 呪文は ふつうより 大きく へる（calcMagic の みつもり）
  const eff = (el) => ({ type: 'magic', base: [500, 500], element: el });
  const weak = b.calcMagic(hero, wd, eff('water'), 1, true).dmg;
  const norm = b.calcMagic(hero, wd, eff('wind'), 1, true).dmg;
  assert.ok(weak >= norm * 1.8, `弱点 ${weak} ⇔ ふつう ${norm}`);
  // 2/3 で 青
  const cf = c12cConf(C12C_WAIDAM, b);
  wd.hp = Math.floor(wd.maxHp * cf.at[0]);
  let ev = ev0();
  c12cAfter(b, hero, ev);
  assert.ok(ev.c12cColor?.key === 'blue' && ev.warn);
  assert.match(lines(ev), /ボディが、青く光った！（雷に弱そうだ）/);
  assert.ok(wd.resist.bolt >= 1.8 && wd.resist.water < 1, '青 … 雷に 弱い・水は 効きにくい');
  assert.deepEqual(wd.actions.map((a) => a.id), WAIDAM_ACTIONS.blue.map((a) => a.id));
  assert.equal(c12cPub(wd).waidamForm, 2);
  // 2回めは ない
  ev = ev0();
  c12cAfter(b, hero, ev);
  assert.ok(!ev.c12cColor);
  // 1/3 で 黄
  wd.hp = Math.floor(wd.maxHp * cf.at[1]);
  ev = ev0();
  c12cAfter(b, hero, ev);
  assert.ok(ev.c12cColor?.key === 'yellow');
  assert.match(lines(ev), /ボディが、黄色く光った！（氷に弱そうだ）/);
  assert.ok(wd.resist.ice >= 1.8 && wd.resist.bolt < 1);
  assert.deepEqual(c12cPub(wd), { c12cKind: 'waidam', color12c: 2, colorKey12c: 'yellow', weak12c: 'ice', wDown12c: 0, waidamForm: 3 });
  // 状態の 効きぐあいは かわらない
  assert.equal(wd.resist.sleep, MONSTERS[C12C_WAIDAM].resist.sleep);
});

test('ワイダムマシン: 赤の 間は 1回で 色を 2つ とばさない・HP 1 で マシンが こわれて カプセルで にげる（勝ち）', () => {
  const b = battle({ seed: 9 });
  const wd = waidamOf(b);
  const hero = b.allies[0];
  const cf = c12cConf(C12C_WAIDAM, b);
  const d0 = c12cDamage(b, hero, wd, 9999999, { element: 'water' }, ev0());
  assert.equal(wd.hp - d0, Math.ceil(wd.maxHp * cf.at[1]) + 1, '黄の 区切りの 少し 上で 止まる');
  assert.ok(!b.c12c.won);
  assert.equal(b.c12c.weakHits, 1);
  wd.hp -= d0;
  c12cAfter(b, hero, ev0());
  assert.equal(b.c12c.color, 1);
  // 青・黄: HP 1 で 止まって にげる
  const ev = ev0();
  const d = c12cDamage(b, hero, wd, 9999999, {}, ev);
  assert.equal(d, wd.hp - 1);
  assert.ok(b.c12c.won && b.pendingEnd?.outcome === 'win' && wd.alive);
  assert.match(lines(ev), /カプセルに乗って/);
  assert.match(lines(ev), /ばらばらにこわれた/);
  assert.equal(b.killed.filter((s) => s === C12C_WAIDAM).length, 1);
  assert.equal(c12cPub(wd).wDown12c, 1);
  assert.equal(c12cTell(b), null);
});

test('オートの ねらい: あわに 人が いる 間は 完全オートの 人も あわへ・知って いる 人は ふだん 本体・ワイダムは 知って いる 人が 弱点の 技', () => {
  const b = battle({ id: C12C_BATTLE.bubble, seed: 11 });
  const bb = bubbleOf(b);
  const a = b.allies.find((x) => x.abilities.length);
  const atk = () => ({ type: 'attack', target: bb.id });
  assert.equal(c12cPlan(b, a, atk, null), null);
  a.knows9 = 'know';
  assert.deepEqual(c12cPlan(b, a, atk, null), { type: 'attack', target: bb.id });
  delete a.knows9;
  const { who } = doTrap(b);
  const c = b.allies.find((x) => x !== who && x.alive);
  assert.deepEqual(c12cPlan(b, c, atk, null), { type: 'attack', target: ballOf(b).id }, '完全オートも あわへ');
  const heal = Object.keys(ABILITIES).find((id) => ABILITIES[id].effect?.type === 'heal' && ABILITIES[id].target === 'ally');
  const healCmd = { type: 'ability', id: heal, target: c.id };
  assert.deepEqual(c12cPlan(b, c, () => healCmd, null), healCmd, '回復は そのまま');
  assert.equal(knowTarget(b), ballOf(b));
  // ワイダム: 知って いる 人は 攻撃の 時に 弱点の 属性の 技（あれば）
  const w = battle({ seed: 12 });
  const wd = waidamOf(w);
  const mage = w.allies.find((x) => x.job === 'daikenja');
  mage.knows9 = 'know';
  const watk = () => ({ type: 'attack', target: wd.id });
  w.c12c.color = 2; // 黄（氷）
  const cmd = c12cPlan(w, mage, watk, null);
  assert.equal(cmd.type, 'ability');
  assert.equal(ABILITIES[cmd.id].effect.type === 'multi' ? ABILITIES[cmd.id].effect.parts[0].element : ABILITIES[cmd.id].effect.element, 'ice');
  assert.deepEqual(cmd, weakHit(w, mage, wd, 'ice'));
  delete mage.knows9;
  assert.equal(c12cPlan(w, mage, watk, null), null, '完全オートは ふつう');
  // ほかの 戦いでは undefined
  const o = new Battle({ rng: makeRng(1), allies: [{ char: structuredClone(ch9Party('waidam', 133, 'shop')[0]), kind: 'player', controller: 'p', auto: true }], enemies: ['pururin'] });
  assert.equal(c12cPlan(o, o.allies[0], atk, null), undefined);
});

// ───────────── 人数合わせ ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい', () => {
  for (const sp of [C12C_BUBBLEBOY, C12C_WAIDAM]) {
    const m = MONSTERS[sp];
    const t = m.c12c;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
    const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  assert.ok(waidamOf(battle({ kinds: ['player'] })).maxHp < waidamOf(battle()).maxHp);
  assert.ok(bubbleOf(battle({ id: C12C_BATTLE.bubble, kinds: ['player', 'player', 'player', 'player', 'player'] })).maxHp > bubbleOf(battle({ id: C12C_BATTLE.bubble })).maxHp);
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（店の いちばん よい 品・知って いる 人・2秒）で 勝てる 時も 負ける 時も ある・勝った 時の 平均 3〜8分（tools/sim-ch12.mjs）', { timeout: 900000 }, () => {
  for (const key of ['bubble', 'waidam']) {
    const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch9Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4', flags: ORDER_FLAGS.c12a[key], react: 2000, kit: 'shop' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 2 && wins.length <= 8, `${key}: ${wins.length}/8`);
    for (const r of wins) assert.ok(r.seconds <= 660, `${key}: ${r.seconds}秒`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg >= 180 && avg <= 480, `${key}: 勝った 時の 平均 ${Math.round(avg)}秒`);
  }
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 4わり6分 まで … 会心・弱点 なし・ちょくせつ 攻撃）', () => {
  for (const id of [C12C_BATTLE.bubble, C12C_BATTLE.waidam]) {
    const b = battle({ id, seed: 21 });
    const e = b.enemies[0];
    const acts = e.species === C12C_WAIDAM ? Object.values(WAIDAM_ACTIONS).flat() : e.actions;
    const seen = new Set();
    for (const a of acts) {
      if (seen.has(a.id)) continue;
      seen.add(a.id);
      const ab = ABILITIES[a.id];
      const eff = ab.effect.type === 'multi' ? ab.effect.parts[0] : ab.effect;
      if (eff.type !== 'phys') continue;
      const hits = [];
      for (let s = 0; s < 30; s++) {
        const bb = battle({ id, seed: 100 + s });
        const c = bb.enemies[0];
        const t = bb.allies.find((x) => x.maxHp === Math.min(...bb.allies.map((y) => y.maxHp)));
        const ev = ev0();
        const hp0 = t.hp;
        bb.physHit(c, t, { mult: eff.mult, crit: false, acc: 99 }, ev, 'phys');
        hits.push((hp0 - t.hp) / t.maxHp);
      }
      const avg = hits.reduce((s, v) => s + v, 0) / hits.length;
      assert.ok(avg <= 0.46, `${id} ${a.id}: ${(avg * 100).toFixed(0)}%`);
    }
  }
});

// ───────────── 品 ─────────────
test('水の都の 店: ランク 17 の 品（潮風の 武器 6・防具 5。★1）・道具屋・A班が 足す ならび・新しい 装備は 作らない', () => {
  assert.deepEqual(C12C_CAPITAL_ARMS, [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR]);
  assert.deepEqual(C12C_CAPITAL_ADD, C12C_CAPITAL_ARMS);
  for (const id of C12C_CAPITAL_ARMS) assert.ok(ITEMS[id] && ITEMS[id].price > 0 && isShopItem(id) && PART3_LATE_ITEMS.has(id), id);
  assert.ok(C12C_CAPITAL_TOOLS.length && C12C_CAPITAL_TOOLS.every((id) => ITEMS[id]));
  for (const it of Object.values(ITEMS_C12C)) assert.equal(it.type, 'mat');
});

test('ボスの ごほうび: お金・素材（ワイダムの歯車 … 鍛冶屋の 効果の わく）・小さな メダル（1人 1まい）。装備は 落とさない・あわは 何も ない', () => {
  const gear = ITEMS[WAIDAM_GEAR];
  assert.ok(gear && gear.type === 'mat' && gear.sell > 0 && ITEM_KANA[WAIDAM_GEAR] && PART3_LATE_ITEMS.has(WAIDAM_GEAR));
  assert.deepEqual(FX_BY_MAT[WAIDAM_GEAR], C12C_FX_MATS[WAIDAM_GEAR]);
  assert.deepEqual(FX_BY_MAT[WAIDAM_GEAR], { weapon: 'chase', armor: 'def', plus: 1, n: 1 });
  assert.ok(MONSTERS[C12C_WAIDAM].drops.bonus.includes(WAIDAM_GEAR));
  for (const sp of [C12C_BUBBLEBOY, C12C_WAIDAM]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.ok(MONSTERS[C12C_BALL].exp === 0 && MONSTERS[C12C_BALL].gold === 0);
  assert.deepEqual(Object.keys(C12C_MEDAL).sort(), [C12C_BUBBLEBOY, C12C_WAIDAM].sort());
  assert.equal(MONSTERS[C12C_BUBBLEBOY].drops.medal, 'boss_c12c_bubble');
  assert.equal(MONSTERS[C12C_WAIDAM].drops.medal, 'boss_c12c_waidam');
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん・40字 くらいまで', () => {
  for (const id of Object.values(C12C_BATTLE)) {
    assert.deepEqual(BOSS_HINTS[id], C12C_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C12C_HINT_WHO);
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
  assert.equal(C12C_HINT_WHO, 'ノクト');
  assert.match(BOSS_HINTS[C12C_BATTLE.bubble].join(''), /あわ/);
  assert.match(BOSS_HINTS[C12C_BATTLE.waidam].join(''), /色/);
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品の 名前は 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c12c.js', 'shared/data/abilities-c12c.js', 'shared/battle-c12c.js', 'shared/data/boss-hints-c12c.js', 'client/battle-c12c.js', 'shared/data/items-c12c.js', 'shared/data/companions-c12c.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  for (const w of ['ワイリー', 'ロックマン', 'バブルマン', 'ライト博士', 'カプコン', 'ポチッとな', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  assert.ok(strings.includes('ワイダム') && strings.includes('バブルボーイ'));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: バブルボーイ（2倍の こまかさ・止まった すがた）・あわ・ワイダムマシン 3色・カプセル・ワイダム・背景 3つ・えんしゅつと 音', () => {
  for (const sp of [C12C_BUBBLEBOY, C12C_BALL, ...WAIDAM_ART, CAPSULE_ART, 'c12c_doctor']) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64 && typeof d.draw === 'function', sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
    assert.equal(MONSTERS[sp].artScale, 0.5, `${sp}: 2倍の こまかさ`);
  }
  assert.deepEqual(WAIDAM_ART, ['c12c_waidam', 'c12c_waidam_blue', 'c12c_waidam_yellow']);
  // え を かく（コマ 0〜3）… かく 道具の まね
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 4; f++) MONSTER_ART[C12C_BUBBLEBOY].draw(g, f);
  for (let f = 0; f < 2; f++) for (const sp of [C12C_BALL, ...WAIDAM_ART, CAPSULE_ART, 'c12c_doctor']) MONSTER_ART[sp].draw(g, f);
  // ふだんは ふつうの え（赤い マシン・動いて いる バブルボーイ）
  assert.equal(c12cSprite({ species: C12C_BUBBLEBOY, alive: true }, 0), null);
  assert.equal(c12cSprite({ species: C12C_WAIDAM, alive: true, color12c: 0 }, 0), null);
  assert.equal(colorTagText(0), '赤：水に弱そう');
  assert.equal(colorTagText(1), '青：雷に弱そう');
  assert.equal(colorTagText(2), '黄：氷に弱そう');
  for (const bg of Object.values(C12C_BG_B)) {
    assert.ok(C12C_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set(Object.values(C12C_ABILITIES).map((a) => a.anim))];
  for (const a of anims) {
    assert.equal(playC12cFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC12cFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C12C_SFX[a], `${a}: 音`);
  }
  for (const a of C12C_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C12C_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
});

test('pub: バブルボーイ・あわ・ワイダムマシンの しるし（がめんへ）', () => {
  const b = battle({ id: C12C_BATTLE.bubble });
  assert.deepEqual(c12cPub(bubbleOf(b)), { c12cKind: 'bubble', trap12c: 0, held12c: 0, bDown12c: 0 });
  doTrap(b);
  assert.deepEqual(c12cPub(ballOf(b)), { c12cKind: 'ball', heldName12c: heldOf(b).name });
  const w = battle();
  assert.deepEqual(c12cPub(waidamOf(w)), { c12cKind: 'waidam', color12c: 0, colorKey12c: 'red', weak12c: 'water', wDown12c: 0, waidamForm: 1 });
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/monsters-c12c.js', 'public/js/shared/data/abilities-c12c.js', 'public/js/shared/data/encounters-c12c.js', 'public/js/shared/data/companions-c12c.js', 'public/js/shared/data/items-c12c.js', 'public/js/shared/data/boss-hints-c12c.js', 'public/js/shared/battle-c12c.js', 'public/js/client/battle-c12c.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});

// ───────────── 曲（F班の client/audio-c12c.js とつなぐ）─────────────
test('曲: バブルボーイは c12_bubble・ワイダムは c12_waidam（ボディの 色で だん 0 → 1 → 2。HP では かわらない）', async () => {
  const { battlePhase } = await import('../public/js/client/audio-scene.js');
  const { C12C_TRACKS } = await import('../public/js/client/audio-c12c.js');
  assert.ok(C12C_TRACKS.c12_bubble && C12C_TRACKS.c12_waidam);
  const snap = (b) => b.enemies.map((e) => ({ species: e.species, side: 'enemy', alive: e.alive, boss: e.boss, hp: e.hp, maxHp: e.maxHp, ...c12cPub(e, b) }));
  const b = battle({ seed: 13 });
  const wd = waidamOf(b);
  assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), 0);
  wd.hp = Math.floor(wd.maxHp * 0.6);
  c12cAfter(b, b.allies[0], ev0());
  assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), 1);
  wd.hp = Math.floor(wd.maxHp * 0.3);
  c12cAfter(b, b.allies[0], ev0());
  assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), 2);
});
