// 第6部 第2章 第1幕「根の海」の しかけ（サーバー。物語の 係）※ ネタバレ注意（docs/part6/serifu-c19a.txt）。計算は shared/c19a-rules.js・形は maps/c19a-rows.js の PLAY19
//   ・ようすは 冒険の 持ち主（リーダー）ごと・地図ごとに 1つ。セーブしない（サーバーを 入れ直すと、立って いる 所に 合う 置き方から。stateFor19）
//   ・育つ道（種の 島）: 袋は 家族で 1つ。だれが 取っても・植えても・抜いても よい。つるの 上に 人が いる 間は 抜けない
//   ・葉の 舟（雨の 島）: 近くの 家族が いっしょに 乗る。最後に 左右を 入れた 人の 方へ。乗って いる 人の 居場所は 初めから「着く 所」＝ 途中で 切れても・入れ直しても 岸に いる（流れて いる 絵は 画面だけ）
//   ・取りのこさない: いつも「入口へ 帰れる 所か」（safe19）を 見て、そうで ない 人は 水ぎわの 岸か、しかけを 動かした 人・家族の そばへ（痛くない）。だれも いなければ、その 所に 合う 置き方に する
//   ・根の 海: 家族は 全員 同じ 舟（場所は 1つ）。今 こいで いる 人が 動かし、その 人が 止まって いれば ほかの 人が こげる（切れた 人・画面を 見て いない 人が いても 止まらない）。着いたら 全員 いっしょに 上がる
import { MAPS, isBlocked, condOk } from '../maps/index.js';
import { C19A_MAP as W, C19A_MAP_IDS } from '../maps/c19a-flags.js';
import { C18B_MAP } from '../maps/c18b-flags.js';
import { C19A_MARK as K } from '../maps/c19a-names.js';
import { PLAY19 } from '../maps/c19a-rows.js';
import { BOAT19, SEA19, SEED19, backSeed, cellsOf, flag19, grownAt, hopTo19, known19, passes19, plantSeed, pullSeed, reach19, ride19, safe19, span19, start19, stateFor19, takeSeed } from '../c19a-rules.js';
import { askLetGo } from './ask-free.js';
import { nearestFree } from './hazards.js';
import { moveAllowed } from './travel.js';
import { throwTo } from './c18c-play.js';
import { runScript, runSteps } from './scripts.js';

const IDS = new Set(C19A_MAP_IDS), ownerOf = (world, s) => world.hostOf?.(s) || s, keyOf = (world, s) => ownerOf(world, s)?.char?.id, xy = (s) => [Math.floor(s.x), Math.floor(s.y)];
const store = (world) => (world.play19s ||= new Map()), fresh = (book) => ({ ...start19(book), ends: {} });
const recOf = (world, s) => { const k = keyOf(world, s); if (!k) return null; let r = store(world).get(k); if (!r) store(world).set(k, (r = { maps: {}, ride: null, sea: null })); return r; };
const stateOf = (world, s, map = s.map) => { const b = PLAY19[map]; if (!b) return null; return store(world).get(keyOf(world, s))?.maps[map] || (b.first19 ||= fresh(b)); };
const family = (world, s, map = s.map) => { const k = keyOf(world, s); return [...world.sessions.values()].filter((p) => p.inWorld && p.char && p.map === map && keyOf(world, p) === k); };
const say = (t) => ['say', null, t], toast = (world, s, text) => world.send(s, { t: 'toast', text });
export const PLAY19_MAPS = new Set(Object.keys(PLAY19));

