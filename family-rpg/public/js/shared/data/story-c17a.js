// 第5部 第3章 第1幕「とびらの中」（第159回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch3.md・台本 docs/part5-ch3/serifu-c17ab.txt。芯「名前を よぶ 人が いる」）
//   0 とびら（c17a_start）→ 1 鉄の森が 鳴る（c17a_forest）・ねむる ロボット（c17a_robot）→ 2 卵番・名前（c17a_keeper）→ 3 毛布くばり（c17a_round → c17a_blanket。遊びは world/qv-scenes-c17a.js）
//   → 4 ピカピカン（c17a_pika）→ 5 卵番の 部屋・みんなで 毛布を かける（c17_act1）
// きまり: 第3・4幕の ひみつ（船の 名前・相棒の わけ・地図の 番号）は においも 出さない。船も だれも わるものに しない。毛布の 場面に 説明の 文を 足さない
import { share16 } from './story-c16b.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C15C_FOLK } from '../maps/c15c-names.js';
import { C16D_MAP } from '../maps/c16d-flags.js';
import { DOOR_POS16D as O } from '../maps/c16d-rows.js';
import { C17A, C17A_NEED, C17A_MAP, C17A_BATTLE, C17A_TRACKS, C17A_ACT_TITLE } from '../maps/c17a-flags.js';
import { C17A_MARK, C17A_SHOP, KP17, PIKA17, C17A_WAVE, roboArt17 } from '../maps/c17a-names.js';
import { IRON_POS17A as P, ROBOS17A, TREES17A, ROOM_POS17A as R } from '../maps/c17a-rows.js';
import { MONSTERS } from './monsters.js';
import { C17A_OBJ, objective17a } from './c17a-objective.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU, KP = KP17, WHO = '？？？', PK = PIKA17, RB = 'ロボット';
const { iron: IRON, room: ROOM } = C17A_MAP, DOOR = C16D_MAP.door;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // 前の sync … そこまでの 話を 見おわってから 印を つける（先に つくと、話の とちゅうで つぎの 遊びや 人が 出て しまう）
// 印と 品は 1つの まとまり（印の すぐ 後に 品。間に sync・文を はさまない ＝ どこで 切れても、品は ちょうど 1回）
const gain = (f, items, show = []) => [['sync'], ['flag', f], ...show, share16(items, /^c1[567]/), ...items.map(([id, n]) => ['item', id, n]), ['sync']]; // share16 … 家族で 分かれて いて、その 場に いない 人にも 同じ 時に 1回
const wonMark = (f) => [['flag', f], ['sync']]; // 戦いに 勝った すぐ 後（前に sync を おかない ＝ 直後に 切れても、戦い なおしに ならない）
const w = (ms) => ['wait', ms], sfx = (n) => ['sfx', n];
const act = (id, sprite, x, y, dir = 'down', o = {}) => ['actor', id, { sprite, x, y, dir, ...o }];
const bd = (x, y, dir = 'down') => act('bd', 'c15_buddy_5', x, y, dir);
const mv = (id, x, y, speed, o = {}) => ['move', id, [o.lift === undefined ? [x, y] : [x, y, o.lift]], { speed, ...o }];
const kp = (art, x, y, dir = 'down', o = {}) => act('kp', `c17x_keeper${art}`, x, y, dir, o);
export const objStep17a = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objective17a((f) => !!c.flags?.[f])]]); }];
const obj = objStep17a;
const RING = 'sparkle'; // 葉が 1枚 鳴る（曲の 係の 音が できるまで、今 ある 音）
// 家族の ならび: 先頭の 人から（番号も この 順）
const family = (run) => { const l = [...run.everyone], i = l.indexOf(run.owner); if (i > 0) l.unshift(...l.splice(i, 1)); return l; };
const lead = (run) => family(run)[0].char.name;

export const C17A_TITLE = { chapter: '第3章　落ちてきた星', act: `第1幕　${C17A_ACT_TITLE}` };

