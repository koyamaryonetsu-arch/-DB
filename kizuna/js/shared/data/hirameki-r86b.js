






export const HIRA_R86B_ABILITIES = {

hi_tkk_tatsumaki: {
name: '天下一の竜巻げり', kana: 'てんかいちのたつまきげり', kind: 'skill', job: 'tenkaichi_king', hirameki: true, mp: 24, target: 'enemies', role: 'dmg',
effect: { type: 'phys', mult: 2.5, element: 'wind' },
desc: 'その場でくるりと回って、けりで竜巻を起こす。敵全体に風のダメージ。', cast: '{a}の天下一の竜巻げり！', anim: 'r86b_kick',
},

hi_kon_taikyoku: {
name: '太極の爆発', kana: 'たいきょくのばくはつ', kind: 'spell', job: 'chaos_gunshi', hirameki: true, mp: 26, target: 'enemies',
effect: { type: 'magic', element: 'light', base: [170, 196], thr: 92 },
desc: '白と黒の光の玉を、敵の真ん中ではじけさせる。敵全体に光のダメージ。唱えなくてもうてる。', cast: '{a}「太極の爆発！」', anim: 'r86b_burst',
},
};


export const HIRAMEKI_R86B = {
hi_tkk_tatsumaki: { from: { tkk_amaguri: 10, tenkaichi_king_sig: 4 } },
hi_kon_taikyoku: { from: { kon_dashin: 10, kon_dragslave: 4 } },
};
