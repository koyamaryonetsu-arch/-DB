// 第5部 第1章 第1幕「大きな足跡」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part5.md の 3・さいごの「実装メモ（第1章 第1幕 戦いと 品）」。数は data/monsters-c15a.js の c15a
//
// ・中ボス「大ガニの チョキと パチ」（c15a.kind 'twin'）… しかけは「はさみうち」1つ
//   1. 2ひきの 番 合わせて clash.first（その あと clash.every）回で 前ぶれ「はさみを 振り上げた」。ねらわれた 1人の 名前と「あと○回」（回数 ＝ いっしょに 戦う 人数）
//   2. その 間に カニ（どちらでも）へ 攻撃を 当てると 1つ へる（1回の 行動で 1つ・合体技は 2つ）。0 に なると 2ひきが ぶつかって 目を 回す（ダメージ clash.dizzy 倍・つぎの 番は 攻撃 しない）
//   3. まに合わないと つぎの カニの 番に その 1人を はさむ（最大HP の clash.pinch。守って いれば guardCut）
//   4. HP が 1 に なった カニは 砂に もぐる（たおさない）。のこりは clash.rush 倍 早い。はさみうちは 砂の 中から 手だけ 出す（前ぶれの 長さは 同じ）。2ひきとも もぐると 勝ち
// ・ボス「大ヤドカリのヤドロック」（c15a.kind 'hermit'）… しかけは「貝の 着がえ」1つ
//   1. 石の貝 … 呪文が 効く（weak 倍）・武器は 通りにくい（hard 倍）／ 鏡の貝 … その 反対
//   2. 本体が shell.every 回 動くと「貝が、きゅうくつに」→ つぎの 番に 貝を ぬぐ（はだか。何でも naked 倍）→ その つぎの 番に べつの 貝が 空から ドスーン（みんな。守る）
//   3. HP が 1 に なると 座りこむ（勝ち。たおさない）
// ・オート（完全オートの 人・自動の 仲間も。c15aPlan）: 前ぶれの 間は カニを 攻撃・名前の 人は 防御。貝に 合う 攻撃を えらぶ。はだかの 間は 攻撃して、貝が 落ちて くる 前（dropSoon）に 守る
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { TWIN_SHORT, HERMIT_SHORT } from './data/monsters-c15a.js';
import { RAISE, SNAP, DIZZY, TIGHT, OFF, ON } from './data/abilities-c15a.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { atbRate } from './battle.js';

const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const prim = (a) => partsOf(a?.effect)[0] || {};
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);
const rate = (e) => (e?.maxHp > 0 ? Math.max(0, e.hp) / e.maxHp : 0);

// 貝（tag … 札・line … かぶった 時の 文・good … 効く 攻撃 'magic'|'phys'）
export const SHELLS = {
  stone: { name: '石の貝', tag: '石の貝：呪文が効く', good: 'magic', line: '石の貝だ！かたくて、武器が跳ね返される！（呪文なら、中まで届くぞ！）' },
  mirror: { name: '鏡の貝', tag: '鏡の貝：武器が効く', good: 'phys', line: '鏡の貝だ！ぴかぴかで、呪文がすべっていく！（武器なら、ひびが入るぞ！）' },
};
const OTHER = { stone: 'mirror', mirror: 'stone' };

