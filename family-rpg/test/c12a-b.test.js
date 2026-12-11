// 第4部 第1章 第1幕「流れついた手紙」B班（戦いと 品）のテスト（docs/plan-part4.md の 6-3・さいごの 実装メモ）
// 名前の 約束・ふつうの 魔物 6しゅ・ポケット団（名乗り・下がる・にげる）・ポケット団と 大ダコ（足を 倒すと 本体が 弱る）・人数合わせ・
// 強さの はかり（物さしの 4人）・品（店の ランク 17・大ダコのすみ・ボスの ごほうび）・ヒント・もとの 作品の 言葉を 使わない・絵・背景・えんしゅつ・文字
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
import { isShopItem } from '../public/js/shared/data/rare-loot.js';
import { mechBoss } from '../public/js/shared/ai.js';
import { C12A_BATTLE_B as C12A_BATTLE, C12A_BG_B } from '../public/js/shared/maps/c12a-flags.js';
import {
  C12A_MINIONS, C12A_RECOLOR_BASE, C12A_ELDER, C12A_MUSA, C12A_KOJI, C12A_NYANJI, C12A_TRIO, C12A_TAKO, C12A_LEG, C12A_MEDAL, C12A_MAT_DROPS,
} from '../public/js/shared/data/monsters-c12a.js';
import { C12A_ABILITIES, NANORI } from '../public/js/shared/data/abilities-c12a.js';
import { ENCOUNTERS_C12A, FIXED_C12A, ZONE_BG_C12A, C12A_ZONES } from '../public/js/shared/data/encounters-c12a.js';
import { FRIENDS_C12A } from '../public/js/shared/data/companions-c12a.js';
import {
  ITEMS_C12A, C12A_SHOP_WEAPONS, C12A_SHOP_ARMOR, C12A_SHOP_TOOLS, C12A_KAMOME_ADD, C12A_CRATER_ADD, C12A_WEAPON_K, C12A_SHOP_K, TAKO_INK,
} from '../public/js/shared/data/items-c12a.js';
import { C11D_SHOP_K } from '../public/js/shared/data/items-c11d.js';
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { REGION_NAMES } from '../public/js/shared/data/rare-loot.js';
import { C12A_BOSS_HINTS, C12A_HINT_WHO } from '../public/js/shared/data/boss-hints-c12a.js';
import {
  c12aConf, c12aTurnStart, c12aAfter, c12aDamage, c12aEffect, c12aPub, c12aTell, trioOf, memberOf, bodyOf, legsOf, legsUp, octoAtkK, knowTarget, MOTTO, MOTTO_END,
} from '../public/js/shared/battle-c12a.js';
import { ch9Run, ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH12A_LV, C12A_FLAGS, CH12_IDS, CH12_FLAGS, ch12Ready } from '../tools/sim-ch12.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC12aFx } from '../public/js/client/render/battlefx-c12a.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C12A_BG } from '../public/js/client/render/c12a-bg.js';
import { C12A_SCREEN_ANIMS, C12A_ALLY_FX, C12A_SFX, c12aSprite } from '../public/js/client/battle-c12a.js';
import { CH4_ALLY_FX } from '../public/js/client/battle-ch4.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...C12A_FLAGS].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C12A_BATTLE.pocket, kinds = ['player', 'player', 'player', 'player'], seed = 3 } = {}) {
  const key = Object.keys(CH12_IDS).find((k) => CH12_IDS[k] === id);
  const four = ch9Party(key, CH12A_LV[key], 'shop');
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
}
const ev0 = () => ({ lines: [], upd: [] });

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c12a_pocket・c12a_octopus）・中みの 魔物・背景・にげられない ボス戦', () => {
  assert.deepEqual(C12A_BATTLE, { elder: 'c12a_elder', pocket: 'c12a_pocket', octopus: 'c12a_octopus' });
  assert.deepEqual(groupOf(C12A_BATTLE.elder), [C12A_ELDER]);
  assert.equal(FIXED_C12A[C12A_BATTLE.elder].bg, C12A_BG_B.forest);
  assert.deepEqual(groupOf(C12A_BATTLE.pocket), [C12A_MUSA, C12A_KOJI, C12A_NYANJI]);
  assert.deepEqual(groupOf(C12A_BATTLE.octopus), [C12A_TAKO, C12A_LEG, C12A_LEG, C12A_LEG, C12A_LEG]);
  for (const id of Object.values(C12A_BATTLE)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C12A[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C12A[C12A_BATTLE.pocket].bg, C12A_BG_B.ship);
  assert.equal(FIXED_C12A[C12A_BATTLE.octopus].bg, C12A_BG_B.port);
  assert.deepEqual(CH12A_LV, { elder: 128, pocket: 128, octo: 129 });
  // 第2幕 B班: 同じ わく（tools/sim-ch12.mjs）に 第2幕の 2つ（eels・uzura）も 入る
  assert.deepEqual(CH12_IDS, { elder: 'c12a_elder', pocket: 'c12a_pocket', octo: 'c12a_octopus', eels: 'c12b_eels', uzura: 'c12b_uzura', bubble: 'c12c_bubble', waidam: 'c12c_waidam', robo: 'c12d_pocket', gabryu: 'c12d_gabryu' });
  assert.ok(['elder', 'pocket', 'octo'].every(ch12Ready));
  assert.equal(C12A_FLAGS, CH12_FLAGS);
  assert.deepEqual(ORDER_FLAGS.c12a.pocket, C12A_FLAGS);
  assert.ok(isPart3(C12A_TAKO) && isPart3(C12A_MUSA), '第4部の ボス戦は 時代の 倍率を かけない');
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv127〜129・どれも 仲間に なる（系統配合の 子には ならない）・ランク・素材・技・色ちがいの 絵', () => {
  assert.equal(C12A_MINIONS.length, 6);
  for (const sp of C12A_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 127 && m.lv <= 129, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C12A[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C12A_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C12A_RECOLOR_BASE[sp];
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && String(MONSTER_ART[sp].size) === String(MONSTER_ART[base].size), `${sp} は ${base} の 色ちがい`);
  }
  // ランクは いろいろ（F〜C）
  const ranks = new Set(C12A_MINIONS.map((sp) => MONSTER_RANKS[sp]));
  assert.ok(ranks.size >= 3 && [...ranks].every((r) => 'FEDC'.includes(r)), [...ranks].join(''));
  // 出現表: この 幕の 魔物だけ・背景
  assert.deepEqual(C12A_ZONES, ['t12a_forest', 't12a_ship1', 't12a_ship2', 't12a_isle']);
  for (const z of C12A_ZONES) {
    assert.equal(ENCOUNTER_TABLES[z], ENCOUNTERS_C12A[z]);
    for (const e of ENCOUNTER_TABLES[z]) for (const [sp] of e.group) assert.ok(C12A_MINIONS.includes(sp), `${z}: ${sp}`);
    assert.equal(ZONE_BG[z], ZONE_BG_C12A[z]);
  }
});

