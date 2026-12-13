// 第4部 第2章 第2幕「明かりの国」の 戦いの しかけ（battle-c9a.js・battle-c9b.js・battle-ch4.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 12-3・さいごの「実装メモ（第2章 第2幕 B班 … 戦いと 品）」
//
// ・中ボス「城の門番 フランケボルト」（monsters-c13b.js の c13b.kind 'franken'）… 1体
//   1. 本体が bolt.first（その あと bolt.every）回 動くと、つぎの 番は 前ぶれ「頭のボルトに、かみなりが落ちた！」
//      （攻撃 しない。ためて いる 間は ゆっくり … つぎの 番まで bolt.wait だけ 長い）
//   2. つぎの 本体の 番に いなずまハンマー（みんなに 物理の 大きな ダメージ ＝ bolt.mult）
//   3. 前ぶれの 間に 雷の 攻撃を 当てると（ダメージ 1 いじょう）、ためすぎて しびれる（大きな 一撃は 出ない・つぎの 番は 休み）。
//      しくみは これ 1つ
//   4. HP が 1 に なると、すわりこんで 門を あける（たおさない。勝ち）
// ・幕の ボス「夜の伯爵 ドラキュロン」（c13b.kind 'dracul'）… 1体
//   1. 本体が cloak.first（その あと cloak.every）回 動くと、つぎの 番は 前ぶれ「マントを広げた…」（攻撃 しない）
//   2. つぎの 本体の 番に こうもりの むれ（swarm.n びき）に なる。本体は ねらえない（砂に もぐった 魔物と おなじ burrow）。
//      こうもりの 番は ふつうの 魔物と おなじ（ちを すう … すった ぶん 本体が 回復）
//   3. こうもりは 全体攻撃（全体・グループの 技・合体技・ムチ・ブーメラン）で ないと たおれない（1体の 攻撃では HP 1 で ひらりと にげる）。
//      まとめて たおすと 本体に もどって ふらつく（つぎの 本体の 番は 休み・その あいだ 守りが swarm.dazeDef ばいに 下がる）
//   4. 本体の つぎの 番（swarm.wait だけ 長い）まで に たおせないと、こうもりが 集まって もどる（ふらつかない）
//   5. 朝日のかけら（先回りの 品）を 使うと、すぐ 本体に もどる（ふらつく）・朝日の 光で ダメージ（さいだいHP の swarm.dawnHit）。
//      （swarm.dawnRest が 1 いじょうなら、その あと しばらく こうもりに 化けない。今は 0 … 化けない 間は 本体が 攻撃する ので かえって あぶない）。
//      1つの 戦いで 1回（道具の 一覧で 光る … client/battle-c13b.js）
//   6. HP が 1 に なると「まぶしい…」と マントで 顔を かくす（たおさない。勝ち）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート:
//   フランケボルト … 前ぶれの 間は だれでも（完全オートの 人・自動の 仲間も）雷の 技が あれば それで 本体を ねらう
//     （HP の へった 仲間が いる 時の 回復・生き返りは そのまま。だれかが しびれさせたら ふつう）
//   ドラキュロン … こうもりの 間は だれでも（完全オートの 人・自動の 仲間も）全体攻撃を えらぶ（回復・生き返りは そのまま。
//     全体の 技が なければ こうもりを たたく）
// ・人数で 合わせる（few・bare・solo・monK）は 第1幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { MONSTERS } from './data/monsters.js?v=78fe3160515b';
import { ABILITIES } from './data/abilities.js?v=78fe3160515b';
import { DUAL_TECHS } from './data/dual.js?v=78fe3160515b';
import { FRANKEN_NAME, DRACUL_NAME, C13B_SWARM } from './data/monsters-c13b.js?v=78fe3160515b';
import { CHARGE, SMASH, STUN, CLOAK, BATS, GATHER, DAZE, SUCK } from './data/abilities-c13b.js?v=78fe3160515b';
import { DAWN } from './data/items-c13b.js?v=78fe3160515b';
// より道 2.0 の 先回りの わく（リーダーが 朝日のかけらを 持って いると 戦いに b.prep。data/quests-v2.js の QV_PREP の 明かりの国）
import { QV_PREP, prepReady, prepUse } from './data/quests-v2.js?v=78fe3160515b';
import { canUse } from './ai.js?v=78fe3160515b';
import { pickPeople } from './battle-c9a.js?v=78fe3160515b';
import { peopleOf10 } from './battle-c10a.js?v=78fe3160515b';
// たがいに よびあうが、つかうのは たたかいの 中だけ（battle-c12d.js と おなじ）
import { pub, attackReach } from './battle.js?v=78fe3160515b';

