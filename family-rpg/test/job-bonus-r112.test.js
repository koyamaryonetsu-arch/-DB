// 第112回 B班: 職業の ボーナスを「その 職業の 時」と「マスターで いつでも」に（docs/plan-r112-passive.md）
//   ・新しい きまり（マスター前は その 職業の 時だけ・マスター後は どの 職業でも・上限）
//   ・職業の レベルアップの 知らせに ふえた ボーナス・マスターの 知らせに いつでも 効く 合計（サーバー・ひとりモード・修行の書）
//   ・転職の 画面の プレビュー（この 職業に なったら）・メニューの「強さ」（今の 合計だけ。わけの 言葉は 出さない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newCharacter, computeStats, fullHeal } from '../public/js/shared/stats.js';
import { JOBS, ALL_JOBS, JOB_MAX_LEVEL, JOB_TOP_LEVEL, jobBattlesForLevel } from '../public/js/shared/data/jobs.js';
import {
  jobBonus, jobGrants, masterBonus, grantSum, bonusActive, fmtBonusList, capOf, STAT_CAP, HIDDEN, STAT_STEP,
} from '../public/js/shared/job-bonus.js';
import * as JB from '../public/js/shared/job-bonus.js';
import { growthSummary, jobUpBonus } from '../public/js/shared/world/growth.js';
import { resultKind } from '../public/js/client/ui/result.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { menuAction } from '../public/js/shared/world/services.js';
import { addItem } from '../public/js/shared/stats.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { Bot } from './helpers.js';
import { checkFile } from '../tools/kanji-check.mjs';

function char(job, level = 50, jobs = {}) {
  const c = newCharacter({ id: 'p', name: 'p', look: {}, job: 'warrior' });
  c.level = level;
  c.jobs = {};
  for (const [j, lv] of Object.entries({ [job]: 1, ...jobs })) c.jobs[j] = { lv, b: jobBattlesForLevel(lv, JOBS[j].tier) };
  c.job = job;
  fullHeal(c);
  return c;
}
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

// ───── きまり ─────
test('きまり: ランク・系統の 効き方は もう ない（RANK_LV・grantApplies が ない・scope が ない）', () => {
  assert.equal(JB.RANK_LV, undefined);
  assert.equal(JB.grantApplies, undefined);
  for (const j of ALL_JOBS) for (const g of jobGrants(j)) assert.deepEqual(Object.keys(g).sort(), ['keys', 'lv']);
  const b = jobBonus(char('hero', 80, { hero: 10 }));
  assert.deepEqual(Object.keys(b).sort(), ['raw', 'total']);
});

test('きまり: マスター前は その 職業の 時だけ。マスター後は どの 職業でも（全部の 職業で たしかめる）', () => {
  for (const j of ALL_JOBS) {
    if (!jobGrants(j).length) continue;
    const other = j === 'warrior' ? 'mage' : 'warrior';
    // マスター前（Lv9）
    const c9 = char(other, 60, { [j]: JOB_MAX_LEVEL - 1 });
    assert.deepEqual(jobBonus(c9).raw, {}, `${j} Lv9 は ${other} の 時 効かない`);
    assert.deepEqual(jobBonus(c9, j).raw, grantSum(j, 1, JOB_MAX_LEVEL - 1), `${j} Lv9 は ${j} の 時 効く`);
    // マスター（Lv10）
    const c10 = char(other, 60, { [j]: JOB_MAX_LEVEL });
    assert.deepEqual(jobBonus(c10).raw, masterBonus(j), `${j} マスター → ${other}`);
    assert.deepEqual(jobBonus(c10, j).raw, masterBonus(j));
  }
  assert.ok(bonusActive('warrior', 9, 'warrior') && !bonusActive('warrior', 9, 'paladin'));
  assert.ok(bonusActive('warrior', 10, 'mage') && bonusActive('hero', 25, 'priest'));
});

