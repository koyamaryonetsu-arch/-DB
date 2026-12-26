// 第3章: 物語の リーダーが 見ない まま 進まない（甲板・後で 見る）。旗を 開けた 形で 読む（c17-owner.test.js から）※ ネタバレ注意
import assert from 'node:assert/strict';
import { fixedWorld, place, stepOn, talkTo } from './c9a-play.js';
import { quiet, joinParty, answers } from './qb-helpers.js';
import { tickN } from './helpers.js';
import { person, upto } from './c17d-play.mjs';
import { family, steps, said, says, toasts, put, free } from './split-play.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { LATER, LATER_AT } from '../public/js/shared/data/owner-sees.js';
import { laterSteps, lateFlag } from '../public/js/shared/world/owner-sees.js';
import { C17D, C17D_LINE, C17D_MAP } from '../public/js/shared/maps/c17d-flags.js';
import { C17A, C17A_LINE } from '../public/js/shared/maps/c17a-flags.js';
import { C17A_MARK } from '../public/js/shared/maps/c17a-names.js';
import { C17B_LINE } from '../public/js/shared/maps/c17b-flags.js';
import { C17B_MARK } from '../public/js/shared/maps/c17b-names.js';
import { C17C_LINE } from '../public/js/shared/maps/c17c-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE } from '../public/js/shared/maps/c16d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { MORN17D } from '../public/js/shared/maps/c17d-names.js';
import { SHORE17 } from '../public/js/shared/maps/c17c-names.js';

const DECK = C17D_MAP.deck, TOWN = ['overworld', 28, 90], NEED = ['c17d_deck_event', 'c17d_up_event', 'c17d_x_sleep', 'c17d_home_event'];
let seed = 17700;
const two = async (fl, n = 2) => { const w = fixedWorld(seed++, { offline: false }), l = []; for (let i = 0; i < n; i++) l.push(await person(w, ['ソラ', 'ママ', 'リク'][i], i ? undefined : fl)); for (const q of l.slice(1)) await joinParty(w, l[0], q); for (const q of l) { q.landText = 'ソラの大地'; q.s.repelUntil = 1e15; } return [w, ...l]; };
const ENDS = [/0番です/, /呼ばれて、しまいます/, /くしゅん/, /一番上が/, /ごはんだよ/], sawAll = (q, re = ENDS) => re.every((r) => said(q, r));
const step1 = async (q, x, y, o) => { await stepOn(q, x, y, { bots: o }); await quiet(q.world, [q, ...o]); };
const mode = process.argv[2];

