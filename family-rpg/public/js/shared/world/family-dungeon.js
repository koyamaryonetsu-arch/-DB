// 家族ダンジョン（世界の しくみ）: 入る・とちゅうから 入る・出る・宝箱。遊びの 場面は qv-scenes-fd.js
//   run … 1回の 冒険（world.fdRuns。保存 しない）: { id, map, tier, ids … 入った 人（charId）, st … 場面の ようす, host … 場面の 持ち主（sid）}
//   ・仲間・魔物・ゲスト・馬車は 入口で 待つ（partyKeys・guests は 触らない。地図の famOnly を 見て、戦い〈battles.js〉と すがた〈world.js〉で 出さない だけ）
//   ・切れて 長く たった 人・サーバーを 入れ直した 時は、町の 入口から（fdOnPlay）。家族が まだ 中に いれば、案内人から とちゅうで 入れる
import { ITEMS } from '../data/items.js';
import { addItem, fullHeal } from '../stats.js';
import { jstDay } from '../data/missions.js';
import { FD_MAPS, FD_NAME, FD_MAX, FD_TIERS, tierOf, isFdMap } from '../data/family-dungeon.js';
import { FD_ROOM, FD_OUT } from '../maps/family-dungeon.js';
import { partyOf } from './party.js';
import { screenOld, tellScreenOld } from '../screen-maps.js';
import { FD_HOOKS } from '../data/story-fd.js';

const GUIDE = '案内人のポルカ';
const NEAR = 12;
const EMPTY_MS = 3 * 60 * 1000; // だれも いなく なってから 忘れる まで
const runsOf = (world) => (world.fdRuns ||= new Map());
export const fdRunOf = (world, s) => { for (const r of world.fdRuns?.values() || []) if (r.map === s.map && r.ids.has(s.charId)) return r; return null; };
export const fdInside = (world, run) => [...world.sessions.values()].filter((s) => s.inWorld && s.char && s.map === run.map && run.ids.has(s.charId));
// 場面の 持ち主: 中に いる だれか 1人（リーダーが 抜けても、残った 人で 続く）
export function fdHost(world, s) {
  if (!isFdMap(s?.map)) return null;
  const run = fdRunOf(world, s);
  if (!run) return s;
  const h = world.sessions.get(run.host);
  if (h?.inWorld && h.map === run.map && run.ids.has(h.charId) && !h.away) return h;
  const l = fdInside(world, run);
  const n = l.find((m) => !m.away) || l[0] || s;
  run.host = n.id;
  return n;
}
const partyIn = (world, s) => (partyOf(world, s)?.members || [s.id]).map((id) => world.sessions.get(id)).filter((m) => m?.inWorld && m.char);
// 部屋の はじめの 所（i 番目の 人）
const SPOTS = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0]];
export function putRoom(world, s, map, room, i, key = 'start', dir = 'up') {
  const R = FD_ROOM[room], [ox, oy] = SPOTS[i % SPOTS.length];
  world.placeSession(s, map, R.x + R[key][0] + ox, R.y + R[key][1] + oy, dir, true);
}

export function startFdRun(world, list, tier) {
  const used = new Set([...runsOf(world).values()].filter((r) => fdInside(world, r).length).map((r) => r.map));
  const map = FD_MAPS.find((m) => !used.has(m)) || FD_MAPS[0];
  const run = { id: `f${(world.fdSeq = (world.fdSeq || 0) + 1)}`, map, tier: tierOf(tier).id, ids: new Set(), st: null, host: list[0].id, idle: 0 };
  runsOf(world).set(run.id, run);
  for (const m of list) enter(world, run, m);
  return run;
}
function enter(world, run, m) {
  if (screenOld(m, run.map)) return tellScreenOld(world, m);
  for (const r of runsOf(world).values()) if (r !== run) r.ids.delete(m.charId);
  run.ids.add(m.charId);
  fullHeal(m.char);
  putRoom(world, m, run.map, run.st?.room || 'catch', [...run.ids].indexOf(m.charId));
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
  if (!world.fdGo?.length && !world.fdRuns?.size) return;
  // 話を 読み終わった 人から 中へ
  for (const g of world.fdGo?.splice(0) || []) {
    g.wait += dt;
    const lead = g.list[0];
    if (g.wait < 4000 && lead?.busy === 'script') { world.fdGo.push(g); continue; }
    const ok = g.list.filter((m) => world.sessions.get(m.id) === m && m.inWorld && !m.away && m.busy !== 'battle' && !m.flying);
    if (!ok.length) continue;
    if (g.run) for (const m of ok) enter(world, g.run, m);
    else startFdRun(world, ok, g.tier);
    for (const m of ok) if (partyOf(world, m)?.supports.length && partyOf(world, m).leader === m.id) world.send(m, { t: 'toast', text: '仲間たちは、入口で待っている' });
  }
  for (const r of world.fdRuns?.values() || []) {
    r.idle = fdInside(world, r).length ? 0 : r.idle + dt;
    if (r.idle > EMPTY_MS) world.fdRuns.delete(r.id);
  }
  // 地図に いるのに 冒険が ない 人（ふつうは おきない）: 町へ
  for (const s of world.sessions.values()) if (s.inWorld && isFdMap(s.map) && !s.busy && !fdRunOf(world, s)) leaveFd(world, s);
}

