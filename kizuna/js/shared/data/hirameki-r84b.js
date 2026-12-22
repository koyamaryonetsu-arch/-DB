






const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R84B_ABILITIES = {

hi_mizushibuki: sk('musabetsu_student', {
name: '水しぶきげり', kana: 'みずしぶきげり', mp: 5, target: 'enemy',
effect: { type: 'phys', mult: 1.7, element: 'water' },
desc: '水たまりを思い切りけって、水しぶきごと敵1体をける。水のダメージ。', cast: '{a}の水しぶきげり！', anim: 'r84b_kick',
}),

hi_moukotakabisha: sk('ranma', {
name: 'もうこ高飛車', kana: 'もうこたかびしゃ', mp: 12, target: 'enemy',
effect: { type: 'phys', mult: 2.7 },
desc: '強気な気持ちを、大きな気だんにして、敵1体にぶつける。', cast: '{a}「もうこ高飛車！」', anim: 'r84b_kidan',
}),

hi_tatsumaki_mai: sk('hiryu_master', {
name: '竜巻のまい', kana: 'たつまきのまい', mp: 24, target: 'enemies',
effect: { type: 'phys', mult: 1.75, element: 'wind' },
desc: '竜巻の中で、まうように戦う。敵全体に風のダメージ。', cast: '{a}は、竜巻の中でまった！', anim: 'hiryu_master_sig',
}),
};


export const HIRAMEKI_R84B = {
hi_mizushibuki: { from: { ms_amaguri: 20, ms_mizu: 8 } },
hi_moukotakabisha: { from: { rm_kidan: 10, rm_kachuu: 15 } },
hi_tatsumaki_mai: { from: { hiryu_master_sig: 6, hr_senju: 10 } },
};
