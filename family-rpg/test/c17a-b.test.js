// 第159回: 第5部 第3章 第1幕「とびらの中」の 戦いと 品 … 名前・魔物 3しゅ・ピカピカン（みがき上げ）・強さ・品・画面・文字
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
import { MAT_DROPS, monsterDrops } from '../public/js/shared/data/loot.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { C17A_BATTLE, C17A_LV, C17A_TABLE } from '../public/js/shared/maps/c17a-flags.js';
import { C17A_MINIONS, C17A_PIKA } from '../public/js/shared/data/monsters-c17a.js';
import { C17A_ABILITIES, FOAM, WASH, SHINE, RAISE } from '../public/js/shared/data/abilities-c17a.js';
import { C17A_FUN, C17A_SHOP_ADD, C17A_SHOP_K, ITEMS_C17A, IRON_LEAF, SOAP17 } from '../public/js/shared/data/items-c17a.js';
import { body17, c17After, c17Damage, c17Effect, c17HealMul, c17Plan, c17Pub, c17Tell, c17TurnStart, needs17 } from '../public/js/shared/battle-c17.js';
import { left17a } from '../public/js/shared/battle-c17a.js';
import { conf17, isBig } from '../public/js/shared/battle-c17-kit.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m15Def, m15Ids, M15_STAR } from '../public/js/client/render/skfx-m15.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C17_CMDS, C17_RAISE, c17CmdItems, c17Mark, c17Present, refresh17 } from '../public/js/client/battle-c17.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], SETS = [['player'], ['player', 'player'], ['player', 'npc', 'npc'], ['player', 'monster', 'monster', 'monster'], FOUR, [...FOUR, 'npc']];
function battle({ kinds = FOUR, seed = 3, enemies = [C17A_PIKA] } = {}) {
  const four = ch9Party('pika', 173, true), boss = !!MONSTERS[enemies[0]].boss;
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss, canFlee: !boss, allies, enemies, hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body17(b); c.telegraph = null; c17TurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body17(b)) => { const ev = ev0(); if (c.side === 'enemy') c.telegraph = null; c17Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c17After(b, c, ev); return ev; };
const until = (b, want) => { for (let i = 0; i < 14; i++) { const t = turn(b); if (t === want) return use(b, t); } return assert.fail(want); };

