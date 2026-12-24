// 第4部 第3章 第4幕「わけあう日」の「大きなほしがり」の 戦いの しかけ（battle-c9a.js・battle-c9b.js から 短い よびだしで よぶ。ほかの たたかいは かわらない）
// docs/plan-part4.md の 19-1・さいごの「実装メモ（第3章 第4幕 B班）」。数は data/monsters-c14d.js の c14d
//
// b.c14d.phase
//   'grow'  … HP が grow.at を 切ると 大きく なって HP が もどる（2回。~grow1・~grow2）＝ 力では だめ、と 分かる
//   'words' … 本体が word.every 回 動くごとに、四つの 言葉の 1つを 言う（前ぶれ。攻撃 しない）。返し方は 第3幕と 同じ 見わけ（battle-c14c.js の answers）
//               look 見て … だれか 1人が 防御 ／ hide はずかしい … 全体の 技か knocks 回 なぐる ／ dark たすけて … 火・雷・光・「照らす」（かならず たまる）／ blame ごめんね … 名前の 人が 防御か 仲間が かばう
//               返すと 1つ しずまる（left から へる）・つぎの 番は 攻撃 しない・すきだらけ。しくじると 大きい 攻撃（同じ 言葉は あとで もう一度）
//               HP は まだの 言葉の 数だけ のこる（のこり n こ → (n-1)/4 より 下に ならない）。四つとも 返したら、のこりを なぐらなくても すぐ share へ
//   'share' … しずかに なる（~calm）。攻撃は もう ない・たおれた 人も 起きる・敵を ねらう 行動は 手を 止める。1人 1回「わける」（SHARE。自分の 一品 char.dish。まだなら おにぎり）
//               みんな わけたら ~small ＝ 勝ち（たおさない）
// ・オート（完全オート・自動の 仲間）: 言葉には 正しく 返す・share では まっ先に わける
import { counted } from './battle-count.js';
import { MONSTERS } from './data/monsters.js';
import { DEFAULT_DISH, DEFAULT_DISH_NAME, normDish } from './data/dishes.js';
import { WORD, HUSH, CRY, QUIET, SHARE } from './data/abilities-c14d.js';
import { peopleOf10 } from './battle-c10a.js';
import { pickPeople } from './battle-c9a.js';
import { aimsAtFoes } from './battle-ch4.js';
import { endInvite, endWait, releasePartners } from './battle-dual.js';
import { BAD, CALM } from './data/abilities-c14c.js';
import { ABILITIES } from './data/abilities.js';
import { answers, base, isBright, isWide, needsReply, replyCmd } from './battle-c14c.js';

export { SHARE };
const post = (ev) => (ev.postLines = ev.postLines || []);
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
export const WORD_KINDS = ['look', 'hide', 'dark', 'blame'];
// 言葉（word … 声・line … ようす・aim … 返し方・ok … 返せた）。{n} … ほしがり・{w} … 人の 名前・{k} … 回数。fx … 第3幕の 絵
export const WORDS = {
  look: { word: '見て…', line: '{n}は、空っぽの両手を、そっと差し出した。', aim: '（だれか1人が「防御」して、見てあげよう！）', ok: '{w}は、空っぽの手を、じっと見てあげた！', fx: 'm14h_w_look', bad: '…だれも、見てくれなかった。\nザバーーッ！大きな涙が、大水になって、おしよせた！' },
  hide: { word: 'はずかしい…', line: '{n}は、もやの中に、大きな体をかくした。', aim: '（全体にきく技で見つけよう！なぐるだけでも、{k}回で出てくるぞ！）', ok: '見つけた！{n}は、もじもじしながら、もやから出てきた！', fx: 'm14h_b_hide', bad: '「見ないでーっ！！」\nもやの中から、急に飛び出してきた！' },
  dark: { word: 'たすけて…', line: '周りの灯りが、全部消えた。真っ暗だ！', aim: '（火・雷・光の技か、「スピカ：照らす」で、明るくしよう！）', ok: 'ぱあっと、灯りがもどった！{n}は、ほっとした顔をした。', fx: 'm14h_l_dark', bad: '真っ暗な中から、たくさんの手が、しがみついてきた！', after: '…小さな灯りが、一つ、また一つと、もどってきた。' },
  blame: { word: 'ごめんね…', line: '{n}の大きな涙が、{w}のほうへ、あふれてくる！', aim: '（{w}が「防御」するか、だれかが守りの技でかばって、受け止めよう！）', ok: '{w}は、大きな涙を、しっかり受け止めた！', fx: 'm14h_f_blame', bad: '「ごめんね、ごめんね！」\n泣く声が嵐になって、{w}を、吹き飛ばした！' },
};
const say = (t, c, w = '', k = '') => t.replaceAll('{n}', c.name).replaceAll('{w}', w).replaceAll('{k}', k);

