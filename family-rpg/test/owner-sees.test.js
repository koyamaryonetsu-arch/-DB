// 分かれて 進めて よい 場面（fn.split）で、物語の リーダー（しるしの 立つ 人）が 1行も 見ない まま 進まない（world/owner-sees.js・data/owner-sees.js）
//   前は、リーダーが 同じ 地図で 手が ふさがって いる・画面を 閉じて いる・町に いる 時、家族だけで 始まって、しるしだけ リーダーに 付いた
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { step, quiet, answers } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { runScript, ScriptRun } from '../public/js/shared/world/scripts.js';
import { LATER, LATER_AT, OWNER_SEES } from '../public/js/shared/data/owner-sees.js';
import { CALLS16 } from '../public/js/shared/data/family-call-c16.js';
import { lateFlag, laterSteps, GONE_WAIT, BUSY_WAIT, ASK_AGAIN } from '../public/js/shared/world/owner-sees.js';
import { SCENES, ASK, family, steps, said, says, toasts, bag, running, put, tread, free } from './split-play.js';

// 景色を 見せる 場面は、せりふが 短い（ゲームの 決まりは 2つ以上。world/owner-sees.js の laterRun）
//   第4幕: 無い家と 十七軒（歩く 姿だけ）・借り巣（戦いの 前と 後の 一言）・幹の 入り口（息を 数える）・白い 小枝（せりふ 1つ。動きの 長い 場面なので、laterRun が 見せる）
const SHORT = { c18c_hill_event: 2, c18d_walk_event: 2, c18d_kari_event: 4, c18d_miki_event: 4, c18d_twig_event: 1, c19a_fuusen_event: 2 }, least = (id) => SHORT[id] || 5;
const TOWN = ['overworld', [18, 94]], GONE = /もどるまで、待つ？/, LATE = /家族が先に見た場面/, PICK = [['もどるまで、待つ', 1], ['来ていない家族', 1], ['あくまで、待つ', 1]];
const sec = (o, s) => tickN(o.world, Math.round(s * 10), 100);
const talk = (o, q) => { new ScriptRun(o.world, q.s, [q.s], [['say', null, '別の話']], { owner: q.s }).start(); assert.equal(q.s.busy, 'script'); };
const hide = (q, hidden) => q.send({ t: 'vis', hidden });
const flagsOf = (q) => JSON.stringify(Object.keys(q.s.char.flags).filter((f) => q.s.char.flags[f] && !f.startsWith('late_')).sort());
const ofLine = ([id, map, on, before, flags, flag, fights]) => ({ id, map, before, flags, off: [], flag, fights, go: (o, q) => tread(o, q, on) });
// 前の 章（第4部）の 場面
const OLD = Object.keys(OWNER_SEES).filter((id) => STORY_SCRIPTS.has(id) && !/^c1[67]/.test(id)).map((id) => {
  for (const m of Object.values(MAPS)) for (const t of [...(m.triggers || []), ...(m.actions || [])]) if (t.script === id) return { id, map: m.id, before: [t.x + Math.floor((t.w || 1) / 2), t.y + Math.floor((t.h || 1) / 2)], flags: t.show?.all || [], off: t.show?.not || [], flag: LATER[id], go: async (o, q) => { if (!q.s.busy) runScript(o.world, q.s, id); await tickN(o.world, 2); } };
  return null;
}).filter(Boolean);
const NEW = SCENES.map(ofLine), ALL = [...NEW, ...OLD];
const mk = async (sc, n = 2) => { const o = await family(n, sc.flags, sc.off); return o; };
const lone = (o) => o.bots.slice(1);
const started = (o, sc) => running(o, sc.id) === 1 && ![...o.world.runs.values()].find((r) => r.meta.scriptId === sc.id).asking;
// 話だけを 後で 見る: しるし・品・お金は 同じ・もとの 所に もどる・2回は 聞かない
async function later(o, sc, how) {
  const { a, world } = o; if (!LATER[sc.id]) return;
  assert.ok(a.s.char.flags[lateFlag(sc.id)], `${how} 印`); a.flushQueue(); a.choice = 0; answers(a, [['家族が先に見た', 0]]);
  const from = a.msgs.length, was = [flagsOf(a), bag(a), a.s.char.gold, o.fights.size]; await put(o, a, sc.map, sc.before); const at = [a.s.map, a.s.x, a.s.y];
  for (let i = 0; i < 12 && !a.s.busy; i++) await tickN(world, 1); assert.ok(await quiet(world, o.bots), `${how} ${o.bots.map((q) => [q.s.busy, q.s.runId, q.queue.length, q.s.map])} ${[...world.runs.values()].map((r) => [r.meta.scriptId, !!r.waiting, JSON.stringify(r.lastSteps?.slice(-1))])} ${world.battles.size}`);
  assert.ok(said(a, LATE, from), `${how} 聞く`); assert.ok(steps(a, from).filter((s) => s[0] === 'say').length >= least(sc.id), `${how} 話`);
  assert.deepEqual([flagsOf(a), bag(a), a.s.char.gold, o.fights.size], was, `${how} しるし・品は 変わらない`); assert.deepEqual([a.s.map, a.s.x, a.s.y], at, `${how} もとの 所`); assert.ok(free(o));
  const n = a.msgs.length; await sec(o, 3); assert.ok(!said(a, LATE, n), `${how} 1回だけ`); assert.ok(!a.s.char.flags[lateFlag(sc.id)]);
}

