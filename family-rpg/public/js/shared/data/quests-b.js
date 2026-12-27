// 第142回 Q: 町や 洞窟に 入ると 始まる サブクエスト 12こ の 表（docs/plan-r142-quests.md。data/quests-v2.js の QV_MEET に たす）
// ほかの データを import しない（じゅんかんを さける）
//
//   ・形は QV_MEET と 同じ（id・place・map・need・wait・npc・spot・sprite・who・cond・reward）。人と 場所は かならず ここに 書く（地図の しるしも ここを 読む）
//   ・wait … need と 同じ: 条件が そろった 時から、その 人が「！」で 待って いる
//   ・rect … place が 町の 表（PLACES など）に ない 所（洞窟・森）の わく [x, y, w, h]。place は その 名前
//   ・calm … true: メインの 目的地が その 場所に ある 間は、向こうから 来ない（物語の じゃまを しない）
//   ・遊びの 中みは world/qv-scenes-a.js（b1〜b6）・qv-scenes-b.js（b7〜b12）。だいほんは data/quests-b-scripts.js
//   ・すすみの 数（c.quests）: qb<n> … 2 受けた・3 遊びが すんで あとは 報告 など / qb<n>b … しるしの 足し算
const SEED = 'qv_job_seed';
export const QB_VEHICLE = { chorus: 'qv_kinoko_car', drill: 'qv_drill_sled', star: 'qv_star_sled', cart: 'qv_mini_cart' };

