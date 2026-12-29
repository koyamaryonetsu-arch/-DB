// 第6部 第1章 第3幕「帆の下の町」の 魔物 6・中ボス「灯食い」・ボス「ほころび」（戦いの 係。docs/part6/plan-c18c.md・docs/part6-c18c.md）※ ネタバレ注意
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c18c.js（土台は battle-c18.js）
//   灯食い … ふだんは 高い 所。「灯をかかげる」と 下りて 来る。続けて 同じ 人だと 灯を 食われる・別の 人が 代わると 迷う（今だ）
//   ほころび … トワが ぬう 間、裂け目を「押さえ続ける」。長く 押さえる ほど 早く ぬえて、風も 強い。ぬい目が そろうと 口が ふさがる（今だ）
// ・どちらも たおさない（HP が 1 に なると 勝ち。灯食いは 町の 灯を 返して 去る・ほころびは 閉じる）
// ・強さは tools/sim-ch18.mjs で 合わせた（Lv180・店ランク28。docs/part6-c18c.md）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C18C_MINIONS = ['c18c_tsugi', 'c18c_itokiri', 'c18c_yonabe', 'c18c_sakasa', 'c18c_nezu', 'c18c_nuke'];
export const C18C_HIKUI = 'c18c_hikui', C18C_HOKO = 'c18c_hokorobi';
export const C18C_MEDAL = { [C18C_HIKUI]: 'boss_c18c_hikui', [C18C_HOKO]: 'boss_c18c_hokorobi' };

