// 第6部 第1章 第4幕の 台本 8（物語の 係）: 人の 一言・調べられる 物・前からの 人の 一言・夜の 声・手渡す 品 ※ ネタバレ注意（docs/part6/serifu-c18d.txt）
//   町の 人は 第3幕の 台本（c18c_t_*・c18c_x_*）を 包む: 前からの たのまれごと（印が つく 話・えらぶ 所・店・品）→ この 幕の より道（QUEST18D）→ 今の 一言
//   ★ 前からの 手がかりを 新しい 一言で 消さない（test/c18d-story.mjs の old）。白い 鳥の わけは、だれの 言う 事も 正しいと 書かない
import { ITEMS } from './items.js';
import { hand18 } from './gift18.js';
import { screenOld, tellScreenOld } from '../screen-maps.js';
import { QUIET18, questNow18b, oldQuest18 } from './story-c18b-side.js';
import { QUIET18C } from './story-c18c-side.js';
import { C18B_SHOP } from './items-c18b.js';
import { C18D_GIFT as G, C18D_ITEM as I } from '../maps/c18d-names.js';
import { FN, ED } from '../maps/c18d-spots.js';
import { C18C } from '../maps/c18c-flags.js';
import { TSUGI18 as TG } from '../maps/c18b-names.js';
import { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, RB, HN, KG, SE, IS, KO, TW, HT, MD, NR, HZ, NM, MH, MA, SH, FK, PT, C, K, K3, W, hush, sfx, voice, next, call, sp, no, hk, gone, mv, fadeOut, fadeIn, rest, saveNow, crew, rustle, shopT } from './story-c18d-kit.js';
import { tsugiScene, shop18d } from './story-c18d-trunk.js';
import { QUEST18D, nestTalk, hatGift, erimakiLeft } from './story-c18d-yori.js';

const PO = '手紙を預かるゆうびん屋さん', mine = (x, f) => !!x.c?.flags?.[f], OLDSCREEN = (x) => screenOld(x.here?.s, 'c18d_side'), TELL = ['call', (run) => tellScreenOld(run.world, run.init)];
const seen = new WeakMap(), once = (x, k) => { const m = x.c; if (!m) return false; const s = seen.get(m) || seen.set(m, new Set()).get(m); return !s.has(k) && !!s.add(k); };
// 今の 段（新しい 方から）。ko … 帰りを 待つ 二日・yo … 灯を つけて 回る 夜・asa … 朝の 広場まで
const AT = { act4: (f) => f(C.act4), iki: (f) => f(C.iki), nest: (f) => f(C.nest), kari: (f) => f(C.kari), mori: (f) => f(K.mori), told: (f) => f(C.told), asa: (f) => f(C.doors) && !f(C.told), yo: (f) => f(C.start) && !f(C.doors), start: (f) => f(C.start), doors: (f) => f(C.doors), ko: (f) => f(C18C.act3) && !f(C.start), oruka: (f) => f(K.oruka), tcall: (f) => f(K.tcall), sall: (f) => f(K.sall) };
const pick = (x, l) => l.find(([k]) => AT[k](x.flag)), say = (id, who, l) => (x) => { const hit = pick(x, l); return hit ? next(x, `d:${id}:${hit[0]}`, hit.slice(1).map((t) => (typeof t === 'string' ? S(who, t) : t))) : null; }, note = (id, l) => say(id, null, l);

