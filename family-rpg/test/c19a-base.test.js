// 第6部 第2章 第1幕「根の海」の 下じき: 旗・印・目標・地図の 形・しかけ 2つ（育つ道・水路の 舟）※ ネタバレ注意
//   いちばん 大事な 事: どの 置き方からでも 入口へ 帰れる・行きたい 所へ 行ける（なりうる ようすを 全部 たどる）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkText } from '../tools/kanji-check.mjs';
import { C19A, C19A_MAP, C19A_MAP_IDS, C19A_BATTLE, C19A_TRACKS, PART6_C19A_OPEN } from '../public/js/shared/maps/c19a-flags.js';
import { C19A_MARK } from '../public/js/shared/maps/c19a-names.js';
import { C19A_OBJ, objective19a } from '../public/js/shared/data/c19a-objective.js';
import { C19A_ROWS, C19A_POS, C19A_CHEST_SPOTS, PLAY19, SOLID19 } from '../public/js/shared/maps/c19a-rows.js';
import { all19, moves19, reach19, start19, stateFor19, ride19, boatAt19, boards0, wet19, seeds0, takeSeed, plantSeed, pullSeed, backSeed, cellsOf, BOAT19 } from '../public/js/shared/c19a-rules.js';

const M = C19A_MAP, xy = (p) => (Array.isArray(p) ? p : [p.x, p.y]), at = (p) => xy(p).join(',');
const sig = (c) => JSON.stringify([c.st, [...c.R].sort()[0], c.R.size]);
const root = fileURLToPath(new URL('..', import.meta.url));

test('下じき: 印は どれも 1つずつ・勝った 印と 見終えた 印は べつ・id の 頭が そろって いる', () => {
  const all = [...Object.values(C19A), ...Object.values(C19A_MARK)]; assert.equal(new Set(all).size, all.length, '同じ 印が 2つ ある');
  for (const f of all) assert.match(f, /^c19a?_/); for (const id of [...C19A_MAP_IDS, ...Object.values(C19A_BATTLE)]) assert.match(id, /^c19a_/); for (const t of Object.values(C19A_TRACKS)) assert.match(t, /^c19_/);
  assert.notEqual(C19A.taneBoss, C19A.tane); assert.notEqual(C19A.ameBoss, C19A.ame);
});

test('目標: どちらの 島が 先でも、どこで 切れても、合う 文が 出る', () => {
  const of = (...f) => objective19a((k) => f.includes(k)), K = C19A_MARK, S = [K.neta, C19A.start, K.umi], T = [K.t1, K.t5, C19A.taneBoss, C19A.tane], A = [K.a1, K.a3, C19A.ameBoss, C19A.ame];
  assert.equal(of(), C19A_OBJ.go); assert.equal(of(K.neta), C19A_OBJ.neta); assert.equal(of(K.neta, C19A.start), C19A_OBJ.start); assert.equal(of(...S), C19A_OBJ.umi);
  assert.equal(of(...S, K.t1), C19A_OBJ.tane1); assert.equal(of(...S, K.t1, K.t5), C19A_OBJ.tane2); assert.equal(of(...S, K.a1), C19A_OBJ.ame1); assert.equal(of(...S, K.a1, K.a3), C19A_OBJ.ame2);
  assert.equal(of(...S, ...T), C19A_OBJ.ame); assert.equal(of(...S, ...A), C19A_OBJ.tane); assert.equal(of(...S, ...T, K.a1), C19A_OBJ.ame1); assert.equal(of(...S, ...A, K.t1), C19A_OBJ.tane1);
  assert.equal(of(...S, K.t1, K.a1), C19A_OBJ.umi, '両方の 浜だけ 見た 時は、どちらでも'); assert.equal(of(...S, ...T, ...A), C19A_OBJ.both); assert.equal(of(...S, ...T, ...A, C19A.act1), C19A_OBJ.act1);
  for (const o of Object.values(C19A_OBJ)) assert.deepEqual(checkText(o), [], o);
});

