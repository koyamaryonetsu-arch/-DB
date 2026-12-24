// 第147回: わが家の一品の 名前の 案（文字を 書かなくても 決められる ように）。10字まで
//   じゅん: 味と 形の 名前 → だれだれの 〇〇 → かざり・味・種類の ことば。えらんだ 物と いつも 合う
import { normDish, dishKind, DISH_DECOS, DEFAULT_DISH_NAME } from './data/dishes.js';
import { DISH_NAME_MAX } from './world/dish.js';

const DECO = { flag: '旗つき', star: '星の', heart: 'ハートの', face: 'にこにこ', egg: 'お月見', steam: 'ほかほか', berry: 'いちごの', negi: 'ねぎたっぷり', flower: '花の', cheese: 'とろける', parsley: '森の', ribbon: 'おくり物の', candle: 'お祝いの', sparkle: 'きらきら' };
const TASTE = { hot: 'ぴりから', spice: 'ぴりから', lemon: 'さわやか', butter: 'こんがり', choco: 'チョコの', berry: 'あまずっぱい', cream: 'まろやか', cheese: 'とろける', matcha: '大人の', soda: 'しゅわしゅわ' };
const ANY = ['わが家の', 'まほうの', 'きずなの', '元気の', '特製', '王様の', '虹の', 'まんぷく'];
export function dishNames(v, who = '') {
  const d = normDish(v), K = dishKind(d.k), form = K.forms.find((x) => x.id === d.f).name, taste = K.tastes.find((x) => x.id === d.t).name;
  const same = form.includes(taste); // 「みそ味のみそ汁」の ように 言葉が かさなる 物は 出さない
  const heads = [
    ...(same ? [] : [taste]), ...(who ? [`${who}の`] : []),
    ...DISH_DECOS.filter((x) => d.d.includes(x.id)).map((x) => DECO[x.id]), ...(TASTE[d.t] ? [TASTE[d.t]] : []), ...ANY,
  ];
  const out = [...new Set(heads.map((h) => h + form))].filter((s) => [...s].length <= DISH_NAME_MAX);
  return out.length ? out : [form || DEFAULT_DISH_NAME];
}
