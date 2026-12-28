// 第6部 第1章 第1幕の 台本 2: 嵐の 内がわ（第173回 物語の 係）※ ネタバレ注意（docs/part6/serifu-c18a.txt の 場面 7〜10）
//   7 吹きだまりの浜（c18a_through）→ 遠くの 声 → 8 船の 山（中ボス 錨鳴らし c18a_wreck）→ 9 頂上（ボス 船呑み c18a_eater）→ 鳥 → 10 だれか・題（c18_act1）
import { MONSTERS } from './monsters.js';
import { FIXED_ENCOUNTERS } from './encounters.js';
import { C18A_BATTLE, C18A_MAP, C18A_TRACKS } from '../maps/c18a-flags.js';
import { HARUKA18, C18A_GIFT } from '../maps/c18a-names.js';
import { gift16 } from './story-c16b.js';
import { DP, WP, TP } from '../maps/c18a-spots.js';
import { C18A_OBJ } from './c18a-objective.js';
import { mergeBossHints } from './boss-hints.js';
import { S, N, SP, NO, SV, K, A, mark, hush, sfx, act, mv, gone, call, obj, shout, toTime, NIGHT, DAY, NOW, pic, voice, names18, sp, no, fu, hk, next, lookAll, withNo } from './story-c18a-kit.js';

const D = C18A_MAP.drift, c = (p, a = 0.5, b = 0.5) => [p.x + a, p.y + b], HN = HARUKA18, UP = DP.perchTop / 16;
const PERCH = c(DP.perch, 0.5, 0.6);
// 帆柱の 上の フウラ（体・しっぽ）と、帆柱の 半分より 上。あとは 根もとまで（入る 画面だけ）
export const lookPerch = (area = 'talk') => lookAll(PERCH[0], PERCH[1] - 4, [[PERCH[0] - 2, PERCH[1], 4.8, UP], [PERCH[0] + 2, PERCH[1], -1.2, UP], [PERCH[0], PERCH[1], 0, UP * 0.45], [PERCH[0], PERCH[1]]], area);

