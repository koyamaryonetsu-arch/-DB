// 第5部 第3章 第4幕を 幕を 開けた 形で 通す（node --import ./test/c17d-open-hook.mjs test/c17d-play.mjs [one|two|three|cuts|cut|lose|goal|after]。test/c17d-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
import { C18A_OBJ } from '../public/js/shared/data/c18a-objective.js'; // 第6部が 開いて いれば、朝の あとの 目標は 第6部への 案内
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { record, resume } from './c17-cuts.mjs';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE } from '../public/js/shared/maps/c16d-flags.js';
import { C17A_LINE } from '../public/js/shared/maps/c17a-flags.js';
import { C17B_LINE } from '../public/js/shared/maps/c17b-flags.js';
import { C17C, C17C_LINE, C17C_MAP } from '../public/js/shared/maps/c17c-flags.js';
import { SHORE17 } from '../public/js/shared/maps/c17c-names.js';
import { BACK_POS17C } from '../public/js/shared/maps/c17c-rows.js';
import { C17D, C17D_LINE, C17D_MAP, C17D_BATTLE } from '../public/js/shared/maps/c17d-flags.js';
import { C17D_MARK, C17D_GIFT, HILL17D, MORN17D } from '../public/js/shared/maps/c17d-names.js';
import { DECK_POS17D as D } from '../public/js/shared/maps/c17d-rows.js';
import { C17C_OBJ, objective17c } from '../public/js/shared/data/c17c-objective.js';
import { C17D_OBJ, objective17d } from '../public/js/shared/data/c17d-objective.js';
import { useLand } from '../public/js/shared/land-names.js';
import { buddyAt } from '../public/js/shared/world/c15a-steps.js';

const BOSS = C17D_BATTLE.zero, DECK = C17D_MAP.deck, BEFORE = [...C15D_LINE, ...C16A_LINE, ...C16B_LINE, ...C16C_LINE, ...C16D_LINE, ...C17A_LINE, ...C17B_LINE, ...C17C_LINE];
const upto = (f) => [...C17D_LINE.slice(0, C17D_LINE.indexOf(f) + 1)], print = (o) => console.log(JSON.stringify({ ok: true, ...o }));
const land = (w) => { const n = (t) => ({ n: t, by: 'ソラ', t: 1, ch: 0 }); w.data.names = { ...(w.data.names || {}), keeper: n('もこけ'), beach: n('大足の海岸'), camp: n('ぽかぽか村'), river: n('さらさら川'), hill1: n('朝日の丘'), cave: n('ぐるぐる洞窟'), valley1: n('夏と冬の谷'), mt_red: n('ほかほか山'), mt_blue: n('すやすや山') }; };
const person = async (w, name, flags = []) => { const q = await player15(w, name, 'c15_act2', [...BEFORE, ...flags]); q.bot.s.repelUntil = w.now() + 1e9; land(w); q.bot.s.char.objective = objective17d((k) => !!q.bot.s.char.flags[k]); return q.bot; };
const steps = (b, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps), saw = (b, txt, from) => steps(b, from).some((q) => q[0] === 'say' && String(q[2]).includes(txt)), used = (b, op) => steps(b).some((q) => q[0] === op);
const obj = (c) => assert.equal(c.objective, objective17d((k) => !!c.flags[k]));
const until = async (w, bots, ok, max = 9000) => { for (let k = 0; k < max; k++) { if (ok()) return true; await step(w, bots); } return false; };
const cut = (b) => { b.queue = []; b.world.disconnect(b.s, b.conn); }, back = async (b) => { const n = new Bot(b.world, b.name); n.landText = b.landText; await n.login(); n.send({ t: 'play', id: b.s.char.id }); n.s.repelUntil = 1e15; return n; };
const beside = (b, map, [x, y]) => [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, c]) => [x + a, y + c]).find(([a, c]) => !isBlocked(MAPS[map], a, c, b.world.hasFlagFn(b.s)));
const toDeck = async (bots, opts = {}) => { for (const [i, b] of bots.entries()) await place(b, DECK, 14 + i, 27, 'up', { bots: bots.filter((q) => q !== b) }); await stepOn(bots[0], 14, 25, { bots: bots.slice(1), ...opts }); assert.ok(await quiet(bots[0].world, bots), '甲板 静かに なる'); };
const toCamp = async (bots) => { const [b, ...o] = bots, { x, y } = MORN17D.stand; for (const q of bots) await place(q, MORN17D.map, x, y + 9, 'up', { bots: bots.filter((e) => e !== q) }); await place(b, MORN17D.map, x, y + 1, 'up', { bots: o }); await stepOn(b, x, y, { bots: o }); assert.ok(await quiet(b.world, bots)); };
export const whole = async (bots) => {
  const w = bots[0].world, c = bots[0].s.char, t0 = w.now(), fought = []; if (bots[0].s.map === DECK) { await toDeck(bots, { fought }); return { sec: Math.round((w.now() - t0) / 1000), fought, c }; } /* 第3幕の 題から つづけて 来た 時 */ await place(bots[0], C17C_MAP.back, BACK_POS17C.stand.x, BACK_POS17C.top.y + 3, 'up', { bots: bots.slice(1) }); const p = beside(bots[0], C17C_MAP.back, [Math.floor(bots[0].s.x), Math.floor(bots[0].s.y)]);
  await stepOn(bots[0], ...p, { bots: bots.slice(1) }); await quiet(w, bots); assert.equal(bots[0].s.map, DECK, '背中の 上から 甲板へ'); assert.ok(saw(bots[0], 'お足元の星に')); assert.ok(!c.flags[C17D.start], 'はじめは 歩ける'); obj(c);
  await toDeck(bots, { fought }); return { sec: Math.round((w.now() - t0) / 1000), fought, c };
};

