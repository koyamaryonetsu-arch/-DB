// 第147回: 祭りの 食卓の 一品を しらべた 時の 文と、町の 人の ほめ言葉（わが家の一品。data/dishes.js・world/dish.js）
//   ・{n} … 家族が つけた 名前（『』に 入れて 使う。どんな 名前でも 読める 文に）・{who} … 作った 人
//   ・えらび方: 種類・形・味・かざりに 合う 文と、だれにでも 合う 文の 中から。すぐ 前に 出た 文は 出さない
import { dishLabel } from './dishes.js';
import { familyDishes, cleanDish, defaultDish } from '../world/dish.js';

const FOLK = ['祭りのおじさん', '水の都のお姉さん', 'ハーベスタのおばさん', 'ランプールの子ども', 'ウィンデルのおじいさん', '谷の村の旅人'];

// [合う 物, 文…]。k 種類・f 形・t 味・d かざり
export const DISH_PRAISE = [
  [{ k: 'rice' }, 'お米が、つやつやだ！\n『{n}』、もう一口、いいかい？', '『{n}』で、力がわいてくるよ。\nさすが、{who}さんだ。', '一つぶも、残さないよ。\n『{n}』、ごちそうさま！'],
  [{ k: 'meat' }, 'じゅわっと、肉のしるが出てきた！\n『{n}』、たまらないね！', 'わしは、『{n}』のために、\n朝ごはんをぬいてきたんじゃ。', '『{n}』のにおいで、\n遠くの人まで、集まってきたよ！'],
  [{ k: 'fish' }, '海のかおりがする！\n『{n}』は、水の都でも大人気さ。', '『{n}』、ふっくらだねえ。\n魚が苦手なうちの子も、食べたんだよ！', '『{n}』か。いい名前だ。\n魚も、喜んでいるだろうよ。'],
  [{ k: 'veg' }, '野菜って、こんなにあまいんだね！\n『{n}』、おかわり！', '『{n}』は、色がきれいだねえ。\n畑の神様も、にこにこだよ。', '体が、すうっと軽くなった気がする。\n『{n}』のおかげかな。'],
  [{ k: 'bread' }, '外はかりっ、中はふわっ！\n『{n}』、パン屋になれるよ！', 'ハーベスタの小麦も、\n『{n}』になれて、幸せだねえ。', '『{n}』を半分こしたら、\n知らない人と、友達になれたよ。'],
  [{ k: 'sweet' }, 'わあ、あまーい！\n『{n}』は、最後に食べるんだ！', '『{n}』を食べた人は、\nみんな、いい顔になるねえ。', 'もう、おなかがいっぱい。\nでも、『{n}』なら、入るよ！'],
  [{ k: 'soup' }, 'ふう…。体の中から、温まるねえ。\n『{n}』、いい味だ。', '『{n}』の前に、行列だよ！\nぼくも、並ばなくちゃ！', 'おなべの底まで、のぞいちゃった。\n『{n}』、もうないの？'],
  [{ t: 'hot' }, 'ひゃあ、からい！\nでも、『{n}』が、止まらない！'],
  [{ t: 'lemon' }, 'きゅっと、さわやか！\n『{n}』で、目が覚めたよ。'],
  [{ t: 'cheese' }, '『{n}』が、のびる、のびる！\nこのチーズ、どこまでのびるの？'],
  [{ t: 'choco' }, '口のまわりが、チョコだらけ！\n『{n}』のせいだからね！'],
  [{ t: 'matcha' }, 'ちょっと大人の味だねえ。\n『{n}』、気に入ったよ。'],
  [{ f: 'bento' }, 'ふたを開けたら、わくわくした！\n『{n}』って、宝箱みたいだね。'],
  [{ f: 'cake' }, 'すごい、『{n}』だ！\n今日は、だれかの誕生日みたいだね。'],
  [{ d: 'flag' }, '『{n}』に、旗が立ってる！\n一番上まで登った気分だ！'],
  [{ d: 'star' }, 'お星様が、のってる！\n『{n}』に、お願いしてもいい？'],
  [{ d: 'heart' }, '『{n}』に、ハートがある！\nだれに食べてほしかったのかな？'],
  [{ d: 'face' }, '『{n}』が、笑ってる！\nかわいくて、食べられないよ。'],
  [{ d: 'candle' }, 'ろうそくの火を、消していい？\n『{n}』で、お祝いだ！'],
  [{}, '『{n}』！\n名前だけで、おなかが鳴っちゃった。', 'これが、うわさの『{n}』か。\n{who}さん、作り方を教えておくれ！', '今日のことは、忘れないよ。\n『{n}』の味も、いっしょにね。', '『{n}』を食べたら、\nうちの家族のことを、思い出したよ。'],
];
const fits = (m, d) => (!m.k || m.k === d.k) && (!m.f || m.f === d.f) && (!m.t || m.t === d.t) && (!m.d || d.d.includes(m.d));
export const praiseFor = (dish) => { const d = cleanDish(dish) || defaultDish(); return DISH_PRAISE.filter(([m]) => fits(m, d)).flatMap(([, ...l]) => l); };
const last = new Map(); // 作った 人 → 前に 出した 文
// ほめ言葉を 1つ。r … 0〜1 の 数（world.rng.next）
export function dishPraise({ id = '', name, dish }, r) {
  const d = cleanDish(dish) || defaultDish();
  const all = praiseFor(d), l = all.filter((t) => t !== last.get(id)), t = l[Math.floor(r() * l.length) % l.length];
  last.set(id, t);
  return t.replaceAll('{n}', d.n).replaceAll('{who}', name);
}

const say = (who, text) => [['say', who, text]];
// 食卓の i ばんめの 一品を しらべた
const look = (i) => () => [['call', async (run) => {
  const w = run.world, e = familyDishes(w)[i], me = run.init.char;
  // まだ 作って いない 人（物語の 時に いなかった・途中で 切れた）: 空の お皿からでも、ほかの 人の 料理の あとでも 作れる
  const make = me.dish ? [] : [['choice', '自分の一品を、作る？', ['作る', '今はやめる'], [[['dish']], []]]];
  if (!e) return void await run.runSteps(make.length ? [...say(null, '空のお皿が、置いてある。'), ...make] : []);
  const r = () => w.rng.next(), mine = e.id === me.id;
  await run.runSteps([
    ...say(null, `${e.name}の『${e.dish.n}』だ。\n（${dishLabel(e.dish)}）`),
    ...say(FOLK[Math.floor(r() * FOLK.length) % FOLK.length], dishPraise(e, r)),
    ...(mine ? [['choice', '自分の一品を、作り直す？', ['このままにする', '作り直す'], [[], [['dish']]]]] : make),
  ]);
}]];
export const DISH_SPOTS_MAX = 12; // キャラクターは 12人まで
export const DISH_SCRIPTS = Object.fromEntries(Array.from({ length: DISH_SPOTS_MAX }, (_, i) => [`dish_table_${i}`, look(i)]));
