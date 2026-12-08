// 第117回 T班: 宝の地図 2.0 の テーマの 素材（10しゅ。items.js で まぜる）
// 手に入る 所: 宝の洞窟の 主の 宝箱（data/treasure.js の chestLoot の bossA）・主を たおすと かならず 1つ（monsters-tm2.js の bonus。図鑑に のる）
// 使い道: 鍛冶屋の「効果の わく」に 1こ で 入れられる（値 +2。data/forge-fx.js の FX_BY_MAT。第117回 G1班）・売れる・図鑑に のる
export const TM_MATS = {
  tm_mat_fire: { name: '炎の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'lava', desc: '溶岩洞の主が守っていた、燃えるように赤い結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_ice: { name: '氷の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'ice', desc: '氷河迷宮の主が守っていた、とけない氷の結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_earth: { name: '大地の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'earth', desc: '岩窟の主が守っていた、ずっしり重い茶色の結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_bolt: { name: '雷の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'bolt', desc: '雷鳴の塔の主が守っていた、ぱちぱち光る黄色の結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_water: { name: '水の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'water', desc: '深海の神殿の主が守っていた、透き通った青い結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_wind: { name: '風の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'wind', desc: '天空の回廊の主が守っていた、羽のように軽い緑の結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_dark: { name: '闇の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'dark', desc: '地下墓地の主が守っていた、光を吸い込む黒い結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_forest: { name: '森の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'forest', desc: '大森林の主が守っていた、葉っぱのにおいがする結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_light: { name: '光の結晶', type: 'mat', price: 0, sell: 400, tmMat: 'light', desc: '光の神殿の主が守っていた、まぶしくかがやく結晶。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  tm_mat_machine: { name: '黄金の歯車', type: 'mat', price: 0, sell: 400, tmMat: 'machine', desc: 'からくりの工場の主が守っていた、金色の小さな歯車。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
export const TM_MAT_KANA = {
  tm_mat_fire: 'ほのおのけっしょう', tm_mat_ice: 'こおりのけっしょう', tm_mat_earth: 'だいちのけっしょう', tm_mat_bolt: 'かみなりのけっしょう',
  tm_mat_water: 'みずのけっしょう', tm_mat_wind: 'かぜのけっしょう', tm_mat_dark: 'やみのけっしょう', tm_mat_forest: 'もりのけっしょう',
  tm_mat_light: 'ひかりのけっしょう', tm_mat_machine: 'おうごんのはぐるま',
};
