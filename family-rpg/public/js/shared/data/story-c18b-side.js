// 第6部 第1章 第2幕の 台本 4（物語の 係）: より道1 宛名の 読める 三本・より道2 落とし主・行商・調べられる 物・人の 一言・夜の 声 ※ ネタバレ注意（docs/part6/serifu-c18b.txt）
//   印だけ（持ち物は ふえない。見た目の 品は 1人 1回）。前からの 人は、前の 場面・用事が ある 時は 前の 方を 先に（下の wrap）
//   ★ 前からの 人から この 幕の より道が 始まる 時は、sceneOf が 'c18b_side' を 返す（画面の 版が 古い 人には 知らせて、前からの 用事だけ）
import { gift16 } from './story-c16b.js';
import { hand18 } from './gift18.js';
import { C18A_GIFT } from '../maps/c18a-names.js';
import { C18B_GIFT as G, C18B_ITEM as I } from '../maps/c18b-names.js';
import { KP18 as P, RP } from '../maps/c18b-spots.js';
import { screenOld, tellScreenOld } from '../screen-maps.js';
import { LAST9 } from '../maps/c8rd-side.js';
import { WQ } from '../maps/work-quests.js';
import { WQ11 } from '../maps/work-quests11.js';
import { C18B_SHOP } from './items-c18b.js';
import { S, N, SP, NO, CZ, OR, KP, SV, DK, GM, RB, KA, B, K, W, HN, KG, SE, ME, I0, IS, KO, HH, TG, FAR, mark, hush, sfx, next, list, voice, fadeOut, fadeIn } from './story-c18b-kit.js';

const CK = 'もと船のコックのシオじい', PO = '手紙を預かるゆうびん屋さん', UK = 'ウキ', CP = 'ツリバリ船長', RU = '絵かきのルイ', MI = 'バッターのミナミ', BA = 'ホシミばあちゃん', MA = '船長マリナ', PI = 'ピピ', LU = '包みを二つ持った人', KS = 'かさを持った人';
const rustle = sfx('c15b_rustle'), tap = sfx('c15c_tap');
const goTo = (map, p, dir = 'down') => [fadeOut, ['teleport', map, p.x + 0.5, p.y + 0.5, dir], fadeIn];
// 今の 段（新しい 方から）: [[印, 言う 事], …]
const stage = (x, l) => { const hit = l.find(([f]) => x.flag(f)); return hit ? hit[1](x) : null; };
// 今 遊んで いる 間に 1回だけ（セーブには のこさない）
const seen = new WeakMap(), once = (x, k) => { const c = x.c; if (!c) return false; const s = seen.get(c) || seen.set(c, new Set()).get(c); return !s.has(k) && !!s.add(k); };

// ───── より道1 宛名の 読める 三本 ─────
const pack = () => [...S(KG, '上の口に、三本、別にしてある。', '逆向きだ。中から、外へ\n出そうとしたびんだ。'), ...S(NO, '宛名が、読める。'), ...S(KG, '読めても、おれには、運べねえ。'), hush(1500), tap, ['choice', '', ['預かる', '今は、やめておく'], [[...S(SP, '届けるだけで、いいの？'), ...S(KG, '……書く気があるなら、紙は出す。'), rustle, ...N('白い紙を、三枚もらった。\n角が、きちんとそろっている。', '宛名は、カモメ港のコックさま。\nホシフル村の郵便屋さま。', 'それから、\n「びっくり大サーカス号　ウキへ」。'), ['flag', K.pack], ['sync']], []]]];
const cook = () => [rustle, ...N('「コックさま。あの煮こみの塩は、\nどれだけ入れましたか。」', '「三十年、まねをしていますが、\nああ、なりません。」'), hush(900), ...S(CK, '……あいつか。', '皿洗いのくせに、いつも\nなべの前にいた。'), hush(700), sfx('c18a_cloth'), hush(900), sfx('c18a_cloth'), hush(500), ...S(SP, 'どれだけ、入れるの？'), ...S(CK, 'ひとつまみ、多く入れる。', 'それから、しまった、と思う。'), ...S(NO, '……それだけか。'), ...S(CK, 'しまった、が大事なんじゃ。'), rustle, hush(900), ...N('「ひとつまみ多く。\nしまったと思え」'), ...mark(K.l1)];
const post = () => [...S(PO, '……わし宛てか？', '四十年、配っとるが、\nわし宛ては、初めてじゃ。'), hush(700), rustle, hush(3000), rustle, ...N('「郵便屋さま。まだ、あなたですか。」', '「毎朝、戸の前で待っていた者です。\nいつも、うちだけ、最後でした。」'), hush(900), ...S(PO, '最後にしとったのはな。', 'あの家で、茶が出たからじゃ。'), rustle, hush(900), ...N('「まだ、わしじゃ」'), ...mark(K.l2)];
const brother = () => [rustle, ...N('「弟へ。流された先に、\n町がありました。」', '「ここは、風がないので、\nもう、流されません。　兄より」'), hush(700), ...S(UK, '兄ちゃんだー。', 'おれより先に、流された、\n兄ちゃんだー。'), ...S(CP, '……兄が、いたのか。'), ...S(UK, '言いましたー。三回、\n言いましたー。'), hush(1500), ...S(CP, '返事を、書け。', '今日は、見張りは、いらん。'), rustle, hush(900), sfx('c18a_creak'), hush(900), ...N('「兄ちゃんへ。\nぼくは、まだ、流されてます」'), ...mark(K.l3)];
const lend = () => [rustle, hush(700), tap, hush(500), tap, hush(500), tap, hush(900), ...S(NO, '本人に、渡さないのか。'), ...S(KG, '渡す。'), hush(2000), ...S(KG, '……渡せる日が来たら、だ。'), tap, hush(1200), ...mark(K.lend), ...glasses()];
const glasses = () => [...S(KG, '目を、悪くするぞ。ここの字は。'), gift16(G.megane, I.megane, 'びんの底をみがいた、めがねだ。')];

