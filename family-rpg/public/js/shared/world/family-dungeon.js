// 家族ダンジョン（どの ダンジョンにも 同じ 所）: 入口の 一覧・入る・とちゅうから 入る・出る・切れた 時・終わり（記録・家族の 絵・宝箱）
//   一覧の 表は data/family-dungeon.js の FD_LIST。1つの ダンジョンの 遊びは FD_GAMES[id] に 足す（qv-scenes-fd.js が 1つ目）:
//     start(world, run, list) … 全員を 自分の 地図へ 移して 始める（全快は ここで すんで いる）
//     join(world, run, s) … とちゅうから 入る 1人 ／ stop(world, run) … 片づけ（なくて よい）
//   勝ったら endFd(world, run, { ms })。負けは 中で「手前から もう一度」（ここは 呼ばない）
//   練習（1人でも。world/fd-practice.js）: run.prac。終わりは endFd・takeAndLeave が pracOver へ（★・タイム・宝箱・ごほうびは なし。広間で「もう一度／広間へ」）
//     謎解きの扉だけ（world/mystery-save.js）: keep 毎こま・left 出る 前（返す 物は 知らせの 文）・saved 続きの 一覧・can 開けるか・live 今 中に いるか・open 中み・fresh 最初から・wonBy 勝った 人か・paid わたした 後
//   run（保存 しない。謎解きの扉の 中みは べつの ファイルに 記録）: { id, game, star, slot, ids … 入った 人の charId, t0, st … その ダンジョンが 自由に, hall … 終わりの 部屋の ようす }
//   ・仲間・魔物・ゲスト・馬車は 入口で 待つ（partyKeys・guests は 触らない。地図の famOnly を 見て、戦い〈battles.js〉と すがた〈world.js〉で 出さない だけ）
//   ・切れて 長く たった 人・サーバーを 入れ直した 時は、町の 入口から（fdOnPlay）。家族が まだ 中に いれば、案内人から とちゅうで 入れる
import { ITEMS } from '../data/items.js';
import { FD_LOOKS } from '../data/items-fd.js';
import { addItem, ownsItem, fullHeal } from '../stats.js';
import { jstDay } from '../data/missions.js';
import { FAMILY_DUNGEON_OPEN, FD_GATE_NAME, FD_LOBBY, FD_MAX, FD_LIST, starsOf, FD_HALLS, FD_MAPS, fdOf, twinOf, isFdMap, isFdRunMap, openStar, clearedOf, markClear, bestOf, markBest, timeText, needText, starMark, prizeOf } from '../data/family-dungeon.js';
import { MY_KEYS, isMyMap } from '../data/mystery.js';
import { SIDE_MAPS } from '../data/famact.js';
import { RACE_MAPS } from '../data/race.js';
import { TENNIS_MAPS } from '../data/tennis.js';
import { FD_MAPS_NIGHT, FD_NIGHT_PRIZES, FD_TITLES } from '../data/fd-night.js';
import { VEHICLES } from '../data/vehicles.js';
import { FD_MAPS_STORM, FD_STORM_RIDE } from '../data/fd-storm.js';
import { MAPS, isBlocked } from '../maps/index.js';
import { FD_OUT, FD_IN, HALL_ROOM, LOBBY_ROOM, oldDoor } from '../maps/family-dungeon.js';
import { noRuraText, escapeMapOk } from '../data/warp-kinds.js';
import { warpOwner } from './travel.js';
import { partyOf, PARTY_MAX } from './party.js';
import { tellAll } from './party-hurt.js';
import { screenOld, tellScreenOld } from '../screen-maps.js';
import { FD_HOOKS, FD_GAMES } from '../data/story-fd.js';
import { startPrac, endPrac, setLeave } from './fd-practice.js';
import { noteReward, lastReward } from './fd-rewards.js'; // 本人の 窓
import { rollGoods, rollBig } from './fd-loot.js'; // 1人ずつの くじ
import { eggName, eggRarLabel } from '../data/eggs.js';
import { wearPick, wearAgain, lastPick, startPrep, tickPreps, tidyKits, inPrep } from './fd-kit.js'; // 出発の 前に 選ぶ 職業と 装備
import { worn } from '../worn.js';
import { ScriptRun } from './scripts.js';
import { askLetGo } from './ask-free.js';

const SLOTS = 2;
const EMPTY_MS = 3 * 60 * 1000; // だれも いなく なってから 忘れる まで
export { FD_GAMES };
// その 冒険の 部屋か（遊ぶ 地図と 終わりの 部屋。組ごとに べつ）
const roomsOf = (r) => [FD_HALLS, FD_GAMES[r.game]?.maps ? FD_GAMES[r.game].maps(r) : r.game === 'chase' ? (r.star > 4 ? FD_MAPS_STORM : r.star > 3 ? FD_MAPS_NIGHT : FD_MAPS) : r.game === 'race' ? RACE_MAPS : r.game === 'tennis' ? TENNIS_MAPS : SIDE_MAPS].map((l) => l[r.slot]);
// その 地図に 立って よい 人か（自分の 名前が ある 冒険の 部屋だけ）。world.js の placeSession の さいごの 守り
export const fdMayEnter = (world, s, map) => { const r = fdRunOf(world, s); return !!r && roomsOf(r).includes(map); };
export const sameRun = (world, a, b) => { const r = fdRunOf(world, a); return !!r && isFdRunMap(a.map) && isFdRunMap(b?.map) && r === fdRunOf(world, b); };
const runsOf = (world) => (world.fdRuns ||= new Map());
export const fdRunOf = (world, s) => { for (const r of world.fdRuns?.values() || []) if (r.ids.has(s.charId)) return r; return null; };
export const fdInside = (world, run) => [...world.sessions.values()].filter((s) => s.inWorld && s.char && isFdRunMap(s.map) && run.ids.has(s.charId));
// 場面の 持ち主: 同じ 地図に いる だれか 1人（リーダーが 抜けても、残った 人で 続く）
export function fdHost(world, s) {
  if (!isFdRunMap(s?.map)) return null;
  const run = fdRunOf(world, s);
  if (!run) return s;
  const l = fdInside(world, run).filter((m) => m.map === s.map), h = l.find((m) => m.id === run.host && !m.away);
  if (h) return h;
  const n = l.find((m) => !m.away) || l[0] || s;
  run.host = n.id;
  return n;
}
const partyIn = (world, s) => (partyOf(world, s)?.members || [s.id]).map((id) => world.sessions.get(id)).filter((m) => m?.inWorld && m.char);
// 部屋の はじめの 所に 立つ（i 番目の 人。R.gap … 人の 間。床の 板の まん中に 立つ 部屋は 2）
const SPOTS = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0]];
export function putAt(world, s, map, R, i, key = 'start', dir = 'up') {
  const [ox, oy] = SPOTS[Math.max(0, i) % SPOTS.length];
  world.placeSession(s, map, R.x + R[key][0] + ox * (R.gap || 1), R.y + R[key][1] + oy, dir, true);
}
// 全快して、本人と 家族の 画面の HP・MPも 新しく
export function healAll(world, list) { for (const s of list) fullHeal(s.char); tellAll(world, list); }
export const seatOf = (run, s) => [...run.ids].indexOf(s.charId);

