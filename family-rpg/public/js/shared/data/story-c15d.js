// 第5部 第1章 第4幕「大あごの王」（第154回 物語の 係）※ ネタバレ注意（docs/plan-part5.md の 7。芯「こわい ものにも、わけが ある」）
//   0 太鼓の 村の 朝（c15d_start）→ 骨の 門・足音の 道（c15d_hide。遊びは world/qv-scenes-c15d.js）→ 1 王の 巣（c15d_nest）→ 2 船団の 箱（c15d_egg）→ カゲバシリの 長（印 pack）
//   → 3 大あごの王・卵を 返す（c15d_king）→ 4 朝。相棒が しゃがむ → 背中で 走る（印 up → 遊び → c15d_ride）→ 5 空の 光（c15_act4・c15_clear）
// きまり: 王が なぜ 魚を おくかは 見えるだけ（言わない）。相棒の 卵の わけ・四角い 足跡の 正体は 書かない。王も 船長も せめない。船団の せりふは data/c15d-crew.js
//   つながり: 第1幕の「……きゃう。」→ 戦いの 中の 大きな 声 → 丘の 上の 声。村で 聞いた「乗ってほしい時は、自分でしゃがむ」→ 王が 頭を 下げる → 相棒が しゃがむ
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C15B_MAP } from '../maps/c15b-flags.js';
import { C15C_MAP } from '../maps/c15c-flags.js';
import { VIL_POS15C as V } from '../maps/c15c-rows.js';
import { C15D, C15D_NEED, C15D_MAP, C15D_BATTLE, C15D_TRACKS, C15D_ACT_TITLE, C15D_SHOP, C15D_GO_OBJ, C15D_END_OBJ } from '../maps/c15d-flags.js';
import { PART5_C16A_OPEN, C16A_GO_OBJ } from '../maps/c16a-flags.js';
import { C17C_NEED, C17C_HOME } from '../maps/c17c-flags.js'; // 番号の 大地・相棒が いない 間は、見のがした 話を 出さない（終わったら また 出る）
import { C15D_MARK, C15D_MISSED, SADDLES } from '../maps/c15d-names.js';
import { BONE_POS15D as B, DEEP_POS15D as E, RUN_POS15D as R } from '../maps/c15d-rows.js';
import { D } from './story-c15c.js';
import { CREW_TALK15D, crewStage, crewLook } from './c15d-crew.js';
import { C15D_FUN, C15D_MEMORY } from './items-c15d.js';
import { VEHICLES } from './vehicles.js';
import { ITEMS } from './items.js';
import { addItem } from '../stats.js';
import { MONSTERS } from './monsters.js';
import { mergeBossHints } from './boss-hints.js';
import { QV_HOOKS } from './quests-v2-scripts.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU;
const VIL = C15C_MAP.village, { bone: BONE, deep: DEEP, run: RUN } = C15D_MAP;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // 前の 文を 読み終わってから しるし（とちゅうで 切れたら、場面の はじめから）
const markNow = (f) => [['flag', f], ['sync']]; // 戦い・名前・ごほうびの すぐ あと（やり直すと 2回に なる・止まる 所）は 先に しるし
const showMon = (id) => (MONSTERS[id.split('~')[0]] ? [['showMon', id]] : []);
const STEP = () => [['sfx', 'c15_stomp'], ['shake']];
// 相棒と 王（王は 名前が 'king' の 役者。絵は client/render/c15d-king.js が かく。しぐさは 絵の 名前の おわり）
const bd = (x, y, dir = 'down', mood = '') => ['actor', 'bd', { sprite: `c15_buddy_4${mood ? `_${mood}` : ''}`, x, y, dir }];
const king = (x, y, dir = 'left', act = '') => ['actor', 'king', { sprite: `c15dx_king${act ? `_${act}` : ''}`, x, y, dir, shadow: false }];
const put = (id, sprite, x, y) => ['actor', id, { sprite, x, y, dir: 'down', shadow: false }];

export const C15D_TITLE = { chapter: '第1章　初めての足跡', act: `第4幕　${C15D_ACT_TITLE}` };
export const C15D_OBJ = {
  go: C15D_GO_OBJ,
  start: '草の海の東から、骨の谷へ行こう',
  gate: '谷の北へ、進もう',
  road: '骨のかげにかくれて、東へ進もう',
  hide: '谷の奥を、そっと見てみよう',
  nest: '谷の南の、砂地へ行こう',
  egg: '卵を、谷の奥へ返しに行こう',
  king: '谷の入口の方へ、もどろう',
  up: '{buddy}と、東の丘まで走ろう',
  goal: '丘の上で、夜を待とう',
  act4: PART5_C16A_OPEN ? C16A_GO_OBJ : C15D_END_OBJ, // 第2章が 開いて いれば 第2章の はじまりの 文（つづけて 遊んだ 人が「続きは アップデートで」の まま に ならない）
  miss: '太鼓の村で、オオドンに話を聞こう', // 第155回: 丘から 後の 話を 見のがした 人（C15D_MISSED）。見たら act4 に もどる
};
export const C15D_OBJ_ALL = Object.values(C15D_OBJ);
const ORDER = [[C15D.act4, 'act4'], [C15D_MARK.goal, 'goal'], [C15D_MARK.up, 'up'], [C15D.king, 'king'], [C15D.egg, 'egg'], [C15D.nest, 'nest'], [C15D.hide, 'hide'], [C15D_MARK.road, 'road'], [C15D_MARK.gate, 'gate'], [C15D.start, 'start']];
const missed = (has) => has(C15D.clear) && has(C15D_MISSED);
export const objective15d = (has) => C15D_OBJ[missed(has) ? 'miss' : ORDER.find(([f]) => has(f))?.[1] || 'go'];
const objStep = () => ['call', async (run) => { const c = run.owner.char; if (c.flags?.[C15D.clear] && c.objective && !C15D_OBJ_ALL.includes(c.objective)) return; /* 章の あとで 見直す 時、先の 目標を もどさない */ await run.runSteps([['objective', objective15d((f) => !!c.flags?.[f])]]); }];

