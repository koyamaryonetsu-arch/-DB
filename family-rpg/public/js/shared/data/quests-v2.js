// より道 2.0「攻めの クエスト」（docs/plan-quests-v2.md）の 表と きまり（サーバー・画面 どちらからも 読む）
//
//   A 出会いクエスト（QV_MEET）… 条件を みたして 町に 入ると、向こうから 人が 来て 短い 場面 →「はい／あとで」
//   B 追うクエスト（QV_WANTED）… 町の 手配書から 受ける。フィールドに 名前つきの 強い 魔物が 1体 出る（見える・光る・少し 大きい）
//   C 先回りクエスト（QV_PREP）… 物語の 次の ボスが 1回 弱まる 品を 取って くる わく（中みは 第2章の 明かりの国・風の国の 幕で 足す）
//
// セーブ（小さく。キャラの flags と quests に 短い id と 数字だけ）
//   flags: q<id>m … 出会った（町に その 人が 立つ）/ q<id>s … 受けている（やめると 消える）/ q<id>d … おわった /
//          q<id>f … 手配の 魔物が 仲間に なった（もう なりたがらない）
//   quests: q<id> … すすみ（2 … 受けた・3〜 … 段）/ q<id>z … 「あとで」の あと、その 町に あと 何回 入ると また 来るか /
//           q<id>b … 集めた 物の しるし（1・2・4 の 足し算）
//           手配の 魔物の 強さの 段（H 係）… q<id>k 受けて いる 段・q<id>c クリアした 段の 数・q<id>p まだ わたせて いない 仲間（data/qv-tiers.js）
//   家族で 遊ぶ 時は リーダーの フラグで 進む（今の たのまれごとと 同じ。world/scripts.js の owner）
import { jobLine, jobLineNames } from './fq-common.js';
import { MONSTERS } from './monsters.js';
import { QV_ITEM } from './qv-items.js';
import { FD_TITLES } from './fd-night.js';
import { QV_MON } from './qv-monsters.js';
// 手配の 魔物の 強さの 段（H 係。docs/plan-job-quests-v2.md の 2）
import { QV_TIERS, QV_TIER_TOP, TIER_SKIP_LV, tierName, tierMon, tierEnc, clampTier } from './qv-tiers.js';

export { QV_TIERS, QV_TIER_TOP, TIER_SKIP_LV, tierName, tierMon, tierEnc };
// 第4部 第2章 第2幕「明かりの国」の 先回りクエスト「朝日のかけら」（A班が ふつうの より道の 形で 作った 物を、ここの わくに つなぐ。id・フラグは かえない）
import { C13B, C13B_BATTLE, C13B_DAWN_ITEM } from '../maps/c13b-flags.js';
// 第4部 第2章 第3幕「風の国」の 先回りクエスト「金のくつ」（第126回 A班。うわさ・見つける 所・地図の しるしは story-c13c.js）
import { C13C, C13C_BATTLE, C13C_BOOTS_ITEM, C13C_PREP } from '../maps/c13c-flags.js';
// 第4部 第2章 第4幕「四つの王の約束」の 出会いクエスト（第127回 A班。幕が 開いて 場面 0 を 見た あと … c13d_start）
import { C13D } from '../maps/c13d-flags.js';
// 第4部 第3章 第1幕「霧の向こう」の 出会いクエスト（第140回 A班。お皿の 持ち主さがし・家族の 職業の いらい 2つ）
import { C14A } from '../maps/c14a-flags.js';
import { C14B, PART4_C14B_OPEN } from '../maps/c14b-flags.js';
import { PART4_C14C_OPEN } from '../maps/c14c-flags.js';
import { C18D_MARK } from '../maps/c18d-names.js';
import { C14D, C14D_ACT_TITLE, C14D_TITLE_NAME } from '../maps/c14d-flags.js';
import { QV_MEET_C14C, A11, a11Count } from './quests-v2-c14c.js';
import { C14B_ART } from '../maps/c14b-names.js';
// 第150回: 第5部 第1章 第1幕の 出会いクエスト 3つ（表は quests-c15a.js。幕が 開いて いる 間だけ）
import { PART5_C15A_OPEN } from '../maps/c15a-flags.js';
import { QV_MEET_C15A } from './quests-c15a.js';
import { PART5_C15B_OPEN } from '../maps/c15b-flags.js';
import { PART5_C15C_OPEN } from '../maps/c15c-flags.js';
import { QV_MEET_C15C } from './quests-c15c.js'; // 第153回 第3幕（a24〜a26）
import { PART5_C16B_OPEN } from '../maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../maps/c16c-flags.js';
import { QV_MEET_C16B, QV_MEET_C16C } from './quests-c16.js'; // 第158回
import { PART5_C17A_OPEN } from '../maps/c17a-flags.js';
import { PART5_C17B_OPEN } from '../maps/c17b-flags.js';
import { QV_MEET_C17A, QV_MEET_C17B } from './quests-c17.js'; // 第159回
import { QV_MEET_C15B } from './quests-c15b.js'; // 第151回 第2幕（a21〜a23）
// 第142回 Q: 町や 洞窟に 入ると 始まる サブクエスト 12こ（表は quests-b.js。遊びの 中みは world/qv-scenes*.js）
import { QB_MEET, isQb, qbText } from './quests-b.js';

