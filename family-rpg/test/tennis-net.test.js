// テニス（家族ダンジョンの 4つ目）を 本物の 世界で 通す: 対戦・ボス・おくれ・とぎれ・切れて もどる・とちゅうから・やめる・ありえない 打ち返し
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, clearedOf, bestOf, fdOf } from '../public/js/shared/data/family-dungeon.js';
import { HEARTS, DIZZY_AT, DIZZY_MS } from '../public/js/shared/data/tennis-boss.js';
import { ballAt } from '../public/js/shared/tennis-ball.js';
import { bossAt } from '../public/js/shared/tennis-boss-ball.js';
import { TENNIS_GAME, onTennis } from '../public/js/shared/world/tennis.js';
import { playTennis, cutLine, comeBack } from './tennis-play.js';
import { withClock } from './race-play.js';

const D = fdOf('tennis'), kept = (c) => JSON.stringify([c.items, c.equip, c.gold, c.level, c.exp, c.flags, c.partyKeys, c.companions, c.job]);
test('対戦 2人: 片道 0.15〜0.21秒の おくれでも さいごまで。打った 球は 受けて もらえる。2人の 画面が 同じ 球を 見て いる', async () => {
  let before = null, same = 0, off = 0; const p = await playTennis({ n: 2, mode: 'vs', up: 150, down: 150, jit: 60, seed: 4, skill: 0.8, on: (k, q) => {
    if (!k) before = q.bots.map((b) => kept(b.s.char)); if (q.run.st?.ph !== 'race' || k % 20) return; const [a, b] = q.ps.map((x) => x.g); if (!a.st?.G || !b.st?.G) return;
    for (const u of a.st.G.balls) { const v = b.st.G.balls.find((o) => o.id === u.id); if (!v) continue; same++; const m = ballAt(u, a.srv()), n = ballAt(v, b.srv()); off = Math.max(off, Math.hypot(m.x - n.x, m.y - n.y)); }
  } });
  const r = p.res[0]; assert.equal(r.mode, 'vs'); assert.equal(Math.max(...r.score), 7); assert.ok(same > 100 && off < 2, `${same} ${off}`); const sent = p.ps.reduce((n, q) => n + q.sent, 0), no = p.ps.reduce((n, q) => n + q.no, 0); assert.ok(sent > 20 && no <= sent * 0.03, `${no}/${sent}`);
  for (const q of p.ps) { assert.ok(q.jump < 0.4, `自分は とばない ${q.jump}`); assert.ok(q.bytes / p.sec < 2000 && q.gotBytes / p.sec < 5000); } p.bots.forEach((b, i) => { assert.equal(kept(b.s.char), before[i]); assert.equal(clearedOf(b.s.char, D), 0, '対戦では ★は 開かない'); assert.ok(b.s.map.startsWith('famdun_hall'), '宝箱の 部屋へ'); }); assert.equal(p.run.part, 0.5);
});
test('ボス 3人: おくれが あっても 勝てる。勝つと ★と タイム。負けた だけなら 何も つかない', async () => {
  let win = null, lose = null; for (let seed = 1; seed < 16 && !(win && lose); seed++) { const p = await playTennis({ n: 3, mode: 'boss', star: 2, up: 120, down: 120, jit: 60, seed, skill: seed % 2 ? 1 : 0, stay: false, on: (k, q) => { const B = q.run.st?.G?.boss; if (B && !(seed % 2)) B.hearts = Math.min(B.hearts, 2); } }); if (p.res[0].win) win ||= p; else lose ||= p; }
  assert.ok(win && lose); for (const b of win.bots) { assert.equal(clearedOf(b.s.char, D), 2); assert.ok(bestOf(b.s.char, D, 2) > 15); assert.ok(b.s.map.startsWith('famdun_hall')); } for (const b of lose.bots) { assert.equal(clearedOf(b.s.char, D), 1); assert.equal(b.s.map, FD_LOBBY); } assert.equal(win.run.part, 0.8); assert.equal(win.res[0].l.length, 3);
});
test('対戦の 人数: 1人・3人は コンピューターが 入る。4人は 2対2（5人は tennis-five.test.js）', async () => {
  for (const n of [1, 3, 4]) {
    let cpu = 0; const p = await playTennis({ n, mode: 'vs', seed: 10 + n, skill: 0.6, stay: true, on: (k, q) => { const G = q.run.st?.G; if (q.run.st?.ph !== 'race') return; cpu = [...q.run.st.ps.values()].filter((o) => !o.id).length; assert.ok(G.teams.every((l) => l.length === (n < 2 ? 1 : 2)), `${n}人 ${JSON.stringify(G.teams)}`); } });
    assert.equal(p.res.length, 1, `${n}人`); assert.equal(cpu, n % 2 ? 1 : 0); assert.equal(p.res[0].l.length, n + cpu, '全員 出る');
  }
});
test('切れた 人: コンピューターが かわりに 打ち、もどると 続き。だれも 待たない。短い とぎれ（1.2秒）でも 止まらない', () => withClock(async () => {
  for (const mode of ['vs', 'boss']) {
    let cut = 0, back = 0, hits = 0, more = 0, stall = 0; const p = await playTennis({ n: 2, mode, seed: 5, skill: 0.8, up: 60, down: 60, jit: 30, stay: true, on: async (k, q) => {
      const st = q.run.st; if (st.ph !== 'race') return; const o = st.ps.get(1), t = q.world.now() - st.G.t0;
      if (!stall && t > 4000) { stall = k; q.ps[0].up = q.ps[0].down = 1200; } if (stall && k === stall + 72) q.ps[0].up = q.ps[0].down = 60;
      if (!cut && t > 12000) { cut = k; hits = o.hits; cutLine(q, 1); } else if (cut && !back && k === cut + 60 * 15) { more = o.hits - hits; back = k; await comeBack(q, 1, { up: 60, down: 60 }); } else if (back && k === back + 150) { const g = q.ps[1].g.st; assert.ok(g?.G && g.my.i === 1, '続き'); assert.ok(Math.hypot(g.my.x - o.x, g.my.y - o.y) < 2.5); }
    } }); assert.ok(back && more > 0, `${mode} かわりに ${more}`); assert.equal(p.res.length, 1, mode);
  }
}));
test('やめた 人の 分は コンピューターが 続ける。とちゅうから 来た 人は 席に つく（いっぱいなら 3人目・ボスは 人数が ふえる）', () => withClock(async () => {
  for (const mode of ['vs', 'boss']) {
    let step = 0, at = 0; const p = await playTennis({ n: 4, mode, seed: 9, skill: 0.8, stay: true, on: (k, q) => {
      const st = q.run.st, G = st?.G, s3 = q.bots[3].s; if (!step && st.ph === 'ride') { step = 1; q.ps[3].g.ev(['q']); q.ps[3].g.send(true); return; } if (st.ph !== 'race') return; const t = q.world.now() - G.t0;
      if (step === 1 && t > 3000) { assert.equal(q.bots[3].s.map, FD_LOBBY); assert.equal([...st.ps.values()].filter((o) => o.id).length, 3); const n = G.boss?.hmax; step = 2; q.run.ids.add(s3.charId); TENNIS_GAME.join(q.world, q.run, s3); q.ps[3].g.game.field.mapId = s3.map; if (mode === 'boss') { assert.equal(G.boss.hmax, n + HEARTS[0][3] - HEARTS[0][2]); assert.equal(G.n, 4); } else assert.ok(![...st.ps.values()].some((o) => !o.id), 'コンピューターの 席に'); at = k; }
      if (step === 2 && k > at + 60 * 8) { const o = [...st.ps.values()].find((x) => x.id === s3.charId); assert.ok(G.teams.flat().includes(o.i) && q.ps[3].g.st?.G, '入って いる'); step = 3; q.ps[1].g.ev(['q']); q.ps[1].g.send(true); } else if (step === 3 && k > at + 60 * 20) { step = 4; assert.equal(q.bots[1].s.map, FD_LOBBY); assert.ok(G.teams.flat().includes(1), '席は のこる'); }
    } }); assert.ok(step >= 3, `${mode} ${step}`); assert.equal(p.res.length, 1);
  }
}));
test('えらぶ 人が 切れても、つぎの 人が 進める（えらぶ・したく・結果）。全員 やめたら 片づく', () => withClock(async () => {
  for (const ph of ['menu', 'ride', 'result']) { let cut = 0; const p = await playTennis({ n: 2, seed: 8, skill: 0.3, on: (k, q) => { const st = q.run.st; if (st && !cut && st.ph === ph) { cut = k; cutLine(q, 0); } if (st?.ph === 'race' && st.G.score[0] + st.G.score[1] < 1) st.G.score = [6, 6]; } }); assert.ok(cut, ph); assert.equal(p.st.host, 1, ph); assert.ok(p.ok || p.bots[1].s.map === FD_LOBBY, ph); assert.equal(p.res.length, 1); }
  let done = 0; const p = await playTennis({ n: 2, seed: 2, maxMin: 1, on: (k, q) => { if (!done && q.run.st?.ph === 'race') { done = 1; for (const x of q.ps) { x.g.ev(['q']); x.g.send(true); } } } }); assert.ok(p.bots.every((b) => b.s.map === FD_LOBBY)); for (let i = 0; i < 1000; i++) p.world.tick(200); assert.ok(!p.world.fdRuns?.has(p.run.id));
}));
test('ありえない 打ち返しは 受けない: 早すぎ・遠すぎ・ほかの 組の 球・先の 時こく・満タンで ない 技・とんで 来た 場所・こわれた 数', () => withClock(async () => {
  let n = 0; await playTennis({ n: 2, mode: 'vs', seed: 6, stay: true, on: (k, q) => {
    const st = q.run.st, G = st?.G; if (st?.ph !== 'race') return; const b = G.balls.find((o) => o.kind === 'serve'); if (!b) return; const w = q.world, now = w.now(), me = st.ps.get(G.teams[b.side][0]), he = st.ps.get(G.teams[1 - b.side][0]), say = (p, ...e) => { const l = G.balls.slice(); onTennis(w, p.s, { t: 'tn', no: st.no, n: now, e: [['h', ...e]] }); return G.balls.length !== l.length || G.balls.some((o, i) => o !== l[i]); };
    if (now < b.t0 + 100) return; if (!n) { n = 1; me.x = b.to[0]; me.y = b.to[1]; me.at = now; assert.ok(!say(me, b.id, now, 'hit', 0, 0, me.x, me.y), '早すぎ'); assert.ok(!say(me, b.id, b.t1, 'hit', 0, 0, me.x, me.y), '先の 時こく'); q.ps.forEach((x) => { x.off = true; }); return; }
    me.last = he.last = now; if (now < b.t1 - 20) { me.x = b.to[0]; me.y = b.to[1]; me.at = now; me.plan = he.plan = { id: b.id, no: true }; return; }
    assert.ok(!say(he, b.id, now, 'hit', 0, 0, me.x, me.y), 'ほかの 組'); assert.ok(!say(me, b.id, now, 'hit', 0, 0, me.x + 5, me.y), '遠い'); assert.ok(!say(me, b.id, now, 'skill', 0, 0, me.x, me.y), 'ゲージ'); assert.ok(!say(me, 9999, now, 'hit', 0, 0, me.x, me.y)); for (const v of [NaN, null, 'x', {}, 1e99, undefined]) { assert.ok(!say(me, b.id, v, 'hit', 0, 0, me.x, me.y)); assert.ok(!say(me, b.id, now, 'hit', 0, 0, v === null ? 'z' : v, me.y)); } for (const e of [[null], [['h']], ['x'], [['o', null]], [['t', 'a']], [['c', 99]], [['k', 5]]]) onTennis(w, me.s, { t: 'tn', no: st.no, e, p: ['a', {}, null] });
    me.x = b.to[0]; me.y = b.to[1]; me.at = now; assert.ok(say(me, b.id, now, 'hit', 1, 0, me.x, me.y), 'ふつうの 打ち返しは 受ける'); assert.ok(!say(me, b.id, now, 'hit', 1, 0, me.x, me.y), '同じ 球は 1回'); n = 2; return false;
  } }); assert.equal(n, 2);
}));
test('球の 数・全員に 番が 来る・大技・しかけ・目を 回す 所まで（★5・5人）', async () => {
  const got = new Set(), turns = new Set(); let max = 0; for (let seed = 5; seed < 9 && !['dizzy', 'big', 'split'].every((k) => got.has(k)); seed++) { const p = await playTennis({ n: 5, mode: 'boss', star: 5, seed, skill: 'play', stay: true, on: (k, q) => { const G = q.run.st?.G; if (!G?.boss) return; if (G.boss.diz) got.add('dizzy'); if (G.env) got.add(G.env.k); for (const b of G.balls) { if (b.kind === 'big') got.add('big'); if (b.fakes) got.add('split'); if (b.for !== undefined) turns.add(b.for); } if (!G.boss.diz) max = Math.max(max, G.balls.length); } }); assert.equal(p.res.length, 1); }
  for (const k of ['dizzy', 'big', 'split']) assert.ok(got.has(k), `${k} ${[...got]}`); assert.equal(turns.size, 5); assert.ok(max >= 2 && max <= 3, `${max}`);
});
test('目を 回す 所: 半分を 切った 当たりで 1回だけ。みんなで 打ちこみ、終わると すぐ 打ち合いに もどる', async () => {
  let on = 0, off = 0, hits = 0, again = 0, more = 0; const free = new Set(); await playTennis({ n: 2, mode: 'boss', star: 5, seed: 5, skill: 'play', maxMin: 6, stay: true, on: (k, q) => {
    const st = q.run.st, G = st?.G, B = G?.boss, now = q.world.now(); if (!B || st.ph !== 'race' || now < G.t0 || G.over) return; B.hearts = B.hmax; if (!on && B.hp / B.max > DIZZY_AT + 0.1) B.hp = B.max * (DIZZY_AT + 0.1); if (B.diz && !on) { on = now; hits = B.hp; assert.ok(B.hp / B.max <= DIZZY_AT); } if (B.diz) for (const b of G.balls) if (b.free && b.for !== undefined) free.add(b.for); if (on && !B.diz && !off) { off = now; hits -= B.hp; assert.ok(B.hp > 0); } if (off && B.diz) again = 1; if (off && now < off + 2500 && G.balls.some((b) => b.by === 'B' && !b.free))  more++;
  } }).then((p) => assert.equal(p.res.length, 1)); assert.ok(on && off - on > DIZZY_MS - 400 && off - on < DIZZY_MS + 2200, `${off - on}`); assert.equal(free.size, 2); assert.ok(hits > 0 && hits < 3, `${hits}`); assert.equal(again, 0); assert.ok(more > 20, `${more}`);
});
test('切れて もどった 人の 画面でも、ボスは サーバーと 同じ 所に いる。体力・ハートも 同じ', () => withClock(async () => {
  let cut = 0, back = 0, n = 0, off = 0; await playTennis({ n: 2, mode: 'boss', star: 3, seed: 5, skill: 'play', up: 60, down: 60, stay: true, on: async (k, q) => {
    const st = q.run.st, G = st.G; if (st.ph !== 'race' || G.over) return; G.boss.hearts = Math.max(G.boss.hearts, 2); const t = q.world.now() - G.t0; if (!cut && t > 9000) { cut = k; cutLine(q, 1); } else if (cut && !back && k === cut + 60 * 8) { back = k; await comeBack(q, 1, { up: 60, down: 60 }); } else if (back && k > back + 60 && k < back + 900 && !G.boss.diz) { const g = q.ps[1].g, B = g.st?.G?.boss; if (!B) return; const u = g.srv() - 100, a = bossAt(B.mv, u), b = bossAt(G.boss.mv, u); off = Math.max(off, Math.hypot(a.x - b.x, a.y - b.y)); n++; assert.ok(Math.abs(B.hp - G.boss.hp) < 1.6 && B.max === G.boss.max); }
    if (back && k > back + 900) return false;
  } }); assert.ok(n > 200 && off < 1, `${n} ${off}`);
}));
test('サーブの 番: 打ったら どの 画面でも 消える・番の 間に ボスは 打って こない・だれも 打たなくても 自動で 進む', async () => {
  for (const [mode, n, lazy] of [['boss', 4, false], ['boss', 3, true], ['vs', 4, false], ['vs', 2, true], ['vs', 5, false]]) {
    let on = 0, long = 0, serves = 0, was = false; const late = new Map(); const p = await playTennis({ n, mode, star: 2, seed: 40 + n, skill: 0.6, up: 120, down: 120, jit: 60, stay: true, on: (k, q) => {
      const st = q.run.st, G = st?.G, now = q.world.now(); if (st?.ph !== 'race' || !G || G.over) return; if (G.boss) G.boss.hearts = G.boss.hmax;
      if (lazy) for (const x of q.ps) if (!x.lazy) { x.lazy = 1; const f = x.g.read; x.g.read = () => (x.g.st.G.sv ? { x: 0, y: 0 } : f()); }
      if (G.sv) { if (!was) { on = now; serves++; } long = Math.max(long, now - Math.max(on, G.sv.at)); assert.ok(!G.balls.some((b) => b.by === 'B' && b.t0 > on + 50 && !b.free), '番の 間に ボスの 球'); } was = !!G.sv;
      q.ps.forEach((x, i) => { const v = x.g.st?.G?.sv; if (v && !G.sv) { late.set(i, (late.get(i) || 0) + 1); assert.ok(late.get(i) < 30, `${mode} ${i}: 番が 残る`); } else late.set(i, 0); });
    } }); assert.equal(p.res.length, 1); assert.ok(serves >= (mode === 'boss' ? 1 : 2), `${mode} ${serves}`); assert.ok(long < 6000, `${mode} ${long}`);
  }
});
test('サーブの 位置: ネットぎわから 打つと 言われても、線の 後ろから 打つ事に なる（取り消しは しない）。ふつうの 人は おくれても 動かされない', () => withClock(async () => {
  for (const mode of ['vs', 'boss']) { // 作りかえた 画面: サーブの 人だけ ネットの 前に いると 言いつづける
    let step = 0, id = 0; const p = await playTennis({ n: 2, mode, seed: 8, stay: true, on: (k, q) => {
      const st = q.run.st, G = st?.G; if (st?.ph !== 'race' || step > 2) return step > 2 ? false : undefined; const w = q.world, now = w.now(), me = st.ps.get(G.teams[0][0]), say = (...e) => onTennis(w, me.s, { t: 'tn', no: st.no, n: now, p: [0.5, -0.6, 0, 0], e: [e] });
      if (step < 2 && (!G.sv || G.sv.i !== me.i)) return; q.ps.find((x) => x.bot.s === me.s).off = true; me.last = now; const v = G.sv;
      if (step === 0) { say('L'); if (now < v.at + 100) return; me.x = 0.5; me.y = -0.6; say('V', Math.round(now)); const b = G.balls.find((o) => o.kind === 'toss'); assert.ok(b, 'トスは 上がる'); assert.ok(b.from[1] < -11.2 && b.from[0] * v.s > 0.4, `トス ${b.from}`); step = 1; id = b.id; return; }
      if (step === 1) { const b = G.balls.find((o) => o.id === id); if (now < b.t1) { say('L'); return; } say('h', id, Math.round(now), 'hit', 0.3, 0, 0.5, -0.6); const n = G.balls.find((o) => o.by === me.i); assert.ok(n && !G.sv, '打てる'); assert.ok(n.from[1] < -11.2 && n.from[0] * v.s > 0.4, `サーブ ${n.from}`); assert.ok(me.y < -11.2); step = 3; return false; }
    } }); assert.equal(step, 3, `${mode} ${p.run.st?.ph}`);
  }
  for (const [mode, n, lag, seed] of [['vs', 2, 60, 1], ['vs', 4, 210, 2], ['boss', 3, 150, 3], ['vs', 2, 330, 4]]) { // ふつうの 画面: 走り回って いても、おくれても
    let serves = 0, far = 0, soft = 0; const p = await playTennis({ n, mode, seed, star: 2, up: lag, down: lag, jit: 90, stay: true, on: (k, q) => {
      if (q.hooked) return; q.hooked = 1; for (const x of q.ps) { const ev = x.g.ev; x.g.ev = (e) => { const tm = e[0] === 'V' || (e[0] === 'h' && x.g.st.G.sv), y = x.g.st.my; if (tm) x.svAt = [y.x, y.y]; if (e[0] === 'h' && tm) x.svHit = 1; ev(e); }; const event = x.g.event; x.g.event = (e, m) => { if (e[0] === 'n' && x.svHit) assert.fail(`${mode} ${lag}: サーブが 取り消された`); if (e[0] === 'b' && e[4] === 'serve') { if (e[1].by === x.g.st.me && x.svHit) { serves++; far = Math.max(far, Math.hypot(e[1].from[0] - x.svAt[0], e[1].from[1] - x.svAt[1])); if (e[3] === 'weak') soft++; } x.svHit = 0; } event(e, m); }; }
    } }); assert.ok(p.res.length && serves >= 1, `${mode} ${lag} ${serves}`); assert.ok(far < 0.35, `${mode} ${lag}: ずれ ${far}`);
    if (process.env.SHOW) console.log(mode, n, lag, 'サーブ', serves, 'ずれ', far.toFixed(2), 'ゆるい', soft);
  }
}));
