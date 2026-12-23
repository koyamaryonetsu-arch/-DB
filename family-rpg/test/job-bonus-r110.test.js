// 第110回 P班: 職業レベルの ボーナス（docs/plan-r110-power.md の 2・shared/job-bonus.js）
// 第112回 B班: ランク・系統の 効き方を やめて「マスター前は その 職業の 時だけ・マスター後は いつでも」に なおした（docs/plan-r112-passive.md）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle, atbRate, jbHealMul } from '../public/js/shared/battle.js';
import { newCharacter, computeStats, mpCost, fullHeal } from '../public/js/shared/stats.js';
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL, JOB_TOP_LEVEL, jobAncestry, jobBattlesForLevel } from '../public/js/shared/data/jobs.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import {
  growthOf, jobGrants, grantAt, bonusActive, jobBonus, hiddenBonus, nextGrant, HIDDEN, HIDDEN_KEYS, GROW_STATS, STAT_CAP, STAT_STEP, capOf, SPELL_CRIT_MULT, masterShare, masterRate, tierCapOf,
} from '../public/js/shared/job-bonus.js';
import { makeRng } from '../public/js/shared/rng.js';

function char(job, level = 50, jobs = {}) {
  const c = newCharacter({ id: 'p', name: 'p', look: {}, job: 'warrior' });
  c.level = level;
  c.jobs = {};
  for (const [j, lv] of Object.entries({ [job]: 1, ...jobs })) c.jobs[j] = { lv, b: jobBattlesForLevel(lv, JOBS[j].tier) };
  c.job = job;
  fullHeal(c);
  return c;
}
const tierOf = (j) => JOBS[j].tier || 0;

test('210の 職業 全部に 伸びる 物（3〜4つ: 得意な 強さ 1〜2 ＋ 見えない 値 2）', () => {
  assert.equal(ALL_JOBS.length, 210);
  const used = new Set();
  for (const j of Object.keys(JOBS)) {
    const g = growthOf(j);
    assert.ok(g.length >= 3 && g.length <= 4, `${j}: ${g}`);
    assert.equal(new Set(g).size, g.length, `${j}: 同じ 物が ない`);
    const st = g.filter((k) => GROW_STATS.includes(k)), hid = g.filter((k) => HIDDEN[k]);
    assert.ok(st.length >= 1 && st.length <= 2, `${j}: 強さ ${st}`);
    assert.equal(hid.length, 2, `${j}: 見えない 値 ${hid}`);
    assert.equal(st.length + hid.length, g.length);
    g.forEach((k) => used.add(k));
  }
  // 見えない 値は 14こ ぜんぶ どこかの 職業で のびる
  for (const k of HIDDEN_KEYS) assert.ok(used.has(k), k);
  assert.equal(HIDDEN_KEYS.length, 14);
  // 目立つ 職業（手で 決めた）
  assert.deepEqual(growthOf('warrior'), ['str', 'crit', 'def', 'guard']);
  assert.deepEqual(growthOf('mage'), ['mag', 'spellCrit', 'mp', 'spellMp']);
  assert.deepEqual(growthOf('priest'), ['heal', 'spellHeal', 'mp', 'revive']);
});

