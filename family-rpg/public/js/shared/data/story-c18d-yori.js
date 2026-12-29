// 第6部 第1章 第4幕の 台本 7（物語の 係）: より道1 落ちた巣・より道2 旅じたく・より道3 大息づまり ※ ネタバレ注意（docs/part6/serifu-c18d.txt）
//   より道1: 巣は 1人 1つ 背負う（world/c18d-play.js の carry18。セーブしない）。もどした 巣だけ 印（s1〜s7）。違う 枝では すべるだけ
//   より道2: 三軒は 順番 自由。t0 → 時計（tport → tcall 夜）・布屋（tb0 → tao → tb）・灯の番（tc0 → tch → tte → tc）→ 三軒が すむと 前かけ（tdone）
//   より道3: 大息づまりは 何度でも。初めて 勝った 印 oo（称号は data/quests-v2.js）
import { HOME18D, LOST18D } from '../maps/c18d-nests.js';
import { ED, TN, FN } from '../maps/c18d-spots.js';
import { ZENJI18, TOMATTA18, DOTE18, C18D_GIFT as G, C18D_ITEM as I } from '../maps/c18d-names.js';
import { TSUGI18 as TG } from '../maps/c18b-names.js';
import { C18D_BATTLE } from '../maps/c18d-flags.js';
import { hand18 } from './gift18.js';
import { fight18b } from './story-c18b.js';
import { S, N, SP, NO, CZ, GM, HN, IS, TW, MH, FK, C, K, W, W3, mark, hush, sfx, mv, gone, call, obj, toTime, NIGHT, NOW, sp, no, hk, man, fu, prop, c, fadeOut, fadeIn, free, lookAll, folk, names18, far, rustle, tap, cloth, crew, next } from './story-c18d-kit.js';

const PO = '手紙を預かるゆうびん屋さん', SX = Array.from({ length: 7 }, (_, i) => K[`s${i + 1}`]);
const play = (x) => x.here?.world?.play18d, carried = (x) => play(x)?.carry(x.here.world, x.here.s) || 0;