// ───── より道2 落とし主 ─────
const THING = {
  o1: [N('「かさ。黄。骨一本、直した。\n持ち主、左利き」'), [...N('柄に、絵の具が付いている。\n左手の、親指の所だけ。'), ...S(SP, '開くと、お日様みたい。')]],
  o2: [N('「球。ぬい目、一か所つぶれ。\nよほど、いい当たり」'), N('うすい字で、「カモメキッズ」。')],
  o3: [N('「ちょうちん。願い事の字あり。\n読まずに、しまった」'), S(SP, 'ホシフル村の、星祭りのだ。')],
};
const lost = (k) => (x) => {
  const [tag, look] = THING[k]; if (x.flag(K[k])) return tag;
  const first = !['o1', 'o2', 'o3'].some((q) => x.flag(K[q]));
  return [...tag, ...look, ['choice', '', ['預かる', 'そのまま'], [[...(first ? [...S(NO, 'これの持ち主を、知ってる。'), hush(1500), ...S(KG, '……連れて来い、とは、\n言えねえな。'), ...S(NO, '返して来る。'), ...S(KG, '札は、ここに置いて行け。')] : []), rustle, ['flag', K[k]], ['sync']], []]]];
};
const rui = () => [...S(RU, 'おや。それは、一本前のかさだ。', '描くのに夢中でね。両手が、\nいる所だったんだ。'), ...S(NO, 'それで、放したのか。'), ...S(RU, 'うん。いい絵になったよ。'), hush(500), sfx('c18a_cloth'), hush(1300), ...S(RU, '……この骨、ぼくが\n左から持つのに、合わせてある。'), ...S(SP, '会った事もないのにね。'), ...mark(K.r1)];
const minami = () => [...S(MI, 'これ、わたしが打ったやつだ。', '目、つぶってたから、どこへ\n行ったか、分からなくて。', 'すごい音がしたのに、だれも\n信じてくれなかった。'), ...S(NO, '嵐の向こうに、落ちてた。'), hush(1500), ...S(MI, '……場外？'), ...S(NO, '場外だ。'), hush(1500), ...mark(K.r2)];
const hoshimi = () => [...S(BA, 'おやまあ。……どこまで、\n行っておったんじゃ。', 'おまえたちが、旅に出た晩にな。\nわしが、流したんじゃよ。'), hush(500), ...S(BA, '読んだのかい。'), ['choice', '', ['読んでいない', '少しだけ、見えた'], [S(BA, 'そうかい。\n願い事は、読まれると、いかんからの。'), S(BA, '仕方ないのう。\n字が、大きかったからの。')]], hush(2000), ...S(BA, 'まあ、もう、かなっとるがね。'), sfx('c15c_tap'), hush(500), ...N('ちょうちんを、戸口に下げた。\n火は、入れなかった。'), ...mark(K.r3)];
const RSET = ['r1', 'r2', 'r3'], TSET = ['t1', 't2', 't3'], count = (x, l) => l.filter((k) => x.flag(K[k])).length;
const BACK = { r1: '骨の直し方、ほめてたよ。', r2: '目が、真ん丸だった。', r3: '戸口に、下げてくれたよ。' };
const tagLess = (x) => {
  const t = count(x, TSET), fold = [rustle, hush(900), sfx('c18a_drag'), hush(700)];
  if (t === 0) return [...fold, ...S(KG, '……どんなやつだった。'), ...S(SP, BACK[RSET.find((k) => x.flag(K[k]))]), ...S(KG, 'そうか。'), ...mark(K.t1)];
  if (t === 1) return [...fold, ...S(KG, 'この台帳の右側に、字を\n書く日が来るとはな。'), ...mark(K.t2)];
  return [...fold, rustle, ...N('「お返し」の所に、三、と書いた。'), ...S(KG, 'あと、四千二百八。'), ...S(HN, '数えたら、だめだって。'), hush(2000), ...S(KG, '……座るか。'), ['choice', '', ['座る', 'そのまま'], [[...sit()], []]], ...mark(K.t3), ...apron()];
};
const sit = () => [sfx('c18a_cloth'), hush(1500), ...N('きしまない。\nいい、いすだ。')];
const apron = () => [...S(KG, '余りの札で、作った。\n名前の所は、空けてある。'), gift16(G.maekake, I.maekake, '札だらけの、前かけだ。')];

