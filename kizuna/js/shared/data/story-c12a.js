// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第1幕「流れついた手紙」（第120回 A班: 世界と 物語）の だいほん
// （data/story-c12.js の applyCh12 で まぜる。applyCh12a）
// ※ ネタバレ注意（docs/plan-part4.md の 6）
// 0 雲が ひらく（星見の丘・星の橋。c12a_start）→ 1 びんの 手紙（カモメ港の 港長ガモン。c12a_letter）→ 2 船大工の オルカじいさん（港の 東の 工房。c12a_orca）
//   → 3 材料 3つ（すきな じゅん。森の 大木 c12a_wood・砂の 船の いかり c12a_anchor・星の 帆 c12a_sail → そろうと c12a_parts）
//   → 4 船出の 日（船に 名前を つける・ボス ポケット団と 大ダコ。c12a_octo）→ 5 海の 向こうへ（c12_act1）
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c12a-flags.js の C12A_TRACKS）
// ※ story.js・story-c9*.js〜story-c12.js を import しない（story-c12.js から 読まれる。題の 画面と 幕が 開いて いるかは applyCh12a の 引数で もらう）
// ※ 守る こと（6-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品の 名前（ロケット団・ムサシ・コジロウ・ニャース など）を 使わない。名のりは もじり（同じ 文を 写さない）
//   ・新しい なぞの しくみは 入れない（船は 第2幕から）。せりふは 1行 32字・2行 まで
import { C12A, C12A_PARTS, C12A_POCKET, C12A_ACT0, C12A_TRACKS, C12A_SHOP_OPEN } from '../maps/c12a-flags.js?v=dcb34be5ca93';
import {
  C12A_MAP, C12A_MARK, C12A_COTTON, C12A_BATTLE, C12A_BOSS_MON, C12A_GANG, C12A_GANG_NAMES, C12A_ORCA_NAME, C12A_GAMON_NAME, C12A_ELDER_NAME,
  C12A_SEA, C12A_HILL, C12A_CITY, SHIP_NAME_DEFAULT, SHIP_NAME_MAX, SHIP_NAME_KEY,
} from '../maps/c12a-names.js?v=dcb34be5ca93';
import { HOUSE_POS, SEA_POS12A, FOREST_POS, WRECK_POS, ISLE_POS, CITY_POS12A, HILL_POS12A, WOODS_POS12A, DESERT_POS12A } from '../maps/c12a-rows.js?v=dcb34be5ca93';
import { SPICA_NAME } from '../maps/c9a-flags.js?v=dcb34be5ca93';
import { C11D_QUEEN_TITLE } from '../maps/c11d-flags.js?v=dcb34be5ca93';
import { MONSTERS } from './monsters.js?v=dcb34be5ca93';
import { mergeBossHints } from './boss-hints.js?v=dcb34be5ca93';
import { SHOPS } from './shops.js?v=dcb34be5ca93';
import { C12A_KAMOME_ADD, C12A_CRATER_ADD } from './items-c12a.js?v=dcb34be5ca93';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const GA = C12A_GAMON_NAME;
const OR = C12A_ORCA_NAME;
const EL = C12A_ELDER_NAME;
const MU = C12A_GANG_NAMES.boss, KO = C12A_GANG_NAMES.mate, NY = C12A_GANG_NAMES.cat;
const QN = C11D_QUEEN_TITLE;
const W1 = '機織りのシルク', W2 = '機織りのツムギ';
const SPICA = 'c9a_spica';
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const { wood: WOOD, anchor: ANCHOR, sail: SAIL } = C12A_PARTS;
const PARTS = [WOOD, ANCHOR, SAIL];

// ───── 船の 名前（セーブは キャラの shipName だけ。8文字 まで。入れなければ「きずな号」）─────
// 文字の きまり: 前と うしろの 空白・改行・見えない 文字・{ } は 取る（{name} の 入れかえに ならない ように）。8文字を こえたら 切る
const BAD_CHARS = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff{}<>]', 'g');
export function cleanShipName(v) {
  const s = String(v ?? '').replace(BAD_CHARS, '').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, SHIP_NAME_MAX).join('').trim();
}
export const shipNameOf = (c) => (c && typeof c[SHIP_NAME_KEY] === 'string' && c[SHIP_NAME_KEY]) || SHIP_NAME_DEFAULT;

