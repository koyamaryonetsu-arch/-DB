// 手配の 魔物の 上の 段（上級〜幻）が 足す 技（data/qv-monsters.js の QV_TIER_STATS。abilities.js で まぜる）
// ほかの データを import しない
//
// ・どの 魔物も 使う 技（mqv_〜）と、その 魔物らしい 大技（mqv_deer_〜 など）
// ・呪文の ダメージは base（thr: 99 で 魔力に よらない）。段ごとの 強さは 魔物の dmgK（ダメージの 倍率）で 合わせる
// ・desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
export const QV_TIER_ABILITIES = {
  mqv_sweep: {
    name: '大あばれ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.6 }, cast: '{a}が、体ごと、大きくあばれ回った！', anim: 'quake',
    desc: '大きくあばれて、敵みんなにダメージ。',
  },
  mqv_crush: {
    name: '本気の体当たり', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.9 }, cast: '{a}が、本気の力で、{t}に向かってきた！', anim: 'gigabreak',
    desc: '本気の力で、1人にとても大きなダメージ。',
  },
  mqv_charge: {
    name: '力をためる', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'buff', stat: 'atk', mult: 1.3 }, cast: '{a}は、低くうなって、力をためている…！', anim: 'charge',
    desc: '力をためて、自分の攻撃力を上げる。',
  },
  mqv_dispel: {
    name: 'いてつく光', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'dispel' }, cast: '{a}の体から、つめたい光があふれ出た！\nみんなの強くなっていた力が、消えてしまった！', anim: 'void',
    desc: 'つめたい光で、敵みんなの強くなっていた力を、全部消す。',
  },
  mqv_roar: {
    name: '大きなおたけび', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'status', status: 'paralyze', chance: 0.22, turns: [1, 1] }, cast: '{a}が、空がふるえるほどの声で、ほえた！', anim: 'warcry',
    desc: '大きな声で、敵みんなをすくませることがある。',
  },
  // ── 幻だけの 前ぶれの ある 大技（第135回）: かまえ → 次の 番に みんなへ。身を 守れば 半分 ──
  mqv_gather: {
    name: '幻の構え', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mqv_finish', windup: 45 }, cast: '{a}の体に、まぶしい光が集まっていく…！', anim: 'charge',
    desc: '光を集めて、次の番に、幻の一撃をはなつ。身を守れば、たえられる。',
  },
  mqv_finish: {
    name: '幻の一撃', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 1.35 }, cast: '{a}が、集めた光を、一気にはなった！\nまぶしい光が、みんなに向かってくる！', anim: 'gigabreak',
    desc: '集めた光で、敵みんなにとても大きなダメージ。',
  },
  // ── その 魔物らしい 大技（伝説・幻）──
  mqv_deer_light: {
    name: '黄金の角の光', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', element: 'light', base: [300, 336], thr: 99 }, cast: '{a}の金色の角が、まぶしく光った！', anim: 'holy',
    desc: '金色の角の光で、敵みんなに光のダメージ。',
  },
  mqv_bird_storm: {
    name: '青い火の嵐', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', element: 'fire', base: [300, 336], thr: 99 }, cast: '{a}が羽ばたくと、青い火が、嵐のようにうずをまいた！', anim: 'fire_tornado',
    desc: '青い火の嵐で、敵みんなに炎のダメージ。',
  },
  mqv_frog_rain: {
    name: '大雨と雷', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', element: 'bolt', base: [300, 336], thr: 99 }, cast: '{a}が鳴くと、黒い雲から、大雨と雷が落ちてきた！', anim: 'bolt2',
    desc: '大雨といっしょに雷を落として、敵みんなに雷のダメージ。',
  },
  mqv_crab_wave: {
    name: '七色の大波', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', element: 'water', base: [300, 336], thr: 99 }, cast: '{a}がハサミを高く上げると、湖から、七色の大波がおしよせた！', anim: 'big_wave',
    desc: '七色の大波で、敵みんなに水のダメージ。',
  },
};
