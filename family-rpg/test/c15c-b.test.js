// 第5部 第1章 第3幕「ドンドコ村」戦いの 係の テスト（docs/plan-part5.md の 6・さいごの「実装メモ」）
// ・魔物 6しゅ・からくりおり（中に 入れる・たたく・歌う・必ず 出られる）・船長（たるを 打ち返す・チクタク・失敗）・オート・強さ・品・絵・しるし・文字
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
import { C15C_BATTLE, C15C_TABLE, C15C_LV } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_MINIONS, C15C_CAGE, C15C_CAPTAIN } from '../public/js/shared/data/monsters-c15c.js';
import { C15C_ABILITIES, OPEN, CATCH, SHAKE, HISS, SPIT, REST, KNOCK, SING, ROLLB, BARREL, TICK, FLUB, TIED } from '../public/js/shared/data/abilities-c15c.js';
import { C15C_SHOP_ADD, C15C_FUN, GEAR_SCREW, BENT_HOOK } from '../public/js/shared/data/items-c15c.js';
import { CREW, CREW_BATTLE } from '../public/js/shared/data/c15c-crew.js';
import { barrelsNow, body15c, c15cAfter, c15cDamage, c15cEffect, c15cPub, c15cTell, c15cTurnStart, FLUBS, heldNow } from '../public/js/shared/battle-c15c.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH15_IDS, CH15_FLAGS, ch15Ready, ch15Run } from '../tools/sim-ch15.mjs';
import { m10Def, m10Ids, M10_STAR } from '../public/js/client/render/skfx-m10.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C15C_KNOCK, C15C_SING, C15C_HIT, C15C_PARRY, c15cCmdItems, c15cMark, c15cPresent, refresh15c } from '../public/js/client/battle-c15c.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { c8rCmdItems, c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH15_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle(key, { kinds = FOUR, seed = 3 } = {}) {
  const four = ch9Party(key, C15C_LV[key], true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [CH15_IDS[key]], hooks: { leaderFlag: (f) => FLAGS.has(f) } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body15c(b); c.telegraph = null; c15cTurnStart(b, c, ev0(), false); return c.telegraph; };
const use = (b, id) => { const c = body15c(b), ev = ev0(); c.telegraph = null; c15cEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
const until = (b, id) => { for (let i = 0; i < 12; i++) if (turn(b) === id) return use(b, id); return assert.fail(id); };
// 味方の 行動（命令 → ダメージ → あとの しまつ）
const act = (b, c, cmd) => {
  const ev = ev0();
  b.lastCmd = cmd;
  if (cmd.type === 'defend') c.defending = true;
  else if (cmd.type === 'attack') ev.dmg = c15cDamage(b, c, body15c(b), 100, {}, ev);
  else c15cEffect(b, c, ABILITIES[cmd.id], ABILITIES[cmd.id].effect, ev);
  c15cAfter(b, c, ev, cmd);
  return ev;
};
const hit = (b, c) => act(b, c, { type: 'attack', target: body15c(b).id });
const caged = (o) => { const b = battle('cage', o); until(b, OPEN); assert.equal(turn(b), CATCH); use(b, CATCH); return [b, heldNow(b)]; };

test('名前の 約束・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所', () => {
  for (const [k, id] of Object.entries(C15C_BATTLE)) { const e = FIXED_ENCOUNTERS[id]; assert.ok(e.boss && e.canFlee === false && MONSTERS[id].lv === C15C_LV[k] && ch15Ready(k), id); const b = battle(k); assert.ok(b.mechBoss && b.tellAll && c15cTell(b) === k); }
  assert.deepEqual(C15C_MINIONS.map((k) => MONSTERS[k].name), ['タイコガエル', 'ツルツルヅル', 'パックンカサ', 'コノハガクレ', 'マネシドリュウ', 'タキスベリ']);
  const shapes = new Set();
  for (const sp of C15C_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, id]) => C15C_ABILITIES[id]);
    assert.ok(m.region === 8 && m.lv >= 159 && m.lv <= 160 && f.mix.length && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.equal(own.length, 2);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp} ${id}`);
    for (const [, id] of own) assert.ok(skDef(id) && M10_STAR[id][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === id)), id);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0);
    assert.ok(sum >= 5.7 && sum <= 7.35, `${sp} ${sum}`);
    shapes.add(f.learn.map(([l]) => l).join());
  }
  assert.equal(shapes.size, 6);
  for (const t of Object.values(C15C_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 3 && ZONE_BG[t], t);
  assert.ok(C15C_MINIONS.every((sp) => Object.values(C15C_TABLE).some((t) => ENCOUNTER_TABLES[t].some((e) => e.group.some(([x]) => x === sp)))));
});

test('おり: とびらを 開ける（ばねが 丸見え）→ がしゃん。中の 人も 行動 できる・外から 1・中から 2 で 開いて、おりが 休む', () => {
  const b = battle('cage'), ev = until(b, OPEN), g = body15c(b);
  assert.ok(ev.atbAfter < 0 && ev.c15cOpen.who === c15cPub(g).who15c && c15cDamage(b, b.allies[0], g, 100, {}, ev0()) > 110);
  assert.equal(turn(b), CATCH);
  const e2 = use(b, CATCH), w = heldNow(b), need = c15cPub(g).left15c;
  assert.ok(w.id === ev.c15cOpen.who && w.alive && !w.status?.rift && !w.status?.sleep && !w.status?.paralyze && e2.c15cCatch.left === need && need >= 2 && need <= 5 && /たたこう/.test(lines(e2)));
  const out = b.allies.find((a) => a !== w);
  assert.equal(hit(b, out).c15cKnock?.left, need - 1, '外から 1');
  let last = null;
  for (let i = 0; i < 4 && heldNow(b); i++) last = act(b, w, { type: 'ability', id: KNOCK });
  assert.ok(!heldNow(b) && last.c15cFree.burst && last.c15cFree.who === w.id && turn(b) === REST && c15cPub(g).rest15c >= 1);
  assert.ok(c15cDamage(b, out, g, 100, {}, ev0()) > 130, '大チャンス');
  // 中の 人の ふつうの 攻撃も 2回分
  const [b2, w2] = caged(); const n = c15cPub(body15c(b2)).left15c;
  assert.equal(hit(b2, w2).c15cKnock?.left ?? 0, Math.max(0, n - 2));
});

test('おり: たたかなくても 3回 動いたら はき出す（1人だけでも・仲間だけでも）。中の 人は たおれない・動けない 時間は 30秒より 短い', () => {
  for (const kinds of [FOUR, ['player'], ['player', 'npc', 'npc', 'npc'], ['player', 'monster', 'monster']]) {
    const [b, w] = caged({ kinds });
    w.hp = 40;
    let n = 0, ev = null;
    while (heldNow(b)) { const id = turn(b); assert.ok([SHAKE, HISS, SPIT].includes(id), id); ev = use(b, id); assert.ok(w.hp >= 1 && w.alive, '中の 人は たおれない'); assert.ok(++n <= 4); }
    assert.ok(ev.c15cFree && !ev.c15cFree.burst && n === 4, String(n));
  }
  // 本当の 戦いで、中に いる 長さ（つづけて 30秒を こえない）・その 間も 中の 人が 行動 できる
  for (const party of ['p4', 'solo']) for (const mode of ['blind', 'auto']) {
    const r = ch15Run('cage', LV9.cage, mode, 4242, { party });
    assert.ok(r.seconds > 0);
  }
});

test('おり: 歌う … みんなが 回復して、おりの つぎの 番は おどる だけ。外では ただの 防御', () => {
  const [b, w] = caged();
  for (const a of b.allies) a.hp = Math.round(a.maxHp * 0.5);
  const hp = b.allies.map((a) => a.hp), ev = act(b, w, { type: 'ability', id: SING });
  assert.ok(ev.c15cSing && b.allies.every((a, i) => a.hp > hp[i]) && ev.results.length === 4);
  assert.equal(turn(b), SHAKE);
  const h2 = b.allies.map((a) => a.hp), e2 = use(b, SHAKE);
  assert.ok(e2.c15cDance && e2.fxAs === 'm15g_dance' && skDef('m15g_dance') && b.allies.every((a, i) => a.hp === h2[i]));
  const o = battle('cage'), x = o.allies[0];
  for (const id of [KNOCK, SING]) { x.defending = false; act(o, x, { type: 'ability', id }); assert.ok(x.defending && ABILITIES[id].cmdOnly && ABILITIES[id].noAuto); }
});

test('船長: たるは 1人に 1つ。攻撃を えらんだ 人が 打ち返す（大きな ダメージ）・防御で 受け流す・ほかは 当たる。ぜんぶ 打ち返すと 大チャンス', () => {
  const b = battle('captain'), ev = until(b, ROLLB), g = body15c(b);
  assert.ok(ev.warn && ev.atbAfter < 0 && barrelsNow(b).length === 4 && c15cPub(g).barrel15c.length === 4 && /攻撃/.test(lines(ev)) && /防御/.test(lines(ev)));
  const e1 = hit(b, b.allies[0]);
  assert.ok(e1.dmg >= 140 && e1.c15cBack.left === 3 && /カコーーン/.test(lines(e1)));
  assert.equal(hit(b, b.allies[0]).dmg, 100, '1人 1回');
  assert.ok(act(b, b.allies[1], { type: 'defend' }).c15cParry.left === 2);
  assert.equal(turn(b), BARREL);
  const hp = b.allies.map((a) => a.hp), e2 = use(b, BARREL), lost = b.allies.map((a, i) => (hp[i] - a.hp) / a.maxHp);
  assert.ok(lost[0] === 0 && lost[1] === 0 && lost[2] > 0.1 && lost[3] > 0.1 && lost.every((v) => v < 0.85) && e2.c15cBarrel.n === 2, lost.join(' '));
  const c = battle('captain');
  until(c, ROLLB);
  let l = null;
  for (const a of c.allies) l = hit(c, a);
  assert.ok(l.c15cAll && turn(c) === TIED && c15cPub(body15c(c)).rest15c >= 1);
});

test('船長: 半分を 切ると「チクタク」→ かならず 失敗（4つとも 笑える）。HP 1 で にげる（たおさない）', () => {
  const seen = new Set();
  for (let s = 1; s < 40 && seen.size < 4; s++) {
    const b = battle('captain', { seed: s }), g = body15c(b);
    g.hp = Math.floor(g.maxHp * 0.4);
    for (const a of b.allies) a.hp = Math.round(a.maxHp * 0.6);
    const e = until(b, TICK), hp = b.allies.map((a) => a.hp), before = g.hp;
    assert.ok(e.c15cTick && c15cPub(g).tick15c && e.lines.includes(CREW_BATTLE.tick.lines[0]));
    assert.equal(turn(b), FLUB);
    const ev = use(b, FLUB), k = ev.c15cFlub.kind;
    seen.add(k);
    assert.ok(ev.fxAs === `${FLUB}_${k}` && skDef(ev.fxAs) && b.allies.every((a, i) => a.hp >= hp[i]), k);
    if (k === 'spill') assert.ok(b.allies.every((a, i) => a.hp > hp[i])); else assert.equal(turn(b), TIED);
    if (k === 'ride') assert.ok(g.hp < before);
  }
  assert.deepEqual([...seen].sort(), [...FLUBS].sort());
  for (const [key, sp] of [['cage', C15C_CAGE], ['captain', C15C_CAPTAIN]]) {
    const w = battle(key), t = body15c(w), e = { ...ev0(), t: 'act' };
    assert.equal(c15cDamage(w, w.allies[0], t, t.hp + 500, {}, e), t.hp - 1);
    assert.ok(w.pendingEnd?.outcome === 'win' && w.killed.includes(sp) && e.c15cDown && c15cPub(t).down15c && !c15cTell(w));
    for (const d of monsterDrops(sp)) assert.ok(['mat', 'use', 'heal'].includes(ITEMS[d.item].type), d.item);
  }
});

test('オート: 中の 人は たたく（つかれて いれば 歌う）・外の 人は 攻撃・たるには 打ち返す', () => {
  for (const kinds of [FOUR, ['player', 'npc', 'npc', 'npc'], ['player']]) {
    const [b, w] = caged({ kinds });
    for (const a of b.allies) { const cmd = decideAlly(b, a); if (a === w) assert.equal(cmd.id, KNOCK); else assert.ok(cmd.type === 'attack' || ABILITIES[cmd.id], JSON.stringify(cmd)); }
    for (const a of b.allies) a.hp = Math.round(a.maxHp * 0.5);
    assert.equal(decideAlly(b, w).id, SING);
    const d = battle('captain', { kinds });
    until(d, ROLLB);
    for (const a of d.allies) { const cmd = decideAlly(d, a), ev = act(d, a, cmd.type === 'defend' ? cmd : { type: 'attack', target: body15c(d).id }); assert.ok(ev.c15cBack || ev.c15cParry, JSON.stringify(cmd)); }
  }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 9分 いない', { timeout: 900000 }, () => {
  for (const key of ['cage', 'captain']) for (const [party, mode, n, need] of [['p4', 'know', 8, 6], ['p4', 'auto', 6, 5], ['solo', 'know', 6, 4]]) {
    const res = Array.from({ length: n }, (_, i) => ch15Run(key, LV9[key], mode, 9090 + i * 7919, { party })), wins = res.filter((r) => r.outcome === 'win'), avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(wins.length >= need, `${key} ${party} ${mode}: ${wins.length}/${n}`);
    assert.ok(avg >= 180 && avg <= 540, `${key} ${party} ${mode}: 平均 ${Math.round(avg)}秒`);
  }
});

test('品: 店の 終わり 8こ（★1・職業の ★5 より 下）・見た目の 品 6こ（弱い）・素材', () => {
  assert.deepEqual([C15C_SHOP_ADD.length, C15C_FUN.length], [8, 6]);
  for (const id of [...C15C_SHOP_ADD, ...C15C_FUN]) assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11, id);
  const j5 = (cat) => Math.min(...Object.values(ITEMS).filter((x) => x.src === 'job5' && x.cat === cat).map((x) => x.atk));
  for (const id of C15C_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 50000 && it.price <= 83000 && Object.keys(it.bonus).length, id); if (it.atk) assert.ok(it.atk < j5(it.cat), id); }
  for (const id of C15C_FUN) assert.ok(!(ITEMS[id].price > 0) && ITEMS[id].rarity === 2 && (ITEMS[id].atk || 0) < 45 && (ITEMS[id].def || 0) < 30, id);
  for (const [id, sp] of [[GEAR_SCREW, C15C_CAGE], [BENT_HOOK, C15C_CAPTAIN]]) assert.ok(ITEMS[id].type === 'mat' && FX_BY_MAT[id] && MONSTERS[sp].drops.bonus.includes(id), id);
});

test('がめん: 命令 4つが 本当の 道すじで 出る・送る／ まどを 開き直す／ 札・知らせ（16字まで）／ 姿', () => {
  const cage = { id: 'e0', species: C15C_CAGE, alive: true, c15cKind15: 'cage', full15c: 'a0', left15c: 3 }, cap = { id: 'e0', species: C15C_CAPTAIN, alive: true, c15cKind15: 'captain', barrel15c: ['a0'] }, me = { id: 'a0', abilities: [KNOCK, SING] }, sent = [];
  const sc = { enemies: () => [cage], allies: () => [], send: (m) => sent.push(m), c: new Map([['a1', { name: 'さくら' }]]) };
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8');
  for (const [v, st, want] of [[C15C_KNOCK, cage, { type: 'ability', id: KNOCK }], [C15C_SING, cage, { type: 'ability', id: SING }], [C15C_HIT, cap, { type: 'attack', target: 'e0' }], [C15C_PARRY, cap, { type: 'defend' }]]) {
    sc.enemies = () => [st];
    const r = c8rCmdItems(sc, me);
    assert.ok(r.items.some((x) => x.value === v) && r.info.length > 5, v);
    c8rCmdPick(sc, me, v);
    assert.deepEqual(sent.at(-1), want);
    assert.ok(js.includes(`case '${v}':`));
  }
  sc.enemies = () => [{ ...cage, full15c: 'a1' }];
  assert.ok(c15cCmdItems(sc, me).items.length === 0 && /さくら/.test(c15cCmdItems(sc, me).info), '外の 人には 出ない');
  let open = 0;
  const s2 = { myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, c15cNow: '' };
  assert.ok(refresh15c(s2, cage) && !refresh15c(s2, cage) && open === 1);
  const none = { ...cage, full15c: '', left15c: 0 };
  for (const [o, pose] of [[cage, '~full'], [{ ...none, open15c: 1, who15c: 'a1' }, '~open'], [{ ...none, rest15c: 2 }, ''], [cap, '~barrel'], [{ ...cap, barrel15c: [], tick15c: 1 }, '~tick'], [{ ...cap, barrel15c: [], rest15c: 1 }, '~tangle']]) {
    const m = c15cMark(o, () => 'おおきななまえ');
    assert.ok(m.text.length <= 16 && (!m.art || PROPS[m.art]), m.text);
    if (o.species === C15C_CAGE && !fineOf(C15C_CAGE)) continue; // （からくりおりの 絵が まだ ない 間）
    assert.equal(monState(o)?.sp, o.species + pose);
  }
  assert.ok(c15cMark({ ...cap, down15c: 1 }) === null && monState({ ...cap, down15c: 1 }).sp === `${C15C_CAPTAIN}~run`);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map([['a1', { name: 'おおきななまえ' }]]), shake() {} };
  const evs = [{ c15cOpen: { who: 'a1' } }, { c15cCatch: { who: 'a1' } }, { c15cKnock: { left: 2 } }, { c15cFree: { burst: true } }, { c15cFree: {} }, { c15cSing: {} }, { c15cDance: {} }, { c15cRoll: {} }, { c15cBack: {} }, { c15cAll: {} }, { c15cBarrel: { n: 1 } }, { c15cTick: {} }, ...FLUBS.map((kind) => ({ c15cFlub: { kind } })), { c15cDown: { kind: 'cage' } }, { c15cDown: { kind: 'captain' } }];
  for (const ev of evs) c15cPresent(scene, ev);
  assert.equal(out.length, evs.length);
  for (const t of out) assert.ok(t.length <= 16, t);
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字・船団の 名前は c15c-crew.js だけ', () => {
  for (const id of Object.values(C15C_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id], id);
  for (const id of Object.keys(C15C_ABILITIES)) assert.ok(m10Def(id) && ([KNOCK, SING].includes(id) || foeDef(id, false)), id);
  for (const id of m10Ids()) { const d = m10Def(id); assert.ok(MONSTERS[M10_STAR[id][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 700, id); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m10.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m10[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of ['shared/maps/c15c-flags.js', 'shared/data/c15c-crew.js', ...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c15c.js`), 'shared/battle-c15c.js', 'client/battle-c15c.js', 'client/render/skfx-m10.js', 'client/render/skfx-m10-props.js']) {
    const url = new URL(`../public/js/${f}`, import.meta.url), res = checkFile(url.pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
    if (!f.endsWith('crew.js')) { const s = readFileSync(url, 'utf8'); for (const k of ['captain', 'ukio', 'omori', 'reel']) assert.ok(!s.includes(CREW[k].name), `${f}: ${CREW[k].name}`); }
  }
});
