// 第6部 第2章 第1幕の 台本 4（物語の 係）: 6 帰り → 題・もやの 一言・夜の 声 ※ ネタバレ注意（docs/part6/serifu-c19a.txt）
//   二つの 島を 通すと、次の 一歩で 始まる: 根の 海（舟の 上）・船着き場・町（ルーラで もどった 人）。6-1 さざ波（K.nami）→ 6-2 外 → 6-3 来た → 6-4 三十二 → 題（C.act1）。切れたら、さざ波の 後（6-2）から
import { P19 } from '../maps/c19a-looks.js';
import { CAFE19 } from '../maps/c19a-people.js';
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import { C19A_OBJ as OB } from './c19a-objective.js';
import { C19A_ACT_TITLE, C19_CHAPTER_TITLE } from '../maps/c19a-flags.js';
import { FAR18 } from '../maps/c18b-names.js';
import { S, N, SP, NO, HN, KG, MH, TW, C, K, W, W3, M, M4, P, mark, hush, sfx, mv, gone, call, obj, DAY, NOW, sp, no, hk, man, set, tw, ku, prop, pic, voice, c, fadeOut, fadeIn, lookAll, folk, rustle, tap, cloth, T4, at, saveNow, shot19, snd, thing19, leave19, hideN, tu, hb, TU } from './story-c19a-kit.js';

export const C19A_TITLE = { chapter: `第2章　${C19_CHAPTER_TITLE}`, act: `第1幕　${C19A_ACT_TITLE}` };
const D = P[W.dock], [KX, KY] = c(D.kuga, 0.5, 0.84), DH = ['haruka_d', 'kuga', 'fune', 'naga', 'nagah'];
// ───── 6-1 さざ波 ─────
const nami = () => [
  ['bgm', M.sea, { level: 0.25 }], ...shot19('nami', 15000), snd('gi'), hush(3000), pic(), hush(500), ...S(SP, 'ゆれた。'), ...S(NO, '船だからな。'), ...shot19('nami_te', 4500), pic(), ...mark(K.nami),
];
// ───── 6-2 外 ─────  一言ずつ
const soto = () => [['bgm', null], ...shot19('soto_hata', 6500), ...shot19('soto_hamil', 5500), ...S('村長ナディム', '……だれか、洗濯物を、\n入れなさい。'), ...shot19('soto_kare', 5500), ...S('畑の水番カブタ', '……まいてないぞ、おれ。')];
// ───── 6-3 来た ─────
const [BX, BY] = [13, 14.5], kita = () => [
  fadeOut, ['guestHide', true], ['teleport', W.dock, BX, BY - 1.6, 'up'], ...hideN(DH.map((k) => `c19a_${k}`)), ku('_sit', KX, KY, 'right'), thing19('na', P19.nagahana, KX + 0.5, KY + 0.05, { lift: 0.45 }), thing19('fune', P19.boat('up'), BX, BY + 0.9), no(BX - 2.2, BY - 1.2, 'left'), sp(BX + 2.2, BY - 1, 'up'), hk('', BX, BY + 0.7, 'up'), lookAll(BX - 1, BY - 2, folk([KX, KY], [BX, BY - 1.6], [BX - 2.2, BY - 1.2], [BX + 2.2, BY - 1]), 'talk'), pic(), fadeIn, hush(2300), ...S(KG, 'けが人は。'), ...S(NO, 'なし。'), prop('ts', 'tsutsumi', BX - 2.7, BY - 1.3), rustle, hush(1500), ...S(KG, '持ってろ。あと、二つ、ある。'), ...gone('ts'), ['move', 'hk', [[BX - 0.9, BY - 2.3], [KX + 1.7, KY + 0.8], [KX + 1.5, KY - 1.2]], { speed: 1.3 }], hush(700), ['face', 'hk', 'up'], hush(1700), ...S(HN, '……来た。'), hush(900), ...S(KG, 'ああ。'), hush(1500),
];
// ───── 6-4 三十二 ─────  町の 食堂の 前の 卓
const [EX, EY] = c(CAFE19.towa, 0.5, 0.84), TAKU = [EX - 1.1, EY + 0.1], TWN = ['c18c_mohei_n', 'c18c_nabe_n', 'c18c_kozue_t', 'c18c_hatome_n', 'c18c_sawara_t', 'c19a_towa_c', 'c19a_haruka_c', 'c18d_haruka_t', 'c18d_haruka_d'];
const seeE = lookAll(EX - 1.4, EY + 0.6, folk([EX, EY], TAKU, [EX - 2.4, EY + 1.2], [EX - 3.1, EY + 2.4], [EX - 0.4, EY - 1.8]), 'talk');
const shokudo = () => [
  fadeOut, ...gone('kuga', 'na', 'fune', 'hk', 'sp', 'no', 'ts'), ...hideN(DH.map((k) => `c19a_${k}`), true), ['guestHide', true], ['teleport', W3.town, EX - 3.1, EY + 2.4, 'up'], DAY, ['bgm', M4.top, { level: 0.35 }], ...hideN(TWN), man('mohei', EX - 0.4, EY - 1.8, 'down'), prop('yg', 'yuge', EX + 0.6, EY - 1.9), prop('nb', 'nabe', EX + 0.6, EY - 1.6), thing19('dn', P19.don, TAKU[0], TAKU[1], { lift: 0.3 }), tw('_sit', EX, EY, 'left'), hk('', EX - 2.4, EY + 1.2, 'right'), sp(EX - 0.7, EY + 2.5, 'up'), no(EX - 5.2, EY + 2.6, 'up'), seeE, fadeIn, hush(1700), rustle, hush(900), sfx('c18c_cha'), hush(1500), ['face', 'towa', 'down'], hush(4000), ...S(TW, '何針で。'), hush(1000), ...S(HN, '……三十二。'), ...S(TW, '多い。'), ['face', 'hk', 'down'], hush(3000), tap, hush(700), sfx('c18c_cha'), hush(1700), tap, hush(500), ...S(TW, '上出来です。'), hush(900), ['face', 'hk', 'left'], hk('_harisasu', EX - 2.4, EY + 1.2, 'left'), cloth, hush(3000), hk('', EX - 2.4, EY + 1.2, 'left'), ...S(MH, '……お代わり、いるかい。'), ...S(TW, 'いただきます。'), set('_hi', EX - 7.6, EY + 0.2, 'right'), ['look', EX - 4, EY + 0.4], hush(2600), ['move', 'seto', [[EX - 13, EY + 0.4]], { speed: 1.4, nowait: true }], tap, hush(480), tap, hush(480), tap, hush(480), seeE, ...shot19('shiwa', 4000),
  // 題
  pic('dark'), ['bgm', C18A_TRACKS.title], hush(1700), pic('title', { lines: [C19A_TITLE.chapter, C19A_TITLE.act] }), hush(4600), pic('dark'), hush(1500), fadeOut,
  ...mark(C.act1), ...gone('seto', 'towa', 'mohei', 'yg', 'nb', 'dn', 'hk', 'sp', 'no'), ['guestHide', false], ...hideN(TWN, true), ['look'], NOW, ['bgm', 'resume'], pic(), saveNow, fadeIn, obj(),
];
const kaeri = (x) => { const f = x.flag; return !f(C.tane) || !f(C.ame) || f(C.act1) ? [] : [...(f(K.nami) ? [] : nami()), ...soto(), ...kita(), ...shokudo()]; };

