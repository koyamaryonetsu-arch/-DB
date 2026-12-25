// 第5部 第1章: ごほうびの と中で 切れても、もう 1度 見れば ちゃんと もらえる（へらない・2回 もらえない。第154回）
//   c15a〜d の 台本（物語・より道・拾い物・町の 人）を 全部、幕の いろいろな 所で 流す。品や お金が 出る 物は、
//   文の 切れ目ごとに 切って → もう 1度 同じ 事を して、切らなかった 人と もらった 数を くらべる
//   node --test test/c15-gifts.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { QV_MEET } from '../public/js/shared/data/quests-v2.js';
import { rewardSteps } from '../public/js/shared/data/quests-v2-scripts.js';
import { goods, diff } from './c15-goods.mjs';
import { player15 } from './c15a-play.js';
import { fixedWorld, play } from './c9a-play.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { ScriptRun, runScript } from '../public/js/shared/world/scripts.js';
import { FIND_KEYS } from '../public/js/shared/land-names.js';
import { C15C_HOOKS } from '../public/js/shared/data/story-c15c.js';
import { C15D_HOOKS } from '../public/js/shared/data/story-c15d.js';
import { VIL_POS15C as V } from '../public/js/shared/maps/c15c-rows.js';
import { joinParty } from './qb-helpers.js';
import { tickN } from './helpers.js';
import * as FA from '../public/js/shared/maps/c15a-flags.js';
import * as NA from '../public/js/shared/maps/c15a-names.js';
import * as NB from '../public/js/shared/maps/c15b-names.js';
import * as NC from '../public/js/shared/maps/c15c-names.js';
import * as ND from '../public/js/shared/maps/c15d-names.js';
import * as FB from '../public/js/shared/maps/c15b-flags.js';
import * as FC from '../public/js/shared/maps/c15c-flags.js';
import * as FD from '../public/js/shared/maps/c15d-flags.js';

const copy = (v) => JSON.parse(JSON.stringify(v));
const LINE = [...FA.C15A_LINE, ...FB.C15B_LINE, ...FC.C15C_LINE, ...FD.C15D_LINE];
const MARK = [NA.C15A_MARK, NB.C15B_MARK, NC.C15C_MARK, ND.C15D_MARK].flatMap((m) => Object.values(m)).filter((v) => typeof v === 'string');
const QV = ['a14', 'a15', 'a16', 'a21', 'a22', 'a23', 'a24', 'a25', 'a26'];
export const IDS = Object.keys(SCRIPTS).filter((id) => /^c15/.test(id) || /^qv_a(1[456]|2[1-6])_/.test(id));

// k番目の 切れ目で 切る（0 … 切らない）
const cutter = { at: 0, n: 0, fought: false, on: false };
const flush0 = ScriptRun.prototype.flush;
ScriptRun.prototype.flush = function flush() {
  if (!cutter.on || !this.batch.length) return flush0.call(this);
  cutter.n++;
  const p = flush0.call(this);
  if (cutter.n === cutter.at) this.abort();
  return p;
};

export async function stand(seed) {
  const w = fixedWorld(seed);
  const { bot, c } = await player15(w, 'ソラ', 'c15_act1');
  const set = (snap) => { // 人の 中みと 家族の 分（名前など）を もどす
    for (const k of Object.keys(c)) delete c[k];
    Object.assign(c, copy(snap.c));
    for (const k of Object.keys(w.data)) if (k !== 'characters' && !(k in snap.d)) delete w.data[k];
    for (const [k, v] of Object.entries(snap.d)) w.data[k] = copy(v);
  };
  const get = () => ({ c: copy(c), d: copy(Object.fromEntries(Object.entries(w.data).filter(([k]) => k !== 'characters'))) });
  // 1回 流す
  const run = async (id, choice, at = 0) => {
    Object.assign(cutter, { at, n: 0, on: true });
    bot.choice = choice; bot.landText = 'テスト';
    w.placeSession(bot.s, 'c15a_beach', 20.5, 40.5, 'down', true);
    const fought = [];
    let ok = false;
    try { if (runScript(w, bot.s, id)) ok = await play(bot, { max: 3000, fought }); else ok = null; } finally { cutter.on = false; }
    w.qvScenes?.clear(); // 遊びは ここでは 見ない（幕の 通し・切る 点検で 見る）
    return { ok, n: cutter.n, fought: fought.length };
  };
  return { w, bot, c, set, get, run };
}

