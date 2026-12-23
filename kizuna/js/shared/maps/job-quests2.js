






import { JOB_QUESTS, jqf } from '../data/job-quests.js?v=9cac4326539a';
import { grid } from './fq-kit.js?v=9cac4326539a';

const Q = Object.fromEntries(JOB_QUESTS.map((q) => [q.line, q]));
const F = (line, k) => jqf(Q[line], k);
const open = (line) => ({ all: [...Q[line].open] });
const on = (line) => ({ all: [F(line, 'on')] });
const until = (line, k) => ({ all: [F(line, 'on')], not: [F(line, k)] });
const notDone = (line) => ({ all: [...Q[line].open], not: [F(line, 'done')] });
const done = (line) => ({ all: [F(line, 'done')] });

const ready = (line) => ({ all: ['c1', 'c2', 'c3'].map((k) => F(line, k)), not: [F(line, 'skill')] });
const bossShow = (line) => ({ all: [F(line, 'skill')], not: [F(line, 'boss')] });


export const POL_TRAIL = ['jq_pol_t1', 'jq_pol_t2', 'jq_pol_t3'];

export const KID_FOUND = ['jq_kid_f1', 'jq_kid_f2', 'jq_kid_f3'];


export const JQ2_ROOMS = {

jq_pol_canal: {
name: 'サファラの古い地下水路', bgm: 'cave', exit: [2, 10], arrive: [2.5, 9.4], indoor: true, roof: 'brown',
rows: () => {
const s = grid(18, 12, '#');
s.rect(1, 1, 16, 10, '+');
for (let x = 1; x <= 16; x++) if (x !== 5 && x !== 12) s.put(x, 6, 'v');
s.put(5, 6, 'n').put(12, 6, 'n');
for (const [x, y] of [[1, 1], [16, 1], [8, 3], [9, 3], [8, 9], [16, 10]]) s.put(x, y, 'x');
s.put(2, 10, '<');
return s.rows();
},
npcs: [
['jq_pol_den', 'どろぼうのかくれが', 'mon:jq_crates', 'jq_pol_den', 14, 2, { show: open('pol') }],
],
chests: [{ id: 'jq_pol_chest', x: 15, y: 9, gold: 2500 }],
},

jq_kid_hideout: {
name: '秘密基地のほら穴', bgm: 'cave', exit: [2, 9], arrive: [2.5, 8.4],
rows: () => {
const s = grid(16, 11, 'G');
s.rect(1, 5, 6, 5, 'g').rect(5, 2, 10, 4, 'g').rect(11, 5, 4, 4, 'g');
s.put(14, 2, 'y').put(1, 5, 'y').put(13, 8, 'T');
s.put(2, 9, '<');
return s.rows();
},
npcs: [
['jq_kid_base', '秘密基地の奥', 'mon:c9cd_toy', 'jq_kid_base', 12, 3, { show: open('kid') }],
],
chests: [{ id: 'jq_kid_chest', x: 14, y: 7, gold: 3000 }],
},

jq_cook_store: {
name: 'ヒカリゴケの里の古い食料庫', bgm: 'cave', exit: [2, 8], arrive: [2.5, 7.4], indoor: true, roof: 'brown',
rows: () => {
const s = grid(15, 10, '#');
s.rect(1, 1, 13, 8, '+');
for (const x of [3, 4, 5, 9, 10, 11]) s.put(x, 1, 'S');
for (const [x, y] of [[1, 3], [1, 4], [13, 3], [13, 4], [7, 5], [13, 8]]) s.put(x, y, 'O');
for (const [x, y] of [[6, 4], [8, 4], [12, 6]]) s.put(x, y, 'o');
s.put(2, 8, '<');
return s.rows();
},
npcs: [
['jq_cook_shelf', '食べあらされた棚', 'mon:fq_closet', 'jq_cook_shelf', 7, 2, { show: open('cook') }],
],
chests: [{ id: 'jq_cook_chest', x: 12, y: 7, gold: 3000 }],
},

jq_ball_field: {
name: '魔物チームの秘密の練習場', bgm: 'cave', exit: [2, 9], arrive: [2.5, 8.4],
rows: () => {
const s = grid(18, 11, 'G');
s.rect(1, 5, 5, 5, 'g').rect(4, 1, 13, 8, 'g');
for (const [x, y] of [[16, 1], [4, 1], [16, 8]]) s.put(x, y, 'y');
s.put(2, 9, '<');
return s.rows();
},
npcs: [
['jq_ball_watch', '練習する魔物チーム', 'mon:c12c_frog', 'jq_ball_watch', 12, 3, { show: { all: [...Q.ball.open], not: [F('ball', 'c3')] }, solid: false }],
],
chests: [{ id: 'jq_ball_chest', x: 15, y: 7, gold: 3000 }],
},

jq_rail_tunnel: {
name: 'トロッコ線の古いトンネル', bgm: 'mine', exit: [2, 9], arrive: [2.5, 8.4], dark: true,
rows: () => {
const s = grid(22, 11, 'G');
s.rect(1, 5, 5, 5, 'g').rect(4, 2, 17, 5, 'g');
for (let x = 5; x <= 19; x++) { s.put(x, 3, '1'); s.put(x, 5, '1'); }
s.put(20, 3, '3').put(20, 5, '3');
for (const [x, y] of [[8, 2], [14, 2], [11, 6]]) s.put(x, y, 'i');
s.put(2, 9, '<');
return s.rows();
},
npcs: [
['jq_rail_holes', '穴の開いた線路', 'mon:fq_rail_broken', 'jq_rail_holes', 16, 4, { show: open('rail') }],
],
chests: [{ id: 'jq_rail_chest', x: 19, y: 6, gold: 3000 }],
},

jq_idol_cellar: {
name: '劇場の地下の衣装部屋', bgm: 'shrine', exit: [2, 8], arrive: [2.5, 7.4], indoor: true, roof: 'purple',
rows: () => {
const s = grid(15, 10, '#');
s.rect(1, 1, 13, 8, '+');
s.rect(5, 3, 5, 3, 'r');
for (const x of [2, 3, 11, 12]) s.put(x, 1, 'S');
for (const [x, y] of [[13, 4], [13, 5], [1, 3]]) s.put(x, y, 'l');
s.put(2, 8, '<');
return s.rows();
},
npcs: [
['jq_idol_trunk', '古い衣装の箱', 'mon:jq_trunk', 'jq_idol_trunk', 7, 2, { show: open('idol') }],
],
chests: [{ id: 'jq_idol_chest', x: 12, y: 7, gold: 3000 }],
},
};


