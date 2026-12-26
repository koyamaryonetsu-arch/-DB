// 第5部 第3章 第2幕を 幕を 開けた 形で 通す（node --import ./test/c17b-open-hook.mjs test/c17b-play.mjs [one|two|four|guess|run|cut|lose|goal|after]。test/c17b-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers, stride, pathTo } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE } from '../public/js/shared/maps/c16d-flags.js';
import { C17A, C17A_LINE, C17A_MAP } from '../public/js/shared/maps/c17a-flags.js';
import { C17A_MARK } from '../public/js/shared/maps/c17a-names.js';
import { IRON_POS17A as F, ROOM_POS17A as R } from '../public/js/shared/maps/c17a-rows.js';
import { C17B, C17B_LINE, C17B_MAP, C17B_PAST, C17B_BATTLE } from '../public/js/shared/maps/c17b-flags.js';
import { C17B_MARK, GUESS17B } from '../public/js/shared/maps/c17b-names.js';
import { HALL_POS17B as H, YARD_POS17B as Y, cradle17 } from '../public/js/shared/maps/c17b-rows.js';
import { C17A_OBJ, objective17a } from '../public/js/shared/data/c17a-objective.js';
import { PART5_C17C_OPEN } from '../public/js/shared/maps/c17c-flags.js';
import { C17B_OBJ, objective17b } from '../public/js/shared/data/c17b-objective.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';

