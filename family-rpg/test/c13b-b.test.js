// 第4部 第2章 第2幕「明かりの国」B班（戦いと 品）のテスト（docs/plan-part4.md の 12-3・12-4・さいごの 実装メモ）
// 名前の 約束・ふつうの 魔物 6しゅ・城の門番 フランケボルト（雷を ためる 前ぶれ・雷で しびれる・すわりこむ）・
// 夜の伯爵 ドラキュロン（マントを 広げる 前ぶれ・こうもりの むれ・まとめて たおすと ふらつく・集まって もどる・顔を かくす）・
// 朝日のかけら・オート（前ぶれの 間は 雷・こうもりの 間は 全体攻撃）・人数合わせ・強さ（物さしの 4人）・1回の 攻撃・
// 品（店・朝日のかけら・伯爵の黒いマント地・ごほうび）・ヒント・もとの 作品の 言葉を 使わない・絵・背景・えんしゅつ・文字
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
import { hiddenFrom } from '../public/js/shared/battle-ch4.js';
import { C13B_BATTLE_B, C13B_TABLE_B, C13B_BG_B, C13B_TRACKS_B, C13B_LV_B, C13B_SHOWMON_B, C13B_DAWN_B } from '../public/js/shared/data/c13b-names-b.js';
import {
  C13B_MINIONS, C13B_RECOLOR_BASE, C13B_RECOLOR_SCALE, C13B_FRANKEN, C13B_DRACUL, C13B_DRACUL_HIDE, C13B_SWARM, C13B_SWARM_BASE, C13B_SWARM_SCALE,
  C13B_MEDAL, C13B_MAT_DROPS, MONSTERS_C13B,
} from '../public/js/shared/data/monsters-c13b.js';
import { C13B_ABILITIES, CHARGE, SMASH, STUN, CLOAK, BATS, GATHER, DAZE } from '../public/js/shared/data/abilities-c13b.js';
import { FIXED_C13B, ZONE_BG_C13B, C13B_ZONES } from '../public/js/shared/data/encounters-c13b.js';
import { FRIENDS_C13B } from '../public/js/shared/data/companions-c13b.js';
import { ITEMS_C13B, DAWN, CAPE_CLOTH, C13B_FX_MATS, C13B_TOWN_ARMS, C13B_TOWN_TOOLS, C13B_SHOP_RANK } from '../public/js/shared/data/items-c13b.js';
import { C13A_TOWN_ARMS, C13A_TOWN_TOOLS } from '../public/js/shared/data/items-c13a.js';
import { C13B_BOSS_HINTS, C13B_HINT_WHO } from '../public/js/shared/data/boss-hints-c13b.js';
import {
  c13bConf, c13bTurnStart, c13bAfter, c13bEffect, c13bPub, c13bTell, c13bPlan, c13bItemCheck, c13bUseItem,
  frankenOf, draculOf, batsOf, batsUp, chargeWarn, swarmOn, dawnReady, knowTarget, isWideCmd, DAWN_PREP,
} from '../public/js/shared/battle-c13b.js';
import { QV_PREP, applyPrep, prepReady } from '../public/js/shared/data/quests-v2.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH13_IDS, CH13B_LV, ch13Ready, ch13Run } from '../tools/sim-ch13.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC13bFx } from '../public/js/client/render/battlefx-c13b.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C13B_BG } from '../public/js/client/render/c13b-bg.js';
import { C13B_SCREEN_ANIMS, C13B_ALLY_FX, C13B_SFX, c13bSprite, c13bArtOf, HIDE_ART, c13bItemEntries, c13bBurrowArt } from '../public/js/client/battle-c13b.js';
import { CH4_ALLY_FX, ch4ItemEntries } from '../public/js/client/battle-ch4.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...ORDER_FLAGS.c13b.dracul].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C13B_BATTLE_B.dracul, kinds = ['player', 'player', 'player', 'player'], seed = 3, hooks = {} } = {}) {
  const key = Object.keys(CH13_IDS).find((k) => CH13_IDS[k] === id);
  const four = ch9Party(key, CH13B_LV[key], 'shop');
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f], ...hooks } });
}
const fbattle = (o = {}) => battle({ id: C13B_BATTLE_B.franken, ...o });
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
// 敵の 番の はじめ（telegraph を けしながら 1回）
function turn(b, c) {
  const ev = ev0();
  c.telegraph = null;
  c13bTurnStart(b, c, ev, false);
  return ev;
}
const use = (b, c, id) => {
  const ev = ev0();
  c.telegraph = null;
  c13bEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev);
  return ev;
};
// 本体を 前ぶれまで すすめて、その 技を 使う
function doWarn(b, id) {
  const e = frankenOf(b) || draculOf(b);
  for (let i = 0; i < 10 && e.telegraph !== id; i++) turn(b, e);
  assert.equal(e.telegraph, id, '前ぶれの 番');
  return use(b, e, id);
}
// ドラキュロンを こうもりの むれに する
function toBats(b) {
  doWarn(b, CLOAK);
  const d = draculOf(b);
  turn(b, d);
  assert.equal(d.telegraph, BATS);
  return use(b, d, BATS);
}
// 味方の 行動を まねる（b.actCmd・b.cur … 全体攻撃か どうか）
function act(b, c, cmd, fn) {
  const ev = { t: 'act', id: c.id, ...ev0() };
  b.actCmd = cmd;
  b.cur = ev;
  fn(ev);
  c13bAfter(b, c, ev);
  b.cur = null;
  return ev;
}
const wideId = (c) => c.abilities.find((id) => ABILITIES[id]?.target === 'enemies' && ['phys', 'magic'].includes(ABILITIES[id].effect.type));

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c13b_franken・c13b_dracul）・出現表の id（t13b_road・t13b_village・t13b_castle）・中み・背景・曲・Lv・にげられない・フィールドの 絵・朝日のかけら', () => {
  assert.deepEqual(C13B_BATTLE_B, { franken: 'c13b_franken', dracul: 'c13b_dracul' });
  assert.deepEqual(C13B_TABLE_B, { road: 't13b_road', village: 't13b_village', castle: 't13b_castle' });
  assert.deepEqual(groupOf(C13B_BATTLE_B.franken), [C13B_FRANKEN]);
  assert.deepEqual(groupOf(C13B_BATTLE_B.dracul), [C13B_DRACUL]);
  for (const id of Object.values(C13B_BATTLE_B)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C13B[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C13B[C13B_BATTLE_B.franken].bg, C13B_BG_B.castle);
  assert.equal(FIXED_C13B[C13B_BATTLE_B.dracul].bg, C13B_BG_B.tower);
  assert.equal(FIXED_C13B[C13B_BATTLE_B.franken].bgm, C13B_TRACKS_B.franken);
  assert.equal(FIXED_C13B[C13B_BATTLE_B.dracul].bgm, C13B_TRACKS_B.dracul);
  assert.deepEqual(CH13B_LV, { franken: 140, dracul: 141 });
  assert.equal(C13B_LV_B.franken, 140);
  assert.equal(C13B_LV_B.dracul, 141);
  assert.equal(MONSTERS[C13B_FRANKEN].lv, 140);
  assert.equal(MONSTERS[C13B_DRACUL].lv, 141);
  assert.ok(['franken', 'dracul'].every(ch13Ready));
  assert.ok([C13B_FRANKEN, C13B_DRACUL, C13B_SWARM].every(isPart3), '第4部の ボス戦は 時代の 倍率を かけない');
  // フィールドの 絵（A班の showMon）・顔を かくした すがた・こうもりは 数えない 形（図鑑・魔物の 数に 出ない）
  assert.deepEqual(C13B_SHOWMON_B, { franken: C13B_FRANKEN, dracul: C13B_DRACUL, hide: C13B_DRACUL_HIDE });
  for (const sp of [C13B_DRACUL_HIDE, C13B_SWARM]) assert.ok(MONSTERS[sp] && !Object.keys(MONSTERS).includes(sp) && !MONSTERS_C13B[sp], sp);
  for (const sp of Object.values(C13B_SHOWMON_B)) assert.ok(MONSTER_ART[sp], `${sp}: フィールドの 絵`);
  assert.equal(C13B_DAWN_B, 'c13b_dawn');
  assert.equal(DAWN, C13B_DAWN_B);
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv139〜141・どれも 仲間に なる（系統配合の 子には ならない）・ランク F〜C・素材・技・色がえの 絵・出現表（道 2・村 2・城 2）', () => {
  assert.equal(C13B_MINIONS.length, 6);
  for (const sp of C13B_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 139 && m.lv <= 141, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C13B[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C13B_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C13B_RECOLOR_BASE[sp];
    const k = C13B_RECOLOR_SCALE[sp] || 1;
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && MONSTER_ART[sp].draw === MONSTER_ART[base].draw, `${sp} は ${base} の 色がえ`);
    assert.deepEqual(MONSTER_ART[sp].size, MONSTER_ART[base].size.map((v) => Math.round(v * k)), `${sp}: 大きさ`);
    assert.ok(Math.max(...MONSTER_ART[sp].size) <= 70, `${sp}: ふつうの 魔物の 大きさ`);
  }
  const ranks = new Set(C13B_MINIONS.map((sp) => MONSTER_RANKS[sp]));
  assert.deepEqual([...ranks].sort(), ['C', 'D', 'E', 'F']);
  assert.deepEqual(C13B_ZONES, ['t13b_road', 't13b_village', 't13b_castle']);
  const inTable = (t) => [...new Set(ENCOUNTER_TABLES[t].flatMap((e) => e.group.map(([sp]) => sp)))].sort();
  assert.deepEqual(inTable('t13b_road'), ['c13b_bat', 'c13b_owl']);
  assert.deepEqual(inTable('t13b_village'), ['c13b_candle', 'c13b_cat']);
  assert.deepEqual(inTable('t13b_castle'), ['c13b_armor', 'c13b_gargoyle']);
  assert.deepEqual(ZONE_BG_C13B, { t13b_road: 'c13b_road', t13b_village: 'c13b_road', t13b_castle: 'c13b_castle' });
  for (const [z, bg] of Object.entries(ZONE_BG_C13B)) assert.equal(ZONE_BG[z], bg);
});

