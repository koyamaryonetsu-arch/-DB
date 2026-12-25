// 第5部「名もない大地」第3章「落ちてきた星」第4幕「名前をよぶ」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意
// ・見た目の 品 3こ（C17D_FUN。src: 'c17df'）: 強くない・着て 楽しい 物。ランク5・★2。第5部の さいごの お礼など（物語の 係）
// ・素材: 白い札（魔物）・船の小さな明かり（ゼロバン）。鍛冶屋の 効果の わく
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const F = { src: 'c17df', price: 0, rank: 5, rarity: 2 };
const FUN = {
  c17df_brooch: { type: 'acc', ...F, name: '番号札のブローチ', bonus: { agi: 3, mp: 4 }, sell: 480, desc: 'うらに、自分の名前を書いた番号札。番号の方を、むねの内がわに向けて付ける。' },
  c17df_moufu: { type: 'armor', armorType: 'cloth', ...F, def: CLOTH[5], name: '古い毛布のマント', bonus: { hp: 14 }, sell: 480, desc: 'ゆりかごに入っていた毛布と、おそろいのマント。首まで上げると、どこでも、おうちのにおいがする。' },
  c17df_boushi: { type: 'head', ...F, def: Math.round(CLOTH[5] * 0.4), name: '船番のぼうし', bonus: { def: 2, mp: 4 }, sell: 480, desc: '小さなこけが生えた、船番のぼうし。水をやると、時々、白い花がさく。' },
};
export const PAPER17 = 'c17d_paper', LAMP17 = 'c17d_lamp';
const MATS = {
  [PAPER17]: { name: 'うらが白い札', type: 'mat', price: 0, sell: 110, desc: 'フダヒラリの落とし物。うらに何か書くと、うれしそうに、ひらりとゆれる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [LAMP17]: { name: '船の小さな明かり', type: 'mat', price: 0, sell: 680, desc: 'ゼロバンの胸に付いていた、やわらかい明かり。夜のろうかが、こわくなくなる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 白い札 … MPアップ ／ 守り・船の明かり … 光の 技 ／ HP
export const C17D_FX_MATS = { [PAPER17]: { weapon: 'mana', armor: 'def' }, [LAMP17]: { weapon: 'el_light', armor: 'hp', plus: 1, n: 1 } };

export const ITEMS_C17D = { ...FUN, ...MATS };
export const C17D_FUN = Object.keys(FUN);
export const C17D_ITEM_KANA = {
  c17df_brooch: 'ばんごうふだのぶろーち', c17df_moufu: 'ふるいもうふのまんと', c17df_boushi: 'ふなばんのぼうし', [PAPER17]: 'うらがしろいふだ', [LAMP17]: 'ふねのちいさなあかり',
};
