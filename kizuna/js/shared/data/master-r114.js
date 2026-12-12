// 第114回 A2班: 超級職の マスター技（職業Lv10 で 覚える 技）52こ の 型・場面・数・説明（docs/plan-r114-skills-kanji.md の A2）
//   もとの 構想と 技ごとの わけは docs/plan-skill-identity.md の 8.（超級職の マスター技）
//   ・出発点は 今より 2割 強く（K。物さしの 人が 弱点も 耐性も ない 相手に 使った 時、今の 1.2倍）
//   ・型（何で 強く なるか）と 場面（とくいな 場面）の 計算は shared/skill-identity.js
//   ・ref … その 職業の 物さしの 人（Lv126・職業Lv10・系統マスター・第3部 第3章 第4幕 までの 店の いちばん よい 品）の 型の もとの 値
//     （tools/sim-r114.mjs ref で 出した 数。物さしの 人で 型が ちょうど 1.0倍）
//   ・line … 説明の 1行（何で 強く なるか・とくいな 場面。遊ぶ 人の ことばは 10しゅるい まで。skill-identity.js の SCENE_WORDS）
//   ・desc … 新しい 漢字の 決まりで 書いた 説明（line は うしろに つく。masc … 男の子の 美少女戦士の 説明）
//   ここに ある 数は 技の 表（abilities-*.js）に かさねる（abilities.js の さいご）。もとの 数は 表に のこす。setMasterR114(false) で もどせる
export const MASTER_K = 1.2;
// 第117回 S班: 伝説・幻・きずなの 技（data/skills-r117.js）も 同じ しくみで かさねる（setSkillsR117 で 別に もどせる）
import { SKILLS_R117 } from './skills-r117.js?v=a0bfb042960f';
// 第119回 R8: ためた 気で 強く なる ドラゴンボールの 技は、さいごの 1行の 前に 気の 1文（data/ki-r119.js）
import { kiNote } from './ki-r119.js?v=a0bfb042960f';

// 説明の「何で 強く なるか」
export const TYPE_WORDS = {
  power: '攻撃力で強くなる。', spd: '攻撃力と素早さで強くなる。', guard: '攻撃力と守備力で強くなる。', body: '攻撃力と最大HPで強くなる。',
  ki: '今のHPが多いほど強くなる。', grit: 'HPが少ないほど強くなる。', magsword: '攻撃力と魔力で強くなる。', holyfist: '攻撃力と回復魔力で強くなる。',
  mag: '魔力で強くなる。', magspd: '魔力と素早さで強くなる。', holy: '回復魔力で強くなる。', sage: '魔力と回復魔力で強くなる。',
  mp: '残りのMPが多いほど強くなる。', crew: '生きている仲間が多いほど強くなる。', foe: '相手が強いほど強くなる。',
  shield: '守備力で強くなる。', magmax: '魔力で、どこまでも強くなる。',
};
// 説明の「とくいな 場面」（遊ぶ 人の ことば 10しゅるい）
export const SCENE_WORDS = {
  race: '種族に強い。', weakpt: '種族に強い。', weak: '弱った敵に強い。', charge: 'ためて撃つ。', crit: '会心が出やすい。',
  pierce: '固い敵に強い。', dispel: '固い敵に強い。', long: '使うほど強い。', combo: '使うほど強い。', swarm: '群れに強い。',
  big: '大きな敵・とどめに強い。', finish: '大きな敵・とどめに強い。', first: '先手で強い。',
  chain: '仲間の力で強い。', protect: '仲間の力で強い。', buffs: '仲間の力で強い。',
  // 第117回 S班
  // alone（仲間が 少ない）・luck（運）は 10の ことばに 合う 物が ない ので 説明の 本文（add）に 書く
  weakel: '種族に強い。', duel: '大きな敵・とどめに強い。', omen: '先手で強い。', unhurt: '先手で強い。', party: '仲間の力で強い。',
};
export const PLAYER_WORDS = [...new Set(Object.values(SCENE_WORDS))];

