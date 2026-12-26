// 第5部 第3章 第4幕「名前をよぶ」（第159回 物語の 係）※ ネタバレ注意（docs/plan-part5-ch3.md・台本 docs/part5-ch3/serifu-c17cd.txt）
//   星の 甲板（歩ける）→ ゆりかごの 前（c17d_start）→ ゼロバン（c17d_calm）→ 名前の 一覧（c17d_names）→ 0番の 名前（c17d_moss → c17d_home の 前まで）→ 相棒が 起きる（c17d_home）
//   → 大地の 名前（c17d_land）→ 船が 帰る・題（c17_clear）→ 野営地の 朝（c17d_morning）。ここで 物語は ひと区切り（つぎへ 急ぐ 引きは 入れない）
// きまり: 印は いつも 1つずつ。どの 返事待ちで 切れても、甲板の どこか・野営地へ 行くと、まだの 所から つづく（点検 test/cut-acts-c17.mjs の C17D_ACT）
//   「さようなら」などは 書かない。だれも わるものに しない。相棒の 行き先は えらばせない。船が どこから 来たか・昔の 人の 今は、だれも 話さない
import { share16, gift16 } from './story-c16b.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU, C15A_ORCA } from '../maps/c15a-names.js';
import { C15C_FOLK } from '../maps/c15c-names.js';
import { BEACH_POS15A as B } from '../maps/c15a-rows.js';
import { KP17, PIKA17, roboArt17 } from '../maps/c17a-names.js';
import { C17A_MAP } from '../maps/c17a-flags.js';
import { IRON_POS17A as F } from '../maps/c17a-rows.js';
import { KAZO17, SHIP17 } from '../maps/c17b-names.js';
import { TSUMA17, SHORE17 } from '../maps/c17c-names.js';
import { C17C_TITLE } from './story-c17c.js';
import { C17C_TRACKS } from '../maps/c17c-flags.js';
import { C17D, C17D_NEED, C17D_MAP, C17D_BATTLE, C17D_TRACKS, C17D_ACT_TITLE } from '../maps/c17d-flags.js';
import { C17D_MARK, C17D_GIFT, ZERO17, HOME17, HILL17D, MORN17D } from '../maps/c17d-names.js';
import { DECK_POS17D as D } from '../maps/c17d-rows.js';
import { CREW } from './c15c-crew.js';
import { MONSTERS } from './monsters.js';
import { landEntry, landName } from '../land-names.js';
import { nameTogether } from '../world/together.js';
import { C17D_OBJ, objective17d } from './c17d-objective.js';
import { mergeBossHints } from './boss-hints.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU, OR = C15A_ORCA, KP = KP17, ZB = ZERO17, SV = SHIP17, TM = TSUMA17;
const FK = (k) => C15C_FOLK[k].name;
const mark = (...f) => [['sync'], ...f.map((k) => ['flag', k]), ['sync']];
const gain = (f, items, show = []) => [['sync'], ['flag', f], ...show, share16(items, /^c1[567]/), ...items.map(([id, n]) => ['item', id, n]), ['sync']]; // 印と 品は 1つの まとまり（間に 文を はさまない）
const wonMark = (f) => [['flag', f], ['sync']]; // 戦いに 勝った すぐ 後
const w = (ms) => ['wait', ms], hush = (ms) => ['wait', ms, true], sfx = (n) => ['sfx', n];
const act = (id, sprite, x, y, dir = 'down', o = {}) => ['actor', id, { sprite, x, y, dir, ...o }];
const fx = (id, x = 15.5, y = 24) => act(id, 'c17bx_none', x, y, 'down', { shadow: false });
const bd = (x, y, dir = 'down', mood = '', o = {}) => act('bd', `c15_buddy_5${mood ? `_${mood}` : ''}`, x, y, dir, o);
const kp = (art, x, y, dir = 'down', o = {}) => act('kp', `c17x_keeper${art}`, x, y, dir, o);
const mv = (id, x, y, speed = 2.6, o = {}) => ['move', id, [o.lift === undefined ? [x, y] : [x, y, o.lift]], { speed, ...o }];
const gone = (...l) => l.map((k) => ['remove', k]);
const call = (f) => ['call', async (run) => { await run.runSteps(f(run) || []); }];
const obj = () => call((run) => { const c = run.owner.char; return [['objective', objective17d((f) => !!c.flags?.[f])]]; });
const tap = () => [sfx('c15_knock')], tail = () => [sfx('c15c_tap')];
const shout = (label) => ['together', { kind: 'shout', label }];
const DAY = ['night', 'day'], NOW = ['night'];
// 卵が かえった 夜に、足もとに すわった 相手（c15pal）。いっしょに いない 時は 先頭の 人
const palMan = (run) => run.everyone.find((m) => m.charId === run.owner.char.c15pal) || run.everyone[0] || run.owner;
const pal = (f) => call((run) => { const m = palMan(run); return f(m.char.name, { x: m.x, y: m.y - 1.15 }); });

