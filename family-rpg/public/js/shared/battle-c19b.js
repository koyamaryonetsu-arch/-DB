// 第6部 第2章 第2幕の ボス「鳴りやまず」「くすぶり」の しかけ（土台は battle-c18.js。数は data/monsters-c19b.js の c18・文は docs/part6/serifu-c19b.txt の「戦いの言葉」）※ ネタバレ注意
//
// ・鳴りやまず（kind 'nariyamazu'）… しかけ「同じ事を、続けるか」
//   1. 音（oto[人] = [音, 数]）が 一人ずつの 頭の 上に のこる。音は 四つ（utsu 打つ・toku 呪文・iya いやし・mamo 守り）
//      同じ 音を 続けると 数が 3まで ふえて、強く なる（up。与える ダメージと いやし。守りの 音は 受ける ダメージが へる）。ちがう 事を すると、その 音の 一つ目から（番は 損しない）
//   2. every 回 動くと 耳を すます（mimi。前ぶれ）→ 次の 番に、重なった 数だけ その 人へ 返る（back。数だけで 決まる。守りの 音は backm）。満タンの 人は 倒れない
//   3. 命令「だまる」… 自分の 音を 消して、身を 守る。みんなの 音が 消えて いれば、自分の 音が ひびく（hibi。1回 休み・よく効く）。動けない 人・倒れた 人は 音が 無い
//   4. 返した 後は みんなの 音が 消える。体力が 半分からは、返した 後も 一つずつ のこる・耳を すますのも 早い
//   ・前の しかけとの ちがい: 前ぶれに 色や 声で 答える のでは なく、「続けて 得を 取るか、変えて 捨てるか、いつ そろって だまるか」
// ・くすぶり（kind 'kusuburi'）… しかけ「だれを、かくすか」
//   1. けむり（kemu [id, id]）は 二つだけ・消えない。人か ボスを 包む。始まりは 二つとも 家族へ
//      包まれた 人 … 一人を ねらう 技には ねらわれない・受ける ダメージが 小さい（veil）・打つ 力も 落ちる（weak）。いやし・道具は ふつう
//   2. 命令「あおぐ」… けむりを 一つ、えらんだ 相手（人・ボス）へ 送る。どちらが 動くかは 自動（自分の けむりが 先。無ければ、ボスに かかって いない 方）
//   3. ボスに 一つ … ボスは 当たりにくく（fog）力も 落ちる（dim）。二つとも … せきこむ（seki。1回 休み・open 倍）。その 間、だれも かくれて いない。その 後、けむりは 二人へ もどり、すぐ 火が 赤く なる
//   4. 火（iro）: ten くすぶり ／ aka 赤い（次の 番に はぜ火。nera の 人を ねらう。けむりの 中なら はずれるか かする）／ shiro 白い（はぜた 後。打った 人に 小さく はね返る ＝ いやしの 番の 目印）
//   5. 体力が 半分から、くすぶりが けむりを 一つ 自分へ 吸い込む（固く なる。あと 一つで せきこむ）
//   ・前の しかけとの ちがい: 色に 合う 手を 返す のでは なく、数の 決まった 物を「だれに 回すか」「いつ 全部 手放すか」
import { ABILITIES } from './data/abilities.js';
import { ITEMS } from './data/items.js';
import { DUAL_TECHS } from './data/dual.js';
import { AOGU, AOGUB, DAMARU, HAZE, KAERU, MIMI, NERAU, SUU } from './data/abilities-c19b.js';
import { early } from './battle-c18a.js';
import { raw, waiting, wound } from './battle-c18b.js';
import { base } from './battle-c14c.js';
import { byN, freeAllies, healing, hide, partsOf, people17 as people, post, selfFx } from './battle-c17-kit.js';
import { effAtk, effMag } from './battle.js';

const ratio = (a) => a.hp / a.maxHp;
const human = (a) => !!a.controller && !a.auto;
const ownAct = (c, ev, st) => c?.id === st.body && !!ev.ability && !/^c1[89]/.test(ABILITIES[ev.ability]?.effect.type || ''); // ボスの ふだんの 攻撃
const beat = (ev, n) => { ev.atbAfter = Math.min(ev.atbAfter ?? 0, -n); };
const half = (st, g) => !st.fast && ratio(g) <= 0.5;
const stuck = (a) => !!(a.status?.sleep || a.status?.paralyze || a.status?.rift || a.status?.prison);

