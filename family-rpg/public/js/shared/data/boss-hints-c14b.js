// 第4部 第3章 第2幕「五つめの国」の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は A班が 足す
import { mergeBossHints } from './boss-hints.js';
import { C14B_BATTLE } from '../maps/c14b-flags.js';

export const C14B_HINT_WHO = 'ノクト';
export const C14B_BOSS_HINTS = {
  [C14B_BATTLE.goose]: [
    'あの金の卵、とっておくと、そのうち、ひなが出てくるぞ。',
    'もらえるのは、卵のままで勝った時だけだ。欲ばりは、ほどほどにな。',
    '卵もひなも、ねらって1回なぐれば、いなくなる。苦しい時は、わってしまえ。',
  ],
  [C14B_BATTLE.giant]: [
    'あの大男、手に取った物で、次に何をするか分かるな。',
    'なべは、みんなで守れ。さじは、名前を呼ばれた1人だ。まめの前は、回復だぞ。',
    '大皿をかばっている時は、なぐるな。待てば、あいつは、すきだらけになる。',
  ],
};
mergeBossHints(C14B_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C14B_BOSS_HINTS).map((id) => [id, C14B_HINT_WHO])) });
