// 第133回 G2: マスターボーナスの 率（職業の 格）・格ごとの 上限・職業突破（docs/plan-r133-growth.md の 2・3）
//   ・その 職業の 時は 100%。ほかの 職業の 時は 基本職 30% / 上級職 50% / 超級職 70% / 伝説 85% / 幻 100%
//   ・ほかの 職業から 来る 分は 格ごとに 合わせて「全体の 上限 × 20% / 35% / 60% / 80% / 100%」まで
//   ・職業突破（試練を 越えた 数）1回で 率 +10%（100% まで）・その 職業の 技の 強さ +10%（どの 職業で 使っても）
//   ・見せ方（マスターの 知らせ・転職の 画面・メニュー・試練の番人）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCharacter, computeStats, fullHeal, jobPower, JOB_POWER } from '../public/js/shared/stats.js';
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL, JOB_TOP_LEVEL, TIER_NAMES, jobBattlesForLevel } from '../public/js/shared/data/jobs.js';
import { TRIALS } from '../public/js/shared/data/job-trials.js';
import { SKILL_UPS } from '../public/js/shared/data/skill-ups.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import {
  jobBonus, masterBonus, masterShare, masterRate, rateIn, tierOf, tierCapOf, capOf, trialPower, breakText, rateNote,
  TIER_RATE, TIER_CAP, STAT_CAP, HIDDEN, HIDDEN_KEYS, GROW_STATS,
} from '../public/js/shared/job-bonus.js';
import { jobUpBonus, growthSummary } from '../public/js/shared/world/growth.js';
import { checkFile } from '../tools/kanji-check.mjs';

function char(job, level = 80, jobs = {}) {
  const c = newCharacter({ id: 'p', name: 'p', look: {}, job: 'warrior' });
  c.level = level;
  c.jobs = {};
  for (const [j, v] of Object.entries({ [job]: 1, ...jobs })) {
    const [lv, tr] = Array.isArray(v) ? v : [v, 0];
    c.jobs[j] = { lv, b: jobBattlesForLevel(lv, JOBS[j].tier) };
    if (tr) c.jobs[j].tr = tr;
  }
  c.job = job;
  fullHeal(c);
  return c;
}
const near = (a, b) => Math.abs(a - b) < 1e-9;
const KEYS = [...GROW_STATS, ...HIDDEN_KEYS];
// その 格で マスターの ボーナスが ある 職業
const pick = (tier) => ALL_JOBS.find((j) => tierOf(j) === tier && Object.keys(masterBonus(j)).length);

// ───── 1. 格ごとの 率 ─────
test('率: 表の 数（基本職 30% / 上級職 50% / 超級職 70% / 伝説 85% / 幻 100%）', () => {
  assert.deepEqual(TIER_RATE, [0.3, 0.5, 0.7, 0.85, 1]);
  assert.deepEqual(TIER_CAP, [0.2, 0.35, 0.6, 0.8, 1]);
  assert.equal(TIER_NAMES.length, TIER_RATE.length);
  for (let t = 0; t < TIER_RATE.length; t++) {
    const j = pick(t);
    assert.ok(j, `格${t}`);
    assert.equal(masterRate(j), TIER_RATE[t], j);
  }
});

test('率: ほかの 職業の 時は 率を かける・その 職業の 時は 100%（どの 格も）', () => {
  for (let t = 0; t < TIER_RATE.length; t++) {
    const j = pick(t);
    const other = j === 'mage' ? 'priest' : 'mage';
    const lv = t >= 2 ? JOB_TOP_LEVEL : JOB_MAX_LEVEL;
    const c = char(other, 120, { [j]: lv });
    const full = masterBonus(j, lv);
    const got = jobBonus(c).raw;
    for (const [k, v] of Object.entries(full)) assert.ok(near(got[k], Math.min(v * TIER_RATE[t], tierCapOf(k, t))), `${j} ${k}: ${got[k]}`);
    // その 職業の 時は 100%（own）
    const mine = jobBonus(c, j);
    assert.deepEqual(mine.raw, full, j);
    assert.deepEqual(mine.own, full, j);
    assert.ok(mine.tiers.every((x) => !x.jobs.length));
  }
  // 1人の キャラで: 基本職 1つ ＋ 上級職 1つ（上限に とどかない）
  const c = char('mage', 80, { warrior: 10, battlemaster: 10 });
  const r = jobBonus(c).raw;
  assert.ok(near(r.str, 0.01 * 0.3 + masterBonus('battlemaster').str * 0.5), String(r.str));
  assert.equal(rateNote('warrior'), '基本職は30%');
  assert.equal(rateNote('hero'), '超級職は70%');
});

