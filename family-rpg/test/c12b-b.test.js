// 第4部 第1章 第2幕「大うずの帯」B班（戦いと 品）のテスト（docs/plan-part4.md の 7-3・7-4・さいごの 実装メモ）
// 名前の 約束・ふつうの 魔物 6しゅ・ヌルリと ニュルリ（1ぴき だけ たおすと おこる）・海の魔女ウズーラ（声を うばう・貝の首飾り・大きく なる）・
// オートの ねらい・人数合わせ・強さ（物さしの 4人）・1回の 攻撃・品（しおさいの 港の 店・ウズーラの貝殻・ごほうび）・ヒント・
// もとの 作品の 言葉を 使わない・絵・背景・えんしゅつ・文字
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
import { mechBoss, canUse } from '../public/js/shared/ai.js';
import { C12B_BATTLE_B as C12B_BATTLE, C12B_TABLE_B, C12B_BG_B } from '../public/js/shared/data/c12b-names-b.js';
import {
  C12B_MINIONS, C12B_RECOLOR_BASE, C12B_RECOLOR_SCALE, C12B_NURURI, C12B_NYURURI, C12B_EELS, C12B_UZURA, C12B_NECK, C12B_MEDAL, C12B_MAT_DROPS, UZURA_BIG_ACTIONS,
} from '../public/js/shared/data/monsters-c12b.js';
import { C12B_ABILITIES, STEAL, GLOW } from '../public/js/shared/data/abilities-c12b.js';
import { ENCOUNTERS_C12B, FIXED_C12B, ZONE_BG_C12B, C12B_ZONES } from '../public/js/shared/data/encounters-c12b.js';
import { FRIENDS_C12B } from '../public/js/shared/data/companions-c12b.js';
import { ITEMS_C12B, C12B_PORT_ARMS, C12B_PORT_TOOLS, C12B_PORT_ADD, UZURA_SHELL, C12B_FX_MATS } from '../public/js/shared/data/items-c12b.js';
import { C12A_SHOP_WEAPONS, C12A_SHOP_ARMOR } from '../public/js/shared/data/items-c12a.js';
import { C12B_BOSS_HINTS, C12B_HINT_WHO } from '../public/js/shared/data/boss-hints-c12b.js';
import {
  c12bConf, c12bTurnStart, c12bAfter, c12bDamage, c12bEffect, c12bPub, c12bTell, c12bPlan, eelsOf, eelOf, uzuraOf, neckOf, voicesOf, knowTarget, stealPick,
} from '../public/js/shared/battle-c12b.js';
import { ch9Run, ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH12_IDS, CH12B_LV, ch12Ready } from '../tools/sim-ch12.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC12bFx } from '../public/js/client/render/battlefx-c12b.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C12B_BG } from '../public/js/client/render/c12b-bg.js';
import { C12B_SCREEN_ANIMS, C12B_ALLY_FX, C12B_SFX, c12bSprite, UZURA_BIG_ART } from '../public/js/client/battle-c12b.js';
import { CH4_ALLY_FX } from '../public/js/client/battle-ch4.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...ORDER_FLAGS.c12a.eels].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C12B_BATTLE.uzura, kinds = ['player', 'player', 'player', 'player'], seed = 3 } = {}) {
  const key = Object.keys(CH12_IDS).find((k) => CH12_IDS[k] === id);
  const four = ch9Party(key, CH12B_LV[key], 'shop');
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
}
const ev0 = () => ({ lines: [], upd: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
// 敵の 番の はじめを n 回（前ぶれの 数え方を 見る）
function turns(b, c, n) {
  let ev = ev0();
  for (let i = 0; i < n; i++) {
    ev = ev0();
    c.telegraph = null;
    c12bTurnStart(b, c, ev, false);
  }
  return ev;
}

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c12b_eels・c12b_uzura）・出現表の id（t12b_sea・t12b_shell）・中みの 魔物・背景・にげられない ボス戦', () => {
  assert.deepEqual(C12B_BATTLE, { eels: 'c12b_eels', uzura: 'c12b_uzura' });
  assert.deepEqual(C12B_TABLE_B, { sea: 't12b_sea', shell: 't12b_shell' });
  assert.deepEqual(groupOf(C12B_BATTLE.eels), [C12B_NURURI, C12B_NYURURI]);
  assert.deepEqual(groupOf(C12B_BATTLE.uzura), [C12B_UZURA, C12B_NECK]);
  for (const id of Object.values(C12B_BATTLE)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C12B[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C12B[C12B_BATTLE.eels].bg, C12B_BG_B.shell);
  assert.equal(FIXED_C12B[C12B_BATTLE.uzura].bg, C12B_BG_B.hall);
  assert.deepEqual(CH12B_LV, { eels: 130, uzura: 131 });
  assert.equal(MONSTERS[C12B_NURURI].lv, 130);
  assert.equal(MONSTERS[C12B_UZURA].lv, 131);
  assert.equal(CH12_IDS.eels, 'c12b_eels');
  assert.equal(CH12_IDS.uzura, 'c12b_uzura');
  assert.ok(['eels', 'uzura'].every(ch12Ready));
  assert.ok(isPart3(C12B_UZURA) && isPart3(C12B_NURURI), '第4部の ボス戦は 時代の 倍率を かけない');
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv129〜131・どれも 仲間に なる（系統配合の 子には ならない）・ランク・素材・技・色がえの 絵', () => {
  assert.equal(C12B_MINIONS.length, 6);
  for (const sp of C12B_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 129 && m.lv <= 131, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C12B[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C12B_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C12B_RECOLOR_BASE[sp];
    const k = C12B_RECOLOR_SCALE[sp] || 1;
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && MONSTER_ART[sp].draw === MONSTER_ART[base].draw, `${sp} は ${base} の 色がえ`);
    assert.deepEqual(MONSTER_ART[sp].size, MONSTER_ART[base].size.map((v) => Math.round(v * k)), `${sp}: 大きさ`);
    assert.ok(Math.max(...MONSTER_ART[sp].size) <= 70, `${sp}: ふつうの 魔物の 大きさ`);
  }
  const ranks = new Set(C12B_MINIONS.map((sp) => MONSTER_RANKS[sp]));
  assert.ok(ranks.size >= 3 && [...ranks].every((r) => 'FEDC'.includes(r)), [...ranks].join(''));
  // 出現表: この 幕の 魔物だけ（海 3・館 3）・背景
  assert.deepEqual(C12B_ZONES, ['t12b_sea', 't12b_shell']);
  const inZone = (z) => new Set(ENCOUNTERS_C12B[z].flatMap((e) => e.group.map(([sp]) => sp)));
  assert.deepEqual([...inZone('t12b_sea')].sort(), ['c12b_jelly', 'c12b_merman', 'c12b_squid']);
  assert.deepEqual([...inZone('t12b_shell')].sort(), ['c12b_conch', 'c12b_coral', 'c12b_siren']);
  for (const z of C12B_ZONES) {
    assert.equal(ENCOUNTER_TABLES[z], ENCOUNTERS_C12B[z]);
    assert.equal(ZONE_BG[z], ZONE_BG_C12B[z]);
  }
  assert.equal(ZONE_BG.t12b_sea, C12B_BG_B.sea);
  assert.equal(ZONE_BG.t12b_shell, C12B_BG_B.shell);
});

// ───────────── ヌルリと ニュルリ ─────────────
test('うつぼ: 2体・しくみの ある ボス・スピカ・はじめの 文・HP が 大きく ちがうと 前ぶれ（1回）', () => {
  const b = battle({ id: C12B_BATTLE.eels });
  assert.equal(b.c12b?.kind, 'eels');
  assert.equal(eelsOf(b).length, 2);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c12bTell(b), 'eels');
  const nu = eelOf(b, 'nururi'), ny = eelOf(b, 'nyururi');
  const hero = b.allies[0];
  // 同じ くらい: 前ぶれ なし
  nu.hp = Math.round(nu.maxHp * 0.6);
  ny.hp = Math.round(ny.maxHp * 0.55);
  let ev = ev0();
  c12bAfter(b, hero, ev);
  assert.ok(!b.c12b.warned && !ev.c12bEelWarn);
  // ニュルリだけ 少ない: 前ぶれ（ヌルリが 目を つり上げる）
  ny.hp = Math.round(ny.maxHp * 0.25);
  ev = ev0();
  c12bAfter(b, hero, ev);
  assert.ok(b.c12b.warned && ev.c12bEelWarn?.id === nu.id && ev.warn);
  assert.match(lines(ev), /つり上げた/);
  assert.equal(c12bPub(nu).eelWarn12b, 1);
  assert.equal(c12bPub(ny).eelWarn12b, 0);
  // 2回めは 出ない
  ev = ev0();
  c12bAfter(b, hero, ev);
  assert.ok(!ev.c12bEelWarn);
  // 知って いる 人の ねらい: HP の わりあいが 多い 方
  assert.equal(knowTarget(b), nu);
});