// ───── クガ（札の 家・上の たな）─────
const kugaSay = (x) => stage(x, [
  [B.act2, () => S(KG, 'セトは、礼がきれいだ。\n……昔から、そうだった。')], [K.shelf, () => S(KG, '丸を付ける時はな。いつも、\n筆を、新しくおろす。')], [B.kite, () => S(KG, '四十年、だれにも見せなかった。\n……いや、一人いる。')],
  [K.flown, () => S(KG, 'つえは、置いておく。\n取りに来なくて、いい。')], [B.call, () => S(KG, '骨は、あと三週間だ。\n……本人に、伝えたのか。')], [B.kuga, () => S(KG, '見まいなら、静かにしろ。\n落とし主なら、座れ。')],
]) || [];
const kuga = (x) => {
  const f = x.flag, mine = (k) => !!x.c?.flags[k];
  if (f(K.l1) && f(K.l2) && f(K.l3) && !f(K.lend)) return lend();
  if (count(x, RSET) > count(x, TSET)) return tagLess(x);
  if (f(K.shelf) && !f(K.pack)) return pack();
  if (f(K.lend) && !mine(G.megane)) return glasses(); // 後から 来た 家族にも 1人 1つ
  if (f(K.t3) && !mine(G.maekake)) return apron();
  return kugaSay(x);
};
const KANJI = ['〇', '一', '二', '三'];

// ───── ハルカ（道連れ）─────
let OLD = null; // 頂の ハルカの、第1幕の 話（c18a_x_haruka）
export const harukaOld = (x) => (OLD ? list(OLD, x) : []);
const hane = (x) => (x.c?.flags[C18A_GIFT.hane] ? [] : [hush(500), ...S(HN, 'これ、余ったやつ。…飛べないよ。'), gift16(C18A_GIFT.hane, 'c18af_hane', '布の羽を、くれた。\n何度も、直した跡がある。')]);
const haruka = (x) => [...(stage(x, [
  [B.act2, () => S(HN, '何。……見てないでしょ。')], [B.eater, () => S(HN, '耳に、残ってる。\n……言葉じゃないのに。')], [B.kite, () => S(HN, '走ってない。早足。')],
  [B.call, () => [...S(HN, '……ねえ。どんな顔してた。\nその子。'), ...S(SP, '『おそいよ』って。'), hush(900), ...S(HN, '……ふうん。')]],
  [B.kuga, () => S(HN, 'あのじいさん、札の字だけは、\nきれいでしょ。')], [B.start, () => next(x, 'hkb', [S(HN, '足元。……見てる？'), S(HN, 'あの山の上から飛ぶと、\nここの真上に落ちるんだよね。')])],
]) || []), ...hane(x)];

// ───── 綱の 帯: 待つ 係の メバル（二人を 待つ 間に 結んだ。いっしょに いる 家族にも 1人 1つ。第3幕は 港の メバルも）─────
export const obi18 = (x) => (x.flag(B.call) && !x.c?.flags[G.obi] ? [hand18(G.obi, I.obi, [hush(700), ...S(ME, '待ってると、手が、勝手に\n綱を結ぶんです。', '……帯に、なりました。')], 'c18b_side')] : []);