// 見た目の 品 6こ（C15D_FUN。別々の 所で 1つずつ・いっしょに いる 人 みんな・1人 1回。c.quests.c15dFun に 1ビットずつ）と、記念の お守り（7ビット目）
//   発掘隊のぼうし … うずまき化石 / きぐるみ … 頭の 化石 / 肉のバット … 村の 料理の 人 / 大あごのぼうし・ぬいぐるみ … クリアの あとの 村 / 花かんむり … もう一度 走った 丘
const GIFTS = [...C15D_FUN, C15D_MEMORY];
const gotBit = (c, id) => !!((Number(c?.quests?.c15dFun) || 0) & (1 << GIFTS.indexOf(id)));
export const giveFun15d = (id) => ['call', async (run) => {
  const need = run.everyone.filter((m) => !gotBit(m.char, id));
  if (!need.length) return;
  for (const m of need) (m.char.quests ||= {}).c15dFun = (Number(m.char.quests.c15dFun) || 0) | (1 << GIFTS.indexOf(id));
  for (const m of need) addItem(m.char, id, 1);
  run.batch.push(['sfx', 'item']); run.say(`${need.length === run.everyone.length ? run.who() : need.map((m) => m.char.name).join('と')}は${ITEMS[id]?.name || id}を手に入れた！`);
  run.world.markDirty();
}];
const gotFun = (x, id) => gotBit(x.c, id);
// くら（乗り物「相棒」）: 1人 1つ。走る 遊びでは 自分で えらぶ。遊びに いなかった 人にも、丘で わたす
export function setSaddle(c, n) {
  const id = SADDLES[n]?.id;
  (c.quests ||= {}).c15dSad = n;
  if (!VEHICLES[id]) return;
  if (!Array.isArray(c.vehicles)) c.vehicles = [];
  if (!c.vehicles.includes(id)) c.vehicles.push(id);
  if (!c.vehicle || SADDLES.some((q) => q?.id === c.vehicle)) c.vehicle = id; // ほかの 乗り物を えらんで いる 人の えらびは かえない
}
const saddlesForAll = () => ['call', async (run) => { run.everyone.forEach((m, i) => { if (!Number(m.char.quests?.c15dSad)) setSaddle(m.char, (i % 3) + 1); run.world.sendSelf(m); }); run.world.markDirty(); }];

// ───── 0 太鼓の 村の 朝 ─────
const startScene = () => {
  const x = V.drum.x + 1, y = V.drum.y + 4;
  return [
    ['bgm', null], ['fade', 'out'], ['night', 'day'], ['guestHide', true], ['hideNpc', 'c15c_x_oodon'], ['hideNpc', 'c15c_x_doko'], ['hideNpc', 'c15c_x_keeper'],
    ['teleport', VIL, 25, 45, 'up'], bd(x - 9, y, 'right'), put('cl', 'c15dx_cloth', x - 9, y + 0.05),
    ['actor', 'od', { sprite: 'c15c_oodon', x: x + 3.4, y: y - 0.6, dir: 'left' }], ['actor', 'dk', { sprite: 'c15c_doko', x: x - 2.4, y: y + 1.4, dir: 'left' }], ['actor', 'ks', { sprite: 'c15c_keeper', x: x + 4.6, y: y + 1.6, dir: 'left' }],
    ['look', x - 3.2, y + 1.6], ['fade', 'in'],
    ...N('朝。\n太鼓の音で目が覚めた。', '…広場の、洗たく物が歩いてくる。'),
    ['move', 'cl', [[x - 4.4, y + 0.05]], { speed: 2.2, nowait: true }], ['move', 'bd', [[x - 4.4, y]], { speed: 2.2 }],
    ...S(SP, '布の、おばけ！？'),
    ...S(NO, 'しっぽが、出てるぞ。'),
    ['remove', 'cl'], ['sfx', 'c15b_rustle'], bd(x - 4.4, y, 'down', 'odoroku'),
    ...N('ぱさり。\n布の下から大きな顔が出てきた。'),
    bd(x - 4.4, y, 'right', 'warau'),
    ...N('{buddy}だ。\n一晩でまた大きくなっている。'),
    ...S(CZ, '角が、屋根に、届いてます…！'),
    ...D('doko', '背中だ！　背中がある！\nドコ、乗りたい！'),
    ['move', 'dk', [[x - 3.6, y + 0.8]], { speed: 5 }], ['move', 'bd', [[x - 6, y - 0.6]], { speed: 4 }],
    ...N('ドコが飛びついて\n{buddy}はするりとよけた。'),
    ...D('keeper', 'だめ、だめ。乗ってほしい時はね、\n自分から、しゃがむのよ。', '大事なひとにだけ、\nああやって、頭を低くするの。'),
    ...D('doko', 'じゃあ、待つ！\nずーっと、待つ！'),
    ['look'], ['wait', 700], ['sfx', 'c15_stomp'], ['shake'], ['wait', 500],
    ...N('ずしん。\nおけの水に輪が広がった。'),
    ...S(CZ, '…昨日の夜の、音ですか？'),
    ...D('oodon', 'いや。あれとは、ちがう。\nこれは、足音だ。', '草の海の東に、骨の谷がある。\nそこに、大あごの王がいる。'),
    ...D('oodon', '谷から出た事など、なかった。\nそれが、近ごろ、この辺りまで来る。'),
    ...S(SP, 'おこってるの？'),
    ...D('oodon', '分からん。\nわしらは、足音しか、知らんのだ。'),
    ...D('keeper', 'わたし、見たの。\n…ずっと、下を向いて、歩いてた。'),
    ...S(NO, '……。\nおこってるやつの、歩き方じゃ、ないな。'),
    ...D('oodon', '客人。谷へ行くか。\nこわくは、ないか。'),
    ['choice', 'オオドンが、じっと見ている。', ['こわい。でも、行く', '{buddy}が、いるから'], [
      D('oodon', 'うむ。こわいと言えるのは、強い。'),
      [bd(x - 6, y - 0.6, 'right', 'joy'), ...N('{buddy}が鼻をふんと鳴らした。')],
    ]],
    ...D('oodon', 'こわいものほど、よく見てこい。\n足音がしたら、骨のかげへ入るのだぞ。'),
    ...mark(C15D.start), objStep(),
    ['bgm', C15D_TRACKS.title],
    ['chapter', C15D_TITLE.chapter, C15D_TITLE.act],
    ['fade', 'out'], ...['bd', 'od', 'dk', 'ks'].map((k) => ['remove', k]), ['hideNpc', 'c15c_x_oodon', false], ['hideNpc', 'c15c_x_doko', false], ['hideNpc', 'c15c_x_keeper', false], ['guestHide', false], ['night'],
    ['spawn', VIL, V.arrive.x, V.arrive.y], ['fade', 'in'],
    ['bgm', 'resume'],
  ];
};

