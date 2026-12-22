// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の 表と きまり（サーバー・画面 どちらからも 読む）
//
// ・どの クエストも 5つの 段: ① 出会い → ② 調べる（町・フィールド・小さな ダンジョンの 3か所。物を 見つける・道を ふさぐ 魔物と 戦う・
//   こわれた 物を 調べる）→ ③ 仕事の 見せ場（その 職業の 人が いないと できない。まちがえても やり直せる）→
//   ④ 山場（クエストだけの ボス。負けても 全滅に しない。もう一度 いどめる）→ ⑤ 結末（町が かわる・ごほうび）
// ・参加の 条件（1-2）: パーティー（酒場の 仲間・家族も）の だれかが、その 系統の 職業の どれかを マスター 済み か、今 その 系統（fq-common.js の lineMember）。
//   いない 時も 受けられる・調べられる。見せ場で「〇〇をマスターした人がいれば…」
// ・お仕事いらい板に はる（sidequests-family.js の boardList。前の 67この お仕事いらいの かわり）。受けると 地図に しるし
// ・セーブ: キャラの flags だけ（<id>_on 受けた・<id>_c1〜c3 調べた・<id>_skill 見せ場・<id>_boss ボスに 勝った・<id>_done おわった）。
//   家族で 遊ぶ 時は リーダーの フラグで 進む（今の たのまれごとと 同じ）
// ・だいほんは data/job-quests-scripts.js・人と 物と 小さな ダンジョンは maps/job-quests.js・ボスは data/jq-monsters.js
import { jobLineNames, lineMember } from './fq-common.js';
import { QV_ITEM } from './qv-items.js';

export const JQ_OPEN = 'c5_clear';
// その クエストの フラグ
export const jqf = (q, k) => `${q.id}_${k}`;
export const JQ_CLUES = ['c1', 'c2', 'c3'];

