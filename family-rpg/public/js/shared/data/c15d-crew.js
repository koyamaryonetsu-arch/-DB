// 第5部 第1章 第4幕の 船団（第154回 物語の 係）※ ネタバレ注意。名前と 見た目は 第3幕の data/c15c-crew.js の CREW から 読む（名前が かわっても、ここは なおさなくて よい）
//   くぼ地に 荷車が はまって いる。箱の 中に 卵。船団は ぬすんで いない（「鉄の森で、拾った」）・毛布を かけて あげて いた。せめない・ばかにしない
import { BONE_POS15D as B } from '../maps/c15d-rows.js';
import { C15C_MARK } from '../maps/c15c-names.js';
import { CREW } from './c15c-crew.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const { captain: { name: CA }, ukio: { name: UK }, omori: { name: OM }, reel: { name: RE } } = CREW;
const X = B.ship.x + 0.5, Y = B.ship.y;
const on = (k, x, y, dir = 'down', mood = '') => ['actor', `cr_${k}`, { sprite: `${CREW[k].art}${mood ? `_${mood}` : ''}`, x, y, dir }];
const off = (...ks) => ks.map((k) => ['remove', `cr_${k}`]);
const box = (sprite) => ['actor', 'cr_box', { sprite, x: X, y: Y + 0.4, dir: 'down' }];
export const crewLook = [X, Y - 1];
export const crewStage = () => [on('captain', X - 2.4, Y + 0.4, 'right', 'gaman'), on('omori', X + 2.6, Y + 1, 'left'), on('reel', X + 3.2, Y - 1.4, 'left'), on('ukio', X - 5, Y + 2, 'right'), box('c15d_box'), ['actor', 'cr_cart', { sprite: 'c15dx_cart', x: X, y: Y + 0.5, dir: 'down' }]];
export const CREW_TALK15D = {
  // 谷の 奥まで 聞こえて くる 声
  far: S(CA, 'わしの荷車がーっ！\nだれか、押せーっ！'),
  stuck: [
    ...S(CA, 'ええい、押せ押せーっ！\nなぜ、砂に、車輪がうまるのだ！'),
    ...S(RE, 'そもそも、砂と申しますのは、\n小さな石の集まりでして…'),
    ...S(OM, '…今日は、ここで、寝るか。'),
    ['move', 'cr_ukio', [[X - 7, Y + 2.6]], { speed: 1.4 }],
    ...S(UK, '船長ー。\n砂にも、流されてますー。'),
    ...S('ノクト', '…また、あんたらか。'),
    on('captain', X - 2.4, Y + 0.4, 'up', 'odoroku'),
    ...S(CA, 'むむっ！　太鼓の村の、お前たち！\n何も、しておらんぞ！　今日は、まだ！'),
    ['if', (x) => x.flag(C15C_MARK.hat), [...S('ノクト', 'ぼうし、忘れていっただろ。'), ...S(CA, 'ふん。あれは、くれてやる！\n予備が、あと七つある！')], []],
  ],
  // 箱の 中
  open: [
    ...N('荷車の上に木の箱が一つ。\n毛布が三枚もかけてある。'),
    ...S('スピカ', 'この箱、寒がりなの？'),
    on('captain', X - 1.6, Y + 0.4, 'right', 'odoroku'),
    ...S(CA, 'さ、さわるな！\n…その、なんだ。谷の夜は、冷えるからな。'),
    ['sfx', 'c15_knock'], ['wait', 500],
    ...N('こつん。\n箱の中で小さな音がした。'),
    ['wait', 700],
    ...N('毛布をめくり、ふたを開ける。'),
    box('c15d_egg_box'), ['sfx', 'chest'],
    ...N('大きな卵が一つ。\nさわるとほんのり温かい。'),
    ...S('チズ', '…あの寝床の、くぼみと、\n同じ、大きさです。'),
    ...S('ノクト', '船長。これは、どこで。'),
    on('captain', X - 1.6, Y + 0.4, 'up', 'gaman'),
    ...S(CA, 'ぬすんだのでは、ないぞ！\n…鉄の森で、拾ったのだ。'),
    ...S('スピカ', '鉄の、森？'),
    ...S(RE, '木も、葉も、鉄で出来ておりまして。\n話せば、長く…'),
    ...S(CA, '短くしろ！'),
    ...S(RE, '…こわくて、すぐ帰りました。'),
    on('captain', X - 1.6, Y + 0.4, 'right', 'sabishii'),
    ...S(CA, '冷たい床に、一つだけ置いてあった。\n周りには、だれもおらん。'),
    ...S(CA, 'お客に見せれば、大もうけ。\n…と、思ったのだがな。'),
    ...S(OM, '船長、毎晩、歌ってた。\n子守り歌。'),
    on('captain', X - 1.6, Y + 0.4, 'right', 'odoroku'),
    ...S(CA, '言うなーっ！'),
  ],
  give: [
    ...S('スピカ', '船長さん。\nこの子を、待ってるひとが、いるの。'),
    ['wait', 600], ['sfx', 'c15_stomp'], ['shake'],
    ...N('ずしん。\n遠くで地面が鳴った。'),
    on('captain', X - 1.6, Y + 0.4, 'up', 'sabishii'),
    ...N('船長は音のした方を\n長い事だまって見ていた。'),
    ...S(CA, '…そうか。\nあの足音は、それか。'),
    ['wait', 700],
    ...S(CA, '持っていけ！　落とすなよ！\n毛布も、持っていけ！'),
    ['remove', 'cr_box'], ['sfx', 'item'],
    ...N('王の卵を預かった。\n毛布ごと、みんなでかかえる。'),
    ['shake'], ...N('するり。\n箱をおろした荷車が砂からぬけた。'),
    on('captain', X - 1.6, Y + 0.4, 'left', 'odoroku'),
    ...S(CA, 'なぜだーっ！？'),
    ...S(RE, '卵が、一番、重かったのです。'),
    ['sfx', 'c15_knock'],
    ...N('ちく、たく。ちく、たく。\nどこかで聞いた音がする。'),
    ...S(CA, '……。\n全速力で、引けーっ！！'),
    ['move', 'cr_captain', [[X - 11, Y + 1]], { speed: 8, nowait: true }], ['move', 'cr_cart', [[X - 11.6, Y + 0.6]], { speed: 8, nowait: true }], ['move', 'cr_reel', [[X - 10, Y - 1.4]], { speed: 7, nowait: true }], ['move', 'cr_omori', [[X - 9, Y + 1]], { speed: 6 }],
    ...S(UK, 'あ、待ってくださーい。\n今度は、風に、流されてますー。'),
    ...off('captain', 'reel', 'omori', 'ukio', 'cart'),
  ],
};