test('うつぼ: 1ぴき だけ 先に たおすと、のこった 方が おこる（攻撃・速さ）／ 2ひき いっしょに たおすと おこらない', () => {
  const b = battle({ id: C12B_BATTLE.eels, seed: 5 });
  const nu = eelOf(b, 'nururi'), ny = eelOf(b, 'nyururi');
  const hero = b.allies[0];
  const cf = c12bConf(C12B_NURURI, b);
  const rate0 = nu.dmgRate > 0 ? nu.dmgRate : 1;
  const spd0 = nu.speed;
  b.kill(ny);
  const ev = ev0();
  c12bAfter(b, hero, ev);
  assert.ok(nu.c12w.mad && b.c12b.mad === nu.id && ev.c12bMad?.id === nu.id);
  assert.ok(Math.abs(nu.dmgRate - rate0 * cf.mad.atk) < 1e-9, `攻撃 ${nu.dmgRate}`);
  assert.ok(Math.abs(nu.speed - spd0 * cf.mad.spd) < 1e-9, `速さ ${nu.speed}`);
  assert.ok(cf.mad.atk > 1.2 && cf.mad.spd > 1.2);
  assert.match(lines(ev), /おこりだした/);
  assert.equal(c12bPub(nu).mad12b, 1);
  assert.equal(knowTarget(b), nu);
  // おこるのは 1回だけ
  const ev2 = ev0();
  c12bAfter(b, hero, ev2);
  assert.ok(!ev2.c12bMad);
  // のこりも たおす → 勝ち（ふつうの おわり）
  b.kill(nu);
  const ev3 = ev0();
  c12bAfter(b, hero, ev3);
  assert.ok(b.c12b.won && ev3.c12bDown?.kind === 'eels' && ev3.c12bDown.both === false);
  // 2ひき いっしょ（同じ 行動で たおれた）: おこらない
  const b2 = battle({ id: C12B_BATTLE.eels, seed: 6 });
  for (const e of eelsOf(b2)) b2.kill(e);
  const ev4 = ev0();
  c12bAfter(b2, b2.allies[0], ev4);
  assert.ok(!b2.c12b.mad && b2.c12b.won && ev4.c12bDown?.both === true);
  assert.match(lines(ev4), /動かなくなった/);
});

