// 第158回（まとめ役）: 第2章の 行き来（太鼓の 村 ↔ 北への 道 ↔ 谷 ↔ 2つの 山 ↔ 根の 道・森・心ぞう・とびら）。どの 進み具合の 人も、歩いて 村へ 帰れるか
//   node --import ./test/c16-open-hook.mjs test/c16-walk.mjs … 幕を 開けた 形で。c16-int.test.js から よぶ
//   とくに 家族が べつべつに 進む 時: 先に 進んだ 人と いっしょに 来た「まだの 人」も 帰れる
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { C16A_LINE, C16A_MAP_IDS } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE, C16B_MAP_IDS } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE, C16C_MAP_IDS } from '../public/js/shared/maps/c16c-flags.js';
import { C16D_LINE, C16D_MAP_IDS } from '../public/js/shared/maps/c16d-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';
import { C16C_MARK } from '../public/js/shared/maps/c16c-names.js';
import { ROAD_POS16A, VAL_POS16A } from '../public/js/shared/maps/c16a-rows.js';
import { C16B } from '../public/js/shared/maps/c16b-flags.js';
import { RIVERS16B } from '../public/js/shared/maps/c16b-rows.js';
import { C16D_MARK } from '../public/js/shared/maps/c16d-names.js';
import { SWAMP16D, VALLEY_POS16D } from '../public/js/shared/maps/c16d-rows.js';

const RACE = 'c16b_race', IDS = [...C16A_MAP_IDS, ...C16B_MAP_IDS, ...C16C_MAP_IDS, ...C16D_MAP_IDS, ...(MAPS[RACE] ? [RACE] : [])], ROAD = 'c16a_road', HOME = 'c15c_village', D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const OFF = {}; let N = 0; for (const id of IDS) { OFF[id] = N; N += MAPS[id].w * MAPS[id].h; }
const key = (id, x, y) => OFF[id] + y * MAPS[id].w + x;
const spot = (k) => { const id = IDS.findLast((i) => OFF[i] <= k), n = k - OFF[id]; return [id, n % MAPS[id].w, Math.floor(n / MAPS[id].w)]; };
// その 人の 印での 歩ける 所と つながり。HOME へ 出る マスは 「帰れた」
export function graph(flags) {
  const has = (f) => flags.has(f), free = new Uint8Array(N), next = new Map(), home = [];
  for (const id of IDS) {
    const m = MAPS[id]; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (!isBlocked(m, x, y, has)) free[key(id, x, y)] = 1;
    for (const w of m.warps) if (condOk(w.show, has)) { const k = key(id, w.x, w.y); if (w.to.map === HOME) { if (free[k]) home.push(k); } else if (IDS.includes(w.to.map)) next.set(k, key(w.to.map, Math.floor(w.to.x), Math.floor(w.to.y))); }
  }
  // その場の 遊びの 道（どちらの 岸からも わたれる）: 氷を 置いた あとの よう岩の 川・光る 足跡の 沢
  if (has(C16B.ice)) for (const q of RIVERS16B) for (const [x, y] of q.cells) free[key('c16b_2', x, y)] = 1;
  if (has(C16D_MARK.swamp)) for (const [x, y] of SWAMP16D.cells) free[key('c16d_2', x, y)] = 1;
  return { free, next, home };
}
export function forward(g, from) { const seen = new Uint8Array(N), q = [...from]; for (const k of q) seen[k] = 1; while (q.length) { const k = q.pop(), [id, x, y] = spot(k), m = MAPS[id], go = (n) => { if (!seen[n]) { seen[n] = 1; q.push(n); } }; if (g.next.has(k)) go(g.next.get(k)); for (const [a, b] of D4) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && g.free[key(id, X, Y)]) go(key(id, X, Y)); } } return seen; }
export function backward(g) { const into = new Map(); for (const [a, b] of g.next) (into.get(b) || into.set(b, []).get(b)).push(a); const seen = new Uint8Array(N), q = [...g.home]; for (const k of q) seen[k] = 1; while (q.length) { const k = q.pop(), [id, x, y] = spot(k), m = MAPS[id], go = (n) => { if (!seen[n]) { seen[n] = 1; q.push(n); } }; for (const a of into.get(k) || []) if (g.free[a]) go(a); for (const [a, b] of D4) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && (g.free[key(id, X, Y)])) go(key(id, X, Y)); } } return seen; }

