// 第4部 第2章 第4幕「四つの王の約束」B班（戦いと 品）の テスト（docs/plan-part4.md の 14-3・14-4・さいごの B班の 実装メモ）
// ・名前の 約束（戦いの id・出現表の id・背景・曲・Lv・フィールドの 絵・大事な 装備）
// ・ふつうの 魔物 6しゅ・ポケット団（4つの 国の 道具・道具を 持った 人を ねらうと 落とす・降参）・ほしがりの影（しるしを うばう・攻撃を 集めて 取りもどす・湖へ にげる）
// ・オート・人数・強さ（tools/sim-ch13.mjs）・1回の 攻撃の 上限・品（四つの約束の腕輪・ほしがりの影のかけら）・ヒント・絵・背景・えんしゅつ・文字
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
import { REGION_NAMES, isShopItem, rareWhereText, starsOf, traitText } from '../public/js/shared/data/rare-loot.js';
import { itemSources, sourceText } from '../public/js/shared/item-sources.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { mechBoss } from '../public/js/shared/ai.js';
import { C13D_BATTLE_B, C13D_TABLE_B, C13D_BG_B, C13D_TRACKS_B, C13D_LV_B, C13D_SHOWMON_B, C13D_BRACELET_B } from '../public/js/shared/data/c13d-names-b.js';
import {
  MONSTERS_C13D, C13D_MINIONS, C13D_RECOLOR_BASE, C13D_RECOLOR_SCALE, C13D_MAT_DROPS, C13D_TRIO, C13D_MUSA, C13D_NYANJI, C13D_SHADOW, C13D_SHADOW_FLEE,
  C13D_MEDAL, C13D_SEALS, C13D_TOOL_KINDS, SHADOW_NAME, POCKET_NAME,
} from '../public/js/shared/data/monsters-c13d.js';
import { C13D_ABILITIES, TOOL, USE, REACH, STEAL, FLINCH } from '../public/js/shared/data/abilities-c13d.js';
import { FIXED_C13D, ZONE_BG_C13D, C13D_ZONES } from '../public/js/shared/data/encounters-c13d.js';
import { FRIENDS_C13D } from '../public/js/shared/data/companions-c13d.js';
import { ITEMS_C13D, C13D_BRACELET, SHADOW_SHARD, C13D_FX_MATS } from '../public/js/shared/data/items-c13d.js';
import { C12D_NECKLACE } from '../public/js/shared/data/items-c12d.js';
import { C13D_BOSS_HINTS, C13D_HINT_WHO } from '../public/js/shared/data/boss-hints-c13d.js';
import {
  c13dConf, c13dTell, c13dTurnStart, c13dEffect, c13dDamage, c13dAfter, c13dPlan, c13dPub, trioOf, trioUp, holderOf, shadowOf, reachWarn, retakeGauge, stolenOf, knowTarget, TOOLS, SEALS,
} from '../public/js/shared/battle-c13d.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH13_IDS, CH13D_LV, ch13Ready, ch13Run } from '../tools/sim-ch13.mjs';
import { ORDER_FLAGS } from '../tools/sim-ch10.mjs';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { battleBgSpec } from '../public/js/client/render/battlefx.js';
import { playC13dFx } from '../public/js/client/render/battlefx-c13d.js';
import { playC8cFx } from '../public/js/client/render/battlefx-c8c.js';
import { C13D_BG } from '../public/js/client/render/c13d-bg.js';
import { C13D_SCREEN_ANIMS, C13D_ALLY_FX, C13D_SFX, c13dSprite, c13dArtOf, FLEE_ART, drawTool } from '../public/js/client/battle-c13d.js';
import { CH4_ALLY_FX } from '../public/js/client/battle-ch4.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...ORDER_FLAGS.c13d.shadow].map((f) => [f, true]));
// kinds … 味方の 種類（'player' 家族の キャラ・'support' 酒場の 人・'monster' 魔物の 仲間）
function battle({ id = C13D_BATTLE_B.shadow, kinds = ['player', 'player', 'player', 'player'], seed = 3, hooks = {} } = {}) {
  const key = Object.keys(CH13_IDS).find((k) => CH13_IDS[k] === id);
  const four = ch9Party(key, CH13D_LV[key], 'shop');
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f], ...hooks } });
}
const pbattle = (o = {}) => battle({ id: C13D_BATTLE_B.pocket, ...o });
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
// 敵の 番の はじめ（telegraph を けしながら 1回）
function turn(b, c) {
  const ev = ev0();
  c.telegraph = null;
  c13dTurnStart(b, c, ev, false);
  return ev;
}
const use = (b, c, id) => {
  const ev = ev0();
  c.telegraph = null;
  c13dEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev);
  return ev;
};
// ポケット団を 前ぶれまで すすめて 道具を 出させる（道具を 持った 人を かえす）
function doTool(b) {
  const tr = trioUp(b);
  for (let i = 0; i < 30; i++) {
    const m = tr[i % tr.length];
    turn(b, m);
    if (m.telegraph === TOOL) {
      use(b, m, TOOL);
      return m;
    }
  }
  assert.fail('前ぶれが 来ない');
}
// 影を 前ぶれまで すすめて しるしに 手を のばさせる
function doReach(b) {
  const s = shadowOf(b);
  for (let i = 0; i < 10 && s.telegraph !== REACH; i++) turn(b, s);
  assert.equal(s.telegraph, REACH, '前ぶれの 番');
  const ev = use(b, s, REACH);
  // 行動の あと（前ぶれの 番は しるしの 力を 使わない … special を 使いきる）
  c13dAfter(b, s, ev0());
  return ev;
}
// 前ぶれ → うばう まで
function doSteal(b) {
  const s = shadowOf(b);
  doReach(b);
  turn(b, s);
  assert.equal(s.telegraph, STEAL);
  const ev = use(b, s, STEAL);
  c13dAfter(b, s, ev0());
  return ev;
}
// 味方の 行動を まねる（ダメージを 通す）
function hit(b, c, t, dmg, info = {}) {
  const ev = { t: 'act', id: c.id, ...ev0() };
  const d = c13dDamage(b, c, t, dmg, info, ev);
  t.hp = Math.max(0, t.hp - d);
  if (t.hp <= 0) t.alive = false;
  c13dAfter(b, c, ev);
  return ev;
}

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 戦いの id（c13d_pocket・c13d_shadow）・出現表の id（t13d_lake・t13d_tower）・中み・背景・曲・Lv・にげられない・フィールドの 絵・大事な 装備', () => {
  assert.deepEqual(C13D_BATTLE_B, { pocket: 'c13d_pocket', shadow: 'c13d_shadow' });
  assert.deepEqual(C13D_TABLE_B, { lake: 't13d_lake', tower: 't13d_tower' });
  assert.deepEqual(groupOf(C13D_BATTLE_B.pocket), C13D_TRIO);
  assert.deepEqual(groupOf(C13D_BATTLE_B.shadow), [C13D_SHADOW]);
  for (const id of Object.values(C13D_BATTLE_B)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e && e === FIXED_C13D[id] && e.boss && e.canFlee === false, id);
  }
  assert.equal(FIXED_C13D[C13D_BATTLE_B.pocket].bg, C13D_BG_B.tower);
  assert.equal(FIXED_C13D[C13D_BATTLE_B.shadow].bg, C13D_BG_B.top);
  assert.deepEqual(C13D_TRACKS_B, { pocket: 'c12_pocket', shadow: 'c13_shadow' });
  assert.equal(FIXED_C13D[C13D_BATTLE_B.pocket].bgm, 'c12_pocket', '第1章の ポケット団の 曲');
  assert.equal(FIXED_C13D[C13D_BATTLE_B.shadow].bgm, 'c13_shadow');
  assert.deepEqual(CH13D_LV, { pocket: 145, shadow: 146 });
  assert.equal(C13D_LV_B.pocket, 145);
  assert.equal(C13D_LV_B.shadow, 146);
  for (const sp of C13D_TRIO) assert.equal(MONSTERS[sp].lv, 145, sp);
  assert.equal(MONSTERS[C13D_SHADOW].lv, 146);
  assert.ok(['pocket', 'shadow'].every(ch13Ready));
  assert.ok([...C13D_TRIO, C13D_SHADOW].every(isPart3), '第4部の ボス戦は 時代の 倍率を かけない');
  // フィールドの 絵（A班の showMon）・湖へ にげる すがたは 数えない 形（図鑑・魔物の 数に 出ない）
  assert.deepEqual(C13D_SHOWMON_B, { pocket: 'c13d_pocket', shadow: C13D_SHADOW, flee: C13D_SHADOW_FLEE, musa: 'c13d_musa', koji: 'c13d_koji', nyanji: 'c13d_nyanji' });
  for (const sp of [C13D_SHADOW_FLEE, 'c13d_pocket']) assert.ok(MONSTERS[sp] && !Object.keys(MONSTERS).includes(sp) && !MONSTERS_C13D[sp], `${sp}: 数えない 形`);
  // 3人 そろった え は 第1章の 3人の え を ならべた もの
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 2; f++) MONSTER_ART.c13d_pocket.draw(g, f);
  for (const sp of Object.values(C13D_SHOWMON_B)) assert.ok(MONSTER_ART[sp], `${sp}: フィールドの 絵`);
  assert.equal(C13D_BRACELET_B, 'c13d_bracelet');
  assert.equal(C13D_BRACELET, C13D_BRACELET_B);
});

