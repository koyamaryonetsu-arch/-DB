// 第6部 第1章 第3幕の 台本 2（物語の 係）: 2 客間・3 聞こえる 所（3人の 用・しおり場）※ ネタバレ注意（docs/part6/serifu-c18c.txt）
//   2-1（K.room）→ 2-2 青い 帆の 二人・2-3 たな・2-4 床を ふく 人（じゅん番 自由）→ 3-1・3-2（K.talk）→ 3人の 用（じゅん番 自由。家族が 分かれて よい）→ 3-4 しおり場（C.guest）
//   ★ 3つ そろった 時の つづきは、最後に 終わった 人の 台本から（both）。切れた 時は、客間・町に いる 間に 線から
import { TN, ED, GS as G } from '../maps/c18c-spots.js';
import { C18C_OBJ as OB } from './c18c-objective.js';
import { S, N, SP, NO, HN, SE, ME, HT, MH, SH, FK, C, K, W, mark, hush, sfx, mv, gone, call, obj, toTime, NOW, pic, sp, no, hk, act, man, set, c, fadeOut, fadeIn, place, hideN, T4, at, lookAll, folk } from './story-c18c-kit.js';

const tap = sfx('c15c_tap'), rustle = sfx('c15b_rustle'), cloth = sfx('c18a_cloth');
export const SHIPS = ['yohei', 'inada', 'kasago', 'taizou', 'bungo', 'kozue', 'sawara', 'haze', 'kanna', 'yonaga'], NPCS = [...SHIPS.map((k) => `c18c_${k}_g`), 'c18c_sawara_g2', 'c18c_kanna_g2', 'c18c_yonaga_g2'], HKG = 'c18c_haruka_g'; // 客間の 十人（メバルは 札の 家）
const pos = { yohei: G.yohei, inada: G.inada, kasago: G.kasago, taizou: G.taizou, bungo: G.bungo, kozue: G.kozue, sawara: G.sawaraN, haze: G.haze, kanna: G.kannaN, yonaga: G.yonagaN };
const crew = (l = SHIPS, art = {}) => l.map((k) => man(k, ...c(pos[k]), k === 'yonaga' ? 'left' : pos[k].x < G.ring.x ? 'right' : 'left', art[k] || ''));
const room = (p, dir, more = [], l = SHIPS) => [fadeOut, ['guestHide', true], ['teleport', W.inguest, ...p, dir], ...hideN(NPCS), ...crew(l), ...more, fadeIn];
const out = (...l) => [...gone(...SHIPS, 'sp', 'no', 'hk', 'seto', ...l), ...hideN([...NPCS, HKG], true), ['look']];

