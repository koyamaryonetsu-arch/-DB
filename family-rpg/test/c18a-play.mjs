// 第6部 第1章 第1幕を 幕を 開けた 形で 通す（node --import ./test/c18a-open-hook.mjs test/c18a-play.mjs [one|two|cuts|cut|lose|stay|free|gust|side|coat|after|old|night|miss]。test/c18a-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, examine, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C16A } from '../public/js/shared/maps/c16a-flags.js';
import { C16B } from '../public/js/shared/maps/c16b-flags.js';
import { C16C } from '../public/js/shared/maps/c16c-flags.js';
import { C16D } from '../public/js/shared/maps/c16d-flags.js';
import { C17A } from '../public/js/shared/maps/c17a-flags.js';
import { C17B } from '../public/js/shared/maps/c17b-flags.js';
import { C17C } from '../public/js/shared/maps/c17c-flags.js';
import { C17D } from '../public/js/shared/maps/c17d-flags.js';
import { HILL17D, MORN17D } from '../public/js/shared/maps/c17d-names.js';
import { C18A as A, C18A_LINE, C18A_MAP as M, C18A_BATTLE } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_MARK as K, C18A_GIFT, C18A_CHESTS } from '../public/js/shared/maps/c18a-names.js';
import { DP, WP, TP } from '../public/js/shared/maps/c18a-spots.js';
import { WIND18A, SAILS18A } from '../public/js/shared/maps/c18a-rows.js';
import { windAt } from '../public/js/shared/c18a-wind.js';
import { GUST_TEXT } from '../public/js/shared/world/wind18.js';
import { partyOf } from '../public/js/shared/world/party.js';
import { objective18a } from '../public/js/shared/data/c18a-objective.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { condOk } from '../public/js/shared/maps/index.js';
import { DAY_MS, dayFrac } from '../public/js/shared/world/clock.js';
import { LATER } from '../public/js/shared/data/owner-sees.js';
import { laterSteps, lateFlag } from '../public/js/shared/world/owner-sees.js';
import { go18, walked18 } from './walk18.mjs';

