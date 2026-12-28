// 全部の 地図 × リレミト・導きの糸・ルーラ・帰り道の羽 の 表（どこで 使えて、どこへ 着くか）
//   node tools/warp-table.mjs [出力.json]   … 表を 出す（同じ 所は まとめる）
//   test/warp-escape.test.js も ここの warpTable を 使う。きまりは public/js/shared/data/warp-kinds.js
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { fixedWorld, addPlayer } from '../test/c9a-play.js';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { addItem } from '../public/js/shared/stats.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';

// 入り方: 地上（field/town）から 出入り口で。台本で 入る 所は 手で
const EXTRA = [['sand_sea', 'temple_dome'], ['c9c_river', 'c10b_blue1'], ['kumoi', 'c10c_isles1'], ['c9c_p1', 'c9c_p2'], ['north', 'fq_mine_room'], ['c11b_front', 'c11b_back'], ['c16a_valley', 'c18a_drift'],
  ...Object.values(MAPS).filter((m) => m.timePair && MAPS[m.timePair]).map((m) => [m.id, m.timePair, 1]), ...Object.values(MAPS).filter((m) => m.c11b?.other).map((m) => [m.id, m.c11b.other, 1])];
const spot = (m) => { for (let y = m.h - 2; y > 0; y--) for (let x = 1; x < m.w - 1; x++) if (canStand(m, x + 0.5, y + 0.5, () => true) && !m.warpAt?.has(y * m.w + x)) return { x: x + 0.5, y: y + 0.5 }; return { x: 2.5, y: 2.5 }; };
// id → { from: 前の 地図, door: 前の 地図の 出入り口, to: 着く 所 }（地上は null）
export const prev = new Map();
const q = [];
for (const m of Object.values(MAPS)) if (m.kind === 'field' || m.kind === 'town') { prev.set(m.id, null); q.push(m.id); }
const add = (from, id, door, to) => { if (MAPS[id] && !prev.has(id) && !(from === 'overworld' && id === 'c10g_2')) { prev.set(id, { from, door, to }); q.push(id); } };
for (const pass of [0, 1, 2]) for (let i = 0; i < q.length; i++) {
  const m = MAPS[q[i]];
  for (const w of (m.warps || []).flatMap((w) => (w.alt ? [w, { ...w, ...w.alt }] : [w]))) if (w.to) add(m.id, w.to.map, { x: w.x + 0.5, y: w.y + 0.5 }, w.to);
  for (const l of m.links || []) if (typeof l.to === 'string' && MAPS[l.to]) add(m.id, l.to, { x: l.x + 0.5, y: l.y + 0.5 }, { map: l.to, ...spot(MAPS[l.to]) });
  for (const [a, b, pair] of EXTRA) if (a === m.id && (pass || !pair)) add(a, b, null, { map: b, ...spot(MAPS[b]) });
  // 台本で 入る 小さな 洞窟（出口の 先に 立って いた ことに する）
  if (pass === 2) for (const k of Object.values(MAPS)) for (const w of k.warps || []) if (w.to?.map === m.id) add(m.id, k.id, { x: w.to.x, y: w.to.y }, { map: k.id, ...spot(k) });
}

// 物語を ぜんぶ 進めた 人が 1人 いる 世界
export async function warpWorld() {
  const world = fixedWorld(11, { offline: true });
  const { bot, c } = await addPlayer(world, 'ソラ', STORY_STEPS[STORY_STEPS.length - 1], [], 'mage');
  for (const m of Object.values(MAPS)) for (const w of m.warps || []) for (const f of w.show?.all || []) if (typeof f === 'string' && f[0] !== '@') c.flags[f] = true;
  const T = ruraPlaceTable();
  c.visited = Object.fromEntries(Object.keys(T).map((k) => [k, true]));
  for (const p of Object.values(T)) if (p.need) c.flags[p.need] = true;
  return { world, bot, c, s: bot.s };
}
// id の 地図に 立つ。walk … 地上から 歩いて 入って きた・ない 時は 入ってきた 所の きろくが ない（前の 版の セーブ）
export function enterMap({ world, c, s }, id, walk = true) {
  delete c.dungeonFrom;
  s.busy = null;
  if (!walk) { const p = prev.get(id)?.to || spot(MAPS[id]); Object.assign(s, { map: id, x: p.x, y: p.y }); return null; }
  const path = [];
  for (let k = id; k; k = prev.get(k)?.from) path.unshift(k);
  const st = spot(MAPS[path[0]]);
  Object.assign(s, { map: path[0], x: st.x, y: st.y });
  for (const k of path.slice(1)) {
    const e = prev.get(k);
    if (e.door) { s.x = e.door.x; s.y = e.door.y; }
    world.placeSession(s, k, e.to.x, e.to.y, 'up', false);
  }
  s.busy = null;
  return path;
}
// 使う（how … 'リレミト'・'糸'・'ルーラ'・'羽'）→ { ok, text, to: [地図, x, y, 立てるか] か null }
export function useWarp({ world, bot, c, s }, how, place = MAPS[s.map].past ? 'p_hamlet' : 'village') {
  addItem(c, 'return_wing', 1); addItem(c, 'guide_thread', 1);
  c.mp = 999; c.hp = Math.max(1, c.hp);
  bot.msgs.length = 0;
  const from = [s.map, s.x, s.y];
  bot.send({ t: 'menu', ...{ リレミト: { action: 'cast', id: 'riremito', ref: 'self' }, 糸: { action: 'useItem', id: 'guide_thread' }, ルーラ: { action: 'cast', id: 'rura', place }, 羽: { action: 'useItem', id: 'return_wing', place } }[how] });
  const r = [...bot.msgs].reverse().find((m) => m.t === 'menuRes');
  const moved = s.map !== from[0] || Math.hypot(s.x - from[1], s.y - from[2]) > 0.01;
  return { ok: !!r?.ok, text: r?.text || '', to: moved ? [s.map, +s.x.toFixed(1), +s.y.toFixed(1), canStand(MAPS[s.map], s.x, s.y, world.hasFlagFn(s))] : null };
}
export async function warpTable() {
  const ctx = await warpWorld();
  const out = {};
  for (const m of Object.values(MAPS)) {
    const row = (out[m.id] = { name: m.name, path: enterMap(ctx, m.id) });
    for (const how of ['リレミト', '糸', 'ルーラ', '羽']) { enterMap(ctx, m.id); row[how] = useWarp(ctx, how); }
    enterMap(ctx, m.id, false);
    row['糸（きろくなし）'] = useWarp(ctx, '糸');
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const out = await warpTable();
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
  const f = (r) => (r.ok ? (r.to ? `${r.to[0]}(${r.to[1]},${r.to[2]})${r.to[3] ? '' : '★立てない'}` : '同じ所') : `×${(r.text.match(/（([^）]*)/)?.[1] || r.text).slice(0, 24)}`);
  const rows = new Map();
  for (const [id, r] of Object.entries(out)) {
    const k = [r.name.split('　')[0], ...['リレミト', '糸', '糸（きろくなし）', 'ルーラ', '羽'].map((h) => f(r[h]))].join(' | ');
    if (!rows.has(k)) rows.set(k, []);
    rows.get(k).push(id);
  }
  console.log('地図 | 名前 | リレミト | 糸 | 糸（きろくなし） | ルーラ | 羽');
  for (const [k, ids] of rows) console.log(`${ids.length > 2 ? `${ids[0]}…${ids[ids.length - 1]}（${ids.length}）` : ids.join('・')} | ${k}`);
  process.exit(0);
}