// ───── 2-1 布の 名札 ─────
const [RX, RY] = c(G.near), [AX, AY] = c(G.arrive);
const roomScene = () => [
  ...room([AX, AY - 0.6], 'up', [['hideNpc', HKG], sp(AX - 2, AY - 0.6, 'up'), no(AX + 2, AY - 0.6, 'up'), hk('', AX + 3.4, AY - 0.4, 'up'), ['look', G.ring.x, G.ring.y]]), hush(900), ['look', G.ring.x, 4], hush(900), pic('cut_c_nafuda'), hush(4200), pic(), lookAll(G.ring.x + 0.5, G.ring.y + 2, folk([AX + 2, AY - 0.6], [AX - 2, AY - 0.6], c(pos.yohei), c(pos.inada), c(pos.kasago), c(pos.taizou)), 'talk'), tap, hush(500), tap, hush(900),
  ['face', 'yohei', 'down'], ...S(SH.yohei, 'あ。……外の、くつだ。'), ...SHIPS.filter((k) => k !== 'yonaga').map((k) => ['face', k, 'down']), hush(1500), ...S(SH.inada, 'どこの港だ。'), ...S(NO, 'カモメ港だ。'), ...S(SH.kasago, 'おれたちもだ！'), sfx('hit'), mv('kasago', G.kasago.x - 1, G.kasago.y + 1.4, 3), tap, mv('inada', G.inada.x - 0.6, G.inada.y + 1.6, 3), hush(1700), ...S(SH.taizou, '……桟橋に、だれか、いたか。'), ...S(NO, 'いた。', '朝も、昼も、夜もだ。'), hush(3000), rustle, hush(700), ...S(SH.yohei, '……それ、包みを、持ってる人も？'), ...S(SP, '二つ、持ってた。'), ...S(SH.yohei, '二つか。'), hush(900),
  ...mark(K.room), fadeOut, ...out(), ['bgm', 'resume'], fadeIn, obj(),
];
// ───── 2-2 青い 帆の 二人・2-3 物が ふえる・2-4 ヨナガ ─────
const all3 = (l, go) => call((run) => (l.every((k) => run.owner.char.flags[k]) ? go() : [])); // 3つ そろったら つづき
const talkNext = () => all3([K.blue, K.shelf, K.floor], talkScene);
const [BX, BY] = c(G.sawara), [KX, KY] = c(G.kannaN), [YX, YY] = c(G.yonagaN);
const blueScene = () => [
  ...room([BX - 1.3, BY + 3.4], 'up', [sp(BX + 0.7, BY + 4, 'up'), no(BX + 1.9, BY + 3.4, 'up'), ['look', BX + 1, BY + 1.6]]), ['face', 'sawara', 'down'], ['face', 'haze', 'down'], hush(700), ...S(SH.sawara, '青い帆の船を、知らないか。', '仲間が、外の医者の所にいる。\n足をやって、動けない。'), ...S(SH.haze, '直せる人を、探しに来たんだ。\nそしたら、……出られない、って。'), hush(1500), ...S(NO, 'イサキは、帰った。'), ...S(SH.haze, '帰ったって、どこへ。'), ...S(NO, '家だ。'), ['look', G.ring.x, BY + 2], hush(500), tap, hush(700), tap, hush(3000), ['look', KX + 3, KY + 1], ['face', 'kanna', 'right'], ...S(SH.kanna, '……出口は、無いって。'), hush(900),
  ...mark(K.blue), fadeOut, ...out(), fadeIn, obj(), talkNext(),
];
const shelfScene = () => [
  ...room([KX + 1.6, KY + 3], 'up', [act('ta', 'c18x_ita', KX + 1.4, KY + 0.8, 'down', { shadow: false }), sp(KX - 0.3, KY + 3.4, 'up'), no(KX + 3.6, KY + 3.3, 'up'), ['look', KX + 1, KY + 1]]), tap, hush(500), tap, hush(900), ['face', 'kanna', 'down'], ...S(SH.kanna, '長くなると思ったから。', 'それで、たなを。'), ...S(NO, 'いいたなだ。'), ...S(SH.kanna, 'でしょう。……三日、かけた。'), ['face', 'kanna', 'left'], hush(2400), ...S(SH.kanna, '……どうしよう、これ。'), hush(900),
  ...mark(K.shelf), fadeOut, ...out('ta'), fadeIn, obj(), talkNext(),
];
const floorScene = () => [
  ...room([YX - 2.6, YY + 2.4], 'up', [act('is', 'c18x_isu', YX - 1.2, YY + 0.5, 'down', { shadow: false }), sp(YX - 4.6, YY + 1.9, 'right'), no(YX - 0.7, YY + 2.8, 'up'), ['look', YX - 1.4, YY + 1]]), ...[0, 1, 2].flatMap(() => [rustle, hush(700)]), hush(500), ...S(SH.yonaga, 'お若い方。そこは、ぬれています。\n座るなら、こちらへ。'), ...S(SP, 'ありがとう。……お名前は？'), ...S(SH.yonaga, 'ヨナガ。船の、床をふく係です。', 'わたしの事は、後で、けっこうです。'), rustle, hush(1100),
  ...mark(K.floor), fadeOut, ...out('is'), fadeIn, obj(), talkNext(),
];

