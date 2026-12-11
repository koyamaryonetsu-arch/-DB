// 第4部 第1章 第3幕「水をためる国」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 8-3・さいごの「実装メモ（第3幕 B班 … 戦いと 品）」
//
// ・中ボス「バブルボーイ」（monsters-c12c.js の c12c.kind 'bubble'）… あわの ロボ（1体）
//   1. 本体が trap.first（その あと trap.every）回 動くと 前ぶれ（ふつうに 動きながら「大きく 息を すいこんだ…！」）
//      → つぎの 本体の 番に、あわで 1人を つつむ（回復の 技を いちばん 多く 持つ 人から。ゲスト・スピカは のぞく。動ける 人が 2人 いじょう いる 時だけ）
//   2. つつまれた 人は 動けない（battle.js の status.prison … 水のろうと 同じ しくみ。ことばだけ battle-temple.js の prisonTurn で かえる）。
//      あわは 敵の がわに 出る（ねらえる 部分 c12c_bubble_ball。1つずつ。2回めからは 同じ あわを また ふくらませる）
//   3. ほかの 人が あわを こわすと 出られる。だれも こわさない 時は、つつまれた 人の 番が hold 回 くると 自分で はじける
//   4. 本体の HP が 1 に なると 勝ち（プシューッと 止まる。あわも われる）。しくみは これ 1つ
// ・幕の ボス「ドクター・ワイダムと ワイダムマシン」（c12c.kind 'waidam'）… ワイダムが 乗った 機械（1体）
//   1. ボディの 色が HP の 区切り（at）で かわる: 赤 → 青 → 黄（monsters-c12c.js の WAIDAM_COLORS）。
//      かわる 時（さいしょの 赤も）に「ボディが、赤く光った！（水に弱そうだ）」と 出る
//   2. 色ごとに 本体の 属性の 効きぐあい（resist）と 技（WAIDAM_ACTIONS）を かえる。弱点を つくと 大きく へる（しくみは これ 1つ）。
//      第115回の 弱点の しるし（倒した ことの ある 種族の 時だけ）とは べつに、色の 文と え の 下の しるしで わかる
//   3. 1回の 攻撃で 色を 2つ とばさない（赤の 間は 黄の 区切りの 少し 上で 止まる）
//   4. HP が 1 に なると マシンが こわれて、ワイダムは カプセルで にげる（勝ち。たおれない）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート: あわが ある 間は、だれでも（完全オートの 人・自動の 仲間も）1体を ねらう 技を あわに むける（c12cPlan）。
//   ワイダムマシンは 1体 なので ねらいは かえない。知って いる 人（色の 文を 読んだ 人）は、攻撃する 時に 弱点の 属性の 技が あれば それを 使う。
//   完全オート・自動の 仲間は ふつうの オートの まま（弱点の 技は ダメージの みつもりで えらばれる 時だけ）
// ・人数で 合わせる（few・bare・solo・monK）は 第1幕・第2幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { MONSTERS } from './data/monsters.js?v=4c2bd1337371';
import { ABILITIES } from './data/abilities.js?v=4c2bd1337371';
import {
  C12C_BUBBLEBOY, C12C_BALL, C12C_WAIDAM, BUBBLE_NAME, BALL_NAME, WAIDAM_NAME, MACHINE_NAME, WAIDAM_COLORS, WAIDAM_ACTIONS,
} from './data/monsters-c12c.js?v=4c2bd1337371';
import { TRAP, FLOAT } from './data/abilities-c12c.js?v=4c2bd1337371';
import { pickPeople } from './battle-c9a.js?v=4c2bd1337371';
import { peopleOf10 } from './battle-c10a.js?v=4c2bd1337371';
import { canUse } from './ai.js?v=4c2bd1337371';
// たがいに よびあうが、つかうのは たたかいの 中だけ（battle-temple.js と おなじ）
import { pub } from './battle.js?v=4c2bd1337371';

