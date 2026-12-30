// 第85回 A班: スレイヤーズの 系統（大きな呪文）の 戦いの しかけ（data/jobs-r85a.js・data/abilities-r85a.js。docs/plan-r85-jobs-a.md）
// どれも 戦いの 中だけ（戦いの 人〈combatant〉に つける。キャラ・セーブ・引っこしコードには 何も 足さない）
//
// ■ 大きな呪文（effect.r85aBig: ドラグ・スレイブ・ラグナ・ブレード・ギガ・スレイブ など）は いつでも うてる
//   （第195回: 家族の ねがい「唱えるは不要。いちいち1回使うのが手間」で、先に となえる 手間と、覚える 技「唱える」「混沌の唱え」・早口を なくした。威力と MP は 前の まま）
// ■ 次の 呪文を 強く する（c.r85aChant = { left }。type 'r85aChant' は とうか交換〈data/jobs-r98-touka.js〉・全員に かける 'r86bChantAll' は 混沌の大軍師〈battle-r86b.js〉）
//   ・自分で えらんで 使う 技。使わなくても 大きな呪文は うてる
//   ・次に うった 呪文（magic）に のって 消える: ふつうの 呪文は CHANT_BOOST 倍・大きな呪文は BIG_BOOST 倍
//     （ギガ・スレイブの なかまは 倍が のっても 1体の 上限・ボスの 上限を こえない）
//   ・つづく 長さ: 使った あと、自分が CHANT_LEFT 回 行動する まで（3回めの 行動の おわりに 消える）。
//     呪文で ない 行動（攻撃・特技・道具・身を 守る・食べる）では 消えない。呪文を うつまで、または 3回 動くまで つづく
//   ・消える とき: たおれた（damage で HP が 0）・ねむり・マヒ・混乱・呪文ふうじ・水のろう・地われ の まま 自分の 番が 来た
// ■ 敵の がわ（職業の試練の まぼろし・鏡の うつし身）が うつ 大きな呪文の 力は ENEMY_BIG 倍（むずかしく しない）
// ■ ギガ・スレイブ（effect.r85aGiga）: のこりの MP を 全部 使う（はらった MP ＋ のこり）。1体ごとの ダメージ ＝ 使った MP × GIGA_PER × 魔力の 倍、
//   上限 GIGA_CAP・ボスは 最大HP の GIGA_BOSS（MP 999 の キャラでも ボスを 1発で たおせない）。属性 なし。うった あと MP は 0（定食で 回復と 組に なる）
// ■ ラグナ・ブレード（effect.r85aPierce）: 敵の「ききにくい」（属性が 1 より 小さい）と 身を 守るを むしする。
//   効かない 属性（0）と、ボスの しかけ（かまえ・前ぶれ・形態・水の衣 など damage の 中の しかけ）は そのまま
//   （呪文には もともと 守備力が きかないので、「守りを 無視」は 呪文の 守り〈ききにくい・身を 守る〉を むしする 形に した）
// ■ フレア・アロー（effect.r85aHits）: ばらばらの 敵に その 回数
// ■ とう賊たいじ（effect.r85aGold）: 当てた 敵の お金の その 倍が、たおさなくても 手に 入る（今 ある hooks.gainGold。楽天カードの ポイントバックと おなじ しくみ）
// ■ 定食（大もり定食・特もり定食）は 今 ある heal ＋ mpHeal の multi（データだけ）
// battle.js から よぶ: r85aMagic（'magic' の はじめ）・r85aEffect（switch）・r85aTurnStart（行動の はじめ・身を 守る）・
//   r85aAfter（行動の あと・身を 守る）・r85aDamage（damage）・r85aPub（pub）
// ai.js から よぶ: bigIdle（ざこには 使わない）・r85aPlan（オートの 動き）
// サーバーでも ブラウザでも 使う（canvas・DOM なし）
import { ABILITIES } from './data/abilities.js';
import { mpCost, weaponOk } from './stats.js';

export const R85A_LINE = ['tabi_madoshi', 'lina', 'doramata'];
// 次の 呪文を 強く する 力が つづく 行動の 回数・ふつうの 呪文の 倍・大きな呪文の 倍
export const CHANT_LEFT = 3;
export const CHANT_BOOST = 1.5;
export const BIG_BOOST = 1.2;
// ギガ・スレイブ（使った MP 1 あたり・1体の 上限・ボスは その 最大HP の GIGA_BOSS まで ＝ MP 999 でも ボスを 1発で たおせない）
export const GIGA_PER = 4;
export const GIGA_CAP = 4000;
export const GIGA_BOSS = 0.3;
// 敵の がわ（まぼろし）が 大きな呪文を うつ ときの 力
export const ENEMY_BIG = 0.5;
// 力を ためた 時の 文（とうか交換・みんなで声を合わせる）
export const CHANT_LINE = '（次の呪文が強くなる：普通の呪文は1.5倍、大きな呪文は1.2倍）';

