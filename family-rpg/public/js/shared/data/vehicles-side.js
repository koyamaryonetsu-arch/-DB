// たのまれごと・より道の ごほうびの 乗り物 12（data/vehicles.js に 1行で まぜる。レースの 種類は race-rides.js）
//
// ・乗り物屋では 売らない（jobs: [] … たなには 持っている 時だけ。gift: true … 一らんで「もらった物」）
// ・もらう 時 … クエストを 終えた 場面で いっしょに いる みんなに（quests-v2-scripts.js の rewardSteps・fq-common.js の vehicleSteps）
// ・もう 終えて いる 人 … ゲームに 入った 時に、終えた しるし（done）が あるのに 持って いない 物を まとめて わたす（world/side-rides.js）
//   前の 版に もどって 乗り物が 消えた 後に また 新しい 版に なった 時も、同じ しくみで もどる
// ・名前と 説明には 物語の 先・場所の 名前を 書かない
// ・絵 … client/render/vehicle-fine-side.js（こまかい 絵）と vehicle-side.js（res 4）
export const SIDE_VEHICLES = {
  sr_camel: { name: '旅じたくのラクダ', price: 3200, jobs: [], gift: true, desc: '赤い敷物と水がめをせおったラクダ。砂の上でも石畳でも、歩調が変わらない。' },
  sr_squid_boat: { name: 'いさり火の小舟', price: 7000, jobs: [], gift: true, desc: '夜の漁に使う、明かりを下げた小舟。船底が厚く、荒い波にも強い。' },
  sr_shop_trike: { name: '雑貨屋の配達三輪', price: 3000, jobs: [], gift: true, desc: '前の荷台に品物を積んで走る三輪車。荷がくずれないように、低く作ってある。' },
  sr_onibi: { name: '青い鬼火', price: 6500, jobs: [], gift: true, desc: '足元にともる、青い火。熱くはない。踏み出すと、体がすっと前へ出る。' },
  sr_turtle: { name: '大きなウミガメ', price: 6000, jobs: [], gift: true, desc: '潮のにおいがする、古いこうらのウミガメ。陸の上でも、泳ぐように進む。' },
  sr_kite: { name: '紙の大だこ', price: 5500, jobs: [], gift: true, desc: '竹の骨に紙をはった、人が乗れる大だこ。風をつかむと、低く長く飛ぶ。' },
  sr_star_horse: { name: '星をつないだ馬', price: 9000, jobs: [], gift: true, desc: '夜空の星を、線でつないだような馬。かける時、ひづめの音がしない。' },
  sr_yuoke: { name: '大きな湯おけ', price: 5000, jobs: [], gift: true, desc: '木の板を組んだ、大きな湯おけ。かいでこぐと、湯気を残して進む。' },
  sr_windmill: { name: '風車ぐるま', price: 9500, jobs: [], gift: true, desc: '羽根で風を受けて走る、背の高い車。動きだすまでは重いが、乗ってくると速い。' },
  sr_dash_bird: { name: 'かけっこ鳥', price: 6000, jobs: [], gift: true, desc: '長い足で地面をける、飛べない大きな鳥。どれだけ走っても、頭は少しもゆれない。' },
  sr_lava_board: { name: '黒石のすべり板', price: 7500, jobs: [], gift: true, desc: '冷えた溶岩を、うすくけずった板。ふちに残る赤い光が、走ると明るくなる。' },
  sr_iron_leaf: { name: '鉄の葉の舟', price: 8500, jobs: [], gift: true, desc: '1枚の大きな鉄の葉を、そのまま舟にした物。ふれると、すずのような音がする。' },
};

// どの クエストの ごほうびか。done … 終えた しるし（その 人の flags）・name … クエストの 名前（クエストの 画面の「ごほうび」）
export const SIDE_RIDES = [
  { id: 'sr_camel', done: 'q_camel_done', name: '迷子のラクダ' },
  { id: 'sr_squid_boat', done: 'q_kraken_done', name: '暴れる大王イカ' },
  { id: 'sr_shop_trike', done: 'qb7d', name: 'ルミナの町の、一日店長' },
  { id: 'sr_onibi', done: 'qb4d', name: '幽霊と、だるまさんがころんだ' },
  { id: 'sr_turtle', done: 'c8bd_turtle_done', name: '赤ちゃんウミガメの、初めての海' },
  { id: 'sr_kite', done: 'c9d_done', name: '星ふるえで、迷子になった物' },
  { id: 'sr_star_horse', done: 'qb12d', name: '星をつなぐ' },
  { id: 'sr_yuoke', done: 'qb9d', name: '消えた湯おけ、三十こ' },
  { id: 'sr_windmill', done: 'qa7d', name: 'ウィンデルの、飛んだお弁当' },
  { id: 'sr_dash_bird', done: 'qa22d', name: 'スタコラドリとかけっこ' },
  { id: 'sr_lava_board', done: 'qa27d', name: '溶岩すべり大会' },
  { id: 'sr_iron_leaf', done: 'qa29d', name: '風鈴合わせ' },
];
const BY_NAME = new Map(SIDE_RIDES.map((r) => [r.name, r.id]));
export const sideRideName = (id) => SIDE_VEHICLES[id]?.name || '';
// クエストの 名前 → ごほうびの 乗り物の 名前（ない 時は ''）
export const rideOfQuest = (name) => sideRideName(BY_NAME.get(name));

// 終えて いるのに 持って いない 物
export function owedSideRides(c) {
  if (!c || c.species || !c.flags) return [];
  const own = new Set(Array.isArray(c.vehicles) ? c.vehicles : []);
  return SIDE_RIDES.filter((r) => c.flags[r.done] && !own.has(r.id)).map((r) => r.id);
}
