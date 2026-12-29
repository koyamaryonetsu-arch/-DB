// 第6部 第1章 第4幕の 中ボス「借り巣」・ボス「息づまり」・寄り道「大息づまり」の しかけ（土台は battle-c18.js。数は data/monsters-c18d.js の c18・文は docs/part6/serifu-c18d.txt の「戦いの言葉」）※ ネタバレ注意
//
// ・借り巣（kind 'karisu'）… しかけ「先に、入る」
//   1. いる 所は いつも 見える（at。futoi 太い枝＝深い・ha 葉＝普通・hoso 細い枝＝浅い。攻撃の 効きは cf.hit）。「打つ → 次の 巣の 枝が ゆれる（route）→ 移る」を くり返す
//   2. 命令「先に入る」… ゆれた 巣を ふさぐ（shut）。借り巣は 入れず、残った 巣へ 行く（細い枝に いる 時は、どこへも 行けない）。ふさいだ 人は つつき出される（poke）
//   3. 細い枝に 続けて 二回 いると、枝が 折れて 落ちる（fell。cf.hit.ochi 倍・1回 休み）→ 葉の 巣へ 登って もどる
//   4. 体力が 半分から、二つ 先まで ゆれる（先に 鳴った 方が 次）。二つめも 先に ふさげる
//   ・1人の 時は、太い枝が ゆれた 2回に 1回、フウラが 止まって ふさぐ
//   ・前の しかけとの ちがい: シロフクロウ（かくれた 本物を 当てる）・ムスカリ（みんなが よける）では なく、見えて いる 相手の 行き先を 一人が ふさぐ
// ・息づまり（kind 'ikizumari'）… しかけ「ためて、吐く」
//   1. 一人ずつの 胸（mune 0〜）。息づまりが 動く たびに 1つ たまる。身を 守って いれば 入らない。cap で むせて、全員が 痛い（choke）
//   2. 命令「息を吐く」… たまった 分を 返す（blow.k。多いほど 強い）。帆が ゆるみ（loose）、次に 動くまで みんなの 攻撃が よく効く
//   3. 同じ 間に 二人が 吐くと ぶつかって、二人とも むせる（clash）。だれかが 先に えらんだ 事を、まだ 見て いない 人の「吐く」は、受け取らずに 知らせる（block の seen）
//   4. 体力が 半分から、こぶが 向いた 人（aim）に 次の 番 2つ 入る
//   ・前の しかけとの ちがい: ゲッコー（場に 1つの 水）では なく 一人ずつ。タマゴン（自分が 動くと 熱く なる・守って 冷ます）では なく、相手が 入れて、武器に なり、吐く 順番を 決める
// ・大息づまり（kind 'ooiki'）… しかけは 同じ。cap が 1つ 少なく、数は 画面に 出さない（顔色だけ ＝ dim）。「いびきが とぎれる」（snore）の 次は、守って いない 人 みんなに 2つ
import { ABILITIES } from './data/abilities.js';
import { ENTER, SHIFT, CLIMB, BLOW, HEAVY, STILL, SNORE, ROAR } from './data/abilities-c18d.js';
import { early } from './battle-c18a.js';
import { raw, waiting, wound } from './battle-c18b.js';
import { byN, freeAllies, people17 as people, post, selfFx } from './battle-c17-kit.js';

export { ENTER, BLOW };
const ratio = (a) => a.hp / a.maxHp;
const names = (l) => l.map((a) => a.name).join('と');
const human = (a) => !!a.controller && !a.auto;
const ownAct = (c, ev, st) => c?.id === st.body && !!ev.ability && !ABILITIES[ev.ability]?.effect.type.startsWith('c18'); // ボスの ふだんの 攻撃