export { toDeck, toCamp, person, upto };
async function main(mode) {
  if (mode === 'one') {
    const w = fixedWorld(17401), b = await person(w, 'ソラ'); b.landText = 'テストの大地'; b.s.char.c15pal = b.s.charId; const r = await whole([b]), c = r.c; assert.deepEqual(r.fought, [BOSS]);
    for (const f of C17D_LINE) assert.ok(c.flags[f], f); assert.equal(w.data.names.land.n, 'テストの大地'); assert.equal(w.data.names.land.by, 'ソラ'); assert.equal(c.objective, PART6_C18A_OPEN ? C18A_OBJ.go : C17D_OBJ.walk);
    for (const t of ['…お鼻だけ！', '0番です', '呼ばれて、しまいます', '名前は、\nあるのですか', '呼ばれると、いいですよ', '立派なよごれが', '…ただいま。', '「おかえり！」', 'くしゅん', 'すとんと座った', 'おうち、確認', '一番上が', '…お返事だ', '…朝ですか', 'おはようございます', '声は、そのままか', '…今、完成しました', 'ごはんだよー', '……10番。']) assert.ok(saw(b, t), t);
    for (const k of ['names17', 'skyName', 'title17']) assert.ok(used(b, k), k); const t = steps(b).find((q) => q[0] === 'title17')[1]; assert.equal(t.to, 'テストの大地'); assert.equal(b.s.map, MORN17D.map); assert.ok(!b.s.busy); assert.equal(buddyAt(w, b.s) > 0, true, '相棒が もどった'); print({ sec: r.sec });
  }
  if (mode === 'two' || mode === 'three') {
    const w = fixedWorld(17402), a = await person(w, 'ソラ'), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); if (mode === 'three') { const c = await person(w, 'パパ'); await joinParty(w, a, c); l.push(c); }
    a.landText = 'ソラの大地'; b.landText = 'ママの大陸'; if (l[2]) l[2].landText = 'ママの大陸'; a.landPick = 1; a.s.char.c15pal = b.s.charId; const r = await whole(l); assert.equal(w.data.names.land.n, 'ママの大陸'); assert.equal(w.data.names.land.by, 'ママ'); assert.equal(w.data.names.land.alt?.n, 'ソラの大地');
    assert.ok(saw(b, 'ママの足元で'), '足もとは c15pal の 人'); assert.ok(!b.s.char.flags[C17D.start], '印は リーダーに'); assert.ok(b.msgs.some((m) => m.t === 'together' && m.text === 'おかえり！' && m.by === 'ソラ') && a.msgs.some((m) => m.t === 'together' && m.by === 'ママ'), '声'); const t = steps(b).find((q) => q[0] === 'title17')[1]; assert.equal(t.names.length, l.length); print({ sec: r.sec, names: t.names });
  }
  if (mode === 'wait') {
    // みんなの 1歩: 画面を 閉じた 人・切れた 人は 待たない／答えない 人は、はじめた 人の あと 時間で／はじめた 人が 切れたら もどって つづき／もう 名前が ある 時は 聞かない
    const go = async (seed, f, names) => { const w = fixedWorld(seed, { offline: false }), a = await person(w, 'ソラ', upto(C17D.home)), b = await person(w, 'ママ'); await joinParty(w, a, b); if (names) { w.data.names = { ...w.data.names, land: names }; useLand({ names: w.data.names }); } a.landText = 'ソラの大地'; b.landText = 'ママの大陸'; for (const [i, q] of [a, b].entries()) await place(q, DECK, 14 + i, 30, 'up', { bots: [a, b].filter((e) => e !== q) }); await f(w, a, b); return w; };
    const asks = (q) => q.msgs.some((m) => m.t === 'script' && m.steps.at(-1)?.[0] === 'together' && m.steps.at(-1)[1].kind === 'land'), start = async (w, a, b) => { a.send({ t: 'move', x: 14.5, y: 29.5, dir: 'up', moving: true, seq: a.s.posSeq }); assert.ok(await until(w, [a, b], () => asks(a) && asks(b)), '名前の 窓'); };
    let w = await go(17410, async (w2, a, b) => { await start(w2, a, b); cut(b); assert.ok(await until(w2, [a], () => a.s.char.flags[C17D.land], 4000), '切れた 人は 待たない'); }); assert.equal(w.data.names.land.n, 'ソラの大地');
    w = await go(17411, async (w2, a, b) => { await start(w2, a, b); b.queue = []; const q = b.onMsg.bind(b); b.onMsg = (m) => { const n = b.queue.length; q(m); if (m.t === 'script' && m.steps.at(-1)?.[0] === 'together') b.queue.length = n; }; const t0 = w2.now(); assert.ok(await until(w2, [a, b], () => a.s.char.flags[C17D.land], 60000), '答えない 人は 時間で'); assert.ok(w2.now() - t0 >= 180000, `${w2.now() - t0}`); }); assert.equal(w.data.names.land.n, 'ソラの大地');
    w = await go(17412, async (w2, a, b) => { await start(w2, a, b); cut(a); assert.ok(await until(w2, [b], () => !b.s.busy, 3000), '家族は 自由に'); const n = await back(a); await quiet(w2, [n, b]); if (!n.s.char.flags[C17D.land]) { await place(n, DECK, 14, 30); await stepOn(n, 14, 29, { bots: [b] }); await quiet(w2, [n, b]); } assert.ok(n.s.char.flags[C17D.land]); assert.ok(!w2.runs.size); }); assert.ok(w.data.names.land.n);
    w = await go(17413, async (w2, a, b) => { await stepOn(a, 14, 29, { bots: [b] }); await quiet(w2, [a, b]); assert.ok(a.s.char.flags[C17D.land]); assert.ok(!asks(a) && !asks(b), '聞かない'); assert.ok(steps(a).some((q) => q[0] === 'skyName' && q[1] === '前からの大地' && q[2] === 'ババ')); }, { n: '前からの大地', by: 'ババ', t: 1, ch: 0 }); assert.equal(w.data.names.land.n, '前からの大地');
    print({ wait: 1 });
  }
  if (mode === 'cuts') {
    const w0 = fixedWorld(17450), a = await person(w0, 'ソラ'), list = record(a); await whole([a]); assert.ok(list.length >= 9, `${list.length}`); let seed = 17451;
    const make = async (q) => { const w = fixedWorld(seed++), b = await person(w, 'ソラ', q.flags); await place(b, q.map, Math.floor(q.x), Math.floor(q.y)); return b; };
    const on = async (b) => { if (b.s.map === DECK) await toDeck([b]); else if (b.s.char.flags[C17D.land]) await toCamp([b]); else { answers(b, [['乗れ」の形', 0]]); await talkTo(b, SHORE17.map, 'c17d_neck'); await quiet(b.world, [b]); if (!b.s.char.flags[C17D.start]) await toDeck([b]); } };
    print({ saves: list.length, tries: await resume(list, make, C17D_LINE.map((f) => [f, on])) });
  }
  if (mode === 'cut') {
    // 2人: 場面の いろいろな 所で リーダーが 切れる → 家族は 自由に → もどったら つづき
    for (const [fl, txt] of [[[], 'お鼻だけ'], [[], '呼ばれて、しまいます'], [upto(C17D.calm), 'あるのですか'], [upto(C17D.names), '立派なよごれ'], [upto(C17D.moss), 'ただいま号'], [upto(C17D.moss), 'おうち、確認'], [upto(C17D.home), '一番上が'], [upto(C17D.home), 'ドン、ドコ'], [upto(C17D.land), '…朝ですか'], [upto(C17D.clear), 'またか'], [upto(C17D.clear), 'ごはんだよー']]) {
      const w = fixedWorld(17416, { offline: false }); let a = await person(w, 'ソラ', fl); const b = await person(w, 'ママ'); await joinParty(w, a, b); a.landText = 'ソラの大地'; b.landText = 'ママの大陸';
      for (const [i, q] of [a, b].entries()) await place(q, DECK, 14 + i, 27, 'up', { bots: [a, b].filter((e) => e !== q) }); a.send({ t: 'move', x: 14.5, y: 25.5, dir: 'up', moving: true, seq: a.s.posSeq }); assert.ok(await until(w, [a, b], () => saw(a, txt)), txt); cut(a);
      await until(w, [b], () => !b.s.busy, 1500); assert.ok(!b.s.busy, `${txt}: 家族は 自由に`); a = await back(a); await quiet(w, [a, b]);
      if (!a.s.char.flags[C17D.morning]) { if (a.s.char.flags[C17D.land]) await toCamp([a, b]); else await toDeck([a, b]); }
      assert.ok(a.s.char.flags[C17D.morning], `${txt}: つづき`); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size, txt); obj(a.s.char);
    }
    print({ cut: 1 });
  }
  if (mode === 'lose') {
    const w = fixedWorld(17420), b = await person(w, 'ソラ'), c = b.s.char; let n = 0; await toDeck([b], { lose: (k) => k === BOSS && n++ === 0 }); assert.ok(c.flags[C17D.start] && !c.flags[C17D.calm], '負けた'); assert.equal(c.objective, C17D_OBJ.zero);
    const from = b.msgs.length; answers(b, [['乗れ」の形', 0]]); if (b.s.map === DECK) await toDeck([b]); else { await talkTo(b, SHORE17.map, 'c17d_neck'); await quiet(w, [b]); } assert.ok(saw(b, '何回でも、名乗ってやる', from)); assert.ok(c.flags[C17D.morning]); print({ lose: 1 });
  }
  if (mode === 'goal') {
    const { repairObjective } = await import('../public/js/shared/data/progress.js'), w = fixedWorld(17440), b = await person(w, 'ソラ'), c = b.s.char; c.objective = C17C_OBJ.act3; assert.ok(repairObjective(c)); assert.equal(c.objective, C17D_OBJ.wake);
    for (let i = 0; i <= C17D_LINE.length; i++) { const has = (f) => BEFORE.includes(f) || C17D_LINE.slice(0, i).includes(f); assert.equal(objective17c(has), objective17d(has)); c.objective = ''; Object.assign(c.flags, Object.fromEntries(C17D_LINE.slice(0, i).map((f) => [f, true]))); repairObjective(c); assert.equal(c.objective, objective17d(has)); }
    assert.ok(!Object.values(C17D_OBJ).some((t) => t.includes('続き'))); print({ goal: 1 });
  }
  if (mode === 'after') {
    // 物語の あと: 船の 甲板へ 上がる・下りる・みんなの ひとこと・見た目の 品は 1回だけ・地上へ 下りて また 登れる
    const w = fixedWorld(17430), b = await person(w, 'ソラ', C17D_LINE), c = b.s.char; w.data.names.land = { n: 'テストの大地', by: 'ソラ', t: 1, ch: 0 }; answers(b, [['船の戸', 0], ['下りる？', 1], ['星の間に', 0]]);
    await talkTo(b, HILL17D.map, 'c17d_ship'); await quiet(w, [b]); assert.equal(b.s.map, C17D_MAP.ship); assert.ok(saw(b, 'おかえりなさい、ソラ')); for (const n of MAPS[C17D_MAP.ship].npcs) { await talkTo(b, C17D_MAP.ship, n.id); await quiet(w, [b]); }
    await place(b, C17D_MAP.ship, D.arrive.x, D.arrive.y); await stepOn(b, D.arrive.x, D.arrive.y + 1); await quiet(w, [b]); assert.equal(b.s.map, HILL17D.map);
    for (const [map, id] of [['c17a_iron', 'c17d_tags'], ...['c17d_keeper', 'c17d_keeper', 'c17d_keeper', 'c17d_keeper', 'c17d_cap', 'c17d_uki', 'c17d_omo', 'c17d_ree', 'c17d_tik', 'c17d_tsuma'].map((k) => [MORN17D.map, k])]) { await talkTo(b, map, id); await quiet(w, [b]); assert.ok(!b.s.busy, id); }
    const { runScript } = await import('../public/js/shared/world/scripts.js'); for (let k = 0; k < 2; k++) for (const id of ['c17a_x_pika', 'c17b_x_kazo', 'c17b_x_up']) { runScript(w, b.s, id); await quiet(w, [b]); }
    for (const f of Object.values(C17D_GIFT)) assert.ok(c.flags[f], f); const got = Object.entries({ ...c.bag }).concat((c.items || []).map((e) => [e.id, e.n || 1]), (c.gear || []).map((g) => [g.id || g, 1])).filter(([k]) => /^c17[abcd]f_/.test(k)); assert.equal(got.length, 12, JSON.stringify(got)); assert.ok(got.every(([, n]) => n === 1));
    { const w2 = fixedWorld(17431), q = await person(w2, 'ソラ'); await place(q, DECK, D.arrive.x, D.arrive.y); answers(q, [['下りる？', 1], ['乗れ」の形', 0]]); await stepOn(q, D.arrive.x, D.arrive.y + 1); await quiet(w2, [q]); assert.equal(q.s.map, SHORE17.map, '下りられる'); await talkTo(q, SHORE17.map, 'c17d_neck'); await quiet(w2, [q]); assert.equal(q.s.map, DECK, 'また 登れる'); }
    print({ after: 1 });
  }
}
if (process.argv[1].endsWith('c17d-play.mjs')) await main(process.argv[2] || 'one');
