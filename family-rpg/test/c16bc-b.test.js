// 第157回: 第5部 第2章 第2幕「火の山」・第3幕「氷の山」の 戦いと 品 … 名前・魔物 8しゅ・ドロドン（こうら）・モフ大王（なだれ）・強さ・品・画面・文字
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
import { RECIPES, recipeOpen } from '../public/js/shared/data/forge.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO, BOSS_NOTE, PARTY_NOTE, bossHintsSeen } from '../public/js/shared/data/boss-hints.js';
import { partyNote, bossHintAfter, bossHintSteps } from '../public/js/shared/world/boss-hints.js';
import { c9Life } from '../public/js/shared/battle-c9a.js';
import { C16B, C16B_BATTLE, C16B_LV, C16B_TABLE, PART5_C16B_OPEN } from '../public/js/shared/maps/c16b-flags.js';
import { C16C, C16C_BATTLE, C16C_LV, C16C_TABLE, PART5_C16C_OPEN } from '../public/js/shared/maps/c16c-flags.js';
import { C16B_MINIONS, C16C_MINIONS, C16B_DORODON, C16C_MOFU } from '../public/js/shared/data/monsters-c16bc.js';
import { C16B_ABILITIES, C16C_ABILITIES, RED, THUD, LIGHT, DASH, TAP, SHAKE, SLIDE, SEE, POLE, HUG, HUG_PAL, DIVE } from '../public/js/shared/data/abilities-c16bc.js';
import { C16B_FUN, C16C_FUN, C16BC_CRAFT, C16BC_RECIPES, ITEMS_C16BC, RED_SHELL, WHITE_FUR, RED_CRYSTAL, BLUE_ICE } from '../public/js/shared/data/items-c16bc.js';
import { aloneNow, body16bc, c16bcAfter, c16bcDamage, c16bcEffect, c16bcPlan, c16bcPub, c16bcTell, c16bcTurnStart, quakeNow, redNow } from '../public/js/shared/battle-c16bc.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m13Def, m13Ids, M13_STAR } from '../public/js/client/render/skfx-m13.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { BIG16C, C16B_TAP, C16C_HUG, C16C_DIVE, C16BC_CMDS, c16bcCmdItems, c16bcMark, c16bcPresent, refresh16bc } from '../public/js/client/battle-c16bc.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'], SETS = [['player'], ['player', 'player'], ['player', 'npc', 'npc'], ['player', 'monster', 'monster', 'monster'], FOUR, [...FOUR, 'npc']];
const ALL = { ...C16B_ABILITIES, ...C16C_ABILITIES };
function battle(boss, { kinds = FOUR, seed = 3, pal = 'ノッシ' } = {}) {
  const four = ch9Party(boss, 167, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [CH15_IDS[boss]], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => pal } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body16bc(b); c.telegraph = null; c16bcTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body16bc(b)) => { const ev = ev0(); if (c.side === 'enemy') c.telegraph = null; c16bcEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c16bcAfter(b, c, ev); return ev; };
const until = (b, id) => { for (let i = 0; i < 14; i++) if (turn(b) === id) return use(b, id); return assert.fail(id); };
const back = (b) => { for (const a of b.allies) { a.alive = true; a.hp = a.maxHp; } };