// 「あとで」の あと、その 町に この 回数 入るまで 自分からは 来ない（「！」で 待って いる 人に 話すと いつでも 受けられる）
export const QV_SNOOZE = 3;
// 「今回はやめておく」の あと: 自分からは もう 来ない（「！」の 人に 話すと いつでも 受けられる）
export const QV_NEVER = 9999;
// 手配の 魔物を たおした あと 仲間に なりたがる かくりつ（低め。たおした あとも 手配書で また さがせる）
export const QV_BEFRIEND = 0.2;
// 受けた すすみの はじまり（これより 小さい 時は まだ 受けて いない）
export const QV_TAKEN = 2;

// ───────────── フラグと すすみ ─────────────
export const qvFlag = {
  met: (id) => `q${id}m`,
  on: (id) => `q${id}s`,
  done: (id) => `q${id}d`,
  friend: (id) => `q${id}f`,
};
export const qvKey = (id, sub = '') => `q${id}${sub}`;
// すすみ（c.quests の 数。ない 時は 0）
export const qvStep = (c, id) => Number(c?.quests?.[qvKey(id)]) || 0;
export const qvBits = (c, id) => Number(c?.quests?.[qvKey(id, 'b')]) || 0;
export const qvSnooze = (c, id) => Number(c?.quests?.[qvKey(id, 'z')]) || 0;
export function setQv(c, key, v) {
  c.quests = c.quests && typeof c.quests === 'object' ? c.quests : {};
  if (!v) delete c.quests[key];
  else c.quests[key] = v;
}
export const bitCount = (b) => [1, 2, 4].filter((k) => b & k).length;

