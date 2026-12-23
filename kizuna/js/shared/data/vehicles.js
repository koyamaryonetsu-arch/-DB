















export const VEHICLES = {

kickboard: { name: 'キックボード', price: 150, desc: '足でけって進む、小さな板。' },
unicycle: { name: '一輪車', price: 200, desc: '車輪が1つだけ。うまく乗れたら、ちょっと自慢。' },
bicycle: { name: '自転車', price: 400, desc: 'ベルのついた、青い自転車。' },
horse: { name: '茶色の馬', price: 1200, desc: 'よく走る、元気な馬。' },
carpet: { name: '空飛ぶじゅうたん', price: 5000, desc: '地面の少し上を、ふわりと飛ぶじゅうたん。' },


armor_horse: { name: 'よろい馬', price: 2400, jobs: ['warrior', 'battlemaster', 'sword_master'], desc: '鉄のよろいを着た、たくましい馬。' },

cloud: { name: '黄色い雲', price: 2800, jobs: ['monk', 'holyfist', 'god_hand', 'kishou', 'otenki_caster', 'tenkou_tsukai'], desc: '心のきれいな人だけが乗れる、ふわふわの雲。' },
pegasus: { name: '天馬', price: 4000, jobs: ['priest', 'paladin', 'high_priest'], desc: '白いつばさのある、聖なる馬。' },

water_horse: { name: '水の馬', price: 6000, jobs: ['snow_queen', 'fifth_spirit'], desc: '水でできた、透き通った馬。走るたびに、しぶきが光る。' },

yoshi: { name: 'ヨッシー', price: 5000, jobs: ['mario', 'rosetta'], desc: '緑の体に赤いくらを乗せた、なかよしのきょうりゅう。' },
book: { name: '空飛ぶ本', price: 2600, jobs: ['mage', 'sage', 'archmage', 'daikenja', 'grand_magus'], desc: '大きな呪文の本。開くと空にうかぶ。' },
big_ball: { name: '大玉', price: 900, jobs: ['performer'], desc: 'サーカスの大玉。玉の上で、上手に走る。' },
pogo: { name: 'ホッピング', price: 600, jobs: ['jester'], desc: 'ぴょんぴょんはねる、ばねの乗り物。' },
taxi: { name: 'タクシー', price: 1800, jobs: ['salaryman', 'bucho'], desc: '会社に急ぐ時の、黄色いタクシー。' },
limo: { name: '黒い高級車', price: 6000, jobs: ['shacho', 'tatakiage', 'career'], desc: 'ぴかぴかの、長い黒い車。' },
open_car: { name: 'オープンカー', price: 3500, jobs: ['idol', 'superstar', 'fruit_idol', 'storm_idol'], desc: 'やねのない、ピンクの車。ファンに手をふろう。' },
trolley: { name: 'トロッコ', price: 1000, jobs: ['railman'], desc: '線路の仕事で使う、手こぎのトロッコ。' },
red_train: { name: '赤い電車', price: 4500, jobs: ['train_driver', 'keikyu_driver', 'keikyu_president', 'dream_stadium'], desc: '赤い車体に白い線の、速い電車。' },
relief_car: { name: 'リリーフカー', price: 2200, jobs: ['ballplayer', 'major_leaguer', 'nitoryu', 'hall_of_fame', 'dream_stadium'], desc: '野球場で、ピッチャーを運ぶ小さな車。' },
tricycle: { name: '三輪車', price: 500, jobs: ['schoolkid', 'middleschooler', 'highschooler', 'homeroom_3b'], desc: 'なつかしい、赤い三輪車。' },
town_bus: { name: '町のバス', price: 2500, jobs: ['civil_local', 'civil_national', 'career'], desc: '町の人を乗せて走る、小さなバス。' },
police_bike: { name: '白バイ', price: 3000, jobs: ['police', 'koan_zero', 'triple_face'], desc: '赤いランプの、白いオートバイ。' },
fire_truck: { name: '消防車', price: 3800, jobs: ['firefighter', 'hyper_rescue', 'hikeshi_god'], desc: 'はしごをつんだ、赤い消防車。' },
food_cart: { name: '屋台', price: 1600, jobs: ['cook', 'patissier', 'star_chef'], desc: 'のれんのかかった、車輪つきの屋台。' },
delivery_bike: { name: '出前バイク', price: 1400, jobs: ['parttimer', 'seishain', 'tatakiage'], desc: '後ろに、出前の箱をつんだバイク。' },
roll_chair: { name: 'キャスターつきのいす', price: 300, jobs: ['neet'], desc: '部屋から出なくても、どこへでも行ける…？' },
dark_wings: { name: '闇の翼', price: 3300, jobs: ['chuuni', 'datenshi'], desc: '黒い羽がまう、闇の翼。' },
bukujutsu: { name: 'ぶくう術', price: 4000, jobs: ['saiyan', 'super_saiyan', 'ss2', 'ss3'], desc: '気をまとって、空を飛ぶ術。' },
drone: { name: '大きなドローン', price: 2400, jobs: ['youtuber', 'streamer', 'creator', 'facility_ai', 'top_streamer', 'world_streamer'], desc: 'カメラつきの、人を乗せて飛ぶドローン。' },
kart: { name: 'レーシングカート', price: 2000, jobs: ['gamer', 'pro_gamer', 'plumber', 'mustache', 'mario'], desc: 'ゲームの中から出てきたような、緑のカート。' },
mamachari: { name: 'ママチャリ', price: 700, jobs: ['okan', 'saikyo_okan', 'cosmic_okan'], desc: '前のかごに、ネギが入った自転車。' },
spy_car: { name: '黒いスポーツカー', price: 4200, jobs: ['spy', 'assassin', 'black_org', 'koan_zero', 'triple_face'], desc: '低くて速い、なぞの黒い車。' },
skateboard: { name: 'ターボつきスケボー', price: 1500, jobs: ['shonen_tantei', 'oshiri_tantei', 'meitantei', 'detective_king'], desc: '後ろからけむりが出る、速いスケボー。' },
propeller: { name: '竹とんぼプロペラ', price: 2000, jobs: ['neko_robot', 'mimi_robot', 'doraemon', 'nobu_dora'], desc: '頭につけると、空を飛べるプロペラ。' },
lotus: { name: 'ハスの葉', price: 1200, jobs: ['kappa', 'hanakappa', 'kinniku_kappa', 'kappa_king'], desc: '水の上でも、地面の上でもすべる大きな葉。' },
sakura_dash: { name: '桜の風', price: 2600, jobs: ['rurouni', 'hitokiri', 'himura', 'hiten', 'sword_saint'], desc: '桜の花びらを巻き上げて、風のように走る。' },
glider: { name: '白いハンググライダー', price: 3600, jobs: ['magician', 'kaito', 'kaito_kid', 'gekka'], desc: '月夜に似合う、白いつばさ。' },
rock_cart: { name: '錬成の石車', price: 2400, jobs: ['alchemist', 'state_alchemist', 'fullmetal', 'truth_gate'], desc: '地面の石を錬成して作った車。' },
baby_dragon: { name: '子どもの竜', price: 5000, jobs: ['magic_knight', 'dragon_knight', 'magic_swordsman', 'ryumajin'], desc: '背中に乗せてくれる、緑の竜の子。' },
pirate_cart: { name: '車輪つきの海賊船', price: 3000, jobs: ['pirate', 'guardian', 'pirate_king'], desc: '陸の上でも走れる、小さな海賊船。' },
gomu_rocket: { name: 'ゴムのロケット', price: 4000, jobs: ['rubber', 'nika', 'pirate_king'], desc: '腕を伸ばして、びよーんと前へ飛ぶ。' },
ninja_dash: { name: '忍び走り', price: 2800, jobs: ['ninja', 'konoha', 'hokage', 'sun_hokage'], desc: '腕を後ろに伸ばして、風より速く走る。' },
slime: { name: '大きなぷるりん', price: 1800, jobs: ['tamer', 'monster_master'], desc: 'なかよしになった、大きなぷるりん。' },
shooting_star: { name: 'ほうき星', price: 4400, jobs: ['fortune', 'summoner', 'star_diva', 'weather_god', 'rosetta'], desc: '光のしっぽを引いて飛ぶ、小さな星。' },
white_horse: { name: '白馬', price: 5000, jobs: ['samurai', 'shogun', 'abarenbo_shogun', 'sword_saint'], desc: '町を走る上様の、白い馬。' },
swan_boat: { name: 'スワンボート', price: 1500, jobs: ['comedian', 'm1_champion'], desc: 'こいで進む、白鳥の形のボート。陸でも走る。' },
kei_truck: { name: '軽トラ', price: 2600, jobs: ['setsubiya', 'ryonetsu', 'facility_genius', 'facility_ai'], desc: 'にだいに、はしごとエアコンの外の機械をつんだ軽トラ。' },
commuter_train: { name: '満員電車', price: 2000, jobs: ['shachiku', 'black_star'], desc: '朝の電車。中はぎゅうぎゅう…。' },
flying_card: { name: '空飛ぶカード', price: 3000, jobs: ['rakuten_cardman'], desc: '大きな赤いカード。ポイントでうかぶ…？' },
steam_train: { name: '蒸気機関車', price: 6500, jobs: ['kisatsu', 'enbashira', 'hinokami'], desc: 'けむりを上げて走る、黒い機関車。' },
psy_float: { name: '念力ふわり', price: 3000, jobs: ['esper'], desc: '念力で、自分の体をうかせる。' },
broom: { name: '空飛ぶほうき', price: 2800, jobs: ['wizard_student', 'harry', 'grand_magus'], desc: '魔法学校の生徒の、空飛ぶほうき。' },
crescent: { name: '三日月', price: 4800, jobs: ['sailor_soldier', 'sailor_moon', 'neo_queen', 'galaxy_queen'], desc: '月の光でできた、三日月の乗り物。' },
hero_pegasus: { name: '勇者の天馬', price: 8000, jobs: ['hero', 'loto_hero', 'super_hero'], desc: '金のよろいの、勇者だけの天馬。' },
dark_throne: { name: '空飛ぶ玉座', price: 9000, jobs: ['maou', 'hakaishin', 'chaos_creator'], desc: '魔物の王が座る、空にうかぶいす。' },
};


