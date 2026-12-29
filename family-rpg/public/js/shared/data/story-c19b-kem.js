// 第6部 第2章 第2幕の 台本 3（物語の 係）: 5〜7 夕けむりの 島 ※ ネタバレ注意（docs/part6/serifu-c19b.txt）
//   5-1 えんとつの 海（K.k1）→ 5-2 ふいご（K.k2）→ 5-3・6-1〜6-3 宿（K.k3 → K.k4）→ 6-4 くすぶり（K.k5。C.kemuriBoss は 戦いの 直後）→ 7-1・7-2（K.hare）→ 7-3・7-4（C.kemuri）
//   ★ 7-2 は 字なし・49秒から 曲。秒は 絵の 係の cut_f_hareru（80秒）と そろえる。けずらない
//   ★ 5-1 の 匂いの 1行（{nioi}）は、1人ずつ 自分の 画面だけに ちがう 文（world/hand19.js）
//   ★ 空いて いる いす・「いつもの分」・ふいごの ぬい目は、だれにも 言わせない
import { C19B_BATTLE } from '../maps/c19b-flags.js';
import { P19 } from '../maps/c19a-looks.js';
import { C19B_OBJ as OB } from './c19b-objective.js';
import { mon18b, fight18b } from './story-c18b.js';
import { TAMA, tamaHands } from './story-c19b-oto.js';
import { S, N, SP, NO, HN, C, K, W, P, M, YD, TJ, PB, mark, hush, sfx, act, mv, gone, call, obj, sp, no, hk, pic, c, fadeOut, fadeIn, ask, T4, at, lookAll, folk, rustle, tap, cloth, saveNow, shotB, sndB, thing19, stageB, leaveB, playB, tj, prop, toTime, light, NIGHT, NOW, hideN, mouths } from './story-c19b-kit.js';

const [K1, K2, K3] = [P[W.k1], P[W.k2], P[W.k3]], K1N = ['haruka_k1'], K2N = ['touji', 'touji_a', 'touji_y', 'haruka_k2'], K3N = ['haruka_k3'];

