// 第6部 第1章 第3幕の 戦いと 品（c18c-b.test.js が、旗を 開けた 形で 読む。test/c18c-open-hook.mjs）※ ネタバレ注意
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
import { BATTLE18C } from '../public/js/shared/data/c18c-battle.js';
import { C18C_BATTLE, C18C_BG, C18C_LV, C18C_SHOP, C18C_SHOP_TSUGI, C18C_TABLE } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_CHESTS, C18C_ITEM } from '../public/js/shared/maps/c18c-names.js';
import { C18C_HIKUI, C18C_HOKO, C18C_MEDAL, C18C_MINIONS } from '../public/js/shared/data/monsters-c18c.js';
import { C18C_ABILITIES, GASP, HOLD, LETGO, LOST, RAISE, RIP, TEAR } from '../public/js/shared/data/abilities-c18c.js';
import { C18C_FUN, C18C_FX_MATS, C18C_RECIPES, C18C_SHOP_ADD, C18C_SHOP_K, ITEMS_C18C } from '../public/js/shared/data/items-c18c.js';
import { C18B_SHOP_ADD } from '../public/js/shared/data/items-c18b.js';
import { body18, c18After, c18Damage, c18Effect, c18Plan, c18Pub, c18Tell, c18TurnStart, conf18, needs18 } from '../public/js/shared/battle-c18.js';
import { myDualOptions } from '../public/js/client/battle-dual.js';
import { m18Def, m18Ids, M18_STAR } from '../public/js/client/render/skfx-m18.js';
import { foeDef, skDef } from '../public/js/client/render/skfx-k2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG } from '../public/js/client/render/skfx-k1-kit.js';
import { C18_CMDS, c18CmdItems, c18Mark, c18Present, c18Urgent, refresh18 } from '../public/js/client/battle-c18.js';
import { C18_HOLD, C18_LETGO, C18_RAISE, C18_SWAP } from '../public/js/client/battle-c18c.js';
import { c8rCmdPick } from '../public/js/client/battle-c8r.js';
import { monState } from '../public/js/client/battle-mon-state.js';
import { paintGear } from '../public/js/client/render/gear-icon-paint.js';
import { checkFile } from '../tools/kanji-check.mjs';
const { ch9Party } = await import('../tools/sim-ch9.mjs');
const { CH18_FLAGS, CH18_IDS, ch18Run } = await import('../tools/sim-ch18.mjs');

const FLAGS = new Set(['c9_child', 'c9_act1', 'c9_song1', ...CH18_FLAGS]);
const FOUR = ['player', 'player', 'player', 'player'];
function battle(sp, { kinds = FOUR, seed = 3, auto = true, hp = null } = {}) {
  const four = ch9Party('hikui', 180, true);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto, tactics: 'balanced' }));
  const b = new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: [sp], hooks: { leaderFlag: (f) => FLAGS.has(f), buddyName: () => 'ノッシ' } });
  if (hp) for (const a of b.allies) a.hp = a.maxHp = hp;
  return b;
}
const ev0 = () => ({ lines: [], upd: [], fx: {} }); // results は まだ 無い 事が ある
const lines = (ev) => [...ev.lines, ...(ev.postLines || [])].join('\n');
const turn = (b) => { const c = body18(b); c.telegraph = null; c18TurnStart(b, c, ev0(), false); const t = c.telegraph; c.telegraph = null; return t; };
const use = (b, id, c = body18(b)) => { const ev = { ...ev0(), ability: id }; c18Effect(b, c, ABILITIES[id], ABILITIES[id].effect, ev); c18After(b, c, ev); return ev; };
const hit = (b, a, n = 100) => c18Damage(b, a, body18(b), n, {}, ev0());
const about = (a, k) => { const n = (a.maxHp - a.hp) / a.maxHp; return n <= k + 0.001 && n >= k * 0.93; }; // 守りの 品や 職業で、少し 軽く なる 人が いる
const strike = (b, id) => { const ev = { ...ev0(), ability: id }; c18After(b, body18(b), ev); return ev; }; // ボスの ふつうの 攻撃の あと
const heal = (b) => { for (const a of b.allies) { a.hp = a.maxHp; a.defending = false; } };
const no = (b, c, cmd) => { const r = b.validate(c, cmd); return r.ok ? '' : r.reason; };

