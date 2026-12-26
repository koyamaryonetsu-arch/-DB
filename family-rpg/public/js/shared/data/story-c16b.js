// 第5部 第2章 第2幕「火の山」（第157回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch2.md。芯「ちがうから、となりに いる」）
//   0 ふもと（c16b_start）→ 1 赤い 水晶の 林・火を ともす 竜（c16b_lamp。火種を もらう）→ 渡し台（world/pass-table16.js。火種を 送る・氷を 受けとる）
//   → 2 よう岩の 川（c16b_ice → c16b_cross。石の 道は world/qv-scenes-c16b.js）→ 3 主の 広間・ドロドン（c16b_boss）→ 4 火の 根の 口（c16_act2）
// きまり: 竜も カメも 人の 言葉は 話さない（しぐさと 音だけ）。だれも わるく ない。落ちた 星の 正体は 書かない。第3幕（story-c16c.js）と かがみの 形: 熱すぎて 寒い ←→ 寒すぎて 暑い
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C16B, C16B_NEED, C16B_MAP, C16B_BATTLE, C16B_TRACKS, C16B_ACT_TITLE } from '../maps/c16b-flags.js';
import { C16B_MARK } from '../maps/c16b-names.js';
import { FOOT_POS16B as F, RIVER_POS16B as R, HALL_POS16B as H } from '../maps/c16b-rows.js';
import { MONSTERS } from './monsters.js';
import { ITEMS } from './items.js';
import { C16B_OBJ, objective16b, objectiveAt } from './c16bc-objective.js';
import { mergeBossHints } from './boss-hints.js';
import { addItem } from '../stats.js';
import { partyOf } from '../world/party.js';
import { make16 } from '../world/pass16.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // ここまでの 文を 読み終わってから しるし（先に 付くと、読む とちゅうで 切れた 時に 場面が とぶ）。品は しるしの すぐ あとに おく（前に おくと 2回、間に 文を はさむと 0回に なる ことが ある）
// 章の ごほうび（しるしの すぐ あとに おく）: その 場の 人は いつもの「手に入れた！」。同じ パーティーで 章の 土地に いて、その 場に いない 人（となりの 山・話の とちゅう・通信が 切れて いる）にも 同じ 時に 1回だけ
export const share16 = (list, land = /^c16/, own = null) => ['call', (run) => { // land … その 章の 地図の 名前・own … もらったら きえる 1人ずつの しるし（story-c16c.js の 坂）
  const w = run.world, p = partyOf(w, run.owner) || partyOf(w, run.init); // もちぬしが 物語を 去って いても、のこった 家族へは 同じに
  if (own && !run.owner.inWorld) delete run.owner.char?.flags[own]; // 去った もちぬしの 分は、すぐ 後の ['item'] で（world/scripts.js の gets）
  for (const m of new Set([run.owner, ...(p?.members || []).map((id) => w.sessions.get(id))])) {
    if (!m?.inWorld || !(m === run.owner || land.test(m.map || '')) || run.everyone.includes(m)) continue; // もちぬし（しるしが 付く 人）は どこに いても
    for (const [item, n] of list) addItem(m.char, item, n);
    if (m === run.owner) (run.paid ||= []).push(...list.map(([item]) => item));
    if (own) delete m.char.flags[own];
    w.sendSelf(m);
    if (!m.away) w.send(m, { t: 'toast', text: `${run.init.char.name}の所から、おすそわけ！\n${list.map(([item, n]) => `${ITEMS[item].name}を${n}個`).join('、')}手に入れた` });
  }
  if (own) for (const m of run.everyone) delete m.char.flags[own];
  w.markDirty();
}];
export const spoils16 = (...list) => [share16(list), ...list.map(([item, n]) => ['item', item, n])];
export const OTHER_DONE16B = 'c16_act3'; // となりの 山（第3幕）が 終わって いる
const showMon = (id) => (MONSTERS[id.split('~')[0]] ? [['showMon', id]] : []);

