// 第5部 第3章 第2幕「ねむる卵の船」（第159回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch3.md・台本 docs/part5-ch3/serifu-c17ab.txt）
//   0 朝（c17b_start）→ 1 ゆりかごの 間（c17b_found）・ご先祖当て（c17b_guess。遊びは world/qv-scenes-c17b.js）→ 2 一番 奥の ゆりかご（c17b_last）
//   → 3 船の 庭・二度目の「こつん」（c17b_yard）→ 4 船の 声（c17b_voice）→ 5 カゾエール（c17b_calm）→ 6 船が 起きる・走る（c17b_wake。遊びは world/qv-scenes-c17b.js）→ 7 白い 空（c17_act2）
// きまり: 一番 奥の ゆりかごの 場面は、だれも 話さない・文も 出さない（わけは 言わない）。船も カゾエールも わるものに しない。第3・4幕の ひみつは においも 出さない
import { share16 } from './story-c16b.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C15C_FOLK } from '../maps/c15c-names.js';
import { C17A_MAP } from '../maps/c17a-flags.js';
import { KP17, PIKA17, C17A_SHOP, roboArt17 } from '../maps/c17a-names.js';
import { IRON_POS17A as F, ROBOS17A, ROOM_POS17A as R } from '../maps/c17a-rows.js';
import { C17B, C17B_NEED, C17B_MAP, C17B_PAST, C17B_BATTLE, C17B_TRACKS, C17B_ACT_TITLE } from '../maps/c17b-flags.js';
import { C17B_MARK, KAZO17, SHIP17 } from '../maps/c17b-names.js';
import { HALL_POS17B as H, YARD_POS17B as Y, PAST_POS17B as Q } from '../maps/c17b-rows.js';
import { MONSTERS } from './monsters.js';
import { C17B_OBJ, objective17b } from './c17b-objective.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU, KP = KP17, KZ = KAZO17, SV = SHIP17, RB = 'ロボット';
const { iron: IRON, room: ROOM } = C17A_MAP, { cradle: HALL, garden: YARD } = C17B_MAP;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // 前の sync … そこまでの 話を 見おわってから 印を つける（先に つくと、話の とちゅうで つぎの 遊びや 人が 出て しまう）
// 印と 品は 1つの まとまり（印の すぐ 後に 品。間に sync・文を はさまない ＝ どこで 切れても、品は ちょうど 1回）
const gain = (f, items, show = []) => [['sync'], ['flag', f], ...show, share16(items, /^c1[567]/), ...items.map(([id, n]) => ['item', id, n]), ['sync']]; // share16 … 家族で 分かれて いて、その 場に いない 人にも 同じ 時に 1回
const wonMark = (f) => [['flag', f], ['sync']]; // 戦いに 勝った すぐ 後（前に sync を おかない ＝ 直後に 切れても、戦い なおしに ならない）
const w = (ms) => ['wait', ms], hush = (ms) => ['wait', ms, true], sfx = (n) => ['sfx', n];
const act = (id, sprite, x, y, dir = 'down', o = {}) => ['actor', id, { sprite, x, y, dir, ...o }];
const bd = (x, y, dir = 'down', mood = '') => act('bd', `c15_buddy_5${mood ? `_${mood}` : ''}`, x, y, dir);
const mv = (id, x, y, speed, o = {}) => ['move', id, [o.lift === undefined ? [x, y] : [x, y, o.lift]], { speed, ...o }];
const kp = (art, x, y, dir = 'down', o = {}) => act('kp', `c17x_keeper${art}`, x, y, dir, o);
const gone = (...l) => l.map((k) => ['remove', k]);
const obj = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objective17b((f) => !!c.flags?.[f])]]); }];
const tap = () => [sfx('c15_knock'), w(280)], soft = () => [sfx('c15c_tap'), w(280)];
const RING = 'sparkle', PON = 'ax_o3_bell'; // 船の「ぽーん」は 曲の 係の 音が できるまで、今 ある 音
// 画面の 上の 光（client/render/c17b-air.js が 見る 役者。絵は 見えない）: hush17 ボタンや 目標を しまう・dark17 まっ暗・lit17 灯りが 奥へ 走る・bed17 1024番の 小さな 灯り・white17 白い 空・open17 外の 光
const fx = (id, x, y) => act(id, 'c17bx_none', x, y, 'down', { shadow: false });
// 家族の ならび: 先頭の 人から（卵番の 番号も この 順）
export const family17 = (run) => { const l = [...run.everyone], i = l.indexOf(run.owner); if (i > 0) l.unshift(...l.splice(i, 1)); return l; };
const lead = (run) => family17(run)[0].char.name;
const named = (f) => ['call', async (run) => { await run.runSteps(f(lead(run))); }];

export const C17B_TITLE = { chapter: '第3章　落ちてきた星', act: `第2幕　${C17B_ACT_TITLE}` };

// ───── 0 朝 ─────
const E = { x: R.seat.x + 0.5, y: R.seat.y + 0.5 };
const startScene = () => {
  const px = R.seat.x + 1, py = R.seat.y + 3, B = [E.x + 3.4, E.y + 1.2];
  return [
    ['bgm', null], ['fade', 'out'], ['teleport', ROOM, px, py, 'up'], ['look', E.x + 0.8, E.y + 1], ['hideNpc', 'c17a_keeper'], kp('_tuck', E.x, E.y), act('um', 'c17x_umb', E.x - 1.7, E.y + 0.5), bd(...B, 'left'), ['fade', 'in'], w(900),
    kp('_sit', E.x, E.y), act('bl', 'c17x_fold', E.x + 1.3, E.y + 0.6), ...N(`${KP}が、目を開けた。`),
    hush(900), ['face', 'kp', 'right'], hush(700), ['face', 'kp', 'left'], hush(700), ['face', 'kp', 'down'], hush(800),
    ...S(KP, '…だれかが、かけました。'),
    ...S(NO, 'さあな。'),
    sfx('c15b_rustle'), kp('', E.x, E.y), hush(1100), sfx('c15b_rustle'), hush(700),
    ...S(SP, `おはよう、${KP}！`),
    ...tap(), ...N('こつん。'),
    ...S(KP, 'あと、3回です。'),
    ...S(CZ, 'えっ。昨日は、あと96回で…。'),
    ...S(KP, '夢の中で、92回、\n呼ばれました。'),
    ...S(NO, '…いい夢だな。'),
    named((n) => S(KP, `1番の、${n}。`)),
    ...S(KP, '11番の、ノクト。'),
    ...S(NO, '10番だ。'), w(700),
    ...S(NO, '……自分で、言っちまった。'),
    ...S(KP, '見せたい所が、あります。'),
    ['face', 'kp', 'right'], hush(1300), ['face', 'kp', 'up'], hush(400), gone('um')[0], mv('kp', R.back.x + 0.5, R.back.y + 2, 3), sfx('door'),
    ...mark(C17B.start), ...gone('kp', 'bl', 'bd'), ['hideNpc', 'c17a_keeper', false], ['look'], obj(), ['bgm', 'resume'],
  ];
};

