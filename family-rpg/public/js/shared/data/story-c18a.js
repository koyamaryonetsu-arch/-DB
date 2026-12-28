// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第1幕「鳥のいない朝」の 台本 1（第173回 物語の 係）※ ネタバレ注意（docs/plan-part6.md・docs/part6/serifu-c18a.txt）
//   ここは 外の 土地: 0 鳥の いない 朝（c18a_start）→ 1 明かりに 来た 鳥 → 2 ぬい目（c18a_bird）→ 3 カモメの いない 港（c18a_port）→ 4 竜と 大鳥（c18a_wall）→ 5 行ってらっしゃい（c18a_off）→ 6 嵐の かべ
//   嵐の 内がわは story-c18a-in.js、より道・調べる 物・人の 一言は story-c18a-side.js。story-c16bc.js の applyCh16bc から まぜる
// きまり: せりふは 短く、間と 動きで 見せる。オルカが「あの言葉」を 言わない 事は、だれも 口に しない。印は いつも 1つずつ（どこで 切れても 続きから）
import { BEACH_POS15A as B } from '../maps/c15a-rows.js';
import { C17A_MAP } from '../maps/c17a-flags.js';
import { HILL17D, MORN17D } from '../maps/c17d-names.js';
import { PORT } from '../maps/sea.js';
import { PART6_TITLE, C18_CHAPTER_TITLE, C18A_ACT_TITLE, C18A_TRACKS, C18A_FLY, C18A_MAP } from '../maps/c18a-flags.js';
import { DP } from '../maps/c18a-spots.js';
import { C18A_OBJ, objective18a } from './c18a-objective.js';
import { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, WS, AS, RB, K, A, mark, w, hush, sfx, act, mv, gone, call, obj, shout, toTime, NIGHT, DAY, NOW, pic, cloth18, sp, no, cz, or, dk, bd, fu, list, lookAll } from './story-c18a-kit.js';
import { fallScene, land18, inScripts18, IN18_STORY, IN18_TARGETS, IN18_TALK } from './story-c18a-in.js';
import { screenOld, tellScreenOld } from '../screen-maps.js';
import { sideScripts18, SIDE18_STORY, applySide18 } from './story-c18a-side.js';

export const C18A_TITLE = { chapter: `第1章　${C18_CHAPTER_TITLE}`, act: `第1幕　${C18A_ACT_TITLE}` };
export const c18aTitleSteps = () => [['chapter', '第6部', PART6_TITLE], ['chapter', C18A_TITLE.chapter, C18A_TITLE.act]];
const M = MORN17D, HL = HILL17D, IRON = { x: 31.5, y: 45.5 }, STAR = { x: PORT.x + 15.5, y: PORT.y + 2 };
const camp = (more, dir = 'up') => [['fade', 'out'], ['guestHide', false], ['teleport', M.map, M.stand.x + 0.5, M.stand.y + 0.5, dir], ...['c15a_orca', 'c15a_chizu', 'c17d_keeper'].map((k) => ['hideNpc', k]), ...more];
// 場面に スピカ・ノクトの 役者が いる 間は、ついて 来る スピカ・相棒を かくす（2人に ならない）。endStage で もどる
const hill = (more, dir = 'up') => [['fade', 'out'], ['guestHide', true], ['teleport', HL.map, HL.stand.x + 0.5, HL.stand.y + 1.5, dir], ...['c18a_fuura_h', 'c18a_orca_h', 'c18a_buddy_h'].map((k) => ['hideNpc', k]), ...more];
const lamp = () => [act('lamp18', 'c18x_glow', HL.at.x + 0.5, HL.at.y + 1.2, 'down', { shadow: false, live: 'light' }), sfx('sparkle')]; // ただいま号の 明かりが 少し 明るく なる
const endStage = (...l) => [...gone(...l), ['guestHide', false], ['look'], NOW, ['bgm', 'resume']];