test('率: 今の 職業に なる ために 極めた 職業（転職の 条件を さかのぼった 職業）は 100%・格の 上限の 外', () => {
  // 勇者の 道: 戦士・武闘家・バトルマスター など（jobs.js の jobAncestry）。物語の ボスの 物さし（tools/sim-jobs.mjs の jobChar）と 同じ
  const c = char('hero', 100, { hero: 10, warrior: 10, battlemaster: 10, railman: 10, pirate: 10 });
  const r = jobBonus(c);
  const own = (k) => ['hero', 'warrior', 'battlemaster'].reduce((a, j) => a + (masterBonus(j)[k] || 0), 0);
  for (const k of ['str', 'hp', 'crit']) assert.ok(near(r.own[k] || 0, own(k)), k);
  assert.deepEqual(r.tiers[0].jobs, ['railman']);
  assert.deepEqual(r.tiers[1].jobs, ['pirate']);
  assert.ok(near(r.tiers[0].sum.def, 0.01 * 0.3), '鉄道員 30%');
  assert.ok(near(r.tiers[1].sum.str, masterBonus('pirate').str * 0.5), '海賊 50%');
  // 魔法使いの 時は 戦士も バトルマスターも ふつうの 率
  const m = jobBonus(c, 'mage');
  assert.ok(near(m.tiers[1].sum.str, (masterBonus('battlemaster').str + masterBonus('pirate').str) * 0.5));
  assert.equal(rateIn('warrior', 'hero'), 1);
  assert.equal(rateIn('warrior', 'mage'), 0.3);
  assert.equal(rateIn('hero', 'loto_hero'), 1);
  assert.equal(rateIn('hero', 'daikenja', 2), 0.9);
  // 「ほかの超級職を N つ」が 条件の 道（ロトの勇者 など）は 超級職 ぜんぶ 100%（ただし 格の 上限は ある）
  assert.equal(rateIn('god_hand', 'loto_hero'), 1);
  const l = jobBonus(char('loto_hero', 150, { god_hand: 25, dragon_knight: 25, sword_master: 25 }));
  assert.ok(near(l.tiers[2].used.str, Math.min(l.tiers[2].sum.str, tierCapOf('str', 2))) && l.tiers[2].sum.str > tierCapOf('str', 2));
});

// ───── 2. 格ごとの 上限 ─────
test('上限: 基本職を たくさん マスターしても、基本職から 来る 分は 全体の 上限の 20% まで', () => {
  const c = char('mage', 120);
  for (const j of ALL_JOBS.filter((x) => tierOf(x) === 0)) c.jobs[j] = { lv: JOB_MAX_LEVEL, b: 999 };
  c.jobs.mage = { lv: 1, b: 0 };
  const b = jobBonus(c);
  const t0 = b.tiers[0];
  assert.ok(t0.jobs.length >= 20);
  for (const k of Object.keys(t0.sum)) {
    assert.ok(near(t0.cap[k], capOf(k) * 0.2), k);
    assert.ok(t0.used[k] <= t0.cap[k] + 1e-9 && near(t0.used[k], Math.min(t0.sum[k], t0.cap[k])), k);
    assert.ok(near(b.raw[k], t0.used[k]), k);
  }
  // 力は 上限（+30% × 20% ＝ +6%）に とどく
  assert.ok(t0.sum.str > 0.06);
  assert.ok(near(b.total.str, 0.06));
  // 前の きまり（100%・格の 上限 なし）なら その 何倍も あった
  const old = Object.entries(c.jobs).reduce((a, [j, info]) => a + (j === 'mage' ? 0 : masterBonus(j, info.lv).str || 0), 0);
  assert.ok(old > 0.06 * 3, String(old));
});