test('地図の 形: はばが そろって いる・立つ 所と 宝箱は ふめる・出入口は ふさがって いない', () => {
  for (const id of C19A_MAP_IDS) {
    const rows = C19A_ROWS[id], W = rows[0].length; assert.ok(rows.every((r) => r.length === W), id);
    if (id === M.sea) continue;
    const walk = (p, why) => assert.ok(!SOLID19.includes(rows[xy(p)[1]]?.[xy(p)[0]] ?? 'W'), `${id} ${why} (${at(p)}) ${rows[xy(p)[1]]?.[xy(p)[0]]}`);
    for (const [k, p] of Object.entries(C19A_POS[id])) { if (['boat', 'water', 'ie', 'ido'].includes(k)) continue; for (const c of [p].flat()) if (!c.w) walk(c, k); else if (/rig$|^(tsuchi|fuusen|hana|kyou|koshi|ha)$/.test(k)) assert.ok(cellsOf(c).some(([x, y]) => !SOLID19.includes(rows[y][x])), `${id} ${k}`); }
    for (const c of C19A_CHEST_SPOTS[id] || []) walk(c, '宝箱');
    const b = PLAY19[id]; if (!b) continue;
    for (const s of b.soils || []) { walk(s.a, s.id); walk(s.b, s.id); assert.ok(cellsOf(s.over).every(([x, y]) => SOLID19.includes(rows[y][x])), `${s.id} の 下は もともと 通れない`); }
    for (const s of b.seeds || []) walk(s.home, s.id); for (const d of b.drops || []) { walk(d.to, '下りる 所'); for (const c of cellsOf(d)) walk(c, '段の ふち'); }
    for (const r of b.runs || []) { walk(r.dock, r.id); for (const a of Object.values(r.arms)) { if (a.land) walk(a.land, '着く 所'); const all = new Set(a.cells.flatMap((c) => cellsOf(c)).map(String)); assert.ok(a.path.every((c) => all.has(String(c))), `${r.id} 舟の 道が 水路の 中`); } }
  }
});

test('根の 海: 船着き場から 2つの 島へ こげる・もやの 向こうへは 行けない', () => {
  const rows = C19A_ROWS[M.sea], P = C19A_POS[M.sea], seen = new Set([at(P.arrive)]), q = [xy(P.arrive)];
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if ('~k'.includes(rows[b]?.[a] || 'W') && !seen.has(`${a},${b}`)) { seen.add(`${a},${b}`); q.push([a, b]); } }
  for (const p of [...P.dock, ...P.tane, ...P.ame, P.taneBack, P.ameBack]) assert.ok(seen.has(at(p)), at(p)); assert.ok([...seen].every((k) => Number(k.split(',')[1]) > 17));
});

test('しかけ: どの 置き方からでも 入口へ 帰れて、奥・宝箱へも 行ける（全部 たどる）', () => {
  for (const [id, b] of Object.entries(PLAY19)) {
    const A = all19(b), P = C19A_POS[id], by = new Map(A.map((c, i) => [sig(c), i])), next = A.map((c) => moves19(b, c.st, ...c.at).map((m) => by.get(sig({ st: m.st, R: reach19(b, m.st, ...m.at) }))));
    const goals = [['入口', P.arrive], ['出口', P.south[0]], ...(P.north ? [['北', P.north[0]]] : []), ...(P.bossTrig ? [['ボス', P.bossStart]] : []), ...(P.hashira ? [['柱', P.hashira]] : []), ...(C19A_CHEST_SPOTS[id] || []).map((c, i) => [`宝箱${i}`, c])];
    for (const [name, g] of goals) {
      const ok = A.map((c) => c.R.has(at(g))); assert.ok(ok.some(Boolean), `${id} ${name} へ 行けない`);
      for (let go = true; go;) { go = false; next.forEach((l, i) => { if (!ok[i] && l.some((n) => ok[n])) { ok[i] = true; go = true; } }); }
      const bad = ok.findIndex((v) => !v); assert.equal(bad, -1, `${id}: この 置き方から ${name} へ 行けない ${JSON.stringify(A[bad]?.st)} ${A[bad]?.at}`);
    }
  }
});

test('しかけは 飾りでは ない: はじめの 形の ままでは 奥へ 行けない・1つの 種だけでは ボスへ 行けない', () => {
  const first = (id, p) => reach19(PLAY19[id], start19(PLAY19[id]), ...PLAY19[id].start).has(at(p));
  assert.ok(!first(M.t1, C19A_POS[M.t1].north[0])); assert.ok(!first(M.t3, C19A_POS[M.t3].bossStart)); for (const id of [M.a1, M.a2]) assert.ok(!first(id, C19A_POS[id].north[0]), id); assert.ok(!first(M.a3, C19A_POS[M.a3].bossStart));
  const b = PLAY19[M.t3]; for (const s of b.seeds) { const one = { ...b, seeds: [s] }; assert.ok(!all19(one).some((c) => c.R.has(at(C19A_POS[M.t3].bossStart))), s.id); }
});

test('ようすが 消えても 取りのこさない: 立てる 所なら どこからでも、そこに 立てる 置き方が ある', () => {
  for (const [id, b] of Object.entries(PLAY19)) {
    const spots = [C19A_POS[id].arrive, C19A_POS[id].north?.[0], C19A_POS[id].bossTrig && C19A_POS[id].bossStart, C19A_POS[id].hashira, ...(C19A_CHEST_SPOTS[id] || []), ...(b.soils || []).flatMap((s) => [s.a, s.b]), ...(b.runs || []).flatMap((r) => Object.values(r.arms).map((a) => a.land))].filter(Boolean);
    const keys = new Set(all19(b).map((c) => JSON.stringify(c.st)));
    for (const p of spots) { const st = stateFor19(b, ...xy(p)); assert.ok(keys.has(JSON.stringify(st)), `${id} ${at(p)}`); assert.ok(all19(b).some((c) => JSON.stringify(c.st) === JSON.stringify(st) && c.R.has(at(p))), `${id} ${at(p)}`); }
  }
});