// ───── 帆の下の町（c18c_t_<名前>）─────
const TOWN = {
  kassha: say('kassha', FK.kassha, [['act4', '鐘が、鳴ったろう。\nあれは、船が着いた時の音だ。', '何が、着いたんだろうな。\n……出たのか。'], ['told', 'わしが言えば、よかったんだ。\n……いつ、とは、聞くな。', '客間を、また、動かすかもしれん。\n外から来るなら、右の綱だ。'], ['asa', '『まだ滑車か』と、書いてあった。\n……まだ滑車だ。'], ['yo', 'わしの所は、後でいい。\n……先に、ほかを回ってくれ。'], ['ko', '入口の方を見るなよ。\n見てると、来ないもんだ。']]),
  hatome: say('hatome', HT, [['act4', '風って、横から来るんですね。\n上からだと、思ってました。'], ['told', 'みんな、知ってたんです。\n上の人は、みんな。', '聞かなかった、ぼくも、\n……いえ。やっぱり、言ってほしかった。']]),
  homori: say('homori', FK.homori, [['act4', 'ぬい目が、朝まで、もった。\n一つも、ほどけとらん。', 'わしらが、上手くなったわけじゃ、\nない。……何が、あったんだ。'], ['told', 'ハトメに、口をきいてもらえん。\n……当たり前だ。'], ['yo', '足音が、下から来るのは、\n慣れんな。'], ['ko', 'おかみは、これを一晩で、十枚だ。\nわしらは、五人で、半分だ。']]),
  hi: say('hi', FK.hi, [['act4', '窓の布が、みんな、外へ出た。\n中へ入れて回って、昼になった。'], ['told', '昼なのに、灯を一つ、\n消しそびれててね。', '小指が、わしと同じなんだ。\n……見るかい。'], ['yo', S(FK.hi, '夜に、灯をふやすのは、\n初めてだな。', '……よし。三つまでなら、いい。')]]),
  arai: say('arai', FK.arai, [['act4', '棒は、しまわないよ。\nまだ、一回だけだからね。'], ['told', 'アサギのやつ、まだ読まないんだ。\n上から、すかして見てやろうか。'], ['ko', 'ぬい目が、大きいねえ。\nシャツなら、わきが出るよ。']]),
  nuno: say('nuno', FK.nuno, [['act4', '窓の布、だれも、うすいのを\n返しに来ないね。'], ['told', '見ないでおくれよ。\n……見るだけなら、いいけど。']]),
  tokei: say('tokei', FK.tokei, [['act4', '風が一回。四秒だ。\n……計ってた。'], ['told', 'どなろうと思って、言葉を\n三十ばかり、用意してたんだ。', '一つも、出なかった。']]),
  ichi: say('ichi', FK.ichi, [['act4', '重い物から、どうぞ。\n今日は、本当に。'], ['told', '今日は、朝、出しそびれてね。\n……今、出すわ。', 'うちのは、字が下手でね。\n『元気』が、『天気』になってる。', 'ずっと、天気でいるって。\n……いいわね、それ。'], ['asa', '来たの。……来たのよ。\n豆、何人分だったかしら。'], ['yo', 'うちは、来ると思う？\n……いいの。言わないで。']]),
  mohei: say('mohei', MH, [['act4', '湯気が、横へ行ったんだ。\n見とれて、塩を入れ過ぎた。'], ['told', '手紙は、来てない。うちは、\nもともと、一人だからな。', 'それで、鍋を大きくしたんだ。\n今日は、足りなかった。'], ['ko', '針と、おたまは、ちがうな。\n……混ぜたくなる。']]),
  nabe: say('nabe', FK.nabe, [['act4', 'ふたがないと、湯気が、\nよく見えるの。'], ['told', 'お湯を、わかしてるだけ。\n今日は、それが、いるみたい。'], ['yo', 'うちは、だれも出てないの。\nだから、みんなの分の、お湯を。']]),
  haha: say('haha', FK.haha, [['act4', '風は、どんな音、って聞かれて。\nあれよ、って。初めて言えました。'], ['told', '母のことを、書いてあったんです。\nこの子より、小さい時の。']]),
  ko: say('ko', FK.ko, [['act4', '母ちゃんの答え、出たよ。\n『まだ、分からない』だって。'], ['told', '母ちゃん、まだ考えてる。'], ['yo', '寝ろって、言われた。\nだれも、寝てないのに。'], ['ko', 'ハルカ、昨日から、あそこ。\nご飯は、持ってった。おれが。']]),
  ko2: say('ko2', FK.ko2, [['act4', '風、口に入った。\n……しょっぱくなかった。'], ['told', [...S(FK.ko2, '外から来た紙、しょっぱいよ。'), ...S(SP, '……なめたの？'), ...S(FK.ko2, 'ちょっとだけ。')]]]),
  mado: say('mado', MD, [['act4', '窓のすきまね。もう一本分だけ、\n広げたの。三本。'], ['told', 'みんなで読むと、上手なのよ。\nうちの子の字が、一番。', '丸の無いお家には、お茶だけ。\n……話は、しないの。'], ['ko', 'お茶の葉を、多めに買ったの。\nなぜだか、分からないけど。']]),
  narabi: say('narabi', NR, [['act4', '鐘が、鳴ったねえ。\n……いい音だ。', 'おかみは、寝ているのかね。\nそれは、よかった。'], ['told', 'おかみは、朝飯を\n食べたかねえ。', 'うちが、最初でね。おかみは、\nくつを、そろえてから来たよ。'], ['ko', 'わしも、屋根をぬってみたよ。\n指ばかり、ぬったねえ。']]),
  namari: say('namari', NM, [['told', '来たい人が増えると、綱が\n足りません。……編んでます。']]), hatsuse: (x) => (x.flag(K3.y2) ? null : say('hatsuse', HZ, [['told', 'うちは、最後の方でした。\n慣れています。']])(x)),
};
// ───── 町・外の 物（c18c_x_*・c18a_x_*）─────
const THING = {
  c18b_x_letter: note('letter', [['start', '空いている。丸い跡が、並ぶ。', 'はしの列だけ、残っている。\n同じ形の、読めないびんだ。']]), c18c_x_stove: note('stove', [['ko', '底が、三回分、こげている。\n一回ごとに、少し、うすい。']]), c18c_x_bowls: note('bowls', [['ko', '椀が、一つ、ふせてある。\nきのうは、上向きだった。']]),
  c18c_x_round: note('round', [['doors', '手紙が、外へ向けて、はってある。\n「着いた。　着いた。　着いた。」']]), c18c_x_narabi: note('narabi_w', [['doors', '窓は、開いている。\n戸口の灯が、つけてある。']]), c18c_x_stall: note('stall', [['told', '札が、置いてある。\n「朝は、休みました」。']]),
  c18c_x_bell: note('bell', [['act4', 'だれも、引いていない。\nほこりが、落ちている。']]), c18c_x_clock: note('clock', [['act4', '四分、遅れている。\nだれかが、直しかけて、やめた跡。']]), c18c_x_stick: note('stick', [['act4', 'かべに、立てかけてある。\nほこりが、少し付いた。']]),
  c18c_x_sand: note('sand', [['start', '台の横に、白い山がある。\n「先生の分」と、札が立っている。']]), c18c_x_hata: note('hata', [['act4', '旗が、一度、海の方へ、なびいた。\n旗を持った子が、書き留めてある。']]),
  c18a_x_nest: note('robonest', [['act4', '小さな鳥が、一羽。\nねむっている。']]), c18a_x_drum: note('drum', [['act4', 'ばちが、草の上に、置いてある。']]), c18a_x_tools: note('tools', [['oruka', 'すき間が、一つ、うまった。\n布の、包みが、入っている。']]),
  c18a_x_chart: note('chart', [['act4', '雲の線が、三本。\n三本目が、二本目と、同じ所にある。']]), c18a_x_board: note('board', [['tcall', '「ゼンジ」。着いた時刻が、\n分の所まで、書いてある。'], ['act4', '三時十分の所だけ、すりへっている。']]),
};
// ───── 外の 人 ─────
const OUT = {
  c18b_x_kuga: say('kuga', KG, [['act4', 'たなが、空いた。……四十年ぶりに、\nほこりを、ふいた。', '同じびんが、四十本、残ってる。\nこいつは、配り先が、ねえ。'], ['told', 'おれは、寝る。起こすな。'], ['start', '町の飯は、うまかった。\n……こげてたが。']]),
  c18a_orca_h: say('orca', OR, [['oruka', '替えの針は、使われて、\nなんぼだ。', '今夜は、早く寝る。\n風の音が、ちがうからな。'], ['told', '風が、変わる。\n……いや。気のせいだ。'], ['start', '今日は、船を直しとる。\n……どれも、壊れとらんが。']]),
  c15a_chizu: say('chizu', CZ, [['act4', '雲が、昨日から、太って\nいません。……一日だけですけど。', '四つの島、名前は、まだですか。\n……空けておきますね。'], ['told', '森の地図は、上に長いんです。\n紙を、たてにしました。'], ['start', '四十三軒、一晩で、ですか。\n……道の順番、考えたいです。']]),
  c16a_doko: say('doko', DK, [['act4', 'しー。', '一羽、いる。\n太鼓は、明日にする。', '鳴くまで、待つよ。\nドコ、待つの、下手だけど。'], ['start', '太鼓、昨日は、二回打った。\n間を、長くしてみたの。']]),
  c18a_robo: say('robo', RB, [['act4', 'お客様、一名。……首は、\n動かしません。', 'ほかの方のお部屋も、\nそのままに、しております。']]), c17d_keeper: say('keeper', KP, [['act4', '鳥の方は、朝は、何を\n召し上がるのでしょう。'], ['start', 'おこげは、お湯と、お塩で\nおいしく、なりますよ。']]),
  c18a_buddy_h: note('buddy', [['act4', '鼻を、上に向けている。\n風の方だ。']]), c17d_ship: say('ship', SV, [['act4', 'お名前の無い方が、お二人に、\nなりました。', 'お一人は、フウラの、お隣の方。\nお一人は、鉄の森の方です。'], ['start', '今夜も、呼びます。\n一人、増やしました。']]),
  harbor_master: say('gamon', GM, [['act4', '旗が、海へ向いた。初めは、\n茶わんを洗い過ぎたかと思うた。', '風が、出て行ったら、次は、\nもどって来るもんじゃ。']]), captain_port: say('marina', MA, [['act4', '帆を、張りかけたよ。\n船は、まだ直ってないのにね。']]), c18b_x_hata: say('hatako', KO, [['act4', '一回だけ、こっちに向いた。\n時間、書いといた。']]),
  c18b_x_isaki: say('isaki', IS, [['act4', '帆が、ぬれてる間に、風が来た。\n……早いんだよ、おまえは。']]), c18c_t_yonaga_h: say('yonaga', SH.yonaga, [['act4', 'ふきんは、十枚あれば、\n足りますか。', '返事が、遅い方なんです。\n……遅いのは、待てます。']]), c18a_kasa: say('kasa', PT.shigure, [['act4', 'まだ、降りません。']]),
  c18c_t_kozue_h: say('kozue', SH.kozue, [['act4', '昨日、かさが、一度、\n裏返りました。二人とも。']]), c18c_t_sawara_h: say('sawara', SH.sawara, [['act4', '弟子が、綱を編んでるそうだ。\n……長さを、教えてねえ。']]), old_sailor: say('oyaji', PT.oyaji, [['act4', '一羽、見たぞ。沖から来た。\nカモメじゃ、なかったがな。']]),
  port_kid: say('kid', '港の子ども', [['act4', [...S('港の子ども', 'カモメは？'), ...S(NO, 'まだだ。'), ...S('港の子ども', 'パン、固くなってきた。')]]]),
  c3_dragon_awake: say('astel', '星の竜アステル', [['act4', '風が、止んだ。……まばたき、\n一つの間だ。', '千年待つ者には、見落とすほどの\n間よ。……見落とさなかった。']]), c5_sorane: say('sorane', '長ソラネ', [['act4', '凧の糸が、一度だけ、\n引かれました。……上へ。']]), c5_pipi: say('pipi', 'ピピ', [['act4', [...S('ピピ', '四秒、上がったよ！\n……落ちたけど。上がった。'), ...S(HN, '四秒なら、勝った。\n……五秒。')]]]),
};