// type … 型・scene … 場面（計算の ある 物）・word … 説明の 場面の ことば（scene と ちがう 時）・races … 種族の 場面の 相手
// recoil … 反動（slow 次の 番が おそい／hurt うでが 痛む）・typeWord … ゲージの 技の「何で 強く なるか」
// patch(effect) … 数を かける 前に 形を かえる（ない 時は そのまま）
export const MASTER_R114 = {
  dk_doruora: { type: 'ki', ref: 1.4056, scene: 'pierce', desc: '竜闘気を両手のひらに集めて放つ、竜の騎士最強の技。どんな守りも貫く。' },
  am_medroa: { type: 'mag', scene: 'dispel', desc: '炎と氷を全く同じ力で合わせた、対消滅呪文の完成形。大魔道士だけが使える。敵の強化ごと消し去る。' },
  gh_godfist: { type: 'spd', ref: 0.8909, word: 'crit', desc: '神の拳。素早い拳が、そのまま重い一撃になる。固い敵も打ち砕く。' },
  sm_jigo: { type: 'magspd', ref: 0.9858, scene: 'weak', desc: '地獄の雷で敵全体を打つ。マヒさせることもある。しびれた敵や弱った敵に、よく効く。' },
  ms_hades: { type: 'magsword', ref: 0.8727, scene: 'finish', desc: '冥界の剣で敵全体をなぎ払う。HPが少ない敵ほど、冥界へ送る。' },
  hr_kizunaken: { type: 'magsword', ref: 0.8836, scene: 'chain', desc: 'きずなの紋章の力を剣に込めた必殺の一撃。仲間の攻撃に続けて使うと、もっと強い。' },
  mm_king: { type: 'crew', scene: 'race', races: ['beast'], desc: '魔物の王のような一撃。仲間が多いほど強く、けものの敵はひれ伏す。' },
  sd_meteor: { type: 'sage', ref: 1.1628, scene: 'long', desc: '星空から流星を降らせる最後の歌。歌い続けるほど、星が増える。' },
  swm_zenken: { type: 'power', scene: 'race', races: ['undead', 'material', 'demon'], desc: 'あらゆる剣技を一度に振るう、剣聖の必殺技。敵全体を2回斬る。アンデッド・物質・悪魔の敵に、よく効く。' },
  sg_tenka: { type: 'body', ref: 0.9102, scene: 'swarm', desc: '天下を治める者の一太刀。敵全体に大ダメージ。さらに、敵にランダムで4回、追い打ちをかける。敵が多いほど強い。' },
  sh_topdown: { type: 'body', ref: 0.9678, scene: 'big', desc: '上から一気に振り下ろす、社長の決めた一撃。敵1体に大ダメージ。HPの多い敵ほど強い。' },
  nt_real: { type: 'spd', ref: 1.1461, desc: '世界一の投げと打ち。敵全体に大ダメージを与え、すぐにもう一度動ける。' },
  hs_mirai: { type: 'spd', ref: 0.9225, scene: 'first', desc: '夢に向かって、全力で走り抜ける。敵全体に光の大ダメージ。敵より速いほど強い。' },
  cr_daikaikaku: { type: 'mag', scene: 'dispel', desc: '古いものを全部ひっくり返す、国の大改革。敵全体を大爆発で吹き飛ばす。敵の強化が多いほど強い。' },
  fz_meteor: { type: 'magspd', ref: 1.1782, scene: 'weak', desc: '空から色とりどりのフルーツが降ってくる。敵全体に光の大ダメージ。混乱などで弱った敵に、よく効く。' },
  ar_live: { type: 'crew', scene: 'long', desc: '空が光り、雷鳴と共に最後のライブが始まる。敵全体に雷の大ダメージ。ライブは盛り上がるほど強い。' },
  kq_kaitoku: { type: 'guard', ref: 2.4526, scene: 'pierce', desc: '赤い電車が、ものすごい速さで駅を通過する。敵全体に大ダメージ。さらに、敵にランダムで4回、追い打ちをかける。' },
  sc_kyuukyoku: { type: 'sage', ref: 1.1696, desc: '敵1体に、究極の一皿をお見舞いする。大きな炎のダメージを与え、その香りで仲間全員のHPも回復する。' },
  tk_tatakiage: { type: 'body', ref: 0.9146, scene: 'long', desc: 'アルバイトから社長まで上り詰めた力で、敵全体に重い一撃。コツコツ使うほど強くなる。' },
  m1_yuushou: { type: 'magspd', ref: 1.1855, scene: 'chain', desc: '優勝の輝き！敵全体に光のダメージを与え、仲間全員のHPも回復する。仲間の攻撃に続けると、大うけ。' },
  dz_madante: { type: 'mp', noIdn: true, desc: '残りのMPを全て解き放ち、敵全体に大きなダメージ（使うとMPが0になる。オートでは使わない）。' },
  dt_darkangel: { type: 'mag', scene: 'weak', desc: 'ダ天使の本気。闇の光が敵全体を包み、大きなダメージ。時々、守備力も下がる。弱った敵に、よく効く。' },
  s2_final: { type: 'spd', ref: 1.2035, scene: 'first', desc: 'ありったけの気を込めたかめはめ波で、敵全体に雷の大きなダメージ。雷のような速さで、先に動けると強い。' },
  rn_saiteki: { type: 'sage', ref: 1.174, scene: 'long', desc: '建物の空調を全て最適に動かす。敵全体に冷たい風のダメージを与え、仲間全員のHPも回復する。動かし続けるほど安定する。' },
  go_gear3: { type: 'body', ref: 1.0792, scene: 'recoil', recoil: 'slow', desc: '骨に空気を吹き込んで、腕を大きく膨らませ、敵全体をなぎ払う。さらに、敵にランダムで4回、追い打ちをかける。とても重いが、使ったあと体が小さくなり、次の番が遅くなる。' },
  bk_star: { type: 'grit', scene: 'pierce', desc: '会社のために、全てを捧げた一撃。敵1体にとても大きなダメージ。へとへとなほど力が出る。' },
  eb_rengoku: { type: 'body', ref: 0.9174, scene: 'protect', desc: '炎の呼吸の奥義。全てをかけた炎の一撃で、敵1体にとても大きなダメージ。倒れそうな仲間がいるほど、炎が強く燃える。' },
  bo_meirei: { type: 'spd', ref: 0.9386, scene: 'weak', desc: '組織のボスの命令で、敵全体を闇に沈める。闇のダメージ。毒や混乱などで弱った敵に、とても強い。' },
  meitantei_sig: { type: 'magspd', ref: 1.1024, word: 'weakpt', desc: '見た目は子ども、頭脳は大人。敵全体それぞれの弱点を見抜いて、その属性で攻撃する（弱点がなければ、普通の攻撃）。' },
  dr_bakudan: { type: 'grit', scene: 'recoil', desc: 'あわてて出したのは、とんでもない道具！敵全体に大きな爆発のダメージ。仲間も少しダメージを受ける（HPは1より下がらない）。あわてるほど、すごい道具が出る。' },
  kinniku_kappa_sig: { type: 'power', scene: 'buffs', desc: '頭にニンニクの花が咲き、全身の筋肉が輝く。敵1体にとても大きなダメージ。守りが固い敵にも強い。攻撃力などが上がっている時ほど強い。' },
  kh_shuriken: { type: 'mp', ref: 0.9978, scene: 'recoil', recoil: 'hurt', desc: '風の力をまとった螺旋丸を、手裏剣のように投げる。敵全体に風のダメージ。とても強いが、使ったあと腕が痛む（HPは1より下がらない）。' },
  himura_sig: { type: 'spd', ref: 0.9699, scene: 'pierce', desc: '9つの方向から、同時に打ち込む飛天御剣流の大技。敵1体を9回切る。防ぎようがない。' },
  kaito_kid_sig: { type: 'spd', ref: 1.0797, scene: 'weak', desc: 'トランプを、目にも止まらぬ速さで撃ちまくる。トランプの嵐が、敵にランダムで8回当たる。目くらましなどで弱った敵に強い。' },
  harry_sig: { type: 'holy', ref: 0.7296, scene: 'race', races: ['undead', 'demon'], desc: '「エクスペクト・パトローナム！」銀色の光が、駆け抜ける。敵全体に光の大ダメージ。仲間全員のHPも少し回復する。アンデッドや悪魔を追い払う。' },
  fullmetal_sig: { type: 'magsword', ref: 0.8744, scene: 'race', races: ['ground'], desc: '両手を合わせて、大地から何本もの大きな槍を突き出す。敵全体に2回当たる。守りの固い敵にも効く。地面にいる物質や植物の敵に、とても強い。' },
  sailor_moon_sig: { type: 'holy', ref: 0.854, scene: 'finish', desc: '月のプリンセスの力を解き放つ、月の光の必殺技。敵全体に光の大ダメージ。HPが減った敵を、月の光で浄化する。', masc: '月を背に、ステッキから白い光の波を放つ、月夜の必殺技。敵全体に光の大ダメージ。HPが減った敵に、よく効く。' },
  snow_queen_sig: { type: 'mag', scene: 'weak', desc: '山の上に大きな氷の城を築き上げ、城から大吹雪を巻き起こす。敵全体に氷の大ダメージ。凍りついて動けなくなる敵もいる。動けない敵や弱った敵に、とても強い。' },
  mario_sig: { type: 'spd', ref: 0.9085, word: null, stun: true, desc: 'スターの力で虹色に光りながら、敵の頭の上を次々にジャンプで踏んでいく。敵全体に3回ずつ当たる。目を回して動きが止まる敵もいる（ボスには効きにくい）。' },
  tenkou_tsukai_sig: { type: 'mag', scene: 'weather', desc: '晴れ・雨・雷、空の全てに号令をかける。日差し・大雨・雷が、次々に敵全体を襲う。敵全体に炎と水と雷のダメージ。今の天気に合う属性が、もっと大きくなる。' },
  koan_zero_sig: { type: 'spd', ref: 0.9522, scene: 'first', desc: '国を守る正義の心を、拳に込めた連打。公安ゼロの最強の技。敵全体に3回ずつ当たり、守りの固い敵にも少し効く。先に手を打つほど強い。' },
  hyper_rescue_sig: { type: 'body', ref: 1.2764, scene: 'race', races: ['fireFoe'], desc: '特別な車の大きなノズルから、ものすごい水を放つ、ハイパーレスキューの最強の技。敵全体に水の大ダメージ。炎の敵にとてもよく効き、水しぶきで仲間全員も少し回復する。' },
  top_streamer_sig: { type: 'magspd', ref: 1.1151, scene: 'long', desc: '1000万人が一緒に見ている！ハートとコメントが光になって降り注ぐ、登録者1000万人の最強の技。敵全体に大ダメージ。仲間全員の攻撃力と魔力も上がる。配信を続けるほど、見る人が増える。' },
  esports_king_sig: { type: 'spd', ref: 0.9308, scene: 'combo', desc: '世界大会の決勝で見せた、つながり続けるコンボ。敵全体に4回ずつ攻撃する。続けて使うほど、コンボがつながる。' },
  gold_cardman_sig: { type: 'gauge', typeWord: '楽天ポイントで強くなる。', desc: '金色に輝くカードで、敵全体を切りつける。楽天ポイントが多いほど強い。ポイントバックで、当てた敵のお金の一部がもらえて、ポイントも2たまる。さらに、敵にランダムで4回、追い打ちをかける。' },
  psychicer_sig: { type: 'mag', scene: 'big', desc: 'ありったけの念力で、敵全体を空高く持ち上げて、地面にたたきつける。動きが止まる敵もいる（ボスには効きにくい）。重い（HPの多い）敵ほど強い。' },
  inuyasha_sig: { type: 'foe', desc: '鉄砕牙を構えて、敵の大技を待つ。次の自分の番までに、敵の呪文・ブレス・ためた大技を受けると、風に巻き込んで敵全体へ返す。受けなかった時は、敵全体に風の一振り。剣の時に使える。' },
  yaiba_sig: { type: 'gauge', typeWord: '玉の力で強くなる。', word: 'weakpt', desc: '雷・火・水・氷の玉を、次々にはめかえて、敵1体を4回切る。弱点の玉で切ると、もっと大きなダメージ。' },
  nube_sig: { type: 'holyfist', ref: 1.0526, scene: 'race', races: ['spirit', 'undead', 'demon'], desc: '鬼の手で、悪い力を丸ごとつかんで、天へ送り返す。敵1体に大ダメージ。幽霊・アンデッド・悪魔には、もっと大きい。' },
  ranma_sig: { type: 'foe', word: 'dispel', desc: '渦を巻くように構えて、次の自分の番まで待つ。敵の攻撃を受けると、大きな竜巻で敵全体にやり返す。敵が強くなっているほど、水の姿なら、もっと強い。' },
  yusuke_sig: { type: 'gauge', typeWord: '霊丸の力で強くなる。', word: 'charge', desc: '霊丸を2発使う。2発分の力を、一つにまとめた大きな光の玉。敵1体にとても大きなダメージ。守りが固い敵にも強い。' },
  lina_sig: { type: 'mag', scene: 'race', races: ['dragon'], desc: '先に「唱える」と使える、一番強い呪文。赤い大爆発で、敵全体に特大のダメージ。撃つと、唱えた力は消える。ドラゴンも、またいで通る。' },
};