// ───── 7 吹きだまりの浜 ─────
// 飛び直した 人・後から 来た 家族: 着く だけ
export const land18 = () => [['fade', 'out'], ['teleport', D, ...c(DP.stand), 'down'], pic(), ['fade', 'in']];
export const fallScene = () => [
  ['bgm', null], ['sync'], pic('white'), hush(900), ['fade', 'out'], ['guestHide', true], ['teleport', D, ...c(DP.stand), 'down'], ['hideNpc', 'c18a_fuura_m'], act('no', 'c18on:hat:nocto', ...c(DP.noct), 'down', { lift: -0.25 }), sp(...c(DP.spica), 'left', { lift: -0.25 }), fu('_rest', ...c(DP.fuura), 'left'), ['look', ...c(DP.stand)], ['fade', 'in'], hush(500), pic(), hush(2600), ['look', DP.stand.x + 0.5, DP.stand.y - 2.5], hush(2600), ['look', ...c(DP.stand)], hush(700),
  ...S(NO, '……全員、いるか。'), ...S(SP, 'いる。……ぼうしの上。'), act('no', 'c18on:hat:nocto', ...c(DP.noct), 'right'), hush(1500), sp(...c(DP.spica), 'left'), ...S(SP, '…似合うよ。'), hush(500), no(...c(DP.noct), 'right'), act('hat', 'c18x_hat', DP.noct.x + 1.1, DP.noct.y + 0.6, 'down', { lift: 0.7, shadow: false }), hush(900), mv('hat', ...c(DP.flower), 1.6, { lift: 0 }), ['face', 'no', 'left'], hush(400), ...S(NO, 'だれかのだ。'), hush(500),
  // フウラと 風
  ['look', ...c(DP.fuura)], fu('', ...c(DP.fuura), 'left'), hush(900), fu('_land', ...c(DP.fuura), 'left'), hush(3000), fu('', ...c(DP.fuura), 'right'), hush(500), fu('_land', ...c(DP.fuura), 'right'), mv('fu', ...c(DP.run), 3.4), hush(300), fu('', ...c(DP.run), 'right'), mv('fu', DP.run.x + 1.1, DP.run.y + 0.5, 1), hush(2000), ...S(SP, 'けが、したの？'), ...S(NO, 'ちがう。……風が、ないんだ。'), hush(500),
  fu('_rest', DP.run.x + 1.1, DP.run.y + 0.5, 'left'), hush(700), lookPerch(), mv('fu', PERCH[0], PERCH[1], 1.8), ...[0.18, 0.38, 0.58, 0.8, 1].flatMap((k) => [fu('_mast', ...PERCH, 'left', { lift: UP * Math.max(0, k - 0.2), shadow: false }), mv('fu', PERCH[0], PERCH[1], 2.2, { lift: UP * k, keepDir: true }), sfx('c15c_tap'), hush(420)]), fu('_mastout', PERCH[0], PERCH[1], 'right', { lift: UP, shadow: false }), hush(2300),
  ...S(NO, '待ってる、とさ。', '歩くぞ。…あれが、一番高い。'), ['look', DP.stand.x + 8, 6], hush(3400), ...mark(A.through), ...gone('no', 'sp', 'fu', 'hat'), ['hideNpc', 'c18a_fuura_m', false], ['look'], ['bgm', 'resume'], obj(),
];
// 7-3 遠くの 声（1回）
// 帆柱の フウラは、あとから いっしょに なった 家族の 画面にも 見える様に、場面の 物で おく
const callScene = () => [
  ['bgm', null], NIGHT, ['hideNpc', 'c18a_fuura_m'], fu('_mastout', PERCH[0], PERCH[1], 'right', { lift: UP, shadow: false }), ['fade', 'in'], lookAll(DP.callStand.x + 0.5, DP.callStand.y, [], 'voice', { me: true }), hush(1300), sfx('c18a_call'), hush(2300), names18(), voice('スピカ。……ノクト。'), hush(2300), voice('フウラ。'), hush(2700), lookPerch('voice'), hush(900), voice('明かりは、ついています。'), hush(3600), ['look'], hush(1500), ...gone('fu'), ['hideNpc', 'c18a_fuura_m', false],
  ...withNo([...S(SP, '…聞こえた。'), ...S(NO, 'ああ。あっちへ行けば、丘だ。'), ...S(SP, 'フウラも、呼ばれてたね。', '笛も、おんなじかな。\n…ふいたら、来てくれるかな。'), ...S(NO, '来るさ。呼ばれたら、な。'), hush(1000), ...S(NO, 'だが、今は、まだだ。')], 'down'), NOW, ...mark(K.voice), ...N('ルーラとリレミトは、ここでも使えます。\nもどる時は、丘のフウラに話します。'), ['bgm', 'resume'],
];
// 7-4 四つの 所: 歩きながら、字だけ（1人ずつ 1回。止まらない）
const ZONE = { hats: '風は、同じ物を、同じ所に集めるらしい。', doors: 'ドアだけが、立っている。\n家は、一つもない。', letters: '雪ではなかった。手紙だ。', masts: '帆柱が、林のように立っている。\nどれも、少しだけ、同じ方へ傾いている。' };
const zone = (k) => (x) => (x.c?.flags[K[k]] ? [] : [['call', (run) => { run.init.char.flags[K[k]] = true; run.batch.push(voice(ZONE[k], { note: true })); }]]);

