// 第6部 第2章 第1幕を 開けた 版（今の 旗の まま）: 第4幕を 終えて 止まって いた 人・今 終えた 家族・とちゅうの 人・古い 画面の 人・どの 地図からも 出られる ※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UPTO, YES, order } from './c19a-story.mjs'; // いちばん 先に（NEXT を この 幕の 物に かえる）
import { NEXT, talk, whole } from './c18d-story.mjs';
import { person } from './c18a-play.mjs';
import { fixedWorld, place } from './c9a-play.js';
import { joinParty, quiet, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { warpWorld, enterMap, useWarp } from '../tools/warp-table.mjs';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { C18A_LINE } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_LINE } from '../public/js/shared/maps/c18c-flags.js';
import { C18D as C4, C18D_LINE, C18D_MAP as W4 } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K4 } from '../public/js/shared/maps/c18d-names.js';
import { C19A as C, C19A_MAP as W, C19A_MAP_IDS, PART6_C19A_OPEN } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK as K } from '../public/js/shared/maps/c19a-names.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';
import { C18D_OBJ } from '../public/js/shared/data/c18d-objective.js';
import { C19A_OBJ, C19A_OBJ_ALL } from '../public/js/shared/data/c19a-objective.js';
import { CH19A_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c19a.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { ruraShown } from '../public/js/shared/data/rura-places.js';
import { screenOld } from '../public/js/shared/screen-maps.js';

const back = async (b, conn = {}) => { b.world.disconnect(b.s, b.conn); const n = new Bot(b.world, b.name); await n.login(); Object.assign(n.conn, conn); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; answers(n, YES()); return n; };
const says = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps).filter((q) => q[0] === 'say').map((q) => `${q[1]}:${q[2]}`);
const partyObj = (b) => b.msgs.filter((m) => m.t === 'party').at(-1).party?.objective, told = (b, from) => b.msgs.slice(from).some((m) => m.t === 'toast' && /開き直/.test(m.text));
const DONE = UPTO(null), OLD = { web: true, maps: 18, c18b: 1, c18c: 1, c18d: 1 }, MINE = [...Object.values(C), ...Object.values(K)], ACT = '第6部 第2章 第1幕';

