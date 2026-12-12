// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第3幕「水をためる国」（第122回 A班: 世界と 物語）の だいほん
// （data/story-c12.js の applyCh12 で まぜる。applyCh12c）
// ※ ネタバレ注意（docs/plan-part4.md の 8）
// 0 しおさいの 港の 東の さく（題の 画面。c12c_start）→ かれ川の 道 → かれ川の 村（空っぽの 井戸。c12c_village）
//   → 1 水の 都 アクアリア（手紙の 子 ミオ。c12c_mio）→ 2 都の 城の ミズハ王（c12c_king。ダムの 戸が 開く）
//   → 3 大ダム（レバーで シャッター・中ボス c12c_bubble）→ 4 制御室（ボス c12c_waidam）
//   → 5 水門を 半分だけ 開ける（c12c_flow）→ かれ川の 村の 井戸が あふれる・王は おこって いる（c12_act3）
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c12c-flags.js の C12C_TRACKS）
// ※ story.js・story-c9*.js〜story-c12.js を import しない（story-c12.js から 読まれる。幕が 開いて いるかは applyCh12c の 引数で もらう）
// ※ 守る こと（8-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品・人物の 名前を 使わない。新しい なぞの しくみは 入れない。せりふは 1行 32字・2行 まで
import { C12C, C12C_ACT0, C12C_TRACKS, C12C_BATTLE, C12C_ACT_TITLE, C12C_SHOP } from '../maps/c12c-flags.js?v=a0bfb042960f';
import {
  C12C_MAP, C12C_MARK, C12C_MIO, C12C_KING, C12C_DOCTOR_SHORT, C12C_BUBBLE_NAME, C12C_GRANNY, C12C_BOSS_MON, C12C_PORT,
} from '../maps/c12c-names.js?v=a0bfb042960f';
import { FIELD_POS12C, VILLAGE_POS12C, CAPITAL_POS12C, DAM_POS12C, SPILL12C } from '../maps/c12c-rows.js?v=a0bfb042960f';
import { SPICA_NAME } from '../maps/c9a-flags.js?v=a0bfb042960f';
import { MONSTERS } from './monsters.js?v=a0bfb042960f';
import { mergeBossHints } from './boss-hints.js?v=a0bfb042960f';
import { innSteps } from './inn.js?v=a0bfb042960f';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const MI = C12C_MIO;
const KI = C12C_KING;
const WD = C12C_DOCTOR_SHORT;
const BB = C12C_BUBBLE_NAME;
const SUI = C12C_GRANNY;
const HA = 'まとめ役のハマばあ';
const SOL = '都の兵士';
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const FIELD = C12C_MAP.field;

// ───── 題の 画面（8-1 の 場面 0）─────
export const C12C_TITLE = { chapter: '第1章　海の向こうへ', act: `第3幕　${C12C_ACT_TITLE}` };
export const c12cTitleSteps = () => [['chapter', C12C_TITLE.chapter, C12C_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ）─────
export const C12C_OBJ = {
  go: '水の国の都へ行こう', // 第2幕 クリアの 目標（前の 文「…（続きはアップデートで！）」から なおす）
  start: 'かれた川の道を、東へ進もう',
  village: '川を上って、水の都へ行こう',
  mio: '都の北の、お城へ行こう',
  king: '都の北の、大ダムへ行こう',
  bubble: '大ダムの一番下の、制御室へ進もう',
  waidam: '制御室の、水門の機械を調べよう',
  flow: 'かれ川の村へ、もどろう',
  act3: '水の国の王に会いに行こう（続きはアップデートで！）',
};
export const C12C_OBJ_ALL = Object.values(C12C_OBJ);
export function objective12c(has) {
  for (const k of ['act3', 'flow', 'waidam', 'bubble', 'king', 'mio', 'village', 'start']) if (has(C12C[k])) return C12C_OBJ[k];
  return C12C_OBJ.go;
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective12c((f) => !!run.owner.char.flags?.[f])]]); }];

// パーティー全員で 見る イベント
export const CH12C_STORY_SCRIPTS = ['c12c_start_event', 'c12c_to_field', 'c12c_village_event', 'c12c_mio_event', 'c12c_king_event', 'c12c_king', 'c12c_inside_event', 'c12c_bubble_event',
  'c12c_waidam_event', 'c12c_panel', 'c12c_end_event', 'c12c_well', 'c12c_granny'];