// ───── 0 とびら ─────
const knock = (n, gap = 420) => Array.from({ length: n }, () => [sfx('c15_knock'), w(gap)]).flat();
const drum = () => [sfx('c15_don'), w(420), sfx('c15_doko'), w(480), sfx('c15_don'), w(500)];
const knockScene = () => {
  const { x, y } = O.stand, G = [O.door.x + 0.5, O.door.y + 1];
  return [
    ['bgm', null], ['fade', 'out'], ['teleport', DOOR, x, y - 3, 'up'], bd(x + 3, y - 2.2, 'up'), ['look', G[0], G[1] + 2.4], ['fade', 'in'], w(500),
    ...N('とびらは、今日も静かだ。\nくもった銀色に、みんなが映る。'),
    ...S(CZ, 'この前、中から、こつんって。\n…聞こえました、よね？'),
    ...S(SP, 'おうちに行った時は、\nまず、とんとん、だよ！'),
    ['call', async (run) => {
      let one = false, three = false, go = false, strong = false;
      const pick = (f) => [['call', async () => { f(); }]];
      for (let i = 0; i < 8 && !go && !run.aborted; i++) {
        let k = 2;
        await run.runSteps([['choice', 'とびらを…', ['一回、たたく', '三回、たたく', 'ドン、ドコ、ドン'], [pick(() => { k = 0; }), pick(() => { k = 1; }), pick(() => { k = 2; })]]]);
        if (run.aborted) return;
        if (k === 0) { one = true; await run.runSteps([...knock(1), ...N('こつん。'), w(1100), ...knock(1), ...N('…こつん。'), ...S(SP, 'お返事、来た！')]); }
        else if (k === 1) { three = true; await run.runSteps([...knock(3), ...N('こつん、こつん、こつん。'), w(900), ...knock(2), w(420), ...knock(1), ...N('こつん、こつん、…こつん。'), ...S(CZ, '同じ数です！\n中で、数えてます！')]); }
        else go = true;
        if (run.aborted) return;
        if (one && three && !go && !strong) { strong = true; await run.runSteps([sfx('hit'), ['shake'], ...N('ごん！\nノクトが、強めに打った。'), w(1000), sfx('hit'), ['shake'], ...N('…ごん！'), ...S(NO, '…強さまで、返してきたぞ。')]); }
      }
    }],
    ...drum(), ...N('ドン、ドコ、ドン。'),
    ['wait', 3600, true],
    sfx('c15_don_far'), w(900), sfx('c15_knock'), w(160), sfx('c15_knock'), w(1000), sfx('c15_knock'), w(160), sfx('c15_knock'), w(260), sfx('c15_knock'), w(160), sfx('c15_knock'), w(1300), sfx('c15_don_far'),
    ...N('ドン。…ドコ。…ドコ、ドコ。\n……ドン。'),
    ...S(SP, 'あっ。今、まちがえた！'),
    ...S(NO, '言ってやるな。\n…初めてなんだろ。'),
    sfx('c15_knock'), w(160), sfx('c15_knock'), w(1100), sfx('c15_knock'), w(160), sfx('c15_knock'), w(700),
    ...N('ドコ。…ドコ。'),
    ...S(CZ, '（練習、してます…！）'),
    w(900), ...drum(), ...N('ドン、ドコ、ドン。'),
    ...S(SP, 'できたー！'),
    sfx('sparkle'), ...N('とびらに細い光が走った。\nすうっと、左右に開いていく。'),
    ['fade', 'out'], sfx('door'), ...mark(C17A.start), w(400), ['fade', 'in'], ['look', G[0], G[1] + 1], w(700),
    ...N('中には、だれもいない。\n四角い足跡が、奥へ走っていた。'),
    ...S(NO, 'あいさつだけして、\n行っちまったのか。'),
    ['remove', 'bd'], ['look'], obj(), ['chapter', C17A_TITLE.chapter, C17A_TITLE.act], ['bgm', 'resume'],
  ];
};

// ───── 1 鉄の森 ─────
// 葉が 鳴る 輪: 立って いる 所から、となりの 木、その となりの 木へ
const S0 = { x: P.stand.x + 0.5, y: P.stand.y + 0.5 };
const WAVES = (() => { const l = TREES17A.map((q) => ({ ...q, d: Math.hypot(q.x - S0.x, (q.y - S0.y) * 1.2) })).filter((q) => q.d < 20).sort((a, b) => a.d - b.d); return [[0, 1], [1, 3], [3, 7], [7, 13], [13, 22]].map(([a, b]) => l.slice(a, b)); })();
const ringIn = (i) => (C17A_WAVE ? (i ? [] : [act('ring17', 'c17x_wave', WAVES[0][0].x + 0.5, WAVES[0][0].y + 0.5, 'down', { shadow: false, live: 'light' })]) : WAVES[i].map((q, n) => act(`lf${i}_${n}`, 'c17x_ring', q.x + 0.5, q.y + 1.4, 'down', { lift: 2.6, shadow: false, live: 'light' })));
const ringOut = (i) => (C17A_WAVE ? [] : WAVES[i].map((_, n) => ['remove', `lf${i}_${n}`]));
const forestScene = () => {
  const { x, y } = P.stand;
  return [
    ['bgm', null], ['fade', 'out'], ['teleport', IRON, x, y, 'up'], bd(x + 3, y + 0.8, 'up'), ['look', x + 0.5, y - 3], ['fade', 'in'], w(700),
    ...N('とびらの中に、森があった。\n幹も、枝も、葉も、鉄だ。'),
    ...S(NO, '…鉄の森、か。\nあの船長、本当の事を言ってたんだな。'),
    ...S(CZ, '『こわくて、すぐ帰りました』も、\n本当でしたね。'),
    sfx('wind'), ...N('風が、すっと通った。'),
    sfx(RING), act('lf', 'c17x_ring', WAVES[0][0].x + 0.5, WAVES[0][0].y + 1.4, 'down', { lift: 2.6, shadow: false, live: 'light' }), ...N('ちりん。\n葉が一枚、鳴った。'),
    // だれも 話さない 所（曲の はじめの 14.5びょうと 同じ）。曲と 光は、文を 読み終わってから いっしょに 始める（読む 速さで ずれない）。音は 曲が 鳴らす
    ['bgm', C17A_TRACKS.iron], ...ringIn(0), ['remove', 'lf'], ['wait', 3000, true], ...ringIn(1), w(1500), ...ringIn(2), w(1500), ['look', x + 0.5, y - 6], ...ringIn(3), w(1500), ...ringIn(4), ['look', x + 0.5, y - 8], w(2100),
    ...ringOut(0), ...ringOut(1), w(600), ...ringOut(2), w(600), ...ringOut(3), w(700), ...ringOut(4).slice(1), ['wait', 3000, true], ['remove', C17A_WAVE ? 'ring17' : 'lf4_0'],
    ...N('最後の一枚が鳴って\nまた、静かになった。'),
    ['look', x + 1.5, y - 1], w(700), bd(x + 3, y + 0.8, 'left'), sfx(RING),
    ...N('{buddy}が、しっぽの先で\nちりん、と一回おまけをした。'),
    ...mark(C17A.forest), ['remove', 'bd'], ['look'], ['bgm', 'resume'],
  ];
};
const robotScene = () => [
  ['fade', 'out'], ['teleport', IRON, P.robotStand.x, P.robotStand.y, 'left'], ['look', P.first.x + 1.5, P.first.y + 1.4], ['fade', 'in'], w(500),
  ...N('木の根元に、だれか座っている。\n…ロボットだ。目を閉じている。'),
  sfx('c15_kyu'), ...N('頭の上に、鳥の巣があった。\nぴい。'),
  ...S(SP, '（しーっ。…両方、起きちゃう）'),
  ...N('肩に、こけの毛布がかけてある。\n四すみまで、きれいに。'),
  ...S(CZ, '（落ち葉が、一枚も乗ってません。\n今、かけたばかりです）'),
  ...S(NO, '（…かけて回ってるやつが、いるのか）'),
  // どの 木の 根元にも
  ['look', ROBOS17A[3].x + 1, ROBOS17A[3].y + 1], w(1100), ['look', ROBOS17A[4].x, ROBOS17A[4].y + 1], w(1100), ['look', ROBOS17A[2].x + 2, ROBOS17A[2].y], w(1100),
  ...mark(C17A.robot), ['look'],
];

