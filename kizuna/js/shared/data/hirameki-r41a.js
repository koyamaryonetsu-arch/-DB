









const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R41A_ABILITIES = {

hi_kqp_bonus: sk('keikyu_president', {
name: '社長の大ボーナス', kana: 'しゃちょうのだいぼーなす', mp: 24, target: 'allies', role: 'heal',
effect: { type: 'multi', parts: [{ type: 'heal', base: [80, 100], thr: 50 }, { type: 'mpHeal', base: [8, 12] }] },
desc: '会社の売り上げで、みんなに大ボーナス！仲間全員のHPとMPを回復する。', cast: '{a}「みんな、いつもありがとう！」', anim: 'heal2',
}),
hi_kqp_oikoshi: sk('keikyu_president', {
name: '快特の追い越し', kana: 'かいとくのおいこし', mp: 20, target: 'enemy',
effect: { type: 'phys', mult: 1.9, hits: 2 },
desc: '前の電車を、ものすごい速さで追い越していく。敵1体に2回、大ダメージ。', cast: '{a}の快特が、びゅんと追い越した！', anim: 'redtrain',
}),

hi_hof_renpatsu: sk('hall_of_fame', {
name: '3打席連続ホームラン', kana: 'さんだせきれんぞくほーむらん', mp: 22, target: 'enemy',
effect: { type: 'phys', mult: 1.3, hits: 3 },
desc: '3回打席に立って、3回ともホームラン！敵1体に3回ダメージ。', cast: '{a}の打球が、3回続けてスタンドへ！', anim: 'bat_swing',
}),
hi_hof_speech: sk('hall_of_fame', {
name: '感動のスピーチ', kana: 'かんどうのすぴーち', mp: 24, target: 'allies', role: 'heal',
effect: { type: 'multi', parts: [{ type: 'heal', base: [120, 150], thr: 70 }, { type: 'buff', stat: 'agi', mult: 1.3, dur: 40 }] },
desc: '殿堂入りの式で、心のこもったスピーチをする。仲間全員のHPを回復して、素早さも上がる。', cast: '{a}「野球が、みんなが、だいすきです！」', anim: 'heal2',
}),
};


export const HIRAMEKI_R41A = {
hi_kqp_bonus: { from: { kqp_tenken: 8, kqp_gourei: 6 } },
hi_kqp_oikoshi: { from: { kqp_tokkyu: 10, kqp_renketsu: 6 } },
hi_hof_renpatsu: { from: { hof_makyu: 10, hof_yokoku: 6 } },
hi_hof_speech: { from: { hof_enjin: 8, hof_sanshin: 6 } },
};
