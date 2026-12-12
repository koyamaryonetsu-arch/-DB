// 第4部 第2章 第3幕「風の国」B班（戦いと 品）のテスト（docs/plan-part4.md の 13-3・13-4・さいごの 実装メモ）
// 名前の 約束・ふつうの 魔物 6しゅ・空飛ぶ猿の兵たち（つかんで 飛び上がる 前ぶれ・戦いの 外へ 運ぶ・3回 いない・止める）・
// 西の魔女 ウエスティア（ほうきを 回す 前ぶれ・たつまき・風で 弱まる・金のくつ・ほうきが おれる）・
// オート（前ぶれの 間は つかんだ 猿・風の 技）・人数合わせ・強さ（物さしの 4人）・1回の 攻撃・
// 品（店・金のくつ・魔女のほうきの柄・ごほうび）・ヒント・もとの 作品の 言葉を 使わない・絵・背景・えんしゅつ・文字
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
import { reachOk, riftTurn, reachPlan, earthKill } from '../public/js/shared/battle-earth.js';
import { C13C_BATTLE_B, C13C_TABLE_B, C13C_BG_B, C13C_TRACKS_B, C13C_LV_B, C13C_SHOWMON_B, C13C_BOOTS_B } from '../public/js/shared/data/c13c-names-b.js';
import {
  C13C_MINIONS, C13C_RECOLOR_BASE, C13C_RECOLOR_SCALE, C13C_MONKEY, C13C_WITCH, C13C_WITCH_FALL, C13C_MONKEY_N,
  C13C_MEDAL, C13C_MAT_DROPS, MONSTERS_C13C, MONKEYS_NAME, WITCH_NAME,
} from '../public/js/shared/data/monsters-c13c.js';
import { C13C_ABILITIES, GRAB, CARRY, SPIN, TORNADO, STOP } from '../public/js/shared/data/abilities-c13c.js';
import { FIXED_C13C, ZONE_BG_C13C, C13C_ZONES } from '../public/js/shared/data/encounters-c13c.js';
import { FRIENDS_C13C } from '../public/js/shared/data/companions-c13c.js';
import { ITEMS_C13C, BOOTS, BROOM_STICK, C13C_FX_MATS, C13C_TOWN_ARMS, C13C_TOWN_TOOLS, C13C_SHOP_RANK } from '../public/js/shared/data/items-c13c.js';
import { C13B_TOWN_ARMS, C13B_TOWN_TOOLS } from '../public/js/shared/data/items-c13b.js';
import { C13C_BOSS_HINTS, C13C_HINT_WHO } from '../public/js/shared/data/boss-hints-c13c.js';
import {
  c13cConf, c13cTurnStart, c13cAfter, c13cEffect, c13cPub, c13cTell, c13cPlan, c13cItemCheck, c13cUseItem, c13cDamage,
  monkeysOf, monkeysUp, grabberOf, carriedAllies, witchOf, spinWarn, bootsReady, knowTarget, isWindCmd, CARRY_KIND, BOOTS_PREP,
} from '../public/js/shared/battle-c13c.js';
import { prepReady } from '../public/js/shared/data/quests-v2.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH13_IDS, CH13C_LV, ch13Ready, ch13Run } from '../tools/sim-ch13.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC13cFx } from '../public/js/client/render/battlefx-c13c.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C13C_BG } from '../public/js/client/render/c13c-bg.js';
import { C13C_SCREEN_ANIMS, C13C_ALLY_FX, C13C_SFX, c13cSprite, c13cArtOf, FALL_ART, c13cItemEntries } from '../public/js/client/battle-c13c.js';
import { CH4_ALLY_FX, ch4ItemEntries, ch4ItemInfo } from '../public/js/client/battle-ch4.js';
import { TRAP_LABEL, trappedOthers } from '../public/js/client/battle-earth.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...ORDER_FLAGS.c13c.witch].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C13C_BATTLE_B.witch, kinds = ['player', 'player', 'player', 'player'], seed = 3, hooks = {} } = {}) {
  const key = Object.keys(CH13_IDS).find((k) => CH13_IDS[k] === id);
  const four = ch9Party(key, CH13C_LV[key], 'shop');
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f], ...hooks } });
}
const mbattle = (o = {}) => battle({ id: C13C_BATTLE_B.monkeys, ...o });
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
// 敵の 番の はじめ（telegraph を けしながら 1回）
function turn(b, c) {
  const ev = ev0();
  c.telegraph = null;
  c13cTurnStart(b, c, ev, false);
  return ev;
}
const use = (b, c, id) => {
  const ev = ev0();
  c.telegraph = null;
  c13cEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev);
  return ev;
};
// 猿の兵を 前ぶれまで すすめて つかませる（つかんだ さるを かえす）
function doGrab(b) {
  const ms = monkeysUp(b);
  for (let i = 0; i < 30; i++) {
    const m = ms[i % ms.length];
    turn(b, m);
    if (m.telegraph === GRAB) {
      use(b, m, GRAB);
      return m;
    }
  }
  assert.fail('前ぶれが 来ない');
}
// 魔女を 前ぶれまで すすめて ほうきを 回させる
function doSpin(b) {
  const w = witchOf(b);
  for (let i = 0; i < 10 && w.telegraph !== SPIN; i++) turn(b, w);
  assert.equal(w.telegraph, SPIN, '前ぶれの 番');
  return use(b, w, SPIN);
}
// 味方の 行動を まねる（ダメージを 通す）
function hit(b, c, t, dmg, info = {}) {
  const ev = { t: 'act', id: c.id, ...ev0() };
  const d = c13cDamage(b, c, t, dmg, info, ev);
  t.hp = Math.max(0, t.hp - d);
  if (t.hp <= 0) {
    t.alive = false;
    earthKill(b, t, ev);
  }
  c13cAfter(b, c, ev);
  return ev;
}
const windId = (c) => c.abilities.find((id) => isWindCmd(c, { type: 'ability', id }));

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c13c_monkeys・c13c_witch）・出現表の id（t13c_road・t13c_village・t13c_tower）・中み・背景・曲・Lv・にげられない・フィールドの 絵・金のくつ', () => {
  assert.deepEqual(C13C_BATTLE_B, { monkeys: 'c13c_monkeys', witch: 'c13c_witch' });
  assert.deepEqual(C13C_TABLE_B, { road: 't13c_road', village: 't13c_village', tower: 't13c_tower' });
  assert.deepEqual(groupOf(C13C_BATTLE_B.monkeys), [C13C_MONKEY, C13C_MONKEY, C13C_MONKEY]);
  assert.equal(C13C_MONKEY_N, 3);
  assert.deepEqual(groupOf(C13C_BATTLE_B.witch), [C13C_WITCH]);
  for (const id of Object.values(C13C_BATTLE_B)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C13C[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C13C[C13C_BATTLE_B.monkeys].bg, C13C_BG_B.tower);
  assert.equal(FIXED_C13C[C13C_BATTLE_B.witch].bg, C13C_BG_B.top);
  assert.deepEqual(C13C_TRACKS_B, { monkeys: 'c13_monkeys', witch: 'c13_witch' });
  assert.equal(FIXED_C13C[C13C_BATTLE_B.monkeys].bgm, C13C_TRACKS_B.monkeys);
  assert.equal(FIXED_C13C[C13C_BATTLE_B.witch].bgm, C13C_TRACKS_B.witch);
  assert.deepEqual(CH13C_LV, { monkeys: 142, witch: 143 });
  assert.equal(C13C_LV_B.monkeys, 142);
  assert.equal(C13C_LV_B.witch, 143);
  assert.equal(MONSTERS[C13C_MONKEY].lv, 142);
  assert.equal(MONSTERS[C13C_WITCH].lv, 143);
  assert.ok(['monkeys', 'witch'].every(ch13Ready));
  assert.ok([C13C_MONKEY, C13C_WITCH].every(isPart3), '第4部の ボス戦は 時代の 倍率を かけない');
  // フィールドの 絵（A班の showMon）・ほうきが おれた すがたは 数えない 形（図鑑・魔物の 数に 出ない）
  assert.deepEqual(C13C_SHOWMON_B, { monkey: C13C_MONKEY, witch: C13C_WITCH, fall: C13C_WITCH_FALL });
  assert.ok(MONSTERS[C13C_WITCH_FALL] && !Object.keys(MONSTERS).includes(C13C_WITCH_FALL) && !MONSTERS_C13C[C13C_WITCH_FALL]);
  for (const sp of Object.values(C13C_SHOWMON_B)) assert.ok(MONSTER_ART[sp], `${sp}: フィールドの 絵`);
  assert.equal(C13C_BOOTS_B, 'c13c_boots');
  assert.equal(BOOTS, C13C_BOOTS_B);
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv141〜143・どれも 仲間に なる（系統配合の 子には ならない）・ランク F〜C・素材・技・色がえの 絵・出現表（高原 2・村 2・塔 2）', () => {
  assert.equal(C13C_MINIONS.length, 6);
  const names = new Set();
  for (const sp of C13C_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 141 && m.lv <= 143, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    assert.ok(!Object.entries(MONSTERS).some(([k, x]) => k !== sp && x.name === m.name), `${sp}: 名前が かぶらない`);
    names.add(m.name);
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C13C[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C13C_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C13C_RECOLOR_BASE[sp];
    const k = C13C_RECOLOR_SCALE[sp] || 1;
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && MONSTER_ART[sp].draw === MONSTER_ART[base].draw, `${sp} は ${base} の 色がえ`);
    assert.deepEqual(MONSTER_ART[sp].size, MONSTER_ART[base].size.map((v) => Math.round(v * k)), `${sp}: 大きさ`);
    assert.ok(Math.max(...MONSTER_ART[sp].size) <= 70, `${sp}: ふつうの 魔物の 大きさ`);
  }
  assert.equal(names.size, 6);
  const ranks = new Set(C13C_MINIONS.map((sp) => MONSTER_RANKS[sp]));
  assert.deepEqual([...ranks].sort(), ['C', 'D', 'E', 'F']);
  assert.deepEqual(C13C_ZONES, ['t13c_road', 't13c_village', 't13c_tower']);
  const inTable = (t) => [...new Set(ENCOUNTER_TABLES[t].flatMap((e) => e.group.map(([sp]) => sp)))].sort();
  assert.deepEqual(inTable('t13c_road'), ['c13c_crow', 'c13c_sheep']);
  assert.deepEqual(inTable('t13c_village'), ['c13c_imp', 'c13c_mouse']);
  assert.deepEqual(inTable('t13c_tower'), ['c13c_beetle', 'c13c_whirl']);
  assert.deepEqual(ZONE_BG_C13C, { t13c_road: 'c13c_road', t13c_village: 'c13c_road', t13c_tower: 'c13c_tower' });
  for (const [z, bg] of Object.entries(ZONE_BG_C13C)) assert.equal(ZONE_BG[z], bg);
});