// ───── 1 ゆりかごの 間 ─────
const cradleScene = () => {
  const { x, y } = H.stand, K = [x + 2.6, y - 1.6];
  return [
    ['bgm', null], ['fade', 'out'], ['teleport', HALL, x, y, 'up'], fx('dark17', x + 0.5, y), kp('', ...K), bd(x + 3.8, y + 1, 'up'), ['look', x + 0.5, y - 3], ['fade', 'in'], w(700),
    ...N('戸の向こうは、真っ暗だった。'),
    sfx(RING), fx('lit17', x + 0.5, y + 4), hush(1500), ['look', x + 0.5, y - 6], hush(2600), ['bgm', C17B_TRACKS.cradle], ['look', x + 0.5, y - 9], hush(1800), gone('dark17')[0],
    ...N('丸いくぼみが、並んでいた。\n見渡すかぎり、どこまでも。', '一つ一つに、からのかけらと\n小さな番号札。'),
    ['look', x + 1.4, y - 1.6],
    ...S(CZ, 'これ、全部…\nゆりかご、ですか？'),
    ...S(KP, '1から、1024。\n船に乗ってきた、卵たちです。'),
    ...S(NO, '船？　どこに。'),
    ...S(KP, 'ここです。'),
    ['look', x + 0.5, y + 0.6], hush(1500),
    ...S(SP, '…わたしたち、今、\n船に乗ってるの！？'),
    ...S(CZ, 'じゃあ、大地の竜たちは…！'),
    ['look', x + 1.4, y - 1.6],
    ...S(KP, 'みんな、ここから、\n歩いていきました。', '1番。首が長くて、\nよく、頭をぶつけました。'),
    ...S(SP, 'ノクトみたい。'),
    ...S(NO, 'どこが長い、おれの。'),
    ...S(KP, '7番。起きると、歌いました。', '388番。右を向かないと、\nねむれません。'),
    ...S(NO, '…全部、覚えてるのか。'),
    ...S(KP, '番号ですから。'),
    ...S(SP, `${KP}の番号って、\nなんだか、名前みたいだね。`),
    ...tap(), ...N('こつん。'),
    ...S(KP, 'あと、2回です。'),
    ['chapter', C17B_TITLE.chapter, C17B_TITLE.act],
    ...S(KP, 'この子の、子どもの子どもに、\nみなさんは、会っています。'),
    ...mark(C17B.found), ...gone('kp', 'bd', 'lit17'), ['look'], obj(), ['bgm', 'resume'],
  ];
};
// ご先祖当て: 卵番の ことば（番号ごと）・当たり（交代で）・外れ。遊びは world/qv-scenes-c17b.js
export const GUESS_WORD = {
  1: '高い所の葉が、好きでした。\nすぐ、大きくなりました。', 256: '石だと、思いました。\n急に、走りました。',
  640: '毛布を、3枚、食べました。\n…おこって、いません。', 901: '寒がりで、毛が、のびました。\n3回、ふみました。',
};
export const guessAsk = (n, pick, again = false) => [...(again ? [] : S(KP, `${n}番。`, GUESS_WORD[n])), ['choice', 'だれの、ご先祖？', ['左の影', '真ん中の影', '右の影'], [0, 1, 2].map((i) => [['call', () => pick(i)]])]];
export const guessRight = (turn) => [sfx(RING), ...N('ぽう。\nゆりかごに、明かりがともった。'), ...S(KP, turn % 2 ? '大きく、なりましたね。' : 'はい。その子です。')];
export const guessWrong = () => S(KP, 'ちがいます。\nでも、その子も、よい子です。');
export const guessEnd = () => [sfx(RING), hush(900), ['look', H.last.x + 0.5, H.last.y + 5], hush(1200), ...N('明かりが、みんなともった。\n…一番奥だけ、まだ暗い。'), ...mark(C17B.guess), ['look'], obj()];

