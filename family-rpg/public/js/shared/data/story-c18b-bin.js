// 第6部 第1章 第2幕の 台本 3（物語の 係）※ ネタバレ注意（docs/part6/serifu-c18b.txt の 場面 7〜11）
//   7-1・7-2 月（7-3 からは story-c18b-play.js の slopeScene18b）→ 8 声集め（c18b_eater）→ 9 上の たな → 10 同じ 手（c18b_m_shelf）→ 11 灯（c18_act2・題）
//   ★ 7-2 と 9-2 の 丸の ない 行・10-2 の 栓の 所は、字を 足さない・間を けずらない。だれの びんかは、だれも 言わない
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import { C18B_BATTLE, C18B_TRACKS } from '../maps/c18b-flags.js';
import { RP, BP18, SP18 as H } from '../maps/c18b-spots.js';
import { SHELF_ITEMS18B } from '../maps/c18b-rows.js';
import { C18B_OBJ as O } from './c18b-objective.js';
import { MONSTERS } from './monsters.js';
import { FIXED_ENCOUNTERS } from './encounters.js';
import { S, N, SP, NO, B, K, W, HN, KG, SE, FAR, mark, hush, sfx, act, mv, gone, obj, toTime, NIGHT, NOW, pic, voice, names18, sp, no, hk, ku, se, hm, me, c, fadeOut, fadeIn, cut, ask, free, stage7, U7, lookAll, folk } from './story-c18b-kit.js';
import { BOOK_STOPS } from './c18b-book.js';
import { slopeScene18b } from './story-c18b-play.js';

// ───── 7-1 根元・7-2 月 ─────
const M7 = BP18[0].arrive;
const moonScene = () => [
  ['bgm', null], ...stage7([ku('_hi', ...U7, 'left')], NIGHT), hush(1500), sfx('c18a_rin'), ['face', 'sp', 'down'], hush(900), act('b1', 'c18x_bin', M7.x - 0.6, M7.y + 1.5, 'down', { shadow: false }), hush(700), ...N('びんの中に、丸めた紙が一枚。'), sfx('c18a_rin'), ['face', 'no', 'down'], hush(900), sfx('c18a_rin'), ['face', 'hk', 'down'], hush(1200), ['face', 'hk', 'up'], ['look', M7.x + 0.5, M7.y - 5], hush(1500), ['look', M7.x + 0.5, M7.y - 2], hush(700), ...S(HN, 'なに、ここ。'), hush(300), ku('_kie', ...U7, 'left'), sfx('c18a_cloth'), hush(500), ['face', 'hk', 'right'], ...S(HN, 'ちょっと。'), ...S(KG, '待ってろ。じきに、出る。'), ['face', 'hk', 'up'], ['face', 'sp', 'up'], ['face', 'no', 'up'], ku('_kie', ...U7, 'up'),
  // 7-2（字は 出さない。絵は 光が 下りて、上へ 広がり、上がって、止まる）
  pic('dark'), sfx('c18a_rin'), hush(1500), sfx('c18a_rin'), hush(1500), pic('moon18b'), sfx('sparkle'), hush(5000), sfx('c18a_rin'), hush(5000), sfx('c18a_rin'), hush(4500), ['look', M7.x + 0.5, M7.y - 3], pic(), hush(3000), ['look', M7.x - 0.5, M7.y - 1], hush(2000), ...S(HN, '……これ、全部。'), ...S(KG, '手紙だ。'), hush(3000), ...S(KG, '四十年分ある。'), ...gone('b1'), ...mark(K.moon), ['bgm', C18B_TRACKS.bottle], ...slopeScene18b(true),
];
const moonEvent = (x) => { const f = x.flag; return !f(B.kite) || f(K.norun) ? [] : f(K.moon) ? slopeScene18b(false) : moonScene(); };

