









import { C6 } from '../maps/past.js?v=9cac4326539a';
import { TC, RC, CT } from '../maps/ch6-side.js?v=9cac4326539a';
import { ORN } from '../maps/ch6c-side.js?v=9cac4326539a';
import { RS } from './sidequests-ch6d.js?v=9cac4326539a';
import { C7, LETTER } from '../maps/c7-flags.js?v=9cac4326539a';
import { C7S, LETTER7S } from '../maps/c7s-flags.js?v=9cac4326539a';
import { C7I, LETTER7I } from '../maps/c7i-flags.js?v=9cac4326539a';

import { C8D_OPEN, CAMEL8, MARKET8 } from '../maps/c8d-side.js?v=9cac4326539a';
import { C8, LETTER8 } from '../maps/c8a-flags.js?v=9cac4326539a';

import { C8BD_OPEN, TURTLE8, HIDE8 } from '../maps/c8bd-side.js?v=9cac4326539a';
import { C8B, LETTER8B } from '../maps/c8b-flags.js?v=9cac4326539a';

import { C8CD_OPEN, IMO8, BUB8 } from '../maps/c8cd-side.js?v=9cac4326539a';
import { C8C, LETTER8C } from '../maps/c8c-flags.js?v=9cac4326539a';

import { C8RD_OPEN, LAST9 } from '../maps/c8rd-side.js?v=9cac4326539a';

import { C9AD_OPEN, LOST9 } from '../maps/c9ad-side.js?v=9cac4326539a';

import { C9BD_OPEN, LAMP9, MOLE9 } from '../maps/c9bd-side.js?v=9cac4326539a';
import { TOY9, BALL9 } from '../maps/c9cd-side.js?v=9cac4326539a';
import { FAMILY_QUESTS } from './sidequests-family.js?v=9cac4326539a';

import { JOB_QUESTS } from './job-quests.js?v=9cac4326539a';
import { jobLine, inLine } from './fq-common.js?v=9cac4326539a';

const has = (c, id) => (c?.keyItems || []).includes(id) || (c?.items || []).some((e) => e.id === id && e.n > 0);



