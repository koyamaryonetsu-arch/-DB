// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第4幕「わけあう日」（第148回 A役: 世界と 物語。第4部の 終わり）の だいほん
// （data/story-c14.js の applyCh14 で まぜる。applyCh14d）
// ※ ネタバレ注意（docs/plan-part4.md の 15〜19。芯は 19-0）
// 0 朝の 村で 招待状（題。c14d_start）→ 1 12人から 5人（data/story-c14d-guests.js）→ 仕込み（c14d_invite → c14d_prep → c14d_dish）→ 2 谷の いちばん 下（data/story-c14d-deep.js。c14d_deep）
//   → 3 大きな ほしがり（c14d_big）→ 4 わけあう日（c14d_party → c14d_act4・c14_clear）→ 5 そのあと（祭りの 村。data/story-c14d-folk.js）
// ※ 守る こと（テストで 見る）:
//   ・ほしがりは たおさない。わける。だれも せめない・悪者を 作らない・説明しすぎない
//   ・足もとの 影の ことは、だれも 言わない（しらべた 人に「…影だ。」だけ）。歌の さいごの 1行は、夜明けの 場面で 1回だけ
//   ・夜明けの 場面の「間」は ボタンで 飛ばない（['wait']）。文を 足さない
//   ・カイは 出さない・第1部と 第2部の ひみつに ふれない
import { PART4_C14D_OPEN, C14D, C14D_NEED, C14D_GUEST, C14D_GUEST_KEYS, C14D_GUEST_MIN, guestCount14d, C14D_ACT_TITLE, C14D_GO_OBJ, C14D_END_OBJ, C14D_BATTLE, C14D_TRACKS, C14D_TITLE_NAME, C14D_VEHICLE } from '../maps/c14d-flags.js';
import { PART5_C15A_OPEN, C15A_GO_OBJ } from '../maps/c15a-flags.js';
import { C14D_MAP, C14D_NOW, C14D_FOOT, C14D_MARK, C14D_GUESTS, C14D_ART } from '../maps/c14d-names.js';
import { DEEP_POS, FOOT_POS14D } from '../maps/c14d-rows.js';
import { PARTY_FOLK, PARTY_FILL } from '../maps/c14d-folk.js';
import { C14C_KEYS as KEYS } from '../maps/c14c-flags.js';
import { C14C_ART, C14C_KING } from '../maps/c14c-names.js';
import { C14B_GIANT } from '../maps/c14b-names.js';
import { C14A_CHILD, C14A_ART, C14A_RAT, C14A_PIPER, C14A_MAP, C14A_LAKE } from '../maps/c14a-names.js';
import { TOWN_POS14A, TABLES14A, ROAD_POS14A, LAKE_POS14A } from '../maps/c14a-rows.js';
import { C13D_GANG_NAMES, C13D_GANG_ART } from '../maps/c13d-names.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { ITEMS } from './items.js';
import { MONSTERS } from './monsters.js';
import { VEHICLES } from './vehicles.js';
import { FIXED_ENCOUNTERS } from './encounters.js';
import { mergeBossHints } from './boss-hints.js';
import { addItem } from '../stats.js';
import { wakeauOf, hasWakeau } from '../wakeau-gear.js';
import { familyDishes } from '../world/dish.js';
import { vowOf } from './story-c14b.js';
import { guestScript, GUEST_HOOKS, GUEST_WRAP, INVITE_LEFT, INVITE_DONE, inviteObjective } from './story-c14d-guests.js';
import { deepScripts } from './story-c14d-deep.js';
import { folkScripts, tableTalk } from './story-c14d-folk.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', OW = C14A_CHILD, GG = C14B_GIANT, GB = C14A_RAT, FF = C14A_PIPER;
const MU = C13D_GANG_NAMES.boss, KO = C13D_GANG_NAMES.mate, NY = C13D_GANG_NAMES.cat;
const { water: KW, bread: KB, lamp: KL, wind: KF } = C14C_KING;
const NOW = C14D_NOW, DEEP2 = C14D_MAP.deep2, TP = TOWN_POS14A, [D1, D2] = DEEP_POS;
const REGULARS = ['c14a_musa', 'c14a_koji', 'qv_a6_host', 'c14a_ratman']; // 場面の 間 かくす 村の 人
// 家族と 仲間の 席（南の 食卓の 南がわ。maps/c14d-folk.js の mate と 同じ 席・同じ じゅん）
const MY_SEATS = [[19.5, 21.5, 'up'], [23.5, 21.5, 'up'], [18.5, 21.5, 'up'], [24.5, 21.5, 'up'], [22.6, 21.9, 'up'], [20.4, 21.9, 'up']];
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const platter = (n) => [['showMon', `platter:${n}`]]; // 大皿の 大きな 絵（だん 0〜4。client/ui/script.js）
const face = (mood = '') => [['showMon', `npc:${C14A_ART.child}_face${mood ? `_${mood}` : ''}`]];
const faceOff = () => [['showMon', null]];
const kid = (x, y, mood = '', dir = 'down') => [['actor', 'ow', { sprite: `${C14A_ART.child}${mood ? `_${mood}` : ''}`, x, y, dir, shadow: false }]];
// 朝日の 中の あの子（足もとも。だれも 何も 言わない）
const lit = (x, y, mood = '', dir = 'down') => [['actor', 'sh', { sprite: 'c14dx_shade', x: x - 0.8, y: y - 0.06, dir: 'down', shadow: false }], ...kid(x, y, mood, dir)];

// ───── 題・目標 ─────
export const C14D_TITLE = { act: `第4幕　${C14D_ACT_TITLE}`, end: `第4幕　${C14D_ACT_TITLE}` };
export const C14D_OBJ = {
  go: C14D_GO_OBJ,
  invited: INVITE_DONE,
  invite: '大なべのスープを、みんなで作ろう',
  prep: 'わが家の一品を、決めよう',
  dish: '谷の奥の、霧の割れ目を、下りよう',
  deep: '谷の一番下の、門の向こうへ行こう',
  big: '谷の村の、長い食卓へもどろう',
  act4: PART5_C15A_OPEN ? C15A_GO_OBJ : C14D_END_OBJ, // 第5部が 開いて いれば、その はじまりの 文（もう クリアした 人も、入った 時に なおる … progress.js の repairObjective）
};
export const C14D_OBJ_ALL = [...Object.values(C14D_OBJ), ...INVITE_LEFT];
export function objective14d(has) {
  if (has(C14D.act4)) return C14D_OBJ.act4;
  for (const k of ['big', 'deep', 'dish', 'prep', 'invite']) if (has(C14D[k])) return C14D_OBJ[k];
  return has(C14D.start) ? inviteObjective(has) : C14D_OBJ.go;
}
// 場面の とちゅうで 切れて、しるしだけ 進んだ 人の 古い 目標（入り直した 時に progress.js の repairObjective が なおす）
export const c14dStaleObjective = (c, open = PART4_C14D_OPEN) => open && !!c?.flags?.[C14D.start] && C14D_OBJ_ALL.includes(c.objective) && c.objective !== objective14d((f) => !!c.flags[f]);
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective14d((f) => !!run.owner.char.flags?.[f])]]); }];

