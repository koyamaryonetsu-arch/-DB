// 第6部 第1章 第3幕の 台本 5（物語の 係）: 9 帆の 上・10 ほころび・11 一本、お借りします・12 一針 ※ ネタバレ注意（docs/part6/serifu-c18c.txt）
//   町で 3人に 聞く（K.kane。story-c18c-side.js）→ 9-1（K.up）→ 9-2 白い 丘（K.hill）・9-3 船の 名前 → 9-6 灯食い（C.moth）→ 10（C.tear）→ 11・12 つづけて（C.act3・題）
//   ★ 12 は、字も 音も ここに ある 分だけ。曲も ない。大写しは 1枚 4秒より 短く しない。「行って来ます」に、だれも 返事を しない（説明も しない）
//   ★ 頂上で 勝った 後に 切れた 時は、頂上に いる 間に 11-1 から（戦いは もう しない）
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import { C18C_BATTLE } from '../maps/c18c-flags.js';
import { TN, SL, TT } from '../maps/c18c-spots.js';
import { C18C_OBJ as OB } from './c18c-objective.js';
import { mon18b, fight18b } from './story-c18b.js';
import { S, N, SP, NO, HN, SE, TW, MD, TG, FK, C, K, W, M, mark, hush, sfx, act, mv, gone, call, obj, toTime, NIGHT, DAY, NOW, pic, sp, no, hk, man, set, tw, c, fadeOut, fadeIn, ask, hideN, needle, shopT, T4, at, lookAll, folk, QUIET, quiet } from './story-c18c-kit.js';


const tap = sfx('c15c_tap'), rustle = sfx('c15b_rustle'), cloth = sfx('c18a_cloth'), gust = sfx('c18a_gust'), nui = sfx('c18c_nui');
const goo = (ms = 1500) => [gust, ['shake'], hush(ms)]; // ごう

// ───── 9-1 はしご ─────
const [LX, LY] = c(TN.setoUp), UPN = ['c18c_seto_up', 'c18c_seto_n'];
const LIGHT = [fadeOut, NOW, fadeIn]; // 本当の 時こくの 明るさへ（幕の うらで）
const upScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], toTime('night'), NIGHT, ['teleport', W.town, LX + 0.4, LY + 2.2, 'up'], quiet(), ...hideN(UPN), set('_hi', LX - 0.4, LY + 0.3, 'down'), sp(LX - 1.6, LY + 2.4, 'up'), no(LX + 2.4, LY + 2, 'up'), ['look', TN.towa.x + 0.5, TN.towa.y - 1], fadeIn, ...goo(900), sfx('c18a_creak_all'), hush(1100), tap, hush(2000), ['look', LX, LY], hush(700), ...S(NO, 'ハルカは。'), ...S(SE, '……上で、ございます。'), ...S(NO, '通してくれ。'), ...S(SE, '上は、帆守りの場所です。'), ...goo(300), sfx('c18a_creak'), hush(5000),
  mv('seto', LX - 1.6, LY + 0.5, 1, { keepDir: true }), hush(500), set('_reihi', LX - 1.6, LY + 0.5, 'right'), hush(3000), ...S(SE, '……お願いいたします。'), ...mark(K.up), hush(900),
  fadeOut, ...gone(QUIET, 'seto', 'sp', 'no'), ...hideN(UPN, true), ['look'], ['bgm', 'resume'], fadeIn, obj(), ['if', (q, run) => run.everyone.includes(run.owner), [['choice', '', ['上る', '準備をしてから'], [climb(), LIGHT]]], LIGHT], // 選ぶ 間も 夜の まま
];
const climb = () => [sfx('c18a_creak'), fadeOut, NOW, ['teleport', W.s1, SL[0].arrive.x + 0.5, SL[0].arrive.y + 0.5, 'up'], fadeIn];


// ───── 9-2 白い 丘（字は、2人の 1行ずつだけ）・9-3 船の 名前 ─────
const [HX, HY] = c(SL[0].arrive);
const hillScene = () => [
  ['guestHide', true], ['bgm', M.sail], sp(HX - 2, HY - 0.2, 'up'), no(HX + 3, HY, 'up'), ['look', HX, HY - 3], hush(900), ...[7, 12, 17].flatMap((d) => [['look', HX + (d - 7) * 0.4, HY - d], hush(1100)]), hush(2600), lookAll(HX, HY - 2, folk([HX - 2, HY - 0.2], [HX + 3, HY], [HX, HY + 1]), 'talk'), hush(700), ...S(SP, '……お布団みたい。'), ...S(NO, '穴のあいた、な。'), ['look', HX + 6, HY - 8], sfx('c18a_flap'), hush(500), gust, hush(900), sfx('c18a_call'), hush(1500), ...mark(K.hill), ...gone('sp', 'no'), ['look'], ['bgm', 'resume'],
];
const nameLine = (k, l) => (x) => (x.flag(k) ? [] : [...l, ['flag', k]]);

