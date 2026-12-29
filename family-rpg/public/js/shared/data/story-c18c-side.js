// 第6部 第1章 第3幕の 台本 6（物語の 係）: 町の 人の 一言・調べられる 物・前からの 人の 一言・より道1 三つの 返事・市・ハルカを さがす・夜の 声 ※ ネタバレ注意（docs/part6/serifu-c18c.txt）
//   より道2 引っ越し屋・より道3 夜の 屋根番・巻き上げ機は しかけの 係（story-c18c-play.js）。印だけ（持ち物は ふえない。見た目の 品は 1人 1回）
//   ★ 前からの 人（クガ）から より道が 始まる 時は、sceneOf が 'c18c_side' を 返す（画面の 版が 古い 人には 知らせて、前からの 用事だけ）
import { ITEMS } from './items.js';
import { gift16 } from './story-c16b.js';
import { ED } from '../maps/c18c-spots.js';
import { screenOld, tellScreenOld } from '../screen-maps.js';
import { hand18 } from './gift18.js';
import { coat18 } from './story-c18a-side.js';
import { QUIET18, questNow18b, oldQuest18, obi18 } from './story-c18b-side.js';
import { C18C_GIFT as G, C18C_ITEM as I } from '../maps/c18c-names.js';
import { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, RB, KB, HN, KG, SE, ME, IS, KO, HH, TW, HT, MD, NR, HZ, NM, MH, MA, SH, FK, PT, C, K, W, mark, hush, sfx, act, gone, call, obj, toTime, NIGHT, NOW, sp, no, man, c, fadeOut, fadeIn, names18, next, hideN, far, kan, SHIPN, BACKN, shopT, shopM } from './story-c18c-kit.js';
import { SHIPS } from './story-c18c-guest.js';
import { hikkoshiTalk } from './story-c18c-play.js';

const rustle = sfx('c15b_rustle'), tap = sfx('c15c_tap'), cloth = sfx('c18a_cloth');
const CK = 'もと船のコックのシオじい', PO = '手紙を預かるゆうびん屋さん', UK = 'ウキ', mine = (x, f) => !!x.c?.flags[f];
// 今 遊んで いる 間に 1回だけ（セーブには のこさない）
const seen = new WeakMap(), once = (x, k) => { const m = x.c; if (!m) return false; const s = seen.get(m) || seen.set(m, new Set()).get(m); return !s.has(k) && !!s.add(k); };
// 今の 段（新しい 方から）: [名前, [印, 言う 事, 二回目 …], …]。言う 事は 文か、段の ならび
const say = (id, l) => (x) => { const [who, ...st] = l, hit = st.find(([f]) => x.flag(f)); return hit ? next(x, `${id}:${hit[0]}`, hit.slice(1).map((t) => (typeof t === 'string' ? S(who, t) : t))) : null; };

