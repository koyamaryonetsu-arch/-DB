











export const PHANTOM_JOBS_B = {
detective_king: {
id: 'detective_king', name: '名探偵王', kana: 'めいたんていおう', short: '探偵王', tier: 4, req: ['meitantei', 'oshiri_tantei'], family: 'magic', color: '#1a3a8a',
desc: 'どんななぞも解き明かす、探偵の王様。名探偵とおしりたんていを極め、たくさん推理した者だけがなれる。敵の次の行動を先に読み、動こうとしたしゅんかんに、ぴたりとつぶす。',
mods: { hp: 1.85, mp: 1.95, str: 1.25, def: 1.4, agi: 1.85, mag: 1.9, heal: 1.0 },
weapons: ['boomerang', 'staff', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe', 'gi'], helm: true,
perLv: { mag: 1, agi: 1, mp: 0.5 },
learn: [[1, 'tk_suiri'], [2, 'tk_yomi'], [3, 'tk_megane'], [4, 'tk_trick'], [5, 'tk_alibi'], [7, 'tk_shoot'], [8, 'tk_show'], [10, 'detective_king_sig']],
},
galaxy_queen: {
id: 'galaxy_queen', name: '銀河の女王', kana: 'ぎんがのじょおう', short: '銀河女王', tier: 4, req: ['neo_queen', 'fifth_spirit'], family: 'magic', color: '#7a5ae0',
desc: '星の海をおさめる、優しい銀河の女王。ネオ・クイーン・セレニティと第5の精霊を極め、たくさん回復した者だけがなれる。仲間みんなをいやし、星くずのバリアで守り抜く。',
masc: {
name: '銀河の王', short: '銀河王', kana: 'ぎんがのおう',
desc: '星の海をおさめる、たのもしい銀河の王。キング・エンディミオンと第5の精霊を極め、たくさん回復した者だけがなれる。仲間みんなをいやし、星くずのバリアで守り抜く。',
hint: '未来の都の王と第5の精霊を極め、仲間をたくさんいやした者は、星の海の王になれるらしい…',
},
mods: { hp: 1.6, mp: 1.9, str: 1.05, def: 1.45, agi: 1.6, mag: 1.9, heal: 1.85 },
weapons: ['staff', 'fan', 'boomerang', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { heal: 1, mag: 1, mp: 1 },
learn: [[1, 'gq_hoshi'], [2, 'gq_iyashi'], [3, 'gq_barrier'], [4, 'gq_nagare'], [5, 'gq_fukkatsu'], [7, 'gq_amanogawa'], [8, 'gq_kanmuri'], [10, 'galaxy_queen_sig']],
},
grand_magus: {
id: 'grand_magus', name: '大魔導王', kana: 'だいまどうおう', short: '魔導王', tier: 4, req: ['archmage', 'harry'], family: 'magic', color: '#2a8a6a',
desc: '全ての呪文を従える、魔法の王。大魔道士とハリーポッターを極め、攻撃の呪文をたくさん使った者だけがなれる。2つの呪文を同時に放つ「二重呪文」で、どんな敵も打ちやぶる。',
mods: { hp: 1.45, mp: 2.0, str: 0.95, def: 1.3, agi: 1.65, mag: 2.1, heal: 1.4 },
weapons: ['staff', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 1.5, mp: 1 },
learn: [[1, 'gm_hyouka'], [2, 'gm_buki'], [3, 'gm_mana'], [4, 'gm_niju'], [5, 'gm_raifuu'], [7, 'gm_shugo'], [8, 'gm_medroa'], [10, 'grand_magus_sig']],
},
sword_saint: {
id: 'sword_saint', name: '天下むそうの剣聖', kana: 'てんかむそうのけんせい', short: '剣聖', tier: 4, req: ['hiten', 'abarenbo_shogun'], family: 'phys', color: '#c8d0e0',
desc: '天下に並ぶ者のない、剣の道の頂点。飛天御剣流継承者と暴れん坊将軍を極め、剣の技と会心の一撃をたくさん出した者だけがなれる。会心の一撃が出るたびに、剣気がどんどん強くなる。',
mods: { hp: 1.85, mp: 1.2, str: 2.1, def: 1.65, agi: 2.0, mag: 1.0, heal: 1.1 },
weapons: ['sword', 'spear', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
perLv: { str: 1.5, agi: 1.5, hp: 1 },
passive: { critStack: { per: 0.06, cap: 10, rate: 0.012 } },
learn: [[1, 'ks_issen'], [2, 'ks_kokoro'], [3, 'ks_tsubame'], [4, 'ks_kenki'], [5, 'ks_hyakka'], [7, 'ks_kiwami'], [8, 'ks_seibai'], [10, 'sword_saint_sig']],
},
};


export const PHANTOM_HINTS_B = {
detective_king: '名探偵とおしりたんてい、2人の探偵の道を極め、推理を積み重ねた者は、探偵の王になれるらしい…',
galaxy_queen: '未来の都の女王と第5の精霊を極め、仲間をたくさんいやした者は、星の海の女王になれるらしい…',
grand_magus: '大魔道士とハリーポッターを極め、攻撃の呪文をたくさんとなえた者は、魔法の王になれるらしい…',
sword_saint: '飛天御剣流と上様の剣を極め、会心の一撃をたくさん出した者は、天下に並ぶ者のない剣聖になれるらしい…',
};
