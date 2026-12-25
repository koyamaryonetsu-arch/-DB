// 第5部 第2章「燃える氷」第1幕「熱いおとなり、寒いおとなり」（第156回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch2.md。芯「ちがうから、となりに いる」）
//   0 太鼓の 村（c16a_start）→ 北への 道。左の 風で くしゃみ・右の 風で くしゃみ → 1 半分の 谷（c16a_valley）・名前（c16a_name）
//   → 2 湯を さがす・湯かげん（遊びは world/qv-scenes-c16a.js）→ 湯が できた 夜（c16a_bath）→ 3 ドコの 話（c16a_drum）→ 4 湯気の 洞くつ・ノボセ（c16a_cave）→ 5 星の 落ちた 穴（c16_act1）
// きまり: 落ちた 星が 何か・鉄の 足跡の 主・相棒の 卵の わけは 書かない。ノボセは わるくない（のぼせて いる だけ）。湯気の 色は「熱い」「冷たい」を 必ず いっしょに 言う
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C15C_MAP } from '../maps/c15c-flags.js';
import { C15D_HOOKS } from './story-c15d.js'; // 丘の 話を 見のがした 人は、旅立ちの 前に 続きを 聞ける
import { C16A, C16A_NEED, C16A_GO_OBJ, C16A_MAP, C16A_BATTLE, C16A_TRACKS, C16A_ACT_TITLE } from '../maps/c16a-flags.js';
import { C16A_MARK, C16A_SHOP } from '../maps/c16a-names.js';
import { ROAD_POS16A as R, VAL_POS16A as V, CAVE_POS16A as K } from '../maps/c16a-rows.js';
import { D } from './story-c15c.js';
import { C16A_FUN } from './items-c16a.js';
import { ITEMS } from './items.js';
import { addItem } from '../stats.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU;
const VIL = C15C_MAP.village, { road: ROAD, valley: VAL, cave_1: CV1, cave_2: CV2 } = C16A_MAP;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // ここまでの 文を 読み終わってから しるし（先に 付くと、読む とちゅうで 切れた 時に 場面が とぶ）。品は しるしの すぐ あとに おく（前に おくと 2回、間に 文を はさむと 0回に なる ことが ある）
const bd = (x, y, dir = 'down', mood = '') => ['actor', 'bd', { sprite: `c15_buddy_4${mood ? `_${mood}` : ''}`, x, y, dir }];
const act = (id, sprite, x, y, dir = 'down', o = {}) => ['actor', id, { sprite, x, y, dir, ...o }];
const snow = (on) => (on ? act('snow16', 'c15dx_sky', V.edge.x, V.edge.y, 'down', { shadow: false }) : ['remove', 'snow16']); // いっしょに いる 人 みんなの 右がわにだけ 雪が つもる（render/c16a-snow.js）

export const C16A_TITLE = { chapter: '第2章　燃える氷', act: `第1幕　${C16A_ACT_TITLE}` };
export const C16A_OBJ = {
  go: C16A_GO_OBJ,
  start: '赤い山と青い山の間へ、行こう',
  valley: '谷の真ん中で、野営の用意をしよう',
  name: '谷の真ん中で、温かい所を探そう',
  dig: '二つの川で、いい湯にしよう',
  bath: '野営地で、ドコの話を聞こう',
  drum: '谷の西の洞窟へ、行ってみよう',
  cave: '谷の北を、見に行こう',
  act1: '二つの山へ、下りる道を探そう…（続きはアップデートで！）',
};
export const C16A_OBJ_ALL = Object.values(C16A_OBJ);
const ORDER = [[C16A.act1, 'act1'], [C16A.cave, 'cave'], [C16A.drum, 'drum'], [C16A.bath, 'bath'], [C16A_MARK.dig, 'dig'], [C16A.name, 'name'], [C16A.valley, 'valley'], [C16A.start, 'start']];
export const C16A_NEXT = { obj: null }; // 第2幕・第3幕が 開いて いる 時の、幕の あとの 目標（山の 側が 開いた 時に 入れる）
export const objective16a = (has) => (has(C16A.act1) && C16A_NEXT.obj) || C16A_OBJ[ORDER.find(([f]) => has(f))?.[1] || 'go'];
const objStep = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objective16a((f) => !!c.flags?.[f])]]); }];

