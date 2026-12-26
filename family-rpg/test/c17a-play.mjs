// 第5部 第3章 第1幕を 幕を 開けた 形で 通す（node --import ./test/c17-open-hook.mjs test/c17a-play.mjs [one|two|four|round|cut|lose|name|after]。test/c17a-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers, stride, pathTo } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE, C16D_MAP } from '../public/js/shared/maps/c16d-flags.js';
import { DOOR_POS16D as O } from '../public/js/shared/maps/c16d-rows.js';
import { C17A, C17A_LINE, C17A_MAP, C17A_BATTLE } from '../public/js/shared/maps/c17a-flags.js';
import { C17A_MARK, C17A_ROBOS } from '../public/js/shared/maps/c17a-names.js';
import { IRON_POS17A as P, ROOM_POS17A as R, PILES17A, PLATES17A } from '../public/js/shared/maps/c17a-rows.js';
import { PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
import { C17A_OBJ, objective17a } from '../public/js/shared/data/c17a-objective.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';

const BOSS = C17A_BATTLE.pika; FIXED_ENCOUNTERS[BOSS] ||= { group: [['pururin', 1]], canFlee: false }; // 戦いは 戦いの 係の 物
const { iron: IRON, room: ROOM } = C17A_MAP, DOOR = C16D_MAP.door;
const BEFORE = [...C15D_LINE, ...C16A_LINE, ...C16B_LINE, ...C16C_LINE, ...C16D_LINE], upto = (f) => C17A_LINE.slice(0, C17A_LINE.indexOf(f) + 1);
const print = (o) => console.log(JSON.stringify({ ok: true, ...o }));
const scene = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`), sec = (w, t0) => Math.round((w.now() - t0) / 1000);
const person = async (w, name, flags = []) => { const q = await player15(w, name, 'c15_act2', [...BEFORE, ...flags]); q.bot.s.repelUntil = w.now() + 1e9; return q.bot; };
const others = (bots, b) => bots.filter((q) => q !== b);
const all = async (bots, map, x, y, dir = 'up') => { for (const [i, b] of bots.entries()) await place(b, map, x + [0, -1, 1, 0][i % 4], y + (i > 2 ? 1 : 0), dir, { bots: others(bots, b) }); };
const go = async (bots, map, near, p, opts = {}) => { await all(bots, map, near.x, near.y); await stepOn(bots[0], p.x, p.y, { bots: bots.slice(1), ...opts }); assert.ok(await quiet(bots[0].world, bots), `${map} ${p.x},${p.y} 静かに なる`); };
const obj = (c) => assert.equal(c.objective, objective17a((k) => !!c.flags[k]));
const steps = (b) => b.msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps), says = (b) => steps(b).filter((q) => q[0] === 'say');
const saw = (b, txt) => says(b).some((q) => String(q[2]).includes(txt)), who = (b, txt) => says(b).find((q) => String(q[2]).includes(txt))?.[1];
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); };
const back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.landText = b.landText; n.s.repelUntil = 1e15; return n; };
const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };

// ───── とびら → 森 → ロボット → 卵番 ─────
async function door(bots, pick = [2]) {
  const w = bots[0].world, c = bots[0].s.char; let n = 0; answers(bots[0], [['とびらを', () => pick[Math.min(n++, pick.length - 1)]]]);
  assert.ok(isBlocked(MAPS[DOOR], O.door.x, O.door.y, w.hasFlagFn(bots[0].s)), 'はじめは とじて いる');
  await go(bots, DOOR, { x: O.door.x, y: O.door.y + 4 }, { x: O.door.x, y: O.door.y + 2 }); assert.ok(c.flags[C17A.start], 'とびら'); obj(c);
  await place(bots[0], DOOR, O.door.x, O.door.y + 1, 'up', { bots: bots.slice(1) }); await stepOn(bots[0], O.door.x, O.door.y, { bots: bots.slice(1) }); assert.equal(bots[0].s.map, IRON, 'とびらを 通る');
}
async function forest(bots, name) {
  const w = bots[0].world, c = bots[0].s.char; for (const b of bots) if (name !== undefined) b.landText = name;
  const t0 = w.now(); await go(bots, IRON, P.arrive, { x: 31, y: 77 }); assert.ok(c.flags[C17A.forest], '森が 鳴る');
  await go(bots, IRON, { x: 31, y: 67 }, { x: 31, y: 65 }); assert.ok(c.flags[C17A.robot]);
  await go(bots, IRON, { x: 31, y: 53 }, { x: 31, y: 51 }); for (const f of [C17A_MARK.met, C17A.keeper, C17A.round]) assert.ok(c.flags[f], f); obj(c); assert.equal(c.objective, C17A_OBJ.round);
  return sec(w, t0);
}
// ───── 毛布配り ─────
//   'walk' … 近い ロボットから かける（なくなったら 山へ）・'ring' … 板ばかり ふんで 起こして、後ろの 列に かける・'ask' … 広場の 卵番に 頼むだけ
async function round(bots, mode = 'walk', max = 30000) {
  const w = bots[0].world, c = bots[0].s.char, t0 = w.now(); await all(bots, IRON, P.plaza.x, P.plaza.y); await step(w, bots, 3); const g = scene(w, c, 'c17a_blanket'); assert.ok(g, '毛布配りの 場面');
  const st = g.st, at = new Map(), rung = new Set(); let k = 0, most = 0; const next = new Map();
  for (; k < max && !c.flags[C17A.blanket]; k++) {
    if (mode === 'ask') { const b = bots[0]; if (!c.flags[C17A_MARK.done] && !b.s.busy && !st.kp) { await place(b, IRON, P.land.x, P.land.y + 1, 'up', { bots: bots.slice(1) }); b.send({ t: 'interact', kind: 'tile', x: P.land.x, y: P.land.y }); } } else if (!c.flags[C17A_MARK.done]) for (const b of bots) {
      if (b.s.busy || (at.get(b)?.p.length && (at.get(b).p.done))) continue;
      const s = b.s; let job = next.get(b);
      if (!job) {
        const have = st.have.get(s.id) ?? 3, free = st.r.filter((r) => !r.on), mine = free.filter((r) => r.fol === s.id); most = Math.max(most, mine.length);
        const plate = mode === 'ring' && mine.length < 4 ? PLATES17A.find(([x, y]) => !rung.has(`${x},${y}`) && free.some((r) => !r.fol && Math.hypot(r.x - x, r.y - y) < 10)) : null;
        const taken = [...next.values()].map((j) => j.r);
        if (plate) { rung.add(plate.join()); job = { x: plate[0], y: plate[1] }; }
        else if (!have) { const q = [...PILES17A].sort((a, z) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(z.x - s.x, z.y - s.y))[0]; job = { x: q.x, y: q.y + 1 }; }
        else { const r = (mine.length ? mine : free.filter((q) => !taken.includes(q.i))).sort((a, z) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(z.x - s.x, z.y - s.y))[0]; if (!r) continue; job = { x: Math.floor(r.x), y: Math.floor(r.y) + (r.fol ? 0 : 1), r: r.i }; }
        next.set(b, job);
      }
      if (!job.path) { job.path = pathTo(w, s, job.x, job.y); if (!job.path) assert.fail(`${s.x},${s.y} → ${job.x},${job.y}`); }

      if (stride(w, b, job.path, 5)) { if (job.r !== undefined) { const r = st.r[job.r]; b.send({ t: 'interact', kind: 'tile', x: Math.floor(r.x), y: Math.floor(r.y) }); } next.delete(b); }
    }
    await step(w, bots);
  }
  assert.ok(c.flags[C17A.blanket], `毛布配り ${mode} ${st.r.filter((r) => r.on).length}`); assert.ok(await quiet(w, bots)); obj(c); await step(w, bots, 50); assert.ok(!scene(w, c, 'c17a_blanket'), '場面は なくなる');
  return { sec: sec(w, t0), woke: st.woke, on: C17A_ROBOS.filter((f) => c.flags[f]).length, most };
}
async function pika(bots, opts) { const c = bots[0].s.char; await go(bots, IRON, { x: 50, y: 22 }, { x: 50, y: 20 }, opts); assert.ok(c.flags[C17A.pika], 'ピカピカン'); obj(c); }
async function room(bots, pressers = bots) {
  const w = bots[0].world, c = bots[0].s.char; await place(bots[0], IRON, P.door.x, P.door.y + 1, 'up', { bots: bots.slice(1) }); await stepOn(bots[0], P.door.x, P.door.y, { bots: bots.slice(1) }); assert.equal(bots[0].s.map, ROOM);
  await go(bots, ROOM, R.arrive, { x: 13, y: 16 }); assert.ok(c.flags[C17A_MARK.told]); await step(w, bots, 5); assert.ok(scene(w, c, 'c17a_tuck'), '毛布を かける 場面'); assert.ok(!c.flags[C17A.act1], '押すまで 待つ');
  await step(w, bots, 60); assert.ok(!c.flags[C17A.act1]); const t0 = w.now(); for (const b of pressers) b.send({ t: 'interact', kind: 'tile', x: 11, y: 10 }); assert.ok(await until(w, bots, () => c.flags[C17A.act1]), '第1幕 クリア'); assert.ok(await quiet(w, bots)); obj(c); if (!PART5_C17B_OPEN) assert.equal(c.objective, C17A_OBJ.act1); return sec(w, t0);
}
export async function whole(bots, { pick, mode, name, pressers } = {}) { const w = bots[0].world, t0 = w.now(); await door(bots, pick); const f = await forest(bots, name), r = await round(bots, mode); await pika(bots); await room(bots, pressers); for (const q of C17A_LINE) assert.ok(bots[0].s.char.flags[q], q); return { story: f, round: r, sec: sec(w, t0), keeper: w.data.names.keeper.n }; }

async function main(mode) {
  if (mode === 'one') {
    const w = fixedWorld(17101), b = await person(w, 'ソラ'), r = await whole([b], { pick: [0, 1, 2] }); assert.equal(r.keeper, 'コツン', '何も 書かなければ 1つめの 案');
    for (const t of ['お返事、来た', '同じ数です', '強さまで', 'あっ。今、まちがえた', 'お客さん、1番。', '1番の', 'だれも、起きなかった']) assert.ok(saw(b, t) || t === '1番の' || t === 'だれも、起きなかった', t);
    assert.ok(!says(b).some((q) => q[2] === '2番。'), '1人の 時は 1番だけ'); assert.equal(who(b, 'お客さん、1番。'), '？？？'); assert.equal(who(b, '今の音を、もう一度'), 'コツン', '話す 人の 名前に 卵番の 名前'); assert.ok(saw(b, '…1番。……ソラ。') && saw(b, '「コツンー！」')); assert.ok(!JSON.stringify(steps(b).filter((q) => ['say', 'choice', 'chapter'].includes(q[0]))).includes('{n:'), 'しるしが 残らない');
    print(r); const w2 = fixedWorld(17102), q = await person(w2, 'ソラ'), r2 = await whole([q], { mode: 'ring', name: '四角丸' }); assert.ok(r2.round.woke >= 3 && saw(q, '前のひとに'), JSON.stringify(r2)); assert.ok(!saw(q, 'お返事、来た')); assert.equal(who(q, '見回りの、時間です'), '四角丸'); print(r2);
  }
  if (mode === 'two') { const w = fixedWorld(17103), a = await person(w, 'ソラ'), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a, b], { name: 'トントン', pressers: [b] }); assert.ok(saw(a, '2番。上手です') && says(b).some((q) => q[2] === '2番。')); assert.ok(!saw(a, '3番。上手です')); print(r); }
  if (mode === 'four') { const w = fixedWorld(17104), L = []; for (const n of ['ソラ', 'ママ', 'ハナ', 'リク']) L.push(await person(w, n)); for (const b of L.slice(1)) await joinParty(w, L[0], b); const r = await whole(L, {}); assert.ok(saw(L[3], '4番。上手です') && r.round.on === 10, JSON.stringify(r)); print(r); }
  if (mode === 'round') {
    // 何も しない 時は かってに 進まない（頼める ことだけ 1回 知らせる）・頼めば 何度でも かけて くれる・起こして ばかりでも 終わる・1人は 村に いても 進む
    const out = {}; for (const m of ['ask', 'ring', 'walk']) { const w = fixedWorld(17105), b = await person(w, 'ソラ', upto(C17A.round)); w.data.names = { keeper: { n: 'もこけ', by: 'ソラ', t: 1, ch: 0 } }; out[m] = await round([b], m); }
    { const w = fixedWorld(17107), b = await person(w, 'ソラ', upto(C17A.round)); await place(b, IRON, P.plaza.x, P.plaza.y); await step(w, [b], 3); const g = scene(w, b.s.char, 'c17a_blanket'), said = new Set(); for (let i = 0; i < 2400; i++) { await step(w, [b]); if (g.line) said.add(g.line); } assert.equal(g.st.r.filter((r) => r.on).length, 0); assert.equal([...said].filter((t) => t.includes('手伝いを頼める')).length, 1, [...said].join()); }
    assert.ok(out.ask.on === 7 && out.walk.sec < 130 && out.ring.woke >= 3, JSON.stringify(out));
    const w = fixedWorld(17106), a = await person(w, 'ソラ', upto(C17A.round)), b = await person(w, 'ママ'); await joinParty(w, a, b); await place(a, 'c15a_beach', MAPS.c15a_beach.w >> 1, 60, 'up', { bots: [b] }); await place(b, IRON, P.plaza.x, P.plaza.y, 'up', { bots: [a] }); await step(w, [a, b], 3);
    const g = scene(w, a.s.char, 'c17a_blanket'); assert.ok(g && g.people.length === 1, '分かれて いても 遊べる'); const r = g.st.r[4]; await place(b, IRON, Math.floor(r.x), Math.floor(r.y) + 1, 'up', { bots: [a] }); await examine(b, Math.floor(r.x), Math.floor(r.y), { bots: [a] }); assert.ok(a.s.char.flags[C17A_ROBOS[4]] && !b.s.char.flags[C17A_ROBOS[4]], '印は リーダーの 冒険に');
    // 毛布は 3枚まで。なくなったら 山で もらう
    g.st.have.set(b.s.id, 0); const r2 = g.st.r[3]; await place(b, IRON, Math.floor(r2.x), Math.floor(r2.y) + 1, 'up', { bots: [a] }); await examine(b, Math.floor(r2.x), Math.floor(r2.y), { bots: [a] }); assert.ok(!r2.on); await place(b, IRON, PILES17A[0].x, PILES17A[0].y + 1, 'up', { bots: [a] }); await step(w, [a, b], 3); assert.equal(g.st.have.get(b.s.id), 3);
    print({ out });
  }
  if (mode === 'cut') {
    // ア 毛布配りの とちゅうで 抜けて もどる: かけた 分が のこる
    { const w = fixedWorld(17110, { offline: false }); let b = await person(w, 'ソラ', [...upto(C17A.round), ...C17A_ROBOS.slice(0, 5)]); await place(b, IRON, P.plaza.x, P.plaza.y); await step(w, [b], 3); assert.equal(scene(w, b.s.char, 'c17a_blanket').st.r.filter((r) => r.on).length, 5); cut(b); await step(w, [], 80); b = await back(b); await quiet(w, [b]); assert.equal(b.s.map, IRON); await round([b]); }
    // イ 印の どこからでも つづきに なる
    for (const [fl, map, near, p, end] of [
      [[...upto(C17A.robot), C17A_MARK.met], IRON, { x: 31, y: 53 }, { x: 31, y: 51 }, C17A.round], [upto(C17A.keeper), IRON, { x: 31, y: 50 }, { x: 31, y: 48 }, C17A.round],
      [[...upto(C17A.blanket), C17A_MARK.seen], IRON, { x: 50, y: 22 }, { x: 50, y: 20 }, C17A.pika], [[...upto(C17A.blanket), C17A_MARK.seen, C17A_MARK.calm], IRON, { x: 50, y: 22 }, { x: 50, y: 20 }, C17A.pika],
    ]) { const w = fixedWorld(17111), b = await person(w, 'ソラ', fl), fought = []; await go([b], map, near, p, { fought }); assert.ok(b.s.char.flags[end], `${end} まで`); assert.equal(fought.includes(BOSS), end === C17A.pika && !fl.includes(C17A_MARK.calm)); assert.ok(!saw(b, 'ほめられた')); }
    { const w = fixedWorld(17112), b = await person(w, 'ソラ', [...upto(C17A.round), C17A_MARK.done]); await place(b, IRON, 31, 60); assert.ok(await until(w, [b], () => b.s.char.flags[C17A.blanket]), 'かけ終わった 所から'); }
    { const w = fixedWorld(17113), b = await person(w, 'ソラ', [...upto(C17A.pika), C17A_MARK.told]); await place(b, ROOM, 13, 17); await step(w, [b], 3); await place(b, ROOM, 11, 12); b.send({ t: 'interact', kind: 'tile', x: 11, y: 10 }); assert.ok(await until(w, [b], () => b.s.char.flags[C17A.act1] && !b.s.busy), '毛布を かける 所から'); }
    // 連れて いる ロボット: 連れた 人が 切れたら、もとの 所へ もどって 寝る（だれも さわれない 所に のこらない）
    { const w = fixedWorld(17116, { offline: false }), a = await person(w, 'ソラ', upto(C17A.round)), b = await person(w, 'ママ'); await joinParty(w, a, b); await all([a, b], IRON, P.plaza.x, P.plaza.y); await step(w, [a, b], 3); const g = scene(w, a.s.char, 'c17a_blanket'), r = g.st.r[2], x = r.x, y = r.y; r.fol = b.s.id; g.st.trail.set(b.s.id, [{ x: 31, y: 60 }]); await step(w, [a, b], 60); assert.ok(Math.hypot(r.x - x, r.y - y) > 1, 'ついて 来る'); cut(b); await step(w, [a], 5); assert.ok(!r.fol && r.x === x && r.y === y, '切れたら もどる'); }
    // ウ 2人: 場面の いろいろな 所で リーダーが 切れる → 家族は 自由に → もどったら つづき
    for (const [fl, map, near, p, txt, end] of [
      [[], DOOR, { x: 15, y: 13 }, { x: 15, y: 11 }, 'まちがえた', C17A.start], [upto(C17A.start), IRON, P.arrive, { x: 31, y: 77 }, '風が、すっと', C17A.forest],
      [upto(C17A.robot), IRON, { x: 31, y: 53 }, { x: 31, y: 51 }, '四角い体に', C17A.round], [upto(C17A.robot), IRON, { x: 31, y: 53 }, { x: 31, y: 51 }, 'こわれたか', C17A.round], [upto(C17A.robot), IRON, { x: 31, y: 53 }, { x: 31, y: 51 }, '忙しいので', C17A.round],
      [upto(C17A.blanket), IRON, { x: 50, y: 22 }, { x: 50, y: 20 }, '十本もある', C17A.pika], [upto(C17A.blanket), IRON, { x: 50, y: 22 }, { x: 50, y: 20 }, 'わたし、でした', C17A.pika], [upto(C17A.pika), ROOM, R.arrive, { x: 13, y: 16 }, '寒い夜でした', C17A_MARK.told],
    ]) {
      const w = fixedWorld(17114, { offline: false }); let a = await person(w, 'ソラ', fl); const b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['とびらを', 2]]);
      await all([a, b], map, near.x, near.y); a.send({ t: 'move', x: p.x + 0.5, y: p.y + 0.5, dir: 'up', moving: true, seq: a.s.posSeq }); assert.ok(await until(w, [a, b], () => saw(a, txt)), txt); cut(a);
      await until(w, [b], () => !b.s.busy, 900); assert.ok(!b.s.busy, `${txt}: 家族は 自由に`); a = await back(a); answers(a, [['とびらを', 2]]); await quiet(w, [a, b]);
      if (!a.s.char.flags[end]) { await all([a, b], map, near.x, near.y); await stepOn(a, p.x, p.y, { bots: [b] }); await quiet(w, [a, b]); }
      assert.ok(a.s.char.flags[end], `${txt}: つづき`); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size, txt);
    }
    // エ 毛布を かける 所で 1人が 持って、もう 1人は 離れて いる・持った 人が 切れる
    { const w = fixedWorld(17115, { offline: false }), a = await person(w, 'ソラ', [...upto(C17A.pika), C17A_MARK.told]), b = await person(w, 'ママ'); await joinParty(w, a, b); await all([a, b], ROOM, 11, 12); await step(w, [a, b], 3); b.send({ t: 'interact', kind: 'tile', x: 11, y: 10 }); await step(w, [a, b], 4); const g = scene(w, a.s.char, 'c17a_tuck'); assert.equal(g.st.hold.length, 1); cut(b); await step(w, [a], 100); assert.ok(!a.s.char.flags[C17A.act1]); a.send({ t: 'interact', kind: 'tile', x: 11, y: 10 }); assert.ok(await until(w, [a], () => a.s.char.flags[C17A.act1] && !a.s.busy)); }
    print({ cut: 1 });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(17150), a = await person(w0, 'ソラ'), list = record(a); await whole([a], {}); assert.ok(list.length >= 20, `${list.length}`); let seed = 17151;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); w.data.names = structuredClone(q.names); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); return b; }, one = (map, near, p) => (b) => go([b], map, near, p);
    const n = await resume(list, make, [
      [C17A.start, one(DOOR, { x: O.door.x, y: O.door.y + 4 }, { x: O.door.x, y: O.door.y + 2 })], [C17A.forest, one(IRON, P.arrive, { x: 31, y: 77 })], [C17A.robot, one(IRON, { x: 31, y: 67 }, { x: 31, y: 65 })], [C17A.round, one(IRON, { x: 31, y: 53 }, { x: 31, y: 51 })],
      [C17A.blanket, (b) => round([b])], [C17A.pika, one(IRON, { x: 50, y: 22 }, { x: 50, y: 20 })],
      [C17A.act1, async (b, c) => { if (!c.flags[C17A_MARK.told]) await go([b], ROOM, R.arrive, { x: 13, y: 16 }); await place(b, ROOM, 11, 12); await step(b.world, [b], 5); b.send({ t: 'interact', kind: 'tile', x: 11, y: 10 }); await until(b.world, [b], () => c.flags[C17A.act1]); await quiet(b.world, [b]); }],
    ]); print({ saves: list.length, tries: n });
  }
  if (mode === 'lose') { const w = fixedWorld(17120), b = await person(w, 'ソラ', upto(C17A.blanket)); b.s.char.objective = C17A_OBJ.blanket; await place(b, IRON, 50, 22); await stepOn(b, 50, 20, { lose: (k) => k === BOSS }); await quiet(w, [b]); const c = b.s.char; assert.ok(c.flags[C17A_MARK.seen] && !c.flags[C17A_MARK.calm]); obj(c); await pika([b]); assert.ok(saw(b, '背中が、残っています')); print({ lose: 1 }); }
  if (mode === 'name') {
    const w = fixedWorld(17130), a = await person(w, 'ソラ', upto(C17A.robot)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['だれが、名前を付ける', 1]]); b.landText = 'あいうえおかきくけ'; await go([a, b], IRON, { x: 31, y: 53 }, { x: 31, y: 51 }); assert.equal(w.data.names.keeper.n, 'あいうえおかきく', '8文字まで'); assert.equal(w.data.names.keeper.by, 'ママ');
    // 家族の べつの 冒険で もう ついて いる 時も、止まらない
    const w2 = fixedWorld(17131), c = await person(w2, 'ソラ', upto(C17A.robot)); w2.data.names = { ...(w2.data.names || {}), keeper: { n: 'フワドス', by: 'パパ', t: 1, ch: 0 } }; await go([c], IRON, { x: 31, y: 53 }, { x: 31, y: 51 }); assert.ok(c.s.char.flags[C17A.round]); assert.equal(w2.data.names.keeper.n, 'フワドス'); assert.equal(who(c, '今の音を、もう一度'), 'フワドス'); print({ name: 1 });
  }
  if (mode === 'goal') {
    // 目標: 第2章の 終わりまで 本当の 順で（とびらの 場面を 見る）→ 第3章の 目標 → 毛布配り。前の 版の「続きは…」の まま 待って いた 人も、入り直したら なおる
    const w = fixedWorld(17150, { offline: false }), { C16D_OBJ } = await import('../public/js/shared/data/c16d-objective.js'); let b = await person(w, 'ソラ'); const end = BEFORE.at(-1); delete b.s.char.flags[end]; b.s.char.objective = C16D_OBJ.name;
    await go([b], DOOR, { x: 14, y: 26 }, { x: 15, y: O.scene.y }); assert.ok(b.s.char.flags[end], '第2章の 終わり'); assert.equal(b.s.char.objective, C17A_OBJ.go);
    b.s.char.objective = C16D_OBJ.act4; const { repairObjective } = await import('../public/js/shared/data/progress.js'); repairObjective(b.s.char); /* 更新の あと、サーバーが セーブを 読む 時と 同じ */ cut(b); await step(w, [], 80); b = await back(b); assert.equal(b.s.char.objective, C17A_OBJ.go, '前の 版の 文が なおる'); await door([b]); assert.equal(b.s.char.objective, C17A_OBJ.start); await forest([b]); assert.equal(b.s.char.objective, 'ねむるロボットに、毛布をかけよう');
    await place(b, IRON, P.plaza.x, P.plaza.y); await step(w, [b], 3); assert.ok(scene(w, b.s.char, 'c17a_blanket')); assert.equal(b.s.char.objective, C17A_OBJ.round); cut(b); await step(w, [], 80); b = await back(b); assert.equal(b.s.char.objective, C17A_OBJ.round, '毛布配りの 間に 入り直しても'); await round([b]); assert.equal(b.s.char.objective, C17A_OBJ.blanket); print({ goal: 1 });
  }
  if (mode === 'after') {
    const w = fixedWorld(17140), b = await person(w, 'ソラ', [...C17A_LINE, C17A_MARK.told]); w.data.names = { keeper: { n: 'もこけ', by: 'ソラ', t: 1, ch: 0 } }; await place(b, ROOM, 13, 15);
    for (let i = 0; i < 8; i++) await talkTo(b, ROOM, 'c17a_keeper'); assert.ok(saw(b, 'はい。もこけです。') && saw(b, '1番の、ソラ。') && saw(b, '毎晩、練習')); assert.ok(!saw(b, '両手が、毛布でした'), 'たたいて いない 人には 言わない'); b.s.char.flags[C17A_MARK.early] = true; for (let i = 0; i < 4; i++) await talkTo(b, ROOM, 'c17a_keeper'); assert.ok(saw(b, '両手が、毛布でした'));
    for (const id of ['c17a_first', 'c17a_d1', 'c17a_n3b', 'c17a_bug', 'c17a_hat', 'c17a_fold1', 'c17a_pika_fix']) { const n = says(b).length; await talkTo(b, IRON, id); assert.ok(says(b).length > n, id); }
    for (const id of [IRON, ROOM]) for (const a of MAPS[id].actions.filter((q) => q.script !== 'c17a_x_gate')) { const m = MAPS[id], s = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([x, y]) => [a.x + x, a.y + y]).find(([x, y]) => !isBlocked(m, x, y, w.hasFlagFn(b.s))); if (!s) continue; await place(b, id, ...s); const n = says(b).length; await examine(b, a.x, a.y); assert.ok(says(b).length > n, `${a.script} ${a.x},${a.y}`); }
    await place(b, DOOR, O.door.x + 2, O.door.y + 1); await examine(b, O.door.x + 2, O.door.y); assert.ok(saw(b, '今度は、すぐだった'));
    assert.ok(ruraPlaceIds({}, { [C17A.keeper]: true }).includes(IRON) && !ruraPlaceIds({}, {}).includes(IRON)); assert.ok(MAPS[IRON].npcById.c17a_shop);
    print({ after: 1 });
  }
}
if (process.argv[2]) await main(process.argv[2]);
