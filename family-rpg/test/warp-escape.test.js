// リレミト・導きの糸・ルーラ・帰り道の羽 が どの 世界でも 思った とおりに はたらく（data/warp-kinds.js・world/escape.js）※ ネタバレ注意（地図の 名前）
// ・全部の 地図で 使う → 着く → 歩ける → もう1度 入れる（tools/warp-table.mjs）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked, canStand } from '../public/js/shared/maps/index.js';
import { warpWorld, enterMap, useWarp, prev } from '../tools/warp-table.mjs';
import { isFdMap } from '../public/js/shared/data/family-dungeon.js';
import { warpKind, ruraMapOk, escapeMapOk, groupPlaces, regionName, SCRIPT_ENTRY } from '../public/js/shared/data/warp-kinds.js';
import { ruraPlaceTable, ruraShown, ruraCastOk, VILLAGES } from '../public/js/shared/data/rura-places.js';
import { dungeonExit, exitText } from '../public/js/shared/world/escape.js';
import { warpPlaces, placeName } from '../public/js/shared/world/travel.js';
import { warpDest } from '../public/js/shared/world/services.js';
import { addPlayer, fixedWorld, place, talkTo } from './c9a-play.js';
import { joinParty, quiet } from './qb-helpers.js';
import { player15 } from './c15a-play.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C15B_LINE } from '../public/js/shared/maps/c15b-flags.js';
import { C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15D, C15D_LINE, C15D_MAP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK } from '../public/js/shared/maps/c15d-names.js';
import { PART6_C18A_OPEN, C18A_MAP } from '../public/js/shared/maps/c18a-flags.js';
import { PART6_C18B_OPEN, C18B_MAP } from '../public/js/shared/maps/c18b-flags.js';
import { addItem, itemCount } from '../public/js/shared/stats.js';
import { fieldUsableAbilities } from '../public/js/shared/fieldskills.js';

const ctx = await warpWorld();
const { c, s, world } = ctx;
const title = (m) => m.name.split('　')[0];
// 着いた 所から 歩いて その ダンジョンの 出入り口（か、台本で 入る 所の そば）へ 行けるか
function canReenter(to, ids) {
  const m = MAPS[to[0]], has = world.hasFlagFn(s);
  const doors = new Set((m.warps || []).filter((w) => [w, w.alt].some((q) => ids.has(q?.to?.map))).concat((m.links || []).filter((l) => ids.has(l.to))).map((w) => w.y * m.w + w.x));
  for (const id of ids) for (const w of MAPS[id].warps || []) if (w.to?.map === m.id) doors.add(Math.floor(w.to.y) * m.w + Math.floor(w.to.x)); // 台本で 入る 小さな 洞窟は 出口の 先
  if (!doors.size) return null;
  const q = [[Math.floor(to[1]), Math.floor(to[2])]], seen = new Set([q[0][1] * m.w + q[0][0]]);
  while (q.length) {
    const [x, y] = q.pop();
    if (doors.has(y * m.w + x)) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy, k = Y * m.w + X;
      if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k)) continue;
      if (doors.has(k)) return true;
      if (isBlocked(m, X, Y, has)) continue;
      seen.add(k); q.push([X, Y]);
    }
  }
  return false;
}