// 見た目の 品 6こ（C16A_FUN。別々の 所で 1つずつ・いっしょに いる 人 みんな・1人 1回。c.quests.c16aFun に 1ビットずつ）
//   はんぶんこの 服 … さかい目の 小さな 竜 / 手ぬぐい … はじめて 湯に 入った 時 / 湯おけの かぶと … 湯おけの 山 / つららの かんむり … 毛の 長い 竜の 子 / 牛乳・ぬいぐるみ … ドコ（幕の あと）
const gotBit = (c, id) => !!((Number(c?.quests?.c16aFun) || 0) & (1 << C16A_FUN.indexOf(id)));
export const giveFun16a = (id) => ['call', async (run) => {
  const need = run.everyone.filter((m) => !gotBit(m.char, id));
  if (!need.length) return;
  for (const m of need) (m.char.quests ||= {}).c16aFun = (Number(m.char.quests.c16aFun) || 0) | (1 << C16A_FUN.indexOf(id));
  for (const m of need) addItem(m.char, id, 1);
  run.batch.push(['sfx', 'item']); run.say(`${need.length === run.everyone.length ? run.who() : need.map((m) => m.char.name).join('と')}は${ITEMS[id]?.name || id}を手に入れた！`);
  run.world.markDirty();
}];
const gotFun = (x, id) => gotBit(x.c, id);

// ───── 0 北へ ─────
const startScene = () => [
  ['night', 'day'], ...N('朝。{buddy}が起きてからずっと\n北ばかり見ている。'),
  ...S(CZ, '赤い山と、青い山の間…。\n地図は、まだ、真っ白です。'),
  ...D('oodon', 'あの間には、だれも住まん。\n暑い日と寒い日が、一度に来るのだ。'),
  ...S(NO, '上着は、いるのか？\nいらないのか？'),
  ...S(SP, '両方、持っていこう！'),
  ...D('doko', 'ドコも、後から行く！\n一番大きな太鼓、かついで行く！'),
  ...D('oodon', '…小さい方に、しておけ。'),
  ...mark(C16A.start), objStep(),
  ['bgm', C16A_TRACKS.valley], ['chapter', C16A_TITLE.chapter, C16A_TITLE.act],
  ['fade', 'out'], ['teleport', ROAD, R.arrive.x + 0.5, R.arrive.y + 0.5, 'up'], ['night'], ['fade', 'in'], ['bgm', 'resume'],
];
const hotScene = () => [
  ...N('左から来る風が熱い。\n{buddy}が左を向いた。'),
  ['wait', 400], ['sfx', 'c15_horn'], ['shake'], ...N('はーっくしゅん！'),
  ...S(NO, '熱くて、くしゃみをするやつがいるか。'),
  ...mark(C16A_MARK.hot),
];
const coldScene = () => [
  ...N('今度は、右から来る風が冷たい。\n{buddy}が右を向いた。'),
  ['wait', 400], ['sfx', 'c15_horn'], ['shake'], ...N('はーーっくしゅん！'),
  ...S(SP, '左もくしゃみ、右もくしゃみ！'),
  ...S(CZ, '赤い山は左、青い山は右。\n…丘から見たのと、同じです。'),
  ...mark(C16A_MARK.cold),
];

