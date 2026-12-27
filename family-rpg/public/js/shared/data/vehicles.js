// 乗り物（第37回 C）
//
// ・ルミナの町の 乗り物屋で ゴールドで 買う。1度 買えば ずっと 持っている（char.vehicles）
// ・メニューの「乗り物」で 持っている 乗り物から 1つ えらぶ（char.vehicle。「乗らない」は null）
// ・走っている 時だけ、その 乗り物に 乗った 絵に なる。歩く・止まると いつもの 絵。速さは 同じ（絵だけ）
// ・乗っている 間は 仲間・馬車・ついてくる 魔物の 絵は 出さない（みんなで 乗っている あつかい）
// ・船・大鳥・竜・トロッコに 乗っている 時は そちらが 先（乗り物の 絵に しない）
// ・マルチプレイ: ひとりずつ 自分の 乗り物。ほかの 人には いちの じょうほう（snap の vh）で とどく
//
// たなに 出る 物:
//   jobs が ない 物（ふつうの 乗り物）… いつでも
//   jobs が ある 物（職業に ちなんだ 乗り物）… その 職業の どれかに 1度でも なった 人だけ
//   （かくれた 職業の ネタバレを さけるため。もう 持っている 物は いつでも 出る）
//   自分の 仲間（連れて いる 人も 酒場で 待って いる 人も）が なった 事の ある 職業も 数える
// 絵は client/render/vehicle-art.js（4方向・2〜3コマ）

