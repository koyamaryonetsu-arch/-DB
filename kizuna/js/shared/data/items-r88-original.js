










import { weapon, armor, head, acc, priceUp } from './items-r88-kit.js?v=bcf5f347c9f8';

const O = { work: 'original' };

const GEAR = {

r88_or_gantai: { ...acc('mei'), ...O, name: '邪気眼のがんたい', bonus: { mag: 14 }, use: { ability: 'r88u_or_jakigan' }, desc: '封印された目を隠している（と自分で言っている）黒いがんたい。攻撃魔力が上がる。使うと、がんたいをずらして敵1体をにらみ、混乱させることがある。' },
r88_or_houtai: { ...acc('fu3'), ...O, name: '封印されし右手の包帯', bonus: { str: 10 }, desc: '右手にぐるぐるまいた、白いほうたい。「この手の力を、封印しているのだ…」。力が上がる。' },
r88_or_maken: { ...weapon('sword', 'mei'), ...O, name: '漆黒の魔剣', fx: [{ k: 'el_dark', v: 6 }], look: 'great', desc: '自分で「漆黒の魔剣」とよんでいる、真っ黒な剣。普通の攻撃が闇の力になる。' },
r88_or_kasa: { ...weapon('staff', 'fu3'), ...O, name: '黒いかさ', fx: [{ k: 'el_dark', v: 4 }], look: 'cane', desc: '晴れの日もさしている、真っ黒なかさ。「光は、わが身をこがすのだ」。普通の攻撃が闇の力になる。' },
r88_or_note: { ...acc('fu3'), ...O, name: '黒い設定ノート', bonus: { mp: 30 }, desc: '自分で考えた、秘密の設定がびっしり書かれたノート。最大MPが上がる。' },
r88_or_mantle: { ...armor('robe', 'mei'), ...O, name: '名乗りの黒いマント', fx: [{ k: 'evade', v: 6 }], desc: '「我が名は…！」と名乗る時に、ばさっとひるがえす黒いマント。敵の攻撃をかわしやすくなる。' },

r88_or_hane: { ...acc('mei'), ...O, name: '黒い羽根のかざり', fx: [{ k: 'res_dark', v: 6 }], desc: '天から落ちた時に、ぬけた（と言っている）黒い羽根のかざり。闇に強い。' },
r88_or_tsubasa: { ...armor('robe', 'mei'), ...O, name: 'ダ天使の黒いつばさ', fx: [{ k: 'evade', v: 6 }], desc: '背中につける、大きな黒いつばさ。ローブとして着る。敵の攻撃をかわしやすくなる。' },
r88_or_wa: { ...acc('fu3'), ...O, name: 'われた天使の輪', bonus: { mag: 10 }, desc: '天使だったころの、頭の上の光の輪。少しわれている。攻撃魔力が上がる。' },
r88_or_pendant: { ...acc('fu3'), ...O, name: '天使のほほえみのペンダント', fx: [{ k: 'regen', v: 4 }], desc: 'まだ心に残る、天使の優しさがこもったペンダント。行動するたびにHPが少し回復する。' },
r88_or_ochita: { ...weapon('staff', 'mei'), ...O, name: '落ちた光のつえ', fx: [{ k: 'el_dark', v: 6 }], look: 'wing', desc: '天からいっしょに落ちてきた、黒い光を宿すつえ。普通の攻撃が闇の力になる。' },
r88_or_keiyaku: { ...acc('mei'), ...O, name: '禁断の契約書', bonus: { mag: 32, hp: -60 }, desc: '闇との約束が書かれた、古い紙。攻撃魔力が大きく上がる。代わりに、最大HPが下がる。' },

r88_or_white: { ...weapon('sword', 'den'), ...O, set: 'kouan_ken', name: '夜明けの白い剣', fx: [{ k: 'el_light', v: 8 }], look: 'holy', desc: '右手に持つ、夜明けの光を宿した白い剣。普通の攻撃が光の力になる。たそがれの黒い剣と2本持つと……？' },
r88_or_black: { ...weapon('sword', 'den'), ...O, set: 'kouan_ken', name: 'たそがれの黒い剣', fx: [{ k: 'drain', v: 8 }], look: 'broad', desc: '左手に持つ、たそがれの闇を宿した黒い剣。敵の力を吸い取って、HPが回復する。夜明けの白い剣と2本持つと……？' },
r88_or_cloak: { ...armor('cloth', 'mei'), ...O, name: '光と闇のマント', fx: [{ k: 'res_dark', v: 6 }], desc: '表が白、うらが黒のマント。光と闇のさかいめに立つ者が着る。だれでも装備できる。闇に強い。' },
r88_or_kote: { ...acc('mei'), ...O, name: '二刀構えのこて', bonus: { str: 14 }, desc: '2本の剣を両手で構えるための、腕を守るこて。力が上がる。' },
r88_or_kabuto: { ...head('fu3', true), ...O, name: '十字のかぶと', fx: [{ k: 'def', v: 4 }], desc: '光と闇の十字のしるしが入ったかぶと。守備力が上がる。' },

r88_or_teru: { ...acc('fu3'), ...O, name: 'てるてるぼうず', bonus: { heal: 12 }, desc: '「明日天気になあれ」。窓につるす、白いてるてるぼうず。回復魔力が上がる。' },
r88_or_bigkasa: { ...weapon('staff', 'fu3'), ...O, name: '大きなかさ', fx: [{ k: 'el_wind', v: 4 }], use: { ability: 'r88u_or_kasa' }, look: 'cane', desc: 'みんなが入れる、大きなかさ。普通の攻撃が風の力になる。使うと、仲間全員の守備力が少し上がる。' },
r88_or_kazami: { ...acc('fu3'), ...O, name: 'かざみどり', fx: [{ k: 'agi', v: 4 }], desc: 'やねの上で、風の向きを教えてくれる鉄のニワトリ。素早さが上がる。' },
r88_or_shibou: { ...weapon('staff', 'mei'), ...O, name: '天気図の指しぼう', fx: [{ k: 'el_bolt', v: 6 }], use: { ability: 'r88u_or_kaminari' }, look: 'cane', desc: 'テレビで天気図をさす、伸びる指しぼう。普通の攻撃が雷の力になる。使うと、かみなりマークをはって、敵1体に雷を落とす。' },
r88_or_taifu: { ...weapon('fan', 'mei'), ...O, name: '台風のおうぎ', fx: [{ k: 'el_wind', v: 6 }], look: 'wing', desc: 'ひとあおぎで、うずまく風を起こすおうぎ。普通の攻撃が風の力になる。' },
r88_or_niji: { ...acc('mei'), ...O, name: 'にじのブローチ', fx: [{ k: 'guard_confuse', v: 6 }], desc: '7色にかがやく、にじの形のブローチ。混乱にかかりにくい。' },
r88_or_kumo: { ...armor('robe', 'den'), ...O, name: '空の神の雲の衣', bonus: { mag: 30 }, use: { ability: 'r88u_or_hare' }, desc: '空の神が着ている、雲でできた衣。攻撃魔力が大きく上がる。使うと、雲がさっと晴れて、空を晴れにする。' },
};
priceUp(GEAR);