// クガ: 家族の だれかが 船着き場に いる 間は、札の 家に いない（前からの 用事は 札の 家で できる まま）
const kugaDown = (world, s) => { const o = ownerOf(world, s); if (!o?.char?.flags?.[K.neta]) return false; for (const p of world.sessions.values()) if (p.map === W.dock && p.inWorld && ownerOf(world, p) === o) return true; return false; };
export const play19Flag = (world, s, f) => (f === '@kug19' ? kugaDown(world, s) : f === '@okum19' ? span19(f, (k) => ownerOf(world, s)?.char?.flags?.[k]) : f.startsWith('19:', 2) ? flag19(PLAY19[s.map], stateOf(world, s), f) : undefined); // わからない しるしは undefined
// 画面へ（snap の sc19）
export function play19Snap(world, s) {
  if (s.map === C18B_MAP.kuga) return kugaDown(world, s) ? { k: 1 } : null; if (!IDS.has(s.map)) return null; if (s.map === W.sea) return seaSnap(world, s);
  const st = stateOf(world, s); if (!st) return null; const r = store(world).get(keyOf(world, s))?.ride;
  return { s: st.seeds, b: st.boards, e: st.ends, ...(r && r.map === s.map ? { r: { id: r.run.id, t: Math.round(world.now() - r.t0), p: r.picks, b: r.first, m: r.riders.map((p) => p.id) } } : {}) };
}

// ───────────── ようすを かえる・取りのこさない ─────────────
function setState(world, s, map, st, by = s) { const r = recOf(world, s); if (!r) return; r.maps[map] = { ends: {}, ...stateOf(world, s, map), ...st }; for (const p of family(world, s, map)) settle(world, p, by); }
const okAt = (world, s) => { const b = PLAY19[s.map], [x, y] = xy(s); return !isBlocked(MAPS[s.map], x, y, world.hasFlagFn(s)) && safe19(b, stateOf(world, s), x, y); };
function put(world, s, x, y, text) { world.placeSession(s, s.map, x, y, s.dir, true); s.trapMap = s.map; s.trapSafe = world.now() + 600; if (text) toast(world, s, text); }
// その 人が 帰れない 所に いたら、帰れる 所へ
function settle(world, s, by = null) {
  if (s.flying || s.ride19 || s.busy || okAt(world, s)) return false;
  const map = MAPS[s.map], has = world.hasFlagFn(s), [x, y] = xy(s), book = PLAY19[s.map], st = stateOf(world, s);
  if (isBlocked(map, x, y, has)) { const f = nearestFree(map, s.x, s.y, has); if (f && Math.hypot(f.x - x, f.y - y) <= 6 && safe19(book, st, f.x, f.y)) { put(world, s, f.x + 0.5, f.y + 0.5, book.runs ? '水が来た。\n岸へ、押し上げられた。' : ''); return true; } }
  const l = family(world, s).filter((p) => p !== s && !p.away && okAt(world, p)), m = l.includes(by) ? by : l.find((p) => p === ownerOf(world, s)) || l[0];
  if (m) { const q = world.besideSpot({ map: s.map, x: m.x, y: m.y }, l.indexOf(m), m, s); put(world, s, q.x, q.y, '道が、無くなった。\n家族の所へ、もどった。'); return true; }
  // だれも いない: ここに 立てる 置き方に する（ようすが 消えた 後・別の 入口から 来た 時）
  const f = known19(book, x, y) ? { x, y } : nearestFree(map, s.x, s.y, has), go = f && known19(book, f.x, f.y) ? f : { x: book.start[0], y: book.start[1] }, r = recOf(world, s); if (!r) return false;
  r.maps[s.map] = { ...stateFor19(book, go.x, go.y), ends: {} }; if (go.x !== x || go.y !== y) put(world, s, go.x + 0.5, go.y + 0.5); return true;
}

