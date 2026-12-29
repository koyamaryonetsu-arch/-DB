// 第6部 第2章 第1幕の 人・物の 絵の 名前（物語の 係。絵の 係の 物が 来たら ここの 1つを かえる だけ）※ ネタバレ注意
//   人 … spr19('hakobe', '_kusa')（形の 一覧は docs/part6-c19a-art.md。絵が 無い 間は 仮の 人 = client/render/c19a-story-props.js の temp19）。前からの 人は spr18d
//   物 … P19.bag('h') など。今は 仮の 絵（c18x_c19…）
import { spr18d } from './c18d-looks.js';
const NEW = new Set(['hakobe', 'toyo', 'tsuyu', 'okumi']);
export const spr19 = (id, art = '') => (NEW.has(id) ? `c19a_${id}${art}` : spr18d(id, art));
export const P19 = { bag: (k) => `c18x_c19bag_${k}`, grow: (k) => `c18x_c19grow_${k}`, board: (d) => `c18x_c19ita_${d}`, boat: (d, s = '_all') => `c18x_c19boat_${d}${s}`, happa: (d, s = '_all') => `c18x_c19happa_${d}${s}`, fuda: 'c18x_c19fuda', hana: 'c18x_c19hana', ha: 'c18x_c19ha', tsubomi: 'c18x_c19tsubomi', kabu: 'c18x_c19kabu', oke: 'c18x_c19oke', naga: 'c18x_c19naga', nagahana: 'c18x_c19nagahana', tarai: 'c18x_c19tarai', hashira: 'c18x_c19hashira', hashiraA: 'c18x_c19hashira_a', anaA: 'c18x_c19ana_a', nedoko2: 'c18x_c19nedoko2', chigau: 'c18x_c19chigau', kasa: 'c18x_c19kasa', don: 'c18x_c19don', shinobu: 'c18x_c19shinobu', tane: 'c18x_c19tane', utsuwa: ['c18x_c19tarai', 'c18x_c19nabe', 'c18x_yunomi', 'c18x_c19bin'], nedoko: 'c18x_c19nedoko', tana: 'c18x_c19tana', yuwakashi: 'c18x_c19yu', kuda: 'c18x_c19kuda', kumo: 'c18x_c19kumo', nuno: 'c18x_c19tsugi', ana: 'c18x_c19ana', mado: 'c18x_c19kao' };