const round3 = (x) => Math.round(x * 1000) / 1000;
const clone = (x) => JSON.parse(JSON.stringify(x));
const DMG = new Set(['phys', 'magic', 'deduce']);
// 第114回 の マスター技 か 第117回 S班の 技
const entryOf = (id) => MASTER_R114[id] || SKILLS_R117[id];

// 説明の 1行（何で 強く なるか ＋ とくいな 場面）
export function masterLine(id) {
  const m = entryOf(id);
  if (!m) return '';
  const w = m.word === null ? null : m.word || m.scene;
  return `${m.typeWord || TYPE_WORDS[m.type] || ''}${(w && SCENE_WORDS[w]) || ''}`;
}

// 1つの 部分に 数を かけて、型・場面の しるし（idn）を つける
function scalePart(p, id, m, k) {
  const q = { ...p };
  switch (q.type) {
    case 'phys': q.mult = round3((q.mult ?? 1) * k); break;
    case 'magic': case 'deduce': q.base = q.base.map((x) => Math.round(x * k)); break;
    case 'allMp': q.mult = round3((q.mult ?? 3) * k); break;
    case 'bakuryu': q.ret = round3((q.ret ?? 1) * k); q.swing = round3((q.swing ?? 0.8) * k); break;
    case 'r84bHiryu': q.mult = round3((q.mult ?? 1.5) * k); q.swing = round3((q.swing ?? 0.6) * k); break;
    // 第117回 S班
    case 'r86bReiHiryu': q.mult = round3((q.mult ?? 2.4) * k); q.swing = round3((q.swing ?? 0.9) * k); break;
    case 'r86aSig': q.swing = round3((q.swing ?? 1.7) * k); break;
    case 'genki': case 'drainHp': case 'goldThrow': q.mult = round3((q.mult ?? 1) * k); break;
    case 'weatherStrike': q.base = q.base.map((x) => Math.round(x * k)); break;
    default: return q;
  }
  if (DMG.has(q.type) && !m.noIdn && !['gauge', 'foe'].includes(m.type)) {
    // refs … 物理と 呪文の まざった 技（部分ごとに 物さしの 値が ちがう）
    const ref = m.refs ? m.refs[q.type === 'phys' ? 'phys' : 'magic'] : m.ref;
    q.idn = { key: id, type: m.type, ...(ref ? { ref } : {}), ...(m.scene ? { scene: m.scene } : {}), ...(m.races ? { races: [...m.races] } : {}) };
  }
  // 第117回 S班: 闇の魔剣（drainHp）は 物理と 同じ・元気玉（genki）は 種族の 場面だけ
  if (q.type === 'drainHp' && !m.noIdn) q.idn = { key: id, type: m.type, ...(m.ref ? { ref: m.ref } : {}), ...(m.scene ? { scene: m.scene } : {}) };
  if (q.type === 'genki' && m.scene === 'race') q.idn = { key: id, type: 'gauge', scene: 'race', races: [...m.races] };
  // 種族の 場面に した 物は もとの 特効（vsRace・vsElement）を 外す（ボスへは 1.5 まで に そろえる）
  if (m.scene === 'race') { delete q.vsRace; delete q.vsElement; }
  return q;
}
// 新しい 効果（もとの 効果から 作る）
export function masterEffect(id, eff0, k) {
  const m = entryOf(id);
  if (!m || !eff0) return eff0;
  k = k ?? m.k ?? MASTER_K;
  let eff = clone(eff0);
  // ピーチ: ふみつけで 目を回す（動きが 止まる。ボスには 効きにくい）
  if (m.stun && eff.type === 'phys') eff = { type: 'multi', parts: [eff, { type: 'atbSet', sub: 25, chance: 0.3, msg: '{t}は、目を回して動けない！', failMsg: '{t}は、ふみつけをこらえた！' }] };
  if (eff.type === 'multi') eff.parts = eff.parts.map((p) => scalePart(p, id, m, k));
  else eff = scalePart(eff, id, m, k);
  // 反動（はじめの ダメージの 部分に しるし）
  if (m.recoil) {
    const first = eff.type === 'multi' ? eff.parts.find((p) => p.idn) : eff.idn ? eff : null;
    if (first) first.idn.recoil = m.recoil;
  }
  return eff;
}