// ───── 帆の下の町 ─────
const FOLK = {
  seto: [SE, [C.act3, 'おかみは、まだ、お戻りに\nなりません。ご飯の時間です。', '……椀を、三つ出しました。\nいつも、数をまちがえます。'], [C.window, '窓を閉めるようには、\n申し上げて、おりません。'], [C.home, '夜の音は、……よく、\n聞こえましたか。', 'わたくしは、嵐の音だと、\n申し上げました。'], [C.guest, '毛布は、足りておりますか。'], [C.start, 'お困りの事は。']],
  towa: [TW, [K.foot, 'お部屋が、空きましたね。'], [C.home, 'お部屋が、空きましたね。', 'くつは、はいて行きましたか。\n……そう。それなら。'], [C.guest, '今夜は、静かですね。'], [C.start, '砂が、まだ少し。', '帆は、一日に、二枚分\n古くなります。']],
  hatome: [HT, [C.act3, '船が、来たら、使えます。\n……来たらって、初めて言いました。'], [C.home, 'あの人、綱を忘れて行きました。\n結び方は、置いて行きました。'], [K.knot, '結びました。ほどきました。\n……どっちが、上手なんでしょう。'], [C.start, '切れ端を捨てに行った人が、\n三日、もどりません。']],
  kassha: [FK.kassha, [C.act3, 'おかみが、はしごを\n下りて行ったよ。初めて見た。'], [C.window, '窓が開いてると、家が重い。\n……気のせいだ。'], [C.home, '客間の階は、しばらく動かさん。\n……見に来る人が、いるんでな。'], [C.start, '上へ行くなら、右の綱。\n下りるなら、右の綱。', '左は、わしの昼寝用だ。']],
  hi: [FK.hi, [C.moth, '上の灯が、もどった。\n何か、かじった跡がある。'], [C.window, '窓の灯が、もれるんでね。\n夜が、少し、明るい。'], [C.start, '朝は、灯をふやす。\n夜は、へらす。それで、一日だ。', '外では、だれが、\nへらしてるんですか。夜。']],
  arai: [FK.arai, [C.window, 'シャツが、一枚、ひとりでに\nゆれたんだよ。棒なしで。'], [C.home, '毛布が、ぬれてたんだ。\nどこの水だろうね。'], [C.start, 'あんた、その服、ぬれた\nにおいがする。……いいね。']],
  nuno: [FK.nuno, [C.act3, '白ばかり、四十年売ってきた。'], [C.home, '窓の布を、うすいのに\n替える人が、多くてね。'], [C.start, '青い布は、ないかい。\n……いや、見るだけでいいんだ。']],
  tokei: [FK.tokei, [C.window, '三十八年は、何秒か、と\n聞かれたよ。……計算した。'], [C.start, '外の一日は、長いですか。\n短いですか。', '時計だけだと、分からない\nもんでね。']],
  mohei: [MH, [C.act3, '塩を取りに、海まで行ける日が\n……いや。仕込みだ。'], [C.window, '今日は、みんな、残すんだ。\n味は、同じはずなんだが。'], [C.home, '一人減ると、なべは、\nひとつまみ、濃くなる。'], [K.say, '皮むきが、早い子だったよ。'], [C.start, '煮こみしかない。\n……まだ、煮こみじゃない。']],
  nabe: [FK.nabe, [C.window, 'うちは、だれも出てないの。\nそれでも、開けちゃった。窓。'], [C.home, 'ふただけ、旅に出たの。'], [C.start, 'お鍋、いる？　貸すわよ。']],
  haha: [FK.haha, [C.window, '外の子は、何をして、遊び\n……いえ。何でもないんです。'], [C.home, 'この子、くつを、玄関に\n置くようになって。'], [C.start, 'あの、どろ、落とさなくて\nいいですよ。……まだ。']],
  ko: [FK.ko, [C.act3, 'ハルカのくつ、返しといた。\n砂は、入れたままにした。'], [C.window, 'ばあちゃんが、名前を呼ぶ\n練習してる。だれの、って\n聞いたら、だまった。'], [C.home, `おれの足、${SH.kasago}の足より、\nちょっと小さい。`], [C.start, [...S(FK.ko, '空って、つぎ目、ある？'), ...S(NO, 'ない。'), ...S(FK.ko, 'どうやって、つないであるの。')]]],
  ko2: [FK.ko2, [C.window, '雨って、窓、開けてても\nいいの？'], [C.start, [...S(FK.ko2, '雨の音、やってみて。'), ...S(SP, 'さあ、さあ、さあ。'), ...S(FK.ko2, '……うそだ。長いよ。')]]],
  mado: [MD, [C.act3, '返事はね、短くしたの。\n……まだ、出せないけど。'], [C.window, '三十八なら、もう、\nひざが痛む年ね。'], [C.home, '桟橋、って言ったわね。\nまだ、板が鳴る？'], [C.start, 'あなたたち、寒くない？\nここは、開けてるから。']],
  narabi: [NR, [C.act3, '窓は、開けておくよ。\n風が、通るからね。'], [C.window, 'やあ。……ハルカちゃんは、\nご飯を、食べているかね。'], [C.home, '帰った人の部屋を、見て来たよ。\nきれいに、使ってあった。'], [C.start, 'いい天気だね。\n……と、言う決まりでね。']],
  homori: [FK.homori, [C.window, '夜中に、上で足音がする。\n軽い。片方、はだしだ。'], [C.home, '外れの石を、一つ、動かした。\n……座るのに、ちょうどよくてな。'], [C.start, 'ぬい目を数えるな。眠くなる。']],
  namari: [NM, [C.home, '三つ目の綱を、外してみました。\n……すぐ、結びました。'], [C.start, '風がないので、もう、\n流されません。', '綱は、念のためです。']],
  hatsuse: [HZ, [C.window, '窓は、開けませんよ。\nうちは、戸ですから。'], [C.start, '今朝も、来ませんでした。\nさて、ご飯にしましょう。']],
  // 船の 人（客間）
  yohei_g: [SH.yohei, [C.start, '豆のさやは、向きを\nそろえると、早い。食べないけどな。']], inada_g: [SH.inada, [C.start, [...S(SH.inada, 'マリナ船長、怒ってますか。'), ...S(NO, '連れて帰る、と言ってた。'), ...S(SH.inada, '……怒ってる。')]]],
  kasago_g: [SH.kasago, [C.start, '夜、隣のイナダが、点呼の\n寝言を言うんです。返事します。']], kanna_g: [SH.kanna, [C.start, 'もう一段、足そうかと思って。']], kozue_g: [SH.kozue, [C.start, 'かさを、忘れたんです。港に。\n……いえ、それだけなんです。']], bungo_g: [SH.bungo, [C.start, '名札、一回で合ったの、\nここが、初めてです。']],
  taizou_g: [SH.taizou, [C.start, '親父は、元気か。\n……いや、いい。元気だろう。']], sawara_g: [SH.sawara, [C.start, '船は、直せる。\n帆が、破れてないからな。']], haze_g: [SH.haze, [C.start, [...S(SH.haze, 'メバル、ちゃんと寝てるかな。'), ...S(SP, 'いすで、寝てたよ。')]]], yonaga_g: [SH.yonaga, [C.start, '床は、ぬれている所を、\nふまなければ、すべりません。']],
};
const HARBOR = { // カモメ港（home の 後）
  hata: [KO, [C.home, '昼の係は、続けてる。\n今度は、だれが来るか、分かんない。']], hatahaha: [HH, [C.home, '朝の支度が、四人分。\n……足りないのは、お椀です。']], isaki: [IS, [C.home, '船を、作り直す。帆は、青だ。']],
  mebaru: [ME, [C.home, '待つ係は、終わりました。\n今は、寝る係です。']], sawara: [SH.sawara, [C.home, '弟子が、いるんだ。中に。\n……続きを、教えてない。']], haze: [SH.haze, [C.home, '帰る時、イサキの声が\nでかくて、耳が、まだ鳴ってる。']],
  yohei: [SH.yohei, [C.home, '豆？　入ってなかった。\n……いや、別に。']], kozue: [SH.kozue, [C.home, '天気予報は、見ない事に\nしています。']], taizou: [SH.taizou, [C.home, 'ふたを、返しに行く。\n……どうやって行くかな。']], ude: [PT.ude, [C.home, '窓を、広げました。']],
  kanna: [SH.kanna, [C.home, 'たなが、入ったんです。\n窓が、入らなくて。']], bungo: [SH.bungo, [C.home, '板の字が、直ってるか、\n毎朝、見てます。']], inada: [SH.inada, [C.home, '船長、名前で呼ぶように\nなりました。……落ち着かない。']], kasago: [SH.kasago, [C.home, '返事は、一回で、いいそうです。']],
  yonaga: [SH.yonaga, [C.act3, '一つ、上向きに置くんです。\nだれかの、でしょう。'], [C.home, '茶わんは、ふせて置くと、\n早くかわきます。']],
};
// ───── ハルカ ─────
const voiced = new WeakSet(); // 帆の 外で、夜に ヨナガの 声を 聞いた 人
const hkSay = say('haruka', [HN, [C.act3, '飛べるよ。……今日は、飛ばない。', 'あの人に、帆の上で、初めて\n『左』って言われなかった。'], [C.home, '……用、思い出しただけだから。'], [K.talk, 'コズエの豆、うすい皮まで\nむけてるんだよ。'], [C.start, 'トワの前だと、背中が伸びるの。\n……何でだろ。', 'その布、いい字でしょ。\nわたしのは、六枚目。']]);
const haruka = (x) => (x.flag(C.act3) && voiced.has(x.c) && once(x, 'hk_voice') ? S(HN, '……知り合い、一人、できた。') : hkSay(x));

