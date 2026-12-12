// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第2幕「大うずの帯」（第121回 A班: 世界と 物語）の だいほん
// （data/story-c12.js の applyCh12 で まぜる。applyCh12b）
// ※ ネタバレ注意（docs/plan-part4.md の 7）
// 0 船出（カモメ港の さん橋の 船。c12b_start）→ 1 大うずの 海（帯に 近づくと おし もどされる）→ 2 灯台の 小島の 灯台もり（c12b_keeper）
//   → 3 人魚の 岩場の 長（あわの首かざり。c12b_necklace）→ 3' ポケット団（c12b_gang。戦い なし）
//   → 4 小さな うずから 海の 底の 館（中ボス c12b_eels）→ 5 魔女の 広間（ボス c12b_uzura）
//   → 6 人魚の 岩場で 声が もどる・帯が しずまる（c12b_voice）→ 7 大陸の しおさいの 港（c12_act2）
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c12b-flags.js の C12B_TRACKS）
// ※ story.js・story-c9*.js〜story-c12.js を import しない（story-c12.js から 読まれる。幕が 開いて いるかは applyCh12b の 引数で もらう）
// ※ 守る こと（7-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品の 名前（アースラ など）を 使わない。新しい なぞの しくみは 入れない。せりふは 1行 32字・2行 まで
import { C12B, C12B_ACT0, C12B_GANG, C12B_TRACKS, C12B_BATTLE, C12B_ACT_TITLE, C12B_SHOP } from '../maps/c12b-flags.js?v=a6da5a1da926';
import {
  C12B_MAP, C12B_MARK, C12B_WITCH_SHORT, C12B_EELS, C12B_MERMAID_CHIEF, C12B_KEEPER, C12B_TOWN_NAME, C12B_NECKLACE_ITEM, C12B_BOSS_MON,
} from '../maps/c12b-names.js?v=a6da5a1da926';
import { SEA_POS12B, PUSH12B, LIGHT_POS12B, REEF_POS12B, SHELL_POS12B, TOWN_POS12B } from '../maps/c12b-rows.js?v=a6da5a1da926';
import { C12A_GANG, C12A_GANG_NAMES, C12A_ORCA_NAME, C12A_GAMON_NAME } from '../maps/c12a-names.js?v=a6da5a1da926';
import { SEA_POS12A } from '../maps/c12a-rows.js?v=a6da5a1da926';
import { SPICA_NAME } from '../maps/c9a-flags.js?v=a6da5a1da926';
import { shipNameOf } from './story-c12a.js?v=a6da5a1da926';
import { MONSTERS } from './monsters.js?v=a6da5a1da926';
import { mergeBossHints } from './boss-hints.js?v=a6da5a1da926';
import { innSteps } from './inn.js?v=a6da5a1da926';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const GA = C12A_GAMON_NAME;
const OR = C12A_ORCA_NAME;
const KE = C12B_KEEPER;
const MA = C12B_MERMAID_CHIEF;
const UZ = C12B_WITCH_SHORT;
const EA = C12B_EELS.a, EB = C12B_EELS.b;
const HA = 'まとめ役のハマばあ';
const MU = C12A_GANG_NAMES.boss, KO = C12A_GANG_NAMES.mate, NY = C12A_GANG_NAMES.cat;
const SPICA = 'c9a_spica';
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const SEA = C12B_MAP.sea;
const KAMOME = 'sea';

// ───── 船の 名前（{ship} を その 時に 入れる。セーブは 第1幕の キャラの shipName）─────
const withShip = (fn) => ['call', async (run) => { await run.runSteps(fn(shipNameOf(run.owner.char))); }];
export const fillShip = (steps, name) => JSON.parse(JSON.stringify(steps).replaceAll('{ship}', name));
// 船の 名前が 入る せりふ 1つ（ほかの せりふは そのまま 見える）
const shipSay = (who, text) => withShip((nm) => [['say', who, text.replaceAll('{ship}', nm)]]);

// ───── 題の 画面（7-1 の 場面 0）─────
export const C12B_TITLE = { chapter: '第1章　海の向こうへ', act: `第2幕　${C12B_ACT_TITLE}` };
export const c12bTitleSteps = () => [['chapter', C12B_TITLE.chapter, C12B_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ）─────
export const C12B_OBJ = {
  go: '船で、大うずの帯へ向かおう', // 第1幕 クリアの 目標（前の 文「…（続きはアップデートで！）」から なおす）
  start: '大うずの海の、灯台の小島へ行こう',
  keeper: '灯台の北東の、人魚の岩場へ行こう',
  necklace: '小さなうずの真ん中から、海の底の館へ行こう',
  eels: 'うず巻き貝の館の、一番奥へ進もう',
  uzura: '魔女の貝を持って、人魚の岩場へもどろう',
  voice: '大うずの帯を越えて、大陸の港へ行こう',
  act2: '水の国の都へ行こう（続きはアップデートで！）',
};
export const C12B_OBJ_ALL = Object.values(C12B_OBJ);
export function objective12b(has) {
  if (has(C12B.act2)) return C12B_OBJ.act2;
  if (has(C12B.voice)) return C12B_OBJ.voice;
  if (has(C12B.uzura)) return C12B_OBJ.uzura;
  if (has(C12B.eels)) return C12B_OBJ.eels;
  if (has(C12B.necklace)) return C12B_OBJ.necklace;
  if (has(C12B.keeper)) return C12B_OBJ.keeper;
  if (has(C12B.start)) return C12B_OBJ.start;
  return C12B_OBJ.go;
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective12b((f) => !!run.owner.char.flags?.[f])]]); }];

