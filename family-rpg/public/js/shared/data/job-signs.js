// 職業の 看板技（職業Lv10 の 技）の 表: 全部の 職業に 1つずつ「形・見た目・色・名前」。名前は 本当の 技の 名前を そのまま 出す
//   家族ダンジョンの ミニゲームで いっしょに 使う（横から見る 冒険「竜のとりで」・レース など）。ここには ゲームごとの 動き・長さ・強さは 書かない
//   戦い・技の 表（data/abilities.js・data/jobs.js）は 読むだけ。使い方: jobSign(職業) → { job, form, skin, hue, name }、色は HUES[hue]
import { JOBS } from './jobs.js';
import { ABILITIES } from './abilities.js';

// 形（10種類）: 遊び方の 説明に 出す 短い 言葉
export const FORMS = {
  rush: '前へ突進',
  sweep: '広いなぎはらい',
  shot: 'まっすぐ飛ぶ',
  storm: '画面いっぱい',
  drop: '空から落ちる',
  combo: '連続攻撃',
  heal: '回復と助ける',
  guard: '守りの光',
  stop: '足止め',
  cheer: '応援',
};

// 色 [まん中の 明るい 色, おもな 色, こい 色]
export const HUES = {
  fire: ['#fff0a8', '#ff8a2e', '#d8321e'], red: ['#ffd9cf', '#ff4a4a', '#a31531'], gold: ['#fffbe0', '#ffcf3d', '#c97a12'], bolt: ['#ffffff', '#ffe84a', '#e0a010'],
  light: ['#ffffff', '#fff3a6', '#f2b84a'], green: ['#f0ffd8', '#6fdc6a', '#1f8a4c'], wind: ['#f2fff4', '#8ff0b8', '#2ba57c'], water: ['#eafaff', '#4fb4ff', '#1f5fc4'],
  ice: ['#ffffff', '#a6ecff', '#4a9fe0'], blue: ['#e4f0ff', '#5c94ff', '#2747b8'], steel: ['#ffffff', '#c3d3e6', '#5f7390'], pink: ['#fff0f7', '#ff8ac0', '#c93a86'],
  purple: ['#f6e6ff', '#b678ff', '#6a2cc0'], dark: ['#e6c9ff', '#7a3fd0', '#2a1152'], earth: ['#ffe9c4', '#cf9a5a', '#77492a'],
};