export async function sweep(states, { log = () => {}, seed = 9150 } = {}) {
  const T = await stand(seed), base = T.get(), bad = [], paid = new Set(), stuck = new Set(), seen = new Set();
  for (const st of states) {
    T.set(base);
    for (const f of LINE) delete T.c.flags[f];
    for (const f of st.flags) T.c.flags[f] = true;
    st.more?.(T);
    let now = T.get();
    for (const pass of [0, 1]) for (const id of IDS) for (const choice of [0, 1, 2]) {
      T.set(now);
      const g0 = goods(T.c), r = await T.run(id, choice);
      if (r.ok === false) stuck.add(`${id}（${st.name}）`);
      if (r.ok === null) break;
      const g1 = goods(T.c), after = T.get();
      const from = now;
      if (/^qv_/.test(id) || !/_event$/.test(id)) now = after; // より道は 続けて（12こ目・10こ目の ごほうび）
      if (st.flags.some((f) => !now.c.flags[f]) || LINE.some((f) => now.c.flags[f] && !st.flags.includes(f))) for (const f of LINE) { if (st.flags.includes(f)) now.c.flags[f] = true; else delete now.c.flags[f]; }
      if (!diff(g0, g1).length || r.fought) continue; // 戦いの ある 場面は 切る 点検で 見る
      paid.add(id);
      const kind = `${id}｜${choice}｜${r.n}｜${diff(g0, g1).map((d) => d.replace(/ .*/, '')).join()}`; // 同じ 形は 1回だけ しらべる
      if (seen.has(kind)) continue;
      seen.add(kind);
      await T.run(id, choice);
      const want = goods(T.c);
      for (let k = 1; k <= r.n; k++) {
        T.set(from);
        await T.run(id, choice, k);
        await T.run(id, choice); await T.run(id, choice);
        const got = goods(T.c), one = diff(want, got);
        if (one.length) { // もう 1度 目からの 分（何度でも もらえる 所）は のぞく
          T.set(from); await T.run(id, choice); await T.run(id, choice); await T.run(id, choice);
          const d = diff(goods(T.c), got);
          if (d.length) bad.push({ id, st: st.name, pass, choice, k, of: r.n, d });
        }
      }
    }
    log(st.name, bad.length, paid.size);
  }
  return { bad, paid: [...paid].sort(), stuck: [...stuck] };
}

export const STATES = LINE.map((f, i) => ({ name: f, flags: LINE.slice(0, i + 1) })).flatMap((s) => [
  { ...s, name: `${s.name}・しるし なし` },
  { ...s, name: `${s.name}・しるし あり`, more: (T) => { for (const m of MARK) T.c.flags[m] = true; for (const q of QV) T.c.flags[`q${q}s`] = true; T.c.job = 'elem_teacher'; (T.c.quests ||= {}).qa15b = 3; T.w.data.names = Object.fromEntries(FIND_KEYS.map((k) => [k, { n: 'テスト', by: 'ソラ' }])); } },
]);