// ───── 2 卵番 ─────
const K = { x: P.land.x + 0.5, y: P.land.y + 0.5 }, ST = P.plaza, BD = [ST.x + 4.2, ST.y - 0.4];
const plazaStage = (art = null) => [['fade', 'out'], ['guestHide', false], ['teleport', IRON, ST.x, ST.y, 'up'], ['look', K.x, K.y + 2], bd(...BD, 'left'), ...(art === null ? [] : [kp(art, K.x, K.y + 1)]), ['fade', 'in'], w(400)];
const tap = () => [sfx('c15_knock'), w(280)];
const meetScene = () => [
  ['bgm', null], ...plazaStage(),
  kp('_fly', K.x - 1.4, K.y, 'down', { lift: 7 }), ['look', K.x, K.y - 1], sfx('wind'), mv('kp', K.x + 0.8, K.y, 1.6, { lift: 5, keepDir: true }),
  ...N('大きな葉が一枚、下りてきた。\nふわり。…ふわり。'),
  mv('kp', K.x - 0.6, K.y, 1.6, { lift: 3.4, keepDir: true }),
  ...N('葉の下に、だれかいる。'),
  ...S(SP, 'わあ…。鳥みたい。\nすごく、きれ…'),
  mv('kp', K.x, K.y, 14, { lift: 0, keepDir: true }), sfx('blast'), ['shake'], ['look', K.x, K.y + 1.5],
  ...N('どすん！！'),
  act('dt', 'c17x_dent', K.x, K.y + 0.3, 'down', { shadow: false }), kp('_land', K.x, K.y), act('um', 'c17x_umb', K.x + 1.3, K.y - 0.2), w(600), kp('', K.x, K.y), w(200),
  ...S(NO, '…着地だけ、鳥じゃないな。'),
  ...S(CZ, '足が！　四角いです！\n足跡の、ひとです！！'),
  ...N('背は、子どもくらい。四角い体に\nやわらかい、こけが生えている。'),
  ['call', async (run) => {
    const l = family(run);
    await run.runSteps([mv('kp', ST.x + 0.5, ST.y - 0.7, 3), ...N(`そのひとは、とことこと来て\n${l[0].char.name}のおでこを、こつん。`), ...tap(), ...S(WHO, 'お客さん、1番。')]);
    for (let i = 1; i < l.length && !run.aborted; i++) await run.runSteps([mv('kp', ST.x + 0.5 + [0, -1, 1, 0, -1, 1][i % 6], ST.y - 0.7, 3), ...tap(), ...S(WHO, `${i + 1}番。`)]);
  }],
  mv('kp', ST.x - 1.6, ST.y + 1, 3), ...tap(), ...S(WHO, '10番。'),
  ...S(NO, '待て。急に、飛んだぞ。'),
  ...S(WHO, '10番が、空いていました。'),
  mv('kp', ST.x + 1.8, ST.y + 1, 3), ...tap(), ...tap(), ...S(WHO, '11番。　12番。'),
  ...S(SP, 'やった！　11番！'),
  mv('kp', BD[0] - 1.5, BD[1], 3), ['face', 'kp', 'right'], ['look', BD[0] - 1, BD[1] + 0.5],
  ...N('最後に、{buddy}の前で止まった。'),
  kp('_hand', BD[0] - 1.5, BD[1], 'right'), w(900), kp('', BD[0] - 1.5, BD[1], 'right'), w(900), kp('_hand', BD[0] - 1.5, BD[1], 'right'), w(1400),
  kp('_knock', BD[0] - 1.5, BD[1], 'right'), sfx('c15c_tap'), ...N('こつん。\nとても、小さな音だった。'),
  kp('', BD[0] - 1.5, BD[1], 'right'), w(1200), sfx('c15_kyu'), w(700), sfx('c15d_fun'), mv('bd', BD[0] + 0.5, BD[1], 2, { keepDir: true }), w(500), mv('bd', BD[0] - 0.8, BD[1], 9, { keepDir: true }),
  sfx('hit'), ['shake'], act('kp', 'c17x_keeper_roll', BD[0] - 1.5, BD[1], 'left'), ['move', 'kp', [[BD[0] - 15, BD[1] + 0.4]], { speed: 10, nowait: true }],
  ...N('ごつーーん！！'),
  w(1300), sfx(RING), w(900), ['look', ST.x + 0.5, ST.y - 0.5], bd(...BD, 'left'),
  act('kp', 'c17x_keeper_leaf', ST.x - 10, ST.y - 0.7, 'right'), mv('kp', ST.x + 0.5, ST.y - 0.9, 5), ['face', 'kp', 'down'],
  ...S(WHO, '…お返事が、ありました。'),
  ...S(NO, '頭つきだ。今のは。'),
  ...S(CZ, 'あの。{buddy}は、何番ですか？'),
  ...S(WHO, '……。', '後で、数えます。'),
  ...S(SP, 'ねえ。あなたの、お名前は？'),
  ...S(WHO, '名前…とは、何番ですか。'),
  ...S(NO, '…話が、進まんな。'),
  ...S(CZ, '番号じゃなくて、えっと…。\n呼ばれたら、振り向いちゃう音です！'),
  ...S(WHO, '音。'),
  ...S(SP, 'うん！　呼んでも、いい？\nあなたの音、今から、みんなで作るの！'),
  ...mark(C17A_MARK.met),
];
const callScene = () => [
  ['choice', 'どんな声で、呼ぶ？', ['大きな声で', '小さな声で'], [
    [sfx(RING), ...N(`「${KP}ー！」\n森の葉が、ちりん、と鳴った。`)],
    N(`「…${KP}。」\n風が、ちょうど止まった。`),
  ]],
  w(2400), act('br', 'c17x_bird', ST.x - 3, ST.y - 3, 'right', { lift: 3, shadow: false }), mv('br', ST.x + 0.5, ST.y - 0.88, 4, { lift: 1.25 }), sfx('c15_kyu'), w(1500),
  ...S(NO, '…おい。こわれたか？'),
  ...S(KP, '今の音を、もう一度、\nお願いします。'),
  mv('br', ST.x + 6, ST.y - 4, 6, { lift: 4, nowait: true }),
  ...S(SP, `${KP}！`), ['remove', 'br'], ...tap(), ...N('こつん。\n自分のおでこを、自分でたたいた。'),
  ...S(CZ, '…お返事です！'),
  ...S(KP, 'もう一度、お願いします。'),
  ...S(CZ, `${KP}！`), ...tap(), ...N('こつん。'),
  ...S(KP, 'もう一度。'),
  ...S(NO, `…${KP}。`), ...tap(), ...N('こつん。'),
  ...S(NO, '…これ、いつまでやるんだ。'),
  ...S(KP, '100回で、覚えます。\nあと、96回です。'),
  ...S(NO, '日が、暮れるぞ。'),
  ...mark(C17A.keeper),
];
const clean = () => ['kp', 'um', 'dt', 'bd', 'br'].map((k) => ['remove', k]);
const roundScene = (again) => [
  ...(again ? [['bgm', null], ...plazaStage('')] : []),
  ...S(KP, '見回りの、時間です。\nみんなに、毛布をかけます。'),
  ...S(CZ, 'さっき、かかってましたよ？'),
  ...S(KP, '朝には、なくなります。', 'なので、毎日かけます。'),
  ...S(NO, '…なぜ、なくなる。'),
  ...S(KP, '考えた事が、ありません。\nかけるのに、忙しいので。'),
  kp('_hold', ST.x + 0.5, ST.y - 0.9), sfx('item'), ...N('こけの毛布を、両手いっぱいに\n受け取った。'),
  ...S(KP, 'ふむと、鳴る板があります。\n起きても、すぐ寝ます。大丈夫です。'),
  ...mark(C17A.round), ...clean(), ['look'], obj(), ['bgm', 'resume'],
];
const keeperScene = (x) => [...(x.flag(C17A_MARK.met) ? [['bgm', null], ...plazaStage('')] : meetScene()), ['nameLand', 'keeper', {}], ...callScene(), ...roundScene(false)];