export { CHARGE, SMASH, STUN, CLOAK, BATS, GATHER, DAZE, SUCK, DAWN };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);
const WIDE = new Set(['group', 'enemies']);

// しかけの 数（人数で 合わせた もの）
export function c13bConf(species, b = null) {
  const c = MONSTERS[species]?.c13b || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    bolt: { first: 2, every: 3, wait: 450, mult: 0.9, ...(c.bolt || {}) },
    cloak: { first: 2, every: 4, wait: 40, ...(c.cloak || {}) },
    swarm: { n: 3, hp: 0.06, wait: 360, drain: 1, dazeDef: 0.6, dazeLeft: 2, dawnHit: 0.3, dawnRest: 0, ...(c.swarm || {}) },
  };
}
export const c13bState = (b) => b?.c13b || null;
export const bodyOf = (b) => (b?.c13b ? b.get(b.c13b.body) : null);
export const frankenOf = (b) => (b?.c13b?.kind === 'franken' ? bodyOf(b) : null);
export const draculOf = (b) => (b?.c13b?.kind === 'dracul' ? bodyOf(b) : null);
// こうもり（むれの 1ぴき）
export const batsOf = (b) => (b?.c13b?.kind === 'dracul' ? b.enemies.filter((e) => e.c13bat) : []);
export const batsUp = (b) => batsOf(b).filter((e) => e.alive);
// かみなりを ためて いる（前ぶれの 間）か
export const chargeWarn = (b) => !!(b?.c13b?.kind === 'franken' && !b.c13b.won && b.c13b.warn && frankenOf(b)?.alive);
// こうもりの むれに なって いる 間か
export const swarmOn = (b) => !!(b?.c13b?.kind === 'dracul' && !b.c13b.won && b.c13b.swarm && batsUp(b).length);
// 朝日のかけらを 今 使えるか（1つの 戦いで 1回）
export const dawnReady = (b) => swarmOn(b) && !b.c13b.dawnUsed && prepReady(b, DAWN_PREP);

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC13a の あと）─────────────
// かえす 値: スピカを 出すか（フランケボルト・ドラキュロンの 戦いは かならず）
export function setupC13b(b, lines) {
  const body = b.enemies.find((e) => ['franken', 'dracul'].includes(MONSTERS[e.species]?.c13b?.kind));
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  const cf = c13bConf(body.species, b);
  scale(body, cf);
  hide(body, '_b13b', b);
  if (cf.kind === 'franken') {
    b.c13b = { kind: 'franken', won: false, body: body.id, acts: 0, next: cf.bolt.first, warn: false, stun: false, charges: 0, smashes: 0, stuns: 0, autoBolt: 0 };
    lines.push(
      `${FRANKEN_NAME}「ウウ…ここは、伯爵さまの、城…。だれも、通さない…！」`,
      `${FRANKEN_NAME}の頭のボルトが、バチバチと光っている！`,
      `（${FRANKEN_NAME}が雷をためたら、雷の技を当ててみよう！）`,
    );
  } else {
    b.c13b = {
      kind: 'dracul', won: false, body: body.id, acts: 0, next: cf.cloak.first, warn: false, swarm: false, daze: false, bats: [],
      cloaks: 0, swarms: 0, wides: 0, gathers: 0, dawns: 0, dawnUsed: false, drained: 0, autoWide: 0,
    };
    lines.push(
      `${DRACUL_NAME}「ようこそ、わが城の塔へ。…まぶしい光を、持ちこむでない！」`,
      `${DRACUL_NAME}「明かりなど、いらぬ。夜は、ずっと夜のままで、よいのだ！」`,
      `（${DRACUL_NAME}がこうもりに化けたら、全体攻撃で、まとめてたおそう！）`,
    );
  }
  b.tell = c13bTell(b);
  return true;
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// フランケボルト: 'charge' … かみなりを ためて いる・'franken' … いつも 待つ ／
// ドラキュロン: 'cloak' … マントを 広げた・'bats' … こうもりの むれ・'dracul' … いつも 待つ
export function c13bTell(b) {
  const st = b?.c13b;
  if (!st || st.won || !bodyOf(b)?.alive) return null;
  if (st.kind === 'franken') return st.warn ? 'charge' : 'franken';
  if (swarmOn(b)) return 'bats';
  return st.warn ? 'cloak' : 'dracul';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter。味方・敵 どちらも）─────────────
export function c13bAfter(b, c, ev) {
  const st = b.c13b;
  if (!st || st.won || !c) return;
  if (st.kind !== 'dracul') return;
  // こうもりは たおした 数に 入れない（経験値・お金・図鑑に 出ない）
  if (b.killed.includes(C13B_SWARM)) b.killed = b.killed.filter((sp) => sp !== C13B_SWARM);
  if (b.pendingEnd || b.over) return;
  // こうもりを みんな たおした: 本体に もどって ふらつく
  if (st.swarm && batsOf(b).length && !batsUp(b).length) {
    st.wides++;
    backToBody(b, ev, 'wide');
  }
}

// ── ドラキュロン: 本体に もどる（how … 'wide' まとめて たおした・'dawn' 朝日のかけら・'gather' 時間が たった）──
function backToBody(b, ev, how) {
  const st = b.c13b;
  const body = draculOf(b);
  st.swarm = false;
  for (const e of batsUp(b)) {
    // のこった こうもりは 消える（たおした ことに しない）
    Object.assign(e, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
    b.queue = b.queue.filter((q) => q.id !== e.id);
    ev?.upd.push(e);
  }
  if (!body) return;
  body.burrow = null;
  body.telegraph = null;
  if (how === 'gather') {
    // すった 血の ぶん 回復
    const heal = Math.max(0, Math.min(body.maxHp - body.hp, Math.round(st.drainNow || 0)));
    body.hp += heal;
    st.gathers++;
    ev?.lines.push(
      'こうもりたちが、バサバサと、一つに集まっていく…！',
      `${DRACUL_NAME}は、元の姿にもどった！`,
      heal > 0 ? `（すった血で、${DRACUL_NAME}のHPが、${heal}回復した…！）` : `（${DRACUL_NAME}は、マントをばさりとひるがえした！）`,
    );
    if (ev) ev.c13bGather = { id: body.id, heal };
  } else {
    st.daze = true;
    // もどった ばかりで ふらふら（つぎの 本体の 番は 休み・その あいだ 守りが 下がる ＝ 今が チャンス）
    body.atb = 0;
    const dz = c13bConf(body.species, b).swarm;
    body.debuffs.def = { mult: dz.dazeDef, left: dz.dazeLeft };
    const say = how === 'dawn'
      ? ['まぶしい朝日の光に、こうもりたちが、ちりぢりになった！', `${DRACUL_NAME}「ぐわっ…！ま、まぶしい…！」`, `${DRACUL_NAME}は、元の姿にもどって、ふらふらしている！`, '（ふらついて、守りが下がった！今がチャンス！）']
      : ['こうもりたちを、まとめてやっつけた！', `${DRACUL_NAME}「う、うう…。目が、回る…。」`, `${DRACUL_NAME}は、元の姿にもどって、ふらふらしている！`, '（ふらついて、守りが下がった！今がチャンス！）'];
    if (ev) {
      post(ev).push(...say);
      ev.c13bBack = { id: body.id, how };
    }
  }
  st.drainNow = 0;
  if (ev) {
    ev.warn = true;
    ev.upd.push(body);
  }
}

// ── フランケボルト: すわりこんで 門を あける（勝ち）──
function frankenDown(b, body, ev) {
  const st = b.c13b;
  st.won = true;
  st.warn = false;
  st.stun = false;
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${FRANKEN_NAME}は、どすんと、その場に座りこんだ…。`,
      `${FRANKEN_NAME}「ウウ…強い…。もう、通って、いい…。」`,
      `${FRANKEN_NAME}は、大きな手で、城の門を、ギギギ…と開けた。`,
    );
    ev.c13bDown = { kind: 'franken', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
// ── ドラキュロン: マントで 顔を かくす（勝ち）──
function draculDown(b, body, ev) {
  const st = b.c13b;
  st.won = true;
  st.warn = false;
  st.daze = false;
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${DRACUL_NAME}「ま…まぶしい…！もう、やめてくれ…！」`,
      `${DRACUL_NAME}は、黒いマントで、さっと顔を隠した…！`,
      `${DRACUL_NAME}は、マントのかげで、小さくふるえている…。`,
    );
    ev.c13bDown = { kind: 'dracul', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c13bTurnStart(b, c, ev, stuck) {
  const st = b.c13b;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  if (st.kind === 'franken') {
    // ためすぎて しびれた つぎの 番: 休み
    if (st.stun) {
      st.stun = false;
      c.telegraph = STUN;
      return;
    }
    // 前ぶれの つぎ: いなずまハンマー
    if (st.warn) {
      c.telegraph = SMASH;
      return;
    }
    if (stuck) return;
    if (st.acts >= st.next) {
      st.acts = 0;
      st.next = c13bConf(c.species, b).bolt.every;
      c.telegraph = CHARGE;
      return;
    }
    st.acts++;
    return;
  }
  // ドラキュロン: こうもりの 間に 本体の 番が 来た … こうもりが 集まって もどる
  if (st.swarm) {
    c.telegraph = GATHER;
    return;
  }
  if (st.daze) {
    st.daze = false;
    c.telegraph = DAZE;
    return;
  }
  if (st.warn) {
    c.telegraph = BATS;
    return;
  }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c13bConf(c.species, b).cloak.every;
    c.telegraph = CLOAK;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c13bEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c13bCharge': charge(b, c, ev); return true;
    case 'c13bSmash': smash(b, c, ev); return true;
    case 'c13bStun': stun(b, c, ev); return true;
    case 'c13bCloak': cloak(b, c, ev); return true;
    case 'c13bBats': bats(b, c, ev); return true;
    case 'c13bGather': gather(b, c, ev); return true;
    case 'c13bDaze': daze(b, c, ev); return true;
    case 'c13bSuck': suck(b, c, eff, ev); return true;
    default: return false;
  }
}
function charge(b, c, ev) {
  const st = b.c13b;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13f_charge', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'franken' || st.won) {
    ev.lines.push(`${c.name}は、空を見上げている。`);
    return;
  }
  st.warn = true;
  st.charges++;
  ev.lines.push(`ゴロゴロ…ピシャーン！${FRANKEN_NAME}の頭のボルトに、雷が落ちた！`, '（大きな一撃が来るぞ！雷の技を当てれば、ためすぎて、しびれるかも…！）');
  ev.c13bCharge = { id: c.id };
  ev.warn = true;
  // ためて いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ 雷を 当てる ための 間）
  ev.atbAfter = -c13bConf(c.species, b).bolt.wait;
  ev.upd.push(c);
}
function smash(b, c, ev) {
  const st = b.c13b;
  ev.lines.length = 0;
  const targets = b.aliveAllies();
  ev.fx = { type: 'ability', anim: 'c13f_smash', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
  if (st?.kind !== 'franken' || !st.warn) {
    ev.lines.push(`${c.name}は、こぶしを、ぶんぶんふりまわした。`);
    return;
  }
  const cf = c13bConf(c.species, b);
  st.warn = false;
  st.smashes++;
  ev.lines.push(`${FRANKEN_NAME}は、雷をこめたこぶしを、地面にたたきつけた！`, 'いなずまハンマー！！');
  for (const t of targets) b.physHit(c, t, { mult: cf.bolt.mult, acc: 9 }, ev, 'phys');
  ev.c13bSmash = { id: c.id, n: targets.length };
  ev.warn = true;
  ev.upd.push(c);
}
function stun(b, c, ev) {
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13f_stun', actor: c.id, targets: [c.id], side: 'enemy' };
  ev.lines.push(`${c.name}は、体がしびれて、動けない！`);
  ev.c13bStun = { id: c.id };
  ev.upd.push(c);
}
function cloak(b, c, ev) {
  const st = b.c13b;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13d_cloak', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'dracul' || st.won) {
    ev.lines.push(`${c.name}は、マントのすそを、はらった。`);
    return;
  }
  st.warn = true;
  st.cloaks++;
  ev.lines.push(`${DRACUL_NAME}は、黒いマントを、大きく広げた…！`, '（こうもりの群れに、化けるつもりだ！）');
  ev.c13bCloak = { id: c.id };
  ev.warn = true;
  ev.atbAfter = -c13bConf(c.species, b).cloak.wait;
  ev.upd.push(c);
}
function bats(b, c, ev) {
  const st = b.c13b;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13d_bats', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'dracul' || !st.warn || st.won) {
    ev.lines.push(`${c.name}は、マントを、閉じた。`);
    return;
  }
  const cf = c13bConf(c.species, b);
  st.warn = false;
  st.swarm = true;
  st.swarms++;
  st.drainNow = 0;
  // 本体は ねらえない（砂に もぐった 魔物と おなじ … battle-ch4.js の hiddenFrom。砂の 前ぶれは 出さない）
  c.burrow = { warnAt: 1e9, warned: true };
  c.stance = null;
  c.chant = null;
  b.queue = b.queue.filter((q) => q.id !== c.id);
  ev.forceLast = true;
  // こうもり（はじめは 出す・2回め いこうは 同じ こうもりが また 出る）
  let list = batsOf(b);
  const hp = Math.max(1, Math.round(c.maxHp * cf.swarm.hp));
  if (!list.length) {
    list = b.addEnemies(Array(cf.swarm.n).fill(C13B_SWARM));
    for (const e of list) {
      e.c13bat = true;
      hide(e, '_b13b', b);
      if (cf.atk !== 1) e.dmgRate = cf.atk;
    }
    ev.joined = (ev.joined || []).concat(list.map((e) => pub(e)));
  }
  for (const e of list) {
    Object.assign(e, { alive: true, maxHp: hp, hp, atb: b.rng.float(0, 30), ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {}, recent: [] });
  }
  st.bats = list.map((e) => e.id);
  ev.lines.push(`バサバサバサッ！${DRACUL_NAME}の体が、こうもりの群れに変わった！`, '（伯爵の体には、攻撃が届かない！こうもりを、全体攻撃で、まとめてたおそう！）');
  ev.c13bBats = { id: c.id, bats: st.bats };
  ev.warn = true;
  // こうもりの 間は 本体の 番まで 長い（この 間に まとめて たおす。間に あわないと 集まって もどる）
  ev.atbAfter = -cf.swarm.wait;
  ev.upd.push(c, ...list);
}
function gather(b, c, ev) {
  const st = b.c13b;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13d_gather', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'dracul' || !st.swarm) {
    c.burrow = null;
    ev.lines.push(`${c.name}は、マントをひるがえした。`);
    return;
  }
  backToBody(b, ev, 'gather');
}
function daze(b, c, ev) {
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13d_daze', actor: c.id, targets: [c.id], side: 'enemy' };
  ev.lines.push(`${c.name}は、ふらふらして、動けない！`);
  ev.c13bDaze = { id: c.id };
  ev.upd.push(c);
}
// こうもりの「ちを すう」: 1人に 物理の ダメージ。与えた ぶん 本体が あとで 回復（集まって もどる 時）
function suck(b, c, eff, ev) {
  const st = b.c13b;
  ev.lines.length = 0;
  const foes = b.aliveAllies();
  const t = b.get(b.curCmd?.target);
  const tg = t?.alive && t.side === 'ally' ? t : foes[b.rng.int(0, Math.max(0, foes.length - 1))];
  ev.fx = { type: 'ability', anim: 'c13d_suck', actor: c.id, targets: tg ? [tg.id] : [], side: 'enemy' };
  if (!tg) return;
  ev.lines.push(`${c.name}が、${tg.name}にかみついて、ちをすった！`);
  const hp0 = tg.hp;
  b.physHit(c, tg, { mult: eff.mult ?? 0.55 }, ev, 'phys');
  const got = Math.max(0, hp0 - tg.hp);
  if (st?.kind === 'dracul' && st.swarm) {
    const cf = c13bConf(draculOf(b)?.species || c.species, b);
    st.drainNow = (st.drainNow || 0) + got * cf.swarm.drain;
    st.drained += got * cf.swarm.drain;
  }
  ev.c13bSuck = { id: c.id, t: tg.id, got };
}

