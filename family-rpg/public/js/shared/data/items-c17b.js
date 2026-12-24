// 第5部「名もない大地」第3章「落ちてきた星」第2幕「ねむる卵の船」の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意
// ・見た目の 品 3こ（C17B_FUN。src: 'c17bf'）: 強くない・着て 楽しい 物。ランク5・★2。お礼・宝箱など（物語の 係）
// ・素材: ふかふかの綿ぼこり（魔物）・数え玉（カゾエール）。鍛冶屋の 効果の わく
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const F = { src: 'c17bf', price: 0, rank: 5, rarity: 2 };
const FUN = {
  c17bf_mobile: { type: 'weapon', cat: 'staff', ...F, atk: Math.floor(40 * 0.36), name: '星のモビール', bonus: { heal: 8 }, sell: 460, desc: 'ゆりかごの上で、くるくる回るかざり。ふると、近くの赤ちゃんが、手をのばしてくる。' },
  c17bf_boushi: { type: 'head', ...F, def: Math.round(CLOTH[5] * 0.4), name: 'おやすみぼうし', bonus: { mp: 6 }, sell: 440, desc: '先に星のついた、長いぼうし。かぶると、九時には、あくびが出る。大人には、よく効く。' },
  c17bf_kubi: { type: 'acc', ...F, name: '数え係の玉かざり', bonus: { mag: 3, agi: 2 }, sell: 460, desc: '丸い数え玉を、ひもに通した首飾り。何こあるか、数えようとすると、ねむくなる。' },
};
export const FLUFF17 = 'c17b_fluff', BEAD17 = 'c17b_bead';
const MATS = {
  [FLUFF17]: { name: 'ふかふかの綿毛', type: 'mat', price: 0, sell: 100, desc: '船の中で、何百年もかけて、ふかふかになった綿毛。ほっぺに当てると、ねむくなる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [BEAD17]: { name: 'つやつやの数え玉', type: 'mat', price: 0, sell: 620, desc: 'カゾエールが、毎日さわっていた玉。何百年も数えて、つやつやになった。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 綿毛 … ねむりよけ／ 数え玉 … 会心 ／ HP
export const C17B_FX_MATS = { [FLUFF17]: { weapon: 'el_light', armor: 'guard_sleep' }, [BEAD17]: { weapon: 'crit', armor: 'hp', plus: 1, n: 1 } };

export const ITEMS_C17B = { ...FUN, ...MATS };
export const C17B_FUN = Object.keys(FUN);
export const C17B_ITEM_KANA = {
  c17bf_mobile: 'ほしのもびーる', c17bf_boushi: 'おやすみぼうし', c17bf_kubi: 'かぞえがかりのたまかざり', [FLUFF17]: 'ふかふかのわたげ', [BEAD17]: 'つやつやのかぞえだま',
};
