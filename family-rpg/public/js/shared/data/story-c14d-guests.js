// 第4部 第3章 第4幕「わけあう日」の、招待状の 12人（第148回 A役）。遊びの 数字と ことば。遊びの しくみは world/qv-scenes-c14d.js
// ※ ネタバレ注意（docs/plan-part4.md の 19）
//   12人とも、「手ぶらで いい」と 言われると みやげを 持って きたがる → その 支度を 手伝う（1人 1つの 短い 遊び。10〜30びょう。失敗は ない）
//   もとの 人の 台本を つつむ（guestScript）: 渡す／ほかの話（店・たのまれごとは 今まで どおり）／やめる
import { C14D, C14D_GUEST, C14D_GUEST_ON, C14D_GUEST_MIN, C14D_TRACKS, guestCount14d, letterLevel } from '../maps/c14d-flags.js';
import { C14D_GUESTS, C14D_MARK } from '../maps/c14d-names.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const W = Object.fromEntries(Object.entries(C14D_GUESTS).map(([k, g]) => [k, g.who]));
const SP = SPICA_NAME, NO = 'ノクト', KI = 'キラジョ', BO = 'ボヤッチ', ZU = 'ズラッカ';
export const GUEST_HOOKS = {}; // sing … 歌の 練習（data/story-c14d.js が 入れる。読みこみが ぐるぐる しない ように）

// ───── 遊び（しゅるいと 所）─────
//   chase … にげる 物を つかまえる / search … 音を たよりに さがす / carry … くんで 運ぶ / fall … 落ちて くる 物を 受ける / beat … 光った 所を 順番に ふむ
//   at・r … 物が 出る 所の まん中と 広さ / box … 場面の わく [x0, y0, x1, y1]（この 中に いる 人が 遊ぶ）
export const GUEST_PLAY = {
  granny: { kind: 'chase', map: 'overworld', at: [27, 104], r: 8, box: [16, 94, 42, 116], hide: ['dog'], who: ['dog'], times: 4, t: 'ポチを追いかけろ', slip: 'するり！', slipLine: 'ポチは、するりと、手をすりぬけた！', got: 'つかまえた！', tired: 'はっ、はっ、はっ…', how: '招待状を取ったポチを、つかまえよう' },
  barga: { kind: 'chase', map: 'duna', at: [33, 28], r: 9, box: [20, 16, 54, 40], who: ['sand_pirate', 'sand_pirate2', 'pirate_kid'], times: 2, t: '風呂ぎらいの、三人', got: 'つかまった〜！', slip: 'ひゃっ！', slipLine: 'つるっと、手がすべった！', tired: 'ひい、ひい…', how: 'にげる子分を、つかまえよう' },
  trio: { kind: 'chase', map: 'c11b_back', at: [22, 33], r: 8, box: [12, 26, 36, 40], who: ['c14dx_mecha'], times: 4, t: 'お皿並べメカを止めろ', slip: 'がしゃん！', slipLine: 'スイッチを、おした！　…まだ、動く！', got: 'ぷしゅー…', tired: 'ぷすん、ぷすん…', how: 'メカの背中の、スイッチをおそう' },
  ami: { kind: 'search', map: 'south', at: [28, 50], r: 8, box: [16, 40, 42, 60], t: '砂の中の、三つの鈴', what: [['大きな鈴', 'りーん。大きな鈴だ！　あと二つ'], ['中くらいの鈴', 'ちりん。もう一つ、見つけた！'], ['小さな鈴', 'ちりちり。小さな鈴だ！']], how: '鈴の音が、高くなる方へ、歩いてみよう' },
  orca: { kind: 'search', map: 'sea', at: [47, 37], r: 8, box: [36, 26, 60, 48], t: 'じいさんの大工道具', what: [['かなづち', 'かなづちだ！　…魚のかごの中だった'], ['のこぎり', 'のこぎりだ！　…洗たく物と、ほしてあった'], ['ものさし', 'ものさしだ！　…ねこが、まくらにしていた']], how: 'かちゃかちゃ、と音がする方へ' },
  obaba: { kind: 'carry', mode: 'cool', map: 'north', from: [90, 81], to: [103, 87], box: [84, 74, 112, 94], t: '温泉のたる', fromArt: 'c14dx_spring', toArt: 'c14dx_tub', art: 'c14dx_oke_hot', color: '#ff9a6a', full: '熱々だ！', some: 'ぬるめだけど、いい湯だ', hold: '熱い、熱い！', oops: '', go: '冷める前に、たるへ！', how: '湯気の立つ所で、湯をくもう' },
  mermaid: { kind: 'carry', mode: 'spill', map: 'c12b_reef', from: [16, 5], to: [13, 14], box: [2, 1, 24, 17], t: '人魚の、旅のたる', fromArt: 'c14dx_spring', toArt: 'c14dx_tub', art: 'c14dx_oke', full: 'ざっぶーん！', some: 'ちゃぷん', hold: '海の水だ。重い！', oops: 'ちゃぷっ！', go: 'こぼさないように、歩いて、たるへ', how: '岩場の水辺で、海の水をくもう' },
  sui: { kind: 'carry', mode: 'spill', map: 'c12c_village', from: [25, 9], to: [6, 9], box: [1, 1, 29, 16], t: '川のスイカ', fromArt: 'c14dx_suika3', toArt: 'c14dx_basket', art: 'c14dx_suika', color: '#6ad86a', sfx: 'step', full: 'ごろん。りっぱだ！', some: 'ごろん。…少し、ひびが入った', hold: 'まんまるで、すべる！', oops: 'おっとっと！', go: '落とさないように、歩いて、かごへ', how: '川べりの、冷えたスイカを取ろう' },
  pipi: { kind: 'fall', map: 'hanono', at: [35, 10], r: 6, box: [24, 3, 46, 19], goal: 8, art: 'c14dx_wata', sway: 1.1, t: '雲のわたあめ', got: 'ふわっ！', miss: 'しゅん…', how: '落ちてくる雲を、輪の所で受けよう' },
  astel: { kind: 'fall', map: 'peak_top', at: [13, 13], r: 7, box: [2, 2, 25, 21], goal: 9, art: 'c14dx_hoshi', sway: 0.3, t: '星くずひろい', got: 'ぱちっ！', miss: 'ころん…', how: '落ちてくる星くずを、輪の所で受けよう' },
  donga: { kind: 'beat', map: 'north', at: [112, 45], r: 6, box: [98, 34, 126, 54], pads: 3, goal: 12, art: () => 'c14dx_anvil', say: ['トン！', 'テン！', 'カン！'], t: 'トン、テン、カン', how: '光った金床で、打とう' },
  queen: { kind: 'beat', map: 'c11b_front', at: [17, 34], r: 6, box: [6, 26, 30, 41], pads: 6, goal: 14, art: (on) => (on ? 'c14dx_moon_on' : 'c14dx_moon'), say: ['たん！', 'たん！', 'たたん！'], t: '光る石の、手拍子', how: '光った石を、順番に、ふもう' },
};

