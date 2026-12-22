









const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R82A_ABILITIES = {

hi_hyb_juuji: sk('hanyo_boy', {
name: '大詰めの十文字', kana: 'おおづめのじゅうもんじ', mp: 6, target: 'enemy', weapon: 'fist',
effect: { type: 'phys', mult: 1.05, hits: 2, critBonus: 0.1 },
desc: '両手のつめで、十の字に引っかく。敵1体に2回ダメージ。会心も出やすい。つめか素手の時に使える。', cast: '{a}の、大詰めの十文字！', anim: 'punch',
}),

hi_tsg_tsumuji: sk('tessaiga_user', {
name: 'つむじ風の一太刀', kana: 'つむじかぜのひとたち', mp: 10, target: 'enemy', weapon: 'sword',
effect: { type: 'phys', mult: 2.4, element: 'wind' },
desc: 'つむじ風をまとった刀で、真っ直ぐ切る。敵1体に風の大ダメージ。剣の時に使える。', cast: '{a}の、つむじ風の一太刀！', anim: 'wind2',
}),

hi_iny_kongoukaze: sk('inuyasha', {
name: '金剛風の傷', kana: 'こんごうかぜのきず', mp: 22, target: 'enemies', weapon: 'sword',
effect: { type: 'phys', mult: 1.5, element: 'wind', ignoreDef: 0.2 },
desc: '風の傷に、ダイヤモンドのかけらを乗せて切る。敵全体に風の大ダメージ。守りの固い敵にも少し効く。剣の時に使える。', cast: '{a}「風の傷に、金剛そうはを乗せる！」', anim: 'quake',
}),

hi_bry_taifuu: sk('bakuryuha', {
name: '大ようの風の傷', kana: 'たいようのかぜのきず', mp: 28, target: 'enemies', weapon: 'sword',
effect: { type: 'phys', mult: 1.9, element: 'wind', vsBuff: 1.3 },
desc: '大ようの力をこめて、とても大きな風の傷を切る。敵全体に風の大ダメージ。自分を強くしている敵には、もっと効く。剣の時に使える。', cast: '{a}「これが、おれの風の傷だ！」', anim: 'wind2',
}),
};


export const HIRAMEKI_R82A = {
hi_hyb_juuji: { from: { hyb_sankon: 20, hyb_renge: 6 } },
hi_tsg_tsumuji: { from: { tsg_hitofuri: 15, tessaiga_user_sig: 4 } },
hi_iny_kongoukaze: { from: { iny_kaze_ren: 8, iny_kongou: 8 } },
hi_bry_taifuu: { from: { bry_kongou: 8, bry_ryurin: 10 } },
};