test('名前・魔物 8しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  assert.deepEqual([...C16B_MINIONS, ...C16C_MINIONS].map((k) => MONSTERS[k].name), ['スミッコ', 'アカリトカゲ', 'ポンガン', 'ヒノコガ', 'ユキノコ', 'スベリン', 'コオリビ', 'フブクロウ']);
  assert.deepEqual([C16B_DORODON, C16C_MOFU].map((k) => MONSTERS[k].name), ['ドロドン', 'モフ大王']);
  for (const [k, id, sp, lv] of [['dorodon', C16B_BATTLE.dorodon, C16B_DORODON, C16B_LV.dorodon], ['mofu', C16C_BATTLE.mofu, C16C_MOFU, C16C_LV.mofu]]) {
    const e = FIXED_ENCOUNTERS[id]; assert.ok(e.boss && e.canFlee === false && MONSTERS[sp].lv === lv && ch15Ready(k), k);
    const b = battle(k); assert.ok(b.mechBoss && b.tellAll && c16bcTell(b) === k && b.allies.every((a) => (k === 'mofu' ? [HUG, DIVE] : [TAP]).every((x) => a.abilities.includes(x))));
  }
  const shapes = new Set();
  for (const sp of [...C16B_MINIONS, ...C16C_MINIONS]) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => ALL[a]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv >= 165 && m.lv <= 166 && f.rate >= 1 / 22 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M13_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
    shapes.add(f.learn.map(([l]) => l).join());
  }
  assert.equal(shapes.size, 8);
  for (const [T, L] of [[C16B_TABLE, C16B_MINIONS], [C16C_TABLE, C16C_MINIONS]]) {
    for (const t of Object.values(T)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
    assert.ok(L.every((sp) => Object.values(T).some((t) => ENCOUNTER_TABLES[t].some((x) => x.group.some(([y]) => y === sp)))));
  }
});

test('ドロドン: 黒い 所は かたい → 赤い 所を たたく（命令 2・ふつう 1）→ われて のびのび。3だんで やわらかく・速く なる', () => {
  const b = battle('dorodon'), g = body16bc(b), dmg = () => c16bcDamage(b, b.allies[0], g, 1000, {}, ev0()), hard = [dmg()];
  assert.ok(hard[0] < 1000);
  for (let k = 1; k <= 3; k++) {
    const ev = until(b, RED); assert.ok(redNow(b) && ev.c16bRed.left === 5 && ev.atbAfter < 0 && c16bcPub(g).red16b === 1 && c16bcTell(b) === 'red16b' && /やわらかい/.test(lines(ev)));
    assert.equal(use(b, TAP, b.allies[0]).c16bTap.left, 3); g.hp = g.maxHp;
    const e1 = ev0(); c16bcDamage(b, b.allies[1], g, 100, {}, e1); c16bcDamage(b, b.allies[1], g, 100, {}, e1); assert.ok(e1.c16bTap.left === 2 && b.c16bc.held === 3, '1つの 行動で 1回');
    const e2 = use(b, TAP, b.allies[2]); g.hp = g.maxHp;
    assert.ok(e2.c16bBreak && !redNow(b) && b.c16bc.rest === 3 && c16bcPub(g).crack16b === Math.min(2, k) && c16bcPub(g).rest16b === 3 && /今だ/.test(lines(e2)));
    assert.ok(dmg() >= 1400);
    for (let i = 0; i < 3; i++) { assert.equal(turn(b), LIGHT); use(b, LIGHT); }
    hard.push(dmg());
  }
  assert.ok(hard[1] > hard[0] && hard[2] > hard[1] && hard[3] === hard[2]);
  const soon = ev0(), c = body16bc(b); b.c16bc.acts = 0; c.telegraph = null; c16bcTurnStart(b, c, soon, false); assert.ok(soon.atbAfter > 0, '軽く なると 早い');
  let dash = 0; for (let i = 0; i < 24; i++) { b.c16bc.acts = 0; if (turn(b) === DASH) dash++; } assert.ok(dash >= 4);
  const w = battle('dorodon'); until(w, RED); w.allies[3].status.blind = 9; const wh = body16bc(w).hp, we = use(w, TAP, w.allies[3]); assert.ok(we.c16bTap.left === 3 && body16bc(w).hp === wh && !we.results.length && !/ミス|ダメージ/.test(lines(we)), '岩が われる 文だけ');
  const q = battle('dorodon'); use(q, TAP, q.allies[0]); assert.ok(q.allies[0].defending && !q.c16bc.held, '赤い 所が ない 時は ただの 防御');
});