// ───── 3-1 聞いた 事が ない・3-2 出る 前に ─────
const DOOR = [AX, AY - 0.2], WALL = c(G.wall);
const talkScene = () => [
  ...room([RX, RY + 0.6], 'up', [['hideNpc', HKG], sp(RX - 2, RY + 0.4, 'up'), no(RX + 2, RY + 0.6, 'up'), hk('', WALL[0], WALL[1] + 0.4, 'right'), lookAll(G.ring.x, G.ring.y + 1, folk([RX - 2, RY + 0.4], [RX + 2, RY + 0.6], c(pos.inada), c(pos.kasago), c(pos.taizou), [RX, RY + 1.6], [WALL[0], WALL[1] + 0.4]), 'talk')]), ...SHIPS.map((k) => ['face', k, k === 'yonaga' ? 'left' : 'down']), hush(900), ...S(SP, '名前を呼んでもらうと、\n嵐の中を、通れるの。', 'イサキさんは、そうやって帰った。'), ...S(SH.inada, '呼ぶって、だれが。'), ...S(NO, '待ってる人がだ。毎晩。'), ['face', 'inada', 'right'], ['face', 'kasago', 'left'], ['face', 'taizou', 'left'], ['face', 'yohei', 'right'], hush(1300), ...S(SH.kasago, '……聞こえた事、あるか。'), ...S(SH.taizou, 'ない。'), lookAll(RX - 4, G.ring.y + 1, folk(c(pos.kozue), [RX - 2, RY + 0.4], c(pos.taizou)), 'talk'), ...S(SH.kozue, '静かですよ。ここの夜は。'),
  set('', DOOR[0], DOOR[1], 'up'), act('mf', 'c18x_mofu', DOOR[0] + 0.7, DOOR[1] + 0.2, 'down', { shadow: false }), ['look', RX, RY + 1.4], ['face', 'sp', 'down'], ['face', 'no', 'down'], hush(1100), ...S(SE, '嵐の音で、ございましょう。', '夜には、帆の外が、よく鳴ります。\n声のように、聞こえる晩も。'), hush(1500), cloth, mv('hk', WALL[0] + 1.2, WALL[1] + 0.4, 1.6), ...S(HN, '帆の外でしか、聞こえない。'), ['face', 'seto', 'left'], hush(700), ...S(HN, 'この布が、全部すうの。声を。', '……わたし、聞いたもん。'), ...S(SE, '外へ、出たのですね。'), ...S(HN, '散歩。'), rustle, hush(3000), ...S(NO, '外れまで、連れて行っていいか。'), set('', DOOR[0], DOOR[1], 'up'), ...S(SE, 'お止めは、いたしません。', 'お引き止めした事は、\n一度も、ございません。'), hush(900), ...S(SE, '夜は、冷えます。毛布を。'), ...gone('mf'),
  // 3-2
  cloth, ...[['inada', -2.2], ['kasago', 2.6], ['bungo', 4], ['yohei', -3.4]].map(([k, d]) => ['move', k, [[RX + d, RY + 1.4]], { speed: 2.6, nowait: true }]), mv('taizou', RX - 0.9, RY + 2.3, 2.4), ['face', 'taizou', 'up'], ...S(SH.taizou, '……鍋を、返してからでいいか。'), lookAll(RX + 4, RY - 0.6, folk(c(pos.sawara), [RX - 0.9, RY + 2.3]), 'talk'), ...S(SH.sawara, 'おれも、一つ、残ってる。'), ['look', G.kozue.x + 1, G.kozue.y + 1], rustle, hush(1700), ['look', RX, RY + 1.4], ...S(SH.yohei, 'じゃあ、夜までに。'), hush(500),
  ...mark(K.talk), fadeOut, ...out('mf'), ['teleport', W.town, TN.guest.x + 0.5, TN.guest.y + 0.9, 'down'], ['bgm', 'resume'], fadeIn, obj(),
];