// ───────────── ふつうの 魔物 ─────────────
test('ふつうの 魔物 6しゅ: region 7・Lv144〜146・どれも 仲間に なる（系統配合の 子には ならない）・ランク・素材・技・色がえの 絵・出現表（湖 3・塔 3）', () => {
  assert.equal(C13D_MINIONS.length, 6);
  const names = new Set();
  for (const sp of C13D_MINIONS) {
    const m = MONSTERS[sp];
    assert.ok(m && !m.boss && m.region === 7 && m.lv >= 144 && m.lv <= 146, sp);
    assert.equal(REGION_NAMES[m.region], 'まだ見ぬ大陸');
    assert.ok(!Object.entries(MONSTERS).some(([k, x]) => k !== sp && x.name === m.name), `${sp}: 名前が かぶらない`);
    names.add(m.name);
    const f = MONSTER_FRIENDS[sp];
    assert.ok(f === FRIENDS_C13D[sp] && f.rate > 0 && f.noFamily && f.mix?.length && f.names.length === 4, `${sp}: 仲間`);
    const g = Object.values(f.growth).reduce((s, v) => s + v, 0);
    assert.ok(g >= 5.8 && g <= 7.3, `${sp}: growth ${g}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    assert.ok(MONSTER_RANKS[sp], `${sp}: ランク`);
    assert.ok(MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]] && MAT_DROPS[sp] === C13D_MAT_DROPS[sp], `${sp}: 素材`);
    for (const a of m.actions) assert.ok(a.id === 'attack' || ABILITIES[a.id], `${sp}: ${a.id}`);
    for (const k of ['common', 'rare']) assert.ok(ITEMS[m.drops[k][0]], `${sp}: ${k}`);
    const base = C13D_RECOLOR_BASE[sp];
    const k = C13D_RECOLOR_SCALE[sp] || 1;
    assert.ok(MONSTER_ART[base] && MONSTER_ART[sp]?.tint && MONSTER_ART[sp].draw === MONSTER_ART[base].draw, `${sp} は ${base} の 色がえ`);
    assert.deepEqual(MONSTER_ART[sp].size, MONSTER_ART[base].size.map((v) => Math.round(v * k)), `${sp}: 大きさ`);
    assert.ok(Math.max(...MONSTER_ART[sp].size) <= 70, `${sp}: ふつうの 魔物の 大きさ`);
  }
  assert.equal(names.size, 6);
  assert.deepEqual(C13D_ZONES, ['t13d_lake', 't13d_tower']);
  const inTable = (t) => [...new Set(ENCOUNTER_TABLES[t].flatMap((e) => e.group.map(([sp]) => sp)))].sort();
  assert.deepEqual(inTable('t13d_lake'), ['c13d_gull', 'c13d_jelly', 'c13d_serpent']);
  assert.deepEqual(inTable('t13d_tower'), ['c13d_gargoyle', 'c13d_knight', 'c13d_wisp']);
  assert.deepEqual(ZONE_BG_C13D, { t13d_lake: 'c13d_lake', t13d_tower: 'c13d_tower' });
  for (const [z, bg] of Object.entries(ZONE_BG_C13D)) assert.equal(ZONE_BG[z], bg);
});

// ───────────── ポケット団 ─────────────
test('ポケット団: 3人・しくみの ある ボス・スピカ・tool.first 回 動くと 1人が 前ぶれ（4つの 国の 道具を 出す・攻撃 しない・つぎの 番まで 長い）→ つぎの 番に 使う', () => {
  const b = pbattle();
  const st = b.c13d;
  assert.equal(st.kind, 'pocket');
  assert.equal(trioOf(b).length, 3);
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp, 'しくみの ある ボス・待つ・スピカ');
  assert.equal(c13dTell(b), 'pocket');
  const cf = c13dConf(C13D_MUSA, b);
  const tr = trioUp(b);
  for (let i = 0; i < cf.tool.first; i++) {
    turn(b, tr[i % 3]);
    assert.ok(!tr[i % 3].telegraph, 'ふつうの 番');
  }
  const m = tr[cf.tool.first % 3];
  turn(b, m);
  assert.equal(m.telegraph, TOOL, 'つぎに 動く 人が 前ぶれ');
  const ev = use(b, m, TOOL);
  assert.ok(holderOf(b) === m && C13D_TOOL_KINDS.includes(st.item) && ev.c13dTool?.item === st.item && ev.warn);
  assert.match(lines(ev), new RegExp(TOOLS[st.item].show));
  assert.ok(ev.atbAfter <= -cf.tool.wait, 'つぎの 番まで 長い（ねらう ための 間）');
  assert.equal(c13dTell(b), 'tool');
  assert.deepEqual(c13dPub(m), { c13dKind: 'pocket', role13d: m.c13dp.role, tool13d: st.item, out13d: 0 });
  assert.deepEqual(c13dArtOf({ species: m.species, alive: true, tool13d: st.item }, 1), { sp: m.species, frame: 3 }, '手を 高く 上げた すがた');
  // つぎの 番: 使う
  const item = st.item;
  turn(b, m);
  assert.equal(m.telegraph, USE);
  const ev2 = use(b, m, USE);
  assert.ok(ev2.c13dUse?.item === item && !st.tool && st.uses === 1);
  assert.equal(c13dTell(b), 'pocket');
});

test('ポケット団: 4つの 道具（パン … 回復・ランプ … 目くらまし・風車の羽 … すばやさ・水筒 … 守り）・前ぶれの ことばで 分かる・続けて 同じ 道具は 出さない', () => {
  assert.deepEqual(C13D_TOOL_KINDS, ['bread', 'lamp', 'mill', 'flask']);
  assert.deepEqual(Object.values(TOOLS).map((t) => t.show), ['大きなパンを出した', 'ランプを掲げた', '風車の羽を回した', '水筒を振った']);
  const tryUse = (item) => {
    const b = pbattle({ seed: 5 });
    const m = doTool(b);
    b.c13d.item = item;
    for (const e of trioUp(b)) e.hp = Math.round(e.maxHp / 2);
    const hp0 = trioUp(b).map((e) => e.hp);
    turn(b, m);
    const ev = use(b, m, USE);
    return { b, ev, hp0 };
  };
  const br = tryUse('bread');
  assert.ok(trioUp(br.b).every((e, i) => e.hp > br.hp0[i]), 'パン … 3人の HP が もどる');
  const lp = tryUse('lamp');
  assert.ok(lp.b.allies.some((a) => a.status.blind), 'ランプ … まぼろしに 包まれる');
  const ml = tryUse('mill');
  assert.ok(trioUp(ml.b).every((e) => e.buffs.agi?.mult > 1), '風車の羽 … すばやさ');
  const fl = tryUse('flask');
  assert.ok(trioUp(fl.b).every((e) => e.buffs.def?.mult > 1), '水筒 … 守り');
  // 続けて 同じ 道具は 出さない
  const b = pbattle({ seed: 9 });
  let last = null;
  for (let k = 0; k < 6; k++) {
    const m = doTool(b);
    assert.notEqual(b.c13d.item, last);
    last = b.c13d.item;
    turn(b, m);
    use(b, m, USE);
  }
});

test('ポケット団: 前ぶれの 間に 道具を 持った 人を 大きく へらす（tool.drop）と 道具を 落とす・少しでは 落とさない・ほかの 人に 当てても 落とさない', () => {
  const b = pbattle();
  const m = doTool(b);
  const other = trioUp(b).find((x) => x !== m);
  const a = b.allies[0];
  const cf = c13dConf(m.species, b);
  hit(b, a, other, Math.round(other.maxHp * 0.4));
  assert.equal(holderOf(b), m, 'ほかの 人では 落とさない');
  hit(b, a, m, Math.round(m.maxHp * cf.tool.drop * 0.5));
  assert.equal(holderOf(b), m, '少しでは 落とさない');
  const ev = hit(b, a, m, Math.round(m.maxHp * cf.tool.drop * 0.6));
  assert.ok(!holderOf(b) && b.c13d.drops === 1 && ev.c13dDrop?.id === m.id);
  assert.match(lines(ev), /落とした/);
  // つぎの 番は 使わない（ふつうの 番）
  turn(b, m);
  assert.notEqual(m.telegraph, USE);
});

test('ポケット団: たおれない（HP 1 で 目を 回して 座りこむ）・道具を 持った まま 目を 回すと 落とす・3人 そろって 座りこむと 降参（勝ち・メダル）', () => {
  const b = pbattle();
  const m = doTool(b);
  const a = b.allies[0];
  const ev = hit(b, a, m, m.hp + 999);
  assert.ok(!m.alive && m.c13dp.out && ev.c13dOut?.id === m.id && ev.c13dDrop?.how === 'out' && !holderOf(b));
  assert.match(lines(ev), /座りこんだ/);
  assert.ok(b.killed.includes(m.species));
  assert.equal(c13dPub(m).out13d, 1);
  for (const e of trioUp(b)) hit(b, a, e, e.hp + 999);
  assert.ok(b.c13d.won && b.pendingEnd?.outcome === 'win');
  assert.equal(c13dTell(b), null);
  assert.deepEqual(C13D_MEDAL, { [C13D_MUSA]: 'boss_c13d_pocket', [C13D_SHADOW]: 'boss_c13d_shadow' });
  assert.equal(MONSTERS[C13D_MUSA].drops.medal, 'boss_c13d_pocket');
});

test('ポケット団: 降参の 文（にげない）・え は 第1章の ポケット団', () => {
  const b = pbattle();
  const a = b.allies[0];
  let ev = null;
  for (const e of trioUp(b)) ev = hit(b, a, e, e.hp + 999);
  assert.match(lines(ev), /降参/);
  assert.doesNotMatch(lines(ev), /にげていった/);
  assert.equal(ev.c13dDown?.kind, 'pocket');
  for (const [id, from] of [['c13d_musa', 'c12a_musa'], ['c13d_koji', 'c12a_koji'], ['c13d_nyanji', 'c12a_nyanji']]) assert.equal(MONSTER_ART[id].draw, MONSTER_ART[from].draw, id);
});

// ───────────── ほしがりの影 ─────────────
test('ほしがりの影: 1体・前ぶれ（しるしに 手を のばす・攻撃 しない・つぎの 番まで 長い）→ つぎの 番に しるしを うばう（水 → 実り → 明かり → 風・4つまで）', () => {
  const b = battle();
  const st = b.c13d;
  const s = shadowOf(b);
  assert.equal(st.kind, 'shadow');
  assert.ok(mechBoss(b) && b.tellAll && b.c9sp);
  assert.equal(c13dTell(b), 'shadow');
  const cf = c13dConf(C13D_SHADOW, b);
  const ev = doReach(b);
  assert.ok(reachWarn(b) && ev.c13dReach?.seal === 'water' && ev.atbAfter <= -cf.seal.wait);
  assert.match(lines(ev), /約束のしるしに、手を伸ばした/);
  assert.equal(c13dTell(b), 'reach');
  turn(b, s);
  assert.equal(s.telegraph, STEAL);
  const ev2 = use(b, s, STEAL);
  assert.ok(ev2.c13dSteal?.seal === 'water' && stolenOf(b) === 1);
  assert.match(lines(ev2), /水のしるしを、うばってしまった/);
  for (let k = 1; k < 4; k++) doSteal(b);
  assert.deepEqual(st.seals, C13D_SEALS);
  assert.equal(c13dPub(s).stolenSeals, 4);
  // 4つ とも うばった あと: しるしの 力を すいこむ（ふえない）
  s.hp = Math.round(s.maxHp / 2);
  const ev3 = doSteal(b);
  assert.ok(ev3.c13dSteal.seal === null && ev3.c13dSteal.heal > 0 && stolenOf(b) === 4);
});

test('ほしがりの影: しるしの 力 … 水（番ごとに 回復）・実り（攻撃）・明かり（番ごとに まぼろし）・風（すばやさ）', () => {
  const b = battle({ seed: 7 });
  const s = shadowOf(b);
  const atk0 = s.dmgRate || 1;
  const spd0 = s.speed;
  doSteal(b); // 水
  s.hp = Math.round(s.maxHp / 2);
  const hp0 = s.hp;
  const ev = ev0();
  c13dAfter(b, s, ev);
  assert.ok(s.hp > hp0 && ev.c13dPower?.kind === 'water', '水 … 回復');
  doSteal(b); // 実り
  assert.ok(s.dmgRate > atk0, '実り … 攻撃');
  doSteal(b); // 明かり
  let blinded = false;
  for (let k = 0; k < 20 && !blinded; k++) {
    c13dAfter(b, s, ev0());
    blinded = b.allies.some((a) => a.status.blind);
  }
  assert.ok(blinded, '明かり … まぼろし');
  doSteal(b); // 風
  assert.ok(s.speed > spd0, '風 … すばやさ');
  // 前ぶれ・うばう・ひるむ の 番の あとは 力を 使わない
  const st = b.c13d;
  st.special = true;
  const h1 = s.hp;
  c13dAfter(b, s, ev0());
  assert.equal(s.hp, h1);
});

test('ほしがりの影: 前ぶれの 間に 攻撃を 集める（seal.stop）と 取りもどす（うばわれない・もう うばった しるしも 1つ もどる）・つぎの 番は ひるむ・少しでは 取りもどせない', () => {
  const b = battle();
  const s = shadowOf(b);
  const a = b.allies[0];
  const cf = c13dConf(C13D_SHADOW, b);
  doSteal(b); // 水
  doSteal(b); // 実り
  const atk2 = s.dmgRate;
  doReach(b);
  hit(b, a, s, Math.round(s.maxHp * cf.seal.stop * 0.5));
  assert.ok(reachWarn(b) && retakeGauge(b) > 0.4 && retakeGauge(b) < 0.6, '少しでは 取りもどせない');
  const ev = hit(b, b.allies[1], s, Math.round(s.maxHp * cf.seal.stop * 0.6));
  assert.ok(!reachWarn(b) && b.c13d.stops === 1 && ev.c13dRetake?.back === 'harvest');
  assert.deepEqual(b.c13d.seals, ['water'], 'あたらしい 方から 1つ もどる');
  assert.ok(s.dmgRate < atk2, '実りの 力が 消えた');
  assert.match(lines(ev), /はらいのけた/);
  assert.match(lines(ev), /実りのしるしも、取り戻した/);
  turn(b, s);
  assert.equal(s.telegraph, FLINCH, 'つぎの 番は ひるむ');
  assert.equal(c13dPub(s).flinch13d, 1);
  const ev2 = use(b, s, FLINCH);
  assert.match(lines(ev2), /ひるんでいる/);
  // うばって いない 時に 取りもどしても しるしは へらない（とられない だけ）
  const b2 = battle();
  const s2 = shadowOf(b2);
  doReach(b2);
  const ev3 = hit(b2, b2.allies[0], s2, Math.round(s2.maxHp * 0.3));
  assert.ok(ev3.c13dRetake && ev3.c13dRetake.back === null && stolenOf(b2) === 0);
});

test('ほしがりの影: HP 1 に なると 湖へ にげる（たおさない・勝ち）・にげる え（消えない）', () => {
  const b = battle();
  const s = shadowOf(b);
  doSteal(b);
  const ev = hit(b, b.allies[0], s, s.hp + 999);
  assert.ok(s.alive && s.hp === 1 && b.c13d.won && b.pendingEnd?.outcome === 'win');
  assert.ok(b.killed.includes(C13D_SHADOW));
  assert.match(lines(ev), /湖へ、にげていった/);
  assert.equal(ev.c13dDown?.kind, 'shadow');
  assert.equal(c13dPub(s).flee13d, 1);
  assert.equal(c13dPub(s).stolenSeals, 0);
  const c = { species: C13D_SHADOW, alive: true, flee13d: 1 };
  assert.deepEqual(c13dArtOf(c, 1), { sp: FLEE_ART, frame: 1 });
  assert.equal(c.dead, -1, '消えない');
  assert.equal(c13dTell(b), null);
});

// ───────────── オート ─────────────
test('オート（ポケット団）: 前ぶれの 間は 完全オートの 人・自動の 仲間も 道具を 持った 人を ねらう・回復は HP の へった 仲間が いる 時だけ・ふだんは ふつう（知って いる 人は HP の 少ない 人）', () => {
  const b = pbattle({ kinds: ['player', 'player', 'support', 'monster'] });
  const atk = { type: 'attack', target: trioUp(b)[0].id };
  for (const a of b.allies) assert.equal(c13dPlan(b, a, () => atk), null, 'ふだんの 完全オートは ふつう');
  const m = doTool(b);
  for (const a of b.allies) {
    const cmd = c13dPlan(b, a, () => ({ type: 'attack', target: trioUp(b).find((x) => x !== m).id }));
    assert.equal(cmd.target, m.id, `${a.name}: 道具を 持った 人へ`);
  }
  assert.ok(b.c13d.autoAim > 0);
  // HP の へった 仲間が いる 時の 回復は そのまま
  const heal = b.allies[0].abilities.find((id) => ABILITIES[id]?.effect?.type === 'heal' && ABILITIES[id].target === 'ally');
  if (heal) {
    b.allies[2].hp = 1;
    const cmd = { type: 'ability', id: heal, target: b.allies[2].id };
    assert.deepEqual(c13dPlan(b, b.allies[0], () => cmd), cmd);
  }
  // 知って いる 人の ねらい
  const b2 = pbattle();
  b2.allies[0].knows9 = 'know';
  const tr = trioUp(b2);
  tr[2].hp = 100;
  assert.equal(knowTarget(b2), tr[2]);
  assert.equal(c13dPlan(b2, b2.allies[0], () => ({ type: 'attack', target: tr[0].id })).target, tr[2].id);
});

test('オート（ほしがりの影）: 前ぶれの 間は だれでも 攻撃を 集める（守る・強く する 技も 攻撃に）・ふだんは ふつう', () => {
  const b = battle({ kinds: ['player', 'player', 'support', 'monster'] });
  const s = shadowOf(b);
  const def = { type: 'defend' };
  assert.equal(c13dPlan(b, b.allies[0], () => def), null, 'ふだんは ふつう');
  doReach(b);
  for (const a of b.allies) {
    const cmd = c13dPlan(b, a, () => def);
    assert.ok(cmd && cmd.type !== 'defend' && (cmd.target === s.id || ['enemies', 'group'].includes(ABILITIES[cmd.id]?.target)), `${a.name}: 攻撃`);
  }
  assert.ok(b.c13d.autoFocus > 0);
});

// ───────────── 人数 ─────────────
test('人数で 合わせる: ひとり（solo）・仲間なしの 2人・3人（bare）・1人〜5人（few）・ダメージの 倍率（dmgK）・ひとりは おそい・しるしの 力も 少ない 人数では 弱い', () => {
  for (const sp of [C13D_MUSA, C13D_SHADOW]) {
    const t = MONSTERS[sp].c13d;
    assert.equal(t.few.hp.length, 5);
    assert.equal(t.bare.hp.length, 2);
    assert.ok(t.solo.hp < 1 && t.bare.hp[0] < t.bare.hp[1] && t.few.hp[4] > t.few.hp[3], sp);
  }
  const P = (n, kind = 'player') => Array.from({ length: n }, () => ({ kind }));
  for (const sp of [C13D_MUSA, C13D_NYANJI, C13D_SHADOW]) {
    const m = MONSTERS[sp];
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)), `${sp}: ひとりは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)), `${sp}: 2人だけは 弱い`);
    assert.ok(dmgKFor(m.dmgK, P(5)) >= dmgKFor(m.dmgK, P(4)), `${sp}: 5人は 強い`);
    assert.ok(dmgKFor(m.spdK, P(1)) < 1, `${sp}: ひとりは おそい`);
  }
  assert.ok(shadowOf(battle({ kinds: ['player'] })).maxHp < shadowOf(battle()).maxHp);
  assert.ok(trioOf(pbattle({ kinds: ['player', 'player', 'player', 'player', 'player'] }))[0].maxHp > trioOf(pbattle())[0].maxHp);
  const two = battle({ kinds: ['player', 'player'] });
  assert.ok(c13dConf(C13D_SHADOW, two).seal.heal < c13dConf(C13D_SHADOW, battle()).seal.heal, '2人だけは 水の 回復が 弱い');
});

