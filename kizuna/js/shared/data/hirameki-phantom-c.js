







const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_PHANTOM_C_ABILITIES = {

hi_co_onigiri: sk('cosmic_okan', {
name: '流れ星おにぎり', kana: 'ながれぼしおにぎり', mp: 24, target: 'allies', role: 'heal',
effect: { type: 'multi', parts: [{ type: 'heal', base: [115, 140], thr: 60 }, { type: 'mpHeal', base: [10, 14] }] },
desc: '星の形の、大きなおにぎり。仲間全員のHPとMPを回復する。', cast: '{a}「おなかがすいたら、力が出えへんよ！」', anim: 'gohan',
}),

hi_cc_nirengeki: sk('chaos_creator', {
name: '破壊と創造の二連げき', kana: 'はかいとそうぞうのにれんげき', mp: 22, target: 'enemy',
effect: { type: 'phys', mult: 2.0, hits: 2, ignoreDef: 0.2 },
desc: '左手でこわし、右手で作り直す。敵1体に2回、大ダメージ。守りの固い敵にもよく効く。', cast: '{a}「こわして…作る！」', anim: 'hakai',
}),

hi_ds_jougai: sk('dream_stadium', {
name: 'スタジアム場外ホームラン', kana: 'すたじあむじょうがいほーむらん', mp: 22, target: 'enemy', crowd: 0.1,
effect: { type: 'phys', mult: 1.45, hits: 3 },
desc: '打球がスタジアムの外まで、3本続けてとんでいく。敵1体に3回ダメージ。観客が多いほど強い。', cast: '{a}の打球が、スタジアムの外へ！', anim: 'bat_swing',
}),

hi_wg_hyou: sk('weather_god', {
name: '天のひょう', kana: 'てんのひょう', mp: 22, target: 'enemies',
effect: { type: 'magic', element: 'ice', base: [150, 175], thr: 75 },
desc: '空から、大きな氷のつぶをふらせる。敵全体に氷のダメージ。', cast: '{a}が空をにらむと、ひょうがふってきた！', anim: 'ice2',
}),
};


export const HIRAMEKI_PHANTOM_C = {
hi_co_onigiri: { from: { co_gohan: 8, co_bentou: 6 } },
hi_cc_nirengeki: { from: { cc_kesu: 10, cc_kowashite: 6 } },
hi_ds_jougai: { from: { ds_kaisoku: 10, ds_manin: 6 } },
hi_wg_hyou: { from: { wg_kaminari: 8, wg_gouu: 6 } },
};