// ───────────── フランケボルト ─────────────
test('フランケボルト: 1体・しくみの ある ボス・スピカ・bolt.first 回 動くと 前ぶれ（雷を ためる・攻撃 しない・つぎの 番まで 長い）→ つぎの 番に いなずまハンマー（みんな）', () => {
  const b = fbattle();
  const st = b.c13b;
  assert.equal(st.kind, 'franken');
  const f = frankenOf(b);
  assert.ok(f && f.species === C13B_FRANKEN && b.enemies.length === 1);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c13bTell(b), 'franken');
  const cf = c13bConf(C13B_FRANKEN, b);
  for (let i = 0; i < cf.bolt.first; i++) {
    turn(b, f);
    assert.ok(!f.telegraph, 'ふつうの 番');
  }
  turn(b, f);
  assert.equal(f.telegraph, CHARGE, 'つぎは 前ぶれ');
  const ev = use(b, f, CHARGE);
  assert.ok(st.warn && chargeWarn(b) && ev.c13bCharge && ev.warn);
  assert.match(lines(ev), /頭のボルトに、雷が落ちた/);
  assert.ok(ev.atbAfter <= -cf.bolt.wait, 'つぎの 番まで 長い（雷を 当てる ための 間）');
  assert.equal(c13bTell(b), 'charge');
  assert.equal(c13bPub(f).charge13b, 1);
  assert.deepEqual(c13bArtOf({ species: C13B_FRANKEN, alive: true, charge13b: 1 }, 1), { sp: C13B_FRANKEN, frame: 3 });
  // つぎの 番: いなずまハンマー（みんなに 当たる）
  turn(b, f);
  assert.equal(f.telegraph, SMASH);
  const hp0 = b.allies.map((a) => a.hp);
  const ev2 = use(b, f, SMASH);
  assert.ok(b.allies.every((a, i) => a.hp < hp0[i]), 'みんなに 当たる');
  assert.ok(!st.warn && st.smashes === 1 && ev2.c13bSmash?.n === 4);
  assert.match(lines(ev2), /いなずまハンマー/);
  assert.equal(c13bTell(b), 'franken');
  turn(b, f);
  assert.ok(!f.telegraph, 'その つぎは ふつうの 番');
});

