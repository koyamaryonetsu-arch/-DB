// 家族ダンジョン（どの ダンジョンにも 同じ 所）: 入口の 一覧・入る・とちゅうから 入る・出る・切れた 時・終わり（記録・家族の 絵・宝箱）
//   一覧の 表は data/family-dungeon.js の FD_LIST。1つの ダンジョンの 遊びは FD_GAMES[id] に 足す（qv-scenes-fd.js が 1つ目）:
//     start(world, run, list) … 全員を 自分の 地図へ 移して 始める（全快は ここで すんで いる）
//     join(world, run, s) … とちゅうから 入る 1人 ／ stop(world, run) … 片づけ（なくて よい）
//   勝ったら endFd(world, run, { ms })。負けは 中で「手前から もう一度」（ここは 呼ばない）
//   run（保存 しない）: { id, game, star, slot, ids … 入った 人の charId, t0, st … その ダンジョンが 自由に, hall … 終わりの 部屋の ようす }
//   ・仲間・魔物・ゲスト・馬車は 入口で 待つ（partyKeys・guests は 触らない。地図の famOnly を 見て、戦い〈battles.js〉と すがた〈world.js〉で 出さない だけ）
//   ・切れて 長く たった 人・サーバーを 入れ直した 時は、町の 入口から（fdOnPlay）。家族が まだ 中に いれば、案内人から とちゅうで 入れる
import { ITEMS } from '../data/items.js';
import { addItem, fullHeal } from '../stats.js';
import { jstDay } from '../data/missions.js';
import { FD_NAME, FD_MAX, FD_LIST, FD_STARS, FD_HALLS, fdOf, isFdMap, openStar, clearedOf, markClear, needText, starMark, prizeOf } from '../data/family-dungeon.js';
import { FD_OUT, HALL_ROOM } from '../maps/family-dungeon.js';
import { partyOf } from './party.js';
import { equipLook } from './world.js';
import { screenOld, tellScreenOld } from '../screen-maps.js';
import { FD_HOOKS } from '../data/story-fd.js';

const GUIDE = '案内人のポルカ';
const NEAR = 12, SLOTS = 2;
const EMPTY_MS = 3 * 60 * 1000; // だれも いなく なってから 忘れる まで
export const FD_GAMES = {};
const runsOf = (world) => (world.fdRuns ||= new Map());
export const fdRunOf = (world, s) => { for (const r of world.fdRuns?.values() || []) if (r.ids.has(s.charId)) return r; return null; };
export const fdInside = (world, run) => [...world.sessions.values()].filter((s) => s.inWorld && s.char && isFdMap(s.map) && run.ids.has(s.charId));
// 場面の 持ち主: 同じ 地図に いる だれか 1人（リーダーが 抜けても、残った 人で 続く）
export function fdHost(world, s) {
  if (!isFdMap(s?.map)) return null;
  const run = fdRunOf(world, s);
  if (!run) return s;
  const l = fdInside(world, run).filter((m) => m.map === s.map), h = l.find((m) => m.id === run.host && !m.away);
  if (h) return h;
  const n = l.find((m) => !m.away) || l[0] || s;
  run.host = n.id;
  return n;
}
const partyIn = (world, s) => (partyOf(world, s)?.members || [s.id]).map((id) => world.sessions.get(id)).filter((m) => m?.inWorld && m.char);
// 部屋の はじめの 所に 立つ（i 番目の 人）
const SPOTS = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0]];
export function putAt(world, s, map, R, i, key = 'start', dir = 'up') {
  const [ox, oy] = SPOTS[Math.max(0, i) % SPOTS.length];
  world.placeSession(s, map, R.x + R[key][0] + ox, R.y + R[key][1] + oy, dir, true);
}
export const seatOf = (run, s) => [...run.ids].indexOf(s.charId);