// ───── 始める・入る・出る ─────
//   prac … 練習。本番は 終わりの 部屋も 使うので、どの ダンジョンでも 1組 1つの slot。練習は 同じ 地図の 組とだけ ぶつからなければ よい（本番の 場所を ふさがない）
const mapKey = (r) => (r.game === 'chase' ? `chase${Math.max(3, r.star)}` : FD_GAMES[r.game]?.maps ? r.game + r.star : r.game);
//   picks … 出発の 前に 選んだ 職業と 装備（charId → shared/fd-kit.js の 形）。ない 人は、今のまま
//   save … 続きの 記録の id（謎解きの扉）
export function startFdRun(world, list, id = 'chase', star = 1, prac = false, picks = null, save = '') {
  const d = fdOf(id), want = d && { game: id, star: Math.max(1, Math.min(starsOf(d), star)) }, hits = (r) => (!prac && !r.prac) || (!!want && mapKey(r) === mapKey(want));
  const used = new Set([...runsOf(world).values()].filter((r) => hits(r) && fdInside(world, r).length).map((r) => r.slot));
  const slot = Array.from({ length: SLOTS }, (_, i) => i).find((i) => !used.has(i));
  if (!d || !FD_GAMES[id] || slot === undefined) {
    const p = d && [...runsOf(world).values()].filter((r) => r.prac && hits(r)).flatMap((r) => fdInside(world, r))[0]; // 練習の 人が 場所を 使って いる 時は、だれを 待てば いいか 分かる ように
    for (const m of list) world.send(m, { t: 'toast', text: p ? `今は、いっぱい。\n${p.char.name}の練習が終わると入れる` : '今は、ほかの家族でいっぱい。少し待ってね' });
    return null;
  }
  const back = save ? FD_GAMES[id].open?.(world, save) : null;
  if (save && !back) { for (const m of list) world.send(m, { t: 'toast', text: '今は、この続きを開けない' }); return null; }
  for (const r of [...runsOf(world).values()]) if ((r.slot === slot && hits(r)) || (save && r.rid === save)) drop(world, r);
  const run = { id: `f${(world.fdSeq = (world.fdSeq || 0) + 1)}`, game: id, star: want.star, slot, ...(prac ? { prac: true } : {}), ids: new Set(), t0: world.now(), st: null, hall: null, host: list[0].id, idle: 0 };
  runsOf(world).set(run.id, run);
  const ok = list.filter((m) => ready(world, run, m, picks?.get(m.charId)));
  if (!ok.length) { drop(world, run); return null; }
  FD_GAMES[id].start(world, run, ok, back);
  tellAll(world, ok);
  return run;
}
function drop(world, run) { FD_GAMES[run.game]?.stop?.(world, run); world.fdRuns.delete(run.id); }
// その 人の 画面が、この 冒険を 知らないか（★4から … ★3までしか 知らない 画面の 人も）
const oldFor = (run, m) => screenOld(m, run.game === 'chase' && run.star > 3 ? (run.star > 4 ? FD_MAPS_STORM : FD_MAPS_NIGHT)[0] : fdOf(run.game).map) || (run.game === 'side' && run.star > 3 && !!m.conn?.web && (m.conn.sideLv || 3) < run.star)
  || (run.game === 'case' && run.star === 1 && !!m.conn?.web && !m.conn.fdStory); // 名探偵の ★1（物語の 画面）