// ═════════════ 鳴りやまず ═════════════
export const OTO19 = ['utsu', 'toku', 'iya', 'mamo'];
export const OTONAME19 = { utsu: '打つ', toku: '呪文', iya: 'いやし', mamo: '守り' };
const CARE = /heal|revive|regen|cure/i, SOFT = /^(debuff|buff|poison|sleep|confuse|blind|paralyze|silence|dispel|provoke|status|charge)/;
const FOE = new Set(['enemy', 'enemies', 'group', 'randomEnemy']);
// 合体技は 二人とも 同じ 音
function dualSound(id) {
  const l = DUAL_TECHS[id]?.parts || [], hit = l.find((p) => p.type === 'power');
  if (hit) return hit.kind === 'magic' ? 'toku' : 'utsu';
  return l.some((p) => CARE.test(p.type || '')) ? 'iya' : l.length ? 'mamo' : 'utsu';
}
// その 命令は どの 音か。だまる・あおぐ・動けない 番は null
export function soundOf(cmd) {
  if (!cmd) return null;
  if (cmd.type === 'attack' || cmd.type === 'mahouken') return 'utsu';
  if (cmd.type === 'dual') return dualSound(cmd.id);
  if (cmd.type === 'item') { const e = ITEMS[cmd.id]?.effect; return e && partsOf(e).some((p) => CARE.test(p.type || '')) ? 'iya' : 'mamo'; }
  if (cmd.type !== 'ability') return ['incapacitated', 'flee'].includes(cmd.type) ? null : 'mamo';
  const a = ABILITIES[cmd.id], ps = partsOf(a?.effect);
  if (!a || a.cmdOnly) return null;
  if (ps.some((p) => CARE.test(p.type || ''))) return 'iya';
  if (!FOE.has(a.target) || ps.every((p) => SOFT.test(p.type || ''))) return 'mamo';
  return a.kind === 'spell' || a.spellLike || ps.some((p) => p.type === 'magic') ? 'toku' : 'utsu';
}
const level = (st, c, s) => (st.oto[c.id]?.[0] === s ? Math.min(3, st.oto[c.id][1] + 1) : 1); // その 音を いま 出すと、いくつに なるか
// いま 動いて いる 人の 強さの 倍（ダメージも いやしも）
const loud = (b, st, cf, c) => { if (st.won || b.cur?.id !== c.id || c.kind === 'guest') return 1; const s = b.cur.goof ? null : soundOf(b.actCmd); return s ? cf.up[level(st, c, s) - 1] : 1; };
const ringing = (b, st) => people(b).filter((a) => st.oto[a.id] && !stuck(a));