test('技を 覚える レベルは 何も 増えない・覚えない レベルは 伸びる 物が 全部 1だんずつ', () => {
  for (const j of Object.keys(JOBS)) {
    const learn = new Set(JOBS[j].learn.map(([l]) => l));
    const gs = jobGrants(j);
    const g = growthOf(j);
    gs.forEach((x) => {
      assert.ok(!learn.has(x.lv), `${j} Lv${x.lv}`);
      assert.ok(x.lv >= 2 && x.lv <= JOB_TOP_LEVEL);
      assert.deepEqual(x.keys, g);
      assert.equal(x.scope, undefined, 'ランク・系統の 分けは もう ない（第112回）');
    });
    const top = (JOBS[j].tier || 0) >= 2 ? JOB_TOP_LEVEL : JOB_MAX_LEVEL;
    for (let lv = 2; lv <= JOB_TOP_LEVEL; lv++) assert.equal(!!grantAt(j, lv), lv <= top && !learn.has(lv), `${j} Lv${lv}`);
  }
  // 技を 覚える レベルに 上がっても 強さは かわらない（戦士は Lv1〜8・10 で 技。Lv9 だけ 力・身の守り +1%・会心・ガード +0.5%）
  const at = (lv) => computeStats(char('warrior', 50, { warrior: lv }));
  assert.deepEqual(at(8), at(2));
  assert.ok(at(9).str > at(8).str && at(9).def > at(8).def);
  assert.equal(at(9).jb.crit, 0.005);
  assert.equal(at(9).jb.guard, 0.005);
  assert.deepEqual(at(10), at(9));
  assert.deepEqual(nextGrant(char('warrior', 50, { warrior: 8 }), 'warrior'), { lv: 9, keys: ['str', 'crit', 'def', 'guard'], steps: { str: STAT_STEP, crit: 0.005, def: STAT_STEP, guard: 0.005 }, capped: [], master: false });
  assert.deepEqual(nextGrant(char('warrior', 50, { warrior: 9 }), 'warrior'), { lv: 10, skill: true, master: true });
  assert.equal(nextGrant(char('warrior', 50, { warrior: 10 }), 'warrior', JOB_MAX_LEVEL), null);
});

