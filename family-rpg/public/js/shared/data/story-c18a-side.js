// 第6部 第1章 第1幕の 台本 3: より道（持ち主の いる ぼうし・ドアだけの 原・ピピの 凧・青い 帆の 船）・調べられる 物・人の 一言（第173回 物語の 係）※ ネタバレ注意
//   印だけ（持ち物は ふえない。見た目の 品 3つは 1人 1回）。前からの 用事が ある 人は、一言の あとに そのまま つづける
import { gift16 } from './story-c16b.js';
import { hand18 } from './gift18.js';
import { C18A_GIFT } from '../maps/c18a-names.js';
import { HILL17D } from '../maps/c17d-names.js';
import { S, N, SP, NO, CZ, OR, KP, DK, GM, K, A, hush, sfx, pic, next, nextStay, list, w } from './story-c18a-kit.js';
import { lookPerch } from './story-c18a-in.js';

const TO = '灯台守のトーマじい', MA = '船長マリナ', PI = 'ピピ', HA = '旗を持った子', HH = '旗を持った子の母', SO = '長ソラネ';
const flag = (f) => [['flag', f]];

// ───── 持ち主の いる ぼうし ─────
const HAT = { 1: [...N('紺色の、古いぼうし。\n右の側だけ、白くあせている。'), ...S(NO, 'ずっと同じ方から、\n強い光を受けてた人だ。')], 2: [...N('白い船長ぼうし。ほとんど、新しい。\n内側に「一日目」と書いてある。'), ...S(NO, '船長なのに、\nぼうしをかぶってないやつ…。', '一人、知ってるな。')], 3: [...N('小さな、毛糸のぼうし。\nあごひもが、三本も付いている。'), hush(2000), ...S(SP, 'ノクト？'), ...S(NO, '……これは、おれが返しに行く。')] };
const pick = (i) => (x) => (x.flag(K[`hat${i}`]) ? [] : [sfx('c15b_rustle'), ...(x.flag(K.hat1) || x.flag(K.hat2) || x.flag(K.hat3) ? [] : [...S(SP, '名前、書いてないね。'), ...S(NO, 'よく見ろ。\nぼうしは、けっこう、しゃべる。')]), ...HAT[i], ...flag(K[`hat${i}`])]);
const vane = (x) => [...(x.c?.flags[C18A_GIFT.mimi] ? N('ぼうしの下から、小さな風見が\n出てきた。') : [sfx('sparkle'), gift16(C18A_GIFT.mimi, 'c18af_mimi', 'ぼうしの下から、小さな風見が\n出てきた。')]), ...S(NO, '残りも、返すとしたら、\n何年かかる。'), ...S(SP, '数えたら、だめだよ。')];
const toma = () => [...S(TO, '……ほう。三十年ぶりじゃ。', '沖の船に、手をふったらな。\nぼうしの方が、先に行きおった。'), ...S(SP, 'その船は？'), ...S(TO, 'もどったとも。次の春に。', 'ぼうしだけが、もどらんかった。'), hush(1800), ...S(TO, '…二度は、やらんぞ。'), ...flag(K.back1)];
const marina = () => [...S(MA, '…どこで、それを。', '船長になった日さ。\nかっこつけて、船首に立った。', '五分で、飛んだよ。'), hush(1000), ...S(SP, 'かぶらないの？'), ...S(MA, '船が、全部帰ったらね。'), ...flag(K.back2)];
const pipiHat = () => [...S(PI, 'あっ。ぼくの！', '飛ぶ練習の時、いつも、\nぼうしだけ、先に飛んだんだ。'), ...S(NO, 'だから、ひもを足した。'), ...S(SP, 'ノクトが、ぬったの？'), ...S(NO, '…二本目まではな。'), hush(2000), ...S(PI, '三本目は、自分でやった。\n兄ちゃん、いなかったから。'), ...S(NO, '……。', 'おれのより、丈夫だ。'), ...S(PI, 'ほんと？'), ...S(NO, 'ここまで、切れてない。'), ...flag(K.back3)];