// ───────────── 道具（battle-ch4.js の ch4ItemCheck・ch4UseItem から）─────────────
// 朝日のかけら（だいじな 物。A班の 先回りクエスト）: より道 2.0 の 先回りの わく（Q1）で つなぐ。
//   リーダーが 持って いると、戦いの はじめに b.prep（world/battles.js の applyPrep）… この 戦いで 1回 使える しるし。
//   こうもりの 間だけ、パーティーの だれでも「道具」から 使える（prepUse で 1回 へる。品は 消えない ＝ つぎの 戦いでも また 1回）
export const DAWN_PREP = QV_PREP.find((p) => p.item === DAWN)?.id || 'c1';
export const hasDawn = (b) => prepReady(b, DAWN_PREP);
export function c13bItemCheck(b, c, id) {
  if (id !== DAWN) return null;
  if (!b.c13b?.dawnUsed && !hasDawn(b)) return { ok: false, reason: '持っていない' };
  if (!dawnReady(b)) return { ok: false, reason: b.c13b?.dawnUsed ? 'この戦いでは、もう使った' : '今は使えない' };
  return { ok: true };
}
export function c13bUseItem(b, c, cmd, ev) {
  if (cmd.id !== DAWN) return false;
  ev.name = '朝日のかけら';
  ev.lines.push(`${c.name}は、朝日のかけらを、高くかかげた！`);
  ev.fx = { type: 'ability', anim: 'c13d_dawn', actor: c.id, targets: batsUp(b).map((x) => x.id), side: 'ally' };
  if (!dawnReady(b)) {
    ev.lines.push('しかし、何も起こらなかった！');
    return true;
  }
  if (!hasDawn(b)) {
    ev.lines.push('しかし道具が見つからなかった！');
    return true;
  }
  const st = b.c13b;
  st.dawnUsed = true;
  st.dawns++;
  const note = prepUse(b, DAWN_PREP);
  ev.lines.push('かけらから、まぶしい朝日の光が、あふれだした！');
  if (note) ev.lines.push(note);
  ev.c13bDawn = { id: c.id };
  backToBody(b, ev, 'dawn');
  // 伯爵は 朝日が にがて: 光の ダメージ（さいだいHP の swarm.dawnHit。HP 1 より 下には ならない）
  const body = draculOf(b);
  if (body?.alive) {
    const d = Math.max(0, Math.min(body.hp - 1, Math.round(body.maxHp * c13bConf(body.species, b).swarm.dawnHit)));
    body.hp -= d;
    ev.c13bDawn.dmg = d;
    post(ev).push(`朝日の光が、${DRACUL_NAME}を照らした！${DRACUL_NAME}に${d}のダメージ！`);
    // 朝日の 光が のこって、しばらく こうもりに 化けられない（つぎの マントを 広げるまで swarm.dawnRest 回 ぶん 長い）
    const cf = c13bConf(body.species, b);
    if (cf.swarm.dawnRest > 0) {
      st.acts = -cf.cloak.every * cf.swarm.dawnRest;
      post(ev).push('（朝日の光が、まだのこっている…。しばらく、こうもりに化けられない！）');
    }
    ev.results = ev.results || [];
    ev.results.push({ id: body.id, dmg: d });
  }
  return true;
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c13bDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c13b;
  if (!st || st.won) return dmg;
  if (st.kind === 'dracul' && t.c13bat) {
    // 1体の 攻撃では たおれない（HP 1 で ひらりと にげる）
    if (dmg >= t.hp && !wideNow(b, c)) {
      dmg = Math.max(0, t.hp - 1);
      if (ev && !ev.c13bDodge) {
        post(ev).push(`${t.name}は、ひらりと、にげた！（こうもりは、まとめてたおそう！）`);
        ev.c13bDodge = { id: t.id };
      }
    }
    return dmg;
  }
  if (t.id !== st.body) return dmg;
  // フランケボルト: 前ぶれの 間に 雷を 当てた … ためすぎて しびれる
  if (st.kind === 'franken' && st.warn && info?.element === 'bolt') overload(b, t, ev);
  // HP 1 で 止まる（たおさない）
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    if (st.kind === 'franken') frankenDown(b, t, ev);
    else draculDown(b, t, ev);
  }
  return dmg;
}
function overload(b, t, ev) {
  const st = b.c13b;
  st.warn = false;
  st.stun = true;
  st.stuns++;
  if (t.telegraph === SMASH) t.telegraph = null;
  if (!ev) return;
  post(ev).push(
    'バチバチバチッ！かみなりを、ためすぎた！',
    `${FRANKEN_NAME}は、しびれてしまった！（大きな一撃は、来ない！）`,
  );
  ev.c13bOver = { id: t.id };
  ev.warn = true;
  ev.upd.push(t);
}
// 今の 行動が 全体攻撃か（全体・グループの 技・合体技・ムチ・ブーメラン・魔法剣）
export function wideNow(b, c) {
  const cmd = b.actCmd;
  if (!cmd || b.cur?.id !== c?.id) return false;
  return isWideCmd(c, cmd);
}
export function isWideCmd(c, cmd) {
  if (!cmd) return false;
  if (cmd.type === 'attack') return WIDE.has(c?.reach || attackReach(c?.weaponCat));
  if (cmd.type === 'ability') return WIDE.has(ABILITIES[cmd.id]?.target);
  if (cmd.type === 'dual') return WIDE.has(DUAL_TECHS[cmd.id]?.target);
  if (cmd.type === 'mahouken') return WIDE.has(ABILITIES[cmd.spell]?.target);
  return false;
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c13bPlan(b, c, decide) {
  const st = b.c13b;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  if (st.kind === 'franken') {
    if (!chargeWarn(b)) return null;
    const cmd = base(b, c, decide);
    if (careCmd(b, cmd)) return cmd;
    // 知って いる 人: もう 2人が 雷の 技を えらんで いれば ふだん どおり
    const know = (c.knows9 ?? b.knowsCh9) === 'know';
    if (know && b.queue.filter((q) => q.cmd?.type === 'ability' && hasBolt(ABILITIES[q.cmd.id]?.effect)).length >= 2) return null;
    const body = frankenOf(b);
    const hit = boltHit(b, c, body);
    if (!hit) return null;
    st.autoBolt++;
    return hit;
  }
  if (!swarmOn(b)) return null;
  const cmd = base(b, c, decide);
  if (careCmd(b, cmd)) return cmd;
  if (isWideCmd(c, cmd) && hurts(cmd)) return cmd;
  const w = wideHit(b, c);
  st.autoWide++;
  if (w) return w;
  // 全体の 技が ない: こうもりを たたく（HP 1 まで へらす。とどめは だれかの 全体攻撃）
  const t = batsUp(b).slice().sort((x, y) => y.hp - x.hp)[0];
  if (cmd?.type === 'attack' || (cmd?.type === 'ability' && ABILITIES[cmd.id]?.target === 'enemy' && hurts(cmd))) return { ...cmd, target: t.id };
  return { type: 'attack', target: t.id };
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
// 攻撃の 行動か（戦う・敵に ダメージの 技）
const hurts = (cmd) => cmd?.type === 'attack' || cmd?.type === 'dual' || cmd?.type === 'mahouken' || (cmd?.type === 'ability' && FOES.has(ABILITIES[cmd.id]?.target) && ['phys', 'magic'].includes(prim(ABILITIES[cmd.id]).type));
// HP の へった 仲間（いちばん 少ない 人が さいだいHP の 2わり5分 いか）か、たおれた 仲間が いる
const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && a.hp / a.maxHp <= CARE_LOW);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};
// 雷の 技か（物理・呪文の どこかに 雷）
export const hasBolt = (e) => !!e && ((e.element === 'bolt' && ['phys', 'magic'].includes(e.type)) || (e.type === 'multi' && (e.parts || []).some(hasBolt)));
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
// 雷の 技で いちばん ダメージの 大きい もの（なければ null）
function boltHit(b, c, t) {
  if (!t?.alive) return null;
  let best = null;
  for (const id of c.abilities || []) {
    const a = ABILITIES[id];
    if (!a || !FOES.has(a.target) || !hasBolt(a.effect) || !ok(b, c, id)) continue;
    const d = est(b, c, t, prim(a).element === 'bolt' ? prim(a) : (a.effect.parts || []).find((p) => p.element === 'bolt') || prim(a));
    if (!best || d > best.d) best = { cmd: { type: 'ability', id, target: t.id }, d };
  }
  return best?.cmd || null;
}
// 全体の 技で こうもりみんなへの ダメージが いちばん 大きい もの（なければ null）
function wideHit(b, c) {
  const bats = batsUp(b);
  if (!bats.length) return null;
  let best = null;
  for (const id of c.abilities || []) {
    const a = ABILITIES[id];
    if (!a || !WIDE.has(a.target) || !['phys', 'magic'].includes(prim(a).type) || !ok(b, c, id)) continue;
    const d = bats.reduce((s, t) => s + Math.min(t.hp, est(b, c, t, prim(a))), 0);
    if (!best || d > best.d) best = { cmd: { type: 'ability', id, target: bats[0].id }, d };
  }
  if (WIDE.has(c.reach || attackReach(c.weaponCat))) {
    const d = bats.reduce((s, t) => s + Math.min(t.hp, est(b, c, t, { type: 'phys', mult: 0.7 })), 0);
    if (!best || d > best.d) best = { cmd: { type: 'attack', target: bats[0].id }, d };
  }
  return best?.cmd || null;
}
function base(b, c, decide) {
  b.c9Inner = true;
  try {
    return decide(b, c);
  } finally {
    b.c9Inner = false;
  }
}
// 知って いる 人の ねらい（フランケボルト … 本体 ／ ドラキュロン … こうもりの 間は HP の いちばん 多い こうもり・ふだんは 本体）
export function knowTarget(b) {
  const st = b.c13b;
  if (!st || st.won) return null;
  if (st.kind === 'dracul' && swarmOn(b)) return batsUp(b).slice().sort((x, y) => y.hp - x.hp)[0];
  const body = bodyOf(b);
  return body?.alive && !body.burrow ? body : null;
}
// しくみの 用が ある 間（シミュレーターの 知って いる 人は 合体技を しない）… この 幕は tools/sim-ch13.mjs の NEED9_HOOKS で 見る
export function c13bBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// フランケボルト: c13bKind 'franken'・charge13b（かみなりを ためて いる）・stun13b（しびれた）・sit13b（すわりこんだ）
// ドラキュロン（dawn13b … 朝日のかけら 2 使える・1 使った・0 ない）: c13bKind 'dracul'・cloak13b（マントを 広げた）・bats13b（こうもりの むれ … 本体は ねらえない）・daze13b（ふらふら）・hide13b（顔を かくした）・
//   batForm（こうもりの 間 true・本体に もどると false。F班の 曲が こうもりの 形に かわる）
// こうもり: c13bKind 'bat'
//   （曲の だんは F班の ふつうの しくみ … HP 半分で だん 1。しるしは 出さない）
export function c13bPub(c, b = c?._b13b) {
  const o = {};
  const st = b?.c13b;
  if (!st) return o;
  if (c.c13bat) {
    o.c13bKind = 'bat';
    return o;
  }
  if (c.id !== st.body) return o;
  if (st.kind === 'franken') {
    o.c13bKind = 'franken';
    o.charge13b = st.warn && !st.won ? 1 : 0;
    o.stun13b = (st.stun || c.telegraph === STUN) && !st.won ? 1 : 0;
    o.sit13b = st.won ? 1 : 0;
    return o;
  }
  o.c13bKind = 'dracul';
  o.cloak13b = st.warn && !st.won ? 1 : 0;
  o.bats13b = st.swarm && !st.won ? 1 : 0;
  o.batForm = !!(st.swarm && !st.won);
  // 朝日のかけら（2 … この 戦いで 使える・1 … 使った・0 … ない）。道具の 一覧で 光らせる（client/battle-c13b.js）
  o.dawn13b = st.dawnUsed ? 1 : prepReady(b, DAWN_PREP) ? 2 : 0;
  o.daze13b = (st.daze || c.telegraph === DAZE) && !st.won ? 1 : 0;
  o.hide13b = st.won ? 1 : 0;
  return o;
}
