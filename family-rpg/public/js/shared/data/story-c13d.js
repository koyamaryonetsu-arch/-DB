// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第4幕「四つの王の約束」（第127回 A班: 世界と 物語）の だいほん
// （data/story-c13.js の applyCh13 で まぜる。applyCh13d）。第2章の さいごの 幕
// ※ ネタバレ注意（docs/plan-part4.md の 14）
// 0 水の 都の 王の 間（3つの 国の 使い・題の 画面。c13d_start。南の 門が 開く）→ 1 まんなかの 湖（船で 話し合いの 島へ。4人の 王。c13d_island）
//   → 2 四つ角の 塔 1〜3階（しるしを 台に のせると 階段・中ボス ポケット団 c13d_pocket）→ 3 塔の 上の 円い 部屋（話し合い・五十年前）
//   → 4 ほしがりの 影（ボス c13d_shadow。たおさない）→ 5 湖の 南の 岸（からっぽの 谷・四つの約束の腕輪・第2章 完。c13_act4）
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c13d-flags.js の C13D_TRACKS）
// ※ story.js・story-c12*.js・story-c13.js を import しない（story-c13.js から 読まれる。幕が 開いて いるかは applyCh13d の 引数で もらう）
// ※ 守る こと（14-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品・人物の 名前を 使わない。新しい なぞの しくみは 入れない。せりふは 1行 32字・2行 まで
//   ・スピカは ゲストの まま（何も しない）。ヒントは ノクト
import {
  C13D, C13D_NEED, C13D_ACT0, C13D_TRACKS, C13D_BATTLE, C13D_BOSS_ART, C13D_ACT_TITLE, C13_END_TITLE, C13D_GO_OBJ, C13D_END_OBJ, C13D_BRACELET,
} from '../maps/c13d-flags.js';
import {
  C13D_MAP, C13D_MARK, C13D_KINGS, C13D_GANG, C13D_GANG_NAMES, C13D_GANG_ART, C13D_BOSS_MON, C13D_CAPITAL, C13D_BOSS_SHORT,
} from '../maps/c13d-names.js';
import { CAPITAL_SOUTH13D, LAKE_POS13D, TOWER_POS13D, TOP_POS13D } from '../maps/c13d-rows.js';
import { CAPITAL_POS12C } from '../maps/c12c-rows.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { MONSTERS } from './monsters.js';
import { ITEMS } from './items.js';
import { addItem, ownsItem } from '../stats.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const KW = C13D_KINGS.water[0];
const KF = C13D_KINGS.food[0];
const KL = C13D_KINGS.light[0];
const KZ = C13D_KINGS.wind[0];
const SH = C13D_BOSS_SHORT;
const MU = C13D_GANG_NAMES.boss;
const KO = C13D_GANG_NAMES.mate;
const NY = C13D_GANG_NAMES.cat;
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const LAKE = C13D_MAP.lake;
const KING_KEYS = ['water', 'food', 'light', 'wind'];
const allNeed = (x) => C13D_NEED.every((f) => x.flag(f));

// ───── 題の 画面（14-1 の 場面 0・5）─────
export const C13D_TITLE = { chapter: '第2章　四つの王国', act: `第4幕　${C13D_ACT_TITLE}`, end: C13_END_TITLE };
export const c13dTitleSteps = () => [['chapter', C13D_TITLE.chapter, C13D_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ）─────
//   go … 3つの 国を ぜんぶ クリアした 時（data/c13-kingdoms.js が 出す。幕が 開いて いる 時だけ）
export const C13D_OBJ = {
  go: C13D_GO_OBJ,
  start: '四つの王が集まる、話し合いの島へ行こう',
  island: '四つ角の塔の台に、しるしを乗せて、上へ進もう',
  pocket: '四つ角の塔の、てっぺんの円い部屋を目指そう',
  shadow: 'まんなかの湖の、南の岸へ行こう',
  act4: C13D_END_OBJ,
};
export const C13D_OBJ_ALL = Object.values(C13D_OBJ);
export function objective13d(has) {
  for (const k of ['act4', 'shadow', 'pocket', 'island', 'start']) if (has(C13D[k])) return C13D_OBJ[k];
  return C13D_OBJ.go;
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective13d((f) => !!run.owner.char.flags?.[f])]]); }];