// ───── ハルカを さがす（3人に 聞くと、夜の 鐘）─────
const LOOKFOR = { ask1: S(FK.kassha, 'ハルカ？　上へ行く綱が、\n一本、ゆれてたよ。'), ask2: S(FK.ko, '走ってた。\nくつ、片方だった。'), ask3: N('ハルカのくつだ。\n中から、白い砂が、少し出た。'), ask4: S(MD, 'あの子の分、まだ、\nいれてあるの。') }, ASKS = Object.keys(LOOKFOR);
const askAll = (k) => [...LOOKFOR[k], ['flag', K[k]], ['sync'], call((run) => (ASKS.filter((q) => run.owner.char.flags[K[q]]).length >= 3 && !run.owner.char.flags[K.kane] ? [sfx('c18a_creak_all'), hush(900), ...mark(K.kane)] : []))];
const asking = (x, k) => (x.flag(C.window) && !x.flag(K.kane) && (!x.flag(K[k]) || ASKS.filter((q) => x.flag(K[q])).length >= 3) ? askAll(k) : null); // 3人目の 後、鐘の 前で 切れても、だれに 聞いても 鐘が 鳴る

// ───── 市・箱の 店 ─────
const market = (x) => {
  if (!x.flag(K.ichi)) return [...S(FK.ichi, 'うちは、物と物で替えるの。'), ...S(NO, '金しか、ないんだが。'), ...S(FK.ichi, 'まあ、きれい。丸いのね。\nじゃあ、それで。'), ['flag', K.ichi], ['sync'], ...shopM()];
  const st = [[C.act3, ['おかみの分の豆、よけてあるの。']], [C.window, ['今日は、灯の油と、\n便せんが売れるの。', '……書いても、出す所が\nないのにねえ。']], [C.home, [`${kan(SHIPS.length)}人分、豆が余っちゃって。`]], [C.start, ['重い物から、どうぞ。\n軽いと、飛んで……行かないけど。']]].find(([f]) => x.flag(f));
  return [...(st && once(x, `ichi${st[0]}`) ? S(FK.ichi, ...st[1]) : []), ...shopM()];
};
const box = (x) => [...N('箱に、字がある。\n「切れ端。お代は、かごへ。ツギ」'), ...(once(x, 'hako') ? S(KG, '見張ってるわけじゃ、ねえぞ。') : []), ...shopT()];