// ───────────── 森の 長老 ─────────────
test('森の 長老（c12a_elder）: しくみ なしの 力比べ・HP 1 で 認める（たおれない・勝ち）・ヒント 1つ・知って いる 人なら ほぼ 勝てる', () => {
  const b = battle({ id: C12A_BATTLE.elder });
  const e = b.enemies[0];
  assert.equal(b.c12a?.kind, 'elder');
  assert.ok(b.c9sp && mechBoss(b));
  assert.equal(c12aTell(b), 'elder');
  assert.equal(knowTarget(b), e);
  const m = MONSTERS[C12A_ELDER];
  assert.ok(m.lv === 128 && m.art === 'moss_deer' && m.artScale > 1 && m.tint, 'こけむしツノジカの 絵を 大きく 色がえ');
  for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], a.id);
  const ev = ev0();
  const d = c12aDamage(b, b.allies[0], e, 9999999, {}, ev);
  assert.equal(d, e.hp - 1);
  assert.ok(b.c12a.won && b.pendingEnd?.outcome === 'win' && e.alive);
  assert.ok((ev.postLines || []).some((l) => l.includes('持っていくがよい')));
  assert.deepEqual(b.killed, [C12A_ELDER]);
  assert.equal(c12aPub(e).c12Down, 1);
  assert.equal(BOSS_HINTS[C12A_BATTLE.elder].length, 1);
  assert.equal(BOSS_HINT_WHO[C12A_BATTLE.elder], 'ノクト');
  const res = [0, 1, 2, 3].map((i) => ch9Run('elder', LV9.elder, 'know', 9090 + i * 7919, { party: 'p4', flags: ORDER_FLAGS.c12a.elder, react: 2000, kit: 'shop' }));
  assert.ok(res.every((r) => r.outcome === 'win' && r.seconds <= 240), res.map((r) => `${r.outcome}${r.seconds}`).join(' '));
});

