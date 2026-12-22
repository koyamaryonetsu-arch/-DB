








export const FRIENDS_C13D = {
c13d_gull: {
rate: 1 / 10, mix: ['dragon'], names: ['ミャオ', 'カモメン', 'ウミネ', 'シマカゼ'],
growth: { hp: 1.0, mp: 0.5, str: 1.25, def: 0.9, agi: 1.4, mag: 0.5, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm13q_gl_dive'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13q_gl_call']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'みずうみカモメ。仲間になると、湖の向こうの島まで、手紙を運んでくれる。',
},
c13d_jelly: {
rate: 1 / 14, mix: ['spirit'], names: ['シズクン', 'プルミ', 'ミナミナ', 'キララ'],
growth: { hp: 0.95, mp: 1.2, str: 0.8, def: 0.95, agi: 1.15, mag: 1.35, heal: 0.75 },
learn: [[1, 'm_tackle'], [4, 'm13q_jl_sting'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13q_jl_glow']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'しずくぷるりん。仲間になると、暗い夜道を、ほんのり照らしてくれる。',
},
c13d_serpent: {
rate: 1 / 20, mix: ['beast'], names: ['ヌシマル', 'ウネリ', 'ミズチ', 'ナガオ'],
growth: { hp: 1.3, mp: 0.45, str: 1.3, def: 1.3, agi: 0.65, mag: 0.5, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm13q_sp_coil'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm13q_sp_wave']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'ぬしヘビ。仲間になると、湖の底の、きれいな石を拾ってきてくれる。',
},
c13d_wisp: {
rate: 1 / 16, mix: ['undead'], names: ['トモシビ', 'ヤクソク', 'ポッカ', 'ヒカリン'],
growth: { hp: 0.95, mp: 1.15, str: 0.85, def: 0.9, agi: 1.15, mag: 1.3, heal: 0.8 },
learn: [[1, 'm_tackle'], [4, 'm13q_wp_flame'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13q_wp_flash']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '約束ランプ。仲間になると、だれかとした約束を、忘れないように、そっと光ってくれる。',
},
c13d_gargoyle: {
rate: 1 / 20, mix: ['material'], names: ['ヨツカド', 'イシマル', 'ガーゴ', 'モリバン'],
growth: { hp: 1.25, mp: 0.45, str: 1.3, def: 1.4, agi: 0.6, mag: 0.45, heal: 0.45 },
learn: [[1, 'm_tackle'], [4, 'm13q_gg_claw'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm13q_gg_stone']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '四つ角ガーゴイル。仲間になると、夜の間、家の屋根で見張りをしてくれる。',
},
c13d_knight: {
rate: 1 / 24, mix: ['demon'], names: ['ミハリ', 'ギギン', 'カラクリオ', 'ヨンショク'],
growth: { hp: 1.15, mp: 0.5, str: 1.3, def: 1.25, agi: 0.85, mag: 0.55, heal: 0.45 },
learn: [[1, 'm_tackle'], [4, 'm13q_kn_slash'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13q_kn_rally']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '塔の見張り騎士。仲間になると、ぜんまいを巻くたびに、昔の王様の話をしてくれる。',
},
};


for (const sp of Object.keys(FRIENDS_C13D)) FRIENDS_C13D[sp].noFamily = true;
