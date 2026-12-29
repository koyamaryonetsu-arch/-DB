// 第6部 第1章 第4幕の うろ: 針の 後・島の 後で 切れて 入り直した 人（1人・2人・サーバーを 入れ直す）が、トワ・ハルカに 話して 続きから 進める ※ ネタバレ注意
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { UPTO, YES, on, talk, saw, cut, back } from './c18d-story.mjs';
import { fixedWorld } from './c9a-play.js';
import { joinParty, quiet, answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { C18D as C, C18D_MAP as W } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K } from '../public/js/shared/maps/c18d-names.js';
import { UR } from '../public/js/shared/maps/c18d-spots.js';

// [切れる 時の 印, 話す 人, 続きで 聞く 文, もう 聞かない 文]
const AT = [[K.uro, 'c18d_towa_s', '……もう一針、いけないのか。', null], [K.hari, 'c18d_towa_s', '寝たんだ。', '……もう一針、いけないのか。'], [K.shima, 'c18d_haruka_s', null, '寝たんだ。']];
for (const [k, who, txt, past] of AT) for (const n of [1, 2]) for (const how of ['画面が 切れる', 'サーバーを 入れ直す']) test(`${k} の すぐ 後 ${n}人: ${how} → 続きから`, { timeout: 300000 }, async () => {
  const w = fixedWorld(18870 + n), l = [await person(w, 'ソラ', UPTO(C.iki))]; if (n === 2) { l.push(await person(w, 'ママ')); await joinParty(w, ...l); } for (const b of l) answers(b, YES());
  const [a] = l, f = a.s.char.flags, t0 = w.tick; let stop = false, disk = null; w.tick = (dt) => { if (!stop && f[k]) { stop = true; disk = JSON.stringify(w.data); for (const b of l) cut(b); } return t0(dt); };
  const go = on(l, W.top, UR.stop.x, UR.stop.y).catch((e) => { if (!stop) throw e; }); for (let i = 0; i < 400000 && !stop; i++) await new Promise((r) => { setImmediate(r); }); assert.ok(stop, `${k} まで 進む`); assert.ok(!f[C.act4]);
  await Promise.race([go, new Promise((r) => { setTimeout(r, 3000).unref(); })]); let q = [], w2 = w; w.tick = t0;
  if (how === '画面が 切れる') for (const b of l) q.push(await back(b)); else { w2 = fixedWorld(18880 + n, { data: JSON.parse(disk) }); for (const b of l) { const p = new Bot(w2, b.name); await p.login(); p.send({ t: 'play', id: b.s.char.id }); p.s.repelUntil = 1e15; q.push(p); } }
  for (const b of q) answers(b, YES()); await quiet(w2, q, 12000); if (n === 2 && q[0].s.partyId !== q[1].s.partyId) await joinParty(w2, ...q);
  const g = q[0].s.char.flags, has = w2.hasFlagFn(q[0].s), from = q.map((b) => b.msgs.length); assert.ok(g[k] && !g[C.act4]); for (const b of q) assert.ok(!b.s.busy, b.name);
  assert.deepEqual(['c18d_towa_s', 'c18d_haruka_s'].filter((id) => condOk(MAPS[W.top].npcById[id].show, has)), [who], '話す 人が 1人だけ いる');
  await talk(q, W.top, who); assert.ok(g[C.act4], '題まで 進める'); for (const [i, b] of q.entries()) { assert.ok(!b.s.busy); if (txt) assert.ok(saw(b, txt, from[i]), `${b.name} 続きの 場面`); if (past) assert.ok(!saw(b, past, from[i]), `${b.name} 見終えた 所は くり返さない`); }
});
