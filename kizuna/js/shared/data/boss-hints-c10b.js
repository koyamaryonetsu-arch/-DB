// 第3部 第2章 第2幕「青と白」の 中ボスに 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part3-c10b.md の 14-3）
// C10B_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ
//   ここで mergeBossHints を よぶ（encounters-c10b.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=2c05a166649e';
import { C10B_BATTLE_B as C10B_BATTLE } from '../maps/c10b-flags.js?v=2c05a166649e';

export const C10B_HINT_WHO = 'ノクト';
// 第110回 M班: しくみを へらした 形に 合わせた（「〜しないと 勝てない」を 言わない。docs/plan-r110-power.md の 4）
export const C10B_BOSS_HINTS = {
  [C10B_BATTLE.blue]: [
    '砂のステッキと、しっぽに気をつけろ。',
    '回復をわすれずに、強いわざで、たたみかけろ。',
    '1人で行くな。仲間もつれて来い。',
  ],
  [C10B_BATTLE.white]: [
    '3人いるが、本物は1人だ。光っているのが、本物だ。',
    '光っているやつを、ねらえ。にせものは、すりぬけるぞ。',
    'ぬすむの前触れで、ねらわれたら「防御」だ。',
  ],
};

mergeBossHints(C10B_BOSS_HINTS, { who: { [C10B_BATTLE.blue]: C10B_HINT_WHO, [C10B_BATTLE.white]: C10B_HINT_WHO } });