export const C17D_TITLE = { chapter: C17C_TITLE.chapter, act: `第4幕　${C17D_ACT_TITLE}` };
const DK = C17D_MAP.deck, X = 15.5, HERE = { x: X, y: D.stand.y + 0.6 }, BED = { x: X, y: D.bed.y + 0.9 }, ZP = { x: X, y: D.zero.y + 0.9 }, MO = { x: D.moss.x + 0.5, y: D.moss.y + 0.5 }, KH = { x: X + 3.4, y: 23.6 }, QU = { x: X - 2.8, y: 24.6 };
export const EARTH17D = [X, 21.6]; // 下の 丸い 大地が 見える カメラ（これより 北は 船の 先が 切れる。土地の 係と きめた 数）
const DECK_NPC = ['c17d_bed', 'c17d_bed2', 'c17d_kp', 'c17d_zero', 'c17d_zero2'];
const zr = (art = '') => act('zr', MONSTERS[C17D_BATTLE.zero] ? `monf:${C17D_BATTLE.zero}${art}@84` : 'c17x_robo', ZP.x, ZP.y);
const bed = (on) => act('be', on ? 'c17dx_bed_sleep' : 'c17dx_bed', BED.x, BED.y);
// 甲板の 舞台: 1度 暗く して、みんなを ゆりかごの 前へ
const deck = (look, more, at = HERE) => [['fade', 'out'], ['guestHide', false], ['teleport', DK, at.x, at.y, 'up'], ...DECK_NPC.map((k) => ['hideNpc', k]), ['look', ...look], ...more, ['fade', 'in'], w(500)];

// ───── 1 星の 甲板 ─────
// のぼって きた 所: ここからは 歩いて ゆりかごへ
export const arrive = () => [
  ['fade', 'out'], ['guestHide', false], ['teleport', DK, D.arrive.x + 0.5, D.arrive.y, 'up'], act('tm', MONSTERS.c17c_tsumamia ? 'monf:c17c_tsumamia~calm@84' : 'c17cx_claw', X + 2.6, D.arrive.y - 1.6, 'down', { lift: 0.4 }), ['fade', 'in'], w(700),
  ...S(TM, '星の甲板、とうちゃくでーす。\nお足元の星に、ご注意ください。'), sfx('wind'), mv('tm', X + 9, D.arrive.y - 5, 5, { lift: 7, keepDir: true }), ...gone('tm'), hush(900), ...N('とても、静かだった。\n星が、すぐ横を流れていく。'), obj(),
];
const startScene = () => [
  ['bgm', null], ...deck(EARTH17D, [bed(true), kp('_sit', KH.x, KH.y, 'left')]), hush(2600), ...S(CZ, 'あれ、全部…\nわたしたちが、呼んだ所です。'),
  ['look', X, 24], ...N('ゆりかごは、大きくなっていた。\n{buddy}が、ぴったり入るくらいに。'), ...S(KP, 'しーっ。', 'よく、ねむっています。\n毛布も、かけました。'), hush(1300), ...S(SP, '…お鼻だけ！'),
  ...S(NO, 'おい、{buddy}。朝だぞ。'), hush(800), ...tail(), ...N('ぱたん。'), hush(1500), ...S(NO, '…返事だけは、いいな。'),
  ['look', X, 22], sfx('c15_stomp'), ['shake'], ...N('ごうん。'), zr(), hush(1500), ...S(ZB, '0番です。\n船を、守っています。'),
  ['chapter', C17D_TITLE.chapter, C17D_TITLE.act],
  ...S(ZB, 'まもなく、出発します。\nお見送りの方は、お下りください。'), ...S(SP, 'あのね。その子と、\n一緒に、帰りたいの。'), ...S(ZB, '帰る。……どこへ。'), ...S(CZ, 'あそこです！　下の、丸い…！'), ...S(ZB, 'あれは、名前のない星。\nだれも、いない所です。'), ...S(NO, '目の前に、いるだろ。'),
  ...S(ZB, '記録に、ありません。', 'だれもいない所に、\n卵は、おいて行けません。'), hush(700), ...S(CZ, '…心配、してるんだ。'), ...S(SP, 'じゃあ、見てもらおう！\nわたしたち、ちゃんと、いるよって！'), ...mark(C17D.start), obj(),
];
const again = () => [['bgm', null], ...deck([X, 22], [bed(true), zr(), kp('', KH.x, KH.y, 'left')]), ...S(ZB, 'もう一度、確認します。\nみなさんは、何番ですか。'), ...S(NO, '何回でも、名乗ってやる。'), ...tail(), hush(700)];
const fight = () => [...(MONSTERS[C17D_BATTLE.zero] ? [['showMon', C17D_BATTLE.zero]] : []), ['battle', C17D_BATTLE.zero], ['showMon', null], ...wonMark(C17D_MARK.won), ...calmScene()];
// 「番号が、付きません。」までは 戦いの 中（battle-c17d.js）
const calmScene = () => [
  ['bgm', null], ...deck([X, 22], [bed(true), zr(), kp('', KH.x, KH.y, 'left')]), ...S(ZB, '付けても、付けても、\n呼ばれて、しまいます。'), sfx('c15_stomp'), ['shake'], zr('~calm'), hush(1700), ...gain(C17D.calm, [['star_shard', 22], ['silver_shard', 22], ['land_shard', 24]]), obj(),
];

