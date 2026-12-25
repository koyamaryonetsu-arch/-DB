// 時間の わな（world/traps.js）: 道は ふさがず、当たると 実害（HP・おそい・しばらくの 毒）。当たり方・守り・合図・無傷の 道
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS, isBlocked, trapGate, trapOut, effectiveTile } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { TRAPS, TRAP_EDGE, TRAP_REST, TRAP_BACK, TRAP_WARN, TRAP_SLOW, trapDamage, trapRest } from '../public/js/shared/data/traps.js';
import { DAY_MS, FIRE_HALF, firePhase, firePhaseMs } from '../public/js/shared/world/clock.js';
import { POISON_STEPS, POISON_EVERY, trapPoisonLeft, setTrapPoison, clearTrapPoison } from '../public/js/shared/trap-poison.js';
import { computeStats, fullHeal } from '../public/js/shared/stats.js';
import { partyOf, recruitNpc } from '../public/js/shared/world/party.js';
import { trapCells, trapState, trapPose, trapSlowRate, noteTraps } from '../public/js/client/trap-view.js';
import { trapShut } from './trap-util.js';
import { Bot } from './helpers.js';

const MAP_KIND = { castle_5f: 'fire', castle_7f: 'fire', tokei_2f: 'thud', tokei_5f: 'thud', tokei_7f: 'blade', c7_temple_7f: 'spout', c7s_light_7f: 'wave', c7i_castle_7f: 'icicle', c8a_palace_6f: 'sand', c8b_temple_6f: 'geyser', c8c_fort_6f: 'steam' };
const NARROW = ['c7_temple_7f', 'c7s_light_7f', 'c7i_castle_7f', 'c8a_palace_6f', 'c8b_temple_6f', 'c8c_fort_6f'];
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DAY0 = Math.ceil(1.8e12 / DAY_MS) * DAY_MS;

async function setup(seed = 5, names = ['ソラ']) {
  const clock = { now: DAY0 };
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false, now: () => clock.now });
  const bots = [];
  for (const n of names) {
    const bot = new Bot(world, n);
    await bot.login(); await bot.createAndPlay('warrior'); await bot.settle();
    bot.s.repelUntil = 1e15; bot.s.char.timeShift = 0; bot.s.char.tutorial = true;
    bots.push(bot);
  }
  return { world, clock, bots, bot: bots[0] };
}
// わなの マスと、その となりの 待てる ゆか
function spot(id) {
  const m = MAPS[id];
  for (const c of trapCells(m)) for (const [dx, dy] of D4) {
    const x = c.x + dx, y = c.y + dy;
    if (!isBlocked(m, x, y, () => false) && !trapGate(m, x, y) && !m.warpAt?.has(y * m.w + x)) return { m, c, side: { x, y } };
  }
  throw new Error(id);
}
// flag の わなが 出て から ms ミリびょうの 時こくへ（今より あと）
function toPhase(clock, flag, ms) {
  const want = (flag === '@fireA' ? 0 : FIRE_HALF) + ms, cyc = FIRE_HALF * 2;
  clock.now += ((want - ((clock.now - DAY0) % cyc)) + cyc) % cyc || cyc;
}
const put = (bot, id, p) => { const s = bot.s; bot.world.placeSession(s, id, p.x + 0.5, p.y + 0.5, 'up', true); s.busy = null; bot.msgs.length = 0; };
const step = (bot, p, follow = false) => bot.world.onMove(bot.s, { x: p.x + 0.5, y: p.y + 0.5, dir: 'up', moving: true, follow });
const hurts = (bot, kind = 'trap') => bot.msgs.filter((m) => m.t === 'hurt' && m.kind === kind);
// 守りの 時間（もどった 直後）を すごして、わなが 出て 1秒の ところで ふむ
function hitOn(bot, clock, id, over = {}) {
  const { m, c, side } = spot(id);
  put(bot, id, side);
  bot.world.tick(0);
  clock.now += TRAP_BACK + 1;
  toPhase(clock, c.flag, over.at ?? 1000);
  step(bot, c, over.follow);
  return { m, c, side };
}