// ───── 9-5 2階の ツギ ─────
const tsugi = (x) => (x.flag(K.tsugi) ? shopT() : [...S(TG, 'しっ。……あ、もう、\n小さい声じゃなくていいのか。', 'はしごが、開いてたので。'), ...S(NO, '危ないぞ。'), ...S(TG, 'ぬい目の上に、いれば平気です。', 'ぬった人を、信じて下さい。', '……ぼくがぬった所は、\nあっちです。行かないで下さい。'), ['flag', K.tsugi], ['sync'], ...shopT()]);

// ───── 9-6 灯食い・9-7 ─────
const [BX, BY] = c(SL[2].bossStart), [GX, GY] = c(SL[2].boss), tomo = (i, x, y, o) => act(`hi${i}`, 'c18x_glow', x, y, 'down', { shadow: false, live: 'light', ...o });
const LAMP = [[-3.4, 0.6], [-2.2, 0.4], [2.2, 0.4], [3.4, 0.6], [-2.8, 2], [-1.8, 1.9], [1.8, 1.9], [2.8, 2]]; // 羽の 模様（2つずつ 並んだ 灯）
const HID = LAMP.map((_, i) => `hi${i}`), moth = (x, y, v = '') => act('ga', mon18b(C18C_BATTLE.hikui, `${v}@124`, 'c18x_ga'), x, y, 'down', { shadow: false });
const seeMoth = (d = 1.6) => lookAll(GX, GY + d, [...folk([BX - 2, BY + 0.7], [BX + 2, BY + 0.8]), [GX - 3.4, GY - 0.4, 2.6], [GX + 3.4, GY]], 'talk'); // 道連れと 灯食いを いっしょに
const s3 = (more) => [fadeOut, ['guestHide', true], ['teleport', W.s3, BX, BY + 0.6, 'up'], sp(BX - 2, BY + 0.7, 'up'), no(BX + 2, BY + 0.8, 'up'), ...more, fadeIn];
const mothComes = () => [
  ...s3([['bgm', null], ...LAMP.map(([a, b], i) => tomo(i, GX + a, GY + b)), seeMoth()]), hush(2400), mv('hi3', GX + 3.9, GY - 0.1, 0.6), hush(900), ...S(SP, '……あの窓、歩いてる。'), ...LAMP.map(([a, b], i) => ['move', `hi${i}`, [[GX + a * 1.05, GY + b - 1.4]], { speed: 0.7, nowait: true, lift: 1 }]), sfx('c18a_flap'), hush(1600), moth(GX, GY - 0.4), sfx('c18a_flap'), hush(2600), ...gone(...HID), mv('ga', GX, GY + 0.3, 0.7, { keepDir: true }), sfx('c15b_rustle'), hush(1100), pic(), sfx('c18a_exhale'), hush(700), ...S(FK.ko, 'あれ。'), hush(700), ...S(NO, '灯を、食ってる。'), seeMoth(2.4), hush(1500), ...S(NO, '……これが、いいらしい。'),
];
const mothScene = () => [
  ...mothComes(), ask([...fight18b(C18C_BATTLE.hikui), ['flag', K.won1], ['sync'], ...mothEnd()], [fadeOut, ...gone('ga', ...HID, 'sp', 'no'), ['look'], ['bgm', 'resume'], ['teleport', W.s3, SL[2].bossTrig.x + SL[2].bossTrig.w / 2, SL[2].bossTrig.y + 3.5, 'down'], fadeIn]),
];
const mothEnd = () => [
  ...s3([['bgm', null], moth(GX, GY), ...LAMP.map(([a, b], i) => tomo(i, GX + a, GY + b - 1)), seeMoth(1.4)]), sfx('c18a_exhale'), hush(900), mv('ga', GX, GY + 1, 0.6, { keepDir: true }), cloth, hush(900), ...LAMP.flatMap(([a, b], i) => [['move', `hi${i}`, [[GX + a, GY + b + 1.8]], { speed: 1.6, nowait: true }], sfx('sparkle'), hush(420), ...gone(`hi${i}`)]), hush(900), ...S(FK.ko, 'あ、ついた。'), act('ga', 'c18x_shiroga', GX, GY + 1, 'down', { shadow: false }), hush(2200), ...gone('ga'), hush(1600), ...S(SP, 'おなか、すいてたのかな。'), ...S(NO, 'さあな。'), hush(700), ['look', GX, GY - 4], ...goo(700), sfx('rumble'), hush(1500), ...mark(C.moth), ...gone('sp', 'no', ...HID), ['look'], ['bgm', 'resume'], obj(),
];
const mothEvent = (x) => { const f = x.flag; return !f(K.up) || f(C.moth) ? [] : f(K.won1) ? mothEnd() : mothScene(); };