// ───── 2 名前の 一覧（顔の 場面。せりふは 船の 声 1つだけ）─────
const calmDeck = (look, more = [], at) => [['bgm', null], ...deck(look, [bed(true), zr('~calm'), kp('', KH.x, KH.y, 'left'), ...more], at)];
const namesScene = (cont) => [
  ...(cont ? [] : calmDeck([X, 22])), ...S(ZB, '…あの星に、名前は、\nあるのですか。'), hush(900), sfx('c15b_rustle'), hush(900), ['look', ...EARTH17D], ['bgm', C17D_TRACKS.end], ['names17'], fx('end17_hush'), hush(3400),
  ...S(SV, '……{buddy}。'), hush(2200), ['names17', 'off'], ...mark(C17D.names), obj(),
];

// ───── 3 0番の 名前（説明の 文は 出さない）─────
const quiet = [fx('end17_hush'), ['bgm', C17D_TRACKS.end]]; // 名前を 決める まで、静かな 形の まま
const K0 = { x: X + 1.9, y: ZP.y + 0.7 };
const PK1 = [MO.x - 4.6, MO.y + 4.9]; // みがき終わった ピカピカンは、字が 読めるように 横へ よける
const mossScene = (cont) => [
  ...(cont ? [['look', X, 21.8]] : [...calmDeck([X, 21.8]), ...quiet]), mv('kp', K0.x, K0.y, 2), ['face', 'kp', 'left'], hush(900), sfx('sparkle'), act('tg', 'c17dx_tag', K0.x + 0.9, K0.y + 0.2), hush(1300),
  ...S(KP, '呼ばれると、いいですよ。'), kp('_hand', K0.x, K0.y, 'left'), hush(1100), kp('', K0.x, K0.y, 'left'), hush(1300), kp('_hand', K0.x, K0.y, 'left'), hush(700), kp('_knock', K0.x, K0.y, 'left'), ...tap(), ...N('こつん。'), kp('', K0.x, K0.y, 'left'), hush(3000),
  sfx('c15_knock'), ['shake'], ...N('こつん。'), kp('_roll', K0.x, K0.y, 'right'), mv('kp', K0.x + 2.4, K0.y + 2.6, 5, { keepDir: true }), hush(700), kp('', K0.x + 2.4, K0.y + 2.6, 'left'), mv('kp', K0.x, K0.y, 2), ['face', 'kp', 'left'], ...S(KP, '…いい、お返事です。'), hush(800),
  sfx('c15b_rustle'), ...N('きゅっ。きゅっ。'), act('pk', MONSTERS.c17a_pikapikan ? 'monf:c17a_pikapikan~clean@84' : 'c17x_pika', MO.x - 1.6, MO.y + 0.6, 'right'), ['look', MO.x - 1.6, MO.y - 0.6], hush(1100), ...S(PIKA17, '失礼します。ここにだけ、\n立派なよごれが。'),
  sfx('c15b_rustle'), ...N('きゅっ。きゅっ。'), fx('moss17', MO.x, MO.y), hush(900), mv('pk', ...PK1, 1.8), ['face', 'pk', 'right'], hush(4300), ...mark(C17D.moss), // こけの 下から、子どもの 字と 絵（土地の 係の 絵。だれも 読み上げない）
];
const homeScene = (cont) => [
  ...(cont ? [] : [...calmDeck([MO.x - 1.6, MO.y - 0.6]), ...quiet, kp('', K0.x, K0.y, 'left'), act('pk', MONSTERS.c17a_pikapikan ? 'monf:c17a_pikapikan~clean@84' : 'c17x_pika', ...PK1, 'right')]),
  hush(2400), ['look', X, 21.8], hush(3000), ...S(ZB, '……。'), hush(1500), ...S(ZB, '…ただいま。', 'ただいま号、です。'), shout('おかえり！'), sfx('item'), ...N('「おかえり！」'),
  act('t0', 'c17dx_tag0', ZP.x + 0.6, ZP.y + 0.3, 'down', { lift: 2.4, shadow: false }), mv('t0', ZP.x + 1.1, ZP.y + 0.9, 3, { lift: 0, keepDir: true }), sfx('c15c_tap'), hush(1100), fx('lamp17', ZP.x, ZP.y), sfx('sparkle'), hush(4600), ...gone('t0', 'tg', 'pk'),
];

