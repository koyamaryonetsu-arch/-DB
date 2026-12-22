




import { mergeBossHints } from './boss-hints.js?v=d0c8a3112ff6';
import { C12A_BATTLE_B as C12A_BATTLE } from '../maps/c12a-flags.js?v=d0c8a3112ff6';

export const C12A_HINT_WHO = 'ノクト';
export const C12A_BOSS_HINTS = {

[C12A_BATTLE.elder]: [
'長老が森の声を聞いたら、守りが上がる。回復して、じっくり押し返せ。',
],
[C12A_BATTLE.pocket]: [
'あの3人、名乗りを始めると、2人の守りが固くなるぞ。',
'名乗りの間は、ねこのニャンジをねらえ。回復も、その間にしておけ。',
'名乗りが終わったら、ムーサとコージに一斉に攻撃だ。全体の技も、よく効く。',
],
[C12A_BATTLE.octopus]: [
'あの大ダコ、足が多いな。足から先に、減らしてみたらどうだ。',
'足を1本倒すごとに、大ダコの攻撃が弱くなるぞ。',
'全体の技で、足をまとめて倒せ。すみが来たら、回復を忘れるな。',
],
};

mergeBossHints(C12A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C12A_BOSS_HINTS).map((id) => [id, C12A_HINT_WHO])) });