// ───── 骨の 谷 ─────
const gateScene = () => [
  ['look', B.gate.x, B.gate.y - 3], ['wait', 700],
  ...N('山みたいに大きな骨が二本。\n空の高い所で重なっている。'),
  ...S(CZ, '門です。\nだれも建ててないのに、門です…！'),
  ...S(NO, 'こいつが、生きてた時は、\nどれだけ大きかったんだ。'),
  ...S(SP, 'おじゃま、しまーす。'),
  ['wait', 500],
  ...N('…しまーす。　…しまーす。\n谷が何度も返事をした。'),
  ...N('{buddy}は骨のにおいをかいで\nそっと目を閉じた。'),
  ...S(SP, '…ごあいさつ、してるんだね。'),
  ['look'],
  ...mark(C15D_MARK.gate), objStep(),
];
const roadScene = () => [
  ['bgm', null], ...STEP(), ['wait', 700],
  ...N('ずしん。\n足元の小石がはねた。'),
  ...STEP(), ['wait', 500],
  ...S(NO, 'かくれろ。\n…骨のかげだ！'),
  ['look', 27, B.lane - 2.4], king(48, B.lane, 'left'), ['sfx', 'c15_stomp'],
  ['move', 'king', [[36, B.lane]], { speed: 5 }], ...STEP(), ['move', 'king', [[27, B.lane]], { speed: 5 }], ...STEP(),
  ...N('王だ。\n森の木より高い所に頭がある。'),
  king(27, B.lane, 'left', 'sniff'), ['wait', 900],
  ...N('足を止めて、地面をかいで。\nそれからまた歩きだす。'),
  king(27, B.lane, 'left'), ['move', 'king', [[14, B.lane]], { speed: 5 }], ...STEP(), ['move', 'king', [[2, B.lane]], { speed: 6 }], ['remove', 'king'],
  ['look'],
  ...S(SP, '……。\nおっきい、ねえ。'),
  ...S(CZ, '王が来たのは、東から、です。\n道の先に、何か、あるはずです。'),
  ...S(NO, '地面がゆれたら、骨のかげ。\n静かになったら、走る。…行くぞ。'),
  ...mark(C15D_MARK.road), objStep(),
  ['bgm', 'resume'],
];
const hideEnd = () => [
  ...N('谷のせまい所にすべりこんだ。\nもう地面はゆれていない。'),
  ...S(SP, 'ねえ。あの王様、だれの事も、\nつかまえる気、なかったよ。'),
  ...S(NO, '…ああ。\nおれたちの、もっと向こうを、見てた。'),
  ...S(CZ, '北に、道が続いてます。\n…足跡が、何度も、行ったり来たり。'),
  ['item', 'star_shard', 12, 'away'], // 遊びの 終わりに 切れて いた 人も
  ...markNow(C15D.hide), objStep(),
];

// ───── 1 王の 巣 ─────
const nestScene = () => {
  const n = E.nest, f = E.fish;
  return [
    ['bgm', null], ['fade', 'out'], ['guestHide', true], ['teleport', DEEP, E.peek.x, E.peek.y, 'up'], ['look', n.x + 2, n.y + 2.6], ['fade', 'in'],
    ...N('骨のかげからそっとのぞいた。\n草をしいた大きな丸い床がある。'),
    ...N('真ん中が丸くくぼんでいる。\nそこには何もない。'),
    ...STEP(), ['wait', 600], ...STEP(),
    ...S(NO, 'しっ。\n帰ってきた。'),
    king(46, n.y + 6.4, 'left'), ['move', 'king', [[38, n.y + 6.4]], { speed: 5 }], ...STEP(), ['move', 'king', [[31, n.y + 6]], { speed: 5 }], ...STEP(),
    king(31, n.y + 6, 'left', 'kneel'), ['wait', 900], put('fs', 'c15d_fish', f.x, f.y), ['sfx', 'c15d_plop'],
    ...N('王は体を低くして\n口から何かを置いた。', '魚が一ぴき。'),
    king(31, n.y + 6, 'left', 'sniff'), ['wait', 1100],
    ...N('鼻の先で空っぽの床の方へ\n少しだけ押す。'),
    king(31, n.y + 6, 'left', 'shut'), ['wait', 2200],
    ...N('風が鳴って、また静かになった。'),
    ['wait', 1600],
    king(31, n.y + 6, 'right'), ['move', 'king', [[38, n.y + 6.4]], { speed: 3 }], ...STEP(), ['move', 'king', [[47, n.y + 6.4]], { speed: 3.4 }], ...STEP(), ['remove', 'king'],
    ...N('王は一度だけ振り返って\n谷の外へ歩いていった。'),
    ['wait', 900],
    ...S(SP, '……。'),
    ...S(NO, '……。'),
    ['sfx', 'c15_kyu'], ...N('{buddy}が小さく鳴いた。\n…きゅう。'),
    ['look', E.iron[0].x, E.iron[0].y], ['wait', 600],
    ...S(CZ, '…あの。床の横に、足跡が。\n四角い、足跡です。'),
    ...S(NO, 'ヤドロックの所で見たのと、同じだ。\n…だれか、ここへ来たんだな。'),
    ['look', n.x - 8, n.y + 9], ['wait', 400],
    ...N('床のそばに太い骨が何本も\n落ちている。柱みたいな骨だ。'),
    ...S(NO, 'みんなで持てば、立てられそうだな。\n…覚えておこう。'),
    ['look'], ['wait', 300],
    ...CREW_TALK15D.far,
    ...S(SP, '…今の声、知ってる！'),
    ...S(CZ, '南の、砂地の方です！'),
    ['remove', 'fs'], ['guestHide', false],
    ...mark(C15D.nest), objStep(),
    ['bgm', 'resume'],
  ];
};

// ───── 2 船団の 箱 ─────
const shipScene = () => [
  ['look', ...crewLook], ...crewStage(), ['wait', 500],
  ...CREW_TALK15D.stuck, ...CREW_TALK15D.open, ...CREW_TALK15D.give,
  ['look'],
  ...S(NO, '毛布が、三枚だったな。'),
  ...S(SP, 'うん。\nだから、この子、温かいんだよ。'),
  ...S(CZ, '早く、返しに行きましょう。\n…こんなに、待ってるんですから。'),
  ['sync'], ['item', 'star_sand', 12],
  ['flag', C15D_MARK.ship], ...markNow(C15D.egg), objStep(),
];

// ───── カゲバシリの 群れ（谷の 奥の 手前）─────
const pk = B.pack;
const packScene = (first) => [
  ['bgm', null], ['look', pk.x, pk.y + 1],
  ...(first ? [
    ...N('ざっ。\n岩の間を影が走った。', '一つ、二つ。…もっといる。'),
    ...S(NO, '囲まれたぞ。\nみんな、卵を、見てる。'),
    ...S(SP, 'ちがうよ！\n返しに、行くんだよ！'),
    ...N('夜の色の竜たちは低くうなって\nだれも道をあけない。'),
    ...S(CZ, '…そうですよね。\n知らない人が、持ってるんですもん。'),
    ...S(NO, '背中を、くっつけろ！\n後ろから、来るぞ！'),
  ] : N('夜の色の竜たちが\nまた道をふさいだ。')),
  ...showMon(C15D_BATTLE.pack), ['battle', C15D_BATTLE.pack], ['showMon', null],
  ...markNow(C15D_MARK.pack),
  ...N('長は毛布の上から\nもう一度においをかいだ。'),
  ...N('それから先に立って歩きだした。\n時々、後ろを確かめるみたいに。'),
  ...S(SP, '…送って、くれるの？'),
  ...S(NO, 'みんな、心配してたんだな。'),
  ['look'], ['bgm', 'resume'],
];