const ALL = [
  {
    id: 'b1', part: 1, name: '洞窟の、しゃべる宝箱', place: 'd_nageki', rect: [0, 0, 48, 36], map: 'cave_b1', town: 'なげきの洞窟', calm: true,
    need: 'c1_clear', wait: 'c1_clear', who: '見習い探検家トット', npc: 'qv_b1_host', sprite: 'pikke', spot: [21, 29],
    cond: 'なげきの洞窟の主を倒した後、もう一度、洞窟に入る',
    reward: { items: [[SEED, 1], ['silver_shard', 3]], gold: 3000, title: 'うそ発見の名人' },
  },
  {
    id: 'b2', part: 3, name: 'きのこ合唱団の、大事な夜', place: 'd_sasayaki', rect: [95, 49, 30, 15], map: 'overworld', town: 'ささやきの森の入口', calm: true,
    need: 'c9_act1', wait: 'c9_act1', who: '団長マイタケール', npc: 'qv_b2_host', sprite: 'mon:kinoko_daiou', spot: [110, 55],
    cond: '星ふるえの森の話の後、ルミナの町の東の森の入口を歩く',
    reward: { vehicle: QB_VEHICLE.chorus, items: [[SEED, 2]], gold: 2000, title: 'きのこ合唱団の名プロデューサー' },
  },
  {
    id: 'b3', part: 2, name: '冷めるな！竜の卵', place: 'd_volcano', rect: [0, 0, 40, 31], map: 'volcano1', town: '炎の山', calm: true,
    need: 'c8_solitus', wait: 'c8_solitus', who: '火守りのホムラ', npc: 'qv_b3_host', sprite: 'miner_boss', spot: [17, 26],
    cond: '第2部クリアの後、炎の山に入る',
    reward: { egg: { theme: 'lava' }, items: [[SEED, 1]], gold: 3000, title: '竜の赤ちゃんのママ' },
  },
  {
    id: 'b4', part: 2, name: '幽霊と、だるまさんがころんだ', place: 'd_storm', rect: [0, 0, 22, 22], map: 'tower_1f', town: '嵐の塔', calm: true,
    need: 'c7_clear', wait: 'c7_clear', who: '小さな幽霊ヒュウ', npc: 'qv_b4_host', sprite: 'mon:lantern_ghost', spot: [10, 18],
    cond: '第7章クリアの後、嵐の塔に入る',
    reward: { vehicle: 'sr_onibi', items: [[SEED, 2], ['star_shard', 3]], gold: 2500, title: 'ぴたっと止まる人' },
  },
  {
    id: 'b5', part: 1, name: '石の王の、つぼの目くらまし', place: 'd_kojou', rect: [0, 0, 30, 24], map: 'sand_castle1', town: '砂の古城', calm: true,
    need: 'c4_clear', wait: 'c4_clear', who: '石の王ゴロゴロン', npc: 'qv_b5_host', sprite: 'mon:sandstone_golem', spot: [15, 16],
    cond: '第4章クリアの後、砂の古城に入る',
    reward: { items: [[SEED, 1]], gold: 2000, title: '石の王のライバル' },
  },
  {
    id: 'b6', part: 4, name: 'モグラ盗賊と、宝探し競争', place: 'd_ice', rect: [0, 0, 37, 34], map: 'ice_cave1', town: '氷の洞窟', calm: true,
    need: 'c12_act1', wait: 'c12_act1', who: 'モグラ盗賊ホリゾウ', npc: 'qv_b6_host', sprite: 'mon:mole_miner', spot: [5, 27],
    cond: '第4部第1章第1幕の後、氷の洞窟に入る',
    reward: { vehicle: QB_VEHICLE.drill, items: [[SEED, 2]], gold: 4000, title: 'モグラのライバル' },
  },
  {
    id: 'b7', part: 1, name: 'ルミナの町の、一日店長', place: 'town', map: 'overworld', town: 'ルミナの町', calm: true,
    need: 'c2_clear', wait: 'c2_clear', night: false, who: '雑貨屋のゴンザ', npc: 'qv_b7_host', sprite: 'merchant', spot: [48, 33],
    cond: '第2章クリアの後、昼にルミナの町に入る',
    reward: { vehicle: 'sr_shop_trike', items: [[SEED, 1]], gold: 3000, title: '一日店長' },
  },
  {
    id: 'b8', part: 3, name: '流れ星つかまえ隊', place: 'village', map: 'overworld', town: 'ホシフル村', calm: true,
    need: 'c10_act1', wait: 'c10_act1', night: true, who: 'ねむれない子ネル', npc: 'qv_b8_host', sprite: 'girl', spot: [22, 104],
    cond: '第3部第2章第1幕の後、夜にホシフル村に入る',
    reward: { vehicle: QB_VEHICLE.star, items: [[SEED, 1], ['star_shard', 5]], gold: 2000, title: '流れ星つかまえ隊長' },
  },
  {
    id: 'b9', part: 4, name: '消えた湯おけ、三十こ', place: 'yunoha', map: 'north', town: '温泉の里ユノハ', calm: true,
    need: 'c12_act3', wait: 'c12_act3', who: '番頭の娘ユズ', npc: 'qv_b9_host', sprite: 'onsen_f', spot: [100, 82],
    cond: '第4部第1章第3幕の後、温泉の里ユノハに入る',
    reward: { vehicle: 'sr_yuoke', egg: { theme: 'water' }, items: [[SEED, 2]], gold: 4000, title: '湯煙の名探偵' },
  },
  {
    id: 'b10', part: 2, name: 'つぶれそうな、ジュース屋台', place: 'safara', map: 'south', town: '王都サファラ', calm: true,
    need: 'c6_clear', wait: 'c6_clear', night: false, who: '屋台のナツメ', npc: 'qv_b10_host', sprite: 'desert_f2', spot: [40, 91],
    cond: '第6章クリアの後、昼に王都サファラに入る',
    reward: { items: [[SEED, 2], ['star_shard', 3]], gold: 2500, title: 'ジュース作りの名人' },
  },
  {
    id: 'b11', part: 1, name: '暴れトロッコを止めろ', place: 'kanatoko', map: 'north', town: '鉱山の町カナトコ', calm: true,
    need: 'c3_clear', wait: 'c3_clear', who: '見習い鉱夫リク', npc: 'qv_b11_host', sprite: 'miner', spot: [108, 46],
    cond: '第3章クリアの後、鉱山の町カナトコに入る',
    reward: { vehicle: QB_VEHICLE.cart, items: [[SEED, 1]], gold: 3000, title: '暴れトロッコの調教師' },
  },
  {
    id: 'b12', part: 3, name: '星をつなぐ', place: 'hoshiyomi', map: 'hoshiyomi', town: '星読みの里', calm: true,
    need: 'c11_act2', wait: 'c11_act2', who: '星読みの見習いコメット', npc: 'qv_b12_host', sprite: 'hoshi_kid', spot: [19, 21],
    cond: '第3部第3章第2幕の後、星読みの里に入る',
    reward: { vehicle: 'sr_star_horse', items: [[SEED, 3], ['star_shard', 3]], gold: 2000, title: '星座の名付け親' },
  },
];
const OPEN = 12;
export const QB_MEET = ALL.slice(0, OPEN);
export const QB_BY_ID = Object.fromEntries(QB_MEET.map((q) => [q.id, q]));
export const isQb = (id) => !!QB_BY_ID[id];

