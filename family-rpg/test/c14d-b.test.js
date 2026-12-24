// 第4部 第3章 第4幕「わけあう日」B班（戦いと 品）の テスト（docs/plan-part4.md の 19・さいごの「実装メモ（第3章 第4幕 B班）」）
// ・名前の 約束・魔物 4しゅ・大きなほしがり（大きく なる → 四つの 言葉 → わける）・オート・強さ・店の ランク 19・大事な 装備・乗り物・がめん・絵・文字
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { ITEMS, ITEM_KANA, PART3_LATE_ITEMS } from '../public/js/shared/data/items.js';
import { JOBS, ALL_JOBS } from '../public/js/shared/data/jobs.js';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { FIXED_ENCOUNTERS, ENCOUNTER_TABLES, ZONE_BG } from '../public/js/shared/data/encounters.js';
import { monsterDrops, MAT_DROPS } from '../public/js/shared/data/loot.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { MONSTER_RANKS } from '../public/js/shared/data/monster-ranks.js';
import { BOSS_HINTS, BOSS_HINT_WHO } from '../public/js/shared/data/boss-hints.js';
import { rarityOf, starsOf, rareWhereText } from '../public/js/shared/data/rare-loot.js';
import { maxPlus } from '../public/js/shared/data/forge.js';
import { ITEMS_R117_JOB5 } from '../public/js/shared/data/items-r117-job5.js';
import { ITEMS_C14A } from '../public/js/shared/data/items-c14a.js';
import { canEquip } from '../public/js/shared/stats.js';
import { C14D_BATTLE, C14D_TABLE, C14D_LV, C14D_BG, C14D_TRACKS, C14D_TREASURE, C14D_TREASURE_ID, C14D_VEHICLE } from '../public/js/shared/maps/c14d-flags.js';
import { MONSTERS_C14D, C14D_MINIONS, C14D_BIG } from '../public/js/shared/data/monsters-c14d.js';
import { C14D_ABILITIES, WORD, HUSH, CRY, QUIET, SHARE } from '../public/js/shared/data/abilities-c14d.js';
import { BAD } from '../public/js/shared/data/abilities-c14c.js';
import { FIXED_C14D } from '../public/js/shared/data/encounters-c14d.js';
import { C14D_SHOP_WEAPONS, C14D_SHOP_ARMOR, C14D_SHOP_ADD, ITEMS_C14D, ITEMS_C14D_WAKEAU } from '../public/js/shared/data/items-c14d.js';
import { wakeauOf, hasWakeau } from '../public/js/shared/wakeau-gear.js';
import { body14d, c14dAfter, c14dDamage, c14dEffect, c14dPub, c14dTurnStart, dishOf14, shareBlock, shareStep14, sharing, wordNow, WORDS, WORD_KINDS } from '../public/js/shared/battle-c14d.js';
import { ch9Party, LV9 } from '../tools/sim-ch9.mjs';
import { CH14_LV, CH14_FLAGS, ch14Ready, ch14Run } from '../tools/sim-ch14.mjs';
import { m7Def, m7Ids, M7_STAR } from '../public/js/client/render/skfx-m7.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { shareStepOf } from '../public/js/client/audio-scene.js';
import { C14D_CMD, c14dCmdItems, c14dCmdPick, c14dMark, c14dPresent, refresh14d } from '../public/js/client/battle-c14d.js';
import { c14cMark } from '../public/js/client/battle-c14c.js';
import { monNext, monState } from '../public/js/client/battle-mon-state.js';
import { checkFile } from '../tools/kanji-check.mjs';

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH14_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle({ kinds = FOUR, seed = 3, auto = true, tactics = 'balanced' } = {}) {
  const four = ch9Party('big', CH14_LV.big, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto, tactics }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [C14D_BIG], hooks: { leaderFlag: (f) => FLAGS.has(f) } });
}
const ev0 = () => ({ lines: [], upd: [], results: [] });
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b, ev = ev0()) => { const c = body14d(b); c.telegraph = null; c14dTurnStart(b, c, ev, false); return c.telegraph; };
const use = (b, id, c = body14d(b)) => { const ev = ev0(); if (c.side === 'enemy') c.telegraph = null; c14dEffect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); return ev; };
const did = (b, c, cmd, ev = ev0()) => { c14dAfter(b, c, ev, cmd); return ev; };
const find = (f) => Object.keys(ABILITIES).find((id) => f(ABILITIES[id]));
const hitBy = (b, dmg) => { const g = body14d(b), ev = ev0(), d = c14dDamage(b, b.allies[0], g, dmg, {}, ev); g.hp -= d; did(b, b.allies[0], { type: 'attack', target: g.id }, ev); return ev; };
// 2回 大きく して、言葉の だんへ
function toWords(o) { const b = battle(o); hitBy(b, 1e6); hitBy(b, 1e6); assert.equal(b.c14d.phase, 'words'); return b; }
function ask(kind, o) {
  const b = toWords(o);
  b.c14d.left = [kind, ...WORD_KINDS.filter((k) => k !== kind)];
  for (let i = 0; i < 9; i++) if (turn(b) === WORD) return { b, ev: use(b, WORD), g: body14d(b) };
  return assert.fail(kind);
}
const GOOD = {
  look: (b) => did(b, b.allies[2], { type: 'defend' }),
  hide: (b) => did(b, b.allies[0], { type: 'ability', id: find((a) => a.target === 'enemies' && a.effect.type === 'magic') }),
  dark: (b) => did(b, b.allies[1], { type: 'ability', id: find((a) => a.target === 'enemy' && a.effect.type === 'magic' && a.effect.element === 'fire') }),
  blame: (b) => did(b, b.get(b.c14d.who), { type: 'defend' }),
};
function toShare(o) {
  const b = toWords(o);
  for (let n = 0; n < 4; n++) {
    for (let i = 0; i < 9; i++) if (turn(b) === WORD) { use(b, WORD); break; }
    const k = b.c14d.kind;
    if (b.allies.length < 3 && k === 'look') did(b, b.allies[0], { type: 'defend' }); else if (b.allies.length < 2 && k === 'dark') did(b, b.allies[0], { type: 'ability', id: find((a) => a.target === 'enemy' && a.effect.element === 'fire') }); else GOOD[k](b);
    if (n < 3) use(b, HUSH);
  }
  assert.ok(sharing(b));
  return b;
}