export const isBig = (a) => !!a?.effect?.r85aBig;
const st = (c) => c?.status || {};
// 次の 呪文を 強く する 力を ためて いるか（呪文が うてる じょうたい）
export function chanting(c) {
  if (!c?.r85aChant || c.alive === false) return false;
  const s = st(c);
  return !s.sleep && !s.paralyze && !s.silence && !s.prison && !s.rift;
}
// 合体技の 強さに 数える 時の 大きな呪文の 倍（battle-dual.js の memberPower。R85A_DUAL.mult を かえて ためせる）。
//   そのまま（1）でも ほかの 伝説と ならぶ ので 1
export const R85A_DUAL = { mult: 1 };
export const bigDualMult = (a) => (isBig(a) ? R85A_DUAL.mult : 1);
// ───────────── 呪文（battle.js の applyAbility の 'magic' の はじめ）。へんじ: ここで おわったら true ─────────────
export function r85aMagic(b, c, a, cmd, ev, powMult, targets) {
  const eff = a.effect || {};
  const special = eff.r85aBig || eff.r85aGiga || eff.r85aHits || eff.r85aGold || eff.r85aPierce;
  const ch = c.r85aChant;
  if (!special && !ch) return false;
  const { r85aBig, r85aGiga, r85aHits, r85aGold, r85aPierce, ...rest } = eff;
  let pow = powMult;
  if (r85aBig && c.side === 'enemy') pow *= ENEMY_BIG;
  if (ch) {
    delete c.r85aChant;
    ev.r85aChantEnd = c.id;
    ev.upd.push(c);
    pow *= r85aBig ? BIG_BOOST : CHANT_BOOST;
    ev.lines.push('ためておいた力がのって、呪文が強くなった！');
  }
  const ab = { ...a, effect: rest };
  if (r85aGiga) giga(b, c, ab, ev, pow, targets);
  else if (r85aHits) {
    for (let i = 0; i < r85aHits; i++) {
      const pool = b.sideOf(c, false).filter((x) => x.alive);
      if (!pool.length) break;
      b.magicHit(c, b.rng.pick(pool), rest, ev, pow);
    }
    b.afterDamage(c, ev, rest.element);
  } else if (r85aPierce) {
    for (const t of targets) pierceHit(b, c, t, rest, ev, pow);
    b.afterDamage(c, ev, rest.element);
  } else b.applyAbility(c, ab, cmd, ev, pow, targets);
  if (r85aGold) takeGold(b, c, targets, r85aGold, ev);
  if (r85aBig) ev.r85aBig = { by: c.id, anim: a.anim };
  return true;
}

// ラグナ・ブレード: ききにくい 属性と 身を 守るを むしする（効かない〈0〉は そのまま）
function pierceHit(b, c, t, eff, ev, pow) {
  if (!t?.alive) return 0;
  const el = eff.element;
  const r = el ? t.resist?.[el] ?? 1 : 1;
  const view = Object.assign(Object.create(Object.getPrototypeOf(t)), t, { resist: { ...(t.resist || {}), ...(el && r > 0 && r < 1 ? { [el]: 1 } : {}) }, defending: false });
  const res = b.calcMagic(c, view, eff, pow);
  if (res.resisted || res.dmg === 0) {
    ev.lines.push(t.side === 'enemy' ? `しかし${t.name}には効かなかった！` : `${t.name}はダメージを受けない！`);
    (ev.results = ev.results || []).push({ id: t.id, miss: true, element: el });
    return 0;
  }
  if (r > 0 && r < 1) ev.lines.push(`闇のやいばが、${t.name}の守りを切りさいた！`);
  b.damage(c, t, res.dmg, ev, { element: el });
  return res.dmg;
}

// ギガ・スレイブ: のこりの MP を 全部 使う（はらった MP ＋ のこり）
function giga(b, c, a, ev, pow, targets) {
  const paid = c.side === 'ally' && c.penChar && ev.ability ? mpCost(c.penChar, ev.ability) : a.mp || 0;
  const used = Math.max(0, (c.mp || 0) + paid);
  c.mp = 0;
  ev.upd.push(c);
  ev.lines.push(`${c.name}は、残りのMPを全部解き放った！（MP${used}）`);
  const base = used * GIGA_PER;
  for (const t of targets) {
    if (!t.alive) continue;
    const res = b.calcMagic(c, t, { ...a.effect, base: [base, base] }, pow);
    const d = Math.min(gigaCap(t, pow), res.dmg);
    if (d <= 0) {
      ev.lines.push(`しかし${t.name}には効かなかった！`);
      (ev.results = ev.results || []).push({ id: t.id, miss: true });
      continue;
    }
    b.damage(c, t, d, ev, {});
  }
  b.afterDamage(c, ev, null);
  ev.r85aGiga = { by: c.id, used };
}

