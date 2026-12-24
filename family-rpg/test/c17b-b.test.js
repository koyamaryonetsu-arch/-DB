// 第159回: 第5部 第3章 第2幕「ねむる卵の船」の 戦いと 品 … 名前・魔物 4しゅ・カゾエール（かぞえ歌）・強さ・品・画面・文字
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
import { C17B_BATTLE, C17B_LV, C17B_TABLE } from '../public/js/shared/maps/c17b-flags.js';
import { C17B_MINIONS, C17B_KAZO } from '../public/js/shared/data/monsters-c17b.js';
import { C17B_ABILITIES, START, TICK, LIGHT, DIZZY, SAY } from '../public/js/shared/data/abilities-c17b.js';
import { C17B_FUN, ITEMS_C17B, FLUFF17, BEAD17 } from '../public/js/shared/data/items-c17b.js';
import { body17, c17After, c17Damage, c17Effect, c17Plan, c17Pub, c17Tell, c17TurnStart, needs17 } from '../public/js/shared/battle-c17.js';
import { loud17, need17b } from '../public/js/shared/battle-c17b.js';
import { conf17 } from '../public/js/shared/battle-c17-kit.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m15Def, M15_STAR } from '../public/js/client/render/skfx-m15.js';
import { STAR_B } from '../public/js/client/render/skfx-m15b.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C17_CMDS, C17_SAY, c17CmdItems, c17Mark, c17Present, refresh17 } from '../public/js/client/battle-c17.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], SETS = [['player'], ['player', 'player'], ['player', 'npc', 'npc'], ['player', 'monster', 'monster', 'monster'], FOUR, [...FOUR, 'npc']];
function battle({ kinds = FOUR, seed = 3 } = {}) {
  const four = ch9Party('kazo', 175, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [C17B_KAZO], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
}
const ev0 = (o = {}) => ({ lines: [], upd: [], results: [], ...o });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body17(b); c.telegraph = null; c17TurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body17(b)) => { const ev = ev0({ ability: id }); if (c.side === 'enemy') c.telegraph = null; c17Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c17After(b, c, ev); return ev; };
const skill = (b, c, id = 'gira', fx = { type: 'ability' }) => { const ev = ev0({ ability: id, fx }); c17After(b, c, ev); return ev; };
const until = (b, want) => { for (let i = 0; i < 14; i++) { const t = turn(b); if (t === want) return use(b, t); } return assert.fail(want); };
const back = (b) => { for (const a of b.allies) { a.alive = true; a.hp = a.maxHp; a.defending = false; } };