// ───── 1 半分の 谷 ─────
const seeScene = () => {
  const x = V.edge.x + 0.5, y = V.edge.y;
  return [
    ['fade', 'out'], ['night', 'day'], ['look', x, y - 7], ['wait', 500], ['fade', 'in'], ['wait', 900], // 谷へ 着く 場面は、名前を 付ける まで ずっと 昼
    ...N('景色が真ん中で\n半分に分かれている。'),
    ...S(CZ, '左は、夏です。\n右は、…冬です。'),
    ...S(NO, '何を言って…。\n……本当だな。'),
    ['fade', 'out'], ['teleport', VAL, x, y, 'down'], ['look', x, y - 0.6], ['guestHide', true], bd(x - 2.7, y - 0.4, 'down'), snow(true), ['wait', 500], ['fade', 'in'], ['wait', 900],
    ...N('さかい目をまたいで立ってみた。\n右の肩にだけ、雪がつもった。'),
    ...S(SP, '見て見て！\n半分だけ、雪だるま！'),
    ...S(NO, '笑ってるがな。\nお前も、半分だぞ。'),
    ...N('{buddy}は左の鼻から湯気\n右の鼻から、つららを出した。'),
    ...S(CZ, 'わ、わたしの地図も、\n半分だけ、凍ってます！'),
    ['wait', 600], snow(false), ['look', V.napper.x + 0.5, V.napper.y], ['wait', 700],
    ...N('そのさかい目の真ん中で\n小さな竜が丸くなって寝ている。'),
    ...S(SP, '…ここが、一番いいんだって。'),
    ...S(NO, '決まりだ。おれたちも、ここで寝る。\n暑ければ右、寒ければ左へ転がれ。'),
    ['fade', 'out'], ['look'], ['remove', 'bd'], ['guestHide', false], ['wait', 300], ['fade', 'in'], ...mark(C16A.valley), objStep(),
    ...nameScene(),
  ];
};
const nameScene = () => [
  ...S(SP, 'じゃあ、名前！\nこの谷の名前、何にする？'),
  ['nameLand', 'valley1', {}],
  ['sfx', 'item'], ...N('「{n:valley1}」。\n地図に、新しい名前がのった。'),
  ...S(CZ, '半分に折っても、読めるように、\n真ん中に、書きますね。'),
  ...N('{buddy}が、くんくんと\n地面のにおいをかぎ始めた。'),
  ...S(NO, '真ん中の川と川の間だけ、\n雪が溶けてるな。…下に、何かある。'),
  ...mark(C16A.name), objStep(),
  ['fade', 'out'], ['night'], ['wait', 300], ['fade', 'in'],
];

// ───── 2 湯かげん ─────
const digCold = () => [['sfx', 'splash'], ...N('ざぶん！\n氷みたいな水が吹き出した。'), ...S(SP, 'つっ、つめ、つめたーい！')];
const digHot = () => [['sfx', 'splash'], ...N('ごぼごぼ、ぶしゅーっ！\n今度は、熱い湯だ。'), ...S(NO, 'あちっ！　…おれは、平気だ。\n平気だと、言ってるだろ。')];
const digWarm = () => [
  ['sfx', 'c15_dondoko'], ['shake'],
  ...N('ごごご…。\n{buddy}の鼻の先で、地面がへこんだ。'),
  ...mark(C16A_MARK.dig), objStep(), ['call', async (run) => { for (const p of run.parts) C16A_HOOKS.shore?.(run.world, p); }], // 湯に なる マスに 立って いる 人は 岸へ
  ...S(CZ, '底が、つながってます！\n赤い川と、青い川の、両方と！'),
  ...S(NO, '川のせきを、少しずつ開けよう。\n熱ければ青、冷たければ赤だ。'),
];
const bathScene = () => {
  const x = V.bath.x + 0.5, y = V.bath.y;
  return [
    ['look', x, y + 1], ['sfx', 'sparkle'], ['wait', 900],
    ...N('赤い川と青い川が\n湯の中で、くるりと混ざった。'),
    ...S(NO, '…熱いと、言うつもりだったんだが。\nちょうど、いいな。'),
    ...S(SP, 'ふはあー。\n熱い山さんも、寒い山さんも、すごい！'),
    ...S(CZ, 'どっちか一つだと、\nこのお湯には、ならないんですね…。'),
    ['fade', 'out'], ...mark(C16A.bath), ...nightScene(),
  ];
};
const nightScene = () => { // ここの とちゅうで 切れたら、谷で 夜の はじめから（world/qv-scenes-c16a.js）
  const x = V.bath.x + 0.5, y = V.bath.y;
  return [
    ['fade', 'out'], ['night', 'night'], ['hideNpc', 'c16a_bather'], ['hideNpc', 'c16a_bather_kid'], ['hideNpc', 'c16a_doko'],
    ['guestHide', true], ['teleport', VAL, x - 3.4, y - 3.2, 'right'], ['look', x, y - 1.2], bd(x - 5.4, y - 1.4, 'right'), ['wait', 700], ['fade', 'in'],
    ...N('夜。\nたき火のそばで、服をかわかした。'),
    ['sfx', 'splash'], ['wait', 500],
    ...N('ちゃぷん。\n…だれも、入っていないのに。'),
    act('ba', 'c16a_bather', x + 1, y + 0.6, 'down', { shadow: false }), ['wait', 900],
    ...S(SP, '（…しーっ）'),
    ...N('毛の長い大きな竜が\n湯の中で、目を細めていた。'),
    act('bk', 'c16a_bather_kid', x - 1.4, y + 1.2, 'down', { shadow: false }), ['sfx', 'splash'], ['wait', 700],
    ...N('小さいのも、いた。\nこちらを見て、鼻まで、もぐった。'),
    ...N('大きな竜が、長い長い息をはいて\n谷じゅうの湯気がゆれた。'),
    ...S(NO, '…一番乗りを、取られたな。'),
    ['wait', 600], ['fade', 'out'], ['remove', 'ba'], ['remove', 'bk'], ['remove', 'bd'], ...['c16a_bather', 'c16a_bather_kid', 'c16a_doko'].map((k) => ['hideNpc', k, false]), ['guestHide', false], ['look'], ['heal'], ['night', 'day'], ['wait', 500], ...mark(C16A_MARK.night), objStep(), ['fade', 'in'],
    ...N('朝。\n太鼓の音が、谷に近づいてきた。'), ['night'],
  ];
};