function ready(world, run, m, pick = null) {
  if (oldFor(run, m)) { tellScreenOld(world, m); return false; }
  if (run.prac && (m.battleId || m.busy === 'battle')) return false; // 本番の 戦いの とちゅうの 人に、練習の 印を つけない
  for (const r of runsOf(world).values()) if (r !== run) r.ids.delete(m.charId);
  run.ids.add(m.charId);
  if (run.prac) startPrac(world, m); else endPrac(world, m); // 練習: 今の HP・MPを 取って おく（出る 時に もどす）
  wearPick(world, run, m, pick);
  fullHeal(m.char);
  return true;
}
export function joinFdRun(world, run, m, pick = null) {
  if (!world.fdRuns?.has(run.id) || !ready(world, run, m, pick)) return;
  if (run.hall) putAt(world, m, FD_HALLS[run.slot], HALL_ROOM, seatOf(run, m));
  else FD_GAMES[run.game].join(world, run, m);
  tellAll(world, [m]);
}
export function leaveFd(world, s, text = '') {
  const mine = fdRunOf(world, s), kept = mine && isFdRunMap(s.map) ? FD_GAMES[mine.game]?.left?.(world, mine, s) : ''; // 謎解きの扉: ここまでを 記録
  fdSettle(world, s); // もう 勝って いて、宝箱が まだなら、名ぼから 外す 前に わたす（下の 扉・糸・リレミト・「帰る」・やめる の どれでも）
  for (const r of runsOf(world).values()) r.ids.delete(s.charId);
  world.placeSession(s, FD_IN.map, FD_IN.x, FD_IN.y - 2, 'down', true); // 広間へ 帰る
  if (text) world.send(s, { t: 'toast', text });
  if (kept) world.send(s, { t: 'toast', text: kept, ms: 5000 });
  world.sendSelf(s);
}
setLeave(leaveFd); // 本番の 戦いに 入る 前に、練習を 終える 道（fd-practice.js の quitPrac）
// 出る 時の 文の つづき: いっしょの 人が まだ 中に いる 時だけ
const othersIn = (world, s) => { const r = fdRunOf(world, s); return r && fdInside(world, r).some((m) => m !== s) ? '\n（家族は、続きを遊べる）' : ''; };
// 部屋の 中の 糸・リレミト（world/escape.js・field27.js から）: 使った 人だけ 広間へ（門の「帰る」と 同じ 道）。家族は そのまま 続けられて、扉から また 入れる
export function fdEscape(world, s) {
  if (!isFdRunMap(s.map)) return '';
  const more = othersIn(world, s);
  leaveFd(world, s);
  world.broadcastPlayers();
  return `広間へもどってきた！${more}`;
}
// world.play から: 冒険が もう ない 時は 広間へ（門が 閉じて いる 時・古い 画面は 町へ）
export function fdOnPlay(world, s) {
  let r = fdRunOf(world, s);
  if (r && !roomsOf(r).includes(s.map)) { r.ids.delete(s.charId); r = null; } // その 冒険の 部屋に いない 人（広間・外・ほかの 組の 部屋）は、もう 入って いない
  const was = isMyMap(s.char.pos?.map); // 謎解きの 途中で 終わった 人（家族の パーティーに 入って いた 人は、もとの 場所へ もどって いる）
  if (!isFdMap(s.map)) { s.fdKept = was; return; }
  if (r && !screenOld(s, s.map) && !oldFor(r, s)) { if (r.prac) startPrac(world, s); wearAgain(world, r, s); return; }
  r?.ids.delete(s.charId); // 冒険の とちゅうで、古い 画面の 機械に かえた 人
  if (FAMILY_DUNGEON_OPEN && !screenOld(s, FD_LOBBY)) { s.fdKept = was; if (s.map !== FD_LOBBY) Object.assign(s, { map: FD_IN.map, x: FD_IN.x, y: FD_IN.y, dir: 'up' }); return; }
  Object.assign(s, { map: FD_OUT.map, x: FD_OUT.x, y: FD_OUT.y, dir: FD_OUT.dir });
}
export function tickFd(world, dt) {
  for (const s of world.sessions.values()) if (s.fdOut && s.busy !== 'script') { const o = s.fdOut; s.fdOut = null; if (isFdRunMap(s.map)) leaveFd(world, s, o.text); }
  if (FAMILY_DUNGEON_OPEN && (world.fdLook = (world.fdLook || 0) + dt) > 700) { world.fdLook = 0; for (const s of world.sessions.values()) if (s.inWorld && s.char) noteGate(world, s); }
  for (const s of world.sessions.values()) if (s.fdKept && s.inWorld && s.char && !s.busy) { s.fdKept = false; if (!isFdRunMap(s.map) && ['escape', 'case'].some((g) => [false, true].some((p) => FD_GAMES[g]?.saved(world, s, 0, p).length))) world.send(s, { t: 'toast', text: KEPT, ms: 6000 }); } // サーバーを 入れ直した 後など
  for (const s of world.sessions.values()) if (s.fdFrom && s.inWorld && !isFdMap(s.map)) forgetFrom(world, s);
  tidyKits(world); if (world.fdPreps?.length) tickPreps(world, dt);
  if (!world.fdGo?.length && !world.fdRuns?.size) return;
  // 話を 読み終わった 人から 中へ
  for (const g of world.fdGo?.splice(0) || []) {
    g.wait += dt;
    for (const m of g.list) if (world.sessions.get(m.id) === m && !m.away) askLetGo(world, m);
    if (g.wait < 4000 && g.list[0]?.busy === 'script') { world.fdGo.push(g); continue; }
    const ok = g.list.filter((m) => world.sessions.get(m.id) === m && m.inWorld && !m.away && m.busy !== 'battle' && !m.flying && (!(g.prac || g.run?.prac) || m.map === FD_LOBBY)); // 練習は 広間に いる 人だけ（待って いる 間に よそへ 行った 人を 引っぱらない）
    if (!ok.length || isFdRunMap(g.list[0].map)) continue; // 2人が 同時に 扉を 押して、先の 人の 冒険が もう 始まって いる: あとの 人が えらんでも、やり直しに しない
    if (startPrep(world, g, ok)) continue; // 職業と 装備を 選んでから（全員が よしに なると、kits つきで また ここへ）
    const kits = g.kits || new Map(ok.map((m) => [m.charId, lastPick(m)]));
    const live = g.save ? FD_GAMES[g.id].live?.(world, g.save) : null, room = live ? FD_MAX - fdInside(world, live).length : 0; // 続きを 開こうと したら、もう 家族が 中に いる: 2つ目を 作らず、そこへ
    if (live && room < 1) for (const m of ok) world.send(m, { t: 'toast', text: '今は、いっぱい' });
    else if (g.run || live) for (const m of live ? ok.slice(0, room) : ok) joinFdRun(world, live || g.run, m, kits.get(m.charId));
    else if (startFdRun(world, ok, g.id, g.star, g.prac, kits, g.save) && g.fresh) FD_GAMES[g.id].fresh?.(world, g.fresh);
    for (const m of ok) { const p = partyOf(world, m); if (isFdRunMap(m.map) && p?.leader === m.id && p.supports.length) world.send(m, { t: 'toast', text: '仲間たちは、広間で待っている' }); }
  }
  for (const r of [...(world.fdRuns?.values() || [])]) {
    const inn = fdInside(world, r);
    FD_GAMES[r.game]?.keep?.(world, r, inn);
    r.idle = inn.length ? 0 : r.idle + dt;
    if (r.idle > EMPTY_MS) drop(world, r);
  }
  // 地図に いるのに 冒険が ない 人（ふつうは おきない）: 広間へ
  for (const s of world.sessions.values()) if (s.inWorld && isFdRunMap(s.map) && !s.busy && !fdRunOf(world, s)) leaveFd(world, s);
}