test('わなは 11枚・159マス。どれも 道を ふさがない・表（data/traps.js）に ある。いつでも 立てる 所を さがす 問いには ふさがり', () => {
  let n = 0;
  for (const [id, kind] of Object.entries(MAP_KIND)) {
    const m = MAPS[id];
    assert.ok(trapCells(m).length, id);
    for (const c of trapCells(m)) {
      n++;
      const on = (f) => f === c.flag, off = (f) => f !== c.flag;
      assert.equal(c.tr.kind, kind, id);
      assert.ok(TILE_INFO[c.tile].solid && trapOut(m, c.x, c.y, on) === c.tile && trapOut(m, c.x, c.y, off) === null);
      assert.ok(!isBlocked(m, c.x, c.y, on) && !isBlocked(m, c.x, c.y, off), `${id} (${c.x},${c.y})`);
      assert.ok(isBlocked(m, c.x, c.y, () => true), '歩く 人・宝箱は わなの 上に 来ない');
    }
  }
  assert.equal(n, 159);
  // 謎の 炎（6階の 凍る 炎・7階の 大門）は、わなでは なく ふさがりの まま
  const m6 = MAPS.castle_6f, fire6 = [];
  for (let y = 0; y < m6.h; y++) for (let x = 0; x < m6.w; x++) if (effectiveTile(m6, x, y, () => false) === T.FIRE_PILLAR) fire6.push([x, y]);
  assert.ok(fire6.length && fire6.every(([x, y]) => isBlocked(m6, x, y, () => false) && !trapGate(m6, x, y)));
});

test('当たり方: 9つの わなの 強さ・おそさ・毒は 表の とおり。引っこんで いる 時と、出た 直後・引っこむ 直前は 当たらない', async () => {
  const want = { fire: [0.10], thud: [0.12, 2000], blade: [0.12], spout: [0.05, 3000], wave: [0.05, 3000], icicle: [0.08, 3000], sand: [0.04, 4000], geyser: [0.08, 0, true], steam: [0.08, 0, true] };
  for (const t of Object.values(TRAPS)) assert.deepEqual([t.rate, t.slow || 0, !!t.poison], [want[t.kind][0], want[t.kind][1] || 0, !!want[t.kind][2]], t.kind);
  const { bot, clock, world } = await setup();
  const ch = bot.s.char;
  for (const [id, kind] of Object.entries(MAP_KIND)) {
    fullHeal(ch); bot.s.slowUntil = 0;
    const max = computeStats(ch).maxHp, tr = Object.values(TRAPS).find((t) => t.kind === kind);
    hitOn(bot, clock, id);
    assert.equal(ch.hp, max - trapDamage(max, tr.rate), `${id}: ${tr.rate}`);
    const [h] = hurts(bot);
    assert.ok(h.trap === kind && h.text === tr.text && (h.slow || 0) === (tr.slow || 0), id);
    assert.equal(Math.max(0, bot.s.slowUntil - clock.now), tr.slow || 0);
    assert.equal(trapPoisonLeft(ch) > 0, !!tr.poison, `${id}: 毒`);
    assert.ok(!ch.status?.poison, '戦いの 毒には さわらない');
    for (const at of [TRAP_EDGE - 20, FIRE_HALF - TRAP_EDGE + 20, FIRE_HALF + 1000]) {
      fullHeal(ch);
      hitOn(bot, clock, id, { at });
      assert.equal(ch.hp, max, `${id}: ${at} ミリびょう では 当たらない`);
    }
  }
  void world;
});

test('守り: 当たって 1.5秒は 当たらない・同じ マスに 立って いる 間は 1回だけ・立って いる 間に 出ても 当たる', async () => {
  const { bot, clock, world } = await setup();
  const ch = bot.s.char;
  const run = (ms) => { for (let t = 0; t < ms; t += 50) { clock.now += 50; world.tick(50); } };
  const { c, side } = hitOn(bot, clock, 'castle_5f');
  assert.equal(hurts(bot).length, 1);
  step(bot, side); step(bot, c); // すぐ もどって また ふむ
  assert.equal(hurts(bot).length, 1, `${TRAP_REST} ミリびょうは 当たらない`);
  run(FIRE_HALF * 6);
  assert.equal(hurts(bot).length, 2, 'また ふんだ マスに 立って いて 1回だけ（ずっと 立って いても ふえない）');
  // 引っこんで いる 間に のって、立って いる 間に 出る
  fullHeal(ch); put(bot, 'castle_5f', side); world.tick(0); clock.now += TRAP_BACK + 1;
  toPhase(clock, c.flag, FIRE_HALF + 1500);
  step(bot, c); assert.equal(hurts(bot).length, 0);
  run(FIRE_HALF);
  assert.equal(hurts(bot).length, 1, '立って いる 間に 出ても 当たる');
});