// ───── 行き来 ─────
const F = FIELD_POS12C;
const toField = (p = F.arrive, dir = 'right') => [['fade', 'out'], ['teleport', FIELD, p.x + 0.5, p.y + 0.5, dir], ['bgm', C12C_TRACKS.field], ['fade', 'in']];

// ───── 0 しおさいの 港の 東の さく → かれ川の 道 ─────
function startScene(title) {
  return [
    ['bgm', null],
    ...N('港の、東のさくの前。\nこの先は、水の国だ。'),
    ...S(HA, '水の国の都へ、行くのかい。\n川ぞいの道を、ずっと、東だよ。'),
    ...S(HA, '途中に、小さな村がある。\n…あの村も、水には、困ってるはずさ。'),
    ...S(NO, '川を、さか上れば、\n水の国の都、か。'),
    ...S(SP, '手紙の子に…\n会えるかな。'),
    ['sfx', 'key'],
    ...N('さくを、開けた。'),
    ['flag', C12C.start], ['sync'],
    ['bgm', C12C_TRACKS.open],
    ...title(),
    ...toField(),
    ...N('かれた川に、そった、谷の道。\n川の底は、ひびわれて、白く、かわいている。'),
    ...N('（道を、東へ進もう。\n西のはしから、しおさいの港へ、もどれるよ）'),
    ['objective', C12C_OBJ.start],
    ['bgm', 'resume'],
  ];
}

