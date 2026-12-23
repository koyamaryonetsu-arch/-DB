
















import { RYU_SET } from './abilities-r85b.js?v=fa5bfdad8296';


RYU_SET.kenshi = ['saiha', 'nadare', 'madoka', 'resshin'];

const GHOST = { spirit: 1.5, undead: 1.5, demon: 1.5 };
const WIND = { element: 'wind', vsBuff: 1.3 };

export const R86A_ABILITIES = {

kb_kaze: {
name: '守りの風の傷', kana: 'まもりのかぜのきず', kind: 'skill', job: 'yokai_bridge', mp: 14, target: 'enemies',
effect: { type: 'phys', mult: 1.6, ...WIND },
desc: '仲間を守る心をこめた、風の傷。敵全体を風で切りさく。自分を強くしている敵には、もっとよく効く。', cast: '{a}「みんなには、指一本ふれさせねえ！」', anim: 'r86a_kaze',
},
kb_kabau: {
name: 'きずなの守り', kana: 'きずなのまもり', kind: 'skill', job: 'yokai_bridge', mp: 6, target: 'ally', role: 'sup',
effect: { type: 'r86aKabau', def: 1.4 },
desc: '仲間1人のまえに立って、その仲間への攻撃をかばう。自分の守備力も上がる。かばって受けた力は、ためておける。', cast: '{a}「下がってな。おれが受ける！」', anim: 'r86a_mamori',
},
kb_onizume: {
name: '鬼の手のつめ', kana: 'おにのてのつめ', kind: 'skill', job: 'yokai_bridge', mp: 10, target: 'enemy',
effect: { type: 'phys', mult: 3.8, vsRace: GHOST, oni: true },
desc: '鬼の手と、妖怪のつめを重ねて、敵1体を大きく切りさく。幽霊・アンデッド・悪魔には、もっとよく効く。', cast: '{a}の左手が、赤く光った！', anim: 'r86a_onizume',
},
kb_kizuna: {
name: 'きずなの力', kana: 'きずなのちから', kind: 'skill', job: 'yokai_bridge', mp: 14, target: 'self', role: 'sup',
effect: { type: 'r86aKizuna', mult: 1.6, acts: 4 },
desc: '妖怪の力と、鬼の手の力を、仲間とのきずなでおさえこむ。4回の行動の間、物理の攻撃がとても強くなる。HPもへらない。', cast: '{a}「この力は…仲間を守るためにある！」', anim: 'r86a_kizuna',
},
kb_chikai: {
name: 'みんなを守るちかい', kana: 'みんなをまもるちかい', kind: 'skill', job: 'yokai_bridge', mp: 22, target: 'allies', role: 'sup',
effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.35, dur: 45 }, { type: 'regen', base: [40, 50], thr: 50 }] },
desc: '「だれも、倒れさせない」とちかう。仲間全員の守備力が上がり、少しずつ回復していく。', cast: '{a}「みんな、おれのうしろにいろ！」', anim: 'r86a_mamori',
},
kb_rengeki: {
name: 'つめと鬼の手の連げき', kana: 'つめとおにのてのれんげき', kind: 'skill', job: 'yokai_bridge', mp: 16, target: 'enemy',
effect: { type: 'phys', mult: 1.45, hits: 3, vsRace: GHOST, oni: true },
desc: '妖怪のつめと、鬼の手で、代わる代わる3回たたきこむ。幽霊・アンデッド・悪魔には、もっとよく効く。', cast: '{a}「つめと、鬼の手だ！」', anim: 'r86a_onizume',
},
kb_kaeshi: {
name: 'ためた力の返し風', kana: 'ためたちからのかえしかぜ', kind: 'skill', job: 'yokai_bridge', mp: 20, target: 'enemies',
effect: { type: 'phys', mult: 1.25, ...WIND, tameAll: 0.6 },
desc: 'かばって受け止めた力を、風にまぜて敵全体へ返す。ためた力が大きいほど、ダメージも大きい。', cast: '{a}「受け止めた分、まとめて返すぜ！」', anim: 'r86a_kaze',
},
yokai_bridge_sig: {
name: '人と妖怪のきずな', kana: 'ひととようかいのきずな', kind: 'skill', job: 'yokai_bridge', mp: 36, target: 'enemies', role: 'dmg',
effect: { type: 'r86aSig', take: 0.55, swing: 1.7, spread: 0.75, cap: 4.0 },
desc: '人と妖怪のきずなの、最強の技。次の自分の番まで、仲間全員への攻撃を全部かばう（受けるダメージはへる）。次の番に、ためた力を大きな風にして、敵全体へ返す。', cast: '{a}「人も、妖怪も、みんなまとめて守ってやる！」', anim: 'yokai_bridge_sig',
},


