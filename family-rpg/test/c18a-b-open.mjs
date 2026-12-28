// 第6部 第1章 第1幕「鳥のいない朝」の 戦いと 品（c18a-b.test.js が、旗を 開けた 形で 読む。test/c18a-open-hook.mjs）※ ネタバレ注意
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
import { RECIPES } from '../public/js/shared/data/forge.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { SHOP_RANK_K, SHOP_RANK_TOP } from '../public/js/shared/data/shop-rank.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { C18A_BATTLE, C18A_BG, C18A_LV, C18A_REGION, C18A_TABLE } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_IKARI, C18A_MEDAL, C18A_MINIONS, C18A_NOMI } from '../public/js/shared/data/monsters-c18a.js';
import { C17A_PIKA } from '../public/js/shared/data/monsters-c17a.js';
import { AIR, BRACE, BREATH, C18A_ABILITIES, COUGH, DRAG, DROP, HOLD, LIFT, SWING } from '../public/js/shared/data/abilities-c18a.js';
import { ANCHOR18, C18A_CRAFT, C18A_FUN, C18A_RECIPES, C18A_SHOP_ADD, C18A_SHOP_K, ITEMS_C18A, SHIP_IRON, STORM_CLOTH, WIND18 } from '../public/js/shared/data/items-c18a.js';
import { body18, c18After, c18Damage, c18Effect, c18Plan, c18Pub, c18Tell, c18TurnStart, conf18, needs18 } from '../public/js/shared/battle-c18.js';
import { posOf, swallowed } from '../public/js/shared/battle-c18a.js';
import { m16Def, m16Ids, M16_STAR } from '../public/js/client/render/skfx-m16.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C18_BRACE, C18_CMDS, c18CmdItems, c18Mark, c18Present, c18Urgent, refresh18 } from '../public/js/client/battle-c18.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { checkFile } from '../tools/kanji-check.mjs';
const { ch9Party } = await import('../tools/sim-ch9.mjs');
const { CH18_FLAGS, CH18_IDS, ch18Run } = await import('../tools/sim-ch18.mjs');

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH18_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], SETS = [['player'], ['player', 'player'], ['player', 'npc', 'npc'], ['player', 'monster', 'monster', 'monster'], FOUR, [...FOUR, 'npc']];
function battle({ kinds = FOUR, seed = 3, enemies = [C18A_NOMI] } = {}) {
  const four = ch9Party('nomi', 180, true), boss = !!MONSTERS[enemies[0]].boss;
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss, canFlee: !boss, allies, enemies, hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
}
const ev0 = () => ({ lines: [], upd: [], results: [], fx: {} });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body18(b); c.telegraph = null; c18TurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body18(b)) => { const ev = { ...ev0(), ability: id }; if (c.side === 'enemy') c.telegraph = null; c18Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c18After(b, c, ev); return ev; };
const until = (b, want) => { for (let i = 0; i < 14; i++) { const t = turn(b); if (t === want) return use(b, t); if (t && ABILITIES[t].effect.type.startsWith('c18')) use(b, t); else c18After(b, body18(b), { ...ev0(), ability: t }); } return assert.fail(want); };
const hit = (b, a, n = 100) => c18Damage(b, a, body18(b), n, {}, ev0());
const boss = (sp) => battle({ enemies: [sp] });

test('名前・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  assert.deepEqual(C18A_MINIONS.map((k) => MONSTERS[k].name), ['はぐれ凧', '文くらげ', '帆まとい', '竜骨食い', 'さまよう船首像', '姿なき船長']);
  assert.deepEqual([C18A_IKARI, C18A_NOMI].map((k) => MONSTERS[k].name), ['錨鳴らし', '船呑み']);
  for (const sp of C18A_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C18A_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.region === C18A_REGION && m.lv === C18A_LV.drift && f.rate >= 1 / 22 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && own.some(([l]) => l <= 10) && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M16_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
  }
  for (const t of Object.values(C18A_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 6 && Object.values(C18A_BG).includes(ZONE_BG[t]), t);
  for (const [k, id] of Object.entries(C18A_BATTLE)) { const e = FIXED_ENCOUNTERS[id], sp = e.group[0][0]; assert.ok(e.boss && e.canFlee === false && MONSTERS[sp].lv === C18A_LV[k] && MONSTERS[sp].drops.medal === C18A_MEDAL[sp] && Object.values(CH18_IDS).includes(id), k); }
});