const build = () => [

{ id: 'mike', name: '迷子のねこミケ', open: ['c1_town'], start: 'q_mike_start', done: 'q_mike_done', place: 'ルミナの町', who: '女の子のリリ', npc: 'mike_girl', hint: 'かわいがっているねこが、帰ってこないらしい。' },
{ id: 'jelly', name: 'コックの特製ゼリー', open: ['c1_town'], start: 'q_jelly_start', done: 'q_jelly_done', place: 'ルミナの町', who: '酒場のコック', npc: 'cook', hint: '新しいおかしを作りたいのに、材料が足りないらしい。' },
{ id: 'wolf', name: 'ウルフ退治', open: ['c1_town'], start: 'q_wolf_start', done: 'q_wolf_done', place: 'ルミナの町', who: '牧場のおじさん', npc: 'farmer_wolf', hint: '牧場の羊が、魔物にねらわれているらしい。' },
{ id: 'ghost', name: 'ゆうれいのオルゴール', open: ['c1_town'], start: 'q_ghost_start', done: 'q_ghost_done', place: 'ホシフル村', who: '不思議な女の子', npc: 'night_ghost', hint: '夜になると、村の外れに、さびしそうな女の子が現れるらしい。（宿屋で「夜まで休む」と、すぐ夜になる）' },

{ id: 'bottle', name: 'びんの手紙', open: ['c2_port'], start: (c) => has(c, 'bottle_letter'), done: 'q_bottle_done', place: 'カモメ港', who: '女の子のミナ', npc: 'mina', hint: '昔、おじいちゃんが海に流した手紙のことを、気にしているらしい。' },

{ id: 'fox', name: '子ギツネ探し', open: ['c3_village'], start: 'q_fox_start', done: 'q_fox_done', place: '竜守りの村', who: '女の子のコユキ', npc: 'c3_v_girl', hint: 'かわいがっている子ギツネが、帰ってこないらしい。' },
{ id: 'snow', name: '雪だるまコンテスト', open: ['c3_village'], start: 'q_snow_start', done: 'q_snow_done', place: '竜守りの村', who: '男の子のユタ', npc: 'c3_v_kid', hint: 'もうすぐ雪だるまコンテストなのに、雪だるまが小さくてなやんでいる。' },
{ id: 'smith', name: '伝説の星の鉄', open: ['c3_kanatoko'], start: 'q_smith_talk', done: 'q_star_done', place: '鉱山の町カナトコ', who: '鍛冶屋のテツジイ', npc: 'tetsujii', hint: '昔空から落ちてきた、めずらしい鉄の話をしてくれるらしい。' },
{ id: 'ice', name: '氷のお守り', open: ['c3_onsen'], start: 'c3_onsen', done: 'c3_heatguard', place: '温泉の里ユノハ', who: '湯守りのおばば', npc: 'obaba', hint: '', auto: true },

{ id: 'camel', name: '迷子のラクダ', open: ['c4_scorpion'], start: 'q_camel_start', done: 'q_camel_done', place: 'ハミルの近くの小さなオアシス', who: 'ラクダ使いのハリド', npc: 'q_camel_owner', hint: 'キャラバンのラクダが、夕べから帰ってこないらしい。' },
{ id: 'star', name: '星読みの塔', open: ['c4_clear'], start: 'q_star_start', done: 'q_star_done2', place: 'コガネ砂丘の星読みの塔', who: '星読みのナジュム', npc: 'q_star_reader', hint: '望遠鏡のレンズがよごれて、星がよく見えないらしい。' },
{ id: 'ruin', name: '古代都市のなぞ', open: ['c4_clear'], start: 'q_ruin_start', done: 'q_ruin_done', place: '王都サファラ', who: '学者ハサン', npc: 'hassan', hint: '砂の古代都市に残る、古い石板を調べたがっている。' },
{ id: 'wood', name: '船大工の鉄木', open: ['c4_clear'], start: 'q_wood_start', done: 'q_wood_done', place: '砂の港ドゥナ', who: '船大工のドック', npc: 'c4_d_wright', hint: '船を作るための、とてもかたい木を探している。' },
{ id: 'seed', name: '花の種の届け物', open: ['c4_clear'], start: 'q_seed_start', done: 'q_seed_done', place: 'ルミナの町', who: '花屋のポーラ', npc: 'q_flower_girl', hint: '遠くの里に、届けたい物があるらしい。' },
{ id: 'kraken', name: '暴れる大王イカ', open: ['c4_clear'], start: 'q_kraken_start', done: 'q_kraken_done', place: 'カモメ港', who: '漁師のカイ', npc: 'q_fisher', hint: '海があれて、魚がとれなくなってしまったらしい。' },
{ id: 'scale', name: '古竜のうろこ', open: ['c4_clear'], start: 'q_scale_start', done: 'q_scale_done', place: '鉱山の町カナトコ', who: '鍛冶屋のテツジイ', npc: 'tetsujii', hint: 'もっとすごい物を作るための、めずらしい材料を探している。' },
{ id: 'riddle', name: '湯煙のなぞなぞ', open: ['c4_clear'], start: 'q_riddle_start', done: 'q_riddle_done', place: '温泉の里ユノハ', who: 'なぞなぞじいさん', npc: 'q_riddle', hint: 'なぞなぞに答えてくれる人を、待っているらしい。' },
{ id: 'golem', name: 'はぐれマグマゴーレム', open: ['c4_clear'], start: 'q_golem_start', done: 'q_golem_done', place: 'ホシフル村', who: '見張りのドンク', npc: 'q_vguard', hint: '東の平原に、暴れる魔物が出てこまっている。' },
{ id: 'daigo', name: '迷宮の探検家', open: ['c4_clear'], start: 'q_daigo_start', done: 'q_daigo_done', place: '古代の大迷宮の地下6階', who: '宝探しのダイゴ', npc: 'q_daigo', hint: '大事な道具を、迷宮の中でなくしてしまったらしい。' },


{ id: 'tc1', name: '時のタイムカプセル（ホシフルの里）', open: [C6.flow], start: TC.start(1), done: TC.dug(1), place: '千年前のホシフルの里', who: '里の子ども', npc: 'p_vil2', hint: 'ずっと先の子どもたちのために、何かを残したいらしい。' },
{ id: 'tc2', name: '時のタイムカプセル（泉の里）', open: [C6.flow], start: TC.start(2), done: TC.dug(2), place: '千年前の泉の里', who: '泉の里の子ども', npc: 's_k1', hint: 'ずっと先の子どもたちのために、何かを残したいらしい。' },
{ id: 'tc3', name: '時のタイムカプセル（星読みの社）', open: [C6.flow], start: TC.start(3), done: TC.dug(3), place: '千年前の星読みの社', who: '社の見習いコトハ', npc: 'kotoha', hint: 'ずっと先の時代に、何かを残したいらしい。' },
{ id: 'tc', name: '時のタイムカプセル（ばあちゃんのごほうび）', open: [C6.flow], start: TC.dug(1), done: TC.done, place: 'ホシフル村', who: 'ホシミばあちゃん', npc: 'elder', hint: '', auto: true },
{ id: 'recipe', name: '千年前のレシピ', open: [C6.flow], start: RC.start, done: RC.done, place: 'ルミナの町', who: '酒場のコック', npc: 'cook', hint: 'この町に伝わる料理の、一番最初の味を知りたがっている。' },
{ id: 'chibi', name: 'ちびアステルのたからもの', open: [C6.flow], start: CT.start, done: CT.done, place: '千年前の泉の里', who: 'ちびアステル', npc: 'chibi_astel', hint: 'きらきらした物が大好きで、何かを集めたがっているみたい。' },
{ id: 'orn', name: 'トキネの砂時計のかざり', open: ['c6_kanata'], start: ORN.start, done: ORN.done, place: '今の星見の丘', who: 'トキネ', npc: 'tokine_c6', hint: '大事な物を、どこかに落としてしまったらしい。' },
{ id: 'rion_spar', name: 'リオンの剣のけいこ', open: ['c6_clear'], start: RS.start, done: RS.done, place: '千年前の泉の里', who: 'リオン', npc: 'rion_spar', hint: 'もっと強くなりたくて、けいこの相手を探しているらしい。' },

{ id: 'c7l1', name: '時を越える手紙（緑の王国の市場）', open: [C7.kingdom], start: LETTER.start(1), done: LETTER.found(1), place: '千年前の緑の王国', who: '王国の子ども', npc: 'c7_kid', hint: 'ずっと先の子どもたちに、届けたい物があるらしい。' },
{ id: 'c7l2', name: '時を越える手紙（ハミルの湖のほとり）', open: [C7.kingdom], start: LETTER.start(2), done: LETTER.found(2), place: '千年前のハミルの湖', who: '湖の漁師', npc: 'c7_fisher', hint: '湖のことを、ずっと先の人に伝えたいらしい。' },
{ id: 'c7l3', name: '時を越える手紙（緑の城の庭）', open: [C7.kingdom], start: LETTER.start(3), done: LETTER.found(3), place: '千年前の緑の城', who: '王女ナディア', npc: 'c7_princess', hint: 'ずっと先の、自分の子どもたちに、残したい言葉があるらしい。' },

{ id: 'c7sl1', name: '時を越える手紙（ナギの村のはま）', open: [C7S.isle], start: LETTER7S.start(1), done: LETTER7S.found(1), place: '千年前のナギの村', who: 'ナギの村の子ども', npc: 'c7s_kid', hint: '千年先の子どもに、届けたい手紙があるらしい。' },
{ id: 'c7sl2', name: '時を越える手紙（貝殻の小島）', open: [C7S.isle], start: LETTER7S.start(2), done: LETTER7S.found(2), place: '千年前の貝殻の小島', who: '小島の漁師', npc: 'c7s_fisher', hint: '海のことを、ずっと先の人に伝えたいらしい。' },
{ id: 'c7sl3', name: '時を越える手紙（星見の島）', open: [C7S.isle], start: LETTER7S.start(3), done: LETTER7S.found(3), place: '千年前の星見の島', who: '星見のおじいさん', npc: 'c7s_stargazer', hint: '千年先の、星を見る者へ、残したい言葉があるらしい。' },

{ id: 'c7il1', name: '時を越える手紙（白雪の里）', open: [C7I.frost], start: LETTER7I.start(1), done: LETTER7I.found(1), place: '千年前の白雪の里', who: '白雪の里の子ども', npc: 'c7i_kid', hint: '千年先の子どもに、竜のことを伝えたいらしい。' },
{ id: 'c7il2', name: '時を越える手紙（白銀の湖の岸）', open: [C7I.frost], start: LETTER7I.start(2), done: LETTER7I.found(2), place: '千年前の白銀の湖の岸', who: '湖の若い漁師', npc: 'c7i_fisher', hint: '千年先の漁師に、内緒の話を残したいらしい。' },

{ id: 'c8al1', name: '時を越える手紙（騎士の訓練場）', open: [C8.kingdom], start: LETTER8.start(1), done: LETTER8.found(1), place: '千年前の緑の王国の騎士の訓練場', who: '騎士の見習い', npc: 'c7_knight1', hint: '千年先の騎士に、たいせつな言葉を残したいらしい。' },
{ id: 'c8al2', name: '時を越える手紙（王家の森）', open: [C8.kingdom], start: LETTER8.start(2), done: LETTER8.found(2), place: '千年前の王家の森', who: '王家の森の番人', npc: 'c8a_ranger', hint: '千年先の人へ、森のことを伝えたいらしい。' },

{ id: 'c8bl1', name: '時を越える手紙（かもめの小島）', open: [C8B.abyss], start: LETTER8B.start(1), done: LETTER8B.found(1), place: '千年前のかもめの小島', who: 'かもめの好きな女の子', npc: 'c8b_gullgirl', hint: '千年先の人へ、かもめのことを伝えたいらしい。' },
{ id: 'c8bl2', name: '時を越える手紙（大木の島）', open: [C8B.abyss], start: LETTER8B.start(2), done: LETTER8B.found(2), place: '千年前の大木の島', who: 'もぐり漁師', npc: 'c8b_diver', hint: '千年先の人へ、海の底の光のことを残したいらしい。' },

{ id: 'c8cl1', name: '時を越える手紙（鏡の湖のほとり）', open: [C8C.spring], start: LETTER8C.start(1), done: LETTER8C.found(1), place: '千年前の鏡の湖の東のほとり', who: '湖の絵かきの女の子', npc: 'c8c_painter', hint: '千年先の人へ、湖の色のことを伝えたいらしい。' },
{ id: 'c8cl2', name: '時を越える手紙（森の入口）', open: [C8C.spring], start: LETTER8C.start(2), done: LETTER8C.found(2), place: '千年前の森の入口', who: '森のきこり', npc: 'c8c_woodcutter', hint: '千年先の人へ、森のことを残したいらしい。' },
{ id: 'c7il3', name: '時を越える手紙（湯煙の谷）', open: [C7I.frost], start: LETTER7I.start(3), done: LETTER7I.found(3), place: '千年前の湯煙の谷', who: '湯煙の旅人', npc: 'c7i_traveler', hint: '千年先の谷の人へ、願いを残したいらしい。' },

{ id: 'c8d_camel', name: '王宮の子どもと、迷子の子ラクダ', open: [C8D_OPEN], start: CAMEL8.start, done: CAMEL8.done, place: '千年前の緑の王国', who: '王宮の子どもナシム', npc: 'c8d_camel_host', hint: 'かわいがっている子ラクダが、どこかへ行ってしまったらしい。' },
{ id: 'c8d_market', name: '市場のずるい分銅', open: [C8D_OPEN], start: MARKET8.start, done: MARKET8.done, place: '千年前の緑の王国', who: '布売りのハビブ', npc: 'c8d_mk_host', hint: '大事な布を売ったのに、お金が足りなかったらしい。' },

{ id: 'c8bd_turtle', name: '赤ちゃんウミガメの、初めての海', open: [C8BD_OPEN], start: TURTLE8.start, done: TURTLE8.done, place: '千年前のナギの島のはま', who: 'ウミガメ見守りの女の子ミオ', npc: 'c8bd_turtle_host', hint: 'もうすぐ生まれる赤ちゃんが、心配らしい。' },
{ id: 'c8bd_hide', name: 'ナギの村の、かくれんぼ', open: [C8BD_OPEN], start: HIDE8.start, done: HIDE8.done, place: '千年前のナギの村', who: 'おにの子どもトト', npc: 'c8bd_hide_host', hint: 'かくれんぼで、ずっと「おに」のままらしい。' },

{ id: 'c8cd_imo', name: 'ホシフルの里の、やきいも', open: [C8CD_OPEN], start: IMO8.start, done: IMO8.done, place: '千年前のホシフルの里', who: 'いも好きの男の子ポン', npc: 'c8cd_imo_host', hint: 'やきいもを焼いて、里のみんなを元気にしたいらしい。' },
{ id: 'c8cd_bub', name: '泉の里の、しゃぼん玉', open: [C8CD_OPEN], start: BUB8.start, done: BUB8.done, place: '千年前の泉の里', who: 'しゃぼん玉の好きな女の子ポポ', npc: 'c8cd_bub_host', hint: '里の空に、しゃぼん玉を飛ばしたいらしい。' },

{ id: 'c8rd_last', name: '時を越える手紙の、最後の1通', open: [C8RD_OPEN], start: LAST9.start, done: LAST9.done, place: 'ホシフル村', who: '手紙を預かるゆうびん屋さん', npc: 'c8rd_last_host', hint: '千年前からあずかっている手紙の、届け先を探しているらしい。' },

{ id: 'c9ad_lost', name: '星ふるえで、迷子になった物', open: [C9AD_OPEN], start: LOST9.start, done: LOST9.done, place: 'ルミナの町', who: '落とし物預かり所のおねえさん', npc: 'c9ad_host', hint: '星ふるえで、あちこちに転がった落とし物を、探しているらしい。' },

{ id: 'c9bd_lamp', name: '大王の、大きなランタン', open: [C9BD_OPEN], start: LAMP9.start, done: LAMP9.done, place: 'ヒカリゴケの里', who: 'ヒカリゴケの子どもコロン', npc: 'c9bd_l_host', hint: '大王様のために、何かを作りたいらしい。' },
{ id: 'c9bd_mole', name: '迷子の、もぐら兵', open: [C9BD_OPEN], start: MOLE9.start, done: MOLE9.done, place: '大地の下', who: 'もぐら兵の隊長ドドン', npc: 'c9bd_m_host', hint: '一番小さなもぐら兵が、帰ってこないらしい。' },

{ id: 'c9cd_toy', name: 'ながされた、おもちゃのいかだ', open: [TOY9.open], start: TOY9.start, done: TOY9.done, place: 'ヒカリゴケの里', who: 'ヒカリゴケの子どもプカ', npc: 'c9cd_t_host', hint: '大事なおもちゃが、川に流されてしまったらしい。' },
{ id: 'c9cd_ball', name: 'ムウとムウムウの、遊び道具', open: [BALL9.open], start: BALL9.start, done: BALL9.done, place: '流れ星の窪地', who: 'おもちゃ職人のコロ', npc: 'c9cd_b_host', hint: 'だれかのために、遊び道具を作りたいらしい。' },
];




