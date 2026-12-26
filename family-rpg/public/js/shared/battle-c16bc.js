// 第5部 第2章 第2幕の ボス「ドロドン」・第3幕の ボス「モフ大王」の しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part5-ch2.md の 第2幕・第3幕。数は data/monsters-c16bc.js の c16bc
//
// ・ドロドン（kind 'dorodon'）… こうら
//   1. red.first（その あと red.every）回 動くと、こうらに 赤い 所が 出る（red）。黒い 間は かたい（crack.hard 倍）
//   2. つぎの 番までに たたく: 命令「赤い所をたたく」は 2・ふつうの 攻撃（技も）は 1（1つの 行動で 1回）
//   3. need 回ぶん（held）で 岩が われる（crack 0 → 1 → 2）→ のびのび（rest 回 休み・rested 倍）。われる ほど やわらかく、速く なる（soon・うれしい駆け足）
//   4. 間に合わないと「固まって、どすん」（全員に 中くらい）。たたいた 分は つぎに のこる
// ・モフ大王（'mofu'）… なだれ
//   1. shake.first（その あと shake.every）回 動くと ぶるっ（quake）→ つぎの 番に、くっついて いない 人へ なだれ
//   2. 命令「となりとくっつく」… 自分と、となりの 人（まだの 人で HP の わりあいが いちばん 少ない 人）の 2人が 助かる（safe）。となりが いない 時は 相棒と
//      命令「毛の中にとびこむ」… 自分が 助かって、雪を はらう（held）
//   3. 雪を need 回 はらうと、雪が 落ちて きょろきょろ（rest 回 休み・rested 倍）。みんな 助かって いれば その場で、まだの 人が いれば なだれの あと
//   4. たりない 分は つぎに のこる
// ・どちらも 1人だけ・自動の 仲間だけでも 必ず できる。たおさない: HP が 1 に なると さいごの 岩・雪が 落ちる（勝ち）
import { MONSTERS } from './data/monsters.js';
import { ABILITIES } from './data/abilities.js';
import { RED, THUD, LIGHT, DASH, TAP, SHAKE, SLIDE, SEE, POLE, HUG, HUG_PAL, DIVE } from './data/abilities-c16bc.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { base } from './battle-c14c.js';

export { TAP, HUG, DIVE };
const post = (ev) => (ev.postLines = ev.postLines || []);
const partsOf = (e) => (e?.type === 'multi' ? (e.parts || []).flatMap(partsOf) : [e || {}]);
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
const byN = (l, n) => (l || [])[Math.max(1, Math.min(5, n)) - 1];

// しかけの 数（人数で 合わせた もの）。w … ボスの 前ぶれの 数（red か shake）
export function c16bcConf(species, b = null) {
  const c = MONSTERS[species]?.c16bc || {}, pick = pickPeople(c, b, peopleOf10), w = c.red || c.shake || {};
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const n = b ? (b.allies || []).filter((a) => a.kind !== 'guest').length : 4;
  return {
    kind: c.kind, hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons),
    w: { ...w, need: byN(w.needBy, n) || 2 }, crack: c.crack || { hard: [1, 1, 1], soon: [0, 0, 0], dash: [0, 0, 0] },
  };
}
export const c16bcState = (b) => b?.c16bc || null;
export const body16bc = (b) => (b?.c16bc ? b.get(b.c16bc.body) : null);
const live = (b) => !!b?.c16bc && !b.c16bc.won && !!body16bc(b)?.alive;
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
export const redNow = (b) => live(b) && b.c16bc.red; // 赤い 所が 出て いる
export const quakeNow = (b) => live(b) && b.c16bc.quake; // なだれの 前ぶれ
export const aloneNow = (b) => (quakeNow(b) ? freeAllies(b).filter((a) => !b.c16bc.safe.includes(a.id)) : []); // まだ くっついて いない 人
// 相棒の 名前（その 世界で 家族が つけた 名前。world/battles.js の hooks.buddyName）。まだの 時は「相棒」
export const palName = (b) => { const n = b?.hooks?.buddyName?.(); return typeof n === 'string' && n ? n : '相棒'; };
const leftOf = (st, cf) => Math.max(0, cf.w.need - st.held);

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
export function setupC16bc(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c16bc);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間の 待ち方は 前の 幕と おなじ
  const cf = c16bcConf(body.species, b), doro = cf.kind === 'dorodon';
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  if (cf.atk !== 1) body.dmgRate = cf.atk;
  hide(body, '_b16bc', b);
  b.c16bc = {
    kind: cf.kind, won: false, body: body.id, acts: 0, next: cf.w.first, rest: 0, held: 0, plain: 0,
    red: false, crack: 0, reds: 0, taps: 0, hits: 0, breaks: 0, thuds: 0, dashes: 0,
    quake: false, safe: [], quakes: 0, hugs: 0, dives: 0, slides: 0, buried: 0, felled: 0, clears: 0,
  };
  for (const a of b.allies) a.abilities = [...(doro ? [TAP] : [HUG, DIVE]).filter((id) => !a.abilities.includes(id)), ...a.abilities];
  if (doro) lines.push('ずずず…。黒い岩の山が、重そうに顔を上げた。', '（こうらに赤い所が見えたら「赤い所をたたく」！岩を割って、軽くしてあげよう！）');
  else lines.push('もこもこ…。雪の山が、ゆっくりと、こちらを向いた。…たぶん、こちらを。', '（ぶるっとふるえたら、なだれが来る！「となりとくっつく」か「毛の中にとびこむ」だ！）');
  b.tell = c16bcTell(b);
  return true;
}
export function c16bcTell(b) {
  if (!live(b)) return null;
  const st = b.c16bc;
  return st.red ? 'red16b' : st.quake ? 'quake16c' : st.rest ? 'rest16bc' : st.kind;
}

