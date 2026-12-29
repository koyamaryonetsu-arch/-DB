// 第80回 E班: ボスに 負けた 時の ヒント（docs/plan-r80-hints.md。ネタバレ注意: しかけの 答えが 書いて ある）
//   BOSS_HINTS[きまった 戦いの id] = [1回目, 2回目, 3回目より あと]
//     1回目 … ぼんやり（何を 見れば いいか）／2回目 … もう 少し（いつ 何を するか）／3回目 … はっきり（やる ことを そのまま）
//     1つ 40文字 くらいまで・子ども向け・しかけの 話だけ（ボスの 名前・正体・先の 場面は 書かない）
//   BOSS_RETRY[戦いの id] = その ボスの 台本が 始まる マスの 台本の id（maps の triggers の script）。
//     「もう一度いどむ」で その マスの 手前（ボスと 反対の がわ）へ 行く（world/boss-hints.js の retrySpot）。ない 戦いは「あとにする」だけ
//   BOSS_HINT_WHO[戦いの id] = ヒントを 言う 人（ない ときは その 戦いの ゲスト・いなければ トキネ）
//
// ほかの ファイルの 表を まぜる: mergeBossHints(ヒントの 表, { retry, who })
//   例（第8章 第4幕。B班の data/boss-hints-c8r.js）:
//     import { mergeBossHints } from './boss-hints.js';
//     export const C8R_BOSS_HINTS = { c8_gatekeeper: ['…', '…', '…'] };
//     mergeBossHints(C8R_BOSS_HINTS, { retry: { c8_gatekeeper: '台本の id' } });
//   その ファイルは 自分の 戦いの ファイル（encounters-c8r.js など）から import する。ない 時は 何も まざらない（この ファイルは 読まない）

