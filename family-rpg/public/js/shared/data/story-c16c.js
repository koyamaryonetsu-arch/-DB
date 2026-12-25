// 第5部 第2章 第3幕「氷の山」（第157回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch2.md。芯「ちがうから、となりに いる」）
//   0 入口（c16c_start）→ 1 毛の 竜の 群れ・氷の かまど（c16c_wool_met。とけない 氷を 作る）→ 渡し台（world/pass-table16.js。氷を 送る・火種を 受けとる）
//   → 2 氷の 戸（c16c_door）→ 灯りの 坂（c16c_slope。world/qv-scenes-c16c.js）→ 3 息の 文字の 洞くつ（c16c_cave）→ 4 大王の 広間・モフ大王（c16c_boss）→ 5 氷の 根の 口（c16_act3）
// きまり: 第2幕（story-c16b.js）と 同じ。息の 文字を 書いて いたのは モフ大王（前が 見えないので、かべに 息で 話しかけて いた）。洞くつでは 言わない・広間で 分かる
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C16C, C16C_NEED, C16C_MAP, C16C_BATTLE, C16C_TRACKS, C16C_ACT_TITLE } from '../maps/c16c-flags.js';
import { C16C_MARK } from '../maps/c16c-names.js';
import { FOOT_POS16C as F, CAVE_POS16C as V, HALL_POS16C as H } from '../maps/c16c-rows.js';
import { MONSTERS } from './monsters.js';
import { ITEMS } from './items.js';
import { addItem } from '../stats.js';
import { C16C_OBJ, objective16c, objectiveAt } from './c16bc-objective.js';
import { mergeBossHints } from './boss-hints.js';
import { make16 } from '../world/pass16.js';
import { C16_CHAPTER, C16B_WAIT, bothScene16, gift16, share16, spoils16 } from './story-c16b.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // ここまでの 文を 読み終わってから しるし（先に 付くと、読む とちゅうで 切れた 時に 場面が とぶ）。品は しるしの すぐ あとに おく（前に おくと 2回、間に 文を はさむと 0回に なる ことが ある）
const OTHER_DONE16C = 'c16_act2'; // となりの 山（第2幕）が 終わって いる
const showMon = (id) => (MONSTERS[id.split('~')[0]] ? [['showMon', id]] : []);

export const C16C_TITLE = { chapter: C16_CHAPTER, act: `第3幕　${C16C_ACT_TITLE}` };
export const objStep16c = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objectiveAt(run.owner.map, objective16c)((f) => !!c.flags?.[f])]]); }];
const obj = objStep16c;

// ───── 0 入口 ─────
const startScene = () => [
  ['bgm', null], ['look', F.arrive.x + 10, F.arrive.y], ['wait', 600], ['sfx', 'wind'],
  ...N('青い山がしんと立っている。\nまつ毛に、ぱりっと霜が付いた。'),
  ...S(SP, 'さ、さ、さむ、さむいっ！'),
  ...S(CZ, 'インクが、凍りました！\n地図が、かけません！'),
  ...S(NO, 'ちょうどいい。\n少し、手を休めろ。'),
  ['sfx', 'c15_sneeze'], ...N('{buddy}がくしゃみをした。\n鼻の先につららができた。'),
  ...S(SP, '…角が、一本増えた！'),
  ['look'],
  ...mark(C16C.start), obj(),
  ['bgm', C16C_TRACKS.title || C16C_TRACKS.slope], ['chapter', C16C_TITLE.chapter, C16C_TITLE.act], ['bgm', 'resume'],
];

