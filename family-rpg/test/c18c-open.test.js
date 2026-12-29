// 第6部 第1章 第3幕を 開けた 版: もう 第2幕を 終えて いた 人・とちゅうの 人・家族 4人・古い 画面の 人・どの 地図からも 出られる ※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { person } from './c18a-play.mjs';
import { NEXT as NEXT_B, whole as wholeB } from './c18b-story.mjs';
import { NEXT, whole } from './c18c-story.mjs';
import { fixedWorld, place, talkTo } from './c9a-play.js';
import { joinParty, quiet, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { warpWorld, enterMap, useWarp } from '../tools/warp-table.mjs';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B, C18B_LINE, C18B_MAP } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK as KB } from '../public/js/shared/maps/c18b-names.js';
import { C18A_MARK } from '../public/js/shared/maps/c18a-names.js';
import { C18C as C, C18C_LINE, C18C_MAP as W, C18C_MAP_IDS, PART6_C18C_OPEN } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK as K } from '../public/js/shared/maps/c18c-names.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';
import { C18B_OBJ } from '../public/js/shared/data/c18b-objective.js';
import { C18C_OBJ, C18C_OBJ_ALL } from '../public/js/shared/data/c18c-objective.js';
import { C18D_OBJ, C18D_OBJ_ALL } from '../public/js/shared/data/c18d-objective.js';
import { C18D_MAP_IDS } from '../public/js/shared/maps/c18d-flags.js';
import { C19A_MAP_IDS } from '../public/js/shared/maps/c19a-flags.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { CH18C_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c18c.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { ruraShown } from '../public/js/shared/data/rura-places.js';
import { questMarks } from '../public/js/shared/data/quest-targets.js';
import { screenOld } from '../public/js/shared/screen-maps.js';

const back = async (b, conn = {}) => { b.world.disconnect(b.s, b.conn); const n = new Bot(b.world, b.name); await n.login(); Object.assign(n.conn, conn); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), says = (b, from) => steps(b, from).filter((q) => q[0] === 'say').map((q) => `${q[1]}:${q[2]}`);
const partyObj = (b) => b.msgs.filter((m) => m.t === 'party').at(-1).party?.objective;
const DONE = [...C18A_LINE, ...C18B_LINE, ...[C18A_MARK, KB].flatMap((o) => Object.values(o)).filter((f) => typeof f === 'string')], OLD = { web: true, maps: 18, c18b: 1, c18c: 0 };
const r3 = MAPS[C18B_MAP.r3], seto = r3.npcById.c18c_seto_g, front = (b) => place(b, r3.id, Math.floor(seto.x), Math.floor(seto.y) + 1);