// ───── 2 一番 奥の ゆりかご ─────
// だれも 話さない・文も 出ない。{buddy}が、小さな ゆりかごに 入ろうと する（絵 c17bx_try_… は ゆりかごと 相棒が 1まい）
//   前足 1つ → もう 1つ → おしりが 入らない → 向きを かえて 後ろから → 三回 くるくる → 入らない → ふちに あごだけ → 長い 間 → 番号札に 小さな 灯り → 卵番が だまって 次の 戸を 開ける
const C0 = [H.last.x + 0.5, H.last.y + 0.6]; // ゆりかごの 足もと
const pose = (p) => act('bd', `c17bx_try_${p}`, C0[0], C0[1], 'down', { shadow: false });
const lastScene = () => {
  const { x, y } = H.stand1, out = C0[0] + 2.6, turn = ['down', 'right', 'up', 'left'];
  return [
    ['bgm', null], ['fade', 'out'], ['guestHide', true], ['teleport', HALL, x, y + 2, 'up'], ['hideNpc', 'c17b_1024'], fx('hush17', x, y), act('bed', 'c17bx_bed', ...C0), bd(x + 0.5, y + 0.6, 'up'), kp('', x + 5, y + 2.4, 'up'), ['look', C0[0], C0[1] + 2.2], ['fade', 'in'], hush(1000),
    // 歩いて いく。においを かぐ
    mv('bd', x + 0.5, C0[1] + 2, 1.5), hush(900), mv('bd', out, C0[1] + 0.4, 1.4), ['face', 'bd', 'left'], ['look', C0[0] + 0.4, C0[1] - 0.2], hush(700), bd(out, C0[1] + 0.4, 'left', 'sniff'), sfx('c15d_fun'), hush(1200), bd(out, C0[1] + 0.4, 'left'), hush(700),
    // 前足を 1つ。もう 1つ
    gone('bed')[0], pose('paw1'), sfx('c15c_tap'), hush(1200), pose('paw2'), sfx('c15c_tap'), hush(1100),
    // おしりが 入らない
    pose('front'), sfx('c15b_rustle'), hush(900), pose('push'), sfx('c15b_rustle'), hush(800), pose('front'), hush(500), pose('push'), sfx('c15b_rustle'), hush(900),
    // 向きを かえて、後ろから
    act('bed', 'c17bx_bed', ...C0), bd(out, C0[1] + 0.4, 'left'), hush(600), ['face', 'bd', 'down'], hush(260), ['face', 'bd', 'right'], hush(500), gone('bed')[0], pose('back'), sfx('c15b_rustle'), hush(1000), pose('sink'), hush(800), pose('back'), sfx('c15b_rustle'), hush(500), pose('sink'), hush(900),
    // 三回 くるくる
    act('bed', 'c17bx_bed', ...C0), bd(out, C0[1] + 0.4, 'right'), hush(500), ...[0, 1, 2].flatMap((n) => turn.flatMap((d) => [['face', 'bd', d], hush(170 + n * 30)])), hush(500),
    gone('bed')[0], pose('front'), sfx('c15b_rustle'), hush(1000), act('bed', 'c17bx_bed', ...C0), bd(out, C0[1] + 0.4, 'left'), hush(900), bd(out, C0[1] + 0.4, 'left', 'sit'), sfx('c15d_fun'), hush(1100),
    // あごだけ
    gone('bed')[0], pose('chin'), sfx('c15c_tap'), ['look', C0[0] + 0.6, C0[1] - 0.6], hush(1800), sfx('c15d_fun'), hush(2200),
    // ぽう
    fx('bed17', C0[0], C0[1]), sfx(RING), hush(3200),
    // 卵番: 手を 上げかけて、下ろす。だまって 次の 戸を 開ける
    ['look', C0[0] + 1.4, C0[1] + 0.8], mv('kp', x + 3.6, C0[1] + 1.9, 1.4), ['face', 'kp', 'left'], hush(800), kp('_hand', x + 3.6, C0[1] + 1.9, 'left'), hush(1300), kp('', x + 3.6, C0[1] + 1.9, 'left'), hush(1100),
    mv('kp', x + 4.4, H.door.y + 3.2, 2), mv('kp', H.door.x + 0.5, H.door.y + 1.9, 2), ['face', 'kp', 'up'], ['look', H.door.x + 0.5, H.door.y + 4], hush(500), ...mark(C17B.last), sfx('door'), hush(1300),
    ['fade', 'out'], ...gone('kp', 'bd', 'bed', 'bed17', 'hush17'), ['hideNpc', 'c17b_1024', false], ['guestHide', false], ['look'], w(300), ['fade', 'in'], obj(), ['bgm', 'resume'],
  ];
};

