




import { mergeBossHints } from './boss-hints.js?v=9507974a6014';
import { C11D_BATTLE_B as C11D_BATTLE } from '../maps/c11d-flags.js?v=9507974a6014';

export const C11D_HINT_WHO = 'ノクト';
export const C11D_BOSS_HINTS = {

[C11D_BATTLE.duo]: [
'2人は、前と後ろで、入れ替わるぞ。前に出ているほうのわざが、強い。',
'回復を忘れずに、2人とも、けずっていけ。',
],
[C11D_BATTLE.queen]: [
'女王は、一番弱っているやつを、はかるぞ',
'「手をつなぐ」で、だれかとつないでおけ。光のはかりも、かがやきも、こらえやすい',
'つなぎは3回の番で切れる。「八つの音」が使えるようになったら、みんなで鳴らせ',
],
};

mergeBossHints(C11D_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C11D_BOSS_HINTS).map((id) => [id, C11D_HINT_WHO])) });
