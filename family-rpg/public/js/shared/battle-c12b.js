// 第4部 第1章 第2幕「大うずの帯」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 7-3・さいごの「実装メモ（第2幕 B班 … 戦いと 品）」
//
// ・中ボス「ヌルリと ニュルリ」（monsters-c12b.js の c12b.kind 'eels'）… うつぼ 2ひき（2体の 敵）
//   1ぴき だけ 先に たおれると、のこった 1ぴきが おこる（与える ダメージ mad.atk ばい・速さ mad.spd ばい）。しくみは これ 1つ
//   前ぶれ: 2ひきの HP の わりあいが warnGap いじょう ちがって、少ない 方が warnLow いか に なると 1回だけ
//   「のこる 方が 目を つり上げた…！」（同じ くらいに へらして、いっしょに たおすと 楽）
// ・幕の ボス「海の魔女ウズーラ」（c12b.kind 'uzura'）… 本体 ＋ 貝の首かざり（2体の 敵。首かざりは ねらえる 部分）
//   1. 声を うばう: 本体が steal.first（その あと steal.every）回 動くと 前ぶれ（ふつうに 動きながら「首かざりを くちびるに あてた…！」）
//      → つぎの 本体の 番に 1人の 声を 首かざりに 入れる（その 人は マホトーン ＝ 呪文が 使えない。呪文を 多く 持つ 人から）。
//      声は いくつでも 入る（1人ずつ ふえる）
//   2. 首かざりを こわすと、入って いた 声が みんな もどる。前ぶれの 間に こわすと、うばえない。
//      こわれた 首かざりは、本体が regrow 回 動くと また つける（その 間は 声を うばえない。経験値は 1回ぶんだけ）
//   3. HP が bigAt（半分）いか で 大きく なる（え と 技の 種類が かわる だけ … UZURA_BIG_ACTIONS）
//   4. 本体の HP が 1 に なると 勝ち（もとの 大きさに しぼむ。首かざりも われて、声は もどる）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート: 声が うばわれて いる 間は、だれでも（完全オートの 人・自動の 仲間も）1体を ねらう 技を 首かざりに むける（c12bPlan）。
//   知って いる 人は 前ぶれの 間も 首かざりを ねらう。うつぼは HP の わりあいが 多い 方から（同じ くらいに へらす）
// ・人数で 合わせる（few・bare・solo・monK）は 第1幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { counted } from './battle-count.js';
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import {
  C12B_NURURI, C12B_NYURURI, C12B_UZURA, C12B_NECK, NURURI_NAME, NYURURI_NAME, UZURA_NAME, NECK_NAME, UZURA_BIG_ACTIONS,
} from './data/monsters-c12b.js';
import { STEAL, GLOW } from './data/abilities-c12b.js';
import { pickPeople } from './battle-c9a.js';
import { peopleOf10 } from './battle-c10a.js';

export { STEAL, GLOW };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const NAME_OF = { nururi: NURURI_NAME, nyururi: NYURURI_NAME };
const rate = (e) => (e?.maxHp > 0 ? Math.max(0, e.hp) / e.maxHp : 0);