// ───── 3 船の 庭 ─────
const G = { x: Y.stand.x, y: Y.stand.y }, GK = [G.x + 2.4, G.y - 1.6], GB = [G.x + 0.5, Y.slab.y + 2.4];
const yardStage = (...more) => [['fade', 'out'], ['guestHide', false], ['teleport', YARD, G.x, G.y, 'up'], ['hideNpc', 'c17b_keeper2'], ['look', G.x + 0.5, G.y - 2.6], kp('', ...GK), ...more, ['fade', 'in'], w(500)];
// 昔の 夜（せりふは 遠い 声だけ）
const pastScene = () => {
  const { leaf: L, rock: O } = Q, sx = L.x + 4.6, sy = L.y + 0.4, boat = (s, x) => act('lf', `c17bx_boat${s}`, x, sy, 'down', { shadow: false });
  return [
    ['bgm', null], ['fade', 'out'], ...gone('kp', 'bd'), ['hideMe', true], ['guestHide', true], ['teleport', C17B_PAST, Q.watch.x, Q.watch.y, 'left'], ['night', true], fx('hush17', Q.watch.x, Q.watch.y), act('rk', 'c17bx_rock', O.x + 0.5, O.y + 1.4), act('eg', 'c17bx_nest', sx + 3.2, sy + 0.8), kp('_fly', sx, sy, 'left'), ['look', sx - 1.6, sy - 0.6], ['fade', 'in'],
    hush(2200), sfx('wind'), hush(2400), ...S('遠い声', 'ごはんだよー。'), hush(1100), ...S('遠い声', 'はーい。今、行くー。'), hush(1500),
    kp('', sx, sy, 'left'), act('um', 'c17x_umb', sx + 1.1, sy + 0.3), sfx('c15b_rustle'), hush(5200), ['face', 'kp', 'right'], hush(500), gone('um')[0], mv('kp', sx + 9, sy + 0.4, 6), hush(900),
    // 大きな 葉。真ん中に 卵。波が そっと 持って いく
    ['fade', 'out'], gone('eg')[0], boat('', L.x + 1.4), kp('', L.x + 3.4, sy, 'left'), ['look', L.x, sy - 1], w(400), ['fade', 'in'], hush(1900), kp('_hand', L.x + 3.4, sy, 'left'), hush(1200), kp('', L.x + 3.4, sy, 'left'), sfx('c15_splash'), mv('lf', L.x - 3, sy, 0.9, { nowait: true, keepDir: true }), hush(2300),
    kp('_fly', L.x + 3.4, sy, 'left'), sfx('wind'), mv('kp', L.x + 1, sy - 0.8, 1.6, { lift: 2, keepDir: true, nowait: true }), ['look', L.x - 3, sy - 1.6], hush(1700), mv('lf', L.x - 8, sy, 0.9, { nowait: true, keepDir: true }), mv('kp', O.x + 1.2, sy - 1.6, 1.7, { lift: 2.2, keepDir: true }), hush(500),
    mv('kp', O.x + 0.5, O.y + 1.2, 12, { lift: 0.7, keepDir: true }), sfx('blast'), ['shake'], kp('_land', O.x + 0.5, O.y + 1.5, 'left', { lift: 0.7 }), hush(800), kp('', O.x + 0.5, O.y + 1.5, 'left', { lift: 0.7 }), ['look', O.x - 0.6, O.y + 1.4], hush(1300), boat('2', L.x - 9.4), mv('lf', L.x - 11.4, sy - 0.5, 0.7, { keepDir: true }), boat('3', L.x - 11.4), mv('lf', L.x - 13, sy - 0.9, 0.5, { keepDir: true }), gone('lf')[0], hush(4200),
    ['fade', 'out'], ['night', 'day'], w(600), ['fade', 'in'], hush(4200),
    ['fade', 'out'], ...gone('kp', 'rk', 'um', 'eg', 'lf', 'hush17'), ['night'], ['hideMe', false],
  ];
};
const yardScene = () => [
  ['bgm', null], ['fade', 'out'], ['teleport', YARD, Y.arrive.x, 38, 'up'], kp('', Y.arrive.x + 2.6, 35.6, 'up'), bd(Y.arrive.x + 3, 38.6, 'up'), ['look', Y.arrive.x + 0.5, 32], ['fade', 'in'], ['bgm', C17B_TRACKS.garden], w(700),
  ...N('戸の先に、空があった。', '紫の草が、風にゆれている。\n月が、二つ。'),
  ...S(SP, 'お外だ！　…お月さまが、二つ？'),
  ...S(CZ, '星の並びが、全部ちがいます。\nこんな空、知りません…。'),
  ...S(NO, 'どっちにしろ、外だな。\nちょっと、見てくる。'),
  ['look', Y.bump.x - 2, Y.bump.y + 0.6], hush(1500), sfx('hit'), ['shake'], act('hs', 'c17bx_star', Y.bump.x + 0.5, Y.bump.y + 0.4, 'down', { lift: 0.8, shadow: false }), ...N('ごつん。', 'ノクトが、空に頭をぶつけた。'),
  ...S(NO, '…うその空だ。'),
  ...gone('hs'), ['look', Y.arrive.x + 0.5, 35],
  ...S(KP, 'ふるさとの空です。\n船が、覚えています。'),
  // 石の 板: 大きな 竜が すわり、足もとに 小さな 人が 三人
  ...yardStage(bd(G.x - 2, G.y - 1.4, 'up')), ['look', G.x + 0.5, Y.slab.y + 2.6], hush(1900), mv('bd', ...GB, 2.2), ['face', 'bd', 'down'], hush(500), bd(...GB, 'down', 'sit'), sfx('c15_stomp'),
  ...N('{buddy}が、絵の前に行って\n同じ形に、座った。'),
  hush(900), ['look', G.x + 1, G.y - 3.4],
  ...S(KP, '…1024番は、\nねぼうの子でした。', '毎朝、たたきました。'),
  ...tap(), ...N('こつん。'),
  ...S(KP, 'お返事は、ありません。\nとくとくと、音は、していました。', 'よく、ねむる子です。\nそれで、いいのです。でも。'),
  ...pastScene(),
  ...yardStage(bd(...GB, 'down', 'sit')), ['look', G.x + 1, G.y - 3.4],
  ...S(KP, '呼ぶ声と、お返事が、\n聞こえました。', 'ここには、それが、ありません。\nだから、声のある所へ。'),
  ...S(SP, '…あの、小さい毛布は？'),
  ...S(KP, '取ってあります。', '帰ってきた時に、\n寒くないように。'),
  hush(1900),
  ...S(SP, 'あのね。村で、みんなで、\nわいわい、しゃべってたの。', 'そしたら、こつん、って。\nだれも、たたいてないのに。'),
  ...S(KP, '……。'),
  bd(...GB, 'down'), mv('kp', GB[0] + 2.1, GB[1] + 0.1, 1.8), ['face', 'kp', 'left'], bd(...GB, 'right'), ['look', GB[0] + 0.9, GB[1] + 0.8],
  ...N(`${KP}は、{buddy}の前に立った。`),
  // 手を 上げて。…下ろす。もう一度、上げる（第1幕と おなじ 動き・おなじ 絵）
  ...((x, y) => [kp('_hand', x, y, 'left'), hush(900), kp('', x, y, 'left'), hush(900), kp('_hand', x, y, 'left'), hush(1400), kp('_knock', x, y, 'left'), ...soft(), ...N('こつん。'), kp('', x, y, 'left'), sfx('wind'), hush(5600)])(GB[0] + 2.1, GB[1] + 0.1),
  bd(...GB, 'right', 'sniff'), hush(600), ...N('{buddy}が、頭を下げた。\nそうっと。…そうっと。'), mv('bd', GB[0] + 0.35, GB[1], 0.5, { keepDir: true }), ...soft(), ...N('こつん。'),
  hush(4600),
  ...S(KP, '……いい、お返事です。'),
  bd(...GB, 'right'), ...N('ノクトが、後ろを向いた。\nうその空を、ずっと見ている。'),
  hush(1300), ...S(SP, 'ねえ。あのお月さま、低いよ。\n…手が、とどくかな。'),
  ...mark(C17B.yard), ['fade', 'out'], ...gone('kp', 'bd'), ['hideNpc', 'c17b_keeper2', false], ['look'], ['fade', 'in'], obj(), ['bgm', 'resume'], // ここで 一度 手を はなす: 庭を 歩いて、月に さわると 船の 声（見るだけの 時間が 長く ならない ように）
];