// ───── 0 鳥の いない 朝 ─────
const nest = (id, art, x, y, dir = 'down') => act(id, `c18on:nest:${art}`, x, y, dir);
const OX = 40.6, OY = 44.9; // オルカは 貝の おふろと 丸太の 間（どちらよりも 手前。全身が 見える）
const morning = () => [
  ['bgm', null], ...camp([DAY, or('_sea', OX, OY, 'left'), cz(46.4, 38, 'down'), ['look', M.stand.x + 1.5, M.stand.y]]), ['bgm', C18A_TRACKS.quiet], ['fade', 'in'], hush(1800), sfx('c15b_rustle'), hush(1200),
  dk(54, 36.6, 'left'), ['move', 'dk', [[49.7, 39], [46.9, 42.2]], { speed: 2.4 }], ['face', 'dk', 'left'], hush(700),
  ...S(NO, '…今朝の太鼓、短かったな。'), ...S(DK, '途中で、やめたの。\n…返事が、なかったから。'), ...S(SP, '返事？'), ...S(DK, '鳥。太鼓を打つと、鳴くの。\n毎朝。'), hush(700), sfx('c15b_rustle'), hush(1500), ...S(DK, 'ドコ、鉄の森を見てきた。\n…一緒に、来て。'),
  // 鉄の 森
  ['sync'], ['fade', 'out'], ['teleport', C17A_MAP.iron, IRON.x, IRON.y, 'up'], ...gone('or', 'cz'), nest('r0', 'c17x_robo', IRON.x - 3.6, IRON.y - 4), nest('r1', 'c17x_robo2', IRON.x + 0.6, IRON.y - 5.2), nest('r2', 'c17x_robo4', IRON.x + 4, IRON.y - 3.8), nest('r3', 'c17bx_garden', IRON.x - 5, IRON.y - 1.2, 'right'), dk(IRON.x - 2.3, IRON.y - 1.7, 'up'), ['look', IRON.x, IRON.y - 3], ['fade', 'in'], hush(900),
  ['move', 'r0', [[IRON.x - 1.8, IRON.y - 4]], { speed: 0.8, nowait: true }], ['move', 'r2', [[IRON.x + 2.6, IRON.y - 3.8]], { speed: 0.7, nowait: true }], hush(2600), ['face', 'r0', 'down'], ['face', 'r2', 'down'],
  ...S(SP, 'どうして、首を動かさないの？'), ...S(RB, '頭の上に、お客様が\nいらっしゃいますので。'), pic('cut_nest'), hush(3400), pic(), hush(700), ['look', IRON.x, IRON.y - 2], hush(2000),
  ...S(NO, '……。'), ...S(DK, '冬の前に、一度出て行くの。\nそれで、帰ってくる。', '毎年、今日なのに。'), ...S(RB, '予定では、あと少しで、お着きです。'), hush(1500),
  // 野営地へ もどる
  ['sync'], ...camp([...gone('r0', 'r1', 'r2', 'r3', 'dk'), DAY, or('_sea', OX, OY, 'left'), cz(45.6, 38.2, 'down'), ['look', M.stand.x + 1.5, M.stand.y]]), ['fade', 'in'], hush(900),
  ...S(CZ, '鳥の事、聞きました。\n…これも、見てください。'), pic('cut_map'), hush(2600), ...S(CZ, '昨日の雲が、ここ。\nおとといが、ここです。', '今朝は、紙から、はみ出しました。'), ...S(NO, '雲が、動かずに、太ってるのか。'), ...S(CZ, 'はい。…雲なのに、丸いんです。\n測ったみたいに。'), pic(), hush(700),
  ...S(NO, 'じいさん。こんな雲、見た事あるか。'), lookAll(OX + 0.6, OY - 1, [[OX - 0.8, OY, 2.2], [OX + 0.8, OY, 0]], 'talk'), hush(1300), sfx('wave'), hush(1300), ...S(SP, 'オルカさん？'), hush(500), or('', OX, OY, 'right'), ...S(OR, '……ん。'), or('_sea', OX, OY, 'left'), hush(500), ...S(OR, '…ああ。海が、しけるな。'), ['look', 18, 44], hush(2600),
  ['fade', 'out'], ...mark(A.start), ['hideNpc', 'c15a_orca', false], ['hideNpc', 'c15a_chizu', false], ['hideNpc', 'c17d_keeper', false], ...endStage('or', 'cz'), ['fade', 'in'], obj(),
];

// ───── 1 明かりに 来た 鳥 ─────
const X = HL.stand.x + 0.5, Y = HL.stand.y + 1.5;
const hello = () => [call((run) => S(SV, `おかえりなさい、${run.init.char.name}。`)), ...S(SV, '昨日の夜、名前の分からない方が\n明かりを、見に来ました。')];
const LAND = { x: HL.stand.x + 4.4, y: HL.stand.y + 1.4 };
const circle = (n, r) => Array.from({ length: 12 }, (_, i) => { const a = (n + i / 12) * Math.PI * 2; return [HL.stand.x + 0.5 + Math.cos(a) * r, HL.stand.y + 1 + Math.sin(a) * r * 0.55]; });
const birdScene = () => [
  ['bgm', null], ...hill([toTime('night'), NIGHT, ['hideNpc', 'c17d_feather'], sp(X - 2.9, Y + 0.6, 'up'), no(X - 2.1, Y - 0.7, 'up'), bd(X - 3.2, Y + 3.9, 'right', 'sleep'), ['look', HL.stand.x + 0.5, HL.stand.y]]), ['fade', 'in'], hush(1500), ...S(SP, 'この前の羽の人かな。'), ...S(NO, '人なのか、それは。'), hush(900),
  act('sh18', 'c18x_shadow', ...circle(0, 9)[0], 'left', { shadow: false }), sfx('c18a_gust'), ['move', 'sh18', [...circle(0, 8), ...circle(0, 6.4), ...circle(0, 5)], { speed: 9 }], hush(1500), fu('_land_nuno_ara', LAND.x + 1, LAND.y - 0.4, 'left', { lift: 5.4 }), ...gone('sh18'), hush(1300), ...S(SP, '……あ。'),
  ['choice', '', ['フウラ！　と呼ぶ', '風の笛を出す'], [
    [sfx('item'), ...N('「フウラ！」'), sfx('c18a_cloth'), hush(1100)],
    [...N('笛を、取り出した。'), ['face', 'fu', 'down'], sfx('c18a_cloth'), hush(1500)],
  ]],
  mv('fu', LAND.x, LAND.y, 3, { lift: 0 }), sfx('hit'), bd(X - 3.2, Y + 3.9, 'right'), ['face', 'no', 'right'], fu('_nuno_ara', LAND.x, LAND.y), hush(400), mv('fu', LAND.x - 0.5, LAND.y + 0.3, 1.2), hush(300), mv('fu', LAND.x - 0.9, LAND.y + 0.2, 1), hush(700),
  ...S(SP, 'フウラ…！　羽が。'), mv('sp', LAND.x - 2.6, LAND.y + 1, 4), fu('_rest_nuno_ara', LAND.x - 0.9, LAND.y + 0.2), hush(1300), ...lamp(), hush(700), ...S(SV, '……フウラ、確認。', 'おかえりなさ……'),
  fu('_neck_nuno_ara', LAND.x - 0.9, LAND.y + 0.2), hush(1900), fu('_east_nuno_ara', LAND.x - 0.9, LAND.y + 0.2, 'right'), hush(3000), ...S(SV, '……。', 'まだ、途中、ですか。'), hush(900), sfx('c18a_cloth'), fu('_leg_nuno_ara', LAND.x - 0.9, LAND.y + 0.2, 'right'), ['look', LAND.x - 0.6, LAND.y + 0.2], hush(2200), ...mark(K.bird),
];

