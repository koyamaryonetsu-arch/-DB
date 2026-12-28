// 第6部 第1章 第2幕の 戦いと 品（c18b-b.test.js が、旗を 開けた 形で 読む。test/c18b-open-hook.mjs）※ ネタバレ注意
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
import { SHOPS } from '../public/js/shared/data/shops.js';
import { MAT_DROPS, monsterDrops } from '../public/js/shared/data/loot.js';
import { RECIPES } from '../public/js/shared/data/forge.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { SHOP_RANK_K, SHOP_RANK_TOP } from '../public/js/shared/data/shop-rank.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { C18B_BATTLE, C18B_BG, C18B_LV, C18B_TABLE } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_KOE, C18B_MEDAL, C18B_MINIONS, C18B_TSUNA } from '../public/js/shared/data/monsters-c18b.js';
import { BLADE, C18B_ABILITIES, CALL, CRACK, DIZZY, FALL, OPEN, PULL, SING } from '../public/js/shared/data/abilities-c18b.js';
import { C18B_FX_MATS, C18B_RECIPES, C18B_SHOP, C18B_SHOP_ADD, C18B_SHOP_K, ITEMS_C18B } from '../public/js/shared/data/items-c18b.js';
import { body18, c18After, c18Block, c18Damage, c18Effect, c18Plan, c18Pub, c18Tell, c18TurnStart, conf18, needs18 } from '../public/js/shared/battle-c18.js';
import { loaded, voiceOf } from '../public/js/shared/battle-c18b.js';
import { m17Def, m17Ids, M17_STAR } from '../public/js/client/render/skfx-m17.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C18_CMDS, C18_PULL, c18CmdItems, c18Mark, c18Present, c18Urgent, refresh18 } from '../public/js/client/battle-c18.js';
import { c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { checkFile } from '../tools/kanji-check.mjs';
const { ch9Party } = await import('../tools/sim-ch9.mjs');
const { CH18_FLAGS, CH18_IDS, ch18Run } = await import('../tools/sim-ch18.mjs');

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH18_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], FUN = ['c18bf_obi', 'c18bf_megane', 'c18bf_maekake', 'c18bf_kanzashi'];
function battle(sp, { kinds = FOUR, seed = 3 } = {}) {
  const four = ch9Party('tsuna', 180, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [sp], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
}
const ev0 = () => ({ lines: [], upd: [], results: [], fx: {} });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body18(b); c.telegraph = null; c18TurnStart(b, c, ev0(), false); const t = c.telegraph; c.telegraph = null; return t; };
const use = (b, id, c = body18(b)) => { const ev = { ...ev0(), ability: id }; c18Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c18After(b, c, ev); return ev; };
const hit = (b, a, n = 100) => c18Damage(b, a, body18(b), n, {}, ev0());
// 決まった わりあいの ダメージ（守りの 品や 職業で、少し 軽く なる 人が いる）
const about = (a, k) => { const n = (a.maxHp - a.hp) / a.maxHp; return n <= k + 0.001 && n >= k * 0.93; };
// ふつうの 攻撃を 1回（綱切り: 荷が 1つ つるされる）
const strike = (b, id) => { const ev = { ...ev0(), ability: id }; c18After(b, body18(b), ev); return ev; };
// 味方が 声を 出す（攻め・いやし・守り）
const say = (b, a, v) => { const ev = { ...ev0(), name: `${v}の技` }; if (v === 'def') ev.fx.type = 'defend'; else if (v === 'heal') ev.ability = Object.keys(ABILITIES).find((k) => ABILITIES[k].kind === 'spell' && ABILITIES[k].effect.type === 'heal'); else { ev.fx.type = 'attack'; ev.results.push({ id: body18(b).id, dmg: 5 }); } c18After(b, a, ev); return ev; };
const cork = (b, a, v) => { const t = turn(b); if (t !== CALL) assert.equal(turn(b), CALL); use(b, CALL); say(b, a, v); assert.equal(turn(b), SING); return use(b, SING); };