// ───── 0 かれ川の 村（空っぽの 井戸）─────
function villageScene() {
  const V = VILLAGE_POS12C, Q = { x: V.arriveW.x + 3, y: V.arriveW.y };
  return [
    ['bgm', null],
    ...N('小さな村に、着いた。'),
    ['look', V.well.x + 0.5, V.well.y + 1],
    ...N('村の、真ん中の、井戸は…\n空っぽだった。'),
    ...S('畑のおじさん', '旅の人かい？\n…見てのとおり、水が、ないんだ。'),
    ['look'],
    ['actor', 'sui_v', { sprite: 'onsen_granny', x: Q.x + 0.5, y: Q.y + 0.5, dir: 'left' }],
    ['bgm', C12C_TRACKS.village],
    ...S(SUI, 'まあまあ、遠くから、よう来なさった。\nここは、かれ川の村じゃ。'),
    ...S(SUI, '都に、大きなダムが、できてから、\n川も、井戸も、かれてしもうた。'),
    ...S(NO, '水の国の、都から、手紙が、\n海まで、流れてきたんだ。'),
    ...S(SUI, '手紙…？\nもしや、ミオの…？'),
    ...S(SUI, 'ミオは、わしの孫じゃ。都に、住んどる。\n優しい、子でなあ。'),
    ...S(SUI, '都は、この道を、東へ行った先じゃ。\nミオに、会ったら…'),
    ...S(SUI, 'ばあちゃんは、元気じゃと、\n伝えておくれ。'),
    ...S(SP, 'うん。\nきっと、伝えるね。'),
    ['remove', 'sui_v'],
    ['flag', C12C.village], ['sync'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 1 水の 都（手紙の 子 ミオ）─────
function mioScene() {
  const A = CAPITAL_POS12C, M = { x: A.arrive.x + 4, y: A.arrive.y };
  return [
    ['bgm', null],
    ...N('ここが…\n水の都、アクアリア！'),
    ['bgm', C12C_TRACKS.capital],
    ['look', 20, 16],
    ...N('町じゅうに、水路が流れ、\n噴水が、きらきら、光っている。'),
    ['look'],
    ...S(SP, '下の村は、からからだったのに…。'),
    ...S(NO, '同じ、川の水の、はずなのにな。'),
    ['actor', 'mio_a', { sprite: 'c12c_mio', x: M.x + 0.5, y: M.y + 0.5, dir: 'left' }],
    ...S(MI, '…ねえ。\nもしかして、海の向こうの人？'),
    ...S(NO, 'ああ。流れついた、手紙を読んで、\n海を、越えてきたんだ。'),
    ...S(MI, '本当に…届いたんだ！\nわたし、ミオ。あの手紙を、書いたの。'),
    ...S(MI, 'ダムの、水を流す、小さな穴に、\nびんに入れて、こっそり、流したの。'),
    ...S(SP, 'かれ川の村の、スイおばあちゃん…\n「元気だ」って、言ってたよ。'),
    ...S(MI, 'おばあちゃん…！\nよかった…。'),
    ...S(MI, '村の井戸が、かれたって、聞いて、\nずっと、心配だったの。'),
    ...S(MI, '都には、水が、いっぱいあるのに。\n…王様が、ダムに、ためてるの。'),
    ...S(MI, 'お願い。王様に、会って。\nお城は、都の、北だよ。'),
    ['remove', 'mio_a'],
    ['flag', C12C.mio], ['sync'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 2 王の 話（都の 城）─────
function kingScene() {
  const K = CAPITAL_POS12C.king, M = { x: K.x + 1, y: K.y + 4 };
  return [
    ['bgm', null],
    ['look', K.x + 0.5, K.y + 1],
    ...S(SOL, 'ミズハ王様の、おなりー！'),
    ...S(KI, 'よく来た、海の向こうの、旅の人。\nわしが、水の国の王、ミズハじゃ。'),
    ...S(NO, '川の下の村が、水に、困っている。\nダムの水を、流してほしい。'),
    ...S(KI, '…それは、できん。'),
    ['bgm', C12C_TRACKS.capital],
    ...S(KI, '昔、この国に、大ひでりが、あった。\n雨が、一年も、ふらなかった。'),
    ...S(KI, '都の人が、のどが、かわいて、\nたくさん、倒れた。'),
    ...S(KI, 'もう、あんな思いは、させたくない。\nだから、水は、全部、ためるのじゃ。'),
    ...S(SP, 'でも…村の人も、困ってるよ。'),
    ...S(KI, '…分かっておる。\n分かっておるが…こわいのじゃ。'),
    ...S(KI, 'ダムは、天才、ドクター・ワイダムが、\n作ってくれた。'),
    ...S(KI, '水門のことは、全部、ワイダムに、\n任せておる。…下がってよいぞ。'),
    ...N('王様は、だまって、目を、閉じた。'),
    ['actor', 'mio_k', { sprite: 'c12c_mio', x: M.x + 0.5, y: M.y + 0.5, dir: 'up' }],
    ...S(MI, '…王様、本当は、優しいの。\nひでりが、こわいだけなの。'),
    ...S(MI, 'ダムの、点検の戸…わたし、\n開け方、知ってる。開けておくね！'),
    ...S(NO, 'ワイダムに、会って、話そう。\nダムは、都の北だ。'),
    ['remove', 'mio_k'],
    ['flag', C12C.king], ['sync'],
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 3 大ダム（はじめて 入った・レバー・シャッター）─────
const insideSteps = () => [
  ...N('ごうん、ごうん…\n大きな機械の音が、ひびいている。'),
  ...S(NO, 'ここが、大ダムの中か。'),
  ...S(SP, 'あちこちに、シャッターが、ある…\nレバーで、開くのかな？'),
  ['flag', C12C_MARK.inside], ['sync'],
];
const leverSteps = (mark) => (x) => (x.flag(mark) ? N('レバーは、もう、下りている。\nランプが、緑に、光っている。') : [
  ...N('赤いレバーだ。\nシャッターと、つながっているようだ。'),
  ['choice', 'レバーを、引いてみる？', ['引く', 'やめておく'], [[
    ['sfx', 'key'],
    ...N('ガシャン！'),
    ['flag', mark], ['sync'],
    ['sfx', 'rumble'],
    ...N('シャッターが、ガラガラと、上がった！'),
  ], []]],
]);
const shutterTalk = () => N('分厚い、鉄のシャッターだ。\nどこかの、レバーで、開きそうだ。');
const pumpTalk = () => N('大きなポンプだ。\nゴウンゴウンと、うなっている。');

// ───── 3 中ボス（あわの ロボ）─────
function bubbleScene(first) {
  const B = DAM_POS12C[2].bubble;
  return [
    ['bgm', null],
    ['look', B.x + 0.5, B.y],
    ...(first ? [
      ...N('部屋の中で、大きな、あわが、\nふわふわと、うかんでいる。'),
      ...N('あわの中に…何か、いる！'),
      ...S(BB, 'ボクは、バブルボーイ！\nワイダムさまの、自慢のロボさ！'),
      ...S(BB, 'ここから先は、通さないよ。\nあわで、くるんで、追い返す！'),
      ...S(NO, 'ロボットか…来るぞ！'),
    ] : [
      ...S(BB, 'また、来たの？\n今度こそ、あわで、くるんじゃうぞ！'),
    ]),
    ...showMon(C12C_BOSS_MON.bubble),
    ['bgm', C12C_TRACKS.bubble],
    ['battle', C12C_BATTLE.bubble],
    ['showMon', null],
    ['bgm', null],
    ...S(BB, 'ぷしゅー…\nあわが、全部、はじけちゃった…。'),
    ...S(BB, 'ワイダムさまー！\n助けてー！'),
    ['sfx', 'run'],
    ...N('バブルボーイは、ころころと、\n転がって、にげていった。'),
    ['flag', C12C.bubble], ['sync'],
    ...S(NO, '下への、階段だ。\n制御室は、この下か。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 4 ボス（制御室）─────
function waidamScene(first) {
  const W = DAM_POS12C[4].machine, C = { x: W.x + 3, y: W.y };
  return [
    ['bgm', null],
    ['look', W.x + 0.5, W.y],
    ...(first ? [
      ...N('大きな機械が、ずらりと、並ぶ部屋。\n真ん中に、白衣の、おじいさんが、いた。'),
      ...S(WD, 'ほう！\nわしのダムに、お客とは、めずらしい。'),
      ...S(WD, 'わしこそ、天才！\nドクター・ワイダムじゃ！'),
      ...S(NO, '水門を、開けてくれ。\n川の下の村が、かれてるんだ。'),
      ...S(WD, 'ことわる！'),
      ['bgm', C12C_TRACKS.waidam],
      ...S(WD, 'わしのダムは、水を、\n1てきも、のがさん！'),
      ...S(WD, '天才だからな！\nわっはっはっは！'),
      ...S(SP, 'それ…\n自慢すること？'),
      ...S(WD, 'ええい、邪魔を、するなら…\n出でよ、ワイダムマシン！'),
      ['sfx', 'rumble'], ['shake'],
      ...N('大きな機械が、ガシャン、ガシャンと、\n立ち上がった！'),
    ] : [
      ...S(WD, 'また、来おったか！\nワイダムマシン、もう一度じゃ！'),
    ]),
    ...showMon(C12C_BOSS_MON.waidam),
    ['bgm', C12C_TRACKS.waidam],
    ['battle', C12C_BATTLE.waidam],
    ['showMon', null],
    ['bgm', null],
    ['sfx', 'rumble'], ['shake'],
    ...N('ワイダムマシンから、\nけむりが、もくもくと、上がった。'),
    ...S(WD, 'ぬぬぬ…！\nわしの、最高の、マシンが…！'),
    ['flag', C12C.waidam], ['sync'],
    ['actor', 'cap_w', { sprite: 'c12c_capsule', x: C.x + 0.5, y: C.y, dir: 'down' }],
    ...S(WD, 'お、おぼえておれー！'),
    ['sfx', 'run'],
    ['move', 'cap_w', [[C.x, C.y - 5]]],
    ['remove', 'cap_w'],
    ...N('ワイダムは、空飛ぶ、カプセルで、\nにげていった…。'),
    ...S(NO, 'あの機械で、水門を、\n開けられるはずだ。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 5 水門を 半分だけ 開ける（制御室の 制御盤）─────
function flowScene() {
  const P = DAM_POS12C[4].panel[0], C = { x: P.x + 3, y: P.y + 3 };
  return [
    ['bgm', null],
    ['look', P.x + 1, P.y + 1],
    ...N('大きな、水門の、レバーだ。'),
    ...S(NO, '全部、開けたら…今度は、\n都の水が、なくなってしまう。'),
    ...S(SP, 'じゃあ…半分こ、しよう？\n村にも、都にも、水が、行くように。'),
    ['choice', '水門を、どれだけ、開ける？', ['半分だけ開ける', '全部開ける'], [[], S(NO, '待て。都の人も、水がないと、困る。\n…半分にしよう。')]],
    ['sfx', 'rumble'], ['shake'],
    ...N('ごごごご…！\n水門が、ゆっくり、半分だけ、開いた！'),
    ['flag', C12C.flow], ['sync'],
    ['bgm', C12C_TRACKS.flow],
    ...N('ざあああ…と、\n水の、流れる音が、ひびきだした。'),
    ['actor', 'cap_f', { sprite: 'c12c_capsule', x: C.x + 0.5, y: C.y, dir: 'down' }],
    ...S(WD, 'な、何をしたー！\nわしの、ダムにー！'),
    ...S(WD, '…む？\n水の、勢いが、ダムの、かべに…'),
    ...S(WD, '半分の方が、ダムに、優しい…だと？'),
    ...S(WD, 'ふ、ふん！\n今日は、このくらいに、しておいてやる！'),
    ['move', 'cap_f', [[C.x, C.y - 5]]],
    ['remove', 'cap_f'],
    ...toField(F.look, 'up'),
    ['look', SPILL12C.x + 1, SPILL12C.y1],
    ...N('ダムから、水が、流れ落ちる。\nかれていた川に、水が、もどっていく…！'),
    ...S(SP, '川が…\n生き返ったみたい！'),
    ...S(NO, '村へ、行ってみよう。'),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 5 かれ川の 村の 井戸が あふれる・王は おこって いる ─────
//   act3Obj … さいごの 目標（第4幕が 開くと「続きは…」の ない 文。data/story-c12.js）
function endScene(act3Obj = C12C_OBJ.act3) {
  const V = VILLAGE_POS12C, Q = { x: V.well.x, y: V.well.y + 3 };
  return [
    ['bgm', null],
    ...N('かれ川の村へ、もどってきた。'),
    ['look', V.well.x + 0.5, V.well.y + 1],
    ['sfx', 'splash'],
    ...N('ごぼっ…ごぼごぼっ…！\n井戸から、水が、あふれている！'),
    ['bgm', C12C_TRACKS.flow],
    ...S('畑のおじさん', '水だ！\n水が、もどったぞー！'),
    ...S('村の子ども', 'わーい！\nつめたーい！'),
    ['actor', 'sui_e', { sprite: 'onsen_granny', x: Q.x - 1 + 0.5, y: Q.y + 0.5, dir: 'up' }],
    ...S(SUI, 'ああ…なんと、ありがたい…。\nありがとうよ、旅の人。'),
    ['actor', 'mio_e', { sprite: 'c12c_mio', x: Q.x + 2 + 0.5, y: Q.y + 0.5, dir: 'left' }],
    ...S(MI, 'おばあちゃーん！'),
    ...S(SUI, 'ミオ！\nまあまあ、こんな所まで…。'),
    ...S(MI, 'みんなが、ダムの水を、\n半分こ、してくれたの！'),
    ['sfx', 'run'],
    ['actor', 'sol_e', { sprite: 'palace_guard', x: Q.x + 4 + 0.5, y: Q.y - 1 + 0.5, dir: 'left' }],
    ...S(SOL, 'た、大変だ！\nミズハ王様が、たいそう、おこっておられる！'),
    ...S(SOL, '水門を、勝手に、開けた者は、\nすぐに、城へ、来るように、と！'),
    ['remove', 'sol_e'],
    ...S(MI, '…王様、こわいんだ。\nまた、ひでりが、来るって。'),
    ...S(NO, '王様と、話をしよう。\nもう一度、ちゃんと。'),
    ...S(SP, 'うん。\n水は、みんなのもの、だもんね。'),
    ['remove', 'sui_e'], ['remove', 'mio_e'],
    ['flag', C12C.act3], ['sync'],
    ['look'],
    ['objective', act3Obj],
    ['bgm', 'resume'],
  ];
}

// ───── 人・しらべる 物 ─────
const grannyTalk = (act3Obj) => (x) => {
  if (x.flag(C12C.act3)) return S(SUI, '井戸の水で、お茶を、いれたよ。\n…ミオと、のむお茶は、おいしいのう。');
  if (x.flag(C12C.flow)) return endScene(act3Obj);
  if (x.flag(C12C.mio)) return S(SUI, 'ミオに、会えたかい。\n…そうかい、そうかい。');
  if (x.flag(C12C.village)) return S(SUI, 'ミオに、会ったら、\nばあちゃんは、元気じゃと、伝えておくれ。');
  return S(SUI, 'まあまあ、旅の人かい。');
};
const wellTalk = (act3Obj) => (x) => {
  if (x.flag(C12C.act3)) return N('井戸から、すんだ水が、\nこんこんと、湧き出ている。');
  if (x.flag(C12C.flow)) return endScene(act3Obj);
  return N('空っぽの、井戸だ。\nのぞきこんでも、底は、からから。');
};
function mioTalk(x) {
  if (x.flag(C12C.act3)) return S(MI, 'しばらく、おばあちゃんの家に、いるの。\n…王様と、ちゃんと、話してね。');
  if (x.flag(C12C.flow)) return S(MI, 'おばあちゃんの村…\n水、もどったかな。');
  if (x.flag(C12C.king)) return S(MI, 'ダムの、点検の戸は、開けておいたよ！\n都の、北だよ。');
  return S(MI, 'お城は、都の、北だよ。\n王様に、会ってね。');
}
function kingTalk(open) {
  return (x) => {
    if (!open || !x.flag(C12C.mio)) return S(KI, 'わしが、水の国の王、ミズハじゃ。');
    if (!x.flag(C12C.king)) return kingScene();
    if (x.flag(C12C.act3)) return [...S(KI, '……。'), ...N('王様は、だまって、背を向けた。\n（続きは、アップデートで！）')];
    if (x.flag(C12C.flow)) return S(KI, '……水の音が、する。\n…だれが、水門を…。');
    return S(KI, '水門のことは、ワイダムに、聞け。\n…わしは、こわいのじゃ。');
  };
}
const guardTalk = (gate) => (x) => {
  if (x.flag(C12C.act3)) return S(SOL, '王様は、たいそう、おこっておられる。\n…でも、少し、ほっとしたお顔だった。');
  return S(SOL, gate ? 'ここは、ミズハ王様の、お城だ。' : '王様の、前だ。\n失礼の、ないように。');
};
const doorTalk = (x) => [
  ...N('大きな、鉄の戸だ。\nかたく、しまっている。'),
  ...(x.flag(C12C.mio) ? S(NO, 'ダムの中へ、入るには…\nまず、王様に、会おう。') : []),
];
function panelTalk(x) {
  if (x.flag(C12C.flow)) return N('水門は、半分だけ、開いている。\n…ちょうど、いい流れだ。');
  if (x.flag(C12C.waidam)) return flowScene();
  return N('たくさんの、ボタンと、ランプ…\n今は、さわれない。');
}
const VFOLK = [
  ['畑のおじさん', (x) => (x.flag(C12C.flow) ? '水が、もどった！\nこれで、畑に、水を、やれるぞ！' : '畑も、からから。\n…今年は、何も、とれんかもしれん。')],
  ['水くみの子ども', (x) => (x.flag(C12C.flow) ? '井戸の水、冷たくて、おいしいよ！' : '水くみは、遠くの、小さな泉まで。\n毎日、行ったり、来たり。')],
  ['畑のおばさん', (x) => (x.flag(C12C.flow) ? '川の音が、聞こえるって、\nいいもんだねえ。' : '昔は、この川で、魚が、とれたのよ。')],
  ['村の子ども', (x) => (x.flag(C12C.flow) ? '川で、水遊び、できるね！' : '井戸が、かれて、\n水遊びも、できないの。')],
];
const AFOLK = [
  ['水路の船頭', (x) => (x.flag(C12C.flow) ? '水路の水が、少し、へったよ。\n…でも、まあ、困るほどじゃない。' : '都の水路は、全部、ダムから。\n水は、いくらでも、あるのさ。')],
  ['噴水の見張り番', () => '噴水は、都の、自慢だ。\n…下の村のことは、あまり、考えたことがなかった。'],
  ['都の子ども', () => 'ミオちゃんは、いつも、\nダムの方を、見てるんだ。'],
  ['都のおばあさん', () => '昔の、大ひでりは、こわかった…。\n王様の、気持ちも、分かるのよ。'],
  ['旅の学者', () => '大陸には、四つの王国がある。\n水の国は、その一つだね。'],
  ['都の大工', (x) => (x.flag(C12C.king) ? 'ワイダム博士は、天才だが、\nがんこでなあ。' : '大ダムは、ワイダム博士が、\n作ったのさ。')],
];

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c12c-flags.js の PART4_C12C_OPEN）。false の 間は 港の 東の さくも 今の まま
//   act3Obj … 第3幕の さいごの 目標の 文（第4幕が 開くと かわる。data/story-c12.js）
export function c12cScripts(title, open, SCRIPTS0 = {}, act3Obj = C12C_OBJ.act3) {
  const old = (id) => SCRIPTS0[id];
  const going = (x) => open && x.flag(C12C_ACT0);
  const out = {
    c12c_start_event: (x) => (going(x) && !x.flag(C12C.start) ? startScene(title) : []),
    c12c_to_field: (x) => (x.flag(C12C.start) ? toField() : []),
    // しおさいの 港の 東の かんばん（第2幕の 台本を つつむ）
    c12b_gate_sign: (x) => {
      if (!going(x)) return old('c12b_gate_sign') ? old('c12b_gate_sign')(x) : [];
      if (!x.flag(C12C.start)) return startScene(title);
      return N('この先、かれ川の道。\n水の国の都へ、続いている。');
    },
    c12c_village_event: (x) => (open && x.flag(C12C.start) && !x.flag(C12C.village) ? villageScene() : []),
    c12c_well: wellTalk(act3Obj),
    c12c_granny: grannyTalk(act3Obj),
    c12c_chief: (x) => S('村長のカワベ', x.flag(C12C.flow) ? '井戸に、水が、もどった…！\n村の、みんなを代表して、お礼を言う。' : '都に、何度も、水をたのみに、行った。\n…でも、門前ばらいじゃ。'),
    c12c_inn: (x) => innSteps('宿屋のおじさん', 600, x),
    ...Object.fromEntries(VFOLK.map(([who, fn], i) => [`c12c_vfolk${i + 1}`, (x) => S(who, fn(x))])),
    c12c_mio_event: (x) => (open && x.flag(C12C.village) && !x.flag(C12C.mio) ? mioScene() : []),
    c12c_mio: mioTalk,
    c12c_king_event: (x) => (open && x.flag(C12C.mio) && !x.flag(C12C.king) ? kingScene() : []),
    c12c_king: kingTalk(open),
    c12c_guard1: guardTalk(true),
    c12c_guard2: guardTalk(false),
    c12c_arms: () => [['shop', C12C_SHOP.arms]],
    c12c_tools: () => [['shop', C12C_SHOP.tools]],
    c12c_inn_a: (x) => innSteps('宿屋のおかみ', 800, x),
    ...Object.fromEntries(AFOLK.map(([who, fn], i) => [`c12c_afolk${i + 1}`, (x) => S(who, fn(x))])),
    c12c_dam_door: doorTalk,
    c12c_inside_event: (x) => (x.flag(C12C.king) && !x.flag(C12C_MARK.inside) ? insideSteps() : []),
    c12c_lever2: leverSteps(C12C_MARK.lever2),
    c12c_lever4: leverSteps(C12C_MARK.lever4),
    c12c_shutter: shutterTalk,
    c12c_pump: pumpTalk,
    c12c_bubble_event: (x) => (x.flag(C12C.king) && !x.flag(C12C.bubble) ? bubbleScene(!seenTalk(x, 'bubble')) : []),
    c12c_waidam_event: (x) => (x.flag(C12C.king) && !x.flag(C12C.waidam) ? waidamScene(!seenTalk(x, 'waidam')) : []),
    c12c_panel: panelTalk,
    c12c_panel_small: () => N('ランプが、ちかちかと、光っている。'),
    c12c_end_event: (x) => (x.flag(C12C.flow) && !x.flag(C12C.act3) ? endScene(act3Obj) : []),
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const k of ['c12c_bubble_event', 'c12c_waidam_event']) {
    const f = out[k], key = k.includes('bubble') ? 'bubble' : 'waidam';
    out[k] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
const SEEN_KEY = { bubble: '__c12cBubbleSeen', waidam: '__c12cWaidamSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── 目標の 行き先（quest-targets.js）─────
const at = (map, p) => ({ map, x: p.x, y: p.y });
const V = VILLAGE_POS12C, A = CAPITAL_POS12C, D = DAM_POS12C;
export const CH12C_OBJECTIVE_TARGETS = {
  [C12C_OBJ.go]: [at(C12C_PORT, { x: 27, y: 9 })],
  [C12C_OBJ.start]: [at(FIELD, F.villageW[0]), at(C12C_MAP.village, { x: V.sceneW.x + 1, y: V.sceneW.y + 1 })],
  [C12C_OBJ.village]: [at(FIELD, F.capital[0]), at(C12C_MAP.capital, { x: A.scene.x + 1, y: A.scene.y + 2 })],
  [C12C_OBJ.mio]: [at(C12C_MAP.capital, { x: A.kingScene.x + 2, y: A.kingScene.y }), { npc: 'c12c_king' }],
  [C12C_OBJ.king]: [at(FIELD, F.door[0]), at(C12C_MAP.dam1, D[0].down[0]), at(C12C_MAP.dam2, D[1].down[0]),
    at(C12C_MAP.dam3, { x: D[2].scene.x + 5, y: D[2].scene.y })],
  [C12C_OBJ.bubble]: [at(C12C_MAP.dam3, D[2].down[0]), at(C12C_MAP.dam4, D[3].down[0]), at(C12C_MAP.control, { x: D[4].scene.x + 6, y: D[4].scene.y })],
  [C12C_OBJ.waidam]: [at(C12C_MAP.control, { x: D[4].panel[0].x, y: D[4].panel[0].y + 1 })],
  [C12C_OBJ.flow]: [at(FIELD, F.villageE[0]), at(C12C_MAP.village, V.well), at(C12C_MAP.village, { x: V.sceneE.x + 1, y: V.sceneE.y + 1 })],
  [C12C_OBJ.act3]: [at(C12C_MAP.capital, { x: A.kingScene.x + 2, y: A.kingScene.y })],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH12C_OBJECTIVE_TALK = {
  [C12C_OBJ.go]: T4('港の東のさくの先が、水の国。手紙の子が、待っている。', '水の国へ、行こうぜ！　東のさくの先だ！',
    'しおさいの港の、東のさくから、行けるそうですよ。', 'おてがみのこに、あいたい！'),
  [C12C_OBJ.start]: T4('かれた川の道を、東へ。途中に、村がある。', '川が、空っぽだぜ…。とにかく、東だ！',
    '道の、途中に、小さな村が、あるそうですよ。', 'かわ、かわいてるね…。'),
  [C12C_OBJ.village]: T4('川を上った先が、水の都。ミオに、会いに行こう。', '都まで、ひとっ走りだぜ！',
    'スイおばあちゃんの、お孫さんに、伝言ですね。', 'ミオちゃんに、あいたい！'),
  [C12C_OBJ.mio]: T4('都の北の、お城。王様に、話を聞こう。', '王様に、ガツンと、言ってやろうぜ！',
    'お城は、噴水の広場の、北ですよ。', 'おうさまに、あうの？'),
  [C12C_OBJ.king]: T4('都の北の、大ダム。点検の戸から、入ろう。', 'ダムの中へ、乗り込もうぜ！',
    'ミオさんが、戸を、開けてくれたそうですよ。', 'ダム、おおきいね！'),
  [C12C_OBJ.bubble]: T4('ダムの、一番下に、制御室が、あるはずだ。', '天才博士に、会いに行こうぜ！',
    'シャッターは、レバーで、開けられますね。', 'ロボット、こわいよう…。'),
  [C12C_OBJ.waidam]: T4('制御室の、機械で、水門を、開けよう。', '水門、開けちまおうぜ！',
    '全部、開けると、都が、困りますね…。', 'みず、ながしてあげよう！'),
  [C12C_OBJ.flow]: T4('川に、水が、もどった。村へ、行こう。', '村のみんな、喜んでるぜ、きっと！',
    'かれ川の村は、川を、下った先ですね。', 'むらに、いってみよう！'),
  [C12C_OBJ.act3]: T4('王様は、ひでりが、こわいんだ。ちゃんと、話そう。', '王様、おこってるってさ…。どうする？',
    '王様とも、水を、分け合えると、いいですね。', 'おうさま、こわいの？'),
};

// ───── すすみぐあい（progress.js。story-c12.js の CH12_PROGRESS。第2幕の あとに 足す）─────
export const CH12C_PROGRESS = [[C12C_ACT0, C12C_OBJ.go], ...['start', 'village', 'mio', 'king', 'bubble', 'waidam', 'flow', 'act3'].map((k) => [C12C[k], C12C_OBJ[k]])];

// ───── story-c12.js の applyCh12 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C12C_OPEN）
//   act3Obj … 第3幕の さいごの 目標の 文（第4幕が 開くと かわる。data/story-c12.js）
const WRAPPED = ['c12b_gate_sign'];
const OLD = new WeakMap();
export function applyCh12c(SCRIPTS, STORY_SCRIPTS, { title = c12cTitleSteps, open = false, act3Obj = C12C_OBJ.act3 } = {}) {
  // 前の 台本を つつむ（2回 まぜても、もとの 台本を 1回だけ つつむ）
  if (!OLD.has(SCRIPTS)) OLD.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c12cScripts(title, open, OLD.get(SCRIPTS), act3Obj));
  for (const id of CH12C_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
  // 港の 東の かんばんは、幕が 開いた あとだけ 場面 0 に なる（閉じて いる 間は 今の まま）
  if (open) STORY_SCRIPTS.add('c12b_gate_sign');
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   中ボス … 3階の 部屋の 入口 / ボス … 制御室の 真ん中
mergeBossHints({}, {
  retry: { [C12C_BATTLE.bubble]: 'c12c_bubble_event', [C12C_BATTLE.waidam]: 'c12c_waidam_event' },
  who: { [C12C_BATTLE.bubble]: NO, [C12C_BATTLE.waidam]: NO },
});