// ───────────── ポケット団 ─────────────
test('ポケット団: 3体・しくみの ある ボス・スピカが 出る・はじめの 文・名乗りの 前ぶれ → 名乗り → 決めポーズ', () => {
  const b = battle();
  assert.equal(b.c12a?.kind, 'pocket');
  assert.equal(trioOf(b).length, 3);
  assert.ok(mechBoss(b) && b.tellAll, 'しくみの ある ボス・人が えらぶ 間は 待つ');
  assert.ok(b.c9sp, 'スピカ');
  const st = b.c12a;
  const musa = memberOf(b, 'musa'), koji = memberOf(b, 'koji'), cat = memberOf(b, 'nyanji');
  assert.equal(c12aTell(b), 'pocket');
  // 前ぶれ（ムーサと コージが あわせて first 回 動いた 時）
  const cf = c12aConf(C12A_MUSA, b);
  let ev = ev0();
  for (let i = 0; i < cf.nanori.first; i++) { ev = ev0(); c12aTurnStart(b, i % 2 ? koji : musa, ev, false); }
  assert.ok(st.warn, '前ぶれ');
  assert.ok(ev.lines.some((l) => l.includes('ポーズ')) && ev.c12aWarn, '前ぶれの 文');
  assert.equal(c12aTell(b), 'nanori');
  assert.equal(c12aPub(musa).warn12, 1);
  assert.equal(c12aPub(cat).warn12, 0);
  // ねこは 名乗らない
  ev = ev0();
  c12aTurnStart(b, cat, ev, false);
  assert.equal(cat.telegraph, null);
  // つぎの 2人の 番から 名乗り（攻撃 しない）
  ev = ev0();
  c12aTurnStart(b, koji, ev, false);
  assert.equal(koji.telegraph, NANORI);
  assert.equal(st.nanori, cf.nanori.lines);
  assert.equal(c12aPub(koji).nanori12, 1);
  // 名乗りの 間: 2人は 固い・ねこは ふつう
  const hero = b.allies[0];
  assert.equal(c12aDamage(b, hero, musa, 1000, {}, ev0()), Math.round(1000 * cf.nanori.guardK));
  assert.equal(c12aDamage(b, hero, cat, 1000, {}, ev0()), 1000);
  // 名乗りの 文（技の こうか）。さいごに 決めポーズ
  for (let i = 0; i < cf.nanori.lines; i++) {
    const c = i % 2 ? musa : koji;
    const e2 = ev0();
    c.telegraph = null;
    c12aEffect(b, c, ABILITIES[NANORI], ABILITIES[NANORI].effect, e2);
    assert.ok(e2.lines.some((l) => l.includes(c.name)), `名乗り ${i}`);
    if (i === cf.nanori.lines - 1) assert.ok((e2.postLines || []).some((l) => l.includes('ここに、さんじょう')), '決めポーズ');
  }
  assert.equal(st.nanori, 0);
  assert.equal(c12aDamage(b, hero, musa, 1000, {}, ev0()), 1000, '名乗りが おわると ふつう');
});
test('ポケット団は たおれない: HP 1 で 目を 回して 下がる・2人の どちらかが 下がると 名乗らない・3人 そろって 下がると にげる（勝ち）', () => {
  const b = battle({ seed: 5 });
  const st = b.c12a;
  const hero = b.allies[0];
  const [musa, koji, cat] = ['musa', 'koji', 'nyanji'].map((r) => memberOf(b, r));
  // ねこ
  let d = c12aDamage(b, hero, cat, 999999, {}, ev0());
  assert.equal(d, cat.hp - 1);
  cat.hp -= d;
  assert.ok(cat.c12p.out && cat.alive);
  let ev = ev0();
  c12aAfter(b, hero, ev);
  assert.ok(!cat.alive && b.killed.includes(C12A_NYANJI), '下がった（経験値は もらえる）');
  assert.ok(ev.c12aOut && (ev.postLines || []).some((l) => l.includes('下がった')));
  assert.equal(c12aDamage(b, hero, cat, 100, {}, ev0()), 0);
  // ムーサが 下がると、もう 名乗らない
  st.warn = true;
  d = c12aDamage(b, hero, musa, 999999, {}, ev0());
  musa.hp -= d;
  ev = ev0();
  c12aAfter(b, hero, ev);
  assert.ok(!musa.alive && !st.warn && st.nanori === 0);
  assert.ok((ev.postLines || []).some((l) => l.includes('2人いないと')));
  ev = ev0();
  for (let i = 0; i < 12; i++) c12aTurnStart(b, koji, ev, false);
  assert.ok(!st.warn && !koji.telegraph, '1人では 名乗らない');
  assert.equal(st.won, false);
  // さいごの 1人
  d = c12aDamage(b, hero, koji, 999999, {}, ev0());
  koji.hp -= d;
  ev = ev0();
  c12aAfter(b, hero, ev);
  assert.ok(st.won && b.pendingEnd?.outcome === 'win', 'にげた（勝ち）');
  assert.ok((ev.postLines || []).some((l) => l.includes('にげていった')));
  assert.deepEqual([...b.killed].sort(), [...C12A_TRIO].sort(), '3人とも 1回ずつ');
  assert.equal(ev.c12aDown?.kind, 'pocket');
});

