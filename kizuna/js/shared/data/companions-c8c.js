











export const FRIENDS_C8C = {

mera_bubble: {
rate: 1 / 10, mix: ['slime'], names: ['メラッチ', 'ポッポ', 'ひのたま', 'ピョン'],
growth: { hp: 0.9, mp: 1.15, str: 0.75, def: 0.85, agi: 1.3, mag: 1.35, heal: 0.6 },
learn: [[1, 'mera'], [4, 'm8n_mb_hop'], [9, 'piorimu'], [14, 'm8n_mb_magma'], [20, 'merazoma']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'マグマからはねる火の玉。仲間になると、寒い日は、そばにいるだけで、ぽかぽか温かい。',
},

tonkachi_bro: {
rate: 1 / 11, mix: ['beast'], names: ['トンカ', 'ブロッチ', 'カナヅチ', 'ハンマ'],
growth: { hp: 1.05, mp: 0.5, str: 1.3, def: 1.05, agi: 1.1, mag: 0.5, heal: 0.45 },
learn: [[1, 'm_tackle'], [4, 'm8n_tb_jump'], [9, 'baikiruto'], [14, 'm8n_tb_throw'], [20, 'm8n_tb_rain']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: 'hat' },
note: 'トンカチを投げるカメの兄弟。仲間になると、こわれた物を、トンカチでトントンとなおしてくれる。',
},

buriki_koopa: {
rate: 1 / 15, mix: ['material'], names: ['ブリキ', 'カタカタ', 'ゼンマイ', 'ガブ'],
growth: { hp: 1.05, mp: 0.45, str: 1.25, def: 1.25, agi: 0.95, mag: 0.45, heal: 0.5 },
learn: [[1, 'm_bite'], [4, 'm8n_bk_bite'], [9, 'sukara'], [14, 'm8n_bk_dash'], [20, 'm8n_bk_wind']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: 'ゼンマイで走る大魔王のおもちゃ。仲間になると、朝になると、だれかにゼンマイをまいてもらうのを、じっと待っている。',
},

dosshiin: {
rate: 1 / 16, mix: ['demon'], names: ['ドッシ', 'ゴロタ', 'イシオ', 'ズシン'],
growth: { hp: 1.2, mp: 0.4, str: 1.25, def: 1.45, agi: 0.55, mag: 0.4, heal: 0.6 },
learn: [[1, 'm_tackle'], [4, 'm8n_ds_drop'], [9, 'sukara'], [14, 'm8n_ds_quake'], [20, 'kabau']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: 'おこった顔の石の塊。仲間になると、本当は優しくて、笑うと、ちょっとだけ顔がゆるむ。',
},

dodeka_killer: {
rate: 1 / 26, mix: ['dragon'], names: ['ドデカ', 'マグナ', 'クロダマ', 'ドーン'],
growth: { hp: 1.1, mp: 0.4, str: 1.35, def: 1.2, agi: 1.1, mag: 0.4, heal: 0.4 },
learn: [[1, 'm_tackle'], [4, 'm8n_dk_rush'], [9, 'baikiruto'], [14, 'm8n_dk_aim'], [20, 'm8n_dk_boom']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: 'とても大きな黒いたま。仲間になると、真っ直ぐしか進めないので、だれかが向きを変えてあげないといけない。',
},
};


for (const sp of ['mera_bubble', 'tonkachi_bro', 'buriki_koopa', 'dosshiin']) FRIENDS_C8C[sp].noFamily = true;