test('ドロドン: 目かくしで 外れても われる・間に 合わないと どすん・たたいた 分は のこる ＝ どの 人数でも 必ず できる', () => {
  for (const [i, need] of [2, 4, 4, 5, 5, 6].entries()) {
    const kinds = SETS[i], b = battle('dorodon', { kinds, seed: 5 + i }), g = body16bc(b); let n = 0;
    b.allies[0].status.blind = 9;
    for (let k = 0; k < 6 && !b.c16bc.breaks; k++) {
      until(b, RED); use(b, TAP, b.allies[0]); g.hp = g.maxHp; n += 2;
      if (b.c16bc.breaks) break;
      back(b); assert.equal(turn(b), THUD); const ev = use(b, THUD);
      assert.ok(ev.c16bThud && b.allies.some((a) => a.hp < a.maxHp) && !redNow(b) && b.c16bc.held === n && c16bcPub(g).held16b === n, 'のこる'); back(b);
    }
    assert.equal(n, Math.ceil(need / 2) * 2, kinds.join());
  }
});

test('モフ大王: ぶるっ → くっつく（2人 助かる・HP の 少ない 人から）・とびこむ（雪を はらう）→ みんな 助かれば その場で 大チャンス', () => {
  const b = battle('mofu'), g = body16bc(b), [p, q, r, s] = b.allies;
  const ev = until(b, SHAKE); assert.ok(quakeNow(b) && aloneNow(b).length === 4 && ev.atbAfter < 0 && c16bcPub(g).quake16c === 1 && c16bcTell(b) === 'quake16c' && /なだれ/.test(lines(ev)));
  r.hp = Math.round(r.maxHp * 0.5);
  const e1 = use(b, HUG, p); assert.ok(e1.c16cHug.with === r.id && e1.c16cHug.left === 2 && !e1.fxAs && c16bcPub(g).safe16c.length === 2 && lines(e1).includes(r.name));
  use(b, DIVE, q); assert.ok(quakeNow(b) && b.c16bc.held === 1 && c16bcPub(g).left16c === 1);
  const e2 = use(b, DIVE, s); assert.ok(e2.c16cClear && !quakeNow(b) && b.c16bc.rest === 3 && /今だ/.test(lines(e2)) && c16bcPub(g).rest16c === 3);
  assert.ok(c16bcDamage(b, p, g, 100, {}, ev0()) >= 145);
  for (let i = 0; i < 3; i++) { assert.equal(turn(b), SEE); use(b, SEE); }
  // みんな くっついた だけ … だれも うもれない（雪は のこる）
  until(b, SHAKE); use(b, HUG, p); use(b, HUG, b.allies.find((a) => !b.c16bc.safe.includes(a.id))); assert.equal(aloneNow(b).length, 0);
  back(b); const hp = b.allies.map((a) => a.hp); assert.equal(turn(b), SLIDE); const e3 = use(b, SLIDE); assert.ok(e3.c16cSlide.n === 0 && b.allies.every((a, i) => a.hp === hp[i]) && /だれもうもれなかった/.test(lines(e3)) && !b.c16bc.rest);
  // まだの 人だけに 当たる。はらい終わって いれば なだれの あとに 大チャンス
  until(b, SHAKE); use(b, DIVE, p); use(b, DIVE, q); assert.ok(quakeNow(b)); back(b); turn(b); const e4 = use(b, SLIDE);
  assert.ok(e4.c16cSlide.n === 2 && p.hp === p.maxHp && q.hp === q.maxHp && r.hp < r.maxHp && e4.c16cClear && b.c16bc.rest === 3);
  let pole = 0; const w = battle('mofu'); for (let i = 0; i < 20; i++) { w.c16bc.acts = 0; if (turn(w) === POLE) { pole++; const h = w.allies.map((a) => a.hp), e = use(w, POLE); assert.ok(e.c16cPole && w.allies.every((a, j) => a.hp === h[j])); } } assert.equal(pole, 4);
});

