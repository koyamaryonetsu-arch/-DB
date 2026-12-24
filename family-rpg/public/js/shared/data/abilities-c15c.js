// 第5部「名もない大地」第1章 第3幕「ドンドコ村」の 魔物・からくりおり・船長の 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c15c.js の c15cEffect）:
//   おり … c15cOpen とびらを 開ける（前ぶれ）・c15cCatch がしゃん・c15cShake 中を ゆらす・c15cSpit はき出す・c15cRest 休み・c15cKnock 命令「中からたたく」・c15cSing 命令「歌う」
//   船長 … c15cRoll たる（前ぶれ）・c15cBarrel たるが 来た・c15cTick チクタク（前ぶれ）・c15cFlub 失敗・c15cTied ぐるぐる巻き
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m10.js）。船長の 技の 名前・文は c15c-crew.js の CREW_BATTLE
import { CREW_BATTLE as CB } from './c15c-crew.js';

export const OPEN = 'm15g_open', CATCH = 'm15g_catch', SHAKE = 'm15g_shake', SPIT = 'm15g_spit', HISS = 'm15g_hiss', REST = 'm15g_rest', KNOCK = 'm15g_knock', SING = 'm15g_sing';
export const ROLLB = 'm15c_roll', BARREL = 'm15c_barrel', TICK = 'm15c_tick', FLUB = 'm15c_flub', TIED = 'm15c_tied';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const mine = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });

export const C15C_ABILITIES = {
  // ── タイコガエル ──
  m15_fr_drum: {
    name: 'ぽんぽこ腹太鼓', kana: 'ぽんぽこはらだいこ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.86 }, { type: 'atbSet', sub: 12, chance: 0.2, msg: '{t}は、音にびっくりして、動きが止まった！', failMsg: '{t}は、びくともしない！' }] }, cast: 'ぽん！ぽん！ぽぽぽん！{a}が、おなかの太鼓を打ち鳴らした！', anim: 'quake',
    desc: 'おなかの太鼓で、敵みんなにダメージ。次の番が、遅くなることがある。',
  },
  m15_fr_beat: {
    name: '応援のリズム', kana: 'おうえんのりずむ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'atk', mult: 1.2, dur: 28 }, { type: 'atbSet', add: 14, msg: '{t}は、リズムに乗って、体がはずんだ！' }] }, cast: 'ドン、ドコ、ドン！{a}のリズムに、みんなの体が、はずみだした！', anim: 'heal_dance',
    desc: '楽しい太鼓で、味方みんなの力を上げる。次の番も、早く来る。',
  },
  // ── ツルツルヅル ──
  m15_vn_tickle: {
    name: 'こちょこちょヅル', kana: 'こちょこちょづる', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.37, hits: 4 }, cast: '枝から、しゅるしゅる…こちょこちょこちょ！{a}が、{t}をくすぐった！', anim: 'whip',
    desc: '長いつるで、1体を4回くすぐる。笑いすぎて、おなかがいたくなる。',
  },
  m15_vn_fruit: {
    name: '木の実ぽいぽい', kana: 'きのみぽいぽい', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.84 }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.3 }] }, cast: 'ぽい、ぽい、ぽーい！{a}が、枝から木の実を投げてきた！', anim: 'smash',
    desc: '枝の上から木の実を投げて、敵みんなにダメージ。守りを下げることがある。',
  },
  // ── パックンカサ ──
  m15_ks_munch: {
    name: 'ぱっくんちょ', kana: 'ぱっくんちょ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.4 }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.3 }] }, cast: '{a}の花が、ぱたんと閉じて…{t}を、ぱくっ！すぐに、ぺっ！', anim: 'smash',
    desc: '花を閉じて、1体をぱくっと一口。すぐに出してくれる。力を下げることがある。',
  },
  m15_ks_rain: {
    name: '花かさの夕立', kana: 'はなかさのゆうだち', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'water' }, { type: 'debuff', stat: 'mag', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、かさをくるくる回すと、ざあっと夕立が来た！', anim: 'ice2',
    desc: 'かさを回して夕立をよび、敵みんなに水のダメージ。魔力を下げることがある。',
  },
  // ── コノハガクレ ──
  m15_lf_edge: {
    name: '木の葉返し', kana: 'このはがえし', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.72, hits: 2, critBonus: 0.08 }, cast: 'ひらひら…しゃっ！葉っぱのふりをした{a}が、{t}に切りかかった！', anim: 'slash_heavy',
    desc: '落ち葉のふりで近づいて、1体を2回切る。会心が、少し出やすい。',
  },
  m15_lf_hide: {
    name: 'みんなで葉っぱ', kana: 'みんなではっぱ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.22, dur: 28 }, { type: 'regen', base: [22, 28], thr: 70, dur: 18 }] }, cast: '{a}が、みんなに大きな葉っぱをかぶせた！…どこにいるか、分からない！', anim: 'heal_dance',
    desc: '味方みんなに葉っぱをかぶせて、守りを上げる。HPも、少しずつ回復する。',
  },
  // ── マネシドリュウ ──
  m15_tc_peck: {
    name: 'くちばしドリル', kana: 'くちばしどりる', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 0.49, hits: 3 }, cast: 'きゅるるるっ！{a}が、くちばしを先にして、{t}に飛び込んだ！', anim: 'slash_heavy',
    desc: '大きなくちばしで飛び込んで、1体に3回ダメージ。',
  },
  m15_tc_mimic: {
    name: 'ごはんだよ！のまね', kana: 'ごはんだよのまね', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [108, 122], thr: 99 }, { type: 'status', status: 'confuse', chance: 0.15, turns: [1, 2] }] }, cast: '{a}「ゴハンダヨー！」…だれの声！？みんな、一斉に振り向いた！', anim: 'void',
    desc: '家の人の声をまねする。敵みんなにダメージ。混乱させることがある。',
  },
  // ── タキスベリ ──
  m15_ot_slide: {
    name: 'つるつる大すべり', kana: 'つるつるおおすべり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 1.42, idn: { recoil: 'slow' } }, cast: 'しゅーーーっ！{a}が、おなかですべって、{t}にどーん！', anim: 'smash',
    desc: '水の上をすべって、1体に大きな体当たり。止まれないので、自分も少し休む。',
  },
  m15_ot_splash: {
    name: '滝つぼジャンプ', kana: 'たきつぼじゃんぷ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [122, 136], thr: 99, element: 'water' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、高く飛び上がって…ざっぱーーん！', anim: 'ice2',
    desc: '高い所から水に飛び込んで、敵みんなに水のダメージ。素早さを下げることがある。',
  },

  // ── からくりおり ──
  m15g_claw: { name: 'つかむつめ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: 'ういーん…がしっ！{a}の大きなつめが、{t}をつかんだ！', anim: 'smash', desc: 'からくりのつめでつかんで、1人にダメージ。' },
  m15g_steam: { name: 'しゅーっと湯気', ...M, target: 'enemies', effect: { type: 'magic', base: [230, 252], thr: 99, element: 'fire' }, cast: 'しゅごーーっ！{a}から、熱い湯気が吹き出した！', anim: 'void', desc: '熱い湯気を吹き出して、全員にダメージ。' },
  m15g_spin: { name: '車輪でぐるぐる', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'がらがらがらがら！{a}が、その場でぐるぐる回って、突っこんできた！', anim: 'quake', desc: '車輪で回りながら、全員にダメージ。' },
  [OPEN]: me('とびらを開ける', 'c15cOpen', 'とびらを大きく開けて、1人をねらう。開いている間は、中のばねが丸見え。'),
  [CATCH]: { ...me('がしゃん！', 'c15cCatch', '1人を、おりの中に入れる。中の人も、行動できる。'), target: 'enemy' },
  [SHAKE]: { ...me('ごとごとゆらす', 'c15cShake', 'おりをゆらして、中の人に少しダメージ。'), target: 'enemy' },
  [HISS]: { ...me('屋根の湯気', 'c15cHiss', '屋根から熱い湯気を出して、おりの外の人にダメージ。中の人には、当たらない。'), target: 'enemies' },
  [SPIT]: { ...me('げふっ', 'c15cSpit', 'おなかがいっぱいになって、中の人を吐き出す。'), target: 'enemy' },
  [REST]: me('目を回す', 'c15cRest', 'とびらが外れて、ぽかんとしている。攻撃してこない。すきだらけ。'),
  // だれでも（おりの 中に いる 時）。cmdOnly … コマンドの いちばん 上に 出る（client/battle-c15c.js）
  [KNOCK]: mine('中からたたく', 'なかからたたく', 'c15cKnock', 'おりを、中からどんどんとたたく。外からの2回分。'),
  [SING]: mine('歌う', 'うたう', 'c15cSing', 'おりの中で、元気に歌う。みんなのHPが回復して、おりは、おどって攻撃を忘れる。'),

  // ── 船長 ──
  m15c_hook: { name: CB.hook.name, ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: CB.hook.cast, anim: 'slash_heavy', desc: CB.hook.desc },
  m15c_net: { name: CB.net.name, ...M, target: 'enemies', effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.25 }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.3 }] }, cast: CB.net.cast, anim: 'whip', desc: CB.net.desc },
  m15c_rush: { name: CB.rush.name, ...M, target: 'enemies', effect: { type: 'phys', mult: 0.28 }, cast: CB.rush.cast, anim: 'quake', desc: CB.rush.desc },
  [ROLLB]: me(CB.roll.name, 'c15cRoll', CB.roll.desc),
  [BARREL]: { ...me(CB.hit.name, 'c15cBarrel', CB.roll.desc), target: 'enemies' },
  [TICK]: me(CB.tick.name, 'c15cTick', CB.tick.desc),
  [FLUB]: me(CB.flub.name, 'c15cFlub', CB.flub.desc),
  [TIED]: me(CB.tied.name, 'c15cTied', CB.flub.desc),
};