const cut = (L, n) => L.slice(0, n), arrive = (() => { const d = ROAD_POS16A.south[0]; return [key(ROAD, d.x, d.y - 2)]; })();
export function states() {
  const out = [], A = C16A_LINE, B = C16B_LINE, C = C16C_LINE, D = C16D_LINE;
  for (let i = 0; i <= A.length; i++) out.push([`谷${i}`, cut(A, i)]);
  for (let i = 0; i <= B.length; i++) for (let j = 0; j <= C.length; j++) out.push([`火${i}氷${j}`, [...A, ...cut(B, i), ...cut(C, j)]]);
  for (let i = 1; i <= D.length; i++) out.push([`底${i}`, [...A, ...B, ...C, ...cut(D, i)]]);
  return out.map(([n, l]) => [n, new Set(l)]);
}
const main = () => {
  const out = [], P = VAL_POS16A, S = [...C16A_LINE, ...C16B_LINE, ...C16C_LINE];
  for (const [n, f] of states()) {
    for (const fl of [f, new Set([...f, C16D_MARK.swamp, C16B_MARK.river, C16B_MARK.root, C16C_MARK.root])]) {
      const g = graph(fl), r = forward(g, arrive), h = backward(g), lost = []; for (let k = 0; k < N; k++) if (r[k] && !h[k]) lost.push(spot(k));
      const maps = new Set(); for (const id of IDS) for (let k = OFF[id], e = k + MAPS[id].w * MAPS[id].h; k < e; k++) if (r[k]) { maps.add(id); break; }
      out.push({ n, lost: lost.slice(0, 3), maps: [...maps] });
    }
  }
  // 谷 → 火の 山 → 根の 道 → 氷の 山 → 谷（ぐるっと 1しゅう）。どの つなぎ目も 行きと 帰りが ある
  const all = new Set([...S, ...C16D_LINE]), g = graph(all), both = []; for (const [a, b] of g.next) both.push([spot(a)[0], spot(b)[0]]);
  const pairs = new Set(both.map((q) => q.join('>'))), one = [...pairs].filter((q) => !pairs.has(q.split('>').reverse().join('>')));
  // 名前の 立て札が 立っても、まわりを とおれる
  const p = VALLEY_POS16D.plate, no = isBlocked(MAPS.c16a_valley, p.x, p.y, (f) => all.has(f)), before = isBlocked(MAPS.c16a_valley, p.x, p.y, (f) => S.includes(f)), r = forward(g, arrive), side = D4.filter(([a, b]) => r[key('c16a_valley', p.x + a, p.y + b)]).length;
  // 溶岩すべりの 川（クエストの 間だけ 来る）: ドロドンの あとの 人が、どこで 止まっても 歩いて 帰れる
  const f = new Set([...C16A_LINE, ...C16B_LINE]), q = graph(f), back = backward(q); let race = 0; for (let k = OFF[RACE]; k < OFF[RACE] + MAPS[RACE].w * MAPS[RACE].h; k++) if (q.free[k]) { const [, x, y] = spot(k), tiny = D4.every(([a, b]) => !q.free[key(RACE, x + a, y + b)]); if (back[k]) race++; else if (!tiny) throw new Error(`川から 帰れない ${x},${y}`); }
  console.log(JSON.stringify({ race, out, pairs: [...pairs], one, plate: { no, before, side }, gates: [P.fireOut, P.iceOut].map((l) => l.every((d) => r[key('c16a_valley', d.x, d.y)])) }));
};
if (process.argv[2] === 'walk') main();
