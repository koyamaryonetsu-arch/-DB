

















const BOSS_STATUS = { sleep: 0.1, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };

export const GAIA = 'gaia_eater';
export const GAIA_BODY = 'gaia_body';
export const GAIA_TAIL = 'gaia_tail';

export const MONSTERS_KUMOI = {


cloud_sheep: {
name: '雲ひつじ', lv: 43, hp: 620, mp: 60, str: 152, def: 132, agi: 50, mag: 96, exp: 560, gold: 240,
race: 'beast', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { wind: 1.35, bolt: 1.15, ice: 0.7, poison: 0.5, sleep: 0.2, confuse: 0.6 }, drops: { common: ['moonherb', 8], rare: ['seed_hp', 120] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_wool_tackle' }, { w: 2, id: 'm_sleep_cloud', cond: 'notRecent:m_sleep_cloud' }, { w: 1, id: 'm_wool_puff', cond: 'notRecent:m_wool_puff' }],
desc: '雲の毛がもこもこの、空の島のひつじ。ねむり雲で旅人をねむらせる。風がよく効き、吹き飛ばされやすい。',
},

sky_ray: {
name: '空とびエイ', lv: 44, hp: 660, mp: 80, str: 168, def: 112, agi: 82, mag: 112, exp: 600, gold: 260,
race: 'beast', size: 'm', flying: true, hit: 'slash', region: 6,
resist: { bolt: 0.5, ice: 1.3, wind: 0.8, poison: 0.6, sleep: 0.4, confuse: 0.5 }, drops: { common: ['herb', 5], rare: ['seed_agi', 132] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_ray_glide' }, { w: 2, id: 'm_ray_sting' }, { w: 1, id: 'm_ray_wave', cond: 'notRecent:m_ray_wave' }],
desc: '雲の海を、鳥のようにすいすいおよぐ大きなエイ。しっぽの雷でしびれさせる。氷がよく効き、雷は効きにくい。',
},

thunder_puff: {
name: 'かみなりぐも', lv: 44, hp: 480, mp: 160, str: 104, def: 92, agi: 72, mag: 152, exp: 580, gold: 260,
race: 'spirit', size: 's', flying: true, region: 6,
resist: { bolt: 0, wind: 1.4, ice: 1.1, fire: 0.8, poison: 0, sleep: 0.4, confuse: 0.6 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 132] },
actions: [{ w: 3, id: 'm_puff_bolt' }, { w: 2, id: 'm_puff_rain', cond: 'notRecent:m_puff_rain' }, { w: 1, id: 'm_puff_charge', cond: 'notRecent:m_puff_charge' }, { w: 1, id: 'attack' }],
desc: 'ゴロゴロと鳴る、小さな雷雲。稲妻を落としてくる。風がよく効き、雷はまったく効かない。',
},

sky_serpent: {
name: '雲海蛇', lv: 45, hp: 780, mp: 90, str: 178, def: 122, agi: 72, mag: 122, exp: 640, gold: 300,
race: 'dragon', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { wind: 0.5, ice: 1.3, blast: 1.1, poison: 0.5, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 12], rare: ['seed_str', 132] },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_serpent_bind' }, { w: 2, id: 'm_serpent_breath', cond: 'notRecent:m_serpent_breath' }, { w: 2, id: 'm_bite' }],
desc: '雲の海の中を長い体で泳ぐへび。体でしめつけて、動きをおそくする。氷がよく効く。',
},



stone_keeper: {
name: '石の守り手', lv: 44, hp: 820, mp: 20, str: 172, def: 180, agi: 36, mag: 40, exp: 660, gold: 280,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { blast: 1.3, bolt: 0.85, ice: 0.8, fire: 0.7, poison: 0, sleep: 0, confuse: 0.2, blind: 0.5 }, drops: { common: ['moonherb', 8], rare: ['seed_def', 120] },
actions: [{ w: 4, id: 'attack' }, { w: 2, id: 'm_keeper_stomp', cond: 'notRecent:m_keeper_stomp' }, { w: 1, id: 'm_keeper_wall', cond: 'notRecent:m_keeper_wall' }],
desc: 'しずみゆく島の古い神殿を、ずっと守ってきた石の像。足踏みで島ごとゆらす。とてもかたいが、爆発がよく効く。',
},

rock_mole: {
name: '岩もぐら', lv: 43, hp: 580, mp: 30, str: 158, def: 140, agi: 66, mag: 60, exp: 560, gold: 250,
race: 'beast', size: 's', hit: 'slash', region: 6,
resist: { ice: 1.3, bolt: 1.2, blast: 0.8, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['herb', 5], rare: ['seed_str', 120] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_mole_drill' }, { w: 2, id: 'm_mole_dirt', cond: 'notRecent:m_mole_dirt' }],
desc: '大きなツメで岩をほってすすむもぐら。土をかけて目をくらませる。氷がよく効く。',
},



gaia_larva: {
name: 'つちくいムカデ', lv: 45, hp: 660, mp: 30, str: 172, def: 132, agi: 78, mag: 60, exp: 640, gold: 280,
race: 'beast', size: 'm', hit: 'bite', region: 6,
resist: { fire: 1.3, ice: 1.1, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['antidote', 6], rare: ['seed_hp', 132] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_larva_fang' }, { w: 1, id: 'm_larva_curl', cond: 'notRecent:m_larva_curl' }],
desc: '島の土を食べて大きくなる、ムカデの子ども。毒のキバでかみつく。炎がよく効く。',
},

haniwa_soldier: {
name: 'はにわ兵', lv: 45, hp: 720, mp: 80, str: 166, def: 150, agi: 50, mag: 124, exp: 660, gold: 290,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { ice: 1.3, blast: 1.2, fire: 0.6, poison: 0, sleep: 0, confuse: 0.3 }, drops: { common: ['jou_herb', 12], rare: ['seed_def', 132] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_haniwa_spear' }, { w: 1, id: 'm_haniwa_song', cond: 'notRecent:m_haniwa_song' }],
desc: '古い神殿を守る、土の人形の兵。不思議な歌を聞くと、頭がぼーっとする。氷がよく効く。',
},



cloud_wraith: {
name: '雲間の幽霊', lv: 46, hp: 880, mp: 180, str: 160, def: 116, agi: 84, mag: 176, exp: 1000, gold: 420,
race: 'undead', size: 'm', flying: true, region: 6,
resist: { light: 1.4, dark: 0.3, ice: 0.6, poison: 0, sleep: 0, confuse: 0.5 }, drops: { common: ['magic_water', 10], rare: ['seed_mag', 120] },
actions: [{ w: 3, id: 'm_wraith_chill' }, { w: 2, id: 'm_wraith_mist', cond: 'notRecent:m_wraith_mist' }, { w: 1, id: 'mahoton', cond: 'notRecent:mahoton' }, { w: 2, id: 'attack' }],
desc: '神殿にしずみこんだ雲の中を、ふわふわただようゆうれい。きりで目をくらませ、冷たい手でふれてくる。光がよく効く。',
},

cloud_wyvern: {
name: '雷雲ワイバーン', lv: 47, hp: 1080, mp: 100, str: 216, def: 142, agi: 86, mag: 142, exp: 1100, gold: 460,
race: 'dragon', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { bolt: 0.3, wind: 0.6, ice: 1.3, poison: 0.5, sleep: 0.3, confuse: 0.4 }, drops: { common: ['jou_herb', 8], rare: ['seed_str', 108] },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_wyvern_dive' }, { w: 2, id: 'm_wyvern_thunder', cond: 'notRecent:m_wyvern_thunder' }, { w: 2, id: 'm_wyvern_tail' }],
desc: '雷雲の中を飛ぶ、翼の竜。いかずちのいきをはく。雲の中でしか会えない、強い竜。氷がよく効く。',
},


gaia_eater: {
name: 'ガイアイーター', lv: 46, hp: 10600, mp: 300, str: 420, def: 140, agi: 64, mag: 140, exp: 9000, gold: 3600,
race: 'beast', size: 'xl', boss: true, turns: 2, speed: 0.62, hit: 'bite', drops: { boss: ['gaia_fang_charm'] },
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, ice: 1.3, fire: 0.85, poison: 0 },

minionsFall: [GAIA_BODY, GAIA_TAIL], fallMsg: '残りの体も、ばらばらにくずれおちた！',

gaia: { part: 'head', guard: 0.8 },
actions: [
{ w: 3, id: 'attack' }, { w: 3, id: 'm_gaia_bite' }, { w: 3, id: 'm_gaia_dust', cond: 'notRecent:m_gaia_dust' },
{ w: 2, id: 'm_gaia_maw', cond: ['notRecent:m_gaia_maw', 'notRecent:m_gaia_devour'] },
],
phases: [
{ hpBelow: 0.4, msg: ['ガイアイーターの頭が、大きくあばれ始めた！', 'ガイアイーターの頭の攻撃力が上がった！'], buff: { atk: 1.2 } },
],
desc: 'しずみゆく島の土を食べて、島をむしばむ大ムカデ。体は、頭・体・しっぽに分かれて動く。しっぽは体に土を運び、かたい体は頭を守っている。前触れのあとの大技は、身を守ろう。',
},
};


export const GAIA_PARTS = {

[GAIA_BODY]: {
name: 'ガイアイーターの体', lv: 46, hp: 7400, mp: 200, str: 350, def: 200, agi: 40, mag: 120, exp: 6000, gold: 2400,
race: 'beast', size: 'xl', boss: true, turns: 1, speed: 0.66, hit: 'slash', part: GAIA, noBefriend: true,
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, blast: 1.3, bolt: 1.1, fire: 0.85, ice: 0.9, poison: 0 },
gaia: { part: 'body', shell: 0.6 },
actions: [
{ w: 3, id: 'attack' }, { w: 2, id: 'm_gaia_coil' }, { w: 2, id: 'm_gaia_eat', cond: ['c5:gaiaHurt', 'notRecent:m_gaia_eat'] },
{ w: 2, id: 'm_gaia_rumble', cond: ['notRecent:m_gaia_rumble', 'notRecent:m_gaia_quake'] },
],
desc: 'ガイアイーターの、かたいこうらの体。生きている間は、頭を守っている。',
},

[GAIA_TAIL]: {
name: 'ガイアイーターのしっぽ', lv: 46, hp: 4650, mp: 200, str: 330, def: 120, agi: 78, mag: 120, exp: 4000, gold: 1500,
race: 'beast', size: 'xl', boss: true, turns: 1, speed: 0.82, hit: 'slash', part: GAIA, noBefriend: true,
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, fire: 1.3, ice: 0.9, poison: 0 },
gaia: { part: 'tail', feed: 0.05 },
actions: [
{ w: 2, id: 'attack' }, { w: 3, id: 'm_gaia_sting' }, { w: 3, id: 'm_gaia_feed', cond: ['c5:gaiaFeed', 'notRecent:m_gaia_feed'] },
{ w: 2, id: 'm_gaia_needle_charge', cond: ['notRecent:m_gaia_needle_charge', 'notRecent:m_gaia_needles'] },
],
desc: 'ガイアイーターの、毒ばりのあるしっぽ。島の土をかき集めて、体に運んでいる。',
},
};


export function addGaiaParts(table) {
for (const [id, m] of Object.entries(GAIA_PARTS)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: m, enumerable: false, configurable: true, writable: true });
}
}


export const KUMOI_MAT_DROPS = {
cloud_sheep: ['cloud_cotton', 3],
sky_ray: ['cloud_cotton', 5],
thunder_puff: ['cloud_cotton', 4],
sky_serpent: ['dragon_scale', 6],
stone_keeper: ['land_shard', 4],
rock_mole: ['land_shard', 3],
gaia_larva: ['land_shard', 4],
haniwa_soldier: ['land_shard', 3],
cloud_wraith: ['cloud_cotton', 3],
cloud_wyvern: ['dragon_scale', 4],
};
