// 家族ダンジョンの 練習（1人でも）: ごほうび なし・記録 なし・何も へらない。world/fd-practice.js
//   3つの 扉 × 勝ち・負け・やめる・切れて もどる・読みこみ直す・サーバーの 入れ直し で、前と 後の セーブが（いる 場所の ほか）まったく 同じ
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LIST, FD_LOBBY, fdEnc, isFdRunMap, markClear, clearedOf, bestOf } from '../public/js/shared/data/family-dungeon.js';
import { FD_IN, LOBBY_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, joinFdRun, fdInside, fdRunOf, fdPrize, fdEscape, leaveFd, endFd, takeAndLeave } from '../public/js/shared/world/family-dungeon.js';
import { startFixedBattle, joinBattle } from '../public/js/shared/world/battles.js';
import { bonk } from '../public/js/shared/world/qv-scenes-fd-rooms.js';
import { realData, applyCaps } from '../public/js/shared/world/level-cap.js';
import { itemCount, addItem, computeStats } from '../public/js/shared/stats.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { answerWarp } from '../public/js/shared/world/warp-ask.js';
import { answerRide } from '../public/js/shared/world/travel.js';
import { inviteFamily } from '../public/js/shared/world/family-call.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';
import { fixedWorld } from './c9a-play.js';
import { answers, joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { crew, extra, playRun, tick, sceneOf, dress } from './famdun-play.js';
import { playSide, cutLine as cutSide, comeBack as backSide } from './famact-play.js';
import { playRace, cutLine as cutRace, comeBack as backRace } from './race-play.js';

const R = LOBBY_ROOM, HERB = 'herb';
const clone = (o) => JSON.parse(JSON.stringify(o));
// 今 書かれる セーブ（家族の 記録も ぜんぶ）。いる 場所・最後に 遊んだ 時だけ のぞく
const save = (data) => { const d = clone(data); for (const c of Object.values(d.characters)) { delete c.pos; delete c.lastPlayed; } return d; };
const now = (world) => save(realData(world.data));
// 半端な HP・MP・毒と、道具・お金を 持った 人で 始める
function hurt(bots) { bots.forEach((b, i) => { const c = b.s.char; c.hp = 7 + i; c.mp = 3 + i; c.status = { poison: true }; c.gold = 1234; addItem(c, HERB, 3); c.quests = { ...(c.quests || {}), fdSeen: 1 }; }); }
async function lobby(seed, n, lv) { const o = await crew(seed, n, lv); hurt(o.bots); for (const b of o.bots) { b.s.char.vehicles = ['horse', 'carpet']; o.world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); answers(b, [['もう一度', 1]]); } for (const b of o.bots) { b.send({ t: 'quit' }); b.send({ t: 'play', id: b.char.id }); await b.settle(); } for (const b of o.bots.slice(1)) await joinParty(o.world, o.bots[0], b); await tick(o.world, o.bots, 3); return o; } // 入り直す 時に 必ず つく しるし・図鑑の 品（練習と 関係ない）を 先に つけて おく
// 中で できる 事を ひととおり: 痛い 目に あう・薬草を 使う・歩く・設定は さわらない
async function mess(world, b) {
  const c = b.s.char, n = itemCount(c, HERB); c.hp = Math.max(1, c.hp - 40);
  const from = b.msgs.length; b.send({ t: 'menu', action: 'useItem', id: HERB, ref: 'self' });
  assert.ok(b.msgs.slice(from).some((m) => m.t === 'menuRes' && m.ok), '薬草は 使える'); assert.equal(itemCount(c, HERB), n, '本物は へらない');
  assert.equal(b.char.items.find((e) => e.id === HERB)?.n || 0, n - 1, '画面の 数は へる');
  b.send({ t: 'explored', map: b.s.map, data: 'x' });
}
const inPrac = (b, run) => { assert.ok(b.s.prac && isFdRunMap(b.s.map) && fdRunOf(b.s.w || run.w, b.s) === run); };