// ───────────── 育つ道 ─────────────
const nameOf = (book, id) => SEED19[book.seeds.find((q) => q.id === id)?.kind]?.name || '';
const near = (world, s, p) => reach19(PLAY19[s.map], stateOf(world, s), ...xy(s)).has(`${p[0]},${p[1]}`); // 水の 向こうの 土には 手が とどかない
const onto = (world, s, soil) => { const c = new Set(cellsOf(soil.over).map(String)); return family(world, s).some((p) => !p.away && c.has(String(xy(p)))); };
const pick = (q, yes, no, f) => [['choice', q, [yes, no], [[['call', f]], []]]];
export function seed19(world, s, how, soilId) { // how … 'take:<種>'・'back'・'plant'・'pull'（soilId … 土の id）
  const book = PLAY19[s.map], st = stateOf(world, s); if (!book?.soils) return false; const [k, id] = how.split(':'), soil = book.soils.find((q) => q.id === soilId);
  if (k === 'pull' && soil && soil.fit !== 'f' && passes19(st.seeds, book.seeds, soil) && onto(world, s, soil)) { toast(world, s, 'まだ、乗っている。'); return false; }
  const was = st.seeds.bag, seeds = k === 'take' ? takeSeed(st.seeds, id) : k === 'back' ? backSeed(st.seeds) : k === 'plant' ? plantSeed(st.seeds, soilId) : pullSeed(st.seeds, soilId); if (!seeds) return false;
  const [x, y] = xy(s), end = soil && Math.hypot(x - soil.b[0], y - soil.b[1]) < Math.hypot(x - soil.a[0], y - soil.a[1]) ? 'b' : 'a';
  setState(world, s, s.map, { seeds, ends: k === 'plant' ? { ...st.ends, [was]: end } : st.ends }); return true;
}
function touchSeed(world, s, tx, ty) { // 袋・土を しらべた
  const book = PLAY19[s.map], st = stateOf(world, s), [mx, my] = xy(s), at = (p) => p[0] === tx && p[1] === ty, on = (p) => p[0] === mx && p[1] === my, hit = (f) => f(at) || f(on), bag = st.seeds.bag, one = '持てる種は、一つ。';
  const soil = hit((g) => book.soils.find((q) => g(q.a) || g(q.b))), seed = !soil && hit((g) => book.seeds.find((q) => g(q.home))); if (!soil && !seed) return false;
  if (!near(world, s, seed ? seed.home : [soil.a, soil.b].find(at) || [soil.a, soil.b].find(on))) return true;
  const go = (steps) => { runSteps(world, s, steps); return true; }, tell = (t) => { toast(world, s, t); return true; };
  if (seed) {
    if (bag === seed.id) return go(pick(`${nameOf(book, seed.id)}の種。`, '置く', 'そのまま', () => { seed19(world, s, 'back'); }));
    if (st.seeds.at[seed.id] !== '') return tell('袋の、あった跡。'); if (bag) return tell(one);
    return go(pick('種の袋。札に、「ちがう」。', '袋を取る', 'そのまま', () => { if (seed19(world, s, `take:${seed.id}`)) toast(world, s, `${nameOf(book, seed.id)}の種を、持った。`); }));
  }
  const g = grownAt(st.seeds, soil.id);
  if (g) return bag ? tell(one) : go(pick(`${nameOf(book, g)}。`, '抜く', 'そのまま', () => { if (seed19(world, s, 'pull', soil.id)) toast(world, s, `${nameOf(book, g)}の種に、もどった。`); }));
  if (!bag) return go([say('丸く、耕した土。')]);
  return go(pick(`${nameOf(book, bag)}の種。`, '植える', 'やめる', () => { if (seed19(world, s, 'plant', soil.id)) toast(world, s, soil.fit !== book.seeds.find((q) => q.id === bag).kind ? 'のびた。\n……届かない。' : soil.fit === 'f' ? 'ふくらんだ。' : 'のびた。'); }));
}

