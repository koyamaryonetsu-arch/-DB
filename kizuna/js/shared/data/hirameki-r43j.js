








const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R43J_ABILITIES = {

hi_red_koura: sk('mustache', {
name: '赤いこうら', kana: 'あかいこうら', mp: 10, target: 'enemy',
effect: { type: 'phys', mult: 2.3 },
desc: 'ねらった敵を、どこまでも追いかける赤いこうら。敵1体に大きなダメージ。', cast: '{a}は、赤いこうらをけり出した！', anim: 'tackle',
}),

hi_mega_kinoko: sk('mario', {
name: 'メガキノコ', kana: 'めがきのこ', mp: 22, target: 'enemies',
effect: { type: 'phys', mult: 1.6 },
desc: 'とても大きなキノコで、体が山のように大きくなる。敵全体をまとめてふみつぶす。', cast: '{a}の体が、ぐんぐん大きくなっていく…！', anim: 'quake',
}),
};


export const HIRAMEKI_R43J = {
hi_red_koura: { from: { mu_koura: 12, mu_fire: 8 } },
hi_mega_kinoko: { from: { mr_hip: 10, mr_egg: 6 } },
};