test('フランケボルト: 前ぶれの 間に 雷の 攻撃を 当てると ためすぎて しびれる（大きな 一撃は 出ない・つぎの 番は 休み）・雷で ない 攻撃・前ぶれで ない 時の 雷では しびれない', () => {
  const b = fbattle({ seed: 7 });
  const st = b.c13b;
  const f = frankenOf(b);
  const hero = b.allies[0];
  // 前ぶれで ない 時の 雷
  b.damage(hero, f, 10, ev0(), { element: 'bolt' });
  assert.ok(!st.stun);
  doWarn(b, CHARGE);
  // 雷で ない 攻撃
  b.damage(hero, f, 10, ev0(), { element: 'fire' });
  assert.ok(st.warn && !st.stun, '雷で ない 攻撃では しびれない');
  const ev = ev0();
  b.damage(hero, f, 10, ev, { element: 'bolt' });
  assert.ok(!st.warn && st.stun && st.stuns === 1 && ev.c13bOver && ev.warn);
  assert.match(lines(ev), /ためすぎた/);
  assert.match(lines(ev), /しびれてしまった/);
  assert.equal(c13bTell(b), 'franken');
  assert.equal(c13bPub(f).stun13b, 1);
  // つぎの 番: しびれて 動けない（大きな 一撃は 出ない）
  turn(b, f);
  assert.equal(f.telegraph, STUN);
  const hp0 = b.allies.map((a) => a.hp);
  const ev2 = use(b, f, STUN);
  assert.ok(ev2.c13bStun && b.allies.every((a, i) => a.hp === hp0[i]), 'だれも ダメージを 受けない');
  assert.match(lines(ev2), /しびれて、動けない/);
  assert.ok(!st.stun && st.smashes === 0);
  turn(b, f);
  assert.ok(!f.telegraph, 'その つぎは ふつうの 番');
  assert.deepEqual(c13bArtOf({ species: C13B_FRANKEN, alive: true, stun13b: 1 }, 0), { sp: C13B_FRANKEN, frame: 4 });
});

test('フランケボルト: HP 1 に なると すわりこんで 門を あける（たおさない・勝ち）・すわりこんだ え（消えない）', () => {
  const b = fbattle({ seed: 9 });
  const f = frankenOf(b);
  const ev = ev0();
  b.damage(b.allies[0], f, f.hp + 999, ev, { element: 'phys' });
  assert.ok(f.alive && f.hp === 1, 'たおれない');
  assert.equal(b.pendingEnd?.outcome, 'win');
  assert.equal(ev.c13bDown?.kind, 'franken');
  assert.match(lines(ev), /座りこんだ/);
  assert.match(lines(ev), /門を、ギギギ…と開けた/);
  assert.ok(b.killed.includes(C13B_FRANKEN), '経験値・メダル');
  assert.equal(c13bPub(f).sit13b, 1);
  assert.equal(c13bTell(b), null);
  const c = { species: C13B_FRANKEN, alive: true, sit13b: 1 };
  assert.deepEqual(c13bArtOf(c, 1), { sp: C13B_FRANKEN, frame: 7 });
  assert.equal(c.dead, -1, '消えない');
});