// ───────────── ポケット団と 大ダコ ─────────────
test('大ダコ: 足 4本と 本体・足を 1本 倒す ごとに 本体の 攻撃が へる（しくみは これ 1つ）・本体が HP 1 で 海へ 帰る（勝ち）', () => {
  const b = battle({ id: C12A_BATTLE.octopus, seed: 7 });
  const st = b.c12a;
  assert.equal(st.kind, 'octo');
  assert.ok(mechBoss(b) && b.c9sp);
  const body = bodyOf(b);
  const legs = legsOf(b);
  assert.equal(legs.length, 4);
  assert.ok(new Set(legs.map((e) => e.name)).size === 4, '足A〜D');
  const cf = c12aConf(C12A_TAKO, b);
  const base = body.dmgRate > 0 ? body.dmgRate : 1;
  assert.equal(c12aPub(body).legs12, 4);
  assert.equal(c12aTell(b), 'octo');
  const hero = b.allies[0];
  legs.forEach((l, i) => {
    b.kill(l);
    const ev = ev0();
    c12aAfter(b, hero, ev);
    assert.equal(st.legKills, i + 1);
    assert.ok(Math.abs(body.dmgRate - base * (1 - cf.legCut * (i + 1))) < 1e-9, `足 ${i + 1}本: ${body.dmgRate}`);
    assert.ok(ev.c12aLeg && (ev.postLines || []).some((l) => l.includes('しずんだ')));
  });
  assert.equal(octoAtkK(b), 1 - cf.legCut * 4);
  assert.equal(c12aPub(body).legs12, 0);
  // 足は よみがえらない
  for (let i = 0; i < 20; i++) c12aAfter(b, hero, ev0());
  assert.equal(legsUp(b).length, 0);
  // 本体
  const ev = ev0();
  const d = c12aDamage(b, hero, body, 9999999, {}, ev);
  assert.equal(d, body.hp - 1);
  assert.ok(st.won && b.pendingEnd?.outcome === 'win' && body.alive);
  assert.equal(b.killed.filter((s) => s === C12A_TAKO).length, 1);
  assert.ok((ev.postLines || []).some((l) => l.includes('海の底へ')) && (ev.postLines || []).some((l) => l.includes('空のかなた')));
  assert.equal(c12aPub(body).c12Down, 1);
});

