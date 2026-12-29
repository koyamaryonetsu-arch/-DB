// 第6部 第2章 第1幕の 台本 6（物語の 係）: 人の 一言・店・調べられる 物・前からの 人の 一言 ※ ネタバレ注意（docs/part6/serifu-c19a.txt）
//   前からの 人は 前の 台本を 包む: 前からの 用事（印が つく 話・えらぶ 所・店・品）が ある 時は 先に それ → より道の 包み → 今の 一言
//   ★ 天井の つぎ・棚の 茶わん・書きかけの 札・白い 花が だれの・何の 物かは、だれにも 言わせない
import { C19A_SHOP } from '../maps/c19a-flags.js';
import { C18B_SHOP } from './items-c18b.js';
import { SHOPS } from './shops.js';
import { questNow18b, oldQuest18 } from './story-c18b-side.js';
import { quiet18d } from './story-c18d-side.js';
import { QUEST18D, erimakiLeft } from './story-c18d-yori.js';
import { hakobeYori, kanmuriLeft, tsuyuYori, akariLeft, toyoHint, okumiHint, OFFER19 } from './story-c19a-yori.js';
import { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, HN, KG, SE, KO, MD, TW, HT, MH, FK, TG, SH, C, C4, K, K4, W, KS, HB, HK1, OB1, NM1, TY, TU, OK, hush, call, next, mark, crew } from './story-c19a-kit.js';

const inMap = (x) => x.here?.s?.map, half = (f) => f(C.tane) || f(C.ame);
const AT = { act1: (f) => f(C.act1), half: (f) => half(f), start: (f) => f(C.start), mae: (f) => f(C4.act4) && !f(K.neta) };
const line = (who, t) => (typeof t === 'string' ? S(who, t) : t), cyc = (x, key, who, l) => next(x, key, l.map((t) => line(who, t)));
const say = (id, who, l) => (x) => { const hit = l.find(([k]) => AT[k](x.flag)); return hit ? cyc(x, `19:${id}:${hit[0]}`, who, hit.slice(1)) : null; }, note = (id, l) => say(id, null, l);