function mimi(b, c, ev, st, cf) {
  selfFx(c, ev);
  ev.lines.push('結晶が、いっせいに、耳を、こちらへ向けた……。');
  if (!st || st.won) return;
  Object.assign(st, { mimi: 1, dama: {} });
  ev.c19nMimi = { id: c.id };
  ev.warn = true;
  beat(ev, cf.wait.mimi);
  ev.upd.push(c);
}
function kaeru(b, c, ev, st, cf) {
  const all = freeAllies(b).filter((a) => a.kind !== 'guest');
  selfFx(c, ev, 'enemy', all);
  if (!st || st.won) { ev.lines.push('……何も、返って来ない。'); return; }
  const ts = ringing(b, st);
  st.mimi = 0;
  st.acts = 0;
  if (!ts.length) {
    ev.lines.push('……何も、返って来ない。', '自分の音が、体の中で、ひびいた！');
    ev.fx.targets = [c.id];
    Object.assign(st, { hibi: 1, oto: {}, dama: {} });
    st.hibis++;
    ev.c19nHibi = { id: c.id };
    beat(ev, cf.wait.rest);
    ev.upd.push(c);
    return;
  }
  ev.fx.targets = ts.map((t) => t.id);
  const top = Math.max(...ts.map((t) => st.oto[t.id][1]));
  for (const t of ts) {
    const [s, n] = st.oto[t.id];
    ev.lines.push(s === 'mamo' ? `${t.name}の、小さな音が、返った。` : `${t.name}の音が、返って来た！`);
    raw(b, c, t, (s === 'mamo' ? cf.backm : cf.back)[n - 1] * (t.defending ? 0.5 : 1), ev);
    st.backs[n - 1]++;
  }
  // 返した 後は 消える。半分からは 一つずつ のこる
  st.oto = st.fast ? Object.fromEntries(ts.filter((t) => t.alive).map((t) => [t.id, [st.oto[t.id][0], 1]])) : {};
  st.dama = {};
  ev.c19nKaeru = { id: c.id, n: top };
  ev.atbAfter = cf.wait.kaeru; // 返した 後は、すぐ 次が 来る
  ev.upd.push(c, ...all);
}
function damaru(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  c.defending = true;
  ev.lines.push(`${c.name}は、息を止めた。`);
  if (st && !st.won && st.kind === 'nariyamazu') {
    if (st.oto[c.id]) ev.lines.push('音が、消えた。');
    delete st.oto[c.id];
    st.dama[c.id] = human(c) ? 2 : 1;
    st.damas++;
    ev.c19nDama = { id: c.id };
    ev.upd.push(b.get(st.body));
  }
  ev.upd.push(c);
}
// ───── 判断 ─────
const DAMA = { type: 'ability', id: DAMARU };
// 家族（人）が 「だまる」を えらんだか（えらんで まだ 動いて いない 人も）
const chose = (b, st) => Object.values(st.dama).includes(2) || (b.queue || []).some((q) => q.cmd?.id === DAMARU && human(b.get(q.id) || {}));
// ちがう 音に かえる 命令（s … さける 音）。打つ ⇔ 呪文 の どちらかが 無ければ、身を 守る
function other(b, c, decide, s) {
  const g = b.c18.body;
  if (s !== 'utsu' && effAtk(c) >= effMag(c) * 0.55) return { type: 'attack', target: g };
  if (s !== 'toku') {
    const id = [...c.abilities].reverse().find((x) => { const a = ABILITIES[x]; return a && !a.cmdOnly && a.target === 'enemy' && a.effect?.type === 'magic' && soundOf({ type: 'ability', id: x }) === 'toku' && b.validate(c, { type: 'ability', id: x }).ok; });
    if (id && effMag(c) >= effAtk(c) * 0.55) return { type: 'ability', id, target: g };
  }
  return { type: 'defend' };
}
// オート・自動の 仲間: 二つまでは 続ける・三つ目の 前に 変える。前ぶれの 後は、家族が だまるなら そろって だまる・ほかは 一つだけの 音に
function nariPlan(b, c, st, cf, decide) {
  const care = early(b, c, decide, 0.5), ok = care && level(st, c, soundOf(care)) <= 2;
  if (st.mimi) {
    if (ok && people(b).some((a) => ratio(a) < 0.3)) return care;
    if (chose(b, st) || (!people(b).some(human) && people(b).every((a) => ratio(a) >= 0.75))) return DAMA; // みんな オートの 時は、弱った 人が いない 時だけ そろって だまる
    if (st.dama[c.id] && !st.oto[c.id]) return DAMA; // もう 消した 人は、そのまま 待つ
  }
  if (ok) return care;
  const x = base(b, c, decide), s = soundOf(x);
  if (!s) return null;
  return level(st, c, s) > (st.mimi ? 1 : 2) ? other(b, c, decide, s) : x;
}
// 知って いる 人: 前ぶれまでは 続けて 重ねる。前ぶれの 後は、そろって だまる（倒れそうな 人が いる 時の いやし役だけ、先に いやす）
function nariNeeds(b, c, st, cf, decide) {
  if (!st.mimi) return null;
  if (decide && people(b).some((a) => ratio(a) < 0.35) && !b.queue.some((q) => healing(q.cmd))) { const was = c.tactics; c.tactics = 'heal'; try { const x = base(b, c, decide); if (healing(x) && level(st, c, 'iya') <= 2) return x; } finally { c.tactics = was; } }
  return DAMA;
}
export const NARI_KIT = {
  cmds: [DAMARU],
  init: () => ({ oto: {}, mimi: 0, hibi: 0, acts: 0, fast: 0, dama: {}, damas: 0, hibis: 0, backs: [0, 0, 0] }),
  hello: () => ['四十年の音が、いっぺんに、鳴り出した！', '（同じ事を続けると、強くなる。重なった分だけ、返って来る）'],
  tell: (b, st) => (st.hibi ? 'hibi19b' : st.mimi ? 'mimi19b' : null),
  next: (b, st, cf, no) => {
    st.hibi = 0;
    if (st.mimi) return KAERU;
    return !no && st.acts >= cf.every[st.fast] ? MIMI : null;
  },
  block: (b, st, cmd, c) => (cmd.id === DAMARU && !st.mimi && c && !st.oto[c.id] ? 'まだ、音が無い' : null),
  chosen: (b, st, cmd) => cmd?.id === DAMARU,
  fx: { c19nMimi: mimi, c19nKaeru: kaeru, c19nDama: damaru },
  hit: (b, st, cf, c) => loud(b, st, cf, c) * (st.hibi ? cf.open : 1),
  heal: (b, st, cf, c) => loud(b, st, cf, c),
  taken: (b, st, cf, t) => (st.oto[t.id]?.[0] === 'mamo' ? cf.mamo[st.oto[t.id][1] - 1] : 1),
  after: (b, c, ev, st, cf, g) => {
    for (const a of b.allies) if (!a.alive || a.fled) { delete st.oto[a.id]; delete st.dama[a.id]; }
    if (c?.side === 'ally' && c.kind !== 'guest' && c.alive) {
      const off = stuck(c) || ['sleep', 'paralyze', 'fizzle', 'n1RiftTurn'].includes(ev.fx?.type), s = off ? null : ev.goof ? 'mamo' : soundOf(b.lastCmd);
      if (off) { if (st.oto[c.id]) { delete st.oto[c.id]; ev.upd?.push(g); } } else if (s) {
        for (const id of ev.dual?.m || [c.id]) {
          const a = b.get(id);
          if (!a?.alive || a.kind === 'guest') continue;
          const n = level(st, a, s);
          st.oto[id] = [s, n];
          delete st.dama[id];
          if (a === c && n > 1) post(ev).push(n > 2 ? `${a.name}の音が、鳴り響く！` : `${a.name}の音が、重なった！`);
          if (a === c) ev.c19nOto = { id, s, n };
        }
        ev.upd?.push(g);
      }
    }
    if (half(st, g)) { st.fast = 1; post(ev).push('かさが、一まい、割れた！', '音が、消えきらなくなった！'); ev.c19nWare = { id: g.id }; ev.upd?.push(g); }
    if (!ownAct(c, ev, st)) return;
    st.acts++;
    beat(ev, cf.wait.beat);
    ev.upd?.push(g);
  },
  plan: nariPlan,
  needs: nariNeeds,
  clear: (b, st) => Object.assign(st, { oto: {}, mimi: 0, hibi: 0, dama: {} }),
  down: () => ['鳴りやまずが、初めて、', 'だまった。'],
  // oto19 { 人: [音, 数] }・mimi19 耳を すまして いる・dama19 だまると えらんだ 人（もう 消した 人も）・left19 耳を すますまでの 番
  pub: (b, st, cf) => {
    const on = !st.won;
    return { oto19: on ? Object.fromEntries(Object.entries(st.oto).map(([id, x]) => [id, [...x]])) : {}, mimi19: on ? st.mimi : 0, dama19: on ? [...new Set([...(b.queue || []).filter((q) => q.cmd?.id === DAMARU).map((q) => q.id), ...(st.mimi ? Object.keys(st.dama).map((k) => b.allies.find((a) => String(a.id) === k)?.id ?? k) : [])])] : [], left19: on ? Math.max(0, cf.every[st.fast] - st.acts) : 0, open18: on && st.hibi ? 1 : 0, fast18: st.fast };
  },
};