// ───── 終わり（クリア）─────
// クリアの 印を つける。返す: 新しく 開いた ★の 知らせ
function clearOne(d, star, s, run = null) {
  if (run && !run.noMark && clearedOf(s.char, d) < star) (run.first ||= new Set()).add(s.charId);
  const before = FD_LIST.filter((q) => q.ready).map((q) => openStar([s.char], q));
  if (!run?.noMark) markClear(s.char, d, star); // noMark … ★は もう ゲームの 中で 書いた（テニス。対戦では ★は 開かない）
  fullHeal(s.char);
  return FD_LIST.filter((q) => q.ready).flatMap((q, i) => { const n = openStar([s.char], q); return n > before[i] ? [`「${q.name}」の${starMark(n)}が開いた！`] : []; });
}
// 勝った 後、終わりの 部屋へ 行く 前に「やめる」を 選んだ 人: 印・タイム・宝箱の 中身を 先に わたして 広間へ（1回の 冒険で 1つだけ … run.paid）
export function takeAndLeave(world, run, s, o) {
  if (!run.prac) takeWon(world, run, s, o);
  leaveFd(world, s);
}
//   star・part … レースは 勝った 分（run.star は さいごまで 決まらない）
function takeWon(world, run, s, { ms, best = true, star = run.star, part = run.part ?? 1, recs = null, vs = false } = {}) {
  if (recs?.has(s.charId)) (run.rec ||= new Set()).add(s.charId);
  const d = fdOf(run.game), news = clearOne(d, star, s, run), had = (run.paid ||= new Set()).has(s.charId);
  if (best && markBest(s.char, d, star, ms)) (run.rec ||= new Set()).add(s.charId);
  if (!had) { run.paid.add(s.charId); run.rwMs = best ? ms : 0; run.rwVs = vs; prizeNow(world, run, s, star, part); }
  for (const t of news) world.send(s, { t: 'toast', text: t, ms: 5000 });
  world.markDirty();
}
// 1人分を わたして、本人に 知らせる（大きな 窓を 知らない 画面には 文で）。run.loot … この 回に もう 出た 物（家族どうしは なるべく ちがう 物に）
export function prizeNow(world, run, s, star = run.star, part = run.part ?? 1, tail = false) {
  run.rwStar = star; const d = fdOf(run.game), G = FD_GAMES[run.game];
  if (clearedOf(s.char, d) < star && G?.wonBy?.(world, run, s)) for (const t of clearOne(d, star, s, run)) world.send(s, { t: 'toast', text: t, ms: 5000 });
  const r = fdPrize(world, s, star, part, run.game, (run.loot ||= new Set()));
  if (!noteReward(world, run, s, r, FD_HOOKS.look) && r.text) world.send(s, { t: 'toast', text: `${tail ? '' : run.hall?.vs || run.rwVs ? '対戦おつかれさま！' : 'クリア！'}${r.text}${r.look ? `\n見た目の装備「${r.look}」ももらった！` : ''}${tail && r.big ? '\n（今日の大きいごほうび！）' : ''}`, ms: 6000 });
  G?.paid?.(world, run, s);
}
// 部屋から 出る どの 道でも（下の 扉・糸・リレミト・やめる・さそい・鐘・パーティーが 変わって 帰る。leaveFd と world.js の placeSession）: もう 勝って いて、まだ もらって いない 宝箱の 中身を わたす
//   勝ったか は ダンジョンごとの owed（{ ms, best, star, part } か null）。終わりの 部屋で まだ 開けて いない 人も 同じ。1回の 冒険で 1つ（run.paid・hall.got）
export function fdSettle(world, s) {
  const run = isFdRunMap(s.map) && !s.prac && s.char ? fdRunOf(world, s) : null;
  if (!run || run.prac || !roomsOf(run).includes(s.map)) return;
  if (run.hall) { if (!run.hall.got.has(s.charId)) { run.hall.got.add(s.charId); prizeNow(world, run, s, run.star, run.part ?? 1); } return; }
  const o = !run.paid?.has(s.charId) && run.st && FD_GAMES[run.game].owed?.(world, run);
  if (o) takeWon(world, run, s, o);
}
// 練習の 終わり（勝った・ハートが なくなった）: みんな 広間へ。小さな 窓で「もう一度」（練習の まま）か「広間へ」。1人が 選ぶ（ほかの 人には 選んで いると 出る）
export function pracOver(world, run, line) {
  const list = fdInside(world, run), { game: id, star, picks: kits } = run;
  if (world.fdRuns?.has(run.id)) drop(world, run);
  for (const s of list) leaveFd(world, s);
  world.broadcastPlayers();
  const free = list.filter((s) => s.map === FD_LOBBY && !s.away && askLetGo(world, s)), lead = free.find((s) => partyOf(world, s)?.leader === s.id) || free[0];
  if (!lead) return;
  new ScriptRun(world, lead, [lead, ...free.filter((s) => s !== lead)], [['choice', `練習　おわり\n${line}`, ['もう一度', '広間へ'], [[['call', () => { (world.fdGo ||= []).push({ list: free.filter((m) => m.map === FD_LOBBY), id, star, prac: true, wait: 0, kits }); }]], []]]]).start(); // もう一度は、同じ 組合せで すぐ
}
//   いっしょに クリアした 全員に 記録 → 終わりの 部屋（qv-scenes-fd-hall.js … ならんで 喜ぶ・家族の 絵・1人 1つの 宝箱）
//   own … もう 自分で タイムを 書いた ダンジョン（レースは 1人ずつ 時間が ちがう）: 新記録だった 人の charId の 集まり・vs … 家族どうしの 対戦だけ だった（「クリア」・時間は 出さない）
export function endFd(world, run, { ms, own = null, vs = false } = {}) {
  if (run.hall || !world.fdRuns?.has(run.id)) return;
  if (run.prac) { pracOver(world, run, `タイム　${timeText(Math.round(Math.max(0, ms ?? world.now() - run.t0) / 1000))}`); return; }
  const d = fdOf(run.game), list = fdInside(world, run), news = [];
  for (const s of list) {
    for (const t of clearOne(d, run.star, s, run)) if (!news.includes(t)) news.push(t);
  }
  world.markDirty();
  const T = Math.max(0, Math.round(ms ?? world.now() - run.t0));
  run.hall = { ph: 'cheer', t: 0, ...(vs ? { vs: true } : {}), ms: T, news, boxes: Math.max(1, list.length), open: {}, got: new Set(run.paid || []), people: list.map((s) => ({ n: s.char.name, look: s.char.look, job: worn(s.char).job, eq: FD_HOOKS.look(s.char) })) };
  run.hall.best = Object.fromEntries(list.map((s) => { const rec = own ? own.has(s.charId) : markBest(s.char, d, run.star, T); return [s.charId, vs ? [0, 0] : [bestOf(s.char, d, run.star), rec ? 1 : 0]]; })); // [いちばん 速い 秒, 新記録]
  FD_GAMES[run.game].stop?.(world, run);
  list.forEach((s, i) => {
    const R = HALL_ROOM;
    world.placeSession(s, FD_HALLS[run.slot], R.x + R.row[0] + (i - (list.length - 1) / 2) * 1.1, R.y + R.row[1], 'down', true);
  });
  tellAll(world, list);
}
// 宝箱（1人 1つ）。大きい ごほうびは 1日 1回（c.quests.fdDay … さいごに もらった 日）
export function fdPrize(world, s, star, part = 1, game = '', used = new Set()) {
  if (s.prac) return { big: false, look: '', text: '' }; // 練習（ここへは 来ないが、念の ため）
  const P = prizeOf(star, part), c = s.char, day = jstDay(world.now()), big = Number(c.quests?.fdDay) !== day, row = { g: 0, bg: big ? P.big.gold : 0, it: [] };
  const give = (id, n, mark = '') => { row.it.push([id, n, mark]); addItem(c, id, n); };
  const gold = P.gold + (big ? P.big.gold : 0);
  row.g = gold;
  c.gold = Math.min(9999999, (c.gold || 0) + gold);
  rollGoods(world, c, row, { star, part, mats: P.mats }, used); // ふだんの 1つ（1人ずつ）
  let look = '', title = '';
  const hat = game === 'chase' && FD_NIGHT_PRIZES[star]; // ★4の 初めての クリア（消えた・売った 時は、また もらえる。強くない）
  if (hat && !ownsItem(c, hat) && !(c.stash?.items || []).some((e) => e?.id === hat)) { give(hat, 1, 'first'); row.ttl = FD_TITLES[star]; title = `\n称号「${FD_TITLES[star]}」も手に入れた！`; }
  if (game === 'chase' && star > 4 && !(c.vehicles || []).includes(FD_STORM_RIDE)) { (c.vehicles ||= []).push(FD_STORM_RIDE); row.ride = FD_STORM_RIDE; title += `\n乗り物「${VEHICLES[FD_STORM_RIDE].name}」が、仲間になった！`; } // ★5の 初めての クリア
  if (big) {
    give(...P.big.item, 'big');
    const bits = Number(c.quests?.fdLook) || 0, free = FD_LOOKS.map((_, j) => j).filter((j) => !(bits & (1 << j))), other = free.filter((j) => !used.has(FD_LOOKS[j])); // まだ ない 見た目装備を 1つ（家族と なるべく ちがう 物）
    const i = free.length ? world.rng.pick(other.length ? other : free) : -1;
    // もらった 記録が あるのに 持って いない 物（前の 版へ もどした 時に 消えた など）は、もう 一度 わたす。売っても 1つ 440G までで、大きい ごほうびの 時（1日 1回）だけなので 得に ならない
    const kept = (id) => ownsItem(c, id) || (c.stash?.items || []).some((e) => e?.id === id);
    FD_LOOKS.forEach((id, j) => { if (bits & (1 << j) && !kept(id)) give(id, 1); });
    c.quests = { ...(c.quests || {}), fdDay: day, ...(i >= 0 ? { fdLook: bits | (1 << i) } : {}) };
    if (i >= 0) { used.add(FD_LOOKS[i]); addItem(c, FD_LOOKS[i], 1); row.it.push([FD_LOOKS[i], 1, 'big']); look = ITEMS[FD_LOOKS[i]].name; }
    rollBig(world, c, row, P.big.item[1], used); // くじを もう 1つ（はずれなし）
  }
  const told = [`${gold}G`, ...row.it.filter(([id]) => ITEMS[id].name !== look).map(([id, n]) => `${ITEMS[id].name}${n > 1 ? `×${n}` : ''}`), ...(row.egg || []).map((e) => `${eggName(e)}（${eggRarLabel(e)}）${e.box ? '〈卵の預かり所へ送った〉' : ''}`)];
  world.sendSelf(s);
  world.markDirty();
  return { big, look, row, text: `${told.join('・')}を手に入れた！${title}` };
}

