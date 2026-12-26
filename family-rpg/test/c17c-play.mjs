// 第5部 第3章 第3幕を 幕を 開けた 形で 通す（node --import ./test/c17c-open-hook.mjs test/c17c-play.mjs [one|own|two|split|cut|cuts|lose|away|back|gone|wake|goal]。test/c17c-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { realBuddy } from './buddy-talk.mjs'; // c15a-play.js より 先に
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers, stride, pathTo } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE } from '../public/js/shared/maps/c16d-flags.js';
import { C17A_LINE, C17A_MAP } from '../public/js/shared/maps/c17a-flags.js';
import { C17B_LINE, C17B_MAP } from '../public/js/shared/maps/c17b-flags.js';
import { IRON_POS17A } from '../public/js/shared/maps/c17a-rows.js';
import { questMarks } from '../public/js/shared/data/quest-targets.js';
import { C17C, C17C_CALLS, C17C_LINE, C17C_MAP, C17C_HOME, C17C_BATTLE, C17C_TRACKS } from '../public/js/shared/maps/c17c-flags.js';
import { C17D, C17D_LINE } from '../public/js/shared/maps/c17d-flags.js';
import { C17B_MARK } from '../public/js/shared/maps/c17b-names.js';
import { C17C_MARK, CALL17, TRIP17, SHORE17, left17, number17, pale17 } from '../public/js/shared/maps/c17c-names.js';
import { BACK_POS17C as P } from '../public/js/shared/maps/c17c-rows.js';
import { C17C_OBJ, objective17c } from '../public/js/shared/data/c17c-objective.js';
import { objective17b } from '../public/js/shared/data/c17b-objective.js';
import { buddyAt } from '../public/js/shared/world/c15a-steps.js';

const BOSS = C17C_BATTLE.tsuma, BACK = C17C_MAP.back, Z = SHORE17.zone;
const BEFORE = [...C15D_LINE, ...C16A_LINE, ...C16B_LINE, ...C16C_LINE, ...C16D_LINE, ...C17A_LINE, ...C17B_LINE];
const CALLED = [C17C.start, ...TRIP17.map((k) => C17C_CALLS[k])], upto = (f) => [...CALLED, C17C.rest, C17C.ship, C17C.song, C17C.claw, C17C.float, C17C.act3].slice(0, [...CALLED, C17C.rest, C17C.ship, C17C.song, C17C.claw, C17C.float, C17C.act3].indexOf(f) + 1);
const print = (o) => console.log(JSON.stringify({ ok: true, ...o })), sec = (w, t0) => Math.round((w.now() - t0) / 1000);
const land = (w, river = true) => { const n = (t) => ({ n: t, by: 'ソラ', t: 1, ch: 0 }); w.data.names = { ...(w.data.names || {}), keeper: n('もこけ'), beach: n('大足の海岸'), camp: n('ぽかぽか村'), ...(river ? { river: n('さらさら川') } : {}), hill1: n('朝日の丘'), cave: n('ぐるぐる洞窟'), valley1: n('夏と冬の谷'), mt_red: n('ほかほか山'), mt_blue: n('すやすや山') }; };
const person = async (w, name, flags = [], river = true) => { const q = await player15(w, name, 'c15_act2', [...BEFORE, ...flags]); q.bot.s.repelUntil = w.now() + 1e9; land(w, river); q.bot.s.char.objective = objective17c((k) => !!q.bot.s.char.flags[k]); return q.bot; };
const others = (bots, b) => bots.filter((q) => q !== b);
const open = (b, map, x, y) => { const m = MAPS[map], has = b.world.hasFlagFn(b.s); for (let r = 0; r < 9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!isBlocked(m, x + dx, y + dy, has)) return [x + dx, y + dy]; throw new Error(`${map} ${x},${y} 立てない`); };
const all = async (bots, map, x, y) => { for (const [i, b] of bots.entries()) { const [X, Y] = open(b, map, x + [0, -1, 1, 0][i % 4], y + (i > 2 ? 1 : 0)); await place(b, map, X, Y, 'up', { bots: others(bots, b) }); } };
const obj = (c) => assert.equal(c.objective, objective17c((k) => !!c.flags[k]));
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), saw = (b, txt, from) => steps(b, from).some((q) => q[0] === 'say' && String(q[2]).includes(txt));
const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
// となりの マス（マスが かわらないと 線は ひらかない）
const beside = (b, map, [x, y]) => [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, c]) => [x + a, y + c]).find(([a, c]) => !isBlocked(MAPS[map], a, c, b.world.hasFlagFn(b.s)));
const nudge = async (b) => { const p = beside(b, b.s.map, [Math.floor(b.s.x), Math.floor(b.s.y)]); await stepOn(b, ...p); await quiet(b.world, [b]); };
// 線を ふむ 所（zone の 中の 立てる マス）
const inZone = (b, map, z) => { const c = [z.x + (z.w >> 1), z.y + (z.h >> 1)], p = open(b, map, ...c); assert.ok(p[0] >= z.x && p[0] < z.x + z.w && p[1] >= z.y && p[1] < z.y + z.h, `${map} 線の 中に 立てる`); return p; };
const enter = async (bots, map, z, opts = {}) => { const w = bots[0].world, p = inZone(bots[0], map, z); await all(bots, map, ...beside(bots[0], map, p)); await stepOn(bots[0], ...p, { bots: bots.slice(1), ...opts }); assert.ok(await quiet(w, bots), `${map} 静かに なる`); };
const walkHere = [['どこへ行こう', (l) => l[2].length - 1], ['海岸へ、行こう', 1], ['乗れ」の形', 0]]; // 送って もらわず、歩いて 行く
const call = async (bots, k, ans = []) => { answers(bots[0], [...ans, ...walkHere]); await enter(bots, CALL17[k].map, CALL17[k].zone); };

