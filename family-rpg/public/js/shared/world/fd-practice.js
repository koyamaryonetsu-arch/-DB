// 家族ダンジョンの 練習（1人でも できる。ごほうび なし・記録 なし）。run.prac … 練習の 冒険 / s.prac … 今 練習して いる 人（どちらも 保存 しない）
//   ・強さ・ルールは 本番と 同じ。本物の キャラの まま 遊んで、「ふえない・へらない」を ここと 出口の 所で 守る:
//     HP・MP・毒 … 入る 前の 数を 取って おき、出る 時に もどす。とちゅうの セーブにも 前の 数を 書く（level-cap.js の holdPools / realChar）
//     道具・お金 … 本物は へらさない。使った 分は s.prac.used・gold に 数えて、持って いる 数まで（画面の 数は viewOf）
//     戦いの 終わり … finishBattle の 代わりに finishPrac（battles.js）。経験値・お金・品・図鑑・技の 記録に 何も 書かない
//     ★・タイム・宝箱 … family-dungeon.js の endFd・takeAndLeave・fdPrize と race.js の end が、run.prac で 止める
import { holdPools, freePools } from './level-cap.js';
import { itemCount } from '../stats.js';

export function startPrac(world, s) {
  if (s.prac) return;
  holdPools(s.char);
  s.prac = { char: s.char, used: {}, gold: 0 };
}
export function endPrac(world, s) {
  const p = s.prac;
  if (!p) return;
  s.prac = null;
  freePools(p.char);
  world.markDirty();
  if (s.inWorld) world.sendSelf(s);
}
// 使える 数・使った（本物の 数は そのまま）
export const leftOf = (s, id) => (s.prac ? Math.max(0, itemCount(s.char, id) - (s.prac.used[id] || 0)) : itemCount(s.char, id));
export function useUp(s, id) { if (leftOf(s, id) < 1) return false; s.prac.used[id] = (s.prac.used[id] || 0) + 1; return true; }
export const goldOf = (s) => Math.max(0, (s.char.gold || 0) + (s.prac?.gold || 0));
// 画面に 送る キャラ（使った 分を へらして 見せる）
export function viewOf(s) {
  const c = s.char, p = s.prac;
  if (!p || (!p.gold && !Object.keys(p.used).length)) return c;
  return { ...c, gold: goldOf(s), items: (c.items || []).map((e) => (p.used[e.id] ? { ...e, n: e.n - p.used[e.id] } : e)).filter((e) => e.n > 0) };
}
