// 第5部 第1章の「ふむ所」: 物語に 必ず 要る 場面を、よけて 通れない（第154回。滝・のぞく 場面を よけられた ため、全部を 機械で 見る）
//   GATE … 道の と中の 場面: 入って くる 所から 先へ、ふまずに 行けない
//   GOAL … 行き先の 場面: 目標の 赤い しるしの 所が、ふむ所の 中（か すぐ となり）
//   FREE … 見なくても 物語が 進む 所。ふむ所を ふやしたら、どれかに 書く
//   node --test test/c15-steps.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { CH15_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c15.js';

// 場面: [地図, 入って くる 所, 先]
const GATE = { // 点は だいたいで よい（snap）。うしろは 道が 開いて いる しるし（はしご）
  c15a_chart_event: ['c15a_sea', [6, 20], [52, 20]], c15a_shadow_event: ['c15a_sea', [20, 20], [52, 20]],
  c15a_land_event: ['c15a_beach', [19, 40], [44, 41]], c15a_river_event: ['c15a_beach', [44, 41], [33, 62]],
  c15a_grass_first: ['c15a_grass', [39, 57], [40, 40]], c15a_herd_event: ['c15a_grass', [39, 45], [40, 30]], c15a_over_event: ['c15a_grass', [40, 34], [40, 6]],
  c15a_twin_event: ['c15a_cave_2', [8, 18], [19, 30]], c15a_hermit_event: ['c15a_cave_3', [8, 26], [17, 11], 'c15a_ld'],
  c15b_drum_event: ['c15b_sea', [47, 92], [47, 60]], c15b_wing_event: ['c15b_rock', [17, 25], [17, 2]],
  c15b_dosun_event: ['c15b_nest', [17, 29], [17, 5]], c15b_smoke_event: ['c15b_nest', [17, 13], [17, 1]],
  c15c_arrive_event: ['c15c_village', [24, 53], [24, 45]], c15c_east_shut: ['c15c_village', [40, 39], [49, 39]],
  c15c_wild_event: ['c15c_jungle', [3, 50], [12, 48]], c15c_fall_event: ['c15c_fall', [21, 50], [21, 20]], c15c_peek_event: ['c15c_fall', [57, 44], [81, 10]],
  c15d_gate_event: ['c15d_bone', [20, 72], [21, 45]], c15d_road_event: ['c15d_bone', [21, 45], [103, 17]], c15d_pack_event: ['c15d_bone', [103, 17], [110, 1]],
  c15d_ship_event: ['c15d_bone', [103, 17], [88, 40]],
  c15d_nest_event: ['c15d_deep', [23, 41], [24, 20]], c15d_king_event: ['c15d_deep', [23, 41], [24, 20]], c15d_morning_event: ['c15d_deep', [24, 30], [23, 41]],
};
const GOAL = ['c15a_north_wait', 'c15a_cave_event', 'c15b_look1_event', 'c15b_herd_event', 'c15b_rock_event', 'c15c_night_event', 'c15c_cage_event', 'c15c_captain_event', 'c15d_start_event', 'c15d_hill_event'];
// 丘の 上の ながめ・2つ目と 3つ目の 岩・首長の 頭の 上・密林の 手がかり・見のがした 話の つづき（c15d_hill_again。章の あと）: 見なくても 進む
const FREE = ['c15a_hill_event', 'c15b_look2_event', 'c15b_look3_event', 'c15b_head', 'c15c_clue1', 'c15c_clue2', 'c15c_clue3', 'c15d_hill_again'];

const maps = Object.values(MAPS).filter((m) => m.id.startsWith('c15'));
const flagsOf = (t) => new Set(typeof t.show === 'string' ? [t.show] : [...(t.show?.all || []), ...(t.show?.any || [])]);
const zones = (m, script) => m.triggers.filter((t) => t.script === script);
const inAny = (l, x, y, by = 0) => l.some((t) => x >= t.x - by && y >= t.y - by && x < t.x + t.w + by && y < t.y + t.h + by);
// 点が かべ（しるしで かわる 所も）なら、いちばん 近い 立てる マスに
function snap(m, [x, y], has, z) {
  for (let r = 0; r < 5; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (x + a >= 0 && y + b >= 0 && x + a < m.w && y + b < m.h && !isBlocked(m, x + a, y + b, has) && !inAny(z, x + a, y + b)) return [x + a, y + b];
  return [x, y];
}
function reach(m, from, has, ban) {
  const seen = new Set(), q = [from], ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !(ban && inAny(ban, x, y));
  if (!ok(...from)) return seen;
  seen.add(from.join());
  while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${y + b}`; if (!seen.has(k) && ok(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } }
  return seen;
}

test('ふむ所は 全部、どれかに 書いて ある', () => {
  // 先の 章（c16・c17・c18）が 第1章の 地図に 足した ふむ所は、第1章の とちゅうの 人には 1つも 出ない（第1章の 道を ふさがない）。場面 そのものは c16-int・c17-marks の テストが 見る
  const later = maps.flatMap((m) => m.triggers.filter((t) => !t.script.startsWith('c15')));
  for (const t of later) assert.ok(t.show && !condOk(t.show, (f) => /^c1[0-5]/.test(f) && f !== 'c15_clear') && /^c1[678]/.test(t.script), t.script);
  const all = new Set(maps.flatMap((m) => m.triggers.filter((t) => t.show && !later.includes(t)).map((t) => t.script)));
  const known = new Set([...Object.keys(GATE), ...GOAL, ...FREE]);
  assert.deepEqual([...all].filter((x) => !known.has(x)), []);
  assert.deepEqual([...known].filter((x) => !all.has(x)), []);
});

test('道の と中の 場面: ふまずに 先へ 行けない', () => {
  const bad = [];
  for (const [script, [id, from0, to0, ...more]] of Object.entries(GATE)) {
    const m = MAPS[id], z = zones(m, script), F = new Set([...flagsOf(z[0]), ...more]), has = (f) => F.has(f);
    assert.ok(z.length && condOk(z[0].show, has), script);
    const from = snap(m, from0, has, z), to = snap(m, to0, has, z);
    if (!reach(m, from, has).has(to.join())) bad.push(`${script}: ${from}→${to} 道が ない`);
    else if (inAny(z, ...from) || inAny(z, ...to)) bad.push(`${script}: 点が ふむ所の 中`);
    else if (reach(m, from, has, z).has(to.join())) bad.push(`${script}: よけて 通れる`);
  }
  assert.deepEqual(bad, []);
});

test('行き先の 場面: 目標の しるしが ふむ所の 中', () => {
  const pts = Object.values(CH15_OBJECTIVE_TARGETS).flatMap((v) => [].concat(v));
  const bad = GOAL.filter((s) => !maps.some((m) => zones(m, s).length && pts.some((p) => p.map === m.id && inAny(zones(m, s), p.x, p.y, 1))));
  assert.deepEqual(bad, []);
});