// ───────────── A 出会いクエスト（第1部〜第4部の 町に 1つずつ）─────────────
//   place … 入ると 始まる 町（maps の PLACES・SEA_PLACES・千年前の PAST_PLACES の id）
//   need … 物語の すすみ / night … true 夜だけ・false 昼だけ / roots … 職業の 系統（パーティーの だれか）/
//   race … 連れて いる 魔物の 種族（パーティーの 魔物の 仲間）/ fam … 家族の 人数（いじょう）/ lv … リーダーの レベル（いじょう）/
//   item … 持って いる 物
//   wait … （第140回 A班）この フラグから、出会う 前でも その 人が 町で「！」で 待って いる（条件が そろわなくても 話を 聞ける。need と 同じ か 先の フラグ）
//   npc … 待って いる 人（maps/quests-v2.js）/ spot … その 人の 場所 / sprite … 人の 絵
export const QV_MEET = [
  {
    id: 'a1', part: 1, name: '灯台の明かりをともせ', place: 'port', map: 'sea', town: 'カモメ港',
    need: 'c5_clear', night: true, roots: ['setsubiya'], job: '設備屋',
    who: '灯台守の孫ミナト', npc: 'qv_a1_host', sprite: 'fq_fisher_boy', spot: [14, 36],
    cond: '設備屋の系統の人がパーティーにいて、夜にカモメ港に入る（第1部クリアのあと）',
    reward: { vehicle: 'qv_lamp_car', items: [[QV_ITEM.jobSeed, 1]], gold: 3000, title: '灯台の明かり番' },
  },
  {
    id: 'a2', part: 2, name: '白雪の里の、雪の竜まつり', place: 'p_shirayuki', map: 'c7i_snow', town: '白雪の里',
    need: 'c7_clear', race: 'dragon', lv: 75,
    who: '里の子どもユキマル', npc: 'qv_a2_host', sprite: 'snow_kid', spot: [56, 54],
    cond: '竜の種族の魔物の仲間をパーティーに連れて、白雪の里に入る（第7章クリアのあと・レベル75から）',
    reward: { egg: { theme: 'ice' }, gold: 2000, title: '雪の竜づくりの名人' },
  },
  {
    id: 'a3', part: 3, name: '星の子のお弁当', place: 'c11a_perch', map: 'c11a_perch', town: '止まり木の島',
    need: 'c11_act1', night: false, roots: ['cook'], job: '料理人', item: 'star_shard',
    who: '星の子どものキラ', npc: 'qv_a3_host', sprite: 'c11a_folk1', spot: [10, 10],
    cond: '料理人の系統の人がパーティーにいて、星のかけらを持って、昼に止まり木の島に入る（第3部第3章第1幕のあと）',
    reward: { items: [[QV_ITEM.jobSeed, 3]], gold: 2000, title: '星の子のコックさん' },
  },
  {
    id: 'a4', part: 4, name: '水の都の、家族自慢大会', place: 'c12c_capital', map: 'c12c_capital', town: '水の都アクアリア',
    need: 'c12_act3', fam: 3,
    who: '都の子どものシズク', npc: 'qv_a4_host', sprite: 'girl', spot: [14, 16],
    cond: '家族が3人そろって、水の都アクアリアに入る（第4部第1章第3幕のあと）',
    reward: { vehicle: 'qv_family_bike', items: [[QV_ITEM.jobSeed, 1]], gold: 3000, title: '自慢の家族' },
  },
  // 第127回 A班: 第4部 第2章 第4幕（食べ物の国の 町 ハーベスタ。王たちの 話し合いを まねする 子どもたち）
  {
    id: 'a5', part: 4, name: 'ハーベスタの、子ども会議', place: 'c13a_town', map: 'c13a_town', town: 'ハーベスタ',
    need: C13D.start, night: false, roots: ['schoolkid'], job: '小学生',
    who: '町の子どもモモ', npc: 'qv_a5_host', sprite: 'girl', spot: [20, 20],
    cond: '小学生の系統の人がパーティーにいて、昼にハーベスタに入る（第4部第2章第4幕が始まったあと）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 3000, title: '子ども会議の議長' },
  },
  // 第140回 A班: 第4部 第3章 第1幕（谷の 村に 入ると、ニャンジが 来る。4つの 国を 回って、お年よりに 会う）
  {
    id: 'a6', part: 4, name: 'お皿の持ち主探し', place: 'c14a_town', map: 'c14a_town', town: '谷の村ナカツ',
    need: C14A.child, wait: C14A.child,
    who: '荷物運びのニャンジ', npc: 'qv_a6_host', sprite: 'c12a_nyanji', spot: [28, 10],
    cond: '谷の村で、オワンに会ったあと、もう一度村に入る（第4部第3章第1幕）',
    reward: { vehicle: 'qv_dish_sled', items: [[QV_ITEM.jobSeed, 3]], gold: 8000, title: 'お皿の届け人' },
  },
  // 家族の 職業の いらい（風の国 … 小学校の先生・明かりの国 … 設備屋）
  {
    id: 'a7', part: 4, name: 'ウィンデルの、飛んだお弁当', place: 'c13c_town', map: 'c13c_town', town: 'ウィンデル',
    need: C14A.start, wait: C14A.start, night: false, roots: ['elem_teacher'], job: '小学校の先生',
    who: '遠足の子ハヤテ', npc: 'qv_a7_host', sprite: 'boy', spot: [13, 24],
    cond: '小学校の先生の系統の人がパーティーにいて、昼にウィンデルに入る（第4部第3章第1幕が始まったあと）',
    reward: { vehicle: 'sr_windmill', items: [[QV_ITEM.jobSeed, 2]], gold: 5000, title: '遠足の先生' },
  },
  {
    id: 'a8', part: 4, name: 'ランプールの、消える幻灯会', place: 'c13b_town', map: 'c13b_town', town: 'ランプール',
    need: C14A.child, wait: C14A.child, roots: ['setsubiya'], job: '設備屋',
    who: '幻灯師のウツシ', npc: 'qv_a8_host', sprite: 'oldman', spot: [28, 23],
    cond: '設備屋の系統の人がパーティーにいて、ランプールに入る（第4部第3章第1幕で、谷の村の子に会ったあと）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 5000, title: '幻灯会の名技術者' },
  },
];
// 第146回 A班: 第4部 第3章 第2幕（幕が 開くまでは 表に 入れない）
export const QV_MEET_C14B = [
  {
    id: 'a9', part: 4, name: '忘れ物は、五十年前', place: 'c14a_town', map: 'c14a_town', town: '谷の村ナカツ',
    need: C14B.act2, wait: C14B.act2,
    who: 'ガリガン', npc: 'qv_a9_host', sprite: C14B_ART.giantOld, scale: 1.3, spot: [25, 17],
    cond: '第4部第3章第2幕をクリアしたあと、谷の村に入る',
    reward: { vehicle: 'qv_big_spoon', items: [[QV_ITEM.jobSeed, 3]], gold: 8000, title: '時を越えた届け人' },
  },
  // 家族の 職業の いらい（食べ物の 国 … 料理人）。遊びの 中みは world/qv-scenes-c14b.js
  {
    id: 'a10', part: 4, name: 'ハーベスタの、暴れなべ', place: 'c13a_town', map: 'c13a_town', town: 'ハーベスタ',
    need: C14B.start, wait: C14B.start, roots: ['cook'], job: '料理人',
    who: 'スープ番のトロミ', npc: 'qv_a10_host', sprite: 'girl', spot: [16, 19],
    cond: '料理人の系統の人がパーティーにいて、ハーベスタに入る（第4部第3章第2幕が始まったあと）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 5000, title: '暴れなべの名料理人' },
  },
];
if (PART4_C14B_OPEN) QV_MEET.push(...QV_MEET_C14B);
// 第147回 A役: 第4部 第3章 第3幕（data/quests-v2-c14c.js）
if (PART4_C14C_OPEN) QV_MEET.push(...QV_MEET_C14C);
if (PART5_C15A_OPEN) QV_MEET.push(...QV_MEET_C15A);
if (PART5_C15B_OPEN) QV_MEET.push(...QV_MEET_C15B);
if (PART5_C15C_OPEN) QV_MEET.push(...QV_MEET_C15C);
if (PART5_C16B_OPEN) QV_MEET.push(...QV_MEET_C16B); // 第158回: 第2章の より道
if (PART5_C16C_OPEN) QV_MEET.push(...QV_MEET_C16C);
if (PART5_C17A_OPEN) QV_MEET.push(...QV_MEET_C17A); // 第159回: 第3章の より道
if (PART5_C17B_OPEN) QV_MEET.push(...QV_MEET_C17B);
QV_MEET.push(...QB_MEET);
export const QV_MEET_BY_ID = Object.fromEntries(QV_MEET.map((q) => [q.id, q]));
export const QV_MEET_BY_PLACE = Object.fromEntries(QV_MEET.map((q) => [q.place, q]));

