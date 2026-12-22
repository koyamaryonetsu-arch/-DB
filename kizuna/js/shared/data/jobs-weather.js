









export const WEATHER_JOBS = {
kishou: {
id: 'kishou', name: '気象予報士', kana: 'きしょうよほうし', short: '予報士', tier: 0, family: 'magic', color: '#4aa8e0',
desc: '空と雲を見て、明日の天気を当てる仕事。雷・にわか雨・日差しの力を少しだけ使える。天気予報で仲間を動きやすくする。極めるとお天気キャスターになれる。',
mods: { hp: 0.95, mp: 1.2, str: 0.8, def: 0.95, agi: 1.05, mag: 1.25, heal: 1.05 },
weapons: ['staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 0.5, mp: 0.5 },
learn: [[1, 'ks_kaminari'], [2, 'ks_niwaka'], [3, 'ks_hinata'], [4, 'ks_yohou'], [5, 'ks_manatsubi'], [7, 'ks_raiu'], [10, 'kishou_sig']],
},
otenki_caster: {
id: 'otenki_caster', name: 'お天気キャスター', kana: 'おてんききゃすたー', short: 'キャスター', tier: 1, req: ['kishou'], family: 'magic', color: '#f0a83a',
desc: 'テレビで、みんなに明日の天気を伝える人。天気図をさして、雷・大雨・日差しをよび、大きなかさで仲間を守る。気象予報士を極めるとなれる。',
mods: { hp: 1.05, mp: 1.35, str: 0.85, def: 1.0, agi: 1.15, mag: 1.4, heal: 1.15 },
weapons: ['staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 0.5, mp: 0.5, agi: 0.5 },
learn: [[1, 'oc_kaminari'], [2, 'oc_kasa'], [3, 'oc_hizashi'], [4, 'oc_atari'], [5, 'oc_ooame'], [7, 'oc_moushobi'], [10, 'otenki_caster_sig']],
},
tenkou_tsukai: {
id: 'tenkou_tsukai', name: '天候を操る者', kana: 'てんこうをあやつるもの', short: '天候', tier: 2, req: ['otenki_caster'], family: 'magic', color: '#7a6ae8',
desc: '空に手を伸ばすだけで、天気を変えてしまう者。晴れ・雨・雷・台風を自由によび、めぐみの雨で仲間をいやし、にじの架け橋で力を合わせる。お天気キャスターを極めた者だけがなれる。',
mods: { hp: 1.15, mp: 1.6, str: 0.85, def: 1.1, agi: 1.3, mag: 1.7, heal: 1.3 },
weapons: ['staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 1, mp: 0.5, agi: 0.5 },
learn: [[1, 'tt_rakurai'], [2, 'tt_megumi'], [3, 'tt_manatsu'], [4, 'tt_taifuu'], [5, 'tt_niji'], [7, 'tt_gouu'], [8, 'tt_sanrenpatsu'], [10, 'tenkou_tsukai_sig']],
},
};