test('名前・魔物 6しゅ（仲間・自分だけの 技・覚え方・ランク・素材）・出る 所・背景', () => {
  assert.deepEqual(C18C_MINIONS.map((k) => MONSTERS[k].name), ['つぎはぎ', '糸切り虫', '夜なべ針', '逆さてるてる', '綱ねずみ', '灯のぬけがら']);
  assert.deepEqual([C18C_HIKUI, C18C_HOKO].map((k) => MONSTERS[k].name), ['灯食い', 'ほころび']);
  for (const sp of C18C_MINIONS) {
    const m = MONSTERS[sp], f = MONSTER_FRIENDS[sp], own = f.learn.filter(([, a]) => C18C_ABILITIES[a]);
    assert.ok(m.name.length <= 8 && m.lv === C18C_LV.sail && f.rate >= 1 / 22 && f.mix.length && !f.mix.includes(m.race) && f.noFamily && MONSTER_RANKS[sp] && ITEMS[MAT_DROPS[sp][0]]?.type === 'mat' && monsterDrops(sp).length >= 3, sp);
    assert.ok(own.length === 2 && own.some(([l]) => l <= 10) && f.learn.filter(([l]) => l <= 10).length >= 2, `${sp} Lv10 までに 2つ`);
    for (const [, a] of f.learn) assert.ok(ABILITIES[a], `${sp} ${a}`);
    for (const [, a] of own) assert.ok(skDef(a) && M18_STAR[a][0] === sp && !Object.entries(MONSTER_FRIENDS).some(([o, g]) => o !== sp && (g.learn || []).some(([, x]) => x === a)), a);
    const sum = Object.values(f.growth).reduce((a, v) => a + v, 0); assert.ok(sum >= 5.7 && sum <= 7.351, `${sp} ${sum}`);
  }
  assert.equal(ENCOUNTER_TABLES[C18C_TABLE.sail].flatMap((r) => r.group.map(([k]) => k)).filter((k, i, l) => l.indexOf(k) === i).length, 4);
  for (const t of Object.values(C18C_TABLE)) assert.ok(ENCOUNTER_TABLES[t].length >= 6 && Object.values(C18C_BG).includes(ZONE_BG[t]), t);
  for (const [k, id] of Object.entries(C18C_BATTLE)) { const e = FIXED_ENCOUNTERS[id], sp = e.group[0][0]; assert.ok(e.boss && e.canFlee === false && MONSTERS[sp].lv === C18C_LV[k] && MONSTERS[sp].drops.medal === C18C_MEDAL[sp] && CH18_IDS[k] === id, k); }
});

test('灯食い: かかげると 下りる → かじられる → 別の 人が 代わると 迷う（今だ）→ 高い 所へ もどる', () => {
  const b = battle(C18C_HIKUI), g = body18(b), cf = conf18(C18C_HIKUI, b), [p, q, r] = b.allies;
  assert.ok(b.mechBoss && b.tellAll && c18Tell(b) === 'hikui' && b.allies.every((a) => a.abilities.includes(RAISE)));
  assert.equal(hit(b, p), Math.round(100 * cf.high)); assert.ok(c18Pub(g).dark18 === 1);
  const e = use(b, RAISE, p); assert.match(lines(e), /灯を高くかかげた！\n灯食いが、灯へ下りて来た！/);
  assert.ok(c18Pub(g).lamp18 === p.id && hit(b, q) === Math.round(100 * cf.low) && c18Tell(b) === 'low18' && /上がっている/.test(no(b, q, { type: 'ability', id: RAISE })));
  heal(b); const f = strike(b, 'm18h_edge'); assert.match(lines(f), new RegExp(`${p.name}の灯をかじった`)); assert.ok(about(p, cf.bite.k[3]) && f.atbAfter === -cf.wait.bite && c18Pub(g).prev18 === p.id);
  const h = use(b, RAISE, q); assert.match(lines(h), /灯が、もう一つ。\n灯食いは、向きを失った！/);
  assert.ok(hit(b, r) === Math.round(100 * cf.lost) && c18Pub(g).lost18 === 1 && c18Pub(g).open18 === 1 && cf.lost > cf.low && cf.low > 1 && cf.high < 1);
  assert.equal(turn(b), LOST); use(b, LOST); assert.ok(b.c18.mode === 'high' && b.c18.prev === null && turn(b) === null);
});