// ───────────── 海の魔女ウズーラ ─────────────
test('ウズーラ: 本体と 貝の首飾り（ねらえる 部分）・前ぶれ → つぎの 番に 声を うばう（マホトーン ＝ 呪文が 使えない）', () => {
  const b = battle();
  const st = b.c12b;
  assert.equal(st.kind, 'uzura');
  const uz = uzuraOf(b), neck = neckOf(b);
  assert.ok(uz && neck && neck.alive && neck.species === C12B_NECK);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp);
  assert.equal(c12bTell(b), 'uzura');
  const cf = c12bConf(C12B_UZURA, b);
  // first 回 動くと 前ぶれ
  let ev = turns(b, uz, cf.steal.first);
  assert.ok(st.warn && ev.c12bWarn, '前ぶれ');
  assert.match(lines(ev), /くちびるにあてた/);
  assert.equal(c12bTell(b), 'steal');
  assert.equal(c12bPub(uz).steal12b, 1);
  assert.equal(c12bPub(neck).steal12b, 1);
  // つぎの 番: 声を うばう（技の こうか）
  ev = ev0();
  uz.telegraph = null;
  c12bTurnStart(b, uz, ev, false);
  assert.equal(uz.telegraph, STEAL);
  const want = stealPick(b);
  ev = ev0();
  b.rng = makeRng(1);
  const want2 = stealPick(b);
  b.rng = makeRng(1);
  c12bEffect(b, uz, ABILITIES[STEAL], ABILITIES[STEAL].effect, ev);
  void want;
  const t = b.get(ev.c12bSteal.id);
  assert.equal(t, want2);
  assert.ok(t.status.silence && st.voices.includes(t.id));
  assert.match(lines(ev), /吸い込まれた/);
  // 呪文を 多く 持つ 人から（呪文の ない 人は えらばれない）
  const spells = (a) => a.abilities.filter((id) => ABILITIES[id]?.kind === 'spell');
  assert.ok(spells(t).length > 0 && spells(t).length === Math.max(...b.allies.map((a) => spells(a).length)));
  const spell = spells(t)[0];
  assert.equal(canUse(b, t, spell), false, '呪文が 使えない');
  assert.deepEqual(voicesOf(b), [t]);
  assert.equal(c12bTell(b), 'voice');
  assert.equal(c12bPub(neck).voices12b, 1);
  assert.equal(c12bPub(neck).voiceNames12b, t.name);
  assert.equal(c12bPub(uz).uzuraStage, 2);
  // 首飾りが 光る 番（声が 聞こえる）
  ev = ev0();
  c12bEffect(b, neck, ABILITIES[GLOW], ABILITIES[GLOW].effect, ev);
  assert.ok(lines(ev).includes(t.name));
});

