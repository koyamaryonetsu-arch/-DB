






export const FRIENDS_TOKEI = {
cog_roller: {
rate: 1 / 20, names: ['ギアロ', 'コロコロ', 'ハグルン', 'ころすけ'],
growth: { hp: 1.2, mp: 0.5, str: 1.15, def: 1.4, agi: 0.6, mag: 0.6, heal: 0.5 },
learn: [[1, 'm_tackle'], [4, 'm6t_cg_roll'], [9, 'm6t_cg_lock'], [14, 'sukara'], [20, 'm6t_cg_spin']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: '顔のある大きな歯車。仲間になると、坂道を見つけるたびに、転がっていきたがる。めったに仲間にならない。',
},
spring_box: {
rate: 1 / 16, names: ['ビックリ', 'バネッタ', 'ピョコ', 'はこピエロ'],
growth: { hp: 0.95, mp: 1.0, str: 1.05, def: 0.85, agi: 1.3, mag: 1.1, heal: 0.7 },
learn: [[1, 'm_tackle'], [4, 'm6t_sb_punch'], [9, 'm6t_sb_scare'], [14, 'medapani'], [20, 'm6t_sb_jump']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: 'hat' },
note: 'ばねで飛び出すピエロの箱。仲間になると、ねている人をおどかして、起こしてくれる。',
},
killer: {
rate: 1 / 18, names: ['キラッチ', 'ドーン', 'バレット', 'くろまる'],
growth: { hp: 1.0, mp: 0.4, str: 1.35, def: 1.2, agi: 1.15, mag: 0.4, heal: 0.4 },
learn: [[1, 'm_tackle'], [4, 'm6t_kl_rush'], [9, 'sukara'], [14, 'baikiruto'], [20, 'kabau']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: '大砲からとんでくる、黒いたま。仲間になると、真っ直ぐしか進めないので、曲がり角でいつも困っている。',
},
};


for (const f of Object.values(FRIENDS_TOKEI)) f.noFamily = true;





export const RION_GUEST = {
id: 'guest_rion', name: 'リオン', job: 'sword_master', tactics: 'balanced', minLevel: 64,
look: { body: 0, hair: 2, hairColor: 1, skin: 1, color: 4, style: 'spiky', hcol: 'brown', tone: 'light', face: 'brave' },
skills: ['rn6_crest'],
gear: { weapon: 'p6_kodai_sword', armor: 'p6_kodai_mail', shield: 'p6_kodai_shield', head: 'p6_kodai_helm' },
};
