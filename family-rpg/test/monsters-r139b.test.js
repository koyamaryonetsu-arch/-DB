// 第139回 M1（2回目）: 配合だけで 会える 8しゅ（data/monsters-breed8.js）と、自分だけの 技 24 の 絵（render/skfx-m2.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTERS_EVO } from '../public/js/shared/data/monsters-evo.js';
import { MONSTERS_BREED8, RECIPES_BREED8, FRIENDS_BREED8, BREED8_ABILITIES } from '../public/js/shared/data/monsters-breed8.js';
import { MONSTER_FRIENDS, SPECIAL_KINDS, RACE_NAMES, rankOf, familyPool, mixPool, breedCandidates, bestiaryOrder, breedRumors, recipeHint } from '../public/js/shared/data/companions.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { OUGI_ABILITIES } from '../public/js/shared/data/abilities-ougi.js';
import { learnedAbilities, monsterPower, newMonsterCompanion, expForLevel } from '../public/js/shared/stats.js';
import { skillStdPower } from '../public/js/shared/skill-sort.js';
import { addMonsterEntry } from '../public/js/shared/world/party.js';
import { Battle } from '../public/js/shared/battle.js';
import { NEWS } from '../public/js/shared/data/news.js';
import * as ENC from '../public/js/shared/data/encounters.js';
import { NIGHT_ZONES } from '../public/js/shared/data/night.js';
import { ONE, THREE, FIVE, ALLY1, ALLY4, ALLY_FROM, fakeCtx, kanjiProblems } from './ax-check.js';
import { Effects } from '../public/js/client/render/battlefx.js';
import { drawUnder } from '../public/js/client/render/axfx-o12-kit.js';
import { k1Def, k1Time, playK1 } from '../public/js/client/render/skfx-k1.js';
import { k2Def, skDef } from '../public/js/client/render/skfx-k2.js';
import { M1, m1Def } from '../public/js/client/render/skfx-m1.js';
import { SWAP, starOf } from '../public/js/client/render/skfx-m1-body.js';
import { M2, M2_STAR, m2Def, m2Ids } from '../public/js/client/render/skfx-m2.js';
import { PROPS } from '../public/js/client/render/skfx-k1-props.js';
import { BG, COL } from '../public/js/client/render/skfx-k1-kit.js';
import { monsterSize } from '../public/js/client/render/monsters.js';
import { Bot } from './helpers.js';

const NEW = Object.keys(MONSTERS_BREED8);
const own = (sp) => MONSTER_FRIENDS[sp].learn.filter(([, id]) => BREED8_ABILITIES[id]);
const lv = (species, level = 60) => ({ species, level, plus: 0 });
const partsOf = (a) => a.effect.parts || [a.effect];

test('8しゅ: 系統ごとに 1ぴき・ランク S・名前 8字まで・Lv1 から 自分だけの 技・Lv120 までに 9つ・装備・絵', () => {
  assert.equal(NEW.length, 8);
  assert.equal(new Set(NEW.map((sp) => MONSTERS[sp].race)).size, 8, '8つの 系統');
  const seen = new Set();
  for (const sp of NEW) {
    const D = MONSTERS[sp], f = MONSTER_FRIENDS[sp];
    assert.equal(rankOf(sp, MONSTERS), 'S');
    assert.ok(D.name.length <= 8 && D.desc.length >= 20 && D.desc.length <= 70 && f.note.length <= 80, sp);
    assert.equal(f.names.length, 4);
    assert.ok(MONSTERS[D.art] && monsterSize(sp).every((v) => v > 0), `${sp}: 絵`);
    assert.deepEqual(own(sp).map(([l]) => l), [1, 50, 120], sp);
    for (const [, id] of own(sp)) { assert.ok(!seen.has(id), id); seen.add(id); }
    const ls = f.learn.map((x) => x[0]), ids = f.learn.map((x) => x[1]);
    assert.equal(ls.length, 9, sp);
    assert.deepEqual(ls, [...ls].sort((x, y) => x - y));
    assert.equal(new Set(ids).size, 9);
    for (const id of ids) assert.ok(ABILITIES[id], id);
    for (const act of D.actions) assert.ok(act.id === 'attack' || ABILITIES[act.id], act.id);
    // Lv1 から 使える
    const ch = newMonsterCompanion({ id: 'x', species: sp, level: 1 });
    assert.ok(learnedAbilities(ch).includes(own(sp)[0][1]), sp);
    assert.ok(BREED8_ABILITIES[own(sp)[0][1]].mp <= 4, `${sp}: はじめの 技の MP`);
  }
  assert.equal(seen.size, 24);
  const old = new Set(Object.entries(ABILITIES).filter(([id]) => !BREED8_ABILITIES[id]).map(([, x]) => x.name));
  for (const [id, x] of Object.entries(BREED8_ABILITIES)) {
    assert.equal(ABILITIES[id], x);
    assert.ok(x.kind === 'monster' && x.kana && x.mp > 0 && x.cast.includes('{a}') && x.name.length <= 8 && x.desc.length <= 80, id);
    assert.ok(!old.has(x.name), `${x.name}: 今の 技と 名前が かさなる`);
  }
});