// ───────────── B 追うクエスト（手配の 魔物。大陸に 2・前の 世界に 2）─────────────
//   area … 出る 所（その マップの その わくの 中の zone の マス）/ mark … クエストの 画面と 地図の しるし（さいごに 見た 所）/
//   night … 夜だけ 出る / glow … 光の 色 / base・color … 仲間に なる 時の もとの 魔物と めずらしい 色（data/variants.js）/
//   drop … めずらしい 素材（はじめは ごほうびで 1つ。そのあとも たおす たびに 2回に 1回 落とす。qv-monsters.js の QV_MAT_DROPS）
//   強さの 段の ごほうび（H 係。下の wantedTierReward）: eggs … 超級・伝説の 卵の テーマ / seed … 超級の 種 /
//     legend … 伝説の 色ちがいの 仲間の 色 / star5 … 幻の ★5の 素材 / title5 … 幻の しょうごう
export const QV_WANTED = [
  {
    id: 'w1', name: '黄金の角の大ジカ', mon: QV_MON.deer, enc: 'qv_w1', land: 'old', map: 'north', zone: 'n_forest', area: [18, 78, 22, 18],
    mark: { map: 'north', x: 28, y: 86 }, need: 'c5_clear', night: false, glow: '#ffd84a',
    where: 'シロガネ地方の西の、静か雪の森', base: 'moss_deer', color: 'gold',
    drop: QV_ITEM.antler,
    reward: { items: [[QV_ITEM.antler, 1], [QV_ITEM.jobSeed, 1]], gold: 5000, title: '黄金の角を見た人' },
    eggs: ['forest', 'light'], seed: 'seed_agi', legend: 'shadow', star5: QV_ITEM.antler5, title5: '金色の森の王者',
  },
  {
    id: 'w2', name: '青い火の鳥', mon: QV_MON.bird, enc: 'qv_w2', land: 'old', map: 'south', zone: 's_dune', area: [64, 24, 24, 20],
    mark: { map: 'south', x: 76, y: 34 }, need: 'c7_clear', night: true, glow: '#58b4ff',
    where: 'コガネ地方の真ん中の、コガネ砂丘（夜だけ）', base: 'ember_bird', color: 'shadow',
    drop: QV_ITEM.plume,
    reward: { egg: { theme: 'lava' }, items: [[QV_ITEM.plume, 1]], gold: 6000, title: '夜空の見張り番' },
    eggs: ['lava', 'wind'], seed: 'seed_mag', legend: 'shadow', star5: QV_ITEM.plume5, title5: '青い夜空の王者',
  },
  {
    id: 'w3', name: '雨よびの大ガエル', mon: QV_MON.frog, enc: 'qv_w3', land: 'new', map: 'c12c_field', zone: 't12c_field', area: [34, 26, 22, 10],
    mark: { map: 'c12c_field', x: 44, y: 31 }, need: 'c12_act3', night: false, glow: '#5ae08a',
    where: '大陸の、かれ川の道の南の岩場', base: 'c12c_frog', color: 'gold',
    drop: QV_ITEM.rainOrb,
    reward: { items: [[QV_ITEM.rainOrb, 1], [QV_ITEM.jobSeed, 2]], gold: 10000, title: '雨をよぶ人' },
    eggs: ['bolt', 'water'], seed: 'seed_hp', legend: 'dark', star5: QV_ITEM.rainOrb5, title5: '雨雲の王者',
  },
  {
    id: 'w4', name: '七色こうらの大ガニ', mon: QV_MON.crab, enc: 'qv_w4', land: 'new', map: 'c12d_lake', zone: 't12d_lake', area: [2, 14, 28, 7],
    mark: { map: 'c12d_lake', x: 16, y: 16 }, need: 'c12_act4', night: false, glow: '#ff7ad0',
    where: '大陸の、みなもと湖の南の岸', base: 'c12d_crab', color: 'red',
    drop: QV_ITEM.shell,
    reward: { egg: { theme: 'water' }, items: [[QV_ITEM.shell, 1]], gold: 10000, title: '七色の岸の主' },
    eggs: ['water', 'light'], seed: 'seed_def', legend: 'red', star5: QV_ITEM.shell5, title5: '七色の湖の王者',
  },
];
export const QV_WANTED_BY_ID = Object.fromEntries(QV_WANTED.map((w) => [w.id, w]));
// フィールドの 魔物の id（mapState の symbols の key。'qw1' など）
export const wantedSymId = (w) => `q${w.id}`;
export const QV_WANTED_BY_SYM = Object.fromEntries(QV_WANTED.map((w) => [wantedSymId(w), w]));