// ───── 8 船の 山 ─────
const W = C18A_MAP, F1 = WP[0], F3 = WP[2], own = (x, f) => x.flag(A.through) && !x.flag(f);
const gustScene = () => [
  ...withNo([...S(NO, '足元に気をつけろ。\n…そこは、窓だ。'), act('ba', 'c18x_barrel', ...c(F1.barrel[0]), 'down'), ['look', (F1.barrel[0].x + F1.barrel[1].x) / 2, F1.barrel[0].y], sfx('c18a_flap'), act('fl', 'c18x_flap', F1.barrel[0].x - 0.8, F1.barrel[0].y - 0.2, 'down', { shadow: false }), hush(1000), sfx('c18a_gust'), ['shake'], mv('ba', ...c(F1.barrel[1]), 13, { keepDir: true }), ...gone('ba'), sfx('hit'), hush(900), ...gone('fl'), ['look'], ...S(SP, '布が、先に動いたよ。'), ...S(NO, '布を見て、進めってことか。')]), ...mark(K.gust), obj(),
];
const ropeSteps = (k) => (x) => (x.flag(K.rope) ? [['choice', '', ['綱を引く', 'そのまま'], [pull(k), []]]] : [...N('太い綱が、上の帆につながっている。'), ['choice', '', ['綱を引く', 'そのまま'], [[...pull(k), ['flag', K.rope]], []]]]);
const pull = (k) => [sfx('c15b_rustle'), ['toggle', K[k]], sfx('c18a_creak'), hush(500)];
// 風の 抜ける あな: はじめの 部屋へ（綱の 引き方で 行き止まりに なっても、ここから もどれる）
const hole = (i) => () => [...N('手をかざすと、すいつく。\n引っ張ると、放してくれた。'), ['choice', '', ['飛び込む', 'やめる'], [[sfx('c18a_inhale'), ['fade', 'out'], ['teleport', [W.w1, W.w2, W.w3, W.w4][i], ...c(WP[i].spoutTo), 'down'], sfx('c18a_exhale'), ['fade', 'in']], []]]];
const roomScene = () => [...withNo([...S(NO, 'ここの船長は、あきらめが悪いな。'), ...S(SP, '…すてきな部屋。')]), ...mark(K.room)];
const restSteps = () => [...N('破れた所が、ぬってある。\n一針ごとに、少しもどる、ぬい方だ。'), ['choice', '', ['休む', 'そのまま'], [[['fade', 'out'], ['bgm', 'inn'], hush(1700), ['heal'], ['call', (run) => { run.world.markDirty(); run.world.saveNow({ urgent: true }); }], ['bgm', 'resume'], ['fade', 'in'], ...N('HPとMPが、すっかり回復した。')], []]]];