// 第112回 B班: 前の「Lv2〜5 は 同じ ランク・Lv6〜 は 系統」の テストを 新しい きまりに なおした
test('マスター前の 分は その 職業の 時だけ・マスター後は どの 職業でも いつも 効く（第133回 G2: ほかの 職業の 時は 格の 率。その 職業に なる ために 極めた 職業は 100%）', () => {
  const sum = (o) => Object.values(o).reduce((x, y) => x + y, 0);
  // Lv9 までに ボーナスの ある 基本職 と、その 先の 上級職（前の 系統）・ほかの 上級職・同じ ランク・上の ランク
  const src = ALL_JOBS.find((j) => tierOf(j) === 0 && jobGrants(j).some((g) => g.lv < JOB_MAX_LEVEL) && ALL_JOBS.some((u) => tierOf(u) === 1 && jobAncestry(u).has(j)));
  const up = ALL_JOBS.find((j) => tierOf(j) === 1 && jobAncestry(j).has(src));
  const other = ALL_JOBS.find((j) => tierOf(j) === 1 && !jobAncestry(j).has(src));
  const same = ALL_JOBS.find((j) => j !== src && tierOf(j) === 0);
  const sup = ALL_JOBS.find((j) => tierOf(j) === 2);
  assert.ok(src && up && other && same && sup);
  // まだ マスターして いない（Lv9）: その 職業の 時だけ
  const nine = (cur) => jobBonus(char(cur, 50, { [src]: JOB_MAX_LEVEL - 1 })).raw;
  assert.ok(sum(nine(src)) > 0, 'その 職業の 時は 効く');
  for (const cur of [up, other, same, sup]) assert.deepEqual(nine(cur), {}, `${src} Lv9 → ${cur} には 効かない`);
  assert.ok(bonusActive(src, 9, src) && !bonusActive(src, 9, up) && !bonusActive(src, 9, same));
  // マスター（Lv10）: どの 職業でも いつも 効く（第133回 G2: ほかの 職業の 時は 格の 率。基本職 30%）
  const ten = (cur) => jobBonus(char(cur, 50, { [src]: JOB_MAX_LEVEL })).raw;
  const all = ten(src);
  assert.ok(sum(all) > sum(nine(src)) - 1e-9);
  //   その 職業に なる ために 極めた 職業（jobAncestry）は 100%
  for (const cur of [up, other, same, sup, 'loto_hero']) assert.deepEqual(ten(cur), jobAncestry(cur).has(src) ? all : masterShare(src), `${src} マスター → ${cur}`);
  assert.ok(jobAncestry(up).has(src) && !jobAncestry(other).has(src));
  assert.notDeepEqual(ten(up), ten(other));
  assert.ok(bonusActive(src, 10, other) && bonusActive(src, 25, sup));
  // マスターした 分は、もらった ぜんぶ（Lv2〜10）
  const want = {};
  for (const g of jobGrants(src)) for (const k of g.keys) want[k] = Math.round(((want[k] || 0) + (HIDDEN[k]?.step ?? STAT_STEP)) * 1e6) / 1e6;
  assert.deepEqual(all, want);
  // 試練の Lv11〜 の 分も マスターの 後 なので どの 職業でも（ほかの 職業の 時は 率と 格ごとの 上限）
  const h = (cur) => jobBonus(char(cur, 80, { hero: JOB_TOP_LEVEL })).raw;
  for (const [k, v] of Object.entries(h('hero'))) assert.ok(Math.abs(h('warrior')[k] - Math.min(v * masterRate('hero'), tierCapOf(k, 2))) < 1e-9, k);
  // 勇者の 先の 職業（ロトの勇者）の 時は 100%（格ごとの 上限まで）
  for (const [k, v] of Object.entries(h('hero'))) assert.ok(Math.abs(h('loto_hero')[k] - v) < 1e-9, k);
  assert.ok(sum(h('warrior')) > sum(jobBonus(char('warrior', 80, { hero: JOB_MAX_LEVEL })).raw));
  // ちがう 職業の プレビュー（cur を わたす）は その 職業に ついた 時と 同じ
  const p = char('warrior', 50, { [src]: JOB_MAX_LEVEL - 1, [up]: 5 });
  assert.deepEqual(jobBonus(p, src), jobBonus({ ...p, job: src }));
  assert.deepEqual(jobBonus(p, up).raw, jobBonus(char(up, 50, { [up]: 5 })).raw);
  // マスター前の 2つの 職業は まざらない・マスターした 物は たし算（ほかの 職業の 分は 率を かける）
  const m2 = char(up, 50, { [src]: JOB_MAX_LEVEL, [up]: 5 });
  const both = jobBonus(m2).raw;
  const mine = jobBonus(char(up, 50, { [up]: 5 })).raw;
  const share = all; // src は up に なる ために 極めた 職業（100%）
  for (const k of new Set([...Object.keys(share), ...Object.keys(mine)])) assert.ok(Math.abs((both[k] || 0) - (share[k] || 0) - (mine[k] || 0)) < 1e-9, k);
});

test('前の しくみ（JOB_BOOST・perLv・試練の 足し算）は もう 効かない', () => {
  // 第112回 B班: マスター前（Lv9）の 職業は、ほかの 職業の 時は 何も 足さない
  const plain = computeStats(char('mage', 80, { mage: 1 }));
  const many = char('mage', 80, { mage: 1 });
  for (const j of ['warrior', 'monk', 'battlemaster', 'paladin', 'hero', 'dragon_knight']) many.jobs[j] = { lv: JOB_MAX_LEVEL - 1, b: 999 };
  const s = computeStats(many);
  for (const k of ['maxHp', 'str', 'def', 'agi']) assert.equal(s[k], plain[k], k);
  // マスターすると、のびる 物の % だけ のびる（前の perLv の 足し算 ほど 大きく ない。上限 +30%）
  for (const j of ['warrior', 'monk', 'battlemaster', 'paladin', 'hero', 'dragon_knight']) many.jobs[j] = { lv: JOB_MAX_LEVEL, b: 999 };
  const m = computeStats(many);
  const t = jobBonus(many).total;
  assert.ok(t.str > 0 && m.str > plain.str, 'マスターした 戦士 などの 力の 分');
  assert.ok(m.str <= Math.ceil(plain.str * (1 + STAT_CAP)) + 2);
  // 試練の Lv11〜 は ボーナス（足し算では ない）
  const h10 = char('hero', 100, { hero: 10 }), h25 = char('hero', 100, { hero: 25 });
  const g = jobGrants('hero').filter((x) => x.lv > 10).length;
  assert.equal(g, 15, '勇者は Lv11〜25 で 技を 覚えない');
  const r10 = jobBonus(h10).raw, r25 = jobBonus(h25).raw;
  const add = Object.keys(r25).reduce((a, k) => a + (r25[k] - (r10[k] || 0)) / (HIDDEN[k]?.step ?? STAT_STEP), 0);
  // 15 レベル × のびる 物 4つ（力・会心・HP・かからない）
  assert.ok(Math.abs(add - 15 * growthOf('hero').length) < 1e-6, String(add));
  for (const k of growthOf('hero')) assert.ok(Math.abs((r25[k] - (r10[k] || 0)) - 15 * (HIDDEN[k]?.step ?? STAT_STEP)) < 1e-9, k);
});

