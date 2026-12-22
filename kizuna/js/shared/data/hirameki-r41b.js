









const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R41B_ABILITIES = {

hi_tsurara: sk('snow_queen', {
name: 'つららの雨', kana: 'つららのあめ', mp: 18, target: 'enemies',
effect: { type: 'magic', element: 'ice', base: [96, 116], thr: 65 },
desc: '空いっぱいに、するどいつららをつくって、雨のようにふらせる。敵全体に氷のダメージ。', cast: '{a}が手をふると、空につららがならんだ！', anim: 'blizzard',
}),

hi_koori_nami: sk('fifth_spirit', {
name: '凍りつく大波', kana: 'こおりつくおおなみ', mp: 22, target: 'enemies',
effect: { type: 'magic', element: 'ice', base: [118, 138], thr: 80 },
desc: 'おしよせる大波に手をかざして、そのまま氷に変える。敵全体に氷のダメージ。', cast: '{a}は、大波に向かって両手を伸ばした！', anim: 'ice2',
}),
hi_seirei_wa: sk('fifth_spirit', {
name: '精霊たちの輪', kana: 'せいれいたちのわ', mp: 26, target: 'allies', role: 'heal',
effect: { type: 'multi', parts: [{ type: 'heal', base: [120, 150], thr: 65 }, { type: 'mpHeal', base: [8, 12] }] },
desc: '4つの精霊が手をつないで、大きな輪になる。仲間全員のHPとMPを回復する。', cast: '{a}の周りで、精霊たちが輪になった！', anim: 'heal2',
}),
};


export const HIRAMEKI_R41B = {
hi_tsurara: { from: { sq_tsubute: 12, sq_ootoko: 6 } },
hi_koori_nami: { from: { fs_hi: 8, fs_kaze: 6 } },
hi_seirei_wa: { from: { fs_mizu: 8, fs_kokoro: 6 } },
};