// ───── 5-1 えんとつの 海 ─────
const [RX, RY] = [K1.arrive.x + 0.5, K1.arrive.y - 0.9], [VX, VY] = [14.6, 28.95];
const machiScene = () => [
  ...stageB(W.k1, RX, RY, 'up', [sp(RX - 1.9, RY + 0.1, 'up'), no(RX + 1.9, RY + 0.2, 'up'), hk('', RX + 3.4, RY + 0.4, 'up'), lookAll(RX + 0.6, RY - 0.8, folk([RX, RY], [RX - 1.9, RY + 0.1], [RX + 1.9, RY + 0.2], [RX + 3.4, RY + 0.4]), 'talk')], K1N), ...shotB('entotsu', 5000), pic(), hush(500), ...S(SP, '町だ。大きい。'), ...S(NO, '……屋根が、一つも、見えん。'), hush(900), sfx('c18c_kaze'), hush(900), ...N('{nioi}'), hush(4000), ...S(SP, 'ノクト、今、何の匂い？'), ['face', 'no', 'left'], hush(700), ...S(NO, '……言わん。'), ...S(HN, 'わたしのは、薬くさい。'),
  fadeOut, ...gone('sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.k1, VX + 1.6, VY + 1.4, 'up'], no(VX, VY, 'up'), sp(VX - 1.8, VY + 0.9, 'right'), hk('', VX + 3.2, VY + 0.8, 'left'), lookAll(VX + 0.6, VY - 0.4, folk([VX, VY], [VX + 1.6, VY + 1.4], [VX - 1.8, VY + 0.9], [VX + 3.2, VY + 0.8]), 'talk'), fadeIn, hush(900), tap, hush(380), tap, hush(2300), ...S(NO, '留守か。'), ...S(SP, '全部？'), hush(1100),
  fadeOut, ...mark(K.k1), ...leaveB(['sp', 'no', 'hk'], K1N), ['teleport', W.k1, RX, 36.5, 'up'], saveNow, fadeIn, obj(),
];
// ───── 5-2 となりへ ─────  最初の ふいご。押すと けむりが 本当に うつる（もう 寄せて ある 時は 音だけ）
const [FX, FY] = [14.5, 22.86];
const fuigoScene = () => [
  ...stageB(W.k1, FX - 2.2, FY + 1.3, 'right', [no(FX - 1.4, FY + 0.05, 'right'), sp(FX - 2.7, FY - 0.6, 'right'), hk('', FX - 1, FY + 2.6, 'up'), ['look', 16.6, 23]], K1N), hush(1600), mv('no', FX, FY, 1.4), ['face', 'no', 'right'], hush(500), playB((p, w, s) => p.blow(w, s, 'k1f')), sndB('fuigo'), ['shake'], hush(1700), ['look', 25, 22.6], hush(1900), sp(32.6, 22.9, 'left'), ['look', 29.4, 22.4], hush(1200), mv('sp', 30.6, 22.9, 0.9), hush(800), mv('sp', 29.4, 22.9, 0.9), hush(700), ...[0, 1].flatMap(() => [act('sp', 'c9a_spica', 29.4, 22.9, 'down', { lift: 0.4 }), hush(200), act('sp', 'c9a_spica', 29.4, 22.9, 'down'), hush(260)]), ...S(SP, '乗れる。あったかい。'), ...N('ふいごは、向こうへ、押すだけ。\nうすい二つを寄せると、乗れる。'),
  fadeOut, ...mark(K.k2), ...leaveB(['no', 'sp', 'hk'], K1N), fadeIn, obj(),
];

// ───── 5-3 くつ → 6 宿 ─────
const [TX, TY] = [K2.taku.x + 1.5, K2.taku.y + 1.9], [IX, IY] = [37.5, 46.6], [JX, JY] = [40.3, 43.6], WHOI = ['touji', 'sp', 'no', 'hk', 'yg', ...Array.from({ length: 11 }, (_, i) => `w${i}`)];
const wans = () => call((run) => { const n = mouths(run); return Array.from({ length: n + 1 }, (_, i) => thing19(`w${i}`, PB.wan, TX - 1.35 + (2.7 * i) / n, TY + 0.02, { lift: 0.62, front: 0.4 })); });
const seat = () => [['guestHide', true], ['teleport', W.k2, TX, TY + 1.4, 'up'], sp(TX - 1.9, TY + 0.4, 'right'), no(TX + 1.9, TY + 0.4, 'left'), hk('_wan', TX + 2.9, TY + 1.3, 'left')];
const seeT = lookAll(TX + 1.6, TY + 0.1, folk([TX, TY + 1.4], [TX - 1.9, TY + 0.4], [TX + 1.9, TY + 0.4], [TX + 2.9, TY + 1.3], [JX, JY]), 'talk');
const yadoScene = () => [
  // 5-3
  ...stageB(W.k2, K2.out.x + 0.5, K2.out.y + 1.4, 'up', [no(K2.out.x + 2.2, K2.out.y + 1.6, 'up'), sp(K2.out.x - 1.2, K2.out.y + 1.6, 'up'), hk('', K2.out.x - 2.6, K2.out.y + 1.8, 'up'), ['look', K2.out.x + 1, K2.out.y - 0.6]], K2N), hush(1900), ['look', K2.kutsu.x + 0.6, K2.kutsu.y - 0.4], hush(3000), ['look', K2.out.x + 0.6, K2.out.y - 0.8], hush(900), sfx('c18d_to'), hush(500),
  // 6-1 あと 一つ
  fadeOut, ...gone('no', 'sp', 'hk'), ['guestHide', true], ['teleport', W.k2, IX, IY, 'up'], ['bgm', M.kemuri, { level: 0.4 }], wans(), tj('_shamoji', IX, IY - 2.7, 'up'), sp(IX - 2.3, IY + 0.1, 'up'), no(IX + 2.3, IY + 0.1, 'up'), hk('', IX + 3.6, IY + 0.2, 'up'), lookAll(IX, IY - 1.2, folk([IX, IY - 2.7], [IX, IY], [IX - 2.3, IY + 0.1], [IX + 2.3, IY + 0.1]), 'talk'), fadeIn, hush(700), tj('_shamoji', IX, IY - 2.7, 'down'), hush(500), ...S(YD, 'お帰り……'), hush(2000), tj('', IX, IY - 2.7, 'down'), cloth, hush(900), ...S(YD, '……いらっしゃいませ。'), call((run) => shotB('taku', 6000, { n: mouths(run) })), pic(), ...S(NO, '来るのが、分かってたのか。'), ...S(YD, 'いいえ。毎晩、考えて、\nたいて、外れます。'), hush(1500), ...S(YD, 'お客は、これで、二度目です。'), ...S(SP, 'あと一つは？'), tj('_yosou', JX, JY, 'up'), sfx('c18c_cha'), hush(500), ...S(YD, 'いつもの分です。'), sfx('c18c_cha'), hush(1500), ...mark(K.k3),
];
const yuuhan = () => [
  // 6-2 夕飯
  fadeOut, ...gone('no', 'sp', 'hk'), ...seat(), ['bgm', M.kemuri, { level: 0.4 }], wans(), prop('yg', 'yuge', TX, TY - 0.4, { lift: 0.9 }), tj('', JX, JY, 'left'), seeT, fadeIn, hush(3000), ...['c18c_cha', 'c19b_wan', 'c18c_cha', 'c15c_tap', 'c19b_wan', 'c18c_cha'].flatMap((k, i) => [sfx(k), hush(2000), ...(i === 2 ? [mv('touji', TX + 3.2, TY - 0.6, 1.4), ['face', 'touji', 'left']] : i === 4 ? [mv('touji', JX, JY, 1.4)] : [])]), ['heal'], ...gone('yg'), ...S(SP, 'これ、何の匂い？'), ...S(YD, 'さあ。'), tj('_kagu', JX, JY, 'up'), hush(2300), tj('_nayamu', JX, JY, 'left'), hush(900), ...S(YD, 'よそさまの匂いで、うちのが、\n分からないんです。ずっと。'), ...S(NO, '……うまいぞ。'), ...S(YD, 'そうですか。'), tj('', JX, JY, 'up'), sfx('c19a_nabe'), hush(1300), ...S(SP, 'ごちそうさま！'), tj('_kuchi', JX, JY, 'left'), hush(3000), ...S(YD, '……お代わりは。'), hush(900),
  // 6-3 後
  fadeOut, ['guestHide', true], tj('', JX, JY, 'up'), fadeIn, snd19(), hush(1500), hk('_wan', TX + 2.9, TY + 1.3, 'right'), hush(1500), ...S(HN, '穴を、ほどきに来たの。'), hush(1500), ...S(HN, 'けむり、無くなる。夕方も。'), ...S(YD, '汁が、冷めます。'), hk('_wan', TX + 2.9, TY + 1.3, 'left'), hush(900), sfx('c18c_cha'), hush(1900), sfx('c18c_cha'), hush(1500), hk('', TX + 2.9, TY + 1.3, 'left'), sndB('wan'), hush(3000), tj('', JX, JY, 'left'), ...S(YD, '一番、古いえんとつの、下です。\nけむりの、来る方へ。'), mv('touji', TX + 0.2, TY - 1, 1.5), ['face', 'touji', 'down'], tj('_wan', TX + 0.2, TY - 1, 'down'), fuseWan(), ...S(YD, '夕飯の、後という物を、'), hush(1500), ...S(YD, 'まだ、やった事が、ないんです。'), mv('touji', 41.4, 43.6, 1.4), tj('_hi', 41.4, 43.6, 'up'), sndB('hibashi'), hush(900), sndB('hibashi'), ...shotB('hiotoshi', 7000), pic(), hush(500), ['face', 'no', 'up'], ...S(NO, '……早くないか。'), tj('', 41.4, 43.6, 'left'), ...S(YD, '洗い物は、水で、できます。'), hush(700),
];
function snd19() { return sfx('c19a_kumu'); }
function fuseWan() { return call((run) => { const n = mouths(run); return Array.from({ length: n }, (_, i) => [thing19(`w${i}`, PB.wanf, TX - 1.35 + (2.7 * i) / n, TY + 0.02, { lift: 0.62, front: 0.4 }), sndB('wan'), hush(n > 5 ? 480 : 700)]).flat().concat([hush(1300)]); }); }
const yadoEnd = (out) => [fadeOut, ...mark(K.k4), ...leaveB(WHOI, K2N), ['bgm', 'resume'], ['teleport', W.k2, ...(out ? [K2.out.x + 0.5, K2.out.y + 1, 'down'] : [IX, IY, 'up'])], saveNow, fadeIn, obj()];
const yadoAsk = () => ['choice', '', ['行く', 'もう少し、いる'], [yadoEnd(true), yadoEnd(false)]];
const yadoEvent = (x) => { const f = x.flag; return !f(K.k1) || f(K.k4) ? [] : [...(f(K.k3) ? [...hideN(K2N.map((k) => `c19b_${k}`))] : yadoScene()), ...yuuhan(), yadoAsk()]; };

// ───── 6-4 くすぶり ─────
const [GX, GY] = [K3.boss.x + 0.5, K3.boss.y + 0.3], [EX, EY] = [K3.boss.x + 1.4, K3.boss.y + 4], WHOG = ['ku', 'sp', 'no', 'hk', 'wa0', 'wa1'];
const kusu = (v = '', o) => act('ku', mon18b(C19B_BATTLE.kusuburi, `${v}@132`, P19.kumo), GX, GY, 'down', { shadow: false, front: 1.6, ...o }), seeG = lookAll(GX + 0.4, GY + 1.6, [...folk([EX, EY], [EX - 1.8, EY], [EX + 1.8, EY]), [GX - 2.4, GY, 4.6], [GX + 2.4, GY]], 'talk');
const kusuCrew = () => [sp(EX - 1.8, EY, 'up'), no(EX + 1.8, EY, 'up'), hk('', EX + 3.2, EY + 0.2, 'up')], wa = (i, x, y, o) => prop(`wa${i}`, 'yuge', x, y, { lift: 1.4, ...o });
const kusuComes = () => [
  ['bgm', null], ...stageB(W.k3, EX, EY, 'up', [...kusuCrew(), ['look', GX, GY - 2]], K3N), hush(2300), kusu('', { lift: -1 }), sndB('kieru'), hush(1300), kusu('~aka', { lift: -1 }), sndB('tsuku'), hush(900), sfx('rumble'), ['shake'], ['move', 'ku', [[GX, GY, 0]], { speed: 0.5, keepDir: true }], hush(700), seeG, ...S(SP, '燃えてるの？'), ...S(HN, '……燃えられないの。'), kusu('~shiro'), wa(0, GX - 0.7, GY + 0.6), wa(1, GX + 0.7, GY + 0.6), sfx('c18a_exhale'), ['move', 'wa0', [[EX - 0.9, EY - 0.4, 2.2]], { speed: 0.8, nowait: true, keepDir: true }], ['move', 'wa1', [[EX + 0.9, EY - 0.4, 2.2]], { speed: 0.8, keepDir: true }], hush(1100), ...S(NO, '……息は、短めにしろ。'), ...mark(K.k5),
];
const leaveG = [fadeOut, ...leaveB(WHOG, K3N), ['bgm', 'resume'], ['teleport', W.k3, K3.bossTrig.x + 3.5, K3.start.y + 0.5, 'right'], fadeIn];

// ───── 7-1 ほどく → 7-2 晴れる ─────
const [AX, AY] = [K3.ana.x + 0.5, K3.ana.y + 1.2], WHOA = ['nn', 'sp', 'no', 'hk'], seeA = lookAll(AX + 0.2, AY + 1.1, folk([AX, AY + 1.2], [AX - 1.6, AY + 2.4], [AX + 1.7, AY + 2.4], [AX + 2.9, AY + 1.3]), 'talk');
const hodokuScene = (x2) => [
  ['bgm', null], ...stageB(W.k3, EX, EY, 'up', [...gone('wa0', 'wa1'), ...kusuCrew(), kusu('~tome'), seeG], K3N), hush(1300), sfx('c18a_exhale'), ['move', 'ku', [[GX, GY, -1.4]], { speed: 0.5, keepDir: true }], ...gone('ku'), hush(1400),
  fadeOut, ...gone('sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.k3, AX + 1.7, AY + 2.4, 'up'], thing19('nn', P19.nuno, AX, AY - 0.1), no(AX + 2.9, AY + 1.3, 'left'), sp(AX - 1.6, AY + 2.4, 'up'), hk('_crouch', AX, AY + 0.9, 'up'), seeA, fadeIn, hush(1700), ...tamaHands(x2, AX, AY + 0.9), ...TAMA(x2, 1),
];
const hareruScene = () => [['bgm', null], pic('cut_f_hareru'), sfx('c18a_inhale'), hush(6000), sfx('c18c_kaze'), hush(43000), ['bgm', M.hoshi, { level: 1, phase: 0 }], hush(31000), fadeOut, ...mark(K.hare), pic(), ...gone(...WHOA), saveNow];
// ───── 7-3 わんの 数 → 7-4 朝 ─────  宿の 前
const [UX, UY] = [K2.isu[0].x + 0.5, K2.isu[0].y + 0.9], VX2 = K2.isu[1].x + 0.5, [DX, DY] = [K2.out.x + 0.9, K2.out.y + 0.1], WHOH = ['touji', 'i0', 'i1', 'mf', 'sp', 'no', 'hk', 'zu'];
const [YX, YY] = [DX + 0.4, UY + 1.7], seeH = lookAll(DX + 1.2, DY + 1.2, folk([DX, DY], [YX, YY], [YX - 1.7, YY - 0.6], [YX + 1.7, YY + 0.2], [YX - 3, YY + 0.5], [UX, UY]), 'talk');
const hoshiScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W.k2, YX, YY, 'up'], ...light('night'), NIGHT, ['bgm', M.hoshi, { level: 1 }], ...hideN(K2N.map((k) => `c19b_${k}`)), tj('', DX, DY, 'down'), sp(YX - 1.7, YY - 0.6, 'up'), no(YX + 1.7, YY + 0.2, 'up'), hk('', YX - 3, YY + 0.5, 'up'), seeH, fadeIn, hush(1500), cloth, hush(1300), ...S(SP, '一つ。……二つ。三つ。'), ...S(YD, '四ぜん。'), ['face', 'sp', 'right'], hush(1100), ...S(YD, '五ぜん。……六、'), tj('_kuchi', DX, DY, 'down'), hush(5000), ...S(YD, '……足りません。わんが。'), tj('', DX, DY, 'up'), mv('touji', DX - 0.4, DY - 0.9, 1.4), ...gone('touji'), hush(1500), tj('', DX - 0.4, DY - 0.9, 'down'), thing19('i0', PB.isu, DX - 0.4, DY - 0.6, { lift: 0.5 }), ['move', 'touji', [[DX, DY], [UX - 0.8, UY]], { speed: 1.3, nowait: true }], ['move', 'i0', [[DX, DY + 0.2, 0.5], [UX, UY, 0]], { speed: 1.3, keepDir: true }], tap, thing19('i1', PB.isu, UX - 0.2, UY, { lift: 0.4 }), ['move', 'i1', [[VX2, UY, 0]], { speed: 1.2, keepDir: true }], tap, hush(700), tj('_sit', UX, UY + 0.03, 'down', { lift: 0.2 }), hush(2600), ...shotB('isu', 8000), pic(), hush(500), tj('_kagu', UX, UY + 0.03, 'left', { lift: 0.2 }), hush(1900), ['look', DX + 0.4, DY - 0.4], hush(2100), seeH, tj('_sit', UX, UY + 0.03, 'down', { lift: 0.2 }), ...S(YD, '……これ、うちのですか。'), ...S(NO, 'ああ。'), ...S(YD, '少し、しょっぱい。'), hush(4000), ...S(YD, '……おそまつさま、でした。'), hush(2600),
  // 7-4 朝
  fadeOut, ...gone('touji', 'sp', 'no', 'hk'), ['guestHide', true], ['teleport', W.k2, YX, YY, 'up'], toTime('dawn'), NOW, ['bgm', null], thing19('mf', PB.mofu, UX, UY + 0.02, { lift: 0.3, front: 0.2 }), sp(YX - 1.7, YY - 0.5, 'down'), no(YX + 1.7, YY + 0.2, 'left'), hk('', YX - 3, YY + 0.4, 'right'), thing19('zu', 'c18x_chart', YX - 1.3, YY - 0.1), ...shotB('ippon', 8000), ...shotB('isu', 4000, { asa: 1 }), pic(), seeH, toTime('morning'), ['bgm', M.kemuri, { level: 0.6 }], fadeIn, tap, hush(420), tap, hush(420), tap, hush(1300), ['face', 'sp', 'right'], ...S(SP, '名前、聞いた？'), ...S(NO, '言ってたろう。ゆうべ。'), ['face', 'sp', 'down'], hush(900), rustle, ...shotB('chizu', 3600, { name: 'おそまつさま' }), pic(), tj('_nozoku', DX, DY - 0.2, 'down'), sfx('c18d_to'), hush(700), mv('touji', DX - 0.6, DY + 0.7, 1.2), hush(2000), ...S(YD, 'それは、名前では……'), hush(2000), tj('', DX - 0.6, DY + 0.7, 'down'), ...S(YD, '……トウジです。わたしは。'), hush(500), ['face', 'hk', 'up'], ...S(HN, 'ごちそうさま。'), hush(1700),
  fadeOut, ...mark(C.kemuri), ...leaveB(WHOH, [...K1N, ...K2N, ...K3N]), ['bgm', 'resume'], saveNow, fadeIn, obj(),
];
const kusuEvent = (x) => {
  const f = x.flag, x2 = f(C.oto); if (f(C.kemuri) || !f(K.k4)) return []; if (f(K.hare)) return hoshiScene(); if (f(C.kemuriBoss)) return [...hodokuScene(x2), ...hareruScene(), ...hoshiScene()];
  return [...(f(K.k5) ? [['bgm', null], ...stageB(W.k3, EX, EY, 'up', [...kusuCrew(), kusu(), seeG], K3N)] : kusuComes()), ask([...fight18b(C19B_BATTLE.kusuburi), ['flag', C.kemuriBoss], ['sync'], saveNow, ...hodokuScene(x2), ...hareruScene(), ...hoshiScene()], leaveG)];
};

