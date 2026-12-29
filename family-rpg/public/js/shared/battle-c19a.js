// 第6部 第2章 第1幕の ボス「ねこそぎ」「ながあめ」の しかけ（土台は battle-c18.js。数は data/monsters-c19a.js の c18・文は docs/part6/serifu-c19a.txt の「戦いの言葉」）※ ネタバレ注意
//
// ・ねこそぎ（kind 'nekosogi'）… しかけ「三つの芽」
//   1. 三つの 所（s。0 土・1 芽・2 つぼみ・3 実。−1 … ない 所）。ねこそぎが ふつうに 攻撃する たびに 一段ずつ 育ち、土には 芽を 出す
//   2. 命令「つむ」（所ごとに 1つ）… つんだ 所は 土に もどり、残りが 一段 育つ。芽 … 何も ない・つぼみ … みんなの 体力が 少し もどる・実 … つんだ 人の 次の 攻撃が big 倍（big。回復や 強化では 消えない）
//   3. 実が のこって いると、ひげが のびる（reach。前ぶれ）→ 次の 番に 食べて 太る（grow 2回まで。力が fat 倍）。実の 力の 一撃を 受けると 1つ もどる。2回 太った 後は、もどるまで 食べに 来ない
//   4. 体力が 半分から、土から 出る 芽の 一つが、はじめから つぼみ
//   ・1人の 時: 芽は 二つ・食べに 来るまで 一回り 長い（2人の 時も）
//   ・前の しかけとの ちがい: まゆを こわす・実を なげる では なく、「いつ・どれを・だれが つむか」。つむ 1回と、残りの 育ちと、次の 一撃を くらべる
// ・ながあめ（kind 'nagaame'）… しかけ「空もよう」
//   1. 今・次・その次の 空（sky。ko 小雨・zaa どしゃ降り・kami 雷・hare 晴れ間）が いつも 見える。空が 移る 番と ふつうの 攻撃を くり返す
//   2. 命令「かさを開く」… 次の 二つの 空の 間、開いた まま（kasa）。体力の わりあいが いちばん 少ない 1人も 入る。どしゃ降りの 傷が 四分の一
//   3. 雷は 開いた かさに 落ちる（その 人が 痛い・隣は しびれて 番が おそい・かさは すぼむ）。だれも 開いて いなければ、ながあめに 落ちる（down。1回 休み・よく効く）
//   4. 晴れ間は 次の 空まで よく効く。体力が 半分から、空が 二つ 続けて 移る
//   ・空の 決まり: 雷・どしゃ降り・晴れ間は 二回 続かない・どしゃ降りの すぐ 後の 雷は 三回に 一回まで・はじめの 二つは 小雨 → どしゃ降り
//   ・前の しかけとの ちがい: 前ぶれ 1つに 答える のでは なく、二つ 先まで 見て、開くか 開かないかを 決める
import { ABILITIES } from './data/abilities.js';
import { EAT, KASA, PICK, PULL19, SKY } from './data/abilities-c19a.js';
import { early } from './battle-c18a.js';
import { raw, waiting, wound } from './battle-c18b.js';
import { byN, freeAllies, people17 as people, post, selfFx } from './battle-c17-kit.js';
import { effAtk, effMag } from './battle.js';

const ratio = (a) => a.hp / a.maxHp;
const human = (a) => !!a.controller && !a.auto;
const power = (a) => Math.max(effAtk(a), effMag(a));
const ownAct = (c, ev, st) => c?.id === st.body && !!ev.ability && !/^c1[89]/.test(ABILITIES[ev.ability]?.effect.type || ''); // ボスの ふだんの 攻撃
const beat = (ev, n) => { ev.atbAfter = Math.min(ev.atbAfter ?? 0, -n); };
const guard = (c, ev, line) => { c.defending = true; ev.lines.push(line); ev.upd.push(c); };
// 番が おくれる（えらんで いる とちゅうの 人は、その 行動の あとの 番が おくれる）
const slip = (st, a, n) => { if (a.ready || a.queued) st.slip[a.id] = n; else a.atb = Math.max(-n, a.atb - n); };
const slipped = (st, c, ev) => { if (c && st.slip[c.id]) { beat(ev, st.slip[c.id]); delete st.slip[c.id]; } };