test('ウズーラ: 首飾りを こわすと 声が もどる・前ぶれも 止まる・しばらくして また つける（経験値は 1回ぶん）・こわれて いる 間は うばえない', () => {
  const b = battle({ seed: 7 });
  const st = b.c12b;
  const uz = uzuraOf(b), neck = neckOf(b);
  const cf = c12bConf(C12B_UZURA, b);
  // 2人の 声を うばう
  for (let i = 0; i < 2; i++) {
    st.warn = false;
    c12bEffect(b, uz, ABILITIES[STEAL], ABILITIES[STEAL].effect, ev0());
  }
  const muted = voicesOf(b);
  assert.equal(muted.length, 2);
  st.warn = true;
  // こわす
  b.kill(neck);
  let ev = ev0();
  c12bAfter(b, b.allies[0], ev);
  assert.ok(neck.c12n.dead && st.breaks === 1 && ev.c12bBreak && !st.warn);
  assert.ok(muted.every((a) => !a.status.silence), '声が もどる');
  assert.deepEqual(st.voices, []);
  assert.match(lines(ev), /もどった/);
  assert.equal(c12bPub(uz).neck12b, 0);
  assert.ok(b.killed.includes(C12B_NECK));
  // こわれて いる 間: 前ぶれは 出ない・うばえない
  for (let i = 0; i < cf.regrow - 1; i++) {
    ev = ev0();
    uz.telegraph = null;
    c12bTurnStart(b, uz, ev, false);
    assert.ok(!st.warn && !neck.alive, `${i}`);
  }
  ev = ev0();
  c12bEffect(b, uz, ABILITIES[STEAL], ABILITIES[STEAL].effect, ev);
  assert.equal(voicesOf(b).length, 0, 'こわれて いる 間は うばえない');
  // regrow 回めで また つける
  ev = ev0();
  uz.telegraph = null;
  c12bTurnStart(b, uz, ev, false);
  assert.ok(neck.alive && neck.hp === neck.maxHp && ev.c12bRegrow);
  assert.match(lines(ev), /新しい/);
  assert.equal(b.killed.filter((s) => s === C12B_NECK).length, 0, '経験値は 1回ぶんだけ');
  assert.equal(st.regrows, 1);
});