test('名前・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所・背景', () => {
  assert.deepEqual(C18B_MINIONS.map((k) => MONSTERS[k].name), ['つりかぎ', 'からっぽの上着', '板ばしり', 'びん詰めの嵐', 'ガラスのやどかり', '宛名なし']);
  assert.deepEqual([C18B_TSUNA, C18B_KOE].map((k) => MONSTERS[k].name), ['綱切り', '声集め']);
  for (const sp of C18B_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C18B_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.lv === C18B_LV.rope && f.rate >= 1 / 22 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && own.some(([l]) => l <= 10) && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M17_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.351, `${sp} ${sum}`);
  }
  for (const t of Object.values(C18B_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 6 && Object.values(C18B_BG).includes(ZONE_BG[t]), t);
  for (const [k, id] of Object.entries(C18B_BATTLE)) { const e = FIXED_ENCOUNTERS[id], sp = e.group[0][0]; assert.ok(e.boss && e.canFlee === false && MONSTERS[sp].lv === C18B_LV[k] && MONSTERS[sp].drops.medal === C18B_MEDAL[sp] && CH18_IDS[k] === id, k); }
  assert.equal(FIXED_ENCOUNTERS[C18B_BATTLE.koe].bg, C18B_BG.shelf, '声集めは 山の 上');
});

test('綱切り: 荷を 3つ つるす → 刃を 上げる → 落ちる。人の 上は 重く、防御で 軽い・送った 数だけ 大きく ふらつく', () => {
  const b = battle(C18B_TSUNA), g = body18(b), cf = conf18(C18B_TSUNA, b);
  assert.ok(b.mechBoss && b.tellAll && c18Tell(b) === 'tsuna' && b.allies.every((a) => a.abilities.includes(PULL)));
  assert.match(c18Block(b, { type: 'ability', id: PULL }), /荷が無い/); assert.equal(b.validate(b.allies[0], { type: 'ability', id: PULL }).ok, false, '荷が 無い 番は えらべない');
  assert.equal(turn(b), null); assert.match(lines(strike(b, 'm18t_snip')), /荷がつるされた！\n（当たると、倒れるほど重い/); strike(b, 'm18t_snip'); assert.equal(turn(b), null); assert.ok(!/倒れる/.test(lines(strike(b, 'm18t_snip'))), '重さの 知らせは はじめの 1回');
  assert.ok(loaded(b).length === 3 && c18Block(b, { type: 'ability', id: PULL }) === null && Object.keys(c18Pub(g).load18).length === 3);
  assert.equal(turn(b), BLADE); const e = use(b, BLADE); assert.ok(e.warn && e.atbAfter === -cf.wait && c18Tell(b) === 'blade18' && c18Pub(g).left18 === 0 && /倒れるほど重い。「引く」か、防御を/.test(lines(e)));
  use(b, PULL, b.allies[3]); b.c18.over = 0; // 1つは どける
  const [p, q] = loaded(b); for (const a of b.allies) a.hp = a.maxHp; q.defending = true;
  assert.equal(turn(b), FALL); const f = use(b, FALL);
  assert.ok(f.c18tFall.n === 0 && about(p, cf.fall.k) && about(q, cf.fall.guard) && /受け止めた/.test(lines(f)));
  assert.ok(!loaded(b).length && !b.c18.rest && hit(b, p) === 100);
  // 2つとも 送る
  strike(b, 'm18t_snip'); strike(b, 'm18t_snip'); const [r] = loaded(b); r.hp = 1; q.defending = false;
  assert.equal(use(b, PULL, b.allies[0]).c18tPull.from, r.id, '弱って いる 人の 上から'); use(b, PULL, b.allies[1]);
  assert.ok(!loaded(b).length && c18Pub(g).over18 === 2 && /もう、頭の上に無い/.test(lines(use(b, PULL, b.allies[2]))));
  use(b, BLADE); const hp = g.hp, h = use(b, FALL);
  assert.ok(h.c18tFall.n === 2 && !h.c18tFall.ids.length && hp - g.hp === Math.round(g.maxHp * cf.fall.boss * 2) && c18Pub(g).heavy18 === 1 && hit(b, p) === Math.round(100 * cf.heavy[1]));
  assert.ok(cf.heavy[1] > cf.heavy[0]); assert.equal(turn(b), DIZZY); for (let i = 0; i < cf.rest; i++) use(b, DIZZY); assert.ok(!b.c18.rest && hit(b, p) === 100);
});

