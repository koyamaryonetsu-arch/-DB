// 第143回: 虹の ふもとの 場所（サーバーと 画面が 同じ 答え。拾う しくみは world/rainbow.js）
import { isBlocked, onWater } from './maps/index.js';
import { wxRng } from './world/weather.js';

const no = () => false;
// 歩いて 行ける 広い 地面（いちばん 広い つながり。砂嵐の 向こうが べつの つながりに なる コガネ地方は 北がわ）
const FIRST = new Set(['south']);
const cache = new WeakMap();
export function bowLand(map) {
  if (cache.has(map)) return cache.get(map);
  const n = map.w * map.h, seen = new Uint8Array(n);
  let best = [];
  // 人・宝箱・出入り口の マスは 先に まとめて のぞく（1マスずつ 人を ぜんぶ 見ると おそい）
  const bad = new Set(map.warpAt?.keys());
  for (const k of map.chestAt?.keys() || []) bad.add(k);
  for (const q of map.npcs) if (q.solid) bad.add(Math.floor(q.y) * map.w + Math.floor(q.x));
  const ok = (i) => !bad.has(i) && !isBlocked(map, i % map.w, Math.floor(i / map.w), no);
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    seen[i] = 1;
    if (!ok(i)) continue;
    const q = [i];
    for (let h = 0; h < q.length; h++) {
      const x = q[h] % map.w, y = Math.floor(q[h] / map.w);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = x + dx, b = y + dy, j = b * map.w + a;
        if (a < 0 || b < 0 || a >= map.w || b >= map.h || seen[j]) continue;
        seen[j] = 1;
        if (ok(j)) q.push(j);
      }
    }
    if (q.length > best.length) best = q;
    if (FIRST.has(map.id) && best.length > 2000) break;
  }
  const set = new Set(best);
  // まわりも 歩ける 地面の マスだけ（水の 上・家の 中・はしは だめ）
  const inRoof = (x, y) => (map.roofs || []).some((r) => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h);
  const out = best.filter((i) => {
    const x = i % map.w, y = Math.floor(i / map.w);
    if (x < 3 || y < 3 || x > map.w - 4 || y > map.h - 4 || inRoof(x, y) || onWater(map, x + 0.5, y + 0.5, no)) return false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!set.has((y + dy) * map.w + x + dx)) return false;
    return true;
  }).sort((a, b) => a - b);
  cache.set(map, out);
  return out;
}
export function rainbowSpot(map, region, slot) {
  const land = bowLand(map);
  if (!land.length) return null;
  const i = land[Math.floor(wxRng(`bow|${region}|${slot}|${map.id}`)() * land.length)];
  return { x: i % map.w, y: Math.floor(i / map.w) };
}
export const bowTaken = (c, region, slot) => (Number(c?.bow?.[region]) || 0) >= slot;

