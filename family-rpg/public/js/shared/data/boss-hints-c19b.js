// 第6部 第2章 第2幕の 負けた 時の ヒントの 文（戦いの 係。docs/part6/serifu-c19b.txt の「戦いの言葉」と「寄り道3」の とおり。一つずつ 言う 人が ちがう）※ ネタバレ注意
//   もう一度 いどむ 行き先（retry）は 物語の 係が 足す
import { mergeBossHints } from './boss-hints.js';

const NO = 'ノクト', HN = 'ハルカ', SP = 'スピカ';
export const C19B_HINT_SAY = { c19b_nariyamazu: [NO, HN, SP], c19b_kusuburi: [NO, HN, '宿の主人トウジ'], c19b_naru: ['サエ', NO, SP] };
export const C19B_BOSS_HINTS = {
  c19b_nariyamazu: ['三つ、ためるな。二つで変えろ。\n変えるのは、損じゃない。', '耳がこっち向いたら、だまるの。\nみんなで。', '一人でも鳴ってると、だめ。\n……ごめん、わたしだった。'],
  c19b_kusuburi: ['赤い時、だれを見てるかだ。\nそいつを、かくせ。', '両方、あっちへやるの。\n……その間、だれも、かくれてないよ。', '火は、かぶせると、消えます。\n二枚が、よろしいかと。'],
  c19b_naru: ['貝を、先に。あれが、ためる。', '数が多い。はしから、減らすぞ。', '割れた鐘は、氷で、だまるよ。'],
};
mergeBossHints(C19B_BOSS_HINTS, { who: { c19b_nariyamazu: NO, c19b_kusuburi: NO, c19b_naru: 'サエ' }, say: C19B_HINT_SAY });