// ───────────── 空飛ぶ猿の兵たち ─────────────
test('猿の兵たち: 3びき・しくみの ある ボス・スピカ・grab.first 回 動くと 1ぴきが 前ぶれ（仲間を つかんで 飛び上がる・攻撃 しない・つぎの 番まで 長い）→ つぎの 番に 運ぶ', () => {
  const b = mbattle();
  const st = b.c13c;
  assert.equal(st.kind, 'monkeys');
  assert.equal(monkeysOf(b).length, 3);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c13cTell(b), 'monkeys');
  const cf = c13cConf(C13C_MONKEY, b);
  const ms = monkeysUp(b);
  for (let i = 0; i < cf.grab.first; i++) {
    turn(b, ms[i % 3]);
    assert.ok(!ms[i % 3].telegraph, 'ふつうの 番');
  }
  const m = ms[cf.grab.first % 3];
  turn(b, m);
  assert.equal(m.telegraph, GRAB, 'つぎに 動く さるが 前ぶれ');
  const ev = use(b, m, GRAB);
  const who = b.get(st.who);
  assert.ok(grabberOf(b) === m && who?.side === 'ally' && ev.c13cGrab?.who === who.id && ev.warn);
  assert.match(lines(ev), /つかんで飛び上がった/);
  assert.ok(ev.atbAfter <= -cf.grab.wait, 'つぎの 番まで 長い（止める ための 間）');
  assert.equal(c13cTell(b), 'grab');
  assert.deepEqual(c13cPub(m), { c13cKind: 'monkey', grab13c: 1, grabWho13c: who.name });
  assert.deepEqual(c13cArtOf({ species: C13C_MONKEY, alive: true, grab13c: 1 }, 1), { sp: C13C_MONKEY, frame: 3 });
  // つぎの 番: 運ぶ
  turn(b, m);
  assert.equal(m.telegraph, CARRY);
  const ev2 = use(b, m, CARRY);
  assert.ok(who.status.rift?.kind === CARRY_KIND && ev2.c13cCarry?.who === who.id && st.carries === 1 && !st.grab);
  assert.match(lines(ev2), /遠くへ運んでいった/);
  assert.deepEqual(carriedAllies(b), [who]);
  assert.equal(c13cTell(b), 'monkeys');
});

