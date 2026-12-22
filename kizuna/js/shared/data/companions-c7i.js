











export const FRIENDS_C7I = {

ice_bro: {
rate: 1 / 10, mix: ['beast'], names: ['ブロスケ', 'コオリン', 'ヒエタ', 'ぽんぽこ'],
growth: { hp: 1.05, mp: 0.55, str: 1.2, def: 1.0, agi: 1.0, mag: 0.6, heal: 0.5 },
learn: [[1, 'm_swing'], [4, 'm7n_ib_ball'], [9, 'baikiruto'], [14, 'm7n_ib_barrage'], [20, 'hyadaruko']],
gear: { weapons: [], armor: ['heavy'], shield: true, head: 'helm' },
note: '氷のたまを投げるカメの兄弟。仲間になると、雪の日には、だれよりも早く雪合戦を始める。',
},

ice_pakkun: {
rate: 1 / 11, mix: ['slime'], names: ['パクリン', 'ヒヤパク', 'ゆきくち', 'あおはな'],
growth: { hp: 1.1, mp: 0.6, str: 1.15, def: 1.0, agi: 0.75, mag: 0.75, heal: 0.55 },
learn: [[1, 'm_bite'], [4, 'm7n_ip_bite'], [9, 'hyado'], [14, 'm7n_ip_breath'], [20, 'sukara']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '雪の中にすむ、青いパックンフラワー。仲間になると、あつい日に、つめたいいきでみんなをすずしくしてくれる。',
},

thorn_goblin: {
rate: 1 / 15, mix: ['plant'], names: ['トゲスケ', 'ゴブタ', 'イバラン', 'わいわい'],
growth: { hp: 1.05, mp: 0.55, str: 1.25, def: 1.0, agi: 1.0, mag: 0.55, heal: 0.5 },
learn: [[1, 'm_swing'], [4, 'm7n_tg_spear'], [9, 'baikiruto'], [14, 'm7n_tg_march'], [20, 'm7n_tg_cheer']],
gear: { weapons: ['spear'], armor: ['heavy', 'cloth'], shield: true, head: 'helm' },
note: '魔女の手下だったゴブリン。仲間になると、だれかがかつたびに、「ばんざーい！」と大騒ぎする。',
},

ice_mirror: {
rate: 1 / 16, mix: ['spirit'], names: ['カガミン', 'ミラリー', 'コオリカ', 'うつしえ'],
growth: { hp: 0.95, mp: 1.15, str: 0.75, def: 1.2, agi: 0.85, mag: 1.3, heal: 0.75 },
learn: [[1, 'hyado'], [4, 'm7n_im_beam'], [9, 'sukara'], [14, 'm7n_im_frost'], [20, 'hyadaruko']],
gear: { weapons: [], armor: [], shield: true, head: false },
note: '女王のといかけに応えていた、魔法の鏡。仲間になると、「この世で一番がんばったのは、あなたです」と、毎晩ほめてくれる。',
},

blizzard: {
rate: 1 / 26, mix: ['slime'], names: ['フブキ', 'ヒョウガ', 'シロウズ', 'こなゆき'],
growth: { hp: 0.9, mp: 1.2, str: 0.85, def: 0.8, agi: 1.3, mag: 1.35, heal: 0.6 },
learn: [[1, 'hyado'], [4, 'm7n_bz_claw'], [9, 'hyadaruko'], [14, 'm7n_bz_freeze'], [20, 'm7n_bz_storm']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '氷でできた体の精霊。仲間になると、夏でも、みんなのかき氷を作ってくれる。',
},
};


for (const sp of ['ice_bro', 'ice_pakkun', 'thorn_goblin', 'ice_mirror']) FRIENDS_C7I[sp].noFamily = true;