// ═════════════ 借り巣 ═════════════
export const NEST_NAME = { futoi: '太い枝', ha: '葉の中', hoso: '細い枝' };
const FUURA = 'fuura18';
const NESTS = Object.keys(NEST_NAME);
const nestOf = (n) => `${NEST_NAME[n]}の巣`;
// ふさいで いる 人（フウラ・倒れた 人は のぞく）
const inside = (b, st, n) => { const t = st.shut[n] && b.get(st.shut[n]); return t?.alive && !t.fled && !t.status?.rift ? t : null; };
const isShut = (b, st, n) => st.shut[n] === FUURA || !!inside(b, st, n);
const openSway = (b, st) => st.route.find((n) => !isShut(b, st, n)) || null; // まだ ふさがれて いない、ゆれた 巣
// 次に 行く 巣: いる 所の ほか。細い枝へは あまり 行きたがらない
const pickNest = (b, from, cf) => b.rng.weighted(NESTS.filter((n) => n !== from).map((n) => ({ w: cf.like[n], n }))).n;

function enter(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  const n = st && !st.won && st.kind === 'karisu' ? openSway(b, st) : null;
  if (!n) { c.defending = true; ev.lines.push(`${c.name}は、枝の動きを見て、身を守った。`); ev.upd.push(c); return; }
  st.shut[n] = c.id;
  st.enters++;
  ev.lines.push(`${c.name}は、${nestOf(n)}へ、飛び込んだ！`);
  if (n === st.route[0]) ev.lines.push('借り巣は、入れない。', st.at === 'hoso' ? '体が、向きを変えられない！' : '別の巣へ、体を向けた！');
  ev.c18kIn = { id: c.id, n, now: n === st.route[0] ? 1 : 0, stuck: st.at === 'hoso' ? 1 : 0 };
  ev.upd.push(c, b.get(st.body));
}
function sway(b, g, ev, st, cf) {
  const want = st.fast ? 2 : 1;
  while (st.route.length < want) {
    const n = pickNest(b, st.route.at(-1) || st.at, cf);
    st.route.push(n);
    post(ev).push(st.route.length > 1 ? `${nestOf(n)}の枝も、ゆれた！（その次だ）` : `${nestOf(n)}の枝が、ゆれた！`);
    if (cf.n === 1 && n === 'futoi' && !isShut(b, st, n) && st.solo++ % 2 === 0) { st.shut[n] = FUURA; post(ev).push('羽の音。', 'フウラが、太い枝に、止まった！'); ev.c18kFuura = { id: g.id }; }
  }
  if (!ev.c18kFuura) ev.c18kSway = { id: g.id, route: [...st.route], at: st.at };
  ev.atbAfter = -cf.wait.sway;
}
// 移る（ふさがれて いれば 残った 巣へ。細い枝から 動けなければ 折れる）
function shift(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push('枝が、大きくゆれた。'); return; }
  const want = st.route.shift() || 'ha', t = inside(b, st, want), bird = st.shut[want] === FUURA;
  let to = want;
  if (t || bird) {
    to = st.at === 'hoso' ? 'hoso' : NESTS.find((n) => n !== want && n !== st.at) || 'ha';
    if (isShut(b, st, to) && to !== 'hoso') to = 'hoso';
  }
  delete st.shut[want];
  if (t) {
    ev.fx = { ...ev.fx, targets: [t.id] };
    ev.lines.push(`${c.name}は、${t.name}を、つつき出した！`);
    raw(b, c, t, byN(t.defending ? cf.poke.guard : cf.poke.k, cf.n), ev);
    ev.upd.push(t);
    st.pokes++;
  }
  const stay = to === st.at;
  if (stay && to === 'hoso') {
    Object.assign(st, { at: null, fell: 1, creak: 0, route: [], shut: {} });
    st.falls++;
    ev.lines.push('枝が、折れた！', '借り巣は、真っ逆さまだ！');
    ev.c18kFall = { id: c.id };
    ev.atbAfter = -cf.wait.fall;
  } else {
    st.at = to;
    st.creak = to === 'hoso' ? 1 : 0;
    st[`n_${to}`]++;
    ev.lines.push(stay ? `${c.name}は、動かない。` : `${c.name}は、${nestOf(to)}へ、移った！`);
    if (st.creak) ev.lines.push('細い枝が、みし、と鳴った。');
    const k = !stay && cf.drop[to];
    if (k) { // 深い 巣ほど、入った 時に 羽が あふれて 降る（細い枝では 降らない）
      ev.lines.push('よその巣の羽が、降って来た！');
      for (const a of freeAllies(b)) if (a !== t) { raw(b, c, a, byN(k, cf.n) * (a.defending ? 0.5 : 1), ev); ev.upd.push(a); }
    }
    ev.c18kMove = { id: c.id, n: to, shut: t || bird ? 1 : 0 };
    ev.atbAfter = -cf.wait.move;
  }
  st.phase = 'hit';
  ev.upd.push(c);
}
function climb(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) Object.assign(st, { at: 'ha', fell: 0, phase: 'hit', route: [], shut: {} });
  ev.lines.push(`${c.name}は、枝を伝って、もどった。`);
  ev.c18kClimb = { id: c.id };
  ev.atbAfter = -cf.wait.move;
  ev.upd.push(c);
}
// ふさぐ 人（オート）: 行かせたくない 巣（細い枝 いがい）が ゆれた 時、元気な 人が 1人
function blocker(b, c, st, cf, all) {
  const n = st.fell || st.won ? null : st.route[0];
  if (!n || n === 'hoso' || isShut(b, st, n) || waiting(b, ENTER)) return null;
  const poke = byN(cf.poke.k, cf.n), l = people(b).filter((a) => (all || !human(a)) && ratio(a) > poke + 0.12).sort((p, q) => ratio(q) - ratio(p));
  return l[0] === c ? { type: 'ability', id: ENTER } : null;
}
export const KARISU_KIT = {
  cmds: [ENTER],
  init: () => ({ at: 'ha', phase: 'hit', route: [], shut: {}, creak: 0, fell: 0, fast: 0, solo: 0, enters: 0, pokes: 0, falls: 0, n_futoi: 0, n_ha: 0, n_hoso: 0 }),
  hello: () => ['影が、三つの巣を、見比べている。'],
  tell: (b, st) => (st.fell ? 'ochi18' : st.at === 'hoso' ? 'asai18' : null),
  next: (b, st, cf, stuck) => (st.fell ? CLIMB : stuck ? null : st.phase === 'move' ? SHIFT : null),
  block: (b, st, cmd) => (cmd.id !== ENTER ? null : !st.route.length ? '枝は、ゆれていない' : !openSway(b, st) ? 'もう、ふさいでいる' : null),
  fx: { c18kEnter: enter, c18kShift: shift, c18kClimb: climb },
  hit: (b, st, cf) => (st.fell ? cf.hit.ochi : cf.hit[st.at]),
  after: (b, c, ev, st, cf, g) => {
    if (!st.fast && ratio(g) <= 0.5) { st.fast = 1; post(ev).push('借り巣は、二つ先の巣まで、見ている。'); ev.c18kFast = { id: g.id }; ev.upd?.push(g); }
    if (!ownAct(c, ev, st)) return;
    st.phase = 'move';
    sway(b, g, ev, st, cf);
    ev.upd?.push(g);
  },
  plan: (b, c, st, cf, decide) => {
    const cmd = early(b, c, decide, 0.5);
    if (cmd && people(b).some((a) => ratio(a) < 0.3)) return cmd;
    return blocker(b, c, st, cf, !people(b).some(human)) || cmd;
  },
  needs: (b, c, st, cf) => blocker(b, c, st, cf, true),
  clear: (b, st) => Object.assign(st, { route: [], shut: {}, creak: 0, fell: 0 }),
  down: () => ['さした枝が、ばらばら、落ちる。', '影が、小さくなって行く……。'],
  // at18 いる 巣・next18 ゆれた 巣（順）・shut18d { 巣: 先に 入った 人 }・creak18 細い枝が 鳴って いる・fell18 落ちた・fuura18 太い枝に フウラ
  pub: (b, st, cf) => {
    const on = !st.won;
    return { at18: on ? st.at : null, next18: on ? [...st.route] : [], shut18d: on ? Object.fromEntries(Object.entries(st.shut).filter(([n, id]) => id !== FUURA && inside(b, st, n))) : {}, creak18: on ? st.creak : 0, fell18: on ? st.fell : 0, open18: on ? st.fell : 0, fuura18: on && st.shut.futoi === FUURA ? 1 : 0, fast18: st.fast, solo18: cf.n === 1 ? 1 : 0 };
  },
};

