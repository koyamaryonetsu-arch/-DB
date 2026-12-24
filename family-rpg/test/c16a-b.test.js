// 第156回: 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」の 戦いと 品 … 名前・魔物 6しゅ・ノボセ（湯かげん）・強さ・品・画面・文字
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
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { C16A_BATTLE, C16A_LV, C16A_TABLE } from '../public/js/shared/maps/c16a-flags.js';
import { C16A_MINIONS, C16A_NOBOSE } from '../public/js/shared/data/monsters-c16a.js';
import { C16A_ABILITIES, HOT, COLD, BURST, CALM, OKE, OKE_HOT } from '../public/js/shared/data/abilities-c16a.js';
import { C16A_SHOP_ADD, C16A_FUN, C16A_SHOP_K, STEAM_PEARL } from '../public/js/shared/data/items-c16a.js';
import { body16a, c16aDamage, c16aEffect, c16aPlan, c16aPub, c16aTell, c16aTurnStart, heatNow } from '../public/js/shared/battle-c16a.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m12Def, m12Ids, M12_STAR } from '../public/js/client/render/skfx-m12.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C16A_OKE, c16aCmdItems, c16aMark, c16aPresent, refresh16a } from '../public/js/client/battle-c16a.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle({ kinds = FOUR, seed = 3 } = {}) {
  const four = ch9Party('nobose', C16A_LV.nobose, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [CH15_IDS.nobose], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body16a(b); c.telegraph = null; c16aTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body16a(b)) => { const ev = ev0(); if (c.side === 'enemy') c.telegraph = null; c16aEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
const until = (b, id) => { for (let i = 0; i < 14; i++) if (turn(b) === id) return use(b, id); return assert.fail(id); };
const back = (b) => { for (const a of b.allies) { a.alive = true; a.hp = a.maxHp; } };

test('名前の 約束・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  const id = C16A_BATTLE.nobose, e = FIXED_ENCOUNTERS[id];
  assert.ok(e.boss && e.canFlee === false && MONSTERS[C16A_NOBOSE].lv === C16A_LV.nobose && ch15Ready('nobose'));
  const b = battle(); assert.ok(b.mechBoss && b.tellAll && c16aTell(b) === 'nobose' && b.allies.every((a) => a.abilities.includes(OKE)));
  assert.deepEqual(C16A_MINIONS.map((k) => MONSTERS[k].name), ['ヤケイシ', 'ツララン', 'ハンブンコ', 'ユザメドリ', 'ユゲマル', 'ノボセガエル']);
  assert.equal(MONSTERS[C16A_NOBOSE].name, 'ノボセ');
  const shapes = new Set();
  for (const sp of C16A_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C16A_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv >= 163 && m.lv <= 165 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.equal(own.length, 2);
    assert.ok(f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M12_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0);
    assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
    shapes.add(f.learn.map(([l]) => l).join());
  }
  assert.equal(shapes.size, 6);
  for (const t of Object.values(C16A_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
  assert.ok(C16A_MINIONS.every((sp) => Object.values(C16A_TABLE).some((t) => ENCOUNTER_TABLES[t].some((x) => x.group.some(([y]) => y === sp)))));
});

test('湯かげん: 熱い → 冷たい の かわりばんこ。「湯おけ」は だれでも・水か 湯かは 自動 → いい湯かげんで 休み（大きい ダメージ）', () => {
  const b = battle(), g = body16a(b);
  for (const [id, heat, how] of [[HOT, 'hot', undefined], [COLD, 'cold', OKE_HOT], [HOT, 'hot', undefined]]) {
    const ev = until(b, id);
    assert.ok(heatNow(b) === heat && ev.c16aHeat.heat === heat && ev.c16aHeat.left === 3 && ev.atbAfter < 0 && c16aPub(g).heat16a === heat && c16aTell(b) === `heat_${heat}`);
    assert.ok((heat === 'hot' ? /ほのお.*熱い赤い/ : /雪.*冷たい青い/).test(lines(ev)), '色だけで なく 形と 字でも');
    const e1 = use(b, OKE, b.allies[0]); assert.ok(e1.c16aMix.left === 2 && e1.fxAs === how && (heat === 'hot' ? /冷たい水/ : /温かい湯/).test(lines(e1)));
    use(b, OKE, b.allies[1]); const e3 = use(b, OKE, b.allies[2]);
    assert.ok(e3.c16aFit && !heatNow(b) && b.c16a.rest === 3 && /今だ/.test(lines(e3)) && c16aPub(g).rest16a === 3);
    assert.ok(c16aDamage(b, b.allies[0], g, 100, {}, ev0()) >= 145);
    for (let i = 0; i < 3; i++) { assert.equal(turn(b), CALM); use(b, CALM); }
    assert.notEqual(turn(b), CALM);
  }
  const q = battle(); use(q, OKE, q.allies[0]); assert.ok(q.allies[0].defending && !q.c16a.held, '湯気が ない 時は ただの 防御');
});

test('反対の 属性の 技でも もどる（1つの 行動で 1回）。色ちがいは「もどらない」だけ ＝ この 幕は やさしく', () => {
  const b = battle(), g = body16a(b), hit = (el, ev = ev0()) => [c16aDamage(b, b.allies[0], g, 100, { element: el }, ev), ev];
  until(b, HOT);
  for (const el of ['fire', 'blast', 'wind', undefined]) { const hp = g.hp, [d] = hit(el); assert.ok(d === 100 && b.c16a.held === 0 && g.hp === hp && heatNow(b) === 'hot', String(el)); }
  const [, ev] = hit('ice'); hit('ice', ev); assert.ok(b.c16a.held === 1 && ev.c16aMix.how === 'elem');
  hit('ice'); assert.ok(hit('ice')[1].c16aFit && b.c16a.rest === 3);
  for (let i = 0; i < 3; i++) use(b, turn(b));
  until(b, COLD); hit('ice'); assert.equal(b.c16a.held, 0); hit('fire'); hit('blast'); assert.equal(b.c16a.held, 2);
});

test('間に 合わないと 湯気ぶわっ。もどした 分は つぎに のこる ＝ 1人だけ・自動の 仲間だけでも 必ず できる', () => {
  for (const [kinds, need] of [[['player'], 1], [['player', 'player'], 2], [['player', 'npc', 'npc'], 2], [['player', 'monster', 'monster', 'monster'], 3], [FOUR, 3], [[...FOUR, 'npc'], 3]]) {
    const b = battle({ kinds }), g = body16a(b); let n = 0;
    for (let k = 0; k < 6 && !b.c16a.calms; k++) {
      until(b, k % 2 ? COLD : HOT); use(b, OKE, b.allies[0]); n++;
      if (b.c16a.calms) break;
      back(b); const hp = b.allies[0].hp; assert.equal(turn(b), BURST); const ev = use(b, BURST);
      assert.ok(ev.c16aBurst && b.allies[0].hp < hp && !heatNow(b) && b.c16a.held === n && c16aPub(g).held16a === n, 'のこる'); back(b);
    }
    assert.equal(n, need, kinds.join());
  }
});

test('たおさない: HP 1 で すっきり 浮かぶ（勝ち）', () => {
  const b = battle(), g = body16a(b), ev = ev0();
  g.hp -= c16aDamage(b, b.allies[0], g, 9999999, {}, ev);
  assert.ok(g.hp === 1 && b.c16a.won && b.pendingEnd.outcome === 'win' && /すっきりした顔/.test(lines(ev)) && c16aPub(g).down16a === 1 && c16aDamage(b, b.allies[0], g, 50, {}, ev0()) === 0);
});

test('オート: 湯気が たまったら 湯おけ・もともと 反対の 技なら そのまま・ほかは ふつう', () => {
  const none = () => ({ type: 'attack' }), b = battle(), a = b.allies[0];
  assert.equal(c16aPlan(b, a, none), null); until(b, HOT); assert.equal(c16aPlan(b, a, none).id, OKE);
  assert.equal(c16aPlan({ allies: [] }, a, none), undefined);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 10分 いない', () => {
  for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run('nobose', undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 600), `${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 店の ランク 22（10こ。★1・職業の ★5 より 下・火と 氷の 対）・見た目の 品 6こ（弱い）・素材・札の 絵', () => {
  assert.ok(C16A_SHOP_ADD.length === 10 && C16A_FUN.length === 6);
  assert.equal(ITEMS.r88_dq_tenku_helm.def, 85); // 前から ある 伝説の かぶとの 数字を 変えない
  assert.deepEqual(SHOP_RANK_K[22], C16A_SHOP_K);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of [...C16A_SHOP_ADD, ...C16A_FUN]) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length <= 1, id); assert.ok(paintGear(id, 48), id); }
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C16A_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 84000 && it.price <= 91000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); }
  const n = (f) => C16A_SHOP_ADD.filter((id) => f(ITEMS[id])).length;
  assert.deepEqual([n((i) => i.fx?.[0].k === 'el_fire'), n((i) => i.fx?.[0].k === 'el_ice'), n((i) => i.resist?.fire), n((i) => i.resist?.ice)], [3, 3, 2, 2]);
  for (const id of C16A_FUN) assert.ok(!(ITEMS[id].price > 0) && ITEMS[id].rarity === 2 && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  assert.ok(ITEMS[STEAM_PEARL].type === 'mat' && FX_BY_MAT[STEAM_PEARL] && MONSTERS[C16A_NOBOSE].drops.bonus.includes(STEAM_PEARL));
});

test('がめん: 「湯おけ」が 本当の 道すじで 出る・はじめから カーソル・送る／ 開き直す／ 札・知らせ（16字まで。形と 字で 熱い・冷たい）／ 姿', () => {
  const o = { id: 'e0', species: C16A_NOBOSE, alive: true, c16aKind: 'nobose', heat16a: 'hot', held16a: 1, need16a: 3, left16a: 2 }, no = { ...o, heat16a: '', left16a: 0 }, me = { id: 'a0', abilities: [OKE] }, sent = [];
  const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map(), enemies: () => [o] };
  const r = c8rCmdItems(sc, me);
  assert.ok(r.items[0]?.value === C16A_OKE && /熱い/.test(r.info));
  c8rCmdPick(sc, me, C16A_OKE); assert.deepEqual(sent.at(-1), { type: 'ability', id: OKE });
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.ok(js.includes("skDef(ev.fxAs === 'm16n_okehot' ? ev.fxAs") && skDef(OKE_HOT)?.id === OKE_HOT && js.includes('(c.c16aKind && monState(c)?.sp) || battleArt') && js.includes('this.monOn || (c.c16aKind && this.monAll) ? monState(c)'), '湯の 絵・細かい 絵を 出さない 機械でも 姿が かわる');
  assert.ok(js.includes(`case '${C16A_OKE}':`) && /items\[0\]\?\.value === C16A_OKE/.test(js), 'カーソル');
  sc.enemies = () => [no]; assert.equal(c16aCmdItems(sc, me).items.length, 0);
  let open = 0;
  const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c16aNow: '' };
  assert.ok(refresh16a(s2, o) && !refresh16a(s2, o) && open === 1);
  for (const [x, art, word, pose] of [[o, 'm12hono', '熱い', '~hot'], [{ ...o, heat16a: 'cold' }, 'm12yuki', '冷たい', '~cold'], [{ ...no, rest16a: 2 }, 'm12yukage', '湯かげん', '~calm']]) {
    const m = c16aMark(x); assert.ok([...m.text].length <= 16 && m.text.includes(word) && m.art === art && PROPS[art], m.text);
    assert.ok(monState(x)?.sp === x.species + pose && fineOf(x.species + pose), pose);
  }
  assert.equal(c16aMark(no), null); assert.equal(c16aMark({ ...no, down16a: 1 }), null);
  assert.equal(monState({ ...no, down16a: 1 }).sp, `${C16A_NOBOSE}~calm`);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c16aHeat: { heat: 'hot' } }, { c16aHeat: { heat: 'cold' } }, { c16aMix: { was: 'hot', left: 2 } }, { c16aMix: { was: 'cold', left: 1 } }, { c16aFit: {} }, { c16aBurst: {} }, { c16aDown: {} }];
  for (const ev of evs) c16aPresent(scene, ev);
  assert.equal(out.length, evs.length);
  for (const t of out) assert.ok([...t].length <= 16, t);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう。ノボセの 技に 体を かかない ＝ いつも 1ぴき）・文字', () => {
  const id = C16A_BATTLE.nobose;
  assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id]);
  assert.equal(Object.keys(C16A_ABILITIES).length, 20);
  for (const a of Object.keys(C16A_ABILITIES)) assert.ok(m12Def(a) && (a === OKE || foeDef(a, false)), a);
  for (const a of m12Ids()) { const d = m12Def(a); assert.ok(MONSTERS[M12_STAR[a][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 760, a); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m12.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m12[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c16a.js`), 'shared/battle-c16a.js', 'client/battle-c16a.js', 'client/render/skfx-m12.js', 'client/render/skfx-m12-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`); }
});
