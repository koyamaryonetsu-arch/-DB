








export const PHANTOM_JOBS_C = {

cosmic_okan: {
id: 'cosmic_okan', name: '宇宙一のおかん', kana: 'うちゅういちのおかん', short: '宇宙おかん', tier: 4, req: ['saikyo_okan', 'homeroom_3b'], family: 'tech', color: '#e8a020',
desc: '星の数ほど家族を見守ってきた、宇宙で一番のおかん。最強のおかんと3年B組の担任を極め、敵を弱くする技と回復をたくさん使った者だけがなれる。しかられた敵は反省して、しばらく動けない。ごはんと愛で家族みんなをいやす。',
mods: { hp: 1.75, mp: 1.55, str: 1.6, def: 1.6, agi: 1.3, mag: 1.45, heal: 1.8 },
weapons: ['staff', 'axe', 'fan', 'none'], shield: true, armor: ['cloth', 'robe'], helm: true,
perLv: { hp: 1.5, heal: 1.5, def: 0.5 },
learn: [[1, 'co_kora'], [2, 'co_gohan'], [3, 'co_hansei'], [5, 'co_slipper'], [6, 'co_bentou'], [7, 'co_ai'], [8, 'co_kaji'], [10, 'cosmic_okan_sig']],
},

chaos_creator: {
id: 'chaos_creator', name: '破壊と創造の神', kana: 'はかいとそうぞうのかみ', short: '破壊創造', tier: 4, req: ['hakaishin', 'creator'], family: 'phys', color: '#7a3ab8',
desc: 'こわすことと作ることを、両手で同時に操る神。破壊神とクリエイターを極め、1回で5000を越える大ダメージを何度も与えた者だけがなれる。敵をまっさらに消して、仲間の装備を新しく作り替える。',
mods: { hp: 1.9, mp: 1.45, str: 2.15, def: 1.6, agi: 1.7, mag: 1.6, heal: 1.0 },
weapons: ['none', 'claw', 'axe', 'staff'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
perLv: { hp: 2, str: 1.5, mag: 0.5 },
learn: [[1, 'cc_kesu'], [2, 'cc_tsukurikae'], [3, 'cc_kowashite'], [5, 'cc_mu'], [6, 'cc_sagyoudai'], [7, 'cc_dama'], [8, 'cc_rule'], [10, 'chaos_creator_sig']],
},

dream_stadium: {
id: 'dream_stadium', name: '夢のスタジアム鉄道', kana: 'ゆめのすたじあむてつどう', short: '夢スタ', tier: 4, req: ['keikyu_president', 'hall_of_fame'], family: 'phys', color: '#d83a2a',
desc: '線路の終点は、満員のスタジアム。京急の社長と野球界の殿堂入りを極め、電車の技と速球の技をたくさん使った者だけがなれる。観客が集まるほど技が強くなり、最後は観客電車が球場ごとつっこむ。戦いで手に入るお金も増える。',
mods: { hp: 1.9, mp: 1.5, str: 2.05, def: 1.75, agi: 1.75, mag: 1.0, heal: 1.2 },
weapons: ['bat', 'fan', 'staff', 'spear', 'sword', 'none'], shield: true, armor: ['cloth', 'gi', 'heavy'], helm: true,
perLv: { hp: 1, str: 1.5, agi: 0.5 },
passive: { gold: 1.3 },
learn: [[1, 'ds_manin'], [2, 'ds_seien'], [3, 'ds_kaisoku'], [5, 'ds_wave'], [6, 'ds_chokutsu'], [7, 'ds_makyu'], [8, 'ds_lucky7'], [10, 'dream_stadium_sig']],
},

weather_god: {
id: 'weather_god', name: '天候の神', kana: 'てんこうのかみ', short: '天候神', tier: 4, req: ['tenkou_tsukai', 'summoner'], family: 'magic', color: '#3aa0e8',
desc: '晴れも雨も雷も、思いのままに操る空の神。天候を操る者と天地雷鳴士を極め、晴れ・雨・雷の技をたくさん使った者だけがなれる。天気を変えると、味方の得意な力が強くなり、敵の力は弱くなる。',
mods: { hp: 1.6, mp: 1.8, str: 1.15, def: 1.45, agi: 1.6, mag: 1.95, heal: 1.45 },
weapons: ['staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
perLv: { mag: 1.5, mp: 1, agi: 0.5 },
learn: [[1, 'wg_hare'], [2, 'wg_ame'], [3, 'wg_kaminari'], [5, 'wg_manatsu'], [6, 'wg_gouu'], [7, 'wg_raitei'], [8, 'wg_niji'], [10, 'weather_god_sig']],
},
};


export const PHANTOM_HINTS_C = {
cosmic_okan: '最強のおかんと3年B組の担任を極め、しかって、いやしつづけた者は、宇宙で一番のおかんになれるらしい…',
chaos_creator: '破壊神とクリエイターを極め、とてつもない一撃を何度も出した者は、こわして作る神になれるらしい…',
dream_stadium: '京急の社長と野球界の殿堂入りを極め、電車と速球をたくさん使った者は、夢のスタジアムへの線路をひけるらしい…',
weather_god: '天候を操る者と天地雷鳴士を極め、晴れも雨も雷もよび続けた者は、空の神になれるらしい…',
};
