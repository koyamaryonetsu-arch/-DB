// 番号の 大地の 間に、町へ 飛んで、もどって、話を つづける（data/warp-kinds.js の noNameText）。c17-fly.test.js から（全部の 旗を 開けた 形）※ ネタバレ注意
//   node --import ./test/c17d-open-hook.mjs test/c17-fly.mjs trip|stage|both|helper|leader|cut
import assert from 'node:assert/strict';
import { fixedWorld, place, talkTo, stepOn } from './c9a-play.js';
import { step, quiet, joinParty, answers } from './qb-helpers.js';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { addItem, itemCount } from '../public/js/shared/stats.js';
import { NO_NAME_TEXT } from '../public/js/shared/data/warp-kinds.js';
import { objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { C15A_PORT, C15A_MARK } from '../public/js/shared/maps/c15a-names.js';
import { C12A } from '../public/js/shared/maps/c12a-flags.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C15B_LINE } from '../public/js/shared/maps/c15b-flags.js';
import { C15C_LINE } from '../public/js/shared/maps/c15c-flags.js';
import { C17C, C17C_CALLS, C17C_HOME } from '../public/js/shared/maps/c17c-flags.js';
import { CALL17, SHORE17 } from '../public/js/shared/maps/c17c-names.js';
import { C17D, C17D_LINE, C17D_MAP } from '../public/js/shared/maps/c17d-flags.js';
import { C17C_LINE } from '../public/js/shared/maps/c17c-flags.js';
import * as G from './c17c-play.mjs';
import * as H from './c17d-play.mjs';

const mode = process.argv[2], CAMP = 'c15a_beach', print = (o) => console.log(JSON.stringify({ ok: true, ...o }));
let seed = 17800;
const world = () => fixedWorld(seed++, { offline: false });
const person = async (w, n, f) => { const b = await G.person(w, n, [...Object.values(C15A), ...Object.values(C15A_MARK).filter((q) => typeof q === 'string'), ...C15B_LINE, ...C15C_LINE, ...(f || [])]); b.s.char.visited = { ...b.s.char.visited, village: true, town: true }; b.landText = 'テストの大地'; return b; };
const LAND = (b) => /^c1[567]/.test(b.s.map);
// 帰り道の 羽で 飛ぶ → 飛べたか
async function wing(b, to, others = []) {
  if (itemCount(b.s.char, 'return_wing') < 1) addItem(b.s.char, 'return_wing', 3);
  const from = b.s.map, n = itemCount(b.s.char, 'return_wing'), k = b.msgs.length;
  b.send({ t: 'menu', action: 'useItem', id: 'return_wing', place: to }); await step(b.world, [b, ...others], 3);
  const r = b.msgs.slice(k).find((m) => m.t === 'menuRes');
  assert.equal(itemCount(b.s.char, 'return_wing'), n - (r.ok ? 1 : 0), '使えない 時は へらない');
  if (r.ok) { assert.notEqual(b.s.map, from); assert.ok(canStand(MAPS[b.s.map], b.s.x, b.s.y, b.world.hasFlagFn(b.s)), '立てる'); } else assert.equal(b.s.map, from);
  return r;
}
const story = (b) => ({ f: Object.keys(b.s.char.flags).filter((f) => /^c1[567]/.test(f)).sort(), o: b.s.char.objective });
const out = async (b, others) => { const was = story(b); const no = await wing(b, 'c15c_village', others); assert.ok(!no.ok && no.text.includes(NO_NAME_TEXT), `中どうしは 飛べない ${no.text}`); assert.ok((await wing(b, 'village', others)).ok); assert.equal(b.s.map, 'overworld'); assert.deepEqual(story(b), was, '話は そのまま'); };
// もどり方: 羽で 野営地・村・谷・森 / 船で 海岸
const HOME = ['camp', 'ship', 'c15c_village', 'c16a_valley', 'c17a_iron'];
async function home(b, how = 'camp', others = []) {
  const was = story(b);
  if (how === 'ship') { answers(b, [['どこへ行く', 0]]); await talkShip(b, others); assert.equal(b.s.map, CAMP, `船で もどる ${b.s.map}`); } else { const id = how === 'camp' ? CAMP : how, r = await wing(b, id, others); assert.ok(r.ok, `${how} ${r.text}`); assert.equal(b.s.map, id); }
  assert.ok(await quiet(b.world, [b, ...others])); assert.deepEqual(story(b), was, 'もどっても そのまま'); assert.equal(b.s.char.objective, objectiveFromFlags(b.s.char), '目標も 正しい');
}
async function talkShip(b, others) { // カモメ港の 船（海図の 外へ 行ける 船）
  b.s.char.flags[C12A.octo] = true;
  await place(b, C15A_PORT, 52, 39, 'up', { bots: others }); b.send({ t: 'interact', kind: 'npc', id: 'c12a_ship_sea' }); await quiet(b.world, [b, ...others]);
}
const finish = async (bots) => { // 今の しるしから 第4幕の 終わりまで
  const [b, ...o] = bots, c = b.s.char, w = b.world;
  if (!c.flags[C17C.rest]) { for (const k of ['beach', 'river', 'hill1', 'cave', 'valley1', 'mt']) if (!c.flags[C17C.rest] && !c.flags[C17C_CALLS[k]]) await G.call(bots, k, [['残りは', 0]]); if (!c.flags[C17C.rest]) { await place(b, CAMP, 44, 47); await stepOn(b, 45, 47, { bots: o }); await quiet(w, bots); } assert.ok(c.flags[C17C.rest]); } // 7つ よんだ すぐ後で 飛んだ 人は、もどって 1歩で つづき
  if (!c.flags[C17C.float]) { await G.shore(bots); assert.ok(c.flags[C17C.float]); }
  if (!c.flags[C17C.act3]) { if (b.s.map !== 'c17c_back') { answers(b, G.walkHere); await talkTo(b, SHORE17.map, 'c17c_neck', 0, { bots: o }); await quiet(w, bots); for (const q of o) await place(q, 'c17c_back', Math.floor(b.s.x), Math.floor(b.s.y), 'up', { bots: bots.filter((e) => e !== q) }); } await G.road(bots); }
  if (!c.flags[C17D.land] && b.s.map !== C17D_MAP.deck) { answers(b, [['乗れ」の形', 0]]); await talkTo(b, SHORE17.map, 'c17d_neck', 0, { bots: o }); await quiet(w, bots); }
  answers(b, [['来ていない家族', 1]]); // 町に いる 家族を 呼ぶ？ … 先に 見る
  if (!c.flags[C17D.land] && b.s.map === C17D_MAP.deck) await H.toDeck(bots);
  if (!c.flags[C17D.morning]) await H.toCamp(bots);
  assert.ok(c.flags[C17D.morning] && c.flags[C17C_HOME], '第4幕の 終わりまで'); assert.ok(bots.every((q) => !q.s.busy) && !w.runs.size, '止まらない');
  await place(b, CAMP, 44, 47); assert.ok((await wing(b, 'c15c_village', o)).ok, '名前が もどったら、中どうしも 飛べる');
};

if (mode === 'trip') { // 1人: 名前を よぶ 旅の 間、1つ よぶ たびに 町へ 行って もどる（もどり方は 5つ ぜんぶ）
  const w = world(), b = await person(w, 'ソラ', [C17C.start]), c = b.s.char; let i = 0;
  await place(b, CAMP, 44, 47);
  for (const k of ['beach', 'river', 'hill1', 'cave']) { await out(b); await home(b, HOME[i++]); await G.call([b], k, [['残りは', 1]]); assert.ok(c.flags[C17C_CALLS[k]], k); }
  await out(b); await home(b, HOME[i++]); await finish([b]); print({ trips: i });
}
if (mode === 'stage') { // 1人: 物語の どの しるしの 所でも、町へ 飛んで → 町で 切れて 入り直して → もどって → 終わりまで
  const L = [...G.upto(C17C.act3), C17D.start, C17D.calm, C17D.names, C17D_LINE[C17D_LINE.indexOf(C17D.home) - 1]].filter((f, i, l) => f && l.indexOf(f) === i), from = G.CALLED.length - 1; let n = 0;
  for (let i = from; i < L.length; i++) {
    const w = world(); let b = await person(w, 'ソラ', L.slice(0, i + 1)); b.s.char.objective = objectiveFromFlags(b.s.char);
    await place(b, SHORE17.map, SHORE17.stand.x + 4, SHORE17.zone.y + SHORE17.zone.h + 3); await quiet(w, [b]);
    if (!b.s.char.flags[C17C_HOME] && !b.s.char.flags[C17C.rest]) await quiet(w, [b]);
    await out(b); const was = story(b); G.cut(b); await step(w, [], 5); b = await G.back(b); b.landText = 'テストの大地'; await quiet(w, [b]); assert.equal(b.s.map, 'overworld', `${L[i]}: 町から`); assert.deepEqual(story(b), was);
    await home(b, HOME[n++ % 2]); await finish([b]);
  }
  assert.ok(n >= 8, `${n}`); print({ stages: n });
}
if (mode === 'both') { // 2人 いっしょに（ついていく）: 町へ・もどる
  const w = world(), a = await person(w, 'ソラ', [C17C.start, C17C_CALLS.beach]), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b);
  await G.all(l, CAMP, 44, 47); b.s.follow = true; await out(a, [b]); assert.equal(b.s.map, 'overworld', 'いっしょに'); b.s.follow = true; await home(a, 'camp', [b]); assert.equal(b.s.map, CAMP, 'いっしょに もどる'); await finish(l); print({ both: 1 });
}
if (mode === 'helper') {
  // 手伝いの 人だけ 町へ: リーダーは 1人で 終わりまで 進める（待って 止まらない）
  { const w = world(), a = await person(w, 'ソラ', [C17C.start]), b = await person(w, 'ママ'); await joinParty(w, a, b); await G.all([a, b], CAMP, 44, 47); b.s.follow = false;
    const no = await wing(b, 'c15c_village', [a]); assert.ok(!no.ok && no.text.includes(NO_NAME_TEXT), '手伝いの 人も リーダーの 大地の きまり'); assert.ok((await wing(b, 'village', [a])).ok); assert.ok(LAND(a) && !LAND(b));
    await finish([a]); assert.ok(!b.s.busy && b.s.map === 'overworld'); assert.ok((await wing(b, CAMP, [a])).ok, 'あとから もどる'); }
  // 手伝いの 人が 場面の 間に もどって くる・自分で 飛んで もどって、いっしょに 終わりまで
  for (const f of [G.upto(C17C.rest), G.upto(C17C.float), G.upto(C17C.act3)]) { const w = world(), a = await person(w, 'ソラ', f), b = await person(w, 'ママ'); a.s.char.objective = objectiveFromFlags(a.s.char); await joinParty(w, a, b); await G.all([a, b], CAMP, 44, 47); b.s.follow = false;
    assert.ok((await wing(b, 'village', [a])).ok); assert.ok((await wing(b, CAMP, [a])).ok, '野営地へ'); assert.equal(b.s.map, CAMP); await finish([a, b]); }
  print({ helper: 1 });
}
if (mode === 'leader') { // リーダーだけ 町へ: のこった 家族は 自由・名前も よべる → もどって つづき
  const w = world(), a = await person(w, 'ソラ', [C17C.start]), b = await person(w, 'ママ'), l = [a, b]; await joinParty(w, a, b); await G.all(l, CAMP, 44, 47); b.s.follow = false;
  const no = await wing(a, 'c15c_village', [b]); assert.ok(!no.ok); assert.ok((await wing(a, 'village', [b])).ok); assert.ok(!LAND(a) && LAND(b));
  const z = CALL17.river, p = G.inZone(b, z.map, z.zone); answers(b, G.walkHere); await place(b, z.map, ...G.beside(b, z.map, p), 'up', { bots: [a] }); await stepOn(b, ...p, { bots: [a] }); assert.ok(await quiet(w, l)); assert.ok(a.s.char.flags[C17C_CALLS.river], '家族が よんだ 名前も のこる'); assert.equal(a.s.map, 'overworld');
  await home(a, 'camp', [b]); await finish(l); print({ leader: 1 });
}
if (mode === 'cut') { // 2人で 町に いる 間に リーダーが 切れる → 家族は 自由 → もどって つづき / 手伝いの 人が 町で 切れる
  for (const who of [0, 1]) { const w = world(), l = [await person(w, 'ソラ', G.upto(C17C.rest)), await person(w, 'ママ')]; l[0].s.char.objective = objectiveFromFlags(l[0].s.char); await joinParty(w, ...l); await G.all(l, CAMP, 44, 47); l[1].s.follow = true; await out(l[0], [l[1]]);
    G.cut(l[who]); await step(w, [l[1 - who]], 60); assert.ok(!l[1 - who].s.busy); l[who] = await G.back(l[who]); l[who].landText = 'テストの大地'; await quiet(w, l); assert.equal(l[0].s.map, 'overworld');
    if (l[0].s.partyId !== l[1].s.partyId || !l[0].s.partyId) await joinParty(w, ...l); await home(l[0], 'camp', [l[1]]); if (!LAND(l[1])) assert.ok((await wing(l[1], CAMP, [l[0]])).ok, '家族も もどれる'); await finish(l); }
  print({ cut: 1 });
}
process.exit(0);
