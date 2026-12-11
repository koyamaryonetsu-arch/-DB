// 第4部 第1章 第4幕「みなもとの約束」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 9-3・さいごの「実装メモ（第4幕 B班 … 戦いと 品）」
//
// ・中ボス「ポケット団」ふたたび（monsters-c12d.js の c12d.kind 'pocket'）… はじめは ポケットロボ（1体）
//   1. ロボに 乗って いる 間は、中の 3人には 攻撃が とどかない（守りが 高い。的に なるのは ロボ だけ）
//   2. ロボの HP が 1 に なると こわれて（行動の あと）、ムーサ・コージ・ニャンジが 出て くる（しくみは これ 1つ）
//   3. 3人とも たおれない（HP 1 で 目を 回して 下がる。第1幕と 同じ）。3人 そろって 下がると、にげて いく（勝ち）
// ・幕の ボス「水のみ竜 ガブリュウ」（c12d.kind 'gabryu'）… 1体
//   1. 本体が drink.first（その あと drink.every）回 動くと、つぎの 番は 前ぶれ（攻撃 しないで「湖の水に、口を近づけた…！」。
//      口を 近づけて いる 間は ゆっくり … つぎの 番まで drink.wait だけ 長い）
//      → つぎの 本体の 番に 湖の 水を 飲む（HP が drink.heal 回復・与える ダメージが drink.atkUp ずつ ふえる。drink.max 回まで）
//   2. 前ぶれの 間に、味方が 当てた ダメージの 合計が drink.stop × さいだいHP に なると、飲むのを 止められる
//      （その 時に「むせた！」と 出る。つぎの 本体の 番は せきこんで 何も しない）
//   3. HP が 1 に なると 満足して ねむる（たおさない。勝ち）。しくみは これ 1つ
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート: ガブリュウの 前ぶれの 間は、だれでも（完全オートの 人・自動の 仲間も）攻撃を 集める（c12dPlan。守る・強く する 技などを
//   いちばん ダメージの 大きい 技に かえる。HP の へった 仲間が いる 時の 回復・生き返りは そのまま）。
//   ポケット団は、知って いる 人が ロボ → 3人の HP の 少ない 人 から（完全オート・自動の 仲間は ふつうの オート）
// ・人数で 合わせる（few・bare・solo・monK）は 第1幕〜第3幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { MONSTERS } from './data/monsters.js?v=8ca426d403f1';
import { ABILITIES } from './data/abilities.js?v=8ca426d403f1';
import {
  C12D_ROBO, C12D_TRIO, C12D_GABRYU, ROBO_NAME, MUSA_NAME, KOJI_NAME, NYANJI_NAME, POCKET_NAME, GABRYU_NAME,
} from './data/monsters-c12d.js?v=8ca426d403f1';
import { LEAN, DRINK, COUGH } from './data/abilities-c12d.js?v=8ca426d403f1';
import { pickPeople } from './battle-c9a.js?v=8ca426d403f1';
import { peopleOf10 } from './battle-c10a.js?v=8ca426d403f1';
// たがいに よびあうが、つかうのは たたかいの 中だけ（battle-temple.js と おなじ）
import { pub } from './battle.js?v=8ca426d403f1';

export { LEAN, DRINK, COUGH };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const NAME_OF = { musa: MUSA_NAME, koji: KOJI_NAME, nyanji: NYANJI_NAME };

