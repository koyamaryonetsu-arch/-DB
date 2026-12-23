









import { weapon, armor, shield, acc, priceUp } from './items-r88-kit.js?v=920969a41edb';

const A = { work: 'abarenbo' };
const B = { work: 'class3b' };

const GEAR = {

r88_ab_meito: { ...weapon('sword', 'mei'), ...A, name: '将軍の名刀', fx: [{ k: 'paralyze', v: 6 }], look: 'katana', desc: '天下の将軍さまの刀。悪い人も、くるりと返したみねうちでこらしめる。時々敵をマヒさせる。' },
r88_ab_ougi: { ...weapon('fan', 'mei'), ...A, name: 'あおいのもんのおうぎ', fx: [{ k: 'crit', v: 6 }], look: 'tessen', desc: 'あおいの葉のもんが描かれた、上様のおうぎ。ぱっと開くと、みんながははーっとひれふす。会心の一撃が出やすい。' },
r88_ab_kinagashi: { ...armor('gi', 'fu3'), ...A, name: '白い着流し', bonus: { agi: 10 }, desc: 'びんぼう旗本の三男、新さんのいつもの着流し。町を気ままに歩くのにぴったり。素早さが上がる。' },
r88_ab_kura: { ...acc('fu3'), ...A, name: '白馬のくら', bonus: { agi: 14 }, desc: '白い馬に乗せる、立派なくら。浜辺をかけぬける上様の馬。素早さが上がる。' },
r88_ab_matoi: { ...weapon('spear', 'mei'), ...A, name: 'め組のまとい', reach: 'group', look: 'matoi', desc: 'め組の頭、たつ五ろうが振り回す火消しのまとい。普通の攻撃が、同じ種類の敵みんなに届く。' },
r88_ab_happi: { ...armor('cloth', 'fu3'), ...A, name: '火消しのはっぴ', fx: [{ k: 'res_fire', v: 4 }], desc: 'め組の火消したちがきる、いきなはっぴ。だれでも装備できる。炎に強い。' },
r88_ab_shinobi: { ...weapon('dagger', 'mei'), ...A, name: 'お庭番の忍び刀', fx: [{ k: 'crit', v: 6 }], look: 'kunai', desc: '上様にかげからつかえる、お庭番の忍び刀。「成敗！」の合図で、すっと現れる。会心の一撃が出やすい。' },

r88_3b_shusseki: { ...shield('fu3'), ...B, name: '3年B組の出席ぼ', fx: [{ k: 'def', v: 4 }], look: 'kite', desc: '3年B組のみんなの名前が書いてある出席ぼ。一人一人の名前を、毎朝大きな声でよぶ。守備力が上がる。' },
r88_3b_kokugo: { ...acc('fu3'), ...B, name: '国語の教科書', bonus: { heal: 14 }, desc: '国語の先生が、毎日読み込んでいる教科書。言葉の力で、心をいやす。回復の力が上がる。' },
r88_3b_kokuban: { ...weapon('boomerang', 'fu3'), ...B, name: '黒板けし', fx: [{ k: 'sleep', v: 4 }], look: 'boomer', desc: '白いこなをたっぷりすった黒板けし。ぽふっと当たると、なぜかねむくなる。ブーメランと同じあつかい。時々敵をねむらせる。' },
r88_3b_album: { ...acc('mei'), ...B, name: '卒業アルバム', bonus: { hp: 50, mp: 30 }, desc: '3年B組みんなの笑顔がつまった、卒業アルバム。開くたびに元気が出る。最大HPと最大MPが上がる。' },
r88_3b_gakufu: { ...acc('mei'), ...B, name: '送る言葉の楽ふ', fx: [{ k: 'regen', v: 6 }], bonus: { heal: 6 }, desc: '卒業する生徒たちへの歌の楽ふ。口ずさむと、心がぽかぽかする。行動するたびにHPが回復する。' },
r88_3b_hitoji: { ...acc('fu3'), ...B, name: '人という字の書', bonus: { def: 14 }, desc: '「人という字は、人と人とが支え合ってできている」と書いた書。守備力が上がる。' },
r88_3b_seifuku: { ...armor('cloth', 'shop'), ...B, name: '桜中学の制服', desc: '桜中学の生徒がきる、黒い制服。だれでも装備できる。' },
};
priceUp(GEAR, { r88_3b_seifuku: 60 });

export const ITEMS_R88_JIDAI = GEAR;
export const R88_REBIRTH_JIDAI = {};

export const R88_TAG_JIDAI = { nekketsu_jersey: 'class3b', pointer_stick: 'class3b' };

export const R88_JIDAI_KANA = {
r88_ab_meito: 'しょうぐんのめいとう', r88_ab_ougi: 'あおいのもんのおうぎ', r88_ab_kinagashi: 'しろいきながし', r88_ab_kura: 'はくばのくら',
r88_ab_matoi: 'めぐみのまとい', r88_ab_happi: 'ひけしのはっぴ', r88_ab_shinobi: 'おにわばんのしのびがたな',
r88_3b_shusseki: 'さんねんびーぐみのしゅっせきぼ', r88_3b_kokugo: 'こくごのきょうかしょ', r88_3b_kokuban: 'こくばんけし',
r88_3b_album: 'そつぎょうあるばむ', r88_3b_gakufu: 'おくることばのがくふ', r88_3b_hitoji: 'ひとというじのしょ', r88_3b_seifuku: 'さくらちゅうがくのせいふく',
};
