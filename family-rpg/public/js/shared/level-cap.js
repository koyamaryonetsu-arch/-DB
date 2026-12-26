// 家族と 一緒の 冒険: レベル差が 大きい 時は、リーダーの レベルの 1.5倍までの 強さで 冒険する（強すぎて つまらなく ならない ように）
//   ・レベル・経験値・覚えた 技・セーブは 書きかえない。戦う 時の レベル（fightLevel）だけを 低く 見る
//   ・しるしは Symbol の 名前（CAP）: JSON に 出ない（セーブ・引っこしコード・バックアップに ぜったい 残らない）。
//     { ...char } の 写しには ついて 来る（装備を くらべる 画面も 同じ 数に なる）
//   ・「今の 強さ」を 出す 所は みんな fightLevel を 使う（stats.js の computeStats・battle.js の allyFromCharacter・平均レベルで 敵を 合わせる 所）
//   ・つける・はずす のは world/level-cap.js（HP・MP を 割合で 合わせる）。画面は 送られた lvCap から withCap で つける
// 何も import しない（どこからでも 使える ように）
export const CAP = Symbol('levelCap');
export const CAP_RATE = 1.5;

// リーダーの レベル → 上限
export const capFor = (leaderLv) => Math.ceil(Math.max(1, leaderLv || 1) * CAP_RATE);
// 今 上限が 効いて いれば その レベル（なければ 0）
export const capOf = (ch) => (ch && ch[CAP] > 0 && ch.level > ch[CAP] ? ch[CAP] : 0);
// 戦う 時の レベル（強さの 計算は これで）
export const fightLevel = (ch) => capOf(ch) || ch?.level;
// 本当の レベルの 強さで 計算する ための 写し
export const uncapped = (ch) => (ch?.[CAP] ? { ...ch, [CAP]: 0 } : ch);

// 画面: 送られた 上限を つける（char は 送られた 物。lv が なければ はずす）
export function withCap(ch, lv) {
  if (!ch) return ch;
  if (lv > 0) ch[CAP] = lv;
  else if (ch[CAP]) delete ch[CAP];
  return ch;
}
// レベルの 見え方: 「Lv30（本当は155）」。x … { level, lvCap } か、しるしの ついた キャラ
export const shownCap = (x) => (x?.lvCap > 0 && x.level > x.lvCap ? x.lvCap : capOf(x));
export const lvText = (x) => (shownCap(x) ? `Lv${shownCap(x)}（本当は${x.level}）` : `Lv${x.level}`);
// かっこの 中で 使う 形: 「（賢者 Lv30・本当は155）」
export const lvIn = (x) => (shownCap(x) ? `Lv${shownCap(x)}・本当は${x.level}` : `Lv${x.level}`);