// ───── 船着き場・島の 人 ─────
const kuga = (x) => { const f = x.flag; return cyc(x, `19:kuga:${f(C.act1) ? 2 : half(f) ? 1 : 0}`, KG, f(C.act1) ? ['あと、二つ、だったな。\n薬は、足りる。', '行け、と言ってから、舟が見えなく\nなるまで、けっこう、長えんだな。'] : half(f) ? ['へりの、鳴り方が変わった。\n水が、軽くなったんだ。', '長ぐつか。……おれのじゃ、\nねえよ。'] : f(C.start) ? ['動く物を、見てると、酔う。\n……四十年ぶりだからな。'] : ['けが人を、出すな。\n……出たら、持って来い。']); };
const hakobe = (x) => {
  const f = x.flag; if (!f(K.t4)) return cyc(x, '19:hb0', KS, ['ふまないで。', '……そこは、いい。']); const q = kanmuriLeft(x) || hakobeYori(x); if (q) return q;
  if (f(K.pt) && f(C.tane) && !f(K.ht)) return [...S(HK1, '前に、いた人。', '草を、ふまない人だった。'), ...S(NO, 'どこへ、行った。'), ...S(HK1, '次。'), ...mark(K.ht)];
  if (f(C.act1)) return cyc(x, '19:hb3', HK1, ['種が、一つ、もどって来た。\n……ちがった。', '水は、朝。', '風があると、草が、逃げる。\n抜きにくい。', ...(f(K.ht) ? ['前に、いた人。'] : [])]);
  if (f(C.tane)) return cyc(x, '19:hb2', HK1, ['水は、朝。', '札は、もう、要らない。\n……杭にする。', '風があると、草が、逃げる。\n抜きにくい。', ...(f(K.ht) ? ['前に、いた人。'] : [])]);
  return cyc(x, '19:hb1', HB, ['穴は、あっち。', '名前を、思い出せないんじゃない。\n知らない。花の名前だから。']);
};
const toyo = (x) => {
  const f = x.flag; if (!f(K.a3)) return S(OB1, 'ぬれますよ。……もう、\nぬれてますね。'); if (!f(C.ame)) return cyc(x, '19:ty1', TY, ['上は、よく降ります。\n……下も、降りますけど。', '耳を、すますと、ねむれます。\nすまさなくても、ねむれます。']);
  const q = akariLeft(x) || toyoHint(x); if (q) return q;
  if (f(K.pa) && !f(K.ha)) return [...S(TY, '前に、いた人です。', 'お名前は、聞きそびれました。'), hush(900), ...S(TY, '……四百六日も、いたのに。'), ...S(NO, 'どこへ、行った。'), ...S(TY, '次へ。'), ...mark(K.ha)];
  return cyc(x, '19:ty2', TY, ['洗濯物が、かわくんです。\n……早くて、落ち着きません。', '昨日は、三時間、ねむれました。\nツユは、十時間。', ...(f(K.ha) ? ['前に、いた人です。'] : [])]);
};
const tsuyu = (x) => {
  const f = x.flag; if (!f(K.a3)) return S(NM1, '左に、たおすと、右が道。\n右に、たおすと、左が道。'); if (!f(C.ame)) return cyc(x, '19:tu1', TU, ['左に、たおすと、右が道。\n右に、たおすと、左が道。', '今、二まい目の板。\n音で、分かる。']);
  const q = tsuyuYori(x); if (q) return q; const HI = [...S(TU, '日、毎日、来るの？'), ...S(SP, '来るよ。たまに、休む。'), ...S(TU, 'じゃあ、休みの日に、寝る。')], ME = 'じっと見たら、怒られた。\n……目が、緑になった。';
  return cyc(x, `19:tu2${f(C.act1) ? 'a' : ''}`, TU, f(C.act1) ? ['歩くと、わたしも、かわいた\n音がするようになった。', HI, ME] : [HI, ME]);
};
// ハルカ: いる 地図ごと
const haruka = (x) => {
  const f = x.flag, m = inMap(x); if (f(C.act1)) return cyc(x, '19:hk9', HN, ['上出来、だって。', '……三十二は、多いんだ。']);
  const kata = half(f) ? ['二つ目は、うまくやる。\n……一つ目も、うまくやったけど。'] : [], T = [W.t1, W.t2, W.t3].includes(m), A = [W.a1, W.a2, W.a3].includes(m);
  if (T) return cyc(x, `19:hkt${f(C.tane) ? 1 : 0}`, HN, f(C.tane) ? ['あの札、見た？　……見てないなら、\nいい。', ...kata, S(SP, 'みんな、ちがうって、\n書いてあったね。')] : ['四十年、同じ事してると、\n背中、ああなるんだ。', '……トワは、まっすぐだったな。', S(NO, '石の上は、せまかったな。')]);
  if (A) return cyc(x, `19:hka${f(C.ame) ? 1 : 0}`, HN, f(C.ame) ? ['腕、まだ、しびれてる。', ...kata, S(SP, '静かだと、おなかの音、\n聞こえるね。')] : ['ねむれないのは、知ってる。\nねかせ方は、知らない。', S(NO, 'どの服も、同じ重さになった。')]);
  return cyc(x, '19:hks', HN, ['酔ってない。……下、見なきゃ、\n平気。', ...kata]);
};
const okumi = (x) => {
  const f = x.flag, shop = call(() => (SHOPS[C19A_SHOP] ? [['shop', C19A_SHOP], ...S(OK, 'お釣りは、箱から。\n……今、手が、はなせないので。')] : SHOPS[C18B_SHOP] ? [['shop', C18B_SHOP]] : []));
  if (!f(K.mise)) return [...crew(['no'], [...S(OK, '一番乗りだと、思ったのに。', 'ツギが、行って来いって。\n切れ端を売る相手が、ほしいんです。'), ...S(NO, '自分で来ればいい。'), ...S(OK, 'わたし、泳げないんです。'), ...S(NO, '……それで、たらいか。'), ...S(OK, 'だから、絶対に、落ちません。'), hush(2000), ...S(OK, '……いらっしゃいませ。'), ...mark(K.mise)]), shop];
  const pre = okumiHint(x) || (f(C.act1) ? cyc(x, '19:ok2', OK, ['海が、ゆれたんです。昨日。\n……はい。落ちました。', '足、着きました。ここ。']) : cyc(x, '19:ok1', OK, ['手が、ふさがってるので。\n勝手に、見て下さい。', ...(f(C.ame) ? ['ツギに、自慢します。\n雨を、見たって。'] : [])])); return [...pre, shop];
};
const towa = (x) => cyc(x, '19:tw', TW, ['五はい目、だそうです。\n……数えられていました。', [...S(TW, '二つで、三十二。\n後の二つも、三十二なら、'), hush(1000), ...S(TW, '……いいえ。急がせると、\n目が、あらくなります。')], 'ねている間に、手が、\nきれいになっていました。']);
const tsugiSay = (x) => cyc(x, '19:tg', TG, ['セトさんの、ぬい目。\n……教わった人が、いるはずです。', 'おかみのとは、ちがいます。\nもっと、古い、ぬい方です。']), tsugi = (x) => erimakiLeft(x) || tsugiSay(x);