test('灯食い: 続けて 同じ 人だと 灯を 食われる（回が たつと つく）・一回 待てば また かかげられる・身を 守ると 軽い・倒れたら 上へ・1人の 時は 少し 迷う', () => {
  const b = battle(C18C_HIKUI), g = body18(b), cf = conf18(C18C_HIKUI, b), [p, q] = b.allies;
  heal(b); use(b, RAISE, p); p.defending = true; assert.match(lines(strike(b, 'm18h_edge')), /腕で囲った/); assert.ok(about(p, cf.bite.guard[3]));
  assert.match(lines(use(b, RAISE, p)), new RegExp(`${p.name}の灯が、食われた！\n辺りが、少し暗くなった。`));
  assert.equal(c18Pub(g).ate18[p.id], cf.eat); assert.equal(no(b, p, { type: 'ability', id: RAISE }), '灯が、ない'); assert.equal(no(b, q, { type: 'ability', id: RAISE }), '');
  for (let i = 0; i < cf.eat; i++) strike(b, 'm18h_edge'); assert.equal(no(b, p, { type: 'ability', id: RAISE }), '');
  use(b, RAISE, p); strike(b, 'm18h_edge'); strike(b, 'm18h_edge'); assert.match(lines(use(b, RAISE, p)), /下りて来た/, '一回 待った');
  p.alive = false; p.hp = 0; c18After(b, q, ev0()); assert.equal(b.c18.mode, 'high', 'かかげた 人が 倒れた');
  const one = battle(C18C_HIKUI, { kinds: ['player'] }), a = one.allies[0], c1 = conf18(C18C_HIKUI, one);
  heal(one); use(one, RAISE, a); strike(one, 'm18h_edge'); assert.ok(about(a, c1.bite.k[0]) && c1.bite.k[0] < cf.bite.k[3] && c18Pub(body18(one)).solo18 === 1);
  assert.match(lines(use(one, RAISE, a)), /屋根のふちの灯が、ゆれた。\n灯食いは、少し迷った。/); assert.equal(hit(one, a), Math.round(100 * c1.soft)); assert.ok(c1.soft < c1.lost);
  // 半分で 速く なる（1回だけ）
  g.hp = Math.floor(g.maxHp / 2); assert.match(lines(strike(b, 'm18h_edge')), /回るのが、速くなった/); assert.ok(!/速くなった/.test(lines(strike(b, 'm18h_edge'))));
});

