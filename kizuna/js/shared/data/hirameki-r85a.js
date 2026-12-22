






const sp = (job, o) => ({ kind: 'spell', job, hirameki: true, ...o });

export const HIRA_R85A_ABILITIES = {

hi_bomb_di_win: sp('tabi_madoshi', {
name: 'ボム・ディ・ウィン', kana: 'ぼむでぃうぃん', mp: 9, target: 'enemies',
effect: { type: 'magic', element: 'wind', base: [50, 62], thr: 50 },
desc: '大きな風の塊をぶつけて、吹き飛ばす。敵全体に風のダメージ。', cast: '{a}「ボム・ディ・ウィン！」', anim: 'r85a_wind',
}),

hi_burst_flare: sp('lina', {
name: 'バースト・フレア', kana: 'ばーすとふれあ', mp: 16, target: 'enemy',
effect: { type: 'magic', element: 'fire', base: [186, 214], thr: 75 },
desc: '青い炎の大きな玉をぶつける。敵1体に炎のダメージ。', cast: '{a}「バースト・フレア！」', anim: 'r85a_fireball',
}),

hi_blast_ash: sp('doramata', {
name: 'ブラスト・アッシュ', kana: 'ぶらすとあっしゅ', mp: 26, target: 'enemies',
effect: { type: 'magic', element: 'dark', base: [150, 174], thr: 90 },
desc: '黒い光のうずで、敵を包み込む。敵全体に闇のダメージ。', cast: '{a}「ブラスト・アッシュ！」', anim: 'r85a_ash',
}),
};


export const HIRAMEKI_R85A = {
hi_bomb_di_win: { from: { tm_fireball: 20, tm_touzoku: 8 } },
hi_burst_flare: { from: { ln_elmekia: 15, lina_sig: 5 } },
hi_blast_ash: { from: { dr_zelas: 12, dr_ragna: 5 } },
};
