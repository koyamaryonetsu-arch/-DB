// 第3部 第3章 第4幕「かがやきの女王と、八つめの音」の 負けた 時の ヒントの 文（B が 文・E班の しくみ。docs/plan-part3-c11d.md の 20-5）
// C11D_BOSS_HINTS[戦いの id] = [1回目（ぼんやり）, 2回目（もう 少し）, 3回目（はっきり）]。言う 人は ノクト
//   中ボス（鏡と月の使い）は 2だん・さいごの ボス（かがやきの女王ポラリス）は 3だん（女王の 文は 設計 20-5 の まま）
//   子どもに わかる 言葉・しかけの 話だけ
//   ここで mergeBossHints を よぶ（encounters-c11d.js が import する）。もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js?v=256cd431df5e';
import { C11D_BATTLE_B as C11D_BATTLE } from '../maps/c11d-flags.js?v=256cd431df5e';

export const C11D_HINT_WHO = 'ノクト';
export const C11D_BOSS_HINTS = {
  // 第110回 M班: しくみを へらした 形に 合わせた（docs/plan-r110-power.md の 4）
  [C11D_BATTLE.duo]: [
    '2人は、前とうしろで、入れかわるぞ。前に出ているほうのわざが、強い。',
    '回復をわすれずに、2人とも、けずっていけ。',
  ],
  [C11D_BATTLE.queen]: [
    '女王は、いちばん弱っているやつを、はかるぞ',
    '「手をつなぐ」で、だれかとつないでおけ。光のはかりも、かがやきも、こらえやすい',
    'つなぎは3回の番で切れる。「八つの音」が使えるようになったら、みんなで鳴らせ',
  ],
};

mergeBossHints(C11D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C11D_BOSS_HINTS).map((id) => [id, C11D_HINT_WHO])) });