// ───── 2 ぬい目（オルカの 所は せりふ なし。間を けずらない）─────
const seamScene = () => [
  ...camp([...gone('sp', 'no', 'fu', 'lamp18'), ['guestHide', true], NIGHT, fu('_rest_nuno_ara', 48.6, 42.4, 'left'), bd(50.2, 43.4, 'left', 'sleep'), sp(45.8, 41.8, 'left'), no(41.6, 41.6, 'right'), cz(46.4, 40.2, 'left'), ['look', 45, 41.4]]), ['fade', 'in'], hush(1500), sfx('c15b_rustle'),
  mv('sp', 47.2, 42.5, 1.6), ['face', 'sp', 'right'], hush(900), fu('_rest', 48.6, 42.4, 'left'), act('nu', 'c18x_nuno', 47, 42.1, 'down', { lift: 0.9, shadow: false }), hush(900), ['face', 'sp', 'left'], mv('sp', 45.6, 42.3, 1.8), act('nu', 'c18x_nuno', 45.3, 42.4, 'down', { lift: 0.8, shadow: false }), hush(500),
  ...S(CZ, '布、ですね。すごく厚い。'), ...S(NO, '帆だ。…古いな。'), pic('cut_seam'), hush(2200), ...S(SP, '見て。一針ごとに、少しもどってる。'), ...S(NO, 'ほどけないように、か。'), ...S(SP, 'うん。…何回も、何回も。'), pic(), hush(700),
  or('', 39, 44, 'right'), mv('or', 44, 43.4, 1.2), hush(900), or('_te', 44, 43.4, 'right'), hush(900), ...gone('nu'), or('_mochi', 44, 43.4, 'right'), sfx('c18a_cloth'), hush(1300), or('_nade', 44, 43.4, 'right'), hush(700),
  pic('cut_nade'), hush(12000), pic('cut_knot'), hush(3400), pic(), or('_musubi', 44, 43.4, 'right'), hush(2300), or('_nuno', 44, 43.4, 'right'), sfx('c18a_cloth'), hush(1500),
  ...S(OR, '……いい布だ。'), hush(700), act('nu', 'c18x_nuno', 45, 42.9, 'down', { lift: 0.7, shadow: false }), or('', 44, 43.4, 'left'), mv('or', 36, 45.4, 1.3), hush(500), ...gone('or'), hush(2000), ...S(NO, '……。'), ...S(CZ, 'あの。明日、カモメ港へ、行きませんか。\nほかの海の事が、分かるかもしれません。'), ...S(NO, '…そうだな。'), fu('_east', 48.6, 42.4, 'left'), ['look', 46.4, 42], hush(2600),
  ['fade', 'out'], toTime('morning'), DAY, ...gone('nu', 'sp', 'no', 'cz'), fu('_rest', 48.6, 42.4, 'left'), act('mo', 'c18x_quilt', 48.7, 42.5, 'down', { lift: 0.75, shadow: false }), bd(50.2, 43.4, 'left', 'sleep'), ['fade', 'in'], hush(2600), ['fade', 'out'], ...mark(A.bird), ['hideNpc', 'c15a_orca', false], ['hideNpc', 'c15a_chizu', false], ['hideNpc', 'c17d_keeper', false], ...endStage('fu', 'bd', 'mo'), ['fade', 'in'], obj(),
];