test('猿の兵たち: 運ばれた 人は 戦いの 外（敵から ねらわれない・「手をのばす」では もどせない・回復も 届かない）・自分の 番 grab.away 回で もどる', () => {
  const b = mbattle();
  const m = doGrab(b);
  const who = b.get(b.c13c.who);
  turn(b, m);
  use(b, m, CARRY);
  assert.ok(hiddenFrom(m, who), '敵から ねらえない');
  assert.ok(!b.sideOf(m, false).includes(who));
  assert.ok(!hiddenFrom(b.allies.find((x) => x !== who), who), '味方からは 見える');
  const other = b.allies.find((x) => x !== who && x.alive);
  assert.equal(reachOk(b, other, { type: 'reach', target: who.id }).ok, false, '手を のばせない');
  assert.equal(reachPlan(b, other), null, 'オートも 手を のばさない');
  // 画面: 「運ばれた」の しるし・手を のばす 相手に 出さない
  assert.equal(TRAP_LABEL[CARRY_KIND], '運ばれた');
  assert.deepEqual(trappedOthers({ allies: () => [{ id: 'x', alive: true, trap: CARRY_KIND }] }, { id: 'y' }), []);
  const away = c13cConf(C13C_MONKEY, b).grab.away;
  for (let i = 1; i <= away; i++) {
    const ev = ev0();
    riftTurn(b, who, ev);
    if (i < away) {
      assert.ok(who.status.rift, `${i}回め: まだ いない`);
      assert.match(lines(ev), /空の上/);
    } else {
      assert.ok(!who.status.rift, `${i}回め: もどる`);
      assert.match(lines(ev), /もどってきた/);
      assert.ok(ev.c13cBack);
    }
  }
  assert.equal(b.c13c.returns, 1);
});