// 短い 形（全部は: node -e で sweep(STATES)）
const TEST_STATES = ['c15_act1・しるし なし', 'c15b_view・しるし あり', 'c15d_nest・しるし なし', 'c15d_egg・しるし あり', 'c15_act3・しるし なし', 'c15_act4・しるし あり', 'c15_clear・しるし あり'];
const PAID = 'c15a_chizu c15a_koji c15a_orca c15a_pool c15a_x_bath c15a_x_shell2 c15b_dig0 c15b_dig1 c15b_dig10 c15b_dig11 c15b_dig2 c15b_dig3 c15b_dig4 c15b_dig5 c15b_dig6 c15b_dig7 c15b_dig8 c15b_dig9 c15b_dosun_event c15b_look2_event c15b_look3_event c15c_drop_hat c15c_drop_hook c15c_v_cook c15c_v_doko c15c_v_fisher c15c_v_keeper c15c_v_master c15c_v_oodon c15c_v_rope c15c_v_watch c15d_hill_event c15d_king_event c15d_ship_event c15d_x_shell c15d_x_skull qv_a14_host qv_a15_host qv_a16_host'.split(' ');
if (process.env.NODE_TEST_CONTEXT) {
test('より道・拾い物・町の 人・章の 場面: どの 文で 切れても、もう 1度 見れば 同じ 数 もらえる', async () => {
  const { bad, paid, stuck } = await sweep(STATES.filter((s) => TEST_STATES.includes(s.name)));
  assert.deepEqual(bad, []);
  assert.deepEqual(stuck, []);
  assert.deepEqual(PAID.filter((id) => !paid.includes(id)), [], 'ごほうびの 出る 所を 本当に 見て いる');
});

test('より道の 遊びの ごほうび（乗り物・卵・品・お金）は、終わりに 切れて いた リーダー・家族にも 1つずつ。切れなかった 時と 同じ', async () => {
  let vehicle = 0, egg = 0;
  for (const [i, q] of QV_MEET.entries()) {
    const got = [];
    for (const who of [null, 0, 1]) {
      const w = fixedWorld(9200 + i, { offline: false }), P = [];
      for (const n of ['ソラ', 'ハナ']) P.push(await player15(w, n, 'c15_act1'));
      joinParty(w, P[0].bot, P[1].bot);
      for (const p of P) { p.c.vehicles = []; p.c.eggs = []; p.c.eggBox = []; }
      P[0].c.flags[`q${q.id}s`] = true;
      const g0 = P.map((p) => goods(p.c)), here = P.filter((_, k) => k !== who);
      if (who !== null) { P[who].bot.queue = []; w.disconnect(P[who].bot.s, P[who].bot.conn); }
      const run = new ScriptRun(w, here[0].bot.s, here.map((p) => p.bot.s), rewardSteps(q, 'away'), { owner: P[0].bot.s });
      let done = false; run.start().then(() => { done = true; });
      for (let t = 0; t < 400 && !done; t++) { for (const p of here) p.bot.flushQueue(); await tickN(w, 1); }
      assert.ok(done, q.id);
      got.push(P.map((p, k) => diff(g0[k], goods(p.c)).sort().join()));
      if (q.reward.vehicle) { vehicle++; for (const p of P) assert.deepEqual(p.c.vehicles, [q.reward.vehicle], q.id); }
      if (q.reward.egg) { egg++; for (const p of P) assert.equal((p.c.eggs || []).length + (p.c.eggBox || []).length, 1, q.id); }
    }
    assert.deepEqual(got[1], got[0], `${q.id} リーダーが 切れた`); assert.deepEqual(got[2], got[0], `${q.id} 家族が 切れた`);
  }
  assert.ok(vehicle >= 9 && egg >= 3, `${vehicle} ${egg}`);
});

for (const [name, at, start] of [['食べっこ', 'c15c_feast', (k) => k.all(C15C_HOOKS.feastEnd(8, false))], ['足音の 道', 'c15d_hide', (k) => k.all(C15D_HOOKS.hideEnd())], ['セッション（より道）', 'a24', (k) => k.finish([])]]) {
  test(`${name}の 終わりに、ちょうど 通信が 切れた 人にも、1回きりの 品が 入る（リーダー・家族）`, async () => {
    for (const who of [0, 1]) {
      const w = fixedWorld(9160 + who, { offline: false }), P = [], q = at === 'a24';
      const upto = at === 'c15d_hide' ? FD.C15D.start : q ? FC.C15C.act3 : FC.C15C.words;
      for (const n of ['ソラ', 'ハナ']) P.push(await player15(w, n, 'c15_act1', LINE.slice(LINE.indexOf(FB.C15B_LINE[0]), LINE.indexOf(upto) + 1).concat(at === 'c15d_hide' ? Object.values(ND.C15D_MARK).slice(0, 2) : at === 'c15c_feast' ? NC.C15C_MARK.call : [])));
      joinParty(w, P[0].bot, P[1].bot);
      if (q) for (const p of P) p.c.flags.qa24s = true;
      const [m, x, y] = at === 'c15d_hide' ? [FD.C15D_MAP.bone, 28, 20] : [FC.C15C_MAP.village, V.drum.x + 1, V.drum.y + 3];
      for (const [i, p] of P.entries()) w.placeSession(p.bot.s, m, x + i + 0.5, y + 0.5, 'up', true);
      const g = { id: at, os: P[0].bot.s, map: m, people: P.map((p) => p.bot.s) };
      await tickN(w, 3); for (const p of P) p.bot.flushQueue();
      const live = [...(w.qvScenes?.values() || [])].find((e) => e.id === g.id);
      assert.ok(live, `${at} が 始まって いる`);
      const v = P[who], g0 = P.map((p) => goods(p.c));
      v.bot.queue = []; w.disconnect(v.bot.s, v.bot.conn);
      start(live.k);
      const rest = P[1 - who];
      for (let i = 0; i < 400; i++) { rest.bot.flushQueue(); await tickN(w, 1); }
      const got = P.map((p, i) => diff(g0[i], goods(p.c)).map((d) => d.replace(/ .*→/, ' ')).filter((d) => !/^gold/.test(d) || q));
      assert.ok(got[1 - who].some((d) => /star_shard|qv_job_seed/.test(d)), `いた 人 ${got[1 - who]}`);
      assert.deepEqual(got[who], got[1 - who], `切れた 人 ${who}`);
    }
  });
}
}