test('役わり: 8しゅの 自分だけの 技の 手ざわりが ちがう（攻撃＋回復 ばかりに ならない）', () => {
  // 自分だけに かける 技（ひまわりの お日様チャージ）は べつ
  const kinds = (sp) => own(sp).filter(([, id]) => ABILITIES[id].target !== 'self').flatMap(([, id]) => partsOf(ABILITIES[id]).map((p) => p.type));
  const hurts = (sp) => kinds(sp).some((k) => k === 'phys' || k === 'magic'), heals = (sp) => kinds(sp).some((k) => ['heal', 'regen', 'revive', 'mpHeal'].includes(k));
  assert.deepEqual(NEW.filter((sp) => hurts(sp) && heals(sp)), [], '攻撃と 回復の 両方を 持つ 物は ない');
  assert.deepEqual(NEW.filter((sp) => !hurts(sp)).sort(), ['gakudan_sei', 'okashi_shiro'], '味方を 助ける 2しゅ');
  assert.ok(own('pururin_parade').every(([, id]) => partsOf(ABILITIES[id])[0].hits >= 3), '大行進: ぜんぶ 何回も 当たる');
  assert.ok(partsOf(ABILITIES.bd_nikkou).some((p) => p.type === 'charge'), '砲台: ためる');
  assert.ok(own('okashi_shiro').some(([, id]) => partsOf(ABILITIES[id]).some((p) => p.type === 'cover')), '城: かばう');
  assert.equal(new Set(partsOf(ABILITIES.bd_mitsu).map((p) => p.element)).size, 3, '本の竜: 3つの 属性');
});

test('強さ: のびの 合計・powerScore は 今の S の はばの 中（Lv60・100・130）。技の 強さも 今の いちばん 上まで', () => {
  const sum = (sp) => Object.values(MONSTER_FRIENDS[sp].growth).reduce((x, y) => x + y, 0);
  const ref = Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !MONSTERS_EVO[sp] && !MONSTERS_BREED8[sp] && rankOf(sp, MONSTERS) === 'S');
  const s0 = ref.map(sum);
  for (const sp of NEW) assert.ok(sum(sp) >= Math.min(...s0) && sum(sp) <= Math.max(...s0) + 1e-9, `${sp} ${sum(sp)}`);
  for (const L of [60, 100, 130]) {
    const p0 = ref.map((sp) => monsterPower(sp, L, 10, {})), hi = Math.max(...p0), lo = Math.min(...p0);
    for (const sp of NEW) { const p = monsterPower(sp, L, 10, {}); assert.ok(p >= lo && p <= hi, `${sp} Lv${L} ${Math.round(p)}（${Math.round(lo)}〜${Math.round(hi)}）`); }
  }
  const learned = new Set(Object.keys(MONSTER_FRIENDS).filter((sp) => !MONSTERS_BREED8[sp]).flatMap((sp) => MONSTER_FRIENDS[sp].learn.map((x) => x[1])));
  const list = [...learned, ...Object.keys(OUGI_ABILITIES)].filter((id) => ABILITIES[id] && ABILITIES[id].effect.type !== 'random');
  const top = (kind) => Math.max(...list.filter((id) => ABILITIES[id].target === kind).map(skillStdPower));
  for (const [id, x] of Object.entries(BREED8_ABILITIES)) {
    if (['enemy', 'enemies', 'ally', 'allies'].includes(x.target)) assert.ok(skillStdPower(id) <= top(x.target), `${x.name} ${skillStdPower(id)} > ${top(x.target)}`);
    for (const p of partsOf(x)) if (p.type === 'buff' && x.target !== 'self') assert.ok(!p.mult || p.mult <= 1.35, id);
  }
});

