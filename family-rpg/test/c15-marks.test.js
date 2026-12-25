// 第5部 第1章の「次の 行き先」の 赤い しるし（第154回。骨の 谷で、通りすぎた 所にも 残って 3つ 同時に 出て いた）
//   第1〜4幕の 全部の 段 × 全部の 地図で: しるしは 今の 目標の 1つだけ・すんだ 場面の 所に 残らない・まだ 行けない 先に 出ない
//   わざと いくつか 出す 所は MANY に 書く
//   node --test test/c15-marks.test.js
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { CH16A_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c16a.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { questMarks, liveTargets } from '../public/js/shared/data/quest-targets.js';
import { CH15_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c15.js';
import { C15A_OBJ, WORK_OBJ_ALL, CH15A_PROGRESS, objective15a } from '../public/js/shared/data/story-c15a.js';
import { CH15B_PROGRESS } from '../public/js/shared/data/story-c15b.js';
import { C15C_OBJ, CH15C_PROGRESS } from '../public/js/shared/data/story-c15c.js';
import { C15D_OBJ, CH15D_PROGRESS } from '../public/js/shared/data/story-c15d.js';
import { C15A, C15A_MAP } from '../public/js/shared/maps/c15a-flags.js';
import { C15A_MARK, C15A_WORK, C15A_WOODS } from '../public/js/shared/maps/c15a-names.js';
import { C15C, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_MARK } from '../public/js/shared/maps/c15c-names.js';
import { C15D_MISSED } from '../public/js/shared/maps/c15d-names.js';
import { C15D_MAP } from '../public/js/shared/maps/c15d-flags.js';
import { sigFlag } from '../public/js/shared/drum-talk.js';

// わざと いくつか 出す 所（どれからでも よい 所だけ）
const MANY = [
  { map: C15A_MAP.beach, objs: WORK_OBJ_ALL, max: 5, why: '火の 用意: まき3・水・テントは、どれからでも よい（すんだ 物は 消える）' },
  { map: C15C_MAP.village, objs: [C15C_OBJ.start], max: 3, why: '太鼓の 合図: 2・3・4番の 先生は、どの 順でも 習える（習った 先生は 消える）' },
];
const FALL_SIDES = [{ name: '滝の 外', pos: { x: 21.5, y: 40.5 }, ok: (x) => x < 44 }, { name: '滝の うら', pos: { x: 57.5, y: 44.5 }, ok: (x) => x >= 44 }];

// すんだ 場面の わくの 中でも、しるしが 正しい 所
const STAY = {
  c15b_herd_event: '群れの 広場（35×25マス）。子どもの 首長も 母さん首長も この 中に いる',
  c15c_night_event: '村の 広場（27×14マス）。長の オオドンが この 中に いる', c15d_start_event: 'オオドンの となり。章の あとの 目標は、ここへ もどる',
};

const subsets = (l) => Array.from({ length: 1 << l.length }, (_, b) => l.filter((_, i) => b & (1 << i)));
const WORKS = [...C15A_WOODS, C15A_WORK.water, C15A_WORK.tent], CAGES = [1, 2, 3, 4, 5].map((n) => C15C_MARK[`cage${n}`]), SIGS = [1, 2, 3, 4, 5].map(sigFlag);
// 段: 幕ごとの 目標の 表（CH15A〜D_PROGRESS）の しるしを 1つずつ 足して いく。用意・ふた・合図・おりは 全部の 組み合わせ
const STEPS = (() => {
  const out = [], done = [], add = (name, more, obj) => out.push({ name, flags: Object.fromEntries([...done, ...more].map((f) => [f, true])), obj });
  for (const [f, obj] of [...CH15A_PROGRESS, ...CH15B_PROGRESS, ...CH15C_PROGRESS, ...CH15D_PROGRESS]) {
    if (obj === C15D_OBJ.miss) { add(obj, [C15D_MISSED], obj); continue; }
    if (typeof f !== 'string') { // 火の 用意（8行を 1回で）
      if (done.includes(C15A.land)) continue;
      done.push(C15A.land);
      for (const s of subsets(WORKS)) { const fl = new Set([...done, ...s]); add(`用意 ${s}`, s, objective15a((k) => fl.has(k))); }
      done.push(...WORKS);
      continue;
    }
    done.push(f);
    if (f === C15A.mid) for (const more of [[], [C15A_MARK.lid]]) add(`${obj}${more}`, more, obj);
    else if (f === C15C.start) { for (const s of subsets(SIGS)) if (s.length < 5 && (!s.length || s.includes(SIGS[0])) && (!s.includes(SIGS[4]) || s.length === 5)) add(`${obj}${s}`, s, obj); } else if (f === C15C.jungle) { for (const s of subsets(CAGES)) add(`${obj}${s}`, s, obj); } else add(obj, [], obj);
    if (f === C15A.mid) done.push(C15A_MARK.lid);
    if (f === C15C.start) done.push(...SIGS);
    if (f === C15C.jungle) done.push(...CAGES);
  }
  return out;
})();
const maps = Object.values(MAPS).filter((m) => m.id.startsWith('c15'));
const marksOf = (st, id, pos) => questMarks({ flags: st.flags, objective: st.obj }, id, st.obj, [], pos).filter((m) => m.kind === 'main');
// 滝の うらへは、滝に 着いた 場面（C15C_MARK.fall）を 見てから しか 入れない
const views = (st, id) => (id === C15C_MAP.fall ? FALL_SIDES.slice(0, st.flags[C15C_MARK.fall] ? 2 : 1) : [{ name: '', pos: { x: 1, y: 1 }, ok: () => true }]);
const each = (fn) => { for (const st of STEPS) for (const m of maps) for (const v of views(st, m.id)) fn(st, m, v, marksOf(st, m.id, v.pos), `${m.id}${v.name && `（${v.name}）`}「${st.name}」`); };

test('段の 表に、第1〜4幕の 目標が 全部 ある', () => {
  const have = new Set(STEPS.map((s) => s.obj));
  // 第2章が 開くと、第2章 第1幕の 目標も この 表に つながる（その 段は c16-int・c17-marks の テストが 見る）
  const next = new Set(PART5_C16A_OPEN ? Object.keys(CH16A_OBJECTIVE_TARGETS) : []);
  assert.deepEqual(Object.keys(CH15_OBJECTIVE_TARGETS).filter((o) => !have.has(o) && !next.has(o)), []);
});

test('どの 段・どの 地図でも、次の 行き先の しるしは 1つ（わざと いくつか 出す 所は 表の とおり）', () => {
  const bad = [], used = new Map();
  each((st, m, v, marks, name) => {
    const many = MANY.find((k) => k.map === m.id && k.objs.includes(st.obj)), max = many ? many.max : 1;
    if (many) used.set(many, Math.max(used.get(many) || 0, marks.length));
    if (marks.length > max) bad.push(`${name}: ${marks.map((q) => `(${q.x},${q.y})`).join('')}`);
    if (marks.some((q) => !q.via && !v.ok(q.x))) bad.push(`${name}: 自分の いない 方に しるし`);
  });
  assert.deepEqual(bad, []);
  for (const k of MANY) assert.equal(used.get(k), k.max, k.why);
});

test('すんだ 場面の 所に、しるしが 残らない', () => {
  const bad = [];
  each((st, m, v, marks, name) => {
    const has = (f) => !!st.flags[f], inZ = (t, q) => q.x >= t.x && q.y >= t.y && q.x < t.x + t.w && q.y < t.y + t.h;
    for (const q of marks) {
      if (q.via || (m.warps || []).some((w) => w.x === q.x && w.y === q.y)) continue; // 出口は、通りすぎても 使う
      const z = m.triggers.filter((t) => t.show && inZ(t, q)), old = z.filter((t) => !STAY[t.script] && (t.show.not || []).some(has));
      if (old.length && !z.some((t) => condOk(t.show, has))) bad.push(`${name}: (${q.x},${q.y}) ${old.map((t) => t.script)}`);
    }
  });
  assert.deepEqual([...new Set(bad)], []);
});

// 行っても 何も 起きない 所に しるしを 置かない: しるしの 所か となりに、出口・いま 出る わく・人・しらべる 物が ある
const ALONE = { // 遊び（world/qv-scenes-c15*.js）の 品の 所・手前で かならず わくを ふむ 所
  c15a_cave_3: ['17,11'], // 手前の わく（y13・14）で 大家さんの 場面
  c15b_sea: ['26,27'], c15b_back: ['17,16'], // 子どもの 首長・草の 布団
  c15c_village: ['24,38'], c15c_cove: ['15,9', '22,29', '33,11', '41,27', '54,14'], // 食べっこの 台・おり
  c15d_bone: ['103,17', '88,42'], // 足音の 道の 先・荷車（手前の わく y33〜36）
  c15d_run: ['463,23'], // 丘
};
test('しるしの 所へ 行くと、何かが ある', () => {
  const bad = new Set(), used = new Set();
  each((st, m, v, marks) => {
    const has = (f) => !!st.flags[f];
    for (const q of marks) {
      if (q.via) continue;
      const near = (o) => Math.max(o.x - q.x, q.x - (o.x + (o.w || 1) - 1), o.y - q.y, q.y - (o.y + (o.h || 1) - 1)) <= 0;
      const by = (o) => Math.max(Math.abs(Math.floor(o.x) - q.x), Math.abs(Math.floor(o.y) - q.y)) <= 1;
      if (m.warps.some(near) || m.triggers.some((t) => condOk(t.show, has) && near(t)) || [...m.npcs, ...m.actions].some((o) => condOk(o.show, has) && by(o))) continue;
      if (ALONE[m.id]?.includes(`${q.x},${q.y}`)) used.add(`${m.id} ${q.x},${q.y}`); else bad.add(`${m.id} (${q.x},${q.y}) ${st.obj}`);
    }
  });
  assert.deepEqual([...bad], []);
  assert.deepEqual(Object.entries(ALONE).flatMap(([k, l]) => l.map((p) => `${k} ${p}`)).filter((k) => !used.has(k)), []);
});

test('まだ 道が ひらけて いない 先に、しるしを 出さない（入って くる 所から、しるしの そばまで 歩ける）', () => {
  const bad = []; let n = 0;
  const reachOf = new Map();
  each((st, m, v, marks, name) => {
    const has = (f) => !!st.flags[f];
    const from = m.id === C15C_MAP.fall ? [v.pos] : Object.values(MAPS).flatMap((k) => (k.warps || []).filter((w) => w.to?.map === m.id && k !== m).map((w) => w.to));
    marks = marks.filter((q) => !q.via);
    if (!from.length || !marks.length) return;
    const key = `${m.id}|${v.name}|${from.map((p) => `${p.x},${p.y}`)}|${m.gates.map((g) => (has(g.flag) ? 1 : 0)).join('')}`;
    if (!reachOf.has(key)) {
      const seen = new Set(), q = from.map((p) => [Math.floor(p.x), Math.floor(p.y)]);
      for (const p of q) seen.add(p.join());
      while (q.length) { const [x, y] = q.pop(), up = m.warps.filter((w) => w.to?.map === m.id && w.x === x && w.y === y).map((w) => [Math.floor(w.to.x), Math.floor(w.to.y)]); for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], ...up]) { const k = `${X},${Y}`; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && !seen.has(k) && !isBlocked(m, X, Y, has)) { seen.add(k); q.push([X, Y]); } } }
      reachOf.set(key, seen);
    }
    const seen = reachOf.get(key);
    for (const q of marks) {
      n++;
      let ok = false; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (seen.has(`${q.x + a},${q.y + b}`)) ok = true;
      if (!ok) bad.push(`${name}: (${q.x},${q.y})`);
    }
  });
  assert.ok(n > 300, `${n}`);
  assert.deepEqual([...new Set(bad)], []);
});

