










export const BASE_R82A_ORDER = ['hanyo_boy'];
export const ADV_R82A_ORDER = ['tessaiga_user'];
export const SUPER_R82A_ORDER = ['inuyasha'];
export const LEGEND_R82A_ORDER = ['bakuryuha'];

export const JOBS_R82A = {
hanyo_boy: {
id: 'hanyo_boy', name: '半妖の少年', kana: 'はんようのしょうねん', short: '半妖', tier: 0, family: 'phys', color: '#c8283a',
desc: '頭に犬のような耳がある、人と妖怪の間に生まれた少年。するどいつめで戦う。HPが少なくなると、妖怪の血がさわいで、攻撃力と素早さが上がる。極めると鉄さいがの使い手になれる。',
mods: { hp: 1.15, mp: 0.9, str: 1.3, def: 0.95, agi: 1.3, mag: 0.4, heal: 0.4 },
weapons: ['claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 0.8, agi: 0.5 },
passive: { youkai: 1.3 },
learn: [[1, 'hyb_sankon'], [2, 'hyb_hana'], [3, 'hyb_hijin'], [5, 'hyb_osuwari'], [7, 'hyb_renge'], [10, 'hanyo_boy_sig']],
},
tessaiga_user: {
id: 'tessaiga_user', name: '鉄さいがの使い手', kana: 'てっさいがのつかいて', short: '鉄さいが', tier: 1, req: ['hanyo_boy'], family: 'phys', color: '#b8202e',
desc: '父からのこされた、不思議な刀「鉄さいが」を手にした少年。刀をもつと、妖怪の血がおさえられる。刀で敵全体を風の傷でなぎはらい、つめでも戦える。半妖の少年を極めるとなれる。',
mods: { hp: 1.25, mp: 0.95, str: 1.5, def: 1.05, agi: 1.35, mag: 0.4, heal: 0.4 },
weapons: ['sword', 'claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1, hp: 0.5 },
passive: { youkai: 1.4 },
learn: [[1, 'tsg_hitofuri'], [2, 'tsg_henge'], [3, 'tsg_kabau'], [5, 'tsg_kekkai'], [7, 'tsg_sankon'], [10, 'tessaiga_user_sig']],
},
inuyasha: {
id: 'inuyasha', name: '犬夜叉', kana: 'いぬやしゃ', short: '犬夜叉', tier: 2, req: ['tessaiga_user'], family: 'phys', color: '#d0202c',
desc: '赤い着物に銀色の髪、犬の耳の半妖の少年。鉄さいがをふるって、仲間を守りながら戦う。敵の大技を風に巻き込んで返す「ばくりゅうは」を使いこなす。',
mods: { hp: 1.5, mp: 0.9, str: 1.7, def: 1.3, agi: 1.5, mag: 0.45, heal: 0.95 },
weapons: ['sword', 'claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1, hp: 1 },
passive: { youkai: 1.5 },
learn: [[1, 'iny_kaze_ren'], [2, 'iny_akai'], [3, 'iny_shinjiru'], [5, 'iny_kongou'], [7, 'iny_osaeru'], [10, 'inuyasha_sig']],
},
bakuryuha: {
id: 'bakuryuha', name: 'ばくりゅうはの大よう', kana: 'ばくりゅうはのたいよう', short: '大よう', tier: 3, req: ['inuyasha'], reqSuper: 1, family: 'phys', color: '#8a1a3a',
desc: '妖怪の力も、人の心も、どちらも自分のものにした半妖。犬夜叉と、ほかの超級職を1つきわめた者だけがなれる。大ようの力を自由に使いこなし、敵の大技も、物理の大技も、風に巻き込んで返す。',
mods: { hp: 1.75, mp: 1.0, str: 1.95, def: 1.5, agi: 1.65, mag: 0.7, heal: 1.0 },
weapons: ['sword', 'claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
perLv: { str: 1.5, hp: 1, def: 0.5 },
passive: { youkai: 1.6 },
learn: [[1, 'bry_ryurin'], [3, 'bry_meidou'], [5, 'bry_daiyou'], [7, 'bry_kongou'], [8, 'bry_chikai'], [10, 'bakuryuha_sig']],
},
};


export const HINTS_R82A = {
inuyasha: '鉄さいがを極めた半妖は、銀色の髪と赤い着物の、あの少年になれるらしい…',
bakuryuha: '犬夜叉と、ほかの超級職を1つきわめた者は、妖怪の力を自分のものにできるらしい…',
};
