// 家族ダンジョンの 安全: サーバーが とちゅうで 止まっても 元の 場所と 持ち物が 無事・切れて もどったら 続きから・レベル差・馬車と 仲間・途中で 帰る
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { FAMILY_DUNGEON_OPEN, FD_LOBBY, isFdMap, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';
import { FD_IN, FD_OUT } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, joinFdRun, leaveFd, fdInside, fdRunOf } from '../public/js/shared/world/family-dungeon.js';
import { syncParty, partyOf } from '../public/js/shared/world/party.js';
import { fixedWorld } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { compareChar } from '../tools/save-compat.mjs';
import { crew, dress, playRun, tick } from './famdun-play.js';

const backAt = FAMILY_DUNGEON_OPEN ? FD_IN : FD_OUT; // 旗が 閉じて いる 間は 門の 前

test('サーバーが とちゅうで 止まっても: 部屋・主・戦い・終わりの 部屋・広間の どこからでも、持ち物は そのまま、歩ける 所から。よそから 来た 人は 元の 場所', async () => {
  for (const stop of ['room', 'chase', 'fight', 'chest', 'lobby']) {
    let data = null, before = null, home = null;
    const cut = (world, bots) => { world.saveNow({ urgent: true }); data = JSON.parse(JSON.stringify(world.data)); before = Object.fromEntries(bots.map((b) => [b.s.charId, b.s.char.name])); home = bots.map((b) => b.s.char.soloPos || null); };
    if (stop === 'lobby') { const { world, bots } = await crew(31, 2); for (const b of bots) world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y, 'up', true); await tick(world, bots, 3); cut(world, bots); }
    else await playRun(33, 2, { rooms: ['catch'], on: async (p, k, ph) => { if (!data && (stop === 'room' ? k === 30 : ph === stop)) { cut(p.world, p.bots); if (!p.run.hall) p.run.hall = { ph: 'chest' }; } } });
    assert.ok(data, stop);
    const old = Object.fromEntries(Object.entries(data.characters).map(([id, c]) => [id, c]));
    const world = fixedWorld(1, { data: JSON.parse(JSON.stringify(data)) }), ids = Object.keys(before), bots = [];
    for (const [i, id] of ids.entries()) {
      const b = new Bot(world, before[id]); await b.login(); b.send({ t: 'play', id }); await b.settle(); bots.push(b);
      const s = b.s, h = home[i];
      assert.ok(s.inWorld, `${stop}: 始められる`);
      assert.deepEqual(compareChar(old[id], s.char), [], `${stop}: 持ち物`);
      assert.deepEqual([s.map, s.x, s.y], h ? [h.map, h.x, h.y] : [backAt.map, backAt.x, backAt.y], `${stop}: ${i}番目の 人の 場所`);
      const x = Math.floor(s.x), y = Math.floor(s.y); assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => !isBlocked(MAPS[s.map], x + a, y + c, () => true)), '歩ける');
    }
    await tick(world, bots, 40); assert.ok(bots.every((b) => !isFdRunMap(b.s.map) && !b.s.busy));
  }
});
test('通信が 切れて もどる: 少しなら 続きから・長く たったら 広間（門）から。家族が 中に いれば また 入れる。途中で 帰っても 残りの 人は 続く', async () => {
  let step = 0, back = null, seat = null;
  const r = await playRun(41, 3, { rooms: ['sync', 'oni'], on: async (p, k, ph) => {
    const B = p.bots[1], w = p.world;
    if (step === 0 && k === 40) { step = 1; seat = [B.s.map, B.s.charId]; w.offline = false; w.awayMs = 10 * 60 * 1000; w.disconnect(B.s, B.s.conn); assert.ok(B.s.away); }
    else if (step === 1 && k === 120) { step = 2; back = new Bot(w, 'ママ'); await back.login(); back.send({ t: 'play', id: seat[1] }); assert.ok(back.s.inWorld && !back.s.away && back.s.map === seat[0], '続きから'); assert.equal(fdRunOf(w, back.s), p.run); p.bots[1] = back; w.offline = true; }
    else if (step === 2 && ph === 'oni') { step = 3; leaveFd(w, p.bots[1].s); assert.equal(p.bots[1].s.map, FD_LOBBY); assert.equal(fdInside(w, p.run).length, 2); }
    else if (step === 3 && ph === 'chase') { step = 4; joinFdRun(w, p.run, p.bots[1].s); assert.ok(isFdRunMap(p.bots[1].s.map)); }
  } });
  assert.equal(step, 4); assert.ok(r.ok, JSON.stringify(r.log)); assert.equal(r.run.hall.people.length, 3);
});
test('レベル差が 大きい 家族（34と150）・よその パーティーの 人・馬車と 仲間を 連れた 人・夜: 終わりまで できて、仲間の 並びは そのまま', async () => {
  for (const star of [1, 2]) {
    let keep = null, night = 0, fights = 0;
    const r = await playRun(51 + star, 3, { star, lv: 34, on: async (p, k) => {
      if (k === 0) { dress(p.bots[1].s.char, 1, 150); const c = p.bots[0].s.char, F = JSON.parse(fs.readFileSync(new URL('./fixtures/typical-ch4-seed41.json', import.meta.url), 'utf8'));
        c.companions = F.companions; c.partyKeys = F.companions.slice(0, 3).map((x) => x.key); c.wagonKeys = F.companions.slice(3, 5).map((x) => x.key); syncParty(p.world, partyOf(p.world, p.bots[0].s)); keep = p.bots.map((b) => JSON.stringify([b.s.char.partyKeys, b.s.char.wagonKeys, b.s.char.guests, b.s.char.companions])); const t = p.world.now; p.world.now = () => t.call(p.world) + 11 * 3600000; night = 1; }
      for (const b of p.world.battles.values()) { assert.ok(b.battle.allies.every((a) => a.kind === 'player'), '仲間は 戦いに いない'); fights++; }
    } });
    assert.ok(fights);
    assert.ok(r.ok && night, `★${star} ${JSON.stringify(r.log)}`);
    assert.deepEqual(r.bots.map((b) => JSON.stringify([b.s.char.partyKeys, b.s.char.wagonKeys, b.s.char.guests, b.s.char.companions])), keep);
  }
});

test('力が 足りない 家族でも 止まらない: 負けても 逃げても 主の 減った 体力は そのまま 続きから（主の 強さは かえない）。逃げた あとは 出口から 帰れる', async () => {
  const seen = []; let fled = 0, last = null, no = 0;
  const r = await playRun(73, 2, { lv: 20, rooms: ['sync'], on: async (p) => {
    const st = p.run.st, b = [...p.world.battles.values()][0]?.battle;
    if (b && b !== last) { last = b; no++; seen.push([!!st.last, b.enemies[0].maxHp, b.enemies[0].hp / b.enemies[0].maxHp]); }
    if (b && no === 1 && !fled && b.enemies[0].hp < b.enemies[0].maxHp * 0.95) { fled = b.enemies[0].hp / b.enemies[0].maxHp; const a = b.allies.find((x) => x.alive); b.pendingEnd = { outcome: 'flee' }; assert.ok(a && b.canFlee); }
  } });
  assert.ok(r.ok, JSON.stringify(r.log)); assert.ok(fled && r.log.some((l) => l[0] === 'again'));
  assert.ok(Math.abs(seen[1][2] - fled) < 0.03, '続きの 体力');
  for (let i = 1; i < seen.length; i++) { assert.equal(seen[i][1], seen[0][1], '主の 強さは 同じ'); assert.ok(seen[i][2] <= seen[i - 1][2] + 1e-9); }
});
