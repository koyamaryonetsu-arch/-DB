// 第4部 第1章 第1幕「流れついた手紙」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 6-3）
// C12A_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   中ボス（ポケット団）・幕の ボス（ポケット団と 大ダコ）は 3だん・森の 長老は 1だん
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ここで mergeBossHints を よぶ（encounters-c12a.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=9d84e321cc0a';
import { C12A_BATTLE_B as C12A_BATTLE } from '../maps/c12a-flags.js?v=9d84e321cc0a';

export const C12A_HINT_WHO = 'ノクト';
export const C12A_BOSS_HINTS = {
  // 森の 長老（軽い 戦い。1だんだけ）
  [C12A_BATTLE.elder]: [
    '長老が森の声を聞いたら、守りが上がる。回復して、じっくり押し返せ。',
  ],
  [C12A_BATTLE.pocket]: [
    'あの3人、名乗りを始めると、2人の守りが固くなるぞ。',
    '名乗りの間は、ねこのニャンジをねらえ。回復も、その間にしておけ。',
    '名乗りが終わったら、ムーサとコージに一斉に攻撃だ。全体の技も、よく効く。',
  ],
  [C12A_BATTLE.octopus]: [
    'あの大ダコ、足が多いな。足から先に、減らしてみたらどうだ。',
    '足を1本倒すごとに、大ダコの攻撃が弱くなるぞ。',
    '全体の技で、足をまとめて倒せ。すみが来たら、回復を忘れるな。',
  ],
};

mergeBossHints(C12A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12A_BOSS_HINTS).map((id) => [id, C12A_HINT_WHO])) });
