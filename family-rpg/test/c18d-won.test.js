// 第6部 第1章 第4幕の ボス 2体: 勝った すぐ 後で 切れても・サーバーを 入れ直しても、もう一度 戦わない・ごほうびは 1回・場面は 見られる・先へ 進める ※ ネタバレ注意
//   戦いの すぐ 後の 印（won1・won2）と、場面を 見終えた 印（C18D.kari・C18D.iki）は べつ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { person } from './c18a-play.mjs';
import { NEXT, UPTO, YES, line, saw, cut, back, whole } from './c18d-story.mjs';
import { fixedWorld, place, stepOn } from './c9a-play.js';
import { joinParty, quiet, answers, step } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C18D as C, C18D_MAP as W } from '../public/js/shared/maps/c18d-flags.js';
import { C18D_MARK as K } from '../public/js/shared/maps/c18d-names.js';
import { FN, TK } from '../public/js/shared/maps/c18d-spots.js';

const BOSS = [['借り巣', K.won1, C.kari, K.raft, W.n3, FN[2].bossTrig, '借りるなら、その大きさにしておけ。'], ['息づまり', K.won2, C.iki, K.twig, W.t2, TK[1].bossTrig, '行く所が、ないんだ。']];
const fights = (b) => b.msgs.filter((m) => m.t === 'battleStart').length, goods = (c) => JSON.stringify([c.gold, c.exp, c.bag ?? c.items ?? c.inventory]);
// 線の 手前で、立って 歩ける 所
const near = (w, s, map, r) => { const has = w.hasFlagFn(s), m = MAPS[map], ok = (x, y) => !isBlocked(m, x, y, has); for (let y = r.y + 3; y < r.y + 6; y++) for (let x = r.x + 4; x < r.x + r.w - 4; x++) if (ok(x, y) && ok(x + 1, y) && ok(x, y - 1) && ok(x, y - 2)) return [x, y]; assert.fail(`${map} の 手前`); };
// 入り直した 人が、今 いる 所から 1歩 歩く（どこでも）
const walk1 = async (l) => { const [a] = l, m = MAPS[a.s.map], has = a.world.hasFlagFn(a.s), x = Math.floor(a.s.x), y = Math.floor(a.s.y), p = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([p1, q]) => [x + p1, y + q]).find(([X, Y]) => !isBlocked(m, X, Y, has)); assert.ok(p, `${m.id} ${x},${y} 動ける`); await stepOn(a, ...p, { bots: l.slice(1) }); assert.ok(await quiet(a.world, l, 12000)); };

for (const [name, won, done, from, map, trig, txt] of BOSS) for (const n of [1, 2]) for (const how of ['画面が 切れる', 'サーバーを 入れ直す']) test(`${name} ${n}人: 勝った すぐ 後で ${how}`, { timeout: 300000 }, async () => {
  const w = fixedWorld(18800 + n), l = [await person(w, 'ソラ', UPTO(from))]; if (n === 2) { l.push(await person(w, 'ママ')); await joinParty(w, ...l); } for (const b of l) answers(b, YES());
  const at = near(w, l[0].s, map, trig); for (const b of l) await place(b, map, ...at, 'up', { bots: l.filter((e) => e !== b) }); w.markDirty(); w.saveNow(); // 手前まで 歩いて 来た（いつもの 保存）
  const [a] = l, was = goods(a.s.char), were = l.map((b) => b.s.char.gold); let hit = false; const om = a.onMsg; a.onMsg = (m) => { om(m); if (m.t === 'battleEnd' && m.outcome === 'win') hit = true; };
  // 勝つ まで 進めて、その 1こま 後で 止める
  const go = line(l, map, trig).catch((e) => { if (!hit) throw e; }); for (let k = 0; k < 20000 && !hit; k++) await new Promise((r) => { setImmediate(r); }); assert.ok(hit, '勝った');
  const f = a.s.char.flags; assert.ok(f[won], '勝った すぐ 後に 印'); assert.ok(!f[done], '場面は まだ'); assert.notEqual(goods(a.s.char), was); const got = l.map((b) => goods(b.s.char)); assert.equal(fights(a), 1); const disk = JSON.stringify(w.data);
  let q, w2 = w;
  if (how === '画面が 切れる') { for (const b of l) cut(b); await go; q = []; for (const b of l) q.push(await back(b)); } else {
    for (const b of l) cut(b); await go; w2 = fixedWorld(18900 + n, { data: JSON.parse(disk) }); q = []; for (const b of l) { const p = new Bot(w2, b.name); await p.login(); p.send({ t: 'play', id: b.s.char.id }); p.s.repelUntil = 1e15; q.push(p); }
  }
  for (const b of q) answers(b, YES()); await quiet(w2, q, 12000); // 入った 時の 一言
  if (n === 2) { if (q[0].s.partyId !== q[1].s.partyId) await joinParty(w2, ...q); await place(q[1], map, Math.floor(q[0].s.x), Math.floor(q[0].s.y), 'up', { bots: [q[0]] }); } // 家族は、合流する
  const g = q[0].s.char.flags; assert.ok(g[won] && !g[done]); await step(w2, q, 5); for (const b of q) assert.ok(!b.s.busy);
  assert.equal(q[0].s.map, map); await walk1(q); assert.ok(g[done], '場面を 見終えた'); for (const b of q) assert.ok(saw(b, txt), `${b.name} 場面を 見た`); assert.equal(fights(q[0]), 0, 'もう一度 戦わない');
  assert.deepEqual(q.map((b) => goods(b.s.char)), got, 'ごほうびは 1回');
  await whole(q, { loose: true }); assert.ok(g[NEXT.at(-1)[0]], '終わりまで 行ける'); assert.equal(fights(q[0]), done === C.kari ? 1 : 0);
});
test('勝った 後の どの こまでも、「ごほうびは あるのに 勝った 印が ない」形が 1つも ない', { timeout: 300000 }, async () => {
  for (const [name, won, , from, map, trig] of BOSS) { const bad = [], w = fixedWorld(18850), a = await person(w, 'ソラ', UPTO(from)); answers(a, YES()); const gold = a.s.char.gold; let n = 0; const t0 = w.tick; w.tick = (dt) => { const c = a.s.char; if (c.gold !== gold) { n++; if (!c.flags[won]) bad.push(n); } return t0(dt); }; await line([a], map, trig); assert.ok(n > 5, `${name} ${n}`); assert.deepEqual(bad, [], name); }
});
