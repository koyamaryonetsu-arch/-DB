// 家族ダンジョンの ごほうびの 見せ方（3つの 扉とも 同じ。中身・量・決まりは family-dungeon.js の fdPrize。ここは 知らせるだけ）
//   ・宝箱を 開けた（出る 前に わたした）時: 本人へ 大きな 窓（k: 'me'）・いっしょの 家族へ 小さな 札（k: 'one'）
//   ・みんなが 開け終わったら: 「今回のごほうび」の 1枚（k: 'all'）を、入って いた 全員へ（先に 広間へ 出た 人・よそへ 行った 人にも）。まだの 人が いる まま 長く たったら、開けた 人へ 先に 1回
//   ・切れて いた 人には、もどった 時に もう 一度（見て 閉じると 画面から 'fdSeen' が 来る）。広間の ポルカからも 見直せる
//   ・知らない（前の 版の）画面には 送らない … 本人への 文（toast）は 今まで どおり。練習は 何も 出さない
//   run.rw: charId → 1人分 { g お金, bg 大きい分の お金, it: [[id, 数, 印]], ttl 称号, ride 乗り物 } ・ 印 … '' ふだん / 'big' 今日の 大きいごほうび / 'first' 初めての クリア
import { fdOf, isFdRunMap, starMark, timeText } from '../data/family-dungeon.js';

const AFTER = 1800; // さいごの 人が 開けてから、1枚を 出す まで（自分の 窓を 見る 間）
const LONG = 45000; // まだの 人が いても、さいしょの 宝箱から これだけ たったら 先に 出す
const knows = (s) => !!s?.conn?.fdz;
// 人（名前と 今の 姿）を おぼえる。look … equipLook
export function notePeople(run, list, look) { const w = (run.who ||= new Map()); for (const s of list) w.set(s.charId, { n: s.char.name, look: s.char.look, job: s.char.job, eq: look(s.char) }); }
const others = (world, run) => [...world.sessions.values()].filter((s) => s.inWorld && s.char && (run.who?.has(s.charId) || run.ids.has(s.charId)));
const wait = (world, id, o) => { const all = (world.fdWait ||= new Map()); all.set(id, { ...(all.get(id) || {}), ...o }); };

// 1人が 手に 入れた。r … fdPrize の 返す 物。返す: 本人の 画面が 大きな 窓を 出せるか（出せない 時は 呼んだ 所が 文で 知らせる）
export function noteReward(world, run, s, r, look) {
  if (run.prac || s.prac || !r.row) return false;
  notePeople(run, [s], look);
  (run.rw ||= new Map()).set(s.charId, r.row);
  run.rwAt = 0; run.rwDone = false;
  const row = rowOf(run, s.charId), id = `${run.id}:${s.charId}`;
  wait(world, s.charId, { me: { id, row }, all: null });
  for (const m of others(world, run)) if (knows(m)) world.send(m, m === s ? { t: 'fdPrize', k: 'me', id, row } : { t: 'fdPrize', k: 'one', row });
  return knows(s);
}
function rowOf(run, id) {
  const p = run.who.get(id), r = run.rw?.get(id), b = run.hall?.best?.[id];
  return { c: id, ...p, ...(r || { no: 1 }), ...(run.first?.has(id) ? { f: 1 } : {}), ...(b?.[1] || run.rec?.has(id) ? { rec: b?.[0] ? timeText(b[0]) : '' } : {}) };
}
const sheet = (run, part) => ({ id: run.id, name: fdOf(run.game).name, star: starMark(run.hall ? run.star : run.rwStar), time: run.hall ? timeText(Math.max(0, Math.round(run.hall.ms / 1000))) : '', rows: [...run.who.keys()].map((id) => rowOf(run, id)), ...(part ? { part: 1 } : {}) });
function sendSheet(world, run, part = false) {
  const all = sheet(run, part);
  for (const id of run.who.keys()) if (!part || run.rw.has(id)) { (world.fdLast ||= new Map()).set(id, all); wait(world, id, { all }); }
  for (const s of others(world, run)) if (knows(s) && (!part || run.rw.has(s.charId))) world.send(s, { t: 'fdPrize', k: 'all', all });
}
// 見回り（tickFd から）。inn … いま 中に いる 人
export function tickRewards(world, run, inn, dt) {
  if (!run.rw?.size || run.rwDone) return;
  const l = inn.filter((s) => !s.away && isFdRunMap(s.map)), left = run.hall ? l.filter((s) => !run.hall.got.has(s.charId)).length : l.length;
  run.rwLong = (run.rwLong || 0) + dt;
  if (left) { run.rwAt = 0; if (run.hall && !run.rwPart && run.rwLong > LONG) { run.rwPart = true; sendSheet(world, run, true); } return; }
  if ((run.rwAt = (run.rwAt || 0) + dt) > AFTER) endRewards(world, run);
}
export function endRewards(world, run) { if (run.rw?.size && !run.rwDone) { run.rwDone = true; sendSheet(world, run); } }
// 切れて もどった・始め直した 人: まだ 見て いない 物（1枚が あれば それだけ）
export function rewardsAgain(world, s) {
  const w = world.fdWait?.get(s.charId);
  if (!w || !knows(s)) return;
  world.send(s, w.all ? { t: 'fdPrize', k: 'all', all: w.all } : { t: 'fdPrize', k: 'me', ...w.me });
}
export function rewardsSeen(world, s, msg) {
  const w = world.fdWait?.get(s.charId);
  if (w && (msg.k === 'all' ? w.all?.id === msg.id && !w.all.part : !w.all && w.me?.id === msg.id)) world.fdWait.delete(s.charId);
}
export const lastSheet = (world, s) => (knows(s) && world.fdLast?.get(s.charId)) || null;
