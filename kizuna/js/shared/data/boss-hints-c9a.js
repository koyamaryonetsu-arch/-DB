




import { mergeBossHints } from './boss-hints.js?v=bcf5f347c9f8';
import { C9A_BATTLE } from '../maps/c9a-flags.js?v=bcf5f347c9f8';

export const C9A_HINT_WHO = 'ノクト';

export const C9A_BOSS_HINTS = {
[C9A_BATTLE.trio]: [
'3人組のメカは、普通に強いぞ。回復を忘れるな。',
'吸い込み口をこわすと、メカが1回休むぞ。',
'吸い込み口をこわして、休んでいる間に、たたみかけろ。仲間もつれて来い。',
],
[C9A_BATTLE.trial]: [
'夜明けまで、たえればいい。火が消えると、力が弱くなるぞ。',
'火がある者が「明かりを分ける」で、となりに分けてやれ。',
'大きな一撃を当てると、夜明けが近づく。回復を忘れるな。仲間もつれて来い。',
],
};

mergeBossHints(C9A_BOSS_HINTS, { who: { [C9A_BATTLE.trio]: C9A_HINT_WHO, [C9A_BATTLE.trial]: C9A_HINT_WHO } });