test('1つの 値ごとの 上限', () => {
  const c = char('loto_hero', 120);
  for (const j of ALL_JOBS) c.jobs[j] = { lv: JOB_TOP_LEVEL, b: 999 };
  const b = jobBonus(c);
  let over = 0;
  for (const [k, v] of Object.entries(b.total)) {
    assert.ok(v <= capOf(k) + 1e-9, `${k} ${v}`);
    if (b.raw[k] > capOf(k)) over++;
  }
  assert.ok(over > 0, 'たくさん 極めると 上限に 届く 物が ある');
  assert.equal(STAT_CAP, 0.3);
  // 上限は 強さにも（HP は 基本 × 倍率 × (1 + のび + 上限) を こえない）
  const s = computeStats({ ...c, equip: {} , seeds: {} });
  const plain = computeStats({ ...char('loto_hero', 120), equip: {}, seeds: {} });
  assert.ok(s.maxHp <= Math.round(plain.maxHp * (1 + STAT_CAP) / 1) + 2, `${s.maxHp} ${plain.maxHp}`);
  for (const k of HIDDEN_KEYS) assert.ok(HIDDEN[k].cap > 0 && HIDDEN[k].step > 0 && HIDDEN[k].cap >= HIDDEN[k].step);
});

// ───── 見えない 値が 戦いで 効く ─────
function battleOf(job, jb = {}, enemies = ['goldoon'], seed = 1) {
  const c = char(job, 60, { [job]: 1 });
  const b = new Battle({ rng: makeRng(seed), allies: [{ char: c, auto: true, kind: 'support' }], enemies, canFlee: false });
  const a = b.allies[0];
  a.jb = { ...hiddenBonus(c), ...jb };
  for (const e of b.enemies) e.actions = [{ w: 1, id: 'm_nothing' }];
  return { b, a, e: b.enemies[0] };
}

test('戦いの 味方に 見えない 値（jb）が 入る', () => {
  const c = char('warrior', 60, { warrior: 10, mage: 10 });
  const b = new Battle({ rng: makeRng(1), allies: [{ char: c, auto: true, kind: 'support' }], enemies: ['goldoon'], canFlee: false });
  assert.deepEqual(b.allies[0].jb, hiddenBonus(c));
  assert.deepEqual(computeStats(c).jb, hiddenBonus(c));
});

test('会心: 会心の 出やすさで 会心が 出る', () => {
  const count = (crit) => {
    const { b, a, e } = battleOf('warrior', { crit });
    let n = 0;
    for (let i = 0; i < 400; i++) if (b.calcPhys(a, e, { mult: 1 }).crit) n++;
    return n;
  };
  const base = count(0), up = count(0.15);
  assert.ok(up > base + 30, `${base} → ${up}`);
});