// ───────────── 葉の 舟 ─────────────
const sinceOf = (world, r) => (world.now() - r.t0) / 1000 - BOAT19.wait; // 流れ出して から（びょう）
const landOf = (r) => ride19(r.run, r.first, r.picks).land, runOf = (map, id) => PLAY19[map]?.runs?.find((q) => q.id === id);
function seatAll(r) { const [x, y] = landOf(r); r.riders.forEach((p) => { p.x = x + 0.5; p.y = y + 0.5; p.moving = false; }); } // 居場所は「着く 所」（画面には 知らせない）
export function board19(world, s, runId) {
  const run = runOf(s.map, runId), rec = recOf(world, s); if (!run || !rec || s.ride19) return false; if (rec.ride) { toast(world, s, '葉の舟は、今、流れている。'); return false; }
  const o = ownerOf(world, s), riders = [s, ...family(world, s).filter((p) => p !== s && !p.away && !p.flying && !p.ride19 && Math.hypot(p.x - s.x, p.y - s.y) <= (p.follow && s === o ? 12 : 3.2) && askLetGo(world, p))];
  rec.ride = { run, map: s.map, t0: world.now(), picks: {}, first: { ...stateOf(world, s).boards }, riders, done: 0 }; for (const p of riders) { p.ride19 = rec.ride; p.posSeq++; } seatAll(rec.ride); return true; // posSeq … 岸を 歩いて いた 時の 知らせは もう 読まない
}
const cellAt = (v, j) => v.cells.findIndex((c) => c[0] === j.at[0] && c[1] === j.at[1]);
const openJoint = (world, r) => { const v = ride19(r.run, r.first, r.picks), t = sinceOf(world, r); return r.run.joints.filter((j) => { const n = cellAt(v, j); return n >= 0 && n / BOAT19.speed - t > BOAT19.lead; }).map((j) => j.id); }; // まだ えらべる 分かれ道
function pick19(world, s, joint, side) { const r = s.ride19; if (!r || (side !== 'L' && side !== 'R') || !openJoint(world, r).includes(joint)) return; r.picks[joint] = side; seatAll(r); } // 最後に 入れた 人の 方
function rideTick(world, rec, l) {
  const r = rec.ride, t = sinceOf(world, r), v = ride19(r.run, r.first, r.picks);
  r.riders = r.riders.filter((p) => { const here = world.sessions.get(p.id) === p && p.inWorld && p.ride19 === r, ok = here && p.map === r.map && !p.busy; if (!ok && p.ride19 === r) { p.ride19 = null; if (here && p.map === r.map) put(world, p, p.x, p.y); } return ok; });
  const end = !r.riders.length || t >= (v.cells.length - 1) / BOAT19.speed, own = r.riders[0] || l.find((p) => p.map === r.map);
  const past = r.run.joints.filter((j) => { const n = cellAt(v, j); return n >= 0 && (end || n / BOAT19.speed <= t); }); // 舟が 通った 分かれ道から、水が うつる
  if (past.length > r.done) { r.done = past.length; const one = own || l[0]; if (one) { const boards = { ...stateOf(world, one, r.map).boards }; for (const j of past) boards[j.id] = v.boards[j.id]; setState(world, one, r.map, { boards }, null); } }
  if (!end) return; rec.ride = null; const [x, y] = v.land;
  r.riders.forEach((p, i) => { p.ride19 = null; const q = i ? world.besideSpot({ map: r.map, x: x + 0.5, y: y + 0.5 }, i - 1, r.riders[0], p) : { x: x + 0.5, y: y + 0.5 }; put(world, p, q.x, q.y); });
}