// ───── この 幕の 人 ─────
const seto = say('seto', SE, [['act4', '洗濯物が、ゆれたそうで\nございます。……わたくしの上着も。', [...S(SE, 'おかみは、お昼を、\n召し上がりましたか。'), ...S(NO, '一口半だ。'), ...S(SE, '……二口には、いたしたい。')]], ['told', 'ご飯の時間は、守ります。\nおかみが、おられなくとも。', '……半歩、でございました。', '灯の油を、替えておきました。\n……次の夜の、分でございます。']]);
const hkSay = say('haruka', HN, [['act4', '針、軽い。……軽いのに、\n首が、こる。', 'ほどくのは、だれも、教えて\nくれてないんだけど。……いい。'], ['iki', '上、静かだね。'], ['nest', '…………。', 'あの声、嵐の日に、いつも\nしてた。……風だと思ってた。'], ['kari', 'いない間に入るのと、いない間に\n直すのと、変なのが二つ。'], ['mori', 'ここ、入口までは来た。\n鳥が、いないのに、森だから。', '見ないで歩いて。\n……トワの足。'], ['told', '……わたしが生まれた時には、\nもう、閉まってたから。'], ['doors', 'あのかご、背負わせて\nもらえなかった。']]);
const hkTrunk = say('haruka_t', HN, [['iki', '上、静かだね。'], ['nest', '見てない？　今の。乗ったとこ。', '羽の、右の骨が、逆だった。\n乗ってみないと、分かんないね。']]);
const inMap = (x) => x.here?.s?.map, haruka = (x) => (x.flag(K.sall) && !mine(x, G.su) && ITEMS[I.su] ? [hatGift()] : inMap(x) === W.n2 && nestTalk(x, true) || (inMap(x) === W.top ? S(HN, ...next(x, 'hku', [['起こしたら、怒るからね。\n……わたしが。'], ['座ってるの。見れば分かるでしょ。']])) : [W.t1, W.t2].includes(inMap(x)) ? hkTrunk(x) : hkSay(x)) || []);
const TOWA = { [W.n1]: ['道は、分かります。\n鳥に、付いて行けばいいので。'], [W.n2]: ['昔は、鳴き声が大きくて、\n話も、できませんでした。'], [W.n3]: ['あの子は、直し方を、\n知らないだけでしょう。'], [W.t1]: ['八つ目を、ずっと、待って\nしまいますね。'], [W.t2]: ['ツギは、よい目をしています。\n布を、選ぶ目です。'] };
const towa = (x) => (inMap(x) === W.n2 && nestTalk(x, false)) || S(TW, ...(TOWA[inMap(x)] || []));
const fuura = (x) => (inMap(x) === W.n3 && !x.flag(C.nest) ? N('上を、見ている。') : next(x, 'fud', [N('こちらを見て、待っている。'), N('くちばしに、こけが付いている。\n歩いて登ると、付くらしい。')]));
const follow = (x) => (x.flag(K.mori) ? [['choice', '', ['ついて行く', '準備をしてから'], [[fadeOut, ['teleport', W.n1, FN[0].arrive.x + 0.5, FN[0].arrive.y + 0.5, 'up'], fadeIn], []]]] : [...N('こちらを見て、待っている。'), ['choice', '', ['ついて行く', '準備をしてから'], [[fadeOut, ['teleport', W.n1, FN[0].arrive.x + 0.5, FN[0].arrive.y + 0.5, 'up'], fadeIn], []]]]);
const tsugi = (x) => {
  if (!x.flag(K.tsugi)) return tsugiScene(); const left = erimakiLeft(x); if (left) return left;
  const l = x.flag(C.act4) ? [...(x.flag(K.oo) ? ['下、また、鳴ってます。'] : []), '豆、まだ、取ってあります。\n売り上げに、付けてません。', '温めてるんだと、思います。\n……何を、とは、言ってません。'] : ['おかみに、買ってもらいました。\nぼくが、切った物を。', '上は、すそだけ、見て来ました。', '何を見たかは、言いません。\n……商売人なので。', 'はしご、三段目が、弱いです。\n……売る前に、言えと言われたので。'];
  return [...S(TG, next(x, x.flag(C.act4) ? 'tg4' : 'tgs', l)), shop18d()];
};
const kugaU = (x) => next(x, 'kgu', [S(KG, '一日や二日、寝かせとけ。\n四十年、寝てねえんだ。'), S(KG, 'あの鳥か。……診た事は、ねえ。\n触らせて、くれるかね。'), S(KG, '待ってるんだか、守ってるんだか。\nおれには、分からねえよ。')]);
const tsue = () => [hand18(G.tsue, I.tsue, [...S(KG, 'うろまで登るのに、使った。\n……はしごは、内緒にしとけ。'), ...N('よくなじんだ、枝のつえだ。')], 'c18d_side')];

