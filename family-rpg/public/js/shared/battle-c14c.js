// 第4部 第3章 第3幕「四つのほしがり」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 18-2・さいごの「実装メモ（第3章 第3幕 B班）」。数は data/monsters-c14c.js の c14c
//
// 4たい とも 同じ 流れ（b.c14c.kind … look・hide・dark・blame）
//   1. 本体が play.first（その あと play.every）回 動くと、つぎの 番は 前ぶれ（攻撃 しない）。返し方は PLAYS の aim・tag
//   2. つぎの 本体の 番までに うまく 返すと「すきだらけ」（ダメージ play.calm 倍）。その 番は 攻撃 しない（CALM）。しくじると 大きい 攻撃（BAD）
//        look  … だれか 1人が 防御（守りの 技でも）
//        hide  … 全体・グループの 技（ムチ・ブーメラン・合体技も）。1体を ねらう 攻撃は あまり きかない（shut）が、knocks 回で 出て くる
//        dark  … 火・雷・光の 技／武器の 属性・スピカの「照らす」（前ぶれの 時に かならず たまる ＝ だれでも 返せる）。返せなくても BAD の あとに 明るさは もどる
//        blame … 指さされた 人が 防御・だれかが その 人を 守りの 技で かばう
//   3. HP が 1 に なると 弱った すがた（勝ち。たおさない）
// ・ほかの 国から とどく いい事（18-0）: 終わった 国の フラグ（戦いの はじめ）か c14cBoon(b, 国)（戦いの とちゅう。家族が 分かれて 戦って いる 時に A役が よぶ）
//     water … だれかの HP が 半分を 切ると 1回 雨（みんな 35%）／ bread … たおれた 人が 出ると 1回 パン（みんな 半分で 復活）／ lamp … 前ぶれの あと 長く 待って くれる ／ wind … みんなの 番が 早く 来る
// ・オート（完全オートの 人・自動の 仲間も）: 4つとも 正しく 返す（c14bPlan と おなじ。もう だれかが 返す 行動を えらんで いれば ふつうに 戦う）
import { counted } from './battle-count.js';
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { DUAL_TECHS } from './data/dual.js';
import { C14C, C14C_LANDS } from './maps/c14c-flags.js';
import { TELL, BAD, CALM } from './data/abilities-c14c.js';
import { TERU } from './data/abilities-c9b.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';

const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const prim = (a) => partsOf(a?.effect)[0] || {};
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const FOES = new Set(['enemy', 'group', 'enemies']);
const WIDE = new Set(['group', 'enemies']);
export const BRIGHT = new Set(['fire', 'bolt', 'light']);

// 前ぶれ（line … 文・aim … 返し方・tag … 札・ok … 返せた・good … その 番・bad … しくじった）。{n} … ほしがり・{w} … 人の 名前
export const PLAYS = {
  look: {
    name: '見て！', line: '{n}は、水がめを、高く持ち上げた！「見て！…ねえ、見て！」', aim: '（だれか1人が「防御」して、見てあげよう！）', tag: '見て！：1人が防御しよう',
    ok: '{w}は、立ち止まって、じっと見てあげた！', good: '{n}は、うれしそうに、水がめをかかえ直した。', bad: '…だれも、見てくれなかった。\nザバーーッ！なみだのような大水が、おしよせた！',
  },
  hide: {
    name: 'かくれる', line: '{n}は、荷車の中に、さっとかくれた！「…見ないで」', aim: '（全体にきく技で見つけよう！なぐるだけでも、{k}回で出てくるぞ！）', tag: 'かくれた：全体の技で探せ',
    ok: '見つけた！{n}が、荷車から、ころんと転がり出た！', good: '{n}は、赤くなって、きょろきょろしている。', bad: '「ばあっ！！」\n荷車から、急に飛び出してきた！',
  },
  dark: {
    name: '明かりが消える', line: '{n}のランプが、ふっと消えて、周りが真っ暗になった！「…暗いよ」', aim: '（火・雷・光の技か、「スピカ：照らす」で、明るくしよう！）', tag: '真っ暗：明るくしよう',
    ok: 'ぱあっと、周りが明るくなった！{n}は、まぶしくて、ひるんだ！', good: '{n}は、明かりを、不思議そうに見つめている。', bad: '真っ暗な中から、たくさんの黒い手が、伸びてきた！', after: '…目が、少しずつなれてきた。明るさが、もどってきた。',
  },
  blame: {
    name: '指さし', line: '{n}が、{w}を、びしっと指さした！「{w}の、せいだ！」', aim: '（{w}が「防御」するか、だれかが守りの技でかばって、受け止めよう！）', tag: '{w}が防御しよう',
    ok: '{w}は、おこらずに、しっかり受け止めた！', good: '{n}は、指を下ろして、うつむいてしまった。', bad: '「せいだ！せいだ！」\nせめる声が嵐になって、{w}を、吹き飛ばした！',
  },
};
const say = (t, c, w = '', k = '') => t.replaceAll('{n}', c.name).replaceAll('{w}', w).replaceAll('{k}', k);