test('綱切り: 人数が 少ない 時は 1回りに 1つ・倒れた 人の 荷は なくなる・オートは 人の 上の 荷が 1つに なるまで 引く', () => {
  const one = battle(C18B_TSUNA, { kinds: ['player'] }); strike(one, 'm18t_snip'); assert.equal(turn(one), BLADE);
  const b = battle(C18B_TSUNA), none = () => ({ type: 'attack' }); for (let i = 0; i < 3; i++) strike(b, 'm18t_snip');
  assert.equal(needs18(b, b.allies[0]), PULL); use(b, BLADE); assert.equal(c18Plan(b, b.allies[0], none).id, PULL);
  use(b, PULL, b.allies[0]); assert.equal(c18Plan(b, b.allies[1], none).id, PULL, '人の 上に まだ 2つ');
  use(b, PULL, b.allies[1]); assert.notEqual(c18Plan(b, b.allies[2], none)?.id, PULL);
  const [t] = loaded(b); t.alive = false; t.hp = 0; c18After(b, b.allies[0], ev0()); assert.equal(loaded(b).length, 0);
});

test('声集め: 最後に 動いた 人の 声が 1本ずつ 入る・ちがう 声が 3つで 響き合う', () => {
  const b = battle(C18B_KOE), g = body18(b), cf = conf18(C18B_KOE, b), [p, q, r] = b.allies;
  assert.equal(c18Tell(b), 'koe'); assert.ok(!p.abilities.includes(PULL));
  assert.deepEqual([say(b, p, 'atk'), say(b, q, 'heal'), say(b, r, 'def')].map((e) => e.c18kVoice.voice), ['atk', 'heal', 'def']);
  assert.equal(voiceOf(b, p, { ...ev0(), fx: { type: 'sleep' } }), null, '動けない 番は 声に ならない');
  assert.match(lines(cork(b, p, 'atk')), /びんに入った/); assert.deepEqual(c18Pub(g).jars18, ['atk']); assert.deepEqual(c18Pub(g).want18, ['heal', 'def']);
  cork(b, q, 'heal'); const hp = g.hp, e = cork(b, r, 'def');
  assert.ok(e.c18kChord && hp - g.hp === Math.round(g.maxHp * cf.chord.k) && b.c18.rest === cf.rest && hit(b, p) === Math.round(100 * cf.chord.rested) && !b.c18.jars.length);
  assert.equal(turn(b), CRACK); for (let i = 0; i < cf.rest; i++) use(b, CRACK); assert.equal(hit(b, p), 100);
});

test('声集め: そろわない 3本は 次の 番に 開く（攻めは はね返る・いやしは ふさぐ・守りは 何も しない）・だれも 動かなければ 空の まま', () => {
  const b = battle(C18B_KOE), g = body18(b), cf = conf18(C18B_KOE, b), [p, q, r] = b.allies;
  cork(b, p, 'atk'); cork(b, p, 'atk'); assert.deepEqual(c18Pub(g).want18, []); cork(b, q, 'heal'); assert.ok(c18Tell(b) === 'full18' && c18Pub(g).full18);
  for (const a of b.allies) { a.hp = a.maxHp; a.defending = a === r; } g.hp = Math.round(g.maxHp / 2); const hp = g.hp;
  assert.equal(turn(b), OPEN); const e = use(b, OPEN);
  assert.deepEqual([e.c18kOpen.atk, e.c18kOpen.heal, e.c18kOpen.def], [2, 1, 0]);
  assert.ok(about(p, cf.open.atk[1]) && about(r, cf.open.atk[1] * 0.5) && g.hp - hp === Math.round(g.maxHp * cf.open.heal) && !b.c18.jars.length);
  if (turn(b) !== CALL) assert.equal(turn(b), CALL); use(b, CALL); b.c18.last = null; assert.match(lines(use(b, SING)), /空のまま/); assert.equal(b.c18.jars.length, 0);
});