// ───── 0 招待状（朝の 村）─────
function startScene() {
  const Y = 18.4;
  return [
    ['bgm', null],
    ['look', 21.5, 18.6],
    ...REGULARS.map((id) => ['hideNpc', id]),
    ...KEYS.map((k, i) => ['actor', `s_${k}`, { sprite: C14C_ART.king[k], x: [17.4, 19.2, 23.8, 25.6][i], y: 19.6, dir: 'down' }]),
    ['actor', 's_m', { sprite: C13D_GANG_ART.boss, x: 15.6, y: 19.6, dir: 'right' }],
    ['actor', 's_n', { sprite: C13D_GANG_ART.cat, x: 21.5, y: Y, dir: 'down' }],
    ['actor', 's_r', { sprite: C14A_ART.rat, x: 27.4, y: 19.6, dir: 'left' }],
    ...N('朝。長い食卓に、紙が散らばっている。\nインクのにおいがする。'),
    ...S(KW, '書けたぞ！\n「来たれ。水の国の王、ミズハ」'),
    ...S(SP, '…果たし状、みたい。'),
    ...S(KB, 'わしのは、どうじゃ。\n「食べ物は、ある」'),
    ...S(SP, 'それは、行きたい。'),
    ...S(KL, '「…来て、くださるかしら」。\nだめですわ、何回書いても、弱気になります。'),
    ...S(KF, 'わしのは、書いたそばから、\n風で、飛んでいった。'),
    ...N('ニャンジが、インクの足跡を\n食卓のはしまで付けている。'),
    ...S(NO, 'どれも、長い。\n…一行で、いいんだ。'),
    ['wait', 600],
    ...N('スピカが筆を取った。\n少し考えて、書いた。'),
    ['wait', 700],
    ...N('「手ぶらで来ても、いいんだよ」'),
    ['wait', 900],
    ...S(KW, '…うむ。\nそれ以上の招待状は、ないのう。'),
    ...S(MU, 'で、何人、呼ぶの？\n席は、四百と十二よ。'),
    ...S(SP, '今まで会った人、全部！'),
    ...S(KL, '四つの国は、わたくしたちに、お任せを。'),
    ...S(KF, 'おぬしらは、おぬしらにしか、\n呼べん人を、呼んでくるがよい。'),
    ...S(NO, 'まず、五人。\nそれだけいれば、仕込みを始められる。'),
    ...S(NO, '五十年…。\nうんと、にぎやかな日に、しよう。'),
    ['sfx', 'item'],
    ...N('招待状の束を受け取った！'),
    ['bgm', C14D_TRACKS.title],
    ['chapter', '第3章　わけあう日', C14D_TITLE.act],
    ['bgm', null],
    ['flag', C14D.start], ['sync'],
    ...[...KEYS.map((k) => `s_${k}`), 's_m', 's_n', 's_r'].map((id) => ['remove', id]),
    ...REGULARS.map((id) => ['hideNpc', id, false]),
    ...S(NO, 'ルーラなら、どこへでも、すぐだ。\n手分けをしたって、いい。'),
    ...S(NO, 'だれを呼ぶか、迷ったら、\nムーサに聞くといい。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}
// ムーサ: だれを 呼ぼうか（来る 人には ○）
const listSteps = (has) => {
  const row = (k) => `${has(C14D_GUEST[k]) ? '○' : '・'}${C14D_GUESTS[k].place}の、${C14D_GUESTS[k].who}`;
  const out = [];
  for (let i = 0; i < C14D_GUEST_KEYS.length; i += 3) out.push(['say', MU, C14D_GUEST_KEYS.slice(i, i + 3).map(row).join('\n')]);
  return out;
};

// ───── 1 仕込み ─────
function prepStart() {
  return [
    ...S(KO, 'おっ、五人、そろったか！\n待ってたぜ。…こっちも、見てくれよ。'),
    ['flag', C14D.invite], ['sync'],
    ['sfx', 'rumble'], ['look', 13.5, 21.5],
    ...N('大倉から、大なべが出してあった。\n三人は入れそうだ。'),
    ...S(KO, '四百人分だ。\n…いや、四百と、十二人分だな。'),
    ...S(MU, '水は、井戸！　まきは、大倉の前！\n野菜は、屋台のわき！　ほら、走る！'),
    ...S(NO, '一人でも、二往復ずつで、足りる。\n手分けをすれば、もっと早い。'),
    ['look'],
    objStep(),
  ];
}
// 歌の 練習 → わが家の一品（大なべが できた あと。とちゅうで 切れたら コージに 話すと つづき）
function singSteps(prepped) {
  const at = [['water', 10.5, 22], ['bread', 11.3, 20], ['lamp', 15.7, 20], ['wind', 16.4, 22]];
  return [
    ...(prepped ? [] : [
      ['look', 13.5, 21.5],
      ...at.map(([k, x, y]) => ['actor', `p_${k}`, { sprite: C14C_ART.king[k], x, y, dir: x < 13 ? 'right' : 'left' }]),
      ...N('日がかたむいてきた。\nなべの前に、みんなが集まってくる。'),
      ...S(MU, '歌の練習よ！　明日は、本番なんだから！\nせーの！'),
      ...S('みんな', '♪　水をひとくち\n♪　パンを半分こ'),
      ...S('みんな', '♪　明かりを一つ\n♪　風が運ぶよ'),
      ...N('ニャンジだけ、いつも少し早い。'),
      ...S('みんな', '♪　手ぶらでおいで\n♪　お皿を並べて'),
      ...S('みんな', '♪　となりにおいで\n♪　今日はわけあう日'),
      ['wait', 700],
      ...S(SP, '…その次は？'),
      ...N('四人の王が、顔を見合わせた。'),
      ...S(KW, '…覚えておる。'),
      ...S(KL, 'ええ。よく。\n…でも、今は、歌いません。'),
      ...S(KF, 'あれは、みながいる時に、\n歌う所じゃ。'),
      ['flag', C14D.prep], ['unflag', C14D_MARK.pot], ['sync'],
      ...at.map(([k]) => ['remove', `p_${k}`]),
      ['look'],
    ]),
    ...S(KO, 'さてと。大皿に乗せる料理だ。\n…おまえらの一品は、何にする？'),
    ...S(SP, 'わが家の、一品！'),
    ...N('（大皿に乗せる料理を、一人ずつ決めて、\n名前を付けよう！）'),
    ['flag', C14D.dish], ['sync'],
    ['dish', 'new'],
    ['sfx', 'sparkle'],
    ...platter(1),
    ...N('大皿のはしに、ちょこんと乗せてみた。\n…まだ、すき間だらけだ。'),
    ...S(NO, '空いている所は、\n明日、来る人の分だ。'),
    ...faceOff(),
    ...N('スピカは、布の包みを胸にだいた。\n中には、うすいお皿が一枚。'),
    ...S(SP, '行こう。\n今度は、こっちが、迎えに行く番。'),
    ...S(NO, '谷の奥の、霧の割れ目だ。\n…一品は、なべのふたの下へ。冷めないうちに。'),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

GUEST_HOOKS.sing = singSteps;

// ───── 3 谷の いちばん 下の 広間 ─────
const B0 = { x: D2.boss.x + 0.5, y: D2.boss.y + 0.5 };
// 小さな 子・大きな 声は、名札を 出さない（しらべた 時の 1回より 先に 言わない）
const V = (...l) => N(...l);
function bigScene(first) {
  const fight = FIXED_ENCOUNTERS[C14D_BATTLE.big] ? [['battle', C14D_BATTLE.big]] : [['flash'], ...N('みんなで、一品を分けた。')]; // 戦いが まだ ない 間の かり
  return [
    ['bgm', null],
    ['look', B0.x, B0.y - 1],
    ...(first ? [
      ...N('広い、広い部屋。\nゆかが丸ごと、一枚のお皿だった。'),
      ...V('「…ほしい…」'),
      ['shake'],
      ...N('お皿の真ん中に、大きな大きなほしがりがいた。\n天井まで、いっぱいだ。'),
      ...V('「まだ…足りない…。\nだれも…来ない…」'),
      ['wait', 600],
      ...S(SP, '来たよ。'),
      ['wait', 900],
      ...V('「………」'),
      ...N('大きな体が、ゆらりとゆれた。\n聞こえたのか、聞こえなかったのか。'),
      ...S(NO, '力では、だめだ。\nなぐるほど、ふくらむぞ。'),
      ...S(NO, '四人の王の、あの、ひと言。\n…それから、持ってきた、一品だ。'),
      ...S(SP, 'うん。\n…わけっこ、しよう！'),
    ] : S(SP, 'もう一回。\n…わけっこ、しに来たよ！')),
    ...showMon(C14D_ART.big.slice(4)),
    ['wait', 700],
    ...faceOff(),
    ...fight,
    ['flag', C14D_MARK.won], ['sync'],
    ...afterBig(),
  ];
}
// わけた あと（とちゅうで 切れても、広間に 入ると ここから）
function afterBig() {
  const x = B0.x, y = B0.y;
  return [
    ['hideNpc', 'c14d_big_npc'],
    ['actor', 'sm', { sprite: C14D_ART.small, x, y: y + 0.6, dir: 'down', shadow: false }],
    ['teleport', DEEP2, x - 2.2, y + 1.2, 'right'], // 横に ならぶ（背中で その子を かくさない）
    ['look', x, y + 0.6],
    ['bgm', 'c14b_vow'],
    ...N('天井までいっぱいだったのに、\n今は、ひざをかかえて、小さく座っている。'),
    ['wait', 900],
    ...V('「…おいしい」'),
    ['wait', 700],
    ...V('「…ほんとに、来たの？」'), // 第1幕の「ほんとに、来たの？」と 同じ
    ...S(SP, '来たよ。\n…おそくなって、ごめんね。'),
    ...N('スピカは、布をほどいた。\nうすくて軽い、白いお皿。'),
    ['sfx', 'select'],
    ...N('ことん。\nその子の、すぐ前に置いた。'),
    ['wait', 700],
    ...S(SP, 'きみの分は、もう、出してある。\n…一番、よく見える所。'), // 第1幕で 言われた ことば
    ['wait', 1100],
    ...N('小さな指が、お皿の裏の字を\nゆっくり、なぞった。'),
    ['call', async (run) => { await run.runSteps(V(`…${vowOf(run.owner.char).back}`)); }],
    ['wait', 900],
    ...V('「…『あした』って、\n長いんだねえ」'),
    ['wait', 1400],
    ['sfx', 'sparkle'],
    ['flash'],
    ['remove', 'sm'],
    ...kid(x, y + 0.6),
    ...N('霧が、ふうっと晴れた。'),
    ['wait', 800],
    ...S(OW, '…あ。\nエプロン、置いてきちゃった。'),
    ...S(SP, 'はい。\nポケットに、パンも、入ってるよ。'),
    ...N(`パンは、半分だった。\n${OW}は、それをまた、半分に割った。`),
    ...S(OW, '…はい。半分こ。'),
    ['wait', 1000],
    ['sfx', 'c14b_cart'], ['shake'],
    ...N('ごとん。\n頭の上で音がした。'),
    ...S(OW, '…荷車だ。\nでも、変な音。からころ、って、鳴らない。'),
    ['sfx', 'c14b_cart'],
    ...N('ごとん。…ごとん。…ごとん。'),
    ...S(NO, '重いからだ。'),
    ...S(OW, 'おもい…？'),
    ...S(SP, 'いっぱい、ってこと。'),
    ...kid(x, y + 0.6, 'odoroku'),
    ['wait', 1200],
    ...S(OW, 'た、たいへん。\nお皿、出さなきゃ！'),
    ['sfx', 'run'],
    ['move', 'ow', [[x, y - 6]], { speed: 6 }],
    ['remove', 'ow'],
    ...S(NO, '…走らなくても、いいのにな。'),
    ['flag', C14D.big], ['unflag', C14D_MARK.won], ['sync'],
    objStep(),
    ['fade', 'out'],
    ['teleport', NOW, TP.feastSpot.x + 0.5, TP.feastSpot.y + 2.5, 'up'],
    ['wait', 600],
    dawnCall(),
  ];
}

// ───── 4 わけあう日 ─────
// 家族が ちがう 所に いる 時は、待つか 聞く（待つ 間も、だれも 止まらない。食卓の 前の 線で 始まる）
const dawnCall = () => ['call', async (run) => {
  const out = run.partyNow().people.filter((m) => !run.everyone.includes(m)).map((m) => m.char.name);
  let wait = false;
  if (out.length) await run.runSteps([['fade', 'in'], ['bgm', null], ...N(`${out.join('と')}は、まだほかの所にいる。`), ['choice', '夜明けの祭りを、始める？', ['始める', 'まだ'], [[], [['call', () => { wait = true; }]]]]]);
  if (wait) await run.runSteps([...N('（家族がそろったら、長い食卓の\n南側へ来よう）'), ['look'], ['bgm', 'resume']]);
  else await run.runSteps(dawnSteps());
}];
const C = { x: TP.seat.x + 0.5, y: TP.seat.y + 0.52 }; // あの子の 席
const BIG = { x: TP.big.x + 1, y: TP.big.y + 1 };
const pan = (y, x0, x1, step) => { const out = []; for (let x = x0; x <= x1; x += step) out.push(['look', x, y]); return out; };
// 招いた 人が 着いた 時の ひとこと（来た 人だけ）
const ARRIVE = {
  granny: () => S(C14D_GUESTS.granny.who, 'ホシフル村から、来ましたぞい。\nおだんごも、四百、ちゃんと、ある。'),
  donga: () => S(C14D_GUESTS.donga.who, 'ほらよ、大しゃもじだ！\n…だれか、反対側を、持ってくれ！'),
  obaba: () => S(C14D_GUESTS.obaba.who, '足湯は、こっちじゃよー。\n…サルは、六ぴきに、なったわい。'),
  ami: () => [['sfx', 'bond'], ...S('アミ', 'りーん！　ごはんだよー！\n…えっ、まだ？')],
  barga: () => S(C14D_GUESTS.barga.who, '野郎ども！　皿は、うばうな！\n運べ！'),
  pipi: () => S('ピピ', 'わたあめ、飛んじゃう！\nだれか、おさえてー！'),
  astel: () => [['sfx', 'wind'], ...N('大きなつばさが、空を横切った。…竜だ。\n食卓をよけて、そうっとねそべった。')],
  queen: () => [...S(C14D_GUESTS.queen.who, '…あの。\nここ、よろしいですか。'), ...N('となりの人が、だまっていすをつめた。')],
  trio: () => S('キラジョ', 'お皿並べメカ、出動よ！\n…今度は、ちゃんと、表向きなんだから！'),
  orca: () => [...S(C14D_GUESTS.orca.who, 'どきな。長いすの、お通りだ！'), ...N('頭の上のかんなには、\nまだ、だれもふれていない。')],
  mermaid: () => S('人魚の子どもミルル', 'お祭りだー！\nゆらゆらするー！'),
  sui: () => S(C14D_GUESTS.sui.who, '半分こなら、任せんしゃい。\n…えいっ。ほれ、真っ二つ。'),
};
export const ARRIVE_KEYS = Object.keys(ARRIVE);
const KING_LINE = { water: [KW, '今年は、たんと、あるぞ！\n水も、魚もじゃ！'], bread: [KB, 'うちも、山ほどじゃ！\nどの袋も、はちきれそうじゃ！'], lamp: [KL, 'うちは、ランプを、四百。\n…どなたの足元も、暗くないように。'], wind: [KF, '風に乗せて、くだものを、\nどっさり、持ってきたぞ！'] };
const CARTS = [['water', 17], ['bread', 20], ['lamp', 23.6], ['wind', 26.6]];
const CART_Y = 10.9;
const cartIn = (i, talk) => {
  const [k, x] = CARTS[i];
  return [
    ['actor', `ct${i}`, { sprite: `c14bx_cart_${k}`, x: 15, y: 1.5, dir: 'down' }], ['actor', `cl${i}`, { sprite: 'c14dx_load', x: 15, y: 1.55, dir: 'down', lift: 0.55, shadow: false }],
    ['sfx', 'c14b_cart'],
    ['move', `cl${i}`, [[15, CART_Y + 0.05], [x, CART_Y + 0.05]], { speed: 5.5, keepDir: true, nowait: true }], ['move', `ct${i}`, [[15, CART_Y], [x, CART_Y]], { speed: 5.5, keepDir: true }],
    ...S(...KING_LINE[k]),
    ...talk,
  ];
};
const SONG = ['♪　水をひとくち\n♪　パンを半分こ', '♪　明かりを一つ\n♪　風が運ぶよ', '♪　手ぶらでおいで\n♪　お皿を並べて', '♪　となりにおいで\n♪　今日はわけあう日'];
export const LAST_LINE14D = 'あなたの席だよ';
function dawnSteps() {
  const [A] = TABLES14A, S0 = TP.child;
  return [
    ['fade', 'out'],
    ['bgm', null],
    ['flag', C14D_MARK.fest], ['sync'],
    ['teleport', NOW, TP.feastSpot.x + 0.5, TP.feastSpot.y + 0.5, 'up'],
    ['followSeats', MY_SEATS],
    ['night', true],
    ['hideNpc', 'qv_a9_host'], ['hideNpc', 'c14d_owan'], ['hideNpc', 'c14d_long'],
    ...PARTY_FOLK.concat(PARTY_FILL).map((f) => ['hideNpc', `c14d_f_${f.key}`]), ...PARTY_FOLK.filter((f) => f.tub).map((f) => ['hideNpc', `c14d_f_${f.key}_tub`]),
    ...kid(S0.x + 0.5, S0.y + 0.3),
    ['look', S0.x + 0.5, S0.y],
    ['fade', 'in'],
    ...N(`お皿を並べる音がする。\n${OW}が、一人で走り回っている。`),
    ...S(OW, '四百と八…四百と九…。'),
    ['wait', 500],
    ['night', false],
    ['bgm', C14D_TRACKS.party],
    ...N('東の空が、白くなってきた。'),
    // 四台の 荷車（50年前の 夕方と 同じ 道・同じ 所に ならぶ。こんどは いっぱい）
    ['look', 21.5, 12],
    ...cartIn(0, [...kid(17, 12.4, 'odoroku', 'up'), ...S(OW, '…いらっしゃい！\n重かったでしょう、手伝うよ！'), ...S(KW, '…うむ。\n重かった。…重かったのじゃ！')]),
    ...cartIn(1, []),
    ...cartIn(2, []),
    ...cartIn(3, [...N('四台の荷車がならんだ。\nどれも、山盛りだった。')]),
    ['flag', C14D_MARK.half], ['sync'],
    ...platter(2), ['wait', 900], ...faceOff(),
    // 来た 人たち
    ...PARTY_FOLK.concat(PARTY_FILL).map((f) => ['hideNpc', `c14d_f_${f.key}`, false]), ...PARTY_FOLK.filter((f) => f.tub).map((f) => ['hideNpc', `c14d_f_${f.key}_tub`, false]),
    ['call', async (run) => { const n = run.partyNow(); await run.runSteps(PARTY_FOLK.filter((f) => f.mate).slice(0, n.people.length - 1 + n.helpers.length).map((f) => ['hideNpc', `c14d_f_${f.key}`])); }],
    ['look', 15, 5],
    ...N('北の道に、行列ができている。'),
    ['call', async (run) => {
      const f = run.owner.char.flags;
      for (const k of C14D_GUEST_KEYS) if (f[C14D_GUEST[k]]) { const p = PARTY_FOLK.find((q) => q.key === k); await run.runSteps([['look', p.x + 0.5, p.y + 0.5], ...ARRIVE[k]()]); }
    }],
    ['look', S0.x + 0.5, S0.y], ...S(OW, '…みんな、来た。'),
    ['look', 15.5, 22],
    ...N('エプロン姿の四人が、皿を運んでいる。\n国じゅうを困らせた、あの四人だ。'),
    ...S('グリンチョ', '一つも、食べてないぞ！\n…かいだだけだ！'),
    ['actor', 'gg', { sprite: 'c14b_giant_old', scale: 1.3, x: 34, y: 23.4, dir: 'left' }], ['move', 'gg', [[31.4, 21.6]], { speed: 3, keepDir: true }], // 食卓の 東の はし（うしろの 席を かくさない）
    ['look', 28.5, 20],
    ...S(GG, '…おらの分の、いすは、あるか。'),
    ...S(GB, '五つ、つなげといたぜ。\n今度は、つぶすなよ！'),
    ['look', 14.5, 17.5],
    ...S(FF, '今日は、最後まで、吹かせてもらうよ。\nお代？　…もう、いい匂いで、いただいた。'),
    ...platter(3), ['wait', 900], ...faceOff(),
    ['look', BIG.x, BIG.y],
    ...S(OW, '…みんな、手ぶらで、いいのに。\nだれも、手ぶらじゃ、ない。'),
    ...S(MU, '仕方ないでしょ！\n手ぶらでいいって言われたら、持ってきたくなるのよ！'),
    // わが家の一品
    ...N('最後に、わが家の一品を\n大皿の真ん中へ。'),
    ['call', async (run) => {
      const l = familyDishes(run.world);
      await run.runSteps(l.length ? l.slice(0, 6).flatMap((d) => N(`${d.name}の、『${d.dish.n}』！`)) : N('湯気の立つ、おにぎり！'));
    }],
    ['flag', C14D_MARK.full], ['sync'],
    ...platter(4), ['sfx', 'sparkle'],
    ...N('大皿が、いっぱいになった。\nもう、豆一つぶも乗らない。'),
    ...faceOff(),
    // 席
    ...pan(A.y + 1, A.x0 + 1, A.x1, 1.5),
    ...N('長い、長い食卓。\n空いた席が、一つも――'),
    ['look', C.x, C.y + 0.4],
    ...kid(S0.x + 0.5, S0.y + 0.3),
    ...S(OW, '…あれ？　一つ、空いてる。\nここ、だれか、まだかな。'),
    ...S(OW, 'どうぞー！\nここ、空いてますよー！'),
    ['wait', 900],
    ...N(`だれも、立たなかった。\nみんなが、${OW}を見ていた。`),
    ['sfx', 'bond'],
    ...N('カーン…。\n「ごはんだよ、のかね」が、鳴った。'),
    ...S(FF, 'せーの。'),
    ...SONG.map((l) => ['say', 'みんな', l]),
    // さいごの 1行（曲の だん 1: 3びょう 息つぎ → 1行だけ → 音が ない）
    ['bgm', C14D_TRACKS.party, { phase: 1 }],
    ['wait', 3000], // 曲の 息つぎと 同じ（['wait'] は ボタンで 飛ばない）
    ...KEYS.map((k, i) => ['actor', `kk_${k}`, { sprite: `${C14C_ART.king[k]}_kodomo`, x: 23.5 + i, y: 19.55, dir: 'down', shadow: false }]), ...['kw', 'kb', 'kl', 'kf'].map((k) => ['hideNpc', `c14d_f_${k}`]),
    ['say', 'みんな', `♪　${LAST_LINE14D}`],
    ['wait', 2600],
    ...kid(S0.x + 0.5, S0.y + 0.3, 'odoroku'),
    ...face('odoroku'),
    ...N('布が、ぱさりと、落ちた。'), // 第1幕で 会った 時と 同じ
    ['wait', 1100],
    ...faceOff(),
    ...S(OW, '…ここ？'),
    ...S(SP, 'うん。\nきみの分だよ。'),
    ['wait', 700],
    ['move', 'ow', [[S0.x - 0.4, S0.y + 1], [C.x, C.y]], { speed: 2.2 }],
    ...kid(C.x, C.y),
    ...N(`${OW}は、いすにちょこんと座った。\n足が、少し床に着かない。`),
    ['wait', 700],
    ...N('うすい白いお皿に、みんなが少しずつ\n乗せていく。…山盛りになった。'),
    ...S(OW, '…いただきます。'),
    ['wait', 1300],
    ...kid(C.x, C.y, 'warau'),
    ...face('warau'),
    ...N('そして、笑った。'), // 第1幕「そして、初めて、笑った。」
    ['wait', 900],
    ...faceOff(),
    // 朝日。足もと。…だれも、何も 言わない（文を 足さない こと）
    ['flash'],
    ['look', C.x, C.y + 0.9],
    ...lit(C.x, C.y, 'warau'),
    ['wait', 3200, true],
    ['look', C.x, C.y],
    ['flag', C14D.party], ['unflag', C14D_MARK.half], ['unflag', C14D_MARK.full], ['sync'],
    ['bgm', C14D_TRACKS.party, { phase: 0 }],
    ...S(OW, 'おかわり、ある？'),
    ...S('みんな', 'ある！'),
    ...endSteps(true),
  ];
}
// どれを えらんでも、うれしい 返事
const bye = (t) => [...lit(27.8, 17.9, 'warau', 'left'), ...S(OW, t)];
// 祭りの おわり → スタッフロール → つぎの 日（歌の あとで 切れたら、食卓の 前の 線で ここから）
function endSteps(cont) {
  return [
    ...(cont ? [] : [['teleport', NOW, TP.feastSpot.x + 0.5, TP.feastSpot.y + 0.5, 'up'], ['followSeats', MY_SEATS]]),
    ['hideNpc', 'c14d_owan'], ['hideNpc', 'c14d_long'],
    ['fade', 'out'], ['wait', 700],
    ...lit(27.8, 17.9, '', 'right'),
    ['look', 28, 17.6],
    ['fade', 'in'],
    ...S('みんな', '「ごちそうさまでした！」'),
    ...S(OW, '…おそまつさまでした！'),
    ...N('日が高くなった。\nよごれたお皿が、山になっている。'),
    ...lit(27.8, 17.9, 'warau', 'right'),
    ...S(OW, '見て、見て！\n全部、よごれちゃった！'), // 第2幕「今日は、全部、よごれるんだよ！」
    ...N(`${OW}は、うれしそうにそでをまくった。`),
    ...S(SP, 'あらうの、手伝うよ。'),
    ...N('{name}も、布を一枚取った。\nとなりで、だれかがまた一枚取った。'),
    ...S(MU, 'つめたっ！　ちょっと、だれよ、\nわたしに、水をかけたの！'),
    ...S(NY, '…風のせいニャ。'),
    ...N('きゅっ。きゅっ。きゅっ。\n四百と十二枚は、あっという間だった。'),
    ['wait', 700],
    ...lit(27.8, 17.9, '', 'left'),
    ...S(OW, '…ねえ。あしたも、来る？'), // 第1幕の 夜・第2幕の 約束の 夜と 同じ
    ['choice', `${OW}が、こっちを、見ている。`, ['「うん。また、明日」', '「必ず、来るよ」', '「また、いつか、来るね」', 'だまって、うなずく'], [...[0, 1].map(() => bye('うん！\nじゃあ、出しておくね。みんなの、分。')), bye('うん！　いつでも、いいよ。\nみんなの分、出しておくね。…走らなくて、いいからね。'), bye('…うん！\nじゃあ、出しておくね。みんなの、分。')]],
    ['wait', 900],
    ['fade', 'out'],
    ['remove', 'ow'], ['remove', 'sh'], ['remove', 'gg'], ['hideNpc', 'qv_a9_host', false], ...CARTS.flatMap((_, i) => [['remove', `ct${i}`], ['remove', `cl${i}`]]), ...KEYS.map((k) => ['remove', `kk_${k}`]),
    ['bgm', C14D_TRACKS.roll],
    ['call', async (run) => { await run.runSteps([['roll', rollOf(run)]]); }],
    ['flag', C14D.act4], ['flag', C14D.clear], ...giveSteps(), ['objective', C14D_OBJ.act4], ['sync'], // ごほうびは しるしと いっしょに わたす（スタッフロールの とちゅうで 閉じても 失わない）
    ['hideNpc', 'c14d_owan', false], ['hideNpc', 'c14d_long', false], ...['kw', 'kb', 'kl', 'kf'].map((k) => ['hideNpc', `c14d_f_${k}`, false]),
    ['followSeats'], ['night'], ['look'],
    ['teleport', NOW, TP.child.x + 0.5, TP.child.y + 1.5, 'up'],
    ['bgm', C14D_TRACKS.party],
    ['fade', 'in'],
    ...N('次の日。\n…本当に、みんな、また来た。'),
    ...S(OW, 'おかえりなさい！　座って！\nいす…あ。今、一つ、空いたよ！'),
    ['bgm', C14D_TRACKS.title],
    ['chapter', C14D_TITLE.end, 'クリア！'],
    ...prizeSteps(),
    ['objective', C14D_OBJ.act4],
    ['bgm', 'resume'],
  ];
}
// ごほうび（品・乗り物は、戦いの 係が 作った 時だけ）。わたす（giveSteps）と 知らせる（prizeSteps）を 分ける
const PRIZE = { gold: 40000, item: ['star_shard', 12] };
function giveSteps() {
  return [['call', (run) => {
    const out = (run.prize14d = []), [id0, n0] = PRIZE.item;
    for (const m of run.everyone) {
      const c = m.char, id = wakeauOf(c.job); // その 人の 職業の 武器の 種類で 1つ（1人 1つ。shared/wakeau-gear.js）
      c.gold += PRIZE.gold;
      addItem(c, id0, n0);
      if (ITEMS[id] && !hasWakeau(c)) { addItem(c, id, 1); out.push(`${c.name}は、${ITEMS[id].name}をもらった！`); }
      if (VEHICLES[C14D_VEHICLE]) { c.vehicles = Array.isArray(c.vehicles) ? c.vehicles : []; if (!c.vehicles.includes(C14D_VEHICLE)) c.vehicles.push(C14D_VEHICLE); }
    }
    run.world.markDirty();
  }]];
}
function prizeSteps() {
  return [['call', (run) => {
    const [id, n] = PRIZE.item, say = (sfx, t) => { run.batch.push(['sfx', sfx]); run.say(t); };
    say('item', `${run.who()}は${PRIZE.gold}ゴールドを手に入れた！`);
    say('item', `${run.who()}は${ITEMS[id].name}を${n}個手に入れた！`);
    for (const t of run.prize14d || []) say('key', t);
    if (VEHICLES[C14D_VEHICLE]) say('key', `${run.who()}は${VEHICLES[C14D_VEHICLE].name}をもらった！\n（メニューの「乗り物」で、走る時に乗れる）`);
    say('sparkle', `★ ${run.owner.char.name}は、称号「${C14D_TITLE_NAME}」を手に入れた！\n（メニューの「クエスト」で見られる）`);
  }], ['sync']];
}
// スタッフロール（会った 人・家族の 一品・仲間・いっしょに いた 日）。['d', 一品] … 料理の 絵（client/ui/script.js）
export function rollOf(run) {
  const w = run.world, me = run.owner.char, dishes = familyDishes(w).slice(0, 12), pals = [...new Set((me.companions || []).map((q) => q.name || q.char?.name).filter(Boolean))].slice(0, 12);
  const f = me.flags, came = C14D_GUEST_KEYS.filter((k) => f[C14D_GUEST[k]]).map((k) => C14D_GUESTS[k].who), days = Math.max(1, Math.ceil((w.now() - (me.createdAt || w.now())) / 86400000));
  const rows = (l, n = 3) => { const out = []; for (let i = 0; i < l.length; i += n) out.push(['t', l.slice(i, i + n).join('・')]); return out; };
  return {
    dawn: true,
    lines: [
      ['h', '第1章「渡れない海」'], ['t', 'オルカじいさんと、家族の船'], ['t', '灯台守のトーマじい・人魚の長マリーネ'], ['t', 'スイばあと、ミオ'], ['s'],
      ['h', '第2章「四つの王国」'], ['t', KEYS.map((k) => C14C_KING[k]).slice(0, 2).join('・')], ['t', KEYS.map((k) => C14C_KING[k]).slice(2).join('・')], ['t', 'ワイダム・グリンチョ・ドラキュロン・ウエスティア'], ['s'],
      ['h', '第3章「わけあう日」'], ['t', `${GB}・${FF}・${GG}`], ['t', '荷物運びの、ポケット団'], ['t', `お皿の番の、${OW}`], ['s'],
      ...(came.length ? [['h', '招待状で、来てくれた人'], ...rows(came), ['s']] : []),
      ...(dishes.length ? [['h', '大皿の真ん中の、わが家の一品'], ...dishes.flatMap((d) => [['d', d.dish], ['t', `${d.name}の『${d.dish.n}』`]]), ['s']] : []),
      ...(pals.length ? [['h', '一緒に旅をした仲間'], ...rows(pals), ['s']] : []),
      ['h', 'そして、いつもとなりに'], ['t', 'ノクト・スピカ'], ['s'],
      ['t', `旅に出てから、${days}日`], ['s'],
      ['h', '遊んでくれた、家族のみんなへ'], ['t', 'ここまで、一緒に来てくれて、'], ['t', '本当に、ありがとう'], ['s'],
    ],
    end: '第4部　完',
    sub: '――ごちそうさまでした――',
  };
}

// ───── 今の 村の 人（第1〜3幕の 台本を つつむ）─────
const TALK = {
  c14a_musa: (x, has) => {
    if (x.flag(C14D.act4)) return [...S(MU, 'お皿を割ったら、\nつぐのは、わたしの仕事になったのよ。…金の線で。'), ['shop', 'c14a_stall']];
    if (x.flag(C14D.dish)) return [...S(MU, '迎えに行くんでしょ。\nあったかい物、持っていきなさいよ！'), ['shop', 'c14a_stall']];
    return [['choice', 'ムーサだ。', ['だれを呼ぼうか', '店を見る', 'やめる'], [[...S(MU, '名簿なら、作ってあるわよ。\n…○が、来てくれる人！'), ...listSteps(has)], [['shop', 'c14a_stall']], []]]];
  },
  c14a_koji: (x) => S(KO, x.flag(C14D.act4) ? 'スープの味見、四回目だ。\n…見ないふり、してくれよ。' : x.flag(C14D.dish) ? '明日の朝には、もっと、うまくなるぜ。\n…一人分、必ず、とっておくからな。' : '大なべは、磨いて、待ってるぜ。\n五人、来たら、教えてくれ！'),
  c14a_ratman: (x) => S(GB, x.flag(C14D.act4) ? 'よごれた皿は、おれさまが、運ぶ！\n…なめてねえよ。きれいにしてるだけだ。' : 'おれさまは、いすを、磨いてるんでい。\n四百と、十二きゃくだ。…今、九きゃく目。'),
};
// お城・町の 王（わけあう日の あと）
const KING_NPC = { c12c_king: [KW, '毎朝、谷へ、魚を届けておるのじゃ。', '…兵には、内緒じゃぞ。\n魚くさいと、ばれるがのう。'], c13a_king: [KB, '近ごろ、一人で食うパンは、\n少し、大きすぎるのじゃ。'], c13b_queen: [KL, '来年の招待状を、もう、書きましたの。', '…弱気な所は、消しましたわ。'], c13c_king: [KF, '谷の風車が、よう回っておるじゃろう。', '…毎朝、ここから、風を送っておるのじゃ。'] };

// 食卓を しらべた 時（第1幕の 席ごとの 台本）: 祭りの 間は 祭りの ことば
const SEATS_AT = ['c14a_wet', 'c14a_lampseat', 'c14a_bowl', ...Array.from({ length: 18 }, (_, i) => `c14a_table${i + 1}`)];
const WRAPPED = [...Object.keys(GUEST_WRAP), ...Object.keys(TALK), ...Object.keys(KING_NPC), ...SEATS_AT, 'c14a_big'];
export function c14dScripts(open, OLD = {}) {
  const old = (id, x) => (OLD[id] ? OLD[id](x) : []);
  const has = (x) => (f) => x.flag(f);
  const canPrep = (x) => x.flag(C14D.start) && !x.flag(C14D.invite) && guestCount14d(has(x)) >= C14D_GUEST_MIN;
  const canSing = (x) => x.flag(C14D.invite) && !x.flag(C14D.dish) && (x.flag(C14D_MARK.pot) || x.flag(C14D.prep));
  const out = {
    ...deepScripts(C14D_OBJ.deep),
    ...folkScripts(),
    c14d_big_event: (x) => {
      if (!open || !x.flag(C14D.deep) || x.flag(C14D.big)) return [];
      return x.flag(C14D_MARK.won) ? afterBig() : [markTalk(), ...bigScene(!x.c?.[SEEN])];
    },
    c14d_party_event: (x) => {
      if (!open || !x.flag(C14D.big) || x.flag(C14D.act4)) return [];
      return x.flag(C14D.party) ? endSteps(false) : [dawnCall()];
    },
    c14d_sing_event: (x) => (open && canSing(x) ? singSteps(x.flag(C14D.prep)) : []),
    ...Object.fromEntries(Object.entries(TALK).map(([id, f]) => [id, (x) => {
      if (!open || !x.flag(C14D_NEED)) return old(id, x);
      if (!x.flag(C14D.start)) return startScene();
      if (canPrep(x)) return prepStart();
      if (canSing(x)) return singSteps(x.flag(C14D.prep));
      return f(x, has(x));
    }])),
    ...Object.fromEntries(Object.entries(KING_NPC).map(([id, [who, ...l]]) => [id, (x) => (open && x.flag(C14D.act4) ? S(who, ...l) : old(id, x))])),
    ...Object.fromEntries(Object.entries(GUEST_WRAP).map(([id, k]) => { const f = guestScript(k, OLD[id]); return [id, (x) => (open ? f(x) : old(id, x))]; })),
  };
  const fest = (x) => open && x.flag(C14D_MARK.fest);
  SEATS_AT.forEach((id, i) => { out[id] = (x) => (fest(x) ? tableTalk(id === 'c14a_wet' ? 'yours' : `table${(i % 4) + 1}`) : old(id, x)); });
  out.c14a_big = (x) => { const st = old('c14a_big', x); return fest(x) ? [...N('大皿だ。取っても取っても、だれかが足していく。\n時の砂時計が、小さく鳴った。'), ...(st[0]?.[0] === 'say' ? st.slice(1) : st)] : st; };
  for (const id of WRAPPED) if (OLD[id]) for (const p of ['split', 'splitIf', 'storyIf', 'sameMap', 'sideWrapped']) if (OLD[id][p] !== undefined) out[id][p] = OLD[id][p];
  // 招待状は 手分けして 配れる（もとが 物語の 台本の 人でも、リーダーが そばに いなくて よい）
  for (const id of Object.keys(GUEST_WRAP)) { const was = out[id].splitIf; out[id].splitIf = (x) => (open && x.flag(C14D.start)) || !!was?.(x); }
  // 物語の 場面は、その 場に いる 家族みんなで（リーダーが べつの 所に いても 進む）
  const story = (id, when) => { const f = out[id], was = f.storyIf; f.split = true; f.storyIf = (x) => (open && when(x)) || !!was?.(x); };
  for (const id of Object.keys(TALK)) story(id, (x) => (x.flag(C14D_NEED) && !x.flag(C14D.start)) || canPrep(x) || canSing(x));
  for (const id of ['c14d_big_event', 'c14d_party_event', 'c14d_sing_event', 'c14d_last_book']) out[id].split = true;
  return out;
}
const SEEN = '__c14dBigSeen';
const markTalk = () => ['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN, { value: true, enumerable: false, configurable: true, writable: true }); }];

export const CH14D_STORY_SCRIPTS = ['c14d_big_event', 'c14d_party_event', 'c14d_sing_event', 'c14d_last_book'];

// ───── 目標の 行き先・ひとこと・すすみぐあい ─────
const to = (map, p, unless) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}) });
const KOJI = { npc: 'c14a_koji' };
const TO_VALLEY = [to(C14A_LAKE, LAKE_POS14A.out[0]), to(C14A_MAP.road, ROAD_POS14A.south[0])];
const DOWN = [...TO_VALLEY, to(NOW, TP.mist[0]), to(C14D_FOOT, FOOT_POS14D.stair[0]), to(C14D_MAP.deep1, D1.down[0])];
export const CH14D_OBJECTIVE_TARGETS = {
  [C14D_OBJ.go]: [{ npc: 'c14a_musa' }],
  ...Object.fromEntries(INVITE_LEFT.map((t) => [t, C14D_GUEST_KEYS.map((k) => ({ npc: C14D_GUESTS[k].npc, unless: C14D_GUEST[k] }))])),
  [C14D_OBJ.invited]: [KOJI],
  [C14D_OBJ.invite]: [{ npc: 'c14d_pot' }],
  [C14D_OBJ.prep]: [KOJI],
  [C14D_OBJ.dish]: [...DOWN, to(DEEP2, { x: D2.book.x, y: D2.book.y + 1 })],
  [C14D_OBJ.deep]: [...DOWN, to(DEEP2, { x: 12, y: D2.scene.y })],
  [C14D_OBJ.big]: [...TO_VALLEY, to(NOW, { x: TP.feast.x + 11, y: TP.feast.y })],
  [C14D_OBJ.act4]: [{ npc: 'c14d_owan' }],
};
const T4 = (self, bold, kind, kid4) => ({ self, bold, kind, kid: kid4 });
const LEFT_TALK = T4('会いたい人から、順番に、行ってみよう。', 'まずは、あいつを呼ぼうぜ！　ルーラで、ひとっ飛びだ！', '迷ったら、ムーサさんの名簿を、見せてもらいましょう。', 'みんなに、おてがみ、くばるの！');
export const CH14D_OBJECTIVE_TALK = {
  [C14D_OBJ.go]: T4('みんなで、招待状を書くらしい。村へ行こう。', '字は苦手だ！　…絵なら、かけるぜ！', 'ムーサさんが、紙を用意してくれていますよ。', 'おてがみ、かく！　いっぱい、かく！'),
  ...Object.fromEntries(INVITE_LEFT.map((t) => [t, LEFT_TALK])),
  [C14D_OBJ.invited]: T4('五人、そろった。コージに、知らせよう。', '仕込みだ、仕込みだ！　味見は、任せろ！', '大なべの支度が、できているそうです。', 'おなべ、おおきいかな？'),
  [C14D_OBJ.invite]: T4('水と、まきと、野菜。手分けして運ぼう。', '力仕事なら、おれの出番だぜ！', '最後に、よくまぜるのを、忘れずに。', 'ぐるぐるって、するの、すき！'),
  [C14D_OBJ.prep]: T4('大皿に乗せる、わが家の一品を、決めよう。', '肉だ、肉！　…いや、魚も、いいな！', 'コージさんが、待っていますよ。', 'わたしの、おりょうり、なににしよう！'),
  [C14D_OBJ.dish]: T4('谷の奥から、下へ下りられる。…静かに行こう。', '一番下まで、迎えに行くぜ！', 'お皿が、たくさん、ならんでいるそうですよ。', 'かいだん、いち、に、さん…'),
  [C14D_OBJ.deep]: T4('門が開いた。…一緒に、行こう。', '手ぶらじゃ、ないぜ。一品が、ある！', 'ゆっくりで、いいですよ。みんな、一緒です。', 'わたしのごはん、わけてあげる！'),
  [C14D_OBJ.big]: T4('夜明けだ。長い食卓へ、もどろう。', '早く行こうぜ！　始まっちまう！', '席は、もう、出してあるそうです。', 'あさごはん、みんなで、たべるの！'),
  [C14D_OBJ.act4]: T4('さて、次は、どこへ行こうか。', 'どこへでも、行けるぜ！　腹いっぱいだしな！', 'たまには、谷の村へも、帰りましょうね。', 'つぎは、どこに、いくの？　どこでも、いいよ！'),
};
const inviting = (n) => (c) => !!c.flags?.[C14D.start] && Math.min(C14D_GUEST_MIN, guestCount14d((f) => !!c.flags?.[f])) === n;
export const CH14D_PROGRESS = [
  [C14D_NEED, C14D_OBJ.go],
  ...[0, 1, 2, 3, 4].map((n) => [inviting(n), INVITE_LEFT[n]]),
  [inviting(C14D_GUEST_MIN), INVITE_DONE],
  ...['invite', 'prep', 'dish', 'deep', 'big', 'act4'].map((k) => [C14D[k], C14D_OBJ[k]]),
];

// ───── story-c14.js の applyCh14 から: だいほんを まぜる（第3幕の あと）─────
const OLD = new WeakMap();
export function applyCh14d(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  const old = Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]?.c14dWrap ? OLD.get(SCRIPTS)?.[k] : SCRIPTS[k]]));
  OLD.set(SCRIPTS, old);
  const add = c14dScripts(open, old);
  for (const k of WRAPPED) add[k].c14dWrap = true;
  Object.assign(SCRIPTS, add);
  for (const id of CH14D_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
mergeBossHints({}, { retry: { [C14D_BATTLE.big]: 'c14d_big_event' }, who: { [C14D_BATTLE.big]: NO } });