// ───── 3 毛布くばりの おわり ─────
export const WOKE17 = { few: 1, many: 3 }; // 起こした 数（0 ／ 少し ／ たくさん）。おわりの 場面が かわるだけ
const LINE = [0, 1, 2, 3, 4].map((i) => [ST.x - 1.6 + i * 1.5, ST.y + 3.2]);
const blanketEnd = () => [
  ['call', async (run) => {
    const n = Math.max(0, Number(run.owner.c17aWoke) || 0), many = n >= WOKE17.many, few = !many && n >= WOKE17.few;
    const row = LINE.slice(0, many ? Math.min(LINE.length, n) : few ? 1 : 0), rb = (i, art, dir = 'left') => act(`rb${i}`, roboArt17(i, art), ...row[i], dir), all = (art, dir) => row.map((_, i) => rb(i, art, dir));
    await run.runSteps([['bgm', null], ['fade', 'out'], ['teleport', IRON, ST.x, ST.y, 'up'], ['look', ST.x + 0.5, ST.y + 0.6], kp('', ST.x + 0.5, ST.y - 0.9), bd(...BD, 'left'), ...all('_walk', 'up'), ['fade', 'in'], w(500)]);
    if (run.aborted) return;
    if (!n) await run.runSteps([['look', ST.x + 0.5, ST.y - 4], w(600), ...N('だれも、起きなかった。\n森じゅうの寝息が、そろっている。'), ...S(NO, '（…おれたち、すごいな）')]);
    else if (few) await run.runSteps([...N('後ろで、一台が目を開けた。'), ...S(RB, 'まだ、夜ですか。'), ...S(SP, '夜だよー。'), ...S(RB, 'おやすみなさい。'), sfx('c15b_rustle'), rb(0, '_b')]);
    else await run.runSteps([['look', ST.x + 2, ST.y + 2.4], ...N('振り返ると、長い行列ができていた。'), ...S(RB, 'まだ、夜ですか。'), ...S('後ろのロボット', 'まだ、夜ですか。'), ...S('その後ろのロボット', '…前のひとに、\n聞いてください。'), ...S(SP, 'みんなー！　まだ、夜だよー！'),
      ...row.flatMap((_, i) => [sfx('c15c_tap'), rb(i, '_b'), w(i ? 260 : 700)]), ...N('ぱたん。ぱたん、ぱたん、ぱたん。\n行列は、その場で座って寝た。')]);
    if (run.aborted) return;
    await run.runSteps([['look', ST.x + 0.5, ST.y - 0.4], ...family(run).flatMap((_, i) => S(KP, `${i + 1}番。上手です。`)), ...S(KP, '10番。…足音が、大きいです。'), ...S(NO, '数えるな、そんな物まで。'), ...row.map((_, i) => ['remove', `rb${i}`])]);
  }],
  ...gain(C17A.blanket, [['star_shard', 18]]), ...clean(), w(300), sfx('c15b_rustle'), ['look'], obj(), ['bgm', 'resume'],
];