// ═════════════ ねこそぎ ═════════════
export const SPOT19 = ['左', '真ん中', '右'];
export const pickId = (i) => PICK[i], spotOf = (id) => PICK.indexOf(id);
const SPOTS = [0, 1, 2];
// 太ると、力が ます（dmgRate … 敵の 与える ダメージの 倍。人数で 合わせた 分と かけ合わせる）
const fat = (g, st, cf) => { g.dmgRate = cf.atk * byN(cf.fat, cf.n)[st.grow]; };
const claimed = (b) => (b.queue || []).filter((q) => PICK.includes(q.cmd?.id)).map((q) => ({ id: q.id, spot: spotOf(q.cmd.id) }));

function pick(b, c, ev, st, cf, a) {
  selfFx(c, ev, 'ally');
  const i = a.effect.spot, v = st && !st.won && st.kind === 'nekosogi' ? st.s[i] : 0;
  if (!(v > 0)) { guard(c, ev, `${c.name}は、土のようすを見て、身を守った。`); return; }
  const g = b.get(st.body);
  st.s[i] = 0;
  st.age[i] = 0;
  if (st.reach === i) st.reach = null;
  if (human(c)) st.mine = 1;
  st.picks[v - 1]++;
  const grew = SPOTS.filter((j) => j !== i && st.s[j] > 0 && st.s[j] < 3);
  for (const j of grew) st.s[j]++;
  if (v === 1) { ev.lines.push(`${c.name}は、芽をつんだ。`); if (grew.length) ev.lines.push('残りに、養分が回った！'); }
  if (v === 2) {
    ev.lines.push(`${c.name}は、つぼみをつんだ。`, 'いい香りで、少し、楽になった。');
    const l = freeAllies(b);
    for (const t of l) { const n = Math.max(0, Math.min(t.maxHp - t.hp, Math.round(t.maxHp * cf.bud))); if (n) { t.hp += n; (ev.results = ev.results || []).push({ id: t.id, heal: n }); } }
    ev.upd.push(...l);
  }
  if (v === 3) { st.big[c.id] = 1; ev.lines.push(`${c.name}は、実をつんで、食べた！`, '力が、わいてくる！'); }
  ev.c19nPick = { id: c.id, spot: i, v };
  ev.upd.push(c, g);
}
function eat(b, c, ev, st, cf) {
  selfFx(c, ev);
  const i = st?.reach;
  if (!st || st.won || i == null) { ev.lines.push('根のひげが、土の上を、さがしている。'); return; }
  st.s[i] = 0;
  st.age[i] = 0;
  st.reach = null;
  st.grow = Math.min(2, st.grow + 1);
  st.eats++;
  fat(c, st, cf);
  ev.lines.push(`${c.name}が、実を食べた！`, '体が、一回り、大きくなった！');
  ev.c19nEat = { id: c.id, spot: i, grow: st.grow };
  beat(ev, cf.wait.eat);
  ev.upd.push(c);
}
// 一段 育つ（土からは 芽。半分からは 一つが つぼみで 出る）
function grow(b, ev, st) {
  let top = 0, bud = st.fast;
  for (const i of SPOTS) {
    const v = st.s[i];
    if (v < 0) continue;
    if (v === 3) { st.age[i]++; continue; }
    st.s[i] = v === 0 && bud ? (bud = 0, 2) : v + 1;
    st.age[i] = 0;
    top = Math.max(top, st.s[i]);
  }
  if (top) post(ev).push(['', '芽が、出ている。', 'つぼみが、ふくらんだ。', '実が、なった！'][top]);
  ev.c19nGrow = { id: st.body, top };
}
// つむ 人（オート・しかけを 知って いる 人）
//   all … 人の 番も えらぶ。オートの 仲間は、家族が つんだ 間は つまない。ひげが のびた 後だけは、だれかが かならず つむ
function picker(b, c, st, all) {
  if (st.won) return null;
  const q = claimed(b), fruits = SPOTS.filter((i) => st.s[i] === 3 && !q.some((x) => x.spot === i));
  if (!fruits.length) return null;
  const l = people(b), can = l.filter((a) => all || !human(a)), strong = (x, y) => (st.big[x.id] || 0) - (st.big[y.id] || 0) || power(y) - power(x);
  // ひげが のびた 所: 今 動ける 人の 中で いちばん 力の 強い 人（実の 力を まだ 持って いない 人が 先）
  if (fruits.includes(st.reach)) return can.filter((a) => a === c || (a.atb >= 70 && !b.queue.some((x) => x.id === a.id))).sort(strong)[0] === c ? { type: 'ability', id: PICK[st.reach] } : null;
  if (st.big[c.id] || (!all && (st.mine || q.some((x) => human(b.get(x.id))))) || l.some((a) => ratio(a) < 0.55)) return null; // 体力が 少ない 人が いる 間は、先に 立て直す
  const at = can.filter((a) => !st.big[a.id] && !q.some((x) => x.id === a.id)).sort(strong).indexOf(c);
  return at >= 0 && at < fruits.length && at < Math.max(1, Math.ceil(l.length / 2)) - q.length ? { type: 'ability', id: PICK[fruits[at]] } : null; // いやす 人の 手は、ふさがない
}
export const NEKO_KIT = {
  cmds: PICK,
  init: (b, cf) => ({ s: cf.n === 1 ? [1, -1, 1] : [1, 1, 1], age: [0, 0, 0], reach: null, grow: 0, fast: 0, big: {}, used: null, mine: 0, slip: {}, picks: [0, 0, 0], eats: 0, bigs: 0 }),
  hello: (b) => ['穴の上の根が、起き上がった！', `芽が、${b.c18.s.includes(-1) ? '二つ' : '三つ'}、置かれた。`],
  tell: (b, st) => (st.reach != null ? 'hige19' : st.grow ? 'futo19' : null),
  next: (b, st, cf, stuck) => { if (stuck || st.reach == null) return null; if (st.s[st.reach] === 3) return EAT; st.reach = null; return null; },
  block: (b, st, cmd) => { const i = spotOf(cmd.id); return i < 0 ? null : st.s[i] < 0 ? 'そこには、無い' : !st.s[i] ? '今は、土だけだ' : null; },
  chosen: (b, st, cmd) => PICK.includes(cmd?.id), // だれが どこを つむか、すぐ みんなの 画面へ
  fx: { c19nPick: pick, c19nEat: eat },
  hit: (b, st, cf, c) => { if (!st.big[c.id]) return 1; st.used = c.id; return cf.big; },
  after: (b, c, ev, st, cf, g) => {
    for (const a of b.allies) if (!a.alive || a.fled) delete st.big[a.id];
    slipped(st, c, ev);
    if (st.used) { // 実の 力を 使った
      delete st.big[st.used];
      st.used = null;
      st.bigs++;
      ev.c19nBig = { id: g.id };
      if (st.grow) { st.grow--; fat(g, st, cf); post(ev).push(`${g.name}の体が、一回り、もどった！`); }
      ev.upd?.push(g);
    }
    if (!st.fast && ratio(g) <= 0.5) { st.fast = 1; post(ev).push('根のひげが、増えた！', '実になるのが、早くなった！'); ev.c19nFast = { id: g.id }; ev.upd?.push(g); }
    if (!ownAct(c, ev, st)) return;
    st.mine = 0;
    if (ev.ability === PULL19) for (const id of ev.fx?.targets || []) { const t = b.get(id); if (t?.alive && t.side === 'ally') { slip(st, t, cf.pull); post(ev).push(`${t.name}は、足を取られた！`); } }
    grow(b, ev, st);
    const ripe = st.grow < 2 ? SPOTS.filter((i) => st.s[i] === 3 && st.age[i] >= (cf.n < 3 ? 2 : 1)) : [];
    if (ripe.length) {
      st.reach = b.rng.pick(ripe);
      post(ev).push('根のひげが、実の方へ、のびている……。');
      ev.c19nReach = { id: g.id, spot: st.reach };
      ev.warn = true;
    }
    beat(ev, ripe.length ? cf.wait.reach : cf.wait.beat); // ひげが のびた あとは、つむ 番が、少なくとも 2人に 来るまで
    ev.upd?.push(g);
  },
  plan: (b, c, st, cf, decide) => early(b, c, decide, 0.5) || picker(b, c, st, !people(b).some(human)),
  needs: (b, c, st) => picker(b, c, st, true),
  clear: (b, st) => Object.assign(st, { reach: null, big: {}, s: st.s.map((v) => Math.min(v, 0)) }),
  down: () => ['ねこそぎの、ひげが、', '土を、放した。'],
  // me19 所ごとの 育ち（0 土・1 芽・2 つぼみ・3 実・−1 ない）・hige19 ひげが のびた 所・futo19 太った 数・big19 実の 力を もつ 人・tsumu19 { 所: つむと えらんだ 人 }
  pub: (b, st) => {
    const on = !st.won;
    return { me19: on ? [...st.s] : [], hige19: on ? st.reach : null, futo19: st.grow, big19: on ? Object.keys(st.big) : [], tsumu19: on ? Object.fromEntries(claimed(b).map((x) => [x.spot, x.id])) : {}, fast18: st.fast, open18: 0 };
  },
};