export const C16_CHAPTER = '第2章　燃える氷';
export const C16B_TITLE = { chapter: C16_CHAPTER, act: `第2幕　${C16B_ACT_TITLE}` };
export const objStep16b = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objectiveAt(run.owner.map, objective16b)((f) => !!c.flags?.[f])]]); }];
const obj = objStep16b;

// ───── 0 ふもと ─────
const startScene = () => [
  ['bgm', null], ['look', F.arrive.x + 1, F.arrive.y - 8], ['wait', 600], ['sfx', 'rumble'],
  ...N('赤い山が目の前で息をしている。\nふう。…ふう。'),
  ...S(SP, 'あっつーい！\nくつから、湯気が出てる！'),
  ...S(CZ, '岩です。\nあの赤い川、岩が、とけてます！', '溶岩、っていうんです。\nさわったら、だめですよ！'),
  ...N('{buddy}は足を一本ずつ\n代わりばんこに上げている。'),
  ...S(NO, '…おまえが一番、かしこいな。'),
  ['look'],
  ...mark(C16B.start), obj(),
  ['bgm', C16B_TRACKS.title || C16B_TRACKS.foot], ['chapter', C16B_TITLE.chapter, C16B_TITLE.act], ['bgm', 'resume'],
];

// ───── 1 火を ともす 竜 ─────
const giveEmber = (more) => ['call', async (run) => {
  const r = make16(run.world, run.init, 'ember');
  if (r.ok) { run.batch.push(['sfx', 'item']); run.say(`${run.init.char.name}は消えない火種を受け取った！`); return; }
  if (r.why === 'hand') run.say('もう、手に持っている。\n入口の渡し台へ持っていこう。');
  else run.say(more ? '渡し台は、いっぱいだ。\nとなりの山で、使ってもらおう。' : '渡し台には、もう火種がならんでいる。');
}];
const lamperAct = (id, sprite, p, dir = 'down') => ['actor', id, { sprite, x: p.x + 0.5, y: p.y + 0.9, dir }];
const lampScene = () => {
  const g = F.grove, L = { x: 29.4, y: 26 }, K = { x: 31, y: 28 };
  return [
    ['bgm', null], ['fade', 'out'], ['guestHide', true], ['teleport', C16B_MAP.foot, 27, 30, 'up'], ['look', g.x + 0.6, g.y + 1], ['fade', 'in'],
    ...N('赤い水晶が林のように立っている。\nどれも火が消えて暗い。'),
    lamperAct('la', 'c16b_lamper', { x: 34, y: 25 }, 'left'), ['sfx', 'c15b_rustle'], ['move', 'la', [[L.x, L.y]], { speed: 2 }],
    ...N('水晶の後ろから竜が出てきた。\n頭のつのに小さな火がある。'),
    ['wait', 500], ['sfx', 'wind'],
    ...N('竜は水晶に息をかけた。\n…ぽ。火がともった。', '…消えた。'),
    ...S(SP, 'あ。'),
    lamperAct('ki', 'c16b_lamper_kid', { x: 35, y: 27 }, 'left'), ['move', 'ki', [[K.x, K.y]], { speed: 3 }],
    ...N('子どもの竜が前に出た。\n思い切り息をすって…'),
    ['wait', 900], ['sfx', 'click'],
    ...N('ちょん。\nマッチみたいな火が出た。'),
    ...S(SP, 'かわいい！'),
    ...N('二ひきはぴったりくっついて\nぶるぶるふるえている。'),
    ...S(NO, '待て。\nこんなに熱いのに、寒いのか？'),
    ...S(CZ, '熱すぎるんです！\n体が、火を作るのを、休んでるんです！'),
    ...S(NO, '真夏に、なべは作らない。\n…そういう事か。'),
    ...S(CZ, 'すごく、合ってます。'),
    ...S(SP, '山が、すずしくなれば、いいんだね。\n氷とか、ないかなあ。'),
    ...S(CZ, 'となりの青い山は、氷だらけです。\nあっちは、火がほしいはずです！'),
    ['wait', 400],
    ...N('大きい竜が胸の火に手を入れた。\n赤いつぶを一つ、差し出す。'),
    ...S(SP, '…くれるの？\n自分だって、寒いのに。'),
    ['choice', '竜が、じっと見ている。', ['大事に、届けるね', '寒いのに、いいの？'], [
      N('竜はこくんとうなずいた。\nつのの火が少しだけ明るい。'),
      N('子どもの竜が胸をはった。\n…ちょん、と火が出た。'),
    ]],
    ...mark(C16B.lamp), giveEmber(false), obj(),
    ...S(NO, '入口に、石の台があったな。\nあれは、渡し台だ。'),
    ...S(CZ, '置いた物を、となりの山へ、\n{buddy}が運んでくれます！'),
    ...N('{buddy}が鼻を鳴らした。\n任せろ、という顔だ。'),
    ['fade', 'out'], ['remove', 'la'], ['remove', 'ki'], ['look'], ['guestHide', false], ['fade', 'in'], ['bgm', 'resume'],
  ];
};

