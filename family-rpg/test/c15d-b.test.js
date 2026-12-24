// 第154回: 第5部 第1章 第4幕「大あごの王」の 戦いと 品 … 名前・魔物 6しゅ・カゲバシリの長（背中合わせ）・大あごの王（骨を立てる・相棒の 声）・強さ・品・画面・文字
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { ENCOUNTER_TABLES, FIXED_ENCOUNTERS, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS, sellPrice } from '../public/js/shared/data/items.js';
import { MAT_DROPS, monsterDrops } from '../public/js/shared/data/loot.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { SHOP_RANK_K } from '../public/js/shared/data/shop-rank.js';
import { C15D_BATTLE, C15D_LV, C15D_TABLE } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MINIONS, C15D_PACK, C15D_KING } from '../public/js/shared/data/monsters-c15d.js';
import { C15D_ABILITIES, CALL, POUNCE, LOST, BACK, OPENJ, BITE, STUCK, RAISE, ROAR, BUDDY, LOOK } from '../public/js/shared/data/abilities-c15d.js';
import { C15D_SHOP_ADD, C15D_FUN, C15D_MEMORY, C15D_SHOP_K, NIGHT_MANE, KING_SCALE } from '../public/js/shared/data/items-c15d.js';
import { bareBacks, body15d, c15dAfter, c15dDamage, c15dEffect, c15dPlan, c15dPub, c15dTell, c15dTurnStart, jawNow } from '../public/js/shared/battle-c15d.js';
import { ch9Party } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { BUD, m11Def, m11Ids, M11_STAR } from '../public/js/client/render/skfx-m11.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { playK1 } from '../public/js/client/render/skfx-k1.js';
import { Effects } from '../public/js/client/render/battlefx.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C15D_BACK, C15D_RAISE, buddySay, c15dCmdItems, c15dMark, c15dPresent, pal, palRoars, refresh15d } from '../public/js/client/battle-c15d.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const KEY = { pack: 'pack', king: 'king15' };
const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle(key, { kinds = FOUR, seed = 3, name = 'ノッシ' } = {}) {
  const four = ch9Party(KEY[key], C15D_LV[key], true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [CH15_IDS[KEY[key]]], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => name } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body15d(b); c.telegraph = null; c15dTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id, c = body15d(b)) => { const ev = ev0(); if (c.side === 'enemy') c.telegraph = null; c15dEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); if (c.side === 'ally') c15dAfter(b, c, ev); return ev; };
const until = (b, id) => { for (let i = 0; i < 14; i++) if (turn(b) === id) return use(b, id); return assert.fail(id); };