// ───── 3 カモメの いない 港 ─────
const PX = PORT.x, PY = PORT.y, QUAY = { x: PX + 15.5, y: PY + 18 };
const pierScene = () => [
  ['bgm', C18A_TRACKS.quiet], sfx('wave'), hush(2500), ...S(SP, '…ここ、こんなに静かだった？'), ...S(NO, 'カモメだ。一羽も、いない。'), ['look', QUAY.x, QUAY.y], sfx('wave'), hush(3000), ['look', PX + 16.5, PY + 14.5], hush(700),
  ...S(GM, '…おお。{name}か。', '十日前に出た船がな。\n一せきも、もどらんのじゃ。'), ...S(NO, 'しけたのか。'), ...S(GM, 'この辺りの海は、いつも通りじゃ。\n…東の沖へ出た船だけが、帰らん。'), ['look', QUAY.x + 1, QUAY.y + 0.6], hush(3200), ...S(GM, '待つなとは、言えんでな。\n茶だけは、切らさんようにしとる。', '守り星が、ずっと光っておる。\n聞いてやってくれんか。'), ['look'], ...mark(K.pier), ['bgm', 'resume'], obj(),
];
const altarScene = () => [
  ['bgm', C18A_TRACKS.quiet], ['fade', 'out'], ['teleport', 'sea', STAR.x + 0.5, STAR.y + 2.2, 'up'], ['look', STAR.x + 0.5, STAR.y + 1], ['fade', 'in'], sfx('wind'), hush(900), fu('', STAR.x + 3.4, STAR.y - 0.6, 'left', { lift: 4 }), mv('fu', STAR.x + 3.4, STAR.y - 0.6, 2.4, { lift: 1.2, keepDir: true }), fu('_rest', STAR.x + 3.4, STAR.y - 0.6, 'left', { lift: 1.2 }), hush(700),
  ...S(WS, '紋章の子らよ。\nよく、来てくれました。', '風は、行って、帰るもの。', '帰りの風が、もう、ずっと\n来ないのです。'), ...S(NO, 'ずっと、っていうのは。'), ...S(WS, 'あなたたちが生まれる、\nずっと前から。', '行く風だけが、細く残っていました。\n…この秋、それが、急に速くなった。'), ...S(CZ, '東の、丸い雲ですね。'), ...S(WS, '嵐です。船も、鳥も、\n風に乗った物は、みな、あそこへ着く。'), ...S(SP, '中に入ったら、どうなるの？'), ...S(WS, '入る事は、できます。'), sfx('wind'), hush(2000), ...S(WS, '出る風が、ありません。'), ...S(NO, '……。'),
  ...S(SP, 'フウラは、そこへ行きたいの？'), ...S(WS, 'あの子は、嵐の中で生まれました。', 'わたしが会った時には、もう、\n一羽で、外にいたのです。', '毎年、鳥が渡るころになると、\nあの子は、嵐の前まで飛んで行きます。', '…そして、もどって来ます。'), ...S(SP, '入らないで？'), ...S(WS, '入らないで。'), ...S(NO, 'どうして。'), fu('', STAR.x + 3.4, STAR.y - 0.6, 'left', { lift: 1.2 }), ['look', STAR.x + 2, STAR.y + 0.6], hush(2500), ...S(WS, 'わけは、あの子が、知っています。'),
  sfx('c18a_gust'), fu('_land', STAR.x + 3.4, STAR.y - 0.6, 'right', { lift: 1.2 }), ['move', 'fu', [[STAR.x + 7, STAR.y - 1, 4], [STAR.x, STAR.y - 3, 4.4], [STAR.x - 6, STAR.y, 4.4], [STAR.x + 3, STAR.y + 3, 4.6]], { speed: 5 }], hush(600), ...S(NO, '…来い、とさ。'), ...gone('fu'), ['look'], ...mark(A.port), ['bgm', 'resume'], obj(),
];
const goEast = () => ['choice', '風の祭壇で、守り星に話すと、\n東の海へ行けます。', ['東の海へ行く', '準備をしてから'], [wallScene(), []]];