// ───── 8 山の ぬし ─────
const T = BP18[2], [TX, TY] = c(T.bossStart), [UX, UY] = c(T.boss), fight = (id) => (FIXED_ENCOUNTERS[id] ? [['battle', id]] : []);
// v … 戦いの 絵の ようす（~down 首を 下げる・~moon 青い びんに 月の 光。わくは 同じ ＝ 入れかえても 動かない）
const koe = (x, y, v = '', o) => act('kk', MONSTERS[C18B_BATTLE.koe] ? `monf:${C18B_BATTLE.koe}${v}@124` : 'c18x_binyama', x, y, 'down', o);
const top = (more) => [fadeOut, ['guestHide', true], ['teleport', W.b3, TX, TY, 'up'], ['hideNpc', 'c18b_haruka_b3'], hk('', TX + 2.4, TY + 0.3, 'up'), sp(TX - 2, TY + 0.4, 'up'), no(TX + 1, TY + 1.2, 'up'), NIGHT, ...more];
const murmur = () => [sfx('c18a_exhale'), hush(1100), sfx('c18a_inhale'), hush(900)];
const koeComes = () => [
  ['bgm', null], ...top([...gone('kk'), ['look', UX, UY + 2]]), fadeIn, ...murmur(), ...murmur(), sfx('rumble'), ['shake'], koe(UX, UY + 1.2), mv('kk', UX, UY, 0.7, { keepDir: true }), sfx('c18a_rin'), hush(2200), act('b1', 'c18x_bin', UX - 1.4, UY + 1.6, 'down', { shadow: false }), hush(700), mv('b1', UX - 0.9, UY + 0.6, 1.2, { lift: 2.4, keepDir: true }), sfx('c15c_tap'), hush(1500), act('v0', 'c18x_koe', UX - 0.9, UY + 0.6, 'down', { lift: 2.6, shadow: false, live: 'light' }), mv('v0', UX, UY + 0.4, 0.9, { lift: 3.4, keepDir: true }), ...gone('v0'), hush(700), ...gone('b1'), sfx('c18a_rin'), hush(1300), ...S(SP, '……聞いてるの？'),
  sfx('c18a_rin'), ['face', 'no', 'down'], hush(500), ['face', 'no', 'up'], ['look', TX, TY - 1.5], hush(2600), ...S(NO, '……おれたちの声も、\n集める気だ。'),
];
const koeScene = () => [
  ...koeComes(),
  ask([...fight(C18B_BATTLE.koe), ['flag', K.won2], ['sync'], ...calmScene()], [fadeOut, ...gone('kk', 'b1', 'v0', 'hk', 'sp', 'no'), ['hideNpc', 'c18b_haruka_b3', false], ['look'], NOW, ['bgm', 'resume'], ['teleport', W.b3, TX, T.line.y + 3.5, 'down'], fadeIn]),
];
// 声が、1つずつ 月の 方へ 上がる（10秒。字は 1つだけ）
const rise = (i, x, y) => [sfx('c15c_tap'), act(`v${i}`, 'c18x_koe', x, y, 'down', { lift: 1.4, shadow: false, live: 'light' }), ['move', `v${i}`, [[x + 0.5, y - 0.6, 5], [x + 1.6, y - 2, 12]], { speed: 2.6 + (i % 3) * 0.4, nowait: true, keepDir: true }]];
const calmScene = () => [
  ['bgm', null], ...top([koe(UX, UY), ['look', UX, UY + 2]]), fadeIn, hush(1500), sfx('c18a_exhale'), koe(UX, UY, '~down'), hush(900), ...rise(1, UX - 0.6, UY + 0.6), hush(2600), ...rise(2, UX + 1.2, UY + 0.4), hush(1800), ...rise(3, UX - 1.8, UY + 0.8), hush(1300), ...rise(4, UX + 0.4, UY + 0.2), hush(900), ...rise(5, UX - 1, UY), hush(700), ...rise(6, UX + 2, UY + 0.8), hush(500), ...rise(7, UX, UY + 0.9), hush(500), ...rise(8, UX - 2.2, UY + 0.3), hush(2200), ...N('何と言ったかは、分からない。\n書き出しと、結びだけ、分かる。'),
  koe(UX, UY, '~moon'), hush(2800), sfx('c18a_rin'), mv('kk', UX, UY + 1.4, 0.6, { keepDir: true }), sfx('c18a_drag'), hush(900), ...gone('kk', ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `v${i}`)), hush(3000), hk('', TX + 2.4, TY + 0.3, 'left'), ['look', TX, TY - 1], ...S(HN, '……上がって行った。'), hk('', TX + 2.4, TY + 0.3, 'up'), ...S(HN, '外へ、出たの？　今の。'), hush(900), ...S(NO, '分からない。'), ...mark(B.eater), ...gone('hk', 'sp', 'no'), ['hideNpc', 'c18b_haruka_b3', false], ['look'], NOW, ['bgm', 'resume'], obj(),
];
const topEvent = (x) => { const f = x.flag; return !f(B.kite) || f(B.eater) ? [] : f(K.won2) ? calmScene() : koeScene(); };