test('たおさない: HP 1 で 終わる（勝ち）・「倒した」と 言わない・しかけの 傷では 終わらない', () => {
  for (const sp of [C18B_TSUNA, C18B_KOE]) {
    const b = battle(sp), g = body18(b), ev = ev0();
    if (sp === C18B_TSUNA) { b.c18.over = 2; b.c18.mode = 'blade'; g.hp = 2; use(b, FALL); assert.ok(g.hp === 1 && !b.c18.won); }
    c18Damage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(b.c18.won && b.pendingEnd.outcome === 'win' && b.killed.includes(sp) && c18Pub(g).down18 === 1 && c18Tell(b) === null);
    assert.ok(!/倒し|たおし|やっつけ/.test(lines(ev)) && /刃が、止まった|栓が、一つずつ/.test(lines(ev)));
  }
});

test('品: 店の ランク 27（10こ）・合わせの品 2つ・見た目 4こ（強さ なし・売れない）・素材・札の 絵・店', () => {
  assert.ok(C18B_SHOP_ADD.length === 10 && SHOP_RANK_TOP === 27); assert.deepEqual(SHOP_RANK_K[27], C18B_SHOP_K); assert.ok(C18B_SHOP_K.lo > SHOP_RANK_K[26].hi);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C18B)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length === 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of C18B_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 96000 && it.price <= 104000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); }
  for (const id of FUN) { const it = ITEMS[id]; assert.ok(it.unique && !it.sell && !(it.price > 0) && !it.atk && !it.def && !Object.keys(it.bonus || {}).length && !it.fx && !it.resist, id); }
  for (const m of Object.keys(C18B_FX_MATS)) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  for (const r of C18B_RECIPES) assert.ok(RECIPES.some((x) => x.id === r.id) && r.mats.every(([m, n]) => ITEMS[m] && n > 0), r.id);
  assert.ok(C18B_SHOP_ADD.every((id) => SHOPS[C18B_SHOP].items.includes(id)));
});

