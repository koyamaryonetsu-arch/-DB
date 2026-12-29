// 第6部 第2章 第2幕の 魔物の 仲間（companions.js で まぜる。きまりは companions-c18a.js と おなじ）※ ネタバレ注意
// ・どの 魔物も 自分だけの 技 2つ（m21_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C19B = {
  // 守り・大技
  c19b_otogai: {
    rate: 1 / 20, mix: ['material'], names: ['ミミタブ', 'ウズマ', 'ネイロ', 'ホラコ'],
    growth: { hp: 1.4, mp: 0.8, str: 1.45, def: 1.5, agi: 0.5, mag: 0.5, heal: 0.6 },
    learn: [[1, 'm_harden'], [8, 'm21_og_nomu'], [27, 'm_tackle'], [41, 'm21_og_dasu'], [63, 'gd_wall'], [84, 'chikaratame']],
    gear: { weapons: ['bat', 'spear'], armor: ['heavy'], shield: true, head: false },
    note: '音ため貝。仲間になると、家族の足音を、一人ずつ、しまい始めた。だれの足音が多いかは、教えてくれない。',
  },
  // 力・早い
  c19b_shiotsuno: {
    rate: 1 / 17, mix: ['plant'], names: ['ツノスケ', 'シオン', 'カタムキ', 'シロコ'],
    growth: { hp: 1.2, mp: 0.7, str: 1.65, def: 0.95, agi: 1.35, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_tackle'], [9, 'm21_st_furi'], [25, 'mikawashi'], [38, 'm21_st_kemu'], [59, 'chikaratame'], [80, 'issen']],
    gear: { weapons: ['axe', 'spear'], armor: ['heavy', 'gi'], shield: false, head: 'helm' },
    note: '塩角ジカ。仲間になると、雨の日を、楽しみにするようになった。角が、少し、軽くなるからだ。',
  },
  // 魔法・守り
  c19b_oumu: {
    rate: 1 / 22, mix: ['beast'], names: ['カエシ', 'サンマイ', 'オウメ', 'ヒビキチ'],
    growth: { hp: 1.05, mp: 1.25, str: 0.95, def: 1.45, agi: 0.7, mag: 1.4, heal: 0.5 },
    learn: [[1, 'gira'], [10, 'm21_om_kaesu'], [26, 'begirama'], [36, 'm21_om_zure'], [61, 'm_harden']],
    gear: { weapons: ['staff', 'bat'], armor: ['robe', 'heavy'], shield: true, head: false },
    note: 'おうむ石。仲間になると、「おやすみ」と言うと、「おやすみ」と返す。少し遅れて、もう一度。',
  },
  // 体力・全体
  c19b_warekane: {
    rate: 1 / 18, mix: ['dragon'], names: ['カネヤ', 'ヤツアシ', 'ワレン', 'ゴオン'],
    growth: { hp: 1.45, mp: 0.75, str: 1.45, def: 1.3, agi: 0.75, mag: 0.45, heal: 0.6 },
    learn: [[1, 'm_bite'], [7, 'm21_wk_fuse'], [23, 'm_harden'], [43, 'm21_wk_ware'], [66, 'chikaratame'], [86, 'issen']],
    gear: { weapons: ['bat', 'whip'], armor: ['heavy'], shield: true, head: false },
    note: '割れ鐘。仲間になると、ごはんの時に、一度だけ、鳴る。出て行けの合図では、なくなったらしい。',
  },
  // 体力・全体
  c19b_susu: {
    rate: 1 / 17, mix: ['beast'], names: ['ススキチ', 'マックロ', 'ハタキ', 'ダルマ'],
    growth: { hp: 1.5, mp: 0.7, str: 1.5, def: 1.05, agi: 0.95, mag: 0.45, heal: 0.4 },
    learn: [[1, 'm_tackle'], [8, 'm21_sd_hata'], [24, 'm_harden'], [39, 'm21_sd_koro'], [60, 'chikaratame'], [82, 'issen']],
    gear: { weapons: ['bat', 'axe'], armor: ['cloth', 'gi'], shield: false, head: false },
    note: 'すすだるま。仲間になると、玄関で、必ず一度止まる。足ふきの前だ。足は、無い。',
  },
  // 早い・力
  c19b_kemuneko: {
    rate: 1 / 21, mix: ['human'], names: ['ユラ', 'クユリ', 'タナビ', 'サカナ'],
    growth: { hp: 0.95, mp: 0.95, str: 1.4, def: 0.75, agi: 1.7, mag: 0.75, heal: 0.4 },
    learn: [[1, 'm_bite'], [6, 'm21_kn_usu'], [22, 'mikawashi'], [37, 'm21_kn_tsume'], [58, 'issen'], [83, 'chikaratame']],
    gear: { weapons: ['claw', 'dagger'], armor: ['cloth', 'gi'], shield: false, head: false },
    note: 'けむり猫。仲間になると、だれかのひざに、乗っている。重さは無い。温かいので、分かる。',
  },
  // 魔法・早い
  c19b_futa: {
    rate: 1 / 19, mix: ['spirit'], names: ['カタカタ', 'ゴマイ', 'ナベコ', 'フッツ'],
    growth: { hp: 1.01, mp: 1.2, str: 1.06, def: 1.1, agi: 1.15, mag: 1.3, heal: 0.48 },
    learn: [[1, 'gira'], [9, 'm21_fo_otosu'], [28, 'begirama'], [40, 'm21_fo_koboshi'], [65, 'mikawashi']],
    gear: { weapons: ['boomerang', 'fan'], armor: ['cloth', 'robe'], shield: true, head: false },
    note: 'ふたおどり。仲間になると、火のそばで、静かにしている。だれかが見ていると、出番が無いからだ。',
  },
  // 守り・支える
  c19b_gotoku: {
    rate: 1 / 16, mix: ['undead'], names: ['ゴトク', 'ヒバチ', 'カンカン', 'ヨコゾウ'],
    growth: { hp: 1.35, mp: 0.8, str: 1.35, def: 1.65, agi: 0.6, mag: 0.45, heal: 0.75 },
    learn: [[1, 'm_harden'], [7, 'm21_gk_hi'], [29, 'gd_wall'], [35, 'm21_gk_hasami'], [57, 'chikaratame'], [81, 'behoimi']],
    gear: { weapons: ['claw', 'axe'], armor: ['heavy'], shield: true, head: false },
    note: '五徳ガニ。仲間になると、なべを乗せて、歩いて来る。中身は、たいてい、半分になっている。',
  },
};
for (const sp of Object.keys(FRIENDS_C19B)) FRIENDS_C19B[sp].noFamily = true;