// ───── 4 竜と 大鳥（地図は 動かない。絵の 上だけ）─────
const W4 = (o, ms) => pic('wall', { ...o, ...(ms ? { ms } : {}) });
const wallScene = () => [
  ['bgm', null], ['sync'], W4({ x: 1.3, dragon: [0.3, 0.46], bird: [0.52, 0.26, 0.8] }), hush(900), W4({ x: 0.62, dragon: [0.3, 0.46], bird: [0.5, 0.24, 0.8] }, 5200), sfx('rumble'), hush(6400), ...S(CZ, '地図に……。\n入り切りません。'), ...S(AS, 'つかまっておれ。'),
  W4({ x: 0.62, dragon: [0.66, 0.46], tilt: 0.1, bird: [0.3, 0.2, 0.8], white: 0.9 }, 700), sfx('c18a_gust'), ['shake'], hush(1500), W4({ x: 0.68, dragon: [0.22, 0.46], bird: [0.4, 0.22, 0.8], white: 0 }, 2200), hush(2600), ...S(AS, '……押し返された。'), ...S(NO, 'あんたが、か。'), ...S(AS, 'ぶつかったのでは、ない。\n丁寧に、もどされた。'),
  W4({ x: 0.68, dragon: [0.27, 0.5], tilt: 0.16, bird: [0.4, 0.22, 0.8] }, 1300), hush(2400), W4({ x: 0.68, dragon: [0.27, 0.46], turn: 1, bird: [0.4, 0.22, 0.8] }, 900), hush(2600), ...S(AS, 'やめておこう。'), ...S(NO, 'まだ、行けそうだったぞ。'), ...S(AS, 'わたしだけなら、な。'),
  sfx('wind'), W4({ x: 0.68, dragon: [0.18, 0.56, 0.8], bird: [0.5, 0.34], blow: 1 }, 2600), hush(3800), W4({ x: 0.66, dragon: [0.18, 0.56, 0.8], bird: [0.54, 0.16], blow: 1 }, 2600), hush(2800), ...S(SP, '羽ばたいてない…。'), ...S(NO, '風の方が、道を空けてるみたいだ。'), ...S(AS, '風と、けんかをせぬのだ。\n…わたしには、できぬ飛び方よ。'),
  W4({ x: 0.72, dragon: [0.26, 0.46], bird: [0.62, 0.4, 0.9], face: 1 }, 2200), hush(4300), ...S(AS, 'そなたの方が、よく知っているな。'), hush(1500), W4({ x: 0.6, dragon: [0.2, 0.34, 0.8], bird: [0.4, 0.18, 0.8], ship: 0.24 }, 1500), hush(700), W4({ x: 0.6, dragon: [0.2, 0.34, 0.8], bird: [0.4, 0.18, 0.8], ship: 0.46 }, 5200), hush(1500), ...S(CZ, '船が！'),
  W4({ x: 0.6, dragon: [0.66, 0.66, 0.9], turn: 1, bird: [0.4, 0.18, 0.8], ship: 0.42 }, 1700), sfx('c18a_gust'), hush(2400), W4({ x: 0.6, dragon: [0.66, 0.66, 0.9], turn: 1, bird: [0.4, 0.18, 0.8], ship: 0.16, back: 1 }, 4200), hush(3200), ...S(AS, 'かべは、広がっている。\n…わたしは、ここに残ろう。'), ...S(SP, '一人で？'), ...S(AS, '一せきも、入らせぬ。', '待つのは、慣れている。\n…千年ほどな。'), ...S(NO, '一度、丘へもどろう。\n…入る前に、出る方法だ。'),
  ...mark(A.wall), pic(), hush(700), ['bgm', 'resume'], obj(),
];