// ───── 4 相棒が 起きる（説明の 文も、えらぶ 所も ない）─────
const wakeScene = () => [
  ['look', X, 24], hush(700), sfx('c15_kyu'), ['shake'], ...N('くしゅん！'), act('qu', 'c17dx_quilt', X - 1.4, 22.6, 'down', { lift: 1.8, shadow: false }), bed(false), bd(X, 22.5, 'down', 'odoroku', { lift: 0.7, shadow: false }), mv('qu', QU.x, QU.y, 3.2, { lift: 0, keepDir: true }), ...N('小さな毛布が、\n飛んでいった。'), hush(1300),
  bd(X, 22.5, 'down', '', { lift: 0.7, shadow: false }), ...N('丸い目が、ぱち、ぱち、と\nまたたいた。'), hush(900), pal((n) => N(`星を見た。ゆりかごを見た。\n…それから、${n}を見た。`)), hush(1500),
  mv('bd', X + 0.4, 24.1, 1.7, { lift: 0 }), bd(X + 0.4, 24.1, 'down', 'sit'), sfx('hit'), hush(1300), bd(X + 0.4, 24.1), hush(700), mv('bd', QU.x + 1.7, QU.y, 1.8), ['face', 'bd', 'left'], hush(900), bd(QU.x + 1.7, QU.y, 'left', 'sniff'), hush(1700), ...gone('qu'), bd(QU.x + 1.7, QU.y, 'left', 'hold'), hush(1200), ['face', 'bd', 'up'], hush(2600),
  pal((n, p) => [mv('bd', p.x, p.y, 1.5), sfx('c15_stomp'), ...N('のっし、のっし、\n真っ直ぐ歩いてきて。'), bd(p.x, p.y, 'down', 'hold'), sfx('c15_stomp'), ...N(`${n}の足元で、\nすとんと座った。`), hush(3200), ...tail(), hush(1500)]),
  ...S(SV, '{buddy}、確認。', 'おうち、確認。'), ...mark(C17D.home), obj(),
];

// ───── 5 大地の 名前 ─────
const landScene = (cont) => [
  ...(cont ? [['remove', 'lamp17']] : [['bgm', null], ...deck([X, 24], [bed(false), zr('~calm'), kp('', K0.x, K0.y, 'down')]), pal((n, p) => [bd(p.x, p.y, 'down', 'hold')]), ...quiet]),
  ...S(CZ, 'あの…。地図の、一番上が、\nまだ、空いてるんです。'), hush(900), ...S(CZ, 'ずっと、書けなくて。\nみんなで、決めたかったから。'), hush(700), ...S(HOME17, 'お名前を、どうぞ。'),
  ['call', async (run) => { await nameTogether(run, 'land'); }], ['look', ...EARTH17D], hush(1500), fx('end17_dawn'), call(() => { const e = landEntry('land'); return [['skyName', landName('land'), e?.by || '']]; }), sfx('c15b_rustle'), hush(1500),
  fx('land17'), hush(8600), sfx('c15_dondoko'), ...N('ドン、ドコ、ドン。'), hush(2400), ...mark(C17D.land), sfx('c15_dondoko'), hush(1500), ...S(SP, '…お返事だ。'), hush(1200), obj(),
];

// ───── 6 船が 帰る・題 ─────
const HL = HILL17D, SH = { x: HL.at.x + 0.5, y: HL.at.y + 0.5 }, HV = [SH.x, SH.y + 0.5];
const SEEN = ['sync']; // ここまで 画面に 見せてから つぎの 地図へ（サーバーだけ 先に 行くと、いっしょの 家族が 見えない）
const hill = (more) => [SEEN, ['fade', 'out'], DAY, ['guestHide', false], ['teleport', HL.map, HL.stand.x + 0.5, HL.stand.y + 0.5, 'up'], ['hideNpc', 'c17d_ship'], ['look', ...HV], ...more];
const HB = bd(HL.stand.x + 4.2, HL.stand.y + 2, 'up'); // 相棒は 船にも 家族（6人まで）にも かさならない 所で
const ship = (on, o = {}) => act('sh', on ? 'c17dx_ship_on' : 'c17dx_ship', SH.x, SH.y, 'down', { shadow: false, ...o });
const FX = F.door.x + 0.5, FY = F.door.y + 7, ROW = [[-3, -1.4], [-1.4, -2.2], [1.6, -2], [3.2, -1.2]];
const titleScene = () => [
  ...hill([fx('end17_dawn'), ship(false, { lift: 8 }), HB]), ['bgm', C17D_TRACKS.end], ['fade', 'in'], w(400), mv('sh', SH.x, SH.y, 1.5, { lift: 0, keepDir: true }), sfx('c15_stomp'), ['shake'], ...N('すとん。'), hush(1700),
  SEEN, ['fade', 'out'], ['teleport', C17A_MAP.iron, F.door.x + 0.5, FY + 1.6, 'up'], ...gone('sh'), fx('end17_dawn'), bd(FX - 2.3, FY + 2.4, 'up'), ...ROW.map(([a, b], i) => act(`rb${i}`, roboArt17(i, '_up'), FX + a, FY + b)), ['look', FX, FY], ['fade', 'in'], hush(1300), ...S('ロボット', '…朝ですか。'), hush(500), shout('朝だよー！'), sfx('item'), ...N('「朝だよーー！！」'), hush(400), ...S('ロボットたち', 'おはようございます。'),
  act('ring17', 'c17x_wave', FX, FY - 3, 'down', { shadow: false, live: 'light' }), sfx('sparkle'), ...N('ちりん、ちりん。'), sfx('sparkle'), hush(2200),
  ['fade', 'out'], ...gone('ring17', 'rb0', 'rb1', 'rb2', 'rb3'), ...hill([ship(false), fx('end17_title'), HB]),
  call((run) => { const e = landEntry('land'), names = [...new Set((run.ideas || []).flatMap((q) => q.by))]; return [['title17', { part: '第5部', from: '名もない大地', to: landName('land'), by: e?.by || '', names: names.length > 1 ? names : [] }]]; }),
  ['fade', 'in'], hush(900), ship(true), sfx('sparkle'), hush(3600), ...mark(C17D.clear),
];