// パーティー全員で 見る イベント
export const CH12B_STORY_SCRIPTS = ['c12b_start_event', 'c12b_keeper', 'c12b_reef_event', 'c12b_chief', 'c12b_gang_event', 'c12b_eels_event', 'c12b_uzura_event', 'c12b_voice_event', 'c12b_town_event'];

// ───── 船で 行き来する（カモメ港・大うずの 海・しおさいの 港）─────
const K = SEA_POS12A, P = SEA_POS12B;
const toSea = (x = P.arrive.x, y = P.arrive.y, dir = 'right') => [['fade', 'out'], ['teleport', SEA, x + 0.5, y + 0.5, dir], ['bgm', C12B_TRACKS.sea], ['fade', 'in']];
const toKamome = () => [['fade', 'out'], ['teleport', KAMOME, K.stand.x + 0.5, K.stand.y + 0.5, 'down'], ['bgm', 'resume'], ['fade', 'in']];
const toTown = () => [['fade', 'out'], ['teleport', C12B_MAP.town, TOWN_POS12B.arrive.x + 0.5, TOWN_POS12B.arrive.y + 0.5, 'right'], ['bgm', C12B_TRACKS.town], ['fade', 'in']];

// ───── 0 船出（カモメ港の さん橋）─────
function startScene(title) {
  const Q = { x: K.stand.x + 1, y: K.stand.y };
  return [
    ['bgm', null],
    ['look', K.float.x + 0.5, K.float.y - 1],
    ['actor', 'orca_s', { sprite: 'c12a_orca', x: Q.x + 0.5, y: Q.y - 0.5, dir: 'right' }],
    ['actor', 'gamon_s', { sprite: 'harbor_master', x: Q.x - 1 + 0.5, y: Q.y + 1, dir: 'right' }],
    shipSay(OR, 'おう、来たか。\n「{ship}」の、したくは、できてるぞ。'),
    ...S(GA, '大うずの帯は、ここから、\n東の海の、ずっと先じゃ。'),
    ...S(GA, '帯の手前に、古い灯台の、小島がある。\n灯台守なら、何か、知っとるかもしれん。'),
    ...S(OR, 'うずに、真っ直ぐ、つっこむなよ。\n…必ず、帰って来い。'),
    ...S(SP, 'うん。\n…行こう、みんな。'),
    ['bgm', C12B_TRACKS.open],
    ['sfx', 'sparkle'],
    shipSay(null, '「{ship}」の帆が、\n風を、いっぱいに、受けた。'),
    ['flag', C12B.start], ['sync'],
    ...title(),
    ['remove', 'orca_s'], ['remove', 'gamon_s'],
    ...toSea(),
    ...N('目の前に、見たことのない、\n広い海が、広がっている。'),
    ...N('（海の上では、行きたい方へ、そのまま進めるよ。\n西のはしまで行くと、カモメ港へもどれる）'),
    ['objective', C12B_OBJ.start],
    ['bgm', 'resume'],
  ];
}
// カモメ港の さん橋の 船（第1幕の 台本を つつむ）
function kamomeShip(title, open, old) {
  return (x) => {
    if (!open || !x.flag(C12B_ACT0)) return old ? old(x) : [];
    if (!x.flag(C12B.start)) return startScene(title);
    const opts = x.flag(C12B.act2) ? ['大うずの海へ', `${C12B_TOWN_NAME}へ`, 'やめる'] : ['大うずの海へ', 'やめる'];
    const branches = x.flag(C12B.act2) ? [toSea(), toTown(), []] : [toSea(), []];
    return [withShip((nm) => [['choice', `「${nm}」で、どこへ行く？`, opts, branches]])];
  };
}

// ───── 1 大うずの 帯（近づくと おし もどされる）・西の はし ─────
const pushBack = (x) => (x.flag(C12B.voice) ? [] : [
  ['sfx', 'rumble'], ['shake'],
  ...N('ごごごご…！\n大きなうずに、船が、おしもどされた！'),
  ['call', async (run) => { const y = Math.floor(run.init.y); await run.runSteps([['teleport', SEA, PUSH12B.back + 0.5, y + 0.5, 'left']]); }],
  ...(x.flag(C12B.keeper) ? [] : S(NO, 'このままじゃ、越えられない。\n灯台の小島で、話を聞いてみよう。')),
]);
const toKamomeAsk = () => [['choice', 'カモメ港へ、もどる？', ['もどる', 'やめる'], [toKamome(), []]]];

