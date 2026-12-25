// 第5部 第1章: 古い 目標を なおす 決まり（progress.js の repairObjective … behindObjective・c15StaleObjective など）が、正しい 目標に さわらない（第154回）
//   第5部の とちゅう（火の 用意の「残り：…」・合図の とちゅう・より道の とちゅう）／ 手伝いの 人（自分は 国めぐりの とちゅう）の 自分の 目標
//   node --test test/c15-objective.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { fixedWorld, play } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { repairObjective, behindObjective, objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { CH15_PROGRESS, c15StaleObjective } from '../public/js/shared/data/story-c15.js';
import { objective15a, WORK_OBJ_ALL } from '../public/js/shared/data/story-c15a.js';
import { objective15b } from '../public/js/shared/data/story-c15b.js';
import { objective15c } from '../public/js/shared/data/story-c15c.js';
import { objective15d } from '../public/js/shared/data/story-c15d.js';
import { C13_KINGDOMS, C13_ACT0 } from '../public/js/shared/maps/c13-flags.js';
import { CH13_PROGRESS } from '../public/js/shared/data/story-c13.js';
import { CH13A_PROGRESS } from '../public/js/shared/data/story-c13a.js';
import { CH13B_PROGRESS } from '../public/js/shared/data/story-c13b.js';
import { C15A, C15A_LINE } from '../public/js/shared/maps/c15a-flags.js';
import { C15A_MARK, C15A_WORK, C15A_WOODS } from '../public/js/shared/maps/c15a-names.js';
import { C15B_MARK } from '../public/js/shared/maps/c15b-names.js';
import { C15C_MARK } from '../public/js/shared/maps/c15c-names.js';
import { C15D_MARK } from '../public/js/shared/maps/c15d-names.js';
import { C15B, C15B_LINE } from '../public/js/shared/maps/c15b-flags.js';
import { C15C, C15C_LINE } from '../public/js/shared/maps/c15c-flags.js';
import { C15D, C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { sigFlag } from '../public/js/shared/drum-talk.js';

// 幕の しるしを 1つずつ 足した 所 × より道の しるし（と中・中の しるし）なし・あり
const LINE = [...C15A_LINE, ...C15B_LINE, ...C15C_LINE, ...C15D_LINE], SIDE = ['a14', 'a15', 'a16', 'a21', 'a22', 'a23', 'a24', 'a25', 'a26'].map((q) => `q${q}s`);
const MARKS = [C15A_MARK, C15B_MARK, C15C_MARK, C15D_MARK].map((m) => Object.values(m).filter((v) => typeof v === 'string'));
const marksAt = (i) => MARKS.filter((_, k) => i >= [C15A, C15B, C15C, C15D].map((F) => LINE.indexOf(F.start))[k]).flat(); // もう 始まった 幕の 分だけ
const STATES = LINE.flatMap((f, i) => [0, 1].map((side) => ({ name: `${f}${side ? '・より道 中' : ''}`, flags: [...LINE.slice(0, i + 1), ...(side ? [...SIDE, ...marksAt(i)] : [])] })));
// その 幕の 台本が 出す 文（story-c15a〜d.js の objStep と 同じ）
const said = (flags) => { const has = (f) => !!flags[f]; return (has(C15D.start) ? objective15d : has(C15C.start) ? objective15c : has(C15B.start) ? objective15b : objective15a)(has); };
const same = (c, name) => { const o = c.objective; assert.ok(!behindObjective(c), `${name}: behindObjective「${o}」`); assert.ok(!c15StaleObjective(c), `${name}: c15StaleObjective「${o}」`); assert.equal(repairObjective(c), false, `${name}「${o}」`); assert.equal(c.objective, o); };
const base = async () => { const { c } = await player15(fixedWorld(9170), 'ソラ', null); return { ...c.flags }; };

test('第5部の どの 所でも（より道の とちゅうも）、台本が 出す 文は 変わらない。前の 段の 文は 今の 文に なる', async () => {
  const B = await base(), rows = [...new Set(CH15_PROGRESS.map(([, t]) => t))];
  let fixed = 0;
  for (const st of STATES) {
    const T = { c: { flags: { ...B }, chests: {}, quests: {} } };
    for (const f of st.flags) T.c.flags[f] = true;
    const c = T.c, now = said(c.flags);
    assert.equal(objectiveFromFlags(c), now, st.name);
    c.objective = now; same(c, st.name);
    for (const old of rows.slice(0, rows.indexOf(now))) { c.objective = old; assert.equal(repairObjective(c), true, `${st.name}「${old}」`); assert.equal(c.objective, now); fixed++; }
  }
  assert.ok(fixed > 300, `${fixed}`);
});

test('火の 用意（まき・水・テント。どの 順番でも）と、太鼓の 合図の とちゅうの 文は 変わらない', async () => {
  const B = await base(), seen = new Set(), works = [...C15A_WOODS, C15A_WORK.water, C15A_WORK.tent];
  const upTo = (L, f) => L.slice(0, L.indexOf(f) + 1);
  for (let b = 0; b < 1 << works.length; b++) {
    const c = { flags: { ...B }, chests: {} };
    for (const f of [...upTo(C15A_LINE, C15A.land).filter((f) => !works.includes(f)), C15A_MARK.chart, C15A_MARK.down, ...works.filter((_, i) => b & (1 << i))]) c.flags[f] = true;
    c.objective = said(c.flags); seen.add(c.objective); same(c, `用意 ${b}`);
  }
  for (const o of WORK_OBJ_ALL) assert.ok(seen.has(o), o);
  for (let b = 0; b < 32; b++) {
    const c = { flags: { ...B }, chests: {} };
    for (const f of [...C15A_LINE, ...C15B_LINE, ...upTo(C15C_LINE, C15C.start), ...[1, 2, 3, 4, 5].filter((_, i) => b & (1 << i)).map(sigFlag)]) c.flags[f] = true;
    c.objective = said(c.flags); same(c, `合図 ${b}`);
  }
});

// 国めぐりの とちゅう（2つの 国を 同時に）の 人が、第5部の 人を 手伝う
test('手伝いの 人（自分は 国めぐりの とちゅう）の 自分の 目標は、第5部の 場面を 見ても・とちゅうで 切れても・入り直しても 変わらない', async () => {
  const w = fixedWorld(9171, { offline: false }), A = await player15(w, 'ソラ', C15A.act1), G = await player15(w, 'ハナ', null);
  const [a, b] = C13_KINGDOMS, rows = (k) => CH13_PROGRESS.filter(([q]) => q.road === k.key).map(([, t]) => t);
  for (const k of Object.keys(G.c.flags)) if (/^c1[345]/.test(k) && k !== C13_ACT0) delete G.c.flags[k];
  for (const f of [...CH13A_PROGRESS.slice(0, 2), ...CH13B_PROGRESS.slice(0, 1)].map(([f]) => f)) G.c.flags[f] = true;
  joinParty(w, A.bot, G.bot);
  const events = Object.keys(SCRIPTS).filter((id) => /^c15.*_event$/.test(id)), mine = [rows(a)[1], rows(b)[0]], flags = JSON.stringify(G.c.flags), part4 = Object.fromEntries(Object.entries(A.c.flags).filter(([k]) => !/^c15/.test(k)));
  assert.ok(events.length > 20, `${events.length}`);
  const never = [];
  for (const [i, id] of events.entries()) for (const cut of [0, 1]) {
    const o = mine[i % 2]; G.c.objective = o;
    for (const [j, p] of [A, G].entries()) w.placeSession(p.bot.s, 'c15a_beach', 20.5 + j, 40.5, 'down', true);
    // その 場面が 始まる 所を さがす（幕の しるしを 1つずつ）
    const at = [{ flags: [] }, { flags: [C15A.start, C15A_MARK.chart] }, ...STATES].find((st) => { A.c.flags = { ...part4, ...Object.fromEntries(st.flags.map((f) => [f, true])) }; A.c.objective = said(A.c.flags); return runScript(w, A.bot.s, id); });
    if (!at) { never.push(id); break; }
    if (cut) { // 文を 読んで いる 間に リーダーが 切れて、3分より 長く もどらない（のこった 人は 読み続ける）
      await tickN(w, 5); w.disconnect(A.bot.s, A.bot.conn);
      for (let t = 0; t < 200; t++) { G.bot.flushQueue(); await tickN(w, 1, 1000); }
      const n = new Bot(w, 'ソラ'); await n.login(); n.send({ t: 'play', id: A.c.id }); await n.settle(); A.bot = n; joinParty(w, n, G.bot);
    }
    await play(A.bot, { max: 1500, bots: [G.bot] });
    w.qvScenes?.clear();
    assert.equal(G.c.objective, o, `${id}${cut ? '（切れた）' : ''}`);
  }
  assert.ok(never.length === 0, `始まらない 場面 ${never}`);
  assert.equal(JSON.stringify(G.c.flags), flags, '自分の しるしも そのまま');
  for (const o of mine) { // 自分が 切れて 入り直す
    G.c.objective = o; same(G.c, '国めぐり'); w.disconnect(G.bot.s, G.bot.conn);
    for (let t = 0; t < 200; t++) { A.bot.flushQueue(); await tickN(w, 1, 1000); }
    const n = new Bot(w, 'ハナ'); await n.login(); n.send({ t: 'play', id: G.c.id }); await n.settle(); G.bot = n;
    assert.equal(G.c.objective, o);
  }
});