if (mode === 'table') {
  for (const id of NEED) { assert.ok(SCRIPTS[id].needOwner, id); assert.ok(SCRIPTS[id].calls, id); }
  const l = Object.keys(LATER).filter((id) => id.startsWith('c17')), quietOne = 'c17b_last_event'; assert.ok(l.length >= 17);
  const all = [...C16A_LINE, ...C16B_LINE, ...C16C_LINE, ...C16D_LINE, ...C17A_LINE, ...C17B_LINE, ...C17C_LINE, C17A_MARK.told, C17B_MARK.seen, C17B_MARK.won, C17B_MARK.out];
  for (const id of l) {
    assert.ok(SCRIPTS[id].sees || LATER_AT[id], id);
    const o = await family(1, id === 'c17a_work_event' ? all.filter((f) => f !== C17A.act1) : all), list = laterSteps(o.world, o.a.s, id), n = list.filter((s) => s[0] === 'say').length;
    assert.ok(id === quietOne ? list.length > 40 : n >= (id === 'c17c_rest_event' ? 2 : 4), `${id} ${n}`); assert.ok(!JSON.stringify(list).match(/\["(flag|item|gold|battle|exp)"/), id);
  }
  // ほんとうに 流して、もとの 所へ もどる
  for (const id of ['c17b_last_event', 'c17a_tuck_event', 'c17c_ship_event', 'c17c_rest_event']) {
    const o = await family(1, [...all, lateFlag(id)]), { a, world } = o, was = JSON.stringify(a.s.char.items), at = LATER_AT[id] ? ['c17a_room', [13, 12]] : id.startsWith('c17b') ? ['c17b_cradle', [32, 30]] : [SHORE17.map, [44, 60]];
    answers(a, [['家族が先に見た', 0]]); await put(o, a, ...at); for (let i = 0; i < 12 && !a.s.busy; i++) await tickN(world, 1); assert.ok(await quiet(world, [a]), id); assert.ok(said(a, /家族が先に見た/), `${id} 聞く`); assert.equal(a.s.map, at[0], id); assert.ok(!a.s.char.flags[lateFlag(id)] && free(o), id); assert.equal(JSON.stringify(a.s.char.items), was, id);
  }
}
if (mode === 'climb') { // 負けた 後など: リーダーは 甲板・家族が 首長から 登る → 船に 着く だけ → 1歩で いっしょに
  for (const act of ['', 'away', 'busy']) {
    const [w, a, b] = await two(upto(C17D.start)); await place(a, DECK, 15, 29, 'up', { bots: [b] }); answers(b, [['乗れ」の形', 0]]); if (act === 'away') a.s.away = true; if (act === 'busy') a.s.busy = 'script';
    const n0 = says(b); await talkTo(b, SHORE17.map, 'c17d_neck', 0, { bots: [a] }); await quiet(w, [b]); assert.equal(b.s.map, DECK, `${act} 着く`); assert.equal(says(b), n0, `${act} まだ 始まらない`); assert.ok(!a.s.char.flags[C17D.calm]);
    if (act) { await stepOn(b, 15, 31, { bots: [a] }); await tickN(w, 5); assert.ok(!b.s.busy && !a.s.char.flags[C17D.calm], `${act} 待つ`); assert.equal(toasts(b, /少し待とう/), 1, act); b.send({ t: 'move', x: 15.5, y: 32.5, dir: 'down', moving: true, seq: b.seq }); a.s.away = false; a.s.busy = null; await tickN(w, 20); await quiet(w, [a, b]); }
    if (!a.s.char.flags[C17D.morning]) await step1(b, 15, 30, [a]);
    assert.ok(a.s.char.flags[C17D.morning], act); assert.ok(sawAll(a, ENDS.slice(1)) && sawAll(b, ENDS.slice(1)), `${act} 2人とも 全部`); assert.ok(!a.s.busy && !b.s.busy && !w.runs.size);
  }
  // 町に いる リーダー: 家族だけで 登れる。登った 先では 始まらない
  { const [w, a, b] = await two(upto(C17D.start)); await place(a, ...TOWN, 'up', { bots: [b] }); answers(b, [['乗れ」の形', 0], ['来ていない家族', 1]]); await talkTo(b, SHORE17.map, 'c17d_neck', 0, { bots: [a] }); await quiet(w, [a, b]); assert.equal(b.s.map, DECK); await step1(b, 15, 31, [a]); assert.ok(said(b, /来ていない家族/)); const n = b.msgs.length;
    for (const y of [30, 29, 28]) await step1(b, 15, y, [a]); assert.ok(!said(b, /来ていない家族/, n), '「後にする」の あと しつこく 聞かない'); assert.equal(a.s.map, 'overworld'); assert.ok(!a.s.char.flags[C17D.calm] && !b.s.busy); }
}
if (mode === 'deck') { // 町・海岸・画面を 閉じた・手が ふさがった リーダー: どれも 先に 進まない。そろえば いっしょに 終わりまで
  for (const [how, at] of [['町', TOWN], ['海岸', [SHORE17.map, 44, 47]], ['閉じる', [DECK, 15, 29]], ['手', [DECK, 15, 29]]]) {
    const [w, a, b] = await two(); await place(a, ...at, 'up', { bots: [b] }); await place(b, DECK, 15, 27, 'up', { bots: [a] }); if (how === '閉じる') a.s.away = true; if (how === '手') a.s.busy = 'script';
    await stepOn(b, 15, 25, { bots: [a] }); if (at[0] === DECK) { await tickN(w, 600); assert.ok(!b.s.busy, how); a.s.away = false; a.s.busy = null; } await quiet(w, [a, b]); assert.ok(!a.s.char.flags[C17D.start] || sawAll(a), `${how} 先に 進まない`); assert.equal(a.s.map === DECK || !!a.s.char.flags[C17D.morning], true, `${how} 来た`);
    if (!a.s.char.flags[C17D.morning]) { await place(b, DECK, 15, 27, 'up', { bots: [a] }); await step1(b, 15, 25, [a]); } assert.ok(a.s.char.flags[C17D.morning], how); assert.ok(sawAll(a) && sawAll(b), `${how} 2人とも 全部`);
  }
  // 朝の 前で 切れた: 野営地の つづきも、リーダーが 来てから
  { const [w, a, b] = await two(upto(C17D.land)), S = MORN17D.stand; await place(a, ...TOWN, 'up', { bots: [b] }); await place(b, MORN17D.map, S.x, S.y + 1, 'up', { bots: [a] }); answers(b, [['来ていない家族', 1]]); await step1(b, S.x, S.y, [a]); assert.ok(!a.s.char.flags[C17D.clear]); }
}
if (mode === 'town') { // 最後の 場面だけ: 町に いる 家族（リーダーでは ない）も 呼ぶ
  const [w, a, b, r] = await two(undefined, 3); await place(r, ...TOWN, 'up', { bots: [a, b] }); r.s.follow = false; await place(a, DECK, 15, 27, 'up', { bots: [b, r] }); await place(b, DECK, 16, 27, 'up', { bots: [a, r] });
  await stepOn(a, 15, 25, { bots: [b, r] }); assert.ok(said(a, /来ていない家族/), '聞く'); await quiet(w, [a, b, r]); assert.equal(r.s.map, DECK, '来た'); await place(a, DECK, 15, 27, 'up', { bots: [b, r] }); await step1(a, 15, 25, [b, r]); assert.ok(sawAll(r) && sawAll(a) && sawAll(b), '3人とも');
  // 手が はなせない 時は 知らせ だけ・「先に 見る」で 進める
  const [w2, a2, b2] = await two(); await place(b2, ...TOWN, 'up', { bots: [a2] }); b2.s.busy = 'script'; b2.s.follow = false; await place(a2, DECK, 15, 27, 'up', { bots: [b2] }); await step1(a2, 15, 25, []); assert.equal(toasts(b2, /星の甲板で待っている/), 1); assert.ok(!a2.s.char.flags[C17D.start]); answers(a2, [['来ていない家族', 1]]); await tickN(w2, 160); await place(a2, DECK, 15, 27, 'up', { bots: [b2] }); await step1(a2, 15, 25, []); assert.ok(a2.s.char.flags[C17D.morning], '先に');
}
console.log(JSON.stringify({ ok: true })); process.exit(0);