// ───── 2 灯台の 小島（灯台もりの トーマじい）─────
function keeperScene() {
  return [
    ['bgm', null],
    ...N('灯台の下で、年取った灯台守が、\n海を、ながめている。'),
    ...S(KE, 'おや…船で、来なすったか。\nこんな海に、めずらしいのう。'),
    ...S(NO, '大うずの帯を、越えたいんだ。\nでも、近づいたら、おしもどされた。'),
    ...S(KE, '…あのうずはな、昔は、なかった。'),
    ['bgm', C12B_TRACKS.light],
    ...S(KE, 'うずが出るように、なったのは、\n海の魔女が、来てからじゃ。'),
    ...S(SP, '海の…魔女？'),
    ...S(KE, '魔女は、うずで、海をしめきって、\nだれも、通さんように、しておる。'),
    ...S(KE, '魔女の館は、一番小さなうずの、\n真ん中…海の底じゃ。'),
    ...S(KE, 'じゃが、人は、海の底へは、行けん。'),
    ...S(KE, '北東の岩場の、人魚たちなら、\n行き方を、知っとるかもしれん。'),
    ...S(KE, '…ただ、近ごろ、人魚の歌が、\nぱったり、聞こえんのじゃ。'),
    ...S(KE, 'つかれたら、わしの家の、ベッドで、\n休んでいきなされ。'),
    ['flag', C12B.keeper], ['sync'],
    objStep(),
    ['bgm', 'resume'],
  ];
}
function keeperTalk(open) {
  return (x) => {
    if (!open || !x.flag(C12B.start)) return S(KE, 'わしは、灯台守の、トーマ。\nこの灯台を、もう、五十年、守っとる。');
    if (!x.flag(C12B.keeper)) return keeperScene();
    if (x.flag(C12B.voice)) return S(KE, '人魚の歌が、また、聞こえる。\n…ありがとうよ、旅の人。');
    if (x.flag(C12B.necklace)) return S(KE, '小さなうずは、ここから、東じゃ。\n帯の、手前に、あるぞ。');
    return S(KE, '人魚の岩場は、ここから、北東じゃ。');
  };
}
const bedSteps = () => [['choice', 'ベッドで、一休みする？', ['休む', 'やめる'], [[['inn', 0, KE], ...N('ぐっすり休んで、元気が、もどった！')], []]]];