// ───── 3 大あごの王 ─────
const KG = [31, E.nest.y + 7.4], BD = [21.6, 28.4], EG = [23.4, 29.4];
const TALL = ['look', 27, 17.2], LOWC = ['look', 25.4, 20.6]; // 立った 王の 顔まで / 頭を 下げた 王と 卵
const NOSE = [20.9, 21.9]; // 頭を 下げた 王の 鼻の すぐ 前
const kingStage = () => [['fade', 'out'], ['guestHide', true], ['teleport', DEEP, 24, 26, 'up'], TALL, king(...KG, 'left'), bd(...BD, 'up'), put('eg', 'c15d_egg_item', ...EG), put('f2', 'c15d_fish', E.fish.x - 1.4, E.fish.y + 0.9), ['fade', 'in']]; // f2 … 増えた 魚
const kingScene = (first) => [
  ['bgm', null], ...kingStage(),
  ...(first ? [
    ...N('王は空っぽの床の前にいた。\n魚がもう一ぴき増えている。'),
    king(...KG, 'left', 'sniff'), ['wait', 900],
    ...N('大きな鼻が動いた。\nくん。…くん。'),
    king(...KG, 'left'), ...N('王がこちらを見た。\nそれから、卵を見た。'),
    ['wait', 1200],
    ...S(SP, 'あのね！　この子を、返しに…'),
    king(...KG, 'left', 'roar'), ['sfx', 'c15d_kingroar'], ['shake'], ['wait', 900],
    ...N('ごおおおおおおっ！！\nスピカの声が吹き飛んだ。'),
    ...S(CZ, 'き、聞こえてません！\n聞ける、お顔じゃ、ないです！'),
    ...S(NO, '当たり前だ。知らないやつらが、\n大事な物を、持ってるんだからな。'),
    ...S(NO, '卵は、{buddy}に任せる。\n下がって、守っててくれ！'),
    ['look', 24, 27], bd(...BD, 'right', 'fuse'), ...N('{buddy}は卵のそばで\nぴたりと体をふせた。'),
    TALL, king(...KG, 'left'), ...S(NO, '口を開けたら、あの骨だ。\nかまれる前に、みんなで立てるぞ！'),
  ] : N('王はまだこちらをにらんでいる。\n卵は{buddy}が守っている。')),
  ...showMon(C15D_BATTLE.king), ['battle', C15D_BATTLE.king], ['showMon', null],
  ...markNow(C15D_MARK.roar),
  ...returnScene(),
];
// 戦いの あと（とちゅうで 切れても ここから）
const returnScene = (again) => [
  ['bgm', null], ...(again ? kingStage() : []),
  LOWC, king(...KG, 'left', 'kneel'), bd(...BD, 'right'),
  ...N('だれも動かなかった。\n王の息の音だけが聞こえる。'),
  ['wait', 900],
  ...S(SP, '…今なら、きっと、分かるよ。'),
  ['choice', '卵を、返しに行こう。', ['だきかかえて、行く', '{buddy}と、一緒に行く'], [
    [...N('毛布ごと持ち上げた。\nとくん、と手の中で音がする。'), ['move', 'eg', [[22, 25], NOSE], { speed: 1.5 }]],
    [...N('{buddy}が鼻の先で\nそっと、そっと、押していく。'), ['move', 'bd', [[20, 26], [18.6, 22.8]], { speed: 1.5, nowait: true }], ['move', 'eg', [[22, 25], NOSE], { speed: 1.5 }]],
  ]],
  ...N('王の鼻のすぐ前に\n卵を置いて。三歩、下がった。'),
  ['wait', 1300],
  ['wait', 500],
  ...N('くん。\n…くん、くん。'),
  ['wait', 700], ['move', 'king', [[KG[0] - 1.3, KG[1]]], { speed: 0.8 }],
  ...N('大きな、大きな口が\n羽がふれるみたいに卵をなでた。'),
  ['wait', 900], ['sfx', 'c15_knock'],
  ...N('こつん。'),
  ['wait', 1100],
  ...N('卵の中からの返事だった。\n王は長い長い息をはいた。'),
  ['fade', 'out'],
  put('eg', 'c15d_egg_item', E.nest.x + 0.5, E.nest.y + 0.6), king(31, E.nest.y + 5, 'left'), bd(21.6, 26.4, 'up'), ['look', 27, 15.6], ['fade', 'in'],
  ...N('卵は草の床の真ん中へ帰った。\nくぼみは、ぴったりの形だった。'),
  ['wait', 1300],
  ...N('王がこちらへ向き直る。'),
  TALL, king(...KG, 'left'), ['wait', 1100], LOWC, king(...KG, 'left', 'kneel'), ['wait', 900],
  ...N('山みたいな背中が\nゆっくり、ゆっくり、低くなる。', '地面につくほど深く。\n王が頭を下げた。'),
  ['wait', 1500],
  ...S(NO, '…こういう時は、こっちもだ。'),
  bd(21.6, 26.4, 'right', 'fuse'),
  ...N('みんなで頭を下げた。\n{buddy}もまねして、ぺたんとふせた。'),
  ['wait', 900],
  put('fs', 'c15d_fish', 20.8, 22.6), ['sfx', 'c15d_plop'],
  ...N('ぽとり。\n足元に魚が一ぴき置かれた。'),
  ...S(SP, '…くれるの？'),
  ...S(CZ, 'これ、絶対、\n「ありがとう」、ですよね。'),
  ...S(NO, '太鼓が無くても、分かるもんだな。'),
  ['sync'], ['item', 'star_shard', 15], ['item', 'silver_shard', 15],
  ['flag', C15D_MARK.kneel], ...markNow(C15D.king), objStep(),
  ['fade', 'out'], ...['king', 'bd', 'eg', 'fs', 'f2'].map((k) => ['remove', k]), ['guestHide', false], ['look'], ['fade', 'in'],
  ['bgm', 'resume'],
];

