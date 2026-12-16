// 第4部 第2章 第3幕「風の国」の 戦いの しかけ（battle-c9a.js・battle-c9b.js・battle-ch4.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 13-3・さいごの「実装メモ（第2章 第3幕 B班 … 戦いと 品）」
//
// ・中ボス「空とぶ猿の兵たち」（monsters-c13c.js の c13c.kind 'monkeys'）… 3びき（1しゅ。A・B・C）
//   1. 3びきが grab.first（その あと grab.every）回 動くと、つぎに 動く 1ぴきが 前ぶれ「○○を、つかんで飛び上がった！」
//      （攻撃 しない。つかんで いる 間は ゆっくり … つぎの 番まで grab.wait だけ 長い）。
//      ねらうのは 運ばれて いない 人（のこりが 2人より 少ない 時・だれかが 運ばれて いる 時は つかまない）
//   2. その さるの つぎの 番に、つかんだ 人を 戦いの 外へ 運ぶ（battle-earth.js の 地われと おなじ status.rift。kind 'c13ccarry'）。
//      その 人の 番 grab.away 回の 間 いない（動けない・回復も とどかない・敵からも ねらわれない … away）。その あと もどる。
//      「手をのばす」では もどせない（noReach）。運んだ さるが たおれると、その 人は もどる（地われと おなじ）
//   3. 前ぶれの 間に その さるを たおすか、大きく へらす（前ぶれの 間に 当てた ダメージが その さるの さいだいHP の grab.drop）と、
//      手を はなす（しくみは これ 1つ）
//   4. 3びき みんな たおすと 勝ち（ふつうに たおれる。経験値・お金・小さな メダル 1まい）
// ・幕の ボス「西の魔女 ウエスティア」（c13c.kind 'witch'）… 1体
//   1. 本体が spin.first（その あと spin.every）回 動くと、つぎの 番は 前ぶれ「ほうきを、くるくる回し始めた…」
//      （攻撃 しない。回して いる 間は ゆっくり … つぎの 番まで spin.wait だけ 長い）
//   2. つぎの 本体の 番に たつまき（みんなに 物理の 大きな ダメージ ＝ spin.mult ＋ spin.rest 人が 目を 回して 1回 休み）
//   3. 前ぶれの 間に 風の 攻撃を 当てると（ダメージ 1 いじょう）、たつまきが 弱まる（ダメージ spin.weakMult ばい・だれも 休まない）
//   4. 金のくつ（先回りの 品）を 前ぶれの 間に 使うと、その たつまきが 消える（つぎの 本体の 番 spin.stop 回は ほうきが 止まって 何も しない。
//      その 間 ふらついて 守りが spin.stopDef ばいに 下がる … 本体の 行動 spin.stopLeft 回）。
//      1つの 戦いで 1回（道具の 一覧で 光る … client/battle-c13c.js）
//   5. HP が 1 に なると、ほうきが おれて 落ちて くる（たおさない。勝ち）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート:
//   猿の兵 … 前ぶれの 間は だれでも（完全オートの 人・自動の 仲間も）つかんで いる さるを ねらう
//     （1体を ねらう 技・戦う は その さるへ。守る・強く する 技などは その さるへの いちばん ダメージの 大きい 技に かえる。
//      HP の へった 仲間が いる 時の 回復・生き返りは そのまま）。ふだんは、知って いる 人は HP の いちばん 少ない さる
//   ウエスティア … 前ぶれの 間は だれでも（完全オートの 人・自動の 仲間も）風の 技が あれば それで 魔女を ねらう
//     （HP の へった 仲間が いる 時の 回復・生き返りは そのまま。だれかが 弱めたら ふつう）。知って いる 人は もう 2人が 風を えらんで いれば ふつう
// ・人数で 合わせる（few・bare・solo・monK）は 第1幕・第2幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { MONSTERS } from './data/monsters.js?v=3b6d6a8819f2';
import { ABILITIES } from './data/abilities.js?v=3b6d6a8819f2';
import { MONKEY_NAME, MONKEYS_NAME, WITCH_NAME, C13C_CARRY_KIND } from './data/monsters-c13c.js?v=3b6d6a8819f2';
import { GRAB, CARRY, SPIN, TORNADO, STOP } from './data/abilities-c13c.js?v=3b6d6a8819f2';
import { BOOTS, BOOTS_NAME } from './data/items-c13c.js?v=3b6d6a8819f2';
import { ITEMS } from './data/items.js?v=3b6d6a8819f2';
// より道 2.0 の 先回りの わく（リーダーが 金のくつを 持って いると 戦いに b.prep。data/quests-v2.js の QV_PREP の 風の国）
import { QV_PREP, prepReady, prepUse } from './data/quests-v2.js?v=3b6d6a8819f2';
import { canUse } from './ai.js?v=3b6d6a8819f2';
import { pickPeople } from './battle-c9a.js?v=3b6d6a8819f2';
import { peopleOf10 } from './battle-c10a.js?v=3b6d6a8819f2';
// 運ばれた 人（地われと おなじ status.rift。kind だけ ちがう）
import { TRAP_KINDS, NO_REACH } from './battle-earth.js?v=3b6d6a8819f2';