test('おそく なって いる 間は 次の わなに つづけて 当たらない。よけずに 通っても へりは どの 階も 同じ くらい（1マス道の 6枚は 24%まで）で、0には ならない', async () => {
  for (const tr of Object.values(TRAPS)) assert.equal(trapRest(tr), Math.max(TRAP_REST, tr.slow || 0), tr.kind);
  const { world, clock, bot } = await setup(9);
  const MS = 50;
  for (const id of NARROW) {
    const order = corridorCells(id), seen = [];
    for (const v of [4.6, RUN]) for (let d = 0; d < FIRE_HALF * 2; d += 200) {
      put(bot, id, order[0]);
      const s = bot.s; fullHeal(s.char); s.slowUntil = 0;
      s.trapMap = id; s.trapSafe = 0; s.trapSpot = null;
      toPhase(clock, '@fireA', d);
      let n = 0, slowTill = 0;
      for (let len = 0; len < order.length; len += (v * (clock.now < slowTill ? TRAP_SLOW : 1) * MS) / 1000) {
        step(bot, order[Math.floor(len)]); world.tick(MS);
        if (hurts(bot).length > n) { n++; assert.ok(clock.now >= slowTill, `${id}: おそい 間に また 当たった`); slowTill = s.slowUntil; }
        clock.now += MS; s.busy = null;
      }
      seen.push(n * TRAPS[trapCells(MAPS[id])[0].tile].rate);
    }
    assert.ok(Math.max(...seen) <= 0.24 + 1e-9, `${id}: いちばん へって ${Math.max(...seen)}`);
    assert.ok(seen.reduce((a, b) => a + b) / seen.length >= 0.04, `${id}: 実害は ある`);
  }
});

test('当てない: 台本や 戦いの 間と その 直後・切れて いる 間と もどった 直後・空の 上・「ついていく」の 人', async () => {
  const { bots: [papa, kid], clock, world } = await setup(7, ['ソラ', 'ユイ']);
  const { c, side } = spot('castle_5f');
  const run = (b, ms) => { for (let t = 0; t < ms; t += 50) { clock.now += 50; world.tick(50); } };
  for (const [name, on, off] of [['台本・戦い', (s) => { s.busy = 'battle'; }, (s) => { s.busy = null; }], ['切れて いる', (s) => { s.away = true; s.awayAt = clock.now; }, (s) => { s.away = false; s.awayAt = 0; }]]) {
    fullHeal(papa.s.char); put(papa, 'castle_5f', side); world.tick(0); put(papa, 'castle_5f', c); on(papa.s);
    run(papa, FIRE_HALF * 4);
    assert.equal(hurts(papa).length, 0, name);
    toPhase(clock, c.flag, 400); world.tick(0); off(papa.s);
    run(papa, 1600);
    assert.equal(hurts(papa).length, 0, `${name}: もどった 直後の ${TRAP_BACK} ミリびょうは 守る`);
    run(papa, FIRE_HALF * 2);
    assert.equal(hurts(papa).length, 1, `${name}: その あとは 当たる`);
  }
  papa.s.flying = true; put(papa, 'castle_5f', side); papa.s.flying = true; world.tick(0); clock.now += TRAP_BACK + 1; toPhase(clock, c.flag, 1000);
  papa.s.x = c.x + 0.5; papa.s.y = c.y + 0.5; world.tick(0);
  assert.equal(hurts(papa).length, 0, '空の 上'); papa.s.flying = false;
  // ついていく: 当たらない。自分で 歩くと 当たる。さそった 人（リーダー）が 当たっても 家族は へらない（家族別々）
  papa.send({ t: 'party', action: 'invite', sid: kid.s.id }); kid.send({ t: 'party', action: 'accept' });
  assert.equal(partyOf(world, kid.s).leader, papa.s.id);
  fullHeal(papa.s.char); fullHeal(kid.s.char);
  const max = computeStats(kid.s.char).maxHp;
  put(papa, 'castle_5f', side);
  hitOn(kid, clock, 'castle_5f', { follow: true });
  assert.equal(kid.s.char.hp, max, 'ついていく 人は 当たらない');
  hitOn(kid, clock, 'castle_5f');
  assert.ok(kid.s.char.hp < max && papa.s.char.hp === computeStats(papa.s.char).maxHp, '当たった 本人だけ へる');
  fullHeal(kid.s.char);
  hitOn(papa, clock, 'castle_5f');
  assert.ok(papa.s.char.hp < computeStats(papa.s.char).maxHp && kid.s.char.hp === max, 'リーダーが 当たっても 家族は へらない');
});