// ───── もや ─────  初めて もどされた 時の 一言
const moya = (x) => (x.flag(K.moya) ? [] : [...S(NO, '……こいだ分だけ、もどされてるな。'), ...mark(K.moya)]);

// ───── 夜の 声 ─────  12分に 1度。島では、はじめの 夜だけ その 人たちの 一言
const heard = new WeakMap(), seen = new WeakMap(), once = (x, k) => { const m = x.c; if (!m) return false; const s = seen.get(m) || seen.set(m, new Set()).get(m); return !s.has(k) && !!s.add(k); };
const night = (x) => {
  const w = x.here?.world, now = w?.now?.() ?? 0, map = x.here?.s?.map; if (!x.c || (heard.has(x.c) && now - heard.get(x.c) < 720000)) return []; heard.set(x.c, now);
  const name = [sfx('c18a_call'), voice(`……${x.c.name}。`, { delay: 1500 })], far = [voice('ハルカさん。', { name: FAR18, delay: 6500 }), voice('お茶も、ありますよ。', { name: FAR18, delay: 9200 })];
  if (map === W.sea) return [...name, ...far]; const island = [W.a1, W.a2, W.a3].includes(map) ? 'a' : 't';
  return [...name, ...(island === 'a' && map === W.a1 && once(x, 'na') ? [hush(3600), ...S(TU, 'だれか、呼んでるよ。'), ...S(NO, 'ああ。毎晩だ。'), ...S(TU, '返事、しないの。'), ...S(NO, '帰ったら、する。')] : far)];
};
export const kaeriScripts = (on) => ({ c19a_kaeri_event: Object.assign(on(kaeri), { late: () => [...soto(), ...kita(), ...shokudo()] }), c19a_moya_event: on(moya), c19a_x_night: on(night) });
export const KAERI_STORY = ['c19a_kaeri_event'];
export const KAERI_TARGETS = { [OB.both]: [at(W.sea, D.boat && P[W.sea].dock[0]), at(W3.town, { x: 26, y: 40 })], [OB.act1]: [] };
export const KAERI_TALK = { [OB.both]: T4('船着き場へ、帰ろう。', '腹、へったな。飯だ、飯。', '起きて、いらっしゃるかも。', '三日目だよ、今日。'), [OB.act1]: T4('島は、あと二つだ。', '今日は、もう、食って寝る。', 'もやは、うすくなりました。', '五はい目、見に行く？') };
void N; void mv; void call; void tu; void hb;
