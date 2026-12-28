// 第6部 第1章 第3幕の 負けた 時の ヒントの 文（戦いの 係。docs/part6/serifu-c18c.txt の「戦いの言葉」の とおり。言う 人は ノクト）※ ネタバレ注意
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';
import { C18C_BATTLE } from '../maps/c18c-flags.js';

export const C18C_HINT_WHO = 'ノクト';
export const C18C_BOSS_HINTS = {
  [C18C_BATTLE.hikui]: [
    '灯をかかげれば、下りて来る。高い所にいる間は、効きにくい。',
    '同じやつが続けて持つな。灯を、食われる。',
    '次のやつが、すぐかかげろ。あいつが迷ったら、大きな技だ。',
  ],
  [C18C_BATTLE.hokorobi]: [
    '一人が長く押さえるほど、早くぬえる。代わると、進みは、もどる。',
    '押さえてるやつを、いやせ。倒れる前に、代わるんだ。',
    '息をすったら、だれかは残れ。ぬい目がそろうまで、大技を待て。',
  ],
};
mergeBossHints(C18C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C18C_BOSS_HINTS).map((id) => [id, C18C_HINT_WHO])) });
