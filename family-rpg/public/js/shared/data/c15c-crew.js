// 第5部 第1章 第3幕の 船団（第153回 物語の 係）※ ネタバレ注意
// ★ 仮の 決定（12/24。ユーザーの 返事で 変わるかも しれない）。船団の 名前・見た目・せりふは、ぜんぶ この ファイルに ある（ほかの ファイルに 名前を 書かない）
//   ツリバリ船長 … 左手が 大きな 釣り針。えらそうだが こわがり / 子分 ウキ（すぐ 流される）・オモリ（動きたがらない）・リール（話が 長い）/ チクタク … 船長の 目覚まし時計を 飲んだ ワニ竜。船長が 大好き
import { C15C } from '../maps/c15c-flags.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
export const CREW = {
  captain: { name: 'ツリバリ船長', art: 'c15c_captain' },
  ukio: { name: 'ウキ', art: 'c15c_ukio' },
  omori: { name: 'オモリ', art: 'c15c_omori' },
  reel: { name: 'リール', art: 'c15c_reel' },
  tick: { name: 'チクタク', art: 'c15c_tick' },
};
export const SHIP_NAME = 'びっくり大サーカス号';
const { captain: { name: CA }, ukio: { name: UK }, omori: { name: OM }, reel: { name: RE }, tick: { name: TI } } = CREW;
// 役者: on(だれ, x, y, 向き, 気持ち) … 出す・表情を かえる / off … 帰る
const on = (k, x, y, dir = 'down', mood = '') => ['actor', `cr_${k}`, { sprite: `${CREW[k].art}${mood ? `_${mood}` : ''}`, x, y, dir }];
const off = (...ks) => ks.map((k) => ['remove', `cr_${k}`]);
const barrel = (i, x, y) => ['actor', `cr_b${i}`, { sprite: 'c15c_barrel', x, y, dir: 'left' }];
export const CREW_TALK = {
  // 手がかり1: はり紙（字の ない 村の 子に、字を 見せる 所。story-c15c.js が 前後を つける）
  poster: [...N(`『${SHIP_NAME}』\n『見たこともない竜、大集合！』`), ...N(`『大人も子どもも、大びっくり！』\n『船長　${CA}』`)],
  // 滝の 裏の 出口から、入江を 見下ろす
  peek: [
    on('captain', 46.5, 28.4, 'down', 'warau'), on('omori', 49.2, 28.8, 'down'), on('reel', 44, 28.6, 'right'), on('ukio', 42.6, 34.6, 'down'),
    ...S(CA, 'わっはっは！　今夜で、五匹だ！\nこれで、お客が、わんさか来るぞ！'),
    ['move', 'cr_ukio', [[38.6, 35.4]], { speed: 1.6 }],
    ...S(UK, '船長ー、流されてますー。'), on('captain', 46.5, 28.4, 'right', 'odoroku'),
    ...S(CA, 'だれか、つかまえておけ！\n…オモリ！'),
    ...S(OM, '…明日で、いいか。'),
    ...S(RE, 'そもそも、わたくしが思いますに、\n流されるとは、つまり…'),
    on('captain', 46.5, 28.4, 'left', 'gaman'), ['shake'],
    ...S(CA, 'だまって、見張れーっ！'), ...off('captain', 'omori', 'reel', 'ukio'),
  ],
  // 中ボスの 前（おりを 5つ 開けた あと。さんばしの 手前）
  cage: [
    on('captain', 46.6, 30.4, 'left', 'odoroku'), on('reel', 44.6, 31.2, 'right'), on('omori', 50.6, 30.6, 'left'),
    ...S(CA, 'むむむ！　おりが、空っぽ！\n……五つとも、空っぽ！？'),
    ...S(RE, '船長。空っぽと申しますのは、\n中に、何もない事でして…'),
    on('captain', 46.6, 30.4, 'left', 'gaman'),
    ...S(CA, '知っておるわ！　こうなれば、奥の手だ。\n自分で歩いて、つかまえる、おり！'),
    ...N('がしゃん。がしゃん。\nおりに足が生えている。'),
    on('captain', 46.6, 30.4, 'left', 'warau'),
    ...S(CA, 'どうだ、かっこいいだろう！\n…あっ、待て、わしの服が、針に…！'),
  ],
  cageWon: [
    on('captain', 46.6, 30.4, 'left', 'odoroku'), on('omori', 50.6, 30.6, 'left', 'warau'),
    ...N('おりは目を回してぺたんと座った。\n中からぽろりとびすが落ちた。'),
    ...S(OM, '…これで、休める。'),
    ...S(CA, 'ええい、船だ！　船にもどれ！\nたるを、持ってこーい！'),
    ['move', 'cr_captain', [[45.5, 33], [45.5, 37.5]], { speed: 6 }], ...off('captain', 'omori', 'reel'),
  ],
  boss: [
    on('captain', 45.5, 36.2, 'up', 'warau'), on('omori', 44.8, 37.8, 'up'), on('reel', 46.3, 37.8, 'up'), on('ukio', 42.2, 36.4, 'right'),
    ...S(CA, 'わしは、海の王者、ツリバリ船長！\nこの針で、つれぬ物は…'),
    ...N('ぴん。\n針がロープに引っかかった。'),
    on('captain', 45.5, 36.2, 'left', 'sabishii'),
    ...S(CA, '……ウキ。外してくれ。'), ['move', 'cr_ukio', [[39.6, 37.6]], { speed: 1.4 }],
    ...S(UK, 'もう、流されてますー。'),
    on('captain', 45.5, 36.2, 'up', 'gaman'), barrel(1, 45.2, 35.4), barrel(2, 46.4, 35), ['shake'],
    ...S(CA, 'ええい、もうよい！\nたるだ！　たるを、転がせー！'),
  ],
  retryCage: [on('captain', 46.6, 30.4, 'left', 'warau'), ...S(CA, 'わっはっは、また来たか！\nおりは、まだ、動けるぞ！')],
  retry: [on('captain', 45.5, 36.2, 'up', 'warau'), on('omori', 44.8, 37.8, 'up'), on('reel', 46.3, 37.8, 'up'), ...S(CA, 'わっはっは、また来たか！\nたるは、まだまだ、あるぞ！')],
  bossWon: [
    on('captain', 45.5, 36.2, 'up', 'gaman'), on('omori', 44.8, 37.8, 'up'), on('reel', 46.3, 37.8, 'up'), on('ukio', 39.6, 37.6, 'right'), ...['b1', 'b2'].map((k) => ['remove', `cr_${k}`]),
    ['sfx', 'c15_knock'], ...N('ちく、たく。ちく、たく。'),
    on('captain', 45.5, 36.2, 'left', 'odoroku'),
    ...S(CA, '……こ、この音は。'), on('tick', 39.6, 41.5, 'right'), ['move', 'cr_tick', [[41.6, 37.4]], { speed: 2.4 }], ['sfx', 'c15_splash'],
    ...N(`海から大きな頭が出た。\nおなかの中で時計が鳴っている。`),
    ['actor', 'cr_tick', { sprite: 'c15c_tick_hug', x: 41.8, y: 37.2, dir: 'right' }], ['move', 'cr_captain', [[46.4, 38.4]], { speed: 7 }],
    ...S(CA, '出たーっ！！\n出せ、船を出せーっ！'),
    ...S(RE, '船長の目覚まし時計を、昔、飲んだのです。\n話せば、長くなりますが…'),
    ...N(`${TI}はうれしそうにしっぽをふった。\n…あの人が大好きなだけみたいだ。`),
    ...S(UK, 'あ、船も、流されてますー。'),
    ...S(CA, '覚えておれーっ！\nあと、その竜たち、水をよく飲むからなーっ！'),
    ['fade', 'out'], ...off('captain', 'omori', 'reel', 'ukio', 'tick'), ['flag', C15C.boss], ['sync'], ['wait', 500], ['fade', 'in'],
    ...N('船は夜の海をじぐざぐに逃げていった。\n大きなワニ竜が、うきうきと追いかけていく。'),
  ],
};