// ───── 行商（帆守りの 若い者 ツギ）─────
const goldOf = (run) => Number(run.init.char.gold) || 0;
const shop = () => ['call', async (run) => { const g = goldOf(run); await run.runSteps([['shop', C18B_SHOP]]); if (!run.aborted) await run.runSteps(S(TG, goldOf(run) < g ? '切れ端、確かに捨てました。' : '見なかった事に、しておきます。')); }];
const peddler = (x) => {
  const f = x.flag;
  if (!f(K.tsugi)) return [...S(TG, 'しっ。……お客さん？', 'おかみには、帆の切れ端を、\n捨てに行く、と言ってあります。'), ...S(NO, 'それは、切れ端じゃないな。'), ...S(TG, '切れ端です。\n……値札の付いた。'), ['flag', K.tsugi], ['sync'], shop()];
  if (f(B.act2)) return once(x, 'ts2') ? [...S(TG, 'セトさんが、来たんですって？\nぼくの事、何か言ってました？'), ...S(KG, '『切れ端は、足りているか』、だと。'), ...S(TG, '…………。'), shop()] : [shop()];
  return f(B.kite) && !f(B.eater) && once(x, 'ts1') ? [...S(TG, 'あの、裏の戸の向こう。\n何があるんです？'), hush(900), ...N('クガが、せきばらいをした。'), ...S(TG, '……聞かなかった事に、します。'), shop()] : [shop()];
};

