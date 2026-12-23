







import { GHOST } from './abilities-r83b.js?v=920969a41edb';

const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R83B_ABILITIES = {

hi_et_rouka: sk('elem_teacher', {
name: 'ろうかを走るな！', kana: 'ろうかをはしるな', mp: 5, target: 'enemy',
effect: { type: 'phys', mult: 1.5, debuff: { stat: 'agi', mult: 0.75, dur: 40, chance: 0.8 } },
desc: '「こらー！ろうかを走るな！」大きな声でしかって、ぴたっと止める。敵1体にダメージを与え、素早さを下げる。', cast: '{a}「こらー！ろうかを走るな！」', anim: 'r83b_eraser',
}),

hi_nb_nagi: sk('nube', {
name: '鬼の手・なぎはらい', kana: 'おにのてなぎはらい', mp: 16, target: 'enemies',
effect: { type: 'phys', mult: 1.2, vsRace: GHOST, oni: true },
desc: '大きくした鬼の手で、横にはらう。敵全体にダメージ。幽霊・アンデッド・悪魔には、とても強い。', cast: '{a}の、鬼の手・なぎはらい！', anim: 'r83b_oni',
}),

hi_js_zenryoku: sk('jigoku_sensei', {
name: '全力の先生パンチ', kana: 'ぜんりょくのせんせいぱんち', mp: 26, target: 'enemy',
effect: { type: 'phys', mult: 3.6, critBonus: 0.1, vsRace: GHOST, oni: true },
desc: '生徒みんなの思いを乗せて、鬼の手で思い切り打つ。敵1体に大ダメージ。会心も出やすい。幽霊・アンデッド・悪魔には、とても強い。', cast: '{a}「みんなの思い、届け！」', anim: 'r83b_renda',
}),
};


export const HIRAMEKI_R83B = {
hi_et_rouka: { from: { et_kokuban: 20, et_shukudai: 6 } },
hi_nb_nagi: { from: { nb_onite: 15, nb_dasu: 4 } },
hi_js_zenryoku: { from: { js_renda: 12, jigoku_sensei_sig: 4 } },
};
