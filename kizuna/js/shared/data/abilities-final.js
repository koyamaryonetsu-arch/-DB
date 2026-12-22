



export const FINAL_ABILITIES = {

m_n2_blade: {
name: '夜の紋章のつるぎ', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.45, ignoreDef: 0.1 }, cast: '{a}の紋章から、夜の色のつるぎが伸びた！', anim: 'n2_blade',
desc: '紋章からのびる夜の色のつるぎで、1人に切りかかる。',
},


m_sl_claw: {
name: '闇のつめ', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.4 }, cast: '{a}の大きな闇のつめが、{t}にふり下ろされた！', anim: 'sl_claw',
desc: '大きな闇のつめで、1人を引きさく。',
},
m_sl_wave: {
name: 'さびしさの波', kind: 'monster', mp: 10, target: 'enemies',
effect: { type: 'magic', element: 'dark', base: [128, 150], thr: 99 }, cast: '{a}の体から、冷たいさびしさの波が、あふれ出した…！', anim: 'sl_wave',
desc: 'さびしさの波で、敵みんなに闇のダメージ。',
},

m_sl_alone: {
name: 'ひとりにする', kind: 'monster', mp: 6, target: 'enemy',
effect: { type: 'slAlone', mult: 0.6 }, cast: '{a}が、ゆっくりと指をさした…', anim: 'sl_alone',
desc: '1人を闇に閉じ込めて、一人にする。一人の人は動けず、仲間の回復も補助も届かない。仲間が「呼びかける」ともどる。',
},

m_sl_maw: {
name: '闇の口', kind: 'monster', mp: 6, target: 'enemy',
effect: { type: 'slMaw', mult: 1.6 }, cast: '{a}の胸の、大きな闇の口が開いた…！', anim: 'sl_maw',
desc: '大きな闇の口で、1人にかみつく。強くなっていた力を食べてしまう。',
},

m_sl_eat_watch: {
name: 'きずなを食べる前触れ', kind: 'monster', target: 'self',
effect: { type: 'telegraph', next: 'm_sl_eat', windup: -20 }, cast: '{a}が、みんなのきずなを、じっと見つめている…！', anim: 'sl_eat_watch',
desc: '次の番に「きずなを食べる」。身を守るとダメージが半分になり、強くなる力も食べられない。合体技の仲間のだれかが身を守れば、予約も守れる。',
},
m_sl_eat: {
name: 'きずなを食べる', kind: 'monster', target: 'enemies',
effect: { type: 'slEat' }, cast: '{a}は、大きな口を開けて、みんなのきずなを食べようとした！', anim: 'sl_eat',
desc: '敵みんなに大きなダメージ。合体技の予約と、強くなっていた力を食べて、自分のHPを回復する。身を守った人は食べられない。',
},

m_sl_night_watch: {
name: '終わらない夜の前触れ', kind: 'monster', target: 'self',
effect: { type: 'telegraph', next: 'm_sl_night', windup: -20 }, cast: '{a}の周りの星が、一つ、またひとつと消えていく…！', anim: 'sl_night_watch',
desc: '次の番に「終わらない夜」。身を守るとダメージが半分になる。',
},
m_sl_night: {
name: '終わらない夜', kind: 'monster', target: 'enemies',
effect: { type: 'slNight' }, cast: '{a}の、終わらない夜！\n星のない空が、みんなを飲み込む！', anim: 'sl_night',
desc: '星のない夜で、敵みんなに大きな闇のダメージ。身を守ると半分になる。',
},



nc_dawn_blade: {
name: '夜明けのつるぎ', kana: 'よあけのつるぎ', kind: 'skill', mp: 8, target: 'enemy',
effect: { type: 'phys', mult: 1.75, element: 'light' }, cast: '{a}の紋章から、夜明けの色のつるぎが伸びた！', anim: 'nc_dawn_blade', sword: true,
desc: '紋章からのびる夜明けの色のつるぎで、敵1体に光の大ダメージ。',
},
nc_star_storm: {
name: '白い星の嵐', kana: 'しろいほしのあらし', kind: 'spell', mp: 22, target: 'enemies',
effect: { type: 'magic', element: 'light', base: [150, 182], thr: 80 }, cast: '{a}が手をかざすと、白い星が、嵐のように降り注いだ！', anim: 'nc_star_storm',
desc: '白く光る星の嵐で、敵全体に光のダメージ。',
},
nc_shadow_step: {
name: 'かげぶんしん', kana: 'かげぶんしん', kind: 'skill', mp: 6, target: 'self',
effect: { type: 'buff', stat: 'eva', add: 0.25, dur: 30 }, cast: '{a}の足元の影が、ゆらりと立ち上がった…！', anim: 'nc_shadow_step',
desc: '自分の影を呼び出して、敵の攻撃をかわしやすくなる。',
},
nc_not_alone: {
name: 'ひとりにしない', kana: 'ひとりにしない', kind: 'spell', mp: 14, target: 'ally',
effect: { type: 'heal', base: [190, 230], thr: 60 }, cast: '{a}は、{t}の手を、ぎゅっとにぎった。\n「…もう、だれも、一人にしない」', anim: 'heal2',
desc: '仲間1人の手をにぎって、HPを大きく回復する。',
},
};
