// 第4部 第3章 第2幕「五つめの国」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 17-3・さいごの「実装メモ（第3章 第2幕 B班 … 戦いと 品）」。数は data/monsters-c14b.js の c14b
//
// ・中ボス「金の卵の大ガチョウ」（c14b.kind 'goose'）
//   1. 本体が egg.first（その あと egg.every）回 動くと、つぎの 番は 前ぶれ「おしりを、ふりはじめた」→ その つぎの 番に 卵を 1つ 産む（egg.max まで。いっぱいなら 前ぶれも ない）
//   2. 卵は 全体・グループの 攻撃では われない（noArea）。ねらって 1回 なぐると 消える
//   3. 本体の 番が egg.hatch 回 すぎると ひなに かわる。ひなは 自分の 番ごとに さわぐ（みんなに noise・本体の 力 cheer 倍〈1つだけ〉）。ひなは cries 回 さわぐと ねむる・ねらって なぐると 1回で にげる
//   4. HP が 1 に なると 座りこむ（勝ち）。まだ かえって いない 卵の 数だけ 金の卵を もらう（b.prizes。world/battles.js が くばる）
// ・幕の ボス「ドン・ガリガン」（c14b.kind 'giant'）
//   1. 前ぶれ「○○を、手に取った！」→ つぎの 番: なべ（みんな）・さじ（名前の 1人）・まめ（だれかに 何回も）。続けて 同じ 物は 取らない
//   2. HP が plate.at を 切った あとの 番に 大皿を かばう（plate.turns 番。攻撃 しない）。この 間に 敵を ねらう 行動は 出ない ＝ しかられる（scoldBlock。battle.js の perform の はじめ）
//   3. だれも しかられずに 待つと、大皿を 置いた あと つぎの 本体の 番まで ほっとして いる（ダメージ relax 倍）
//   4. HP が 1 に なると 座りこむ（勝ち）
// ・オート（完全オートの 人・自動の 仲間も）:
//   大ガチョウ … ひなは だれかが 1人だけ 追いはらう。卵は ねらわない（わるか とって おくかは 人が 決める）。戦って いる 人が みんな オートの 時・知って いる 人は、かえり そうな 卵も わる
//   ガリガン … なべは 守る・さじは 名前の 人だけ 守る・まめは 回復が できる 人は 回復。大皿の 間は 回復・強くする 技だけ（ない 時は 身を 守る）＝ しかられない
import { counted } from './battle-count.js';
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { C14B_EGG, C14B_GOSLING, C14B_TOOLS, GOOSE_SHORT, GIANT_SHORT } from './data/monsters-c14b.js';
import { SHAKE, LAY, TAKE, TAKE_ACT, COVER, POLISH, PUT } from './data/abilities-c14b.js';
import { GOLD_EGG } from './data/items-c14b.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { aimsAtFoes } from './battle-ch4.js';
import { pub } from './battle.js';

const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const prim = (a) => partsOf(a?.effect)[0] || {};
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);

// 手に取る 物（前ぶれの ことば・札・そなえ方）
export const TOOLS = {
  nabe: { name: 'なべ', line: '大きななべを、手に取った！', aim: 'みんなにくる！みんなで、身を守ろう！', tag: 'なべ：みんなで守れ！' },
  saji: { name: 'さじ', line: '長いさじを、手に取った！', aim: 'がねらわれている！その人だけ、身を守ろう！', tag: 'さじ：名前の人だけ守れ！' },
  mame: { name: 'まめ', line: 'まめを、山盛りつかんだ！', aim: 'だれかに、何回もくる！今のうちに、HPを回復しよう！', tag: 'まめ：HPを回復！' },
};