// ───── 7 野営地の 朝 ─────
const M = MORN17D, T0 = { x: B.tent2.x + 1, y: B.tent2.y + 1.6 }, OC = B.people.orca, CC = B.people.chizu, P0 = { x: M.pot.x + 0.5, y: M.pot.y + 0.5 };
const b6 = (x, y, dir = 'down', o = {}) => act('bd', 'c15_buddy_6_quilt', x, y, dir, o); // 一晩で、大人の 顔つきに。角の 先に 小さな 毛布
const RUN = [['r0', 'c17cx_neckkid', [9, 0.2], [4.3, 1]], ['r1', 'mon:c15a_twin', [9, 2.4], [1.4, 2.1]], ['r2', 'mon:c15a_twin2', [10, 3.4], [2.9, 2.7]], ['r3', CREW.captain.art, [8, 4.6], [4.4, 3.2]]]; // だれ・絵・来る 所・止まる 所
const morningScene = () => [
  SEEN, ['bgm', null], ['fade', 'out'], DAY, ['guestHide', false], ['teleport', M.map, M.stand.x + 0.5, M.stand.y + 0.5, 'up'], ['hideNpc', 'c17d_keeper'], ['look', T0.x - 1, T0.y], ['fade', 'in'], w(500), ['bgm', 'c15_camp'],
  ...N('朝。'), sfx('c15b_rustle'), ['shake'], b6(T0.x, T0.y, 'down', { lift: 0.5 }), ...N('テントの屋根が、持ち上がった。'), ...S(NO, '……またか。'), mv('bd', T0.x - 2, T0.y + 1.2, 2, { lift: 0 }), ['face', 'bd', 'down'], ...S(SP, 'おはよう、{buddy}！'), sfx('c15_kyu'), ...N('「きゅ！」'), ...S(NO, '声は、そのままか。'),
  ['look', OC.x + 1, OC.y - 0.6], sfx('c15b_rustle'), ...S(OR, 'どの海図にも、ねえ\n…と、言ったがな。', '今日から、のってるぞ。'), ['look', CC.x, CC.y + 1], ...S(CZ, 'わたしのも、できました！\nこの大地の、地図…完成です！'), mv('bd', CC.x + 0.4, CC.y + 2, 4), sfx('c15c_tap'), ...N('ぺたっ。', '{buddy}が、地図をふんだ。\n真ん中に、大きな足跡が一つ。'), hush(700), ...S(CZ, '……。'), hush(1100), ...S(CZ, '……今、完成しました。'),
  ['look', P0.x, P0.y + 0.6], act('kp', 'c17x_keeper_cook', P0.x, P0.y, 'up'), sfx('wind'), hush(2200), ...N('なべの前に、四角い後ろすがた。\nおたまを、持っている。'), hush(900), sfx('wind'), hush(1400), ['face', 'kp', 'down'], hush(700), ...S(KP, 'ごはんだよー。'), sfx('wind'), hush(1800),
  shout('はーい！　今、行くー！'), sfx('item'), ...N('「はーい！　今、行くーー！」'), ...RUN.map(([id, art, [x, y]]) => act(id, art, P0.x + x, P0.y + y, 'left')), ...RUN.map(([id, , , [x, y]]) => ['move', id, [[P0.x + x, P0.y + y]], { speed: 5, nowait: true }]), mv('bd', P0.x + 2.5, P0.y - 0.7, 4), sfx('c15_stomp'), hush(1300),
  pal((n) => S(KP, `${n}。スピカ。チズ。{buddy}。`)), hush(900), ...S(KP, '……10番。'), ...S(NO, 'おい。'), hush(700), ['look', P0.x, P0.y - 5], hush(1700), ['fade', 'out'],
  ...gain(C17D.morning, [['star_shard', 24], ['silver_shard', 24], ['land_shard', 26]]), obj(), ...gone('bd', 'kp', ...RUN.map((q) => q[0])),
  ...hill([ship(true)]), ['fade', 'in'], hush(3000), SEEN, ['fade', 'out'], ['remove', 'sh'], ['look'], NOW, ['teleport', M.map, M.stand.x + 0.5, M.stand.y + 0.5, 'down'], ['bgm', 'resume'], ['fade', 'in'], // 丘の 明かり → 野営地。印の 後なので、ここで 切れても そのまま 遊べる
];