// ───── 調べられる 物（c18d_x_<id>）─────
const o = (...l) => (x) => next(x, l[0], l.map((t) => N(t))), LOOK = {
  // 町
  kakitsuke: o('「湯。塩。言い訳」。\nとても、きれいな字だ。'), yane: o('ぬい目が、大きい。小さい。大きい。\n……ぬった人が、五人いる。'), kago: o('からだ。底に、わらと、札のひも。\nひもが、四十三本。'), tomo: o('まだ、ついている。\nだれも、消しに来ない。'), hachi: o('びんが、逆さに、さしてある。\n水が、少しずつ落ちるらしい。'), madobe: o('びんの底の、丸い跡がある。\nしまったらしい。'), tana: o('白い布が、一段、床に積んである。\nたなには、青が一つ。'),
  hiroba: o('足跡が、三つに分かれて、残っている。\n真ん中のが、一番、多い。'), toji: o('中で、人の声がする。\n読んで、聞かせているらしい。'), tokeiya: o('時計が、七つ。\nどれも、四分、進めてある。'), isu: o('いすが、一つ、増えている。\n背もたれに、上着が掛けてある。'), kabanato: o('かばんの跡だ。\nくつの跡が、ずいぶん、深い。'), toriato: o('大きな、足跡だ。\n一歩が、とても広い。'),
  // 森
  low: o('からだ。掃除が、してある。'), tea: o('指が、二本入る。\n……底が、少しも、傷んでいない。'), tub: o('ふちの枝が、一本だけ白い。\n今年の物らしい。'), pot: o('入口が、下にある。\n雨よけだ。ここに、雨は降らない。'), two: o('上と下で、作り方がちがう。\n仲は、悪くなかったらしい。'), hane: o('ふんでも、音がしない。\n色は、もう、みんな白い。'), trunk: o('さわると、ほんの少し温かい。'), ato: o('枝の上に、丸い輪。'),
  seat: (x) => [...(x.flag(K.seat) ? N('高さが、いすと同じだ。\nはしの枝だけ、葉がはらってある。') : N('高さが、いすと同じだ。')), rest()], mud: o('小さな、足の跡が付いている。\nかわいて、もう、消えない。'), thread: o('結び目が、一つ。\nくちばしで、結んだらしい。'), bone: o('海の魚だ。\nここから、海までは、遠い。'), none: o('ここだけ、巣が無い。\n「先約」のように、あけてある。'), cup: o('水が、きれいだ。\n落ち葉が、一枚も浮いていない。'), shine: o('光る物ばかり、集めてある。\n港の、ボタンが一つある。'), red: o('古い、赤いひもが、編みこんである。\nカモメ港の、ひもだ。'), old: (x) => (inMap(x) === W.top ? next(x, 'old_u', [N('目が、あらい。曲がっている。'), N('一針だけ、新しい糸だ。\nそこだけ、とても、きれいだ。')]) : N('抜いた枝が、長さの順に、\n積んである。')), kisi: o('小さく、鳴っている。\n下に、いない方がいい。'),
  three: o('細い枝が、折れている。\n黒い皮が、下を向いたままだ。'), kuro: o('茶わんほどの巣に、入っている。\nふちの枝が、一本、直っている。'), orita: o('切り口が、かじった跡だ。\nよその巣の、枝もある。'), fnest: o('ふちだけ、こわれている。\n中は、きれいだ。', '皮の白い枝が、一本。\n向きが、そろっている。'), kara: o('色が、ぬけている。\n内側だけ、少し青い。'), clear: o('枝が、全部、外を向いてのびている。'),
  // 幹
  ring: o('太い年と、細い年がある。\nある所から、ずっと、細い。', '細いしまを、数えた。\n……四十。'), rail: o('人の手の高さに、二本。\n低い方は、子どもの分だ。'), words: o('いろいろな手の、字だ。', '六十一ある。\n下は、どれも、空いている。'), soot: o('大きな手だ。小指が、曲がっている。'), leaf: o('ふちが、ふるえると、風が来る。'), rakugaki: o('「半分まで来た　うそだ」。\n下に、ちがう字で「うそじゃなかった」。'), kids: o('子どもの背の高さだ。\n九人分、ある。'), tag: o('「重い物は、下の人へ」。'), claw1: o('白く、かわいている。'),
  air: o('羽が一枚、宙に浮いている。\n上がりも、下りも、しない。'), sap: o('八つ数えると、一つ落ちる。\n……七つで、落ちる時もある。'), claw2: o('新しい。深い。\n二つ目の関節まで、指が入る。'), dan3: o('新しい木が、打ってある。\nくぎが、曲がっている。ツギの仕事だ。'), mame: o('三つ、並べてある。\n「非売品」。'), suso: o('向こうが、明るい。'), yasumi: () => [rest()],
  // うろ
  name: o('「初日の出」。「二代目春風」。\n……後ろの字ほど、うすい。'), dent: o('鳥の、体の形だ。\nさわると、温かい。'), twigs: o('並べて、置いてある。\n向きが、そろっている。'), stone: o('「大漁のいかり」と、書いてある。\n町の外れの石と、同じ字だ。'), hikari: o('灰色だ。\n今、鳥が一羽、通ったように見えた。'), e: o('島が、四つ。\nどれも、名前が無い。'), nigiri: o('一口半、食べてある。'), musubi: o('一口半、食べてある。'),
  shiro: o('目を、閉じている。\n息が、とても、ゆっくりだ。', 'くちばしの先が、丸い。\nすりへっている。', '風が、下から来ると、\n体を、少し、低くする。'), fuura_t: o('外を向いて、座っている。', '隣の鳥と、同じ高さに、\n首を、下げている。', '夜の声がした方へ、\n耳の羽が、動いた。'), towa_u: o('ねむっている。手が、止まっている。', '指だけ、少し動いた。\n……また、止まった。'),
};
const edaW = () => N('よく、しなる。\n乗った物が、降りると、もどる。'), edaK = () => N('一度下がると、そのままだ。\n折れては、いない。');