export function c14cConf(species, b = null) {
  b = counted(b, '14c'); // 4人 そろうまで 仲間は 数えない
  const c = MONSTERS[species]?.c14c || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const play = { first: 1, every: 3, wait: 420, all: 0.5, one: 0.72, side: 0.24, guardCut: 0.4, calm: 1.35, knocks: 3, knocks2: 2, shut: 0.4, ...(c.play || {}) };
  if (b && b.allies.length <= 2) play.knocks = play.knocks2;
  return { kind: c.kind, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons), play };
}
export const c14cState = (b) => b?.c14c || null;
export const body14c = (b) => (b?.c14c ? b.get(b.c14c.body) : null);
const live = (b) => !!b?.c14c && !b.c14c.won && !!body14c(b)?.alive;
// 返し方を 待って いる 間か（kind）・すきだらけか
export const asking = (b) => (live(b) && b.c14c.ask && !b.c14c.ok ? b.c14c.kind : null);
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);

// ───────────── 行動の 見わけ ─────────────
const abOf = (cmd) => (cmd?.type === 'ability' ? ABILITIES[cmd.id] : null);
const dualOf = (cmd) => (cmd?.type === 'dual' ? DUAL_TECHS[cmd.id] : null);
const isGuard = (a) => !!a && !FOES.has(a.target) && partsOf(a.effect).some((e) => e.type === 'cover' || (e.type === 'buff' && (e.stat === 'def' || e.stats?.includes('def'))));
export function isWide(cmd, c = null) {
  const a = abOf(cmd);
  if (a) return WIDE.has(a.target);
  if (dualOf(cmd)) return true;
  return (cmd?.type === 'attack' || cmd?.type === 'mahouken') && (['whip', 'boomerang'].includes(c?.weaponCat) || !!c?.gearReach);
}
export function isBright(cmd, ev = null) {
  if (cmd?.id === TERU || ev?.c9bTeru) return true;
  const a = abOf(cmd), d = dualOf(cmd);
  if (a && FOES.has(a.target) && partsOf(a.effect).some((e) => BRIGHT.has(e.element))) return true;
  if (d && (d.parts || []).some((e) => BRIGHT.has(e.element))) return true;
  return !!ev?.results?.some((r) => BRIGHT.has(r.element) && r.dmg > 0); // 武器の 属性・魔法剣
}
// 守った 人（防御・守りの 技が かかった 人）
function guardOf(b, c, cmd) {
  if (cmd?.type === 'defend') return [c.id];
  const a = abOf(cmd);
  if (!isGuard(a)) return [];
  if (partsOf(a.effect).some((e) => e.type === 'cover')) return b.aliveAllies().map((x) => x.id); // かばう … みんなの 前に 立つ
  if (a.target === 'self') return [c.id];
  if (a.target === 'ally') return b.get(cmd.target)?.alive ? [cmd.target] : [];
  return b.aliveAllies().map((x) => x.id);
}
// この 行動で 返せるか（オート・シミュレーターも つかう）。st … { kind, who }（第4幕の 大きなほしがり battle-c14d.js も 同じ 見わけ）
export function answers(b, c, cmd, st = b.c14c) {
  if (!cmd) return false;
  if (st.kind === 'look') return guardOf(b, c, cmd).length > 0;
  if (st.kind === 'blame') return guardOf(b, c, cmd).includes(st.who);
  if (st.kind === 'hide') return isWide(cmd, c);
  return isBright(cmd);
}
export const someoneAnswers = (b, me, st = b.c14c) => b.queue.some((q) => q.id !== me && q.cmd && b.get(q.id)?.side === 'ally' && answers(b, b.get(q.id), q.cmd, st));

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC14c(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c14c);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間は 時間を 止める（前の 幕と おなじ）
  const cf = c14cConf(body.species, b);
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b14c', b);
  b.c14c = { kind: cf.kind, won: false, body: body.id, acts: 0, next: cf.play.first, ask: false, ok: false, who: null, knocks: 0, relax: false, boon: {}, asks: 0, oks: 0, bads: 0 };
  lines.push(`${body.name}「ほしい…ほしい…」`, `${body.name}は、泣きそうな目で、こちらを見ている。`);
  for (const k of C14C_LANDS) if (b.hooks?.leaderFlag?.(C14C[k])) lines.push(...giveBoon(b, k));
  b.tell = c14cTell(b);
  return true;
}
export function c14cTell(b) {
  if (!live(b)) return null;
  return b.c14c.ask ? 'ask' : 'hoshi';
}