// 職業 → 形。「見た目.色: 職業…」（見た目 … 電車・火の玉・星 など。絵は それぞれの ゲームの 絵の ファイルで）
const LIST = {
  rush: {
    'train.gold': 'dream_stadium', 'train.blue': 'railman train_driver', 'train.red': 'keikyu_driver keikyu_president', 'train.steel': 'shachiku',
    'dash.light': 'highschooler', 'dash.red': 'middleschooler', 'dash.steel': 'spy koan_zero', 'dash.pink': 'plumber', 'dash.gold': 'mario', 'dash.blue': 'neet', 'dash.purple': 'kaito',
    'ship.gold': 'pirate_king', 'beast.earth': 'tamer', 'beast.gold': 'monster_master', 'blade.steel': 'samurai', 'blade.dark': 'assassin', 'blade.light': 'hiten', 'blade.blue': 'tenka_kengou', 'wave.water': 'kappa kappa_king',
  },
  sweep: {
    'blade.red': 'warrior', 'blade.fire': 'battlemaster enbashira hinokami', 'blade.light': 'hero paladin', 'blade.gold': 'shogun abarenbo_shogun sword_saint', 'blade.dark': 'magic_swordsman', 'blade.purple': 'kenshin',
    'blade.steel': 'hitokiri rurouni', 'blade.water': 'kisatsu', 'blade.bolt': 'raijin_sword', 'blade.green': 'samurai_kid', 'blade.blue': 'gamer police', 'blade.wind': 'tessaiga_user',
    'bat.steel': 'ballplayer', 'bat.blue': 'nitoryu', 'bat.gold': 'hall_of_fame', 'slipper.pink': 'saikyo_okan', 'claw.red': 'hanyo_boy', 'dragon.fire': 'ryujin_kenshi',
  },
  shot: {
    'ball.fire': 'mage tabi_madoshi star_chef', 'ball.steel': 'pirate', 'ball.red': 'wizard_student', 'ball.blue': 'reikai_tantei yusuke', 'ball.gold': 'motoyan_keiji', 'ball.dark': 'makai_prince doramata chaos_gunshi',
    'beam.purple': 'archmage dragon_knight', 'beam.blue': 'saiyan', 'beam.bolt': 'ss2 super_hero', 'beam.light': 'grand_magus', 'beam.dark': 'ryumajin', 'beam.red': 'lina',
    'beam.water': 'firefighter hyper_rescue hikeshi_god', 'wave.gold': 'inuyasha', 'wave.red': 'bakuryuha hyakki_taishou', 'dragon.fire': 'enjutsushi', 'disc.wind': 'konoha', 'disc.gold': 'sailor_soldier', 'card.red': 'rakuten_cardman', 'card.gold': 'gold_cardman', 'card.dark': 'black_cardman',
  },
  storm: {
    'bolt.bolt': 'storm_idol loto_hero otenki_caster kishou', 'bolt.dark': 'summoner', 'bolt.pink': 'okan cosmic_okan', 'burst.purple': 'magic_knight', 'burst.dark': 'daikenja maou black_org', 'burst.fire': 'career state_alchemist chaos_creator', 'burst.light': 'touka_madoushi truth_gate',
    'fire.dark': 'chuuni', 'fire.fire': 'rekka hachiryu_hokage', 'wing.dark': 'datenshi', 'wind.wind': 'ninja sennin_doshi', 'wind.red': 'ranma', 'wind.ice': 'hiryu_master', 'wind.blue': 'otenki_shihan', 'wind.steel': 'ryonetsu', 'wind.water': 'facility_genius facility_ai', 'wind.fire': 'kuuchou_master', 'snow.ice': 'snow_queen',
    'sky.water': 'weather_god', 'sky.gold': 'tenkou_tsukai', 'mind.purple': 'esper psychicer', 'mind.pink': 'saiki', 'ray.light': 'galaxy_queen', 'ray.pink': 'sailor_moon', 'ray.green': 'fifth_spirit', 'petal.pink': 'sennen_mage',
  },
  drop: {
    'star.gold': 'star_diva pro_gamer', 'star.blue': 'rosetta', 'star.red': 'm1_champion', 'star.dark': 'black_star', 'fruit.red': 'fruit_idol', 'fire.fire': 'mustache', 'orb.blue': 'ss3', 'orb.red': 'hakaishin', 'orb.light': 'taikobo', 'fist.gold': 'god_hand', 'fist.red': 'rubber', 'fist.pink': 'kinniku_kappa',
    'hammer.gold': 'shacho', 'hammer.earth': 'tatakiage', 'tool.steel': 'setsubiya', 'tool.blue': 'nobu_dora', 'bomb.blue': 'doraemon', 'rock.earth': 'alchemist', 'spike.earth': 'fullmetal', 'fish.blue': 'fishing_doshi', 'ball.red': 'poke_master',
  },
  combo: {
    'fist.gold': 'monk', 'fist.light': 'holyfist', 'fist.red': 'furyo musabetsu_student', 'fist.fire': 'tenkaichi_king', 'fist.blue': 'super_saiyan nika', 'shadow.fire': 'hokage sun_hokage', 'shadow.steel': 'triple_face', 'work.green': 'parttimer', 'work.purple': 'esports_king', 'work.gold': 'game_god', 'card.pink': 'kaito_kid', 'card.blue': 'gekka',
    'blade.steel': 'sword_master', 'blade.gold': 'yaiba', 'blade.green': 'ryujin_samurai', 'blade.light': 'himura',
  },
  heal: { 'light.green': 'priest', 'light.light': 'high_priest', 'light.wind': 'sage', 'moon.gold': 'neo_queen', 'dance.pink': 'performer', 'dish.gold': 'cook five_star_chef', 'cake.pink': 'patissier', 'flower.pink': 'hanakappa', 'flower.gold': 'smap', 'heart.red': 'yokai_bridge' },
  guard: { 'stone.steel': 'guardian', 'light.gold': 'guard_god', 'light.blue': 'elem_teacher', 'beast.light': 'harry' },
  stop: {
    'laugh.gold': 'comedian oogosho', 'word.red': 'homeroom_3b', 'word.blue': 'meitantei', 'word.gold': 'detective_king', 'word.steel': 'bucho', 'magic.purple': 'magician', 'magic.gold': 'fortune', 'song.dark': 'ano_kata', 'cloud.earth': 'oshiri_tantei', 'net.green': 'shonen_tantei', 'voice.blue': 'mimi_robot', 'voice.steel': 'neko_robot', 'coin.red': 'youtuber', 'hand.purple': 'nube pta_kaichou', 'hand.dark': 'jigoku_sensei',
  },
  cheer: {
    'coin.gold': 'salaryman kaichou', 'coin.red': 'streamer top_streamer world_streamer', 'song.pink': 'idol new_kawaii', 'song.gold': 'superstar', 'flag.blue': 'major_leaguer civil_national hoshin_gunshi', 'flag.green': 'civil_local hatarakikata', 'flag.red': 'souri', 'flag.gold': 'kuni_saishou', 'star.gold': 'schoolkid jester', 'star.blue': 'seishain', 'star.pink': 'creator',
  },
};

const T = {};
for (const [form, l] of Object.entries(LIST)) for (const [k, ids] of Object.entries(l)) { const [skin, hue] = k.split('.'); for (const job of ids.split(' ')) T[job] = { job, form, skin, hue }; }
export const JOB_SIGNS = T;
// 看板技の 番号（ABILITIES の id）
export const signOf = (job) => JOBS[job]?.learn?.filter((l) => l[0] === 10).at(-1)?.[1] || null;
// その 職業の 技 { form, skin, hue, name }。表に ない（これから ふえた）職業は「なぎはらい」
const made = new Map();
export function jobSign(job) {
  let q = made.get(job);
  if (!q) made.set(job, (q = { ...(T[job] || { job, form: 'sweep', skin: 'blade', hue: 'gold' }), name: ABILITIES[signOf(job)]?.name || 'とっておき' }));
  return q;
}
