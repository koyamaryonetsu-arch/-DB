// c16-warp.test.js から（旗を 開けた 形）: 第2・3章の リレミト・糸・ルーラ・羽
import assert from 'node:assert/strict';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { warpWorld, enterMap, useWarp } from '../tools/warp-table.mjs';
import { warpKind, regionName, noRuraText, noExitText, NO_NAME_TEXT } from '../public/js/shared/data/warp-kinds.js';
import { warpPlaces, placeName } from '../public/js/shared/world/travel.js';
import { warpDest } from '../public/js/shared/world/services.js';
import { useLand } from '../public/js/shared/land-names.js';
import { C16A, C16A_MAP } from '../public/js/shared/maps/c16a-flags.js';
import { C17B, C17B_MAP } from '../public/js/shared/maps/c17b-flags.js';
import { C17C, C17C_HOME } from '../public/js/shared/maps/c17c-flags.js';
import { C17D_MAP } from '../public/js/shared/maps/c17d-flags.js';
import { itemCount, removeItem } from '../public/js/shared/stats.js';

const ctx = await warpWorld(), { c, s, world } = ctx;
const IDS = Object.keys(MAPS).filter((id) => /^c1[67]/.test(id));
const done = (on) => { for (const f of [C16A.start, C16A.bath, C16A.act1, C17B.start, C17B.last, C17B.wake, C17B.act2, C17C.start, C17C.float, C17C.act3, C17C_HOME]) { if (on) c.flags[f] = true; else delete c.flags[f]; } };
done(true);
const HOW = ['リレミト', '糸', 'ルーラ', '羽'];
const KIND = { c16a_cave_1: 'c16a_valley', c16a_cave_2: 'c16a_valley', c16b_3: 'c16b_2', c16c_2: 'c16c_1', c16c_3: 'c16c_1', c17d_ship: 'c16a_valley' };
const LONG = ['c16d_1', 'c16d_2', 'c16d_3', 'c16d_4', 'c17a_iron', 'c17a_room', 'c17b_cradle', 'c17b_garden']; // 山の 下: 入って きた 山の 外へ
const RURA = ['c17a_iron', 'c17b_cradle', 'c17b_garden']; // 天井の 高い 森と 船の 中は、リレミトも ルーラも
const bad = [], seen = new Set();
for (const id of IDS) {
  const m = MAPS[id], k = warpKind(m), stop = !!noRuraText(m, c.flags), res = {};
  for (const how of HOW) {
    enterMap(ctx, id);
    const mp = 999, wing = itemCount(c, 'return_wing') + 1, thread = itemCount(c, 'guide_thread') + 1, r = (res[how] = useWarp(ctx, how));
    if (!r.text) bad.push(`${id} ${how}: 文が ない`);
    if (!r.ok && (r.to || c.mp !== mp || itemCount(c, 'return_wing') !== wing || itemCount(c, 'guide_thread') !== thread)) bad.push(`${id} ${how}: 使えないのに へった・動いた`);
    if (r.to && !r.to[3]) bad.push(`${id} ${how}: 立てない ${r.to}`);
  }
  if (res['ルーラ'].ok !== ((k !== 'dungeon' || RURA.includes(id)) && !stop)) bad.push(`${id} ルーラ ${res['ルーラ'].text}`);
  if (res['羽'].ok !== !stop) bad.push(`${id} 羽 ${res['羽'].text}`);
  const exit = k !== 'world' && !noExitText(m, c.flags);
  for (const h of ['リレミト', '糸']) {
    if (res[h].ok !== exit) { bad.push(`${id} ${h} ${res[h].text}`); continue; }
    if (!exit) continue;
    const to = res[h].to?.[0];
    if (KIND[id] ? to !== KIND[id] : !LONG.includes(id) || !['c16b_2', 'c16c_1'].includes(to)) bad.push(`${id} ${h} → ${to}`);
    // 入って きた 所の きろくが ない セーブでも、地上へ
    enterMap(ctx, id, false);
    const r = useWarp(ctx, h);
    if (!r.ok || !r.to?.[3] || warpKind(MAPS[r.to[0]]) !== 'world') bad.push(`${id} ${h}（きろくなし） ${r.text} ${r.to}`);
  }
  if (stop) seen.add(id);
}
assert.deepEqual(bad, []);
assert.deepEqual([...seen].sort(), ['c16b_race', 'c17b_past', 'c17c_back', 'c17d_deck'], '物語の あとも 使わせない 所は、この 4つだけ');
// 青い 山から 下りた 人は 青い 山へ、赤い 山から 下りた 人は 赤い 山へ
for (const [top, hall, out] of [['c16c_2', 'c16c_3', 'c16c_1'], ['c16b_2', 'c16b_3', 'c16b_2']]) {
  enterMap(ctx, hall);
  for (const id of ['c16d_1', 'c16d_2', 'c17a_iron', 'c17b_garden']) world.placeSession(s, id, 10.5, 10.5, 'up', false);
  s.busy = null;
  assert.equal(useWarp(ctx, 'リレミト').to?.[0], out, `${top} から`);
}

