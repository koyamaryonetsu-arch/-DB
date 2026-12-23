// 第4部 第3章 第1幕「霧の向こう」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part4.md の 16-3）
// C14A_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（「〜しないと 勝てない」は 言わない）
//   ここで mergeBossHints を よぶ（encounters-c14a.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js';
import { C14A_BATTLE_B as C14A_BATTLE } from './c14a-names-b.js';

export const C14A_HINT_WHO = 'ノクト';
export const C14A_BOSS_HINTS = {
  [C14A_BATTLE.rat]: [
    'あのネズミ、笛の音が聞こえると、仲間を呼ぶな。',
    '耳をすませている間に、笛の音を、聞こえなくしてやれ。',
    '眠りや沈黙の技か、歌やおたけびで、笛の音は消せるぞ。',
  ],
  [C14A_BATTLE.piper]: [
    'あいつの曲、よく聞け。曲ごとに、起きることが決まっている。',
    '行進の曲は、みんなで守れ。踊りの曲は、名前を呼ばれた1人だけだ。',
    '子守歌は、守るとねむる。体を動かしていれば、ねむらないぞ。',
  ],
};

mergeBossHints(C14A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C14A_BOSS_HINTS).map((id) => [id, C14A_HINT_WHO])) });
