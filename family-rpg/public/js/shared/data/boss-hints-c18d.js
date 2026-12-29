// 第6部 第1章 第4幕の 負けた 時の ヒントの 文（戦いの 係。docs/part6/serifu-c18d.txt の「戦いの言葉」の とおり。言う 人は ノクト・大息づまりは ツギ）※ ネタバレ注意
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す（story-c18d.js）。大息づまりは ここ: 話しかけて 始まる 根の すき間の 前（台本の id。maps/c18d-people.js）
import { mergeBossHints } from './boss-hints.js';
import { C18D_BATTLE } from '../maps/c18d-flags.js';

export const C18D_HINT_WHO = { [C18D_BATTLE.karisu]: 'ノクト', [C18D_BATTLE.ikizumari]: 'ノクト', [C18D_BATTLE.ooiki]: 'ツギ' };
export const C18D_BOSS_HINTS = {
  [C18D_BATTLE.karisu]: [
    '動く前に、枝がゆれる。次に行く巣は、必ず分かる。',
    '深い巣に、入れるな。だれか一人、先に入れ。',
    '細い枝へ追いこめ。二回続けば、折れる。大きな技は、その時だ。',
  ],
  [C18D_BATTLE.ikizumari]: [
    '風は、ためるほど強い。だが、四つ目で、全員がむせる。',
    '吐くのは、一人ずつだ。重なると、ぶつかる。',
    'だれから吐くか、先に決めろ。待つやつは、身を守れ。',
  ],
  [C18D_BATTLE.ooiki]: [
    '顔色を、見てください。数えるより、早いです。',
    'いびきがとぎれたら、みんな、息を止めて。一回だけです。',
    'むせるのは、三つ目です。四つじゃ、ないです。ぼく、三回むせました。',
  ],
};
mergeBossHints(C18D_BOSS_HINTS, { who: C18D_HINT_WHO, retry: { [C18D_BATTLE.ooiki]: 'c18d_ooiki' } });