test('表: 台本が ある・後で 見る 場面は どれも 話が ある', async () => {
  for (const id of [...Object.keys(OWNER_SEES), ...Object.keys(CALLS16)]) assert.ok(SCRIPTS[id]?.sees, id);
  for (const id of Object.keys(LATER)) assert.ok(SCRIPTS[id]?.sees || LATER_AT[id], id); // 第3章の 中みは c17-owner.test.js
  assert.ok(OLD.length >= 9, `${OLD.length}`);
  for (const sc of ALL) if (LATER[sc.id]) { const o = await family(1, [...sc.flags, sc.flag], sc.off); assert.ok(laterSteps(o.world, o.a.s, sc.id).filter((s) => s[0] === 'say').length >= least(sc.id), sc.id); }
});

test('リーダーが 同じ 地図で 別の 話の 中: 手が あくまで 始まらない。あいたら、2人とも はじめから 見る', { timeout: 600000 }, async () => {
  for (const sc of ALL) {
    const o = await mk(sc), { a, b, world } = o; await put(o, a, sc.map, sc.before); await put(o, b, sc.map, sc.before); talk(o, a);
    for (let i = 0; i < 4; i++) { await sc.go(o, b); await sec(o, 1); }
    assert.equal(running(o, sc.id), 0, `${sc.id} まだ`); assert.ok(!b.s.busy, `${sc.id} 歩ける`); assert.equal(toasts(b, /ソラの手があくまで、少し待とう/), 1, sc.id); assert.equal(toasts(a, /ハナが、話の前で待っているよ/), 1, sc.id);
    const [f, g] = [a.msgs.length, b.msgs.length]; a.flushQueue(); await sec(o, 1); assert.equal(a.s.runId, b.s.runId, `${sc.id} いっしょに`); assert.ok(a.s.runId, sc.id); a.choice = b.choice = 0;
    assert.ok(await quiet(world, o.bots), sc.id); assert.ok(free(o)); if (sc.flag) assert.ok(o.c.flags[sc.flag], sc.id);
    assert.ok(says(a) - 1 >= steps(b, g).filter((s) => s[0] === 'say').length && steps(a, f).some((s) => s[0] === 'say'), `${sc.id} リーダーも 全部`); assert.ok(!o.c.flags[lateFlag(sc.id)], sc.id);
  }
});
test('待って いる 間に 家族が よそへ 行ったら、かってに 始まらない。長く（3分）手が あかない 時は、先に 見る ことも できる', async () => {
  const sc = NEW[1];
  { const o = await mk(sc), { a, b } = o; await put(o, a, sc.map, sc.before); await put(o, b, sc.map, sc.before); talk(o, a); await sc.go(o, b); await put(o, b, sc.map, [27, 60]); a.flushQueue(); await sec(o, 5); assert.equal(running(o, sc.id), 0); assert.ok(free(o)); }
  { const o = await mk(sc), { a, b, world } = o; await put(o, a, sc.map, sc.before); await put(o, b, sc.map, sc.before); answers(b, PICK); talk(o, a); await sc.go(o, b); await sec(o, BUSY_WAIT / 1000 - 5); assert.ok(!b.s.busy); await sec(o, 8); assert.ok(said(b, /手がはなせない/)); await quiet(world, [b]); assert.ok(o.c.flags[sc.flag]);
    a.queue = [...a.queue]; answers(a, [['家族が先に見た', 0]]); const n = says(a); assert.ok(await quiet(world, o.bots)); await sec(o, 1); assert.ok(await quiet(world, o.bots)); assert.ok(said(a, LATE)); assert.ok(says(a) > n + 5, '手が あいたら、話だけ 見られる'); assert.ok(free(o)); }
});