// ═════════════ ながあめ ═════════════
export const SKY19 = { ko: '小雨', zaa: 'どしゃ降り', kami: '雷', hare: '晴れ間' };
// 次の 空を つくる
function draw(b, st) {
  const last = st.sky.at(-1), w = { ko: 3, zaa: 5, kami: 3, hare: 2 };
  if (last !== 'ko') w[last] = 0;
  if (last === 'ko') w.ko = 1;
  if (last === 'zaa' && st.zk < 2) w.kami = 0;
  if (st.dry >= 5 && last !== 'hare') return 'hare'; // 晴れ間が 来ない ままに しない
  return b.rng.weighted(Object.entries(w).filter(([, n]) => n > 0).map(([s, n]) => ({ s, w: n }))).s;
}
function push(b, st, s = draw(b, st)) {
  if (st.sky.at(-1) === 'zaa') st.zk = s === 'kami' ? 0 : st.zk + 1;
  st.dry = s === 'hare' ? 0 : st.dry + 1;
  st.sky.push(s);
}
const openers = (b, st) => Object.keys(st.kasa).map((id) => b.allies.find((a) => String(a.id) === id)).filter((a) => a?.alive && !a.fled);
const inKasa = (st, a) => !!st.kasa[a.id] || Object.values(st.kasa).some((k) => k.in === a.id);
function shut(b, st, id) { delete st.kasa[id]; st.shuts++; }