const once = (need, k, scene) => (on) => Object.assign(on((x) => (x.flag(need) && !x.flag(k) ? scene(x) : [])), { late: scene });
export const kemScripts = (on) => ({
  c19b_kem_event: once(C.start, K.k1, machiScene)(on), c19b_fuigo_event: once(K.k1, K.k2, fuigoScene)(on), c19b_yado_event: Object.assign(on(yadoEvent), { late: () => [...yadoScene(), ...yuuhan(), ...yadoEnd(false)] }), c19b_kusu_event: Object.assign(on(kusuEvent), { late: () => [...hodokuScene(false), ...hareruScene(), ...hoshiScene()] }),
});
export const KEM_STORY = ['c19b_kem_event', 'c19b_fuigo_event', 'c19b_yado_event', 'c19b_kusu_event'];
export const KEM_TARGETS = { [OB.kemuri1]: [{ ...at(W.k1, K1.north[0]), unless: K.k3 }, at(W.k2, K2.out)], [OB.kemuri2]: [at(W.k3, { x: K3.bossTrig.x, y: K3.start.y })] };
export const KEM_TALK = { [OB.kemuri1]: T4('けむりを寄せて、上を行く。', '明かり、一つしかないぞ。', 'ふいごは、押すだけです。', 'お魚のにおい、こっち。'), [OB.kemuri2]: T4('宿の、うら手の奥だ。', '火は、もう消えてるのにな。', 'けむりが、低くなりました。', 'ごちそうさま、言えた？') };
export const YADO19B = { TX, TY, JX, JY, seeT, wans, K2N, WHOI, UX, UY, DX, DY, YX, YY, seeH }; // より道2 も 同じ 所で
void TJ; void c;
