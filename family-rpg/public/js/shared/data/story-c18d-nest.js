// 第6部 第1章 第4幕の 台本 4（物語の 係）: 6 からの 巣の 森・7 フウラの 巣 ※ ネタバレ注意（docs/part6/serifu-c18d.txt）
//   6-1（K.mori。1階に 入ると）→ 6-2 初めての 止まり木（K.perch）・二種類の 枝（K.two）→ 6-3 きしむ 枝（K.eda・当たった K.hit）→ 6-4 2階の 休み所（K.seat）→ 6-5・6-6 借り巣（C.kari）→ 7（C.nest）
//   ★ 7 は 字・案内・曲 なし。間（hush）は 早送りの 時も けずらない。だれの わけも 書かない
//   フウラ: 場面の 間は 地図の フウラを かくして 役者で。終わりに 同じ 所へ もどす（back）。6-2 だけは 本物が 歩いて 来る（枝が 下がるのも 本物）
import { FN } from '../maps/c18d-spots.js';
import { BRANCH18D, RAFT18D } from '../maps/c18d-rows.js';
import { C18D_BATTLE } from '../maps/c18d-flags.js';
import { C18D_OBJ as OB } from './c18d-objective.js';
import { mon18b, fight18b } from './story-c18b.js';
import { fallMs } from '../c18d-rules.js';
import { FALL18D } from '../c18d-rules.js';
import { S, N, SP, NO, HN, TW, C, K, W, M, mark, hush, sfx, mv, gone, call, obj, sp, no, hk, tw, fu, act, prop, shot, pic, c, fadeOut, fadeIn, free, ask, hideN, T4, at, lookAll, folk, rustle, tap, steps, crew, play18, saveNow } from './story-c18d-kit.js';

const [F1, F2, F3] = FN, FUN = { [W.n1]: 'c18d_fuura_1', [W.n2]: 'c18d_fuura_2', [W.n3]: 'c18d_fuura_3' };
const away = (map) => ['hideNpc', FUN[map]], back = (map, x, y, o = {}) => [play18((p, w, s) => p.set(w, s, map, x, y, o)), ['hideNpc', FUN[map], false]];
const crea = sfx('c18d_eda'), drop = sfx('c18d_su'), cry = sfx('c18a_fuura');

// ───── 6-1 星のような 巣 ─────
const [AX, AY] = c(F1.start), LOW = [20.5, 35.84], TWA = c(F1.towa), HKA = c(F1.haruka);
const moriScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W.n1, AX, AY, 'up'], away(W.n1), pic('dark'), fadeIn, ...shot('mori', 7000), hush(600), fadeOut, pic(), fu('_furi', AX + 1.2, AY - 6.4, 'left'), sp(AX - 1.4, AY - 0.9, 'up'), no(AX + 1.6, AY - 0.6, 'up'), hk('', AX + 3.2, AY - 1.4, 'up'), ['look', AX + 0.6, AY - 4], fadeIn, hush(2100),
  lookAll(AX, AY - 1.6, folk([AX - 1.4, AY - 0.9], [AX + 1.6, AY - 0.6], [AX, AY], [AX + 3.2, AY - 1.4], LOW), 'talk'), ...S(NO, '……全部、からだな。'), mv('sp', LOW[0], LOW[1] + 1.1, 1.8), ['face', 'sp', 'up'], hush(1500), ...S(SP, '掃除、してあるよ。'), mv('sp', LOW[0] + 1.5, LOW[1] + 0.7, 1.6), ['face', 'sp', 'left'],
  tw('', AX - 0.4, AY + 4, 'up'), mv('towa', AX - 2.8, AY + 0.6, 1.3), mv('towa', LOW[0] - 0.9, LOW[1] + 1, 1.2), ['face', 'towa', 'right'], rustle, hush(1900), ...S(TW, 'これは、去年の枝です。', 'こちらは、おととしの。'), rustle, hush(2200), ...S(TW, '傷んだ所を抜いて、毎年、\n足してあります。'), ['face', 'towa', 'up'], ['look', LOW[0] + 2, LOW[1] - 4], hush(1700), ['look', LOW[0] + 3, LOW[1] - 9], hush(1700),
  lookAll(AX, AY - 1.6, folk([LOW[0] - 0.9, LOW[1] + 1], [AX + 1.6, AY - 0.6], [AX, AY], [AX + 3.2, AY - 1.4]), 'talk'), ...S(TW, '……どれも、同じ手です。'), ['face', 'hk', 'left'], ...S(HN, '何千、あると思ってんの。', 'だれも、いないのに。……ひま人。'), ['face', 'towa', 'right'], ...S(TW, 'いいえ。ひまでは、できません。'), hush(2400), mv('hk', HKA[0] - 0.6, AY - 5, 2.2),
  fadeOut, ...mark(K.mori), ...gone('sp', 'no', 'hk', 'towa', 'fu'), ...back(W.n1, AX + 1.2, AY - 6.4), ['look'], fadeIn, obj(),
];