// パーティー全員で 見る イベント（しるしの 台も みんなで 見る … 階段は リーダーの フラグ）
export const CH13D_STORY_SCRIPTS = ['c13d_start_event', 'c13d_island_event', 'c13d_pocket_event', 'c13d_council_event', 'c13d_valley_event',
  ...KING_KEYS.map((k) => `c13d_ped_${k}`)];

// ───── 0 王たちの 使い（水の 都の 王の 間）─────
function startScene(title) {
  const K = CAPITAL_POS12C.king;
  return [
    ['bgm', null],
    ['look', K.x + 0.5, K.y + 2],
    ...N('水の都の、王の間。\n見なれない、旅の人たちが、集まっている。'),
    ['actor', 'ms_f', { sprite: 'farmer', x: K.x - 2 + 0.5, y: K.y + 1 + 0.5, dir: 'right' }],
    ['actor', 'ms_l', { sprite: 'maid', x: K.x + 3 + 0.5, y: K.y + 1 + 0.5, dir: 'left' }],
    ['actor', 'ms_z', { sprite: 'sailor', x: K.x + 3 + 0.5, y: K.y + 2 + 0.5, dir: 'left' }],
    ...S(KW, 'おお、よく来てくれた！\nちょうど、そなたを、待っておったのじゃ。'),
    ...S('ハーベスタの使い', '実りの国の、ハーベスタ王から、\nお知らせです！'),
    ...S('ランプールの使い', '明かりの国の、ルミエラ女王からも！'),
    ...S('ウィンデルの使い', '風の国の、ゼフィル王からも！'),
    ...S(KW, '四つの国の王が、一つの所に集まり、\n話し合いを、することに、なった。'),
    ...S(KW, '場所は、大陸のまんなかの、湖。\nその島に立つ、四つ角の塔じゃ。'),
    ...S(SP, '四人の王様が、みんなで…！'),
    ...S(NO, '分け合う約束を、\n一つに、まとめるんですね。'),
    ['bgm', C13D_TRACKS.open],
    ...title(),
    ['bgm', C13D_TRACKS.council],
    ...S(KW, 'そなたたちは、四つの国の、\n約束のしるしを、持っておる。'),
    ...S(KW, '塔の上の部屋へは、四つのしるしが、\nなければ、行けぬと、伝わっておる。'),
    ...S(KW, '都の南の門から、湖へ出られる。\n岸の、さん橋に、船があるぞ。'),
    ...S(KW, 'わしも、すぐに、島へ向かう。\n話し合いの島で、会おう。'),
    ['remove', 'ms_f'], ['remove', 'ms_l'], ['remove', 'ms_z'],
    ['flag', C13D.start], ['sync'],
    ['look'],
    ['objective', C13D_OBJ.start],
    ['bgm', 'resume'],
  ];
}

// ───── 1 話し合いの 島（4人の 王が 集まる）─────
function islandScene() {
  const K = LAKE_POS13D.kings;
  return [
    ['bgm', null],
    ...N('話し合いの島。\n古い塔が、空へ、真っ直ぐ、伸びている。'),
    ...KING_KEYS.map((k, i) => ['actor', `ki_${k}`, { sprite: C13D_KINGS[k][1], x: K[i].x + 0.5, y: K[i].y + 0.5, dir: 'up' }]),
    ['look', LAKE_POS13D.door[0].x + 1, LAKE_POS13D.door[0].y - 2],
    ['bgm', C13D_TRACKS.council],
    ...S(KF, 'おお、来たか、旅の方！\n腹は、へっておらんか？'),
    ...S(KL, 'ごきげんよう。\nまた、お会いできましたね。'),
    ...S(KZ, 'よい風が、ふいておる。\n話し合いには、よい日じゃ。'),
    ...S(KW, '四人の王と、旅の方。\nみな、そろったな。'),
    ...S(SP, 'わあ…四人の王様が、そろった！'),
    ...S(KW, 'これが、四つ角の塔じゃ。\n昔、四つの国が、一緒に建てた。'),
    ...S(KL, '中には、四つの国の、\n思い出の間が、あるそうです。'),
    ...S(KZ, '思い出の間の、台に、しるしを乗せると、\n上への道が、開くそうじゃ。'),
    ...S(KF, 'しるしを持つのは、そなたたち。\n道を、開いておくれ！'),
    ...S(KW, '道が開いたら、わしらも、\nあとから、上の部屋へ、行こう。'),
    ...S(NO, '分かりました。\n塔の上で、会いましょう。'),
    ...KING_KEYS.map((k) => ['remove', `ki_${k}`]),
    ['flag', C13D.island], ['sync'],
    ['look'],
    ['objective', C13D_OBJ.island],
    ['bgm', 'resume'],
  ];
}