test('きまり: マスター前の 職業は 1つ だけ（今の 職業）・マスターした 物は ぜんぶ たし算・上限で 止まる', () => {
  // マスター前の 職業を 2つ もっても、今の 職業の 分 だけ
  const c = char('battlemaster', 60, { battlemaster: 9, paladin: 9, sage: 9 });
  assert.deepEqual(jobBonus(c).raw, grantSum('battlemaster', 1, 9));
  // マスターした 物は たし算
  const m = char('mage', 60, { warrior: 10, battlemaster: 10, paladin: 10 });
  const want = {};
  for (const j of ['warrior', 'battlemaster', 'paladin']) for (const [k, v] of Object.entries(masterBonus(j))) want[k] = Math.round(((want[k] || 0) + v) * 1e6) / 1e6;
  assert.deepEqual(jobBonus(m).raw, want);
  // たくさん きわめると 上限（ふつうの 強さ +30%・見えない 値は 表の 上限）
  const big = char('mage', 120);
  for (const j of ALL_JOBS) big.jobs[j] = { lv: JOB_TOP_LEVEL, b: 999 };
  const b = jobBonus(big);
  assert.equal(b.total.str, STAT_CAP);
  assert.equal(b.total.crit, HIDDEN.crit.cap);
  for (const [k, v] of Object.entries(b.total)) assert.ok(v <= capOf(k) + 1e-9, k);
  // どの 職業でも 同じ（ぜんぶ マスター）
  assert.deepEqual(jobBonus(big, 'priest'), jobBonus(big, 'hero'));
});

test('きまり: 前の セーブ（職業の Lv だけ）から 計算する。セーブの 形は かわらない', () => {
  const c = char('priest', 40, { warrior: 10, priest: 4 });
  const before = JSON.stringify(c);
  const s = computeStats(c);
  assert.equal(JSON.stringify(c), before, '計算しても セーブは かわらない');
  assert.ok(s.jb.crit >= 0.005, '戦士の マスターの 会心が 僧侶でも つく');
});

// ───── レベルアップの 知らせ ─────
test('知らせ: 職業の レベルアップで ふえた ボーナス（その 職業の 時）', () => {
  // 戦士は Lv9 だけ 技を 覚えない
  const g = growthSummary('ユウ', [], [{ job: 'warrior', lv: 9, gains: { str: 1 }, learned: [], unlocked: [], hinted: [] }]);
  assert.deepEqual(g.lines, ['ユウ　戦士Lv8→9！　力+1', 'ボーナス：力+1%・身の守り+1%・会心の出やすさ+0.5%・受けるダメージへり+0.5%（戦士の時）']);
  assert.equal(resultKind(g.lines[1]), 'learn');
  // 技を 覚える レベルでは 出ない
  assert.deepEqual(growthSummary('ユウ', [], [{ job: 'warrior', lv: 4, gains: {}, learned: [] }]).lines, ['ユウ　戦士Lv3→4！']);
  // 何レベルか まとめて 上がった 時は 合計
  const hero = jobGrants('hero').filter((x) => x.lv < JOB_MAX_LEVEL);
  assert.ok(hero.length >= 2);
  const jups = [];
  for (let lv = 2; lv <= hero.at(-1).lv; lv++) jups.push({ job: 'hero', lv, gains: {}, learned: [] });
  const t = growthSummary('パパ', [], jups).lines.find((l) => l.startsWith('ボーナス：'));
  assert.equal(t, `ボーナス：${fmtBonusList(grantSum('hero', 1, hero.at(-1).lv))}（勇者の時）`);
  assert.ok(t.includes(`力+${hero.length}%`), t);
});

test('知らせ: マスターした 時は「これからは、どの職業でも」と いつでも 効く 合計', () => {
  const g = growthSummary('ユウ', [], [{ job: 'hero', lv: JOB_MAX_LEVEL, gains: {}, learned: [], unlocked: [], hinted: [] }]);
  const note = g.notes.find((l) => l.startsWith('★ ユウは勇者をマスターした！'));
  assert.equal(note, `★ ユウは勇者をマスターした！\nこれからは、どの職業でも\n${fmtBonusList(masterBonus('hero'))}`);
  assert.ok(/力\+\d+%/.test(note) && /会心の出やすさ\+/.test(note), note);
  assert.ok(!g.lines.some((l) => l.startsWith('ボーナス：')), 'マスターの 時は ボーナスの 行は 出さない（★に まとめる）');
  // マスターの 後（試練の Lv11〜）は どの 職業でも
  const t = growthSummary('ユウ', [], [{ job: 'hero', lv: 11, gains: {}, learned: [] }]).lines[1];
  assert.equal(t, 'ボーナス：最大HP+1%・力+1%・会心の出やすさ+0.5%・状態異常にかからない率+1%（どの職業でも）');
  // のびる 物の ない レベルだけの 職業（Lv2〜10 で 毎回 技）は マスターの 文だけ
  const none = ALL_JOBS.find((j) => !jobGrants(j).some((x) => x.lv <= JOB_MAX_LEVEL));
  if (none) assert.deepEqual(jobUpBonus(none, 9, 10), { line: null, master: null });
});

