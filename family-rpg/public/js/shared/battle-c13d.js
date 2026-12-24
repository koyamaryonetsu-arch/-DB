// 第4部 第2章 第4幕「四つの王の約束」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 14-3・さいごの「実装メモ（第2章 第4幕 B班 … 戦いと 品）」
//
// ・中ボス「ポケット団」さいごの 挑戦（monsters-c13d.js の c13d.kind 'pocket'）… ムーサ・コージ・ニャンジ（3体の 敵）
//   1. 3人が tool.first（その あと tool.every）回 動くと、つぎに 動く 1人が 前ぶれ（4つの 国の 道具を 1つ 出す。攻撃 しない。
//      道具を 持って いる 間は ゆっくり … つぎの 番まで tool.wait だけ 長い）。どの 道具かで 何を するか 分かる:
//      「大きなパンを出した」… 回復（3人の HP が もどる）／「ランプを掲げた」… 目くらまし（味方 みんなを まぼろしで 包む）／
//      「風車の羽を回した」… すばやさ（3人が はやく なる）／「水筒を振った」… 守り（3人の 守りが 上がる）
//   2. その 人の つぎの 番に、その 道具を 使う
//   3. 前ぶれの 間に、道具を 持った 人を 大きく へらす（前ぶれの 間に 当てた ダメージが その 人の さいだいHP の tool.drop）か、
//      目を 回させると、道具を 落として 使えない（しくみは これ 1つ）
//   4. 3人とも たおれない（HP 1 で 目を 回して 下がる）。3人 そろって 下がると 降参（にげない。勝ち）
// ・幕の ボス「ほしがりの影」（c13d.kind 'shadow'）… 1体
//   1. 本体が seal.first（その あと seal.every）回 動くと、つぎの 番は 前ぶれ「影が、約束のしるしに 手を のばした…」
//      （攻撃 しない。手を のばして いる 間は ゆっくり … つぎの 番まで seal.wait だけ 長い）
//   2. つぎの 本体の 番に しるしを 1つ うばって（水 → 実り → 明かり → 風 の じゅん）、その 国の 力を 使う（4つまで）:
//      水 … 本体の 番ごとに HP が seal.heal もどる・実り … 与える ダメージが seal.atk ばい・
//      明かり … 本体の 番ごとに 1人を まぼろしで 包む（seal.blind の 率）・風 … 速さが seal.spd ばい。
//      4つ とも うばった あとは、前ぶれの つぎの 番に しるしの 力を すいこんで HP が seal.full もどる
//   3. 前ぶれの 間に 味方が 当てた ダメージの 合計が さいだいHP の seal.stop に なると、手を はらいのけて しるしを 取りもどす
//      （うばう はずの しるしは とられない。もう うばった しるしが あれば、あたらしい 方から 1つ 取りもどす）。つぎの 番は ひるむ（何も しない）
//   4. HP が 1 に なると、うばった しるしを 落として、湖の 底へ にげる（たおさない。勝ち）
// ・スピカは かならず 出る（てらす・星のうた・第3部の ごほうび〈ながれ星 など〉も そのまま きく）
// ・戦いは、人が えらぶ 間 ずっと 待つ 形（b.tellAll）。b.mechBoss も 立てる（shared/ai.js の mechBoss）
// ・オート:
//   ポケット団 … 前ぶれの 間は だれでも（完全オートの 人・自動の 仲間も）道具を 持った 人を ねらう
//     （1体を ねらう 技・戦う は その 人へ。守る・強く する 技などは その 人への いちばん ダメージの 大きい 技に かえる。
//      HP の へった 仲間が いる 時の 回復・生き返りは そのまま）。ふだんは、知って いる 人は HP の いちばん 少ない 人
//   ほしがりの影 … 前ぶれの 間は だれでも 攻撃を 集める（守る・強く する 技などを いちばん ダメージの 大きい 技に かえる。
//     HP の へった 仲間が いる 時の 回復・生き返りは そのまま）
// ・人数で 合わせる（few・bare・solo・monK）は 第1幕〜第3幕と おなじ 数え方（battle-c10a.js の peopleOf10。魔物の 仲間は 半人ぶん）
import { counted } from './battle-count.js';
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { POCKET_NAME, MUSA_NAME, KOJI_NAME, NYANJI_NAME, SHADOW_NAME, C13D_TOOL_KINDS, C13D_SEALS } from './data/monsters-c13d.js';
import { TOOL, USE, REACH, STEAL, FLINCH } from './data/abilities-c13d.js';
import { pickPeople } from './battle-c9a.js';
import { peopleOf10 } from './battle-c10a.js';

