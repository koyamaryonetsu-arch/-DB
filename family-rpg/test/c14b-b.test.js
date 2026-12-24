// 第4部 第3章 第2幕「五つめの国」B班（戦いと 品）の テスト（docs/plan-part4.md の 17-3・さいごの「実装メモ（第3章 第2幕 B班）」）
// ・名前の 約束・ふつうの 魔物 6しゅ・大ガチョウ（卵を わる／とっておく）・ガリガン（手に取る・大皿の 間は 待つ）・オート（しかられない）
// ・人数・強さ（tools/sim-ch14.mjs）・1回の 攻撃の 上限・店と 祭りの 品・素材・ヒント・技の 絵・がめんの しるし・文字
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle, dmgKFor } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { monsterDrops, MAT_DROPS } from '../public/js/shared/data/loot.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { isPart3 } from '../public/js/shared/data/era-r110.js';
import { sdMonsterPool } from '../public/js/shared/data/secret.js';
import { C14B_BATTLE, C14B_TABLE, C14B_TRACKS, C14B_LV } from '../public/js/shared/maps/c14b-flags.js';
import { MONSTERS_C14B, C14B_MINIONS, C14B_STALK_MON, C14B_GOOSE, C14B_EGG, C14B_GOSLING, C14B_GIANT, C14B_TOOLS, C14B_MAT_DROPS, C14B_MEDAL } from '../public/js/shared/data/monsters-c14b.js';
import { C14B_ABILITIES, SHAKE, LAY, PIYO, TAKE, TAKE_ACT, COVER, POLISH, PUT } from '../public/js/shared/data/abilities-c14b.js';
import { FIXED_C14B, ENCOUNTERS_C14B } from '../public/js/shared/data/encounters-c14b.js';
import { FRIENDS_C14B } from '../public/js/shared/data/companions-c14b.js';
import { C14B_SHOP_WEAPONS, C14B_SHOP_ARMOR, C14B_FEST, GOLD_EGG, BIG_BUTTON, ITEMS_C14B } from '../public/js/shared/data/items-c14b.js';
import { C14B_BOSS_HINTS } from '../public/js/shared/data/boss-hints-c14b.js';
import { body14b, breakTarget, c14bDamage, c14bEffect, c14bPlan, c14bPub, c14bTell, c14bTurnStart, chicksUp, covering, eggsUp, plateSafe, scoldBlock, toolNow, TOOLS } from '../public/js/shared/battle-c14b.js';
import { aimsAtFoes } from '../public/js/shared/battle-ch4.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH14_IDS, CH14_LV, CH14_FLAGS, ch14Ready, ch14Run } from '../tools/sim-ch14.mjs';
import { m5Def, m5Ids, M5_STAR } from '../public/js/client/render/skfx-m5.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { ACC } from '../public/js/client/render/gear-icon-acc-list.js';
import { ARMOR, HEAD } from '../public/js/client/render/hero-fine-gear-list.js';
import { MARKS } from '../public/js/client/render/hero-fine-marks.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { monsterBox } from '../public/js/client/render/monsters.js';
import { c14bMark, c14bPresent } from '../public/js/client/battle-c14b.js';
import { checkFile } from '../tools/kanji-check.mjs';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = Object.fromEntries(['c9_child', 'c9_act1', 'c9_song1', ...CH14_FLAGS].map((f) => [f, true]));
const FOUR = ['player', 'player', 'player', 'player'];
function battle(key = 'giant', { kinds = FOUR, seed = 3, auto = true, tactics = 'balanced' } = {}) {
  const four = ch9Party(key, CH14_LV[key], true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto, tactics }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(CH14_IDS[key]), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b, c = body14b(b), ev = ev0()) => { c.telegraph = null; c14bTurnStart(b, c, ev, false); return c.telegraph; };