export { GRAB, CARRY, SPIN, TORNADO, STOP, BOOTS };
export const CARRY_KIND = C13C_CARRY_KIND;

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);

// しかけの 数（人数で 合わせた もの）
export function c13cConf(species, b = null) {
  const c = MONSTERS[species]?.c13c || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    grab: { first: 3, every: 3, wait: 150, away: 3, drop: 0.3, ...(c.grab || {}) },
    spin: { first: 2, every: 4, wait: 320, mult: 0.7, weakMult: 0.45, rest: 1, stop: 3, stopDef: 0.6, stopLeft: 4, ...(c.spin || {}) },
  };
}
export const c13cState = (b) => b?.c13c || null;
export const monkeysOf = (b) => (b?.c13c?.kind === 'monkeys' ? b.enemies.filter((e) => e.c13m) : []);
export const monkeysUp = (b) => monkeysOf(b).filter((e) => e.alive);
// 今 仲間を つかんで いる さる（前ぶれの 間）
export const grabberOf = (b) => {
  const st = b?.c13c;
  if (st?.kind !== 'monkeys' || st.won || !st.grab) return null;
  const e = b.get(st.grab);
  return e?.alive ? e : null;
};
export const grabWarn = (b) => !!grabberOf(b);
// 運ばれて いる 人
export const carriedAllies = (b) => (b?.allies || []).filter((a) => a.alive && a.status?.rift?.kind === CARRY_KIND);
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
export const witchOf = (b) => (b?.c13c?.kind === 'witch' ? b.get(b.c13c.body) : null);
// ほうきを 回して いる（前ぶれの 間）か
export const spinWarn = (b) => !!(b?.c13c?.kind === 'witch' && !b.c13c.won && b.c13c.warn && witchOf(b)?.alive);
// 金のくつを 今 使えるか（1つの 戦いで 1回）
export const bootsReady = (b) => spinWarn(b) && !b.c13c.bootsUsed && prepReady(b, BOOTS_PREP);

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
}