// ───── 始める・入る・出る ─────
export function startFdRun(world, list, id = 'chase', star = 1) {
  const d = fdOf(id), used = new Set([...runsOf(world).values()].filter((r) => fdInside(world, r).length).map((r) => r.slot));
  const slot = Array.from({ length: SLOTS }, (_, i) => i).find((i) => !used.has(i));
  if (!d || !FD_GAMES[id] || slot === undefined) { for (const m of list) world.send(m, { t: 'toast', text: '今は、ほかの家族でいっぱい。少し待ってね' }); return null; }
  for (const r of [...runsOf(world).values()]) if (r.slot === slot) drop(world, r);
  const run = { id: `f${(world.fdSeq = (world.fdSeq || 0) + 1)}`, game: id, star: Math.max(1, Math.min(FD_STARS, star)), slot, ids: new Set(), t0: world.now(), st: null, hall: null, host: list[0].id, idle: 0 };
  runsOf(world).set(run.id, run);
  const ok = list.filter((m) => ready(world, run, m));
  if (!ok.length) { drop(world, run); return null; }
  FD_GAMES[id].start(world, run, ok);
  for (const m of ok) world.sendSelf(m);
  return run;
}
function drop(world, run) { FD_GAMES[run.game]?.stop?.(world, run); world.fdRuns.delete(run.id); }
function ready(world, run, m) {
  if (screenOld(m, FD_HALLS[0])) { tellScreenOld(world, m); return false; }
  for (const r of runsOf(world).values()) if (r !== run) r.ids.delete(m.charId);
  run.ids.add(m.charId);
  fullHeal(m.char);
  return true;
}
export function joinFdRun(world, run, m) {
  if (!world.fdRuns?.has(run.id) || !ready(world, run, m)) return;
  if (run.hall) putAt(world, m, FD_HALLS[run.slot], HALL_ROOM, seatOf(run, m));
  else FD_GAMES[run.game].join(world, run, m);
  world.sendSelf(m);
}
export function leaveFd(world, s, text = '') {
  for (const r of runsOf(world).values()) r.ids.delete(s.charId);
  world.placeSession(s, FD_OUT.map, FD_OUT.x, FD_OUT.y, FD_OUT.dir, true);
  if (text) world.send(s, { t: 'toast', text });
  world.sendSelf(s);
}
// world.play から: 冒険が もう ない 時は 町の 入口へ
export function fdOnPlay(world, s) {
  if (!isFdMap(s.map) || fdRunOf(world, s)) return;
  Object.assign(s, { map: FD_OUT.map, x: FD_OUT.x, y: FD_OUT.y, dir: FD_OUT.dir });
}
export function tickFd(world, dt) {
  for (const s of world.sessions.values()) if (s.fdOut && s.busy !== 'script') { const o = s.fdOut; s.fdOut = null; if (isFdMap(s.map)) leaveFd(world, s, o.text); }
  if (!world.fdGo?.length && !world.fdRuns?.size) return;
  // 話を 読み終わった 人から 中へ
  for (const g of world.fdGo?.splice(0) || []) {
    g.wait += dt;
    if (g.wait < 4000 && g.list[0]?.busy === 'script') { world.fdGo.push(g); continue; }
    const ok = g.list.filter((m) => world.sessions.get(m.id) === m && m.inWorld && !m.away && m.busy !== 'battle' && !m.flying);
    if (!ok.length) continue;
    if (g.run) for (const m of ok) joinFdRun(world, g.run, m);
    else startFdRun(world, ok, g.id, g.star);
    for (const m of ok) { const p = partyOf(world, m); if (isFdMap(m.map) && p?.leader === m.id && p.supports.length) world.send(m, { t: 'toast', text: '仲間たちは、入口で待っている' }); }
  }
  for (const r of [...(world.fdRuns?.values() || [])]) {
    r.idle = fdInside(world, r).length ? 0 : r.idle + dt;
    if (r.idle > EMPTY_MS) drop(world, r);
  }
  // 地図に いるのに 冒険が ない 人（ふつうは おきない）: 町へ
  for (const s of world.sessions.values()) if (s.inWorld && isFdMap(s.map) && !s.busy && !fdRunOf(world, s)) leaveFd(world, s);
}

// ───── 終わり（クリア）─────
//   いっしょに クリアした 全員に 記録 → 終わりの 部屋（qv-scenes-fd-hall.js … ならんで 喜ぶ・家族の 絵・1人 1つの 宝箱）
export function endFd(world, run, { ms } = {}) {
  if (run.hall || !world.fdRuns?.has(run.id)) return;
  const d = fdOf(run.game), list = fdInside(world, run), news = [];
  for (const s of list) {
    const before = FD_LIST.filter((q) => q.ready).map((q) => openStar([s.char], q));
    markClear(s.char, d, run.star);
    FD_LIST.filter((q) => q.ready).forEach((q, i) => { const n = openStar([s.char], q), t = `「${q.name}」の${starMark(n)}が開いた！`; if (n > before[i] && !news.includes(t)) news.push(t); });
    fullHeal(s.char);
  }
  world.markDirty();
  const T = Math.max(0, Math.round(ms ?? world.now() - run.t0));
  run.hall = { ph: 'cheer', t: 0, ms: T, news, boxes: Math.max(1, list.length), open: {}, got: new Set(), people: list.map((s) => ({ n: s.char.name, look: s.char.look, job: s.char.job, eq: equipLook(s.char) })) };
  FD_GAMES[run.game].stop?.(world, run);
  list.forEach((s, i) => {
    const R = HALL_ROOM;
    world.placeSession(s, FD_HALLS[run.slot], R.x + R.row[0] + (i - (list.length - 1) / 2) * 1.1, R.y + R.row[1], 'down', true);
    world.sendSelf(s);
  });
}
// 宝箱（1人 1つ）。大きい ごほうびは 1日 1回（c.quests.fdDay … さいごに もらった 日）
export function fdPrize(world, s, star) {
  const P = prizeOf(star), c = s.char, day = jstDay(world.now()), big = Number(c.quests?.fdDay) !== day, got = [];
  const give = (id, n) => { addItem(c, id, n); got.push(`${ITEMS[id].name}${n > 1 ? `×${n}` : ''}`); };
  const gold = P.gold + (big ? P.big.gold : 0);
  c.gold = Math.min(9999999, (c.gold || 0) + gold);
  got.push(`${gold}G`);
  for (const [id, n] of P.mats) give(id, n);
  if (big) { give(...P.big.item); c.quests = { ...(c.quests || {}), fdDay: day }; }
  world.sendSelf(s);
  world.markDirty();
  return { big, text: `${got.join('・')}を手に入れた！` };
}