export { TOOL, USE, REACH, STEAL, FLINCH };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);

// 4つの 国の 道具（ポケット団）… 出す 時の ことば・使う 時の ことば
export const TOOLS = {
  bread: { name: '大きなパン', kingdom: '食べ物の国', show: '大きなパンを出した', aim: 'パンで、回復するつもりだ', use: '大きなパンを、むしゃむしゃ食べた' },
  lamp: { name: 'ランプ', kingdom: '明かりの国', show: 'ランプを掲げた', aim: 'まぶしい光で、目くらましをするつもりだ', use: 'ランプを、ぴかーっと光らせた' },
  mill: { name: '風車の羽', kingdom: '風の国', show: '風車の羽を回した', aim: '風の力で、素早くなるつもりだ', use: '風車の羽を、びゅんびゅん回した' },
  flask: { name: '水筒', kingdom: '水の国', show: '水筒を振った', aim: '水のまくで、守りを固めるつもりだ', use: '水筒の水を、ぱしゃっとまいた' },
};
// 約束の しるし（ほしがりの影）… 名前と 力
export const SEALS = {
  water: { name: '水', power: '回復', line: '水のしるしの力で、影の体が、少しずつもどっていく！' },
  harvest: { name: '実り', power: '攻撃', line: '実りのしるしの力で、影の攻撃が、強くなった！' },
  light: { name: '明かり', power: '目くらまし', line: '明かりのしるしの力で、影が、まぶしい光を放つようになった！' },
  wind: { name: '風', power: '素早さ', line: '風のしるしの力で、影が、素早くなった！' },
};

// しかけの 数（人数で 合わせた もの）
export function c13dConf(species, b = null) {
  b = counted(b, '13d'); // 4人 そろうまで 仲間は 数えない
  const c = MONSTERS[species]?.c13d || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    pow: pick('pow', 1),
    tool: { first: 2, every: 3, wait: 260, drop: 0.25, heal: 0.2, blind: 0.55, agi: 1.5, def: 1.6, acts: 4, ...(c.tool || {}) },
    seal: powSeal({ first: 2, every: 3, wait: 300, stop: 0.07, heal: 0.03, atk: 1.2, blind: 0.5, spd: 1.2, full: 0.06, ...(c.seal || {}) }, pick('pow', 1)),
  };
}
// しるしの 力を 人数で 合わせる（pow … 1 で そのまま。少ない 人数では 弱く）
function powSeal(s, pow) {
  if (pow === 1) return s;
  return { ...s, heal: s.heal * pow, full: s.full * pow, blind: s.blind * pow, atk: 1 + (s.atk - 1) * pow, spd: 1 + (s.spd - 1) * pow };
}
export const c13dState = (b) => b?.c13d || null;
export const trioOf = (b) => (b?.c13d?.kind === 'pocket' ? b.enemies.filter((e) => e.c13dp) : []);
export const trioUp = (b) => trioOf(b).filter((e) => e.alive && !e.c13dp.out);
// 今 道具を 持って いる 人（前ぶれの 間）
export const holderOf = (b) => {
  const st = b?.c13d;
  if (st?.kind !== 'pocket' || st.won || !st.tool) return null;
  const e = b.get(st.tool);
  return e?.alive && !e.c13dp?.out ? e : null;
};
export const toolWarn = (b) => !!holderOf(b);
export const shadowOf = (b) => (b?.c13d?.kind === 'shadow' ? b.get(b.c13d.body) : null);
// しるしに 手を のばして いる（前ぶれの 間）か
export const reachWarn = (b) => !!(b?.c13d?.kind === 'shadow' && !b.c13d.won && b.c13d.warn && shadowOf(b)?.alive);
// 前ぶれの 間に 当てた ダメージの わりあい（0〜1。1 で 取りもどす）
export function retakeGauge(b) {
  const st = b?.c13d;
  const body = shadowOf(b);
  if (!st || st.kind !== 'shadow' || !body || !st.warn) return 0;
  return Math.min(1, st.warnDmg / stopNeed(b, body));
}
const stopNeed = (b, body) => Math.max(1, Math.round(body.maxHp * c13dConf(body.species, b).seal.stop));
// うばわれた しるしの 数（0〜4。F班の 曲 … 戦いの pub の stolenSeals）
export const stolenOf = (b) => (b?.c13d?.kind === 'shadow' ? b.c13d.seals.length : 0);
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);

