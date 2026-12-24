// 第4部 第3章 第3幕「四つのほしがり」の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は A役が 足す
import { mergeBossHints } from './boss-hints.js';
import { C14C_BATTLE } from '../maps/c14c-flags.js';

export const C14C_HINT_WHO = 'ノクト';
export const C14C_BOSS_HINTS = {
  [C14C_BATTLE.water]: [
    'あの水がめ、だれかに見てほしいみたいだな。',
    '「見て！」と言ったら、なぐらずに、立ち止まってやれ。',
    '「見て！」の時は、だれか1人が防御だ。それで、すきだらけになる。',
  ],
  [C14C_BATTLE.bread]: [
    '荷車にかくれたら、ねらっても、あまり効かないな。',
    'かくれた相手は、広くさがせ。全体にきく技だ。',
    '全体にきく技がなければ、3回なぐれ。びっくりして、出てくるぞ。',
  ],
  [C14C_BATTLE.lamp]: [
    '暗くなったら、まず、明るくする事だ。',
    '火や雷や光の技なら、暗がりを、照らせるはずだ。',
    '技がなければ、スピカにたのめ。「照らす」は、だれにでも使えるぞ。',
  ],
  [C14C_BATTLE.wind]: [
    '指さされたのが、だれか。名前を、よく見ろよ。',
    '名前を呼ばれた1人だけ、防御すればいい。',
    'おこらずに、受け止めてやれ。そうすれば、あいつは、しずかになる。',
  ],
};
mergeBossHints(C14C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C14C_BOSS_HINTS).map((id) => [id, C14C_HINT_WHO])) });