test('猿の兵たち: 前ぶれの 間に つかんだ さるを 大きく へらす（grab.drop）か 倒すと 手を 離す・少しでは 離さない・ほかの さるに 当てても 離さない', () => {
  const b = mbattle();
  const m = doGrab(b);
  const a = b.allies[0];
  const cf = c13cConf(C13C_MONKEY, b);
  const others = monkeysUp(b).filter((x) => x !== m);
  hit(b, a, others[0], Math.round(others[0].maxHp * 0.5));
  assert.equal(grabberOf(b), m, 'ほかの さるでは 離さない');
  hit(b, a, m, Math.round(m.maxHp * cf.grab.drop * 0.4));
  assert.equal(grabberOf(b), m, '少しでは 離さない');
  const ev = hit(b, a, m, Math.round(m.maxHp * cf.grab.drop * 0.7));
  assert.equal(grabberOf(b), null, 'たまった ダメージで 離す');
  assert.ok(ev.c13cDrop?.how === 'hit' && b.c13c.stops === 1);
  assert.match(lines(ev), /手を離した/);
  // つぎの 番は ふつう（運ばない）
  turn(b, m);
  assert.notEqual(m.telegraph, CARRY);
  // 倒しても 離す
  const b2 = mbattle({ seed: 7 });
  const m2 = doGrab(b2);
  const ev2 = hit(b2, b2.allies[0], m2, m2.hp + 10);
  assert.ok(!m2.alive && grabberOf(b2) === null && ev2.c13cDrop?.how === 'down');
});

test('猿の兵たち: 運んだ さるが 倒れると その人は もどる・運ばれて いない 人が みんな 倒れると もどる・3びき みんな 倒すと 勝ち（ふつうに 倒れる・メダル）', () => {
  const b = mbattle();
  const m = doGrab(b);
  const who = b.get(b.c13c.who);
  turn(b, m);
  use(b, m, CARRY);
  const ev = hit(b, b.allies.find((x) => x !== who), m, m.hp + 10);
  assert.ok(!who.status.rift, '運んだ さるが 倒れると もどる');
  assert.match(lines(ev), /下ろされた/);
  // 運ばれて いない 人が みんな 倒れた
  const b2 = mbattle({ seed: 9 });
  const m2 = doGrab(b2);
  const who2 = b2.get(b2.c13c.who);
  turn(b2, m2);
  use(b2, m2, CARRY);
  for (const x of b2.allies) if (x !== who2) Object.assign(x, { alive: false, hp: 0 });
  const ev2 = ev0();
  c13cAfter(b2, m2, ev2);
  assert.ok(!who2.status.rift, 'だれも いない 戦いに しない');
  // 3びき みんな 倒す
  const b3 = mbattle({ seed: 11 });
  let last;
  for (const x of monkeysOf(b3)) last = hit(b3, b3.allies[0], x, x.hp + 10);
  assert.ok(b3.c13c.won && last.c13cDown?.kind === 'monkeys');
  assert.match(lines(last), /にげていった/);
  assert.equal(MONSTERS[C13C_MONKEY].drops.medal, C13C_MEDAL[C13C_MONKEY]);
  // だれかが 運ばれて いる 間・のこりが 2人より 少ない 時は つかまない
  const b4 = mbattle({ kinds: ['player'] });
  const ms = monkeysUp(b4);
  for (let i = 0; i < 12; i++) {
    turn(b4, ms[i % 3]);
    assert.notEqual(ms[i % 3].telegraph, GRAB, 'ひとり（スピカ だけ）では つかまない');
  }
});

// ───────────── 西の魔女 ウエスティア ─────────────
test('ウエスティア: 1体・前ぶれ（ほうきを 回す・攻撃 しない・つぎの 番まで 長い）→ つぎの 番に たつまき（みんな ＋ 1人 1回 休み）', () => {
  const b = battle();
  const st = b.c13c;
  assert.equal(st.kind, 'witch');
  const w = witchOf(b);
  assert.ok(w && w.species === C13C_WITCH && b.enemies.length === 1);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp);
  assert.equal(c13cTell(b), 'witch');
  const cf = c13cConf(C13C_WITCH, b);
  for (let i = 0; i < cf.spin.first; i++) {
    turn(b, w);
    assert.ok(!w.telegraph);
  }
  const ev = doSpin(b);
  assert.ok(st.warn && spinWarn(b) && ev.c13cSpin && ev.warn);
  assert.match(lines(ev), /ほうきを、くるくる回し始めた/);
  assert.ok(ev.atbAfter <= -cf.spin.wait);
  assert.equal(c13cTell(b), 'spin');
  assert.equal(c13cPub(w).spin13c, 1);
  assert.equal(c13cPub(w).whirl, true, 'F班の 曲: たつまきの 形');
  assert.deepEqual(c13cArtOf({ species: C13C_WITCH, alive: true, spin13c: 1 }, 0), { sp: C13C_WITCH, frame: 2 });
  turn(b, w);
  assert.equal(w.telegraph, TORNADO);
  for (const a of b.allies) a.atb = 50;
  const hp0 = b.allies.map((a) => a.hp);
  const ev2 = use(b, w, TORNADO);
  assert.ok(b.allies.every((a, i) => a.hp < hp0[i]), 'みんなに 当たる');
  assert.ok(!st.warn && st.tornados === 1 && ev2.c13cTornado?.n === 4 && !ev2.c13cTornado.weak);
  assert.equal(ev2.c13cTornado.rest.length, cf.spin.rest);
  assert.equal(c13cPub(w).whirl, false, 'たつまきの 番が すんだ');
  const r = b.get(ev2.c13cTornado.rest[0]);
  assert.ok(r.atb <= -50 && !r.ready && !r.queued, '1回 休み（ゲージが 1回ぶん もどる）');
  assert.match(lines(ev2), /目を回した/);
  turn(b, w);
  assert.ok(!w.telegraph, 'その つぎは ふつうの 番');
});