// ───── 2 よう岩の 川 ─────
const riverScene = () => [
  ['look', 22, 55], ['wait', 600], ['sfx', 'fire'],
  ...N('道が川で切れていた。\n水じゃない。とけた岩の川だ。'),
  ...S(NO, '橋は…かけても、とけるな。'),
  ['look', 24, 59], ['wait', 400],
  ...N('岸に平たい石がある。\n氷の形のくぼみが一つ。'),
  ...S(CZ, 'ここに、冷たい物を置いて、\n渡ってたんですね。'),
  ['look'],
  ...mark(C16B_MARK.river), obj(),
];
const iceSet = () => [
  ['bgm', null], ['sfx', 'dig'], ...N('こと。\n氷を置くと、川が、じゅわっと鳴いた。'),
  ...S(NO, '道が、できるぞ。\n…おい。はしから、赤くなってないか。'),
  ...S(SP, '走れー！'),
  ...mark(C16B.ice), obj(), ['bgm', 'resume'],
];
const crossScene = () => [
  ['look', 22, 9], ['wait', 300], ['sfx', 'c15_splash'],
  ...N('振り返ると道はもうない。\n赤い川からカメが顔を出した。'),
  ...S(CZ, '地図に、かけません…。\n消える道の、記号がないです。'),
  ...S(NO, '「走れ」と、書いておけ。'),
  ...N('カメは前足で奥を指した。\n何度も、何度も。'),
  ...S(SP, '…だれか、困ってるの？'),
  ['look'],
  ...mark(C16B.cross), ...spoils16(['star_shard', 14]), obj(),
];