// しかけの 数（人数で 合わせた もの）
export function c12dConf(species, b = null) {
  const c = MONSTERS[species]?.c12d || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    drink: { first: 2, every: 3, wait: 30, stop: 0.07, heal: 0.12, atkUp: 0.12, max: 3, ...(c.drink || {}) },
  };
}
export const c12dState = (b) => b?.c12d || null;
export const roboOf = (b) => (b?.c12d?.kind === 'pocket' ? b.get(b.c12d.robo) : null);
export const trioOf = (b) => (b?.c12d?.kind === 'pocket' ? b.enemies.filter((e) => e.c12dp) : []);
export const trioUp = (b) => trioOf(b).filter((e) => e.alive && !e.c12dp.out);
export const gabryuOf = (b) => (b?.c12d?.kind === 'gabryu' ? b.get(b.c12d.body) : null);
// 前ぶれの 間か（水を 飲もうと して いる）
export const drinkWarn = (b) => !!(b?.c12d?.kind === 'gabryu' && !b.c12d.won && b.c12d.warn && gabryuOf(b)?.alive);
// 前ぶれの 間に 当てた ダメージの わりあい（0〜1。1 で 止まる）
export function stopGauge(b) {
  const st = b?.c12d;
  const body = gabryuOf(b);
  if (!st || st.kind !== 'gabryu' || !body || !st.warn) return 0;
  return Math.min(1, st.warnDmg / stopNeed(b, body));
}
const stopNeed = (b, body) => Math.max(1, Math.round(body.maxHp * c12dConf(body.species, b).drink.stop));

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
  hide(e, '_atk12d', e.dmgRate > 0 ? e.dmgRate : 1);
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC12c の あと）─────────────
// かえす 値: スピカを 出すか（ポケット団・ガブリュウの 戦いは かならず）
export function setupC12d(b, lines) {
  const robo = b.enemies.find((e) => e.species === C12D_ROBO);
  const gab = b.enemies.find((e) => MONSTERS[e.species]?.c12d?.kind === 'gabryu');
  if (!robo && !gab) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  if (robo) setupPocket(b, robo, lines);
  else setupGabryu(b, gab, lines);
  b.tell = c12dTell(b);
  return true;
}

function setupPocket(b, robo, lines) {
  scale(robo, c12dConf(robo.species, b));
  hide(robo, '_b12d', b);
  b.c12d = { kind: 'pocket', won: false, robo: robo.id, broke: false, outs: [], roboHits: 0, trioHits: 0, brokeAt: 0 };
  lines.push(
    `${MUSA_NAME}「ちょっと、ちょっと！また、あんたたちなの！？」`,
    `${KOJI_NAME}「みなもとの王冠は、おれたちが先に、いただくのさ！」`,
    `${NYANJI_NAME}「今日は、ロボで来たニャ！ワイダムのおっさんから、借りたニャ！」`,
    `（${ROBO_NAME}の中の3人には、攻撃が届かない！まずは、ロボをこわそう！）`,
  );
}