// ───── 調べられる 物 ─────
const two = (k, ...l) => (x) => next(x, k, l.map((t) => (typeof t === 'string' ? N(t) : t)));
const NOTE = {
  // 札の 家（「」は クガの 札の 字）
  housedoor: '「家。屋根あり。すきま風なし。\n持ち主、探し中」', umbs: '「かさ。二十六本。\n左利きは、一本だけ」', hats: '「ぼうし。三十二件。\n持ち主、みな、頭あり」', shoes: '「くつ。左だけ。右は、まだ\n歩いているらしい」', teeth: '「入れ歯。上だけ。\n……困っているはず」', clock: '「時計。毎朝六時に鳴る。\nおれは、五時に起きる」',
  sign: '「看板。『本日開店』とある。\n本日が、いつか不明」', cage: '「かご。戸が開いている。\n出た後なら、よし」', report: '「通知表。本人のため、\n中は見ていない」', love: '「恋文。読んでいない」\n裏に「三行目まで読んだ。すまん」', plate: '「干物。食べた。すまん」', piano: '「かぎ盤、一つ。『ラ』。\n鳴らないが、『ラ』」', mirror: '「鏡。映った人の物ではない」',
  cradle: '「ゆりかご。空で来た。」\n「……空で、よかった」', ring: '「内側に、名前が二つ。急ぎ」\n急ぎ、の字だけ、大きい。', gloves: '「手袋。右手が、寒いはず」', keys: '「かぎ。百と六。\nみんな、家に入れたのか」', glasses: '「めがね。かけてみた。\n三番が、いちばん合う」', books: '「本。ぬれて、開かない。\n乾くまで、あと二年」', buttons: '「ボタン。数えない。\n数えたら、負けだ」',
  basin: '手ぬぐいが、四つ折りで掛けてある。\n石けんは、うすくて、丸い。', stove: '灰の中に、札のはしが残っている。\n「持ち主」とだけ読める。', table: '茶わんが、一つ。\nふせたままのが、もう一つ。', bag: '使い込んだ、革のかばんだ。\nこれだけ、札が無い。', sack: '重い。口が、しばってある。\n底から、白い砂がこぼれている。', marks: '砂の跡が、六つ。\n丸い物を、立てて置いたらしい。', boots: '白い砂が、付いている。\n今日、浜を歩いたらしい。',
  bed: '毛布が、きちんと、たたんである。', cane: '札は、付いていない。\nいつでも、使える所にある。', kite: '「ついた」。\nこれにも、札は無い。', door7: 'ドアの向こうから、\n浜の、しめったにおいがする。',
  // 宙づりの 船団
  nails: 'くぎが、長さの順に入っている。\nふたに「四百二十本」。', offplank: '板が、一列だけ無い。\n切り口に、やすりがかけてある。', nameplate: '「二代目大漁の弟」と、読める。', pins: '一つだけ、小さな靴下が\n残っている。', tally: '「今日　三枚」「今日　二枚」。\n最後の行は、「今日」だけ。', pulley: '油が切れて、鳴いている。', lifeboat: '中に、毛布と、水のたる。\nだれも、使わなかったらしい。', fog: '石を、落としてみた。\n……まだ、落ちているらしい。', shears: '刃を閉じて、ひもで結んである。\nハルカの、羽のひもだ。',
  // びんの 山
  foot: '紙が、一枚入っている。\n栓が、固い。', broken: '紙だけが、残っている。\n「……みなさま、お変わり」', clothstone: '石で、とめてある。\n石にも、丸が付けてある。', small: '押し花が、入っている。\n外の花だ。', fat: '紙が、十枚はある。\n……一枚目に「要点のみ」。', buried: 'ほかのびんより、ずっと古い。\n「無事です」の、「す」だけ読める。', carved: '持ち主が、海へ出す前に\n名前を、ほったらしい。', stormwall: '灰色の風が、すぐそこを流れる。\n手を出すと、押し返された。', moongap: 'かべに、細いすき間がある。\n月は、毎晩、ここを通る。',
  // 上の たな・外
  book: 'ひざの高さに、置いてある。\nしおりは、丸の無いページに。', cups: '二つある。\n一つは、使った跡がない。', window: '帆の下の町が、小さく見える。', apron: '四つに、たたんである。\n折り目が、二通り付いている。', shavings: 'けずりかけの木が、落ちている。\n……びんの栓くらいの、大きさだ。',
};
const LOOK = {
  lids: two('lids', '「ふた。九枚。\nなべは、一つも来ない」', 'たなの後ろに、何かある。\n……ふたが、じゃまで見えない。'), lids2: () => N('「ふた。九枚。\nなべは、一つも来ない」'),
  ball: (x) => [...N('「まり。はずむ。\n確かめたのは、三回だけ」'), ...(x.flag(B.call) && !x.flag(B.kite) || x.flag(B.act2) ? S(HN, '十回は、やってたよ。') : [])],
  yellowumb: lost('o1'), whiteball: lost('o2'), starlamp: lost('o3'),
  guest: (x) => (x.flag(K.t3) ? [['choice', '', ['座る', 'そのまま'], [sit(), []]]] : N('ほこりが、一つもない。\n座った跡も、ない。')),
  bell: (x) => [...N('「ご用の方は、鳴らしてください」'), ['choice', '', ['鳴らす', 'そのまま'], [[sfx('c18a_rin'), hush(1100), ...(x.flag(K.book) && !x.flag(B.act2) ? [] : next(x, 'bell', [S(KG, '…………なんだ。'), S(KG, '見えてるだろう。')]))], []]]],
  desk: (x) => next(x, 'desk', [N('「受け付け　四千二百十一件。」', `「お返し　${KANJI[count(x, TSET)]}件。」`), N('まだ、何も書いていない札だ。\n名前の所が、広く空けてある。')]),
  medicine: (x) => [...N('びんの字が、読めない。'), ...(x.flag(K.book) && !x.flag(B.act2) ? [] : S(KG, 'おれは読める。'))],
  poster: (x) => [...N('「落ちたら、すぐ来る事。\n落ちる前に来ても、よい」'), ...S(SP, 'ハルカのだ。'), ...(x.flag(B.kite) && !x.flag(B.act2) ? [] : S(HN, '……読まなくていい。'))],
  letter: two('let', '「着いた。」', '「着いた。船は、だめになった。」', '「こちらの冬は、雪がふる。\n雪は、白い灰に似ている」', '「妹が、走れるようになった。」', '「返事は、いらない。\n……いや、やっぱり、いる。」'),
  forty: two('forty', '四十本。同じ向きに、並べてある。', 'はしの一本だけ、少し、新しい。'),
  // 裏の はしご（上の たな）。初めて 下りる 時は c18b_home_event（story-c18b-bin.js）
  ladder: (x) => (x.flag(B.act2) ? [['choice', '', ['下りる', 'そのまま'], [goTo(W.r3, { x: RP[2].ladder.x, y: RP[2].ladder.y + 1 }), []]]] : N('「年寄り用」と書いてある。\n……今、書いたらしい。')),
  ladderfoot: () => [...N('「年寄り用」と書いてある。'), ['choice', '', ['上る', 'そのまま'], [goTo(W.shelf, P18.foot, 'down'), []]]],
};
const P18 = { foot: { x: 4, y: 14 } }; // 上の たなの はしごの 横
// 浜の 7つ目の ドア（札の 家へ）
const door7 = (x) => {
  if (!x.flag(B.kuga)) return null;
  const all = [1, 2, 3, 4, 5, 6].every((i) => x.flag(KA[`d${i}`])) && !x.flag(K.door);
  return [...N('かぎは、開いている。'), ['choice', '', ['入る', 'やめておく'], [[...(all ? [...N('ここだけ、向こうに人がいる。'), ['flag', K.door]] : []), sfx('door'), ...goTo(W.kuga, P.door7Back)], []]]];
};

// ───── 夜の 声（内側の 土地。夜に 1回。足は 止めない: 1歩の 間に まとめて 送り、画面の 側で 間を 空けて 浮かべる）─────
const night = new WeakMap(), NIGHT_GAP = 12 * 60000;
const nightVoice = (x) => {
  const w = x.here?.world, now = w?.now?.() ?? 0, f = x.flag; if (!x.c || !w || (night.has(x.c) && now - night.get(x.c) < NIGHT_GAP)) return [];
  night.set(x.c, now);
  const far = QUIET18.night.map((g) => g(x)).find(Boolean) || [[B.call, 'お弁当、できてますよ。'], [K.flown, 'かさ、持って来ました。'], [B.eater, '全船、もどれ。……以上。'], [B.act2, '茶が、入っとるぞ。']].filter(([k]) => f(k)), l = [[`……${x.c.name}。`], ['スピカ。……ノクト。'], ...far.map(([, t, own]) => (own ? [t] : [t, FAR]))];
  return [['call', (run) => { run.batch.push(sfx('c18a_call'), ...l.map(([t, name], i) => voice(t, { delay: 1500 + i * 2400, ...(name ? { name } : {}) }))); }]];
};