export function c14dConf(species, b = null) {
  b = counted(b, '14d'); // 4人 そろうまで 仲間は 数えない
  const c = MONSTERS[species]?.c14d || {};
  const pick = pickPeople(c, b, peopleOf10);
  const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
  const word = { ...(c.word || {}) };
  if (b && b.allies.length <= 2) word.knocks = word.knocks2;
  return { hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons), grow: { ...(c.grow || {}) }, word };
}
export const c14dState = (b) => b?.c14d || null;
export const body14d = (b) => (b?.c14d ? b.get(b.c14d.body) : null);
const live = (b) => !!b?.c14d && !b.c14d.won && !!body14d(b)?.alive;
// 返し方を 待って いる 間か（kind）・わける 番か
export const wordNow = (b) => (live(b) && b.c14d.phase === 'words' && b.c14d.ask && !b.c14d.ok ? b.c14d.kind : null);
export const sharing = (b) => live(b) && b.c14d.phase === 'share';
const freeAllies = (b) => b.aliveAllies().filter((a) => !a.status?.rift);
// わけた 数 → 曲の だん 0〜4（client/audio-scene.js の shareStepOf と 同じ 式。test/c14d-b.test.js が 見る）
export function shareStep14(done, people) {
  const d = Math.max(0, Math.floor(done || 0)), n = Math.max(1, Math.floor(people || 1));
  return d <= 0 ? 0 : d >= n ? 4 : Math.max(1, Math.min(3, Math.round((d * 4) / n)));
}
// わける 一品 { k, f, t, d, n }。家族 … 自分の 一品（まだなら おにぎり）・酒場の 仲間 … おにぎり・魔物の 仲間 … 大事な おやつ
export function dishOf14(a) {
  const v = a?.penChar?.dish || a?._dish14;
  if (v && a.kind === 'player') return { ...normDish(v), n: v.n || DEFAULT_DISH_NAME };
  if (a?.kind === 'monster') return { ...normDish({ k: 'sweet', f: 'cookie', d: ['heart'] }), n: '大事なおやつ' };
  return { ...normDish(DEFAULT_DISH), n: DEFAULT_DISH_NAME };
}

// ───────────── はじめ（battle-c9b.js の setupC9b から）─────────────
const shuffled = (b) => { const l = [...WORD_KINDS]; return b.rng.shuffle(l) || l; };
export function setupC14d(b, lines) {
  const body = b.enemies.find((e) => MONSTERS[e.species]?.c14d);
  if (!body) return false;
  b.c9songOn = true;
  b.mechBoss = true;
  b.tellAll = true; // 人が えらんで いる 間は 時間を 止める（前の 幕と おなじ）
  const cf = c14dConf(body.species, b);
  if (cf.hp !== 1) body.maxHp = body.hp = Math.max(1, Math.round(body.maxHp * cf.hp));
  body.dmgRate = cf.atk * (cf.grow.start || 1); // はじめは やさしく。大きく なるたびに 上がる
  hide(body, '_b14d', b);
  b.c14d = {
    phase: 'grow', won: false, body: body.id, grow: 0, atk: body.dmgRate || 1, left: shuffled(b),
    kind: null, ask: false, ok: false, who: null, knocks: 0, relax: false, acts: 0, next: cf.word.first, stuckAt: 9, need: [], shared: [], asks: 0, oks: 0, bads: 0,
  };
  for (const a of b.allies) if (!a.abilities.includes(SHARE)) a.abilities = [SHARE, ...a.abilities];
  lines.push('「ほしい…ほしい…ほしい…」', '谷の底が、ぐらりとゆれた。見上げるほど大きな影が、こちらを見ている！');
  b.tell = c14dTell(b);
  return true;
}
export function c14dTell(b) {
  if (!live(b)) return null;
  const st = b.c14d;
  return st.phase === 'share' ? 'share' : st.ask ? 'ask' : 'hoshi';
}
const floorOf = (st, max) => (st.phase === 'grow' ? 0 : Math.max(1, Math.round((max * Math.max(0, st.left.length - 1)) / 4)));