function setupGabryu(b, body, lines) {
  const cf = c12dConf(body.species, b);
  scale(body, cf);
  hide(body, '_b12d', b);
  b.c12d = {
    kind: 'gabryu', won: false, body: body.id, acts: 0, next: cf.drink.first, warn: false, warnDmg: 0, cough: false,
    warns: 0, drinks: 0, stops: 0, healed: 0, autoFocus: 0, warnHits: 0,
  };
  lines.push(
    `${GABRYU_NAME}「のどが…かわいた…。水…水が、ほしい…！」`,
    `${GABRYU_NAME}は、大きな目で、こちらをじろりとにらんだ！`,
    `（${GABRYU_NAME}が湖に口を近づけたら、その間に、みんなで攻撃を集めよう！）`,
  );
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// ポケット団: 'robo' … ロボが いる・'pocket' … 3人 ／ ガブリュウ: 'drink' … 水を 飲もうと して いる・'gabryu' … いつも 待つ
export function c12dTell(b) {
  const st = b?.c12d;
  if (!st || st.won) return null;
  if (st.kind === 'pocket') {
    if (roboOf(b)?.alive) return 'robo';
    return trioUp(b).length ? 'pocket' : null;
  }
  if (!gabryuOf(b)?.alive) return null;
  return st.warn ? 'drink' : 'gabryu';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter の はじめ。味方・敵 どちらも）─────────────
export function c12dAfter(b, c, ev) {
  const st = b.c12d;
  if (!st || st.won || !c || b.pendingEnd || b.over) return;
  if (st.kind !== 'pocket') return;
  const robo = roboOf(b);
  if (robo?.alive && robo.c12dBreak) breakRobo(b, robo, ev);
  for (const e of trioOf(b)) if (e.alive && e.c12dp.out) retreat(b, e, ev);
}

// ── ポケット団: ロボが こわれて 3人が 出て くる ──
function breakRobo(b, robo, ev) {
  const st = b.c12d;
  Object.assign(robo, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
  b.queue = b.queue.filter((q) => q.id !== robo.id);
  // ロボは たおした 数に 入れる（経験値・お金・小さな メダル は ロボの 物）
  b.killed.push(robo.species);
  st.broke = true;
  st.brokeAt = b.time || 0;
  const trio = b.addEnemies([...C12D_TRIO]);
  for (const e of trio) {
    const cf = c12dConf(e.species, b);
    scale(e, cf);
    hide(e, '_b12d', b);
    e.c12dp = { role: cf.role, out: false };
    // 出て きて すぐは 少し 待つ（ロボから とび出す 間）
    e.atb = 0;
  }
  ev.joined = (ev.joined || []).concat(trio.map((e) => pub(e)));
  post(ev).push(
    `${ROBO_NAME}から、黒いけむりが、もくもくと上がった…！`,
    `ボカーン！${ROBO_NAME}は、ばらばらにこわれた！`,
    `${MUSA_NAME}「きゃーっ！ロボが、こわれちゃった〜っ！」`,
    `${KOJI_NAME}「こうなったら、自分たちの力で、勝負だ！」`,
    `${NYANJI_NAME}「ニャ、ニャンと〜！出番だニャ！」`,
    `（ロボの中から、${POCKET_NAME}の3人が、飛び出してきた！今なら、攻撃が届く！）`,
  );
  ev.c12dBreak = { id: robo.id, trio: trio.map((e) => e.id) };
  ev.warn = true;
  ev.upd.push(robo, ...trio);
}
// ── ポケット団: HP 1 に なった 人が 下がる ──
function retreat(b, t, ev) {
  const st = b.c12d;
  const role = t.c12dp.role;
  Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
  b.queue = b.queue.filter((q) => q.id !== t.id);
  b.killed.push(t.species);
  st.outs.push(role);
  ev.upd.push(t);
  const left = trioUp(b);
  if (!left.length) return pocketDown(b, ev);
  const say = {
    musa: [`${MUSA_NAME}「きゃーっ！目が、回る〜…！」`, `${MUSA_NAME}は、目を回して、岩のかげに下がった！`],
    koji: [`${KOJI_NAME}「ぐはっ…！今日も、美しく、ない…！」`, `${KOJI_NAME}は、目を回して、岩のかげに下がった！`],
    nyanji: [`${NYANJI_NAME}「ニャ、ニャンと〜…！」`, `${NYANJI_NAME}は、目を回して、岩のかげに下がった！`],
  }[role] || [`${t.name}は、目を回して、下がった！`];
  post(ev).push(...say);
  ev.c12dOut = { id: t.id, role, left: left.length };
  ev.warn = true;
}
function pocketDown(b, ev) {
  const st = b.c12d;
  st.won = true;
  post(ev).push(
    `${MUSA_NAME}「く、くやしい〜っ！王冠は、また今度にしてあげるわ！」`,
    `${KOJI_NAME}「ロボの、借りたお金が〜っ！覚えてろよ〜っ！」`,
    `${NYANJI_NAME}「やっぱり、にげるが勝ちだニャ〜！」`,
    `${POCKET_NAME}は、山の坂道を、ころころと転がって、にげていった…。`,
  );
  ev.c12dDown = { kind: 'pocket' };
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ── ガブリュウ: 満足して ねむる（勝ち）──
function gabryuDown(b, body, ev) {
  const st = b.c12d;
  st.won = true;
  st.warn = false;
  st.cough = false;
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${GABRYU_NAME}「ふう…。たくさん動いたら…なんだか、のどのかわきが、おさまった…」`,
      `${GABRYU_NAME}は、ふあぁ〜っと、大きなあくびをした。`,
      `${GABRYU_NAME}は、湖のほとりで、丸くなって…すやすやと、ねむってしまった…！`,
    );
    ev.c12dDown = { kind: 'gabryu', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c12dTurnStart(b, c, ev, stuck) {
  const st = b.c12d;
  if (!st || c.side === 'ally' || st.won || c.telegraph) return;
  if (st.kind !== 'gabryu' || c.id !== st.body) return;
  // 止められた つぎの 番: せきこむ（何も しない）
  if (st.cough) {
    st.cough = false;
    c.telegraph = COUGH;
    return;
  }
  // 前ぶれの つぎ: 湖の 水を 飲む
  if (st.warn) {
    c.telegraph = DRINK;
    return;
  }
  if (stuck) return;
  // drink.first（その あと drink.every）回 動いたら、この 番は 前ぶれ（湖に 口を 近づける。攻撃 しない）
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c12dConf(c.species, b).drink.every;
    c.telegraph = LEAN;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c12dEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c12dLean': lean(b, c, ev); return true;
    case 'c12dDrink': drink(b, c, ev); return true;
    case 'c12dCough': {
      ev.lines.length = 0;
      ev.fx = { type: 'ability', anim: 'c12g_cough', actor: c.id, targets: [c.id], side: 'enemy' };
      ev.lines.push(`${c.name}は、ゲホッ、ゲホッと、せきこんでいる…。`);
      return true;
    }
    default: return false;
  }
}
function lean(b, c, ev) {
  const st = b.c12d;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c12g_lean', actor: c.id, targets: [c.id], side: 'enemy' };
  if (!st || st.kind !== 'gabryu' || st.won) {
    ev.lines.push(`${c.name}は、湖をじっと見ている。`);
    return;
  }
  st.warn = true;
  st.warnDmg = 0;
  st.warns++;
  ev.lines.push(`${GABRYU_NAME}は、湖の水に、口を近づけた…！`, '（水を飲むつもりだ！その前に、みんなで攻撃を集めて、止めよう！）');
  ev.c12dWarn = { id: c.id };
  ev.warn = true;
  // 口を 近づけて いる 間は ゆっくり（つぎの 番まで 少し 長い）
  ev.atbAfter = -c12dConf(c.species, b).drink.wait;
  ev.upd.push(c);
}
function drink(b, c, ev) {
  const st = b.c12d;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c12g_drink', actor: c.id, targets: [c.id], side: 'enemy' };
  if (!st || st.kind !== 'gabryu' || !st.warn) {
    ev.lines.push(`${c.name}は、のどを、ごろごろと鳴らした。`);
    return;
  }
  const cf = c12dConf(c.species, b);
  st.warn = false;
  st.warnDmg = 0;
  st.drinks++;
  const heal = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.drink.heal));
  c.hp += Math.max(0, heal);
  st.healed += Math.max(0, heal);
  const n = Math.min(st.drinks, cf.drink.max);
  c.dmgRate = (c._atk12d || 1) * (1 + cf.drink.atkUp * n);
  ev.lines.push(
    `${c.name}は、湖の水を、ごくごくと飲んだ！`,
    heal > 0 ? `${c.name}のHPが、${heal}回復した！` : `${c.name}は、元気いっぱいだ！`,
    st.drinks <= cf.drink.max ? `${c.name}の攻撃が、強くなった！` : `${c.name}は、もう、おなかがたぷたぷだ…（攻撃は、これ以上強くならない）`,
  );
  ev.c12dDrink = { id: c.id, heal, n };
  ev.warn = true;
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c12dDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c12d;
  if (!st || st.won) return dmg;
  if (st.kind === 'pocket') {
    if (t.id === st.robo) {
      st.roboHits++;
      // ロボは HP 1 で 止まる → 行動の あと こわれる（c12dAfter）
      if (dmg >= t.hp) {
        dmg = Math.max(0, t.hp - 1);
        t.c12dBreak = true;
      }
      return dmg;
    }
    if (!t.c12dp) return dmg;
    if (t.c12dp.out) return 0;
    st.trioHits++;
    // たおれない（HP 1 → 目を 回して 下がる。下がるのは 行動の あと … c12dAfter）
    if (dmg >= t.hp) {
      dmg = Math.max(0, t.hp - 1);
      t.c12dp.out = true;
    }
    return dmg;
  }
  if (t.id !== st.body) return dmg;
  // 前ぶれの 間に 当てた ダメージ（止める ための 合計）
  if (st.warn) {
    st.warnDmg += dmg;
    st.warnHits++;
    if (st.warnDmg >= stopNeed(b, t)) stopDrink(b, t, ev);
  }
  // HP 1 で 止まる → 満足して ねむる（勝ち）
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    gabryuDown(b, t, ev);
  }
  return dmg;
}
function stopDrink(b, t, ev) {
  const st = b.c12d;
  st.warn = false;
  st.warnDmg = 0;
  st.cough = true;
  st.stops++;
  if (t.telegraph === DRINK) t.telegraph = null;
  if (!ev) return;
  if (!ev.c12dStop) {
    post(ev).push(
      `${GABRYU_NAME}は、びっくりして、水を飲み込みそこねた！`,
      `${GABRYU_NAME}「ゲホッ、ゲホゲホッ！」（飲むのを止めた！）`,
    );
  }
  ev.c12dStop = { id: t.id };
  ev.warn = true;
  ev.upd.push(t);
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
//   ガブリュウ: 前ぶれの 間は だれでも 攻撃を 集める（回復・生き返りは HP の へった 仲間が いる 時だけ そのまま）
//   ポケット団: 知って いる 人は ロボ → 3人の HP の 少ない 人
export function c12dPlan(b, c, decide, bestHit) {
  const st = b.c12d;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know';
  if (st.kind === 'gabryu') {
    if (!drinkWarn(b)) return null;
    const body = gabryuOf(b);
    const cmd = base(b, c, decide);
    const out = focusPlan(b, c, cmd, body, bestHit);
    if (out !== cmd) st.autoFocus++;
    return out;
  }
  if (!know) return null;
  const t = knowTarget(b);
  if (!t) return null;
  return aimAt(b, c, base(b, c, decide), t, bestHit);
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const FOES = new Set(['enemy', 'group', 'enemies']);
// 攻撃の 行動か（戦う・敵に ダメージの 技）
const hurts = (cmd) => cmd?.type === 'attack' || cmd?.type === 'dual' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));
// HP の へった 仲間（いちばん 少ない 人が さいだいHP の 2わり5分 いか）か、たおれた 仲間が いる（止める 方を 先に する）
const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && a.hp / a.maxHp <= CARE_LOW);
// 前ぶれの 間: 攻撃で ない 行動を ダメージの 大きい 技に かえる
function focusPlan(b, c, cmd, body, bestHit) {
  if (!body?.alive || hurts(cmd)) return cmd;
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (a && CARE_NOW.has(prim(a).type) && needCare(b)) return cmd;
  if (cmd?.type === 'item' && needCare(b)) return cmd;
  return (bestHit && bestHit(b, c, body)) || { type: 'attack', target: body.id };
}
// 知って いる 人の ねらい
export function knowTarget(b) {
  const st = b.c12d;
  if (!st || st.won) return null;
  if (st.kind === 'gabryu') return gabryuOf(b)?.alive ? gabryuOf(b) : null;
  const robo = roboOf(b);
  if (robo?.alive) return robo;
  const up = trioUp(b);
  return up.length ? up.slice().sort((x, y) => x.hp - y.hp)[0] : null;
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
export function c12dBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// ポケットロボ: c12dKind 'robo'・broke12d（こわれた）
// 出て きた 3人: c12dKind 'pocket'・role12d（'musa'|'koji'|'nyanji'）・out12d（下がった）
// ガブリュウ: c12dKind 'gabryu'・warn12d（水を 飲もうと して いる）・gauge12d（止める までの 0〜1）・drinks12d（飲んだ 数）・
//   cough12d（せきこむ 番）・sleep12d（ねむった）・drinkStage（曲の だん。0 まだ・1 1回・2 2回 より 上 … F班の addFormKey0）
export function c12dPub(c, b = c?._b12d) {
  const o = {};
  const st = b?.c12d;
  if (!st) return o;
  if (st.kind === 'pocket') {
    if (c.id === st.robo) {
      o.c12dKind = 'robo';
      o.broke12d = st.broke ? 1 : 0;
    } else if (c.c12dp) {
      o.c12dKind = 'pocket';
      o.role12d = c.c12dp.role;
      o.out12d = c.c12dp.out || !c.alive ? 1 : 0;
    }
    return o;
  }
  if (c.id !== st.body) return o;
  o.c12dKind = 'gabryu';
  o.warn12d = st.warn && !st.won ? 1 : 0;
  o.gauge12d = o.warn12d ? Math.round(stopGauge(b) * 100) / 100 : 0;
  o.drinks12d = st.drinks;
  o.cough12d = st.cough ? 1 : 0;
  o.sleep12d = st.won ? 1 : 0;
  // 曲の だん（F班の client/audio-scene.js の addFormKey0('drinkStage')）: 0 まだ 飲んで いない・1 1回・2 2回 より 上
  o.drinkStage = Math.min(2, st.drinks);
  return o;
}
void C12D_GABRYU;
void NAME_OF;