// ───── 2 四つ角の 塔（しるしの 台・閉じた 階段・とびら・思い出）─────
//   台に のせる しるし: 第1章の 水（c12_act4）・食べ物の国（c13_act1）・明かりの国（c13_act2）・風の国（c13_act3）。のせても なくならない
const SIGN_OF = {
  water: { clear: C13D_ACT0, name: '水', color: '青く', after: 'ゴゴゴ…北の石が、動いて、\n上への階段が、現れた！' },
  food: { clear: C13D_NEED[0], name: '実り', color: '金色に', after: 'ゴゴゴ…北の石が、動いて、\n上への階段が、現れた！' },
  light: { clear: C13D_NEED[1], name: '明かり', color: '白く', after: 'ゴゴゴ…真ん中の、とびらが、\nゆっくりと、開いた！' },
  wind: { clear: C13D_NEED[2], name: '風', color: '緑色に', after: 'ゴゴゴ…北の石が、動いて、\n塔の上への階段が、現れた！' },
};
const pedSteps = (k) => (x) => {
  const G = SIGN_OF[k];
  if (x.flag(C13D_MARK[k])) return N(`${G.name}のしるしの、光が、\n台の上で、${G.color}かがやいている。`);
  if (!x.flag(G.clear)) return N(`台に、小さなくぼみが、ある。\n…${G.name}のしるしの、形だ。`);
  return [
    ...N(`台に、小さなくぼみが、ある。\n…${G.name}のしるしの、形だ。`),
    ['sfx', 'sparkle'],
    ...N(`約束のしるし（${G.name}）を、台に乗せた！`),
    ['flash'],
    ['flag', C13D_MARK[k]], ['sync'],
    ['sfx', 'door'],
    ...N(G.after),
    ...N(`台に、${G.name}の光が、残った。\nしるしは、手元に、もどってきた。`),
  ];
};
const stairTalk = () => N('四つの色の、星の模様の、石だ。\nびくとも、しない。');
const doorTalk = () => N('重い、とびらだ。\n真ん中に、明かりの、模様がある。');
const DECO_TALK = {
  water: () => N('小さな、噴水だ。\n水が、こんこんと、わいている。'),
  food: () => N('麦のたばと、くだものの、かごだ。\n実りの国の、思い出らしい。'),
  light: () => N('古い、ランプだ。\n優しい光が、ゆれている。'),
  wind: () => N('小さな、風車だ。\nどこからか、風がふいて、回っている。'),
};

