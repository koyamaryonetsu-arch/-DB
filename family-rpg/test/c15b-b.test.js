// 第5部 第1章 第2幕「草の海」戦いの 係の テスト（docs/plan-part5.md の 5・さいごの「実装メモ」）
// ・魔物 6しゅ・風切りのオオツバサ（上から くる 影・声を出す）・草山のドスン（丸まる・横へ飛ぶ・目を 回す）・オート・強さ・品・絵・しるし・文字
import { test } from 'node:test';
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
import { C15B_BATTLE, C15B_TABLE, C15B_LV } from '../public/js/shared/maps/c15b-flags.js';
import { C15B_MINIONS, C15B_WING, C15B_DOSUN } from '../public/js/shared/data/monsters-c15b.js';
import { C15B_ABILITIES, RISE, DIVE, TIRED, SHOUT, BALL, ROCK, ROLL, DIZZY_B } from '../public/js/shared/data/abilities-c15b.js';
import { C15B_SHOP_ADD, C15B_FUN, BIG_FEATHER, BACK_FLOWER } from '../public/js/shared/data/items-c15b.js';
import { ballNow, body15b, c15bAfter, c15bDamage, c15bEffect, c15bPub, c15bTell, c15bTurnStart, restNow, shadowNow } from '../public/js/shared/battle-c15b.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m9Def, m9Ids, M9_STAR } from '../public/js/client/render/skfx-m9.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C15B_HOP, C15B_VOICE, c15bCmdItems, c15bMark, c15bPresent, refresh15b } from '../public/js/client/battle-c15b.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle(key, { kinds = FOUR, seed = 3 } = {}) {
  const four = ch9Party(key, C15B_LV[key], true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [CH15_IDS[key]], hooks: { leaderFlag: (f) => FLAGS.has(f) } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body15b(b); c.telegraph = null; c15bTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id) => { const c = body15b(b), ev = ev0(); c.telegraph = null; c15bEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
const until = (b, id) => { for (let i = 0; i < 9; i++) if (turn(b) === id) return use(b, id); return assert.fail(id); };
// 味方の 行動（命令 → あとの しまつ）
const act = (b, c, cmd) => { const ev = ev0(); b.lastCmd = cmd; if (cmd.type === 'defend') c.defending = true; else c15bEffect(b, c, ABILITIES[cmd.id], ABILITIES[cmd.id].effect, ev); c15bAfter(b, c, ev, cmd); return ev; };
const shout = (b, c) => act(b, c, { type: 'ability', id: SHOUT });
const hop = (b, c) => act(b, c, { type: 'defend' });
const lost = (b, f) => { const hp = b.allies.map((a) => a.hp); f(); return b.allies.map((a, i) => (hp[i] - a.hp) / a.maxHp); };

test('名前の 約束・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  for (const [k, id] of Object.entries(C15B_BATTLE)) { const e = FIXED_ENCOUNTERS[id]; assert.ok(e.boss && e.canFlee === false && MONSTERS[id].lv === C15B_LV[k] && ch15Ready(k), id); const b = battle(k); assert.ok(b.mechBoss && b.tellAll && c15bTell(b) === k); }
  assert.deepEqual(C15B_MINIONS.map((k) => MONSTERS[k].name), ['スタコラドリ', 'カクレンボウ', 'ハナセオイ', 'モグモグラン', 'ワタゲマル', 'スケルトンボ']);
  const shapes = new Set();
  for (const sp of C15B_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, id]) => C15B_ABILITIES[id]);
    assert.ok(m.region === 8 && m.lv >= 157 && m.lv <= 158 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.equal(own.length, 2);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp} ${id}`);
    for (const [, id] of own) assert.ok(skDef(id) && M9_STAR[id][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === id)), id);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0);
    assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
    shapes.add(f.learn.map(([l]) => l).join());
  }
  assert.equal(shapes.size, 6);
  for (const t of Object.values(C15B_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
  assert.ok(C15B_MINIONS.every((sp) => Object.values(C15B_TABLE).some((t) => ENCOUNTER_TABLES[t].some((e) => e.group.some(([x]) => x === sp)))));
});

test('オオツバサ: 舞い上がる → 影の 下の 人が 防御 … 少しで すみ、地面に ささって 1回 休み ／ 守らない … 大きな ダメージ・休まない', () => {
  for (const guard of [true, false]) {
    const b = battle('wing'), ev = until(b, RISE), st = shadowNow(b), who = b.get(st.who), g = body15b(b);
    assert.ok(ev.atbAfter < 0 && ev.c15bRise.who === who.id && lines(ev).includes(who.name) && /声を出す/.test(lines(ev)) && /防御/.test(lines(ev)));
    assert.ok(c15bPub(g).up15b && c15bPub(g).who15b === who.id && c15bDamage(b, b.allies[0], g, 100, {}, ev0()) < 70, '空では とどきにくい');
    if (guard) hop(b, who);
    assert.equal(turn(b), DIVE);
    let e2;
    const l = lost(b, () => { e2 = use(b, DIVE); });
    assert.ok(l.every((v, i) => (b.allies[i] === who ? v > 0 : v === 0)), l.join(' '));
    assert.ok(guard ? l[b.allies.indexOf(who)] < 0.3 : l[b.allies.indexOf(who)] > 0.45, `${guard} ${l}`);
    assert.equal(restNow(b), guard ? 1 : 0);
    assert.equal(e2.c15bDive.kept, guard);
    if (guard) { assert.ok(c15bDamage(b, b.allies[0], g, 100, {}, ev0()) > 120); assert.equal(turn(b), TIRED); use(b, TIRED); assert.equal(restNow(b), 0); }
  }
});

test('オオツバサ: 声を出す … 2人（1人だけの 時は 1人）で すぐ 落ちて くる・攻撃 なし・2回 休み。影は HP が 半分を 切ると 1度だけ 動く', () => {
  const b = battle('wing');
  until(b, RISE);
  const e1 = shout(b, b.allies[2]);
  assert.ok(e1.c15bShout.left === 1 && /あと1人/.test(lines(e1)) && b.allies[2].defending);
  assert.equal(shout(b, b.allies[2]).c15bShout.left, 1, '同じ 人は 1人分');
  const e2 = shout(b, b.allies[0]);
  assert.ok(e2.c15bScare && !shadowNow(b) && restNow(b) === 2 && turn(b) === TIRED && c15bPub(body15b(b)).rest15b === 2);
  const s = battle('wing', { kinds: ['player'] });
  until(s, RISE);
  assert.ok(shout(s, s.allies[0]).c15bScare, '1人でも できる');
  const m = battle('wing');
  body15b(m).hp = Math.floor(body15b(m).maxHp * 0.4);
  until(m, RISE);
  const first = shadowNow(m).who, ev = hop(m, m.allies.find((a) => a.id !== first));
  assert.ok(ev.c15bMove.who !== first && shadowNow(m).who === ev.c15bMove.who);
  assert.ok(!hop(m, m.allies[0]).c15bMove, '1度だけ');
  // ほかの 時に 使っても ただの 防御
  assert.match(lines(shout(battle('wing'), battle('wing').allies[0])), /こだま/);
  assert.ok(ABILITIES[SHOUT].cmdOnly && ABILITIES[SHOUT].noAuto);
});

test('ドスン: 丸まる（かたい）→ ぐらぐら → 転がる。用意した 人は あたらない（1度 用意すれば つづく）・みんな よけると 長く 目を 回す', () => {
  for (const all of [true, false]) {
    const b = battle('dosun'), g = body15b(b);
    until(b, BALL);
    assert.ok(ballNow(b) === 2 && c15bDamage(b, b.allies[0], g, 100, {}, ev0()) <= 35 && c15bPub(g).ball15b === 2);
    for (const a of all ? b.allies : b.allies.slice(0, 2)) { assert.match(lines(hop(b, a)), /横へ飛ぶ用意/); a.defending = false; }
    assert.equal(turn(b), ROCK);
    const er = use(b, ROCK);
    assert.ok(er.warn && er.atbAfter < 0 && ballNow(b) === 1 && c15bPub(g).guard15b.length === (all ? 4 : 2));
    assert.equal(turn(b), ROLL);
    let ev;
    const l = lost(b, () => { ev = use(b, ROLL); });
    assert.ok(l.every((v, i) => (all || i < 2 ? v === 0 : v > 0.15 && v < 0.85)), l.join(' '));
    assert.ok(ev.c15bCrash.all === all && restNow(b) === (all ? 2 : 1));
    // ぶつかった すぐ あとは みんな よける 用意で 番を 使って いる。番が 回って くるまで 目を 回した まま（第156回: -40 → -200）で、札も ずっと 出る
    assert.equal(ev.atbAfter, -200);
    assert.match(c15bMark({ alive: true, ...c15bPub(g) }).text, /目を回している：今だ、攻撃！/);
    assert.ok(c15bDamage(b, b.allies[0], g, 100, {}, ev0()) >= 150, '大チャンス');
    assert.equal(turn(b), DIZZY_B);
  }
});

test('ドスン: HP が 半分を 切ると、はね返って もう 1回（用意は し直し）。HP 1 で また ねむる（たおさない）', () => {
  const b = battle('dosun'), g = body15b(b);
  g.hp = Math.floor(g.maxHp * 0.4);
  until(b, BALL);
  for (const a of b.allies) { hop(b, a); a.defending = false; }
  turn(b); use(b, ROCK); turn(b);
  const ev = use(b, ROLL);
  assert.ok(ev.c15bBack && ballNow(b) === 1 && !restNow(b) && c15bPub(g).again15b === 1 && c15bPub(g).guard15b.length === 0);
  assert.equal(turn(b), ROLL);
  const l = lost(b, () => use(b, ROLL));
  assert.ok(l.every((v) => v > 0) && restNow(b) === 1);
  for (const [key, sp] of [['wing', C15B_WING], ['dosun', C15B_DOSUN]]) {
    const w = battle(key), t = body15b(w), e = { ...ev0(), t: 'act' };
    assert.equal(c15bDamage(w, w.allies[0], t, t.hp + 500, {}, e), t.hp - 1);
    assert.ok(w.pendingEnd?.outcome === 'win' && w.killed.includes(sp) && e.c15bDown && c15bPub(t).down15b && !c15bTell(w));
    for (const d of monsterDrops(sp)) assert.ok(['mat', 'use', 'heal'].includes(ITEMS[d.item].type), d.item);
  }
});

test('オート: 影には 2人で 声を 出す（3人目は ふつうに 戦う）・玉には みんな 1度だけ 用意する', () => {
  for (const kinds of [FOUR, ['player', 'npc', 'npc', 'npc'], ['player']]) {
    const b = battle('wing', { kinds });
    until(b, RISE);
    const need = Math.min(2, kinds.length);
    b.allies.forEach((a, i) => { const cmd = decideAlly(b, a); assert.equal(cmd.id === SHOUT, i < need, `${i} ${JSON.stringify(cmd)}`); b.queue.push({ id: a.id, cmd }); });
    const d = battle('dosun', { kinds });
    until(d, BALL);
    for (const a of d.allies) { assert.deepEqual(decideAlly(d, a), { type: 'defend' }); hop(d, a); a.defending = false; assert.notEqual(decideAlly(d, a)?.type, 'defend'); }
  }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 9分 いない', { timeout: 900000 }, () => {
  for (const key of ['wing', 'dosun']) for (const [party, mode, n, need] of [['p4', 'know', 8, 6], ['p4', 'auto', 6, 5], ['solo', 'know', 6, 4]]) {
    const res = Array.from({ length: n }, (_, i) => ch15Run(key, LV9[key], mode, 9090 + i * 7919, { party })), wins = res.filter((r) => r.outcome === 'win'), avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(wins.length >= need, `${key} ${party} ${mode}: ${wins.length}/${n}`);
    assert.ok(avg >= 200 && avg <= 540, `${key} ${party} ${mode}: 平均 ${Math.round(avg)}秒`);
  }
});

test('品: 店の つづき 8こ（★1・職業の ★5 より 下・アクセサリー 3）・見た目の 品 6こ（弱い）・素材', () => {
  assert.deepEqual([C15B_SHOP_ADD.length, C15B_FUN.length], [8, 6]);
  for (const id of [...C15B_SHOP_ADD, ...C15B_FUN]) assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11, id);
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C15B_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 50000 && it.price <= 82000 && Object.keys(it.bonus).length, id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); }
  assert.equal(C15B_SHOP_ADD.filter((id) => ITEMS[id].type === 'acc').length, 3);
  for (const id of C15B_FUN) assert.ok(!(ITEMS[id].price > 0) && ITEMS[id].rarity === 2 && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const [id, sp] of [[BIG_FEATHER, C15B_WING], [BACK_FLOWER, C15B_DOSUN]]) assert.ok(ITEMS[id].type === 'mat' && FX_BY_MAT[id] && MONSTERS[sp].drops.bonus.includes(id), id);
});

test('がめん: 命令「声を出す」「横へ飛ぶ」が 本当の 道すじで 出る・送る／ まどを 開き直す／ 札・知らせ（16字まで）', () => {
  const g = { id: 'e0', alive: true, c15bKind: 'wing', up15b: 1, who15b: 'a1', voice15b: 1, need15b: 2 }, me = { id: 'a0', abilities: [SHOUT] }, sent = [];
  const sc = { enemies: () => [g], allies: () => [], send: (m) => sent.push(m), c: new Map([['a1', { name: 'さくら' }]]) };
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  for (const [v, st, want] of [[C15B_VOICE, g, { type: 'ability', id: SHOUT }], [C15B_HOP, { ...g, c15bKind: 'dosun', up15b: 0, ball15b: 2, guard15b: [] }, { type: 'defend' }]]) {
    sc.enemies = () => [st];
    const r = c8rCmdItems(sc, me);
    assert.ok(r.items.some((x) => x.value === v) && r.info.length > 5, v);
    c8rCmdPick(sc, me, v);
    assert.deepEqual(sent.at(-1), want);
    assert.ok(js.includes(`case '${v}':`));
  }
  sc.enemies = () => [{ ...g, c15bKind: 'dosun', up15b: 0, ball15b: 1, guard15b: ['a0'] }];
  assert.equal(c15bCmdItems(sc, me).items.length, 0, '用意が できた 人には 出ない');
  let open = 0;
  const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c15bNow: '' };
  assert.ok(refresh15b(s2, g) && !refresh15b(s2, g) && open === 1);
  for (const o of [g, { ...g, voice15b: 0 }, { ...g, up15b: 0, rest15b: 2 }, ...[2, 1].map((n) => ({ ...g, c15bKind: 'dosun', up15b: 0, ball15b: n })), { ...g, c15bKind: 'dosun', up15b: 0, ball15b: 1, again15b: 1 }, { ...g, c15bKind: 'dosun', up15b: 0, rest15b: 1 }]) { const m = c15bMark(o, () => 'さくら'); assert.ok(m.text.length <= 16 && (!m.art || PROPS[m.art]), m.text); }
  assert.equal(c15bMark({ ...g, down15b: 1 }), null);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map([['a1', { name: 'おおきななまえ' }]]), shake() {} };
  const evs = [{ c15bRise: { who: 'a1' } }, { c15bMove: { who: 'a1' } }, { c15bShout: { left: 1 } }, { c15bScare: {} }, { c15bDive: { kept: true } }, { c15bBall: { left: 2 } }, { c15bBall: { left: 1 } }, { c15bBack: {} }, { c15bCrash: { all: true } }, { c15bCrash: {} }, { c15bHard: {} }, { c15bDown: { kind: 'wing' } }, { c15bDown: { kind: 'dosun' } }];
  for (const ev of evs) c15bPresent(scene, ev);
  assert.equal(out.length, evs.length);
  for (const t of out) assert.ok(t.length <= 16, t);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  for (const id of Object.values(C15B_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id], id);
  for (const id of Object.keys(C15B_ABILITIES)) assert.ok(m9Def(id) && (id === SHOUT || foeDef(id, false)), id);
  for (const id of m9Ids()) { const d = m9Def(id); assert.ok(MONSTERS[M9_STAR[id][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 700, id); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m9.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m9[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of ['shared/maps/c15b-flags.js', ...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c15b.js`), 'shared/battle-c15b.js', 'client/battle-c15b.js', 'client/render/skfx-m9.js', 'client/render/skfx-m9-props.js']) {
    const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
  }
});
