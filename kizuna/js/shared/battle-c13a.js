// 第4部 第2章 第1幕「食べ物の国」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 11-3・さいごの「実装メモ（第2章 第1幕 B班 … 戦いと 品）」
//
// ・中ボス「つまみぐい 3きょうだい」（monsters-c13a.js の c13a.kind 'snack'）… パック・モグ・ペロ（3びき）
//   1. 3びきが eat.first（その あと eat.every）回 動くと、つぎに 動く 子（HP が eat.hurt より へって いる 子）が 前ぶれ
//      「パンの山に、手をのばした…」（攻撃 しない。手を のばして いる 間は ゆっくり … つぎの 番まで eat.wait だけ 長い）
//   2. その 子の つぎの 番に パンを 食べる（HP が その 子の さいだいHP の eat.heal 回復）
//   3. 前ぶれの 間に、その 子に 攻撃を 当てると（ダメージ 1 いじょう）、パンを 落として 食べるのを 止める（しくみは これ 1つ）
//   4. 3びきとも たおれない（HP 1 で おなかを かかえて にげて いく）。3びき そろって にげると 勝ち
// ・幕の ボス「みどりの グリンチョ」（c13a.kind 'grincho'）… 1体
//   1. 本体が feast.first（その あと feast.every）回 動くと、つぎの 番は 前ぶれ「ごちそうの山を、ぜんぶ抱えあげた！」
//      （攻撃 しない。抱えて いる 間は ゆっくり … つぎの 番まで feast.wait だけ 長い）
//   2. つぎの 本体の 番に ごちそうの 山を 投げる（みんなに 物理の 大きな ダメージ ＝ feast.mult）
//   3. 前ぶれの 間に「防御」か 守りの 技（守りを 上げる・かばう）を した 人は、ダメージが feast.guardCut ばい（大きく へる。
//      防御は もとからの 半分も かかる）。前ぶれの 時に もう 身を 守って いた 人も 入る（しくみは これ 1つ）
//   4. HP が 1 に なると すわりこんで ないて しまう（たおさない。勝ち）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート:
//   3きょうだい … 前ぶれの 間は だれでも（完全オートの 人・自動の 仲間も）手を のばした 子を ねらう（1体を ねらう 技・戦う は その 子へ。
//     守る・強く する 技などは その 子への いちばん ダメージの 大きい 技に かえる。HP の へった 仲間が いる 時の 回復・生き返りは そのまま）。
//     ふだんは、知って いる 人は HP の いちばん 少ない 子（完全オート・自動の 仲間は ふつうの オート）
//   グリンチョ … 前ぶれの 間は だれでも（完全オートの 人・自動の 仲間も）まだ 守って いなければ 身を 守る（回復・生き返りは そのまま）。
//     知って いる 人は、みんなの 守りを 上げる 技が あれば 先に それ（1回で みんな 守れる）
// ・人数で 合わせる（few・bare・solo・monK）は 第1章と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { MONSTERS } from './data/monsters.js?v=a6da5a1da926';
import { ABILITIES } from './data/abilities.js?v=a6da5a1da926';
import { PACK_NAME, MOG_NAME, PERO_NAME, SNACK_NAME, GRINCHO_NAME } from './data/monsters-c13a.js?v=a6da5a1da926';
import { REACH, EAT, LIFT, THROW } from './data/abilities-c13a.js?v=a6da5a1da926';
import { canUse } from './ai.js?v=a6da5a1da926';
import { pickPeople } from './battle-c9a.js?v=a6da5a1da926';
import { peopleOf10 } from './battle-c10a.js?v=a6da5a1da926';

export { REACH, EAT, LIFT, THROW };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const NAME_OF = { pack: PACK_NAME, mog: MOG_NAME, pero: PERO_NAME };