rs_futae: {
name: '二色の太刀', kana: 'ふたいろのたち', kind: 'skill', job: 'ryujin_kenshi', mp: 10, target: 'enemy', sword: true,
effect: { type: 'phys', mult: 3.8, r86a: 'dual' },
desc: '雷の玉の光と、火竜の炎を、1本の刀にまとって切る。敵1体に大きなダメージ。今の玉の属性と炎の、よく効く方で当たる。', cast: '{a}の刀が、青と赤に光った！', anim: 'r86a_futae',
},
rs_tamagae: {
name: '竜神の玉がえ', kana: 'りゅうじんのたまがえ', kind: 'skill', job: 'ryujin_kenshi', mp: 2, target: 'self', role: 'sup',
effect: { type: 'tamagae' },
desc: '刀にはめる玉を選んで、はめかえる。雷・水・氷・風・竜神の玉から選べる。炎は、火竜がいつも宿している。素早いので、すぐに次の番が来る。', cast: '{a}「玉がえ！」', anim: 'r82b_tamagae',
},
rs_ryu: {
name: '火竜をよぶ・竜神', kana: 'かりゅうをよぶりゅうじん', kind: 'skill', job: 'ryujin_kenshi', mp: 7, target: 'self', role: 'dmg',
effect: { type: 'r85bRyu', set: 'kenshi', pow: 1.25 },
desc: '刀に宿した火竜を1ぴき呼び出す。さいは・なだれ・まどか・れっしんの4ひきから、自分で選ぶ。火竜ごとに、やくめとMPがちがう。', cast: '{a}の刀から、火竜が飛び出した…！', anim: 'r85b_call',
},
rs_senpu: {
name: '二色のせんぷう剣', kana: 'ふたいろのせんぷうけん', kind: 'skill', job: 'ryujin_kenshi', mp: 20, target: 'enemies', sword: true,
effect: { type: 'phys', mult: 1.75, r86a: 'dual' },
desc: '雷と炎のつむじ風をまきおこして、敵全体を切る。1体ずつ、今の玉の属性と炎の、よく効く方で当たる。', cast: '{a}は、刀を大きく振り回した！', anim: 'r86a_senpu',
},
rs_kokoro: {
name: '竜の心', kana: 'りゅうのこころ', kind: 'skill', job: 'ryujin_kenshi', mp: 16, target: 'self', role: 'sup',
effect: { type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'agi'], mult: 1.4, dur: 45 }, { type: 'heal', base: [90, 110], thr: 45 }] },
desc: '雷の竜と火の竜の心を、1つに合わせる。自分の攻撃力と素早さが大きく上がり、HPも回復する。', cast: '{a}「雷の竜よ、火の竜よ…力を1つに！」', anim: 'r86a_kokoro',
},
rs_raien: {
name: '雷と炎の嵐', kana: 'かみなりとほのおのあらし', kind: 'skill', job: 'ryujin_kenshi', mp: 24, target: 'enemies', sword: true,
effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.95, element: 'bolt' }, { type: 'phys', mult: 0.95, element: 'fire' }] },
desc: '稲妻と炎が、嵐のように敵全体をおそう。雷と炎のダメージを1回ずつ。', cast: '{a}「雷よ、炎よ、あれくるえ！」', anim: 'r86a_raien',
},
rs_rengeki: {
name: '竜神の連続切り', kana: 'りゅうじんのれんぞくぎり', kind: 'skill', job: 'ryujin_kenshi', mp: 18, target: 'enemy', sword: true,
effect: { type: 'phys', mult: 1.5, hits: 4, critBonus: 0.1, r86a: 'dual' },
desc: '雷のはやさで、敵1体を4回切る。1回ずつ、今の玉の属性と炎の、よく効く方で当たる。会心も出やすい。', cast: '{a}の刀が、目にも止まらない！', anim: 'r86a_futae',
},
ryujin_kenshi_sig: {
name: '竜神・火竜・二重の太刀', kana: 'りゅうじんかりゅうにじゅうのたち', kind: 'skill', job: 'ryujin_kenshi', mp: 44, target: 'enemy', sword: true,
effect: { type: 'phys', mult: 3.1, hits: 2, ignoreDef: 0.2, r86a: 'sig' },
desc: '雷の竜と火の竜を刀に宿して、敵1体を2回切る竜神の剣士の最強の技。1回目は今の玉の属性、2回目は炎。もう一方がよく効くときは、そちらで切る。', cast: '{a}「雷の竜、火の竜…二重の太刀！」', anim: 'ryujin_kenshi_sig',
},
};