// ───── 人の 一言・前からの 人の より道（台本の id → 今 言う 事。まだ 何も ない 時は null）─────
const F = (x, f, l) => (x.flag(f) ? l() : null), quest = (x, on, done, l) => (x.flag(on) && !x.flag(done) ? l() : null);
const QUEST = { // より道（印が つく）
  fq_galley_v1: (x) => quest(x, K.pack, K.l1, cook), c8rd_last_host: (x) => quest(x, K.pack, K.l2, post), c17d_x_uki: (x) => quest(x, K.pack, K.l3, brother), c17d_x_cap: (x) => quest(x, K.pack, K.l3, brother),
  wxq_rui: (x) => quest(x, K.o1, K.r1, rui), fq_ball_kid2: (x) => quest(x, K.o2, K.r2, minami), elder: (x) => quest(x, K.o3, K.r3, hoshimi),
};
export const TALK18B = {
  // より道の 後
  fq_galley_v1: (x) => F(x, K.l1, () => S(CK, '三十年、か。……わしのより、\nうまくなっとるかもしれんな。')), c8rd_last_host: (x) => F(x, K.l2, () => S(PO, 'もらうと、重いもんじゃな。\n……もう四十年、続けるか。')),
  c17d_x_uki: (x) => F(x, K.l3, () => S(UK, '船長が、ロープを\n付けてくれましたー。')), c17d_x_cap: (x) => F(x, K.l3, () => S(CP, 'あれは、わしの、ロープの練習だ。')),
  wxq_rui: (x) => F(x, K.r1, () => S(RU, '描いているよ。直した人の顔。\n……手だけは、もう描けた。')), fq_ball_kid2: (x) => F(x, K.r2, () => S(MI, '次は、目を開けて打つ。\n……落ちる所まで、見たいから。')), elder: (x) => F(x, K.r3, () => S(BA, '来年は、別の事を書くよ。\n今年のは、まだ使えるからの。')),
  // 船の 山の 頂・浜
  c18a_x_fuura: (x) => (x.flag(B.call) && x.night ? N('名前を呼ぶ声の方へ、顔を向けた。\n……宿り木の方へ、もどした。') : F(x, B.start, () => next(x, 'fub', [N('外を向いて、座っている。'), N('羽の先が、宿り木の方へ、\n少しだけ、開いている。')]))),
  c18a_x_birds: (x) => F(x, B.eater, () => N('一羽だけ、びんの山の方を\n向いている。')), c18a_x_umbrella: (x) => F(x, B.start, () => N('かさは、もう無い。\n砂に、丸い跡だけ残っている。')), c18a_x_bottle: (x) => F(x, B.start, () => N('びんは、もう無い。', '丸い跡が、六つ。\n長ぐつの跡が、一人分。')), c18a_x_door7: door7,
  // 野営地・丘
  c18a_orca_h: (x) => stage(x, [[K.shelf, () => next(x, 'orb', [[...S(SP, '……オルカさん。'), ...S(OR, 'なんだ。'), hush(2000), ...S(SP, 'ごはん、まだある？'), ...S(OR, 'ある。')], S(OR, '多めに、炊いてある。\n……いつもだ。')])], [K.flown, () => S(OR, '凧か。……軽い物は、早く着く。')], [B.call, () => S(OR, 'よく通る声だったな。\n……母親の方だ。')]]),
  c15a_chizu: (x) => stage(x, [[K.shelf, () => S(CZ, 'びんの山、ですか。\n……紙を、もう少し下さい。')], [B.call, () => S(CZ, '帰る線を、初めて引きました。\n一本だけ、向きが逆です。')], [B.kuga, () => S(CZ, '谷と、小さな家。描けました。\n……家の持ち主の名前は、何と？')]]),
  c16a_doko: (x) => F(x, B.call, () => S(DK, 'ドコもね、朝、名前を呼んでるの。\n鳥の名前、多いんだよ。')), c17d_keeper: (x) => stage(x, [[K.shelf, () => S(KP, '何人前まで、火にかけて\nおけばよいですか。')], [B.call, () => S(KP, 'お客様が、お二人みえた晩に、\nおなべが、足りませんでした。')]]),
  c18a_buddy_h: (x) => F(x, B.call, () => N('草が、丸くへこんでいる。\nだれかが、もたれていた形だ。')), c18a_robo: (x) => F(x, B.call, () => S(RB, 'お一人、お着きになったと\nうかがいました。何よりです。')), c18a_x_tools: (x) => F(x, K.shelf, () => next(x, 'tlb', [N('かんなの刃が、よく磨いてある。'), N('すみに、丸い木切れが、一つ。')])),
  // カモメ港
  c18a_bento: (x) => F(x, B.call, () => next(x, 'btb', [S(LU, '今日は、三つ作りました。\n足りなくなると、いけないので。'), S(LU, '夜は、丘の船の方へ向いて、\n献立を、読んでいます。')])), c18a_kasa: (x) => F(x, B.call, () => next(x, 'ksb', [S(KS, 'わたしは、見送りに来たんですが。\n……迎えに来た事に、します。'), S(KS, 'あの足音で、目が覚めました。\nこつ、ずる、って。いい音です。')])),
  harbor_master: (x) => F(x, B.call, () => S(GM, '茶わんを、もう二つ、出した。\n……多めで、ちょうどいいんじゃ。')), captain_port: (x) => stage(x, [[B.eater, () => S(MA, '船の呼び方しか、知らなくてね。\n……夜、聞こえてないだろうね。')], [B.call, () => S(MA, '歩いて帰って来たやつは、\n初めて見たよ。')]]),
  old_sailor: (x) => F(x, B.call, () => S('年寄りの船乗り', 'あの桟橋はな、待つ所じゃった。\n着く所だったのを、忘れとったわ。')), port_kid: (x) => F(x, B.call, () => S('港の子ども', 'おじさんの足、折れてるのに、\nおれより、早起きだった。')),
  c18a_x_cups: (x) => F(x, B.call, () => N('茶わんが、人の数より二つ多い。\n一つは、旗の模様だ。')), c18a_x_board: (x) => F(x, B.call, () => N('青い帆の船の、もどった日の所。\n「一人」と書いてある。')),
  // ハネノの 町
  c5_sorane: (x) => F(x, B.call, () => S('長ソラネ', '帰る風の名前を、考えています。\n……まだ、早いでしょうか。')), c5_pipi: (x) => F(x, K.flown, () => [...S(PI, '青い凧、町の下を通ったよ。\n字が、あった。読めなかったけど。'), ...S(NO, '『ついた』だ。'), ...S(PI, 'まだ、着いてないのに？'), ...S(NO, '……着いた人が、書いたんだ。')]),
};
const HARBOR = { // この 幕の 人（桟橋）
  c18b_x_hata: (x) => stage(x, [[B.kite, () => [...S(SP, '届いたよ。窓に、ことんって。'), ...S(KO, '……字、読めたって？'), ...S(NO, '読めた。へただ、と言ってた。'), ...S(KO, 'なんだよ。'), sfx('c18a_flap')]], [K.flown, () => S(KO, '『た』、はみ出してなかった？')], [B.call, () => S(KO, '旗？　まだ立ててるよ。\nあと三人、いるから。')]]) || [],
  c18b_x_haha: (x) => next(x, 'hha', [S(HH, 'あの人、三杯食べて、\nそれから、寝ました。'), S(HH, '夜の番は、続けています。\n……もう、くせですね。')]), c18b_x_isaki: (x) => stage(x, [[K.shelf, () => S(IS, '着いた、と書くだけの事が、\nこんなに、時間を食うとはな。')], [K.flown, () => S(IS, 'つえは、もう借りてる。\n……ほら、旗のさおだ。')]]) || [],
  c18b_x_father: (x) => next(x, 'fth', [S(x.flag(B.kuga) ? IS : I0, '……子どもの字を、忘れそうになる。\nへたな所は、覚えてるんだが。'), S(x.flag(B.kuga) ? IS : I0, '女房には、足の事は、\n後から言ってくれ。先に怒る。')]),
  c18b_x_mebaru: (x) => [...(stage(x, [[B.act2, () => S(ME, '灯の人たち、二人の事を\n聞いたら、下を向きました。')], [B.kite, () => S(ME, '『ついた』だけで、いいんですね。\n……それだけで、いいんだ。')], [B.call, () => S(ME, 'おれは、ここで、あとの二人を\n待ちます。待つ係です。')], [B.kuga, () => S(ME, '先生、寝言でも、件数を\n数えてるんです。')]]) || []), ...obi18(x)],
  c18b_x_seto: (x) => next(x, 'set', [S(SE, 'お支度が、済みましたら、\nお声がけください。'), S(SE, '急ぎません。\n帆の下は、いつも同じ明るさですので。')]),
};
export const sideScripts18b = (on) => ({
  ...Object.fromEntries(Object.entries(NOTE).map(([k, t]) => [`c18b_x_${k}`, on(() => N(t))])), ...Object.fromEntries(Object.entries(LOOK).map(([k, f]) => [`c18b_x_${k}`, on(f)])), ...Object.fromEntries(Object.entries(HARBOR).map(([k, f]) => [k, on(f)])),
  c18b_x_kuga: on(kuga), c18b_x_haruka: on(haruka), c18b_x_peddler: on(peddler), c18b_x_night: on(nightVoice),
});
export const SIDE18B_STORY = []; // どれも、話した 人から 始まる 小さな 話（ほかの 家族を 止めない）

