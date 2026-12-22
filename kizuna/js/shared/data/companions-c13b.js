








export const FRIENDS_C13B = {
c13b_bat: {
rate: 1 / 10, mix: ['dragon'], names: ['ヨイヤ', 'コウモン', 'バットン', 'ヨミ'],
growth: { hp: 1.0, mp: 0.5, str: 1.25, def: 0.9, agi: 1.4, mag: 0.5, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm13b_bt_bite'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13b_bt_sonic']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'よいやみコウモリ。仲間になると、暗い道でも、かべにぶつからずに道案内してくれる。',
},
c13b_owl: {
rate: 1 / 14, mix: ['spirit'], names: ['ホーリィ', 'ヨフカ', 'ミミズク', 'ホッホ'],
growth: { hp: 1.0, mp: 1.15, str: 0.85, def: 0.95, agi: 1.1, mag: 1.3, heal: 0.8 },
learn: [[1, 'm_bite'], [4, 'm13b_ow_claw'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13b_ow_hoot']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'よふかしフクロウ。仲間になると、ねむれない夜に、低い声で、子守うたを歌ってくれる。',
},
c13b_candle: {
rate: 1 / 14, mix: ['material'], names: ['ロウソン', 'ユラビ', 'トモシ', 'チロリ'],
growth: { hp: 0.95, mp: 1.2, str: 0.8, def: 0.95, agi: 1.05, mag: 1.35, heal: 0.8 },
learn: [[1, 'm_tackle'], [4, 'm13b_cd_drip'], [9, 'hoimi'], [14, 'behoimi'], [20, 'm13b_cd_flame']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'きえかけろうそく。仲間になると、テントの中を、ほんのり明るくしてくれる。',
},
c13b_cat: {
rate: 1 / 16, mix: ['beast'], names: ['クロネ', 'ヤミー', 'ニャミ', 'カゲマル'],
growth: { hp: 1.05, mp: 0.5, str: 1.25, def: 0.95, agi: 1.35, mag: 0.5, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm13b_ct_scratch'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13b_ct_eyes']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '暗闇ネコ。仲間になると、夜の見張りを、金色の目で、ずっとしてくれる。',
},
c13b_armor: {
rate: 1 / 20, mix: ['demon'], names: ['サビゾウ', 'ギシギ', 'ヨロイン', 'カブトン'],
growth: { hp: 1.25, mp: 0.45, str: 1.3, def: 1.4, agi: 0.6, mag: 0.45, heal: 0.45 },
learn: [[1, 'm_tackle'], [4, 'm13b_ar_slash'], [9, 'sukara'], [14, 'baikiruto'], [20, 'm13b_ar_guard']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'さびたよろい。仲間になると、油をさしてあげたお礼に、重い荷物を運んでくれる。',
},
c13b_gargoyle: {
rate: 1 / 24, mix: ['dragon'], names: ['ガーゴ', 'イシバネ', 'ヤネミ', 'ゴイル'],
growth: { hp: 1.15, mp: 0.5, str: 1.3, def: 1.25, agi: 0.85, mag: 0.55, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm13b_gg_dive'], [9, 'baikiruto'], [14, 'sukara'], [20, 'm13b_gg_breath']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'ねむらずガーゴイル。仲間になると、朝が来たので、やっとぐっすりねむれるようになった。',
},
};


for (const sp of Object.keys(FRIENDS_C13B)) FRIENDS_C13B[sp].noFamily = true;
