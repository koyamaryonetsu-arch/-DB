// 第6部 第2章 第2幕の 台本 4（物語の 係）: 8 きざみの 柱・9 四つの 息 → 題・夜の 声 ※ ネタバレ注意（docs/part6/serifu-c19b.txt）
//   二つの 島を 通すと、次の 一歩で 始まる: 根の 海（舟の 上）・船着き場・町（ルーラで もどった 人は 9-1 を 短く）。9-1（K.iki）→ 9-2 町 → 9-3 来たか → 9-4 帆 → 9-5 二度 → 9-6 四十一 → 題（C.act2）
//   ★ 二人の 手の まめ・灯の 板の こげは、だれにも 言わせない。セトの 顔は 見せない（家族の 後ろから）
import { quiet } from './story-c18c-kit.js';
import { C18A_TRACKS } from '../maps/c18a-flags.js';
import { P19 } from '../maps/c19a-looks.js';
import { CAFE19 } from '../maps/c19a-people.js';
import { C19_CHAPTER_TITLE } from '../maps/c19a-flags.js';
import { C19B_ACT_TITLE } from '../maps/c19b-flags.js';
import { FAR18 } from '../maps/c18b-names.js';
import { GATE19, MADOB19, WASH19 } from '../maps/c19b-people.js';
import { C19B_OBJ as OB } from './c19b-objective.js';
import { S, N, NO, HN, KG, SE, TW, FK, C, K, K1, W, W1, W3, M, M1, M4, P, P1, TJ, PB, mark, hush, sfx, act, mv, gone, call, obj, DAY, NOW, NIGHT, sp, no, hk, man, set, tw, ku, pic, voice, c, fadeOut, fadeIn, lookAll, folk, rustle, tap, cloth, T4, at, saveNow, shotB, snd, sndB, thing19, hideN, stageB, leaveB, light, owari } from './story-c19b-kit.js';

export const C19B_TITLE = { chapter: `第2章　${C19_CHAPTER_TITLE}`, act: `第2幕　${C19B_ACT_TITLE}` };

// ───── 8 きざみの 柱 ─────  四つ 見た 人だけ、紙に（見た 順。セーブの 印の じゅん番 ＝ 見た 順）
export const HASHIRA19 = { [K1.pt]: 311, [K1.pa]: 406, [K.po]: 198, [K.pk]: 95 };
export const seenOrder = (flags, now) => [...Object.keys(flags || {}).filter((k) => flags[k] && HASHIRA19[k] && k !== now), now].map((k) => HASHIRA19[k]);
const hashira = (map, p, key, text) => (x) => {
  if (x.flag(key)) return N(text); const [HX, HY] = [p.x + 0.5, p.y + 0.9], [MX, MY] = [HX + 0.4, HY + 1.5], n = HASHIRA19[key], l = seenOrder(x.c?.flags, key), hks = map === W.o1 ? ['haruka_o1'] : ['haruka_k2'];
  const look = lookAll(MX + 0.4, MY - 0.7, folk([HX, HY], [MX, MY], [MX - 1.4, MY + 0.3], [MX + 1.5, MY + 0.2]), 'talk');
  if (x.flag(C.act2)) return [...shotB('kizami', 4000, { n }), pic(), ...N(l.length > 1 ? '前に見た物と、同じ深さだ。' : text), ...mark(key)];
  return [
    ...stageB(map, MX, MY, 'up', [sp(MX - 1.4, MY + 0.3, 'up'), no(MX + 1.5, MY + 0.2, 'up'), hk('', MX + 3, MY + 0.5, 'left'), look], hks), hush(900), ...shotB('kizami', 4000, { n }), pic(), ...N(text), hush(500),
    ...(key === K.po && !x.flag(C.oto) ? [mv('hk', HX + 0.9, HY + 0.35, 1.3), ['face', 'hk', 'left'], hush(900), ...[0, 1, 2, 3].flatMap(() => [tap, hush(620)]), sfx('c18a_cloth'), hush(4000)] : []),
    ...(l.length === 2 || l.length === 3 ? [mv('hk', HX + 0.8, HY + 0.35, 1.3), ['face', 'hk', 'left'], hush(1500), rustle, hush(2600)] : []),
    ...(l.length === 4 ? [mv('hk', HX + 1.1, HY + 1, 1.3), ['face', 'hk', 'down'], rustle, hush(700), hk('_kaku', HX + 1.1, HY + 1, 'down'), ...[0, 1, 2, 3].flatMap(() => [rustle, hush(520)]), ...shotB('kami', 5000, { n: l }), pic(), hk('', HX + 1.1, HY + 1, 'down'), rustle, hush(3000)] : []),
    fadeOut, ...mark(key), ...leaveB(['sp', 'no', 'hk'], hks), fadeIn,
  ];
};

