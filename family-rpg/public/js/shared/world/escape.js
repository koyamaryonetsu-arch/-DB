// みちびきの糸（サーバーの きまり）: 洞窟・塔の 中から、入ってきた 入り口の 外へ もどる
//   データは data/escape.js
//
// どこへ もどるか（新しい 洞窟でも データを たさずに うごく ように。地図の 分け方は data/warp-kinds.js）
// ・宝の洞窟（'tm_…'）… 地図の 場所（ほった 穴の そば）
// ・ほかの 洞窟・塔 … ワープを たどって、ダンジョンの 外（地上・町・大地の下 など）へ 出る 出口を さがす（何階でも）。
//   出口が いくつも ある ときは、入ってきた 場所（c.dungeonFrom）に いちばん 近い 出口。まだ 開いて いない 出口は えらばない
// ・大地の下・地下の川・根の国 … 地上（カナトコ鉱山の 入口の 外）へ
// ・空の 見える 島や 森 … 入ってきた 所へ（中の ダンジョンも たどる）
// ・出口の ない 階（砂時計で 来た「今」の 階 など）… もう 1つの 時代の 階から たどる
// ・それでも 見つからない（イベントで 入った 場所 など）ときは、入る まえに いた 場所へ
// ・ひみつのダンジョンの 階（map.sd.floor）… 入口の 広間（第79回。world/secret.js の secretEscape。全滅で もどる 時と おなじ あつかい）
//
//   c.dungeonFrom … 外から ダンジョンに 入った ときの 外の 場所 { map, x, y, dir, in: 入った 地図 }
//                   （placeSession で おぼえる。セーブに のこるので 読みこみなおしても 使える）
import { MAPS, condOk } from '../maps/index.js';
import { fdEscape } from './family-dungeon.js';
import { warpKind, escapeMapOk, SCRIPT_ENTRY, SCRIPT_LINKS, UNDER_TOP, noExitText } from '../data/warp-kinds.js';
import { ITEMS } from '../data/items.js';
import { itemCount, removeItem } from '../stats.js';
import { warpParty, warpOwner } from './travel.js';
import { treasureExitPoint } from './treasure.js';
// 第79回: ひみつのダンジョンの 階では、糸・リレミトで 入口の 広間へ（帰り道の羽・ルーラは 今まで どおり 使えない）
import { secretEscape } from './secret.js';
import { SD_NAME } from '../data/secret.js';

// 糸・リレミトが 使える マップ（洞窟・塔・宝の洞窟・大地の下・空の 見える 島。カジノや 工房などの たてものの 中は のぞく）
export const isDungeonMap = escapeMapOk;

// world.placeSession から よぶ: 外から ダンジョンへ 入った ときの 場所を おぼえる（外に 出たら わすれる）
export function noteDungeonEntry(s, from, toMap) {
  const c = s?.char;
  if (!c || !from || from.map === toMap) return;
  const a = MAPS[from.map], b = MAPS[toMap];
  if (!b) return;
  const ka = warpKind(a), kb = warpKind(b);
  const note = () => { if (Number.isFinite(from.x) && Number.isFinite(from.y)) c.dungeonFrom = { map: from.map, x: from.x, y: from.y, dir: from.dir || 'down', in: toMap }; };
  if (kb === 'dungeon') {
    if (a && ka !== 'dungeon') note();
  } else if (kb === 'open') {
    // 島から 島へは はじめの 入口の まま。中の ダンジョンから 出て きた 時は わすれる（出口を たどる）
    if (ka === 'dungeon') delete c.dungeonFrom;
    else if (a && ka !== 'open') note();
  } else if (c.dungeonFrom) delete c.dungeonFrom;
}