test('仲間: リーダーが 当たると いっしょに 歩く 仲間も。HPは 1のこり、わなで 全滅しない。たおれて いる 仲間は そのまま（毒も つかない）', async () => {
  const { bot, clock, world } = await setup();
  const p = partyOf(world, bot.s);
  recruitNpc(world, bot.s, 'mage');
  if (!p.supports.length) { const base = structuredClone(bot.s.char); base.id = 'x1'; base.name = '仲間'; p.supports.push({ key: 'x1', kind: 'npc', char: base, owner: bot.s.id }); }
  const down = structuredClone(p.supports[0].char); down.name = '休み'; down.hp = 0;
  p.supports.push({ ...p.supports[0], key: 'x2', char: down });
  const ch = bot.s.char, sup = p.supports[0].char;
  fullHeal(ch); fullHeal(sup);
  hitOn(bot, clock, 'c8b_temple_6f');
  assert.ok(sup.hp < computeStats(sup).maxHp && trapPoisonLeft(sup) === POISON_STEPS, '仲間も');
  assert.ok(down.hp === 0 && !trapPoisonLeft(down), 'たおれて いる 仲間');
  for (let i = 0; i < 80; i++) hitOn(bot, clock, i % 2 ? 'c8b_temple_6f' : 'tokei_2f');
  assert.ok(ch.hp === 1 && sup.hp === 1 && down.hp === 0, 'HPは 1のこる');
});

test('しばらくの 毒: 20歩の 間、4歩ごとに 最大HPの 2%。自然に 消える・どくけしそうと 全回復で 消える・セーブに 入らない・戦いの 毒は そのまま', async () => {
  const { bot, clock, world } = await setup();
  const ch = bot.s.char;
  ch.level = 40; fullHeal(ch);
  const max = computeStats(ch).maxHp, one = Math.max(1, Math.round(max * 0.02));
  assert.ok(max >= 50);
  put(bot, 'overworld', { x: 20, y: 110 });
  const m = MAPS.overworld, has = world.hasFlagFn(bot.s);
  let a = null;
  for (let y = 90; y < 125 && !a; y++) for (let x = 10; x < 40 && !a; x++) if (!isBlocked(m, x, y, has) && !isBlocked(m, x + 1, y, has) && !m.warpAt.has(y * m.w + x) && !m.warpAt.has(y * m.w + x + 1)) a = { x, y };
  put(bot, 'overworld', a);
  setTrapPoison(ch);
  assert.ok(!JSON.stringify(world.data.characters[ch.id]).includes('trapPoison') && !ch.status?.poison, 'セーブに 入らない');
  const hp = ch.hp;
  for (let i = 1; i <= POISON_STEPS + 6; i++) {
    bot.s.busy = null;
    step(bot, { x: a.x + (i % 2), y: a.y });
    assert.equal(ch.hp, hp - one * Math.min(POISON_STEPS / POISON_EVERY, Math.floor(i / POISON_EVERY)), `${i}歩`);
    assert.equal(trapPoisonLeft(ch), Math.max(0, POISON_STEPS - i));
  }
  assert.equal(hurts(bot, 'trapPoison').length, 5);
  setTrapPoison(ch); fullHeal(ch); assert.equal(trapPoisonLeft(ch), 0, '全回復で 消える');
  // どくけしそう
  setTrapPoison(ch); ch.items = [{ id: 'antidote', n: 2 }, ...ch.items.filter((x) => x.id !== 'antidote')];
  bot.s.busy = null; bot.msgs.length = 0;
  bot.send({ t: 'menu', action: 'useItem', id: 'antidote', target: 'self' });
  assert.equal(trapPoisonLeft(ch), 0, 'どくけしそうで 消える');
  assert.equal(ch.items.find((x) => x.id === 'antidote')?.n, 1);
  ch.status = { poison: true }; setTrapPoison(ch); clearTrapPoison(ch);
  assert.ok(ch.status.poison, '戦いの 毒は そのまま');
});