// ───── 夜の 声 ─────
const nightTold = (x) => { // 題の 後: 家族と フウラ。はじめの 夜だけ「お隣の方も」、ヨナガは 毎晩
  if (!x.flag(C.act4)) return null; const up = inMap(x) === W.top, first = up && !x.flag(K.tonari);
  return [[0, 'フウラ。', 1], ...(first ? [[0, '……お隣の方も。', 1]] : []), ...(up ? [] : [[0, 'ハルカさん。'], [0, 'ふきんも、ありますよ。']])];
};
const forestNight = (x) => next(x, 'fnight', [[['call', (run) => { run.batch.push(sfx('c18a_call'), ...(x.flag(C.act4) && inMap(x) === W.top ? [`……${x.c.name}。`, 'フウラ。', ...(x.flag(K.tonari) ? [] : ['……お隣の方も。'])] : [`……${x.c.name}。`]).map((t, i) => voice(t, { delay: 1500 + i * 2400 }))); if (x.flag(C.act4) && inMap(x) === W.top) run.owner.char.flags[K.tonari] = true; }]]]);
const heard = new WeakMap(), night18 = (x) => { const w = x.here?.world, now = w?.now?.() ?? 0; if (!x.c || (heard.has(x.c) && now - heard.get(x.c) < 720000)) return []; heard.set(x.c, now); return forestNight(x); };
const firstNight = (x) => (x.flag(C.act4) && !x.flag(K.yoru) ? [sfx('c18a_call'), voice('ハルカさん。', { name: '遠くの声' }), hush(2600), ...crew(['hk', 'sp'], [['face', 'hk', 'up'], hush(3000), ...S(HN, '……用が、できたから。後で。'), ['face', 'sp', 'right'], ...S(SP, '今の、返事？'), ...S(HN, 'ひとり言。あんたに言ったの。', '返事したら、行っちゃうでしょ。'), hush(2000), rustle, hush(600), ...S(HN, '……ふきんで、何、ふくの。')], { dir: 'down' }), ['flag', K.yoru]] : []);