// ───── 4 ピカピカン ─────
const Q = { x: P.pika.x + 0.5, y: P.pika.y + 1 };
const pk = (art = '') => act('pk', MONSTERS[C17A_BATTLE.pika] ? `monf:${C17A_BATTLE.pika}${art === '_sleep' ? '~sleep' : art ? '~clean' : ''}@84` : `c17x_pika${art}`, Q.x, Q.y); // 魔物の 絵が できたら そちら
const pikaStage = (...more) => [['fade', 'out'], ['teleport', IRON, P.pikaStand.x, P.pikaStand.y, 'up'], ['look', Q.x, Q.y + 2.4], bd(P.pikaStand.x + 3, P.pikaStand.y + 0.4, 'up'), kp('', P.pikaStand.x - 2.4, P.pikaStand.y - 0.4, 'up'), ...more, ['fade', 'in'], w(500)];
const wipe = () => [sfx('c15b_rustle'), w(260), sfx('c15b_rustle'), w(260)]; // きゅっ。きゅっ（曲の 係の 音が できるまで）
const pikaScene = () => [
  ['bgm', null], ...pikaStage(pk(), act('b1', 'c17x_blanket_open', Q.x - 3, Q.y + 0.6), act('b2', 'c17x_blanket_open', Q.x + 3, Q.y + 1)),
  ...wipe(), ...N('きゅっ。きゅっ。\n何かを、磨く音がする。'),
  w(500), sfx('c15b_rustle'), act('b1', 'c17x_fold', Q.x - 3, Q.y + 0.6), w(800), sfx('c15b_rustle'), act('b2', 'c17x_fold', Q.x + 3, Q.y + 1), w(800),
  ...S(KP, '…なくなる理由が、\n分かりました。'),
  ...S(NO, 'もっと早く、気づけ。'),
  ...N('丸い、ぴかぴかのロボットだ。\nブラシが、十本もある。'),
  ...S(PK, 'こけ。よごれです。', '毛布。よごれです。', '鳥の巣。…お客様です。\n失礼しました。'),
  ...wipe(), ['look', P.pikaStand.x + 0.5, P.pikaStand.y - 0.6], w(900), ['look', Q.x, Q.y + 2.4], w(900),
  ...S(PK, '……なんと、\n立派な、よごれ。'),
  ...S(SP, '今、ほめられた？'),
  ...S(NO, 'ほめられて、ない。'),
  ...S(CZ, 'お風呂、入ったのに…！'),
  ...S(PK, 'ご安心ください。\n耳の後ろまで、磨きます。'),
  ...mark(C17A_MARK.seen),
];
const pikaAgain = () => [
  ['bgm', null], ...pikaStage(pk()),
  ...S(PK, 'お待ちしていました。\nまだ、背中が、残っています。'),
  ...S(NO, 'よし。今度は、こっちから\n洗われに行くぞ。'),
  ...S(CZ, '作戦の言葉とは、思えません。'),
];
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const fight = () => [...showMon(C17A_BATTLE.pika), ['battle', C17A_BATTLE.pika], ['showMon', null], ...wonMark(C17A_MARK.calm), ...cleanScene()];
const cleanScene = () => [
  ['bgm', null], ...pikaStage(pk('_clean')),
  sfx('sparkle'), ...N('ぴかぴかのみんなに、囲まれて\n丸い顔が、いくつも映っている。', '鼻の頭に、よごれが一つ。'),
  ...S(PK, '……わたし、でした。'),
  ...wipe(), ...N('きゅっ。'),
  ...S(PK, 'きれいになりましたね。\nみなさんも。わたしも。'),
  mv('pk', Q.x, Q.y + 0.35, 2, { keepDir: true }), w(700), mv('pk', Q.x, Q.y, 2, { keepDir: true }),
  ...S(NO, '…まあ、さっぱりはしたな。'),
  mv('kp', Q.x - 1.4, Q.y + 0.9, 3), kp('_hold', Q.x - 1.4, Q.y + 0.9, 'right'), ...N(`${KP}が、毛布を差し出した。`),
  ...S(KP, 'これは、よごれでは、ありません。\n毛布です。'),
  ...S(PK, 'もうふ。…使い方は。'),
  ...S(SP, 'こうだよ！'),
  sfx('c15b_rustle'), kp('', Q.x - 1.4, Q.y + 0.9, 'right'), pk('_sleep'), ...N('ふわり。'),
  w(900), ...S(PK, '……。'), w(900), ...S(PK, '……すう。'),
  ...S(NO, '早いな。'),
  ...gain(C17A.pika, [['star_shard', 18], ['silver_shard', 18]]), ['fade', 'out'], ['remove', 'pk'], ...clean(), ['look'], ['fade', 'in'], obj(), ['bgm', 'resume'],
];
const pikaEvent = (x) => (x.flag(C17A_MARK.calm) ? cleanScene() : [...(x.flag(C17A_MARK.seen) ? pikaAgain() : pikaScene()), ...fight()]);