// ───── 2 中ボス（ポケット団 さいごの 挑戦）─────
function pocketScene(first) {
  const G = TOWER_POS13D[1].gang;
  return [
    ['bgm', null],
    ['look', G[2].x, G[2].y],
    ...(first ? [
      ...N('ろうかの、奥。\n…聞きおぼえのある、声がする。'),
      ...N('「ちょーっと、待ったー！」'),
    ] : [...N('「また、来たわね！」')]),
    ['bgm', C13D_TRACKS.pocket],
    ...(first ? [
      ...S(MU, '塔が、よんでる！'),
      ...S(KO, 'しるしが、光ってる！'),
      ...S(NY, 'ぜーんぶ、ポケットに、\nいただくニャ！'),
      ...S(C13D_GANG, '3人そろって、ポケット団！\n…決まったぁ！'),
      ...S(NO, '…また、おまえたちか。'),
      ...S(MU, 'ねらうは、四つの国の、宝！\n「約束のしるし」よ！'),
      ...S(KO, '四つ集めると、すごい力が、\n出るって、うわさだぜ！'),
      ...S(NY, '四つの国で、集めた、道具で、\n勝負だニャ！'),
      ...S(SP, '…しるしは、分け合う、約束なのに。'),
      ...S(MU, 'う、うるさーい！\nいくわよ、あんたたち！'),
    ] : [
      ...S(MU, '今度こそ、しるしは、\nあたしたちの物よ！'),
      ...S(NY, 'まけないニャ！'),
    ]),
    ...showMon(C13D_BOSS_MON.pocket),
    ['battle', C13D_BATTLE.pocket],
    ['showMon', null],
    ['bgm', null],
    ...showMon(C13D_BOSS_MON.pocket),
    ...N('白いハンカチを、ふったまま…\nポケット団は、ぺたんと、座りこんでいる。'),
    ...S(KO, '道具を、全部、使ったのに…。'),
    ...S(NY, 'しるしって、そんなに、\n大事な物だったのかニャ？'),
    ...S(SP, 'うん。四つの国が、分け合うって、\n約束した、しるしなの。'),
    ...S(MU, '分け合う…？\nお宝を、ひとりじめ、しないの？'),
    ...S(NO, 'ひとりじめは、もう、こりごりさ。\nどの国も、それで、困っていた。'),
    ...S(MU, '…分け合う、か。\n悪くないわね。'),
    ...S(KO, 'おれたち、島で、\n王様の話し合いを、見ていこうかな。'),
    ...S(NY, 'にげないニャ。\nたまには、見物するニャ。'),
    ['showMon', null],
    ['flag', C13D.pocket], ['sync'],
    ...S(NO, '実りの台は、この奥だ。\n先を、急ごう。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 3〜4 話し合い（塔の 上の 円い 部屋）→ ほしがりの 影（ボス）→ 5 へ ─────
function councilScene(first, act4Obj) {
  const K = TOP_POS13D.kings;
  const B = TOP_POS13D.boss;
  const kings = KING_KEYS.map((k, i) => ['actor', `kt_${k}`, { sprite: C13D_KINGS[k][1], x: K[i].x + 0.5, y: K[i].y + 0.5, dir: i < 2 ? 'down' : 'up' }]);
  return [
    ['bgm', null],
    ['look', TOP_POS13D.table.x + 1, TOP_POS13D.table.y + 1],
    ...(first ? [
      ...N('円い部屋。\n真ん中に、大きな、円い机がある。'),
      ['sfx', 'door'],
      ...N('階段の下から、\n王たちが、上ってきた。'),
      ...kings,
      ['bgm', C13D_TRACKS.council],
      ...S(KW, 'しるしの、おかげで、\n上の部屋まで、来られたわい。'),
      ...S(KF, 'さて、話し合いじゃ。\nわしの国は、実りを、分け合う。'),
      ...S(KL, 'わたしの国は、明かりを。\n夜を、みんなで、分け合います。'),
      ...S(KZ, 'わしの国は、風を。\n空の見回りも、魔女どのに、たのんだ。'),
      ...S(KW, 'そして、水の国は、水を。\n…四つの約束を、一つに、しよう。'),
      ...N('四人の王が、円い机に、\nそれぞれの、約束の紙を、置いた。'),
      ...S(SP, 'すごい…！\n四つの約束が、一つに、なった！'),
      ...S(KZ, '…それにしても、ふしぎじゃ。'),
      ...S(KZ, '魔女が、風を、ぬすみ始めたのは、\n五十年前じゃった。'),
      ...S(KF, 'わしの国の、泥棒騒ぎも、\n五十年前じゃ…。'),
      ...S(KL, '伯爵が、光を、うばったのも…\n五十年前、でしたわ。'),
      ...S(KW, '水の国の、大ひでりも、五十年前。\nだから、水を、ためこみ始めた。'),
      ...S(NO, '四つの国が、みんな、同じ年に…？'),
      ...S(KW, 'わしらが、ひとりじめを、始めたのは、\nみな、同じ年、だったのか…。'),
      ['bgm', null],
      ['sfx', 'rumble'], ['shake'],
      ...N('その時。\n湖の底から、ゴゴゴ…と、音がした。'),
      ...N('窓の外の、湖が、黒く、うずまき…\n何かが、上ってくる！'),
      ['actor', 'sh', { sprite: C13D_BOSS_ART.shadow, x: B.x + 1, y: B.y + 0.5, dir: 'down' }],
      ...S(SH, 'ほしい…ほしい…。'),
      ...S(SH, 'その、しるし…全部、ほしい…！'),
      ...S(SP, 'な、なに、あれ…！？'),
      ...S(NO, '影…！？\nしるしを、ねらっているのか！'),
      ...S(SH, '一つも、渡さない…。\n全部、わたしの、ものに…！'),
      ...S(KW, 'みな、下がれ！\n約束のしるしを、守るのじゃ！'),
      ...N('ほしがりの影が、現れた！'),
    ] : [
      ...kings,
      ['actor', 'sh', { sprite: C13D_BOSS_ART.shadow, x: B.x + 1, y: B.y + 0.5, dir: 'down' }],
      ...S(SH, 'ほしい…しるしが、ほしい…！'),
    ]),
    ['bgm', C13D_TRACKS.shadow],
    ...showMon(C13D_BOSS_MON.shadow),
    ['battle', C13D_BATTLE.shadow],
    ['showMon', null],
    ['bgm', null],
    ['remove', 'sh'],
    ...N('落ちた、しるしを、拾い上げた。\n…四つとも、ぶじだ。'),
    ...showMon(C13D_BOSS_MON.flee),
    ['sfx', 'wind'],
    ...S(SH, 'まだ…足りない…。\nもっと…もっと、ほしい…。'),
    ...N('窓の外。湖の上を、影が、\n南へ、すべっていく…！'),
    ['showMon', null],
    ...S(KZ, '南じゃ！\n湖の、南の岸の方へ！'),
    ...S(NO, '追いかけよう！'),
    ...KING_KEYS.map((k) => ['remove', `kt_${k}`]),
    ['flag', C13D.shadow], ['sync'],
    ['look'],
    ['fade', 'out'], ['teleport', LAKE, LAKE_POS13D.view.x + 0.5, LAKE_POS13D.view.y + 0.5, 'down'], ['fade', 'in'],
    ...valleySteps(act4Obj),
  ];
}

// ───── 5 からっぽの 谷（湖の 南の 岸）・四つの約束の腕輪・第2章 完 ─────
// 四つの約束の腕輪（B班の 品）: その 場に いる 家族 みんなと、パーティーの 家族の 仲間に 1つずつ（もう 持って いる 人には わたさない）
const braceletSteps = () => (ITEMS[C13D_BRACELET] ? [['call', async (run) => {
  const got = [];
  const give = (c) => { if (c && !ownsItem(c, C13D_BRACELET) && addItem(c, C13D_BRACELET, 1) !== false) got.push(c.name); };
  for (const m of run.everyone) give(m.char);
  for (const k of run.owner?.char?.partyKeys || []) if (String(k).startsWith('fam:')) give(run.world.data.characters[String(k).slice(4)]);
  run.world.markDirty?.();
  if (got.length) run.say(`${got.join('・')}は、${ITEMS[C13D_BRACELET].name}を、1つずつ、手に入れた！`);
}], ['sfx', 'item']] : []);
function valleySteps(act4Obj = C13D_OBJ.act4) {
  const V = LAKE_POS13D.view;
  return [
    ['bgm', null],
    ['look', V.x + 1, V.y + 2],
    ...N('湖の、南の岸。\n山の切れ目に、白い霧が、たちこめている。'),
    ...N('影は、霧の向こうへ、\nすうっと、消えていった…。'),
    ...KING_KEYS.map((k, i) => ['actor', `kv_${k}`, { sprite: C13D_KINGS[k][1], x: V.x - 2 + i * 1.5 + 0.5, y: V.y - 2 + 0.5, dir: 'down' }]),
    ...S(KW, 'あの向こうは…空っぽの谷じゃ。\n地図にも、のっておらん。'),
    ...S(KL, '五十年前…あの谷は、\n霧に、閉ざされたと、聞きます。'),
    ...S(KF, '谷が、閉ざされた年と…\nわしらが、ひとりじめを、始めた年。'),
    ...S(KZ, '…同じ年、じゃな。'),
    ...S(NO, '空っぽの谷に、何かが、ある…。'),
    ...S(SP, '霧が、晴れたら、\nきっと、行けるよね！'),
    ['bgm', C13D_TRACKS.council],
    ...S(KW, '旅の方。\nそなたたちに、わたしたい物がある。'),
    ...S(KF, '四つの国の、職人が、\n一緒に、作った、腕輪じゃ。'),
    ...braceletSteps(),
    ...S(KL, '水・実り・明かり・風。\n四つの国の、力が、こめてあります。'),
    ...S(KZ, '一人に、一つずつ。\n旅の、お守りに、してくれ。'),
    ['sfx', 'run'],
    ['actor', 'gv_m', { sprite: C13D_GANG_ART.boss, x: V.x + 3 + 0.5, y: V.y + 0.5, dir: 'left' }],
    ['actor', 'gv_k', { sprite: C13D_GANG_ART.mate, x: V.x + 4 + 0.5, y: V.y + 0.5, dir: 'left' }],
    ['actor', 'gv_n', { sprite: C13D_GANG_ART.cat, x: V.x + 3 + 0.5, y: V.y + 1 + 0.5, dir: 'left' }],
    ...S(MU, 'あたしたちも、見てたわよ！'),
    ...S(KO, 'あの影、悪いやつだぜ。\nおれたちでも、分かる。'),
    ...S(NY, '霧が、晴れたら、\n知らせに行くニャ！'),
    ...S(NO, '…ああ、たのむよ。'),
    ['remove', 'gv_m'], ['remove', 'gv_k'], ['remove', 'gv_n'],
    ...S(KW, '話し合いの約束は、守ろう。\n四つの国で、分け合うのじゃ。'),
    ...N('四人の王が、声をそろえた。\n「分け合う、約束を！」'),
    ...KING_KEYS.map((k) => ['remove', `kv_${k}`]),
    ['flag', C13D.act4], ['sync'],
    ['look'],
    ['bgm', C13D_TRACKS.end],
    ['chapter', C13D_TITLE.end, 'おめでとう！'],
    ...N('空っぽの谷。\n霧の向こうで、何が、待っているのか…。'),
    ['objective', act4Obj],
    ['bgm', 'resume'],
  ];
}

// ───── 人・しらべる 物 ─────
const KING_TALK = {
  water: [KW, 'わしらは、あとから、上の部屋へ行く。\n道を、たのんだぞ。', '影は、南の岸へ、消えた。\n追いかけてくれ！', '谷の霧が、晴れる日を、\n四つの国で、待とう。'],
  food: [KF, '塔の中は、腹が、へるぞ。\n気をつけてな！', '影め…しるしを、ねらうとは！', '腹が、へったら、ハーベスタへ。\nいつでも、ごちそうするぞ！'],
  light: [KL, '思い出の間は、どれも、きれいですよ。\nゆっくり、見ていってね。', '南の岸へ、急いで。\nわたしたちも、行きます。', '夜も、明かりも、みんなのもの。\n約束は、守りますわ。'],
  wind: [KZ, '塔の上は、風が、気持ちよいぞ。\n…上で、待っておる。', '湖の南へ、風が、ふいておる。\n影を、追うのじゃ！', '風は、谷へも、ふいておる。\nいつか、霧を、はらってくれよう。'],
};
const kingTalk = (k) => (x) => {
  const [who, before, chase, after] = KING_TALK[k];
  if (x.flag(C13D.act4)) return S(who, after);
  if (x.flag(C13D.shadow)) return S(who, chase);
  return S(who, before);
};
const GANG_TALK = {
  boss: (x) => S(MU, x.flag(C13D.act4) ? '霧が、晴れたら、知らせるわ。\n…分け合いの、しるしにね。' : 'しるしは、あきらめたわ。\n…王様の話し合い、見物よ。'),
  mate: (x) => S(KO, x.flag(C13D.act4) ? 'おれたちも、ちょっとだけ、\n分け合うのを、ためしてみるぜ。' : '島の、ごちそう、うまいぜ。\nハーベスタ王が、分けてくれた！'),
  cat: (x) => S(NY, x.flag(C13D.act4) ? '腕輪、いいニャ。\n…ちょっとだけ、うらやましいニャ。' : 'しるし…やっぱり、\nきれいだニャ…。'),
};
const mistTalk = (x) => N(x.flag(C13D.act4) ? '空っぽの谷の、白い霧だ。\n…いつか、晴れるのだろうか。' : '白い霧が、たちこめている。\n先へは、進めない。');
const towerOuterTalk = () => N('四つ角の塔だ。\n四つの国の、旗が、ゆれている。');
const tableTalk = (x) => N(x.flag(C13D.shadow) ? '四つの約束を書いた紙が、\n机の上に、ならんでいる。' : '大きな、円い机だ。\n四つの席が、ある。');
const windowTalk = () => N('窓から、湖が、見渡せる。\n南の山の先に、白い霧が、見える。');
const southGuardTalk = () => S('南の門の番兵', '南の門の先は、まんなかの湖。\n王様たちの、話し合いの島が、ある。');
// 水の 都の 王（前の 幕の 台本を つつむ）
function capitalKing(open, old, title) {
  return (x) => {
    if (!open || !x.flag(C13D_ACT0) || !allNeed(x)) return old ? old(x) : [];
    if (!x.flag(C13D.start)) return startScene(title);
    if (x.flag(C13D.act4)) return S(KW, '空っぽの谷…\n霧が晴れたら、知らせを、たのむ。');
    return S(KW, '都の南の門から、まんなかの湖へ。\n話し合いの島で、待っておるぞ。');
  };
}

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c13d-flags.js の PART4_C13D_OPEN）。false の 間は 3つの 国を クリアしても 始まらない
//   SCRIPTS0 … つつむ 前の 台本（水の 都の 王）
//   act4Obj … 第2章 クリアの あとの 目標（第140回 A班: 第3章が 開いて いれば 第3章の はじまり。data/story-c13.js の c13dAct4Objective）
export function c13dScripts(title, open, SCRIPTS0 = {}, act4Obj = C13D_OBJ.act4) {
  const going = (x) => open && x.flag(C13D_ACT0) && allNeed(x);
  const out = {
    c12c_king: capitalKing(open, SCRIPTS0.c12c_king, title),
    c13d_start_event: (x) => (going(x) && !x.flag(C13D.start) ? startScene(title) : []),
    c13d_south_guard: southGuardTalk,
    c13d_island_event: (x) => (open && x.flag(C13D.start) && !x.flag(C13D.island) ? islandScene() : []),
    ...Object.fromEntries(KING_KEYS.map((k) => [`c13d_king_${k}`, kingTalk(k)])),
    ...Object.fromEntries(['boss', 'mate', 'cat'].map((k) => [`c13d_gang_${k}`, GANG_TALK[k]])),
    c13d_mist: mistTalk,
    c13d_tower_outer: towerOuterTalk,
    ...Object.fromEntries(KING_KEYS.map((k) => [`c13d_ped_${k}`, pedSteps(k)])),
    ...Object.fromEntries(KING_KEYS.map((k) => [`c13d_deco_${k}`, DECO_TALK[k]])),
    c13d_stair: stairTalk,
    c13d_door: doorTalk,
    c13d_table: tableTalk,
    c13d_window: windowTalk,
    c13d_pocket_event: (x) => (x.flag(C13D.island) && !x.flag(C13D.pocket) ? pocketScene(!seenTalk(x, 'pocket')) : []),
    c13d_council_event: (x) => (x.flag(C13D.pocket) && !x.flag(C13D.shadow) ? councilScene(!seenTalk(x, 'shadow'), act4Obj) : []),
    c13d_valley_event: (x) => (x.flag(C13D.shadow) && !x.flag(C13D.act4) ? valleySteps(act4Obj) : []),
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const k of ['c13d_pocket_event', 'c13d_council_event']) {
    const f = out[k], key = k.includes('pocket') ? 'pocket' : 'shadow';
    out[k] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
const SEEN_KEY = { pocket: '__c13dPocketSeen', shadow: '__c13dShadowSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── 目標の 行き先（quest-targets.js。data/story-c13.js が まぜる）─────
const at = (map, p) => ({ map, x: p.x, y: p.y, ...(p.unless ? { unless: p.unless } : {}) });
const TP = TOWER_POS13D, L = LAKE_POS13D, KS = CAPITAL_POS12C.kingScene;
const [T1, T2, T3] = [C13D_MAP.tower1, C13D_MAP.tower2, C13D_MAP.tower3];
// しるしを もう のせた 台には 出さない（第135回 F3）
const ped = (n, i = 0) => ({ x: TP[n].ped[i][1], y: TP[n].ped[i][2], unless: C13D_MARK[TP[n].ped[i][0]] });
export const CH13D_OBJECTIVE_TARGETS = {
  [C13D_OBJ.go]: [at(C13D_CAPITAL, { x: KS.x + 2, y: KS.y }), { npc: 'c12c_king' }],
  [C13D_OBJ.start]: [at(C13D_CAPITAL, CAPITAL_SOUTH13D[0]), at(LAKE, L.boatN[0]), at(LAKE, L.scene)],
  [C13D_OBJ.island]: [at(LAKE, L.door[0]), at(T1, ped(0)), at(T1, TP[0].up[0]), at(T2, { x: TP[1].scene.x, y: TP[1].scene.y + 5 })],
  [C13D_OBJ.pocket]: [at(T2, ped(1)), at(T2, TP[1].up[0]), at(T3, ped(2)), at(T3, ped(2, 1)), at(T3, TP[2].up[0]),
    at(C13D_MAP.top, { x: TOP_POS13D.scene.x + 6, y: TOP_POS13D.scene.y })],
  [C13D_OBJ.shadow]: [at(LAKE, L.view)],
  [C13D_OBJ.act4]: [at(LAKE, L.mist[1])],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH13D_OBJECTIVE_TALK = {
  [C13D_OBJ.go]: T4('水の都の、ミズハ王に、話を聞きに行こう。', '水の都に、もどろうぜ！　何か、あるらしい！',
    'ミズハ王が、待っているそうですよ。', 'みずのみやこへ、いこう！'),
  [C13D_OBJ.start]: T4('都の南の門から、湖へ。さん橋の船で、島へ渡ろう。', '王様、四人そろうのか！　急ごうぜ！',
    '湖の岸の、さん橋に、船があるそうですよ。', 'ふねに、のって、しまへ！'),
  [C13D_OBJ.island]: T4('思い出の間の台に、しるしを、乗せていこう。', 'しるしで、道を開けるんだな！　行くぜ！',
    'しるしの形の、くぼみを、探しましょう。', 'しるし、のせよう！'),
  [C13D_OBJ.pocket]: T4('残りの台にも、しるしを。てっぺんの部屋へ。', 'てっぺんまで、一気に行こうぜ！',
    '王様たちも、あとから、来てくれますよ。', 'うえの、へやへ、いこう！'),
  [C13D_OBJ.shadow]: T4('影は、湖の南へ。南の岸へ、急ごう。', 'あの影、追いかけるぜ！',
    '南の岸の、白い霧の、方ですね。', 'かげ、おいかけよう！'),
  [C13D_OBJ.act4]: T4('空っぽの谷…霧が、晴れるのを待とう。', '霧が晴れたら、乗り込もうぜ！',
    '四つの国は、きっと、分け合えますね。', 'たにの、むこう、なにが、あるの？'),
};

// ───── すすみぐあい（progress.js。story-c13.js が 3つの 国の 目標の あとに 足す）─────
export const CH13D_PROGRESS = ['start', 'island', 'pocket', 'shadow', 'act4'].map((k) => [C13D[k], C13D_OBJ[k]]);
export const CH13D_GO_TARGETS = CH13D_OBJECTIVE_TARGETS[C13D_OBJ.go];

// ───── story-c13.js の applyCh13 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C13D_OPEN）
const WRAPPED = ['c12c_king'];
const OLD = new WeakMap();
export function applyCh13d(SCRIPTS, STORY_SCRIPTS, { title = c13dTitleSteps, open = false, act4Obj = C13D_OBJ.act4 } = {}) {
  // 前の 台本を つつむ（2回 まぜても、もとの 台本を 1回だけ つつむ）
  if (!OLD.has(SCRIPTS)) OLD.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c13dScripts(title, open, OLD.get(SCRIPTS), act4Obj));
  for (const id of CH13D_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   中ボス … 2階の ろうかの 場面の マス / ボス … 塔の 上の 円い 部屋の 場面の マス
mergeBossHints({}, {
  retry: { [C13D_BATTLE.pocket]: 'c13d_pocket_event', [C13D_BATTLE.shadow]: 'c13d_council_event' },
  who: { [C13D_BATTLE.pocket]: NO, [C13D_BATTLE.shadow]: NO },
});