// 中ボス 錨鳴らし（魔物・戦いが まだ ない 間は、戦い なしで 進む）
const mon = (id, art) => (MONSTERS[id] ? `monf:${id}${art}` : null), fight = (id) => (FIXED_ENCOUNTERS[id] ? [['battle', id]] : []);
const ik = (x, y, o) => act('ik', mon(C18A_BATTLE.ikari, '@124') || 'c18x_bellman', x, y, 'down', o), [BX, BY] = c(F3.boss);
const ikNo = () => no(F3.bossStand.x + 2.1, F3.bossStand.y + 0.4, 'up');
// 錨鳴らしと、こちらの 2人（横の 画面でも、文の 窓に かくれない）
const lookIk = () => lookAll(BX, BY + 1.6, [[F3.bossStand.x + 2.6, F3.bossStand.y + 0.6], [BX - 2.4, BY, 3.7], [BX - 5, BY + 1]], 'talk');
const ikariScene = () => [
  ['bgm', null], ['fade', 'out'], ['teleport', W.w3, ...c(F3.bossStand), 'up'], ['hideNpc', 'c18a_ikari_n'], ikNo(), ik(BX - 4, BY), act('an', 'c18x_anchor', BX - 5.6, BY + 0.6), ['look', F3.bossStand.x + 0.5, F3.bossStand.y - 1], ['fade', 'in'], hush(500), sfx('c18a_drag'), hush(1700), sfx('c18a_creak'), hush(900), sfx('c18a_bell'), hush(700), lookIk(),
  mv('ik', BX - 2, BY, 1, { keepDir: true }), sfx('c18a_drag'), mv('an', BX - 3.4, BY + 0.6, 1, { keepDir: true }), sfx('c18a_bell'), hush(500), mv('ik', BX, BY, 1, { keepDir: true }), sfx('c18a_drag'), mv('an', BX - 1.5, BY + 0.6, 1, { keepDir: true }), sfx('c18a_bell'), hush(1300), ...S(SP, 'つながってる。…船、全部に。'), sfx('c18a_anchor'), ['shake'], hush(2300), ...S(NO, '通してくれ。上へ行くだけだ。'), mv('an', BX - 1.3, BY + 0.2, 0.9, { lift: 0.9, keepDir: true }), sfx('c18a_haul'), ['shake'], hush(1300),
  ['choice', '', ['行く', '準備をしてから'], [[...fight(C18A_BATTLE.ikari), ['flag', K.won1], ['sync'], ...ikariAfter()], [['fade', 'out'], ...gone('ik', 'an', 'no'), ['hideNpc', 'c18a_ikari_n', false], ['look'], ['bgm', 'resume'], ['teleport', W.w3, F3.bossStand.x + 0.5, F3.line.y + 3.5, 'down'], ['fade', 'in']]]],
];
const ikariAfter = () => [
  ['bgm', null], ['fade', 'out'], ['teleport', W.w3, ...c(F3.bossStand), 'up'], ['hideNpc', 'c18a_ikari_n'], ikNo(), ik(BX, BY), act('an', 'c18x_anchor', BX - 1.4, BY + 0.7), lookIk(), ['fade', 'in'], hush(700), mv('an', BX - 4.6, BY + 2.2, 2.6, { keepDir: true }), sfx('c18a_creak_all'), ['shake'], hush(1300), sfx('c18a_drag'), ['shake'], mv('ik', BX - 1, BY + 0.5, 0.8, { keepDir: true }), hush(2000), ...S(NO, '…おい。まさか、こいつ。'),
  shout('いかりを、押す'), sfx('c18a_drag'), mv('an', BX - 2.6, BY + 0.9, 0.9, { keepDir: true }), hush(500), mv('an', BX - 1.6, BY + 0.7, 0.8, { keepDir: true }), hush(700), mv('an', BX - 1.6, BY + 0.7, 1.4, { lift: 0.8, keepDir: true }), hush(700), mv('an', BX - 1.6, BY + 0.7, 5, { lift: 0, keepDir: true }), sfx('c18a_anchor'), ['shake'], hush(3000), ...S(SP, '…ずっと、止めててくれたんだ。'), hush(700), mv('ik', BX - 3.4, BY + 0.2, 0.9, { keepDir: true }), sfx('c18a_bell'), hush(2300), ...gone('ik', 'an', 'no'), ['hideNpc', 'c18a_ikari_n', false], ...mark(A.wreck), ['look'], ['bgm', 'resume'], obj(),
];