function scale(e, cf) {
  if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
  if (cf.atk !== 1) e.dmgRate = cf.atk;
  hide(e, '_atk13d', e.dmgRate > 0 ? e.dmgRate : 1);
  hide(e, '_spd13d', e.speed > 0 ? e.speed : 1);
}

// ───────────── はじめ（battle-c9b.js の setupC9b から。setupC13c の あと）─────────────
// かえす 値: スピカを 出すか（ポケット団・ほしがりの影の 戦いは かならず）
export function setupC13d(b, lines) {
  const trio = b.enemies.filter((e) => MONSTERS[e.species]?.c13d?.kind === 'pocket');
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c13d?.kind === 'shadow');
  if (!trio.length && !body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  // 人が えらんで いる 間は、敵も 味方も 時間を 止める（前の 幕と おなじ）
  b.tellAll = true;
  if (trio.length) setupPocket(b, trio, lines);
  else setupShadow(b, body, lines);
  b.tell = c13dTell(b);
  return true;
}

function setupPocket(b, trio, lines) {
  const cf0 = c13dConf(trio[0].species, b);
  b.c13d = { kind: 'pocket', won: false, acts: 0, next: cf0.tool.first, tool: null, item: null, last: null, dealt: 0, outs: [], tools: 0, uses: 0, drops: 0, autoAim: 0, used: {} };
  for (const e of trio) {
    const cf = c13dConf(e.species, b);
    scale(e, cf);
    hide(e, '_b13d', b);
    e.c13dp = { role: cf.role, out: false };
  }
  lines.push(
    `${MUSA_NAME}「ちょっと、ちょっと！ここで会ったが、百年目よ！」`,
    `${KOJI_NAME}「4つの国で集めた、とっておきの道具を、見せてやる！」`,
    `${NYANJI_NAME}「四つのしるしは、ニャーたちが、いただくニャ！」`,
    '（道具を出した人を、すぐにねらおう！たくさんへらせば、道具を落とすかも！）',
  );
}

function setupShadow(b, body, lines) {
  const cf = c13dConf(body.species, b);
  scale(body, cf);
  hide(body, '_b13d', b);
  b.c13d = {
    kind: 'shadow', won: false, body: body.id, acts: 0, next: cf.seal.first, warn: false, warnDmg: 0, target: null, flinch: false, special: false,
    seals: [], reaches: 0, steals: 0, stops: 0, retakes: 0, healed: 0, blinds: 0, autoFocus: 0, maxSeals: 0,
  };
  lines.push(
    `${SHADOW_NAME}「ほしい…その、きらきらした、しるし…」`,
    `${SHADOW_NAME}「分け合う、なんて…いやだ…全部、ほしい…！」`,
    '（影がしるしに手を伸ばしたら、みんなで攻撃を集めよう！）',
  );
}