test('ウエスティア: 前ぶれの 間に 風の 攻撃を 当てると たつまきが 弱まる（ダメージ 小さく・だれも 休まない）・風で ない 攻撃・前ぶれで ない 時の 風では 弱まらない', () => {
  const b = battle();
  const w = witchOf(b);
  const a = b.allies[0];
  hit(b, a, w, 100, { element: 'wind' });
  assert.equal(b.c13c.weaks, 0, '前ぶれで ない 時の 風');
  doSpin(b);
  hit(b, a, w, 100, { element: 'fire' });
  assert.ok(!b.c13c.weak, '風で ない 攻撃');
  const ev = hit(b, a, w, 100, { element: 'wind' });
  assert.ok(b.c13c.weak && ev.c13cWeak && b.c13c.weaks === 1);
  assert.match(lines(ev), /弱まった/);
  assert.equal(c13cPub(w).weak13c, 1);
  turn(b, w);
  assert.equal(w.telegraph, TORNADO);
  // 弱まった たつまきは 弱まって いない 時より 小さい
  const hp0 = b.allies.map((x) => x.hp);
  const ev2 = use(b, w, TORNADO);
  const weakDmg = b.allies.reduce((s, x, i) => s + hp0[i] - x.hp, 0);
  assert.ok(ev2.c13cTornado.weak && !ev2.c13cTornado.rest.length, 'だれも 休まない');
  const b2 = battle();
  const w2 = witchOf(b2);
  doSpin(b2);
  turn(b2, w2);
  const hp1 = b2.allies.map((x) => x.hp);
  use(b2, w2, TORNADO);
  const fullDmg = b2.allies.reduce((s, x, i) => s + hp1[i] - x.hp, 0);
  assert.ok(weakDmg < fullDmg * 0.7, `弱まった ${weakDmg} < ${fullDmg}`);
});

test('金のくつ（だいじな 物・より道 2.0 の 先回りの わく）: 持って いると 戦いに b.prep・ほうきを 回して いる 間だけ だれでも 使える・その たつまきが 消える（つぎの 番は 何も しない）・1つの 戦いで 1回・品は 消えない', () => {
  const b = battle();
  const w = witchOf(b);
  const a = b.allies[1];
  assert.equal(BOOTS_PREP, 'c2');
  assert.deepEqual(c13cItemCheck(b, a, BOOTS), { ok: false, reason: '持っていない' });
  assert.equal(c13cItemCheck(b, a, 'yakusou'), null, 'ほかの 品は ふつうの きまり');
  b.prep = { [BOOTS_PREP]: 1 };
  assert.equal(c13cPub(w).boots13c, 2);
  assert.equal(c13cItemCheck(b, a, BOOTS).ok, false, '回して いない 時は 使えない');
  doSpin(b);
  assert.ok(bootsReady(b));
  assert.deepEqual(c13cItemCheck(b, a, BOOTS), { ok: true });
  const ev = ev0();
  assert.equal(c13cUseItem(b, a, { type: 'item', id: BOOTS }, ev), true);
  assert.ok(ev.c13cBoots && !b.c13c.warn && b.c13c.stop && b.c13c.bootsUsed && b.c13c.boots === 1);
  assert.ok(!prepReady(b, BOOTS_PREP), '先回りの わくで 1回 へる');
  assert.match(lines(ev), /3回ふみならした/);
  assert.match(lines(ev), /先回りの品の力で、たつまきが1回弱まった/);
  assert.equal(c13cPub(w).boots13c, 1);
  assert.equal(c13cPub(w).stop13c, 1);
  assert.equal(c13cPub(w).whirl, false, '金のくつで 消えた');
  turn(b, w);
  assert.equal(w.telegraph, STOP, 'つぎの 番は ほうきが 止まって 何も しない');
  const hp0 = b.allies.map((x) => x.hp);
  const ev2 = use(b, w, STOP);
  assert.ok(ev2.c13cStop && b.allies.every((x, i) => x.hp === hp0[i]));
  // もう 1回 回しても 使えない
  doSpin(b);
  assert.deepEqual(c13cItemCheck(b, a, BOOTS), { ok: false, reason: 'この戦いでは、もう使った' });
  assert.ok(!ITEMS_C13C[BOOTS], '品の 中みは A班（ここは id だけ）');
});

