// 第5部 第3章 第4幕「名前をよぶ」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c17a.js と おなじ）
export const FRIENDS_C17D = {
  // 早い・いやし
  c17d_fuda: {
    rate: 1 / 20, mix: ['material'], names: ['ヒラリ', 'しおりん', 'ペタン', 'カミコ'],
    growth: { hp: 1.0, mp: 1.2, str: 0.9, def: 0.85, agi: 1.4, mag: 1.1, heal: 0.85 },
    learn: [[1, 'm_bite'], [9, 'm17d_fd_flap'], [23, 'piorimu'], [38, 'm17d_fd_star'], [60, 'mikawashi'], [83, 'behomara']],
    gear: { weapons: ['dagger', 'fan'], armor: ['robe'], shield: false, head: false },
    note: 'フダヒラリ。仲間になると、うらに名前を書いてもらって、一日中、みんなに見せて回る。',
  },
};
for (const sp of Object.keys(FRIENDS_C17D)) FRIENDS_C17D[sp].noFamily = true;
