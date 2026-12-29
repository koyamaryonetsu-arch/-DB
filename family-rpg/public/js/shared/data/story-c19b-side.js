// 第6部 第2章 第2幕の 台本 6（物語の 係）: 人の 一言・店・調べられる 物・前からの 人の 一言 ※ ネタバレ注意（docs/part6/serifu-c19b.txt）
//   前からの 人は 前の 台本を 包む（story-c19a-side.js と 同じ 考え）: 前からの 用事（印が つく 話・えらぶ 所・店・品）が ある 時は 先に それ → より道の 包み → 今の 一言
//   ★ 空いて いる いす・「いつもの分」・ふいごの ぬい目・灯の 板の こげは、だれにも 言わせない
import { C19A } from '../maps/c19a-flags.js';
import { C19B_SHOP } from '../maps/c19b-flags.js';
import { C19A_SHOP } from '../maps/c19a-flags.js';
import { DOTE18 } from '../maps/c18d-names.js';
import { SHOPS } from './shops.js';
import { oldQuest18, questNow18b } from './story-c18b-side.js';
import { QUEST18D } from './story-c18d-yori.js';
import { hadashiYori, shioYori, kagoYori, toujiYori, mimiLeft, maekakeLeft } from './story-c19b-yori.js';
import { S, N, E, owari, SP, NO, CZ, OR, KP, SV, DK, GM, HN, KG, SE, KO, TW, MH, FK, TG, SH, C, K, W, SA, SI, KA, HD, TJ, YD, OK, PB, hush, sfx, call, next, mark, crew, tap, TE, thing19, gone, sndB } from './story-c19b-kit.js';

const inMap = (x) => x.here?.s?.map, half = (f) => f(C.oto) || f(C.kemuri);
const AT = { act2: (f) => f(C.act2), half: (f) => half(f), start: (f) => f(C.start), asa: (f) => f(K.asa) };
const line = (who, t) => (typeof t === 'string' ? S(who, t) : t), cyc = (x, key, who, l) => next(x, key, l.map((t) => line(who, t)));
const say = (id, who, l) => (x) => { const hit = l.find(([k]) => AT[k](x.flag)); return hit ? cyc(x, `19b:${id}:${hit[0]}`, who, hit.slice(1)) : null; }, note = (id, l) => say(id, null, l);
// 手だけで 話す 人（通す 前の 音の 島）: 話した 人の 上に、手の 形の 絵
const teOnly = (x, n, ...more) => { const s = x.here?.s, X = (s?.x ?? 0), Y = (s?.y ?? 0); return [thing19('te', PB.te(n), X, Y - 0.9, { lift: 1.7 }), hush(1500), ...gone('te'), ...more]; };
const shizukani = (x) => teOnly(x, 5, tap, hush(500), tap, hush(700));

