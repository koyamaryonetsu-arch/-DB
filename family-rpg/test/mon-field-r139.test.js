// 第139回 V10: フィールドの こまかい 魔物の 絵の 置き場（render/mon-fine-cache.js の FieldSets・MonCache.field）
//   前の 形は 14MB の 中で すてては かき直して いた: 魔物の 多い 地図で 絵が 行ったり来たり・うらが ずっと 休まない・図鑑や 進化の 絵が 何びょうも おくれる
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MonCache, FieldSets, fieldCap, fineOf } from '../public/js/client/render/mon-fine-cache.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';

const FINE = Object.keys(MONSTERS).filter((sp) => fineOf(sp));
const WILD = ['pururin', 'tsunousagi', 'kobushi', 'koumorin', 'goblin', 'wolf', 'frog', 'nemuri', 'skeleton', 'dark_wolf', 'night_owl', 'wisp_lamp', 'hedoron', 'moon_pururin', 'hitokui_box', 'crow'];
const MATES = ['pururin_tenshi', 'hon_ryu', 'great_dragon'];

// 画面（時計 T・うらの 仕事）の かわり
function stage(mem) {
  let T = 0;
  const real = performance.now, dpr = globalThis.devicePixelRatio;
  performance.now = () => T;
  globalThis.devicePixelRatio = 3;
  const heroes = { mode: 8, res: 8, fineAllowed: () => true, extra: [], later: [], tick() {} };
  const m = new MonCache({ mem });
  m.attach(heroes);
  m.later = () => {}; m.pump = () => {}; // タイマーは つかわず、下の step で すすめる
  const jobs = [];
  let work = null, busy = 0;
  // 1コマ（16ミリびょう）: うらは 1まい 32ミリびょう、うけとるのは 1コマに 1まい
  const step = (draw) => {
    T += 16;
    if (work && T >= busy) { const j = work; work = null; j.done({ w: 1, h: 1, res: 8, bmp: { width: j.mon.W || 500, height: j.mon.H || 460, close() {} } }); }
    if (!work) { work = heroes.extra.shift() || heroes.later.shift() || null; if (work) { jobs.push(work); busy = T + 32; } }
    m.take();
    draw?.(T);
  };
  return { m, step, jobs, heroes, end() { performance.now = real; globalThis.devicePixelRatio = dpr; }, get T() { return T; } };
}
// いま 画面に いる しゅぞくを かく。1回 新しい 絵に なったら、画面に いる 間は もどらない
function painter(S) {
  const seen = new Map();
  return {
    seen,
    draw(wild, mates = MATES) {
      const now = new Set([...wild, ...mates]);
      for (const sp of seen.keys()) if (!now.has(sp)) seen.delete(sp);
      for (const sp of now) {
        const c = S.m.field(sp, mates.includes(sp) ? 24 : 20, S.T, { mate: mates.includes(sp) });
        assert.ok(c || !seen.get(sp), `${sp} が 前の 絵に もどった（${S.T}ミリびょう）`);
        seen.set(sp, !!c);
      }
    },
  };
}
const fieldJobs = (S) => S.jobs.filter((j) => j.set).length;