test('ほころび: 押さえ続けると 1→2→3 と 速く ぬえて、風も 強い・代わると 1に もどる・そろうと 口が ふさがり、また 裂ける', () => {
  const b = battle(C18C_HOKO), g = body18(b), cf = conf18(C18C_HOKO, b), [p, q, r] = b.allies, sew = () => strike(b, 'm18r_draft').c18rSew.n;
  assert.ok(b.allies.every((a) => a.abilities.includes(HOLD) && a.abilities.includes(LETGO)) && b.c18.need === BATTLE18C.seams);
  assert.equal(sew(), 1); assert.equal(hit(b, q), Math.round(100 * (1 + cf.seam)));
  assert.equal(no(b, p, { type: 'ability', id: LETGO }), '今は、押さえていない'); assert.match(lines(use(b, HOLD, p)), /帆のふちをつかんだ/);
  const w = []; for (const n of [1, 2]) { heal(b); const e = strike(b, 'm18r_draft'); assert.equal(e.c18rSew.n, n); assert.ok(about(p, cf.wind[n - 1]) && about(q, 0)); w.push(lines(e)); } assert.ok(/すき間風/.test(w[0]) && /足をふんばった/.test(w[1]) && /ぬい目が、2つ進んだ/.test(w[1]));
  // 両手が ふさがって いる: 攻撃・合体技は できない。いやし・防御・道具は できる
  for (const cmd of [{ type: 'attack', target: g.id }, { type: 'mahouken', spell: 'mera', skill: 'issen' }, { type: 'dual', id: 'x', partners: [q.id] }]) assert.equal(no(b, p, cmd), '両手が、ふさがっている', cmd.type);
  assert.equal(no(b, p, { type: 'defend' }), ''); assert.ok(!/ふさがって/.test(no(b, p, { type: 'ability', id: 'behoimi' })));
  assert.ok(b.dualOptionsFor(q, null, false, true).every((o) => !o.partners.includes(p.id)) && b.dualOptionsFor(q, null, false, true).length > 0, '押さえて いる 人とは 合体技を 出せない');
  assert.match(lines(use(b, HOLD, r)), new RegExp(`${r.name}が、${p.name}と代わった`)); assert.equal(b.c18.streak, 0); heal(b); assert.equal(sew(), 1); assert.equal(no(b, p, { type: 'attack', target: g.id }), '');
  heal(b); sew(); assert.equal(b.c18.seams, 7); heal(b); const e = strike(b, 'm18r_draft');
  assert.ok(e.c18rShut && b.c18.seams === 8 && c18Tell(b) === 'shut18' && hit(b, q) === Math.round(100 * cf.shut) && e.atbAfter === -cf.wait.shut); assert.match(lines(e), /ぬい目が、そろった！\n裂け目は、声も出せない。/);
  assert.equal(turn(b), TEAR); assert.match(lines(use(b, TEAR)), /別の所が、裂けた/); assert.ok(b.c18.seams === 0 && hit(b, q) === 100 && b.c18.hold === r.id);
  const l = use(b, LETGO, r); assert.match(lines(l), /手を放した。\nハルカ/); assert.equal(b.c18.hold, null); assert.equal(sew(), 1);
});

test('ほころび: 引き裂く 前に かならず 知らせ → だれも 押さえて いなければ 重くて ほどける・押さえて いれば 軽くて ほどけない・間に みんなの 番が 来る', () => {
  const b = battle(C18C_HOKO), cf = conf18(C18C_HOKO, b), [p, q] = b.allies;
  for (let i = 0; i < cf.rip.every; i++) { assert.equal(turn(b), null); strike(b, 'm18r_draft'); }
  assert.equal(turn(b), GASP); const e = use(b, GASP); assert.ok(e.warn && e.atbAfter === -cf.wait.gasp && c18Tell(b) === 'gasp18'); assert.match(lines(e), /次の番、引き裂きに来る！）\n（だれも押さえないと、倒れるほど重い！）/);
  heal(b); q.defending = true; const s = b.c18.seams; assert.equal(turn(b), RIP); const f = use(b, RIP);
  assert.ok(about(p, cf.rip.k[3]) && about(q, cf.rip.guard[3]) && f.c18rRip.n === cf.rip.loss[3] && b.c18.seams === s - cf.rip.loss[3] + 1); assert.match(lines(f), /ほどけた！\nトワ「ぬい直します。」/);
  while (turn(b) !== GASP) strike(b, 'm18r_draft'); use(b, HOLD, p); const g2 = use(b, GASP); assert.ok(!/倒れるほど/.test(lines(g2))); heal(b); const had = b.c18.seams; assert.equal(turn(b), RIP); const h = use(b, RIP);
  assert.ok(about(q, cf.rip.k[3] * cf.rip.held) && h.c18rRip.n === 0 && b.c18.seams >= had); assert.match(lines(h), /押さえこんだ！\nぬい目は、ほどけない。/);
  // 本当の 時間で: 知らせから 引き裂くまでに、どの 人にも 番が 来る
  const t = battle(C18C_HOKO, { hp: 99999 }), seen = new Set(); let on = false, n = 0;
  for (let i = 0; i < 40000 && n < 3; i++) for (const ev of t.tick(50)) { if (ev.t !== 'act') continue; if (ev.c18rGasp) { on = true; seen.clear(); } else if (ev.c18rRip) { assert.equal(seen.size, 4, '番が 来ない 人が いる'); on = false; n++; } else if (on) seen.add(ev.id); if (body18(t).hp < 5000) body18(t).hp = body18(t).maxHp; }
  assert.equal(n, 3);
});