// 受けて いる 時の 文（クエストの 画面・地図の しるし）。p … すすみ・b … しるし
export function qbText(q, p, b) {
  const n = [1, 2, 4, 8].filter((k) => b & k).length;
  switch (q.id) {
    case 'b1': return '3つの部屋を見て、本当の事を言う宝箱を開けよう';
    case 'b2': return n < 4 ? `森に散った団員を探そう ${n}/4` : '切り株に、声の低い順に並べて、団長に話そう';
    case 'b3': return `竜の卵を、奥の巣へ運ぼう ${n}/3`;
    case 'b4': return 'ヒュウと、だるまさんがころんだをしよう';
    case 'b5': return '石の王と、つぼの勝負をしよう';
    case 'b6': return 'ホリゾウと、かけらを探す競争をしよう';
    case 'b7': return '雑貨屋の店長を、代わりにやろう';
    case 'b8': return '夜に、落ちてくる流れ星をつかまえよう';
    case 'b9': return n < 3 ? `里で、証拠を探そう ${n}/3` : 'ユズの所で、3人の話の食い違いを見つけよう';
    case 'b10': return '市場の材料を3つ、なべに入れて、ジュースを作ろう';
    case 'b11': return '矢印の板を回して、トロッコをわらの山へ導こう';
    case 'b12': return '広場の星を結んで、星座を作ろう';
    default: return '';
  }
}

