





const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const GIFT = { type: 'acc', rank: 10, rarity: 4, src: 'gift', price: 0 };

export const JQ_GIFTS = {

jq_war_charm: {
...GIFT, name: '守り刀のお守り', bonus: { hp: 60, str: 14, def: 10 }, resist: { ice: 0.7, confuse: 0.6, paralyze: 0.7 },
desc: '竜守りの村の守り刀に、昔から結んであったお守り。だれでも装備でき、HPと力と守りが上がり、氷と混乱とマヒに強い。',
},

jq_mag_bookmark: {
...GIFT, name: '星読みの魔導しおり', bonus: { mag: 16, agi: 8, hp: 30 }, resist: { fire: 0.7, silence: 0.5, sleep: 0.7 },
desc: '星読みの里の、古い魔導書にはさんであった銀のしおり。だれでも装備でき、魔力が大きく上がり、炎とマホトーンとねむりに強い。',
},

jq_pri_rosary: {
...GIFT, name: 'やすらぎのロザリオ', bonus: { heal: 16, mag: 8, hp: 40, def: 6 }, resist: { dark: 0.6, poison: 0.5, blind: 0.6 },
desc: 'ねむれない魂を、優しく送ったしるしのロザリオ。だれでも装備でき、回復の力とHPが上がり、闇と毒とマヌーサに強い。',
},

jq_mon_belt: {
...GIFT, name: '岩くだきの金の帯', bonus: { str: 14, agi: 12, hp: 40 }, crit: 0.03, resist: { paralyze: 0.5, blast: 0.8 },
desc: 'カナトコの鉱夫たちが、岩をくだいた名人に送った金の帯。だれでも装備でき、力と素早さが上がって会心が出やすく、マヒに強い。',
},

jq_per_ball: {
...GIFT, name: '花形の金のお手玉', bonus: { agi: 14, mag: 10, hp: 40 }, resist: { sleep: 0.5, confuse: 0.5, paralyze: 0.6 },
desc: 'キャラバンの人形劇の、花形の芸人が使っていた金のお手玉。だれでも装備でき、素早さと魔力が上がり、ねむりと混乱とマヒに強い。',
},

jq_biz_pin: {
...GIFT, name: 'やり手の金のネクタイピン', bonus: { def: 12, agi: 10, mag: 10, hp: 40 }, resist: { sleep: 0.5, confuse: 0.6, poison: 0.7 },
desc: '運び屋の社長がくれた、金のネクタイピン。だれでも装備でき、守りと素早さと魔力が上がり、ねむりと混乱と毒に強い。',
},


jq_pol_badge: {
...GIFT, name: '見回り番の金のバッジ', bonus: { def: 14, agi: 10, hp: 50 }, resist: { blind: 0.5, confuse: 0.5, paralyze: 0.6 },
desc: '王都サファラの見回り番が、町を守った人に渡す金のバッジ。だれでも装備でき、守りと素早さとHPが上がり、マヌーサと混乱とマヒに強い。',
},

jq_kid_bag: {
...GIFT, name: '秘密基地の金のランドセル', bonus: { hp: 80, def: 10, agi: 6 }, resist: { sleep: 0.5, poison: 0.6, blast: 0.8 },
desc: 'ホシフル村の子どもたちが、なぞとき名人に送った金のランドセル。だれでも装備でき、HPが大きく上がり、ねむりと毒と爆発に強い。',
},

jq_cook_ladle: {
...GIFT, name: '三ツ星の金のおたま', bonus: { heal: 16, hp: 50, str: 8 }, mpRegen: 1, resist: { fire: 0.6, poison: 0.6 },
desc: 'ヒカリゴケの里の料理番が、ずっと大事にしてきた金のおたま。だれでも装備でき、回復の力とHPが上がり、行動するたびにMPが少しもどる。炎と毒に強い。',
},

jq_ball_band: {
...GIFT, name: '四番打者の金のリストバンド', bonus: { str: 18, agi: 8, hp: 30 }, crit: 0.04, resist: { paralyze: 0.6, confuse: 0.7 },
desc: 'かれ川の村の子ども野球チームが、助っ人の四番打者に送った金のリストバンド。だれでも装備でき、力が大きく上がって会心が出やすく、マヒに強い。',
},

jq_rail_watch: {
...GIFT, name: '名運転士の金の懐中時計', bonus: { agi: 20, def: 8, hp: 30 }, resist: { sleep: 0.5, paralyze: 0.5, bolt: 0.8 },
desc: 'ハーベスタのトロッコ係が、名運転士に送った金の懐中時計。だれでも装備でき、素早さが大きく上がり、ねむりとマヒと雷に強い。',
},

jq_idol_mic: {
...GIFT, name: '光のステージの金のマイク', bonus: { mag: 12, heal: 10, agi: 8, hp: 30 }, mpRegen: 1, resist: { silence: 0.5, dark: 0.7, confuse: 0.6 },
desc: 'ランプールの大ランプを、光の歌で灯したしるしの金のマイク。だれでも装備でき、魔力と回復の力が上がり、行動するたびにMPが少しもどる。マホトーンと闇と混乱に強い。',
},


jq_jester_cards: {
...GIFT, name: '道化師の金のトランプ', bonus: { agi: 14, str: 6, hp: 30 }, fx: [{ k: 'evade', v: 6 }], resist: { confuse: 0.5, sleep: 0.6 },
desc: 'カモメ港のジョーカーが、まねっこ名人に渡した金のトランプ。だれでも装備でき、素早さが上がって、敵の攻撃をかわしやすくなる。混乱とねむりに強い。',
},

jq_gamer_pad: {
...GIFT, name: 'ピコピコ名人の金のパッド', bonus: { str: 10, agi: 12, hp: 30 }, fx: [{ k: 'chase', v: 5 }], resist: { paralyze: 0.5, blind: 0.7 },
desc: 'ユノハのゲームコーナーで、大魔王を倒した名人に送られる、金のゲームパッド。だれでも装備でき、力と素早さが上がり、普通の攻撃のあと、時々もう1回攻撃する。マヒに強い。',
},

jq_okan_apron: {
...GIFT, name: 'みんなのおかんの金のエプロン', bonus: { hp: 70, def: 10, heal: 10 }, fx: [{ k: 'regen', v: 6 }], resist: { debuff: 0.6, poison: 0.6 },
desc: 'しおさいの港のみんなが、大漁まつりのお礼に送った金のエプロン。だれでも装備でき、HPが大きく上がり、行動するたびにHPが少しもどる。守りや力を下げられにくく、毒に強い。',
},

jq_kishou_vane: {
...GIFT, name: '空読みの金の風見鶏', bonus: { mag: 14, agi: 10, hp: 30 }, resist: { wind: 0.6, bolt: 0.6, ice: 0.7 },
desc: 'ウィンデルの風まつりで、天気をぴたりと当てた人に送られる金の風見鶏。だれでも装備でき、魔力と素早さが上がり、風と雷と氷に強い。',
},
};
for (const it of Object.values(JQ_GIFTS)) it.sell = Math.round(SELL[it.rank] * (0.7 + 0.15 * it.rarity) / 10) * 10;


