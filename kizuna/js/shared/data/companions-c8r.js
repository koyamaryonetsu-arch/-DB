











export const FRIENDS_C8R = {

toki_soul: {
rate: 1 / 10, mix: ['undead'], names: ['トキタマ', 'ムラビ', 'ユラリ', 'ポワ'],
growth: { hp: 0.9, mp: 1.2, str: 0.7, def: 0.85, agi: 1.25, mag: 1.4, heal: 0.7 },
learn: [[1, 'mera'], [4, 'm8n_ts_drain'], [9, 'piorimu'], [14, 'm8n_ts_flame'], [20, 'merazoma']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '時のはざまをただようたましい。仲間になると、なつかしい思い出の話を、ぽつりぽつりと聞かせてくれる。',
},

kage_scarab: {
rate: 1 / 11, mix: ['beast'], names: ['カゲスカ', 'スナムシ', 'コロコロ', 'トキカゲ'],
growth: { hp: 1.05, mp: 0.55, str: 1.25, def: 1.15, agi: 1.05, mag: 0.6, heal: 0.45 },
learn: [[1, 'm_bite'], [4, 'm8n_ks_bite'], [9, 'sukara'], [14, 'm8n_ks_sand'], [20, 'm8n_ks_rewind']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '時の砂をまとったスカラベのかげ。仲間になると、時の砂を丸めて、小さな玉を作るのが大好き。',
},

toki_moth: {
rate: 1 / 15, mix: ['plant'], names: ['トケイガ', 'モスモス', 'ハネチク', 'リンプン'],
growth: { hp: 0.95, mp: 1.1, str: 0.85, def: 0.85, agi: 1.35, mag: 1.3, heal: 0.6 },
learn: [[1, 'gira'], [4, 'm8n_tm_bite'], [9, 'baikiruto'], [14, 'm8n_tm_flutter'], [20, 'm8n_tm_powder']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '時計の模様のはねのガ。仲間になると、夜のランプの周りを、いつまでもくるくる回っている。',
},

chikutaku_wani: {
rate: 1 / 16, mix: ['slime'], names: ['チクタク', 'ワニオ', 'カチカチ', 'ガブ'],
growth: { hp: 1.2, mp: 0.4, str: 1.35, def: 1.2, agi: 0.85, mag: 0.4, heal: 0.5 },
learn: [[1, 'm_bite'], [4, 'm8n_cw_chomp'], [9, 'baikiruto'], [14, 'm8n_cw_tail'], [20, 'm8n_cw_tick']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: 'おなかで時計が鳴るワニ。仲間になると、朝になると、おなかの時計で、みんなを起こしてくれる。',
},

sand_knight: {
rate: 1 / 26, mix: ['material'], names: ['スナキシ', 'トケイモリ', 'サラサラ', 'アワセ'],
growth: { hp: 1.15, mp: 0.5, str: 1.3, def: 1.3, agi: 0.9, mag: 0.5, heal: 0.4 },
learn: [[1, 'm_tackle'], [4, 'm8n_sk_slash'], [9, 'sukara'], [14, 'm8n_sk_turn'], [20, 'm8n_sk_sand']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: 'helm' },
note: '砂時計の体の騎士。仲間になると、砂が落ちきるたびに、自分で体をひっくり返している。',
},
};


for (const sp of ['toki_soul', 'kage_scarab', 'toki_moth', 'chikutaku_wani']) FRIENDS_C8R[sp].noFamily = true;