export { TRAP, FLOAT };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const ELEMENTS = ['fire', 'ice', 'water', 'wind', 'blast', 'bolt', 'light', 'dark'];

// しかけの 数（人数で 合わせた もの）
export function c12cConf(species, b = null) {
  const c = MONSTERS[species]?.c12c || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    trap: { first: 2, every: 3, ...(c.trap || {}) }, hold: c.hold ?? 3, ballHp: c.ballHp ?? 900,
    at: c.at || [2 / 3, 1 / 3],
  };
}
export const c12cState = (b) => b?.c12c || null;
export const bubbleOf = (b) => (b?.c12c?.kind === 'bubble' ? b.get(b.c12c.body) : null);
export const ballOf = (b) => (b?.c12c?.kind === 'bubble' && b.c12c.ball ? b.get(b.c12c.ball) : null);
export const waidamOf = (b) => (b?.c12c?.kind === 'waidam' ? b.get(b.c12c.body) : null);
// あわの 中の 人（生きて いて、まだ つつまれて いる 人）
export function heldOf(b) {
  const p = ballOf(b);
  if (!p?.alive) return null;
  const who = b.get(p.holds);
  return who?.alive && who.status?.prison?.bubble ? who : null;
}
// あわを ねらう 時か（あわが あって、中に 人が いる）
export const ballWanted = (b) => {
  const st = b?.c12c;
  return !!(st && st.kind === 'bubble' && !st.won && heldOf(b));
};
// 今の 色（WAIDAM_COLORS の 1つ）
export const colorOf = (b) => (b?.c12c?.kind === 'waidam' ? WAIDAM_COLORS[b.c12c.color] : null);

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC12b の あと）─────────────
// かえす 値: スピカを 出すか（バブルボーイ・ワイダムの 戦いは かならず）
export function setupC12c(b, lines) {
  const bub = b.enemies.find((e) => MONSTERS[e.species]?.c12c?.kind === 'bubble');
  const wd = b.enemies.find((e) => MONSTERS[e.species]?.c12c?.kind === 'waidam');
  if (!bub && !wd) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  if (bub) setupBubble(b, bub, lines);
  else setupWaidam(b, wd, lines);
  b.tell = c12cTell(b);
  return true;
}

function setupBubble(b, body, lines) {
  const cf = c12cConf(body.species, b);
  scale(body, cf);
  hide(body, '_b12c', b);
  b.c12c = {
    kind: 'bubble', won: false, body: body.id, ball: null, acts: 0, next: cf.trap.first, warn: false,
    warns: 0, traps: 0, fails: 0, pops: 0, selfPops: 0, ballHits: 0, heldTurns: 0, autoBall: 0,
  };
  lines.push(
    `${BUBBLE_NAME}「ピピピ…シンニュウシャ、ハッケン！バブバブ～！」`,
    `${BUBBLE_NAME}「ワイダムさまのダムは、ボクが守るのだ！」`,
    `（大きく息を吸い込んだら、あわに気をつけろ！）`,
  );
}