const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
function fightAt(world, bot, x, y) {
  const ms = world.mapStates.get('overworld') || (world.tick(1), world.mapStates.get('overworld'));
  const sym = { id: 'sym' + Math.random(), sp: 'pururin', group: ['pururin'], table: 'outskirts', zone: 'outskirts', x, y, busy: false, stun: 0, state: 'wander' };
  ms.symbols.set(sym.id, sym);
  bot.s.x = x;
  bot.s.y = y;
  bot.send({ t: 'touch', id: sym.id });
}
// 戦いに 1回 勝つと 戦士 Lv(to) に なる 人
async function nearLevel(offline, to) {
  const world = new GameWorld({ offline, rng: makeRng(31), rateLimit: false });
  const bot = new Bot(world, 'ユウ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.sessions.get(bot.s.id).char;
  c.level = 30;
  c.jobs.warrior = { lv: to - 1, b: jobBattlesForLevel(to, 0) - 0.25 };
  fullHeal(c);
  return { world, bot, c };
}
for (const offline of [false, true]) {
  test(`知らせ: 本当の 戦いの 後（${offline ? 'ひとりモード' : 'サーバー'}）`, { timeout: 60000 }, async () => {
    const p = await nearLevel(offline, 9);
    fightAt(p.world, p.bot, FIELD.x, FIELD.y);
    await p.bot.settle(8000);
    assert.equal(p.c.jobs.warrior.lv, 9);
    const lines = p.bot.battles.at(-1).lines;
    assert.ok(lines.includes('ボーナス：力+1%・身の守り+1%・会心の出やすさ+0.5%・受けるダメージへり+0.5%（戦士の時）'), lines.join('/'));
    // マスター
    const q = await nearLevel(offline, 10);
    q.c.jobs.warrior.lv = 9;
    fightAt(q.world, q.bot, FIELD.x, FIELD.y);
    await q.bot.settle(8000);
    assert.equal(q.c.jobs.warrior.lv, 10);
    const l2 = q.bot.battles.at(-1).lines;
    assert.ok(l2.includes(`★ ユウは戦士をマスターした！\nこれからは、どの職業でも\n${fmtBonusList(masterBonus('warrior'))}`), l2.join('/'));
  });
}

test('知らせ: 修行の書で 上がった 時も', async () => {
  const p = await nearLevel(true, 9);
  p.c.jobs.warrior = { lv: 8, b: jobBattlesForLevel(9, 0) - 1 };
  addItem(p.c, 'pz_job_book2', 2);
  const use = () => {
    menuAction(p.world, p.bot.s, { action: 'useItem', id: 'pz_job_book2', ref: 'self' });
    return p.bot.msgs.filter((m) => m.t === 'menuRes').pop().text;
  };
  const t9 = use();
  assert.equal(p.c.jobs.warrior.lv, 9);
  assert.ok(t9.includes('\nボーナス：力+1%・身の守り+1%・会心の出やすさ+0.5%・受けるダメージへり+0.5%（戦士の時）'), t9);
  p.c.jobs.warrior.b = jobBattlesForLevel(10, 0) - 1;
  const t10 = use();
  assert.equal(p.c.jobs.warrior.lv, 10);
  assert.ok(t10.includes(`★ ユウは戦士をマスターした！\nこれからは、どの職業でも\n${fmtBonusList(masterBonus('warrior'))}`), t10);
});

// ───── 画面（転職の プレビュー・メニューの「強さ」）─────
// 小さな まねっこの DOM（textContent だけ 見る）
class FakeEl {
  constructor(tag) { this.tag = tag; this.kids = []; this.className = ''; this._t = ''; this.style = {}; this.attrs = {}; this.classList = { add() {}, toggle() {} }; }
  set textContent(v) { this._t = String(v); this.kids = []; }
  get textContent() { return this._t + this.kids.map((k) => k.textContent).join(''); }
  append(...xs) { this.kids.push(...xs); }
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
const rowsOf = (box) => box.kids.map((k) => k.textContent);

test('画面: メニューの「強さ」は 今の ボーナスの 合計だけ（わけの 言葉は 出さない）', async () => {
  const { nowBonusBox } = await import('../public/js/client/ui/job-bonus-view.js');
  const c = char('priest', 60, { warrior: 10, hero: 25, priest: 9, paladin: 7 });
  const rows = withDom(() => rowsOf(nowBonusBox(c)));
  const all = rows.join('\n');
  for (const w of ['系統', 'ランク', '今の職業', 'だから', '分）', '基本職', '上級職', '超級職']) assert.ok(!all.includes(w), `${w}: ${all}`);
  // 合計が 1つの 一覧で（今の 職業と マスターした 物 ぜんぶ）
  const t = jobBonus(c).total;
  const n = Object.keys(t).filter((k) => t[k]).length;
  assert.equal(rows.length, 1 + n, all);
  assert.ok(all.includes(`力+${Math.round(t.str * 1000) / 10}%`), all);
  // 上限に とどいた 物は「（上限）」
  const big = char('mage', 120);
  for (const j of ALL_JOBS) big.jobs[j] = { lv: JOB_TOP_LEVEL, b: 999 };
  const bt = withDom(() => rowsOf(nowBonusBox(big))).join('\n');
  assert.ok(bt.includes('力+30%（上限）'), bt);
  // ない 時
  assert.ok(withDom(() => rowsOf(nowBonusBox(char('warrior', 5)))).join('').includes('まだない'));
  // ソースにも わけの 言葉が ない
  const src = fs.readFileSync(new URL('../public/js/client/ui/job-bonus-view.js', import.meta.url), 'utf8');
  for (const w of ['系統', 'ランクの', 'TIER_NAMES', '今の職業']) assert.ok(!src.replace(/^\s*\/\/.*$/gm, '').includes(w), w);
});

test('画面: 転職の プレビューは「この 職業に なったら」の 合計（新しい きまり）', async () => {
  const { bonusBox } = await import('../public/js/client/ui/job-bonus-view.js');
  // 戦士 Lv9（マスター前）の 人が 戦士の 画面を 見る / 勇者の 画面を 見る
  const c = char('mage', 60, { warrior: 9, hero: 10 });
  const w = withDom(() => rowsOf(bonusBox(c, 'warrior'))).join('\n');
  const tw = jobBonus(c, 'warrior').total;
  assert.ok(w.includes('戦士になったら、ボーナスの合計'), w);
  assert.ok(w.includes(`会心の出やすさ+${Math.round(tw.crit * 1000) / 10}%`), w);
  assert.ok(w.includes('マスターしたら、どの職業でも：'), w);
  assert.ok(w.includes('次の職業Lv10'), w);
  // 魔法使いの 画面（マスター前の 戦士の 分は 入らない・マスターした 勇者の 分は 入る）
  const m = withDom(() => rowsOf(bonusBox(c, 'mage'))).join('\n');
  const tm = jobBonus(c, 'mage').total;
  assert.equal(tm.def || 0, 0, '戦士の 身の守りは 入らない');
  assert.ok(tm.str > 0 && m.includes(`力+${Math.round(tm.str * 1000) / 10}%`), m);
  for (const s of [w, m]) for (const x of ['系統', 'ランク']) assert.ok(!s.includes(x), s);
});

test('漢字: 新しい 文（知らせ・画面）', () => {
  for (const f of ['public/js/shared/world/growth.js', 'public/js/client/ui/job-bonus-view.js', 'public/js/shared/job-bonus.js', 'public/js/shared/world/prizes-r50.js']) {
    const r = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(r, [], `${f}: ${JSON.stringify(r).slice(0, 300)}`);
  }
});