// しかけの 数（人数で 合わせた もの）
export function c14bConf(species, b = null) {
  b = counted(b, '14b'); // 4人 そろうまで 仲間は 数えない
  const c = MONSTERS[species]?.c14b || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const take = { first: 2, every: 3, wait: 300, nabe: 0.6, saji: 0.8, mame: 0.17, mameN: 7, guardCut: 0.35, ...(c.take || {}) };
  return {
    kind: c.kind, role: c.role,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    egg: { first: 2, every: 4, wait: 150, hatch: 4, max: 3, cheer: 1.35, noise: 0.09, cries: 4, ...(c.egg || {}) },
    take: { ...take, mameN: pick('mameN', take.mameN) },
    plate: { at: [0.75, 0.45, 0.2], turns: 2, scold: 0.35, relax: 1.3, ...(c.plate || {}) },
  };
}
export const c14bState = (b) => b?.c14b || null;
export const body14b = (b) => (b?.c14b ? b.get(b.c14b.body) : null);
const live = (b) => !!b?.c14b && !b.c14b.won && !!body14b(b)?.alive;
// 卵・ひな
export const eggsUp = (b) => (b?.c14b?.kind === 'goose' ? b.enemies.filter((e) => e.alive && e.species === C14B_EGG) : []);
export const chicksUp = (b) => (b?.c14b?.kind === 'goose' ? b.enemies.filter((e) => e.alive && e.species === C14B_GOSLING) : []);
export const nestOf = (b) => [...eggsUp(b), ...chicksUp(b)];
// 今 手に 持って いる 物・大皿を かばって いるか・守って いるか
export const toolNow = (b) => (live(b) && b.c14b.kind === 'giant' ? b.c14b.tool : null);
export const covering = (b) => !!(live(b) && b.c14b.kind === 'giant' && b.c14b.cover > 0);
export const guarded14b = (b, a) => !!(a?.defending || b?.c14b?.guard?.includes(a?.id));
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
// 戦って いる 家族の 中に、自分で えらぶ 人が いるか
const humanHere = (b) => b.allies.some((a) => a.kind === 'player' && a.controller && !a.auto);

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC14b(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c14b);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間は 時間を 止める（前の 幕と おなじ）
  const cf = c14bConf(body.species, b);
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b14b', b);
  if (cf.kind === 'goose') {
    b.c14b = { kind: 'goose', won: false, body: body.id, acts: 0, next: cf.egg.first, warn: false, laid: 0, broke: 0, hatched: 0, shooed: 0, noises: 0, kept: 0, autoBreak: 0 };
    lines.push(
      `${GOOSE_SHORT}「グワーーッ！泥棒だよ、泥棒！」`,
      '屋敷の番をしている、大きな大きなガチョウだ！',
      '（おしりをふりはじめたら、金の卵を産むぞ！わるか、とっておくか…よく考えよう！）',
    );
  } else {
    b.c14b = {
      kind: 'giant', won: false, body: body.id, acts: 0, next: cf.take.first, tool: null, last: null, who: null, guard: [], steps: 0, cover: 0, relax: false, scolded: 0, clean: true,
      takes: 0, hits: 0, kept: 0, covers: 0, scolds: 0, stops: 0, waits: 0, autoReady: 0, autoWait: 0,
    };
    lines.push(
      `${GIANT_SHORT}「…フン。小さいのが、上ってきたな」`,
      `${GIANT_SHORT}の足音で、床が、どすんとゆれた！`,
      '（手に取った物で、次に何がくるかが分かる！大皿をかばっている間は、なぐらずに待とう！）',
    );
  }
  b.tell = c14bTell(b);
  return true;
}

