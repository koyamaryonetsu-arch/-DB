




import { mergeBossHints } from './boss-hints.js?v=bcf5f347c9f8';
import { C13C_BATTLE_B as C13C_BATTLE } from '../maps/c13c-flags.js?v=bcf5f347c9f8';

export const C13C_HINT_WHO = 'ノクト';
export const C13C_BOSS_HINTS = {
[C13C_BATTLE.monkeys]: [
'あの猿たち、仲間をつかんで、遠くへ運んでいくな。',
'つかんで飛び上がった猿を、すぐにねらってみろ。',
'つかんでいる間に、その猿を倒すか、たくさんへらせば、手を離すぞ。',
],
[C13C_BATTLE.witch]: [
'あの魔女、ほうきを回すと、大きなたつまきが来るな。',
'ほうきを回している間に、風の技を当ててみろ。たつまきが弱まる。',
'金のくつがあれば、たつまきを消せるらしい。村の子が、知っているかもな。',
],
};

mergeBossHints(C13C_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C13C_BOSS_HINTS).map((id) => [id, C13C_HINT_WHO])) });
