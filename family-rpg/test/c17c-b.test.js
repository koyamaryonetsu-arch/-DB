// 第159回: 第5部 第3章 第3幕「名前が消える朝」の 戦いと 品 … 名前・コヅツミ・ツマミーア（おとどけ）・強さ・品・画面・文字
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
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { C17C_BATTLE, C17C_LV, C17C_TABLE, C17C_SHOP_OPEN } from '../public/js/shared/maps/c17c-flags.js';
import { C17C_MINIONS, C17C_TSUMA } from '../public/js/shared/data/monsters-c17c.js';
import { C17C_ABILITIES, CLAWED, DROP, HEAVY17, CALL } from '../public/js/shared/data/abilities-c17c.js';
import { C17C_FUN, C17C_CRAFT, C17C_RECIPES, C17C_SHOP_ADD, C17C_SHOP_K, ITEMS_C17C, TAPE17, TAG17 } from '../public/js/shared/data/items-c17c.js';
import { body17, c17After, c17Damage, c17Effect, c17Plan, c17Pub, c17Tell, c17TurnStart, needs17 } from '../public/js/shared/battle-c17.js';
import { earthPresent } from '../public/js/client/battle-earth.js';
import { CLAW_KIND } from '../public/js/shared/battle-c17c.js';
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { recipeOpen } from '../public/js/shared/data/forge.js';
import { conf17 } from '../public/js/shared/battle-c17-kit.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m15Def, M15_STAR } from '../public/js/client/render/skfx-m15.js';
import { STAR_C } from '../public/js/client/render/skfx-m15c.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C17_CMDS, C17_CALL, c17CmdItems, c17Mark, c17Present, refresh17 } from '../public/js/client/battle-c17.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], SETS = [['player'], ['player', 'player'], ['player', 'npc', 'npc'], ['player', 'monster', 'monster', 'monster'], FOUR, [...FOUR, 'npc']];
function battle({ kinds = FOUR, seed = 3, human = false } = {}) {
  const four = ch9Party('tsuma', 178, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: !(human && i === 0), tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [C17C_TSUMA], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
}
const ev0 = (o = {}) => ({ lines: [], upd: [], results: [], ...o });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body17(b); c.telegraph = null; c17TurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body17(b)) => { const ev = ev0({ ability: id }); if (c.side === 'enemy') c.telegraph = null; c17Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c17After(b, c, ev); return ev; };
const until = (b, want) => { for (let i = 0; i < 14; i++) { const t = turn(b); if (t === want) return use(b, t); } return assert.fail(want); };
const held = (b) => b.get(c17Pub(body17(b)).held17);