// しかけの 数（人数で 合わせた もの）
export function c13aConf(species, b = null) {
  const c = MONSTERS[species]?.c13a || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    eat: { first: 3, every: 3, wait: 140, heal: 0.4, hurt: 0.9, ...(c.eat || {}) },
    feast: { first: 2, every: 4, wait: 450, mult: 1.35, guardCut: 0.35, ...(c.feast || {}) },
  };
}
export const c13aState = (b) => b?.c13a || null;
export const snacksOf = (b) => (b?.c13a?.kind === 'snack' ? b.enemies.filter((e) => e.c13s) : []);
export const snacksUp = (b) => snacksOf(b).filter((e) => e.alive && !e.c13s.out);
// 今 パンの 山に 手を のばして いる 子
export const reacherOf = (b) => {
  const st = b?.c13a;
  if (st?.kind !== 'snack' || st.won || !st.reach) return null;
  const e = b.get(st.reach);
  return e?.alive && !e.c13s?.out ? e : null;
};
export const reachWarn = (b) => !!reacherOf(b);
export const grinchoOf = (b) => (b?.c13a?.kind === 'grincho' ? b.get(b.c13a.body) : null);
// ごちそうを 抱えあげて いる（前ぶれの 間）か
export const feastWarn = (b) => !!(b?.c13a?.kind === 'grincho' && !b.c13a.won && b.c13a.warn && grinchoOf(b)?.alive);
// 前ぶれの 間に 守った 人か（投げる 時に へる）
export const guardedNow = (b, a) => !!(b?.c13a?.guard?.includes(a?.id) || a?.defending);

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC12d の あと）─────────────
// かえす 値: スピカを 出すか（3きょうだい・グリンチョの 戦いは かならず）
export function setupC13a(b, lines) {
  const snacks = b.enemies.filter((e) => MONSTERS[e.species]?.c13a?.kind === 'snack');
  const gr = b.enemies.find((e) => MONSTERS[e.species]?.c13a?.kind === 'grincho');
  if (!snacks.length && !gr) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  if (snacks.length) setupSnack(b, snacks, lines);
  else setupGrincho(b, gr, lines);
  b.tell = c13aTell(b);
  return true;
}

function setupSnack(b, snacks, lines) {
  const cf0 = c13aConf(snacks[0].species, b);
  b.c13a = { kind: 'snack', won: false, acts: 0, next: cf0.eat.first, reach: null, reaches: 0, eats: 0, stops: 0, healed: 0, outs: [], autoAim: 0 };
  for (const e of snacks) {
    const cf = c13aConf(e.species, b);
    scale(e, cf);
    hide(e, '_b13a', b);
    e.c13s = { role: cf.role, out: false };
  }
  lines.push(
    `${PACK_NAME}「だれだ、だれだ！ここは、おれたちの食料庫だぞ！」`,
    `${MOG_NAME}「もぐもぐ…。パンは、絶対、渡さないぞ〜」`,
    `${PERO_NAME}「グリンチョのおやぶんに、言いつけてやる〜！」`,
    `（${SNACK_NAME}は、パンの山に手を伸ばして、食べると元気になる！手を伸ばした子をねらおう！）`,
  );
}

