


















export const R84B_FORM_ATB = 80;

export const R84B_ABILITIES = {

ms_amaguri: {
name: 'あまぐりけん', kana: 'あまぐりけん', kind: 'skill', job: 'musabetsu_student', mp: 4, target: 'enemy',
effect: { type: 'phys', mult: 0.4, hits: 5, r84b: 'te' },
desc: '火の中のくりを拾うほどの速さで、敵1体を5回なぐる。水の姿なら、もっと手数が増える。', cast: '{a}のあまぐりけん！', anim: 'r84b_amaguri',
},
ms_mizu: {
name: '水をかぶる／お湯をかぶる', kana: 'みずをかぶるおゆをかぶる', kind: 'skill', job: 'musabetsu_student', mp: 2, target: 'self', role: 'sup',
effect: { type: 'r84bForm' },
desc: '水をかぶると、素早くよけやすい水の姿に。お湯をかぶると、力と守りの強いお湯の姿になる。すぐに次の番が来る。', cast: '{a}は、頭からざぶんとかぶった！', anim: 'r84b_form',
},
ms_dogeza: {
name: 'どげざ', kana: 'どげざ', kind: 'skill', job: 'musabetsu_student', mp: 3, target: 'enemy', role: 'sup',
effect: { type: 'atbSet', sub: 60, chance: 0.75, msg: '{t}は、あやまられて手が止まった！', failMsg: '{t}は、ゆるしてくれなかった…' },
desc: '「ごめんなさーい！」と、地面に頭をつけてあやまる。敵1体は、びっくりして番が遅れる。', cast: '{a}「ごめんなさーい！」いきおいよく、どげざした！', anim: 'r84b_dogeza',
},
ms_kawashi: {
name: 'かわしてける', kana: 'かわしてける', kind: 'skill', job: 'musabetsu_student', mp: 4, target: 'self', role: 'sup',
effect: { type: 'stance', stance: 'counter', mult: 1.2 },
desc: 'ひらりとかわして、けり返すかまえ。次の自分の番までに、自分をなぐってきた敵にけり返す。', cast: '{a}は、ひらりとかまえた。', anim: 'guard',
},
ms_osage: {
name: 'おさげキック', kana: 'おさげきっく', kind: 'skill', job: 'musabetsu_student', mp: 6, target: 'enemy',
effect: { type: 'phys', mult: 1.8, atbAfter: 70 },
desc: 'おさげをなびかせて、敵1体に強いけり。すぐに次の番が来る。', cast: '{a}のおさげキック！', anim: 'r84b_kick',
},
musabetsu_student_sig: {
name: '無差別格闘流・乱れ打ち', kana: 'むさべつかくとうりゅうみだれうち', kind: 'skill', job: 'musabetsu_student', mp: 12, target: 'enemy',
effect: { type: 'phys', mult: 0.55, hits: 4, r84b: 'midare' },
desc: 'なんでもありの乱れ打ち。敵1体に、水の姿なら8回、お湯の姿なら重い1回、姿がなければ4回。', cast: '{a}「無差別格闘流・乱れ打ち！」', anim: 'musabetsu_student_sig',
},


rm_kachuu: {
name: '火中あまぐりけん', kana: 'かちゅうあまぐりけん', kind: 'skill', job: 'ranma', mp: 8, target: 'enemy',
effect: { type: 'phys', mult: 0.45, hits: 7, r84b: 'te' },
desc: 'もっと速いあまぐりけん。敵1体を7回なぐる。水の姿なら、もっと手数が増える。', cast: '{a}の火中あまぐりけん！', anim: 'r84b_amaguri',
},
rm_kakehiki: {
name: 'かけひき', kana: 'かけひき', kind: 'skill', job: 'ranma', mp: 5, target: 'enemy', role: 'sup',
effect: { type: 'r84bKakehiki', atk: 1.1, def: 0.6, left: 4, bossDef: 0.8, bossLeft: 2 },
desc: '「へへーん、こっちだよ！」と、敵1体をからかっておこらせる。敵の攻撃力が少し上がるが、守備力が大きく下がる。おこった敵は自分をねらいやすくなるので、飛竜昇天破でやり返そう。', cast: '{a}「へへーん、こっちだよ！」', anim: 'r84b_tease',
},
rm_kidan: {
name: '自信の気だん', kana: 'じしんのきだん', kind: 'skill', job: 'ranma', mp: 8, target: 'enemy',
effect: { type: 'phys', mult: 3.0, r84b: 'jishin' },
desc: '自信の気をこめた気だんを、敵1体にぶつける。自分のHPが多いほど強い。', cast: '{a}「自信の気だん！」', anim: 'r84b_kidan',
},
rm_itadaki: {
name: 'こっそりいただき', kana: 'こっそりいただき', kind: 'skill', job: 'ranma', mp: 4, target: 'enemy',
effect: { type: 'phys', mult: 1.3, steal: 0.7 },
desc: 'すれちがいざまに敵1体をなぐって、持っている道具をこっそりいただく。', cast: '{a}は、すっとすれちがった！', anim: 'r84b_kick',
},
rm_panda: {
name: 'パンダのおやじ', kana: 'ぱんだのおやじ', kind: 'skill', job: 'ranma', mp: 12, target: 'enemy', role: 'dmg',
effect: { type: 'multi', parts: [{ type: 'phys', mult: 2.0 }, { type: 'heal', target: 'allies', base: [40, 52], thr: 24 }] },
desc: '大きなパンダが出てきて、敵1体をなぐる。看板の「がんばれ」で、仲間全員のHPが少し回復する。', cast: 'パンダが、のっしのっしとあらわれた！', anim: 'r84b_panda',
},
ranma_sig: {
name: '飛竜昇天破', kana: 'ひりゅうしょうてんは', kind: 'skill', job: 'ranma', mp: 18, target: 'enemies', role: 'dmg',
effect: { type: 'r84bHiryu', mult: 2.0, vsBuff: 0.25, water: 1.4, swing: 0.8 },
desc: 'うずをまくように構えて、次の自分の番まで待つ。敵の攻撃を受けると、大きな竜巻で敵全体にやり返す。敵が強くなっているほど、水の姿なら、もっと強い。', cast: '{a}は、うずをまくようにかまえた…！', anim: 'ranma_sig',
},


hr_kidan: {
name: '自信の気だん・極', kana: 'じしんのきだんきわみ', kind: 'skill', job: 'hiryu_master', mp: 11, target: 'enemy',
effect: { type: 'phys', mult: 4.4, r84b: 'jishin' },
desc: 'とても大きな自信の気だんを、敵1体にぶつける。自分のHPが多いほど強い。', cast: '{a}「これが、自信の気だん・極だ！」', anim: 'r84b_kidan',
},
hr_toubou: {
name: '敵前だい逃亡', kana: 'てきまえだいとうぼう', kind: 'skill', job: 'hiryu_master', mp: 8, target: 'allies', role: 'sup',
effect: { type: 'r84bToubou', add: 0.2, atb: 80 },
desc: '「にげろー！」とにげるふりをして、敵の目をまどわせる。仲間全員が1回動くまで、よけやすくなる。自分はすぐに次の番が来る。戦いからはにげない。', cast: '{a}「にげろー！」…と見せかけた！', anim: 'r84b_toubou',
},
hr_kokoro: {
name: '心の水', kana: 'こころのみず', kind: 'skill', job: 'hiryu_master', mp: 10, target: 'self', role: 'sup',
effect: { type: 'r84bKokoro', left: 3 },
desc: '心を、静かな水のようにする。自分が3回動くまで、水の姿とお湯の姿の、両方のよい所を持つ。', cast: '{a}は、目を閉じて、心を静めた…', anim: 'r84b_kokoro',
},
hr_senju: {
name: 'あまぐりけん・千手', kana: 'あまぐりけんせんじゅ', kind: 'skill', job: 'hiryu_master', mp: 22, target: 'enemies',
effect: { type: 'phys', mult: 0.37, hits: 12, random: true, r84b: 'te' },
desc: '手が千本あるような速さで、敵全体に、ばらばらに12回なぐる。水の姿なら、もっと手数が増える。', cast: '{a}のあまぐりけん・千手！', anim: 'r84b_amaguri',
},
hr_kakehiki: {
name: 'かけひき・極', kana: 'かけひききわみ', kind: 'skill', job: 'hiryu_master', mp: 12, target: 'enemies', role: 'sup',
effect: { type: 'r84bKakehiki', atk: 1.1, def: 0.6, left: 4, bossDef: 0.8, bossLeft: 2 },
desc: '「みんなまとめて、かかってこい！」と、敵全体をおこらせる。敵の攻撃力が少し上がるが、守備力が大きく下がる。おこった敵は自分をねらいやすくなる。', cast: '{a}「みんなまとめて、かかってこい！」', anim: 'r84b_tease',
},
hiryu_master_sig: {
name: '飛竜こうりんだん', kana: 'ひりゅうこうりんだん', kind: 'skill', job: 'hiryu_master', mp: 28, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'phys', mult: 2.2, element: 'wind', vsBuff84: 0.2 }, { type: 'phys', mult: 0.75, hits: 4, random: true, element: 'wind' }] },
desc: '構えなくても、空から大きな竜巻を落とす。敵全体に風のダメージ。敵が強くなっているほど強い。さらに、敵にランダムで4回、竜巻で追い打ちをかける。', cast: '{a}「飛竜こうりんだん！」', anim: 'hiryu_master_sig',
},
};