// ───── 9 頂上 ─────
const [TX, TY] = c(TP.stand), top = (more) => [['fade', 'out'], ['guestHide', true], ['teleport', W.top, TX, TY, 'up'], ['hideNpc', 'c18a_haruka_n'], ['hideNpc', 'c18a_fuura_t'], ...more];
const eaterScene = () => [
  ['bgm', null], no(TX - 1.6, TP.line.y + 0.9, 'up'), act('ki', 'c18x_chip', TP.stand.x - 2, TP.stand.y + 0.4, 'down', { shadow: false }), lookAll(TX, TY - 3, [[TX - 2.1, TP.line.y + 0.9, 2], [TX, TP.boss.y + 1, 1]], 'talk', { me: true }), mv('ki', TP.boss.x + 0.5, TP.boss.y + 1, 1.5, { keepDir: true }), ...gone('ki'), hush(500), pic('maw', { open: 0, ship: 0 }), hush(1500), pic('maw', { open: 0, ship: 0.62, ms: 3400 }), hush(3800), pic('maw', { open: 1, ship: 0.62, ms: 900 }), hush(1300), sfx('c18a_inhale'), pic('maw', { open: 1, ship: 1, ms: 1500 }), hush(1700), pic('maw', { open: 0, ship: 1, body: 0, ms: 800 }), hush(1500), ...S(SP, '……今の。'), ...S(NO, '口だ。'), pic('maw', { open: 0.12, ship: 1, body: 1, ms: 5200 }), hush(5600), pic('maw', { open: 0.8, ship: 1, body: 1, ms: 2200 }), hush(2600), pic('maw', { open: 0.8, ship: 1, body: 1, eye: 1 }), hush(2600), pic(), hush(1000), sfx('c18a_inhale'), ['shake'], ...S(NO, '足に力を入れろ。\n…引かれるぞ。'),
  ['choice', '', ['行く', '準備をしてから'], [[...fight(C18A_BATTLE.funanomi), ['flag', K.won2], ['sync'], ...birdsScene(), ...someoneScene()], [['fade', 'out'], ['bgm', 'resume'], ['look'], ...gone('no'), ['teleport', W.top, TX, TP.line.y + 3.5, 'down'], ['fade', 'in']]]],
];
// 字は 出さない。早送りの 時も、絵は 4秒より 長く
const birdsScene = () => [
  ['bgm', null], pic('maw', { open: 0.7, body: 1, ship: 1, puff: 0 }), hush(900), sfx('c18a_exhale'), pic('maw', { open: 0, body: 1, ship: 1, puff: 1, ms: 2600 }), hush(3000), pic('maw', { open: 0, body: 0, ship: 1, ms: 3600 }), hush(3800), ['sync'], pic('white'), ...top([DAY, ['look', TX, TY - 2]]), hush(700), ['bgm', C18A_TRACKS.birds], pic('birds'), ['fade', 'in'], hush(15000),
  no(TX - 2.4, TY - 0.2, 'up'), sp(TX - 3.6, TY + 0.6, 'up'), fu('_mast', TP.climb.x + 0.5, TP.climb.y + 1.6, 'left'), ['look', TX + 1.6, TY - 0.8], pic(), hush(900), mv('fu', TP.climb.x + 0.5, TP.climb.y + 0.4, 1, { lift: 0.5 }), sfx('c15c_tap'), hush(300), mv('fu', TP.climb.x + 0.1, TP.climb.y, 1, { lift: 0 }), fu('_rest', TX + 2.6, TY, 'left'), hush(600), fu('_out', TX + 2.6, TY, 'right'), hush(3600), mv('sp', TX + 1.4, TY - 0.9, 1.6), ['face', 'sp', 'right'], hush(700), ['face', 'no', 'right'], hush(3000), ...N('だれも、鳴かなかった。'), hush(3000), ...mark(A.eater), obj(),
];