// ───── 3 ドロドン ─────
const B = [H.boss.x + 0.5, H.boss.y + 1.4];
const doro = (st = '', dir = 'down') => ['actor', 'dd', { sprite: `monf:${C16B_BATTLE.dorodon}${st}@136`, x: B[0], y: B[1], dir }];
const stage = (st) => [['fade', 'out'], ['guestHide', true], ['teleport', C16B_MAP.hall, H.stand.x, H.stand.y, 'up'], ['look', B[0], B[1] + 3], doro(st), ['fade', 'in']];
const turtles = () => [['actor', 't1', { sprite: 'c16b_turtle', x: B[0] - 7.4, y: B[1] + 2.4, dir: 'right' }], ['actor', 't2', { sprite: 'c16b_turtle', x: B[0] + 7.4, y: B[1] + 2.6, dir: 'left' }]];
const bossScene = (first) => [
  ['bgm', null], ...stage(''), ...turtles(),
  ...(first ? [
    ...N('広間の真ん中に黒い岩の山。\n…山が、ため息をついた。'),
    ['sfx', 'wind'], ...S(SP, '生きてる！'),
    ...N('大きな大きなカメだった。\n背中の岩が厚くて立てない。'),
    ['move', 't1', [[B[0] - 5.8, B[1] + 2.4]], { speed: 1, nowait: true }], ['move', 't2', [[B[0] + 5.8, B[1] + 2.6]], { speed: 1 }], ['sfx', 'dig'], ['shake'],
    ...N('カメたちが、うんうん押している。\n…びくともしない。'),
    ...S(CZ, '溶岩が、固まって、固まって、\n何十年分も、のってます！'),
    ...S(NO, 'かたこり、どころじゃないな。'),
    ...S(CZ, '赤い所は、まだ、やわらかいです。\nあそこなら、割れます！'),
    ...S(NO, 'よし。たたくのは、岩だけだ。\n…動くなよ、大将！'),
    ...N('動けたら、苦労しない。\nという顔をされた。'),
  ] : N('主はまだ、こうらが重そうだ。\n赤い所をねらおう。')),
  ['sync'], ...seen(), ...showMon(C16B_BATTLE.dorodon), ['battle', C16B_BATTLE.dorodon], ['showMon', null],
  ['flag', C16B_MARK.calm], ['sync'], ...calmScene(false),
];
const calmScene = (again) => [
  ['bgm', null], ...(again ? stage('~calm') : [doro('~calm')]), ...turtles(),
  ['sfx', 'smash'], ...N('ぱきん。\n最後の岩が落ちた。'),
  ['wait', 700],
  ...N('主はそっと立ち上がった。\n足踏みを一つ。…二つ。'),
  ['wait', 500], ['sfx', 'run'],
  ['move', 'dd', [[B[0] + 9, B[1] + 1], [B[0] + 6, B[1] + 6], [B[0] - 7, B[1] + 6], [B[0] - 9, B[1] + 1], [B[0], B[1] - 1.6], [B[0] + 9, B[1] + 1], [B[0] + 6, B[1] + 6], [B[0] + 5, B[1] + 1]], { speed: 11 }],
  ...N('走った。\nものすごく、速かった。'),
  ...S(NO, '…カメ、だよな？'),
  ...S(CZ, 'カメです。\nさっきまでは、確かに。'),
  ['look', B[0], B[1] + 4],
  lamperAct('la', 'c16b_lamper', { x: 24, y: 30 }, 'up'), lamperAct('ki', 'c16b_lamper_kid', { x: 20, y: 30 }, 'up'),
  ['move', 'la', [[25, 25.6]], { speed: 3, nowait: true }], ['move', 'ki', [[19.6, 25.4]], { speed: 3 }],
  ...N('すずしい風がぬけていく。\n林の竜たちもやって来た。'),
  ...N('子どもの竜が前に出た。\n思い切り息をすって…'),
  ['wait', 1100], ['actor', 'fl', { sprite: 'c16x_bigflame', x: 19.6, y: 23.6, dir: 'down' }], ['flash'], ['sfx', 'blast'],
  ['actor', 'ki', { sprite: 'c16b_lamper_kid_warm', x: 19.6, y: 25.4, dir: 'up' }], ['actor', 'la', { sprite: 'c16b_lamper_warm', x: 25, y: 25.6, dir: 'up' }], // 火が もどって 元気に なる
  ...N('ぼうっ！！\n広間の水晶が全部ともった。'),
  ...S(SP, 'マッチじゃ、なくなった！'), ['remove', 'fl'],
  ...N('一番おどろいたのは本人だった。\n…しりもちをついている。'),
  ['look', H.root.x + 0.5, H.root.y + 1.6], ['wait', 600], ...mark(C16B_MARK.root), ['sfx', 'door'],
  ...N('主が座っていた所に\n大きな穴が開いていた。'),
  ...S(CZ, '下へ、続いてます！\n山の、根っこの方です！'),
  ...S(NO, 'ずっと、ふたになってたのか。\n…本人は、知らなかった顔だな。'),
  ...N('ドロドンはそっと\n目をそらした。'),
  ['if', (x) => x.flag(OTHER_DONE16B), bothScene16('fire'), [...S(SP, 'となりの山にも、行ってみよう。\n火種、ちゃんと、届いてるかな。')]],
  ...mark(C16B.boss), ...mark(C16B.act2), ...spoils16(['star_shard', 16], ['silver_shard', 16]), obj(),
  ['fade', 'out'], ...['dd', 't1', 't2', 'la', 'ki'].map((k) => ['remove', k]), ['look'], ['guestHide', false], ['fade', 'in'], ['bgm', 'resume'],
];
// 2つの 山が 両方 終わった（あとに 終わった 方の さいごで 1回）
export function bothScene16(side) {
  return [
    ['wait', 500], ['sfx', 'c15_far'],
    ...N(side === 'fire' ? 'となりの山から風が届いた。\n…ちょうどいい、冷たさだ。' : 'となりの山から風が届いた。\n…ちょうどいい、温かさだ。'),
    ...S(CZ, '谷のお湯も、今ごろ、\nぴったりの温度です。'),
    ...S(NO, '熱いのと、冷たいのが、\nとなりにいるから、か。'),
    ...S(SP, 'おとなりさんって、いいね。'),
  ];
}