import { FAMILY_VEHICLES } from './vehicles-family.js?v=bcf5f347c9f8'; Object.assign(VEHICLES, FAMILY_VEHICLES);

import { QV_VEHICLES } from './qv-items.js?v=bcf5f347c9f8'; Object.assign(VEHICLES, QV_VEHICLES);

import { PRIZE_VEHICLES } from './vehicles-prize.js?v=bcf5f347c9f8'; Object.assign(VEHICLES, PRIZE_VEHICLES);

import { TOKEI_VEHICLES } from './vehicles-tokei.js?v=bcf5f347c9f8'; Object.assign(VEHICLES, TOKEI_VEHICLES);

VEHICLES.open_car.jobs.push('new_kawaii', 'smap'); VEHICLES.swan_boat.jobs.push('oogosho'); VEHICLES.food_cart.jobs.push('five_star_chef');



VEHICLES.pegasus.jobs.push('guard_god');
VEHICLES.armor_horse.jobs.push('kenshin');
VEHICLES.baby_dragon.jobs.push('kenshin');
VEHICLES.slime.jobs.push('poke_master');
VEHICLES.book.jobs.push('sennen_mage');

VEHICLES.limo.jobs.push('souri', 'kaichou');
VEHICLES.commuter_train.jobs.push('hatarakikata');
VEHICLES.spy_car.jobs.push('ano_kata');