// ───── 6-2 フウラの 重さ ─────  yobu(番号) … 止まり木で 呼ぶ
const waitDown = (id) => ['call', async (run) => { const p = run.world.play18d; for (let i = 0; i < 24 && p && !run.aborted && !p.down(run.world, run.init, id); i++) await run.runSteps([hush(400), ['sync']]); }];
const weigh = () => crew(['sp', 'hk'], [...S(SP, '重いんだねえ。'), ...S(HN, 'そういう事、言わない。')]);
const callIt = (id, first) => { const b = BRANCH18D[id - 1]; return [play18((p, w, s) => p.call(w, s, id)), ['look', b.x + 1, b.y + 2.4], hush(500), waitDown(id), hush(900), ['look'], ...(first ? weigh() : [])]; };
const perchEvent = (x) => (x.flag(K.perch) || !x.flag(K.mori) ? [] : [...crew(['no'], [['look', 23.4, 30.4], hush(1900), ['look'], ...S(NO, '届かないな。')]), ['flag', K.perch], ['sync'], ...(x.flag(K.b1) ? [] : [free(['フウラを呼ぶ', 'ほかの道を探す'], [callIt(1, true), []], 1)])]);
const yobu = (id) => (x) => (x.here?.world?.play18d?.down(x.here.world, x.here.s, id) ? N('皮に、古いつめの跡。\n同じ所が、一番深い。') : !x.flag(K.mori) ? [] : [['choice', '', ['フウラを呼ぶ', 'やめておく'], [callIt(id, id === 1), []]]]);
const twoEvent = (x) => (x.flag(K.two) || !x.flag(K.mori) ? [] : [['look', 14, 18], hush(1700), ['look', 31, 18], hush(1700), ...crew(['hk', 'no'], [...S(HN, '皮が白いのは、すぐ、もどる。\n黒いのは、もう、もどらない。'), ...S(NO, 'よく知ってるな。'), hush(900), ...S(HN, '……二回、落ちて、覚えた。')]), ['flag', K.two]]);

// ───── 6-3 落ちる 巣 ─────  本物が きしみ始める 時に 合わせる
const NEAR0 = { x: 25, y: 11 }, till = (t) => call((run) => { const cyc = FALL18D.calm + FALL18D.warn + FALL18D.fall, d = (t - fallMs(NEAR0, run.world.now()) % cyc + cyc) % cyc; return [hush(Math.min(5200, d))]; });
const edaEvent = (x) => (x.flag(K.eda) || !x.flag(K.mori) ? [] : crew(['hk', 'no', 'sp'], [['look', NEAR0.x + 0.6, NEAR0.y + 2.6], till(FALL18D.calm), crea, hush(500), ...S(HN, '上！'), drop, ['shake'], hush(1500), ...S(HN, '古い枝は、先に鳴くから。\n聞いてれば、当たらない。'), ['flag', K.eda]], { dir: 'right', look: false }));
const hitEvent = (x) => (x.flag(K.hit) ? [] : [...crew(['no', 'sp'], [hush(700), ...S(NO, '……何も、言うな。'), ...S(SP, '似合ってるよ。')], { dir: 'down' }), ['flag', K.hit]]);
const raftEvent = (x) => (x.flag(K.raft) || !x.flag(K.mori) ? [] : [['look', RAFT18D.x + 1.5, RAFT18D.y + 1], crea, hush(1400), drop, hush(420), ['flag', K.raft], ['sync'], ['shake'], hush(1700), ['look']]);