// ───────────── ドラキュロン ─────────────
test('ドラキュロン: 1体・前ぶれ（マントを 広げる）→ こうもりの むれ（3びき）・本体は ねらえない・こうもりは 1体の 攻撃では たおれない', () => {
  const b = battle();
  const st = b.c13b;
  assert.equal(st.kind, 'dracul');
  const d = draculOf(b);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp);
  assert.equal(c13bTell(b), 'dracul');
  const ev = doWarn(b, CLOAK);
  assert.ok(st.warn && ev.c13bCloak && ev.warn);
  assert.match(lines(ev), /マントを、大きく広げた/);
  assert.equal(c13bTell(b), 'cloak');
  assert.equal(c13bPub(d).cloak13b, 1);
  assert.deepEqual(c13bArtOf({ species: C13B_DRACUL, alive: true, cloak13b: 1 }, 0), { sp: C13B_DRACUL, frame: 2 });
  turn(b, d);
  assert.equal(d.telegraph, BATS);
  const ev2 = use(b, d, BATS);
  assert.ok(ev2.c13bBats && ev2.joined?.length === 3 && ev2.atbAfter < 0);
  assert.match(lines(ev2), /こうもりの群れに変わった/);
  const bats = batsUp(b);
  const cf = c13bConf(C13B_DRACUL, b);
  assert.equal(bats.length, cf.swarm.n);
  assert.ok(bats.every((e) => e.species === C13B_SWARM && e.maxHp === Math.round(d.maxHp * cf.swarm.hp)));
  assert.ok(swarmOn(b) && !st.warn);
  assert.equal(c13bTell(b), 'bats');
  // 本体は ねらえない（砂に もぐった 魔物と おなじ）
  const hero = b.allies[0];
  assert.ok(d.alive && d.burrow && hiddenFrom(hero, d));
  assert.ok(!b.sideOf(hero, false).includes(d) && b.sideOf(hero, false).length === 3);
  assert.equal(c13bPub(d).bats13b, 1);
  assert.equal(c13bPub(d).batForm, true, '曲が こうもりの 形に');
  assert.deepEqual(c13bPub(bats[0]), { c13bKind: 'bat' });
  assert.ok(c13bBurrowArt({ bats13b: 1 }) && !c13bBurrowArt({ burrow: 1 }), 'こうもりの 本体は 砂の 山で なく こうもりの うず');
  assert.deepEqual(c13bArtOf({ species: C13B_DRACUL, alive: true, bats13b: 1, burrow: 2 }, 1), { sp: C13B_DRACUL, frame: 5 });
  // 1体の 攻撃では たおれない（HP 1 で ひらりと にげる）
  const t = bats[0];
  const e3 = act(b, hero, { type: 'attack', target: t.id }, (ev) => b.damage(hero, t, t.hp + 999, ev, { element: 'phys' }));
  assert.ok(t.alive && t.hp === 1 && e3.c13bDodge, 'HP 1');
  assert.match(lines(e3), /ひらりと、にげた/);
  assert.ok(swarmOn(b));
});

test('ドラキュロン: こうもりを 全体攻撃で まとめて たおすと 本体に もどって ふらつく（つぎの 番は 休み・守りが 下がる）・こうもりは たおした 数に 入れない', () => {
  const b = battle({ seed: 5 });
  const st = b.c13b;
  const d = draculOf(b);
  toBats(b);
  const hero = b.allies[0];
  const id = wideId(hero);
  assert.ok(id, '全体の 技');
  assert.ok(isWideCmd(hero, { type: 'ability', id }));
  const ev = act(b, hero, { type: 'ability', id }, (e) => { for (const t of batsUp(b)) b.damage(hero, t, t.hp + 999, e, { element: 'phys' }); });
  assert.equal(batsUp(b).length, 0, 'まとめて たおした');
  assert.ok(!swarmOn(b) && !d.burrow && st.daze && st.wides === 1 && ev.c13bBack?.how === 'wide' && ev.warn);
  assert.match(lines(ev), /まとめてやっつけた/);
  assert.match(lines(ev), /ふらふらしている/);
  assert.ok(d.debuffs.def && d.debuffs.def.mult < 1, '守りが 下がる');
  assert.ok(!b.killed.includes(C13B_SWARM), 'こうもりは 数えない');
  assert.ok(!b.pendingEnd, '本体が いる ので 戦いは つづく');
  assert.equal(c13bTell(b), 'dracul');
  assert.equal(c13bPub(d).daze13b, 1);
  assert.equal(c13bPub(d).batForm, false, '本体に もどると 曲も もどる');
  turn(b, d);
  assert.equal(d.telegraph, DAZE);
  const hp0 = b.allies.map((a) => a.hp);
  const ev2 = use(b, d, DAZE);
  assert.ok(ev2.c13bDaze && b.allies.every((a, i) => a.hp === hp0[i]));
  assert.match(lines(ev2), /ふらふらして、動けない/);
  turn(b, d);
  assert.ok(!d.telegraph, 'その つぎは ふつう');
  // 2回めの こうもりは 同じ こうもり（HP は もとどおり）
  const ids = batsOf(b).map((e) => e.id);
  toBats(b);
  assert.deepEqual(batsUp(b).map((e) => e.id), ids);
  assert.ok(batsUp(b).every((e) => e.hp === e.maxHp));
});