test('モフ大王: 1回目の なだれの 前に、しかけの 言葉を もう 一度 大きく（強さ・番の 数は かわらない）', () => {
  const b = battle('mofu'), g = body16bc(b), soon = []; let n = 0;
  while (!quakeNow(b) && n < 20) { back(b); g.telegraph = null; const ev = ev0(); c16bcTurnStart(b, g, ev, false); if (ev.c16cSoon) soon.push([n, (ev.postLines || []).join()]); if (g.telegraph === SHAKE) assert.equal(use(b, SHAKE).c16cShake.first, true); g.telegraph = null; n++; }
  assert.deepEqual([soon.length, soon[0]?.[0], n], [1, 1, 3]); assert.ok(/とびこむ/.test(soon[0][1]) && /くっつく/.test(soon[0][1]));
  use(b, SLIDE); for (let i = 0; i < 12; i++) { const ev = ev0(); g.telegraph = null; c16bcTurnStart(b, g, ev, false); assert.ok(!ev.c16cSoon, '1回だけ'); if (g.telegraph === SHAKE) { assert.equal(use(b, SHAKE).c16cShake.first, false); use(b, SLIDE); } }
  for (const l of Object.values(BIG16C)) for (const t of l) assert.ok([...t].length <= 20, t);
});

test('モフ大王: 1人だけの 時は 相棒と くっつく（名前・絵。まだの 時は「相棒」）・どの 人数でも 必ず できる', () => {
  for (const [pal, name] of [['ノッシ', 'ノッシ'], ['', '相棒']]) { const b = battle('mofu', { kinds: ['player'], pal }); until(b, SHAKE); const ev = use(b, HUG, b.allies[0]); assert.ok(ev.fxAs === HUG_PAL && lines(ev).includes(`${name}が走ってきて`) && aloneNow(b).length === 0 && ev.c16cHug.with === null); back(b); const hp = b.allies[0].hp; turn(b); use(b, SLIDE); assert.equal(b.allies[0].hp, hp); }
  for (const [i, need] of [1, 2, 2, 2, 2, 3].entries()) {
    const b = battle('mofu', { kinds: SETS[i], seed: 5 + i }); let n = 0;
    for (let k = 0; k < 6 && !b.c16bc.clears; k++) { until(b, SHAKE); use(b, DIVE, b.allies[0]); n++; if (!b.c16bc.clears) { back(b); assert.equal(turn(b), SLIDE); use(b, SLIDE); back(b); } }
    assert.equal(n, need, SETS[i].join());
  }
  // まだの 人が たおれて いなく なった 時も 先へ すすむ
  const b = battle('mofu', { kinds: ['player', 'player', 'npc'] }); until(b, SHAKE); use(b, DIVE, b.allies[0]); b.allies[2].alive = false; b.allies[2].hp = 0; assert.ok(use(b, DIVE, b.allies[1]).c16cClear);
});

test('たおさない: HP 1 で さいごの 岩・雪が 落ちる（勝ち）', () => {
  for (const [k, re, pub] of [['dorodon', /最後の岩が、落ちた/, 'down16b'], ['mofu', /最後の雪が、落ちた/, 'down16c']]) {
    const b = battle(k), g = body16bc(b), ev = ev0(); g.hp -= c16bcDamage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(g.hp === 1 && b.c16bc.won && b.pendingEnd.outcome === 'win' && re.test(lines(ev)) && c16bcPub(g)[pub] === 1 && c16bcDamage(b, b.allies[0], g, 50, {}, ev0()) === 0, k);
  }
  assert.ok(readFileSync(new URL('../public/js/shared/world/battles.js', import.meta.url), 'utf8').includes('q?.c16bc'), '「やっつけた」と 言わない');
});