function openKasa(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  if (!st || st.won || st.kind !== 'nagaame' || st.kasa[c.id]) { guard(c, ev, `${c.name}は、空を見て、身を守った。`); return; }
  const t = people(b).filter((a) => a !== c && !inKasa(st, a)).sort((p, q) => ratio(p) - ratio(q))[0] || null;
  st.kasa[c.id] = { left: 2, in: t?.id ?? null };
  st.opens++;
  ev.lines.push(`${c.name}は、かさを開いた！`);
  if (t) ev.lines.push(`${t.name}が、入った。`);
  ev.c19aKasa = { id: c.id, in: t?.id ?? null };
  ev.upd.push(c, b.get(st.body));
}
function sky(b, c, ev, st, cf) {
  const ts = freeAllies(b);
  selfFx(c, ev, 'enemy', ts);
  if (!st || st.won) { ev.lines.push('雨の音が、変わった。'); return; }
  st.sky.shift();
  push(b, st);
  st.down = 0;
  const now = st.sky[0], hurt = (k) => { for (const t of ts) raw(b, c, t, k * (inKasa(st, t) ? cf.inside : t.defending ? 0.5 : 1), ev); };
  st.n[now]++;
  if (now === 'ko') { ev.lines.push('小雨が、降っている。'); hurt(cf.ko); }
  if (now === 'zaa') { ev.lines.push('どしゃ降りになった！'); hurt(byN(cf.zaa, cf.n)); }
  if (now === 'hare') ev.lines.push('雲が、切れた！', '今なら、よく効く！');
  if (now === 'kami') {
    const l = openers(b, st), t = l.length ? b.rng.pick(l) : null;
    ev.lines.push('雷が、落ちた！');
    if (t) {
      const by = b.get(st.kasa[t.id].in);
      ev.lines.push(`${t.name}のかさに、落ちた！`);
      ev.fx = { ...ev.fx, targets: [t.id] };
      raw(b, c, t, byN(cf.kami, cf.n) * (t.defending ? 0.5 : 1), ev);
      if (by?.alive && !by.status?.rift) { slip(st, by, cf.by); ev.lines.push(`${by.name}は、しびれた！`); }
      shut(b, st, t.id);
      st.burns++;
    } else {
      ev.lines.push(`一番高い、${c.name}に、落ちた！`);
      ev.fx = { ...ev.fx, targets: [c.id] };
      const d = wound(c, cf.self, ev);
      if (d) ev.lines.push(`${c.name}に、${d}のダメージ！`);
      st.down = 1;
      st.selfs++;
    }
  }
  ev.c19aSky = { id: c.id, now, hit: st.down ? c.id : null };
  for (const id of Object.keys(st.kasa)) if (--st.kasa[id].left <= 0) { shut(b, st, id); if (!ev.lines.includes('かさが、すぼんだ。')) ev.lines.push('かさが、すぼんだ。'); }
  beat(ev, st.down ? cf.wait.rest : cf.wait.sky);
  st.hits = st.fast && ++st.run % 2 ? 0 : 1; // 半分から、空が 二つ 続けて 移る
  ev.upd.push(c, ...ts);
}
// かさを 開く 人・身を 守る 人（オート・しかけを 知って いる 人）
//   次が どしゃ降りで、その次が 雷で ない 時だけ 開く。オートの 仲間は、だれかが 開いて いたら 開かない（知って いる 人は 二人で 一本）
function shelter(b, c, st, cf, all) {
  const [, next, then] = st.sky, l = people(b), soon = !st.hits, dry = !inKasa(st, c);
  if (next === 'kami' && st.kasa[c.id] && soon) return { type: 'defend' };
  if (next !== 'zaa' || !dry) return null;
  const n = openers(b, st).length + waiting(b, KASA), max = all ? Math.ceil(l.length / 2) : 1;
  if (then !== 'kami' && n < max) {
    const cand = l.filter((a) => (all || !human(a)) && !inKasa(st, a)).sort((p, q) => power(p) - power(q));
    if (cand.indexOf(c) >= 0 && (cand.indexOf(c) < max - n || soon)) return { type: 'ability', id: KASA };
  }
  return soon && ratio(c) < byN(cf.zaa, cf.n) + 0.25 ? { type: 'defend' } : null;
}
export const AME_KIT = {
  cmds: [KASA],
  init: (b) => { const st = { sky: ['ko', 'zaa'], kasa: {}, down: 0, hits: 1, run: 0, fast: 0, zk: 0, dry: 0, slip: {}, opens: 0, shuts: 0, burns: 0, selfs: 0, n: { ko: 0, zaa: 0, kami: 0, hare: 0 } }; push(b, st, b.rng.chance(0.5) ? 'ko' : 'hare'); return st; },
  hello: () => ['四十年ぶんの雨雲が、', '体を、起こした！'],
  tell: (b, st) => (st.down ? 'kami19' : st.sky[0] === 'zaa' ? 'zaa19' : st.sky[0] === 'hare' ? 'hare19' : null),
  next: (b, st, cf, stuck) => (stuck || st.hits > 0 ? null : SKY[st.sky[1]]),
  block: (b, st, cmd, c) => (cmd.id === KASA && c && st.kasa[c.id] ? 'まだ、開いている' : null),
  chosen: (b, st, cmd) => cmd?.id === KASA,
  fx: { c19aKasa: openKasa, c19aSky: sky },
  hit: (b, st, cf) => (st.down ? cf.hit.down : st.sky[0] === 'hare' ? cf.hit.hare : 1),
  after: (b, c, ev, st, cf, g) => {
    slipped(st, c, ev);
    for (const [id, k] of Object.entries(st.kasa)) { // 倒れた 人の かさは とじる・隣が いなく なったら 空ける
      const a = b.allies.find((x) => String(x.id) === id), t = k.in != null && b.get(k.in);
      if (!a?.alive || a.fled) { delete st.kasa[id]; ev.upd?.push(g); } else if (t && (!t.alive || t.fled)) { k.in = null; ev.upd?.push(g); }
    }
    if (!st.fast && ratio(g) <= 0.5) { st.fast = 1; post(ev).push('雲が、低くなった！', '空の移りが、早くなる！'); ev.c19aFast = { id: g.id }; ev.upd?.push(g); }
    if (!ownAct(c, ev, st)) return;
    st.hits--;
    st.down = 0;
    beat(ev, cf.wait.beat);
    ev.upd?.push(g);
  },
  plan: (b, c, st, cf, decide) => {
    const all = !people(b).some(human), x = early(b, c, decide, 0.5);
    if (x && people(b).some((a) => ratio(a) < 0.3)) return x;
    return shelter(b, c, st, cf, all) || x;
  },
  needs: (b, c, st, cf) => shelter(b, c, st, cf, true),
  clear: (b, st) => Object.assign(st, { kasa: {}, down: 0 }),
  down: () => ['ながあめが、うすく、', 'ほどけて行く……。'],
  // sky19 [今, 次, その次]・kasa19 { 開いた 人: { in 隣, left あと いくつの 空 } }・hiraku19 開くと えらんだ 人・ochi19 雷が ながあめに 落ちた・soon19 次の 番に 空が 移る
  pub: (b, st) => {
    const on = !st.won;
    return { sky19: on ? st.sky.slice(0, 3) : [], kasa19: on ? Object.fromEntries(Object.entries(st.kasa).map(([id, k]) => [id, { ...k }])) : {}, hiraku19: on ? (b.queue || []).filter((q) => q.cmd?.id === KASA).map((q) => q.id) : [], ochi19: on ? st.down : 0, soon19: on && st.hits <= 0 ? 1 : 0, open18: on && (st.down || st.sky[0] === 'hare') ? 1 : 0, fast18: st.fast };
  },
};
export const KITS19A = { nekosogi: NEKO_KIT, nagaame: AME_KIT };
export { EAT, KASA, PICK, SKY };
