// 第4部 第2章 第1幕「食べ物の国」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 11-3）
// C13A_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ここで mergeBossHints を よぶ（encounters-c13a.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=fe13f94bb44c';
import { C13A_BATTLE_B as C13A_BATTLE } from '../maps/c13a-flags.js?v=fe13f94bb44c';

export const C13A_HINT_WHO = 'ノクト';
export const C13A_BOSS_HINTS = {
  [C13A_BATTLE.snack]: [
    'あの3びき、パンを食べると、元気になってしまうな。',
    'パンの山に手を伸ばしたら、その子をねらえ。',
    '手を伸ばした子に攻撃を当てれば、食べるのを止められる。',
  ],
  [C13A_BATTLE.grincho]: [
    'あいつ、ごちそうの山を、投げつけてくるな。',
    'ごちそうを抱えあげたら、すぐに身を守るんだ。',
    '抱えあげた間に、防御か守りの技を使えば、大きくへらせる。',
  ],
};

mergeBossHints(C13A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13A_BOSS_HINTS).map((id) => [id, C13A_HINT_WHO])) });