// ───── 4 船の 声 ─────
const voiceScene = () => [
  ['bgm', null], hush(500), sfx(PON), ['shake'], ...N('ぽーん。'), ...yardStage(bd(...GB, 'down')), ['look', G.x + 0.5, G.y - 6.5], sfx(PON), fx('white17', G.x + 0.5, G.y - 6), hush(3000), // 白く なる 空が、横長の 画面でも 見える 高さ → つぎの せりふで みんなの 所へ
  ...S(SV, '見張り星、もどりました。'), ['look', G.x + 0.5, G.y - 3],
  ...S(CZ, '見張り星って…\n穴に落ちた、あの星ですか！？'),
  ...S(SV, '1024の声を、聞きました。'),
  ...S(NO, '…骨の谷で、ほえた時か。'),
  ...S(SV, '1024、確認。', '全部の卵が、かえりました。\nおむかえを、始めます。'),
  ...S(SP, 'おむかえ…？'),
  mv('kp', ...GK, 2.4), ['face', 'kp', 'down'],
  ...S(KP, '昔の、約束です。', '卵が、みんなかえったら、\nみんなを乗せて、次の星へ。'),
  ...S(CZ, 'みんなって…。\n大地の竜たち、全部ですか！？'),
  ...S(NO, '待て。\n本人たちに、聞いたのか。'),
  hush(1500), sfx(PON),
  ...S(SV, '1024。\nゆりかごへ、どうぞ。'),
  ['look', G.x + 0.5, G.y - 0.6], bd(...GB, 'down'), ['move', 'bd', [[G.x - 1.6, G.y - 0.6], [G.x - 1.2, G.y - 0.5], [G.x + 0.5, G.y - 0.5]], { speed: 5 }], ['face', 'bd', 'down'], ['face', 'me', 'down'], sfx('c15_kyu'), // 小さな 人の うしろに、大きな 体（ぜんぶ 見えて いる）
  named((n) => N(`{buddy}が、${n}の\n後ろにかくれた。`)), hush(900), ...N('…全部、見えている。'),
  mv('kp', G.x + 2.8, G.y + 1.4, 3.4), mv('kp', G.x + 1.7, G.y + 1.8, 3), kp('', G.x + 1.7, G.y + 1.8, 'down'), hush(700), // みんなの 前に 立つ
  ...S(KP, 'この子は、\n1024では、ありません。'),
  hush(1700),
  ...S(KP, '{buddy}、です。'),
  ...S(SP, `${KP}…！`),
  ...tap(), ...N('こつん。'),
  ...S(KP, '…あと、1回です。'),
  ...S(NO, '今、数えるな。'),
  hush(900), ...S(SV, '……。'), hush(900),
  ...S(SV, 'その番号は、ありません。', '数え係を、呼びます。'),
  ...mark(C17B.voice), obj(),
];

// ───── 5 カゾエール ─────
const Z = [G.x + 0.5, G.y - 4.2];
const kz = (art = '') => act('kz', MONSTERS[C17B_BATTLE.kazo] ? `monf:${C17B_BATTLE.kazo}${art}@84` : 'c17bx_armtree', ...Z);
const kazoStage = (art) => [['fade', 'out'], ['guestHide', false], ['teleport', YARD, G.x, G.y, 'up'], ['hideNpc', 'c17b_tree'], ['hideNpc', 'c17b_kazo'], ['hideNpc', 'c17b_keeper2'], ['look', G.x + 0.5, G.y - 2.2], fx('white17', G.x + 0.5, G.y - 6), kz(art), bd(G.x + 3.6, G.y + 0.4, 'up'), kp('', G.x - 2, G.y - 0.6, 'up'), ['fade', 'in'], w(400)];
const countScene = (cont) => [
  ...(cont ? [] : yardStage(fx('white17', G.x + 0.5, G.y - 6))),
  ['look', Y.tree.x + 0.5, Y.tree.y + 3], hush(700), sfx('c15b_rustle'), ['shake'], hush(500), ['hideNpc', 'c17b_tree'], act('kz', 'c17bx_armtree', Y.tree.x + 0.5, Y.tree.y + 0.6), mv('kz', ...Z, 4), kz(),
  ['look', G.x + 0.5, G.y - 2.2], bd(G.x + 3.6, G.y + 0.4, 'up'), kp('', G.x - 2, G.y - 0.6, 'up'),
  ...N('庭の木が、立ち上がった。\n…木じゃない。全部、腕だ。'),
  ...S(KZ, '数え係の、カゾエールです。\nでは、みなさんを、数えます。', '1、2、3、4…。\n…多い。', 'もう一度。1、2、3…。\n…やっぱり、多い！'),
  ...S(CZ, 'わたしたちも、数えてます！\n卵じゃないです！'),
  ...S(KZ, 'いつもは、1つ、足りません。\n今日は、多い。どうして。', '数が合わないと、\nねむれないんです…！'),
  ...S(SP, '目の下、真っ黒だよ…。'),
  ...S(NO, '寝ろ。'),
  ...S(KZ, '寝ます。みなさんを、全部、\nお船に乗せたら！'),
  ...mark(C17B_MARK.seen),
];
const countAgain = () => [
  ['bgm', null], ...kazoStage(''),
  ...S(KZ, '…やっぱり、多いんです。\nもう、7回、数えました。'),
  ...S(NO, '邪魔をするぞ。\n…悪いが、でたらめな数を言う。'),
  ...S(SP, '得意！'),
];
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const fight = () => [...showMon(C17B_BATTLE.kazo), ['battle', C17B_BATTLE.kazo], ['showMon', null], ...wonMark(C17B_MARK.won), ...calmScene()];
const calmScene = () => [
  ['bgm', null], ...kazoStage('~dizzy'),
  ...S(KZ, '4…。9…。…こんにちは。\n……数じゃ、ないのが、出ました。'),
  sfx('c15b_rustle'), mv('kz', Z[0] + 0.5, Z[1], 5, { keepDir: true }), mv('kz', Z[0] - 0.5, Z[1], 5, { keepDir: true }), mv('kz', ...Z, 5, { keepDir: true }), sfx('hit'), ['shake'], hush(500),
  ...S(SP, '動かないで。\n今、ほどくからね。'),
  ...[0, 1, 2, 3].flatMap((i) => [sfx('c15b_rustle'), mv('kz', Z[0] + (i % 2 ? 0.14 : -0.14), Z[1], 3, { keepDir: true }), hush(460)]), kz('~calm'), hush(600),
  ...S(KZ, '…数えなくて、いいのですか。'),
  ...S(CZ, 'ねむれない夜は、\n羊を数えるんですよ。'),
  ...S(KZ, 'ひつじ。…いません。'),
  bd(G.x + 6, Z[1] + 1.4, 'left'), mv('bd', G.x - 5, Z[1] + 1.4, 3.4), ...N('{buddy}が、目の前を\nとことこ、と横切った。'),
  ...S(KZ, '竜が、1ぴき…。'),
  ['face', 'bd', 'right'], mv('bd', G.x + 6, Z[1] + 1.4, 3.4), ...N('もう一度、横切った。'),
  ...S(KZ, '竜が……。　すう。'),
  ...S(NO, '二ひきめで、寝たぞ。'),
  ...gain(C17B.calm, [['star_shard', 18], ['silver_shard', 18], ['star_shard', 20], ['land_shard', 20]]),
];