// しかけの 数（人数で 合わせた もの）
export function c12bConf(species, b = null) {
  b = counted(b, '12b'); // 4人 そろうまで 仲間は 数えない
  const c = MONSTERS[species]?.c12b || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    mad: { atk: 1.6, spd: 1.35, ...(c.mad || {}) }, warnGap: c.warnGap ?? 0.3, warnLow: c.warnLow ?? 0.65,
    steal: { first: 2, every: 4, ...(c.steal || {}) }, regrow: c.regrow ?? 4, bigAt: c.bigAt ?? 0.5,
  };
}
export const c12bState = (b) => b?.c12b || null;
export const eelsOf = (b) => (b?.c12b?.kind === 'eels' ? b.enemies.filter((e) => e.c12w) : []);
export const eelOf = (b, role) => eelsOf(b).find((e) => e.c12w.role === role) || null;
export const uzuraOf = (b) => (b?.c12b?.kind === 'uzura' ? b.get(b.c12b.body) : null);
export const neckOf = (b) => (b?.c12b?.kind === 'uzura' ? b.get(b.c12b.neck) : null);
// 声を うばわれて いる 人（生きて いて、まだ マホトーンの 人）
export const voicesOf = (b) => (b?.c12b?.kind === 'uzura' ? b.c12b.voices.map((id) => b.get(id)).filter((a) => a?.alive && a.status?.silence) : []);
// 首かざりを ねらう 時か（声が 入って いる・前ぶれ … know）
export const neckWanted = (b, know = false) => {
  const st = b?.c12b;
  if (!st || st.kind !== 'uzura' || st.won || !neckOf(b)?.alive) return false;
  return voicesOf(b).length > 0 || (know && st.warn);
};

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
  hide(e, '_atk12b', e.dmgRate > 0 ? e.dmgRate : 1);
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC12a の あと）─────────────
// かえす 値: スピカを 出すか（うつぼ・ウズーラの 戦いは かならず）
export function setupC12b(b, lines) {
  const eels = b.enemies.filter((e) => MONSTERS[e.species]?.c12b?.kind === 'eels');
  const uz = b.enemies.filter((e) => MONSTERS[e.species]?.c12b?.kind === 'uzura');
  if (!eels.length && !uz.length) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  if (eels.length) setupEels(b, eels, lines);
  else setupUzura(b, uz, lines);
  b.tell = c12bTell(b);
  return true;
}

function setupEels(b, eels, lines) {
  for (const e of eels) {
    const cf = c12bConf(e.species, b);
    scale(e, cf);
    hide(e, '_b12b', b);
    e.c12w = { role: cf.role, mad: false, dead: false };
  }
  b.c12b = { kind: 'eels', won: false, mad: null, warned: false, downs: [], madActs: 0, gapMax: 0, warnAt: null };
  lines.push(
    `${NURURI_NAME}「ヒッヒッヒ…魔女さまの館に、何のご用かな？」`,
    `${NYURURI_NAME}「ここから先へは、通さないよ…ヒッヒッヒ。」`,
    `（2ひきは、いつも一緒。1ぴきだけ先に倒すと、残った方がおこるぞ！）`,
  );
}