// ───── 調べられる 物 ─────
const two = (k, ...l) => (x) => next(x, k, l.map((t) => N(t)));
const stage = (x, l) => N(l.find(([f]) => !f || x.flag(f))[1]);
const ROPE = '綱が、長さの順に並ぶ。\n一番短い物も、捨てていない。', SHUT = '船の窓だ。閉まっている。';
const LOOK = {
  // 町
  stall: () => N('品物の横に、名前はない。\n「だれの」とだけ、聞かれる。'), beans: () => N('皮をむいた豆と、これからの豆。\nこれからの方が、少ない。'), oil: () => N('「一日一てき」と書いてある。\n二てき、入れた跡がある。'), rope: () => N(ROPE), board: (x) => stage(x, [[K.knot, '四つ目の結び目。\nほどいて、結んだ跡がある。'], ['', '結び目の、板だ。\n四つ目の所が、空いている。']]),
  round: (x) => stage(x, [[C.window, '指二本分、開いている。'], ['', SHUT]]), wash: () => N('小さい物から、大きい物へ。\n風がないので、棒で、ゆらす。'), stick: () => N('「朝百回　夕百回」。\n左利き用と、右利き用がある。'), sign: () => N('「本日　煮こみ」。\n裏も「本日　煮こみ」。'), clock: () => N('四分、遅れている。\nみんな、四分早く来る。'),
  hisu: () => N('並べて置いた、いす。\n一つは、少し低い。'),
  post: two('post', '子どもの背の高さが、きざんである。\n四十年分、ある。', '名前が、一つだけ、とても高い所に。\n「ハルカ　羽つき」'), win: () => N('窓が、少しだけ開いている。\n中で、湯のわく音がする。'), narabi: (x) => stage(x, [[C.window, '窓が、開いている。\n戸の前を、はいたばかりだ。'], ['', SHUT]]),
  ladder: () => N('三段目だけ、新しい。\n重い物を持って上る人の、足の所だ。'), bell: () => N('長く、使っていない。\nほこりは、付いていない。'), shoe: (x) => asking(x, 'ask3') || LOOKFOR.ask3,
  // しおり場
  stone: () => N('帆のふちを、押さえている。\n「春風のいかり」と、書いてある。'), broom: () => N('柄が、手の形に、すりへっている。'), sand: () => N('今日の砂。\n外へ、もどす用の袋がある。'), isu: () => N(`いすが、${kan(SHIPN)}。\nだれも、片づけない。`), fuda: () => N('「ヨナガ」。\n角が、きちんと合わせてある。'), ato: (x) => stage(x, [[C.window, '横に、小さい跡が増えた。\n並んで、比べたらしい。'], ['', '風がないので、残っている。']]),
  // 家の 中
  bowls: () => N('人数分ある。\n数えた人は、いないらしい。'), sail: () => N('一針ごとに、少しもどっている。'), pins: (x) => stage(x, [[C.act3, '針山が、一つ。糸が、切ってある。'], ['', '太い針の、細い所だけになった物が\n二十本。どれも、さびていない。']]), spool: () => N('白い糸だけだ。'), stove: (x) => stage(x, [[C.act3, 'なべは、火にかけたままだ。'], ['', '火は、いつも、弱火だ。']]),
  nails: (x) => stage(x, [[C.home, 'くぎだけが、並んでいる。'], ['', '名札が、並んでいる。\nはしのくぎは、すりへっている。']]), kanna: (x) => stage(x, [[C.home, '二つ、残っている。\nもう、だれかが皿を置いた。'], ['', '作りかけの、たなだ。']]), pods: (x) => stage(x, [[C.home, '向きが、全部そろえてある。'], ['', '豆のさやだ。まだ、温かい。']]),
  pan: () => N('三十年、火を落としていない。'), desk: () => N('湯飲みが、二つ。\n……三つ目は、たなの一番前にある。'),
  // 帆の 上
  name: () => N('「二代目大漁」。\n一代目より、少し大きい。'), below: () => N('布の下に、市の灯が見える。'), sbroom: () => N('帆の上にも、ほうきがある。'), today: () => N('「今日　二枚」。\n字が、船団の板と同じだ。'), patch: two('patch', '名前の所に、布が当ててある。\nぬい目が、ほかより新しい。', 'この帆だけ、すみに、\n小さく、二人分の手の跡がある。'),
  thin: () => N('灯に当てると、向こうがすける。\n月が、見えた。'), powder: () => N('白い粉が、布に落ちている。\nさわると、ほんのり温かい。'), seam: (x) => stage(x, [[C.act3, 'その隣に、小さな穴が、\n一列に並んでいる。'], ['', '長い、もどるぬい目だ。']]), needle: () => N('半分だけ、残っている。\n布で、くるんである。'),
  // 外
  hata: () => N('旗が、立ててある。\n前より、深く差してある。'), ita: () => N('たなの板だ。\n「邪魔なら、薪に。カンナ」'),
};

