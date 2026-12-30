// 家族と 一緒の 冒険: リーダーより ずっと レベルが 高い 人は、リーダーの レベルの 1.2倍（切り捨て）までの 強さで 冒険する（強すぎて つまらなく ならない ように）
//   ・上限 いかの 人は そのまま（上がる 人は いない）
//   ・下げるのは レベルだけ。装備・技・呪文・職業の ボーナス・種は そのまま（育てて きた 分は 強くて よい）
//   ・レベル・経験値・覚えた 技・セーブは 書きかえない。戦う 時の レベル（fightLevel）だけを 低く 見る
//   ・しるしは Symbol の 名前（CAP）: JSON に 出ない（セーブ・引っこしコード・バックアップに ぜったい 残らない）。
//     { ...char } の 写しには ついて 来る（装備を くらべる 画面も 同じ 数に なる）
//   ・「今の 強さ」を 出す 所は みんな fightLevel を 使う（stats.js の computeStats・battle.js の allyFromCharacter・平均レベルで 敵を 合わせる 所）
//   ・つける・はずす のは world/level-cap.js（HP・MP を 割合で 合わせる）。画面は 送られた lvCap から withCap で つける
// 何も import しない（どこからでも 使える ように）
export const CAP = Symbol('levelCap');

// リーダーの レベルの 何パーセントまでか（整数で 計算する: 小数の 1.2 を かけると、ちょうどの 数で 1 小さく なる ことが ある）
export const CAP_PERCENT = 120;
// リーダーの レベル → 上限（50 → 60・51 → 61）
export const capFor = (leaderLv) => Math.max(1, Math.floor(((leaderLv || 1) * CAP_PERCENT) / 100));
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
// レベルの 見え方: 「Lv20（155）」。x … { level, lvCap } か、しるしの ついた キャラ
export const shownCap = (x) => (x?.lvCap > 0 && x.level > x.lvCap ? x.lvCap : capOf(x));
export const lvText = (x) => (shownCap(x) ? `Lv${shownCap(x)}（${x.level}）` : `Lv${x.level}`);
// 名前の 後ろの かっこ（「ガルド（戦士 Lv44）」）。中に かっこが ある 時は「ガルド　戦士 Lv20（44）」
export const nameWith = (name, text) => (text.includes('（') ? `${name}　${text}` : `${name}（${text}）`);