// ───────────── 1回目の 6こ（16系統の うち、家族が よく 使う 系統から）・2回目の 6こ（J2）・3回目の 4こ（J3）─────────────
//   id … フラグの 頭（jq_<系統>）/ line … 系統の みじかい 名前（ボス・戦い・品の id）/ roots・job … 職業の 系統 /
//   npc … たのむ 人 / lv … その 町の ころの めやす（ボスの 強さ … data/jq-monsters.js）
//   reward … item（★5 アクセサリー）・goods（職業の種）・gold・medals・title（しょうごう）
//   steps … クエストの 画面・地図の しるし（段ごとの 文と、しるしを 出す 人や 物の id）
export const JOB_QUESTS = [
  {
    id: 'jq_war', line: 'war', name: '竜守りの村の、雪山の暴れ大将', roots: ['warrior'], job: '戦士', town: '竜守りの村', lv: 58,
    npc: 'jq_war_host', who: '村の老戦士ガンロク', where: '竜守りの村の真ん中の広場',
    paper: '雪山から、大きな魔物が下りてきます。\n村の守り刀も折れてしまいました。\n剣の腕に自信のある方、村を守ってください。',
    reward: { item: 'jq_war_charm', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: '竜守りの村の用心棒' },
    clues: [
      { k: 'c1', at: 'jq_war_fence', text: '村の南の、こわれた柵を調べよう' },
      { k: 'c2', at: 'jq_war_wolves', text: '村の西の雪原で、道をふさぐオオカミを追い払おう' },
      { k: 'c3', at: 'jq_war_nest', text: '村の西の、雪のほら穴の奥を調べよう' },
    ],
    skill: { at: 'jq_war_forge', text: '村の鍛冶場で、守り刀を鍛え直そう（戦士の出番）' },
    boss: { at: 'jq_war_bossmon', text: '雪のほら穴の奥で、暴れ大将と戦おう' },
  },
  {
    id: 'jq_mag', line: 'mag', name: '星読みの里の、飛び出した魔導書', roots: ['mage'], job: '魔法使い', town: '星読みの里', lv: 58,
    npc: 'jq_mag_host', who: '書庫番のマドカ', where: '星読みの里の北の、館の前',
    paper: '古い魔導書の封印がとけて、ページが飛び散りました。\n本の中から、何かが出てきそうです。\n呪文に詳しい方、助けてください。',
    reward: { item: 'jq_mag_bookmark', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: '星読みの里の封印師' },
    clues: [
      { k: 'c1', at: 'jq_mag_p1', now: (f) => (f('jq_mag_pb') ? 'jq_mag_pb1' : f('jq_mag_pa') ? 'jq_mag_pa1' : null), text: '里の東の、木の上のページをつかまえよう' },
      { k: 'c2', at: 'jq_mag_imps', text: '書庫の地下で、ろうそくに化けた魔物を見つけよう' },
      { k: 'c3', at: 'jq_mag_seal', text: '書庫の地下の、こわれた封印の台を調べよう' },
    ],
    skill: { at: 'jq_mag_seal', text: '光の鏡を回して、星のランプの光を封印の台まで届けよう（魔法使いの出番）' },
    boss: { at: 'jq_mag_bossmon', text: '書庫の地下で、魔導書のおばけと戦おう' },
  },
  {
    id: 'jq_pri', line: 'pri', name: 'ルミナの町の、ねむれない地下墓地', roots: ['priest'], job: '僧侶', town: 'ルミナの町', lv: 58,
    npc: 'jq_pri_host', who: '墓守のじいさんトマス', where: 'ルミナの町の西の、教会のそば',
    paper: '夜になると、町の西の古いお墓から、泣き声が聞こえます。\nねむれない魂を、優しく送ってくれる方を探しています。',
    reward: { item: 'jq_pri_rosary', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ルミナの町の祈り手' },
    clues: [
      { k: 'c1', at: 'jq_pri_box', text: '教会の中の、古い木の箱を調べよう' },
      { k: 'c2', at: 'jq_pri_skel', text: '町の西の古いお墓で、さまよう魔物を鎮めよう' },
      { k: 'c3', at: 'jq_pri_altar', text: '地下墓地の、消えた燭台を調べよう' },
    ],
    skill: { at: 'jq_pri_g2', text: '地下墓地で、手紙と話を比べて、本当のリラに祈ろう（僧侶の出番）' },
    boss: { at: 'jq_pri_bossmon', text: '地下墓地の奥で、がいこつ王と戦おう' },
  },
  {
    id: 'jq_mon', line: 'mon', name: 'カナトコの、ふさがれた坑道', roots: ['monk'], job: '武闘家', town: '鉱山の町カナトコ', lv: 58,
    npc: 'jq_mon_host', who: '鉱夫のおかみさんイワ', where: '鉱山の町カナトコの東の、道具小屋の前',
    paper: '古い坑道がくずれて、夫と息子が中に取り残されました。\n大岩は、つるはしでもびくともしません。\n力自慢の方、どうか助けて。',
    reward: { item: 'jq_mon_belt', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'カナトコの岩わり名人' },
    clues: [
      { k: 'c1', at: 'jq_mon_beam', text: '町の北の、こわれたつっかえ棒を調べよう' },
      { k: 'c2', at: 'jq_mon_moles', text: '町の西の岩場で、地図をかかえた岩もぐらをつかまえよう' },
      { k: 'c3', at: 'jq_mon_wall', text: '古い坑道の中の、くずれた岩を調べよう' },
    ],
    skill: { at: 'jq_mon_miners', text: '大岩を正けんで飛ばして川に落とし、鉱夫たちの所への道を作ろう（武闘家の出番）' },
    boss: { at: 'jq_mon_bossmon', text: '坑道の奥で、岩くい大ゴーレムと戦おう' },
  },
  {
    id: 'jq_per', line: 'per', name: 'ハミルの、キャラバンの人形劇', roots: ['performer'], job: '旅芸人', town: 'オアシスの村ハミル', lv: 58,
    npc: 'jq_per_host', who: '人形劇の座長ポポロ', where: 'オアシスの村ハミルの、北の広場',
    paper: '人形劇の人形たちが、夜のうちに消えてしまいました。\n今夜の舞台を、一緒に作ってくれる芸人さん、ぼしゅう中！',
    reward: { item: 'jq_per_ball', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ハミルの人気者' },
    clues: [
      { k: 'c1', at: 'jq_per_stage', text: '広場の、こわれた人形劇の舞台を調べよう' },
      { k: 'c2', at: 'jq_per_crabs', text: '村の南の砂の道で、人形の糸をたどって道具箱を探そう' },
      { k: 'c3', at: 'jq_per_pile', text: '村の東の、砂のほら穴の奥を調べよう' },
    ],
    skill: { at: 'jq_per_stage', text: '舞台で芸を見せて、お客さんにまぎれた3つの人形を見つけよう（旅芸人の出番）' },
    boss: { at: 'jq_per_bossmon', text: '舞台に出てきた、操り人形と戦おう' },
  },
  {
    id: 'jq_biz', line: 'biz', name: 'ドゥナの、すなかぜ便の大騒ぎ', roots: ['salaryman'], job: '会社員', town: '砂の港ドゥナ', lv: 58,
    npc: 'jq_biz_host', who: 'すなかぜ便の社長カルム', where: '砂の港ドゥナの南の、大通り',
    paper: '荷物の仕分けからくりが止まって、港は大騒ぎ！\nおまつりの荷物が、届けられません。\n仕事の段取りが上手な方、力をかしてください。',
    reward: { item: 'jq_biz_pin', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'すなかぜ便の名社員' },
    clues: [
      { k: 'c1', at: 'jq_biz_machine', text: '倉庫の、止まった仕分けからくりを調べよう' },
      { k: 'c2', at: 'jq_biz_gobs', text: '通りの西の荷物置き場で、歯車を持ったいたずらゴブリンを見つけよう' },
      { k: 'c3', at: 'jq_biz_slips', text: '倉庫の地下で、散らばった伝票を集めよう' },
    ],
    skill: { at: 'jq_biz_machine', text: '急ぎの荷物4つを、受け取る人に届けて、からくりを動かそう（会社員の出番）' },
    boss: { at: 'jq_biz_bossmon', text: '暴走した仕分けからくりを止めよう' },
  },
  // ───────────── 2回目の 6こ（J2。ちがう 時代・地方の 町。open … いらい板に 出る しるし・lv … その 町の ころの めやす〈ボスの いちばん 低い Lv〉）─────────────
  {
    id: 'jq_pol', line: 'pol', name: '王都サファラの、夜の宝石泥棒', roots: ['civil_local'], job: '地方公務員', town: '王都サファラ', lv: 58,
    npc: 'jq_pol_host', who: '見回り番のハッサン', where: '王都サファラの、北の門の近く',
    paper: '王都サファラで、夜な夜な宝物が消えています。\n残っているのは、足跡だけ。\n町を守る仕事の方、足跡をたどってください。',
    reward: { item: 'jq_pol_badge', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: '王都サファラの見回り名人' },
    clues: [
      { k: 'c1', at: 'jq_pol_window', text: '町の西の、宝石屋の割れた窓を調べよう' },
      { k: 'c2', at: 'jq_pol_birds', text: '町の北の門の外の砂漠で、金貨を持った砂ハゲタカを追い払おう' },
      { k: 'c3', at: 'jq_pol_den', text: '古い井戸の下の、地下水路を調べよう' },
    ],
    skill: { at: 'jq_pol_fp0', text: '宝石屋の前の足跡から、泥棒の足跡をたどろう（地方公務員の出番）' },
    boss: { at: 'jq_pol_bossmon', text: '神殿と宮殿の間の細い路地で、大泥棒と戦おう' },
  },
  {
    id: 'jq_kid', line: 'kid', name: 'ホシフル村の、なぞなぞかくれんぼ', roots: ['schoolkid'], job: '小学生', town: 'ホシフル村', lv: 96, open: ['c9_starfall'],
    npc: 'jq_kid_host', who: '村の子どものタケル', where: 'ホシフル村の、守り星の石の近く',
    paper: 'いたずら大ザルに、村の子どもたちの宝物を、隠されちゃった！\nなぞなぞがとけないと、返してくれないんだ。\n子どもの気持ちが分かる人、助けて！',
    reward: { item: 'jq_kid_bag', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ホシフル村のなぞとき名人' },
    clues: [
      { k: 'c1', at: 'jq_kid_board', text: '村の広場の、いたずら書きの黒板を調べよう' },
      { k: 'c2', at: 'jq_kid_crows', text: '村の北の野原で、なぞなぞの紙を持ったカラスを追い払おう' },
      { k: 'c3', at: 'jq_kid_base', text: '村の南の、秘密基地のほら穴の奥を調べよう' },
    ],
    skill: { at: 'jq_kid_host', text: '3つのなぞなぞをといて、村に隠された宝物を探そう（小学生の出番）' },
    boss: { at: 'jq_kid_bossmon', text: '村の広場で、いたずら大ザルと戦おう' },
  },
  {
    id: 'jq_cook', line: 'cook', name: 'ヒカリゴケの里の、光るなべ', roots: ['cook'], job: '料理人', town: 'ヒカリゴケの里', lv: 100, open: ['c9_act2'],
    npc: 'jq_cook_host', who: '料理番のおばあさんコトコ', where: '大地の下の、ヒカリゴケの里の北',
    paper: '里のまつりの「光るなべ」が、作れません。\n大事な材料を、何者かに食べられてしまいました。\n料理の得意な方、力をかしてください。',
    reward: { item: 'jq_cook_ladle', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ヒカリゴケの里の名コック' },
    clues: [
      { k: 'c1', at: 'jq_cook_pot', text: '里の広場の、空っぽの大なべを調べよう' },
      { k: 'c2', at: 'jq_cook_moles', text: '里の東の光るこけの原で、キノコをかかえたモグラを追い払おう' },
      { k: 'c3', at: 'jq_cook_shelf', text: '里の古い食料庫の、食べあらされた棚を調べよう' },
    ],
    skill: { at: 'jq_cook_pot', text: '材料を組み合わせて、光るなべを作ろう（料理人の出番）' },
    boss: { at: 'jq_cook_bossmon', text: 'なべのにおいにつられた、くいしんぼうの大モグラと戦おう' },
  },
  {
    id: 'jq_ball', line: 'ball', name: 'かれ川の村の、川原の野球', roots: ['ballplayer'], job: 'プロ野球選手', town: 'かれ川の村', lv: 133, open: ['c12c_village'],
    npc: 'jq_ball_host', who: '子ども野球の監督ゴン', where: 'かれ川の村の、南の川原',
    paper: '村の子ども野球チームが、魔物のチームに勝負をいどまれました。\n負けたら、川原の球場を取られてしまいます。\n野球の得意な方、助っ人をお願いします！',
    reward: { item: 'jq_ball_band', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'かれ川の村の四番打者' },
    clues: [
      { k: 'c1', at: 'jq_ball_note', text: '村の、監督の古いノートを調べよう' },
      { k: 'c2', at: 'jq_ball_birds', text: '村の外の道で、ボールをうばったハゲタカを追い払おう' },
      { k: 'c3', at: 'jq_ball_watch', text: '川の下の、魔物チームの秘密の練習場をのぞこう' },
    ],
    skill: { at: 'jq_ball_plate', text: '川原の球場で、ピッチャーのくせを見抜いて打とう（プロ野球選手の出番）' },
    boss: { at: 'jq_ball_bossmon', text: '川原の球場で、魔物チームの大ガエルと戦おう' },
  },
  {
    id: 'jq_rail', line: 'rail', name: 'ハーベスタの、実りのトロッコ', roots: ['railman'], job: '鉄道員', town: '実りの国ハーベスタ', lv: 136, open: ['c13a_start'],
    npc: 'jq_rail_host', who: 'トロッコ係のポッポじい', where: 'ハーベスタの、大食料庫の近く',
    paper: '畑から町へ、実りを運ぶトロッコが止まってしまいました。\n線路は穴だらけ、分かれ道の切り替えも、めちゃくちゃ。\n鉄道に詳しい方、助けてください。',
    reward: { item: 'jq_rail_watch', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ハーベスタの名運転士' },
    clues: [
      { k: 'c1', at: 'jq_rail_cart', text: '町の、止まったトロッコを調べよう' },
      { k: 'c2', at: 'jq_rail_rats', text: '町の外の実りの道で、レバーの取っ手をかじるネズミを追い払おう' },
      { k: 'c3', at: 'jq_rail_holes', text: 'トロッコ線の古いトンネルの、穴の開いた線路を調べよう' },
    ],
    skill: { at: 'jq_rail_lever', text: '分かれ道の切り替えを選んで、トロッコを食料庫まで運ぼう（鉄道員の出番）' },
    boss: { at: 'jq_rail_bossmon', text: '線路の下から出てきた、大ネズミと戦おう' },
  },
  {
    id: 'jq_idol', line: 'idol', name: 'ランプールの、光の歌', roots: ['idol'], job: 'アイドル', town: '明かりの国ランプール', lv: 138, open: ['c13b_start'],
    npc: 'jq_idol_host', who: '大ランプの灯り番トモリ', where: 'ランプールの、広場の東',
    paper: '町の大ランプが、光らなくなりました。\n大ランプは「光の歌」で灯る、不思議なランプ。\n歌とおどりの得意な方、ステージに立ってください！',
    reward: { item: 'jq_idol_mic', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ランプールの光のスター' },
    clues: [
      { k: 'c1', at: 'jq_idol_lamp', text: '広場の、消えた大ランプを調べよう' },
      { k: 'c2', at: 'jq_idol_bats', text: '町の外の暗い道で、楽譜を持ったコウモリを追い払おう' },
      { k: 'c3', at: 'jq_idol_trunk', text: '劇場の地下の、衣装部屋の古い箱を調べよう' },
    ],
    skill: { at: 'jq_idol_stage', text: 'ランプの色と音を覚えて、光の歌を歌おう（アイドルの出番）' },
    boss: { at: 'jq_idol_bossmon', text: '光をぬすんだ、影の歌い手と戦おう' },
  },
  // ───────────── 3回目の 4こ（J3。J1・J2 と かぶらない 町。第1部の 港と 温泉・第4部の 港と 風の国）─────────────
  {
    id: 'jq_jester', line: 'jester', name: 'カモメ港の、ジョーカーのいたずら', roots: ['jester'], job: '遊び人', town: 'カモメ港', lv: 58,
    npc: 'jq_jester_host', who: 'カジノのショー係ルーレ', where: 'カモメ港の、カジノの入り口の前',
    paper: 'カジノの古いトランプから、ジョーカーが飛び出しました！\n町の人のものまねをして、いたずらばかり。\n遊びの得意な方、ジョーカーと勝負してください！',
    reward: { item: 'jq_jester_cards', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'カモメ港の人気道化師' },
    clues: [
      { k: 'c1', at: 'jq_jester_box', text: 'カジノの中の、空っぽのトランプの箱を調べよう' },
      { k: 'c2', at: 'jq_jester_gulls', text: '港のさん橋の先で、トランプを持ったカモメの魔物を追い払おう' },
      { k: 'c3', at: 'jq_jester_mirror', text: 'カジノの地下の楽屋の、割れた大鏡を調べよう' },
    ],
    skill: { at: 'jq_jester_stage', text: 'カジノの舞台で、ジョーカーの動きを、鏡のようにまねしよう（遊び人の出番）' },
    boss: { at: 'jq_jester_bossmon', text: 'カジノの舞台で、いたずらジョーカーと戦おう' },
  },
  {
    id: 'jq_gamer', line: 'gamer', name: 'ユノハの、ゲームコーナーの大魔王', roots: ['gamer'], job: 'ゲーマー', town: '温泉の里ユノハ', lv: 58,
    npc: 'jq_gamer_host', who: '宿のゲーム係ピコタ', where: '温泉の里ユノハの、温泉宿の前',
    paper: '温泉宿のゲームコーナーの、からくりゲームがこわれちゃった！\n画面の中から、ゲームの大魔王が出てきそうなんだ。\nゲームの得意な人、クリアしてください！',
    reward: { item: 'jq_gamer_pad', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ユノハのゲーム名人' },
    clues: [
      { k: 'c1', at: 'jq_gamer_book', text: '里の足湯のそばに落ちている、ゲームの攻略本を見つけよう' },
      { k: 'c2', at: 'jq_gamer_bats', text: '里の南の雪の道で、ゲームのボタンを持ったつららコウモリを追い払おう' },
      { k: 'c3', at: 'jq_gamer_pipe', text: '源泉の洞窟の、こわれた湯気の管を調べよう' },
    ],
    skill: { at: 'jq_gamer_machine', text: 'からくりゲームの「光のパネル」を、少ない手数でクリアしよう（ゲーマーの出番）' },
    boss: { at: 'jq_gamer_bossmon', text: 'ゲームの中から出てきた、ピコピコ大魔王と戦おう' },
  },
  {
    id: 'jq_okan', line: 'okan', name: 'しおさいの港の、てんてこまいの大漁まつり', roots: ['okan'], job: 'おかん', town: 'しおさいの港', lv: 130, open: ['c12_act2'],
    npc: 'jq_okan_host', who: '港の食堂のおかみシオネ', where: 'しおさいの港の、真ん中の広場',
    paper: '明日は、しおさいの港の大漁まつり。\nなのに、大イカのすみで、港じゅうが真っ黒！\nみんな、あわてるばかりで、手が回りません。\n段取り上手な、お母さんの力をかしてください！',
    reward: { item: 'jq_okan_apron', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'しおさいの港のみんなのおかん' },
    clues: [
      { k: 'c1', at: 'jq_okan_laundry', text: '港の物干し場の、すみだらけの洗たく物を調べよう' },
      { k: 'c2', at: 'jq_okan_merman', text: '港のさん橋で、大なべを持った渦潮魚人を追い払おう' },
      { k: 'c3', at: 'jq_okan_pen', text: '港の下の洞窟の、こわれたいけすを調べよう' },
    ],
    skill: { at: 'jq_okan_chores', text: '港の当番の黒板で、みんなに仕事を配ろう（おかんの出番）' },
    boss: { at: 'jq_okan_bossmon', text: 'さん橋に上がってきた、すみはきの大イカと戦おう' },
  },
  {
    id: 'jq_kishou', line: 'kishou', name: 'ウィンデルの、風まつりの天気予報', roots: ['kishou'], job: '気象予報士', town: '風車の都ウィンデル', lv: 141, open: ['c13c_start'],
    npc: 'jq_kishou_host', who: '風まつりの係のソヨカ', where: 'ウィンデルの、広場の東',
    paper: '明日は、ウィンデルの風まつり。大きな凧を、空高く上げるおまつりです。\nでも、このごろ天気がめちゃくちゃで、どこで凧を上げればいいか分かりません。\n空を読むのが得意な方、天気を予報してください！',
    reward: { item: 'jq_kishou_vane', goods: [[QV_ITEM.jobSeed, 2]], gold: 5000, medals: 3, title: 'ウィンデルのお天気名人' },
    clues: [
      { k: 'c1', at: 'jq_kishou_chart', text: '都の北西の、風に飛ばされた天気の早見表を見つけよう' },
      { k: 'c2', at: 'jq_kishou_crows', now: (f) => (f('jq_kishou_k1') ? '' : null), text: '都の外の西の山道で、風に乗ってにげるかざみガラスを追いかけよう' },
      { k: 'c3', at: 'jq_kishou_gear', text: '大風車の中の、止まった歯車を調べよう' },
    ],
    skill: { at: 'jq_kishou_hill', text: '雨雲の動きと、かざぐるまの回り方を見て、夕方に大凧を上げる場所を決めよう（気象予報士の出番）' },
    boss: { at: 'jq_kishou_bossmon', text: '広場の空に居座る、嵐雲の大入道と戦おう' },
  },
];
export const JQ_BY_ID = Object.fromEntries(JOB_QUESTS.map((q) => [q.id, q]));
export const JQ_BY_LINE = Object.fromEntries(JOB_QUESTS.map((q) => [q.line, q]));
// お仕事いらい板の 形（sidequests-family.js の boardTake・boardPaper が 読む … start・done）
for (const q of JOB_QUESTS) {
  q.start = jqf(q, 'on');
  q.done = jqf(q, 'done');
  // J2: 第1部の あとの 町は その 町に 行ける ころから（open … そのしるし）
  q.open = q.open || [JQ_OPEN];
  q.jq = true;
}

// ───────────── 段 ─────────────
// 0 … まだ / 1 … 調べる / 2 … 見せ場 / 3 … ボス / 4 … たのんだ 人に 知らせる / 5 … おわった
export function jqStage(f, q) {
  if (f(jqf(q, 'done'))) return 5;
  if (!f(jqf(q, 'on'))) return 0;
  if (!JQ_CLUES.every((k) => f(jqf(q, k)))) return 1;
  if (!f(jqf(q, 'skill'))) return 2;
  if (!f(jqf(q, 'boss'))) return 3;
  return 4;
}
export const jqCluesDone = (f, q) => JQ_CLUES.filter((k) => f(jqf(q, k))).length;

// ───────────── 参加の 条件 ─────────────
// x … だいほんの ctx（partyChars … いっしょに 戦う 人）。その 系統の 人（今 その 系統 か マスター 済み）
export const jqPro = (x, q) => lineMember(x.partyChars ? x.partyChars() : [x.c].filter(Boolean), q.roots);
// いない 時の ことば（「〇〇をマスターした人がいれば…」）
export function jqNeedText(q) {
  const names = jobLineNames(q.roots);
  const list = names.slice(0, 4).join('・') + (names.length > 4 ? ' など' : '');
  return [
    `${q.job}をマスターした人が、パーティーにいれば…。`,
    `（${q.job}の系統の職業…${list}を、マスターした人か、今その職業の人と、一緒に来よう。\n酒場の仲間や、家族の仲間でもいいよ）`,
  ];
}

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function jqSubQuests(c, f) {
  const out = [];
  for (const q of JOB_QUESTS) {
    const st = jqStage(f, q);
    if (st === 0 || st === 5) continue;
    const base = { name: q.name, who: q.npc };
    if (st === 1) {
      const left = q.clues.filter((x) => !f(jqf(q, x.k)));
      const now = left[0];
      out.push({ ...base, find: now.now?.(f) ?? now.at, ready: false, text: `${now.text}（${3 - left.length}/3）`, hint: `${now.text}。${left.length > 1 ? `ほかに、${left.slice(1).map((x) => x.text).join('、')}。` : ''}` });
    } else if (st === 2) {
      out.push({ ...base, find: q.skill.at, ready: false, text: q.skill.text, hint: `${q.skill.text}。${q.job}をマスターした人か、今${q.job}の系統の人が、パーティーにいるとできる。` });
    } else if (st === 3) {
      out.push({ ...base, find: q.boss.at, ready: false, text: q.boss.text, hint: `${q.boss.text}。負けても、何度でもいどめる。` });
    } else {
      out.push({ ...base, ready: true, text: `${q.who}に知らせよう`, hint: `${q.where}にいる、${q.who}に知らせよう。` });
    }
  }
  return out;
}
// おわった クエスト（クエストの 画面。しょうごうも）
export function jqDoneQuests(c) {
  return JOB_QUESTS.filter((q) => c?.flags?.[jqf(q, 'done')]).map((q) => `${q.name}（称号「${q.reward.title}」）`);
}
export function jqTitles(c) {
  return JOB_QUESTS.filter((q) => c?.flags?.[jqf(q, 'done')]).map((q) => q.reward.title);
}