// ───────────── 強さ ─────────────
test('強さ: 物さしの 4人（店の いちばん よい 品・知って いる 人・2秒）で 勝てる 時も 負ける 時も ある・勝った 時の 平均 2〜8分（tools/sim-ch13.mjs）', { timeout: 900000 }, () => {
  for (const key of ['pocket', 'shadow']) {
    const res = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ch13Run(key, LV9[key], 'know', 9090 + i * 7919, { party: 'p4' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 2 && wins.length <= 8, `${key}: ${wins.length}/8`);
    for (const r of wins) assert.ok(r.seconds <= 780, `${key}: ${r.seconds}秒`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg >= 120 && avg <= 480, `${key}: 勝った 時の 平均 ${Math.round(avg)}秒`);
  }
});

test('強さ: 全員 完全オートでも 勝てる（道具を 持った 人を ねらう・前ぶれの 間は 攻撃を 集める）・完全オートでも 8分 いない', { timeout: 900000 }, () => {
  for (const key of ['pocket', 'shadow']) {
    const res = [0, 1, 2, 3, 4, 5].map((i) => ch13Run(key, LV9[key], 'auto', 9090 + i * 7919, { party: 'p4' }));
    const wins = res.filter((r) => r.outcome === 'win');
    assert.ok(wins.length >= 1, `${key} 完全オート: ${wins.length}/6`);
    const avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(avg < 480, `${key} 完全オート: ${Math.round(avg)}秒`);
    assert.ok(res.reduce((t, r) => t + (r.pAim || r.hAuto || 0), 0) > 0, `${key}: オートで しくみを 使った`);
  }
});

test('1回の 攻撃は 上限の 中（物さしの 4人の いちばん 少ない 最大HP の 単体 4わり6分 まで … 会心・弱点 なし・ちょくせつ 攻撃）', () => {
  for (const id of Object.values(C13D_BATTLE_B)) {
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
test('第2章の 大事な 装備「四つの約束の腕輪」: アクセサリー・★5（ランク10）・レア度 3・1人 1つ・HP と MP が 上がる・4つの 属性に 少し 強い（水は なし）・強さは みなもとの首飾りと 同じ くらい・手に 入る 所の 文', () => {
  const br = ITEMS[C13D_BRACELET];
  const nk = ITEMS[C12D_NECKLACE];
  assert.ok(br && br === ITEMS_C13D[C13D_BRACELET]);
  assert.equal(br.name, '四つの約束の腕輪');
  assert.ok(br.type === 'acc' && br.rank === 10 && br.rarity === 3 && br.unique && br.src === 'c13d' && br.price === 0 && br.sell > 0);
  assert.ok(br.bonus.hp > 0 && br.bonus.mp > 0, 'HP と MP');
  assert.deepEqual(Object.keys(br.resist).sort(), ['dark', 'fire', 'ice', 'wind']);
  assert.ok(Object.values(br.resist).every((v) => v >= 0.85 && v < 1), '少し 強い');
  assert.ok(!('water' in br.resist), '水に 強い 装備は 作らない');
  const sum = (o) => Object.values(o).reduce((t, v) => t + v, 0);
  assert.ok(Math.abs(sum(br.bonus) - sum(nk.bonus)) <= 10, `よい 力の 合計 ${sum(br.bonus)}（首飾り ${sum(nk.bonus)}）`);
  assert.equal(br.sell, nk.sell);
  assert.ok(ITEM_KANA[C13D_BRACELET] && PART3_LATE_ITEMS.has(C13D_BRACELET) && !isShopItem(C13D_BRACELET));
  assert.equal(starsOf(C13D_BRACELET), 5);
  // 店の アクセより 上・時の魔物の アクセの 半分 まで（首飾りと 同じ ものさし）
  const bsum = (x) => Object.values(x.bonus || {}).reduce((t, v) => t + Math.max(0, v), 0);
  const shopIds = new Set(Object.values(SHOPS).flatMap((x) => [...(x.items || []), ...(x.more || []).flatMap((m) => m.items || [])]));
  const shopTop = Math.max(...[...shopIds].filter((id) => ITEMS[id]?.type === 'acc').map((id) => bsum(ITEMS[id])));
  assert.ok(bsum(br) > shopTop, `店の アクセ（${shopTop}）より 上: ${bsum(br)}`);
  const pastTop = Math.max(...Object.values(ITEMS).filter((x) => x.type === 'acc' && x.src === 'pastboss' && !x.base).map(bsum));
  assert.ok(bsum(br) <= pastTop / 2, `時の魔物の アクセ（${pastTop}）の 半分 まで: ${bsum(br)}`);
  assert.match(traitText(C13D_BRACELET), /炎/);
  // 手に 入る 所の 文
  assert.equal(rareWhereText(C13D_BRACELET), '四つの国の王からしか手に入らない');
  const src = itemSources(C13D_BRACELET).map((x) => sourceText(x));
  assert.ok(src.some((t) => t.includes('四つの国の王')), src.join('/'));
  // 店・ボスには ない（物語で 王が わたす）・+1〜・写しは ない
  assert.ok(!shopIds.has(C13D_BRACELET));
  for (const sp of Object.keys(MONSTERS)) assert.ok(!monsterDrops(sp).some((d) => d.item === C13D_BRACELET), sp);
  assert.ok(!Object.keys(ITEMS).some((id) => ITEMS[id].base === C13D_BRACELET || ITEMS[id].orig === C13D_BRACELET), '+1〜・写しは ない');
  assert.match(br.desc, /4つの国の王/);
});

test('ボスの ごほうび: お金・素材（ほしがりの影のかけら … 鍛冶屋の 効果の わく）・小さな メダル（1人 1まい）。装備は 落とさない・新しい 店は なし', () => {
  const sh = ITEMS[SHADOW_SHARD];
  assert.ok(sh && sh.type === 'mat' && sh.sell > 0 && ITEM_KANA[SHADOW_SHARD] && PART3_LATE_ITEMS.has(SHADOW_SHARD));
  assert.equal(sh.name, 'ほしがりの影のかけら');
  assert.deepEqual(FX_BY_MAT[SHADOW_SHARD], C13D_FX_MATS[SHADOW_SHARD]);
  assert.deepEqual(FX_BY_MAT[SHADOW_SHARD], { weapon: 'el_dark', armor: 'res_dark', plus: 1, n: 1 });
  assert.ok(MONSTERS[C13D_SHADOW].drops.bonus.includes(SHADOW_SHARD));
  for (const sp of [...C13D_TRIO, C13D_SHADOW]) {
    const m = MONSTERS[sp];
    assert.ok(m.gold > 0 && m.exp > 0, sp);
    for (const d of monsterDrops(sp)) assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(ITEMS[d.item].type), `${sp}: ${d.item}`);
  }
  assert.equal(MONSTERS[C13D_SHADOW].drops.medal, 'boss_c13d_shadow');
  // 品は 腕輪 1つと 素材 1つ だけ（店の ならびは 作らない）
  assert.deepEqual(Object.keys(ITEMS_C13D).sort(), [C13D_BRACELET, SHADOW_SHARD].sort());
});

// ───────────── ヒント ─────────────
test('負けた 時の ヒント: ノクト・3だん・40字 くらいまで（中ボス … 道具を 出した 人・ボス … 攻撃を 集める・取りもどす）', () => {
  for (const id of Object.values(C13D_BATTLE_B)) {
    assert.deepEqual(BOSS_HINTS[id], C13D_BOSS_HINTS[id]);
    assert.equal(BOSS_HINTS[id].length, 3);
    assert.equal(BOSS_HINT_WHO[id], C13D_HINT_WHO);
    for (const t of BOSS_HINTS[id]) assert.ok(t.length <= 42, t);
  }
  assert.equal(C13D_HINT_WHO, 'ノクト');
  assert.match(BOSS_HINTS[C13D_BATTLE_B.pocket].join(''), /道具/);
  assert.match(BOSS_HINTS[C13D_BATTLE_B.shadow].join(''), /攻撃を集め/);
  assert.match(BOSS_HINTS[C13D_BATTLE_B.shadow][2], /取り戻せる/);
});

// ───────────── もとの 作品の 言葉 ─────────────
test('もとの 作品・人物の 名前は 使わない（もじり）・カイは 出さない', () => {
  const files = ['shared/data/monsters-c13d.js', 'shared/data/abilities-c13d.js', 'shared/battle-c13d.js', 'shared/data/boss-hints-c13d.js', 'client/battle-c13d.js', 'shared/data/items-c13d.js', 'shared/data/companions-c13d.js', 'shared/data/encounters-c13d.js', 'shared/data/c13d-names-b.js'];
  const src = files.map((f) => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8')).join('\n');
  const strings = [...src.matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)].map((m) => m[1] ?? m[2]).join('\n');
  for (const w of ['ロケット団', 'ムサシ', 'コジロウ', 'ニャース', 'ポケモン', 'グリンチ', 'ドラキュラ', 'オズ', 'カイ「', 'カイは']) assert.ok(!strings.includes(w), w);
  assert.ok(strings.includes(SHADOW_NAME) && strings.includes(POCKET_NAME));
});

// ───────────── 絵・背景・えんしゅつ ─────────────
test('絵: ほしがりの影（2倍の こまかさ・しるしの 数で 10コマ ＋ 手を のばす 2コマ）・湖へ にげる すがた・背景 3つ・えんしゅつと 音・道具の え', () => {
  for (const sp of [C13D_SHADOW, C13D_SHADOW_FLEE]) {
    const d = MONSTER_ART[sp];
    assert.ok(d && !d.tint && d.size[0] >= 64 && typeof d.draw === 'function', sp);
    assert.ok(d.pal.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `${sp}: pal`);
    assert.equal(MONSTERS[sp].artScale, 0.5, `${sp}: 2倍の こまかさ`);
  }
  const g = new Proxy({ w: 100, h: 100 }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  for (let f = 0; f < 12; f++) MONSTER_ART[C13D_SHADOW].draw(g, f);
  for (let f = 0; f < 2; f++) MONSTER_ART[C13D_SHADOW_FLEE].draw(g, f);
  // ふだんは ふつうの え・しるしの 数で コマが かわる・手を のばす
  assert.equal(c13dSprite({ species: C13D_SHADOW, alive: true }, 0), null);
  assert.equal(c13dSprite({ species: C13D_MUSA, alive: true }, 0), null);
  assert.deepEqual(c13dArtOf({ species: C13D_SHADOW, alive: true, stolenSeals: 2 }, 1), { sp: C13D_SHADOW, frame: 5 });
  assert.deepEqual(c13dArtOf({ species: C13D_SHADOW, alive: true, stolenSeals: 4 }, 0), { sp: C13D_SHADOW, frame: 8 });
  assert.deepEqual(c13dArtOf({ species: C13D_SHADOW, alive: true, reach13d: 1, stolenSeals: 3 }, 0), { sp: C13D_SHADOW, frame: 10 });
  for (const bg of Object.values(C13D_BG_B)) {
    assert.ok(C13D_BG[bg], bg);
    assert.ok(battleBgSpec(bg)?.deco === bg, `${bg}: battlefx から 届く`);
  }
  const fx = new Proxy({}, { get: () => () => {} });
  const anims = [...new Set([
    ...Object.values(C13D_ABILITIES).map((a) => a.anim),
    ...C13D_TOOL_KINDS.flatMap((k) => [`c13p_tool_${k}`, `c13p_use_${k}`]),
    ...C13D_SEALS.map((k) => `c13h_steal_${k}`),
  ])];
  for (const a of anims) {
    assert.equal(playC13dFx(fx, a, [{ x: 100, y: 60 }, { x: 140, y: 70 }], null, {}), true, a);
    assert.equal(playC13dFx(fx, a, [], null, {}), true, `${a}: 的が ない 時も`);
    assert.equal(playC8cFx(fx, a, [{ x: 100, y: 60 }], null, {}), true, `${a}: battlefx-c8c.js から 届く`);
    assert.ok(C13D_SFX[a], `${a}: 音`);
  }
  for (const a of C13D_SCREEN_ANIMS) assert.ok(anims.includes(a), a);
  for (const [a, k] of Object.entries(C13D_ALLY_FX)) assert.equal(CH4_ALLY_FX[a], k, a);
  // ほかの 幕の えんしゅつと 名前が かぶらない（c13d_〜 は ドラキュロン・c13s_〜 は 3きょうだい）
  for (const a of anims) assert.ok(/^c13[qph]_/.test(a), a);
  // 道具の え（頭の 上）
  const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
  for (const k of C13D_TOOL_KINDS) drawTool(ctx, k, 10, 10, 6, 0.5);
});

test('pub: ポケット団・ほしがりの影の しるし（がめんへ）・曲の stolenSeals', () => {
  const m = trioOf(pbattle())[0];
  assert.deepEqual(c13dPub(m), { c13dKind: 'pocket', role13d: 'musa', tool13d: '', out13d: 0 });
  const b = battle();
  const s = shadowOf(b);
  assert.deepEqual(c13dPub(s), { c13dKind: 'shadow', reach13d: 0, gauge13d: 0, seal13d: '', seals13d: '', flinch13d: 0, flee13d: 0, stolenSeals: 0 });
  doReach(b);
  assert.ok(c13dPub(s).reach13d === 1 && c13dPub(s).seal13d === 'water');
  turn(b, s);
  use(b, s, STEAL);
  assert.ok(c13dPub(s).stolenSeals === 1 && c13dPub(s).seals13d === 'water');
  assert.equal(SEALS.water.power, '回復');
});

// ───────────── 文字 ─────────────
test('文字: この 幕の B班の ファイルは まぜ書き・むずかしすぎる 漢字・スペース・ひらがなのまま が 0', () => {
  const files = ['public/js/shared/data/c13d-names-b.js', 'public/js/shared/data/monsters-c13d.js', 'public/js/shared/data/abilities-c13d.js', 'public/js/shared/data/encounters-c13d.js', 'public/js/shared/data/companions-c13d.js', 'public/js/shared/data/items-c13d.js', 'public/js/shared/data/boss-hints-c13d.js', 'public/js/shared/battle-c13d.js', 'public/js/client/battle-c13d.js'];
  for (const f of files) {
    const res = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});