// ───── 9 上の たな ─────
const [AX, AY] = c(H.talk), [KX, KY] = c(H.kuga), [VX, VY] = c(H.haruka), [FX, FY] = c(H.forty), HID = ['c18b_kuga_s', 'c18b_haruka_s'];
const room = (more, p = [AX, AY + 0.8]) => [fadeOut, ['guestHide', true], ['teleport', W.shelf, ...p, 'up'], ...HID.map((k) => ['hideNpc', k]), NIGHT, ...more, fadeIn];
// 机の まわり: 話す 人が、どの 画面でも 文の 窓に かからない
const desk = (...l) => lookAll(KX + 1.4, KY, folk([KX, KY], ...l), 'talk');
const LETTER = ['「着いた。」', '「着いた。船は、だめになった。」', '「着いた。\nみんなに、伝えてください。」', '「子が生まれた。会わせたい。」', '「返事が来ない。でも、また書く。」', '「まだ、待っている。」'];
// 帳面の 大写し（render/c18b-book-art.js。字は 小さくて 読めない）。丸の ない 17行は data/c18b-book.js の BOOK_STOPS（はじめの 見ひらきに 5つ・つぎに 12）
const page = (turn, o = {}) => pic('cut_b_book', { turn, k: 1, ...o });
const stops = (n) => BOOK_STOPS.filter((q) => q.spread === n).flatMap((q, i) => [page(n, { k: 2.6, at: q.at, ms: i ? 700 : 1500 }), hush(i ? 1000 : 1700)]); // 1行に 1拍
const shelfScene = () => [
  ['bgm', null], ...room([ku('_yunomi', KX, KY, 'down'), act('yu', 'c18x_yuge', KX + 1, KY - 0.4, 'down', { shadow: false }), hk('', AX + 1.8, AY + 1.6, 'up'), sp(AX - 1.8, AY + 1.8, 'up'), no(AX + 0.9, AY + 2.8, 'up'), desk([AX + 1.8, AY + 1.6], [AX + 0.9, AY + 2.8], [AX - 1.8, AY + 1.8])]), hush(2200), ['bgm', C18B_TRACKS.shelf], ...S(KG, 'おそかったな。'), ...S(NO, '……どうやって来た。'), ...S(KG, '裏に、はしごがある。'), hush(2000), ...S(NO, '先に言え。'), ...S(KG, '年寄り用だ。'), hush(1100),
  // 9-2 着いた（だれも 読み上げない）
  ...LETTER.flatMap((t, i) => [['look', 18.5 - i * 2.8, 4.4], hush(700), voice(t, { note: 'low' }), hush(2300)]), hush(2400), desk([AX + 1.8, AY + 1.6], [AX + 0.9, AY + 2.8], [AX - 1.8, AY + 1.8]), ['face', 'hk', 'up'], ...S(HN, 'これ、', '……だれが、着いたの。'), ...S(KG, '出て行ったやつらだ。', '四十年前。まだ、出る風が、\nあったころに。'), ku('_chomen', KX, KY, 'down'), sfx('c15b_rustle'), hush(900), ...S(KG, '六十一人。出て行った順だ。', '『着いたら、かならず知らせる』。\nみんな、そう言って行った。', 'びんが来たやつに、丸を付けた。'),
  page(0), hush(2600), ...S(SP, '四十四……。'), hush(500), ['bgm', C18B_TRACKS.shelf, { phase: 1 }], ...stops(0), page(0, { ms: 900 }), hush(900), page(1, { ms: 1600 }), hush(1700), ...stops(1), hush(900), sfx('c15b_rustle'), pic(), hush(900),
  // 9-3 十七の 家
  mv('hk', VX, VY, 1.4), ['face', 'hk', 'up'], ...S(HN, 'なんで、言わなかったの。'), ku('_sit', KX, KY, 'down'), sfx('c15c_tap'), hush(1100), ...S(KG, 'びんの話を、すればな。', '十七の家が、今夜から、\n数え始める。'), hush(3000), ...S(HN, '四十四の家は、', '四十年、数え終わってない。'), hush(4000), ku('_sit_tojiru', KX, KY, 'down'), hush(700), ku('_sit', KX, KY, 'down'), ...S(KG, '……ああ。', 'それも、知ってる。'), hush(700),
  mv('hk', H.shelves[1].x + 1, H.shelves[1].y + 1.9, 1.4), ['face', 'hk', 'up'], ['look', H.shelves[1].x + 0.5, H.shelves[1].y + 3], hush(3000), ...S(HN, 'この字の人。', '町に、夜でも、窓を少しだけ\n開けてる家があるんだよ。', '寒いのに。…ずっと、\n変な家だと思ってた。'), ...gone('yu'), desk([AX + 0.9, AY + 2.8], [AX - 1.8, AY + 1.8]), hush(2400), ['face', 'ku', 'right'], ...S(KG, 'おまえなら、話すか。'), free(['話す', '話さない', '分からない'], [[], [], []], 2), hush(2000), ...S(KG, '……そうか。'), hush(1500),
  // 9-4 昔、1人だけ
  ...S(NO, 'ほかに、知ってる人は。'), ku('_sit', KX, KY, 'down'), ...S(KG, '一人だけ、ここへ入れた。昔だ。', '帆守りの、せがれだ。\nまだ、この机より、低かった。'), hush(1300), ...S(KG, '指で、一行ずつ、たどってな。', '途中で、止まった。'), hush(3000), ...S(NO, '……それで。'), ...S(KG, '帳面を、自分で閉じた。\n礼を言って、帰って行った。', 'それから、だれも入れてねえ。'), ['face', 'hk', 'down'], hush(1500), ['face', 'hk', 'up'], hush(1500), ...mark(K.book), ...handScene(true),
];
// ───── 10 同じ 手 ─────
const forty = () => lookAll(FX - 2, FY + 1, [[FX + 2, FY, 1.6], ...folk([FX, FY + 1.6], [FX - 2, FY + 2], [H.shelves[1].x + 1, H.shelves[1].y + 1.9], [KX, KY])], 'talk'); // 四十本の びん・2人・手前の クガまで
const handScene = (cont = false) => [
  ...(cont ? [mv('sp', FX, FY + 1.6, 1.6)] : [['bgm', null], ...room([ku('_sit', KX, KY, 'down'), hk('', H.shelves[1].x + 1, H.shelves[1].y + 1.9, 'down'), no(AX - 0.6, AY + 1.4, 'right'), sp(FX, FY + 1.6, 'up'), forty()])]),
  ['face', 'sp', 'up'], forty(), hush(1100), ...S(SP, 'ここだけ、手紙が開いてない。'), ...cut('b_forty', 4400), pic(), hush(300), ...S(KG, '読めねえんだ。一本も。', '水が入った。…字が、\n海の方へ、流れちまった。'), mv('no', FX - 2, FY + 2, 1.6), ['face', 'no', 'right'], ...S(NO, '何本ある。'), ...S(KG, '四十。'), hush(2000), ...S(KG, '毎年、一本だ。', '海が、どれだけ荒れてもだ。'), hush(2600), ...S(KG, '初めの年のも、今年のも、\n同じ手だ。…削り方で、分かる。', 'うまい。船に乗る手じゃねえ。\n船を、作る手だ。'), hush(900),
  // 10-2 栓（14秒。間を けずらない）
  act('b1', 'c18x_bin', FX - 0.1, FY + 1.2, 'down', { lift: 0.7, shadow: false }), sfx('c15c_tap'), hush(3600), ['face', 'sp', 'right'], hush(3000), ['face', 'sp', 'left'], hush(1900), ['face', 'no', 'down'], hush(500), ['face', 'no', 'right'], hush(3000), ['face', 'sp', 'up'], hush(500), ...gone('b1'), sfx('c15c_tap'), hush(1500), ...S(SP, '……いい栓だね。'), ['face', 'ku', 'right'], hush(1700), ...S(KG, '……ああ。'), ['face', 'hk', 'right'], hush(900), ['face', 'hk', 'left'], hush(1700), pic('dark'), hush(300), pic(), ...S(KG, '下りるぞ。灯を、持て。'),
  ...mark(K.shelf), ...gone('sp', 'no', 'hk', 'ku', 'yu', 'b1'), ...HID.map((k) => ['hideNpc', k, false]), ['look'], NOW, ['bgm', 'resume'], obj(),
];
const shelfEvent = (x) => { const f = x.flag; return !f(B.eater) || f(K.shelf) ? [] : f(K.book) ? handScene() : shelfScene(); };