export const JQ2_NPCS = [

['south', 'jq_pol_host', '見回り番のハッサン', 'guard', 'jq_pol_host', 41, 88, { show: open('pol') }],
['south', 'jq_pol_window', '宝石屋の割れた窓', 'mon:fq_window', 'jq_pol_window', 21, 97, { show: notDone('pol') }],
['south', 'jq_pol_birds', '金貨を持った砂ハゲタカ', 'mon:sand_vulture', 'jq_pol_birds', 36, 80, { show: until('pol', 'c2') }],
['south', 'jq_pol_well', '古い井戸', 'mon:fq_dig_hole', 'jq_pol_well', 60, 103, { show: on('pol'), entry: 'jq_pol_canal' }],

['south', 'jq_pol_fp0', '宝石屋の前の足跡', 'mon:fq_mud', 'jq_pol_fp0', 24, 97, { show: ready('pol'), solid: false }],
['south', 'jq_pol_fp1', '市場の前の足跡', 'mon:fq_mud', 'jq_pol_fp1', 56, 96, { show: { all: [POL_TRAIL[0]], not: [F('pol', 'skill')] }, solid: false }],
['south', 'jq_pol_fp2', '広場の南の足跡', 'mon:fq_mud', 'jq_pol_fp2', 44, 104, { show: { all: [POL_TRAIL[1]], not: [F('pol', 'skill')] }, solid: false }],
['south', 'jq_pol_fp3', '細い路地の足跡', 'mon:fq_mud', 'jq_pol_fp3', 28, 108, { show: { all: [POL_TRAIL[2]], not: [F('pol', 'skill')] }, solid: false }],
['south', 'jq_pol_bossmon', '夜歩きの大泥棒', 'mon:jq_b_thief', 'jq_pol_boss', 28, 108, { show: bossShow('pol') }],
['south', 'jq_pol_window2', '直した宝石屋の窓', 'mon:fq_window_clean', 'jq_pol_window2', 21, 97, { show: done('pol') }],
['south', 'jq_pol_gold', '噴水の金貨', 'mon:jq_gold', 'jq_pol_kid', 43, 100, { show: done('pol'), deco: true, lift: 0.4 }],
['south', 'jq_pol_jeweler', '宝石屋のおかみさんサリマ', 'woman', 'jq_pol_jeweler', 23, 96, { show: done('pol') }],
['south', 'jq_pol_kid', '噴水で遊ぶ子ども', 'boy', 'jq_pol_kid', 45, 101, { show: done('pol'), wander: 1 }],

['overworld', 'jq_kid_host', '村の子どものタケル', 'boy', 'jq_kid_host', 31, 105, { show: open('kid') }],
['overworld', 'jq_kid_board', 'いたずら書きの黒板', 'mon:fq_board', 'jq_kid_board', 34, 103, { show: notDone('kid') }],
['overworld', 'jq_kid_crows', 'なぞなぞの紙を持ったカラス', 'mon:crow', 'jq_kid_crows', 30, 86, { show: until('kid', 'c2') }],
['overworld', 'jq_kid_base_in', '秘密基地のほら穴', 'mon:fq_dig_hole', 'jq_kid_base_in', 18, 117, { show: on('kid'), entry: 'jq_kid_hideout' }],
['overworld', 'jq_kid_s1', '井戸のふち', 'none', 'jq_kid_s1', 27, 106, { show: { all: [F('kid', 'c3')], not: [KID_FOUND[0]] }, solid: false, fixed: true }],
['overworld', 'jq_kid_s2', '村の南の立て札', 'none', 'jq_kid_s2', 30, 115, { show: { all: [F('kid', 'c3')], not: [KID_FOUND[1]] }, solid: false, fixed: true }],
['overworld', 'jq_kid_s3', '家の中のつぼ', 'none', 'jq_kid_s3', 19, 95, { show: { all: [F('kid', 'c3')], not: [KID_FOUND[2]] }, solid: false, fixed: true }],
['overworld', 'jq_kid_bossmon', 'いたずら大ザル', 'mon:jq_b_monkey', 'jq_kid_boss', 29, 107, { show: bossShow('kid') }],
['overworld', 'jq_kid_friend', 'なかよくなった大ザル', 'mon:jq_b_monkey', 'jq_kid_friend', 29, 107, { show: done('kid') }],
['overworld', 'jq_kid_k1', 'かくれんぼする子ども', 'girl', 'jq_kid_kids', 36, 106, { show: done('kid'), wander: 1 }],

['c9b_under', 'jq_cook_host', '料理番のおばあさんコトコ', 'c9b_folk4', 'jq_cook_host', 40, 27, { show: open('cook') }],
['c9b_under', 'jq_cook_pot', '里の大なべ', 'mon:jq_pot', 'jq_cook_pot', 43, 29, { show: { all: [...Q.cook.open], not: [F('cook', 'skill')] } }],
['c9b_under', 'jq_cook_pot2', '光るなべ', 'mon:jq_pot_lit', 'jq_cook_pot', 43, 29, { show: { all: [F('cook', 'boss')] } }],
['c9b_under', 'jq_cook_bossmon', 'くいしんぼうの大モグラ', 'mon:jq_b_mole', 'jq_cook_boss', 43, 29, { show: bossShow('cook') }],
['c9b_under', 'jq_cook_moles', 'キノコをかかえたモグラ', 'mon:c9b_mole_spear', 'jq_cook_moles', 58, 31, { show: until('cook', 'c2') }],
['c9b_under', 'jq_cook_store_in', '古い食料庫の戸', 'mon:jq_door', 'jq_cook_store_in', 36, 41, { show: on('cook'), entry: 'jq_cook_store' }],
['c9b_under', 'jq_cook_kid', '光るなべを食べる子ども', 'c9b_kid', 'jq_cook_kid', 46, 29, { show: done('cook') }],

['c12c_village', 'jq_ball_host', '子ども野球の監督ゴン', 'farmer', 'jq_ball_host', 8, 20, { show: open('ball'), fixed: true }],
['c12c_village', 'jq_ball_note', '監督の古いノート', 'mon:fq_note', 'jq_ball_note', 3, 19, { show: notDone('ball'), solid: false, fixed: true }],
['c12c_village', 'jq_ball_plate', '川原の球場のホームベース', 'mon:jq_base', 'jq_ball_plate', 15, 20, { show: notDone('ball'), solid: false, fixed: true }],
['c12c_village', 'jq_ball_pipe', '川原の古い土管', 'mon:fq_dig_hole', 'jq_ball_pipe', 27, 20, { show: on('ball'), entry: 'jq_ball_field', fixed: true }],
['c12c_village', 'jq_ball_pitcher', '魔物チームのピッチャー', 'mon:jq_b_frog', 'jq_ball_pitcher', 20, 20, { show: ready('ball'), fixed: true }],
['c12c_village', 'jq_ball_friend', '魔物チームのカエル', 'mon:c12c_frog', 'jq_ball_friend', 21, 20, { show: done('ball'), fixed: true }],
['c12c_village', 'jq_ball_bossmon', '魔物チームの大ガエル', 'mon:jq_b_frog', 'jq_ball_boss', 20, 20, { show: bossShow('ball'), fixed: true }],
['c12c_village', 'jq_ball_kid1', '子ども野球の選手', 'boy', 'jq_ball_kids', 10, 20, { show: done('ball'), fixed: true }],
['c12c_village', 'jq_ball_kid2', '子ども野球の選手', 'girl', 'jq_ball_kids', 25, 19, { show: done('ball'), fixed: true }],
['c12c_field', 'jq_ball_birds', 'ボールをうばったハゲタカ', 'mon:c12c_vulture', 'jq_ball_birds', 20, 20, { show: until('ball', 'c2') }],

['c13a_town', 'jq_rail_host', 'トロッコ係のポッポじい', 'oldman', 'jq_rail_host', 33, 14, { show: open('rail') }],
['c13a_town', 'jq_rail_cart', '止まったトロッコ', 'mon:jq_cart', 'jq_rail_cart', 37, 15, { show: open('rail') }],
['c13a_town', 'jq_rail_lever', '分かれ道の切り替え台', 'mon:fq_panel', 'jq_rail_lever', 37, 18, { show: open('rail') }],
['c13a_town', 'jq_rail_tunnel_in', 'トロッコ線の古いトンネル', 'mon:fq_dig_hole', 'jq_rail_tunnel_in', 36, 23, { show: on('rail'), entry: 'jq_rail_tunnel' }],
['c13a_town', 'jq_rail_bossmon', 'トロッコ線の大ネズミ', 'mon:jq_b_rat', 'jq_rail_boss', 34, 17, { show: bossShow('rail') }],
['c13a_town', 'jq_rail_kid', 'トロッコに乗りたい子ども', 'boy', 'jq_rail_kid', 32, 16, { show: done('rail') }],
...[15, 18, 21, 24, 27, 30, 33, 35].map((x, i) => ['c13a_town', `jq_rail_track${i}`, 'トロッコの線路', 'mon:jq_rails', 'jq_rail_cart', x, 18, { show: open('rail'), deco: true }]),
['c13a_road', 'jq_rail_rats', 'レバーの取っ手をかじるネズミ', 'mon:c13a_rat', 'jq_rail_rats', 36, 17, { show: until('rail', 'c2') }],

['c13b_town', 'jq_idol_host', '大ランプの灯り番トモリ', 'woman', 'jq_idol_host', 27, 13, { show: open('idol') }],
['c13b_town', 'jq_idol_lamp', '消えた大ランプ', 'mon:jq_lamp_off', 'jq_idol_lamp', 22, 14, { show: { all: [...Q.idol.open], not: [F('idol', 'boss')] } }],
['c13b_town', 'jq_idol_lamp2', '光る大ランプ', 'mon:fq_lit_fire', 'jq_idol_lamp', 22, 14, { show: { all: [F('idol', 'boss')] } }],
['c13b_town', 'jq_idol_stage', '広場のステージ', 'mon:fq_stage', 'jq_idol_stage', 22, 17, { show: open('idol') }],
['c13b_town', 'jq_idol_cellar_in', '劇場の地下への階段', 'mon:c9ad_ladder', 'jq_idol_cellar_in', 12, 22, { show: on('idol'), entry: 'jq_idol_cellar' }],
['c13b_town', 'jq_idol_bossmon', '光をぬすむかげの歌い手', 'mon:jq_b_siren', 'jq_idol_boss', 25, 18, { show: bossShow('idol') }],
...['r', 'b', 'y', 'g'].map((c, i) => ['c13b_town', `jq_idol_glow${i}`, '光のランプ', `mon:jq_light_${c}`, 'jq_idol_lamp', 19.6 + i * 1.6, 15.8, { show: done('idol'), deco: true, lift: 1.6 }]),
['c13b_town', 'jq_idol_fan1', 'ペンライトをふるファン', 'girl', 'jq_idol_fans', 20, 19, { show: done('idol'), dir: 'up' }],
['c13b_town', 'jq_idol_fan2', 'ペンライトをふるファン', 'boy', 'jq_idol_fans', 24, 19, { show: done('idol'), dir: 'up' }],
['c13b_field', 'jq_idol_bats', '楽譜を持ったコウモリ', 'mon:c13b_bat', 'jq_idol_bats', 32, 11, { show: until('idol', 'c2') }],
];

export const JQ2_SAME_SPOT = {
jq_pol_bossmon: 'jq_pol_fp3', jq_pol_window2: 'jq_pol_window', jq_kid_friend: 'jq_kid_bossmon',
jq_cook_pot2: 'jq_cook_pot', jq_cook_bossmon: 'jq_cook_pot', jq_idol_lamp2: 'jq_idol_lamp',
};