async function camp(bots) { const c = bots[0].s.char; assert.equal(c.objective, C17C_OBJ.go); await call(bots, 'camp'); assert.ok(c.flags[C17C.start]); obj(c); }
async function shore(bots, opts = {}) { const c = bots[0].s.char, w = bots[0].world, t0 = w.now(), fought = []; answers(bots[0], [['船長を', 1], ...walkHere]); await enter(bots, SHORE17.map, Z, { fought, ...opts }); return { sec: sec(w, t0), fought, c }; }
async function road(bots) {
  const w = bots[0].world, c = bots[0].s.char, t0 = w.now(), lines = new Set(); assert.ok(bots.every((b) => b.s.map === BACK), '首長の 上'); let g; for (let k = 0; k < 20 && !(g = w.qvScenes?.get(`${c.id}:c17c_road`)); k++) await step(w, bots); assert.ok(g, '走る 場面');
  const path = new Map(); for (let k = 0; k < 5000 && !c.flags[C17C.act3]; k++) {
    for (const [i, b] of bots.entries()) { if (b.s.busy) continue; const at = path.get(b); if (!at || Math.hypot(b.s.x - at.x, b.s.y - at.y) > 2.5) { const h = P.hops.find((q) => b.s.y >= q.y), to = h ? open(b, BACK, 15, h.y + 1) : [P.stand.x, P.top.y + P.top.h - 1]; path.set(b, { l: pathTo(w, b.s, ...to), x: b.s.x, y: b.s.y }); } const q = path.get(b); stride(w, b, q.l, i % 2 ? 4.6 : 6.2); q.x = b.s.x; q.y = b.s.y; }
    if (g.line) lines.add(g.line); await step(w, bots);
  }
  assert.ok(c.flags[C17C.act3], `登りきる ${bots.map((b) => `${b.s.x.toFixed(1)},${b.s.y.toFixed(1)}`)}`); assert.ok(await quiet(w, bots)); obj(c); return { sec: sec(w, t0), lines: [...lines] };
}
export const whole = async (bots, ks, ans = []) => {
  const w = bots[0].world, c = bots[0].s.char, t0 = w.now(); if (!c.flags[C17C.start]) await camp(bots); /* 第2幕から つづけて 来た 時は、もう 野営地の 場面を 見て いる */ for (const k of ks) { await call(bots, k, ans); assert.ok(c.flags[C17C_CALLS[k]], k); obj(c); }
  assert.ok(c.flags[C17C.rest], 'のこりも'); for (const f of CALLED) assert.ok(c.flags[f], f); const s = await shore(bots); assert.deepEqual(s.fought, [BOSS]); assert.ok(c.flags[C17C.float]); obj(c); const r = await road(bots); return { sec: sec(w, t0), shore: s.sec, road: r };
};