test('上限: 格ごとに べつべつ・合わせて 全体の 上限（STAT_CAP・HIDDEN の cap）は 今の まま', () => {
  const big = char('mage', 180);
  for (const j of ALL_JOBS) big.jobs[j] = { lv: JOB_TOP_LEVEL, b: 999, tr: TRIALS.length };
  big.jobs.mage = { lv: 1, b: 0 };
  const b = jobBonus(big);
  for (let t = 0; t < TIER_CAP.length; t++) {
    for (const k of Object.keys(b.tiers[t].sum)) assert.ok(near(b.tiers[t].cap[k], capOf(k) * TIER_CAP[t]) && b.tiers[t].used[k] <= b.tiers[t].cap[k] + 1e-9, `${t} ${k}`);
  }
  for (const k of KEYS) {
    if (!(k in b.raw)) continue;
    const sum = b.tiers.reduce((a, x) => a + (x.used[k] || 0), 0);
    assert.ok(near(b.raw[k], sum), k);
    assert.ok(near(b.total[k], Math.min(capOf(k), b.raw[k])), k);
  }
  assert.equal(b.total.str, STAT_CAP);
  assert.equal(b.total.crit, HIDDEN.crit.cap);
  // 今の 職業の 分は 格の 上限の 外（100%・全体の 上限 だけ）
  const h = char('hero', 180, { hero: [JOB_TOP_LEVEL, 3] });
  for (const j of ALL_JOBS.filter((x) => tierOf(x) === 0)) h.jobs[j] = { lv: JOB_MAX_LEVEL, b: 999 };
  const hb = jobBonus(h);
  // 勇者に なるまでに 極めた 基本職（戦士・武闘家 など）も own
  assert.ok(near(hb.own.str, masterBonus('hero', JOB_TOP_LEVEL).str + masterBonus('warrior').str + masterBonus('monk').str));
  assert.ok(!hb.tiers[0].jobs.includes('warrior') && hb.tiers[0].jobs.includes('railman'));
  assert.ok(near(hb.raw.str, hb.own.str + hb.tiers[0].used.str));
});

test('上限: 今の セーブの 形の まま（char.jobs の lv・tr から 計算。セーブは 変わらない）', () => {
  const c = char('priest', 100, { warrior: 10, monk: 10, hero: [20, 2] });
  const before = JSON.stringify(c);
  computeStats(c);
  jobBonus(c);
  jobPower(c, 'hr_gigadein');
  assert.equal(JSON.stringify(c), before);
});

// ───── 3. 職業突破 ─────
test('突破: 1回で 率 +10%（100% まで）・超級 70→80→90→100%・伝説 85→95→100%', () => {
  const sup = pick(2), leg = pick(3), ph = pick(4);
  assert.deepEqual([0, 1, 2, 3].map((n) => masterRate(sup, n)), [0.7, 0.8, 0.9, 1]);
  assert.deepEqual([0, 1, 2, 3].map((n) => masterRate(leg, n)), [0.85, 0.95, 1, 1]);
  assert.deepEqual([0, 1, 2, 3].map((n) => masterRate(ph, n)), [1, 1, 1, 1]);
  // 試練の ない 職業（基本職・上級職）は tr が あっても 数えない
  const c0 = char('mage', 80, { warrior: 10 });
  c0.jobs.warrior.tr = 3;
  assert.deepEqual(jobBonus(c0).raw, masterShare('warrior'));
  // 勇者 Lv20 突破2 は ほかの 職業で 90%
  const c = char('mage', 120, { hero: [20, 2] });
  const r = jobBonus(c).raw;
  for (const [k, v] of Object.entries(masterBonus('hero', 20))) assert.ok(near(r[k], Math.min(v * 0.9, tierCapOf(k, 2))), k);
  // 突破を ふやすと 強く なる（いつも 効く 分）
  const c3 = char('mage', 120, { hero: [20, 3] });
  assert.ok(jobBonus(c3).raw.hp > r.hp);
});