// ───── 1 毛の 竜・氷の かまど ─────
const giveIce = (more) => ['call', async (run) => {
  const r = make16(run.world, run.init, 'ice');
  if (r.ok) { run.batch.push(['sfx', 'item']); run.say(`${run.init.char.name}はとけない氷を受け取った！`); return; }
  if (r.why === 'hand') run.say('もう、手に持っている。\n入口の渡し台へ持っていこう。');
  else run.say(more ? '渡し台は、いっぱいだ。\nとなりの山で、使ってもらおう。' : '渡し台には、もう氷がならんでいる。');
}];
const kid = (x, y, dir = 'left') => ['actor', 'ki', { sprite: 'c16c_wool_kid', x, y, dir }];
const kilnPop = () => [['sfx', 'dig'], ['wait', 500], ['sfx', 'smash'], ['shake']];
const woolScene = () => {
  const K = F.kiln;
  return [
    ['bgm', null], ['fade', 'out'], ['guestHide', true], ['teleport', C16C_MAP.foot, 29, 15, 'right'], ['look', 34, 12.6], ['fade', 'in'],
    ...N('雪の丘が、もそりと動いた。\n…丘じゃない。毛だ。'),
    ...N('毛の竜の群れが雪の上に\n伸びている。舌を出して。'),
    ...S(SP, '…もしかして、暑いの？'),
    ...S(NO, 'この寒さで！？'),
    ...S(CZ, '寒すぎて、毛が、のびすぎたんです！\n一、二…六まい、着てます！'),
    ...S(NO, '脱げばいいだろ。'),
    ...N('竜は悲しそうに首をふった。\nボタンが、どこにもない。'),
    ...S(CZ, '山が、もう少し温かくなれば、\n毛は、自然にぬけるはずです。'),
    ...S(SP, '火だね！　どこかに、\n消えない火、ないかなあ。'),
    ...S(CZ, 'となりの赤い山なら…！\nあっちは、氷がほしいはずです！'),
    kid(38, 15.6), ['move', 'ki', [[31.4, 15.6]], { speed: 3 }], ['sfx', 'c15_kyu'],
    ...N('小さな毛の竜がそでを引いた。\nついて来い、と言っている。'),
    ['fade', 'out'], ['teleport', C16C_MAP.foot, K.x - 2, K.y + 3, 'up'], kid(K.x - 1, K.y + 1.9, 'right'), ['look', K.x + 1, K.y + 1.6], ['fade', 'in'],
    ...N('氷でできた、かまどがあった。\n火はない。冷たい風が鳴っている。'),
    ...N('子どもの竜は雪をつめた。\nふたをして、上に座った。'),
    ...S(NO, '座るのか。'),
    ['wait', 700], ...kilnPop(),
    ...N('ぽんっ！\n青い氷が飛び出した。竜も飛んだ。'),
    ...S(CZ, 'とけない氷です！\n見てください、手の上でも、平気です！'),
    ...S(NO, '手は、平気じゃなさそうだぞ。'),
    ...S(CZ, 'つ、冷たいですっ！'),
    ['choice', '子どもの竜が、かまどを指している。', ['やってみる', '見ている'], [
      [...N('雪をつめて、ふたをして、座る。\n…おしりが、すごく、冷たい。'), ...kilnPop(), ...N('ぽんっ！\n初めてにしては上出来だ。')],
      [...N('竜はもう一度、座って見せた。\n…ぽんっ！　とても得意そうだ。')],
    ]],
    ...mark(C16C.wool), giveIce(false), obj(),
    ...S(NO, '入口に、石の台があったな。\nあれは、渡し台だ。'),
    ...S(CZ, '置いた物を、となりの山へ、\n{buddy}が運んでくれます！'),
    ['sfx', 'c15_kyu'], ...N('{buddy}がうなずいた。\nつららが、ぽろりと取れた。'),
    ['fade', 'out'], ['remove', 'ki'], ['look'], ['guestHide', false], ['fade', 'in'], ['bgm', 'resume'],
  ];
};

