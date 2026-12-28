// 謎解きの扉の 名探偵（★2〜5。★1は 物語 → mystery-story.test.js）: くじの 確かめ（少しだけ。たくさんは tools/mystery-case-check.mjs）と、本物の 世界で 最後まで
import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, look, tick, finish, put } from './mystery-play.js';
import { checkOne } from '../tools/mystery-case-check.mjs';
import { CASES } from '../public/js/shared/data/mystery-cases.js';
import { makeCase, breaks, present, clueOf, personOf, openingLines, truthLines, endLines } from '../public/js/shared/mystery-logic.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MY_PLACES } from '../public/js/shared/maps/mystery-maps.js';
import { MY_MODES } from '../public/js/shared/world/mystery.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';

const man = (P, G, who) => P.seats[personOf(G, who).at];
const act = (b, id, a, v) => { const n = b.msgs.length; b.send({ t: 'my', k: 'act', id, a, v }); return b.msgs.slice(n).filter((m) => m.t === 'my' && m.k === 'card').pop()?.card || null; };
// 自分の 気づける 手がかりを 全部 見つける（物と 人）
function findMine(world, bots, run, P) {
  const G = run.st.G;
  for (const b of bots) for (const c of G.clues) {
    if (G.own[c.id] !== b.s.charId || G.found[b.s.charId]?.includes(c.id)) continue;
    if (c.spot) { const s = P.spots.find((x) => x.id === c.spot); look(world, b, s.at, s.wall); } else { const k = look(world, b, man(P, G, c.by)); assert.equal(k?.id, `man:${c.by}`); act(b, k.id, 'more'); }
    assert.ok(G.found[b.s.charId]?.includes(c.id), `${c.id} を 見つけられない（${c.spot || c.by}）`);
  }
}
const secrets = (b) => JSON.stringify(b.msgs.filter((m) => m.t !== 'chat'));

test('くじ: どの 事件・人数でも、犯人は ただ1人に 決まる', () => {
  for (let star = 1; star <= 5; star++) for (let n = 1; n <= 5; n++) for (let i = 0; i < 12; i++) assert.deepEqual(checkOne(star, n, 7000 + i).bad, [], `★${star} ${n}人 種${7000 + i}`);
});