const key = (name, desc) => ({ name, type: 'key', desc });
export const JQ_KEYS = {
jq_war_tip: key('折れた剣の先', '雪の中に落ちていた、守り刀の先。とても重い、いい鉄だ。'),
jq_war_sheath: key('守り刀のさや', '雪のほら穴にあった、守り刀のさや。竜の模様が、ほってある。'),
jq_war_blade: key('鍛え直した守り刀', '折れた刀を、鍛え直した守り刀。青く光っている。'),
jq_mag_page1: key('星のページ', '魔導書のページ。星の絵がかいてある。「光は、真っ直ぐに進む。鏡に当たると、横へ曲がる」'),
jq_mag_page2: key('月のページ', '魔導書のページ。三日月の絵がかいてある。「黒い水晶は、光が大嫌い」'),
jq_mag_page3: key('太陽のページ', '魔導書のページ。太陽の絵がかいてある。「光を、下から台へ届けよ」'),
jq_pri_letter: key('古い手紙', '教会の古い箱に入っていた手紙。「白い花の好きな、リラへ。毎年、きみのたんじょうびに、白い花を持っていくね。でも、来年から、遠い町へひっこすんだ」'),
jq_pri_candle: key('清めのろうそく', '神父様がくれた、白いろうそく。火をつけると、暖かい光が広がる。'),
jq_mon_map: key('古い坑道の地図', '昔の鉱夫がかいた地図。「大岩は、強く打つと、何かに当たるまで飛んでいく。川の切れ目に落とせば、渡れる」'),
jq_per_doll: key('人形劇の人形', '砂の道で見つけた、人形劇の人形。道具箱も、一緒に見つけた。'),
jq_per_string: key('金のあや釣り糸', 'ほら穴の中で見つけた、金色の糸。人形を動かす糸らしい。'),
jq_biz_gear: key('仕分けからくりの歯車', 'いたずらゴブリンが持っていた、大きな歯車。からくりの部品だ。'),
jq_biz_slips: key('伝票の束', '倉庫の地下に散らばっていた伝票。急ぎの4まいは破れていて「東のさん橋」「広場」「北の通り」「東の通り」しか読めない。'),

jq_pol_glove: key('黒い手袋', '宝石屋の窓の下に落ちていた手袋。左手のほうだけ、すり切れている。足跡も、左だけ深かった。'),
jq_pol_bell: key('金のすず', '砂ハゲタカが持っていた、パン屋の金のすず。泥棒に盗まれた物らしい。'),
jq_pol_map: key('泥棒の地図', '地下水路の泥棒の部屋で見つけた、王都サファラの地図。宝のある所に、しるしがついている。'),
jq_kid_q1: key('なぞなぞの紙1', 'なぞなぞの紙。「丸い口で、いつも空を見ている。のぞきこむと、もう一人の自分がいる」'),
jq_kid_q2: key('なぞなぞの紙2', 'なぞなぞの紙。「字は書いてあるけど、しゃべれない。村の外で、ずっと旅人を待っている」'),
jq_kid_q3: key('なぞなぞの紙3', 'なぞなぞの紙。「おなかはまんまる、口は上。家の中で、じっと口を開けている」'),
jq_kid_treasure: key('子どもたちの宝物', '大ザルが隠していた、子どもたちの宝物。ビー玉と、ガラスの星と、お手紙。'),
jq_cook_recipe: key('光るなべのレシピ', '大なべの中にあった、古いレシピ。光るなべの決まりが、書いてある。'),
jq_cook_kinoko: key('ヒカリダケ', 'モグラが持っていた、青く光るキノコ。とてもやわらかい。'),
jq_cook_milk: key('あまい木のみるく', '食料庫に残っていた、あまい木のみるく。かたい物も、やわらかくにこめる。'),
jq_ball_note: key('監督のノート', '子ども野球の監督の、古いノート。相手のピッチャーのくせが、書いてある。'),
jq_ball_ball: key('チームのボール', 'ハゲタカにうばわれていた、子ども野球チームの大事なボール。'),
jq_rail_map: key('線路の図', '線路の図。「はたけ駅→分かれ道1（左：川ぞい・右：丘）→分かれ道2（左：トンネル・右：川の橋）→分かれ道3（左：東の線・右：西の線）」'),
jq_rail_grip: key('レバーの取っ手', '分かれ道を切り替えるレバーの、取っ手。ネズミの歯のあとがある。'),
jq_idol_page: key('光の歌の楽譜', '大ランプの「光の歌」の楽譜。色の合図で、歌う音が決まる。'),
jq_idol_light: key('七色のペンライト', '劇場の地下にあった、七色に光るペンライト。'),

jq_jester_case: key('空っぽのトランプの箱', 'カジノの古いトランプの箱。ジョーカーのカードだけ、なくなっている。'),
jq_jester_deck: key('散らばったトランプ', 'カモメの魔物が持っていたトランプ。51まいある。ジョーカーだけ、ない。'),
jq_jester_note: key('楽屋のノート', 'カジノの地下の楽屋にあった、古い道化師のノート。ジョーカーのことが書いてある。'),
jq_gamer_guide: key('ゲームの攻略本', '足湯のそばに落ちていた攻略本。「光のパネル」の遊び方が書いてある。'),
jq_gamer_button: key('赤いボタン', 'つららコウモリが持っていた、からくりゲームの赤いボタン。'),
jq_okan_list: key('港の当番表', '物干し場にはってあった当番表。まつりの前の、4つの仕事が書いてある。'),
jq_okan_pot: key('港の大なべ', '渦潮魚人が持っていった、食堂の大なべ。まつりのごちそうを作るなべだ。'),
jq_kishou_chart: key('天気の早見表', '天気を読む表。「かざぐるまが速く回る所は、風が強い」「雨雲は、一日じゅう、同じ向きへ、同じ速さで流れる」'),
jq_kishou_gauge: key('雨量計', 'かざみガラスが持っていった、観測台の雨量計。雨のふり方が分かる。'),
};