// ───── 3 ドコの 話 ─────
const drumScene = () => [
  ...D('doko', '着いたー！　小さい方のはずなのに、\n重かったー！'),
  ...S(SP, 'ドコ、鼻が赤いよ。'),
  ...D('doko', '左の耳は、あせかいてる！'),
  ...D('doko', 'あのね、村に、谷の太鼓があるの。\nだれも、わけを知らない太鼓。'),
  ['sfx', 'c15_dondoko'], ['wait', 900], ...N('ドン、ドコ、ドン。'),
  ...D('doko', '赤い山が、息をすう。\n青い山が、息をはく。', '二つそろって、谷がねむる。\n…っていう、太鼓！'),
  ...S(CZ, '山が、息を…。\nあっ、待ってください。'),
  ...S(CZ, 'お湯の温度です。昨日は、熱め。\n今朝は、ぬるめ。毎日、ちがいます。'),
  ...S(NO, '息が、合ってないのか。\nあの、二つの山の。'),
  ['wait', 500], ['sfx', 'c15_stomp'], ['shake'], ...N('ぼふっ。\n西のがけから、湯気が吹き出した。'),
  ...S(SP, 'だれか、いる！\n「のぼー」って、聞こえた！'),
  ...S(NO, '「のぼー」って、何だ。'),
  ...mark(C16A.drum), objStep(),
];