// ───── 音の 島・夕けむりの 島の 人 ─────
const TI = 'おはよう、', shio = (x) => shioYori(x) || shioSay(x), shioSay = (x) => (x.flag(C.oto) ? cyc(x, '19b:shio', SI, ['おは……よう。\n合ってる？', '言うほどの事が、ないんだよ。\n……四十年ぶりなのに。']) : shizukani(x));
const kago = (x) => kagoYori(x) || (x.flag(C.oto) ? S(KA, '布が、余ってね。\n着る物に、するしかない。') : shizukani(x)), hadashi = (x) => hadashiYori(x) || (x.flag(K.tend) ? (x.flag(C.oto) ? cyc(x, '19b:hd', HD, [`${TI}石。`, 'わっ！　……わっ！\n……ほんとだ。返って来ない。']) : S(TE, `${TI}{t2}。`)) : x.flag(C.oto) ? S(HD, 'わっ！　……わっ！\n……ほんとだ。返って来ない。') : shizukani(x));
const sae = (x) => {
  const f = x.flag; if (!f(C.oto)) return f(K.po) && !f(K.qo) ? [...[0, 1, 2, 3].flatMap(() => [tap, hush(520)]), sfx('c18a_cloth'), hush(1200), ...mark(K.qo)] : [hush(900), sfx('c18a_cloth'), hush(900)];
  if (f(K.po) && !f(K.qo)) return [...S(SA, '……五つ目だけ、音が、ちがった。'), hush(900), ...S(SA, '毎朝。……百、九十八。'), ...mark(K.qo)];
  if (f(C.act2)) return [...S(SA, '……あの人、足音が、大きいね。'), hush(1500)];
  return cyc(x, '19b:sae', SA, ['日が暮れると、まだ、\nすわりに行く。', '耳は、当てない。']);
};
const touji = (x) => {
  const f = x.flag, k = f(C.kemuri), who = k ? TJ : YD, heal = [['heal']];
  if (f(K.pk) && !f(K.qk)) return [...heal, ...S(who, 'よく食べる人でした。'), hush(1500), sfx('c15b_rustle'), hush(900), ...S(who, '糸くずを、拾って行く人でした。'), hush(1500), ...mark(K.qk)];
  if (!k) return [...cyc(x, '19b:tj0', YD, ['そこの、すみは、すべります。', 'お代わりは。']), ...heal];
  const talk = [...cyc(x, `19b:tj${f(C.act2) ? 2 : 1}`, TJ, [...(f(C.act2) ? ['けむりが、海の方へ、\n行きました。昨日は、山へ。'] : []), '朝が、早いんです。\n……毎日、来るんですね。', 'うちのは、しょっぱかった。\n四十年も。', 'わんを、一つ、へらしました。\nいつもの分は、そのままで。']), ...heal]; return toujiYori(x, talk) || talk;
};
// ハルカ: いる 地図ごと（音の 島の 前は 何も 言わない）。ノクト・スピカ・相棒の 一言も ここで
const haruka = (x) => {
  const f = x.flag, m = inMap(x); if (f(C.act2)) return cyc(x, '19b:hk9', HN, ['お茶、熱かった。', '冷めてからじゃ、だめなの。\n……お茶。', N('針が、一本。\n糸が、新しい。')]);
  const kata = half(f) ? ['次も、つめで、やる。'] : [], s = x.here?.s;
  if ([W.o1, W.o2, W.o3].includes(m)) return f(C.oto) ? cyc(x, '19b:hko1', HN, ['……いっしょに聞いた？\nわたしは、手だけ、見てた。', ...kata, S(NO, '寝言で、返事されなくて、\nすむな。')])
    : cyc(x, '19b:hko0', HN, [[tap, hush(1300)], crew(['no'], [hush(1500), tap, hush(900)]), crew(['sp'], [hush(700), call((run) => { const q = run.init; return [thing19('te', PB.te(2), q.x, q.y - 0.4, { lift: 1.6 })]; }), tap, hush(1700), ...gone('te')]), [...N('{buddy}は、口を、しっかり\n閉じている。鼻が、鳴った。'), ...(s ? [owari('……なった', s.x + 2, s.y - 2), hush(1600)] : [])]]);
  if ([W.k1, W.k2, W.k3].includes(m)) return f(C.kemuri) ? cyc(x, '19b:hkk1', HN, ['……わん、持って帰る所だった。', ...kata]) : cyc(x, '19b:hkk0', HN, ['座っていい所か、\nいつも、分かんないんだ。', S(NO, 'あの匂いは、だれにも、\n言うな。……言ってないか。'), S(SP, '全部の家の人に、\nおやすみって言うと、朝になる。'), N('{buddy}が、えんとつを、\n一本ずつ、かいで回っている。')]);
  return cyc(x, '19b:hks', HN, ['しわ、こわくない。\nまっすぐ、来るもん。', ...kata]);
};
const okumi = (x) => {
  const f = x.flag, id = SHOPS[C19B_SHOP] ? C19B_SHOP : C19A_SHOP, shop = [['shop', id]];
  if (!f(C.oto)) return [...(f(K.mise) ? [hush(500), tap, hush(420), tap, hush(420), tap, tap, hush(600)] : [sfx('c18a_creak'), hush(1500), ...N('値段は、指の数。\n親指は、千。'), ...mark(K.mise)]), ...shop, sfx('c18a_creak'), hush(600)];
  const thanks = S(OK, 'ありがとうございますっ。\n声が、余ってるんです。'); if (!f(K.koe)) return [sfx('c18a_cloth'), hush(900), sfx('c18a_inhale'), hush(1300), ...S(OK, 'いらっしゃいませっ！', '……ああ、長かった。\n七回、くしゃみを、飲みました。'), ...mark(K.koe), ...shop, ...thanks];
  return [...cyc(x, `19b:ok${f(C.act2) ? 1 : 0}`, OK, [...(f(C.act2) ? ['たらいに、帆を付けました。\n……はい。落ちました。逆へ。'] : []), '指では、値切られました。\n口なら、負けません。']), ...shop, ...thanks];
};
const seto = (x) => cyc(x, `19b:seto${x.flag(C.act2) ? 1 : 0}`, SE, x.flag(C.act2) ? ['灯は、点いております。', '……点いて、おります。'] : ['今日は、火が、よく立ちます。', '油は、多めでも、困りません。']);