test('全部の 洞窟・塔・城: リレミトと 糸で その ダンジョンの 外へ 出られて、もう1度 歩いて 入れる（きろくの ない セーブでも）', () => {
  const bad = [], outside = {}, byScript = new Set();
  let n = 0;
  for (const m of Object.values(MAPS)) {
    if (!escapeMapOk(m) || m.tm || m.sd?.floor || isFdMap(m.id)) continue; // 家族ダンジョンの 部屋は 1人だけ 広間へ（family-dungeon-safe.test.js）
    if (/^c1[67]/.test(m.id)) continue; // 第5部 第2・3章は 旗が 閉じて いる 間 道が ない。開けた 形で c16-warp.test.js が 見る
    for (const walk of [true, false]) for (const how of ['リレミト', '糸']) {
      const pathIn = enterMap(ctx, m.id, walk);
      if (how === 'リレミト' && m.noSpells) continue; // ピラミッドの 2階（呪文だけ だめ。糸は 使える）
      const r = useWarp(ctx, how), at = `${m.id} ${how}${walk ? '' : '（きろくなし）'}`;
      n++;
      if (!r.ok || !r.to) { bad.push(`${at}: ${r.text}`); continue; }
      const [to, x, y, stand] = r.to, k = warpKind(MAPS[to]);
      if (!stand) bad.push(`${at}: 立てない ${r.to}`);
      if (MAPS[to].warpAt?.has(Math.floor(y) * MAPS[to].w + Math.floor(x))) bad.push(`${at}: 出入り口の 上 ${r.to}`);
      if (k === 'dungeon') bad.push(`${at}: まだ 中 ${r.to}`);
      if (k === 'house' && m.id !== 'jq_jester_backstage') bad.push(`${at}: たてものの 中 ${r.to}`);
      if (!!MAPS[to].past !== !!m.past && !m.timePair && !/^c8r_/.test(m.id)) bad.push(`${at}: ちがう 時代 ${r.to}`);
      if (walk) {
        const chain = new Set(pathIn.filter((id) => id !== to)); // 通って きた 階
        outside[m.id] = to;
        const back = canReenter(r.to, chain);
        if (back === false) bad.push(`${at}: もう1度 入れない ${r.to}`);
        if (back === null) byScript.add(m.id);
      } else if (!r.text.includes('へもどってきた')) bad.push(`${at}: 文 ${r.text}`);
      // 出た 先で ルーラが 使える（たてものの 中・町でも）
      const go = useWarp(ctx, 'ルーラ');
      if (!go.ok) bad.push(`${at}: 出た 先 ${to} で ルーラが 使えない: ${go.text}`);
    }
  }
  assert.deepEqual(bad, []);
  assert.ok(n > 1400, `${n}回 ためした`);
  assert.deepEqual([...byScript], ['fq_mine_room', ...(PART6_C18A_OPEN ? [C18A_MAP.drift] : [])], 'トロッコで 入る 小べや（古い 鉱山の 外へ 出る）と、丘の フウラに 話して 入る 嵐の 内側の 浜（入り直せる ことは c18a-warp.test.js）だけは 道を たどれない');
  // 地下の 世界の ダンジョンは 地下へ・地下そのものは 地上へ
  const want = { c9b_hall: 'c9b_under', c10c_fort3: 'c9b_under', jq_cook_store: 'c9b_under', c9c_p1: 'c9c_river', c9d_grave: 'c9c_river', c10b_blue2: 'c9c_river', c9b_under: 'north', c9c_river: 'north', c10g_2: 'north',
    temple_hall: 'sand_sea', pyramid4: 'south', lab_b9: 'lab_city', lab_city: 'sand_sea', c10c_isles3: 'kumoi', c11b_towerb3: 'c11b_front', c11d_throne: 'c11b_back', c12c_dam_b5: 'c12c_field', c14b_house_2: 'c14b_stalk_2', c14b_stalk_2: 'c14b_foot',
    c15a_cave_3: 'c15a_beach', c7_temple_5f_now: 'c7_field', c8r_moon_2: 'overworld', hoshimichi_5f_past: 'overworld_past', hoshimichi_5f: 'overworld', mine3: 'north',
    ...(PART6_C18A_OPEN ? { c18a_drift: 'c16a_valley', c18a_wreck_1: 'c18a_drift', c18a_wreck_2: 'c18a_drift', c18a_wreck_3: 'c18a_drift', c18a_wreck_4: 'c18a_drift', c18a_top: 'c18a_drift' } : {}),
    ...(PART6_C18B_OPEN ? Object.fromEntries(Object.values(C18B_MAP).map((id) => [id, 'c18a_drift'])) : {}) }; // 第2幕の 8つも 浜の 船の 口の 前へ（もう1度 歩いて 入れる）
  for (const [id, to] of Object.entries(want)) assert.equal(outside[id], to, `${id} → ${to}`);
});

test('きろくの ない セーブ: まだ 行って いない 先（山の 上の 湖・大地の下）へは 出ない。閉じた 出口も えらばない', () => {
  for (const [id, to] of [['c12d_mt_3', 'c12c_field'], ['c12d_mt_4', 'c12c_field'], ['mine3', 'north'], ['temple_hall', 'sand_sea']]) {
    enterMap(ctx, id, false);
    assert.equal(useWarp(ctx, '糸').to?.[0], to, id);
  }
});

test('ルーラと 羽: 洞窟・塔の 中で なければ どこでも。地下 → 地上、地上 → 地下の 里。千年前は 千年前の 町だけ', () => {
  const bad = [];
  for (const m of Object.values(MAPS)) {
    if (m.noRura || m.tm) continue;
    enterMap(ctx, m.id);
    const r = useWarp(ctx, 'ルーラ');
    if (r.ok !== ruraMapOk(m) && !ruraCastOk(m.id, s.x, s.y, c.flags)) bad.push(`${m.id} ルーラ ${r.text}`);
    if (!ruraMapOk(m) && !r.ok && !m.noSpells && !r.text.includes('天井に頭をぶつけた')) bad.push(`${m.id} 文 ${r.text}`);
    enterMap(ctx, m.id);
    const w = useWarp(ctx, '羽');
    if (w.ok !== !m.noEscape || !w.text) bad.push(`${m.id} 羽 ${w.text}`);
  }
  assert.deepEqual(bad, []);
  for (const from of ['c9b_under', 'c9c_river', 'c10g_1', 'kumoi', 'c11b_back', 'casino', 'c14b_town']) { enterMap(ctx, from); assert.equal(useWarp(ctx, 'ルーラ', 'town').to?.[0], 'overworld', from); }
  for (const [id, map] of [['c9b_village', 'c9b_under'], ['c11b_city', 'c11b_front'], ['c12c_capital', 'c12c_capital']]) { enterMap(ctx, 'overworld'); assert.equal(useWarp(ctx, 'ルーラ', id).to?.[0], map, id); }
  // 千年前: 今の 町へは 行けない
  enterMap(ctx, 'overworld_past');
  assert.ok(!useWarp(ctx, 'ルーラ', 'village').ok);
  enterMap(ctx, 'c7_field');
  assert.ok(useWarp(ctx, 'ルーラ', 'p_hamlet').to[0] === 'overworld_past');
  assert.ok(warpPlaces(c, true).every((id) => id === 'pray' || id.startsWith('p_')));
});