// ───── より道1 落ちた巣 ─────
const LOSTT = { 1: '茶わんほど。こけで、できている。\n中に、茶色の羽。', 2: '茶わんほど。同じ、こけの巣。\n中の羽は、青い。', 3: 'どろを、丸く固めた巣。\n枝が、一本も無い。', 4: 'たらいほど。太い枝ばかり。\n中に、魚の骨。', 5: '糸で、ぶら下げる巣。\n上に、結び目がある。', 6: '浅い。すき間だらけ。\n雑な巣だ。', 7: '家ほど。もう、枝が、足りない。\n中に、白い羽。' };
const HOMET = {
  1: '日の当たる、低い枝。\n丸い跡に、こけが残っている。', 2: '一番目の、すぐ裏。日かげ。\n皮に、青い羽が一枚。', 3: '枝では、なく、岩のひさし。\nどろの丸い輪だけが、残る。', 4: '水たまりの上の、太い枝。\n骨が、下に落ちている。', 5: '細い枝の先。\n切れた糸が、ゆれている。', 6: 'どの枝でも、よさそうに見える。\n……一つだけ、もっと雑な跡がある。', 7: 'フウラの巣の、すぐ隣。\n丸い跡が、二つ、くっついている。',
  11: '丸い跡は、茶わんほど。\nこけは、付いていない。', 12: '日かげの枝。こけの跡がある。\n羽は、灰色だ。', 13: '岩のひさし。ぬれている。\n丸い輪は、無い。', 14: '太い枝。跡は、たらいほど。\n木の実の殻が、落ちている。', 15: '細い枝の先。\n糸は、一本も無い。', 16: '丸い跡がある。\nとても、ていねいな跡だ。', 17: '跡は、家ほどもある。\n隣には、何も無い。',
};
const startNest = (hk0) => [...(hk0 ? S(HN, 'これ、落ちる所が、変。\n枝の種類が、ちがう。') : S(TW, '落ちた所が、おかしいですね。', 'この枝は、この木の物では\nありません。')), ['choice', '', ['元の枝へ、もどす', '今は、やめておく'], [[['flag', K.s0]], []]]];
export const nestTalk = (x, hk0) => (x.flag(C.kari) && !x.flag(K.s0) ? startNest(hk0) : null); // トワ・ハルカに 話した 時
const carryGo = (n) => [['call', (run) => run.world.play18d?.setCarry(run.world, run.init, n)], rustle, hush(400)];
const lost = (n) => (x) => {
  if (!x.flag(C.kari) || x.flag(SX[n - 1])) return []; const has = carried(x); if (has === n) return []; const text = N(LOSTT[n]);
  if (!x.flag(K.s0)) return [...text, ...(n === 1 ? startNest(x.flag(C.act4)) : [])];
  if (has) return text; return [...text, ['choice', '', ['背負う', 'そのまま'], [[...(n === 7 ? [call((run) => (run.everyone.length > 1 ? [] : bigCarry()))] : []), ...carryGo(n)], []]]];
};
const bigCarry = () => { let at = null; return [call((run) => { const s = run.init; at = [s.x, s.y]; return [fu('_aruku', s.x + 5, s.y + 0.6, 'left'), ['move', 'fu', [[s.x + 1.8, s.y + 0.3]], { speed: 3 }], fu('_kuwae', s.x + 1.8, s.y + 0.3, 'left')]; }), rustle, hush(1100), ...gone('fu')]; }; // 1人の 時は、フウラが 片側を くわえる
const MISS = ['ここでは、ないらしい。', '大きさは、合っている。\n……滑り落ちた。', '羽の色が、ちがう。'], fails = new WeakMap();
const slip = (x) => call((run) => { const n = (fails.get(run.init.char) || 0) + 1; fails.set(run.init.char, n); return [sfx('c18d_su'), hush(500), ...N(MISS[(n - 1) % 3]), ...(n === 3 ? crew(['no'], S(NO, '重さは、合ってた。\n……腰に来た。')) : [])]; });
export const hatGift = () => hand18(G.su, I.su, S(HN, '八つ目が、あった。\n……大きさが、頭だったから。', '卵は、乗せないでよ。'), 'c18d_side');
const allBack = () => [hush(900), ...N('巣は、七つとも、枝にある。\n一つも、鳴かない。'), ['call', (run) => { run.world.su18all = { ...(run.world.su18all || {}), [run.owner.char.id]: run.world.now() }; }], ...mark(K.sall), ...crew(['hk'], [hatGift()])];
const putBack = (n) => [['call', (run) => run.world.play18d?.setCarry(run.world, run.init, 0)], ['flag', K[`s${n}`]], ['sync'], rustle, hush(700), ...(n === 6 ? crew(['no', 'hk'], [...S(NO, 'これで、いいのか。落ちそうだぞ。'), ...S(HN, '前から、こうなんでしょ。')]) : []), ...(n === 7 ? crew(['no', 'hk'], [...S(NO, '……隣が、いたんだな。'), ['face', 'hk', 'up'], hush(2600)]) : []), call((run) => (SX.every((k) => run.owner.char.flags[k]) && !run.owner.char.flags[K.sall] ? allBack() : []))];
const home = (n) => (x) => {
  if (n < 10 && x.flag(K[`s${n}`])) { if (SX.every((k) => x.flag(k)) && !x.flag(K.sall)) return allBack(); return x.flag(K.snext) ? N('ふちに、枝が一本、足されている。\n切り口が、新しい。') : N(n === 6 ? 'すき間だらけの巣だ。\n落ちては、いない。' : '巣が、枝にある。'); }
  const text = n === 0 ? [] : N(HOMET[n]), has = carried(x); if (!has) return text;
  return [...text, ['choice', '', ['ここに置く', 'ここではない'], [has === n ? putBack(n) : [slip(x)], []]]];
};
// 次の 日（もう一度 来ると）: 遊んで いる 間は 10分 たってから・入り直した 後は すぐ
const nextDay = (x) => { const w = x.here?.world, id = x.here && (w.hostOf?.(x.here.s) || x.here.s).char?.id, t = w?.su18all?.[id]; if (!x.flag(K.sall) || x.flag(K.snext) || (t !== undefined && w.now() - t < 600000)) return []; return [['flag', K.snext]]; };