test('かわす: 攻撃を かわす 率', () => {
  const miss = (evade) => {
    const { b, a, e } = battleOf('warrior', { evade });
    let n = 0;
    for (let i = 0; i < 600; i++) if (b.calcPhys(e, a, { mult: 1 }).miss) n++;
    return n;
  };
  assert.ok(miss(0.1) > miss(0) + 30);
});

test('受ける ダメージへり・弱点の ダメージ', () => {
  const hit = (jb, el) => {
    const { b, a, e } = battleOf('warrior', jb);
    const ev = { lines: [], upd: [] };
    if (el) {
      e.resist = { fire: 1.5 };
      e.hp = e.maxHp = 999999;
      return b.calcMagic(a, e, { base: [100, 100], element: el, fixed: true }, 1, true).dmg;
    }
    a.hp = a.maxHp = 9999;
    b.damage(e, a, 100, ev, {});
    return 9999 - a.hp;
  };
  assert.equal(hit({ guard: 0 }), 100);
  assert.equal(hit({ guard: 0.1 }), 90);
  const w0 = hit({ weak: 0 }, 'fire');
  assert.ok(w0 > 0);
  assert.ok(Math.abs(hit({ weak: 0.2 }, 'fire') / w0 - 1.2) < 0.02);
  // 弱点で ない 属性には 効かない
  const { b: b2, a: a2, e: e2 } = battleOf('mage', { weak: 0.2 });
  e2.resist = { ice: 1 };
  const { b: b3, a: a3, e: e3 } = battleOf('mage', { weak: 0 });
  e3.resist = { ice: 1 };
  assert.equal(b2.calcMagic(a2, e2, { base: [100, 100], element: 'ice' }, 1, true).dmg, b3.calcMagic(a3, e3, { base: [100, 100], element: 'ice' }, 1, true).dmg);
});

test('呪文の 会心（魔力の暴走）', () => {
  const { b, a, e } = battleOf('mage', { spellCrit: 1 });
  e.hp = e.maxHp = 999999;
  const ev = { lines: [], upd: [] };
  const eff = ABILITIES.mera.effect;
  const est = b.calcMagic(a, e, eff, 1, true).dmg;
  const d = b.magicHit(a, e, { ...eff, base: [est, est] }, ev, 1);
  assert.ok(ev.lines.includes('魔力が暴走した！'));
  assert.ok(d >= Math.round(b.calcMagic(a, e, eff, 1, true).dmg * SPELL_CRIT_MULT) - 2, String(d));
});

test('呪文・特技の 回復量（道具は 入らない）', () => {
  const { a } = battleOf('priest', { spellHeal: 0.3, skillHeal: 0.1 });
  assert.equal(jbHealMul(a, { ability: 'hoimi', id: a.id }), 1.3);
  assert.equal(jbHealMul(a, { ability: 'hustle', id: a.id }), 1.1);
  assert.equal(jbHealMul(a, { id: a.id }), 1);
  const amt = (spellHeal) => {
    const { b, a: x } = battleOf('priest', { spellHeal }, ['goldoon'], 7);
    x.maxHp = 9999;
    x.hp = 1;
    b.heal(x, x, { base: [100, 100], fixed: true }, { lines: [], upd: [], ability: 'hoimi', id: x.id }, 1);
    return x.hp - 1;
  };
  assert.equal(amt(0), 100);
  assert.equal(amt(0.3), 130);
});