// ═════════════ くすぶり ═════════════
const inKemu = (st, a) => st.kemu.includes(a.id);
const onBoss = (st) => st.kemu.filter((id) => id === st.body).length;
const weakest = (b, not = []) => people(b).filter((a) => !not.includes(a.id)).sort((p, q) => ratio(p) - ratio(q) || p.maxHp - q.maxHp)[0] || null;
// けむりが 二人の ところへ（1人なら 二つとも）
function settle(b, st) { const p = weakest(b), q = p && (weakest(b, [p.id]) || p); st.kemu = p ? [p.id, q.id] : [st.body, st.body]; }
// どちらの けむりが 動くか: 自分の けむり → ボスに かかって いない 方 → ボスの けむり。もう 相手に かかって いる 物は 動かさない
const mover = (st, c, to) => { const free = [0, 1].filter((i) => st.kemu[i] !== to); return free.find((i) => st.kemu[i] === c.id) ?? free.find((i) => st.kemu[i] !== st.body) ?? free[0] ?? -1; };
const sent = (b) => (b.queue || []).filter((q) => q.cmd?.id === AOGU || q.cmd?.id === AOGUB);
const sentTo = (b, id) => sent(b).some((q) => (q.cmd.id === AOGUB ? b.c18.body : q.cmd.target) === id);
const seen = (b, st) => people(b).filter((a) => !inKemu(st, a));

