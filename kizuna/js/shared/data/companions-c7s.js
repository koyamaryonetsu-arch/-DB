










export const FRIENDS_C7S = {

pukupuku: {
rate: 1 / 10, mix: ['slime'], names: ['プクリン', 'ピチピチ', 'アカヒレ', 'ぷくまる'],
growth: { hp: 1.0, mp: 0.6, str: 1.15, def: 0.9, agi: 1.25, mag: 0.6, heal: 0.5 },
learn: [[1, 'm_tackle'], [4, 'm7s_pk_jump'], [9, 'baikiruto'], [14, 'm7s_pk_splash'], [20, 'sukara']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '海から飛び出す赤い魚。仲間になると、水たまりを見つけるたびに、ピョーンと飛び込んでしまう。',
},

karon: {
rate: 1 / 11, mix: ['dragon'], names: ['カラカラ', 'ホネタ', 'コツコツ', 'ほねがめ'],
growth: { hp: 1.1, mp: 0.5, str: 1.15, def: 1.25, agi: 0.8, mag: 0.6, heal: 0.5 },
learn: [[1, 'm_swing'], [4, 'm7s_kr_bone'], [9, 'sukara'], [14, 'm7s_kr_crumble'], [20, 'kabau']],
gear: { weapons: [], armor: ['heavy'], shield: true, head: false },
note: 'こうらをせおった、骨のカメ。仲間になると、びっくりするたびにバラバラになって、組み立てるのを手伝わされる。',
},

jugemu: {
rate: 1 / 15, mix: ['dragon'], names: ['ジュゲ', 'クモタ', 'メガネン', 'ふわくも'],
growth: { hp: 0.9, mp: 1.15, str: 0.9, def: 0.85, agi: 1.3, mag: 1.2, heal: 0.7 },
learn: [[1, 'hyado'], [4, 'm7s_jg_spiny'], [9, 'm7s_jg_rain'], [14, 'm7s_jg_cloud'], [20, 'hyadaruko']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: 'hat' },
note: '雲にのったメガネのカメ。仲間になると、雨の日に、みんなの頭の上に雲をうかべて、かさの代わりになってくれる。',
},

fish_pirate: {
rate: 1 / 16, mix: ['beast'], names: ['サメジ', 'ギョロ', 'フカヒレ', 'うみおとこ'],
growth: { hp: 1.15, mp: 0.5, str: 1.3, def: 1.05, agi: 0.95, mag: 0.5, heal: 0.5 },
learn: [[1, 'm_swing'], [4, 'm7s_fp_saber'], [9, 'baikiruto'], [14, 'm7s_fp_karate'], [20, 'm7s_fp_shout']],
gear: { weapons: ['sword'], armor: ['heavy', 'gi'], shield: false, head: 'hat' },
note: 'サメの顔の魚人の海賊。仲間になると、海賊をやめて、魚の売り場で元気に声を出している。',
},

pirate_parrot: {
rate: 1 / 26, mix: ['beast'], names: ['オウタ', 'ベラベラ', 'アカバネ', 'まねっこ'],
growth: { hp: 0.85, mp: 1.2, str: 0.9, def: 0.8, agi: 1.35, mag: 1.3, heal: 0.6 },
learn: [[1, 'mera'], [4, 'm7s_pp_peck'], [9, 'm7s_pp_mimic'], [14, 'merami'], [20, 'm7s_pp_curse']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '船長のかたにのっていた赤いオウム。仲間になると、家族の口癖を、すぐに覚えてまねしてしまう。',
},
};


for (const sp of ['pukupuku', 'karon', 'jugemu', 'fish_pirate']) FRIENDS_C7S[sp].noFamily = true;







export const KAI_GUEST = {
id: 'guest_kai', name: 'カイ', job: 'ninja', tactics: 'aggressive', minLevel: 72,
look: { body: 0, hair: 3, hairColor: 0, skin: 2, color: 1, style: 'side', hcol: 'black', tone: 'tan', face: 'smile' },
skills: ['ky7_boomerang'],
gear: { weapon: 'c7s_island_boomerang', armor: 'c7s_island_gi', head: 'c7s_island_hat' },
};



export const KAI_SUPPORT = {
...KAI_GUEST, id: 'npc_kai', minLevel: 74, unlock: 'c7_kai',
desc: '千年前の海の、小さな島の少年。いつも明るくて、素早いブーメランで、みんなを助けてくれる。',
};