export { person, shore, road, call, inZone, beside, cut, back, all, upto, CALLED, walkHere };
async function main(mode) {
  if (mode === 'one') { // 野営地 ＋ 4つ → のこりは チズ
    const w = fixedWorld(17301), b = await person(w, 'ソラ', [], false), c = b.s.char, r = await whole([b], ['beach', 'river', 'hill1', 'cave'], [['残りは', 0]]);
    for (const t of ['「拠点　002」', 'ノクトは、ノクトです', '「大足の海岸ー！」', 'いっぺんに来た', 'さ。…ら。…さ。…ら。…川', '卵ちゃんが、一番だ', 'くつは、ぬいだか', '全部、言えました', 'しましまのが', '空に、\n流されてます', '耳まで、赤いぞ', 'おとどけでーす', '家族だよ', '大きなあくび', 'ぱたん', '起こしに行くぞ', '星の甲板でーす']) assert.ok(saw(b, t.replace('さ。…ら。…さ。…ら。…川', '。…')), t);
    assert.ok(w.data.names.river?.n, '川に 名前'); assert.equal(buddyAt(w, b.s), 0, '相棒は 船の 中'); assert.ok(r.road.lines.length >= 4, JSON.stringify(r.road.lines)); assert.equal(c.objective, C17C_OBJ.act3); print(r);
  }
  if (mode === 'own') { const w = fixedWorld(17302), b = await person(w, 'ソラ'), r = await whole([b], ['mt', 'valley1', 'cave', 'hill1', 'river', 'beach'], [['残りは', 1]]); assert.ok(b.s.char.flags[C17C_MARK.own] && saw(b, '七つの音が、そろった') && !saw(b, '地図から呼びます')); print(r); }
  if (mode === 'two') { const w = fixedWorld(17303), a = await person(w, 'ソラ'), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a, b], ['valley1', 'mt', 'river', 'beach'], [['残りは', 0]]); assert.ok(saw(b, 'ぱたん') && saw(b, '耳まで')); assert.ok(!b.s.char.flags[C17C.start], '印は リーダーに'); print(r); }
  if (mode === 'split') {
    // 家族が 分かれて べつの 所を よぶ・さいごの 2つを いっしょに よんでも、のこりの 場面は 1回
    const w = fixedWorld(17304), a = await person(w, 'ソラ', [C17C.start, C17C_CALLS.beach]), b = await person(w, 'ママ'); await joinParty(w, a, b); const pre = async (m, k) => { const z = CALL17[k], p = inZone(m, z.map, z.zone); await place(m, z.map, ...beside(m, z.map, p)); answers(m, [['残りは', 0], ...walkHere]); m.p = p; }, go = (m) => m.send({ t: 'move', x: m.p[0] + 0.5, y: m.p[1] + 0.5, dir: 'up', moving: true, seq: m.s.posSeq });
    for (const [k1, k2] of [['hill1', 'mt'], ['cave', 'valley1']]) { await pre(a, k1); await pre(b, k2); go(a); go(b); assert.ok(a.s.busy && b.s.busy, `いっしょに ${k1} ${k2}`); assert.ok(await quiet(w, [a, b])); assert.ok(a.s.char.flags[C17C_CALLS[k1]] && a.s.char.flags[C17C_CALLS[k2]]); }
    const n = [a, b].reduce((q, m) => q + steps(m).filter((e) => e[0] === 'say' && String(e[2]).includes('地図から呼びます')).length, 0); assert.ok(n >= 1 && n <= 2, `${n}`); assert.ok(a.s.char.flags[C17C.rest]); obj(a.s.char); assert.ok(a.msgs.some((m) => m.t === 'toast' && m.text.includes('ママが')), '知らせ'); print({ split: n });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(17350), a = await person(w0, 'ソラ'), list = record(a); await whole([a], ['beach', 'hill1', 'valley1', 'mt'], [['残りは', 0]]); assert.ok(list.length >= 13, `${list.length}`); let seed = 17351;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); await place(b, q.map, ...open(b, q.map, Math.floor(q.x), Math.floor(q.y))); answers(b, [['残りは', 0], ['船長を', 1], ...walkHere]); return b; };
    const calls = ['beach', 'hill1', 'valley1', 'mt', 'river', 'cave'];
    const n = await resume(list, make, [
      [C17C.start, (b) => call([b], 'camp')],
      ...calls.map((k) => [C17C_CALLS[k], async (b, c) => { if (left17((f) => !!c.flags[f]).length <= 2 && !c.flags[C17C.rest]) { answers(b, [['残りは', 0], ...walkHere]); await nudge(b); } if (!c.flags[C17C_CALLS[k]]) await call([b], k, [['残りは', 0]]); }]),
      [C17C.rest, async (b) => { await nudge(b); }],
      [C17C.float, (b) => shore([b])],
      [C17C.act3, async (b) => { if (b.s.map !== BACK) { answers(b, walkHere); await talkTo(b, SHORE17.map, 'c17c_neck'); } await quiet(b.world, [b]); await road([b]); }],
    ]); print({ saves: list.length, tries: n });
  }
  if (mode === 'cut') {
    // 2人: 場面の いろいろな 所で リーダーが 切れる → 家族は 自由に → もどったら つづき
    for (const [fl, map, z, txt, end] of [
      [[], CALL17.camp.map, CALL17.camp.zone, '手伝え', C17C.start], [[C17C.start], CALL17.river.map, CALL17.river.zone, '首長の子が', C17C_CALLS.river], [CALLED.slice(0, 4), CALL17.valley1.map, CALL17.valley1.zone, '全部、言えました', C17C.rest],
      ...['いかりも、浮いた', '毎晩、聞いてた', '荷物7番さま', '家族だよ', '大きなあくび', '起こしに行くぞ'].map((t) => [upto(C17C.rest), SHORE17.map, Z, t, C17C.float]),
    ]) {
      const w = fixedWorld(17316, { offline: false }); let a = await person(w, 'ソラ', fl); const b = await person(w, 'ママ'); await joinParty(w, a, b); const p = inZone(a, map, z), ans = [['残りは', 0], ['船長を', 1], ...walkHere]; answers(a, ans); answers(b, ans);
      await all([a, b], map, ...beside(a, map, p)); a.send({ t: 'move', x: p[0] + 0.5, y: p[1] + 0.5, dir: 'up', moving: true, seq: a.s.posSeq }); assert.ok(await until(w, [a, b], () => saw(a, txt)), txt); cut(a);
      await until(w, [b], () => !b.s.busy, 1500); assert.ok(!b.s.busy, `${txt}: 家族は 自由に`); a = await back(a); answers(a, ans); await quiet(w, [a, b]);
      if (!a.s.char.flags[end]) { await all([a, b], map, ...beside(a, map, inZone(a, map, z))); await stepOn(a, ...inZone(a, map, z), { bots: [b] }); await quiet(w, [a, b]); }
      assert.ok(a.s.char.flags[end], `${txt}: つづき`); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size, txt); obj(a.s.char);
    }
    print({ cut: 1 });
  }
  if (mode === 'lose') {
    const w = fixedWorld(17320), b = await person(w, 'ソラ', upto(C17C.song)), c = b.s.char; let n = 0; await shore([b], { lose: (k) => k === BOSS && n++ === 0 }); assert.ok(c.flags[C17C_MARK.seen] && !c.flags[C17C.claw], '負けた'); assert.equal(c.objective, C17C_OBJ.song);
    const from = b.msgs.length; await shore([b]); assert.ok(saw(b, 'おるすでした', from)); assert.ok(c.flags[C17C.float]); print({ lose: 1 });
  }
  if (mode === 'away') {
    // 相棒が いない 間・もどった あと・背中の 道から 下りる・もう 一度 登る
    const w = fixedWorld(17330), b = await person(w, 'ソラ', upto(C17C.float)), c = b.s.char; await place(b, SHORE17.map, 26, 16); assert.equal(buddyAt(w, b.s), 0); c.flags[C17C_HOME] = true; assert.equal(buddyAt(w, b.s), 5); delete c.flags[C17C_HOME];
    answers(b, walkHere); await talkTo(b, SHORE17.map, 'c17c_neck'); assert.equal(b.s.map, BACK); await place(b, BACK, P.arrive.x, P.arrive.y); answers(b, [['下りる', 1]]); await stepOn(b, P.arrive.x, P.arrive.y + 3); await quiet(w, [b]); assert.equal(b.s.map, SHORE17.map, '下りられる');
    { const w2 = fixedWorld(17331), q = await person(w2, 'ソラ', upto(C17C.act3)); await place(q, BACK, P.stand.x, P.top.y + 3); await nudge(q); assert.equal(q.s.map, SHORE17.map, '第3幕の 印の すぐ 後で 切れた 人も、背中の 上に のこらない'); assert.ok(!q.s.busy); }
    const has = (f) => !!c.flags[f], beach = MAPS[SHORE17.map]; assert.equal(beach.bgmAt(26, 16, false, has), C17C_TRACKS.land); assert.notEqual(beach.bgmAt(26, 16, false, (f) => has(f) || f === C17C_HOME), C17C_TRACKS.land); print({ away: 1 });
  }
  if (mode === 'back') {
    realBuddy();
    // 白い 空の あと「見て回る」→ 鉄の 森の 卵番・相棒に 話せば、何度でも 野営地へ もどれる
    const IRON = C17A_MAP.iron, K = IRON_POS17A.land, ASK = '少し、見て回る', camps = (m) => steps(m).filter((q) => q[0] === 'say' && String(q[2]).includes('「拠点　002」')).length, asks = (m, from = 0) => steps(m, from).filter((q) => q[0] === 'choice' && q[2].includes(ASK)).length;
    const mark = (m) => { const l = questMarks(m.s.char, m.s.map, m.s.char.objective, []).filter((q) => q.kind === 'main'); assert.equal(l.length, 1, m.s.map); return l[0]; };
    { // しるしを 追って 庭 → ゆりかごの 間 → 部屋 → 鉄の 森の 卵番
      const w = fixedWorld(17360), b = await person(w, 'ソラ'), c = b.s.char, road = []; await place(b, C17B_MAP.garden, 24, 44);
      for (let i = 0; i < 5 && b.s.map !== IRON; i++) { const q = mark(b); road.push(b.s.map); assert.ok(q.via, `${b.s.map} 出入り口`); await place(b, b.s.map, ...beside(b, b.s.map, [q.x, q.y])); await stepOn(b, q.x, q.y); await quiet(w, [b]); }
      assert.deepEqual(road, [C17B_MAP.garden, C17B_MAP.cradle, C17A_MAP.room]); const q = mark(b); assert.ok(b.s.map === IRON && q.npc === 'c17b_keeper3' && !q.via && q.tip); assert.ok(pathTo(w, b.s, ...beside(b, IRON, [q.x, q.y]))?.length, '歩いて 行ける');
      answers(b, [[ASK, 1]]); for (let i = 1; i <= 3; i++) { await talkTo(b, IRON, 'c17b_keeper3'); assert.ok(await quiet(w, [b])); assert.equal(asks(b), i, '見て回る の あとも また 出る'); assert.ok(b.s.map === IRON && !c.flags[C17C.start]); }
      await place(b, IRON, K.x, K.y + 2); await step(w, [b], 5); let from = b.msgs.length; b.send({ t: 'interact', kind: 'buddy' }); assert.ok(await quiet(w, [b])); assert.equal(asks(b, from), 1, '相棒に 話した 時も'); assert.ok(steps(b, from).some((e) => e[0] === 'choice' && e[2].includes('なでる')), '見て回る → いつもの 遊び');
      answers(b, [[ASK, 0]]); await talkTo(b, IRON, 'c17b_keeper3'); assert.ok(await quiet(w, [b])); assert.ok(c.flags[C17C.start] && b.s.map === CALL17.camp.map); obj(c); assert.equal(camps(b), 1);
      from = b.msgs.length; await talkTo(b, IRON, 'c17b_keeper3'); await quiet(w, [b]); await place(b, IRON, K.x, K.y + 2); await step(w, [b], 5); b.send({ t: 'interact', kind: 'buddy' }); await quiet(w, [b]); assert.equal(asks(b, from), 0, '野営地の あとは 今までの 会話'); assert.ok(steps(b, from).length > 1 && b.s.map === IRON);
    }
    { // 相棒から もどろう
      const w = fixedWorld(17361), b = await person(w, 'ソラ'); await place(b, IRON, K.x, K.y + 2); await step(w, [b], 5); answers(b, [[ASK, 0]]); b.send({ t: 'interact', kind: 'buddy' }); assert.ok(await quiet(w, [b])); assert.ok(b.s.char.flags[C17C.start]);
    }
    { // 白い 空の 場面の 終わりの 窓から そのまま: 野営地の 場面は 1回
      const w = fixedWorld(17367), b = await person(w, 'ソラ'), c = b.s.char; delete c.flags.c17_act2; for (const f of Object.values(C17B_MARK)) c.flags[f] = true; answers(b, [[ASK, 0]]); await place(b, IRON, 31, 44); await stepOn(b, 31, 42); assert.ok(await quiet(w, [b])); assert.ok(saw(b, '100回です') && asks(b) === 1 && c.flags.c17_act2 && c.flags[C17C.start]); assert.equal(camps(b), 1); obj(c);
    }
    const pair = async (seed, bf = []) => { const w = fixedWorld(seed, { offline: false }), a = await person(w, 'ソラ'), b = await person(w, 'ママ', bf); await joinParty(w, a, b); return [w, a, b]; };
    for (const bf of [[], [C17C.start]]) { // リーダーで ない 人が 話す（自分の 物語が 先でも、リーダーの 物語で）: いっしょに 見る・印は リーダーに
      const [w, a, b] = await pair(17362, bf); await all([a, b], IRON, K.x, K.y + 2); answers(b, [[ASK, 0]]); await talkTo(b, IRON, 'c17b_keeper3', 0, { bots: [a] }); assert.ok(await quiet(w, [a, b])); assert.equal(asks(a), 0, '窓は 話した 人だけ'); assert.ok(a.s.char.flags[C17C.start] && !!b.s.char.flags[C17C.start] === !!bf.length); assert.ok(camps(a) === 1 && camps(b) === 1 && a.s.map === b.s.map); obj(a.s.char);
    }
    { // リーダーの 物語が もう 先: 窓は 出ない
      const w = fixedWorld(17363), a = await person(w, 'ソラ', [C17C.start]), b = await person(w, 'ママ'); await joinParty(w, a, b); await all([a, b], IRON, K.x, K.y + 2); await talkTo(b, IRON, 'c17b_keeper3', 0, { bots: [a] }); await quiet(w, [a, b]); assert.ok(!asks(b) && b.s.map === IRON);
    }
    { // リーダーが 庭に いる: 「呼ぶ？」→ 呼んで 待つ → 着いたら、また 話して いっしょに
      const [w, a, b] = await pair(17364); await place(a, C17B_MAP.garden, 24, 44, 'up', { bots: [b] }); answers(b, [[ASK, 0], ['呼ぶ？', 0]]); answers(a, [['呼んでいる', 0]]); await talkTo(b, IRON, 'c17b_keeper3', 0, { bots: [a] }); assert.ok(await until(w, [a, b], () => a.s.map === IRON), '呼ばれて 来た'); assert.ok(await quiet(w, [a, b])); assert.ok(steps(a).some((e) => e[0] === 'choice' && e[1].includes('森の広場で呼んで')));
      assert.ok(!a.s.char.flags[C17C.start] || camps(a) === 1, 'リーダーぬきで 進まない'); if (!a.s.char.flags[C17C.start]) { await talkTo(b, IRON, 'c17b_keeper3', 0, { bots: [a] }); await quiet(w, [a, b]); } assert.ok(a.s.char.flags[C17C.start] && camps(a) === 1 && camps(b) === 1);
    }
    { // 2人が 同時に 話して、2人とも「もどろう」: 場面は 1回
      const [w, a, b] = await pair(17365); await all([a, b], IRON, K.x, K.y + 1); for (const m of [a, b]) { answers(m, [[ASK, 0]]); m.send({ t: 'interact', kind: 'npc', id: 'c17b_keeper3' }); } assert.ok(a.s.busy && b.s.busy); assert.ok(await quiet(w, [a, b])); assert.equal(camps(a), 1); assert.equal(camps(b), 1); assert.ok(a.s.char.flags[C17C.start] && !w.runs.size);
    }
    for (const txt of [ASK, '手伝え']) { // 窓・場面の とちゅうで リーダーが 切れる → もどって もう 一度
      const [w, a0, b] = await pair(17366); let a = a0; await all([a, b], IRON, K.x, K.y + 1); if (txt !== ASK) answers(a, [[ASK, 0]]); a.send({ t: 'interact', kind: 'npc', id: 'c17b_keeper3' });
      if (txt === ASK) for (let i = 0; i < 200 && !steps(a).some((e) => e[0] === 'choice'); i++) await step(w, [b]); else assert.ok(await until(w, [a, b], () => saw(a, txt))); cut(a); await until(w, [b], () => !b.s.busy, 1500); assert.ok(!b.s.busy); a = await back(a); await quiet(w, [a, b]); answers(a, [[ASK, 0]]);
      if (!a.s.char.flags[C17C.start]) { await talkTo(a, IRON, 'c17b_keeper3', 0, { bots: [b] }); assert.ok(await quiet(w, [a, b])); } assert.ok(a.s.char.flags[C17C.start], `${txt}: つづき`); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size); obj(a.s.char);
    }
    print({ back: 1 });
  }
  if (mode === 'gone') {
    // 「もどろう／見て回る」の 窓を 開けて いる 間に、リーダーが 切れる → 5秒でも 4分（パーティーから いなく なった 後）でも、だまって 終わらずに 知らせる
    const IRON = C17A_MAP.iron, K = IRON_POS17A.land, ASK = '少し、見て回る', WAIT = 'ソラがもどるまで、少し待とう', told = (m, from) => m.msgs.slice(from).filter((q) => q.t === 'toast' && q.text === WAIT).length;
    for (const [sec, bf] of [[5, []], [240, []], [240, ['c17_act2']]]) { // 3つめ … 自分の 物語も 同じ 所: かってに 自分の 物語で 始めない
      const w = fixedWorld(17370, { offline: false }), a = await person(w, 'ソラ'), b = await person(w, 'ママ'); if (!bf.length) for (const f of C17B_LINE) delete b.s.char.flags[f];
      await joinParty(w, a, b); await all([a, b], IRON, K.x, K.y + 1); b.queue = []; b.send({ t: 'interact', kind: 'npc', id: 'c17b_keeper3' });
      const open = () => steps(b).some((q) => q[0] === 'choice' && q[2].includes(ASK)); for (let i = 0; i < 100 && !open(); i++) await step(w, []); assert.ok(open() && b.s.busy, '窓が 開いて いる');
      cut(a); for (let i = 0; i < sec * 21 + 20; i++) await step(w, []); assert.equal(w.sessions.has(a.s.id), sec < 180, `${sec}秒`);
      const from = b.msgs.length; answers(b, [[ASK, 0]]); assert.ok(await quiet(w, [b])); assert.equal(told(b, from), 1, `${sec}秒 知らせ`); assert.ok(!b.s.char.flags[C17C.start] && !a.s.char.flags[C17C.start] && !steps(b, from).some((q) => String(q[2]).includes('「拠点　002」')), '始まらない'); assert.ok(!w.runs.size);
    }
    print({ gone: 1 });
  }
  if (mode === 'wake') {
    // 野営地で 名前を よんだ 後の 全滅: 鉄の 森・ゆりかごの 間で なく 野営地で 目を 覚ます（もう 場面を 見た 人の 記録にも 効く。祈った 所・おぼえた 町は そのまま）
    const { iron: I } = C17A_MAP, CR = C17B_MAP.cradle, CAMP = CALL17.camp.map, D = CALL17.beach.map, HOME = { map: 'overworld', x: 18.5, y: 109.5 }, r = CALL17.camp.zone, inCamp = (s) => s.map === CAMP && s.x >= r.x && s.x < r.x + r.w && s.y >= r.y && s.y < r.y + r.h;
    const w = fixedWorld(17380, { offline: false }), a = await person(w, 'ソラ'), c = a.s.char;
    const die = async (m, at, o) => { for (const k of ['wake', 'spawn']) delete c[k]; Object.assign(c, structuredClone(o)); w.placeSession(m.s, at, 43.5, 44.5, 'down', true); const keep = JSON.stringify([c.wake, c.spawn]); m.msgs.length = 0; w.respawn(m.s); assert.equal(JSON.stringify([c.wake, c.spawn]), keep, '記録は かわらない'); return m.s; };
    const flags = (l) => { for (const f of [...C17C_LINE, ...C17D_LINE]) delete c.flags[f]; for (const f of l) c.flags[f] = true; };
    for (const l of [[C17C.start], C17C_LINE, [...C17C_LINE, C17D.start, C17D.calm]]) { flags(l);
      for (const o of [{ wake: I, spawn: HOME }, { wake: CR, spawn: HOME }, { spawn: { map: I, x: 31.5, y: 44.5 } }]) for (const v of [true, false]) { c.visited = { ...c.visited, [CAMP]: v }; assert.ok(inCamp(await die(a, D, o)), `${l.length} ${JSON.stringify(o)}`); }
      c.visited[CAMP] = true; assert.ok(a.msgs.some((q) => q.t === 'toast' && /で目を覚ました/.test(q.text) && !/鉄の森|undefined/.test(q.text)));
      assert.equal((await die(a, D, { spawn: HOME })).map, 'overworld', 'ほかで 祈った 人は その所'); assert.notEqual((await die(a, D, { wake: 'town', spawn: HOME })).map, CAMP, 'ほかの 町');
      assert.equal((await die(a, 'overworld', { wake: I, spawn: HOME })).map, I, 'ほかの 大地で 全滅'); assert.equal((await die(a, 'overworld_past', { wake: I, spawn: HOME })).map, 'overworld', '千年前');
    }
    for (const l of [[], C17D_LINE.concat(C17C_LINE)]) { flags(l); for (const m of [I, CR]) assert.equal((await die(a, D, { wake: m, spawn: HOME })).map, m, '野営地の 前・章の 後は 今までどおり'); }
    { // 家族: リーダーの 進みと 記録で 決まる（手伝いの 人の 記録は 使わない・かわらない）
      const b = await person(w, 'ママ', [C17C.start]), q = b.s.char; q.wake = I; await joinParty(w, a, b);
      flags([]); assert.equal((await die(b, D, { wake: I, spawn: HOME })).map, I); flags([C17C.start]); assert.ok(inCamp(await die(b, D, { wake: I, spawn: HOME }))); assert.equal((await die(b, D, { spawn: HOME })).map, 'overworld'); assert.equal(q.wake, I);
    }
    print({ wake: 1 });
  }
  if (mode === 'goal') {
    const { repairObjective } = await import('../public/js/shared/data/progress.js'), { C17B_OBJ } = await import('../public/js/shared/data/c17b-objective.js'), w = fixedWorld(17340), b = await person(w, 'ソラ'), c = b.s.char;
    c.objective = C17B_OBJ.act2; assert.ok(repairObjective(c)); assert.equal(c.objective, C17C_OBJ.go); const m = MAPS[CALL17.beach.map];
    for (let i = 0; i <= C17C_LINE.length; i++) { const has = (f) => BEFORE.includes(f) || C17C_LINE.slice(0, i).includes(f); assert.equal(objective17b(has), objective17c(has)); c.objective = ''; Object.assign(c.flags, Object.fromEntries(C17C_LINE.slice(0, i).map((f) => [f, true]))); repairObjective(c); assert.equal(c.objective, objective17c(has)); }
    const none = (f) => BEFORE.includes(f), one = (f) => none(f) || f === C17C.start; assert.equal(number17(m, 43, 40, none, '村'), '拠点　002'); assert.equal(number17(m, 43, 40, one, '村'), '村'); assert.ok(pale17(m, 24, 30, one)); assert.ok(!pale17(MAPS.c15c_village, 20, 20, none)); print({ goal: 1 });
  }
}
if (process.argv[1].endsWith('c17c-play.mjs')) await main(process.argv[2] || 'one');