// 休みに する（n回）
function stop(b, g, n) {
  Object.assign(b.c16bc, { rest: n, acts: 0, held: 0 });
  Object.assign(g, { atb: Math.min(g.atb, 0), ready: false, queued: false, telegraph: null });
  b.queue = b.queue.filter((q) => q.id !== g.id);
}

// ───────────── ドロドン: たたく・われる ─────────────
function tap(b, c, ev, n) {
  const st = b.c16bc, g = body16bc(b), cf = c16bcConf(g.species, b), cmd = n > 1;
  st.held += n;
  if (cmd) st.taps++; else st.hits++;
  const left = leftOf(st, cf);
  if (left > 0) {
    post(ev).push(cmd ? `ぴしっ、ぴしっ！赤い岩に、大きなひびが入った！（あと${left}回分！）` : `ぴしっ！赤い岩に、ひびが入った！（あと${left}回分！）`);
    ev.c16bTap = { id: g.id, who: c.id, left, n };
  } else {
    const was = st.crack;
    Object.assign(st, { red: false, crack: Math.min(2, was + 1) });
    st.breaks++;
    stop(b, g, cf.w.rest);
    post(ev).push(`ぱきーん！こうらの岩が、${['大きく', 'どっさり', 'また'][was]}われて落ちた！`, was === 0 ? `${g.name}は、少し軽くなって、びっくりしている！（今だ、攻撃しよう！）` : `${g.name}は、うれしそうに、うーんとのびをした！（今だ、攻撃しよう！）`);
    ev.c16bBreak = { id: g.id, who: c.id, crack: st.crack };
  }
  ev.upd?.push(g);
}