test('突破: その 職業で 覚えた 技の 強さ +10% / +20% / +30%（どの 職業で 使っても）', () => {
  assert.equal(trialPower(0), 1);
  assert.ok(near(trialPower(3), 1.3));
  const base = 1 + JOB_POWER * (JOB_MAX_LEVEL - 1);
  for (const tr of [0, 1, 2, 3]) {
    const lv = tr ? TRIALS[tr - 1].cap : JOB_MAX_LEVEL;
    for (const cur of ['hero', 'warrior', 'mage']) {
      const c = char(cur, 120, { hero: [lv, tr] });
      assert.ok(near(jobPower(c, 'hr_gigadein'), base * (1 + 0.1 * tr)), `突破${tr} ${cur}`);
    }
  }
  // ほかの 職業の 技には 効かない
  const c = char('hero', 120, { hero: [25, 3], warrior: 10 });
  const w = JOBS.warrior.learn.map(([, id]) => id)[0];
  assert.ok(near(jobPower(c, w), base));
  // 上位の 技（data/skill-ups.js）は もとの 技の 職業の 突破も うけつぐ
  const [up, from] = Object.entries(SKILL_UPS).find(([, f]) => (JOBS[ABILITIES[f]?.job]?.tier || 0) >= 2) || [];
  assert.ok(up);
  {
    const fj = ABILITIES[from].job;
    const c2 = char('mage', 150, { [fj]: [25, 3] });
    assert.ok(jobPower(c2, up) >= base * 1.3 - 1e-9, `${up} ← ${from}`);
  }
});

// ───── 4. 見せ方 ─────
test('文: 突破の 文・マスターの 知らせ・Lv11〜 の 行', () => {
  assert.equal(breakText('hero', 2), '突破2：技の強さ+20%・いつも効く率90%');
  assert.equal(breakText('hero', 1), '突破1：技の強さ+10%・いつも効く率80%');
  assert.equal(breakText('hero', 3), '突破3：技の強さ+30%・いつも効く率100%');
  assert.equal(breakText('hero', 0), '');
  const leg = pick(3);
  assert.equal(breakText(leg, 1), '突破1：技の強さ+10%・いつも効く率95%');
  // マスターの 知らせ（率を かけた 数と「（基本職は30%）」）
  const w = jobUpBonus('warrior', 9, 10, '戦士');
  assert.equal(w.master, 'これからは、どの職業でも\n力+0.3%・身の守り+0.3%・会心の出やすさ+0.2%・受けるダメージへり+0.2%（基本職は30%。戦士の先の職業の時は100%）');
  const bm = jobUpBonus('battlemaster', 9, 10, 'バトルマスター');
  assert.ok(bm.master.endsWith('（上級職は50%。バトルマスターの先の職業の時は100%）') && bm.master.includes('力+2.5%'), bm.master);
  // 先の 職業が ない 職業（幻の職業）は 率だけ
  const ph = pick(4);
  assert.ok(jobUpBonus(ph, 9, 10, 'X').master.endsWith('（幻の職業は100%）'));
  // Lv11〜（試練の あと）の 行
  assert.equal(jobUpBonus('hero', 15, 16, '勇者', 2).line, 'ボーナス：最大HP+1%・力+1%・会心の出やすさ+0.5%・状態異常にかからない率+1%（勇者の時。ほかの職業の時は90%）');
  // 戦いの あとの まとめ（who の tr を 見る）
  const g = growthSummary('ユウ', [], [{ job: 'hero', lv: 16, gains: {}, learned: [] }], { jobs: { hero: { lv: 16, tr: 2 } } });
  assert.ok(g.lines.includes('ボーナス：最大HP+1%・力+1%・会心の出やすさ+0.5%・状態異常にかからない率+1%（勇者の時。ほかの職業の時は90%）'), g.lines.join('/'));
});

