// 第6部 第2章 第1幕の 魔物の 仲間（companions.js で まぜる。きまりは companions-c18a.js と おなじ）※ ネタバレ注意
// ・どの 魔物も 自分だけの 技 2つ（m20_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C19A = {
  // 体力・力
  c19a_jishi: {
    rate: 1 / 17, mix: ['plant'], names: ['タネゾウ', 'ノギ', 'ヒッツ', 'ゴボウ'],
    growth: { hp: 1.5, mp: 0.6, str: 1.6, def: 1.15, agi: 0.95, mag: 0.4, heal: 0.5 },
    learn: [[1, 'm_tackle'], [7, 'm20_js_rush'], [26, 'm_harden'], [35, 'm20_js_shake'], [58, 'chikaratame'], [81, 'issen']],
    gear: { weapons: ['axe', 'bat'], armor: ['heavy', 'gi'], shield: false, head: 'helm' },
    note: 'ひっつきジシ。仲間になると、休んだ所に、必ず芽が出る。どこの花なのかは、本人も知らない。',
  },
  // 守り・支える
  c19a_hamaki: {
    rate: 1 / 18, mix: ['undead'], names: ['クルミハ', 'ツツミ', 'ハマキチ', 'マキノ'],
    growth: { hp: 1.3, mp: 1.0, str: 0.95, def: 1.65, agi: 0.65, mag: 0.55, heal: 0.95 },
    learn: [[1, 'm_bite'], [9, 'm20_hm_wrap'], [22, 'm_harden'], [34, 'm20_hm_thread'], [56, 'behoimi'], [79, 'gd_wall']],
    gear: { weapons: ['dagger', 'whip'], armor: ['cloth', 'robe'], shield: true, head: false },
    note: '葉まき虫。仲間になった日に、葉を一まい、分けてくれた。使い方は、見て覚えろ、という事らしい。',
  },
  // 早い・力
  c19a_korogari: {
    rate: 1 / 19, mix: ['spirit'], names: ['コロマル', 'カレハ', 'サバク', 'テンテン'],
    growth: { hp: 1.05, mp: 0.75, str: 1.45, def: 0.9, agi: 1.55, mag: 0.45, heal: 0.4 },
    learn: [[1, 'm_tackle'], [8, 'm20_kg_roll'], [23, 'mikawashi'], [40, 'm20_kg_twig'], [62, 'issen'], [83, 'chikaratame']],
    gear: { weapons: ['boomerang', 'claw'], armor: ['cloth', 'gi'], shield: false, head: false },
    note: 'ころがり草。仲間になると、坂の上で、必ず一度止まる。それから、こちらを見る。',
  },
  // 体力・大技
  c19a_tamari: {
    rate: 1 / 20, mix: ['material'], names: ['サヤカ', 'ハゼ', 'ソラマメ', 'コラエ'],
    growth: { hp: 1.4, mp: 0.85, str: 1.5, def: 1.2, agi: 0.6, mag: 0.5, heal: 0.7 },
    learn: [[1, 'm_tackle'], [6, 'm20_tm_hold'], [28, 'm_harden'], [42, 'm20_tm_burst'], [66, 'chikaratame']],
    gear: { weapons: ['bat', 'spear'], armor: ['heavy'], shield: true, head: false },
    note: 'たまりざや。仲間になると、笑い話の時だけ、遠くへ行く。はじけるから、だそうだ。',
  },
  // 魔法・氷
  c19a_kasa: {
    rate: 1 / 20, mix: ['plant'], names: ['カラリ', 'ジャノメ', 'トントン', 'アマグ'],
    growth: { hp: 1.0, mp: 1.3, str: 1.05, def: 0.85, agi: 1.2, mag: 1.4, heal: 0.5 },
    learn: [[1, 'gira'], [9, 'm20_ks_shut'], [25, 'begirama'], [38, 'm20_ks_rain'], [64, 'mikawashi'], [85, 'issen']],
    gear: { weapons: ['spear', 'staff'], armor: ['cloth', 'robe'], shield: false, head: false },
    note: 'かさ忘れ。仲間になると、晴れた日は、すみに立っている。雨の日は、一番前だ。',
  },
  // 体力・守り
  c19a_nagagutu: {
    rate: 1 / 17, mix: ['human'], names: ['ミギー', 'ナガレ', 'カポン', 'アメゾウ'],
    growth: { hp: 1.45, mp: 0.95, str: 1.2, def: 1.35, agi: 0.6, mag: 0.8, heal: 0.6 },
    learn: [[1, 'm_tackle'], [10, 'm20_ng_step'], [24, 'm_harden'], [44, 'm20_ng_spill'], [60, 'behoimi']],
    gear: { weapons: ['bat', 'axe'], armor: ['heavy', 'cloth'], shield: true, head: false },
    note: '水長ぐつ。仲間になると、玄関で、左右がそろって待っている。はいた人は、まだいない。',
  },
  // 魔法・早い
  c19a_kagetori: {
    rate: 1 / 22, mix: ['beast'], names: ['ミナモ', 'ウツリ', 'カゲハ', 'サザナ'],
    growth: { hp: 0.95, mp: 1.4, str: 0.45, def: 0.8, agi: 1.45, mag: 1.6, heal: 0.55 },
    learn: [[1, 'gira'], [8, 'm20_kt_dive'], [27, 'begirama'], [39, 'm20_kt_splash'], [68, 'mikawashi']],
    gear: { weapons: ['fan', 'staff'], armor: ['robe'], shield: false, head: 'hat' },
    note: 'かげ水鳥。仲間になると、水たまりの中を、付いて来る。かわいた道では、少し、遅れる。',
  },
  // 守り・体力
  c19a_sekitome: {
    rate: 1 / 16, mix: ['dragon'], names: ['イワネ', 'セキゾウ', 'コケマル', 'ドッシリ'],
    growth: { hp: 1.55, mp: 0.7, str: 1.1, def: 1.7, agi: 0.5, mag: 0.45, heal: 0.8 },
    learn: [[1, 'm_harden'], [9, 'm20_sk_store'], [30, 'gd_wall'], [36, 'm20_sk_away'], [57, 'behoimi'], [82, 'chikaratame']],
    gear: { weapons: ['bat'], armor: ['heavy'], shield: true, head: false },
    note: 'せきとめ。仲間になると、家の前で寝ている。だれかが困ると、起きる。それまでは、またいで通る。',
  },
};
for (const sp of Object.keys(FRIENDS_C19A)) FRIENDS_C19A[sp].noFamily = true;
