






const sk = (job, o) => ({ kind: 'skill', job, hirameki: true, ...o });

export const HIRA_WEATHER_ABILITIES = {

hi_kaminari_gumo: sk('otenki_caster', {
name: '雷雲がやってくる', kana: 'かみなりぐもがやってくる', mp: 11, target: 'enemies', weather: 'thunder',
effect: { type: 'magic', element: 'bolt', base: [52, 64], thr: 50 },
desc: '天気図の上を、大きなかみなり雲が走っていく。敵全体に雷のダメージ。', cast: '{a}「ごらんください、雷雲がやってきます！」', anim: 'bolt2',
}),

hi_tenkiame: sk('tenkou_tsukai', {
name: '天気雨', kana: 'てんきあめ', mp: 20, target: 'allies', role: 'heal', weather: 'rain',
effect: { type: 'multi', parts: [{ type: 'heal', base: [95, 115], thr: 60 }, { type: 'mpHeal', base: [4, 6] }] },
desc: '晴れているのに、きらきら光る雨がふる。仲間全員のHPを大きく回復して、MPも少し回復する。', cast: '{a}「お日様が出ているのに…雨？」', anim: 'heal2',
}),
};


export const HIRAMEKI_WEATHER = {
hi_kaminari_gumo: { from: { oc_kaminari: 12, oc_ooame: 6 } },
hi_tenkiame: { from: { tt_megumi: 8, tt_gouu: 6 } },
};