test('ウズーラ: HP 半分で 大きく なる（え と 技の 種類だけ）・HP 1 で もとの 大きさに しぼむ（勝ち・声も もどる）', () => {
  const b = battle({ seed: 9 });
  const st = b.c12b;
  const uz = uzuraOf(b), neck = neckOf(b);
  const hero = b.allies[0];
  const atk0 = uz.atk, def0 = uz.dfn, spd0 = uz.speed;
  c12bEffect(b, uz, ABILITIES[STEAL], ABILITIES[STEAL].effect, ev0());
  const muted = voicesOf(b)[0];
  uz.hp = Math.floor(uz.maxHp * 0.5);
  const ev = ev0();
  c12bAfter(b, hero, ev);
  assert.ok(st.big && ev.c12bBig);
  assert.deepEqual(uz.actions.map((a) => a.id), UZURA_BIG_ACTIONS.map((a) => a.id));
  assert.ok(uz.atk === atk0 && uz.dfn === def0 && uz.speed === spd0, '強さは かわらない');
  assert.equal(c12bPub(uz).big12b, 1);
  assert.equal(c12bPub(uz).uzuraStage, 3);
  for (const a of UZURA_BIG_ACTIONS) assert.ok(ABILITIES[a.id], a.id);
  // 2回めは ない
  const ev1 = ev0();
  c12bAfter(b, hero, ev1);
  assert.ok(!ev1.c12bBig);
  // HP 1 で しぼむ
  const ev2 = ev0();
  const d = c12bDamage(b, hero, uz, 9999999, {}, ev2);
  assert.equal(d, uz.hp - 1);
  assert.ok(st.won && b.pendingEnd?.outcome === 'win' && uz.alive && !neck.alive);
  assert.ok(!muted.status.silence, '声が もどる');
  assert.match(lines(ev2), /しぼんで/);
  assert.equal(b.killed.filter((s) => s === C12B_UZURA).length, 1);
  assert.equal(c12bPub(uz).uDown12b, 1);
  assert.equal(c12bTell(b), null);
});

test('オートの ねらい: 声が うばわれて いる 間は 完全オートの 人も 首飾りへ・知って いる 人は 前ぶれの 間も・ふだんは 本体', () => {
  const b = battle({ seed: 11 });
  const st = b.c12b;
  const uz = uzuraOf(b), neck = neckOf(b);
  const a = b.allies.find((x) => x.abilities.length);
  const atk = (bb, c) => ({ type: 'attack', target: uz.id });
  // ふだん: 完全オートは ふつう（null）・知って いる 人は 本体
  assert.equal(c12bPlan(b, a, atk, null), null);
  a.knows9 = 'know';
  assert.deepEqual(c12bPlan(b, a, atk, null), { type: 'attack', target: uz.id });
  // 前ぶれ: 知って いる 人は 首飾り・完全オートは まだ
  st.warn = true;
  assert.deepEqual(c12bPlan(b, a, atk, null), { type: 'attack', target: neck.id });
  delete a.knows9;
  assert.equal(c12bPlan(b, a, atk, null), null);
  st.warn = false;
  // 声が 入って いる: だれでも 首飾り（回復は そのまま）
  c12bEffect(b, uz, ABILITIES[STEAL], ABILITIES[STEAL].effect, ev0());
  assert.deepEqual(c12bPlan(b, a, atk, null), { type: 'attack', target: neck.id });
  const heal = Object.keys(ABILITIES).find((id) => ABILITIES[id].effect?.type === 'heal' && ABILITIES[id].target === 'ally');
  const healCmd = { type: 'ability', id: heal, target: a.id };
  assert.deepEqual(c12bPlan(b, a, () => healCmd, null), healCmd);
  // 首飾りが こわれたら ふつう
  b.kill(neck);
  c12bAfter(b, a, ev0());
  assert.equal(c12bPlan(b, a, atk, null), null);
  // ほかの 戦いでは undefined
  const o = new Battle({ rng: makeRng(1), allies: b.allies.slice(0, 1).map((x) => ({ char: structuredClone(ch9Party('uzura', 131, 'shop')[0]), kind: 'player', controller: 'p', auto: true })), enemies: ['pururin'] });
  assert.equal(c12bPlan(o, o.allies[0], atk, null), undefined);
});