// ───── 5 卵番の 部屋 ─────
const E = { x: R.seat.x + 0.5, y: R.seat.y + 0.5 }, BK = [R.basket.x + 0.5, R.basket.y + 0.5], LN = [R.lines.x + 0.5, R.lines.y + 2.4], HO = [R.hole.x + 0.5, R.hole.y + 0.5];
// 毛布配り: 広場の 卵番に 頼むと、1台 かけて くれる（頼んだ 時だけ。world/qv-scenes-c17a.js）
export const HELP17 = (go) => [['choice', `${KP}に…`, ['毛布を、一枚頼む', 'やめておく'], [[...S(KP, 'はい。一枚、かけます。'), ['call', go]], []]]];
export const TUCK17 = { seat: E, umb: [E.x - 2.7, E.y + 0.3], buddy: [E.x + 2.4, E.y + 0.2] }; // 毛布を かける 所（world/qv-scenes-c17a.js も つかう）
const fly = (up) => [kp('_fly', ...HO), mv('kp', ...HO, 3, { lift: up ? 8 : 0, keepDir: true })];
const workScene = () => [
  ['bgm', null], ['fade', 'out'], ['teleport', ROOM, R.stand.x, R.stand.y, 'up'], ['look', HO[0] + 1, HO[1] + 1.4], bd(R.stand.x - 3, R.stand.y + 0.6, 'up'), kp('', BK[0] - 1.2, BK[1] + 0.2, 'right'), act('eg', 'c17x_egg', BK[0], BK[1] - 0.1, 'down', { lift: 0.3, shadow: false }), ['fade', 'in'], w(700),
  ...N(`${KP}が、かごをのぞいた。\n草の海の、小さな卵が一つ。`),
  ...S(KP, '冷えていました。\nなので、温めました。'),
  ...tap(), w(900), ...tap(), ...N('こつん。\n…こつん。'),
  ...S(KP, 'いい、お返事です。\nもどしてきます。'),
  ['remove', 'eg'], mv('kp', ...HO, 3), sfx('wind'), ...fly(true), ['remove', 'kp'], w(2200), sfx('c15_far'), ...N('とても遠くで、どすん。'),
  ['wait', 3000, true], sfx('wind'), kp('_fly', HO[0], HO[1], 'down', { lift: 8 }), mv('kp', ...HO, 3, { lift: 3, keepDir: true }), ...N('ふわり。'), mv('kp', ...HO, 14, { lift: 0, keepDir: true }), sfx('blast'), ['shake'], kp('_land', ...HO), w(500), kp('', ...HO), act('um', 'c17x_umb', HO[0] + 1.2, HO[1]), ...N('どすん！'),
  ...S(KP, 'もどしました。'),
  ...S(CZ, 'あの！　大きな貝の上に、\n足跡、付けませんでしたか！？'),
  ...S(KP, 'あそこは、よい風が来ます。\n風を待って、飛びます。'),
  ...S(CZ, 'だから、一つだけだったんだ…！\nすっきりしました！'),
  mv('kp', LN[0] + 1.4, LN[1], 3), act('um', 'c17x_umb', LN[0] + 2.8, LN[1]), ['face', 'kp', 'up'], ['look', LN[0] + 2, LN[1] + 1], w(800),
  ...N('壁に、短い線が並んでいた。\nとても、たくさん。'),
  ...S(KP, '探した日の、数です。', '1つ、なくしました。\n大きな口の、王の卵です。', '寒い夜でした。\nこつん、と、しませんでした。', '温かい明かりを、取りに行きました。\nもどったら、いませんでした。', 'ずっと、探しています。'),
  ...N('みんなで、顔を見合わせた。'),
  ['choice', `${KP}に…`, ['「もう、帰ったよ」', '「王のとなりで、ねてるよ」'], [[], []]],
  ...N('線を引こうとした手が\n止まった。'),
  ...S(KP, '……。'), w(1200), ['face', 'kp', 'down'],
  ...S(KP, '毛布は、ありましたか。'),
  ...S(CZ, '三枚も、かかってました。'),
  ...S(KP, '…3枚。', 'お返事は、しましたか。'),
  ...S(SP, 'うん。こつん、って。'),
  ['wait', 3200, true], kp('_sit', LN[0] + 1.4, LN[1]), sfx('c15c_tap'), act('um', 'c17x_umb', LN[0] + 3.2, LN[1] + 0.5), ...N('ぺたん。\n四角い体が、床に座った。'),
  ...S(NO, 'おい。大丈夫か。'),
  ...S(KP, '…立ち方を、忘れました。'),
  mv('bd', LN[0] - 0.8, LN[1] + 0.2, 2), ['face', 'bd', 'down'], sfx('c15_stomp'), ...N('{buddy}がとなりに来て\nすとん、と座った。'),
  w(900), sfx('c15b_rustle'), ...N(`${KP}は、線の一番後ろに\n丸を、一つ書いた。`),
  ...S(KP, '今夜は、数えなくても、\nいい夜です。'),
  kp('_sleep', LN[0] + 1.4, LN[1]), w(1200), ...N('すう。…すう。'),
  w(1400), ['fade', 'out'], ['remove', 'bd'], ['remove', 'um'], ['remove', 'kp'], ['teleport', ROOM, R.seat.x, R.seat.y + 2, 'up'], ...mark(C17A_MARK.told), ['look'], ['fade', 'in'], obj(),
];
// みんなで すみを 持った あと（world/qv-scenes-c17a.js の c17a_tuck から）
const tuckScene = () => [
  ['bgm', null], act('kp', 'c17x_keeper_tuck', E.x, E.y), act('um', 'c17x_umb', ...TUCK17.umb), ['look', E.x, E.y + 0.8], sfx('c15b_rustle'), w(500),
  ...N('ふわり。'), w(900), ...N('四すみまで、きれいに。'), w(2600),
  ['call', async (run) => { await run.runSteps(S(KP, `…1番。……${lead(run)}。`)); }], w(500),
  ...S(KP, '…10番。……ノクト。'),
  ...S(NO, '（…寝てても、数えるのか）'),
  ...S(SP, '（でも、今。名前、言ったよ）'),
  w(700), ['chapter', C17A_TITLE.act, 'クリア！'],
  ['fade', 'out'], ['remove', 'kp'], ['remove', 'um'], ['look'], ...gain(C17A.act1, [['star_shard', 20], ['land_shard', 20]], [w(400), ['fade', 'in']]), obj(), ['bgm', 'resume'],
];