// ───── より道1 三つの 返事 ─────
const readyYa = (x) => x.flag(C.act3) && x.flag(KB.lend) && !x.flag(K.ya);
const start3 = () => [...S(KG, '上は、客がいる。静かにしろ。'), hush(1500), rustle, hush(700), tap, hush(400), tap, hush(400), tap, hush(700), ...S(KG, '渡せる日が、来たな。', '……早かった。もう少し、\nかかると思ってた。'), ['choice', '', ['預かる', '今は、やめておく'], [[rustle, ...mark(K.ya)], []]]];
const cook3 = () => [rustle, cloth, hush(700), cloth, hush(700), ...N('「ひとつまみ多く。\nしまったと思え」'), ...S(MH, '……しまった、か。'), rustle, hush(900), rustle, hush(1300), ...S(MH, 'しまった。'), hush(3000), tap, hush(700), ...S(MH, '……これだ。三十年、', 'しまった、と思わないように、\nしていたんだ。'), ...mark(K.y1)];
const door3 = () => [rustle, ...N('「まだ、わしじゃ」'), ...S(HZ, 'まあ。……まあ。', 'お茶が、長い人でね。', 'うちを、最後にするんですよ。\nいつも。'), ...S(SP, 'お茶が出るから、だって。'), hush(900), ...S(HZ, '……言えば、よかったのに。', '毎朝、怒っていたの。わたし。'), ...mark(K.y2)];
const rope3 = () => [rustle, ...N('「兄ちゃんへ。\nぼくは、まだ、流されてます」'), ...S(NM, '…………。', '字が、うまくなってる。'), ...S(NO, 'たるの上で、書いてた。'), ...S(NM, '流されながら、ですか。', '……おれは、もう\n流されないのに。'), ...mark(K.y3)];
const all3 = (x) => x.flag(K.y1) && x.flag(K.y2) && x.flag(K.y3) && !x.flag(K.yend);
const [WX, WY] = c(ED.watch), seatX = (i) => ED.chairs.x + ED.chairs.dx * i + 0.5, SY = ED.chairs.y + 0.4;
const night3 = () => [
  ['bgm', null], fadeOut, ['guestHide', true], toTime('night'), NIGHT, ['teleport', W.edge, WX, WY + 0.4, 'down'], man('mohei', seatX(4), SY, 'down', '_sit'), man('hatsuse', seatX(5), SY, 'down', '_sit'), man('namari', seatX(6), SY, 'down', '_sit'), sp(WX - 1.4, WY + 0.2, 'down'), no(WX + 1.6, WY + 0.2, 'down'), ['look', seatX(5), SY], fadeIn, hush(1500),
  ...S(MH, 'コックさまは、呼びませんよ。', 'この時間は、なべの前です。'), ...S(NM, '弟も、今ごろは、海に向かって、\n返事をしてるんで。'), ...S(HZ, 'わたしは、最後で、けっこう。\n慣れていますから。'), sfx('c18a_call'), hush(900), names18(), hush(4000), cloth, hush(900), far('ハツセさん。'), hush(2600), far('……郵便です。'), hush(4000), man('hatsuse', seatX(5), SY + 0.4, 'down'), rustle, hush(700), cloth, hush(900), ...S(HZ, 'まあ、今日は、早いんですね。'), ['face', 'hatsuse', 'left'], hush(900), ['face', 'hatsuse', 'right'], hush(1100), ...S(HZ, 'お先に。'), ['face', 'hatsuse', 'down'], hush(700), ...S(HZ, '……はい。今、開けます。'), ...gone('hatsuse'), sfx('c18a_flap'), act('at', 'c18x_ato', seatX(5), SY + 1.2, 'down', { shadow: false }),
  ['face', 'mohei', 'right'], ['face', 'namari', 'left'], hush(3000), ...S(NM, '一番でしたね。'), ...S(MH, 'ああ。……一番だ。'), man('mohei', seatX(4), SY + 0.4, 'right'), sfx('c18a_drag'), hush(1100), ...S(MH, '明日は、煮こみを\n持って来よう。'), ...mark(K.yend), fadeOut, ...gone('mohei', 'namari', 'at', 'sp', 'no'), ['look'], NOW, ['bgm', 'resume'], fadeIn, obj(),
];
const pin = () => [...S(KG, '四つ目の所は、まだ空けてある。', 'これは、ツギが拾った。\n……返した先が、決まってねえ。'), gift16(G.eri, I.eri, 'ぬい針の、えり止めだ。')];