// ───── より道2 旅じたく ─────
const TK = FK.tokei, NU = FK.nuno, AR = FK.arai, HI = FK.hi;
const begin = (x) => {
  if (x.flag(K.tport)) return S(TK, '……動いたか。', 'そうか。');
  if (x.flag(K.t0)) return [...S(TK, 'これを、渡してくれ。\nあの時計に合うのは、これだけだ。')];
  return [...S(TK, '風が一回。四秒だ。\n……計ってた。', 'いつでも、出られる。'), hush(1500), ...S(TK, '……出方が、分からん。'), ...crew(['hk', 'no'], [...S(HN, '呼んでもらうの。外の人に。\n返事したら、行ける。'), ...S(TK, 'うちのは、呼ばんよ。', 'ここにいると、知らないんだ。'), hush(2000), ...S(TK, '……あんたらは、外へ、\n行けるんだったな。'), ['choice', '', ['用を、聞く', '今は、やめておく'], [[rustle, ...S(TK, 'これを、渡してくれ。\nあの時計に合うのは、これだけだ。'), ...S(NO, '手紙は、いいのか。'), ...S(TK, 'それが、手紙だ。'), hush(1100), ['face', 'no', 'left'], hush(900), ...S(NO, '……三軒だな。'), ...mark(K.t0)], []]]])];
};
// カモメ港
const gamon = [...S(GM, '止まった時計を持った人なら、\n毎朝、来とるぞ。', '船の時刻を見て、帰って行く。\n三十年、な。')];
const tm = (art) => man('tomatta', 23.5, 44.5, 'right', art); // 時計を にぎる → 笑って、ぼうしを 深く
const tomatta = (x) => {
  if (x.flag(K.tcall)) return S(TOMATTA18, '動いてます。……直されるので、\n四分、遅らせてます。'); if (x.flag(K.tport)) return S(TOMATTA18, '……それしか、ないですね。');
  if (!x.flag(K.t0)) return S(TOMATTA18, '今、何時ですか。', '……いえ、いいんです。\nこれ、三時十分なので。');
  return crew(['sp', 'no'], [...S(TOMATTA18, '今、何時ですか。'), ['face', 'sp', 'left'], hush(1300), ...S(TOMATTA18, '……いえ、いいんです。\nこれ、三時十分なので。'), rustle, hush(2600), ['hideNpc', 'c18d_tomatta'], ['hideNpc', 'c18d_tomatta_f'], tm('_nigiru'), hush(1400), ...S(TOMATTA18, 'この、磨き方。', '……まだ、怒ってますか。\nぬらした事。'), ...S(NO, '夜中に、工具を背負って、\n出て来た。'), hush(900), tm('_fukaku'), hush(1100), ...S(TOMATTA18, '何と、呼べば、いいでしょう。\n三十年も、呼んでないのに。'), free(['いつもの、呼び方で', 'どなってやれ', '時計の話を'], [[], [], []], 0), ...S(TOMATTA18, '……それしか、ないですね。'), ...mark(K.tport), ...gone('tomatta'), ['hideNpc', 'c18d_tomatta', false], ['hideNpc', 'c18d_tomatta_f', false]]);
};
// その 夜（しおり場）
const [EX, EY] = c(ED.watch), seatX = (i) => ED.chairs.x + ED.chairs.dx * i + 0.5, SY = ED.chairs.y + 0.4;
const callNight = () => [
  ['bgm', null], fadeOut, ['guestHide', true], toTime('night'), NIGHT, ['teleport', W3.edge, EX, EY + 0.4, 'down'], ['hideNpc', 'c18c_mohei_e'], ['hideNpc', 'c18c_namari_e'], man('mohei', seatX(4), SY, 'down', '_sit'), man('tokei', seatX(5), SY, 'down', '_sit'), prop('bg', 'kaban', seatX(5), SY + 0.1, { lift: 0.35 }), sp(EX - 1.4, EY + 0.2, 'down'), no(EX + 1.6, EY + 0.2, 'down'), hk('', EX + 2.9, EY + 0.5, 'down'), ['look', seatX(5), SY], fadeIn, hush(1700), sfx('c18a_call'), hush(900), names18(), hush(4000),
  far('ゼンジ。'), hush(1500), man('tokei', seatX(5), SY, 'up', '_sit'), hush(3000), far('時計、動いたよ。'), hush(1500), man('tokei', seatX(5), SY, 'down', '_sit'), hush(4000), far('……四分、遅れてるけど。'), hush(2600), ...S(TK, '四分だと。'), man('tokei', seatX(5), SY + 0.4, 'down'), prop('bg', 'kaban', seatX(5) + 0.4, SY + 0.5, { lift: 0.3 }), sfx('c18a_rin'), hush(900), ...S(TK, 'さわるな。今、行く。'), ...gone('tokei', 'bg'), ['guestHide', true], hush(3000), ['face', 'mohei', 'right'], ...S(MH, '……早かったな。'), lookAll(EX + 1, EY + 0.4, folk([EX, EY + 0.4], [EX + 2.9, EY + 0.5], [EX + 1.6, EY + 0.2]), 'talk'), ...S(HN, '四分、待てなかったね。'),
  ...mark(K.tcall), fadeOut, ...gone('mohei', 'sp', 'no', 'hk'), ['hideNpc', 'c18c_mohei_e', false], ['hideNpc', 'c18c_namari_e', false], ['look'], NOW, ['bgm', 'resume'], fadeIn, obj(),
];
// 布屋（来年に する）
const nuno0 = () => [...S(NU, 'うちは、いいよ。読んでないもの。'), ...S(AR, 'わたしは、行くよ！'), ...S(NU, '行ってどうすんのさ！\nひざが、悪いのに！'), ...S(AR, '読まないで、どうすんのさ！'), hush(1300), ...S(NU, '……外の青いのは、こんな色かい。'), ...crew(['no'], [...S(NO, 'どんな色が、いい。'), ...S(NU, '見た事、ないから、聞いてるんだよ。')]), ['flag', K.tb0]];
const isaki = () => [...S(IS, '切れ端？　持って行け。\n青なら、山ほどある。', '洗うと、色が落ちるぞ。\n……海で洗うからな。'), rustle, ['flag', K.tao]];
const nuno1 = () => [rustle, hush(1500), ...S(NU, '……しおっからい。'), ...S(AR, 'かしな！　洗ってやる！'), ...S(NU, '洗うんじゃないよ！'), hush(900), sfx('c18a_rin'), hush(3000), sfx('c18c_sen'), hush(3000), ...S(NU, '同じ、においだ。'), sfx('c18c_sen'), hush(900), ...S(NU, '来年にするよ。'), ...S(AR, '何を！'), ...S(NU, '読むのを！　行くのは、その次！'), ...S(AR, 'わたしゃ、六十八だよ！'), ...S(NU, '知ってるよ！　二つ上だろ！'), hush(1500), ...S(NU, '……たのしみは、一年に、一つで\nいいんだ。長く、もつから。'), ...mark(K.tb)];
// 灯の番の 人（残る）
const hi0 = () => [...S(HI, 'この花がね。何て花か、\n分かれば、いいんだが。'), ['flag', K.tc0]];
const chizu = () => [...S(CZ, 'この花は、ホシフル村の\n土手だけに、咲くんです。'), ['flag', K.tch]];
const post = S(PO, '土手の家じゃな。', '手紙が来ると、わしが読む。\n……返事も、わしが書く。');
const dt = (art, dir = 'right') => man('dote', 22.5, 112.5, dir, art); // 紙を 見る → かまどの 方へ → 真っ黒な 手で 渡す
const dote = (x) => {
  if (x.flag(K.tc)) return S(DOTE18, '灯が、向こうにも、見える気が\nするんです。……星ですけど。'); if (x.flag(K.tte) || !x.flag(K.tc0)) return S(DOTE18, '……うちも、毎晩、同じ時に、\n灯を消すんです。わけは、聞いても。');
  return crew(['sp'], [rustle, ['hideNpc', 'c18d_dote'], ['hideNpc', 'c18d_dote_n'], dt('_kami'), hush(3000), ...S(DOTE18, 'これ、……わたしです。', 'すすが落ちなくて、しかられた。\nそれだけ、覚えてる。'), ...S(SP, '灯の番を、してる人が、\n持ってたの。'), ...S(DOTE18, '灯の番。'), hush(1300), ...S(DOTE18, '……うちも、毎晩、同じ時に、\n灯を消すんです。わけは、聞いても。'), dt('', 'up'), tap, hush(700), tap, hush(1500), dt('_sumi'), rustle, hush(900), ['flag', K.tte], hush(700), ...gone('dote'), ['hideNpc', 'c18d_dote', false], ['hideNpc', 'c18d_dote_n', false]]);
};
const hi1 = () => [rustle, hush(2300), ...S(HI, 'おい。……わしより、大きいぞ。'), hush(4000), ...crew(['no', 'sp'], [...S(NO, '行くか。呼んでもらえる。'), ...S(HI, 'いや。残るよ。', 'わしが行ったら、夜に、\n灯をへらす者が、いない。'), hush(2000), ...S(HI, '……毎晩、同じ時に、消すって\n言ったかい。'), ...S(SP, 'うん。'), ...S(HI, 'そうか。じゃあ、遅れられんな。'), rustle, hush(1700), ...mark(K.tc)])];
const apron = () => [hand18(G.maekake, I.maekake, S(NU, '取りに来ない人が、いてね。\n四十二年、しまってある。', '来たての年に、作ったんだ。\n……小さくなったろうから、あげるよ。'), 'c18d_side'), ['flag', K.tdone]];
const mine = (x, f) => !!x.c?.flags?.[f];
// 前からの 人の 所で 始まる 段（印が つく・手がかり）。story-c18d-side.js が、ほかの 話より 先に 出す（id → 今 する 話・無い 時は null）
export const QUEST18D = {
  harbor_master: (x) => (x.flag(K.t0) && !x.flag(K.tport) ? gamon : null), c18b_x_isaki: (x) => (x.flag(K.tb0) && !x.flag(K.tao) ? isaki() : null), c15a_chizu: (x) => (x.flag(K.tc0) && !x.flag(K.tch) ? chizu() : null), c8rd_last_host: (x) => (x.flag(K.tch) && !x.flag(K.tte) ? post : null),
  c18c_t_nuno: (x) => (!x.flag(K.t0) ? null : !x.flag(K.tb0) ? nuno0() : x.flag(K.tao) && !x.flag(K.tb) ? nuno1() : !x.flag(K.tb) ? S(NU, '見た事、ないから、聞いてるんだよ。') : x.flag(K.tcall) && x.flag(K.tc) && !mine(x, G.maekake) ? apron() : null),
  c18c_t_hi: (x) => (!x.flag(K.t0) ? null : !x.flag(K.tc0) ? hi0() : x.flag(K.tte) && !x.flag(K.tc) ? hi1() : !x.flag(K.tc) ? S(HI, 'この花がね。何て花か、\n分かれば、いいんだが。') : null),
};

