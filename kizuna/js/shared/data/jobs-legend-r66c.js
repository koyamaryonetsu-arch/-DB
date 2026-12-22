











export const LEGEND_R66C_ORDER = ['souri', 'kaichou', 'hatarakikata', 'ano_kata'];
export const LEGEND_R66C_JOBS = {

souri: {
id: 'souri', name: '総理大臣', kana: 'そうりだいじん', short: '総理', tier: 3, req: ['career'], reqSuper: 1, family: 'tech', color: '#3a2f6a',
desc: '国の一番上に立って、みんなを引っ張るリーダー。キャリア組と、ほかの超級職を1つきわめた者だけがなれる。国を動かす号令で、仲間全員を大きく強くする。',
mods: { hp: 1.6, mp: 1.5, str: 1.25, def: 1.5, agi: 1.2, mag: 1.4, heal: 1.35 },
weapons: ['dagger', 'staff', 'spear', 'sword', 'fan', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: true,
perLv: { def: 1, mp: 1, heal: 1 },
learn: [[1, 'sor_enzetsu'], [2, 'sor_kakugi'], [3, 'sor_touben'], [5, 'sor_kyufu'], [7, 'sor_kaisan'], [8, 'sor_summit'], [10, 'souri_sig']],
},

kaichou: {
id: 'kaichou', name: '会長', kana: 'かいちょう', short: '会長', tier: 3, req: ['shacho', 'tatakiage'], family: 'tech', color: '#c89a2a',
desc: 'いくつもの会社を束ねる、グループの一番上の人。社長とたたき上げ社長の両方を極めた者だけがなれる。お金を力に変えて、お札で敵をけちらし、ボディーガードをやとって仲間を守る。戦いで手に入るお金もとても増える。',
mods: { hp: 1.7, mp: 1.4, str: 1.5, def: 1.6, agi: 1.25, mag: 1.0, heal: 1.3 },
weapons: ['dagger', 'staff', 'fan', 'sword', 'axe', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy', 'gi'], helm: true,
perLv: { hp: 1, str: 1, def: 1 },
passive: { gold: 1.6 },
learn: [[1, 'kch_hanko'], [2, 'kch_guard'], [3, 'kch_okotoba'], [5, 'kch_satsutaba'], [7, 'kch_bonus'], [8, 'kch_group'], [10, 'kaichou_sig']],
},

hatarakikata: {
id: 'hatarakikata', name: '働き方改革の星', kana: 'はたらきかたかいかくのほし', short: '改革星', tier: 3, req: ['black_star'], reqSuper: 1, family: 'tech', color: '#3aa86a',
desc: '「HPが少ないほど強い」を卒業して、定時でちゃんと帰る、働き方のお手本。ブラックきぎょうの星と、ほかの超級職を1つきわめた者だけがなれる。しっかり休むので、自分の番のたびにHPが少し回復する。',
mods: { hp: 1.7, mp: 1.2, str: 1.65, def: 1.45, agi: 1.35, mag: 0.95, heal: 1.4 },
weapons: ['dagger', 'staff', 'fan', 'axe', 'sword', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: true,
perLv: { hp: 1.5, str: 1, heal: 0.5 },
passive: { teiji: 0.05 },
learn: [[1, 'hwk_teiji'], [2, 'hwk_nozan'], [3, 'hwk_refresh'], [5, 'hwk_telework'], [7, 'hwk_flex'], [8, 'hwk_buntan'], [10, 'hatarakikata_sig']],
},

ano_kata: {
id: 'ano_kata', name: 'あの方', kana: 'あのかた', short: 'あの方', tier: 3, req: ['black_org'], reqSuper: 1, family: 'tech', color: '#2a1a2e',
desc: 'だれも顔を知らない、なぞの組織のボス。黒の組織と、ほかの超級職を1つきわめた者だけがなれる。秘密のメールで組織を動かし、あやしい薬やカラスの群れで、敵をどんどん弱らせる。',
mods: { hp: 1.7, mp: 1.5, str: 1.6, def: 1.45, agi: 1.55, mag: 1.0, heal: 0.9 },
weapons: ['dagger', 'sword', 'whip', 'staff', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
perLv: { str: 1, agi: 1, mp: 1 },
learn: [[1, 'ano_mail'], [2, 'ano_karasu'], [3, 'ano_kusuri'], [5, 'ano_shirei'], [7, 'ano_shotai'], [8, 'ano_kage'], [10, 'ano_kata_sig']],
},
};


export const LEGEND_R66C_HINTS = {
souri: 'キャリア組と、ほかの超級職を1つきわめた者は、国の一番上に立てるらしい…',
kaichou: '社長とたたき上げ社長の両方を極めた者は、いくつもの会社を束ねる会長になれるらしい…',
hatarakikata: 'ブラックきぎょうの星と、ほかの超級職を1つきわめた者は、定時で帰る働き方の星になれるらしい…',
ano_kata: '黒の組織と、ほかの超級職を1つきわめた者は、組織のボス「あの方」になれるらしい…',
};