test('画面: 出る 0.6秒 前から 合図・当たる 間は いつも 絵が 出て いる・おそい 間は 半分の 速さ・しるしは サーバーの snap から', async () => {
  const frac = (ms) => ((ms % DAY_MS) + DAY_MS) % DAY_MS / DAY_MS;
  for (const c of [{ flag: '@fireA', p: 0 }, { flag: '@fireB', p: 1 }]) for (const tr of Object.values(TRAPS)) for (let ms = 7; ms < FIRE_HALF * 2; ms += 20) {
    const st = trapState(frac(ms), c.flag), e = ms % FIRE_HALF, on = Math.floor(ms / FIRE_HALF) === c.p;
    assert.equal(st.on, on); assert.equal(st.cue > 0, !on && e > FIRE_HALF - TRAP_WARN, `${ms}`);
    const pose = trapPose(tr, st, ms);
    if (on) assert.ok(pose.show);
    if (on && e >= TRAP_EDGE && e <= FIRE_HALF - TRAP_EDGE) assert.equal(Math.abs(pose.up), 0, '当たる 間は 出きって いる');
    if (!on && !st.cue) assert.ok(!pose.show);
  }
  assert.equal(trapSlowRate({ trapSlowT: 100 }), TRAP_SLOW); assert.equal(trapSlowRate({ trapSlowT: 0 }), 1); assert.equal(TRAP_SLOW, 0.5);
  const f = { game: {} }; noteTraps(f, [1500, 1]); assert.ok(f.trapSlowT === 1500 && f.trapPo); noteTraps(f, undefined); assert.ok(!f.trapSlowT && !f.trapPo);
  const { bot, clock, world } = await setup();
  hitOn(bot, clock, 'c7_temple_7f'); bot.msgs.length = 0; world.tick(100); world.tick(100);
  assert.ok(bot.msgs.find((m) => m.t === 'snap').tr[0] > 0, 'おそい のこりが とどく');
});

// ───── 無傷の 道 ─────
const RUN = 4.6 * 1.35; // client/field.js の SPEED × RUN
function corridorCells(id) { // 1マス道: はしから はしまでの マス { x, y, f: わなの 組 / null }
  const m = MAPS[id], cells = trapCells(m), at = new Map(cells.map((c) => [`${c.x},${c.y}`, c.flag]));
  let best = null;
  for (const c of cells) for (const to of cells) { // いちばん 遠い 2つの 間の 道
    const prev = new Map([[`${c.x},${c.y}`, null]]), q = [[c.x, c.y]];
    while (q.length) { const [x, y] = q.shift(); if (x === to.x && y === to.y) break; for (const [dx, dy] of D4) { const k = `${x + dx},${y + dy}`; if (prev.has(k) || isBlocked(m, x + dx, y + dy, () => false)) continue; prev.set(k, `${x},${y}`); q.push([x + dx, y + dy]); } }
    const path = []; for (let k = `${to.x},${to.y}`; k; k = prev.get(k)) { const [x, y] = k.split(',').map(Number); path.unshift({ x, y, f: at.get(k) || null }); }
    if (!best || path.filter((c) => c.f).length > best.filter((c) => c.f).length) best = path;
  }
  return best;
}
const corridor = (id) => corridorCells(id).map((c) => c.f);
const harm = (flag, t) => firePhase((t % DAY_MS) / DAY_MS) === (flag === '@fireA' ? 0 : 1) && (() => { const e = firePhaseMs((t % DAY_MS) / DAY_MS); return e >= TRAP_EDGE && e <= FIRE_HALF - TRAP_EDGE; })();
function clean(path, t0) { let t = t0; for (const f of path) { const t1 = t + 1000 / RUN; if (f) for (let q = t; q <= t1; q += 10) if (harm(f, q)) return false; t = t1; } return true; }
test('1マス道の 6枚: さいしょの 組が 引っこんだのを 見て 走れば、行きも 帰りも 1回も 当たらずに 走りぬけられる（はばは 0.5秒 いじょう）', () => {
  for (const id of NARROW) {
    const p = corridor(id);
    assert.equal(p.filter(Boolean).length, trapCells(MAPS[id]).length, `${id}: 全部 通る`);
    for (const [nm, path] of [['行き', p], ['帰り', [...p].reverse()]]) {
      const gone = path[0] === '@fireA' ? FIRE_HALF : FIRE_HALF * 2; // さいしょの 組が 引っこむ 時こく
      const ok = [];
      for (let d = 0; d < FIRE_HALF; d += 50) if (clean(path, gone + d)) ok.push(d);
      assert.ok(ok.length * 50 >= 500, `${id} ${nm}: ${ok[0]}〜${ok.at(-1)}`);
    }
  }
});