// ───────────── 人数合わせ ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい', () => {
  for (const sp of [C12B_NURURI, C12B_UZURA]) {
    const m = MONSTERS[sp];
    const t = m.c12b;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
    const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  assert.ok(uzuraOf(battle({ kinds: ['player'] })).maxHp < uzuraOf(battle()).maxHp);
  assert.ok(eelOf(battle({ id: C12B_BATTLE.eels, kinds: ['player', 'player', 'player', 'player', 'player'] }), 'nururi').maxHp > eelOf(battle({ id: C12B_BATTLE.eels }), 'nururi').maxHp);
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（店の いちばん よい 品・知って いる 人・2秒）で 勝てる 時も 負ける 時も ある・勝った 時の 平均 3〜8分（tools/sim-ch12.mjs）', { timeout: 900000 }, () => {
  for (const key of ['eels', 'uzura']) {
    const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch9Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4', flags: ORDER_FLAGS.c12a[key], react: 2000, kit: 'shop' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 2 && wins.length <= 8, `${key}: ${wins.length}/8`);
    for (const r of wins) assert.ok(r.seconds <= 600, `${key}: ${r.seconds}秒`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg >= 180 && avg <= 480, `${key}: 勝った 時の 平均 ${Math.round(avg)}秒`);
  }
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 4わり5分・全体 3わり5分 まで … 会心・弱点 なし・おこる 前）', () => {
  for (const id of [C12B_BATTLE.eels, C12B_BATTLE.uzura]) {
    const b = battle({ id, seed: 21 });
    const seen = new Set();
    for (const e of b.enemies) {
      const acts = [...e.actions, ...(e.species === C12B_UZURA ? UZURA_BIG_ACTIONS : [])];
      for (const a of acts) {
        if (seen.has(`${e.species}:${a.id}`)) continue;
        seen.add(`${e.species}:${a.id}`);
        const ab = a.id === 'attack' ? null : ABILITIES[a.id];
        const eff = ab ? (ab.effect.type === 'multi' ? ab.effect.parts[0] : ab.effect) : { type: 'phys', mult: 1 };
        if (eff.type !== 'phys') continue;
        const hits = [];
        for (let s = 0; s < 30; s++) {
          const bb = battle({ id, seed: 100 + s });
          const c = bb.enemies.find((x) => x.species === e.species);
          const t = bb.allies.find((x) => x.maxHp === Math.min(...bb.allies.map((y) => y.maxHp)));
          const ev = { lines: [], upd: [], results: [] };
          const hp0 = t.hp;
          bb.physHit(c, t, { mult: eff.mult, crit: false, acc: 99 }, ev, 'phys');
          hits.push((hp0 - t.hp) / t.maxHp);
        }
        const avg = hits.reduce((s, v) => s + v, 0) / hits.length;
        assert.ok(avg <= 0.46, `${id} ${e.species} ${a.id}: ${(avg * 100).toFixed(0)}%`);
      }
    }
  }
});

// ───────────── 品 ─────────────
test('しおさいの 港の 店: ランク 17 の 品（潮風の 武器 6・防具 5。★1）・道具屋・A班が 足す ならび', () => {
  assert.deepEqual(C12B_PORT_ARMS, [...C12A_SHOP_WEAPONS, ...C12A_SHOP_ARMOR]);
  assert.deepEqual(C12B_PORT_ADD, C12B_PORT_ARMS);
  for (const id of C12B_PORT_ARMS) {
    assert.ok(ITEMS[id] && ITEMS[id].price > 0 && isShopItem(id) && PART3_LATE_ITEMS.has(id), id);
  }
  assert.ok(C12B_PORT_TOOLS.length && C12B_PORT_TOOLS.every((id) => ITEMS[id]));
  // 新しい 装備は 作らない（素材だけ）
  for (const it of Object.values(ITEMS_C12B)) assert.equal(it.type, 'mat');
});