test('大ダコ: 足が のこって いても 本体を 倒せば 勝ち（のこった 足は しずむ・経験値は 本体だけ）', () => {
  const b = battle({ id: C12A_BATTLE.octopus, seed: 9 });
  const body = bodyOf(b);
  c12aDamage(b, b.allies[0], body, 9999999, {}, ev0());
  assert.ok(b.c12a.won && legsUp(b).length === 0);
  assert.deepEqual(b.killed, [C12A_TAKO]);
});

test('知って いる 人の ねらい: 名乗りの 間は ニャンジ・ふだんは HP の 少ない 人 ／ 大ダコは 足から', () => {
  const b = battle({ seed: 11 });
  const [musa, koji, cat] = ['musa', 'koji', 'nyanji'].map((r) => memberOf(b, r));
  koji.hp = 10;
  assert.equal(knowTarget(b), koji);
  b.c12a.nanori = 2;
  assert.equal(knowTarget(b), cat);
  void musa;
  const o = battle({ id: C12A_BATTLE.octopus, seed: 11 });
  const legs = legsOf(o);
  legs[2].hp = 5;
  assert.equal(knowTarget(o), legs[2]);
  for (const l of legs) o.kill(l);
  assert.equal(knowTarget(o), bodyOf(o));
});

// ───────────── 人数合わせ ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい', () => {
  for (const sp of [C12A_MUSA, C12A_TAKO]) {
    const m = MONSTERS[sp];
    const t = m.c12a;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
    const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  const solo = battle({ kinds: ['player'] });
  const four = battle();
  assert.ok(memberOf(solo, 'musa').maxHp < memberOf(four, 'musa').maxHp);
  const five = battle({ id: C12A_BATTLE.octopus, kinds: ['player', 'player', 'player', 'player', 'player'] });
  assert.ok(bodyOf(five).maxHp > bodyOf(battle({ id: C12A_BATTLE.octopus })).maxHp);
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（店の いちばん よい 品・知って いる 人・2秒）で 勝てる 時も 負ける 時も ある・長さ 3〜8分（tools/sim-ch12.mjs）', { timeout: 600000 }, () => {
  for (const key of ['pocket', 'octo']) {
    const res = [0, 1, 2, 3, 4, 5].map((i) => ch9Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4', flags: ORDER_FLAGS.c12a[key], react: 2000, kit: 'shop' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 2 && wins.length <= 6, `${key}: ${wins.length}/6`);
    for (const r of wins) assert.ok(r.seconds >= 150 && r.seconds <= 600, `${key}: ${r.seconds}秒`);
  }
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 5わり・全体 3わり5分 まで … 会心・弱点 なし）', () => {
  for (const [id, key] of [[C12A_BATTLE.pocket, 'pocket'], [C12A_BATTLE.octopus, 'octopus']]) {
    const b = battle({ id, seed: 21 });
    const minHp = Math.min(...b.allies.map((a) => a.maxHp));
    for (const e of b.enemies) {
      for (const a of e.actions) {
        const ab = a.id === 'attack' ? null : ABILITIES[a.id];
        const eff = ab ? (ab.effect.type === 'multi' ? ab.effect.parts[0] : ab.effect) : { type: 'phys', mult: 1 };
        if (!['phys', 'magic'].includes(eff.type)) continue;
        const all = ab && ab.target === 'enemies';
        const hits = [];
        for (let s = 0; s < 30; s++) {
          const bb = battle({ id, seed: 100 + s });
          const c = bb.enemies.find((x) => x.species === e.species);
          const t = bb.allies.find((x) => x.maxHp === Math.min(...bb.allies.map((y) => y.maxHp)));
          const ev = { lines: [], upd: [], results: [] };
          const hp0 = t.hp;
          if (eff.type === 'phys') bb.physHit(c, t, { mult: eff.mult, crit: false, acc: 99 }, ev, 'phys');
          else continue;
          hits.push(hp0 - t.hp);
        }
        if (!hits.length) continue;
        const avg = hits.reduce((s, v) => s + v, 0) / hits.length;
        assert.ok(avg <= minHp * (all ? 0.35 : 0.5), `${key} ${e.species} ${a.id}: ${Math.round(avg)} / ${minHp}`);
      }
    }
  }
});