let LIST = null;
let BY_ID = new Map();
export function subQuestHints() {
if (LIST) return LIST;
LIST = build();

LIST.splice(LIST.findIndex((q) => q.id === 'tc1'), 0, ...JOB_QUESTS.map((q) => ({
id: q.id, name: q.name, open: q.open, start: (c) => !!(c?.flags?.[q.start] || c?.flags?.[`fq_take_${q.id}`]), done: q.done, place: q.town, who: q.who, npc: q.npc,
hint: String(q.paper || '').split('\n')[0], roots: q.roots, job: q.job, board: true, jq: true,
})), ...FAMILY_QUESTS.map((q) => ({
id: `fq_${q.id}`, name: q.name, open: q.open || ['c5_clear'], start: (c) => !!(c?.flags?.[q.start] || c?.flags?.[`fq_take_${q.id}`]), done: q.done, place: q.town, who: q.who, npc: q.npc,
hint: String(q.paper || '').split('\n')[0], roots: q.roots, job: q.job, board: true, retired: true,
})));
BY_ID = new Map(LIST.map((q) => [q.id, q]));
return LIST;
}
const byId = () => (subQuestHints(), BY_ID);
export const subQuestHint = (id) => byId().get(id) || null;


const flagOf = (c) => (k) => !!c?.flags?.[k];
export function subQuestStarted(c, q) {
const f = flagOf(c);
return f(q.done) || (typeof q.start === 'function' ? !!q.start(c) : f(q.start));
}

