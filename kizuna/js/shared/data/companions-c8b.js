











export const FRIENDS_C8B = {

kerberos: {
rate: 1 / 10, mix: ['beast'], names: ['ケロ', 'ベロ', 'ロス', 'みつご'],
growth: { hp: 1.1, mp: 0.55, str: 1.25, def: 1.0, agi: 1.05, mag: 0.55, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm8n_kb_bite'], [9, 'gira'], [14, 'm8n_kb_fire'], [20, 'm8n_kb_howl']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'よみの国の番犬の子ども。仲間になると、3つの頭で、だれが一番先にごはんを食べるか、まいにちけんかしている。',
},

bone_fish: {
rate: 1 / 11, mix: ['dragon'], names: ['ホネオ', 'カラカラ', 'ギョギョ', 'スケルン'],
growth: { hp: 1.0, mp: 0.5, str: 1.3, def: 0.95, agi: 1.2, mag: 0.5, heal: 0.4 },
learn: [[1, 'm_bite'], [4, 'm8n_bf_bite'], [9, 'baikiruto'], [14, 'm8n_bf_dash'], [20, 'm8n_bf_rattle']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'ホネだけで泳ぐ魚。仲間になると、池の中を、カラカラと音を立てて、楽しそうに泳いでいる。',
},

biri_jelly: {
rate: 1 / 15, mix: ['spirit'], names: ['ビリー', 'ふわり', 'クララ', 'ピカゲ'],
growth: { hp: 1.0, mp: 1.1, str: 0.8, def: 1.0, agi: 0.95, mag: 1.3, heal: 0.85 },
learn: [[1, 'gira'], [4, 'm8n_bj_sting'], [9, 'rariho'], [14, 'm8n_bj_zap'], [20, 'm8n_bj_glow']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'しびれるクラゲ。仲間になると、夜は、ぼんやり青白く光って、ランプの代わりになってくれる。',
},

blue_soul: {
rate: 1 / 16, mix: ['undead'], names: ['アオビ', 'ゆらら', 'ソウル', 'しずく'],
growth: { hp: 0.9, mp: 1.2, str: 0.75, def: 0.85, agi: 1.2, mag: 1.4, heal: 0.7 },
learn: [[1, 'mera'], [4, 'm8n_bs_flame'], [9, 'manusa'], [14, 'm8n_bs_drain'], [20, 'merazoma']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'よみの国をさまよっていた、青い火の魂。仲間になると、もう、さびしくないみたい。いつも、ぽかぽか温かい。',
},

hydran: {
rate: 1 / 26, mix: ['undead'], names: ['ヒドラ', 'ミツクビ', 'ヒドリン', 'アタマン'],
growth: { hp: 1.15, mp: 0.6, str: 1.15, def: 1.1, agi: 0.95, mag: 0.6, heal: 0.5 },
learn: [[1, 'm_bite'], [4, 'm8n_hy_bite'], [9, 'sukara'], [14, 'm8n_hy_heads'], [20, 'm8n_hy_regrow']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: '頭がいくつもある大へび。仲間になると、頭がみんなべつべつのことを考えていて、なかなか前に進めない。',
},
};


for (const sp of ['kerberos', 'bone_fish', 'biri_jelly', 'blue_soul']) FRIENDS_C8B[sp].noFamily = true;