// ───── 6-4 2階（休み所。しおり）─────
const [RX, RY] = [21.5, 38.7], HSIT = [18.5, 37.2], TWS = [21.6, 36.6];
const seatScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W.n2, RX, RY, 'up'], ...hideN(['c18d_towa_n2']), sp(RX + 1.8, RY - 0.3, 'left'), no(RX + 3.2, RY - 0.8, 'left'), hk('_sit', ...HSIT, 'down'), lookAll(20.6, 37.2, folk(HSIT, TWS, [RX, RY], [RX + 1.8, RY - 0.3]), 'talk'), fadeIn, hush(1500), tw('', RX + 1.6, RY + 4.4, 'up'), ['move', 'towa', [[RX + 3, RY + 1.4], [RX + 2.6, TWS[1]], TWS], { speed: 1 }], ['face', 'towa', 'left'], tw('_kabe', ...TWS, 'left'), hush(2200),
  ['face', 'hk', 'right'], ...S(HN, '……座れば。'), ...S(TW, '座ると、立つのに、時間が\nかかりますから。'), hush(2000), ['face', 'hk', 'left'], rustle, hush(900), rustle, hush(1500), ...S(HN, '……びん。', '何日か、持ってた。見せないで。'), ...S(TW, 'そう。'), hush(2000), ...S(TW, 'わたしは、四十年です。'), ['face', 'hk', 'right'], hush(2600), tw('', ...TWS, 'right'), ['move', 'towa', [[TWS[0] + 1.4, TWS[1] - 0.4]], { speed: 1.1 }], hush(420), tap, hush(300), ['move', 'towa', [[TWS[0] + 2.4, TWS[1] - 1.4], [TWS[0] + 2.4, TWS[1] - 4]], { speed: 0.8 }], hush(1900),
  fadeOut, ...mark(K.seat), ...gone('towa', 'hk', 'sp', 'no'), ...hideN(['c18d_towa_n2'], true), ['look'], saveNow, fadeIn,
];