test('森: 1人で 始めから 終わりまで 勝っても、2人で 勝っても、前と 後の セーブは まったく 同じ。広間で「練習　おわり」、クリアの 部屋へは 行かない', async () => {
  for (const [n, star] of [[1, 1], [2, 2]]) {
    let was = null, mid = 0;
    const r = await playRun(300 + n, n, { star, prac: true, rooms: ['catch'], before: (w, bots) => { hurt(bots); bots.forEach((b) => answers(b, [['もう一度', 1]])); was = now(w); },
      on: async (p, k, ph) => { if (k % 200 === 0) { assert.deepEqual(now(p.world), was, `${ph}: とちゅうの セーブ`); mid++; } if (k === 20) { assert.ok(p.bots.every((b) => b.s.char.hp === computeStats(b.s.char).maxHp), '全快で 始まる'); await mess(p.world, p.bots[0]); } if (ph === 'fight') for (const c of p.world.battles.values()) assert.ok(c.opts.prac && c.battle.noHira); } });
    assert.ok(r.over && mid > 3 && r.log.some(([p]) => p === 'won'), JSON.stringify(r.log)); assert.ok(!r.run.hall);
    await tick(r.world, r.bots, 20);
    for (const b of r.bots) { assert.equal(b.s.map, FD_LOBBY); assert.ok(!b.s.prac && !b.s.busy); assert.ok(b.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes('練習　おわり') && JSON.stringify(m.steps).includes('タイム')));
      const ends = b.msgs.filter((m) => m.t === 'battleEnd' && m.outcome === 'win'); assert.equal(ends.length, 2); assert.ok(ends.every((m) => m.lines.some((l) => l.includes('練習なので')) && !m.levelUp)); }
    assert.deepEqual(now(r.world), was);
  }
});
test('竜のとりで: 勝ち → 広間の 窓・負け → もう一度 → やめる。レース: 勝ち・負け・もう一度・3レース → 広間へ。どれも セーブは 同じ', async () => {
  { const o = await lobby(311, 1), was = now(o.world), run = startFdRun(o.world, o.bots.map((b) => b.s), 'side', 1, true), p = await playSide({ crew: o, run, skill: 1, star: 1, on: () => !run.st?.goal?.all || undefined });
    for (let i = 0; i < 200 && isFdRunMap(o.bots[0].s.map); i++) await tick(o.world, o.bots);
    assert.equal(p.st.ph, 'win'); assert.equal(o.bots[0].s.map, FD_LOBBY); assert.ok(!run.hall); await tick(o.world, o.bots, 20); assert.ok(o.bots[0].msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes('練習　おわり'))); assert.deepEqual(now(o.world), was); }
  { const o = await lobby(312, 1), s = o.bots[0].s, was = now(o.world), run = startFdRun(o.world, [s], 'side', 1, true); let over = 0;
    await playSide({ crew: o, run, skill: 0, again: false, maxMin: 6, on: () => { for (const q of run.st.ps.values()) if (q.hp > 1 && !over) q.hp = 1; if (run.st.over) { over++; return false; } } });
    assert.ok(over, 'ゲームオーバー'); assert.deepEqual(now(o.world), was); const st = run.st; o.world.handle(s, { t: 'fa', e: [['R']] }, o.bots[0].conn); assert.ok(run.st !== st && run.prac && s.prac, 'もう一度も 練習');
    o.world.handle(s, { t: 'fa', e: [['q']] }, o.bots[0].conn); assert.equal(s.map, FD_LOBBY); assert.ok(!s.prac); assert.deepEqual(now(o.world), was); }
  for (const [mode, races, skill, seed] of [['family', 1, 1, 3], ['boss', 1, 1, 4], ['family', 1, 0, 5], ['family', 3, 1, 6]]) {
    const o = await lobby(320 + seed, 1), s = o.bots[0].s, was = now(o.world), run = startFdRun(o.world, [s], 'race', 1, true), send = (...e) => o.world.handle(s, { t: 'rc', no: run.st.no, e: [e] }, o.bots[0].conn);
    const p = await playRace({ crew: o, run, mode, races, skill, seed, stay: true, maxMin: 10 }); assert.ok(p.res.length >= 1); if (mode === 'family') assert.equal(run.st.ps.size, 8, '相手役 7人');
    assert.ok(!run.st.won && !Object.keys(run.st.res.rec).length && !run.st.res.news.length); assert.deepEqual(now(o.world), was, `${mode} ${races}`);
    send('M'); assert.equal(run.st.ph, 'menu'); assert.ok(run.prac && s.prac); run.st.ph = 'result'; run.st.shown = 0; send('E'); assert.equal(s.map, FD_LOBBY); assert.ok(!s.prac && !run.hall); await tick(o.world, o.bots, 5); assert.deepEqual(now(o.world), was);
  }
});
test('3つの 扉: やめる・切れて もどる・長く 切れる・読みこみ直す・キャラを 終わる・サーバーの 入れ直し。いつでも セーブは 同じで、もどれば 練習の 続き', async () => {
  for (const [id, star] of [['chase', 1], ['chase', 4], ['chase', 5], ['side', 1], ['race', 1], ['tennis', 1]]) for (const how of ['quit', 'cut', 'long', 'reload', 'restart']) {
    const o = await lobby(330, 1, star > 3 ? 170 : 34), { world, bots } = o, was = now(world), run = startFdRun(world, [bots[0].s], id, star, true), t = `${id}${star} ${how}`; let b = bots[0];
    await tick(world, bots, 30); await mess(world, b); if (id === 'chase') bonk(sceneOf(world, b), sceneOf(world, b).k, b.s, 100, 0.3); assert.deepEqual(now(world), was, `${t} 中`);
    const login = async (w) => { const q = new Bot(w, b.name); await q.login(); q.send({ t: 'play', id: b.s.charId || b.char.id }); await q.settle(); bots[0] = q; answers(q, [['もう一度', 1]]); return q; };
    if (how === 'quit') { if (id === 'chase') fdEscape(world, b.s); else world.handle(b.s, id === 'side' ? { t: 'fa', e: [['q']] } : { t: id === 'tennis' ? 'tn' : 'rc', no: 0, e: [['q']] }, b.conn); }
    else if (how === 'cut') { world.offline = false; world.disconnect(b.s, b.s.conn); assert.ok(b.s.away); await tick(world, bots, 40); assert.deepEqual(now(world), was); b = await login(world); assert.ok(b.s.prac && fdRunOf(world, b.s) === run && b.msgs.some((m) => m.t === 'enter' && m.prac), `${t} 続き`); leaveFd(world, b.s); }
    else if (how === 'long') { world.offline = false; world.awayMs = 500; world.disconnect(b.s, b.s.conn); await tick(world, [], 30); assert.ok(!b.s.inWorld); assert.deepEqual(now(world), was); await tick(world, [], 3700); assert.equal(world.fdRuns.size, 0); b = await login(world); assert.ok(!b.s.prac); }
    else if (how === 'reload') { b.send({ t: 'quit' }); assert.ok(!b.s.prac); assert.deepEqual(now(world), was); b.send({ t: 'play', id: b.char.id }); await b.settle(); assert.ok(b.s.prac && isFdRunMap(b.s.map) && fdRunOf(world, b.s) === run, `${t} 続き`); assert.deepEqual(now(world), was, `${t} もどった`); leaveFd(world, b.s); }
    else { let data = null; world.storage = { save: (d) => { data = clone(d); } }; world.markDirty(); world.saveNow({ urgent: true }); assert.deepEqual(save(data), was); const w2 = fixedWorld(1, { data }); b = await login(w2); assert.ok(!b.s.prac); assert.equal(b.s.map, FD_LOBBY); await tick(w2, bots, 5); assert.deepEqual(now(w2), was, t); continue; }
    await tick(world, bots, 5); assert.equal(b.s.map, FD_LOBBY, t); assert.ok(!b.s.prac && !b.msgs.findLast((m) => m.t === 'self' || m.t === 'enter').prac, t); assert.deepEqual(now(world), was, t);
  }
});
test('森の 負け: ★4の ハートが なくなる・戦いに 負ける・逃げる', async () => {
  let was = null; const r = await playRun(341, 1, { star: 4, prac: true, rooms: ['sync'], before: (w, bots) => { hurt(bots); answers(bots[0], [['もう一度', 1]]); was = now(w); }, on: (p, k) => { if (k === 40) p.run.st.life = 1; } });
  assert.ok(r.over); await tick(r.world, r.bots, 20); assert.ok(r.bots[0].msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes('ハートがなくなった'))); assert.deepEqual(now(r.world), was);
  for (const outcome of ['lose', 'flee']) {
    const o = await lobby(342, 1), b = o.bots[0]; was = now(o.world); startFdRun(o.world, [b.s], 'chase', 1, true);
    const done = startFixedBattle(o.world, b.s, [b.s], fdEnc(1, false), { prac: true }), c = [...o.world.battles.values()][0]; c.battle.endBattle({ outcome, killed: [] }); c.battle.over = true; await tick(o.world, o.bots, 3); assert.equal(await done, outcome);
    if (outcome === 'lose') assert.equal(b.s.char.hp, computeStats(b.s.char).maxHp, '負けたら 元気に'); assert.deepEqual(now(o.world), was); leaveFd(o.world, b.s); assert.deepEqual(now(o.world), was, outcome);
  }
});
test('出口を 1つずつ: 戦いの 中の 道具・銭投げ・お金もうけ・盗む・しるし・合体技・オート・図鑑、宝箱、やめる 時の 受けとり、終わり', async () => {
  const o = await lobby(351, 2), { world, bots } = o, [A, B] = bots; await tick(world, bots, 5); const was = now(world), run = startFdRun(world, bots.map((b) => b.s), 'chase', 1, true);
  startFixedBattle(world, A.s, bots.map((b) => b.s), fdEnc(1, true), { prac: true }); const c = [...world.battles.values()][0], b = c.battle, me = b.allies.find((a) => a.controller === A.s.id), H = b.hooks, foe = b.enemies[0].species;
  const same = (t) => assert.deepEqual(now(world), was, t); same('図鑑（会った）');
  for (let i = itemCount(A.s.char, HERB); i > 0; i--) { assert.ok(H.hasItem(me, HERB)); assert.ok(H.consumeItem(me, HERB)); } assert.ok(!H.hasItem(me, HERB) && !H.consumeItem(me, HERB), '持って いる 数まで'); assert.ok(!A.char.items.some((e) => e.id === HERB)); same('道具');
  assert.equal(H.spendGold(me, 1000), 1000); assert.equal(H.spendGold(me, 1000), 234); assert.equal(H.spendGold(me, 1), 0); assert.equal(A.char.gold, 0); same('銭投げ');
  assert.equal(H.gainGold(me, foe, 5), 0); assert.equal(H.steal(me, foe), null); H.markFlag('fd_test'); H.c10dPower(); same('お金もうけ・盗む・しるし');
  A.send({ t: 'battle', actor: me.id, auto: true }); assert.equal(A.s.prac.auto, true); same('オート');
  world.offline = false; me.feat && (me.feat.dmg = 1e6); me.use && (me.use.kaen = 99); me.hiraNew = ['kaen']; me.wkHit = new Set(['fire']);
  for (const e of b.enemies.slice()) b.kill(e); b.checkEnd(); for (let i = 0; i < 80 && world.battles.size; i++) await tick(world, bots); assert.equal(world.battles.size, 0); same('勝ち'); world.offline = true;
  for (const q of bots) assert.deepEqual([q.s.evoCheck, !!q.s.bossHint], [false, false]);
  assert.deepEqual(fdPrize(world, A.s, 1), { big: false, look: '', text: '' }); same('宝箱'); takeAndLeave(world, run, A.s, { ms: 1000 }); assert.equal(A.s.map, FD_LOBBY); same('受けとり');
  endFd(world, run, { ms: 1000 }); assert.equal(B.s.map, FD_LOBBY); assert.ok(!run.hall && !world.fdRuns.size); await tick(world, bots, 10); same('終わり');
});
test('扉: 1人なら「練習する」が 選べる・★は 開いて いる 物だけ・2人なら 挑戦も。もう一度は 練習の まま。本番には 練習の 印が つかない', async () => {
  const { world, bots } = await lobby(361, 1), A = bots[0], door = async (b, i, pick) => { answers(b, pick); world.placeSession(b.s, FD_LOBBY, [5, 9, 13][i] + R.x + 0.5, R.y + 1.5, 'up', true); const from = b.msgs.length; b.send({ t: 'interact', kind: 'tile', x: R.x + [5, 9, 13][i], y: R.y }); for (let k = 0; k < 80 && b.s.busy; k++) await tick(world, bots); await tick(world, bots, 3); return JSON.stringify(b.msgs.slice(from).filter((m) => m.t === 'script')); };
  let t = await door(A, 0, [['練習する', 1]]); assert.match(t, /家族があと1人いるとできる/); assert.match(t, /練習する（1人でも）/); assert.ok(!t.includes('挑戦する（2人から）')); assert.ok(!world.fdRuns?.size);
  t = await door(A, 1, []); assert.match(t, /クリアすると開く/); assert.ok(!t.includes('練習する')); assert.ok(!world.fdRuns?.size, 'まだの 扉は 練習も できない');
  t = await door(A, 0, [['おいかけっこの森（練習）', 1], ['もう一度', 0]]); assert.match(t, /？？？/); assert.equal(A.s.map, FD_LOBBY, '★2は まだ');
  t = await door(A, 0, [['もう一度', 0]]); let run = fdRunOf(world, A.s); assert.ok(run?.prac && run.star === 1 && A.s.prac);
  endFd(world, run, { ms: 61000 }); assert.equal(A.s.map, FD_LOBBY); await tick(world, bots, 12); const re = fdRunOf(world, A.s); assert.ok(re && re !== run && re.prac && A.s.prac, 'もう一度 → 練習'); assert.ok(A.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes('タイム　1分01秒'))); leaveFd(world, A.s);
  // 家族が 来た: 練習中と 出て、入ると いっしょに 練習
  const B = await extra(world, 1); hurt([B]); bots.push(B); await joinParty(world, A, B); world.placeSession(B.s, FD_LOBBY, FD_IN.x, FD_IN.y, 'up', true); await tick(world, bots, 5); const was = now(world);
  startFdRun(world, [A.s], 'chase', 1, true); run = fdRunOf(world, A.s); t = await door(B, 0, [['もう一度', 1]]); assert.match(t, /ソラが練習中。\\+nとちゅうから入る？/); assert.ok(B.s.prac && fdRunOf(world, B.s) === run); leaveFd(world, B.s); leaveFd(world, A.s); await tick(world, bots, 3); assert.deepEqual(now(world), was);
  // 2人: 挑戦 → 本番（印は つかない・記録が つく）／ 練習 → 2人で
  t = await door(A, 0, [['だれとする', 1], ['挑戦する', 1]]); assert.match(t, /挑戦する（2人から）/); run = fdRunOf(world, A.s); assert.ok(run.prac && run.ids.size === 2 && B.s.prac); for (const b of bots) leaveFd(world, b.s); await tick(world, bots, 3); assert.deepEqual(now(world), was);
  await door(A, 0, []); run = fdRunOf(world, A.s); assert.ok(run && !run.prac && !A.s.prac && !B.s.prac && run.ids.size === 2); assert.ok(!A.msgs.findLast((m) => m.t === 'self').prac); const gold = A.s.char.gold; endFd(world, run, { ms: 61000 }); assert.ok(run.hall); assert.equal(clearedOf(A.s.char, FD_LIST[0]), 1); assert.equal(bestOf(A.s.char, FD_LIST[0], 1), 61); fdPrize(world, A.s, 1); assert.ok(A.s.char.gold > gold);
});
test('練習中の さそいと 鐘: 受けると 練習は 終わり、HPも 持ち物も 元どおり。戦いの 助っ人には 入れない。練習は 本番の 場所を ふさがない', async () => {
  for (const inP of [false, true]) {
    const { world, bots } = await lobby(371, 1), A = bots[0], B = await extra(world, 1); bots.push(B); if (inP) await joinParty(world, A, B); await tick(world, bots, 5); const keep = clone(realData(world.data).characters[A.s.charId]);
    startFdRun(world, [A.s], 'side', 1, true); await tick(world, bots, 5); A.s.char.hp = 1; world.placeSession(B.s, FD_LOBBY, R.x + 3.5, R.y + 7.5, 'up', true); B.send({ t: 'interact', kind: 'tile', x: R.x + 3, y: R.y + 6 }); for (let i = 0; i < 40 && B.s.busy; i++) await tick(world, bots);
    const inv = A.msgs.findLast((m) => m.t === 'invite'); assert.ok(inv?.fd && inv.note.includes('練習はそこで終わる')); A.send({ t: 'party', action: 'accept', fd: B.s.id }); await tick(world, bots, 3);
    assert.ok(!A.s.prac && A.s.partyId === B.s.partyId && A.s.map === FD_LOBBY && Math.hypot(A.s.x - B.s.x, A.s.y - B.s.y) < 4); const c = clone(realData(world.data).characters[A.s.charId]); for (const q of [c, keep]) { delete q.pos; delete q.soloPos; } assert.deepEqual(c, keep, `鐘 ${inP}`);
  }
  const { world, bots } = await lobby(372, 1), A = bots[0], B = await extra(world, 1); bots.push(B); await tick(world, bots, 3); const hp = A.s.char.hp, run = startFdRun(world, [A.s], 'race', 1, true); assert.ok(run);
  B.send({ t: 'party', action: 'invite', sid: A.s.id }); A.send({ t: 'party', action: 'accept' }); assert.ok(!A.s.prac && A.s.partyId === B.s.partyId && A.s.map === B.s.map); assert.equal(A.s.char.hp, hp); assert.equal(A.s.char.soloPos.map, FD_LOBBY);
  // 練習 2組 ＋ 本番: 本番は いつでも 始められる（同じ 地図の 時は あいて いる 方で）
  const C = await extra(world, 2), D = await extra(world, 3); bots.push(C, D); const p1 = startFdRun(world, [A.s], 'side', 1, true), p2 = startFdRun(world, [B.s], 'race', 1, true), real = startFdRun(world, [C.s, D.s], 'chase', 1); assert.ok(p1 && p2 && real && !real.prac && !C.s.prac); assert.ok(world.fdRuns.has(p1.id) && world.fdRuns.has(p2.id));
  // 練習の 戦いへ 外から 入れない
  startFixedBattle(world, A.s, [A.s], fdEnc(1, false), { prac: true }); const r = joinBattle(world, B.s, A.s.id, { remote: true }); assert.ok(!r.ok); leaveFd(world, B.s); assert.match(joinBattle(world, B.s, A.s.id, { remote: true }).reason, /練習/);
});
test('家族と 一緒の 上限（レベルを 合わせる）の 中で 練習しても、HP・MPは 元どおり。とちゅうで 上限が 変わっても', async () => {
  const { world, bots } = await lobby(381, 2), [A, B] = bots; dress(B.s.char, 1, 150); B.s.char.hp = 200; B.s.char.mp = 50; applyCaps(world); await tick(world, bots, 3); const was = now(world), hp = B.s.char.hp;
  const run = startFdRun(world, [B.s], 'chase', 1, true); assert.ok(run); await mess(world, B); assert.deepEqual(now(world), was); leaveFd(world, B.s); assert.equal(B.s.char.hp, hp); assert.deepEqual(now(world), was);
  startFdRun(world, [B.s], 'chase', 1, true); B.send({ t: 'party', action: 'leave' }); await tick(world, bots, 3); leaveFd(world, B.s); await tick(world, bots, 3); const c = now(world).characters[B.s.charId]; assert.deepEqual([c.hp, c.mp], [200, 50]);
});
test('お知らせ: 題 14字・文 170字・4行まで', () => { const n = NEWS.find((q) => q.id === 'fd-practice'); assert.ok(n && n.title.length <= 14 && n.text.replace(/\n/g, '').length <= 170 && n.text.split('\n').length <= 4, `${n.text.length}`); assert.equal(NEWS.filter((q) => q.id === n.id).length, 1); });