// ───── 2 氷の 戸・灯りの 坂 ─────
const doorScene = () => [
  ['bgm', null], ['look', F.door.x + 0.5, F.door.y - 1], ['sfx', 'fire'],
  ...N('灯りに火種を入れた。\nぽう、と赤い光が広がる。'),
  ['wait', 500], ['sfx', 'c15_splash'],
  ...N('ぴちょん。\n…ぴちょん、ぴちょん。'),
  ...mark(C16C.door), ['sfx', 'door'],
  ...N('氷の戸がとけた。\n向こうは、長い長い坂だった。'),
  ...S(SP, '滑り台だー！'),
  ...S(CZ, '灯りが、五つ、あります。\n順番に、火を分けていきましょう。'),
  ...S(NO, '分けた火は、長くもたないぞ。\n…おい、もう行ったのか。'),
  ['look'], obj(), ['bgm', 'resume'],
];
const SLOPE16 = ['star_shard', 14];
// 坂の おわりに 切れて いて、パーティーに もどる 前だった 人: つぎの 場面で わたす（いっしょに 灯りを ともした しるしが のこって いる 人だけ・1回）
const owed16 = () => ['call', (run) => {
  const l = run.everyone.filter((m) => m.char.flags[C16C_MARK.on]); if (!l.length) return;
  for (const m of l) { delete m.char.flags[C16C_MARK.on]; addItem(m.char, ...SLOPE16); }
  run.world.markDirty(); run.batch.push(['sfx', 'item']); run.say(`${l.map((m) => m.char.name).join('と')}は、坂の分の\n${ITEMS[SLOPE16[0]].name}を${SLOPE16[1]}個手に入れた！`);
}];
const slopeScene = () => [
  ['sfx', 'sparkle'],
  ...N('五つ目の灯りがついた。\n坂に、光の道ができている。'),
  ...N('とけた雪の下から\n小さな緑の芽が出ていた。'),
  ...S(SP, 'ずーっと、待ってたんだね。'),
  ...S(NO, '下をふさいでた氷も、とけたな。\n…洞窟か。'),
  ...mark(C16C.slope), share16([SLOPE16], undefined, C16C_MARK.on), ['item', ...SLOPE16], obj(),
];

// ───── 3 息の 文字の 洞くつ ─────
// 壁の 前に 白い くもりと 字を 出す（読む 間 だけ。i … 何番めの 壁・3 は 大王の 壁）
const breath = (i, text) => { const q = i < 3 ? V.walls[i] : H.letter; return ['actor', 'br', { sprite: `breath:${text}`, x: q.x + 0.5, y: q.y + 1.4, lift: 1.1, shadow: false }]; };
const read = (i, text, steps) => [['guestHide', true], ['sfx', 'wind'], breath(i, text), ...steps, ['remove', 'br'], ['guestHide', false]];
const WORDS = [
  (x) => (x.flag(C16C.act3) ? read(0, 'いい天気', N('「いい天気」\n…洞窟の中なのに。')) : read(0, 'ようこそ', [...N('凍った壁に、息をはいた。\n白くくもって、文字が出てきた。', '「ようこそ」'), ...S(SP, 'だれかいるの？　…こんにちはー！')])),
  (x) => (x.flag(C16C.act3) ? read(1, '三人|転んだ', N('「右に転んだ人、三人」\n…見ていたらしい。')) : read(1, '南は|行き止まり', [...N('息をはくと、文字が出た。\n「南は、行き止まり」'), ...S(NO, '親切だな。\n…行った後で、読みたくなかった。')])),
  (x) => (x.flag(C16C.act3) ? read(2, '七回、|笑った', N('「今日は、七回、笑った」')) : read(2, '前が、|見えない', [...N('息をはくと、文字が出た。\n「前が、見えない」'), ...S(CZ, '字が、大きいです。\nそれに、ちょっと、曲がってます。'), ...S(NO, '…急ぐか。')])),
  (x) => (x.flag(C16C.act3) ? read(3, '見えた', N('「見えた」\n…その横に、花の絵が増えている。')) : N('壁が白くくもっている。\n…息が、まだ温かい。')),
];
const crackScene = () => {
  const p = V.crack;
  return [
    ['bgm', null], ['look', p.x, p.y], ['sfx', 'rumble'], ['shake'],
    ...N('ぴしっ。\n床の氷に、長いひびが走った。'),
    ...S(SP, 'わ、割れちゃう！？'),
    ...S(CZ, '寒すぎるんです。\n氷が、縮んで、割れてるんです！'),
    ...S(NO, '氷も、寒いと困るのか。'),
    ...S(CZ, '火のとなりに、いたころは、\nちょうど、よかったはずです。'),
    ['wait', 700], ['sfx', 'c15_stomp'], ['shake'],
    ...N('ずしん。\n奥で、何か大きな物が動いた。'),
    ...N('ごつん。\n…どこかに、ぶつけたらしい。'),
    ...S(SP, '…だいじょうぶかな。'),
    ['look'], ...mark(C16C.cave), owed16(), obj(), ['bgm', 'resume'],
  ];
};

