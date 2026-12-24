// 第145回: サブクエスト 12こ の 行く 所へ 本当に 歩いて 行けるか（人も 壁に 数えた 道）・町の 人が 道を ふさいで いないか・
//   頭の 上に「！」の 出る 人に 話すと 本当に 始まるか（物語の どの 時・昼と 夜）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/world/world.js';
import { MAPS, condOk, isBlocked, npcCovers, chokeAt } from '../public/js/shared/maps/index.js';
import { SCRIPTS, STORY_STEPS } from '../public/js/shared/data/story.js';
import { QB_MEET, QB_EXTRA } from '../public/js/shared/data/quests-b.js';
import { questOffers } from '../public/js/shared/data/quest-offers.js';
import { subQuestHint, subQuestStarted } from '../public/js/shared/data/subquest-hints.js';
import { QV_MEET_BY_ID, qvFlag } from '../public/js/shared/data/quests-v2.js';
import { B1_ROOMS, B2_HOME, B2_STUMP, B3_BASE, B3_NEST, B4_ROUND, B6_GEMS, B6_ICE } from '../public/js/shared/world/qv-scenes-a.js';
import { B7_SHELF, B7_SLOT, B8_AREA, B9_CLUES, B9_WHO, B10_TAN, B10_POT, B11_NODE, B11_SIGNS, B12_STARS } from '../public/js/shared/world/qv-scenes-b.js';

// 物語の すすみ（第4部まで）
const steps = [...STORY_STEPS];
for (const f of ['c13a', 'c13b', 'c13c', 'c13d', 'c14a']) {
  const m = await import(`../public/js/shared/maps/${f}-flags.js`);
  for (const [k, v] of Object.entries(m)) if (/_LINE$/.test(k) && Array.isArray(v)) steps.push(...v);
}
const STEPS = [...new Set(steps)];
const world = (i, night, more = []) => { const F = new Set([...STEPS.slice(0, i + 1), ...more]); return (f) => (f === '@night' ? night : f[0] === '@' ? false : F.has(f)); };

// 人（動く 人は 家の 所）も 宝箱も 壁に 数えた 地図
function walls(m, has, hidden = new Set()) {
  const W = m.w, g = new Uint8Array(W * m.h);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < W; x++) if (isBlocked(m, x, y, has) || m.warpAt?.has(y * W + x)) g[y * W + x] = 1;
  for (const c of m.chests || []) if (condOk(c.show, has)) g[c.y * W + c.x] = 1;
  const base = g.slice();
  for (const n of m.npcs) {
    if (!n.solid || hidden.has(n.id) || !condOk(n.show, has)) continue;
    const cx = Math.floor(n.x), cy = Math.floor(n.y);
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 2; x <= cx + 2; x++) if (x >= 0 && y >= 0 && x < W && y < m.h && npcCovers(n, n.x + 0.5, n.y + 0.5, x, y)) g[y * W + x] = 1;
  }
  return { g, base };
}
function flood(m, g, starts) {
  const W = m.w, seen = new Uint8Array(g.length), q = [];
  for (const [x, y] of starts) { const i = y * W + x; if (!g[i] && !seen[i]) { seen[i] = 1; q.push(i); } }
  for (let h = 0; h < q.length; h++) for (const d of [1, -1, W, -W]) {
    const t = q[h] + d, x = q[h] % W;
    if (t < 0 || t >= g.length || (d === 1 && x === W - 1) || (d === -1 && x === 0) || g[t] || seen[t]) continue;
    seen[t] = 1; q.push(t);
  }
  return seen;
}
const tile = (p) => (Array.isArray(p) ? p : [Math.floor(p.x), Math.floor(p.y)]);