// ───── 11 おかみが、お会いに なります ─────
const R3 = RP[2], LX = R3.ladder.x + 0.5, LY = R3.ladder.y + 0.6, DX = R3.north.x + 0.5, Y = 4.1, OUT = ['c18b_haruka_r3', 'c18b_seto_n', 'c18b_sail1', 'c18b_sail2', 'c18b_sail3', 'c18b_sail4'];
const four = (art, x, dir, o) => [2, 2.9, 3.8, 4.7].map((y, i) => hm(i + 1, art, x, y, dir, o));
const lampScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.r3, LX - 2.4, LY + 0.6, 'left'], ...OUT.map((k) => ['hideNpc', k]), toTime('night'), NIGHT, no(LX - 1.3, LY - 0.5, 'right'), sp(LX - 1.2, LY + 1.7, 'right'), hk('', LX, LY + 0.36, 'up'), ku('_te', LX - 5, LY + 0.8, 'left'), ['look', LX - 1.4, LY], fadeIn, hush(700), sfx('c18a_creak'), hush(900), sfx('c18a_rin'), hk('', LX, LY + 0.36, 'left'), hush(900), ...S(NO, 'それは。'), ...S(HN, '見てない。'), hush(1000), ...S(HN, '……窓の家の、やつ。'), ...S(KG, '何か、言ったか。'), ...S(HN, '言ってない。'), hush(500),
  // 11-2 五つの 灯
  fadeOut, ['teleport', W.r3, DX + 3.6, Y, 'left'], me('', DX + 0.6, 2.7, 'left'), ku('_te', DX - 0.6, 3.2, 'left'), no(DX + 1.9, Y - 1, 'left'), sp(DX + 4.4, Y - 1, 'left'), hk('', DX + 5.2, Y + 0.8, 'left'), se('_hi', DX - 4, Y - 0.5, 'right'), ...four('_hi', DX - 5.6, 'right'), ['look', DX - 0.6, Y], fadeIn, hush(3000), ...S(KG, '病人の家だ。静かにしろ。'), ...S(SE, 'お騒がせいたします、先生。'), mv('se', DX + 1, Y + 0.1, 1.3), hush(700), se('_reihi', DX + 1, Y + 0.1, 'right'), ...cut('b_seto', 3200), pic(), se('_hi', DX + 1, Y + 0.1, 'right'), ...S(SE, '外の方。', 'おかみが、お会いになります。'), ...S(NO, 'おかみ？'), ...S(SE, '帆の下の、町のおかみです。'),
  mv('hk', DX + 5.8, Y + 0.8, 1, { keepDir: true }), hush(300), sfx('c18a_rin'), hush(4000), ['look', DX + 3, Y], hush(2400), se('_hidari', DX + 1, Y + 0.1, 'right'), sfx('c18a_cloth'), hush(1600), ...S(SE, '足元が、暗うございます。', 'お気を付けて。'), se('_hidari', DX + 1, Y + 0.1, 'left'), hush(2000), ['look', DX, Y - 0.6], ku('_shimau', DX - 0.6, 3.2, 'right'), sfx('c15b_rustle'), hush(2200),
  // 11-3 町の 明かり
  fadeOut, ...gone('ku', 'me', 'hk', 'sp', 'no'), ['hideMe', true], pic('sails18b'), fadeIn, hush(5600), ['teleport', W.r3, DX, Y, 'left'], ['stage', 0, 0, 60, 60], se('_hidari', DX + 5, Y - 0.2, 'left'), hm(1, '_hi', DX + 6.4, Y - 1, 'left'), hm(2, '_hi', DX + 8.4, Y + 0.4, 'left'), hm(3, '_hi', DX + 9.4, Y - 0.8, 'left'), hm(4, '_hi', DX + 10.2, Y + 0.3, 'left'), lookAll(DX, Y - 0.4, folk([DX - 0.6, Y - 0.1], [DX + 1, Y - 0.9], [DX + 2.4, Y]), 'voice'), pic(), ...[['se', -0.6], ['hm1', 1], ['hm2', 2.4], ['hm3', 3.6], ['hm4', 4.6]].map(([k, d]) => ['move', k, [[DX + d, Y - (k === 'hm1' || k === 'hm3' ? 0.9 : 0)]], { speed: 0.62, nowait: true }]), hush(900), sfx('c18a_call'), hush(2300),
  names18(), voice('スピカ。……ノクト。'), hush(1500), voice('お弁当、できてますよ。', { name: FAR }), hush(500), se('_hidari', DX - 0.6, Y - 0.2, 'left'), hush(1300), ...[['se', -6], ['hm1', -4.6], ['hm2', -3], ['hm3', -1.8], ['hm4', -0.8]].map(([k, d]) => ['move', k, [[DX + d, Y - (k === 'hm1' || k === 'hm3' ? 0.9 : 0)]], { speed: 0.9, nowait: true }]), hush(3400), pic('dark'), hush(900), ['bgm', C18A_TRACKS.title], hush(900), pic('title', { lines: ['第1章', '帰らずの嵐'] }), hush(3400), pic('title', { lines: ['第2幕　びんの山', 'おわり'] }), hush(3400), ...mark(B.act2),
  pic('dark'), fadeOut, ['stage'], ['hideMe', false], toTime('morning'), ...gone('se', 'hm1', 'hm2', 'hm3', 'hm4'), ...OUT.map((k) => ['hideNpc', k, false]), ['teleport', W.r3, DX, Y + 0.4, 'down'], NOW, ['look'], ['bgm', 'resume'], pic(), fadeIn, obj(),
];
// 上の たなの はしごを 下りた 時・普通の 道で 札の 家の 前や 中へ もどった 時に 始まる
const homeEvent = (x) => { const f = x.flag; if (!f(K.shelf) || f(B.act2)) return []; return x.here?.s?.map === W.shelf ? [['choice', '', ['下りる', 'そのまま'], [lampScene(), []]]] : lampScene(); };