// ═════════════ 息づまり・大息づまり ═════════════
const muneOf = (st, a) => st.mune[a.id] || 0;
const chooser = (b) => (b.queue || []).find((q) => q.cmd?.id === BLOW)?.id || null; // 「息を吐く」を えらんだ（まだ 動いて いない）人
const turnOf = (b, st) => chooser(b) || st.blew || null; // この 間の 吐く 番の 人
const power = (n, cf) => (n >= cf.cap - 1 ? 3 : Math.min(2, n)); // 胸いっぱい … 3
const inflow = (st, a) => (st.snore || st.aim === a.id ? 2 : 1); // 次に 動いた 時に 入る 数
const back = (a, n) => { a.atb = Math.min(a.atb, -n); };

function blow(b, c, ev, st, cf) {
  selfFx(c, ev, 'ally');
  const n = st && !st.won && st.mune ? muneOf(st, c) : 0, g = st && b.get(st.body);
  if (!n) { c.defending = true; ev.lines.push(`${c.name}は、息をととのえて、身を守った。`); ev.upd.push(c); return; }
  st.mune[c.id] = 0;
  const t = st.blew && st.blew !== c.id ? b.get(st.blew) : null;
  if (t?.alive) { // 風と 風が ぶつかる
    st.loose = 0;
    st.clashes++;
    ev.fx = { ...ev.fx, targets: [c.id, t.id] };
    ev.lines.push('風と風が、ぶつかった！', `${c.name}と${t.name}は、むせた！`);
    for (const x of [c, t]) { raw(b, g, x, cf.clash, ev); if (x !== c) back(x, cf.wait.cough); }
    ev.atbAfter = -cf.wait.cough;
    ev.c18iClash = { ids: [c.id, t.id] };
    ev.upd.push(c, t, g);
    return;
  }
  const k = power(n, cf);
  Object.assign(st, { blew: c.id, loose: k });
  st.blows[k - 1]++;
  ev.fx = { ...ev.fx, targets: [g.id] };
  ev.lines.push([`${c.name}は、ふう、と吐いた。`, `${c.name}は、強く吐き返した！`, `${c.name}は、胸いっぱいの風を、吐き返した！！`][k - 1]);
  const d = wound(g, cf.blow.k[k - 1], ev);
  if (d) ev.lines.push(`${g.name}に、${d}のダメージ！`);
  ev.lines.push(cf.dim ? '垂れた布が、ゆるんだ。' : k > 1 ? '帆が、ゆるんだ！' : '上の帆が、少し、ゆるんだ。');
  ev.c18iBlow = { id: c.id, k };
  ev.upd.push(c, g);
}
// 風が 胸に 入る（two … 守って いない 人 みんなに 2つ）
function breathe(b, g, ev, st, cf, l = post(ev), two = false) {
  const ts = people(b), full = [];
  if (!two && !st.aim) l.push('古い風が、みんなの胸に、入って来た。');
  for (const a of ts) {
    const more = two || st.aim === a.id;
    if (a.defending) { if (st.aim === a.id) l.push(`${a.name}は、息を止めて、こらえた。`); continue; }
    if (st.aim === a.id) l.push(`重い風が、${a.name}の胸に入った！`);
    st.mune[a.id] = muneOf(st, a) + (more ? 2 : 1);
    st.ins++;
    if (st.mune[a.id] >= cf.cap) full.push(a);
  }
  Object.assign(st, { aim: null });
  ev.c18iIn = { id: g.id };
  if (full.length) {
    st.chokes += full.length;
    l.push(`${names(full)}は、こらえきれず、むせた！`, '風が、あふれ出す！');
    for (const a of full) { st.mune[a.id] = 0; back(a, cf.wait.cough); }
    const k = cf.choke[Math.min(cf.choke.length, full.length) - 1] * byN(cf.chokeN, cf.n);
    for (const a of freeAllies(b)) raw(b, g, a, k * (a.defending ? 0.5 : 1), ev);
    ev.c18iChoke = { ids: full.map((a) => a.id) };
  }
  ev.upd?.push(g, ...ts);
}
const heavy = (b, c, ev, st, cf) => {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push('木のこぶが、鳴った。'); return; }
  ev.fx = { ...ev.fx, targets: st.aim ? [st.aim] : [c.id] };
  ev.lines.push('古い風が、みんなの胸に、入って来た。');
  breathe(b, c, ev, st, cf, ev.lines);
};
function still(b, c, ev, st) {
  selfFx(c, ev);
  ev.lines.push(`${c.name}は、息を、止めた。`);
  if (st) st.quiet = 1;
  ev.c18iStill = { id: c.id };
  ev.upd.push(c);
}
function snore(b, c, ev, st, cf) {
  selfFx(c, ev);
  ev.lines.push('いびきが、とぎれた。', '……来る！');
  if (st) st.snore = 1;
  ev.warn = true;
  ev.c18iSnore = { id: c.id };
  ev.atbAfter = -cf.wait.snore;
  ev.upd.push(c);
}
function roar(b, c, ev, st, cf) {
  const ts = freeAllies(b);
  selfFx(c, ev, 'enemy', ts);
  ev.lines.push('大いびきが、根の底を、ゆらした！');
  if (!st || st.won) return;
  st.snore = 0;
  for (const t of ts) raw(b, c, t, byN(t.defending ? cf.roar.guard : cf.roar.k, cf.n), ev);
  breathe(b, c, ev, st, cf, ev.lines, true);
}
// 息を 吐く 人・守る 人（しかけを 知って いる 人・オート）
//   all … 人の 番も えらぶ（しかけを 知って いる 人）。オートの 仲間は、人が 吐けそうな 間は 口を 閉じて 待つ（idle 2回まで）
function breath(b, c, st, cf, all) {
  const n = muneOf(st, c), over = n + inflow(st, c) >= cf.cap, guard = over ? { type: 'defend' } : null;
  if (!n) return null;
  if (turnOf(b, st)) return guard;
  const l = people(b), heavyOnes = l.filter((a) => muneOf(st, a) >= 2);
  if (!all && !human(c)) {
    const wait = l.some((a) => human(a) && muneOf(st, a) >= 1) && st.idle < 2;
    if (wait) return guard;
  }
  const best = l.filter((a) => all || !human(a)).sort((p, q) => muneOf(st, q) - muneOf(st, p) || (inflow(st, q) - inflow(st, p)) || ratio(p) - ratio(q))[0];
  if (best === c && (n >= cf.cap - 1 || over || heavyOnes.length > 1 || (st.snore && n > 0))) return { type: 'ability', id: BLOW };
  return guard;
}
const ikiKit = (big) => ({
  cmds: [BLOW],
  init: () => ({ mune: {}, blew: null, loose: 0, quiet: 0, aim: null, snore: 0, fast: 0, idle: 0, acts: 0, blows: [0, 0, 0], clashes: 0, chokes: 0, ins: 0 }),
  hello: () => (big ? ['根の底で、だれよりも古い風が、', '寝息を立てている。'] : ['古い風が、行き先を、探している。']),
  tell: (b, st) => (st.snore ? 'ibiki18' : st.loose > 1 ? 'yurumu18' : st.aim ? 'muku18' : st.quiet ? 'tome18' : null),
  next: (b, st, cf, stuck) => {
    if (st.snore) return ROAR;
    if (st.aim) return HEAVY;
    if (stuck) return null;
    if (cf.snoreEvery && st.acts && st.acts % cf.snoreEvery === 0) { st.acts++; return SNORE; }
    if (st.acts && st.acts % cf.stillEvery === 0) { st.acts++; return STILL; }
    st.acts++;
    return null;
  },
  block: (b, st, cmd, c) => {
    if (cmd.id !== BLOW) return null;
    if (c && !muneOf(st, c)) return 'まだ、風が無い';
    const t = turnOf(b, st);
    return t && c && t !== c.id && 'seen' in cmd && cmd.seen !== t ? `今は、${b.get(t)?.name}の番` : null; // まだ 画面で 見て いなかった 人（知って いて 重ねるのは えらべる）
  },
  chosen: (b, st, cmd) => cmd?.id === BLOW, // だれかが えらんだら、すぐ みんなの 画面へ
  fx: { c18iBlow: blow, c18iHeavy: heavy, c18iStill: still, c18iSnore: snore, c18iRoar: roar },
  hit: (b, st, cf) => (st.loose ? cf.loose[st.loose - 1] : cf.shut),
  after: (b, c, ev, st, cf, g) => {
    for (const a of b.allies) if (st.mune[a.id] && (!a.alive || a.fled)) st.mune[a.id] = 0;
    if (!st.fast && ratio(g) <= 0.5) { st.fast = 1; post(ev).push(big ? '寝息が、深くなった。' : '帆が、鳴っている。', '風の来るのが、早くなった！'); ev.c18iFast = { id: g.id }; ev.upd?.push(g); }
    if (c?.id !== st.body) {
      if (ev.fx?.type === 'defend' && !human(c) && muneOf(st, c) >= cf.cap - 1 && people(b).some(human)) post(ev).push(`${c.name}は、口を閉じて、待っている。`);
      return;
    }
    st.idle = st.blew ? 0 : st.idle + 1;
    Object.assign(st, { blew: null, loose: 0 });
    if (ev.ability !== STILL) st.quiet = 0;
    if (ownAct(c, ev, st)) {
      breathe(b, g, ev, st, cf);
      st.sinceAim = (st.sinceAim || 0) + 1;
      if (st.fast && st.sinceAim >= cf.aimEvery) {
        const l = people(b), t = l.length ? b.rng.pick(l) : null;
        if (t) { st.aim = t.id; st.sinceAim = 0; post(ev).push(`こぶが、${t.name}の方へ、向いた。`); ev.c18iAim = { id: t.id }; ev.warn = true; }
      }
    }
    ev.atbAfter = Math.min(ev.atbAfter ?? 0, -(ev.c18iAim ? cf.wait.aim : cf.wait.beat)); // こぶが 向いた あとは、全員に 番が 来るまで
    ev.upd?.push(g);
  },
  plan: (b, c, st, cf, decide) => {
    const cmd = early(b, c, decide, 0.5), n = muneOf(st, c);
    if (n && n + inflow(st, c) >= cf.cap) return breath(b, c, st, cf, !people(b).some(human)) || cmd;
    return cmd || breath(b, c, st, cf, !people(b).some(human));
  },
  needs: (b, c, st, cf) => breath(b, c, st, cf, true),
  clear: (b, st) => Object.assign(st, { mune: {}, blew: null, loose: 0, aim: null, snore: 0, quiet: 0 }),
  down: () => (big ? ['八つ、数えた所で、', 'ふう、と、風が出た。'] : ['長い息が、一つ、', 'ほどけて行く……。']),
  // mune18 胸の 数（大息づまりは 0・1 少し・3 いっぱい だけ）・cap18 むせる 数・blow18 吐くと えらんだ 人・blew18 もう 吐いた 人・aim18 こぶが 向いた 人・loose18 帆の ゆるみ・tome18 息を 止めた・ibiki18 いびきが とぎれた・dim18 数を 出さない
  pub: (b, st, cf) => {
    const on = !st.won, m = {};
    for (const a of people(b)) { const n = muneOf(st, a); m[a.id] = !on ? 0 : cf.dim ? (n ? (n >= cf.cap - 1 ? 3 : 1) : 0) : n; }
    return { mune18: m, cap18: cf.dim ? 0 : cf.cap, dim18: cf.dim ? 1 : 0, blow18: on ? chooser(b) : null, blew18: on ? st.blew : null, aim18: on ? st.aim : null, loose18: on ? st.loose : 0, open18: on && st.loose > 1 ? 1 : 0, tome18: on ? st.quiet : 0, fast18: st.fast, ibiki18: on ? st.snore : 0 };
  },
});
export const IKI_KIT = ikiKit(false), OOIKI_KIT = ikiKit(true);
export const KITS18D = { karisu: KARISU_KIT, ikizumari: IKI_KIT, ooiki: OOIKI_KIT };
