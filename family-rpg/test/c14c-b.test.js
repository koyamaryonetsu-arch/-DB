// 第4部 第3章 第3幕「四つのほしがり」B班（戦い）の テスト（docs/plan-part4.md の 18-2・さいごの「実装メモ（第3章 第3幕 B班）」）
// ・名前の 約束・魔物 4しゅ・ほしがり 4たいの しかけ（1つずつ）と 返し方・火も 光も 持たない 人・オート・ほかの 国からの いい事・強さ・ヒント・絵・しるし・文字
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { TERU } from '../public/js/shared/data/abilities-c9b.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { monsterDrops, MAT_DROPS } from '../public/js/shared/data/loot.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { sdMonsterPool } from '../public/js/shared/data/secret.js';
import { C14C, C14C_BATTLE, C14C_TABLE, C14C_LV, C14C_BOSS_LV, C14C_LANDS } from '../public/js/shared/maps/c14c-flags.js';
import { MONSTERS_C14C, C14C_MINIONS, C14C_BOSSES, C14C_KIND } from '../public/js/shared/data/monsters-c14c.js';
import { C14C_ABILITIES, TELL, BAD, CALM } from '../public/js/shared/data/abilities-c14c.js';
import { FIXED_C14C, ENCOUNTERS_C14C } from '../public/js/shared/data/encounters-c14c.js';
import { asking, body14c, c14cAfter, c14cBoon, c14cDamage, c14cEffect, c14cPub, c14cTell, c14cTurnStart, PLAYS } from '../public/js/shared/battle-c14c.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH14_IDS, CH14_LV, CH14_FLAGS, CH14C_KEYS, ch14Ready, ch14Run } from '../tools/sim-ch14.mjs';
import { m6Def, m6Ids, M6_STAR } from '../public/js/client/render/skfx-m6.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { c14cMark, c14cPresent } from '../public/js/client/battle-c14c.js';
import { checkFile } from '../tools/kanji-check.mjs';

const KEY = { look: 'hw', hide: 'hb', dark: 'hl', blame: 'hf' };
const FLAGS = ['c9_child', 'c9_act1', 'c9_song1', ...CH14_FLAGS];
const FOUR = ['player', 'player', 'player', 'player'];
function battle(kind, { kinds = FOUR, seed = 3, auto = true, tactics = 'balanced', flags = [] } = {}) {
  const key = KEY[kind], four = ch9Party(key, CH14_LV[key], true), on = new Set([...FLAGS, ...flags]);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto, tactics }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [CH14_IDS[key]], hooks: { leaderFlag: (f) => on.has(f) } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b, ev = ev0()) => { const c = body14c(b); c.telegraph = null; c14cTurnStart(b, c, ev, false); return c.telegraph; };