// ───── 前からの 人の 一言（台本の id → 今 言う 事。まだ 何も ない 時は null）─────
const st = (x, ...l) => { const hit = l.find(([f]) => x.flag(f)); return hit ? hit[1]() : null; };
const TALK = {
  c18b_x_kuga: (x) => st(x, [C.act3, () => next(x, 'kgc', [S(KG, '上に、客だ。茶は、出した。'), S(KG, '四十四本、一本ずつだ。\n先は、長え。')])], [C.window, () => S(KG, '窓が開いたか。……そうか。')], [C.home, () => S(KG, '寝台が、二つ空いた。\n……はくか、たまには。')], [C.start, () => S(KG, 'おかみの飯は、うまかったろ。')]),
  c18a_x_fuura: (x) => st(x, [C.tear, () => N('羽に、朝のつゆが付いている。\n夜の間、開いていたらしい。')], [C.start, () => N('外を向いて、座っている。')]), c18a_x_birds: (x) => st(x, [C.tear, () => N('何羽か、帆の方を向いている。')]),
  c18a_orca_h: (x) => st(x, [C.act3, () => next(x, 'orc', [[...S(OR, '……三本、足り、'), hush(2000), ...S(NO, '一本、貸してる。'), hush(3000), ...S(OR, 'そうか。……いや、いい。')], S(OR, '急がんでいい、と言っとけ。\n……だれだか、知らんが。')])], [C.home, () => S(OR, `${kan(SHIPN)}人か。飯が、いるな。`)], [C.start, () => S(OR, '町？　……人が、いるのか。')]),
  c15a_chizu: (x) => st(x, [C.act3, () => S(CZ, '窓の数は、いくつでしたか。\n……数えない方が、いいですか。')], [C.home, () => S(CZ, `帰る線が、${kan(BACKN)}本。\nみんな、行き先が、ちがいます。`)], [C.start, () => S(CZ, '空が、布なんですか。\n……地図に、つぎ目を描きますね。')]),
  c16a_doko: (x) => st(x, [C.home, () => S(DK, '鳥も、名前を呼んだら、来る？\n……全員の名前、考えてるとこ。')]), c17d_keeper: (x) => st(x, [C.act3, () => S(KP, 'お椀を三つ出す方が、よそにも\nいらっしゃるのですね。')], [C.home, () => S(KP, `${kan(SHIPN)}名さま、お着きの晩は、\nおむすびで、おゆるし願いました。`)]),
  c18a_buddy_h: (x) => st(x, [C.home, () => N('寝そべっている場所が、少し\n船の近くになった。')]), c18a_robo: (x) => st(x, [C.home, () => S(RB, `お着きの方、${kan(SHIPN)}名。うち、\nたな、一つ。確認しました。`)]), c18a_x_tools: (x) => st(x, [C.home, () => N('すき間は、二つのままだ。')]),
  c17d_ship: (x) => st(x, [C.act3, () => S(SV, 'お名前の無い方へは、何と、\nお呼びすれば、よいでしょう。')], [C.home, () => next(x, 'svc', [S(SV, 'おかえりなさい、を、昨夜は、\n言えませんでした。'), S(SV, 'お帰りになる所が、わたしでは、\nありませんので。')])]),
  c18b_x_shavings: (x) => st(x, [C.window, () => N('木の栓が、一つ。\n今年の分には、まだ早い。')]),
  // カモメ港
  c18b_x_hata: say('hata', HARBOR.hata), c18b_x_haha: say('hatahaha', HARBOR.hatahaha), c18b_x_isaki: say('isaki', HARBOR.isaki),
  c18a_bento: (x) => st(x, [C.home, () => next(x, 'btc', [S(PT.bento, '今日は、豆ぬきです。'), S(PT.bento, '『物足りない』ですって。')])]), c18a_kasa: (x) => st(x, [C.home, () => S(PT.shigure, 'まだ、降りません。')]), old_sailor: (x) => st(x, [C.home, () => S(PT.oyaji, 'あいつ、鍋のふたで、\n煮物を作りおった。')]),
  harbor_master: (x) => st(x, [C.home, () => next(x, 'gmc', [S(GM, '洗い物が、早くてな。\n茶をいれる間がない。'), S(GM, '板に、空いた行を作った。\n名前は、来てから聞く。')])]), captain_port: (x) => st(x, [C.home, () => next(x, 'mac', [S(MA, '船より、名前の方が、\n呼ぶのに力がいるね。'), S(MA, 'あんたたちの名前は、\nだれが呼んでるんだい。')])]),
  port_kid: (x) => st(x, [C.home, () => [...S('港の子ども', '中に、カモメ、いた？'), ...S(NO, 'いた。赤いひもの。'), ...S('港の子ども', '……パン、毎日焼いてもらう。')]]),
  c18a_x_cups: (x) => st(x, [C.home, () => N('茶わんが、人の数と同じだ。\n……一つ、ふせてある。')]), c18a_x_board: (x) => st(x, [C.home, () => N(`${kan(BACKN)}の名前に、日付が入った。\n「ブンゴ」は、書き直してある。`)]),
  // ハネノの 町・より道1の 後
  c5_sorane: (x) => st(x, [C.window, () => S('長ソラネ', '窓が開くと、風はまず、\n音から入って来るそうです。')]), c5_pipi: (x) => st(x, [C.window, () => [...S('ピピ', '布の町にも、凧、ある？'), ...S(SP, '風が、ないの。'), ...S('ピピ', 'じゃあ、走って上げるんだ。\n……今度、教えてあげる。')]]),
  c8rd_last_host: (x) => st(x, [K.yend, () => next(x, 'poc', [S(PO, '順番を、変えた。'), S(PO, '四十年ぶりに、な。')])]), fq_galley_v1: (x) => st(x, [K.yend, () => S(CK, '呼びに行く？　わしがか。\n……塩を、見とらんといかん。')]), c17d_x_uki: (x) => st(x, [K.yend, () => S(UK, '兄ちゃん、呼んでますー。\n船が、うるさいって言いますー。')]),
};