// 人数で 合わせる 表（battle-c9a.js の pickPeople。bare は 仲間 なしの 2人・3人）
const PEOPLE = {
  few: { hp: [1.25, 1.2, 1, 1, 1], atk: [1, 1, 1, 1, 1] },
  bare: { hp: [0.85, 0.72], atk: [1, 1] },
  solo: { hp: 0.65, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// 灯食い: head 最初の 一手だけの おくれ（docs/part6-c18a.md）・high 高い 所に いる 時の 倍・low 灯へ 下りた 時・lost 別の 人が 代わって 迷った 時・soft だれも 代われない 時の 弱い 迷い ／ bite … かじられる 傷（最大HPの わりあい。guard 身を 守って いた 時）・eat 灯を 食われて 使えない 回 ／ wait … 下りた・かじった・迷った あとの のび ／ fast 傷が 半分からの 早まり
const HIKUI = { kind: 'hikui', head: 160, high: 0.5, low: 1.25, lost: 2.2, soft: 1.6, bite: { k: [0.14, 0.2, 0.2, 0.2, 0.2], guard: [0.06, 0.09, 0.09, 0.09, 0.09] }, eat: 2, wait: { low: 60, bite: 200, lost: 260 }, fast: 18, ...PEOPLE };
// ほころび: seam ぬい目 1つで ふえる 倍・shut 口が ふさがった 時の 倍 ／ wind 押さえて いる 人への 風（1回目・2回目・3回目から）／ rip … every 引き裂くまでの 番・k 全員への 傷・guard 身を 守って いた 時・held だれかが 押さえて いた 時の 倍・loss ほどける ぬい目（1〜5人）／ wait … 息を すって から・ふさがって からの のび
const HOKO = { kind: 'hokorobi', seam: 0.04, shut: 2.3, wind: [0.07, 0.13, 0.2], rip: { every: 3, k: [0.5, 0.7, 0.8, 0.8, 0.8], guard: [0.24, 0.33, 0.38, 0.38, 0.38], held: 0.35, loss: [1, 2, 3, 3, 3] }, wait: { gasp: 460, shut: 260 }, ...PEOPLE };
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C18C = {
  // ── 帆の 上 ──
  c18c_tsugi: {
    name: 'つぎはぎ', lv: 180, hp: 6260, mp: 240, str: 1150, def: 850, agi: 470, mag: 540, exp: 40400, gold: 7260,
    race: 'beast', size: 'm', hit: 'claw', region: 9,
    resist: el({ wind: 0.7, fire: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: act('m18_ts_patch', 'm18_ts_roll'),
    desc: '帆の切れ端が、寒い夜に寄り集まって、獣の形になった物。どこかが破れると、落ちている布を拾って来て、当てる。炎がよく効く。',
  },
  c18c_itokiri: {
    name: '糸切り虫', lv: 180, hp: 5890, mp: 260, str: 1140, def: 800, agi: 560, mag: 520, exp: 40300, gold: 7250,
    race: 'beast', size: 'm', hit: 'slash', region: 9,
    resist: el({ wind: 0.7, ice: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m18_ik_snap', 'm18_ik_ball'),
    desc: '帆のぬい糸だけを切って食べる虫。ぬってすぐの糸が好きで、針の音がすると、遠くからでも集まって来る。氷がよく効く。',
  },
  c18c_yonabe: {
    name: '夜なべ針', lv: 180, hp: 5820, mp: 360, str: 1090, def: 770, agi: 600, mag: 600, exp: 40400, gold: 7260,
    race: 'material', size: 'm', hit: 'slash', region: 9,
    resist: el({ dark: 0.7, bolt: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_str', 160] },
    actions: act('m18_yn_run', 'm18_yn_hem'),
    desc: '針の足で、布の上を音も無く走る細い影。夜の間だけ働き、朝には、だれがぬったか分からないぬい目が残る。雷がよく効く。',
  },
  c18c_sakasa: {
    name: '逆さてるてる', lv: 180, hp: 5740, mp: 400, str: 850, def: 750, agi: 460, mag: 910, exp: 40500, gold: 7270,
    race: 'spirit', size: 'm', hit: 'magic', region: 9,
    resist: el({ bolt: 0.6, light: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m18_te_pour', 'm18_te_drip'),
    desc: '帆のすそに、頭を下にしてぶら下がる布の坊主。雨を降らせてほしい、と一度だけ頼まれた。やめてよいとは、まだ言われていない。光がよく効く。',
  },
  // ── 町の 床下の 綱倉 ──
  c18c_nezu: {
    name: '綱ねずみ', lv: 180, hp: 5490, mp: 250, str: 1120, def: 810, agi: 580, mag: 520, exp: 40200, gold: 7240,
    race: 'beast', size: 'm', hit: 'smash', region: 9,
    resist: el({ dark: 0.7, fire: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_agi', 160] },
    actions: act('m18_nz_spin', 'm18_nz_knot'),
    desc: '太い綱のように長いしっぽを、自分でも時々ふむねずみ。綱倉の古い綱を、かじらずに、きれいに巻き直している。炎がよく効く。',
  },
  c18c_nuke: {
    name: '灯のぬけがら', lv: 180, hp: 5250, mp: 420, str: 840, def: 740, agi: 440, mag: 920, exp: 40300, gold: 7250,
    race: 'spirit', size: 'm', hit: 'magic', region: 9,
    resist: el({ fire: 0.6, ice: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_heal', 160] },
    actions: act('m18_nk_ember', 'm18_nk_shade'),
    desc: '使い終わったランプに、最後の明かりの形だけが残った物。もう照らせないが、だれかが通ると、照らすふりをする。氷がよく効く。',
  },

  // ── 中ボス「灯食い」（帆の 上 3階）──
  [C18C_HIKUI]: {
    name: '灯食い', lv: 180, hp: 58000, mp: 9999, str: 3480, def: 710, agi: 345, mag: 1820, exp: 252000, gold: 76000,
    speed: 4.8, race: 'beast', size: 'xl', boss: true, turns: 1, hit: 'magic', region: 9, spdK: SPDK, dmgK: { k: 1.6, few: [0.97, 0.9, 1, 1, 1], bare: [0.8, 0.82], solo: 0.42 },
    drops: { bonus: ['c18c_wick', 'star_iron'], medal: C18C_MEDAL[C18C_HIKUI] }, resist: RES({}), c18: HIKUI,
    actions: [{ w: 3, id: 'm18h_edge' }, { w: 2, id: 'm18h_window', cond: 'notRecent:m18h_window' }, { w: 1, id: 'm18h_draft', cond: 'notRecent:m18h_draft' }],
    desc: '羽の模様が、町の窓の灯に見える大きな虫。灯を食べるたびに、窓が一つふえる。帰る家を、集めているのかもしれない。',
  },
  // ── ボス「ほころび」（帆の 頂上）──
  [C18C_HOKO]: {
    name: 'ほころび', lv: 180, hp: 52000, mp: 9999, str: 3480, def: 710, agi: 340, mag: 1880, exp: 305000, gold: 92000,
    speed: 4.8, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'magic', region: 9, spdK: SPDK, dmgK: { k: 1.6, few: [0.97, 0.9, 1, 1, 1], bare: [0.8, 0.82], solo: 0.5 },
    drops: { bonus: ['c18c_hem', 'star_iron'], medal: C18C_MEDAL[C18C_HOKO] }, resist: RES({}), c18: HOKO,
    actions: [{ w: 3, id: 'm18r_draft' }, { w: 2, id: 'm18r_flap', cond: 'notRecent:m18r_flap' }],
    desc: '帆の破れ目から入って来る、風その物。裂けた布のふちが、口のように開く。ぬえば閉じる。ぬう人がいる間は。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）。帆の 上は 白帆の糸・綱倉は 第1幕と 同じ 帆布と 鉄
export const C18C_MAT_DROPS = {
  c18c_tsugi: ['c18c_thread', 3], c18c_itokiri: ['c18c_thread', 2], c18c_yonabe: ['c18c_thread', 2], c18c_sakasa: ['c18c_thread', 4],
  c18c_nezu: ['c18a_cloth', 3], c18c_nuke: ['c18a_iron', 2],
};
