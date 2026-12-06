// 職業データ
//
// tier: 0=基本職 1=上級職 2=超級職 3=伝説の職業 4=幻の職業（第51回。req の 2つを きわめて、data/phantom.js の 条件）
// req:  なるための じょうけん（この 職業を ぜんぶ レベル10＝マスターに する）
// reqAlt: べつの 道（例: 賢者は 遊び人を マスター するだけでも なれる）。[[職業, …], …]
// mods: キャラクターの基本ステータスにかける倍率
// family: 系統（同じ系統どうしは転職ペナルティが軽い）
// learn: [職業レベル, 技ID]（職業レベルは 1〜10）
// perLv: 前は その職業のレベル1つにつき、どの職業でも有効な「ずっと残るボーナス」。第110回 P班 から 強さには 足さない（job-bonus.js の 得意な 強さの もと）
// passive: その職業で いる あいだの とくべつな ちから（train: 勝った たたかいが 何回ぶんの 修行に なるか）
// body: その 体の 人だけ なれる（0=男性 1=女性。look.body が ない 人は 男性 あつかい）
// masc: 男の子（look.body が 1 で ない 人）の ときの 名前・みじかい 名前・かな・説明・神殿の うわさ { name, short, kana, desc, hint }
//   （第33回 美少女戦士・セーラームーン。名前を 出す 所は shared/job-label.js の jobLabel・jobFor を 使う）
//
// 職業レベルは「たたかいに かった かず」で あがる（けいけんちとは べつ）。
// 1回の こうどうで おわって しまう（ワンパンチの）たたかいは、しゅぎょうが はんぶんしか すすまない。

import { applyField27Learn } from './abilities-field27.js?v=4308a04cbc9e';
import { JOB_TAGS } from './job-tags.js?v=4308a04cbc9e';
// 第51回 W: 気象予報士 → お天気キャスター → 天候をあやつる者（jobs-weather.js）
import { WEATHER_JOBS } from './jobs-weather.js?v=4308a04cbc9e';
// 第51回 C3: 幻の職業（宇宙一のおかん・はかいと創造の神・夢のスタジアム鉄道・天候の神。jobs-phantom-c.js）
import { PHANTOM_JOBS_C, PHANTOM_HINTS_C } from './jobs-phantom-c.js?v=4308a04cbc9e';
// 第51回 C1: 幻の職業（海賊王・伝説の超勇者・日の火影・天才しせつ管理者AI）
import { PHANTOM_JOBS_A } from './jobs-phantom-a.js?v=4308a04cbc9e';
// 第51回 C2: 幻の職業（名探てい王・銀河の女王・大魔導王・天下むそうの剣聖）
import { PHANTOM_JOBS_B } from './jobs-phantom-b.js?v=4308a04cbc9e';
// 第66回: 伝説の職業（A〜D班。docs/plan-r66-legend.md）
import { LEGEND_R66A_JOBS, LEGEND_R66A_ORDER } from './jobs-legend-r66a.js?v=4308a04cbc9e';
import { LEGEND_R66A_HINTS } from './jobs-legend-r66a.js?v=4308a04cbc9e';
import { LEGEND_R66B_JOBS, LEGEND_R66B_ORDER } from './jobs-legend-r66b.js?v=4308a04cbc9e';
import { LEGEND_R66C_JOBS, LEGEND_R66C_ORDER } from './jobs-legend-r66c.js?v=4308a04cbc9e';
import { LEGEND_R66D_JOBS, LEGEND_R66D_ORDER } from './jobs-legend-r66d.js?v=4308a04cbc9e';
import { JOBS_R66E1, SUPER_R66E1_ORDER, LEGEND_R66E1_ORDER } from './jobs-r66e1.js?v=4308a04cbc9e';
import { JOBS_R66E2, SUPER_R66E2_ORDER, LEGEND_R66E2_ORDER } from './jobs-r66e2.js?v=4308a04cbc9e';
// 第66回 B班: 伝説の職業の 神殿の うわさ（jobs-legend-r66b.js）
import { LEGEND_R66B_HINTS } from './jobs-legend-r66b.js?v=4308a04cbc9e';
// 第66回 C班の 伝説の職業の 神殿の うわさ
import { LEGEND_R66C_HINTS } from './jobs-legend-r66c.js?v=4308a04cbc9e';
import { LEGEND_R66D_HINTS } from './jobs-legend-r66d.js?v=4308a04cbc9e';
// 第66回 E1班の 神殿の うわさ（jobs-r66e1.js）
import { HINTS_R66E1 } from './jobs-r66e1.js?v=4308a04cbc9e';
import { HINTS_R66E2 } from './jobs-r66e2.js?v=4308a04cbc9e';
// 第82回 A: 犬夜叉の 系統（半ようの少年 → 鉄さいがの使い手 → 犬夜しゃ → ばくりゅうはの大よう。jobs-r82a.js）
import { JOBS_R82A, BASE_R82A_ORDER, ADV_R82A_ORDER, SUPER_R82A_ORDER, LEGEND_R82A_ORDER, HINTS_R82A } from './jobs-r82a.js?v=4308a04cbc9e';
// 第82回 B班: YAIBA の 系統（サムライ小ぞう → 雷神けんの剣士 → ヤイバ → 竜神けんのサムライ。jobs-r82b.js）
import { JOBS_R82B, R82B_ORDERS, HINTS_R82B } from './jobs-r82b.js?v=4308a04cbc9e';
// 第83回 B班: ぬ〜べ〜の 系統（小学校の先生 → れい能力教師ぬ〜べ〜 → おにの手のじごく先生。jobs-r83b.js）
import { JOBS_R83B, R83B_ORDERS, HINTS_R83B } from './jobs-r83b.js?v=4308a04cbc9e';
// 第83回 A班: 封神演義の 系統（つりをする道士 → せん人界の道士 → 太公望 → ほう神の大軍師。jobs-r83a.js）
import { JOBS_R83A, R83A_ORDERS, HINTS_R83A } from './jobs-r83a.js?v=4308a04cbc9e';
// 第84回 B班: らんま1/2 の 系統（無差別格闘流の門下生 → 早おとめ乱馬 → 飛竜しょう天はの達人。jobs-r84b.js）
import { JOBS_R84B, R84B_ORDERS, HINTS_R84B } from './jobs-r84b.js?v=4308a04cbc9e';
// 第84回 A班: 幽☆遊☆白書の 系統（ふりょう → れい界探てい → うら飯ゆう助 → 魔界の王の子。jobs-r84a.js）
import { JOBS_R84A, R84A_ORDERS, HINTS_R84A } from './jobs-r84a.js?v=4308a04cbc9e';
// 第85回 B班: 烈火の炎の 系統（忍者 → 炎術士 → 八竜の炎術士・烈火。jobs-r85b.js）
import { JOBS_R85B, R85B_ORDERS, HINTS_R85B } from './jobs-r85b.js?v=4308a04cbc9e';
// 第85回 A班: スレイヤーズの 系統（大食いの旅の魔道士 → 天才美少女魔道士リナ → ドラまた。jobs-r85a.js）
import { JOBS_R85A, R85A_ORDERS, HINTS_R85A } from './jobs-r85a.js?v=4308a04cbc9e';
// 第86回 B班: 幻の職業「天下一の格闘王」「混とんの大軍師」（jobs-r86b.js）
import { JOBS_R86B, R86B_JOBS, HINTS_R86B } from './jobs-r86b.js?v=4308a04cbc9e';
// 第86回 A班: 幻の職業 人とようかいのかけ橋・竜神の剣士（jobs-r86a.js）
import { JOBS_R86A, R86A_PHANTOM, HINTS_R86A } from './jobs-r86a.js?v=4308a04cbc9e';
// 第98回: きずなの職業（1つ 1ファイル。一覧は kizuna.js。docs/plan-kizuna-jobs.md）
import { KIZUNA, KIZUNA_IDS, kizunaMap } from './kizuna.js?v=4308a04cbc9e';
export const JOB_MAX_LEVEL = 10;
// ワンパンチで おわった（なかまの 1回めの こうどうで かった）たたかいの しゅぎょうの わりあい。ほかの たたかいは まるごと 1回ぶん
export const JOB_EASY_RATE = 0.5;

const W_ALL = ['sword', 'axe', 'dagger', 'spear', 'claw', 'staff', 'fan', 'whip'];