test('配合: 8つの 組は その 子だけを 生む（今の 特別な 配合と ぶつからない）。両親 Lv50 から。親は 第4部（第10〜13章）の 魔物', () => {
  assert.equal(RECIPES_BREED8.length, 8);
  assert.deepEqual(RECIPES_BREED8.map((r) => r.child).sort(), [...NEW].sort());
  assert.equal(new Set(RECIPES_BREED8.flatMap((r) => [r.a, r.b])).size, 16, '親は みんな ちがう');
  for (const r of RECIPES_BREED8) {
    for (const p of [r.a, r.b]) assert.ok(/^c1[0-3][a-d]_/.test(p) && MONSTER_FRIENDS[p] && !MONSTERS[p].boss, p);
    for (const [x, y] of [[r.a, r.b], [r.b, r.a]]) {
      const sp = (l1, l2) => breedCandidates(lv(x, l1), lv(y, l2), MONSTERS).items.filter((i) => SPECIAL_KINDS.includes(i.kind)).map((i) => i.sp);
      assert.deepEqual(sp(50, 50), [r.child], `${x}＋${y}`);
      assert.deepEqual(sp(49, 60), [], `${x}＋${y} Lv49`);
    }
    assert.equal(recipeHint(r.child, MONSTERS), `${MONSTERS[r.a].name} ＋ ${MONSTERS[r.b].name}（どちらもLv50以上）`);
  }
});

test('やせい・系統配合・まぜ配合には 出ない。図鑑に 1回ずつ。酒場の うわさは 両親を 知って いれば 出る', () => {
  const enc = JSON.stringify([ENC, NIGHT_ZONES]), o = bestiaryOrder(MONSTERS);
  for (const sp of NEW) {
    assert.ok(!enc.includes(`"${sp}"`), `${sp}: 出現表に いる`);
    assert.ok(MONSTERS[sp].breedOnly && !MONSTER_FRIENDS[sp].rate);
    assert.ok(!familyPool(MONSTERS[sp].race, MONSTERS).includes(sp));
    for (const r of Object.keys(RACE_NAMES)) assert.ok(!mixPool(MONSTERS[sp].race, r, MONSTERS).includes(sp));
    assert.equal(o.filter((x) => x === sp).length, 1);
  }
  const r = RECIPES_BREED8[0], hint = recipeHint(r.child, MONSTERS), seen = (...l) => ({ bestiary: Object.fromEntries(l.map((sp) => [sp, { n: 1 }])), kills: Object.fromEntries(l.map((sp) => [sp, 1])) });
  assert.ok(!breedRumors(seen(r.a), MONSTERS, 3).includes(hint));
  assert.ok(breedRumors(seen(r.a, r.b), MONSTERS, 3).includes(hint));
});

test('酒場の「作れる魔物から選ぶ」: 両親が Lv50 なら 出る。Lv49 では 出ない', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(1398), rateLimit: false });
  const bot = new Bot(world, 'ハル');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.level = 60; c.exp = expForLevel(60);
  c.flags.monster_bond = true;
  const r = RECIPES_BREED8[7], a = addMonsterEntry(c, r.a, 50), b = addMonsterEntry(c, r.b, 49);
  assert.ok(a.ok && b.ok);
  const ask = async () => {
    const res = () => bot.msgs.filter((m) => m.t === 'svcRes'), n = res().length;
    bot.send({ t: 'svc', kind: 'tavern', action: 'breedFinder', low: true });
    for (let i = 0; i < 2000 && res().length === n; i++) await new Promise((ok) => setTimeout(ok, 5));
    return res().pop().finder.kids.map((k) => k.sp);
  };
  assert.ok(!(await ask()).includes(r.child));
  b.char.exp = expForLevel(50); b.char.level = 50;
  assert.ok((await ask()).includes(r.child));
});