test('ドラキュロン: 間に あわないと こうもりが 集まって もどる（ふらつかない・すった 血の ぶん 回復）', () => {
  const b = battle({ seed: 11 });
  const st = b.c13b;
  const d = draculOf(b);
  d.hp = Math.floor(d.maxHp * 0.5);
  toBats(b);
  const bat = batsUp(b)[0];
  const hp0 = b.allies.map((a) => a.hp);
  const ev = ev0();
  b.curCmd = { type: 'ability', id: 'm13d_suck', target: b.allies[1].id };
  c13bEffect(b, bat, ABILITIES.m13d_suck, ABILITIES.m13d_suck.effect, ev);
  const got = hp0[1] - b.allies[1].hp;
  assert.ok(got > 0 && ev.c13bSuck?.got === got && st.drainNow === got, 'ちを すった');
  const dhp = d.hp;
  turn(b, d);
  assert.equal(d.telegraph, GATHER);
  const ev2 = use(b, d, GATHER);
  assert.ok(ev2.c13bGather && !swarmOn(b) && !d.burrow && !st.daze && st.gathers === 1);
  assert.equal(d.hp, dhp + got, 'すった 血の ぶん 回復');
  assert.equal(batsUp(b).length, 0, 'こうもりは 消える');
  assert.match(lines(ev2), /ひとつに集まっていく|一つに集まっていく/);
});

test('朝日のかけら（だいじな 物・より道 2.0 の 先回りの わく）: リーダーが 持って いると 戦いに b.prep・こうもりの 間だけ パーティーの だれでも 使える・すぐ 本体に もどして ふらつかせる・光の ダメージ・しばらく 化けない・1つの 戦いで 1回・品は 消えない', () => {
  // わくの 表（Q1）に 明かりの国の 朝日のかけらが ある
  const p = QV_PREP.find((x) => x.item === DAWN);
  assert.ok(p && p.open && p.fight === C13B_BATTLE_B.dracul && p.id === DAWN_PREP);
  // 持って いない 戦い
  const b0 = battle({ seed: 12 });
  toBats(b0);
  assert.equal(c13bItemCheck(b0, b0.allies[0], DAWN).ok, false, '持って いない');
  assert.equal(c13bPub(draculOf(b0)).dawn13b, 0);
  // 持って いる 戦い（world/battles.js の applyPrep と 同じ 入れ方）
  const b = battle({ seed: 13 });
  const keys = [DAWN];
  assert.deepEqual(applyPrep(b, C13B_BATTLE_B.dracul, (id) => keys.includes(id)).map((x) => x.id), [DAWN_PREP]);
  assert.ok(prepReady(b, DAWN_PREP));
  const st = b.c13b;
  const d = draculOf(b);
  const [a0, a1] = b.allies;
  assert.equal(c13bPub(d).dawn13b, 2);
  assert.equal(c13bItemCheck(b, a0, 'herb'), null, 'ほかの 道具は ふつう');
  assert.equal(c13bItemCheck(b, a0, DAWN).ok, false, 'こうもりで ない 時は 使えない');
  assert.equal(b.validate(a0, { type: 'item', id: DAWN }).ok, false);
  toBats(b);
  assert.ok(dawnReady(b));
  assert.equal(c13bItemCheck(b, a1, DAWN).ok, true, 'パーティーの だれでも');
  assert.equal(b.validate(a0, { type: 'item', id: DAWN }).ok, true);
  const hp0 = d.hp;
  const ev = act(b, a0, { type: 'item', id: DAWN }, (e) => assert.equal(c13bUseItem(b, a0, { type: 'item', id: DAWN }, e), true));
  assert.deepEqual(keys, [DAWN], '品は 消えない');
  assert.ok(!prepReady(b, DAWN_PREP), 'わくの 1回を 使った');
  assert.ok(st.dawnUsed && st.dawns === 1 && ev.c13bDawn && ev.c13bBack?.how === 'dawn');
  assert.ok(!swarmOn(b) && !d.burrow && st.daze && batsUp(b).length === 0);
  assert.equal(hp0 - d.hp, Math.round(d.maxHp * c13bConf(C13B_DRACUL, b).swarm.dawnHit), '朝日の 光の ダメージ');
  assert.match(lines(ev), /朝日のかけらを、高くかかげた/);
  assert.match(lines(ev), /先回りの品の力で/);
  assert.match(lines(ev), /しばらく、こうもりに化けられない/);
  assert.ok(st.acts < 0, 'つぎの マントまで 長い');
  assert.ok(!b.killed.includes(C13B_SWARM));
  assert.equal(c13bPub(d).dawn13b, 1);
  // 1つの 戦いで 1回
  st.acts = 99;
  toBats(b);
  const r = c13bItemCheck(b, a0, DAWN);
  assert.equal(r.ok, false, 'もう 使った');
  assert.match(r.reason, /もう使った/);
  // つぎの 戦いでは また 使える
  const b2 = battle({ seed: 14 });
  applyPrep(b2, C13B_BATTLE_B.dracul, (id) => keys.includes(id));
  toBats(b2);
  assert.equal(c13bItemCheck(b2, b2.allies[0], DAWN).ok, true);
});

test('ドラキュロン: HP 1 に なると「まぶしい…」と マントで 顔を かくす（たおさない・勝ち）・顔を かくした え', () => {
  const b = battle({ seed: 9 });
  const d = draculOf(b);
  const ev = ev0();
  b.damage(b.allies[0], d, d.hp + 999, ev, { element: 'phys' });
  assert.ok(d.alive && d.hp === 1);
  assert.equal(b.pendingEnd?.outcome, 'win');
  assert.equal(ev.c13bDown?.kind, 'dracul');
  assert.match(lines(ev), /まぶしい/);
  assert.match(lines(ev), /顔を隠した/);
  assert.ok(b.killed.includes(C13B_DRACUL));
  assert.equal(c13bPub(d).hide13b, 1);
  assert.equal(c13bTell(b), null);
  const c = { species: C13B_DRACUL, alive: true, hide13b: 1 };
  assert.deepEqual(c13bArtOf(c, 0), { sp: C13B_DRACUL_HIDE, frame: 0 });
  assert.equal(c.dead, -1, '消えない');
  assert.equal(HIDE_ART, C13B_DRACUL_HIDE);
});