// ───── 9-1 会う ─────
const au = (sea) => [
  ['bgm', null], quiet(), snd('gi'), hush(900), ...(sea ? shotB('yonhon', 18000) : shotB('yonhon', 10000)), snd('gi'), pic(), hush(sea ? 2000 : 700), pic('cut_f_yadorigi'), hush(900), sndB('ki'), hush(6100), pic(), ['bgm', M.iki], hush(4000), ...(sea ? [cloth, hush(1500)] : []), ...S(HN, '……こいで。'), ...mark(K.iki), saveNow,
];
// ───── 9-2 町 ─────
const machi = () => [...shotB('soto', 1500, { at: 'dote' }), sfx('c18d_nabiku'), hush(3500), ...shotB('soto', 1200, { at: 'minato' }), rustle, hush(300), rustle, hush(3500), ...shotB('soto', 5000, { at: 'hamil' })];
// ───── 9-3 来たか ─────
const D = P1[W1.dock], [KX, KY] = [c(D.kuga, 0.5, 0.84)[0] + 1.6, c(D.kuga, 0.5, 0.84)[1] + 1.2], [BX, BY] = [13, 14.5], DH = ['c19a_haruka_d', 'c19a_kuga', 'c19a_fune', 'c19a_nagah', 'c19b_haruka_d'];
const kitaka = () => [
  fadeOut, ['guestHide', true], ['teleport', W1.dock, BX, BY - 1.6, 'up'], ...hideN(DH), ku('_tsuna', KX, KY, 'right'), thing19('fune', P19.boat('up'), BX, BY + 0.9), no(BX + 2.2, BY - 1.1, 'left'), sp(BX + 3.4, BY - 0.8, 'up'), hk('', BX, BY + 0.7, 'up'), lookAll(BX - 0.8, BY - 1.6, folk([KX, KY], [BX, BY - 1.6], [BX, BY + 0.7], [BX + 2.2, BY - 1.1]), 'talk'), pic(), fadeIn, hush(700), snd('gi'), hush(1500), ...S(KG, '来たか。'), ['face', 'hk', 'left'], hush(900), ['move', 'hk', [[BX - 0.9, BY - 0.4]], { speed: 1.3 }], ['face', 'hk', 'left'], hush(1600), ...S(KG, '……上を、見て来い。'), hush(1100),
];
// ───── 9-4 帆 ─────
const [AX, AY] = c(WASH19, 0.5, 0.84), [OX, OY] = c(MADOB19, 0.5, 0.84), TOWNN = ['c18c_arai_n', 'c18c_nuno_n', 'c18c_hatsuse_n', 'c18c_homori_n', 'c18c_ko_n'];
const ho = () => [
  fadeOut, ...gone('kuga', 'fune', 'hk', 'sp', 'no'), ...hideN(DH, true), ['guestHide', true], ['teleport', W3.town, AX + 5, AY + 0.8, 'up'], DAY, ['bgm', null], ...hideN(TOWNN), man('arai', AX, AY, 'down'), man('nuno', AX + 3.6, AY - 0.2, 'up'), man('ko', AX + 1.9, AY + 0.6, 'up'), sp(AX + 7.2, AY + 0.9, 'up'), no(AX + 2, AY + 1.7, 'up'), hk('', AX + 8.5, AY + 0.6, 'up'), sfx('c18d_ho'), ...shotB('ho', 10000), pic(), lookAll(AX + 2.4, AY + 0.6, folk([AX, AY], [AX + 1.9, AY + 0.6], [AX + 5, AY + 0.8]), 'talk'), fadeIn, hush(500), sfx('c18d_nabiku'), hush(500), mv('arai', AX - 0.2, AY + 0.5, 3), rustle, hush(420), mv('arai', AX + 0.9, AY + 0.5, 3), rustle, hush(420), mv('arai', AX - 0.4, AY + 0.4, 3), cloth, hush(1300), ['face', 'arai', 'up'], ...S(FK.ko, 'あれ、何。青いの。'), hush(3000), ...S(FK.ko, 'ねえ。これ、風？'), hush(900),
  man('homori', OX, OY, 'up'), ['look', OX + 0.6, OY - 0.4], hush(1300), sfx('c18d_to'), hush(900), tap, hush(1500), tap, hush(3000),
];
// ───── 9-5 二度 ─────
const [GX, GY] = c(GATE19.seto, 0.5, 0.84), [LX, LY] = c(GATE19.hi, 0.5, 0.84), GATEN = ['c19b_seto_g', 'c19b_seto_h', 'c19b_hi', 'c19b_abura', 'c19b_ita', 'c18d_seto_t', 'c18c_seto_up'];
const nido = () => [
  fadeOut, ...gone('arai', 'nuno', 'ko', 'homori', 'sp', 'no', 'hk'), ...hideN(TOWNN, true), ['guestHide', true], ['teleport', W3.town, GX - 3, GY - 0.9, 'right'], ...light('dusk'), ['night', 'dusk'], ...hideN(GATEN), thing19('hi', PB.akari, LX, LY), thing19('ab', PB.abura, LX + 1, LY + 0.02), set('_kakou', GX, GY, 'right'), sp(GX - 5.2, GY - 0.1, 'right'), no(GX - 6.2, GY - 0.7, 'right'), hk('', GX - 1.3, GY - 1.2, 'right'),
  pic('cut_f_hikie'), hush(1200), sfx('c18c_kaze'), hush(800), sndB('kieru'), hush(4000), sndB('tsuku'), hush(2000), sndB('kieru'), hush(3000), sndB('tsuku'), hush(3000), pic(), lookAll(GX - 1.2, GY - 0.3, folk([GX, GY], [LX, LY], [GX - 3, GY - 0.9], [GX - 1.3, GY - 1.2], [GX - 5.2, GY - 0.1]), 'talk'), fadeIn, hush(1300), mv('hk', GX - 0.9, GY - 0.7, 1.3), ['face', 'hk', 'right'], tap, hush(500), tap, hush(1500), ...S(SE, '……お帰りなさいませ。'), hush(1700),
];
// ───── 9-6 四十一 → 題 ─────
const [EX, EY] = c(CAFE19.towa, 0.5, 0.84), TAKU = [EX - 1.1, EY + 0.1], CAFEN = ['c18c_mohei_n', 'c18c_nabe_n', 'c18c_kozue_t', 'c18c_hatome_n', 'c18c_sawara_t', 'c19a_towa_c', 'c19b_towa_c', 'c19b_towa_a', 'c19a_haruka_c', 'c19b_haruka_c', 'c18d_haruka_t', 'c18d_haruka_d'];
const shijuichi = () => [
  fadeOut, ...gone('hi', 'ab', 'seto', 'sp', 'no', 'hk'), ...hideN(GATEN, true), ['guestHide', true], ['teleport', W3.town, EX - 3.1, EY + 2.4, 'up'], ...hideN(CAFEN), tw('_sit', EX, EY, 'left'), thing19('tk', PB.taku, TAKU[0], TAKU[1] - 0.02), thing19('ya', PB.yunomi, TAKU[0], TAKU[1], { lift: 0.42 }), hk('', EX - 2.2, EY + 0.9, 'right'), sp(EX - 0.6, EY + 2.4, 'up'), no(EX - 4.9, EY + 2.5, 'up'), lookAll(EX - 1.3, EY + 0.7, folk([EX, EY], TAKU, [EX - 2.2, EY + 0.9], [EX - 3.1, EY + 2.4], [EX - 0.6, EY + 2.4]), 'talk'), fadeIn, hush(1900), ...S(TW, '何針で。'), hush(2000), ...S(HN, '……四十一。四つで。'), hush(700), ...Array.from({ length: 9 }, () => [tap, hush(330)]).flat(), hush(4000), ...S(TW, '見せなさい。'), hk('_harisasu', EX - 2.2, EY + 0.9, 'right'), cloth, hush(2600), hk('', EX - 2.2, EY + 0.9, 'right'), mv('hk', EX - 1.7, EY + 0.7, 1), hush(900), ...shotB('te', 10000), pic(), hush(500), tw('_cha', EX, EY, 'left'), ['move', 'ya', [[EX - 1.4, EY + 0.5, 0.5]], { speed: 0.8, keepDir: true }], tap, hush(1300), ...S(TW, '……冷まさない事。'), sfx('c18a_creak'), tw('_sit', EX, EY, 'left'), ['face', 'hk', 'up'], ['face', 'towa', 'up'], hush(4000),
  pic('dark'), ['bgm', C18A_TRACKS.title], hush(1700), pic('title', { lines: [C19B_TITLE.chapter, C19B_TITLE.act] }), hush(4600), pic('dark'), hush(1500), fadeOut,
  ...mark(C.act2), ...gone('towa', 'ya', 'tk', 'hk', 'sp', 'no'), ['guestHide', false], ...hideN(CAFEN, true), ['look'], NOW, ['bgm', 'resume'], pic(), saveNow, fadeIn, obj(),
];
const ikiEvent = (x) => { const f = x.flag; return !f(C.oto) || !f(C.kemuri) || f(C.act2) ? [] : [...(f(K.iki) ? [] : au(!x.here?.s || x.here.s.map === W1.sea)), ...machi(), ...kitaka(), ...ho(), ...nido(), ...shijuichi()]; };