test('針の 場面: 体力 半分で 1度だけ・戦いは 止まる・早い 人が 渡す（倒れて いても）・だれも 押さなければ ノクト・12秒まで・そのあと 6つで 足りる', () => {
  for (const push of [true, false]) {
    const b = battle(C18C_HOKO, { auto: false, hp: 99999 }), g = body18(b); b.c18.seams = 5; g.hp = Math.floor(g.maxHp / 2); const ev = ev0(); c18After(b, b.allies[0], ev);
    assert.ok(b.hold18 && c18Pub(g).broke18 === 1 && c18Pub(g).needle18.step === 'open');
    const atb = b.allies.map((a) => a.atb), steps = []; let ms = 0, end = null;
    b.allies[1].alive = false; b.allies[1].hp = 0;
    while (b.hold18 && ms < 20000) {
      const l = b.tick(50); ms += 50; for (const x of l) { if (x.c18rNeedle) steps.push(x.c18rNeedle.step); if (x.lines?.length) end = x; }
      if (b.hold18) assert.deepEqual(b.allies.map((a) => a.atb), atb, '戦いは 止まる');
      if (push && b.hold18?.step === 'open') { b.command(b.allies[0].id, { type: 'needle18' }, 'sim0'); assert.equal(b.hold18.by, null, 'まだ 押せない'); }
      if (push && b.hold18?.step === 'ask' && !b.hold18.by) { assert.equal(b.command(b.allies[1].id, { type: 'needle18' }, 'sim9').ok, false, 'ほかの 人の 分は 押せない'); assert.ok(b.command(b.allies[1].id, { type: 'needle18' }, 'sim1').ok); assert.ok(b.command(b.allies[0].id, { type: 'needle18' }, 'sim0').ok); assert.equal(b.hold18.by, b.allies[1].name); }
    }
    assert.ok(ms <= BATTLE18C.needle.open.reduce((s, x) => s + x.ms, 0) + BATTLE18C.needle.wait + 1700 && ms <= 14000 && (!push || ms < 7000), `${ms}`);
    assert.deepEqual([...new Set(steps)], ['open', 'ask', 'give', 'end']); assert.match(end.lines[0], /トワ「……続けます。」/);
    assert.ok(b.c18.need === BATTLE18C.needle.need && b.c18.seams === 4 && c18Pub(g).needle18 === null && !c18Pub(g).broke18); c18After(b, b.allies[0], ev0()); assert.ok(!b.hold18, '1度だけ');
    use(b, HOLD, b.allies[0]); strike(b, 'm18r_draft'); assert.ok(strike(b, 'm18r_draft').c18rShut, '6つで ふさがる');
  }
});

test('オート: かかげる 人は 1人ずつ・代われる 人が すぐ・押さえる 人は 1人・弱ったら 放す', () => {
  const none = () => ({ type: 'attack' }), b = battle(C18C_HIKUI), [p, q] = b.allies; heal(b);
  assert.equal(c18Plan(b, p, none).id, RAISE); assert.equal(needs18(b, p), RAISE); use(b, RAISE, p); assert.notEqual(c18Plan(b, q, none)?.id, RAISE); strike(b, 'm18h_edge');
  assert.notEqual(c18Plan(b, p, none)?.id, RAISE, '同じ 人は 続けない'); assert.equal(c18Plan(b, q, none).id, RAISE);
  const h = battle(C18C_HOKO); heal(h); assert.equal(h.allies.filter((a) => c18Plan(h, a, none)?.id === HOLD).length, 1); const t = h.allies.find((a) => c18Plan(h, a, none)?.id === HOLD); use(h, HOLD, t);
  assert.ok(h.allies.every((a) => c18Plan(h, a, none)?.id !== HOLD)); assert.equal(c18Plan(h, t, none).type, 'defend'); t.hp = Math.round(t.maxHp * 0.2); assert.ok(c18Plan(h, t, none).id === LETGO && h.allies.some((a) => c18Plan(h, a, none)?.id === HOLD));
});