test('ウエスティア: HP 1 に なると ほうきが おれて 落ちて くる（たおさない・勝ち）・落ちた え（消えない）', () => {
  const b = battle();
  const w = witchOf(b);
  const ev = hit(b, b.allies[0], w, w.hp + 999);
  assert.ok(w.alive && w.hp === 1 && b.c13c.won && b.pendingEnd?.outcome === 'win');
  assert.ok(b.killed.includes(C13C_WITCH));
  assert.match(lines(ev), /ほうきが、まっぷたつに、おれてしまった/);
  assert.equal(ev.c13cDown?.kind, 'witch');
  assert.equal(c13cPub(w).fall13c, 1);
  const c = { species: C13C_WITCH, alive: true, fall13c: 1 };
  assert.deepEqual(c13cArtOf(c, 1), { sp: FALL_ART, frame: 1 });
  assert.equal(c.dead, -1, '消えない');
  assert.equal(c13cTell(b), null);
});

// ───────────── オート ─────────────
test('オート（猿の兵）: 前ぶれの 間は 完全オートの 人・自動の 仲間も つかんだ さるを ねらう・回復は HP の へった 仲間が いる 時だけ・ふだんは ふつう（知って いる 人は HP の 少ない さる）', () => {
  const b = mbattle({ kinds: ['player', 'player', 'support', 'monster'] });
  const atk = { type: 'attack', target: monkeysUp(b)[0].id };
  for (const a of b.allies) assert.equal(c13cPlan(b, a, () => atk), null, 'ふだんの 完全オートは ふつう');
  const m = doGrab(b);
  for (const a of b.allies.filter((x) => x.id !== b.c13c.who)) {
    const cmd = c13cPlan(b, a, () => ({ type: 'attack', target: monkeysUp(b).find((x) => x !== m).id }));
    assert.equal(cmd.target, m.id, `${a.name}: つかんだ さるへ`);
  }
  assert.ok(b.c13c.autoAim > 0);
  // HP の へった 仲間が いる 時の 回復は そのまま
  const heal = b.allies[0].abilities.find((id) => ABILITIES[id]?.effect?.type === 'heal' && ABILITIES[id].target === 'ally');
  if (heal) {
    b.allies[2].hp = 1;
    const cmd = { type: 'ability', id: heal, target: b.allies[2].id };
    assert.deepEqual(c13cPlan(b, b.allies[0], () => cmd), cmd);
  }
  // 知って いる 人の ねらい
  const b2 = mbattle();
  b2.allies[0].knows9 = 'know';
  const ms = monkeysUp(b2);
  ms[2].hp = 100;
  assert.equal(knowTarget(b2), ms[2]);
  assert.equal(c13cPlan(b2, b2.allies[0], () => ({ type: 'attack', target: ms[0].id })).target, ms[2].id);
});

test('オート（ウエスティア）: 前ぶれの 間は だれでも 風の 技・弱まった あとは ふつう・知って いる 人は 2人が 風を えらんで いれば ふつう', () => {
  const b = battle({ kinds: ['player', 'player', 'support', 'monster'] });
  const w = witchOf(b);
  const atk = { type: 'attack', target: w.id };
  assert.equal(c13cPlan(b, b.allies[0], () => atk), null, 'ふだんは ふつう');
  doSpin(b);
  for (const a of b.allies.filter((x) => windId(x))) {
    const cmd = c13cPlan(b, a, () => atk);
    assert.ok(isWindCmd(a, cmd), `${a.name}: 風の 技`);
  }
  assert.ok(b.c13c.autoWind > 0);
  // 知って いる 人: もう 2人が 風を えらんで いれば ふつう
  const k = b.allies[0];
  k.knows9 = 'know';
  const ws = b.allies.filter((x) => x !== k && windId(x)).slice(0, 2);
  if (ws.length === 2) {
    b.queue = ws.map((x) => ({ id: x.id, cmd: { type: 'ability', id: windId(x), target: w.id } }));
    assert.equal(c13cPlan(b, k, () => atk), null);
    b.queue = [];
  }
  hit(b, b.allies[0], w, 10, { element: 'wind' });
  assert.equal(c13cPlan(b, b.allies[1], () => atk), null, '弱まった あとは ふつう');
});