// ───────────── オート ─────────────
test('オート（フランケボルト）: 前ぶれの 間は 完全オートの 人・自動の 仲間も 雷の 技で 本体を ねらう・回復は HP の へった 仲間が いる 時だけ・雷の 技が なければ ふつう', () => {
  const b = fbattle({ kinds: ['player', 'support', 'monster', 'player'], seed: 21 });
  const f = frankenOf(b);
  const atk = () => ({ type: 'attack', target: f.id });
  const hero = b.allies.find((x) => x.job === 'hero');
  assert.equal(c13bPlan(b, hero, atk), null, 'ふだんは ふつう');
  doWarn(b, CHARGE);
  const p = c13bPlan(b, hero, atk);
  assert.ok(p?.type === 'ability' && p.target === f.id && ABILITIES[p.id].effect.element === 'bolt', `勇者: 雷の 技 ${p?.id}`);
  assert.ok(b.c13b.autoBolt >= 1);
  // 雷の 技が ない 人は ふつう
  const sage = b.allies.find((x) => !x.abilities.some((id) => ABILITIES[id]?.effect?.element === 'bolt' && ['enemy', 'enemies', 'group'].includes(ABILITIES[id].target)));
  if (sage) assert.equal(c13bPlan(b, sage, atk), null, '雷の 技が ない 人');
  // 回復
  const healCmd = { type: 'ability', id: 'behomara' };
  for (const x of b.allies) x.hp = x.maxHp;
  assert.notDeepEqual(c13bPlan(b, hero, () => healCmd), healCmd, 'みんな 元気なら 雷');
  b.allies[2].hp = Math.floor(b.allies[2].maxHp * 0.2);
  assert.deepEqual(c13bPlan(b, hero, () => healCmd), healCmd, 'HP の へった 仲間の 回復は そのまま');
  // ほかの 戦いでは undefined
  const o = new Battle({ rng: makeRng(1), allies: [{ char: structuredClone(ch9Party('franken', 140, 'shop')[0]), kind: 'player', controller: 'p', auto: true }], enemies: ['pururin'] });
  assert.equal(c13bPlan(o, o.allies[0], atk), undefined);
});

test('オート（ドラキュロン）: こうもりの 間は だれでも 全体攻撃（回復は そのまま）・ふだんは ふつう・知って いる 人の ねらい', () => {
  const b = battle({ kinds: ['player', 'support', 'monster', 'player'], seed: 23 });
  const d = draculOf(b);
  const atk = () => ({ type: 'attack', target: d.id });
  assert.equal(c13bPlan(b, b.allies[0], atk), null, 'ふだんは ふつう');
  assert.equal(knowTarget(b), d);
  toBats(b);
  const bat = batsUp(b)[0];
  const batAtk = () => ({ type: 'attack', target: bat.id });
  for (const x of b.allies) {
    const p = c13bPlan(b, x, batAtk);
    const wide = (x.abilities || []).some((id) => ['enemies', 'group'].includes(ABILITIES[id]?.target) && ['phys', 'magic'].includes(ABILITIES[id].effect.type));
    if (wide) assert.ok(isWideCmd(x, p), `${x.kind}: 全体攻撃 ${JSON.stringify(p)}`);
    else assert.ok(p?.type === 'attack' && batsUp(b).some((e) => e.id === p.target), `${x.kind}: こうもりを たたく`);
  }
  assert.ok(b.c13b.autoWide >= 1);
  assert.ok(batsUp(b).includes(knowTarget(b)), '知って いる 人は こうもり');
  const healCmd = { type: 'ability', id: 'hoimi', target: b.allies[1].id };
  b.allies[1].hp = Math.floor(b.allies[1].maxHp * 0.2);
  assert.deepEqual(c13bPlan(b, b.allies[0], () => healCmd), healCmd, 'HP の へった 仲間の 回復は そのまま');
});

// ───────────── 人数合わせ ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい・こうもりも', () => {
  for (const sp of [C13B_FRANKEN, C13B_DRACUL]) {
    const m = MONSTERS[sp];
    const t = m.c13b;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
  }
  const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
  for (const sp of [C13B_FRANKEN, C13B_DRACUL, C13B_SWARM]) {
    const m = MONSTERS[sp];
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  assert.ok(draculOf(battle({ kinds: ['player'] })).maxHp < draculOf(battle()).maxHp);
  assert.ok(frankenOf(fbattle({ kinds: ['player', 'player', 'player', 'player', 'player'] })).maxHp > frankenOf(fbattle()).maxHp);
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（店の いちばん よい 品・知って いる 人・2秒）で 勝てる 時も 負ける 時も ある・勝った 時の 平均 3〜8分（tools/sim-ch13.mjs）', { timeout: 900000 }, () => {
  for (const key of ['franken', 'dracul']) {
    const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch13Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 2 && wins.length <= 8, `${key}: ${wins.length}/8`);
    for (const r of wins) assert.ok(r.seconds <= 780, `${key}: ${r.seconds}秒`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg >= 180 && avg <= 480, `${key}: 勝った 時の 平均 ${Math.round(avg)}秒`);
  }
});