test('たおさない: HP 1 で 終わる（勝ち）・「倒した」と 言わない', () => {
  for (const sp of [C18C_HIKUI, C18C_HOKO]) {
    const b = battle(sp), g = body18(b), ev = ev0(); c18Damage(b, b.allies[0], g, 9999999, {}, ev);
    assert.ok(b.c18.won && b.pendingEnd.outcome === 'win' && b.killed.includes(sp) && c18Pub(g).down18 === 1 && c18Tell(b) === null && !b.hold18);
    assert.ok(!/倒し|たおし|やっつけ/.test(lines(ev)) && /町へ、もどって行く|裂け目が、閉じた/.test(lines(ev)));
  }
});

test('品: 店の ランク 28（10こ）・合わせの品 2つ・見た目 4こ（強さ なし・売れない）・素材・宝箱・札の 絵・店 2つ', () => {
  assert.ok(C18C_SHOP_ADD.length === 10 && SHOP_RANK_TOP === 28); assert.deepEqual(SHOP_RANK_K[28], C18C_SHOP_K); assert.ok(C18C_SHOP_K.lo >= SHOP_RANK_K[27].hi);
  const names = Object.values(ITEMS).map((x) => x.name);
  for (const id of Object.keys(ITEMS_C18C)) { assert.ok(ITEMS[id] && ITEM_KANA[id] && PART3_LATE_ITEMS.has(id) && ITEMS[id].name.length <= 11 && names.filter((n) => n === ITEMS[id].name).length === 1, id); if (ITEMS[id].type !== 'mat') assert.ok(paintGear(id, 48), id); }
  for (const id of C18C_SHOP_ADD) { const it = ITEMS[id]; assert.ok(it.rank === 10 && it.rarity === 0 && it.price >= 99000 && it.price <= 106000 && Object.keys(it.bonus).length && (it.fx || it.resist), id); }
  assert.deepEqual([...C18C_FUN].sort(), ['akari', 'eri', 'gaitou', 'mado'].map((k) => C18C_ITEM[k]).sort());
  for (const id of C18C_FUN) { const it = ITEMS[id]; assert.ok(it.unique && !it.sell && !(it.price > 0) && !it.atk && !it.def && !Object.keys(it.bonus || {}).length && !it.fx && !it.resist, id); }
  for (const c of Object.values(C18C_CHESTS)) if (c.item) assert.ok(ITEMS[c.item], c.item);
  for (const m of Object.keys(C18C_FX_MATS)) assert.ok(ITEMS[m].type === 'mat' && FX_BY_MAT[m], m);
  for (const r of C18C_RECIPES) assert.ok(RECIPES.some((x) => x.id === r.id) && r.mats.every(([m, n]) => ITEMS[m] && n > 0), r.id);
  assert.ok(C18C_SHOP_ADD.every((id) => SHOPS[C18C_SHOP].items.includes(id) && SHOPS[C18C_SHOP_TSUGI].items.includes(id)) && C18B_SHOP_ADD.every((id) => SHOPS[C18C_SHOP_TSUGI].items.includes(id)));
});