// ───── あとの ひとこと・調べられる 物 ─────
let turn = 0;
const keeperTalk = (x) => {
  const l = [
    [...tap(), ...N('こつん。'), ...S(KP, `はい。${KP}です。`)],
    [['call', async (run) => { await run.runSteps(S(KP, `1番の、${lead(run)}。\n…合っていますか。`)); }]],
    ...(x.flag(C17A_MARK.early) ? [S(KP, 'あの時は、両手が、毛布でした。\nとびらに、お返事できませんでした。')] : []),
    S(KP, 'ドン、ドコ、ドン。\n…毎晩、練習しています。'),
  ];
  return l[turn++ % l.length];
};
const goldOf = (run) => run.everyone.reduce((a, m) => a + (Number(m.char.gold) || 0), 0);
const shopTalk = () => [['call', async (run) => {
  const g = goldOf(run); await run.runSteps([['shop', C17A_SHOP]]);
  if (!run.aborted) await run.runSteps(S('店番のロボット', goldOf(run) < g ? 'ありがとう、ござ…すう。' : 'また、ゆめで。'));
}]];

// 前の 幕の 人の ひとこと（第1幕の あと）。前からの 用事（おみやげ・遊び）が ある 時は、つづけて そのまま
const FK = (k) => C15C_FOLK[k].name;
export const C17A_AFTER = {
  c16a_doko: () => S(FK('doko'), 'とびらが、太鼓のお返事した！？\n…へたっぴ？　じゃあ、ドコが教える！'),
  c15c_v_oodon: () => S(FK('oodon'), '上手な太鼓より、うれしい太鼓がある。\n初めて返ってきた、一つ目の音だ。'),
  c15c_v_keeper: () => S(FK('keeper'), '卵がね、朝だけ、ぽかぽかなの。\n…だれかが、温めてくれてるのかしら。'),
  c15c_v_master: () => S(FK('master'), '四角い足音か。\n…重い物を、そっと持っている足だな。'),
  c15a_hermit_talk: () => S('ヤドロック', '頭の上で、どすん、とな。\n…なんじゃ、風待ちか。ゆっくりしていけ。'),
  c15d_x_king: () => N('卵の毛布が、四枚に増えている。\n一枚は、こけでできていた。'),
};
const wrapAfter = (old, add) => (x) => { const was = typeof old === 'function' ? old(x) || [] : old || []; if (!x.flag(C17A.act1)) return was; return was.some((st) => !['say', 'sfx', 'wait'].includes(st[0])) && !plain(was) ? [...add(), ...was] : add(); };
// 太鼓の村の 人の ひとことは、1つずつ 'call' に 入って いる（story-c15c.js の D）。それだけなら 用事では ない
const plain = (l) => l.length <= 1 && l.every((st) => st[0] === 'call');

export function c17aScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []), hint = (...l) => on(() => N(...l));
  return {
    c17a_knock_event: on((x) => (x.flag(C17A_NEED) && !x.flag(C17A.start) ? knockScene() : [])),
    c17a_forest_event: on((x) => (x.flag(C17A.start) && !x.flag(C17A.forest) ? forestScene() : [])),
    c17a_robot_event: on((x) => (x.flag(C17A.forest) && !x.flag(C17A.robot) ? robotScene() : [])),
    c17a_keeper_event: on((x) => (x.flag(C17A.robot) && !x.flag(C17A.keeper) ? keeperScene(x) : [])),
    c17a_blanket_event: on((x) => (x.flag(C17A.keeper) && !x.flag(C17A.round) ? roundScene(true) : [])),
    c17a_blanket_end: on((x) => (x.flag(C17A_MARK.done) && !x.flag(C17A.blanket) ? blanketEnd() : [])),
    c17a_pika_event: on((x) => (x.flag(C17A.blanket) && !x.flag(C17A.pika) ? pikaEvent(x) : [])),
    c17a_work_event: on((x) => (x.flag(C17A.pika) && !x.flag(C17A_MARK.told) && !x.flag(C17A.act1) ? workScene() : [])),
    c17a_tuck_event: on((x) => (x.flag(C17A_MARK.told) && !x.flag(C17A.act1) ? tuckScene() : [])),
    // 人・ロボット
    c17a_x_keeper: on(keeperTalk),
    c17a_x_pika: on((x) => (x.flag(C17A.act1) ? S(PK, '毛布の四すみを、直しています。\n…ここに、しわ。よごれと、同じくらい気になります。') : S(PK, '……すう。'))),
    c17a_x_robo: on(() => [...S(RB, 'まだ、夜ですか。'), ...N('…返事を待たずに、寝た。')]),
    c17a_x_shop: on(shopTalk),
    c17a_x_door: on((x) => (x.flag(C17A.act1) ? [...tap(), ...N('こつん、とたたいてみた。'), w(300), ...tap(), ...N('…こつん。今度は、すぐだった。')] : [...tap(), ...N('こつん、とたたいてみた。'), sfx(RING), ...N('ちりん、と\n森の方が、返事をした。')])),
    // 物
    c17a_x_nest: hint('巣の中に、小さな卵が三つ。\nロボットは、首を動かさずに寝ている。'),
    c17a_x_leaf: on(() => [sfx(RING), ...N('指ではじくと、ちりん。\n葉によって、音がちがう。')]),
    c17a_x_trunk: hint('鉄なのに、少し温かい。\n耳を当てると、低い寝息が聞こえた。'),
    c17a_x_plate: on(() => [sfx(RING), ...N('ちりん。\n…ふむ前から、分かっていた。でも、ふみたい。')]),
    c17a_x_pile: hint('ふかふかのこけだ。\nいいにおい。雨上がりの朝みたいだ。'),
    c17a_x_dent: hint('四角いへこみが、いくつもある。\nどれも、着地の跡だ。'),
    c17a_x_deep: hint('特に、深い。\n横に小さく、線が一本。…一番の、記録らしい。'),
    c17a_x_bug: hint('丸い虫が、さびを食べている。\n通った後だけ、ぴかぴかだ。'),
    c17a_x_fold: hint('角が、ぴたりとそろっている。\n…だれかの、いい仕事だ。'),
    c17a_x_crack: on(() => [sfx('wind'), ...N('岩の割れ目から、潮のにおい。\n今は、水の中だ。風だけが通ってくる。')]),
    c17a_x_hat: on(() => [...N('ぼうしが落ちている。内側に\n「せんちょう　予備　三」。'), ...S(NO, '…ここで、落としたのか。'), ...S(SP, '走って、にげたんだね。')]),
    c17a_x_word: hint('岩に、大きな字がほってある。\n「こわくない」。…字が、ふるえている。'),
    c17a_x_gate: hint('明かりの部屋だ。\n今は、だれもいないらしい。'),
    c17a_x_lines: on((x) => (x.flag(C17A_MARK.told) ? N('短い線が、びっしり。\n最後の一つだけ、丸い。') : N('短い線が、びっしり。'))),
    c17a_x_stone: hint('ほんのり温かい。\n手を置くと、ねむくなってきた。'),
    c17a_x_basket: hint('空っぽだ。\nでも、まだ温かい。'),
    c17a_x_back: hint('大きな戸だ。\n上に小さく「1から1024」とある。'),
  };
}
export const CH17A_STORY_SCRIPTS = ['c17a_knock_event', 'c17a_forest_event', 'c17a_robot_event', 'c17a_keeper_event', 'c17a_blanket_event', 'c17a_blanket_end', 'c17a_pika_event', 'c17a_work_event', 'c17a_tuck_event'];