// ───── 4 モフ大王 ─────
const B = [H.boss.x + 0.5, H.boss.y + 1.4], PL = [H.pillar.x + 0.5, H.pillar.y + 1];
const mofu = (st = '', dir = 'down', x = B[0], y = B[1]) => ['actor', 'mf', { sprite: `monf:${C16C_BATTLE.mofu}${st}@112`, x, y, dir }];
const bd = (dir = 'up', mood = '') => ['actor', 'bd', { sprite: `c15_buddy_4${mood ? `_${mood}` : ''}`, x: B[0] + 3.6, y: B[1] + 4.4, dir }];
const stage = (st) => [['fade', 'out'], ['guestHide', true], ['teleport', C16C_MAP.hall, H.stand.x, H.stand.y, 'up'], ['look', B[0], B[1] + 3], mofu(st), bd(), ['fade', 'in']];
const bossScene = (first) => [
  ['bgm', null], ...stage(''),
  ...(first ? [
    ...N('広間いっぱいに雪の山。\n…山に、しっぽが生えている。'),
    ['if', (x) => x.flag(OTHER_DONE16C), S(NO, 'またか。'), S(NO, '…山じゃ、ないな。')],
    ['move', 'mf', [[B[0] - 0.8, B[1]]], { speed: 1 }], ['sfx', 'c15_stomp'],
    ...N('雪の山が、ゆっくり振り向いた。\n顔も、雪だった。'),
    ['move', 'mf', [[PL[0] + 4, PL[1] + 1]], { speed: 2 }], ['sfx', 'c15_stomp'],
    ...N('ぺこり。\n大王は、柱におじぎをした。'),
    ...S(SP, 'そっち、柱だよー！'),
    ['move', 'mf', [[B[0] + 1, B[1]]], { speed: 2 }], ['sfx', 'c15_stomp'],
    ...N('ぺこり。\n今度は、かべに。'),
    ...S(CZ, '雪がつもりすぎて、\n前が、見えてないんです！'),
    ...S(NO, 'お客が来て、うれしいんだな。\n…うれしいと、どうなる？'),
    ['move', 'mf', [[B[0], B[1]]], { speed: 2 }], mofu('~quake'), ['sfx', 'rumble'], ['shake'],
    ...N('ぶるっ。\n大王が、うれしくてふるえた。'),
    ...S(NO, 'まずい。\n歓迎の、なだれが来るぞ！'),
    ['call', (run) => run.runSteps(S(CZ, `${run.everyone.length > 1 ? 'となりの人' : '{buddy}'}と、くっついて！\n…雪を、はらってあげましょう！`))], // 1人で 遊ぶ 時は 相棒と
  ] : N('大王は、まだ雪の中だ。\nもう一度、はらってあげよう。')),
  ['sync'], ...seen(), ...showMon(C16C_BATTLE.mofu), ['battle', C16C_BATTLE.mofu], ['showMon', null],
  ['flag', C16C_MARK.calm], ['sync'], ...calmScene(false),
];
const calmScene = (again) => [
  ['bgm', null], ...(again ? stage('~calm') : [mofu('~calm'), bd()]),
  ['sfx', 'c15b_rustle'], ...N('ばさっ。\n最後の雪が落ちた。'),
  ['wait', 900],
  ...N('丸い目が、二つ。\nぱちぱちとまばたきをした。'),
  ...N('大王は、みんなを見た。\nそれから、柱を見た。', '…もう一度、柱を見た。'),
  ...S(NO, '気づいたか。'),
  ...['wl1', 'wl2'].map((id, i) => ['actor', id, { sprite: 'c16c_wool', x: 20 + i * 6, y: 32, dir: 'up' }]), ['actor', 'ki', { sprite: 'c16c_wool_kid', x: 23, y: 33, dir: 'up' }],
  ['move', 'wl1', [[19.6, 22.4]], { speed: 4, nowait: true }], ['move', 'wl2', [[28.6, 22.6]], { speed: 4, nowait: true }], ['move', 'ki', [[23.4, 20.6]], { speed: 5 }],
  ...N('毛の竜の群れが走ってきた。\n大王は、一ぴきずつ、顔を見た。'),
  ['wait', 1200], ['sfx', 'c15_far'],
  ...N('ずっと、声だけは知っていた。\nそんな顔だった。'),
  ['wait', 900], ['sfx', 'bond'],
  ...N('ぎゅう。\nみんなまとめて、毛の中だ。'),
  ...S(CZ, 'むぐ…　あったかいです…！'),
  ...S(NO, '…出口は、どこだ。'),
  ['wait', 500], ...N('毛が一本、大王の鼻に入った。\nひく。…ひくひく。'),
  ...S(NO, 'おい。まさか。'),
  ['wait', 900], ['flash'], ['shake'], ['sfx', 'blast'], ['look', H.root.x + 0.5, H.root.y + 2.6], ...mark(C16C_MARK.root),
  ...N('はっくしょーん！！\n奥の氷の壁が、飛んでいった。'),
  ...S(SP, '道、できたー！'),
  ...S(CZ, '山の根っこへ、下りる道です！\n「くしゃみで発見」…と。'),
  ['look', H.letter.x, H.letter.y + 2.4], ['wait', 400], ['sfx', 'wind'],
  ...N('大王は、壁に息をはいた。\n大きな、曲がった文字が出る。'), breath(3, '見えた'), ['sfx', 'sparkle'], ['wait', 900], ...N('「見えた」'),
  ['wait', 700],
  ...S(SP, '…あの文字、大王だったんだ。'),
  ...S(NO, '見えないから、壁に話してたのか。\n…返事が来て、よかったな。'),
  ['if', (x) => x.flag(OTHER_DONE16C), bothScene16('ice'), [...S(SP, 'となりの山にも、行ってみよう。\n氷、ちゃんと、届いてるかな。')]],
  ...mark(C16C.boss), ...mark(C16C.act3), ...spoils16(['star_shard', 16], ['silver_shard', 16]), owed16(), obj(),
  ['fade', 'out'], ...['mf', 'bd', 'wl1', 'wl2', 'ki', 'br'].map((k) => ['remove', k]), ['look'], ['guestHide', false], ['fade', 'in'], ['bgm', 'resume'],
];