// ───── 借りた 物（2段目。滑車 2つ: 右 2回・左 1回で となりに 並ぶ。行きすぎても、回せば もどる）─────
const edgeNext = () => all3([K.pot, K.knot, K.say], edgeScene);
const [PX, PY] = c(TN.pulley), [HX, HY] = c(TN.shaft), POTN = ['c18c_taizou_t'];
const houseAt = (st) => [HX + (st.l ? -1.6 : 1.4), HY + [2.2, 0.8, -0.6, 0.6][st.r]]; // l 左 0・1／r 右 0〜3
const potScene = () => [
  ...place(W.town, PX, PY + 0.6, 'right', [...hideN(POTN), man('taizou', PX + 1.4, PY - 0.2, 'right'), act('nb', 'c18x_nabe', PX + 1.9, PY + 0.4, 'down', { shadow: false }), sp(PX - 2, PY + 0.4, 'right'), no(PX + 1.1, PY + 2.2, 'right'), act('h2', 'c18x_ie', HX - 4.2, HY - 0.6, 'down', { shadow: false }), act('h1', 'c18x_ie2', ...houseAt({ l: 0, r: 0 }), 'down', { shadow: false }), ['look', PX + 3.4, PY - 0.6]]), hush(900), ...S(SH.taizou, '隣の家で、借りたんだ。', '今朝、見たら、あそこにいた。'), lookAll(HX - 3.4, HY + 0.4, [...folk([PX + 1.4, PY - 0.2], [PX + 1.1, PY + 2.2]), [HX - 1, HY + 2.2, 2.6], [HX + 0.6, HY + 0.6]], 'talk'), hush(1100), ...S(NO, '……家がか。'), ...S(SH.taizou, '鍋も持たずに、引っ越しちまった。'), turn({ l: 0, r: 0, n: 0 }),
];
const turn = (st) => call(() => {
  const go = (f) => call(() => { f(); const first = !st.n++, done = st.l === 1 && st.r === 2; return [sfx('c18a_reel'), ['move', 'h1', [houseAt(st)], { speed: 1.2, keepDir: true }], sfx('c18a_creak'), hush(300), ...(first ? N('家が、ゆっくり、動き出した。\n中で、茶わんの鳴る音がする。') : []), ...(done ? potEnd() : [turn(st)])]; });
  return [['choice', '', ['左の滑車を回す', '右の滑車を回す', 'やめておく'], [[go(() => { st.l ^= 1; })], [go(() => { st.r = (st.r + 1) % 4; })], [fadeOut, ...gone('taizou', 'nb', 'sp', 'no', 'h1', 'h2'), ...hideN(POTN, true), ['look'], fadeIn]]]];
});
const potEnd = () => [
  tap, hush(900), sfx('c18a_creak'), man('nabe', HX - 1.6, HY - 0.55, 'left', '', { lift: 0.3 }), ['look', HX - 3, HY + 0.6], hush(700), ...S(FK.nabe, 'あら。来てくれたの。', 'うちの方が、行ったのかしら。'), ...S(SH.taizou, '鍋、返しに来た。'), ...gone('nb'), rustle, hush(1500), ...S(FK.nabe, '……こげてない。'), ...S(SH.taizou, '親父に、こげた鍋は返すなと、\n言われてる。'), ...S(FK.nabe, '帰るのね。'), ...S(SH.taizou, '……たぶん。'), ...S(FK.nabe, 'じゃあ、これ。ふた。', '次に来る時の分。\nふただけ持ってなさい。'), act('ft', 'c18x_futa', PX + 1.9, PY + 0.4, 'down', { shadow: false }), tap, ['face', 'taizou', 'down'], hush(2000), ['face', 'taizou', 'right'], ...S(SH.taizou, '……借りて行く。'), hush(700),
  ...mark(K.pot), fadeOut, ...gone('taizou', 'nabe', 'ft', 'sp', 'no', 'h1', 'h2'), ...hideN(POTN, true), ['look'], fadeIn, obj(), edgeNext(),
];