// ───── 10 ほころび ─────
const [AX, AY] = c(TT.haruka), [OX, OY] = c(TT.towa), [ZX, ZY] = c(TT.start), [QX, QY] = c(TT.tear), TOPN = ['c18c_haruka_p', 'c18c_towa_p'];
const top = (more, dir = 'up') => [fadeOut, ['guestHide', true], ['teleport', W.top, ZX, ZY, dir], quiet(), ...hideN(TOPN), sp(ZX - 1.8, ZY + 0.4, 'up'), no(ZX + 1.8, ZY + 0.5, 'up'), ...more, fadeIn];
const seeHk = () => lookAll(AX, AY + 1, folk([AX, AY], [ZX - 1.8, ZY + 0.4], [ZX + 1.8, ZY + 0.5], [OX, OY]), 'talk');
const maw = (o) => act('ho', mon18b(C18C_BATTLE.hokorobi, '@124', 'c18x_sakeme'), QX, QY - 0.6, 'down', { shadow: false, ...o });
const handsScene = () => [
  ...top([['bgm', null], hk('_crouch', AX, AY, 'up'), seeHk()]), sfx('c18a_flap'), hush(700), sfx('c18a_flap'), hush(2000), ...S(SP, 'ハルカ！'), ...S(HN, '来るな！'), gust, ['shake'], mv('hk', AX, AY - 0.3, 6, { keepDir: true, lift: 0.9 }), hush(500), mv('hk', AX, AY, 6, { keepDir: true, lift: 0 }), sfx('hit'), hush(900), ...S(HN, '……放したら、町に落ちる。'), ...S(NO, 'いつからだ。'), ...S(HN, '知らない。明るかった。'),
  // 遠くの 頂（影だけ）
  ['look', QX + 7, 3], act('fu', 'c18x_fuukage', QX + 7, 3, 'down', { shadow: false }), hush(3000), act('fu', 'c18x_fuukage2', QX + 7, 3, 'down', { shadow: false }), ['face', 'sp', 'right'], hush(1300), ['look', ZX, ZY + 1.6], ['face', 'sp', 'down'], ...gone('fu'),
  // トワが 上がって 来る
  tap, tw('', ZX, ZY + 6, 'up'), hush(300), ['look', ZX, ZY + 3], mv('towa', OX, ZY + 1.4, 2.6), lookAll(AX, AY + 1.4, folk([AX, AY], [OX, OY], [ZX - 1.8, ZY + 0.4], [ZX + 1.8, ZY + 0.5], [ZX, ZY + 1]), 'talk'), mv('towa', OX, OY + 0.4, 2.6), ['face', 'towa', 'right'], hush(1500), tw('_hiza', OX, OY, 'right'), rustle, hush(1700), ...S(TW, '押さえていてください。', 'ぬいます。'), tw('_ho', OX, OY, 'right'), nui, hush(520), nui, hush(900), sfx('c18a_inhale'), hush(900), maw(), ['look', QX, QY + 1], sfx('c18a_exhale'), ['shake'], hush(2600), ...mark(K.hand),
];
const waitScene = () => [...top([['bgm', null], maw(), hk('_crouch', AX, AY, 'up'), tw('_ho', OX, OY, 'right'), ['look', QX, QY + 2]]), ...needle(1), hush(500)]; // もどって 来た 時も、同じ 形で 待って いる
const OUTT = [QUIET, 'ho', 'fu', 'hk', 'towa', 'sp', 'no'];
const fight = (tried) => [...gone(QUIET), ask([...(tried ? S(HN, '……まだ、放してない。') : []), ['flag', K.try2], ['sync'], ...fight18b(C18C_BATTLE.hokorobi), ...mark(C.tear), ...endScene()], [fadeOut, ...gone(...OUTT), ...hideN(TOPN, true), ['look'], ['bgm', 'resume'], ['teleport', W.top, ZX, TT.line.y + 4.5, 'down'], fadeIn])]; // 選ぶ 間は、ボタンを 出す
const tearEvent = (x) => { const f = x.flag; return !f(C.moth) || f(C.act3) ? [] : f(C.tear) ? borrowScene() : [...(f(K.hand) ? waitScene() : handsScene()), ...fight(f(K.try2))]; };
// 10-4
const endScene = () => [...top([['bgm', null], maw(), hk('_crouch', AX, AY, 'up'), tw('_ho', OX, OY, 'right'), ['look', QX, QY + 1.6]]), ...needle(1), sfx('c18a_inhale'), hush(700), ...gone('ho'), rustle, hush(700), tap, hush(300), gust, hush(900), cloth, hush(4000), ...borrowScene()];

