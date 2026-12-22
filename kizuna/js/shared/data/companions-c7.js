










export const FRIENDS_C7 = {

nokonoko: {
rate: 1 / 10, mix: ['material'], names: ['ノコタ', 'コウラ', 'ミドリン', 'のそのそ'],
growth: { hp: 1.1, mp: 0.5, str: 1.05, def: 1.4, agi: 0.85, mag: 0.5, heal: 0.6 },
learn: [[1, 'm_tackle'], [4, 'm7_nk_shell'], [9, 'sukara'], [14, 'm7_nk_hide'], [20, 'kabau']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: '緑のこうらのカメ。仲間になると、さんぽの時、いつもこうらをぴかぴかにみがいてくる。',
},

crow_messenger: {
rate: 1 / 10, mix: ['beast'], names: ['クロウ', 'カァスケ', 'ハネミ', 'くろまめ'],
growth: { hp: 0.85, mp: 1.1, str: 0.95, def: 0.8, agi: 1.35, mag: 1.15, heal: 0.6 },
learn: [[1, 'mera'], [4, 'm7_cw_peck'], [9, 'm7_cw_hex'], [14, 'medapani'], [20, 'm7_cw_caw']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '魔女の知らせを運んでいた、黒いカラス。仲間になると、家族への手紙を、だれより早くとどけてくれる。',
},

pakkun: {
rate: 1 / 11, mix: ['dragon'], names: ['パックン', 'パクパク', 'ハナクチ', 'もぐもぐ'],
growth: { hp: 1.1, mp: 0.7, str: 1.2, def: 1.0, agi: 0.7, mag: 0.8, heal: 0.5 },
learn: [[1, 'mera'], [4, 'm7_pk_bite'], [9, 'm7_pk_fire'], [14, 'merami'], [20, 'baikiruto']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: 'hat' },
note: '大きな口の花。仲間になると、ごはんの時間になると、一番に口をパクパクさせる。',
},

card_soldier: {
rate: 1 / 11, mix: ['demon'], names: ['ハート', 'スペード', 'ジャック', 'トランプン'],
growth: { hp: 1.0, mp: 0.5, str: 1.2, def: 1.15, agi: 1.0, mag: 0.5, heal: 0.6 },
learn: [[1, 'm_swing'], [4, 'm7_cs_spear'], [9, 'sukara'], [14, 'm7_cs_march'], [20, 'kabau']],
gear: { weapons: ['spear'], armor: ['heavy'], shield: true, head: 'helm' },
note: 'トランプの体の兵。仲間になると、並ぶ時はいつも、真っ直ぐ一列に並びたがる。',
},

uzu_eel: {
rate: 1 / 11, mix: ['slime'], names: ['ウツボン', 'ニョロ', 'キイロメ', 'うずまる'],
growth: { hp: 1.15, mp: 0.6, str: 1.25, def: 0.95, agi: 0.95, mag: 0.6, heal: 0.5 },
learn: [[1, 'm_tackle'], [4, 'm7_ue_bite'], [9, 'baikiruto'], [14, 'm7_ue_swirl'], [20, 'sukara']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: '水路にすむ大きなウツボ。仲間になると、おふろに入ると、なかなか出てこない。',
},

march_broom: {
rate: 1 / 15, mix: ['material'], names: ['ザッザ', 'ホウキン', 'バケツ', 'おそうじ'],
growth: { hp: 0.95, mp: 1.05, str: 0.95, def: 0.9, agi: 1.15, mag: 1.15, heal: 0.75 },
learn: [[1, 'hoimi'], [4, 'm7_mb_bucket'], [9, 'm7_mb_sweep'], [14, 'behoimi'], [20, 'piorimu']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '魔法で動き出した水くみのほうき。仲間になると、だれもたのんでいないのに、町じゅうを掃除してしまう。',
},

gesso: {
rate: 1 / 15, mix: ['spirit'], names: ['ゲソゲソ', 'イカリン', 'しろまる', 'ふわイカ'],
growth: { hp: 0.9, mp: 1.05, str: 0.95, def: 0.85, agi: 1.3, mag: 1.15, heal: 0.6 },
learn: [[1, 'hyado'], [4, 'm7_gs_dash'], [9, 'm7_gs_ink'], [14, 'hyadaruko'], [20, 'piorimu']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: 'hat' },
note: '水の中をふわふわおよぐ白いイカ。仲間になると、びっくりした時に、すみをはいてしまう。',
},

teresa: {
rate: 1 / 16, mix: ['spirit'], names: ['テレテレ', 'ブーブー', 'しろぼう', 'はずかし'],
growth: { hp: 0.9, mp: 1.1, str: 1.0, def: 0.85, agi: 1.2, mag: 1.2, heal: 0.6 },
learn: [[1, 'mera'], [4, 'm7_tr_boo'], [9, 'm7_tr_tongue'], [14, 'm7_tr_shy'], [20, 'medapani']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '丸い白いおばけ。仲間になると、写真をとろうとすると、いつも顔を隠してしまう。',
},

water_youma: {
rate: 1 / 22, mix: ['demon'], names: ['ミズハ', 'アクア', 'しずく', 'ナミヨ'],
growth: { hp: 0.95, mp: 1.25, str: 0.8, def: 0.9, agi: 1.1, mag: 1.35, heal: 0.75 },
learn: [[1, 'hyado'], [4, 'm7_wy_lash'], [9, 'm7_wy_mist'], [14, 'hyadaruko'], [20, 'm7_wy_drain']],
gear: { weapons: [], armor: ['cloth', 'robe'], shield: false, head: false },
note: '神殿の水にひそんでいた、ようま。仲間になると、のどがかわいた人に、そっと水をくれる。',
},

curse_lump: {
rate: 1 / 26, mix: ['demon'], names: ['ノロイ', 'モヤモヤ', 'ドンヨリ', 'たくさんめ'],
growth: { hp: 1.05, mp: 1.1, str: 1.1, def: 0.95, agi: 0.9, mag: 1.25, heal: 0.5 },
learn: [[1, 'mera'], [4, 'm7_cl_hands'], [9, 'm7_cl_eye'], [14, 'hyadaruko'], [20, 'm7_cl_storm']],
gear: { weapons: [], armor: ['cloth', 'robe'], shield: false, head: false },
note: 'いやな思いが固まった、呪いの塊。仲間になると、みんなのいやな気持ちを、吸い取って小さくなる。',
},
};


for (const sp of ['nokonoko', 'crow_messenger', 'pakkun', 'card_soldier', 'uzu_eel', 'march_broom', 'gesso', 'teresa']) FRIENDS_C7[sp].noFamily = true;







export const KARIM_GUEST = {
id: 'guest_karim', name: 'カリム', job: 'guardian', tactics: 'balanced', minLevel: 68,
look: { body: 0, hair: 0, hairColor: 0, skin: 1, color: 2, style: 'short', hcol: 'black', tone: 'tan', face: 'brave' },
skills: ['kr7_shield'],
gear: { weapon: 'c7_kingdom_spear', armor: 'c7_kingdom_mail', shield: 'c7_kingdom_shield', head: 'c7_kingdom_helm' },
};




export const KARIM_SUPPORT = {
...KARIM_GUEST, id: 'npc_karim', minLevel: 70, unlock: 'c7_karim',
desc: '千年前の緑の王国の、若い騎士。真面目で、王家のたてで、みんなを守ってくれる。',
};
