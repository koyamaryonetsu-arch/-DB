// 第5部「名もない大地」第1章「初めての足跡」第1幕「大きな足跡」（第150回 物語の 係）の だいほん（data/story-c15.js の applyCh15 で まぜる）
// ※ ネタバレ注意（docs/plan-part5.md）
// 0 まつりの 村（大きな 葉と 卵・題。c15a_start）→ 1 船（海図の はし・島ほどの かげ）→ 2 海岸（足跡の 水たまり・名前 c15a_land → 火の 用意 → c15a_camp）
//   → 3 夜、卵が かえる（c15a_hatch）→ 4 草の 海（首長の 足の 間 c15a_grass・煙）→ 5 どうくつ（c15a_mid）→ 6 てっぺん（c15a_boss・太鼓の 返事 c15_act1）
// 発見帳・相棒と 遊ぶ・野営地の 人は data/story-c15a-camp.js。戦いの 中み・ヒントの 文は 戦いの 係
// ※ story.js・story-c12*.js〜c14*.js を import しない（幕が 開いて いるかは applyCh15a の 引数で もらう）
// ※ 守る こと: 説明しない（見た 物と、ひとことだけ）・第1〜4部の ひみつに ふれない・鉄の 足跡が 何かは だれも 言わない・相棒の わけを 書かない・せりふは 1行 32字・2行 まで
//   名前は '{n:beach}'・'{buddy}' … 出す 時に 入る（shared/land-names.js）
import { C15A, C15A_NEED, C15A_MAP, C15A_TRACKS, C15A_BATTLE, C15A_SHOWMON, PART5_TITLE, C15_CHAPTER_TITLE, C15A_ACT_TITLE, C15A_GO_OBJ, C15A_END_OBJ } from '../maps/c15a-flags.js';
import { PART5_C15B_OPEN, C15B_GO_OBJ } from '../maps/c15b-flags.js';
import {
  C15A_VILLAGE, C15A_PORT, C15A_MARK, C15A_WORK, C15A_WOODS, C15A_WORKS, C15A_CHIZU, C15A_CHIZU_ART, C15A_ORCA, C15A_ORCA_ART, C15A_YADO, C15A_CHOKI, C15A_PACHI, C15A_ART,
} from '../maps/c15a-names.js';
import { SEA_POS15A, BEACH_POS15A, GRASS_POS15A, CAVE_POS15A, HERD15A } from '../maps/c15a-rows.js';
import { herdNow } from '../c15-herd.js';
import { advanceClock } from '../world/clock.js';
import { LEAF15A } from '../maps/c15a.js';
import { SEA_POS12A } from '../maps/c12a-rows.js';
import { SHIP_NAME_KEY, SHIP_NAME_DEFAULT } from '../maps/c12a-names.js';
import { C13D_GANG_NAMES, C13D_GANG_ART } from '../maps/c13d-names.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { MONSTERS } from './monsters.js';
import { mergeBossHints } from './boss-hints.js';
import { campScripts, campObjects } from './story-c15a-camp.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const OR = C15A_ORCA;
const CZ = C15A_CHIZU;
const YD = C15A_YADO;
const CK = C15A_CHOKI;
const PC = C15A_PACHI;
const MU = C13D_GANG_NAMES.boss;
const KO = C13D_GANG_NAMES.mate;
const NY = C13D_GANG_NAMES.cat;
const { sea: SEA, beach: BEACH, grass: GRASS } = C15A_MAP;
const B = BEACH_POS15A, G = GRASS_POS15A;
const [CV1, CV2, CV3] = CAVE_POS15A;
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const face = (k) => [['showMon', `npc:${k}`]];
const faceOff = () => [['showMon', null]];
const shipOf = (c) => (typeof c?.[SHIP_NAME_KEY] === 'string' && c[SHIP_NAME_KEY]) || SHIP_NAME_DEFAULT;
const withShip = (fn) => ['call', async (run) => { await run.runSteps(fn(shipOf(run.owner.char))); }];

// ───── 題の 画面 ─────
export const C15A_TITLE = { part: `第5部　${PART5_TITLE}`, chapter: `第1章　${C15_CHAPTER_TITLE}`, act: `第1幕　${C15A_ACT_TITLE}`, end: `第1幕　${C15A_ACT_TITLE}` };
export const c15aTitleSteps = () => [['chapter', '第5部', PART5_TITLE], ['chapter', C15A_TITLE.chapter, C15A_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と する こと だけ）─────
export const C15A_OBJ = {
  go: C15A_GO_OBJ,
  start: 'カモメ港の船で、東の海へ出よう',
  chart: 'もっと東へ船を進めよう',
  down: '大きな水たまりを調べてみよう',
  fire: '用意ができた。野営地のかまどに火を付けよう',
  camp: 'たき火のそばで一休みしよう',
  hatch: '草の海へ行こう（大きな足跡の向いている方）',
  edge: '首長の足の間をくぐり抜けよう',
  grass: '海岸の南の大きな巻き貝へ行こう（煙が見えた）',
  door: '{n:cave}の上へ上へと登ろう',
  mid: '{n:cave}のてっぺんへ行こう',
  boss: '{n:cave}のてっぺんで耳をすまそう',
  act1: PART5_C15B_OPEN ? C15B_GO_OBJ : C15A_END_OBJ, // 第2幕が 開いて いれば 第2幕の はじまりの 文（第4部と 同じ 形）
};
// 火の 用意（のこり 7とおり）
const WORK_WORD = [['まき', C15A_WOODS], ['水', [C15A_WORK.water]], ['テント', [C15A_WORK.tent]]];
export function workObjective(has) {
  const left = WORK_WORD.filter(([, fs]) => !fs.every(has)).map(([w]) => w);
  return left.length ? `{n:camp}の用意をしよう（残り：${left.join('・')}）` : C15A_OBJ.fire;
}
export const WORK_OBJ_ALL = [1, 2, 3, 4, 5, 6, 7].map((b) => workObjective((f) => !WORK_WORD.some(([, fs], i) => b & (1 << i) && fs.includes(f))));
export const C15A_OBJ_ALL = [...Object.values(C15A_OBJ), ...WORK_OBJ_ALL];
export function objective15a(has) {
  if (has(C15A.act1)) return C15A_OBJ.act1;
  if (has(C15A.boss)) return C15A_OBJ.boss;
  if (has(C15A.mid)) return C15A_OBJ.mid;
  if (has(C15A_MARK.door)) return C15A_OBJ.door;
  if (has(C15A.grass)) return C15A_OBJ.grass;
  if (has(C15A_MARK.edge)) return C15A_OBJ.edge;
  if (has(C15A.hatch)) return C15A_OBJ.hatch;
  if (has(C15A.camp)) return C15A_OBJ.camp;
  if (has(C15A.land)) return workObjective(has);
  if (has(C15A_MARK.down)) return C15A_OBJ.down;
  if (has(C15A_MARK.chart)) return C15A_OBJ.chart;
  return has(C15A.start) ? C15A_OBJ.start : C15A_OBJ.go;
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective15a((f) => !!run.owner.char.flags?.[f])]]); }];
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // 前の 文を 読み終わってから しるし（とちゅうで 切れたら、場面の はじめから）
const markNow = (f) => [['flag', f], ['sync']]; // 戦い・名前・ごほうびの すぐ あと（やり直すと 2回に なる・止まる 所）は 先に しるし
// 台本の とちゅうで、今の 世界の フラグを 見て つづける
const then = (fn) => ['call', async (run) => { await run.runSteps(fn((f) => !!run.owner.char.flags?.[f], run) || []); }];