// ───── 4 朝。相棒が しゃがむ ─────
const morningScene = () => {
  const p = R.arrive, x = p.x + 4.4, y = p.y + 0.6;
  return [
    ['bgm', null], ['fade', 'out'], ['wait', 600],
    ...N('その夜は谷でねむった。\n大きな寝息が子守り歌だった。'),
    ['wait', 700],
    ...N('まだ暗い朝。\nほっぺたに温かい鼻が当たった。'),
    ['guestHide', true], ['teleport', RUN, p.x, p.y, 'right'], bd(x + 5, y, 'right'), ['look', p.x + 3, p.y], ['fade', 'in'],
    ...N('{buddy}が先を歩いていく。\n少し行っては、振り返って。'),
    ...S(NO, 'ついて来い、だとさ。'),
    ['move', 'bd', [[x, y]], { speed: 2 }],
    ...N('草の海が始まる所で\n{buddy}は足を止めた。', '風が来る。\n東の空のはしが少しだけ赤い。'),
    ['wait', 1000], bd(x, y, 'left'),
    ...N('{buddy}がこっちを見た。'),
    ['wait', 1100], bd(x, y, 'left', 'fuse'), ['wait', 700],
    ...N('そして、ゆっくり、\n体を低くした。'),
    ['wait', 1600],
    ...S(SP, '……あ。'),
    ...S(CZ, '「乗ってほしい時は、\n自分から、しゃがむ」…。'),
    ['choice', '{buddy}が、待っている。', ['「いいの？」と、聞く', 'そっと、首をだきしめる'], [
      [['sfx', 'c15_kyu'], ...N('しっぽがとんと鳴った。\n早く、と言っているみたいだ。')],
      [['sfx', 'c15_kyu'], ...N('{buddy}のほっぺたが\nぐいぐい押し返してきた。')],
    ]],
    ['fade', 'out'], ['remove', 'bd'], ['teleport', RUN, x - 0.5, y - 0.5, 'right'], ['look', p.x + 3, p.y], put('up15', 'c15dx_sky', x, y), ['fade', 'in'],
    ...N('背中は思ったより高くて\n思ったよりずっと温かい。'),
    ...S(NO, '砂浜じゃ、おれが、\n片手で運んでたのにな。'),
    ['actor', 'dk', { sprite: 'c15c_doko', x: p.x - 4, y: p.y + 1, dir: 'right' }], ['move', 'dk', [[p.x + 1.6, p.y + 1.6]], { speed: 6 }],
    ...D('doko', '間に合ったー！　くら、できたー！\nみんなで、夜じゅう、編んだ！', '赤と、青と、緑！\n好きなの、選んで！'),
    ...S(SP, 'みんなの分も、しゃがんでくれる子、\nいるかな。'),
    ...D('doko', 'いるよ！　後ろ、見て！'),
    ['actor', 'k1', { sprite: 'ride:c15_buddy_run', x: p.x - 5, y: p.y - 1.4, dir: 'right' }], ['actor', 'k2', { sprite: 'ride:c15_buddy_run', x: p.x - 6, y: p.y + 2.4, dir: 'right' }],
    ['move', 'k1', [[p.x - 1.6, p.y - 1.4]], { speed: 4, nowait: true }], ['move', 'k2', [[p.x - 2.2, p.y + 2.4]], { speed: 4 }],
    ['actor', 'k1', { sprite: 'c15_buddy_4_fuse', x: p.x - 1.6, y: p.y - 1.4, dir: 'right' }], ['actor', 'k2', { sprite: 'c15_buddy_4_fuse', x: p.x - 2.2, y: p.y + 2.4, dir: 'right' }],
    ...N('村の三本角たちがならんで\n同じように体を低くしていた。'),
    ...S(CZ, 'え、わ、わたしもですか！？\nまだ、心の、準備が…ひゃあっ！'),
    ['fade', 'out'], ...['up15', 'dk', 'k1', 'k2'].map((k) => ['remove', k]), ['guestHide', false], ['teleport', RUN, p.x, p.y, 'right'], ['look'],
    ...mark(C15D_MARK.up), objStep(), ['fade', 'in'],
    ['bgm', 'resume'],
  ];
};
// ───── 丘から 章の おわりまで: 物語の もちぬし（リーダー）が 見て いない 間に、家族が 先へ 進んだ 時（通信が 長く 切れた）─────
//   しるしは もちぬしに 付くので、そのままだと 残りの 話を もう 見られない → 見のがした 所（c.quests.c15dMiss … 1 丘・2 名前・3 夜・4 おわり）と しるし C15D_MISSED を のこし、
//   朝の 草の 海へ 来た 時（c15d_hill_again）か、オオドンに 話した 時に、そこから 見られる（品・くら・名前は 2つに ならない）。さいごまで 見たら 消す
const note = (n) => ['call', (run) => {
  const o = run.owner, c = o.char, here = run.everyone.includes(o) && !o.away && o.runId === run.id;
  if (!here && !run.missed15) { run.missed15 = true; if (!missAt(c)) { (c.quests ||= {}).c15dMiss = run.seen15 || n; c.flags[C15D_MISSED] = true; } }
  if (here && !run.missed15) { run.seen15 = n; if (n === 5) { delete c.quests?.c15dMiss; delete c.flags[C15D_MISSED]; } }
  run.world.markDirty();
}];
const missAt = (c) => (c?.flags?.[C15D_MISSED] ? Math.max(1, Math.min(4, Number(c.quests?.c15dMiss) || 1)) : 0);
const missOf = (x) => (x.flag(C15D_MISSED) && (!x.flag(C17C_NEED) || x.flag(C17C_HOME)) ? Math.max(1, Math.min(4, Number(x.quest('c15dMiss')) || 1)) : 0);
const missScene = (n) => [
  ...(n < 3 ? [['fade', 'out'], ['night', 'day'], ['teleport', RUN, R.hill.x - 3, R.hill.y + 2, 'right'], ['look'], ['fade', 'in'], ['night']] : []),
  ...[rideEnd, hillScene, nightScene, clearScene][n - 1](),
];
// オオドンに 聞く。later … 「後で」の 時に つづける 話
const missAsk = (x, later = []) => [...D('oodon', '客人。あの丘での話、\n終わりまで、聞いておらんな。'), ['choice', '丘での話の続きを、見る？', ['見る', '後で'], [missScene(missOf(x)), later]]];
const rideEnd = () => [
  note(1),
  ...N('丘のてっぺんで\n{buddy}が止まった。', '朝日が真っ直ぐ、\nみんなの顔に当たる。'),
  ...mark(C15D_MARK.goal),
  ...S(SP, '見て。後ろ！'),
  ...N('草の海の真ん中に\n長い長い道が一本できていた。'),
  ...S(CZ, '…この大地で、一番新しい道です。\nかきます。今、すぐ、かきます！'),
  ...S(NO, 'なあ。初めてほえた時、覚えてるか。\n「きゃう」だったんだぞ。'),
  ...N('{buddy}が前足でふんばった。\n胸いっぱいに息をすった。'),
  ['wait', 800], ['sfx', 'c15d_roar'], ['shake'],
  ...S('{buddy}', 'ぐおおおおおん！！'),
  ['wait', 900], ['sfx', 'c15_horn'],
  ...N('草が一斉になびいて\n遠くの首長たちが返事をした。'),
  ...S(NO, '…ああ。\n今のは、だれが聞いても、ほえたな。'),
  ...hillScene(),
];
// 丘に 名前を つける（とちゅうで 切れても ここから）→ 夜へ
const hillScene = () => [
  ['sync'], note(2),
  ...S(SP, 'この丘にも、名前、付けようよ。\nみんなで、最初に着いた丘！'),
  ['nameLand', 'hill1', {}],
  saddlesForAll(), ['sfx', 'item'],
  ...N('「{n:hill1}」。\n地図に、新しい名前がのった。'),
  ...N('相棒の背中に\nいつでも乗れるようになった！'),
  ...mark(C15D.ride), objStep(),
  ...nightScene(),
];