// ───── 入口 ─────
const CHAIN = [[C17D.start, startScene], [C17D.calm, null], [C17D.names, namesScene], [C17D.moss, mossScene], [C17D.home, null], [C17D.land, landScene], [C17D.clear, titleScene], [C17D.morning, morningScene]];
// まだの 所から、さいごまで つづけて
export function deckSteps(f) {
  const i = CHAIN.findIndex(([k]) => !f(k)); if (i < 0 || !f(C17D_NEED)) return [];
  return CHAIN.slice(i).flatMap(([k, scene], n) => (k === C17D.calm ? (n ? fight() : f(C17D_MARK.won) ? calmScene() : [...again(), ...fight()]) : k === C17D.home ? [...homeScene(n > 0), ...wakeScene()] : scene(n > 0)));
}
// 2回めからは、船に 着く だけ（つづきは、甲板で みんな そろってから。1歩 歩くと 始まる）
const climb = () => [['fade', 'out'], ['teleport', DK, D.arrive.x + 0.5, D.arrive.y, 'up'], ['fade', 'in']];
const down = () => [['fade', 'out'], ['teleport', SHORE17.map, SHORE17.stand.x + 1, SHORE17.stand.y + 3, 'down'], ['fade', 'in']];
const HOP = { up: () => [['fade', 'out'], ['teleport', C17D_MAP.ship, D.arrive.x + 0.5, D.arrive.y, 'up'], ['fade', 'in']], off: () => [['fade', 'out'], ['teleport', HL.map, HL.stand.x + 0.5, HL.stand.y + 1.5, 'down'], ['fade', 'in']] };

// ───── あとの ひとこと・調べられる 物 ─────
const turns = new WeakMap(); // 人ごとに じゅん番に（セーブに のこさない）
const me = (f) => call((run) => f(run.init.char.name));
const next = (x, key, l) => { const t = x.c ? turns.get(x.c) || turns.set(x.c, {}).get(x.c) : {}, n = t[key] || 0; t[key] = n + 1; return l[n % l.length]; };
const home = () => [me((n) => S(HOME17, `おかえりなさい、${n}。`))];
const keeperTalk = (x) => next(x, 'kp', [
  [me((n) => S(KP, `おはようございます、${n}。\n…合っています。`))], S(KP, 'ノクトは…　ノクト。\n10番は、もう、使いません。'), [...S(KP, '毛布は、毎晩かけています。\n{buddy}には、八枚、いります。'), gift16(C17D_GIFT.moufu, 'c17df_moufu', '余った毛布を、一枚くれた。\n首の所が、マントになっている。')], S(KP, '夜は、わたしにも、一枚\nだれかが、かけています。'),
]);
export function c17dScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []), hint = (...l) => on(() => N(...l));
  return {
    c17d_arrive_event: on((x) => (x.flag(C17D_NEED) && !x.flag(C17D.start) ? arrive() : [])),
    c17d_deck_event: on((x) => deckSteps(x.flag)),
    c17d_x_sleep: on((x) => deckSteps(x.flag)), // 甲板の 人・ゆりかごに 話しかけても 同じ（id を わけるのは「もう一度いどむ」の 立つ 所の ため。world/boss-hints.js）
    c17d_home_event: on((x) => (x.flag(C17D.land) ? deckSteps(x.flag) : [])), // 題・朝の 前で 切れた 人: 野営地へ 帰ると つづき
    c17d_up_event: on((x) => (x.flag(C17D_NEED) && !x.flag(C17D.clear) ? [['choice', '首長が「乗れ」の形をしている。', ['星の甲板へ、登る！', 'もう少し、待ってもらう'], [x.flag(C17D.start) ? climb() : arrive(), []]]] : [])),
    c17d_down_event: on((x) => (!x.flag(C17D_NEED) || !x.flag(C17D.start) || x.flag(C17D.morning) ? [['choice', '砂浜へ、下りる？', ['まだ、いる', '下りる'], [[], down()]]] : [])),
    // 甲板（はじまる 前に 歩ける 間・物語の あとの 船）
    c17d_x_edge: hint('大地が、丸い。\n手を伸ばすと、かくれてしまう。'), c17d_x_flow: hint('星が、すぐ横を通った。\nふっと、温かい風がした。'), c17d_x_star: hint('あの夜、落ちた星だ。\n今は、甲板で、足元を照らしている。'), c17d_x_bed: hint('内側が、ふかふかだ。\n寝返りを打っても、大丈夫な広さ。'), c17d_x_moss: hint('ここだけ、こけが厚い。\nだれかが、かけた毛布みたいだ。'), c17d_x_foot: hint('甲板が、丸くすりへっている。\nずっと、ここに立っていたらしい。'),
    // 物語の あと
    c17d_ship: on((x) => (x.flag(C17D.clear) ? [...home(), ['choice', '船の戸が、開いている。', ['甲板へ、上がる', 'また今度'], [HOP.up(), []]]] : [])), c17d_off: on(() => [['choice', '丘へ、下りる？', ['まだ、いる', '下りる'], [[], HOP.off()]]]), c17d_x_home: on(() => [...home(), gift16(C17D_GIFT.boushi, 'c17df_boushi', '船の番の、ぼうしを貸してくれた。\n小さなこけが、生えている。')]),
    c17d_x_names: on(() => [['choice', '星の間に、名前が光っている。', ['見る', 'また今度'], [[['bgm', C17D_TRACKS.end], ['names17'], hush(5000), ['names17', 'off'], ['bgm', 'resume']], []]]]),
    c17d_x_map: on(() => [fx('stars17', D.zero.x + 0.5, D.zero.y), ['look', X, 20], hush(4200), ['remove', 'stars17'], ['look']]), // 名前の ない 星が、たくさん。それだけ
    c17d_x_1024: hint('花が、植えてある。\n庭師のロボが、水をやっている。'), c17d_x_robo: on(() => [...N('花に、水をやっている。\n花も、おじぎをした。'), gift16(C17D_GIFT.mobile, 'c17bf_mobile', 'お礼に、かざりをくれた。\nふると、星がくるくる回る。')]),
    c17d_x_tags: on(() => [sfx('sparkle'), ...N('「0」と、かすれた古い札が、並んでいる。\n風がふくと、ちりん、と鳴った。'), gift16(C17D_GIFT.brooch, 'c17df_brooch', '下に、もう一枚落ちていた。\nうらに、自分の名前を書いた。')]),
    c17d_x_feather: hint('草の上に、大きな羽が一枚。\nだれかが、明かりを見に来たらしい。', '風がふくと、羽は、ふわりとゆれた。\n…海のにおいがした。'), // 次の 章の 大鳥の しるし（それだけ。ひろわない・持ち物に しない）
    c17d_x_nobose: hint('「のぼー。」\n…となりが、もう一人分、あいている。'),
    c17d_x_nest: hint('小さな古い毛布が、まくらの上にある。\nよだれのあとが、ついている。'),
    c17d_keeper: on(keeperTalk),
    c17d_x_cap: on(() => S(CREW.captain.name, '本日の出し物は、子守り歌だ！\n…こら、始まる前に、ねるな！')), c17d_x_omo: on(() => S(CREW.omori.name, '船長の歌の時間は、\n…客席で、一番に、ねる。')), c17d_x_uki: on(() => S(CREW.ukio.name, '今日は、どこにも、\n流されてませーん。…あれー？')), c17d_x_ree: on(() => S(CREW.reel.name, '一番短い話を、いたします。\n「めでたし」。…では、詳しく。')), c17d_x_tik: hint('ちく、たく。\n船長の、となりの席に座っている。'),
    c17d_x_tsuma: on(() => [...S(TM, '毎度、ありがとうございまーす！\n本日の荷物は、お弁当でーす！'), gift16(C17D_GIFT.hat, 'c17cf_boushi', 'おそろいのぼうしをくれた。\n「お手伝い、大歓迎でーす！」'), gift16(C17D_GIFT.kozutsumi, 'c17cf_kigurumi', '「これも、お名前入りです！」\n…大きなリボンの着ぐるみだ。'), gift16(C17D_GIFT.bag, 'c17cf_bag', '「お弁当は、こちらへ！」\n羽のついた、荷ぶくろをくれた。')]),
  };
}
export const CH17D_STORY_SCRIPTS = ['c17d_arrive_event', 'c17d_deck_event', 'c17d_x_sleep', 'c17d_home_event', 'c17d_up_event', 'c17d_down_event', 'c17d_ship', 'c17d_off', 'c17d_x_names', 'c17d_x_map'];

