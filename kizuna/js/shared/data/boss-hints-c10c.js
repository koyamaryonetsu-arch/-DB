



import { mergeBossHints } from './boss-hints.js?v=920969a41edb';
import { C10C_BATTLE_B as C10C_BATTLE } from '../maps/c10c-flags.js?v=920969a41edb';

export const C10C_HINT_WHO = 'ノクト';

export const C10C_BOSS_HINTS = {
[C10C_BATTLE.colonel]: [
'光った石に、雷が落ちるぞ。',
'光った石にいる者は「防御」で備えろ。',
'だれもいない石に雷が落ちたら、あいつは休む。たたみかけろ。',
],
[C10C_BATTLE.algol]: [
'あいつ、こっちの強くなる技を、消してくるぞ。',
'あいつが音をかざしたら、みんなで「防御」だ。',
'スピカの星の歌で、音を止められる。止めたら、たたみかけろ。',
],
};

mergeBossHints(C10C_BOSS_HINTS, { who: { [C10C_BATTLE.colonel]: C10C_HINT_WHO, [C10C_BATTLE.algol]: C10C_HINT_WHO } });