const H0 = { id: 'e0', species: C18C_HIKUI, alive: true, c18Kind: 'hikui', lamp18: null, prev18: null, ate18: {}, solo18: 0, lost18: 0, fast18: 0, dark18: 1, open18: 0, down18: 0 };
const R0 = { id: 'e0', species: C18C_HOKO, alive: true, c18Kind: 'hokorobi', seam18: 0, need18: 8, hold18: null, streak18: 0, gasp18: 0, shut18: 0, open18: 0, broke18: 0, needle18: null, down18: 0 };
const HS = [H0, { ...H0, lamp18: 'a0', dark18: 0 }, { ...H0, lamp18: 'a1', dark18: 0 }, { ...H0, prev18: 'a0' }, { ...H0, prev18: 'a1' }, { ...H0, prev18: 'a0', solo18: 1 }, { ...H0, ate18: { a0: 2 } }, { ...H0, ate18: { a0: 1 }, prev18: 'a1' }, { ...H0, lost18: 1, open18: 1, dark18: 0 }, { ...H0, lost18: 2, open18: 1, dark18: 0 }];
const RS = [R0, { ...R0, hold18: 'a0', streak18: 2, seam18: 3 }, { ...R0, hold18: 'a1', streak18: 1, seam18: 2 }, { ...R0, seam18: 5 }, { ...R0, hold18: 'a1', seam18: 6 }, { ...R0, gasp18: 1 }, { ...R0, gasp18: 1, hold18: 'a0' }, { ...R0, gasp18: 1, hold18: 'a1' }, { ...R0, shut18: 1, open18: 1, seam18: 8 }, { ...R0, broke18: 1, seam18: 3, needle18: { step: 'ask', by: null } }];
test('がめん: どの 番にも 一行が 出る・選べない 命令は 暗い・札と 知らせは 16字まで・姿の 絵', () => {
  const me = { id: 'a0', abilities: [] }, sent = [], who = new Map([['a1', { id: 'a1', name: 'さくらこひめ' }]]); let foe = H0;
  const sc = { allies: () => [], send: (m) => sent.push(m), c: who, enemies: () => [foe] }, see = (o) => { foe = o; return c18CmdItems(sc, me); };
  for (const x of [...HS, ...RS]) { const r = see(x), m = c18Mark(x); assert.ok(r.info && [...r.info].length <= 48 && !r.info.includes('\n'), `${r.info}`); assert.ok(m && [...m.text].length <= 16 && (!m.art || PROPS[m.art]), m?.text); }
  for (const x of HS) { const { items } = see(x); assert.deepEqual(items.map((i) => i.value), [C18_RAISE]); assert.equal(items[0].disabled, !!x.ate18.a0 || x.lamp18 != null || !!x.lost18); }
  for (const x of RS) { const { items } = see(x); assert.deepEqual(items.map((i) => i.value), [x.hold18 === 'a0' ? C18_LETGO : x.hold18 ? C18_SWAP : C18_HOLD]); assert.equal(c18Urgent(sc, me), !!x.gasp18 && !x.hold18); }
  assert.match(see(RS[2]).info, /さくらこひめが、押さえている/);
  for (const [x, v, id] of [[H0, C18_RAISE, RAISE], [R0, C18_HOLD, HOLD], [RS[2], C18_SWAP, HOLD], [RS[1], C18_LETGO, LETGO]]) { see(x); c8rCmdPick(sc, me, v); assert.deepEqual(sent.at(-1), { type: 'ability', id }); }
  const js = readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'); for (const v of C18_CMDS) assert.ok(js.includes(`case '${v}':`), v);
  let open = 0; const info = [], s2 = () => ({ c: who, myActor: me, menu: {}, cmdEl: { querySelector: () => ({ textContent: 'ゆうたはどうする？' }) }, openCommand: () => open++, info: (t) => info.push(t) });
  const a = s2(); refresh18(a, H0); assert.ok(!refresh18(a, H0) && refresh18(a, HS[1]) && open === 1); const k = s2(); refresh18(k, R0); assert.ok(!refresh18(k, RS[3]) && info.at(-1).includes('増えて来た') && refresh18(k, RS[5]) && open === 2);
  const out = [], scene = { game: { audio: { sfx() {} } }, banner: (t) => out.push(t), c: new Map(), shake() {} };
  const evs = [{ c18Down: { kind: 'hikui' } }, { c18Down: { kind: 'hokorobi' } }, { c18hLost: { soft: 0 } }, { c18hLost: { soft: 1 } }, { c18hAte: {} }, { c18hLow: {} }, { c18hFast: {} }, { c18hBite: {} }, { c18rShut: {} }, { c18rRip: { hold: 'a0', n: 0 } }, { c18rRip: { hold: null, n: 3 } }, { c18rRip: { hold: null, n: 0 } }, { c18rGasp: { hold: null } }, { c18rGasp: { hold: 'a0' } }, { c18rTear: {} }];
  for (const ev of evs) c18Present(scene, ev);
  assert.equal(out.length, evs.length); for (const t of out) assert.ok([...t].length <= 16, t);
  assert.deepEqual([HS[1], HS[8], RS[1], RS[5], RS[8]].map((x) => monState(x)?.sp), ['c18c_hikui~oriru', 'c18c_hikui~mayou', 'c18c_hokorobi~n3', 'c18c_hokorobi~suu', 'c18c_hokorobi~shut']);
  assert.equal(monState({ ...R0, need18: 6, seam18: 6 }).sp, 'c18c_hokorobi~n8', '6つで 足りる 時も 口が とじる');
  void myDualOptions;
});