// ───── ことば（read … 招待状を 読んで・お願い／hint … 引き受けた 時／during … とちゅう／done … できた 時／after … 来る ことに なった あと、家で）─────
export const GUEST_TALK = {
  granny: {
    read: () => [...S(W.granny, 'おや、お手紙かい。\n「手ぶらで来ても、いいんだよ」…。'), ...S(W.granny, 'ほっほっほ。そう言われると、\nよけいに、手ぶらでは、行けんのう。'), ['sfx', 'run'], ...N('横から、ポチが、招待状を、ぱくっ。\n…走っていった！'), ...S(W.granny, 'これ、ポチ！\nまだ、場所を読んどらんぞ！')],
    during: () => S(W.granny, 'ポチはのう、少し走ると、息が切れる。\nそこを、つかまえるんじゃ。'),
    done: () => [...N('ポチは、しっぽをふって、招待状を返した。\n…はしっこが、かじってある。'), ...S(W.granny, '場所の所だけ、残っとる。\nえらいのう、ポチ。'), ...S(W.granny, 'ルカも、つれて行こうかの。\n星祭りのおだんごを、どっさり、持ってな。')],
    after: () => S(W.granny, 'おだんごを、丸めとるところじゃ。\n…四百は、さすがに、手がつかれるのう。'),
  },
  donga: {
    read: () => [...S(W.donga, '祭りだと？　四百人だと？\n…なら、しゃもじが、小さすぎるだろうが！'), ...S(NO, 'まだ、何も言ってないぞ。'), ...S(W.donga, '今から、打つ！　でっかいのをな！\n相づちを、たのむ。光った金床を、たたけ！')],
    during: () => S(W.donga, 'トン、テン、カンだ！\n光った金床の所へ、走れ！'),
    done: () => [...S(W.donga, 'できたぞ！　…でかすぎて、\n戸口から、出ねえ。'), ...S('ピッケ', '親方！　それ、ぼくなら、ねられるよ！'), ...S(W.donga, 'かべを、こわすか。\n…こわして、行くか。')],
    after: () => S(W.donga, 'かべは、もう、こわした。\n風が、すうすうするぜ。'),
  },
  obaba: {
    read: () => [...S(W.obaba, 'ほう。遠くから、大勢、来るんじゃな。\n…なら、みんな、足がくたびれとる。'), ...S(W.obaba, '足湯じゃ。湯を、たるごと、持って行くぞい。\nおまえさん、手伝ってくれるかの。')],
    during: () => S(W.obaba, '湯は、待っとる間に、冷めるでな。\n走っても、ええんじゃよ。'),
    done: () => [...S(W.obaba, 'うむ、うむ。いい湯かげんじゃ。'), ...N('たるの中に、いつの間にか、\nサルが一ぴき、入っている。'), ...S(W.obaba, '…それも、行くそうじゃ。')],
    after: () => S(W.obaba, 'サルが、もう一ぴき、増えとった。\n…たるを、大きいのに、かえんとのう。'),
  },
  ami: {
    read: () => [...S(W.ami, 'お祭り！？　行く、行く、行く！'), ...S(W.ami, 'わたし、鈴を鳴らす係がいい！\n「ごはんだよー」って！'), ...N(`${W.ami}は、ポケットを、ひっくり返した。\n砂が、さらさらと、こぼれた。`), ...S(W.ami, '…鈴、三つとも、落としちゃった。')],
    during: () => S(W.ami, '耳をすますとね、ちりん、って聞こえるの。\n近いほど、高い音！'),
    done: () => [['sfx', 'bond'], ...S(W.ami, 'ちりん、ちりん、りーん！'), ...S(W.ami, 'ね、よく聞こえるでしょ。\nこれなら、迷子になった人も、来られるよ。')],
    after: () => S(W.ami, 'りーん！　ごはんだよー！\n…えへへ。練習！'),
  },
  barga: {
    read: () => [...S(W.barga, 'わけあう日、だと？\n…うばう方なら、得意なんだがな。'), ...S(W.barga, 'がはは！　冗談だ！\n野郎ども、全員で行くぞ！　…その前に、風呂だ！'), ...N('子分たちが、三人とも、目をそらした。'), ['sfx', 'run'], ...S(W.barga, 'あっ、こら！　にげるな！\nおい、つかまえてくれ！')],
    during: () => S(W.barga, '三人だ。すばしっこいが、\nすぐに、息が上がる。'),
    done: () => [...N('三人とも、ぴかぴかになった。\n…だれが、だれだか、分からない。'), ...S('砂の海賊', 'かしらも、入ってくださいよ。'), ...S(W.barga, 'おれは、先週、入った。'), ...S('サラ', '全員で、入るんだよ！')],
    after: () => S(W.barga, '見ろ、この、つるつるの、おでこ！\n…三回も、洗われた。'),
  },
  pipi: {
    read: () => [...S(W.pipi, '手ぶらで、いいの？\n…やだ！　ぼく、雲のわたあめ、持ってく！'), ...S(W.pipi, 'でもね、一人で取ると、\n下りるまでに、食べちゃうんだ。'), ...S(W.pipi, '上から落とすから、下で、受けて！')],
    during: () => S(W.pipi, '輪っかが、光った所に、落ちるよ！\nゆっくりだから、大丈夫！'),
    done: () => [...S(W.pipi, 'わあ、ふわふわの、山だ！'), ...N(`${W.pipi}の口が、真っ白だ。`), ...S(W.pipi, '…食べてないよ？')],
    after: () => S(W.pipi, 'わたあめ、数えたら、一つ減ってた。\n…不思議だねえ。'),
  },
  astel: {
    read: () => [...S(W.astel, '「手ぶらで来ても、いいんだよ」…。\n竜に、手ぶらも何も、ないのだがな。'), ...S(W.astel, '…小さいころ、パンを半分、もらったことがある。\nあの味は、今でも、忘れぬ。'), ...S(SP, 'じゃあ、一緒に食べよう！\nとなりに、ねそべればいいよ！'), ...S(W.astel, 'では、みやげを。\n星空を、ひとゆすり、しよう。…下で、受けてくれ。')],
    during: () => S(W.astel, '輪の光る所に、落ちる。\nあわてずに、待つとよい。'),
    done: () => [...S(W.astel, 'うむ。星くずは、ふりかけに、よい。\n口の中で、ぱちぱち、はじけるぞ。'), ...S(W.astel, 'ユキナも、乗せて行こう。\n…食卓に、しっぽを、ぶつけぬようにせねば。')],
    after: () => S(W.astel, 'ねそべる練習を、している。\n…しっぽの置き場が、難しい。'),
  },
  queen: {
    read: () => [...S(W.queen, 'お祭りに…わたしが？'), ...S(W.queen, '玉座では、なくて。\nだれかの、となりに、座っても…よいのですか。'), ...S(SP, 'うん！　つめれば、座れるよ！'), ...S(W.queen, '…でも、わたし、\n手拍子の、打ち方を、知らないのです。'), ...S(W.queen, '光る石を、順番に、ふんでみせて。\n…覚えます。')],
    during: () => S(W.queen, 'たん、たん、たたん…。\nもう少し、見ていても、いいですか。'),
    done: () => [...S(W.queen, 'たん、たん。…たたん。'), ...S(W.queen, '…できました。\n今の、できていましたよね？'), ...S('星の子ホタル', 'できてた、できてた！\nもう一回！')],
    after: () => S(W.queen, 'たん、たん、たたん。\n…ろうかで、練習しています。'),
  },
  trio: {
    read: () => [...S(KI, 'あーら。招待状？　このキラジョさまに？\n…どうしてもって言うなら、行ってあげるわ！'), ...S(BO, '朝から、かばんに、詰めてるでまんねん。'), ...S(KI, 'おだまり！　お土産は、これよ！\n名付けて、お皿並べメカ！'), ...S(ZU, '…スイッチ…入れた…ぜ。'), ['sfx', 'run'], ...S(KI, 'まだ、早ーーい！！')],
    during: () => S(KI, '背中のスイッチを、四回よ、四回！\n一回じゃ、止まらないの！'),
    done: () => [...N('メカが止まった。\n通りに、お皿が、きれいに百枚、ならんでいる。'), ...S(KI, 'ほーら、ごらんなさい！\n大成功じゃない！'), ...S(BO, '…全部、裏返しでまんねん。')],
    after: () => S(KI, 'おめかしに、三日かかるのよ。\n忙しいんだから、話しかけないで！　…で、何？'),
  },
  orca: {
    read: () => [...S(W.orca, '四百人の、食卓だあ？\n…いすが、足りねえだろうが。'), ...S(W.orca, 'いい板が、ある。長いすを、作ってやる。\n…む。かなづちが、ねえ。'), ...S(W.orca, 'わしが、なくしたんじゃねえぞ。\n道具が、かくれたんだ。')],
    during: () => S(W.orca, '工房の外だ。\n近くへ行きゃあ、かちゃかちゃ、鳴る。'),
    done: () => [...S(W.orca, 'よし、そろった。あとは、かんなだ。\n…かんなは、どこだ。'), ...N('かんなは、じいさんの、頭の上にあった。'), ...S(SP, '…言う？'), ...S(NO, '…そっと、しておこう。')],
    after: () => S(W.orca, 'なんだ、じろじろ見やがって。\n頭に、何か、付いてるか。'),
  },
  mermaid: {
    read: () => [...S(W.mermaid, 'お祭りは…陸の上なのですね。\nわたしたちは、水がないと、しおれてしまいます。'), ...S('人魚の子どもミルル', 'たる！　たるに、入って行く！'), ...N('みんなが、ミルルを見た。\n…名案だった。'), ...S(W.mermaid, 'では、たるに、海の水を。\nこぼさないように、お願いしますね。')],
    during: () => S(W.mermaid, '走ると、こぼれてしまいますよ。\nゆっくりで、いいのです。'),
    done: () => [...N('ミルルが、たるに、すぽんと入った。'), ...S('人魚の子どもミルル', 'ゆらゆらするー！'), ...S(W.mermaid, '…そのたるを、運ぶのは、\nどなたかしら。'), ...N('みんなが、こちらを見た。')],
    after: () => S(W.mermaid, 'たるの中で、歌うと、よくひびくのです。\n…くせに、なりそうです。'),
  },
  sui: {
    read: () => [...S(W.sui, 'まあ、まあ。遠くまで、よう来たのう。\n…お祭りかい。'), ...S(W.sui, 'なら、スイカじゃ。\n川がもどって、初めて、なったスイカじゃよ。'), ...S(W.sui, '川べりで、冷やしてある。\nかごまで、運んでくれるかの。')],
    during: () => S(W.sui, '走ると、すべって、落ちるでな。\nだっこして、歩くんじゃよ。'),
    done: () => [...S(W.sui, 'ほう、ほう。みんな、ぶじじゃ。'), ...S(W.sui, 'ひびが入っても、いいんじゃよ。\n半分こが、早くなるだけじゃ。')],
    after: () => S(W.sui, 'ミオがのう、種を、とっておくんじゃと。\n来年の、お祭りの分。'),
  },
};