const use = (b, id, c = body14b(b)) => { const ev = ev0(); c.telegraph = null; c14bEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
function omen(b, id) {
  for (let i = 0; i < 12; i++) if (turn(b) === id) return use(b, id);
  return assert.fail(`${id} が 来ない`);
}
const lay = (b) => { omen(b, SHAKE); assert.equal(turn(b), LAY); return use(b, LAY); };
function hold(tool, o = {}) {
  for (let seed = 1; seed < 80; seed++) { const b = battle('giant', { ...o, seed }), ev = omen(b, TAKE); if (toolNow(b) === tool) return { b, ev }; }
  return assert.fail(tool);
}
function plate(o = {}) { const b = battle('giant', o), g = body14b(b); g.hp = Math.floor(g.maxHp * 0.7); const ev = omen(b, COVER); return { b, g, ev }; }
const full = (b) => { for (const a of b.allies) Object.assign(a, { hp: a.maxHp, alive: true, status: {}, defending: false }); };

test('名前の 約束: 戦い・出現表・Lv・曲。どちらも にげられない・しくみの ある ボス', () => {
  assert.deepEqual(C14B_BATTLE, { goose: 'c14b_goose', giant: 'c14b_giant' });
  assert.deepEqual(C14B_TABLE, { stalk: 't14b_stalk', house: 't14b_house' });
  assert.deepEqual(C14B_LV, { stalk: 149, house: 150, goose: 150, giant: 151 });
  assert.equal(C14B_TRACKS.giant, 'c14b_giant');
  for (const k of ['goose', 'giant']) {
    const id = C14B_BATTLE[k], e = FIXED_ENCOUNTERS[id];
    assert.ok(e === FIXED_C14B[id] && e.boss && e.canFlee === false && ch14Ready(k) && isPart3(id) && /^c14b_/.test(e.bg), id);
    const b = battle(k);
    assert.ok(b.mechBoss && b.tellAll && b.c9songOn && c14bTell(b), k);
  }
  assert.deepEqual([MONSTERS[C14B_GOOSE].name, MONSTERS[C14B_GIANT].name], ['金の卵の大ガチョウ', 'ドン・ガリガン']);
});

test('ふつうの 魔物 6しゅ: 名前・Lv・どれも 仲間に なる・自分だけの 技 2つ（ほかの 魔物は 覚えない）・覚え方は 6つとも ちがう 形・出現表', () => {
  assert.deepEqual(C14B_MINIONS.map((k) => MONSTERS[k].name), ['はじけマメ', 'のびのびヅル', '葉っぱかじり', 'ポットばあや', 'ふかふかザブ', 'ボンボンじいや']);
  const shapes = new Set(), lens = new Set(), races = new Set();
  for (const sp of C14B_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp];
    assert.ok(m.region === 7 && m.lv === (C14B_STALK_MON.includes(sp) ? 149 : 150) && !m.boss && m.hp > 0 && m.exp > 0 && m.gold > 0 && m.name.length <= 8, sp);
    assert.ok(f && f === FRIENDS_C14B[sp] && MONSTER_RANKS[sp], sp);
    assert.ok(MAT_DROPS[sp] && ITEMS[C14B_MAT_DROPS[sp][0]]?.type === 'mat', sp);
    const own = f.learn.filter(([, id]) => /^m14_/.test(id));
    assert.equal(own.length, 2, `${sp}: 自分だけの 技`);
    for (const [, id] of own) {
      assert.ok(ABILITIES[id] === C14B_ABILITIES[id] && skDef(id) && m5Def(id) && M5_STAR[id][0] === sp, id);
      for (const [o, g] of Object.entries(MONSTER_FRIENDS)) if (o !== sp) assert.ok(!(g.learn || []).some(([, x]) => x === id), `${o} も ${id}`);
    }
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp} ${id}`);
    shapes.add(f.learn.map(([l]) => l).join(','));
    lens.add(f.learn.length);
    races.add(m.race);
  }
  assert.ok(shapes.size === 6 && lens.size >= 3, '覚える レベルの ならびも 数も そろって いない');
  assert.ok(races.size >= 4);
  for (const [z, t] of Object.entries(ENCOUNTERS_C14B)) {
    assert.equal(ENCOUNTER_TABLES[z], t);
    assert.ok(ZONE_BG[z]);
    for (const e of t) for (const [sp] of e.group) assert.equal(MONSTERS[sp].lv, z === 't14b_stalk' ? 149 : 150, sp);
  }
  assert.deepEqual([...new Set(Object.values(ENCOUNTERS_C14B).flat().flatMap((e) => e.group.map((g) => g[0])))].sort(), [...C14B_MINIONS].sort());
  assert.equal(Object.keys(MONSTERS_C14B).length, 8);
  for (const sp of [C14B_EGG, C14B_GOSLING]) assert.ok(MONSTERS[sp] && !Object.keys(MONSTERS).includes(sp), '卵と ひなは 数えない');
  assert.ok(!sdMonsterPool().some((sp) => /^c14b/.test(sp)), 'ひみつのダンジョンの 魔物は 前の まま');
});

test('大ガチョウ: おしりを ふる（攻撃 しない）→ 卵。全体の 技では われず、ねらうと 1回で われる。4つの 番で ひなに なる', () => {
  const b = battle('goose'), hp = b.allies.map((a) => a.hp);
  const e1 = omen(b, SHAKE);
  assert.ok(e1.c14bShake && e1.atbAfter < 0 && c14bTell(b) === 'shake' && c14bPub(body14b(b)).shake14 === 1);
  assert.match(lines(e1), /おしりを、ふりはじめた/);
  assert.deepEqual(b.allies.map((a) => a.hp), hp, '前ぶれは 攻撃 しない');
  assert.equal(turn(b), LAY);
  const e2 = use(b, LAY), [egg] = eggsUp(b);
  assert.ok(egg && e2.c14bLay.egg === egg.id && c14bPub(egg).egg14 === 4 && egg.maxHp === 1);
  // 全体・グループの 的に 入らない
  const all = Object.values(ABILITIES).find((a) => a.target === 'enemies');
  assert.ok(!b.targetsFor(b.allies[0], all, null).some((t) => t.id === egg.id), '全体の 技は 当たらない');
  // ねらえば われる（本物の 1回の 攻撃で）
  const run = ev0();
  b.perform(b.allies[0], { type: 'attack', target: egg.id }, run);
  if (egg.alive) b.damage(b.allies[0], egg, 1, run, {}); // 外れた 時
  assert.ok(!egg.alive);
  // 4つの 番で かえる → さわぐ（小さい ダメージ・はりきる）→ 4回で ねむる
  lay(b);
  const e = eggsUp(b)[0];
  let ev;
  for (let i = 0; i < 4; i++) { ev = ev0(); turn(b, body14b(b), ev); }
  assert.ok(ev.c14bHatch && e.species === C14B_GOSLING && c14bPub(e).chick14 === 1);
  assert.match(lines(ev), /金のひながかえった/);
  full(b);
  use(b, PIYO, e);
  assert.ok(b.allies.every((a) => a.hp / a.maxHp > 0.8 && a.hp < a.maxHp) && body14b(b).buffs.atk, 'ひなの 声は 小さい');
  for (let i = 0; i < 3; i++) { full(b); use(b, PIYO, e); }
  assert.ok(!e.alive && chicksUp(b).length === 0, 'つかれて ねむる');
});

test('卵は 3つまで・わらずに 勝つと、かえって いない 卵の 数だけ 金の卵を もらえる。大ガチョウも ガリガンも たおさない', () => {
  const b = battle('goose');
  for (let i = 0; i < 9 && eggsUp(b).length < 2; i++) { lay(b); for (const e of eggsUp(b)) e.hatch14 = 9; }
  const g = body14b(b), ev = { ...ev0(), t: 'act' }, n = eggsUp(b).length;
  assert.equal(n, 2);
  assert.equal(c14bDamage(b, b.allies[0], g, g.hp + 500, {}, ev), g.hp - 1);
  assert.match(lines(ev), /座りこんだ/);
  assert.deepEqual(b.prizes, [GOLD_EGG, GOLD_EGG]);
  assert.ok(b.pendingEnd?.outcome === 'win' && b.killed.includes(C14B_GOOSE) && ev.c14bDown.n === 2 && !eggsUp(b).length && !c14bTell(b));
  const w = battle('goose');
  for (let i = 0; i < 40; i++) { const t = turn(w); if (t) use(w, t); for (const e of eggsUp(w)) e.hatch14 = 9; assert.ok(eggsUp(w).length <= 3); }
  assert.equal(eggsUp(w).length, 3);
  const { b: k, g: big } = plate();
  k.c14b.cover = 0;
  const e2 = { ...ev0(), t: 'act' };
  c14bDamage(k, k.allies[0], big, big.hp + 9, {}, e2);
  assert.ok(k.pendingEnd?.outcome === 'win' && /大皿をそっとなでた/.test(lines(e2)) && !k.prizes?.length);
});

test('ガリガン: 手に取った 物と そなえ方が 文に 出る・続けて 同じ 物は 取らない・物ごとの 絵', () => {
  const b = battle();
  let last = null;
  const seen = new Set();
  for (let i = 0; i < 14; i++) {
    const ev = omen(b, TAKE), k = toolNow(b);
    assert.ok(C14B_TOOLS.includes(k) && k !== last, `${last} → ${k}`);
    last = k;
    seen.add(k);
    assert.ok(lines(ev).includes(TOOLS[k].line) && lines(ev).includes(TOOLS[k].aim) && ev.atbAfter < 0);
    assert.ok(ev.fxAs === `m14d_take_${k}` && foeDef(ev.fxAs, false));
    if (k === 'saji') assert.ok(lines(ev).includes(b.get(b.c14b.who).name), '名前が 出る');
    assert.equal(turn(b), TAKE_ACT[k]);
    use(b, TAKE_ACT[k]);
    assert.equal(toolNow(b), null);
    full(b);
  }
  assert.equal(seen.size, 3);
});

test('なべは 守った 人が 小さい ダメージ・さじは 名前の 人だけに 来る・まめは 何回も', () => {
  {
    const { b } = hold('nabe'), hp = b.allies.map((a) => a.hp);
    b.allies[0].defending = true;
    const ev = use(b, TAKE_ACT.nabe), lost = b.allies.map((a, i) => (hp[i] - a.hp) / a.maxHp);
    assert.ok(lost[0] < Math.max(...lost.slice(1)) * 0.5 && Math.max(...lost) > 0.4, lost.join(' '));
    assert.deepEqual(ev.c14bDo.kept, [b.allies[0].id]);
  }
  {
    const { b } = hold('saji'), who = b.c14b.who, hp = b.allies.map((a) => a.hp);
    use(b, TAKE_ACT.saji);
    b.allies.forEach((a, i) => assert.equal(a.hp < hp[i], a.id === who, a.name));
    const o = hold('saji').b, w = o.get(o.c14b.who), h0 = w.hp;
    w.defending = true;
    use(o, TAKE_ACT.saji);
    assert.ok((h0 - w.hp) / w.maxHp < 0.45 && w.alive, '守れば たおれない');
  }
  {
    const { b } = hold('mame'), ev = use(b, TAKE_ACT.mame);
    assert.equal(ev.c14bDo.n, 7);
    assert.ok(ev.fx.targets.length >= 2);
  }
});

test('大皿: かばって いる 間に なぐると しかられる（行動は 出ない・MP は へらない・HP 1 は のこる）。かばう 前に えらんだ 行動は 手を 止める だけ', () => {
  const { b, g, ev } = plate();
  assert.ok(covering(b) && c14bTell(b) === 'plate' && c14bPub(g).cover14 === 1);
  assert.match(lines(ev), /割れたら、どうする/);
  assert.match(lines(ev), /攻撃をやめて/);
  const a = b.allies[0], hp = g.hp, mp = a.mp;
  const spell = Object.keys(ABILITIES).find((id) => ABILITIES[id].target === 'enemies' && ABILITIES[id].mp > 0);
  const e1 = ev0();
  b.perform(a, { type: 'ability', id: spell }, e1);
  assert.ok(e1.c14bScold && e1.fxAs === 'm14d_scold' && foeDef('m14d_scold', false) && a.hp < a.maxHp && a.mp === mp && g.hp === hp, 'しかられた');
  assert.match(lines(e1), /こらーーっ/);
  a.hp = 1;
  scoldBlock(b, a, { type: 'attack', target: g.id }, ev0());
  assert.ok(a.hp === 1 && a.alive, 'HP 1 は のこる');
  for (const cmd of [{ type: 'defend' }, { type: 'item', id: 'herb', target: a.id }, null]) assert.equal(scoldBlock(b, a, cmd, ev0()), false);
  // 前から えらんで いた
  const o = battle(), og = body14b(o);
  og.hp = Math.floor(og.maxHp * 0.7);
  o.queue.push({ id: o.allies[1].id, cmd: { type: 'attack', target: og.id } });
  omen(o, COVER);
  const e2 = ev0(), h = o.allies[1].hp;
  assert.ok(scoldBlock(o, o.allies[1], { type: 'attack', target: og.id }, e2) && e2.c14bStop && o.allies[1].hp === h && o.c14b.clean);
  assert.ok(scoldBlock(o, o.allies[1], { type: 'attack', target: og.id }, ev0()) && o.allies[1].hp < h, '2回目は しかられる');
});

test('大皿: ガリガンは 2つの 番だけ かばう（攻撃 しない・曲が しずかに なる plateGuard）→ 待てたら すきだらけ（ダメージ 1.3倍）・しかられたら ならない', () => {
  assert.equal(c14bPub(body14b(battle())).plateGuard, false);
  for (const wait of [true, false]) {
    const { b, g } = plate(), hp = b.allies.map((a) => a.hp);
    if (!wait) { scoldBlock(b, b.allies[0], { type: 'attack', target: g.id }, ev0()); b.allies[0].hp = hp[0]; }
    assert.ok(c14bPub(g).plateGuard);
    assert.equal(turn(b), POLISH);
    use(b, POLISH);
    assert.ok(covering(b) && c14bPub(g).cover14 === 2 && c14bPub(g).plateGuard);
    assert.equal(turn(b), PUT);
    const ev = use(b, PUT);
    assert.deepEqual(b.allies.map((a) => a.hp), hp, 'かばって いる 間は 攻撃 しない');
    assert.ok(!covering(b) && ev.upd.includes(g) && c14bPub(g).plateGuard === false, '終わったら 外す（false を おくる）');
    assert.ok(ev.c14bPut.relax === wait && c14bPub(g).relax14 === (wait ? 1 : 0));
    assert.equal(c14bDamage(b, b.allies[0], g, 100, {}, ev0()), wait ? 130 : 100);
    turn(b);
    assert.equal(c14bDamage(b, b.allies[0], g, 100, {}, ev0()), 100, 'つぎの 番まで');
  }
});

test('オート: 大皿の 間は、どの 作戦でも 敵を ねらわない（しかられない）・なべは 守る・さじは 名前の 人だけ 守る', () => {
  for (const tactics of ['aggressive', 'balanced', 'heal', 'save', 'support', 'no_mp']) {
    for (const kinds of [FOUR, ['player', 'npc', 'npc', 'npc']]) {
      const { b } = plate({ tactics, kinds });
      for (const low of [1, 0.4]) for (const a of b.allies) {
        a.hp = Math.max(1, Math.floor(a.maxHp * low));
        for (let i = 0; i < 6; i++) { const c = decideAlly(b, a); assert.ok(c && !aimsAtFoes(c), `${tactics} ${a.name} ${JSON.stringify(c)}`); }
      }
    }
  }
  assert.deepEqual(plateSafe(plate().b, { type: 'attack', target: 'x' }), { type: 'defend' });
  const atk = (b) => () => ({ type: 'attack', target: body14b(b).id });
  const n = hold('nabe').b;
  for (const a of n.allies) assert.equal(c14bPlan(n, a, atk(n)).type, 'defend');
  const s = hold('saji').b;
  for (const a of s.allies) assert.equal(c14bPlan(s, a, atk(s)).type, a.id === s.c14b.who ? 'defend' : 'attack');
  assert.equal(c14bPlan({}, n.allies[0], atk(n)), undefined, 'ほかの 戦いは かわらない');
});

test('オート: 完全オートの 戦いを さいごまで 流しても、1回も しかられない', { timeout: 300000 }, () => {
  for (const party of ['p4', 'k1npc', 'k1fam']) for (let i = 0; i < 2; i++) {
    const r = ch14Run('giant', LV9.giant, 'auto', 500 + i * 31, { party });
    assert.ok(r.dCover > 0, `${party}: 大皿を かばった`);
    assert.equal(r.dScold, 0, party);
  }
});

test('オート: ひなは だれか 1人が 追いはらう。自分で えらぶ 人が いる 時、自動の 仲間は 卵を かってに わらない', () => {
  const b = battle('goose', { auto: false, kinds: ['player', 'npc', 'npc', 'npc'] });
  lay(b);
  eggsUp(b)[0].hatch14 = 1;
  const atk = () => ({ type: 'attack', target: eggsUp(b)[0]?.id || body14b(b).id });
  for (const a of b.allies.slice(1)) assert.equal(c14bPlan(b, a, atk).target, body14b(b).id, '卵を ねらわない');
  turn(b);
  const chick = chicksUp(b)[0];
  assert.equal(breakTarget(b).id, chick.id);
  assert.equal(c14bPlan(b, b.allies[1], atk).target, chick.id);
  b.queue.push({ id: b.allies[1].id, cmd: { type: 'attack', target: chick.id } });
  assert.equal(c14bPlan(b, b.allies[2], () => ({ type: 'attack', target: body14b(b).id })).target, body14b(b).id, '1人で たりる');
});

test('人数で 合わせる・強さ: 物さしの 4人（店の 品）で 半分ちかく〜・完全オートでも 勝てる・9分 いない', { timeout: 900000 }, () => {
  const P = (n) => Array.from({ length: n }, () => ({ kind: 'player' }));
  for (const [k, sp] of [['goose', C14B_GOOSE], ['giant', C14B_GIANT]]) {
    const m = MONSTERS[sp];
    assert.ok(dmgKFor(m.dmgK, P(1)) < dmgKFor(m.dmgK, P(4)) && dmgKFor(m.dmgK, P(2)) < dmgKFor(m.dmgK, P(4)) && dmgKFor(m.spdK, P(1)) < 1, sp);
    const hp = (n) => body14b(battle(k, { kinds: Array(n).fill('player') })).maxHp;
    assert.ok(hp(1) < hp(2) && hp(2) < hp(3) && hp(3) < hp(4) && hp(5) > hp(4), [1, 2, 3, 4, 5].map(hp).join(' '));
    for (const [mode, n, need] of [['know', 10, 4], ['auto', 6, 2]]) {
      const res = Array.from({ length: n }, (_, i) => ch14Run(k, LV9[k], mode, 9090 + i * 7919, { party: 'p4' }));
      const wins = res.filter((r) => r.outcome === 'win'), avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
      assert.ok(wins.length >= need, `${k} ${mode}: ${wins.length}/${n}`);
      assert.ok(avg >= 120 && avg <= 540, `${k} ${mode}: 平均 ${Math.round(avg)}秒`);
    }
  }
});

test('1回の 攻撃は 上限の 中（いちばん 少ない 最大HP の 4わり6分 まで。前ぶれの ある 技は べつ）', () => {
  for (const key of ['goose', 'giant']) {
    for (const { id } of MONSTERS[CH14_IDS[key]].actions) {
      const eff = [ABILITIES[id].effect].flatMap((e) => e.parts || [e])[0];
      if (eff.type !== 'phys') continue;
      let sum = 0;
      for (let s = 0; s < 30; s++) {
        const b = battle(key, { seed: 100 + s }), t = b.allies.reduce((x, y) => (x.maxHp <= y.maxHp ? x : y)), hp = t.hp;
        b.physHit(body14b(b), t, { mult: eff.mult, crit: false, acc: 99 }, ev0(), 'phys');
        sum += (hp - t.hp) / t.maxHp;
      }
      assert.ok(sum / 30 <= 0.46, `${id}: ${Math.round((sum / 30) * 100)}%`);
    }
  }
});

test('店の 品「豆の木の」6こ: ★1。祭りの 品 8こ: 強くない・見た目。素材 2つ。ボスは 装備を 落とさない', () => {
  assert.deepEqual([C14B_SHOP_WEAPONS.length, C14B_SHOP_ARMOR.length, C14B_FEST.length], [4, 2, 8]);
  for (const id of [...C14B_SHOP_WEAPONS, ...C14B_SHOP_ARMOR]) {
    const it = ITEMS[id];
    assert.ok(it?.rank === 10 && it.rarity === 0 && it.name.startsWith('豆の木の') && it.price >= 64000 && it.price <= 72000 && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id), id);
  }
  for (const id of C14B_FEST) {
    const it = ITEMS[id], shop = ITEMS[C14B_SHOP_WEAPONS[0]];
    assert.ok(it?.rank === 5 && !(it.price > 0) && it.src === 'c14bf' && ITEM_KANA[id] && it.name.length <= 10, id);
    assert.ok((it.atk || 0) < shop.atk / 3 && (it.def || 0) < ITEMS[C14B_SHOP_ARMOR[0]].def / 3, `${id}: 強くない`);
  }
  assert.ok(ITEMS[GOLD_EGG]?.type === 'mat' && ITEMS[GOLD_EGG].sell >= 5000 && ITEMS[BIG_BUTTON]?.type === 'mat' && FX_BY_MAT[GOLD_EGG] && FX_BY_MAT[BIG_BUTTON]);
  for (const sp of [C14B_GOOSE, C14B_GIANT]) {
    assert.equal(MONSTERS[sp].drops.medal, C14B_MEDAL[sp]);
    for (const d of monsterDrops(sp)) assert.ok(['mat', 'use', 'heal'].includes(ITEMS[d.item].type), d.item);
  }
});

test('絵で 選ぶ 画面: 店の 品と 祭りの 品 ぜんぶに、名前どおりの 絵の 行が ある・札の 絵が かける・ぜんぶ ちがう 絵', () => {
  const seen = new Set();
  for (const [id, it] of Object.entries(ITEMS_C14B)) {
    if (it.type === 'mat') continue;
    const row = it.type === 'acc' ? ACC : it.type === 'armor' ? ARMOR : it.type === 'head' ? HEAD : MARKS;
    assert.ok(row.has(id), `${id} の 行`);
    const im = paintGear(id, 72);
    let n = 0;
    for (let i = 3; i < im.rgba.length; i += 4) if (im.rgba[i]) n++;
    assert.ok(n > 400, `${id} ${n}`);
    seen.add(Buffer.from(im.rgba).toString('base64'));
  }
  assert.equal(seen.size, 14);
});

test('負けた 時の ヒント・がめんの しるし（札と 大きな 知らせ）・F班の 音', () => {
  for (const id of Object.values(C14B_BATTLE)) {
    assert.deepEqual(BOSS_HINTS[id], C14B_BOSS_HINTS[id]);
    assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id], id);
  }
  const mark = (b, c) => c14bMark({ species: c.species, alive: true, ...c14bPub(c) }, (id) => b.get(id)?.name);
  const sfx = [];
  const said = (b, ev) => { const out = []; c14bPresent({ game: { audio: { sfx: (id) => sfx.push(id) } }, banner: (t) => out.push(t), c: new Map(b.allies.map((a) => [a.id, a])), shake() {} }, ev); for (const t of out) assert.ok(t.length <= 16, t); return out; };
  const b = battle('goose');
  assert.equal(mark(b, body14b(b)), null);
  assert.equal(said(b, omen(b, SHAKE)).length, 1);
  assert.match(mark(b, body14b(b)).text, /卵を産むぞ/);
  turn(b);
  assert.match(said(b, use(b, LAY))[0], /わる？とっておく？/);
  assert.equal(mark(b, eggsUp(b)[0]).text, 'あと4');
  said(b, { c14bHatch: {} });
  said(b, { ability: 'm14d_stomp' });
  assert.deepEqual(sfx.slice(-2), ['c14b_hatch', 'c14b_stomp']);
  for (const k of C14B_TOOLS) {
    const { b: t, ev } = hold(k), m = mark(t, body14b(t));
    assert.ok(PROPS[m.art] && m.text.startsWith(TOOLS[k].name) && said(t, ev)[0].startsWith(TOOLS[k].name), k);
    if (k === 'saji') assert.ok(m.text.includes(t.get(t.c14b.who).name));
  }
  const { b: p, g, ev } = plate();
  assert.match(mark(p, g).text, /なぐるな/);
  assert.match(said(p, ev)[0], /なぐるな/);
  const e2 = ev0();
  scoldBlock(p, p.allies[0], { type: 'attack', target: g.id }, e2);
  assert.match(said(p, e2)[0], /しかられた/);
});

test('技の 絵: 6しゅの 技 12・大ガチョウ・ガリガンの 技 ぜんぶに 主役が ある・小物と 景色が そろう', () => {
  for (const id of Object.keys(C14B_ABILITIES)) if (id !== TAKE && id !== 'm14o_egg') assert.ok(m5Def(id), id);
  for (const id of m5Ids()) {
    assert.ok(M5_STAR[id] && MONSTERS[M5_STAR[id][0]], id);
    const d = m5Def(id);
    assert.ok(BG[d.row.bg], id);
    assert.ok(d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 670, id);
  }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m5.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m[45][a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  // 絵が まだ ない 魔物も、大きさが 数に なる（C班の 絵が 来る までも こわれない）
  for (const sp of [...Object.keys(MONSTERS_C14B), C14B_EGG, C14B_GOSLING, 'no_such_monster']) assert.ok(monsterBox(sp).every(Number.isFinite), sp);
});

test('文字: B班の ファイルは 漢字の 決まりが 0・後の 幕の 人の ことを 書かない', () => {
  const dir = '../public/js/';
  const files = ['shared/maps/c14b-flags.js', 'shared/data/monsters-c14b.js', 'shared/data/abilities-c14b.js', 'shared/data/encounters-c14b.js', 'shared/data/companions-c14b.js', 'shared/data/items-c14b.js', 'shared/data/boss-hints-c14b.js', 'shared/battle-c14b.js', 'client/battle-c14b.js', 'client/render/skfx-m5.js', 'client/render/skfx-m5-props.js'];
  for (const f of files) {
    const url = new URL(dir + f, import.meta.url), res = checkFile(url.pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
    assert.ok(!/オワン|カイ「|カイは/.test(readFileSync(url, 'utf8')), f);
  }
});