// 入口（洞窟は 外から 入った 所・町は 門の 外）→ 行く 所。on … その マスへ のる・by … となりで 調べる
const GO = {
  b1: { from: [23, 33], by: [...B1_ROOMS.flatMap((r) => r.spots), [20, 14], [23, 14], [26, 14]] },
  b2: { from: [110, 62], by: [...B2_HOME, ...B2_STUMP] },
  b3: { from: [20, 28], by: [...B3_BASE, B3_NEST], flags: ['c3_v1'] },
  b4: { from: [10, 20], on: B4_ROUND.flatMap((r) => [...r.line, ...(r.mid?.at || [])]), by: B4_ROUND.map((r) => r.gh) },
  b5: { from: [15, 21], by: [] },
  b6: { from: [6, 32], on: B6_GEMS, by: B6_ICE },
  b7: { from: [58, 34], by: [...B7_SHELF, ...B7_SLOT] },
  b8: { from: [22, 112], by: [[B8_AREA[0], B8_AREA[1]]], loose: true },
  b9: { from: [100, 96], by: [...B9_CLUES, ...B9_WHO] },
  b10: { from: [40, 98], by: [...B10_TAN, B10_POT] },
  b11: { from: [112, 62], by: B11_SIGNS.map((s) => B11_NODE[s]).concat(B11_NODE.H) },
  b12: { from: [20, 27], on: B12_STARS },
};
test('12こ とも: 人も 壁に 数えた 道で、待って いる 人・行く 所の ぜんぶへ 行ける（受けられる ように なった 時から さいごまで・昼と 夜）', () => {
  const bad = [];
  for (const q of QB_MEET) {
    const G = GO[q.id], m = MAPS[q.map], i0 = STEPS.indexOf(q.wait);
    assert.ok(i0 >= 0, q.wait);
    for (const i of new Set([i0, Math.round((i0 + STEPS.length - 1) / 2), STEPS.length - 1])) for (const night of [false, true]) {
      const has = world(i, night, [qvFlag.met(q.id), qvFlag.on(q.id), ...(G.flags || [])]);
      const { g } = walls(m, has), W = m.w;
      const seen = flood(m, g, [G.from]);
      const ok = (x, y) => !!seen[y * W + x];
      const near = (x, y) => ok(x, y) || ok(x + 1, y) || ok(x - 1, y) || ok(x, y + 1) || ok(x, y - 1);
      const say = (what, x, y) => bad.push(`${q.id} ${what} (${x},${y}) ${STEPS[i]}${night ? ' 夜' : ''}`);
      if (g[G.from[1] * W + G.from[0]]) say('入口が ふさがる', ...G.from);
      if (!near(...q.spot)) say('待って いる 人', ...q.spot);
      for (const p of G.on || []) if (!ok(...tile(p))) say('のる 所', ...tile(p));
      if (!G.loose) for (const p of G.by || []) if (!near(...tile(p))) say('調べる 所', ...tile(p));
    }
    // おわった あとの 人と 物にも 行ける
    const has = world(STEPS.length - 1, false, [qvFlag.done(q.id), ...(G.flags || [])]);
    const seen = flood(m, walls(m, has).g, [G.from]);
    for (const e of QB_EXTRA.filter((n) => n.q === q.id)) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen[(e.y + b) * m.w + e.x + a])) bad.push(`${q.id} おわった あと ${e.name}`);
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('歩きまわる 人: 幅 1マスの 道・曲がりかど・戸口へは 入らない（どこに 来ても、12この 行く 所へ 行ける）', () => {
  const N = MAPS.north;
  assert.ok(chokeAt(N, 104, 93) && chokeAt(N, 108, 93) && chokeAt(N, 109, 93), 'ユノハの 南の 道');
  assert.ok(!chokeAt(N, 100, 85));
  const bad = [];
  for (const q of QB_MEET) {
    const G = GO[q.id], m = MAPS[q.map], W = m.w, has = world(STEPS.length - 1, false, [qvFlag.met(q.id), qvFlag.on(q.id), ...(G.flags || [])]);
    const pts = [q.spot, ...(G.on || []), ...(G.loose ? [] : G.by || [])].map(tile);
    const x0 = Math.min(G.from[0], ...pts.map((p) => p[0])) - 4, x1 = Math.max(G.from[0], ...pts.map((p) => p[0])) + 4, y0 = Math.min(G.from[1], ...pts.map((p) => p[1])) - 4, y1 = Math.max(G.from[1], ...pts.map((p) => p[1])) + 4;
    for (const n of m.npcs) {
      if (!n.solid || !n.wander || !condOk(n.show, has) || n.x < x0 || n.x > x1 || n.y < y0 || n.y > y1) continue;
      const { g } = walls(m, has, new Set([n.id]));
      const hx = Math.floor(n.x), hy = Math.floor(n.y);
      for (let y = hy - n.wander; y <= hy + n.wander; y++) for (let x = hx - n.wander; x <= hx + n.wander; x++) {
        const i = y * W + x;
        if (g[i] || (chokeAt(m, x, y) && !(x === hx && y === hy))) continue;
        g[i] = 1;
        const seen = flood(m, g, [G.from]);
        g[i] = 0;
        for (const [px, py] of pts) if (![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen[(py + b) * W + px + a])) bad.push(`${q.id} ${n.id}が (${x},${y}) に いると (${px},${py}) へ 行けない`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('b12: 星は 15こ とも 本当に さわれる（かべの 中・人の 上・べつの しかけの マスに ない）', () => {
  const m = MAPS.hoshiyomi;
  assert.equal(new Set(B12_STARS.map((p) => tile(p).join())).size, 15);
  for (const p of B12_STARS) {
    const [x, y] = tile(p);
    assert.ok(!isBlocked(m, x, y, () => true) && !isBlocked(m, x, y, () => false), `${x},${y} かべ`);
    assert.ok(!m.npcs.some((n) => Math.floor(n.x) === x && Math.floor(n.y) === y), `${x},${y} 人`);
    assert.ok(!m.npcs.some((n) => n.solid && n.wander && Math.abs(Math.floor(n.x) - x) <= n.wander && Math.abs(Math.floor(n.y) - y) <= n.wander), `${x},${y} 歩きまわる 人が のる`);
    assert.ok(!(m.triggers || []).some((t) => condOk(t.show, (f) => f !== 'c5_y_stars') && x >= t.x && y >= t.y && x < t.x + (t.w || 1) && y < t.y + (t.h || 1)), `${x},${y} しかけ`);
  }
});

test('町の 人が 道を ふさいで いない: 人を 壁に 数えても、4マスより 広い 所へ 行けなく ならない', () => {
  // 家の 中の 人（奥には 何も ない。中の 人と 話せる）
  const OK = new Set(['c3_v_woman', 'c7_town6', 'c13b_lampman', 'ami_mom', 'ami']);
  const bad = new Set();
  for (let k = 0; k < 10; k++) for (const night of [false, true]) {
    const i = Math.round(k * (STEPS.length - 1) / 9), has = world(i, night);
    for (const [id, m] of Object.entries(MAPS)) {
      const { g, base } = walls(m, has), W = m.w, left = g.slice(), whole = new Map();
      // 人が いない 時の つながり → 人が いる 時に いくつに わかれるか
      const comp = new Int32Array(base.length).fill(-1);
      let n = 0;
      for (let s = 0; s < base.length; s++) if (!base[s] && comp[s] < 0) { const f = flood(m, base, [[s % W, Math.floor(s / W)]]); for (let j = s; j < f.length; j++) if (f[j]) comp[j] = n; n++; if (n > 400) break; }
      const parts = [];
      for (let s = 0; s < left.length; s++) if (!left[s]) {
        const q = [s]; left[s] = 1;
        for (let h = 0; h < q.length; h++) for (const d of [1, -1, W, -W]) { const t = q[h] + d, x = q[h] % W; if (t < 0 || t >= left.length || (d === 1 && x === W - 1) || (d === -1 && x === 0) || left[t]) continue; left[t] = 1; q.push(t); }
        parts.push(q);
        const c = comp[s];
        if (c >= 0 && (!whole.has(c) || whole.get(c).length < q.length)) whole.set(c, q);
      }
      for (const q of parts) {
        if (q.length < 4 || comp[q[0]] < 0 || whole.get(comp[q[0]]) === q) continue;
        const by = m.npcs.filter((e) => e.solid && condOk(e.show, has) && q.some((j) => Math.abs((j % W) - Math.floor(e.x)) + Math.abs(Math.floor(j / W) - Math.floor(e.y)) === 1)).map((e) => e.id);
        if (by.some((e) => OK.has(e))) continue;
        bad.add(`${id} (${q[0] % W},${Math.floor(q[0] / W)}) ${q.length}マス … ${by.join('・')}`);
      }
    }
  }
  assert.deepEqual([...bad], []);
});

// 頭の 上に「！」の 出る 人 → 話すと 始まる（先に 物語の 話を する 人は、つづけて 話せば 始まる。4回まで）
test('「！」の 出る 人は みんな、話すと 本当に 始まる（物語の すべての 時・昼と 夜）', () => {
  const bad = new Map();
  for (let i = 0; i < STEPS.length; i++) for (const night of [false, true]) {
    const flags0 = Object.fromEntries(STEPS.slice(0, i + 1).map((f) => [f, true]));
    const c = { name: 'x', flags: flags0, items: [], keyItems: [], quests: {}, kills: {}, level: 100, job: 'warrior', jobs: {}, gold: 1e6 };
    const has = (f) => (f === '@night' ? night : !!flags0[f]);
    for (const o of questOffers(c, { has })) {
      if (!o.npc || String(o.id).startsWith('poster')) continue;
      const hint = subQuestHint(o.id), qv = QV_MEET_BY_ID[o.id];
      if (!hint && !qv) continue;
      const flags = { ...flags0 }, c2 = { ...c, flags, quests: {} };
      let ok = false;
      for (let t = 0; t < 4 && !ok; t++) {
        const n = MAPS[o.map].npcs.find((e) => e.id === o.npc && condOk(e.show, (f) => (f === '@night' ? night : !!flags[f])));
        if (!n) break;
        const x = { c: c2, name: 'x', night, clock: night ? 0.7 : 0.2, helper: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, kills: () => 0, quest: (k) => c2.quests[k], partyChars: () => [c2] };
        const got = [];
        const walk = (st) => { for (const s of st || []) { if (s[0] === 'flag') got.push(s[1]); if (s[0] === 'choice') for (const b of s[3] || []) walk(b); if (s[0] === 'if') walk(s[1](x) ? s[2] : s[3]); } };
        walk(SCRIPTS[n.script]?.(x));
        for (const f of got) flags[f] = true;
        ok = hint ? subQuestStarted(c2, hint) : got.includes(qvFlag.on(o.id));
      }
      if (!ok) { const k = `${o.id} … ${o.npc}`; bad.set(k, [...(bad.get(k) || []), `${STEPS[i]}${night ? '（夜）' : ''}`]); }
    }
  }
  assert.deepEqual([...bad].map(([k, v]) => `${k}: ${v[0]}〜${v.at(-1)}（${v.length}）`), []);
});