// ───── 5 行ってらっしゃい ─────
// 切れ端が、呼ばれて もどる
const clothBack = (n) => [...lamp(), hush(500), ...S(SV, `${n}。`), hush(3000), ...S(NO, '…だめか。'), ...lamp(), ...S(SV, `${n}。\n明かりは、ついています。`), hush(700), ['face', 'cz', 'down'], ['face', 'sp', 'right'], hush(3300), act('nu', 'c18x_nuno', X + 8, Y - 3, 'left', { lift: 2.4, shadow: false }), mv('nu', X + 0.9, Y - 1.35, 9, { lift: 0.95 }), sfx('c15c_tap'), ['face', 'no', 'down'], hush(2000), mv('nu', X + 0.6, Y - 1.2, 0.7, { lift: 0.55 }), ...S(NO, '……呼んだのは、おれじゃないぞ。'), ...S(SV, `おかえりなさい、${n}。`), hush(400), sfx('item'), hush(1300)];
const NAMED = call((run) => clothBack(cloth18((f) => !!run.owner.char.flags[f])));
const planScene = () => [ // 後で 見る 時は planLate
  ['bgm', C18A_TRACKS.quiet], ...hill([toTime('night'), NIGHT, cz(X + 2.4, Y - 1.4, 'down'), no(X - 2.4, Y - 0.6, 'right'), sp(X - 2.2, Y + 0.9, 'right'), fu('_east', X + 5, Y - 1, 'right'), bd(X + 3.6, Y + 3.7, 'left'), ['look', X + 0.6, Y - 1.2]]), ['fade', 'in'], hush(1300),
  ...S(CZ, '入る道は、あります。\n出る道が、どうしても、引けません。'), hush(500), ...lamp(), hush(700), ...S(SV, '名前を、呼びます。'), ['face', 'cz', 'up'], ...S(CZ, 'え？'), ...S(SV, '毎晩、呼びます。\nみなさんが、帰るまで。'), ...S(NO, '…気持ちは、うれしいけどな。'), sfx('c15c_tap'), hush(900), ['face', 'cz', 'right'], ...S(CZ, '待ってください。\nフウラは、どうして、ここへ来たんですか。'), ...S(NO, '明かりが、見えたからだろ。'), ...S(CZ, 'あの晩、船は、呼んでました。\nいつもみたいに、みんなの名前を。'), ['face', 'no', 'up'], ['face', 'sp', 'up'], ['face', 'cz', 'up'], hush(1700), ['face', 'cz', 'down'], ...S(CZ, '…ためしても、いいですか。'),
  // 切れ端
  act('nu', 'c18x_nuno', X, Y - 1.2, 'down', { shadow: false }), hush(900), mv('nu', X + 1.5, Y - 1.2, 0.8, { keepDir: true }), mv('sp', X + 1.5, Y - 0.8, 4), sfx('c15c_tap'), hush(700), ...S(CZ, 'これを、かべの中に入れます。\nそれで、ここから、呼びます。'), ...S(NO, '布は、返事をしないぞ。'), ...S(CZ, '名前が、要りますね。'), ['unflag', K.shikaku], ['unflag', K.nigo],
  ['choiceFree', '', ['ハギレ', '四角', 'ノクト二号'], [S(CZ, 'ハギレ。…そのままですけど。'), [['flag', K.shikaku], ...S(NO, '半分、ちぎれてるぞ。')], [['flag', K.nigo], ...S(NO, '……ほかにも、あっただろ。')]], { def: 0, ms: 45000 }],
  ['sync'], ...gone('nu'), pic('wall', { x: 0.62, dragon: [0.3, 0.46], cloth: [0.43, 0.46], dim: 0.6 }), hush(2400), pic('wall', { x: 0.62, dragon: [0.3, 0.46], cloth: [0.8, 0.42], dim: 0.6, ms: 2200 }), sfx('wind'), hush(2600), pic('wall', { x: 0.62, dragon: [0.3, 0.46], cloth: [1.2, 0.4], dim: 0.6, ms: 1600 }), hush(1300), pic(), sp(X - 2.3, Y - 0.8, 'right'), no(X + 0.9, Y - 1.4, 'up'), cz(X + 2.6, Y - 0.6, 'up'), hush(900),
  NAMED,
  pic('cut_seam', { sand: 1 }), hush(2000), ...S(NO, '砂だ。…かわいてる。'), pic(), hush(600), ...S(CZ, '中に、陸があるんです。', '名前があって、待ってる人がいて、\n呼んでもらえたら…帰れます。', '……たぶん。'), ...S(NO, 'たぶん、か。'), ...S(CZ, '布では、できました。'), ...S(NO, '十分だ。'), ['fade', 'out'], ...mark(K.cloth), toTime('morning'), ...endStage('cz', 'no', 'sp', 'fu', 'nu', 'bd', 'lamp18').filter((q) => q[0] !== 'guestHide'), ['hideNpc', 'c18a_fuura_h', false], ['fade', 'in'], obj(),
];
// 物語の 持ち主が いない 間は、出発しない（見送りを 見ない まま 進まない）
const withOwner = (steps) => ['if', (q, run) => !run || run.everyone.includes(run.owner), steps, [['call', (run) => { run.world.send(run.init, { t: 'toast', text: `${run.owner.char.name}が来たら、一緒に出発しよう` }); }]]];
const askOff = () => withOwner([['choice', '', ['出発する', '準備をしてから'], [[...offScene(), ...flyScene()], []]]]);
// 相談の すぐ 後の「出発する」: ついて 来る 相棒は まだ 出さない（大きくて、フウラの 前に 立つ）。選んだ 後に 出す
const planGo = () => [...planScene(), askOff(), ['guestHide', false]];
const FX = X + 3.7, FY = Y - 1; // 立つ 所: スマホの 縦（横 11マスほど）でも、みんなの 顔が 重ならずに 見える ように
const offScene = () => [
  ['bgm', null], ...hill([DAY, fu('', FX, FY, 'left'), act('kp', 'c17x_keeper', X - 4.4, Y - 0.3, 'right'), dk(X - 2.6, Y - 1.4, 'right'), cz(X + 1.1, Y - 1.9, 'down'), or('_sea', X - 3.6, Y + 2, 'left'), sp(X - 1.9, Y + 2.3, 'right'), no(X - 1.9, Y - 0.3, 'right'), bd(X + 3.4, Y + 3.8, 'left'), ['look', X + 0.3, Y + 0.2]]), ['fade', 'in'], hush(1200), fu('_rest', FX, FY, 'left'), hush(1500),
  ...S(CZ, '行ってらっしゃい。\n…紙のはしっこ、空けておきます。'), hush(1000), ...S(DK, '行ってらっしゃい！\nドコ、朝の太鼓、休まないから。'), hush(1000), ...S(KP, 'お帰りの時刻を、教えてください。'), ...S(NO, '分からない。'), ...S(KP, 'では、毎日、火にかけておきます。', '行ってらっしゃい。'), hush(1000),
  mv('bd', X + 2.1, Y + 3.2, 1.5), bd(X + 2.1, Y + 3.2, 'left', 'sniff'), hush(1500), ...S(SP, '{buddy}…。'), hush(600), ['face', 'bd', 'up'], bd(X + 2.1, Y + 3.2, 'right'), hush(1500), ['face', 'bd', 'up'], hush(1200), ['face', 'bd', 'left'], hush(1500), sfx('c15b_rustle'), hush(700), mv('bd', X + 3.4, Y + 3.7, 1.1, { keepDir: true }), sfx('c15c_tap'), hush(2000),
  ...lamp(), ...S(SV, 'この言葉は、初めて使います。'), hush(600), ...S(SV, '行って、らっしゃい。'), ['face', 'cz', 'left'], ['face', 'dk', 'down'], ['face', 'kp', 'down'], ['look', X - 1.6, Y + 0.8], hush(3000), or('', X - 3.6, Y + 2, 'right'), ...S(OR, '……ほれ。'), mv('or', X - 3, Y + 0.8, 1.4), or('_hari', X - 3, Y + 0.8, 'right'), hush(900), pic('cut_case'), hush(3000), ...S(OR, 'さびちゃ、いねえ。'), ...S(SP, 'わたしたち、帆は、ぬえないよ。'), ...S(OR, '……使うやつが、いるかもしれねえ。'), or('', X - 3, Y + 0.8, 'left'), pic(), hush(500), mv('or', X - 3.3, Y + 2.1, 1.5), or('_sitsea', X - 3.3, Y + 2.1, 'left'), ['look', X + 1.4, Y - 0.4], hush(1300),
  shout('行ってきます！'), sfx('item'), ...N('「行ってきます！」'), ['bgm', C18A_TRACKS.wall], fu('_land', FX, FY, 'right'), sfx('c18a_gust'), hush(900), ['fade', 'out'], ['hideMe', true], ['stage', X - 5, Y - 3, X + 5, Y + 4], ...gone('sp', 'no'), act('fu', 'sky_bird', X + 1, Y, 'right'), ['look', X - 0.6, Y - 0.6], ['fade', 'in'], ['move', 'fu', [[X + 5, Y - 3], [X + 15, Y - 9]], { speed: 5, nowait: true }], hush(1500), or('_sit', X - 3.3, Y + 2.1, 'left'), hush(700), or('', X - 3.3, Y + 2.1, 'right'), hush(2600),
  pic('wall', { x: 1.3, bird: [0.4, 0.4, 0.7] }), hush(1200), ...mark(A.off), ['stage'], ['hideMe', false], ...endStage('fu', 'kp', 'dk', 'cz', 'or', 'sp', 'no', 'bd', 'lamp18').filter((q) => q[0] !== 'bgm'), obj(), hush(500), pic('wall', { x: 0.5, bird: [0.44, 0.4, 0.7], dragon: [0.16, 0.72, 0.6], ms: 3000 }), hush(3000), pic('white'), hush(700),
];
// 6 飛ぶ（world/fuura-fly.js）→ 飛び終えたら 印 → 場面 7。印の あとで 切れた 人は、飛び直さない
const flyScene = () => [['fuuraFly', C18A_FLY], ...mark(K.flown), ...fallScene()];