// ───────────── B2 手配の 魔物の 強さの 段（H 係。docs/plan-job-quests-v2.md の 2）─────────────
//   手配書を 受ける 時に 段を えらぶ（基本・上級・超級・伝説・幻）。1つの 段を クリアすると 次の 段が えらべる（魔物ごと）
//   セーブは リーダーの c.quests の 短い 数（data/qv-tiers.js の きまり）。前の セーブは「おわった」フラグで 基本 クリア あつかい
// 今 受けて いる 段（基本は 0）
export const tierNow = (c, w) => clampTier(c?.quests?.[qvKey(w.id, 'k')]);
// クリアした 段の 数（0 … まだ・1 … 基本・5 … 幻まで）。q … q<id>c の 数・done … おわった フラグ
export const tierClearedOf = (q, done) => Math.max(Math.min(QV_TIERS.length, Math.floor(Number(q) || 0)), done ? 1 : 0);
export const tierCleared = (c, w) => tierClearedOf(c?.quests?.[qvKey(w.id, 'c')], !!c?.flags?.[qvFlag.done(w.id)]);
// おすすめの Lv（その 段の 魔物の レベル）
export const tierLv = (w, t) => MONSTERS[tierMon(w.mon, t)]?.lv || MONSTERS[w.mon]?.lv || 1;
// 飛ばした（まだ 倒して いない）下の 段か。bits … q<id>x
export const tierSkipped = (bits, t) => !!((Number(bits) || 0) & (1 << t));
export const tierSkips = (c, w) => Number(c?.quests?.[qvKey(w.id, 'x')]) || 0;
// その 段を 倒した ことが あるか（ごほうびを もらったか）
export const tierBeaten = (c, w, t) => t < tierCleared(c, w) && !tierSkipped(tierSkips(c, w), t);
// どこまで えらべるか（段の 番号）: クリアした 段の 次まで。avgLv（いっしょに 戦う 人の 平均Lv）が 今の いちばん 上の 段の おすすめLv＋20 以上なら、さらに 次へ
export function tierReach(w, cleared, avgLv = 0) {
  let t = Math.min(QV_TIER_TOP, cleared);
  while (t < QV_TIER_TOP && avgLv >= tierLv(w, t) + TIER_SKIP_LV) t++;
  return t;
}
// その 段を えらべるか（基本は はじめから）
export const tierOpen = (w, cleared, t, avgLv = 0) => t >= 0 && t <= tierReach(w, cleared, avgLv);
// 段 t に 勝った: クリアした 数と 飛ばした 段を 書く（基本だけの 時は 書かない … おわった フラグで わかる）
//   cleared … 勝つ 前の クリアした 数（ごほうびの だいほんが「おわった」フラグを 立てる ので、その 前に 数えた 物を わたす）
export function tierWin(c, w, t, cleared = tierCleared(c, w)) {
  let bits = tierSkips(c, w) & ~(1 << t);
  for (let i = cleared; i < t; i++) bits |= 1 << i;
  setQv(c, qvKey(w.id, 'x'), bits);
  if (t > 0 && t + 1 > cleared) setQv(c, qvKey(w.id, 'c'), t + 1);
}
// 段の 戦いの id
export const wantedEnc = (w, t) => tierEnc(w.enc, clampTier(t));
// 幻の 2回目から: もらえる 経験値は 基本の 段と 同じ（第135回。幻だけ くり返して どんどん 育つ のを ふせぐ。お金・素材は その まま）
//   戦いを 作った すぐ あとに 呼ぶ（world/battles.js の startFixedBattle）。c … リーダー（手配を 受けて いる 人）
export function tierRepeatExp(b, c) {
  for (const e of b?.enemies || []) {
    const m = MONSTERS[e.species];
    if (m?.qvTier !== QV_TIER_TOP) continue;
    const w = QV_WANTED.find((x) => x.mon === m.qvBase);
    if (!w || tierCleared(c, w) <= QV_TIER_TOP) continue;
    e.rewardExpK = MONSTERS[m.qvBase].exp / m.exp; // 強さで かわる ほうしゅうの しくみ（data/treasure.js の scaledRewardBonus）
    e.rewardGoldK = 1;
  }
}
// 段の ごほうび（その 段を はじめて クリアした 時。基本は 今までの w.reward）
//   gold・items … いっしょに いる みんな / egg … 超レアの 卵（みんなに 1こ）/ friend … 色ちがいの 仲間（リーダー。かならず）/ title … しょうごう
const TIER_GOLD = [1, 2, 3, 4, 6];
export function wantedTierReward(w, t) {
  if (!(t > 0)) return w.reward;
  const gold = w.reward.gold * TIER_GOLD[t];
  switch (t) {
    // 上級: 素材が 多い
    case 1: return { gold, items: [[w.drop, 3], ['star_shard', 5], ['silver_shard', 5]] };
    // 超級: めずらしい 卵・種
    case 2: return { gold, egg: { theme: w.eggs[0] }, items: [[QV_ITEM.jobSeed, 3], [w.seed, 3]] };
    // 伝説: めずらしい 卵 ＋ 色ちがいの 仲間（かならず）
    case 3: return { gold, egg: { theme: w.eggs[1] }, friend: { color: w.legend, plus: 5 }, items: [[w.drop, 2]] };
    // 幻: しょうごう ＋ 金色の すがたの 仲間 ＋ ★5の 素材
    default: return { gold, title: w.title5, friend: { color: 'gold', plus: 10 }, items: [[w.star5, 2], [w.drop, 3]] };
  }
}