// 前からの たのまれごとを 受けて いる とちゅう（この人の 話が 手がかり・つぎに する 事）: この 幕の 一言に かえず、前の 話の まま。第3幕の 一言も 同じ
const GOING = { fq_galley_v1: (f) => f(WQ11.galleyStart) && !f(WQ11.galleyDone), c8rd_last_host: (f) => f(LAST9.start) && !f(LAST9.done), fq_ball_kid2: (f) => f(WQ.ballStart) && !f(WQ.ballDone) };
export const oldQuest18 = (id) => (x) => !!GOING[id]?.(x.flag);

// 前からの 人: より道 → 前の 場面（印が つく 物）→ 今の 一言 ＋ 前の 用事（選ぶ 所・店 など）→ 前の 話
const BUSY = (st) => !['say', 'sfx', 'wait', 'call'].includes(st[0]), OLDSCREEN = (x) => screenOld(x.here?.s, 'c18b_side'), TELL = ['call', (run) => tellScreenOld(run.world, run.init)];
export const QUIET18 = { on: false, night: [] }; // 第3幕（story-c18c-side.js）: on … この 幕の 一言を 言わない（新しい 一言に かわる 時）・night … 夜の 声の つづき
const wrap = (prev, id) => (x) => {
  const q = QUEST[id]?.(x); if (q && !OLDSCREEN(x)) return q;
  const l = list(prev, x); if (q) return [TELL, ...l]; if (l.some((s) => s[0] === 'flag') && id !== 'c18a_x_door7') return l;
  const say = QUIET18.on || oldQuest18(id)(x) ? null : TALK18B[id]?.(x); if (!say) return l; if (id === 'c18a_x_door7') return OLDSCREEN(x) ? [TELL, ...l] : say;
  return l.some(BUSY) ? [...say, ...(id === 'c15a_chizu' ? l.filter((s) => s[0] !== 'say') : l)] : l.length > 1 ? [...say, ...l.filter((s) => s[0] === 'call')] : say; // call は まだ 渡して いない 品（第1幕の コート・ドコの 牛乳 など。story-c18a-side.js の wrap と 同じ）
};
// ただいま号（丘）: 「おかえりなさい」の 所だけ 入れかえて、前からの 用事（甲板へ 上がる・行き先）は そのまま
const ship = (x) => stage(x, [[B.act2, () => S(SV, '呼んでほしい方のお名前が、\nありましたら、うかがいます。')], [B.eater, () => next(x, 'svb', [S(SV, 'ゆうべ、上の方から、声が、\nたくさん通って行きました。'), S(SV, 'お名前が分からず、\nおかえりなさい、とだけ。')])], [B.call, () => S(SV, '港の皆さんの声も、お預かりして、\n夜に、お届けしています。')]]);
const shipWrap = (prev) => (x) => { const l = list(prev, x), say = QUIET18.on ? null : ship(x); return !say || l.some((s) => s[0] === 'flag') ? l : [...say, ...l.filter((s) => !(s[0] === 'say' && s[1] === SV))]; };
export const questNow18b = (id) => (x) => !!QUEST[id]?.(x) && !OLDSCREEN(x); // より道の 場面が 今 始まるか（data/c18b-sees.js）
export function applySide18b(SCRIPTS) {
  OLD = SCRIPTS.c18a_x_haruka;
  const over = (id, g, scene) => { const prev = SCRIPTS[id]; if (!prev) return; const f = Object.assign(g(prev), prev); if (scene || prev.sceneOf) f.sceneOf = (x) => (scene?.(x) && !OLDSCREEN(x) ? 'c18b_side' : prev.sceneOf?.(x) || null); SCRIPTS[id] = f; };
  for (const id of new Set([...Object.keys(QUEST), ...Object.keys(TALK18B)])) over(id, (p) => wrap(p, id), QUEST[id] && ((x) => !!QUEST[id](x)));
  over('c17d_ship', shipWrap);
}