test('名前・魔物 4しゅ（仲間・自分だけの 技・ランク・素材）・出る 所', () => {
  assert.deepEqual(C17B_MINIONS.map((k) => MONSTERS[k].name), ['ミマワリン', 'ホコリン', 'カリコット', 'ハナハコビ']);
  assert.equal(MONSTERS[C17B_KAZO].name, 'カゾエール');
  const e = FIXED_ENCOUNTERS[C17B_BATTLE.kazo]; assert.ok(e.boss && e.canFlee === false && MONSTERS[C17B_KAZO].lv === C17B_LV.kazo && ch15Ready('kazo') && CH15_IDS.kazo === C17B_KAZO);
  const b = battle(); assert.ok(b.mechBoss && b.tellAll && c17Tell(b) === 'counter' && b.allies.every((a) => a.abilities.includes(SAY)));
  for (const sp of C17B_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C17B_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv >= C17B_LV.cradle && m.lv <= C17B_LV.garden && f.rate >= 1 / 22 && f.mix.length && f.mix[0] !== m.race && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M15_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
  }
  for (const t of Object.values(C17B_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
  assert.ok(C17B_MINIONS.every((sp) => Object.values(C17B_TABLE).some((t) => ENCOUNTER_TABLES[t].some((x) => x.group.some(([y]) => y === sp)))));
});

test('カゾエール: 10から へって 0で 光る（防御で しのげる）・ちがう 数で 2つ・技で 1つ もどる・need で 目が 回る', () => {
  const b = battle(), g = body17(b), cf = conf17(C17B_KAZO, b), need = need17b(cf), [p, q, r, s] = b.allies;
  assert.ok(use(b, SAY, p).lines[0].includes('身を守った') && p.defending && !b.c17.held); back(b);
  assert.match(lines(until(b, START)), /10…/); assert.ok(c17Tell(b) === 'count17' && c17Pub(g).count17 === 10 && !c17Pub(g).slip17);
  let was = 10; for (const n of [7, 4, 1]) { assert.equal(turn(b), TICK); const e = use(b, TICK); assert.ok(c17Pub(g).count17 === n && n < was && e.c17bTick.n === n); was = n; }
  p.defending = true; const hp = b.allies.map((a) => a.hp); assert.equal(turn(b), LIGHT); const l = use(b, LIGHT); assert.match(lines(l), /まぶしいですよ[\s\S]*しのいだ/); assert.ok(b.allies.every((a, i) => a.hp < hp[i]) && c17Pub(g).count17 === 0); back(b);
  // 命令 … 2つ。ふつうの 技 … 1つ（1つの 数の 間に 1人 1回）。歌 … 2つ。攻撃・しっぱい … 0
  until(b, START); use(b, TICK); const e1 = use(b, SAY, p); assert.ok(e1.c17bSay.n === 9 && b.c17.held === 2 && c17Pub(g).slip17 === 1 && p.defending && /ちがいます！9！/.test(lines(e1)) && !/ミス|ダメージ/.test(lines(e1)));
  assert.ok(skill(b, q).c17bSlip && b.c17.held === 3 && !skill(b, q).c17bSlip && b.c17.held === 3); skill(b, r, 'gira', { type: 'fizzle' }); assert.equal(b.c17.held, 3);
  const song = Object.keys(ABILITIES).find((k) => loud17(k) && ABILITIES[k].kind !== 'monster'); const e2 = skill(b, r, song); assert.ok(e2.c17bSlip.big && b.c17.held === 5 && /いい歌ですね/.test(lines(e2)) && !loud17('gira'));
  while (b.c17.held && b.c17.held < need) use(b, SAY, s);
  assert.ok(b.c17.wins === 1 && b.c17.rest === cf.rest && c17Pub(g).dizzy17 === 1 && !c17Pub(g).count17 && c17Tell(b) === 'rest17' && c17Damage(b, p, g, 100, {}, ev0()) === Math.round(100 * cf.rested));
  for (let i = 0; i < cf.rest; i++) { assert.equal(turn(b), DIZZY); use(b, DIZZY); } assert.equal(c17Pub(g).rest17, 0);
});

test('カゾエール: ずれは 次に のこる ＝ どの 人数でも・技だけでも 必ず 目が 回る', () => {
  for (const [i, kinds] of SETS.entries()) for (const how of ['say', 'skill']) {
    const b = battle({ kinds, seed: 5 + i }); let n = 0, was = 0;
    while (!b.c17.wins && n++ < 90) { const t = turn(b); if ([START, TICK, LIGHT].includes(t)) { use(b, t); back(b); if (t === TICK) how === 'say' ? use(b, SAY, b.allies[0]) : skill(b, b.allies[0]); } assert.ok(b.c17.wins || b.c17.held >= was, 'のこる'); was = b.c17.held; }
    assert.ok(b.c17.wins === 1, `${kinds} ${how} ${n}`);
  }
});

test('たおさない・オート', () => {
  const b = battle(), g = body17(b), ev = ev0(), none = () => ({ type: 'attack' });
  assert.equal(c17Plan(b, b.allies[0], none), null); until(b, START); assert.equal(c17Plan(b, b.allies[0], none).id, SAY); assert.equal(needs17(b, b.allies[0]), SAY);
  g.hp -= c17Damage(b, b.allies[0], g, 9999999, {}, ev);
  assert.ok(g.hp === 1 && b.c17.won && b.pendingEnd.outcome === 'win' && /ぴたりと止まった/.test(lines(ev)) && c17Pub(g).down17 === 1 && !c17Pub(g).count17 && c17Tell(b) === null);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 10分 いない', () => {
  for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run('kazo', undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 600), `${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 見た目 3こ（弱い）・素材・札の 絵', () => {
  const names = Object.values(ITEMS).map((x) => x.name); assert.equal(C17B_FUN.length, 3);
  for (const id of Object.keys(ITEMS_C17B)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length <= 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of C17B_FUN) assert.ok(ITEMS[id].rarity === 2 && !(ITEMS[id].price > 0) && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const m of [FLUFF17, BEAD17]) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  assert.ok(MONSTERS[C17B_KAZO].drops.bonus.includes(BEAD17));
});

test('がめん: 命令・送る／ 開き直す／ 札・知らせ（16字まで。数の 字と 形）／ 姿', () => {
  const H = { id: 'e0', species: C17B_KAZO, alive: true, c17Kind: 'counter', count17: 10, held17: 0, need17: 14, left17: 7, slip17: 0, big17: [], rest17: 0, dizzy17: 0, down17: 0 }, me = { id: 'a0', abilities: [] }, sent = [];
  let foe = H; const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map(), enemies: () => [foe] }, vals = (x) => { foe = x; return c8rCmdItems(sc, me).items.map((i) => i.value); };
  for (const n of [10, 7, 1]) assert.deepEqual(vals({ ...H, count17: n }), [C17_SAY]); assert.deepEqual(vals({ ...H, count17: 0 }), []); assert.deepEqual(vals({ ...H, count17: 0, rest17: 2 }), []); assert.match(c17CmdItems(sc, me).info, /攻撃/);
  c8rCmdPick(sc, me, C17_SAY); assert.deepEqual(sent.at(-1), { type: 'ability', id: SAY });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C17_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c17Now: '' };
  assert.ok(refresh17(s2, H) && !refresh17(s2, { ...H, count17: 7 }) && refresh17(s2, { ...H, count17: 1 }) && open === 2, '数が かわる たびに まどを 開き直さない（0の 前と 終わりだけ）');
  for (const [x, word, pose] of [[H, '10', 'count'], [{ ...H, count17: 7, held17: 5, left17: 5 }, 'あと5回', 'count'], [{ ...H, count17: 4 }, '4', 'count'], [{ ...H, count17: 1 }, '0', 'count'], [{ ...H, count17: 0, rest17: 2, dizzy17: 1 }, '今だ', 'dizzy']]) { const m = c17Mark(x); assert.ok([...m.text].length <= 16 && m.text.includes(word) && PROPS[m.art], m.text); if (fineOf(`${x.species}~${pose}`)) assert.equal(monState(x)?.sp, `${x.species}~${pose}`); }
  for (let n = 1; n <= 10; n++) assert.ok(PROPS[c17Mark({ ...H, count17: n }).art], n);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c17Down: { kind: 'counter' } }, { c17bLost: {} }, { c17bLight: {} }, { c17bSay: { left: 14 } }, { c17bSlip: { left: 14, big: true } }, { c17bTick: { n: 1 } }, { c17bStart: {} }]; for (const ev of evs) c17Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
});

test('負けた 時の ヒント・技の 絵・文字', () => {
  const id = C17B_BATTLE.kazo; assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id]);
  assert.equal(Object.keys(C17B_ABILITIES).length, 16); assert.deepEqual(Object.keys(STAR_B).sort(), Object.keys(C17B_ABILITIES).sort());
  for (const a of Object.keys(C17B_ABILITIES)) { const d = m15Def(a); assert.ok(d && (a === SAY || foeDef(a, false)) && MONSTERS[STAR_B[a][0]] && BG[d.row.bg] && d.row.len <= 1580 && d.row.h >= 300 && d.row.h <= 760, a); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m15b.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m15[a-z0-9]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c17b.js`), 'shared/battle-c17b.js', 'client/battle-c17.js', 'client/render/skfx-m15b.js', 'client/render/skfx-m15b-props.js', 'client/render/skfx-m15-kit.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});
