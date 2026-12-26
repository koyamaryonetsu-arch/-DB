// 横から見る 冒険「竜のとりで」の ★2・★3 の 見た目: 主 ガオドンと 手下の 絵の 名前（絵は client/render/mon-fine-side-dark.js）
//   かわるのは 絵だけ。強さ・当たりの 大きさ・絵の 高さ（tall）・動きは famact.js の まま
import { FOES, BOSS } from './famact.js';

const DARK = { donguri: 'side_trooper', koumorin: 'side_raider', pururin: 'side_sludge', penguin: 'side_warden', goblin: 'side_bomber' };
const LOOK = {};
for (const star of [2, 3]) { LOOK[star] = {}; for (const k in DARK) LOOK[star][k] = { ...FOES[k], art: DARK[k] + star }; }
export const foeLook = (kind, star) => LOOK[star]?.[kind] || FOES[kind];
export const bossArt = (star) => (LOOK[star] ? `side_gaodon${star}` : BOSS.art);
// クリアの 後の 広間と 家族の 絵に 出る 主（★ごと）: [絵, 広間での 大きさ（ドット）, よこの ずれ（マス）]。★5は うしろに 巨竜も。★1は これまでの 竜
const HALL = { 2: [['side_gaodon2', 46, 0]], 3: [['side_gaodon3', 46, 0]], 4: [['side_kairyu', 66, 0]], 5: [['side_shou', 46, -1.2], ['side_kyoryu', 76, 1.6]] };
export const hallBoss = (star) => HALL[star] || null;
export const bossMouth = (star) => (LOOK[star] ? [2.45, 3.9] : null); // ほのおを はく 口の 所（体から 前へ・床から 上へ。絵だけ。当たりは かわらない）
