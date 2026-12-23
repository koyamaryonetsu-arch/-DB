



import { mergeBossHints } from './boss-hints.js?v=9cac4326539a';
import { C13A_BATTLE_B as C13A_BATTLE } from '../maps/c13a-flags.js?v=9cac4326539a';

export const C13A_HINT_WHO = 'ノクト';
export const C13A_BOSS_HINTS = {
[C13A_BATTLE.snack]: [
'あの3びき、パンを食べると、元気になってしまうな。',
'パンの山に手を伸ばしたら、その子をねらえ。',
'手を伸ばした子に攻撃を当てれば、食べるのを止められる。',
],
[C13A_BATTLE.grincho]: [
'あいつ、ごちそうの山を、投げつけてくるな。',
'ごちそうを抱えあげたら、すぐに身を守るんだ。',
'抱えあげた間に、防御か守りの技を使えば、大きくへらせる。',
],
};

mergeBossHints(C13A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13A_BOSS_HINTS).map((id) => [id, C13A_HINT_WHO])) });
