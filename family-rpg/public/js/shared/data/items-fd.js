// 家族ダンジョンの 見た目装備（FD_LOOKS … 6こ。src: 'fdf'）: 強くない・着て 楽しい 物。店には 出ない
// ・大きい ごほうび（1日 1回）の 時に、まだ ない 物を 1つずつ（家族と なるべく ちがう 物）（world/family-dungeon.js の fdPrize。c.quests.fdLook … もらった ビット）
// ・じゅんばんは 変えない（ビットの 場所）。旗が 閉じて いる 間は 一覧に 出ない（data/family-dungeon.js の hideFd）
const F = { src: 'fdf', price: 0, rank: 5, rarity: 2 };
export const ITEMS_FD = {
  fdf_scarf: { type: 'acc', ...F, name: 'チョロマルのマフラー', bonus: { agi: 6, hp: 4 }, sell: 420, desc: 'チョロマルとおそろいの、星のマフラー。走ると、後ろにひらひらとなびく。' },
  fdf_horns: { type: 'head', ...F, def: 7, name: '鬼ごっこのつの', bonus: { hp: 8 }, sell: 410, desc: '頭につける、小さな黄色いつの。つけた人が、次の鬼。…かもしれない。' },
  fdf_mill: { type: 'head', ...F, def: 7, name: 'くるくる風車のぼうし', bonus: { mp: 6 }, sell: 410, desc: 'てっぺんに、小さな風車がついたぼうし。走ると、くるくる回る。' },
  fdf_wand: { type: 'weapon', cat: 'staff', ...F, atk: 18, name: 'せーの！のステッキ', bonus: { heal: 6, mp: 4 }, sell: 430, desc: 'みんなで「せーの！」と言う時に、振り上げる星のステッキ。声が、ぴったりそろう。' },
  fdf_ears: { type: 'head', ...F, def: 7, name: 'チョロマルの耳ぼうし', bonus: { agi: 6 }, sell: 410, desc: 'チョロマルそっくりの耳がついた、ふかふかのぼうし。遠くの足音まで、聞こえる気がする。' },
  fdf_suit: { type: 'armor', armorType: 'cloth', ...F, def: 17, name: 'チョロマルのきぐるみ', bonus: { hp: 12, agi: 4 }, sell: 440, desc: 'チョロマルになりきれる、ふかふかのきぐるみ。着ると、にげ回りたくなる。' },
  // ★4（おいかけっこの森）を 初めて クリアした 時の 物（data/fd-night.js の FD_NIGHT_PRIZES。1日 1回の じゅんばんには 入れない）
  fdf_raihelm: { type: 'head', ...F, def: 7, name: 'ライガの角かぶと', bonus: { mp: 6 }, sell: 410, desc: 'ライガの折れた角で作った、黒いかぶと。雷が近づくと、角の先が小さく鳴る。' },
  fdf_kurohat: { type: 'head', ...F, def: 7, name: 'クロマクのシルクハット', bonus: { mp: 6 }, sell: 410, desc: '夜の遊園地の座長が落としていった、古いシルクハット。暗い所でかぶると、赤い帯だけがよく見える。' },
};
export const FD_LOOKS = Object.keys(ITEMS_FD).filter((id) => !['fdf_kurohat', 'fdf_raihelm'].includes(id));
export const FD_ITEM_KANA = {
  fdf_scarf: 'ちょろまるのまふらー', fdf_horns: 'おにごっこのつの', fdf_mill: 'くるくるふうしゃのぼうし', fdf_wand: 'せーののすてっき', fdf_ears: 'ちょろまるのみみぼうし', fdf_suit: 'ちょろまるのきぐるみ', fdf_kurohat: 'くろまくのしるくはっと', fdf_raihelm: 'らいがのつのかぶと',
};