export const binScripts18b = (on) => ({
  c18b_moon_event: Object.assign(on(moonEvent), { late: moonScene }), c18b_top_event: Object.assign(on(topEvent), { late: () => [...koeComes(), ...calmScene()] }), c18b_shelf_event: on(shelfEvent), c18b_home_event: Object.assign(on(homeEvent), { late: lampScene }),
});
export const BIN18B_STORY = ['c18b_moon_event', 'c18b_top_event', 'c18b_shelf_event', 'c18b_home_event'];
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid }), at = (map, p) => ({ map, x: p.x, y: p.y });
const LADDER = SHELF_ITEMS18B.find((q) => q.id === 'ladder'); // 上の たなに いる 間は、裏の はしごを 指す（普通の 道で もどった 人には、札の 家の 前）
export const BIN18B_TARGETS = { [O.kite]: [at(W.b3, { x: T.bossStart.x, y: T.line.y })], [O.eater]: [at(W.shelf, H.talk)], [O.shelf]: [at(W.r3, R3.front), at(W.shelf, LADDER)], [O.act2]: [{ map: W.r3, npc: 'c18b_seto_n' }] };
export const BIN18B_TALK = {
  [O.kite]: T4('走るな。布の上だけ、走れる。', '走りたくなる坂だな……。', '眠っている物は、起こさずに。', '上に行くほど、音がふえるよ。'),
  [O.eater]: T4('上の口の、その奥だ。', 'クガのじいさん、下にいたよな？', '……静かに、入りましょう。', 'さっきの声、みんな手紙だよね。'),
  [O.shelf]: T4('裏のはしごが、近道だ。', 'はしご、先に知りたかったぜ。', '暗いので、灯を持ちましょう。', 'ハルカ、左手、どうしたの？'),
  [O.act2]: T4('セトは、町側の道で待っている。', '礼が、きれいすぎるな。', '失礼の、ないように。', 'あの人、鐘のとき、止まったよ。'),
};