// ───────────── 味方が 1回 動いた あと（battle-c9a.js の c9aAfter）─────────────
export function c14dAfter(b, c, ev, cmd = b.lastCmd) {
  const st = b.c14d;
  if (!st || st.won || !c || c.side !== 'ally' || b.pendingEnd || b.over) return;
  const g = body14d(b);
  if (!g?.alive) return;
  if (st.phase === 'grow') {
    if (g.hp <= Math.ceil(g.maxHp * c14dConf(g.species, b).grow.at)) grow(b, g, ev);
    return;
  }
  if (st.phase !== 'words') return;
  if (wordNow(b)) reply(b, c, g, ev, cmd);
  if (!st.left.length) return calm(b, g, ev); // 四つとも 返したら、のこりを なぐらなくて よい（「声は 聞こえない」の あとに また 言葉が 出て、分かりにくかった）
  // これ以上は 力で へらない（1つの 目もりに つき 1回 言う）
  if (st.left.length && g.hp <= floorOf(st, g.maxHp) && st.stuckAt !== st.left.length) {
    st.stuckAt = st.left.length;
    post(ev).push('…力では、もう、へらないようだ。', '（次の言葉を、よく聞こう！）');
    ev.c14dStuck = { id: g.id };
  }
}
function grow(b, g, ev) {
  const st = b.c14d, cf = c14dConf(g.species, b);
  st.grow++;
  g.hp = g.maxHp;
  st.atk *= cf.grow.atk;
  g.dmgRate = st.atk;
  ev.c14dGrow = { id: g.id, n: st.grow };
  post(ev).push(st.grow === 1 ? '「ほしい！もっとほしい！」\n力でへらそうとしたら、影が、むくむくと、大きくなった！' : '「ほしいーーっ！！」\n影が、もっともっと、大きくなった！');
  if (st.grow >= 2) {
    st.phase = 'words';
    st.acts = 0;
    post(ev).push('…大きな声の中に、小さな声が、まざっている。', 'スピカ「ねえ、今の声…。何か、言おうとしているよ！よく聞いて、返してあげよう！」');
  } else post(ev).push('（なぐるだけでは、だめみたいだ…）');
  ev.upd.push(g);
}
function reply(b, c, g, ev, cmd) {
  const st = b.c14d;
  if (st.kind === 'hide' && !isWide(cmd, c)) {
    if (!(ev?.results || []).some((r) => r.id === g.id && !r.miss && r.dmg >= 0)) return;
    st.knocks--;
    if (st.knocks > 0) { post(ev).push(`もやが、ふわっとゆれた！（あと${st.knocks}回で、出てくるぞ！）`); ev.c14cKnock = { id: g.id, left: st.knocks }; ev.upd?.push(g); return; }
  } else if (st.kind === 'dark' ? !isBright(cmd, ev) : st.kind !== 'hide' && !answers(b, c, cmd, st)) return;
  const who = st.kind === 'blame' ? b.get(st.who)?.name : c.name, k = st.kind;
  st.ok = true;
  st.relax = true;
  st.oks++;
  st.left = st.left.filter((x) => x !== k);
  const n = st.left.length;
  post(ev).push(say(WORDS[k].ok, g, who), n ? `ほしがりの声が、少し静かになった。（あと${n}つ！）` : 'もう、「ほしい」の声は、聞こえない…。');
  ev.c14dOk = { id: g.id, kind: k, left: n };
  ev.upd?.push(g);
}
// ぜんぶ 返して もらえた: しずかに なる → わける
function calm(b, g, ev) {
  const st = b.c14d, up = [];
  Object.assign(st, { phase: 'share', ask: false, ok: false, relax: false, kind: null, who: null });
  g.telegraph = null;
  g.buffs = {};
  for (const a of b.allies) {
    if (a.fled || a.kind === 'guest') continue;
    if (!a.alive) Object.assign(a, { alive: true, hp: Math.max(1, Math.round(a.maxHp * 0.5)), buffs: {}, debuffs: {}, telegraph: null, stance: null, chant: null, queued: false, ready: false });
    a.status = {};
    if (!a.ready && !a.queued) a.atb = Math.max(a.atb, 90);
    up.push(a);
  }
  st.need = up.map((a) => a.id);
  g.queued = false;
  g.ready = false;
  // 合体技の さそい・相手待ちも おわり（まって いた 仲間も すぐ 自分の 番に）
  for (const inv of [...(b.invites?.values() || [])]) endInvite(b, inv, 'もう、戦わなくていい');
  for (const a of up) if (a.waitDual) endWait(b, a, null);
  b.queue = b.queue.filter((q) => q.id !== g.id && !(q.cmd && q.cmd.type !== 'ai' && aimsAtFoes(q.cmd) && b.get(q.id)?.side === 'ally' && !releaseTurn(b, q.id, q.cmd)));
  post(ev).push(`${g.name}は、泣くのを、やめた。`, '大きな影が、静かに、しゃがみこむ。…もう、おそってこない。', '（戦いは、おしまい。1人ずつ、「わける」を選ぼう！）');
  ev.c14dCalm = { id: g.id, need: st.need.length };
  ev.upd.push(g, ...up);
}
// もう えらんで いた 攻撃は なかった ことに して、すぐ えらび直せる ように（へんじ false … 行列から 外す）
function releaseTurn(b, id, cmd) {
  const a = b.get(id);
  if (cmd.type === 'dual') { const ps = cmd.partners || [cmd.partner]; releasePartners(b, cmd); for (const q of ps) Object.assign(b.get(q) || {}, { queued: false, ready: false, atb: 95 }); }
  if (a) Object.assign(a, { queued: false, ready: false, atb: 95 });
  return false;
}