// しかけの 数（人数で 合わせた もの）
export function c15aConf(species, b = null) {
  const c = MONSTERS[species]?.c15a || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  return {
    kind: c.kind, side: c.side,
    hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    clash: { first: 4, every: 6, wait: 260, pinch: 0.78, guardCut: 0.34, dizzy: 1.4, rest: 150, rush: 1.7, ...(c.clash || {}) },
    shell: { every: 4, wait: 60, bare: 440, weak: 1.15, hard: 0.7, naked: 1.5, drop: 0.65, guardCut: 0.45, ...(c.shell || {}) },
  };
}
export const c15aState = (b) => b?.c15a || null;
export const bodies15 = (b) => (b?.c15a ? b.c15a.ids.map((id) => b.get(id)).filter(Boolean) : []);
const upNow = (b) => bodies15(b).filter((e) => e.alive);
const live = (b) => !!b?.c15a && !b.c15a.won;
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
// はさみうちの 前ぶれの 間か・はだかの 間か・守って いるか
export const snapWarn = (b) => !!(live(b) && b.c15a.kind === 'twin' && b.c15a.up);
export const nakedNow = (b) => !!(live(b) && b.c15a.kind === 'hermit' && b.c15a.naked);
export const guarded15 = (b, a) => !!(a?.defending || b?.c15a?.guard?.includes(a?.id));

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC15a(b, lines) {
  const es = b.enemies.filter((e) => MONSTERS[e.species]?.c15a);
  if (!es.length) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間は 時間を 止める（前の 幕と おなじ）
  const cf = c15aConf(es[0].species, b);
  for (const e of es) {
    if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
    if (cf.atk !== 1) e.dmgRate = cf.atk;
    hide(e, '_b15a', b);
  }
  const base0 = { kind: cf.kind, won: false, ids: es.map((e) => e.id), acts: 0, guard: [], hits: 0, kept: 0, raises: 0, bumps: 0, snaps: 0, changes: 0, weakHits: 0, strongHits: 0, nakedHits: 0, autoReady: 0 };
  if (cf.kind === 'twin') {
    b.c15a = { ...base0, next: cf.clash.first, up: false, who: null, left: 0, dizzy: [], sunk: [] };
    lines.push(
      'チョキ「チョッキン！おれのはさみの方が、大きいぞ！」\nパチ「パチパチ！いいや、ぼくの方だ！」',
      '大ガニの兄弟が、道をふさいで、けんかをしている！',
      '（はさみを振り上げたら、2ひきに攻撃を当てよう！ぶつかって、目を回すぞ！）',
    );
  } else {
    b.c15a = { ...base0, next: cf.shell.every, shell: 'stone', nextShell: 'mirror', tight: false, naked: false, wrong: 0, fit: false, told: '' };
    lines.push(
      `${HERMIT_SHORT}「だれじゃ、わしの家の前で、さわぐのは」`,
      '山のような巻き貝が、のっそりと、立ち上がった！',
      '（石の貝には呪文、鏡の貝には武器が効く！貝をぬいだら、攻撃してから、身を守ろう！）',
    );
  }
  b.tell = c15aTell(b);
  return true;
}
// 今 前ぶれ中か（battle-tell.js の b.tell）
export function c15aTell(b) {
  if (!live(b)) return null;
  const st = b.c15a;
  if (st.kind === 'twin') return st.up ? 'raise' : 'twin';
  return st.naked ? 'naked' : st.tight ? 'tight' : 'hermit';
}