test('強さ: 全員 完全オートでも 勝てる（雷で しびれさせる・こうもりは 全体攻撃）・完全オートでも 8分 いない', { timeout: 900000 }, () => {
  for (const key of ['franken', 'dracul']) {
    const res = [0, 1, 2, 3, 4, 5].map((i) => ch13Run(key, LV9[key], 'auto', 9090 + i * 7919, { party: 'p4' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 1, `${key} 完全オート: ${wins.length}/6`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg < 480, `${key} 完全オート: ${Math.round(avg)}秒`);
    assert.ok(res.reduce((t, r) => t + (r.fAuto || r.dAuto || 0), 0) > 0, `${key}: オートで しくみを 使った`);
  }
});

test('強さ: 知って いる 人が 朝日のかけらを 持って いると、こうもりの 時に 使う（1回）', { timeout: 600000 }, () => {
  const res = [0, 1, 2].map((i) => ch13Run('dracul', LV9.dracul, 'know', 9090 + i * 7919, { party: 'p4', dawn: true }));
  for (const r of res) assert.ok(r.dDawn === 1 || (r.dSwarm || 0) === 0, `かけら ${r.dDawn}`);
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 4わり6分 まで … 会心・弱点 なし・ちょくせつ 攻撃）', () => {
  for (const id of Object.values(C13B_BATTLE_B)) {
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
  // こうもりの ちを すう
  const b = battle({ seed: 31 });
  toBats(b);
  const bat = batsUp(b)[0];
  const t = b.allies.find((x) => x.maxHp === Math.min(...b.allies.map((y) => y.maxHp)));
  const hits = [];
  for (let s = 0; s < 20; s++) {
    t.hp = t.maxHp;
    const ev = ev0();
    b.curCmd = { type: 'ability', id: 'm13d_suck', target: t.id };
    c13bEffect(b, bat, ABILITIES.m13d_suck, ABILITIES.m13d_suck.effect, ev);
    hits.push((t.maxHp - t.hp) / t.maxHp);
  }
  assert.ok(hits.reduce((s, v) => s + v, 0) / hits.length <= 0.46, 'ちを すう');
});

// ───────────── 品 ─────────────
test('ランプールの 店: ランク 17 の まま（ハーベスタと 同じ ならび。新しい 装備は 作らない）・朝日のかけら（A班の だいじな 物）・伯爵の黒いマント地（鍛冶屋の 効果の わく）', () => {
  assert.deepEqual(C13B_TOWN_ARMS, C13A_TOWN_ARMS);
  assert.deepEqual(C13B_TOWN_TOOLS, C13A_TOWN_TOOLS);
  assert.equal(C13B_SHOP_RANK, 17);
  for (const it of Object.values(ITEMS_C13B)) assert.equal(it.type, 'mat', '装備は 作らない');
  const dw = ITEMS[DAWN];
  assert.ok(dw && dw.type === 'key' && !ITEMS_C13B[DAWN], 'だいじな 物（A班の items-c13b-key.js）');
  assert.equal(dw.name, '朝日のかけら');
  assert.ok(ITEM_KANA[DAWN]);
  const cp = ITEMS[CAPE_CLOTH];
  assert.ok(cp && cp.type === 'mat' && cp.sell > 0 && ITEM_KANA[CAPE_CLOTH] && PART3_LATE_ITEMS.has(CAPE_CLOTH));
  assert.equal(cp.name, '伯爵の黒いマント地');
  assert.deepEqual(FX_BY_MAT[CAPE_CLOTH], C13B_FX_MATS[CAPE_CLOTH]);
  assert.deepEqual(FX_BY_MAT[CAPE_CLOTH], { weapon: 'drain', armor: 'res_dark', plus: 1, n: 1 });
});

test('ボスの ごほうび: お金・素材（伯爵の黒いマント地）・小さな メダル（1人 1まい）。装備は 落とさない', () => {
  assert.ok(MONSTERS[C13B_DRACUL].drops.bonus.includes(CAPE_CLOTH));
  for (const sp of [C13B_FRANKEN, C13B_DRACUL]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.deepEqual(C13B_MEDAL, { [C13B_FRANKEN]: 'boss_c13b_franken', [C13B_DRACUL]: 'boss_c13b_dracul' });
  assert.equal(MONSTERS[C13B_FRANKEN].drops.medal, 'boss_c13b_franken');
  assert.equal(MONSTERS[C13B_DRACUL].drops.medal, 'boss_c13b_dracul');
  assert.ok(!MONSTERS[C13B_SWARM].exp && !MONSTERS[C13B_SWARM].gold, 'こうもりは ごほうび なし');
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん・40字 くらいまで・ボスは 朝日のかけらの うわさ', () => {
  for (const id of Object.values(C13B_BATTLE_B)) {
    assert.deepEqual(BOSS_HINTS[id], C13B_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C13B_HINT_WHO);
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
  assert.equal(C13B_HINT_WHO, 'ノクト');
  assert.match(BOSS_HINTS[C13B_BATTLE_B.franken].join(''), /雷の技/);
  assert.match(BOSS_HINTS[C13B_BATTLE_B.dracul].join(''), /全体攻撃/);
  assert.match(BOSS_HINTS[C13B_BATTLE_B.dracul][2], /朝日のかけら/);
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品・人物の 名前は 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c13b.js', 'shared/data/abilities-c13b.js', 'shared/battle-c13b.js', 'shared/data/boss-hints-c13b.js', 'client/battle-c13b.js', 'shared/data/items-c13b.js', 'shared/data/companions-c13b.js', 'shared/data/encounters-c13b.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  for (const w of ['フランケンシュタイン', 'フランケン', 'ドラキュラ', 'Dracula', 'Frankenstein', 'ヴァンパイア', 'バンパイア', 'トランシルバニア', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  assert.ok(strings.includes('フランケボルト') && strings.includes('ドラキュロン'));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: フランケボルト（2倍の こまかさ・8コマ）・ドラキュロン（8コマ・こうもりの うず）・顔を かくした すがた・こうもり（こうもりんの 色がえ）・背景 3つ・えんしゅつと 音', () => {
  for (const sp of [C13B_FRANKEN, C13B_DRACUL, C13B_DRACUL_HIDE]) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64 && typeof d.draw === 'function', sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
    assert.equal(MONSTERS[sp].artScale, 0.5, `${sp}: 2倍の こまかさ`);
  }
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 8; f++) MONSTER_ART[C13B_FRANKEN].draw(g, f);
  for (let f = 0; f < 8; f++) MONSTER_ART[C13B_DRACUL].draw(g, f);
  for (let f = 0; f < 2; f++) MONSTER_ART[C13B_DRACUL_HIDE].draw(g, f);
  const bat = MONSTER_ART[C13B_SWARM];
  assert.ok(bat?.tint && bat.draw === MONSTER_ART[C13B_SWARM_BASE].draw, 'こうもりんの 色がえ');
  assert.deepEqual(bat.size, MONSTER_ART[C13B_SWARM_BASE].size.map((v) => Math.round(v * C13B_SWARM_SCALE)));
  // ふだんは ふつうの え
  assert.equal(c13bSprite({ species: C13B_FRANKEN, alive: true }, 0), null);
  assert.equal(c13bSprite({ species: C13B_DRACUL, alive: true }, 0), null);
  assert.deepEqual(c13bArtOf({ species: C13B_DRACUL, alive: true, daze13b: 1 }, 0), { sp: C13B_DRACUL, frame: 6 });
  for (const bg of Object.values(C13B_BG_B)) {
    assert.ok(C13B_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set([...Object.values(C13B_ABILITIES).map((a) => a.anim), 'c13d_dawn'])];
  for (const a of anims) {
    assert.equal(playC13bFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC13bFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C13B_SFX[a], `${a}: 音`);
  }
  for (const a of C13B_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C13B_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
});

test('道具の 一覧: 朝日のかけらは 持って いる 戦いだけ（伯爵の pub の dawn13b）・こうもりの 間は 光る（今だ！）・ほかの 時は うすい・使った あとは うすい', () => {
  const scene = (dawn, bats, used = false) => ({ game: { me: { keyItems: [], items: [] } }, enemies: () => (bats ? [{ species: C13B_DRACUL, alive: true, bats13b: 1, c13bKind: 'dracul', dawn13b: dawn }, { species: C13B_SWARM, alive: true, c13bKind: 'bat' }] : [{ species: C13B_DRACUL, alive: true, c13bKind: 'dracul', dawn13b: dawn }]), dawnUsed13b: used });
  const batsE = true;
  const plain = false;
  assert.deepEqual(c13bItemEntries(scene(0, batsE), {}), [], '持って いない');
  const on = c13bItemEntries(scene(2, batsE), {});
  assert.equal(on.length, 1);
  assert.ok(on[0].value === DAWN && !on[0].disabled && on[0].cls === 'k-dual' && /今だ/.test(on[0].html), '光る');
  const off = c13bItemEntries(scene(2, plain), {});
  assert.ok(off[0].disabled, 'こうもりで ない 時は うすい');
  assert.ok(c13bItemEntries(scene(1, batsE), {})[0].disabled, '使った あと');
  // client/battle-ch4.js の 道具の はじめに 入る
  const sc = { ...scene(2, batsE), mirror: null };
  assert.ok(ch4ItemEntries(sc, {}).some((x) => x.value === DAWN));
});

test('pub: フランケボルト・ドラキュロンの しるし（がめんへ）', () => {
  const f = frankenOf(fbattle());
  assert.deepEqual(c13bPub(f), { c13bKind: 'franken', charge13b: 0, stun13b: 0, sit13b: 0 });
  const d = draculOf(battle());
  assert.deepEqual(c13bPub(d), { c13bKind: 'dracul', cloak13b: 0, bats13b: 0, batForm: false, dawn13b: 0, daze13b: 0, hide13b: 0 });
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/c13b-names-b.js', 'public/js/shared/data/monsters-c13b.js', 'public/js/shared/data/abilities-c13b.js', 'public/js/shared/data/encounters-c13b.js', 'public/js/shared/data/companions-c13b.js', 'public/js/shared/data/items-c13b.js', 'public/js/shared/data/boss-hints-c13b.js', 'public/js/shared/battle-c13b.js', 'public/js/client/battle-c13b.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});
