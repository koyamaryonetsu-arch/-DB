// 第4部 第3章 第4幕の、わけあう日の 村の 人と 物・毎日の「おすそわけ」（第148回 A役）。data/story-c14d.js が まぜる
// ※ ネタバレ注意（docs/plan-part4.md の 19）。足もとの 影の ことは「…影だ。」だけ（だれも 言わない・わけを 書かない）
import { C14D, C14D_TRACKS } from '../maps/c14d-flags.js';
import { C14D_SHARE_DAY } from '../maps/c14d-names.js';
import { PARTY_FOLK } from '../maps/c14d-folk.js';
import { C14A_CHILD } from '../maps/c14a-names.js';
import { ITEMS } from './items.js';
import { addItem, removeItem, itemCount } from '../stats.js';
import { giftTargets, giveItem, giftBlock } from '../world/gift.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const OW = C14A_CHILD;

// 祭りの 村の ひとこと（once の 人は わけあう日の 間だけ）
const TALK = {
  granny: ['ここの食卓は、星祭りより、にぎやかじゃのう。', 'となりの人の名前も、まだ知らんのに、\nもう、半分こを、しておるよ。'], luca: ['ばあちゃんのだんご、おれが、二十は運んだ。\n…口の中にも、三つ。'], dog: ['わん！\n（骨を、半分だけ、くれた）'],
  donga: ['大しゃもじはな、二人で持つと、\nちょうどいい重さなんだ。', '…わざとじゃねえぞ。'], obaba: ['足湯につかると、みんな、\n急に、よう、しゃべるようになるのう。'], ami: ['鈴を鳴らすとね、みんなが、こっちを見るの！\n…くせになりそう。'],
  barga: ['うばうより、もらう方が、腹にたまる。\n…初めて、知ったぜ。'], sara: ['かしらが、お皿を洗ってる所、\n見せてあげたかったよ。'], pipi: ['ぼくの席、低い方にしてもらったんだ。\n飛ばなくても、届くよ！'], sorane: ['雲の上から見ると、この食卓は、\n星の川のようでしたよ。'], yukina: ['アステルのしっぽは、わたしが、見ています。\n…今日は、まだ、二枚だけです。'],
  queen: ['たん、たん、たたん。\n…今日は、一度も、まちがえませんでした。'], hotaru: ['女王様ね、おかわりの時、\nちょっとだけ、手を上げるの。'], trio: ['お皿並べメカは、大人気なのよ！\n…子どもの乗り物として。'], trio2: ['わてら、一度も、追い出されてないでまんねん。\n…夢みたいやわ。'], trio3: ['…うまい…ぜ。\n…となり…座るか…ぜ。'],
  orca: ['この長いすは、百年もつ。\n…座るやつが、いればな。', '…なんだ。\nみんなして、わしの頭ばかり、見やがる。'], sui: ['スイカの種はな、村の畑に、まいたんじゃ。\n…来年が、楽しみじゃのう。'], mermaid: ['陸の歌も、いいものですね。\n…たるの中まで、ひびいてきます。'], merkid: ['ここ、海みたいに、広いね！\nでも、だれにも、はぐれないの！'], astel: ['ねそべっていると、子どもが登ってくる。\n…六人、乗った。動けぬ。'],
  flute: ['お代かい？　毎日、いただいているよ。\n…おかわり、つきでね。'],
  v1: ['川がもどった年は、魚が、よくとれるんだ。\nほら、半分。'], v2: ['風車、まわしてきた！\nおなか、すいた！　座っていい？'], v3: ['パンがね、二つに割ると、\nなぜか、二つとも、大きく見えるのよ。'], v4: ['ここだと、夜の食卓も、こわくないの。\nだって、明かりが、いっぱい。'],
  kw: ['…食え。食うのじゃ。\nなくなったら、また、運ぶ。'], kb: ['半分こを、していたら、\n九つに、なったわい。'], kl: ['ふふ。\nわたくし、三ばい目ですの。'], kf: ['うむ。\n今日の風は、いい風じゃ。'],
  doctor: ['このスープの温度、完璧じゃ！\nわしが、計った。'], grincho: ['もらったパンってのは、\n…盗んだやつより、軽いんだな。'], dracul: ['日の光は、にがてだが。\n…かさを、借りたのだ。だれかの、忘れ物を。'], witch: ['ほうきに、子どもが三人も乗ってねえ。\n…腰が、痛いよ。'],
  g1: ['半分こって、いいもんだな。\nおかわりが、二回に増える。'], g2: ['となりの人の国には、海がないんだって。\n今度、つれて行くよ。'], g3: ['五十年前も、ここに座ったのよ。\n…いすの、がたがたまで、同じ！'], g4: ['ランプを、四百こ、磨いたの。\n…手が、つるつるよ。'], g5: ['見て！　お皿、ぴかぴかにした！\n…食べて、だよ！'],
  m1: ['うまい！\n…あ、ごめん。口に、入れたまま話しちゃった。'], m2: ['このソース、だれが作ったの？\n…え、知らない人？　すごい！'], m3: ['おかわり、三回目！\nまだ、入るもん！'], m4: ['ねえ、さっきの歌、もう一回！\n…何回でも、いいよね。'], n1: ['お皿が、重なっていくのって、\nいい音だねえ。'], n2: ['半分あげたら、半分返ってきたの。\n…なんだか、増えてる。'], n3: ['風車、ごはん中も、回ってる！'], n4: ['…なくなる前に、だれかが足すんだ。\n不思議な、大皿だね。'],
  a1: ['きのうも来て、今日も来ちゃった。\n…明日も、来るけどね。'], a2: ['ここ、王様の席だったんだって！\n…普通の、いすだった。'], a3: ['風車を回したら、すぐ、ここへ。\nいい匂いは、風が教えてくれるから。'],
  nami: ['お皿の波がね、五十年たっても、\nちゃんと、動いて見えるんだよ。'], f1: ['いただきます！\n…もう、五回も言っちゃった。'], f2: ['ほら、つめて、つめて！\nもう一人、座れるよ！'], f3: ['初めまして、となりの人。\n…もう、友達ね。'], f4: ['歌、覚えたよ！\n帰ったら、みんなに、教えるんだ。'], f5: ['お皿、よごしちゃった！\n…あの子が、すごく、喜んでた。'],
};
export const PARTY_TALK_14D = TALK;
const NAMES = Object.fromEntries(PARTY_FOLK.map((f) => [f.key, f.name]));

