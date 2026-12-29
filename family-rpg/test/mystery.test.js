// 謎解きの扉（土台と 脱出ゲーム）: 自分だけの 事が ほかの 人へ 出ない・どの くじでも 解ける・切れる／抜ける／入る／入れ直しで 止まらない・記録は 小さく
//   大きい 確かめは 道具で: tools/sim-escape.mjs（★×人数×くじ）・sim-mystery.mjs（謎ごと）・sim-mystery-boss.mjs（ボス戦）・check-mystery-map.mjs（地図）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LIST, FD_LOBBY, fdOf, isFdRunMap, clearedOf, bestOf, markClear } from '../public/js/shared/data/family-dungeon.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { startFdRun, joinFdRun, leaveFd, fdRunOf } from '../public/js/shared/world/family-dungeon.js';
import { FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { realData } from '../public/js/shared/world/level-cap.js';
import { STALL, myKit, MY_MODES } from '../public/js/shared/world/mystery.js';
import { FOG, stepPath } from '../public/js/shared/world/mystery-escape.js';
import { TYPES, WINDOW_TYPES, SYM, COL, AZ, makePath } from '../public/js/shared/mystery-puzzles.js';
import { MY_PLACES } from '../public/js/shared/maps/mystery-maps.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { tryOne, rngOf } from '../tools/sim-escape.mjs';
import { checkPlace } from '../tools/check-mystery-map.mjs';
import { compareChar } from '../tools/save-compat.mjs';
import { fixedWorld } from './c9a-play.js';
import { answers, joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { crew, extra } from './famdun-play.js';
import { begin, tick, look, spotOf, findAll, solveGate, solveAll, finish } from './mystery-play.js';

const clone = (o) => JSON.parse(JSON.stringify(o)), KEYS = Object.keys(MY_PLACES).filter((k) => k[0] === 'e');
const my = (b, k, from = 0) => b.msgs.slice(from).filter((m) => m.t === 'my' && (!k || m.k === k));
const last = (b, k) => my(b, k).pop();

test('謎 16種: どの ★でも 手掛かりだけから 答えが 1つに 決まり、手掛かりは 1枚も むだが ない', () => {
  assert.ok(Object.keys(TYPES).length >= 12);
  for (const [k, T] of Object.entries(TYPES)) for (let star = 1; star <= 5; star++) for (let i = 0; i < 6; i++) {
    const p = T.make(rngOf(i * 97 + star), star, k === 'path' ? { w: 4, h: 4 } : { n: 6 }), ds = p.clues.map((c) => c.d), t = `${k} ★${star} ${i}`;
    const v = T.solve(p.ui, ds, p.pub); assert.equal(v.length, 1, t); if (!T.floor) assert.ok(T.check(p, v[0]), t);
    for (let j = 0; j < ds.length; j++) assert.notEqual(T.solve(p.ui, ds.filter((_, q) => q !== j), p.pub).length, 1, `${t}: ${j}枚目が なくても 解ける`);
    assert.ok(p.clues.length >= 2 && p.hints.length === 3, t); if (!T.floor) for (const bad of [null, undefined, [], '', {}, 'x', [99], -1, [[1]]]) assert.ok(!T.check(p, bad), `${t}: へんな 答え`);
  }
});
// 床の 上を 点から 点へ 歩く（v … 1びょうに 何マス）。返す: { over わたれた, on … 深く 入った 床板 }
const WAY = { at: [10, 20], w: 4, h: 4 };
function walk(ans, pts, v, dt = 50) {
  const w = {}, on = new Set(); let [x, y] = pts[0];
  for (const [tx, ty] of pts.slice(1)) for (;;) {
    const d = Math.hypot(tx - x, ty - y), m = v * dt / 1000; if (d <= m) { x = tx; y = ty; } else { x += (tx - x) / d * m; y += (ty - y) / d * m; }
    if (stepPath(WAY, ans, w, [WAY.at[0] + x, WAY.at[1] + y], dt)) return { over: false, on }; if (y > 0 && y < 8) for (const e of [-0.36, 0.36]) on.add(Math.max(0, Math.min(3, Math.floor((x + e) / 2))) + Math.floor(y / 2) * 4);
    if (d <= m) break;
  }
  return { over: y < -0.3, on };
}
test('見えない床: さかい目・ななめ・小刻みに 歩いても、道を 知らなければ わたれない。道を 知って いれば、ふらついても 落ちない', () => {
  const P = Array.from({ length: 400 }, (_, i) => TYPES.path.make(rngOf(i), 1 + i % 5, WAY).ans); let tries = 0, luck = 0;
  // 道を 見ない 歩き方。まっすぐ（さかい目を ふくむ）・ななめ・ジグザグ・さかい目を たてと 横に 伝う・小刻み
  const L = []; for (let x = 0.1; x < 8; x += 0.1) L.push([[x, 9], [x, -1]]);
  for (let a = 0.2; a < 8; a += 0.6) for (let b = 0.2; b < 8; b += 0.6) L.push([[a, 9], [a, 8], [b, 0], [b, -1]]);
  for (const a of [2, 4, 6]) for (const e of [0.05, 0.2, 0.34, 0.6]) L.push([[a, 9], ...Array.from({ length: 80 }, (_, i) => [a + (i % 2 ? e : -e), 8.4 - i * 0.115]), [a, -1]]);
  const seam = L.length; for (const a of [2, 4, 6]) for (const b of [2, 4, 6]) for (const c of [2, 4, 6]) for (const s of [0, 0.15, -0.15]) L.push([[a + s, 9], [a + s, 6 + s], [b + s, 6 + s], [b + s, 4 + s], [c + s, 4 + s], [c + s, 2 + s], [a + s, 2 + s], [a + s, -1]]);
  P.forEach((ans, i) => { for (const v of [1.5, 4.6, 6.2]) L.forEach((l, k) => { if ((k + i) % 5) return; tries++; const r = walk(ans, l, v); if (!r.over) return; luck++; assert.ok(k >= 80, `まっすぐで わたれた ${ans} ${JSON.stringify(l)} v${v}`); assert.ok(new Set([...r.on].map((c) => Math.floor(c / 4))).size === 4); for (const row of [0, 1, 2, 3]) assert.ok([...r.on].some((c) => Math.floor(c / 4) === row && ans.includes(c)), `${ans} を 通らずに わたった ${JSON.stringify(l)}`); }); });
  console.log('道を 知らずに わたれた', luck, '/', tries); assert.ok(luck / tries < 0.02, `道を 知らずに わたれた ${luck}/${tries}`); assert.ok(seam > 0);
  // 道を 知って いる 人: まん中を 通る・よれて 歩く・角を 切る・止まる
  P.forEach((ans, i) => { const r = rngOf(i + 9000), mid = ans.map((c) => [(c % 4) * 2 + 1, Math.floor(c / 4) * 2 + 1]), a = mid[0], z = mid[mid.length - 1], wob = (e) => mid.map(([x, y]) => [x + (r() - 0.5) * 2 * e, y + (r() - 0.5) * 2 * e]);
    for (const v of [1.5, 4.6, 6.2]) for (const dt of [50, 100]) for (const m of [mid, wob(0.6), wob(0.8), mid.flatMap((p, k) => (k ? [[(p[0] + mid[k - 1][0]) / 2, (p[1] + mid[k - 1][1]) / 2]] : [])).concat([z]), mid.flatMap((p) => Array(6).fill(p))]) assert.ok(walk(ans, [[a[0], 9], ...m, [z[0], -1]], v, dt).over, `${ans} v${v} ${JSON.stringify(m)}`); });
  assert.ok(makePath(rngOf(1), 4, 4).length >= 4);
});
test('伝える札: 16種の どの 手掛かりも、札だけで 言える', () => {
  const C = COL, link = ['は', 'が', 'と', 'の', 'を', 'より', '、', '→', ...'0123456789'], cell = (c, w) => [AZ[c % w], String(Math.floor(c / w) + 1)], num = (n) => [...String(n)];
  const say = {
    digit: (d) => d.f.flatMap((f) => [AZ[f.a], AZ[f.b], ...(f.k === undefined || f.o === 'odd' ? [] : num(f.k)), ...{ sum: ['足すと'], dif: ['大きい'], mul: ['倍'], all: ['全部', '足すと'], odd: [f.k ? '奇数' : '偶数'], big: ['一番', '大きい'], small: ['一番', '小さい'] }[f.o]]),
    book: (d) => d.f.flatMap((f) => [C[f.a], C[f.b], C[f.c], ...{ left: ['左'], next: ['すぐ右'], gap: ['間', '冊'], end: ['端'], mid: ['端ではない'], btw: ['間'] }[f.o]]),
    lever: (d) => d.f.flatMap((f) => [f.a, f.b].filter((x) => x !== undefined).map((x) => `${x + 1}番`).concat({ cnt: ['上がっている', '本'], eq: ['同じ'], ne: ['反対'], if: ['上', 'なら', '下'], nif: ['下', 'なら', '上'], top: ['上がっている', '一番右'], sep: ['上がっている', '隣り合わない'] }[f.o])),
    lamp: (d) => (d.rule ? { rev: ['逆の順'], swap: [C[d.rule.a], C[d.rule.b], '入れ替える'], skip: [C[d.rule.a], '飛ばす'] }[d.rule.o] : Object.entries(d.at).flatMap(([i, c]) => [`${Number(i) + 1}つ目`, C[c]])),
    clock: (d, p, k) => (d.off ? ['館の時計', d.off > 0 ? '進んでいる' : '遅れている', '分'] : ['分', ...(d.t0 ? ['時'] : ['すぐ後']), ...['夕食', '演奏', '読書', '交代', '見回り', '掃除', '点検'].filter((w) => k.lines[0].includes(w) && (w !== '読書' || k.lines[0].includes('読書')))]),
    mirror: (d, p) => (d.out ? [`${SYM[p.ui.outs.find((o) => o[0] === d.out[0] && o[1] === d.out[1])[2]]}の窓`] : (d.yes || d.no).flatMap((i) => [`${C[p.ui.gems[i][2]]}の宝石`, d.yes ? '通る' : '通らない'])),
    scale: (d, p) => d.f.flatMap((f) => [...[...f.l, ...f.r].map((i) => SYM[p.ui.items[i]]), ...num(f.k), '同じ重さ']),
    bell: (d, p) => (d.rank ? ['大きい順', ...d.rank.map((s) => SYM[s])] : d.l.flatMap((q, i) => [`${d.a + i + 1}つ目`, `下から${q + 1}番目`])),
    slab: (d) => (d.row ? Object.entries(d.row).flatMap(([s, y]) => [SYM[s], `${'あかさたなはまら'[y]}行`]) : [1, 2, 3, 4, 5].map((n) => `点${n}つ`).concat([...'あいうえお'].map((c) => `${c}段`))),
    map: (d, p) => ['上が北', '上が南', '印', ...d.on.flatMap((c) => cell(c, p.ui.w))], star: () => ['大きい星', '左', '右', '上', '下', ...[1, 2, 3, 4].map((n) => `${n}ます`)],
    frame: (d, p) => d.g.flatMap((q, i) => [...cell(i, p.ui.w), SYM[q[0]], C[q[1]]]), kana: (d) => [`${d.i + 1}番`, '@かな'], gem: (d, p) => d.f.flatMap((f) => [...cell(f.i, 4), C[p.ui.cols[f.v]]]),
    path: (d) => d.l.flatMap((c) => cell(c, 4)), plate: (d, p) => d.f.flatMap((f) => [...f.l.map((i) => SYM[p.ui.syms[i]]), { or: 'どちらか1つ', no: '踏まない', yes: '踏む' }[f.o]]),
  };
  assert.deepEqual(Object.keys(say).sort(), Object.keys(TYPES).sort());
  for (const [k, T] of Object.entries(TYPES)) for (let star = 1; star <= 5; star++) for (let i = 0; i < 40; i++) { const p = T.make(rngOf(i * 31 + star), star, k === 'path' ? WAY : { n: 6 }); for (const c of p.clues) for (const w of say[k](c.d, p, c)) if (w !== undefined) assert.ok(c.words.includes(w) || link.includes(w), `${k} ★${star}: 「${w}」の 札が ない（${c.lines.join('／')}）`); }
});
test('くじ: ★×人数で、手掛かりは 入れる 部屋に あり、2人 いじょうに 分かれ、抜けても 入っても 全部 気づける', () => { for (const star of [1, 2, 3, 4, 5]) for (const n of [1, 2, 3, 5]) for (let i = 0; i < 4; i++) assert.deepEqual(tryOne(star, n, 900 + i).bad, []); });
test('地図: 5つとも、どの 物・台・扉の 前にも 立てる', () => { assert.equal(KEYS.length, 5); for (const k of KEYS) assert.deepEqual(checkPlace(k), [], k); });

test('自分が 調べた 事は、ほかの 人の 通信に 1文字も 出ない。答え・気づく 人・ヒントは だれにも 送らない', async () => {
  const { world, bots, run, P } = await begin(21, 3), G = run.st.G, sent = bots.map(() => []);
  for (const [c, b, card] of findAll(world, bots, run, P, P.flow[0])) {
    const text = G.gates[c.gate].p.clues[c.i], q = JSON.stringify(text.lines); assert.deepEqual(card.lines, text.lines); assert.equal(card.mark, G.gates[c.gate].mark);
    await tick(world, bots, 3); b.send({ t: 'my', k: 'book', v: 1 }); await tick(world, bots, 3);
    bots.forEach((o) => { const mine = JSON.stringify(o.msgs); if (o !== b) { assert.ok(!mine.includes(q), `${o.name} に ${q}`); if (text.view) assert.ok(!mine.includes(JSON.stringify(text.view)), '図'); assert.ok(!my(o, 'note').some((m) => m.note.id === c.id)); } });
    assert.ok(my(b, 'note').some((m) => m.note.id === c.id), '自分の 手帳には 残る');
    // ほかの 人が 同じ 物を 見ると「自分には 分からない」
    const o = bots.find((x) => x !== b), s = spotOf(P, c.spot), f = look(world, o, s.at, s.wall); assert.deepEqual(f.lines, FOG); assert.equal(f.fog, 1); assert.equal(f.mark, undefined);
  }
  for (const g of P.gates) { const c = P.flow[0].includes(g.id) && !TYPES[G.gates[g.id].type].floor ? look(world, bots[2], g.dev) : null; if (c) assert.ok(c.ui && !('ans' in c) && !('hints' in c) && !('d' in c)); }
  for (const b of bots) { const all = JSON.stringify(b.msgs); sent.push(all.length); for (const q of Object.values(G.gates)) { for (const h of q.p.hints) assert.ok(!all.includes(h), 'ヒント'); assert.ok(!all.includes('"ans"') && !all.includes('"own"') && !all.includes('"clues"')); } }
});
test('画面の 印: 調べて いる 人の 頭の 上に 虫めがね だけ（何を 見て いるかは 出ない）。窓を 閉じると 消える', async () => {
  const { sceneSnap } = await import('../public/js/shared/world/qv-scenes.js'), { world, bots, run, P } = await begin(22, 2), s = P.spots.find((q) => q.room === 'hall');
  look(world, bots[0], s.at, s.wall); await tick(world, bots, 2);
  const see = () => (sceneSnap(world, bots[1].s)?.o || []).filter((o) => o[1] === 'mys_look').map((o) => o[7]);
  assert.deepEqual(see(), [bots[0].s.id]); bots[0].send({ t: 'my', k: 'shut' }); await tick(world, bots, 2); assert.deepEqual(see(), []); assert.ok(run);
});

test('2人で 始めから 終わりまで: 台は だれでも 試せる・まちがえると みんな 少し 待つ・ボス戦・★と タイムが 脱出だけに 付く・宝箱', async () => {
  const { world, bots, run, P } = await begin(23, 2), G = run.st.G, id = P.flow[0].find((q) => !TYPES[G.gates[q].type].floor) || P.flow[1][0], g = P.gates.find((q) => q.id === id), c = look(world, bots[0], g.dev);
  if (P.flow[0].includes(id)) { bots[0].send({ t: 'my', k: 'act', id: c.id, a: 'try', v: null }); assert.ok(last(bots[0], 'card').card.ui.wait > 0); const d = look(world, bots[1], g.dev); assert.ok(d.ui.wait > 0, 'みんな 待つ'); await tick(world, bots, 120); }
  await solveAll(world, bots, run, P); for (const b of bots) { const l = run.st.who.get(b.s.charId).notes; assert.ok(l.length && l.every((n) => n.done), '解けた 謎の 手掛かりは、手帳で「解けた」'); }
  assert.ok(await finish(world, bots, run)); assert.equal(run.hall.people.length, 2);
  for (const b of bots) { assert.equal(clearedOf(b.s.char, fdOf('escape')), 1); assert.equal(clearedOf(b.s.char, fdOf('case')), 0); assert.ok(bestOf(b.s.char, fdOf('escape'), 1) > 0); }
  await tick(world, bots, 300); const q = { ...realData(world.data).characters[bots[0].s.charId], dungeonFrom: 0 }; assert.ok(!JSON.stringify(q).includes('mys_') && !JSON.stringify(q).includes('my_e'), 'セーブに 残るのは ★と タイムだけ');
});
test('ボス戦に 負けたら: 謎は そのまま、みんな 全快で もう 一度。勝った 後に 帰っても 宝箱の 分は もらえる', async () => {
  const { world, bots, run } = await begin(24, 2), M = myKit(world, run); M.boss(); await tick(world, bots, 60); assert.equal(run.st.ph, 'fight');
  for (const c of world.battles.values()) for (const a of c.battle.allies) { a.maxHp = a.hp = 1; } for (const c of world.battles.values()) for (const e of c.battle.enemies) { e.atk = 1e6; e.mag = 1e6; }
  for (const c of world.battles.values()) for (const e of c.battle.enemies) e.hp = Math.round(e.maxHp / 2);
  for (let i = 0; i < 200 && run.st.fightNo < 2; i++) await tick(world, bots, 20);
  for (const c of world.battles.values()) for (const e of c.battle.enemies) assert.ok(e.hp <= e.maxHp / 2, '減った 体力は そのまま');
  assert.equal(run.st.fightNo, 2, 'もう 一度'); assert.ok(bots.every((b) => b.s.char.hp > 1));
  for (let i = 0; i < 300 && !['won'].includes(run.st.ph); i++) { for (const c of world.battles.values()) for (const e of c.battle.enemies) e.hp = Math.min(e.hp, 1); await tick(world, bots, 5); }
  const g0 = bots[0].s.char.gold; leaveFd(world, bots[0].s); assert.ok(bots[0].s.char.gold > g0); assert.equal(clearedOf(bots[0].s.char, fdOf('escape')), 1); assert.ok(await finish(world, bots.slice(1), run));
});

test('切れる → 8秒で 残った 人が 気づける・もどると 手帳は そのまま。抜ける・とちゅうから 入る', async () => {
  const { world, bots, run, P } = await begin(25, 2), G = run.st.G, [A, B] = bots; findAll(world, bots, run, P, P.flow[0]);
  const notes = run.st.who.get(B.s.charId).notes.map((n) => n.id), id = B.s.charId, more = P.flow.flat().filter((g) => !P.flow[0].includes(g)); assert.ok(notes.length);
  world.offline = false; world.awayMs = 1e7; world.disconnect(B.s, B.s.conn); await tick(world, [A], 60); assert.ok(G.clues.some((c) => c.own === id), 'すぐには うつさない');
  await tick(world, [A], 140); assert.ok(G.clues.filter((c) => !G.gates[c.gate].open).every((c) => c.own === A.s.charId), '8秒で うつる');
  const B2 = new Bot(world, B.name); await B2.login(); B2.send({ t: 'play', id }); await B2.settle(); world.offline = true; bots[1] = B2; await tick(world, bots, 10);
  assert.ok(isFdRunMap(B2.s.map) && fdRunOf(world, B2.s) === run); assert.deepEqual(last(B2, 'st').notes.map((n) => n.id), notes, '手帳'); for (const g of more) assert.ok(new Set(G.clues.filter((c) => c.gate === g).map((c) => c.own)).size > 1, 'もどった 人にも 分ける');
  B2.send({ t: 'my', k: 'quit' }); assert.equal(B2.s.map, FD_LOBBY); await tick(world, bots, 5); assert.ok(G.clues.filter((c) => !G.gates[c.gate].open).every((c) => c.own === A.s.charId));
  const C = await extra(world, 2); joinFdRun(world, run, C.s); await tick(world, [A, C], 5); assert.ok(last(C, 'st')); assert.equal(last(C, 'st').notes.length, 0); for (const g of more) assert.ok(new Set(G.clues.filter((c) => c.gate === g).map((c) => c.own)).size > 1);
  await solveAll(world, [A, C], run, P); assert.ok(await finish(world, [A, C], run));
});
test('話の とちゅうで みんな 切れても 進む。サーバーを 入れ直すと、持ち物は そのまま 広間から', async () => {
  const { world, bots, run } = await begin(26, 2), home = bots.map((b) => b.s.char.soloPos), M = myKit(world, run); let ok = 0; MY_MODES.escape.then.tame = () => { ok = 1; }; M.scene([[null, 'あ'], [null, 'い']], 'tame');
  world.offline = false; world.awayMs = 1e7; for (const b of bots) world.disconnect(b.s, b.s.conn); await tick(world, [], 40);
  const back = []; for (const b of bots) { const q = new Bot(world, b.name); await q.login(); q.send({ t: 'play', id: b.s.charId }); await q.settle(); back.push(q); } world.offline = true; await tick(world, back, 200); assert.equal(ok, 1); assert.equal(run.st.ph, 'play');
  world.saveNow({ urgent: true }); const data = clone(world.data), w2 = fixedWorld(1, { data: clone(data) });
  for (const [i, b] of back.entries()) { const q = new Bot(w2, b.name); await q.login(); q.send({ t: 'play', id: b.s.charId }); await q.settle(); assert.equal(q.s.map, home[i]?.map || FD_LOBBY); assert.deepEqual(compareChar(data.characters[b.s.charId], q.s.char), []); q.send({ t: 'my', k: 'in' }); assert.ok(!my(q, 'st').length, '中には もどらない'); }
});
// 画面を 開いた まま 放って おく 人（つながって いるが、何も 返さない）
const leave = (b) => { b.flushQueue = () => { b.queue.length = 0; }; };
test('放って おく 人が いても 止まらない: 話は、ほかの 全員が 読み終わって 30秒で 先へ・その 人の 話の 窓も 閉じる・勝った 後も 宝箱まで', async () => {
  const { world, bots, run } = await begin(28, 3), M = myKit(world, run), [A, B, C] = bots; let ok = 0; leave(A); MY_MODES.escape.then.tame = () => { ok++; }; M.scene([[null, 'あ'], [null, 'い']], 'tame');
  for (let i = 0; i < 100 && !A.s.runId; i++) await tick(world, bots, 1); assert.ok(A.s.runId && [...world.runs.get(A.s.runId).watchers].length === 2, '進める 人は A'); const no = A.s.runId, read = (b) => b.send({ t: 'my', k: 'read', run: no });
  read(B); await tick(world, bots, 900); assert.equal(ok, 0, '読んで いる 人が いる 間は 待つ'); read(C); await tick(world, bots, 500); assert.equal(ok, 0, '30秒 たつまでは 待つ'); await tick(world, bots, 160); assert.equal(ok, 1);
  assert.ok(A.msgs.some((m) => m.t === 'scriptCut' && m.runId === no) && !B.msgs.some((m) => m.t === 'scriptCut')); assert.equal(run.st.ph, 'play'); assert.ok(bots.every((b) => !b.s.busy));
  M.boss(); await tick(world, bots, 60); assert.equal(run.st.ph, 'fight'); const auto = (b) => { for (const m of b.msgs.splice(0)) if (m.t === 'script' && m.spectator) b.send({ t: 'my', k: 'read', run: m.runId }); };
  for (let i = 0; i < 300 && !run.hall; i++) { for (const c of world.battles.values()) for (const e of c.battle.enemies) e.hp = Math.min(e.hp, 1); await tick(world, bots, 20); auto(B); auto(C); } assert.ok(run.hall, `止まった: ${run.st.ph}`); assert.ok(bots.every((b) => !b.s.reading), '結果の 窓は 閉じてから 宝箱の 部屋へ');
});
test('「手帳」の ボタンに、メニューの ●は 付かない', async () => { const { readFileSync } = await import('node:fs'), h = readFileSync(new URL('../public/js/client/ui/hud.js', import.meta.url), 'utf8'); assert.ok(!h.includes('btns.firstChild')); assert.equal(h.match(/menuBtn\.classList\.(toggle|add)\('has-new'/g).length, 2); });
test('放って おく 人の 気づける 物は、2分で ほかの 人も 気づける。もどって きても その 人の 分は そのまま。結果の 窓は 30秒で みんなの 分を 閉じる', async () => {
  const { world, bots, run, P } = await begin(29, 2), M = myKit(world, run), G = run.st.G, [A, B] = bots, own = (b) => G.clues.filter((c) => !G.gates[c.gate].open && c.own === b.s.charId).length; assert.ok(own(A) && own(B)); leave(B);
  const c = G.clues.find((q) => !G.gates[q.gate].open && q.own === B.s.charId), s = spotOf(P, c.spot), n0 = own(B); assert.equal(look(world, A, s.at, s.wall).fog, 1); await tick(world, bots, 3); assert.match(JSON.stringify(run.st.M.st.who.get(A.s.charId).seen.has(c.spot)), /true/);
  for (let i = 0; i < 25; i++) { A.send({ t: 'my', k: 'hi' }); await tick(world, bots, 100); if (i === 21) assert.ok(!c.any, 'まだ 2分 たって いない'); } assert.equal(own(B), n0, 'その 人の 分は そのまま'); assert.deepEqual(M.ids(), [A.s.charId]); assert.ok(!run.st.who.get(A.s.charId).seen.has(c.spot), '「見た」は 消える');
  assert.deepEqual(look(world, A, s.at, s.wall).lines, G.gates[c.gate].p.clues[c.i].lines); assert.ok(!JSON.stringify(my(B)).includes(JSON.stringify(G.gates[c.gate].p.clues[c.i].lines)), 'B には まだ 出ない');
  B.send({ t: 'my', k: 'hi' }); await tick(world, bots, 3); assert.equal(M.ids().length, 2); assert.deepEqual(look(world, B, s.at, s.wall).lines, G.gates[c.gate].p.clues[c.i].lines, 'もどった 人も 気づける');
  for (const b of bots) { b.s.reading = true; b.s.invuln = 120000; } B.s.resultFollowers = [A.s.id]; await tick(world, bots, 500); assert.ok(B.s.reading); await tick(world, bots, 160); assert.ok(!A.s.reading && !B.s.reading); for (const b of bots) assert.ok(b.msgs.some((m) => m.t === 'resultClose' && m.all));
});
test('練習: 1人で 全部の 手掛かりに 気づけて、終わりまで。記録も ごほうびも 付かない', async () => {
  const { world, bots, run, P } = await begin(27, 1, 1, { prac: true }), b = bots[0]; answers(b, [['もう一度', 1]]); const was = clone(realData(world.data).characters[b.s.charId]); assert.ok(run.st.G.clues.every((c) => c.own === b.s.charId));
  await solveAll(world, bots, run, P); for (let i = 0; i < 900 && !run.st.ph.startsWith('won') && b.s.map !== FD_LOBBY; i++) await tick(world, bots, 20);
  await tick(world, bots, 200); assert.equal(b.s.map, FD_LOBBY); const c = realData(world.data).characters[b.s.charId]; assert.equal(clearedOf(c, fdOf('escape')), 0); assert.deepEqual([c.gold, c.items, c.exp], [was.gold, was.items, was.exp]);
});
test('ヒント: 3分 進まないと 自分だけに 1つ。4つ目は 答え。だれかが 扉を 開けると 数え直し', async () => {
  const { world, bots, run, P } = await begin(28, 2), [A, B] = bots, G = run.st.G; run.st.who.get(A.s.charId).stall = STALL[0] - 100; await tick(world, bots, 4);
  assert.equal(last(A, 'hint').hints.length, 1); assert.equal(my(B, 'hint').length, 0); assert.ok(/だけが気づける物|自分の手掛かり/.test(last(A, 'hint').hint.lines[0]));
  for (let i = 1; i < 5; i++) { run.st.who.get(A.s.charId).stall = STALL[1]; await tick(world, bots, 4); }
  const h = last(A, 'hint').hints; assert.equal(h.length, 4); assert.ok(Object.values(G.gates).some((q) => q.p.hints[2] === h[3].lines[0]), '答え');
  findAll(world, bots, run, P, P.flow[0]); await solveGate(world, bots, run, P, P.flow[0][0]); assert.equal(run.st.who.get(A.s.charId).lv, 0);
});
test('へんな 送り物では 何も おきない。知らない 古い 画面の 人は 入れない', async () => {
  const { world, bots, run, P } = await begin(29, 2), b = bots[0], G = run.st.G, open = () => Object.values(G.gates).filter((q) => q.open).length;
  for (const m of [{}, { k: 'act' }, { k: 'act', id: 'dev:g1', a: 'try', v: G.gates.g1.p.ans }, { k: 'act', id: 'dev:zz', a: 'try' }, { k: 'mark', id: 'zz' }, { k: 'x' }, { k: 'act', id: {}, a: [], v: {} }]) { b.send({ t: 'my', k: 'shut' }); b.send({ t: 'my', ...m }); }
  await tick(world, bots, 3); assert.equal(open(), 0, '窓を 開いて いない 人の 答えは 受けない');
  const later = P.gates.find((g) => g.id === P.flow[1][0]); assert.ok(later);
  const o = await crew(30, 2); for (const q of o.bots) q.s.conn.web = true; assert.equal(startFdRun(o.world, o.bots.map((q) => q.s), 'escape', 1), null); for (const q of o.bots) q.s.conn.fdMy = true; assert.ok(startFdRun(o.world, o.bots.map((q) => q.s), 'escape', 1)); 
});
test('決まり: 記録の 場所 4・5・★5つ・番人は 5体とも 絵と 話が ある・窓の 謎は 14種', () => {
  assert.deepEqual([fdOf('escape').no, fdOf('case').no], [4, 5]); assert.equal(fdOf('escape').lv.length, 5); assert.equal(FD_LIST.at(-1).id, 'case'); assert.equal(WINDOW_TYPES.length, 14);
  for (let i = 1; i <= 5; i++) { const m = MONSTERS[`my_g${i}`]; assert.equal(m.art, `mys_g${i}`); assert.ok(m.desc.length < 70 && m.boss); }
});
// 広間の 入口から、その 扉の まん中の 前まで 歩いて 行けるか
function reach(from, o) { const m = MAPS[FD_LOBBY], g = [Math.floor(o.x), Math.ceil(o.y)], q = [[Math.floor(from.x), Math.floor(from.y)]], seen = new Set([String(q[0])]); for (const [x, y] of q) { if (x === g[0] && y === g[1]) return true; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const n = [x + a, y + b]; if (!seen.has(String(n)) && !isBlocked(m, ...n, () => true)) { seen.add(String(n)); q.push(n); } } } return false; }
test('扉: 1つの 扉で 遊びを 選ぶ → 練習（1人）／挑戦（2人）→ ★。★は 遊びごと。家族が 中に いれば、とちゅうから 入る', async () => {
  const { world, bots } = await crew(31, 2), [A, B] = bots, q = MAPS[FD_LOBBY].fdProps.find((o) => o.door !== undefined && FD_LIST[o.door].id === 'escape');
  for (const o of MAPS[FD_LOBBY].fdProps.filter((o) => o.door !== undefined)) assert.ok(reach(FD_IN, o), `扉${o.door}の 前まで 歩ける`);
  const door = async (b, pick) => { answers(b, pick); world.placeSession(b.s, FD_LOBBY, q.x, Math.ceil(q.y) + 0.5, 'up', true); await tick(world, bots, 3); const n = b.msgs.length; b.send({ t: 'interact', kind: 'tile', x: Math.floor(q.x), y: Math.ceil(q.y) - 1 }); for (let k = 0; k < 80 && b.s.busy; k++) await tick(world, bots); await tick(world, bots, 6); return JSON.stringify(b.msgs.slice(n).filter((m) => m.t === 'script')); };
  let t = await door(A, []); assert.match(t, /クリアすると開く/); assert.ok(!world.fdRuns?.size);
  for (const b of bots) markClear(b.s.char, fdOf('chase'), 1);
  t = await door(A, [['謎解きの扉', 1], ['練習する', 0]]); assert.match(t, /脱出ゲーム/); assert.match(t, /名探偵/); let run = fdRunOf(world, A.s); assert.ok(run?.prac && run.game === 'case', '名探偵の 練習'); leaveFd(world, A.s);
  world.placeSession(B.s, FD_LOBBY, FD_IN.x, FD_IN.y, 'up', true); await joinParty(world, A, B); await tick(world, bots, 5);
  await door(A, []); run = fdRunOf(world, A.s); assert.ok(run && !run.prac && run.game === 'escape' && run.star === 1 && run.ids.size === 2, '2人で 挑戦');
  leaveFd(world, B.s); await tick(world, bots, 3); t = await door(B, []); assert.match(t, /とちゅうから入る/); assert.ok(isFdRunMap(B.s.map) && fdRunOf(world, B.s) === run);
});