// ───── 調べられる 物 ─────  o(…) … 1回に 1つずつ
const o = (...l) => () => N(...l), turn = (id, ...l) => (x) => cyc(x, `19b:x:${id}`, null, l.map((t) => N(t))), af = (k, a, b) => (x) => (x.flag(k) ? b : a)(x), KOYOMI0 = o('毎日、めくってある。\n日は、合っている。');
const LOOK = {
  arau: o('すその方が、同じ向き。\nさわると、固い。'), mihon: o('札が、下がっている。\n「のばすな」。'), abura: o('灯の、すぐ横にある。\n床の、丸い跡は、向こうだ。'), hi: af(C.act2, o('横に、板が一まい。\n風の来る方に、立ててある。'), o('横に、板が一まい。\n風の来る方に、立ててある。')), ita: turn('ita', '横に、板が一まい。\n風の来る方に、立ててある。', '……板のふちが、手の形に、\nこげている。'),
  fune: o('手こぎの舟だ。\n底は、もう、かわいている。'),
  nuno: o('布が、少し、ふくらんで\n……しぼんだ。'), kessho: o('耳を当てると、さっきの声。\n少し、高い。'), dogu: o('柄に、布がまいてある。\n当たっても、鳴らない。'), togane: o('油が、さしてある。\n昨日も、おとといも。'), chawan: o('茶わんの下に、一まいずつ、\nフェルトが、しいてある。'), shirushi: o('金色の輪。\nふんだ所が、すりへっている。'),
  saeishi: (x) => (x.flag(C.oto) ? cyc(x, '19b:x:saeishi', null, [N('白い、塩の石。\n前に、すわった跡が、二つ。'), N('……跡に、花が、飛んで来ている。')]) : x.flag(K.o4) ? N('布は、無い。\n塩に、引きずった跡が、少し。') : N('布が、かけてある。\n……さわらない。')),
  tsunanuno: o('十二まい。\n一まいだけ、四つ折りの跡。'), tsubo: o('ふたが、開いている。\n中は、塩だ。'), ana_o: o('風が、通っている。\n遠くの、鐘が、一つ。'), hara: o('白い。歩くと、自分の足音が、\n一回だけ、する。'),
  kabe: o('れんがだ。\n戸が、見つからない。'), kutsu: o('新しい、わらが、しいてある。\nくつは、無い。'), yuuhi: o('ずっと、指二本ぶん、\n浮いている。'), maki: o('太い順に、積んである。'), koyomi: af(C.kemuri, KOYOMI0, o('今日の所に、丸。\n「洗い物」。')), itsumo: af(K.k4, o('湯気が、立っている。\nだれも、座っていない。'), o('「いつもの分」。\nふせて、いない。')),
  ent: o('中を、見上げた。\n丸い、青い空。'), nemoto: o('家は、無い。\n草が、生えはじめている。'), isu: (x) => N(x.flag('@night') ? '二つ。片方に、毛布。\n……夜つゆは、付いていない。' : '二つ。片方に、毛布。'), nabe: o('一つだけ、小さくなっている。\n人数は、もう、外れない。'), ana_k: o('風が、出て行く。\n遠くで、鳥の声が、二つ。'),
  aoi: o('目を細めても、青い。\n布では、ない。'), madoie: o('かけ金が、二つに、ふえている。'), tsuna: o('結び目が、二倍。'), dote: o('手ぬぐいに、石が、\nぬいこんである。'),
};
LOOK.hi = o('油が、ふちまで、入っている。'); // 灯そのもの（調べる 文は 台本に 無い ので 短く）
// ───── 前からの 人・物 ─────
const OVER = {
  c18c_t_arai: say('arai', FK.arai, [['asa', '干せば、三日で、かわいた。\n一日じゃ、体が、困るよ。']]), c18c_t_nuno: say('nuno', FK.nuno, [['asa', 'しわのまま、買って行った人が\nいるよ。……ものずきだねえ。']]), c18c_homori: say('homori', FK.homori, [['asa', '一度だけなら、ゆれも、する。', '……二度は、ないよ。']]), c18c_t_kassha: say('kassha', FK.kassha, [['asa', '綱が、ぎし、と言うんだ。\n……鳴る綱を、忘れとった。']]), c18c_t_ko: say('ko', FK.ko, [['asa', 'しわ、さわらせてもらった。\n海の方、向いてた。']]),
  c19a_t_tsugi: say('tsugi', TG, [['asa', 'わたし、結び目、練習してます。\n自分の指が、結べました。']]), c18c_t_mohei: say('mohei', MH, [['act2', '戸が、ひとりでに、開くんだ。\n客かと思って、六回、出た。'], ['asa', 'おかみは、もう、五はい食べない。\n足りてる、という顔だ。']]),
  c19a_t_towa: say('towa', TW, [['act2', '糸は、足ります。\n……手の方が、足りません。', [...S(TW, 'あの子の手は、よい手です。\n……大事に、していません。'), ...S(NO, 'だれに、似たんだ。'), hush(900), ...S(TW, 'さあ。')]], ['asa', '急いでいる顔は、玉に、\nうつります。', '足は、クガが、うるさいので。']]),
  c19a_t_kuga: (x) => { const f = x.flag; return f(C.act2) ? S(KG, '舟の綱を、三回、まき直した。\n風ってのは、面どうだな。') : half(f) ? cyc(x, '19b:kuga1', KG, ['つめは、短く切っとけ。\n……ハルカに、言っとけ。', '花が、二本になってる？\n……勝手に、ふえるんだ。']) : f(C.start) ? S(KG, 'しわは、真正面で受けろ。\n人の話と、同じだ。') : null; },
  c18a_orca_h: say('orca', OR, [['act2', '下がったか。……手のひら、\n一つぶん、だな。']]), c15a_chizu: say('chizu', CZ, [['act2', '四つ、入りました。\n真ん中が、空いてます。']]), c16a_doko: say('doko', DK, [['act2', '庭の子、羽、ふくらんだ。\nドコも、毛、ふくらんだ。']]), c17d_keeper: say('keeper', KP, [['act2', 'わらを、おさえる石を、\nひろって参りました。']]), c17d_ship: say('ship', SV, [['act2', '甲板の旗が、鳴ります。\nおもしろい、音です。']]), harbor_master: say('gamon', GM, [['act2', '札が、全部、裏返っての。\n裏も、同じ時刻じゃった。']]), c18b_x_hata: say('hata', KO, [['act2', 'もう、書けない。多すぎる。']]), c18c_t_yonaga_h: say('yonaga', SH.yonaga, [['act2', 'お茶が、冷めやすく、\nなりましたね。']]), c18d_t_dote: say('dote', DOTE18, [['act2', '手ぬぐい、一まい、行きました。\n……海の方へ。']]),
  c18d_x_shiro: note('shiro', [['act2', '息が、また一つ、深い。\nはしの羽が、一まい、開いた。']]), c18d_x_fuura_t: note('fuura', [['act2', '屋根の、青い線の方を、\n見ている。足が、浮いている。'], ['half', '羽を、広げかけた。\n……たたんだ。']]), c19a_x_hatake_h: note('hatake', [['act2', '石の印が、多すぎて、\n数えるのを、やめている。']]), c18a_x_tools: note('tools', [['act2', 'かいが、できている。\n次は、細長い、何か。']]), c18a_x_board: note('board', [['act2', '札が、全部、ひもで、\nしばってある。']]),
  c18a_x_chart: (x) => { const l = [...(x.flag(C.oto) ? ['「なあに」。\nハテナは、付いていない。'] : []), ...(x.flag(C.kemuri) ? ['「おそまつさま」。\nわんの絵が、一つ。'] : [])]; return l.length ? cyc(x, `19b:x:chart${l.length}`, null, l.map((t) => N(t))) : null; },
};
// ───── つなぎ ─────  前の 台本に 用事（印・えらぶ 所・品・店）が ある 時は、それを 先に
const BUSY = (q) => !['say', 'sfx', 'wait'].includes(q[0]), run0 = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
const wrap = (prev, id) => (x) => {
  if (!x.flag(C19A.act1)) return run0(prev, x); if (questNow18b(id)(x) || oldQuest18(id)(x) || QUEST18D[id]?.(x)) return run0(prev, x);
  const now = OVER[id](x); if (!now) return run0(prev, x); const old = run0(prev, x); if (old.some((s) => s[0] === 'flag')) return old;
  return !old.some(BUSY) ? now : [...now, ...(id !== 'c15a_chizu' && old.some((s) => s[0] === 'choice') ? old : old.filter(BUSY))];
};
export function applySide19b(SCRIPTS) { for (const id of Object.keys(OVER)) { const prev = SCRIPTS[id]; if (prev) SCRIPTS[id] = Object.assign(wrap(prev, id), typeof prev === 'function' ? prev : {}); } }
export const sideScripts = (on) => ({
  ...Object.fromEntries(Object.entries(LOOK).map(([k, f]) => [`c19b_x_${k}`, on(f)])),
  c19b_t_haruka: on(haruka), c19b_t_shio: on(shio), c19b_t_hori: on(shioSay), c19b_t_kago: on(kago), c19b_t_hadashi: on(hadashi), c19b_t_sae: on(sae), c19b_t_touji: on(touji), c19b_t_okumi: on(okumi), c19b_t_seto: on(seto),
});
void E; void sndB;