test('消費MPへり（呪文・特技）', () => {
  const c = char('mage', 60, { mage: 1 });
  const base = mpCost(c, 'merazoma');
  // 魔法使いを Lv10 に（Lv2〜10 で 呪文の 消費MPへりを 1だん もらう か しらべる）
  const m = char('mage', 60, { mage: 10 });
  const cut = jobBonus(m).total.spellMp || 0;
  if (cut) assert.ok(mpCost(m, 'merazoma') <= base);
  // 上限の へりで かならず へる
  const big = char('sage', 80, { sage: 1 });
  for (const j of ALL_JOBS) big.jobs[j] = { lv: JOB_TOP_LEVEL, b: 999 };
  big.job = 'daikenja';
  const s = jobBonus(big).total;
  assert.ok(s.spellMp > 0);
  const plain = char('daikenja', 80, { daikenja: 1 });
  const ids = JOBS.daikenja.learn.map(([, x]) => x).filter((x) => ABILITIES[x]?.kind === 'spell' && mpCost(plain, x) * s.spellMp >= 1);
  assert.ok(ids.length, `${s.spellMp}`);
  for (const id of ids) {
    assert.equal(mpCost(big, id), Math.ceil(mpCost(plain, id) * (1 - s.spellMp) - 1e-9), id);
    assert.ok(mpCost(big, id) < mpCost(plain, id), id);
  }
  // 特技
  const sk = char('battlemaster', 80, { battlemaster: 1 });
  const skId = JOBS.battlemaster.learn.map(([, x]) => x).find((x) => ABILITIES[x]?.kind === 'skill' && ABILITIES[x].mp >= 8);
  const skBig = { ...big, job: 'battlemaster' };
  if (jobBonus(skBig).total.skillMp >= 0.15) assert.ok(mpCost(skBig, skId) < mpCost(sk, skId));
});

test('状態異常を かける 率・かからない 率', () => {
  const rate = (inflict, ward, fromEnemy) => {
    const { b, a, e } = battleOf('jester', { inflict, ward }, ['goldoon'], 3);
    let n = 0;
    for (let i = 0; i < 400; i++) {
      const [x, t] = fromEnemy ? [e, a] : [a, e];
      t.status = {};
      t.resist = {};
      if (b.tryStatus(x, t, { status: 'sleep', chance: 0.3, quiet: true }, { lines: [], upd: [] }, 1)) n++;
    }
    return n;
  };
  assert.ok(rate(0.3, 0, false) > rate(0, 0, false) + 60);
  assert.ok(rate(0, 0.4, true) < rate(0, 0, true) - 30);
});

test('行動ゲージの はやさ', () => {
  const { b, a } = battleOf('monk', { speed: 0 });
  const r0 = atbRate(a);
  a.jb.speed = 0.1;
  b.initAtb(); // 第138回: 速さは 戦いの みんなと ならして 決める（battle-tempo.js。1人なら ボーナスは そのまま）
  assert.ok(Math.abs(atbRate(a) / r0 - 1.1) < 1e-9);
});

test('行動ごとの MP回復（最大MPの わりあい・はしたは もちこす）', () => {
  const { b, a } = battleOf('sage', { mpRegen: 0.03 });
  a.maxMp = 100;
  a.mp = 0;
  const evs = [];
  for (let t = 0; t < 30000 && !evs.some((e) => e.t === 'act' && e.id === a.id); t += 50) evs.push(...b.tick(50));
  const acts = evs.filter((e) => e.t === 'act' && e.id === a.id).length;
  assert.ok(acts >= 1);
  assert.ok(a.mp >= 3 * acts - 3, `mp ${a.mp}`);
});

test('生き返らせた 時の HP', () => {
  const hp = (revive) => {
    const c = char('priest', 60, { priest: 1 });
    const d = char('warrior', 60, { warrior: 1 });
    d.id = 'q';
    d.name = 'q';
    const b = new Battle({ rng: makeRng(5), allies: [{ char: c, auto: true, kind: 'support' }, { char: d, auto: true, kind: 'support' }], enemies: ['goldoon'], canFlee: false });
    const [x, y] = b.allies;
    x.jb = { revive };
    y.alive = false;
    y.hp = 0;
    y.maxHp = 1000;
    b.applyAbility(x, ABILITIES.zao, { target: y.id }, { lines: [], upd: [] }, 1, [y]);
    return y.hp;
  };
  assert.equal(hp(0), 250);
  assert.equal(hp(0.5), 375);
});
