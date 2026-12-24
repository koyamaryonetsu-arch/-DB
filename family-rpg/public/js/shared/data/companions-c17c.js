// 第5部 第3章 第3幕「名前が消える朝」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c17a.js と おなじ）
export const FRIENDS_C17C = {
  // 守り・いやし
  c17c_parcel: {
    rate: 1 / 17, mix: ['beast'], names: ['リボン', 'ハコスケ', 'つつみん', 'ポスト'],
    growth: { hp: 1.35, mp: 0.95, str: 1.25, def: 1.35, agi: 0.7, mag: 0.55, heal: 0.95 },
    learn: [[1, 'm_tackle'], [8, 'm17c_pk_bump'], [21, 'm_harden'], [35, 'm17c_pk_open'], [57, 'gd_wall'], [80, 'behomara']],
    gear: { weapons: ['bat', 'axe'], armor: ['heavy'], shield: true, head: false },
    note: 'コヅツミ。仲間になると、誕生日の朝だけ、リボンの色が変わる。中身を聞くと、いつも「ないしょ」と言う。',
  },
};
for (const sp of Object.keys(FRIENDS_C17C)) FRIENDS_C17C[sp].noFamily = true;