// ───── つなぎ ─────
const talk = Object.fromEntries(Object.entries(FOLK).map(([k, l]) => [k, say(k, l)]));
const PEOPLE = {
  ...talk, kassha: (x) => asking(x, 'ask1') || hikkoshiTalk(x) || talk.kassha(x), ko: (x) => asking(x, 'ask2') || talk.ko(x), mado: (x) => asking(x, 'ask4') || talk.mado(x), ichi: market, hako: box, haruka,
  hi: (x) => { const l = talk.hi(x); return l && x.flag(C.moth) && !mine(x, G.akari) ? [...l, hand18(G.akari, I.akari, [hush(700), ...S(FK.hi, '夜、歩くんだろう。\n腰に、下げていきな。', '足元は、へらさん方がいい。')], 'c18c_side')] : l; },
  mohei: (x) => (x.flag(K.ya) && !x.flag(K.y1) ? cook3() : talk.mohei(x)), hatsuse: (x) => (x.flag(K.ya) && !x.flag(K.y2) ? door3() : talk.hatsuse(x)), namari: (x) => (x.flag(K.ya) && !x.flag(K.y3) ? rope3() : talk.namari(x)),
  // その 後: しおり場（夜だけ）・ホシフル村
  mohei_e: () => S(MH, '来ませんね。……いや、来られても\n困る。火が、ついてる。'), namari_e: () => S(NM, '綱、少し長くしました。\n返事をした時、届くように。'), hatsuse_h: (x) => next(x, 'hzh', [S(HZ, '今は、うちが最初です。'), S(HZ, 'それで、最後まで、いるんですよ。\nこの人。')]),
  ...Object.fromEntries(Object.entries(HARBOR).filter(([k]) => !['hata', 'hatahaha', 'isaki'].includes(k)).map(([k, l]) => [`${k}_h`, say(`${k}_h`, l)])),
  mebaru_h: (x) => { const l = say('mebaru_h', HARBOR.mebaru)(x); return l && [...l, ...obi18(x)]; }, // 第2幕の 綱の 帯を まだ もらって いない 人
};
export const sideScripts18c = (on) => ({
  ...Object.fromEntries(Object.entries(LOOK).map(([k, f]) => [`c18c_x_${k}`, on(f)])), ...Object.fromEntries(Object.entries(PEOPLE).map(([k, f]) => [`c18c_t_${k}`, on((x) => f(x) || [])])),
  c18c_answer_event: Object.assign(on((x) => (all3(x) ? [['choice', '', ['夜を待つ', 'まだ歩く'], [night3(), []]]] : [])), { late: night3 }),
});
export const SIDE18C_STORY = ['c18c_answer_event'];

