// 第4部 第2章 第2幕「明かりの国」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 12-3）
// C13B_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ボスの 3回目は 朝日のかけらの うわさに ふれる（先回りクエスト。なくても 勝てる）
//   ここで mergeBossHints を よぶ（encounters-c13b.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=e46b1f818ade';
import { C13B_BATTLE_B as C13B_BATTLE } from '../maps/c13b-flags.js?v=e46b1f818ade';

export const C13B_HINT_WHO = 'ノクト';
export const C13B_BOSS_HINTS = {
  [C13B_BATTLE.franken]: [
    'あの大男、雷をためると、すごい一撃をうってくるな。',
    'ボルトに雷が落ちたら、雷の技を当ててみろ。',
    'ためている間に雷を当てれば、ためすぎて、しびれてしまうぞ。',
  ],
  [C13B_BATTLE.dracul]: [
    'あの伯爵、こうもりに化けると、攻撃が届かないな。',
    'こうもりは、1ぴきずつでは、倒れない。全体攻撃で、まとめてだ。',
    '朝日のかけらが、東の崖にあるらしい。こうもりの時に、使ってみろ。',
  ],
};

mergeBossHints(C13B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13B_BOSS_HINTS).map((id) => [id, C13B_HINT_WHO])) });