// ───── 宝箱（1人 1つ）─────
//   大きい ごほうびは 1日 1回（c.quests.fdDay … さいごに もらった 日）
export function fdPrize(world, s, tier) {
  const T = tierOf(tier), c = s.char, day = jstDay(world.now()), big = Number(c.quests?.fdDay) !== day, got = [];
  const give = (id, n) => { addItem(c, id, n); got.push(`${ITEMS[id].name}${n > 1 ? `×${n}` : ''}`); };
  const gold = T.gold + (big ? T.big.gold : 0);
  c.gold = Math.min(9999999, (c.gold || 0) + gold);
  got.push(`${gold}G`);
  for (const [id, n] of T.mats) give(id, n);
  if (big) { give(...T.big.item); c.quests = { ...(c.quests || {}), fdDay: day }; }
  world.sendSelf(s);
  world.markDirty();
  return { big, text: `${got.join('・')}を手に入れた！` };
}

// ───── 案内人・出口の 話（data/story-fd.js）─────
FD_HOOKS.gate = async (run) => {
  const w = run.world, s = run.init, ps = partyIn(w, s).filter((m) => !m.away), say = (t) => ['say', GUIDE, t];
  const mine = [...runsOf(w).values()].find((r) => fdInside(w, r).some((m) => m !== s && ps.includes(m)));
  if (mine) {
    await run.runSteps([['choice', `${GUIDE}「みんなは、もう中にいるよ。\nとちゅうから入る？」`, ['入る', 'やめる'], [[['call', () => { (w.fdGo ||= []).push({ list: [s], run: mine, wait: 0 }); }]], []]]]);
    return;
  }
  if (ps.length < 2) {
    await run.runSteps([say(`ここは、${FD_NAME}。\n追いかけっこの、だいすきな主がいるよ。`), say('家族といっしょに来てね！\n（家族でパーティーを組むと入れる）')]);
    return;
  }
  const near = () => [s, ...ps.filter((m) => m !== s && w.sessions.has(m.id) && !m.away && m.map === s.map && Math.hypot(m.x - s.x, m.y - s.y) <= NEAR)].slice(0, FD_MAX);
  const far = ps.filter((m) => !near().includes(m));
  if (near().length < 2) { await run.runSteps([say(`みんな、この近くに集まってね！\n（${far.map((m) => m.char.name).join('と')}を待っている）`)]); return; }
  await run.runSteps([['choice', `${GUIDE}「${near().length}人で遊ぶんだね！\nどの強さにする？」`, [...FD_TIERS.map((t) => `${t.name}（めやす レベル${t.lv}）`), 'やめる'],
    [...FD_TIERS.map((t) => [['call', () => { (w.fdGo ||= []).push({ list: near(), tier: t.id, wait: 0 }); }]]), []]]]);
};
FD_HOOKS.out = async (run) => {
  const w = run.world, s = run.init;
  if (!isFdMap(s.map)) return;
  if (fdRunOf(w, s)?.st?.ph === 'chest') { leaveSoon(w, s, 'また遊ぼう！'); return; }
  await run.runSteps([['choice', '外へ出る？\n（家族は、続きを遊べる）', ['まだ遊ぶ', '外へ出る'], [[['call', () => { const R = Object.values(FD_ROOM).find((r) => s.x >= r.x && s.x < r.x + r.w); if (R) w.placeSession(s, s.map, R.x + R.start[0], R.y + R.start[1], 'up', true); }]], [['call', () => leaveSoon(w, s)]]]]]);
};
const leaveSoon = (w, s, text) => { s.fdOut = { text: text || '' }; };
export function tickFdOut(world) { for (const s of world.sessions.values()) if (s.fdOut && s.busy !== 'script') { const o = s.fdOut; s.fdOut = null; if (isFdMap(s.map)) leaveFd(world, s, o.text); } }