function setupWaidam(b, body, lines) {
  const cf = c12cConf(body.species, b);
  scale(body, cf);
  hide(body, '_b12c', b);
  b.c12c = { kind: 'waidam', won: false, body: body.id, color: 0, changes: 0, weakHits: 0, hits: 0, weakDmg: 0, dmg: 0 };
  lines.push(
    `${WAIDAM_NAME}「よく来たな！わしこそ、天才科学者、ドクター・ワイダムじゃ！」`,
    `${WAIDAM_NAME}「わしのダムは、水を1てきものがさん！ゆけっ、${MACHINE_NAME}！」`,
  );
  setColor(b, body, 0);
  lines.push(...colorLines(0));
}
// 色の 文（色が かわった 時・さいしょ）
function colorLines(i) {
  const col = WAIDAM_COLORS[i];
  return [`${MACHINE_NAME}のボディが、${col.glow}光った！（${col.hint}）`];
}
// 色を かえる（本体の resist・actions。ほかの 効きぐあい〈じょうたい〉は そのまま）
function setColor(b, body, i) {
  const col = WAIDAM_COLORS[i];
  const base = MONSTERS[body.species]?.resist || {};
  const r = { ...(body.resist || {}) };
  for (const el of ELEMENTS) r[el] = base[el] ?? 1;
  Object.assign(r, col.res);
  body.resist = r;
  body.actions = WAIDAM_ACTIONS[col.key].map((a) => ({ ...a }));
  body.recent = [];
  b.c12c.color = i;
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// バブルボーイ: 'trap' … あわの 前ぶれ・'held' … あわに 人が いる・'bubble' … いつも 待つ ／ ワイダム: 'waidam' … いつも 待つ
export function c12cTell(b) {
  const st = b?.c12c;
  if (!st || st.won) return null;
  if (st.kind === 'waidam') return waidamOf(b)?.alive ? 'waidam' : null;
  if (!bubbleOf(b)?.alive) return null;
  if (st.warn) return 'trap';
  return heldOf(b) ? 'held' : 'bubble';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter の はじめ。味方・敵 どちらも）─────────────
export function c12cAfter(b, c, ev) {
  const st = b.c12c;
  if (!st || st.won || !c || b.pendingEnd || b.over) return;
  if (st.kind === 'bubble') return bubbleAfter(b, c, ev);
  return waidamAfter(b, c, ev);
}

// ── バブルボーイ: あわが われた ──
function bubbleAfter(b, c, ev) {
  const st = b.c12c;
  const p = ballOf(b);
  // つつまれて いる 人の 番を 数える（はかる 道具の ため）
  if (c.side === 'ally' && c.status?.prison?.bubble) st.heldTurns++;
  if (!p || p.alive || p.c12cDone) return;
  p.c12cDone = true;
  // 経験値・お金・図鑑には 入れない（たおした ことに しない）
  const i = b.killed.lastIndexOf(p.species);
  if (i >= 0) b.killed.splice(i, 1);
  const who = b.get(p.holds);
  const byHit = !!who?.status?.prison?.bubble;
  if (who?.status?.bubble) {
    delete who.status.bubble;
    ev.upd.push(who);
  }
  if (byHit) {
    delete who.status.prison;
    st.pops++;
    // 「あわを倒した！」の かわりに
    const k = ev.lines.lastIndexOf(`${p.name}を倒した！`);
    if (k >= 0) ev.lines[k] = `${BALL_NAME}が、パチーンとわれた！`;
    if (who.alive) post(ev).push(`${who.name}は、${BALL_NAME}から出られた！`);
    ev.upd.push(who);
  } else if (c.id === p.holds) st.selfPops++;
  st.acts = 0;
  st.next = c12cConf(C12C_BUBBLEBOY, b).trap.every;
  ev.c12cPop = { id: p.id, who: who?.id || null, byHit };
  ev.upd.push(p);
}

// ── ワイダム: 色が かわる ──
function waidamAfter(b, c, ev) {
  const st = b.c12c;
  const body = waidamOf(b);
  if (!body?.alive) return;
  const cf = c12cConf(body.species, b);
  const r = body.hp / body.maxHp;
  const want = r <= cf.at[1] ? 2 : r <= cf.at[0] ? 1 : 0;
  if (want <= st.color) return;
  setColor(b, body, want);
  st.changes++;
  post(ev).push(
    want === 1 ? `${WAIDAM_NAME}「むむっ…やるのう！ならば、モードチェンジじゃ！」` : `${WAIDAM_NAME}「ぐぬぬ…！最後のモードじゃ！これで、どうじゃ！」`,
    `${MACHINE_NAME}が、ガシャン、ガシャンと形を変えた！`,
    ...colorLines(want),
  );
  ev.c12cColor = { id: body.id, color: want, key: WAIDAM_COLORS[want].key };
  ev.warn = true;
  ev.upd.push(body);
}

function bubbleDown(b, body, ev) {
  const st = b.c12c;
  st.won = true;
  st.warn = false;
  body.telegraph = null;
  b.killed.push(body.species);
  const p = ballOf(b);
  const who = heldOf(b);
  if (p?.alive) {
    Object.assign(p, { alive: false, hp: 0, ready: false, queued: false, telegraph: null });
    p.c12cDone = true;
    b.queue = b.queue.filter((q) => q.id !== p.id);
    if (ev) ev.upd.push(p);
  }
  if (who) {
    delete who.status.prison;
    delete who.status.bubble;
    if (ev) ev.upd.push(who);
  }
  if (ev) {
    post(ev).push(
      `${BUBBLE_NAME}「バ、バブ…バブ……。」`,
      `${BUBBLE_NAME}は、頭からプシューッとあわをふいて、動かなくなった…！`,
    );
    if (who) post(ev).push(`${BALL_NAME}がわれて、${who.name}も出られた！`);
    ev.c12cDown = { kind: 'bubble', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
function waidamDown(b, body, ev) {
  const st = b.c12c;
  st.won = true;
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${MACHINE_NAME}から、黒いけむりがもくもくと上がった…！`,
      `ドッカーン！${MACHINE_NAME}は、ばらばらにこわれた！`,
      `${WAIDAM_NAME}「お、おのれ～！こうなったら、にげるが勝ちじゃ！覚えておれよ～！」`,
      `${WAIDAM_NAME}は、小さなカプセルに乗って、空のかなたへ飛んでいった…！`,
    );
    ev.c12cDown = { kind: 'waidam', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c12cTurnStart(b, c, ev, stuck) {
  const st = b.c12c;
  if (!st || c.side === 'ally' || st.won || c.telegraph) return;
  if (st.kind !== 'bubble' || c.id !== st.body || stuck) return;
  // 前ぶれの つぎ: あわで つつむ
  if (st.warn) {
    st.warn = false;
    c.telegraph = TRAP;
    return;
  }
  st.acts++;
  // あわに 人が いる 間は つぎの あわを 作らない（われた あと trap.every 回 動くと また）
  if (st.acts < st.next || heldOf(b) || !trapPick(b)) return;
  st.warn = true;
  st.warns++;
  ev.lines.push(`${BUBBLE_NAME}が、ほっぺをぷうっとふくらませて、大きく息を吸い込んだ…！`, '（大きなあわが来る！包まれたら、ほかの仲間が、あわをこわそう！）');
  ev.c12cWarn = { id: c.id };
  ev.warn = true;
  ev.upd.push(c);
}
// つつむ 人（回復の 技を いちばん 多く 持つ 人から。ゲスト・スピカは のぞく。つつんだ あとも 動ける 人が 1人 いじょう のこる 時だけ）
const CARE = new Set(['heal', 'revive', 'reviveAll']);
export function trapPick(b) {
  const free = b.allies.filter((a) => a.alive && !a.status?.prison && !a.status?.rift);
  if (free.length < 2) return null;
  const list = free.filter((a) => a.kind !== 'guest');
  if (!list.length) return null;
  const cares = (a) => (a.abilities || []).filter((id) => CARE.has(prim(ABILITIES[id]).type)).length;
  const top = Math.max(...list.map(cares));
  const pool = list.filter((a) => cares(a) === top);
  return pool[b.rng ? b.rng.int(0, pool.length - 1) : 0];
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c12cEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c12cTrap': trap(b, c, ev); return true;
    case 'c12cFloat': float(b, c, ev); return true;
    default: return false;
  }
}
function trap(b, c, ev) {
  const st = b.c12c;
  ev.lines.length = 0;
  const t = st?.kind === 'bubble' && !heldOf(b) ? trapPick(b) : null;
  if (!t) {
    if (st) st.fails++;
    ev.lines.push(`${BUBBLE_NAME}は、大きなあわを吹き出した！…でも、あわは、ぱちんとはじけて消えた。`);
    return;
  }
  const cf = c12cConf(C12C_BUBBLEBOY, b);
  let p = ballOf(b);
  const fresh = !p;
  if (fresh) {
    [p] = b.addEnemies([C12C_BALL]);
    hide(p, '_b12c', b);
    st.ball = p.id;
  }
  const hp = Math.max(1, Math.round(cf.ballHp * cf.hp));
  Object.assign(p, { alive: true, hp, maxHp: hp, status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
  p.c12cDone = false;
  p.holds = t.id;
  // あわの 中に 見える 人（がめん。battle-temple.js の templePub が inside を 出す）
  p.inside = { name: t.name, look: t.look, job: t.job, eq: t.eq, mon: t.mon };
  t.status.prison = { turns: cf.hold, by: p.id, bubble: true };
  // がめんの しるし（client/ui/info.js の statusNames が「水のろう」の かわりに「あわ」と 出す）
  t.status.bubble = { turns: 9999 };
  // つつまれた 人は、ならんで いた 行動も できない
  b.queue = b.queue.filter((q) => q.id !== t.id || q.cmd?.type === 'dual');
  if (t.ready || t.queued) {
    t.ready = false;
    t.queued = false;
    t.atb = 0;
  }
  st.traps++;
  if (fresh) ev.joined = (ev.joined || []).concat(pub(p));
  ev.fx = { type: 'ability', anim: 'c12q_trap', actor: c.id, targets: [t.id], side: 'enemy' };
  ev.lines.push(
    `${BUBBLE_NAME}「バブバブ～！つかまえたっ！」`,
    `大きなあわが、${t.name}を、すっぽりと包み込んだ！`,
    `（${t.name}は動けない！ほかの仲間が、${BALL_NAME}を攻撃すれば、出られる！）`,
  );
  ev.c12cTrap = { id: t.id, ball: p.id };
  ev.warn = true;
  ev.upd.push(t, p);
}
function float(b, c, ev) {
  ev.lines.length = 0;
  const who = heldOf(b);
  ev.fx = { type: 'ability', anim: 'c12q_float', actor: c.id, targets: [c.id], side: 'enemy' };
  ev.lines.push(who ? `${BALL_NAME}の中で、${who.name}が、じたばたしている…。` : `${BALL_NAME}が、ふわふわういている…。`);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c12cDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c12c;
  if (!st || st.won) return dmg;
  if (st.kind === 'bubble') {
    if (t.id === st.ball) {
      st.ballHits++;
      return dmg;
    }
    if (t.id !== st.body) return dmg;
    // 本体は HP 1 で 止まる → プシューッと 止まる（勝ち）
    if (dmg >= t.hp) {
      dmg = Math.max(0, t.hp - 1);
      bubbleDown(b, t, ev);
    }
    return dmg;
  }
  if (t.id !== st.body) return dmg;
  st.hits++;
  const col = WAIDAM_COLORS[st.color];
  if (info?.element && info.element === col.weak) {
    st.weakHits++;
    st.weakDmg += dmg;
  }
  st.dmg += dmg;
  // 赤の 間は、黄の 区切りの 少し 上で 止まる（1回で 色を 2つ とばさない）
  if (st.color === 0) {
    const floor = Math.ceil(t.maxHp * c12cConf(t.species, b).at[1]) + 1;
    if (t.hp - dmg < floor) dmg = Math.max(0, t.hp - floor);
    return dmg;
  }
  // HP 1 で 止まる → マシンが こわれて、ワイダムは にげる（勝ち）
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    waidamDown(b, t, ev);
  }
  return dmg;
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
//   バブルボーイ: あわに 人が いる 間は だれでも あわへ（回復は そのまま）。ふだんは 知って いる 人は 本体
//   ワイダム: 知って いる 人は、攻撃する 時に 弱点の 属性の 技（あれば）。ほかは ふつう（null）
export function c12cPlan(b, c, decide, bestHit) {
  const st = b.c12c;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know';
  if (st.kind !== 'bubble') return know ? weakPlan(b, c, base(b, c, decide)) : null;
  if (ballWanted(b)) {
    st.autoBall++;
    return aimAt(b, c, base(b, c, decide), ballOf(b), bestHit);
  }
  if (!know) return null;
  return aimAt(b, c, base(b, c, decide), bubbleOf(b), bestHit);
}
// ワイダム: 攻撃の 行動を 弱点の 属性の 技に かえる（回復・守る・道具は そのまま。弱点の 技が ない 人も そのまま）
const FOES = new Set(['enemy', 'group', 'enemies']);
const hurt = (cmd) => cmd?.type === 'attack' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));
function weakPlan(b, c, cmd) {
  const body = waidamOf(b);
  if (!body?.alive || !hurt(cmd)) return cmd;
  const st = b.c12c;
  const hit = weakHit(b, c, body, WAIDAM_COLORS[st.color].weak);
  if (!hit) return cmd;
  st.autoWeak = (st.autoWeak || 0) + 1;
  return hit;
}
// その 属性の いちばん 大きい ダメージの 技（ない 時は null）
export function weakHit(b, c, t, el) {
  let best = null, top = 0;
  for (const id of c.abilities || []) {
    const a = ABILITIES[id];
    if (!a || !FOES.has(a.target) || c.autoOff?.includes(id) || a.noAuto || !canUse(b, c, id)) continue;
    const e = prim(a);
    if (e.element !== el) continue;
    let dmg = 0;
    if (e.type === 'phys') {
      const r = b.calcPhys(c, t, e, 1, e.element, true);
      dmg = r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
    } else if (e.type === 'magic') dmg = b.calcMagic(c, t, e, 1, true).dmg;
    if (dmg > top) {
      top = dmg;
      best = { type: 'ability', id, target: t.id };
    }
  }
  return best;
}
// 知って いる 人の ねらい
export function knowTarget(b) {
  const st = b.c12c;
  if (!st || st.won) return null;
  if (st.kind === 'waidam') return waidamOf(b)?.alive ? waidamOf(b) : null;
  if (ballWanted(b)) return ballOf(b);
  return bubbleOf(b)?.alive ? bubbleOf(b) : null;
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
export function c12cBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// バブルボーイ: c12cKind 'bubble'・trap12c（あわの 前ぶれ）・held12c（あわに 人が いる）・bDown12c（止まった）
// あわ: c12cKind 'ball'・heldName12c（中の 人の 名前）
// ワイダムマシン: c12cKind 'waidam'・color12c（0 赤・1 青・2 黄）・colorKey12c・weak12c（弱点の 属性）・wDown12c（にげた）・
//   waidamForm（曲 1 赤・2 青・3 黄。client/audio-scene.js の FORM_KEYS）
export function c12cPub(c, b = c?._b12c) {
  const o = {};
  const st = b?.c12c;
  if (!st) return o;
  if (st.kind === 'bubble') {
    if (c.id === st.body) {
      o.c12cKind = 'bubble';
      o.trap12c = st.warn && !st.won ? 1 : 0;
      o.held12c = heldOf(b) ? 1 : 0;
      o.bDown12c = st.won ? 1 : 0;
    } else if (c.id === st.ball) {
      o.c12cKind = 'ball';
      o.heldName12c = heldOf(b)?.name || '';
    }
    return o;
  }
  if (c.id !== st.body) return o;
  const col = WAIDAM_COLORS[st.color];
  o.c12cKind = 'waidam';
  o.color12c = st.color;
  o.colorKey12c = col.key;
  o.weak12c = col.weak;
  o.wDown12c = st.won ? 1 : 0;
  o.waidamForm = st.color + 1;
  return o;
}
void C12C_WAIDAM;