// もとの 数（setMasterR114(false)・setSkillsR117(false) で もどす）
const ORIG = new Map();
let TABLE = null;
let ON = true;
let ON117 = true;
// 技の 表に かさねる（abilities.js の さいご。1回だけ）
export function applyMasterR114(abilities) {
  TABLE = abilities;
  for (const id of [...Object.keys(MASTER_R114), ...Object.keys(SKILLS_R117)]) {
    const a = abilities[id];
    if (!a) continue;
    if (!ORIG.has(id)) ORIG.set(id, { effect: a.effect, desc: a.desc, masc: a.masc ? { ...a.masc } : null });
  }
  setMasterR114(ON);
  setSkillsR117(ON117);
}
function setOne(id, on) {
  const o = ORIG.get(id);
  const a = TABLE?.[id];
  const m = entryOf(id);
  if (!o || !a || !m) return;
  if (on) {
    const line = masterLine(id);
    a.effect = masterEffect(id, o.effect);
    // 第117回 S班: add … 今の 説明の うしろに 足す 1文（とくいな 場面の くわしい 所・反動）
    a.desc = `${m.desc || o.desc}${m.add || ''}${kiNote(a)}${line}`;
    a.idLine = line;
    if (a.masc && o.masc) a.masc.desc = `${m.masc || o.masc.desc || m.desc || o.desc}${m.add || ''}${line}`;
  } else {
    a.effect = o.effect;
    a.desc = o.desc;
    delete a.idLine;
    if (a.masc && o.masc) a.masc.desc = o.masc.desc;
  }
}
// on … 新しい 技（true）か もとの 技（false）か（第114回の マスター技 52こ）
export function setMasterR114(on) {
  ON = !!on;
  for (const id of Object.keys(MASTER_R114)) setOne(id, ON);
}
// 第117回 S班: 伝説・幻・きずなの 技（data/skills-r117.js）
export function setSkillsR117(on) {
  ON117 = !!on;
  for (const id of Object.keys(SKILLS_R117)) setOne(id, ON117);
}
export const skillsR117On = () => ON117;
export const masterR114On = () => ON;
// もとの 効果（道具で くらべる 時）
export const masterOrig = (id) => ORIG.get(id)?.effect || null;