// 今 前ぶれ中か（battle-tell.js の b.tell）
export function c14bTell(b) {
  const st = b?.c14b;
  if (!live(b)) return null;
  if (st.kind === 'goose') return st.warn ? 'shake' : 'goose';
  return st.cover > 0 ? 'plate' : st.tool ? 'take' : 'giant';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter）─────────────
export function c14bAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c14b;
  if (!st) return;
  // 卵と ひなは「たおした 数」に 入れない
  if (st.kind === 'goose' && b.killed.length) b.killed = b.killed.filter((sp) => sp !== C14B_EGG && sp !== C14B_GOSLING);
  if (st.won || !c || c.side !== 'ally' || b.pendingEnd || b.over) return;
  if (st.kind === 'goose') return breakEgg(b, c, ev);
  // なべ・さじ: 守りの 技が かかった 人も 守った ことに する
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (st.tool && a && !FOES.has(a.target) && partsOf(a.effect).some((e) => e.type === 'cover' || (e.type === 'buff' && (e.stat === 'def' || e.stats?.includes('def'))))) {
    const ts = a.target === 'self' || partsOf(a.effect).some((e) => e.type === 'cover') ? [c] : a.target === 'ally' ? [b.get(cmd.target)].filter((t) => t?.alive) : b.aliveAllies();
    for (const t of ts) if (!st.guard.includes(t.id)) st.guard.push(t.id);
  }
}
// 卵が われた・ひなが にげた
function breakEgg(b, c, ev) {
  const st = b.c14b;
  for (const e of b.enemies) {
    if (e.alive || !e.nest14 || e.gone14) continue;
    e.gone14 = true;
    if (e.species === C14B_EGG) {
      st.broke++;
      if (ev) { post(ev).push('金の卵が、ぱかっとわれた！…中から、ほかほかのゆで卵が出てきた！'); ev.c14bBreak = { id: e.id, by: c.id }; }
    } else {
      st.shooed++;
      if (ev) { post(ev).push('金のひなは、「ピヨッ！」とさけんで、いすの下へにげていった！'); ev.c14bShoo = { id: e.id, by: c.id }; }
    }
  }
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c14bTurnStart(b, c, ev, stuck) {
  const st = b.c14b;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  const cf = c14bConf(c.species, b);
  if (st.kind === 'goose') {
    hatchTick(b, cf, ev);
    if (st.warn) { c.telegraph = LAY; return; }
    if (stuck) return;
    if (st.acts >= st.next && nestOf(b).length < cf.egg.max) {
      st.acts = 0;
      st.next = cf.egg.every;
      c.telegraph = SHAKE;
      return;
    }
    st.acts++;
    return;
  }
  if (st.relax) st.relax = false; // ほっとして いるのは つぎの 番まで
  if (st.cover > 0) { c.telegraph = st.cover > 1 ? POLISH : PUT; return; }
  if (st.tool) { c.telegraph = TAKE_ACT[st.tool]; return; }
  if (stuck) return;
  // HP が 段を 切った → 大皿を かばう
  const at = cf.plate.at;
  if (st.steps < at.length && c.hp / c.maxHp <= at[st.steps]) {
    while (st.steps < at.length && c.hp / c.maxHp <= at[st.steps]) st.steps++;
    c.telegraph = COVER;
    return;
  }
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = cf.take.every;
    c.telegraph = TAKE;
    return;
  }
  st.acts++;
}
// 卵の 番を 1つ すすめる。0 に なったら ひなに かわる
function hatchTick(b, cf, ev) {
  const st = b.c14b;
  for (const e of eggsUp(b)) {
    e.hatch14--;
    if (e.hatch14 > 0) { ev?.upd?.push(e); continue; }
    const m = MONSTERS[C14B_GOSLING];
    Object.assign(e, { species: C14B_GOSLING, name: m.name + (e.letter || ''), baseName: m.name, actions: m.actions, speed: m.speed * (counted(b, '14b').allies.length === 1 ? 0.6 : 1), agi: m.agi, race: m.race, hatch14: 0, atb: 20, ready: false, queued: false });
    st.hatched++;
    if (ev) {
      post(ev).push('パキ…パキパキ…ぽんっ！金の卵から、金のひながかえった！', '（ひながさわぐと、大ガチョウがはりきってしまう！ねらって1回なぐれば、にげていくぞ！）');
      ev.c14bHatch = { id: e.id };
      ev.warn = true;
      ev.upd.push(e);
    }
  }
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
export function c14bEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c14bShake': shake(b, c, ev); return true;
    case 'c14bLay': lay(b, c, ev); return true;
    case 'c14bPiyo': piyo(b, c, ev); return true;
    case 'c14bTake': take(b, c, ev); return true;
    case 'c14bNabe': nabe(b, c, ev); return true;
    case 'c14bSaji': saji(b, c, ev); return true;
    case 'c14bMame': mame(b, c, ev); return true;
    case 'c14bCover': cover(b, c, ev); return true;
    case 'c14bPolish': polish(b, c, ev); return true;
    case 'c14bPut': put(b, c, ev); return true;
    default: return false;
  }
}
const selfFx = (c, ev, anim = 'charge') => { ev.lines.length = 0; ev.fx = { type: 'ability', anim, actor: c.id, targets: [c.id], side: 'enemy' }; };
function shake(b, c, ev) {
  const st = b.c14b;
  selfFx(c, ev);
  if (st?.kind !== 'goose' || st.won) { ev.lines.push(`${c.name}は、羽づくろいをした。`); return; }
  st.warn = true;
  ev.lines.push(`${GOOSE_SHORT}が、おしりを、ふりはじめた…！`, '（金の卵を産むぞ！わるか、とっておくか、決めておこう！）');
  ev.c14bShake = { id: c.id };
  ev.warn = true;
  ev.atbAfter = -c14bConf(c.species, b).egg.wait;
  ev.upd.push(c);
}
function lay(b, c, ev) {
  const st = b.c14b;
  selfFx(c, ev);
  if (st?.kind !== 'goose' || !st.warn) { ev.lines.push(`${c.name}は、おしりをふった。`); return; }
  const cf = c14bConf(c.species, b);
  st.warn = false;
  const [e] = b.addEnemies([C14B_EGG]);
  Object.assign(e, { nest14: true, noArea: true, hatch14: cf.egg.hatch, maxHp: 1, hp: 1, atb: 0 });
  hide(e, '_b14b', b);
  ev.joined = (ev.joined || []).concat([pub(e)]);
  st.laid++;
  ev.lines.push('ぽこんっ！ぴかぴかの、金の卵が出てきた！', `（わらずに、かえる前に勝てば、もらえる！でも、${cf.egg.hatch}つの番の後には、ひながかえって、騒ぎ出すぞ！）`);
  ev.c14bLay = { id: c.id, egg: e.id };
  ev.warn = true;
  ev.upd.push(c, e);
}
function piyo(b, c, ev) {
  const st = b.c14b, ts = freeAllies(b);
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'void', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  if (st?.kind !== 'goose' || st.won) { ev.lines.push(`${c.name}は、ピヨピヨ鳴いた。`); return; }
  const cf = c14bConf(body14b(b).species, b), g = body14b(b);
  st.noises++;
  ev.lines.push(`${c.name}「ピヨピヨピヨピヨ！！」\n耳が、きんきんする！`);
  for (const t of ts) b.damage(c, t, Math.max(1, Math.round(t.maxHp * cf.egg.noise * (t.defending ? 0.5 : 1))), ev, {});
  if (g?.alive && !g.buffs.atk) { g.buffs.atk = { mult: cf.egg.cheer, left: 3 }; ev.lines.push(`${GOOSE_SHORT}が、「その調子だよ！」と、はりきり出した！`); ev.upd.push(g); }
  ev.c14bPiyo = { id: c.id };
  // cries 回 さわぐと、つかれて ねむる（いつまでも ふえない ように）
  c.piyo14 = (c.piyo14 || 0) + 1;
  if (c.piyo14 >= cf.egg.cries) {
    Object.assign(c, { alive: false, hp: 0, gone14: true, ready: false, queued: false });
    ev.lines.push('…さわぎつかれて、お母さんの羽の下で、すやすやねむってしまった。');
    ev.upd.push(c);
  }
}
function take(b, c, ev) {
  const st = b.c14b;
  selfFx(c, ev);
  if (st?.kind !== 'giant' || st.won) { ev.lines.push(`${c.name}は、台所をのぞいた。`); return; }
  // 前と ちがう 物
  const pool = C14B_TOOLS.filter((k) => k !== st.last), tool = pool[b.rng.int(0, pool.length - 1)], T = TOOLS[tool];
  st.tool = st.last = tool;
  st.takes++;
  st.guard = [];
  st.who = tool === 'saji' ? b.rng.pick(freeAllies(b)).id : null;
  ev.name = `${T.name}を手に取る`;
  ev.fxAs = `m14d_take_${tool}`; // 物ごとの 絵（client/render/skfx-m5.js）
  ev.lines.push(`${GIANT_SHORT}は、${T.line}`, `（${st.who ? b.get(st.who).name : ''}${T.aim}）`);
  ev.c14bTake = { id: c.id, tool, who: st.who };
  ev.warn = true;
  ev.atbAfter = -c14bConf(c.species, b).take.wait;
  ev.upd.push(c);
}
function endTool(st) { st.tool = null; st.who = null; st.guard = []; }
function nabe(b, c, ev) {
  const st = b.c14b, ts = freeAllies(b), cf = c14bConf(c.species, b), kept = [];
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'quake', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  ev.lines.push('ゴオーーン！！家のように大きななべが、ふってきた！');
  for (const t of ts) {
    const g = guarded14b(b, t);
    if (st) { st.hits++; if (g) st.kept++; }
    if (g) kept.push(t);
    b.physHit(c, t, { mult: cf.take.nabe * (g ? cf.take.guardCut : 1), acc: 9 }, ev, 'phys');
  }
  if (kept.length) post(ev).push(`${kept.length === ts.length ? 'みんな' : kept.map((t) => t.name).join('と')}は、身を守って、ふんばった！`);
  ev.c14bDo = { id: c.id, tool: 'nabe', kept: kept.map((t) => t.id), n: ts.length };
  if (st) endTool(st);
  ev.upd.push(c);
}
function saji(b, c, ev) {
  const st = b.c14b, cf = c14bConf(c.species, b), t = b.get(st?.who)?.alive ? b.get(st.who) : b.rng.pick(freeAllies(b));
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'gigabreak', actor: c.id, targets: t ? [t.id] : [], side: 'enemy' };
  if (!t) return;
  const g = guarded14b(b, t);
  ev.lines.push(`ブオン！丸太のように長いさじが、${t.name}めがけて、ふりおろされた！`);
  b.physHit(c, t, { mult: cf.take.saji * (g ? cf.take.guardCut : 1), acc: 9 }, ev, 'phys');
  if (st) { st.hits++; if (g) st.kept++; }
  if (g) post(ev).push(`${t.name}は、身を守って、ふんばった！`);
  ev.c14bDo = { id: c.id, tool: 'saji', kept: g ? [t.id] : [], who: t.id, n: 1 };
  if (st) endTool(st);
  ev.upd.push(c);
}
function mame(b, c, ev) {
  const st = b.c14b, cf = c14bConf(c.species, b), hit = [];
  ev.lines.length = 0;
  ev.lines.push('ザラザラザラッ！岩のようなまめが、雨のようにふってきた！');
  for (let i = 0; i < cf.take.mameN; i++) {
    const ts = freeAllies(b);
    if (!ts.length) break;
    const t = b.rng.pick(ts);
    hit.push(t.id);
    b.physHit(c, t, { mult: cf.take.mame, acc: 9 }, ev, 'phys');
  }
  ev.fx = { type: 'ability', anim: 'quake', actor: c.id, targets: [...new Set(hit)], side: 'enemy' };
  ev.c14bDo = { id: c.id, tool: 'mame', n: hit.length };
  if (st) endTool(st);
  ev.upd.push(c);
}
function cover(b, c, ev) {
  const st = b.c14b;
  selfFx(c, ev);
  if (st?.kind !== 'giant' || st.won) { ev.lines.push(`${c.name}は、大皿をながめた。`); return; }
  st.cover = c14bConf(c.species, b).plate.turns;
  st.clean = true;
  st.covers++;
  // かばう 前に えらんで いた 行動は、しからない（手を 止める だけ。scoldBlock）
  st.pre = b.queue.filter((q) => q.cmd && q.cmd.type !== 'ai' && b.get(q.id)?.side === 'ally').flatMap((q) => [q.id]);
  // 前から 待って いた 合体技（相手の ゲージ待ち）も おなじ
  st.pre.push(...b.allies.filter((x) => x.waitDual).map((x) => x.id), ...[...(b.invites?.values() || [])].map((i) => i.from));
  st.tool = null;
  ev.lines.push(`${GIANT_SHORT}は、大皿を、さっと両手でかばった！`, `${GIANT_SHORT}「割れたら、どうする！」`, '（大皿をかばっている間は、なぐるとしかられる！攻撃をやめて、回復しながら待とう！）');
  ev.c14bCover = { id: c.id };
  ev.warn = true;
  ev.upd.push(c);
}
function polish(b, c, ev) {
  const st = b.c14b;
  selfFx(c, ev);
  if (st) st.cover = Math.max(1, st.cover - 1);
  ev.lines.push(`${GIANT_SHORT}は、大皿をかばったまま、きゅっきゅと磨いている…。`, '（まだ、なぐるとしかられる！もう少し、待とう！）');
  ev.c14bPolish = { id: c.id };
  ev.upd.push(c);
}
function put(b, c, ev) {
  const st = b.c14b;
  selfFx(c, ev);
  ev.lines.push(`${GIANT_SHORT}は、大皿を、そっと下に置いた。`);
  if (st) {
    st.cover = 0;
    if (st.clean) {
      st.relax = true;
      st.waits++;
      ev.lines.push(`${GIANT_SHORT}「…待っとったのか」\n${GIANT_SHORT}は、ほっとして、すきだらけだ！（今だ、攻撃しよう！）`);
    } else ev.lines.push(`${GIANT_SHORT}は、まだ少し、むすっとしている。（もう、なぐっても平気だ！）`);
    ev.c14bPut = { id: c.id, relax: st.relax };
  }
  ev.atbAfter = -40;
  ev.upd.push(c);
}