// ───── 0 大きな 葉（まつりの 村）─────
function startScene(title) {
  const L = LEAF15A, x = L.x, y = L.y;
  return [
    ['bgm', null],
    ['fade', 'out'],
    ['teleport', C15A_VILLAGE, x - 2.5, y + 2.5, 'up'],
    ['look', x + 0.5, y],
    ['actor', 'lf', { sprite: C15A_ART.leaf, x: x + 0.5, y: y + 0.5, dir: 'down', shadow: false }],
    ['actor', 'or', { sprite: C15A_ORCA_ART, x: x - 1.6, y: y + 1.4, dir: 'right' }],
    ['actor', 'ko', { sprite: C13D_GANG_ART.mate, x: x + 3.4, y: y + 1.6, dir: 'left' }],
    ['actor', 'ny', { sprite: C13D_GANG_ART.cat, x: x + 4.4, y: y + 1.9, dir: 'left' }],
    ['fade', 'in'],
    ...S(OR, 'どいてくれ、どいてくれ！\n重くはねえんだ。ただ、でかい！'),
    ...N('荷車が三台。\nその上に葉っぱが一枚。'),
    ['wait', 500],
    ...N('…一枚だけ。'),
    ...S(NO, '…屋根、だよな？'),
    ...S(OR, '葉っぱだ。今朝、港に流れついた。\nわしの船より三歩、長え。'),
    ...S(NY, 'さっき虫食いの穴から、\n落ちたニャ。'),
    ...S(SP, 'ねえ。葉っぱがこれなら…\n木はどのくらい？'),
    ...N('みんなで空を見上げた。\nそのまま、しばらくだれもしゃべらなかった。'),
    ['sfx', 'step'],
    ['actor', 'eg', { sprite: C15A_ART.egg, x: x + 0.8, y: y + 1.1, dir: 'down' }],
    ...N('葉っぱの真ん中がぽこりとふくらんでいる。\nめくってみると…'),
    ...face(C15A_ART.egg),
    ...N('卵だ。\n両手でやっとかかえられるくらい。'),
    ['choice', '卵に…', ['さわってみる', '耳を当ててみる'], [
      N('…温かい。\n焼きたてのパンみたいだ。'),
      [...N('とく、とく、とく。'), ...N('…自分の胸の音かと思った。\nちがった。')],
    ]],
    ...faceOff(),
    ...S(OR, 'わしは海図という海図を全部見た。\nこんな葉の生える島はな…'),
    ...S(OR, 'どの海図にもねえ。'),
    ['sfx', 'run'],
    ['actor', 'cz', { sprite: `${C15A_CHIZU_ART}_odoroku`, x: x - 6, y: y + 2.4, dir: 'right' }],
    ['move', 'cz', [[x - 0.6, y + 2.2]], { speed: 6 }],
    ...S('？？？', '今、ないって言いましたか！？'),
    ...S(OR, 'お、おう。ねえ。'),
    ...S('？？？', 'ない！？　本当にない！？\n…やったあ！'),
    ['actor', 'cz', { sprite: `${C15A_CHIZU_ART}_warau`, x: x - 0.6, y: y + 2.2, dir: 'up' }],
    ...S(CZ, '地図職人の見習いです。チズです！\n世界の地図はもう全部できていて。'),
    ...S(CZ, 'わたしの描く所、\n一つも残ってなかったんです！'),
    ...S(SP, 'よかったねえ。\nまだ、残ってたよ。'),
    ['sfx', 'c15_knock'], ...N('こつん。'),
    ['wait', 700],
    ...S(NO, '…今、だれかたたいたか？'),
    ...N('全員で卵を見た。\n卵は知らん顔をしている。'),
    ...S(OR, '葉は東の海から来た。\n船なら、出せるぞ。'),
    ['choice', 'どうする？', ['卵を家まで送っていく', 'その木を見に行く'], [
      [...S(SP, 'うん。\n迷子は送っていかなくちゃ。')],
      [...S(NO, 'おれも見たい。\n…卵も連れて帰ってやろう。')],
    ]],
    ...mark(C15A.start),
    ['bgm', C15A_TRACKS.title],
    ...title(),
    ...S(OR, 'カモメ港で、船が待ってる。\nカモメ港の、東のさん橋だ！'),
    ...S(CZ, '紙とペンとお弁当。\n…あっ。港はどっちですか？'),
    ...S(NO, '…地図職人、だよな？'),
    ...['lf', 'or', 'ko', 'ny', 'eg', 'cz'].map((k) => ['remove', k]),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 1 船（カモメ港の 船の 台本を つつむ）─────
const toSea15 = (x = SEA_POS15A.arrive.x, dir = 'right') => [['fade', 'out'], ['teleport', SEA, x + 0.5, SEA_POS15A.arrive.y + 0.5, dir], ['bgm', C15A_TRACKS.land], ['fade', 'in']];
const toPort = () => [['fade', 'out'], ['teleport', C15A_PORT, SEA_POS12A.stand.x + 0.5, SEA_POS12A.stand.y + 0.5, 'down'], ['bgm', 'resume'], ['fade', 'in']];
const toBeach = () => [['fade', 'out'], ['teleport', BEACH, B.arrive.x + 0.5, B.arrive.y + 0.5, 'right'], ['bgm', C15A_TRACKS.land], ['fade', 'in']];
function kamomeShip(open, old) {
  const fn = (x) => {
    if (!open || !x.flag(C15A.start)) return old ? old(x) : [];
    const been = x.flag(C15A.land);
    const other = old ? [['call', async (run) => { await run.runSteps(old(x)); }]] : [];
    return [withShip((nm) => [['choice', `「${nm}」で、どこへ行く？`, [been ? '{n:beach}へ' : '東の遠い海へ', '今までの海へ', 'やめる'], [
      been ? toBeach() : [...S(OR, '卵は毛布でくるんだ。\n弁当も積んだ。…よし。'), ...N(`「${nm}」が、東へ、向きを変えた。`), ...toSea15()],
      other, [],
    ]]])];
  };
  // はじめての 船出は 家族 みんなで（パーティーの みんなが いっしょに 乗る）。上陸の あとは、ひとりずつ 行き来 できる
  if (old?.storyIf || open) fn.storyIf = (x) => (open && x.flag(C15A.start) && !x.flag(C15A.land)) || !!old?.storyIf?.(x);
  return fn;
}
const beachShip = () => [withShip((nm) => [['choice', `「${nm}」に、乗る？`, ['カモメ港へ帰る', 'やめる'], [toPort(), []]]])];

function chartScene() {
  return [
    ['bgm', null],
    ...N('チズが海図を広げた。\n右のはしに船の絵がちょこんと着いた。'),
    ...S(CZ, '海図はここまで、です。'),
    ...S(NO, 'この先は？'),
    ...S(CZ, '…紙が、ありません。'),
    ['wait', 700],
    ...N('チズは新しい真っ白な紙を、\nそっとつないだ。'),
    ['sfx', 'sparkle'],
    ['bgm', C15A_TRACKS.land],
    ...N('船の絵が一歩、\n白い方へ進んだ。'),
    ...S(CZ, 'わあ…。\n手がふるえて、海が波だらけです。'),
    ...S(SP, '海だから、いいんだよ。'),
    ...mark(C15A_MARK.chart),
    objStep(),
    ['bgm', 'resume'],
  ];
}
function shadowScene() {
  return [
    ['bgm', null],
    ['call', async (run) => {
      const x = run.init.x, y = run.init.y;
      await run.runSteps([
        ...N('波が止まった。\nカモメの声も止まった。'),
        ...S(SP, '…ねえ。海が暗くなった。'),
        ['look', x, y + 1],
        ['actor', 'sh', { sprite: C15A_ART.shadow, x: x - 15, y: y + 0.5, dir: 'right', shadow: false }],
        ['move', 'sh', [[x + 1, y + 0.3]], { speed: 1.9, nowait: true }],
        ['wait', 3600],
        ...N('船の下を何かが通っていく。'),
        ['wait', 1500],
        ...N('…まだ通っている。'),
        ['wait', 1500],
        ...N('…まだ。'),
        ...S(NO, '島、じゃ、ないよな。'),
        ...S(OR, '島は泳がねえ。'),
        ...N('影は船の真下で一度、止まった。\nそしてゆっくりまばたきをした。'),
        ['wait', 1200],
        ['move', 'sh', [[x + 26, y + 1.5]], { speed: 3.4, nowait: true }],
        ['sfx', 'c15_splash'],
        ...N('それからまた泳いでいった。\n大きな波が船を東へおしてくれた。'),
        ...S(OR, '…向こうから見りゃ、\nわしらの方が流れてきた葉っぱだな。'),
        ['remove', 'sh'], ['look'],
      ]);
    }],
    ...mark(C15A_MARK.shadow),
    ['bgm', 'resume'],
  ];
}
const shoreSteps = (x) => (x.flag(C15A.land) ? [['choice', '{n:beach}に上がる？', ['上がる', 'やめる'], [toBeach(), []]]] : [
  // はじめての 上陸は 朝の 光の 中で（夜に 着いたら、夜が 明けるまで 船で 待つ）
  ...(x.night ? [...N('波の音が、変わった。\nオルカじいさんが、いかりを下ろした。'), ...S(OR, '夜に、知らねえ岸へ上がるもんじゃねえ。\n朝を待つぞ。'), ['fade', 'out'], ['call', (run) => { run.batch.push(['clock', advanceClock(run.world, run.init, 'morning')]); }], ['wait', 700], ['fade', 'in']] : []),
  ...N('陸だ。\n…白い陸だ。'), ...toBeach()]);

// ───── 2 上陸（足跡の 水たまり・はじめて 名前を つける）─────
function landScene(x) {
  const V = B.view;
  const name = [
    ['bgm', C15A_TRACKS.land],
    ['look', B.view.x + 1, B.view.y - 1],
    ...S(CZ, '地図の一行目です。\n…ここ、何て書けばいいですか？'),
    ...S(OR, '名前なんざ、ねえよ。\nだれも来たことがねえんだ。'),
    ...S(SP, 'じゃあ…\nわたしたちが付けていいの？'),
    ['nameLand', 'beach'],
    ...N('チズは紙に大きく書いた。\n「{n:beach}」'),
    ...S(CZ, 'インクがにじんじゃった。\n…泣いてません。波です。波。'),
    ...mark(C15A.land),
    ['look', B.fire.x, B.fire.y],
    ...S(OR, '日がくれる前に、\nねる所をこしらえるぞ。'),
    ...S(OR, 'まきを三本。水を一くみ。\nそれから、テントだ。手分けしてくれ！'),
    ...S(NO, '卵はおれが見てる。\n…重くはない。重くは。'),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
  if (x.flag(C15A_MARK.down)) return name;
  return [
    ['bgm', null],
    ...N('ざぶん。\n足が砂に着いた。'),
    ['wait', 800],
    ...N('波の音。風の音。\n…それだけ。'),
    ...N('振り返ると、砂の上に足跡。\n船からここまで。自分たちの分だけ。'),
    ...S(SP, 'ほかにだれの足跡もない。\nわたしたちが一番なんだ。'),
    ['wait', 500],
    ...S(NO, 'いや。\n…一番じゃ、なさそうだ。'),
    ['look', V.x - 3, V.y], ['wait', 500], ['look', V.x + 0.5, V.y], ['wait', 900],
    ...N('池だ。…池の形が変だ。\n指が三本ある。'),
    ['wait', 900],
    ['bgm', C15A_TRACKS.land],
    ...S(SP, '足跡だ！'),
    ...N('足跡に海の水がたまって、\n小さな魚が泳いでいる。'),
    ['choice', '足跡の池に…', ['飛び込む！', '大きさを測る'], [
      [['sfx', 'c15_splash'], ...N('ざぶーん！'), ...N('足が着かない。\n…足跡なのに！')],
      [...N('かかとからつま先まで歩いてみた。\n一歩、二歩…十五歩。'), ...S(CZ, '「足のサイズ、十五歩」。\n…書いておきます。')],
    ]],
    ...S(NO, 'これの主は…\nもう、帰ったんだよな？'),
    ...N('足跡は池みたいなのが四つ。\n丘の向こうへ続いている。'),
    ...mark(C15A_MARK.down),
    objStep(),
    ...name,
  ];
}

// ───── 2 火の 用意（手分け。リーダーが そばに いなくても 進む … split）─────
const left15 = (has) => WORK_WORD.filter(([, fs]) => !fs.every(has)).length;
const workDone = () => then((has) => [...(left15(has) ? [] : S(OR, 'よーし、そろったな！\nかまどの前に集まってくれ！')), objStep()]);
const WOOD_TALK = [
  ['かわいた流木だ。\n持ち上げたら、カニがぺこりとおじぎした。', '…横にどいてくれた。'],
  ['いい太さの流木。\nぬけない。…ぬけない。', 'すぽん！\n勢いでしりもちをついた。'],
  ['白くて軽い枝だ。\nふると、ひゅんといい音がする。', '…もう一回ふった。'],
];
const woodSteps = (i) => (x) => (x.flag(C15A_WOODS[i]) ? [] : [
  ...N(...WOOD_TALK[i]), ...mark(C15A_WOODS[i]), ['sfx', 'item'],
  then((has) => N(`まきを、手に入れた！（${C15A_WOODS.filter(has).length}／3）`)), workDone(),
]);
const waterSteps = (x) => (x.flag(C15A_WORK.water) ? [] : [
  ...N('川の水をすくった。\n冷たい！　…甘い？'), ...N('なべにいっぱいくんだ。\n（顔も洗った）'),
  ...mark(C15A_WORK.water), ['sfx', 'item'], workDone(),
]);
const tentSteps = (x) => {
  if (x.flag(C15A.camp)) return N(x.flag(C15A.act1) ? '小屋だ。葉っぱの屋根は、\n雨の日にいい音がするらしい。' : x.flag(C15A.grass) ? '大きなテントだ。\n中でだれかが寝返りを打った。' : 'テントだ。\n少し右にかたむいている。');
  if (x.flag(C15A_WORK.tent)) return N('テントだ。\n少し右にかたむいている。');
  return [
    ...N('たたんだテントと四本のくい。\n説明書は…ない。'),
    ['choice', 'つなをどう引く？', ['せーので引く', '力いっぱい引く'], [
      [...N('せー、の！'), ['sfx', 'step'], ...N('ふわっ。\nテントが一回で立った！')],
      [['sfx', 'rumble'], ...N('ばさっ！\n…自分が中に入ってしまった。'), ...S(CZ, 'だれか、食べられました！'), ...N('もう一回。…今度は立った！')],
    ]],
    ...mark(C15A_WORK.tent), ['sfx', 'item'], workDone(),
  ];
};
const fireSteps = (x) => {
  if (x.flag(C15A.hatch)) return campObjects.fire(x);
  if (x.flag(C15A.camp)) return nightAsk();
  const has = (f) => x.flag(f);
  if (x.flag(C15A_MARK.lit)) return campNameScene();
  if (left15(has)) return N('石を丸く並べたかまどだ。', `まだ、足りない。\n（残り：${WORK_WORD.filter(([, fs]) => !fs.every(has)).map(([w]) => w).join('・')}）`);
  return fireScene();
};
function fireScene() {
  const F = B.fire;
  return [
    ['bgm', null],
    ['teleport', BEACH, F.x + 1.7, F.y + 0.6, 'left'],
    ['look', F.x + 0.5, F.y],
    ...N('まきを組んだ。\nかわいた草を一つかみ。'),
    ...S(OR, '火打ち石だ。\n…やってみるか？'),
    ['sfx', 'c15_spark'], ...N('かちっ。'), ['wait', 500], ['sfx', 'c15_spark'], ...N('かちっ。　…かちっ。'), ['wait', 600],
    ...S(NO, 'おしい。今のはおしかった。'),
    ['choice', 'どうする？', ['もう一回！', 'ふーっと、ふく'], [
      [['sfx', 'c15_spark'], ...N('かちっ！')],
      [...N('草の中の小さな赤い点に、\nそっと息をかけた。')],
    ]],
    ['wait', 700],
    ['sfx', 'fire'], ['flash'],
    ...mark(C15A_MARK.lit),
    ...N('ぱっ。'),
    ['bgm', C15A_TRACKS.camp],
    ...N('火が付いた。\nこの大地で初めてのたき火だ。'),
    ...S(SP, 'あったかい…。'),
    ...campNameScene(),
  ];
}
function campNameScene() {
  return [
    ['look', B.fire.x + 0.5, B.fire.y],
    ['bgm', C15A_TRACKS.camp],
    ...S(CZ, 'あの。ここにも名前がいります。\n帰ってくる所、ですから。'),
    ['nameLand', 'camp'],
    ...S(OR, '「{n:camp}」、か。\n…いいじゃねえか。'),
    ...N('立て札を立てた。\n少し右にかたむいた。'),
    ...C15A_WORKS.map((f) => ['unflag', f]), ['unflag', C15A_MARK.lit],
    ...markNow(C15A.camp),
    ...N('卵を火の近くの砂の上に置いた。\n毛布もかけ直した。'),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 3 卵が かえる（夜）─────
const nightAsk = () => [
  ...N('たき火がぱちぱち鳴っている。\nそばに卵がある。'),
  ['choice', '火のそばで休む？', ['夜まで休む', 'まだ歩く'], [[then((has) => (has(C15A.hatch) ? [] : hatchScene(has)))], []]],
];
function hatchScene(has) {
  const F = B.fire, E = { x: F.x + 1.6, y: F.y + 1.5 };
  const cast = [
    ['fade', 'out'],
    ['teleport', BEACH, B.sit.x + 0.5, B.sit.y + 0.5, 'up'],
    ['followSeats', [[F.x - 1.2, F.y + 1.6, 'right'], [F.x - 1.4, F.y + 0.4, 'right'], [F.x + 2.9, F.y + 0.3, 'left'], [F.x + 2.8, F.y + 2.6, 'left'], [F.x - 0.6, F.y + 2.6, 'up'], [F.x + 1.6, F.y + 2.9, 'up']]],
    ['night', true],
    ['look', F.x + 0.8, F.y + 0.9],
  ];
  const bud = (mood = '', p = E) => ['actor', 'bd', { sprite: `${C15A_ART.buddy}${mood ? `_${mood}` : ''}`, x: p.x, y: p.y, dir: 'left' }];
  const near = { x: B.sit.x + 1.25, y: B.sit.y + 0.75 };
  // 名前を つける 所から（とちゅうで 切れた 時は ここから つづく）
  const naming = [
    ['bgm', C15A_TRACKS.buddy],
    bud('nemui', near),
    ...S(SP, 'ねえ。\nこの子の、名前は？'),
    ...N('{name}の足にもたれたまま、\n大きな目がこっちを見ている。'),
    ['nameLand', 'buddy'],
    bud('warau', near),
    ...N('「{buddy}」'),
    ['wait', 600],
    ...N('呼んだら、しっぽが、\nぱたんと砂をたたいた。'),
    ...S(CZ, '発見帳、一ページ目。「相棒」。\n名前、「{buddy}」…っと。'),
    ...S(OR, '……。'),
    ...N('オルカじいさんは、\nねたふりをしたまま鼻をすすった。'),
    ['sync'], ['unflag', C15A_MARK.crack], ...markNow(C15A.hatch),
    ['fade', 'out'],
    ['remove', 'bd'],
    ['wait', 900],
    ['followSeats'],
    ['call', async (run) => { await run.runSteps([['inn', 0, null, 'morning']]); }],
    ['night', false],
    ['bgm', C15A_TRACKS.camp],
    ['look'],
    ...N('朝。\n何かが顔をなめている。'),
    ...S(NO, 'おはよう。\n…そいつ、一晩中離れなかったぞ。'),
    ...S(CZ, '大きな足跡、丘の向こうへ続いてます。\nこの子の、家族でしょうか。'),
    ...S(OR, 'わしは船の番をしてる。\n…行ってこい。めしまでに帰れよ。'),
    ...N('（{buddy}がついて来るようになった。\n近くで調べると遊べるよ）'),
    objStep(),
    ['bgm', 'resume'],
  ];
  if (has(C15A_MARK.crack)) return [...cast, bud('nemui', near), ['fade', 'in'], ...naming];
  return [
    ...cast,
    ['bgm', C15A_TRACKS.camp],
    ['actor', 'eg', { sprite: C15A_ART.egg, x: E.x, y: E.y, dir: 'down' }],
    ['fade', 'in'],
    ...N('夜。\n知らない星座がいっぱい出ている。'),
    ...S(CZ, '星の地図も描かなくちゃ…。\nこれも白紙です…。'),
    ...N('チズはペンを持ったまま、\nねむってしまった。'),
    ['wait', 900],
    ['sfx', 'c15_knock'], ...N('こつん。'),
    ...S(SP, '…今の、だれ？'),
    ...S(NO, 'おれじゃない。'),
    ['wait', 700],
    ['sfx', 'c15_knock'], ['wait', 300], ['sfx', 'c15_knock'], ...N('こつん。　こつん。'),
    ['bgm', null],
    ['showEgg', null],
    ['actor', 'eg', { sprite: C15A_ART.crack, x: E.x, y: E.y, dir: 'down' }],
    ['look', E.x, E.y],
    ['sfx', 'step'],
    ...N('卵にひびが一本。'),
    ...S(OR, 'しっ。…手を出すな。\n自分で出てくる。'),
    ['wait', 800],
    ...N('もう一本。\n…そこで止まった。'),
    ['wait', 1400],
    ...N('中で休んでいるらしい。\nみんなも一緒に息を止めた。'),
    ['choice', '卵に…', ['「がんばれ」と言う', 'だまって待つ'], [
      [...N('「…がんばれ」\n小さな声で言ってみた。'), ['wait', 500], ...N('こつん。\n…返事だ。')],
      [...N('火がぱちりとはぜた。\n波が三回、寄せて返した。')],
    ]],
    ['wait', 700],
    ['sfx', 'step'],
    ...N('ぽこっ。'),
    ['bgm', C15A_TRACKS.buddy],
    ['actor', 'eg', { sprite: C15A_ART.hatch, x: E.x, y: E.y, dir: 'down' }],
    ...N('からの真ん中から、\n鼻が出た。'),
    ['wait', 900],
    ['sfx', 'c15_sneeze'], ...N('くしゅん！'),
    ['shake'],
    ['remove', 'eg'],
    bud('odoroku'),
    ...mark(C15A_MARK.crack),
    ...N('からが全部、飛んでいった。\n灰も舞い上がった。'),
    ...face(`${C15A_ART.buddy}_face`),
    ...N('頭に、からを一つ乗せたまま。\n丸い目が、ぱち、ぱち、とまたたいた。'),
    ...faceOff(),
    ...N('火を見た。空を見た。\n…それから、{name}を見た。'),
    ['wait', 1300],
    ...N('ずうっと見ている。'),
    ...S(NO, 'なあ。生まれて初めて見た顔を、\n親だと思うって、聞いたことが…。'),
    ...S(SP, '{name}が…？'),
    ['choice', '小さな目がこっちを見ている。', ['そっと手を出す', '「きゅ」と言ってみる', 'まばたきを返す'], [
      N('鼻が手のひらにぴたり。\n…しめってる。あったかい。'),
      N('「きゅ」\n「…きゅ！」'),
      N('ぱち。\n…ぱち。　ぱち、ぱち、ぱち！'),
    ]],
    ...N('立とうとしてしりもちをついた。\nもう一回。…しりもち。'),
    ...N('三回目で立った。'),
    ['wait', 500],
    bud('', E), ['move', 'bd', [[near.x, near.y]], { speed: 1.1 }],
    ...N('よちよち、真っ直ぐ歩いてきて。\n{name}の足元で、すとんと座った。'),
    bud('sit', near),
    ['call', (run) => { run.owner.char.c15pal = run.init.char.id; }],
    ...S(OR, '…こりゃあ、家まで送るのは、\nあんたの役目だな。'),
    ...naming,
  ];
}

// ───── 4 草の 海 ─────
function grassFirst() {
  return [
    ...N('草だ。\n…草なのに木より高い。'),
    ...S(SP, '声は聞こえるのに、\nだれも見えないよー！'),
    ...S(CZ, 'わたし、ここです！\n…ここって、どこですか！'),
    ...N('{buddy}が鼻を地面に付けた。\nくん。くんくん。'),
    ...S(NO, 'においで道が分かるのか。\nよし、{buddy}の鼻の向く方だ。'),
    ...mark(C15A_MARK.first),
  ];
}
// 首長の 顔の 方へ カメラを 向ける（群れは 時こくで 決まる … shared/c15-herd.js。文が 出る ころに 来る 所へ 1.3マス 先回り）
const lookFace = () => ['call', async (run) => {
  if ((await run.flush()).aborted) { run.abort(); return; } // ここまでの 文を 読みおわった 時の 場所で
  const list = herdNow(HERD15A, run.world.now()).filter((d) => d.s > 0.6).map((d) => ({ x: d.x - 9 * d.s - 1.3, y: d.y - 7 * d.s })).sort((a, b) => Math.abs(a.x - 41) - Math.abs(b.x - 41));
  if (list[0]) run.batch.push(['look', Math.max(16, Math.min(64, list[0].x)), list[0].y]);
}];
function herdScene() {
  const y = 31;
  return [
    ['bgm', null],
    ['shake'], ['sfx', 'c15_stomp'],
    ...N('ずしん。'),
    ['wait', 900],
    ['shake'], ['sfx', 'c15_stomp'],
    ...N('ずしん。'),
    ...S(SP, '…木が、歩いてる。'),
    ['look', 40, y],
    ['wait', 1600],
    ['bgm', C15A_TRACKS.grass],
    ...N('木ではなかった。\n足だった。'),
    ['c10Wide', true],
    ['wait', 2600],
    ...N('足の上に体があって。\n体の先に首があって。…まだ首だ。'),
    ['wait', 1600],
    lookFace(),
    ['wait', 700],
    ...N('やっと顔があった。\nのんびり草をかんでいる。'),
    ['wait', 900],
    ...S(CZ, '紙の、向きを…たてにします。\n…二枚、いります。'),
    ['look', 40, y],
    ['c10Wide', false],
    ...N('だれもこっちを見ていない。\nずしん、ずしんと歩いていく。'),
    ...S(NO, '下はがら空きだ。\n…足の間を通れるんじゃないか？'),
    ...S(SP, '足が上がったら、ちょっと待つ。\n下りたら、走る！　…だね？'),
    ...N('{buddy}は{name}の後ろにかくれた。\n…片目だけ出している。'),
    ...mark(C15A_MARK.edge),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}
function overScene() {
  const T = G.top;
  return [
    ['bgm', null],
    ...N('くぐり抜けた！'),
    ...S(CZ, 'い、生きてます？\nわたし、生きてますか？'),
    ['wait', 500],
    ...N('頭の上が急に暗くなった。'),
    ['wait', 700],
    lookFace(),
    ['wait', 600],
    ...N('大きな、大きな顔が、\n高い所から下りてきた。'),
    ['bgm', C15A_TRACKS.grass],
    ...N('ふんふん。{buddy}のにおいをかいだ。\n鼻の穴に{buddy}がすっぽり入りそうだ。'),
    ['choice', '首長と目が合った。', ['「おじゃましてます」', '手をふる'], [
      N('首長はゆっくりまばたきをした。\nどういたしまして、という顔だった。'),
      N('首長は耳をぱたぱたとした。\n風でみんなの髪がはね上がった。'),
    ]],
    ...N('それから頭を地面にぺたりと付けた。\n…乗れ、ということらしい。'),
    ['fade', 'out'],
    ['teleport', GRASS, T.x + 4.5, T.y + 3.5, 'down'],
    ['look', T.x + 4.5, T.y + 1],
    ['c10Wide', true],
    ['fade', 'in'],
    ['sfx', 'wind'],
    ...N('高い！'),
    ['wait', 700],
    ...N('草の海が風で波を打っている。\n川も。丘も。どこにも名前がない。'),
    ...S(CZ, '…紙、足りるかな。'),
    ...S(CZ, 'こんなにうれしい心配、\n生まれて、初めてです。'),
    ...S(NO, 'おい。あれ。\n海岸の、大きな貝。'),
    ...N('てっぺんから細い煙が一本。\n真っ直ぐ上がっている。'),
    ['wait', 800],
    ...S(SP, 'わたしたちの火じゃ、ないよ。'),
    ...S(NO, 'だれか、いる。'),
    ['c10Wide', false],
    ...N('首長は丘の上にみんなを下ろして、\n葉っぱを一枚、むしゃりと食べて帰っていった。'),
    ...S(SP, 'あ。今の葉っぱ。\n流れてきたのと、同じ形…！'),
    ...mark(C15A.grass),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}
// 丘に 名前を（つけなくても よい）
const hillEvent = (x) => (x.flag('c15a_hl') ? [] : [...S(CZ, 'この丘にも名前を付けますか？'), ['nameLand', 'hill', { skip: true }], ['flag', 'c15a_hl'], ['sync']]);
const riverEvent = (x) => (x.flag(C15A_MARK.river) ? [] : [...N('川だ。\n小さな魚が流れと競走している。'), ...S(CZ, '地図に描きます。\n…名前、付けますか？'), ['nameLand', 'river', { skip: true }], ...mark(C15A_MARK.river)]);
const deepSteps = () => [
  ...N('草がもっと高くなった。\n先が見えない。'),
  ...N('{buddy}がぴたりと止まった。\n…今日は、ここまでらしい。'),
  ['teleport', GRASS, 39.5, 5.5, 'down'],
];
const northWait = (x) => [...(x.flag(C15A.land) ? S(NO, 'この先は明日にしよう。\n…卵を抱えたままだ。') : S(NO, 'まずは砂はまを見て回ろう。')), ['teleport', BEACH, 83.5, 3.5, 'down']];

// ───── 5 大きな 巻き貝 ─────
const caveEvent = (x) => (x.flag(C15A_MARK.door) ? [] : [
  ['look', B.tower.x + 0.5, B.tower.y - 4],
  ...N('大きな巻き貝だ。\n家が十けんは入りそう。'),
  ...S(NO, '入り口がある。\nうずをまいて、上へ続いてる。'),
  ...N('{buddy}が「わ！」という顔で中へ鳴いた。\nわ…　わ…　わ…。声が登っていった。'),
  ...S(CZ, '貝なのに階が三つ。\n…これは家ですか？　貝ですか？'),
  ['nameLand', 'cave'],
  ...S(CZ, '「{n:cave}」。\n中の地図はうずまきにします！'),
  ...mark(C15A_MARK.door),
  ['look'],
  objStep(),
]);
const towerTalk = (x) => (x.flag(C15A_MARK.door) ? N('{n:cave}だ。\n耳を付けると海の音がする。…海の横なのに。') : x.flag(C15A.grass) ? caveEvent(x) : N('大きな巻き貝だ。口は砂でふさがっている。', '…てっぺんは首が痛くなるほど高い。'));
// 休める 所（2階の たき火の あと・3階の 真珠の 下。ボスの 前で HPと MPが もどる）
const REST = [['fade', 'out'], ['sfx', 'heal'], ['heal'], ['wait', 700], ['fade', 'in']];
const restAsk = (q, after) => ['choice', q, ['休む', 'やめる'], [[...REST, ...after], []]];
const pearlRest = () => [...N('大きな真珠の下に、温かい水がたまっている。\nカニが一ぴき、目だけ出して、浮いていた。'), restAsk('足をひたして、一休みする？', N('じんわり、あったかい。\nみんなの元気が、もどった！'))];
const ashSteps = (x) => (x.flag(C15A_MARK.ash) ? [...N('だれかのたき火のあと。\n魚の骨がきれいに並べてある。'), restAsk('火を借りて、一休みする？', N('{buddy}が、灰の横で丸くなった。\nみんなの元気が、もどった！'))] : [
  ...N('石が丸く並べてある。\n中は灰だ。'),
  ...N('…まだ温かい。'),
  ...S(SP, '魚の骨。一、二、三…十二ひき。'),
  ...S(NO, '食いしん坊だな。\nそして、きれい好きだ。'),
  ...N('骨は小さい順に、\nきちんと並べてあった。'),
  ...mark(C15A_MARK.ash),
  restAsk('火を借りて、一休みする？', N('{buddy}が、灰の横で丸くなった。\nみんなの元気が、もどった！')),
]);
const drumSteps = (x) => [
  ...N(x.flag(C15A_MARK.tap) ? '小さな太鼓だ。\n皮がつやつやしている。' : '小さな太鼓だ。\n持ち手の所だけすりへっている。'),
  ...N('太鼓の横に小さな絵が二つ。'),
  ...N('ごつごつの貝にきらきらの星の呪文。\nつるつるの貝に剣と棒。'),
  ['choice', 'たたいてみる？', ['たたく', 'やめる'], [[
    ['sfx', 'c15_don'], ...N('ドン。'), ['wait', 600],
    ...(x.flag(C15A_MARK.tap) ? N('{buddy}が足で「とん」。\n…気に入ったらしい。') : [...N('{buddy}が飛び上がって、\n{name}の後ろにかくれた。'), ['wait', 600], ...N('それから、そうっと出てきて、\n足で「とん」。')]),
    ...mark(C15A_MARK.tap),
  ], []]],
];

// ───── 5 中ボス（大ガニの チョキと パチ）─────
function twinScene(first) {
  const P = CV2.boss;
  return [
    ['bgm', null],
    ['look', P.x + 1.5, P.y + 1],
    ...(first ? [
      ...S(CK, 'おれが先だ！'), ...S(PC, 'おれが先だ！'), ...S(CK, 'おれが先だ！'), ...S(PC, 'おれが先だ！'),
      ...N('大きなカニが二ひき。\n道にぴったりはさまっている。'),
      ...S(NO, '…いつから、やってるんだ？'),
      ...S(CK, '三日前だ！'), ...S(PC, '四日前だ！'),
      ...S(CK, '見ろ、この右のはさみ！\n大きい方が先に通るんだ！'),
      ...S(PC, '見ろ、この左のはさみ！\nこっちの方が大きい！'),
      ...S(SP, '…同じだよ？'),
      ...S(CK, '今、何て言った！'), ...S(PC, '今、何て言った！'),
      ...N('そこだけ声がそろった。'),
    ] : [
      ...S(CK, 'まだ、おれが先だ！'), ...S(PC, 'まだ、おれが先だ！'),
    ]),
    ...showMon(C15A_SHOWMON.twin),
    ['battle', C15A_BATTLE.twin],
    ['showMon', null],
    ['bgm', null],
    ...S(CK, 'ぜえ、ぜえ…。\nはらがへった。'), ...S(PC, 'ぜえ、ぜえ…。\n四日、食ってない。'),
    ...S(CK, '三日だろ。'),
    ...S(NO, 'なあ。…お前たち、カニだよな。'),
    ...S(CK, 'カニだ。'), ...S(PC, 'カニだ。'),
    ...S(NO, '横に歩けば二ひき並んで、\n通れるんじゃないか？'),
    ['wait', 1300],
    ...S(CK, '……。'), ...S(PC, '……。'),
    ['wait', 700],
    ...S(CK, '天才か？'), ...S(PC, '天才か？'),
    ['sfx', 'step'],
    ...N('かさ、かさ、かさ。\n二ひきは並んで、すんなり通っていった。'),
    ...S(CK, '助かった！　礼に教えてやる。\n上にいるのは着がえの長い大家さんだ。'),
    // ボスの そなえ（石の貝 … 呪文 / 鏡の貝 … 武器 / 着がえの 間・ドスーン）
    ...S(PC, '石の貝の日は、たたいても手が痛いだけだ。\n呪文でびっくりさせな！'),
    ...S(CK, 'つるつる光る鏡の貝の日は逆だ。\n呪文はすべる。武器で、こんこん、だ！'),
    ...S(PC, '着がえの間はすきだらけ。\n…その後、ドスーンだ。みんなで守れよ！'),
    ...S(PC, '小さいのが時々来るぜ。\n葉っぱのぼうしのやつだ！'),
    ...markNow(C15A.mid),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 5 貝の ふた（かべの 絵と 太鼓）─────
const lidTalk = () => N('貝の大きなふただ。\nおしても引いても、動かない。', 'そばの太鼓は、\nだれかが使ったばかりのようだ。');
const pictureTalk = () => N('かべに絵がある。字はない。\n大きな丸。小さな丸が二つ。大きな丸。');
const bigDrumSteps = (x) => {
  if (x.flag(C15A_MARK.lid)) return [['sfx', 'c15_dondoko'], ...N('ドン、ドコ、ドン。\nふたは開いたまま、うれしそうにふるえた。')];
  const again = [
    ['sfx', 'c15_don'], ...N('……。\nふたはしーんとしている。'),
    ...(x.flag(C15A_MARK.miss) ? [] : mark(C15A_MARK.miss)),
    ...N('{buddy}がかべの絵を見て足踏みした。\nとん。…とこ。…とん。'),
  ];
  const open = [
    ['sfx', 'c15_dondoko'], ...N('ドン、ドコ、ドン！'), ['wait', 500],
    ...mark(C15A_MARK.lid), ['sfx', 'door'], ['shake'],
    ...N('ごごご…。\nふたがころんと横へ転がった！'),
    ...N('{buddy}が得意そうに鼻を上げた。'),
    ...S(NO, 'その真珠、湯気が出てるぞ。\n…登る前に、足を温めていくか？'),
  ];
  const ask = (n, ok) => ['choice', ['一つ目は？', '二つ目は？', '三つ目は？'][n], ['ドン（大きく）', 'ドコ（小さく、二つ）'], [0, 1].map((k) => { const good = ok && k === [0, 1, 0][n]; return n < 2 ? [['sfx', k ? 'c15_doko' : 'c15_don'], ask(n + 1, good)] : good ? open : again; })];
  return [...N('ふたの前の太鼓だ。\nたたく棒が一本ささっている。'), ['choice', 'たたく？', ['たたく', 'やめる'], [[ask(0, true)], []]]];
};

// ───── 6 てっぺん（大ヤドカリの ヤドロック）─────
function hermitScene(first) {
  const P = CV3.boss;
  return [
    ['bgm', null],
    ['look', P.x + 0.5, P.y + 1],
    ...(first ? [
      ...N('てっぺんに出た。空だ。\n海も草の海も、全部見える。'),
      ...N('真ん中に岩が一つ。\n…岩から目が、にゅっと二本。'),
      ...S(YD, 'だれじゃ！\nわしの家にくつのまま上がるのは！'),
      ...S(NO, 'ここ、あんたの家なのか。'),
      ...S(YD, '下から上まで、全部わしの家じゃ。\n百年かけて、集めたんじゃ！'),
      ...S(YD, '分かっとる。貝がほしいんじゃろ。\nみーんな、そう言う！'),
      ...S(SP, '言ってないよ？'),
      ...S(YD, 'そう言うやつほど、ほしいんじゃ！'),
      ['sfx', 'rumble'], ['shake'],
      ...N('大きなはさみががちん！\nみんな思わず下がった。'),
      ['wait', 600],
      ...N('…一人だけ前へ出た。'),
      ['actor', 'bd', { sprite: C15A_ART.buddy, x: CV3.stand.x + 0.5, y: CV3.stand.y + 0.9, dir: 'up' }],
      ['guestHide', true],
      ['look', CV3.stand.x + 0.5, CV3.stand.y - 0.5],
      ...N('{buddy}だ。\n短い足でふんばって。', '胸いっぱいに息をすった。'),
      ['wait', 900],
      ['actor', 'bd', { sprite: `${C15A_ART.buddy}_roar`, x: CV3.stand.x + 0.5, y: CV3.stand.y + 0.9, dir: 'down' }],
      ...face(`${C15A_ART.buddy}_face_roar`),
      ['sfx', 'c15_kyau'], ...S('{buddy}', '……きゃう。'),
      ...faceOff(),
      ['wait', 1600],
      ...S(YD, '…今のは何じゃ？'),
      ...S(NO, 'ほえた、つもりらしい。'),
      ['actor', 'bd', { sprite: `${C15A_ART.buddy}_warau`, x: CV3.stand.x + 0.5, y: CV3.stand.y + 0.9, dir: 'down' }],
      ...N('{buddy}はとても満足そうだ。'),
      ...S(YD, 'ふ、ふん。\nちょっと、びっくりしたぞ。ちょっとだけじゃ！'),
      ['remove', 'bd'], ['guestHide', false],
    ] : [
      ...S(YD, 'また来たか！　くつをぬがんか！'),
    ]),
    ['bgm', C15A_TRACKS.hermit],
    ...showMon(C15A_SHOWMON.hermit),
    ['battle', C15A_BATTLE.hermit],
    ['showMon', null],
    ...markNow(C15A.boss),
    ...hornScene(),
  ];
}
// ボスの あと（とちゅうで 切れても ここから）
function hornScene() {
  const P = CV3.boss, W = CV3.horn, I = CV3.iron;
  return [
    ['bgm', null],
    ['look', P.x + 0.5, P.y + 1],
    ...N('ヤドロックはどすんと座りこんだ。'),
    ...S(YD, '…まいった。\n貝がきつくて、息が切れる。'),
    ...S(SP, '小さい貝、ぬいだら？'),
    ...S(YD, 'ぬげんのじゃ。\n…気に入っとるんじゃ。'),
    ...S(YD, 'それより、下の火の始末をしろ！\n昨日も魚を、十二ひきも焼きおって！'),
    ...S(NO, 'おれたちじゃない。\n今日、着いたばかりだ。'),
    ...S(YD, '何？\nじゃあ、あのぼうしのは、お前らの仲間では…'),
    ...S(CZ, 'いるんですね！？\nこの大地にだれか！'),
    ['wait', 700],
    ...S(YD, '…そうか。会ったことがないのか。\nどれ。呼んでみるか。'),
    ['look', W.x + 0.5, W.y + 3.5],
    ...N('ヤドロックは貝のふちの、\n大きな穴に口を当てた。'),
    ['wait', 700],
    ['sfx', 'c15_horn'], ['shake'],
    ...N('ぼおおおおお…。'),
    ...N('貝がふるえた。\n海が、草が、遠くの山がふるえた。'),
    ['wait', 2200],
    ...N('……。'),
    ['wait', 1600],
    ...S(CZ, '…返事、ない、ですね。'),
    ...S(YD, 'しっ。'),
    ['wait', 1800],
    ['sfx', 'c15_don_far'],
    ...N('ドン。'),
    ['wait', 1100],
    ['sfx', 'c15_dondoko_far'],
    ...N('ドン、ドコ、ドン。'),
    ...S(SP, '…！'),
    ...N('草の海のずっと向こう。\nだれかがたたいている。'),
    ['choice', 'どうする？', ['太鼓で返す', '大きな声で呼ぶ'], [
      [['sfx', 'c15_dondoko'], ...N('下の太鼓をかかえてきて、\n力いっぱいたたいた。ドン、ドコ、ドン！')],
      [...N('「おーーーい！」\n息が続くかぎり呼んだ。')],
    ]],
    ['wait', 1500],
    ['bgm', C15A_TRACKS.land],
    ['sfx', 'c15_dondoko_far'],
    ...N('ドン、ドコ、ドン。'),
    ['wait', 700],
    ['sfx', 'c15_dondoko_far'],
    ...N('ドン、ドコ、ドン。\n今度は別の方から。'),
    ['wait', 500],
    ['sfx', 'c15_dondoko_far'],
    ...N('川の向こうから。丘の後ろから。\nドン、ドコ、ドン。　ドン、ドコ、ドン。'),
    ...S(NO, '一人じゃ、ない。\n…いっぱい、いる。'),
    ...N('{buddy}が足踏みをした。\nとん、とこ、とん。'),
    ['wait', 900],
    ...S(CZ, '名もない大地じゃ、なかったんだ。\nわたしたちが、まだ聞いてないだけで。'),
    ['wait', 1000],
    // 鉄の 足跡（だれも 何かを 言わない）
    ['actor', 'ir', { sprite: C15A_ART.iron, x: I.x + 0.5, y: I.y + 0.5, dir: 'down', shadow: false }],
    ['look', I.x + 0.5, I.y + 0.5],
    ['bgm', null],
    ...S(SP, 'ねえ。\n…これは、だれの？'),
    ...N('貝の床に足跡が一つ。\n四角い。'),
    ...N('ふちが真っ直ぐ。つめも指もない。\nかたい貝がそこだけへこんでいる。'),
    ...S(YD, '…知らん。\nわしがねとる間じゃ。'),
    ['wait', 900],
    ...N('{buddy}がにおいをかいで。\n…首をかしげた。'),
    ['wait', 1000],
    ...mark(C15A.act1),
    ['remove', 'ir'],
    ['look'],
    ['bgm', C15A_TRACKS.title],
    ['chapter', C15A_TITLE.end, 'クリア！'],
    ['objective', C15A_OBJ.act1],
    ['bgm', 'resume'],
  ];
}
const hermitTalk = (x) => (x.flag(C15A.act1) ? S(YD, x.night ? '夜の貝はよく鳴るぞ。\n…ねむれんくらいじゃ。' : 'また来たか。くつはぬいだか？\n…よし。ゆっくりしていけ。', '呼びたい時はあの穴をふけ。\nただし、魚は焼くな！') : []);
const hornTalk = (x) => (x.flag(C15A.act1) ? [...N('貝の笛のふき口だ。'), ['choice', 'ふいてみる？', ['ふく', 'やめる'], [[['sfx', 'c15_horn'], ...N('ぼおおお…。'), ['wait', 1300], ['sfx', 'c15_dondoko_far'], ...N('ドン、ドコ、ドン。\n…ちゃんと返ってきた。')], []]]] : N('貝のふちに大きな穴がある。\n風が通ると低い音がする。'));
const ironTalk = () => N('四角い足跡だ。\n一つだけ。…次の一歩がどこにもない。');

// 長い 話は その 日 1回だけ（負けて やり直す 時は みじかく。セーブに のこさない）
const SEEN_KEY = { twin: 'c15aTalkTwin', hermit: 'c15aTalkHermit' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── だいほん ─────
export function c15aScripts(title, open, SCRIPTS0 = {}) {
  const out = {
    c12a_ship_look: kamomeShip(open, SCRIPTS0.c12a_ship_look),
    c15a_start_event: (x) => (open && x.flag(C15A_NEED) && !x.flag(C15A.start) ? startScene(title) : []),
    // 海
    c15a_to_kamome: () => [['choice', 'カモメ港へもどる？', ['もどる', 'やめる'], [toPort(), []]]],
    c15a_chart_event: (x) => (x.flag(C15A.start) && !x.flag(C15A_MARK.chart) ? chartScene() : []),
    c15a_shadow_event: (x) => (x.flag(C15A_MARK.chart) && !x.flag(C15A_MARK.shadow) ? shadowScene() : []),
    c15a_shore: shoreSteps,
    // 海岸
    c15a_ship: beachShip,
    c15a_land_event: (x) => (x.flag(C15A.start) && !x.flag(C15A.land) ? landScene(x) : []),
    ...Object.fromEntries(C15A_WOODS.map((_, i) => [`c15a_wood${i + 1}`, woodSteps(i)])),
    c15a_water: waterSteps,
    c15a_tent: tentSteps,
    c15a_fire: fireSteps,
    c15a_river_event: (x) => (x.flag(C15A.land) ? riverEvent(x) : []),
    c15a_north_wait: northWait,
    // 草の 海
    c15a_grass_first: (x) => (x.flag(C15A.hatch) && !x.flag(C15A_MARK.first) ? grassFirst() : []),
    c15a_herd_event: (x) => (x.flag(C15A.hatch) && !x.flag(C15A_MARK.edge) ? herdScene() : []),
    c15a_over_event: (x) => (x.flag(C15A.hatch) && !x.flag(C15A.grass) ? overScene() : []),
    c15a_hill_event: (x) => (x.flag(C15A.grass) ? hillEvent(x) : []),
    c15a_deep: deepSteps,
    // 大きな 巻き貝
    c15a_cave_event: (x) => (x.flag(C15A.grass) ? caveEvent(x) : []),
    c15a_tower: towerTalk,
    c15a_ash: ashSteps,
    c15a_drum: drumSteps,
    c15a_twin_event: (x) => (x.flag(C15A.grass) && !x.flag(C15A.mid) ? [markTalk('twin'), ...twinScene(!seenTalk(x, 'twin'))] : []),
    c15a_lid: lidTalk,
    c15a_picture: pictureTalk,
    c15a_rest3: pearlRest,
    c15a_bigdrum: bigDrumSteps,
    c15a_hermit_event: (x) => {
      if (!x.flag(C15A.mid) || x.flag(C15A.act1)) return [];
      if (x.flag(C15A.boss)) return hornScene();
      return [markTalk('hermit'), ...hermitScene(!seenTalk(x, 'hermit'))];
    },
    c15a_hermit_talk: hermitTalk,
    c15a_horn: hornTalk,
    c15a_iron: ironTalk,
    ...campScripts(),
  };
  // 火の 用意は 家族が 分かれて 同時に（リーダーが そばに いなくても。しるしは リーダーの もの）
  for (const k of ['c15a_wood1', 'c15a_wood2', 'c15a_wood3', 'c15a_water', 'c15a_tent']) out[k].split = true;
  return out;
}
// みんなで 見る 場面（パーティーの みんなの 画面に 出る）
export const CH15A_STORY_SCRIPTS = ['c15a_start_event', 'c15a_chart_event', 'c15a_shadow_event', 'c15a_shore', 'c15a_land_event', 'c15a_wood1', 'c15a_wood2', 'c15a_wood3', 'c15a_water', 'c15a_tent', 'c15a_fire',
  'c15a_river_event', 'c15a_north_wait', 'c15a_grass_first', 'c15a_herd_event', 'c15a_over_event', 'c15a_hill_event', 'c15a_deep', 'c15a_cave_event', 'c15a_tower', 'c15a_ash', 'c15a_drum', 'c15a_twin_event', 'c15a_bigdrum', 'c15a_hermit_event'];

// ───── 目標の 行き先（quest-targets.js。data/story-c15.js が まぜる）─────
const at = (map, p, o = {}) => ({ map, x: p.x, y: p.y, ...o });
const PIER = at(C15A_PORT, SEA_POS12A.float);
const [M1, M2, M3] = [C15A_MAP.cave1, C15A_MAP.cave2, C15A_MAP.cave3];
const door = at(BEACH, B.caveDoor[0]);
const workTargets = [
  ...B.woods.map((p, i) => at(BEACH, p, { unless: C15A_WOODS[i] })), at(BEACH, B.water, { unless: C15A_WORK.water }), at(BEACH, B.tent, { unless: C15A_WORK.tent }),
];
export const CH15A_OBJECTIVE_TARGETS = {
  [C15A_OBJ.go]: [at(C15A_VILLAGE, LEAF15A)],
  [C15A_OBJ.start]: [PIER, at(SEA, { x: SEA_POS15A.chart.x, y: 20 })],
  [C15A_OBJ.chart]: [PIER, at(SEA, { x: SEA_POS15A.shore.x, y: 20 })],
  [C15A_OBJ.down]: [at(BEACH, B.view)],
  ...Object.fromEntries(WORK_OBJ_ALL.map((t) => [t, workTargets])),
  [C15A_OBJ.fire]: [at(BEACH, B.fire)],
  [C15A_OBJ.camp]: [at(BEACH, B.fire)],
  [C15A_OBJ.hatch]: [at(BEACH, B.north[1]), at(GRASS, { x: 40, y: 36 })],
  [C15A_OBJ.edge]: [at(BEACH, B.north[1]), at(GRASS, { x: 40, y: 25 })],
  [C15A_OBJ.grass]: [at(GRASS, G.south[1]), at(BEACH, { x: B.caveFront.x + 3, y: B.caveFront.y })],
  [C15A_OBJ.door]: [door, at(M1, CV1.up[0]), at(M2, { x: 15, y: 6 })], // 道を ふさぐ カニ（チョキ）の 所。前は 手前の 何も ない 所だった
  [C15A_OBJ.mid]: [door, at(M1, CV1.up[0]), at(M2, CV2.up[0]), at(M3, CV3.drum, { unless: C15A_MARK.lid }), at(M3, CV3.stand, { need: C15A_MARK.lid })], // ふたが 開いてから、てっぺん
  [C15A_OBJ.boss]: [door, at(M1, CV1.up[0]), at(M2, CV2.up[0]), at(M3, CV3.stand)],
  [C15A_OBJ.act1]: [at(BEACH, B.north[1]), at(GRASS, G.deep[0])],
};

// ───── 仲間会話（party-talk.js。data/story-c15.js が まぜる）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH15A_OBJECTIVE_TALK = {
  [C15A_OBJ.go]: T4('谷の村に大きな葉っぱが届いたらしい。', '葉っぱ？　どれくらい大きいんだ？', '谷の村ナカツで、オルカじいさんが待っているそうです。', 'はっぱ、おおきいの？　みたい、みたい！'),
  [C15A_OBJ.start]: T4('カモメ港の東のさん橋から、船に乗ろう。', '海図の外だってよ。わくわくするな！', '卵は毛布でくるんであります。カモメ港へ。', 'おふね！　たまごも、いっしょ！'),
  [C15A_OBJ.chart]: T4('東へ、東へ。白い紙の上を進もう。', '何が出てくるかだれも知らねえんだ！', 'このまま、東ですね。', 'うみ、おおきいねえ。ずっと、うみ。'),
  [C15A_OBJ.down]: T4('大きな水たまりがある。近くで見てみよう。', '今の池、指がなかったか？', '名前を考えておきましょうか。', 'おいけ、へんな、かたち！'),
  ...Object.fromEntries(WORK_OBJ_ALL.map((t) => [t, T4('手分けしよう。まき、水、テントだ。', '日がくれるまでに片付けるぞ！', '川の水がきれいでしたよ。', 'わたしも、ぼうきれ、ひろう！')])),
  [C15A_OBJ.fire]: T4('用意はできた。かまどに火を付けよう。', '火だ、火！　腹もへった！', 'まきも水も、そろいました。', 'ひ、つけるの？　みてる、みてる！'),
  [C15A_OBJ.camp]: T4('たき火のそばで、少し休もう。', 'さっきから、卵が動いてねえか？', '火のそばは温かいですね。', 'たまご、ねてるの？　おきてるの？'),
  [C15A_OBJ.hatch]: T4('大きな足跡は北東の丘の向こうへ続いている。', 'でっかい足跡の主に会いに行くぜ！', '{buddy}が行きたがっていますよ。', '{buddy}、いっしょに、いこう！'),
  [C15A_OBJ.edge]: T4('足が下りてから、走り抜けよう。', '頭の上を山が歩いてやがる！', 'あわてなくても大丈夫。よく見て通りましょう。', 'あし、おおきい！　くぐるの、たのしい！'),
  [C15A_OBJ.grass]: T4('巻き貝のてっぺんに煙が見えた。海岸の南だ。', 'おれたちのほかにだれかいるぜ！', '海岸へもどって、南の川の向こうですね。', 'かいの、おうち？　だれの、おうち？'),
  [C15A_OBJ.door]: T4('うずまきの道を上へ登ろう。', '目が回りそうだぜ…。', '真珠が光っています。明るい方へ、行きましょう。', 'ぐるぐる、ぐるぐる。たのしいね！'),
  [C15A_OBJ.mid]: T4('上だ。貝のふたの前に太鼓がある。', '大家さんって、どんなやつだ？', 'かべの絵がたたき方かもしれません。', 'どん、どこ、どん！'),
  [C15A_OBJ.boss]: T4('てっぺんで、耳をすませてみよう。', 'しっ。何か、聞こえねえか？', 'もう一度てっぺんへ行ってみましょう。', 'しーっ。おと、する？'),
  [C15A_OBJ.act1]: T4('太鼓をたたいたのはだれだろう。', 'あっちこっちから、聞こえたぜ！', '会えたら、何てあいさつしましょう。', 'どんどこさん、あそぼーって、いうの！'),
};

// ───── すすみぐあい → 目標の 文（progress.js。前から 順に 見て、さいごに 合う 物）─────
//   火の 用意: のこり（まき 1・水 2・テント 4 の 足し算）ごとの 文。7 … ぜんぶ そろった
const left7 = (c) => WORK_WORD.reduce((s, [, fs], i) => s + (fs.every((f) => c.flags?.[f]) ? 0 : 1 << i), 0);
const works = (n) => (c) => !!c.flags?.[C15A.land] && left7(c) === (n === 7 ? 0 : n + 1);
export const CH15A_PROGRESS = [
  [C15A_NEED, C15A_OBJ.go], [C15A.start, C15A_OBJ.start], [C15A_MARK.chart, C15A_OBJ.chart], [C15A_MARK.down, C15A_OBJ.down],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((n) => [works(n), n === 7 ? C15A_OBJ.fire : WORK_OBJ_ALL[n]]),
  [C15A.camp, C15A_OBJ.camp], [C15A.hatch, C15A_OBJ.hatch], [C15A_MARK.edge, C15A_OBJ.edge], [C15A.grass, C15A_OBJ.grass], [C15A_MARK.door, C15A_OBJ.door],
  [C15A.mid, C15A_OBJ.mid], [C15A.boss, C15A_OBJ.boss], [C15A.act1, C15A_OBJ.act1],
];

// ───── story-c15.js の applyCh15 から: だいほんを まぜる ─────
const WRAPPED = ['c12a_ship_look'];
const OLD = new WeakMap();
export function applyCh15a(SCRIPTS, STORY_SCRIPTS, { title = c15aTitleSteps, open = false } = {}) {
  if (!OLD.has(SCRIPTS)) OLD.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c15aScripts(title, open, OLD.get(SCRIPTS)));
  for (const id of CH15A_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は 戦いの 係。言う 人は ノクト）─────
mergeBossHints({}, {
  retry: { [C15A_BATTLE.twin]: 'c15a_twin_event', [C15A_BATTLE.hermit]: 'c15a_hermit_event' },
  who: { [C15A_BATTLE.twin]: NO, [C15A_BATTLE.hermit]: NO },
});
export { MU, KO, NY };
