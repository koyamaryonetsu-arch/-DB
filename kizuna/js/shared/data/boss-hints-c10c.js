// 第3部 第2章 第3幕「紫と、うばわれた音」の ボスに 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part3-c10c.md の 15-3）
// C10C_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ
//   ここで mergeBossHints を よぶ（encounters-c10c.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=550ea6e09233';
import { C10C_BATTLE_B as C10C_BATTLE } from '../maps/c10c-flags.js?v=550ea6e09233';

export const C10C_HINT_WHO = 'ノクト';
// 第110回 M班: しくみを へらした 形に 合わせた（「〜しないと 勝てない」を 言わない。docs/plan-r110-power.md の 4）
export const C10C_BOSS_HINTS = {
  [C10C_BATTLE.colonel]: [
    '光った石に、雷が落ちるぞ。',
    '光った石にいる者は「防御」でそなえろ。',
    'だれもいない石に雷が落ちたら、あいつは休む。たたみかけろ。',
  ],
  [C10C_BATTLE.algol]: [
    'あいつ、こっちの強くなる技を、消してくるぞ。',
    'あいつが音をかざしたら、みんなで「防御」だ。',
    'スピカの星のうたで、音を止められる。止めたら、たたみかけろ。',
  ],
};

mergeBossHints(C10C_BOSS_HINTS, { who: { [C10C_BATTLE.colonel]: C10C_HINT_WHO, [C10C_BATTLE.algol]: C10C_HINT_WHO } });