// ───────────── 根の 海の 舟 ─────────────
const crew = (world, s) => family(world, s, W.sea);
function boatOf(world, s) { const r = recOf(world, s); if (!r) return null; if (!r.sea) r.sea = { x: s.x, y: s.y, dir: s.dir || 'up', cap: null, at: 0, mv: false, seats: [] }; return r.sea; }
const capOf = (world, b) => { const c = b.cap && world.sessions.get(b.cap); return c && !c.away && c.inWorld && c.map === W.sea && !c.busy && world.now() - b.at <= SEA19.idle ? c : null; }; // 今 こいで いる 人（止まって いれば だれでも こげる）
function seaSnap(world, s) { const b = boatOf(world, s); return b && { o: { x: Math.round(b.x * 100) / 100, y: Math.round(b.y * 100) / 100, d: b.dir, mv: b.mv ? 1 : 0, c: capOf(world, b)?.id || 0, m: b.seats } }; }
const carry = (world, s, b) => { for (const p of crew(world, s)) { p.x = b.x; p.y = b.y; p.dir = b.dir; p.moving = b.mv; } };
function seaMove(world, s, msg) { // 根の 海に いる 間は、ふつうの 歩きの 代わり
  s.follow = !!msg.follow; if (s.busy || (msg.seq !== undefined && msg.seq !== s.posSeq)) return; const map = MAPS[s.map], x = Number(msg.x), y = Number(msg.y), b = boatOf(world, s); if (!b || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const c = capOf(world, b), go = Math.hypot(x - b.x, y - b.y) > 0.005; if (c && c !== s) return; if (!go) { if (b.cap === s.id) { b.mv = false; carry(world, s, b); } return; }
  if (x < 0 || y < 0 || x >= map.w || y >= map.h || Math.hypot(x - b.x, y - b.y) > 6 || !moveAllowed(world, s, map, x, y)) { world.send(s, { t: 'setPos', map: s.map, x: b.x, y: b.y, dir: b.dir, seq: s.posSeq }); return; }
  const ox = Math.floor(b.x), oy = Math.floor(b.y), tx = Math.floor(x), ty = Math.floor(y); Object.assign(b, { x, y, dir: ['up', 'down', 'left', 'right'].includes(msg.dir) ? msg.dir : b.dir, mv: !!msg.moving, cap: s.id, at: world.now() }); carry(world, s, b);
  if (tx === ox && ty === oy) return; if (map.moya19?.has(ty * map.w + tx) && !(map.lane19?.at.has(ty * map.w + tx) && world.hasFlagFn(s)(map.lane19.flag))) return turnBack(world, s, map, b);
  const w = map.warpAt.get(ty * map.w + tx), l = w && condOk(w.show, world.hasFlagFn(s)) ? crew(world, s) : []; world.onEnterTile(s, tx, ty); if (s.map === W.sea || !l.length) return;
  // 着いた: 舟の 全員が いっしょに 上がる（話の 途中の 人は、終わってから）
  const to = { map: s.map, x: s.x, y: s.y, dir: s.dir }; l.filter((p) => p !== s && p.map === W.sea).forEach((p, i) => { p.land19 = { to, i, till: world.now() + 60000 }; }); landTick(world, l);
}
function landTick(world, l) { for (const p of l) { const q = p.land19; if (!q) continue; if (p.map !== W.sea || world.now() > q.till) { p.land19 = null; continue; } if (p.away ? p.busy : !askLetGo(world, p)) continue; p.land19 = null; const at = world.besideSpot(q.to, q.i, null, p); world.placeSession(p, q.to.map, at.x, at.y, q.to.dir, true); } }
function turnBack(world, s, map, b) { // もや: 入ると、いつの間にか 後ろを 向いて いる
  const x = Math.floor(b.x), has = world.hasFlagFn(s); let y = Math.floor(b.y); while (y < map.h - 2 && (map.moya19.has(y * map.w + x) || y < SEA19.back || isBlocked(map, x, y, has))) y++;
  Object.assign(b, { x: x + 0.5, y: y + 0.5, dir: 'down', mv: false, cap: null }); const o = ownerOf(world, s);
  for (const p of crew(world, s)) { world.send(p, { t: 'c19', k: 'moya' }); world.placeSession(p, W.sea, b.x, b.y, 'down', true); if (world.now() < (p.moyaT19 || 0)) continue; p.moyaT19 = world.now() + 3400; toast(world, p, 'もやの中で、舟が、いつの間にか、\n後ろを向いていた。'); } // 前の 1まいが 出て いる 間は、重ねない
  if (o.char.flags[K.umi] && !o.char.flags[K.moya]) runScript(world, s, 'c19a_moya_event');
}
function seaTick(world, rec, l) { // l … 舟の 家族
  if (!l.length) { rec.sea = null; return; } const b = boatOf(world, l.find((p) => !p.away) || l[0]); b.seats = [...b.seats.filter((id) => l.some((p) => p.id === id)), ...l.filter((p) => !b.seats.includes(p.id)).map((p) => p.id)];
  if (b.mv && world.now() - b.at > 400) b.mv = false; for (const p of l) { if (Math.hypot(p.x - b.x, p.y - b.y) > 0.01) { p.x = b.x; p.y = b.y; p.dir = b.dir; } p.moving = b.mv; } landTick(world, l); // 後から 来た 人は、舟の 中に 現れる
}

// ───────────── world.js・traps.js から ─────────────
export function play19Tick(world) { // いつも
  const by = new Map(); for (const s of world.sessions.values()) { if (!s.inWorld || !s.char || !IDS.has(s.map)) { if (s.ride19 && !s.inWorld) s.ride19 = null; continue; } const r = recOf(world, s); if (r) (by.get(r) || by.set(r, []).get(r)).push(s); }
  for (const [r, l] of by) {
    for (const p of l) if (p.board19 && !p.busy) { const id = p.board19; p.board19 = null; if (!p.away) board19(world, p, id); }
    if (r.ride) rideTick(world, r, l); seaTick(world, r, l.filter((p) => p.map === W.sea)); for (const p of l) if (PLAY19[p.map] && !p.away) settle(world, p);
  }
  if (world.play19s) for (const r of world.play19s.values()) if (!by.has(r)) { r.sea = null; if (r.ride) rideTick(world, r, []); }
}
export function play19Msg(world, s, msg) { if (msg.k === 'side') pick19(world, s, String(msg.j || ''), msg.d); }
export function play19Move(world, s, msg) { if (s.ride19) { s.follow = !!msg.follow; return true; } if (s.map !== W.sea || s.flying) return false; seaMove(world, s, msg); return true; } // true … ふつうの 歩きは しない
export function play19Interact(world, s, tx, ty) {
  const book = PLAY19[s.map]; if (!book) return false; if (s.ride19) return true; if (book.soils) return touchSeed(world, s, tx, ty);
  const [mx, my] = xy(s), run = book.runs.find((r) => (r.dock[0] === tx && r.dock[1] === ty) || (r.dock[0] === mx && r.dock[1] === my)); if (!run || (run.id === 'a1' && !ownerOf(world, s).char.flags[K.a2])) return false; // 乗り場の マスに 立って いれば、どちらを 向いて いても よい。はじめの 1回は 場面 4-2 から
  runSteps(world, s, pick('葉の舟。', '乗る', 'やめる', () => { s.board19 = run.id; })); return true;
}
export function play19Step(world, s, map) { // わなの 決まり（world/traps.js）: 跳ぶ 草・段から 下りる
  const book = PLAY19[map.id], [x, y] = xy(s); if (s.ride19) return false;
  for (const d of book.drops || []) if (x >= d.x && y >= d.y && x < d.x + d.w && y < d.y + d.h) return throwTo(world, s, 'drop', { x: d.to[0], y: d.to[1] });
  for (const q of book.soils || []) { if (q.fit !== 'f') continue; const a = q.a[0] === x && q.a[1] === y, b = q.b[0] === x && q.b[1] === y; if ((a || b) && passes19(stateOf(world, s).seeds, book.seeds, q)) return throwTo(world, s, 'hop', a ? hopTo19(q.a, q.b) : hopTo19(q.b, q.a)); }
  return false;
}
// 台本（data/story-c19a*.js）から（world.play19）。set … 場面で 育った・流れた 後の ようす
export const PLAY19_API = { state: stateOf, seed: seed19, board: board19, family, set: (world, s, map, st) => setState(world, s, map, st), riding: (s) => !!s.ride19 };