let step = 0;
export function c16cScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c16c_start_event: on((x) => (x.flag(C16C_NEED) && !x.flag(C16C.start) ? startScene() : [])),
    c16c_wool_event: on((x) => (x.flag(C16C.start) && !x.flag(C16C.wool) ? woolScene() : [])),
    c16c_crack_event: on((x) => (x.flag(C16C.slope) && !x.flag(C16C.cave) ? crackScene() : [])),
    c16c_boss_event: on((x) => (!x.flag(C16C.cave) || x.flag(C16C.act3) ? [] : x.flag(C16C_MARK.calm) ? calmScene(true) : bossScene(!x.c?.__c16cMofu))),
    c16c_x_wool: on((x) => (x.flag(C16C.act3) ? [...N('毛がすっきり三まいになった。\n…それでも、三まい。'), gift16(C16C_MARK.g1, 'c16cf_kasa', '毛の中から、ぼうしが出てきた。\n…ずっと、なくしていたらしい。')] : N('はあ、はあ。\n雪の上で、とけたように伸びている。'))),
    c16c_x_kid: on((x) => (x.flag(C16C.act3) ? [...N('子どもの竜が、かまどに座っている。\n…ただ、好きらしい。'), gift16(C16C_MARK.g2, 'c16cf_sori', '子どもの竜が、そりを引いてきた。\n「乗せて」ではなく、くれるらしい。')] : N(['子どもの竜が、かまどを指した。\n雪をつめて、ふたをして、座る！', '早く早く、としっぽが鳴っている。'][step++ % 2]))),
    c16c_x_kiln: on((x) => (!x.flag(C16C.wool) ? [] : [['choice', '雪をつめて、ふたをして、座る？', ['座る', 'やめておく'], [[...kilnPop(), ...N('ぽんっ！'), giveIce(true)], []]]])),
    c16c_x_door: on((x) => (x.flag(C16C.door) ? [] : N('厚い厚い氷の戸だ。\nとなりに、消えた灯りがある。'))),
    c16c_x_word1: on((x) => WORDS[0](x)), c16c_x_word2: on((x) => WORDS[1](x)), c16c_x_word3: on((x) => WORDS[2](x)), c16c_x_word4: on((x) => WORDS[3](x)),
    c16c_x_fossil: on(() => N('氷の中で大きな魚がねむっている。\n…いびきの、あぶくが見えた。')),
    c16c_x_mofu: on(() => [...N(['大王は、来た人の顔を\n順番に、じっくり見ている。', '大王が、ぺこりとおじぎをした。\n今日は、ちゃんとこっちを向いて。'][step++ % 2]), gift16(C16C_MARK.g3, 'c16cf_kigurumi', '大王の、抜けた毛で作った服だ。\n着ると、みんな、群れの一ぴきだ。')]),
    c16c_x_root: on(() => [...N('穴の底から、冷たい風が来る。\n青い光が、遠くでゆれた。'), ...S(NO, C16B_WAIT)]),
  };
}
const seen = () => [['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, '__c16cMofu', { value: true, enumerable: false, configurable: true, writable: true }); }]];
export const CH16C_STORY_SCRIPTS = ['c16c_start_event', 'c16c_wool_event', 'c16c_crack_event', 'c16c_boss_event'];
export const C16C_HOOKS = { doorScene, slopeScene };

const at = (map, p) => ({ map, x: p.x, y: p.y }), foot = C16C_MAP.foot, cave = C16C_MAP.cave;
export const CH16C_OBJECTIVE_TARGETS = {
  [C16C_OBJ.start]: [at(foot, { x: 24, y: 14 })], [C16C_OBJ.wool]: [at(foot, F.table)], [C16C_OBJ.sent]: [at(foot, F.table)], [C16C_OBJ.got]: [at(foot, F.lamp0)],
  [C16C_OBJ.door]: [at(foot, { x: 32, y: 88 })], [C16C_OBJ.slope]: [at(foot, F.south[1]), at(cave, { x: 24, y: 34 })], [C16C_OBJ.cave]: [at(foot, F.south[1]), at(cave, V.north[1]), at(C16C_MAP.hall, H.scene)],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH16C_OBJECTIVE_TALK = {
  [C16C_OBJ.go]: T4('谷の東に、青い山がある。', '寒さなんか、走れば平気だぜ！', '上着の、前をしめましょうね。', 'ゆきだるま、つくる！'),
  [C16C_OBJ.start]: T4('雪の原っぱが、東へ続いている。', '雪合戦なら、受けて立つぜ！', '足元に、気を付けましょうね。', 'ゆき、ふかふかー！'),
  [C16C_OBJ.wool]: T4('入口の渡し台に、とけない氷を置こう。', 'おしりが、まだ冷たいぜ…。', 'となりの山で、きっと喜ばれます。', 'こおりさん、いってらっしゃい！'),
  [C16C_OBJ.sent]: T4('渡し台で待てば、火種が届くはず。', '火！　早く来てくれ！　寒い！', '{buddy}が、がんばってくれています。', 'まだかな、まだかな。'),
  [C16C_OBJ.got]: T4('氷の戸のとなりの、灯りにともそう。', '手が、ほかほかだぜ！', '小さいのに、温かい火ですね。', 'あったかーい！　あそこにともそう！'),
  [C16C_OBJ.door]: T4('灯りから灯りへ、火を運ぼう。', '滑り台なら、任せろ！', '火は、となりの人に分けられますよ。', 'もういっかい、すべる！'),
  [C16C_OBJ.slope]: T4('壁に、息の文字が出るらしい。', 'おれも、息で書いてみたい！', 'だれが、書いているのでしょうね。', 'かべさんが、おしゃべりした！'),
  [C16C_OBJ.cave]: T4('奥で、大きな物が動いている。', 'ぶつけた音、痛そうだったぜ。', '助けに、行きましょう。', 'いたいの、とんでけー！'),
};
export function applyCh16c(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) { Object.assign(SCRIPTS, c16cScripts(open)); for (const id of CH16C_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } } // split … 家族が 2つの 山に 分かれて 同時に 進めて よい（印は リーダーの 冒険に つく）
mergeBossHints({}, { retry: { [C16C_BATTLE.mofu]: 'c16c_boss_event' }, who: { [C16C_BATTLE.mofu]: NO } });
