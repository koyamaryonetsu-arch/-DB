








const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_R88M_ABILITIES = {
hi_tenchi_matou: sk('maou', {
name: '天地魔闘の構え', kana: 'てんちまとうのかまえ', mp: 20, target: 'self', role: 'sup',
effect: { type: 'r88mTenchi', cut: 0.5, hand: { mult: 1.3, max: 3 }, bird: { base: [110, 140], thr: 60 } },
desc: '次の自分の番まで、自分からはしかけずに構える。受けるダメージが半分になり、攻撃されるたびに手刀で反撃する（3回まで）。構えが解ける時、最後に攻撃してきた敵に火の鳥を放つ。',
cast: '{a}は、両手を大きく広げて、静かに構えた…', anim: 'r88m_tenchi',
}),
};


export const HIRAMEKI_R88M = {
hi_tenchi_matou: { from: { mo_koromo: 8, mo_hametsu: 8 } },
};