// ───── 三日だけの 弟子（綱倉の 前）─────
const [SX, SY] = c(TN.sawara), [TX, TY] = c(TN.hatome), KNN = ['c18c_sawara_t', 'c18c_hatome_n'];
const wrong = () => [...S(SH.sawara, 'そいつは、ナイフがいる。'), ...S(HT, 'ぼくも、それだと思いました。')];
const knotScene = () => [
  ...place(W.town, SX - 1.8, SY + 0.3, 'right', [...hideN(KNN), man('sawara', SX, SY, 'right'), man('hatome', TX, TY + 0.2, 'left', '_sit'), act('tu', 'c18x_musubi', SX + 1.1, SY + 0.6, 'down', { shadow: false }), sp(SX - 1.6, SY - 0.6, 'right'), no(SX - 0.7, SY + 1.1, 'right'), ['look', SX + 0.8, SY]]), hush(900), ...S(SH.sawara, '四つ教えると、言ったんだ。', '三つで、三日たった。'), ...S(HT, '早い方だって、言いましたよね。'), ...S(SH.sawara, '言った。……最後のを、見せる。'), rustle, pic('knots18'), hush(1500), ...S(SH.sawara, '力がかかる間は、ほどけない。\nこっちのはしを引けば、一度でほどける。', 'どれだと思う。'),
  ['choice', '', ['二つの輪が、組んである', '丸い玉になっている', '輪が一つ、はしが出ている', '四角くたたんである'], [wrong(), wrong(), S(SH.sawara, 'そうだ。……あんた、乗るのか。'), wrong()]], pic('knots18', { one: 1 }), hush(1600), rustle, hush(900), pic('knots18', { one: 1, pull: 1, ms: 700 }), cloth, hush(1700), pic(), ...S(HT, '……ほどけたら、困りませんか。'), ...S(SH.sawara, '船が出る時に、使うんだ。'), ...S(HT, '出る時、ですか。'), hush(2000), ...S(HT, 'じゃあ、使わないですね。'), ...S(SH.sawara, '……そうだな。', 'まあ、指が覚えときゃいい。'), mv('sawara', SX - 4, SY + 0.2, 1.8), ['look', TX, TY], ...[0, 1].flatMap(() => [rustle, hush(700), cloth, hush(700)]), rustle, hush(700),
  ...mark(K.knot), fadeOut, ...gone('sawara', 'hatome', 'tu', 'sp', 'no'), ...hideN(KNN, true), ['look'], fadeIn, obj(), edgeNext(),
];

// ───── 言えない 人（食堂の 前）─────
const [ZX, ZY] = c(TN.kozue), [DX, DY] = c(TN.hall), SAYN = ['c18c_kozue_t', 'c18c_mohei_n'];
const sayScene = () => [
  ...place(W.town, ZX - 1.6, ZY + 1.2, 'right', [...hideN(SAYN), man('kozue', DX - 0.2, DY + 0.5, 'up'), sp(ZX + 0.5, ZY + 2, 'up'), no(ZX + 2.6, ZY + 1.8, 'up'), act('yu', 'c18x_yuge', DX + 1.8, DY - 0.8, 'down', { shadow: false }), lookAll(DX - 0.4, DY, folk([DX - 0.2, DY + 0.5], [ZX + 0.5, ZY + 2], [ZX + 2.6, ZY + 1.8], [ZX - 1.6, ZY + 2.2]), 'talk')]), hush(1700), ...S(SH.kozue, '四回目です。'), ...S(NO, '何がだ。'), ...S(SH.kozue, 'たたこうと、したのが。'), ...S(SP, '言うの、手伝う？'), ...S(SH.kozue, 'いえ。……ここに、いてもらえますか。'), ['choice', '', ['隣に立つ'], [[]]],
  ['teleport', W.town, DX - 2, DY + 0.7, 'up'], mv('sp', DX + 1, DY + 0.9, 2), ['face', 'sp', 'up'], mv('no', DX + 2.2, DY + 0.8, 2), ['face', 'no', 'up'], hush(3000), sfx('c18a_creak'), hush(500), sfx('door'), man('mohei', DX, DY - 0.5, 'down'), hush(700), ...S(MH, 'そこ、床が鳴るんだ。', '四回、鳴ったぞ。'), hush(700), ...S(SH.kozue, 'あの、わたし、'), ...S(MH, 'ほれ。'), act('tu', 'c18x_tsutsumi', DX + 0.1, DY + 0.2, 'down', { shadow: false }), rustle, hush(900), ...S(MH, '豆の皮むき、三日分だ。'), ...S(SH.kozue, '……知ってたんですか。'), ...S(MH, '客間のいすが、朝から\n一つも鳴ってない。'), hush(2000), cloth, hush(900), rustle, hush(600), rustle, hush(600), ...S(MH, '持って行け。油が、しみてる。'), ...gone('tu'), ['face', 'kozue', 'down'], hush(2600), man('mohei', DX, DY - 0.7, 'up'), hush(400), ...gone('mohei'), ['face', 'kozue', 'up'], hush(1700),
  ...mark(K.say), fadeOut, ...gone('kozue', 'sp', 'no', 'yu', 'mohei'), ...hideN(SAYN, true), ['look'], fadeIn, obj(), edgeNext(),
];