// 小さな まねっこの DOM（textContent だけ 見る）
class FakeEl {
  constructor(tag) { this.tag = tag; this.kids = []; this.className = ''; this._t = ''; this.style = {}; this.attrs = {}; this.classList = { add() {}, toggle() {} }; }
  set textContent(v) { this._t = String(v); this.kids = []; }
  get textContent() { return this._t + this.kids.map((k) => k.textContent).join(''); }
  append(...xs) { this.kids.push(...xs); }
  get childNodes() { return this.kids; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener() {}
}
class FakeText { constructor(t) { this.textContent = t; } }
function withDom(fn) {
  const keep = { document: globalThis.document, Node: globalThis.Node };
  globalThis.Node = FakeEl;
  globalThis.document = { createElement: (t) => new FakeEl(t), createTextNode: (t) => new FakeText(t), getElementById: () => true, head: { append() {} } };
  try {
    return fn();
  } finally {
    globalThis.document = keep.document;
    globalThis.Node = keep.Node;
  }
}
const textOf = (box) => box.kids.map((k) => k.textContent).join('\n');

test('画面: 転職の 画面（神殿）に 格ごとの 合計と 上限・職業突破・率の せつめい', async () => {
  const { bonusBox } = await import('../public/js/client/ui/job-bonus-view.js');
  // 戦士は 勇者に なる ために 極めた 職業（100%）・鉄道員は ちがう（30%）・海賊も ちがう（50%）
  const c = char('mage', 120, { warrior: 10, railman: 10, pirate: 10, hero: [20, 2] });
  const t = withDom(() => textOf(bonusBox(c, 'hero')));
  assert.ok(t.includes('格ごとの合計と上限'), t);
  assert.ok(t.includes('勇者と、勇者になるまでに極めた職業（100%）'), t);
  assert.ok(t.includes('基本職から（1つ・30%）') && t.includes('上級職から（1つ・50%）'), t);
  assert.ok(/身の守り\+0\.3%（上限は\+6%）/.test(t), t);
  assert.ok(t.includes('勇者になるために極めた職業は100%'), t);
  assert.ok(t.includes('職業突破　突破2：技の強さ+20%・いつも効く率90%'), t);
  assert.ok(t.includes('三の試練を越えたら　突破3：技の強さ+30%・いつも効く率100%'), t);
  assert.ok(t.includes('基本職30%・上級職50%・超級職70%・伝説の職業85%・幻の職業100%。職業突破1回で+10%'), t);
  assert.ok(t.includes('マスターしたので、どの職業でも：') && t.includes('（超級職は90%。勇者の先の職業の時は100%）'), t);
  // まだ 突破して いない 超級職・試練の ない 職業
  const t2 = withDom(() => textOf(bonusBox(char('mage', 80, { daikenja: 10 }), 'daikenja')));
  assert.ok(t2.includes('職業突破　まだない（いつも効く率70%）') && t2.includes('一の試練を越えたら　突破1：技の強さ+10%・いつも効く率80%'), t2);
  const t3 = withDom(() => textOf(bonusBox(char('mage', 80, {}), 'warrior')));
  assert.ok(!t3.includes('職業突破　') && t3.includes('マスターしたら、どの職業でも：') && t3.includes('（基本職は30%。戦士の先の職業の時は100%）'), t3);
});

test('画面: メニュー（強さ）に 格ごとの 合計と 上限・職業突破の 行', async () => {
  const { nowBonusBox } = await import('../public/js/client/ui/job-bonus-view.js');
  const { trialStatusBox, breakRowsOf } = await import('../public/js/client/ui/job-trials.js');
  const c = char('hero', 120, { railman: 10, hero: [20, 2], daikenja: [15, 1] });
  const t = withDom(() => textOf(nowBonusBox(c)));
  assert.ok(t.includes('格ごとの合計と上限') && t.includes('基本職から（1つ・30%）') && t.includes('超級職から（1つ・80%）'), t);
  const rows = breakRowsOf(c);
  assert.deepEqual(rows.map((r) => r.job), ['hero', 'daikenja'], '今の 職業が 先');
  assert.equal(rows[0].text, '突破2：技の強さ+20%・いつも効く率90%');
  const s = withDom(() => textOf(trialStatusBox(c)));
  assert.ok(s.includes('勇者　突破2：技の強さ+20%・いつも効く率90%') && s.includes('大賢者　突破1：技の強さ+10%・いつも効く率80%'), s);
  // 突破して いない 人は 行が ない
  assert.deepEqual(breakRowsOf(char('hero', 60, { hero: 10 })), []);
});

test('漢字: 新しい 文（4項目 0件）・ネタバレの 名前を 出さない', () => {
  const files = ['public/js/shared/job-bonus.js', 'public/js/shared/world/growth.js', 'public/js/shared/world/job-trials.js', 'public/js/client/ui/job-bonus-view.js', 'public/js/client/ui/job-trials.js'];
  for (const f of files) {
    const p = new URL(`../${f}`, import.meta.url).pathname;
    assert.deepEqual(checkFile(p), [], f);
  }
  for (const s of [breakText('hero', 2), jobUpBonus('warrior', 9, 10).master]) for (const w of ['ソリトゥス', 'カイ']) assert.ok(!s.includes(w));
});