test('行き先: 全部 立てる・名前が ある・小さな 村も 出る・物語の 前は 出ない・世界ごとの 見出し', () => {
  for (const id of warpPlaces(c).filter((k) => k !== 'pray')) {
    const to = warpDest(id);
    assert.ok(placeName(id), id);
    assert.ok(canStand(MAPS[to.map], to.x, to.y, world.hasFlagFn(s)), `${id} 立てる`);
    assert.ok(regionName(to.map), `${id} 見出し`);
  }
  for (const id of Object.keys(VILLAGES)) {
    assert.ok(warpPlaces(c).includes(id), id);
    assert.ok(!ruraShown(id, {}, {}), `${id} 行く 前は 出ない`);
    assert.equal(useWarpFrom('c9b_under', id), id);
  }
  assert.ok(!warpPlaces({ flags: {}, visited: { c9b_village: true, c13b_village: true } }).length, 'しるしの ない 先の 町は 出ない');
  const all = Object.entries(ruraPlaceTable()).filter(([id]) => id !== 'shrine').map(([id, p]) => ({ id, name: p.name, map: p.map || 'overworld' }));
  const rows = groupPlaces(all);
  assert.equal(rows.filter((r) => r.header).length, new Set(rows.filter((r) => r.header).map((r) => r.label)).size, '見出しは 1回ずつ');
  assert.equal(rows.filter((r) => !r.header).length, all.length);
  assert.ok(rows.filter((r) => r.header).length >= 8 && rows[0].header);
  assert.ok(groupPlaces(all.filter((p) => p.map === 'overworld')).every((r) => !r.header), '1つの 世界 だけなら 見出しは なし');
});
function useWarpFrom(map, id) { enterMap(ctx, map); return useWarp(ctx, 'ルーラ', id).to?.[0]; }

test('ワラビ村: しるしが ないので、入った 時に おぼえる', async () => {
  const w = fixedWorld(5), { bot, c: d } = await addPlayer(w, 'ソラ', 'c12_act4');
  assert.ok(!warpPlaces(d).includes('c13a_village'));
  w.placeSession(bot.s, 'c13a_village', 24.5, 9.5, 'left');
  w.onEnterTile(bot.s, 24, 9);
  assert.ok(warpPlaces(d).includes('c13a_village'));
});

test('メニュー: 呪文の 一らんに 出る・出ないが サーバーと 同じ', () => {
  const ids = (m) => fieldUsableAbilities(c, { mapKind: m.kind, warp: ruraMapOk(m), exit: escapeMapOk(m) }).map((x) => x.id);
  for (const [id, rura, exit] of [['overworld', 1, 0], ['c9b_under', 1, 1], ['c9b_hall', 0, 1], ['c12c_dam_b2', 0, 1], ['casino', 1, 0], ['c13b_village', 1, 0], ['c10c_isles1', 1, 1]]) {
    const l = ids(MAPS[id]);
    assert.equal(l.includes('rura'), !!rura, `${id} ルーラ`);
    assert.equal(l.includes('riremito'), !!exit, `${id} リレミト`);
  }
});