// ───── 3-4 しおり場（夕方）─────
export const SEAT = ['yohei', 'inada', 'kasago', 'taizou', 'bungo', 'mebaru', 'sawara', 'haze', 'kanna', 'kozue', 'yonaga']; // いすの 並び（左から）
export const EDGEN = SEAT.map((k) => `c18c_${k}_e`);
export const CHAIRN = SEAT.map((k, i) => `c18c_isu_${i}`), EDGEALL = [...EDGEN, ...CHAIRN, 'c18c_seto_e', 'c18c_haruka_e'];
const [WX, WY] = c(ED.watch), chairAt = (i) => c(ED.chair(i), 0.5, 0.5);
export const seatAll = (l = SEAT) => l.map((k) => { const [x, y] = chairAt(SEAT.indexOf(k)); return man(k, x, y - 0.1, 'down', '_sit'); });
export const chairs = () => SEAT.map((k, i) => act(`is${i}`, 'c18x_isu', chairAt(i)[0], chairAt(i)[1] - 0.15, 'down', { shadow: false }));
export const chairGone = () => gone(...SEAT.map((k, i) => `is${i}`));
export const nightAsk = (yes) => ['choice', '', ['夜を待つ', 'まだ歩く'], [yes, []]];
const MX = chairAt(5)[0], MY = chairAt(5)[1];
const edgeScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], toTime('dusk'), ['teleport', W.edge, WX, WY + 0.4, 'down'], ...hideN(EDGEALL), NOW, ...chairs().filter((_, i) => i < 3), ...seatAll(SEAT.slice(0, 3)), man('taizou', chairAt(3)[0], MY - 2.4, 'down'), man('sawara', chairAt(6)[0], MY - 2.2, 'down'), man('haze', chairAt(7)[0], MY - 1.6, 'down'), man('kanna', chairAt(8)[0], MY - 2.6, 'down'), man('kozue', chairAt(9)[0], MY - 2, 'down'), man('yonaga', chairAt(10)[0], MY - 1.4, 'down'), man('bungo', chairAt(4)[0], MY - 1.8, 'down'), hk('', WX + 4.4, WY, 'down'), sp(WX - 2, WY + 0.2, 'down'), no(WX + 2, WY + 0.2, 'down'), ['look', MX, MY], fadeIn, sfx('wind'), hush(1500), ...chairs().slice(3).flatMap((s, i) => [s, ...(i % 2 ? [] : [tap, hush(260)])]), hush(700),
  man('mebaru', MX - 7, MY + 5, 'right'), act('hi', 'c18x_glow', MX - 7, MY + 5, 'down', { shadow: false, live: 'light' }), ['look', MX - 3, MY + 2], ['move', 'hi', [[MX - 0.6, MY + 1.8]], { speed: 4.4, nowait: true }], mv('mebaru', MX - 0.6, MY + 1.8, 4.4), ['face', 'mebaru', 'up'], lookAll(MX, MY + 1.4, folk([MX - 0.6, MY + 1.8], [chairAt(7)[0], MY - 1.6], [chairAt(6)[0], MY - 2.2]), 'talk'), ...S(ME, '間に合いましたか！'), ...S(SH.haze, 'メバル！　おまえ、船は。'), ...S(ME, '先生の所で、待ってたんです。\n待つ係なので。'), hush(1300), ['look', MX, MY],
  fadeOut, ...gone('hi'), ...seatAll(), set('_hi', ED.seto.x + 0.5, ED.seto.y + 0.6, 'down'), fadeIn, hush(1700), sfx('wind'), ...S(SE, '風が、出てまいりました。'), hush(2000),
  ...mark(C.guest), fadeOut, ...gone(...SEAT, 'seto', 'hk', 'sp', 'no'), ...chairGone(), ...hideN(EDGEALL, true), ['look'], ['bgm', 'resume'], NOW, fadeIn, obj(),
  ['if', (q, run) => run.everyone.includes(run.owner), [call(() => [nightAsk(REPLY.go())])], []], // つづけて 夜へ（リーダーが いる 時だけ）
];
export const REPLY = { go: () => [] }; // 場面 4（story-c18c-home.js が 入れる）