// ───── 広間の 扉・鐘・出口の 話（data/story-fd.js）─────
//   一覧は 絵の ある 大きな 札（client/ui/fd-pop.js）。かえす もの: 選んだ ばんごう（やめた・切れた … -1）
async function pick(run, title, rows, last = 'やめる') {
  let at = -1;
  run.init.fdPick = title; // 広間に いる ほかの 家族の 帯に「○○が選んでいます…」（qv-scenes-fd-hall.js。止めずに 見せる だけ）
  try { await run.runSteps([['choice', title, [...rows.map((r) => r.name), last], rows.map((_, i) => [['call', () => { at = i; }]]), null, { kind: 'famdun', rows }]]); } finally { run.init.fdPick = null; }
  return at;
}
// 広間の 扉（i … FD_LIST の 番号）: 前で 押すと ★を 選ぶ。1人の 時・まだの 時は、どう すれば よいかを 短く
FD_HOOKS.door = async (run, i) => {
  const old = oldDoor(run.init.conn, run.init.x - LOBBY_ROOM.x); if (old >= 0) i = old; // 前の 画面の 人
  const w = run.world, s = run.init, note = (t) => run.runSteps([['say', null, t]]); let d = FD_LIST[i]; const two = twinOf(d), door = d?.door || d?.name;
  if (inPrep(w, s)) return undefined; // 職業と 装備を 選んで いる 所
  if (!d?.ready || !FD_GAMES[d.id]) return note('？？？\n（新しい遊びを、準備している所。お楽しみに！）');
  const ps = partyIn(w, s).filter((m) => !m.away);
  const near = () => [s, ...ps.filter((m) => m !== s && w.sessions.has(m.id) && !m.away && m.map === s.map && !inPrep(w, m))].slice(0, FD_MAX);
  const mine = [...runsOf(w).values()].sort((a, b) => (a.prac ? 1 : 0) - (b.prac ? 1 : 0)).find((r) => (r.game === d.id || r.game === two?.id) && fdInside(w, r).some((m) => m !== s && ps.includes(m)));
  if (mine) d = fdOf(mine.game);
  if (mine?.prac) { // 練習中の 家族: いっしょに 練習するか、自分で 始めるか
    const k = await ask(run, `「${d.name}」\n${fdInside(w, mine).map((m) => m.char.name).join('と')}が練習中。\nとちゅうから入る？`, ['練習に入る', 'べつに始める', 'やめる']);
    if (k === 0) (w.fdGo ||= []).push({ list: [s], run: mine, wait: 0 });
    if (k !== 1) return;
  } else if (mine) {
    await run.runSteps([['choice', 'みんなは、もう中にいるよ。\nとちゅうから入る？', ['入る', 'やめる'], [[['call', () => { (w.fdGo ||= []).push({ list: [s], run: mine, wait: 0 }); }]], []]]]);
    return;
  }
  // 1つの 扉に 2つの 遊び（謎解きの扉）: まず どちらかを 選ぶ
  if (two && openStar([...ps, s].map((m) => m.char), FD_LIST[i])) { const l = [FD_LIST[i], two], k = await pick(run, door, l.map((q) => ({ name: q.name, line: q.line, ...picOf(q, 0), star: clearedOf(s.char, q), of: starsOf(q) }))); if (k < 0 || k > 1) return; d = l[k]; }
  // 挑戦（2人から。今までの きまり）か、練習（1人でも。★は その 人たちに 開いて いる 物だけ）か
  const own = openStar([s.char], d), top = openStar(ps.map((m) => m.char), d);
  if (!top && !own) return note(`？？？\n（${needText(d, 1)}）`);
  const why = !top ? `挑戦は、まだできない。\n（${needText(d, 1)}）` : ps.length < 2 ? '挑戦は、家族があと1人いるとできる。\n（鐘を鳴らすと、家族を呼べる）' : near().length < 2 ? `挑戦は、${ps.filter((m) => m !== s).map((m) => m.char.name).join('と')}が\nこの広間に来るとできる。\n（鐘を鳴らすと、家族を呼べる）` : '';
  const kept = why ? FD_GAMES[d.id].saved?.(w, s, 0, false) || [] : []; // 挑戦の 続きは、1人に なっても 遊べる（中で 1人 残った 時と 同じ）
  if (kept.length) {
    const k = await ask(run, `「${d.name}」\n${why}`, ['挑戦の続きから（1人でも）', '練習する（1人でも）', 'やめる']);
    if (k === 1 && own) return practice(run, d, near);
    if (k) return;
    const l = kept.slice(0, 5), j = await pick(run, `${d.name}　続きから`, l.map((r) => ({ name: starMark(r.star), line: r.line, cut: r.cut, ...picOf(d, r.star) })));
    if (l[j]) await goOn(run, d, l[j], false, near);
    return;
  }
  const how = why ? (await ask(run, `「${d.name}」\n${why}`, ['練習する（1人でも）', 'やめる'])) + 1 : await ask(run, `「${d.name}」\n（練習は、${FD_GAMES[d.id].saved ? '★' : '記録'}もごほうびもなし）`, ['挑戦する（2人から）', '練習する（1人でも）', 'やめる']);
  if (how === 1 && own) return practice(run, d, near);
  if (how) return;
  if (d.pick === 'in') { // ★は 中の 画面で 選ぶ
    let go = false; s.fdPick = d.name;
    try { await run.runSteps([['choice', `「${d.name}」\n${near().length}人で中へ入る？\n（遊び方とコースは、中で選べる）`, ['入る', 'やめる'], [[['call', () => { go = true; }]], []]]]); } finally { s.fdPick = null; }
    if (go) (w.fdGo ||= []).push({ list: near(), id: d.id, star: top, wait: 0 });
    return;
  }
  const k = await pick(run, d.name, starRows(d, s, top, false, w));
  if (k >= 0 && k < top) await setOut(run, d, k + 1, false, near);
};
// ★を 選んだ 後。その 人の 続きが あれば「続きから／最初から」（謎解きの扉だけ）
export const KEPT = '謎解きは、ここまで記録した。\n次は、扉から続きを遊べる';
const goNew = (run, d, star, prac, list, fresh = null) => { (run.world.fdGo ||= []).push({ list: list(), id: d.id, star, ...(prac ? { prac: true } : {}), wait: 0, ...(fresh ? { fresh } : {}) }); };
async function setOut(run, d, star, prac, list) {
  const s = run.init, l = FD_GAMES[d.id].saved?.(run.world, s, star, prac) || []; if (!l.length) { goNew(run, d, star, prac, list); return; }
  const top = l.slice(0, 3), k = await pick(run, `${d.name}${prac ? '（練習）' : ''}　${starMark(star)}`, [...top.map((r) => ({ name: '続きから', line: r.line, cut: r.cut, ...picOf(d, star) })), { name: '最初から', line: '前の続きは消える', ...picOf(d, star) }]);
  if (top[k]) { await goOn(run, d, top[k], prac, list); return; }
  if (k === top.length && (await ask(run, '最初から遊ぶ？\n（前の続きは消える）', ['最初から遊ぶ', 'やめる'])) === 0) goNew(run, d, star, prac, list, { who: s.charId, ids: l.map((r) => r.id) }); // 消すのは、本当に 始まって から
}
async function goOn(run, d, rec, prac, list) {
  if (FD_GAMES[d.id].can(run.world, rec.id)) { (run.world.fdGo ||= []).push({ list: list(), id: d.id, star: rec.star, ...(prac ? { prac: true } : {}), save: rec.id, wait: 0 }); return; }
  const text = 'この続きは、作り直しがあって開けない。';
  if (!prac && list().length < 2) { await run.runSteps([['say', null, text]]); return; }
  if ((await ask(run, `${text}\n最初から遊ぶ？`, ['最初から遊ぶ', 'やめる'])) === 0) goNew(run, d, rec.star, prac, list, { who: run.init.charId, ids: [rec.id] });
}
// えらんだ ばんごう（やめた・切れた … さいごの 番号）
async function ask(run, text, labels) {
  let at = labels.length - 1;
  run.init.fdPick = FD_LIST.find((d) => text.includes(d.name))?.name || '家族ダンジョン'; // ほかの 家族の 帯に「○○が選んでいます…」
  try { await run.runSteps([['choice', text, labels, labels.map((_, i) => [['call', () => { at = i; }]])]]); } finally { run.init.fdPick = null; }
  return at;
}
// 練習: 広間に いる 家族も いっしょに するか → ★（レースは 中の 画面で 選ぶ）→ 中へ
async function practice(run, d, near) {
  const w = run.world, s = run.init, n = near().length, many = n > 1 && openStar(near().map((m) => m.char), d) > 0;
  const k = many ? await ask(run, `「${d.name}」の練習\nだれとする？`, ['1人で', `${n}人で`, 'やめる']) : 0;
  if (k > 1) return;
  const who = () => (k ? near() : [s]), top = openStar(who().map((m) => m.char), d);
  const at = d.pick === 'in' ? top - 1 : await pick(run, `${d.name}（練習）`, starRows(d, s, top, true, w));
  if (at >= 0 && at < top) await setOut(run, d, at + 1, true, who);
}
const picOf = (d, star) => ({ art: d.art, ...(MY_KEYS[d.id] ? { mys: [d.id === 'case' ? 'case' : 'esc', star] } : {}) }); // 札の 絵（謎解きの扉は 場所の 絵。client/ui/fd-pop.js）
const starRows = (d, s, top, prac, w, old = new Set((FD_GAMES[d.id].saved?.(w, s, 0, prac) || []).map((r) => r.star))) => d.lv.map((lv, j) => (j < top ? { name: starMark(j + 1), ...picOf(d, j + 1), line: d.lines?.[j] || `めやす　レベル${lv}`, done: clearedOf(s.char, d) > j ? 1 : 0, ...(old.has(j + 1) ? { mid: 1 } : {}), ...(bestOf(s.char, d, j + 1) ? { best: timeText(bestOf(s.char, d, j + 1)) } : {}) } : { name: '？？？', line: needText(d, j + 1), off: 1 }));
// 家族を 呼ぶ 鐘: ほかの 所に いる 家族へ「わいわいの門で 呼んで いるよ」。「行く」で パーティーに 入って、広間へ
FD_HOOKS.bell = async (run) => {
  const w = run.world, s = run.init, L = w.sessions.get(partyOf(w, s)?.leader), p = partyOf(w, s), now = w.now();
  const all = [...w.sessions.values()].filter((m) => m !== s && m.inWorld && m.char && !m.away && m.map !== s.map && (!isFdRunMap(m.map) || m.prac)); // 練習中の 家族も 呼べる（行くと 練習は 終わり）
  let ring = false;
  await run.runSteps(all.length ? [['choice', '鐘を鳴らして、家族を呼ぶ？', ['鳴らす', 'やめる'], [[['call', () => { ring = true; }]], []]]] : [['say', null, '家族を呼ぶ鐘だ。\n（今は、呼べる家族がいないみたい）']]);
  if (!ring) return;
  const room = PARTY_MAX - (p?.members.length || 1), names = [], wait = [];
  let n = 0;
  for (const m of all) {
    if (!w.sessions.has(m.id) || !m.inWorld) continue;
    const inP = p?.members.includes(m.id);
    if (m.fdCall && w.now() - m.fdCall.at < CALL_MS) { wait.push(m.char.name); continue; } // 前の 窓が まだ 残って いる 人へは 送らない（窓が 重ならない）
    if (!inP && (!L || ++n > room)) continue;
    if (inP && !m.prac && stayHere(w, m)) { w.send(m, { t: 'toast', sfx: 'bell', text: `カラーン、コローン…！\n${s.char.name}が、わいわいの門で呼んでいるよ。\nここからは行けない。外へ出てから来てね`, ms: 6000 }); names.push(m.char.name); continue; }
    m.fdCall = { sid: s.id, partyId: p.id, at: now, inP, inv: inP ? null : { sid: L.id, partyId: p.id, at: now } };
    sendBell(w, m, s);
    names.push(m.char.name);
  }
  await run.runSteps([['sfx', 'bell'], ['say', null, `カラーン、コローン…！${names.length ? `\n${names.join('と')}を呼んだ。` : ''}${wait.length ? `\n（${wait.join('と')}は、もう呼んであるよ。返事を待とう）` : ''}`]]);
};
const CALL_MS = 10 * 60 * 1000; // 答えが ない まま、これだけ たったら もう 一度 呼べる
const sendBell = (w, m, from) => w.send(m, { t: 'invite', from: from.char.name, sid: from.id, fd: 1, ...(m.prac ? { note: '行くと、練習はそこで終わるよ' } : m.fdCall.inP && !m.flying && escapeMapOk(MAPS[m.map]) ? { note: backNote(m.map) } : {}) });
// 呼ばれた 人の 通信が 切れて、もどって きた: 鳴らした 人が まだ 広間で 待って いたら、もう 一度 窓を 出す（古い 鐘は 忘れる）
const AGAIN_MS = 5 * 60 * 1000; // 画面が 窓を 出して いる いちばん 長い 時間（client/fd-invite.js の WAIT + OPEN）
export function bellAgain(w, m) {
  const c = m.fdCall, from = c && w.sessions.get(c.sid);
  if (!c) return;
  if (!from?.inWorld || from.map !== FD_LOBBY || w.now() - c.at > AGAIN_MS || (c.inP ? m.partyId !== c.partyId : !c.inv) || (isFdMap(m.map) && !m.prac)) m.fdCall = null;
  else sendBell(w, m, from);
}
// 同じ パーティーの 人が 洞窟などから 来た 時: 元の 場所を おぼえて、門を 出る 時に もどす（よそから 来た 人の soloPos と 同じ 所に しるす。もう ある 時は そのまま）
//   s.fdFrom（保存 しない）: { pos, partyId, solo … soloPos は この 時に しるした 物 }
const START_AGAIN = /^(c10b_blue1|c10b_white|c10c_isles[12]|c10d_stair)/; // これと map.c11c（かげの 台の 階）は、もどると その 階の 入口からに なる 所（つなぎ直した 時と 同じ。world.js の goBack）
export const backNote = (map) => (START_AGAIN.test(map) || MAPS[map]?.c11c ? '帰る時は、この階の入口へもどるよ' : MAPS[map]?.c11aCons || /^c9c_p/.test(map) ? '帰る時は、この近くへもどるよ' : '帰る時は、ここへもどるよ'); // 近く … 星座の 上など、立てない 所に なる ことが ある
function noteFrom(world, s) {
  if (s.flying || !escapeMapOk(MAPS[s.map]) || isFdMap(s.map)) return;
  const lv = MAPS[s.map].layoutVer, pos = { map: s.map, x: s.x, y: s.y, dir: s.dir, ...(lv ? { lv } : {}) }, solo = !s.char.soloPos;
  if (solo) s.char.soloPos = pos;
  s.fdFrom = { pos, partyId: s.partyId, solo };
}
// 門を 出ずに ほかの 所へ 行った（ルーラなど）: 忘れる。パーティーが かわった 時の soloPos は、いつもの きまり（returnHome）に まかせる
function forgetFrom(world, s) {
  const f = s.fdFrom; s.fdFrom = null;
  if (f.solo && f.partyId === s.partyId) { delete s.char.soloPos; world.markDirty(); }
}
// 広間の 出口（world.js の onEnterTile から）: 元の 場所へ もどったら true
export function fdBack(world, s, to) {
  const f = s.map === FD_LOBBY && to.map === FD_OUT.map ? s.fdFrom : null;
  if (!f || f.partyId !== s.partyId) return false;
  s.fdFrom = null;
  if (f.solo) delete s.char.soloPos;
  if (!world.goBack(s, f.pos)) return false;
  world.send(s, { t: 'toast', text: '鐘で呼ばれる前の場所へもどったよ' });
  return true;
}
const stayHere = (world, s) => { const m = MAPS[s.map]; return !!(m?.noEscape || m?.past || noRuraText(m, warpOwner(world, s)?.flags)); }; // きまりは data/warp-kinds.js（羽が 使えない 所・千年前）
// 「行く」を 押した（party の accept の あと。world.js）
export function fdCame(world, s) {
  const c = s.fdCall; s.fdCall = null;
  const t = c && world.sessions.get(c.sid);
  if (!t?.inWorld || t.map !== FD_LOBBY || s.partyId !== c.partyId || world.now() - c.at > CALL_MS || (isFdRunMap(s.map) && !s.prac)) return;
  if (s.busy) { world.send(s, { t: 'toast', text: '今は行けないみたい。あとで、わいわいの門に来てね' }); return; }
  if (s.prac) leaveFd(world, s); // 練習は ここで 終わり
  // ルーラも 糸も 使えない 所（千年前・溶岩から にげて いる 間・ひみつのダンジョン・物語の とちゅうの 所）からは、自分で 出てから（進んだ 分を なくさない）
  //   よその パーティーから 来た 人は ここへ 来る 前に もう リーダーの 所に いる（元の 場所は soloPos で もどる）
  if (stayHere(world, s)) { world.send(s, { t: 'toast', text: 'ここからは行けない。\n外へ出てから、わいわいの門に来てね', ms: 5000 }); return; }
  // 鳴らした 人の 横の、だれも いない 所
  const all = [...world.sessions.values()].filter((m) => m !== s && m.inWorld && m.map === FD_LOBBY), d = t.x > FD_IN.x ? -1 : 1;
  const [ox, oy] = [[1, 0], [2, 0], [1, 1], [2, 1], [3, 0], [3, 1]].find(([a, b]) => !isBlocked(MAPS[FD_LOBBY], Math.floor(t.x + a * d), Math.floor(t.y + b), () => true) && all.every((m) => Math.hypot(m.x - t.x - a * d, m.y - t.y - b) > 0.7)) || [1, 0];
  if (c.inP) noteFrom(world, s); // よそから 来た 人は、もう リーダーの 所に いる（元の 場所は soloPos）
  world.placeSession(s, FD_LOBBY, t.x + ox * d, t.y + oy, 'down', true);
  if (s.map === FD_LOBBY) world.send(t, { t: 'toast', text: `${s.char.name}が来た！` });
  world.broadcastPlayers();
}
// 案内人の 話の あと: 自分の 前の ごほうびを もう 一度（知って いる 画面・もらった 事が ある 人だけ）
FD_HOOKS.guide = async (run) => {
  const w = run.world, s = run.init, me = lastReward(w, s);
  if (me) await run.runSteps([['choice', '前のごほうびを、もう一度見る？', ['見る', 'やめる'], [[['call', () => w.send(s, { t: 'fdPrize', k: 'me', ...me, again: 1 })]], []]]]);
};
// 門を 初めて 見つけた 時の 短い 案内（1人 1回。c.quests.fdSeen）
function noteGate(world, s) {
  if (s.map !== FD_OUT.map || s.busy || s.flying || s.char.quests?.fdSeen || Math.hypot(s.x - FD_OUT.x, s.y - FD_OUT.y) > 7) return;
  s.char.quests = { ...(s.char.quests || {}), fdSeen: 1 };
  world.send(s, { t: 'toast', text: `「${FD_GATE_NAME}」を見つけた！\n家族で遊べる、楽しい門だよ`, ms: 6000, sfx: 'quest' });
  world.markDirty();
}
FD_HOOKS.out = async (run) => {
  const w = run.world, s = run.init;
  if (!isFdRunMap(s.map)) return;
  const r = fdRunOf(w, s);
  if (r?.hall) { s.fdOut = { text: r.hall.got.has(s.charId) ? 'また遊ぼう！' : '' }; return; }
  await run.runSteps([['choice', `広間へ帰る？${othersIn(w, s)}`, ['まだ遊ぶ', '帰る'], [[['call', () => { if (r) FD_GAMES[r.game].join(w, r, s); }]], [['call', () => { s.fdOut = { text: '' }; }]]]]]);
};