for (const how of ['画面を 閉じて いる', '切れて いる']) test(`リーダーが ${how}: 30秒は 待つ → 待つ／先に見る。先に 見たら、もどった リーダーは 話だけ 後で 見られる`, { timeout: 900000 }, async () => {
  for (const sc of ALL) for (const place of [[sc.map, sc.before], TOWN]) {
    const small = !SCRIPTS[sc.id].calls && place === TOWN; if (small) continue; // 小さな 場面は、ほかの 地図の 人を 待たない
    const tag = `${sc.id} ${how} ${place[0]}`, o = await mk(sc), { b, world } = o; let { a } = o; world.awayMs = 1e12; world.offline = false; await put(o, a, ...place); await put(o, b, sc.map, sc.before);
    if (how === '切れて いる') world.disconnect(a.s, a.conn); else hide(a, true);
    await sc.go(o, b); assert.ok(!b.s.busy, `${tag} すぐ 始まらない`); assert.equal(toasts(b, /ソラがもどるまで、少し待とう/), 1, tag); await sec(o, 25); assert.ok(!b.s.busy, tag);
    if (SCRIPTS[sc.id].needOwner) continue; // 聞かない（下の テスト）
    await sec(o, 7); assert.ok(said(b, GONE), `${tag} 聞く`); b.flushQueue(); await sec(o, 1); assert.ok(!b.s.busy && !running(o, sc.id), `${tag} 待つ`); // 0番「待つ」
    const from = b.msgs.length; answers(b, PICK); await sec(o, ASK_AGAIN / 1000 - 5); assert.ok(!said(b, GONE, from), `${tag} しつこく 聞かない`); await sec(o, 8); assert.ok(said(b, GONE, from), `${tag} また 聞く`);
    assert.ok(await quiet(world, [b]), tag); if (sc.flag) assert.ok(o.c.flags[sc.flag], `${tag} 進む`);
    if (how === '切れて いる') { const q = new Bot(world, a.name); await q.login(); q.send({ t: 'play', id: a.s.char.id }); q.s.repelUntil = 1e15; o.bots[0] = o.a = a = q; } else hide(a, false);
    if (LATER[sc.id]) await later(o, sc, tag);
  }
});
test('リーダーが 町に いる: 「呼ぶ？」と 聞く。呼んだら 来て いっしょに 見る・先に 見たら 後で 話だけ', { timeout: 900000 }, async () => {
  for (const sc of ALL) {
    if (!SCRIPTS[sc.id].calls) continue;
    { const o = await mk(sc), { a, b, world } = o; await put(o, a, ...TOWN); await put(o, b, sc.map, sc.before); await sc.go(o, b); assert.ok(said(b, ASK), `${sc.id} 聞く`); b.choice = 0; a.choice = 0;
      for (let i = 0; i < 600 && a.s.map !== sc.map; i++) await step(world, o.bots); assert.equal(a.s.map, sc.map, `${sc.id} 来た`); await quiet(world, o.bots); assert.ok(!sc.flag || !o.c.flags[sc.flag], `${sc.id} 来るまで 始まらない`);
      await put(o, b, sc.map, sc.before); if (!b.s.busy) await sc.go(o, b); assert.ok(await quiet(world, o.bots), sc.id); if (sc.flag) assert.ok(o.c.flags[sc.flag], `${sc.id} いっしょに`); assert.ok(says(a) >= 3, `${sc.id} リーダーも 見た`); assert.ok(!o.c.flags[lateFlag(sc.id)]); assert.ok(free(o)); }
    if (SCRIPTS[sc.id].needOwner) continue;
    { const o = await mk(sc), { a, b, world } = o; await put(o, a, ...TOWN); await put(o, b, sc.map, sc.before); answers(b, PICK); await sc.go(o, b); assert.ok(await quiet(world, o.bots), sc.id); assert.ok(o.c.flags[sc.flag], `${sc.id} 先に 見る`); assert.equal(a.s.map, 'overworld'); await later(o, sc, `${sc.id} 町`); }
  }
});
test('分かれて 進める 遊び方は 今までどおり: リーダーが となりの 山・別の ほしがりの 所に いる 時は 聞かない・待たない。見なかった 話は 後で', { timeout: 600000 }, async () => {
  const away = (id) => (id.startsWith('c16b') ? ['c16c_1', [30, 14]] : id.startsWith('c16c') ? ['c16b_1', [27, 45]] : id.startsWith('c14c_hoshi') ? [id.includes('water') ? 'c14c_bread' : 'c14c_water', [5, 5]] : id === 'c12a_elder_event' ? ['c12a_ship_b4', [5, 5]] : id === 'c12a_pocket_event' ? ['c12a_forest', [3, 3]] : null);
  let n = 0; for (const sc of ALL) for (const hidden of [false, true]) { const at = away(sc.id); if (!at) continue; n++;
    const o = await mk(sc), { a, b, world } = o; await put(o, a, ...at); if (hidden) hide(a, true); await put(o, b, sc.map, sc.before); b.choice = 0; await sc.go(o, b); assert.ok(started(o, sc), `${sc.id} すぐ`); assert.ok(!said(b, ASK) && !said(b, GONE)); assert.ok(await quiet(world, [b])); assert.ok(o.c.flags[sc.flag], sc.id); if (hidden) hide(a, false); else await later(o, sc, sc.id); }
  assert.ok(n >= 26, `${n}`);
});
test('とびらの 場面（need）: リーダーが いないと 始まらない。家族は 歩ける・ほかの ことが できる。リーダーが もどれば いっしょに', async () => {
  const sc = NEW.find((e) => e.id === 'c16d_door_event'); assert.ok(SCRIPTS[sc.id].needOwner);
  const o = await mk(sc, 3), { a, b, r, world } = o; world.awayMs = 1e12; await put(o, a, ...TOWN); hide(a, true); for (const q of [b, r]) await put(o, q, sc.map, sc.before);
  // 何時間も 閉じて いる
  for (let i = 0; i < 12; i++) { await sc.go(o, i % 2 ? b : r); await sec(o, 600); assert.ok(!b.s.busy && !r.s.busy && !b.queue.length && !r.queue.length); assert.ok(!o.c.flags[sc.flag]); await put(o, b, sc.map, sc.before); await put(o, r, sc.map, sc.before); }
  const y = b.s.y; await tread(o, b, [15, 27]); assert.notEqual(b.s.y, y, '歩ける'); talk(o, b); assert.ok(await quiet(world, [b]), 'ほかの 話'); await put(o, b, 'c16d_3', [22, 28]); assert.equal(b.s.map, 'c16d_3'); await put(o, b, sc.map, sc.before);
  hide(a, false); a.choice = b.choice = 0; await sc.go(o, b); assert.ok(steps(b).some((s) => s[0] === 'choice' && s[2].join() === '呼んで、待つ,後にする'), '先に 見るは ない'); assert.ok(await quiet(world, o.bots)); assert.equal(a.s.map, sc.map); await sc.go(o, b); assert.ok(await quiet(world, o.bots)); assert.ok(o.c.flags[sc.flag]); for (const q of o.bots) assert.ok(said(q, /中からだった/));
  // 家族が「後にする」
  const p = await mk(sc); await put(p, p.a, ...TOWN); await put(p, p.b, sc.map, sc.before); p.b.choice = 1; await sc.go(p, p.b); assert.ok(await quiet(p.world, p.bots)); assert.ok(!p.c.flags[sc.flag] && free(p) && p.a.s.map === 'overworld');
});
test('呼ばれた リーダーが 手が はなせない・ルーラも 使えない 所に いる 時は、知らせ だけ', async () => {
  const sc = NEW[1];
  for (const what of ['話', '飛べない 所']) { const o = await mk(sc), { a, b, world } = o; await put(o, a, ...TOWN); if (what === '話') talk(o, a); else { const m = Object.values(MAPS).find((e) => e.past); await put(o, a, m.id, [Math.floor(m.w / 2), Math.floor(m.h / 2)]); }
    const at = a.s.map; await put(o, b, sc.map, sc.before); b.choice = 0; await sc.go(o, b); assert.ok(await quiet(world, [b])); assert.equal(toasts(a, /待っている。\n手があいたら、行ってみよう/), 1, what); assert.equal(a.s.map, at); assert.ok(!said(a, /呼んでいる/)); assert.ok(!b.s.busy); }
});
test('後で 見る 時: 「後で」は つぎに 来た 時・「見ない」は もう 聞かない。前の 版の ための 小さな 印 だけ', async () => {
  const sc = NEW[2], o = await family(1, [...sc.flags, sc.flag, lateFlag(sc.id)]), { a, world } = o; assert.equal(o.c.flags[lateFlag(sc.id)], true);
  a.choice = 1; await put(o, a, sc.map, sc.before); await sec(o, 1); await quiet(world, [a]); let n = a.msgs.length; await sec(o, 5); assert.ok(!said(a, LATE, n)); await put(o, a, 'c16b_1', [27, 45]); await sec(o, 1); a.choice = 2; await put(o, a, sc.map, sc.before); await sec(o, 1); assert.ok(said(a, LATE, n));
  await quiet(world, [a]); n = a.msgs.length; assert.ok(!o.c.flags[lateFlag(sc.id)]); await put(o, a, 'c16b_1', [27, 45]); await sec(o, 1); await put(o, a, sc.map, sc.before); await sec(o, 2); assert.ok(!said(a, LATE, n)); assert.ok(free(o));
});