export const ITEMS_R88_ORIGINAL = GEAR;
export const R88_REBIRTH_ORIGINAL = {};

export const KOUAN_SWORDS = ['r88_or_white', 'r88_or_black'];

export const R88_ORIGINAL_KANA = {
r88_or_gantai: 'じゃきがんのがんたい', r88_or_houtai: 'ふういんされしみぎてのほうたい', r88_or_maken: 'しっこくのまけん', r88_or_kasa: 'くろいかさ',
r88_or_note: 'くろいせっていのーと', r88_or_mantle: 'なのりのくろいまんと', r88_or_hane: 'くろいはねのかざり', r88_or_tsubasa: 'だてんしのくろいつばさ',
r88_or_wa: 'われたてんしのわ', r88_or_pendant: 'てんしのほほえみのぺんだんと', r88_or_ochita: 'おちたひかりのつえ', r88_or_keiyaku: 'きんだんのけいやくしょ',
r88_or_white: 'よあけのしろいけん', r88_or_black: 'たそがれのくろいけん', r88_or_cloak: 'ひかりとやみのまんと', r88_or_kote: 'にとうかまえのこて',
r88_or_kabuto: 'じゅうじのかぶと', r88_or_teru: 'てるてるぼうず', r88_or_bigkasa: 'おおきなかさ', r88_or_kazami: 'かざみどり',
r88_or_shibou: 'てんきずのさしぼう', r88_or_taifu: 'たいふうのおうぎ', r88_or_niji: 'にじのぶろーち', r88_or_kumo: 'そらのかみのくものころも',
};