// ───── 6 船が 起きる ─────
const wakeScene = (cont) => [
  ...(cont ? [] : [['bgm', null], ...kazoStage('~calm')]),
  hush(1900), sfx(PON), ['look', G.x + 0.5, G.y - 1],
  ...S(SV, '数え係、お休み。', '代わりに、船が数えます。'),
  sfx('c15_stomp'), ['shake'], w(300), ['shake'], ...N('ごごごごご…！'),
  ...S(SV, '10。'),
  ...S(CZ, '数、続いてましたー！'),
  ...S(KP, '船が、起きます。\n外へ！　森へ！'),
  ['fade', 'out'], ...gone('kz', 'kp', 'bd', 'white17'), ...['c17b_tree', 'c17b_kazo', 'c17b_keeper2'].map((k) => ['hideNpc', k, false]), ['look'], ['teleport', HALL, H.run[0].x, H.run[0].y + 5, 'down'], ...mark(C17B.wake), obj(), ['bgm', 'resume'], ['fade', 'in'],
];
const countEvent = (x) => [...(x.flag(C17B_MARK.won) ? calmScene() : [...(x.flag(C17B_MARK.seen) ? countAgain() : countScene(false)), ...fight()]), ...wakeScene(true)];
// 庭の 月に さわる → 船の 声 → カゾエール → 船が 起きる は、つづけて。どこで 切れても、その 先から
const chain = (first) => [...first, ...countScene(true), ...fight(), ...wakeScene(true)];

// 走る 間の 帯の 文（遊びは world/qv-scenes-c17b.js）
// 庭の 月・へこみ: 調べて いる 間、ついて 来る 相棒は 横へ よける（絵を かくさない）。相棒が いない 時は 何も おかない（pal は world/qv-scenes-c17b.js）
export const ASIDE17 = { pal: () => false };
const MOONS = [{ to: 24, bd: [17.4, 8.6, 'left'] }, { to: 99, bd: [30.6, 8.6, 'right'] }], BUMP = [{ to: 99, bd: [37.4, 28.8, 'right'] }];
export const ASIDE_SPOTS = [...MOONS, ...BUMP].map((q) => q.bd);
const aside = (spots, steps) => [['call', async (run) => {
  const s = run.everyone[0], q = spots.find((p) => (s?.x ?? 0) < p.to); if (!s || !ASIDE17.pal(run.world, run.everyone)) return run.runSteps(steps);
  await run.runSteps([['guestHide', true], bd(...q.bd), ...steps, ['remove', 'bd'], ['guestHide', false]]);
}]];

const touchMoon = () => aside(MOONS, N('手を伸ばすと、さわれた。\n…けっこう、低い。'));

export const C17B_RUN = {
  pon: PON, name: (n) => `${KP}「${n}！　右です！」`, nocto: [`${KP}「ノクト！　上！」`, 'ごつん。', `${NO}「もっと、早く言え！」`], hands: `${KP}「スピカ！　チズ！　手を！」`, pal: `${KP}「{buddy}！　こっちです！」`,
  one: [`${SV}「1。」`, `${SV}「…1。」`, `${SV}「……1。」`], wait: '船が、待ってくれているみたいだ', carry: `${KP}が、手を引いて来た`, busy: () => false,
};

// ───── 7 白い 空 ─────
const FX = F.door.x + 0.5, FY = F.door.y + 7;
const NEAR = [8, 9]; // 部屋の 前の 2台（ROBOS17A の 番号）
export const C17B_NEXT = { steps: () => [] }; // 第3幕が、白い 空の あとへ そのまま つなぐ 所（第3幕の 旗が 開いて いる 時だけ 入れる）
const skyScene = () => [
  ['bgm', null], ['fade', 'out'], ['teleport', IRON, F.door.x, FY, 'down'], ...NEAR.map((i) => ['hideNpc', `c17a_n${i + 1}b`]), ...NEAR.map((i) => act(`rb${i}`, roboArt17(i, '_b'), ROBOS17A[i].x + 0.5, ROBOS17A[i].y + 0.6)), kp('_hold', FX + 1.8, FY + 0.2), bd(FX - 2.6, FY + 1, 'down'), ['look', FX, FY], ['fade', 'in'], w(500),
  ...S(SV, '0。'),
  sfx('c15_stomp'), ['shake'], w(260), ['shake'], ...[[-4, 1], [3, -2], [5, 3], [-2, 4]].flatMap(([a, b], i) => [act(`cl${i}`, 'c17bx_clod', FX + a, FY + b, 'down', { lift: 6 }), ['move', `cl${i}`, [[FX + a, FY + b, 0]], { speed: 9, keepDir: true, nowait: true }]]), w(700), sfx('blast'), ['shake'], fx('open17', FX, FY - 4), w(900), sfx('wind'), ['shake'], hush(1600), sfx('wind'), hush(900),
  act('ring17', 'c17x_wave', ROBOS17A[8].x + 0.5, ROBOS17A[8].y - 0.5, 'down', { shadow: false, live: 'light' }), sfx(RING), ...N('ちりん。'), sfx(RING), w(300), sfx(RING), w(300), sfx(RING), ...N('ちりん、ちりん、ちりん…！'), sfx(RING), sfx('wind'), ...N('森じゅうの葉が、外の風で鳴った。'),
  hush(4200), ...[0, 1, 2, 3].map((i) => ['remove', `cl${i}`]), ['remove', 'ring17'],
  ...S(NO, '…全員、いるな。', `…おい、${KP}。`),
  ['look', FX + 0.9, FY], kp('', FX + 1.8, FY + 0.2), hush(1500),
  ...tap(), ...N('こつん。'),
  ...S(KP, '…今ので、100回です。', '覚えました。'),
  ...S(CZ, 'あの。さっき、みんなの事、\n名前で呼んでましたよ。'),
  ...S(KP, 'はい。', 'みなさんの番号は、\n忘れました。'),
  ...S(SP, 'うん！　…それで、いい！'),
  hush(1200), ['face', 'bd', 'up'], ['look', FX - 1, FY - 0.6], hush(1700), ['face', 'kp', 'up'], hush(700),
  fx('white17', FX, FY - 6), ['look', FX, FY - 3], hush(3800),
  ...N('空が、白かった。', '雲も、鳥も、お日様も、ない。\nどこまでも、真っ白だった。'),
  hush(1300), ['remove', 'white17'], ['look', ROBOS17A[8].x + 1.4, ROBOS17A[8].y + 1.4], hush(900), act('rb8', roboArt17(8), ROBOS17A[8].x + 0.5, ROBOS17A[8].y + 0.6), act('bl', 'c17x_blanket_open', ROBOS17A[8].x + 0.5, ROBOS17A[8].y + 1.1), sfx('c15b_rustle'), hush(700),
  ...S(RB, '…朝ですか。'),
  ['look', ROBOS17A[9].x - 0.6, ROBOS17A[9].y + 1.4], hush(700), act('rb9', roboArt17(9), ROBOS17A[9].x + 0.5, ROBOS17A[9].y + 0.6), act('bm', 'c17x_blanket_open', ROBOS17A[9].x + 0.5, ROBOS17A[9].y + 1.1), sfx('c15b_rustle'), hush(500),
  ...S('ロボットたち', '朝ですか。'), ['look', FX, FY - 1], ...S('ロボットたち', '朝ですか。'),
  hush(1600), ...N('だれも、返事ができなかった。'),
  // ここから あとは、だれも 話さない
  fx('hush17', FX, FY), hush(1900), ['chapter', C17B_TITLE.act, 'クリア！'],
  ['fade', 'out'], ...mark(C17B.act2), ...gone('kp', 'bd', 'bl', 'bm', 'rb8', 'rb9', 'open17', 'hush17'), ...NEAR.map((i) => ['hideNpc', `c17a_n${i + 1}b`, false]), ['look'], obj(), w(500), ['fade', 'in'], ['bgm', 'resume'],
  ['call', async (run) => { await run.runSteps(C17B_NEXT.steps(run)); }],
];

