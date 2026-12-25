// 第158回（まとめ役）: 第2章を つないだ 形で、ほんとうの 世界を うごかして たしかめる（node --import ./test/c16-open-hook.mjs test/c16-int-play.mjs [round|party|plate|shore|marks|gift]。c16-int.test.js から）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, examine, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, pathTo } from './qb-helpers.js';
import { MAPS, condOk, isBlocked } from '../public/js/shared/maps/index.js';
import { C15C_LINE } from '../public/js/shared/maps/c15c-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE } from '../public/js/shared/maps/c16d-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';
import { C16C_MARK } from '../public/js/shared/maps/c16c-names.js';
import { C16D_MARK } from '../public/js/shared/maps/c16d-names.js';
import { VALLEY_POS16D } from '../public/js/shared/maps/c16d-rows.js';
import { VAL_POS16A } from '../public/js/shared/maps/c16a-rows.js';

const A = [...C15C_LINE, ...C15D_LINE, ...C16A_LINE], ALL = [...A, ...C16B_LINE, C16B_MARK.river, C16B_MARK.root, C16B_MARK.calm, ...C16C_LINE, C16C_MARK.root, C16C_MARK.calm, ...C16D_LINE, C16D_MARK.swamp, C16D_MARK.calm], V = 'c16a_valley';
const person = async (w, name, flags) => { const P = await player15(w, name, 'c15_act2', flags); P.bot.s.repelUntil = w.now() + 1e9; return P.bot; };
const say = (o) => console.log(JSON.stringify({ ok: true, ...o }));
// a → b の つなぎ目（その 人の 印で 通れる 物）を ふんで 行く
async function pass(b, to) {
  const m = MAPS[b.s.map], has = b.world.hasFlagFn(b.s), l = m.warps.filter((q) => q.to.map === to && condOk(q.show, has)); assert.ok(l.length, `${m.id} → ${to}`);
  const q = l[Math.floor(l.length / 2)], from = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, y]) => [q.x + x, q.y + y]).find(([x, y]) => x >= 0 && y >= 0 && x < m.w && y < m.h && !l.some((o) => o.x === x && o.y === y));
  await place(b, m.id, from[0], from[1]); await stepOn(b, q.x, q.y); await quiet(b.world, [b]); assert.equal(b.s.map, to, `${m.id} → ${to}`);
}
const invite = async (w, a, b) => { a.send({ t: 'party', action: 'invite', sid: b.s.id }); b.send({ t: 'party', action: 'accept' }); await step(w, [a, b], 2); };
const mode = process.argv[2];
if (mode === 'round') {
  const w = fixedWorld(15901), b = await person(w, 'ソラ', ALL), north = async (q) => { await talkTo(q, 'c15c_village', 'c15c_x_watch', 0); await quiet(w, [q]); assert.equal(q.s.map, 'c16a_road', '見はりに 話すと 北への 道へ'); };
  await north(b); const way = [V, 'c16b_1', 'c16b_2', 'c16b_3', 'c16d_1', 'c16d_2', 'c16d_3', 'c16d_4', 'c16d_3', 'c16d_2', 'c16d_1', 'c16c_3', 'c16c_2', 'c16c_1', V, 'c16c_1', 'c16c_2', 'c16c_3', 'c16d_1', 'c16b_3', 'c16b_2', 'c16b_1', V, 'c16a_road', 'c15c_village'];
  for (const to of way) await pass(b, to); await north(b);
  // まだの 人: 谷 → 両方の 山の 入口 → 谷 → 村
  const c = await person(w, 'ママ', A); await north(c); for (const to of [V, 'c16c_1', V, 'c16b_1', V, 'c16a_road', 'c15c_village']) await pass(c, to);
  say({ round: way.length });
}
if (mode === 'party') { // 先へ 進んだ 家族を 手伝いに 行った「まだの 人」: 分かれたら、自分の いた 所へ もどる
  const w = fixedWorld(15902, { offline: false }), a = await person(w, 'ソラ', ALL), b = await person(w, 'ママ', A), c = await person(w, 'パパ', A); const at = (q) => [q.s.map, Math.floor(q.s.x), Math.floor(q.s.y)];
  await place(b, V, VAL_POS16A.edge.x, 50); await place(c, 'c16a_road', 22, 30); const [B, C] = [at(b), at(c)];
  for (const map of ['c16b_3', 'c16c_2', 'c16c_3', 'c16d_3', 'c16d_4']) {
    await place(a, map, Math.floor(MAPS[map].w / 2), Math.floor(MAPS[map].h * 0.6)); await invite(w, a, b); await step(w, [a, b], 3); assert.equal(b.s.map, map, '手伝いに 来た');
    b.send({ t: 'party', action: 'leave' }); await step(w, [a, b], 6); assert.deepEqual(at(b), B, `${map} から もどる`);
  }
  // 3人: リーダーが 切れて、まだの 人が リーダーに なった → ぬければ 2人とも 自分の 所へ
  await invite(w, a, b); await invite(w, a, c); await step(w, [a, b, c], 3); assert.deepEqual([b.s.map, c.s.map], ['c16d_4', 'c16d_4']); w.disconnect(a.s, a.conn); await step(w, [b, c], 40);
  b.send({ t: 'party', action: 'leave' }); await step(w, [b, c], 40); if (c.s.map === 'c16d_4') { c.send({ t: 'party', action: 'leave' }); await step(w, [b, c], 40); }
  assert.deepEqual([at(b), at(c)], [B, C]); say({ party: 1 });
}
if (mode === 'plate') {
  const w = fixedWorld(15903), b = await person(w, 'ソラ', ALL), p = VALLEY_POS16D.plate, e = (n) => ({ n, by: 'パパ', t: 1, ch: 0 }), N = () => w.data.names, look = async () => { const n = b.msgs.length; await place(b, V, p.x, p.y + 1, 'up'); await examine(b, p.x, p.y); await quiet(w, [b]); return JSON.stringify(b.msgs.slice(n)); };
  w.data.names = { ...(w.data.names || {}), mt_red: e('ドン山'), mt_blue: e('ドコ山'), valley1: e('谷の名') };
  b.choice = 0; assert.ok((await look()).includes('左＝「ドン山」')); assert.equal(N().mt_red.ch, 0, 'このまま');
  b.choice = 1; b.landText = 'ドン山|ドコ山'; assert.ok((await look()).includes('同じ名前の')); assert.equal(N().mt_red.ch, 0, '同じ 名前なら 1回に 数えない'); assert.deepEqual([b.asked.at(-1)[1].pair, b.asked.at(-1)[1].now, b.asked.at(-1)[1].rename], ['mt_blue', 'ドン山・ドコ山', true]);
  let n = 0; b.landText = () => ['谷の名|アア山', 'イイ山|イイ山', 'ドコ山|ドン山'][n++]; await look(); assert.deepEqual([N().mt_red.n, N().mt_blue.n, N().mt_red.ch, N().mt_blue.ch, N().mt_red.alt.n, N().mt_blue.alt.n], ['ドコ山', 'ドン山', 1, 1, 'ドン山', 'ドコ山'], '入れかえも できる・前の 名前は またの名'); assert.equal(n, 3);
  const t = await look(); assert.ok(t.includes('またの名') && !t.includes('一回だけ変えられる'), '2回めは ない'); assert.equal(n, 3);
  // 片方だけ かえる・もう 片方は そのまま（どちらも 1回に 数える）
  w.data.names = { mt_red: e('ドン山'), mt_blue: e('ドコ山') }; b.landText = 'カカ山|'; await look(); assert.deepEqual([N().mt_red.n, N().mt_blue.n, N().mt_blue.ch, N().mt_blue.alt], ['カカ山', 'ドコ山', 1, undefined]);
  say({ plate: 1 });
}
if (mode === 'shore') { // 足元が 通れない マスに 変わっても、中に とじこめられない（湯だまり・立て札など）
  const w = fixedWorld(15910, { offline: false }), START = [...C15C_LINE, ...C15D_LINE, 'c16a_start', 'c16a_m1', 'c16a_m2', 'c16a_valley', 'c16a_name'], out = (b) => { const m = MAPS[b.s.map]; assert.ok(!isBlocked(m, Math.floor(b.s.x), Math.floor(b.s.y), w.hasFlagFn(b.s)), `${b.s.x},${b.s.y}`); assert.ok(pathTo(w, b.s, 28, 32)?.length, '赤い川の せきへ 歩ける'); assert.ok(pathTo(w, b.s, 43, 32)?.length, '青い川の せきへ 歩ける'); };
  const a = await person(w, 'ソラ', START), D = VAL_POS16A.digs; await place(a, V, 36, 38); await step(w, [a], 3);
  for (const k of ['cold', 'hot', 'warm']) { const d = D.find((q) => q.k === k), x = Math.floor(d.x), y = Math.floor(d.y) + 1; await place(a, V, x, y, 'up'); await step(w, [a], 2); a.send({ t: 'interact', kind: 'tile', x, y: y - 1 }); await step(w, [a], 2); await quiet(w, [a]); }
  assert.ok(a.s.char.flags.c16a_m3, 'ほり当てた'); await step(w, [a], 3); out(a);
  // 湯の 中で 切れて 入り直した 形・まだ ほって いない 家族が、湯の 所に 立った まま パーティーに 入る
  a.s.x = 36.5; a.s.y = 32.5; await step(w, [a], 3); out(a);
  const b = await person(w, 'ママ', START); await place(b, V, 36, 33); await step(w, [a, b], 3); assert.equal(Math.floor(b.s.y), 33, 'まだの 人は 立って いられる'); await invite(w, a, b); await step(w, [a, b], 5); out(b);
  // 第2章の ほかの「印で 変わる マス」も ぜんぶ
  let n = 0; for (const id of Object.keys(MAPS).filter((k) => k.startsWith('c16'))) { const m = MAPS[id], free = (f) => (x, y) => !isBlocked(m, x, y, f); for (const g of m.gates) { const fl = new Set([...ALL, g.flag]), on = free((f) => fl.has(f))(g.x, g.y), no = free((f) => fl.has(f) && f !== g.flag)(g.x, g.y); if (!no || on) continue; n++;
    const q = n % 9 === 1 ? await person(w, `ひと${n}`, [...ALL, g.flag]) : null; if (!q) continue; await place(q, id, g.x, g.y); q.s.x = g.x + 0.5; q.s.y = g.y + 0.5; await step(w, [q], 3); assert.ok(!isBlocked(m, Math.floor(q.s.x), Math.floor(q.s.y), w.hasFlagFn(q.s)), `${id} ${g.x},${g.y}`); } }
  say({ shore: n });
}
if (mode === 'marks') {
  const Q = await import('../public/js/shared/data/quest-targets.js'), { C16A_OBJ_ALL } = await import('../public/js/shared/data/story-c16a.js'), { CH16BC_TEXTS, C16BC_GO } = await import('../public/js/shared/data/c16bc-objective.js'), bad = []; let n = 0;
  const c = { flags: Object.fromEntries(ALL.map((f) => [f, true])), quests: {}, visited: [] };
  for (const o of new Set([...C16A_OBJ_ALL, ...CH16BC_TEXTS])) for (const id of Object.keys(MAPS).filter((k) => /^c16[abcd]_/.test(k) && k !== 'c16b_race')) for (const pos of id === 'c16d_1' ? [{ x: 9, y: 4 }, { x: 37, y: 4 }] : [null]) { const l = Q.questMarks(c, id, o, [], pos).filter((m) => m.kind === 'main'); n += l.length; if (l.length > (o === C16BC_GO && id === V ? 2 : 1)) bad.push(`${o}｜${id} ${l.map((m) => `${m.x},${m.y}`).join(' ')}`); }
  say({ n, bad });
}
if (mode === 'gift') { // 第4幕の お礼の 品: 1人 1回ずつ・家族は それぞれ もらえる
  const { itemCount } = await import('../public/js/shared/stats.js');
  const w = fixedWorld(15920), a = await person(w, 'ソラ', ALL), b = await person(w, 'ママ', ALL); await invite(w, a, b); const n = (q) => ['c16df_hiemoe', 'c16df_bachi', 'c16df_kinoko'].map((id) => itemCount(q.s.char, id));
  for (const q of [a, b]) for (let k = 0; k < 2; k++) {
    const near = async (map, x, y) => { const d = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([i, j]) => !isBlocked(MAPS[map], x + i, y + j, w.hasFlagFn(q.s))); assert.ok(d, `${map} ${x},${y} の となり`); await place(q, map, x + d[0], y + d[1]); await examine(q, x, y); await quiet(w, [a, b]); };
    await talkTo(q, 'c16d_3', 'c16d_sleeper', 0); await quiet(w, [a, b]);
    const dr = MAPS.c16d_3.actions.find((e) => e.script === 'c16d_x_drum'); await near('c16d_3', dr.x, dr.y);
    await talkTo(q, 'c16d_2', 'c16d_nap', 0); await quiet(w, [a, b]);
  }
  assert.deepEqual([n(a), n(b)], [[1, 1, 1], [1, 1, 1]]); say({ gift: 1 });
}