// ───── 6-5 借り巣 ─────
const [KX, KY] = [F3.boss.x + 0.5, F3.boss.y + 0.4], [BX, BY] = [KX, KY + 5.2], SPK = [BX - 2.1, BY - 0.2], NOK = [BX + 2.1, BY + 0.3], HKK = [BX - 3.6, BY + 0.5], FUK = [BX + 4, BY - 1.2];
const ks = (v = '', size = 124, x = KX, y = KY - 0.2) => act('ks', mon18b(C18D_BATTLE.karisu, `${v}@${size}`, 'c18x_kuroi'), x, y, 'down', { shadow: false }), ksLook = lookAll(KX, KY + 2.4, [...folk(SPK, NOK, HKK, [BX, BY]), [KX - 2, KY, 6.4], [KX + 2, KY]], 'talk');
const kariStage = (more) => [fadeOut, ['guestHide', true], ['teleport', W.n3, BX, BY, 'up'], away(W.n3), sp(...SPK, 'up'), no(...NOK, 'up'), hk('', ...HKK, 'up'), fu('', ...FUK, 'left'), ...more, ksLook, fadeIn];
const kariComes = () => [...kariStage([['bgm', null]]), hush(1500), ['look', FUK[0] - 1, FUK[1]], hush(1900), ['look', KX, KY - 0.4], hush(1700), rustle, hush(700), ks('~fukai'), hush(2600), ksLook, ...S(SP, '……お家の人？'), ...S(HN, 'ちがう。いない間に、入ったやつ。'), ks(''), crea, hush(700), sfx('c18a_creak'), hush(1000), ...S(NO, '借りてる部屋の、使い方じゃないな。'), ...mark(K.try1)];
const leaveKari = [fadeOut, ...gone('ks', 'fu', 'sp', 'no', 'hk'), ...back(W.n3, F3.bossStart.x + 0.5, F3.bossTrig.y + 2), ['look'], ['bgm', 'resume'], ['teleport', W.n3, 21.5, F3.bossTrig.y + 4.4, 'down'], fadeIn];
const FALLEN = [[-1.6, 1.6], [1.2, 2], [-0.3, 2.6], [2.2, 1.2], [-2.4, 2.5]];
const kariEnd = () => [
  ...kariStage([['bgm', null], ks('')]), hush(1500), ...FALLEN.flatMap(([a, b], i) => [prop(`ed${i}`, 'edakuzu', KX + a, KY + b), sfx('c18a_creak'), i < 4 ? ks('', [96, 70, 48, 30][i], KX, KY + 0.8) : prop('ks', 'kuroi', KX, KY + 1.6), hush(i < 4 ? 620 : 1400)]), mv('ks', KX + 1.6, KY + 2.6, 1.1), hush(500), mv('ks', KX + 3.4, KY + 2.9, 1.4), hush(400), mv('ks', 28.5, 25.5, 1), prop('ks', 'kuroi', 28.5, 25.2, { lift: 0.25 }), hush(2000), ...S(NO, '借りるなら、その大きさにしておけ。'), rustle, hush(900), rustle, hush(1700),
  fadeOut, ...mark(C.kari), ...gone('ks', 'fu', 'sp', 'no', 'hk', ...FALLEN.map((_, i) => `ed${i}`)), ...back(W.n3, F3.bossStart.x + 0.5, F3.bossStart.y - 2), ['look'], ['bgm', 'resume'], fadeIn, obj(),
];
const kariEvent = (x) => { const f = x.flag; return !f(K.mori) || f(C.kari) ? [] : f(K.won1) ? kariEnd() : [...(f(K.try1) ? kariStage([['bgm', null], ks('')]) : kariComes()), ask([...fight18b(C18D_BATTLE.karisu), ['flag', K.won1], ['sync'], ...kariEnd()], leaveKari)]; };