// 運ばれた 人（status.rift の kind 'c13ccarry'）の 文と 番（battle-earth.js の riftTurn から）
export const CARRY_TEXT = {
  name: '運ばれ',
  turn(b, c, ev) {
    const s = c.status.rift;
    ev.name = '運ばれ';
    ev.fx = { type: 'n1RiftTurn', actor: c.id, kind: CARRY_KIND };
    s.turns--;
    if (s.turns > 0) {
      ev.lines.push(`${c.name}は、遠くの空の上で、じたばたしている…！（もどるまで、あと${s.turns}回）`);
      ev.upd.push(c);
      return;
    }
    backHome(b, c, ev);
    ev.lines.push(`${c.name}が、走って、もどってきた！`);
    ev.atbAfter = 60;
  },
  reach(t) {
    return [`${t.name}には、手が届かない…！`];
  },
  free(x) { return `${x.name}は、ふわりと、地面に下ろされた！`; },
};
function backHome(b, c, ev) {
  if (c.status?.rift?.kind === CARRY_KIND) delete c.status.rift;
  if (b.c13c) b.c13c.returns = (b.c13c.returns || 0) + 1;
  if (ev) {
    ev.c13cBack = { id: c.id };
    ev.upd.push(c);
  }
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC13b の あと）─────────────
// かえす 値: スピカを 出すか（猿の兵たち・ウエスティアの 戦いは かならず）
export function setupC13c(b, lines) {
  const monkeys = b.enemies.filter((e) => MONSTERS[e.species]?.c13c?.kind === 'monkeys');
  const witch = b.enemies.find((e) => MONSTERS[e.species]?.c13c?.kind === 'witch');
  if (!monkeys.length && !witch) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  if (monkeys.length) setupMonkeys(b, monkeys, lines);
  else setupWitch(b, witch, lines);
  b.tell = c13cTell(b);
  return true;
}

function setupMonkeys(b, monkeys, lines) {
  const cf0 = c13cConf(monkeys[0].species, b);
  // 運ばれた 人（地われと おなじ 形。ことばだけ かえる）。「手をのばす」では もどせない
  TRAP_KINDS[CARRY_KIND] = CARRY_TEXT;
  NO_REACH.add(CARRY_KIND);
  b.c13c = { kind: 'monkeys', won: false, acts: 0, next: cf0.grab.first, grab: null, who: null, dealt: 0, grabs: 0, carries: 0, stops: 0, returns: 0, autoAim: 0 };
  for (const e of monkeys) {
    scale(e, c13cConf(e.species, b));
    hide(e, '_b13c', b);
    e.c13m = true;
  }
  lines.push(
    `${MONKEY_NAME}たちが、キーキーと、塔の周りを飛び回っている！`,
    `${MONKEYS_NAME}「魔女さまの塔に、入るな！キーッ！」`,
    '（猿が仲間をつかんで飛び上がったら、すぐにその猿をねらおう！）',
  );
}

function setupWitch(b, body, lines) {
  const cf = c13cConf(body.species, b);
  scale(body, cf);
  hide(body, '_b13c', b);
  b.c13c = {
    kind: 'witch', won: false, body: body.id, acts: 0, next: cf.spin.first, warn: false, weak: false, stop: 0,
    spins: 0, tornados: 0, weaks: 0, rests: 0, boots: 0, bootsUsed: false, autoWind: 0,
  };
  lines.push(
    `${WITCH_NAME}「ひっひっひ！よく来たね。ここは、風の一番集まる、塔のてっぺんさ！」`,
    `${WITCH_NAME}「風は、全部、わたしのもの！だれにも、渡さないよ！」`,
    `（${WITCH_NAME}がほうきを回し始めたら、風の技を当ててみよう！）`,
  );
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// 猿の兵: 'grab' … 仲間を つかんで いる・'monkeys' … いつも 待つ ／ ウエスティア: 'spin' … ほうきを 回して いる・'witch' … いつも 待つ
export function c13cTell(b) {
  const st = b?.c13c;
  if (!st || st.won) return null;
  if (st.kind === 'monkeys') {
    if (!monkeysUp(b).length) return null;
    return grabberOf(b) ? 'grab' : 'monkeys';
  }
  if (!witchOf(b)?.alive) return null;
  return st.warn ? 'spin' : 'witch';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter。味方・敵 どちらも）─────────────
export function c13cAfter(b, c, ev) {
  const st = b.c13c;
  if (!st || st.won || !c) return;
  if (st.kind !== 'monkeys') return;
  // つかんで いた さるが いなく なった（たおれた）
  if (st.grab && !grabberOf(b)) dropGrab(b, null, ev, 'down');
  // 運ばれて いない 人が みんな たおれた: 運ばれた 人は すぐ もどる（だれも いない 戦いに しない）
  const away = carriedAllies(b);
  if (away.length && !freeAllies(b).length) {
    for (const x of away) {
      backHome(b, x, ev);
      if (ev) post(ev).push(`${x.name}が、空から、ふわりと、もどってきた！`);
    }
  }
  // 3びき みんな たおれた
  if (!monkeysUp(b).length) {
    st.won = true;
    st.grab = null;
    for (const x of carriedAllies(b)) backHome(b, x, ev);
    if (ev) {
      post(ev).push(`${MONKEYS_NAME}は、「キーッ！」と鳴いて、塔の上へ、にげていった…！`);
      ev.c13cDown = { kind: 'monkeys' };
    }
  }
}

// ── 猿の兵: 手を はなす（how … 'hit' 大きく へらした・'down' たおれた）──
function dropGrab(b, t, ev, how) {
  const st = b.c13c;
  const who = b.get(st.who);
  const name = t?.name || MONKEY_NAME;
  if (t?.telegraph === CARRY) t.telegraph = null;
  st.grab = null;
  st.who = null;
  st.dealt = 0;
  st.stops++;
  if (!ev) return;
  if (how !== 'down') post(ev).push(`${name}は、たまらず、手を離した！`);
  post(ev).push(who?.alive ? `${who.name}は、ストンと、ゆかに降りた！（運ばれずに、すんだ！）` : '（運ばれずに、すんだ！）');
  ev.c13cDrop = { id: t?.id || null, who: who?.id || null, how };
  ev.warn = true;
  if (t) ev.upd.push(t);
  if (who) ev.upd.push(who);
}

// ── ウエスティア: ほうきが おれて 落ちる（勝ち）──
function witchDown(b, body, ev) {
  const st = b.c13c;
  st.won = true;
  st.warn = false;
  st.stop = 0;
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      'ポキッ！ウエスティアのほうきが、まっぷたつに、おれてしまった！',
      `${WITCH_NAME}「あ、ああっ…！わたしの、ほうきが…！」`,
      `${WITCH_NAME}は、ひゅるる〜っと、ゆかに落ちてきた…。`,
    );
    ev.c13cDown = { kind: 'witch', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c13cTurnStart(b, c, ev, stuck) {
  const st = b.c13c;
  if (!st || c.side === 'ally' || st.won || c.telegraph) return;
  if (st.kind === 'monkeys') {
    if (!c.c13m) return;
    // つかんだ つぎの 番: 運ぶ
    if (st.grab === c.id) {
      c.telegraph = CARRY;
      return;
    }
    if (stuck) return;
    // grab.first（その あと grab.every）回 動いたら、つぎに 動く さるが 仲間を つかむ（運ばれて いる 人が いない 時・のこりが 2人 いじょう）
    if (!st.grab && st.acts >= st.next && !carriedAllies(b).length && freeAllies(b).length >= 2) {
      st.acts = 0;
      st.next = c13cConf(c.species, b).grab.every;
      c.telegraph = GRAB;
      return;
    }
    st.acts++;
    return;
  }
  if (c.id !== st.body) return;
  // 金のくつで ほうきが 止まった あとの 番（spin.stop 回）: 何も しない
  if (st.stop > 0) {
    st.stop--;
    c.telegraph = STOP;
    return;
  }
  // 前ぶれの つぎ: たつまき
  if (st.warn) {
    c.telegraph = TORNADO;
    return;
  }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c13cConf(c.species, b).spin.every;
    c.telegraph = SPIN;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c13cEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c13cGrab': grab(b, c, ev); return true;
    case 'c13cCarry': carry(b, c, ev); return true;
    case 'c13cSpin': spin(b, c, ev); return true;
    case 'c13cTornado': tornado(b, c, ev); return true;
    case 'c13cStop': stopTurn(b, c, ev); return true;
    default: return false;
  }
}
function grab(b, c, ev) {
  const st = b.c13c;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13m_grab', actor: c.id, targets: [c.id], side: 'enemy' };
  const free = st?.kind === 'monkeys' ? freeAllies(b) : [];
  if (st?.kind !== 'monkeys' || st.won || !c.c13m || st.grab || carriedAllies(b).length || free.length < 2) {
    ev.lines.push(`${c.name}は、キョロキョロと、周りを見ている。`);
    return;
  }
  // ねらう 人（合体技を 待って いる 人も ふつうに。前に いる 人ほど ねらわれやすい … ほかの 攻撃と おなじ くらい）
  const t = b.rng.pick(free);
  st.grab = c.id;
  st.who = t.id;
  st.dealt = 0;
  st.grabs++;
  ev.fx.targets = [c.id, t.id];
  ev.lines.push(`${c.name}が、${t.name}を、つかんで飛び上がった！`, `（運ばれてしまう！${c.name}を倒すか、たくさんへらして、止めよう！）`);
  ev.c13cGrab = { id: c.id, who: t.id };
  ev.warn = true;
  // つかんで いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ 止める ための 間）
  ev.atbAfter = -c13cConf(c.species, b).grab.wait;
  ev.upd.push(c, t);
}
function carry(b, c, ev) {
  const st = b.c13c;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13m_carry', actor: c.id, targets: [c.id], side: 'enemy' };
  const t = st?.kind === 'monkeys' && st.grab === c.id ? b.get(st.who) : null;
  if (!t?.alive || t.status?.rift) {
    if (st?.grab === c.id) Object.assign(st, { grab: null, who: null, dealt: 0 });
    ev.lines.push(`${c.name}は、空の上を、ぐるぐる飛びまわった。`);
    return;
  }
  const cf = c13cConf(c.species, b);
  st.grab = null;
  st.who = null;
  st.dealt = 0;
  st.carries++;
  // 動けなく する（battle-earth.js の 地われと おなじ。ならんで いた 行動・合体技の よやく・さそいも とりやめ）
  //   away … 敵からも ねらわれない（battle-ch4.js の hiddenFrom）・noReach … 「手をのばす」では もどせない
  t.status.rift = { turns: cf.grab.away, by: c.id, kind: CARRY_KIND, away: true, noReach: true };
  for (const q of b.queue) if (q.id === t.id && q.cmd?.type === 'dual') b.releasePartners(q.cmd);
  b.queue = b.queue.filter((q) => q.id !== t.id);
  if (t.waitDual) b.endWait(t, null, false);
  for (const inv of [...b.invites.values()]) if (inv.from === t.id || inv.to === t.id || inv.partners?.includes(t.id)) b.endInvite(inv, '動けない');
  Object.assign(t, { ready: false, queued: false, defending: false, cover: null, atb: 0 });
  ev.fx.targets = [c.id, t.id];
  ev.lines.push(`${c.name}は、${t.name}を、遠くへ運んでいった！`);
  post(ev).push(`（${t.name}は、${cf.grab.away}回の番の間、戦いの外…！そのあと、もどってくる）`, `${c.name}は、すぐに、塔へもどってきた！`);
  ev.c13cCarry = { id: c.id, who: t.id, turns: cf.grab.away };
  ev.warn = true;
  ev.upd.push(c, t);
}
function spin(b, c, ev) {
  const st = b.c13c;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13w_spin', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'witch' || st.won) {
    ev.lines.push(`${c.name}は、ほうきを、ながめている。`);
    return;
  }
  st.warn = true;
  st.weak = false;
  st.spins++;
  ev.lines.push(`${WITCH_NAME}は、ほうきを、くるくる回し始めた…！`, '（大きなたつまきが来るぞ！風の技を当てれば、弱まるかも…！）');
  ev.c13cSpin = { id: c.id };
  ev.warn = true;
  // 回して いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ 風を 当てる ための 間）
  ev.atbAfter = -c13cConf(c.species, b).spin.wait;
  ev.upd.push(c);
}
function tornado(b, c, ev) {
  const st = b.c13c;
  ev.lines.length = 0;
  const targets = freeAllies(b);
  ev.fx = { type: 'ability', anim: 'c13w_tornado', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
  if (st?.kind !== 'witch' || !st.warn) {
    ev.lines.push(`${c.name}は、ほうきを、ぶんぶんふりまわした。`);
    return;
  }
  const cf = c13cConf(c.species, b);
  const weak = st.weak;
  st.warn = false;
  st.weak = false;
  st.tornados++;
  ev.lines.push(weak ? `${WITCH_NAME}のたつまきは、風にぶつかって、小さくなっていた！` : `${WITCH_NAME}のほうきから、ごうごうと、大きなたつまきが起きた！`);
  for (const t of targets) b.physHit(c, t, { mult: cf.spin.mult * (weak ? cf.spin.weakMult : 1), acc: 9 }, ev, 'phys');
  // 目を 回して 1回 休み（弱まった たつまきでは 休まない）
  const rest = [];
  if (!weak) {
    const live = targets.filter((x) => x.alive);
    for (let i = 0; i < cf.spin.rest && live.length; i++) {
      const t = live.splice(b.rng.int(0, live.length - 1), 1)[0];
      spinOut(b, t);
      rest.push(t.id);
      post(ev).push(`${t.name}は、たつまきに巻き上げられて、目を回した！（1回休み）`);
    }
    st.rests += rest.length;
  } else post(ev).push('（風の技で、たつまきが弱まった！だれも、目を回さなかった！）');
  ev.c13cTornado = { id: c.id, weak, rest, n: targets.length };
  ev.warn = true;
  ev.upd.push(c, ...targets);
}
// 1回 休み: ならんで いた 行動・合体技の よやく・さそいを とりやめて、ゲージを ちょうど 1回ぶん もどす
function spinOut(b, t) {
  for (const q of b.queue) if (q.id === t.id && q.cmd?.type === 'dual') b.releasePartners(q.cmd);
  b.queue = b.queue.filter((q) => q.id !== t.id);
  if (t.waitDual) b.endWait(t, null, false);
  for (const inv of [...b.invites.values()]) if (inv.from === t.id || inv.to === t.id || inv.partners?.includes(t.id)) b.endInvite(inv, '目を回した');
  const atb = Math.min(100, t.atb || 0);
  Object.assign(t, { ready: false, queued: false, defending: false, atb: atb - 100 });
}
function stopTurn(b, c, ev) {
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13w_stop', actor: c.id, targets: [c.id], side: 'enemy' };
  ev.lines.push(`${c.name}のほうきは、ぴたりと止まったまま、動かない！`, `${WITCH_NAME}「ど、どうして…！？風が、言うことを聞かない！」`);
  ev.c13cStop = { id: c.id };
  ev.upd.push(c);
}

// ───────────── 道具（battle-ch4.js の ch4ItemCheck・ch4UseItem から）─────────────
// 金のくつ（だいじな 物。A班の 先回りクエスト）: より道 2.0 の 先回りの わく（Q1）で つなぐ。
//   リーダーが 持って いると、戦いの はじめに b.prep（world/battles.js の applyPrep）… この 戦いで 1回 使える しるし。
//   魔女が ほうきを 回して いる 間だけ、パーティーの だれでも「道具」から 使える（prepUse で 1回 へる。品は 消えない ＝ つぎの 戦いでも また 1回）
export const BOOTS_PREP = QV_PREP.find((p) => p.item === BOOTS)?.id || 'c2';
export const hasBoots = (b) => prepReady(b, BOOTS_PREP);
const bootsName = () => ITEMS[BOOTS]?.name || BOOTS_NAME;
export function c13cItemCheck(b, c, id) {
  if (id !== BOOTS) return null;
  if (!b.c13c?.bootsUsed && !hasBoots(b)) return { ok: false, reason: '持っていない' };
  if (!bootsReady(b)) return { ok: false, reason: b.c13c?.bootsUsed ? 'この戦いでは、もう使った' : '今は使えない' };
  return { ok: true };
}
export function c13cUseItem(b, c, cmd, ev) {
  if (cmd.id !== BOOTS) return false;
  ev.name = bootsName();
  ev.lines.push(`${c.name}は、${bootsName()}で、ゆかを、トン、トン、トンと、3回ふみならした！`);
  ev.fx = { type: 'ability', anim: 'c13w_boots', actor: c.id, targets: [b.c13c?.body].filter(Boolean), side: 'ally' };
  if (!bootsReady(b)) {
    ev.lines.push('しかし、何も起こらなかった！');
    return true;
  }
  const st = b.c13c;
  st.bootsUsed = true;
  st.boots++;
  // 先回りの わくの 文（QV_PREP の 風の国に weak が まだ ない 時は 「たつまき」）
  const note = prepUse(b, BOOTS_PREP, QV_PREP.map((p) => (p.id === BOOTS_PREP && !p.weak ? { ...p, weak: 'たつまき' } : p)));
  ev.lines.push('くつが、金色に光った！ほうきの風が、ぴたりと止まった！');
  if (note) ev.lines.push(note);
  st.warn = false;
  st.weak = false;
  const body = witchOf(b);
  st.stop = body ? c13cConf(body.species, b).spin.stop : 1;
  if (body?.telegraph === TORNADO) body.telegraph = STOP;
  // ほうきが 止まって ふらつく（守りが 下がる ＝ 今が チャンス）
  if (body) {
    const sp = c13cConf(body.species, b).spin;
    body.debuffs.def = { mult: sp.stopDef, left: sp.stopLeft };
  }
  post(ev).push('（たつまきは、消えてしまった！）', `（${WITCH_NAME}は、ふらついて、守りが下がった！今がチャンス！）`);
  ev.c13cBoots = { id: c.id };
  ev.warn = true;
  if (body) ev.upd.push(body);
  return true;
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c13cDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c13c;
  if (!st || st.won) return dmg;
  if (st.kind === 'monkeys') {
    // 前ぶれの 間に つかんで いる さるに 当てた: たおれる か、大きく へると 手を はなす
    if (st.grab === t.id && t.c13m) {
      st.dealt += Math.min(dmg, t.hp);
      if (dmg >= t.hp) dropGrab(b, t, ev, 'down');
      else if (st.dealt >= t.maxHp * c13cConf(t.species, b).grab.drop) dropGrab(b, t, ev, 'hit');
    }
    return dmg;
  }
  if (t.id !== st.body) return dmg;
  // 前ぶれの 間に 風を 当てた … たつまきが 弱まる
  if (st.warn && !st.weak && info?.element === 'wind') weaken(b, t, ev);
  // HP 1 で 止まる（たおさない）→ ほうきが おれる
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    witchDown(b, t, ev);
  }
  return dmg;
}
function weaken(b, t, ev) {
  const st = b.c13c;
  st.weak = true;
  st.weaks++;
  if (!ev) return;
  post(ev).push('ビュウウッ！風と風が、ぶつかった！', `${WITCH_NAME}のほうきが、ぐらりと、ゆれた！（たつまきが、弱まった！）`);
  ev.c13cWeak = { id: t.id };
  ev.warn = true;
  ev.upd.push(t);
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c13cPlan(b, c, decide, bestHit) {
  const st = b.c13c;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know';
  if (st.kind === 'witch') {
    if (!spinWarn(b) || st.weak) return null;
    const cmd = base(b, c, decide);
    if (careCmd(b, cmd)) return cmd;
    // 知って いる 人: もう 2人が 風の 技を えらんで いれば ふだん どおり
    if (know && b.queue.filter((q) => isWindCmd(b.get(q.id), q.cmd)).length >= 2) return null;
    if (isWindCmd(c, cmd)) return cmd;
    const hit = windHit(b, c, witchOf(b));
    if (!hit) return null;
    st.autoWind++;
    return hit;
  }
  const g = grabberOf(b);
  if (g) {
    const cmd = base(b, c, decide);
    const out = focusPlan(b, c, cmd, g, bestHit);
    if (out !== cmd) st.autoAim++;
    return out;
  }
  if (!know) return null;
  const t = knowTarget(b);
  if (!t) return null;
  return aimAt(b, c, base(b, c, decide), t, bestHit);
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
// 攻撃の 行動か（戦う・敵に ダメージの 技）
const hurts = (cmd) => cmd?.type === 'attack' || cmd?.type === 'dual' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));
// HP の へった 仲間（いちばん 少ない 人が さいだいHP の 2わり5分 いか）か、たおれた 仲間が いる
const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && !a.status?.rift && a.hp / a.maxHp <= CARE_LOW);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};
// 風の 技か（物理・呪文の どこかに 風）
export const hasWind = (e) => !!e && ((e.element === 'wind' && ['phys', 'magic'].includes(e.type)) || (e.type === 'multi' && (e.parts || []).some(hasWind)));
export const isWindCmd = (c, cmd) => cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && hasWind(ABILITIES[cmd.id]?.effect);
const ok = (b, c, id) => {
  const a = ABILITIES[id];
  return a && !a.noAuto && !c.autoOff?.includes(id) && canUse(b, c, id) && b.validate(c, { type: 'ability', id }).ok;
};
// その 敵への ダメージの めやす
function est(b, c, t, e) {
  if (e.type === 'phys') {
    const r = b.calcPhys(c, t, e, 1, e.element || 'phys', true);
    return r.dmg * r.hit * (e.random ? 1 : e.hits || 1);
  }
  if (e.type === 'magic') return b.calcMagic(c, t, e, 1, true).dmg;
  return 0;
}
// 風の 技で いちばん ダメージの 大きい もの（なければ null）
function windHit(b, c, t) {
  if (!t?.alive) return null;
  let best = null;
  for (const id of c.abilities || []) {
    const a = ABILITIES[id];
    if (!a || !FOES.has(a.target) || !hasWind(a.effect) || !ok(b, c, id)) continue;
    const d = est(b, c, t, prim(a).element === 'wind' ? prim(a) : (a.effect.parts || []).find((p) => p.element === 'wind') || prim(a));
    if (!best || d > best.d) best = { cmd: { type: 'ability', id, target: t.id }, d };
  }
  return best?.cmd || null;
}
// 猿の兵の 前ぶれの 間: つかんで いる さるを ねらう
function focusPlan(b, c, cmd, g, bestHit) {
  if (careCmd(b, cmd)) return cmd;
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (hurts(cmd)) {
    if (cmd.type === 'attack') return { type: 'attack', target: g.id };
    if (cmd.type === 'ability' && a?.target === 'enemy') return { ...cmd, target: g.id };
    // 全体・グループの 技・合体技は その さるにも 当たる（猿の兵は 1しゅ なので グループでも 当たる）
    if (cmd.type === 'ability' || cmd.type === 'dual') return cmd;
  }
  return (bestHit && bestHit(b, c, g)) || { type: 'attack', target: g.id };
}
// 知って いる 人の ねらい（猿の兵 … つかんで いる さる・いなければ HP の いちばん 少ない さる ／ ウエスティア … 本体）
export function knowTarget(b) {
  const st = b.c13c;
  if (!st || st.won) return null;
  if (st.kind === 'witch') return witchOf(b)?.alive ? witchOf(b) : null;
  const g = grabberOf(b);
  if (g) return g;
  const up = monkeysUp(b);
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
// しくみの 用が ある 間（シミュレーターの 知って いる 人は 合体技を しない）… この 幕は tools/sim-ch13.mjs の NEED9_HOOKS で 見る
export function c13cBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// 猿の兵: c13cKind 'monkey'・grab13c（仲間を つかんで いる）・grabWho13c（つかまれた 人の 名前）
// ウエスティア（boots13c … 金のくつ 2 使える・1 使った・0 ない）: c13cKind 'witch'・spin13c（ほうきを 回して いる）・
//   weak13c（風で 弱まった）・stop13c（ほうきが 止まった）・fall13c（ほうきが おれて 落ちた）・
//   whirl（ほうきを 回し 始めてから たつまきの 番が すむまで true … F班の 曲が たつまきの 形に かわる。金のくつで 消えた 時も false）
//   （曲の だんは F班の ふつうの しくみ … HP 半分で だん 1。しるしは 出さない）
export function c13cPub(c, b = c?._b13c) {
  const o = {};
  const st = b?.c13c;
  if (!st) return o;
  if (st.kind === 'monkeys') {
    if (!c.c13m) return o;
    o.c13cKind = 'monkey';
    const g = st.grab === c.id && c.alive && !st.won;
    o.grab13c = g ? 1 : 0;
    o.grabWho13c = g ? b.get(st.who)?.name || '' : '';
    return o;
  }
  if (c.id !== st.body) return o;
  o.c13cKind = 'witch';
  o.spin13c = st.warn && !st.won ? 1 : 0;
  o.weak13c = st.warn && st.weak && !st.won ? 1 : 0;
  o.stop13c = (st.stop > 0 || c.telegraph === STOP) && !st.won ? 1 : 0;
  o.fall13c = st.won ? 1 : 0;
  o.whirl = !!(st.warn && !st.won);
  // 金のくつ（2 … この 戦いで 使える・1 … 使った・0 … ない）。道具の 一覧で 光らせる（client/battle-c13c.js）
  o.boots13c = st.bootsUsed ? 1 : prepReady(b, BOOTS_PREP) ? 2 : 0;
  return o;
}
