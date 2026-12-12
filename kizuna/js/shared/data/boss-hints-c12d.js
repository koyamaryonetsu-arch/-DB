// 第4部 第1章 第4幕「みなもとの約束」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 9-3）
// C12D_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ここで mergeBossHints を よぶ（encounters-c12d.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=9d84e321cc0a';
import { C12D_BATTLE_B as C12D_BATTLE } from '../maps/c12d-flags.js?v=9d84e321cc0a';

export const C12D_HINT_WHO = 'ノクト';
export const C12D_BOSS_HINTS = {
  [C12D_BATTLE.pocket]: [
    'あの3人、ロボの中に、かくれているな。',
    'ロボに乗っている間は、中の3人に攻撃が届かない。',
    'まずロボをこわせ。出てきた3人は、1人ずつねらえ。',
  ],
  [C12D_BATTLE.gabryu]: [
    'あの竜、湖の水を飲むと、元気になってしまうな。',
    '湖に口を近づけたら、その間に、みんなで攻撃を集めろ。',
    '前触れの間に、たくさん当てれば、飲むのを止められる。',
  ],
};

mergeBossHints(C12D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12D_BOSS_HINTS).map((id) => [id, C12D_HINT_WHO])) });