// ───── しるしが 立つ もちぬしには、ごほうびも 必ず 1回（物語を 去った・3分 切れた）─────
const shards = (c) => ['star_shard', 'silver_shard', 'land_shard'].map((k) => (c.items || []).reduce((n, e) => n + ((e.id ?? e[0]) === k ? e.n ?? e[1] : 0), 0));
test('手伝いの 人の 話の とちゅうで、もちぬしが 物語を 去る・3分 切れる: しるしと いっしょに、ごほうびも 1回だけ', { timeout: 900000 }, async () => {
  let n = 0, paid = 0;
  const dark = MAPS.c16d_2.triggers.find((t) => t.script === 'c16d_dark_event'), DARK = { id: 'c16d_dark_event', map: 'c16d_2', before: [dark.x, dark.y], flags: [...NEW.at(-1).flags.filter((f) => !/^c16d_/.test(f)), 'c16d_start', 'c16d_meet', 'c16d_forest', 'c16d_m1'], off: [], flag: 'c16d_dark', go: async (o, q) => { if (!q.s.busy) runScript(o.world, q.s, 'c16d_dark_event'); await tickN(o.world, 2); } };
  for (const sc of [...NEW.filter((e) => /boss|lamp|wool|meet/.test(e.id)), DARK]) {
    const base = await mk(sc); for (const q of base.bots) await put(base, q, sc.map, sc.before); const z = shards(base.a.s.char); await sc.go(base, base.a); assert.ok(await quiet(base.world, base.bots)); const want = shards(base.a.s.char).map((v, i) => v - z[i]);
    for (const how of ['去る', '切れる', 'いる']) for (const when of [0, 1]) {
      const o = await mk(sc), { a, b, world } = o, c = a.s.char, was = shards(c); world.offline = false; answers(b, PICK); await put(o, a, ...TOWN); await put(o, b, sc.map, sc.before); await sc.go(o, b); assert.ok(b.s.runId, sc.id);
      for (let k = 0; k < when; k++) await step(world, [b]);
      if (o.c.flags[sc.flag]) continue;
      if (how === '去る') a.send({ t: 'quit' }); else if (how === '切れる') { world.disconnect(a.s, a.conn); await sec(o, 200); assert.ok(!world.sessions.has(a.s.id)); }
      assert.ok(await quiet(world, [b]), `${sc.id} ${how}`); if (!c.flags[sc.flag]) continue; // 話ごと 止まった 時は、しるしも ごほうびも ない
      n++; if (want[0]) paid++;
      assert.deepEqual(shards(c).map((v, i) => v - was[i]), want, `${sc.id} ${how} ${when}`);
      if (how === 'いる') continue; // もどっても 2回目は ない
      const q = how === '去る' ? a : new Bot(world, a.name); if (q !== a) await q.login(); q.send({ t: 'play', id: c.id }); q.choice = 0; o.bots = [q, b]; await put(o, q, sc.map, sc.before); await sc.go(o, q); assert.ok(await quiet(world, o.bots)); await sec(o, 1); assert.ok(await quiet(world, o.bots)); assert.deepEqual(shards(q.s.char).map((v, i) => v - was[i]), want, `${sc.id} ${how} もどった 後`);
    }
  }
  assert.ok(n >= 24, `${n}`); assert.ok(paid >= 9, `${paid}`);
});

