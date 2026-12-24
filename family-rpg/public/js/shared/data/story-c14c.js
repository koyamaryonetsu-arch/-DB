// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第3幕「四つのほしがり」（第147回 A役: 世界と 物語）の だいほん
// （data/story-c14.js の applyCh14 で まぜる。applyCh14c）
// ※ ネタバレ注意（docs/plan-part4.md の 15〜18。芯は 18-0）
// 0 朝の 村の 荷車（題。c14c_start）→ 四つの 国（すきな じゅん・家族で 分かれて。城の 王の 話 c14c_a_* → 道の 遊び 3つ → ほしがり c14c_h_*）→ 1 夕方の 食卓（c14c_table → c14_act3）
// ※ 守る こと（テストで 見る）:
//   ・ほしがりは たおさない。さいごは 王が 自分の 口で ひとこと 言う。その ひとことは 短く（10字まで）。だれも 説明しない・だれも せめない
//   ・ほしがりと 王の 同じ くせ（寝ぐせ・パンくず・両手・マントの 裏）は、見える だけ。「同じ人の 気もちだ」と 言わない
//   ・前の 幕の 悪者は 味方。カイは 出さない・第1部と 第2部の ひみつに ふれない
//   ・谷の子は 出て こない（声だけ）。足もとの 影の ことに だれも ふれない・歌の さいごの 1行は だれも 歌わない
import { C14C, C14C_NEED, C14C_KEYS, C14C_HOSHI, C14C_HOSHIS, C14C_TRACKS, C14C_BATTLE, C14C_ACT_TITLE, C14C_GO_OBJ, C14C_END_OBJ, C14C_HOSHI_SHORT } from '../maps/c14c-flags.js';
import { PART4_C14D_OPEN, C14D_GO_OBJ } from '../maps/c14d-flags.js'; // 第148回: 第4幕が 開くと、第3幕の あとの 目標が 第4幕の はじまりに かわる
import { C14C_MAP, C14C_NOW, C14C_TOWN, C14C_KING_NPC, C14C_ASK, C14C_PART, C14C_KING, C14C_SHORT, C14C_ART, C14C_PLACE, C14C_FACE } from '../maps/c14c-names.js';
import { WATER_POS, BREAD_POS, LAMP_POS, WIND_POS } from '../maps/c14c-rows.js';
import { C14C_DOOR, C14C_CART, C14C_CARTS } from '../maps/c14c.js';
import { C14A_ART, C14A_CHILD, C14A_RAT } from '../maps/c14a-names.js';
import { TOWN_POS14A } from '../maps/c14a-rows.js';
import { C13D_GANG_NAMES, C13D_GANG_ART } from '../maps/c13d-names.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { MONSTERS } from './monsters.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト';
const MU = C13D_GANG_NAMES.boss, KO = C13D_GANG_NAMES.mate, NY = C13D_GANG_NAMES.cat, GB = C14A_RAT;
const WD = 'ワイダム', GR = 'グリンチョ', DR = 'ドラキュロン', WI = 'ウエスティア';
const { water: KW, bread: KB, lamp: KL, wind: KF } = C14C_KING;
const TP = TOWN_POS14A, NOW = C14C_NOW;
const POS = { water: WATER_POS, bread: BREAD_POS, lamp: LAMP_POS, wind: WIND_POS };
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const face = (k) => (C14C_FACE ? [['showMon', `npc:${C14C_ART.king[k]}_face_kodomo`]] : []);
const faceOff = () => [['showMon', null]];
export const C14C_HOOKS = {}; // world/qv-scenes-c14c.js が 入れる（ほかの 組へ とどく いい事）

// ───── 題・目標 ─────
export const C14C_TITLE = { act: `第3幕　${C14C_ACT_TITLE}`, end: `第3幕　${C14C_ACT_TITLE}` };
const LEFT_HEAD = '四つの国で、飛んでいった声を探そう';
const leftText = (left) => `${LEFT_HEAD}（残り：${left.map((k) => C14C_SHORT[k]).join('・')}）`;
const LEFTS = [];
for (let b = 1; b < 16; b++) LEFTS.push(C14C_KEYS.filter((_, i) => b & (1 << i)));
export const C14C_LEFT_ALL = LEFTS.map(leftText);
export const C14C_OBJ = { go: C14C_GO_OBJ, table: '谷の村の、長い食卓へもどろう', act3: PART4_C14D_OPEN ? C14D_GO_OBJ : C14C_END_OBJ };
export const C14C_OBJ_ALL = [...Object.values(C14C_OBJ), ...C14C_LEFT_ALL];
export function objective14c(has) {
  if (has(C14C.act3)) return C14C_OBJ.act3;
  if (!has(C14C.start)) return C14C_OBJ.go;
  const left = C14C_KEYS.filter((k) => !has(C14C_HOSHI[k]));
  return left.length ? leftText(left) : C14C_OBJ.table;
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective14c((f) => !!run.owner.char.flags?.[f])]]); }];