// ───────────── C 先回りクエスト（わく）─────────────
//   物語の 次の ボスを 1回 弱く する 品。なくても 勝てる。中みは 第4部 第2章の 明かりの国・風の国の 幕で 足す
//   fight … ボスの 決まった 戦いの id / item … 持って いると 効く 大事な 物（リーダーの もの）/ weak … 弱まる 事（戦いの 文に 出す）/
//   name … クエストの 名前（その 幕の より道の 名前と 同じ）/ found … うわさを 聞いた フラグ / end … これより あとは「受けている」に 出さない
//   ボスの 戦いの がわ（shared/battle-<幕>.js）は prepReady(b, id) で 見て、使う 時に prepUse(b, id) を よぶ（1回 だけ）
//   c1 … 明かりの国（第2幕 A班の「朝日のかけら」。うわさ・見つける 所・地図の しるしは story-c13b.js の まま。ボスの がわは B班）
//   c2 … 風の国（第126回 A班の「金のくつ」。うわさは 粉ひき村〈場面 3〉・見つける 所は 山の 上の ほこら〈story-c13c.js〉。
//        ボスの がわ〈西の 魔女の たつまきを 1回 消す〉は 第3幕 B班。幕が 閉じて いる 間は うわさの フラグが たたないので 出ない）
export const QV_PREP = [
  { id: 'c1', kingdom: '明かりの国', open: true, fight: C13B_BATTLE.dracul, item: C13B_DAWN_ITEM, weak: 'こうもりのむれ', name: '朝日のかけら', found: C13B.village, end: C13B.act2 },
  { id: C13C_PREP, kingdom: '風の国', open: true, fight: C13C_BATTLE.witch, item: C13C_BOOTS_ITEM, weak: 'たつまき', name: '金のくつ', found: C13C.village, end: C13C.act3 },
];
export const QV_PREP_NAMES = new Set(QV_PREP.map((p) => p.name).filter(Boolean));
export const QV_PREP_BY_ID = Object.fromEntries(QV_PREP.map((p) => [p.id, p]));
// その 戦いに 効く 先回りの 品（持って いる 物だけ）。has … リーダーが その 大事な 物を 持って いるか
export function prepsFor(fight, has, list = QV_PREP) {
  return list.filter((p) => p.open && p.fight === fight && p.item && has(p.item));
}
// 戦いの がわで 見る（b.prep … world/battles.js の makeBattle で 入れる { id: のこり 回数 }）
export const prepReady = (b, id) => (b?.prep?.[id] || 0) > 0;
// 使う（1回 だけ）。使えた 時は 文（「〇〇を 持って いたので、△△が 1回 弱まった！」）を かえす
export function prepUse(b, id, list = QV_PREP) {
  if (!prepReady(b, id)) return null;
  b.prep[id] -= 1;
  const p = list.find((x) => x.id === id);
  return p ? `先回りの品の力で、${p.weak}が1回弱まった！` : null;
}
// ボスの 戦いを 始める 時の 文（「この 品を 持って いると、○○が 1回 弱まる」）
export const prepNote = (p, itemName) => `${itemName}を持っている！\n${p.weak}が1回弱まる。`;

// ───────────── 条件（A の 始まり）─────────────
//   env … { flag(f), night, chars（いっしょに 戦う 人の キャラ）, famN（家族の 人数）, level, races（パーティーの 魔物の 種族）, has(id) }
export function meetCondOk(q, env) {
  if (q.need && !env.flag(q.need)) return false;
  if (q.night === true && !env.night) return false;
  if (q.night === false && env.night) return false;
  if (q.roots && !(env.chars || []).some((c) => c && !c.species && jobLine(q.roots).has(c.job))) return false;
  if (q.race && !env.races?.has(q.race)) return false;
  if (q.fam && !((env.famN || 0) >= q.fam)) return false;
  if (q.lv && !((env.level || 0) >= q.lv)) return false;
  if (q.item && !env.has?.(q.item)) return false;
  return true;
}
// 今 町に 入った 時に 向こうから 来るか（条件 ＋ まだ 受けて いない・おわって いない・「あとで」の しばらくが すんだ）
export function meetReady(q, c, env) {
  const f = (k) => !!c?.flags?.[k];
  if (f(qvFlag.done(q.id)) || f(qvFlag.on(q.id))) return false;
  // 一度 受けて やめた 物は 自分からは 来ない（「！」の 人に 話すと つづき）
  if (qvStep(c, q.id) >= QV_TAKEN) return false;
  if (f(qvFlag.met(q.id)) && qvSnooze(c, q.id) > 0) return false;
  return meetCondOk(q, env);
}
// パーティーの 魔物の 種族（MONSTERS の race）
export function racesOf(chars) {
  return new Set((chars || []).filter((c) => c?.species).map((c) => MONSTERS[c.species]?.race).filter(Boolean));
}
export const needJobText = (q) => {
  const names = jobLineNames(q.roots);
  return `${q.job}の人が、パーティーにいてくれたら…。\n（${names.slice(0, 4).join('・')}${names.length > 4 ? ' など' : ''}の人と、一緒に来よう）`;
};

// ───────────── 手配の 魔物の じょうたい ─────────────
// その 人（の 世界の フラグ）で 魔物が フィールドに 出るか
export const wantedLive = (flags, w) => !!flags?.[qvFlag.on(w.id)] && (!!flags?.[w.need] || !w.need);
// 手配書に 出るか（物語の すすみ）
export const wantedOpen = (flags, w) => !w.need || !!flags?.[w.need];

