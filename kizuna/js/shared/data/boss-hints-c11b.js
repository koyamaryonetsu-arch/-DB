




import { mergeBossHints } from './boss-hints.js?v=920969a41edb';
import { C11B_BATTLE_B as C11B_BATTLE } from '../maps/c11b-flags.js?v=920969a41edb';

export const C11B_HINT_WHO = 'ノクト';
export const C11B_BOSS_HINTS = {

[C11B_BATTLE.keeper]: [
'ランプの明かりが変わる時に、光の波が来るぞ。',
'ランプがちらちらしたら、みんなで「防御」だ。そのあと、回復しろ。',
],
[C11B_BATTLE.oboro]: [
'オボロの衣で、スピカの思い出が、消えていくぞ。',
'「呼びかける」で、スピカの名前をよべ。衣がはれて、攻撃がよく通る。',
'天人は、オボロを回復する。先に倒しておくと、楽になるぞ。',
],
};

mergeBossHints(C11B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C11B_BOSS_HINTS).map((id) => [id, C11B_HINT_WHO])) });