// ───── 名前を 付ける 番 ─────
const NAME = { 第5部第2章: ['c16d_name_event', 'c16d_3', [22, 28], NEW.at(-1).flags.filter((f) => f !== 'c16d_name'), [], 'mt_red'], 第5部第1章: ['c15a_beach_name', 'c15a_beach', [60, 40], [], [], 'beach'] };
const atName = async (key, who) => {
  const [id, map, at, flags, , land] = NAME[key], o = await family(3, flags, id === 'c16d_name_event' ? ['c16d_name', 'c16_act4'] : []), { a, world } = o; world.offline = false; world.data.names = {};
  for (const q of o.bots) { await put(o, q, map, at); q.choice = 0; }
  answers(o.a, [['名前を付ける', (l) => l[2].indexOf(who)]]);
  if (id === 'c16d_name_event') runScript(world, a.s, id); else new ScriptRun(world, a.s, o.bots.map((q) => q.s), [['nameLand', land], ['say', null, '終わり']], { scriptId: id, owner: a.s, restart: true }).start();
  return { ...o, land, asked: (q) => steps(q).some((s) => s[0] === 'nameLand') };
};
for (const key of Object.keys(NAME)) test(`名前を 付ける 番（${key}）: 30秒 ほかの 画面を 見ても 番は うつらない。60秒で うつる 時は「画面が閉じている」と 言う`, async () => {
  const o = await atName(key, 'ハナ'), { a, b, world, land } = o; const turn = () => [...world.runs.values()][0]?.turn;
  for (let i = 0; i < 900 && turn() !== b.s.id; i++) { a.flushQueue(); await tickN(world, 1); } assert.equal(turn(), b.s.id);
  hide(b, true); await sec(o, 50); assert.equal(turn(), b.s.id, '50秒は まだ'); await sec(o, 13); assert.notEqual(turn(), b.s.id); a.flushQueue(); await sec(o, 1);
  assert.ok(said(a, /ハナの画面が、閉じている。\n代わりに、ソラが名前を付けよう/)); assert.ok(!said(a, /通信が、途切れた/));
  hide(b, false); assert.ok(await quiet(world, o.bots)); assert.equal(world.data.names[land].by, 'ソラ'); assert.ok(free(o));
});
test('名前の 場面を 引きついだ 時: 「付けた人」は、本当に 付けた 人の 名前', async () => {
  const o = await atName('第5部第2章', 'ソラ'), { a, b, world } = o; const run = [...world.runs.values()][0];
  for (let i = 0; i < 900 && run.turn !== a.s.id; i++) { a.flushQueue(); await tickN(world, 1); } assert.equal(run.turn, a.s.id);
  hide(a, true); await sec(o, 50); assert.equal(run.init, a.s, '50秒は 待つ'); await sec(o, 14); if (run.init === a.s) { if (!b.s.busy) runScript(world, b.s, 'c16d_name_event'); await sec(o, 1); }
  assert.notEqual(run.init, a.s, '引きついだ'); const who = run.init.char.name; assert.equal(steps(o.bots.find((q) => q.s === run.init)).filter((s) => s[0] === 'nameLand').at(-1)[2].who, who);
  assert.ok(await quiet(world, [b, o.r])); assert.equal(world.data.names.mt_red.by, who); assert.equal(world.data.names.mt_blue.by, who);
});