// ───── 目標（あと 何人）─────
const KNUM = ['', '一', '二', '三', '四', '五'];
export const INVITE_LEFT = [5, 4, 3, 2, 1].map((n) => `会いたい人へ、招待状を届けよう（あと${KNUM[n]}人）`);
export const INVITE_DONE = '谷の村で、祭りの仕込みを始めよう';
export const inviteObjective = (has) => { const n = guestCount14d(has); return n >= C14D_GUEST_MIN ? INVITE_DONE : INVITE_LEFT[n]; };

// ───── 台本 ─────
const bgmStep = () => ['call', async (run) => { await run.runSteps([['bgm', C14D_TRACKS.letter, { level: letterLevel(guestCount14d((f) => !!run.owner.char.flags?.[f])) }]]); }];
// 来る ことに なった（遊びの おわり。world/qv-scenes-c14d.js から）
export const guestDone = (k) => [
  ...GUEST_TALK[k].done(),
  ['flag', C14D_GUEST[k]], ['unflag', C14D_GUEST_ON[k]], ['sync'],
  ['sfx', 'item'],
  ...N(`${W[k]}が、わけあう日に、来てくれる！`),
  ['call', async (run) => { const has = (f) => !!run.owner.char.flags?.[f]; if (!has(C14D.invite)) await run.runSteps([['objective', inviteObjective(has)]]); }], // 仕込みが 始まった あと・クリアの あとに よんだ 時は 今の 目標の まま
  bgmStep(),
];
// その 人の 台本を つつむ。old … もとの 台本
export function guestScript(k, old) {
  return (x) => {
    const was = () => (old ? old(x) : []);
    if (!x.flag(C14D.start)) return was();
    if (x.flag(C14D_GUEST[k])) return x.flag(C14D.act4) ? was() : [['choice', `${C14D_GUESTS[k].who}だ。`, ['祭りの話', 'ほかの話', 'やめる'], [GUEST_TALK[k].after(), was(), []]]];
    const on = x.flag(C14D_GUEST_ON[k]);
    return [['choice', on ? `${C14D_GUESTS[k].who}の、お願いの途中だ。` : `${C14D_GUESTS[k].who}に、招待状を渡す？`, [on ? 'もう一度、聞く' : '渡す', 'ほかの話', 'やめる'], [
      on ? [...GUEST_TALK[k].during(), ...N(`（${GUEST_PLAY[k].how}）`)] : [bgmStep(), ...GUEST_TALK[k].read(), ['flag', C14D_GUEST_ON[k]], ['sync'], ...N(`（${GUEST_PLAY[k].how}）`)],
      was(), [],
    ]]];
  };
}
// だれを つつむか（人の 台本の id → 招待状の 人）
export const GUEST_WRAP = { elder: 'granny', c3_donga: 'donga', c3_obaba: 'obaba', c4_ami: 'ami', c4_barga: 'barga', c5_pipi: 'pipi', c3_dragon_awake: 'astel', c11d_queen_talk: 'queen', c11c_trio1: 'trio', c11c_trio2: 'trio', c11c_trio3: 'trio', c12a_orca: 'orca', c12b_chief: 'mermaid', c12c_granny: 'sui' };

// ───── 仕込みの 大なべが できた ─────
export const potDone = () => [
  ['sfx', 'sparkle'],
  ...N('ふわあ、と、湯気が上がった。\n谷じゅうに、いいにおいが、広がっていく。'),
  ...S('コージ', '味見は、一人、三回までだぜ。\n…四回目は、見ないふりしてやる。'),
  ['flag', C14D_MARK.pot], ['sync'],
  ['call', async (run) => { await run.runSteps(GUEST_HOOKS.sing?.(false) || []); }], // つづけて 歌の 練習 → わが家の一品（data/story-c14d.js。とちゅうで 切れたら コージに 話す）
];