// ───── 11 一本、お借りします ─────
const light = () => [toTime('dawn'), call((run) => [run.owner === run.init ? NOW : DAY])];
const [EX, EY] = [ZX, ZY + 6.4];
const MADO = [AX - 2.2, AY + 2.1], SEE12 = lookAll(AX - 0.4, AY + 2.2, folk([AX - 1, AY + 1.4], MADO, [ZX - 1.8, ZY + 0.4], [ZX + 1.8, ZY + 0.5]), 'talk'); // 手紙を 渡す 人は トワの 左（重ならない）。トワと 家族・ノクトが、せりふの 窓の 上に みんな 入る
const borrowScene = () => [
  ...top([['bgm', null], ...light(), hk('_crouch', AX, AY, 'up'), tw('', OX, OY, 'right'), seeHk()]), hush(2300), ...S(TW, 'もう、いいですよ。'), hush(1500), mv('towa', AX - 1, AY + 0.3, 1), ['face', 'towa', 'right'], ...[0, 1, 2, 3, 4].flatMap(() => [rustle, hush(520)]), hk('_sit', AX, AY + 0.6, 'down'), hush(700), ...S(NO, '……閉じたな。'), ...S(TW, 'はい。閉じました。'), hush(1200), ['face', 'no', 'down'], hush(1500),
  pic('cut_c_hari'), hush(6000), ...S(TW, 'よく、手入れしてある。'), pic(), ['face', 'no', 'up'], ...S(NO, '……借り物だ。'), ...S(TW, 'そうですか。'), hush(2600), rustle, hush(1900), sfx('c15c_tap'), pic(), hush(500), ...S(TW, '一本、お借りします。'), hush(2000), ...S(TW, '……借りた物は、返さないと、\nいけませんから。'), ...S(SP, 'あのね、その針、'), ['face', 'towa', 'down'], hush(1900), ['face', 'sp', 'right'], hush(3000), ['face', 'sp', 'up'], ...S(SP, '……ううん。いい針だね。'), ...S(TW, 'ええ。'),
  // 11-2 手
  hush(500), ['face', 'towa', 'right'], cloth, hush(500), rustle, hush(900), ...S(TW, '痛いですか。'), ...S(HN, '見てない。'), ...S(TW, '見なくて、いいです。'), rustle, hush(900), rustle, hush(900), ...S(HN, '……わたしが、びんを、'), ...S(TW, 'ゆび。まげて。'), hush(1700), ...S(TW, '動きますね。'), hush(2000), ['bgm', M.towa, { phase: 3 }],
  // 11-3 のぼって 来た 人
  ['look', EX, EY - 1], man('mado', EX + 0.5, EY + 0.8, 'up'), set('_hidari', EX - 0.4, EY + 0.6, 'right'), ...[0, 1, 2].flatMap((i) => [tap, hush(700), ['move', 'mado', [[EX + 0.5, EY + 0.4 - i * 0.7]], { speed: 0.8, nowait: true }], ['move', 'seto', [[EX - 0.5, EY + 0.3 - i * 0.7]], { speed: 0.8, nowait: true }], hush(700)]), ...S(SE, 'お止め、したのですが。'), ...S(MD, '一度も、止めた事ないくせに。'), hush(1300), tw('', AX - 1, AY + 1.4, 'down'), SEE12, mv('mado', ...MADO, 1.4), man('mado', ...MADO, 'right', '_sit'), mv('seto', AX + 2.6, AY + 4.2, 1.6), ['face', 'seto', 'left'], hush(900), ...S(MD, 'おかみ。', 'これ、読んで。'), rustle, hush(900), ['bgm', null], hush(900), ...lastScene(),
];