// ───── 入口 ─────
const rest = new WeakMap(); // 第5部の 朝の すぐ 後は、少しだけ 静かに 歩ける（セーブには のこさない）
const REST_MS = 120000, now = (x) => x.here?.world?.now?.() ?? Date.now();
const campEvent = (x) => { const f = x.flag; if (!f(A.start)) return rest.get(x.here?.owner?.char) > now(x) ? [] : morning(); return f(K.bird) && !f(A.bird) ? seamScene() : []; };
const birdSteps = (x) => (x.flag(K.bird) ? seamScene() : [...birdScene(), ...seamScene()]);
const hillEvent = (x) => { const f = x.flag; if (f(A.start) && !f(A.bird)) return x.night || f(K.bird) ? birdSteps(x) : []; return f(A.wall) && !f(K.cloth) ? planGo() : []; };
// 丘の フウラ
const wind = () => [['fade', 'out'], ['teleport', C18A_MAP.drift, DP.stand.x + 0.5, DP.stand.y + 0.5, 'down'], ['fade', 'in']];
const fuuraHill = (x) => {
  const f = x.flag; if (!f(K.cloth)) return [];
  if (f(A.through)) return [['choice', '', ['嵐の内へ行く', 'もう一度、かべを飛ぶ', 'やめる'], [wind(), [['fuuraFly', C18A_FLY], ...land18()], []]]];
  if (f(K.flown)) return [['choice', '', ['嵐の内へ行く', '準備をしてから'], [fallScene(), []]]];
  return f(A.off) ? [['choice', '', ['嵐のかべへ飛ぶ', '準備をしてから'], [flyScene(), []]]] : [askOff()];
};
// 今 始まる 新しい 場面の 名前（画面の 版・後で 見る 場面を 決める。fn.sceneOf）。前からの 用事だけの 時は null
const campNow = (x) => (x.flag(A.start) ? 'c18a_bird_event' : null), hillNow = (x) => (x.flag(A.bird) ? 'c18a_plan_event' : 'c18a_bird_event');
const shipScene = (x) => { const f = x.flag; return f(A.start) && !f(A.bird) ? 'c18a_bird_event' : f(A.wall) && !f(K.cloth) ? 'c18a_plan_event' : f(K.cloth) && !f(A.off) ? 'c18a_fuura_hill' : null; };
const altarNow = (x) => { const f = x.flag; return f(A.bird) && !f(A.port) ? 'c18a_altar_event' : f(A.port) && !f(A.wall) ? 'c18a_wall_event' : null; };
// 画面の 版が 古い 人が 話した 時: 新しい 場面は 始めず、知らせて、前からの 用事だけ
const oldScreen = (x) => screenOld(x.here?.s, 'c18a'), tellOld = ['call', (run) => tellScreenOld(run.world, run.init)];
const fresh = (now) => (x) => (oldScreen(x) ? null : now(x));
// 見ないで 終わった 時に、後で 見る 形（world/owner-sees.js）。切れ端の 名前は、もう 決めた 物で
const planLate = (x) => planScene().flatMap((st) => (st[0] === 'choiceFree' ? S(CZ, `${cloth18(x.flag)}。`) : st[0] === 'call' && st === NAMED ? clothBack(cloth18(x.flag)) : [st]));
const LATE18 = { bird: () => [...birdScene(), ...seamScene()], altar: (x) => [...altarScene(), ...(x.c.flags[A.wall] ? wallScene() : [])], wall: wallScene, plan: planLate };
// ただいま号（丘）: 前からの 用事（甲板へ 上がる）は そのまま
const shipWrap = (prev) => (x) => {
  const f = x.flag; if (shipScene(x) && oldScreen(x)) return [tellOld, ...list(prev, x)];
  if (f(A.start) && !f(A.bird)) { if (x.night || f(K.bird)) return birdSteps(x); return [...hello(), ['choice', '', ['夜まで待つ', 'まだ歩く'], [birdSteps(x), []]]]; }
  if (f(A.wall) && !f(K.cloth)) return planGo();
  if (f(K.cloth) && !f(A.off)) return [askOff()];
  const l = list(prev, x); return f(A.through) && l.length ? [...S(SV, 'おかえりなさい、{name}。\n…また、行かれますか。'), ...l.filter((q) => q[0] !== 'call')] : l;
};
const altarWrap = (prev) => (x) => (altarNow(x) && oldScreen(x) ? [tellOld, ...list(prev, x)] : x.flag(A.bird) && !x.flag(A.port) ? [...altarScene(), goEast()] : x.flag(A.port) && !x.flag(A.wall) ? [goEast()] : list(prev, x));
export function c18aScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c18a_start_event: Object.assign(on(campEvent), { sceneOf: campNow, late: morning }), c18a_hill_event: Object.assign(on(hillEvent), { sceneOf: hillNow }),
    ...Object.fromEntries(Object.entries(LATE18).map(([k, late]) => [`c18a_${k}_event`, Object.assign(() => [], { late })])), c18a_port_event: on((x) => (x.flag(A.bird) && !x.flag(K.pier) && !x.flag(A.port) ? pierScene() : [])), c18a_fuura_hill: on(fuuraHill),
    ...inScripts18(on), ...sideScripts18(on),
  };
}
export const CH18A_STORY_SCRIPTS = ['c18a_start_event', 'c18a_hill_event', 'c18a_port_event', 'c18a_fuura_hill', ...IN18_STORY, ...SIDE18_STORY];