// ───────────── 今 前ぶれ中か（battle-tell.js の b.tell。battle-c9b.js の c9bTell から）─────────────
// ポケット団: 'tool' … 道具を 持って いる・'pocket' … いつも 待つ ／ ほしがりの影: 'reach' … 手を のばして いる・'shadow' … いつも 待つ
export function c13dTell(b) {
  const st = b?.c13d;
  if (!st || st.won) return null;
  if (st.kind === 'pocket') {
    if (!trioUp(b).length) return null;
    return holderOf(b) ? 'tool' : 'pocket';
  }
  if (!shadowOf(b)?.alive) return null;
  return st.warn ? 'reach' : 'shadow';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter。味方・敵 どちらも）─────────────
export function c13dAfter(b, c, ev) {
  const st = b.c13d;
  if (!st || st.won || !c || b.pendingEnd || b.over) return;
  if (st.kind === 'pocket') {
    for (const e of trioOf(b)) if (e.alive && e.c13dp.out) retreat(b, e, ev);
    return;
  }
  // ほしがりの影: ふつうの 行動の あとに、うばった しるしの 力（水 … 回復・明かり … 目くらまし）
  if (c.id !== st.body || !c.alive) return;
  if (st.special) {
    st.special = false;
    return;
  }
  if (!ev) return;
  const cf = c13dConf(c.species, b);
  if (st.seals.includes('water') && c.hp < c.maxHp) {
    const h = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.seal.heal));
    c.hp += h;
    st.healed += h;
    post(ev).push(`${SHADOW_NAME}は、水のしるしの力で、HPが${h}もどった！`);
    ev.c13dPower = { kind: 'water', heal: h };
    ev.upd.push(c);
  }
  if (st.seals.includes('light')) {
    const pool = freeAllies(b).filter((a) => !a.status?.blind);
    if (pool.length && b.rng.chance(cf.seal.blind)) {
      const t = b.rng.pick(pool);
      post(ev).push(`${SHADOW_NAME}の明かりのしるしが、ぎらりと光った！`);
      const tmp = { lines: post(ev), upd: ev.upd };
      if (b.tryStatus(c, t, { status: 'blind', chance: 1, turns: [2, 3], quiet: true }, tmp)) st.blinds++;
      ev.c13dPower = { kind: 'light', who: t.id };
    }
  }
}