test('オート: 赤い 所は たたく・なだれは とびこむ／くっつく（弱った 人が まだなら 先に くっつく）・ほかは ふつう', () => {
  const none = () => ({ type: 'attack' }), d = battle('dorodon'); assert.equal(c16bcPlan(d, d.allies[0], none), null); until(d, RED); assert.equal(c16bcPlan(d, d.allies[0], none).id, TAP);
  const m = battle('mofu'), [p, q, r] = m.allies; assert.equal(c16bcPlan(m, p, none), null); until(m, SHAKE); assert.equal(c16bcPlan(m, p, none).id, DIVE);
  r.hp = 1; assert.equal(c16bcPlan(m, p, none).id, HUG); use(m, HUG, p); assert.equal(c16bcPlan(m, p, none), null); assert.equal(c16bcPlan(m, q, none).id, DIVE);
  assert.equal(c16bcPlan({ allies: [] }, p, none), undefined);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 10分 いない', () => {
  for (const boss of ['dorodon', 'mofu']) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run(boss, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${boss} ${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 600), `${boss} ${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 見た目の 品 3こずつ（弱い）・素材・合わせの品 4こ（両方の かけら。両方の 山の あとだけ 作れる）・札の 絵', () => {
  assert.deepEqual([C16B_FUN.length, C16C_FUN.length, C16BC_CRAFT.length], [3, 3, 4]);
  assert.deepEqual([...C16B_FUN, ...C16C_FUN].sort(), ['c16bf_hanabi', 'c16bf_koura', 'c16bf_match', 'c16cf_kasa', 'c16cf_kigurumi', 'c16cf_sori'], '物語の 係が お礼で わたす 品の id');
  assert.equal(ITEMS.r88_dq_tenku_helm.def, 85); // 前から ある 伝説の かぶとの 数字を 変えない
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C16BC)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length <= 1 && !(ITEMS[id].price > 0), id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of [...C16B_FUN, ...C16C_FUN]) assert.ok(ITEMS[id].rarity === 2 && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const [m, sp] of [[RED_SHELL, C16B_DORODON], [WHITE_FUR, C16C_MOFU]]) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m] && MONSTERS[sp].drops.bonus.includes(m), m);
  // 強さ: 記念の 品（わけあう日）・職業の ★5・伝説の 品より 下
  const top = (f) => Math.max(...Object.entries(ITEMS).filter(([id, x]) => !C16BC_CRAFT.includes(id) && !x.name.includes('+') && f(x)).map(([, x]) => x.atk || x.def)), j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C16BC_CRAFT) { const it = ITEMS[id], c = C16BC_RECIPES.find((r) => r.id === id); assert.ok(it.atk ? it.atk < j5(it.cat) : it.def < top((x) => x.type === it.type), id); assert.ok((it.fx?.length === 2 || (it.resist.fire < 1 && it.resist.ice < 1)) && c.mats.some(([m]) => m === RED_CRYSTAL) && c.mats.some(([m]) => m === BLUE_ICE) && c.mats.every(([m]) => ITEMS[m]?.type === 'mat'), id); }
  assert.equal(RECIPES.some((r) => C16BC_CRAFT.includes(r.id)), PART5_C16B_OPEN && PART5_C16C_OPEN, '両方の 幕が 開いて から（鍛冶屋の「まだ作れない」の 数も かわらない）');
  const r = C16BC_RECIPES[0]; for (const [f, ok] of [[[], false], [[C16B.act2], false], [[C16C.act3], false], [[C16B.act2, C16C.act3], true]]) assert.equal(recipeOpen(r, (x) => f.includes(x)), ok);
});

test('がめん: 命令が 本当の 道すじで 出る・はじめから カーソル・送る／ 開き直す／ 札・知らせ（16字まで。形と 字でも）／ 姿', () => {
  const D = { id: 'e0', species: C16B_DORODON, alive: true, c16bKind: 'dorodon', crack16b: 0, red16b: 1, left16b: 3, need16b: 5, held16b: 2 }, K = { id: 'e0', species: C16C_MOFU, alive: true, c16cKind: 'mofu', quake16c: 1, safe16c: [], alone16c: 4, left16c: 2, need16c: 2, held16c: 0 }, me = { id: 'a0', abilities: [] }, sent = [];
  let foe = D; const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map(), enemies: () => [foe] }, vals = (x) => { foe = x; return c8rCmdItems(sc, me).items.map((i) => i.value); };
  assert.deepEqual(vals(D), [C16B_TAP]); assert.deepEqual(vals({ ...D, red16b: 0 }), []);
  assert.deepEqual(vals(K), [C16C_DIVE, C16C_HUG]); assert.deepEqual(vals({ ...K, left16c: 0 }), [C16C_HUG, C16C_DIVE]); assert.deepEqual(vals({ ...K, safe16c: ['a0'], alone16c: 2 }), [C16C_HUG], 'もう 助かった 人も 仲間を 助けられる'); assert.deepEqual(vals({ ...K, safe16c: ['a0'], alone16c: 0 }), []);
  for (const [v, id] of [[C16B_TAP, TAP], [C16C_HUG, HUG], [C16C_DIVE, DIVE]]) { c8rCmdPick(sc, me, v); assert.deepEqual(sent.at(-1), { type: 'ability', id }); assert.ok(C16BC_CMDS.has(v)); }
  assert.ok(c16bcCmdItems(sc, me).info);
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.ok(/ALLY_FX_AS = new Set\(\[[^\]]*'m16m_hugpal'/.test(js) && skDef(HUG_PAL)?.id === HUG_PAL && js.includes('C16BC_CMDS.has(items[0]?.value)'), '相棒の 絵・カーソル'); for (const v of C16BC_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c16bcNow: '' };
  assert.ok(refresh16bc(s2, K) && !refresh16bc(s2, K) && refresh16bc(s2, { ...K, safe16c: ['a0'] }) && open === 2);
  const d0 = { ...D, red16b: 0, left16b: 0 }, k0 = { ...K, quake16c: 0 };
  for (const [x, art, word, pose] of [[D, 'm13hibi', 'やわらかい', ''], [d0, 'm13iwa', 'かたい', ''], [{ ...d0, crack16b: 1 }, 'm13iwa', 'かたい', '~crack1'], [{ ...d0, crack16b: 2 }, null, '速い', '~crack2'], [{ ...d0, crack16b: 1, rest16b: 2 }, 'bigstar', '今だ', '~crack1'], [K, 'bang', 'なだれ', '~quake'], [{ ...K, alone16c: 0 }, 'm13pita', 'だいじょうぶ', '~quake'], [{ ...k0, rest16c: 2 }, 'bigstar', '今だ', '~calm']]) {
    const m = c16bcMark(x); assert.ok([...m.text].length <= 16 && m.text.includes(word) && m.art === art && (!art || PROPS[art]), m.text);
    if (pose) assert.ok(monState(x)?.sp === x.species + pose && fineOf(x.species + pose), pose); else assert.ok(!monState(x)?.sp?.includes('~'));
  }
  assert.equal(c16bcMark(k0), null); assert.equal(monState({ ...d0, crack16b: 2, down16b: 1 }).sp, `${C16B_DORODON}~calm`); assert.equal(monState({ ...k0, down16c: 1 }).sp, `${C16C_MOFU}~calm`);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c16bcDown: { kind: 'dorodon' } }, { c16bcDown: { kind: 'mofu' } }, { c16bBreak: {} }, { c16bTap: { left: 3 } }, { c16bRed: {} }, { c16bThud: {} }, { c16cClear: {} }, { c16cShake: {} }, { c16cHug: { left: 2 } }, { c16cHug: { left: 0 } }, { c16cDive: { left: 1 } }, { c16cDive: { left: 0 } }, { c16cSlide: { n: 2 } }, { c16cSlide: { n: 0 } }];
  for (const ev of evs) c16bcPresent(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  for (const id of [C16B_BATTLE.dorodon, C16C_BATTLE.mofu]) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 45) && BOSS_HINT_WHO[id], id);
  assert.deepEqual([Object.keys(C16B_ABILITIES).length, Object.keys(C16C_ABILITIES).length], [16, 17]);
  for (const a of Object.keys(ALL)) assert.ok(m13Def(a) && ([TAP, HUG, DIVE].includes(a) || foeDef(a, false)), a);
  for (const a of m13Ids()) { const d = m13Def(a); assert.ok(MONSTERS[M13_STAR[a][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 760, a); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m13.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m13[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c16bc.js`), 'shared/battle-c16bc.js', 'client/battle-c16bc.js', 'client/render/skfx-m13.js', 'client/render/skfx-m13-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`); }
});