// ギガ・スレイブの 1体の 上限（ボスは 最大HP の GIGA_BOSS まで）
export function gigaCap(t, pow = 1) {
  const cap = Math.round(GIGA_CAP * Math.min(1, pow));
  return t?.boss ? Math.min(cap, Math.max(1, Math.round((t.maxHp || 0) * GIGA_BOSS))) : cap;
}

// とう賊たいじ: 当てた 敵の お金を 少し いただく（分身・にげた 敵は のぞく）
function takeGold(b, c, targets, mult, ev) {
  if (c.side !== 'ally' || !b.hooks?.gainGold) return 0;
  let g = 0;
  for (const t of targets) if (t.side === 'enemy' && t.species && !t.clone && !t.fled) g += b.hooks.gainGold(c, t.species, mult) || 0;
  if (g > 0) ev.lines.push(`敵の持っていたお金を、${g}ゴールドいただいた！`);
  return g;
}

// ───────────── 技の こうか（battle.js の applyAbility の switch） ─────────────
export const R85A_TYPES = ['r85aChant'];
export function r85aEffect(b, c, a, eff, ev) {
  if (eff.type !== 'r85aChant') return false;
  c.r85aChant = { left: CHANT_LEFT };
  ev.r85aChant = c.id;
  ev.upd.push(c);
  ev.lines.push(CHANT_LINE);
  return true;
}

// ───────────── 行動の はじめ・あと（battle.js の executeNext・身を 守る） ─────────────
export function r85aTurnStart(b, c, ev) {
  const ch = c.r85aChant;
  if (!ch) return;
  const s = st(c);
  if (!c.alive || c.hp <= 0 || s.sleep || s.paralyze || s.confuse || s.silence || s.prison || s.rift) {
    delete c.r85aChant;
    ev.r85aChantEnd = c.id;
    ev.upd.push(c);
    if (c.alive) ev.lines.push(`${c.name}のためていた力が、消えてしまった…`);
    return;
  }
  ch.left--;
  ev.upd.push(c);
}
// 行動の おわり: 3回 動いたら 消える（ためた 行動 そのものは かぞえない ＝ r85aTurnStart で へらした 時だけ）
export function r85aAfter(b, c, ev) {
  const ch = c.r85aChant;
  if (!ch || ch.left > 0) return;
  delete c.r85aChant;
  ev.r85aChantEnd = c.id;
  ev.upd.push(c);
  if (c.alive) ev.lines.push(`${c.name}のためた力が、消えてしまった…`);
}

// ───────────── ダメージ（battle.js の damage）: たおれると 消える ─────────────
export function r85aDamage(b, c, t, dmg, info, ev) {
  if (t?.r85aChant && dmg > 0 && dmg >= t.hp) {
    delete t.r85aChant;
    ev.r85aChantEnd = t.id;
    ev.upd.push(t);
  }
  return dmg;
}

// クライアントに 見せる（pub）。画面は 前の 中みに かさねるので、仲間には いつも r85aChant を のせる（なし は 0）
export function r85aPub(c) {
  if (c.side !== 'ally') return {};
  return { r85aChant: c.r85aChant ? Math.max(1, c.r85aChant.left) : 0 };
}