test('骨の 谷・滝・おり: 今の 1つが、進むと 次へ うつる', () => {
  const at = (id, obj, more = [], pos = null) => { const st = STEPS.find((s) => s.obj === obj && more.every((f) => s.flags[f]) && CAGES.every((f) => !!s.flags[f] === (more.includes(f) || obj !== C15C_OBJ.jungle))) || STEPS.find((s) => s.obj === obj); return marksOf(st, id, pos).map((q) => [q.x, q.y]); };
  const B = C15D_MAP.bone, [out, inn] = FALL_SIDES;
  assert.deepEqual([C15D_OBJ.gate, C15D_OBJ.road, C15D_OBJ.hide, C15D_OBJ.nest, C15D_OBJ.egg].map((o) => at(B, o)), [[[21, 30]], [[103, 17]], [[110, 0]], [[88, 42]], [[110, 0]]]);
  assert.deepEqual([out, inn].map((v) => at(C15C_MAP.fall, C15C_OBJ.behind, [], v.pos)), [[[21, 17]], [[74, 8]]]);
  assert.deepEqual([out, inn].map((v) => at(C15C_MAP.fall, C15C_OBJ.sneak, [], v.pos)), [[[21, 17]], [[83, 10]]]);
  const cages = MAPS[C15C_MAP.cove].gates.map((g) => [g.x, g.y]);
  assert.deepEqual([[], CAGES.slice(1, 2), CAGES.slice(0, 1), CAGES.slice(0, 2), CAGES.slice(0, 4)].map((o) => at(C15C_MAP.cove, C15C_OBJ.jungle, o)), [[cages[0]], [cages[0]], [cages[1]], [cages[2]], [cages[4]]]);
  // いる 所が 分からない 時（サーバーなど）は 前と 同じに 両方・side の ない 行き先は 何も かわらない
  const T = CH15_OBJECTIVE_TARGETS[C15C_OBJ.sneak], c = { flags: {} };
  assert.equal(liveTargets(c, T).length, T.length);
  assert.deepEqual(liveTargets(c, CH15_OBJECTIVE_TARGETS[C15A_OBJ.act1], { x: 0, y: 0 }), CH15_OBJECTIVE_TARGETS[C15A_OBJ.act1]);
});