// ───────────── 品 ─────────────
test('店の ランク 17: 武器 6・防具 5（★1・ランク10・k）・前の 店より 強く ★5 の 武器より 弱い・カモメ港と くぼ地・道具屋', () => {
  assert.equal(C12A_SHOP_WEAPONS.length, 6);
  assert.equal(C12A_SHOP_ARMOR.length, 5);
  for (const id of [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR]) {
    const it = ITEMS[id];
    assert.ok(it && it.price > 0 && it.rarity === 0 && it.rank === 10 && !it.star && !it.src, id);
    assert.ok(isShopItem(id), `${id}: ★1`);
    assert.ok(PART3_LATE_ITEMS.has(id), `${id}: 前の 章の 店の いちばん よい 品に まざらない`);
    assert.ok(ITEM_KANA[id], `${id}: 読みがな`);
    assert.ok(!it.resist?.water, `${id}: 水に 強い 装備は 作らない`);
  }
  assert.ok(C12A_WEAPON_K.lo >= 2.1 && C12A_WEAPON_K.hi <= 2.28);
  assert.ok(C12A_SHOP_K.lo > C11D_SHOP_K.hi, '前の 幕の 店より 1だん 上');
  assert.deepEqual(C12A_SHOP_K, SHOP_RANK_K[17], 'Z班の 店の ランク 17 の k（data/shop-rank.js）と 同じ');
  assert.ok(ITEMS.c12as_sword.atk > ITEMS.c9bs_sword.atk && ITEMS.c12as_axe.atk > ITEMS.c9bs_axe.atk && ITEMS.c12as_staff.atk > ITEMS.c9bs_staff.atk);
  assert.ok(ITEMS.c12as_sword.atk <= ITEMS.c8s_star_sword.atk, '★5 の 剣より 上に しない');
  assert.ok(ITEMS.c12as_mail.def > ITEMS.c11ds_mail.def && ITEMS.c12as_robe.def > ITEMS.c11ds_robe.def && ITEMS.c12as_shield.def > ITEMS.c11ds_shield.def && ITEMS.c12as_helm.def > ITEMS.c11ds_helm.def);
  assert.deepEqual(C12A_KAMOME_ADD, [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR]);
  assert.deepEqual(C12A_CRATER_ADD, C12A_KAMOME_ADD);
  assert.ok(C12A_SHOP_TOOLS.length && C12A_SHOP_TOOLS.every((id) => ITEMS[id]));
});

