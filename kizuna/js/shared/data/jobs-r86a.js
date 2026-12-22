












export const JOBS_R86A = {

yokai_bridge: {
id: 'yokai_bridge', name: '人と妖怪の架け橋', kana: 'ひととようかいのかけはし', short: '架け橋', tier: 4, req: ['bakuryuha', 'jigoku_sensei'], family: 'phys', color: '#e8e4f0',
desc: '人の心と妖怪の力を、どちらも大切にする者。ばくりゅうはの大ようと鬼の手の地獄先生を極め、仲間をたくさん守った者だけがなれる。かばって受けた力をためて、風にして敵に返す。',
mods: { hp: 2.0, mp: 1.5, str: 2.0, def: 1.85, agi: 1.5, mag: 0.8, heal: 1.2 },
weapons: ['sword', 'claw', 'staff', 'none'], shield: true, armor: ['cloth', 'gi', 'robe'], helm: false,
perLv: { hp: 1.5, str: 1, def: 1 },

passive: { r86aGuard: 0.8 },
learn: [[1, 'kb_kaze'], [2, 'kb_kabau'], [3, 'kb_onizume'], [5, 'kb_kizuna'], [6, 'kb_chikai'], [7, 'kb_rengeki'], [8, 'kb_kaeshi'], [10, 'yokai_bridge_sig']],
},

ryujin_kenshi: {
id: 'ryujin_kenshi', name: '竜神の剣士', kana: 'りゅうじんのけんし', short: '竜神剣士', tier: 4, req: ['ryujin_samurai', 'rekka'], family: 'phys', color: '#3a7ae8',
desc: '雷の竜と火の竜を、1本の刀に宿した剣士。竜神けんのサムライと八竜の炎術士・烈火を極め、雷と火竜の技をたくさん使った者だけがなれる。刀は、今の玉の力と炎の、敵によく効く方で切る。',
mods: { hp: 1.75, mp: 1.9, str: 2.05, def: 1.4, agi: 1.85, mag: 0.85, heal: 1.15 },
weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
perLv: { str: 1.5, agi: 1, hp: 0.5 },
learn: [[1, 'rs_futae'], [2, 'rs_tamagae'], [3, 'rs_ryu'], [5, 'rs_senpu'], [6, 'rs_kokoro'], [7, 'rs_raien'], [8, 'rs_rengeki'], [10, 'ryujin_kenshi_sig']],
},
};


export const R86A_PHANTOM = ['yokai_bridge', 'ryujin_kenshi'];


export const HINTS_R86A = {
yokai_bridge: '妖怪の力をおさえた半妖と、鬼の手の先生。2人の道を極めて仲間を守り抜いた者は、人と妖怪をつなぐ者になれるらしい…',
ryujin_kenshi: '7つの玉のサムライと、8ひきの火竜の炎術士。2つの道を極めて雷と火竜を操った者は、2ひきの竜を刀に宿せるらしい…',
};


export const R86A_VEHICLES = {
white_dog: { name: '大きな白い犬', price: 26000, jobs: ['yokai_bridge'], phantom: true, desc: 'ふさふさの白い毛の、大きな犬。赤いかざりひもをなびかせて、風のように走る。' },
twin_dragons: { name: '雷と炎の二ひきの竜', price: 29000, jobs: ['ryujin_kenshi'], phantom: true, desc: '青い雷の竜と、赤い炎の竜。長い体をより合わせて、空をうねりながら進む。' },
};