// ───────────── クエストの 画面 ─────────────
// しょうごう（おわった クエストの もの。強さには 関係 ない）
export function qvTitles(c) {
  const f = (k) => !!c?.flags?.[k];
  const out = [...QV_MEET.filter((q) => f(qvFlag.done(q.id))), ...QV_WANTED.filter((w) => tierBeaten(c, w, 0))].map((q) => q.reward.title);
  // 手配の 魔物の「幻」の 段を クリアした（H 係）
  for (const w of QV_WANTED) if (w.title5 && tierCleared(c, w) > QV_TIER_TOP) out.push(w.title5);
  return out;
}
// 受けている（A の すすみの 文・B の 手がかり）
export function meetText(q, c) {
  const p = qvStep(c, q.id), b = qvBits(c, q.id);
  if (q.text) return q.text(p, b, (k) => !!c?.flags?.[k]);
  switch (q.id) {
    case 'a1': return p <= 2 ? '灯台島の発電機を調べよう' : p === 3 ? '発電機を直そう（設備屋の出番）' : p === 4 ? '灯台島の配電盤を調べよう' : 'カモメ港のミナトに知らせよう';
    case 'a2': return p <= 2 ? `里の雪を集めよう ${bitCount(b)}/3` : 'ユキマルと、雪の竜を作ろう';
    case 'a3': return p <= 2 ? `島の材料を集めよう ${bitCount(b)}/3` : 'キラにお弁当を作ろう（料理人の出番）';
    case 'a4': return p <= 2 ? '広場の司会の人に話そう' : p === 3 ? `水おけを運ぶ人を手伝おう ${bitCount(b)}/3` : '司会の人に話そう（最後の出し物）';
    case 'a5': return p <= 2 && bitCount(b) < 3 ? `町の子どもを集めよう ${bitCount(b)}/3` : 'モモと、子ども会議を開こう（小学生の出番）';
    case 'a6': return bitCount(b) >= 3 ? '谷の村のニャンジに知らせよう' : `お皿の持ち主を探そう ${bitCount(b)}/3（${[[1, '水の都のナミ'], [2, 'ハーベスタのムギ'], [4, b & 8 ? 'ウィンデルのフウ' : 'ランプールのヒカリ']].filter(([k]) => !(b & k)).map(([, t]) => t).join('・')}）`;
    case 'a7': return bitCount(b) < 3 ? `飛んだお弁当を探そう ${bitCount(b)}/3` : 'ハヤテと、お昼にしよう（小学校の先生の出番）';
    case 'a8': return bitCount(b) < 3 ? `幻灯機と、空気の通り道を調べよう ${bitCount(b)}/3` : '幻灯師のウツシに知らせよう（設備屋の出番）';
    case 'a9': return (b & 7) === 7 ? '谷の村のガリガンに知らせよう' : (b >> 3 & 7 & ~b) ? '見つけた持ち主の、今のその人に届けよう' : `五十年前の祭りで、忘れ物の持ち主を探そう ${bitCount(b & 7)}/3`;
    case 'a10': return 'トロミと、大なべをかき混ぜよう（料理人の出番）';
    case 'a11': return a11Count(b) >= 4 ? '谷の村のハネに知らせよう' : `戸口で困っている四人の、となりを歩こう ${a11Count(b)}/4（残り：${A11.filter((e) => !(b & e.k)).map((e) => e.town).join('・')}）`;
    case 'a12': return 'ココと、どんぐりを受け止めよう（小学生の出番）';
    default: return isQb(q.id) ? qbText(q, p, b) : '';
  }
}
// クエストの 画面の 3つの まとまり（受けている・見つけた〈あとで〉・おわった）
//   id・name・text（受けている）/ where（見つけた）/ title（おわった）
export function qvScreen(c) {
  const f = (k) => !!c?.flags?.[k];
  const active = [], found = [], done = [];
  for (const q of QV_MEET) {
    const ride = q.reward.vehicle ? { ride: q.reward.vehicle } : {}; // ごほうびの 乗り物（data/vehicles.js の id）
    if (f(qvFlag.done(q.id))) done.push({ id: q.id, name: q.name, title: q.reward.title, ...ride });
    else if (f(qvFlag.on(q.id))) active.push({ id: q.id, name: q.name, text: meetText(q, c), quit: true, ...ride });
    else if (f(qvFlag.met(q.id))) found.push({ id: q.id, name: q.name, text: `${q.town}の${q.who}が「！」で待っている${qvStep(c, q.id) >= QV_TAKEN ? '（やめたところから、続きができる）' : ''}`, ...ride });
  }
  // 先回り（うわさを 聞いた あと。品を 持って いれば おわった）
  for (const p of QV_PREP) {
    if (!p.open || !p.name) continue;
    if ((c?.keyItems || []).includes(p.item)) done.push({ id: p.id, name: `先回り「${p.name}」`, title: `${p.kingdom}のボスが1回弱まる` });
    else if (f(p.found) && !f(p.end)) active.push({ id: p.id, name: `先回り「${p.name}」`, text: `${p.kingdom}のボスが楽になる品。行かなくても、先へ進める` });
  }
  for (const w of QV_WANTED) {
    const t = tierNow(c, w), cl = tierCleared(c, w);
    if (f(qvFlag.on(w.id))) active.push({ id: w.id, name: `手配書「${w.name}」`, text: `強さ：${tierName(t)}。最後に見たのは、${w.where}`, quit: true });
    // 強さの 段（H 係）: クリアした いちばん 上の 段を 名前に。幻まで クリアした 時は 幻の しょうごう
    if (f(qvFlag.done(w.id))) done.push({ id: w.id, name: `手配書「${w.name}」${cl > 1 ? `（${tierName(cl - 1)}までクリア）` : ''}`, title: cl > QV_TIER_TOP ? w.title5 : tierBeaten(c, w, 0) ? w.reward.title : '' });
  }
  if (f(C14D.clear)) done.push({ id: 'c14d', name: C14D_ACT_TITLE, title: C14D_TITLE_NAME }); // 第148回: 第4部 クリアの 称号
  if (f(C18D_MARK.oo)) done.push({ id: 'c18d_oo', name: '根の奥の、いびき', title: '大息ぬき' }); // 第6部 第4幕 より道3
  for (const [n, title] of Object.entries(FD_TITLES)) if (Number(c?.quests?.fdStar?.chase) >= Number(n)) done.push({ id: `fd${n}`, name: `おいかけっこの森 ${'★'.repeat(Number(n))}`, title }); // 家族ダンジョンの 称号（記録から）
  return { active, found, done };
}
export const qvHasList = (c) => {
  const s = qvScreen(c);
  return s.active.length + s.found.length + s.done.length > 0;
};