// ───── 4 湯気の 洞くつ・ノボセ ─────
const no = (x, y, art = '') => act('no', `monf:${C16A_BATTLE.nobose}${art ? `~${art}` : ''}@132`, x, y, 'down');
const noboseScene = (first) => {
  const { x, y } = K.boss, talk = first ? [
    ...N('湯気の奥に\n白くて長いものがういている。'),
    ...S(SP, '竜だ…！\nお顔が、真っ赤だよ？'),
    ...N('「のぼー…。\nのぼー……せた」'),
    ...S(CZ, 'お湯に、入りすぎた顔です！\nわたしも、よく、あの顔に！'),
    ...S(NO, 'おこってるんじゃ、ないんだな。\n自分で、出られなくなったのか。'),
    ...N('竜がふらふらと首を回した。\n熱い湯気と、冷たい湯気がうずをまく。'),
    ...S(CZ, '熱い湯気なら、冷やして！\n冷たい湯気なら、温めてください！'),
    ...S(NO, '湯かげんか。\nそれなら、昨日、さんざんやった！'),
  ] : [...S(NO, '熱い湯気は冷やす。冷たい湯気は温める。\nそれだけだ。行くぞ！')];
  return [
    ['guestHide', true], ['look', x + 0.5, y + 2], no(x + 0.5, y), ['wait', 700], ...talk,
    ['sync'], see, ['showMon', C16A_BATTLE.nobose], ['battle', C16A_BATTLE.nobose], ['showMon', null], ['flag', C16A_MARK.won], ['sync'], ...afterNobose(),
  ];
};
const afterNobose = () => {
  const { x, y } = K.boss;
  return [
    ['guestHide', true], ['look', x + 0.5, y + 2], no(x + 0.5, y, 'calm'), ['wait', 600],
    ...N('ふうーーっ。\n竜が、長い息をはいた。'),
    ...N('真っ赤だった顔が\nほんのり、桃色になっている。'),
    ...S(SP, 'いいお湯だった？'),
    ...N('「…のぼー」'),
    ...S(CZ, 'あっちが熱くなったり、\nこっちが冷たくなったり、したんです。', 'この子だって、\nどうしていいか、分からなかったんですよ。'),
    ...mark(C16A.cave), ['item', 'land_shard', 16, 'away'], ['item', 'silver_shard', 16, 'away'], objStep(),
    ['fade', 'out'], ['remove', 'no'], ['guestHide', false], ['look'], ['teleport', VAL, V.caveIn.x + 0.5, V.caveIn.y + 1.5, 'down'], ['wait', 500], ['fade', 'in'],
    ...N('外へ出ると、谷の空気が\nすっきりと、すんでいた。'),
    ...S(CZ, '見てください！\n谷の北の湯気が、晴れてます！'),
    ['look', V.hole.x + 0.5, V.hole.y + 4], ['wait', 1600],
    ...S(NO, '…何だ、あれは。\n地面が、無いぞ。'), ['look'],
  ];
};

// ───── 5 星の 落ちた 穴 ─────
const mistScene = () => [...N('この先は真っ白な湯気で\n何も見えない。'), ...S(NO, '一歩先が、がけかもしれん。\n今は、やめておこう。'), ['teleport', VAL, V.holeStand.x + 0.5, V.holeStand.y + 3.6, 'down']];
const holeScene = () => {
  const { x, y } = V.hole, h = V.holeStand;
  return [
    ['bgm', null], ['fade', 'out'], ['guestHide', true], ['teleport', VAL, h.x + 0.5, h.y, 'up'], bd(h.x + 3.4, h.y - 0.2, 'up'), ['look', x + 0.5, y + 3.4], ['wait', 500], ['fade', 'in'], ['wait', 700],
    ...N('大きな、丸い穴があいていた。\n底は見えない。'),
    ...N('下の方から青い光が\nゆっくり、上がってくる。'),
    ...S(SP, '…落ちた星だ。\nここに、入っていったんだ。'),
    ['look', V.iron[0][0] + 1, V.iron[0][1] - 0.6], ['wait', 900],
    ...S(CZ, '…足跡が、あります。\n四角い、足跡です。'),
    ...N('四角い足跡は\n穴のふちで止まっていなかった。'),
    ...S(NO, '…下りたのか。\nここを、自分の足で。'),
    ['look', h.x + 2.4, h.y - 1.4], ['wait', 600], ['sfx', 'c15_kyu'],
    ...N('{buddy}が穴に顔を近づけた。\n長い間、動かなかった。'),
    ...S(SP, '……{buddy}？'),
    ['wait', 700], bd(h.x + 3.4, h.y - 0.2, 'left'), ...N('振り向いて、いつもの顔で\nきゅう、と鳴いた。'),
    ...S(NO, 'ここからは、深すぎるな。\nほかに、道は…。'),
    ...S(CZ, '…あの、地面の音を、聞いてください。\n赤い山からも、青い山からも、同じ音が。'),
    ['sfx', 'c15_don_far'], ['wait', 1100], ['sfx', 'c15_don_far'], ['wait', 900],
    ...S(CZ, '二つの山の根が、この穴の下まで、\n伸びてるんです。きっと。'),
    ...S(SP, 'じゃあ、お山から下りられる？'),
    ['choice', '熱いお山と、寒いお山。どっちから行く？', ['赤い山！', '青い山！', 'まずは、お湯！'], [
      S(NO, '上着は、いらないな。\n…いや、帰りに、いるか。'),
      S(NO, '手袋がいるな。\n…今は、汗だくだが。'),
      S(NO, '…賛成だ。\n考えるのは、湯の中でもできる。'),
    ]],
    act('far16', 'c15dx_sky', h.x + 0.5, h.y, 'down', { shadow: false }), ['look', h.x + 0.5, h.y - 3], ['wait', 1800],
    ...N('湯気の向こうで、赤い山と青い山が\n並んで、こちらを見下ろしていた。'),
    ['wait', 500], ['chapter', C16A_TITLE.act, '完'],
    ['fade', 'out'], ['remove', 'bd'], ['remove', 'far16'], ['guestHide', false], ['look'], ['wait', 300], ...mark(C16A.act1), objStep(), ['fade', 'in'], ['bgm', 'resume'],
    ['item', 'star_shard', 18, 'away'], ['item', 'land_shard', 18, 'away'], // 切れて いる 人にも
  ];
};