function setupUzura(b, parts, lines) {
  const body = parts.find((e) => e.species === C12B_UZURA);
  const neck = parts.find((e) => e.species === C12B_NECK);
  for (const e of parts) {
    scale(e, c12bConf(e.species, b));
    hide(e, '_b12b', b);
  }
  if (neck) neck.c12n = { dead: false };
  const cf = c12bConf(C12B_UZURA, b);
  b.c12b = {
    kind: 'uzura', won: false, body: body?.id || null, neck: neck?.id || null, acts: 0, next: cf.steal.first, warn: false,
    voices: [], steals: 0, warns: 0, fails: 0, breaks: 0, regrow: 0, regrows: 0, big: false, neckHits: 0, mute: 0, bodyHits: 0,
  };
  lines.push(
    `${UZURA_NAME}「おや、まあ。人魚の声を、取り戻しに来たのかい？」`,
    `${UZURA_NAME}「海は、あたしのもの。この声も、ぜーんぶ、あたしのものさ！」`,
    `（胸の${NECK_NAME}に、気をつけろ！）`,
  );
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// うつぼ: 'eels' … いつも 待つ ／ ウズーラ: 'steal' … 声を うばう 前ぶれ・'voice' … 声が 入って いる・'uzura' … いつも 待つ
export function c12bTell(b) {
  const st = b?.c12b;
  if (!st || st.won) return null;
  if (st.kind === 'eels') return eelsOf(b).some((e) => e.alive) ? 'eels' : null;
  if (!uzuraOf(b)?.alive) return null;
  if (st.warn && neckOf(b)?.alive) return 'steal';
  return voicesOf(b).length ? 'voice' : 'uzura';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter の はじめ。味方・敵 どちらも）─────────────
export function c12bAfter(b, c, ev) {
  const st = b.c12b;
  if (!st || st.won || !c || b.pendingEnd || b.over) return;
  if (st.kind === 'eels') return eelsAfter(b, c, ev);
  return uzuraAfter(b, c, ev);
}

// ── うつぼ: 1ぴき たおれた・HP が 大きく ちがう ──
function eelsAfter(b, c, ev) {
  const st = b.c12b;
  const eels = eelsOf(b);
  if (st.mad && b.get(st.mad)?.alive && c.id === st.mad) st.madActs++;
  const fresh = eels.filter((e) => !e.alive && !e.c12w.dead);
  for (const e of fresh) {
    e.c12w.dead = true;
    st.downs.push(e.c12w.role);
  }
  if (fresh.length && !eels.some((e) => e.alive)) {
    st.won = true;
    post(ev).push(`${NURURI_NAME}と${NYURURI_NAME}は、からみあったまま、ぐったりと動かなくなった…！`);
    ev.c12bDown = { kind: 'eels', both: !st.mad };
    return;
  }
  for (const e of fresh) {
    const other = eels.find((x) => x !== e && x.alive);
    if (!other || other.c12w.mad) continue;
    // のこった 方が おこる
    const cf = c12bConf(other.species, b);
    other.c12w.mad = true;
    st.mad = other.id;
    other.dmgRate = (other._atk12b || 1) * cf.mad.atk;
    other.speed = (other.speed || 1) * cf.mad.spd;
    post(ev).push(
      `${other.name}「よくも、${e.name}を…！許さない、許さないぞーっ！」`,
      `${other.name}は、真っ赤になって、おこりだした！（攻撃が、強く、速くなった！）`,
    );
    ev.c12bMad = { id: other.id, from: e.id };
    ev.warn = true;
    ev.upd.push(other);
  }
  // 前ぶれ（1回だけ）: HP の わりあいが 大きく ちがう
  const up = eels.filter((e) => e.alive);
  if (up.length !== 2) return;
  const [lo, hi] = up.slice().sort((x, y) => rate(x) - rate(y));
  const gap = rate(hi) - rate(lo);
  st.gapMax = Math.max(st.gapMax, gap);
  const cf = c12bConf(lo.species, b);
  if (st.warned || gap < cf.warnGap || rate(lo) > cf.warnLow) return;
  st.warned = true;
  st.warnAt = lo.id;
  post(ev).push(
    `${hi.name}が、弱った${lo.name}を見て、ぎろりと目をつり上げた…！`,
    `（${lo.name}だけ先に倒すと、${hi.name}がおこるぞ！2ひきを同じくらいに減らそう）`,
  );
  ev.c12bEelWarn = { id: hi.id, low: lo.id };
  ev.warn = true;
  ev.upd.push(hi, lo);
}

// ── ウズーラ: 首かざりが こわれた・声が もどった・大きく なる ──
function uzuraAfter(b, c, ev) {
  const st = b.c12b;
  const neck = neckOf(b);
  const body = uzuraOf(b);
  // 声が うばわれて いる 人の 番を 数える（はかる 道具の ため）
  if (c.side === 'ally' && st.voices.includes(c.id) && c.status?.silence) st.mute++;
  // 首かざりが こわれた
  if (neck && !neck.alive && !neck.c12n.dead) {
    neck.c12n.dead = true;
    st.breaks++;
    st.regrow = c12bConf(C12B_UZURA, b).regrow;
    const back = releaseVoices(b, ev);
    const stopped = st.warn;
    st.warn = false;
    post(ev).push(`${NECK_NAME}が、パリーンと、われた！`);
    if (back.length) post(ev).push(`${back.map((a) => a.name).join('と')}の声が、もどった！（また、呪文が使える！）`);
    else if (stopped) post(ev).push('（これで、声はうばえない！）');
    post(ev).push(`${UZURA_NAME}「あたしの首飾りが…！ええい、すぐに、新しいのを作ってやる！」`);
    ev.c12bBreak = { id: neck.id, back: back.map((a) => a.id) };
    ev.warn = true;
    if (body) ev.upd.push(body);
  }
  // 声が ほかの やり方で もどった（呪文の ふうじを 治す 道具・技 など）
  for (const id of [...st.voices]) {
    const a = b.get(id);
    if (a?.alive && a.status?.silence) continue;
    st.voices = st.voices.filter((x) => x !== id);
    if (a?.alive) post(ev).push(`（${a.name}の声が、もどった！）`);
  }
  // 大きく なる（HP 半分）
  if (body?.alive && !st.big && body.hp <= body.maxHp * c12bConf(C12B_UZURA, b).bigAt) {
    st.big = true;
    body.actions = UZURA_BIG_ACTIONS.map((a) => ({ ...a }));
    body.recent = [];
    post(ev).push(
      `${UZURA_NAME}「ちょこざいな…！こうなったら、本気を見せてやるよ！」`,
      `${UZURA_NAME}の体が、ぐんぐん、ぐんぐん大きくなっていく…！`,
      `${UZURA_NAME}は、見上げるほど大きくなった！（攻撃の種類が、変わった！）`,
    );
    ev.c12bBig = { id: body.id };
    ev.warn = true;
    ev.upd.push(body);
    if (neck) ev.upd.push(neck);
  }
}
// 入って いた 声を みんな 返す（返した 人の 一覧）
function releaseVoices(b, ev) {
  const st = b.c12b;
  const back = [];
  for (const id of st.voices) {
    const a = b.get(id);
    if (a?.status?.silence) {
      delete a.status.silence;
      if (a.alive) back.push(a);
      ev.upd.push(a);
    }
  }
  st.voices = [];
  return back;
}
function regrowNeck(b, ev) {
  const st = b.c12b;
  const neck = neckOf(b);
  if (!neck) return;
  Object.assign(neck, { alive: true, hp: neck.maxHp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
  neck.c12n.dead = false;
  st.regrows++;
  // 経験値は 1回ぶんだけ
  const i = b.killed.lastIndexOf(neck.species);
  if (i >= 0) b.killed.splice(i, 1);
  ev.lines.push(`${UZURA_NAME}が、海の底の貝殻を拾って、新しい${NECK_NAME}をつけた！`, '（また、声をうばわれるかもしれない！）');
  ev.c12bRegrow = { id: neck.id };
  ev.warn = true;
  ev.upd.push(neck);
}
function uzuraDown(b, body, ev) {
  const st = b.c12b;
  st.won = true;
  st.warn = false;
  body.telegraph = null;
  b.killed.push(body.species);
  const neck = neckOf(b);
  const back = ev ? releaseVoices(b, ev) : [];
  if (neck?.alive) {
    Object.assign(neck, { alive: false, hp: 0, ready: false, queued: false, telegraph: null });
    if (ev) ev.upd.push(neck);
  }
  if (ev) {
    post(ev).push(
      `${UZURA_NAME}「そ、そんな…！あたしが、こんな子たちに…！」`,
      `${UZURA_NAME}の体が、しゅるしゅると、もとの大きさにしぼんでいった…！`,
    );
    if (back.length) post(ev).push(`${back.map((a) => a.name).join('と')}の声が、もどった！`);
    ev.c12bDown = { kind: 'uzura', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c12bTurnStart(b, c, ev, stuck) {
  const st = b.c12b;
  if (!st || c.side === 'ally' || st.won || c.telegraph) return;
  if (st.kind !== 'uzura' || c.id !== st.body) return;
  const cf = c12bConf(C12B_UZURA, b);
  // こわれた 首かざりを また つける
  if (!neckOf(b)?.alive) {
    st.regrow--;
    if (st.regrow <= 0) {
      regrowNeck(b, ev);
      st.acts = 0;
      st.next = cf.steal.every;
    }
    return;
  }
  if (stuck) return;
  // 前ぶれの つぎ: 声を うばう
  if (st.warn) {
    st.warn = false;
    c.telegraph = STEAL;
    return;
  }
  st.acts++;
  if (st.acts < st.next || !stealPick(b)) return;
  st.acts = 0;
  st.next = cf.steal.every;
  st.warn = true;
  st.warns++;
  ev.lines.push(`${UZURA_NAME}が、${NECK_NAME}を、くちびるにあてた…！「さあ、だれの声を、もらおうかねえ…」`, `（声をうばわれる！その前に、${NECK_NAME}をこわそう！）`);
  ev.c12bWarn = { id: c.id };
  ev.warn = true;
  ev.upd.push(c);
  const neck = neckOf(b);
  if (neck) ev.upd.push(neck);
}
// 声を うばう 人（呪文を 多く 持つ 人から。もう うばわれた 人・ゲスト・スピカは のぞく）
export function stealPick(b) {
  const st = b.c12b;
  const list = b.allies.filter((a) => a.alive && a.kind !== 'guest' && !st.voices.includes(a.id) && !a.status?.silence);
  if (!list.length) return null;
  const spells = (a) => (a.abilities || []).filter((id) => ABILITIES[id]?.kind === 'spell').length;
  const top = Math.max(...list.map(spells));
  const pool = list.filter((a) => spells(a) === top);
  return pool[b.rng ? b.rng.int(0, pool.length - 1) : 0];
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c12bEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c12bSteal': steal(b, c, ev); return true;
    case 'c12bGlow': glow(b, c, ev); return true;
    default: return false;
  }
}
function steal(b, c, ev) {
  const st = b.c12b;
  ev.lines.length = 0;
  const neck = neckOf(b);
  if (!st || st.kind !== 'uzura' || !neck?.alive) {
    st && st.fails++;
    ev.lines.push(`${UZURA_NAME}「…あれ？首飾りが、ないじゃないか！」`);
    return;
  }
  const t = stealPick(b);
  if (!t) {
    ev.lines.push(`${UZURA_NAME}は、${NECK_NAME}を、くちびるにあてた。…でも、何も起こらなかった。`);
    return;
  }
  t.status.silence = { turns: 9999 };
  st.voices.push(t.id);
  st.steals++;
  ev.fx = { type: 'ability', anim: 'c12u_steal', actor: c.id, targets: [t.id], side: 'enemy' };
  ev.lines.push(
    `${UZURA_NAME}「その声、あたしがもらったよ！」`,
    `${t.name}の声が、光の玉になって、${NECK_NAME}に吸い込まれた！`,
    `（${t.name}は、呪文が使えない！${NECK_NAME}をこわせば、声がもどる！）`,
  );
  ev.c12bSteal = { id: t.id, by: c.id };
  ev.warn = true;
  ev.upd.push(t, neck);
}
function glow(b, c, ev) {
  ev.lines.length = 0;
  const v = voicesOf(b);
  ev.fx = { type: 'ability', anim: 'c12u_glow', actor: c.id, targets: [c.id], side: 'enemy' };
  if (v.length) ev.lines.push(`${NECK_NAME}の中から、${v.map((a) => a.name).join('と')}の声が、かすかに聞こえる…。`);
  else ev.lines.push(`${NECK_NAME}が、あやしく光っている…。`);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c12bDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c12b;
  if (!st || st.won || st.kind !== 'uzura') return dmg;
  if (t.id === st.neck) {
    st.neckHits++;
    return dmg;
  }
  if (t.id !== st.body) return dmg;
  st.bodyHits++;
  // 本体は HP 1 で 止まる → もとの 大きさに しぼむ（勝ち）
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    uzuraDown(b, t, ev);
  }
  return dmg;
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
//   ウズーラ: 声が 入って いる 間は だれでも 首かざりへ（知って いる 人は 前ぶれの 間も）。ふだんは 知って いる 人は 本体
//   うつぼ: 知って いる 人だけ HP の わりあいが 多い 方へ（おこった 方が いれば そちら）
export function c12bPlan(b, c, decide, bestHit) {
  const st = b.c12b;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know';
  if (st.kind === 'uzura') {
    if (neckWanted(b, know)) {
      st.autoNeck = (st.autoNeck || 0) + 1;
      return aimAt(b, c, base(b, c, decide), neckOf(b), bestHit);
    }
    if (!know) return null;
    return aimAt(b, c, base(b, c, decide), uzuraOf(b), bestHit);
  }
  if (!know) return null;
  const t = knowTarget(b);
  return t ? aimAt(b, c, base(b, c, decide), t, bestHit) : null;
}
// 知って いる 人の ねらい
export function knowTarget(b) {
  const st = b.c12b;
  if (!st || st.won) return null;
  if (st.kind === 'uzura') return neckWanted(b, true) ? neckOf(b) : uzuraOf(b)?.alive ? uzuraOf(b) : null;
  const up = eelsOf(b).filter((e) => e.alive);
  if (!up.length) return null;
  const mad = up.find((e) => e.c12w.mad);
  if (mad) return mad;
  return up.slice().sort((x, y) => rate(y) - rate(x))[0];
}
function base(b, c, decide) {
  b.c9Inner = true;
  try {
    return decide(b, c);
  } finally {
    b.c9Inner = false;
  }
}
const isCare = (a) => a && ['heal', 'revive', 'reviveAll', 'buff', 'buffAll', 'cure'].includes(prim(a).type);
// ねらいを かえる（1体を ねらう 技・戦う は ねらいを t に。全体の 技は そのまま）
function aimAt(b, c, cmd, t, bestHit) {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (!t || isCare(a) || cmd?.type === 'defend' || cmd?.type === 'item') return cmd;
  if (cmd?.type === 'attack') return { type: 'attack', target: t.id };
  if (a && a.target === 'enemy') return { ...cmd, target: t.id };
  if (a && ['enemies', 'group'].includes(a.target)) return cmd;
  return (bestHit && bestHit(b, c, t)) || cmd;
}
// しくみの 用が ある 間（シミュレーターの 知って いる 人は 合体技を しない）… この 幕は ねらいを かえる だけ（合体技も する）
export function c12bBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// うつぼ: c12bKind 'eels'・role12b（'nururi'|'nyururi'）・mad12b（おこった）・eelWarn12b（おこりそう … HP の 多い 方に 1）・eelForm（曲）
// ウズーラ: c12bKind 'uzura'・big12b（大きく なった）・steal12b（声を うばう 前ぶれ）・voices12b（声が 入って いる 人の 数）・
//   neck12b（首飾りが ある）・uDown12b（しぼんだ）・uzuraStage（1 ふつう・2 声が 入って いる・3 大きく なった・4 勝った）・uzuraForm（曲 1・2）
// 首かざり: c12bKind 'neck'・voices12b・voiceNames12b（声が 入って いる 人の 名前。「・」で つなぐ）・steal12b
export function c12bPub(c, b = c?._b12b) {
  const o = {};
  const st = b?.c12b;
  if (!st) return o;
  if (st.kind === 'eels' && c.c12w) {
    o.c12bKind = 'eels';
    o.role12b = c.c12w.role;
    o.mad12b = c.c12w.mad ? 1 : 0;
    const up = eelsOf(b).filter((e) => e.alive);
    const other = up.find((e) => e !== c);
    o.eelWarn12b = c.alive && other && !c.c12w.mad && rate(c) - rate(other) >= c12bConf(c.species, b).warnGap ? 1 : 0;
    // 曲の だん（client/audio-scene.js の FORM_KEYS。1 … ふつう・2 … おこった）
    o.eelForm = c.c12w.mad ? 2 : 1;
    return o;
  }
  if (st.kind !== 'uzura') return o;
  const v = voicesOf(b);
  if (c.id === st.body) {
    o.c12bKind = 'uzura';
    o.big12b = st.big ? 1 : 0;
    o.steal12b = st.warn && !st.won ? 1 : 0;
    o.voices12b = v.length;
    o.neck12b = neckOf(b)?.alive ? 1 : 0;
    o.uDown12b = st.won ? 1 : 0;
    o.uzuraStage = st.won ? 4 : st.big ? 3 : v.length ? 2 : 1;
    // 曲の だん（client/audio-scene.js の FORM_KEYS。1 … ふつう・2 … 大きく なった。首飾りにも つけて、首飾りの HP では かわらない ように）
    o.uzuraForm = st.big ? 2 : 1;
  } else if (c.id === st.neck) {
    o.c12bKind = 'neck';
    o.voices12b = v.length;
    o.voiceNames12b = v.map((a) => a.name).join('・');
    o.steal12b = st.warn && !st.won ? 1 : 0;
    o.uzuraForm = st.big ? 2 : 1;
  }
  return o;
}
void NAME_OF;
