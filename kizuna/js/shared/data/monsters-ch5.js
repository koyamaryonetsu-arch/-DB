














const BOSS_STATUS = { sleep: 0.1, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };

export const MONSTERS_CH5 = {


stone_gargoyle: {
name: '石のガーゴイル', lv: 40, hp: 560, mp: 30, str: 150, def: 150, agi: 52, mag: 60, exp: 480, gold: 210,
race: 'demon', size: 'm', flying: true, hit: 'slash',
resist: { blast: 1.3, bolt: 1.2, fire: 0.6, ice: 0.7, poison: 0, sleep: 0.3, confuse: 0.4, blind: 0.5 }, drops: { common: ['moonherb', 8], rare: ['seed_def', 120] },
actions: [{ w: 4, id: 'attack' }, { w: 3, id: 'm_garg_dive' }, { w: 1, id: 'm_stone_skin', cond: 'notRecent:m_stone_skin' }],
desc: '星の塔のかべに止まっている、石のガーゴイル。人が通ると動き出す。石の体になると守りがとてもかたくなるので、呪文で戦おう。爆発がよく効く。',
},

clockwork_guard: {
name: 'からくりの守り手', lv: 41, hp: 640, mp: 20, str: 152, def: 160, agi: 44, mag: 40, exp: 520, gold: 240,
race: 'material', size: 'm', hit: 'slash',
resist: { bolt: 1.4, blast: 1.2, ice: 0.8, poison: 0, sleep: 0, confuse: 0.3, blind: 0.5 }, drops: { common: ['magic_water', 14], rare: ['seed_str', 120] },
actions: [
{ w: 3, id: 'attack' }, { w: 3, id: 'm_gear_cutter' }, { w: 1, id: 'm_clock_stance', cond: 'notRecent:m_clock_stance' },
{ w: 1, id: 'm_clock_wind', cond: 'notRecent:m_clock_wind' },
],
desc: '昔の勇者の時代に作られた、塔を守るからくり。歯車の音を止めたら、反撃の構え。雷がよく効く。',
},

tower_wind: {
name: '塔のつむじ風', lv: 40, hp: 400, mp: 120, str: 110, def: 84, agi: 78, mag: 128, exp: 440, gold: 200,
race: 'spirit', size: 's', flying: true,
resist: { wind: 0.2, ice: 1.3, fire: 0.8, poison: 0, sleep: 0.4, confuse: 0.6 }, drops: { common: ['herb', 5], rare: ['seed_agi', 120] },
actions: [{ w: 3, id: 'm_tower_gust', cond: 'notRecent:m_tower_gust' }, { w: 3, id: 'm_wind_cut' }, { w: 2, id: 'attack' }, { w: 1, id: 'piorimu', cond: 'notRecent:piorimu' }],
desc: '星の塔の階段を、下から上へふきあがるつむじ風。風のやいばを飛ばしてくる。氷がよく効く。',
},



star_jelly: {
name: '星くらげ', lv: 42, hp: 480, mp: 160, str: 100, def: 96, agi: 60, mag: 140, exp: 520, gold: 230,
race: 'spirit', size: 'm', flying: true,
resist: { light: 0.5, bolt: 1.3, dark: 1.2, poison: 0.3, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 10], rare: ['seed_mag', 132] },
actions: [
{ w: 4, id: 'm_jelly_heal', cond: 'allyHurt' }, { w: 3, id: 'm_star_dust', cond: 'notRecent:m_star_dust' }, { w: 2, id: 'm_jelly_sting' }, { w: 2, id: 'attack' },
],
desc: '塔の上の星空をただよう、光るくらげ。星のしずくで、仲間のキズを回復する。先に倒そう。雷がよく効く。',
},

comet_bird: {
name: 'ほうき星の鳥', lv: 42, hp: 600, mp: 40, str: 160, def: 100, agi: 80, mag: 90, exp: 540, gold: 240,
race: 'beast', size: 'm', flying: true, hit: 'bite',
resist: { fire: 0.5, wind: 0.7, ice: 1.3, bolt: 1.2, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 8], rare: ['seed_agi', 132] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_comet_dive' }, { w: 2, id: 'm_double_peck' }, { w: 1, id: 'm_comet_tail', cond: 'notRecent:m_comet_tail' }],
desc: '星のしっぽを引いて夜空を飛ぶ鳥。もえながらつっこんでくる。氷がよく効き、炎は効きにくい。',
},

gazer_eye: {
name: '星見の目玉', lv: 43, hp: 520, mp: 140, str: 120, def: 104, agi: 64, mag: 136, exp: 560, gold: 260,
race: 'demon', size: 's', flying: true,
resist: { light: 0.5, dark: 1.3, blast: 1.2, poison: 0.4, sleep: 0.5, confuse: 0.5, blind: 0 }, drops: { common: ['star_shard', 24], rare: ['seed_mag', 144] },
actions: [{ w: 3, id: 'm_eye_beam' }, { w: 2, id: 'm_glare', cond: 'notRecent:m_glare' }, { w: 1, id: 'm_eye_seal', cond: 'notRecent:m_eye_seal' }, { w: 2, id: 'attack' }],
desc: '星の番人アルゴスの目からこぼれた、と言われる目玉の魔物。目から光線を出し、呪文を見破ってふうじる。闇がよく効く。',
},


argos: {
name: '星の番人アルゴス', lv: 44, hp: 11300, mp: 400, str: 200, def: 104, agi: 58, mag: 140, exp: 16000, gold: 6500,
race: 'material', size: 'xl', boss: true, turns: 2, speed: 0.68, hit: 'slash', drops: { boss: ['argos_pendant'] },
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, bolt: 1.3, dark: 1.15, light: 0.4, fire: 0.85 },



foresee: { two: 0.45, counter: 0.6, bounce: 0.45, cap: 0.18, daze: 10 },
actions: [
{ w: 2, id: 'attack' }, { w: 3, id: 'm_argos_gaze', cond: 'c5:gaze' },
{ w: 2, id: 'm_argos_starlight', cond: 'notRecent:m_argos_starlight' }, { w: 2, id: 'm_argos_gravity', cond: 'notRecent:m_argos_gravity' },
{ w: 2, id: 'm_argos_beam' }, { w: 2, id: 'm_argos_charge', cond: ['notRecent:m_argos_charge', 'notRecent:m_argos_judge'] },
],
phases: [
{ hpBelow: 0.45, msg: ['アルゴスの3つの目が、全て大きく開いた！', '（これからは、2人の行動を同時に読んでくる…！）'] },
{ hpBelow: 0.25, msg: ['アルゴスの体の星模様が、赤くかがやいた！', 'アルゴスの攻撃力が上がった！'], buff: { atk: 1.2 }, addActions: [{ w: 2, id: 'm_argos_meteor', cond: 'notRecent:m_argos_meteor' }] },
],
desc: '星の塔のてっぺんで「天のとばり」を守る、星の番人。3つの目で、次にだれが何をするかを見通す。目にじっと見られたら、読まれた種類（攻撃・呪文・回復・防御）とはちがう行動をしよう。目に星の光が集まったら「星のさばき」の前触れ。身を守ろう。雷がよく効き、光はほとんど効かない。',
},
};


export const CH5_MAT_DROPS = {
stone_gargoyle: ['iron_shard', 4],
clockwork_guard: ['iron_shard', 3],
tower_wind: ['wind_feather', 4],
star_jelly: ['magic_powder', 4],
comet_bird: ['wind_feather', 3],
gazer_eye: ['magic_powder', 5],
};