// ───── 10 だれか ─────
const HX = TX + 0.4, HY = TY - 2.6, SEW = [TP.fire.x + 3, TP.fire.y + 0.5];
const someoneScene = (cont = true) => [
  ...(cont ? [] : [['bgm', null], ...top([DAY, no(TX - 2.4, TY - 0.2, 'up'), sp(TX + 1.4, TY - 0.9, 'right'), fu('_out', TX + 2.6, TY, 'right'), ['look', TX + 1, TY - 1]]), ['fade', 'in'], hush(900)]),
  sfx('c15b_rustle'), ['look', TX, TY - 2.4], hk('_open', HX + 3, HY - 1.5, 'left', { lift: 5 }), hush(1500), hk('_fall', HX + 3, HY - 1.5, 'left', { lift: 5 }), mv('hk', HX, HY, 5, { lift: 0 }), sfx('hit'), hk('_land', HX, HY, 'left'), hush(1100), hk('', HX, HY), ['face', 'sp', 'up'], ['face', 'no', 'up'], hush(700),
  ...S(HN, '……外から来たの？'), mv('hk', HX, HY + 1, 1.8), hk('_crouch', HX, HY + 1), hush(1900), hk('_odoroku', HX, HY + 1), ...S(HN, '流されて来たんじゃ、なくて？'), ...S(NO, '自分で来た。'), ...S(HN, '……うそ。', 'そんな人、いないのに。'), hk('', HX, HY + 1, 'left'), hush(800), ['face', 'hk', 'right'], hush(1100), ...S(HN, '変な飛び方の鳥がいると思ったら、\n人が乗ってた。'), ...S(SP, 'さっきの羽の人だ！'), ['face', 'hk', 'down'], ...S(HN, 'ハルカ。…羽の人は、やめて。'), ...S(NO, '風を、もどしに来た。', '終わったら、帰る。'),
  hk('_warau', HX, HY + 1), hush(900), hk('', HX, HY + 1), hush(1600), ...S(HN, '帰れないよ。'), hk('_out', HX, HY + 1), hush(900), ...S(HN, 'ここからは、だれも。'), hush(3000),
  // 夜の 声
  ['sync'], ...top([...gone('hk', 'sp', 'no', 'fu'), toTime('night'), NIGHT, act('hi', 'c18x_fire', ...c(TP.fire), 'down', { live: 'light' }), act('gl', 'c18x_glow', TP.fire.x + 0.5, TP.fire.y + 0.7, 'down', { shadow: false }), hk('_sew', ...SEW, 'left'), fu('_rest', TP.fire.x - 3, TP.fire.y - 0.4, 'right'), sp(TP.fire.x - 1.8, TP.fire.y + 0.3, 'right', { lift: -0.2 }), no(TP.fire.x + 1.3, TP.fire.y - 0.9, 'left'), lookAll(TP.fire.x + 1, TP.fire.y + 0.6, [[TP.fire.x - 1.2, TP.fire.y - 0.4, 3], [TP.fire.x + 3.6, TP.fire.y + 0.7, 0], [TP.fire.x - 5.4, TP.fire.y - 0.4, 0.4]], 'voice', { me: true })]), ['fade', 'in'], hush(1700), sfx('c15b_rustle'), pic('cut_sew'), hush(3000), pic(), hush(1700), sfx('c18a_call'), hush(2300),
  names18(), voice('スピカ。……ノクト。'), hush(2600), pic('cut_sewstop'), hush(3000), pic(), hk('_sewlook', ...SEW, 'left'), hush(2600), voice('……フウラ。'), hush(2300), pic('cut_eyes'), hush(3000), pic('dark'), hush(1300), ['bgm', C18A_TRACKS.title], hush(900), pic('title', { lines: ['第6部', '行ってらっしゃい'] }), hush(3400), pic('title', { lines: ['第1章', '帰らずの嵐'] }), hush(3400), pic('title', { lines: ['第1幕', '鳥のいない朝'] }), hush(3400), ...mark(A.act1),
  pic('dark'), ['fade', 'out'], toTime('morning'), ...gone('hi', 'gl', 'hk', 'fu', 'sp', 'no'), ['hideNpc', 'c18a_haruka_n', false], ['hideNpc', 'c18a_fuura_t', false], NOW, ['look'], ['bgm', 'resume'], pic(), ['fade', 'in'], obj(),
];
const topEvent = (x) => { const f = x.flag; if (!f(A.wreck) || f(A.act1)) return []; return f(A.eater) ? someoneScene(false) : f(K.won2) ? [...birdsScene(), ...someoneScene()] : eaterScene(); };
const hane = () => [['if', (x) => !x.c?.flags[C18A_GIFT.hane], [hush(700), ...S(HN, 'これ、余ったやつ。…飛べないよ。'), gift16(C18A_GIFT.hane, 'c18af_hane', '布の羽を、くれた。\n何度も、直した跡がある。')]]];
const haruka = (x) => next(x, 'hk', [
  [...S(HN, '昨日の夜の、あれ。……何。'), ...S(SP, 'おうちの明かり。\n名前を、呼んでくれるの。'), ...S(HN, '毎晩？'), ...S(SP, '毎晩。'), ...S(HN, '……ふうん。')],
  S(HN, '羽、さわらないで。\nそこ、五回ぬい直した所だから。'), S(HN, '落ちた回数？　…数えるの、やめた。\n四十までは、覚えてる。'), [...S(HN, '…なに。まだ、いたの。'), ...hane()],
]);