// 人の ひとこと（野営地の 朝の あと ずっと）。前からの 用事が ある 時は、つづけて そのまま
const KZ = KAZO17, RB = '起きたロボット';
export const C17D_AFTER = {
  c15a_orca: () => S(OR, '海図がな、また、はり足しだ。\n…机に、のらなくなってきた。'),
  c15a_chizu: (x) => next(x, 'cz', [S(CZ, '次の紙、買ってきました。\nだって、まだ、はしっこが白いんです。'), S(SP, '「おかえり」って言うのも、\n「ただいま」って言うのも、好き！'), S(NO, '…ゼロバンも、しゃがむんだとさ。\nおれは、乗らないぞ。…まだ。')]),
  c16a_doko: () => S(FK('doko'), '船にね、太鼓つけたの！\n帰ってきた人に、ドン、ドコ、ドン！'),
  c15c_v_oodon: () => S(FK('oodon'), '大地に、名前か。よい音だ。\nさっそく、太鼓で打っておるぞ。'),
  c15c_v_keeper: () => S(FK('keeper'), '竜の子たち、名前を呼ぶと、\nみんないっぺんに、振り向くの。'),
  c15c_v_master: () => S(FK('master'), '足音が、みんな、覚えのある音だ。\n…よく、ねむれるわけだ。'),
  c15c_v_watch: () => S(FK('watch'), '夜でも、丘が明るいんだ。\n見張りが、楽になっちまった。'),
  c15a_hermit_talk: () => S('ヤドロック', '名前が付いたか、大地にも。\n…くつは、ぬいで上がれよ。'),
  qv_a16_host: () => [...S('チョキ', 'おれが先に、覚えたぞ！\n「{n:land}」だ！'), ...S('パチ', 'おれが先に、覚えたぞ！\n「{n:land}」だ！')],
  c15d_x_king: () => N('卵のからに、小さなひび。\n王は、鼻息も、そっとしている。'),
  c16c_x_mofu: () => N('丘の明かりに、おじぎをしている。\n明かりも、二回またたいた。'),
  c16b_x_doro: () => N('大地を、一周してきた顔だ。\n…今日、三回目らしい。'),
  c16d_x_hiemoe: () => N('目を開けた！\n…こっちを見て、安心して、またねた。'),
  c17a_x_pika: () => [...S(PIKA17, 'あの字は、よごれでは、ありません。\n毎日、周りだけ磨いています。'), gift16(C17D_GIFT.makura, 'c17af_makura', '磨いて出たこけで、まくらを\n作ったそうだ。一つ、くれた。')],
  c17b_x_kazo: () => [...S(KZ, '名前を数えるのは、楽しいです。\n…一つ増えると、二回、数えます。'), gift16(C17D_GIFT.kubi, 'c17bf_kubi', '「数え玉が、一つ余りました。」\n首飾りにして、くれた。'), gift16(C17D_GIFT.nemuri, 'c17bf_boushi', '「ねむれない夜に、どうぞ。」\n星のついた、長いぼうしだ。')],
  c17b_x_up: () => [...S(RB, 'おはようございます。…昼寝の時間は、\n何時からですか。'), gift16(C17D_GIFT.robo, 'c17af_kigurumi', '「昼寝の服です。」\n…四角くて、ふかふかだ。'), gift16(C17D_GIFT.kasa, 'c17af_kasa', '葉っぱのかさを、くれた。\n「着地は、練習してください。」')],
};
const list = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
const plain = (l) => l.length <= 1 && l.every((st) => st[0] === 'call');
const NOWAS = new Set(['c17a_x_pika', 'c17b_x_up', 'c17b_x_kazo']); // 前の 幕の ひとことだけの 人
const wrap = (id, prev, was, say) => (x) => {
  if (!x.flag(C17D.morning)) return list(prev, x);
  if (NOWAS.has(id)) return say(x);
  const l = list(was, x); return l.some((st) => !['say', 'sfx', 'wait'].includes(st[0])) && !plain(l) ? [...say(x), ...l] : say(x);
};