test('名前の 約束・魔物 4しゅ（仲間・自分だけの 技・ランク・素材）・出る 所', () => {
  assert.equal(C14D_BIG, 'c14d_big');
  const e = FIXED_ENCOUNTERS[C14D_BATTLE.big];
  assert.equal(e, FIXED_C14D[C14D_BATTLE.big]);
  assert.ok(e.boss && e.canFlee === false && e.bg === 'c14d_big' && e.bgm === 'c14d_big' && MONSTERS[C14D_BIG].lv === 155 && ch14Ready('big'));
  assert.deepEqual([MONSTERS[C14D_BIG].name, MONSTERS[C14D_BIG].short], ['大きなほしがり', 'ほしがり']);
  assert.deepEqual(C14D_MINIONS.map((k) => MONSTERS[k].name), ['よろよろタワー', 'ひらりページ', 'まちぼうけイス', 'もやもやっ子']);
  const shapes = new Set();
  for (const sp of C14D_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, id]) => /^m14_/.test(id));
    assert.ok(m.region === 7 && m.lv === 154 && m.name.length <= 8 && f.mix.length && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat', sp);
    assert.ok(own.length === 2 && own.every(([, id]) => ABILITIES[id] === C14D_ABILITIES[id] && skDef(id) && M7_STAR[id][0] === sp), sp);
    for (const [, id] of own) for (const [o, g] of Object.entries(MONSTER_FRIENDS)) if (o !== sp) assert.ok(!(g.learn || []).some(([, x]) => x === id), `${o} も ${id}`);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp} ${id}`);
    assert.ok(monsterDrops(sp).length >= 3);
    shapes.add(f.learn.map(([l]) => l).join());
    assert.ok(ENCOUNTER_TABLES[C14D_TABLE.deep].some((q) => q.group.some(([x]) => x === sp)), sp);
  }
  assert.equal(shapes.size, 4);
  assert.ok(ZONE_BG[C14D_TABLE.deep] === C14D_BG.deep && C14D_TRACKS.big === 'c14d_big' && C14D_LV.big === 155);
  assert.equal(Object.keys(MONSTERS_C14D).length, 5);
});

test('力で へらすと 大きく なって HP が もどる（2回）。そのあと 四つの 言葉。力では それ以上 へらない', () => {
  const b = battle(), g = body14d(b), r0 = g.dmgRate;
  assert.ok(b.mechBoss && b.tellAll && c14dPub(g).phase14d === 'grow');
  const e1 = hitBy(b, Math.ceil(g.maxHp * 0.21));
  assert.ok(e1.c14dGrow?.n === 1 && g.hp === g.maxHp && c14dPub(g).grow14d === 1 && g.dmgRate > r0);
  assert.equal(turn(b), null, 'まだ 言葉は 出ない');
  const e2 = hitBy(b, 1e6);
  assert.ok(e2.c14dGrow.n === 2 && b.c14d.phase === 'words' && g.hp === g.maxHp && /よく聞いて/.test(lines(e2)));
  const e3 = hitBy(b, 1e6);
  assert.ok(Math.abs(g.hp / g.maxHp - 0.75) < 0.01 && e3.c14dStuck && /力では/.test(lines(e3)));
  assert.ok(!hitBy(b, 1e6).c14dStuck, '1回だけ 言う');
  assert.ok(Math.abs(g.hp / g.maxHp - 0.75) < 0.01 && !b.pendingEnd);
});

test('四つの 言葉: 第3幕と 同じ 返し方で 1つずつ 静まる。前ぶれの 文だけで 返し方が 分かる。しくじると 嵐・同じ 言葉は もう一度', () => {
  for (const k of WORD_KINDS) {
    const { b, ev, g } = ask(k), hp = b.allies.map((a) => a.hp);
    assert.ok(wordNow(b) === k && ev.atbAfter < 0 && ev.c14dWord.kind === k && lines(ev).includes(WORDS[k].word) && lines(ev).includes('（') && !/\{[nwk]\}/.test(lines(ev)), k);
    assert.ok(foeDef(ev.fxAs, false) && c14dPub(g).ask14c === 1 && c14dPub(g).c14cKind === k);
    did(b, b.allies.find((a) => a.id !== b.c14d.who), { type: 'item', id: 'herb' });
    assert.equal(wordNow(b), k, '関係ない 行動では 返せない');
    const e2 = GOOD[k](b);
    assert.ok(e2.c14dOk?.left === 3 && !wordNow(b) && !b.c14d.left.includes(k), k);
    assert.equal(c14dDamage(b, b.allies[0], g, 100, {}, ev0()), 135, 'すきだらけ');
    assert.equal(turn(b), HUSH);
    assert.ok(use(b, HUSH).fxAs.endsWith(k));
    assert.deepEqual(b.allies.map((a) => a.hp), hp, '攻撃が 来ない');
    // しくじる
    const q = ask(k), hq = q.b.allies.map((a) => a.hp);
    assert.equal(turn(q.b), CRY);
    const e4 = use(q.b, CRY);
    assert.ok(e4.fxAs === BAD[k] && q.b.allies.every((a, i) => a.hp < hq[i] && a.hp > 0) && q.b.c14d.left.length === 4 && q.b.c14d.left.at(-1) === k, k);
  }
  // なぐるだけでも 出て くる（3回。1・2人の 時は 2回）
  for (const [kinds, n] of [[FOUR, 3], [['player'], 2]]) {
    const { b, g } = ask('hide', { kinds });
    for (let i = 1; i <= n; i++) { const e = did(b, b.allies[0], { type: 'attack', target: g.id }, { ...ev0(), results: [{ id: g.id, dmg: 5 }] }); assert.equal(!!e.c14dOk, i === n); if (i < n) assert.equal(e.c14cKnock.left, n - i); }
  }
});

test('わける: 攻撃は もう ない・たおれた 人も 起きる・1人 1回・自分の 一品（まだなら おにぎり）・みんな わけたら 勝ち（たおさない）', () => {
  const b = toWords();
  Object.assign(b.allies[3], { alive: false, hp: 0 });
  b.allies[0].penChar.dish = { k: 'rice', f: 'curry', t: 'shio', d: [], n: 'パパのカレー' };
  for (let n = 0; n < 4; n++) {
    for (let i = 0; i < 9; i++) if (turn(b) === WORD) { use(b, WORD); break; }
    if (n === 3) { b.queue.push({ id: b.allies[1].id, cmd: { type: 'attack', target: body14d(b).id } }); b.allies[1].queued = true; }
    const e = GOOD[b.c14d.kind](b);
    if (n === 3) assert.ok(e.c14dCalm && e.c14dCalm.need === 4, 'HP が のこって いても すぐ わける 番へ'); else use(b, HUSH);
  }
  const g = body14d(b), hp = b.allies.map((a) => a.hp);
  assert.ok(sharing(b) && b.allies[3].alive && !b.queue.some((q) => q.cmd?.type === 'attack') && !b.allies[1].queued && c14dPub(g).calm14d);
  assert.equal(turn(b), QUIET);
  assert.match(lines(use(b, QUIET)), /まだの人/);
  assert.equal(c14dDamage(b, b.allies[0], g, 500, {}, ev0()), 0);
  const stop = ev0();
  assert.ok(shareBlock(b, b.allies[0], { type: 'attack', target: g.id }, stop) && /下ろした/.test(lines(stop)) && stop.atbAfter >= 90);
  assert.ok(!shareBlock(b, b.allies[0], { type: 'ability', id: SHARE }, ev0()));
  b.allies.forEach((a, i) => {
    const e = use(b, SHARE, a);
    assert.ok(lines(e).includes(i ? '「おにぎり」を、わけた' : '「パパのカレー」を、わけた'), lines(e));
    assert.equal(e.c14dShare.step, i + 1);
    assert.equal(c14dPub(g).shareStep, i + 1);
    if (i < 3) { assert.ok(/もう/.test(lines(use(b, SHARE, a))) && b.c14d.shared.length === i + 1, '2回は できない'); assert.ok(!b.pendingEnd); }
  });
  assert.deepEqual(b.allies.map((a) => a.hp), hp);
  assert.ok(b.pendingEnd?.outcome === 'win' && b.killed.includes(C14D_BIG) && g.hp === 1 && g.alive && c14dPub(g).small14d);
  assert.equal(dishOf14({ kind: 'monster' }).n, '大事なおやつ');
  for (let n = 1; n <= 5; n++) for (let d = 0; d <= n; d++) assert.equal(shareStep14(d, n), shareStepOf(d, n), `曲と 同じ だん ${d}/${n}`);
  for (const d of monsterDrops(C14D_BIG)) assert.ok(['mat', 'use', 'heal'].includes(ITEMS[d.item].type), d.item);
});

test('わける 番に なったら、合体技の 相手待ちも おわる（だれも 止まった ままに ならない）', () => {
  const b = toWords();
  for (let n = 0; n < 4; n++) {
    for (let i = 0; i < 9; i++) if (turn(b) === WORD) { use(b, WORD); break; }
    if (n === 3) { const [a, p] = b.allies; Object.assign(a, { waitDual: { id: 'dt_cross', partner: p.id, partners: [p.id], target: body14d(b).id }, ready: false }); Object.assign(p, { dualTarget: a.id, dualHold: true, ready: false }); }
    GOOD[b.c14d.kind](b);
    if (n < 3) use(b, HUSH);
  }
  assert.ok(sharing(b) && !b.allies[0].waitDual && !b.allies[1].dualHold && !b.allies[1].dualTarget);
});

test('オート: 言葉には 正しく 返し、わける 番では まっ先に「わける」（酒場の 仲間・魔物の 仲間も）', { timeout: 600000 }, () => {
  for (const k of WORD_KINDS) for (const tactics of ['aggressive', 'balanced', 'no_mp']) for (const kinds of [FOUR, ['player', 'npc', 'npc', 'npc'], ['player']]) {
    const { b, g } = ask(k, { tactics, kinds }), c = k === 'blame' ? b.get(b.c14d.who) : b.allies.at(-1), cmd = decideAlly(b, c);
    b.lastCmd = cmd;
    const e = did(b, c, cmd, { ...ev0(), results: [{ id: g.id, dmg: 5 }] });
    assert.ok(e.c14dOk || e.c14cKnock, `${k} ${tactics} ${JSON.stringify(cmd)}`);
  }
  for (const tactics of ['aggressive', 'balanced', 'heal', 'save', 'no_mp']) for (const kinds of [FOUR, ['player', 'npc', 'npc', 'npc'], ['player']]) {
    const b = toShare({ tactics, kinds });
    for (const a of b.allies) assert.equal(decideAlly(b, a).id, SHARE, `${tactics} ${a.kind}`);
    b.c14d.shared.push(b.allies[0].id);
    assert.equal(decideAlly(b, b.allies[0]).type, 'defend');
  }
  let asks = 0, oks = 0;
  for (const party of ['p4', 'k1npc', 'solo']) { const r = ch14Run('big', LV9.big, 'auto', 731, { party }); asks += r.oAsk; oks += r.oOk; assert.equal(r.outcome, 'win', party); }
  assert.ok(oks >= asks * 0.85, `${oks}/${asks}`);
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。知って いる 4人は 5〜8分', { timeout: 900000 }, () => {
  for (const [party, mode, n, need, lo, hi] of [['p4', 'know', 8, 6, 300, 480], ['p4', 'auto', 6, 5, 220, 480], ['solo', 'know', 6, 5, 220, 480]]) {
    const res = Array.from({ length: n }, (_, i) => ch14Run('big', LV9.big, mode, 9090 + i * 7919, { party })), wins = res.filter((r) => r.outcome === 'win'), avg = wins.reduce((t, r) => t + r.seconds, 0) / wins.length;
    assert.ok(!res.some((r) => r.outcome === 'timeout'), '止まった ままに ならない');
    assert.ok(wins.length >= need, `${party} ${mode}: ${wins.length}/${n}`);
    assert.ok(avg >= lo && avg <= hi, `${party} ${mode}: 平均 ${Math.round(avg)}秒`);
  }
});

test('店の ランク 19「谷灯りの」: 11こ・★1・朝霧の 品 いじょう・職業の ★5 より 下', () => {
  assert.deepEqual([C14D_SHOP_WEAPONS.length, C14D_SHOP_ARMOR.length, C14D_SHOP_ADD.length, new Set(C14D_SHOP_ADD).size], [6, 5, 11, 11]);
  const top5 = Object.values(ITEMS_R117_JOB5).reduce((m, it) => ({ ...m, [it.cat]: Math.min(m[it.cat] ?? 1e9, it.atk) }), {});
  for (const id of C14D_SHOP_ADD) {
    const it = ITEMS[id], was = ITEMS_C14A[id.replace('c14ds_', 'c14as_')];
    assert.ok(it === ITEMS_C14D[id] && it.name.startsWith('谷灯りの') && it.name.length <= 11 && rarityOf(id) === 0 && starsOf(id) === 1 && it.price > 60000 && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id), id);
    if (it.atk) assert.ok(it.atk < top5[it.cat], `${id}: ★5 より 下`);
    if (was) assert.ok((it.atk || 0) >= (was.atk || 0) && (it.def || 0) >= (was.def || 0) && it.price > was.price, `${id}: 朝霧より 弱く ない`);
  }
});

test('大事な 装備「わけあう日の…」: 武器の 種類ごと ＋ 素手の エプロン。どの 職業にも 1つ・装備できる・★5・鍛えられる・1人 1つ', () => {
  assert.deepEqual(Object.keys(ITEMS_C14D_WAKEAU), Object.values(C14D_TREASURE_ID));
  assert.equal(Object.keys(C14D_TREASURE).length, 11);
  for (const [id, it] of Object.entries(ITEMS_C14D_WAKEAU)) {
    assert.ok(ITEMS[id] === it && it.unique && it.src === 'c14dw' && starsOf(id) === 5 && maxPlus(id) >= 3 && !(it.price > 0) && it.name.length <= 11 && ITEM_KANA[id] && rareWhereText(id), id);
  }
  const got = new Set();
  for (const job of ALL_JOBS) { const id = wakeauOf(job); got.add(id); assert.ok(ITEMS[id] && canEquip(job, id), `${job} ${id}`); assert.ok(canEquip(job, C14D_TREASURE_ID.apron) || !JOBS[job].armor.includes('cloth')); }
  assert.equal(got.size, 10);
  assert.equal(wakeauOf('no_such_job'), C14D_TREASURE_ID.apron);
  const no = { equip: {}, inventory: [{ id: 'herb', n: 3 }] };
  assert.ok(!hasWakeau(no) && !hasWakeau({ ...no, inventory: [{ id: 'c14d_t_sword', n: 0 }] }));
  for (const c of [{ equip: { weapon: 'c14d_t_sword+3' } }, { inventory: [{ id: 'c14d_t_apron', n: 1 }] }, { bank: { items: [{ id: 'c14d_t_bat+1', n: 1 }] } }, { companions: [{ char: { equip: { weapon: 'c14d_t_axe' } } }] }]) assert.ok(hasWakeau(c), JSON.stringify(c));
  assert.ok(VEHICLES[C14D_VEHICLE].name === '大皿のふね' && VEHICLES[C14D_VEHICLE].gift);
});

test('がめん: 命令「わける」は わける 番だけ・わけた 人には 出ない・番が 来たら コマンドを 開き直す・札・知らせ（16字まで）', () => {
  const b = toShare(), g = body14d(b), foe = () => ({ species: C14D_BIG, side: 'enemy', alive: true, ...c14dPub(g) }), a = b.allies[0], sent = [];
  let opened = 0;
  const scene = { enemies: () => [foe()], send: (m) => sent.push(m), openCommand: () => { opened++; }, cur: a.id, myActor: a };
  const it = c14dCmdItems(scene, a);
  assert.ok(it.items.length === 1 && it.items[0].value === C14D_CMD && /わける/.test(it.info));
  assert.ok(c14dCmdPick(scene, a, C14D_CMD) && sent[0].id === SHARE && !c14dCmdPick(scene, a, 'attack'));
  assert.ok(refresh14d(scene, foe()) && opened === 1 && !refresh14d(scene, foe()) && opened === 1, '1回だけ');
  assert.match(c14dMark(foe()).text, /あと4人/);
  use(b, SHARE, a);
  assert.equal(c14dCmdItems(scene, a).items.length, 0);
  const w = body14d(toWords()), W = { alive: true, ...c14dPub(w) };
  assert.ok(c14dMark(W).text.length <= 18 && c14dCmdItems({ enemies: () => [W] }, a).items.length === 0 && c14cMark(W) === null);
  const { b: q, g: h } = ask('blame');
  assert.ok(c14dMark({ alive: true, ...c14dPub(h) }) === null && c14cMark({ alive: true, ...c14dPub(h) }, (id) => q.get(id).name).text.includes(q.get(q.c14d.who).name));
  // 姿の 切りかえ（こまかい 絵の 名前）
  const sp = (o) => monState({ species: C14D_BIG, alive: true, phase14d: 'words', ...o })?.sp;
  assert.deepEqual([sp({ grow14d: 0 }), sp({ grow14d: 1 }), sp({ grow14d: 2 }), sp({ grow14d: 2, calm14d: 1 }), sp({ grow14d: 2, small14d: 1 })], [undefined, 'c14d_big~grow1', 'c14d_big~grow2', 'c14d_big~calm', 'c14d_big~small']);
  assert.equal(monNext([{ species: C14D_BIG, phase14d: 'grow', c14cKind: '' }]).length, 4);
  const out = [], sc = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), shake() {} };
  for (const ev of [{ c14dGrow: { n: 1 } }, { c14dGrow: { n: 2 } }, { c14dStuck: {} }, { c14dOk: {} }, { c14dCalm: {} }, { c14dSmall: {} }, ...WORD_KINDS.map((kind) => ({ c14dWord: { kind } }))]) c14dPresent(sc, ev);
  assert.ok(out.length === 10 && out.every((t) => t.length <= 16), out.join());
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  assert.ok(BOSS_HINTS[C14D_BIG].length === 3 && BOSS_HINTS[C14D_BIG].every((t) => t.length <= 42) && BOSS_HINT_WHO[C14D_BIG]);
  for (const id of Object.keys(C14D_ABILITIES)) if (![WORD, HUSH, CRY].includes(id)) assert.ok(m7Def(id), id);
  for (const id of m7Ids()) { const d = m7Def(id); assert.ok(M7_STAR[id] && MONSTERS[M7_STAR[id][0]] && BG[d.row.bg] && d.row.len <= 1560 && d.row.h >= 300 && d.row.h <= 900, id); }
  for (const f of ['skfx-m6.js', 'skfx-m7.js']) for (const [, n] of readFileSync(new URL(`../public/js/client/render/${f}`, import.meta.url), 'utf8').matchAll(/'(m[67][a-z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of ['shared/maps/c14d-flags.js', ...['monsters', 'abilities', 'encounters', 'companions', 'items', 'boss-hints', 'vehicles'].map((k) => `shared/data/${k}-c14d.js`), 'shared/battle-c14d.js', 'shared/wakeau-gear.js', 'client/battle-c14d.js', 'client/render/skfx-m7.js', 'client/render/skfx-m7-props.js']) {
    const url = new URL(`../public/js/${f}`, import.meta.url), res = checkFile(url.pathname);
    assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 3))}`);
    if (!f.includes('flags')) assert.ok(!/オワン|カイは|谷の子|あなたの席/.test(readFileSync(url, 'utf8')), f);
  }
});
