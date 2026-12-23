



import { mergeBossHints } from './boss-hints.js?v=920969a41edb';
import { C10B_BATTLE_B as C10B_BATTLE } from '../maps/c10b-flags.js?v=920969a41edb';

export const C10B_HINT_WHO = 'ノクト';

export const C10B_BOSS_HINTS = {
[C10B_BATTLE.blue]: [
'砂のステッキと、しっぽに気をつけろ。',
'回復を忘れずに、強いわざで、たたみかけろ。',
'1人で行くな。仲間もつれて来い。',
],
[C10B_BATTLE.white]: [
'3人いるが、本物は1人だ。光っているのが、本物だ。',
'光っているやつを、ねらえ。にせものは、すりぬけるぞ。',
'ぬすむの前触れで、ねらわれたら「防御」だ。',
],
};

mergeBossHints(C10B_BOSS_HINTS, { who: { [C10B_BATTLE.blue]: C10B_HINT_WHO, [C10B_BATTLE.white]: C10B_HINT_WHO } });
