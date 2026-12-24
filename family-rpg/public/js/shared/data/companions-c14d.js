// 第4部 第3章 第4幕「わけあう日」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c14b.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m14_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない
export const FRIENDS_C14D = {
  // 重い 倒れこみ・お皿を 飛ばす。かたい
  c14d_m_plate: {
    rate: 1 / 22, mix: ['material'], names: ['カチャン', 'かさねまる', 'グラグラ', 'さらだ'],
    growth: { hp: 1.4, mp: 0.5, str: 1.45, def: 1.45, agi: 0.5, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_harden'], [9, 'm14_tw_lean'], [29, 'kabau'], [47, 'm14_tw_spin'], [68, 'gd_wall']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'よろよろタワー。仲間になると、夕ごはんのお皿を、一枚ずつ、そっと貸してくれる。',
  },
  // とても 早い・2回 切る
  c14d_m_page: {
    rate: 1 / 16, mix: ['beast'], names: ['ペラリ', 'しおりん', 'カミヒコ', 'ひらまる'],
    growth: { hp: 0.9, mp: 0.8, str: 1.3, def: 0.7, agi: 1.75, mag: 0.7, heal: 0.4 },
    learn: [[1, 'm_bite'], [6, 'm14_pg_slash'], [18, 'mikawashi'], [32, 'piorimu'], [45, 'm14_pg_flock'], [63, 'chikaratame'], [81, 'issen']],
    gear: { weapons: ['fan'], armor: ['cloth'], shield: false, head: false },
    note: 'ひらりページ。仲間になると、日記の続きを書いてほしくて、ペンのそばに止まる。',
  },
  // けとばす・みんなを 座らせて 回復
  c14d_m_chair: {
    rate: 1 / 14, mix: ['plant'], names: ['ドウゾ', 'こしかけ', 'ガタゴト', 'まつぞう'],
    growth: { hp: 1.35, mp: 0.7, str: 1.35, def: 1.05, agi: 1.05, mag: 0.4, heal: 0.7 },
    learn: [[1, 'm_tackle'], [11, 'm14_ch_kick'], [36, 'm14_ch_sit'], [59, 'kabau']],
    gear: { weapons: [], armor: ['cloth'], shield: false, head: false },
    note: 'まちぼうけイス。仲間になると、だれかがつかれるより先に、後ろで待っている。',
  },
  // だっこ・おなかの 灯りで 回復
  c14d_m_mist: {
    rate: 1 / 24, mix: ['spirit'], names: ['モヤリン', 'ほわっこ', 'ともしび', 'ギュウ'],
    growth: { hp: 1.05, mp: 1.35, str: 0.5, def: 0.85, agi: 0.9, mag: 1.4, heal: 1.2 },
    learn: [[1, 'mera'], [3, 'hoimi'], [14, 'm14_my_hug'], [25, 'behoimi'], [41, 'm14_my_lamp'], [54, 'kiarii'], [72, 'behomara'], [86, 'piorimu']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'もやもやっ子。仲間になると、ねる前に、おなかの灯りで絵本を照らしてくれる。',
  },
};
for (const sp of Object.keys(FRIENDS_C14D)) FRIENDS_C14D[sp].noFamily = true;