export const BOSS_HINTS = {
  // ───── 第1章（第135回 F4班: はじめての ボス。前は 第6章からの「しかけの ある ボス」だけで、はじめて 負けた 子に 何も 出なかった）─────
  //   しかけは ないので、準備の こと（MPを のこす・宿屋・店の 装備・仲間）を 言う。言う 人は 目を 覚ます 所の 神父様（トキネは まだ 出て こない）
  treant: [
    '森で戦うと、MPが減ってしまうね。宿屋で休んで、MPを残して行こう。',
    '町の店の武器やよろいを装備しよう。買ったら、装備するのも忘れずに。',
    '宿屋で休む・店の装備・酒場の仲間。レベル5くらいで、三つそろえて行こう！',
  ],
  // ───── 第6章 ─────
  sand_clock: [
    '体の中の砂が、へっていくのを見てみよう。',
    '砂が落ちきる前に、凍らせる技が効くみたい。',
    '氷の技を当てると砂がもどる。前触れの時に氷を当てれば、大技も止まる！',
  ],
  geardon: [
    '時を覚えると、つけたキズが、もとにもどってしまうみたい。',
    '時を覚えている間に、胸の大歯車をねらおう。',
    '覚えている間に雷の技を2回当てよう！歯車をかかげたら身を守る！',
  ],
  star_eater: [
    '星をねらっている時に、何かできることがありそう。',
    '星をねらっている間に、まぶしい技を当てよう。',
    '星をねらったら光の技を当てる！星を食べさせなければ、強くならない！',
  ],
  pendula: [
    'ふりこのゆれる場所で、戦いのはやさが変わるよ。',
    'じっと見られた人は、身を守るとよさそう。',
    '見られた人と、大ふりこの前は身を守る。右の間は合体技をしない！',
  ],
  carillon: [
    'かねのしるしが、へっていくのを見てみよう。',
    'かねが鳴ると、強くした力が消えてしまうよ。',
    'しるし2つから合体技はやめて、1つで身を守る！鳴ったら強くしよう！',
  ],
  zenmai: [
    '周りの歯車と、文字ばんの針を見てみよう。',
    '針が12時になると大技！歯車をこわすと、針がもどるよ。',
    '炎の歯車は氷・水は雷・影は光でこわす。針が10時なら急いで！',
  ],
  // ───── 第7章 ─────
  c7_gate: [
    'かたほうだけたおしても、よびもどされてしまうみたい。',
    '2ひきのHPを、そろえてへらしていこう。',
    'HPの多いほうをねらう！うずが近い時は合体技をやめて、身を守る！',
  ],
  c7_temple: [
    'うばわれた声が、どこへ行ったか見てみよう。',
    '声の入った貝をこわすと、声がもどるよ。',
    '声が貝に入ったら、すぐ貝をこわす！こわせない大合唱は身を守る！',
  ],
  c7_reef: [
    'しおの満ち引きで、船の様子が変わるよ。',
    'ほうげきの前に身を守ると、ずっと楽になる。',
    'しるしが1つなら身を守る。のり上げた間に、合体技や大技をうとう！',
  ],
  c7_light: [
    '板の上に行かされた人を、ほうっておくと危ない。',
    '板の上の人は「手を伸ばす」で助けられるよ。',
    '板の人は回復より先に手を伸ばす！号令の前は合体技をしない！',
  ],
  c7_witch: [
    '前にある、茨のかべを見てみよう。',
    'かべがあると、ダメージが少ししか通らないよ。',
    'かべを先に炎でこわそう！呪いや、いきの前は身を守る！',
  ],
  c7_shadow: [
    'ねらわれた人の、窓を見てみよう。',
    'ねらわれた人が身を守ると、何かが起きるよ。',
    'ねらわれたら、回復より先に身を守る！ブーメランを跳ね返せる！',
  ],
  // ───── 第8章 第1〜3幕 ─────
  c8_vizier_pet: [
    '耳をすましている時は、何かを覚えているみたい。',
    '聞き耳の間に呪文を当てると、まねされてしまうよ。',
    '聞き耳の間は呪文をやめて、ぶきで攻撃！まねの大技の前は身を守る！',
  ],
  c8_jafar: [
    '姿が変わるたびに、ねらう所が変わるよ。',
    'へびがとぐろをまいたら、手を止めよう。ランプはこわせるよ。',
    'とぐろの間は攻撃しないで身を守る！ランプが出たら先にこわす！',
  ],
  c8_painpanic: [
    '2ひきの頭の上の、おばけのしるしを見てみよう。',
    'しるしが少なくなったら、大技が近いよ。合体技はがまんしよう。',
    'しるし1つで身を守り、合体技はしない！相談の間は強い一撃で邪魔！',
  ],
  c8_hades: [
    '弱点でない技が、しかけを止めるかも。',
    '契約書は炎で燃える。噴火の前は、頭を冷やそう。',
    '契約の間は炎を当てる！赤くなったら、噴火の前に氷を当てる！',
  ],
  c8_kamek: [
    '子分の足元に出る、ピンクのわを見てみよう。',
    '魔法陣の上の子分は、大きくなる前に倒そう。',
    '魔法陣の子分を、一番強い一撃ですぐたおす！合体技はそのあと！',
  ],
  c8_bowser: [
    '大きくなった時に出てくる物を、見てみよう。',
    '橋のオノは、呪文では動かない。ぶきで当てよう。',
    'オノが出たら、ぶきで3回たたく！大技の前触れでは身を守る！',
  ],
};

// もう一度いどむ 行き先（その ボスの 台本が 始まる マスの 台本の id）
//   マスの ない ボス（話しかけて 始まる 人・魔物。第135回 F4班: はじめての ボス）は、その 人の すぐ 前へ（world/boss-hints.js の retryTrigger）
export const BOSS_RETRY = {
  treant: 'treant',
  sand_clock: 'c6_altar_event', geardon: 'c6_gear_event', star_eater: 'c6_bird_event', pendula: 'c6_pendula_event',
  carillon: 'c6_carillon_event', zenmai: 'c6_zenmai_event',
  c7_gate: 'c7_gate_event', c7_temple: 'c7_boss_event', c7_reef: 'c7s_reef_event', c7_light: 'c7s_boss_event',
  c7_witch: 'c7i_witch_event', c7_shadow: 'c7i_boss_event',
  c8_vizier_pet: 'c8a_pet_event', c8_jafar: 'c8a_boss_event', c8_painpanic: 'c8b_imps_event', c8_hades: 'c8b_boss_event',
  c8_kamek: 'c8c_kamek_event', c8_bowser: 'c8c_boss_event',
};