// ───── 谷の 人・物 ─────
const wayBack = () => [['choice', '南の道を通って、太鼓の村へもどる？', ['村へもどる', 'やめておく'], [[['fade', 'out'], ['teleport', VIL, 22.5, 9.5, 'down'], ['fade', 'in']], []]]];
const goNorth = () => [['choice', '北への道へ、出かける？', ['出かける', 'やめておく'], [[['fade', 'out'], ['teleport', ROAD, R.arrive.x + 0.5, R.arrive.y + 0.5, 'up'], ['fade', 'in']], []]]];
const rest = (after = []) => ['choice', '少し、休んでいく？', ['休む', 'やめる'], [[['fade', 'out'], ['sfx', 'heal'], ['heal'], ['wait', 700], ['fade', 'in'], ...after], []]];
const doko = (x) => {
  if (!x.flag(C16A.drum)) return drumScene();
  const say = x.flag('c16d_name') ? '二つの山と、三人で合奏だよ！\nドコだけ、時々ずれるの！' : x.flag(C16A.act1) ? 'わたしね、ここの温泉番になる！\n左の耳だけ、日焼けしたけど！' : x.flag(C16A.cave) ? 'のぼーって子、寝てたよ！\nすっごく、いい顔で！' : '「のぼー」って、聞こえるたびに、\nお湯が、熱くなるの！';
  const gift = !x.flag(C16A.act1) ? [] : !gotFun(x, 'c16af_milk') ? [...D('doko', 'お湯の後は、これ！\n冬の方に置いておくと、冷えるの！'), giveFun16a('c16af_milk')] : !gotFun(x, 'c16af_yugemaru') ? [...D('doko', '丸い湯気の子、作ってみた！\nだいて寝ると、ぽかぽか！'), giveFun16a('c16af_yugemaru')] : [];
  return [...D('doko', say), ...gift];
};