// ───── 目標の 文（ネタバレしない。場所と しくみだけ）─────
// start … data/story-c12.js の C12_OBJ.start と 同じ 文（Z班。テストで 見る）
export const C12A_START_OBJ = 'カモメ港へ行こう（流れついた手紙が届いた）';
const PART_WORDS = { [WOOD]: '森の大木', [ANCHOR]: '砂の船のいかり', [SAIL]: '星の帆' };
const partsObj = (left) => `船の材料を集めよう（${left.map((f) => PART_WORDS[f]).join('・')}）`;
// のこりの 材料の 組（7とおり。どの じゅんでも その 時の のこりが 出る）
const LEFT_SETS = [[WOOD, ANCHOR, SAIL], [ANCHOR, SAIL], [WOOD, SAIL], [WOOD, ANCHOR], [SAIL], [ANCHOR], [WOOD]];
export const C12A_OBJ = {
  start: C12A_START_OBJ,
  letter: '港の東の工房で、船大工のオルカじいさんに会おう',
  ...Object.fromEntries(LEFT_SETS.map((L) => [`left_${L.join('_')}`, partsObj(L)])),
  parts: '材料がそろった！　カモメ港の工房へもどろう',
  end: 'カモメ港の工房のさん橋へもどろう',
  act1: '船で、大うずの帯へ向かおう（続きはアップデートで！）',
};
export const partsObjective = (has) => C12A_OBJ[`left_${PARTS.filter((f) => !has(f)).join('_')}`] || C12A_OBJ.parts;
export function objective12a(has) {
  if (has(C12A.act1)) return C12A_OBJ.act1;
  if (has(C12A.octo)) return C12A_OBJ.end;
  if (has(C12A.parts)) return C12A_OBJ.parts;
  if (has(C12A.orca)) return partsObjective(has);
  if (has(C12A.letter)) return C12A_OBJ.letter;
  return C12A_OBJ.start;
}
export const C12A_OBJ_ALL = Object.values(C12A_OBJ).filter((t, i, a) => a.indexOf(t) === i);
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective12a((f) => !!run.owner.char.flags?.[f])]]); }];
// 材料を 1つ 手に 入れた（3つ そろうと c12a_parts。家族が 分かれて いても フラグは リーダー）
const partStep = (f) => ['call', async (run) => {
  const fl = run.owner.char.flags;
  await run.runSteps([['flag', f]]);
  const n = PARTS.filter((k) => fl[k]).length;
  if (n >= 3 && !fl[C12A.parts]) {
    await run.runSteps([['flag', C12A.parts], ['sync'], ['sfx', 'key'], ...N('これで、船の材料が、3つ、そろった！'), objStep()]);
  } else {
    await run.runSteps([['sync'], ...N(`船の材料、${n}つめ！　（あと${3 - n}つ）`), objStep()]);
  }
}];
// 名前を 入れた 文（台本の 文の 中の「船」の 名前は その 時に 作る）
const withShip = (fn) => ['call', async (run) => { await run.runSteps(fn(shipNameOf(run.owner.char))); }];
// その 人が この 回の あそびで、長老・ポケット団の 話を もう 見たか（キャラに 見えない しるし。セーブしない。2回めからは 話を 短く）
const SEEN_KEY = { elder: '__c12aElderSeen', pocket: '__c12aPocketSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// パーティー全員で 見る イベント
export const CH12A_STORY_SCRIPTS = ['c12a_start_event', 'c12a_letter_event', 'c12a_orca_event', 'c12a_elder_event', 'c12a_pocket_event', 'c12a_launch_event', 'c12a_end_event'];

// ───── 0 雲が ひらく（星見の丘・星の橋）─────
function startScene(title) {
  const B = HILL_POS12A.bridge, L = HILL_POS12A.look;
  return [
    ['bgm', null],
    ...N('星見の丘。\n星の橋の上から、声がする。'),
    ['guestHide', true],
    ['actor', 'spica_0', { sprite: SPICA, x: B.x + 0.5, y: B.y - 0.5, dir: 'down' }],
    ...S(SP, '…みんな！　こっち！\n早く、早く！'),
    ['move', 'spica_0', [[B.x + 0.5, B.y - 3]]],
    ['look', L.x, L.y],
    ...S(SP, '見て。\n海の、ずっと、向こう。'),
    ['bgm', C12A_TRACKS.open],
    ...N('いつも、厚い雲の、かべで、\n見えなかった、海の向こう。'),
    ['sfx', 'sparkle'],
    ...N('その雲が…\nゆっくりと、開いていく。'),
    ['flash'],
    ['actor', 'land_0', { sprite: 'c12a_land', x: L.x + 0.5, y: L.y, dir: 'down' }],
    ...N('雲の向こうに、見えたのは…\nどこまでも続く、大きな、大きな陸。'),
    ...S(NO, '…大陸、だ。\nあんなに大きな陸が、あったのか。'),
    ...S(SP, '空の上からも、見えなかった。\nずっと、雲の下に、いたんだね。'),
    ['flag', C12A.start], ['sync'],
    ...title(),
    ['remove', 'land_0'],
    ['look', B.x + 0.5, B.y + 1],
    ['sfx', 'wing'],
    ...N('そこへ、カモメが一羽、\n手紙を加えて、まい下りてきた。'),
    ...S(NO, 'カモメ港の、港長からだ。\n「海から、不思議な手紙が、流れついた」'),
    ...S(NO, '「すぐに、港へ、来てほしい」…か。'),
    ...S(SP, 'わたしも、行く。\n橋の番人だけど…ついていく。'),
    ['remove', 'spica_0'], ['guestHide', false],
    ['look'],
    ['objective', C12A_OBJ.start],
    ['bgm', 'resume'],
  ];
}

// ───── 1 びんの 手紙（カモメ港の 港長の 家の 前）─────
function letterScene(x, title) {
  return [
    ['bgm', null],
    // 星見の丘に よらずに 港へ 来た 人も、題の 画面を 見る
    ...(x.flag(C12A.start) ? [] : [
      ...N('ふと、南の空を見ると…\n遠くの雲が、晴れていた。'),
      ['flag', C12A.start], ['sync'],
      ...title(),
    ]),
    ...S(GA, 'おお、来てくれたか！\n待っておったよ。'),
    ...S(GA, '今朝、浜に、これが、\n流れついておったのじゃ。'),
    ['sfx', 'key'],
    ...N('ガラスの、びん。\n中に、丸めた紙が、入っている。'),
    ['bgm', C12A_TRACKS.letter],
    ...N('紙を広げると、小さな子の字で、\nこう書いてあった。'),
    ...N('「四つの国が、けんかをやめられない。\nだれか、助けて」'),
    ...N('最後に、小さく、\n「水の国より」と、ある。'),
    ...S(GA, '水の国…？\n聞いたことも、ない国じゃ。'),
    ...S(NO, '星見の丘から見えた、\nあの大陸の、国かもしれない。'),
    ...S(GA, 'なんと！　雲の向こうに、陸が？'),
    ...S(GA, '…じゃが、あの海の先には、\n「大うずの帯」が、あるのじゃ。'),
    ...S(GA, '海の上に、大きなうずが、\nずらりと、ならんでおる。'),
    ...S(GA, 'マリナの定期船でも、\nあの帯は、越えられん。'),
    ...S(SP, '…でも、この子。\n助けてって、言ってる。'),
    ...S(GA, 'うむ…。\n一人だけ、心当たりが、ある。'),
    ...S(GA, '昔、大うずを、越えたことが\nあるという、船大工じゃ。'),
    ...S(GA, '港の東の外れに、\n新しい工房を、構えおった。'),
    ...S(GA, `${OR}、という。\n…ちと、気むずかしいがの。`),
    ['flag', C12A.letter], ['sync'],
    ['look', SEA_POS12A.hut.x + 0.5, SEA_POS12A.hut.y],
    ...N('港の東に、新しいさん橋と、\n小さな工房が、見える。'),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 2 船大工の オルカじいさん（工房の 中）─────
function orcaScene() {
  return [
    ['bgm', null],
    ...N('木の、においのする、工房。\n白いひげのじいさんが、木をけずっている。'),
    ...S(OR, '…なんだ、おめえら。\n売り物の船なら、ねえぞ。'),
    ...S(NO, '港長のガモンさんに、聞いて来た。\n大うずの帯を、越えたいんだ。'),
    ...N('じいさんの手が、止まった。'),
    ...S(OR, '……大うず、だと？'),
    ['bgm', C12A_TRACKS.letter],
    ...S(OR, 'わしは、若いころ、\nあの帯を、一度だけ、越えた。'),
    ...S(OR, '帰りは、船も、わしも、\n…ぼろぼろだったがな。'),
    ...N('びんの手紙を、見せた。'),
    ...S(OR, '…子どもの、字だな。'),
    ['wait', 700],
    ...S(OR, '…ふん。\n子どもに、助けてと言われちゃあな。'),
    ...S(OR, 'いいだろう。\nうずに負けねえ船を、作ってやる。'),
    ...S(OR, 'ただし、材料が、3つ、いる。'),
    ...S(OR, '1つ。船の背骨の、竜骨。\nミドリナの森の奥の、古い大木だ。'),
    ...S(OR, '2つ。流されねえ、いかりと、鉄のくぎ。\nサファラの砂漠に、うもれた船がある。'),
    ...S(OR, '3つ。風をのがさねえ、帆。\n月の都の機織りなら、おれるかもしれねえ。'),
    ...S(SP, '月の都…！\n星の橋で、行けるよ。'),
    ...S(OR, 'どれからでも、いい。\n手分けして、集めても、かまわねえ。'),
    ...S(OR, '1つ持ってくるたびに、\n表の船台で、船を組んでいく。'),
    ...S(NO, '森は、ささやきの森の北のはし。\n砂漠は、王都サファラの東、だな。'),
    ['flag', C12A.orca], ['sync'],
    objStep(),
    ['bgm', 'resume'],
  ];
}
// 工房の じいさん（場面 2 の あと。材料の 話・ヒント）
function orcaTalk(x) {
  const left = PARTS.filter((f) => !x.flag(f));
  if (x.flag(C12A.act1)) return S(OR, '「{ship}」は、いつでも、出せるぞ。\n…大うずは、あまく見るなよ。');
  if (left.length === 3) return S(OR, '森の大木・砂の船のいかり・星の帆。\n3つ、そろえて来い。');
  const tips = {
    [WOOD]: '森の大木は、ささやきの森の北のはしの、\nもっと、おくだ。',
    [ANCHOR]: 'いかりは、王都サファラの東の、\n砂に、うもれた船の中だ。',
    [SAIL]: '帆は、月の都の機織りに、\nたのんでみな。',
  };
  return [...S(OR, `あと、${left.length}つだ。`), ...S(OR, tips[left[0]])];
}

// ───── 3a 森の 長老（ちから くらべ）─────
function elderScene(first) {
  const E = FOREST_POS.elder;
  return [
    ['bgm', null],
    ['look', E.x + 0.5, E.y - 1],
    markTalk('elder'),
    ...(first ? [
      ...N('森の奥の、開けた所。\n古い大木が、横たわっている。'),
      ...N('そのそばに…\n大きな角の、白いしかが、立っていた。'),
      ...S(EL, '…人の子か。\nこの森に、何の用だ。'),
      ...S(NO, '船を、作りたいんだ。\nこの大木を、ゆずってほしい。'),
      ...S(EL, 'この木は、森で一番、古い木。\nこの前の嵐で、横になった。'),
      ...S(EL, '森のみんなの、じいさまのような木だ。\nただでは、渡せぬ。'),
      ...S(EL, '…力を、見せよ。\nわしと、力比べだ。'),
      ...S(SP, '…けんか、するの？'),
      ...S(EL, 'ちがう。力比べだ。\nおたがい、傷つけは、せぬ。'),
    ] : [
      ...S(EL, '…もう一度、来たか。\nよい。力比べだ。'),
    ]),
    ...showMon(C12A_BOSS_MON.elder),
    ['bgm', C12A_TRACKS.forest],
    ['battle', C12A_BATTLE.elder],
    ['showMon', null],
    ['bgm', null],
    ...N('長老は、角を、そっと下ろした。'),
    ...S(EL, '…よい力だ。\nだれかを、助けたい力だな。'),
    ...S(EL, '持って行け。\nこの木も、海を見たがっていた。'),
    ['sfx', 'sparkle'],
    ...N('森の動物たちが、集まってきて…\n大木を、森の外まで、運んでくれた！'),
    ...N('竜骨の大木を、手に入れた！'),
    partStep(WOOD),
    ['look'],
    ['bgm', 'resume'],
  ];
}
const elderTalk = (x) => {
  if (x.flag(WOOD)) return S(EL, 'あの木は、よい船に、なるだろう。\n…森からも、海が見たいものだ。');
  if (x.flag(C12A.orca)) return S(EL, '大木が、ほしいか。\n…広場の入り口へ、来るがよい。');
  return S(EL, '…人の子か。\nこの森は、静かで、よいだろう。');
};

// ───── 3b 砂に うもれた 船（たる・ポケット団）─────
const barrelSteps = (mark) => (x) => (x.flag(mark) ? [] : [
  ...N('おもい、たるが、道を、ふさいでいる。'),
  ['choice', 'たるを、おしてみる？', ['おす', 'やめておく'], [[
    ['sfx', 'rumble'],
    ...N('うーん…！　えいっ！'),
    ['flag', mark], ['sync'],
    ...N('たるが、ごろりと、転がった！\n先へ、進めそうだ。'),
  ], []]],
]);
const gangIn = (pre, P, dy = 0, dir = 'right') => [
  ['actor', `${pre}m`, { sprite: 'c12a_musa', x: P.x - 1 + 0.5, y: P.y + dy, dir }],
  ['actor', `${pre}k`, { sprite: 'c12a_koji', x: P.x + 1 + 0.5, y: P.y + dy, dir }],
  ['actor', `${pre}n`, { sprite: 'c12a_nyanji', x: P.x + 0.5, y: P.y + 0.6 + dy, dir }],
];
const gangOut = (pre) => [['remove', `${pre}m`], ['remove', `${pre}k`], ['remove', `${pre}n`]];
function pocketScene(first) {
  const A = WRECK_POS[3].anchor, G = { x: A.x + 2, y: A.y + 2 };
  return [
    ['bgm', null],
    ['look', A.x + 2, A.y],
    markTalk('pocket'),
    ...(first ? [
      ...N('船の、一番下。\n大きないかりと、くぎの箱が、ある。'),
      ...S(NO, 'あった。\nこれを、持って帰れば…。'),
      ...N('「ちょーっと、待ったー！」'),
    ] : [...N('「また、来たわね！」')]),
    ...gangIn('g_', G),
    ['bgm', C12A_TRACKS.pocket],
    ...(first ? [
      ...S(MU, '海が、よんでる！'),
      ...S(KO, 'お宝が、光ってる！'),
      ...S(NY, 'ぜーんぶ、ポケットに、\nいただくニャ！'),
      ...S(MU, `${C12A_GANG}の、${MU}！`),
      ...S(KO, '同じく、コージ！'),
      ...S(NY, 'しゃべるねこの、ニャンジだニャ！'),
      ...S(C12A_GANG, '3人そろって、ポケット団！\n…決まったぁ！'),
      ...S(NO, '…なんなんだ、こいつら。'),
      ...S(MU, 'そのいかりは、あたしたちが、\n先に、目をつけたのよ！'),
      ...S(KO, '大昔の船の、いかりだぞ。\n売れば、お宝に、なるにちがいない！'),
      ...S(NY, 'じゃまするなら、\nやっつけちゃうニャ！'),
    ] : [
      ...S(MU, '今度こそ、いかりは、\nあたしたちの物よ！'),
      ...S(NY, 'まけないニャ！'),
    ]),
    ...gangOut('g_'),
    ...showMon(C12A_BOSS_MON.pocket),
    ['battle', C12A_BATTLE.pocket],
    ['showMon', null],
    ['bgm', null],
    ...gangIn('h_', G),
    ...N('ポケット団は、目を、回している。'),
    ...S(MU, 'お、おぼえてなさーい！'),
    ...S(KO, '次こそは、絶対、\nお宝を、ポケットに…！'),
    ...S(NY, 'それまで、元気でニャー！'),
    ['sfx', 'run'],
    ['move', 'h_m', [[G.x, G.y + 3], [G.x + 14, G.y + 3]]],
    ...gangOut('h_'),
    ['flag', C12A_POCKET],
    ...S(NO, '…変なのに、目を、つけられたな。'),
    ['sfx', 'key'],
    ...N('大きないかりと、鉄のくぎを、手に入れた！'),
    partStep(ANCHOR),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 3c 星の 帆（月の都の 機織り・月の わたの 島）─────
const cottonN = (x) => C12A_COTTON.filter((f) => x.flag(f)).length;
function weaverTalk(x) {
  if (x.flag(SAIL)) return S(W1, '星の帆は、ちゃんと、\n風を、つかまえているかしら。');
  if (!x.flag(C12A.orca)) return S(W1, 'カタン、コトン…。\n星の糸で、布を、おっています。');
  if (!x.flag(C12A_MARK.weave)) {
    return [
      ...S(W1, 'まあ、下の世界の方たち。\nランプの日は、ありがとう。'),
      ...S(NO, '船の帆を、おってほしいんだ。\n大うずにも、負けない帆を。'),
      ...S(W2, '星の糸でおった布なら、\nどんな風も、のがしませんわ。'),
      ...S(W1, 'でも、星の糸の、もとが、足りないの。\n「月のわた」が、いるのです。'),
      ...S(W2, '都の西の小舟で、\n月のわたの島へ、行けますわ。'),
      ...S(W1, 'わたを、3つ、つんできて。\nその間に、糸車を、用意しておくわ。'),
      ['flag', C12A_MARK.weave], ['sync'],
      ['sfx', 'door'],
      ...N('都の西のかべの、そばに、\n小さな月の小舟が、やって来た。'),
    ];
  }
  const n = cottonN(x);
  if (n < 3) return S(W2, `月のわたは、あと、${3 - n}つ。\n都の西の小舟から、島へ行けますわ。`);
  const Q = { x: CITY_POS12A.loom.x + 3, y: CITY_POS12A.loom.y };
  return [
    ...S(W1, 'まあ、こんなに、ふわふわ！'),
    ['bgm', null],
    ['sfx', 'spell'],
    ...N('2人は、星の糸を、つむいで…\nカタン、コトン…と、帆をおりはじめた。'),
    ['wait', 1200],
    ['sfx', 'sparkle'], ['flash'],
    ...N('やがて、星のように光る、\n大きな帆が、おりあがった！'),
    ['actor', 'queen_s', { sprite: 'c11d_queen', x: Q.x + 0.5, y: Q.y - 2, dir: 'left' }],
    ['move', 'queen_s', [[Q.x + 0.5, Q.y]]],
    ...S(QN, '……海の向こうへ、\n行くのですね。'),
    ...S(QN, 'あなたたちの光なら、\nきっと、届きます。'),
    ['remove', 'queen_s'],
    ...C12A_COTTON.map((f) => ['unflag', f]),
    ...N('星の帆を、手に入れた！'),
    partStep(SAIL),
    ['bgm', 'resume'],
  ];
}
const cottonPick = (i) => (x) => {
  const f = C12A_COTTON[i];
  if (x.flag(f) || x.flag(SAIL) || !x.flag(C12A_MARK.weave)) return [];
  const n = cottonN(x) + 1;
  return [
    ['sfx', 'item'],
    ...N('ふわふわの、月のわただ。\nそっと、つみとった。'),
    ['flag', f], ['sync'],
    ...(n >= 3 ? N('月のわたが、3つ、そろった！\n月の都の、機織りの所へ、もどろう。') : N(`月のわた、${n}つめ。（あと${3 - n}つ）`)),
  ];
};

// ───── 4 船出の 日（船に 名前を つける → 進水式 → ポケット団と 大ダコ）・5 海の 向こうへ ─────
// 名前を つける（もう ある 時は 聞かない。あとで 変えられない）
const nameStep = () => ['call', async (run) => {
  const c = run.owner.char;
  if (typeof c[SHIP_NAME_KEY] === 'string' && c[SHIP_NAME_KEY]) return;
  for (let k = 0; k < 6 && !run.aborted; k++) {
    await run.runSteps([['askText', `船の名前（${SHIP_NAME_MAX}文字まで）`, { max: SHIP_NAME_MAX, placeholder: SHIP_NAME_DEFAULT }]]);
    if (run.aborted) return;
    const name = cleanShipName(run.lastText) || SHIP_NAME_DEFAULT;
    let ok = false;
    await run.runSteps([['choice', `「${name}」で、いいか？\n（後で、変えられないよ）`, ['これにする', '考えなおす'], [[['call', async () => { ok = true; }]], []]]]);
    if (ok) { c[SHIP_NAME_KEY] = name; break; }
  }
  if (!run.aborted && !c[SHIP_NAME_KEY]) c[SHIP_NAME_KEY] = SHIP_NAME_DEFAULT;
  run.world.markDirty?.();
}];
const octoIn = (pre, P) => [
  ['actor', `${pre}o`, { sprite: 'c12a_octo', x: P.x + 0.5, y: P.y, dir: 'left' }],
  ...gangIn(pre, { x: P.x, y: P.y - 2.2 }, 0, 'left'),
];
const octoOut = (pre) => [['remove', `${pre}o`], ...gangOut(pre)];
function launchScene(first, act1Obj = C12A_OBJ.act1) {
  const P = SEA_POS12A, O = { x: P.ship.x + 4, y: P.ship.y + 0.5 };
  return [
    ['bgm', null],
    ['fade', 'out'],
    ['teleport', C12A_SEA, P.stand.x + 0.5, P.stand.y + 0.5, 'down'],
    ['fade', 'in'],
    ['look', P.ship.x + 0.5, P.ship.y - 1],
    ...(first ? [
      ...N('船台に、船が、できあがっていた！'),
      ...S(OR, '竜骨は、森のじいさまの木。\nいかりと、くぎは、大昔の船の物。'),
      ...S(OR, '帆は、月の都の、星の糸。\n…どこにもねえ、船だ。'),
      ...S(OR, 'さあ、おめえらが、\n名前を、つけてやんな。'),
      ...S(OR, 'ただし、一度つけたら、\nもう、変えられねえぞ。'),
      nameStep(),
      withShip((nm) => S(OR, `「${nm}」か。\n…いい名だ。`)),
      ['bgm', C12A_TRACKS.letter],
      ['actor', 'gamon_l', { sprite: 'harbor_master', x: P.stand.x - 2 + 0.5, y: P.stand.y + 0.5, dir: 'down' }],
      ...N('港の人たちが、集まってきた。\n進水式の、始まりだ！'),
      ...S(GA, 'いよいよじゃな！'),
      ['shake'],
      ...N('船が、ゆっくりと、\n海へ、すべりだした…その時！'),
      ['bgm', null],
    ] : [
      ...N('進水式の、やり直しだ。'),
      ['actor', 'gamon_l', { sprite: 'harbor_master', x: P.stand.x - 2 + 0.5, y: P.stand.y + 0.5, dir: 'down' }],
    ]),
    ['sfx', 'rumble'], ['shake'],
    ...N('ざっぱーん！\n海から、大きな足が、何本も、伸びてきた！'),
    ...octoIn('o_', O),
    ['bgm', C12A_TRACKS.pocket],
    ...(first ? [
      ...S(MU, 'その船、ポケット団が、\nいただくわよ！'),
      ...S(KO, 'うずを越える船なら、\nお宝探しに、ぴったりだ！'),
      ...S(NY, 'ペットの大ダコちゃん、\nやっちゃうニャ！'),
      ...S(OR, 'こ、こら！\nわしの船に、さわるんじゃねえ！'),
      ...S(NO, '足を、先に、なんとかしないと…！'),
    ] : [
      ...S(MU, '今度こそ、その船は、\nいただくわよ！'),
      ...S(NO, '足から、なんとかするぞ！'),
    ]),
    ['remove', 'gamon_l'],
    ...octoOut('o_'),
    ...showMon(C12A_BOSS_MON.octo),
    ['bgm', C12A_TRACKS.octo],
    ['battle', C12A_BATTLE.octo],
    ['showMon', null],
    ['bgm', null],
    ...octoIn('p_', O),
    ...N('大ダコは、目を回して、\n足を、だらりと、たらした。'),
    ...S(MU, 'うそでしょー！'),
    ...S(KO, '大ダコまで、やられるなんて…！'),
    ...S(NY, 'おぼえてろニャー！'),
    ['sfx', 'run'],
    ['move', 'p_o', [[O.x + 8, O.y]]],
    ...octoOut('p_'),
    ...N('大ダコは、ポケット団を、頭に乗せて、\n海の向こうへ、にげていった。'),
    ['flag', C12A.octo], ['sync'],
    ...endScene(act1Obj),
  ];
}
// 5 海の 向こうへ（とちゅうで 回線が 切れても、さん橋の マスで つづきから）
//   act1Obj … さいごの 目標（第2幕が 開くと「続きは…」の ない 文。data/story-c12.js）
function endScene(act1Obj = C12A_OBJ.act1) {
  const F = SEA_POS12A.float;
  return [
    ['look', F.x + 0.5, F.y - 1],
    ['bgm', C12A_TRACKS.launch],
    withShip((nm) => N(`「${nm}」は、ぷかりと、\n海に、うかんだ。`)),
    ...S(GA, 'みごとな船じゃ！'),
    ...S(OR, '……。'),
    ...S(OR, '…さっきのタコ。\nただのタコじゃ、ねえな。'),
    ...S(OR, 'うずの帯は、ただのうずじゃねえ。\n…だれかが、まわしてやがる。'),
    ['bgm', null],
    ['look', F.x + 10, F.y - 6],
    ['sfx', 'spell'], ['flash'],
    ...N('遠くの海で…\nうずが、ぼうっと、光った。'),
    ...S(SP, '……。'),
    ...S(NO, '行こう。\n水の国の、あの子が、待ってる。'),
    ['flag', C12A.act1], ['sync'],
    ['look'],
    ['objective', act1Obj],
    ['bgm', 'resume'],
  ];
}

// ───── 港の 人・しらべる 物（クリアの あとも）─────
function gamonTalk(old) {
  return (x) => {
    if (!x.flag(C12A_ACT0)) return old ? old(x) : [];
    if (x.flag(C12A.act1)) return S(GA, '「{ship}」…いい船じゃ。\n大うずの帯は、南の、ずっと先じゃ。');
    if (x.flag(C12A.letter)) return S(GA, `${OR}の工房は、\n港の東の外れじゃよ。`);
    return old ? old(x) : [];
  };
}
// {ship} を 船の 名前に かえる（台本の 文は その 時に 作る）
const shipFill = (steps) => withShip((nm) => JSON.parse(JSON.stringify(steps).replaceAll('{ship}', nm)));
const shipLook = (x) => {
  if (x.flag(C12A.octo)) return [shipFill(N('「{ship}」。\n大うずの帯へ、出る日を、待っている。'))];
  const n = PARTS.filter((f) => x.flag(f)).length;
  return N(['船台だ。\nまだ、何も、のっていない。', '船の、骨組みが、できている。', '船の、体が、できてきた。', '帆の、ついた船が、できあがっている！'][n]);
};

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c12a-flags.js の PART4_C12A_OPEN）。false の 間は 星見の丘・港へ 行っても 始まらない
export function c12aScripts(title, open, SCRIPTS0 = {}, act1Obj = C12A_OBJ.act1) {
  const old = (id) => SCRIPTS0[id];
  const going = (x) => open && x.flag(C12A_ACT0);
  const out = {
    c12a_start_event: (x) => (going(x) && !x.flag(C12A.start) ? startScene(title) : []),
    c12a_letter_event: (x) => (going(x) && !x.flag(C12A.letter) ? letterScene(x, title) : []),
    c12a_orca_event: (x) => (going(x) && x.flag(C12A.letter) && !x.flag(C12A.orca) ? orcaScene() : []),
    c12a_elder_event: (x) => (x.flag(C12A.orca) && !x.flag(WOOD) ? elderScene(!seenTalk(x, 'elder')) : []),
    c12a_pocket_event: (x) => (x.flag(C12A.orca) && !x.flag(ANCHOR) ? pocketScene(!seenTalk(x, 'pocket')) : []),
    c12a_launch_event: (x) => (x.flag(C12A.parts) && !x.flag(C12A.octo) ? launchScene(!x.c?.[SHIP_NAME_KEY], act1Obj) : []),
    c12a_end_event: (x) => (x.flag(C12A.octo) && !x.flag(C12A.act1) ? endScene(act1Obj) : []),
    // 人
    c12a_orca: (x) => {
      if (!going(x)) return S(OR, '…なんだ。\n売り物の船なら、ねえぞ。');
      if (!x.flag(C12A.orca)) return orcaScene();
      if (x.flag(C12A.parts) && !x.flag(C12A.octo)) return launchScene(!x.c?.[SHIP_NAME_KEY], act1Obj);
      if (x.flag(C12A.octo) && !x.flag(C12A.act1)) return endScene(act1Obj);
      return x.flag(C12A.act1) ? [shipFill(orcaTalk(x))] : orcaTalk(x);
    },
    c12a_elder: elderTalk,
    c12a_weaver: weaverTalk,
    harbor_master: (x) => (going(x) && !x.flag(C12A.letter) ? letterScene(x, title) : gamonTalk(old('harbor_master'))(x)),
    // しらべる 物
    c12a_hut: () => N(`${OR}の工房だ。\n木をけずる音が、聞こえる。`),
    c12a_plans: () => N('船の図面だ。\n大きな帆と、太い竜骨が、かいてある。'),
    c12a_bigtree: (x) => (x.flag(WOOD) ? N('大木の、あとだ。\n小さな、新しい芽が、出ている。') : N('森で一番、古い大木。\n横になっても、どっしりとしている。')),
    c12a_boat: () => N('月の小舟だ。\n乗ると、月のわたの島へ行ける。'),
    c12a_bow: () => N('砂から、大きな船のへさきが、\n突き出ている。'),
    c12a_anchor_look: () => N('大昔の船の、大きないかり。\nさびひとつ、ない。'),
    c12a_ship_look: shipLook,
    c12a_barrel2: barrelSteps(C12A_MARK.bar1),
    c12a_barrel3: barrelSteps(C12A_MARK.bar2),
    ...Object.fromEntries(C12A_COTTON.map((f, i) => [`c12a_cotton${i + 1}`, cottonPick(i)])),
  };
  // 材料 集めの 場面は、家族が 分かれて 同時に 進めて よい（リーダーが そばに いなくても。フラグは リーダー … world/scripts.js の runScript）
  out.c12a_elder_event.split = true;
  out.c12a_pocket_event.split = true;
  // 港長ガモンの 台本（第4部の 人には {ship} を 入れる）
  const gamon = out.harbor_master;
  out.harbor_master = (x) => {
    const st = gamon(x);
    return x.flag(C12A.act1) && JSON.stringify(st).includes('{ship}') ? [shipFill(st)] : st;
  };
  return out;
}

// ───── 目標の 行き先（quest-targets.js）─────
const at = (map, p, unless) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}) });
const PART_TARGETS = {
  [WOOD]: [at(C12A_HILL, WOODS_POS12A.gate, WOOD), at(C12A_MAP.forest, { x: FOREST_POS.elder.x, y: FOREST_POS.scene.y }, WOOD)],
  [ANCHOR]: [at('south', DESERT_POS12A.hatch, ANCHOR), at(C12A_MAP.wreck4, { x: WRECK_POS[3].scene.x + 1, y: 5 }, ANCHOR)],
  [SAIL]: [{ npc: 'c12a_weaver1', unless: SAIL }, at(C12A_MAP.isle, ISLE_POS.arrive, SAIL)],
};
export const CH12A_OBJECTIVE_TARGETS = {
  [C12A_OBJ.letter]: [at(C12A_SEA, SEA_POS12A.door)],
  ...Object.fromEntries(LEFT_SETS.map((L) => [partsObj(L), L.flatMap((f) => PART_TARGETS[f])])),
  [C12A_OBJ.parts]: [at(C12A_SEA, SEA_POS12A.door)],
  [C12A_OBJ.end]: [at(C12A_SEA, SEA_POS12A.stand)],
  [C12A_OBJ.act1]: [at(C12A_SEA, SEA_POS12A.float)],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
const PART_TALK = T4('材料は、どれからでも、いい。手分けしても、いいな。', '森でも、砂でも、月でも、行くぜ！',
  '工房の、オルカさんに聞くと、ヒントがもらえますよ。', 'ふねの、ざいりょう！');
export const CH12A_OBJECTIVE_TALK = {
  [C12A_OBJ.letter]: T4('港の東の、工房へ。船大工のじいさんに、会おう。', '船大工？　会いに行こうぜ！',
    '気むずかしい方だと、言っていましたね。', 'こうぼうへ、いこう！'),
  ...Object.fromEntries(LEFT_SETS.map((L) => [partsObj(L), PART_TALK])),
  [C12A_OBJ.parts]: T4('材料が、そろった。工房へ、もどろう。', '船、できたかな！　早く行こうぜ！',
    'オルカさんが、待っていますよ。', 'ふね、できたかな！'),
  [C12A_OBJ.end]: T4('さん橋へ、もどろう。話の、続きだ。', 'まだ、終わってないぜ！',
    'さん橋へ、もどりましょう。', 'さんばしへ、もどろう！'),
  [C12A_OBJ.act1]: T4('大うずの帯…。だれが、まわしているんだろう。', '船で、うずなんか、越えてやるぜ！',
    '水の国の子が、待っていますね。', 'ふねに、のりたい！'),
};

// ───── すすみぐあい（progress.js。story-c12.js の CH12_PROGRESS。第3部 クリアの あとに 足す）─────
// のこりの 材料は (c) => 真偽 の 形（どの じゅんでも 合う）
const hasAll = (c, list) => list.every((f) => !!c.flags?.[f]);
const hasNone = (c, list) => !list.some((f) => !!c.flags?.[f]);
export const CH12A_PROGRESS = [
  [C12A.start, C12A_OBJ.start],
  [C12A.letter, C12A_OBJ.letter],
  ...LEFT_SETS.map((L) => [(c) => !!c.flags?.[C12A.orca] && hasNone(c, L) && hasAll(c, PARTS.filter((f) => !L.includes(f))), partsObj(L)]),
  [C12A.parts, C12A_OBJ.parts],
  [C12A.octo, C12A_OBJ.end],
  [C12A.act1, C12A_OBJ.act1],
];

// ───── story-c12.js の applyCh12 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C12A_OPEN）
// ───── 店の ランク 17（B班の 品。第4部が 始まると〈c12a_start〉カモメ港の 武具屋と ながれ星のくぼ地の 武具屋に ふえる）─────
//   くぼ地の 武具屋は 今 c10d_crater（第3部 第2章 第4幕の 店。story-c10d.js）。どちらも 店の more に 足す（2回 まぜても 1回だけ）
export const C12A_SHOP_ADDS = { port_arms: C12A_KAMOME_ADD, c10d_crater: C12A_CRATER_ADD };
function addShops12a() {
  for (const [id, items] of Object.entries(C12A_SHOP_ADDS)) {
    const shop = SHOPS[id];
    if (!shop || (shop.more || []).some((m) => m.show?.all?.[0] === C12A_SHOP_OPEN)) continue;
    shop.more = [...(shop.more || []), { show: { all: [C12A_SHOP_OPEN] }, items: [...items], hello: 'いらっしゃい！\n海の向こうへ行くなら、潮風の品は、どうだい？' }];
  }
}
const WRAPPED = ['harbor_master'];
const OLD = new WeakMap();
//   act1Obj … 第1幕の さいごの 目標の 文（第2幕が 開くと かわる。data/story-c12.js）
export function applyCh12a(SCRIPTS, STORY_SCRIPTS, { title = () => [], open = false, act1Obj = C12A_OBJ.act1 } = {}) {
  // 前の 台本を つつむ（2回 まぜても、もとの 台本を 1回だけ つつむ）
  if (!OLD.has(SCRIPTS)) OLD.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c12aScripts(title, open, OLD.get(SCRIPTS), act1Obj));
  addShops12a();
  for (const id of CH12A_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   長老 … 森の 広場の 入口 / 中ボス … 船倉の 場面の マス / ボス … 工房の さん橋の 船台の 前
mergeBossHints({}, {
  retry: { [C12A_BATTLE.elder]: 'c12a_elder_event', [C12A_BATTLE.pocket]: 'c12a_pocket_event', [C12A_BATTLE.octo]: 'c12a_launch_event' },
  who: { [C12A_BATTLE.elder]: NO, [C12A_BATTLE.pocket]: NO, [C12A_BATTLE.octo]: NO },
});
export { HOUSE_POS, C12A_CITY };