test('戦い: 24の 技が ぜんぶ 使えて はたらく。ことばに undefined などが 出ない', () => {
  for (const [id, a] of Object.entries(BREED8_ABILITIES)) {
    const sp = NEW.find((x) => own(x).some((y) => y[1] === id));
    const mk = (i, s) => ({ char: newMonsterCompanion({ id: `m${i}`, name: `なかま${i}`, species: s, level: 120 }), kind: 'monster', auto: true, tactics: 'balanced' });
    const b = new Battle({ rng: makeRng(11), allies: [mk(1, sp), mk(2, 'wolf'), mk(3, 'golem')], enemies: ['wolf', 'goblin', 'wolf'], canFlee: false });
    const me = b.allies[0];
    for (const f of b.enemies) f.hp = f.maxHp = 99999;
    b.allies[1].hp = 5; b.allies[1].mp = 0;
    const mp = me.mp, ev = { lines: [], upd: [] };
    b.cur = ev;
    b.perform(me, { type: 'ability', id, target: a.target === 'enemy' ? b.enemies[0].id : a.target === 'ally' ? b.allies[1].id : undefined }, ev);
    assert.ok(ev.lines.length >= 2, `${a.name}: ${ev.lines}`);
    assert.ok(!/undefined|NaN|\{[at]\}/.test(ev.lines.join()), `${a.name}: ${ev.lines}`);
    const ps = partsOf(a), hurt = ps.some((p) => p.type === 'phys' || p.type === 'magic');
    if (!ps.some((p) => p.type === 'mpHeal')) assert.equal(me.mp, mp - a.mp, a.name);
    if (hurt) assert.ok(b.enemies.some((f) => f.hp < 99999), `${a.name}: ダメージ`);
    if (a.target !== 'self' && ps.some((p) => p.type === 'heal')) assert.ok(b.allies[1].hp > 5, a.name);
    if (ps.some((p) => p.type === 'charge')) assert.ok(me.charge > 1, a.name);
    if (a.target === 'allies' && ps.some((p) => p.type === 'buff')) assert.ok(Object.keys(b.allies[1].buffs).length > 0, a.name);
    if (id === 'bd_mitsu') assert.equal((ev.results || []).filter((r) => r.id === b.enemies[0].id && r.dmg > 0).length, 3, '炎・氷・雷の 3回');
  }
});

test('オートの 本の竜: 三つの章は 3つの 合計の ダメージで えらぶ（aiSum）', () => {
  let n = 0;
  for (let k = 0; k < 6; k++) {
    const mk = (i, s) => ({ char: newMonsterCompanion({ id: `m${i}`, name: `なかま${i}`, species: s, level: 58 }), kind: 'monster', auto: true, tactics: 'aggressive' });
    const b = new Battle({ rng: makeRng(40 + k), allies: [mk(1, 'hon_ryu'), mk(2, 'golem')], enemies: ['wolf', 'wolf', 'wolf'], canFlee: false });
    for (const f of b.enemies) f.hp = f.maxHp = 99999;
    const pf = b.perform.bind(b);
    b.perform = (c, cmd, ...r) => { if (c === b.allies[0] && cmd.id === 'bd_mitsu') n++; return pf(c, cmd, ...r); };
    for (let t = 0; t < 20000; t += 50) b.tick(50);
  }
  assert.ok(n > 0, 'いちども えらばない');
});