const T0 = { id: 'e0', species: C18B_TSUNA, alive: true, c18Kind: 'tsuna', load18: {}, over18: 0, blade18: 0, left18: 2, rest18: 0, heavy18: 0, open18: 0, down18: 0 };
const K0 = { id: 'e0', species: C18B_KOE, alive: true, c18Kind: 'koe', jars18: [], last18: null, want18: ['atk', 'heal', 'def'], call18: 0, full18: 0, left18: 2, rest18: 0, open18: 0, down18: 0 };
const TS = [T0, { ...T0, load18: { a0: 1 } }, { ...T0, load18: { a1: 2 }, over18: 1 }, { ...T0, over18: 1 }, { ...T0, load18: { a0: 1 }, blade18: 1, left18: 0 }, { ...T0, load18: { a1: 1 }, blade18: 1, left18: 0 }, { ...T0, blade18: 1, left18: 0 }, { ...T0, rest18: 1, open18: 1 }, { ...T0, rest18: 1, heavy18: 1, open18: 1 }];
const L = { id: 'a1', name: 'さくらこひめ', v: 'heal' };
const KS = [K0, { ...K0, jars18: ['atk'], want18: ['heal', 'def'] }, { ...K0, call18: 1 }, { ...K0, call18: 1, jars18: ['heal'], want18: ['atk', 'def'], last18: L }, { ...K0, call18: 1, jars18: ['atk'], want18: ['heal', 'def'], last18: L }, { ...K0, jars18: ['atk', 'atk'], want18: [] }, { ...K0, call18: 1, jars18: ['atk', 'atk'], want18: [], last18: L }, { ...K0, full18: 1, jars18: ['atk', 'atk', 'def'], want18: [] }, { ...K0, full18: 1, jars18: ['def', 'def', 'heal'], want18: [] }, { ...K0, rest18: 2, open18: 1 }];
test('がめん: どの 番にも 一行が 出る（命令が 無い 番も）・「引く」は 荷が 無い 番は えらべない・札と 知らせは 16字まで', () => {
  const me = { id: 'a0', abilities: [] }, sent = []; let foe = T0;
  const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map(), enemies: () => [foe] }, see = (o) => { foe = o; return c18CmdItems(sc, me); };
  for (const x of [...TS, ...KS]) { const r = see(x), m = c18Mark(x); assert.ok(r.info && [...r.info].length <= 48 && !r.info.includes('\n'), `${r.info}`); assert.ok(m && [...m.text].length <= 16 && (!m.art || PROPS[m.art]), m?.text); }
  for (const x of TS) { const { items } = see(x); assert.deepEqual(items.map((i) => i.value), [C18_PULL]); assert.equal(items[0].disabled, !Object.keys(x.load18).length); assert.equal(c18Urgent(sc, me), !!x.blade18 && !!x.load18.a0); }
  for (const x of KS) assert.equal(see(x).items.length, 0);
  see(TS[1]); c8rCmdPick(sc, me, C18_PULL); assert.deepEqual(sent.at(-1), { type: 'ability', id: PULL });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C18_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  // 綱切り: えらべる 物が かわった 時だけ 開き直す ／ 声集め: 一行だけ かわる（まどは そのまま）
  let open = 0; const info = [], s2 = () => ({ myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, info: (t) => info.push(t) });
  const a = s2(); refresh18(a, T0); assert.ok(!refresh18(a, T0) && refresh18(a, TS[1]) && open === 1);
  const k = s2(); refresh18(k, KS[2]); const n = info.length; refresh18(k, KS[2]); assert.equal(info.length, n); assert.ok(!refresh18(k, KS[4]) && open === 1 && info.length === n + 1 && info.at(-1).includes(L.name));
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c18Down: { kind: 'tsuna' } }, { c18Down: { kind: 'koe' } }, { c18tBlade: { ids: ['a0'] } }, { c18tBlade: { ids: [] } }, { c18tFall: { ids: [], n: 2 } }, { c18tFall: { ids: ['a0'], n: 1 } }, { c18tFall: { ids: ['a0'], n: 0 } }, { c18kChord: {} }, { c18kOpen: { atk: 1 } }, { c18kOpen: { atk: 0 } }, { c18kCork: { n: 3 } }, { c18kCall: {} }];
  for (const ev of evs) c18Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  for (const id of Object.values(C18B_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id] === 'ノクト', id);
  for (const a of Object.keys(C18B_ABILITIES)) assert.ok(m17Def(a) && (a === PULL || foeDef(a, false)), a);
  assert.equal(m17Ids().length, Object.keys(C18B_ABILITIES).length);
  for (const a of m17Ids()) { const d = m17Def(a), big = /^m18[tk]_/.test(a); assert.ok(MONSTERS[M17_STAR[a][0]] && BG[d.row.bg] && d.row.len <= (big ? 1700 : 1580) && d.row.h >= 300 && d.row.h <= (big ? 800 : 760), `${a} ${d.row.bg} ${d.row.len} ${d.row.h}`); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m17.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m1[2-7][a-zA-Z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c18b.js`), 'shared/battle-c18.js', 'shared/battle-c18b.js', 'client/battle-c18.js', 'client/render/skfx-m17.js', 'client/render/skfx-m17-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname).filter((x) => x.kind !== 'kana'); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 11分 いない', { skip: !!process.env.NO_POWER }, () => {
  for (const boss of ['tsuna', 'koe']) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'know']]) {
    const l = [0, 1, 2, 3].map((i) => ch18Run(boss, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.some((r) => r.outcome === 'win') && l.every((r) => r.seconds <= 660), `${boss} ${party} ${mode} ${l.map((r) => `${r.outcome} ${Math.round(r.seconds)}`)}`);
  }
});