VEHICLES.kart.jobs.push('esports_king', 'game_god');
VEHICLES.flying_card.jobs.push('gold_cardman', 'black_cardman');
VEHICLES.psy_float.jobs.push('psychicer', 'saiki');

VEHICLES.big_tiger = { name: '大きなトラ', price: 4200, jobs: ['samurai_kid', 'raijin_sword', 'yaiba', 'ryujin_samurai'], desc: 'しまもようの大きなトラ。背中に乗せて、山道もぐんぐん走る。' };

import { PHANTOM_VEHICLES } from './vehicles-phantom.js?v=bcf5f347c9f8'; Object.assign(VEHICLES, PHANTOM_VEHICLES);

VEHICLES.twin_cat = { name: '二またの大ねこ', price: 5200, jobs: ['hanyo_boy', 'tessaiga_user', 'inuyasha', 'bakuryuha'], desc: 'しっぽが2本ある、大きなねこ。足元の炎で、空もかける。' };

VEHICLES.teacher_bike = { name: 'がたがたの先生の自転車', price: 1800, jobs: ['elem_teacher', 'nube', 'jigoku_sensei'], desc: '先生が毎朝のってくる、古い自転車。がたがたゆれるが、まだまだ走る。' };

VEHICLES.sky_hippo = { name: '空飛ぶカバ', price: 4800, jobs: ['fishing_doshi', 'sennin_doshi', 'taikobo', 'hoshin_gunshi'], desc: 'ふわふわと空にうかぶ、白くてまるいカバ。のんびり屋だけど、頼りになる。' };