// ───── 案内人・出口の 話（data/story-fd.js）─────
//   一覧は 絵の ある 大きな 札（client/ui/fd-pop.js）。かえす もの: 選んだ ばんごう（やめた・切れた … -1）
async function pick(run, title, rows, last = 'やめる') {
  let at = -1;
  await run.runSteps([['choice', title, [...rows.map((r) => r.name), last], rows.map((_, i) => [['call', () => { at = i; }]]), null, { kind: 'famdun', rows }]]);
  return at;
}
FD_HOOKS.gate = async (run) => {
  const w = run.world, s = run.init, ps = partyIn(w, s).filter((m) => !m.away), say = (t) => ['say', GUIDE, t];
  const mine = [...runsOf(w).values()].find((r) => fdInside(w, r).some((m) => m !== s && ps.includes(m)));
  if (mine) {
    await run.runSteps([['choice', 'みんなは、もう中にいるよ。\nとちゅうから入る？', ['入る', 'やめる'], [[['call', () => { (w.fdGo ||= []).push({ list: [s], run: mine, wait: 0 }); }]], []]]]);
    return;
  }
  if (ps.length < 2) { await run.runSteps([say(`ここは、${FD_NAME}。\n家族で遊ぶ、楽しい所だよ。`), say('家族といっしょに来てね！\n（家族でパーティーを組むと入れる）')]); return; }
  const near = () => [s, ...ps.filter((m) => m !== s && w.sessions.has(m.id) && !m.away && m.map === s.map && Math.hypot(m.x - s.x, m.y - s.y) <= NEAR)].slice(0, FD_MAX);
  if (near().length < 2) { await run.runSteps([say(`みんな、この近くに集まってね！\n（${ps.filter((m) => m !== s).map((m) => m.char.name).join('と')}を待っている）`)]); return; }
  const cs = near().map((m) => m.char), list = FD_LIST.filter((d) => d.ready && FD_GAMES[d.id]);
  for (;;) {
    const i = await pick(run, 'どこで遊ぶ？', list.map((d) => { const top = openStar(cs, d); return top ? { name: d.name, line: d.line, art: d.art, star: clearedOf(s.char, d), of: FD_STARS } : { name: '？？？', line: needText(d, 1), off: 1 }; }));
    const d = list[i];
    if (!d) return;
    const top = openStar(cs, d);
    if (!top) continue; // まだ（？？？）: 一覧へ もどる
    const k = await pick(run, d.name, d.lv.map((lv, j) => (j < top ? { name: starMark(j + 1), line: `めやす　レベル${lv}`, done: clearedOf(s.char, d) > j ? 1 : 0 } : { name: '？？？', line: needText(d, j + 1), off: 1 })), 'もどる');
    if (k < 0 || k >= top) { if (run.aborted) return; continue; }
    (w.fdGo ||= []).push({ list: near(), id: d.id, star: k + 1, wait: 0 });
    return;
  }
};
FD_HOOKS.out = async (run) => {
  const w = run.world, s = run.init;
  if (!isFdMap(s.map)) return;
  const r = fdRunOf(w, s);
  if (r?.hall) { s.fdOut = { text: r.hall.got.has(s.charId) ? 'また遊ぼう！' : '' }; return; }
  await run.runSteps([['choice', '外へ出る？\n（家族は、続きを遊べる）', ['まだ遊ぶ', '外へ出る'], [[['call', () => { if (r) FD_GAMES[r.game].join(w, r, s); }]], [['call', () => { s.fdOut = { text: '' }; }]]]]]);
};
