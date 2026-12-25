// 第5部 第1章 第1幕「大きな足跡」戦いの 係の テスト（docs/plan-part5.md の 3・さいごの「実装メモ（第1章 第1幕 戦いと 品）」）
// ・名前の 約束・魔物 8しゅ・大ガニの はさみうち・ヤドロックの 貝の 着がえ・オート・強さ・店の ランク 20・見た目の 品・経験値・ヒント・絵・しるし・文字
import { test } from 'node:test';
import { catchCurve, CATCH_CURVE } from '../public/js/shared/data/exp-slow.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { monsterDrops, MAT_DROPS } from '../public/js/shared/data/loot.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { sdMonsterPool } from '../public/js/shared/data/secret.js';
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { C15A_BATTLE, C15A_TABLE, C15A_LV, C15A_MON_NAMES, C15A_REGION } from '../public/js/shared/maps/c15a-flags.js';
import { MONSTERS_C15A, C15A_MINIONS, C15A_TWIN, C15A_TWIN2, C15A_HERMIT } from '../public/js/shared/data/monsters-c15a.js';
import { C15A_ABILITIES, RAISE, SNAP, DIZZY, TIGHT, OFF, ON } from '../public/js/shared/data/abilities-c15a.js';
import { C15A_SHOP_WEAPONS, C15A_SHOP_ARMOR, C15A_SHOP_K, C15A_FUN, BIG_PEARL, SHELL_CHIP, ITEMS_C15A } from '../public/js/shared/data/items-c15a.js';
import { bodies15, c15aAfter, c15aDamage, c15aEffect, c15aPub, c15aTell, c15aTurnStart, guarded15, nakedNow, snapWarn, SHELLS } from '../public/js/shared/battle-c15a.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m8Def, m8Ids, M8_STAR } from '../public/js/client/render/skfx-m8.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { c15aDraw, c15aMark, c15aPresent } from '../public/js/client/battle-c15a.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle(key, { kinds = FOUR, seed = 3, tactics = 'balanced' } = {}) {
  const four = ch9Party(key, C15A_LV[key], true), e = FIXED_ENCOUNTERS[CH15_IDS[key]];
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: e.group.map(([sp]) => sp), hooks: { leaderFlag: (f) => FLAGS.has(f) } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const up = (b) => bodies15(b).filter((e) => e.alive);
const turn = (b, c = up(b)[0]) => { c.telegraph = null; c15aTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = up(b)[0]) => { const ev = ev0(); c.telegraph = null; c15aEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
const until = (b, id) => { for (let i = 0; i < 20; i++) { const c = up(b)[i % up(b).length]; if (turn(b, c) === id) return use(b, id, c); } return assert.fail(id); };
const hit = (b, a, t, o = {}) => { const cmd = { type: 'attack', target: t.id, ...o }, ev = { ...ev0(), results: [{ id: t.id, dmg: 9 }] }; b.lastCmd = cmd; c15aAfter(b, a, ev, cmd); return ev; };
const lost = (b, f) => { const hp = b.allies.map((a) => a.hp); f(); return b.allies.map((a, i) => (hp[i] - a.hp) / a.maxHp); };

test('名前の 約束: 魔物の 名前・戦い・出る 所・Lv。どちらも にげられない・しくみの ある ボス', () => {
  for (const [id, name] of Object.entries(C15A_MON_NAMES)) assert.equal(MONSTERS[id].name, name, id);
  assert.equal(Object.keys(MONSTERS_C15A).length, Object.keys(C15A_MON_NAMES).length);
  for (const [k, id] of Object.entries(C15A_BATTLE)) {
    const e = FIXED_ENCOUNTERS[id];
    assert.ok(e.boss && e.canFlee === false && MONSTERS[id].lv === C15A_LV[k] && ch15Ready(k), id);
    const b = battle(k);
    assert.ok(b.mechBoss && b.tellAll && c15aTell(b) === k, k);
  }
  assert.deepEqual(FIXED_ENCOUNTERS[C15A_BATTLE.twin].group.map(([sp]) => sp), [C15A_TWIN, C15A_TWIN2]);
});

test('魔物 8しゅ: 仲間に なる・自分だけの 技 2つ（ほかの 魔物は 覚えない）・覚え方は みんな ちがう・まぜ配合・素材・ランク', () => {
  const shapes = new Set();
  for (const sp of C15A_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, id]) => C15A_ABILITIES[id]);
    assert.ok(m.region === C15A_REGION && !m.boss && m.name.length <= 8 && f.mix.length && !f.mix.includes(m.race) && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.equal(own.length, 2, sp);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp} ${id}`);
    for (const [, id] of own) assert.ok(skDef(id) && M8_STAR[id][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === id)), id);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0);
    assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
    shapes.add(f.learn.map(([l]) => l).join());
  }
  assert.equal(shapes.size, 8);
  for (const [k, t] of Object.entries(C15A_TABLE)) { assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t); for (const e of ENCOUNTER_TABLES[t]) for (const [sp] of e.group) assert.equal(MONSTERS[sp].lv, C15A_LV[k], sp); }
  assert.ok(!sdMonsterPool().some((sp) => /^c15a/.test(sp)), 'ひみつのダンジョンの 魔物は 前の まま');
});

test('大ガニ: 振り上げる（名前と「あと4回」・攻撃 しない）→ 当てた 数だけ へる → ぶつかって 目を 回す（ダメージが ふえる・つぎの 番は 攻撃 しない）', () => {
  const b = battle('twin'), hp = b.allies.map((a) => a.hp), ev = until(b, RAISE), [g, g2] = up(b), who = b.get(b.c15a.who);
  assert.ok(snapWarn(b) && ev.atbAfter < 0 && ev.warn && ev.c15aRaise.left === 4 && lines(ev).includes(who.name) && /あと4回/.test(lines(ev)));
  assert.deepEqual(b.allies.map((a) => a.hp), hp);
  for (const c of [g, g2]) assert.deepEqual([c15aPub(c).up15, c15aPub(c).left15, c15aPub(c).who15], [1, 4, who.id]);
  assert.equal(c15aDamage(b, b.allies[0], g, 100, { phys: true }, ev0()), 100);
  assert.equal(hit(b, b.allies[0], g).c15aCount.left, 3);
  assert.equal(hit(b, b.allies[1], g2, { type: 'dual', id: 'x' }).c15aCount.left, 1, '合体技は 2つ');
  assert.equal(b.c15a.left, 1);
  c15aAfter(b, b.allies[1], ev0(), { type: 'defend' });
  assert.equal(b.c15a.left, 1, '当てて いない 行動は 数えない');
  const e2 = hit(b, b.allies[2], g);
  assert.ok(e2.c15aBump && !snapWarn(b) && c15aPub(g).dizzy15 && c15aPub(g2).dizzy15 && /ごっつーーん/.test(lines(e2)));
  assert.ok(c15aDamage(b, b.allies[0], g, 100, { phys: true }, ev0()) >= 130);
  for (const c of [g, g2]) { assert.equal(turn(b, c), DIZZY); use(b, DIZZY, c); assert.equal(c15aPub(c).dizzy15, 0); }
  assert.deepEqual(b.allies.map((a) => a.hp), hp);
});

test('大ガニ: まに合わないと 名前の 1人だけ はさまれる。守って いれば ふんばる。当てる 回数は いっしょに 戦う 人数', () => {
  for (const guard of [true, false]) {
    const b = battle('twin');
    until(b, RAISE);
    const who = b.get(b.c15a.who), i = b.allies.indexOf(who);
    if (guard) who.defending = true;
    assert.equal(guarded15(b, who), guard);
    assert.equal(turn(b, up(b)[1]), SNAP, 'もう 1ぴきの 番でも はさむ');
    let ev;
    const l = lost(b, () => { ev = use(b, SNAP); });
    assert.ok(l.every((v, j) => (j === i ? v > 0 : v === 0)), l.join(' '));
    assert.ok(guard ? l[i] < 0.42 : l[i] >= 0.68, `${guard} ${l[i]}`);
    assert.ok(ev.c15aSnap.kept === guard && ev.c15aSnap.who === who.id && !snapWarn(b));
  }
  for (const kinds of [['player'], ['player', 'npc'], ['player', 'npc', 'npc']]) { const b = battle('twin', { kinds }); assert.equal(until(b, RAISE).c15aRaise.left, kinds.length); }
});

test('大ガニ: HP 1 で 砂に もぐる → のこりは 早い・はさみうちは つづく（前ぶれの 長さは 同じ）→ 2ひきとも もぐると 勝ち（初めて、あいこじゃなかった）', () => {
  const b = battle('twin'), [g, g2] = up(b), sp = g2.speed;
  const wait = -until(battle('twin'), RAISE).atbAfter;
  assert.equal(c15aDamage(b, b.allies[0], g, g.hp + 99, { phys: true }, ev0()), g.hp - 1);
  const ev = hit(b, b.allies[0], g);
  assert.ok(!g.alive && ev.c15aSink.who === 'チョキ' && g2.alive && g2.speed > sp * 1.5 && !b.pendingEnd && b.killed.includes(C15A_TWIN));
  const e1 = until(b, RAISE);
  assert.ok(/砂の中からも/.test(lines(e1)) && Math.abs((100 - e1.atbAfter) / 1.7 - (100 + wait)) < 2, '前ぶれの 長さは 同じ');
  c15aDamage(b, b.allies[0], g2, g2.hp + 99, { phys: true }, ev0());
  const e2 = hit(b, b.allies[0], g2);
  assert.ok(b.pendingEnd?.outcome === 'win' && e2.c15aDown.kind === 'twin' && /初めて、あいこじゃなかった/.test(lines(e2)) && b.killed.includes(C15A_TWIN2) && !c15aTell(b));
});

test('ヤドロック: 石の貝は 呪文・鏡の貝は 武器が 効く。きゅうくつ → はだか（1.5倍）→ べつの 貝で ドスーン（守れば ふんばる）', () => {
  const b = battle('hermit'), g = up(b)[0], dmg = (phys) => c15aDamage(b, b.allies[0], g, 1000, { phys }, ev0());
  assert.equal(c15aPub(g).shell15, 'stone');
  assert.ok(dmg(false) === 1150 && dmg(true) === 700, `${dmg(false)} ${dmg(true)}`);
  assert.ok(until(b, TIGHT).warn && c15aPub(g).tight15 === 1);
  assert.equal(turn(b), OFF);
  const eo = use(b, OFF);
  assert.ok(nakedNow(b) && eo.atbAfter < -100 && c15aPub(g).naked15 === 1 && c15aPub(g).shell15 === '' && c15aPub(g).next15 === 'mirror');
  assert.ok(dmg(true) === 1500 && dmg(false) === 1500);
  b.allies[0].defending = true;
  const guardId = Object.keys(ABILITIES).find((id) => ABILITIES[id].target === 'ally' && ABILITIES[id].effect.type === 'buff' && ABILITIES[id].effect.stat === 'def');
  c15aAfter(b, b.allies[2], ev0(), { type: 'ability', id: guardId, target: b.allies[1].id });
  assert.ok(guarded15(b, b.allies[1]), '守りの 技が かかった 人も');
  assert.equal(turn(b), ON);
  let ev;
  const l = lost(b, () => { ev = use(b, ON); });
  assert.ok(l[0] < 0.4 && l[1] < 0.4 && l[2] > 0.6 && l[3] > 0.6 && l.every((v) => v < 1), l.join(' '));
  assert.ok(ev.fxAs === `${ON}_mirror` && ev.c15aOn.kept.length === 2 && ev.c15aOn.n === 4 && !nakedNow(b) && c15aPub(g).shell15 === 'mirror');
  assert.ok(dmg(true) === 1150 && dmg(false) === 700);
  until(b, TIGHT); turn(b); use(b, OFF); turn(b);
  assert.equal(use(b, ON).fxAs, `${ON}_stone`, 'かわるがわる');
});

test('ヤドロック: 合わない 攻撃は 文で 知らせる（1回の 行動で 1つ）・貝ごと 大回転は 貝で 絵が かわる・HP 1 で 座りこむ（たおさない）', () => {
  const b = battle('hermit'), g = up(b)[0], ev = ev0();
  for (let i = 0; i < 3; i++) c15aDamage(b, b.allies[0], g, 100, { phys: true }, ev);
  assert.ok(ev.c15aWeak.shell === 'stone' && ev.postLines.length === 1);
  assert.equal(use(b, 'm15h_spin').fxAs, undefined);
  b.c15a.shell = 'mirror';
  assert.equal(use(b, 'm15h_spin').fxAs, 'm15h_spin_mirror');
  const e2 = { ...ev0(), t: 'act' };
  assert.equal(c15aDamage(b, b.allies[0], g, g.hp + 9999, { phys: true }, e2), g.hp - 1);
  assert.ok(b.pendingEnd?.outcome === 'win' && b.killed.includes(C15A_HERMIT) && e2.c15aDown.kind === 'hermit' && c15aPub(g).down15 && !c15aTell(b));
  assert.match(lines(e2), /座りこんだ/);
  for (const sp of [C15A_TWIN, C15A_TWIN2, C15A_HERMIT]) for (const d of monsterDrops(sp)) assert.ok(['mat', 'use', 'heal'].includes(ITEMS[d.item].type), d.item);
});

test('ヤドロック: 合わない 攻撃が 2回 続くと スピカが 一言で 教える（1つの 貝に 1度だけ・合う 攻撃が 当たると 数え直し・貝が かわると また 教える）', () => {
  const b = battle('hermit'), g = up(b)[0];
  const go = (phys) => { const cmd = { type: 'attack', target: g.id }, ev = ev0(); c15aDamage(b, b.allies[0], g, 100, { phys }, ev); c15aAfter(b, b.allies[0], ev, cmd); return ev; };
  assert.ok(b.c9sp, 'スピカが いる');
  assert.ok(!go(true).c15aTeach && !go(false).c15aTeach && !go(true).c15aTeach, '間に 合う 攻撃が あれば まだ');
  const ev = go(true);
  assert.ok(ev.c15aTeach.shell === 'stone' && /スピカ「石の貝だよ！呪文が/.test(lines(ev)));
  assert.ok(!go(true).c15aTeach && !go(true).c15aTeach, '1つの 貝に 1度だけ');
  until(b, TIGHT); turn(b); use(b, OFF); turn(b); use(b, ON);
  assert.ok(!go(false).c15aTeach && /鏡の貝だよ！武器が/.test(lines(go(false))));
});

test('オート: 前ぶれの 間は カニを 攻撃・名前の 人は 防御・貝に 合う 攻撃・はだかの 間は 落ちる 前に 守る（どの 作戦でも）', () => {
  for (const tactics of ['aggressive', 'balanced', 'heal']) {
    const b = battle('twin', { tactics });
    until(b, RAISE);
    for (const a of b.allies) { const cmd = decideAlly(b, a); if (a.id === b.c15a.who) assert.deepEqual(cmd, { type: 'defend' }, tactics); else assert.ok(cmd.type === 'attack' || ABILITIES[cmd.id], tactics); }
    const h = battle('hermit', { tactics }), g = up(h)[0];
    until(h, TIGHT); turn(h); use(h, OFF);
    g.atb = 96;
    for (const a of h.allies) assert.deepEqual(decideAlly(h, a), { type: 'defend' }, tactics);
    g.atb = -900;
    assert.ok(h.allies.some((a) => decideAlly(h, a).type !== 'defend'), '貝が まだ 遠い 間は 攻撃');
  }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 8分 いない', { timeout: 900000 }, () => {
  for (const key of ['twin', 'hermit']) for (const [party, mode, n, need] of [['p4', 'know', 8, 5], ['p4', 'auto', 6, 3], ['solo', 'know', 6, 4]]) {
    const res = Array.from({ length: n }, (_, i) => ch15Run(key, LV9[key], mode, 9090 + i * 7919, { party })), wins = res.filter((r) => r.outcome === 'win'), avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(wins.length >= need, `${key} ${party} ${mode}: ${wins.length}/${n}`);
    assert.ok(avg >= 120 && avg <= 480, `${key} ${party} ${mode}: 平均 ${Math.round(avg)}秒`);
  }
});

test('品: 店の ランク 20（武器 10・防具 7。★1・職業の ★5 より 下）・見た目の 品 8こ（弱い・売り値だけ）・素材 2つ', () => {
  assert.deepEqual([C15A_SHOP_WEAPONS.length, C15A_SHOP_ARMOR.length, C15A_FUN.length], [10, 7, 8]);
  assert.deepEqual(SHOP_RANK_K[20], C15A_SHOP_K);
  for (const id of Object.keys(ITEMS_C15A)) assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11, id);
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of [...C15A_SHOP_WEAPONS, ...C15A_SHOP_ARMOR]) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 74000 && it.price <= 82000, id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); }
  for (const id of C15A_FUN) {
    const it = ITEMS[id];
    assert.ok(it.src === 'c15af' && !(it.price > 0) && it.sell > 0 && it.rarity === 2 && (it.atk || 0) < 45 && (it.def || 0) < 30, id);
  }
  for (const [id, sp] of [[BIG_PEARL, C15A_TWIN], [SHELL_CHIP, C15A_HERMIT]]) assert.ok(ITEMS[id].type === 'mat' && FX_BY_MAT[id] && MONSTERS[sp].drops.bonus.includes(id), id);
});

test('経験値: Lv156 までは 追いつきの へらし方が 前と 同じ・Lv157 から 少し ゆるい', () => {
  for (const lv of [100, 130, 152, 156]) assert.equal(catchCurve(lv), CATCH_CURVE);
  assert.ok(catchCurve(157) < CATCH_CURVE);
});

test('負けた 時の ヒント・札（下の 方に 1つずつ）・大きな 知らせ（16字まで）', () => {
  for (const id of Object.values(C15A_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id], id);
  const nm = () => 'さくら', tw = { alive: true, c15aKind: 'twin', id: 'e0', up15: 1, left15: 4, who15: 'a1', dizzy15: 0 }, he = { alive: true, c15aKind: 'hermit', id: 'e0', shell15: 'stone', next15: 'mirror', tight15: 0, naked15: 0 };
  for (const o of [tw, { ...tw, up15: 0, dizzy15: 1 }, he, { ...he, shell15: 'mirror' }, { ...he, tight15: 1 }, { ...he, shell15: '', naked15: 1 }]) { const m = c15aMark(o, nm); assert.ok(m.text.length <= 16 && (!m.art || PROPS[m.art]), m.text); }
  assert.equal(c15aMark({ ...tw, up15: 0 }, nm), null);
  assert.equal(c15aMark({ ...tw, alive: false }, nm), null);
  assert.match(c15aMark(tw, nm).text, /あと4回/);
  assert.equal(c15aMark(he, nm).text, SHELLS.stone.tag);
  // 札は 顔に かからない（体の 足もと。はだかの 時だけ 上）
  globalThis.document ??= { createElement: () => ({ getContext: () => x, style: {} }) };
  const x = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'measureText' ? () => ({ width: 20 }) : () => new Proxy({}, { get: () => () => ({}) })), set: (t, k, v) => { t[k] = v; return true; } });
  const at = (c) => { const sc = { time: 0, c: new Map([['a1', { name: 'さくら' }], ['e0', c]]) }; c15aDraw(sc, x, null, c, 100, 50, 60, 100, 1); return sc.c14Tag; };
  assert.ok(at(he).y >= 142 && at(tw).y >= 142);
  assert.ok(at({ ...he, shell15: '', naked15: 1 }).y < 100);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map([['a1', { name: 'おおきななまえ' }]]), shake() {} };
  const evs = [{ c15aRaise: { left: 4 } }, { c15aCount: { left: 3 } }, { c15aBump: {} }, { c15aSnap: { who: 'a1', kept: true } }, { c15aSink: { who: 'チョキ' } }, { c15aTight: {} }, { c15aOff: {} }, { c15aOn: { shell: 'mirror', kept: [], n: 4 } }, { c15aOn: { shell: 'stone', kept: ['a1', 'a2'], n: 4 } }, { c15aOn: { shell: 'stone', kept: ['a1', 'a2'], n: 2 } }, { c15aWeak: { shell: 'stone' } }, { c15aWeak: { shell: 'mirror' } }, { c15aDown: { kind: 'twin' } }, { c15aDown: { kind: 'hermit' } }];
  for (const ev of evs) c15aPresent(scene, ev);
  assert.equal(out.length, evs.length);
  for (const t of out) assert.ok(t.length <= 16 && !/undefined/.test(t), t);
});

test('技の 絵: ぜんぶの 技に ある（主役・小物・景色が そろう。貝ごとの 絵も）・文字の きまり', () => {
  for (const id of Object.keys(C15A_ABILITIES)) assert.ok(m8Def(id) && foeDef(id, false), id);
  for (const id of ['m15h_on_stone', 'm15h_on_mirror', 'm15h_spin_mirror']) assert.ok(foeDef(id, false), id);
  for (const id of m8Ids()) { const d = m8Def(id); assert.ok(MONSTERS[M8_STAR[id][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 700, id); for (const k of ['bits', 'i', 'rise']) if (d.row[k]) assert.ok(PROPS[d.row[k]], `${id} ${d.row[k]}`); for (const o of d.row.o || []) assert.ok(PROPS[o], `${id} ${o}`); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m8.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m8[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of ['shared/maps/c15a-flags.js', ...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c15a.js`), 'shared/battle-c15a.js', 'client/battle-c15a.js', 'client/render/skfx-m8.js', 'client/render/skfx-m8-props.js']) {
    const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`);
  }
});