// ───── ドアだけの 原（1つ 3秒の 景色。じゅん番に、すき間の 明かりが うつる）─────
const VIEW = {
  1: () => N('パンの焼ける、においがした。'), 2: () => N('五さい。六さい。…十三さい。', '十四さいの線だけ、\n字が、自分の字だ。'), 3: () => [...N('裏返すと「すぐもどります」だった。'), sfx('c18a_rin')], 4: () => N('窓の向こうだけ、波がある。'), 5: () => N('だれかを起こさないように、\nそっと閉めた。'),
  6: () => [...N('だれかが、すぐ取りに来る\nつもりだったらしい。'), gift16(C18A_GIFT.glove, 'c18af_glove', '取っ手に、片方だけの手袋が、\nはさんであった。')],
};
const door = (i) => (x) => {
  const open = i === 1 || x.flag(K[`d${i - 1}`]); if (!open) return N('まだ、開かない。\nすき間も、暗い。');
  if (i === 7) return [...N('かぎが、かかっている。'), hush(1500), ...N('中から、かかっている。'), ...(x.flag(K.d7) ? [] : flag(K.d7))];
  return [sfx('door'), pic('door', { n: i }), hush(3000), ...VIEW[i](), pic(), sfx('door'), hush(500), ...(x.flag(K[`d${i}`]) ? [] : flag(K[`d${i}`]))];
};

// 丘へ 帰る（着く 所は リレミト・糸と 同じ。data/warp-kinds.js の SCRIPT_ENTRY）
const toHill = () => [['fade', 'out'], ['teleport', HILL17D.map, HILL17D.stand.x + 0.5, HILL17D.stand.y + 1.5, 'down'], ['fade', 'in']];

// ───── ピピの 凧 ─────
const kiteUp = () => [...S(PI, 'あ、兄ちゃん！　{name}も！'), ...S(NO, '何を上げてる。'), ...S(PI, '凧。…朝から、降りて来ないんだ。', '町のみんなのは、もう、\nどこにあるか、分からない。'), sfx('c18a_reel'), hush(900), ...S(NO, '…手を放せ。'), ...S(PI, 'でも、お気に入りなんだ。'), ...S(NO, 'おまえごと、持って行かれる。'), hush(1500), sfx('c18a_reel'), w(300), sfx('c18a_reel'), hush(2600), ...S(PI, '……行っちゃった。'), ...S(NO, '見かけたら、拾っといてやる。'), ...S(PI, 'どこで？'), ...S(NO, '……これから行く所で、だ。'), ...flag(K.kite0)];
const kites = (x) => [...N('凧が、何十も引っかかっている。'), ...(x.flag(K.kite0) && !x.flag(K.kite1) ? [...N('糸巻きに「ピピ」と書いてある。\nノクトが、だまって、拾った。'), ...flag(K.kite1)] : [])];
const kiteBack = () => [...S(PI, 'あった！　…ほんとに、行ったんだ。'), ...S(NO, '言っただろ。'), ...flag(K.kite2)];

// ───── 青い 帆の 船 ─────
const blue = (x) => [...N('帆が、まだ新しい。青い帆だ。\n足跡が、奥へ続いている。四人分。'), ...(x.flag(K.blue) ? [] : flag(K.blue))];
const hata = (x) => {
  if (x.flag(K.told)) return S(HA, '……昼は、おれの番だから。');
  if (x.flag(K.blue)) return [...S(SP, '青い帆の船、見たよ。だれも乗ってなかった。'), hush(1500), ...S(NO, '足跡があった。四人分だ。\n…自分の足で、歩いて行ってる。'), ...S(HA, '父ちゃんの船、四人乗りだ。'), hush(1000), ...S(HA, '……昼は、おれの番だから。'), ...(x.night ? [['fade', 'out'], ...flag(K.told), hush(600), ['fade', 'in']] : flag(K.told))]; // 夜は、話した 後で 家へ 帰る
  return next(x, 'hata', [S(HA, '父ちゃんの船、帆が青いんだ。\n遠くからでも、分かるんだぞ。'), S(HA, '見張りは、交代だ。\n昼がおれで、夜が母ちゃん。')]);
};