const use = (b, id) => { const c = body14c(b), ev = ev0(); c.telegraph = null; c14cEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
function ask(kind, o) {
  const b = battle(kind, o);
  for (let i = 0; i < 9; i++) if (turn(b) === TELL[kind]) return { b, ev: use(b, TELL[kind]), g: body14c(b) };
  return assert.fail(kind);
}
const did = (b, c, cmd, ev = ev0()) => { c14cAfter(b, c, ev, cmd); return ev; };
const find = (f) => Object.keys(ABILITIES).find((id) => f(ABILITIES[id]));

test('名前の 約束: 戦い・出現表・Lv。にげられない・しくみの ある ボス。しかけは 4たいで ちがう', () => {
  assert.deepEqual(Object.values(C14C_BATTLE), ['c14c_hw', 'c14c_hb', 'c14c_hl', 'c14c_hf']);
  assert.deepEqual(C14C_BOSSES.map((id) => MONSTERS[id].name), ['水がめのほしがり', '荷車のほしがり', 'ランプのほしがり', '風車のほしがり']);
  assert.equal(new Set(Object.values(C14C_KIND)).size, 4);
  for (const k of C14C_LANDS) {
    const id = C14C_BATTLE[k], e = FIXED_ENCOUNTERS[id];
    assert.ok(e === FIXED_C14C[id] && e.boss && e.canFlee === false && e.bg === `c14c_${k}` && MONSTERS[id].lv === C14C_BOSS_LV[k], id);
    assert.equal(MONSTERS[id].c14c.kind, C14C_KIND[id]);
  }
  for (const k of CH14C_KEYS) assert.ok(ch14Ready(k));
  for (const k of Object.keys(KEY)) { const b = battle(k); assert.ok(b.mechBoss && b.tellAll && c14cTell(b) === 'hoshi', k); }
});

test('魔物 4しゅ: 国ごとに 1しゅ・仲間に なる・自分だけの 技 2つ（ほかの 魔物は 覚えない）・覚え方は みんな ちがう・まぜ配合', () => {
  assert.deepEqual(C14C_MINIONS.map((k) => MONSTERS[k].name), ['そこぬけバケツ', 'カチコチパン', 'ねぼけランタン', 'いとぎれダコ']);
  const shapes = new Set(), lens = new Set();
  C14C_LANDS.forEach((k) => {
    const sp = `c14c_m_${k}`, m = MONSTERS[sp], f = MONSTER_FRIENDS[sp];
    assert.ok(m.region === 7 && m.lv === C14C_LV[k] && !m.boss && m.exp > 0 && m.name.length <= 8 && f && f.mix.length && MONSTER_RANKS[sp], sp);
    assert.ok(ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3);
    const own = f.learn.filter(([, id]) => /^m14_/.test(id));
    assert.equal(own.length, 2);
    for (const [, id] of own) {
      assert.ok(ABILITIES[id] === C14C_ABILITIES[id] && skDef(id) && M6_STAR[id][0] === sp, id);
      for (const [o, g] of Object.entries(MONSTER_FRIENDS)) if (o !== sp) assert.ok(!(g.learn || []).some(([, x]) => x === id), `${o} も ${id}`);
    }
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp} ${id}`);
    shapes.add(f.learn.map(([l]) => l).join());
    lens.add(f.learn.length);
    assert.equal(ENCOUNTER_TABLES[C14C_TABLE[k]], ENCOUNTERS_C14C[C14C_TABLE[k]]);
    assert.equal(ZONE_BG[C14C_TABLE[k]], `c14c_${k}`);
    for (const e of ENCOUNTER_TABLES[C14C_TABLE[k]]) assert.ok(e.group.every(([x]) => x === sp));
  });
  assert.ok(shapes.size === 4 && lens.size >= 3);
  assert.equal(Object.keys(MONSTERS_C14C).length, 8);
  assert.ok(!sdMonsterPool().some((sp) => /^c14c/.test(sp)), 'ひみつのダンジョンの 魔物は 前の まま');
});

test('4たい とも: 前ぶれは 攻撃 しない・返し方が 文に 出る → うまく 返すと 攻撃が 来ない・すきだらけ → つぎの 番で もどる', () => {
  const good = {
    look: (b) => did(b, b.allies[2], { type: 'defend' }),
    hide: (b) => did(b, b.allies[0], { type: 'ability', id: find((a) => a.target === 'enemies' && a.effect.type === 'magic') }),
    dark: (b) => did(b, b.allies[1], { type: 'ability', id: find((a) => a.target === 'enemy' && a.effect.type === 'magic' && a.effect.element === 'fire') }),
    blame: (b) => did(b, b.get(b.c14c.who), { type: 'defend' }),
  };
  for (const k of Object.keys(KEY)) {
    const { b, ev, g } = ask(k), hp = b.allies.map((a) => a.hp);
    assert.ok(asking(b) === k && ev.atbAfter < 0 && ev.c14cTell.kind === k && c14cPub(g).ask14c === 1, k);
    assert.ok(lines(ev).includes('（') && ev.lines.length >= 2 && !/\{[nwk]\}/.test(lines(ev)), lines(ev));
    if (k === 'blame') assert.ok(lines(ev).includes(b.get(b.c14c.who).name));
    // 関係ない 行動では 返せない
    did(b, b.allies.find((a) => a.id !== b.c14c.who), { type: 'item', id: 'herb' });
    assert.equal(asking(b), k);
    const e2 = good[k](b);
    assert.ok(e2.c14cOk && !asking(b) && c14cPub(g).ok14c && /すきだらけ/.test(lines(e2)), k);
    assert.equal(c14cDamage(b, b.allies[0], g, 100, {}, ev0()), 135);
    assert.equal(turn(b), CALM, k);
    const e3 = use(b, CALM);
    assert.deepEqual(b.allies.map((a) => a.hp), hp, `${k}: 攻撃が 来ない`);
    assert.ok(e3.fxAs === `${CALM}_${k}` && foeDef(e3.fxAs, false) && c14cPub(g).relax14c);
    turn(b);
    assert.equal(c14cDamage(b, b.allies[0], g, 100, {}, ev0()), 100, 'つぎの 番まで');
  }
});

test('返せないと 大きい 攻撃（守って いた 人は 小さい）。風車は 指さされた 人に 大きく・まわりには 少し。1人も たおれきらない 強さ', () => {
  for (const k of Object.keys(KEY)) {
    const { b } = ask(k), hp = b.allies.map((a) => a.hp), who = b.c14c.who;
    if (k !== 'look') b.allies[k === 'blame' ? b.allies.findIndex((a) => a.id !== who) : 0].defending = true;
    assert.equal(turn(b), BAD[k]);
    const ev = use(b, BAD[k]), lost = b.allies.map((a, i) => (hp[i] - a.hp) / a.maxHp);
    assert.ok(ev.c14cBad && lost.every((v) => v > 0) && !asking(b), k);
    if (k === 'blame') { const i = b.allies.findIndex((a) => a.id === who); assert.equal(Math.max(...lost), lost[i]); assert.ok(lost.filter((_, j) => j !== i).every((v) => v < lost[i] * 0.6), lost.join(' ')); } else {
      assert.ok(Math.max(...lost) < 0.85, `${k} ${lost.join(' ')}`);
      if (k !== 'look') assert.ok(lost[0] < Math.max(...lost) * 0.7, k);
    }
  }
});

test('荷車: 1体を ねらう 攻撃は あまり きかないが、3回（2人までは 2回）で 出て くる', () => {
  for (const [kinds, n] of [[FOUR, 3], [['player'], 2]]) {
    const { b, g } = ask('hide', { kinds });
    b.lastCmd = { type: 'attack', target: g.id };
    assert.ok(c14cDamage(b, b.allies[0], g, 100, {}, ev0()) < 50);
    for (let i = 1; i <= n; i++) {
      const ev = did(b, b.allies[0], { type: 'attack', target: g.id }, { ...ev0(), results: [{ id: g.id, dmg: 5 }] });
      assert.equal(!!ev.c14cOk, i === n);
      if (i < n) assert.ok(ev.c14cKnock.left === n - i && lines(ev).includes(`あと${n - i}回`));
    }
  }
});

test('ランプ: 火も 光も 持って いない 1人でも 返せる（スピカの「照らす」が 前ぶれの たびに たまる）。何も しなくても 明るさは もどる', () => {
  const b = battle('dark', { kinds: ['player'] }), a = b.allies[0];
  assert.ok(a.abilities.includes(TERU), 'スピカが いる');
  a.abilities = [TERU, 'attack'].filter((x) => ABILITIES[x]);
  for (let n = 0; n < 3; n++) {
    let ev;
    for (let i = 0; i < 9; i++) if (turn(b) === TELL.dark) { ev = use(b, TELL.dark); break; }
    assert.ok(/照らす/.test(lines(ev)) && b.c9sp.teru.charge === b.c9sp.teru.max, `${n + 1}回目`);
    const cmd = decideAlly(b, a);
    assert.equal(cmd.id, TERU, 'オートも 照らす');
    const e2 = ev0();
    b.lastCmd = cmd;
    b.perform(a, cmd, e2);
    c14cAfter(b, a, e2, cmd);
    assert.ok(e2.c14cOk, '明るく なった');
    turn(b);
    use(b, CALM);
    a.hp = a.maxHp;
  }
  const o = ask('dark').b;
  turn(o);
  assert.match(lines(use(o, BAD.dark)), /明るさが、もどってきた/);
  assert.equal(asking(o), null);
});

test('オート: どの 作戦でも・どの 人数でも、4つとも 正しく 返す（完全オートの 戦いを さいごまで 流して、ほとんど しくじらない）', { timeout: 600000 }, () => {
  for (const k of Object.keys(KEY)) {
    for (const tactics of ['aggressive', 'balanced', 'heal', 'save', 'no_mp']) for (const kinds of [FOUR, ['player', 'npc', 'npc', 'npc'], ['player']]) {
      const { b, g } = ask(k, { tactics, kinds });
      const c = k === 'blame' ? b.get(b.c14c.who) : b.allies.at(-1), cmd = decideAlly(b, c);
      b.lastCmd = cmd;
      const e = did(b, c, cmd, { ...ev0(), results: [{ id: g.id, dmg: 5 }] });
      assert.ok(e.c14cOk || e.c14cKnock, `${k} ${tactics} ${JSON.stringify(cmd)}`);
      Object.assign(b.c14c, { ok: false, relax: false });
      // もう だれかが 返す 行動を えらんで いれば、ほかの 人は ふつうに 戦う
      if (k === 'look' && kinds.length > 1) { b.queue.push({ id: c.id, cmd }); assert.ok(b.allies.slice(0, 3).some((x) => decideAlly(b, x)?.type !== 'defend')); }
    }
    let asks = 0, oks = 0;
    for (const party of ['p4', 'k1npc', 'solo']) for (let i = 0; i < 2; i++) { const r = ch14Run(KEY[k], LV9[KEY[k]], 'auto', 700 + i * 31, { party }); asks += r.hAsk; oks += r.hOk; }
    assert.ok(oks >= asks * 0.85, `${k}: ${oks}/${asks}`);
  }
});

test('たおさない: HP 1 で 弱った すがた（勝ち・図鑑に 数える・ごほうびに 装備は ない）', () => {
  for (const k of Object.keys(KEY)) {
    const { b, g } = ask(k), ev = { ...ev0(), t: 'act' };
    b.lastCmd = { type: 'ability', id: find((a) => a.target === 'enemies') };
    assert.equal(c14cDamage(b, b.allies[0], g, g.hp + 900, {}, ev), g.hp - 1);
    assert.ok(b.pendingEnd?.outcome === 'win' && b.killed.includes(g.species) && ev.c14cDown && c14cPub(g).down14c && !c14cTell(b));
    assert.match(lines(ev), /ひざをついた/);
    for (const d of monsterDrops(g.species)) assert.ok(['mat', 'use', 'heal'].includes(ITEMS[d.item].type), d.item);
  }
});

test('ほかの 国から とどく いい事: 終わった 国の フラグ・戦いの とちゅう（c14cBoon）。どれも 1回・同じ 国は 2度 とどかない', () => {
  const b = battle('look', { flags: [C14C.bread, C14C.wind] });
  assert.ok(b.c14c.boon.bread && b.c14c.boon.wind && !b.c14c.boon.water && b.allies[0].speed > 1);
  assert.ok(c14cBoon(b, 'water') && !c14cBoon(b, 'water') && !c14cBoon(b, 'nowhere'));
  Object.assign(b.allies[1], { alive: false, hp: 0 });
  const e1 = ev0();
  turn(b, e1);
  assert.ok(b.allies[1].alive && e1.c14cGift.land === 'bread');
  b.allies[0].hp = 1;
  const e2 = ev0();
  turn(b, e2);
  assert.ok(b.allies[0].hp > b.allies[0].maxHp * 0.3 && e2.c14cGift.land === 'water');
  b.allies[0].hp = 1;
  turn(b);
  assert.equal(b.allies[0].hp, 1, '雨は 1回だけ');
  assert.equal(c14cBoon({}, 'water'), false, 'ほかの 戦いでは 何も しない');
  assert.ok(ask('blame', { flags: [C14C.lamp] }).ev.atbAfter < ask('blame').ev.atbAfter, '明かりの国: 長く 待って くれる');
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 7分 いない', { timeout: 900000 }, () => {
  for (const key of CH14C_KEYS) for (const [party, mode, n, need] of [['p4', 'know', 8, 5], ['p4', 'auto', 6, 4], ['solo', 'know', 6, 4]]) {
    const res = Array.from({ length: n }, (_, i) => ch14Run(key, LV9[key], mode, 9090 + i * 7919, { party }));
    const wins = res.filter((r) => r.outcome === 'win'), avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(wins.length >= need, `${key} ${party} ${mode}: ${wins.length}/${n}`);
    assert.ok(avg >= 100 && avg <= 420, `${key} ${party} ${mode}: 平均 ${Math.round(avg)}秒`);
  }
});

test('負けた 時の ヒント・がめんの しるし・技の 絵（主役・小物・景色が そろう）', () => {
  for (const id of Object.values(C14C_BATTLE)) assert.ok(BOSS_HINTS[id]?.length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id], id);
  const said = (b, ev) => { const out = []; c14cPresent({ game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(b.allies.map((a) => [a.id, a])), shake() {} }, ev); for (const t of out) assert.ok(t.length <= 16, t); return out; };
  for (const k of Object.keys(KEY)) {
    const { b, ev, g } = ask(k), mk = (o = {}) => c14cMark({ species: g.species, alive: true, ...c14cPub(g), ...o }, (id) => b.get(id)?.name);
    const m = mk();
    assert.ok(PROPS[m.art] && m.text.length <= 18 && !/\{/.test(m.text), k);
    if (k === 'blame') assert.ok(m.text.includes(b.get(b.c14c.who).name));
    assert.equal(said(b, ev).length, 1);
    assert.equal(mk({ down14c: 1 }), null);
    assert.match(mk({ ask14c: 0, relax14c: 1 }).text, /今だ、攻撃/);
    assert.ok(PLAYS[k].aim.length <= 44, 'みじかい ことば');
  }
  for (const id of Object.keys(C14C_ABILITIES)) if (id !== CALM) assert.ok(m6Def(id), id);
  for (const id of m6Ids()) {
    const d = m6Def(id);
    assert.ok(M6_STAR[id] && MONSTERS[M6_STAR[id][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 670, id);
  }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m6.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m6[a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
});

test('文字: B班の ファイルは 漢字の 決まりが 0・王の ひとことを 先に 言わない', () => {
  const dir = '../public/js/';
  for (const f of ['shared/maps/c14c-flags.js', ...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints'].map((k) => `shared/data/${k}-c14c.js`), 'shared/battle-c14c.js', 'client/battle-c14c.js', 'client/render/skfx-m6.js', 'client/render/skfx-m6-props.js']) {
    const url = new URL(dir + f, import.meta.url), res = checkFile(url.pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
    assert.ok(!/ごめんね|ごめんなさい|たすけて|助けて|はずかしかった|オワン|カイは/.test(readFileSync(url, 'utf8')), f);
  }
});