const at = (map, p) => ({ map, x: p.x, y: p.y }), dr = at(DOOR, { x: O.door.x, y: O.door.y + 1 });
// 第2章の どこに いても、とびらまで（光る 森 → 山の 心ぞう → 光の 下）
const way = [at('c16d_1', { x: 23, y: 65 }), at('c16d_2', { x: 57, y: 59 }), at('c16d_3', { x: 22, y: 0 })];
export const CH17A_OBJECTIVE_TARGETS = {
  [C17A_OBJ.go]: [...way, dr], [C17A_OBJ.start]: [...way, dr, at(IRON, P.plaza)], [C17A_OBJ.round]: [...way, dr, at(IRON, P.plaza)],
  [C17A_OBJ.blanket]: [...way, dr, at(ROOM, R.south[1]), at(IRON, { x: P.pikaStand.x, y: P.pikaScene.y })], [C17A_OBJ.pika]: [...way, dr, at(IRON, P.door), at(ROOM, R.stand)], [C17A_OBJ.tuck]: [...way, dr, at(IRON, P.door), at(ROOM, R.seat)],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH17A_OBJECTIVE_TALK = {
  [C17A_OBJ.go]: T4('星の穴の、底のとびらへ行こう。', 'ノックなら、任せろ！　強いぞ！', 'ごあいさつは、大事ですよね。', 'とんとん、だれかいますかー？'),
  [C17A_OBJ.start]: T4('足跡が、森の奥へ続いている。', '全部の葉っぱを、鳴らしてやるぜ！', '寝ている方が、いるようです。', 'ちりんちりんの、もり！'),
  [C17A_OBJ.round]: T4('こけの山で、毛布をもらえる。', '行列、最長記録を目指すぜ！', '起きても、また寝るみたいですね。', 'ねんね、とんとん。'),
  [C17A_OBJ.blanket]: T4('かけた毛布が、なくなっている。', '毛布泥棒、見つけたぜ！', 'とても、きれい好きな音ですね。', 'おみみ、ちゃんとあらったよ？'),
  [C17A_OBJ.pika]: T4('広場の奥の、明かりの部屋だ。', 'ぴかぴかの、おれを見せるぜ！', '何か、見せたい物があるようです。', 'おてて、ぴかぴか！'),
  [C17A_OBJ.tuck]: T4('毛布のすみを、みんなで持つんだ。', 'せーの、でかけるぞ！', 'そうっと、そうっとですよ。', 'ねんね、して、いいよ。'),
  [C17A_OBJ.act1]: T4('「1から1024」。何の数だろう。', '早く開けてくれ！　気になる！', '今夜は、ゆっくり寝かせてあげましょう。', 'おやすみ、{n:keeper}。'),
};
export function applyCh17a(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c17aScripts(open));
  for (const id of CH17A_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい（印は リーダーの 冒険に つく）
  if (open) for (const [id, add] of Object.entries(C17A_AFTER)) { const old = SCRIPTS[id], f = wrapAfter(old, add); f.was17 = old; if (old?.split) f.split = true; if (old?.storyIf) f.storyIf = old.storyIf; SCRIPTS[id] = f; }
}
mergeBossHints({}, { retry: { [C17A_BATTLE.pika]: 'c17a_pika_event' }, who: { [C17A_BATTLE.pika]: NO } }); // ヒントの 3つの 文は 戦いの 係（data/boss-hints-c17a.js。docs/part5-c17a.md）