export const C16A_HOOKS = { digCold, digHot, digWarm, bathScene, nightScene };
const SEEN = '__c16aNobose';
const see = ['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN, { value: true, enumerable: false, configurable: true, writable: true }); }];
export function c16aScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c16a_start_event: on((x) => (!x.flag(C16A_NEED) || x.flag(C16A.start) ? [] : C15D_HOOKS.missOf(x) ? C15D_HOOKS.missAsk(x, startScene()) : startScene())),
    c16a_hot_event: on((x) => (x.flag(C16A.start) && !x.flag(C16A_MARK.hot) ? hotScene() : [])),
    c16a_cold_event: on((x) => (x.flag(C16A.start) && !x.flag(C16A_MARK.cold) ? coldScene() : [])),
    c16a_see_event: on((x) => (!x.flag(C16A.start) || x.flag(C16A.name) ? [] : x.flag(C16A.valley) ? nameScene() : seeScene())),
    c16a_doko: on((x) => (x.flag(C16A.bath) ? doko(x) : [])),
    c16a_nobose_event: on((x) => (!x.flag(C16A.drum) || x.flag(C16A.cave) ? [] : x.flag(C16A_MARK.won) ? afterNobose() : noboseScene(!x.c?.[SEEN]))),
    c16a_hole_event: on((x) => (x.flag(C16A.act1) ? [] : x.flag(C16A.cave) ? holeScene() : mistScene())),
    c16a_north: on(goNorth),
    c16a_x_cave: on(() => N('がけの割れ目から\n温かい湯気が、もれている。')),
    c16a_x_west: on(() => N('赤い山のふもとへ、道が続いている。\n足の裏が、温かい。')),
    c16a_x_east: on(() => N('青い山のふもとへ、道が続いている。\n鼻の先が、冷たい。')),
    c16a_x_bath: on((x) => [...N('ちょうどいい湯だ。'), rest(gotFun(x, 'c16af_towel') ? [] : [...N('湯上がりの頭に\n手ぬぐいを、乗せてみた。'), giveFun16a('c16af_towel')])]),
    c16a_x_bather: on((x) => N(x.flag(C16A.cave) ? '大きな竜が、少し横へ動いた。\nとなりが、一人分あいた。' : '大きな竜は目を細めている。\nまつ毛に、しずくがついている。')),
    c16a_x_kid: on((x) => (!x.flag(C16A.cave) ? N('小さな竜は、鼻まで湯にもぐった。\nぶくぶくぶく。') : gotFun(x, 'c16af_tsurara') ? N('小さな竜が、しっぽで\nお湯をぴちゃぴちゃしている。') : [...N('小さな竜が、つららを持ってきた。\n頭に、乗せてくれた。'), giveFun16a('c16af_tsurara')])),
    c16a_x_napper: on((x) => (gotFun(x, 'c16af_half') ? N('左の寝返りで、花びらが散った。\n右の寝返りで、雪がまった。') : [...N('寝ている竜の下に\n何か、しいてある。…服だ。'), ...N('そっと引っ張ると、左は夏服\n右は冬服だった。'), giveFun16a('c16af_half')])),
    c16a_x_stall: on((x) => (x.flag(C16A.bath) && !x.flag(C16A.drum) ? doko(x) : x.flag(C16A.bath) ? [['shop', C16A_SHOP]] : N('屋台の柱に、荷物がかけてある。\n…まだ、店番がいない。'))),
    c16a_x_sign: on(() => [...N('「{n:valley1}」\n左＝夏　右＝冬'), ...wayBack()]),
    c16a_x_oke: on((x) => (!x.flag(C16A.bath) || gotFun(x, 'c16af_oke') ? N('湯おけが、きれいに積んである。') : [...N('湯おけが一つ、転がっている。\n頭に、ぴったりだった。'), giveFun16a('c16af_oke')])),
    c16a_x_towel: on(() => N('左の手ぬぐいは、かわいている。\n右の手ぬぐいは、凍っている。')),
    c16a_x_tent: on((x) => (x.flag(C16A.name) ? [rest()] : [])),
    c16a_x_weir_r: on((x) => N(x.flag(C16A.bath) ? '赤い川のせきだ。\n…これ以上は、熱くなる。' : '赤い川をせき止めている。\n木が、ほんのり熱い。')),
    c16a_x_weir_b: on((x) => N(x.flag(C16A.bath) ? '青い川のせきだ。\n…これ以上は、冷たくなる。' : '青い川をせき止めている。\n木に、しもがついている。')),
  };
}
export const CH16A_STORY_SCRIPTS = ['c16a_start_event', 'c16a_hot_event', 'c16a_cold_event', 'c16a_see_event', 'c16a_doko', 'c16a_nobose_event', 'c16a_hole_event'];