VEHICLES.panda = { name: 'パンダ', price: 4600, jobs: ['musabetsu_student', 'ranma', 'hiryu_master'], desc: '白と黒の、大きなパンダ。のっしのっしと歩き、時々「がんばれ」の看板を出す。' };

VEHICLES.rei_bird = { name: '青い霊界の鳥', price: 5000, jobs: ['furyo', 'reikai_tantei', 'yusuke', 'makai_prince'], desc: '卵から生まれた、青くて大きな鳥。「ぷう」と鳴いて、空を高くとぶ。' };

VEHICLES.fire_dragon = { name: '火竜', price: 5400, jobs: ['enjutsushi', 'rekka'], desc: '長い体をうねらせて、空を泳ぐ火竜。背中にのると、ほんのりぽかぽかする。' };

VEHICLES.feast_cart = { name: 'ごちそうの荷車', price: 4400, jobs: ['tabi_madoshi', 'lina', 'doramata'], desc: '子どもの竜がひく、ごちそうをつんだ荷車。旅の途中でも、いつでも食べられる。' };

VEHICLES.tenka_ring = { name: '武術会のリング', price: 26000, jobs: ['tenkaichi_king'], phantom: true, desc: '4人の力持ちがかつぐ、武術会のリング。4すみのはたが、風でゆれる。' };
VEHICLES.hippo_stage = { name: '空飛ぶカバの軍師台', price: 27000, jobs: ['chaos_gunshi'], phantom: true, desc: '空飛ぶカバがせおう、軍師の台。白と黒のはたと、作戦の地図がのっている。' };

import { R86A_VEHICLES } from './jobs-r86a.js?v=bcf5f347c9f8'; Object.assign(VEHICLES, R86A_VEHICLES);

VEHICLES.twin_cat.jobs.push('yokai_bridge');
VEHICLES.teacher_bike.jobs.push('yokai_bridge');
VEHICLES.big_tiger.jobs.push('ryujin_kenshi');
VEHICLES.fire_dragon.jobs.push('ryujin_kenshi');