test('錨鳴らし: 立つ → 下ろす（固い）→ 引き上げる（胸が 開く）→ 振り下ろす → 立つ', () => {
  const b = boss(C18A_IKARI), g = body18(b), cf = conf18(C18A_IKARI, b), [p] = b.allies;
  assert.ok(b.mechBoss && b.tellAll && c18Tell(b) === 'ikari' && hit(b, p) === 100 && !p.abilities.includes(BRACE));
  assert.match(lines(until(b, DROP)), /いかりが、下りた/);
  assert.ok(c18Tell(b) === 'down18' && hit(b, p) === Math.round(100 * cf.guard) && c18Pub(g).mode18 === 'down');
  for (let i = 0; i < cf.hold; i++) assert.equal(turn(b), DRAG);
  assert.equal(turn(b), LIFT); const e = use(b, LIFT);
  assert.ok(e.warn && e.atbAfter === -cf.wait && c18Tell(b) === 'lift18' && hit(b, p) === Math.round(100 * cf.open) && c18Pub(g).open18 === 1);
  assert.equal(turn(b), SWING); const ev = { ...ev0(), ability: SWING }; c18After(b, g, ev);
  assert.ok(ev.c18iSwing && b.c18.mode === 'stand' && b.c18.next === cf.stand.every && hit(b, p) === 100);
});

test('船呑み: 息の たびに 1歩・近いほど 与える 分も 受ける 分も 大きい・ふんばると 1歩 もどる・口の前で 息が 来ると 飲まれる', () => {
  const b = battle(), g = body18(b), cf = conf18(C18A_NOMI, b), [p, q, r, s] = b.allies, was = (a) => c18Damage(b, g, a, 100, {}, ev0());
  assert.ok(b.allies.every((a) => a.abilities.includes(BRACE) && posOf(b, a.id) === 0) && c18Tell(b) === 'nomi');
  for (const n of [1, 2]) {
    const e = until(b, AIR); assert.ok(e.warn && e.c18nAir.step === 1 && !e.c18nAir.ids.length && c18Tell(b) === 'air18' && c18Pub(g).left18 === 0);
    assert.equal(turn(b), BREATH); use(b, BREATH);
    assert.ok(b.allies.every((a) => posOf(b, a.id) === n && hit(b, a) === Math.round(100 * cf.give[n]) && was(a) === Math.round(100 * cf.take[n])));
  }
  assert.ok(cf.give[2] > cf.give[1] && cf.give[1] > cf.give[0] && cf.take[2] > cf.take[1] && cf.take[1] > cf.take[0]);
  // p は 先に もどって おく。q は 吸い始めて から ふんばる。r・s は そのまま
  assert.ok(use(b, BRACE, p).c18nBrace.pos === 1 && p.defending && needs18(b, p) === null);
  const a = until(b, AIR); assert.deepEqual(a.c18nAir.ids, [q.id, r.id, s.id]); assert.ok(needs18(b, q) === BRACE && c18Pub(g).risk18.length === 3);
  use(b, BRACE, q); assert.ok(needs18(b, q) === null && needs18(b, r) === BRACE);
  g.hp = Math.round(g.maxHp * 0.7); const hp0 = g.hp, e = use(b, turn(b));
  assert.deepEqual(e.c18nBreath.eat, [r.id, s.id]); assert.ok(swallowed(b).length === 2 && r.hp > 0 && r.hp < r.maxHp && g.hp === hp0 + Math.round(g.maxHp * cf.eat.feed * 2) && c18Tell(b) === 'eat18');
  assert.deepEqual(c18Pub(g).pos18, { [p.id]: 2, [q.id]: 2, [r.id]: 3, [s.id]: 3 });
  // 仲間の 強い 一撃で 出る（遠い 所へ）→ むせる
  c18Damage(b, p, g, g.maxHp * cf.eat.spit, {}, ev0()); const o = ev0(); c18After(b, p, o);
  assert.ok(o.c18nOut.self === 0 && !swallowed(b).length && posOf(b, r.id) === 0 && b.c18.rest === cf.rest && turn(b) === COUGH && hit(b, r) === Math.round(100 * cf.give[0] * cf.rested));
});