const at = (map, p, o = {}) => ({ map, x: p.x, y: p.y, ...o });
const road = at(ROAD, R.north[1]), val = [road, at(VAL, V.edge)], camp = [road, at(VAL, V.bath)], cave = [road, at(VAL, V.cave), at(CV1, K.up1[0]), at(CV2, { x: K.boss.x, y: K.boss.y + 5 })];
export const CH16A_OBJECTIVE_TARGETS = {
  [C16A_OBJ.go]: [at(VIL, { x: 28, y: 41 })], [C16A_OBJ.start]: val, [C16A_OBJ.valley]: val, [C16A_OBJ.name]: camp, [C16A_OBJ.dig]: camp,
  [C16A_OBJ.bath]: [road, { npc: 'c16a_doko' }], [C16A_OBJ.drum]: cave, [C16A_OBJ.cave]: [at(CV2, K.in2[0]), at(CV1, K.in1[0]), road, at(VAL, V.holeStand)], [C16A_OBJ.act1]: [road, at(VAL, V.fire)],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH16A_OBJECTIVE_TALK = {
  [C16A_OBJ.go]: T4('太鼓の村に、いよいよ出発だと伝えよう。', '山を二つ、まとめて登るぜ！', '{buddy}が、北を見て、待っています。', 'おやまさん、まっててね！'),
  [C16A_OBJ.start]: T4('北への道を、どんどん進もう。', '左があついぞ！　いや、右が寒いぞ！', '上着は、半分だけ着ましょうか。', 'はくしゅん！　ぼくも、くしゃみ！'),
  [C16A_OBJ.valley]: T4('谷の真ん中が、一番過ごしやすそうだ。', '半分だけ、雪合戦だ！', 'ここなら、みんな、ゆっくり寝られますね。', 'ゆきと、おはな、いっしょだね！'),
  [C16A_OBJ.name]: T4('川と川の間の、温かい所を調べよう。', '掘って、掘って、掘りまくるぞ！', '{buddy}の鼻が、教えてくれますよ。', 'くんくん。…おんせんの、におい！'),
  [C16A_OBJ.dig]: T4('熱ければ青い川、冷たければ赤い川だ。', '熱い湯が、おれの好みだ！', '少しずつ、少しずつ、ですよ。', 'ぼくは、ぬるいのが、いいな。'),
  [C16A_OBJ.bath]: T4('ドコが、野営地に来たみたいだ。', '風呂上がりの、もう一勝負！', '竜の親子、気持ちよさそうでしたね。', 'りゅうさんと、おふろ！'),
  [C16A_OBJ.drum]: T4('西のがけの洞窟から、湯気が出ている。', '「のぼー」のやつに、会いに行くぞ！', '熱い湯気には、気をつけましょうね。', 'のぼー！　のぼー！'),
  [C16A_OBJ.cave]: T4('谷の北の、湯気が晴れた所へ行こう。', 'でっかい穴だ！　落ちるなよ！', '足元に、気をつけて進みましょう。', 'おほしさま、いるかな？'),
  [C16A_OBJ.act1]: T4('二つの山の、どちらから下りようか。', '赤い山で、火の玉を持ち上げるぞ！', 'まずは、お湯で温まりませんか。', 'あかいおやまと、あおいおやま！'),
};
export const CH16A_PROGRESS = [[C16A_NEED, C16A_OBJ.go], ...ORDER.slice().reverse().map(([f, k]) => [f, C16A_OBJ[k]])];
// 村の 見はりの トオドン: 幕が 始まったら、北への 道を 教えて くれる
const watchTalk = (old) => (x) => (x.flag(C16A.start) ? [...D('watch', '北の道は、おれが見張ってる。\n気をつけて、行ってこい！'), ...goNorth()] : old(x));
export function applyCh16a(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c16aScripts(open));
  for (const id of CH16A_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
  if (!open) return;
  const old = SCRIPTS.c15c_v_watch; SCRIPTS.c15c_v_watch = Object.assign(watchTalk(old), old);
}
mergeBossHints({}, { retry: { [C16A_BATTLE.nobose]: 'c16a_nobose_event' }, who: { [C16A_BATTLE.nobose]: NO } });
