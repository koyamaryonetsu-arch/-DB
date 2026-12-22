








export const KIZUNA_SAISHOU = {
job: {
id: 'kuni_saishou', name: '国を動かす名さいしょう', kana: 'くにをうごかすめいさいしょう', short: 'さいしょう', tier: 4, req: ['hoshin_gunshi', 'souri'], family: 'magic', color: '#2a3a8a',
desc: '作戦と会議で国を動かす、伝説の大臣。封神の大軍師と総理大臣を極め、作戦と補助の技をたくさん使った者だけがなれる。立てた作戦は仲間全員に長く効き、ながーい会議で敵の番を遅らせる。',
mods: { hp: 1.5, mp: 2.2, str: 0.95, def: 1.55, agi: 1.45, mag: 1.7, heal: 1.7 },
weapons: ['staff', 'whip', 'fan', 'dagger', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: true,
perLv: { mag: 1, mp: 1, agi: 0.5 },

sakusenSet: ['seme', 'mamori', 'sokkou'],
sakusenPct: 0.25,
learn: [[1, 'msj_sakusen'], [2, 'msj_enzetsu'], [3, 'msj_ten'], [4, 'msj_kaigi'], [5, 'msj_saki'], [6, 'msj_kyufu'], [7, 'msj_taikyoku'], [8, 'msj_summit'], [10, 'kuni_saishou_sig']],
},
phantom: {
name: '国を動かす名さいしょう', masters: ['hoshin_gunshi', 'souri'],
conds: [{ use: ['sakusen'], goal: 500, text: '作戦の技を500回使う' }, { use: ['support'], goal: 800, text: '補助の技を800回使う' }, { stat: 'dmg', goal: 100000, text: '与えたダメージの合計10万' }],
},
hint: '大きな戦いを導いた大軍師と、国の一番上に立つリーダー。2人の道を極めて作戦を立てつづけた者は、国を動かせるらしい…',


abilities: {

msj_sakusen: {
name: '国の作戦会議', kana: 'くにのさくせんかいぎ', kind: 'skill', job: 'kuni_saishou', mp: 6, target: 'self', role: 'sup',
effect: { type: 'r83aSakusen' },
desc: '大臣たちと会議をして、「攻め」「守り」「速攻」から作戦を1つ決める。作戦は、自分が倒れるか、作戦を変えるまで、仲間全員にずっと効く。',
cast: '{a}「本日の作戦は、これで決まりです！」', anim: 'r83a_plan',
},
msj_ten: {
name: '打神べん・国', kana: 'だしんべんくに', kind: 'skill', job: 'kuni_saishou', mp: 14, target: 'enemy',
effect: { type: 'magic', element: 'wind', base: [165, 195], thr: 88 },
desc: '国じゅうの風を集めたむちで、敵1体を打つ。風の大ダメージ。', cast: '{a}「打神べん・国！」', anim: 'r83a_whip',
},
msj_saki: {
name: '先読みの答弁', kana: 'さきよみのとうべん', kind: 'skill', job: 'kuni_saishou', mp: 12, target: 'self', role: 'sup',
effect: { type: 'r83aSaki' },
desc: '敵の大技を先に読んで、答えを用意しておく。次の自分の番まで、前触れのある大技で、仲間全員が受けるダメージが半分になる。', cast: '{a}「そのご質問は、もう読んでおります」', anim: 'r83a_saki',
},
msj_taikyoku: {
name: 'ふうじの太極図', kana: 'ふうじのたいきょくず', kind: 'skill', job: 'kuni_saishou', mp: 22, target: 'enemies', role: 'sup',
effect: { type: 'r83aTaikyoku', turns: 4 },
desc: '白と黒の太極図を、国の大きさに広げる。敵全体の強くなっていた力を消して、長いあいだ強化できなくする。仲間全員の弱くなっていた力と状態異常も元にもどす。', cast: '{a}「太極図よ、国じゅうを元にもどせ！」', anim: 'taikobo_sig',
},

msj_enzetsu: {
name: '国を一つにする演説', kana: 'くにをひとつにするえんぜつ', kind: 'skill', job: 'kuni_saishou', mp: 12, target: 'allies', role: 'sup',
effect: { type: 'buff', stats: ['atk', 'mag'], mult: 1.35, dur: 45 },
desc: 'みんなの前で、国の進む道を力強く話す。仲間全員の攻撃力と魔力が上がる。', cast: '{a}「みなさん、心を一つにしましょう！」', anim: 'r66c_speech',
},
msj_kaigi: {
name: 'ながーい会議', kana: 'ながーいかいぎ', kind: 'skill', job: 'kuni_saishou', mp: 18, target: 'enemies',
effect: {
type: 'multi',
parts: [
{ type: 'magic', base: [90, 110], thr: 60 },
{ type: 'atbSet', sub: 45, chance: 0.6, msg: '{t}は、会議が長すぎて、番が遅れた！', failMsg: '{t}は、会議をこっそり抜け出した！' },
],
},
desc: '敵を会議によんで、とても長い話をする。敵全体にダメージ。会議が長すぎて、番が遅れる敵もいる（ボスには効きにくい）。', cast: '{a}「えー、では、会議を始めます。まず一つ目の議題は…」', anim: 'debuff',
},
msj_kyufu: {
name: '国からの贈り物', kana: 'くにからのおくりもの', kind: 'skill', job: 'kuni_saishou', mp: 22, target: 'allies', role: 'heal',
effect: { type: 'multi', parts: [{ type: 'heal', base: [110, 135], thr: 55 }, { type: 'mpHeal', base: [6, 10] }] },
desc: '国から、仲間全員に贈り物を届ける。仲間全員のHPとMPが回復する。', cast: '{a}「がんばるみなさんに、国からの贈り物です！」', anim: 'coins',
},
msj_summit: {
name: '大サミット', kana: 'だいさみっと', kind: 'skill', job: 'kuni_saishou', mp: 20, target: 'allies', role: 'sup',
effect: {
type: 'multi',
parts: [
{ type: 'atbSet', add: 40, msg: '{t}は、すぐに動けそうだ！' },
{ type: 'buff', stat: 'def', mult: 1.3, dur: 40 },
],
},
desc: '世界じゅうのリーダーと、かたく手を組む。仲間全員の行動ゲージがたまり、守備力も上がる。', cast: '{a}は、世界のリーダーたちと、がっちり握手した！', anim: 'r66c_speech',
},

kuni_saishou_sig: {
name: '国を動かす大会議', kana: 'くにをうごかすだいかいぎ', kind: 'skill', job: 'kuni_saishou', mp: 44, target: 'enemies', role: 'dmg',
effect: {
type: 'multi',
parts: [
{ type: 'magic', element: 'light', base: [215, 250], thr: 100 },
{ type: 'atbSet', sub: 50, chance: 0.7, msg: '{t}は、大会議に巻き込まれて、番が遅れた！', failMsg: '{t}は、大会議を抜け出した！' },
{ type: 'r83aKeikaku', target: 'allies', left: 5 },
],
},
desc: '国じゅうの大臣と軍師を集めた、大会議を開く。敵全体に光の大ダメージ。番が遅れる敵もいる。しばらくの間作戦の効き目が2倍になり、仲間全員がすぐに動ける。作戦がないときは、攻めの作戦から始める。',
cast: '{a}「これより、国を動かす大会議を始めます！」', anim: 'kuni_saishou_sig',
},
},
hira: {
abilities: {
hi_tenka_gorei: {
name: '天下の大号令', kana: 'てんかのだいごうれい', kind: 'skill', job: 'kuni_saishou', hirameki: true, mp: 24, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', element: 'wind', base: [150, 175], thr: 85 }, { type: 'atbSet', target: 'allies', add: 25, msg: '{t}は、号令でやる気が出た！' }] },
desc: '国じゅうに届く大号令で、大風を起こす。敵全体に風のダメージ。仲間全員の行動ゲージも少したまる。', cast: '{a}「全員、前へ！」号令が、大風になった！', anim: 'kizuna_gorei',
},
},
conds: { hi_tenka_gorei: { from: { msj_ten: 10, msj_kaigi: 6 } } },
},
tags: ['work', 'master', 'wind', 'magic'], // 国の 仕事・みんなを ひきいる・打神べんの 風・軍師の ふしぎな 力（炎・剣・こぶしの 組は いっぱい なので つけない）
say: '「会議で決めて、国を動かします！」',
trial: '作戦は、みんなのために長く使え。',
vehicle: { id: 'kin_kaba', v: { name: '金の空飛ぶ大カバ', price: 27500, jobs: ['kuni_saishou'], phantom: true, desc: '金のふさかざりをつけた、大きな空飛ぶカバ。背中に会議のつくえと、作戦の旗がのっている。' } },

trialAdj: [1.0, 1.05, 1.1],
work: 'houshin',
};