// ───── 目標の 行き先・道連れの 一言 ─────
const at = (map, p) => ({ map, x: p.x, y: p.y }), T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid }), O = C18A_OBJ;
export const CH18A_OBJECTIVE_TARGETS = { [O.go]: [at(M.map, M.stand)], [O.start]: [{ map: HL.map, npc: 'c17d_ship' }], [O.bird]: [at('sea', { x: PX + 15, y: PY + 9 })], [O.pier]: [{ map: 'sea', npc: 'wind_star' }], [O.port]: [{ map: 'sea', npc: 'wind_star' }], [O.wall]: [at(HL.map, HL.stand)], [O.off]: [{ map: HL.map, npc: 'c18a_fuura_h' }], ...IN18_TARGETS };
export const CH18A_OBJECTIVE_TALK = {
  [O.go]: T4('今朝の太鼓は、途中で止まった。', 'やけに静かだな。みんな寝坊か？', '朝の野営地に、寄ってみましょう。', 'ねえ、鳥の声、した？'),
  [O.start]: T4('あの羽の主が、また来るかもしれない。', '夜の見張りだ。眠るなよ。', '暗くなってからの方が、良さそうです。', '明かりを、三回見てた。きっと、また来るよ。'),
  [O.bird]: T4('ほかの海の様子を、聞いてみよう。', '港なら、何か知ってるだろ。', 'ルーラでも、船でも行けますよ。', 'カモメは、いるよね？'),
  [O.pier]: T4('港の北、風の祭壇だ。', 'ずっと光ってるらしいぜ。', '待っている方たちの前は、静かに。', 'フウラ、先に行っちゃった。'),
  [O.port]: T4('風の祭壇から、東の海へ行ける。', '丸い嵐か。見てやろうぜ。', 'アステルも、来てくれるそうです。', 'フウラ、ずっと東を見てる。'),
  [O.wall]: T4('出る方法を、先に考えよう。', '竜でもだめか。…手ごわいな。', '船の明かりの所で、相談しましょう。', 'アステル、さびしくないかな。'),
  [O.off]: T4('丘のフウラに話せば、飛べる。', 'いつでもいいぜ。丘へ行こう。', '薬と、武具を確かめましょう。', 'ちゃんと言ったよ。行ってきます、って。'), ...IN18_TALK,
};
export function applyCh18a(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c18aScripts(open));
  for (const id of CH18A_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
  if (!open) return;
  const over = (id, f) => { const prev = SCRIPTS[id]; if (!prev) return; const g = f(prev); for (const k of ['split', 'storyIf', 'sameMap', 'needOwner']) if (prev[k]) g[k] = prev[k]; SCRIPTS[id] = g; };
  over('c17d_ship', (p) => Object.assign(shipWrap(p), { sceneOf: fresh(shipScene) })); over('wind_altar', (p) => Object.assign(altarWrap(p), { sceneOf: fresh(altarNow) }));
  over('c17d_home_event', (prev) => (x) => { const l = list(prev, x); return l.length ? [...l, ['call', (run) => { rest.set(run.owner.char, run.world.now() + REST_MS); }]] : l; });
  applySide18(SCRIPTS);
}
