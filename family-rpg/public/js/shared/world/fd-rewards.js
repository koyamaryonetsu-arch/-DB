// 家族ダンジョンの ごほうびの 見せ方（3つの 扉とも 同じ。中身・量・決まりは family-dungeon.js の fdPrize と fd-loot.js。ここは 知らせるだけ）
//   ・宝箱を 開けた（出る 前に わたした）時: 本人へ だけ、大きな 窓（k: 'me'）。だれが 何を もらったかは 家族へ 送らない（1人ずつ 別の くじ）
//   ・切れて いた 人には、もどった 時に もう 一度（見て 閉じると 画面から 'fdSeen' が 来る）。広間の ポルカからも、自分の 分を 見直せる
//   ・知らない（前の 版の）画面には 送らない … 本人への 文（toast）。前の 窓（fdz: 1）は 卵を 知らないので、これも 文。練習は 何も 出さない
//   row: { c 自分の charId, look・job・eq 乗り物に 乗る 姿, g お金, bg 大きい分の お金, it: [[id, 数, 印, 'g' … ガチャガチャの 品]], egg: [{ id, theme, rar, mark, box }], ttl 称号, ride 乗り物, f 初めての クリア, rec 新記録 }
//     印 … '' ふだん / 'big' 今日の 大きいごほうび / 'first' 初めての クリア
import { fdOf, starMark, timeText } from '../data/family-dungeon.js';
import { worn } from '../worn.js'; // 出発の 前に 選んだ 職業

export const FDZ = 2; // 今の 窓（client/net.js の hello の fdz）
const knows = (s) => s?.conn?.fdz >= FDZ;

// 1人が 手に 入れた。r … fdPrize の 返す 物・look … equipLook。返す: 本人の 画面が 窓を 出せるか（出せない 時は 呼んだ 所が 文で 知らせる）
export function noteReward(world, run, s, r, look) {
  if (run.prac || s.prac || !r.row) return false;
  const id = s.charId, c = s.char, b = run.hall?.best?.[id], sec = Math.max(0, Math.round((run.hall ? run.hall.ms : run.rwMs || 0) / 1000)), time = sec ? timeText(sec) : '';
  const me = {
    id: `${run.id}:${id}`, name: fdOf(run.game).name, star: (run.hall ? run.hall.vs : run.rwVs) ? '対戦' : starMark(run.hall ? run.star : run.rwStar), time,
    row: { c: id, look: c.look, job: worn(c).job, eq: look(c), ...r.row, ...(run.first?.has(id) ? { f: 1 } : {}), ...(b?.[1] || run.rec?.has(id) ? { rec: b?.[0] ? timeText(b[0]) : time } : {}) },
  };
  (world.fdLast ||= new Map()).set(id, me);
  (world.fdWait ||= new Map()).set(id, me);
  if (!knows(s)) return false;
  world.send(s, { t: 'fdPrize', k: 'me', ...me });
  return true;
}
// 切れて もどった・始め直した 人: まだ 見て いない 物
export function rewardsAgain(world, s) {
  const me = world.fdWait?.get(s.charId);
  if (me && knows(s)) world.send(s, { t: 'fdPrize', k: 'me', ...me });
}
export function rewardsSeen(world, s, msg) { if (world.fdWait?.get(s.charId)?.id === msg.id) world.fdWait.delete(s.charId); }
// ポルカから 見直す（自分の 前の 分）
export const lastReward = (world, s) => (knows(s) && world.fdLast?.get(s.charId)) || null;
