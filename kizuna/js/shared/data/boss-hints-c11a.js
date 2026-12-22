




import { mergeBossHints } from './boss-hints.js?v=d0c8a3112ff6';
import { C11A_BATTLE_B as C11A_BATTLE } from '../maps/c11a-flags.js?v=d0c8a3112ff6';

export const C11A_HINT_WHO = 'ノクト';
export const C11A_BOSS_HINTS = {

[C11A_BATTLE.beast]: [
'3つの星は、ちがうわざを使うぞ。胸の星は、仲間の星をなおす。',
'頭がうなったら、ねらわれた人は「防御」だ。回復も、忘れるな。',
],
[C11A_BATTLE.pirate]: [
'あの時計は、船長に投げ返せるぞ。持っていても、少しかまれるだけだ。',
'「時計を投げる」で返して、0の時に船長が持っていれば、サメが船長をかむ。',
'船長が目を回したら、一斉に攻撃だ。いかりが来たら「防御」しろ。',
],
};

mergeBossHints(C11A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C11A_BOSS_HINTS).map((id) => [id, C11A_HINT_WHO])) });