// ───── 3 人魚の 岩場（あわの首かざり）─────
function necklaceScene() {
  const C = REEF_POS12B.chief;
  return [
    ['bgm', null],
    ['look', C.x + 0.5, C.y + 1],
    ...N('岩場に、人魚たちが、いた。\nでも…だれも、歌っていない。'),
    ...N('人魚たちは、口を開けても、\n声が、出ないようだ。'),
    ...S(MA, '…ようこそ、陸の方たち。\nわたしは、人魚の長、マリーネ。'),
    ...N('長の声は、かすれて、とても小さい。'),
    ['bgm', C12B_TRACKS.reef],
    ...S(MA, '海の魔女ウズーラに、みんなの声を、\nうばわれて、しまったのです。'),
    ...S(MA, 'ウズーラは、声を、大きな貝に、\n閉じ込めて、持っていきました。'),
    ...S(SP, 'そんな…\n歌えないなんて。'),
    ...S(NO, '魔女の館へ、行きたいんだ。\n大うずを、止めたい。'),
    ...S(MA, 'それなら…\nこれを、持って行って。'),
    ['item', C12B_NECKLACE_ITEM, 1],
    ...N('透き通った、あわの玉を、\nつないだ、首飾りだ。'),
    ...S(MA, 'これがあれば、海の底でも、\n息が、できます。'),
    ...S(MA, '一番小さなうずの、真ん中で、\n首飾りを、かかげてください。'),
    ...S(MA, 'みんなの声を…\n取り戻して。'),
    ...S(SP, '…うん。約束する。'),
    ['flag', C12B.necklace], ['sync'],
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}
const reefEvent = (open) => (x) => (open && x.flag(C12B.keeper) && !x.flag(C12B.necklace) ? necklaceScene() : []);
function chiefTalk(open) {
  return (x) => {
    if (!open || !x.flag(C12B.start)) return N('人魚が、岩の上から、\nじっと、こちらを見ている。');
    if (!x.flag(C12B.keeper)) return N('人魚が、何か言おうとしている。\n…でも、声が、出ないようだ。');
    if (!x.flag(C12B.necklace)) return necklaceScene();
    if (x.flag(C12B.uzura) && !x.flag(C12B.voice)) return voiceScene();
    if (x.flag(C12B.voice)) return S(MA, 'みんなの歌が、もどりました。\n海で困ったら、いつでも、来てね。');
    return S(MA, '一番小さなうずは、帯の手前に。\n…どうか、気をつけて。');
  };
}
function mermaidTalk(i) {
  const after = ['ラララー♪\n声が出るって、うれしいな！', 'また、歌えるなんて…\n夢みたい！', '海の魔女、もう、いないのかな。\n…ちょっと、こわかった。', '歌が、もどったら、\n魚たちも、集まってきたの！'];
  return (x) => (x.flag(C12B.voice) ? S(['人魚のシェル', '人魚のコーラ', '人魚のパール', '人魚のナミ'][i], after[i]) : N('人魚は、悲しそうに、\n首を、ふった。'));
}

// ───── 3' ポケット団（海の 上。戦い なし）─────
function gangScene() {
  const G = { x: SEA_POS12B.gang.x + 5, y: SEA_POS12B.gang.y + 3 };
  return [
    ['bgm', null],
    ...N('波の上を、何かが、\nぷかぷかと、流れてくる…。'),
    ['look', G.x + 0.5, G.y],
    ['actor', 'raft_g', { sprite: 'c12b_raft', x: G.x + 0.5, y: G.y + 0.5, dir: 'down' }],
    ['actor', 'g_m', { sprite: 'c12a_musa', x: G.x - 0.4, y: G.y, dir: 'down' }],
    ['actor', 'g_k', { sprite: 'c12a_koji', x: G.x + 1.4, y: G.y, dir: 'down' }],
    ['actor', 'g_n', { sprite: 'c12a_nyanji', x: G.x + 0.5, y: G.y + 0.3, dir: 'down' }],
    ['bgm', C12B_TRACKS.gang],
    ...S(MU, 'ちょっと、そこの船ー！\n助け…じゃなくて、どきなさーい！'),
    ...S(KO, '大ダコのやつ、おれたちを、\n置いてけぼりに、しやがって…！'),
    ...S(NY, 'いかだで、三日も、\n流されてるニャ…。'),
    ...S(NO, '…大丈夫か？'),
    ...S(MU, 'よけいな、お世話よ！'),
    ...S(KO, '聞いたぞ。この海の底には、\n魔女の、お宝が、ねむってるってな！'),
    ...S(NY, 'お宝は、ポケット団が、\n先に、いただくニャ！'),
    ...S(C12A_GANG, '3人そろって、ポケット…'),
    ['sfx', 'rumble'], ['shake'],
    ...N('ざぶーん！\n大きな波が、いかだを、さらっていった。'),
    ['move', 'raft_g', [[G.x + 9, G.y - 4]]],
    ['remove', 'g_m'], ['remove', 'g_k'], ['remove', 'g_n'], ['remove', 'raft_g'],
    ...S(C12A_GANG, 'お、おぼえてなさーい…！'),
    ...S(SP, '…なんだったの、今の。'),
    ['flag', C12B_GANG], ['sync'],
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 4 小さな うず（館の 入口）・館の 中の しらべる 物 ─────
const diveSteps = (first) => [
  ...(first ? [
    ...N('あわの首飾りを、かかげると…'),
    ['sfx', 'spell'], ['flash'],
    ...N('首飾りから、あわが、あふれだし…\nみんなを、すっぽり、包み込んだ！'),
    shipSay(null, '「{ship}」は、うずの中へ、\nゆっくり、吸い込まれていく…！'),
    ['flag', C12B_MARK.dive],
  ] : [['sfx', 'spell'], ...N('あわに、包まれて、\n海の底へ、もぐっていく…。')]),
  ['fade', 'out'],
  ['teleport', C12B_MAP.shell1, SHELL_POS12B[0].arrive.x + 0.5, SHELL_POS12B[0].arrive.y + 0.5, 'down'],
  ['bgm', C12B_TRACKS.shell],
  ['fade', 'in'],
  ...(first ? [
    ...N('海の底。\n大きな、大きな、まき貝の中だ。'),
    ...S(NO, 'うず巻き貝の館…\nここが、魔女の家か。'),
  ] : []),
];
function whirlTalk(x) {
  if (!x.flag(C12B.necklace)) {
    return [
      ...N('小さなうずが、ぐるぐると、回っている。\nうずの真ん中に、何か、光って見える。'),
      ...(x.flag(C12B.start) ? S(NO, '…この下に、何か、ありそうだ。') : []),
    ];
  }
  if (!x.flag(C12B_MARK.dive)) return diveSteps(true);
  return [['choice', '海の底の館へ、もぐる？', ['もぐる', 'やめる'], [diveSteps(false), []]]];
}
// あわの 出る 穴を ふさぐ 岩（2階・4階）
const rockSteps = (mark) => (x) => (x.flag(mark) ? [] : [
  ...N('大きな岩だ。\nそばの穴から、あわが、吹き出している。'),
  ['choice', '岩を、おしてみる？', ['おす', 'やめておく'], [[
    ['sfx', 'rumble'],
    ...N('うーん…！　えいっ！'),
    ['flag', mark], ['sync'],
    ...N('岩が、ごろりと、転がって、\nあわの出る穴を、ふさいだ！'),
    ...N('戸口の、あわの柱が、消えた！'),
  ], []]],
]);
const ventTalk = () => N('あわが、ごぼごぼと、吹き出す穴だ。\nとなりの岩で、ふさげそうだ。');
const bubbleTalk = () => N('あわの柱が、戸口を、ふさいでいる。\n通れない。…あわは、どこから？');

// ───── 4 中ボス（館の 3階。2ひきの うつぼ）─────
function eelsScene(first) {
  const E = SHELL_POS12B[2].eels;
  return [
    ['bgm', null],
    ['look', E.x + 0.5, E.y],
    ...(first ? [
      ...N('部屋の中で、何かが、\nにゅるりと、動いた。'),
      ...S(EA, 'だれだい、だれだい？'),
      ...S(EB, 'ウズーラさまの館に、\n勝手に、入ってきたのは？'),
      ...S(EA, 'ここから先は、\n通さないよ。'),
      ...S(EB, 'ぼくら、いつでも、\nふたりで、ひとつ。'),
      ...S(NO, '2ひき、同時に、来るぞ…！'),
    ] : [
      ...S(EA, 'また、来たのかい？'),
      ...S(EB, '何度でも、二人で、\nおいかえしてやるよ。'),
    ]),
    ...showMon(C12B_BOSS_MON.eels),
    ['bgm', C12B_TRACKS.eels],
    ['battle', C12B_BATTLE.eels],
    ['showMon', null],
    ['bgm', null],
    ...S(EA, 'う、うそ…！'),
    ...S(EB, 'ウズーラさまに、\n言いつけてやるー！'),
    ['sfx', 'run'],
    ...N('ヌルリとニュルリは、\nかべのすき間へ、にげていった。'),
    ['flag', C12B.eels], ['sync'],
    ...S(NO, '下への、階段だ。\n魔女は、この下か。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 5 ボス（魔女の 広間）─────
function uzuraScene(first) {
  const W = SHELL_POS12B[4].witch;
  return [
    ['bgm', null],
    ['look', W.x + 0.5, W.y],
    ...(first ? [
      ...N('広間の奥の、大きな貝のいすに…\nだれかが、座っていた。'),
      ...S(UZ, 'あらあら。\n陸の子が、こんな所まで。'),
      ...S(UZ, 'あたしは、海の魔女、ウズーラ。\nうずの帯の、持ち主さ。'),
      ...S(NO, '人魚たちの声を、返せ！\nうずも、止めてもらう！'),
      ...S(UZ, 'いやだね。'),
      ['bgm', C12B_TRACKS.uzura],
      ...S(UZ, '海は、あたしのもの。\nうずで、しめておけば、だれも取りに来ない。'),
      ...S(UZ, '人魚の歌も、きれいな声も、\nみーんな、あたしの貝の中さ。'),
      ...S(SP, 'ひとりじめなんて…\nそんなの、さびしいよ。'),
      ...S(UZ, 'さびしい？　ふふ…\nおしゃべりな子だね。'),
      ...S(UZ, 'その声も、いただこうかしら！'),
    ] : [
      ...S(UZ, 'また、来たのかい。\nこりない子たちだねえ。'),
      ...S(UZ, '今度こそ、その声、いただくよ！'),
    ]),
    ...showMon(C12B_BOSS_MON.uzura),
    ['bgm', C12B_TRACKS.uzura],
    ['battle', C12B_BATTLE.uzura],
    ['showMon', null],
    ['bgm', null],
    ...N('ウズーラは、ひざを、ついた。'),
    ...S(UZ, 'くっ…\nこんな、子どもたちに…！'),
    ['sfx', 'key'],
    ...N('ウズーラの胸の、大きな貝が、\nごとりと、ゆかに、落ちた。'),
    ['sfx', 'spell'], ['flash'],
    ...N('ウズーラは、黒いうずになって、\n消えてしまった…。'),
    ...N('落ちた貝から、たくさんの歌声が、\nかすかに、聞こえる。'),
    ...S(NO, '人魚たちの、声だ。\n岩場へ、持って帰ろう。'),
    ['flag', C12B.uzura], ['sync'],
    ['sfx', 'sparkle'],
    ...N('広間に、上へ登る、\nあわのわが、現れた！'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 6 声が もどる（人魚の 岩場）─────
function voiceScene() {
  const C = REEF_POS12B.chief, R = { x: 22, y: 2 };
  return [
    ['bgm', null],
    ['look', C.x + 0.5, C.y + 1],
    ...N('岩場へ、もどってきた。'),
    ...S(MA, '…その貝は！'),
    ...N('魔女の貝を、マリーネに、\nそっと、手渡した。'),
    ['sfx', 'spell'], ['flash'],
    ...N('ぱきん…！\n貝が、われた。'),
    ...N('中から、光るあわが、いくつも、\nいくつも、上っていく。'),
    ...N('あわは、人魚たちの、\n口もとへ…。'),
    ['bgm', C12B_TRACKS.song],
    ...S('人魚たち', 'ラー、ラララー…♪'),
    ...S(MA, 'ああ…声が、もどった！\nありがとう、陸の方たち。'),
    ['actor', 'uz_far', { sprite: 'c12b_witch_s', x: R.x + 0.5, y: R.y, dir: 'left' }],
    ['look', R.x + 0.5, R.y + 1],
    ...S(UZ, 'ふん。…人魚の歌くらい、\n返してやるよ。'),
    ...S(UZ, 'でもね、坊やたち。\nひとりじめしてるのは、あたしだけじゃない。'),
    ...S(UZ, '大陸の、王様たちだって…\nみんな、ひとりじめ、してるじゃないか。'),
    ...S(UZ, 'あはははは…！'),
    ['sfx', 'spell'],
    ['remove', 'uz_far'],
    ...N('ウズーラは、波の中へ、消えた。'),
    ...S(SP, '…王様たちも？'),
    ...S(NO, '…手紙の、四つの国の、ことか。'),
    ['look', C.x + 0.5, C.y + 1],
    ['sfx', 'rumble'], ['shake'],
    ...N('遠くで、ごうごうと鳴っていた音が…\n静かに、なっていく。'),
    ...S(MA, '大うずの帯が、静まりました。\nもう、大陸へ、行けますよ。'),
    ...S(MA, 'このご恩は、忘れません。\n海で困ったら、いつでも、来てね。'),
    ['flag', C12B.voice], ['sync'],
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 7 大陸へ（しおさいの 港）─────
//   act2Obj … さいごの 目標（第3幕が 開くと「続きは…」の ない 文。data/story-c12.js）
function townScene(act2Obj = C12B_OBJ.act2) {
  const R = { x: 15, y: 9 };
  return [
    ['bgm', null],
    ...N('帯の向こうの、大陸の港…\nしおさいの港に、着いた！'),
    ['actor', 'tw_1', { sprite: 'fisher', x: 9.5, y: 8.5, dir: 'left' }],
    ['actor', 'tw_2', { sprite: 'girl', x: 9.5, y: 11.5, dir: 'left' }],
    ...S('港の漁師', '船だ！\n帯の向こうから、船が来たぞ！'),
    ...S('水くみのむすめ', 'うずが、消えた…！\nいったい、どうやって？'),
    ['actor', 'ha_1', { sprite: 'onsen_granny', x: 10.5, y: 10, dir: 'left' }],
    ['bgm', C12B_TRACKS.town],
    ...S(HA, 'よく来たね、海の向こうの人たち。\nここは、しおさいの港だよ。'),
    ...S(NO, '水の国から、手紙が、流れてきたんだ。\n「四つの国が、けんかをやめられない」って。'),
    ...S(HA, '…水の国、かい。'),
    ...S(HA, 'ごらん。\nこの港の、川を。'),
    ['look', R.x + 0.5, R.y - 3],
    ...N('港の真ん中を流れる川は…\nからからに、かれていた。'),
    ...S(HA, '水の国が、大きなダムを作ってから、\n川に、水が、来なくなったのさ。'),
    ...S(HA, '井戸も、かれた。\nみんな、水が足りなくて、困ってる。'),
    ...S(SP, '…水を、ひとりじめ？'),
    ...S(HA, 'その手紙の子なら…\n水の国の都に、いるんだろうね。'),
    ...S(HA, '都は、この川を、ずっと、\nさか上った先さ。'),
    ...S(NO, '行こう。\nあの子に、会いに。'),
    ['remove', 'tw_1'], ['remove', 'tw_2'], ['remove', 'ha_1'],
    ['flag', C12B.act2], ['sync'],
    ['look'],
    ['objective', act2Obj],
    ['bgm', 'resume'],
  ];
}
// しおさいの 港の 船（カモメ港へ もどる）
const townShip = () => [withShip((nm) => [['choice', `「${nm}」で、どこへ行く？`, ['カモメ港へ', '大うずの海へ', 'やめる'], [toKamome(), toSea(P.townSea.x, P.townSea.y, 'left'), []]]])];
const FOLK = [
  ['まとめ役のハマばあ', (x) => (x.flag(C12B.act2) ? '水の国の都は、川を、ずっと、\nさか上った先さ。気をつけてね。' : 'ようこそ、しおさいの港へ。')],
  ['港の漁師', () => '川の水が、海に来ないと、\n魚も、へっちまうんだ。'],
  ['川べりの子ども', () => '前は、この川で、\n水遊び、できたんだよ。'],
  ['水くみのむすめ', () => '水くみは、毎日、遠くの泉まで。\nもう、くたくた…。'],
  ['旅の商人', () => '大陸には、四つの王国があるのさ。\n水・食べ物・明かり・風、だったかな。'],
];

// ───── 港の 人・しらべる 物 ─────
function gamonTalk(open, old) {
  return (x) => {
    if (!open || !x.flag(C12B_ACT0)) return old ? old(x) : [];
    if (x.flag(C12B.act2)) return [shipSay(GA, '「{ship}」で、大陸まで、行ったとな！\n…わしも、若ければのう。')];
    if (x.flag(C12B.start)) return S(GA, '帯の手前の、灯台の小島へ、\n行ってみるとよい。');
    return [shipSay(GA, '「{ship}」…いい船じゃ。\n大うずの帯は、東の海の、ずっと先じゃ。')];
  };
}

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c12b-flags.js の PART4_C12B_OPEN）。false の 間は 港の 船も 今の まま
//   act2Obj … 第2幕の さいごの 目標の 文（第3幕が 開くと かわる。data/story-c12.js）
export function c12bScripts(title, open, SCRIPTS0 = {}, act2Obj = C12B_OBJ.act2) {
  const old = (id) => SCRIPTS0[id];
  const going = (x) => open && x.flag(C12B_ACT0);
  const out = {
    c12b_start_event: (x) => (going(x) && !x.flag(C12B.start) ? startScene(title) : []),
    c12a_ship_look: kamomeShip(title, open, old('c12a_ship_look')),
    harbor_master: gamonTalk(open, old('harbor_master')),
    c12b_push: (x) => (going(x) ? pushBack(x) : []),
    c12b_to_kamome: () => toKamomeAsk(),
    c12b_keeper: keeperTalk(open),
    c12b_bed: () => bedSteps(),
    c12b_tower_look: () => N('白い灯台だ。\nてっぺんで、明かりが、くるくる回っている。'),
    c12b_reef_event: reefEvent(open),
    c12b_chief: chiefTalk(open),
    ...Object.fromEntries([0, 1, 2, 3].map((i) => [`c12b_mermaid${i + 1}`, mermaidTalk(i)])),
    c12b_gang_event: (x) => (going(x) && x.flag(C12B.necklace) && !x.flag(C12B_GANG) ? gangScene() : []),
    c12b_whirl: (x) => (going(x) ? whirlTalk(x) : N('小さなうずが、ぐるぐると、回っている。')),
    c12b_rock2: rockSteps(C12B_MARK.rock2),
    c12b_rock4: rockSteps(C12B_MARK.rock4),
    c12b_vent: ventTalk,
    c12b_bubble: bubbleTalk,
    c12b_eels_event: (x) => (x.flag(C12B.necklace) && !x.flag(C12B.eels) ? eelsScene(!seenTalk(x, 'eels')) : []),
    c12b_uzura_event: (x) => (x.flag(C12B.necklace) && !x.flag(C12B.uzura) ? uzuraScene(!seenTalk(x, 'uzura')) : []),
    c12b_voice_event: (x) => (open && x.flag(C12B.uzura) && !x.flag(C12B.voice) ? voiceScene() : []),
    c12b_town_event: (x) => (open && x.flag(C12B.voice) && !x.flag(C12B.act2) ? townScene(act2Obj) : []),
    c12b_ship_town: () => townShip(),
    c12b_inn: (x) => innSteps('宿屋のおばさん', 600, x),
    c12b_arms: () => [['shop', C12B_SHOP.arms]],
    c12b_tools: () => [['shop', C12B_SHOP.tools]],
    c12b_gate_sign: () => N('この先、水の国の都。\n（続きは、アップデートで！）'),
    ...Object.fromEntries(FOLK.map(([who, fn], i) => [`c12b_folk${i + 1}`, (x) => S(who, fn(x))])),
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const k of ['c12b_eels_event', 'c12b_uzura_event']) {
    const f = out[k], key = k.includes('eels') ? 'eels' : 'uzura';
    out[k] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
const SEEN_KEY = { eels: '__c12bEelsSeen', uzura: '__c12bUzuraSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── 目標の 行き先（quest-targets.js）─────
const at = (map, p, unless) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}) });
const SH = SHELL_POS12B;
export const CH12B_OBJECTIVE_TARGETS = {
  [C12B_OBJ.go]: [at(KAMOME, K.float)],
  [C12B_OBJ.start]: [at(SEA, P.lightPier[1]), { npc: 'c12b_keeper' }],
  [C12B_OBJ.keeper]: [at(SEA, P.reefPier[1]), at(C12B_MAP.reef, { x: REEF_POS12B.scene.x + 5, y: REEF_POS12B.scene.y })],
  [C12B_OBJ.necklace]: [at(SEA, { x: P.whirl.x, y: P.whirl.y + 1 }), at(C12B_MAP.shell1, SH[0].down[0]), at(C12B_MAP.shell2, SH[1].down[0]),
    at(C12B_MAP.shell3, { x: SH[2].scene.x + 5, y: SH[2].scene.y })],
  [C12B_OBJ.eels]: [at(C12B_MAP.shell3, SH[2].down[0]), at(C12B_MAP.shell4, SH[3].down[0]), at(C12B_MAP.hall, { x: SH[4].scene.x + 6, y: SH[4].scene.y })],
  [C12B_OBJ.uzura]: [at(C12B_MAP.hall, SH[4].bubble), at(SEA, P.reefPier[1]), at(C12B_MAP.reef, { x: REEF_POS12B.scene.x + 5, y: REEF_POS12B.scene.y })],
  [C12B_OBJ.voice]: [at(SEA, P.town[0]), at(C12B_MAP.town, TOWN_POS12B.arrive)],
  [C12B_OBJ.act2]: [at(C12B_MAP.town, { x: TOWN_POS12B.gate.x - 1, y: TOWN_POS12B.gate.y })],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH12B_OBJECTIVE_TALK = {
  [C12B_OBJ.go]: T4('カモメ港の、さん橋の船へ。いよいよ、船出だ。', '船だ、船！　早く乗ろうぜ！',
    'オルカさんの船が、さん橋で待っていますよ。', 'ふねに、のりたい！'),
  [C12B_OBJ.start]: T4('帯の手前の、灯台の小島。灯台守に、話を聞こう。', 'うずなんか、つっこめば…だめか。灯台へ行こうぜ！',
    '灯台守さんなら、海のことに、詳しいはずですよ。', 'とうだいへ、いこう！'),
  [C12B_OBJ.keeper]: T4('北東の、人魚の岩場へ。海の底への、行き方は…。', '人魚だって！　会いに行こうぜ！',
    '人魚さんたち、歌えなくなっているそうですね。', 'にんぎょさんに、あいたい！'),
  [C12B_OBJ.necklace]: T4('小さなうずの、真ん中で、首飾りを、かかげよう。', '海の底の館か！　わくわくするぜ！',
    '小さなうずは、帯の手前に、あるそうですよ。', 'うずのなか、いくの？'),
  [C12B_OBJ.eels]: T4('館の一番奥に、海の魔女が、いるはずだ。', '魔女なんか、やっつけてやるぜ！',
    'あわの穴は、岩でふさげるかもしれませんね。', 'まじょ、こわいよう…。'),
  [C12B_OBJ.uzura]: T4('魔女の貝を、人魚の岩場へ、届けよう。', '人魚たちに、声を返してやろうぜ！',
    'あわのわに、乗れば、海の上へ、もどれますよ。', 'にんぎょさんに、かえそう！'),
  [C12B_OBJ.voice]: T4('帯が、静まった。東の、大陸の港へ、行こう。', 'いよいよ、大陸だぜ！',
    '大陸の港は、帯の、ずっと東ですね。', 'たいりくへ、いこう！'),
  [C12B_OBJ.act2]: T4('川を、さか上った先が、水の国の都、か。', '水の国へ、行こうぜ！',
    '手紙の子が、待っていますね。', 'おてがみのこに、あいたい！'),
};

// ───── すすみぐあい（progress.js。story-c12.js の CH12_PROGRESS。第1幕の あとに 足す）─────
export const CH12B_PROGRESS = [
  [C12B_ACT0, C12B_OBJ.go],
  [C12B.start, C12B_OBJ.start],
  [C12B.keeper, C12B_OBJ.keeper],
  [C12B.necklace, C12B_OBJ.necklace],
  [C12B.eels, C12B_OBJ.eels],
  [C12B.uzura, C12B_OBJ.uzura],
  [C12B.voice, C12B_OBJ.voice],
  [C12B.act2, C12B_OBJ.act2],
];

// ───── story-c12.js の applyCh12 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C12B_OPEN）
const WRAPPED = ['harbor_master', 'c12a_ship_look'];
const OLD = new WeakMap();
//   act2Obj … 第2幕の さいごの 目標の 文（第3幕が 開くと かわる。data/story-c12.js）
export function applyCh12b(SCRIPTS, STORY_SCRIPTS, { title = c12bTitleSteps, open = false, act2Obj = C12B_OBJ.act2 } = {}) {
  // 前の 台本を つつむ（2回 まぜても、もとの 台本を 1回だけ つつむ）
  if (!OLD.has(SCRIPTS)) OLD.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c12bScripts(title, open, OLD.get(SCRIPTS), act2Obj));
  for (const id of CH12B_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   中ボス … 3階の 部屋の 入口 / ボス … 魔女の 広間の まん中
mergeBossHints({}, {
  retry: { [C12B_BATTLE.eels]: 'c12b_eels_event', [C12B_BATTLE.uzura]: 'c12b_uzura_event' },
  who: { [C12B_BATTLE.eels]: NO, [C12B_BATTLE.uzura]: NO },
});