// ───── 0 朝の 荷車（今の 村）─────
function startScene() {
  const C = C14C_CARTS, mid = { x: 33, y: 30.5 };
  return [
    ['bgm', null],
    ['look', mid.x, mid.y],
    ...['c14a_musa', 'c14a_koji', 'qv_a6_host', 'c14a_ratman'].map((id) => ['hideNpc', id]),
    ['actor', 's_m', { sprite: C13D_GANG_ART.boss, x: 32.5, y: 32.5, dir: 'right' }],
    ['actor', 's_k', { sprite: C13D_GANG_ART.mate, x: 36.6, y: 32.5, dir: 'left' }],
    ['actor', 's_n', { sprite: C13D_GANG_ART.cat, x: C.lamp.x + 0.5, y: C.lamp.y + 0.2, dir: 'down', lift: 0.7 }],
    ...N('朝。荷車が四台。\nぬりたてのペンキのにおいがする。'),
    ...S(MU, 'おそい！　荷車、四台あるわよ！\n水、食べ物、明かり、風！'),
    ...S(KO, '納屋のすみで、ほこりをかぶってたんだ。\n五十年ものだぜ。車輪は、おれが直した。'),
    ...S(SP, '…空っぽだね。'),
    ...S(MU, '行きは、空っぽでいいの！\n帰りに、何か、乗せてくれば！'),
    ...N('ムーサはそう言ってから、\n自分でちょっとおどろいた顔をした。'),
    ['actor', 's_r', { sprite: C14A_ART.rat, x: 38.4, y: 32.7, dir: 'left' }],
    ...S(GB, '声の飛んだ方は、四つとも、見といたぜ。\n一晩じゅうな。…ねむくねえよ。ねむ…'),
    ...N('ガブロクは、立ったままねた。'),
    ...S(NO, '四つの国だ。手分けをすれば、早い。\n一人でも、好きな順で、回ればいい。'),
    ...S(NY, 'ニャンジは、どの荷車で、\nねてもいいニャ？'),
    ...S(MU, 'おりなさい。'),
    ['remove', 's_n'],
    ['look', TP.wet.x + 0.5, TP.wet.y],
    ...N('食卓の、一番よく見える席。\nスピカは、布にくるんだお皿をそっと置いた。'),
    ...S(SP, '…お留守番、お願いね。\nすぐ、もどるから。'),
    ['wait', 700],
    ['look', mid.x, mid.y],
    ['bgm', C14C_TRACKS.title],
    ['chapter', '第3章　わけあう日', C14C_TITLE.act],
    ['bgm', null],
    ...['s_m', 's_k', 's_r'].map((id) => ['remove', id]),
    ...['c14a_musa', 'c14a_koji', 'qv_a6_host', 'c14a_ratman'].map((id) => ['hideNpc', id, false]),
    ['flag', C14C.start], ['sync'],
    ...S(NO, '荷車に乗れば、国の町まで、行ける。\nまず、城で、王に話を聞こう。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}
// 荷車: 乗る 人（と、ついて くる 人）だけが 行く。家族は べつべつの 荷車に 乗れる
const goTo = (map, p) => [['sfx', 'step'], ['fade', 'out'], ['sfx', 'c14b_cart'], ['teleport', map, p.x + 0.5, p.y + 1.5, 'down'], ['fade', 'in']];
const townSpot = (k) => [C14C_TOWN[k], C14C_CART[k]];
const cartTalk = (k) => (x) => {
  if (!x.flag(C14C.start)) return N(`${C14C_SHORT[k]}の国の、古い荷車だ。\n荷台は、空っぽ。`);
  return [['choice', `${C14C_PLACE[k]}行きの、荷車だ。乗る？`, ['乗る', 'やめておく'], [goTo(...townSpot(k)), []]]];
};
const backTalk = () => [['choice', '荷車だ。どこへ行く？', ['谷の村', ...C14C_KEYS.map((k) => C14C_PLACE[k]), 'やめておく'], [goTo(NOW, { x: 32, y: 32 }), ...C14C_KEYS.map((k) => goTo(...townSpot(k))), []]]];

// ───── 城で 話を 聞く（下り口が 開く）─────
const K0 = { x: 20.5, y: 3.6 }; // 四つの 城の 玉座の 前（どの 城も 同じ 形）
const askEnd = (k, ...say) => [['flag', C14C_ASK[k]], ['sync'], ...['c13a_grincho_town', 'c13b_dracul_town', 'c13c_witch_town'].map((id) => ['hideNpc', id, false]), ['sfx', 'door'], ...say, objStep(), ['look']];
const ASK_SCENE = {
  water: () => [
    ['look', K0.x, K0.y],
    ...N('城の噴水から、水の音がしない。\n…ちょろ。…ぽたん。'),
    ...S(KW, 'わしは、何も、しておらんぞ！\n水門は、開けてある。きっちり、半分こじゃ！'),
    ...S(NO, 'だれも、うたがっていない。'),
    ...S(KW, '…そうか。\nうたがわれるのに、慣れてしもうてのう。'),
    ...N('ちょろ、ちょろ。\n水の音に、小さな声がまざった。'),
    ...N('「…見て…」'),
    ...S(KW, '夕べから、こうじゃ。\n…水が、しゃべっておる。'),
    ['actor', 'a_d', { sprite: 'c12c_doctor', x: K0.x + 2.4, y: K0.y + 1.6, dir: 'left' }],
    ...S(WD, 'わしのダムは、こわれとらん！\n天才じゃからな！　…おかしいのは、川の方じゃ。'),
    ...S(WD, '古い水門の底で、水の道が、とぎれとる。\nわしは、先に行っとるぞ！'),
    ['remove', 'a_d'],
    ...askEnd('water', ...S(KW, '水門の底は、城の東の庭の、はしごからじゃ。'), ...S(KW, 'わしは…ちと、探し物がある。\n蔵の、奥の、奥にな。')),
  ],
  bread: () => [
    ['look', K0.x, K0.y],
    ['hideNpc', 'c13a_grincho_town'],
    ['actor', 'a_g', { sprite: 'c13a_grincho', x: K0.x - 2, y: K0.y + 1.2, dir: 'right' }],
    ...N('長い食卓に、お皿だけがならんでいる。'),
    ...S(KB, 'パンが、消えるのじゃ。毎晩、毎晩、\n町じゅうの、パンがな。'),
    ...S(GR, 'お、おれじゃないぞ！'),
    ...S(KB, '分かっておる。おぬしは、夕べ、\nわしのとなりで、ねておったじゃろう。'),
    ...S(GR, '…いびき、うるさかった？'),
    ...S(KB, 'わしの方が、大きいそうじゃ。'),
    ...N('消えたパンの所には、どんぐりが一つずつ\nきちんと置いてあるという。'),
    ...S(SP, 'お代の、つもりなのかな。'),
    ...N('からころ。\nどこかで、軽い荷車の音がした。'),
    ...N('「…こっち、見ないで…」'),
    ...S(GR, '…あの声。古い蔵だ。\n足音がしたら、にげるぞ。おれには、分かる。'),
    ...S(GR, 'おれの、にげ道、教えてやる。\n…三年かけて、調べたんだ。'),
    ['remove', 'a_g'],
    ...askEnd('bread', ...S(KB, '古い蔵は、城の西の庭じゃ。\nわしも行く。…その前に、一口だけ。')),
  ],
  lamp: () => [
    ['look', K0.x, K0.y],
    ['night', true],
    ...N('ろうかの明かりが、向こうから\n一つずつ消えてくる。'),
    ...S(KL, 'こ、こわくなど、ありません。\nわたくしは、この国の、女王ですもの。'),
    ...N('女王は、{name}のそでを\nぎゅっとつかんでいる。'),
    ...S(KL, 'これは…あなたが、\n転ばないように、ですわ。'),
    ['hideNpc', 'c13b_dracul_town'],
    ['actor', 'a_c', { sprite: 'c13b_dracul', x: K0.x + 2.2, y: K0.y + 1.4, dir: 'left' }],
    ...S(DR, '旧い通りの明かりが、丸ごと、消えた。\n…星見の時間でも、ないのにだ。'),
    ...N('遠くから、声がした。\n「…だいじょうぶ。…だいじょうぶ…」'),
    ...S(SP, '…大丈夫な人は、\nあんなに、何回も、言わないよね。'),
    ['wait', 600],
    ...S(DR, 'わたしの、こうもりを、貸そう。\n暗い道なら、得意だ。火は…にがてだが。'),
    ['remove', 'a_c'], ['night', false], ['night'],
    ...askEnd('lamp', ...S(KL, '通りへの門は、城の東の庭です。\nわたくしは…あとから、まいります。'), ...S(KL, '…ランプを、持って。\n大きいのを、三つほど。')),
  ],
  wind: () => [
    ['look', K0.x, K0.y],
    ...N('都じゅうの風車が止まっている。\n旗も、のれんも、だらりと下がったまま。'),
    ...S(KF, 'さては、魔女のしわ…'),
    ...N('ゼフィル王はあわてて、\n自分の口を両手でふさいだ。'),
    ['hideNpc', 'c13c_witch_town'],
    ['actor', 'a_w', { sprite: 'c13c_witch', x: K0.x - 2.2, y: K0.y + 1.4, dir: 'right' }],
    ...S(WI, '聞こえたよ。'),
    ...S(KF, 'ち、ちがう！　ちがうのじゃ！\n口が、勝手に！'),
    ...S(WI, 'おほほ。わたくしのせいに、なさって、\nよろしくてよ？'),
    ...S(WI, '…なんてね。\n言われる前に言うと、楽なのさ。'),
    ...N('だれも笑わなかった。'),
    ...N('「…ちがうもん。…だれかの、せいだもん…」\n谷の方から、声がする。'),
    ...S(WI, 'ほうきは、風がなくちゃ、ただの、ほうき。\nこれを、持っていきな。'),
    ['sfx', 'item'],
    ...N('大きなうちわを借りた！\n{name}の背より大きい。'),
    ['remove', 'a_w'],
    ...askEnd('wind', ...S(KF, '谷への石段は、城の西の庭じゃ。'), ...S(KF, '…ウエスティアどの。\nその、後ろに、乗せてもらえんかのう。')),
  ],
};

// ───── 遊びが できた 時（world/qv-scenes-c14c.js から）─────
export const PLAY_DONE = {
  water: [
    () => [['sfx', 'splash'], ...N('ざああーっ！\n下の深みがいっぱいになった。', '空っぽのおけが、ぷかりとうかんできた。\n…乗れそうだ。')],
    () => [['sfx', 'splash'], ...N('ざあっ！　長い水路のはしからはしまで、\n水がつながった。', '水の底で、声がする。\n「…こっち。…こっち、見て…」')],
    () => [['sfx', 'splash'], ...N('右の水と左の水が、一緒になった。\nもう、どっちがどっちか分からない。', '広場の真ん中に、\nだれかがしゃがんでいる。')],
  ],
  bread: [
    () => [...N('あと、一歩。\nそうっと手を伸ばした、その時。'), ['wait', 700], ...N('…ぐうう。\n{name}のおなかが鳴った。'), ...S('？？？', '…！'), ['sfx', 'run'], ...N('かさかさかさっ。\n戸を開けてにげていった！')],
    () => [['sfx', 'click'], ...N('荷車が真っすぐになった。\nことりと車輪が動いて、戸の前が空いた。', '袋の中は、町から消えたパンだった。\n…一つもかじっていない。')],
    () => [...N('今度は、おなかも鳴らなかった。'), ...S('？？？', '…ど、どうして、分かったの。'), ['sfx', 'run'], ...N('小さな影は、奥の部屋へ飛び込んだ。\nからころ。荷車の音がする。')],
  ],
  lamp: [
    () => [['sfx', 'fire'], ...N('ぼうっ。\n街灯が一つ、ともった。', '通りの看板が見えた。\n「くつ屋」「ぼうし屋」「あめ屋」')],
    () => [['sfx', 'fire'], ...N('ぼうっ。二つ目。\n窓のカーテンが少しだけ開いた。', '「…お母さん、明かり、ついたよ」\n「しーっ。…ほんとだ」')],
    () => [['sfx', 'fire'], ...N('ぼうっ。三つ目。\n通りの一番奥まで見えた。', 'だれかが、うずくまっている。\n「…だいじょうぶ。…だいじょうぶ…」')],
  ],
  wind: [
    () => [['sfx', 'sparkle'], ...N('凧が、がけにこつんと着いた。\n後ろの凧が、するするとならび始める。', '一つ、二つ、三つ。\n凧の橋ができた。')],
    () => [['sfx', 'sparkle'], ...N('ため息の谷を越えた。\n凧が、ほっとしたように橋になる。', '「…はあ…」\nもっと上から、また聞こえた。')],
    () => [['sfx', 'sparkle'], ...N('ちりーん。ちりーん。ちりーん。\n三つの風鈴が鳴りやまない。', '風はないのに。\n…だれかの息で、鳴っている。')],
  ],
};

// ───── ほしがり（戦い → 王の ひとこと → 光）─────
const HO = C14C_HOSHI_SHORT, QQ = '小さな声';
const at = (k, dx = 0, dy = 0) => ({ x: POS[k].boss.x + 0.5 + dx, y: POS[k].boss.y + 0.5 + dy });
const child = (k, weak) => [['hideNpc', `c14c_hoshi_${k}`], ['actor', 'ho', { sprite: `${C14C_ART.hoshi[k]}${weak ? '~weak' : ''}`, ...at(k), dir: 'down', shadow: false, ...(weak ? { live: 'breath' } : {}) }]];
const light = (k, dx = 0, dy = 0, lift = 0.6) => [['remove', 'ho'], ['flash'], ['sfx', 'sparkle'], ['actor', 'li', { sprite: C14C_ART.light[k], ...at(k, dx, dy), dir: 'down', lift, shadow: false, live: 'light' }]];
const king = (k, from, to, dir) => [['actor', 'ki', { sprite: C14C_ART.king[k], ...at(k, ...from), dir, live: 'breath' }], ['move', 'ki', [[at(k, ...to).x, at(k, ...to).y]], { speed: 5 }], ['face', 'ki', dir]];
// 王が 言う ひとこと（ここだけは ぜったいに 短く）
export const C14C_WORD = { water: '…見て。', bread: '…はずかしかった。', lamp: '…たすけて。', wind: '…ごめんね。' };

const BEFORE = {
  water: () => [
    ...N('水だまりの真ん中に、だれかがしゃがんでいる。\n大きな水がめをだきかかえて。'),
    ...S(QQ, '…見て。'),
    ...S(SP, 'え？'),
    ...S(QQ, 'おみず。…重かったの。\nずうっと、運んだの。'),
    ...N('水がめの底に、ひびが一本。\n中は空っぽだった。'),
    ...S(QQ, '見て。…見てよ。\nどうして、だれも、見てくれないの！'),
    ['shake'],
    ...S(NO, '目を、そらすな。\n「見て」と言われたら、身を守って、よく見てやれ！'),
  ],
  bread: () => [
    ...N('部屋の真ん中に、空の荷車。\n下から、小さな足が二本出ている。'),
    ...S(SP, '…みいつけた。'),
    ...S(QQ, 'みつけないで！'),
    ...N('荷車がびくっと動いた。\nから、ころ。軽い、軽い音。'),
    ...S(QQ, 'ほら。鳴るの。軽いから、鳴るの。\nみんなに、聞こえちゃう。'),
    ...S(QQ, 'いっぱいにしたら、鳴らないと思ったの。\n…見ないで。見ないでってば！'),
    ['shake'],
    ...S(NO, 'かくれるのが、うまそうだ。\n…かくれたら、みんなで、丸ごと、探すぞ。'),
  ],
  lamp: () => [
    ...N('消えたランプを、両手で\n大事そうに持っている。'),
    ...S(QQ, '…だいじょうぶ。こわくない。\n一人で、だいじょうぶ。'),
    ...S(SP, '手、ふるえてるよ。'),
    ...S(QQ, 'ふるえてない。\n…だいじょうぶだから、行って。'),
    ...N('ふっ。\nランプの最後の赤い芯が、消えた。'),
    ...S(QQ, 'だいじょうぶ、だってば！'),
    ['shake'],
    ...S(NO, '来るぞ。真っ暗にされたら、\n火か、光だ。…一人に、させるな！'),
  ],
  wind: () => [
    ...N('折れた風車を、背中に隠している。\nマントが裏返しだ。'),
    ...S(QQ, '…こわれてたもん。\n初めから、こわれてたもん。'),
    ...S(NO, 'だれも、おこっていない。'),
    ...S(QQ, 'おこるもん。\nだから…だれかの、せいだもん。'),
    ...N('小さな指が、{name}をさした。\n…それから、ノクトを。スピカを。'),
    ...S(QQ, 'ちがうもん。あの人のせいだもん！'),
    ['shake'],
    ...S(NO, '指をさされても、にげるな。\nしっかり、受け止めてやれ！'),
  ],
};
const AGAIN = {
  water: () => S(QQ, '…また、来たの？\nじゃあ、見て。今度は、ちゃんと、見て！'),
  bread: () => S(QQ, 'ま、また、みつかった…！\nもう、見ないでってば！'),
  lamp: () => S(QQ, '…だいじょうぶって、言ったのに。\nまた、もどって来たの？'),
  wind: () => S(QQ, '…まだ、いる。\nおこりに、来たんだ。だれかのせいなのに！'),
};
const AFTER = {
  water: () => [
    ...child('water', true),
    ...N('ごとり。\n水がめが転がった。'),
    ...S(QQ, '…おみず、なくなっちゃった。'),
    ['wait', 700],
    ['sfx', 'splash'],
    ...S(KW, 'ま、待て！　待つのじゃ！'),
    ...king('water', [-6, 3], [-2, 0.4], 'right'),
    ...N('ひざまでずぶぬれの、王様だった。\n両手に小さな水がめをかかえている。'),
    ...S(KW, 'はあ、はあ…。\nこぼさんように来たら、時間が、かかった。'),
    ...S(SP, 'それ、子ども用？'),
    ...S(KW, '蔵の、奥の奥に、あった。\n…こんなに、小さかったかのう。'),
    ...N('影が顔を上げた。\n頭の右のほうに、寝ぐせが一つ。'),
    ...N('王様の冠がずれている。\n頭の右のほうに、寝ぐせが一つ。'),
    ['wait', 900],
    ...N('王様は、水がめを影の前に置いた。\n一てきもこぼれていなかった。'),
    ['bgm', C14C_TRACKS.hoshi, { phase: 4 }],
    ...face('water'),
    ['wait', 700],
    ...S(KW, C14C_WORD.water),
    ['wait', 900],
    ...faceOff(),
    ...S(SP, '…見てるよ。\nちゃんと、いっぱいだね。'),
    ...N('影も、そうっとのぞきこんだ。\n水の中で、二つの顔がゆれた。'),
    ...S(QQ, '…ほんとだ。いっぱいだ。'),
    ...light('water', -1, 0.2),
    ...N('小さな光が、水がめのふちに\nちょこんととまった。'),
    ['wait', 900],
    ...S(KW, '…な、何を、見ておる。\n見せ物では、ないぞ。'),
    ...S(KW, '…いや。\nもう少しなら、見ても、よい。'),
  ],
  bread: () => [
    ...child('bread', true),
    ['actor', 'ca', { sprite: 'c14cx_cart_0', ...at('bread', 0, 0.45), dir: 'down' }],
    ...S(QQ, '…見ないで。…見ないで。'),
    ...N('ふるえる荷車の、から、ころ、という音だけが\n部屋にひびいた。'),
    ['wait', 700],
    ...king('bread', [-7, 3], [-1.8, 0.6], 'right'),
    ...N('王様が、つま先立ちで入ってきた。\nほっぺに、パンくずが三つ。'),
    ...S(KB, '…そこ、空いておるか。'),
    ...S(QQ, '…え？'),
    ...N('王様は、よっこらしょと\n荷車の下にもぐりこんだ。'),
    ['move', 'ki', [[at('bread', -1.85, 0.3).x, at('bread', -1.85, 0.3).y]], { speed: 2 }],
    ...N('…おしりがはみ出ている。'),
    ['wait', 900],
    ...N('影の小さなほっぺにも、\nパンくずが三つ。'),
    ['bgm', C14C_TRACKS.hoshi, { phase: 4 }],
    ...face('bread'),
    ...N('荷車の下はせまかった。\n二人とも、しばらくだまっていた。'),
    ['wait', 700],
    ...S(KB, C14C_WORD.bread),
    ['wait', 1100],
    ...faceOff(),
    ...S(QQ, '…おじちゃんも？'),
    ...S(KB, '…うむ。耳まで、赤うなってのう。\n音が鳴るたびに、下を向いておった。'),
    ...N('ぐうう。\nどちらかのおなかが鳴った。'),
    ...S(KB, '…今のは、わしじゃ。\nほれ。半分こ、じゃ。'),
    ...N('ぱりっ。\n荷車の下からいい音がした。'),
    ...light('bread', 0.9, 0.9, 0.2),
    ...N('小さな光が、荷車の下から\nころころと転がり出てきた。'),
    ['actor', 'wi', { sprite: 'c13a_grincho', ...at('bread', 3.6, 1.2), dir: 'left' }],
    ...S(GR, '…王様。\nおしり、引っかかってるぞ。'),
    ...S(KB, '見るでない。\n…いや、引っ張ってくれ。'),
    ['remove', 'wi'],
  ],
  lamp: () => [
    ...child('lamp', true),
    ...S(QQ, '…だいじょうぶ。…だいじょうぶ…。'),
    ...N('もう、声もかすれていた。'),
    ['wait', 700],
    ...king('lamp', [-7, 2], [-1.6, 0.3], 'right'),
    ...N('暗がりから、女王が歩いてきた。\nすそが、どろだらけだ。'),
    ...S(SP, 'ランプは？\n三つ、持ってくるって…。'),
    ...S(KL, '…持つのを、忘れましたの。\nあわてて、いて。'),
    ...S(KL, '真っ暗でしたわ。\n転びました。…三回。'),
    ...N('影が顔を上げた。\nランプを両手でだいたまま。'),
    ...S(QQ, '…だいじょうぶ？'),
    ['wait', 900],
    ['bgm', C14C_TRACKS.hoshi, { phase: 4 }],
    ...face('lamp'),
    ...S(KL, '…いいえ。'),
    ...N('女王の手も、ふるえていた。\n両手を、胸の前でにぎりしめている。'),
    ['wait', 700],
    ...S(KL, C14C_WORD.lamp),
    ['wait', 1300],
    ...faceOff(),
    ...N('影は、しばらくじっとしていた。\nそれから、片手だけランプから外した。'),
    ...N('小さな手が、女王の手をにぎった。'),
    ...S(QQ, '…うん。'),
    ...light('lamp', -0.8, 0.1, 0.8),
    ...N('ぽっ。\n消えていたランプに火がともった。'),
    ...S(KL, '…まあ。\nあたたかい。'),
    ...N('通りの窓が、一つ、また一つ明るくなる。'),
    ['actor', 'wi', { sprite: 'c13b_dracul', ...at('lamp', -3.4, 1.4), dir: 'right' }],
    ...S(DR, '…ごほん。わたしも、じつは、\nねる時、小さい明かりを、つけている。'),
    ...S(DR, '…だれにも、言うなよ。'),
    ['remove', 'wi'],
  ],
  wind: () => [
    ...child('wind', true),
    ...S(QQ, '…おこる？\nもう、おこる？'),
    ['wait', 600],
    ['sfx', 'wind'],
    ['actor', 'wi', { sprite: 'c13c_witch', ...at('wind', 4, 1), dir: 'left' }],
    ...king('wind', [3, 1], [-1.8, 0.4], 'right'),
    ...N('ほうきの後ろから、ゼフィル王が転げ落ちた。\n目が回っている。'),
    ...S(KF, 'う、うむ。…地面が、ゆれておる。'),
    ...N('立ち上がった王様の、マントが裏返しだ。\n影と同じ向きに。'),
    ...S(KF, '…その風車。\n見せて、くれんか。'),
    ...N('影は、背中に隠した。\n…それから、少しだけ出した。'),
    ...N('折れた風車だった。\n王様は、それを見てだまりこんだ。'),
    ['wait', 900],
    ...N('王様は、くるりと後ろを向いた。\nそこに、魔女が立っていた。'),
    ['bgm', C14C_TRACKS.hoshi, { phase: 4 }],
    ['face', 'ki', 'right'],
    ...face('wind'),
    ...S(KF, '…あの年な。\n「魔女のせいだ」と、みんなが、言うた。'),
    ...S(KF, 'わしは、ちがうと、知っておった。\n…だまって、おった。'),
    ['wait', 900],
    ...S(KF, C14C_WORD.wind),
    ['wait', 1300],
    ...faceOff(),
    ...N('魔女は、帽子を深くかぶった。'),
    ...S(WI, '…ふん。\n目に、ごみが、入ったじゃないか。'),
    ...S(WI, '風も、ないのにさ。'),
    ['wait', 700],
    ...S(QQ, '…ごめんね。\nほんとは、自分で、こわしたの。'),
    ...S(WI, 'こんなの、すぐ、直るよ。\nほら。'),
    ...N('魔女が息をふきかけると、\n風車はからからと回った。'),
    ...light('wind', -0.8, 0.1, 0.8),
    ...N('ふわり。\n五十年ぶりみたいな、いい風だった。'),
    ['remove', 'wi'],
  ],
};
// ほかの 組へ とどく いい事
const GIFT = {
  water: { text: '水の国から、雨が届いた！\n（ほしがりとの戦いで、一度だけ大きく回復できる）', say: '川の水が、もどっていく。\n雨になって、ほかの国へもふるだろう。', heal: true },
  bread: { text: '食べ物の国から、焼きたてのパンが届いた！\n（ほしがりとの戦いで、一度だけ立ち上がれる）', say: '町じゅうのかまどに、火が入った。\n焼きたてのパンが、ほかの国へも届く。' },
  lamp: { text: '明かりの国から、光が届いた！\n（ほしがりとの戦いで、ゆっくり考えられる）', say: '通りの明かりが、全部もどった。\nその光が、ほかの国の道も照らしていく。' },
  wind: { text: '風の国から、追い風が届いた！\n（ほしがりとの戦いで、素早くなる）', say: '都の風車が、一斉に回り出した。\n追い風が、ほかの国へもふいていく。' },
};
export const C14C_GIFT = GIFT;
const giftStep = (k) => ['call', async (run) => { C14C_HOOKS.share?.(run.world, run.owner, k, GIFT[k].text, !!GIFT[k].heal); }];
const LIGHT_WORD = { water: '「見て」', bread: '「はずかしかった」', lamp: '「たすけて」', wind: '「ごめんね」' };
export function hoshiScene(k, first) {
  const B = at(k);
  return [
    ['bgm', null],
    ['look', B.x, B.y],
    ...(first ? BEFORE[k]() : AGAIN[k]()),
    ['bgm', C14C_TRACKS.hoshi],
    ...showMon(C14C_BATTLE[k]),
    ['battle', C14C_BATTLE[k]],
    ['showMon', null],
    ['bgm', null],
    ['look', B.x, B.y],
    ...AFTER[k](),
    ['flag', C14C_HOSHI[k]], ...C14C_PART[k].map((f) => ['unflag', f]), ['sync'],
    ...N(`光は、くるりと回って、谷の方へ飛んでいった。\n${LIGHT_WORD[k]}と、小さく鳴りながら。`),
    ['remove', 'li'], ['remove', 'ki'], ['remove', 'ca'],
    ...N(GIFT[k].say),
    giftStep(k),
    ['hideNpc', `c14c_hoshi_${k}`, false],
    ['call', async (run) => {
      const f = run.owner.char.flags, n = C14C_HOSHIS.filter((h) => f[h]).length;
      await run.runSteps(n >= 4 ? [...S(NO, '四つとも、谷へ帰った。\nぼくたちも、もどろう。…食卓へ。')] : S(NO, `あと、${['', '三つ', '二つ', '一つ'][n]}だ。`));
    }],
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 1 四人の 食卓（夕方の 今の 村）→ 光が 谷の いちばん 下へ ─────
const SEATS = [[18.5, 21.5, 'up'], [24.5, 21.5, 'up'], [17.2, 21.5, 'up'], [25.8, 21.5, 'up'], [16, 21.5, 'up'], [27, 21.5, 'up']];
const KINGS_AT = [['water', 17.4], ['bread', 19.2], ['lamp', 23.8], ['wind', 25.6]];
const STEAM = [17.1, 17.7, 19.2, 23.8, 25.3, 25.9]; // スープの 湯気（だまって いる 間も 動いて いる）
function tableScene() {
  const C = TP.seat, B = TP.big;
  const sit = (k, x, f = '') => ['actor', `k_${k}`, { sprite: `${C14C_ART.king[k]}${f}`, x, y: 19.6, dir: 'down', live: 'breath' }];
  const lights = KINGS_AT.map(([k, x]) => ['actor', `l_${k}`, { sprite: C14C_ART.light[k], x, y: 20.2, dir: 'down', lift: 1.2, shadow: false, live: 'light' }]);
  return [
    ['fade', 'out'],
    ['teleport', NOW, TP.feastSpot.x + 0.5, TP.feastSpot.y + 0.5, 'up'],
    ['followSeats', SEATS],
    ['night', true],
    ...['c14a_musa', 'c14a_koji', 'qv_a6_host', 'c14a_ratman', 'c14a_apronseat'].map((id) => ['hideNpc', id]),
    ['actor', 'ap', { sprite: 'c14ax_apron', x: C.x + 0.5, y: C.y + 0.6, dir: 'down' }],
    ...KINGS_AT.map(([k, x]) => sit(k, x)),
    ...STEAM.map((x, i) => ['actor', `st_${i}`, { sprite: 'c14cx_steam', x, y: 20.45, dir: 'down', lift: 0.55, shadow: false, live: 'steam' }]),
    ['actor', 't_m', { sprite: C13D_GANG_ART.boss, x: 15.6, y: 19.6, dir: 'right' }],
    ['actor', 't_k', { sprite: C13D_GANG_ART.mate, x: 27.4, y: 19.6, dir: 'left' }],
    ['look', C.x + 0.5, C.y + 0.5],
    ['bgm', null],
    ['fade', 'in'],
    ...N('日が暮れて、荷車が四台もどって来た。\nどれにも、王様が一人ずつ乗っていた。'),
    ...S(MU, '何か乗せて帰れ、とは、言ったけど…。\n王様を積んでくるなんて、聞いてないわよ！'),
    ...N('四人の王が、長い食卓にならんで座った。\nだれもしゃべらない。'),
    ...S(KO, 'ス、スープ、熱いうちに…。'),
    ['wait', 900],
    ...N('四人とも、お皿を見ている。\n四人とも、となりの人をちらっと見た。'),
    ['wait', 700],
    ...S('四人の王', '「…あの年は」'),
    ...N('声がそろった。'),
    ['wait', 900],
    ['bgm', C14C_TRACKS.table],
    ...N('先に吹き出したのは、ゼフィル王だった。\nそれから、四人とも笑った。'),
    ...S(KW, '…そちらの荷車、\nよう、鳴っておったのう。'),
    ...S(KB, 'そちらのたるも、\nよう、転がっておったわい。'),
    ...S(KL, 'わたくし、よその荷車が、\nいっぱいなのだと、思っていましたの。'),
    ...S(KF, '…わしもじゃ。'),
    ...S(KW, 'わしもじゃ。'),
    ...S(KB, '…なんじゃ。みなで、\n同じことを、考えておったのか。'),
    ['wait', 700],
    ...N('ハーベスタ王が、パンを二つに割った。\n半分を、となりへ。'),
    ...N('となりが、また割った。そのとなりも。\nパンは、食卓をくるりと一周した。'),
    ...N('王様の所へもどって来た時には、\nひと口分になっていた。'),
    ...S(KB, '…うむ。\n今までで、一番、うまい。'),
    ['wait', 900],
    ...N('スープも、飲み終わったころ。\nルミエラ女王が、向かいの席を見た。'),
    ['look', C.x + 0.5, C.y + 0.5],
    ...N('きちんとたたんだ、エプロン。\n布にくるまれた、お皿が一枚。'),
    ...S(KL, '…あの席は？'),
    ...S(SP, `${C14A_CHILD}の席。\nお皿の、番の子。`),
    ['wait', 1300],
    ...N('四人の笑い声が止まった。'),
    ...S(KW, '…おった。大皿の、横に。\n「重かったでしょう」と、言うてくれた。'),
    ...S(KF, '…わしら。\nあの日、何と言うて、帰ったかのう。'),
    ['wait', 1100],
    ...N('だれも、思い出せなかった。\n…言っていないからだった。'),
    ['wait', 900],
    ...N('四人は、いすを引いて立った。\n空いた席に向かって。'),
    ...N('五つか六つの子どもみたいに、\n両手を合わせて。'),
    ['wait', 700],
    ...KINGS_AT.map(([k, x]) => sit(k, x, '_kodomo')),
    ...S('四人の王', '「ごちそうさまでした」'),
    ['wait', 1600],
    ...KINGS_AT.map(([k, x]) => sit(k, x)),
    ['sfx', 'sparkle'],
    ...lights,
    ...N('四つの光が、食卓の上に集まってきた。\nエプロンの周りを、くるりと回る。'),
    ['look', B.x + 1, B.y + 1],
    ...KINGS_AT.map(([k], i) => ['move', `l_${k}`, [[B.x + 0.4 + (i % 2) * 1.2, B.y + 0.9 + (i >> 1) * 0.7]], { speed: 5, keepDir: true, nowait: i < 3 }]),
    ...N('光は、空っぽの大皿に下りた。\nぽ、ぽ、ぽ、ぽ。'),
    ['flag', C14C.table], ['sync'],
    ['sfx', 'rumble'], ['shake'],
    ...N('谷の奥で、霧が割れた。\n下へ、下へ、続く道が見える。'),
    ['look', TP.mist?.[0]?.x ?? 21, TP.mist?.[0]?.y ?? 38],
    ...[[20.6, 38.4], [21.8, 39.1], [22.8, 38.6]].map(([x, y], i) => ['actor', `fg_${i}`, { sprite: 'c14cx_steam', x, y, dir: 'down', lift: 0.1, scale: 1.8, shadow: false, live: 'steam' }]), // 霧が 流れる
    // 光が 道を 下りて いく（文を 読む 間も、ゆっくり 進む）
    ...KINGS_AT.map(([k], i) => ['actor', `l_${k}`, { sprite: C14C_ART.light[k], x: 21.3 + (i % 2) * 0.9, y: 35.2 - i * 0.7, dir: 'down', lift: 0.7, shadow: false, live: 'light' }]),
    ...KINGS_AT.map(([k], i) => ['move', `l_${k}`, [[21.3 + (i % 2) * 0.9, 41.4 - i * 0.5]], { speed: 0.9, keepDir: true, nowait: true }]),
    ...N('四つの光が、その道を落ちていく。\n足元を照らすみたいに。'),
    ['wait', 1600],
    ...KINGS_AT.map(([k]) => ['remove', `l_${k}`]),
    ['bgm', null],
    ['wait', 900],
    ...N('「…ほしい…」\n声は、もう一つだけだった。'),
    ['wait', 1100],
    ...N('とても、とても小さな声。'),
    ...N('「…みんな、来て」'),
    ['wait', 1600],
    ['look', C.x + 0.5, C.y + 0.5],
    ...N('スピカは、布の上から\nお皿をだきしめた。'),
    ...S(SP, '…うん。行くよ。'),
    ...S(KW, '「みんな」、か。\n…よし。だれか、紙と、筆を！'),
    ...S(KL, '一枚では、足りませんわ。'),
    ...S(NO, '…ああ。\n全然、足りない。'),
    ['flag', C14C.act3], ['sync'],
    ...['ap', 't_m', 't_k', ...STEAM.map((_, i) => `st_${i}`), 'fg_0', 'fg_1', 'fg_2', ...KINGS_AT.map(([k]) => `k_${k}`)].map((id) => ['remove', id]),
    ...['c14a_musa', 'c14a_koji', 'qv_a6_host', 'c14a_ratman', 'c14a_apronseat'].map((id) => ['hideNpc', id, false]),
    ['followSeats'],
    ['look'], ['night', false], ['night'],
    ['bgm', C14C_TRACKS.title],
    ['chapter', C14C_TITLE.end, 'クリア！'],
    ['objective', C14C_OBJ.act3],
    ['bgm', 'resume'],
  ];
}

// ───── 案内の 人・物・町の 人 ─────
const partN = (x, k) => C14C_PART[k].filter((f) => x.flag(f)).length;
const GUIDE = {
  water: (x) => S(WD, ...[['ハンドルを回せば、水が来る。水は、待ってくれんぞ！\n石は、おす。横穴は、ふさぐ！', '赤い板は、上げても、すぐ、もどりおる。\n水が近づいてから、上げるんじゃ！'], ['おけは、わしの発明では、ない。\n…じゃが、よう、うくじゃろう。', '次の水路は、長いぞ。\n先に、下見をしておくのも、手じゃ。'], ['最後は、右と左。二本、つなぐんじゃ。\n一人なら、片方ずつで、かまわん。', '小さい流れほど、言うことを、聞かん。\n…大きいダムしか、作ったことが、なくてな。'], ['奥に、だれか、おる。\nわしは…その、機械の相手しか、できん。']][partN(x, 'water')]),
  bread: (x) => S(GR, ...[['走るな。わらの上を、歩け。\nわらは、鳴らない。', 'そった板は、だめだ。\n「ぎしっ」て言ったら、おしまいだ。', '鳴らしても、止まれば、大丈夫。\n…おれは、一時間、止まってたことがある。'], ['荷車が、かたむいて、戸を、ふさいでる。\n右と左、同じ重さにするんだ。'], ['次の部屋は、ネズミが、いる。\nあいつらが、さわぐ時が、チャンスだぞ。'], ['あいつ、荷車に、かくれるぞ。\nかくれたら、みんなで、丸ごと、探すんだ。', '…見つかるのって、\nほんとは、ちょっと、うれしいんだ。']][partN(x, 'bread')]),
  lamp: (x) => S(DR, ...[['火は、持って歩くと、消える。\n置いておけば、となりへ、とんでいく。', '五歩くらいが、限度だ。\nかべの向こうへも、届かない。', '手が、空いていれば、呼べ。\nこうもりが、後ろの明かりを、運ぶ。'], ['角では、曲がり角に、一つ、置くとよい。\n火も、曲がるのは、にがてだ。', '暗闇の手が、火を、消しに来る。\n人が、そばにいれば、近よらない。'], ['次の通りは、長い。\n後ろの明かりを、どんどん、前へ、回すのだ。'], ['奥の子は、周りを、暗くするだろう。\n火か、光で、照らしてやれ。', 'わたしは、目を、つぶっておく。\n…まぶしいのは、にがてなのだ。']][partN(x, 'lamp')]),
  wind: (x) => S(WI, ...[['凧に乗って、行きたい方へ、うちわを、あおぐ。\nそれだけさ。', '岩に当たったら、止まる。\n横へ、よけるんだよ。'], ['ここから先は、上から、ため息が、来る。\n岩の、すぐ後ろに、かくれな。'], ['風鈴が、三つ、あるだろう。\nそばを通って、起こしてやりな。', '三つとも鳴ったら、上のがけだ。'], ['指をさされたら、にげるんじゃないよ。\nどっしり、構えて、受けてやりな。', '…わたしは、五十年、\nそうしてきたからね。']][partN(x, 'wind')]),
};
const TUB = (i, to) => () => {
  const B = WATER_POS.tubs[i], a = to === 'b' ? B.a : B.b, b = to === 'b' ? B.b : B.a, land = { x: b.x + 0.5, y: b.y + (to === 'b' ? 1.5 : -0.5) };
  return [
    ['sfx', 'splash'],
    ['ride', [[a.x + 0.5, a.y + 0.5], [land.x, land.y]], 4.4], ['sync'],
    ['call', async (run) => { if (run.init.map === C14C_MAP.water) run.world.placeSession(run.init, C14C_MAP.water, land.x, land.y, to === 'b' ? 'down' : 'up', true); }],
  ];
};
const LOOKS = {
  c14c_deep: () => N('深い水だ。歩いては渡れない。', 'うかぶ物があれば…。'),
  c14c_gate: () => N('水門だ。水が来ないと動かない。'),
  c14c_shut: () => N('戸の向こうで、かさかさと音がする。\n…まだ、開かない。'),
  c14c_dark: (x) => N('重いさくだ。\n…暗くて、かぎ穴が見えない。', ...(partN(x, 'lamp') ? [] : ['近くの街灯がともれば…。'])),
  c14c_post: () => N('古い街灯だ。\n柱に、小さく「おかえり」とほってある。'),
  c14c_ktable: () => N('四人の王が置いていった、小さな食卓だ。\nお皿が四枚。どれも、ちゃんと洗ってある。'),
  c14c_mill: (x) => N(x.flag(C14C_HOSHI.wind) ? '風車だ。\nごきげんに回っている。' : '風車だ。\nだらりと羽を下ろしている。'),
};
// 町の 人（はじまってから、その 国が 終わるまで／終わった あと）
const TOWN_TALK = {
  c12c_afolk2: ['water', '噴水の見張り番', ['噴水が、「見て、見て」って言うんだ。\n…毎日、見てるんだけどなあ。'], ['噴水が、すっかり元気だ。\n今日は、いつもより、よく見てる。']],
  c13a_tfolk2: ['bread', '町の子ども', ['ぼくのパン、消えちゃった。\nでもね、どんぐりが、置いてあったよ。', '荷車の下にね、足が見えたの。\n見つけたら、かくれちゃった！'], ['パン、もどってきた！\nどんぐり、返さなくちゃ。']],
  c13b_tfolk5: ['lamp', '灯台守', ['旧い通りの方から、「だいじょうぶ」って\n聞こえるんだ。…全然、そう聞こえない。', '暗い所では、火と光が、頼りだよ。'], ['通りの明かりが、もどった。\n…灯台の火も、うれしそうだ。']],
  c13c_tfolk1: ['wind', '風車番のおじさん', ['風車が止まったのは、わしのせいじゃ、ないぞ。\n…だれも、聞いてないか。', '谷の声に、指をさされた、って人がいてね。\n身がまえたら、平気だったそうだ。'], ['いい風だ。\n…だれのおかげか、聞かれたら、困るねえ。']],
};
const NOW_TALK = {
  c14a_musa: (x) => (x.flag(C14C.act3) ? [...S(MU, '紙なら、あるだけ出すわよ！\n…と言っても、包み紙だけど。'), ['shop', 'c14a_stall']] : x.flag(C14C.start) ? [...S(MU, '荷車、貸し賃は、取らないわ。\n…帰りの荷物で、払ってもらうから！'), ['shop', 'c14a_stall']] : null),
  c14a_koji: (x) => (x.flag(C14C.act3) ? S(KO, '王様たち、おかわりまで、したんだぜ。\n…四人で、六ぱい。') : x.flag(C14C.start) ? S(KO, 'スープは、いつでも、熱いぜ。\n…いや、今、ちょっと、こげた。') : null),
  c14a_ratman: (x) => (x.flag(C14C.act3) ? S(GB, 'でけえ声じゃ、言えねえけどよ。\n…おれさまも、泣いたぜ。') : x.flag(C14C.start) ? S(GB, 'ぐう…。むにゃ。\n…ねてねえよ。') : null),
};
const KING_AFTER = {
  water: ['わしの水がめな、枕元に、置いてあるのじゃ。', '…見るか？'], bread: ['どんぐりを、三十一こ、もらったのじゃ。\n…お代には、多すぎるのう。'],
  lamp: ['このごろ、ろうかの明かりを、一つ、減らしましたの。', '暗い時は…\nだれかを、呼べば、よいのですわ。'], wind: ['ウエスティアどのと、毎朝、空を、見回っておる。', '…降りる時だけは、まだ、転ぶがのう。'],
};

// ───── だいほん ─────
const WRAPPED = ['c14a_musa', 'c14a_koji', 'c14a_ratman', ...Object.values(C14C_KING_NPC), ...Object.keys(TOWN_TALK)];
export function c14cScripts(open, OLD = {}) {
  const old = (id, x) => (OLD[id] ? OLD[id](x) : []);
  const out = {
    c14c_table_event: (x) => (open && C14C_HOSHIS.every((f) => x.flag(f)) && !x.flag(C14C.act3) ? tableScene() : []),
    c14c_back: backTalk,
    ...Object.fromEntries(C14C_KEYS.map((k) => [`c14c_cart_${k}`, cartTalk(k)])),
    ...Object.fromEntries(C14C_KEYS.map((k) => [`c14c_guide_${k}`, GUIDE[k]])),
    ...Object.fromEntries(C14C_KEYS.map((k) => [`c14c_hoshi_${k}_event`, (x) => {
      if (!open || !x.flag(C14C.start) || x.flag(C14C_HOSHI[k])) return [];
      return [markTalk(k), ...hoshiScene(k, !seenTalk(x, k))];
    }])),
    ...Object.fromEntries([0, 1].flatMap((i) => [[`c14c_tub${i + 1}a`, TUB(i, 'b')], [`c14c_tub${i + 1}b`, TUB(i, 'a')]])),
    ...LOOKS,
    // 今の 村の 3人: 第2幕の あと 話すと、第3幕の はじまり
    ...Object.fromEntries(Object.entries(NOW_TALK).map(([id, f]) => [id, (x) => {
      if (!open || !x.flag(C14C_NEED)) return old(id, x);
      if (!x.flag(C14C.start)) return startScene();
      return f(x) || old(id, x);
    }])),
    // 四人の 王
    ...Object.fromEntries(C14C_KEYS.map((k) => [C14C_KING_NPC[k], (x) => {
      if (!open || !x.flag(C14C.start)) return old(C14C_KING_NPC[k], x);
      if (x.flag(C14C_HOSHI[k])) return S(C14C_KING[k], ...KING_AFTER[k]);
      if (!x.flag(C14C_ASK[k])) return ASK_SCENE[k]();
      return S(C14C_KING[k], { water: '城の東の庭の、はしごじゃ。\nわしの探し物は…もう少しじゃ。', bread: '城の西の庭の、古い蔵じゃ。\nわしも、すぐ…もぐ…行く。', lamp: '城の東の庭の、門です。\n…わ、わたくしも、行きますとも。', wind: '城の西の庭の、石段じゃ。\n…ほうきは、足が、つかんのう。' }[k]);
    }])),
    ...Object.fromEntries(Object.entries(TOWN_TALK).map(([id, [k, who, a, b]]) => [id, (x) => (!open || !x.flag(C14C.start) ? old(id, x) : S(who, ...(x.flag(C14C_HOSHI[k]) ? b : a)))])),
  };
  for (const id of WRAPPED) if (OLD[id]) for (const p of ['split', 'storyIf']) if (OLD[id][p]) { const f = OLD[id][p]; out[id][p] = f; }
  // 物語の 場面は、その 場に いる 家族みんなで（リーダーが べつの 国に いても 進む）
  const story = (id, when) => { const f = out[id], was = f.storyIf; f.split = true; f.storyIf = (x) => (open && when(x)) || !!was?.(x); };
  for (const id of ['c14a_musa', 'c14a_koji', 'c14a_ratman']) story(id, (x) => x.flag(C14C_NEED) && !x.flag(C14C.start));
  for (const k of C14C_KEYS) story(C14C_KING_NPC[k], (x) => x.flag(C14C.start) && !x.flag(C14C_ASK[k]));
  for (const k of C14C_KEYS) out[`c14c_hoshi_${k}_event`].split = true;
  out.c14c_table_event.split = true;
  return out;
}
const SEEN_KEY = Object.fromEntries(C14C_KEYS.map((k) => [k, `__c14cSeen_${k}`]));
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true }); }];

export const CH14C_STORY_SCRIPTS = ['c14c_table_event', ...C14C_KEYS.map((k) => `c14c_hoshi_${k}_event`)];

// ───── 目標の 行き先・ひとこと・すすみぐあい ─────
const to = (map, p, unless, need) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}), ...(need ? { need } : {}) });
const targetsOf = (k) => [{ npc: C14C_KING_NPC[k], unless: C14C_ASK[k] }, to(C14C_TOWN[k], C14C_DOOR[k], C14C_HOSHI[k], C14C_ASK[k]), to(C14C_MAP[k], POS[k].boss, C14C_HOSHI[k], C14C_ASK[k])];
export const CH14C_OBJECTIVE_TARGETS = {
  [C14C_OBJ.go]: [to(NOW, { x: C14C_CARTS.bread.x + 2, y: C14C_CARTS.bread.y })],
  ...Object.fromEntries(LEFTS.map((L) => [leftText(L), L.flatMap(targetsOf)])),
  [C14C_OBJ.table]: [to(NOW, { x: TP.feast.x + 11, y: TP.feast.y })],
  [C14C_OBJ.act3]: [to(NOW, { x: 21, y: 38 })],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
const LEFT_TALK = T4('四つの国だ。手分けをしても、いいな。', '荷車、貸し切りだぜ！　次は、どこだ？', 'まず、お城で、話を聞いてみましょう。', 'おうさまに、あいにいこう！');
export const CH14C_OBJECTIVE_TALK = {
  [C14C_OBJ.go]: T4('ポケット団が、荷車を並べている。見に行こう。', '荷車だ！　おれが、引っ張るぜ！', 'ムーサさんたちが、呼んでいますよ。', 'くるまが、よっつ！'),
  ...Object.fromEntries(C14C_LEFT_ALL.map((t) => [t, LEFT_TALK])),
  [C14C_OBJ.table]: T4('四つとも、谷へもどった。食卓へ、帰ろう。', '腹がへったな！　…みんなで、食おうぜ。', '王様たちも、来ているそうですよ。', 'ごはん、みんなで、たべるの！'),
  [C14C_OBJ.act3]: T4('谷の一番下…。支度を、しておこう。', '待ってろよ。全員、連れてくぜ！', '手紙を、たくさん、書きましょうね。', 'みんな、くるよって、おしえてあげたい！'),
};
export const CH14C_PROGRESS = [
  [C14C_NEED, C14C_OBJ.go],
  ...LEFTS.map((L) => [(c) => !!c.flags?.[C14C.start] && C14C_KEYS.every((k) => L.includes(k) === !c.flags?.[C14C_HOSHI[k]]), leftText(L)]),
  [(c) => !!c.flags?.[C14C.start] && C14C_HOSHIS.every((f) => c.flags?.[f]), C14C_OBJ.table],
  [C14C.act3, C14C_OBJ.act3],
];

// ───── story-c14.js の applyCh14 から: だいほんを まぜる（第2幕の あと）─────
const OLD = new WeakMap();
export function applyCh14c(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  const old = Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]?.c14cWrap ? OLD.get(SCRIPTS)?.[k] : SCRIPTS[k]]));
  OLD.set(SCRIPTS, old);
  const add = c14cScripts(open, old);
  for (const k of WRAPPED) add[k].c14cWrap = true;
  Object.assign(SCRIPTS, add);
  for (const id of CH14C_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
mergeBossHints({}, {
  retry: Object.fromEntries(C14C_KEYS.map((k) => [C14C_BATTLE[k], `c14c_hoshi_${k}_event`])),
  who: Object.fromEntries(C14C_KEYS.map((k) => [C14C_BATTLE[k], NO])),
});
export { HO };