test('負けた 時の ヒント・技の 絵（主役・小物・景色が そろう）・文字', () => {
  for (const id of Object.values(C18C_BATTLE)) assert.ok(BOSS_HINTS[id].length === 3 && BOSS_HINTS[id].every((t) => t.length <= 42) && BOSS_HINT_WHO[id] === 'ノクト', id);
  const cmds = [RAISE, HOLD, LETGO];
  for (const a of Object.keys(C18C_ABILITIES)) assert.ok(m18Def(a) && (cmds.includes(a) || foeDef(a, false)), a);
  assert.equal(m18Ids().length, Object.keys(C18C_ABILITIES).length);
  for (const a of m18Ids()) { const d = m18Def(a), big = /^m18[hr]_/.test(a); assert.ok(MONSTERS[M18_STAR[a][0]] && BG[d.row.bg] && d.row.len <= (big ? 1700 : 1580) && d.row.h >= 300 && d.row.h <= (big ? 800 : 760), `${a} ${d.row.bg} ${d.row.len} ${d.row.h}`); }
  const src = readFileSync(new URL('../public/js/client/render/skfx-m18.js', import.meta.url), 'utf8');
  for (const [, n] of src.matchAll(/'(m1[2-8][a-zA-Z]+)'/g)) assert.ok(PROPS[n] || BG[n], n);
  for (const f of [...['monsters', 'abilities', 'encounters', 'companions', 'boss-hints', 'items'].map((k) => `shared/data/${k}-c18c.js`), 'shared/battle-c18.js', 'shared/battle-c18c.js', 'client/battle-c18.js', 'client/battle-c18c.js', 'client/needle18.js', 'client/render/skfx-m18.js', 'client/render/skfx-m18-props.js']) { const res = checkFile(new URL(`../public/js/${f}`, import.meta.url).pathname).filter((x) => x.kind !== 'kana'); assert.deepEqual(res, [], `${f}: ${JSON.stringify(res.slice(0, 6))}`); }
});

test('強さ: 知って いる 4人・完全オート・1人だけ で 勝てる。長さは 11分 いない', { skip: !!process.env.NO_POWER }, () => {
  for (const boss of ['hikui', 'hokorobi']) for (const [party, mode] of [['p4', 'know'], ['p4', 'auto'], ['solo', 'know']]) {
    const l = [0, 1, 2, 3].map((i) => ch18Run(boss, undefined, mode, 9090 + i * 7919, { party }));
    assert.ok(l.some((r) => r.outcome === 'win') && l.every((r) => r.seconds <= 660), `${boss} ${party} ${mode} ${l.map((r) => `${r.outcome} ${Math.round(r.seconds)}`)}`);
  }
});

test('第6部の ボスの 最初の 一手は おくれる（一度も 命令を えらべない まま 倒れない ように）。体力・速さ・力は かわらない', () => {
  for (const [sp, head] of [['c18a_ikari', 200], ['c18a_funanomi', 380], ['c18b_tsuna', 280], ['c18c_hikui', 160]]) {
    const c = MONSTERS[sp].c18, b = battle(sp), g = body18(b); assert.equal(c.head, head, sp); assert.equal(g.atb, -head, sp);
    delete c.head; try { const p = battle(sp), q = body18(p); assert.ok(q.atb > 0, sp); for (const k of ['maxHp', 'atk', 'def', 'agi', 'dmgRate']) assert.equal(g[k], q[k], `${sp} ${k}`); assert.deepEqual(b.allies.map((a) => a.atb), p.allies.map((a) => a.atb), '家族の はじめは 同じ'); } finally { c.head = head; }
  }
  for (const sp of ['c18b_koe', 'c18c_hokorobi']) assert.ok(body18(battle(sp)).atb > 0, sp);
});