export const sideScripts18d = (on) => ({
  ...Object.fromEntries(Object.entries(LOOK).map(([k, f]) => [`c18d_x_${k}`, on(f)])), c18d_eda_w: on(edaW), c18d_eda_k: on(edaK),
  c18d_t_seto: on((x) => seto(x) || []), c18d_t_haruka: on(haruka), c18d_t_towa: on(towa), c18d_t_fuura: on(fuura), c18d_t_fuura_e: on(follow), c18d_tsugi: Object.assign(on(tsugi), { storyIf: (x) => x.flag(C.nest) && !x.flag(K.tsugi), late: tsugiScene }), c18d_t_tsugi_u: on(tsugi), c18d_t_homori_u: on(() => S(FK.homori, '押さえて、くれとったのか。\n……知らずに、上で寝とった。')), c18d_t_kuga_u: on(kugaU), c18d_x_night: on(night18), c18d_yoru_event: on(firstNight),
  c18d_t_tsugihako: on(() => [...N('箱に、字がある。\n「切れ端。お代は、かごへ。ツギ」'), shop18d({ box: true })]),
});

// ───── つなぎ ─────
const BUSY = (q) => !['say', 'sfx', 'wait'].includes(q[0]), run0 = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
const quiet = (f, x) => { QUIET18C.on = QUIET18.on = true; try { return run0(f, x); } finally { QUIET18C.on = QUIET18.on = false; } }; // 前の 幕の 一言は ぬいた、前の 用事だけ
export const QUIET18D = { on: false }; // 第2章（story-c19a-side.js）: この 幕の 一言を 言わない（新しい 一言に かわる 時）
export const quiet18d = (f, x) => { QUIET18D.on = true; try { return quiet(f, x); } finally { QUIET18D.on = false; } };
const wrap = (prev, id, now0) => (x) => {
  if (!x.flag(C18C.act3)) return run0(prev, x);
  if (questNow18b(id)(x) || oldQuest18(id)(x)) return run0(prev, x);
  const old = quiet(prev, x); if (old.some((q) => q[0] === 'flag')) return old; // 前からの 場面・手がかり
  const q18 = QUEST18D[id]?.(x); if (q18) return OLDSCREEN(x) ? [TELL, ...old] : [...q18, ...old.filter(BUSY).filter((s) => s[0] !== 'call')];
  if (QUIET18D.on) return old;
  const now = now0?.(x); if (!now) return run0(prev, x);
  if (id === 'c17d_ship') return [...now, ...old.filter((q) => !(q[0] === 'say' && q[1] === SV))];
  return !old.some(BUSY) ? now : [...now, ...(id !== 'c15a_chizu' && old.some((q) => q[0] === 'choice') ? old : old.filter(BUSY))];
};
const kuga = (prev) => (x) => (x.flag(K.oruka) && ITEMS[I.tsue] && !mine(x, G.tsue) && !quiet(prev, x).some((q) => q[0] === 'flag') ? tsue() : wrap(prev, 'c18b_x_kuga', OUT.c18b_x_kuga)(x));
export function applySide18d(SCRIPTS) {
  const over = (id, g) => { const prev = SCRIPTS[id]; if (!prev) return; const f = Object.assign(g(prev), prev), scene = QUEST18D[id]; if (scene) f.sceneOf = (x) => (scene(x) && !OLDSCREEN(x) ? 'c18d_side' : prev.sceneOf?.(x) || null); SCRIPTS[id] = f; };
  for (const [k, f] of Object.entries(TOWN)) over(`c18c_t_${k}`, (p) => wrap(p, `c18c_t_${k}`, f)); for (const [id, f] of Object.entries(THING)) over(id, (p) => wrap(p, id, f));
  for (const [id, f] of Object.entries(OUT)) over(id, id === 'c18b_x_kuga' ? kuga : (p) => wrap(p, id, f)); over('c8rd_last_host', (p) => wrap(p, 'c8rd_last_host', null));
  over('c18c_t_hako', (prev) => (x) => { const l = run0(prev, x); return x.flag(C.nest) && l.length ? [l[0], ...N('一行、足されている。\n「しばらく、上です。ツギ」'), ...l.slice(1)] : l; });
  QUIET18.night.unshift(nightTold);
}
void PO; void PT; void sp; void no; void hk; void gone; void mv; void saveNow; void call; void C18B_SHOP; void shopT; void ED; void SH;