// 3〜4人で なだれの 命令を 1回も 押さないと 負ける → 負けた 後に、それが すぐ 伝わる
test('モフ大王に 負けた 後: 命令の 本当の 名前と 場所・なだれで 倒れたら「生き返らせよう」は 足さない・相棒の ことは 1人で 3回目から', () => {
  const id = C16C_BATTLE.mofu, [h1, h2, h3] = BOSS_HINTS[id], dive = `「${ABILITIES[DIVE].name}」`, hug = `「${ABILITIES[HUG].name}」`;
  assert.ok(h1.includes(`いちばん上の${dive}`) && [h2, h3].every((t) => t.includes(dive) && t.includes(hug)) && ![h1, h2, h3].some((t) => t.includes('相棒')));
  // 前ぶれの はじめ、いちばん 上は 本当に「毛の中にとびこむ」（まえの 雪が 残って いても）
  for (const held of [0, 1]) { const b = battle('mofu'); b.c16bc.held = held; until(b, SHAKE); const g = body16bc(b), foe = { id: g.id, species: C16C_MOFU, alive: true, ...c16bcPub(g, b) }, top = c16bcCmdItems({ enemies: () => [foe] }, { id: b.allies[0].id, abilities: [] }).items[0]; assert.ok(top.html.includes(`>${ABILITIES[DIVE].name}<`), String(held)); }
  const lose = (kinds, slide, n = 1, boss = 'mofu') => {
    const b = battle(boss, { kinds }); if (slide) { until(b, SHAKE); for (const a of b.allies) a.hp = 1; use(b, SLIDE); assert.equal(b.c16bc.felled, b.allies.length); }
    for (const a of b.allies) { a.alive = false; a.hp = 0; } c9Life(b);
    const s = { id: 's1', char: { name: 'ソラ', bossLoss: n > 1 ? { [CH15_IDS[boss]]: n - 1 } : undefined } };
    bossHintAfter({ parties: new Map([['p1', { leader: 's1' }]]) }, { opts: { fixed: CH15_IDS[boss], boss: true }, partyId: 'p1', map: 'x', actorMap: {}, battle: b }, [s], 'lose');
    return bossHintSteps(s.bossHint, null).map((q) => q[2]).slice(1).join('\n');
  };
  assert.equal(lose(FOUR, true), h1); assert.equal(lose(FOUR, true, 2), h2); assert.equal(lose(FOUR, true, 3), h3); assert.equal(lose(FOUR, true, 7), h3);
  assert.ok(lose(FOUR, false).includes(PARTY_NOTE.revive), 'なだれでは ない 時は 今の まま'); assert.ok(lose(FOUR, false, 1, 'dorodon').includes(PARTY_NOTE.revive), 'ほかの ボスは 今の まま');
  const pal = BOSS_NOTE[id].solo.text; assert.ok(!lose(['player'], true, 2).includes(pal) && lose(['player'], true, 3).includes(pal) && !lose(['player', 'player'], true, 3).includes(pal));
  assert.ok(partyNote(id, [{ kind: 'player' }, { kind: 'support', name: 'リン', job: 'mage', lv: 120 }], { allies: [], c16bc: { felled: 2 }, c9life: { down: new Set(), died: new Set(['a', 'b']), revives: 0 } }) === PARTY_NOTE.basic(['リン']), '初めの 職業の 文は 残る');
  assert.deepEqual(bossHintsSeen({ bossLoss: { [id]: 3 } })[0].hints, [h1, h2, h3], 'しおりも 同じ');
});