test('船呑み: 傷が 深いと 2歩の 息が まじる（何歩かは 先に 言う）。吸い始めて から ふんばった 人は 飲まれない', () => {
  const b = battle(), g = body18(b), cf = conf18(C18A_NOMI, b), [p, q] = b.allies;
  g.hp = Math.round(g.maxHp * cf.breath.deep) - 1; const ev = ev0(); c18After(b, p, ev); assert.ok(ev.c18nDeep && /二歩/.test(lines(ev)) && c18Pub(g).step18 === 2);
  b.c18.pos[p.id] = b.c18.pos[q.id] = 1; const a = until(b, AIR); assert.ok(a.c18nAir.step === 2 && a.c18nAir.ids.includes(p.id));
  use(b, BRACE, p); const e = use(b, turn(b)); assert.deepEqual(e.c18nBreath.eat, [q.id]); assert.equal(posOf(b, p.id), 2);
  assert.equal(c18Pub(g).step18, 1, 'つぎは 1歩');
});

test('船呑み: だれも 出せなくても 自分で 出る（口の前へ）・全員 飲まれて いる 間は 口を 閉じて いる ＝ どの 人数でも 必ず 進む', () => {
  for (const [i, kinds] of SETS.entries()) {
    const b = battle({ kinds, seed: 5 + i }), all = b.allies.map((a) => a.id);
    for (const id of all) b.c18.pos[id] = 2;
    until(b, AIR); use(b, turn(b)); assert.equal(swallowed(b).length, all.length, `${kinds}`); assert.equal(turn(b), HOLD);
    let ms = 0; while (swallowed(b).length && ms < 120000) { b.tick(50); ms += 50; }
    assert.ok(!swallowed(b).length || b.over, `${kinds} ${ms}`);
  }
  const b = battle({ kinds: ['player'] }), [p] = b.allies; b.c18.pos[p.id] = 2; until(b, AIR); use(b, turn(b));
  p.status.rift.turns = 1; for (let ms = 0; swallowed(b).length && ms < 60000; ms += 50) b.tick(50);
  assert.ok(!swallowed(b).length && p.alive);
});

test('たおさない: HP 1 で 終わる（勝ち）・飲まれた 人は もどる・「倒した」と 言わない', () => {
  for (const sp of [C18A_IKARI, C18A_NOMI]) {
    const b = boss(sp), g = body18(b), ev = ev0();
    if (sp === C18A_NOMI) { for (const a of b.allies) b.c18.pos[a.id] = a === b.allies[0] ? 0 : 2; until(b, AIR); use(b, turn(b)); assert.equal(swallowed(b).length, 3); }
    g.hp -= c18Damage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(g.hp === 1 && b.c18.won && b.pendingEnd.outcome === 'win' && b.killed.includes(sp) && !swallowed(b).length && c18Pub(g).down18 === 1 && c18Tell(b) === null);
    assert.ok(!/倒し|たおし|やっつけ/.test(lines(ev)) && /ひざをついた|雲の中へ/.test(lines(ev))); assert.equal(c18Damage(b, b.allies[0], g, 50, {}, ev0()), 0);
  }
  assert.ok(readFileSync(new URL('../public/js/shared/world/battles.js', import.meta.url), 'utf8').includes('q?.c18'));
});

test('オート: 飲まれる 時は ふんばる・それ以外は ふつう。ほかの 戦いには 出ない', () => {
  const none = () => ({ type: 'attack' }), b = battle(), [p, q] = b.allies; b.c18.pos[p.id] = 2; assert.equal(c18Plan(b, p, none), null);
  until(b, AIR); assert.equal(c18Plan(b, p, none).id, BRACE); assert.equal(c18Plan(b, q, none), null); use(b, BRACE, p); assert.equal(c18Plan(b, p, none), null);
  assert.equal(c18Plan({ allies: [] }, p, none), undefined);
  assert.ok(!boss('c18a_tako').c18 && !boss(C17A_PIKA).c18);
});

test('品: 店の ランク 26（10こ）・合わせの品 2つ・見た目 4こ（弱い）・素材 4つ・札の 絵', () => {
  assert.ok(C18A_SHOP_ADD.length === 10 && C18A_FUN.length === 4 && C18A_CRAFT.length === 2 && SHOP_RANK_TOP === 26); assert.deepEqual(SHOP_RANK_K[26], C18A_SHOP_K); assert.ok(C18A_SHOP_K.lo > SHOP_RANK_K[25].hi);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C18A)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length === 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C18A_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 92000 && it.price <= 102000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); else if (it.type === 'head') assert.ok(it.def <= 85, id); }
  for (const id of C18A_FUN) assert.ok(ITEMS[id].rarity === 2 && !(ITEMS[id].price > 0) && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const m of [STORM_CLOTH, SHIP_IRON, ANCHOR18, WIND18]) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  assert.ok(MONSTERS[C18A_IKARI].drops.bonus.includes(ANCHOR18) && MONSTERS[C18A_NOMI].drops.bonus.includes(WIND18));
  for (const r of C18A_RECIPES) assert.ok(RECIPES.some((x) => x.id === r.id) && r.mats.every(([m, n]) => ITEMS[m] && n > 0), r.id);
});

