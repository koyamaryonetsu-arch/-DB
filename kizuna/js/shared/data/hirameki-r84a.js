






const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R84A_ABILITIES = {

hi_furyo_bat: sk('furyo', {
name: 'ぶんぶんスイング', kana: 'ぶんぶんすいんぐ', mp: 5, target: 'group',
effect: { type: 'phys', mult: 1.05 },
desc: '体ごと、ぶんぶん振り回す。同じ種類の敵をまとめてなぎはらう。', cast: '{a}は、体ごとぶんぶん振り回した！', anim: 'r84a_rush',
}),

hi_reiki_dan: sk('reikai_tantei', {
name: '霊気だん', kana: 'れいきだん', mp: 7, target: 'enemy',
effect: { type: 'phys', mult: 2.4, atbAfter: 30 },
desc: '指先から、小さな霊力のつぶを素早くとばす。敵1体にダメージ。すぐに次の番が来る。', cast: '{a}は、指先から霊気だんを飛ばした！', anim: 'r84a_reigan',
}),

hi_rei_kick: sk('yusuke', {
name: 'れい光キック', kana: 'れいこうきっく', mp: 14, target: 'enemy',
effect: { type: 'phys', mult: 3.6 },
desc: '足に霊力をこめて、思い切りける。敵1体に大きなダメージ。', cast: '{a}のれい光キック！', anim: 'r84a_punch',
}),

hi_makai_ken: sk('makai_prince', {
name: '魔界ばくれつけん', kana: 'まかいばくれつけん', mp: 26, target: 'enemies',
effect: { type: 'phys', mult: 1.0, hits: 7, random: true },
desc: '魔界の力をこめたこぶしの連打を、敵にランダムで7回打ち込む。', cast: '{a}の魔界ばくれつけん！', anim: 'r84a_rush',
}),
};


export const HIRAMEKI_R84A = {
hi_furyo_bat: { from: { fr_punch: 20, fr_zutsuki: 8 } },
hi_reiki_dan: { from: { rt_reigan: 12, rt_tame: 8 } },
hi_rei_kick: { from: { yu_reikou: 15, yu_niren: 6 } },
hi_makai_ken: { from: { yu_bakuretsu: 10, mk_youga: 10 } },
};
