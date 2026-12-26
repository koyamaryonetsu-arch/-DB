// 家族と 一緒に 歩く 時の なめらかさ: ほかの 人の いち（client/mate-pos.js）・自動追跡の 歩く／止まる（client/follow-pace.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newPos, notePos, stepPos } from '../public/js/client/mate-pos.js';
import { followPace, faceKeep, GO, RUN_ON, RUN_OFF } from '../public/js/client/follow-pace.js';
import { JOIN_NEAR, FOLLOW_STOP } from '../public/js/shared/join-rule.js';
import { Field } from '../public/js/client/field.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { makeRng } from '../public/js/shared/rng.js';
import { fixedWorld, addPlayer } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';

const mate = (x = 0, y = 0) => ({ x, y, sm: newPos(x, y), trail: [] });
const FR = 1000 / 60;
// 100msごとに 点を 送る 人を、ゆれる 回線の 先で 見る。at … 送る 人の 時計を つけるか。返り … 1コマごとの { t, x, moving }
function watch({ secs = 12, base = 60, jit = 40, stall = 0, at = true, speed = 4.6, stop = 1e9, shift = 5e5, seed = 3 }) {
  const r = makeRng(seed), o = mate(), q = [], log = []; let last = 0, sent = 0, block = 0;
  for (let t = 0; t < secs * 1000; t += 100) {
    const go = t >= 1000 && t < stop, x = Math.max(0, Math.min(t, stop) - 1000) / 1000 * speed;
    if (t && x === sent && !go && log.done) continue;
    log.done = !go; sent = x;
    if (stall && t % 4000 === 0) block = t + stall;
    last = Math.max(last, block, t + base + (r.next() * 2 - 1) * jit);
    q.push([last, { x, y: 0, dir: 'right', mv: go ? 1 : 0, ...(at ? { at: t + shift } : {}) }]);
  }
  for (let t = 0; t < secs * 1000; t += FR) { while (q.length && q[0][0] <= t) notePos(o, q.shift()[1], t); stepPos(o, t, FR); log.push({ t, x: o.x, moving: o.moving }); }
  return log;
}
const speeds = (log, a, b) => { const v = []; for (let i = 1; i < log.length; i++) if (log[i].t > a && log[i].t < b) v.push((log[i].x - log[i - 1].x) / FR * 1000); return v; };
const cv = (v) => { const m = v.reduce((p, q) => p + q, 0) / v.length; return Math.sqrt(v.reduce((p, q) => p + (q - m) ** 2, 0) / v.length) / m; };

test('ほかの 人: 同じ 速さで 歩く 人は、ゆれる 回線でも 同じ 速さに 見える（後もどり・とまる なし）', () => {
  for (const [opt, max] of [[{ base: 5, jit: 1 }, 0.1], [{}, 0.15], [{ base: 120, jit: 80 }, 0.25]]) {
    const v = speeds(watch(opt), 3000, 11500);
    assert.ok(cv(v) < max, `ばらつき ${(cv(v) * 100).toFixed(0)}% ${JSON.stringify(opt)}`);
    assert.ok(Math.min(...v) >= 0, '後もどり しない');
    assert.ok(Math.max(...v) < 4.6 * 1.4, '急に 速く ならない');
  }
  // 前の 版の サーバー（時計が 配られない）でも、前の 寄り方（38〜50%）より なめらか
  assert.ok(cv(speeds(watch({ at: false }), 3000, 11500)) < 0.35);
});

test('ほかの 人: おくれは 小さい・止まったら ちょうど そこに 立つ・足も 止まる', () => {
  for (const [opt, late] of [[{ base: 5, jit: 1 }, 0.3], [{}, 0.45], [{ base: 120, jit: 80, stall: 300 }, 0.85]]) {
    const l = watch({ ...opt, stop: 9000 }), mid = l.filter((q) => q.t > 4000 && q.t < 8800), lag = mid.reduce((a, q) => a + ((q.t - 1000) / 1000 * 4.6 - q.x), 0) / mid.length / 4.6;
    assert.ok(lag < late, `おくれ ${lag.toFixed(2)}びょう`);
    const end = l[l.length - 1];
    assert.ok(Math.abs(end.x - 8 * 4.6) < 1e-6 && !end.moving, `${end.x}`);
    assert.ok(!l.find((q) => q.t > 9000 + late * 1000 + 700 && q.moving), '足が 動いた まま のこらない');
  }
});