test('名前の 約束・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  for (const [k, id] of Object.entries(C15D_BATTLE)) { const e = FIXED_ENCOUNTERS[id]; assert.ok(e.boss && e.canFlee === false && MONSTERS[id].lv === C15D_LV[k] && ch15Ready(KEY[k]), id); const b = battle(k); assert.ok(b.mechBoss && b.tellAll && c15dTell(b) === k); }
  assert.deepEqual(C15D_MINIONS.map((k) => MONSTERS[k].name), ['ホネカブリ', 'ガラガラシッポ', 'ソラノソウジヤ', 'スナケムリン', 'ホネミガキ', 'カゲバシリ']);
  assert.deepEqual([MONSTERS[C15D_PACK].name, MONSTERS[C15D_KING].name], ['カゲバシリの長', '大あごの王']);
  const shapes = new Set();
  for (const sp of C15D_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, id]) => C15D_ABILITIES[id]);
    assert.ok(m.name.length <= 8 && m.region === 8 && m.lv >= 161 && m.lv <= 162 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.equal(own.length, 2);
    assert.ok(f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp} ${id}`);
    for (const [, id] of own) assert.ok(skDef(id) && M11_STAR[id][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === id)), id);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0);
    assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
    shapes.add(f.learn.map(([l]) => l).join());
  }
  assert.equal(shapes.size, 6);
  for (const t of Object.values(C15D_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
  assert.ok(C15D_MINIONS.every((sp) => Object.values(C15D_TABLE).some((t) => ENCOUNTER_TABLES[t].some((e) => e.group.some(([x]) => x === sp)))));
});

test('長: 1人が「背中を合わせる」と となりも 守られる → みんな うまると 群れが 目を 回す（長だけ・休み）', () => {
  const b = battle('pack'), ev = until(b, CALL), g = body15d(b);
  assert.ok(ev.atbAfter < 0 && bareBacks(b).length === 4 && c15dTell(b) === 'circle' && c15dPub(g).bare15d === 4);
  const low = b.allies[2]; low.hp = 300;
  const e1 = use(b, BACK, b.allies[0]);
  assert.ok(e1.c15dBack.with === low.id && e1.c15dBack.left === 2 && bareBacks(b).length === 2, 'となりは HP の 少ない 人');
  const e2 = use(b, BACK, b.allies[1]);
  assert.ok(e2.c15dScatter && !b.c15d.circle && b.c15d.rest === 2 && /今だ/.test(lines(e2)));
  assert.ok(c15dDamage(b, b.allies[0], g, 100, {}, ev0()) > 130, '休みの 間は 大きい');
  for (let i = 0; i < 2; i++) { assert.equal(turn(b), LOST); use(b, LOST); }
  assert.notEqual(turn(b), LOST);
});

test('長: 背中が あいて いる 人だけに 飛びかかる。1人なら スピカが つく（1回で すむ）・5人なら 3回・何も ない 時は ただの 防御', () => {
  const b = battle('pack'); until(b, CALL); use(b, BACK, b.allies[0]);
  const safe = b.c15d.backs.map((id) => [b.get(id), b.get(id).hp]), bare = bareBacks(b).map((a) => [a, a.hp]);
  assert.equal(turn(b), POUNCE);
  assert.equal(use(b, POUNCE).c15dPounce.n, 2);
  assert.ok(safe.every(([a, hp]) => a.hp === hp) && bare.every(([a, hp]) => a.hp < hp));
  const s = battle('pack', { kinds: ['player'] }); until(s, CALL);
  assert.ok(use(s, BACK, s.allies[0]).c15dScatter && !s.c15d.circle);
  const f = battle('pack', { kinds: [...FOUR, 'npc'] }); until(f, CALL);
  let n = 0; while (f.c15d.circle) { use(f, BACK, bareBacks(f)[0]); assert.ok(++n <= 3); }
  assert.equal(n, 3);
  const q = battle('pack'); use(q, BACK, q.allies[0]); assert.ok(q.allies[0].defending && !q.c15d.circle);
});

test('王: 大口の 間だけ 骨を 立てられる。人数で 数が かわる・たりない 分は つぎに のこる ＝ 1人だけ・自動の 仲間だけでも 必ず できる', () => {
  for (const [kinds, need] of [[['player'], 1], [['player', 'player'], 2], [['player', 'npc', 'npc', 'npc'], 3], [['player', 'monster', 'monster'], 2], [FOUR, 3]]) {
    const b = battle('king', { kinds }), g = body15d(b);
    use(b, RAISE, b.allies[0]); assert.ok(b.c15d.held === 0 && b.allies[0].defending, '口が 閉じて いる 間は ただの 防御');
    let n = 0, ev = null;
    for (let k = 0; k < 6 && !b.c15d.bones; k++) { until(b, OPENJ); assert.ok(jawNow(b)); ev = use(b, RAISE, b.allies[0]); n++; if (b.c15d.bones) break; for (const a of b.allies) a.hp = a.maxHp; assert.equal(turn(b), BITE); use(b, BITE); for (const a of b.allies) { a.alive = true; a.hp = a.maxHp; } assert.equal(b.c15d.held, n, 'のこる'); }
    assert.equal(n, need, kinds.join());
    assert.ok(ev.c15dBone && ev.fxAs === 'm15k_prop' && b.c15d.rest === 3 && c15dPub(g).rest15d === 3);
    assert.equal(turn(b), STUCK); assert.ok(c15dDamage(b, b.allies[0], g, 100, {}, ev0()) >= 145);
  }
});

test('骨が 立った 時の 絵: 味方の 番でも 本当に 出る（第157回: 前は「骨を立てる」の 絵の まま だった）', () => {
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  assert.match(js, /ALLY_FX_AS = new Set\(\[[^\]]*'m15k_prop'/);
  assert.ok(js.includes('skDef(ALLY_FX_AS.has(ev.fxAs) ? ev.fxAs : ev.ability'));
  assert.equal(skDef('m15k_prop')?.id, 'm15k_prop'); assert.notEqual(skDef(RAISE)?.id, 'm15k_prop');
});

test('王: HP 半分で ほえる → すぐ 相棒が ほえ返す（名前・倒れた 人も 起きる・王が 弱まる）。場面は とばない・動けない ようには しない', () => {
  const b = battle('king', { name: 'あいうえおかきくけこ' }), g = body15d(b), at = (k) => Math.round(g.maxHp * k);
  assert.equal(c15dDamage(b, b.allies[0], g, 9999999, {}, ev0()), g.hp - Math.ceil(g.maxHp * 0.4), 'とばない');
  g.hp = at(0.45); b.c15d.rest = 2;
  assert.equal(turn(b), ROAR);
  for (const a of b.allies) a.atb = 80;
  const e1 = use(b, ROAR);
  assert.ok(e1.atbAfter > 50 && b.allies.every((a) => a.atb <= 0 && a.alive && !a.status?.sleep && !a.status?.paralyze) && b.c15d.rest === 0 && c15dPub(g).roar15d === 1);
  b.allies[3].alive = false; b.allies[3].hp = 0;
  assert.equal(turn(b), BUDDY);
  const was = g.dmgRate > 0 ? g.dmgRate : 1, e2 = use(b, BUDDY), t = lines(e2);
  assert.ok(/胸いっぱいに息をすった/.test(t) && /ノクト「…今のは、ほえたな。」/.test(t) && t.includes('あいうえおかきくけこ') && e2.c15dBuddy.name === 'あいうえおかきくけこ');
  assert.ok(g.dmgRate < was && b.allies.every((a) => a.alive && a.hp > 0 && a.atb >= 90) && c15dPub(g).calm15d === 1);
  const seen = []; for (let i = 0; i < 30; i++) { const id = turn(b); if (id === LOOK) seen.push(lines(use(b, LOOK))); else if (id) use(b, id); for (const a of b.allies) { a.alive = true; a.hp = a.maxHp; } }
  assert.ok(seen.length >= 3 && /空っぽの巣/.test(seen[0]) && /呼んでいる/.test(seen[1]) && /魚/.test(seen[2]));
  const n = battle('king', { name: '' }); n.c15d.half = 1; assert.ok(lines(use(n, BUDDY)).includes('この子が'));
});

test('どちらも たおさない: HP 1 で 頭を 下げる（勝ち）。卵の ことは 言わない', () => {
  for (const k of ['pack', 'king']) {
    const b = battle(k), g = body15d(b), ev = ev0(); if (k === 'king') b.c15d.half = 2;
    g.hp -= c15dDamage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(g.hp === 1 && b.c15d.won && b.pendingEnd.outcome === 'win' && /頭を下げた/.test(lines(ev)) && c15dPub(g).down15d === 1 && c15dDamage(b, b.allies[0], g, 50, {}, ev0()) === 0);
  }
  for (const f of ['battle-c15d.js', 'data/abilities-c15d.js', 'data/monsters-c15d.js', 'data/boss-hints-c15d.js']) assert.ok(!/卵/.test(readFileSync(new URL(`../public/js/shared/${f}`, import.meta.url), 'utf8')), f);
});

test('オート: 背中が あいて いれば 合わせる・大口なら 骨を 立てる・ほかは ふつう', () => {
  const none = () => ({ type: 'attack' }), b = battle('pack'); until(b, CALL);
  assert.equal(c15dPlan(b, b.allies[0], none).id, BACK); use(b, BACK, b.allies[0]); assert.equal(c15dPlan(b, b.allies[0], none), null);
  const k = battle('king'); assert.equal(c15dPlan(k, k.allies[0], none), null); until(k, OPENJ); assert.equal(c15dPlan(k, k.allies[1], none).id, RAISE);
  assert.equal(c15dPlan({ allies: [] }, k.allies[0], none), undefined);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 10分 いない', () => {
  for (const k of Object.values(KEY)) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'auto']]) {
    const l = [0, 1, 2, 3].map((i) => ch15Run(k, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.filter((r) => r.outcome === 'win').length >= 2, `${k} ${party} ${mode}`);
    assert.ok(l.every((r) => r.seconds <= 720), `${k} ${party} ${mode} ${l.map((r) => Math.round(r.seconds))}`);
  }
});

test('品: 店の ランク 21（11こ。★1・職業の ★5 より 下）・見た目の 品 6こ（弱い）・記念の 品（1人 1つ・売れない）・素材', () => {
  assert.ok(C15D_SHOP_ADD.length === 11 && C15D_FUN.length === 6);
  assert.equal(ITEMS.r88_dq_tenku_helm.def, 85); // 前から ある 伝説の かぶとの 数字を 変えない（店の かぶとは 85 まで）
  assert.deepEqual(SHOP_RANK_K[21], C15D_SHOP_K);
  for (const id of [...C15D_SHOP_ADD, ...C15D_FUN, C15D_MEMORY]) assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11, id);
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C15D_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 80000 && it.price <= 87000 && Object.keys(it.bonus).length, id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); }
  for (const id of C15D_FUN) assert.ok(!(ITEMS[id].price > 0) && ITEMS[id].rarity === 2 && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  assert.ok(ITEMS[C15D_MEMORY].unique && sellPrice(C15D_MEMORY) === 0);
  for (const [id, sp] of [[NIGHT_MANE, C15D_PACK], [KING_SCALE, C15D_KING]]) assert.ok(ITEMS[id].type === 'mat' && FX_BY_MAT[id] && MONSTERS[sp].drops.bonus.includes(id), id);
});

test('がめん: 命令が 本当の 道すじで 出る・送る／「骨を立てる」は はじめから カーソル／ 開き直す／ 札・知らせ（16字まで。名前 10文字でも）／ 姿', () => {
  const pack = { id: 'e0', species: C15D_PACK, alive: true, c15dKind15: 'pack', circle15d: 1, backs15d: ['a1'], bare15d: 3 }, king = { id: 'e0', species: C15D_KING, alive: true, c15dKind15: 'king', open15d: 1, held15d: 1, need15d: 3 }, me = { id: 'a0', abilities: [BACK, RAISE] }, sent = [];
  const sc = { allies: () => [], send: (m) => sent.push(m), c: new Map([['a1', { name: 'さくら' }]]) };
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  for (const [v, st, id] of [[C15D_BACK, pack, BACK], [C15D_RAISE, king, RAISE]]) {
    sc.enemies = () => [st];
    const r = c8rCmdItems(sc, me);
    assert.ok(r.items[0]?.value === v && r.info.length > 5, v);
    c8rCmdPick(sc, me, v);
    assert.deepEqual(sent.at(-1), { type: 'ability', id });
    assert.ok(js.includes(`case '${v}':`));
  }
  assert.ok(/items\[0\]\?\.value === C15D_RAISE \? 0/.test(js), 'カーソル');
  sc.enemies = () => [pack]; assert.equal(c15dCmdItems(sc, { id: 'a1' }).items.length, 0, '守られて いる 人には 出ない');
  let open = 0;
  const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c15dNow: '' };
  assert.ok(refresh15d(s2, king) && !refresh15d(s2, king) && open === 1);
  const no = { ...king, open15d: 0, held15d: 0 };
  for (const [o, pose] of [[pack, '~call'], [{ ...pack, circle15d: 0, rest15d: 2 }, null], [king, '~open'], [{ ...no, rest15d: 2 }, '~bone'], [{ ...no, roar15d: 1 }, '~roar']]) {
    const m = c15dMark(o); assert.ok(m.text.length <= 16 && (!m.art || PROPS[m.art]), m.text);
    assert.equal(monState(o)?.sp, pose ? o.species + pose : undefined);
  }
  for (const [o, pose] of [[{ ...pack, circle15d: 0, down15d: 1 }, '~bow'], [{ ...no, down15d: 1 }, '~kneel']]) assert.ok(c15dMark(o) === null && monState(o).sp === o.species + pose && fineOf(o.species + pose));
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map([['a1', { name: 'おおきななまえ' }]]), shake() {} };
  const evs = [{ c15dCall: {} }, { c15dBack: { left: 2 } }, { c15dBack: { left: 0 } }, { c15dScatter: {} }, { c15dPounce: { n: 2 } }, { c15dOpen: {} }, { c15dRaise: { left: 2 } }, { c15dBone: {} }, { c15dBite: { who: 'a1' } }, { c15dRoar: {} }, { c15dBuddy: { name: 'あいうえおかきくけこ' } }, { c15dLook: {} }, { c15dDown: { kind: 'pack' } }, { c15dDown: { kind: 'king' } }];
  for (const ev of evs) c15dPresent(scene, ev);
  assert.equal(out.length, evs.length);
  for (const t of out) assert.ok([...t].length <= 16, t);
  assert.ok(buddySay('あいうえおかきくけこ').startsWith('あいうえおかきくけこ'));
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  for (const id of Object.values(C15D_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id], id);
  for (const id of Object.keys(C15D_ABILITIES)) assert.ok(m11Def(id) && ([BACK, RAISE].includes(id) || foeDef(id, false)), id);
  for (const id of m11Ids()) { const d = m11Def(id); assert.ok(MONSTERS[M11_STAR[id][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 760, id); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m11.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m1[01][a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c15d.js`), 'shared/battle-c15d.js', 'client/battle-c15d.js', 'client/render/skfx-m11.js', 'client/render/skfx-m11-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`); }
});

