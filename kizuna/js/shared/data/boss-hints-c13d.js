// 第4部 第2章 第4幕「四つの王の約束」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 14-3）
// C13D_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ここで mergeBossHints を よぶ（encounters-c13d.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=b5ffe0e7bff6';
import { C13D_BATTLE_B as C13D_BATTLE } from '../maps/c13d-flags.js?v=b5ffe0e7bff6';

export const C13D_HINT_WHO = 'ノクト';
export const C13D_BOSS_HINTS = {
  [C13D_BATTLE.pocket]: [
    'あの3人、4つの国の道具を、出してから使うな。',
    '道具を出したやつを、すぐにねらってみろ。',
    '道具を持っている間に、そいつをたくさんへらせば、落とすぞ。',
  ],
  [C13D_BATTLE.shadow]: [
    'あの影、しるしをうばうと、どんどん強くなるな。',
    '手を伸ばしている間に、みんなで攻撃を集めてみろ。',
    'たくさん当てれば、うばわれたしるしも、取り戻せるぞ。',
  ],
};

mergeBossHints(C13D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13D_BOSS_HINTS).map((id) => [id, C13D_HINT_WHO])) });