// ───── 負けた 後の もう一度（前の 版の でたらめの 試しで「2回 勝った」と 数えて いた 形: 1回目は 負けて いた）─────
test('始めた 人が 負けた 後に ほかの 家族が ふむ: もう一度 戦える（正しい）。勝つのは 1回・ごほうびも 1回', async () => {
  for (const id of ['c12a_pocket_event', 'c12a_elder_event', 'c16b_boss_event']) {
    const sc = ALL.find((e) => e.id === id), o = await mk(sc), { a, b, world } = o, res = []; world.offline = false; const w = ScriptRun.prototype.runSteps; await put(o, b, ...TOWN); await put(o, a, sc.map, sc.before); answers(a, PICK); answers(b, PICK); await sc.go(o, a);
    for (let i = 0; i < 900 && !world.battles.size; i++) { a.flushQueue(); await tickN(world, 1); } const c1 = [...world.battles.values()][0]; for (const e of c1.battle.allies) if (e.alive) c1.battle.kill(e); c1.battle.checkEnd();
    for (let i = 0; i < 400 && world.runs.size; i++) { a.flushQueue(); await tickN(world, 1); } assert.equal(world.runs.size, 0); assert.ok(!o.c.flags[sc.flag], `${id} 負けた`); res.push(shards(o.c));
    world.disconnect(a.s, a.conn); await sec(o, 31); await put(o, b, sc.map, sc.before); await sc.go(o, b); assert.ok(await quiet(world, [b]), id); assert.ok(o.c.flags[sc.flag], id); assert.equal(o.fights.size, 2);
    const at = bag(b); await put(o, b, sc.map, sc.before); await sc.go(o, b); assert.ok(await quiet(world, [b])); assert.equal(o.fights.size, 2, `${id} もう 始まらない`); assert.equal(bag(b), at); void w;
  }
});
