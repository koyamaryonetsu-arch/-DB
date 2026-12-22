





















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C7_REEF = 'c7_reef';
export const C7_LIGHT = 'c7_light';
export const C7S_BOSSES = [C7_REEF, C7_LIGHT];

export const C7S_MINIONS = ['pukupuku', 'karon', 'jugemu', 'fish_pirate', 'pirate_parrot'];

export const MONSTERS_C7S = {


pukupuku: {
name: 'プクプク', lv: 72, hp: 1760, mp: 80, str: 272, def: 210, agi: 196, mag: 200, exp: 2280, gold: 900,
race: 'dragon', size: 's', flying: true, hit: 'bite', region: 6, art: 'tobiuo', artScale: 1.1, tint: { hueTo: 4, sat: 1.15, light: 1.0 },
resist: { bolt: 1.35, fire: 0.85, ice: 1.0, poison: 0.5, sleep: 0.6, confuse: 0.6 }, drops: { common: ['jou_herb', 10], rare: ['c7s_island_dagger', 80] },
actions: [{ w: 3, id: 'm7s_pk_jump' }, { w: 2, id: 'm7s_pk_splash', cond: 'notRecent:m7s_pk_splash' }, { w: 1, id: 'attack' }],
desc: '海からピョーンと飛び出す、赤くてまるい魚。むれで、次々に飛びかかってくる。雷がよく効く。',
},

karon: {
name: 'カロン', lv: 72, hp: 1820, mp: 80, str: 284, def: 236, agi: 140, mag: 180, exp: 2300, gold: 910,
race: 'undead', size: 'm', hit: 'slash', region: 6, art: 'skeleton', artScale: 1.05, tint: { hueTo: 40, sat: 0.3, light: 1.3 },
resist: { light: 1.4, dark: 0.3, fire: 1.1, poison: 0, sleep: 0.3, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7s_island_axe', 80] },
actions: [{ w: 3, id: 'm7s_kr_bone' }, { w: 1, id: 'm7s_kr_crumble', cond: 'notRecent:m7s_kr_crumble' }, { w: 2, id: 'attack' }],
desc: 'こうらをせおった、骨のカメ。骨をブーメランのように投げてくる。バラバラになっても、また組み上がる。光がよく効く。',
},

jugemu: {
name: 'ジュゲム', lv: 73, hp: 1700, mp: 180, str: 250, def: 200, agi: 210, mag: 290, exp: 2320, gold: 920,
race: 'spirit', size: 'm', flying: true, hit: 'bash', region: 6,
resist: { wind: 1.35, bolt: 0.8, fire: 1.0, ice: 1.0, poison: 0.3, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['c7s_island_staff', 80] },
actions: [{ w: 3, id: 'm7s_jg_spiny' }, { w: 2, id: 'm7s_jg_rain', cond: 'notRecent:m7s_jg_rain' }, { w: 1, id: 'm7s_jg_cloud', cond: 'notRecent:m7s_jg_cloud' }, { w: 1, id: 'attack' }],
desc: 'にこにこ顔の雲にのった、メガネのカメ。空の上から、トゲトゲのたまを落としてくる。風がよく効く。',
},



fish_pirate: {
name: '魚人の海賊', lv: 75, hp: 2060, mp: 120, str: 306, def: 240, agi: 150, mag: 200, exp: 2560, gold: 980,
race: 'dragon', size: 'm', hit: 'slash', region: 6,
resist: { bolt: 1.35, ice: 0.9, fire: 0.85, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7s_island_sword', 80] },
actions: [{ w: 3, id: 'm7s_fp_saber' }, { w: 2, id: 'm7s_fp_karate', cond: 'notRecent:m7s_fp_karate' }, { w: 1, id: 'm7s_fp_shout', cond: 'notRecent:m7s_fp_shout' }, { w: 1, id: 'attack' }],
desc: 'サメの顔の、魚人の海賊。サーベルと、水をはじく魚人のからてで戦う。雷がよく効く。',
},

pirate_parrot: {
name: '海賊オウム', lv: 76, hp: 1720, mp: 220, str: 262, def: 200, agi: 230, mag: 330, exp: 2700, gold: 1000,
race: 'demon', size: 's', flying: true, hit: 'claw', region: 6, art: 'storm_bird', artScale: 0.95, tint: { hueTo: 356, sat: 1.25, light: 1.05 },
resist: { light: 1.35, dark: 0.5, wind: 0.8, poison: 0.5, sleep: 0.5, confuse: 0.3 }, drops: { common: ['magic_water', 12], rare: ['c7s_island_fan', 80] },
actions: [{ w: 3, id: 'm7s_pp_peck' }, { w: 2, id: 'm7s_pp_mimic', cond: 'notRecent:m7s_pp_mimic' }, { w: 2, id: 'm7s_pp_curse', cond: 'notRecent:m7s_pp_curse' }, { w: 1, id: 'attack' }],
desc: '船長のかたにのる、赤いオウム。人の口まねをして、からかってくる。めったに姿を見せない。光がよく効く。',
},





[C7_REEF]: {
name: 'ジョリーホック号', lv: 74, hp: 66000, mp: 3000, str: 1380, def: 250, agi: 120, mag: 640, exp: 48000, gold: 14000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 0.8, hit: 'bash', artScale: 0.5, drops: { boss: ['c7r_anchor_charm'], bonus: ['limit_stone'], rare: ['c7r_anchor_axe', 1] },
resist: { ...BOSS_STATUS, fire: 1.2, bolt: 1.0, ice: 0.9, light: 1.0, dark: 0.9, wind: 1.1 },
c7s: { kind: 'tide', tide: { high: 4, low: 3, p2At: 0.5, p2High: 3, broadside: { mult: 1.2, ignoreDef: 0.3 }, aground: 1.5 } },
actions: [{ w: 3, id: 'm7r_cannon' }, { w: 2, id: 'm7r_crew', cond: 'notRecent:m7r_crew' }, { w: 1, id: 'm7r_barrel', cond: 'notRecent:m7r_barrel' }, { w: 1, id: 'm7r_anchor', cond: 'notRecent:m7r_anchor' }],
phases: [
{ hpBelow: 0.5, msg: ['手下たち「ホック船長に、しかられるぞ！」', '海賊たちが、大砲に、どんどん火薬をつめこんだ！', '（いっせいほうげきが、はやくなった…！）'], buff: { atk: 1.08 } },
{ hpBelow: 0.2, msg: ['ジョリーホック号のマストが、ミシミシと音を立てた…！', '守りが弱くなった！'], debuff: { def: 0.85 } },
],
desc: 'ホック船長の手下たちがのる、黒い海賊船。潮が満ちると大砲をうちまくり、潮が引くと、サンゴしょうにのり上げて動けなくなる。',
},





[C7_LIGHT]: {
name: 'ホック船長', lv: 76, hp: 86000, mp: 4000, str: 1650, def: 266, agi: 140, mag: 780, exp: 52000, gold: 15000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.1, hit: 'claw', artScale: 0.5, drops: { boss: ['c7l_hook_charm'], bonus: ['limit_stone'], rare: ['c7l_gold_hook', 1] },
resist: { ...BOSS_STATUS, light: 1.15, bolt: 1.1, dark: 0.75, ice: 0.95, fire: 0.95, wind: 1.0 },
c7s: { kind: 'captain', plank: { every: 3, p2At: 0.5, p2Every: 2, steps: 1, wave: { mult: 1.35, ignoreDef: 0.3 } } },
actions: [
{ w: 3, id: 'm7l_hook' }, { w: 2, id: 'm7l_saber', cond: 'notRecent:m7l_saber' }, { w: 2, id: 'm7l_cannon', cond: 'notRecent:m7l_cannon' },
{ w: 1, id: 'm7l_laugh', cond: 'notRecent:m7l_laugh' }, { w: 1, id: 'attack' },
],
phases: [
{ hpBelow: 0.5, msg: ['…チクタク…チクタク…', 'ホック船長「こ、この音は…！ワニのやつめ、ここまで来たのか！」', 'ホック船長は、あわててサーベルを振り回し始めた！', '（板渡りの号令が、はやくなった…！）'], buff: { atk: 1.1 }, addActions: [{ w: 2, id: 'm7l_frenzy', cond: 'notRecent:m7l_frenzy' }] },
{ hpBelow: 0.2, msg: ['灯台の下で、チクタクワニが、大きな口を開けて待っている…！', 'ホック船長の足が、ガクガクふるえている！守りが弱くなった！'], debuff: { def: 0.85 } },
],
desc: '千年前の海をあらす、海賊の船長。右手は金のかぎ。邪魔な者を「板渡り」で海へ落とし、大波を起こす。チクタクという時計の音が、大嫌い。',
},
};



export const C7S_MAT_DROPS = {
pukupuku: ['pretty_shell', 4],
karon: ['silver_shard', 4],
jugemu: ['cloud_cotton', 4],
fish_pirate: ['dragon_scale', 3],
pirate_parrot: ['cs_black_pearl', 3],
};