// ───────────── b10 ジュースの 材料と 名前・b12 星座の 名前 ─────────────
export const JUICE_NAMES = [
  { full: '太陽のオレンジ', short: 'おひさま', taste: 'あまくて、少しすっぱい' },
  { full: '泣き虫レモン', short: '泣き虫', taste: 'とにかく、すっぱい' },
  { full: 'ラクダのミルク', short: 'ラクダの', taste: 'まろやかで、少しあまい' },
  { full: 'とげとげサボテン', short: 'とげとげ', taste: '不思議な味。何の味かは、だれも知らない' },
  { full: '火の山トウガラシ', short: '火をふく', taste: 'からい！' },
  { full: 'おばけハチミツ', short: 'おばけ', taste: 'びっくりするほど、あまい' },
];
export function juiceName(mix) {
  const m = [...mix].sort((a, b) => a - b), u = [...new Set(m)];
  if (u.length === 1) return `三倍${JUICE_NAMES[u[0]].short}ジュース`;
  return `${u.map((i) => JUICE_NAMES[i].short).join('')}ジュース`;
}
// c.quests.qb10n（1 の あとに 材料 3つを 6進で）→ 材料
export const juiceOf = (n) => { const v = Number(n) || 0; return v >= 216 && v < 432 ? [Math.floor((v - 216) / 36), Math.floor((v - 216) / 6) % 6, (v - 216) % 6] : null; };
// 星座の 名前（8文字まで。記号・空白は とる。空なら ''）
export const qbStarName = (t) => [...String(t || '').normalize('NFKC').replace(/[\s\p{C}<>&"'`\\{}]/gu, '')].slice(0, 8).join('');

// ───────────── おわった あとの 町と 洞窟（やって よかった しるし。その クエストの おわった フラグで 出る）─────────────
//   say … その 人の ことば / look … 物を しらべた 文 / soft … とおれる 物
const done = (id) => ({ all: [`q${id}d`] });
export const QB_EXTRA = [
  { q: 'b1', map: 'cave_b1', id: 'qv_b1_box1', name: '宝箱屋さん（兄）', sprite: 'mon:hitokui_box', x: 21, y: 15, say: ['へい、らっしゃい！\nうちは、宝箱屋だ！', '売り物？　…おれたちだよ。\n買うかい？　かむけど。'] },
  { q: 'b1', map: 'cave_b1', id: 'qv_b1_box2', name: '宝箱屋さん（弟）', sprite: 'mon:mimic', x: 26, y: 15, say: ['い、いらっしゃいませ…。', '今日は、一人も、かんでません。\n…ほめてください。'] },
  { q: 'b2', map: 'overworld', id: 'qv_b2_k0', name: '団員ボソ', sprite: 'mon:c9b_kinoko', x: 107, y: 57, say: ['ボー…。\n（今日も、いい低音だ）'] },
  { q: 'b2', map: 'overworld', id: 'qv_b2_k1', name: '団員ノンノ', sprite: 'mon:genkotsu_kinoko', x: 109, y: 57, say: ['ノーン♪\n練習しすぎて、かさが、一回り大きくなっちゃった。'] },
  { q: 'b2', map: 'overworld', id: 'qv_b2_k2', name: '団員プリン', sprite: 'mon:c9a_star_kinoko', x: 111, y: 57, say: ['プリーン♪\nわたしの名前、おいしそうでしょ。食べないでね。'] },
  { q: 'b2', map: 'overworld', id: 'qv_b2_k3', name: '団員ピカリ', sprite: 'mon:c13a_mush', x: 113, y: 57, say: ['ピカーン♪\nあっ、まい子になった時の話は、しないで！'] },
  { q: 'b3', map: 'volcano1', id: 'qv_b3_d0', name: '竜の赤ちゃん', sprite: 'mon:chibi_dragon', x: 22, y: 3, say: ['ママ！'] },
  { q: 'b3', map: 'volcano1', id: 'qv_b3_d1', name: '竜の赤ちゃん', sprite: 'mon:chibi_dragon', x: 23, y: 2, say: ['ママ！　ママ！　…ごはん！'] },
  { q: 'b3', map: 'volcano1', id: 'qv_b3_d2', name: '竜の赤ちゃん', sprite: 'mon:chibi_dragon', x: 24, y: 3, say: ['ぐー…。\n（ねむっている。寝言で「ママ」と言った）'] },
  { q: 'b4', map: 'tower_1f', id: 'qv_b4_g1', name: '幽霊の友達モヤ', sprite: 'mon:lonely_ghost', x: 6, y: 18, say: ['ヒュウに、さそわれたの。\nわたし、百二十年、一人だったんだ。'] },
  { q: 'b4', map: 'tower_1f', id: 'qv_b4_g2', name: '幽霊の友達ホネオ', sprite: 'mon:moon_ghost', x: 13, y: 18, say: ['おれ、動いてないのに、\nいつも「動いた！」って言われるんだ。', '…すけてるから、かなあ。'] },
  { q: 'b6', map: 'ice_cave1', id: 'qv_b6_sign', name: 'モグラの立て札', sprite: 'mon:qv_arrow_u', x: 7, y: 25, look: ['「この先、氷。すべる。\n　おれも、すべった。　案内人ホリゾウ」'] },
  { q: 'b8', map: 'overworld', id: 'qv_b8_l0', name: '星のびん', sprite: 'mon:jq_light_y', x: 21, y: 106, soft: true, look: ['びんの中で、流れ星が、すやすや光っている。\n「ネルの星。起こさないでね」'] },
  { q: 'b8', map: 'overworld', id: 'qv_b8_l1', name: '星のびん', sprite: 'mon:jq_light_b', x: 24, y: 106, soft: true, look: ['いたずら星が、びんの中で、べろを出している。'] },
  { q: 'b9', map: 'north', id: 'qv_b9_after', name: 'おけの中の子ザル', sprite: 'monkey', x: 96, y: 82, say: ['キー…。\n（湯おけのベッドで、ぽかぽかだ）'] },
  { q: 'b11', map: 'north', id: 'qv_b11_hay', name: 'わらの山', sprite: 'mon:qv_hay', x: 124, y: 45, look: ['わらの山だ。\n町の子の足跡が、いっぱい付いている。'] },
  { q: 'b11', map: 'north', id: 'qv_b11_kid', name: 'わらまみれの子', sprite: 'boy', x: 122, y: 46, say: ['ねえ、見て！　頭から、つっこめるよ！', '…くしゅん！　わらが、鼻に入った！'] },
].filter((e) => QB_BY_ID[e.q]).map((e) => ({ ...e, show: done(e.q) }));