// ───────────── しかられる（battle.js の perform の はじめ。burrowBlock と おなじ 所）─────────────
// 大皿を かばって いる 間に 敵を ねらう 行動 → 出ない（MP も へらない）。その 人が ダメージ（HP 1 は のこる）。かばう 前に えらんだ 行動は 手を 止める だけ。もどり true … この 行動は おわり
export function scoldBlock(b, c, cmd, ev) {
  if (c.side !== 'ally' || !cmd || cmd.confused || !covering(b) || !aimsAtFoes(cmd)) return false;
  const st = b.c14b, g = body14b(b), cf = c14bConf(g.species, b);
  if (st.pre?.includes(c.id)) {
    st.pre = st.pre.filter((id) => id !== c.id);
    st.stops++;
    ev.name = '待った！';
    ev.lines.push(`${c.name}は、大皿に気づいて、あわてて手を止めた！`);
    ev.fx = { type: 'burrowMiss', actor: c.id, side: 'ally' };
    ev.atbAfter = Math.max(ev.atbAfter ?? 0, 60); // すぐ つぎの 番が 来る
    ev.c14bStop = { who: c.id };
    return true;
  }
  st.scolds++;
  st.clean = false;
  ev.name = ev.name || '攻撃';
  ev.lines.push(`${c.name}は、攻撃しようとした！…しかし、`, `${GIANT_SHORT}「こらーーっ！！割れたら、どうする！！」`);
  ev.fx = { type: 'ability', anim: 'void', actor: g.id, targets: [c.id], side: 'enemy' };
  ev.fxAs = 'm14d_scold'; // しかられた 絵（client/render/skfx-m5.js）
  const hit = Math.min(c.hp - 1, Math.max(1, Math.round(c.maxHp * cf.plate.scold)));
  if (hit > 0) {
    c.hp -= hit;
    (ev.results = ev.results || []).push({ id: c.id, dmg: hit });
    ev.lines.push(`雷のような大声！${c.name}は、${hit}のダメージを受けた！`);
  }
  ev.lines.push('（大皿をかばっている間は、待とう！）');
  ev.c14bScold = { id: g.id, who: c.id };
  ev.upd.push(c);
  return true;
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c14bDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c14b;
  if (!st || st.won || t.id !== st.body) return dmg;
  void info;
  if (st.relax) dmg = Math.max(1, Math.round(dmg * c14bConf(t.species, b).plate.relax));
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    if (st.kind === 'goose') gooseDown(b, t, ev);
    else giantDown(b, t, ev);
  }
  return dmg;
}
function gooseDown(b, body, ev) {
  const st = b.c14b, nest = nestOf(b), n = eggsUp(b).length; // もらえるのは まだ かえって いない 卵だけ
  st.won = true;
  st.warn = false;
  st.kept = n;
  body.telegraph = null;
  b.killed.push(body.species);
  b.prizes = [...(b.prizes || []), ...Array(n).fill(GOLD_EGG)];
  for (const e of nest) Object.assign(e, { alive: false, hp: 0, gone14: true, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
  if (ev) {
    post(ev).push(
      `${GOOSE_SHORT}「グ、グワ…。もう、くたくただよ…」`,
      `${GOOSE_SHORT}は、どすんと、その場に座りこんだ！`,
      ...(n ? [`${GOOSE_SHORT}「わらずに、いてくれたね。…お礼だよ、持っておいき」`] : []),
    );
    ev.c14bDown = { kind: 'goose', id: body.id, n };
    ev.upd.push(body, ...nest);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
function giantDown(b, body, ev) {
  const st = b.c14b;
  st.won = true;
  endTool(st);
  st.cover = 0;
  st.relax = false;
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    post(ev).push(
      `${GIANT_SHORT}のひざが、がくんと曲がった！どすーーん！`,
      `${GIANT_SHORT}「…小さいのに、強えな」`,
      `${GIANT_SHORT}は、大きな手で、大皿をそっとなでた…。`,
    );
    ev.c14bDown = { kind: 'giant', id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c14bPlan(b, c, decide, bestHit) {
  const st = b.c14b;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  const know = (c.knows9 ?? b.knowsCh9) === 'know', body = body14b(b);
  const cmd = base(b, c, decide);
  if (st.kind === 'goose') {
    if (careCmd(b, cmd)) return cmd;
    const t = breakTarget(b, know || !humanHere(b));
    if (t && !someoneAims(b, t.id)) { st.autoBreak++; return { type: 'attack', target: t.id }; }
    return nestOf(b).length ? aimAt(b, c, cmd, body, bestHit) : null;
  }
  // 大皿: 敵を ねらわない。回復・強くする 技は そのまま・ほかは 身を 守る
  if (covering(b)) {
    st.autoWait++;
    if (cmd && !aimsAtFoes(cmd)) return cmd;
    return healCmd(b, c) || { type: 'defend' };
  }
  const tool = toolNow(b);
  if (!tool || careCmd(b, cmd)) return tool ? cmd : null;
  if (tool === 'mame') return healCmd(b, c, 0.8) || cmd;
  if (guarded14b(b, c) || (tool === 'saji' && st.who !== c.id)) return cmd;
  st.autoReady++;
  return { type: 'defend' };
}
// オートの さいごの 見はり（ai.js の decideAlly）: ガンガンいこうぜ などが 攻撃に かえて いても、大皿の 間は 身を 守る
export const plateSafe = (b, cmd) => (covering(b) && aimsAtFoes(cmd || {}) ? { type: 'defend' } : cmd);
// なぐる 卵・ひな: ひな → かえる まで 3つ 以下の 卵
export function breakTarget(b, eggs = true) {
  const chick = chicksUp(b)[0];
  return chick || !eggs ? chick || null : eggsUp(b).filter((e) => e.hatch14 <= 3)[0] || null;
}
const someoneAims = (b, id) => b.queue.some((q) => q.cmd?.target === id && b.get(q.id)?.side === 'ally');
// みんな・1人の 回復の 技（HP が low を 切った 人が いる 時だけ）
function healCmd(b, c, low = 0.9) {
  const need = freeAllies(b).filter((x) => x.hp / x.maxHp < low).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp);
  if (!need.length) return null;
  const ok = (id) => { const a = ABILITIES[id]; return a && !a.noAuto && !c.autoOff?.includes(id) && prim(a).type === 'heal' && b.validate(c, { type: 'ability', id, target: need[0].id }).ok; };
  const ids = (c.abilities || []).filter(ok);
  const all = ids.filter((x) => ABILITIES[x].target === 'allies').sort((x, y) => (ABILITIES[x].mp || 0) - (ABILITIES[y].mp || 0))[0];
  if (all && need.length >= 2) return { type: 'ability', id: all };
  const one = ids.filter((x) => ABILITIES[x].target === 'ally').sort((x, y) => (ABILITIES[x].mp || 0) - (ABILITIES[y].mp || 0))[0];
  return one ? { type: 'ability', id: one, target: need[0].id } : all ? { type: 'ability', id: all } : null;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const CARE_LOW = 0.25;
const needCare = (b) => b.allies.some((a) => !a.alive && !a.fled) || b.allies.some((a) => a.alive && !a.status?.rift && a.hp / a.maxHp <= CARE_LOW);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && needCare(b);
};
// 知って いる 人の ねらい（本体。シミュレーターの 合体技の 用）
export function knowTarget14b(b) {
  return live(b) && !covering(b) ? body14b(b) : null;
}
function base(b, c, decide) {
  b.c9Inner = true;
  try {
    return decide(b, c);
  } finally {
    b.c9Inner = false;
  }
}
// 1体を ねらう 行動の ねらいを t に（全体の 技・回復・守りは そのまま）
function aimAt(b, c, cmd, t, bestHit) {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (!t?.alive || !cmd) return cmd;
  if (cmd.type === 'attack' || cmd.type === 'mahouken') return { ...cmd, target: t.id };
  if (a && ['enemy', 'group'].includes(a.target)) return { ...cmd, target: t.id };
  void bestHit;
  return cmd;
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// 大ガチョウ: c14bKind 'goose'・shake14（おしりを ふって いる）・down14 ／ 卵: egg14（かえるまでの 番の 数 4〜1）／ ひな: chick14
// ガリガン: c14bKind 'giant'・tool14（手に 持って いる 物 'nabe'|'saji'|'mame'|''）・who14b（さじで ねらわれた 人の id）・cover14（大皿を かばって いる 1／もう すぐ 置く 2）・plateGuard（かばって いる 間 true。曲が しずかに なる）・relax14（ほっとして いる）・down14
export function c14bPub(c, b = c?._b14b) {
  const o = {};
  const st = b?.c14b;
  if (!st) return o;
  if (c.nest14) {
    o.egg14 = c.species === C14B_EGG ? Math.max(0, c.hatch14) : 0;
    o.chick14 = c.species === C14B_GOSLING ? 1 : 0;
    return o;
  }
  if (c.id !== st.body) return o;
  o.c14bKind = st.kind;
  o.down14 = st.won ? 1 : 0;
  if (st.kind === 'goose') o.shake14 = st.warn && !st.won ? 1 : 0;
  else {
    o.tool14 = st.won ? '' : st.tool || '';
    o.who14b = st.won ? '' : st.who || '';
    o.cover14 = st.won ? 0 : st.cover > 0 ? (st.cover > 1 ? 1 : 2) : 0;
    o.plateGuard = o.cover14 > 0; // F班: true の 間は 曲が しずかな 所だけに なる（client/audio-scene.js の PLATE_KEYS）
    o.relax14 = st.relax && !st.won ? 1 : 0;
  }
  return o;
}