// 夜の 番（旗を 持った 子の 母。maps/c18a-people.js の @night）
const haha = (x) => nextStay(x, 'haha', [S(HH, '昼は、あの子。\n夜は、わたしです。'), S(HH, '振り方は、あの子に\n教わりました。'), S(HH, '暗い海にも、\n音は、届きますから。')]);

// 帆布の コート: 嵐の 中から 帰って 来たら、オルカが 手渡す（いっしょに いる 家族にも 1人 1つ）
export const coat18 = (x) => (x.flag(A.through) && !x.c?.flags[C18A_GIFT.coat] ? [hand18(C18A_GIFT.coat, 'c18af_coat', [hush(700), ...S(OR, '帆が一枚、余った。\n着て行け。', '…すそは、見るな。')])] : []);

// ───── 調べられる 物 ─────
const NOTE = {
  drum: ['打っても、返事はない。\n…少し、待ってみた。'], chart: ['東のはしに、紙が一枚、足してある。\nまだ、何も書いていない。'], nest: ['巣の中を、きれいに掃除してある。\nふかふかの、こけがしいてある。'], garden: ['首を動かさずに、礼をした。\n…ひざだけで。'],
  post: ['カモメの足のあとだけ、残っている。'], board: ['船の名前と、出た日が書いてある。\nもどった日は、空いたままだ。'], cups: ['茶わんが、人の数より一つ多い。\nどれも、温かい。'], fish: ['魚が残っている。\nぬすむやつが、来ないからだ。'],
  cap1: ['内側に、時間割が書いてある。\n三時間目だけ、二重丸だ。'], cap2: ['つばを、だれかがかじっている。\n馬の歯形だ。'], cap3: ['ノクトが乗せていた、花のぼうしだ。\n…元の所に、置いてある。'],
  letter1: ['「牛乳二本。一本でもよい。」'], letter2: ['「拝啓　先日のお手紙、三回読みました。\n四回目は、返事をいただいてから」'], letter3: ['「やっぱり、出さない事にします。」'], letter4: ['「母さん、金はいらない。\n塩を、送ってください。」'], letter5: ['「……着いたよ。」\nその先は、にじんで読めない。'],
  mast: ['船の名前が、ほってある。\n「春風」「大漁」「二代目大漁」'],
  cargo: ['「割れ物注意」の箱だ。\n割れていない。'], menu: ['「本日　魚のスープ」。\n毎日、その札だったらしい。'], dishes: ['大きい順に、重ねてある。\nほこりが、ない。'], clock: ['針が、左へ回っている。\n…時間は、合っていた。'], lamp: ['油が、いっぱいに入っている。'], sail: ['小さなあなを、星の形に切った布で\nふさいである。'],
  birds: ['人が近づいても、動かない。\n…目だけが、外を見ている。'], gull: ['足に、港の赤いひもを巻いている。\nカモメ港のカモメだ。'], small: ['羽に、鉄の森のこけが付いている。'],
};
const LOG = [N('「一日目。船は無事。\n上下が、逆さなだけだ。」'), N('「九日目。風を待つ。」'), N('「三十日目。風を待つのを、やめた。\n机を、こちらに付け直した。」'), N('「三十一日目。よくねむれた。」'), [...N('……。'), hush(1000), ...N('「呼びに来た子がいた。町があるそうだ。\nランプの油は、次の人に、置いていく。」')]];
export const sideScripts18 = (on) => ({
  ...Object.fromEntries(Object.entries(NOTE).map(([k, l]) => [`c18a_x_${k}`, on(() => N(...l))])),
  ...Object.fromEntries([1, 2, 3].map((i) => [`c18a_x_hat${i}`, on(pick(i))])), ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`c18a_x_door${i}`, on(door(i))])),
  c18a_x_vane: on(vane), c18a_x_kites: on(kites), c18a_x_blue: on(blue), c18a_hata: on(hata), c18a_haha: on(haha), c18a_x_log: on((x) => next(x, 'log', LOG)),
  c18a_x_tools: on((x) => N(`かんなの刃が、よく磨いてある。\n${x.flag(A.off) ? 'すき間が、二つになっている。' : 'いつも一つ、すき間が空いている。'}`)),
  c18a_x_umbrella: on((x) => next(x, 'kasa', [N('風で裏返ったかさが、花のように\n開いている。'), [...N('荷札が、結んである。きれいな字だ。', '「かさ。骨一本折れ。直せる。\n持ち主、左利き」'), ...S(NO, '…札は、当分、見たくないな。'), ...S(SP, 'これは、番号じゃないよ。')]])),
  // 物語の 印が 何も ないのに 浜に 立って いる 時（古い 保存・見て いない 所での 直し）: 丘へ もどす。丘からは 歩いて どこへでも 行ける
  c18a_home_event: on(() => [...N('遠くで、名前を呼ぶ声がする。'), ...toHill()]),
  // 呼ばれた 人は、かべを 通って 帰れる。呪文も 道具も ない 人が、内側に 閉じこめられない ように（遠くの 声の 場面の あとから）
  c18a_x_fuura: on((x) => [lookPerch(), ...next(x, 'fu', [N('上に、フウラがいる。\n外を向いて、座っている。'), N('顔だけ、こちらへ向けた。\n…また、外を見る。')]), ...(x.flag(K.voice) ? [...N('遠くで、名前を呼ぶ声がする。'), ['choice', '', ['声の方へ帰る', 'やめる'], [toHill(), []]]] : []), ['look']]),
  c18a_x_bottle: on((x) => next(x, 'bin', [N('字がにじんで、読めない。'), N('栓が、木で出来ている。\n丁寧に、削ってある。')])),
  c18a_x_bow: on((x) => N(x.night ? '灰色のかべの、ずっと向こう。\nほんの少し、だいだい色の所がある。' : '灰色のかべが見える。')),
  c18a_x_ikari: on(() => [sfx('c18a_bell'), ...N('いかりの横に、座っている。\n鐘が、低く鳴った。')]),
  // 新しい 人
  c18a_orca_h: on((x) => { const l = coat18(x); return l.length ? [...S(OR, '……帰ったか。'), ...l] : next(x, 'orh', [S(OR, '……帰ったか。'), S(OR, 'めしは、多めに炊いてある。\n…それだけだ。')]); }), c18a_buddy_h: on(() => [...N('東を向いて、寝そべっている。\nしっぽが、ぱたん。')]),
  c18a_bento: on((x) => next(x, 'bento', [S('包みを二つ持った人', 'お弁当、毎朝作るんです。二人分。\n…帰ったら、食べるでしょう。'), S('包みを二つ持った人', '今日は、あの人のきらいな豆にしました。\n文句を言いに、来ればいいんです。')])),
  c18a_kasa: on((x) => next(x, 'kasa2', [S('かさを持った人', 'わたしは、見送りに来たんです。\n十日前に。'), S('かさを持った人', '…なんとなく、帰りそびれて。')])),
  c18a_robo: on(() => S('ロボット', 'まもなく、お着きです。\n昨日も、そう申し上げました。')),
});
export const SIDE18_STORY = ['c18a_x_hat1', 'c18a_x_hat2', 'c18a_x_hat3', 'c18a_x_blue', 'c18a_hata', 'c18a_x_kites'];