// ───── 5 空の 光 ─────
const nightScene = () => {
  const h = R.hill;
  return [
    note(3), ['bgm', null], ['fade', 'out'], ['night', true], ['guestHide', true], ['teleport', RUN, h.x - 3, h.y + 2, 'up'],
    bd(h.x - 0.6, h.y + 2.4, 'left', 'sit'), put('sky15', 'c15dx_sky', h.x, h.y), ['look', h.x - 2, h.y - 2.4], ['wait', 500], ['bgm', C15D_TRACKS.last], ['fade', 'in'],
    ...N('その日は一日中走って、\n夜も丘の上にいた。', '{buddy}のおなかにもたれると\n空しか見えない。'),
    ['wait', 900],
    ...N('北の果てに赤い山。\nそのとなりに青い山。'),
    ...S(CZ, '燃える山と、凍る山が、\n…おとなり、なんですね。'),
    ...S(SP, 'けんか、しないのかな。'),
    ...S(NO, '明日、考えよう。\n今日は、もう、腹いっぱいだ。'),
    ...S(CZ, 'あ、あの！　ねむる前に、これ。\n…型を、取っておいたんです。'),
    ...N('{buddy}の足跡と、みんなの足跡。\n小さなお守りにならんでいる。'),
    giveFun15d(C15D_MEMORY),
    ...S(CZ, '初めての、足跡です。\nここに、最初に来た日の。'),
    ['wait', 900], ['sfx', 'c15_far'], ['wait', 700],
    ...N('遠い谷で王の声がした。\nもう、探す声ではなかった。'),
    ['wait', 600], ['sfx', 'c15_knock'],
    ...N('こつん、と。\nもう一つ、聞こえた気がした。'),
    ['wait', 1600],
    put('star15', 'c15dx_sky', h.x, h.y), ['sfx', 'sparkle'], ['wait', 3400],
    ...N('星が一つ落ちた。', '赤い山と青い山の、ちょうど間に。'),
    ['wait', 700],
    ...N('{buddy}が立ち上がって\n光の消えた所を見つめている。'),
    ...S(SP, '…行きたいんだね。'),
    ...S(NO, 'なら、決まりだ。'),
    ['wait', 900],
    ['sync'], ['flag', C15D.act4], ...clearScene(), // 2つの しるしは いっしょに（間で 切れると 章の クリアが 立たない）。夜の とちゅうで 切れたら、夜の はじめから
  ];
};
// 章の おわり → 村へ（しるしだけ 先に 付いて 切れた 人も ここから）
const clearScene = () => [
  note(4),
  ...mark(C15D.clear), objStep(),
  ['bgm', C15D_TRACKS.title],
  ['chapter', C15D_TITLE.chapter, '完'],
  ['fade', 'out'], ...['bd', 'sky15', 'star15'].map((k) => ['remove', k]), ['look'], ['guestHide', false], ['night'],
  ['teleport', VIL, 23, 36, 'down'], ['spawn', VIL, V.arrive.x, V.arrive.y], ['fade', 'in'],
  ...D('oodon', 'よく帰った、客人！\nわしらは、もう、足音の主を知っている。'),
  ['sync'], note(5), objStep(), ['bgm', 'resume'],
];
const rideAgainEnd = () => [
  ...N('丘に着いた。\n今日の朝日も一番だ。'),
  ['if', (x) => gotFun(x, 'c15df_crown'), [], [...S(SP, 'お花、つんできたよ！\nつゆが、きらきらしてる！'), giveFun15d('c15df_crown')]],
];

// ───── しらべる 物・もう一度 走る ─────
const goVillage = () => [['fade', 'out'], ['teleport', VIL, 23, 36, 'down'], ['fade', 'in'], ['bgm', 'resume']];
const goRide = () => [['fade', 'out'], ['teleport', RUN, R.arrive.x, R.arrive.y, 'right'], ['call', (run) => QV_HOOKS.again(run, 'c15d_ride')], ['fade', 'in'], ['bgm', 'resume']];
const goMorning = (x) => [['fade', 'out'], ['teleport', RUN, x.flag(C15D_MARK.goal) ? R.hill.x - 6 : R.arrive.x, x.flag(C15D_MARK.goal) ? R.hill.y + 0.5 : R.arrive.y, 'right'], ['fade', 'in'], ['bgm', 'resume']];
// 谷 ←→ 村: 相棒の 背中で すぐ（買い物・休みに もどれる。物語の しるしは うごかさない）
const goGate = () => [['fade', 'out'], ['teleport', BONE, B.arrive.x, B.arrive.y - 2, 'up'], ['fade', 'in'], ['bgm', 'resume']];
const valleyAsk = () => [['choice', '骨の谷の入口まで、\n{buddy}が、送ってくれそうだ。', ['谷へ行く', 'やめておく'], [goGate(), []]]];
const homeAsk = () => [['choice', '{buddy}が、村の方を見ている。', ['村へもどる', 'やめておく'], [goVillage(), []]]];
// 記念の お守り: 丘の 夜に いなかった 人・受け取る 前に とじた 人も、あとで 長から（1人 1つ）
const keepsake = (x) => (gotFun(x, C15D_MEMORY) ? [] : [...D('oodon', '客人。これを、忘れておるぞ。\n初めての足跡の、お守りだ。'), giveFun15d(C15D_MEMORY)]);
const rideAsk = (x, home) => [['choice', 'また、{buddy}と、草の海を走る？', ['走る', ...(home ? ['村へもどる'] : []), 'やめておく'], [goRide(), ...(home ? [goVillage()] : []), []]]];
const KING_LOOK = [
  () => N('王は片目を開けてこっちを見た。\n…また、とろんと閉じた。'),
  () => [...N('魚がきれいにならんでいる。\n一ぴきも、へっていない。'), ...S(SP, '…きれいに、ならべたね。')],
  () => [...N('王の寝息で草がゆれる。\n卵がゆりかごみたいに動いた。'), ...S(NO, '…起こさないように、行くぞ。')],
];
let look = 0;

