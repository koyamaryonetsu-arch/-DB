








export const FRIENDS_C13C = {
c13c_sheep: {
rate: 1 / 10, mix: ['plant'], names: ['モコリ', 'フワメ', 'ヒツジン', 'メェコ'],
growth: { hp: 1.25, mp: 0.5, str: 1.15, def: 1.2, agi: 0.85, mag: 0.5, heal: 0.5 },
learn: [[1, 'm_tackle'], [4, 'm13c_sh_ram'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm13c_sh_wool']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '高原ヒツジ。仲間になると、もこもこの毛で、寒い夜に温めてくれる。',
},
c13c_crow: {
rate: 1 / 14, mix: ['dragon'], names: ['カザミ', 'クロウ', 'カアスケ', 'ミナミ'],
growth: { hp: 1.0, mp: 0.5, str: 1.25, def: 0.9, agi: 1.4, mag: 0.5, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm13c_cr_peck'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13c_cr_caw']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'かざみガラス。仲間になると、風の向きを、くちばしで教えてくれる。',
},
c13c_mouse: {
rate: 1 / 14, mix: ['beast'], names: ['コナコ', 'チュウタ', 'ムギマル', 'パンチュ'],
growth: { hp: 0.95, mp: 1.15, str: 0.85, def: 0.9, agi: 1.15, mag: 1.3, heal: 0.8 },
learn: [[1, 'm_bite'], [4, 'm13c_ms_bite'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13c_ms_flour']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '粉ひきネズミ。仲間になると、ひきたての小麦粉で、小さなパンを焼いてくれる。',
},
c13c_imp: {
rate: 1 / 16, mix: ['spirit'], names: ['ツムジ', 'クルリ', 'ヒュウ', 'カゼノスケ'],
growth: { hp: 0.95, mp: 1.2, str: 0.8, def: 0.95, agi: 1.15, mag: 1.35, heal: 0.75 },
learn: [[1, 'm_tackle'], [4, 'm13c_im_spin'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13c_im_dust']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'つむじこぞう。仲間になると、あつい日に、そよ風をふかせてくれる。',
},
c13c_beetle: {
rate: 1 / 20, mix: ['material'], names: ['ギシギシ', 'ハグルマ', 'カブキチ', 'フウシャ'],
growth: { hp: 1.25, mp: 0.45, str: 1.3, def: 1.4, agi: 0.6, mag: 0.45, heal: 0.45 },
learn: [[1, 'm_tackle'], [4, 'm13c_bt_horn'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm13c_bt_turn']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '風車カブト。仲間になると、止まった水車も、角でぐるぐる回してくれる。',
},
c13c_whirl: {
rate: 1 / 24, mix: ['demon'], names: ['ゴウゴウ', 'アラシ', 'ツムジン', 'ビュウ'],
growth: { hp: 1.15, mp: 0.5, str: 1.3, def: 1.25, agi: 0.85, mag: 0.55, heal: 0.45 },
learn: [[1, 'm_tackle'], [4, 'm13c_wh_slam'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13c_wh_gust']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '暴れつむじ。仲間になると、洗濯物を、あっという間にかわかしてくれる。',
},
};


for (const sp of Object.keys(FRIENDS_C13C)) FRIENDS_C13C[sp].noFamily = true;