// ───────────── ほかの 国から とどく いい事 ─────────────
const BOON_LINE = {
  water: '水の国のほうから、優しい雨のにおいがする。（HPがへった時、1回だけ、みんなを回復してくれる！）',
  bread: '実りの国のほうから、パンのいいにおいがする。（だれかが倒れた時、1回だけ、起こしてくれる！）',
  lamp: '明かりの国のほうが、ぽっと明るい。（相手の様子が、早く分かる！）',
  wind: '風の国のほうから、追い風がふいてきた。（みんなの番が、早く来る！）',
};
function giveBoon(b, k) {
  const st = b.c14c;
  if (!st || st.won || !BOON_LINE[k] || st.boon[k]) return [];
  st.boon[k] = 1;
  if (k === 'wind') for (const a of b.allies) a.speed = (a.speed || 1) * 1.12;
  return [BOON_LINE[k]];
}
// 戦いの とちゅうで とどける（家族の 別の 組が 終わった 時）。もどり true … とどいた
export function c14cBoon(b, k) {
  const ls = giveBoon(b, k);
  if (!ls.length) return false;
  b.emit({ t: 'msg', lines: ls, dur: 1500, c14cBoon: { land: k } });
  return true;
}
function useBoon(b, ev) {
  const st = b.c14c, al = b.allies.filter((a) => !a.fled && !a.status?.rift), down = al.filter((a) => !a.alive);
  if (st.boon.bread === 1 && down.length) {
    st.boon.bread = 2;
    for (const t of down) { Object.assign(t, { alive: true, hp: Math.max(1, Math.round(t.maxHp * 0.5)), status: {}, buffs: {}, debuffs: {}, ready: false, queued: false, telegraph: null, stance: null, chant: null }); t.atb = 30; }
    post(ev).push('ふわっ…焼きたてのパンのにおいが届いた！', `${down.map((t) => t.name).join('と')}が、起き上がった！`);
    ev.c14cGift = { land: 'bread' };
    ev.upd.push(...down);
  } else if (st.boon.water === 1 && al.some((a) => a.alive && a.hp / a.maxHp < 0.5)) {
    st.boon.water = 2;
    for (const t of al) if (t.alive) t.hp = Math.min(t.maxHp, t.hp + Math.round(t.maxHp * 0.35));
    post(ev).push('さあっ…と、優しい雨がふってきた！', 'みんなのHPが、回復した！');
    ev.c14cGift = { land: 'water' };
    ev.upd.push(...al);
  }
}