test('遠くへ とんだ 時（ルーラ・階だん・台本）: すべらずに 1コマで うつる', () => {
  for (const at of [true, false]) for (const mv of [0, 1]) for (const wait of [100, 5000]) {
    const o = mate(10, 10); let t = 1000;
    const put = (x, clock) => notePos(o, { x, y: 10, dir: 'down', mv, ...(at ? { at: clock } : {}) }, t);
    for (let i = 0; i < 10; i++) { put(10 + i * 0.4 * mv, t); for (let k = 0; k < 6; k++) stepPos(o, t += FR, FR); }
    const c0 = t; for (let k = 0; k < wait / FR; k++) stepPos(o, t += FR, FR);
    // サーバーが うつした（時計は そのまま）／うつった 先で 歩いた（時計も 新しい）
    for (const clock of [c0 - 100, t]) {
      const to = o.x + 30; put(to, clock);
      const seen = new Set(); for (let k = 0; k < 20; k++) { stepPos(o, t += FR, FR); seen.add(o.x.toFixed(2)); }
      assert.deepEqual([...seen], [to.toFixed(2)], `at ${at} mv ${mv} wait ${wait}`);
    }
  }
});

test('空を とぶ いちばん 速い 旅は「とんだ」と まちがえない', () => {
  const v = speeds(watch({ speed: 14.6, base: 120, jit: 80, stall: 300 }), 3000, 11500);
  assert.ok(Math.max(...v) < 14.6 * 3.1, 'まとめて とばない');
});

test('画面を 消して もどった・開き直した（時計が かわった）: 古い 道を たどらず、すぐ 今の 所へ', () => {
  const o = mate(); let t = 0, x = 0;
  const step = (ms, see, clock) => { for (const e = t + ms; t < e;) { t += 100; x += 0.46; notePos(o, { x, y: 0, dir: 'right', mv: 1, at: clock + t }, t); if (see) for (let k = 0; k < 6; k++) stepPos(o, t + k * FR, FR); } };
  step(3000, true, 0); step(60000, false, 0); // 1分 見て いない
  stepPos(o, t += FR, FR); assert.ok(x - o.x < 2.5, `もどって すぐ ${(x - o.x).toFixed(1)}マス`);
  step(3000, true, 0);
  for (const clock of [-60000, 3.6e6]) { step(100, true, clock); step(1500, true, clock); assert.ok(x - o.x < 2, `時計 ${clock}: ${(x - o.x).toFixed(1)}マス`); }
});

test('自動追跡の さかい目: 少し ゆれても 止まる・走るを くり返さない。戦いに 入れる 所で 止まる', () => {
  assert.ok(FOLLOW_STOP < GO && GO < JOIN_NEAR, '止まって いる 所から そのまま 戦いに 入れる');
  assert.ok(RUN_OFF < RUN_ON - 0.5);
  const st = { on: false, far: false };
  assert.equal(followPace(st, GO - 0.05, 1.35), 0); assert.ok(followPace(st, GO + 0.05, 1.35) > 0);
  assert.ok(followPace(st, FOLLOW_STOP + 0.02, 1.35) > 0, '歩いて いる 間は すぐ 止まらない'); assert.equal(followPace(st, FOLLOW_STOP - 0.01, 1.35), 0);
  followPace(st, RUN_ON + 0.1, 1.35); assert.ok(st.far); followPace(st, RUN_ON - 0.3, 1.35); assert.ok(st.far); followPace(st, RUN_OFF - 0.01, 1.35); assert.ok(!st.far);
  for (let d = 0; d < 40; d += 0.05) for (const far of [false, true]) assert.ok(followPace({ on: true, far }, d, 1.35) <= 1.35 + 1e-9, 'いちばん 速い 時の 速さは 前と 同じ');
  // 向き: ななめで 毎コマ 入れかわらない・はっきり かわれば すぐ
  assert.equal(faceKeep('right', 0.7, 0.72), 'right'); assert.equal(faceKeep('down', 0.72, 0.7), 'down'); assert.equal(faceKeep('right', 0.1, -1), 'up'); assert.equal(faceKeep('up', -1, 0.2), 'left');
});

test('サーバー: 送った 人の 時計を そのまま 配る だけ。前の 版の 画面（時計なし）・へんな 値では つけない', async () => {
  const world = fixedWorld(11), A = await addPlayer(world, 'ソラ', 'c8_solitus'), B = await addPlayer(world, 'ママ', 'c8_solitus');
  joinParty(world, A.bot, B.bot); const s = A.bot.s; world.placeSession(B.bot.s, s.map, s.x, s.y, 'down', true);
  const seen = (m) => { A.bot.send({ t: 'move', x: s.x, y: s.y, dir: 'up', moving: false, seq: s.posSeq, ...m }); for (let i = 0; i < 3; i++) world.tick(50); return B.bot.msgs.filter((q) => q.t === 'snap').pop().players.find((p) => p.sid === s.id); };
  assert.equal(seen({ at: 1234.4 }).at, 1234);
  for (const m of [{}, { at: 'x' }, { at: null }, { at: {} }]) assert.ok(!('at' in seen(m)));
});