// id: { name, price, jobs?, desc }
export const VEHICLES = {
  // ───── ふつうの 乗り物（いつでも 売っている） ─────
  kickboard: { name: 'キックボード', price: 150, desc: '足でけって進む、小さな板。' },
  unicycle: { name: '一輪車', price: 200, desc: '車輪が1つだけ。うまく乗れたら、ちょっと自慢。' },
  bicycle: { name: '自転車', price: 400, desc: 'ベルのついた、青い自転車。' },
  horse: { name: '茶色の馬', price: 1200, desc: 'よく走る、元気な馬。' },
  carpet: { name: '空飛ぶじゅうたん', price: 5000, desc: '地面の少し上を、ふわりと飛ぶじゅうたん。' },

  // ───── 職業に ちなんだ 乗り物（その 職業に 1度でも なった 人だけ） ─────
  armor_horse: { name: 'よろい馬', price: 2400, jobs: ['warrior', 'battlemaster', 'sword_master'], desc: '鉄のよろいを着た、たくましい馬。' },
  // 第51回 W: 気象予報士・お天気キャスター・天候をあやつる者も 雲に 乗る
  cloud: { name: '黄色い雲', price: 2800, jobs: ['monk', 'holyfist', 'god_hand', 'kishou', 'otenki_caster', 'tenkou_tsukai'], desc: '心のきれいな人だけが乗れる、ふわふわの雲。' },
  pegasus: { name: '天馬', price: 4000, jobs: ['priest', 'paladin', 'high_priest'], desc: '白いつばさのある、聖なる馬。' },
  // 第41回 B: 雪の女王・第5のせいれい（水の せいれいの 馬）
  water_horse: { name: '水の馬', price: 6000, jobs: ['snow_queen', 'fifth_spirit'], desc: '水でできた、透き通った馬。走るたびに、しぶきが光る。' },
  // 第43回: マリオ・ピーチ（緑の きょうりゅう。絵は client/render/vehicle-r43j.js）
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

// 第39回 C: たのまれごとで しか もらえない 乗り物（data/vehicles-family.js）
import { FAMILY_VEHICLES } from './vehicles-family.js'; Object.assign(VEHICLES, FAMILY_VEHICLES);
// より道 2.0: 出会いクエストの 乗り物 2つ（qv-items.js）
import { QV_VEHICLES } from './qv-items.js'; Object.assign(VEHICLES, QV_VEHICLES);
import { VEHICLES_C15D } from './vehicles-c15d.js'; import { hideC15d } from '../maps/c15d-flags.js'; Object.assign(VEHICLES, VEHICLES_C15D); hideC15d(VEHICLES, VEHICLES_C15D); // 第154回: 相棒（くら 3色。幕が 開くまで 一覧に 出さない）
// 第50回 D3: 景品の 乗り物券で しか もらえない 乗り物（data/vehicles-prize.js）
import { PRIZE_VEHICLES } from './vehicles-prize.js'; Object.assign(VEHICLES, PRIZE_VEHICLES);
import { VEHICLES_STORM } from './fd-storm.js'; Object.assign(VEHICLES, VEHICLES_STORM); // おいかけっこの森 ★5の 初クリア
// たのまれごと・より道の ごほうびの 乗り物 12（data/vehicles-side.js）
import { SIDE_VEHICLES } from './vehicles-side.js'; Object.assign(VEHICLES, SIDE_VEHICLES);
// 第2部 第6章 Step 6: 千年前でも 乗れる ぜんまい馬（data/vehicles-tokei.js。past: true）
import { TOKEI_VEHICLES } from './vehicles-tokei.js'; Object.assign(VEHICLES, TOKEI_VEHICLES);
// 第148回: 第4部 クリアの ごほうび「大皿のふね」（data/vehicles-c14d.js。幕が 開くまで 一覧に 出ない）
import { hideC14d } from '../maps/c14d-flags.js';
import { VEHICLES_C14D } from './vehicles-c14d.js'; Object.assign(VEHICLES, VEHICLES_C14D); hideC14d(VEHICLES, VEHICLES_C14D);
// 第66回 B班: 伝説の職業も もとの 職業の 乗り物に（オープンカー・スワンボート・屋台）
VEHICLES.open_car.jobs.push('new_kawaii', 'smap'); VEHICLES.swan_boat.jobs.push('oogosho'); VEHICLES.food_cart.jobs.push('five_star_chef');
// 第66回 A: 伝説の職業（jobs-legend-r66a.js）も もとの 超級職の 乗り物に 乗れる
//   守りの神 … 天馬（大神官）／光と闇の剣神 … よろい馬（ソードマスター）・子どもの竜（魔剣士）
//   ポケモンマスター … 大きなぷるりん（モンスターマスター）／千年の大魔法使い … 空飛ぶ本（大賢者）
VEHICLES.pegasus.jobs.push('guard_god');
VEHICLES.armor_horse.jobs.push('kenshin');
VEHICLES.baby_dragon.jobs.push('kenshin');
VEHICLES.slime.jobs.push('poke_master');
VEHICLES.book.jobs.push('sennen_mage');
// 第66回 C班: 伝説の職業（総理大臣・会長は 黒い高級車・働き方改革の星は 満員電車〈定時で 帰る 電車〉・あの方は 黒いスポーツカー）
VEHICLES.limo.jobs.push('souri', 'kaichou');
VEHICLES.commuter_train.jobs.push('hatarakikata');
VEHICLES.spy_car.jobs.push('ano_kata');
// 第66回 E2: eスポーツ世界王者・ゲームの神は レーシングカート、楽天ゴールド／ブラックカードマンは 空飛ぶカード、サイキッカー・さいきくすおは 念力ふわり
VEHICLES.kart.jobs.push('esports_king', 'game_god');
VEHICLES.flying_card.jobs.push('gold_cardman', 'black_cardman');
VEHICLES.psy_float.jobs.push('psychicer', 'saiki');
// 第82回 B班: YAIBA の 系統の 乗り物（大きな トラ。絵は client/render/vehicle-r82b.js）
VEHICLES.big_tiger = { name: '大きなトラ', price: 4200, jobs: ['samurai_kid', 'raijin_sword', 'yaiba', 'ryujin_samurai'], desc: 'しまもようの大きなトラ。背中に乗せて、山道もぐんぐん走る。' };
// 第79回: 幻の職業の 乗り物（data/vehicles-phantom.js。その 幻の職業に なった 人の たなに だけ。20000〜30000G）
import { PHANTOM_VEHICLES } from './vehicles-phantom.js'; Object.assign(VEHICLES, PHANTOM_VEHICLES);
// 第82回 A: 犬夜叉の 系統の 乗り物（しっぽが 2本の 大きな ねこ。足もとに ほのお。絵は client/render/vehicle-r82a.js）
VEHICLES.twin_cat = { name: '二またの大ねこ', price: 5200, jobs: ['hanyo_boy', 'tessaiga_user', 'inuyasha', 'bakuryuha'], desc: 'しっぽが2本ある、大きなねこ。足元の炎で、空もかける。' };
// 第83回 B班: ぬ〜べ〜の 系統の 乗り物（古い 先生の 自転車。絵は client/render/vehicle-r83b.js）
VEHICLES.teacher_bike = { name: 'がたがたの先生の自転車', price: 1800, jobs: ['elem_teacher', 'nube', 'jigoku_sensei'], desc: '先生が毎朝のってくる、古い自転車。がたがたゆれるが、まだまだ走る。' };
// 第83回 A班: 封神演義の 系統の 乗り物（空飛ぶ カバ。絵は client/render/vehicle-r83a.js）
VEHICLES.sky_hippo = { name: '空飛ぶカバ', price: 4800, jobs: ['fishing_doshi', 'sennin_doshi', 'taikobo', 'hoshin_gunshi'], desc: 'ふわふわと空にうかぶ、白くてまるいカバ。のんびり屋だけど、頼りになる。' };
// 第84回 B班: らんま1/2 の 系統の 乗り物（パンダ。絵は client/render/vehicle-r84b.js）
VEHICLES.panda = { name: 'パンダ', price: 4600, jobs: ['musabetsu_student', 'ranma', 'hiryu_master'], desc: '白と黒の、大きなパンダ。のっしのっしと歩き、時々「はなまる」の看板を出す。' };
// 第84回 A班: 幽☆遊☆白書の 系統の 乗り物（青い れい界の 鳥。絵は client/render/vehicle-r84a.js）
VEHICLES.rei_bird = { name: '青い霊界の鳥', price: 5000, jobs: ['furyo', 'reikai_tantei', 'yusuke', 'makai_prince'], desc: '卵から生まれた、青くて大きな鳥。「ぷう」と鳴いて、空を高くとぶ。' };
// 第85回 B班: 烈火の炎の 系統の 乗り物（火竜。長い 体が うねる 竜。絵は client/render/vehicle-r85b.js）
VEHICLES.fire_dragon = { name: '火竜', price: 5400, jobs: ['enjutsushi', 'rekka'], desc: '長い体をうねらせて、空を泳ぐ火竜。背中にのると、ほんのりぽかぽかする。' };
// 第85回 A班: スレイヤーズの 系統の 乗り物（子どもの 竜が ひく ごちそうの 荷車。絵は client/render/vehicle-r85a.js）
VEHICLES.feast_cart = { name: 'ごちそうの荷車', price: 4400, jobs: ['tabi_madoshi', 'lina', 'doramata'], desc: '子どもの竜がひく、ごちそうをつんだ荷車。旅の途中でも、いつでも食べられる。' };
// 第86回 B班: 幻の職業の 乗り物（その 幻の職業に なった 人の たなに だけ。絵は client/render/vehicle-r86b.js。data/vehicles-phantom.js と おなじ きまり）
VEHICLES.tenka_ring = { name: '武術会のリング', price: 26000, jobs: ['tenkaichi_king'], phantom: true, desc: '4人の力持ちがかつぐ、武術会のリング。4すみのはたが、風でゆれる。' };
VEHICLES.hippo_stage = { name: '空飛ぶカバの軍師台', price: 27000, jobs: ['chaos_gunshi'], phantom: true, desc: '空飛ぶカバがせおう、軍師の台。白と黒のはたと、作戦の地図がのっている。' };
// 第86回 A班: 幻の職業 2つの 乗り物（大きな白い犬・雷と炎の二ひきの竜。その 幻の職業に なった 人の たなに だけ。絵は client/render/vehicle-r86a.js）
import { R86A_VEHICLES } from './jobs-r86a.js'; Object.assign(VEHICLES, R86A_VEHICLES);
//   もとの 2つの 職業の 乗り物にも 乗れる（ほかの 幻の職業と おなじ。二またの大ねこ・先生の自転車／大きなトラ・火竜）
VEHICLES.twin_cat.jobs.push('yokai_bridge');
VEHICLES.teacher_bike.jobs.push('yokai_bridge');
VEHICLES.big_tiger.jobs.push('ryujin_kenshi');
VEHICLES.fire_dragon.jobs.push('ryujin_kenshi');
// 第98回: きずなの職業の 幻の 乗り物（data/jobs-r98-*.js の vehicle。絵は client/render/kizuna-*.js）と、もとの 2つの 職業の 乗り物
import { KIZUNA_VEHICLES } from './kizuna.js'; Object.assign(VEHICLES, KIZUNA_VEHICLES);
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

// 乗り物屋
export const VEHICLE_SHOP = {
  name: 'ルミナの乗り物屋', keeper: '乗り物屋のハヤテ',
  hello: 'いらっしゃい！ここは乗り物屋だよ。\n走る時に乗れる乗り物を売ってるんだ。\n乗っても速さは同じだけど、気分は最高さ！',
};

// その 人が 1度でも なった 職業（今の 職業も）
export function jobsEver(c) {
  const out = new Set();
  if (c?.job) out.add(c.job);
  if (c?.jobs && typeof c.jobs === 'object') for (const k of Object.keys(c.jobs)) out.add(k);
  return out;
}

// 仲間が なった 事の ある 職業 → その 仲間の 名前（c.companions の みんな。先に いる 人の 名前。まものは 職業が ないので 数えない）
//   「あと 少しで なれる」だけの 職業は 入れない（かくれた 職業の 名前が 先に 見えて しまう）
export function mateJobs(c) {
  const out = new Map();
  for (const m of Array.isArray(c?.companions) ? c.companions : []) {
    const mc = m?.char;
    if (!mc || typeof mc !== 'object' || m.kind === 'monster' || m.species || mc.species) continue;
    for (const j of jobsEver(mc)) if (!out.has(j)) out.set(j, String(mc.name || '仲間'));
  }
  return out;
}

// 仲間の おかげで たなに ある 乗り物 → その 仲間の 名前（自分の 職業で 出る 物・もう 持っている 物は 入れない）
export function vehicleBy(c) {
  const ever = jobsEver(c), mates = mateJobs(c), own = new Set(ownedVehicles(c)), out = {};
  for (const id of VEHICLE_ORDER) {
    const v = VEHICLES[id];
    if (!v.jobs || own.has(id) || v.jobs.some((j) => ever.has(j))) continue;
    const j = v.jobs.find((x) => mates.has(x));
    if (j) out[id] = mates.get(j);
  }
  return out;
}

// たなに 出す 乗り物（ID の ならび）。もう 持っている 物も 出す
export function vehicleShelf(c) {
  const ever = new Set([...jobsEver(c), ...mateJobs(c).keys()]);
  const own = new Set(ownedVehicles(c));
  return VEHICLE_ORDER.filter((id) => {
    const v = VEHICLES[id];
    return !v.jobs || own.has(id) || v.jobs.some((j) => ever.has(j));
  });
}

// 持っている 乗り物（知っている 物だけ。ならびは VEHICLE_ORDER）
export function ownedVehicles(c) {
  const list = Array.isArray(c?.vehicles) ? c.vehicles : [];
  return VEHICLE_ORDER.filter((id) => list.includes(id));
}

// えらんでいる 乗り物（持っていない・知らない 物は null）
export function chosenVehicle(c) {
  const v = c?.vehicle;
  return has(v) && Array.isArray(c.vehicles) && c.vehicles.includes(v) ? v : null;
}

// セーブを 読む ときの 手直し（何回 よんでも おなじ。新しい 項目なので 版は 上げない）
//   ・vehicles は 文字の ならび（かさならない）。知らない 乗り物も けさずに とっておく（あとの 版で 知っている 物に なる かも）
//   ・vehicle は 持っている 物か null
export function cleanVehicles(c) {
  if (!c || typeof c !== 'object' || c.species) return c;
  const list = Array.isArray(c.vehicles) ? c.vehicles.filter((x) => typeof x === 'string' && x.length <= 40) : [];
  c.vehicles = [...new Set(list)];
  if (typeof c.vehicle !== 'string' || !c.vehicles.includes(c.vehicle)) c.vehicle = null;
  return c;
}

// 買う（たなに ある・まだ 持っていない・ゴールドが たりる）。{ ok, text }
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

// えらぶ（null … 乗らない）。{ ok, text }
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

// 今 乗り物の 絵に するか（client/field.js の 自分・ほかの 人）
//   vehicle … えらんでいる 乗り物、running … 走っている（動いている）、
//   ship・air・cart・hidden … 船・大鳥や竜・トロッコ・かくれている（そちらが 先）
//   past … 千年前の マップ（map.past）。第53回: 千年前でも 今までどおり どの 乗り物にも 乗れる（まとめ役が 決めた。前から 乗れていた ので へらさない）
export function rideShown(vehicle, { running = false, ship = false, air = false, cart = false, hidden = false, past = false } = {}) {
  if (!has(vehicle) || !running || ship || air || cart || hidden) return null;
  void past;
  return vehicle;
}
// 千年前でも 乗れるか（メニューの 乗り物の 一らんに 出す）
export const pastRide = (id) => has(id) && !!VEHICLES[id].past;