test('育つ道の 決まり: 袋に 1つ・同じ 土に 2つは 植えない・抜けば もどる', () => {
  const L = PLAY19[M.t3].seeds, s0 = seeds0(L), a = takeSeed(s0, 't3h'); assert.equal(a.bag, 't3h'); assert.equal(takeSeed(a, 't3l'), null, '2つは 持てない'); assert.equal(pullSeed(s0, 't3a'), null);
  const p = plantSeed(a, 't3a'); assert.deepEqual([p.bag, p.at.t3h], ['', 't3a']); assert.equal(takeSeed(p, 't3h'), null, '植えた 物は はじめの 所には ない');
  const l = takeSeed(p, 't3l'); assert.equal(plantSeed(l, 't3a'), null); assert.equal(pullSeed(l, 't3a'), null, '袋が いっぱい'); const r = pullSeed(p, 't3a'); assert.equal(r.bag, 't3h'); assert.equal(backSeed(r).at.t3h, ''); assert.deepEqual(s0, seeds0(L), 'もとの 物を かえない');
});

test('水路の 舟の 決まり: 水は 舟の 行った 方へ・もう 片方は 道に なる・えらばなくても 着く', () => {
  const [r] = PLAY19[M.a2].runs, b = boards0([r]), stay = ride19(r, b); assert.deepEqual(stay.boards, b); assert.deepEqual(stay.land, r.arms.a2M.land);
  const L = ride19(r, b, { a2j: 'L' }); assert.deepEqual(L.land, r.arms.a2L.land); assert.ok(wet19(r, L.boards, 'a2L')); for (const k of ['a2T', 'a2M', 'a2R']) assert.ok(!wet19(r, L.boards, k), k);
  const R = ride19(r, b, { a2k: 'R' }); assert.deepEqual(R.land, r.arms.a2R.land); assert.ok(wet19(r, R.boards, 'a2T') && !wet19(r, R.boards, 'a2M') && !wet19(r, R.boards, 'a2L'));
  for (const [id, k] of Object.entries(PLAY19)) for (const u of k.runs || []) for (const v of [{}, ...u.joints.flatMap((j) => [{ [j.id]: 'L' }, { [j.id]: 'R' }])]) { const w = ride19(u, boards0(k.runs), v); w.cells.forEach((c, i) => { if (i) assert.ok(Math.abs(c[0] - w.cells[i - 1][0]) + Math.abs(c[1] - w.cells[i - 1][1]) <= 3, `${id} ${u.id} 舟の 道が とぎれる ${w.cells[i - 1]} → ${c}`); }); }
  assert.equal(boatAt19(stay, r, 0).joint, 'a2j', 'はじめは 1つめを えらべる'); const t = stay.cells.findIndex((c) => String(c) === '22,14') / BOAT19.speed; assert.equal(boatAt19(stay, r, t - 0.1).joint, 'a2k', '着く 直前は もう つぎ'); assert.ok(boatAt19(stay, r, 99).end);
});

test('旗: 閉じて いる 間は 地図に 出ない・目標も 今まで どおり。前の 幕だけ 開ける 道具は この 幕を 閉じる', () => {
  const run = (hook, env = {}) => { const r = spawnSync(process.execPath, ['--no-warnings', '--import', `./test/${hook}.mjs`, '--input-type=module', '-e', "const { MAPS } = await import('./public/js/shared/maps/index.js'); const F = await import('./public/js/shared/maps/c19a-flags.js'), { objective18d } = await import('./public/js/shared/data/c18d-objective.js'), { chapterShut } = await import('./public/js/shared/screen-maps.js'); console.log('@@' + JSON.stringify([F.PART6_C19A_OPEN, Object.keys(MAPS).filter((k) => /^c19/.test(k)).length, objective18d((f) => f === 'c18_act4'), chapterShut('c19a_sea')])); process.exit(0);"], { cwd: root, encoding: 'utf8', timeout: 240000, env: { ...process.env, NODE_TEST_CONTEXT: '', ...env } }); assert.equal(r.status, 0, r.stderr.slice(-1200)); return JSON.parse(r.stdout.split('@@')[1]); };
  const shut = [false, 0, '根の先の島へ（続きはアップデートで！）', true]; for (const h of ['c18a-open-hook', 'c18b-open-hook', 'c18c-open-hook', 'c18d-open-hook']) { const v = run(h); assert.deepEqual([v[0], v[1], v[3]], [false, 0, true], h); if (h === 'c18d-open-hook') assert.deepEqual(v, shut); }
  assert.deepEqual(run('c19a-open-hook', { C19A_SHUT: '1' }), shut); const open = run('c19a-open-hook'); assert.deepEqual([open[0], open[2], open[3]], [true, C19A_OBJ.go, false]);
  if (!PART6_C19A_OPEN) assert.equal(C19A_OBJ.act1.includes('続きはアップデートで'), true);
});
