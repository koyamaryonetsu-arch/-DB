



import { mergeBossHints } from './boss-hints.js?v=a8f9a6908581';
import { C9D_BATTLE } from '../maps/c9d-flags.js?v=a8f9a6908581';

export const C9D_HINT_WHO = 'ノクト';

export const C9D_BOSS_HINTS = {
[C9D_BATTLE.mu]: [
'二人に分かれたら、2体とも、倒すんだ。',
'おかしビームでねらわれたら「防御」だ。',
'おかしになったら、スピカの星の歌だ。ドーンが来たら、みんなで防御しろ。',
],
};

mergeBossHints(C9D_BOSS_HINTS, { who: { [C9D_BATTLE.mu]: C9D_HINT_WHO } });
