// 家族ダンジョンの 練習（1人でも できる。ごほうび なし・記録 なし）。run.prac … 練習の 冒険 / s.prac … 今 練習して いる 人（どちらも 保存 しない）
//   ・強さ・ルールは 本番と 同じ。本物の キャラの まま 遊んで、「ふえない・へらない」を ここと 出口の 所で 守る:
//     HP・MP・毒 … 入る 前の 数を 取って おき、出る 時に もどす。とちゅうの セーブにも 前の 数を 書く（level-cap.js の holdPools / realChar）
//     道具・お金 … 本物は へらさない。使った 分は s.prac.used・gold に 数えて、持って いる 数まで（画面の 数は viewOf）
//     戦いの 終わり … finishBattle の 代わりに finishPrac（battles.js）。経験値・お金・品・図鑑・技の 記録に 何も 書かない
//     本番の 戦い … 入る 前に、必ず 練習を 終える（quitPrac。battles.js の joinBattle と makeBattle の 2か所）。印が ついた まま 本番に ならない
//     店・交換・道具を ふやす へらす メニュー … 練習中は できない（pracMenuNo。できる 物の 表に ない 物は 全部 ことわる）
//     ★・タイム・宝箱 … family-dungeon.js の endFd・takeAndLeave・fdPrize と race.js の end が、run.prac で 止める
import { holdPools, freePools } from './level-cap.js';
import { itemCount, computeStats } from '../stats.js';
import { ITEMS } from '../data/items.js';
import { ABILITIES } from '../data/abilities.js';
import { SCREEN_FREE } from './fd-practice-ok.js';
import { worn } from '../worn.js';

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
  const st = computeStats(p.char); // 練習中に 装備を かえて、最大が 下がった 時
  p.char.hp = Math.min(p.char.hp, st.maxHp); p.char.mp = Math.min(p.char.mp, st.maxMp);
  world.markDirty();
  if (s.inWorld) world.sendSelf(s);
}
// 練習を やめて 広間へ（本番の 戦いに 入る 前）。leave … family-dungeon.js の leaveFd（読みこみの じゅんで 輪に ならない ように、あとから もらう）
let leave = null;
export function setLeave(fn) { leave = fn; }
export function quitPrac(world, s) {
  if (!s?.prac) return false;
  leave?.(world, s);
  endPrac(world, s); // 念の ため（広間へ うつれなかった 時も、印は のこさない）
  return true;
}
// 練習の 部屋を、広間への 道 ではない 所から 出た（呼ばれて 飛んだ・空へ 乗った など）: 冒険の 名ぼからも 消す（つぎに 入った 時、部屋の 外で 練習の 印が つかない ように）。本番も 同じ（名ぼに 残った まま、ほかの 組の 部屋に 立たない ように。また 入る 時は 扉から）
export function dropFromRun(world, s) { for (const r of world.fdRuns?.values() || []) r.ids.delete(s.charId); }
// メニュー・店などの 道: 練習中に できない 物なら その 文。できる 物は ''
const HEAL = new Set(['heal', 'mpHeal', 'cure', 'revive', 'multi']);
const healOnly = (e) => HEAL.has(e?.type) && (e.parts || []).every(healOnly); // 育つ 効き目（種）が まざった 木の実は だめ
const NO = '練習中はできない。\n（広間へ出るとできる）';
export function pracMenuNo(s, msg) {
  if (!s.prac) return '';
  if (msg.action === 'useItem') { const e = ITEMS[msg.id]?.effect; return healOnly(e) || e?.type === 'exit' ? '' : NO; }
  if (msg.action === 'cast') { const e = ABILITIES[msg.id]?.effect; return healOnly(e) || e?.type === 'exit' ? '' : NO; }
  return SCREEN_FREE.has(msg.action) ? '' : NO;
}
// 使える 数・使った（本物の 数は そのまま）
export const leftOf = (s, id) => (s.prac ? Math.max(0, itemCount(s.char, id) - (s.prac.used[id] || 0)) : itemCount(s.char, id));
export function useUp(s, id) { if (leftOf(s, id) < 1) return false; s.prac.used[id] = (s.prac.used[id] || 0) + 1; return true; }
export const goldOf = (s) => Math.max(0, (s.char.gold || 0) + (s.prac?.gold || 0));
// 画面に 送る キャラ（使った 分を へらして 見せる。家族ダンジョンで 選んだ 職業と 装備も 重ねる … worn.js）
export function viewOf(s) {
  const c = worn(s.char), p = s.prac;
  if (!p || (!p.gold && !Object.keys(p.used).length)) return c;
  return { ...c, gold: goldOf(s), items: (c.items || []).map((e) => (p.used[e.id] ? { ...e, n: e.n - p.used[e.id] } : e)).filter((e) => e.n > 0) };
}