function aogu(b, c, ev, st, cf, a) {
  const boss = !!a.effect.boss, t = boss ? b.get(st?.body) : b.get(b.actCmd?.target) || c;
  selfFx(c, ev, boss ? 'enemy' : 'ally', [t || c]);
  if (!st || st.won || st.kind !== 'kusuburi' || !t?.alive || st.seki || (t.id !== st.body && inKemu(st, t))) {
    c.defending = true;
    ev.lines.push(`${c.name}は、けむりを見て、身を守った。`);
    ev.upd.push(c);
    return;
  }
  const i = mover(st, c, t.id), from = st.kemu[i];
  if (i >= 0) st.kemu[i] = t.id;
  st.fans[boss ? 1 : 0]++;
  ev.lines.push(`${c.name}は、けむりをあおいだ！`);
  if (!boss) ev.lines.push(`けむりが、${t.name}を、包んだ！`);
  else if (onBoss(st) > 1) cough(b, ev, st, cf, t);
  else ev.lines.push(`けむりが、${t.name}に、かかった！火が、見えにくい！`);
  ev.c19kAogu = { id: c.id, to: t.id, from, n: onBoss(st) };
  ev.upd.push(c, t, b.get(st.body), ...(b.get(from) ? [b.get(from)] : []));
}
function cough(b, ev, st, cf, g) {
  Object.assign(st, { seki: 1, iro: 'ten', nera: null, acts: 0 });
  st.sekis++;
  Object.assign(g, { atb: Math.min(g.atb, -cf.wait.seki), ready: false, queued: false, telegraph: null });
  b.queue = b.queue.filter((q) => q.id !== g.id);
  ev.lines.push(`${g.name}が、せきこんだ！火が、むき出しだ！`);
  ev.c19kSeki = { id: g.id };
}
function nerau(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}の火が、赤い。`); return; }
  if (st.seki) { st.seki = 0; settle(b, st); ev.lines.push('せきといっしょに、けむりが、二人のところへ、もどった。'); ev.c19kBack = { id: c.id }; }
  const l = seen(b, st), t = b.rng.pick(l.length ? l : people(b));
  Object.assign(st, { iro: 'aka', nera: t?.id ?? null, acts: 0 });
  st.akas++;
  ev.lines.push(`${c.name}の火が、赤い。${t ? `${t.name}を、見ている……。` : ''}`);
  ev.c19kAka = { id: c.id, to: t?.id ?? null };
  ev.warn = true;
  beat(ev, cf.wait.aka);
  ev.upd.push(c, ...people(b));
}
function haze(b, c, ev, st, cf) {
  const t = b.get(st?.nera), alive = t?.alive && !t.fled && !t.status?.rift ? t : null;
  selfFx(c, ev, 'enemy', alive ? [alive] : [c]);
  ev.lines.push('火が、はぜた！');
  if (!st || st.won) return;
  let hit = 0;
  if (alive && inKemu(st, alive)) {
    st.saves++;
    if (b.rng.chance(cf.miss)) ev.lines.push('火は、けむりを、つきぬけた。');
    else { ev.lines.push(`火が、${alive.name}を、かすった。`); raw(b, c, alive, cf.graze * (alive.defending ? 0.5 : 1), ev); }
  } else if (alive) { hit = 1; st.bangs++; raw(b, c, alive, cf.haze * (alive.defending ? 0.5 : 1), ev);
    const l = seen(b, st).filter((x) => x !== alive && x.alive); // 火の粉: けむりの 外に いる ほかの 人へ
    if (l.length) { ev.lines.push('火の粉が、けむりの外へ、飛び散った！'); ev.fx.targets = [alive, ...l].map((x) => x.id); for (const x of l) raw(b, c, x, cf.kona * (x.defending ? 0.5 : 1), ev); ev.upd.push(...l); }
  } else ev.lines.push('けれど、そこには、だれもいない。');
  Object.assign(st, { iro: 'shiro', nera: null, acts: 0 });
  ev.c19kHaze = { id: c.id, to: alive?.id ?? null, hit };
  beat(ev, cf.wait.haze);
  ev.upd.push(c, ...(alive ? [alive] : []));
}
function suu(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}が、けむりを、吸い込んだ。`); return; }
  const i = st.kemu.findIndex((id) => id !== st.body);
  ev.lines.push(`${c.name}が、けむりを、一つ、吸い込んだ！`, '攻撃が、当たりにくくなった！');
  ev.c19kSuu = { id: c.id, from: st.kemu[i] };
  if (i >= 0) st.kemu[i] = st.body;
  Object.assign(st, { iro: 'ten', sucked: 1 });
  beat(ev, cf.wait.beat);
  ev.upd.push(c, ...people(b));
}
// ───── 判断 ─────
// だれを ねらって いるか 見て、けむりの 外なら 送る（all … 家族の 番も えらぶ ＝ 知って いる 人）
function guardNera(b, c, st, all) {
  const t = b.get(st.nera);
  if (st.iro !== 'aka' || !t?.alive || inKemu(st, t) || sentTo(b, t.id)) return null;
  if (!all && sent(b).some((q) => human(b.get(q.id) || {}))) return null;
  return { type: 'ability', id: AOGU, target: t.id };
}
const toBoss = { type: 'ability', id: AOGUB };
function kusuPlan(b, c, st, cf, decide) {
  const x = early(b, c, decide, 0.5);
  if (x && people(b).some((a) => ratio(a) < 0.3)) return x;
  if (!st.seki && !sent(b).some((q) => human(b.get(q.id) || {}))) {
    const g = guardNera(b, c, st, false);
    if (g) return g;
    if (onBoss(st) === 1 && st.iro !== 'aka' && !sent(b).length) return toBoss;
  }
  const t = b.get(st.nera);
  if (st.iro === 'aka' && t === c && !inKemu(st, c) && !sentTo(b, c.id)) return { type: 'defend' };
  return x;
}
// 知って いる 人: 赤い 時は ねらわれた 人へ。くすぶって いる 間に、二人で 二つとも ボスへ（弱って いる 人が いる 間は、先に 立て直す）
function kusuNeeds(b, c, st) {
  if (st.seki) return null;
  const g = guardNera(b, c, st, true);
  if (g) return g;
  if (st.iro === 'aka') return b.get(st.nera) === c && !inKemu(st, c) && !sentTo(b, c.id) ? { type: 'defend' } : null;
  const left = 2 - onBoss(st) - sent(b).filter((q) => q.cmd.id === AOGUB).length;
  if (left < 1 || people(b).some((a) => ratio(a) < 0.45)) return null;
  // 手の 空いて いる 人の 中で、けむりの 中の 人 → 力の 弱い 人の じゅん
  const l = people(b).filter((a) => !sent(b).some((q) => q.id === a.id)).sort((p, q) => (inKemu(st, q) ? 1 : 0) - (inKemu(st, p) ? 1 : 0) || Math.max(effAtk(p), effMag(p)) - Math.max(effAtk(q), effMag(q)));
  return l.indexOf(c) >= 0 && l.indexOf(c) < Math.max(left, 1) ? toBoss : null;
}
export const KUSU_KIT = {
  cmds: [AOGU, AOGUB],
  init: () => ({ kemu: [], iro: 'ten', nera: null, seki: 0, acts: 0, fast: 0, sucked: 0, fans: [0, 0], sekis: 0, akas: 0, bangs: 0, saves: 0 }),
  // 一人を ねらう 技は、けむりの 中の 人を ねらわない
  setup: (b, body, st) => {
    settle(b, st);
    hide(body, 'decideHook', (bb, m) => {
      if (m.telegraph) return null;
      const s = bb.c18, list = m.actions.filter((a) => ABILITIES[a.id] && !(a.cond && m.recent.includes(a.cond.split(':')[1]))), a = bb.rng.weighted(list), one = ABILITIES[a.id].target === 'enemy';
      m.recent.push(a.id);
      if (m.recent.length > 3) m.recent.shift();
      const l = seen(bb, s);
      return { type: 'ability', id: a.id, ...(one && l.length ? { target: bb.rng.pick(l).id } : {}) };
    });
  },
  hello: () => ['灰の中から、赤い物が、体を起こした！', 'けむりが、二つ、みんなの上に、かかった！', '（けむりは、二つだけ。消えない。包まれた人は、当たらないが、弱い）'],
  tell: (b, st) => (st.seki ? 'seki19b' : st.iro === 'aka' ? 'aka19b' : null),
  next: (b, st, cf, no) => {
    if (st.seki) return NERAU;
    if (st.iro === 'aka') return HAZE;
    if (no) return null;
    if (st.fast && !st.sucked && !onBoss(st)) return SUU;
    return st.acts >= cf.every ? NERAU : null;
  },
  block: (b, st, cmd) => {
    if (cmd.id !== AOGU && cmd.id !== AOGUB) return null;
    if (st.seki) return '今は、せきこんでいる';
    return cmd.id === AOGU && st.kemu.includes(cmd.target) ? 'もう、けむりの中だ。' : null;
  },
  chosen: (b, st, cmd) => cmd?.id === AOGU || cmd?.id === AOGUB,
  fx: { c19kAogu: aogu, c19kNerau: nerau, c19kHaze: haze, c19kSuu: suu },
  hit: (b, st, cf, c) => (inKemu(st, c) ? cf.weak : 1) * (st.seki ? cf.open : onBoss(st) ? cf.fog : 1),
  taken: (b, st, cf, t) => (inKemu(st, t) ? cf.veil : 1) * (onBoss(st) && !st.seki ? cf.dim : 1),
  after: (b, c, ev, st, cf, g) => {
    // 倒れた 人の けむりは、だれかの 方へ
    for (const i of [0, 1]) {
      const a = st.kemu[i] === st.body ? null : b.get(st.kemu[i]);
      if (st.kemu[i] === st.body || (a?.alive && !a.fled)) continue;
      const t = weakest(b, st.kemu) || weakest(b);
      if (!t) continue;
      st.kemu[i] = t.id;
      post(ev).push(`けむりが、${t.name}の方へ、流れた。`);
      ev.upd?.push(g);
    }
    // 白い 火は 熱い: 打った 人に 小さく はね返る（倒れない）
    if (st.iro === 'shiro' && c?.side === 'ally' && c.kind !== 'guest' && c.alive && (ev.results || []).some((r) => r.id === g.id && r.dmg > 0)) {
      const n = wound(c, cf.hot, ev);
      if (n) { post(ev).push(`白い火は、熱い！${c.name}に、${n}のダメージ！`); ev.upd?.push(c); }
    }
    if (half(st, g)) { st.fast = 1; st.sucked = 0; post(ev).push('くすぶりが、けむりを、吸い込み始めた！'); ev.c19kFast = { id: g.id }; ev.upd?.push(g); }
    if (!ownAct(c, ev, st)) return;
    st.acts++;
    st.iro = 'ten';
    if (st.acts >= cf.every) st.sucked = 0;
    beat(ev, cf.wait.beat);
    ev.upd?.push(g);
  },
  plan: kusuPlan,
  needs: kusuNeeds,
  clear: (b, st) => Object.assign(st, { kemu: [], iro: 'ten', nera: null, seki: 0 }),
  down: () => ['火が、一つ、うなずくように、', 'ゆれて、消えた。'],
  // kemu19 [id, id] けむりの いる 所・iro19 火（ten・aka・shiro）・nera19 ねらわれた 人・aogu19 { あおぐ 人: 送り先 }
  pub: (b, st) => {
    const on = !st.won;
    return { kemu19: on ? [...st.kemu] : [], iro19: on ? st.iro : 'ten', nera19: on ? st.nera : null, aogu19: on ? Object.fromEntries(sent(b).map((q) => [q.id, q.cmd.id === AOGUB ? st.body : q.cmd.target])) : {}, open18: on && st.seki ? 1 : 0, fast18: st.fast };
  },
};
void waiting;

// おうむ石の「言い返す」: 1つ 前の 音（だれかの 命令）が 呪文なら 呪文、ほかなら 打つ 技で 返す（どの 戦いでも・仲間でも）
function kaesu(b, c, ev, st, cf, a) {
  const e = soundOf(b.lastCmd) === 'toku' ? a.effect.magic : a.effect.phys;
  b.applyAbility(c, { ...a, effect: e }, b.actCmd || {}, ev, 1);
}
export const FX19B = { c19Kaesu: kaesu };
export const KITS19B = { nariyamazu: NARI_KIT, kusuburi: KUSU_KIT };
