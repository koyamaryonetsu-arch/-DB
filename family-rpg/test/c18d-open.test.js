// 第6部 第1章 第4幕を 開けた 版: もう 第3幕を 終えて いた 人・とちゅうの 人・家族 4人・古い 画面の 人・どの 地図からも 出られる ※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { NEXT as NEXT_C, whole as wholeC } from './c18c-story.mjs';
import { NEXT, BEFORE, UPTO, YES, talk, whole } from './c18d-story.mjs';
import { fixedWorld, place } from './c9a-play.js';
import { joinParty, quiet, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { warpWorld, enterMap, useWarp } from '../tools/warp-table.mjs';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C, C18C_LINE, C18C_MAP as W3, C18C_MAP_IDS } from '../public/js/shared/maps/c18c-flags.js';
import { C18D as C, C18D_LINE, C18D_MAP as W, C18D_MAP_IDS, PART6_C18D_OPEN } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K } from '../public/js/shared/maps/c18d-names.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';
import { C18C_OBJ } from '../public/js/shared/data/c18c-objective.js';
import { C18D_OBJ, C18D_OBJ_ALL, objective18d } from '../public/js/shared/data/c18d-objective.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { CH18D_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c18d.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { ruraShown } from '../public/js/shared/data/rura-places.js';
import { screenOld } from '../public/js/shared/screen-maps.js';

const back = async (b, conn = {}) => { b.world.disconnect(b.s, b.conn); const n = new Bot(b.world, b.name); await n.login(); Object.assign(n.conn, conn); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; answers(n, YES()); return n; };
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), says = (b, from) => steps(b, from).filter((q) => q[0] === 'say').map((q) => `${q[1]}:${q[2]}`);
const partyObj = (b) => b.msgs.filter((m) => m.t === 'party').at(-1).party?.objective, told = (b, from) => b.msgs.slice(from).some((m) => m.t === 'toast' && /開き直/.test(m.text));
const DONE = BEFORE, OLD = { web: true, maps: 18, c18b: 1, c18c: 1, c18d: 0 }, MINE = [...C18D_LINE, ...Object.values(K)], ACT = '第6部 第1章 第4幕', AFTER = objective18d((f) => f === C.act4); // 終わった 後の 目標（第2章が 開いて いれば、その はじめの 物）