// ───── あとの ひとこと ─────
const LAMPER = (x) => (x.flag(C16B.act2) ? N('竜は水晶を一つずつともしていく。\n林はもう暗くない。') : N('竜がふるえながら\n胸の火に手を入れた。'));
let step = 0;
// お礼の 見た目の 品（品は 戦いの 係の 物。まだ ない 間は 何も 起きない）。話しかけた 人だけ・家族は それぞれ 1回
export const gift16 = (flag, item, text) => ['call', async (run) => {
  const me = run.init.char, parts = run.parts; if (!ITEMS[item] || me.flags[flag]) return;
  run.parts = [run.init]; run.solo = true;
  try { await run.runSteps([...N(text), ['item', item, 1]]); if (!run.aborted) me.flags[flag] = true; } finally { run.parts = parts; run.solo = false; }
}];
export function c16bScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c16b_start_event: on((x) => (x.flag(C16B_NEED) && !x.flag(C16B.start) ? startScene() : [])),
    c16b_lamp_event: on((x) => (x.flag(C16B.start) && !x.flag(C16B.lamp) ? lampScene() : [])),
    c16b_north_event: on((x) => (x.flag(C16B.start) && !x.flag(C16B.lamp) ? [...S(CZ, '待ってください。\n林の中に、だれか、いました！'), ['teleport', C16B_MAP.foot, 27, 8, 'down']] : [])),
    c16b_river_event: on((x) => (x.flag(C16B.lamp) && !x.flag(C16B_MARK.river) ? riverScene() : [])),
    c16b_cross_event: on((x) => (x.flag(C16B.ice) && !x.flag(C16B.cross) ? crossScene() : [])),
    c16b_boss_event: on((x) => (!x.flag(C16B.cross) || x.flag(C16B.act2) ? [] : x.flag(C16B_MARK.calm) ? calmScene(true) : bossScene(!x.c?.__c16bDoro))),
    c16b_x_lamper: on((x) => (!x.flag(C16B.lamp) ? [] : [...LAMPER(x), giveEmber(true), ...(x.flag(C16B.act2) ? [gift16(C16B_MARK.g1, 'c16bf_hanabi', '竜が、つのに服をかけてきた。\n雪と花火の、模様だ。')] : [])])),
    c16b_x_kid: on((x) => (!x.flag(C16B.lamp) ? [] : x.flag(C16B.act2) ? [['sfx', 'fire'], ...N('ぼうっ！\n…まゆ毛がちょっとこげた。'), gift16(C16B_MARK.g2, 'c16bf_match', '子どもの竜が、何かくれた。\n昔の自分くらいの、小さな火だ。')] : [['sfx', 'click'], ...N(['ちょん。\nマッチの火が出た。', '子どもの竜は息をためている。\n…くしゃみだった。', '…ちょん。\nどうだ、という顔をしている。'][step++ % 3])])),
    c16b_x_doro: on(() => [...N('ドロドンのこうらはつやつやだ。\nさっきから、ずっと足踏みしている。'), gift16(C16B_MARK.g3, 'c16bf_koura', 'ドロドンが、すごい速さで来て、\nすごい速さで、何か置いていった。')]),
    c16b_x_bath: () => [], // 谷の 湯に ならんで つかる 竜たち（両方の 山の あと。せりふなし）
    c16b_x_root: on(() => [...N('穴の底から風が吹き上がる。\n赤い光が遠くでゆれた。'), ...S(NO, C16B_WAIT)]),
  };
}
export const C16B_WAIT = 'まだ、早いな。\n…もう少し、したくをしてからだ。';
const seen = () => [['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, '__c16bDoro', { value: true, enumerable: false, configurable: true, writable: true }); }]];
export const CH16B_STORY_SCRIPTS = ['c16b_start_event', 'c16b_lamp_event', 'c16b_north_event', 'c16b_river_event', 'c16b_cross_event', 'c16b_boss_event'];
export const C16B_HOOKS = { iceSet };

const at = (map, p) => ({ map, x: p.x, y: p.y }), foot = C16B_MAP.foot, river = C16B_MAP.river;
export const CH16B_OBJECTIVE_TARGETS = {
  [C16B_OBJ.start]: [at(foot, { x: 27, y: 40 })], [C16B_OBJ.lamp]: [at(foot, F.table)], [C16B_OBJ.sent]: [at(foot, F.table)],
  [C16B_OBJ.got]: [at(foot, F.north[1]), at(river, { x: 24, y: 59 })], [C16B_OBJ.ice]: [at(foot, F.north[1]), at(river, { x: 22, y: 7 })],
  [C16B_OBJ.cross]: [at(foot, F.north[1]), at(river, R.north[1]), at(C16B_MAP.hall, H.scene)],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH16B_OBJECTIVE_TALK = {
  [C16B_OBJ.go]: T4('谷の西に、赤い山がある。', '熱い山か！　望むところだ！', '水は、多めに持ちましょうね。', 'おやま、まっかっか！'),
  [C16B_OBJ.start]: T4('北に、赤い水晶の林が見える。', '足が、あっちっち、だぜ！', 'こまめに、休みましょうね。', 'きらきらの、もり！'),
  [C16B_OBJ.lamp]: T4('入口の渡し台に、火種を置こう。', '落とすなよ！　燃えるぞ！', '小さいのに、温かい火ですね。', 'ひだねさん、いってらっしゃい！'),
  [C16B_OBJ.sent]: T4('渡し台で待てば、氷が届くはず。', '氷！　早く来てくれ！　暑い！', '{buddy}が、がんばってくれています。', 'まだかな、まだかな。'),
  [C16B_OBJ.got]: T4('川の岸の、平たい石に氷を置こう。', 'かじったら、だめか？　…だめか。', 'ずっと持つと、手が冷たいですね。', 'つめたーい！　早く置こう！'),
  [C16B_OBJ.ice]: T4('岸の石をさわると、また道ができる。', '走りなら、負けないぜ！', '落ちても、カメさんが助けてくれます。', 'かめさーん！　のせてー！'),
  [C16B_OBJ.cross]: T4('カメが、山の奥を指していた。', 'でっかい何かが、いる気がするぜ！', 'だれかの、ため息が聞こえます。', 'だれか、おもたいって！'),
};
export function applyCh16b(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) { Object.assign(SCRIPTS, c16bScripts(open)); for (const id of CH16B_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } } // split … 家族が 2つの 山に 分かれて 同時に 進めて よい（印は リーダーの 冒険に つく）
mergeBossHints({}, { retry: { [C16B_BATTLE.dorodon]: 'c16b_boss_event' }, who: { [C16B_BATTLE.dorodon]: NO } });