const BOSS = C17B_BATTLE.kazo, { iron: IRON, room: ROOM } = C17A_MAP, { cradle: HALL, garden: YARD } = C17B_MAP, LEFT = ['左の影', '真ん中の影', '右の影'];
const BEFORE = [...C15D_LINE, ...C16A_LINE, ...C16B_LINE, ...C16C_LINE, ...C16D_LINE, ...C17A_LINE, C17A_MARK.told], upto = (f) => C17B_LINE.slice(0, C17B_LINE.indexOf(f) + 1);
const print = (o) => console.log(JSON.stringify({ ok: true, ...o }));
const scene = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`), sec = (w, t0) => Math.round((w.now() - t0) / 1000);
const names = (w) => { w.data.names = { ...(w.data.names || {}), keeper: { n: 'もこけ', by: 'ソラ', t: 1, ch: 0 } }; };
const person = async (w, name, flags = []) => { const q = await player15(w, name, 'c15_act2', [...BEFORE, ...flags]); q.bot.s.repelUntil = w.now() + 1e9; names(w); q.bot.s.char.objective = objective17a((k) => !!q.bot.s.char.flags[k]); return q.bot; };
const others = (bots, b) => bots.filter((q) => q !== b);
const all = async (bots, map, x, y, dir = 'up') => { for (const [i, b] of bots.entries()) await place(b, map, x + [0, -1, 1, 0][i % 4], y + (i > 2 ? 1 : 0), dir, { bots: others(bots, b) }); };
const go = async (bots, map, near, p, opts = {}) => { await all(bots, map, near.x, near.y); await stepOn(bots[0], p.x, p.y, { bots: bots.slice(1), ...opts }); assert.ok(await quiet(bots[0].world, bots), `${map} ${p.x},${p.y} 静かに なる`); if (map === YARD) await moon(bots, opts); };
// 庭の 話の あと: 手が はなれて いる → 月に さわると 船の 声（切れた 所からの 時も）
const moon = async (bots, opts = {}, i = 1) => { const f = bots[0].s.char.flags; if (!f[C17B.yard] || f[C17B.voice]) return; assert.ok(bots.every((b) => !b.s.busy && b.s.map === YARD)); obj(bots[0].s.char); await all(bots, YARD, Y.moons[i].x, Y.moons[i].y + 1); await examine(bots[0], Y.moons[i].x, Y.moons[i].y, { bots: bots.slice(1), ...opts }); assert.ok(await quiet(bots[0].world, bots), '月'); };
const obj = (c) => assert.equal(c.objective, objective17b((k) => !!c.flags[k]));
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), says = (b, from) => steps(b, from).filter((q) => q[0] === 'say');
const saw = (b, txt, from) => says(b, from).some((q) => String(q[2]).includes(txt)), who = (b, txt) => says(b).find((q) => String(q[2]).includes(txt))?.[1];
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); };
const back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };

async function start(bots) {
  const c = bots[0].s.char; assert.ok(isBlocked(MAPS[ROOM], R.back.x, R.back.y, bots[0].world.hasFlagFn(bots[0].s)), 'はじめは とじて いる'); assert.equal(c.objective, C17B_OBJ.go);
  await go(bots, ROOM, { x: 13, y: 8 }, { x: R.back.x, y: R.back.y + 1 }); assert.ok(c.flags[C17B.start], '朝'); obj(c);
  await place(bots[0], ROOM, R.back.x, R.back.y + 1, 'up', { bots: bots.slice(1) }); await stepOn(bots[0], R.back.x, R.back.y, { bots: bots.slice(1) }); assert.equal(bots[0].s.map, HALL, '奥の 戸を 通る');
  await go(bots, HALL, H.arrive, { x: H.scene.x + 30, y: H.scene.y }); assert.ok(c.flags[C17B.found], 'ゆりかごの 間'); obj(c);
}
// ご先祖当て。wrong … 1つめは わざと まちがえる 数
async function guess(bots, wrong = 0) {
  const w = bots[0].world, c = bots[0].s.char, t0 = w.now(); await step(w, bots, 3); const g = scene(w, c, 'c17b_guess'); assert.ok(g, 'ご先祖当ての 場面');
  for (const [i, q] of GUESS17B.entries()) {
    const b = bots[i % bots.length], p = cradle17(q.n), right = q.show.indexOf(q.ans); let n = 0; answers(b, [['だれの、ご先祖', () => (n++ < wrong ? (right + 1 + (n % 2)) % 3 : right)]]);
    const side = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => [p.x + x, p.y + y]).find(([x, y]) => !isBlocked(MAPS[HALL], x, y, w.hasFlagFn(b.s))); await place(b, HALL, side[0], side[1], 'up', { bots: others(bots, b) });
    await examine(b, p.x, p.y, { bots: others(bots, b) }); assert.ok(c.flags[q.mark], `${q.n}番`); assert.equal(n, wrong + 1); assert.ok(!b.s.busy);
  }
  assert.ok(await until(w, bots, () => c.flags[C17B.guess]), '明かりが みんな'); assert.ok(await quiet(w, bots)); obj(c); return sec(w, t0);
}
async function last(bots) {
  const c = bots[0].s.char, w = bots[0].world, from = bots.map((b) => b.msgs.length), t0 = w.now(); assert.ok(isBlocked(MAPS[HALL], H.door.x, H.door.y, w.hasFlagFn(bots[0].s)));
  await go(bots, HALL, { x: H.stand1.x, y: 21 }, { x: H.stand1.x, y: H.lastScene.y }); assert.ok(c.flags[C17B.last], '一番 奥'); obj(c);
  bots.forEach((b, i) => { assert.deepEqual(says(b, from[i]), [], 'だれも 話さない・文も 出ない'); assert.ok(steps(b, from[i]).filter((q) => q[0] === 'actor' && String(q[2].sprite).startsWith('c17bx_try_')).length >= 8, '相棒の 動き'); });
  await place(bots[0], HALL, H.door.x, H.door.y + 1, 'up', { bots: bots.slice(1) }); await stepOn(bots[0], H.door.x, H.door.y, { bots: bots.slice(1) }); assert.equal(bots[0].s.map, YARD); return sec(w, t0);
}
const yard = async (bots, opts = {}) => { const c = bots[0].s.char, w = bots[0].world, t0 = w.now(), fought = []; await go(bots, YARD, { x: 24, y: 41 }, { x: 24, y: Y.scene.y }, { fought, ...opts }); return { sec: sec(w, t0), fought, c }; };
// 走る。how(b, i, k) … その 人が いま 走るか（false … 止まって いる）
async function run(bots, how = () => true, max = 6000) {
  const w = bots[0].world, c = bots[0].s.char, t0 = w.now(), seen = [], lines = new Set(); let g; for (let k = 0; k < 20 && !(g = scene(w, c, 'c17b_run')); k++) await step(w, bots); assert.ok(g, '走る 場面');
  const goal = new Map(), path = new Map(); let zero = false;
  for (let k = 0; k < max && !c.flags[C17B_MARK.out]; k++) {
    for (const [i, b] of bots.entries()) { if (b.gone || b.s.busy || !how(b, i, k) || goal.get(b)) continue; if (!path.get(b)) path.set(b, pathTo(w, b.s, H.goal.x + [0, -1, 1, 0][i % 4], H.goal.y)); if (stride(w, b, path.get(b), i % 2 ? 4.6 : 6.2)) goal.set(b, k); }
    if (seen.at(-1) !== g.st.n) seen.push(g.st.n); if (g.line) lines.add(g.line); zero ||= bots.some((b) => !b.gone && saw(b, '0。'.normalize()) && says(b).some((q) => q[1] === '船の声' && q[2] === '0。')); await step(w, bots.filter((b) => !b.gone));
  }
  assert.ok(c.flags[C17B_MARK.out], `走りぬける n=${g.st.n}`); assert.ok(!zero, 'みんなが 着くまで 0は 言わない'); const live = bots.filter((b) => !b.gone); assert.ok(await until(w, live, () => c.flags[C17B.act2]), '白い 空'); assert.ok(await quiet(w, live)); obj(c);
  return { sec: sec(w, t0), seen, lines: [...lines] };
}
export const whole = async (bots, wrong) => { const w = bots[0].world, t0 = w.now(); await start(bots); const g = await guess(bots, wrong), l = await last(bots), y = await yard(bots); assert.deepEqual(y.fought, [BOSS]); for (const f of upto(C17B.wake)) assert.ok(y.c.flags[f], f); obj(y.c); assert.ok(bots.every((b) => b.s.map === HALL), '走る 所へ'); const r = await run(bots); if (!PART5_C17C_OPEN) for (const b of bots) assert.equal(b.s.map, IRON); return { guess: g, last: l, yard: y.sec, run: r, sec: sec(w, t0) }; };

async function main(mode) {
  if (mode === 'one') {
    const w = fixedWorld(17201), b = await person(w, 'ソラ'), r = await whole([b], 1);
    for (const t of ['だれかが、かけました', '1番の、ソラ。', '真っ暗だった', 'よい子です', '大きく、なりましたね', 'はい。その子です', 'うその空だ', 'ごはんだよー', 'いい、お返事です', '…あと、1回です', '腕だ', '二ひきめで', '船が、起きます', '100回です', '真っ白だった', '朝ですか']) assert.ok(saw(b, t), t);
    assert.equal(who(b, '今ので、100回'), 'もこけ', '話す 人の 名前'); assert.deepEqual(r.run.seen, [9, 8, 7, 6, 5, 4, 3, 2, 1]); assert.ok(r.run.lines.some((l) => l.includes('ソラ！　右です')), JSON.stringify(r.run.lines)); assert.ok(r.run.lines.some((l) => l.includes('早く言え')) && r.run.lines.some((l) => l.includes('手を！')));
    const S = steps(b), i = S.findLastIndex((q) => q[0] === 'chapter'); assert.ok(i > 0 && !S.slice(i).some((q) => q[0] === 'say'), '題の あとは だれも 話さない'); print(r);
  }
  if (mode === 'two') { const w = fixedWorld(17202), a = await person(w, 'ソラ'), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a, b], 0); for (const n of ['ソラ', 'ママ']) assert.ok(r.run.lines.some((l) => l.includes(`${n}！　右です`)), `${n} ${JSON.stringify(r.run.lines)}`); assert.ok(saw(b, '100回です') && saw(b, 'いい、お返事です')); assert.ok(!b.s.char.flags[C17B.act2], '印は リーダーの 冒険だけ'); print(r); }
  if (mode === 'four') { const w = fixedWorld(17203), L = []; for (const n of ['ソラ', 'ママ', 'ハナ', 'リク']) L.push(await person(w, n)); for (const b of L.slice(1)) await joinParty(w, L[0], b); const r = await whole(L, 0); for (const n of ['ソラ', 'ママ', 'ハナ', 'リク']) assert.ok(r.run.lines.some((l) => l.includes(`${n}！　右です`)), n); print(r); }
  if (mode === 'guess') {
    // 2人が 同時に べつの ゆりかごを・おなじ ゆりかごは 1人ずつ・えらんで いる とちゅうで 切れたら あく・当てた 分は のこる
    const w = fixedWorld(17204, { offline: false }), a = await person(w, 'ソラ', upto(C17B.found)), b = await person(w, 'ママ'); await joinParty(w, a, b); const q = GUESS17B.map((e) => cradle17(e.n)), near = (p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => [p.x + x, p.y + y]).find(([x, y]) => !isBlocked(MAPS[HALL], x, y, () => false));
    await place(a, HALL, ...near(q[0]), 'up', { bots: [b] }); await place(b, HALL, ...near(q[1]), 'up', { bots: [a] }); await step(w, [a, b], 3); const g = scene(w, a.s.char, 'c17b_guess'); answers(b, [['だれの', 2]]);
    a.send({ t: 'interact', kind: 'tile', x: q[0].x, y: q[0].y }); assert.ok(a.s.busy); assert.ok(!b.s.busy, '家族は べつの ゆりかごへ'); await place(b, HALL, near(q[0])[0], near(q[0])[1] + 1, 'up', {}); b.send({ t: 'interact', kind: 'tile', x: q[0].x, y: q[0].y }); assert.ok(!b.s.busy && g.line, 'おなじ 所は 1人ずつ');
    cut(a); for (let i = 0; i < 5; i++) await step(w, [b]); const a2 = await back(a); await step(w, [a2, b], 60); assert.ok(!a2.s.char.flags[GUESS17B[0].mark]);
    a2.s.char.flags[GUESS17B[0].mark] = true; a2.s.char.flags[GUESS17B[1].mark] = true; cut(a2); await step(w, [b], 100); const a3 = await back(a2); await place(a3, HALL, 32, 92); await step(w, [a3], 5); assert.equal(scene(w, a3.s.char, 'c17b_guess').d.hud(scene(w, a3.s.char, 'c17b_guess'), null, a3.s).n, '2／4'); print({ guess: 1 });
  }
  if (mode === 'run') {
    const out = {}, three = async (seed, flags = upto(C17B.wake)) => { const w = fixedWorld(seed, { offline: false }), L = []; for (const n of ['ソラ', 'ママ', 'ハナ']) L.push(await person(w, n, n === 'ソラ' ? flags : [])); for (const b of L.slice(1)) await joinParty(w, L[0], b); await all(L, HALL, H.run[0].x, H.run[0].y + 5); return L; };
    // ア 1人だけ とても おそい（止まり 止まり）: 「1」を くり返して 待つ
    { const L = await three(17205), r = await run(L, (b, i, k) => i !== 2 || Math.floor(k / 60) % 3 === 0); out.slow = r.sec; assert.ok(r.lines.some((l) => l.includes('「……1。」')) && r.lines.some((l) => l.includes('待ってくれているみたい')), JSON.stringify(r.lines)); assert.ok(!r.lines.some((l) => l.includes('手を引いて')), '動いて いる 人は さいごまで 待つ'); }
    // イ 1人が 手を はなした: 卵番が 手を 引いて 来る
    { const L = await three(17206), r = await run(L, (b, i) => i !== 1); out.idle = r.sec; assert.ok(r.lines.some((l) => l.includes('手を引いて来た'))); assert.ok(r.sec < 60, `待たせ続けない ${r.sec}`); assert.equal(L[1].s.map, IRON); }
    // ウ 1人が 切れた: のこりの 人だけで 終わる
    { const L = await three(17207), r = await run(L, (b, i, k) => { if (i === 1 && k === 40) { cut(b); b.gone = true; } return !b.gone; }); out.cut = r.sec; assert.ok(r.sec < 60, `${r.sec}`); }
    // エ ルーラで 先に 森へ 出た 人: 走って いる 間は 場面を 始めない。みんなが いなく なれば、森からでも 終われる
    { const L = await three(17208); await step(L[0].world, L, 3); await place(L[1], IRON, 31, 40, 'up'); await stepOn(L[1], 31, 41); assert.ok(!L[0].s.char.flags[C17B.act2] && !L[1].s.busy, '走って いる 間は 待つ・呼びもどさない'); for (const b of [L[0], L[2]]) answers(b, [['来ていない家族', 1]]); const r = await run([L[0], L[2]]); out.rura = r.sec; }
    { const w = fixedWorld(17209), b = await person(w, 'ソラ', upto(C17B.wake)); await go([b], IRON, { x: 31, y: 44 }, { x: 31, y: 42 }); assert.ok(b.s.char.flags[C17B.act2], '森からでも'); }
    // オ 南の 戸: 走る 間は 出られない・あとは 出られる
    { const w = fixedWorld(17210), b = await person(w, 'ソラ', upto(C17B.wake)); await place(b, HALL, 32, 97); await step(w, [b], 2); b.send({ t: 'move', x: 32.5, y: 103.5, dir: 'down', moving: true, seq: b.s.posSeq }); assert.equal(b.s.map, HALL); const w2 = fixedWorld(17211), c = await person(w2, 'ソラ', C17B_LINE); await place(c, HALL, 32, 101); await stepOn(c, 32, 102); assert.equal(c.s.map, ROOM); }
    print(out);
  }
  if (mode === 'moon') {
    // 庭の 月・へこみ: 調べて いる 間、相棒は 横へ よける。相棒が いない 時は おかない
    for (const pal of [true, false]) for (const [q, near, x] of [[Y.moons[0], [13, 6], 17.4], [Y.moons[1], [34, 6], 30.6], [Y.bump, [40, 27], 37.4]]) {
      const w = fixedWorld(17240), b = await person(w, 'ソラ', upto(C17B.wake)); if (!pal) for (const f of Object.keys(b.s.char.flags)) if (/^c1[56]/.test(f)) delete b.s.char.flags[f];
      await place(b, YARD, near[0], near[1], 'up'); const from = b.msgs.length; await examine(b, q.x, q.y); const l = steps(b, from), i = l.findIndex((e) => e[0] === 'actor' && e[1] === 'bd');
      assert.equal(i >= 0, pal, `${q.x} 相棒 ${pal}`); assert.ok(l.some((e) => e[0] === 'say')); if (pal) { assert.equal(l[i][2].x, x); assert.ok(i < l.findIndex((e) => e[0] === 'say') && l.findIndex((e) => e[0] === 'remove') > i); assert.deepEqual(l.filter((e) => e[0] === 'guestHide').map((e) => e[1]), [true, false]); } assert.ok(!b.s.busy);
    }
    print({ moon: 1 });
  }
  if (mode === 'cut') {
    // ア 印の どこからでも つづきに なる
    for (const [fl, map, near, p, end] of [
      [upto(C17B.yard), YARD, { x: 24, y: 41 }, { x: 24, y: 39 }, C17B.wake], [upto(C17B.voice), YARD, { x: 24, y: 41 }, { x: 24, y: 39 }, C17B.wake], [[...upto(C17B.voice), C17B_MARK.seen], YARD, { x: 24, y: 36 }, { x: 24, y: 34 }, C17B.wake],
      [[...upto(C17B.voice), C17B_MARK.seen, C17B_MARK.won], YARD, { x: 24, y: 36 }, { x: 24, y: 34 }, C17B.wake], [upto(C17B.calm), YARD, { x: 24, y: 41 }, { x: 24, y: 39 }, C17B.wake], [[...upto(C17B.wake), C17B_MARK.out], IRON, { x: 31, y: 44 }, { x: 31, y: 42 }, C17B.act2],
    ]) { const w = fixedWorld(17212), b = await person(w, 'ソラ', fl), fought = []; await go([b], map, near, p, { fought }); assert.ok(b.s.char.flags[end], `${end} まで`); assert.equal(fought.length, fl.includes(C17B.calm) || fl.includes(C17B_MARK.won) ? 0 : 1); }
    { const w = fixedWorld(17213), b = await person(w, 'ソラ', [...upto(C17B.wake), C17B_MARK.out]); await place(b, HALL, 32, 40); assert.ok(await until(w, [b], () => b.s.char.flags[C17B.act2]), 'みんな 着いた 所から'); }
    { const w = fixedWorld(17214), b = await person(w, 'ソラ', [...upto(C17B.found), ...GUESS17B.map((q) => q.mark)]); await place(b, HALL, 32, 92); assert.ok(await until(w, [b], () => b.s.char.flags[C17B.guess]), 'ぜんぶ 当てた 所から'); }
    // イ 昔の 海岸で 切れて もどった: 1歩で 庭へ
    { const w = fixedWorld(17215), b = await person(w, 'ソラ', upto(C17B.last)); await place(b, C17B_PAST, 30, 20); await stepOn(b, 31, 20); assert.equal(b.s.map, YARD); assert.ok(!b.s.busy); }
    // ウ 2人: 場面の いろいろな 所で リーダーが 切れる → 家族は 自由に → もどったら つづき
    for (const [fl, map, near, p, txt, end] of [
      [[], ROOM, { x: 13, y: 8 }, { x: 13, y: 5 }, '92回', C17B.start], [upto(C17B.start), HALL, H.arrive, { x: 32, y: 95 }, '真っ暗だった', C17B.found], [upto(C17B.last), YARD, { x: 24, y: 41 }, { x: 24, y: 39 }, 'うその空だ', C17B.wake],
      [upto(C17B.last), YARD, { x: 24, y: 41 }, { x: 24, y: 39 }, 'ごはんだよー', C17B.wake], [upto(C17B.yard), YARD, { x: 13, y: 6 }, null, '見張り星', C17B.wake], [upto(C17B.yard), YARD, { x: 13, y: 6 }, null, '全部、腕だ', C17B.wake], [upto(C17B.yard), YARD, { x: 13, y: 6 }, null, '船が、起きます', C17B.wake],
      [[...upto(C17B.wake), C17B_MARK.out], IRON, { x: 31, y: 44 }, { x: 31, y: 42 }, '100回です', C17B.act2],
    ]) {
      const w = fixedWorld(17216, { offline: false }); let a = await person(w, 'ソラ', fl); const b = await person(w, 'ママ'); await joinParty(w, a, b);
      await all([a, b], map, near.x, near.y); if (p) a.send({ t: 'move', x: p.x + 0.5, y: p.y + 0.5, dir: 'up', moving: true, seq: a.s.posSeq }); else a.send({ t: 'interact', kind: 'tile', ...Y.moons[0] }); assert.ok(await until(w, [a, b], () => saw(a, txt)), txt); cut(a);
      await until(w, [b], () => !b.s.busy, 1500); assert.ok(!b.s.busy, `${txt}: 家族は 自由に`); a = await back(a); await quiet(w, [a, b]);
      if (!a.s.char.flags[end]) await go([a, b], map, p ? near : { x: 24, y: 36 }, p || { x: 24, y: 34 });
      assert.ok(a.s.char.flags[end], `${txt}: つづき`); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size, txt);
    }
    // 一番 奥の ゆりかごの とちゅう（文が ないので 時間で）
    { const w = fixedWorld(17217, { offline: false }); let a = await person(w, 'ソラ', upto(C17B.guess)); const b = await person(w, 'ママ'); await joinParty(w, a, b); await all([a, b], HALL, 32, 21); a.send({ t: 'move', x: 32.5, y: 19.5, dir: 'up', moving: true, seq: a.s.posSeq }); assert.ok(a.s.busy); cut(a); await until(w, [b], () => !b.s.busy, 1500); a = await back(a); await quiet(w, [a, b]); if (!a.s.char.flags[C17B.last]) { await all([a, b], HALL, 32, 21); await stepOn(a, 32, 19, { bots: [b] }); await quiet(w, [a, b]); } assert.ok(a.s.char.flags[C17B.last]); assert.ok(!w.runs.size); }
    print({ cut: 1 });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(17250), a = await person(w0, 'ソラ'), list = record(a); await whole([a], 0); assert.ok(list.length >= 14, `${list.length}`); let seed = 17251;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); return b; }, one = (map, near, p) => (b) => go([b], map, near, p);
    const n = await resume(list, make, [
      [C17B.start, one(ROOM, { x: 13, y: 8 }, { x: R.back.x, y: R.back.y + 1 })], [C17B.found, one(HALL, H.arrive, { x: H.scene.x + 30, y: H.scene.y })],
      [C17B.guess, async (b, c) => { for (const q of GUESS17B) { if (c.flags[q.mark]) continue; const p = cradle17(q.n), t = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => [p.x + x, p.y + y]).find(([x, y]) => !isBlocked(MAPS[HALL], x, y, b.world.hasFlagFn(b.s))); answers(b, [['だれの、ご先祖', () => q.show.indexOf(q.ans)]]); await place(b, HALL, t[0], t[1]); await step(b.world, [b], 3); await examine(b, p.x, p.y); assert.ok(c.flags[q.mark], q.mark); } await place(b, HALL, 32, 92); await until(b.world, [b], () => c.flags[C17B.guess]); await quiet(b.world, [b]); }],
      [C17B.last, one(HALL, { x: H.stand1.x, y: 21 }, { x: H.stand1.x, y: H.lastScene.y })], [C17B.wake, one(YARD, { x: 24, y: 41 }, { x: 24, y: Y.scene.y })],
      [C17B.act2, async (b, c) => { if (!c.flags[C17B_MARK.out]) return run([b]); await place(b, HALL, 32, 40); await until(b.world, [b], () => c.flags[C17B.act2]); await quiet(b.world, [b]); }],
    ]); print({ saves: list.length, tries: n });
  }
  if (mode === 'lose') {
    const w = fixedWorld(17220), b = await person(w, 'ソラ', upto(C17B.last)); let n = 0; await place(b, YARD, 24, 41); await stepOn(b, 24, 39); await quiet(w, [b]); await moon([b], { lose: (k) => k === BOSS && n++ === 0 }, 0); const c = b.s.char; assert.ok(c.flags[C17B_MARK.seen] && !c.flags[C17B.calm], '負けた'); assert.equal(c.objective, C17B_OBJ.voice);
    const from = b.msgs.length; await go([b], YARD, { x: 24, y: 36 }, { x: 24, y: 34 }); assert.ok(saw(b, 'でたらめな数を言う', from) && !saw(b, '庭の木が、立ち上がった', from)); assert.ok(c.flags[C17B.wake]); print({ lose: 1 });
  }
  if (mode === 'goal') {
    // 第1幕の「続きは…」の まま 待って いた 人が なおる・第2幕の 終わりの 文
    const { repairObjective } = await import('../public/js/shared/data/progress.js'); const w = fixedWorld(17230), b = await person(w, 'ソラ'), c = b.s.char; c.objective = C17A_OBJ.act1; assert.ok(repairObjective(c)); assert.equal(c.objective, C17B_OBJ.go);
    for (let i = 0; i <= C17B_LINE.length; i++) { const has = (f) => BEFORE.includes(f) || C17B_LINE.slice(0, i).includes(f); assert.equal(objective17a(has), objective17b(has)); } for (const f of C17B_LINE) c.flags[f] = true; c.objective = C17B_OBJ.act2; assert.ok(!repairObjective(c)); assert.equal(c.objective, C17B_OBJ.act2);
    // 卵番に 話しかけても 朝の 場面
    const w2 = fixedWorld(17231), d = await person(w2, 'ソラ'); await talkTo(d, ROOM, 'c17a_keeper'); assert.ok(d.s.char.flags[C17B.start]); print({ goal: 1 });
  }
  if (mode === 'after') {
    const w = fixedWorld(17240), b = await person(w, 'ソラ', [...C17B_LINE, ...GUESS17B.map((q) => q.mark), ...Object.values(C17B_MARK)]);
    for (let i = 0; i < 4; i++) await talkTo(b, IRON, 'c17b_keeper3'); for (const t of ['ソラ。…はい。', '全員、います', 'いえ。ノクトです']) assert.ok(saw(b, t), t);
    for (const [m, id, t] of [[YARD, 'c17b_kazo', '二ひきになった'], [IRON, 'c17b_up2', 'もう少しだけ'], [IRON, 'c17a_pika_fix', '真っ白です'], [IRON, 'c17a_shop', '普通の店だ'], [HALL, 'c17b_dust', 'おじぎ'], [HALL, 'c17b_light', '照らして'], [YARD, 'c17b_robo', '水をやって'], [YARD, 'c17b_bug', 'お引っ越し'], [HALL, 'c17b_1024b', 'あごの形だ']]) { await talkTo(b, m, id); assert.ok(saw(b, t), t); }
    const seen = new Set(); for (const id of [HALL, YARD]) for (const a of MAPS[id].actions) { if (seen.has(a.script)) continue; const m = MAPS[id], s = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 0]].map(([x, y]) => [a.x + x, a.y + y]).find(([x, y]) => !isBlocked(m, x, y, w.hasFlagFn(b.s))); if (!s) continue; seen.add(a.script); const n = says(b).length; await place(b, id, s[0], s[1]); await examine(b, a.x, a.y); assert.ok(says(b).length > n, a.script); }
    for (const k of ['tag', 'n7', 'n388', 'n640', 'shell', 'lamp', 'grass', 'moon', 'bump', 'slab']) assert.ok(seen.has(`c17b_x_${k}`), k);
    assert.ok(ruraPlaceIds({}, { [C17B.found]: true }).includes(HALL) && !ruraPlaceIds({}, {}).includes(HALL)); print({ after: 1 });
  }
  void LEFT; void F; void C17A;
}
if (process.argv[2]) await main(process.argv[2]);