test('相棒は いつも 1ぴき: ほえて いる 間は 左下に かかない → おわったら すぐ 左下に 立つ（速い 表示・戻って きた 時も）', () => {
  const x = { n: 0, getTransform: () => ({ a: 2, d: 2, e: 0, f: 0 }), save() {}, restore() {}, drawImage() { this.n++; } };
  BUD.set('', { width: 100, height: 100 });
  for (const tempo of [0.5, 1, 2]) for (const step of [16, 200]) {
    const fx = new Effects(); fx.tempo = tempo;
    const sc = { time: 5000, fx, c15dPal: null };
    assert.ok(playK1(fx, m11Def('m15k_buddy'), { foe: true, user: C15D_KING, from: { x: 128, y: 100 }, foes: [], allies: [{ x: 128, y: 100 }], dmg: false, dur: 1500, tempo }));
    assert.ok(palRoars(sc) && !pal(sc, x, 20, 100, 1) && x.n === 0, 'ほえて いる 間は かかない');
    let t = 0;
    while (palRoars(sc) && t < 9000) { fx.update(step); sc.time += step; t += step; const on = palRoars(sc); assert.equal(pal(sc, x, 20, 100, 1), !on, 'どちらか 1ぴき'); }
    assert.ok(t < 9000 && x.n === 1, '終わった コマから 左下に 立つ'); x.n = 0;
  }
  // 画面を 閉じて もどった 時（技の 絵は ない）: 左から 歩いて きて 1ぴき
  const back = { time: 100, fx: new Effects() };
  pal(back, x, 20, 100, 1); back.time = 900; x.n = 0;
  assert.ok(pal(back, x, 20, 100, 1) && x.n === 1);
  BUD.delete('');
});
