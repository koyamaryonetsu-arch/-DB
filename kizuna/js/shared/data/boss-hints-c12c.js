// 第4部 第1章 第3幕「水をためる国」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 8-3）
// C12C_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ここで mergeBossHints を よぶ（encounters-c12c.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=4c2bd1337371';
import { C12C_BATTLE_B as C12C_BATTLE } from '../maps/c12c-flags.js?v=4c2bd1337371';

export const C12C_HINT_WHO = 'ノクト';
export const C12C_BOSS_HINTS = {
  [C12C_BATTLE.bubble]: [
    'あのロボ、大きく息を吸い込んだら、あわが来るぞ。',
    'あわに包まれた仲間は、動けない。あわをこわしてやれ。',
    'あわは、ほかの仲間が攻撃すれば、すぐわれる。助け合え。',
  ],
  [C12C_BATTLE.waidam]: [
    'あのマシン、ボディの色が変わるな。何か意味がありそうだ。',
    '色が変わった時の文を、よく読め。弱点が、書いてあるぞ。',
    '赤には水、青には雷、黄には氷だ。弱点をつけば、大きく減る。',
  ],
};

mergeBossHints(C12C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12C_BOSS_HINTS).map((id) => [id, C12C_HINT_WHO])) });