// ── ポケット団: HP 1 に なった 人が 下がる ──
const OUT_SAY = {
  musa: [`${MUSA_NAME}「きゃーっ！目が、回る〜…！」`, `${MUSA_NAME}は、目を回して、ぺたんと座りこんだ！`],
  koji: [`${KOJI_NAME}「ぐはっ…！今日も、美しく、ない…！」`, `${KOJI_NAME}は、目を回して、ぺたんと座りこんだ！`],
  nyanji: [`${NYANJI_NAME}「ニャ、ニャンと〜…！」`, `${NYANJI_NAME}は、目を回して、ぺたんと座りこんだ！`],
};
function retreat(b, t, ev) {
  const st = b.c13d;
  const role = t.c13dp.role;
  if (st.tool === t.id) dropTool(b, t, ev, 'out');
  Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
  b.queue = b.queue.filter((q) => q.id !== t.id);
  b.killed.push(t.species);
  st.outs.push(role);
  if (!ev) return;
  ev.upd.push(t);
  const left = trioUp(b);
  post(ev).push(...(OUT_SAY[role] || [`${t.name}は、目を回して、座りこんだ！`]));
  ev.c13dOut = { id: t.id, role, left: left.length };
  ev.warn = true;
  if (!left.length) pocketDown(b, ev);
}
// ── ポケット団: 3人 そろって 下がると 降参（にげない）──
function pocketDown(b, ev) {
  const st = b.c13d;
  st.won = true;
  st.tool = null;
  if (ev) {
    post(ev).push(
      `${MUSA_NAME}「…まいったわ。降参よ、降参！」`,
      `${KOJI_NAME}「4つの国の道具を使っても、かなわないなんてな…」`,
      `${NYANJI_NAME}「にげる元気も、もう、ないニャ…」`,
      `${POCKET_NAME}の3人は、ぺたんと座りこんで、白いハンカチを、ふった。`,
    );
    ev.c13dDown = { kind: 'pocket' };
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
// ── ポケット団: 道具を 落とす（how … 'hit' 大きく へらした・'out' 目を 回した）──
function dropTool(b, t, ev, how) {
  const st = b.c13d;
  const item = st.item;
  if (t?.telegraph === USE) t.telegraph = null;
  st.tool = null;
  st.item = null;
  st.dealt = 0;
  st.drops++;
  if (!ev) return;
  const nm = TOOLS[item]?.name || '道具';
  post(ev).push(`${t?.name || POCKET_NAME}は、あわてて、${nm}を落とした！`, '（道具を、使わせずに、すんだ！）');
  ev.c13dDrop = { id: t?.id || null, item, how };
  ev.warn = true;
  if (t) ev.upd.push(t);
}

// ── ほしがりの影: 湖へ にげる（勝ち）──
function shadowDown(b, body, ev) {
  const st = b.c13d;
  st.won = true;
  st.warn = false;
  st.flinch = false;
  st.seals = [];
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${SHADOW_NAME}「う、うう…しるしが…手から、滑り落ちる…！」`,
      'うばわれていたしるしが、ころころと、ゆかに転がった！',
      `${SHADOW_NAME}は、すうっと細くなって、窓の外の湖へ、にげていった…！`,
    );
    ev.c13dDown = { kind: 'shadow', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c13dTurnStart(b, c, ev, stuck) {
  const st = b.c13d;
  if (!st || c.side === 'ally' || st.won || c.telegraph) return;
  if (st.kind === 'pocket') {
    if (!c.c13dp || c.c13dp.out) return;
    // 道具を 出した つぎの 番: 使う
    if (st.tool === c.id) {
      c.telegraph = USE;
      return;
    }
    if (stuck) return;
    // tool.first（その あと tool.every）回 動いたら、つぎに 動く 人が 道具を 出す
    if (!st.tool && st.acts >= st.next) {
      st.acts = 0;
      st.next = c13dConf(c.species, b).tool.every;
      c.telegraph = TOOL;
      return;
    }
    st.acts++;
    return;
  }
  if (c.id !== st.body) return;
  // 取りもどされた つぎの 番: ひるむ（何も しない）
  if (st.flinch) {
    st.flinch = false;
    c.telegraph = FLINCH;
    return;
  }
  // 前ぶれの つぎ: しるしを うばう
  if (st.warn) {
    c.telegraph = STEAL;
    return;
  }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c13dConf(c.species, b).seal.every;
    c.telegraph = REACH;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect の のこり。いちばん 先）─────────────
export function c13dEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c13dTool': showTool(b, c, ev); return true;
    case 'c13dUse': useTool(b, c, ev); return true;
    case 'c13dReach': reach(b, c, ev); return true;
    case 'c13dSteal': steal(b, c, ev); return true;
    case 'c13dFlinch': flinch(b, c, ev); return true;
    default: return false;
  }
}
function showTool(b, c, ev) {
  const st = b.c13d;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13p_tool', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'pocket' || st.won || !c.c13dp || st.tool) {
    ev.lines.push(`${c.name}は、袋の中を、ごそごそさがしている。`);
    return;
  }
  // 前と ちがう 道具（4つの 国の 道具から）
  const pool = C13D_TOOL_KINDS.filter((k) => k !== st.last);
  const item = pool[b.rng.int(0, pool.length - 1)];
  const T = TOOLS[item];
  st.tool = c.id;
  st.item = item;
  st.last = item;
  st.dealt = 0;
  st.tools++;
  ev.name = `${T.kingdom}の${T.name}`;
  // えんしゅつは 道具ごと（client/render/battlefx-c13d.js の c13p_tool_〜）
  ev.fx.anim = `c13p_tool_${item}`;
  ev.lines.push(`${c.name}が、${T.kingdom}の、${T.show}！`, `（${T.aim}！${c.name}をねらえ！たくさんへらせば、道具を落とすかも！）`);
  ev.c13dTool = { id: c.id, item };
  ev.warn = true;
  // 道具を 持って いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ ねらう ための 間）
  ev.atbAfter = -c13dConf(c.species, b).tool.wait;
  ev.upd.push(c);
}
function useTool(b, c, ev) {
  const st = b.c13d;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13p_use', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'pocket' || st.tool !== c.id || !st.item) {
    ev.lines.push(`${c.name}は、空っぽの手を、ぶんぶんふった。`);
    return;
  }
  const cf = c13dConf(c.species, b);
  const item = st.item;
  const T = TOOLS[item];
  st.tool = null;
  st.item = null;
  st.dealt = 0;
  st.uses++;
  st.used[item] = (st.used[item] || 0) + 1;
  ev.name = T.name;
  ev.fx.anim = `c13p_use_${item}`;
  ev.lines.push(`${c.name}は、${T.use}！`);
  const up = trioUp(b);
  if (item === 'bread') {
    for (const e of up) {
      const h = Math.min(e.maxHp - e.hp, Math.round(e.maxHp * cf.tool.heal));
      if (h <= 0) continue;
      e.hp += h;
      ev.lines.push(`${e.name}のHPが、${h}回復した！`);
    }
    ev.fx.targets = up.map((e) => e.id);
  } else if (item === 'lamp') {
    const ts = freeAllies(b);
    ev.fx = { type: 'ability', anim: `c13p_use_${item}`, actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
    for (const t of ts) b.tryStatus(c, t, { status: 'blind', chance: cf.tool.blind, turns: [2, 3] }, ev);
  } else if (item === 'mill') {
    for (const e of up) e.buffs.agi = { mult: cf.tool.agi, left: cf.tool.acts };
    ev.lines.push(`${POCKET_NAME}の3人の素早さが、ぐんと上がった！`);
    ev.fx.targets = up.map((e) => e.id);
  } else {
    for (const e of up) e.buffs.def = { mult: cf.tool.def, left: cf.tool.acts };
    ev.lines.push(`${POCKET_NAME}の3人の守りが、ぐんと上がった！`);
    ev.fx.targets = up.map((e) => e.id);
  }
  ev.c13dUse = { id: c.id, item };
  ev.warn = true;
  ev.upd.push(c, ...up);
}
function reach(b, c, ev) {
  const st = b.c13d;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13h_reach', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'shadow' || st.won) {
    ev.lines.push(`${c.name}は、ゆらゆらと、ゆれている。`);
    return;
  }
  st.special = true;
  st.warn = true;
  st.warnDmg = 0;
  st.target = C13D_SEALS.find((k) => !st.seals.includes(k)) || null;
  st.reaches++;
  ev.lines.push(
    `${SHADOW_NAME}が、約束のしるしに、手を伸ばした…！`,
    st.target ? `（${SEALS[st.target].name}のしるしを、ねらっている！その前に、みんなで攻撃を集めよう！）` : '（うばったしるしの力を、吸い込もうとしている！みんなで攻撃を集めよう！）',
  );
  ev.c13dReach = { id: c.id, seal: st.target };
  ev.warn = true;
  // 手を のばして いる 間は ゆっくり（つぎの 番まで 少し 長い ＝ 攻撃を 集める ための 間）
  ev.atbAfter = -c13dConf(c.species, b).seal.wait;
  ev.upd.push(c);
}
function steal(b, c, ev) {
  const st = b.c13d;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13h_steal', actor: c.id, targets: [c.id], side: 'enemy' };
  if (st?.kind !== 'shadow' || !st.warn) {
    ev.lines.push(`${c.name}は、空をつかんだ。`);
    return;
  }
  st.special = true;
  const cf = c13dConf(c.species, b);
  st.warn = false;
  st.warnDmg = 0;
  const seal = st.target;
  st.target = null;
  if (seal && !st.seals.includes(seal)) {
    st.seals.push(seal);
    st.steals++;
    st.maxSeals = Math.max(st.maxSeals, st.seals.length);
    applySeals(b, c);
    ev.fx.anim = `c13h_steal_${seal}`;
    ev.lines.push(`${SHADOW_NAME}は、${SEALS[seal].name}のしるしを、うばってしまった！`, SEALS[seal].line);
    ev.c13dSteal = { id: c.id, seal, n: st.seals.length };
  } else {
    const h = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.seal.full));
    c.hp += Math.max(0, h);
    st.healed += Math.max(0, h);
    ev.lines.push(`${SHADOW_NAME}は、4つのしるしの力を、ぐんぐんすいこんだ！`, h > 0 ? `${SHADOW_NAME}のHPが、${h}回復した！` : `${SHADOW_NAME}は、黒く、ふくらんだ！`);
    ev.c13dSteal = { id: c.id, seal: null, n: st.seals.length, heal: h };
  }
  ev.warn = true;
  ev.upd.push(c);
}
function flinch(b, c, ev) {
  const st = b.c13d;
  if (st) st.special = true;
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'c13h_flinch', actor: c.id, targets: [c.id], side: 'enemy' };
  ev.lines.push(`${c.name}は、はらわれた手を、ふるふるさせて、ひるんでいる…！`);
  ev.c13dFlinch = { id: c.id };
  ev.upd.push(c);
}
// うばった しるしの 力（実り … 攻撃・風 … 速さ。水と 明かりは 番ごと … c13dAfter）
function applySeals(b, body) {
  const st = b.c13d;
  const cf = c13dConf(body.species, b);
  body.dmgRate = (body._atk13d || 1) * (st.seals.includes('harvest') ? cf.seal.atk : 1);
  body.speed = (body._spd13d || 1) * (st.seals.includes('wind') ? cf.seal.spd : 1);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c13dDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c13d;
  if (!st || st.won) return dmg;
  void info;
  if (st.kind === 'pocket') {
    if (!t.c13dp) return dmg;
    if (t.c13dp.out) return 0;
    const out = dmg >= t.hp;
    // 前ぶれの 間に 道具を 持った 人に 当てた: 大きく へると 道具を 落とす（目を 回すと 落とす … retreat）
    if (st.tool === t.id) {
      st.dealt += Math.min(dmg, t.hp);
      if (!out && st.dealt >= t.maxHp * c13dConf(t.species, b).tool.drop) dropTool(b, t, ev, 'hit');
    }
    // たおれない（HP 1 → 目を 回して 下がる。下がるのは 行動の あと … c13dAfter）
    if (out) {
      dmg = Math.max(0, t.hp - 1);
      t.c13dp.out = true;
    }
    return dmg;
  }
  if (t.id !== st.body) return dmg;
  // 前ぶれの 間に 当てた ダメージ（取りもどす ための 合計）
  if (st.warn) {
    st.warnDmg += dmg;
    if (st.warnDmg >= stopNeed(b, t)) retake(b, t, ev);
  }
  // HP 1 で 止まる → 湖へ にげる（勝ち）
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    shadowDown(b, t, ev);
  }
  return dmg;
}
function retake(b, t, ev) {
  const st = b.c13d;
  st.warn = false;
  st.warnDmg = 0;
  st.target = null;
  st.flinch = true;
  st.stops++;
  if (t.telegraph === STEAL) t.telegraph = null;
  const back = st.seals.length ? st.seals.pop() : null;
  if (back) {
    st.retakes++;
    applySeals(b, t);
  }
  if (!ev) return;
  post(ev).push(`${SHADOW_NAME}の手を、はらいのけた！（しるしは、うばわれなかった！）`);
  if (back) post(ev).push(`うばわれていた${SEALS[back].name}のしるしも、取り戻した！（${SEALS[back].power}の力が、消えた！）`);
  ev.c13dRetake = { id: t.id, back, n: st.seals.length };
  ev.warn = true;
  ev.upd.push(t);
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c13dPlan(b, c, decide, bestHit) {
  const st = b.c13d;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know';
  if (st.kind === 'shadow') {
    if (!reachWarn(b)) return null;
    const body = shadowOf(b);
    const cmd = base(b, c, decide);
    const out = focusPlan(b, c, cmd, body, bestHit);
    if (out !== cmd) st.autoFocus++;
    return out;
  }
  const h = holderOf(b);
  if (h) {
    const cmd = base(b, c, decide);
    const out = focusPlan(b, c, cmd, h, bestHit);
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
// 前ぶれの 間: その 敵を ねらう（1体を ねらう 技・戦う は その 敵へ。全体の 技・合体技は そのまま。攻撃で ない 行動は ダメージの 大きい 技に）
function focusPlan(b, c, cmd, g, bestHit) {
  if (!g?.alive) return cmd;
  if (careCmd(b, cmd)) return cmd;
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (hurts(cmd)) {
    if (cmd.type === 'attack') return cmd.target === g.id ? cmd : { type: 'attack', target: g.id };
    if (cmd.type === 'ability' && a?.target === 'enemy') return cmd.target === g.id ? cmd : { ...cmd, target: g.id };
    // 全体・グループの 技・合体技は その 敵にも 当たる
    if (cmd.type === 'ability' && a?.target === 'enemies') return cmd;
    if (cmd.type === 'dual') return cmd;
    // グループの 技は その 敵の 名前の グループに 当たる 時だけ
    if (cmd.type === 'ability' && a?.target === 'group' && (cmd.target === g.id || b.get(cmd.target)?.species === g.species)) return cmd;
  }
  return (bestHit && bestHit(b, c, g)) || { type: 'attack', target: g.id };
}
// 知って いる 人の ねらい（ポケット団 … 道具を 持った 人・いなければ HP の いちばん 少ない 人 ／ ほしがりの影 … 本体）
export function knowTarget(b) {
  const st = b.c13d;
  if (!st || st.won) return null;
  if (st.kind === 'shadow') return shadowOf(b)?.alive ? shadowOf(b) : null;
  const h = holderOf(b);
  if (h) return h;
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
// しくみの 用が ある 間（シミュレーターの 知って いる 人は 合体技を しない）… この 幕は tools/sim-ch13.mjs の NEED9_HOOKS で 見る
export function c13dBusy(b) {
  void b;
  return false;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// ポケット団: c13dKind 'pocket'・role13d（'musa'|'koji'|'nyanji'）・tool13d（持って いる 道具 'bread'|'lamp'|'mill'|'flask'。ない 時 ''）・out13d（座りこんだ）
// ほしがりの影: c13dKind 'shadow'・reach13d（手を のばして いる）・gauge13d（取りもどす までの 0〜1）・seal13d（ねらって いる しるし）・
//   seals13d（うばった しるし。'water,harvest' の 形）・flinch13d（ひるんで いる）・flee13d（湖へ にげた）・
//   stolenSeals（うばった しるしの 数 0〜4 … F班の 曲が だんだん 重く なる）
export function c13dPub(c, b = c?._b13d) {
  const o = {};
  const st = b?.c13d;
  if (!st) return o;
  if (st.kind === 'pocket') {
    if (!c.c13dp) return o;
    o.c13dKind = 'pocket';
    o.role13d = c.c13dp.role;
    o.tool13d = st.tool === c.id && c.alive && !st.won ? st.item || '' : '';
    o.out13d = c.c13dp.out || !c.alive ? 1 : 0;
    return o;
  }
  if (c.id !== st.body) return o;
  o.c13dKind = 'shadow';
  o.reach13d = st.warn && !st.won ? 1 : 0;
  o.gauge13d = o.reach13d ? Math.round(retakeGauge(b) * 100) / 100 : 0;
  o.seal13d = o.reach13d ? st.target || '' : '';
  o.seals13d = st.won ? '' : st.seals.join(',');
  o.flinch13d = (st.flinch || c.telegraph === FLINCH) && !st.won ? 1 : 0;
  o.flee13d = st.won ? 1 : 0;
  o.stolenSeals = st.won ? 0 : st.seals.length;
  return o;
}