// ───────────── オート（ai.js の decideAlly。この 系統の 技だけを 見る） ─────────────
// オートが その 技を えらぶ わりあい（tools/sim-r85a.mjs で 合わせた。R85A_AI=big:0.6 などで ためせる）
//   big … ボスや 強い 敵に 大きな呪文を うつ ／ threat … ボスで ない 時に「強い 敵」と みる こわさ（ai.js の fightWeight の threat。HP が 多い だけの 敵〈かかし など〉は ちがう）
//   gigaMp … ギガ・スレイブを うつ MP の わりあい（ボスの いない、敵が 多い 強い 戦い） ／ lowMp・lowHp … 定食を 食べる MP・HP の わりあい
//   mealCap … 1回の 戦いで オートが 食べる 回数の 上限
export const R85A_AI = { big: 0.85, meal: 0.6, gigaMp: 0.8, threat: 0.13, lowMp: 0.3, lowHp: 0.3, mealCap: 30 };
const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);
const isMeal = (a) => {
  const ps = partsOf(a?.effect);
  return ps.some((p) => p.type === 'heal') && ps.some((p) => p.type === 'mpHeal');
};
// 大きな呪文を うつ 相手か（ボス・こわい 敵）。HP が 多い だけの 敵・ざこには ふつうの 呪文
export function bigFight(b, foes, fw) {
  return !!(b?.boss || foes.some((f) => f.boss) || (fw?.hard && (fw.threat ?? 0) >= R85A_AI.threat));
}
// ai.js の chooseAttack: ざこには 大きな呪文を えらばない（MP を 大事に する）
export const bigIdle = (b, a, foes, fw) => isBig(a) && !bigFight(b, foes, fw);
// ギガ・スレイブの みつもり（t … いちばん 大きい 敵）
function gigaEst(b, c, t, id) {
  const used = c.mp;
  const res = b.calcMagic(c, t, { ...ABILITIES[id].effect, base: [used * GIGA_PER, used * GIGA_PER] }, 1, true);
  return Math.min(gigaCap(t), res.dmg);
}
// mine … 使える 技 [{ id, a }]（MP・武器・呪文ふうじ・「使わない 技」は もう 見て ある）、fw … ai.js の fightWeight
export function r85aPlan(b, c, foes, mine, allies, fw) {
  if (!foes.length || c.side !== 'ally') return null;
  const bigIds = (c.abilities || []).filter((id) => isBig(ABILITIES[id]) && !c.autoOff?.includes(id));
  // 定食は noAuto（ふつうの 回復には 入れない）なので、ここで 自分の 技から さがす（作戦で「使わない」に した 物は のぞく）
  const meal = (c.abilities || []).filter((id) => isMeal(ABILITIES[id]) && !c.autoOff?.includes(id) && weaponOk(ABILITIES[id], c.weaponCat) && mpCost(c.penChar, id) <= c.mp).map((id) => ({ id, a: ABILITIES[id] }));
  if (!bigIds.length && !meal.length) return null;
  const boss = foes.find((f) => f.boss);
  const hard = bigFight(b, foes, fw);
  // 1) MP が 少ない（大きな呪文が うてない）・HP が 少ない: 定食
  //    （HP が 少ない 時は 自分の 大もり定食。みんなの MP が 少ない 時だけ 特もり定食）
  const need = bigIds.length ? Math.min(...bigIds.map((id) => mpCost(c.penChar, id))) : Infinity;
  const lowMp = c.maxMp > 0 && c.mp < need && c.mp / c.maxMp < R85A_AI.lowMp;
  const lowHp = c.maxHp > 0 && c.hp / c.maxHp < R85A_AI.lowHp;
  const self = meal.find(({ a }) => a.target === 'self');
  const all = meal.find(({ a }) => a.target === 'allies');
  //    （1回の 戦いで mealCap 回まで。オートが 食べて ばかりに ならない ように。c.r85aMeals は 戦いの 人だけ）
  //    （力を ためて いて 大きな呪文が うてる 時は、先に うつ）
  const ok = mine.filter(({ a }) => isBig(a)).map(({ id }) => id);
  if ((lowMp || (lowHp && self && !(chanting(c) && ok.length))) && meal.length && (c.r85aMeals || 0) < R85A_AI.mealCap && b.rng.chance(R85A_AI.meal)) {
    const thirsty = allies.filter((x) => x.maxMp > 0 && x.mp / x.maxMp < R85A_AI.lowMp).length >= 2;
    const pick = lowMp && all && (thirsty || !self) ? all : self || all;
    if (pick) {
      c.r85aMeals = (c.r85aMeals || 0) + 1;
      return { type: 'ability', id: pick.id };
    }
  }
  // 2) ボスや 強い 敵: 大きな呪文を すぐ うつ（前ぶれが 見えて いる 時は、今の きまり〈身を 守る〉に まかせる）。ざこには ふつうの 呪文
  if (!ok.length || !hard || foes.some((f) => f.telegraph)) return null;
  // （力を ためて いる 時は かならず。のせた 力を むだに しない）
  if (!chanting(c) && !b.rng.chance(R85A_AI.big)) return null;
  const giga = ok.find((id) => ABILITIES[id].effect.r85aGiga);
  const single = ok.find((id) => ABILITIES[id].target === 'enemy');
  const wide = ok.find((id) => ABILITIES[id].target !== 'enemy' && !ABILITIES[id].effect.r85aGiga);
  const t = boss || foes.slice().sort((x, y) => y.hp - x.hp)[0];
  // ギガ・スレイブ: ボスに とどめが させる 時・ボスの いない 戦いで 敵が 多くて MP が たっぷり ある 時（MP を 全部 使うので、ボスの はじめに うつと あとが 続かない。ふだんは ドラグ・スレイブか ラグナ・ブレード）
  if (giga && ((boss && gigaEst(b, c, t, giga) >= boss.hp) || (!boss && foes.length >= 2 && c.maxMp > 0 && c.mp >= c.maxMp * R85A_AI.gigaMp))) return { type: 'ability', id: giga };
  if (single && (foes.length === 1 || !wide)) return { type: 'ability', id: single, target: t.id };
  if (wide) return { type: 'ability', id: wide, target: t.id };
  return null;
}