test('名前・コヅツミ（仲間・自分だけの 技・ランク・素材）・出る 所', () => {
  assert.equal(MONSTERS[C17C_TSUMA].name, 'ツマミーア');
  const e = FIXED_ENCOUNTERS[C17C_BATTLE.tsuma]; assert.ok(e.boss && e.canFlee === false && MONSTERS[C17C_TSUMA].lv === C17C_LV.tsuma && ch15Ready('tsuma') && CH15_IDS.tsuma === C17C_TSUMA);
  const b = battle(); assert.ok(b.mechBoss && b.tellAll && c17Tell(b) === 'claw' && b.allies.every((a) => a.abilities.includes(CALL)));
  for (const sp of C17C_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C17C_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv === C17C_LV.land && f.rate >= 1 / 22 && f.mix[0] !== m.race && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && f.learn.filter(([l]) => l <= 10).length >= 2, sp);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M15_STAR[a][0] === sp, a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
  }
  for (const t of Object.values(C17C_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
});

test('ツマミーア: 1人を つまむ（動けない・番号）→ だれか 1人が よぶと 荷物が 落ちる ／ よばないと ぽいっ（たおれない）', () => {
  const b = battle(), g = body17(b), cf = conf17(C17C_TSUMA, b), a0 = b.allies[0];
  assert.ok(use(b, CALL, a0).lines[0].includes('身を守った') && a0.defending && !b.c17.wins);
  const e = until(b, CLAWED), t = held(b); assert.ok(t.status.rift.kind === CLAW_KIND && c17Pub(g).num17 === b.allies.indexOf(t) + 1 && c17Tell(b) === 'held17' && /ひょいっ/.test(lines(e)) && !/地割れ/.test(lines(e)));
  const who = b.allies.find((a) => a !== t), s = use(b, CALL, who);
  assert.ok(!t.status.rift && who.defending && !c17Pub(g).held17 && b.c17.rest === cf.rest && c17Tell(b) === 'rest17' && c17Pub(g).dizzy17 === 1 && lines(s).includes(`${t.name}ーーっ！`) && /ごちん/.test(lines(s)) && !/ミス|ダメージ/.test(lines(s)));
  assert.equal(c17Damage(b, who, g, 100, {}, ev0()), Math.round(100 * cf.rested));
  for (let i = 0; i < cf.rest; i++) { assert.equal(turn(b), HEAVY17); use(b, HEAVY17); } assert.equal(c17Pub(g).rest17, 0);
  until(b, CLAWED); const t2 = held(b); assert.notEqual(t2, t, '同じ 人を つづけて つままない'); t2.hp = 5; assert.equal(turn(b), DROP); const d = use(b, DROP); assert.ok(t2.hp >= 1 && t2.alive && !t2.status.rift && !held(b) && b.c17.drops === 1 && /おとどけでーす/.test(lines(d)));
});

test('よべる 人が いない 時は 相棒が よぶ ＝ どの 人数でも 必ず もどれる', () => {
  for (const kinds of SETS) {
    const b = battle({ kinds }); until(b, CLAWED); const t = held(b); for (const a of b.allies) if (a !== t) { a.hp = 0; a.alive = false; }
    const ev = ev0(); b.doIncapacitated(t, ev); assert.ok(!t.status.rift && b.c17.roars === 1 && b.c17.rest > 0 && /ノッシ「ぐおおおん！」/.test(lines(ev)), `${kinds}`);
    const c = battle({ kinds }); until(c, CLAWED); const u = held(c); for (const a of c.allies) if (a !== u) a.status.sleep = 2; use(c, DROP); assert.ok(c.c17.roars === 1 && !c.c17.drops && !u.status.rift);
  }
  const b = battle(); until(b, CLAWED); const t = held(b), ev = ev0(); b.doIncapacitated(t, ev); assert.ok(t.status.rift && /名前をよぶ/.test(lines(ev)));
});

test('オート: よぶ。人が いる 時は 自動の 仲間が 1回 待つ ／ たおさない（つままれた 人も もどる）', () => {
  const none = () => ({ type: 'attack' }), b = battle(); assert.equal(c17Plan(b, b.allies[0], none), null); until(b, CLAWED); const t = held(b), o = b.allies.find((a) => a !== t); assert.equal(c17Plan(b, o, none).id, CALL); assert.ok(!needs17(b, t));
  const h = battle({ human: true, seed: 8 }); do { until(h, CLAWED); if (held(h) === h.allies[0]) use(h, DROP); } while (!held(h)); const n = h.allies.find((a, i) => i && a !== held(h)); assert.equal(needs17(h, h.allies[0]), CALL); assert.equal(needs17(h, n), null); c17After(h, n, ev0({ ability: 'gira' })); assert.equal(needs17(h, n), CALL);
  const g = body17(b), ev = ev0(); g.hp -= c17Damage(b, o, g, 9999999, {}, ev);
  assert.ok(g.hp === 1 && b.c17.won && b.pendingEnd.outcome === 'win' && !t.status.rift && /そっと開いた/.test(lines(ev)) && c17Pub(g).down17 === 1 && !c17Pub(g).held17 && c17Tell(b) === null);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 10分 いない', () => {
  for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run('tsuma', undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 600), `${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 店の ランク 25（10こ）・見た目 3こ・合わせの品 4つ・素材・札の 絵', () => {
  const names = Object.values(ITEMS).map((x) => x.name); assert.ok(C17C_SHOP_ADD.length === 10 && C17C_FUN.length === 3 && C17C_CRAFT.length === 4); assert.deepEqual(SHOP_RANK_K[25], C17C_SHOP_K);
  for (const id of Object.keys(ITEMS_C17C)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length <= 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C17C_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 88000 && it.price <= 100000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); else if (it.type === 'head') assert.ok(it.def <= 85, id); }
  for (const id of C17C_FUN) assert.ok(ITEMS[id].rarity === 2 && !(ITEMS[id].price > 0) && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const id of C17C_CRAFT) { const it = ITEMS[id], r = C17C_RECIPES.find((x) => x.id === id); assert.ok(it.forge && it.rarity === 3 && r.gold > 0 && r.mats.length >= 3 && r.mats.every(([m, n]) => ITEMS[m]?.type === 'mat' && n > 0) && (!it.atk || it.atk < j5(it.cat)), id); assert.ok(!recipeOpen(r, () => false) && recipeOpen(r, (f) => f === C17C_SHOP_OPEN), id); }
  for (const m of [TAPE17, TAG17]) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  assert.ok(MONSTERS[C17C_TSUMA].drops.bonus.includes(TAG17));
});

test('がめん: 命令・送る／ 開き直す／ 札・知らせ（16字まで）／ 姿', () => {
  const H = { id: 'e0', species: C17C_TSUMA, alive: true, c17Kind: 'claw', held17: 'a1', num17: 2, big17: [], rest17: 0, dizzy17: 0, down17: 0 }, me = { id: 'a0', abilities: [] }, sent = [];
  let foe = H; const sc = { allies: () => [{ id: 'a1', name: 'ゆうた' }], send: (m) => sent.push(m), c: new Map(), enemies: () => [foe] }, vals = (x) => { foe = x; return c8rCmdItems(sc, me).items.map((i) => i.value); };
  assert.deepEqual(vals(H), [C17_CALL]); assert.match(c17CmdItems(sc, me).info, /ゆうた/); for (const o of [{ held17: null }, { held17: 'a0' }, { held17: null, rest17: 2 }]) assert.deepEqual(vals({ ...H, ...o }), []);
  c8rCmdPick(sc, me, C17_CALL); assert.deepEqual(sent.at(-1), { type: 'ability', id: CALL });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C17_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c17Now: '' };
  assert.ok(refresh17(s2, H) && !refresh17(s2, H) && refresh17(s2, { ...H, held17: null }) && open === 2);
  for (const [x, word, pose] of [[H, '荷物', 'hold'], [{ ...H, held17: null, rest17: 2 }, '今だ', 'drop']]) { const m = c17Mark(x); assert.ok([...m.text].length <= 16 && m.text.includes(word) && PROPS[m.art], m.text); if (fineOf(`${x.species}~${pose}`)) assert.equal(monState(x)?.sp, `${x.species}~${pose}`); }
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c17Down: { kind: 'claw' } }, { c17cSlip: {} }, { c17cDrop: {} }, { c17cPinch: {} }]; for (const ev of evs) c17Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
  const two = []; earthPresent({ banner: (t) => two.push(t), shake() {}, allies: () => [], enemies: () => [], game: { audio: { sfx() {} } }, c: new Map() }, { lines: [], n1Trap: { who: 'a1', kind: CLAW_KIND } }, {}, null, null); assert.deepEqual(two, [], '地われの 知らせは 重ならない');
});

test('負けた 時の ヒント・技の 絵・文字', () => {
  const id = C17C_BATTLE.tsuma; assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id]);
  assert.equal(Object.keys(C17C_ABILITIES).length, 9); assert.deepEqual(Object.keys(STAR_C).sort(), Object.keys(C17C_ABILITIES).sort());
  for (const a of Object.keys(C17C_ABILITIES)) { const d = m15Def(a); assert.ok(d && (a === CALL || foeDef(a, false)) && MONSTERS[STAR_C[a][0]] && BG[d.row.bg] && d.row.len <= 1580 && d.row.h >= 300 && d.row.h <= 760, a); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m15c.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m15[a-z0-9]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c17c.js`), 'shared/battle-c17c.js', 'client/battle-c17.js', 'client/render/skfx-m15c.js', 'client/render/skfx-m15c-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});