test('前の 版で 第2幕を 終えた 人: 入ると、目標・行き先・しおりが 第3幕へ 進み、セトに 話すと 始まる', async () => {
  assert.equal(PART6_C18C_OPEN, true); assert.match(C18B_OBJ.act2, /続きはアップデート/);
  const w = fixedWorld(18600), a = await person(w, 'ソラ', DONE); a.s.char.objective = C18B_OBJ.act2;
  const n = await back(a); assert.equal(n.s.char.objective, C18C_OBJ.go); assert.doesNotMatch(n.s.char.objective, /続きは/);
  const n2 = await back(n), has = w.hasFlagFn(n2.s); assert.equal(n2.s.char.objective, C18C_OBJ.go);
  for (const t of CH18C_OBJECTIVE_TARGETS[C18C_OBJ.go]) assert.ok(condOk(MAPS[t.map].npcById[t.npc].show, has), '行き先の 人が いる');
  answers(n2, [['町へ行く', 0]]); await front(n2); await talkTo(n2, r3.id, 'c18c_seto_g', 0); await quiet(w, [n2]); assert.ok(n2.s.char.flags[C.start]); assert.equal(n2.s.char.objective, C18C_OBJ.start); assert.equal(storyPlace(n2.s.char).label, '第6部 第1章 第3幕'); assert.ok(C18C_MAP_IDS.includes(n2.s.map));
});
test('第2幕を 今 終えた 家族 4人: その 時から 第3幕の 目標。セトに 話すと 4人とも 町へ', async () => {
  const w = fixedWorld(18601), last = NEXT_B.at(-1)[0], line = DONE.filter((f) => f !== last), l = []; assert.equal(last, C18B.act2); for (const n of ['ソラ', 'ママ', 'パパ', 'ハル']) l.push(await person(w, n, n === 'ハル' ? [] : line)); for (const b of l.slice(1)) await joinParty(w, l[0], b);
  await wholeB(l); await quiet(w, l); assert.ok(l[0].s.char.flags[C18B.act2]); assert.equal(l[0].s.char.objective, C18C_OBJ.go); for (const b of l.slice(1)) assert.equal(partyObj(b), C18C_OBJ.go, b.name);
  await whole(l, { loose: true }); assert.equal(l[0].s.char.objective, C18D_OBJ.go); assert.doesNotMatch(C18D_OBJ.go, /続きは/); for (const b of l) assert.ok(!b.s.busy, b.name); for (const b of l.slice(1)) assert.equal(partyObj(b), C18D_OBJ.go, b.name); // 題の 後は、その まま 第4幕の 目標
});
test('まだ 第1幕・第2幕の とちゅうの 人: 目標は その まま・第3幕の 人も 道も 出ない・場面は 始まらない', async () => {
  const LINE = [...C18A_LINE, ...C18B_LINE].slice(0, -1), ev = Object.keys(SCRIPTS).filter((k) => /^c18c_.*event$/.test(k)); assert.ok(ev.length >= 8);
  for (let i = 0; i <= LINE.length; i++) {
    const w = fixedWorld(18610 + i), a = await person(w, 'ソラ', LINE.slice(0, i)), b = await person(w, 'ママ', [...DONE, ...C18C_LINE]), want = objective18a((f) => !!a.s.char.flags[f]); assert.ok(![...C18C_OBJ_ALL, ...C18D_OBJ_ALL].includes(want), want);
    const n = await back(a); await joinParty(w, n, b); assert.equal(n.s.char.objective, want); const has = w.hasFlagFn(n.s); // 家族（b）は もう 終えて いても、リーダー（n）の 所まで
    const LATER = [...C18C_MAP_IDS, ...C18D_MAP_IDS, ...C19A_MAP_IDS]; // 第4幕・第2章の 地図の 中（下りる 道は いつも ある）は 見ない。そこへ 入る 道が 出て いない 事を 見る
    for (const m of Object.values(MAPS)) if (!m.c18c && !LATER.includes(m.id)) { for (const q of m.npcs || []) assert.ok(!/^c18[cd]_/.test(q.id) || !condOk(q.show, has), `${LINE[i - 1]} ${m.id} ${q.id}`); for (const q of m.warps || []) assert.ok(!LATER.includes(q.to?.map) || !condOk(q.show, has), `${LINE[i - 1]} ${m.id} の 道`); }
    for (const id of ev) { const k = n.msgs.length; runScript(w, n.s, id); assert.ok(await quiet(w, [n, b]), id); assert.deepEqual(says(n, k), [], `${LINE[i - 1]} ${id}`); assert.ok(!n.s.busy); }
    assert.ok(![...C18C_LINE, K.came].some((f) => n.s.char.flags[f]));
  }
});
test('前からの 人の 一言: 第3幕が 進むと 変わる（第2幕の 言葉の まま 止まらない）', async () => {
  const w = fixedWorld(18602), talk = async (flags) => { const b = await person(w, `ソ${flags.length}`, flags), o = {}; answers(b, []); for (const id of ['c18a_orca_h', 'c17d_ship', 'harbor_master', 'c18b_x_kuga', 'c17d_keeper', 'port_kid']) { const n = b.msgs.length; for (let i = 0; i < 4; i++) { runScript(w, b.s, id); assert.ok(await quiet(w, [b], 9000), id); } o[id] = says(b, n); assert.ok(o[id].length, `${id} 何も 言わない`); assert.doesNotMatch(o[id].join(), /アップデート/); } return o; };
  const two = await talk(DONE), three = await talk([...DONE, K.came, ...C18C_LINE.slice(0, 3)]), end = await talk([...DONE, K.came, ...C18C_LINE]);
  for (const id of Object.keys(two)) for (const l of [three, end]) assert.ok(l[id].some((t) => !two[id].includes(t)), `${id} が 第2幕の まま: ${l[id]}`);
});
test('チズ: 今の 幕の 一言は 1つだけ・発見帳の 用事は そのまま', () => { // c15a-play.js が 第5部の 台本を もう一度 まぜる ので、べつの node で
  const code = `const { SCRIPTS } = await import(${JSON.stringify(new URL('../public/js/shared/data/story.js', import.meta.url).href)}); const f = (l) => SCRIPTS.c15a_chizu({ flag: (k) => l.some((q) => k.startsWith(q)), c: { flags: {} }, char: { flags: {} }, here: { s: {} } }).map((q) => q[0]).join(); console.log(['c15a_|c18a_', 'c15a_|c18a_|c18b_', 'c15a_|c18a_|c18b_|c18c_|c18_'].map((q) => f(q.split('|'))).join(' ')); process.exit(0);`;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: '' } }); assert.equal(r.stdout.trim(), 'say,choice say,choice say,choice', r.stderr);
});
test('古い 画面の 人: 始まらない・知らせが 出る・動ける。開き直すと 始まる。リーダーが 新しい 画面なら 家族は その まま 待てる', async () => {
  const w = fixedWorld(18603), a = await person(w, 'ソラ', DONE); a.s.char.objective = C18B_OBJ.act2; const n = await back(a, OLD); assert.ok(screenOld(n.s, 'c18c_start_event') && !screenOld(n.s, C18B_MAP.r3)); answers(n, [['町へ行く', 0]]);
  await front(n); const k = n.msgs.length; runScript(w, n.s, 'c18c_start_event'); await quiet(w, [n]); assert.deepEqual(says(n, k), []); assert.ok(!n.s.busy && !n.s.char.flags[K.came] && n.s.map === r3.id); assert.ok(n.msgs.slice(k).some((m) => m.t === 'toast' && /開き直/.test(m.text)));
  for (const q of r3.warps.filter((e) => C18C_MAP_IDS.includes(e.to?.map))) { n.s.char.flags[K.came] = true; await place(n, r3.id, Math.floor(q.x), Math.floor(q.y)); await quiet(w, [n]); assert.ok(!C18C_MAP_IDS.includes(n.s.map), '町へ 入らない'); assert.ok(!n.s.busy); delete n.s.char.flags[K.came]; }
  const m = await back(n, { ...OLD, c18c: 1 }); answers(m, [['町へ行く', 0]]); await front(m); await talkTo(m, r3.id, 'c18c_seto_g', 0); await quiet(w, [m]); assert.ok(m.s.char.flags[C.start]);
  // 町の 中で やめた 人が、前の 画面の まま つなぎ直した
  assert.ok(C18C_MAP_IDS.includes(m.s.map)); const o = await back(m, OLD); await quiet(w, [o]); assert.ok(!o.s.busy); assert.ok(o.msgs.some((q) => q.t === 'toast' && /開き直/.test(q.text)) || !C18C_MAP_IDS.includes(o.s.map), `${o.s.map}`);
});
test('出口: 第3幕の どの 地図からも・どの 段でも・入って きた きろくが なくても、ルーラ・羽・リレミト・導きの糸で 外へ 出られる', async () => {
  const ctx = await warpWorld(), { c } = ctx, all = [...C18C_LINE, ...Object.values(K)]; let n = 0; assert.equal(C18C_MAP_IDS.length, Object.values(W).length);
  const stages = [[], ...NEXT.map((_, i) => NEXT.slice(0, i + 1).map(([f]) => f))];
  for (const st of stages) { for (const f of all) delete c.flags[f]; for (const f of [K.came, ...st]) c.flags[f] = true;
    for (const id of C18C_MAP_IDS) for (const how of ['ルーラ', '羽', 'リレミト', '糸']) for (const rec of [true, false]) { enterMap(ctx, id, rec); assert.equal(ctx.s.map, id); const r = useWarp(ctx, how), at = `${id} ${how} ${st.at(-1) || 'はじめ'} ${rec}`; assert.ok(r.ok && r.to?.[3], `${at} ${r.text}`); assert.ok(!C18C_MAP_IDS.includes(r.to[0]), `${at} → ${r.to[0]}`); n++; } }
  assert.equal(n, stages.length * C18C_MAP_IDS.length * 8);
});

test('桟橋の 後の「帆の下の町へ、もどろう」: ルーラの 一覧に 町が ある・浜からの しるしは 七つ目の ドア（船の 山を 登り直さない）', () => {
  const flags = Object.fromEntries([...DONE, C18B.act2, K.came, C.start, C.guest, K.went, C.home].map((f) => [f, true])), c = { flags, visited: {} }, drift = 'c18a_drift';
  assert.ok(ruraShown(W.town, {}, flags)); assert.ok(!ruraShown(W.town, {}, { ...flags, [K.came]: false }), '町に 入る 前は 出ない');
  const obj = objective18a((f) => !!flags[f]), m = questMarks(c, drift, obj, [], { x: 20, y: 20 }).find((q) => q.kind === 'main'), l = MAPS[drift].links.find((q) => q.to === C18B_MAP.kuga);
  assert.ok(l && m); assert.deepEqual([m.x, m.y], [l.x, l.y]);
  assert.notDeepEqual((({ x, y }) => [x, y])(questMarks({ flags: { ...flags, [C18B.kuga]: false } }, drift, obj, [], { x: 20, y: 20 }).find((q) => q.kind === 'main') || {}), [l.x, l.y], 'ドアを 通れない 人には ささない');
});