// ───── 夜の 声 ─────  12分に 1度。通す 前の 音の 島では、名前が 結晶から 結晶へ 遠くまで 行く。返事は まだ しない（第3幕より 先で）
const heard = new WeakMap(), seen = new WeakMap(), once = (x, k) => { const m = x.c; if (!m) return false; const s = seen.get(m) || seen.set(m, new Set()).get(m); return !s.has(k) && !!s.add(k); };
const night = (x) => {
  const s = x.here?.s, now = x.here?.world?.now?.() ?? 0, map = s?.map; if (!x.c || (heard.has(x.c) && now - heard.get(x.c) < 720000)) return []; heard.set(x.c, now);
  const nm = x.c.name, name = [sfx('c18a_call'), voice(`……${nm}。`, { delay: 1500 })], far = [voice('ハルカさん。', { name: FAR18, delay: 6500 }), voice('茶わんは、そろえておきます。', { name: FAR18, delay: 9200 })], X = s?.x ?? 0, Y = s?.y ?? 0;
  if ([W.o1, W.o2, W.o3].includes(map) && !x.flag(C.oto)) return [...name, hush(3400), owari(nm, X - 2.4, Y - 1.4), hush(700), owari(nm, X + 2.6, Y - 2.6), hush(700), owari(nm, X - 0.6, Y - 4), hush(700), owari(nm, X + 3.4, Y - 5.2), ...far];
  return [...name, ...([W.k1, W.k2, W.k3].includes(map) && once(x, 'ku') ? [hush(3600), ...S(TJ, 'お迎えですか。'), ...S(NO, 'いや。飯は、すんだかって\nとこだろう。'), ...S(TJ, 'では、すんだ、と。')] : far)];
};
export const owariScripts = (on) => ({ c19b_hashira_o: on(hashira(W.o1, P[W.o1].hashira, K.po, '百九十八。')), c19b_hashira_k: on(hashira(W.k2, P[W.k2].hashira, K.pk, '九十五。')), c19b_iki_event: Object.assign(on(ikiEvent), { late: () => [...machi(), ...kitaka(), ...ho(), ...nido(), ...shijuichi()] }), c19b_x_night: on(night) });
export const OWARI_STORY = ['c19b_iki_event'];
export const OWARI_TARGETS = { [OB.both]: [at(W1.sea, { x: P1[W1.sea].arrive.x, y: 24 })], [OB.act2]: [] };
export const OWARI_TALK = { [OB.both]: T4('舟で、島をはなれよう。', '二つとも、終わったな。', '海が、変わる気がします。', 'ハルカの手、見た？'), [OB.act2]: T4('青い線は、東のはしだ。', '洗濯物が、にげるんだと。', '窓を閉める家が、あります。', 'セトさん、ずっと灯の所。') };
void call; void act; void NIGHT; void M1; void M4;
