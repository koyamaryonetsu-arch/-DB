// 名探偵の 場所 5つ c1〜c5（形は data/mystery-place-e.js と 同じ）。物と 人の 表は mystery-case1〜5.js の rooms から 作る
//   まん中の 廊下の 上と 下に 部屋が 並ぶ（だれの 部屋へも すぐ 行ける）。物は おくの 壁ぎわ → 左右の 壁ぎわの 順に 置く
import { CASES } from './mystery-cases.js';

const LAY = {
  1: { top: ['kitchen', 'study', 'guest'], low: ['back', 'hall', 'attic'], way: '山荘の廊下', bgm: 'c11b_back', start: 1 },
  2: { top: ['ante', 'suite', 'bridge', 'lounge'], low: ['hold', 'stage', 'deck'], way: '船の廊下', bgm: 'c11b_back', start: 1 },
  3: { top: ['dress', 'office', 'gate', 'roof'], low: ['under', 'stage', 'seats', 'music'], way: '舞台うらの廊下', bgm: 'c11b_back', start: 1 },
  4: { top: ['light', 'master', 'living', 'pantry', 'archive'], low: ['dock', 'garden', 'hut', 'studio'], way: '屋敷の廊下', bgm: 'c11b_back', start: 1 },
  5: { top: ['tower', 'front', 'duke', 'study', 'salon'], low: ['gate', 'garden', 'hall', 'kitchen'], way: '城の大廊下', bgm: 'c11b_back', start: 1 },
};
const WIDE = new Set('desk shelf bed piano fireplace glasscase roses planks boat press beam cave armory coach arbor hidden tracks snow table trophy masks door1'.split(' ')); // 2マスの 物
const HANG = new Set('window painting board poster vent plan wall orders'.split(' ')); // 壁に かかる 物（前は 歩ける）
const front = (q) => (HANG.has(q.art) || q.art === 'door1' ? 1 : 0);
const TOP = 2, ROOM_H = 8, WAY = TOP + ROOM_H + 2, WAY_H = 4, LOW = WAY + WAY_H + 2;

function lay(n) {
  const C = CASES[n], L = LAY[n], spots = [], rooms = {}, open = [], rug = [], seats = {};
  const width = (id) => Math.max(10, Math.min(16, 4 + Object.keys(C.rooms[id].spots).length * 2)), span = (l) => l.reduce((a, id) => a + width(id) + 2, 0) - 2;
  const wide = Math.max(span(L.top), span(L.low));
  const put = (list, y) => {
    let x = 3 + Math.floor((wide - span(list)) / 2);
    for (const id of list) {
      const R = C.rooms[id], all = Object.entries(R.spots), low = y === LOW, W = width(id), door = x + Math.floor(W / 2) - 1;
      rooms[id] = [R.name, x, y, W, ROOM_H];
      open.push([door, low ? y - 2 : y + ROOM_H, 2, 2]);
      rug.push([x + 2, y + 3, W - 4, 3]);
      const free = [...Array(W).keys()].map((i) => x + i).filter((q) => !low || q < door - 1 || q > door + 2); // 下の 部屋は、入口の 前を 空ける
      const side = [[x, y + 3], [x + W - 1, y + 3], [x, y + 6], [x + W - 1, y + 6]];
      let at = x;
      const back = [], rest = [];
      const wOf = (q) => (WIDE.has(q.art) || HANG.has(q.art) ? 2 : 1), keep = new Set(); let sum = -2; // 上の 部屋: 2マスずつ 空けて 入る 分だけ おくへ（壁に かかる 物が 先）
      for (const [sid, q] of [...all].sort((a, b) => front(b[1]) - front(a[1]))) if (low || sum + wOf(q) + 2 <= W) { keep.add(sid); sum += wOf(q) + 2; }
      for (const [sid, q] of all) { // おくの 壁ぎわ（となりと 1マス 以上 はなす）
        const w = wOf(q); if (!keep.has(sid)) { rest.push([sid, q, w]); continue; }
        while (at < x + W && !Array.from({ length: w }, (_, i) => free.includes(at + i)).every(Boolean)) at++;
        if (at + w <= x + W) { back.push([sid, q, [at, y], w]); at += w + 1; } else rest.push([sid, q, w]);
      }
      // すき間が 残ったら、広げて まん中へ よせる
      const used = back.reduce((a, b) => a + b[3], 0), step = low ? 1 : Math.min(3, Math.floor((W - used) / Math.max(1, back.length))), all0 = used + step * (back.length - 1);
      if (!low) { let q = x + Math.floor((W - all0) / 2); for (const b of back) { b[2][0] = q; q += b[3] + step; } }
      for (const [sid, q, c, w] of back) spots.push(spot(id, sid, q, c, w));
      rest.forEach(([sid, q, w], i) => { const [a, b] = side[i % 4]; spots.push(spot(id, sid, q, [i % 2 ? a - w + 1 : a, b], w, true)); });
      seats[id] = [x + W / 2, y + 4.4];
      x += W + 2;
    }
    return x;
  };
  put(L.top, TOP); put(L.low, LOW);
  const w = wide + 6, first = rooms[L.top[L.start]], cx = first[1] + first[3] / 2;
  rooms.way = [L.way, 3, WAY, w - 6, WAY_H]; rug.push([4, WAY + 1, w - 8, 2]);
  const props = []; // 廊下の かざり（入口の 前は 空ける）
  for (let x = 4; x < w - 4; x += 6) if (!open.some(([a, b]) => b < WAY && x >= a - 1 && x <= a + 2) && Math.abs(x + 0.5 - cx - 4.5) > 2) props.push({ s: n === 4 || n === 1 ? 'mys_candle' : x % 12 === 4 ? 'mys_plant' : 'mys_candle', x: x + 0.5, y: WAY + 0.9, w: 1, solid: 1 });
  return { name: C.name, bgm: L.bgm, w, h: LOW + ROOM_H + 2, rooms, open, rug, props, gates: [], start: [cx, WAY + 2.6], boss: [cx, WAY + 2.6], spots, seats, table: [cx + 4.5, WAY + 0.95] };
}
const spot = (room, id, q, c, w, side) => { const hang = HANG.has(q.art) && !side; return { id, room, c, w, art: q.art, name: q.name, line: q.line, s: `mys_${q.art}`, ...(hang ? { wall: 1 } : {}) }; };

export const PLACES_C = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`c${n}`, lay(n)]));