test('ボスの ごほうび: お金・素材（ウズーラの貝殻 … 鍛冶屋の 効果の わく）・小さな メダル（1人 1まい）。装備は 落とさない', () => {
  const shell = ITEMS[UZURA_SHELL];
  assert.ok(shell && shell.type === 'mat' && shell.sell > 0 && ITEM_KANA[UZURA_SHELL] && PART3_LATE_ITEMS.has(UZURA_SHELL));
  assert.deepEqual(FX_BY_MAT[UZURA_SHELL], C12B_FX_MATS[UZURA_SHELL]);
  assert.deepEqual(FX_BY_MAT[UZURA_SHELL], { weapon: 'mana', armor: 'mpregen', plus: 1, n: 1 });
  assert.ok(MONSTERS[C12B_UZURA].drops.bonus.includes(UZURA_SHELL));
  for (const sp of [...C12B_EELS, C12B_UZURA, C12B_NECK]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.deepEqual(Object.keys(C12B_MEDAL).sort(), [C12B_NURURI, C12B_UZURA].sort());
  assert.equal(MONSTERS[C12B_NURURI].drops.medal, 'boss_c12b_eels');
  assert.equal(MONSTERS[C12B_UZURA].drops.medal, 'boss_c12b_uzura');
  for (const id of Object.keys(ITEMS_C12B)) assert.ok(ITEM_KANA[id], id);
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん・40字 くらいまで', () => {
  for (const id of Object.values(C12B_BATTLE)) {
    assert.deepEqual(BOSS_HINTS[id], C12B_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C12B_HINT_WHO);
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
  assert.equal(C12B_HINT_WHO, 'ノクト');
  assert.match(BOSS_HINTS[C12B_BATTLE.uzura].join(''), /首飾り/);
  assert.match(BOSS_HINTS[C12B_BATTLE.eels].join(''), /同じくらい/);
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品の 名前は 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c12b.js', 'shared/data/abilities-c12b.js', 'shared/battle-c12b.js', 'shared/data/boss-hints-c12b.js', 'client/battle-c12b.js', 'shared/data/items-c12b.js', 'shared/data/companions-c12b.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  for (const w of ['アースラ', 'フロットサム', 'ジェットサム', 'アリエル', 'リトル・マーメイド', 'トリトン', 'オクタリア', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  assert.ok(strings.includes('ウズーラ') && strings.includes('ヌルリ') && strings.includes('ニュルリ'));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: うつぼ（ふつう・おこった）・ウズーラ（2倍の こまかさ・首飾りの ない すがた・しぼんだ すがた・大きく なった すがた）・首飾り・背景 3つ・えんしゅつと 音', () => {
  for (const sp of [C12B_NURURI, C12B_NYURURI, `${C12B_NURURI}_mad`, `${C12B_NYURURI}_mad`, C12B_UZURA, C12B_NECK, UZURA_BIG_ART]) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64 && typeof d.draw === 'function', sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
  }
  assert.equal(MONSTERS[C12B_UZURA].artScale, 0.5);
  assert.equal(MONSTERS[C12B_NECK].artScale, 0.5);
  assert.ok(MONSTER_ART[UZURA_BIG_ART].size[0] > MONSTER_ART[C12B_UZURA].size[0], '大きく なった すがたは 大きい');
  // え を かく（コマ 0〜5。大きい すがたは 0〜3）… かく 道具の まね
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 6; f++) MONSTER_ART[C12B_UZURA].draw(g, f);
  for (let f = 0; f < 4; f++) MONSTER_ART[UZURA_BIG_ART].draw(g, f);
  for (let f = 0; f < 2; f++) for (const sp of [C12B_NURURI, `${C12B_NURURI}_mad`, C12B_NECK]) MONSTER_ART[sp].draw(g, f);
  // ふだんは ふつうの え
  assert.equal(c12bSprite({ species: C12B_NURURI, alive: true }, 0), null);
  assert.equal(c12bSprite({ species: C12B_UZURA, alive: true, neck12b: 1 }, 0), null);
  for (const bg of Object.values(C12B_BG_B)) {
    assert.ok(C12B_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set(Object.values(C12B_ABILITIES).map((a) => a.anim))];
  for (const a of anims) {
    assert.equal(playC12bFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC12bFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C12B_SFX[a], `${a}: 音`);
  }
  for (const a of C12B_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C12B_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
});

test('pub: うつぼ・ウズーラ・首飾りの しるし（がめんへ）', () => {
  const b = battle({ id: C12B_BATTLE.eels });
  assert.deepEqual(c12bPub(eelOf(b, 'nururi')), { c12bKind: 'eels', role12b: 'nururi', mad12b: 0, eelWarn12b: 0, eelForm: 1 });
  const u = battle();
  assert.deepEqual(c12bPub(uzuraOf(u)), { c12bKind: 'uzura', big12b: 0, steal12b: 0, voices12b: 0, neck12b: 1, uDown12b: 0, uzuraStage: 1, uzuraForm: 1 });
  assert.deepEqual(c12bPub(neckOf(u)), { c12bKind: 'neck', voices12b: 0, voiceNames12b: '', steal12b: 0, uzuraForm: 1 });
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/c12b-names-b.js', 'public/js/shared/data/monsters-c12b.js', 'public/js/shared/data/abilities-c12b.js', 'public/js/shared/data/encounters-c12b.js', 'public/js/shared/data/companions-c12b.js', 'public/js/shared/data/items-c12b.js', 'public/js/shared/data/boss-hints-c12b.js', 'public/js/shared/battle-c12b.js', 'public/js/client/battle-c12b.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});

// ───────────── 曲（F班の client/audio-c12b.js とつなぐ）─────────────
test('曲: うつぼは c12_eels（おこると だん 1）・ウズーラは c12_uzura（大きく なると だん 1。首飾りの HP では かわらない）', async () => {
  const { battlePhase } = await import('../public/js/client/audio-scene.js');
  const { C12B_TRACKS } = await import('../public/js/client/audio-c12b.js');
  assert.equal(FIXED_ENCOUNTERS[C12B_BATTLE.eels].bgm, 'c12_eels');
  assert.equal(FIXED_ENCOUNTERS[C12B_BATTLE.uzura].bgm, 'c12_uzura');
  assert.ok(C12B_TRACKS.c12_eels && C12B_TRACKS.c12_uzura);
  const snap = (b) => b.enemies.map((e) => ({ species: e.species, side: 'enemy', alive: e.alive, boss: e.boss, hp: e.hp, maxHp: e.maxHp, ...c12bPub(e, b) }));
  // ウズーラ: 首飾りの HP が 半分 いか でも だん 0 → 大きく なると 1
  const b = battle({ seed: 13 });
  neckOf(b).hp = 1;
  assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), 0);
  uzuraOf(b).hp = Math.floor(uzuraOf(b).maxHp * 0.5);
  c12bAfter(b, b.allies[0], ev0());
  assert.equal(battlePhase({ boss: true, enemies: snap(b), monsters: MONSTERS }), 1);
  // うつぼ: HP 半分 いか でも おこるまでは 0 → おこると 1
  const e = battle({ id: C12B_BATTLE.eels, seed: 13 });
  for (const x of eelsOf(e)) x.hp = Math.floor(x.maxHp * 0.3);
  assert.equal(battlePhase({ boss: true, enemies: snap(e), monsters: MONSTERS }), 0);
  e.kill(eelOf(e, 'nyururi'));
  c12bAfter(e, e.allies[0], ev0());
  assert.equal(battlePhase({ boss: true, enemies: snap(e), monsters: MONSTERS }), 1);
});
