// 第6部 第2章 第2幕の 人・物の 絵の 名前（物語の 係。絵の 係の 物が 来たら ここの 1つを かえる だけ）※ ネタバレ注意
//   人 … spr19b('sae', '_mimi')（形の 一覧は docs/part6-c19b.md の 4。絵が 無い 間は 仮の 人 = client/render/c19b-story-props.js の temp19b）。前からの 人は spr19
import { spr19 } from './c19a-looks.js';
const NEW = new Set(['sae', 'touji', 'shio', 'kago', 'hadashi', 'hori_a', 'hori_b', 'hori_c']);
export const spr19b = (id, art = '') => (NEW.has(id) ? `c19b_${id}${art}` : spr19(id, art));
export const P19B = { fui: (d) => `c18x_b19_fui_${d}`, ten: (n) => `c18x_b19_ten${n}`, te: (n) => `c18x_b19_te${n}`, ...Object.fromEntries('wan wanf shamoji yunomi nuno nunok ishi tama2 tama1 ana isu mofu abura akari akarik ita daikon kami shiwa tarai2'.split(' ').map((k) => [k, `c18x_b19_${k}`])) }; // ふいご（押す 向き）・順に ふむ 石の 数の 粒・手の 形 1〜8