// ───── 練習中の 人が、本番の 戦い・取引・場面へ 入る 道 ─────
const REAL = 'treant', done = async (world, bots, c, o) => { for (const e of c.battle.enemies.slice()) if (o === 'win') c.battle.kill(e); if (o === 'win') c.battle.checkEnd(); else c.battle.endBattle({ outcome: o, killed: [] }); for (let i = 0; i < 120 && world.battles.size; i++) await tick(world, bots); assert.equal(world.battles.size, 0); await tick(world, bots, 10); };
const ctxOf = (world, b) => world.battles.get(b.s.battleId);
async function two(seed, id, n = 2) { // A … 練習中（道具と お金を 使って いて、HPは 満タン）・B … 家族（町の 外で 本番の 戦い）
  const o = await lobby(seed, n), { world, bots } = o, [A, B] = bots; for (const b of bots) { b.s.char.battleSettings = { auto: true }; }
  world.placeSession(B.s, 'overworld', 18.5, 95.5, 'up', true); const was = clone(realData(world.data).characters[A.s.charId]);
  assert.ok(startFdRun(world, [A.s], id, 1, true)); await tick(world, bots, 5); await mess(world, A); A.s.prac.gold = -500; world.sendSelf(A.s); assert.ok(A.s.char.hp > 60); startFixedBattle(world, B.s, [B.s], REAL); return { ...o, A, B, was };
}
test('「戦いに入る」: 練習を 終えてから 入る。HP・MP・毒は 入る 前の 数、薬草と お金は 本当に へる、勝った 時の ごほうびは 1回分。広間に 立ち、その 後の 練習も 何も ふえない・へらない', async () => {
  for (const id of ['chase', 'side', 'race']) {
    const { world, bots, A, B, was } = await two(400, id), run = fdRunOf(world, A.s), c = ctxOf(world, B); assert.ok(!c.opts.prac);
    A.send({ t: 'joinBattle', sid: B.s.id, remote: true });
    assert.equal(A.s.battleId, c.id, id); assert.ok(!A.s.prac && !run.ids.has(A.s.charId) && A.s.map === FD_LOBBY); assert.ok(!A.msgs.findLast((m) => m.t === 'self').prac); assert.equal(A.s.busy, 'battle');
    const me = c.battle.allies.find((a) => a.controller === A.s.id), H = c.battle.hooks, C = A.s.char; assert.deepEqual([me.hp, me.mp, C.hp, C.mp, C.status], [was.hp, was.mp, was.hp, was.mp, was.status], '入る 前の 数'); assert.equal(C.gold, 1234); assert.equal(itemCount(C, HERB), was.items.find((e) => e.id === HERB).n);
    const n = itemCount(C, HERB); assert.ok(H.consumeItem(me, HERB)); assert.equal(itemCount(C, HERB), n - 1); assert.equal(H.spendGold(me, 200), 200); assert.equal(C.gold, 1034); C.hp = 7;
    const e0 = [A, B].map((b) => [b.s.char.exp, b.s.char.gold, b.s.char.level]), kills = clone(C.bestiary || {}); await done(world, bots, c, 'win');
    const ends = [A, B].map((b) => b.msgs.filter((m) => m.t === 'battleEnd')); assert.deepEqual(ends.map((l) => l.length), [1, 1]); assert.ok(!ends[0][0].lines.some((l) => l.includes('練習')));
    const gain = [A, B].map((b, i) => [b.s.char.exp - e0[i][0], b.s.char.gold - e0[i][1]]); assert.ok(gain[0][0] > 0 && gain[0][1] > 0, JSON.stringify(gain)); assert.equal(gain[0][1], gain[1][1], '家族と 同じ 1回分'); assert.notDeepEqual(C.bestiary || {}, kills);
    assert.equal(A.s.map, FD_LOBBY); assert.ok(!A.s.busy && !A.s.prac);
    const w2 = now(world); assert.ok(startFdRun(world, [A.s], id, 1, true)); await tick(world, bots, 5); assert.ok(A.s.prac && !A.s.prac.gold && !Object.keys(A.s.prac.used).length); await mess(world, A); assert.deepEqual(now(world), w2); leaveFd(world, A.s); await tick(world, bots, 3); assert.deepEqual(now(world), w2);
  }
});
test('入れない 時は、練習を 続ける: 満員・もうすぐ 終わる・1人だけの 戦い・もう 終わった・練習の 戦いの さいちゅう', async () => {
  const { world, bots, A, B } = await two(410, 'chase'), c = ctxOf(world, B), run = fdRunOf(world, A.s), no = (re) => { const x = [A.s.map, A.s.x, A.s.y, A.s.char.hp], r = joinBattle(world, A.s, B.s.id, { remote: true }); assert.ok(!r.ok); assert.match(r.reason || '', re); assert.ok(A.s.prac && run.ids.has(A.s.charId)); assert.deepEqual([A.s.map, A.s.x, A.s.y, A.s.char.hp], x); };
  const al = c.battle.combatants, len = al.length, one = c.battle.allies[0]; while (c.battle.allies.length < 5) al.push({ ...one, id: `x${al.length}`, controller: null }); no(/いっぱい/); al.length = len;
  c.opts.solo = true; no(/1人で/); c.opts.solo = false; c.battle.pendingEnd = true; no(/もうすぐ/); c.battle.pendingEnd = null; const r = joinBattle(world, A.s, B.s.id); assert.ok(!r.ok && A.s.prac, 'そばに いない');
  startFixedBattle(world, A.s, [A.s], fdEnc(1, false), { prac: true }); no(/./); await tick(world, bots, 1); const pc = ctxOf(world, A); pc.battle.endBattle({ outcome: 'flee', killed: [] }); for (let i = 0; i < 80 && A.s.busy; i++) await tick(world, bots, 1);
  if (world.battles.get(c.id)) { c.battle.over = true; no(/終わった/); }
});
test('さいごの 守り: 本番の 戦いを 作る 所に 練習中の 人が いたら、必ず 練習を 終える（きまった 戦い・台本の 戦い・闘技場）。練習の 戦いに 印の ない 人が いても 本物は へらない', async () => {
  for (const how of ['fixed', 'script', 'mon']) {
    const { world, bots } = await lobby(420, 1), A = bots[0], C = A.s.char, hp = C.hp; startFdRun(world, [A.s], 'chase', 1, true); await tick(world, bots, 3); assert.ok(A.s.prac && C.hp > 60);
    if (how === 'fixed') startFixedBattle(world, A.s, [A.s], REAL);
    else if (how === 'script') { new ScriptRun(world, A.s, [A.s], [['battle', REAL]], {}).start(); for (let i = 0; i < 20 && !world.battles.size; i++) await tick(world, bots); }
    else { const { startMonBattle } = await import('../public/js/shared/world/monarena.js'); try { startMonBattle(world, A.s, { kind: 'rank', fighters: [], foes: [] }).catch(() => {}); } catch { /* 印だけ 見る */ } }
    assert.ok(!A.s.prac, how); assert.equal(A.s.map, FD_LOBBY); assert.equal(C.hp, hp); assert.ok(!fdRunOf(world, A.s)); if (how !== 'mon') { assert.equal(A.s.busy, 'battle'); assert.equal(ctxOf(world, A).battle.allies.find((a) => a.controller === A.s.id).hp, hp); }
  }
  const { world, bots } = await lobby(421, 1), A = bots[0]; await tick(world, bots, 3); const was = now(world); startFixedBattle(world, A.s, [A.s], fdEnc(1, false), { prac: true }); assert.ok(A.s.prac); const c = ctxOf(world, A), me = c.battle.allies[0]; c.battle.hooks.consumeItem(me, HERB); c.battle.hooks.spendGold(me, 10); await done(world, bots, c, 'flee'); leaveFd(world, A.s); assert.deepEqual(now(world), was);
  // 本番の 戦いの さいちゅうの 人に、練習は 始まらない
  startFixedBattle(world, A.s, [A.s], REAL); assert.equal(startFdRun(world, [A.s], 'chase', 1, true), null); assert.ok(!A.s.prac);
});
test('練習中の メニューと 店: 見る・設定・装備・回復だけ。売り買い・贈り物・調合・種・羽・聖水・卵・宝の地図・砂時計・ミッションの 受けとりは ことわる', async () => {
  const { world, bots } = await lobby(430, 2), [A, B] = bots, c = A.s.char; for (const [id, it] of Object.entries(ITEMS)) if (it.type === 'use' && it.field) addItem(c, id, 2); c.items = c.items.slice(); A.s.openShop = 'port_item'; await tick(world, bots, 3); startFdRun(world, bots.map((b) => b.s), 'chase', 1, true); await tick(world, bots, 3); const was = now(world);
  const ask = (m, t) => { const n = A.msgs.length; A.send(m); return A.msgs.slice(n).find((x) => x.t === t); };
  for (const kind of ['shop', 'casino', 'medal', 'storage', 'monarena', 'monlive', 'gacha', 'jobChange', 'tavern', 'board', 'salon', 'vehicles', 'wagon', 'starTrade', 'church', 'bank', 'forge', 'alchemy']) for (const action of ['buy', 'sell', 'revive', 'cure', 'post', 'in', 'make']) { const r = ask({ t: 'svc', kind, action, id: HERB, qty: 1, job: 'mage', text: 'x', n: 1 }, 'svcRes'); assert.ok(r && !r.ok && /練習中/.test(r.text), `${kind} ${action}`); }
  for (const m of [{ action: 'gift', id: HERB, to: B.s.charId, n: 1 }, { action: 'discard', id: HERB }, { action: 'timeGlass' }, { action: 'starSight' }, { action: 'bookmark' }, { action: 'quickUse' }, { action: 'c9dCall' }, { action: 'qv', op: 'quit' }, { action: 'egg', op: 'warm' }, { action: 'tmap', op: 'dig' }, { action: 'wagon' }, { action: 'まだ ない 物' }]) assert.match(ask({ t: 'menu', ...m }, 'menuRes').text, /練習中/, m.action);
  for (const [id, it] of Object.entries(ITEMS)) if (it.type === 'use' && it.field) { const heal = ['heal', 'mpHeal', 'cure', 'revive', 'multi'].includes(it.effect.type) && !(it.effect.parts || []).some((p) => p.type === 'seed'); if (it.effect.type === 'exit') continue; const r = ask({ t: 'menu', action: 'useItem', id, ref: 'self' }, 'menuRes'); if (!heal) assert.match(r.text, /練習中/, it.name); }
  for (const [id, a] of Object.entries(ABILITIES)) if (a.field && ['warp', 'repel', 'lure'].includes(a.effect?.type)) assert.match(ask({ t: 'menu', action: 'cast', id, who: 'self', ref: 'self' }, 'menuRes').text, /練習中/, a.name);
  ask({ t: 'mission', action: 'claim' }, 'mission'); A.send({ t: 'warpTo', place: 'town' }); assert.ok(A.s.prac); assert.deepEqual(now(world), was); for (const b of bots) leaveFd(world, b.s); await tick(world, bots, 3); assert.deepEqual(now(world), was);
  assert.ok(!/練習中/.test(ask({ t: 'menu', action: 'discard', id: HERB }, 'menuRes').text), '広間では できる');
});
test('呼ばれて よそへ 行く 道（一緒に行く？・空へ 乗る・場面へ 呼ばれる・リーダーの ついていく）: 行くと 練習は 終わり、名ぼからも 消える。装備を かえて 最大が 下がっても HPは こえない', async () => {
  for (const how of ['warp', 'ride', 'call', 'move']) {
    const { world, bots } = await lobby(440, 2), [L, A] = bots; for (const b of bots) b.s.conn.warpAsk = true; world.placeSession(L.s, 'overworld', 18.5, 95.5, 'up', true); await tick(world, bots, 3); const hp = A.s.char.hp, run = startFdRun(world, [A.s], 'chase', 1, true); await tick(world, bots, 3); assert.ok(A.s.prac && A.s.char.hp > hp);
    if (how === 'warp') { (world.warpAsks ||= new Map()).set(A.s.id, { id: 'q', leader: L.s.id, party: A.s.partyId, until: world.now() + 1e5, go: false, text: '' }); answerWarp(world, A.s, { id: 'q', yes: true, ok: true, go: true }); await tick(world, bots, 30); assert.ok(A.s.prac && run.ids.has(A.s.charId), '部屋の 中では 運ばれない（続けられる）'); leaveFd(world, A.s); assert.equal(A.s.char.hp, hp); continue; }
    else if (how === 'ride') { L.s.flying = true; (world.flyAsks ||= new Map()).set(A.s.id, { id: 'r', leader: L.s.id, until: world.now() + 1e5 }); world.placeSession(L.s, 'overworld', 40, 90, 'up', true, { fly: true }); answerRide(world, A.s, { id: 'r', yes: true }); }
    else if (how === 'call') { const r = new ScriptRun(world, L.s, [L.s], [['wait', 1]], { owner: L.s }); inviteFamily(r, { place: '丘', to: null }); await tick(world, bots, 30); if (A.s.prac) world.placeSession(A.s, L.s.map, L.s.x, L.s.y, 'up', true); }
    else world.placeSession(A.s, L.s.map, L.s.x, L.s.y, 'up', true);
    assert.ok(A.s.map !== FD_LOBBY && !isFdRunMap(A.s.map), how + A.s.map); assert.ok(!A.s.prac, how); assert.ok(!run.ids.has(A.s.charId)); assert.equal(A.s.char.hp, hp);
    // もどって 広間で 入り直しても、部屋の 外で 印は つかない
    world.placeSession(A.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); A.send({ t: 'quit' }); A.send({ t: 'play', id: A.char.id }); await A.settle(); assert.ok(!A.s.prac && !isFdRunMap(A.s.map));
  }
  const { world, bots } = await lobby(441, 1), s = bots[0].s; s.char.hp = computeStats(s.char).maxHp; startFdRun(world, [s], 'chase', 1, true); for (const k of Object.keys(s.char.equip)) bots[0].send({ t: 'menu', action: 'unequip', slot: k, who: 'self' }); leaveFd(world, s); assert.ok(s.char.hp <= computeStats(s.char).maxHp);
});
test('1人の 時の 文: 2人用の 言葉は 出ない（2人なら 今まで どおり）。出る 時の「家族は…」も、中に 家族が いる 時だけ。練習で 場所が ない 時は、だれを 待つか 分かる', async () => {
  const { FD_ROOMS } = await import('../public/js/shared/data/family-dungeon.js'), { SCENES } = await import('../public/js/shared/world/qv-scenes.js'), FD_SCENE = SCENES.famdun;
  const NG = /2人|みんな|1人1つ|仲間の方|二手/, hud = (n, room) => { const ps = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, x: 0, y: 0, char: { name: 'ア' } })); return FD_SCENE.hud({ people: ps, st: { fresh: true, room, star: 1 } }, {}, ps[0]); };
  let many = 0; for (const r of Object.keys(FD_ROOMS)) { const a = hud(1, r), b = hud(2, r); assert.ok(a.t && a.s); assert.doesNotMatch(a.t + a.s, NG, r); assert.deepEqual([b.t, b.s], [FD_ROOMS[r].t, FD_ROOMS[r].s]); if (NG.test(b.t + b.s)) many++; } assert.ok(many >= 3);
  const { fdEscape } = await import('../public/js/shared/world/family-dungeon.js'); const { world, bots } = await lobby(460, 4), [A, B, C, D] = bots;
  startFdRun(world, [A.s, B.s], 'chase', 1, true); assert.match(fdEscape(world, A.s), /家族は、続きを/); assert.equal(fdEscape(world, B.s), '広間へもどってきた！');
  assert.ok(startFdRun(world, [A.s], 'chase', 1, true) && startFdRun(world, [B.s], 'chase', 1, true)); const n = C.msgs.length; assert.equal(startFdRun(world, [C.s, D.s], 'chase', 1), null); assert.match(C.msgs.slice(n).find((m) => m.t === 'toast').text, new RegExp(`(${A.s.char.name}|${B.s.char.name})の練習が終わると入れる`)); assert.ok(A.s.prac && B.s.prac);
  leaveFd(world, B.s); assert.ok(startFdRun(world, [C.s, D.s], 'chase', 1), '1組 終われば 入れる');
});
