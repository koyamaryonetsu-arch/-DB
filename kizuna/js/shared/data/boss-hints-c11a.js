// 第3部 第3章 第1幕「星の船と、星座の島」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part3-c11a.md の 17-4）
// C11A_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   中ボス（星座のけもの）は 2だん・幕の ボス（いかり船長）は 3だん
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ
//   ここで mergeBossHints を よぶ（encounters-c11a.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=8aec37d62db4';
import { C11A_BATTLE_B as C11A_BATTLE } from '../maps/c11a-flags.js?v=8aec37d62db4';

export const C11A_HINT_WHO = 'ノクト';
export const C11A_BOSS_HINTS = {
  // 第110回 M班: しくみを へらした 形に 合わせた（「〜しないと 勝てない」を 言わない。docs/plan-r110-power.md の 4）
  [C11A_BATTLE.beast]: [
    '3つの星は、ちがうわざを使うぞ。むねの星は、仲間の星をなおす。',
    'あたまがうなったら、ねらわれた人は「防御」だ。回復も、わすれるな。',
  ],
  [C11A_BATTLE.pirate]: [
    'あの時計は、船長に投げ返せるぞ。持っていても、少しかまれるだけだ。',
    '「時計を投げる」で返して、0の時に船長が持っていれば、サメが船長をかむ。',
    '船長が目を回したら、いっせいにこうげきだ。いかりが来たら「防御」しろ。',
  ],
};

mergeBossHints(C11A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C11A_BOSS_HINTS).map((id) => [id, C11A_HINT_WHO])) });