// ───── 人の 一言（台本の id → 今 言う 事。まだ 何も ない 時は null）─────
const F = (x, f, l) => (x.flag(f) ? l() : null);
const TALK18 = {
  c15a_orca: (x) => F(x, A.bird, () => S(OR, '布の事なら、もう言った。\nいい布だ。')) || F(x, A.start, () => S(OR, '…なんだ。\nわしの顔に、海図でも付いてるか。')),
  c15a_chizu: (x) => F(x, A.through, () => S(CZ, '中の事、少しずつでいいので、\n教えてください。線にします。')) || F(x, A.start, () => S(CZ, '地図の紙、もう三枚、足しました。\n雲の方が、早いんです。')),
  c16a_doko: (x) => F(x, A.start, () => S(DK, '今日も打つよ。だって、\n聞こえてるかもしれないもん。')), c17d_keeper: (x) => F(x, A.off, () => S(KP, 'なべは、火にかけてあります。\n…今日で、続けています。')),
  harbor_master: (x) => F(x, A.port, () => S(GM, '行くのか。…止めはせん。\n茶わんを一つ、足しておくぞ。')) || F(x, A.bird, () => S(GM, '守り星が、ずっと光っておる。\n聞いてやってくれんか。')),
  captain_port: (x) => (x.flag(K.hat2) && !x.flag(K.back2) ? marina() : F(x, K.back2, () => S(MA, 'あのぼうし、毎朝、向きを直してる。\n…海が、見えるようにさ。')) || F(x, A.bird, () => next(x, 'ma', [S(MA, '連れて帰って来る。それだけの事だろ。\n…って、言ったんだけどね。'), S(MA, 'あたしまで行ったら、\n待つ人が、また一人増えるだけだとさ。')]))),
  old_sailor: (x) => F(x, A.bird, () => S('年寄りの船乗り', 'カモメがおらんとな。\n霧の日に、陸の方角が分からんのじゃ。')), port_kid: (x) => F(x, A.bird, () => S('港の子ども', 'カモメにパンをやる係、\nおれなんだ。…パン、固くなった。')),
  c5_sorane: (x) => F(x, A.start, () => next(x, 'so', [S(SO, 'この町では、風の事を\n『行ってきます』と呼ぶ人もいます。'), S(SO, '帰る風には、名前がありません。\n…長く、ふいていないので。')])),
  c5_pipi: (x) => (!x.flag(A.start) ? null : !x.flag(K.kite0) ? kiteUp() : x.flag(K.kite1) && !x.flag(K.kite2) ? kiteBack() : x.flag(K.hat3) && !x.flag(K.back3) ? pipiHat() : F(x, K.back3, () => S(PI, 'もう、小さいんだけどね。\n糸巻き入れに、ちょうどいいよ。'))),
  c12b_keeper: (x) => (x.flag(K.hat1) && !x.flag(K.back1) ? toma() : F(x, K.back1, () => S(TO, '明かりはな、帰る船が、\nない夜にも、つけるんじゃ。'))),
  c17d_x_feather: (x) => F(x, A.bird, () => N('フウラの羽だ。\n…ずっと前から、来ていたらしい。')),
};
// 前の 用事（選ぶ 所・店・場面 など）が ある 時は、一言の あとに つづける。印の つく 場面の 時は、その場面だけ
//   call は、まだ 渡して いない 品（オルカの 板・ドコの 牛乳と ぬいぐるみ）。前の 言葉は 言わずに、品だけ のこす。call 1つだけは ただの 会話（story-c17d.js の plain と 同じ）
const BUSY = (st) => !['say', 'sfx', 'wait', 'call'].includes(st[0]);
const wrap = (prev, talk) => (x) => { const say = talk(x); if (!say) return list(prev, x); if (say.some((q) => q[0] === 'flag')) return say; const l = list(prev, x); return l.some(BUSY) ? [...say, ...l] : l.length > 1 ? [...say, ...l.filter((q) => q[0] === 'call')] : say; };
export function applySide18(SCRIPTS) {
  for (const [id, talk] of Object.entries(TALK18)) { const prev = SCRIPTS[id]; if (!prev) continue; const f = wrap(prev, talk); for (const k of ['split', 'storyIf', 'sameMap', 'needOwner', 'was17']) if (prev[k]) f[k] = prev[k]; SCRIPTS[id] = f; }
}