// ───── 村の 人の せりふ: d … この 幕の 間 / e … 章の おわりの あと ─────
export const TALK15D = {
  horn: { d: '谷へ行くなら、一曲、鳴らすよ！\nプオーッ！　…がんばれ、の音！', e: '{buddy}の声、ここまで聞こえた！\nラッパ、負けたよ！' },
  garden: { d: '王様の足跡にね、水がたまって、\nそこに、花が咲いたの。', e: '足跡の花に、名前を付けたの。\n「王様の、落とし物」！' },
  doko: { d: '待つの、得意じゃない。\nでも、しゃがむまで、待つ！', e: 'ドコのも、しゃがんでくれたよ！\n三十七回目に！' },
  rope: { d: '何を編んでるかは、まだ秘密。\n赤と、青と、緑だよ。', e: 'くらの乗り心地は、どう？\nほつれたら、いつでも直すよ。' },
  cook: { d: '谷へ行くなら、おべんとうだよ！\nほら、大きな口で、食べな！', e: '王様の魚には、だれも手を出さないよ。\n…大事な、魚だからね。' },
  oodon: { d: 'こわいものほど、よく見てこい。\n足音がしたら、骨のかげだ。', e: '知らぬ足音は、こわい。\n知っている足音は、うれしいものだな。' },
  master: { d: '足音にも、くせがある。\nあれは…何かを、数えている足だ。', shop: 'ばちをけずったら、止まらなくなってな。\n剣も、よろいも、けずったぞ！', e: '今朝の足音は、いい音だった。\nゆっくりで、丸い。' },
  watch: { d: '草の海の東のはしに、道ができた。\n大きな足が、草をふんでいったんだ。', e: '北を、ずっと見ている。\n赤い山と、青い山。…おかしな、おとなりさんだ。' },
  herb: { d: '骨の谷の草は、苦くないんだって。\n…つまらない草だね。', e: '王様に、薬草をあげたの。\nすごい顔、したけど、全部食べたよ！' },
  keeper: { d: 'あの子は、だれに、\n一番に、しゃがむのかしらね。', e: '{buddy}が選んだのは、あなた。\n…最初から、分かってたけどね。' },
  fisher: { d: '川の魚が、毎朝、一ぴき減るんだ。\n大きな口の、だれかさんの仕業だな。', e: 'いい魚が取れたら、谷の口に\n置いてくる事にしたよ。' },
  nurse: { d: '足音がすると、赤ちゃんが起きるの。\nでもね、泣かないのよ。不思議ね。', e: '王様の寝息、ここまで聞こえるの。\nみんな、よくねむれるわ。' },
};
const FUN_TALK = {
  cook: { id: 'c15df_niku', on: 'd', say: 'これも、持っておいき！\n骨つき肉…に、見えるバットだよ！' },
  rope: { id: 'c15df_jaw', on: 'e', say: '王様の顔、忘れないように、\n編んでみた！　かぶってみて！' },
  keeper: { id: 'c15df_plush', on: 'e', say: '小さかったころの、あの子よ。\nわたの体で、作ってみたの。' },
};
const folk = (k, old) => (x) => {
  if (!x.flag(C15D.start)) return old ? old(x) : [];
  const now = x.flag(C15D.act4) ? 'e' : 'd', f = FUN_TALK[k], gift = f && (f.on === 'd' || now === 'e') && !gotFun(x, f.id) ? [...D(k, f.say), giveFun15d(f.id)] : [];
  if (k === 'nurse') { const rest = old(x).filter((s) => s[0] === 'choice'); return [...D(k, TALK15D[k][now]), ...rest]; }
  if (k === 'cook') { const more = gift.length ? [] : old(x).filter((s) => s[0] === 'choice'); return [...D(k, TALK15D[k][now]), ...gift, ...more]; }
  if (k === 'master') return [...D(k, TALK15D[k][now], TALK15D[k].shop), ['shop', C15D_SHOP]];
  if (k === 'oodon' && now === 'e' && missOf(x)) return missAsk(x);
  if (k === 'oodon') return [...D(k, TALK15D[k][now]), ...(now === 'e' ? keepsake(x) : []), ...(x.flag(C15D_MARK.gate) ? valleyAsk() : [])];
  // 走る 朝の とちゅうで、ほかの 所へ 来て しまった 時: 相棒の 所へ もどれる（前は 二度と もどれなかった）
  if (k === 'doko' && x.flag(C15D_MARK.up) && !x.flag(C15D.clear)) return [...D(k, 'あの子、草の海のはしで、待ってるよ！'), ['choice', '{buddy}の所へ、もどる？', ['もどる', 'やめておく'], [goMorning(x), []]]];
  if (k === 'doko' && now === 'e') return [...D(k, TALK15D[k].e), ...rideAsk(x)];
  return [...D(k, TALK15D[k][now]), ...gift];
};

// ───── だいほん ─────
const SEEN = { pack: '__c15dPack', king: '__c15dKing' };
const seen = (x, k) => !!x.c?.[SEEN[k]];
const see = (k) => ['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN[k], { value: true, enumerable: false, configurable: true, writable: true }); }];
export const C15D_HOOKS = { missOf, missAsk, go: '{buddy}が、走り出した！', hideEnd, rideEnd, rideAgainEnd, setSaddle };
export function c15dScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c15d_start_event: on((x) => (x.flag(C15D_NEED) && !x.flag(C15D.start) ? startScene() : [])),
    c15d_gate_event: on((x) => (x.flag(C15D.start) && !x.flag(C15D_MARK.gate) ? gateScene() : [])),
    c15d_road_event: on((x) => (x.flag(C15D.start) && !x.flag(C15D_MARK.road) ? roadScene() : [])),
    c15d_nest_event: on((x) => (x.flag(C15D.hide) && !x.flag(C15D.nest) ? nestScene() : [])),
    c15d_ship_event: on((x) => (x.flag(C15D.nest) && !x.flag(C15D.egg) ? shipScene() : [])),
    c15d_pack_event: on((x) => (x.flag(C15D.egg) && !x.flag(C15D_MARK.pack) ? [see('pack'), ...packScene(!seen(x, 'pack'))] : [])),
    c15d_king_event: on((x) => (!x.flag(C15D.egg) || x.flag(C15D.king) ? [] : x.flag(C15D_MARK.roar) ? returnScene(true) : [see('king'), ...kingScene(!seen(x, 'king'))])),
    c15d_morning_event: on((x) => (x.flag(C15D.king) && !x.flag(C15D_MARK.up) ? morningScene() : [])),
    c15d_hill_event: on((x) => (!x.flag(C15D_MARK.goal) || x.flag(C15D.clear) ? [] : missOf(x) ? missScene(missOf(x)) : x.flag(C15D.act4) ? clearScene() : x.flag(C15D.ride) ? nightScene() : hillScene())),
    c15d_hill_again: on((x) => (x.flag(C15D.clear) && missOf(x) ? missScene(missOf(x)) : [])), // 見のがした 話の つづき
    c15d_plate_hill1: () => [['nameLand', 'hill1', { rename: true }]],
    c15d_doko: on((x) => [...D('doko', '朝の草の海、全部、わたしたちのだ！\n…競走、する？'), ...rideAsk(x, true)]),
    c15d_x_sign: on(() => [...N('板に足跡の絵が三つ。\n大、もっと大、とても大。'), ...N('とても大、の所にだけ\nたくさんの丸が付いている。'), ...homeAsk()]),
    c15d_x_iron: on((x) => (x.flag(C15D.king) ? N('四角い足跡。\n北の方へ続いて、岩の上で消えていた。') : N('四角い足跡。\nふちが定規で引いたみたいに真っ直ぐだ。'))),
    c15d_x_fish: on(() => N('魚が一ぴき。\nまだぬれている。')),
    c15d_x_egg: on(() => [['sfx', 'c15_knock'], ...N('そっと耳を当ててみた。\n…こつん。')]),
    c15d_x_king: on(() => KING_LOOK[look++ % KING_LOOK.length]()),
    c15d_x_shell: on((x) => (gotFun(x, 'c15df_dig') ? N('うずまきの化石。\n見ていると少しねむくなる。') : [...N('うずまきの化石のとなりに\nぼうしがかけてある。'), ...S(CZ, '「発掘隊　予備」…。\n二十年も前の、日付です！'), giveFun15d('c15df_dig')])),
    c15d_x_skull: on((x) => (gotFun(x, 'c15df_kigu') ? N('頭の骨の中は、すずしくて静かだ。\n昼寝に、ちょうどいい。') : [...N('頭の骨の中に、骨が立っている。\n…布だ。背中にボタンがある。'), ...S(NO, 'だれが着るんだ、これ。\n…おい、こっちを見るな。'), giveFun15d('c15df_kigu')])),
  };
}
export const CH15D_STORY_SCRIPTS = ['c15d_start_event', 'c15d_gate_event', 'c15d_road_event', 'c15d_nest_event', 'c15d_ship_event', 'c15d_pack_event', 'c15d_king_event', 'c15d_morning_event', 'c15d_hill_event', 'c15d_hill_again', 'c15d_doko'];