const at = (map, p) => ({ map, x: p.x, y: p.y }), goDeck = [at(DK, { x: D.stand.x, y: D.stand.y }), { map: SHORE17.map, npc: 'c17d_neck' }];
export const CH17D_OBJECTIVE_TARGETS = { ...Object.fromEntries(['wake', 'zero', 'names', 'land'].map((k) => [C17D_OBJ[k], goDeck])), [C17D_OBJ.back]: [at(M.map, M.stand)] };
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH17D_OBJECTIVE_TALK = {
  [C17D_OBJ.wake]: T4('ゆりかごは、甲板の真ん中だ。', '耳元で、大声だな！', '起きるまで、待ってもいいですね。', 'おはな、つんつん、してみる？'), [C17D_OBJ.zero]: T4('札を付けられた人を、呼ぼう。', 'おれの名前、よく覚えろよ！', '心配しているだけ、みたいですね。', 'ぜろばんさん、こんにちは！'),
  [C17D_OBJ.names]: T4('地図を、広げてみよう。', 'おれが付けたのも、あるぜ！', '一つずつ、思い出しますね。', 'これ、わたしが、つけたの！'), [C17D_OBJ.land]: T4('最後の一つ。みんなで決めよう。', '世界一、強そうなのにしようぜ！', 'どの名前も、すてきですね。', 'えっとね、えっとね…！'),
  [C17D_OBJ.back]: T4('みんな、野営地で待っている。', '腹がへった！　帰って飯だ！', '一緒に、帰りましょう。', 'ただいま、いいにいこ！'), [C17D_OBJ.walk]: T4('名前のない所は、まだ、あるかも。', '競走しようぜ！　丘の灯りまで！', 'お弁当を持って、出かけましょう。', '{buddy}、おさんぽ、いこ！'),
};
export function applyCh17d(SCRIPTS, STORY_SCRIPTS, { open = false, next: from = null } = {}) {
  Object.assign(SCRIPTS, c17dScripts(open));
  for (const id of CH17D_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい（印は リーダーの 冒険に つく）
  if (!open) return;
  for (const [id, say] of Object.entries(C17D_AFTER)) { const prev = SCRIPTS[id]; if (!prev) continue; const f = wrap(id, prev, prev.was17 ?? prev, say); if (prev.split) f.split = true; if (prev.storyIf) f.storyIf = prev.storyIf; SCRIPTS[id] = f; }
  if (from) from.steps = (run) => { const f = (k) => !!run.owner.char.flags?.[k]; return f(C17D.start) ? climb() : arrive(); }; // 第3幕の 題の あと: そのまま 甲板へ
}
mergeBossHints({}, { retry: { [C17D_BATTLE.zero]: 'c17d_deck_event' }, who: { [C17D_BATTLE.zero]: NO } }); // ヒントの 3つの 文は 戦いの 係（data/boss-hints-c17d.js）