function setupGrincho(b, body, lines) {
  const cf = c13aConf(body.species, b);
  scale(body, cf);
  hide(body, '_b13a', b);
  b.c13a = {
    kind: 'grincho', won: false, body: body.id, acts: 0, next: cf.feast.first, warn: false, guard: [],
    lifts: 0, throws: 0, hits: 0, guarded: 0, skillGuards: 0, autoGuard: 0,
  };
  lines.push(
    `${GRINCHO_NAME}「ケッケッケ！ここのごちそうは、全部、オレさまのものだ！」`,
    `${GRINCHO_NAME}「まつりだの、ごちそうだの…。にぎやかなのは、だいっきらいなんだよ！」`,
    `（${GRINCHO_NAME}がごちそうの山を抱えあげたら、すぐに身を守ろう！）`,
  );
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// 3きょうだい: 'reach' … パンに 手を のばして いる・'snack' … いつも 待つ ／ グリンチョ: 'feast' … ごちそうを 抱えあげた・'grincho' … いつも 待つ
export function c13aTell(b) {
  const st = b?.c13a;
  if (!st || st.won) return null;
  if (st.kind === 'snack') {
    if (!snacksUp(b).length) return null;
    return reacherOf(b) ? 'reach' : 'snack';
  }
  if (!grinchoOf(b)?.alive) return null;
  return st.warn ? 'feast' : 'grincho';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter。味方・敵 どちらも）─────────────
export function c13aAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c13a;
  if (!st || st.won || !c || b.pendingEnd || b.over) return;
  if (st.kind === 'snack') {
    for (const e of snacksOf(b)) if (e.alive && e.c13s.out) runAway(b, e, ev);
    return;
  }
  // グリンチョ: 前ぶれの 間に 守った 人を おぼえる（防御・守りを 上げる 技・かばう）
  if (!st.warn || c.side !== 'ally') return;
  const ts = guardTargets(b, c, cmd);
  for (const t of ts) if (t?.alive && !st.guard.includes(t.id)) st.guard.push(t.id);
  if (ts.length && cmd?.type === 'ability') st.skillGuards++;
}
// その 行動で 守った 人（防御 … 自分・守りを 上げる 技 … かけた 相手・かばう … 自分と かばった 相手）
export function guardTargets(b, c, cmd) {
  if (cmd?.type === 'defend') return [c];
  if (cmd?.type !== 'ability') return [];
  const a = ABILITIES[cmd.id];
  if (!isGuardSkill(a)) return [];
  if (a.target === 'allies' || a.target === 'all') return b.aliveAllies();
  if (a.target === 'ally') return [c, b.get(cmd.target)].filter(Boolean);
  return [c];
}
export const isGuardSkill = (a) => {
  const e = prim(a);
  return !!a && ((e.type === 'buff' && e.stat === 'def') || e.type === 'cover' || e.type === 'teShield');
};

// ── 3きょうだい: HP 1 に なった 子が にげる ──
function runAway(b, t, ev) {
  const st = b.c13a;
  const role = t.c13s.role;
  if (st.reach === t.id) st.reach = null;
  Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
  b.queue = b.queue.filter((q) => q.id !== t.id);
  // たおした 数に 入れる（経験値・お金・小さな メダル）
  b.killed.push(t.species);
  st.outs.push(role);
  ev.upd.push(t);
  const left = snacksUp(b);
  if (!left.length) return snackDown(b, ev);
  const say = {
    pack: [`${PACK_NAME}「お、覚えてろ〜っ！」`, `${PACK_NAME}は、おなかをかかえて、にげていった！`],
    mog: [`${MOG_NAME}「もう、食べられないよ〜…」`, `${MOG_NAME}は、ころころと、にげていった！`],
    pero: [`${PERO_NAME}「ひ〜ん！おやぶ〜ん！」`, `${PERO_NAME}は、ちょろちょろと、にげていった！`],
  }[role] || [`${t.name}は、にげていった！`];
  post(ev).push(...say);
  ev.c13aOut = { id: t.id, role, left: left.length };
  ev.warn = true;
}
function snackDown(b, ev) {
  const st = b.c13a;
  st.won = true;
  st.reach = null;
  post(ev).push(
    `${SNACK_NAME}は、みんな、森のほうへ、にげていった…。`,
    '（食料庫のパンは、ぶじだった！）',
  );
  ev.c13aDown = { kind: 'snack' };
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ── グリンチョ: すわりこんで なく（勝ち）──
function grinchoDown(b, body, ev) {
  const st = b.c13a;
  st.won = true;
  st.warn = false;
  st.guard = [];
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${GRINCHO_NAME}は、ぺたんと、その場に座りこんだ…。`,
      `${GRINCHO_NAME}「う…うう…。うわあああん！」`,
      `${GRINCHO_NAME}は、大つぶのなみだをこぼして、ないてしまった…！`,
    );
    ev.c13aDown = { kind: 'grincho', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c13aTurnStart(b, c, ev, stuck) {
  const st = b.c13a;
  if (!st || c.side === 'ally' || st.won || c.telegraph) return;
  if (st.kind === 'snack') {
    if (!c.c13s || c.c13s.out) return;
    // 手を のばした つぎの 番: パンを 食べる
    if (st.reach === c.id) {
      c.telegraph = EAT;
      return;
    }
    if (stuck) return;
    const cf = c13aConf(c.species, b);
    // eat.first（その あと eat.every）回 動いたら、HP の へった 子が パンの 山に 手を のばす（攻撃 しない）
    if (!st.reach && st.acts >= st.next && c.hp < c.maxHp * cf.eat.hurt) {
      st.acts = 0;
      st.next = cf.eat.every;
      c.telegraph = REACH;
      return;
    }
    st.acts++;
    return;
  }
  if (c.id !== st.body) return;
  // 前ぶれの つぎ: ごちそうの 山を 投げる
  if (st.warn) {
    c.telegraph = THROW;
    return;
  }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c13aConf(c.species, b).feast.every;
    c.telegraph = LIFT;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c13aEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c13aReach': reach(b, c, ev); return true;
    case 'c13aEat': eat(b, c, ev); return true;
    case 'c13aLift': lift(b, c, ev); return true;
    case 'c13aThrow': throwFeast(b, c, ev); return true;
    default: return false;
  }
}
function reach(b, c, ev) {
  const st = b.c13a;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13s_reach', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'snack' || st.won || !c.c13s) {
    ev.lines.push(`${c.name}は、きょろきょろしている。`);
    return;
  }
  st.reach = c.id;
  st.reaches++;
  ev.lines.push(`${c.name}は、パンの山に、手を伸ばした…！`, `（パンを食べるつもりだ！${c.name}をねらって、止めよう！）`);
  ev.c13aReach = { id: c.id, role: c.c13s.role };
  ev.warn = true;
  // 手を のばして いる 間は ゆっくり（つぎの 番まで 少し 長い）
  ev.atbAfter = -c13aConf(c.species, b).eat.wait;
  ev.upd.push(c);
}
function eat(b, c, ev) {
  const st = b.c13a;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13s_eat', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'snack' || st.reach !== c.id) {
    ev.lines.push(`${c.name}は、おなかを、ぐうっと鳴らした。`);
    return;
  }
  const cf = c13aConf(c.species, b);
  st.reach = null;
  st.eats++;
  const heal = Math.max(0, Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.eat.heal)));
  c.hp += heal;
  st.healed += heal;
  ev.lines.push(
    `${c.name}は、パンを、むしゃむしゃと食べた！`,
    heal > 0 ? `${c.name}のHPが、${heal}回復した！` : `${c.name}は、おなかいっぱいだ！`,
  );
  ev.c13aEat = { id: c.id, heal };
  ev.warn = true;
  ev.upd.push(c);
}
function lift(b, c, ev) {
  const st = b.c13a;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13g_lift', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'grincho' || st.won) {
    ev.lines.push(`${c.name}は、ごちそうの山を、見つめている。`);
    return;
  }
  st.warn = true;
  st.lifts++;
  // もう 身を 守って いる 人は 入る
  st.guard = b.aliveAllies().filter((a) => a.defending).map((a) => a.id);
  ev.lines.push(`${GRINCHO_NAME}は、ごちそうの山を、全部抱えあげた！`, '（投げつけてくるぞ！すぐに、身を守ろう！）');
  ev.c13aLift = { id: c.id };
  ev.warn = true;
  // 抱えあげて いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ 身を 守る ための 間）
  ev.atbAfter = -c13aConf(c.species, b).feast.wait;
  ev.upd.push(c);
}
function throwFeast(b, c, ev) {
  const st = b.c13a;
  ev.lines.length = 0;
  const targets = b.aliveAllies();
  ev.fx = { type: 'ability', anim: 'c13g_throw', actor: c.id, targets: targets.map((x) => x.id), side: 'enemy' };
  if (st?.kind !== 'grincho' || !st.warn) {
    ev.lines.push(`${c.name}は、袋を、ぶんぶんふりまわした。`);
    return;
  }
  const cf = c13aConf(c.species, b);
  st.warn = false;
  st.throws++;
  ev.lines.push(`${GRINCHO_NAME}は、ごちそうの山を、ドドーンと投げつけた！`);
  const kept = [];
  for (const t of targets) {
    const g = guardedNow(b, t);
    if (g) {
      kept.push(t.id);
      st.guarded++;
    }
    st.hits++;
    b.physHit(c, t, { mult: cf.feast.mult * (g ? cf.feast.guardCut : 1), acc: 9 }, ev, 'phys');
  }
  if (kept.length) post(ev).push(`${kept.map((id) => b.get(id)?.name).join('と')}は、身を守って、ごちそうを受け止めた！`);
  st.guard = [];
  ev.c13aThrow = { id: c.id, kept, n: targets.length };
  ev.warn = true;
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c13aDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c13a;
  if (!st || st.won) return dmg;
  if (st.kind === 'snack') {
    if (!t.c13s) return dmg;
    if (t.c13s.out) return 0;
    // 手を のばした 子に 当てた: パンを 落とす
    if (st.reach === t.id) stopEat(b, t, ev);
    // たおれない（HP 1 → にげる。にげるのは 行動の あと … c13aAfter）
    if (dmg >= t.hp) {
      dmg = Math.max(0, t.hp - 1);
      t.c13s.out = true;
    }
    return dmg;
  }
  if (t.id !== st.body) return dmg;
  // HP 1 で 止まる → すわりこむ（勝ち）
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    grinchoDown(b, t, ev);
  }
  return dmg;
}
function stopEat(b, t, ev) {
  const st = b.c13a;
  st.reach = null;
  st.stops++;
  if (t.telegraph === EAT) t.telegraph = null;
  if (!ev) return;
  if (!ev.c13aStop) {
    post(ev).push(
      `${t.name}は、びっくりして、パンを落とした！`,
      `${t.name}「あ〜っ！ぼくのパンが〜！」（食べるのを止めた！）`,
    );
  }
  ev.c13aStop = { id: t.id };
  ev.warn = true;
  ev.upd.push(t);
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c13aPlan(b, c, decide, bestHit) {
  const st = b.c13a;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know';
  if (st.kind === 'grincho') {
    if (!feastWarn(b)) return null;
    const out = guardPlan(b, c, decide, know);
    if (out) st.autoGuard++;
    return out;
  }
  const r = reacherOf(b);
  if (r) {
    const cmd = base(b, c, decide);
    const out = focusPlan(b, c, cmd, r, bestHit);
    if (out !== cmd) st.autoAim++;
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
// HP の へった 仲間（いちばん 少ない 人が さいだいHP の 2わり5分 いか）か、たおれた 仲間が いる
const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && a.hp / a.maxHp <= CARE_LOW);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};
// 3きょうだいの 前ぶれの 間: 手を のばした 子を ねらう
function focusPlan(b, c, cmd, r, bestHit) {
  if (careCmd(b, cmd)) return cmd;
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (hurts(cmd)) {
    if (cmd.type === 'attack') return { type: 'attack', target: r.id };
    if (cmd.type === 'ability' && a?.target === 'enemy') return { ...cmd, target: r.id };
    // 全体・グループの 技・合体技は その子にも 当たる
    if (cmd.type !== 'ability' || a?.target !== 'group' || b.get(cmd.target)?.species === r.species) return cmd;
  }
  return (bestHit && bestHit(b, c, r)) || { type: 'attack', target: r.id };
}
// グリンチョの 前ぶれの 間: 身を 守る
function guardPlan(b, c, decide, know) {
  const st = b.c13a;
  if (st.guard.includes(c.id)) return null;
  const cmd = base(b, c, decide);
  if (careCmd(b, cmd)) return cmd;
  if (guardTargets(b, c, cmd).includes(c)) return cmd;
  // 知って いる 人: みんなの 守りを 上げる 技が あれば（まだ 守って いない 人が 2人 いじょう）
  if (know) {
    const open = b.aliveAllies().filter((x) => !guardedNow(b, x)).length;
    if (open >= 2) {
      const id = (c.abilities || []).find((x) => {
        const a = ABILITIES[x];
        return a && isGuardSkill(a) && (a.target === 'allies' || a.target === 'all') && !a.noAuto && !c.autoOff?.includes(x) && canUse(b, c, x) && b.validate(c, { type: 'ability', id: x }).ok;
      });
      if (id) return { type: 'ability', id };
    }
  }
  return { type: 'defend' };
}
// 知って いる 人の ねらい（3きょうだい … 手を のばした 子・いなければ HP の いちばん 少ない 子 ／ グリンチョ … 本体）
export function knowTarget(b) {
  const st = b.c13a;
  if (!st || st.won) return null;
  if (st.kind === 'grincho') return grinchoOf(b)?.alive ? grinchoOf(b) : null;
  const r = reacherOf(b);
  if (r) return r;
  const up = snacksUp(b);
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
export function c13aBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// 3きょうだい: c13aKind 'snack'・role13a（'pack'|'mog'|'pero'）・reach13a（パンに 手を のばして いる）・out13a（にげた）
// グリンチョ: c13aKind 'grincho'・lift13a（ごちそうを 抱えあげて いる）・sit13a（すわりこんだ）
//   （曲の だんは F班の ふつうの しくみ … HP 半分で だん 1。しるしは 出さない）
export function c13aPub(c, b = c?._b13a) {
  const o = {};
  const st = b?.c13a;
  if (!st) return o;
  if (st.kind === 'snack') {
    if (!c.c13s) return o;
    o.c13aKind = 'snack';
    o.role13a = c.c13s.role;
    o.reach13a = st.reach === c.id && c.alive && !st.won ? 1 : 0;
    o.out13a = c.c13s.out || !c.alive ? 1 : 0;
    return o;
  }
  if (c.id !== st.body) return o;
  o.c13aKind = 'grincho';
  o.lift13a = st.warn && !st.won ? 1 : 0;
  o.sit13a = st.won ? 1 : 0;
  return o;
}
void NAME_OF;