export const guestScripts18c = (on) => ({
  c18c_room_event: on((x) => (x.flag(C.start) && !x.flag(K.room) ? roomScene() : [])),
  c18c_talk_event: on((x) => ([K.blue, K.shelf, K.floor].every((k) => x.flag(k)) && !x.flag(K.talk) ? talkScene() : [])), // 切れた 時の つづき
  c18c_blue_event: on((x) => (x.flag(K.room) && !x.flag(K.blue) ? blueScene() : [])), c18c_shelf_event: on((x) => (x.flag(K.room) && !x.flag(K.shelf) ? shelfScene() : [])), c18c_floor_event: on((x) => (x.flag(K.room) && !x.flag(K.floor) ? floorScene() : [])),
  c18c_pot_event: on((x) => (x.flag(K.talk) && !x.flag(K.pot) ? potScene() : [])), c18c_knot_event: on((x) => (x.flag(K.talk) && !x.flag(K.knot) ? knotScene() : [])), c18c_say_event: on((x) => (x.flag(K.talk) && !x.flag(K.say) ? sayScene() : [])),
  c18c_edge_event: on((x) => ([K.pot, K.knot, K.say].every((k) => x.flag(k)) && !x.flag(C.guest) ? edgeScene() : [])),
});
export const GUEST18C_STORY = ['c18c_room_event', 'c18c_talk_event', 'c18c_blue_event', 'c18c_shelf_event', 'c18c_floor_event', 'c18c_pot_event', 'c18c_knot_event', 'c18c_say_event', 'c18c_edge_event'];
export const GUEST18C_TARGETS = {
  [OB.room]: [{ map: W.inguest, npc: 'c18c_sawara_g', unless: K.blue }, { map: W.inguest, npc: 'c18c_kanna_g', unless: K.shelf }, { map: W.inguest, npc: 'c18c_yonaga_g', unless: K.floor }],
  [OB.talk]: [{ map: W.town, npc: 'c18c_taizou_t', unless: K.pot }, { map: W.town, npc: 'c18c_sawara_t', unless: K.knot }, { map: W.town, npc: 'c18c_kozue_t', unless: K.say }], [OB.guest]: [at(W.edge, ED.watch)],
};
export const GUEST18C_TALK = {
  [OB.room]: T4('客間の全員に、話を聞こう。', '知らせたら、喜ぶぞ。', '出られない、と聞いたそうです。', 'たなの人、どうするんだろう。'), [OB.talk]: T4('鍋と、綱と、食堂の三人だ。', '手分けしても、いいぜ。', '順番は、どれからでも。', '食堂の人、戸の前で止まってる。'), [OB.guest]: T4('町のはしの、しおり場だ。', 'いすは、運んでおいた。', '毛布も、お借りしました。', 'メバルさん、間に合ったね。'),
};
