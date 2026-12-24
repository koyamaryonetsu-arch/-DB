// 第5部 第3章 第1幕「とびらの中」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c16d.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m17a_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C17A = {
  // 守り・いやし
  c17a_moss: {
    rate: 1 / 14, mix: ['plant'], names: ['もこすけ', 'カクカク', 'コケット', 'ねぼすけ'],
    growth: { hp: 1.45, mp: 0.9, str: 1.2, def: 1.45, agi: 0.55, mag: 0.6, heal: 0.8 },
    learn: [[1, 'm_tackle'], [7, 'm17a_ms_nap'], [22, 'm_harden'], [38, 'm17a_ms_pillow'], [57, 'gd_wall'], [76, 'behomara']],
    gear: { weapons: ['bat', 'axe'], armor: ['heavy'], shield: true, head: false },
    note: 'コケボット。仲間になると、ねている人に、こけのふとんをかけてくれる。朝、テントの中が、少し緑になる。',
  },
  // 早い・力
  c17a_rust: {
    rate: 1 / 13, mix: ['material'], names: ['モグモグ', 'まるすけ', 'カラン', 'サビィ'],
    growth: { hp: 1.1, mp: 0.7, str: 1.45, def: 1.2, agi: 1.25, mag: 0.55, heal: 0.4 },
    learn: [[1, 'm_bite'], [8, 'm17a_rs_munch'], [25, 'mikawashi'], [34, 'm17a_rs_polish'], [60, 'chikaratame'], [80, 'issen']],
    gear: { weapons: ['claw', 'dagger'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'サビマル。仲間になると、おなべやスプーンを、ぴかぴかにしてくれる。古いくぎは、大切なおやつなので、取らないこと。',
  },
  // 風の 魔法・歌
  c17a_chime: {
    rate: 1 / 21, mix: ['spirit'], names: ['リンリン', 'チリカ', 'すずは', 'ピリリ'],
    growth: { hp: 0.95, mp: 1.4, str: 0.6, def: 0.85, agi: 1.4, mag: 1.4, heal: 0.7 },
    learn: [[1, 'gira'], [10, 'm17a_ch_ring'], [21, 'piorimu'], [41, 'm17a_ch_lull'], [63, 'begirama']],
    gear: { weapons: ['staff', 'fan'], armor: ['robe'], shield: false, head: false },
    note: 'チリンバサ。仲間になると、雨がふる少し前に、ちりんと鳴いて教えてくれる。洗たく物を、取りこむ合図になっている。',
  },
};
for (const sp of Object.keys(FRIENDS_C17A)) FRIENDS_C17A[sp].noFamily = true;