// 地図の つながり（ダンジョンから 出る ワープと、ダンジョンへ 入る ワープ。落ちる ふきぬけ など、うらの つながりも）
let backLinks = null;
function neighbors(m) {
  if (!backLinks) {
    backLinks = new Map();
    for (const k of Object.values(MAPS)) for (const w of k.warps || []) for (const q of [w, w.alt]) {
      if (!q?.to || q.to.map === k.id) continue;
      if (!backLinks.has(q.to.map)) backLinks.set(q.to.map, new Set());
      backLinks.get(q.to.map).add(k.id);
    }
  }
  return [...(SCRIPT_LINKS[m.id] || []), ...(m.c11b?.other ? [m.c11b.other] : []), ...(backLinks.get(m.id) || [])];
}
// つながっている 階（今の 階から 近い じゅん）と、外への 出口。has … しるしを もって いるか（まだ 開いて いない 出口は のぞく）
function chainOf(mapId, has = null, pair = false) {
  const inside = warpKind(MAPS[mapId]) === 'open' ? new Set(['open', 'dungeon']) : new Set(['dungeon']);
  const floors = [mapId];
  const seen = new Set(floors);
  const go = (id) => { if (!seen.has(id) && inside.has(warpKind(MAPS[id]))) { seen.add(id); floors.push(id); } };
  // 同じ ダンジョン（名前か id の 頭が 同じ）の 出口を 先に。先の 地図が ちがう 時は 入口に 近い 階（MAPS の じゅん）から。
  // 入ってきた 所の きろくが ない 時に、まだ 行って いない 先（山の 上の 湖・たてあなの 先の 大地の下）へ 出さない
  const here = MAPS[mapId];
  const stem = (id) => id.slice(0, Math.max(0, id.lastIndexOf('_'))) || id;
  const same = (m) => m.name.split('　')[0] === here.name.split('　')[0] || stem(m.id) === stem(mapId);
  const own = [], far = [];
  const out = (m, to) => {
    if ([...own, ...far].some((e) => e.map === to.map && Math.hypot(e.x - to.x, e.y - to.y) < 1.5)) return;
    (same(m) ? own : far).push({ floor: m.id, map: to.map, x: to.x, y: to.y, dir: to.dir || 'down' });
  };
  for (let i = 0; i < floors.length; i++) {
    const m = MAPS[floors[i]];
    for (const w of m.warps || []) {
      if (has && w.show && !condOk(w.show, (f) => (typeof f === 'string' && f[0] === '@') || has(f))) continue;
      for (const q of [w, w.alt]) {
        const to = q?.to;
        if (!to || !MAPS[to.map]) continue;
        if (inside.has(warpKind(MAPS[to.map]))) go(to.map);
        else out(m, to);
      }
    }
    if (SCRIPT_ENTRY[m.id]) out(m, SCRIPT_ENTRY[m.id]);
    for (const id of neighbors(m)) go(id);
    if (pair && m.timePair && MAPS[m.timePair]) go(m.timePair);
  }
  // 出口の 先の 地図が ちがう 時だけ、入口に 近い 階から（同じ 地図なら 近い 出口）
  const order = new Set(own.map((e) => e.map)).size > 1 ? Object.keys(MAPS) : [];
  if (order.length) own.sort((a, b) => order.indexOf(a.floor) - order.indexOf(b.floor));
  return { floors: seen, exits: [...own, ...far].map(({ map, x, y, dir }) => ({ map, x, y, dir })) };
}

// 同じ 洞窟・塔の 中か（階が ちがっても）。大地の下・空の 見える 島は、同じ 地図だけ
export const sameDungeon = (a, b) => a === b || (warpKind(MAPS[a]) === 'dungeon' && warpKind(MAPS[b]) === 'dungeon' && chainOf(a, null, true).floors.has(b));

// もどる 場所（{ map, x, y, dir }）。わからなければ null
export function dungeonExit(world, s) {
  const m = MAPS[s?.map];
  if (!isDungeonMap(m)) return null;
  // 宝の洞窟: 地図の 場所（world/treasure.js）
  if (m.tm) return treasureExitPoint(m.id);
  if (warpKind(m) === 'under') return chainOf(UNDER_TOP).exits.find((e) => warpKind(MAPS[e.map]) === 'world') || null;
  const has = world?.hasFlagFn?.(s) || null;
  // 今の 時代の 出口 → まだ 開いて いない 物も → もう 1つの 時代から
  const ways = [[has, false], [null, false], [has, true], [null, true]];
  let c = null;
  for (const [h, pair] of ways) if ((c = chainOf(m.id, h, pair)).exits.length) break;
  const { floors, exits } = c;
  const from = s.char?.dungeonFrom;
  const fromOk = from && MAPS[from.map] && !floors.has(from.map) && (!from.in || floors.has(from.in));
  if (exits.length) {
    if (fromOk) {
      const near = exits.filter((e) => e.map === from.map).sort((p, q) => Math.hypot(p.x - from.x, p.y - from.y) - Math.hypot(q.x - from.x, q.y - from.y))[0];
      if (near) return near;
    }
    return exits[0];
  }
  return fromOk ? { map: from.map, x: from.x, y: from.y, dir: from.dir || 'down' } : null;
}