for (const [name, mem, all] of [['ふつう（わからない きかい・iPhone）', undefined, true], ['メモリの 多い きかい', 8, true], ['メモリの 少ない きかい（2GB）', 2, false]]) {
  test(`1つの 地図の 魔物16しゅ＋仲間3びき＋図鑑を 開いて 閉じる: 描き直しが 止まり、前の 絵に もどらない … ${name}`, () => {
    const S = stage(mem), P = painter(S);
    try {
      for (let i = 0; i < 60 * 12; i++) S.step(() => P.draw(WILD));
      const n1 = fieldJobs(S), fine = [...P.seen].filter(([, v]) => v).map(([k]) => k);
      assert.ok(MATES.every((sp) => fine.includes(sp)), `仲間は いつも 新しい 絵: ${fine}`);
      if (all) assert.equal(fine.length, WILD.length + 3, `みんな 新しい 絵: ${fine.length}`);
      else assert.ok(fine.length >= 3 + 5 && fine.length < WILD.length + 3, `入る 分だけ: ${fine.length}`);
      assert.equal(n1, fine.length * 6, '1しゅ 6まい（1回だけ）');
      assert.ok(S.m.fld.bytes <= S.m.fld.cap);
      // 図鑑を ずっと めくる（フィールドは 後ろで うごいた まま）・酒場の 一らん 100
      const got = new Map();
      FINE.slice(0, 200).forEach((sp, i) => { S.m.still(sp, () => got.set(sp, S.T)); if (i < 100) S.m.face(sp, 24, () => {}); for (let k = 0; k < 4; k++) S.step(() => P.draw(WILD)); });
      for (let i = 0; i < 60 * 15; i++) S.step(() => P.draw(WILD));
      assert.equal(got.size, 200);
      assert.equal(S.m.wait.size, 0);
      // 閉じて しばらく: 新しい 仕事は 0
      const n2 = S.jobs.length;
      for (let i = 0; i < 60 * 20; i++) S.step(() => P.draw(WILD));
      assert.equal(S.jobs.length, n2, '描き直しが 止まる');
      assert.equal(fieldJobs(S), n1, 'フィールドの 絵は 1回も かき直さない');
      assert.deepEqual([...P.seen].filter(([, v]) => v).map(([k]) => k), fine, '新しい 絵・前の 絵の 組は その まま');
    } finally { S.end(); }
  });
}

test('歩いて 魔物が 入れかわる: 見えて いる 間は もどらず、広さを こえない。戦い（フィールドが 止まる）の 後も その まま', () => {
  for (const mem of [2, undefined]) {
    const S = stage(mem), P = painter(S), pool = FINE.filter((sp) => MONSTERS[sp].size !== 'xl' && !MATES.includes(sp)).slice(0, 60);
    try {
      for (let k = 0; k < 40; k++) {
        const now = pool.slice(k, k + 9);
        for (let i = 0; i < 60 * 2; i++) S.step(() => P.draw(now));
        assert.ok(S.m.fld.bytes <= S.m.fld.cap, `${S.m.fld.bytes}`);
      }
      const now = pool.slice(39, 48);
      for (let i = 0; i < 60 * 6; i++) S.step(() => P.draw(now)); // すきまが できて 新しく なる 物が おちつくまで
      const before = JSON.stringify([...P.seen]), n = fieldJobs(S);
      for (let i = 0; i < 60 * 60; i++) S.step(); // 1分の 戦い
      for (let i = 0; i < 60 * 5; i++) S.step(() => P.draw(now));
      assert.equal(JSON.stringify([...P.seen]), before);
      assert.equal(fieldJobs(S), n);
    } finally { S.end(); }
  }
});

test('大きい 絵（図鑑・進化）は 列の 先頭: まわりの 魔物が たくさん 待って いても、すぐ できる。あとから えらんだ 物が 先', () => {
  const S = stage(undefined), P = painter(S);
  try {
    for (let i = 0; i < 3; i++) S.step(() => P.draw(WILD));
    assert.ok(S.heroes.extra.length + S.heroes.later.length > 60);
    const t0 = S.T;
    let at = 0;
    S.m.still('hane_pururin', () => { at = S.T; });
    for (let i = 0; i < 60 && !at; i++) S.step(() => P.draw(WILD));
    assert.ok(at && at - t0 <= 120, `${at - t0}ミリびょう`);
    // 乗って いる 乗り物（now）より 前には 入らない
    S.heroes.extra.unshift({ now: true, mon: {}, done() {} });
    const o = [];
    S.m.still('wolf', () => o.push('wolf'));
    S.m.still('goblin', () => o.push('goblin'));
    assert.equal(S.heroes.extra[0].now, true);
    assert.deepEqual(S.heroes.extra.slice(1, 3).map((j) => j.mon.art), ['goblin', 'wolf']);
    for (let i = 0; i < 40; i++) S.step();
    assert.deepEqual(o, ['goblin', 'wolf']);
  } finally { S.end(); }
});