// ───────────── 人数 ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい', () => {
  for (const sp of [C13C_MONKEY, C13C_WITCH]) {
    const t = MONSTERS[sp].c13c;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
  }
  const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
  for (const sp of [C13C_MONKEY, C13C_WITCH]) {
    const m = MONSTERS[sp];
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  assert.ok(witchOf(battle({ kinds: ['player'] })).maxHp < witchOf(battle()).maxHp);
  assert.ok(monkeysOf(mbattle({ kinds: ['player', 'player', 'player', 'player', 'player'] }))[0].maxHp > monkeysOf(mbattle())[0].maxHp);
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（店の いちばん よい 品・知って いる 人・2秒）で 勝てる 時も 負ける 時も ある・勝った 時の 平均 2〜8分（tools/sim-ch13.mjs）', { timeout: 900000 }, () => {
  for (const key of ['monkeys', 'witch']) {
    const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch13Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 2 && wins.length <= 8, `${key}: ${wins.length}/8`);
    for (const r of wins) assert.ok(r.seconds <= 780, `${key}: ${r.seconds}秒`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg >= 120 && avg <= 480, `${key}: 勝った 時の 平均 ${Math.round(avg)}秒`);
  }
});

test('強さ: 全員 完全オートでも 勝てる（つかんだ 猿を ねらう・前ぶれの 間は 風）・完全オートでも 8分 いない', { timeout: 900000 }, () => {
  for (const key of ['monkeys', 'witch']) {
    const res = [0, 1, 2, 3, 4, 5].map((i) => ch13Run(key, LV9[key], 'auto', 9090 + i * 7919, { party: 'p4' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 1, `${key} 完全オート: ${wins.length}/6`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg < 480, `${key} 完全オート: ${Math.round(avg)}秒`);
    assert.ok(res.reduce((t, r) => t + (r.mAuto || r.wAuto || 0), 0) > 0, `${key}: オートで しくみを 使った`);
  }
});

test('強さ: 知って いる 人が 金のくつを 持って いると、ほうきを 回して いる 時に 使う（1回）', { timeout: 600000 }, () => {
  const res = [0, 1, 2].map((i) => ch13Run('witch', LV9.witch, 'know', 9090 + i * 7919, { party: 'p4', boots: true }));
  for (const r of res) assert.ok(r.wBoots === 1 || (r.wSpin || 0) === 0, `くつ ${r.wBoots}`);
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 4わり6分 まで … 会心・弱点 なし・ちょくせつ 攻撃）', () => {
  for (const id of Object.values(C13C_BATTLE_B)) {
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
  // 弱まった たつまき（いちばん 少ない 最大HP の 人に 対して）
  const hits = [];
  for (let s = 0; s < 20; s++) {
    const b = battle({ seed: 200 + s });
    const w = witchOf(b);
    doSpin(b);
    b.c13c.weak = true;
    const t = b.allies.find((x) => x.maxHp === Math.min(...b.allies.map((y) => y.maxHp)));
    const hp0 = t.hp;
    turn(b, w);
    use(b, w, TORNADO);
    hits.push((hp0 - t.hp) / t.maxHp);
  }
  assert.ok(hits.reduce((s, v) => s + v, 0) / hits.length <= 0.46, '弱まった たつまき');
});

// ───────────── 品 ─────────────
test('ウィンデルの 店: ランク 17 の まま（ランプールと 同じ ならび。新しい 装備は 作らない）・金のくつ（A班の だいじな 物）・魔女のほうきの柄（鍛冶屋の 効果の わく）', () => {
  assert.deepEqual(C13C_TOWN_ARMS, C13B_TOWN_ARMS);
  assert.deepEqual(C13C_TOWN_TOOLS, C13B_TOWN_TOOLS);
  assert.equal(C13C_SHOP_RANK, 17);
  for (const it of Object.values(ITEMS_C13C)) assert.equal(it.type, 'mat', '装備は 作らない');
  const br = ITEMS[BROOM_STICK];
  assert.ok(br && br.type === 'mat' && br.sell > 0 && ITEM_KANA[BROOM_STICK] && PART3_LATE_ITEMS.has(BROOM_STICK));
  assert.equal(br.name, '魔女のほうきの柄');
  assert.deepEqual(FX_BY_MAT[BROOM_STICK], C13C_FX_MATS[BROOM_STICK]);
  assert.deepEqual(FX_BY_MAT[BROOM_STICK], { weapon: 'el_wind', armor: 'agi', plus: 1, n: 1 });
  // 金のくつは A班の だいじな 物（ある 時は key）
  if (ITEMS[BOOTS]) assert.equal(ITEMS[BOOTS].type, 'key');
});

test('ボスの ごほうび: お金・素材（魔女のほうきの柄）・小さな メダル（1人 1まい）。装備は 落とさない', () => {
  assert.ok(MONSTERS[C13C_WITCH].drops.bonus.includes(BROOM_STICK));
  for (const sp of [C13C_MONKEY, C13C_WITCH]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.deepEqual(C13C_MEDAL, { [C13C_MONKEY]: 'boss_c13c_monkeys', [C13C_WITCH]: 'boss_c13c_witch' });
  assert.equal(MONSTERS[C13C_WITCH].drops.medal, 'boss_c13c_witch');
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん・40字 くらいまで・ボスは 金のくつの うわさ', () => {
  for (const id of Object.values(C13C_BATTLE_B)) {
    assert.deepEqual(BOSS_HINTS[id], C13C_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C13C_HINT_WHO);
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
  assert.equal(C13C_HINT_WHO, 'ノクト');
  assert.match(BOSS_HINTS[C13C_BATTLE_B.monkeys].join(''), /猿/);
  assert.match(BOSS_HINTS[C13C_BATTLE_B.witch].join(''), /風の技/);
  assert.match(BOSS_HINTS[C13C_BATTLE_B.witch][2], /金のくつ/);
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品・人物の 名前は 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c13c.js', 'shared/data/abilities-c13c.js', 'shared/battle-c13c.js', 'shared/data/boss-hints-c13c.js', 'client/battle-c13c.js', 'shared/data/items-c13c.js', 'shared/data/companions-c13c.js', 'shared/data/encounters-c13c.js', 'shared/data/c13c-names-b.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  for (const w of ['オズ', 'Oz', 'ドロシー', 'Dorothy', 'トト', 'ブリキ', 'かかし', 'エメラルド', 'Wicked', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  assert.ok(strings.includes(WITCH_NAME) && strings.includes(MONKEYS_NAME));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: 猿の兵（2倍の こまかさ・4コマ）・ウエスティア（6コマ）・ほうきが おれた すがた・背景 3つ・えんしゅつと 音', () => {
  for (const sp of [C13C_MONKEY, C13C_WITCH, C13C_WITCH_FALL]) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64 && typeof d.draw === 'function', sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
    assert.equal(MONSTERS[sp].artScale, 0.5, `${sp}: 2倍の こまかさ`);
  }
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 4; f++) MONSTER_ART[C13C_MONKEY].draw(g, f);
  for (let f = 0; f < 6; f++) MONSTER_ART[C13C_WITCH].draw(g, f);
  for (let f = 0; f < 2; f++) MONSTER_ART[C13C_WITCH_FALL].draw(g, f);
  // ふだんは ふつうの え
  assert.equal(c13cSprite({ species: C13C_MONKEY, alive: true }, 0), null);
  assert.equal(c13cSprite({ species: C13C_WITCH, alive: true }, 0), null);
  assert.deepEqual(c13cArtOf({ species: C13C_WITCH, alive: true, spin13c: 1, weak13c: 1 }, 0), { sp: C13C_WITCH, frame: 4 });
  assert.deepEqual(c13cArtOf({ species: C13C_WITCH, alive: true, stop13c: 1 }, 1), { sp: C13C_WITCH, frame: 5 });
  for (const bg of Object.values(C13C_BG_B)) {
    assert.ok(C13C_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set([...Object.values(C13C_ABILITIES).map((a) => a.anim), 'c13w_boots'])];
  for (const a of anims) {
    assert.equal(playC13cFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC13cFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C13C_SFX[a], `${a}: 音`);
  }
  for (const a of C13C_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C13C_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
});

test('道具の 一覧: 金のくつは 持って いる 戦いだけ（魔女の pub の boots13c）・ほうきを 回して いる 間は 光る（今だ！）・ほかの 時は うすい・使った あとは うすい', () => {
  const scene = (boots, spin, used = false) => ({ game: { me: { keyItems: [], items: [] } }, enemies: () => [{ species: C13C_WITCH, alive: true, c13cKind: 'witch', spin13c: spin ? 1 : 0, boots13c: boots }], bootsUsed13c: used });
  assert.deepEqual(c13cItemEntries(scene(0, true), {}), [], '持って いない');
  const on = c13cItemEntries(scene(2, true), {});
  assert.equal(on.length, 1);
  assert.ok(on[0].value === BOOTS && !on[0].disabled && on[0].cls === 'k-dual' && /今だ/.test(on[0].html), '光る');
  assert.ok(c13cItemEntries(scene(2, false), {})[0].disabled, '回して いない 時は うすい');
  assert.ok(c13cItemEntries(scene(1, true), {})[0].disabled, '使った あと');
  const sc = { ...scene(2, true), mirror: null };
  assert.ok(ch4ItemEntries(sc, {}).some((x) => x.value === BOOTS));
  assert.match(ch4ItemInfo(BOOTS), /たつまきを消す/);
});

test('pub: 猿の兵・ウエスティアの しるし（がめんへ）', () => {
  const m = monkeysOf(mbattle())[0];
  assert.deepEqual(c13cPub(m), { c13cKind: 'monkey', grab13c: 0, grabWho13c: '' });
  const w = witchOf(battle());
  assert.deepEqual(c13cPub(w), { c13cKind: 'witch', spin13c: 0, weak13c: 0, stop13c: 0, fall13c: 0, whirl: false, boots13c: 0 });
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/c13c-names-b.js', 'public/js/shared/data/monsters-c13c.js', 'public/js/shared/data/abilities-c13c.js', 'public/js/shared/data/encounters-c13c.js', 'public/js/shared/data/companions-c13c.js', 'public/js/shared/data/items-c13c.js', 'public/js/shared/data/boss-hints-c13c.js', 'public/js/shared/battle-c13c.js', 'public/js/client/battle-c13c.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});