// ヒントを 言う 人（ない 戦いは ゲスト・いなければ トキネ）
export const BOSS_HINT_WHO = { treant: '神父様' };
// ヒントの 1文だけ、回ごとに べつの 人が 言う 時（はじめの ひとこと・あとにする・ボスの 前は BOSS_HINT_WHO の 人の まま）: [戦いの id] = [1回目, 2回目, 3回目]
export const BOSS_HINT_SAY = {};

export const HINT_SPEAKER = 'トキネ';

// 第101回 R1班: 第3部の ボスに 負けた 時、ヒントの あとに 足す ひとこと（あてはまる 時だけ 1行。world/boss-hints.js の partyNote）
//   few … 味方（ゲストを のぞく）が 3人 いかで、自動の 仲間（酒場・家族の 仲間・魔物）が いない
//   basic(名前) … 自動の 仲間に、Lv95 いじょうなのに はじめの 職業（基本職）の ままの 人が いる
//   第3部の 戦い … きまった 戦いの id が c9〜c19 で 始まる（c9a_trio・c10c_colonel・c11a_… など）
export const PART3_BATTLE = /^c(9|1\d)[a-z]*_/;
export const BASIC_JOB_LV = 95;
export const PARTY_NOTE = {
  few: 'もっと仲間をさそって、4人でいどむと、戦いやすいぞ。',
  basic: (names) => `${names.join('と')}は、まだ初めの職業のままだ。神殿で転職させて、装備も見直そう。`,
  // 第101回 R3班: 戦いの 中で だれも 生き返らせなかった（生き返った 回数 0・たおれた 人 2人 いじょう。battle-c9a.js の c9Life）
  revive: '倒れた仲間は、ザオリクや道具で、すぐに生き返らせよう。',
};
// いちどに 出す ひとことは 2つまで（few か basic ＋ revive）
export const PARTY_NOTE_MAX = 2;

// ボスごとの きまり（ない ボスは 上の まま。例: data/boss-hints-c16bc.js の モフ大王）
//   BOSS_NOTE[戦いの id] = { noRevive(battle) … true なら revive を 足さない, solo: { from: 何回目から, text } … 1人だけ（ゲストを のぞく）で 負けた 時の ひとこと }
export const BOSS_NOTE = {};

// ほかの ファイルの 表を まぜる（同じ id は あとの 物）
export function mergeBossHints(hints = {}, { retry = {}, who = {}, say = {} } = {}) {
  for (const [id, list] of Object.entries(hints || {})) {
    if (Array.isArray(list) && list.length) BOSS_HINTS[id] = list.slice(0, 3).map(String);
  }
  Object.assign(BOSS_RETRY, retry || {});
  Object.assign(BOSS_HINT_WHO, who || {});
  Object.assign(BOSS_HINT_SAY, say || {});
}

// n 回 負けた 時の ヒント（1から。3回より あとは 3つ目）
export function bossHintAt(id, n) {
  const list = BOSS_HINTS[id];
  if (!list?.length || !(n >= 1)) return '';
  return list[Math.min(n, list.length) - 1];
}

// 冒険のしおり用: 今までに 出た ヒント（[{ id, n, hints: [文…] }]。ボスの 名前は 出さない。勝つと 消える）
export function bossHintsSeen(c) {
  const out = [];
  const loss = c?.bossLoss && typeof c.bossLoss === 'object' ? c.bossLoss : {};
  for (const [id, raw] of Object.entries(loss)) {
    const n = Math.min(3, Math.floor(Number(raw) || 0));
    if (!(n >= 1) || !BOSS_HINTS[id]?.length) continue;
    out.push({ id, n, hints: BOSS_HINTS[id].slice(0, n) });
  }
  return out;
}