test('図鑑を はやく めくる: もう 画面に ない 絵は かかない', () => {
  const S = stage(undefined);
  try {
    const on = new Set();
    let last = null, got = 0;
    for (const sp of FINE.slice(0, 100)) { if (last) on.delete(last); on.add(sp); last = sp; S.m.still(sp, () => { got++; }, () => on.has(sp)); S.m.prune(); S.step(); }
    for (let i = 0; i < 200; i++) { S.m.prune(); S.step(); }
    assert.ok(S.jobs.length < 60, `${S.jobs.length}まい`);
    assert.ok(S.m.stills.m.has(`${fineOf(last).key}|0`), 'さいごに えらんだ 絵は 出る');
    assert.equal(S.m.wait.size, 0);
    assert.ok(got);
  } finally { S.end(); }
});

test('広さ: メモリで きめる。使って いる くみは すてない・入らない 時は なにも すてない', () => {
  assert.ok(fieldCap(2) < fieldCap(4) && fieldCap(4) < fieldCap(8) && fieldCap(undefined) === fieldCap(4));
  const gone = [], F = new FieldSets(100, (s) => gone.push(s.k)), mk = () => ({});
  F.keep = 20;
  let t = 0;
  const run = (ms, ...ks) => { for (const e = t + ms; t < e;) { t += 50; F.now(t); for (const [k, n, p] of ks) F.get(k, n, p, mk); } };
  run(1000, ['a', 40], ['b', 40], ['c', 40]);
  assert.deepEqual([...F.m.values()].filter((s) => s.inn).map((s) => s.k), ['a', 'b']);
  run(1000, ['a', 40], ['b', 40], ['c', 40], ['m', 20, true]);
  assert.ok(F.m.get('m').inn, '仲間の 分は のこして ある');
  run(5000, ['b', 40], ['c', 40], ['m', 20, true]);
  assert.ok(F.m.get('c').inn && gone.join() === 'a');
  run(5000, ['b', 40], ['z', 90]);
  assert.ok(!F.m.get('z').inn && gone.join() === 'a', 'すてても 入らないなら すてない');
});

test('画面の がわ: 外の 魔物は たのまない・裏返した 絵も いっしょに すてる・一らんの 行は つぶれない', () => {
  const f = readFileSync(new URL('../public/js/client/field.js', import.meta.url), 'utf8');
  assert.equal(f.match(/if \(!this\.inSight\(s\.x, s\.y\)\) continue;/g)?.length, 2);
  assert.equal(f.match(/!this\.inSight\(s\.x, s\.y, n\.big \? 9 : 0\)/g)?.length, 2);
  assert.match(readFileSync(new URL('../public/js/client/render/field3d.js', import.meta.url), 'utf8'), /canvas\.flip3 = fc/);
  assert.match(readFileSync(new URL('../public/css/style.css', import.meta.url), 'utf8'), /\.choice \.menu \.item, \.choose-pop \.menu \.item \{ flex-shrink: 0; \}/);
});

test('どの 地方の 出現表も、ふつうの きかいなら ぜんぶの しゅぞくが 置き場に 入る（仲間3びきと いっしょに）', () => {
  const M = new MonCache({}), size = (sp, lim) => { const d = M.dims(fineOf(sp), lim, 0); return d.W * d.H * 24; };
  const mates = Math.max(...FINE.map((sp) => size(sp, 24))) * 3;
  let max = 0;
  for (const [id, t] of Object.entries(ENCOUNTER_TABLES)) {
    const sps = new Set(JSON.stringify(t).match(/"[a-z][a-z0-9_]+"/g)?.map((x) => x.slice(1, -1)).filter((sp) => MONSTERS[sp] && fineOf(sp)));
    const b = [...sps].reduce((n, sp) => n + size(sp, 20), 0);
    max = Math.max(max, b);
    assert.ok(b + Math.min(mates, M.fld.keep) <= M.fld.cap, `${id}: ${(b / 1048576).toFixed(1)}MB`);
  }
  assert.ok(max > 0);
});
