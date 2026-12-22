








import { weapon, armor, head, acc, priceUp } from './items-r88-kit.js?v=a8f9a6908581';

const S = { work: 'spyfamily', set: 'imperial_scholar' };

const GEAR = {

r88_sf_mask: { ...head('mei'), ...S, name: '変装のマスク', fx: [{ k: 'evade', v: 6 }], use: { ability: 'r88u_sf_hensou' }, desc: '変装の名人〈たそがれ〉の、顔そっくりのマスク。敵の攻撃をかわしやすくなる。使うと変装して、次に受ける1回の攻撃を必ずかわす。' },
r88_sf_suit: { ...armor('cloth', 'mei'), ...S, name: '三つぞろいのスーツ', fx: [{ k: 'def', v: 6 }], desc: 'せびろとチョッキとズボンがそろった、きちんとしたスーツ。だれでも装備できる。守備力が上がる。' },
r88_sf_order: { ...acc('fu3'), ...S, name: '〈袋う〉の指令書', fx: [{ k: 'crit', v: 4 }], desc: '「1週間で家族を作り、名門校の集まりに入れ」という、作戦〈袋う〉の指令書。会心の一撃が出やすい。' },

r88_sf_stiletto: { ...weapon('dagger', 'den'), ...S, name: 'スティレット', fx: [{ k: 'chase', v: 8 }], bonus: { agi: 10 }, use: { ability: 'r88u_sf_stiletto' }, look: 'stiletto', desc: '〈茨姫〉が両手にさか手で持つ、金色の細い短剣。2本で、普通の攻撃のあと、時々もう1回攻撃する。使うと、金色のスティレットが、はなびらのようにまう。' },
r88_sf_dress: { ...armor('cloth', 'mei'), ...S, name: '茨姫の黒いドレス', bonus: { agi: 18 }, desc: '〈茨姫〉の、背中の大きく開いた黒いドレス。だれでも装備できる。素早さが大きく上がる。' },
r88_sf_hairpin: { ...head('fu3'), ...S, name: '金色の花の髪飾り', fx: [{ k: 'crit', v: 4 }], desc: '〈茨姫〉の、金色の花の髪飾り。会心の一撃が出やすい。' },

r88_sf_horns: { ...head('mei'), ...S, name: 'つのの髪飾り', fx: [{ k: 'evade', v: 6 }], desc: '人の心が読める女の子が、いつもつけている、つののような髪飾り。敵の攻撃をかわしやすくなる。' },
r88_sf_peanuts: { ...acc('fu3'), ...S, name: 'ピーナッツのふくろ', fx: [{ k: 'regen', v: 4 }], desc: 'アーニャの大好物、ピーナッツがいっぱい。行動するたびにHPが少し回復する。' },
r88_sf_chimera: { ...acc('fu3'), ...S, name: 'キメラさん', fx: [{ k: 'guard_sleep', v: 4 }], desc: '家族になる前から、いつも一緒のぬいぐるみ。ねむりにかかりにくい。' },
r88_sf_penguin: { ...acc('fu3'), ...S, name: 'ペンギンのぬいぐるみ', fx: [{ k: 'hp', v: 4 }], desc: '父のロイドからの贈り物の、ペンギンのぬいぐるみ。破れたところは、ロイドがぬい直した。最大HPが上がる。' },
r88_sf_stella: { ...acc('fu3'), ...S, name: '星（ステラ）', bonus: { mag: 10 }, desc: 'イーデン校で、よいことをした生徒がもらえる星のメダル。攻撃魔力が上がる。星を持って、SPY×FAMILYの品を8つそろえると……？' },
r88_sf_tonitrus: { ...acc('fu3'), ...S, name: '雷（トニト）', bonus: { str: 14, def: -8 }, desc: 'イーデン校で、悪いことをするともらう、稲妻のばつ点。8つで学校をやめさせられる。力が上がるが、守備力が下がる。' },
r88_sf_collar: { ...acc('mei'), ...S, name: 'ボンドの首わ', fx: [{ k: 'evade', v: 6 }], desc: '少し先の未来が見える、大きな白い犬の首わ。敵の攻撃をかわしやすくなる。' },

r88_sf_racket: { ...weapon('bat', 'mei'), ...S, name: 'テニスのラケット', fx: [{ k: 'crit', v: 6 }], look: 'club', desc: '〈よとばり〉が、地下のテニス大会で使ったラケット。打った玉は、ものすごく速い。会心の一撃が出やすい。' },
r88_sf_exo: { ...armor('heavy', 'mei'), ...S, name: '超人外こっかく', bonus: { str: 24, agi: -12 }, desc: '情報屋の発明家が作った、着るだけで強くなる「はず」のきかい。力が大きく上がるが、重くて素早さが下がる。' },
r88_sf_cap: { ...head('fu3'), ...S, name: '秘密けいさつのぼうし', fx: [{ k: 'def', v: 4 }], desc: '国の秘密けいさつの、かっちりしたぼうし。守備力が上がる。' },
};
priceUp(GEAR);

export const ITEMS_R88_SPYFAMILY = GEAR;
export const R88_REBIRTH_SPYFAMILY = {};

export const STELLA = 'r88_sf_stella';
export const IMPERIAL_N = 8;

export const R88_SPYFAMILY_KANA = {
r88_sf_mask: 'へんそうのますく', r88_sf_suit: 'みつぞろいのすーつ', r88_sf_order: 'ふくろうのしれいしょ', r88_sf_stiletto: 'すてぃれっと',
r88_sf_dress: 'いばらひめのくろいどれす', r88_sf_hairpin: 'きんいろのはなのかみかざり', r88_sf_horns: 'つののかみかざり', r88_sf_peanuts: 'ぴーなっつのふくろ',
r88_sf_chimera: 'きめらさん', r88_sf_penguin: 'ぺんぎんのぬいぐるみ', r88_sf_stella: 'すてら', r88_sf_tonitrus: 'とにと',
r88_sf_collar: 'ぼんどのくびわ', r88_sf_racket: 'てにすのらけっと', r88_sf_exo: 'ちょうじんがいこっかく', r88_sf_cap: 'ひみつけいさつのぼうし',
};