test('がめん: 命令・飲まれる 時は はじめから カーソル・送る／ 開き直す／ 札・知らせ（16字まで。形と 字でも）', () => {
  const H = { id: 'e0', species: C18A_NOMI, alive: true, c18Kind: 'nomi', pos18: { a0: 1 }, left18: 2, step18: 1, air18: 0, risk18: [], eat18: [], gut18: 0, rest18: 0, open18: 0, down18: 0 }, me = { id: 'a0', abilities: [] }, sent = [];
  let foe = H; const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map(), enemies: () => [foe] }, see = (o) => { foe = { ...H, ...o }; return c8rCmdItems(sc, me); };
  assert.deepEqual(see({}).items.map((i) => i.value), [C18_BRACE]); assert.equal(see({ pos18: { a0: 0 } }).items.length, 0); assert.equal(see({ pos18: { a0: 3 }, eat18: ['a0'] }).items.length, 0);
  see({ pos18: { a0: 2 } }); assert.ok(!c18Urgent(sc, me)); see({ pos18: { a0: 2 }, air18: 1, risk18: ['a0'] }); assert.ok(c18Urgent(sc, me) && /飲まれる/.test(c18CmdItems(sc, me).info));
  c8rCmdPick(sc, me, C18_BRACE); assert.deepEqual(sent.at(-1), { type: 'ability', id: BRACE });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C18_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++ };
  refresh18(s2, H); assert.ok(!refresh18(s2, H) && refresh18(s2, { ...H, pos18: { a0: 2 } }) && open === 1);
  const I = { ...H, species: C18A_IKARI, c18Kind: 'ikari', mode18: 'stand' };
  for (const x of [H, { ...H, air18: 1 }, { ...H, air18: 1, step18: 2 }, { ...H, rest18: 1 }, I, { ...I, mode18: 'down' }, { ...I, mode18: 'lift', open18: 1 }]) { const m = c18Mark(x); assert.ok(m && [...m.text].length <= 16 && (!m.art || PROPS[m.art]), m?.text); }
  assert.equal(c18Mark({ ...H, down18: 1 }), null);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c18Down: { kind: 'ikari' } }, { c18Down: { kind: 'nomi' } }, { c18iDrop: {} }, { c18iLift: {} }, { c18nAir: { ids: [] } }, { c18nAir: { ids: ['a0'] } }, { c18nBreath: { eat: [] } }, { c18nBreath: { eat: ['a0', 'a1'] } }, { c18nOut: { self: 1 } }, { c18nOut: { self: 0 } }, { c18nDeep: {} }];
  for (const ev of evs) c18Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  for (const id of Object.values(C18A_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id] === 'ノクト', id);
  for (const a of Object.keys(C18A_ABILITIES)) assert.ok(m16Def(a) && (a === BRACE || foeDef(a, false)), a);
  assert.equal(m16Ids().length, Object.keys(C18A_ABILITIES).length);
  for (const a of m16Ids()) { const d = m16Def(a), big = /^m18[in]_/.test(a); assert.ok(MONSTERS[M16_STAR[a][0]] && BG[d.row.bg] && d.row.len <= (big ? 1700 : 1580) && d.row.h >= 300 && d.row.h <= (big ? 800 : 760), `${a} ${d.row.bg} ${d.row.len} ${d.row.h}`); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m16.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m1[2-6][a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c18a.js`), 'shared/battle-c18.js', 'shared/battle-c18a.js', 'client/battle-c18.js', 'client/render/skfx-m16.js', 'client/render/skfx-m16-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname).filter((x) => x.kind !== 'kana'); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 11分 いない', { skip: !!process.env.NO_POWER }, () => {
  for (const boss of ['ikari', 'nomi']) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'know']]) {
    const l = [0, 1, 2, 3].map((i) => ch18Run(boss, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.some((r) => r.outcome === 'win') && l.every((r) => r.seconds <= 660), `${boss} ${party} ${mode} ${l.map((r) => `${r.outcome} ${Math.round(r.seconds)}`)}`);
  }
});