export function availableSubQuests(c) {
if (!c?.flags) return [];
const f = flagOf(c);
return subQuestHints().filter((q) => !q.auto && !q.retired && q.open.every(f) && !subQuestStarted(c, q));
}


export const askLine = (q) => `${q.place}の、${q.who}が困っている`;

export function askJobNote(q, c) {
if (!q.roots) return '';
if (q.jq) return inLine(c, q.roots) ? '（今の職業かマスターした職業で、解決できそう！）' : `（${q.job}をマスターした人を、探している）`;
return jobLine(q.roots).has(c?.job) ? '（今の職業で、解決できそう！）' : `（${q.job}の職業の人を、探している）`;
}


const KINDS = ['told', 'seen'];
function askMarks(c, kind) {
const list = c?.subAsk?.[kind];
return new Set(Array.isArray(list) ? list.filter((id) => byId().has(id)) : []);
}

export function newAsks(c, kind) {
const done = askMarks(c, kind);
return availableSubQuests(c).filter((q) => !done.has(q.id));
}
export const hasNewAsk = (c) => !!c && newAsks(c, 'seen').length > 0;

export function markAsks(c, kind, ids) {
if (!c || !KINDS.includes(kind)) return false;
const live = new Set(availableSubQuests(c).map((q) => q.id));
const before = JSON.stringify(c.subAsk?.[kind] || []);
const set = askMarks(c, kind);
for (const id of Array.isArray(ids) ? ids : [ids]) if (byId().has(id)) set.add(id);
const next = subQuestHints().map((q) => q.id).filter((id) => set.has(id) && live.has(id));
if (JSON.stringify(next) === before) return false;
c.subAsk = { ...cleanAsk(c.subAsk), [kind]: next };
return true;
}

export function cleanAsk(v) {
if (!v || typeof v !== 'object') return {};
const out = {};
for (const k of KINDS) if (Array.isArray(v[k])) out[k] = [...new Set(v[k].filter((id) => typeof id === 'string'))].slice(0, 80);
return out;
}
export function repairSubAsk(c) {
if (!c || c.subAsk === undefined) return;
c.subAsk = cleanAsk(c.subAsk);
}


export function askToastText(list) {
if (!list.length) return '';
const places = [...new Set(list.map((q) => q.place))];
const where = places.length > 1 ? `${places[0]}などで` : `${places[0]}で`;
return `${where}、だれかが困っているようです\n（メニューの「クエスト」で見られます）`;
}


let pinId = null;
export function setAskPin(id) { pinId = id && byId().has(id) ? id : null; }
export const askPin = () => pinId;

export function askPinQuest(c) {
if (!pinId) return null;
return availableSubQuests(c).find((q) => q.id === pinId) || null;
}