// ───────────── 地図の しるし・「はなす」の ヒント（data/quest-targets.js の subQuests に たす）─────────────
//   qv … この しくみの 物（クエストの 画面の「たのまれごと」には 出さない）/ at … 地図の 場所（手配の 魔物の さいごに 見た 所）
export function qvSubQuests(c) {
  const f = (k) => !!c?.flags?.[k];
  const out = [];
  for (const q of QV_MEET) {
    if (!f(qvFlag.on(q.id)) || f(qvFlag.done(q.id))) continue;
    const p = qvStep(c, q.id), b = qvBits(c, q.id);
    const base = { qv: true, name: q.name, text: meetText(q, c), hint: meetText(q, c) };
    // 第142回 Q: 遊ぶ 所は どれも 待って いる 人の そば（くわしい 所は 場面の 中で 分かる）
    if (isQb(q.id)) { out.push({ ...base, who: q.npc, ready: false }); continue; }
    if (q.find) { const to = q.find(p, b, f); out.push(to ? { ...base, who: q.npc, find: to, ready: false } : { ...base, who: q.npc, ready: true }); continue; }
    if (q.id === 'a1') out.push(p >= 5 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: p >= 4 ? 'qv_a1_panel' : 'qv_a1_gen', ready: false });
    if (q.id === 'a2') out.push(p >= 3 || bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a2_snow${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
    if (q.id === 'a3') out.push(p >= 3 || bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a3_item${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
    if (q.id === 'a5') out.push(p >= 3 || bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a5_kid${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
    // 第140回 A班: のこって いる 所へ（a6 の 3まいめは、ヒカリの 話の あと フウへ）
    if (q.id === 'a6') out.push(bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: !(b & 1) ? 'qv_a6_nami' : !(b & 2) ? 'qv_a6_mugi' : b & 8 ? 'qv_a6_fuu' : 'qv_a6_hikari', ready: false });
    if (q.id === 'a7') out.push(bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a7_box${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
    if (q.id === 'a8') out.push(bitCount(b) >= 3 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: `qv_a8_spot${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false });
    if (q.id === 'a11') out.push(a11Count(b) >= 4 ? { ...base, who: q.npc, ready: true } : { ...base, who: q.npc, find: A11.find((e) => !(b & e.k)).id, ready: false });
    if (q.id === 'a10' || q.id === 'a12') out.push({ ...base, who: q.npc, ready: true });
    if (q.id === 'a4') out.push(p === 3 && bitCount(b) < 3 ? { ...base, who: 'qv_a4_mc', find: `qv_a4_pail${[1, 2, 4].findIndex((k) => !(b & k)) + 1}`, ready: false } : { ...base, who: 'qv_a4_mc', ready: true });
  }
  for (const w of QV_WANTED) {
    if (!f(qvFlag.on(w.id))) continue;
    const tn = tierName(tierNow(c, w));
    out.push({ qv: true, name: `手配書「${w.name}」`, at: w.mark, ready: false, text: `強さ：${tn}。最後に見たのは、${w.where}`, hint: `${w.name}（${tn}）を、最後に見たのは、${w.where}。光っている大きな魔物を探そう。` });
  }
  return out;
}

// 決まった 戦いを 始める 時（world/battles.js の startFixedBattle）: 持って いる 先回りの 品を 戦いに 入れる（b.prep … { id: 1 }）
//   has … リーダーが その 大事な 物を 持って いるか。入れた 物の 一らんを かえす
export function applyPrep(b, fight, has, list = QV_PREP) {
  const ps = prepsFor(fight, has, list);
  if (!ps.length || !b) return [];
  b.prep = { ...(b.prep || {}) };
  for (const p of ps) b.prep[p.id] = 1;
  return ps;
}

// ───────────── 手配の 魔物の 強さを 戦いの 人数で 合わせる ─────────────
//   魔物の 表の people … { hp: [1人, 2人, 3人, 4人, 5人], atk: [...], spd: [...] }（倍率。4人・5人は 1 … 前の まま）
//   強さの 段（上級〜幻。H 係）の 魔物も 同じ 表（もとの 魔物の 写し）
//   人数 … 戦いに いる 味方（家族・家族の 仲間・酒場の 仲間・ゲスト。魔物の 仲間は 半人ぶん）を 四捨五入して 1〜5
//   world/battles.js の startFixedBattle が 戦いを 作る 時に よぶ（はじめの 画面より 前）。tools/sim-quests-v2.mjs も 同じ 物を 使う
export function peopleCount(allies) {
  const n = (allies || []).reduce((s, a) => s + (a.kind === 'monster' || a.mon ? 0.5 : 1), 0);
  return Math.max(1, Math.min(5, Math.round(n)));
}
//   people … 戦い（FIXED_ENCOUNTERS の people）の 表。魔物の 表に ない 時だけ（第140回 A班: 今 ある 魔物を 使う いらいを、ひとりでも 勝てる ように）
export function scaleByPeople(b, monsters = MONSTERS, people = null) {
  if (!b?.enemies?.length) return 0;
  const n = peopleCount(b.allies);
  for (const e of b.enemies) {
    const t = monsters[e.species]?.people || people;
    if (!t) continue;
    const k = (key) => Number(t[key]?.[n - 1]) || 1;
    e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * k('hp')));
    e.atk = Math.round(e.atk * k('atk'));
    e.mag = Math.round(e.mag * k('atk'));
    e.speed = (e.speed || 1) * k('spd');
  }
  return n;
}
