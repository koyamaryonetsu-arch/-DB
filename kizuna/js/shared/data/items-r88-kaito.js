





import { weapon, armor, acc, priceUp } from './items-r88-kit.js?v=bcf5f347c9f8';

const T = { work: 'kaito' };

const GEAR = {
r88_kt_card: { ...weapon('boomerang', 'mei'), ...T, name: 'キッドのトランプじゅう', fx: [{ k: 'chase', v: 6 }], bonus: { agi: 6 }, look: 'cross', desc: '月夜の大泥棒の、トランプを飛ばす道具。人を傷つけたことは一度もない。ブーメランと同じあつかい。時々もう1回攻撃する。' },
r88_kt_monocle: { ...acc('mei'), ...T, name: 'モノクル', bonus: { def: 16, agi: 6 }, desc: '月夜の大泥棒が、かた目につけるモノクル。とてもがんじょうで、四つ葉のかざりがゆれる。守備力が上がる。' },
r88_kt_suit: { ...armor('cloth', 'mei'), ...T, name: '白いスーツ', fx: [{ k: 'evade', v: 6 }], bonus: { agi: 6 }, desc: '白いタキシードと、うらがむらさきのマント。初代の大泥棒から受け継いだ衣装。だれでも装備できる。敵の攻撃をかわしやすくなる。' },
r88_kt_glider: { ...acc('mei'), ...T, name: 'キッドのハンググライダー', bonus: { agi: 12 }, use: { ability: 'r88u_kt_glider' }, desc: 'マントが一瞬で白いつばさになる、おりたたみ式のハンググライダー。使うと、みんなで夜空へ逃げ出す（にげられない戦いはだめ）。' },
r88_kt_spray: { ...acc('fu3'), ...T, name: 'さいみんスプレー', bonus: { mag: 6 }, use: { ability: 'r88u_kt_spray' }, desc: 'しゅっとひとふきで、ねむくなるスプレー。使うと、同じ種類の敵みんなをねむらせる。' },
r88_kt_dummy: { ...acc('fu3'), ...T, name: 'ダミー人形', bonus: { def: 6 }, use: { ability: 'r88u_kt_dummy' }, desc: '自分そっくりの人形。いつの間にか入れ替わっている。使うと、しばらく敵の攻撃をかわしやすくなる。' },
r88_kt_hato: { ...acc('fu3'), ...T, name: 'キッドのハト', fx: [{ k: 'evade', v: 4 }], desc: 'マジックの仲間の白いハト。ぱっととび立って、敵の目をくらませる。敵の攻撃をかわしやすくなる。' },
r88_kt_yokoku: { ...acc('fu3'), ...T, name: 'キッドの予告状', bonus: { agi: 14 }, desc: 'お宝をいただく前に、必ずとどける予告状。なぞなぞのような文と、にっこり顔の絵。素早さが上がる。' },
r88_kt_watch: { ...acc('fu3'), ...T, name: '懐中時計', bonus: { agi: 10, mag: 4 }, desc: '高校生探偵の懐中時計。1年に0.001秒しかくるわない。素早さが上がる。' },
r88_kt_mirror: { ...acc('mei'), ...T, name: '紅子の魔法の鏡', bonus: { mag: 18 }, desc: '赤魔術の魔女が、答えを聞く魔法の鏡。尋ねると、本当のことを教えてくれる。攻撃魔力が上がる。' },
r88_kt_mop: { ...weapon('bat', 'fu3'), ...T, name: '青子のモップ', fx: [{ k: 'crit', v: 4 }], look: 'mop', desc: 'おさななじみの女の子が、ぶんぶん振り回すモップ。大泥棒を追いかける時にも使う。会心の一撃が出やすい。' },
r88_kt_pandora: { ...acc('den'), ...T, name: 'パンドラ', fx: [{ k: 'mpregen', v: 8 }], bonus: { mag: 50, hp: 100, agi: 30, def: 30, heal: 30, str: 20 }, desc: '月の光にかざすと、中にもう1つの赤い宝石が見えるという、不思議な大きな宝石。力・守り・魔力が大きく上がり、行動するたびにMPが少し回復する。' },
};
priceUp(GEAR);

export const ITEMS_R88_KAITO = GEAR;
export const R88_REBIRTH_KAITO = {};

export const R88_TAG_KAITO = { magic_wand: 'kaito', silk_hat: 'kaito', kid_mantle: 'kaito' };

export const R88_KAITO_KANA = {
r88_kt_card: 'きっどのとらんぷじゅう', r88_kt_monocle: 'ものくる', r88_kt_suit: 'しろいすーつ', r88_kt_glider: 'きっどのはんぐぐらいだー',
r88_kt_spray: 'さいみんすぷれー', r88_kt_dummy: 'だみーにんぎょう', r88_kt_hato: 'きっどのはと', r88_kt_yokoku: 'きっどのよこくじょう',
r88_kt_watch: 'かいちゅうどけい', r88_kt_mirror: 'あかこのまほうのかがみ', r88_kt_mop: 'あおこのもっぷ', r88_kt_pandora: 'ぱんどら',
};
