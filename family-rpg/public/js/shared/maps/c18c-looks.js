// 第6部 第1章 第3幕の 人の 絵の 名前（物語の 係。人の 係が 絵を 入れた 時は ここの 1つを かえる だけ）※ ネタバレ注意
//   spr18c('yohei', '_sit') … その 形が まだ 無い 人は、立つ 形。c18c_ の 絵が 無い 間は、前からの 人の 絵を かりる
const ON = { // 今 ある 絵: 名前 → もとの 絵・形（_… は あとに 付く 物だけ）
  seto: ['c18b_seto', '_hi _hidari _kakage _rei _reihi _sit'], hatome: ['c18b_homori_a', '_hi _sit _rei'], homori: ['c18b_homori_b', '_hi _sit _rei'], tsugi: ['c18b_gyosho', ''],
  mebaru: ['c18b_nakama', '_mado _yuka _sit'], isaki: ['c18b_chichi', '_sit _uwagi _tsue _hata'], hata: ['c18b_ko', '_nashi _ryote _furu _sage _watasu _tako _yuka _sit'], hatahaha: ['c18b_haha', '_nomae _fuku _sit'],
};
// まだ かりの 絵（人の 係が 描いた 物から ON へ うつす。名前は c18c_<名前>）
const TEMP = {
  towa: 'elder', mado: 'okan', narabi: 'oldman', mohei: 'cook', nabe: 'woman', kassha: 'miner', hi: 'hut_keeper', arai: 'okan', tokei: 'old_smith', nuno: 'woman', ichi: 'merchant', ko: 'boy', ko2: 'girl', haha: 'woman', hatsuse: 'oldman', namari: 'fisher',
  yohei: 'farmer', taizou: 'sailor', kanna: 'carpenter', sawara: 'sailor', haze: 'fisher', kozue: 'woman', bungo: 'sailor', inada: 'sailor', kasago: 'pirate_mate', yonaga: 'oldman', bento: 'woman', kasa: 'girl', oyaji: 'old_sailor', ude: 'woman', gamon: 'harbor_master', marina: 'captain', orca: 'c18a_orca',
};
export const spr18c = (id, art = '') => { const q = ON[id]; return q ? q[0] + (art && q[1].split(' ').includes(art) ? art : '') : TEMP[id] || 'sailor'; };
export const temp18c = () => Object.keys(TEMP); // 人の 係へ: まだ 絵の 無い 人