test('家族 2人: ついていく 人は いっしょに・はなれて いる 人は のこって、あとから 自分の 羽でも 帰れる', async () => {
  const w = fixedWorld(9, { offline: false });
  const [a, b] = [await addPlayer(w, 'ソラ', 'c10_act4'), await addPlayer(w, 'ハナ', 'c10_act4')];
  joinParty(w, a.bot, b.bot);
  for (const follow of [true, false]) {
    for (const p of [a, b]) { w.placeSession(p.bot.s, 'c9b_under', 69.5, 14.5, 'up'); w.placeSession(p.bot.s, 'c9b_hall', 15.5, 21.5, 'up'); addItem(p.c, 'guide_thread', 1); addItem(p.c, 'return_wing', 1); }
    b.bot.s.follow = follow;
    const had = itemCount(b.c, 'guide_thread');
    a.bot.send({ t: 'menu', action: 'useItem', id: 'guide_thread' });
    assert.equal(a.bot.s.map, 'c9b_under');
    assert.equal(b.bot.s.map, follow ? 'c9b_under' : 'c9b_hall');
    assert.equal(itemCount(b.c, 'guide_thread'), had, '糸は 使った 人の 分だけ');
    if (!follow) {
      b.bot.send({ t: 'menu', action: 'useItem', id: 'guide_thread' });
      assert.equal(b.bot.s.map, 'c9b_under', '手伝いの 人も 自分で 出られる');
      a.c.visited = { town: true };
      b.bot.send({ t: 'menu', action: 'useItem', id: 'return_wing', place: 'town' });
      assert.equal(b.bot.s.map, 'overworld');
    }
  }
});

test('相棒の 背中で 走る 朝: ルーラと 羽は わけを 出して 断る（道具は へらない）。前に 出て しまった 人は ドコから もどれる', async () => {
  const w = fixedWorld(21), p = await player15(w, 'ソラ', C15A.act1, [...C15B_LINE, ...C15C_LINE, ...C15D_LINE.slice(0, C15D_LINE.indexOf(C15D.king) + 1), C15D_MARK.up, C15D_MARK.gate, C15D_MARK.road]);
  const { bot, c: d } = p;
  d.visited = { ...d.visited, village: true };
  addItem(d, 'return_wing', 1);
  const n = itemCount(d, 'return_wing');
  w.placeSession(bot.s, C15D_MAP.run, 12.5, 22.5, 'right');
  bot.msgs.length = 0;
  bot.send({ t: 'menu', action: 'useItem', id: 'return_wing', place: 'village' });
  assert.equal(bot.s.map, C15D_MAP.run);
  assert.equal(itemCount(d, 'return_wing'), n);
  assert.match(bot.msgs.filter((m) => m.t === 'menuRes').pop().text, /走りたがっている/);
  await place(bot, C15C_MAP.village, 19, 36);
  await talkTo(bot, C15C_MAP.village, 'c15c_x_doko', 0);
  await quiet(w, [bot]);
  assert.equal(bot.s.map, C15D_MAP.run, '走る 朝へ もどれた');
  d.flags[C15D.clear] = true;
  assert.ok(ruraCastOk(C15D_MAP.run, 12, 22, d.flags), '章の あとは 使える');
});

test('台本で 入る ダンジョンの 出口と、地図の 分け方の 表は 本当に ある 地図', () => {
  for (const [id, p] of Object.entries(SCRIPT_ENTRY)) assert.ok(MAPS[id] && MAPS[p.map] && canStand(MAPS[p.map], p.x, p.y, () => true), id);
  assert.deepEqual(Object.keys(MAPS).filter((id) => !prev.has(id) && !/^c1[67]/.test(id) && !isFdMap(id)), [], '全部の 地図に 入り方が ある'); // 第2・3章は、旗が 閉じて いる 間 道が ない
  for (const m of Object.values(MAPS)) assert.ok(['world', 'under', 'open', 'house', 'dungeon'].includes(warpKind(m)), `${m.id} ${title(m)}`);
});

test('糸・リレミトの 字: すぐ 外へ 出る 所は「◯◯の外」、いくつも 通りぬける 所は 着いた 所の 名前', () => {
  const say = (id) => exitText(MAPS[id], dungeonExit(null, { map: id, char: {} }));
  assert.equal(say('c7_temple_7f_now'), 'かれた水の神殿の外へもどってきた！'); // もう 1つの 時代から 出ても、同じ 神殿
  assert.equal(say('c11d_throne'), '月の都へもどってきた！');
  for (const m of Object.values(MAPS)) {
    if (!escapeMapOk(m) || m.tm || m.sd?.floor || isFdMap(m.id)) continue;
    const to = dungeonExit(null, { map: m.id, char: {} });
    if (!to) continue;
    const dest = MAPS[to.map], here = title(dest.areaName?.(Math.floor(to.x), Math.floor(to.y)) ? { name: dest.areaName(Math.floor(to.x), Math.floor(to.y)) } : dest), t = say(m.id);
    assert.ok(t === `${title(m)}の外へもどってきた！` || t === `${here}へもどってきた！`, `${m.id} ${t}`);
    if (/^c18[a-z]_/.test(m.id) && !(m.warps || []).some((w) => w.to?.map === to.map) && !Object.values(MAPS).some((q) => title(q) === title(m) && (q.warps || []).some((w) => w.to?.map === to.map)) && !SCRIPT_ENTRY[m.id]) assert.equal(t, `${here}へもどってきた！`, m.id); // 第6部の 町・家・部屋
  }
});