// ───── より道3 大息づまり ─────
const tried = new WeakMap();
const fightO = () => [call((run) => { const ch = run.init.char; tried.set(ch, (tried.get(ch) || 0) + 1); return fight18b(C18D_BATTLE.ooiki); }), call((run) => { tried.delete(run.init.char); return run.owner.char.flags[K.oo] ? [] : firstWin(); })];
const erimaki = () => hand18(G.erimaki, I.erimaki, S(TG, '幹に落ちてた羽で、ぬいました。\n……もどる針で、です。'), 'c18d_side');
const firstWin = () => [...mark(K.oo), sfx('c18a_exhale'), hush(8000), sfx('c18d_fue'), hush(900), ...crew(['no'], [...S(TG, '今、……吐きませんでした？'), ...S(NO, '寝言だろ。')]), erimaki(), ['call', (run) => run.say(`★ ${run.owner.char.name}は、称号「大息ぬき」を手に入れた！`)]];
const askO = (x) => ['choice', '', ['行く', '準備をしてから', 'やめておく'], [[fightO()].flat(), [], []]];
const ooiki = (x) => { // 根の すき間・ツギ（1階）
  if (!x.flag(C.act4)) return N('根が、すき間なく、からんでいる。'); const n = tried.get(x.c) || 0; if (x.flag(K.oo)) return [...N('根の奥で、低い音がする。'), askO(x)];
  return [...(n ? S(TG, n > 1 ? '……やめないですよね。' : '下は、やめた方が、いいです。') : S(TG, '下で、音がするんです。', '息、じゃないです。\nいびき、です。')), askO(x)];
};
export const erimakiLeft = (x) => (x.flag(K.oo) && !mine(x, G.erimaki) ? [erimaki()] : null);

export const yoriScripts18d = (on) => ({
  ...Object.fromEntries(LOST18D.map((q) => [`c18d_lost_${q.n}`, on(lost(q.n))])), ...Object.fromEntries([...HOME18D.map((q) => q.n), 11, 12, 13, 14, 15, 16, 17].map((n) => [`c18d_home_${n}`, on(home(n))])), c18d_snext: on(nextDay),
  c18d_t_zenji: on(begin), c18d_t_tomatta: on(tomatta), c18d_t_zenji_h: on(() => S(TK, '外の一日は、長い。\n晩飯が、二人分だからだな。')), c18d_t_dote: on(dote), c18d_ooiki: on(ooiki),
  c18d_tabi_event: Object.assign(on((x) => (x.flag(K.tport) && !x.flag(K.tcall) ? [...S(TK, 'いつでも、出られる。'), ['choice', '', ['夜を待つ', 'まだ歩く'], [callNight(), []]]] : [])), { late: callNight }),
});
export const YORI18D_STORY = ['c18d_tabi_event'];
void ZENJI18; void mv; void TN; void FN; void next; void W; void cloth; void carryGo;
