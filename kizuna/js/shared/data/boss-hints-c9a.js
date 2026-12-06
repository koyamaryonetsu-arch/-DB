// 第3部 第1章 第1幕「星ふるえの夜」の ボスに 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part3.md の 9-3）
// C9A_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト（第3部は トキネが ねむって いる）
//   40字 くらいまで・子どもに わかる 言葉・しかけの 話だけ（ボスの 正体・先の 場面は 書かない）
//   3回目は「仲間もつれて来い」… ひとりだけ（仲間 なし）では どちらも 勝てない 強さ（tools/sim-ch9.mjs の PARTY=solo）
//   ここで mergeBossHints を よぶ（encounters-c9a.js が import する）。もう一度 いどむ 行き先（retry）は A班の 台本の id を A班が 足す
import { mergeBossHints } from './boss-hints.js?v=8aec37d62db4';
import { C9A_BATTLE } from '../maps/c9a-flags.js?v=8aec37d62db4';

export const C9A_HINT_WHO = 'ノクト';
// 第110回 M班: しくみを へらした 形に 合わせた（「〜しないと 勝てない」を 言わない。docs/plan-r110-power.md の 4）
export const C9A_BOSS_HINTS = {
  [C9A_BATTLE.trio]: [
    '3人組のメカは、ふつうに強いぞ。回復をわすれるな。',
    'すいこみ口をこわすと、メカが1回休むぞ。',
    'すいこみ口をこわして、休んでいる間に、たたみかけろ。仲間もつれて来い。',
  ],
  [C9A_BATTLE.trial]: [
    '夜明けまで、たえればいい。火が消えると、力が弱くなるぞ。',
    '火がある者が「明かりをわける」で、となりに分けてやれ。',
    '大きな一撃を当てると、夜明けが近づく。回復をわすれるな。仲間もつれて来い。',
  ],
};

mergeBossHints(C9A_BOSS_HINTS, { who: { [C9A_BATTLE.trio]: C9A_HINT_WHO, [C9A_BATTLE.trial]: C9A_HINT_WHO } });