const at = (map, p, o = {}) => ({ map, x: p.x, y: p.y, ...o });
const sea = at(C15B_MAP.sea, { x: 95, y: 40 }), toB = [sea, at(BONE, B.gateScene)], road = [sea, at(BONE, B.goal)], deep = [sea, at(BONE, B.north[1]), at(DEEP, { x: 24, y: 33 })];
export const CH15D_OBJECTIVE_TARGETS = {
  [C15D_OBJ.go]: [at(VIL, { x: 28, y: 41 })],
  [C15D_OBJ.start]: toB, [C15D_OBJ.gate]: [sea, at(BONE, { x: 21, y: 30 })], [C15D_OBJ.road]: road, [C15D_OBJ.hide]: deep,
  [C15D_OBJ.nest]: [at(DEEP, E.south[1]), at(BONE, B.ship)], [C15D_OBJ.egg]: deep,
  [C15D_OBJ.king]: [at(BONE, B.north[1]), at(DEEP, { x: 24, y: 38 })],
  [C15D_OBJ.up]: [at(RUN, R.hill), { npc: 'c15c_x_doko' }], [C15D_OBJ.goal]: [at(RUN, R.hill), { npc: 'c15c_x_doko' }], // 走る 朝の 外に いる 時は ドコ（もどして くれる）
  [C15D_OBJ.act4]: [at(VIL, { x: 28, y: 41 })], [C15D_OBJ.miss]: [at(VIL, { x: 28, y: 41 })],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH15D_OBJECTIVE_TALK = {
  [C15D_OBJ.go]: T4('大きな太鼓のそばに、オオドンがいる。', '地面が、ゆれたぞ！　わくわくするな！', '{buddy}が、また大きくなったみたいですよ。', '洗たく物が、あるいてたの！'),
  [C15D_OBJ.start]: T4('草の海の、東のはしへ行ってみよう。', '王様だろうが、会いに行くぜ！', 'こわい時は、こわいと言いましょうね。', 'ほねの、おうち？　おばけ、いない？'),
  [C15D_OBJ.gate]: T4('骨の道を、北へ進もう。', 'このあばら骨、おれの家より広いぞ！', '{buddy}が、静かですね。', 'ほねさん、こんにちはー！'),
  [C15D_OBJ.road]: T4('地面がゆれたら、骨のかげ。静かなら、走る。', '後ろは、見えてないみたいだぜ！', '見つかっても、食べられはしないようです。', 'しーっ。小さくなるの、得意！'),
  [C15D_OBJ.hide]: T4('足跡が、北へ続いている。', '王様の家を、見に行くのか！', 'そっと、です。そっと。', 'おうさま、おうちに、いるかな？'),
  [C15D_OBJ.nest]: T4('南の砂地から、声がした。', 'あの声、間違いなく、あいつらだ！', 'あの魚…。いえ、行きましょう。', 'おさかな、だれのだったの？'),
  [C15D_OBJ.egg]: T4('卵を、返しに行こう。北の、谷の奥だ。', '落とすなよ！　おれは、持たないぞ！', '三枚の毛布が、温かいですね。', 'たまごさん、もうすぐ、おうちだよ。'),
  [C15D_OBJ.king]: T4('谷の入口の方へ、もどって休もう。', 'あの王様、いいやつだったな！', 'もう少し、見ていても、いいですよ。', 'おうさま、ばいばい。また、くるね！'),
  [C15D_OBJ.up]: T4('風が、気持ちいい。東の丘まで行こう。', '一番乗りは、もらったぜ！', '落ちないように、しっかりつかまって。', 'はやい、はやーい！'),
  [C15D_OBJ.goal]: T4('今夜は、丘の上で星を見よう。', '走ったら、腹がへったぜ！', '夜風が、冷たくなってきましたよ。', 'おほしさま、いっぱい、でるかな？'),
  [C15D_OBJ.miss]: T4('オオドンが、丘での話を、覚えていてくれるよ。', 'あの夜の話、おれも、もう一度聞きたいぜ！', '見られなかった所から、話してくれますよ。', 'おおどんさんの、おはなし、すき！'),
  [C15D_OBJ.act4]: T4('赤い山と、青い山の間。何が落ちたんだろう。', '熱い山と、寒い山！　両方登るぞ！', '{buddy}が、北を見て、待っています。', 'おほしさま、おむかえに、いこう！'),
};
export const CH15D_PROGRESS = [[C15D_NEED, C15D_OBJ.go], ...ORDER.slice().reverse().map(([f, k]) => [f, C15D_OBJ[k]]), [(c) => missed((f) => !!c.flags?.[f]), C15D_OBJ.miss]];
export function applyCh15d(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c15dScripts(open));
  for (const id of CH15D_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
  if (!open) return;
  // 村の 人: 話が すすむと、ひとことが かわる（applyCh15c が 毎回 もとの 台本を 入れた すぐ あとに つつむ）
  for (const k of Object.keys(TALK15D)) { const id = `c15c_v_${k}`, old = SCRIPTS[id]; SCRIPTS[id] = Object.assign(folk(k, old), old); }
  SCRIPTS.c15c_v_oodon.storyIf = (x) => x.flag(C15D.act4) && !!missOf(x); // つづきは みんなで 見る
}
mergeBossHints({}, { retry: { [C15D_BATTLE.pack]: 'c15d_pack_event', [C15D_BATTLE.king]: 'c15d_king_event' }, who: { [C15D_BATTLE.pack]: NO, [C15D_BATTLE.king]: NO } });