export const JQ_ITEMS = { ...JQ_GIFTS, ...JQ_KEYS };

export const JQ_ITEM_KANA = {
jq_war_charm: 'まもりがたなのおまもり', jq_mag_bookmark: 'ほしよみのまどうしおり', jq_pri_rosary: 'やすらぎのろざりお',
jq_mon_belt: 'いわくだきのきんのおび', jq_per_ball: 'はながたのきんのおてだま', jq_biz_pin: 'やりてのきんのねくたいぴん',
jq_war_tip: 'おれたけんのさき', jq_war_sheath: 'まもりがたなのさや', jq_war_blade: 'きたえなおしたまもりがたな',
jq_mag_page1: 'ほしのぺーじ', jq_mag_page2: 'つきのぺーじ', jq_mag_page3: 'たいようのぺーじ',
jq_pri_letter: 'ふるいてがみ', jq_pri_candle: 'きよめのろうそく', jq_mon_map: 'ふるいこうどうのちず',
jq_per_doll: 'にんぎょうげきのにんぎょう', jq_per_string: 'きんのあやつりいと', jq_biz_gear: 'しわけからくりのはぐるま', jq_biz_slips: 'でんぴょうのたば',
jq_pol_badge: 'みまわりばんのきんのばっじ', jq_kid_bag: 'ひみつきちのきんのらんどせる', jq_cook_ladle: 'みつぼしのきんのおたま',
jq_ball_band: 'よばんだしゃのきんのりすとばんど', jq_rail_watch: 'めいうんてんしのきんのかいちゅうどけい', jq_idol_mic: 'ひかりのすてーじのきんのまいく',
jq_pol_glove: 'くろいてぶくろ', jq_pol_bell: 'きんのすず', jq_pol_map: 'どろぼうのちず',
jq_kid_q1: 'なぞなぞのかみ1', jq_kid_q2: 'なぞなぞのかみ2', jq_kid_q3: 'なぞなぞのかみ3', jq_kid_treasure: 'こどもたちのたからもの',
jq_cook_recipe: 'ひかるなべのれしぴ', jq_cook_kinoko: 'ひかりだけ', jq_cook_milk: 'あまいきのみるく',
jq_ball_note: 'かんとくののーと', jq_ball_ball: 'ちーむのぼーる', jq_rail_map: 'せんろのず', jq_rail_grip: 'ればーのとって',
jq_idol_page: 'ひかりのうたのがくふ', jq_idol_light: 'なないろのぺんらいと',
jq_jester_cards: 'どうけしのきんのとらんぷ', jq_gamer_pad: 'ぴこぴこめいじんのきんのぱっど', jq_okan_apron: 'みんなのおかんのきんのえぷろん', jq_kishou_vane: 'そらよみのきんのかざみどり',
jq_jester_case: 'からっぽのとらんぷのはこ', jq_jester_deck: 'ちらばったとらんぷ', jq_jester_note: 'がくやののーと',
jq_gamer_guide: 'げーむのこうりゃくぼん', jq_gamer_button: 'あかいぼたん', jq_okan_list: 'みなとのとうばんひょう', jq_okan_pot: 'みなとのおおなべ',
jq_kishou_chart: 'てんきのはやみひょう', jq_kishou_gauge: 'うりょうけい',
};