export const inScripts18 = (on) => ({
  c18a_fall_event: on((x) => (x.flag(K.flown) && !x.flag(A.through) ? fallScene() : [])), c18a_call_event: on((x) => (own(x, K.voice) ? callScene() : [])),
  ...Object.fromEntries(Object.keys(ZONE).map((k) => [`c18a_zone_${k}`, on(zone(k))])),
  c18a_w1_event: on((x) => (own(x, K.gust) ? gustScene() : [])), c18a_w2_event: on((x) => (own(x, K.dish) ? [...S(SP, 'お皿、だれかが、重ねたんだね。'), ...mark(K.dish)] : [])), c18a_w3_event: on((x) => (own(x, K.room) ? roomScene() : [])), c18a_w4_event: on((x) => (own(x, K.sails) ? [...withNo([...S(NO, '…息みたいだな。この風。'), ...S(SP, 'すってばっかりだね。')]), ...mark(K.sails)] : [])),
  ...Object.fromEntries(['r1', 'r2', 'r3', 'r4', 'r5'].map((k) => [`c18a_x_${k}`, on(ropeSteps(k))])), c18a_x_bed: on(restSteps), ...Object.fromEntries([0, 1, 3].map((i) => [`c18a_x_hole${i + 1}`, on(hole(i))])),
  c18a_ikari_event: Object.assign(on((x) => (own(x, A.wreck) ? (x.flag(K.won1) ? ikariAfter() : ikariScene()) : [])), { late: () => [...ikariScene().slice(0, -1), ...ikariAfter()] }), c18a_top_event: on(topEvent), c18a_x_haruka: on(haruka),
});
export const IN18_STORY = ['c18a_fall_event', 'c18a_call_event', 'c18a_w1_event', 'c18a_w2_event', 'c18a_w3_event', 'c18a_w4_event', 'c18a_ikari_event', 'c18a_top_event'];
const at = (map, p) => ({ map, x: p.x, y: p.y }), T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid }), O = C18A_OBJ, up = at(W.top, TP.stand);
export const IN18_TARGETS = { [O.through]: [at(W.w1, F1.stand)], [O.climb]: [at(W.w3, { x: F3.boss.x, y: F3.line.y })], [O.wreck]: [up], [O.eater]: [up], [O.act1]: [{ map: W.top, npc: 'c18a_haruka_n' }] };
export const IN18_TALK = {
  [O.through]: T4('北の、一番高い山だ。', '落ちてる物が、多すぎるぜ。', '急がなくても、大丈夫ですよ。', 'フウラ、上で待っててくれてる。'), [O.climb]: T4('布を見れば、風が分かる。', 'どの船が、一番強かったんだろうな。', '三階に、休める所がありそうです。', '階段が、天井にあるよ。'),
  [O.wreck]: T4('綱を引くと、風の道が変わる。', 'あと少しで、てっぺんだ！', 'あの影、また座っていましたね。', 'きしむ音、止まったね。'), [O.eater]: T4('頂上は、すぐそこだ。', '雲が、切れたぞ。外が見える。', '…静かですね。頂上へ、行きましょう。', 'みんな、同じ方を見てる。'),
  [O.act1]: T4('ハルカは、頂上にいる。', '口は悪いが、道は知ってそうだ。', '町が、あるんでしょうか。', 'さっき、あの声の方を、見てたよ。'),
};
mergeBossHints({}, { retry: { [C18A_BATTLE.ikari]: 'c18a_ikari_event', [C18A_BATTLE.funanomi]: 'c18a_top_event' }, who: { [C18A_BATTLE.ikari]: NO, [C18A_BATTLE.funanomi]: NO } }); // ヒントの 文は 戦いの 係（data/boss-hints-c18a.js）