// ───────────── 行動の はじめ（battle-c9b.js の c9bTurnStart から。敵の 番だけ）─────────────
export function c14dTurnStart(b, c, ev, stuck) {
  const st = b.c14d;
  if (!st || c.side === 'ally' || st.won || c.telegraph || c.id !== st.body) return;
  if (st.phase === 'share') { c.telegraph = QUIET; return; }
  if (st.phase !== 'words') return;
  if (st.ask) { c.telegraph = st.ok ? HUSH : CRY; return; }
  st.relax = false;
  if (stuck) return;
  if (st.acts >= st.next) {
    st.acts = 0;
    st.next = c14dConf(c.species, b).word.every;
    c.telegraph = WORD;
    return;
  }
  st.acts++;
}

// ───────────── 技の こうか（battle-c9b.js の c9bEffect から）─────────────
export function c14dEffect(b, c, a, eff, ev) {
  switch (eff.type) {
    case 'c14dWord': word(b, c, ev); return true;
    case 'c14dHush': hush(b, c, ev); return true;
    case 'c14dCry': cry(b, c, ev); return true;
    case 'c14dQuiet': quiet(b, c, ev); return true;
    case 'c14dShare': share(b, c, ev); return true;
    default: return false;
  }
}
const selfFx = (c, ev) => { ev.lines.length = 0; ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side: 'enemy' }; };
function word(b, c, ev) {
  const st = b.c14d;
  selfFx(c, ev);
  if (!st || st.phase !== 'words') { ev.lines.push('「ほしい…」'); return; }
  const cf = c14dConf(c.species, b), k = st.left[0] || WORD_KINDS[b.rng.int(0, 3)], W = WORDS[k];
  Object.assign(st, { ask: true, ok: false, relax: false, kind: k, knocks: cf.word.knocks, who: k === 'blame' ? b.rng.pick(freeAllies(b)).id : null });
  st.asks++;
  const aimed = b.get(st.who);
  if (aimed) { if (!aimed.ready) aimed.atb = Math.max(aimed.atb, 65); ev.upd.push(aimed); }
  const w = aimed?.name || '';
  ev.name = `「${W.word}」`;
  ev.fxAs = W.fx;
  ev.lines.push(`「${W.word}」\n${say(W.line, c, w)}`, say(W.aim, c, w, st.knocks));
  const t = b.c9sp?.teru;
  if (k === 'dark' && t) {
    t.charge = t.max;
    ev.lines.push('スピカ「大丈夫！わたしの光、使って！」');
    ev.c9Spica = { light: b.c9sp.light, max: b.c9sp.max, teru: { charge: t.charge, max: t.max, lit: t.lit } };
  }
  ev.c14dWord = { id: c.id, kind: k, who: st.who };
  ev.warn = true;
  ev.atbAfter = -cf.word.wait;
  ev.upd.push(c);
}
// 返して もらえた 番: 攻撃 しない・まだ すきだらけ
function hush(b, c, ev) {
  const st = b.c14d;
  selfFx(c, ev);
  if (!st) return;
  if (st.kind) ev.fxAs = `${CALM}_${st.kind}`;
  ev.lines.push(`${c.name}は、少しだけ、静かになった。`, '（まだ、すきだらけだ！）');
  Object.assign(st, { ask: false, ok: false, who: null, relax: true });
  ev.c14dHush = { id: c.id };
  ev.upd.push(c);
}
// 返して もらえなかった 番: 大きい 攻撃。その 言葉は いちばん 後ろへ（あとで もう一度）
function cry(b, c, ev) {
  const st = b.c14d, cf = c14dConf(c.species, b).word, kind = st?.kind || 'look', W = WORDS[kind], single = kind === 'blame';
  const aim = single ? (b.get(st?.who)?.alive ? b.get(st.who) : b.rng.pick(freeAllies(b))) : null;
  const ts = freeAllies(b).sort((x, y) => (y === aim) - (x === aim));
  ev.lines.length = 0;
  ev.fx = { type: 'ability', anim: ABILITIES[BAD[kind]].anim, actor: c.id, targets: ts.map((t) => t.id), side: 'enemy' };
  ev.fxAs = BAD[kind];
  ev.lines.push(say(W.bad, c, ts[0]?.name || ''));
  for (const t of ts) b.physHit(c, t, { mult: (!single ? cf.all : t === aim ? cf.one : cf.side) * (t.defending ? cf.guardCut / 0.5 : 1), acc: 9 }, ev, 'phys');
  if (W.after) post(ev).push(W.after);
  if (st) {
    st.bads++;
    if (st.left.includes(kind)) st.left = [...st.left.filter((x) => x !== kind), kind];
    Object.assign(st, { ask: false, ok: false, who: null, relax: false });
    post(ev).push('（今の言葉は、また、聞こえてくるはずだ…）');
  }
  ev.c14dCry = { id: c.id, kind };
  ev.upd.push(c);
}