// ───── 7 フウラの 巣 ─────  字なし・曲なし
const NX = F3.nest.x + 0.5, NY = F3.nest.y - 0.16, [SX, SY] = [NX, F3.nestStart.y + 0.4], LOOKN = lookAll(NX, NY + 3, [[NX - 3.4, NY, 3], [NX + 3.4, NY], [SX, SY, 1.9], [SX - 2.8, SY + 0.2], [SX + 2.8, SY + 1.5]], 'none'), SPN = [SX - 2.4, SY + 0.1], NON = [SX - 1.6, SY + 1.4], TWN = [SX + 2.3, SY + 0.4], HKN = [SX + 1.4, SY + 1.2];
const suScene = () => [
  ['bgm', M.nest, { phase: 2 }], hush(2000), ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.n3, SX, SY, 'up'], away(W.n3), ...hideN(['c18d_towa_n3', 'c18d_haruka_n3']), sp(...SPN, 'up'), no(...NON, 'up'), hk('', ...HKN, 'up'), tw('', ...TWN, 'up'), fu('', NX, NY + 5.4, 'up'), LOOKN, fadeIn, hush(5000),
  // 足を かける
  fu('_aruku', NX, NY + 5.4, 'up'), ['move', 'fu', [[NX, NY + 1.7]], { speed: 1.5, keepDir: true }], fu('', NX, NY + 1.7, 'up'), hush(700), crea, ['move', 'fu', [[NX, NY + 1.3]], { speed: 0.6, keepDir: true }], hush(900), ['move', 'fu', [[NX, NY + 1.9]], { speed: 0.8, keepDir: true }], hush(1300),
  // 体を 横に・羽を たたみ直す
  fu('', NX, NY + 1.9, 'left'), hush(700), ['move', 'fu', [[NX - 0.2, NY + 1.2]], { speed: 0.6, keepDir: true }], crea, hush(1000), ['move', 'fu', [[NX, NY + 1.9]], { speed: 0.9, keepDir: true }], hush(700), fu('_suwaru', NX, NY + 1.9, 'left'), rustle, hush(900), fu('', NX, NY + 1.9, 'left'), ['move', 'fu', [[NX - 0.1, NY + 1.1]], { speed: 0.6, keepDir: true }], crea, hush(1100), ['move', 'fu', [[NX, NY + 1.9]], { speed: 0.9, keepDir: true }], hush(900),
  // 大写し: 殻・黒い 枝・白い 枝 1本 → 首が のびて、少しだけ 回す
  ...shot('su', 7000), pic('cut_d_su', { from: 7 }), hush(1500), rustle, hush(1500), crea, hush(3000), fu('', NX, NY + 1.9, 'up'), lookAll(SX, SY - 0.6, folk(SPN, NON, [SX, SY], HKN, TWN), 'none'), pic(), hush(2200), ['face', 'towa', 'left'], hush(300), ['face', 'towa', 'up'], hush(1700), LOOKN, hush(300),
  // 鳴く … 何も ない … 上から
  fu('_naku', NX, NY + 1.9, 'up'), hush(900), cry, hush(6100), hush(9000), sfx('c18d_kaesu'), hush(5000), hush(4000),
  // 幹の 方へ。振り返らない
  fu('_aruku', NX, NY + 1.9, 'right'), ['look', NX + 4, NY + 4], ['move', 'fu', [[NX + 4, NY + 5], [NX + 8, NY + 4]], { speed: 3.4 }], rustle, ['move', 'fu', [[F3.north[0].x + 0.5, F3.north[0].y + 0.6]], { speed: 3.4 }], ...gone('fu'), hush(1500),
  LOOKN, ['face', 'hk', 'right'], ['move', 'hk', [[SX + 5, SY - 3]], { speed: 3.6, nowait: true }], hush(400), ['move', 'sp', [[SX + 3, SY - 2.4]], { speed: 3.4, nowait: true }], ['move', 'no', [[SX + 3, SY - 1.6]], { speed: 3.4, nowait: true }], ...steps(6, 380), hush(300), fadeOut, hush(2000),
  ...mark(C.nest), ...gone('sp', 'no', 'hk', 'towa', 'fu'), ...hideN(['c18d_towa_n3', 'c18d_haruka_n3'], true), ['hideNpc', FUN[W.n3], false], ['look'], ['teleport', W.n3, F3.back.x + 0.5, F3.back.y + 0.7, 'up'], ['bgm', 'resume'], saveNow, fadeIn, obj(),
];
const suEvent = (x) => (x.flag(C.kari) && !x.flag(C.nest) ? suScene() : []);

export const nestScripts18d = (on) => ({
  c18d_mori_event: Object.assign(on((x) => (x.flag(C.told) && !x.flag(K.mori) ? moriScene() : [])), { late: moriScene }), c18d_perch_event: on(perchEvent), c18d_two_event: on(twoEvent), c18d_eda_event: on(edaEvent), c18d_hit: on(hitEvent), c18d_raft_event: on(raftEvent),
  c18d_seat_event: Object.assign(on((x) => (x.flag(K.mori) && !x.flag(K.seat) ? seatScene() : [])), { late: seatScene }), c18d_kari_event: Object.assign(on(kariEvent), { late: () => [...kariComes(), ...kariEnd()] }), c18d_su_event: Object.assign(on(suEvent), { late: suScene }),
  ...Object.fromEntries(BRANCH18D.map((b) => [`c18d_yobu_${b.id}`, on(yobu(b.id))])),
});
export const NEST18D_STORY = ['c18d_mori_event', 'c18d_seat_event', 'c18d_kari_event', 'c18d_su_event'];
export const NEST18D_TARGETS = { [OB.mori]: [{ ...at(W.n3, { x: F3.bossTrig.x + 22, y: F3.bossTrig.y }), unless: C.kari }, at(W.n3, { x: F3.nestStart.x, y: F3.trig.y })] };
export const NEST18D_TALK = { [OB.mori]: T4('三階の、一番奥だ。', '頭の上に、気をつけろよ。', 'フウラさんが、急いでいます。', 'くつの中、羽だらけ。') };
void SP; void TWA;