// ───── 調べられる 物 ─────  o(…) … 1回に 1つずつ・after(旗, 前, 後)
const o = (...l) => () => N(...l), turn = (id, ...l) => (x) => cyc(x, `19:x:${id}`, null, l.map((t) => N(t))), af = (k, a, b) => (x) => (x.flag(k) ? b : a)(x);
const LOOK = {
  suso: o('ぬい目が、四種類。\n一種類だけ、とても、きれいだ。', '前かけが、ぬい付けられて、\n残っている。ひもだけ、切ってある。'), uwagi: o('四まい。一番上のは、\n灯の油の、においがする。'),
  fune: o('手こぎの舟だ。\n底は、もう、かわいている。'), kui: o('すわった跡が、丸い。\nずいぶん、深い。'), ita: o('舟の形に、色がうすい。'), kabe: af(C.act1, o('水の高さが、書いてある。\n四十年、同じ高さだ。'), o('線の上が、指一本分、\nぬれている。')), naga: af(C.act1, o('片方だけの、小さい長ぐつ。'), o('花が、差してある。\n……水が、入れ直してある。')),
  ne: o('根の背中に、町ほどの、こけ。\n舟の影が、その上を行く。'), kane: o('根の間に、鐘が一つ。\nひもが、上へ、のびている。'), sen: o('船着き場まで、続いている。'),
  mi: o('どんぐりが、下。やしが、上。\n落ちた順だ。'), ishi: o('足跡が、いくつも。せまい。'), fukuro: o('「ちがう」。裏に、小さく、\n「よくのびる」。'), koke: o('雪国のこけだ。\n砂漠の虫が、とまっている。'), fudaf: o('「ちがう」。墨が、うすい。'), fudan: o('「ちがう」。昨日の日付だ。'), fudat: o('「ちが」。\n……雨の跡は、ない。'),
  ie: o('寝台が一つ。茶わんが一つ。\nすずりが、八つ。みんな、へこんでいる。'), kusay: o('種類ごとに、分けてある。\nすてる物なのに。'), ido: o('柄が、手の形に、すりへっている。'), ippon: o('まだ、葉だけの草だ。\n札は、ない。'),
  kadan: o('種は、もう無い。\n花は、残っている。'), hana: turn('hana', '花びらが、五まい。\n土が、ぬれている。', '……囲いの石は、置いていない。'), suteta: o('札が一まい、二つに、折ってある。\n何も、書いていない。'), kabu: turn('kabu', '葉が、三まい。', '葉が、三まい。\n……四まいになった。'), ana_t: o('風が、通っている。\n耳を当てると、遠くで、鳥の声。'),
  mizu: af(C.ame, o('上の段の水が、下の段に落ちる。\nずっと、同じ数だけ。'), o('空が、一段に一つずつ、\n入っている。')), itab: o('右と左に、こすれた跡。\n左の方が、深い。'), nahuda: o('さかさで、読みにくい。\n「大」「漁」……あとは、水の下。'), haraita: o('船の腹の板。百と、十二まい。\nツユが、番号を書いてある。'), tsugi: o('白い布。雨もりを、\nふさいだ跡だ。'), yu: o('雨を受けて、そのまま、火へ。\nむだが、ない。'),
  nedoko: af(C.ame, o('枕の横に、耳を当てる板。\n雨の音が、よく聞こえる。'), o('毛布が、窓の方へ、寄っている。')), nedoko2: o('ぬいかけの物が、\n枕元に、たたんである。'), tana: o('きれいに、ふいてある。'), kuda: af(C.ame, o('雨の強さで、玉が上がる。\n「中降り」の所で、止まっている。'), o('玉が、一番下だ。\n「やみ」と、新しい字。')), shizuku: o('へりに、白い輪。'), fuse: o('雨受けの茶わんが、六つ。\nふせて、並べてある。'), ana_a: o('水が、少しずつ、入って行く。\nのどが、鳴るような音だ。'),
  hatake_h: o('土に、点の跡が、七つ。\nまわりに、石を並べてある。'), hatake_k: o('石の間に、芽が、一つ。\nくわが、よけて置いてある。'),
};
// ───── 前からの 人・物 ─────
const nadim = (x) => { const l = [...(x.flag(C.act1) ? ['七つぶ、降った。村中で、\n数えたから、まちがいない。'] : []), ...(x.flag(K.f1) ? ['芽が、出た。だれも、食べとらん。'] : [])]; return l.length ? cyc(x, `19:nadim${l.length}`, '村長ナディム', l) : null; };
const got = (k, id, who, ...l) => (x) => (x.flag(k) ? cyc(x, `19:${id}`, who, l) : null);
const OVER = {
  c18d_ooiki: (x) => (x.flag(C.start) && !x.flag(K4.oo) ? tsugiSay(x) : null),
  c18c_t_kassha: say('kassha', FK.kassha, [['start', '根の海か。わしの若い時分は、\n風が、うるさいほどだった。'], ['mae', 'ぬえとるだろう。\n……見た目は、聞くな。']]), c18c_t_homori: say('homori', FK.homori, [['start', '四つの穴か。……ふさいだのは、\nあの年の、冬だ。'], ['mae', '当番の札を、作ったよ。\nわしの札だけ、三まいある。']]), c18c_t_arai: say('arai', FK.arai, [['mae', '押さえるのは、得意なんだ。\nぬうのは、ぬれてないと、だめだね。']]), c18c_t_hatome: say('hatome', HT, [['mae', 'ぼく、当番、二回目です。\n……口は、まだ、きいてません。']]),
  c18c_t_mohei: say('mohei', MH, [['start', '前かけは、もう、あきらめた。\nあれも、帆だ。']]), c18c_t_hi: say('hi', FK.hi, [['start', '舟の灯は、いらないよ。\nあそこは、夜でも、白いから。']]), c18c_t_ko: say('ko', FK.ko, [['start', '根の先って、何があるの。\n……教えてくれないと、見に行くよ。']]), c18c_t_mado: say('mado', MD, [['start', '三本分に、広げた窓ね。\nまだ、だれも、閉めてないの。']]), c18c_t_tokei: (x) => (x.flag(C.start) && !x.flag(K4.t0) ? S(FK.tokei, '島まで、こいで、二時間。\n……計算だ。行った事は、ない。') : null),
  c18d_t_seto: say('seto', SE, [['act1', 'おかみの、五はい目で\nございました。', '海が、鳴ったそうで。\n……わたくしは、灯を見ておりました。'], ['start', 'お昼は、多めに、ございます。\n舟の分も、数えております。', 'わたくしの番は、朝と、晩で\nございます。']]),
  c18a_orca_h: say('orca', OR, [['act1', '上出来、と言ったか。……あいつが。'], ['start', [...S(OR, '舟か。……かいは、短い方が、\n根の海では、いい。'), ...S(NO, '行った事が、あるのか。'), ...S(OR, '昔の話だ。')]]]), c15a_chizu: say('chizu', CZ, [['act1', 'あと、二つ。もやの所は、\n消しゴムで、うすくしてあります。'], ['half', '名前、入りました！\n……字の方が、大きいですね。']]), c16a_doko: say('doko', DK, [['act1', '庭の子、鳴いた。一回だけ。\nドコ、おとなしくしてた。']]), c17d_keeper: say('keeper', KP, [['act1', '朝の洗濯物が、一まい、\n裏返っておりました。']]),
  c17d_ship: say('ship', SV, [['act1', 'お名前を、一つ、教わりました。\nツユさん、だそうです。'], ['start', '水の下にも、声は、\nとどくようです。']]), harbor_master: say('gamon', GM, [['act1', '二回目じゃ。……茶わんは、\n洗っとらんぞ、今日は。']]), c18b_x_hata: say('hata', KO, [['act1', '二回目。前より、長い。']]), c18c_t_yonaga_h: say('yonaga', SH.yonaga, [['act1', 'お茶は、熱い方が、\nよろしいでしょうか。']]),
  c4_nadim: nadim, fq_kfield_host: say('kabuta', '畑の水番カブタ', [['act1', 'まいてない物に、水をやるのは、\n番の仕事か？', '……やってるけどよ。']]), fq_kinoko_host: got(K.f2, 'pomuru', 'キノコ畑のおじさんポムル', '夜でもないのに、咲いてるよ。\n……ここは、ずっと夜か。'), fq_wfield_host: got(K.f3, 'mugio', '畑のおじさんムギオ', '混ざってきた。……ほらな。'), c17d_x_robo: got(K.f4, 'robo', '庭師のロボ', '水やりは、友達に、\nお願いしています。'), c17b_x_robo: got(K.f4, 'robo', '庭師のロボ', '水やりは、友達に、\nお願いしています。'),
  c18c_x_hata: note('x_hata', [['act1', '旗を持った子の、書き付け。\n二行目が、増えている。']]), c18a_x_tools: note('x_tools', [['act1', '小さな、舟のかいが、一本。\nけずりかけだ。']]), c18a_x_chart: (x) => { const l = [...(x.flag(C.tane) ? ['「抜き残し」。字が、\n島から、はみ出している。'] : []), ...(x.flag(C.ame) ? ['「あまやどり」。\nかさの絵が、付いている。'] : [])]; return l.length ? cyc(x, `19:x:chart${l.length}`, null, l.map((t) => N(t))) : null; },
  c18d_x_shiro: note('shiro', [['start', '目を、閉じている。\n息が、とても、ゆっくりだ。']]), c18d_x_fuura_t: note('fuura', [['act1', '隣の鳥と、同じ時に、\n息を、吸った。'], ['half', '羽が、一まい、ひとりでに、\nめくれた。……見ている。'], ['start', '根の海の方を、見ている。']]), c18d_x_towa_u: (x) => (x.flag(K.neta) ? N('指が、右から左へ、動いている。\n布の上を。') : null),
};
// ───── つなぎ ─────
const BUSY = (q) => !['say', 'sfx', 'wait'].includes(q[0]), run0 = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
const wrap = (prev, id) => (x) => {
  if (!x.flag(C4.act4)) return run0(prev, x);
  if (questNow18b(id)(x) || oldQuest18(id)(x) || QUEST18D[id]?.(x)) return run0(prev, x); // 前からの 用事
  const now = OVER[id]?.(x), q = OFFER19[id]; if (!now && !q) return run0(prev, x);
  const old = quiet18d(prev, x); if (old.some((s) => s[0] === 'flag')) return old;
  const base = !now ? run0(prev, x) : id === 'c17d_ship' ? [...now, ...old.filter((s) => !(s[0] === 'say' && s[1] === SV))] : !old.some(BUSY) ? now : [...now, ...(id !== 'c15a_chizu' && old.some((s) => s[0] === 'choice') ? old : old.filter(BUSY))];
  return q?.(x, base) || base;
};
export function applySide19a(SCRIPTS) { for (const id of new Set([...Object.keys(OVER), ...Object.keys(OFFER19)])) { const prev = SCRIPTS[id]; if (prev) SCRIPTS[id] = Object.assign(wrap(prev, id), typeof prev === 'function' ? prev : {}); } }
export const sideScripts = (on) => ({
  ...Object.fromEntries(Object.entries(LOOK).map(([k, f]) => [`c19a_x_${k}`, on(f)])),
  c19a_t_haruka: on(haruka), c19a_t_kuga: on(kuga), c19a_t_hakobe: on(hakobe), c19a_t_toyo: on(toyo), c19a_t_tsuyu: on(tsuyu), c19a_t_okumi: on(okumi), c19a_t_towa: on(towa), c19a_t_tsugi: on(tsugi),
});