// 本番と 同じ 作り方（MY_MODES.case.make）で 作る。くじの 形を いろいろ
const real = (star, seed, n = 3) => { const v = [seed / 4294967296], R = makeRng(seed); return MY_MODES.case.make({ star, ids: ['p1', 'p2', 'p3', 'p4', 'p5'].slice(0, n), rng: () => v.pop() ?? R.next() }); };
test('遊びが 足す 物は、くじの 中身（事件の 時こく など）を 消さない', () => {
  for (let star = 1; star <= 5; star++) for (let i = 1; i <= 40; i++) {
    const n = 1 + i % 5, ids = ['p1', 'p2', 'p3', 'p4', 'p5'].slice(0, n), seed = i * 7919, a = makeCase({ star, ids, rng: makeRng(seed) }), b = real(star, seed, n);
    for (const k of Object.keys(a)) assert.deepEqual(b[k], a[k], `★${star} 種${seed}: G.${k}`);
  }
});
test('本番と 同じ 作り方で、全員の うそが 証拠で くずせて、どの 話にも うめ忘れが ない（27人 × 方法 × 時こく）', () => {
  const ng = /[{}]|undefined|\bnull\b|NaN|\[object/, seen = new Set(); let want = 0;
  for (const [star, C] of Object.entries(CASES)) {
    want += C.people.reduce((k, p) => k + p.ways.length, 0) * C.slots.length;
    for (let i = 1; i <= 700; i++) {
      const G = real(+star, i * 104729, 1 + i % 5), all = [];
      const key = [G.c, G.way, G.t].join(); if (seen.has(key) && i > 60) continue; seen.add(key);
      for (const p of C.people) {
        if (G.role[p.id] !== 'plain') { const c = G.clues.find((x) => breaks(G, x.id).includes(p.id)); assert.ok(c, `★${star} ${i}: ${p.name} の うそを くずせない`); assert.ok(['conf', 'swap'].includes(present(G, c.id, p.id).k)); }
        for (const c of G.clues) for (const said of [false, true]) all.push(present(G, c.id, p.id, said).text || 'ok');
      }
      all.push(...G.clues.flatMap((c) => [c.title, c.text, c.short]), ...openingLines(G), ...[...truthLines(G), ...endLines(G)].map((l) => l[1]));
      for (const t of all) assert.ok(t && !ng.test(t), `★${star} ${i}: ${t}`);
    }
  }
  assert.equal(seen.size, want, '犯人 × 方法 × 時こくの 組が 全部 出る');
});

test('事件の 部屋の 物・人・外した 時の 言葉・正体が そろって いる', () => {
  for (const [n, C] of Object.entries(CASES)) {
    const P = MY_PLACES[`c${n}`];
    for (const [r, R] of Object.entries(C.rooms)) { assert.ok(P.rooms[r], `${n} ${r}`); for (const id of Object.keys(R.spots)) assert.ok(P.spots.some((s) => s.id === id && s.room === r), `${n} ${r} ${id}`); }
    for (const p of C.people) { assert.ok(P.seats[p.at], p.id); assert.ok(C.wrong[p.id], p.id); }
    assert.ok(MONSTERS[`my_k${n}`]);
  }
});

for (const [star, n] of [[2, 1], [3, 2], [5, 3]]) test(`★${star}・${n}人: 調べて、うそを くずして、犯人を 当てて、ボスに 勝つ`, async () => {
  const { world, bots, run, P } = await begin(4100 + star, n, star, { mode: 'case', prac: n === 1, lv: star > 2 ? 120 : 60 });
  const G = run.st.G, secret = () => JSON.stringify([G.c, G.way, G.t, G.f, G.role, G.at, G.clues]), first = secret(), from = new Map(bots.map((b) => [b, b.msgs.length])); assert.equal(run.st.ph, 'play');
  findMine(world, bots, run, P);
  // 自分の 手がかりの 文は、ほかの 人へ 届かない
  for (const b of bots) for (const c of G.clues) if (G.own[c.id] !== b.s.charId) assert.ok(!secrets(b).includes(JSON.stringify(c.text).slice(1, -1)), `${c.id} が もれた`);
  for (const b of bots) { assert.ok(!secrets(b).includes('"own"') && !secrets(b).includes('"role"')); }
  // うそを くずす
  let broke = 0;
  for (const b of bots) for (const cid of G.found[b.s.charId]) for (const who of breaks(G, cid)) { const k = look(world, b, man(P, G, who)); act(b, k.id, 'show'); const r = act(b, k.id, 'try', cid); assert.ok(G.said[b.s.charId]?.[who], `${cid} → ${who}: ${JSON.stringify(r?.lines)}`); broke++; }
  assert.ok(broke > 0);
  // 推理を 始める → 全員の 返事 → 答え（1人が 答えても、ほかの 人へは 人数だけ）
  const t = look(world, bots[0], P.table); assert.equal(t?.id, 'table'); act(bots[0], 'table', 'go');
  for (const b of bots.slice(1)) act(b, 'ready', 'yes');
  assert.equal(G.ph, 'vote'); await tick(world, bots, 40); assert.equal(secret(), first, '待つ 時間の 時計が、事件の 時こくを 動かさない');
  const key = G.clues.find((c) => c.id === `b:${G.c}`).id, holder = bots.find((b) => G.found[b.s.charId].includes(key)), rest = bots.filter((b) => b !== holder), before = new Map(rest.map((b) => [b, b.msgs.length]));
  act(holder, 'vote', 'try', { who: G.c, clue: key });
  for (const b of rest) { const said = JSON.stringify(b.msgs.slice(before.get(b))); assert.ok(!said.includes('votes') && !said.includes('"clue"'), 'ほかの 人の 答えが 見える'); }
  for (const b of rest) act(b, 'vote', 'try', { who: G.c, clue: '' });
  assert.equal(G.ph, 'end'); assert.equal(G.right, true);
  if (n > 1) assert.ok(await finish(world, bots, run)); else { for (let i = 0; i < 400 && bots[0].s.map !== 'famdun_gate'; i++) await tick(world, bots, 20); assert.equal(bots[0].s.map, 'famdun_gate'); } // 練習は 広間へ
  assert.ok(!run.st.strong); assert.ok(run.st.outro);
  assert.equal(secret(), first, '始まってから 終わるまで、事件の 中身は 変わらない');
  // 画面に 届いた 文に、うめ忘れが ない。真相の 文が 届いて いる
  for (const b of bots) { const all = JSON.stringify(b.msgs.slice(from.get(b))), bad = all.match(/.{0,60}(\{[a-z]\w*\}|undefined|NaN).{0,30}/); assert.ok(!bad, bad?.[0]); assert.ok(all.includes(CASES[star].slots[G.t])); }
});

test('全員が 外しても、真相が 出て、強い ボスに なり、終われる。切れた 人の 手がかりは 残った 人へ', async () => {
  const { world, bots, run, P } = await begin(4207, 2, 2, { mode: 'case', lv: 60 });
  const G = run.st.G, [a, b] = bots, wrong = CASES[2].people.find((p) => p.id !== G.c).id;
  b.s.away = true; await tick(world, bots, 200);
  assert.ok(Object.values(G.own).every((id) => id === a.s.charId), JSON.stringify(G.own));
  b.s.away = false; await tick(world, bots, 10);
  look(world, a, P.table); act(a, 'table', 'go'); act(b, 'ready', 'no'); assert.equal(G.ph, 'look');
  look(world, a, P.table); act(a, 'table', 'go'); act(b, 'ready', 'yes');
  for (const x of bots) act(x, 'vote', 'try', { who: wrong, clue: '' });
  assert.equal(G.right, false); for (let i = 0; i < 200 && !run.st.strong; i++) await tick(world, bots, 10);
  assert.equal(run.st.strong, true); assert.ok(clueOf(G, `b:${G.c}`)); assert.ok(await finish(world, bots, run));
});

test('答え選び: ほかの 全員が 答えて 30秒、のこりの 人が さわって いなければ 先へ。選んで いる 人は 待つ', async () => {
  for (const busy of [false, true]) {
    const { world, bots, run, P } = await begin(4211, 3, 2, { mode: 'case', lv: 60 }), G = run.st.G, [a, b, c] = bots;
    look(world, a, P.table); act(a, 'table', 'go'); act(b, 'ready', 'yes'); act(c, 'ready', 'yes'); assert.equal(G.ph, 'vote'); await tick(world, bots, 700); assert.equal(G.ph, 'vote', 'まだ だれも 答えて いない');
    act(a, 'vote', 'try', { who: G.c, clue: '' }); await tick(world, bots, 20); act(b, 'vote', 'try', { who: G.c, clue: '' });
    for (let i = 0; i < 32 && G.ph === 'vote'; i++) { if (busy) c.send({ t: 'my', k: 'hi' }); await tick(world, bots, 20); if (i === 27) assert.equal(G.ph, 'vote', '30秒までは 待つ'); }
    assert.equal(G.ph, busy ? 'vote' : 'end'); if (!busy) assert.equal(G.right, true);
  }
});
test('答え選び: 始まる 前に 2分 手を 止めて いた 人も、いっしょに 集まり、30秒は 待って もらえる', async () => {
  const { world, bots, run, P } = await begin(4212, 3, 2, { mode: 'case', lv: 60 }), G = run.st.G, M = run.st.M, [a, b, c] = bots, id = c.s.charId;
  put(world, c, P.seats[personOf(G, G.c).at].map((v, i) => v + i)); const far = M.at(id);
  for (let i = 0; i < 26; i++) { for (const x of [a, b]) x.send({ t: 'my', k: 'hi' }); await tick(world, bots, 100); } assert.ok(!M.ids().includes(id), '2分 さわって いない');
  look(world, a, P.table); act(a, 'table', 'go'); act(b, 'ready', 'yes'); assert.equal(G.ph, 'vote'); assert.equal(M.ids().length, 3);
  assert.notDeepEqual(M.at(id), far, '集合の 場所へ'); for (const x of bots) assert.ok(Math.hypot(M.at(x.s.charId)[0] - P.start[0], M.at(x.s.charId)[1] - P.start[1]) < 2.6);
  for (const x of [a, b]) act(x, 'vote', 'try', { who: G.c, clue: '' }); assert.equal(G.ph, 'vote', '最後の 人が 答えた とたんに 締め切らない');
  await tick(world, bots, 560); assert.equal(G.ph, 'vote', '30秒までは 待つ'); await tick(world, bots, 80); assert.equal(G.ph, 'end');
});
test('証拠を 見せる 窓: 開き直すと、前の 選びは 消える。同じ 窓の 描き直しでは 残る', async () => {
  const was = globalThis.document, wasNode = globalThis.Node, node = () => { const e = { children: [], style: {}, dataset: {}, on: false, isConnected: true, classList: { add() {}, remove() {}, toggle: (k, v) => { if (k === 'on') e.on = !!v; } }, setAttribute() {}, addEventListener: (k, f) => { e[`on${k}`] = f; }, append: (...l) => { e.children.push(...l); }, appendChild: (x) => { e.children.push(x); } }; return e; };
  globalThis.document = { createElement: node, createTextNode: (t) => t, getElementById: () => ({}), head: node() };
  globalThis.Node = class { static [Symbol.hasInstance](x) { return !!x?.children; } };
  try {
    const { MY_UIS } = await import('../public/js/client/mystery-case-ui.js'), mem = { a: {}, b: {} }, l = [{ id: 'c1', t: '1' }, { id: 'c2', t: '2' }]; let get, box = null;
    const open = (who, again = false) => { if (box && !again) box.isConnected = false; box = MY_UIS.evid({ l }, { mem: mem[who], el, sfx() {}, paint() {}, go: (t, f) => { get = f; } }).children[0]; return box; }, push = (i) => { box.children[i].onclick({ stopPropagation() {} }); };
    const { el } = await import('../public/js/client/ui/dom.js');
    open('a'); assert.equal(get(), null); push(0); assert.equal(get(), 'c1'); open('a', true); assert.equal(get(), 'c1', '描き直し'); assert.ok(box.children[0].on);
    open('b'); assert.equal(get(), null, 'ほかの 人'); push(0); assert.equal(get(), 'c1', '同じ 証拠を 押すと 選べる'); open('a'); assert.equal(get(), null, '前の 人に もどった'); push(0); assert.equal(get(), 'c1'); open('a'); assert.equal(get(), null, '同じ 人に もう 一度');
  } finally { if (was === undefined) delete globalThis.document; else globalThis.document = was; if (wasNode === undefined) delete globalThis.Node; else globalThis.Node = wasNode; }
});
test('手を 止めて いる 人の 手掛かりは、のこりの 人も 気づける。その 人の 分は 消えない', async () => {
  const { world, bots, run, P } = await begin(4220, 3, 2, { mode: 'case', lv: 60 }), G = run.st.G, M = run.st.M, [a, b, c] = bots, id = c.s.charId, own = { ...G.own }, got = [];
  findMine(world, [a], run, P); const n = G.found[a.s.charId].length;
  M.gain = (who, at) => got.push([who, at]); MY_MODES.case.idle(M, id); MY_MODES.case.idle(M, id);
  assert.deepEqual(G.own, own); assert.deepEqual(got.map((x) => x[0]).sort(), [a, b].map((x) => x.s.charId).sort(), '1度だけ 知らせる');
  const spots = MY_MODES.case.spots(M).map((s) => s.id).concat(P.spots.map((s) => s.id)); for (const [, at] of got) for (const x of at) assert.ok(spots.includes(x), x);
  for (const k of G.clues.filter((x) => own[x.id] === id)) { if (k.spot) { const s = P.spots.find((x) => x.id === k.spot); look(world, a, s.at, s.wall); } else { const w = look(world, a, man(P, G, k.by)); act(a, w.id, 'more'); } }
  assert.equal(G.found[a.s.charId].length, n + Object.values(own).filter((x) => x === id).length);
  assert.ok(!JSON.stringify(b.msgs).includes('"any"')); findMine(world, [c], run, P);
});
test('ヒント: 何も 見つけて いない 時も、全部 見つけた あとも、4だん とも 文が 出る（犯人の 名前だけを 言わない）', async () => {
  const { world, bots, run, P } = await begin(4301, 2, 5, { mode: 'case' }), M = run.st.M, G = run.st.G;
  const all = () => { for (const b of bots) for (let lv = 1; lv <= 4; lv++) { const h = MY_MODES.case.hint(M, b.s.charId, lv); assert.ok(h.title && h.lines.length && h.lines.every((t) => t && !/undefined|\{/.test(t)), JSON.stringify(h)); const names = CASES[5].people.filter((p) => h.lines.join().includes(p.name)); assert.ok(!h.lines.join().includes('疑い') || names.length === 2, h.lines.join()); } };
  all(); findMine(world, bots, run, P); all();
  for (const b of bots) for (const cid of G.found[b.s.charId]) for (const who of breaks(G, cid)) { look(world, b, man(P, G, who)); act(b, `man:${who}`, 'show'); act(b, `man:${who}`, 'try', cid); }
  all();
});