test('前の 版で 第3幕を 終えて 止まって いた 人: 入ると、目標・行き先・しおりが 第4幕へ 進み、町の セトに 話すと 始まる', async () => {
  assert.equal(PART6_C18D_OPEN, true); assert.match(C18C_OBJ.act3, /続きはアップデート/); assert.ok(DONE.includes(C18C.act3));
  const w = fixedWorld(18700), a = await person(w, 'ソラ', DONE); a.s.char.objective = C18C_OBJ.act3;
  const n = await back(a); assert.equal(n.s.char.objective, C18D_OBJ.go); assert.doesNotMatch(n.s.char.objective, /続きは/); assert.equal(storyPlace(n.s.char).label, '第6部 第1章 第3幕'); assert.ok(ruraShown(W3.town, {}, n.s.char.flags), 'ルーラで 町へ');
  const n2 = await back(n), has = w.hasFlagFn(n2.s); assert.equal(n2.s.char.objective, C18D_OBJ.go); // 入り直しても 同じ
  assert.ok(CH18D_OBJECTIVE_TARGETS[C18D_OBJ.go].length); for (const t of CH18D_OBJECTIVE_TARGETS[C18D_OBJ.go]) assert.ok(condOk(MAPS[t.map].npcById[t.npc].show, has), '行き先の 人が いる');
  await talk([n2], W3.town, 'c18d_seto_b'); assert.ok(n2.s.char.flags[C.start]); assert.equal(n2.s.char.objective, C18D_OBJ.start); assert.equal(storyPlace(n2.s.char).label, ACT); assert.ok(!n2.s.busy);
});
test('第3幕を 今 終えた 家族 4人: その 時から 第4幕の 目標。セトに 話すと 始まり、終わりまで 行ける', async () => {
  const w = fixedWorld(18701), last = C18C.act3, line = DONE.filter((f) => f !== last), l = []; assert.equal(NEXT_C.at(-1)[0], last);
  for (const n of ['ソラ', 'ママ', 'パパ', 'ハル']) l.push(await person(w, n, n === 'ハル' ? [] : line)); for (const b of l.slice(1)) await joinParty(w, l[0], b);
  await wholeC(l); await quiet(w, l); assert.ok(l[0].s.char.flags[last]); assert.equal(l[0].s.char.objective, C18D_OBJ.go); for (const b of l.slice(1)) assert.equal(partyObj(b), C18D_OBJ.go, b.name);
  await whole(l); assert.ok(l[0].s.char.flags[C.act4]); assert.equal(l[0].s.char.objective, AFTER); for (const b of l) assert.ok(!b.s.busy, b.name); for (const b of l.slice(1)) assert.equal(partyObj(b), AFTER, b.name);
});
test('まだ 第1〜3幕の とちゅうの 人: 目標は その まま・第4幕の 人も 道も 出ない・場面は 始まらない（家族が もう 終えて いても）', async () => {
  const LINE = [...C18A_LINE, ...C18B_LINE, ...C18C_LINE].slice(0, -1), ev = Object.keys(SCRIPTS).filter((k) => /^c18d_.*event$/.test(k)); assert.ok(ev.length >= 15, `${ev.length}`);
  for (let i = 0; i <= LINE.length; i++) {
    const w = fixedWorld(18710 + i), a = await person(w, 'ソラ', LINE.slice(0, i)), b = await person(w, 'ママ', UPTO(NEXT.at(-1)[0])), want = objective18a((f) => !!a.s.char.flags[f]), at = LINE[i - 1] || 'はじめ'; assert.ok(!C18D_OBJ_ALL.includes(want), want);
    const n = await back(a); await joinParty(w, n, b); assert.equal(n.s.char.objective, want); const has = w.hasFlagFn(n.s); assert.notEqual(storyPlace(n.s.char)?.label, ACT);
    for (const m of Object.values(MAPS)) if (!C18D_MAP_IDS.includes(m.id)) { for (const q of m.npcs || []) assert.ok(!/^c18d_/.test(q.id) || !condOk(q.show, has), `${at} ${m.id} ${q.id}`); for (const q of m.warps || []) assert.ok(!C18D_MAP_IDS.includes(q.to?.map) || !condOk(q.show, has), `${at} ${m.id} の 道`); }
    for (const id of ev) { const k = n.msgs.length; runScript(w, n.s, id); assert.ok(await quiet(w, [n, b]), id); assert.deepEqual(says(n, k), [], `${at} ${id}`); assert.ok(!n.s.busy); }
    assert.deepEqual(MINE.filter((f) => n.s.char.flags[f]), [], at);
  }
});
test('前からの 人の 一言: 第4幕が 進むと 変わる（第3幕の 言葉の まま 止まらない）', async () => {
  const w = fixedWorld(18702), IDS = ['kassha', 'hatome', 'homori', 'arai', 'tokei', 'ichi', 'mohei', 'ko', 'mado'].map((k) => `c18c_t_${k}`).concat('c18a_orca_h', 'harbor_master');
  const hear = async (name, flags) => { const b = await person(w, name, flags), o = {}; answers(b, []); for (const id of IDS) { assert.ok(SCRIPTS[id], id); const n = b.msgs.length; for (let i = 0; i < 4; i++) { runScript(w, b.s, id); assert.ok(await quiet(w, [b], 9000), id); } o[id] = says(b, n); assert.ok(o[id].length, `${id} 何も 言わない`); assert.doesNotMatch(o[id].join(), /アップデート/); } return o; };
  const three = await hear('ソラ', DONE), mid = await hear('ママ', UPTO(C.told)), end = await hear('パパ', UPTO(NEXT.at(-1)[0]));
  for (const id of IDS) for (const [k, l] of [...(/^c18c_t_/.test(id) ? [['話の 後', mid]] : []), ['題の 後', end]]) assert.ok(l[id].some((t) => !three[id].includes(t)), `${id} ${k} が 第3幕の まま: ${l[id]}`);
});
test('古い 画面の 人: 始まらない・知らせが 出る・動ける・森へ 入らない。開き直すと 始まる', async () => {
  const w = fixedWorld(18703), a = await person(w, 'ソラ', DONE); a.s.char.objective = C18C_OBJ.act3; const n = await back(a, OLD), n0 = MAPS[W3.town].npcById.c18d_seto_b; assert.ok(screenOld(n.s, 'c18d_start_event') && screenOld(n.s, W.n1) && !screenOld(n.s, W3.town));
  await place(n, W3.town, Math.floor(n0.x), Math.floor(n0.y) + 1); let k = n.msgs.length; n.send({ t: 'interact', kind: 'npc', id: 'c18d_seto_b' }); await quiet(w, [n]); assert.ok(!n.s.busy && !MINE.some((f) => n.s.char.flags[f]), '始まらない'); assert.equal(n.s.map, W3.town); assert.ok(told(n, k), '知らせ');
  const m = await back(n, { ...OLD, c18d: 1 }); await talk([m], W3.town, 'c18d_seto_b'); assert.ok(m.s.char.flags[C.start]);
  // 森へ 行ける 所まで 進んだ 人が、前の 画面の まま つなぎ直した: 森へは 入らない。森の 中に いた 人も、固まらない
  const e = await person(w, 'ママ', UPTO(C.told)), o = await back(e, OLD), gate = MAPS[W3.edge].warps.filter((q) => q.to?.map === W.n1); assert.ok(gate.length);
  for (const q of gate) { await place(o, W3.edge, Math.floor(q.x), Math.floor(q.y)); await quiet(w, [o]); assert.ok(!C18D_MAP_IDS.includes(o.s.map), '森へ 入らない'); assert.ok(!o.s.busy); }
  const f = await person(w, 'パパ', UPTO(K.mori)); await place(f, W.n1, 20, 40); const g = await back(f, OLD); await quiet(w, [g]); assert.ok(!g.s.busy); assert.ok(told(g) || !C18D_MAP_IDS.includes(g.s.map), g.s.map);
});
test('出口: 第4幕の どの 地図からも・どの 段でも・入って きた きろくが なくても、ルーラ・羽・リレミト・導きの糸で 外へ 出られる', async () => {
  const ctx = await warpWorld(), { c } = ctx; let n = 0; assert.equal(C18D_MAP_IDS.length, Object.values(W).length); for (const f of DONE) c.flags[f] = true;
  const stages = [[], ...NEXT.map(([f]) => UPTO(f).filter((q) => !DONE.includes(q)))];
  for (const st of stages) { for (const f of MINE) delete c.flags[f]; for (const f of st) c.flags[f] = true;
    for (const id of C18D_MAP_IDS) for (const how of ['ルーラ', '羽', 'リレミト', '糸']) for (const rec of [true, false]) { enterMap(ctx, id, rec); assert.equal(ctx.s.map, id); const r = useWarp(ctx, how), at = `${id} ${how} ${st.at(-1) || 'はじめ'} ${rec}`; assert.ok(r.ok && r.to?.[3], `${at} ${r.text}`); assert.ok(!C18D_MAP_IDS.includes(r.to[0]), `${at} → ${r.to[0]}`); n++; } }
  assert.equal(n, stages.length * C18D_MAP_IDS.length * 8);
});
