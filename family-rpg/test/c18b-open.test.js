// 第6部 第1章 第2幕を 開けた 版: もう 第1幕を 終えて いた 人・家族の 目標・始まり。船団の 荷が 話の 間は 止まる。えらぶ まどが 文に かさならない ※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { person, NEXT, whole } from './c18a-play.mjs';
import { fixedWorld, place, talkTo } from './c9a-play.js';
import { joinParty, quiet, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { C18A, C18A_LINE, C18A_MAP as M } from '../public/js/shared/maps/c18a-flags.js';
import { C18B, PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { TP } from '../public/js/shared/maps/c18a-spots.js';
import { C18A_OBJ } from '../public/js/shared/data/c18a-objective.js';
import { C18B_OBJ } from '../public/js/shared/data/c18b-objective.js';
import { holdLoad, loadAt, LOAD18 } from '../public/js/shared/c18b-rules.js';
import { updatePlay18 } from '../public/js/client/c18b-play.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { scaleFlag18 } from '../public/js/shared/c18b-scales.js';
import { seatOf } from '../public/js/client/ui/choice-seat.js';

const back = async (b) => { b.world.disconnect(b.s, b.conn); const n = new Bot(b.world, b.name); await n.login(); n.send({ t: 'play', id: b.s.char.id }); return n; };
test('前の 版で 第1幕を 終えた 人: 入ると、目標が すぐ 第2幕へ 進み、ハルカに 話すと 始まる', async () => {
  assert.equal(PART6_C18B_OPEN, true); assert.match(C18A_OBJ.act1, /続きはアップデート/);
  const w = fixedWorld(18400), a = await person(w, 'ソラ', [...C18A_LINE]); a.s.char.objective = C18A_OBJ.act1;
  const n = await back(a); assert.equal(n.s.char.objective, C18B_OBJ.go); assert.doesNotMatch(n.s.char.objective, /続きは/);
  const again = await back(n); assert.equal(again.s.char.objective, C18B_OBJ.go); again.s.repelUntil = 1e15;
  answers(again, [['ついて行く', 0]]); await place(again, M.top, TP.stand.x, TP.line.y + 2, 'up'); await talkTo(again, M.top, 'c18b_haruka_t', 0); await quiet(w, [again]); assert.ok(again.s.char.flags[C18B.start]); assert.equal(again.s.char.objective, C18B_OBJ.start);
});
test('第1幕を 今 終えた 人・いっしょの 家族: 終わった その 時から、第2幕の 目標', async () => {
  const w = fixedWorld(18401), line = NEXT.map(([f]) => f).filter((f) => f !== C18A.act1), a = await person(w, 'ソラ', line), b = await person(w, 'ママ', line); await joinParty(w, a, b);
  await whole([a, b]); await quiet(w, [a, b]);
  assert.ok(a.s.char.flags[C18A.act1]); assert.equal(a.s.char.objective, C18B_OBJ.go);
  assert.equal(b.msgs.filter((m) => m.t === 'party').at(-1).party?.objective, C18B_OBJ.go, '家族の 画面には、リーダーの 目標が 出る');
});
test('落ちる 荷: 話の 間は 上で 止まる。落ちて いる とちゅうの 物は、上がりきってから。終わった 後は 静かな 所から', () => {
  assert.deepEqual([0, 1, 2, 3].map((s) => holdLoad(false, s, true)), [true, true, false, false]); assert.ok([0, 1, 2, 3].every((s) => holdLoad(true, s, true)));
  assert.deepEqual([0, 1, 2, 3].map((s) => holdLoad(true, s, false)), [false, true, true, true]); assert.ok([0, 1, 2, 3].every((s) => !holdLoad(false, s, false)));
  const sfx = [], l = { x: 3, y: 3, at: 0 }, f = { mapId: 'm', map: { loads18: [l] }, me: { x: 3.5, y: 3.5 }, game: { busy: false, sky: { now: () => t }, audio: { sfx: (n) => sfx.push(n) } } }; let t = 0;
  const run = (ms) => { for (let e = t + ms; t < e; t += 40) updatePlay18(f); };
  run(LOAD18.period * 2); assert.deepEqual(sfx, ['c18a_creak', 'trap_load18', 'c18a_creak', 'trap_load18']);
  f.game.busy = true; run(LOAD18.period * 3); assert.equal(sfx.length, 4); assert.equal(f.load18.st[0], 0); assert.equal(f.load18.held[0], true);
  while (loadAt(l, t) !== 1) t += 40; run(200); f.game.busy = false; run(LOAD18.warn); assert.equal(sfx.length, 4, '話の すぐ 後に 落ちて 来ない'); run(LOAD18.period); assert.deepEqual(sfx.slice(4), ['c18a_creak', 'trap_load18']);
});
test('えらぶ まど: 文の まどに かさなる 時だけ、その 上へ。入りきらない 時は 画面の 中', () => {
  const box = (left, right, bottom, height) => ({ left, right, bottom, height }), dlg = { left: 12, right: 380, top: 640, height: 190 };
  assert.equal(seatOf({ H: 844, box: box(200, 370, 668, 130), dlg }), 210); assert.equal(seatOf({ H: 844, box: box(200, 370, 630, 130), dlg }), null);
  assert.equal(seatOf({ H: 844, box: box(400, 500, 668, 130), dlg }), null); assert.equal(seatOf({ H: 844, box: box(200, 370, 668, 130), dlg: null }), null);
  const name = (right) => ({ left: 20, right, top: 616, height: 30 }); assert.equal(seatOf({ H: 844, box: box(200, 370, 668, 130), dlg, name: name(100) }), 210); assert.equal(seatOf({ H: 844, box: box(200, 370, 630, 130), dlg, name: name(260) }), 234);
  assert.equal(seatOf({ H: 390, box: box(200, 370, 300, 300), dlg: { left: 0, right: 800, top: 200, height: 180 } }), 84);
});
test('綱切りに 負けた 後の「もう一度いどむ」: かごが どの 形でも（サーバーを 入れ直した 後も）、行き先が ある', () => {
  for (let n = 0; n < 1024; n++) { const st = [...Array(5)].map((_, k) => Math.floor(n / 4 ** k) % 4).join(''), r = retrySpot('c18b_tsuna', 'c18b_rope_3', (f) => scaleFlag18(f, st, () => false) ?? f === C18B.start); assert.ok(r && r.map === 'c18b_rope_3', st); }
});