// ───────────── 味方が 1回 動いた あと（battle-c9a.js の c9aAfter）─────────────
export function c14cAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c14c;
  if (!st || st.won || !c || c.side !== 'ally' || b.pendingEnd || b.over || !asking(b)) return;
  const g = body14c(b);
  if (st.kind === 'look' || st.kind === 'blame') {
    const ids = guardOf(b, c, cmd);
    if (st.kind === 'look' ? !ids.length : !ids.includes(st.who)) return;
    return answered(b, g, ev, st.kind === 'look' ? c.name : b.get(st.who)?.name);
  }
  if (st.kind === 'dark') { if (isBright(cmd, ev)) answered(b, g, ev); return; }
  // かくれんぼ: 広い 技は 1回・1体を ねらう 攻撃は knocks 回
  if (isWide(cmd, c)) return void answered(b, g, ev);
  if (!(ev?.results || []).some((r) => r.id === g.id && r.dmg > 0)) return;
  st.knocks--;
  if (st.knocks <= 0) return void answered(b, g, ev);
  post(ev).push(`ゴトンッ！荷車が、ゆれた！（あと${st.knocks}回で、出てくるぞ！）`);
  ev.c14cKnock = { id: g.id, left: st.knocks };
  ev.upd?.push(g);
}
function answered(b, g, ev, who = '') {
  const st = b.c14c;
  st.ok = true;
  st.relax = true;
  st.oks++;
  if (!ev) return;
  post(ev).push(say(PLAYS[st.kind].ok, g, who), '（すきだらけだ！今のうちに、攻撃しよう！）');
  ev.c14cOk = { id: g.id, kind: st.kind, who };
  ev.upd?.push(g);
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c14cTurnStart(b, c, ev, stuck) {
  const st = b.c14c;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  if (ev) useBoon(b, ev);
  if (st.ask) { c.telegraph = st.ok ? CALM : BAD[st.kind]; return; }
  st.relax = false; // すきだらけは CALM の つぎの 番まで
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c14cConf(c.species, b).play.every;
    c.telegraph = TELL[st.kind];
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
export function c14cEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c14cTell': tell(b, c, ev); return true;
    case 'c14cCalm': calm(b, c, ev); return true;
    case 'c14cBad': bad(b, c, ev); return true;
    default: return false;
  }
}
const selfFx = (c, ev) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side: 'enemy' }; };
function tell(b, c, ev) {
  const st = b.c14c;
  selfFx(c, ev);
  if (!st || st.won || st.body !== c.id) { ev.lines.push(`${c.name}は、こちらを見ている。`); return; }
  const cf = c14cConf(c.species, b), P = PLAYS[st.kind];
  Object.assign(st, { ask: true, ok: false, relax: false, knocks: cf.play.knocks, who: st.kind === 'blame' ? b.rng.pick(freeAllies(b)).id : null });
  st.asks++;
  // 指さされた 人は びくっと して、番が 早く 来る（防御が まにあう）
  const aimed = b.get(st.who);
  if (aimed && !aimed.ready) aimed.atb = Math.max(aimed.atb, 65);
  if (aimed) ev.upd.push(aimed);
  const w = aimed?.name || '';
  ev.lines.push(say(P.line, c, w), say(P.aim, c, w, st.knocks));
  // 真っ暗: スピカの 光は かならず たまる（火も 光も 持って いない 人でも 返せる）
  const t = b.c9sp?.teru;
  if (st.kind === 'dark' && t) {
    t.charge = t.max;
    ev.lines.push('スピカ「大丈夫！わたしの光、使って！」');
    ev.c9Spica = { light: b.c9sp.light, max: b.c9sp.max, teru: { charge: t.charge, max: t.max, lit: t.lit } };
  }
  ev.c14cTell = { id: c.id, kind: st.kind, who: st.who };
  ev.warn = true;
  ev.atbAfter = -(cf.play.wait + (st.boon.lamp ? 160 : 0));
  ev.upd.push(c);
}
function calm(b, c, ev) {
  const st = b.c14c;
  selfFx(c, ev);
  if (!st) return;
  ev.fxAs = `${CALM}_${st.kind}`;
  ev.lines.push(say(PLAYS[st.kind].good, c, b.get(st.who)?.name || ''), `（まだ、すきだらけだ！）`);
  Object.assign(st, { ask: false, ok: false, who: null, relax: true });
  ev.c14cCalm = { id: c.id };
  ev.upd.push(c);
}
function bad(b, c, ev) {
  const st = b.c14c, cf = c14cConf(c.species, b), kind = st?.kind || cf.kind, single = kind === 'blame', P = PLAYS[kind];
  const aim = single ? (b.get(st?.who)?.alive ? b.get(st.who) : b.rng.pick(freeAllies(b))) : null;
  const ts = freeAllies(b).sort((x, y) => (y === aim) - (x === aim)); // せめる嵐は、指さされた 人に 大きく・まわりにも 少し
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: ABILITIES[BAD[kind]].anim, actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  ev.lines.push(say(P.bad, c, ts[0]?.name || ''));
  for (const t of ts) b.physHit(c, t, { mult: (!single ? cf.play.all : t === aim ? cf.play.one : cf.play.side) * (t.defending ? cf.play.guardCut / 0.5 : 1), acc: 9 }, ev, 'phys');
  if (P.after) post(ev).push(P.after);
  if (st) { st.bads++; Object.assign(st, { ask: false, ok: false, who: null, relax: false }); }
  ev.c14cBad = { id: c.id, kind };
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
export function c14cDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c14c;
  if (!st || st.won || t.id !== st.body) return dmg;
  void info;
  const cf = c14cConf(t.species, b);
  if (st.relax) dmg = Math.max(1, Math.round(dmg * cf.play.calm));
  else if (asking(b) === 'hide' && !isWide(b.lastCmd, c)) dmg = Math.max(1, Math.round(dmg * cf.play.shut));
  if (dmg >= t.hp) {
    dmg = Math.max(0, t.hp - 1);
    st.won = true;
    Object.assign(st, { ask: false, ok: false, relax: false });
    t.telegraph = null;
    b.killed.push(t.species);
    if (ev) {
      post(ev).push(`${t.name}は、がくんと、ひざをついた！`, '黒い影が、フードのように、ゆるんでいく…。', '中から、小さな顔が、泣きそうな目で、こちらを見ていた。');
      ev.c14cDown = { id: t.id, kind: st.kind };
      ev.upd.push(t);
    }
    b.pendingEnd = { outcome: 'win' };
    b.queue = [];
  }
  return dmg;
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c14cPlan(b, c, decide) {
  const st = b.c14c;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison || !asking(b)) return null;
  return replyCmd(b, c, base(b, c, decide), st, body14c(b));
}
// 返す 行動（cmd … ふだんの 行動。もう 返せる・だれかが 返す・急いで 助ける 時は その まま）
export function replyCmd(b, c, cmd, st, g) {
  if (careCmd(b, cmd) || answers(b, c, cmd, st) || someoneAnswers(b, c.id, st)) return cmd;
  if (st.kind === 'look') return { type: 'defend' };
  if (st.kind === 'blame') return c.id === st.who ? { type: 'defend' } : b.get(st.who)?.ready || b.queue.some((q) => q.id === st.who) ? cmd : guardCmd(b, c, st.who) || cmd;
  if (st.kind === 'hide') return wideCmd(b, c, g) || { type: 'attack', target: g.id }; // 広い 技が ない 人は なぐる（knocks 回）
  return brightCmd(b, c, g) || cmd;
}
const usable = (b, c, id, t) => { const a = ABILITIES[id]; return a && !a.noAuto && !c.autoOff?.includes(id) && b.validate(c, { type: 'ability', id, target: t }).ok; };
const cheap = (list) => list.sort((x, y) => (ABILITIES[x].mp || 0) - (ABILITIES[y].mp || 0))[0];
const HITS = new Set(['phys', 'magic']);
export function wideCmd(b, c, g = body14c(b)) {
  const id = cheap((c.abilities || []).filter((x) => WIDE.has(ABILITIES[x]?.target) && HITS.has(prim(ABILITIES[x]).type) && usable(b, c, x, g.id)));
  return id ? { type: 'ability', id, target: g.id } : null;
}
export function brightCmd(b, c, g = body14c(b)) {
  const id = cheap((c.abilities || []).filter((x) => { const a = ABILITIES[x]; return a && FOES.has(a.target) && HITS.has(prim(a).type) && partsOf(a.effect).some((e) => BRIGHT.has(e.element)) && usable(b, c, x, g.id); }));
  if (id) return { type: 'ability', id, target: g.id };
  const t = b.c9sp?.teru;
  return t && t.charge >= t.max && c.abilities.includes(TERU) && b.validate(c, { type: 'ability', id: TERU }).ok ? { type: 'ability', id: TERU } : null;
}
// 指さされた 人を かばう 守りの 技（その 人の 番が まだの 時）
export function guardCmd(b, c, who) {
  const id = cheap((c.abilities || []).filter((x) => isGuard(ABILITIES[x]) && (['ally', 'allies'].includes(ABILITIES[x].target) || partsOf(ABILITIES[x].effect).some((e) => e.type === 'cover')) && usable(b, c, x, who)));
  return id ? { type: 'ability', id, target: who } : null;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = abOf(cmd);
  return ((a && CARE_NOW.has(prim(a).type)) || cmd?.type === 'item') && (b.allies.some((x) => !x.alive && !x.fled) || b.allies.some((x) => x.alive && x.hp / x.maxHp <= 0.25));
};
export function base(b, c, decide) {
  b.c9Inner = true;
  try { return decide(b, c); } finally { b.c9Inner = false; }
}
// しくみの 用が あるか（シミュレーターの「知って いる 人」: 合体技より 先に 返す）
export const needs14c = (b, c) => !!asking(b) && needsReply(b, c, b.c14c);
export const needsReply = (b, c, st) => !someoneAnswers(b, c.id, st) && (st.kind !== 'blame' || st.who === c.id);

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// c14cKind（look・hide・dark・blame）・ask14c（返し方を 待って いる 1）・ok14c（返せた 1）・who14c（指さされた 人の id）・knock14c（あと 何回 なぐるか）・relax14c（すきだらけ）・down14c（弱った すがた）
export function c14cPub(c, b = c?._b14c) {
  const st = b?.c14c;
  if (!st || c.id !== st.body) return {};
  return {
    c14cKind: st.kind, ask14c: st.ask && !st.ok && !st.won ? 1 : 0, ok14c: st.ask && st.ok && !st.won ? 1 : 0, who14c: st.won ? '' : st.who || '',
    knock14c: st.kind === 'hide' && st.ask && !st.ok ? st.knocks : 0, relax14c: st.relax && !st.won ? 1 : 0, down14c: st.won ? 1 : 0,
    ...(st.won ? { hoshiWeak: true } : {}), // 曲（client/audio-scene.js の hoshiWeakOn … 子どもの ふしだけ）
  };
}
