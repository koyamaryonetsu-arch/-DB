











export const R83B_JOBS = ['elem_teacher', 'nube', 'jigoku_sensei'];

export const R83B_ORDERS = [[], ['elem_teacher'], ['nube'], ['jigoku_sensei']];

export const JOBS_R83B = {
elem_teacher: {
id: 'elem_teacher', name: '小学校の先生', kana: 'しょうがっこうのせんせい', short: '先生', tier: 1, req: ['civil_local', 'schoolkid'], family: 'phys', color: '#4a7a5a',
desc: '元気な子どもたちを、体をはって守る小学校の先生。黒板けしを投げて戦い、保健室につれて行って仲間を手当てする。地方公務員と小学生を極めるとなれる。',
mods: { hp: 1.3, mp: 0.95, str: 1.05, def: 1.25, agi: 0.85, mag: 0.85, heal: 0.95 },
weapons: ['staff', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
perLv: { hp: 1, def: 1 },
learn: [[1, 'et_kokuban'], [2, 'et_kabau'], [3, 'et_hoken'], [5, 'et_shukudai'], [7, 'et_ofuda'], [10, 'elem_teacher_sig']],
},
nube: {
id: 'nube', name: '霊能力教師ぬ〜べ〜', kana: 'れいのうりょくきょうしぬーべー', short: 'ぬ〜べ〜', tier: 2, req: ['elem_teacher'], family: 'phys', color: '#2a2a3a',
desc: '左手の黒い手袋に、強い「鬼の手」を封印している先生。鬼の手を出すと、番が来るたびに強くなるが、自分のHPがへっていく。弱った仲間への攻撃を、自分からかばうことがある。幽霊や悪魔にとても強い。',
mods: { hp: 1.5, mp: 1.1, str: 1.35, def: 1.4, agi: 0.95, mag: 1.0, heal: 1.1 },
weapons: ['staff', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
perLv: { hp: 1, str: 1, def: 0.5 },
passive: { protect: 0.5, oniMax: 0.6 },
learn: [[1, 'nb_onite'], [2, 'nb_kannon'], [3, 'nb_dasu'], [5, 'nb_reisui'], [7, 'nb_youki'], [10, 'nube_sig']],
},
jigoku_sensei: {
id: 'jigoku_sensei', name: '鬼の手の地獄先生', kana: 'おにのてのじごくせんせい', short: '地獄先生', tier: 3, req: ['nube'], reqSuper: 1, family: 'phys', color: '#6a1a2a',
desc: '鬼の手の力を、生徒を守るためだけに使いこなす先生。ぬ〜べ〜と、ほかの超級職を1つきわめた者だけがなれる。弱った仲間を、ほとんどいつもかばう。鬼の手は、もっと強くなる。',
mods: { hp: 1.75, mp: 1.25, str: 1.55, def: 1.6, agi: 1.05, mag: 1.2, heal: 1.2 },
weapons: ['staff', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
perLv: { hp: 1.5, str: 1, def: 0.5 },
passive: { protect: 0.8, oniMax: 0.9 },
learn: [[1, 'js_renda'], [3, 'js_fubuki'], [5, 'js_koe'], [7, 'js_kakusei'], [8, 'js_tsuiteru'], [10, 'jigoku_sensei_sig']],
},
};


export const HINTS_R83B = {
nube: '小学校の先生を極めると、左手に黒い手袋をした、あの先生になれるらしい…',
jigoku_sensei: 'ぬ〜べ〜と、ほかの超級職を1つきわめた先生は、鬼の手を自分のものにできるらしい…',
};