// ───── おすそわけ（1日 1回。家族に 道具を 1つ → 2人とも 小さな お返し）─────
const SHARE_BACK = { item: 'star_sand', n: 2 };
const shareDay = (now) => Math.floor((now + 9 * 3600000) / 86400000); // 日本の 日づけ
const back = (c) => addItem(c, SHARE_BACK.item, SHARE_BACK.n);
// あげられる 物（袋の 道具・素材。大事な 物は 出さない。4つ まで）
const canGive = (c) => (c.items || []).filter((e) => e.n > 0 && ['use', 'mat'].includes(ITEMS[e.id]?.type) && !giftBlock(c, e.id)).slice(0, 4).map((e) => e.id);
export const shareSteps = () => [['call', async (run) => {
  const w = run.world, s = run.init, c = s.char, today = shareDay(w.now());
  if (Number(c.quests?.[C14D_SHARE_DAY]) === today) return run.runSteps(S(OW, '今日のおすそわけは、もう、もらったよ。\nまた、明日ね。'));
  const items = canGive(c), who = [...giftTargets(w, s).slice(0, 7), { id: null, name: OW }];
  if (!items.length) return run.runSteps(S(OW, '…袋、空っぽだね。\nじゃあ、今日は、もらう番！　はい、スープ。'));
  const done = async (t, id) => {
    let ok = true, why = '';
    if (t.id) { const r = giveItem(w, s, { id, to: t.id, n: 1 }); ok = r.ok; why = r.text; } else ok = itemCount(c, id) > 0 && removeItem(c, id, 1) !== false;
    if (!ok) return run.runSteps(N(why || '今は、あげられないようだ。'));
    (c.quests ||= {})[C14D_SHARE_DAY] = today;
    back(c);
    if (t.id) { const o = w.data.characters[t.id]; if (o) back(o); }
    w.markDirty(); w.sendSelf(s);
    return run.runSteps([['sfx', 'bond'], ...N(`${ITEMS[id].name}を、${t.name}に、おすそわけした！`), ...S(OW, t.id ? 'じゃあ、二人に、お返し。\n半分こすると、増えるんだよ。' : '…いいの？　ありがとう！\nじゃあ、はい。お返し！'), ['sfx', 'item'], ...N(`${ITEMS[SHARE_BACK.item].name}を${SHARE_BACK.n}つ、もらった！${t.id ? `\n（${t.name}の袋にも、届いている）` : ''}`)]);
  };
  return run.runSteps([...S(OW, 'だれに、おすそわけする？'), ['choice', 'だれに？（一日に、一回）', [...who.map((t) => t.name), 'やめる'], [...who.map((t) => [['choice', `${t.name}に、何をあげる？`, [...items.map((id) => ITEMS[id].name), 'やめる'], [...items.map((id) => [['call', () => done(t, id)]]), []]]]), []]]]);
}]];