export const JOBS = {
  // ───────────── 基本職 ─────────────
  warrior: {
    id: 'warrior', name: '戦士', kana: 'せんし', short: '戦士', tier: 0, family: 'phys', color: '#d4574e',
    desc: 'たくましい体で仲間を守る。剣の技「大地斬」「海波斬」が得意。',
    mods: { hp: 1.25, mp: 0.6, str: 1.25, def: 1.3, agi: 0.85, mag: 0.4, heal: 0.4 },
    weapons: ['sword', 'axe', 'dagger'], shield: true, armor: ['cloth', 'heavy', 'gi'], helm: true,
    perLv: { hp: 2 },
    learn: [
      [1, 'daichi'], [2, 'kabau'], [3, 'chikaratame'], [4, 'kaiha'], [5, 'kabutowari'],
      [6, 'kuuretsu'], [7, 'majingiri'], [8, 'tsurugimai'], [10, 'tamashii'],
    ],
  },
  monk: {
    id: 'monk', name: '武闘家', kana: 'ぶとうか', short: '武闘', tier: 0, family: 'phys', color: '#e0913a',
    desc: 'とても素早く、行動の順番が早く回ってくる。こぶしの技で会心をねらう。',
    mods: { hp: 1.05, mp: 0.85, str: 1.12, def: 0.9, agi: 1.45, mag: 0.45, heal: 0.4 },
    weapons: ['claw', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { agi: 1 },
    learn: [
      [1, 'seiken'], [2, 'mikawashi'], [3, 'bakuretsu'], [4, 'kamaitachi'], [5, 'kiaitame'],
      [6, 'mouko'], [7, 'mawashigeri'], [9, 'issen'], [10, 'hyakuretsu'],
    ],
  },
  priest: {
    id: 'priest', name: '僧侶', kana: 'そうりょ', short: '僧侶', tier: 0, family: 'magic', color: '#5aa0d8',
    desc: '回復の呪文「ホイミ」で仲間を助ける。パーティーの命づな。',
    mods: { hp: 0.95, mp: 1.2, str: 0.85, def: 1.0, agi: 0.95, mag: 0.8, heal: 1.45 },
    weapons: ['staff', 'spear'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { heal: 1, mp: 0.6 },
    learn: [
      [1, 'hoimi'], [2, 'sukara'], [2, 'kiarii'], [3, 'bagi'], [4, 'mahoton'],
      [5, 'behoimi'], [6, 'zao'], [6, 'sr_seikou'], [7, 'sukuruto'], [8, 'kiariku'], [9, 'bagima'], [10, 'behomara'],
    ],
  },
  mage: {
    id: 'mage', name: '魔法使い', kana: 'まほうつかい', short: '魔法', tier: 0, family: 'magic', color: '#9a6ad0',
    desc: '攻撃呪文「メラ」「ヒャド」で敵をやっつける。行った町へ飛べる「ルーラ」も覚える。体は弱いので守ってもらおう。',
    mods: { hp: 0.8, mp: 1.4, str: 0.7, def: 0.8, agi: 1.0, mag: 1.45, heal: 0.8 },
    weapons: ['staff', 'dagger'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, mp: 0.6 },
    learn: [
      [1, 'mera'], [2, 'hyado'], [2, 'gira'], [2, 'rura'], [3, 'rukani'], [4, 'rariho'],
      [5, 'io'], [6, 'merami'], [7, 'hyadaruko'], [8, 'begirama'], [9, 'iora'], [10, 'merazoma'],
    ],
  },
  performer: {
    id: 'performer', name: '旅芸人', kana: 'たびげいにん', short: '旅芸', tier: 0, family: 'tech', color: '#4fb880',
    desc: 'おどりや歌で仲間を盛り上げる。器用なので、他の職業の技もうまく使える。',
    mods: { hp: 1.0, mp: 1.0, str: 0.95, def: 0.95, agi: 1.15, mag: 1.0, heal: 1.0 },
    weapons: ['dagger', 'fan', 'whip', 'boomerang'], shield: true, armor: ['cloth', 'robe', 'gi'], helm: false,
    perLv: { mp: 0.6, agi: 0.4 },
    versatile: true, // 旅芸人は転職ペナルティが軽い
    learn: [
      [1, 'hustle'], [1, 'pf_hifuki'], [2, 'piorimu'], [3, 'manusa'], [4, 'medapani'], [5, 'baikiruto'],
      [6, 'juggling'], [7, 'ouen'], [8, 'tatakai_uta'], [9, 'pf_tamanori'], [10, 'zameha_dance'],
    ],
  },
  jester: {
    id: 'jester', name: '遊び人', kana: 'あそびにん', short: '遊び', tier: 0, family: 'tech', color: '#b04ad0',
    desc: 'いつも遊んでばかり。何が起こるか分からない技を使い、時々勝手に遊び出す。マスターすると、なんと賢者になれるらしい…',
    mods: { hp: 0.95, mp: 0.9, str: 0.85, def: 0.85, agi: 1.3, mag: 0.95, heal: 0.9 },
    weapons: ['fan', 'whip', 'dagger', 'boomerang', 'none'], shield: false, armor: ['cloth', 'robe', 'gi'], helm: false,
    perLv: { agi: 0.5, mp: 0.4 },
    passive: { goof: 0.08 },
    learn: [
      [1, 'js_asobu'], [2, 'js_gag'], [3, 'js_lucky'], [4, 'js_neru'], [5, 'js_kuchibue'],
      [6, 'js_bakuten'], [7, 'js_kusuguri'], [8, 'js_darts'], [9, 'js_pie'], [10, 'js_miracle'],
    ],
  },
  salaryman: {
    id: 'salaryman', name: '会社員', kana: 'かいしゃいん', short: '会社', tier: 0, family: 'tech', color: '#4a5a7a',
    desc: '毎日がんばる会社員。めいしをわたして報連相でチームを支え、定時ダッシュで戦いからもにげられる。戦いで手に入るお金が少しふえる。',
    mods: { hp: 1.05, mp: 0.9, str: 1.0, def: 1.05, agi: 1.0, mag: 0.9, heal: 1.0 },
    weapons: ['dagger', 'staff', 'fan', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { hp: 1, def: 0.3 },
    passive: { gold: 1.1 },
    learn: [
      [1, 'sm_meishi'], [2, 'sm_horenso'], [2, 'sm_kaban'], [3, 'sm_zangyo'], [4, 'sm_coffee'], [5, 'sm_teiji'],
      [6, 'sm_present'], [7, 'sm_nomikai'], [8, 'sm_eigyo'], [9, 'sm_nouki'], [10, 'sm_bonus'],
    ],
  },
  idol: {
    id: 'idol', name: 'アイドル', kana: 'あいどる', short: 'アイ', tier: 0, family: 'magic', color: '#ff7ab8',
    desc: 'みんなの人気者。歌とダンスで仲間を元気にし、投げキッスで敵をメロメロにする。マスターするとスーパースターになれる。',
    mods: { hp: 0.95, mp: 1.15, str: 0.8, def: 0.9, agi: 1.25, mag: 1.05, heal: 1.25 },
    weapons: ['fan', 'whip', 'staff', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { heal: 0.5, agi: 0.5 },
    learn: [
      [1, 'id_kiss'], [2, 'id_fansa'], [2, 'id_beam'], [3, 'id_wink'], [4, 'id_hightouch'], [5, 'id_center'],
      [6, 'id_penlight'], [6, 'id_shower'], [7, 'id_encore'], [8, 'id_kami'], [9, 'id_dome'], [10, 'id_senkyo'],
    ],
  },
  railman: {
    id: 'railman', name: '鉄道員', kana: 'てつどういん', short: '鉄道', tier: 0, family: 'phys', color: '#2a4a8a',
    desc: '時間を守る鉄道員。指さし確認と非常ブレーキで、戦いの流れをととのえる。体がじょうぶ。きわめると運転士になれる。',
    mods: { hp: 1.2, mp: 1.0, str: 1.1, def: 1.2, agi: 1.0, mag: 0.6, heal: 0.8 },
    weapons: ['fan', 'staff', 'spear', 'none'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { hp: 1, def: 0.5 },
    learn: [
      [1, 'rw_yubisashi'], [2, 'rw_shuppatsu'], [3, 'rw_announce'], [4, 'rw_manin'], [5, 'rw_brake'],
      [6, 'rw_teikoku'], [7, 'rw_kaisou'], [8, 'rw_shinkansen'], [10, 'rw_shuuden'],
    ],
  },
  ballplayer: {
    id: 'ballplayer', name: 'プロ野球選手', kana: 'ぷろやきゅうせんしゅ', short: '野球', tier: 0, family: 'phys', color: '#d85a3a',
    desc: 'プロの野球選手。バットでかっとばし、ごう速球を投げる。たくさん練習するとメジャーリーガーになれる。',
    mods: { hp: 1.15, mp: 1.0, str: 1.2, def: 1.0, agi: 1.15, mag: 0.4, heal: 0.6 },
    weapons: ['bat', 'none'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { str: 0.5, agi: 0.5 },
    learn: [
      [1, 'bb_hit'], [2, 'bb_bunt'], [3, 'bb_fastball'], [4, 'bb_tourui'], [5, 'bb_ouenka'],
      [6, 'bb_headslide'], [7, 'bb_homerun'], [8, 'bb_keien'], [10, 'bb_sayonara'],
    ],
  },

  // ───────────── 上級職（基本職 2つを マスターすると なれる。部長・メジャーリーガーは 1つ） ─────────────
  battlemaster: {
    id: 'battlemaster', name: 'バトルマスター', kana: 'ばとるますたー', short: 'バト', tier: 1, req: ['warrior', 'monk'], family: 'phys', color: '#e0503a',
    desc: '戦いの達人。力も素早さも高く、「もろば斬り」や「むそうぎり」で敵をなぎ倒す。',
    mods: { hp: 1.3, mp: 0.8, str: 1.4, def: 1.15, agi: 1.2, mag: 0.4, heal: 0.4 },
    weapons: ['sword', 'axe', 'spear', 'claw', 'none'], shield: true, armor: ['cloth', 'heavy', 'gi'], helm: true,
    perLv: { str: 1, hp: 1 },
    learn: [[1, 'bm_moroba'], [3, 'bm_musou'], [5, 'bm_otakebi'], [7, 'bm_tension'], [10, 'bm_hakai']],
  },
  paladin: {
    id: 'paladin', name: 'パラディン', kana: 'ぱらでぃん', short: 'パラ', tier: 1, req: ['warrior', 'priest'], family: 'phys', color: '#6a8ad8',
    desc: '聖なる騎士。固い守りで仲間を守り、いやしの光で回復もできる。',
    mods: { hp: 1.4, mp: 0.85, str: 1.1, def: 1.5, agi: 0.8, mag: 0.6, heal: 1.2 },
    weapons: ['sword', 'spear', 'staff'], shield: true, armor: ['cloth', 'heavy', 'robe'], helm: true,
    perLv: { def: 1, hp: 1 },
    learn: [[1, 'pl_daibougyo'], [2, 'pl_seiken'], [3, 'pl_hikari'], [5, 'pl_grandcross'], [7, 'pl_aegis'], [10, 'pl_judgment']],
  },
  magic_knight: {
    id: 'magic_knight', name: '魔法戦士', kana: 'まほうせんし', short: '魔戦', tier: 1, req: ['warrior', 'mage'], family: 'phys', color: '#b05ad0',
    desc: '剣と呪文を合わせて戦う。炎・氷・いかずちの剣と「魔法剣」が使える。',
    mods: { hp: 1.15, mp: 1.05, str: 1.2, def: 1.1, agi: 1.05, mag: 1.2, heal: 0.7 },
    weapons: ['sword', 'dagger', 'staff'], shield: true, armor: ['cloth', 'heavy', 'robe'], helm: true,
    perLv: { str: 0.5, mag: 0.5, mp: 0.4 },
    learn: [[1, 'mk_kaengiri'], [2, 'mk_hyouketsu'], [4, 'mk_inazuma'], [6, 'mk_forcebreak'], [8, 'mk_raiden'], [10, 'mk_burst']],
  },
  pirate: {
    id: 'pirate', name: '海賊', kana: 'かいぞく', short: '海賊', tier: 1, req: ['warrior', 'performer'], family: 'phys', color: '#2a8aa8',
    desc: '海のあらくれ者。「海賊斬り」や「うずしお」で暴れ回り、うたげの歌で仲間を盛り上げる。お宝探しが得意で、戦いで手に入るお金がふえる。',
    mods: { hp: 1.3, mp: 0.7, str: 1.3, def: 1.15, agi: 1.1, mag: 0.8, heal: 0.8 },
    weapons: ['sword', 'axe', 'dagger', 'whip'], shield: true, armor: ['cloth', 'heavy', 'gi'], helm: true,
    perLv: { hp: 1, str: 0.5 },
    passive: { gold: 1.2 },
    learn: [[1, 'pr_kaizokugiri'], [2, 'pr_dokuro'], [3, 'pr_uzushio'], [5, 'pr_ikari'], [7, 'pr_utage'], [8, 'pr_takara'], [10, 'pr_cannon']],
  },
  holyfist: {
    id: 'holyfist', name: '聖拳士', kana: 'せいけんし', short: '聖拳', tier: 1, req: ['monk', 'priest'], family: 'phys', color: '#f2c14e',
    desc: '聖なる光をこぶしに宿す武術家。めいそうで自分のキズも治せる。',
    mods: { hp: 1.15, mp: 0.9, str: 1.2, def: 1.0, agi: 1.35, mag: 0.6, heal: 1.2 },
    weapons: ['claw', 'staff', 'spear', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: false,
    perLv: { agi: 0.5, heal: 0.5 },
    learn: [[1, 'hf_seikou'], [3, 'hf_meisou'], [5, 'hf_mikiri'], [7, 'hf_tenshou'], [10, 'hf_hyakka']],
  },
  ninja: {
    id: 'ninja', name: '忍者', kana: 'にんじゃ', short: '忍者', tier: 1, req: ['monk', 'mage'], family: 'tech', color: '#3a3a6a',
    desc: '影のように素早い。手裏剣と忍法（かとん・風神）で敵をほんろうする。',
    mods: { hp: 0.95, mp: 0.9, str: 1.1, def: 0.85, agi: 1.7, mag: 1.1, heal: 0.6 },
    weapons: ['dagger', 'claw', 'sword', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { agi: 1 },
    learn: [[1, 'nj_shuriken'], [3, 'nj_katon'], [5, 'nj_bunshin'], [7, 'nj_kagenui'], [10, 'nj_fuujin']],
  },
  tamer: {
    id: 'tamer', name: '魔物使い', kana: 'まものつかい', short: '魔物', tier: 1, req: ['monk', 'performer'], family: 'tech', color: '#8a6a3a',
    desc: '魔物と心を通わせる。ムチで戦い、この職業の人がいると魔物が仲間になりやすい。',
    mods: { hp: 1.2, mp: 0.7, str: 1.2, def: 1.05, agi: 1.2, mag: 0.7, heal: 0.9 },
    weapons: ['whip', 'claw', 'axe', 'none'], shield: true, armor: ['cloth', 'gi', 'heavy'], helm: false,
    perLv: { hp: 1, agi: 0.3 },
    passive: { befriend: 1.5 },
    learn: [[1, 'tm_shippu'], [3, 'tm_beast'], [4, 'tm_ranbu'], [5, 'tm_kemono'], [7, 'tm_kizuna'], [10, 'tm_majuu']],
  },
  sage: {
    id: 'sage', name: '賢者', kana: 'けんじゃ', short: '賢者', tier: 1, req: ['priest', 'mage'], reqAlt: [['jester']], family: 'magic', color: '#3fa35a',
    desc: '回復と攻撃、両方の呪文を極めた者。ベホマやマヒャド、移動の呪文ルーラを覚える。',
    mods: { hp: 0.95, mp: 1.5, str: 0.75, def: 0.95, agi: 1.05, mag: 1.4, heal: 1.4 },
    weapons: ['staff', 'spear', 'dagger'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { mp: 1, mag: 0.5, heal: 0.5 },
    learn: [[1, 'sg_behoma'], [1, 'rura'], [3, 'sg_bagikurosu'], [5, 'sg_zaoral'], [7, 'sg_mahyado'], [10, 'sg_inori']],
  },
  superstar: {
    id: 'superstar', name: 'スーパースター', kana: 'すーぱーすたー', short: 'スタ', tier: 1, req: ['priest', 'performer'], reqAlt: [['idol']], family: 'tech', color: '#e46fa8',
    desc: 'みんなのあこがれ。おどりで回復し、スポットライトで敵の目を引きつける。',
    mods: { hp: 1.0, mp: 1.2, str: 0.9, def: 1.0, agi: 1.3, mag: 1.1, heal: 1.3 },
    weapons: ['fan', 'whip', 'dagger', 'boomerang'], shield: true, armor: ['cloth', 'robe', 'gi'], helm: false,
    perLv: { mp: 0.5, heal: 0.5 },
    versatile: true,
    learn: [[1, 'ss_stardance'], [2, 'ss_stardust'], [3, 'ss_spotlight'], [5, 'ss_charm'], [7, 'ss_happy'], [8, 'ss_nova'], [10, 'ss_encore']],
  },
  fortune: {
    id: 'fortune', name: '占い師', kana: 'うらないし', short: '占い', tier: 1, req: ['mage', 'performer'], family: 'magic', color: '#7a4ab8',
    desc: 'タロットカードで運命を動かす。太陽のカードで回復、月のカードでねむらせる。',
    mods: { hp: 0.95, mp: 1.35, str: 0.8, def: 0.95, agi: 1.1, mag: 1.35, heal: 1.1 },
    weapons: ['staff', 'fan', 'dagger'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, mp: 0.5 },
    learn: [[1, 'ft_sun'], [3, 'ft_moon'], [5, 'ft_star'], [7, 'ft_tower'], [10, 'ft_fate']],
  },
  samurai: {
    id: 'samurai', name: 'サムライ', kana: 'さむらい', short: 'サム', tier: 1, req: ['warrior', 'monk'], family: 'phys', color: '#7a2a2a',
    desc: '刀の道をきわめる武士。居合斬りで会心をねらい、みね打ちで敵をたおさずに止められる。ぜに投げはお金を使う大技。',
    mods: { hp: 1.25, mp: 0.6, str: 1.45, def: 1.1, agi: 1.25, mag: 0.5, heal: 0.6 },
    weapons: ['sword', 'spear', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
    perLv: { str: 1, agi: 0.5 },
    learn: [[1, 'sa_iai'], [3, 'sa_mineuchi'], [5, 'sa_tsubame'], [7, 'sa_zeni'], [10, 'sa_ittou']],
  },
  bucho: {
    id: 'bucho', name: '部長', kana: 'ぶちょう', short: '部長', tier: 1, req: ['salaryman'], family: 'tech', color: '#6a5a3a',
    desc: '部下をまとめる管理職。会議で敵をねむらせ、決さいで味方をふるい立たせる。戦いで手に入るお金がもっとふえる。',
    mods: { hp: 1.2, mp: 1.0, str: 1.1, def: 1.2, agi: 0.95, mag: 1.0, heal: 1.1 },
    weapons: ['dagger', 'staff', 'fan', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: false,
    perLv: { hp: 1, def: 0.5 },
    passive: { gold: 1.2 },
    learn: [[1, 'bc_kaigi'], [2, 'bc_golf'], [3, 'bc_kessai'], [5, 'bc_homeru'], [7, 'bc_idou'], [8, 'bc_shucchou'], [10, 'bc_modoshi']],
  },
  major_leaguer: {
    id: 'major_leaguer', name: 'メジャーリーガー', kana: 'めじゃーりーがー', short: 'メジ', tier: 1, req: ['ballplayer'], family: 'phys', color: '#2a5ab8',
    desc: '海の向こうの大リーグで活やくする選手。160キロの球とグランドスラムで敵をおどろかせる。',
    mods: { hp: 1.3, mp: 0.7, str: 1.4, def: 1.1, agi: 1.3, mag: 0.7, heal: 0.9 },
    weapons: ['bat', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
    perLv: { str: 1, agi: 0.5 },
    learn: [[1, 'ml_160'], [3, 'ml_sweeper'], [5, 'ml_challenge'], [7, 'ml_grandslam'], [10, 'ml_worldseries']],
  },

  // ───────────── 超級職（上級職を マスターすると なれる） ─────────────
  dragon_knight: {
    id: 'dragon_knight', name: '竜の騎士', kana: 'りゅうのきし', short: '竜騎', tier: 2, req: ['battlemaster', 'magic_knight'], family: 'phys', color: '#2aa06a',
    desc: '伝説の竜の力を受けついだ戦士。竜闘気をまとい、ギガブレイクとドルオーラを放つ。',
    mods: { hp: 1.45, mp: 0.9, str: 1.5, def: 1.35, agi: 1.25, mag: 1.15, heal: 0.8 },
    weapons: ['sword', 'spear', 'axe', 'claw', 'none'], shield: true, armor: ['cloth', 'heavy', 'gi', 'robe'], helm: true,
    perLv: { str: 1, def: 0.5, hp: 1 },
    learn: [[1, 'dk_aura'], [3, 'dk_gigabreak'], [5, 'dk_crest'], [7, 'dk_ikari'], [10, 'dk_doruora']],
  },
  archmage: {
    id: 'archmage', name: '大魔道士', kana: 'だいまどうし', short: '大魔', tier: 2, req: ['sage', 'magic_knight'], family: 'magic', color: '#5ac880',
    desc: 'あらゆる呪文を極めた魔道士。消滅呪文「メドローア」を使えるただ一つの職業。',
    mods: { hp: 0.95, mp: 1.7, str: 0.75, def: 0.95, agi: 1.1, mag: 1.75, heal: 1.1 },
    weapons: ['staff', 'dagger'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, mp: 1 },
    learn: [[1, 'am_begiragon'], [3, 'am_manaheal'], [5, 'am_ionazun'], [7, 'am_meragaia'], [10, 'am_medroa']],
  },
  high_priest: {
    id: 'high_priest', name: '大神官', kana: 'だいしんかん', short: '大神', tier: 2, req: ['sage', 'paladin'], family: 'magic', color: '#f4e08a',
    desc: '神に選ばれた、いやし手の頂点。ザオリクとベホマズンでパーティーを守りぬく。',
    mods: { hp: 1.1, mp: 1.6, str: 0.8, def: 1.15, agi: 1.0, mag: 1.0, heal: 1.75 },
    weapons: ['staff', 'spear'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { heal: 1, mp: 1 },
    learn: [[1, 'hp_seinaru'], [2, 'hp_holy'], [3, 'hp_zaoriku'], [5, 'hp_bagimuta'], [7, 'hp_behomazun'], [8, 'hp_sabaki'], [10, 'hp_tenshi']],
  },
  god_hand: {
    id: 'god_hand', name: 'ゴッドハンド', kana: 'ごっどはんど', short: 'ゴッ', tier: 2, req: ['battlemaster', 'holyfist'], family: 'phys', color: '#ffb030',
    desc: '神のこぶしを持つ武人の頂点。「神速の拳」と「むそうけん」で敵を打ち砕く。',
    mods: { hp: 1.35, mp: 0.7, str: 1.6, def: 1.2, agi: 1.5, mag: 0.5, heal: 0.9 },
    weapons: ['claw', 'sword', 'axe', 'spear', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
    perLv: { str: 1, agi: 1 },
    learn: [[1, 'gh_shinsoku'], [3, 'gh_tenchi'], [5, 'gh_musou'], [7, 'gh_ikazuchi'], [10, 'gh_godfist']],
  },
  summoner: {
    id: 'summoner', name: '天地雷鳴士', kana: 'てんちらいめいし', short: '天地', tier: 2, req: ['fortune', 'sage'], family: 'magic', color: '#6ab8e8',
    desc: '天地のせいれい「げんま」を呼び出して戦う。最後にはジゴスパークを覚える。',
    mods: { hp: 1.0, mp: 1.6, str: 0.8, def: 1.0, agi: 1.1, mag: 1.6, heal: 1.3 },
    weapons: ['staff', 'fan', 'whip'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, heal: 0.5 },
    learn: [[1, 'sm_ifrit'], [3, 'sm_undine'], [5, 'sm_raijin'], [7, 'sm_kyojin'], [10, 'sm_jigo']],
  },
  magic_swordsman: {
    id: 'magic_swordsman', name: '魔剣士', kana: 'まけんし', short: '魔剣', tier: 2, req: ['magic_knight', 'ninja'], family: 'phys', color: '#6a2a8a',
    desc: '闇の力を剣に宿す剣士。ソウルイーターで敵の命を吸い取る。',
    mods: { hp: 1.25, mp: 1.1, str: 1.45, def: 1.15, agi: 1.25, mag: 1.3, heal: 0.6 },
    weapons: ['sword', 'dagger', 'axe'], shield: true, armor: ['cloth', 'heavy', 'robe'], helm: true,
    perLv: { str: 1, mag: 0.5 },
    learn: [[1, 'ms_dark'], [3, 'ms_soul'], [5, 'ms_jubaku'], [7, 'ms_ankoku'], [10, 'ms_hades']],
  },
  guardian: {
    id: 'guardian', name: 'ガーディアン', kana: 'がーでぃあん', short: 'ガー', tier: 2, req: ['paladin', 'pirate'], family: 'phys', color: '#8a9ab8',
    desc: '仲間のたてとなる守りの頂点。「不動のようさい」でみんなを守る。',
    mods: { hp: 1.6, mp: 0.8, str: 1.15, def: 1.75, agi: 0.8, mag: 0.6, heal: 1.1 },
    weapons: ['spear', 'sword', 'axe'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { def: 1, hp: 2 },
    learn: [[1, 'gd_wall'], [2, 'gd_youzai'], [3, 'gd_bash'], [5, 'gd_protect'], [7, 'gd_iyashi'], [8, 'gd_daichi'], [10, 'gd_fortress']],
  },
  hero: {
    id: 'hero', name: '勇者', kana: 'ゆうしゃ', short: '勇者', tier: 2, req: ['battlemaster', 'sage', 'paladin'], family: 'phys', color: '#3f7fd0',
    desc: 'きずなの紋章に認められた本当の勇者。ギガスラッシュとギガデインで闇をはらう。',
    mods: { hp: 1.4, mp: 1.2, str: 1.35, def: 1.3, agi: 1.2, mag: 1.3, heal: 1.3 },
    weapons: ['sword', 'spear', 'axe', 'staff', 'boomerang'], shield: true, armor: ['cloth', 'heavy', 'robe', 'gi'], helm: true,
    perLv: { hp: 1, str: 0.5, mag: 0.5, heal: 0.5 },
    versatile: true,
    learn: [[1, 'hr_gigaslash'], [3, 'hr_kizuna'], [5, 'hr_inori'], [7, 'hr_gigadein'], [10, 'hr_kizunaken']],
  },
  monster_master: {
    id: 'monster_master', name: 'モンスターマスター', kana: 'もんすたーますたー', short: 'モン', tier: 2, req: ['tamer', 'sage'], family: 'tech', color: '#c8903a',
    desc: '魔物と心を一つにする達人。魔物がとても仲間になりやすく、仲間の魔物も強くなる。',
    mods: { hp: 1.25, mp: 1.1, str: 1.2, def: 1.1, agi: 1.25, mag: 1.0, heal: 1.2 },
    weapons: ['whip', 'claw', 'axe', 'staff', 'none'], shield: true, armor: ['cloth', 'gi', 'heavy'], helm: false,
    perLv: { hp: 1, heal: 0.5 },
    passive: { befriend: 2, monsterBoost: 1.12 },
    learn: [[1, 'mm_whip'], [3, 'mm_iyashi'], [5, 'mm_howl'], [7, 'mm_kizuna'], [8, 'mm_daikoushin'], [10, 'mm_king']],
  },
  star_diva: {
    id: 'star_diva', name: '星の歌姫', kana: 'ほしのうたひめ', short: '歌姫', tier: 2, req: ['superstar', 'fortune'], family: 'magic', color: '#f7a1c4',
    desc: '守り星の歌を歌う歌姫。星の歌でいやし、流星群を降らせる。',
    mods: { hp: 1.05, mp: 1.5, str: 0.8, def: 1.0, agi: 1.35, mag: 1.4, heal: 1.5 },
    weapons: ['fan', 'staff', 'whip'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mp: 1, heal: 0.5 },
    versatile: true,
    learn: [[1, 'sd_song'], [3, 'sd_comet'], [5, 'sd_lullaby'], [7, 'sd_blessing'], [10, 'sd_meteor']],
  },
  sword_master: {
    id: 'sword_master', name: 'ソードマスター', kana: 'そーどますたー', short: '剣聖', tier: 2, req: ['samurai', 'paladin', 'magic_knight'], family: 'phys', color: '#c8d0f0',
    desc: 'あらゆる剣技をきわめた剣聖。聖なる剣・よろいをくだく剣・闇の剣を自在にあやつる、剣の頂点。',
    mods: { hp: 1.55, mp: 1.1, str: 1.65, def: 1.45, agi: 1.3, mag: 1.0, heal: 1.0 },
    weapons: ['sword', 'dagger'], shield: true, armor: ['cloth', 'heavy', 'gi'], helm: true,
    perLv: { str: 1, def: 0.5, hp: 1 },
    learn: [[1, 'swm_seiken'], [3, 'swm_haken'], [5, 'swm_ankoku'], [7, 'swm_raijin'], [10, 'swm_zenken']],
  },
  shogun: {
    id: 'shogun', name: '将軍', kana: 'しょうぐん', short: '将軍', tier: 2, req: ['samurai', 'ninja'], family: 'phys', color: '#c8a040',
    desc: 'サムライと忍びをしたがえる天下人。大号令で仲間をひきい、天下一の太刀をふるう。',
    mods: { hp: 1.5, mp: 0.9, str: 1.55, def: 1.35, agi: 1.35, mag: 0.8, heal: 0.9 },
    weapons: ['sword', 'spear', 'dagger', 'none'], shield: true, armor: ['cloth', 'gi', 'heavy'], helm: true,
    perLv: { str: 1, hp: 1 },
    learn: [[1, 'sg_gorei'], [2, 'sg_ikkiuchi'], [3, 'sg_kagemusha'], [5, 'sg_oniwaban'], [7, 'sg_gunbai'], [10, 'sg_tenka']],
  },
  shacho: {
    id: 'shacho', name: '社長', kana: 'しゃちょう', short: '社長', tier: 2, req: ['bucho'], family: 'tech', color: '#3a3a4a',
    desc: '会社のトップ。ツルの一声で仲間がすぐに動き、大型買収で敵をお金に変える。戦いで手に入るお金がたくさんふえる。',
    mods: { hp: 1.6, mp: 1.4, str: 1.25, def: 1.4, agi: 1.1, mag: 1.0, heal: 1.0 },
    weapons: ['dagger', 'staff', 'fan', 'sword', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: false,
    perLv: { hp: 1, mp: 0.5, def: 0.5 },
    passive: { gold: 1.5 },
    learn: [[1, 'sh_tsuru'], [2, 'sh_jet'], [3, 'sh_meirei'], [5, 'sh_kabunushi'], [7, 'sh_baishu'], [8, 'sh_oneman'], [10, 'sh_topdown']],
  },
  nitoryu: {
    id: 'nitoryu', name: '二刀流スター', kana: 'にとうりゅうすたー', short: '二刀', tier: 2, req: ['major_leaguer'], family: 'phys', color: '#c83a3a',
    desc: '投げても打っても世界一。「二刀流」で続けて動き、「リアル二刀流」で敵全体をなぎはらう、野球の頂点。',
    mods: { hp: 1.55, mp: 1.1, str: 1.55, def: 1.3, agi: 1.45, mag: 1.0, heal: 1.0 },
    weapons: ['bat', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
    perLv: { str: 1, agi: 1 },
    learn: [[1, 'nt_nitoryu'], [3, 'nt_5050'], [5, 'nt_nemuri'], [7, 'nt_mvp'], [10, 'nt_real']],
  },

  // ───────────── 学校の 職業（小学生 → 中学生 → 高校生）。のびざかりで 職業レベルが 上がりやすい ─────────────
  schoolkid: {
    id: 'schoolkid', name: '小学生', kana: 'しょうがくせい', short: '小学', tier: 0, family: 'tech', color: '#f2c84e',
    desc: '元気いっぱいの小学生。すばしっこくて運がよく、のびざかりなので職業レベルが上がりやすい。ランドセルアタックやリコーダー、じゃんけんで戦う。',
    mods: { hp: 0.9, mp: 1.0, str: 0.9, def: 0.85, agi: 1.35, mag: 0.85, heal: 1.0 },
    weapons: ['sword', 'staff', 'boomerang', 'none'], shield: true, armor: ['cloth', 'gi'], helm: false,
    perLv: { hp: 1, agi: 0.4, str: 0.3 },
    passive: { train: 1.25 },
    learn: [
      [1, 'es_randoseru'], [2, 'es_aisatsu'], [3, 'es_recorder'], [4, 'es_kyushoku'], [5, 'es_kakekko'],
      [6, 'es_janken'], [7, 'es_odama'], [8, 'es_dodge'], [10, 'es_yume'],
    ],
  },
  middleschooler: {
    id: 'middleschooler', name: '中学生', kana: 'ちゅうがくせい', short: '中学', tier: 1, req: ['schoolkid'], family: 'tech', color: '#3a4a7a',
    desc: '部活にテストに大いそがしの中学生。特訓で強くなり、合唱コンクールで仲間をいやす。職業レベルが上がりやすい。',
    mods: { hp: 1.1, mp: 1.0, str: 1.15, def: 1.0, agi: 1.3, mag: 1.0, heal: 1.0 },
    weapons: ['sword', 'staff', 'bat', 'boomerang', 'none'], shield: true, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { str: 0.5, agi: 0.5 },
    passive: { train: 1.25 },
    learn: [[1, 'jh_bukatsu'], [2, 'jh_smash'], [3, 'jh_test'], [5, 'jh_hankou'], [7, 'jh_gassho'], [10, 'jh_zenkoku']],
  },
  highschooler: {
    id: 'highschooler', name: '高校生', kana: 'こうこうせい', short: '高校', tier: 2, req: ['middleschooler'], family: 'tech', color: '#4a7ad0',
    desc: '青春まっただ中の高校生。青春アタックで敵を打ちくだき、文化祭で仲間をもり上げる。何でもこなせる、学校の職業の頂点。',
    mods: { hp: 1.4, mp: 1.2, str: 1.35, def: 1.25, agi: 1.45, mag: 1.0, heal: 1.2 },
    weapons: ['sword', 'staff', 'bat', 'boomerang', 'none'], shield: true, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { hp: 1, str: 0.5, agi: 0.5, def: 0.5 },
    passive: { train: 1.25 },
    learn: [[1, 'hs_seishun'], [3, 'hs_bunkasai'], [5, 'hs_shuugaku'], [7, 'hs_yuujou'], [10, 'hs_mirai']],
  },

  // ───────────── 公務員の 職業（地方公務員 → 国家公務員 → キャリア組）。町と 国を 守る ささえ役 ─────────────
  civil_local: {
    id: 'civil_local', name: '地方公務員', kana: 'ちほうこうむいん', short: '地方', tier: 0, family: 'tech', color: '#5a8a6a',
    desc: '町のために働く公務員。防災訓練で仲間を守り、窓口対応や通行止めで敵の動きを止める。体がじょうぶ。',
    mods: { hp: 1.15, mp: 1.0, str: 0.95, def: 1.2, agi: 0.9, mag: 0.85, heal: 1.05 },
    weapons: ['dagger', 'staff', 'spear', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: true,
    perLv: { def: 0.5, heal: 0.5 },
    learn: [
      [1, 'lc_madoguchi'], [2, 'lc_bousai'], [3, 'lc_josetsu'], [4, 'lc_jumin'], [5, 'lc_tsuukou'],
      [6, 'lc_yurukyara'], [7, 'lc_takidashi'], [8, 'lc_shorui'], [9, 'lc_kouhou'], [10, 'lc_machiokoshi'],
    ],
  },
  civil_national: {
    id: 'civil_national', name: '国家公務員', kana: 'こっかこうむいん', short: '国家', tier: 1, req: ['civil_local'], family: 'tech', color: '#2a5a4a',
    desc: '国のために働く公務員。法律の力で敵の呪文をふうじ、予算会議で仲間のMPを回復する。ハンコの連打も得意。',
    mods: { hp: 1.2, mp: 1.1, str: 1.0, def: 1.3, agi: 0.95, mag: 1.05, heal: 1.15 },
    weapons: ['dagger', 'staff', 'spear', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: true,
    perLv: { def: 1, mp: 0.5 },
    learn: [[1, 'nc_houritsu'], [2, 'nc_roppou'], [3, 'nc_yosan'], [5, 'nc_kisha'], [7, 'nc_hanko'], [10, 'nc_project']],
  },
  career: {
    id: 'career', name: 'キャリア組', kana: 'きゃりあぐみ', short: 'キャ', tier: 2, req: ['civil_national'], family: 'tech', color: '#1e2a3a',
    desc: '国を動かすエリート公務員。政策決定で仲間を強くし、危機管理でみんなを守る。最後は大改革で敵をふきとばす。',
    mods: { hp: 1.5, mp: 1.5, str: 1.15, def: 1.4, agi: 1.05, mag: 1.25, heal: 1.0 },
    weapons: ['dagger', 'staff', 'spear', 'sword', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: true,
    perLv: { def: 1, mp: 0.5, heal: 0.5 },
    learn: [[1, 'cr_seisaku'], [2, 'cr_ronpa'], [3, 'cr_nemawashi'], [5, 'cr_kiki'], [7, 'cr_houkaisei'], [8, 'cr_hakusho'], [10, 'cr_daikaikaku']],
  },

  // ───────────── 町の みかた（地方公務員と 戦士・僧侶を マスターすると なれる） ─────────────
  police: {
    id: 'police', name: '警察官', kana: 'けいさつかん', short: '警察', tier: 1, req: ['civil_local', 'warrior'], family: 'phys', color: '#2a3a7a',
    desc: '町の平和を守るおまわりさん。「たいほだ！」で敵を動けなくし、職務質問で持ち物をあずかる。正義の一撃は強力。',
    mods: { hp: 1.3, mp: 0.7, str: 1.3, def: 1.3, agi: 1.1, mag: 0.55, heal: 0.75 },
    weapons: ['sword', 'staff', 'spear', 'none'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { def: 1, str: 0.5 },
    learn: [[1, 'po_taiho'], [2, 'po_keibou'], [3, 'po_shokumu'], [5, 'po_koutsuu'], [7, 'po_patocar'], [10, 'po_seigi']],
  },
  firefighter: {
    id: 'firefighter', name: '消防士', kana: 'しょうぼうし', short: '消防', tier: 1, req: ['civil_local', 'priest'], family: 'phys', color: '#c83a2a',
    desc: '火事と事故から町を守る。放水で炎の敵をけし、救急手当や救助で仲間を助ける。体がとてもじょうぶ。',
    mods: { hp: 1.4, mp: 0.85, str: 1.2, def: 1.25, agi: 0.95, mag: 0.6, heal: 1.2 },
    weapons: ['axe', 'spear', 'staff', 'none'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { hp: 1, heal: 0.5 },
    learn: [[1, 'ff_housui'], [3, 'ff_teate'], [5, 'ff_kyujo'], [7, 'ff_hinoyoujin'], [8, 'ff_hashigo'], [10, 'ff_issei']],
  },

  // ───────────── スーパースターの 先（体で なれる 職業が ちがう） ─────────────
  fruit_idol: {
    id: 'fruit_idol', name: 'フルーツジッパー', kana: 'ふるーつじっぱー', short: 'フル', tier: 2, req: ['superstar'], body: 1, family: 'magic', color: '#ff6aa8',
    desc: '女性だけがなれる、フルーツみたいにカラフルでかわいいアイドル。ミックスジュースでみんなをいやし、フルーツバスケットで敵を大さわぎさせる。',
    mods: { hp: 1.05, mp: 1.45, str: 0.85, def: 1.0, agi: 1.45, mag: 1.35, heal: 1.45 },
    weapons: ['fan', 'whip', 'staff', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { heal: 0.5, agi: 0.5, mp: 0.5 },
    versatile: true,
    learn: [[1, 'fz_juice'], [2, 'fz_cherry'], [3, 'fz_banana'], [5, 'fz_basket'], [7, 'fz_tropical'], [8, 'fz_pine'], [10, 'fz_meteor']],
  },
  storm_idol: {
    id: 'storm_idol', name: 'アラシ', kana: 'あらし', short: 'アラ', tier: 2, req: ['superstar'], body: 0, family: 'magic', color: '#3a8ad8',
    desc: '男性だけがなれる、嵐のようにかっこいいアイドル。旋風ステップで敵をきりさき、5人のハーモニーでみんなをいやす。',
    mods: { hp: 1.15, mp: 1.4, str: 1.1, def: 1.05, agi: 1.45, mag: 1.35, heal: 1.2 },
    weapons: ['fan', 'whip', 'staff', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, agi: 0.5, mp: 0.5 },
    versatile: true,
    learn: [[1, 'ar_senpu'], [2, 'ar_spin'], [3, 'ar_manazashi'], [5, 'ar_harmony'], [7, 'ar_stage'], [8, 'ar_inazuma'], [10, 'ar_live']],
  },

  // ───────────── 鉄道の 職業（鉄道員 → 運転士 → 京急の運転士） ─────────────
  train_driver: {
    id: 'train_driver', name: '運転士', kana: 'うんてんし', short: '運転', tier: 1, req: ['railman'], family: 'phys', color: '#3a5a9a',
    desc: '白い手ぶくろで電車を動かす運転士。警笛で敵をおどろかせ、連結した車両で体当たりする。安全運転で仲間も守る。',
    mods: { hp: 1.3, mp: 0.9, str: 1.25, def: 1.3, agi: 1.1, mag: 0.75, heal: 0.95 },
    weapons: ['fan', 'staff', 'spear', 'none'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { hp: 1, def: 0.5, str: 0.5 },
    learn: [[1, 'dv_kiteki'], [3, 'dv_anzen'], [5, 'dv_tsuuka'], [7, 'dv_renketsu'], [10, 'dv_saikou']],
  },
  keikyu_driver: {
    id: 'keikyu_driver', name: '京急の運転士', kana: 'けいきゅうのうんてんし', short: '京急', tier: 2, req: ['train_driver'], family: 'phys', color: '#d8202c',
    desc: '赤い電車を120キロで走らせる、京急の運転士。歌う電車の音で仲間をはげまし、がんじょうな先頭車でみんなを守る。鉄道の職業の頂点。',
    mods: { hp: 1.45, mp: 1.05, str: 1.45, def: 1.4, agi: 1.4, mag: 0.9, heal: 1.05 },
    weapons: ['fan', 'staff', 'spear', 'sword', 'none'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { hp: 1, str: 0.5, agi: 0.5, def: 0.5 },
    learn: [[1, 'kq_doremi'], [3, 'kq_120'], [5, 'kq_sentou'], [7, 'kq_daiya'], [8, 'kq_renketsu'], [10, 'kq_kaitoku']],
  },

  // ───────────── 料理の 職業（料理人 → パティシエ → 三ツ星シェフ）。攻撃も 回復も できる ─────────────
  cook: {
    id: 'cook', name: '料理人', kana: 'りょうりにん', short: '料理', tier: 0, family: 'tech', color: '#d8cfb8',
    desc: '料理のうでで仲間を元気にする。包丁さばきで切りつけ、強火で焼き、あったかいスープでじわじわ回復させる。',
    mods: { hp: 1.1, mp: 1.0, str: 1.05, def: 1.0, agi: 1.0, mag: 0.9, heal: 1.2 },
    weapons: ['dagger', 'axe', 'staff'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { hp: 1, heal: 0.5 },
    learn: [
      [1, 'ck_houchou'], [2, 'ck_soup'], [3, 'ck_tsuyobi'], [4, 'ck_spice'], [5, 'ck_stamina'],
      [6, 'ck_mijin'], [7, 'ck_tsumami'], [8, 'ck_flambe'], [10, 'ck_fullcourse'],
    ],
  },
  patissier: {
    id: 'patissier', name: 'パティシエ', kana: 'ぱてぃしえ', short: 'パテ', tier: 1, req: ['cook'], family: 'tech', color: '#f4a6c0',
    desc: 'あまいおかしの職人。ケーキで仲間をいやし、クリームやアメで敵をこまらせる。',
    mods: { hp: 1.05, mp: 1.2, str: 0.95, def: 1.0, agi: 1.2, mag: 1.15, heal: 1.35 },
    weapons: ['fan', 'dagger', 'staff'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { heal: 0.5, mp: 0.5 },
    learn: [[1, 'pa_cream'], [2, 'pa_candy'], [3, 'pa_cake'], [4, 'pa_fondue'], [5, 'pa_macaron'], [7, 'pa_sugar'], [8, 'pa_kaori'], [10, 'pa_wedding']],
  },
  star_chef: {
    id: 'star_chef', name: '三ツ星シェフ', kana: 'みつぼししぇふ', short: 'シェ', tier: 2, req: ['patissier'], family: 'tech', color: '#f2d06a',
    desc: '世界一の料理人。鉄人の包丁さばきと炎のフライパンで敵をたおし、三ツ星のフルコースで仲間を元気にする。料理の職業の頂点。',
    mods: { hp: 1.3, mp: 1.3, str: 1.3, def: 1.15, agi: 1.25, mag: 1.3, heal: 1.45 },
    weapons: ['dagger', 'axe', 'fan', 'staff'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { hp: 1, str: 0.5, heal: 0.5 },
    learn: [[1, 'sc_tetsujin'], [2, 'sc_ajimi'], [3, 'sc_honoo'], [5, 'sc_osusume'], [7, 'sc_fullcourse'], [10, 'sc_kyuukyoku']],
  },

  // ───────────── 仕事の 職業（アルバイト → 正社員 → たたき上げ社長）。戦いで 手に入る お金が ふえる ─────────────
  parttimer: {
    id: 'parttimer', name: 'アルバイト', kana: 'あるばいと', short: 'バイ', tier: 0, family: 'tech', color: '#3aa86a',
    desc: 'いろいろなお店で働くアルバイト。ダンボール運びやレジうちで敵と戦い、シフトの交代で仲間を助ける。戦いで手に入るお金が少しふえる。',
    mods: { hp: 1.05, mp: 0.85, str: 1.05, def: 1.0, agi: 1.15, mag: 0.85, heal: 0.95 },
    weapons: ['dagger', 'staff', 'none'], shield: true, armor: ['cloth', 'robe', 'gi'], helm: false,
    perLv: { hp: 1, agi: 0.5 },
    passive: { gold: 1.1 },
    learn: [
      [1, 'ab_danboru'], [2, 'ab_irasshai'], [3, 'ab_reji'], [4, 'ab_makanai'], [5, 'ab_shift'],
      [6, 'ab_shinadashi'], [7, 'ab_yakin'], [8, 'ab_tenchou'], [9, 'ab_kaikin'], [10, 'ab_nenmatsu'],
    ],
  },
  seishain: {
    id: 'seishain', name: '正社員', kana: 'せいしゃいん', short: '社員', tier: 1, req: ['parttimer'], family: 'tech', color: '#6a7a8a',
    desc: 'アルバイトから正社員になった、たよれる仕事人。有給休かでしっかり回復し、朝礼でチームをまとめる。戦いで手に入るお金がふえる。',
    mods: { hp: 1.25, mp: 1.0, str: 1.2, def: 1.2, agi: 1.1, mag: 0.95, heal: 1.05 },
    weapons: ['dagger', 'staff', 'sword', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: false,
    perLv: { hp: 1, str: 0.5, def: 0.5 },
    passive: { gold: 1.2 },
    learn: [[1, 'se_shainsho'], [2, 'se_chourei'], [3, 'se_yukyu'], [5, 'se_project'], [7, 'se_fukuri'], [8, 'se_ookuchi'], [10, 'se_shusse']],
  },
  tatakiage: {
    id: 'tatakiage', name: 'たたき上げ社長', kana: 'たたきあげしゃちょう', short: 'たた', tier: 2, req: ['seishain'], family: 'tech', color: '#3a6a3a',
    desc: 'アルバイトから会社を作るまでのぼりつめた社長。現場できたえた体で先頭に立ち、どんなピンチでもふんばる。戦いで手に入るお金がとてもふえる。',
    mods: { hp: 1.45, mp: 1.15, str: 1.45, def: 1.35, agi: 1.2, mag: 1.05, heal: 1.15 },
    weapons: ['dagger', 'staff', 'sword', 'axe', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy', 'gi'], helm: true,
    perLv: { hp: 1, str: 1 },
    passive: { gold: 1.4 },
    learn: [[1, 'tk_genba'], [3, 'tk_konjou'], [5, 'tk_zensha'], [7, 'tk_satsutaba'], [8, 'tk_ryokou'], [10, 'tk_tatakiage']],
  },

  // ───────────── お笑いの 職業（旅芸人・遊び人 → お笑い芸人 → M-1王者）。笑いで 敵の 動きを 止める ─────────────
  comedian: {
    id: 'comedian', name: 'お笑い芸人', kana: 'おわらいげいにん', short: '芸人', tier: 1, req: ['performer'], reqAlt: [['jester']], family: 'tech', color: '#f2b83a',
    desc: 'みんなを笑わせるプロの芸人。ボケとツッコミで敵のペースをくずし、笑いで仲間を元気にする。旅芸人か遊び人をきわめるとなれる。',
    mods: { hp: 1.1, mp: 1.1, str: 1.0, def: 1.0, agi: 1.3, mag: 1.15, heal: 1.1 },
    weapons: ['fan', 'staff', 'whip', 'boomerang', 'none'], shield: false, armor: ['cloth', 'robe', 'gi'], helm: false,
    perLv: { agi: 0.5, mp: 0.5 },
    versatile: true,
    learn: [[1, 'cm_tsukkomi'], [2, 'cm_boke'], [3, 'cm_gag'], [5, 'cm_conte'], [7, 'cm_warai'], [8, 'cm_monomane'], [10, 'cm_bakushou']],
  },
  m1_champion: {
    id: 'm1_champion', name: 'M-1王者', kana: 'えむわんおうじゃ', short: 'M1', tier: 2, req: ['comedian'], family: 'tech', color: '#e0b030',
    desc: '日本一のまんざい師。マシンガントークで敵をまくし立て、伝説のツッコミでどんな強がりもくずす。笑いの頂点。',
    mods: { hp: 1.25, mp: 1.3, str: 1.2, def: 1.15, agi: 1.45, mag: 1.35, heal: 1.25 },
    weapons: ['fan', 'staff', 'whip', 'boomerang', 'none'], shield: false, armor: ['cloth', 'robe', 'gi'], helm: false,
    perLv: { agi: 0.5, mag: 0.5, mp: 0.5 },
    versatile: true,
    learn: [[1, 'm1_machinegun'], [3, 'm1_densetsu'], [5, 'm1_neta'], [7, 'm1_kansei'], [10, 'm1_yuushou']],
  },

  // ───────────── 大賢者（賢者を きわめた 者） ─────────────
  daikenja: {
    id: 'daikenja', name: '大賢者', kana: 'だいけんじゃ', short: '大賢', tier: 2, req: ['sage'], family: 'magic', color: '#4a4ab8',
    desc: '回復と攻撃の呪文をすべてきわめた、賢者の頂点。のこりのMPを全て解き放つ呪文「マダンテ」を使える、ただ一つの職業。',
    mods: { hp: 1.0, mp: 1.75, str: 0.75, def: 1.0, agi: 1.15, mag: 1.7, heal: 1.7 },
    weapons: ['staff', 'spear', 'dagger'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { mp: 1, mag: 0.5, heal: 0.5 },
    learn: [[1, 'dz_mahyadedos'], [2, 'dz_ishi'], [3, 'dz_zaoriku'], [5, 'dz_iogurande'], [7, 'dz_behomazun'], [8, 'dz_satori'], [10, 'dz_madante']],
  },

  // ───────────── 伝説の 職業（勇者と、ほかの 超級職 2つを マスターすると なれる） ─────────────
  // reqSuper: req の ほかに、マスターしている 超級職の かず
  loto_hero: {
    id: 'loto_hero', name: 'ロトの勇者', kana: 'ろとのゆうしゃ', short: 'ロト', tier: 3, req: ['hero'], reqSuper: 2, family: 'phys', color: '#2a5ad8',
    desc: '伝説の勇者ロトの名をつぐ者。勇者と、ほかの2つの超級職をきわめた者だけがなれる。ミナデインやロトの剣技で、どんな闇も切りひらく。',
    mods: { hp: 1.55, mp: 1.35, str: 1.55, def: 1.45, agi: 1.35, mag: 1.45, heal: 1.45 },
    weapons: ['sword', 'spear', 'axe', 'staff', 'boomerang'], shield: true, armor: ['cloth', 'heavy', 'robe', 'gi'], helm: true,
    perLv: { hp: 2, str: 1, mag: 0.5, heal: 0.5 },
    versatile: true,
    learn: [[1, 'lt_ken'], [3, 'lt_shirushi'], [5, 'lt_inori'], [7, 'lt_gigacross'], [9, 'lt_kizuna'], [10, 'lt_minadein']],
  },

  // ───────────── 2026年10月（第21回）の 新しい 職業（技は abilities-jobs4.js） ─────────────
  // ニート → 中二病 → ダ天使
  neet: {
    id: 'neet', name: 'ニート', kana: 'にーと', short: 'ニート', tier: 0, family: 'tech', color: '#7a8aa0',
    desc: '家でゴロゴロしているのが大すき。まくら投げやネットの知識で戦う。何もしていないようで、職業レベルがとても上がりやすい。',
    mods: { hp: 0.95, mp: 1.0, str: 0.9, def: 0.9, agi: 0.9, mag: 1.0, heal: 0.95 },
    weapons: ['fan', 'staff', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { hp: 1, mp: 0.5 },
    passive: { train: 1.5 },
    learn: [
      [1, 'ne_makura'], [2, 'ne_gorogoro'], [3, 'ne_potechi'], [4, 'ne_yofukashi'], [5, 'ne_honki'],
      [6, 'ne_guguru'], [7, 'ne_nidone'], [8, 'ne_jersey'], [10, 'ne_ippatsu'],
    ],
  },
  chuuni: {
    id: 'chuuni', name: '中二病', kana: 'ちゅうにびょう', short: '中二', tier: 1, req: ['neet'], family: 'magic', color: '#3a1a3a',
    desc: '自分には特別な力があると信じている。ふう印されし右手やしっ黒の炎（本人いわく）で戦う。思いこみの力で、本当に魔力が強い。',
    mods: { hp: 0.95, mp: 1.25, str: 1.05, def: 0.85, agi: 1.15, mag: 1.35, heal: 0.8 },
    weapons: ['sword', 'staff', 'fan'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, mp: 0.5 },
    learn: [[1, 'cu_migite'], [2, 'cu_jakigan'], [4, 'cu_kokuen'], [5, 'cu_note'], [6, 'cu_kurorekishi'], [8, 'cu_wagana'], [10, 'cu_judgment']],
  },
  datenshi: {
    id: 'datenshi', name: 'ダ天使', kana: 'だてんし', short: 'ダ天', tier: 2, req: ['chuuni'], family: 'magic', color: '#2a1a40',
    desc: '天から落ちた（と自分で言っている）天使。黒い羽根と闇の光で敵をうち、天使のほほえみで仲間をいやす。',
    mods: { hp: 1.05, mp: 1.4, str: 1.0, def: 1.0, agi: 1.3, mag: 1.6, heal: 1.25 },
    weapons: ['staff', 'sword', 'fan'], shield: false, armor: ['robe', 'cloth'], helm: false,
    perLv: { mag: 1, mp: 0.5 },
    learn: [[1, 'dt_hane'], [3, 'dt_hohoemi'], [5, 'dt_keiyaku'], [7, 'dt_ochita'], [8, 'dt_tsubasa'], [10, 'dt_darkangel']],
  },

  // サイヤ人 → スーパーサイヤ人 → スーパーサイヤ人2 → スーパーサイヤ人3（伝説の職業）
  saiyan: {
    id: 'saiyan', name: 'サイヤ人', kana: 'さいやじん', short: 'サイヤ', tier: 0, family: 'phys', color: '#2a3a8a',
    desc: '戦いが大すきな戦闘民族。気だんやかめはめ波で戦う。きたえるほど強くなり、いつか金色にかがやくという。',
    mods: { hp: 1.15, mp: 1.0, str: 1.25, def: 1.0, agi: 1.2, mag: 0.4, heal: 0.4 },
    weapons: ['claw', 'none'], shield: false, armor: ['gi', 'cloth'], helm: false,
    perLv: { str: 0.5, hp: 1 },
    learn: [
      [1, 'sy_kidan'], [2, 'sy_kiai'], [3, 'sy_renzoku'], [4, 'sy_taiyou'], [5, 'sy_kamehameha'],
      [6, 'sy_bukuu'], [7, 'sy_ozaru'], [8, 'sy_rush'], [10, 'sy_bigbang'],
    ],
  },
  super_saiyan: {
    id: 'super_saiyan', name: 'スーパーサイヤ人', kana: 'すーぱーさいやじん', short: 'SS', tier: 1, req: ['saiyan'], family: 'phys', color: '#e8c020',
    desc: 'サイヤ人がいかりで目ざめた、金色のすがた。かみがさか立ち、力も速さもはね上がる。',
    mods: { hp: 1.3, mp: 0.9, str: 1.45, def: 1.15, agi: 1.35, mag: 0.55, heal: 0.55 },
    weapons: ['claw', 'none'], shield: false, armor: ['gi', 'cloth'], helm: false,
    perLv: { str: 1, agi: 0.5 },
    learn: [[1, 'sz_kame'], [2, 'sz_aura'], [4, 'sz_kikouha'], [5, 'sz_zanzou'], [6, 'sz_ikari'], [8, 'sz_final'], [10, 'sz_renzoku']],
  },
  ss2: {
    id: 'ss2', name: 'スーパーサイヤ人2', kana: 'すーぱーさいやじんつー', short: 'SS2', tier: 2, req: ['super_saiyan'], family: 'phys', color: '#f0d040',
    desc: 'スーパーサイヤ人をこえたすがた。体のまわりを青いいなずまが走る。雷の力をまとった技で戦う。',
    mods: { hp: 1.4, mp: 0.95, str: 1.6, def: 1.25, agi: 1.5, mag: 0.6, heal: 0.65 },
    weapons: ['claw', 'none'], shield: false, armor: ['gi', 'cloth'], helm: false,
    perLv: { str: 1, agi: 1 },
    learn: [[1, 's2_spark'], [3, 's2_kame'], [5, 's2_aura'], [7, 's2_rush'], [8, 's2_kiaihou'], [10, 's2_final']],
  },
  ss3: {
    id: 'ss3', name: 'スーパーサイヤ人3', kana: 'すーぱーさいやじんすりー', short: 'SS3', tier: 3, req: ['ss2'], reqSuper: 1, family: 'phys', color: '#f8e060',
    desc: '長い金色のかみの、最後のすがた。スーパーサイヤ人2と、ほかの超級職を1つきわめた者だけがなれる。元気玉や竜拳で、どんな敵も打ちたおす。',
    mods: { hp: 1.6, mp: 1.0, str: 1.85, def: 1.4, agi: 1.7, mag: 0.95, heal: 0.8 },
    weapons: ['claw', 'none'], shield: false, armor: ['gi', 'cloth'], helm: false,
    perLv: { str: 1.5, agi: 1, hp: 1 },
    learn: [[1, 's3_ryuuken'], [3, 's3_kame'], [5, 's3_aura'], [7, 's3_shunkan'], [8, 's3_rengeki'], [10, 's3_genki']],
  },

  // 会社員 → 設備屋 → ryonetsu
  setsubiya: {
    id: 'setsubiya', name: '設備屋', kana: 'せつびや', short: '設備', tier: 1, req: ['salaryman'], family: 'tech', color: '#5a7a9a',
    desc: '空調や配管を直すプロ。スパナで戦い、点検や配管修理で仲間を直す。エアコン全開で敵をこおらせることもできる。戦いで手に入るお金がふえる。',
    mods: { hp: 1.2, mp: 1.0, str: 1.2, def: 1.25, agi: 0.95, mag: 0.95, heal: 1.1 },
    weapons: ['axe', 'dagger', 'staff'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { def: 0.5, hp: 1 },
    passive: { gold: 1.2 },
    learn: [[1, 'sb_spanner'], [2, 'sb_tenken'], [4, 'sb_haikan'], [5, 'sb_aircon'], [6, 'sb_shiunten'], [8, 'sb_duct'], [10, 'sb_kouji']],
  },
  ryonetsu: {
    id: 'ryonetsu', name: 'ryonetsu', kana: 'りょうねつ', short: 'ryo', tier: 2, req: ['setsubiya'], family: 'tech', color: '#1a3a7a',
    desc: '空調と省エネのプロフェッショナル集団。古い空調を新しくし、かん気を改善し、建物のすべてを最適に動かす。守りも回復も攻撃もこなし、戦いで手に入るお金がとてもふえる。',
    mods: { hp: 1.35, mp: 1.3, str: 1.25, def: 1.35, agi: 1.15, mag: 1.3, heal: 1.3 },
    weapons: ['axe', 'dagger', 'staff'], shield: true, armor: ['cloth', 'heavy', 'robe'], helm: true,
    perLv: { def: 0.5, hp: 1, mag: 0.5 },
    passive: { gold: 1.3 },
    versatile: true,
    learn: [[1, 'rn_koushin'], [3, 'rn_chiller'], [4, 'rn_kanki'], [5, 'rn_shoene'], [7, 'rn_netsugen'], [8, 'rn_yochou'], [10, 'rn_saiteki']],
  },

  // 海賊 → ゴム人間 → ニカ（伝説の職業）
  rubber: {
    id: 'rubber', name: 'ゴム人間', kana: 'ごむにんげん', short: 'ゴム', tier: 2, req: ['pirate'], family: 'phys', color: '#d83a2a',
    desc: '体がゴムのようにのびる海賊。のびるうででパンチをくり出し、ギア2で速く、ギア3で大きくなる。ゴムなので雷が効かない。',
    mods: { hp: 1.5, mp: 0.8, str: 1.55, def: 1.3, agi: 1.35, mag: 0.6, heal: 0.7 },
    weapons: ['none', 'claw'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { hp: 1.5, str: 1 },
    passive: { resist: { bolt: 0 } },
    learn: [[1, 'go_pistol'], [3, 'go_gatling'], [4, 'go_fusen'], [5, 'go_gear2'], [7, 'go_bazooka'], [10, 'go_gear3']],
  },
  nika: {
    id: 'nika', name: 'ニカ', kana: 'にか', short: 'ニカ', tier: 3, req: ['rubber'], reqSuper: 1, family: 'phys', color: '#f8f0e0',
    desc: '太陽の神ニカの力が目ざめた、ゴム人間の最後のすがた。ゴム人間と、ほかの超級職を1つきわめた者だけがなれる。何でも自由自在、雷もつかんで投げる。',
    mods: { hp: 1.65, mp: 1.1, str: 1.7, def: 1.4, agi: 1.6, mag: 1.0, heal: 1.1 },
    weapons: ['none', 'claw'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { hp: 1.5, str: 1, agi: 0.5 },
    passive: { resist: { bolt: 0 } },
    learn: [[1, 'nk_gear5'], [3, 'nk_drum'], [5, 'nk_kaminari'], [7, 'nk_taiyou'], [8, 'nk_warai'], [10, 'nk_kaihou']],
  },

  // ユーチューバー → 人気配信者
  youtuber: {
    id: 'youtuber', name: 'ユーチューバー', kana: 'ゆーちゅーばー', short: 'ユーチ', tier: 0, family: 'tech', color: '#e83a3a',
    desc: '動画で人気者をめざす。自どり棒で戦い、生配信のおうえんや、つりサムネ、炎上（！）で戦いをもり上げる。戦いで手に入るお金が少しふえる。',
    mods: { hp: 0.95, mp: 1.1, str: 0.95, def: 0.9, agi: 1.1, mag: 1.05, heal: 1.0 },
    weapons: ['staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mp: 0.5, agi: 0.3 },
    passive: { gold: 1.1 },
    learn: [
      [1, 'yt_jidori'], [2, 'yt_live'], [3, 'yt_samune'], [4, 'yt_kirinuki'], [5, 'yt_superchat'],
      [6, 'yt_enjou'], [7, 'yt_kikaku'], [8, 'yt_touroku'], [10, 'yt_hyakuman'],
    ],
  },
  streamer: {
    id: 'streamer', name: '人気配信者', kana: 'にんきはいしんしゃ', short: '配信', tier: 1, req: ['youtuber'], family: 'tech', color: '#c040c0',
    desc: '登録者100万人の人気配信者。コラボ配信で仲間を強くし、投げせんの雨や大炎上で敵をたおす。戦いで手に入るお金がふえる。',
    mods: { hp: 1.05, mp: 1.3, str: 1.0, def: 1.0, agi: 1.2, mag: 1.25, heal: 1.1 },
    weapons: ['staff', 'fan', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { mp: 0.5, mag: 0.5 },
    passive: { gold: 1.2 },
    learn: [[1, 'st_collab'], [2, 'st_dokkiri'], [4, 'st_daienjou'], [5, 'st_kinen'], [6, 'st_kamikai'], [8, 'st_nagesen'], [10, 'st_doujisetsuzoku']],
  },

  // ゲーマー → プロゲーマー
  gamer: {
    id: 'gamer', name: 'ゲーマー', kana: 'げーまー', short: 'ゲーム', tier: 0, family: 'tech', color: '#3ac080',
    desc: 'ゲームが大すき。ボタン連打やバグ技で戦い、ハメ技で敵を動けなくする。素早さと反射神経は、だれにも負けない。',
    mods: { hp: 0.9, mp: 1.05, str: 1.0, def: 0.85, agi: 1.25, mag: 1.0, heal: 0.9 },
    weapons: ['boomerang', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { agi: 0.5, mp: 0.3 },
    learn: [
      [1, 'ga_renda'], [2, 'ga_save'], [3, 'ga_bug'], [4, 'ga_kakin'], [5, 'ga_controller'],
      [6, 'ga_tetsuya'], [7, 'ga_hame'], [8, 'ga_combo'], [10, 'ga_lastboss'],
    ],
  },
  pro_gamer: {
    id: 'pro_gamer', name: 'プロゲーマー', kana: 'ぷろげーまー', short: 'プロ', tier: 1, req: ['gamer'], family: 'tech', color: '#202830',
    desc: '世界大会で戦うプロのゲーマー。1フレームの見切りで攻撃をよけ、神プレイで大ダメージをあたえる。',
    mods: { hp: 1.0, mp: 1.1, str: 1.15, def: 0.95, agi: 1.5, mag: 1.05, heal: 0.95 },
    weapons: ['boomerang', 'dagger', 'axe', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { agi: 1, str: 0.5 },
    learn: [[1, 'pg_frame'], [2, 'pg_keyboard'], [4, 'pg_nyuuryoku'], [5, 'pg_meta'], [6, 'pg_kamiplay'], [8, 'pg_team'], [10, 'pg_yuushou']],
  },

  // 魔王（伝説の職業。勇者と ダ天使、光と やみの 両方を きわめた 者）
  maou: {
    id: 'maou', name: '魔王', kana: 'まおう', short: '魔王', tier: 3, req: ['hero', 'datenshi'], family: 'magic', color: '#4a1a5a',
    desc: '世界をやみにつつむ、すべての魔物の王。勇者とダ天使をきわめた者だけがなれる。火の鳥のカイザーフェニックスと、光のかべのカラミティウォールで、すべてをおしながす。',
    mods: { hp: 1.6, mp: 1.4, str: 1.5, def: 1.45, agi: 1.25, mag: 1.65, heal: 1.0 },
    weapons: ['sword', 'staff', 'axe', 'claw'], shield: true, armor: ['cloth', 'heavy', 'robe'], helm: true,
    perLv: { hp: 2, mag: 1, str: 0.5 },
    learn: [[1, 'mo_kokuen'], [3, 'mo_hadou'], [5, 'mo_tsume'], [7, 'mo_iatsu'], [8, 'mo_koromo'], [10, 'mo_hametsu']],
  },

  // ───────────── 2026年10月（第22回）の 新しい 職業（技は abilities-jobs5.js） ─────────────
  // おかん → 最強のおかん
  okan: {
    id: 'okan', name: 'おかん', kana: 'おかん', short: 'おかん', tier: 0, family: 'tech', color: '#e87aa0',
    desc: 'みんなのおかん。おたまやスリッパで戦い、ごはんで仲間を元気にする。「早くねなさい！」で敵もねむらせる。',
    mods: { hp: 1.05, mp: 1.0, str: 1.0, def: 1.0, agi: 0.95, mag: 0.9, heal: 1.15 },
    weapons: ['staff', 'axe', 'fan', 'none'], shield: true, armor: ['cloth', 'robe'], helm: true,
    perLv: { hp: 1, heal: 0.5 },
    learn: [
      [1, 'ok_otama'], [2, 'ok_gohan'], [3, 'ok_nenasai'], [4, 'ok_negiri'], [5, 'ok_slipper'],
      [6, 'ok_bentou'], [7, 'ok_katazuke'], [8, 'ok_ame'], [10, 'ok_ikari'],
    ],
  },
  saikyo_okan: {
    id: 'saikyo_okan', name: '最強のおかん', kana: 'さいきょうのおかん', short: '最強', tier: 1, req: ['okan'], family: 'tech', color: '#c8a020',
    desc: 'だれも勝てない、最強のおかん。おかんの雷とスリッパで敵をたおし、おかわり自由のごはんとおかんの愛で、仲間を守りぬく。',
    mods: { hp: 1.2, mp: 1.05, str: 1.1, def: 1.1, agi: 1.0, mag: 1.0, heal: 1.35 },
    weapons: ['staff', 'axe', 'fan', 'none'], shield: true, armor: ['cloth', 'robe'], helm: true,
    perLv: { hp: 1, heal: 1 },
    learn: [[1, 'so_kaminari'], [2, 'so_okawari'], [4, 'so_osouji'], [5, 'so_slipper'], [6, 'so_ai'], [8, 'so_kaji'], [10, 'so_binta']],
  },

  // 会社員 → 社ちく → ブラックきぎょうの星（HPが 少ないほど 強い）
  shachiku: {
    id: 'shachiku', name: '社ちく', kana: 'しゃちく', short: '社ちく', tier: 1, req: ['salaryman'], family: 'tech', color: '#5a5a6a',
    desc: '会社のために、毎日おそくまで働く。つかれればつかれるほど力が出て、HPが少ないほど攻撃が強くなる。サービス残業で、すぐにもう一度行動できる。',
    mods: { hp: 1.3, mp: 0.85, str: 1.2, def: 1.15, agi: 1.0, mag: 0.8, heal: 0.9 },
    weapons: ['dagger', 'staff', 'fan', 'axe', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { hp: 1.5, str: 0.5 },
    passive: { grit: 0.5 },
    learn: [[1, 'sk_tsukin'], [2, 'sk_zangyou'], [4, 'sk_eiyou'], [5, 'sk_kaigi'], [6, 'sk_iji'], [8, 'sk_pekopeko'], [10, 'sk_shuuden']],
  },
  black_star: {
    id: 'black_star', name: 'ブラックきぎょうの星', kana: 'ぶらっくきぎょうのほし', short: 'ブラ星', tier: 2, req: ['shachiku'], family: 'tech', color: '#3a1a1a',
    desc: '休みの日も会社にとまりこむ、社ちくの中の社ちく。HPが少ないほど、攻撃がとても強くなる。ネクタイのはちまきがトレードマーク。',
    mods: { hp: 1.5, mp: 0.95, str: 1.45, def: 1.3, agi: 1.15, mag: 0.85, heal: 1.0 },
    weapons: ['dagger', 'staff', 'fan', 'axe', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: false,
    perLv: { hp: 2, str: 1 },
    passive: { grit: 0.8 },
    learn: [[1, 'bk_kyujitsu'], [3, 'bk_tomari'], [5, 'bk_norma'], [7, 'bk_24h'], [8, 'bk_ichigan'], [10, 'bk_star']],
  },

  // 天才しせつ管理者（伝説の職業。ryonetsu と、ほかの 超級職を 1つ きわめた 者）
  facility_genius: {
    id: 'facility_genius', name: '天才しせつ管理者', kana: 'てんさいしせつかんりしゃ', short: '天才', tier: 3, req: ['ryonetsu'], reqSuper: 1, family: 'tech', color: '#20a8c8',
    desc: '建物のすべてを見守る、天才のしせつ管理者。ryonetsuと、ほかの超級職を1つきわめた者だけがなれる。敵の大技の予兆を見ぬいて、仲間みんなが受けるダメージを小さくする。戦いで手に入るお金もとてもふえる。',
    mods: { hp: 1.5, mp: 1.45, str: 1.2, def: 1.4, agi: 1.2, mag: 1.45, heal: 1.5 },
    weapons: ['axe', 'dagger', 'staff'], shield: true, armor: ['cloth', 'heavy', 'robe'], helm: true,
    perLv: { hp: 1.5, mag: 1, heal: 1 },
    passive: { foresee: 0.6, gold: 1.3 },
    versatile: true,
    learn: [[1, 'fg_mieruka'], [3, 'fg_yochou'], [5, 'fg_kuuchou'], [7, 'fg_demand'], [8, 'fg_hirameki'], [10, 'fg_saiteki']],
  },

  // はかい神（伝説の職業。魔王と ゴッドハンドを きわめた 者）
  hakaishin: {
    id: 'hakaishin', name: 'はかい神', kana: 'はかいしん', short: 'はかい', tier: 3, req: ['maou', 'god_hand'], family: 'phys', color: '#6a2a8a',
    desc: 'すべてをはかいする神。魔王とゴッドハンドをきわめた者だけがなれる。「はかい」で敵を消し去り、はかい玉で何もかもふきとばす。気まぐれで、よく昼ねをする。',
    mods: { hp: 1.85, mp: 1.35, str: 1.6, def: 1.55, agi: 1.55, mag: 1.45, heal: 0.85 },
    weapons: ['none', 'claw', 'axe'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { hp: 2, str: 1.5, agi: 0.5 },
    learn: [[1, 'hk_hakai'], [3, 'hk_kimagure'], [5, 'hk_hirune'], [7, 'hk_kami'], [8, 'hk_ikari'], [10, 'hk_hakaidama']],
  },

  // ───────────── 2026年10月（第26回）の 新しい 職業（技は abilities-jobs6.js。看板の 技は <職業の id>_sig） ─────────────
  // 楽天カードマン（上級職。会社員＋旅芸人）
  rakuten_cardman: {
    id: 'rakuten_cardman', name: '楽天カードマン', kana: 'らくてんかーどまん', short: '楽天', tier: 1, req: ['salaryman', 'performer'], family: 'tech', color: '#bf0000',
    desc: '「楽天カード！」のかけ声でおなじみの、赤い全身タイツのヒーロー。カードを投げて戦い、ポイントバックでお金もためる。戦いで手に入るお金がふえる。会社員と旅芸人をきわめるとなれる。',
    mods: { hp: 1.15, mp: 1.0, str: 1.15, def: 1.05, agi: 1.25, mag: 1.0, heal: 1.0 },
    weapons: ['fan', 'dagger', 'staff', 'none'], shield: true, armor: ['cloth', 'gi'], helm: false,
    perLv: { agi: 0.5, mp: 0.5 },
    passive: { gold: 1.2 },
    learn: [[1, 'rk_card'], [2, 'rk_kangen'], [3, 'rk_ribo'], [5, 'rk_tights'], [7, 'rk_dance'], [10, 'rakuten_cardman_sig']],
  },

  // きさつ隊（上級職。戦士＋武闘家）→ 炎柱（超級職）→ 日の呼吸の使い手（伝説の職業）
  kisatsu: {
    id: 'kisatsu', name: 'きさつ隊', kana: 'きさつたい', short: 'きさつ', tier: 1, req: ['warrior', 'monk'], family: 'phys', color: '#2a3442',
    desc: '黒い隊服で、夜の魔物と戦う剣士たち。全集中の呼吸で力を高め、水の呼吸の型で敵を切る。戦士と武闘家をきわめるとなれる。',
    mods: { hp: 1.25, mp: 0.7, str: 1.4, def: 1.05, agi: 1.35, mag: 0.4, heal: 0.6 },
    weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { str: 1, agi: 0.5 },
    learn: [[1, 'ks_minamo'], [2, 'ks_zenshuu'], [3, 'ks_hyoutan'], [5, 'ks_uchishio'], [7, 'ks_nejire'], [10, 'kisatsu_sig']],
  },
  enbashira: {
    id: 'enbashira', name: '炎柱', kana: 'えんばしら', short: '炎柱', tier: 2, req: ['kisatsu'], family: 'phys', color: '#e8601c',
    desc: '炎の呼吸をきわめた、きさつ隊の柱。燃えるような心で仲間をはげまし、炎の型で敵をなぎはらう。お弁当を食べると「うまい！」とさけぶ。',
    mods: { hp: 1.5, mp: 0.85, str: 1.6, def: 1.25, agi: 1.4, mag: 0.7, heal: 0.9 },
    weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: false,
    perLv: { str: 1, hp: 1 },
    learn: [[1, 'eb_shiranui'], [2, 'eb_umai'], [3, 'eb_noboru'], [5, 'eb_uneri'], [7, 'enbashira_sig'], [10, 'eb_rengoku']],
  },
  hinokami: {
    id: 'hinokami', name: '日の呼吸の使い手', kana: 'ひのこきゅうのつかいて', short: '日の呼吸', tier: 3, req: ['enbashira'], reqSuper: 1, family: 'phys', color: '#c8302a',
    desc: 'すべての呼吸のはじまり、日の呼吸を受けついだ剣士。炎柱と、ほかの超級職を1つきわめた者だけがなれる。ヒノカミ神楽を、夜明けまでおどりつづける。',
    mods: { hp: 1.6, mp: 1.1, str: 1.85, def: 1.4, agi: 1.7, mag: 0.95, heal: 1.0 },
    weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { str: 1.5, agi: 1, hp: 1 },
    learn: [[1, 'hn_kasha'], [3, 'hn_sukitooru'], [5, 'hn_koukyou'], [7, 'hn_hirin'], [8, 'hn_aza'], [10, 'hinokami_sig']],
  },

  // スパイ（基本職）→ 殺し屋（上級職）→ 黒の組織（超級職）
  spy: {
    id: 'spy', name: 'スパイ', kana: 'すぱい', short: 'スパイ', tier: 0, family: 'tech', color: '#3a3a4e',
    desc: 'ひみつの任務をこなすスパイ。変装で身をかくし、ナイフや道具で戦う。敵の持ち物をぬすむのも得意。きわめると殺し屋になれる。',
    mods: { hp: 0.95, mp: 0.95, str: 1.05, def: 0.85, agi: 1.4, mag: 0.95, heal: 0.85 },
    weapons: ['dagger', 'whip', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { agi: 1 },
    learn: [[1, 'spy_knife'], [2, 'spy_hensou'], [3, 'spy_kimitsu'], [5, 'spy_gas'], [7, 'spy_action'], [10, 'spy_sig']],
  },
  assassin: {
    id: 'assassin', name: '殺し屋', kana: 'ころしや', short: '殺し屋', tier: 1, req: ['spy'], family: 'tech', color: '#1e1e24',
    desc: 'ねらった相手は、のがさない。急所をねらう一げきで、敵を一度にたおしてしまうこともある。気配を消すのも得意。スパイをきわめるとなれる。',
    mods: { hp: 1.05, mp: 0.8, str: 1.4, def: 0.9, agi: 1.55, mag: 0.7, heal: 0.65 },
    weapons: ['dagger', 'sword', 'whip', 'none'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { str: 0.5, agi: 1 },
    learn: [[1, 'as_kyuusho'], [2, 'as_kehai'], [3, 'as_dokubari'], [5, 'as_ame'], [10, 'assassin_sig']],
  },
  black_org: {
    id: 'black_org', name: '黒の組織', kana: 'くろのそしき', short: '黒組', tier: 2, req: ['assassin'], family: 'tech', color: '#101014',
    desc: 'コードネームでよび合う、なぞの組織の一員。黒いコートと黒いぼうしで正体をかくし、闇の中で動く。ふしぎな薬で、敵の体を小さくしてしまう。',
    mods: { hp: 1.35, mp: 1.05, str: 1.5, def: 1.15, agi: 1.5, mag: 1.05, heal: 0.75 },
    weapons: ['dagger', 'sword', 'whip', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { str: 1, agi: 0.5 },
    learn: [[1, 'bo_yamiuchi'], [2, 'bo_torihiki'], [3, 'bo_codename'], [5, 'bo_kuruma'], [7, 'black_org_sig'], [10, 'bo_meirei']],
  },

  // 超能力者（上級職。魔法使い＋小学生）
  esper: {
    id: 'esper', name: '超能力者', kana: 'ちょうのうりょくしゃ', short: '超能力', tier: 1, req: ['mage', 'schoolkid'], family: 'magic', color: '#8a4ad8',
    desc: 'ふしぎな力を持つ超能力者。スプーンをまげたり、物を宙にうかせたり、未来を予知して身をかわしたりする。魔法使いと小学生をきわめるとなれる。',
    mods: { hp: 0.95, mp: 1.35, str: 0.8, def: 0.9, agi: 1.2, mag: 1.45, heal: 0.95 },
    weapons: ['staff', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, mp: 0.5 },
    learn: [[1, 'ep_spoon'], [2, 'ep_nenriki'], [3, 'ep_yochi'], [4, 'ep_teleport'], [7, 'ep_psycho'], [10, 'esper_sig']],
  },

  // 少年探てい団（基本職）→ おしり探てい（上級職）→ 名探てい（上級職）
  shonen_tantei: {
    id: 'shonen_tantei', name: '少年探てい団', kana: 'しょうねんたんていだん', short: '探てい団', tier: 0, family: 'tech', color: '#3a7ad8',
    desc: '子どもたちの探てい団。探てい団バッジで連らくを取り合い、みんなで推理してなぞを解く。サッカーボールもけるよ。きわめるとおしり探ていになれる。',
    mods: { hp: 0.95, mp: 1.0, str: 0.95, def: 0.9, agi: 1.3, mag: 1.0, heal: 1.0 },
    weapons: ['staff', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { agi: 0.5, mp: 0.4 },
    learn: [[1, 'tn_ball'], [2, 'tn_kikikomi'], [3, 'tn_suiri'], [4, 'tn_badge'], [6, 'tn_jitensha'], [10, 'shonen_tantei_sig']],
  },
  oshiri_tantei: {
    id: 'oshiri_tantei', name: 'おしり探てい', kana: 'おしりたんてい', short: 'おしり', tier: 1, req: ['shonen_tantei'], family: 'magic', color: '#b8784a',
    desc: '顔がおしりの形をした、ププッとわらう名探てい。においで手がかりをかぎつけ、敵の弱点を見ぬく。ピンチの時は、ていねいにことわってから、おならで解決！',
    mods: { hp: 1.1, mp: 1.1, str: 1.0, def: 1.0, agi: 1.15, mag: 1.2, heal: 1.05 },
    weapons: ['staff', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, mp: 0.5 },
    learn: [[1, 'os_suiri'], [2, 'os_kunkun'], [3, 'os_pupu'], [5, 'os_brown'], [7, 'os_oyatsu'], [10, 'oshiri_tantei_sig']],
  },
  meitantei: {
    id: 'meitantei', name: '名探てい', kana: 'めいたんてい', short: '名探てい', tier: 2, req: ['oshiri_tantei'], family: 'magic', color: '#2a4aa8',
    desc: '見た目は子ども、頭脳は大人の名探てい。ふき矢の時計で敵をねむらせ、キック力が上がるくつでボールをけりこむ。どんななぞも、推理で解き明かす。おしり探ていをきわめるとなれる。',
    mods: { hp: 1.05, mp: 1.25, str: 1.05, def: 0.95, agi: 1.25, mag: 1.35, heal: 1.0 },
    weapons: ['boomerang', 'staff', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, agi: 0.5 },
    learn: [[1, 'mt_fukiya'], [2, 'mt_kick'], [3, 'mt_henseiki'], [5, 'mt_hannin'], [7, 'mt_skate'], [10, 'meitantei_sig']],
  },

  // クリエイター（上級職。アルバイト＋僧侶。薬局で 働く人）
  creator: {
    id: 'creator', name: 'クリエイター', kana: 'くりえいたー', short: 'クリエ', tier: 1, req: ['parttimer', 'priest'], family: 'magic', color: '#2a9a5a',
    desc: '薬局で働く、薬と健康のプロ。お薬で仲間を回復して悪いじょうたいを治し、ポイント2倍デーでMPもためる。戦いで手に入るお金が少しふえる。アルバイトと僧侶をきわめるとなれる。',
    mods: { hp: 1.1, mp: 1.2, str: 0.95, def: 1.0, agi: 1.05, mag: 1.0, heal: 1.45 },
    weapons: ['staff', 'dagger', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { heal: 1, mp: 0.5 },
    passive: { gold: 1.1 },
    learn: [[1, 'ct_kago'], [2, 'ct_kusuri'], [3, 'ct_point'], [5, 'ct_shoudoku'], [7, 'ct_shohou'], [10, 'creator_sig']],
  },

  // ネコ型ロボット（基本職）→ 耳無しネコ型ロボット（上級職）→ ドラえもん（超級職）
  neko_robot: {
    id: 'neko_robot', name: 'ネコ型ロボット', kana: 'ねこがたろぼっと', short: 'ネコロボ', tier: 0, family: 'tech', color: '#e8c040',
    desc: '未来から来たネコ型ロボット。どら焼きが大すきで、おなかのポケットから、いろいろな物を出す（たまにガラクタ）。きわめると…なにかが起こるらしい。',
    mods: { hp: 1.1, mp: 1.05, str: 1.0, def: 1.1, agi: 0.9, mag: 1.0, heal: 1.0 },
    weapons: ['staff', 'boomerang', 'none'], shield: true, armor: ['cloth'], helm: false,
    perLv: { hp: 1, mp: 0.4 },
    learn: [[1, 'nr_punch'], [2, 'nr_dorayaki'], [3, 'nr_pocket'], [5, 'nr_suzu'], [7, 'nr_tackle'], [10, 'neko_robot_sig']],
  },
  mimi_robot: {
    id: 'mimi_robot', name: '耳無しネコ型ロボット', kana: 'みみなしねこがたろぼっと', short: '耳無し', tier: 1, req: ['neko_robot'], family: 'tech', color: '#2a8ad8',
    desc: 'ネズミに耳をかじられて、耳がなくなったネコ型ロボット。悲しくて体が青くなってしまった。ネズミを見ると、大パニックになる。',
    mods: { hp: 1.2, mp: 1.1, str: 1.1, def: 1.2, agi: 0.95, mag: 1.1, heal: 1.05 },
    weapons: ['staff', 'boomerang', 'none'], shield: true, armor: ['cloth'], helm: false,
    perLv: { hp: 1, def: 0.5 },
    learn: [[1, 'mr_zutsuki'], [2, 'mr_naku'], [3, 'mr_ooguui'], [5, 'mr_shuuri'], [10, 'mimi_robot_sig']],
  },
  doraemon: {
    id: 'doraemon', name: 'ドラえもん', kana: 'どらえもん', short: 'ドラ', tier: 2, req: ['mimi_robot'], family: 'tech', color: '#1a9ae8',
    desc: '22世紀から来たネコ型ロボット。4次元ポケットから、ふしぎなひみつ道具を出して、みんなを助ける。あわてると、とんでもない道具を出してしまう。',
    mods: { hp: 1.35, mp: 1.4, str: 1.15, def: 1.3, agi: 1.0, mag: 1.3, heal: 1.3 },
    weapons: ['staff', 'boomerang', 'none'], shield: true, armor: ['cloth'], helm: false,
    perLv: { hp: 1, mp: 0.5, heal: 0.5 },
    versatile: true,
    learn: [[1, 'dr_kuuki'], [2, 'dr_smalllight'], [3, 'dr_takecopter'], [5, 'doraemon_sig'], [7, 'dr_furoshiki'], [10, 'dr_bakudan']],
  },

  // カッパ（基本職）→ はなかっぱ（上級職）→ はなかっぱ（筋肉ニンニク）（超級職）
  kappa: {
    id: 'kappa', name: 'カッパ', kana: 'かっぱ', short: 'カッパ', tier: 0, family: 'phys', color: '#4ab84a',
    desc: '川にすむ、頭にお皿をのせたカッパ。すもうとキュウリが大すき。お皿をぬらすと元気が出る。きわめると、頭に花がさくらしい。',
    mods: { hp: 1.15, mp: 0.85, str: 1.15, def: 1.05, agi: 1.1, mag: 0.85, heal: 0.95 },
    weapons: ['claw', 'spear', 'none'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { hp: 1, str: 0.4 },
    learn: [[1, 'kp_tsuppari'], [2, 'kp_kyuuri'], [3, 'kp_mizu'], [5, 'kp_osara'], [7, 'kp_sumou'], [10, 'kappa_sig']],
  },
  hanakappa: {
    id: 'hanakappa', name: 'はなかっぱ', kana: 'はなかっぱ', short: 'はなかっぱ', tier: 1, req: ['kappa'], family: 'magic', color: '#7ad84a',
    desc: '頭にお皿のかわりに、花がさいているカッパ。食べた物で、頭にいろいろな花がさく。花びらで戦い、花のみつで仲間をいやす。「パッカーン！」',
    mods: { hp: 1.15, mp: 1.15, str: 1.1, def: 1.0, agi: 1.15, mag: 1.15, heal: 1.15 },
    weapons: ['claw', 'staff', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { mag: 0.5, heal: 0.5 },
    learn: [[1, 'hkp_hanabira'], [2, 'hkp_kafun'], [3, 'hkp_mitsu'], [5, 'hkp_pakkan'], [7, 'hkp_gattsu'], [10, 'hanakappa_sig']],
  },
  kinniku_kappa: {
    id: 'kinniku_kappa', name: 'はなかっぱ（筋肉ニンニク）', kana: 'はなかっぱきんにくにんにく', short: '筋肉', tier: 2, req: ['hanakappa'], family: 'phys', color: '#d8c87a',
    desc: 'ニンニクを食べて、頭にニンニクの花がさいたはなかっぱ。体がムキムキの筋肉になって、力がとても強くなる。プロテインも大すき。',
    mods: { hp: 1.55, mp: 0.85, str: 1.7, def: 1.35, agi: 1.15, mag: 0.7, heal: 0.9 },
    weapons: ['claw', 'axe', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: false,
    perLv: { str: 1, hp: 1 },
    learn: [[1, 'kn_ninniku'], [2, 'kn_punch'], [3, 'kn_pose'], [5, 'kn_protein'], [7, 'kn_tackle'], [10, 'kinniku_kappa_sig']],
  },

  // 忍者 → 木の葉の忍び（超級職）→ 七代目火影（伝説の職業）
  konoha: {
    id: 'konoha', name: '木の葉の忍び', kana: 'このはのしのび', short: '木の葉', tier: 2, req: ['ninja'], family: 'tech', color: '#e8803a',
    desc: '木の葉の里の忍び。あきらめないど根性で、影分身とらせん丸をあやつる。夢は、里でいちばんの忍びになること。',
    mods: { hp: 1.45, mp: 1.15, str: 1.45, def: 1.15, agi: 1.65, mag: 1.0, heal: 0.85 },
    weapons: ['dagger', 'claw', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi'], helm: true,
    perLv: { agi: 1, str: 0.5 },
    learn: [[1, 'kh_kunai'], [2, 'kh_bunshin'], [3, 'konoha_sig'], [5, 'kh_sennin'], [7, 'kh_senpuu'], [10, 'kh_shuriken']],
  },
  hokage: {
    id: 'hokage', name: '七代目火影', kana: 'ななだいめほかげ', short: '火影', tier: 3, req: ['konoha'], reqSuper: 1, family: 'tech', color: '#f0a040',
    desc: '木の葉の里の長、七代目火影。木の葉の忍びと、ほかの超級職を1つきわめた者だけがなれる。何百もの影分身と、体の中のきつねの力で、里のみんなを守る。',
    mods: { hp: 1.65, mp: 1.35, str: 1.6, def: 1.35, agi: 1.65, mag: 1.35, heal: 1.05 },
    weapons: ['dagger', 'claw', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { hp: 1.5, agi: 1, str: 0.5 },
    learn: [[1, 'hg_oodama'], [3, 'hg_kitsune'], [5, 'hg_mamori'], [7, 'hg_bijuu'], [8, 'hg_ishi'], [10, 'hokage_sig']],
  },

  // ───────────── 2026年10月（第27回）: 将軍 → 暴れんぼう将軍（伝説の職業。技は abilities-jobs7.js） ─────────────
  // 「坊」は 小学校で ならわない 漢字なので「暴れんぼう将軍」
  abarenbo_shogun: {
    id: 'abarenbo_shogun', name: '暴れんぼう将軍', kana: 'あばれんぼうしょうぐん', short: '上様', tier: 3, req: ['shogun'], reqSuper: 1, family: 'phys', color: '#2c4a9c',
    desc: 'ふだんは町で気ままにくらす、なぞのおさむらいさん。じつは天下の将軍さま。将軍と、ほかの超級職を1つきわめた者だけがなれる。悪いやつは「成敗！」。',
    mods: { hp: 1.65, mp: 1.05, str: 1.85, def: 1.5, agi: 1.5, mag: 0.85, heal: 1.0 },
    weapons: ['sword', 'spear', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
    perLv: { str: 1.5, hp: 1.5, def: 0.5 },
    learn: [[1, 'ab_mineuchi'], [3, 'ab_kao'], [5, 'ab_hakuba'], [7, 'ab_meyasu'], [8, 'ab_onari'], [10, 'abarenbo_shogun_sig']],
  },

  // ───────────── 2026年10月（第29回）: るろうに剣士 → 人斬りばっ刀さい → ひ村ばっ刀さい → 飛天御剣流けい承者（技は abilities-jobs8.js） ─────────────
  // 「抜・斎・緋・継」は 小学校で ならわない 漢字なので ひらがな（第26回の「探てい」と おなじ）
  rurouni: {
    id: 'rurouni', name: 'るろうに剣士', kana: 'るろうにけんし', short: 'るろうに', tier: 0, family: 'phys', color: '#c8304a',
    desc: 'ほおに十字のきずがある、旅の剣士。刀のはが反対がわについた「逆ば刀」で、だれもきずつけずに悪いやつをこらしめる。口ぐせは「〜でござる」。きわめると人斬りばっ刀さいになれる。',
    mods: { hp: 1.05, mp: 0.8, str: 1.25, def: 0.95, agi: 1.35, mag: 0.4, heal: 0.75 },
    weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { agi: 0.8, str: 0.5 },
    learn: [[1, 'rr_battou'], [2, 'rr_oro'], [3, 'rr_doryu'], [5, 'rr_ryukan'], [7, 'rr_sentaku'], [10, 'rurouni_sig']],
  },
  hitokiri: {
    id: 'hitokiri', name: '人斬りばっ刀さい', kana: 'ひときりばっとうさい', short: '人斬り', tier: 1, req: ['rurouni'], family: 'phys', color: '#3a3048',
    desc: 'むかし、目にもとまらぬばっ刀術で、おそれられた剣士。気配を消して、するどい一太刀をふるう。攻撃力と素早さはとても高いが、守りはうすい。るろうに剣士をきわめるとなれる。',
    mods: { hp: 1.1, mp: 0.95, str: 1.5, def: 0.9, agi: 1.55, mag: 0.4, heal: 0.4 },
    weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { str: 1, agi: 0.5 },
    learn: [[1, 'htk_ryusho'], [2, 'htk_kenki'], [3, 'htk_soryu'], [5, 'htk_yamiyo'], [7, 'htk_ryumei'], [10, 'hitokiri_sig']],
  },
  himura: {
    id: 'himura', name: 'ひ村ばっ刀さい', kana: 'ひむらばっとうさい', short: 'ひ村', tier: 2, req: ['hitokiri'], family: 'phys', color: '#a01c2c',
    desc: '仲間を守るためだけに刀をぬくと決めた、落ち着いた剣士。赤い着物で、心をしずめて剣をふるう。飛天御剣流の大技、九頭竜閃を使いこなす。',
    mods: { hp: 1.45, mp: 0.9, str: 1.6, def: 1.2, agi: 1.6, mag: 0.7, heal: 0.95 },
    weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi'], helm: false,
    perLv: { str: 1, agi: 1 },
    learn: [[1, 'hm_hiryu'], [2, 'hm_fusatsu'], [3, 'hm_arashi'], [5, 'hm_ocha'], [7, 'hm_tsumuji'], [10, 'himura_sig']],
  },
  hiten: {
    id: 'hiten', name: '飛天御剣流けい承者', kana: 'ひてんみつるぎりゅうけいしょうしゃ', short: '飛天', tier: 3, req: ['himura'], reqSuper: 1, family: 'phys', color: '#8a9ab8',
    desc: '飛天御剣流のおく義を受けついだ剣士。白いマントをはおる。ひ村ばっ刀さいと、ほかの超級職を1つきわめた者だけがなれる。おく義「天かける竜のひらめき」は、だれにも止められない。',
    mods: { hp: 1.6, mp: 1.05, str: 1.85, def: 1.4, agi: 1.8, mag: 0.9, heal: 1.0 },
    weapons: ['sword', 'dagger', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: false,
    perLv: { str: 1.5, agi: 1.5, hp: 0.5 },
    learn: [[1, 'ht_shinsoku'], [3, 'ht_mantle'], [5, 'ht_ootatsu'], [7, 'ht_ikiyou'], [8, 'ht_yomi'], [10, 'hiten_sig']],
  },

  // ───────────── 2026年10月（第33回）: 11の 職業（技は abilities-jobs9.js。docs/plan-r33-jobs.md） ─────────────
  // 「怪・盗・錬」は 小学校で ならわない 漢字なので ひらがな（かいとう・れん金）
  // 手品師（基本職）→ かいとう（上級職。手品師＋スパイ）→ かいとうキッド（超級職）
  magician: {
    id: 'magician', name: '手品師', kana: 'てじなし', short: '手品', tier: 0, family: 'tech', color: '#7a3ac8',
    desc: 'タネも仕かけもない（？）マジックで、みんなをおどろかせる。トランプやハトで戦い、助手の仲間を元気にする。素早くて器用。スパイといっしょにきわめると、かいとうになれる。',
    mods: { hp: 0.95, mp: 1.05, str: 0.9, def: 0.85, agi: 1.3, mag: 1.05, heal: 0.9 },
    weapons: ['staff', 'dagger', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: true,
    perLv: { agi: 0.5, mag: 0.5 },
    learn: [[1, 'mg_card'], [2, 'mg_hato'], [3, 'mg_hako'], [5, 'mg_joshu'], [7, 'mg_ukabu'], [10, 'magician_sig']],
  },
  kaito: {
    id: 'kaito', name: 'かいとう', kana: 'かいとう', short: 'かいとう', tier: 1, req: ['magician', 'spy'], family: 'tech', color: '#e8ecf4',
    desc: '予告状をとどけて、ねらったお宝をかならずいただく、なぞのどろぼう。トランプじゅうと変装と、ハンググライダーで、だれにもつかまらない。手品師とスパイをきわめるとなれる。',
    mods: { hp: 1.1, mp: 1.0, str: 1.25, def: 1.0, agi: 1.45, mag: 0.95, heal: 0.9 },
    weapons: ['dagger', 'staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: true,
    perLv: { agi: 1, str: 0.5 },
    learn: [[1, 'kt_card'], [2, 'kt_yokoku'], [3, 'kt_surikae'], [5, 'kt_hensou'], [7, 'kt_glider'], [10, 'kaito_sig']],
  },
  kaito_kid: {
    id: 'kaito_kid', name: 'かいとうキッド', kana: 'かいとうきっど', short: 'キッド', tier: 2, req: ['kaito'], family: 'tech', color: '#f4f6ff',
    desc: '月夜にあらわれる、白いシルクハットと白いマントの大どろぼう。片目のモノクルが光る。トランプじゅうとハトとけむり玉で、だれにも正体を知られない。',
    mods: { hp: 1.3, mp: 1.2, str: 1.45, def: 1.1, agi: 1.65, mag: 1.1, heal: 1.0 },
    weapons: ['dagger', 'staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: true,
    perLv: { agi: 1, str: 0.5, mag: 0.5 },
    learn: [[1, 'kk_hato'], [2, 'kk_smoke'], [3, 'kk_poker'], [5, 'kk_jewel'], [7, 'kk_tsukiyo'], [10, 'kaito_kid_sig']],
  },
  // 魔法学校の生徒（上級職。小学生＋魔法使い）→ ハリーポッター（超級職）。学校の 職業なので のびざかり
  wizard_student: {
    id: 'wizard_student', name: '魔法学校の生徒', kana: 'まほうがっこうのせいと', short: '魔法学校', tier: 1, req: ['schoolkid', 'mage'], family: 'magic', color: '#7a1a2a',
    desc: '魔法の学校で、呪文とほうきを習っている生徒。小学生なので、のびざかりで職業レベルが上がりやすい。小学生と魔法使いをきわめるとなれる。',
    mods: { hp: 0.95, mp: 1.3, str: 0.8, def: 0.9, agi: 1.25, mag: 1.4, heal: 1.05 },
    weapons: ['staff', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, mp: 0.5, agi: 0.3 },
    passive: { train: 1.25 },
    learn: [[1, 'ws_hikari'], [2, 'ws_uku'], [3, 'ws_kachikachi'], [5, 'ws_houki'], [7, 'ws_honoo'], [10, 'wizard_student_sig']],
  },
  harry: {
    id: 'harry', name: 'ハリーポッター', kana: 'はりーぽったー', short: 'ハリー', tier: 2, req: ['wizard_student'], family: 'magic', color: '#9a1a2a',
    desc: 'おでこにいなずまのきずがある、丸めがねの魔法使いの少年。ほうきに乗るのがとくいで、守護の呪文で仲間を守る。まだ生徒なので、のびざかり。',
    mods: { hp: 1.15, mp: 1.4, str: 1.0, def: 1.05, agi: 1.5, mag: 1.55, heal: 1.15 },
    weapons: ['staff', 'dagger', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, agi: 0.5, mp: 0.5 },
    passive: { train: 1.25 },
    learn: [[1, 'hy_buki'], [2, 'hy_houki'], [3, 'hy_quidditch'], [5, 'hy_kizu'], [7, 'hy_dumbledore'], [10, 'harry_sig']],
  },
  // 3年B組の担任（伝説の職業。高校生と 地方公務員を きわめる。魔王・はかい神と おなじ 2つの 職業の 形）
  // passive.classmates … 学校の 職業（SCHOOL_JOBS）の 仲間 1人に つき、技の 力が この わりあい 上がる（3人まで。shared/battle-r33.js）
  homeroom_3b: {
    id: 'homeroom_3b', name: '3年B組の担任', kana: 'さんねんびーぐみのたんにん', short: '担任', tier: 3, req: ['highschooler', 'civil_local'], family: 'tech', color: '#3a5a3a',
    desc: '生徒みんなに体当たりでぶつかる、熱血先生。高校生と地方公務員をきわめた者だけがなれる。学校の職業の仲間がいると、はりきって技が強くなる（1人で1わり。3人まで）。',
    mods: { hp: 1.55, mp: 1.4, str: 1.45, def: 1.4, agi: 1.15, mag: 1.3, heal: 1.4 },
    weapons: ['staff', 'fan', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { hp: 1.5, heal: 1, def: 1 },
    passive: { classmates: 0.1 },
    learn: [[1, 'h3_hito'], [3, 'h3_shusseki'], [5, 'h3_chalk'], [7, 'h3_katei'], [8, 'h3_taiiku'], [10, 'homeroom_3b_sig']],
  },
  // れん金術師（基本職）→ 国家れん金術師（上級職）→ はがねのれん金術師（超級職）
  // この 系統の 人が パーティーに いると、れん金がまの 歩数が 半分（data/alchemy.js の POT_FAST_JOBS）
  alchemist: {
    id: 'alchemist', name: 'れん金術師', kana: 'れんきんじゅつし', short: 'れん金', tier: 0, family: 'magic', color: '#3a6ab8',
    desc: '地面や物にふれて、形を作りかえる「れん成」の使い手。石のとげで戦い、土のかべで仲間を守る。パーティーにいると、れん金がまの完成までの歩数が半分になる。きわめると国家れん金術師になれる。',
    mods: { hp: 1.0, mp: 1.1, str: 1.0, def: 1.05, agi: 0.95, mag: 1.15, heal: 0.95 },
    weapons: ['staff', 'spear', 'none'], shield: true, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 0.5, def: 0.5 },
    learn: [[1, 'al_toge'], [2, 'al_kabe'], [3, 'al_bunkai'], [5, 'al_bakuhatsu'], [7, 'al_kusuri'], [10, 'alchemist_sig']],
  },
  state_alchemist: {
    id: 'state_alchemist', name: '国家れん金術師', kana: 'こっかれんきんじゅつし', short: '国家れん金', tier: 1, req: ['alchemist'], family: 'magic', color: '#2a4a8a',
    desc: '国にみとめられた、うでのいいれん金術師。しるしの銀時計を持つ。指を鳴らしてほのおを出し、石のとりでで仲間を守る。パーティーにいると、れん金がまの歩数が半分。れん金術師をきわめるとなれる。',
    mods: { hp: 1.15, mp: 1.2, str: 1.15, def: 1.15, agi: 1.0, mag: 1.3, heal: 1.0 },
    weapons: ['staff', 'spear', 'none'], shield: true, armor: ['cloth', 'robe', 'heavy'], helm: false,
    perLv: { mag: 0.5, def: 0.5, hp: 0.5 },
    learn: [[1, 'sl_tsuchi'], [2, 'sl_gin'], [3, 'sl_yubi'], [5, 'sl_toride'], [7, 'sl_hashira'], [10, 'state_alchemist_sig']],
  },
  fullmetal: {
    id: 'fullmetal', name: 'はがねのれん金術師', kana: 'はがねのれんきんじゅつし', short: 'はがね', tier: 2, req: ['state_alchemist'], family: 'phys', color: '#c83a2a',
    desc: '右うでと左足が、はがねの機械でできたれん金術師。赤いコートで、両手を合わせるだけでれん成できる。大地からやりをつき出す。パーティーにいると、れん金がまの歩数が半分。',
    mods: { hp: 1.45, mp: 1.25, str: 1.5, def: 1.4, agi: 1.35, mag: 1.0, heal: 0.85 },
    weapons: ['spear', 'claw', 'sword', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: false,
    perLv: { str: 1, def: 1 },
    learn: [[1, 'fm_ude'], [2, 'fm_yaiba'], [3, 'fm_kabe'], [5, 'fm_koukan'], [7, 'fm_toge'], [10, 'fullmetal_sig']],
  },
  // 美少女戦士（上級職。中学生＋アイドル）→ セーラームーン（超級職）
  sailor_soldier: {
    id: 'sailor_soldier', name: '美少女戦士', kana: 'びしょうじょせんし', short: '美少女', tier: 1, req: ['middleschooler', 'idol'], family: 'magic', color: '#2a4ad8',
    desc: 'セーラー服で戦う、愛と正義の美少女戦士。変身して魔力を高め、決めポーズで敵を止める。中学生とアイドルをきわめるとなれる。',
    // 男の子は タキシード仮面ふう（見た目 hero-r33.js の R33_MASC・技 ability-label.js と おなじ）
    masc: { name: '仮面のしんし', short: 'しんし', kana: 'かめんのしんし', desc: 'タキシードとマントに白い仮面の、なぞのしんし。変身して魔力を高め、バラと決めゼリフで敵を止める。中学生とアイドルをきわめるとなれる。' },
    mods: { hp: 1.05, mp: 1.15, str: 1.05, def: 0.95, agi: 1.35, mag: 1.25, heal: 1.15 },
    weapons: ['staff', 'fan', 'boomerang', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { agi: 0.5, mag: 0.5, heal: 0.5 },
    learn: [[1, 'bs_heel'], [2, 'bs_henshin'], [3, 'bs_oshioki'], [5, 'bs_kizuna'], [7, 'bs_shabon'], [10, 'sailor_soldier_sig']],
  },
  sailor_moon: {
    id: 'sailor_moon', name: 'セーラームーン', kana: 'せーらーむーん', short: 'ムーン', tier: 2, req: ['sailor_soldier'], family: 'magic', color: '#ff7ab8',
    desc: 'お団子頭の、月のプリンセス。月の光の必殺技で敵をたおし、銀水しょうのいのりで仲間を生き返らせる。',
    masc: {
      name: 'タキシード仮面', short: 'タキシード', kana: 'たきしーどかめん', desc: 'シルクハットに白い仮面の、月夜のしんし。バラとステッキの必殺技で敵をたおし、銀水しょうのいのりで仲間を生き返らせる。',
      hint: '仮面のしんしをきわめると、月夜にあらわれる、あのなぞの仮面の男になれるらしい…',
    },
    mods: { hp: 1.25, mp: 1.45, str: 1.0, def: 1.05, agi: 1.45, mag: 1.4, heal: 1.4 },
    weapons: ['staff', 'fan', 'boomerang', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, heal: 0.5, agi: 0.5 },
    learn: [[1, 'mn_stick'], [2, 'mn_bara'], [3, 'mn_luna'], [5, 'mn_heal'], [7, 'mn_inori'], [10, 'sailor_moon_sig']],
  },

  // ───────────── 2026年10月（第41回 B）: 雪の女王（超級職）→ 第5のせいれい（伝説の職業）（技は abilities-r41b.js。docs/plan-r41-jobs-b.md） ─────────────
  // 賢者＋スーパースター → 雪の女王。氷の 魔法と 歌の 女王（男の子は「雪の王」。masc。見た目 hero-r41b.js の R41B_MASC）
  snow_queen: {
    id: 'snow_queen', name: '雪の女王', kana: 'ゆきのじょおう', short: '雪の女王', tier: 2, req: ['sage', 'superstar'], family: 'magic', color: '#8ad0f0',
    desc: '氷と雪の魔法をあやつる、北の国の女王。賢者とスーパースターをきわめた者だけがなれる。氷のかべで仲間を守り、雪の仲間をよび、心をこめた歌で力をときはなつ。',
    masc: {
      name: '雪の王', short: '雪の王', kana: 'ゆきのおう',
      desc: '氷と雪の魔法をあやつる、北の国の王。賢者とスーパースターをきわめた者だけがなれる。氷のかべで仲間を守り、雪の仲間をよび、心をこめた歌で力をときはなつ。',
      hint: '賢者とスーパースター、両方をきわめた男の人は、氷と雪の国の王になれるらしい…',
    },
    mods: { hp: 1.15, mp: 1.6, str: 0.8, def: 1.1, agi: 1.3, mag: 1.7, heal: 1.25 },
    weapons: ['staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, mp: 0.5, agi: 0.5 },
    learn: [[1, 'sq_tsubute'], [2, 'sq_kabe'], [3, 'sq_yukidaruma'], [5, 'sq_ootoko'], [7, 'sq_uta'], [10, 'snow_queen_sig']],
  },
  // 雪の女王 → 第5のせいれい（雪の女王と ほかの 超級職 1つ）。風・火・水・大地の 4つの せいれいを つなぐ 5つめの せいれい
  // 名前・説明は 男の子も おなじ（見た目だけ hero-r41b.js の R41B_MASC）
  fifth_spirit: {
    id: 'fifth_spirit', name: '第5のせいれい', kana: 'だいごのせいれい', short: 'せいれい', tier: 3, req: ['snow_queen'], reqSuper: 1, family: 'magic', color: '#e4f6ff',
    desc: '風・火・水・大地、4つのせいれいをつなぐ、5つめのせいれい。氷の魔法をきわめ、ほかの超級職も1つきわめた者だけがなれる。4つのせいれいの力を、氷と光で1つにする。',
    mods: { hp: 1.4, mp: 1.7, str: 0.95, def: 1.3, agi: 1.45, mag: 1.75, heal: 1.4 },
    weapons: ['staff', 'fan', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, mp: 1, agi: 0.5 },
    learn: [[1, 'fs_kaze'], [3, 'fs_hi'], [5, 'fs_mizu'], [7, 'fs_daichi'], [8, 'fs_kokoro'], [10, 'fifth_spirit_sig']],
  },

  // ───────────── 2026年10月（第40回）: 2つの 伝説の 職業（技は abilities-jobs10.js。docs/plan-r40-jobs.md） ─────────────
  // 竜の騎士 → 竜魔人（竜の騎士と ほかの 超級職 1つ）。竜と 魔と 人、すべての 力を 目ざめさせた すがた
  ryumajin: {
    id: 'ryumajin', name: '竜魔人', kana: 'りゅうまじん', short: '竜魔', tier: 3, req: ['dragon_knight'], reqSuper: 1, family: 'phys', color: '#2e5e8a',
    desc: '竜の騎士が、竜と魔と人の力をすべて目ざめさせた、最強のすがた。竜の騎士と、ほかの超級職を1つきわめた者だけがなれる。両手の竜の紋章と竜闘気で、魔法剣と大きな光の波をはなつ。',
    mods: { hp: 1.7, mp: 1.1, str: 1.85, def: 1.5, agi: 1.45, mag: 1.35, heal: 0.85 },
    weapons: ['sword', 'spear', 'axe', 'claw', 'none'], shield: true, armor: ['cloth', 'heavy', 'gi', 'robe'], helm: true,
    perLv: { str: 1.5, hp: 1.5, mag: 0.5 },
    learn: [[1, 'rm_monshou'], [3, 'rm_mahouken'], [5, 'rm_otakebi'], [7, 'rm_mamori'], [8, 'rm_honoo'], [10, 'ryumajin_sig']],
  },
  // セーラームーン → ネオ・クイーン・セレニティ（セーラームーンと ほかの 超級職 1つ）。未来の 都の 女王
  // 男の子は タキシード仮面の 先の「キング・エンディミオン」（masc。見た目 hero-r40.js の R40_MASC・技は ability-label.js）
  neo_queen: {
    id: 'neo_queen', name: 'ネオ・クイーン・セレニティ', kana: 'ねおくいーんせれにてぃ', short: 'クイーン', tier: 3, req: ['sailor_moon'], reqSuper: 1, family: 'magic', color: '#c8b4f0',
    desc: '未来の都をおさめる、やさしい月の女王。セーラームーンと、ほかの超級職を1つきわめた者だけがなれる。銀水しょうの光で仲間をいやして守り、月の王国の力で敵をしずめる。',
    masc: {
      name: 'キング・エンディミオン', short: 'キング', kana: 'きんぐえんでぃみおん',
      desc: '未来の都をおさめる、地球の王。タキシード仮面と、ほかの超級職を1つきわめた者だけがなれる。黄金のクリスタルと王の剣で、仲間をいやして守りぬく。',
      hint: 'タキシード仮面と、ほかの超級職を1つきわめた者は、未来の都の王になれるらしい…',
    },
    mods: { hp: 1.45, mp: 1.65, str: 0.95, def: 1.25, agi: 1.4, mag: 1.6, heal: 1.65 },
    weapons: ['staff', 'fan', 'boomerang', 'none'], shield: false, armor: ['cloth', 'robe'], helm: false,
    perLv: { mag: 1, heal: 1, mp: 1 },
    learn: [[1, 'nq_hikari'], [3, 'nq_kekkai'], [5, 'nq_iyashi'], [7, 'nq_fukkatsu'], [8, 'nq_shizume'], [10, 'neo_queen_sig']],
  },

  // ───────────── 2026年10月（第41回 A）: 2つの 伝説の 職業（技は abilities-r41a.js。docs/plan-r41-jobs-a.md） ─────────────
  // 京急の運転士 → 京急の社長（京急の運転士と ほかの 超級職 1つ）。赤い 電車の 会社の いちばん 上
  keikyu_president: {
    id: 'keikyu_president', name: '京急の社長', kana: 'けいきゅうのしゃちょう', short: '京急社長', tier: 3, req: ['keikyu_driver'], reqSuper: 1, family: 'phys', color: '#b8141e',
    desc: '赤い電車を走らせる鉄道会社の社長。京急の運転士と、ほかの超級職を1つきわめた者だけがなれる。号令で仲間をはげまし、ダイヤを立て直し、全部の赤い電車で敵をけちらす。戦いで手に入るお金もふえる。',
    mods: { hp: 1.6, mp: 1.4, str: 1.6, def: 1.55, agi: 1.45, mag: 1.0, heal: 1.15 },
    weapons: ['fan', 'staff', 'spear', 'sword', 'none'], shield: true, armor: ['cloth', 'heavy'], helm: true,
    perLv: { hp: 1, str: 1, def: 0.5, mp: 0.5 },
    passive: { gold: 1.3 },
    learn: [[1, 'kqp_gourei'], [3, 'kqp_tokkyu'], [5, 'kqp_tenken'], [7, 'kqp_daiya'], [8, 'kqp_renketsu'], [10, 'keikyu_president_sig']],
  },
  // 二刀流スター → 野球界の殿堂入り（二刀流スターと ほかの 超級職 1つ）。野球の 歴史に 名を のこした 名選手
  hall_of_fame: {
    id: 'hall_of_fame', name: '野球界の殿堂入り', kana: 'やきゅうかいのでんどういり', short: '殿堂入り', tier: 3, req: ['nitoryu'], reqSuper: 1, family: 'phys', color: '#d6a02e',
    desc: '野球の歴史に名をのこした、伝説の名選手。二刀流スターと、ほかの超級職を1つきわめた者だけがなれる。予告ホームランに消える魔球、仲間との円じんで、チームを勝利にみちびく。',
    mods: { hp: 1.7, mp: 1.2, str: 1.85, def: 1.45, agi: 1.6, mag: 1.0, heal: 1.05 },
    weapons: ['bat', 'none'], shield: false, armor: ['cloth', 'gi', 'heavy'], helm: true,
    perLv: { str: 1.5, agi: 1, hp: 0.5 },
    learn: [[1, 'hof_yokoku'], [3, 'hof_makyu'], [5, 'hof_enjin'], [7, 'hof_sanshin'], [8, 'hof_allstar'], [10, 'hall_of_fame_sig']],
  },

  // ───────────── 2026年10月（第43回）: 配管工 → ひげおやじ → マリオ（技は abilities-r43j.js。docs/plan-r43-jobs.md） ─────────────
  // データの 名前は 女の子（ももの姫 → おてんば姫 → ピーチ）。男の子は masc で 配管工・ひげおやじ・マリオ（雪の女王／雪の王 と おなじ）
  // 強さ・技は 男女 おなじ（力と 素早さ。ジャンプと ふみつけ）。見た目は hero-r43j.js（男の子は R43J_MASC）
  plumber: {
    id: 'plumber', name: 'ももの姫', kana: 'もものひめ', short: 'もも姫', tier: 0, family: 'phys', color: '#f27aa8',
    desc: 'キノコの国から来た、元気なおひめさま。高くジャンプして敵をふみつけ、スパナで仲間をなおし、土管にもぐってにげる。力と素早さが高い。きわめるとおてんば姫になれる。',
    masc: {
      name: '配管工', short: '配管工', kana: 'はいかんこう',
      desc: '赤いぼうしと青いつなぎの、はたらき者の配管工。高くジャンプして敵をふみつけ、スパナで仲間をなおし、土管にもぐってにげる。力と素早さが高い。きわめるとひげおやじになれる。',
    },
    mods: { hp: 1.1, mp: 0.85, str: 1.25, def: 0.95, agi: 1.3, mag: 0.8, heal: 0.85 },
    weapons: ['axe', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { str: 0.5, agi: 0.5 },
    learn: [[1, 'pl_jump'], [2, 'pl_spanner'], [3, 'pl_dokan'], [5, 'pl_dash'], [7, 'pl_hammer'], [10, 'plumber_sig']],
  },
  mustache: {
    id: 'mustache', name: 'おてんば姫', kana: 'おてんばひめ', short: 'おてんば', tier: 1, req: ['plumber'], family: 'phys', color: '#e8508a',
    desc: 'じっとしていられない、元気いっぱいのおひめさま。火の玉を投げ、キノコで大きくなり、こうらをけって敵全体をけちらす。ももの姫をきわめるとなれる。',
    masc: {
      name: 'ひげおやじ', short: 'ひげ', kana: 'ひげおやじ',
      desc: '鼻の下のりっぱなひげがじまんの、たよれる配管工。火の玉を投げ、キノコで大きくなり、こうらをけって敵全体をけちらす。配管工をきわめるとなれる。',
    },
    mods: { hp: 1.2, mp: 0.95, str: 1.4, def: 1.05, agi: 1.4, mag: 0.85, heal: 0.9 },
    weapons: ['axe', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { str: 1, agi: 0.5 },
    learn: [[1, 'mu_fire'], [2, 'mu_kinoko'], [3, 'mu_koura'], [5, 'mu_pow'], [7, 'mu_1up'], [10, 'mustache_sig']],
  },
  mario: {
    id: 'mario', name: 'ピーチ', kana: 'ぴーち', short: 'ピーチ', tier: 2, req: ['mustache'], family: 'phys', color: '#ff8ab8',
    desc: 'キノコの国をおさめる、ピンクのドレスのおひめさま。スターで光りかがやき、ヒップドロップで敵を気ぜつさせ、スーパースターラッシュで敵全体をとびこえる。',
    masc: {
      name: 'マリオ', short: 'マリオ', kana: 'まりお',
      desc: '赤いぼうしと青いつなぎの、世界一有名なひげの配管工。スターで光りかがやき、ヒップドロップで敵を気ぜつさせ、スーパースターラッシュで敵全体をとびこえる。',
      hint: 'ひげおやじをきわめた男の人は、伝説の配管工になれるらしい…',
    },
    mods: { hp: 1.45, mp: 1.1, str: 1.6, def: 1.25, agi: 1.55, mag: 1.0, heal: 1.0 },
    weapons: ['axe', 'boomerang', 'none'], shield: false, armor: ['cloth', 'gi', 'robe'], helm: true,
    perLv: { hp: 1, str: 1, agi: 1 },
    learn: [[1, 'mr_hip'], [2, 'mr_star'], [3, 'mr_egg'], [5, 'mr_kinoko'], [7, 'mr_kart'], [10, 'mario_sig']],
  },
};

// 第51回 C1: 幻の職業（jobs-phantom-a.js）
Object.assign(JOBS, PHANTOM_JOBS_A);

// 第33回: 学校の 職業（3年B組の担任の passive.classmates で 数える。学校に 通う 子どもの 職業）
export const SCHOOL_JOBS = ['schoolkid', 'middleschooler', 'highschooler', 'wizard_student', 'harry', 'sailor_soldier', 'sailor_moon', 'shonen_tantei'];

// 第51回: 幻の職業・天気の職業の 定義を ここで まぜる（各班が 1行ずつ。ALL_JOBS・タグ より 前に）
//   例: Object.assign(JOBS, PHANTOM_JOBS_A);（import は ファイルの 上に）

// 第51回 W の 天気の 職業（jobs-weather.js）
Object.assign(JOBS, WEATHER_JOBS);
// 第51回 C3 の 幻の職業（jobs-phantom-c.js）
Object.assign(JOBS, PHANTOM_JOBS_C);
Object.assign(JOBS, PHANTOM_JOBS_B);
// 第66回: 伝説の職業（jobs-legend-r66a〜d.js）
Object.assign(JOBS, LEGEND_R66A_JOBS, LEGEND_R66B_JOBS, LEGEND_R66C_JOBS, LEGEND_R66D_JOBS, JOBS_R66E1, JOBS_R66E2);
// 第82回 A: 犬夜叉の 系統（jobs-r82a.js）
Object.assign(JOBS, JOBS_R82A);
// 第82回 B班: YAIBA の 系統（jobs-r82b.js）
Object.assign(JOBS, JOBS_R82B);
// 第83回 B班: ぬ〜べ〜の 系統（jobs-r83b.js）
Object.assign(JOBS, JOBS_R83B);
// 第83回 A班: 封神演義の 系統（jobs-r83a.js）
Object.assign(JOBS, JOBS_R83A);
// 第84回 B班: らんま1/2 の 系統（jobs-r84b.js）
Object.assign(JOBS, JOBS_R84B);
// 第84回 A班: 幽☆遊☆白書の 系統（jobs-r84a.js）
Object.assign(JOBS, JOBS_R84A);
// 第85回 B班: 烈火の炎の 系統（jobs-r85b.js）
Object.assign(JOBS, JOBS_R85B);
// 第85回 A班: スレイヤーズの 系統（jobs-r85a.js）
Object.assign(JOBS, JOBS_R85A);
// 第86回 B班: 幻の職業 天下一の格闘王・混とんの大軍師（jobs-r86b.js）
Object.assign(JOBS, JOBS_R86B);
// 第86回 A班: 幻の職業 2つ（jobs-r86a.js）
Object.assign(JOBS, JOBS_R86A);
// 第98回: きずなの職業（kizuna.js の 一覧の ぜんぶ。足す ときは kizuna.js に 1行）
for (const k of KIZUNA) JOBS[k.job.id] = k.job;

// リレミト・トヘロス・マモノヨセを 覚える 職業（abilities-field27.js）
applyField27Learn(JOBS);
// 第35回: 職業の タグ（2〜4こ。合体技の 組に 使う。一覧と 意味は data/job-tags.js）
for (const [id, tags] of Object.entries(JOB_TAGS)) if (JOBS[id]) JOBS[id].tags = tags;

// はじめに えらべる 職業（基本職）
export const JOB_ORDER = ['warrior', 'monk', 'priest', 'mage', 'performer', 'jester', 'salaryman', 'idol', 'railman', 'ballplayer',
  'schoolkid', 'civil_local', 'cook', 'parttimer', 'neet', 'saiyan', 'youtuber', 'gamer', 'okan',
  'spy', 'shonen_tantei', 'neko_robot', 'kappa', 'rurouni',
  // 第33回
  'magician', 'alchemist',
  // 第43回
  'plumber',
  // 第51回 W
  'kishou'];
export const ADVANCED_ORDER = ['battlemaster', 'paladin', 'magic_knight', 'pirate', 'holyfist', 'ninja', 'tamer', 'sage', 'superstar', 'fortune',
  'samurai', 'bucho', 'major_leaguer', 'middleschooler', 'civil_national', 'police', 'firefighter', 'train_driver',
  'patissier', 'seishain', 'comedian', 'chuuni', 'super_saiyan', 'setsubiya', 'streamer', 'pro_gamer', 'saikyo_okan', 'shachiku',
  'rakuten_cardman', 'kisatsu', 'assassin', 'esper', 'oshiri_tantei', 'creator', 'mimi_robot', 'hanakappa',
  'hitokiri',
  // 第33回
  'kaito', 'wizard_student', 'state_alchemist', 'sailor_soldier',
  // 第43回
  'mustache',
  // 第51回 W
  'otenki_caster'];
export const SUPER_ORDER = ['dragon_knight', 'archmage', 'high_priest', 'god_hand', 'summoner', 'magic_swordsman', 'guardian', 'hero', 'monster_master', 'star_diva',
  'sword_master', 'shogun', 'shacho', 'nitoryu', 'highschooler', 'career', 'fruit_idol', 'storm_idol', 'keikyu_driver',
  'star_chef', 'tatakiage', 'm1_champion', 'daikenja', 'datenshi', 'ss2', 'ryonetsu', 'rubber', 'black_star',
  'enbashira', 'black_org', 'doraemon', 'kinniku_kappa', 'konoha', 'himura',
  // 第33回
  'kaito_kid', 'harry', 'fullmetal', 'sailor_moon',
  // 第41回 B
  'snow_queen',
  // 第43回
  'mario',
  // 第51回 W
  'tenkou_tsukai', 'meitantei' /* 第64回: 上級職 → 超級職（家族が 決めた） */,
  // 第66回 E班（jobs-r66e1・e2.js。できた 物だけ）
  ...[...SUPER_R66E1_ORDER, ...SUPER_R66E2_ORDER].filter((id) => JOBS[id]),
];
// 伝説の 職業（超級職の 先）
export const LEGEND_ORDER = ['loto_hero', 'ss3', 'nika', 'maou', 'facility_genius', 'hakaishin', 'hinokami', 'hokage', 'abarenbo_shogun', 'hiten', 'homeroom_3b',
  // 第40回
  'ryumajin', 'neo_queen',
  // 第41回 B
  'fifth_spirit',
  // 第41回 A
  'keikyu_president', 'hall_of_fame',
  // 第66回（jobs-legend-r66a〜d.js。できた 物だけ）
  ...[...LEGEND_R66A_ORDER, ...LEGEND_R66B_ORDER, ...LEGEND_R66C_ORDER, ...LEGEND_R66D_ORDER, ...LEGEND_R66E1_ORDER, ...LEGEND_R66E2_ORDER].filter((id) => JOBS[id])];
// 第82回 A: 犬夜叉の 系統（jobs-r82a.js。それぞれの ランクの おわりに）
JOB_ORDER.push(...BASE_R82A_ORDER); ADVANCED_ORDER.push(...ADV_R82A_ORDER); SUPER_ORDER.push(...SUPER_R82A_ORDER); LEGEND_ORDER.push(...LEGEND_R82A_ORDER);
// 第82回 B班: YAIBA の 系統を 段ごとの ならびの おわりに（jobs-r82b.js の R82B_ORDERS）
[JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER].forEach((list, i) => list.push(...R82B_ORDERS[i]));
// 第83回 B班: ぬ〜べ〜の 系統を 段ごとの ならびの おわりに（jobs-r83b.js の R83B_ORDERS。基本職は ない）
[JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER].forEach((list, i) => list.push(...R83B_ORDERS[i]));
// 第83回 A班: 封神演義の 系統を 段ごとの ならびの おわりに（jobs-r83a.js の R83A_ORDERS）
[JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER].forEach((list, i) => list.push(...R83A_ORDERS[i]));
// 第84回 B班: らんま1/2 の 系統を 段ごとの ならびの おわりに（jobs-r84b.js の R84B_ORDERS。基本職は ない）
[JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER].forEach((list, i) => list.push(...R84B_ORDERS[i]));
// 第84回 A班: 幽☆遊☆白書の 系統を 段ごとの ならびの おわりに（jobs-r84a.js の R84A_ORDERS）
[JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER].forEach((list, i) => list.push(...R84A_ORDERS[i]));
// 第85回 B班: 烈火の炎の 系統を 段ごとの ならびの おわりに（jobs-r85b.js の R85B_ORDERS。基本職・上級職は ない）
[JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER].forEach((list, i) => list.push(...R85B_ORDERS[i]));
// 第85回 A班: スレイヤーズの 系統を 段ごとの ならびの おわりに（jobs-r85a.js の R85A_ORDERS。基本職は ない）
[JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER].forEach((list, i) => list.push(...R85A_ORDERS[i]));
// 第51回: 幻の職業（伝説の 上。tier 4。なる 条件は「きわめた 職業 2つ（req）」＋やりこみの 条件（data/phantom.js）。docs/plan-r51-phantom.md）
// 職業の 定義は jobs-phantom-a/b/c.js（C1〜C3）。まだ ない 職業は 一覧に 入れない（PHANTOM_LIVE）
export const PHANTOM_ORDER = ['pirate_king', 'super_hero', 'sun_hokage', 'facility_ai', 'detective_king', 'galaxy_queen',
  'grand_magus', 'sword_saint', 'cosmic_okan', 'chaos_creator', 'dream_stadium', 'weather_god'];
// 第86回 B班: 天下一の格闘王・混とんの大軍師（jobs-r86b.js。幻の書の しるしの じゅんも この ならび）
PHANTOM_ORDER.push(...R86B_JOBS);
// 第86回 A班: 人とようかいのかけ橋・竜神の剣士（jobs-r86a.js。おわりに 足す ので 前の 12この 掲示板の しるし〈ビット〉は かわらない）
PHANTOM_ORDER.push(...R86A_PHANTOM);
// 第98回: きずなの職業（kizuna.js の ならびの じゅん。おわりに 足す ので 前の 16この 掲示板の しるし〈ビット〉は かわらない）
PHANTOM_ORDER.push(...KIZUNA_IDS);
export const PHANTOM_LIVE = PHANTOM_ORDER.filter((id) => JOBS[id]);
export const ALL_JOBS = [...JOB_ORDER, ...ADVANCED_ORDER, ...SUPER_ORDER, ...LEGEND_ORDER, ...PHANTOM_LIVE];
export const TIER_NAMES = ['基本職', '上級職', '超級職', '伝説の職業', '幻の職業'];
// 神殿で ならべる じゅん（ランクごと）
export const TIER_ORDERS = [JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, LEGEND_ORDER, PHANTOM_LIVE];

// 職業レベルに ひつような たたかいの かず（るいけい。上級・超級は すこし おおい）
// 第38回 B: 超級職・伝説の職業は 職業の試練で Lv10 より 上（JOB_TOP_LEVEL まで）。Lv11 からも つづき（1つごとに 24・26・28…回 ふえる）
// 第65回 D1: 三の試練で Lv25 まで（20 → 25。Lv21〜25 も おなじ 式の つづき）
// JOB_MAX_LEVEL（10）は「マスター」の レベルの まま（なる ための じょうけん・ペナルティが 軽い・ひらめき など）。上限は data/job-trials.js
export const JOB_TOP_LEVEL = 25;
const BATTLES = [0, 3, 7, 13, 21, 31, 43, 58, 76, 98];
for (let lv = BATTLES.length + 1; lv <= JOB_TOP_LEVEL; lv++) BATTLES.push(BATTLES[lv - 2] + 2 * (lv - 10) + 22);
const TIER_MULT = [1, 1.4, 1.8, 2.2, 2.6];
// 職業レベルの 上がりにくさ（1.4 … はじめの 版の 1.4倍 たたかう ひつようが ある）。上がった レベルは そのまま
export const JOB_RATE = 1.4;
export function jobBattlesForLevel(lv, tier = 0) {
  if (lv <= 1) return 0;
  return Math.round(BATTLES[Math.min(JOB_TOP_LEVEL, lv) - 1] * (TIER_MULT[tier] || 1) * JOB_RATE);
}

// なる ための じょうけんの くみあわせ（req と reqAlt。どれか 1つを ぜんぶ マスターすれば なれる）
export function jobReqSets(id) {
  const j = JOBS[id];
  if (!j?.req) return [];
  return [j.req, ...(j.reqAlt || [])];
}

// その 職業の もとに なった 基本職（上級職なら 2つ、超級職なら もっと）
const baseCache = new Map();
export function jobBases(id) {
  if (baseCache.has(id)) return baseCache.get(id);
  const j = JOBS[id];
  let out = [];
  if (j) {
    if (!j.req) out = [id];
    else for (const set of jobReqSets(id)) for (const r of set) for (const b of jobBases(r)) if (!out.includes(b)) out.push(b);
  }
  out.sort((a, b) => JOB_ORDER.indexOf(a) - JOB_ORDER.indexOf(b));
  baseCache.set(id, out);
  return out;
}

// その 職業と、そこに いたるまでの 職業 ぜんぶ
const ancCache = new Map();
export function jobAncestry(id) {
  if (ancCache.has(id)) return ancCache.get(id);
  const out = new Set([id]);
  for (const set of jobReqSets(id)) for (const r of set) for (const a of jobAncestry(r)) out.add(a);
  ancCache.set(id, out);
  return out;
}

// なる ための じょうけんの せつめい（例: 「戦士Lv10＋武闘家Lv10」「僧侶Lv10＋魔法使いLv10 または 遊び人Lv10」）
// name: 職業の なまえの 出し方（まだ ひみつの 職業を「？？？？」に する ときなど）
export function jobReqText(id, name = (r) => JOBS[r].name) {
  const sup = JOBS[id]?.reqSuper ? `＋ほかの超級職${JOBS[id].reqSuper}つLv${JOB_MAX_LEVEL}` : '';
  return jobReqSets(id).map((set) => set.map((r) => `${name(r)}Lv${JOB_MAX_LEVEL}`).join('＋') + sup).join(' または ');
}

// ロトの勇者の じょうけんの のこり: req の ほかに マスターしている 超級職の かず（jobs … char.jobs）
export function superMasteredCount(jobs, id) {
  const req = new Set(JOBS[id]?.req || []);
  return SUPER_ORDER.filter((j) => !req.has(j) && (jobs?.[j]?.lv || 0) >= JOB_MAX_LEVEL).length;
}

// 体で なれるか（フルーツジッパーは 女性だけ、アラシは 男性だけ）
// look.body が ない・ふつうで ない 人は 男性 あつかい（えも 男性で かく。looks.js の lookIds と おなじ）
export const BODY_NAMES = ['男性', '女性'];
export function jobBodyOk(id, look) {
  const need = JOBS[id]?.body;
  if (need === undefined) return true;
  return (look?.body === 1 ? 1 : 0) === need;
}

// 神殿の うわさ（まだ ひみつの 超級職。もとの 職業を はじめた 人に だけ、名前を ださずに 聞こえる）
export const JOB_HINTS = {
  dragon_knight: '剣と呪文、両方をきわめた戦士には、伝説の竜の力が目ざめるらしい…',
  archmage: '呪文と魔法の剣をきわめた者だけが、消滅の呪文を使えるらしい…',
  high_priest: '回復の呪文と聖なる守りをきわめた者は、神に選ばれるらしい…',
  god_hand: '戦いの達人が聖なるこぶしもきわめると、神のこぶしを手にするらしい…',
  summoner: 'タロットと呪文をきわめた者は、天地のせいれいを呼べるらしい…',
  magic_swordsman: '魔法の剣と忍びのわざをきわめると、闇の剣が使えるらしい…',
  guardian: '聖なる騎士と海の男、2つの道をきわめると、守りの頂点に立てるらしい…',
  hero: '3つの上級職をきわめた者だけが、本当の勇者になれるらしい…',
  monster_master: '魔物と心を通わせ、呪文もきわめた者は、魔物の王になれるらしい…',
  star_diva: 'スターのかがやきと占いの力を合わせると、星の歌が歌えるらしい…',
  sword_master: 'たくさんの剣の道をきわめた者は、剣聖とよばれるらしい…',
  shogun: 'サムライと忍びをしたがえる者は、天下人になれるらしい…',
  shacho: '部長をきわめると、ついに会社のトップになれるらしい…',
  nitoryu: '海の向こうで大活やくした選手は、投げても打っても世界一になれるらしい…',
  highschooler: '中学生をきわめると、青春いっぱいの高校に進めるらしい…',
  career: '国家公務員をきわめたエリートは、国を動かす仕事につけるらしい…',
  fruit_idol: 'スーパースターをきわめた女性は、フルーツのようにカラフルなアイドルになれるらしい…',
  storm_idol: 'スーパースターをきわめた男性は、嵐のようにかっこいいアイドルになれるらしい…',
  keikyu_driver: '運転士をきわめると、赤い電車を120キロで走らせる運転士になれるらしい…',
  star_chef: 'パティシエをきわめた料理人は、世界一のシェフとよばれるらしい…',
  tatakiage: '正社員をきわめた人は、自分の会社を作れるらしい…',
  m1_champion: 'お笑い芸人をきわめた人は、日本一のまんざい師になれるらしい…',
  daikenja: '賢者をきわめた者は、さらにその先の、大いなる賢者になれるらしい…',
  loto_hero: '勇者と、ほかの2つの超級職をきわめた者は、伝説の勇者の名をつげるらしい…',
  datenshi: '中二病をきわめると、天から落ちた天使になれるらしい…',
  ss2: 'スーパーサイヤ人をきわめると、いなずまをまとった、さらに上のすがたになれるらしい…',
  ryonetsu: '設備屋をきわめると、空調と省エネのプロフェッショナル集団の一員になれるらしい…',
  rubber: '海賊をきわめた者が、ふしぎな実を食べると、体がゴムのようにのびるらしい…',
  ss3: 'スーパーサイヤ人2と、ほかの超級職を1つきわめた者は、長い金色のかみのすがたになれるらしい…',
  nika: 'ゴム人間と、ほかの超級職を1つきわめた者には、太陽の神の力が目ざめるらしい…',
  maou: '勇者とダ天使、光とやみの両方をきわめた者は、すべての魔物の王になるらしい…',
  black_star: '社ちくをきわめた者は、休みの日も会社にいる、伝説の社員になれるらしい…',
  facility_genius: 'ryonetsuと、ほかの超級職を1つきわめた者は、建物のすべてを見守る天才になれるらしい…',
  hakaishin: '魔王とゴッドハンドをきわめた者は、すべてをはかいする神になれるらしい…',
  enbashira: 'きさつ隊をきわめた剣士は、炎のように燃える柱になれるらしい…',
  hinokami: '炎柱と、ほかの超級職を1つきわめた者は、すべての呼吸のはじまりを受けつげるらしい…',
  black_org: '殺し屋をきわめた者には、黒いコートのなぞの組織から、さそいが来るらしい…',
  doraemon: '耳無しネコ型ロボットをきわめると、22世紀からやって来た、あのロボットになれるらしい…',
  kinniku_kappa: 'はなかっぱをきわめて、ニンニクを食べると、筋肉がムキムキになるらしい…',
  konoha: '忍者をきわめた者は、木の葉の里の忍びになれるらしい…',
  hokage: '木の葉の忍びと、ほかの超級職を1つきわめた者は、里の長になれるらしい…',
  abarenbo_shogun: '将軍と、ほかの超級職を1つきわめた者は、白い馬で町を走る、あの上様になれるらしい…',
  himura: '人斬りばっ刀さいをきわめた剣士は、心をしずめて、仲間を守る剣を手にするらしい…',
  hiten: 'ひ村ばっ刀さいと、ほかの超級職を1つきわめた者は、飛天御剣流のおく義を受けつげるらしい…',
  // 第33回
  kaito_kid: 'かいとうをきわめた者は、月夜にあらわれる白いマントの大どろぼうになれるらしい…',
  harry: '魔法学校の生徒をきわめると、おでこにいなずまのきずがある、あの少年になれるらしい…',
  fullmetal: '国家れん金術師をきわめた者は、両手を合わせるだけでれん成できるらしい…',
  sailor_moon: '美少女戦士をきわめると、月のプリンセスの力が目ざめるらしい…',
  homeroom_3b: '高校生と地方公務員、学校と町の両方をきわめた者は、熱血先生として3年B組を受けもてるらしい…',
  // 第40回
  ryumajin: '竜の騎士と、ほかの超級職を1つきわめた者は、竜と魔と人、すべての力を1つにできるらしい…',
  neo_queen: 'セーラームーンと、ほかの超級職を1つきわめた者は、未来の都の女王になれるらしい…',
  // 第41回 B
  snow_queen: '賢者とスーパースター、両方をきわめた女の人は、氷と雪の国の女王になれるらしい…',
  fifth_spirit: '氷と雪の国をおさめる者が、ほかの超級職も1つきわめると、4つのせいれいをつなぐ、5つめのせいれいになれるらしい…',
  // 第41回 A
  keikyu_president: '京急の運転士と、ほかの超級職を1つきわめた者は、赤い電車の会社のいちばん上に立てるらしい…',
  hall_of_fame: '二刀流スターと、ほかの超級職を1つきわめた者は、野球の歴史に名をのこせるらしい…',
  // 第43回（男の子は masc.hint）
  mario: 'おてんば姫をきわめた女の人は、キノコの国をおさめるおひめさまになれるらしい…',
  // 第51回: 幻の職業（きわめておく 職業を 1つでも はじめた 人に、名前を ださずに。数は 言わない。data/phantom.js の phantomRumors）
  pirate_king: 'ゴムの体で海をかけた者が、海賊の道もきわめて、ゴムゴムの技を何百回も使うと、海の王になれるらしい…',
  super_hero: 'ロトの勇者が、金色のかみの戦士の力もきわめて、雷の呪文とかめはめ波をうちつづけると、伝説をこえる勇者になれるらしい…',
  sun_hokage: '日の呼吸と火影、2つの道をきわめて、ヒノカミ神楽と忍術をみがきつづけた者は、日の光をまとう火影になれるらしい…',
  facility_ai: '建物を見守る天才が、ものを作る力もきわめて、仲間を何度も助けつづけると、建物のすべてを動かす頭脳になれるらしい…',
  detective_king: '名探ていとおしり探てい、2つの探ていの道をきわめて、推理をかさねた者は、探ていの王になれるらしい…',
  galaxy_queen: '月の女王と5つめのせいれい、2つの光をきわめて、回復の呪文をとなえつづけた者は、星の海をおさめる女王になれるらしい…',
  grand_magus: '大魔道士と、いなずまのきずの少年、2つの魔法の道をきわめて、攻撃の呪文をうちつづけた者は、魔法の王になれるらしい…',
  sword_saint: '飛天御剣流と上様の剣、2つの剣をきわめて、会心の一撃をかさねた者は、天下一の剣聖になれるらしい…',
  cosmic_okan: '最強のおかんが、熱血先生の道もきわめて、しかりつづけると、宇宙一のおかんになれるらしい…',
  chaos_creator: 'はかい神と、ものを作る者、2つの道をきわめて、とてつもない一撃を何度も出した者は、はかいと創造の神になれるらしい…',
  dream_stadium: '赤い電車の社長と野球の殿堂入り、2つの道をきわめて、電車と速球をみがいた者は、夢の球場へ走る電車になれるらしい…',
  weather_god: '天気をあやつる者と天地雷鳴士、2つの道をきわめて、晴れと雨とかみなりを使いこなした者は、天気の神になれるらしい…',
  // 第51回 W
  tenkou_tsukai: 'お天気キャスターをきわめた者は、空そのものをあやつれるらしい…',
  meitantei: 'おしりで事件を解く探ていをきわめた者は、どんななぞも見ぬく名探ていになれるらしい…',
};
// 第51回 C3 の 幻の職業の うわさ（jobs-phantom-c.js）
Object.assign(JOB_HINTS, PHANTOM_HINTS_C);
// 第66回 B班の 伝説の職業の うわさ（jobs-legend-r66b.js）
Object.assign(JOB_HINTS, LEGEND_R66B_HINTS);
// 第66回 A の 伝説の 職業の うわさ（jobs-legend-r66a.js）
Object.assign(JOB_HINTS, LEGEND_R66A_HINTS);
// 第66回 C班の 伝説の職業の うわさ（jobs-legend-r66c.js）
Object.assign(JOB_HINTS, LEGEND_R66C_HINTS);
// 第66回 D班の 伝説の職業の うわさ（jobs-legend-r66d.js。ロゼッタの 男の子は masc.hint）
Object.assign(JOB_HINTS, LEGEND_R66D_HINTS);
// 第66回 E1班の うわさ（jobs-r66e1.js）
Object.assign(JOB_HINTS, HINTS_R66E1);
// 第66回 E2 の 超級職・伝説の職業の うわさ（jobs-r66e2.js）
Object.assign(JOB_HINTS, HINTS_R66E2);
// 第82回 A: 犬夜叉の 系統の うわさ（jobs-r82a.js）
Object.assign(JOB_HINTS, HINTS_R82A);
// 第82回 B班: ヤイバ・竜神けんのサムライの うわさ（jobs-r82b.js）
Object.assign(JOB_HINTS, HINTS_R82B);
// 第83回 B班: ぬ〜べ〜・おにの手のじごく先生の うわさ（jobs-r83b.js）
Object.assign(JOB_HINTS, HINTS_R83B);
// 第83回 A班: 太公望・ほう神の大軍師の うわさ（jobs-r83a.js）
Object.assign(JOB_HINTS, HINTS_R83A);
// 第84回 B班: 早おとめ乱馬・飛竜しょう天はの達人の うわさ（jobs-r84b.js）
Object.assign(JOB_HINTS, HINTS_R84B);
// 第84回 A班: うら飯ゆう助・魔界の王の子の うわさ（jobs-r84a.js）
Object.assign(JOB_HINTS, HINTS_R84A);
// 第85回 B班: 炎術士・八竜の炎術士・烈火の うわさ（jobs-r85b.js）
Object.assign(JOB_HINTS, HINTS_R85B);
// 第85回 A班: 天才美少女魔道士リナ・ドラまたの うわさ（jobs-r85a.js。男の子の リナは masc.hint）
Object.assign(JOB_HINTS, HINTS_R85A);
// 第86回 B班: 天下一の格闘王・混とんの大軍師の うわさ（jobs-r86b.js）
Object.assign(JOB_HINTS, HINTS_R86B);
// 第86回 A班: 人とようかいのかけ橋・竜神の剣士の うわさ（jobs-r86a.js）
Object.assign(JOB_HINTS, HINTS_R86A);
// 第98回: きずなの職業の うわさ（kizuna.js）
Object.assign(JOB_HINTS, kizunaMap('hint'));
