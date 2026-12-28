// 第6部 第1章 第3幕の 人の 絵の 名前（物語の 係。人の 係が 絵を 入れた 時は ここの 1つを かえる だけ）※ ネタバレ注意
//   spr18c('yohei', '_sit')。前の 幕の 人（ON）は、その 形が 無い 時は 立つ 形
const ON = { // 今 ある 絵: 名前 → もとの 絵・形（_… は あとに 付く 物だけ）
  seto: ['c18b_seto', '_hi _hidari _kakage _rei _reihi _sit'], hatome: ['c18b_homori_a', '_hi _sit _rei'], tsugi: ['c18b_gyosho', ''],
  mebaru: ['c18b_nakama', '_mado _yuka _sit'], isaki: ['c18b_chichi', '_sit _uwagi _tsue _hata'], hata: ['c18b_ko', '_nashi _ryote _furu _sage _watasu _tako _yuka _sit'], hatahaha: ['c18b_haha', '_nomae _fuku _sit'],
};
// 人の 係の 絵（render/c18c-folk-art.js・c18c-towa-art.js）: c18c_<名前>。名前が 台本の かぎと ちがう 物だけ NAME に
const NAME = { hi: 'akari', ko: 'machiko', ko2: 'machiko2', haha: 'kohaha', homori: 'homori_o', taizou: 'taizo', kasa: 'shigure' };
const FOLK = new Set('towa mado narabi mohei nabe kassha hi arai tokei nuno ichi ko ko2 haha homori hatsuse namari yohei taizou kanna sawara haze kozue bungo inada kasago yonaga bento kasa oyaji ude gamon marina'.split(' '));
export const spr18c = (id, art = '') => { const q = FOLK.has(id) ? null : ON[id]; return q ? q[0] + (art && q[1].split(' ').includes(art) ? art : '') : id === 'orca' ? 'c18a_orca' : `c18c_${NAME[id] || id}${art}`; };