// 番号の 大地: 名もない大地の 中どうしは 飛べない。ほかの 世界へは 飛べて、もどって 来られる。洞窟からは 糸・リレミトで 出られる
for (const f of [C17C.float, C17C.act3, C17C_HOME]) delete c.flags[f];
delete c.flags[C17C.start]; enterMap(ctx, 'c17a_iron'); assert.equal(useWarp(ctx, 'ルーラ', 'c15a_beach').to?.[0], 'c15a_beach', '空が 白く なって すぐ、切れた 人: 森から 野営地へ 飛んで 帰れる');
c.flags[C17C.start] = true;
for (const id of ['c15a_beach', 'c15c_village', 'c16a_valley', 'c17a_iron']) for (const how of ['ルーラ', '羽']) {
  for (const to of ['c15a_beach', 'c15c_village', 'c16a_valley', 'c17a_iron', 'pray']) {
    c.spawn = { map: 'c15a_beach', x: 44.5, y: 47.5 }; removeItem(c, 'return_wing', 50); enterMap(ctx, id); const n = itemCount(c, 'return_wing') + 1, r = useWarp(ctx, how, to);
    assert.ok(!r.ok && !r.to && r.text.includes(NO_NAME_TEXT) && c.mp === 999 && itemCount(c, 'return_wing') === n, `${id} → ${to} ${how} ${r.text}`);
  }
  enterMap(ctx, id); assert.equal(useWarp(ctx, how, 'village').to?.[0], 'overworld', `${id} → 村 ${how}`);
  for (const to of ['c15a_beach', 'c15c_village', 'c16a_valley', 'c17a_iron', 'pray']) { enterMap(ctx, 'overworld'); assert.ok(useWarp(ctx, how, to).to?.[3], `村 → ${to} ${how}`); }
}
enterMap(ctx, 'c15a_cave_2'); assert.ok(useWarp(ctx, '羽', 'village').ok, '洞窟の 中からも 羽');
for (const id of ['c15a_cave_2', 'c16a_cave_1', 'c17a_iron']) { enterMap(ctx, id); assert.ok(useWarp(ctx, 'リレミト').to?.[3], id); }
enterMap(ctx, 'overworld');
assert.equal(useWarp(ctx, 'ルーラ', 'c15c_village').to?.[0], 'c15c_village');
enterMap(ctx, 'c9b_under');
assert.ok(useWarp(ctx, 'ルーラ').ok, 'ほかの 世界では、いつも どおり');
c.flags[C17C_HOME] = true;
enterMap(ctx, 'c15a_beach'); assert.ok(useWarp(ctx, 'ルーラ').ok, '相棒が 帰って きたら、飛べる');

// 船が 起きて 走る 間: 何も 使えない。ぬけたら 使える
for (const f of [C17B.act2, C17C.start, C17C_HOME]) delete c.flags[f];
for (const id of [C17B_MAP.cradle, C17B_MAP.garden, 'c17a_room']) for (const how of ['リレミト', '糸', '羽']) { enterMap(ctx, id); const r = useWarp(ctx, how); assert.ok(!r.ok && !r.to && r.text.includes('森へ走ろう'), `${id} ${how} ${r.text}`); }
delete c.flags[C17B.wake];
for (const how of ['リレミト', '羽']) { enterMap(ctx, C17B_MAP.cradle); assert.ok(useWarp(ctx, how).ok, `走る 前 ${how}`); }

// 谷の 野営地: お湯が わいた あとだけ 行き先に 出る。名前・見出しは 家族が つけた 名前
delete c.flags[C16A.bath]; assert.ok(!warpPlaces(c).includes(C16A_MAP.valley));
done(true); assert.ok(warpPlaces(c).includes(C16A_MAP.valley));
const to = warpDest(C16A_MAP.valley), v = MAPS[to.map];
assert.ok(canStand(v, to.x, to.y, world.hasFlagFn(s)) && !v.warpAt?.has(Math.floor(to.y) * v.w + Math.floor(to.x)));
assert.ok(!v.npcs.some((n) => Math.hypot(n.x + 0.5 - to.x, n.y + 0.5 - to.y) < 1), '人の 上に 着かない');
useLand(null); assert.deepEqual([placeName(C16A_MAP.valley), regionName(C16A_MAP.valley)], ['名もない谷', '名もない大地']);
useLand({ names: { valley1: { n: 'ぽかひやの谷' }, land: { n: 'みんなの大地' } } });
assert.deepEqual([placeName(C16A_MAP.valley), regionName('c15c_village'), regionName(C16A_MAP.valley)], ['ぽかひやの谷', 'みんなの大地', 'みんなの大地']);
useLand(null);
enterMap(ctx, 'overworld'); assert.equal(useWarp(ctx, '羽', C16A_MAP.valley).to?.[0], C16A_MAP.valley);
// 丘に すわった 船: 空の 下なので ルーラも 使える
enterMap(ctx, C17D_MAP.ship); assert.ok(useWarp(ctx, 'ルーラ').ok);
console.log('OK', IDS.length);
process.exit(0);
