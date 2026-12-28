// 第6部 第1章 第1幕の 負けた 時の ヒントの 文（戦いの 係。docs/part6/serifu-c18a.txt の とおり。言う 人は ノクト）※ ネタバレ注意
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す（story-c18a.js）
import { mergeBossHints } from './boss-hints.js';
import { C18A_BATTLE } from '../maps/c18a-flags.js';

export const C18A_HINT_WHO = 'ノクト';
export const C18A_BOSS_HINTS = {
  [C18A_BATTLE.ikari]: [
    'いかりが下りてる間は、固い。その間に、回復と準備だ。',
    '引き上げる番は、守りが落ちる。大きな技は、そこまで取っておけ。',
    'あいつは、下ろした所から動けない。強める技を重ねるなら、その時だ。',
  ],
  [C18A_BATTLE.funanomi]: [
    '近いほど、こっちの攻撃も効く。だが、口の前で、息を待つな。',
    '「ふんばる」で、一歩もどれる。全員でやる事はない。危ない人だけでいい。',
    '飲まれた人は、強い一撃で出てくる。一人は、力を残しておけ。',
  ],
};
mergeBossHints(C18A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C18A_BOSS_HINTS).map((id) => [id, C18A_HINT_WHO])) });
