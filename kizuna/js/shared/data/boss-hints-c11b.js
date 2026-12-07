// 第3部 第3章 第2幕「月の都と、名前のランプ」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part3-c11b.md の 18-4）
// C11B_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   中ボス（ランプの番人）は 2だん・幕の ボス（月のむかえ オボロ）は 3だん（文は 設計 18-4 の まま）
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ
//   ここで mergeBossHints を よぶ（encounters-c11b.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=000846806017';
import { C11B_BATTLE_B as C11B_BATTLE } from '../maps/c11b-flags.js?v=000846806017';

export const C11B_HINT_WHO = 'ノクト';
export const C11B_BOSS_HINTS = {
  // 第110回 M班: しくみを へらした 形に 合わせた（docs/plan-r110-power.md の 4）
  [C11B_BATTLE.keeper]: [
    'ランプの明かりがかわる時に、光の波が来るぞ。',
    'ランプがちらちらしたら、みんなで「防御」だ。そのあと、回復しろ。',
  ],
  [C11B_BATTLE.oboro]: [
    'オボロの衣で、スピカの思い出が、消えていくぞ。',
    '「よびかける」で、スピカの名前をよべ。衣がはれて、こうげきがよく通る。',
    '天人は、オボロを回復する。先にたおしておくと、楽になるぞ。',
  ],
};

mergeBossHints(C11B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C11B_BOSS_HINTS).map((id) => [id, C11B_HINT_WHO])) });