test('1マス道の 6枚を 本当の サーバーで 走る: よい 時に 出れば 無傷・出て いる 時に つっこむと 当たる', async () => {
  const { world, clock, bot } = await setup(8);
  const MS = 50;
  for (const id of NARROW) for (const back of [false, true]) {
    const m = MAPS[id], cells = trapCells(m), order = corridorCells(id);
    if (back) order.reverse();
    const first = cells.find((c) => c.x === order[0].x && c.y === order[0].y), other = first.flag === '@fireA' ? '@fireB' : '@fireA';
    // 出発の 時こく d（さいしょの 組が 引っこんで から）ごとの 当たった 回数
    const run = (d) => {
      put(bot, id, order[0]);
      const s = bot.s; s.x = order[0].x + 0.5; s.y = order[0].y + 0.5;
      fullHeal(s.char); s.slowUntil = 0; clearTrapPoison(s.char);
      s.trapMap = id; s.trapSafe = 0; s.trapSpot = null;
      toPhase(clock, other, d);
      for (let len = 0; len < order.length; len += (RUN * MS) / 1000) {
        const c = order[Math.floor(len)];
        step(bot, c); world.tick(MS); clock.now += MS;
        s.busy = null;
      }
      return hurts(bot).length;
    };
    const good = [];
    for (let d = 0; d < FIRE_HALF; d += 100) if (run(d) === 0) good.push(d);
    assert.ok(good.length >= 5, `${id} ${back ? '帰り' : '行き'}: ${good}`);
    assert.ok(run(FIRE_HALF + 600) > 0, `${id}: 出て いる 時に つっこむと 当たる`);
  }
});

test('11枚とも: わなの マスは となりに いつも 待てる ゆか・待って 進めば 無傷で どこへでも 行ける', () => {
  for (const id of Object.keys(MAP_KIND)) {
    const m = MAPS[id], cells = trapCells(m);
    const world = (ph) => (f) => (f === '@fireA' ? ph === 0 : f === '@fireB' ? ph === 1 : false);
    // じょうたい（マス・じゅんばん）の さがし: 待つ ＝ じゅんばんが かわる。出て いる わなへは 入らない・上で 待たない
    const start = spot(id).side, seen = new Set(), q = [[start.x, start.y, 0], [start.x, start.y, 1]];
    while (q.length) {
      const [x, y, ph] = q.shift(), k = `${x},${y},${ph}`;
      if (seen.has(k) || m.warpAt?.has(y * m.w + x)) continue;
      seen.add(k);
      if (!trapGate(m, x, y)) q.push([x, y, 1 - ph]);
      for (const [dx, dy] of D4) if (!trapShut(m, x + dx, y + dy, world(ph))) q.push([x + dx, y + dy, ph]);
    }
    for (const c of cells) {
      const free = D4.filter(([dx, dy]) => !isBlocked(m, c.x + dx, c.y + dy, () => false));
      if (!free.some(([dx, dy]) => seen.has(`${c.x + dx},${c.y + dy},0`))) continue; // ほかの しかけの むこう
      assert.ok(seen.has(`${c.x},${c.y},${c.flag === '@fireA' ? 1 : 0}`), `${id} (${c.x},${c.y})`);
      const other = cells.filter((k) => k.flag !== c.flag);
      assert.ok(!other.some((k) => Math.abs(k.x - c.x) + Math.abs(k.y - c.y) === 1), `${id} (${c.x},${c.y}): ちがう 組は となりあわない`);
    }
  }
});