import { KIZUNA_VEHICLES } from './kizuna.js?v=bcf5f347c9f8'; Object.assign(VEHICLES, KIZUNA_VEHICLES);
VEHICLES.fire_dragon.jobs.push('kuuchou_master', 'hachiryu_hokage');
VEHICLES.kei_truck.jobs.push('kuuchou_master');
VEHICLES.ninja_dash.jobs.push('hachiryu_hokage');
VEHICLES.twin_cat.jobs.push('hyakki_taishou'); VEHICLES.lotus.jobs.push('hyakki_taishou'); // 第98回 K2班: 百きの大将
VEHICLES.big_tiger.jobs.push('tenka_kengou'); VEHICLES.sakura_dash.jobs.push('tenka_kengou'); // 第98回 K2班: 天下無そうの剣ごう
VEHICLES.limo.jobs.push('kuni_saishou'); // 第98回 K3班（空飛ぶカバは 大軍師の 系統だけ〈test/jobs-r83a〉。混とんの大軍師と おなじ）
VEHICLES.teacher_bike.jobs.push('pta_kaichou'); VEHICLES.mamachari.jobs.push('pta_kaichou'); // 第98回 K3班
VEHICLES.rei_bird.jobs.push('motoyan_keiji'); VEHICLES.police_bike.jobs.push('motoyan_keiji'); VEHICLES.spy_car.jobs.push('motoyan_keiji'); VEHICLES.panda.jobs.push('otenki_shihan'); VEHICLES.cloud.jobs.push('otenki_shihan'); VEHICLES.feast_cart.jobs.push('touka_madoushi'); VEHICLES.rock_cart.jobs.push('touka_madoushi'); // 第98回 K4班
export const VEHICLE_ORDER = Object.keys(VEHICLES);
const has = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(VEHICLES, id);
export const vehicleKnown = has;


export const VEHICLE_SHOP = {
name: 'ルミナの乗り物屋', keeper: '乗り物屋のハヤテ',
hello: 'いらっしゃい！ここは乗り物屋だよ。\n走る時に乗れる乗り物を売ってるんだ。\n乗っても速さは同じだけど、気分は最高さ！',
};


export function jobsEver(c) {
const out = new Set();
if (c?.job) out.add(c.job);
if (c?.jobs && typeof c.jobs === 'object') for (const k of Object.keys(c.jobs)) out.add(k);
return out;
}


export function vehicleShelf(c) {
const ever = jobsEver(c);
const own = new Set(ownedVehicles(c));
return VEHICLE_ORDER.filter((id) => {
const v = VEHICLES[id];
return !v.jobs || own.has(id) || v.jobs.some((j) => ever.has(j));
});
}


export function ownedVehicles(c) {
const list = Array.isArray(c?.vehicles) ? c.vehicles : [];
return VEHICLE_ORDER.filter((id) => list.includes(id));
}


export function chosenVehicle(c) {
const v = c?.vehicle;
return has(v) && Array.isArray(c.vehicles) && c.vehicles.includes(v) ? v : null;
}




export function cleanVehicles(c) {
if (!c || typeof c !== 'object' || c.species) return c;
const list = Array.isArray(c.vehicles) ? c.vehicles.filter((x) => typeof x === 'string' && x.length <= 40) : [];
c.vehicles = [...new Set(list)];
if (typeof c.vehicle !== 'string' || !c.vehicles.includes(c.vehicle)) c.vehicle = null;
return c;
}


export function buyVehicle(c, id) {
if (!has(id)) return { ok: false, text: 'その乗り物はありません' };
if (!vehicleShelf(c).includes(id)) return { ok: false, text: 'その乗り物はありません' };
cleanVehicles(c);
const v = VEHICLES[id];
if (c.vehicles.includes(id)) return { ok: false, text: `${v.name}は、もう持っているよ。` };
if ((c.gold || 0) < v.price) return { ok: false, text: 'おや？ゴールドが足りないみたいだね。' };
c.gold -= v.price;
c.vehicles.push(id);
return { ok: true, text: `${v.name}を買った！` };
}


export function chooseVehicle(c, id) {
cleanVehicles(c);
if (id === null || id === undefined || id === '') {
const was = c.vehicle;
c.vehicle = null;
return { ok: true, text: was ? '乗り物に乗らないことにした。' : '今は乗り物に乗っていない。' };
}
if (!has(id) || !c.vehicles.includes(id)) return { ok: false, text: 'その乗り物は持っていない' };
c.vehicle = id;
return { ok: true, text: `${VEHICLES[id].name}に乗ることにした！\n（走ると乗る）` };
}





export function rideShown(vehicle, { running = false, ship = false, air = false, cart = false, hidden = false, past = false } = {}) {
if (!has(vehicle) || !running || ship || air || cart || hidden) return null;
void past;
return vehicle;
}

export const pastRide = (id) => has(id) && !!VEHICLES[id].past;