// ───── 12 一針 ─────
const lastScene = () => [
  tw('_tegami_yomu', AX - 1, AY + 1.4, 'left'), SEE12, rustle, hush(7000), set('', AX + 2.6, AY + 4.2, 'down'), ['look', AX + 1.4, AY + 3.4], hush(2000), SEE12, ...S(TW, '……着いたの。'), hush(3000), tw('', AX - 1, AY + 1.4, 'down'), rustle, hush(900), rustle, hush(1100), tw('_ho', AX - 1, AY + 1.4, 'right'), cloth, hush(1700),
  // 手もと。せりふも 曲も ない
  pic('cut_c_massugu'), hush(500), ...Array.from({ length: 8 }, () => [nui, hush(1200)]).flat(), hush(400), pic(), sp(AX + 0.9, AY + 2, 'left'), SEE12, hush(2000), pic('cut_c_massugu', { from: 10 }), hush(4000), hush(3000), pic('cut_c_hodoku'), ...Array.from({ length: 5 }, () => [hush(1500), rustle]).flat(), hush(1500), pic(), hush(400),
  ...S(TW, 'おかしいですね。'), hush(3000), nui, hush(900), nui, hush(1700), tw('_tomete', AX - 1, AY + 1.4, 'right'), hush(1300), ...S(TW, '何人です。'), hush(2200), ['face', 'hk', 'left'], hush(1900), ['face', 'seto', 'left'], hush(1900), ...S(TW, '先生の所ですね。'), rustle, hush(1100), tw('_hiza', AX - 1, AY + 1.4, 'down'), hush(3000), tw('', AX - 1, AY + 1.4, 'down'), hush(700), ...S(TW, '行って来ます。'), mv('towa', AX - 2.4, AY + 0.9, 1.2), ['move', 'towa', [[AX - 3.4, AY + 1.6], [AX - 3.4, EY], [EX, EY + 1]], { speed: 1.2, nowait: true }], hush(2600), ['face', 'sp', 'down'], hush(2400), ...gone('towa'), pic('cut_c_ana'), hush(1500), cloth, hush(5000), pic('dark'), hush(2000),
  ['bgm', C18A_TRACKS.title], hush(900), pic('title', { lines: ['第1章', '帰らずの嵐'] }), hush(3400), pic('title', { lines: ['第3幕　帆の下の町', 'おわり'] }), hush(3400), ...mark(C.act3),
  pic('dark'), fadeOut, toTime('noon'), ...gone(QUIET, 'hk', 'mado', 'seto', 'sp', 'no', 'towa', 'ho'), ...hideN(TOPN, true), ['teleport', W.town, TN.ladderOut.x + 0.5, TN.ladderOut.y + 0.8, 'down'], NOW, ['look'], ['bgm', 'resume'], pic(), fadeIn, obj(),
];

export const topScripts18c = (on) => ({
  c18c_up_event: Object.assign(on((x) => (x.flag(K.kane) && !x.flag(K.up) ? upScene() : [])), { late: upScene }), c18c_hill_event: on((x) => (x.flag(K.up) && !x.flag(K.hill) ? hillScene() : [])),
  c18c_n1: on(nameLine(K.n1, [...N('帆に、名前がある。\n「春風」。'), ...S(NO, '浜の、帆柱と同じ名だ。')])), c18c_n2: on(nameLine(K.n2, N('「大漁」。'))), c18c_n3: on(nameLine(K.n3, [...N('「二代目大漁」。'), pic('cut_c_oka'), hush(6200), pic(), hush(700), ...S(SP, '帆は、こっちに来てたんだね。')])), c18c_n4: on(nameLine(K.n4, N('どの帆にも、名前がある。\n一枚の空に、ぬってある。'))),
  c18c_tsugi: on(tsugi), c18c_moth_event: Object.assign(on(mothEvent), { late: () => [...mothComes(), ...mothEnd()] }), c18c_tear_event: Object.assign(on(tearEvent), { late: () => [...handsScene(), ...endScene()] }),
});
export const TOP18C_STORY = ['c18c_up_event', 'c18c_hill_event', 'c18c_moth_event', 'c18c_tear_event'];
export const TOP18C_TARGETS = {
  [OB.up]: [at(W.s3, { x: SL[2].bossStart.x, y: SL[2].bossTrig.y })], [OB.moth]: [{ map: W.top, x: TT.start.x, y: TT.line.y, unless: C.tear }, { map: W.top, x: TT.start.x, y: TT.start.y }], [OB.act3]: [{ map: W.town, npc: 'c18c_seto_a' }],
};
export const TOP18C_TALK = {
  [OB.up]: T4('巻き上げ機で、道が変わる。', 'はずむぞ、この帆！', 'ぬい目の上を、行きましょう。', 'ぬい目、同じ手だよね。'), [OB.moth]: T4('頂上は、すぐ上だ。', 'ごうごう言ってるな。', '町が、ゆれています。', 'ハルカ、いるよ。上。'),
  [OB.act3]: T4('おかみは、びんの山だ。', '飯は、出るらしいぞ。', 'お椀が、一つ多いですね。', 'あの一針、見てた？'),
};

