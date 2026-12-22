















export const JOBS_R85A = {
tabi_madoshi: {
id: 'tabi_madoshi', name: '大食いの旅の魔道士', kana: 'おおぐいのたびのまどうし', short: '旅魔道', tier: 1, req: ['mage', 'cook'], family: 'magic', color: '#d8402a',
desc: 'よく食べ、よく旅する魔道士。炎の呪文で敵をけちらし、大もり定食でHPもMPも元気になる。悪い盗賊も、こらしめてしまう。魔法使いと料理人を極めるとなれる。',
mods: { hp: 1.05, mp: 1.3, str: 0.85, def: 0.9, agi: 1.1, mag: 1.35, heal: 0.75 },
weapons: ['staff', 'dagger'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 0.5, mp: 0.5, hp: 0.5 },
learn: [[1, 'tm_fireball'], [2, 'tm_oomori'], [3, 'tm_lighting'], [5, 'tm_digbolt'], [7, 'tm_touzoku'], [10, 'tabi_madoshi_sig']],
},
lina: {
id: 'lina', name: '天才美少女魔道士リナ', kana: 'てんさいびしょうじょまどうしりな', short: 'リナ', tier: 2, req: ['tabi_madoshi'], family: 'magic', color: '#e8282a',
desc: '自分で天才と言う、元気な魔道士の女の子。先に「唱える」と、一番強い呪文ドラグ・スレイブが使える。2ターンで1発の大爆発。大食いの旅の魔道士を極めるとなれる。',
masc: {
name: '天才魔道士', short: '天才', kana: 'てんさいまどうし',
desc: '自分で天才と言う、元気な魔道士の男の子。先に「唱える」と、一番強い呪文ドラグ・スレイブが使える。2ターンで1発の大爆発。大食いの旅の魔道士を極めるとなれる。',
hint: '大食いの旅の魔道士を極めた男の子は、自分で天才と言う魔道士になれるらしい…',
},
mods: { hp: 1.15, mp: 1.55, str: 0.95, def: 1.0, agi: 1.3, mag: 1.65, heal: 0.8 },
weapons: ['staff', 'dagger'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 1, mp: 1 },
learn: [[1, 'ln_elmekia'], [2, 'ln_tonaeru'], [3, 'ln_blam'], [5, 'ln_raywing'], [7, 'ln_recovery'], [10, 'lina_sig']],
},
doramata: {
id: 'doramata', name: 'ドラまた', kana: 'どらまた', short: 'ドラまた', tier: 3, req: ['lina'], reqSuper: 1, family: 'magic', color: '#b0101a',
desc: '「ドラゴンもまたいで通る」と、うわさされる伝説の魔道士。唱えてから、闇のやいばラグナ・ブレードや、残りのMPを全部使うギガ・スレイブがうてる。時々早口で、唱えたらすぐに動ける。戦いで手に入るお金が少しふえる。リナ（天才魔道士）と、ほかの超級職を1つきわめた者だけがなれる。',
mods: { hp: 1.4, mp: 1.75, str: 1.05, def: 1.15, agi: 1.45, mag: 1.8, heal: 1.1 },
weapons: ['staff', 'dagger'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 1.5, mp: 1, hp: 0.5 },
passive: { hayakuchi: 0.25, gold: 1.2 },
learn: [[1, 'dr_zelas'], [3, 'dr_zoufuku'], [5, 'dr_ragna'], [7, 'dr_tokumori'], [8, 'dr_matagu'], [10, 'doramata_sig']],
},
};


export const R85A_ORDERS = [[], ['tabi_madoshi'], ['lina'], ['doramata']];
export const R85A_JOBS = R85A_ORDERS.flat();


export const HINTS_R85A = {
lina: '大食いの旅の魔道士を極めた女の子は、自分で天才と言う魔道士になれるらしい…',
doramata: 'リナ（天才魔道士）と、ほかの超級職を1つきわめた者は、ドラゴンもまたいで通る、伝説の魔道士になれるらしい…',
};