// ───────────── 技の 絵 ─────────────
const ALLY = /^(self|ally|allies|deadAlly|deadAllies)$/;
test('M2 の 絵: 24の 技に 1つずつ ちがう 動き。色・背景・小物が ある。ほかの 表と かさならない。Lv1 の 技は 短い', () => {
  const ids = Object.keys(BREED8_ABILITIES), bad = [];
  assert.deepEqual(m2Ids().sort(), [...ids].sort());
  assert.deepEqual(Object.keys(M2_STAR).sort(), [...ids].sort());
  assert.equal(new Set([...Object.values(M1), ...Object.values(M2)].map((v) => v[0])).size, 54, '動きの 名前');
  assert.equal(new Set(Object.values(M2).map((v) => String(v[3].f))).size, 24, '動きの 中み');
  for (const id of ids) {
    const d = m2Def(id), r = d.row, first = own(M2_STAR[id][0]).find((y) => y[1] === id);
    assert.equal(skDef(id), d);
    if (k1Def(id) || k2Def(id) || m1Def(id)) bad.push(`${id}: ほかの 表にも ある`);
    if (!COL[d.col]) bad.push(`${id}: 色 ${d.col}`);
    if (!BG[r.bg]) bad.push(`${id}: 背景 ${r.bg}`);
    for (const k of ['i', 'o', 'bits', 'rise']) for (const n of [].concat(r[k] ?? [])) if (!PROPS[n]) bad.push(`${id}: 小物 ${n}`);
    for (const m of `${M2[id][3].u}${M2[id][3].f}`.matchAll(/[PB]\((?:x|x, c), '(\w+)'/g)) if (!PROPS[m[1]]) bad.push(`${id}: 小物 ${m[1]}`);
    if (!first) { bad.push(`${id}: ${M2_STAR[id][0]} は 覚えない`); continue; }
    const T = k1Time(d);
    if (!(T.len >= 800 && T.len <= (first[0] === 1 ? 1100 : 1400) && T.hit >= 300 && T.hit <= 650)) bad.push(`${id}: ${T.hit} ${T.len}`);
    if (d.lg !== (first[0] > 1)) bad.push(`${id}: Lv1 の 技は 小さく`);
  }
  assert.deepEqual(bad, []);
});

test('M2 の 絵: 敵 1・3・5体、味方 1・4人、速い・おそい、大きな ボスで エラーなく かけて、おわる', () => {
  const bad = [];
  for (const id of m2Ids()) {
    const d = m2Def(id), a = BREED8_ABILITIES[id], party = ALLY.test(a.target), both = !party && partsOf(a).some((p) => p.target === 'allies');
    for (const [pts, tempo, pops, big] of party ? [[ALLY1, 1, 1, false], [ALLY4, 2, 1, true]] : [[ONE, 1, 7, false], [THREE, 0.6, 1, false], [THREE, 1, 3, false], [FIVE, 2, 5, true]]) {
      const fx = new Effects();
      fx.tempo = tempo;
      const { ctx, log } = fakeCtx();
      let t = 0;
      try {
        const T = playK1(fx, d, { foes: party ? [] : pts, allies: party ? pts : both ? ALLY4 : [], from: ALLY_FROM, pops, dmg: !party, dur: 1500 / tempo, tempo, big, user: M2_STAR[id][0] });
        assert.ok(fx.parts.some((p) => p.under), `${id}: 背景`);
        while (fx.parts.length && t < 6000) { fx.update(16); t += 16; if (t % 48 === 0) { drawUnder(fx, ctx); fx.draw(ctx); } }
        if (t > T.len / tempo + 500) bad.push(`${id}: ${t}ms まで 残る`);
      } catch (e) { bad.push(`${id}: ${String(e.stack || e).slice(0, 300)}`); }
      if (log.nan.length) bad.push(`${id}: NaN ${[...new Set(log.nan)]}`);
      if (log.neg.length) bad.push(`${id}: マイナスの 半径 ${[...new Set(log.neg)]}`);
    }
  }
  assert.deepEqual(bad.slice(0, 12), []);
});

test('技の 絵の 主役は 今の 姿: 進化しても 前の 技は 今の 姿で 出る。小物の 顔も 姿ごとに かわる', () => {
  assert.equal(starOf('kinoko_daiou', 'genkotsu_kinoko'), 'kinoko_daiou');
  assert.equal(starOf('wolf', 'genkotsu_kinoko'), 'genkotsu_kinoko', '技を 受けついだ ほかの 魔物なら 持ち主の 絵');
  assert.equal(starOf(null, 'hon_ryu'), 'hon_ryu');
  for (const [sp, m] of Object.entries(SWAP)) { assert.ok(MONSTERS[sp], sp); for (const [k, v] of Object.entries(m)) assert.ok(PROPS[k] && PROPS[v], `${sp} ${k} ${v}`); }
  assert.match(readFileSync(new URL('../public/js/client/battle.js', import.meta.url), 'utf8'), /user: actor\?\.species \|\| null/);
});

test('文字: 絵の 中の 字は ひらがな・カタカナ・記号だけ。お知らせは 会い方の ヒントだけ（名前は 書かない）', () => {
  for (const f of ['skfx-m2-props', 'skfx-m2']) {
    const src = readFileSync(new URL(`../public/js/client/render/${f}.js`, import.meta.url), 'utf8').replace(/export const M2_STAR = \{[\s\S]*?\n\};/, '');
    assert.deepEqual(kanjiProblems(src, f), []);
  }
  const n = NEWS.find((x) => x.id === 'r139-breed');
  assert.ok(n && n.title.length <= 14 && n.text.length <= 170);
  for (const r of RECIPES_BREED8) for (const sp of [r.a, r.b, r.child]) assert.ok(!n.text.includes(MONSTERS[sp].name), sp);
  assert.equal(Object.keys(FRIENDS_BREED8).length, 8);
});