test('名前・魔物 3しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  assert.deepEqual(C17A_MINIONS.map((k) => MONSTERS[k].name), ['コケボット', 'サビマル', 'チリンバサ']);
  assert.equal(MONSTERS[C17A_PIKA].name, 'ピカピカン');
  const e = FIXED_ENCOUNTERS[C17A_BATTLE.pika]; assert.ok(e.boss && e.canFlee === false && MONSTERS[C17A_PIKA].lv === C17A_LV.pika && ch15Ready('pika') && CH15_IDS.pika === C17A_PIKA);
  const b = battle(); assert.ok(b.mechBoss && b.tellAll && c17Tell(b) === 'cleaner' && b.allies.every((a) => a.abilities.includes(RAISE)));
  for (const sp of C17A_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C17A_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv === C17A_LV.iron && f.rate >= 1 / 22 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M15_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
  }
  for (const t of Object.values(C17A_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
  assert.ok(C17A_MINIONS.every((sp) => ENCOUNTER_TABLES[C17A_TABLE.iron].some((x) => x.group.some(([y]) => y === sp))));
});

test('ピカピカン: 泡 → 手を 上げる（すべらない・次の 技が 大きい）→ 全員 ぴかぴかで 自分を 磨く（大チャンス）', () => {
  const b = battle(), g = body17(b), cf = conf17(C17A_PIKA, b), [p, q, r, s] = b.allies, dmg = (a) => c17Damage(b, a, g, 100, {}, ev0());
  assert.ok(use(b, RAISE, p).lines[0].includes('身を守った') && p.defending && !b.c17.done.length, '泡が ない 時は ただの 防御');
  assert.match(lines(until(b, FOAM)), /お次の方、どうぞ/); assert.ok(c17Tell(b) === 'foam17' && c17Pub(g).foam17 === cf.foam.rounds && c17Pub(g).left17 === 4 && g.hp === g.maxHp);
  const hp = b.allies.map((a) => a.hp);
  const e1 = use(b, RAISE, p); assert.ok(e1.c17aRaise.left === 3 && isBig(b, p.id) && !p._slip17 && c17Pub(g).shiny17.includes(p.id) && !/ミス|ダメージ/.test(lines(e1)));
  assert.ok(dmg(p) === Math.round(100 * cf.big) && dmg(q) === 100);
  // 大きい 技は 1回だけ（ぴかぴかの しるしは のこる）
  const e = ev0(); c17Damage(b, p, g, 100, {}, e); c17After(b, p, e); assert.ok(e.c17Big && !isBig(b, p.id) && dmg(p) === 100 && b.c17.done.includes(p.id));
  // 洗いに 来る: すべって おくれるが、ぴかぴか（ダメージは ない）
  assert.equal(turn(b), WASH); const w = use(b, WASH); assert.ok(w.c17aWash.ids.length === 1 && w.c17aWash.left === 2 && /つるん/.test(lines(w)) && /ぴかーん/.test(lines(w)));
  assert.deepEqual(b.allies.map((a) => a.hp), hp);
  for (const a of [q, r, s]) if (!b.c17.done.includes(a.id)) use(b, RAISE, a);
  assert.ok(b.c17.rest === cf.rest && b.c17.wins === 1 && c17Tell(b) === 'rest17' && c17Pub(g).dizzy17 === 1 && dmg(r) >= 100 * cf.rested);
  for (let i = 0; i < cf.rest; i++) { assert.equal(turn(b), SHINE); assert.match(lines(use(b, SHINE)), i < cf.rest - 1 ? /すきだらけ/ : /お仕事にもどります/); }
  assert.ok(c17Pub(g).rest17 === 0 && !b.c17.done.length);
  // 回復も 大きく なる
  until(b, FOAM); use(b, RAISE, q); assert.equal(c17HealMul(b, q), cf.big); c17After(b, q, ev0()); assert.equal(c17HealMul(b, q), 1);
});

test('ピカピカン: 何も しなくても いつか そろう・ぴかぴかは 次に のこる・たおれた 人は 数えない ＝ どの 人数でも 必ず できる', () => {
  for (const [i, kinds] of SETS.entries()) {
    const b = battle({ kinds, seed: 5 + i }); let n = 0, was = 0;
    while (!b.c17.wins && n++ < 60) { const t = turn(b); if ([FOAM, WASH].includes(t)) use(b, t); assert.ok(b.c17.wins || b.c17.done.length >= was, 'のこる'); was = b.c17.done.length; }
    assert.ok(b.c17.wins === 1, `${kinds} ${n}`);
  }
  const b = battle(); until(b, FOAM); for (const a of b.allies.slice(0, 3)) use(b, RAISE, a); assert.equal(left17a(b).length, 1);
  Object.assign(b.allies[3], { alive: false, hp: 0 }); const ev = ev0(); c17After(b, b.allies[0], ev); assert.ok(b.c17.rest && ev.c17aAll);
});

test('たおさない: HP 1 で 手が 止まる（勝ち）・「やっつけた」と 言わない', () => {
  const b = battle(), g = body17(b), ev = ev0(); g.hp -= c17Damage(b, b.allies[0], g, 9999999, {}, ev);
  assert.ok(g.hp === 1 && b.c17.won && b.pendingEnd.outcome === 'win' && /ぴたりと止まった/.test(lines(ev)) && c17Pub(g).down17 === 1 && c17Damage(b, b.allies[0], g, 50, {}, ev0()) === 0 && c17Tell(b) === null);
  assert.ok(readFileSync(new URL('../public/js/shared/world/battles.js', import.meta.url), 'utf8').includes('q?.c17'));
});

test('オート: 泡の 間は 手を 上げる・すんだ 人は ふつう。ほかの 戦いには 出ない', () => {
  const none = () => ({ type: 'attack' }), b = battle(); assert.equal(c17Plan(b, b.allies[0], none), null);
  until(b, FOAM); assert.equal(c17Plan(b, b.allies[0], none).id, RAISE); use(b, RAISE, b.allies[0]); assert.equal(needs17(b, b.allies[0]), null);
  assert.equal(c17Plan({ allies: [] }, b.allies[0], none), undefined);
  assert.ok(!battle({ enemies: ['c17a_moss'] }).c17 && !battle({ enemies: ['c16d_hiemoe'] }).c17);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 10分 いない', () => {
  for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run('pika', undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 600), `${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 店の ランク 24（10こ）・見た目 3こ（弱い）・素材・札の 絵', () => {
  assert.ok(C17A_SHOP_ADD.length === 10 && C17A_FUN.length === 3); assert.deepEqual(SHOP_RANK_K[24], C17A_SHOP_K);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C17A)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length <= 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C17A_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 88000 && it.price <= 98000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); else if (it.type === 'head') assert.ok(it.def <= 85, id); }
  for (const id of C17A_FUN) assert.ok(ITEMS[id].rarity === 2 && !(ITEMS[id].price > 0) && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const m of [IRON_LEAF, SOAP17]) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  assert.ok(MONSTERS[C17A_PIKA].drops.bonus.includes(SOAP17));
});

test('がめん: 命令・はじめから カーソル・送る／ 開き直す／ 札・知らせ（16字まで。形と 字でも）／ 姿', () => {
  const H = { id: 'e0', species: C17A_PIKA, alive: true, c17Kind: 'cleaner', foam17: 2, shiny17: [], left17: 4, big17: [], rest17: 0, dizzy17: 0, down17: 0 }, me = { id: 'a0', abilities: [] }, sent = [];
  let foe = H; const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map(), enemies: () => [foe] }, vals = (x) => { foe = x; return c8rCmdItems(sc, me).items.map((i) => i.value); };
  assert.deepEqual(vals(H), [C17_RAISE]); for (const o of [{ foam17: 0 }, { shiny17: ['a0'], big17: ['a0'] }, { foam17: 0, rest17: 2 }]) assert.deepEqual(vals({ ...H, ...o }), []);
  assert.match(c17CmdItems(sc, me).info, /攻撃/); c8rCmdPick(sc, me, C17_RAISE); assert.deepEqual(sent.at(-1), { type: 'ability', id: RAISE });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.ok(js.includes('C17_CMDS.has(items[0]?.value)')); for (const v of C17_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c17Now: '' };
  assert.ok(refresh17(s2, H) && !refresh17(s2, H) && refresh17(s2, { ...H, shiny17: ['a0'] }) && open === 2);
  for (const [x, art, word, pose] of [[H, 'm15awa', 'どうぞ', 'foam'], [{ ...H, foam17: 0, rest17: 2, dizzy17: 1 }, 'bigstar', '今だ', 'shine']]) { const m = c17Mark(x); assert.ok([...m.text].length <= 16 && m.text.includes(word) && m.art === art && PROPS[art], m.text); if (fineOf(`${x.species}~${pose}`)) assert.equal(monState(x)?.sp, `${x.species}~${pose}`); }
  assert.equal(c17Mark({ ...H, foam17: 0 }), null); assert.equal(c17Mark({ ...H, down17: 1 }), null);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c17Down: { kind: 'cleaner' } }, { c17aAll: {} }, { c17aRaise: { left: 4 } }, { c17aWash: { left: 4 } }, { c17aFoam: {} }]; for (const ev of evs) c17Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  const id = C17A_BATTLE.pika; assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id]);
  assert.equal(Object.keys(C17A_ABILITIES).length, 13);
  for (const a of Object.keys(C17A_ABILITIES)) assert.ok(m15Def(a) && (a === RAISE || foeDef(a, false)), a);
  for (const a of m15Ids()) { const d = m15Def(a); assert.ok(MONSTERS[M15_STAR[a][0]] && BG[d.row.bg] && d.row.len <= (a.startsWith('m17z_') ? 2600 : 1580) && d.row.h >= 300 && d.row.h <= (a.startsWith('m17z_') ? 1200 : 760), a); } // m17z_ … ゼロバン（第5部の 最後なので 長め。c17d-b.test.js でも 見る）
  const src = readFileSync(new URL('../public/js/client/render/skfx-m15.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m1[2-5][a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c17a.js`), 'shared/battle-c17.js', 'shared/battle-c17-kit.js', 'shared/battle-c17a.js', 'client/battle-c17.js', 'client/render/skfx-m15.js', 'client/render/skfx-m15-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});

test('サビマルの「もぐ、もぐ」: 守りが 下がらなかった 時は、その 技だけの 文（ほかの 技の「効かなかった」は そのまま）', () => {
  const b = battle({ enemies: ['c17a_rust'] }), c = b.enemies[0], t = b.allies[0], d = ABILITIES.m17a_rs_munch.effect.parts[1]; b.rng.chance = () => false;
  const say = (eff) => { const ev = ev0(); b.applyDebuff(c, t, eff, ev); return lines(ev); };
  assert.equal(say(d), 'しかし、装備はびくともしなかった！'); assert.equal(say({ type: 'debuff', stat: 'def', mult: 0.9, chance: 0.5 }), `しかし${t.name}には効かなかった！`);
});
