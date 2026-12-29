// 第6部 第1章 第4幕の 人の 絵の 名前（物語の 係。人の 係が 絵を 入れた 時は ここの 1つを かえる だけ）※ ネタバレ注意
//   spr18d('towa', '_kago')。町の 人は 第3幕と おなじ（c18c-looks.js の spr18c）。鳥・新しい 人だけ 足す
import { spr18c } from './c18c-looks.js';
const MORE = { shiro: 'c18d_shiro', ichiwa: 'c18d_ichiwa', fuura: 'c18a_fuura', kuga: 'c18b_kuga', haruka: 'c18a_haruka', zenji: 'c18c_tokei', asagi: 'c18c_nuno', tomatta: 'c18d_tomatta', dote: 'c18d_dote' }; // tomatta カモメ港の 止まった 時計の 人・dote ホシフル村の 土手の 家の 人（絵 render/c18d-folk-art.js）
export const spr18d = (id, art = '') => (MORE[id] ? MORE[id] + art : spr18c(id, art));