test('ボスの ごほうび: お金・素材（大ダコのすみ … 鍛冶屋の 効果の わく）・小さな メダル（1人 1まい）。装備は 落とさない', () => {
  const ink = ITEMS[TAKO_INK];
  assert.ok(ink && ink.type === 'mat' && ink.sell > 0 && ITEM_KANA[TAKO_INK]);
  assert.deepEqual(FX_BY_MAT[TAKO_INK], { weapon: 'el_dark', armor: 'evade', plus: 1, n: 1 });
  assert.ok(MONSTERS[C12A_TAKO].drops.bonus.includes(TAKO_INK));
  for (const sp of [...C12A_TRIO, C12A_TAKO, C12A_LEG]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.deepEqual(Object.keys(C12A_MEDAL).sort(), [C12A_MUSA, C12A_TAKO].sort());
  assert.equal(MONSTERS[C12A_MUSA].drops.medal, 'boss_c12a_pocket');
  assert.equal(MONSTERS[C12A_TAKO].drops.medal, 'boss_c12a_octopus');
  const src = readFileSync(new URL('../public/js/shared/world/battles.js', import.meta.url), 'utf8');
  assert.ok(src.includes('drops?.medal') && src.includes('c.medalSpots[medal]'), 'world/battles.js が メダルを わたす');
  for (const id of Object.keys(ITEMS_C12A)) assert.ok(ITEM_KANA[id], id);
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん（長老は 1だん）・40字 くらいまで', () => {
  for (const id of [C12A_BATTLE.pocket, C12A_BATTLE.octopus]) {
    assert.deepEqual(BOSS_HINTS[id], C12A_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C12A_HINT_WHO);
    assert.equal(C12A_HINT_WHO, 'ノクト');
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品の 名前・決めぜりふは 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c12a.js', 'shared/data/abilities-c12a.js', 'shared/battle-c12a.js', 'shared/data/boss-hints-c12a.js', 'client/battle-c12a.js', 'shared/data/items-c12a.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  for (const w of ['ロケット団', 'ムサシ', 'コジロウ', 'ニャース', 'やなかんじ', 'なんだかんだ', '聞かれたら', '世界の破壊', '白い明日', 'ニャーんてな', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  const motto = [...MOTTO.musa, ...MOTTO.koji, ...MOTTO_END].join('');
  assert.ok(motto.includes('ポケット団') && motto.includes('ひとりじめ'));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: ボスは 2倍の こまかさ（名乗りの ポーズ・目を 回す 大ダコ）・背景 4つ・えんしゅつと 音', () => {
  for (const sp of [...C12A_TRIO, C12A_TAKO, C12A_LEG]) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64, sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
    assert.equal(MONSTERS[sp].artScale, 0.5, sp);
  }
  assert.equal(c12aSprite({ species: C12A_MUSA, alive: true }, 0), null, 'ふだんは ふつうの え');
  for (const bg of Object.values(C12A_BG_B)) {
    assert.ok(C12A_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set(Object.values(C12A_ABILITIES).map((a) => a.anim))];
  for (const a of anims) {
    assert.equal(playC12aFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC12aFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C12A_SFX[a], `${a}: 音`);
  }
  for (const a of C12A_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C12A_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
});

test('pub: 名乗りの しるし・足の のこり（がめんへ）', () => {
  const b = battle();
  const musa = memberOf(b, 'musa');
  assert.deepEqual(c12aPub(musa), { c12Kind: 'pocket', role12: 'musa', nanori12: 0, warn12: 0, nanoriLeft12: 0, out12: 0, pocketStage: 1 });
  const o = battle({ id: C12A_BATTLE.octopus });
  const p = c12aPub(bodyOf(o));
  assert.equal(p.c12Kind, 'octo');
  assert.equal(p.legs12, 4);
  assert.equal(p.cut12, 0);
  assert.equal(c12aPub(legsOf(o)[0]).role12, 'leg');
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/monsters-c12a.js', 'public/js/shared/data/abilities-c12a.js', 'public/js/shared/data/encounters-c12a.js', 'public/js/shared/data/companions-c12a.js', 'public/js/shared/data/items-c12a.js', 'public/js/shared/data/boss-hints-c12a.js', 'public/js/shared/battle-c12a.js', 'public/js/client/battle-c12a.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});
