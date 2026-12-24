// 第4部 第3章 第3幕「四つのほしがり」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c14b.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m14_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない
export const FRIENDS_C14C = {
  // 水を かける・回って しぶき。体は じょうぶ
  c14c_m_water: {
    rate: 1 / 14, mix: ['slime'], names: ['オケまる', 'ザブン', 'くみたろう', 'バケちゃん'],
    growth: { hp: 1.3, mp: 1.0, str: 0.7, def: 1.15, agi: 0.75, mag: 1.35, heal: 0.8 },
    learn: [[1, 'hoimi'], [6, 'm14_bk_splash'], [27, 'behoimi'], [48, 'm14_bk_spin'], [70, 'kabau']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'そこぬけバケツ。仲間になると、花の水やりを手伝う。花にとどく前に、足もとが全部ぬれている。',
  },
  // とても かたい・重い 体当たり
  c14c_m_bread: {
    rate: 1 / 20, mix: ['plant'], names: ['カタパン', 'こんがり', 'ゴツパン', 'ふうま'],
    growth: { hp: 1.45, mp: 0.4, str: 1.45, def: 1.6, agi: 0.45, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_harden'], [12, 'm14_pn_roll'], [35, 'm14_pn_flour'], [61, 'gd_wall']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'カチコチパン。仲間になると、スープの日だけ、鍋のそばをはなれない。',
  },
  // 火花と、ぽっと 回復
  c14c_m_lamp: {
    rate: 1 / 24, mix: ['undead'], names: ['うとうと', 'ホヤすけ', 'アトゴフン', 'ともりん'],
    growth: { hp: 0.95, mp: 1.35, str: 0.5, def: 0.8, agi: 1.05, mag: 1.45, heal: 1.0 },
    learn: [[1, 'mera'], [4, 'hoimi'], [15, 'm14_ln_spark'], [26, 'piorimu'], [39, 'behoimi'], [52, 'm14_ln_glow'], [77, 'kiarii']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'ねぼけランタン。仲間になると、夜道を照らしてくれるが、本人は半分ねている。',
  },
  // とても 早い・急降下
  c14c_m_wind: {
    rate: 1 / 16, mix: ['beast'], names: ['イトシロウ', 'ヒラリン', 'たこきち', 'しっぽなが'],
    growth: { hp: 0.9, mp: 0.6, str: 1.35, def: 0.7, agi: 1.75, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_bite'], [8, 'm14_kt_dive'], [19, 'mikawashi'], [30, 'piorimu'], [43, 'm14_kt_whirl'], [58, 'chikaratame'], [80, 'issen']],
    gear: { weapons: ['dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'いとぎれダコ。仲間になると、しっぽを、だれかの指にそっと結んでくる。',
  },
};
for (const sp of Object.keys(FRIENDS_C14C)) FRIENDS_C14C[sp].noFamily = true;