const owanTalk = (x) => (!x.flag(C14D.act4) ? S(OW, 'おかわり、いる？\n…わたしも、いる！') : [
  ...S(OW, ...[['おかえりなさい！\nいす、あるよ。…今、つめるね！'], ['お皿？\n…何枚だっけ。もう、数えてないや。'], ['きのうのスープ、なくなっちゃった。\n全部だよ！　すごいでしょ！']][x.c?.level % 3 || 0]),
  ['choice', `${OW}が、布で手をふいている。`, ['おすそわけをする', '歌を聞く', '話を終える'], [shareSteps(), [['bgm', C14D_TRACKS.party, { phase: 0 }], ...S(OW, 'うん！　一緒に、歌おう！')], []]],
]);

const THINGS = {
  table1: ['焼きたてのパンが、かごに山盛りだ。\n…一つ取ると、だれかが一つ足していく。'], table2: ['スープのおわんが、湯気を立てている。\n四つの国の味が、全部する。'], table3: ['だれかの食べかけだ。\n「半分どうぞ」と、紙が、そえてある。'], table4: ['くだものが、色の順に、ならべてある。\n…真ん中だけ、もう、だれかが食べた。'],
  yours: ['うすくて、ふちの丸い白いお皿だ。\n…ソースが付いている。'],
  balloon: ['ふうせんだ。\n子どもが取るので、毎朝ふくらませている。'], garland: ['花と、小さな明かりのひもだ。\n昼も、ついたままにしてある。'], vase: ['大きな花びんだ。\n「ポチ」「タマ」「長いの」と、札がある。'], welcome: ['お皿と、ハートの絵の、板だ。\n…字がなくても、ちゃんと分かる。'],
  basin: ['お皿をあらうたらいだ。\nとなりに、布がたくさんかかっている。'],
};
export const tableTalk = (k) => N(...THINGS[k]);
export function folkScripts() {
  return {
    ...Object.fromEntries(Object.entries(TALK).map(([k, l]) => [`c14d_f_${k}`, () => S(NAMES[k], ...l)])),
    ...Object.fromEntries(Object.entries(THINGS).map(([k, l]) => [`c14d_x_${k}`, () => N(...l)])),
    c14d_x_music: () => [...N('太鼓と、笛と、すずだ。\n「だれでも、どうぞ」と、ある。'), ['choice', '鳴らしてみる？', ['鳴らす', 'やめておく'], [[['sfx', 'bond'], ...N('どん、しゃん、ぴい！\n…だれかが、手拍子を、返してくれた。')], []]]],
    c14d_owan: owanTalk,
    c14d_shade: () => N('…影だ。'),
    c14d_pot_talk: (x) => N(x.flag(C14D.dish) ? '大なべのスープが、ことこと、鳴っている。\n…味見は、一人、三回まで。' : '人が入れそうな、大なべだ。\n水と、まきと、野菜を入れよう。'),
  };
}
