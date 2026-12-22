



import { mergeBossHints } from './boss-hints.js?v=a8f9a6908581';
import { C9B_BATTLE } from '../maps/c9b-flags.js?v=a8f9a6908581';

export const C9B_HINT_WHO = 'ノクト';

export const C9B_BOSS_HINTS = {
[C9B_BATTLE.king]: [
'あいつ、食べる前に、皿をじっと見てるぞ。',
'見てる皿を、先にこわすと、食べられない。',
'大ジャンプは防御だ。回復を忘れるな。仲間もつれて来い。',
],
};

mergeBossHints(C9B_BOSS_HINTS, { who: { [C9B_BATTLE.king]: C9B_HINT_WHO } });
