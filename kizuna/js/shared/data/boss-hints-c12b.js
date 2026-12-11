// 第4部 第1章 第2幕「大うずの帯」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 7-3）
// C12B_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ここで mergeBossHints を よぶ（encounters-c12b.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=e633d6df49b5';
import { C12B_BATTLE_B as C12B_BATTLE } from '../maps/c12b-flags.js?v=e633d6df49b5';

export const C12B_HINT_WHO = 'ノクト';
export const C12B_BOSS_HINTS = {
  [C12B_BATTLE.eels]: [
    'あのうつぼ2ひき、いつも一緒だな。1ぴきだけ倒すと、どうなる？',
    '1ぴきだけ先に倒すと、残った方がおこって、強くなるぞ。',
    '2ひきを同じくらいに減らせ。全体の技で、一緒に倒すと楽だ。',
  ],
  [C12B_BATTLE.uzura]: [
    'あの魔女、胸の貝の首飾りが、あやしいな。',
    '声をうばわれたら、首飾りをねらえ。こわせば、声がもどるぞ。',
    '首飾りは、またつけ直される。声をうばわれたら、すぐこわせ。',
  ],
};

mergeBossHints(C12B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12B_BOSS_HINTS).map((id) => [id, C12B_HINT_WHO])) });
