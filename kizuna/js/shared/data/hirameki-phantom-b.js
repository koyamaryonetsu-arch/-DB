






const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_PHANTOM_B_ABILITIES = {

hi_nazotoki: sk('detective_king', {
name: 'なぞときの大推理', kana: 'なぞときのだいすいり', mp: 24, target: 'enemies',
effect: { type: 'deduce', base: [130, 150], thr: 80 },
desc: 'ばらばらの手掛かりが、1本の線につながった。敵全体それぞれの弱点を見抜いて、その属性で攻撃する。', cast: '{a}「…全ての手掛かりが、つながった！」', anim: 'holy',
}),

hi_houkiboshi: sk('galaxy_queen', {
name: 'ほうき星のいやし', kana: 'ほうきぼしのいやし', mp: 26, target: 'allies', role: 'heal', kind: 'spell',
effect: { type: 'multi', parts: [{ type: 'heal', base: [150, 180], thr: 70 }, { type: 'regen', base: [20, 26], thr: 30, dur: 24 }] },
desc: '長い光のしっぽをひくほうき星が、仲間の上を通り過ぎる。仲間全員のHPを回復して、そのあとも少しずつ回復する。', cast: '{a}が空を見上げると、ほうき星が流れた！', anim: 'heal2',
}),

hi_sanju: sk('grand_magus', {
name: '三重呪文', kana: 'さんじゅうじゅもん', mp: 30, target: 'enemies', kind: 'spell',
effect: {
type: 'multi',
parts: [
{ type: 'magic', element: 'fire', base: [70, 84], thr: 75 },
{ type: 'magic', element: 'ice', base: [70, 84], thr: 75 },
{ type: 'magic', element: 'bolt', base: [70, 84], thr: 75 },
],
},
desc: '二重呪文のさらに上。炎と氷と稲妻の呪文を、1度に唱える。敵全体に3つのダメージ。', cast: '{a}の周りに、3つの魔法陣がうかんだ！', anim: 'fire3',
}),

hi_senbon: sk('sword_saint', {
name: '千本の太刀', kana: 'せんぼんのたち', mp: 22, target: 'enemy', sword: true,
effect: { type: 'phys', mult: 1.3, hits: 4, critBonus: 0.2 },
desc: '千本の刀がいっぺんにふられたように見える、目にも止まらない太刀。敵1体を4回切る。会心も出やすい。', cast: '{a}の太刀が、千本に分かれて見えた…！', anim: 'slash_heavy',
}),
};


export const HIRAMEKI_PHANTOM_B = {
hi_nazotoki: { from: { tk_suiri: 10, tk_yomi: 6 } },
hi_houkiboshi: { from: { gq_iyashi: 10, gq_barrier: 6 } },
hi_sanju: { from: { gm_hyouka: 10, gm_raifuu: 6 } },
hi_senbon: { from: { ks_issen: 10, ks_tsubame: 6 } },
};