// ───── あとの ひとこと・調べられる 物 ─────
let turn = 0;
const keeperTalk = (x) => {
  if (!x.flag(C17B.guess)) return S(KP, 'この子の、子どもの子どもに、\nみなさんは、会っています。');
  if (!x.flag(C17B.act2)) return [...tap(), ...N('こつん。')];
  const l = [[named((n) => S(KP, `${n}。…はい。\n呼んでみた、だけです。`))], S(KP, 'スピカ。チズ。ノクト。{buddy}。\n…全員、います。'), S(KP, 'ノクトは、10番…。\nいえ。ノクトです。')];
  return l[turn++ % l.length];
};
export function c17bScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []), hint = (...l) => on(() => N(...l));
  return {
    c17b_start_event: on((x) => (x.flag(C17B_NEED) && !x.flag(C17B.start) ? startScene() : [])),
    c17b_cradle_event: on((x) => (x.flag(C17B.start) && !x.flag(C17B.found) ? cradleScene() : [])),
    c17b_guess_event: on((x) => (x.flag(C17B.found) && !x.flag(C17B.guess) ? guessEnd() : [])),
    c17b_last_event: on((x) => (x.flag(C17B.guess) && !x.flag(C17B.last) ? lastScene() : [])),
    c17b_garden_event: on((x) => (x.flag(C17B.last) && !x.flag(C17B.yard) ? yardScene() : [])),
    c17b_voice_event: on((x) => (x.flag(C17B.yard) && !x.flag(C17B.voice) ? chain([...touchMoon(), ...voiceScene()]) : [])),
    c17b_count_event: on((x) => (x.flag(C17B.voice) && !x.flag(C17B.calm) ? countEvent(x) : [])),
    c17b_wake_event: on((x) => (x.flag(C17B.calm) && !x.flag(C17B.wake) ? wakeScene(false) : [])),
    c17b_sky_event: on((x) => (!x.flag(C17B.wake) || x.flag(C17B.act2) ? [] : x.flag(C17B_MARK.out) ? skyScene() : [['call', async (run) => { if (!C17B_RUN.busy(run.world, run.owner)) await run.runSteps(skyScene()); }]])), // ルーラで 森へ 出た 時も。家族が まだ 走って いる 間は 待つ
    // 昔の 海岸で 切れて 入り直した 人は、庭の 入り口へ
    c17b_past_event: on(() => [['fade', 'out'], ['teleport', YARD, Y.arrive.x, Y.arrive.y, 'up'], ['fade', 'in']]),
    // 人・ロボット
    c17b_x_keeper: on(keeperTalk),
    c17b_x_kazo: on(() => [...S(KZ, '竜が…2ひき…。　すう。'), ...N('…やっと、二ひきになった。')]),
    c17b_x_up: on(() => [...S(RB, '朝ですか。'), ['choice', 'ロボットに…', ['まだだよ', 'もう少し、ねてて'], [[], []]], ...S(RB, 'では、もう少しだけ。')]),
    // ゆりかごの 間
    c17b_x_tag: hint('数字の横に、小さな丸がある。\n「おきた」の、しるしらしい。'),
    c17b_x_n388: hint('右側だけ、すりへっている。\n…本当に、右向きだ。'),
    c17b_x_n7: on(() => [sfx(RING), ...N('からをつつくと、鈴みたいな音がした。\n歌う子だったらしい。')]),
    c17b_x_n640: hint('毛布のはしが、かじってある。\n小さな、歯形がならんでいる。'),
    c17b_x_shell: hint('光にかざすと、うすい虹色だ。\n内側は、つるつるしている。'),
    c17b_x_lamp: hint('1023の明かりが、ともっている。\n一番奥にも、一つ。'),
    c17b_x_last: on((x) => (x.flag(C17B.last) ? N('小さな毛布が、少しくぼんでいる。\n…{buddy}の、あごの形だ。') : [])),
    c17b_x_dust: hint('ほこりを、一つずつ運んでいる。\n道を開けると、おじぎをした。'),
    c17b_x_light: hint('丸い明かりが、付いてくる。\n足元を、照らしてくれるらしい。'),
    // 船の 庭
    c17b_x_grass: hint('さわると、ほんの少し温かい。\nふるさとの、におい。…だれかの。'),
    c17b_x_moon: on(touchMoon),
    c17b_x_bump: on(() => aside(BUMP, [...N('空に、小さなへこみがある。'), ...S(NO, '…見るな。')])),
    c17b_x_robo: hint('花に、水をやっている。\n花も、おじぎをした。'),
    c17b_x_bug: hint('花を一つかかえて、飛んでいる。\nとなりの花壇へ、お引っ越しらしい。'),
    c17b_x_slab: hint('大きな竜と、小さな人が三人。\nみんな、同じ方を見て笑っている。'),
    c17b_x_tree: on(() => [sfx('c15b_rustle')]),
  };
}
export const CH17B_STORY_SCRIPTS = ['c17b_start_event', 'c17b_cradle_event', 'c17b_guess_event', 'c17b_last_event', 'c17b_garden_event', 'c17b_voice_event', 'c17b_count_event', 'c17b_wake_event', 'c17b_sky_event'];