// ───────────── モフ大王: 雪が ぜんぶ 落ちる ─────────────
function clear(b, ev, slid = false) {
  const st = b.c16bc, g = body16bc(b), cf = c16bcConf(g.species, b);
  Object.assign(st, { quake: false, safe: [] });
  st.clears++;
  stop(b, g, cf.w.rest);
  post(ev).push(slid ? 'なだれといっしょに、毛の上の雪が、きれいに落ちた！' : 'ばさばさっ！毛の上の雪が、なだれになる前に、きれいに落ちた！', `${g.name}「…！」少しだけ、前が見えたようだ！（今だ、攻撃しよう！）`);
  ev.c16cClear = { id: g.id };
  ev.upd?.push(g);
}
// 1回 動いた あと（battle-c9a.js の c9aAfter）… 雪を はらい終わって、みんな 助かって いる（倒れて へった 時も）
export function c16bcAfter(b, c, ev) {
  const st = b.c16bc;
  if (!st || st.kind !== 'mofu' || st.won || b.over || b.pendingEnd || !st.quake) return;
  if (!leftOf(st, c16bcConf(body16bc(b)?.species, b)) && !aloneNow(b).length) clear(b, ev);
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c16bcTurnStart(b, c, ev, stuck) {
  const st = b.c16bc;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  const cf = c16bcConf(c.species, b), doro = st.kind === 'dorodon';
  if (st.rest) { c.telegraph = doro ? LIGHT : SEE; return; }
  if (st.red) { c.telegraph = THUD; return; }
  if (st.quake) { c.telegraph = SLIDE; return; }
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = cf.w.every;
    c.telegraph = doro ? RED : SHAKE;
    return;
  }
  st.acts++;
  st.plain++;
  if (!doro && !st.quakes && st.acts >= st.next) { ev.c16cSoon = { id: c.id }; post(ev).push('（大王の体が、むずむずしている！もうすぐ、なだれが来るぞ！）', '（ぶるっとふるえたら「毛の中にとびこむ」か「となりとくっつく」！）'); } // 1回目の なだれの 前に もう 一度
  const soon = doro ? cf.crack.soon[st.crack] : 0, dash = doro ? cf.crack.dash[st.crack] : cf.w.pole;
  if (soon > 0) ev.atbAfter = soon; // 軽く なって、つぎの 番が 早い
  if (dash && st.plain % dash === 0) { c.telegraph = doro ? DASH : POLE; if (doro) st.dashes++; }
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
const FX = { c16bRed: red, c16bThud: thud, c16bLight: idle, c16bTap: tapCmd, c16cShake: shake, c16cSlide: slide, c16cSee: idle, c16cPole: pole, c16cHug: hug, c16cDive: dive };
export function c16bcEffect(b, c, a, eff, ev) {
  const f = FX[eff.type];
  if (!f) return false;
  f(b, c, ev, b.c16bc, c16bcConf(body16bc(b)?.species, b));
  return true;
}
const selfFx = (c, ev, side = 'enemy', ts = [c]) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: ts.map((t) => t.id), side }; };
const hitFx = (c, ev, ts, anim = 'smash') => { ev.lines.length = 0; ev.fx = { type: 'ability', anim, actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' }; };

function red(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st?.kind !== 'dorodon' || st.won) { ev.lines.push(`${c.name}は、重そうに息をついた。`); return; }
  st.red = true;
  st.reds++;
  ev.lines.push(`ぴき…ぴきぴき…。${c.name}の黒いこうらに、ひびが走って、赤い所が見えた！`, st.held ? `（まだ、やわらかい！前のひびが残っている！あと${leftOf(st, cf)}回分だ！）` : '（まだ、やわらかい！「赤い所をたたく」で、岩を割ろう！）');
  ev.c16bRed = { id: c.id, left: leftOf(st, cf) };
  ev.warn = true;
  ev.atbAfter = -cf.w.wait;
  ev.upd.push(c);
}
function tapCmd(b, c, ev, st) {
  if (!redNow(b)) { selfFx(c, ev, 'ally'); c.defending = true; ev.lines.push(`かんっ！黒い所は、かたい。${c.name}は、手がしびれたので、身を守った。`); ev.upd.push(c); return; }
  const g = body16bc(b);
  selfFx(c, ev, 'ally', [g]);
  ev.lines.push(`${c.name}は、赤くてやわらかい岩を、ねらってたたいた！`);
  // ダメージは なし（「ミス！」や 小さい 数字が 出ると、うまく いったのに しっぱいに 見える）。岩が われる 文だけ。目かくしでも かならず 当たる
  hide(ev, '_c16bOnce', true);
  tap(b, c, ev, 2);
  ev.upd.push(c);
}
function thud(b, c, ev, st, cf) {
  const ts = freeAllies(b);
  hitFx(c, ev, ts, 'quake');
  if (st) { st.red = false; st.thuds++; }
  ev.lines.push(`赤い所が、黒く固まった…お、重い！${c.name}は、どすーんと、すわりこんだ！`);
  for (const t of ts) b.physHit(c, t, { mult: cf.w.hit, acc: 9 }, ev, 'phys');
  post(ev).push(st?.held ? '（もう少しだった！ひびは、次に残っているぞ！）' : '（赤い所が見えたら「赤い所をたたく」だ！ふつうの攻撃でも、少しずつ割れるぞ！）');
  ev.c16bThud = { id: c.id };
  ev.upd.push(c, ...ts);
}
function idle(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest || 0;
  if (st?.kind !== 'mofu') ev.lines.push(on ? `うーーん…。${c.name}は、気持ちよさそうに、首をのばしている。` : `${c.name}は、足をならした。どん、どん。…前より、速い！`, on ? '（まだ、すきだらけだ！今のうちだ！）' : '（軽くなって、うれしくて、足が速くなったぞ！）');
  else ev.lines.push(on ? `きょろ…きょろ…。${c.name}は、今、何か見えた気がして、首をかしげている。` : `${c.name}がくしゃみをすると、天井から、また雪が積もった！`, on ? '（まだ、すきだらけだ！今のうちだ！）' : '…また、前が見えなくなったようだ！');
  if (on) ev.atbAfter = -(cf.w.restWait || 0);
  ev.c16bcRest = { id: c.id, left: on };
  ev.upd.push(c);
}

function shake(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st?.kind !== 'mofu' || st.won) { ev.lines.push(`${c.name}は、ふるふるとふるえた。`); return; }
  Object.assign(st, { quake: true, safe: [] });
  st.quakes++;
  ev.lines.push(`ぶるっ…ぶるぶるっ！${c.name}が、うれしくてふるえだした！歓迎のなだれが来る！`, st.held ? `（はらった雪は、あと${leftOf(st, cf)}回分で全部だ！「毛の中にとびこむ」！）` : '（「となりとくっつく」か「毛の中にとびこむ」で、なだれから身を守ろう！）');
  ev.c16cShake = { id: c.id, first: st.quakes === 1 };
  ev.warn = true;
  ev.atbAfter = -cf.w.wait;
  ev.upd.push(c);
}
const tail = (b, st, cf) => { const n = aloneNow(b).length, l = leftOf(st, cf); return n ? `（まだの人は、あと${n}人！）` : l ? '（みんな、もうだいじょうぶ！）' : ''; };
function hug(b, c, ev, st, cf) {
  if (!quakeNow(b)) { selfFx(c, ev, 'ally'); c.defending = true; ev.lines.push(`${c.name}は、身を小さくして、守った。まだ、なだれは来ない。`); return; }
  const l = aloneNow(b).filter((a) => a !== c).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp), t = l[0] || null, two = [c, ...(t ? [t] : [])];
  selfFx(c, ev, 'ally', two);
  if (!t) ev.fxAs = HUG_PAL;
  st.safe = [...new Set([...st.safe, ...two.map((x) => x.id)])];
  st.hugs++;
  const more = tail(b, st, cf);
  ev.lines.push(t ? `ぎゅっ！${c.name}と${t.name}は、ぴったりくっついた！` : `ぎゅっ！${palName(b)}が走ってきて、${c.name}にぴったりくっついた！`, ...(more ? [more] : []));
  ev.c16cHug = { who: c.id, with: t?.id || null, left: aloneNow(b).length };
  ev.upd.push(body16bc(b), ...two);
}
function dive(b, c, ev, st, cf) {
  if (!quakeNow(b)) { selfFx(c, ev, 'ally'); c.defending = true; ev.lines.push(`${c.name}は、大王の毛に少しだけうもれて、身を守った。あったかい。`); return; }
  selfFx(c, ev, 'ally');
  st.safe = [...new Set([...st.safe, c.id])];
  st.held++;
  st.dives++;
  const left = leftOf(st, cf), more = tail(b, st, cf);
  ev.lines.push(`ぼふっ！${c.name}は、${body16bc(b).name}の毛の中にとびこんで、雪をはらった！`, left ? `（雪は、あと${left}回分で全部とれる！）` : '（雪は、もうすぐ全部落ちそうだ！）', ...(more ? [more] : []));
  ev.c16cDive = { who: c.id, left, alone: aloneNow(b).length };
  ev.upd.push(body16bc(b), c);
}
function slide(b, c, ev, st, cf) {
  const ts = aloneNow(b), done = !!st && !leftOf(st, cf);
  hitFx(c, ev, ts.length ? ts : [c], 'quake');
  if (st) { Object.assign(st, { quake: false, safe: [] }); st.slides++; st.buried += ts.length; }
  ev.lines.push(`どどどどーーっ！${c.name}の体から、歓迎のなだれが落ちてきた！`, ...(ts.length ? [] : ['…ぽふっ。みんな、くっついていたので、だれもうもれなかった！']));
  for (const t of ts) b.physHit(c, t, { mult: cf.w.hit, acc: 9 }, ev, 'phys');
  if (st) st.felled += ts.filter((t) => !t.alive).length; // なだれで 倒れた 数（負けた 後の ひとこと … data/boss-hints-c16bc.js）
  if (ts.length) post(ev).push('（ひとりでいた人が、雪にうもれた！次は、となりの人とくっつこう！）');
  ev.c16cSlide = { id: c.id, n: ts.length };
  ev.upd.push(c, ...ts);
  if (done) clear(b, ev, true);
  else if (st?.held) post(ev).push('（はらった雪は、次に残っているぞ！）');
}
const POLES = [['ぺこり。', 'は、柱に、ていねいにおじぎをした。', '…そっちは、柱だ。'], ['ぺこり。', 'は、今度は、かべにおじぎをした。', '…そっちは、かべだ。'], ['ぺこり。', 'は、大きなつららに、にっこりした。', '…つららは、何も言わない。']];
function pole(b, c, ev, st) {
  selfFx(c, ev);
  const [x, y, z] = POLES[Math.floor((st?.plain || 0) / 5) % POLES.length];
  ev.lines.push(`${x}${c.name}${y}`, z);
  ev.c16cPole = { id: c.id };
  ev.upd.push(c);
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外）─────────────
export function c16bcDamage(b, c, t, dmg, info, ev) {
  const st = b.c16bc;
  if (!st || !(dmg > 0)) return dmg;
  void info;
  if (c?.side !== 'ally' || t?.id !== st.body) return dmg;
  if (st.won) return 0;
  const cf = c16bcConf(t.species, b), k = st.rest ? cf.w.rested : st.red ? cf.w.soft : st.kind === 'dorodon' ? cf.crack.hard[st.crack] : 1;
  dmg = Math.max(1, Math.round(dmg * k));
  if (dmg >= t.hp) { dmg = Math.max(0, t.hp - 1); down(b, t, ev); return dmg; }
  if (ev && st.red && !ev._c16bOnce) { hide(ev, '_c16bOnce', true); tap(b, c, ev, ev._c16bN || 1); } // 1つの 行動で 1回だけ
  return dmg;
}
function down(b, body, ev) {
  const st = b.c16bc;
  Object.assign(st, { won: true, red: false, quake: false, safe: [], rest: 0, held: 0 });
  body.telegraph = null;
  b.killed.push(body.species);
  if (ev) {
    if (st.kind === 'dorodon') post(ev).push(`ぱきん。${body.name}の背中から、最後の岩が、落ちた。`, 'その下から、つやつやの、新しいこうらが出てきた！');
    else post(ev).push(`ばさっ。${body.name}の頭から、最後の雪が、落ちた。`, '毛の間から、丸い目が、2つ見えた！');
    ev.c16bcDown = { kind: st.kind, id: body.id };
    ev.upd.push(body);
  }
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c16bcPlan(b, c, decide) {
  const st = b.c16bc;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison) return null;
  const need = needs16bc(b, c);
  if (!need) return null;
  const cmd = base(b, c, decide);
  if (need === TAP && careCmd(b, cmd)) return cmd;
  return { type: 'ability', id: need };
}
// しくみの 用（オート・シミュレーターの「知って いる 人」）: えらぶ 命令。ない 時 null
//   モフ大王: 雪が のこって いる 間は とびこむ・あぶない 仲間（HP 4わり まで）が まだなら、先に くっつく
export function needs16bc(b, c) {
  if (redNow(b)) return TAP;
  const l = aloneNow(b);
  if (!l.length) return null;
  const st = b.c16bc, left = leftOf(st, c16bcConf(body16bc(b).species, b)), weak = l.some((a) => a !== c && a.hp / a.maxHp <= 0.4);
  if (!l.includes(c)) return weak ? HUG : null;
  return left && !weak ? DIVE : HUG;
}
const CARE_NOW = new Set(['heal', 'revive', 'reviveAll']);
const careCmd = (b, cmd) => {
  const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null, e = partsOf(a?.effect)[0] || {};
  return ((a && CARE_NOW.has(e.type)) || cmd?.type === 'item') && b.allies.some((x) => (!x.alive && !x.fled) || (x.alive && !x.status?.rift && x.hp / x.maxHp <= 0.3));
};

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// ドロドン: c16bKind 'dorodon'・crack16b（0〜2）・red16b・left16b（あと 何回分）・need16b・held16b・rest16b・down16b
// モフ大王: c16cKind 'mofu'・quake16c・safe16c（助かった 人の id）・alone16c（まだの 人数）・left16c（あと 何回 はらうか）・need16c・held16c・rest16c・down16c
export function c16bcPub(c, b = c?._b16bc) {
  const st = b?.c16bc;
  if (!st || c.id !== st.body) return {};
  const on = !st.won, cf = c16bcConf(c.species, b), left = Math.max(1, leftOf(st, cf));
  if (st.kind === 'dorodon') return { c16bKind: st.kind, crack16b: st.crack, red16b: on && st.red ? 1 : 0, left16b: on && st.red ? left : 0, need16b: cf.w.need, held16b: on ? st.held : 0, rest16b: on ? st.rest : 0, down16b: on ? 0 : 1 };
  return { c16cKind: st.kind, quake16c: on && st.quake ? 1 : 0, safe16c: on && st.quake ? [...st.safe] : [], alone16c: aloneNow(b).length, left16c: on ? leftOf(st, cf) : 0, need16c: cf.w.need, held16c: on ? st.held : 0, rest16c: on ? st.rest : 0, down16c: on ? 0 : 1 };
}