// 前からの 人: 前からの たのまれごとの とちゅう → 前の より道・場面（印が つく 物）→ 今の 一言 ＋ 前の 用事（選ぶ 所・店 など）→ 前の 話
const BUSY = (q) => !['say', 'sfx', 'wait'].includes(q[0]), OLDSCREEN = (x) => screenOld(x.here?.s, 'c18c_side'), TELL = ['call', (run) => tellScreenOld(run.world, run.init)];
const run0 = (f, x) => (typeof f === 'function' ? f(x) || [] : f || []);
const base = (f, x) => { QUIET18.on = true; try { return run0(f, x); } finally { QUIET18.on = false; } }; // 第2幕の 一言は ぬいた、前の 用事だけ
export const QUIET18C = { on: false }; // 第4幕（story-c18d-side.js）: この 幕の 一言を 言わない（新しい 一言に かわる 時）
const wrap = (prev, id) => (x) => {
  if (QUIET18C.on) { const q = QUIET18.on; try { return run0(prev, x); } finally { QUIET18.on = q; } }
  const now = questNow18b(id)(x) || oldQuest18(id)(x) ? null : TALK[id](x); if (!now) return run0(prev, x);
  if (id === 'c18a_orca_h') return [...now, ...coat18(x)]; // 第1幕の コートを まだ もらって いない 人
  const l = base(prev, x); if (l.some((q) => q[0] === 'flag')) return l;
  return id === 'c17d_ship' ? [...now, ...l.filter((q) => !(q[0] === 'say' && q[1] === SV))] : l.some(BUSY) ? [...now, ...(id === 'c15a_chizu' ? l.filter((q) => q[0] !== 'say') : l)] : now; // チズ … 前の 幕の 一言は 重ねず、発見帳の 用事だけ
};
const kuga = (prev) => (x) => {
  if (!x.flag(C.start)) return run0(prev, x);
  if (readyYa(x)) return OLDSCREEN(x) ? [TELL, ...run0(prev, x)] : start3();
  const l = run0(prev, x); if (l.some(BUSY)) return x.flag(C.act3) && !x.flag(KB.lend) && once(x, 'three') ? [...S(KG, 'たなの上に、三本、残ってる。\n先に、それだ。'), ...l] : l;
  return x.flag(K.yend) && ITEMS[I.eri] && !mine(x, G.eri) && once(x, 'pin') ? pin() : (QUIET18C.on ? null : TALK.c18b_x_kuga(x)) || l;
};
export function applySide18c(SCRIPTS) {
  const over = (id, g, scene) => { const prev = SCRIPTS[id]; if (!prev) return; const f = Object.assign(g(prev), prev); if (scene || prev.sceneOf) f.sceneOf = (x) => (scene?.(x) && !OLDSCREEN(x) ? 'c18c_side' : prev.sceneOf?.(x) || null); SCRIPTS[id] = f; };
  for (const id of Object.keys(TALK)) if (id !== 'c18b_x_kuga') over(id, (p) => wrap(p, id));
  over('c18b_x_kuga', kuga, readyYa);
  over('c18c_homori', (prev) => (x) => [...(x.flag(C.act3) && once(x, 'homori') ? S(FK.homori, 'おかみの帆を、わしがぬっとる。\n……おそくて、すまん。') : []), ...run0(prev, x)]); // 年寄りの 帆守り（帆の 上。しかけの 係の 人）
  over('c18c_reel_6', (prev) => (x) => { const l = run0(prev, x); return l.length && once(x, 'reel6') ? [...N('油が、さしてある。\n手の跡が、一人分だけ深い。'), ...l] : l; }); // 2階の 巻き上げ機（しかけの 係）。初めて 調べた 時
  // 夜の 声: home の 後は、名前の 分からない 人へも。act3 の 後は、一晩おきに もう2つ
  const nights = new WeakMap();
  QUIET18.night[0] = (x) => { if (!x.flag(C.home)) return null; const n = nights.get(x.c) || 0, more = x.flag(C.act3) && n % 2 === 0; nights.set(x.c, n + 1); if (more) voiced.add(x.c); return [[0, 'フウラ。', 1], [0, '名前の、分からん人。'], [0, '……茶は、あるぞ。'], ...(more ? [[0, 'ハルカさん。'], [0, 'ふいたいす、使ってください。']] : [])]; };
}