// 前の 幕の 人の ひとこと（第2幕の あと）。前からの 用事が ある 時は、つづけて そのまま
const FK = (k) => C15C_FOLK[k].name;
export const C17B_AFTER = {
  c17a_x_pika: () => S(PIKA17, '空が、真っ白です。\n…わたしは、何も、磨いていません。', '本当です。'),
  c17a_x_shop: () => [...S('店番のロボット', 'いらっしゃいませ！'), ...N('…起きていると、普通の店だ。'), ['shop', C17A_SHOP]],
  c16a_doko: () => S(FK('doko'), '地面が、おなか鳴らした！\nドコじゃないよ！　…今のは、ドコ。'),
  c15c_v_oodon: () => S(FK('oodon'), '大地が、起きた音だ。\n…こんな音、わしも、初めて聞く。'),
  c15c_v_keeper: () => S(FK('keeper'), '竜の子たちがね、みんなで、\n同じ空を見てるの。'),
  c15c_v_master: () => S(FK('master'), '遠くに、もう一つ足音が増えた。\n…山より、大きいぞ。'),
  c15c_v_watch: () => S(FK('watch'), '北の山の間に、丘が一つ増えた。\n…昨日は、なかった。'),
  c15a_hermit_talk: () => S('ヤドロック', '潮のにおいが、変わったの。\nなに、わしは動かん。いつもの事じゃ。'),
};
const plain = (l) => l.length <= 1 && l.every((st) => st[0] === 'call');
const NOWAS = new Set(['c17a_x_pika', 'c17a_x_shop']);
const list = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
// prev … 今の 台本（第1幕の ひとことが 入って いる）・was … その 前の 台本（用事だけを とり出す）
const wrapAfter = (id, prev, was, add) => (x) => {
  if (!x.flag(C17B.act2)) return list(prev, x); if (NOWAS.has(id)) return add();
  const l = list(was, x); return l.some((st) => !['say', 'sfx', 'wait'].includes(st[0])) && !plain(l) ? [...add(), ...l] : add();
};

const at = (map, p) => ({ map, x: p.x, y: p.y }), up = (l) => [at(IRON, F.door), at(ROOM, R.back), ...l], deep = (l) => up([at(HALL, H.door), ...l]);
export const CH17B_OBJECTIVE_TARGETS = {
  [C17B_OBJ.go]: up([{ ...at(HALL, { x: H.stand.x, y: H.scene.y }), need: C17B.start }]), // 戸の 向こうに 着いた 時は、すぐ 前の 場面の 線（なかった 時は、来た 戸を さして 行ったり 来たり した）
  [C17B_OBJ.found]: up([at(HALL, H.stand)]), [C17B_OBJ.guess]: up([at(HALL, H.last)]), [C17B_OBJ.last]: deep([at(YARD, Y.slab)]), [C17B_OBJ.yard]: deep(Y.moons.map((q) => at(YARD, q))), [C17B_OBJ.voice]: deep([at(YARD, { x: Y.stand.x, y: Y.again.y })]),
  // 走り出す 前に 切れた 人は、庭の 場面の 線へ（森の とびらを さすと、行っても 何も 起きない）。走り出したら 森へ
  [C17B_OBJ.calm]: [...deep([at(YARD, { x: Y.stand.x, y: Y.again.y })]).map((q) => ({ ...q, unless: C17B.wake })), ...[at(YARD, Y.south[1]), at(HALL, H.south[1]), at(ROOM, R.south[1]), at(IRON, F.doorIn)].map((q) => ({ ...q, need: C17B.wake }))],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH17B_OBJECTIVE_TALK = {
  [C17B_OBJ.go]: T4('「1から1024」と書いた戸だ。', 'ついに、開くぞ！　一番乗りだ！', '見せたい所が、あるそうです。', `おはよう、${KP}！`),
  [C17B_OBJ.found]: T4('明かりの下の、影の形を見よう。', '全問正解、いただきだぜ！', '首や角の形が、手掛かりですね。', 'だーれの、あかちゃん？'),
  [C17B_OBJ.guess]: T4('あと一つだけ、灯りがない。', '…今は、静かに歩くぜ。', '{buddy}が、先に行きましたよ。', '{buddy}、まってー。'),
  [C17B_OBJ.last]: T4('次の戸が、開いている。', '外の風だ！　…外か？', '何か、話してくれそうです。', 'おつきさま、ふたつあるよ！'),
  [C17B_OBJ.yard]: T4('月は、庭の奥の、右と左だ。', '月に、一番乗りだぜ！', '本物より、ずっと近いですね。', 'おつきさま、なでなでする！'),
  [C17B_OBJ.voice]: T4('数えている間に、技を使おう。', '百万！　…どうだ！', 'きっと、とてもねむいんですね。', 'いち、に、ご、はち！'),
  [C17B_OBJ.calm]: T4('来た道を、森までもどろう。', '走れ走れ！　おれが先頭だ！', '足元に、気をつけてくださいね。', 'よーい、どん！　森まで走るよ！'),
  [C17B_OBJ.act2]: T4('空の色が、変わってしまった。', '何が来ても、おれがいるぜ。', 'みんな、そばにいてくださいね。', '{buddy}、おてて、つなご。'),
};
export function applyCh17b(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c17bScripts(open));
  for (const id of CH17B_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい（印は リーダーの 冒険に つく）
  if (open) for (const [id, add] of Object.entries(C17B_AFTER)) { const prev = SCRIPTS[id], f = wrapAfter(id, prev, prev?.was17 ?? prev, add); if (prev?.split) f.split = true; if (prev?.storyIf) f.storyIf = prev.storyIf; f.was17 = prev?.was17 ?? prev; SCRIPTS[id] = f; }
}
mergeBossHints({}, { retry: { [C17B_BATTLE.kazo]: 'c17b_count_event' }, who: { [C17B_BATTLE.kazo]: NO } }); // ヒントの 3つの 文は 戦いの 係（data/boss-hints-c17b.js）