// ───────────── わける 番 ─────────────
// まだ わけて いない 人（その 時に いる 人だけ。入れ替えで 出て きた 人も 1回）
export const yet14d = (b) => (sharing(b) ? b.allies.filter((a) => a.alive && !a.fled && a.kind !== 'guest' && !b.c14d.shared.includes(a.id)) : []);
function quiet(b, c, ev) {
  selfFx(c, ev);
  const l = yet14d(b);
  ev.lines.push(`${c.name}は、大皿を、静かに見ている。`);
  if (l.length) ev.lines.push(`（まだの人：${l.map((a) => a.name).join('、')}。「わける」を選ぼう！）`);
  ev.c14dQuiet = { id: c.id };
  ev.upd.push(c);
}
function share(b, c, ev) {
  const st = b.c14d, g = body14d(b);
  ev.lines.length = 0;
  ev.name = 'わける';
  ev.fx = { type: 'ability', anim: 'charge', actor: c.id, targets: [c.id], side: 'ally' };
  if (!sharing(b)) { ev.lines.push(`${c.name}は、自分の一品を、そっと見た。…今は、まだ早い。`); return; }
  if (st.shared.includes(c.id)) { ev.lines.push(`${c.name}は、もう、わけてあげた。…みんなを待とう。`); return; }
  const d = dishOf14(c), n = Math.max(1, st.need.length), at0 = shareStep14(st.shared.length, n);
  st.shared.push(c.id);
  const left = yet14d(b), step = left.length ? Math.min(3, shareStep14(st.shared.length, n)) : 4;
  ev.lines.push(`${c.name}は、「${d.n}」を、わけた！`);
  ev.c14dShare = { id: g.id, who: c.id, dish: { k: d.k, f: d.f, t: d.t, d: d.d }, at0, step, left: left.length };
  ev.upd.push(g, c);
  if (left.length) return;
  // みんな わけた: 小さく なる ＝ 勝ち（たおさない）
  g.hp = 1;
  st.won = true;
  g.telegraph = null;
  post(ev).push('大皿が、いっぱいになった。', '…ぐう。', '大きな影が、しゅるしゅると、ほどけていく…。', 'そこに、ひざをかかえた、小さな影が、すわっていた。');
  ev.c14dSmall = { id: g.id };
  b.killed.push(g.species);
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
// わける 番に 敵を ねらう 行動は 手を 下ろす（battle.js の perform の はじめ。MPも 番も へらない）。もどり true … この 行動は おわり
export function shareBlock(b, c, cmd, ev) {
  if (c.side !== 'ally' || !cmd || cmd.confused || !sharing(b) || !aimsAtFoes(cmd)) return false;
  const did = b.c14d.shared.includes(c.id);
  ev.name = '手を下ろす';
  ev.lines.push(`${c.name}は、振り上げた手を、そっと下ろした。`, did ? '（もう、戦わなくていい。みんなを待とう）' : '（もう、戦わなくていい。「わける」を選ぼう！）');
  ev.fx = { type: 'burrowMiss', actor: c.id, side: 'ally' };
  ev.atbAfter = Math.max(ev.atbAfter ?? 0, 95); // すぐ えらび直せる
  return true;
}

// ───────────── ダメージ（battle-c9b.js の c9bDamage の いちばん 外。味方 → 敵）─────────────
//   grow … 0 に ならない（大きく なるのは c14dAfter）・words … まだの 言葉の 数だけ のこる・share … 0
export function c14dDamage(b, c, t, dmg, info, ev) {
  if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
  const st = b.c14d;
  if (!st || t.id !== st.body) return dmg;
  void info; void ev;
  if (st.won || st.phase === 'share') return 0;
  if (st.relax) dmg = Math.max(1, Math.round(dmg * c14dConf(t.species, b).word.calm));
  return Math.max(0, Math.min(dmg, t.hp - (st.phase === 'grow' ? 1 : floorOf(st, t.maxHp))));
}

// ───────────── オート（battle-c9b.js の c9bPlan の いちばん 先）─────────────
// この 幕の 戦いで なければ undefined。ふつうの オートは null
export function c14dPlan(b, c, decide) {
  const st = b.c14d;
  if (!st) return undefined;
  if (c.side !== 'ally' || b.c9Inner || c.status?.rift || c.status?.prison) return null;
  if (sharing(b)) return st.shared.includes(c.id) || !c.abilities.includes(SHARE) ? { type: 'defend' } : { type: 'ability', id: SHARE };
  if (!wordNow(b)) return null;
  return replyCmd(b, c, base(b, c, decide), st, body14d(b));
}
// しくみの 用が あるか（シミュレーターの「知って いる 人」: 合体技より 先に 返す・わける）
export const needs14d = (b, c) => sharing(b) || (!!wordNow(b) && needsReply(b, c, b.c14d));

// ───────────── がめんへ（battle-c9b.js の c9bPub から。敵）─────────────
// phase14d（grow・words・share）・grow14d（大きく なった 数）・left14d（まだの 言葉の 数）・calm14d・small14d（姿）・shareStep（曲の だん 0〜4）・shared14d（わけた 人の id）・need14d（わける 人の 数）
//   言葉の しるしは 第3幕と 同じ 名前（c14cKind・ask14c・who14c・knock14c・relax14c。client/battle-c14c.js が 読む）
export function c14dPub(c, b = c?._b14d) {
  const st = b?.c14d;
  if (!st || c.id !== st.body) return {};
  const on = !st.won && st.phase === 'words', ask = on && st.ask && !st.ok, share = st.phase === 'share', n = Math.max(1, st.need.length);
  return {
    phase14d: st.phase, grow14d: st.grow, left14d: st.left.length, calm14d: share && !st.won ? 1 : 0, small14d: st.won ? 1 : 0,
    shareStep: st.won ? 4 : share ? Math.min(3, shareStep14(st.shared.length, n)) : 0, shared14d: [...st.shared], need14d: st.need.length,
    c14cKind: on ? st.kind || '' : '', ask14c: ask ? 1 : 0, ok14c: on && st.ask && st.ok ? 1 : 0, who14c: ask ? st.who || '' : '', knock14c: ask && st.kind === 'hide' ? st.knocks : 0, relax14c: on && st.relax ? 1 : 0,
  };
}