export const BEFORE = ['c2_port_seen', 'c15_act3', 'c15_clear', ...[C15A, C16A, C16B, C16C, C16D, C17A, C17B, C17C, C17D].flatMap((o) => Object.values(o)).filter((f) => typeof f === 'string')];
const print = (o) => console.log(JSON.stringify({ ok: true, ...o })), H = HILL17D.stand, S = MORN17D.stand;
export const person = async (w, name, flags = []) => { const q = await player15(w, name, 'c15_act2', [...BEFORE, ...flags]); q.bot.s.repelUntil = w.now() + 1e9; q.bot.s.char.objective = objective18a((k) => !!q.bot.s.char.flags[k]); w.data.names = { ...(w.data.names || {}), land: { n: 'テストの大地', by: 'ソラ', t: 1, ch: 0 } }; return q.bot; };
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), saw = (b, txt, from) => steps(b, from).some((q) => ['say', 'voice18'].includes(q[0]) && (String(q[2]).includes(txt) || String(q[1]).includes(txt))), used = (b, op) => steps(b).filter((q) => q[0] === op);
const obj = (c) => assert.equal(c.objective, objective18a((f) => !!c.flags[f]));
const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
// [B の ない 選ぶ所, えらぶ 番号]
export const YES = [['夜まで待つ', 0], ['東の海へ行く', 0], ['出発する', 0], ['嵐のかべへ飛ぶ', 0], ['嵐の内へ行く', 0], ['行く', 0]];
const others = (l) => l.slice(1);
const WALK = { on: false }; // 通しの 時は、出口を ふんで 歩く（walk18.mjs）
const all = async (l, map, x, y, o = {}) => { if (WALK.on && await go18(l, map, x, y, o)) return; for (const [i, q] of l.entries()) if (i) await place(q, map, x, y, 'up', { bots: l.filter((e) => e !== q), ...o }); await place(l[0], map, x, y, 'up', { bots: others(l), ...o }); };
const on = async (l, x, y, o = {}) => { await stepOn(l[0], x, y, { bots: others(l), ...o }); assert.ok(await quiet(l[0].world, l), `${l[0].s.map} ${x},${y} 終わらない`); };
// 今の 印の つぎの 1つを する（どこで 切れても、ここから つづけられる）
export const NEXT = [
  [A.start, async (l) => { await all(l, MORN17D.map, S.x, S.y + 5); await on(l, S.x, S.y + 1); }],
  [A.bird, async (l) => { const c = l[0].s.char; if (c.flags[K.bird]) { await all(l, MORN17D.map, S.x, S.y + 5); await on(l, S.x, S.y + 1); } else { await all(l, HILL17D.map, H.x, H.y + 2); await talkTo(l[0], HILL17D.map, 'c17d_ship', 0, { bots: others(l) }); await quiet(l[0].world, l); } }],
  [K.pier, async (l) => { if (l[0].s.char.flags[A.port]) return; await all(l, 'sea', 22, 33); await on(l, 22, 35); }],
  [A.port, async (l) => { await all(l, 'sea', 23, 32); await talkTo(l[0], 'sea', 'wind_star', 0, { bots: others(l) }); await quiet(l[0].world, l); }],
  [A.wall, async (l) => { await all(l, 'sea', 23, 32); await talkTo(l[0], 'sea', 'wind_star', 0, { bots: others(l) }); await quiet(l[0].world, l); }],
  [K.cloth, async (l) => { await all(l, HILL17D.map, H.x, H.y + 8); await on(l, H.x, H.y + 3); }],
  [A.off, async (l) => { await all(l, HILL17D.map, H.x, H.y + 8); await talkTo(l[0], HILL17D.map, 'c18a_fuura_h', 0, { bots: others(l) }); await quiet(l[0].world, l); }],
  [A.through, async (l) => { if (l[0].s.map === M.drift) { await on(l, DP.stand.x, DP.stand.y + 1); return; } await all(l, HILL17D.map, H.x, H.y + 8); await talkTo(l[0], HILL17D.map, 'c18a_fuura_h', 0, { bots: others(l) }); await quiet(l[0].world, l); }],
  [K.voice, async (l) => { await all(l, M.drift, DP.callStand.x, DP.callStand.y); await on(l, DP.call.x + 8, DP.call.y); }],
  [K.gust, async (l) => { await all(l, M.w1, WP[0].arrive.x, WP[0].arrive.y); await on(l, WP[0].arrive.x, WP[0].first.y); }],
  [K.dish, async (l) => { await all(l, M.w2, WP[1].first.x - 2, WP[1].arrive.y); await on(l, WP[1].first.x, WP[1].arrive.y); }],
  [K.room, async (l) => { await all(l, M.w3, WP[2].arrive.x, WP[2].arrive.y); await on(l, WP[2].arrive.x, WP[2].first.y); }],
  [A.wreck, async (l, o) => { await all(l, M.w3, 22, 23); await on(l, WP[2].line.x + 2, WP[2].line.y, o); }],
  [K.sails, async (l) => { await all(l, M.w4, WP[3].arrive.x, WP[3].arrive.y); await on(l, WP[3].arrive.x, WP[3].first.y); }],
  [A.eater, async (l, o) => { await all(l, M.top, TP.back.x, 23); await on(l, TP.stand.x, TP.line.y, o); }],
  [A.act1, async (l) => { await all(l, M.top, TP.back.x, 23); await on(l, TP.stand.x, TP.line.y); }],
];
export const whole = async (l, o = {}) => {
  const c = l[0].s.char, w = l[0].world, t0 = w.now(), fought = []; for (const b of l) answers(b, YES);
  for (const [f, go] of NEXT) { if (c.flags[f]) continue; await go(l, { fought, ...o }); if (o.lose && !c.flags[f]) return { c, fought, stop: f }; assert.ok(c.flags[f], `${f} まで 行けない（${l[0].s.map}）`); obj(c); for (const b of l) assert.ok(!b.s.busy, f); }
  return { c, fought, sec: Math.round((w.now() - t0) / 1000) };
};
async function main(mode) {
  if (['one', 'two', 'late'].includes(mode)) WALK.on = !process.env.JUMP;
  if (mode === 'one') {
    const w = fixedWorld(18101), b = await person(w, 'ソラ'), r = await whole([b]); assert.deepEqual(r.fought, [C18A_BATTLE.ikari, C18A_BATTLE.funanomi]); for (const f of C18A_LINE) assert.ok(r.c.flags[f], f);
    for (const t of ['お客様が', 'まだ、途中、ですか', '……いい布だ', '出る風が、ありません', '丁寧に、もどされた', '行って、らっしゃい', '使うやつが、いるかも', 'おかえりなさい、ハギレ', 'だれかのだ', '明かりは、ついています', '布が、先に動いたよ', '止めててくれたんだ', 'だれも、鳴かなかった', '帰れないよ', '……ソラ。', 'スピカ。……ノクト。']) assert.ok(saw(b, t), t);
    for (const k of ['cut_nest', 'cut_map', 'cut_nade', 'cut_knot', 'cut_case', 'wall', 'maw', 'birds', 'cut_sew', 'cut_eyes', 'title']) assert.ok(used(b, 'pic18').some((q) => q[1] === k), k); const last = used(b, 'pic18').at(-1); assert.ok(!last[1], '絵を しまう');
    assert.equal(b.s.map, M.top); assert.equal(used(b, 'fuuraFly').length || 1, 1); print({ one: r.sec });
  }
  if (mode === 'two') {
    const w = fixedWorld(18102), a = await person(w, 'ソラ'), b = await person(w, 'ママ'); await joinParty(w, a, b); const r = await whole([a, b]); for (const t of ['……いい布だ', '行って、らっしゃい', 'だれも、鳴かなかった', '帰れないよ', 'ママ。']) assert.ok(saw(b, t), t); assert.ok(!b.s.char.flags[A.start], '印は リーダーに'); assert.equal(b.s.map, M.top); print({ two: r.sec });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(18150), a = await person(w0, 'ソラ'), list = record(a); await whole([a]); assert.ok(list.length >= 14, `${list.length}`); let seed = 18151;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); answers(b, YES); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); return b; };
    print({ saves: list.length, tries: await resume(list, make, NEXT.filter(([f]) => ![K.pier].includes(f)).map(([f, go]) => [f, (b) => go([b])])) });
  }
  if (mode === 'cut') {
    // 2人: 場面の いろいろな 所で リーダーが 切れる → 家族は 自由に → もどったら つづき
    const upto = (f) => NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).map(([k]) => k);
    for (const [fl, txt] of [[[], 'お客様が'], [[], 'はみ出しました'], [upto(A.start), 'まだ、途中'], [upto(A.start), '帆だ。'], [upto(K.pier), '丁寧に'], [upto(A.wall), '名前が、要りますね'], [upto(K.cloth), 'さびちゃ'], [upto(A.off), 'だれかのだ'], [upto(A.through), 'あっちへ行けば'], [upto(K.room), 'つながってる'], [upto(K.room), 'まさか、こいつ'], [upto(K.sails), '口だ。'], [upto(K.sails), 'だれも、鳴かなかった'], [upto(A.eater), '帰れないよ']]) {
      const w = fixedWorld(18116, { offline: false }); let a = await person(w, 'ソラ', fl); const b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, YES); answers(b, YES); const nx = NEXT.find(([f]) => !a.s.char.flags[f]); let hit = false; const orig = a.onMsg; a.onMsg = (m) => { orig(m); if (!hit && m.t === 'script' && JSON.stringify(m.steps).includes(txt)) { hit = true; cut(a); } };
      let k = NEXT.indexOf(nx); for (; k < NEXT.length && !hit; k++) { if (a.s.char.flags[NEXT[k][0]]) continue; try { await NEXT[k][1]([a, b], {}); } catch (e) { if (!hit) throw e; } } assert.ok(hit, txt);
      await until(w, [b], () => !b.s.busy, 3000); assert.ok(!b.s.busy, `${txt}: 家族は 自由に`); a = await back(a); answers(a, YES); await quiet(w, [a, b]); assert.ok(!a.s.busy);
      const r = await whole([a, b]); assert.ok(r.c.flags[A.act1], `${txt}: つづき`); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size, txt);
    }
    print({ cut: 1 });
  }
  if (mode === 'lose') {
    for (const id of Object.values(C18A_BATTLE)) { const w = fixedWorld(18120), b = await person(w, 'ソラ'); let n = 0; const r = await whole([b], { lose: (k) => k === id && n++ === 0 }); assert.equal(r.stop, id === C18A_BATTLE.ikari ? A.wreck : A.eater); assert.ok(!r.c.flags[r.stop]); obj(r.c); await quiet(w, [b]); const q = await whole([b]); assert.ok(q.c.flags[A.act1]); }
    print({ lose: 1 });
  }
  if (mode === 'stay') {
    // 戦いの 前の「準備をしてから」: 同じ 階で 少し 手前へ。何も へらない・印も かわらない・また 始められる
    for (const [f, map] of [[A.wreck, M.w3], [A.eater, M.top]]) {
      const w = fixedWorld(18125), i = NEXT.findIndex(([k]) => k === f), b = await person(w, 'ソラ', NEXT.slice(0, i).map(([k]) => k)), c = b.s.char, keep = () => JSON.stringify([c.flags, c.items, c.gold, c.equip]); answers(b, [['行く', 1], ['準備をしてから', 1]]);
      const line = f === A.wreck ? WP[2].line : TP.line; await all([b], map, line.x + (f === A.wreck ? 2 : TP.stand.x - line.x), line.y + 3); const before = keep(); await on([b], f === A.wreck ? line.x + 2 : TP.stand.x, line.y);
      assert.ok(used(b, 'choice').length || steps(b).some((q) => q[0] === 'choice'), f); assert.equal(b.s.map, map); assert.ok(b.s.y > line.y + 1); assert.equal(keep(), before); assert.ok(!b.s.busy); const r = await whole([b]); assert.ok(r.c.flags[A.act1]);
    }
    print({ stay: 1 });
  }
  if (mode === 'free') {
    // 布の 名前: 放って おいた・切れた 人は ハギレ。選んだ 人は その 名前
    const up = [A.start, K.bird, A.bird, K.pier, A.port, A.wall], names = (b) => steps(b).filter((q) => q[0] === 'say' && String(q[2]).startsWith('おかえりなさい、')).at(-1)?.[2], asked = (b) => b.msgs.some((m) => m.t === 'script' && m.steps.at(-1)?.[0] === 'choice' && JSON.stringify(m.steps.at(-1)).includes('ノクト二号'));
    const hold = (b) => { const f = b.onMsg; b.onMsg = (m) => { const n = b.queue.length; f(m); if (m.t === 'script' && JSON.stringify(m.steps.at(-1)).includes('ノクト二号')) b.queue.length = n; }; };
    for (const [how, want] of [['pick', 'ノクト二号'], ['leave', 'ハギレ'], ['cut', 'ハギレ']]) {
      const w = fixedWorld(18130, { offline: false }); let a = await person(w, 'ソラ', up); const b = await person(w, 'ママ'); await joinParty(w, a, b); answers(a, [['ノクト二号', 2], ['出発する', 1]]); answers(b, [['ノクト二号', 2]]); if (how !== 'pick') hold(a); const t0 = w.now(), go = NEXT.find(([f]) => f === K.cloth)[1];
      if (how === 'pick') await go([a, b]); else { await all([a, b], HILL17D.map, H.x, H.y + 8); a.send({ t: 'move', x: H.x + 0.5, y: H.y + 3.5, dir: 'up', moving: true, seq: a.s.posSeq }); assert.ok(await until(w, [a, b], () => asked(a))); if (how === 'cut') cut(a); if (how === 'cut') { await step(w, [b], 600); a = await back(a); answers(a, [['出発する', 1]]); } assert.ok(await until(w, [a, b], () => names(a), 20000), how); await quiet(w, [a, b]); }
      assert.equal(names(a), `おかえりなさい、${want}。`, how); if (how !== 'cut') assert.equal(names(b), names(a)); if (how === 'leave') assert.ok(w.now() - t0 >= 45000, `${w.now() - t0}`); if (how === 'pick') assert.ok(a.s.char.flags[K.nigo]); else assert.ok(!a.s.char.flags[K.nigo] && !a.s.char.flags[K.shikaku]);
    }
    print({ free: 1 });
  }
  if (mode === 'gust') {
    const w = fixedWorld(18140), a = await person(w, 'ソラ', NEXT.map(([f]) => f)), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); b.s.follow = true; const c = a.s.char, floor = [M.w1, M.w2, M.w3, M.w4], hurts = () => a.msgs.filter((m) => m.t === 'hurt' && m.trap === 'gust');
    const wait = async (lane, st) => { for (let i = 0; i < 900 && windAt(lane, w.now(), (f) => !!c.flags[f]) !== st; i++) await step(w, l); }, at = (q, p) => Math.floor(q.s.x) === p.x && Math.floor(q.s.y) === p.y;
    for (const [i, lanes] of WIND18A.entries()) for (const lane of lanes) {
      if (lane.on) c.flags[lane.on] = true; if (lane.off) delete c.flags[lane.off]; const [x, y] = [lane.x + 3, lane.y + 1]; await wait(lane, 0); for (const q of [b, a]) await place(q, floor[i], x, y); a.s.trapSafe = 0; c.hp = 999; const hp = c.hp, n = hurts().length;
      await wait(lane, 1); assert.equal(hurts().length, n, `${lane.id} 合図の 間は 当たらない`); await wait(lane, 2); for (let k = 0; k < 12 && hurts().length === n; k++) await step(w, l);
      assert.equal(hurts().length, n + 1, lane.id); assert.equal(hurts().at(-1).text, GUST_TEXT); assert.ok(c.hp < hp && c.hp > 0, 'HP'); assert.ok(at(a, lane.back), `${lane.id} ${a.s.x},${a.s.y}`); assert.ok(Math.hypot(b.s.x - a.s.x, b.s.y - a.s.y) < 4, '家族も'); await step(w, l, 60); assert.equal(hurts().length, n + 1, '足場では 当たらない'); assert.ok(!a.s.busy);
      if (lane.on || lane.off) { const m = c.flags[lane.on || '-']; if (lane.on) delete c.flags[lane.on]; else c.flags[lane.off] = true; for (const q of [b, a]) await place(q, floor[i], x, y); a.s.trapSafe = 0; await step(w, l, 260); assert.equal(hurts().length, n + 1, `${lane.id} 綱で 止まる ${m}`); }
    }
    // 場面の 間は 当たらない・綱を 引くと 帆が 動く
    await place(a, M.w1, WP[0].rope[0].x, WP[0].rope[0].y + 1); for (const f of ['c18a_rope1', K.rope]) delete c.flags[f]; const s = SAILS18A[0]; assert.ok(isBlocked(MAPS[M.w1], s.x, s.y, w.hasFlagFn(a.s))); await examine(a, WP[0].rope[0].x, WP[0].rope[0].y, { bots: [b] }); assert.ok(c.flags.c18a_rope1); assert.ok(!isBlocked(MAPS[M.w1], s.x, s.y, w.hasFlagFn(a.s))); await examine(a, WP[0].rope[0].x, WP[0].rope[0].y, { bots: [b] }); assert.ok(!c.flags.c18a_rope1, 'もう一度で もどる');
    print({ gust: hurts().length });
  }
  if (mode === 'side') {
    const w = fixedWorld(18160), b = await person(w, 'ソラ', NEXT.map(([f]) => f)), c = b.s.char, l = [b], go = async (id) => { runScript(w, b.s, id); assert.ok(await quiet(w, l), id); }, n0 = () => b.msgs.length; answers(b, [['綱を引く', 1], ['飛び込む', 1], ['休む', 0]]);
    const mapTouch = async (map, k) => { const from = n0(); await place(b, map, k.stand[0], k.stand[1]); await examine(b, k.x, k.y); await quiet(w, l); return steps(b, from).filter((q) => q[0] === 'say').map((q) => q[2]).join('/'); }, side = (map, x, y) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([p, q]) => [x + p, y + q]).find(([p, q]) => !isBlocked(MAPS[map], p, q, w.hasFlagFn(b.s)));
    // ドア: じゅん番に だけ 開く
    const door = (i) => { const p = DP.doors[i - 1]; return mapTouch(M.drift, { ...p, stand: side(M.drift, p.x, p.y) }); };
    assert.match(await door(3), /まだ、開かない/); assert.ok(!c.flags[K.d3]); for (let i = 1; i < 8; i++) { await door(i); assert.ok(c.flags[K[`d${i}`]], `ドア ${i}`); } assert.ok(c.flags[C18A_GIFT.glove]); assert.match(await door(7), /中から/); await door(6);
    // ぼうし 3つ → 持ち主へ → 風見
    for (let i = 1; i < 4; i++) { const p = DP.lost[i - 1]; assert.ok((await mapTouch(M.drift, { ...p, stand: side(M.drift, p.x, p.y) || [p.x, p.y + 1] })).length, `ぼうし ${i}`); assert.ok(c.flags[K[`hat${i}`]]); }
    for (const id of ['c12b_keeper', 'captain_port', 'c5_pipi', 'c5_pipi', 'c5_pipi']) await go(id); for (const k of ['back1', 'back2', 'back3', 'kite0']) assert.ok(c.flags[K[k]], k); assert.ok((await mapTouch(M.drift, { ...DP.kites, stand: side(M.drift, DP.kites.x, DP.kites.y) })).includes('ピピ')); assert.ok(c.flags[K.kite1]); await go('c5_pipi'); assert.ok(c.flags[K.kite2]);
    await mapTouch(M.drift, { ...DP.vane, stand: side(M.drift, DP.vane.x, DP.vane.y) }); assert.ok(c.flags[C18A_GIFT.mimi]); await go('c18a_x_vane');
    // 青い 帆の 船 → 旗の 子
    { const p = WP[0].blue; await mapTouch(M.w1, { ...p, stand: side(M.w1, p.x, p.y) }); assert.ok(c.flags[K.blue]); await go('c18a_hata'); assert.ok(c.flags[K.told]); await go('c18a_hata'); }
    for (let k = 0; k < 4; k++) await go('c18a_x_haruka'); assert.ok(c.flags[C18A_GIFT.hane]); await go('c18a_x_haruka');
    // 調べる 所・人: ぜんぶ となりに 立てて、何か 言う。3回 続けても だいじょうぶ
    let t = 0; for (const map of Object.values(M)) { const m = MAPS[map], has = w.hasFlagFn(b.s); for (const q of [...m.actions, ...m.npcs]) { const x = Math.floor(q.x), y = Math.floor(q.y); if (!isBlocked(m, x, y, has) || side(map, x, y)) t++; else if (!m.actions.some((e) => e.script === q.script && side(map, e.x, e.y))) assert.fail(`${map} ${q.script} に 届かない`); for (let k = 0; k < 3; k++) { const f = n0(); await go(q.script); if (!k && !/_(hat\d|kites)$/.test(q.script)) assert.ok(steps(b, f).some((e) => e[0] === 'say' || e[0] === 'choice'), q.script); } } }
    const got = [...(c.items || []).map((e) => [e.id, e.n || 1]), ...(c.gear || []).map((g) => [g.id || g, 1])].filter(([k]) => /^c18af_/.test(k)); assert.deepEqual(got.map(([k, n]) => `${k}${n}`).sort(), ['c18af_glove1', 'c18af_hane1', 'c18af_mimi1']);
    for (const id of ['c15a_orca', 'c15a_chizu', 'c16a_doko', 'c17d_keeper', 'harbor_master', 'old_sailor', 'port_kid', 'c5_sorane', 'c18a_bento', 'c18a_kasa', 'c18a_robo', 'c18a_orca_h', 'c18a_buddy_h', 'c18a_x_nest', 'c18a_x_garden', 'c18a_x_drum', 'c18a_x_chart', 'c18a_x_tools', 'c18a_x_post', 'c18a_x_board', 'c18a_x_cups', 'c18a_x_fish', 'c17d_ship', 'wind_altar']) { const f = n0(); await go(id); assert.ok(steps(b, f).length, id); }
    print({ side: t });
  }
  if (mode === 'coat') {
    // 宝箱: 表の とおりの 物が 出る（装備は 入れない。data/chest-swap.js が かえた 箱が ない）
    { const w = fixedWorld(18170), b = await person(w, 'ソラ', NEXT.map(([f]) => f)), c = b.s.char, seen = []; for (const map of Object.values(M)) for (const q of MAPS[map].chests || []) { assert.ok(!q.was, `${map} ${q.id}: ${q.was} が かわって いる`); const want = C18A_CHESTS[q.id], n = b.msgs.length, gold = c.gold, own = () => (c.items || []).filter((e) => e.id === want.item).reduce((s, e) => s + (e.n || 1), 0), had = own(); b.s.map = map; w.openChest(b.s, q); assert.ok(await quiet(w, [b])); if (want.gold) assert.equal(c.gold - gold, want.gold, q.id); else { assert.equal(own() - had, want.n, q.id); assert.ok(saw(b, ITEMS[want.item].name, n), q.id); } seen.push(q.id); } assert.deepEqual(seen.sort(), Object.keys(C18A_CHESTS).sort()); }
    // コート: 帰って 来てから。いっしょの 家族 みんなに 1人 1つ・いなかった 人・切れた 人は 後で・二重に ならない
    const COAT = 'c18af_coat', far = NEXT.map(([f]) => f), many = (q) => [...(q.s.char.items || []).map((e) => [e.id, e.n || 1]), ...(q.s.char.gear || []).map((g) => [g.id || g, 1])].filter(([k]) => k === COAT).reduce((s, [, n]) => s + n, 0), is = (l, ...n) => l.forEach((q, i) => { assert.equal(many(q), n[i], q.name); assert.equal(!!q.s.char.flags[C18A_GIFT.coat], !!n[i], q.name); });
    const orca = async (q, l) => { const n = q.msgs.length; runScript(q.world, q.s, 'c18a_orca_h'); assert.ok(await quiet(q.world, l)); return n; }, hill = async (q, l) => place(q, HILL17D.map, H.x - 2, H.y + 1, 'up', { bots: l.filter((e) => e !== q) });
    const again = async (w, a, b) => { if (!partyOf(w, b.s)?.members.includes(a.s.id)) await joinParty(w, a, b); }; // 切れた あと、また いっしょに
    { const w = fixedWorld(18171), b = await person(w, 'ソラ', far.slice(0, far.indexOf(A.through))); await hill(b, [b]); await orca(b, [b]); is([b], 0); b.s.char.flags[A.through] = true; const n = await orca(b, [b]); assert.ok(saw(b, '……帰ったか。', n) && saw(b, 'すそは、見るな', n) && saw(b, '帆布のコート', n)); is([b], 1); for (let k = 0; k < 3; k++) { const m = await orca(b, [b]); assert.ok(!saw(b, '余った', m)); } is([b], 1); }
    { const w = fixedWorld(18172), a = await person(w, 'ソラ', far), b = await person(w, 'ママ'), c = await person(w, 'パパ'), old = await person(w, 'ユキ'), l = [a, b, c, old]; for (const q of l.slice(1)) await joinParty(w, a, q); for (const q of [a, b, old]) await hill(q, l); await place(c, 'sea', 22, 33, 'up', { bots: [a, b, old] }); old.conn.web = true; old.conn.maps = 17; const n = b.msgs.length; await orca(a, l); is(l, 1, 1, 0, 0); assert.ok(b.msgs.slice(n).some((m) => m.t === 'toast' && /帆布のコート/.test(m.text))); assert.ok(!b.s.busy); await orca(b, l); await orca(a, l); is(l, 1, 1, 0, 0); old.conn.maps = 99; await hill(c, l); await orca(c, l); is(l, 1, 1, 1, 1); for (const q of l) await orca(q, l); is(l, 1, 1, 1, 1); }
    // 2人が 同時に 話す・文の とちゅうで 切れる（どの 所でも、もどって もう一度 話せば ちょうど 1つ）
    { const w = fixedWorld(18173), a = await person(w, 'ソラ', far), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); for (const q of l) await hill(q, l); runScript(w, a.s, 'c18a_orca_h'); runScript(w, b.s, 'c18a_orca_h'); assert.ok(await quiet(w, l)); is(l, 1, 1); }
    for (const k of [0, 1, 2, 4, 8, 20]) for (const who of [0, 1]) { const w = fixedWorld(18174), a = await person(w, 'ソラ', far), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); for (const q of l) await hill(q, l); runScript(w, a.s, 'c18a_orca_h'); for (let i = 0; i < k; i++) await step(w, l); cut(l[who]); for (let i = 0; i < 40; i++) await step(w, [l[1 - who]]); l[who] = await back(l[who]); assert.ok(await quiet(w, l)); await again(w, ...l); assert.ok(l.every((q) => many(q) < 2)); for (const q of l) { await orca(q, l); await orca(q, l); } is(l, 1, 1); }
    { const w = fixedWorld(18175), a = await person(w, 'ソラ', far), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); for (const q of l) await hill(q, l); cut(b); for (let i = 0; i < 5; i++) await step(w, [a]); await orca(a, [a]); is([a], 1); const b2 = await back(b); await quiet(w, [a, b2]); await again(w, a, b2); is([a, b2], 1, 0); await orca(b2, [a, b2]); is([a, b2], 1, 1); }
    print({ coat: 1 });
  }
  if (mode === 'old') {
    // 前の 版の 画面（maps 17）: 新しい 場面は 始まらない・知らせが 出る・ただいま号と 祭壇の 前からの 用事は 使える。いっしょの 新しい 画面の 人だけ 見る
    const older = (b) => { b.conn.web = true; b.conn.maps = 17; }, newOp = (b, n) => steps(b, n).some((q) => ['pic18', 'voice18', 'choiceFree'].includes(q[0]) || /c18/.test(JSON.stringify(q))), told = (b, n) => b.msgs.slice(n).some((m) => m.t === 'toast' && /画面を開き直して/.test(m.text)), upto = (f) => NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).map(([k]) => k);
    for (const [f, id, map, x, y] of [[A.start, 'c17d_ship', HILL17D.map, H.x, H.y + 2], [A.wall, 'c17d_ship', HILL17D.map, H.x, H.y + 2], [A.bird, 'wind_altar', 'sea', 23, 32], [A.port, 'wind_altar', 'sea', 23, 32]]) {
      const w = fixedWorld(18180), b = await person(w, 'ソラ', upto(f)), flags = () => JSON.stringify(Object.keys(b.s.char.flags).filter((k) => /^c18/.test(k))); older(b); answers(b, YES); await place(b, map, x, y); const n = b.msgs.length, was = flags(); runScript(w, b.s, id); assert.ok(await quiet(w, [b]), id); assert.ok(told(b, n), `${f} ${id} 知らせ`); assert.ok(!newOp(b, n), `${f} ${id} 新しい 段`); assert.equal(flags(), was); assert.ok(!b.s.busy);
      // 家族の 画面だけ 古い: リーダーは 見る。古い 人には 何も とどかない・止まらない
      const w2 = fixedWorld(18181), a = await person(w2, 'ソラ', upto(f)), c = await person(w2, 'ママ'); await joinParty(w2, a, c); older(c); answers(a, YES); await place(c, map, x, y + 1, 'up', { bots: [a] }); await place(a, map, x, y, 'up', { bots: [c] }); const k = c.msgs.length; runScript(w2, a.s, id); assert.ok(await quiet(w2, [a, c])); assert.ok(newOp(a, 0)); assert.ok(!newOp(c, k), `${f} ${id} 家族`); assert.ok(!c.s.busy);
    }
    print({ old: 1 });
  }
  if (mode === 'night') {
    // 桟橋の 旗の 番: 昼は 子ども・夜は 母（家族 みんな 同じ）。夜でも 子どもの 話が 進む・朝に なる 瞬間に 話しても 止まらない
    const w = fixedWorld(18185), a = await person(w, 'ソラ', NEXT.map(([f]) => f)), b = await person(w, 'ママ'), l = [a, b], c = a.s.char; await joinParty(w, a, b); b.s.char.timeShift = DAY_MS / 3; const HATA = ['c18a_hata', 'c18a_haha', 'c18a_hata_n'], at = (frac) => { c.timeShift = (((frac * DAY_MS - w.now()) % DAY_MS) + DAY_MS) % DAY_MS; assert.ok(Math.abs(dayFrac(w.now(), c.timeShift) - frac) < 0.001); };
    const here = (q) => HATA.filter((id) => condOk(MAPS.sea.npcById[id].show, w.hasFlagFn(q.s))), both = (want, how) => { for (const q of l) assert.deepEqual(here(q), want, `${how} ${q.name}`); }, talk = async (q, id) => { const n = q.msgs.length; q.send({ t: 'interact', kind: 'npc', id }); assert.ok(await quiet(w, l), id); return steps(q, n).filter((e) => e[0] === 'say').map((e) => e[2]).join('/'); };
    for (const [q, o] of [[a, b], [b, a]]) await place(q, 'sea', q === a ? 22 : 23, 44, 'down', { bots: [o] });
    for (const f of [0.02, 0.3, 0.65, 0.96]) { at(f); both(['c18a_hata'], `昼 ${f}`); } at(0.8); both(['c18a_haha'], '夜');
    for (const re of [/昼は、あの子/, /振り方は/, /暗い海にも/, /暗い海にも/]) assert.match(await talk(a, 'c18a_haha'), re); assert.match(await talk(b, 'c18a_haha'), /昼は、あの子/); assert.equal(await talk(a, 'c18a_hata'), '', '夜は いない');
    c.flags[K.blue] = true; both(['c18a_haha', 'c18a_hata_n'], '見た 後の 夜'); assert.match(await talk(a, 'c18a_hata_n'), /四人乗りだ/); assert.ok(c.flags[K.told]); both(['c18a_haha'], '話した 後');
    // 朝に なる 瞬間: 場面の とちゅうで 朝に なっても 終わりまで・消えた 人に 話しても 何も 起きない だけ
    delete c.flags[K.told]; at(0.9499); a.send({ t: 'interact', kind: 'npc', id: 'c18a_hata_n' }); assert.ok(a.s.busy); at(0.951); both(['c18a_hata'], '朝'); assert.ok(await quiet(w, l)); assert.ok(c.flags[K.told] && !a.s.busy && !b.s.busy); assert.equal(await talk(a, 'c18a_haha'), ''); assert.ok(!a.s.busy); assert.match(await talk(a, 'c18a_hata'), /おれの番/);
    print({ night: 1 });
  }
  if (mode === 'miss') {
    // リーダーが 見ないで 進まない: 出発は リーダーが 来てから。見ないで 終わった 場面は、後で 話だけ 見られる
    const upto = (f) => NEXT.slice(0, NEXT.findIndex(([k]) => k === f) + 1).map(([k]) => k), ids = Object.keys(LATER).filter((id) => id.startsWith('c18a_')); assert.ok(ids.length >= 7);
    { const w = fixedWorld(18190), a = await person(w, 'ソラ', upto(K.cloth)), b = await person(w, 'ママ'); await joinParty(w, a, b); answers(b, [['来ていない家族', 1], ['出発する', 0]]); await place(a, 'overworld', 28, 90, 'up', { bots: [b] }); await place(b, HILL17D.map, H.x, H.y + 8, 'up', { bots: [a] });
      for (const id of ['c18a_fuura_h', 'c17d_ship']) { await talkTo(b, HILL17D.map, id, 0, { bots: [a] }); await quiet(w, [a, b]); assert.ok(!a.s.char.flags[A.off], `${id} 出発しない`); assert.ok(!b.s.busy); } }
    for (const id of ids) {
      const w = fixedWorld(18191), b = await person(w, 'ソラ', NEXT.map(([f]) => f)), l = laterSteps(w, b.s, id), t = JSON.stringify(l); assert.ok(l.filter((q) => q[0] === 'say').length >= 4, `${id} 話 ${l.length}`); assert.ok(!/\["(flag|unflag|item|gold|battle|exp|call|clock)"/.test(t), id);
    }
    for (const id of ['c18a_bird_event', 'c18a_plan_event', 'c18a_wall_event']) {
      const w = fixedWorld(18192), b = await person(w, 'ソラ', [...NEXT.map(([f]) => f), K.nigo, lateFlag(id)]), keep = () => JSON.stringify([Object.keys(b.s.char.flags).filter((f) => !f.startsWith('late_')).sort(), b.s.char.items, b.s.char.gold]), was = keep(); answers(b, [['家族が先に見た', 0]]); await place(b, HILL17D.map, H.x, H.y + 8);
      assert.ok(await until(w, [b], () => b.s.busy, 40), `${id} 聞く`); assert.ok(await quiet(w, [b]), id); assert.equal(b.s.map, HILL17D.map); assert.ok(!b.s.char.flags[lateFlag(id)]); assert.equal(keep(), was, id); if (id === 'c18a_plan_event') assert.ok(saw(b, 'おかえりなさい、ノクト二号'));
    }
    print({ miss: ids.length });
  }
  if (mode === 'after') {
    const { warpWorld, enterMap, useWarp } = await import('../tools/warp-table.mjs'), ctx = await warpWorld(), { c } = ctx; for (const f of [...BEFORE, ...NEXT.map(([k]) => k)]) c.flags[f] = true;
    for (const id of Object.values(M)) { for (const how of ['ルーラ', '羽']) { enterMap(ctx, id); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); } for (const rec of [true, false]) for (const how of ['リレミト', '糸']) { enterMap(ctx, id, rec); const r = useWarp(ctx, how); assert.ok(r.ok && r.to?.[3], `${id} ${how} ${r.text}`); assert.ok([HILL17D.map, M.drift].includes(r.to[0]), `${id} ${how} → ${r.to}`); if (id === M.drift) assert.equal(r.to[0], HILL17D.map); } }
    // 丘の フウラから、また 行ける
    const w = fixedWorld(18170), b = await person(w, 'ソラ', NEXT.map(([f]) => f)); for (const n of [0, 1]) { answers(b, [['嵐の内へ行く', n]]); await place(b, HILL17D.map, H.x, H.y + 8); await talkTo(b, HILL17D.map, 'c18a_fuura_h', n); await quiet(w, [b]); assert.equal(b.s.map, M.drift, String(n)); assert.equal(b.s.char.objective, objective18a((f) => !!b.s.char.flags[f])); }
    // 船の山で やめて、もどったら 同じ 所
    for (const [id, x, y] of [[M.drift, DP.callStand.x, DP.callStand.y], [M.w2, WP[1].arrive.x, WP[1].arrive.y], [M.top, TP.back.x, 24]]) { const w2 = fixedWorld(18171, { offline: false }), q = await person(w2, 'ソラ', NEXT.map(([f]) => f)); await place(q, id, x, y); await step(w2, [q], 200); w2.disconnect(q.s, q.conn); await step(w2, [], 6000); assert.ok(!w2.sessions.size); const n = await back(q); await quiet(w2, [n]); assert.equal(n.s.map, id); }
    print({ after: 1 });
  }
}
if (process.argv[1].endsWith('c18a-play.mjs')) {
  await main(process.argv[2] || 'one');
  if (WALK.on && process.argv[2] !== 'late') walked18(['overworld → c15a_beach', 'c15a_beach → c16a_valley', 'c15a_beach → sea', 'sea → c16a_valley'], [M.drift, M.w1, M.w2, M.w3, M.w4, M.top]); process.exit(0); // 嵐の 外は ルーラと フウラで 行く
}