// もどった 時の 字（糸・リレミト・いっしょの 家族への 知らせ）: 着くのが、その 場所の 出入り口の すぐ 外なら「◯◯の外」。
// 外まで いくつも 通りぬける 所（第6部の 町や 家。着くのは 浜）は、着いた 所の 名前（もう 1つの 時代の 同じ ダンジョンは、同じ 所と 見る）。{ out: 外か, name: 場所の 名前 }
const nameOf = (m) => m.name.split('　')[0];
export function exitPlace(here, to) {
  const name = nameOf(here), mine = [name, ...(MAPS[here.timePair] ? [nameOf(MAPS[here.timePair])] : [])], by = (q) => q?.to?.map === to.map && Math.hypot(q.to.x - to.x, q.to.y - to.y) < 1.5;
  const { floors, exits } = chainOf(here.id, null, true), dest = MAPS[to.map];
  const next = [...floors].some((id) => { const m = MAPS[id], e = SCRIPT_ENTRY[id]; return mine.includes(nameOf(m)) && ((m.warps || []).some((w) => by(w) || by(w.alt)) || (e && by({ to: e }))); });
  if (next || !exits.some((e) => by({ to: e })) || !dest) return { out: true, name }; // 出口の 表に 無い 所（入る まえに いた 所）は、これまで どおり
  return { out: false, name: (dest.areaName?.(Math.floor(to.x), Math.floor(to.y)) || dest.name).split('　')[0] };
}
export const exitText = (here, to) => { const p = exitPlace(here, to); return `${p.name}${p.out ? 'の外' : ''}へもどってきた！`; };

// みちびきの糸・帰り道の羽が 使えない 場所（map.noEscape。ひみつのダンジョンの 羽・溶岩から にげて いる 間）の ことば
// map.noEscapeHint … その 場所の ヒント
export function noEscapeText(name, map = null) {
  return `${name}を使おうとした…。\nしかし、不思議な力にはばまれて、使えない！\n（${map?.noEscapeHint || '来た道を歩いてもどろう'}）`;
}

// メニューの「道具」→「使う」（world/services.js の useItem から）。reply(ok, text)
export function useEscapeItem(world, s, id, reply) {
  const c = s.char;
  const it = ITEMS[id];
  if (itemCount(c, id) < 1) return reply(false, '持っていない');
  const here = MAPS[s.map];
  if (!isDungeonMap(here)) return reply(false, `ここでは使えない。\n（${it.name}は、洞窟や塔の中で使う道具）`);
  // 第79回: ひみつのダンジョンの 階: 入口の 広間へ（全滅で もどる 時と おなじ あつかい。world/secret.js の secretEscape）
  if (here.sd?.floor) {
    removeItem(c, id, 1);
    const note = secretEscape(world, s, it.name);
    return reply(true, `${c.name}は${it.name}を使った！\n糸をたどって、${SD_NAME}の入口へもどってきた！\n${note}`);
  }
  // 家族ダンジョンの 部屋: 使った 人だけ 広間へ
  const prac = !!s.prac, fd = fdEscape(world, s);
  if (fd) { if (!prac) removeItem(c, id, 1); // 練習は 道具が へらない
    return reply(true, `${c.name}は${it.name}を使った！\n糸をたどって、${fd}`); }
  // 今は 使えない 所（道具は へらない）
  if (here.noEscape) return reply(false, noEscapeText(it.name, here));
  const wait = noExitText(here, warpOwner(world, s)?.flags);
  if (wait) return reply(false, `${c.name}は${it.name}を使おうとした…。\n（${wait}）`);
  const to = dungeonExit(world, s);
  if (!to) return reply(false, `${it.name}を使った！\nしかし、糸がどこにもつながっていない…`);
  removeItem(c, id, 1);
  // 「ついていく」なかまも いっしょに（ルーラ・帰り道の羽と おなじ。travel.js）
  warpParty(world, s, to, { exit: true, ...exitPlace(here, to) });
  return reply(true, `${c.name}は${it.name}を使った！\n糸をたどって、${exitText(here, to)}`);
}