// 本物の Field.update と 世界を 仮の 時計で 回す: リーダーが 歩き、呼ばれた 人が 自動追跡
test('自動追跡: 角の ある 道を 歩いても、止まる・歩くを くり返さず、そばに いる', { timeout: 120000 }, async () => {
  const now0 = performance.now, doc = globalThis.document; let T = 1000;
  const world = fixedWorld(21), bots = [(await addPlayer(world, 'ソラ', 'c8_solitus')).bot, (await addPlayer(world, 'ママ', 'c8_solitus')).bot];
  joinParty(world, bots[0], bots[1]);
  const m = MAPS.cave_b1, free = (x, y) => x > 0 && y > 0 && x < m.w && y < m.h && !isBlocked(m, x, y, () => false) && !m.warpAt?.has(y * m.w + x) && !m.triggers.some((t) => x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h);
  const far = (a) => { const pr = new Map([[a.join(), null]]), q = [a]; for (const [x, y] of q) for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [x + c, y + d]; if (!pr.has(n.join()) && free(...n)) { pr.set(n.join(), [x, y]); q.push(n); } } const out = []; for (let c = q[q.length - 1]; c; c = pr.get(c.join())) out.unshift(c); return out; };
  let path = []; for (let y = 2; y < m.h; y += 5) for (let x = 2; x < m.w; x += 5) if (free(x, y)) { const p = far(far([x, y]).pop()); if (p.length > path.length) path = p; }
  assert.ok(path.length > 40);
  for (const b of bots) { world.placeSession(b.s, m.id, path[0][0] + 0.5, path[0][1] + 0.5, 'down', true); b.s.repelUntil = b.s.invuln = 1e15; }
  try {
    performance.now = () => T; globalThis.document = { getElementById: () => null, querySelector: () => null };
    const party = { leader: bots[0].s.id, members: bots.map((b) => ({ sid: b.s.id })) }, r = makeRng(5);
    const S = bots.map((b, i) => {
      const f = Object.create(Field.prototype), up = [], dn = []; let lu = 0, ld = 0; const late = () => 60 + (r.next() * 2 - 1) * 40;
      Object.assign(f, { me: { x: b.s.x, y: b.s.y, dir: 'down', moving: false, trail: [] }, others: new Map(), syms: new Map(), fchests: [], actors: new Map(), npcState: new Map(), labels: new Map(), bubbles: [], explored: {}, shakeT: 0, moveTimer: 0, touchCooldown: new Map(), scriptHidden: new Set(), leaderCrumbs: [], time: 0, view: '3d', slide: null, riding: null, flow: null, vw: 130, vh: 280, heroes: { settle() {} }, skyFx: {}, scale: 3, reveal() {}, loadExplored() {}, checkTouch() {} });
      f.game = { sid: b.s.id, party, me: b.s.char, follow: !!i, sky: { flying: false, blocksMove: () => false, frac: () => 0.4 }, visitingLeader: () => null, net: { send: (q) => up.push([lu = Math.max(lu, T + late()), q]) }, audio: { sfx() {} }, busy: false, invulnUntil: 1e15 };
      f.setMap(m.id, b.s.x, b.s.y, 'down'); f.game.posSeq = b.s.posSeq; f.lastSent = { x: b.s.x, y: b.s.y, moving: false };
      b.conn.send = (q) => { if (q.t === 'script') b.onMsg(JSON.parse(JSON.stringify(q))); if (q.t === 'snap') dn.push([ld = Math.max(ld, T + late()), JSON.parse(JSON.stringify(q))]); };
      return { b, f, up, dn };
    });
    let i = 1, tick = 0, stops = 0, was = false, worst = 0, end = 0;
    for (; T < 60000 && (!end || T < end + 2500); T += FR) {
      for (const c of S) { while (c.up.length && c.up[0][0] <= T) world.handle(c.b.s, c.up.shift()[1], c.b.conn); while (c.dn.length && c.dn[0][0] <= T) c.f.onSnap(c.dn.shift()[1]); }
      if ((tick += FR) >= 50) { world.tick(tick); tick = 0; for (const b of bots) b.flushQueue(); }
      const L = S[0].f.me, g = path[i]; let dir = { x: 0, y: 0 };
      if (g) { const dx = g[0] + 0.5 - L.x, dy = g[1] + 0.5 - L.y, d = Math.hypot(dx, dy); if (d < 0.14) i++; dir = { x: dx / d, y: dy / d }; } else end ||= T;
      S[0].f.update(FR, { dir, canMove: true, run: false }); S[1].f.update(FR, { dir: { x: 0, y: 0 }, canMove: true, run: false });
      const M = S[1].f.me; if (g && M.moving !== was) stops++; was = M.moving; worst = Math.max(worst, Math.hypot(M.x - L.x, M.y - L.y));
    }
    assert.ok(end, 'リーダーが 着いた'); assert.ok(stops <= 7, `止まる・歩くの 切りかわり ${stops}回（前は 60回ほど）`); assert.ok(worst < 5, `いちばん はなれた ${worst.toFixed(1)}`);
    const M = S[1].f.me, L = S[0].f.me; assert.ok(Math.hypot(M.x - L.x, M.y - L.y) < JOIN_NEAR && !M.moving, 'さいごは そばで 止まる');
  } finally { performance.now = now0; if (doc === undefined) delete globalThis.document; else globalThis.document = doc; }
});