test('前の 版で 第4幕を 終えて 止まって いた 人（オルカの 話の 前でも 後でも）: 入ると、目標・行き先・しおりが 第2章へ 進み、うろの ハルカに 話すと 始まる', async () => {
  assert.equal(PART6_C19A_OPEN, true); assert.match(C18D_OBJ.act4, /続きはアップデート/); assert.ok(DONE.includes(C4.act4)); let seed = 19800;
  for (const flags of [DONE, DONE.filter((f) => f !== K4.oruka)]) {
    const w = fixedWorld(seed++), a = await person(w, 'ソラ', flags); a.s.char.objective = C18D_OBJ.act4;
    const n = await back(a); assert.equal(n.s.char.objective, C19A_OBJ.go); assert.doesNotMatch(n.s.char.objective, /続きは/); assert.equal(storyPlace(n.s.char).label, '第6部 第1章 第4幕'); assert.ok(ruraShown(W4.top, {}, n.s.char.flags), 'ルーラで うろへ');
    const n2 = await back(n), has = w.hasFlagFn(n2.s); assert.equal(n2.s.char.objective, C19A_OBJ.go);
    assert.ok(CH19A_OBJECTIVE_TARGETS[C19A_OBJ.go].length); for (const t of CH19A_OBJECTIVE_TARGETS[C19A_OBJ.go]) assert.ok(condOk(MAPS[t.map].npcById[t.npc].show, has), '行き先の 人が いる');
    await talk([n2], W4.top, 'c19a_haruka_u'); assert.ok(n2.s.char.flags[K.neta]); assert.equal(n2.s.char.objective, C19A_OBJ.neta); assert.ok(!n2.s.busy);
    await talk([n2], W.dock, 'c19a_haruka_d'); assert.ok(n2.s.char.flags[C.start]); assert.equal(storyPlace(n2.s.char).label, ACT); assert.equal(storyPlace(n2.s.char).actTitle, '', '題は 見てから');
  }
});
test('第4幕を 今 終えた 家族 4人: 題の あとの 目標が 第2章に なり、だれの 画面にも「続きは」が 出ない。そのまま 終わりまで 行ける', async () => {
  const w = fixedWorld(19805), line = DONE.filter((f) => ![C4.act4, K4.oruka].includes(f)), l = []; for (const n of ['ソラ', 'ママ', 'パパ', 'ハル']) l.push(await person(w, n, n === 'ハル' ? [] : line)); for (const b of l.slice(1)) await joinParty(w, l[0], b);
  for (const b of l) answers(b, YES()); await place(l[0], W4.top, 20, 24); for (const b of l.slice(1)) await place(b, W4.top, 21, 25); const at = l.map((b) => b.msgs.length);
  runScript(w, l[0].s, 'c18d_robo_event'); assert.ok(await quiet(w, l, 20000)); assert.ok(l[0].s.char.flags[C4.act4]); assert.equal(l[0].s.char.objective, C19A_OBJ.go); for (const b of l.slice(1)) assert.equal(partyObj(b), C19A_OBJ.go, b.name);
  for (const [i, b] of l.entries()) assert.doesNotMatch(JSON.stringify(b.msgs.slice(at[i]).filter((m) => m.t === 'script' || m.t === 'toast')), /続きはアップデート/, b.name);
  order('ame'); await whole(l); order('tane'); assert.ok(l[0].s.char.flags[C.act1]); assert.equal(l[0].s.char.objective, C19A_OBJ.act1); for (const b of l) assert.ok(!b.s.busy, b.name); for (const b of l.slice(1)) assert.equal(partyObj(b), C19A_OBJ.act1, b.name);
});
test('まだ 第1章の とちゅうの 人: 目標は その まま・第2章の 人も 道も 出ない・場面は 始まらない（家族が もう 終えて いても）', async () => {
  const LINE = [...C18A_LINE, ...C18B_LINE, ...C18C_LINE, ...C18D_LINE].slice(0, -1), ev = Object.keys(SCRIPTS).filter((k) => /^c19a_.*event$/.test(k) && k !== 'c19a_moya_event'); /* もやで もどされる 一言は、海の 上だけ */ assert.ok(ev.length >= 12, `${ev.length}`);
  for (let i = 0; i <= LINE.length; i++) {
    const w = fixedWorld(19810 + i), a = await person(w, 'ソラ', LINE.slice(0, i)), b = await person(w, 'ママ', UPTO(C.act1)), want = objective18a((f) => !!a.s.char.flags[f]), at = LINE[i - 1] || 'はじめ'; assert.ok(!C19A_OBJ_ALL.includes(want), want);
    const n = await back(a); await joinParty(w, n, b); assert.equal(n.s.char.objective, want); const has = w.hasFlagFn(n.s); assert.notEqual(storyPlace(n.s.char)?.label, ACT);
    for (const m of Object.values(MAPS)) if (!C19A_MAP_IDS.includes(m.id)) { for (const q of m.npcs || []) assert.ok(!/^c19a_/.test(q.id) || !condOk(q.show, has), `${at} ${m.id} ${q.id}`); for (const q of m.warps || []) assert.ok(!C19A_MAP_IDS.includes(q.to?.map) || !condOk(q.show, has), `${at} ${m.id} の 道`); }
    for (const id of ev) { const k = n.msgs.length; runScript(w, n.s, id); assert.ok(await quiet(w, [n, b]), id); assert.deepEqual(says(n, k), [], `${at} ${id}`); assert.ok(!n.s.busy); }
    assert.deepEqual(MINE.filter((f) => n.s.char.flags[f]), [], at);
  }
});
test('古い 画面の 人: 始まらない・知らせが 出る・動ける・船着き場や 島へ 入らない。開き直すと 始まる', async () => {
  const w = fixedWorld(19890), a = await person(w, 'ソラ', DONE); a.s.char.objective = C18D_OBJ.act4; const n = await back(a, OLD), h = MAPS[W4.top].npcById.c19a_haruka_u; assert.ok(screenOld(n.s, 'c19a_start0_event') && screenOld(n.s, W.dock) && !screenOld(n.s, W4.top));
  await place(n, W4.top, Math.floor(h.x), Math.floor(h.y) + 1); const k = n.msgs.length; n.send({ t: 'interact', kind: 'npc', id: 'c19a_haruka_u' }); await quiet(w, [n]); assert.ok(!n.s.busy && !MINE.some((f) => n.s.char.flags[f]), '始まらない'); assert.equal(n.s.map, W4.top); assert.ok(told(n, k), '知らせ');
  const m = await back(n, { ...OLD, maps: 19 }); await talk([m], W4.top, 'c19a_haruka_u'); assert.ok(m.s.char.flags[K.neta]);
  const e = await person(w, 'ママ', UPTO(K.neta)), o = await back(e, OLD), gates = Object.values(MAPS).flatMap((q) => (C19A_MAP_IDS.includes(q.id) ? [] : (q.warps || []).filter((x) => C19A_MAP_IDS.includes(x.to?.map)).map((x) => [q.id, x]))); assert.ok(gates.length);
  for (const [id, q] of gates) { await place(o, id, Math.floor(q.x), Math.floor(q.y)); await quiet(w, [o]); assert.ok(!C19A_MAP_IDS.includes(o.s.map), `${id} から 入らない`); assert.ok(!o.s.busy); }
  for (const id of C19A_MAP_IDS) { const w = fixedWorld(19891), f = await person(w, 'パパ', UPTO(C.ame)); await place(f, id, 20, 20); const g = await back(f, OLD); await quiet(w, [g]); assert.ok(!g.s.busy); assert.ok(told(g) || !C19A_MAP_IDS.includes(g.s.map), `${id} ${g.s.map}`); }
});
test('出口: 第2章の どの 地図からも・どの 段でも・入って きた きろくが なくても、ルーラ・羽・リレミト・導きの糸で 外へ 出られる', async () => {
  const ctx = await warpWorld(), { c } = ctx; let n = 0; for (const f of DONE) c.flags[f] = true; const to = new Set();
  const stages = [[], ...NEXT.map(([f]) => UPTO(f).filter((q) => !DONE.includes(q)))];
  for (const st of stages) { for (const f of MINE) delete c.flags[f]; for (const f of st) c.flags[f] = true;
    for (const id of C19A_MAP_IDS) for (const how of ['ルーラ', '羽', 'リレミト', '糸']) for (const rec of [true, false]) { enterMap(ctx, id, rec); assert.equal(ctx.s.map, id); const r = useWarp(ctx, how), at = `${id} ${how} ${st.at(-1) || 'はじめ'} ${rec}`; assert.ok(r.ok && r.to?.[3], `${at} ${r.text}`); assert.ok(!C19A_MAP_IDS.includes(r.to[0]), `${at} → ${r.to[0]}`); to.add(`${how} ${r.to[0]}`); n++; } }
  assert.equal(n, stages.length * C19A_MAP_IDS.length * 8); assert.ok(![...to].some((t) => /null|undefined/.test(t)), [...to].join());
});
