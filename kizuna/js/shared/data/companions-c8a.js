











export const FRIENDS_C8A = {

palace_guard: {
rate: 1 / 10, mix: ['material'], names: ['ラズル', 'ターバン', 'ミカヅキ', 'エイスケ'],
growth: { hp: 1.05, mp: 0.55, str: 1.25, def: 1.05, agi: 0.95, mag: 0.55, heal: 0.5 },
learn: [[1, 'm_swing'], [4, 'm8n_pg_slash'], [9, 'sukara'], [14, 'm8n_pg_rush'], [20, 'm8n_pg_guard']],
gear: { weapons: ['sword'], armor: ['heavy', 'cloth'], shield: true, head: 'helm' },
note: '大臣に操られていた、王宮の衛兵。仲間になると、夜も目をこすりながら、みんなのねどこを見張ってくれる。',
},

sanbo: {
rate: 1 / 11, mix: ['slime'], names: ['サボン', 'トゲマル', 'つみつみ', 'ノッポ'],
growth: { hp: 1.15, mp: 0.55, str: 1.15, def: 1.05, agi: 0.6, mag: 0.75, heal: 0.6 },
learn: [[1, 'm_tackle'], [4, 'm8n_sb_needle'], [9, 'gira'], [14, 'm8n_sb_roll'], [20, 'm8n_sb_grow']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '丸いサボテンが積み重なった魔物。仲間になると、雨の日には、うれしくて1つずつのびる。',
},

cobrar: {
rate: 1 / 15, mix: ['beast'], names: ['コブスケ', 'ニョロ', 'ツボスケ', 'シャーリー'],
growth: { hp: 1.0, mp: 0.6, str: 1.2, def: 0.95, agi: 1.15, mag: 0.6, heal: 0.5 },
learn: [[1, 'm_bite'], [4, 'm8n_cb_bite'], [9, 'baikiruto'], [14, 'm8n_cb_jump'], [20, 'm8n_cb_glare']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: 'つぼの中から飛び出すへび。仲間になると、お気に入りのつぼの中で、丸くなってねむる。',
},

lamp_smoke: {
rate: 1 / 16, mix: ['undead'], names: ['モクモク', 'ケムリン', 'ムラサキ', 'ゆらり'],
growth: { hp: 0.9, mp: 1.2, str: 0.75, def: 0.85, agi: 1.15, mag: 1.4, heal: 0.75 },
learn: [[1, 'gira'], [4, 'm8n_ls_arm'], [9, 'manusa'], [14, 'm8n_ls_smoke'], [20, 'begirama']],
gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
note: '黒いランプからもれ出た、けむりの精。仲間になると、たき火のけむりと、なかよくおしゃべりしている。',
},

moon_scarab: {
rate: 1 / 26, mix: ['material'], names: ['ツキムシ', 'ギンカブ', 'スカラ', 'ふたつわれ'],
growth: { hp: 0.95, mp: 0.95, str: 1.1, def: 1.2, agi: 1.15, mag: 1.0, heal: 0.6 },
learn: [[1, 'm_bite'], [4, 'm8n_ms_beam'], [9, 'sukara'], [14, 'm8n_ms_split'], [20, 'm8n_ms_shine']],
gear: { weapons: [], armor: ['heavy'], shield: false, head: false },
note: '月の光で銀色にかがやくスカラベ。仲間になると、毎晩、2つにわれて、どちらが先に帰るか、きょうそうしている。',
},
};


for (const sp of ['palace_guard', 'sanbo', 'cobrar', 'lamp_smoke']) FRIENDS_C8A[sp].noFamily = true;