// ───────────── 1回 動いた あと（battle-c9a.js の c9aAfter）─────────────
export function c15aAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c15a;
  if (!st || st.won || !c || c.side !== 'ally' || b.over) return;
  if (st.kind === 'twin') { sinkCheck(b, ev); if (st.won || b.pendingEnd) return; } else teach(b, ev);
  // 守りの 技が かかった 人も 守った ことに する（防御は defending）
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if ((st.up || st.naked) && a && !FOES.has(a.target) && partsOf(a.effect).some((e) => e.type === 'cover' || (e.type === 'buff' && (e.stat === 'def' || e.stats?.includes('def'))))) {
    const ts = a.target === 'self' || partsOf(a.effect).some((e) => e.type === 'cover') ? [c] : a.target === 'ally' ? [b.get(cmd.target)].filter((t) => t?.alive) : b.aliveAllies();
    for (const t of ts) if (!st.guard.includes(t.id)) st.guard.push(t.id);
  }
  if (!st.up) return;
  // カニに 当てた 数（1回の 行動で 1つ・合体技は 2つ）
  if (!(ev?.results || []).some((r) => st.ids.includes(r.id) && r.dmg > 0)) return;
  st.left -= cmd?.type === 'dual' || ev?.dual ? 2 : 1;
  if (st.left <= 0) return bump(b, ev);
  post(ev).push(`${upNow(b).length > 1 ? '2ひき' : 'カニ'}の足が、ふらついた！（あと${st.left}回当てると、ぶつかるぞ！）`);
  ev.c15aCount = { left: st.left };
  ev.upd?.push(...upNow(b));
}
// 貝に 合わない 攻撃が 2回 続くと、スピカが 一言で 教える（1つの 貝に 1度だけ。合う 攻撃が 当たると 数え直し）
function teach(b, ev) {
  const st = b.c15a, fit = st.fit;
  st.fit = false;
  if (fit) { st.wrong = 0; return; }
  if (!ev?.c15aWeak || b.pendingEnd) return;
  st.wrong++;
  if (st.wrong < 2 || st.told === st.shell || !b.c9sp) return;
  st.told = st.shell;
  st.wrong = 0;
  post(ev).push(st.shell === 'stone' ? 'スピカ「石の貝だよ！呪文が、効くかも！」' : 'スピカ「鏡の貝だよ！武器が、効くかも！」');
  ev.c15aTeach = { shell: st.shell };
}
// ごっつん: 2ひきが ぶつかって 目を 回す（1ぴきの 時は 砂の 中の 手と ぶつかる）
function bump(b, ev) {
  const st = b.c15a, up = upNow(b), cf = c15aConf(up[0]?.species, b).clash;
  Object.assign(st, { up: false, who: null, left: 0, guard: [], dizzy: up.map((e) => e.id) });
  st.bumps++;
  for (const e of up) Object.assign(e, { ready: false, queued: false, telegraph: null, atb: -cf.rest * (e.rush15 || 1) });
  b.queue = b.queue.filter((q) => !st.dizzy.includes(q.id));
  post(ev).push(up.length > 1 ? 'ごっつーーん！！チョキとパチが、正面からぶつかった！' : 'ごっつーーん！！砂から出た手と、正面からぶつかった！', '目を回して、ふらふらだ！（今だ、攻撃しよう！）');
  ev.c15aBump = { ids: st.dizzy.slice() };
  ev.upd?.push(...up);
}
// 砂に もぐる（HP が 1 に なった カニ）
function sinkCheck(b, ev) {
  const st = b.c15a;
  for (const t of upNow(b)) {
    if (!t.sink15) continue;
    const nm = TWIN_SHORT[t.species];
    Object.assign(t, { alive: false, hp: 0, ready: false, queued: false, telegraph: null, status: {}, buffs: {}, debuffs: {} });
    b.queue = b.queue.filter((q) => q.id !== t.id);
    b.killed.push(t.species);
    st.sunk.push(t.id);
    st.dizzy = st.dizzy.filter((id) => id !== t.id);
    ev.upd?.push(t);
    const left = upNow(b);
    if (!left.length) return twinDown(b, ev);
    // のこりは はりきって 早く なる
    const cf = c15aConf(left[0].species, b).clash;
    for (const e of left) if (!e.rush15) { e.rush15 = cf.rush; e.speed = (e.speed || 1) * cf.rush; }
    post(ev).push(`${nm}「もう、だめだ〜…」\n${nm}は、ずぶずぶと、砂にもぐった！`, `${TWIN_SHORT[left[0].species]}「よくも、やったな！」\n${TWIN_SHORT[left[0].species]}の動きが、早くなった！（砂の中から、まだ、はさみがのぞいているぞ！）`);
    ev.c15aSink = { id: t.id, who: nm };
    ev.upd?.push(...left);
  }
}
function twinDown(b, ev) {
  const st = b.c15a;
  Object.assign(st, { won: true, up: false, who: null, dizzy: [] });
  post(ev).push('2ひきのはさみが、同時に、ぱたりと下がった。', 'チョキ「…負けたのか？おれたち」\nパチ「2人で、一緒に負けたぞ！」', '初めて、あいこじゃなかった。\n大ガニの兄弟は、顔を見合わせて、その場に座りこんだ！');
  ev.c15aDown = { kind: 'twin', ids: st.ids.slice() };
  ev.upd?.push(...bodies15(b));
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c15aTurnStart(b, c, ev, stuck) {
  const st = b.c15a;
  if (!st || c.side === 'ally' || st.won || c.telegraph || !st.ids.includes(c.id)) return;
  void ev;
  const cf = c15aConf(c.species, b);
  if (st.kind === 'twin') {
    if (st.dizzy.includes(c.id)) { c.telegraph = DIZZY; return; }
    if (st.up) { c.telegraph = SNAP; return; }
    if (stuck) return;
    if (st.acts >= st.next && !st.dizzy.length) {
      st.acts = 0;
      st.next = cf.clash.every;
      c.telegraph = RAISE;
      return;
    }
    st.acts++;
    return;
  }
  if (st.naked) { c.telegraph = ON; return; }
  if (st.tight) { c.telegraph = OFF; return; }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    c.telegraph = TIGHT;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
export function c15aEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c15aRaise': raise(b, c, ev); return true;
    case 'c15aSnap': snap(b, c, ev); return true;
    case 'c15aDizzy': dizzy(b, c, ev); return true;
    case 'c15aTight': tight(b, c, ev); return true;
    case 'c15aOff': off(b, c, ev); return true;
    case 'c15aOn': on(b, c, ev); return true;
    case 'c15aSpin': spin(b, c, ev, eff); return true;
    default: return false;
  }
}
const selfFx = (c, ev) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side: 'enemy' }; };
function raise(b, c, ev) {
  const st = b.c15a;
  selfFx(c, ev);
  if (st?.kind !== 'twin' || st.won) { ev.lines.push(`${c.name}は、はさみを鳴らした。`); return; }
  const cf = c15aConf(c.species, b).clash, ts = freeAllies(b), w = b.rng.pick(ts), up = upNow(b);
  Object.assign(st, { up: true, who: w?.id || null, left: Math.max(1, b.allies.filter((x) => !x.fled).length), guard: [] });
  st.raises++;
  ev.lines.push(
    up.length > 1 ? 'チョキとパチが、両側から、大きなはさみを振り上げた！' : `${TWIN_SHORT[c.species]}がはさみを振り上げた！砂の中からも、大きな手が出てきた！`,
    `はさみうちだ！${w?.name}が、ねらわれている！`,
    `（あと${st.left}回攻撃を当てると、2ひきがぶつかるぞ！間に合わない時は、${w?.name}が身を守ろう！）`,
  );
  ev.c15aRaise = { id: c.id, who: st.who, left: st.left };
  ev.warn = true;
  // つぎの 番まで 長く 待つ。もう 1ぴきも おなじ だけ 待つ（1ぴきの 時も 前ぶれの 長さは おなじ）
  const wait = (e) => 100 - (100 + cf.wait) * (e.rush15 || 1);
  ev.atbAfter = wait(c);
  for (const e of up) if (e !== c) Object.assign(e, { ready: false, queued: false, atb: Math.min(e.atb, wait(e) - 30) });
  b.queue = b.queue.filter((q) => !st.ids.includes(q.id) || q.id === c.id);
  // ねらわれた 人は 番が 早く 来る（防御が まにあう）
  if (w && !w.ready) w.atb = Math.max(w.atb, 60);
  ev.upd.push(...up, ...(w ? [w] : []));
}
function snap(b, c, ev) {
  const st = b.c15a, cf = c15aConf(c.species, b).clash, t = b.get(st?.who)?.alive ? b.get(st.who) : b.rng.pick(freeAllies(b));
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'gigabreak', actor: c.id, targets: t ? [t.id] : [], side: 'enemy' };
  if (!t) return;
  const g = guarded15(b, t);
  ev.lines.push(`ガッチーーン！！両側から、大きなはさみが、${t.name}をはさんだ！`);
  pinch(b, c, t, cf.pinch * (c.dmgRate || 1), g ? cf.guardCut : 1, ev);
  if (st) { st.snaps++; st.hits++; if (g) st.kept++; Object.assign(st, { up: false, who: null, left: 0, guard: [] }); }
  if (g) post(ev).push(`${t.name}は、身を守って、ふんばった！`);
  ev.c15aSnap = { id: c.id, who: t.id, kept: g };
  ev.upd.push(...upNow(b));
}
// 最大HP の わりあいで 受ける ダメージ（防御の 半分は 足さない … cut に 入って いる）
function pinch(b, c, t, k, cut, ev) {
  const was = [c.dmgRate, c.dmgK];
  c.dmgRate = 0; c.dmgK = 0;
  try { b.damage(c, t, Math.max(1, Math.round(t.maxHp * k * cut * b.rng.float(0.95, 1.05))), ev, { phys: true }); } finally { [c.dmgRate, c.dmgK] = was; }
}
function dizzy(b, c, ev) {
  const st = b.c15a;
  selfFx(c, ev);
  const nm = TWIN_SHORT[c.species] || c.name;
  ev.lines.push(`${nm}は、目を回して、ふらふらしている…。`, `${nm}は、頭をぶるぶるとふって、立ち直った。`);
  if (st) st.dizzy = st.dizzy.filter((id) => id !== c.id);
  ev.c15aDizzy = { id: c.id };
  ev.upd.push(c);
}
function tight(b, c, ev) {
  const st = b.c15a;
  selfFx(c, ev);
  if (st?.kind !== 'hermit' || st.won) { ev.lines.push(`${c.name}は、貝の中でもぞもぞした。`); return; }
  st.tight = true;
  ev.lines.push('みしっ…みしみしっ…。', `${HERMIT_SHORT}「むう…。貝が、きゅうくつになってきたわい」`, '（もうすぐ、貝をぬぐぞ！ぬいだ次は、空から新しい貝が落ちてくる！）');
  ev.c15aTight = { id: c.id };
  ev.warn = true;
  ev.atbAfter = -c15aConf(c.species, b).shell.wait;
  ev.upd.push(c);
}
function off(b, c, ev) {
  const st = b.c15a;
  selfFx(c, ev);
  if (st?.kind !== 'hermit' || st.won) { ev.lines.push(`${c.name}は、貝をなでた。`); return; }
  const nx = OTHER[st.shell] || 'stone';
  Object.assign(st, { tight: false, naked: true, shell: '', nextShell: nx, guard: [] });
  st.changes++;
  ev.lines.push(`すぽーーん！${HERMIT_SHORT}が、貝をぬいだ！`, `${HERMIT_SHORT}「こ、こら！見るでない！」`, `（はだかだ！何でもよく効くぞ！でも、次は、${SHELLS[nx].name}が落ちてくる！攻撃したら、身を守ろう！）`);
  ev.c15aOff = { id: c.id, next: nx };
  ev.warn = true;
  ev.atbAfter = -c15aConf(c.species, b).shell.bare;
  ev.upd.push(c);
}
function on(b, c, ev) {
  const st = b.c15a, ts = freeAllies(b), cf = c15aConf(c.species, b).shell, kept = [], sh = st?.nextShell || 'stone';
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'quake', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  ev.fxAs = `${ON}_${sh}`; // 貝ごとの 絵（client/render/skfx-m8.js）
  ev.lines.push(`ドスーーーン！！空から、大きな${SHELLS[sh].name}が、ふってきた！`);
  for (const t of ts) {
    const g = guarded15(b, t);
    if (st) { st.hits++; if (g) st.kept++; }
    if (g) kept.push(t);
    pinch(b, c, t, cf.drop * (c.dmgRate || 1), g ? cf.guardCut : 1, ev);
  }
  if (kept.length) post(ev).push(`${kept.length === ts.length ? 'みんな' : kept.map((t) => t.name).join('と')}は、身を守って、ふんばった！`);
  if (st) Object.assign(st, { naked: false, tight: false, shell: sh, nextShell: OTHER[sh], guard: [], acts: 0, wrong: 0, fit: false, told: '' });
  post(ev).push(SHELLS[sh].line);
  ev.c15aOn = { id: c.id, shell: sh, kept: kept.map((t) => t.id), n: ts.length };
  ev.upd.push(c);
}
// 貝ごと 回る（ふつうの 技。貝で 絵と 文が かわる）
function spin(b, c, ev, eff) {
  const st = b.c15a, sh = st?.shell || 'stone', ts = freeAllies(b);
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: 'quake', actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  if (sh === 'mirror') ev.fxAs = 'm15h_spin_mirror';
  ev.lines.push(sh === 'mirror' ? `${HERMIT_SHORT}が、鏡の貝ごと、くるくる回った！光が、あちこちに跳ね返る！` : `ゴロゴロゴロ！${HERMIT_SHORT}が、石の貝ごと、回ってきた！`);
  for (const t of ts) b.damage(c, t, Math.max(1, Math.round(b.rng.int(eff.base[0], eff.base[1]) * (t.defending ? 0.5 : 1))), ev, { element: sh === 'mirror' ? 'light' : 'phys' });
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c15aDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c15a;
  if (!st || st.won || !st.ids.includes(t.id)) return dmg;
  const cf = c15aConf(t.species, b);
  if (st.kind === 'twin') {
    if (t.sink15) return 0;
    if (st.dizzy.includes(t.id)) dmg = Math.max(1, Math.round(dmg * cf.clash.dizzy));
    // たおれない（HP 1 → 砂に もぐる。もぐるのは 行動の あと … c15aAfter）
    if (dmg >= t.hp) { dmg = Math.max(0, t.hp - 1); t.sink15 = true; }
    return dmg;
  }
  if (st.naked) { dmg = Math.max(1, Math.round(dmg * cf.shell.naked)); st.nakedHits++; } else if (SHELLS[st.shell] && !ev?.dual) {
    const good = SHELLS[st.shell].good === (info?.phys ? 'phys' : 'magic');
    dmg = Math.max(1, Math.round(dmg * (good ? cf.shell.weak : cf.shell.hard)));
    if (good) { st.strongHits++; st.fit = true; }
    else {
      st.weakHits++;
      if (ev && !ev.c15aWeak) { ev.c15aWeak = { shell: st.shell }; post(ev).push(st.shell === 'stone' ? 'カーン！石の貝に、武器が跳ね返された！（呪文なら、よく効くぞ！）' : 'つるん！鏡の貝の上を、呪文がすべった！（武器なら、よく効くぞ！）'); }
    }
  }
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    hermitDown(b, t, ev);
  }
  return dmg;
}
function hermitDown(b, body, ev) {
  const st = b.c15a;
  Object.assign(st, { won: true, tight: false, naked: false, guard: [] });
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    delete ev.c15aWeak;
    post(ev).push(
      `${HERMIT_SHORT}「…まいった、まいった。\nわしの負けじゃ」`,
      `${HERMIT_SHORT}は、どっこいしょと、その場に座りこんだ！`,
      `${HERMIT_SHORT}は、貝の口に、そっと息をふきこんだ…。`,
    );
    ev.c15aDown = { kind: 'hermit', ids: [body.id] };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c15aPlan(b, c, decide) {
  const st = b.c15a;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || st.won) return null;
  if (c.knows9 === 'blind') return null; // しくみを 知らない 人（シミュレーターだけ）
  const cmd = base(b, c, decide);
  const care = careCmd(b, cmd);
  if (st.kind === 'twin') {
    if (st.up) {
      // 名前の 人: もう まに合い そうなら 攻撃・ちがえば 身を 守る
      if (c.id === st.who && !guarded15(b, c) && !almost(b, c)) { st.autoReady++; return { type: 'defend' }; }
      if (care) return cmd;
      const t = knowTarget15(b);
      return attacks(cmd) ? aimAt(cmd, t) : suited(b, c, t) || { type: 'attack', target: t.id };
    }
    if (care || !attacks(cmd)) return cmd;
    return aimAt(cmd, knowTarget15(b));
  }
  const g = upNow(b)[0];
  if (!g) return null;
  if (st.naked) {
    if (guarded15(b, c)) return care ? cmd : { type: 'defend' };
    if (dropSoon(b, c)) { st.autoReady++; return { type: 'defend' }; }
    return care ? cmd : attacks(cmd) ? aimAt(cmd, g) : suited(b, c, g) || cmd;
  }
  if (care || !attacks(cmd)) return cmd;
  return suited(b, c, g) || cmd;
}
// 貝が 落ちて くるのが この 人の つぎの 番より 先か（ここで 守らないと まに合わない）
export function dropSoon(b, c) {
  const g = upNow(b)[0];
  if (!g || !nakedNow(b)) return false;
  const r = atbRate(g);
  if (!(r > 0)) return false;
  const left = g.ready || g.queued ? 0 : (100 - g.atb) / r;
  return left <= (100 / atbRate(c)) * 1.1 + 800; // 800 … えらぶ 間（ミリびょう）
}
// あと 1回で ぶつかる か
const almost = (b, c) => b.c15a.left <= 1 && !c.status?.blind;
const dmgCmd = (cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return cmd?.type === 'attack' || cmd?.type === 'mahouken' || (a && FOES.has(a.target) && partsOf(a.effect).some((e) => e.type === 'phys' || e.type === 'magic'));
};
const attacks = (cmd) => !!dmgCmd(cmd);
// 1体を ねらう 行動の ねらいを t に（全体の 技・回復・守りは そのまま）
function aimAt(cmd, t) {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  if (!t?.alive || !cmd) return cmd;
  if (cmd.type === 'attack' || cmd.type === 'mahouken') return { ...cmd, target: t.id };
  if (a && ['enemy', 'group'].includes(a.target)) return { ...cmd, target: t.id };
  return cmd;
}
// 今の 貝に 合わせて いちばん 効く 攻撃（石 … 呪文・鏡 … 武器。はだかは どちらでも）
export function suited(b, c, t) {
  const st = b.c15a, cf = c15aConf(t.species, b).shell, k = { phys: 1, magic: 1 };
  if (st.kind === 'hermit' && SHELLS[st.shell]) { k[SHELLS[st.shell].good] = cf.weak; k[SHELLS[st.shell].good === 'phys' ? 'magic' : 'phys'] = cf.hard; }
  const r0 = b.calcPhys(c, t, { mult: 1 }, 1, 'phys', true);
  let best = { cmd: { type: 'attack', target: t.id }, dmg: r0.dmg * r0.hit * k.phys };
  for (const id of c.abilities || []) {
    const a = ABILITIES[id];
    if (!a || !FOES.has(a.target) || a.noAuto || c.autoOff?.includes(id) || !b.validate(c, { type: 'ability', id, target: t.id }).ok) continue;
    let dmg = 0;
    for (const e of partsOf(a.effect)) {
      if (e.type === 'phys') { const r = b.calcPhys(c, t, e, 1, e.element || 'phys', true); dmg += r.dmg * r.hit * (e.random ? 1 : e.hits || 1) * k.phys; } else if (e.type === 'magic') dmg += b.calcMagic(c, t, e, 1, true).dmg * k.magic;
    }
    if (dmg > best.dmg) best = { cmd: { type: 'ability', id, target: t.id }, dmg };
  }
  return best.dmg > 0 ? best.cmd : null;
}
// 知って いる 人の ねらい: 目を 回した カニ → HP の 少ない カニ ／ ヤドロック（はだかの 間は 合体技を しない … 守れなく なる）
export function knowTarget15(b) {
  if (!live(b)) return null;
  const st = b.c15a, up = upNow(b);
  if (st.kind === 'hermit') return st.naked ? null : up[0] || null;
  return up.slice().sort((x, y) => st.dizzy.includes(y.id) - st.dizzy.includes(x.id) || rate(x) - rate(y))[0] || null;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && (b.allies.some((x) => !x.alive && !x.fled) || b.allies.some((x) => x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.35));
};
function base(b, c, decide) {
  b.c9Inner = true;
  try { return decide(b, c); } finally { b.c9Inner = false; }
}

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// 大ガニ: c15aKind 'twin'・up15（前ぶれの 間）・left15（あと 何回 当てるか）・who15（ねらわれた 人の id）・dizzy15（目を 回して いる）
// ヤドロック: c15aKind 'hermit'・shell15（'stone'|'mirror'|はだかの 間は ''）・next15（つぎに かぶる 貝）・tight15（きゅうくつ）・naked15（はだか）／ どちらも down15（座りこんだ）
export function c15aPub(c, b = c?._b15a) {
  const st = b?.c15a;
  if (!st || !st.ids.includes(c.id)) return {};
  const on1 = (v) => (v && !st.won ? 1 : 0);
  if (st.kind === 'twin') return { c15aKind: 'twin', up15: on1(st.up), left15: st.up && !st.won ? st.left : 0, who15: st.up && !st.won ? st.who || '' : '', dizzy15: on1(st.dizzy.includes(c.id)), down15: st.won || st.sunk.includes(c.id) ? 1 : 0 };
  return { c15aKind: 'hermit', shell15: st.naked ? '' : st.shell, next15: st.nextShell, tight15: on1(st.tight), naked15: on1(st.naked), down15: st.won ? 1 : 0 };
}
