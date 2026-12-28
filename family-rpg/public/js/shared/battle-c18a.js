// 第6部 第1章 第1幕の 中ボス「錨鳴らし」・ボス「船呑み」の しかけ（土台は battle-c18.js。数は data/monsters-c18a.js の c18）※ ネタバレ注意
//
// ・錨鳴らし（kind 'ikari'）… しかけ「いかりを 下ろす」
//   1. 立って いる（mode stand。stand 回）→ 錨を 下ろす（drop。守りが 固い ＝ guard 倍。hold 回、鎖だけで 打つ）
//   2. 引き上げる（lift。胸が 開く ＝ open 倍。次の 番まで wait のびる）→ 振り下ろす錨（重い。身を 守ると 半分）→ 1 へ
// ・船呑み（kind 'nomi'）… しかけ「引き寄せ」
//   1. 人ごとに 所（pos 0 遠い・1 近い・2 口の 前）。近いほど 与える give 倍・受ける take 倍 が 大きい。かみ合わせは 近い 人ほど ねらう
//   2. breath 回 動くと「吸い始める」（air。次の 番まで wait のびる）→「引き寄せ」… 全員が step 歩 近づく（HP が deep より 下では 1回おきに 2歩。何歩かは いつも 先に 見える）
//      口の 前より 先に 行く 人は 飲まれる: 大きな ダメージ（たおれない）・動けない（status.rift の kind 'c18nomi'。turns 回で 自分で 出る ＝ 出る 所は 口の前）・船呑みの 傷が ふさがる（feed）
//   3. 飲まれた 人が いる 間に 仲間が spit ぶん 打つと 吐き出す（遠い 所へ もどる）→ むせる（rest 回 休み・rested 倍）
//   4. 命令「ふんばる」… 身を 守りながら 1歩 遠ざかる（だれでも。順番は 止まらない）。吸い始めた 後に ふんばった 人は、2歩の 息でも 飲まれない（口の 前で 止まる）
//   ・全員 飲まれた 時は 口を 閉じて いる だけ（何も しない）＝ 1人で 戦っても 進む
import { ABILITIES } from './data/abilities.js';
import { MONSTERS } from './data/monsters.js';
import { DROP, DRAG, LIFT, SWING, AIR, BREATH, HOLD, COUGH, BRACE } from './data/abilities-c18a.js';
import { NO_REACH, TRAP_KINDS, trap } from './battle-earth.js';
import { base } from './battle-c14c.js';
import { careCmd, freeAllies, healing, hide, people17 as people, post, push17, selfFx } from './battle-c17-kit.js';

export { BRACE };
// 早めの 回復（オート「バッチリがんばれ」と 自動の 仲間）
export function early(b, c, decide, at) {
  if (!c.auto || (c.tactics || 'balanced') !== 'balanced' || !b.allies.some((x) => x.alive && !x.status?.rift && x.hp / x.maxHp <= at)) return null;
  const was = c.tactics;
  c.tactics = 'heal';
  try { const cmd = base(b, c, decide); return healing(cmd) ? cmd : null; } finally { c.tactics = was; }
}

// ═════════════ 錨鳴らし ═════════════
const setMode = (st, mode) => Object.assign(st, { mode, acts: 0 });
export const IKARI_KIT = {
  cmds: [],
  init: (b, cf) => ({ mode: 'stand', next: cf.stand.first, drops: 0, lifts: 0, swings: 0, opened: 0 }),
  hello: () => ['錨鳴らしが、いかりに手をかけた。', '（いかりを下ろしている間は、とても固い。引き上げる時を、ねらえ）'],
  tell: (b, st) => (st.mode === 'stand' ? null : st.mode === 'down' ? 'down18' : 'lift18'),
  next: (b, st, cf, stuck) => {
    if (st.mode === 'lift') return SWING;
    if (st.mode === 'down') return st.acts >= cf.hold ? LIFT : (st.acts++, DRAG);
    if (stuck) return null;
    if (st.acts >= st.next) return DROP;
    st.acts++;
    return null;
  },
  fx: {
    c18iDrop: (b, c, ev, st) => {
      selfFx(c, ev);
      if (st) { setMode(st, 'down'); st.drops++; }
      ev.lines.push('いかりが、下りた。', `${c.name}は、動かない。守りが、かたい。`);
      ev.c18iDrop = { id: c.id };
      ev.upd.push(c);
    },
    c18iLift: (b, c, ev, st, cf) => {
      selfFx(c, ev);
      if (st) { setMode(st, 'lift'); st.lifts++; ev.atbAfter = -(cf.wait || 0); }
      ev.lines.push('いかりを、引き上げている。', '胸元が、がら空きだ！（いかりは、次の番に落ちて来る）');
      ev.c18iLift = { id: c.id };
      ev.warn = true;
      ev.upd.push(c);
    },
  },
  hit: (b, st, cf) => (st.mode === 'down' ? cf.guard : st.mode === 'lift' ? cf.open : 1),
  dealt: (b, st, cf, n) => { if (st.mode === 'lift') st.opened += n; },
  after: (b, c, ev, st, cf) => {
    // 振り下ろした あと（この 番の 技が SWING）
    if (c?.id === st.body && st.mode === 'lift' && ev.ability === SWING) { setMode(st, 'stand'); st.next = cf.stand.every; st.swings++; ev.c18iSwing = { id: c.id }; ev.upd?.push(c); }
  },
  // 下ろして いる 間は 回復を 早めに（オート）。引き上げた あと、弱って いる 人は 身を 守る
  plan: (b, c, st, cf, decide) => {
    if (st.mode === 'down') return early(b, c, decide, 0.86);
    if (st.mode === 'stand') return early(b, c, decide, 0.6);
    const cmd = early(b, c, decide, 0.66);
    if (cmd) return cmd;
    if (c.hp / c.maxHp > 0.6) return null;
    const x = base(b, c, decide);
    return healing(x) ? x : { type: 'defend' };
  },
  needs: () => null,
  down: () => ['錨鳴らしが、ひざをついた。', 'いかりが、手からはなれた。'],
  // mode18（stand・down・lift）・left18 … 立って いる 間は 下ろすまで、下ろして いる 間は 引き上げるまでの 番・open18
  pub: (b, st, cf) => ({ mode18: st.mode, left18: st.mode === 'stand' ? st.next - st.acts + 1 : st.mode === 'down' ? cf.hold - st.acts + 1 : 1, open18: st.mode === 'lift' && !st.won ? 1 : 0 }),
};

// ═════════════ 船呑み ═════════════
export const NOMI_KIND = 'c18nomi';
export const posOf = (b, id) => (b?.c18?.kind === 'nomi' ? b.c18.pos[id] || 0 : 0);
const inMouth = (x) => x?.status?.rift?.kind === NOMI_KIND;
export const swallowed = (b) => b.allies.filter((a) => a.alive && inMouth(a));
// もどる（口の 外へ）。at … 出る 所: 仲間が 出した 人は 遠い 所（0）・自分で 出た 人は 口の前（2）
function out(b, t, ev, at = 0) {
  if (inMouth(t)) delete t.status.rift;
  b.c18.pos[t.id] = at;
  ev?.upd?.push(t);
}
const TEXT = {
  name: '口の中',
  turn(b, c, ev) {
    const st = b.c18, s = c.status.rift;
    ev.name = TEXT.name;
    ev.fx = { type: 'n1RiftTurn', actor: c.id, kind: NOMI_KIND };
    s.turns--;
    if (st && !st.won && s.turns > 0) {
      ev.lines.push(`${c.name}は、暗い口の中で、こらえている…！`);
      const g = b.get(st.body), k = MONSTERS[g?.species]?.c18?.eat?.wear;
      if (g && k) gulp(b, g, c, k, ev); // 中に いる 間も けずられる
      ev.upd.push(c);
      return;
    }
    const on = st && !st.won;
    out(b, c, ev, on ? 2 : 0);
    if (on && st.air && !st.held.includes(c.id)) st.held.push(c.id); // もう 吸い始めて いる 時に 出た 人は、その 息では 飲まれない
    ev.lines.push(`${c.name}は、歯のすき間から、自力ではい出した！`, ...(on ? ['（出た所は「口の前」だ）'] : []));
    ev.atbAfter = 60;
    ev.c18nOut = { ids: [c.id], self: 1 };
  },
  reach: (t) => [`${t.name}には、手が届かない！（強い一撃で、吐き出させよう）`],
  free: (x) => `${x.name}は、外へ流れ出た！`,
};
// 次の 息の 歩数
const stepOf = (b, st, cf) => { const g = b.get(st.body); return g && g.hp / g.maxHp <= cf.breath.deep && st.step !== 2 ? 2 : 1; };
const PLACE = ['遠い', '近い', '口の前'];

function air(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}のまわりで、風が渦を巻いている。`); return; }
  st.air = 1;
  st.held = [];
  const ahead = people(b).filter((a) => (st.pos[a.id] || 0) + st.step > 2);
  ev.lines.push(`${c.name}が、口を開いた。風が、内側へ集まり始める。`,
    ahead.length ? `（次の番に、${st.step === 2 ? '大きく' : ''}引かれる。${ahead.map((a) => a.name).join('と')}は、このままだと飲まれる！「ふんばる」で、もどれ！）` : `（次の番に、全員が${st.step === 2 ? '二歩' : '一歩'}引かれる）`);
  ev.c18nAir = { id: c.id, step: st.step, ids: ahead.map((a) => a.id) };
  ev.warn = true;
  ev.atbAfter = -cf.breath.wait;
  ev.upd.push(c);
}
// 倍率を かけない ダメージ（たおれない）
function gulp(b, c, t, k, ev) {
  const was = [c.dmgRate, c.dmgK];
  c.dmgRate = 0; c.dmgK = 0; b.c18raw = true;
  try { b.damage(c, t, Math.max(0, Math.min(t.hp - 1, Math.round(t.maxHp * k))), ev, {}); } finally { [c.dmgRate, c.dmgK] = was; b.c18raw = false; }
}
function breath(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}が、静かに息を吸っている。`); return; }
  const all = people(b), eat = all.filter((a) => !st.held.includes(a.id) && (st.pos[a.id] || 0) + st.step > 2), go = all.filter((a) => !eat.includes(a));
  const to = (a) => Math.min(2, (st.pos[a.id] || 0) + st.step), names = (l) => l.map((a) => a.name).join('と'), front = go.filter((a) => to(a) === 2), mid = go.filter((a) => to(a) === 1);
  ev.lines.push(`${names(all)}は、口の方へ引かれた！`);
  if (mid.length) ev.lines.push(`${mid.length === all.length ? '' : `${names(mid)}に、`}風が、強くなった。`);
  if (front.length) ev.lines.push(`${front.length === all.length ? '' : `${names(front)}の`}${front.length === all.length ? '口が、目の前だ！' : '目の前に、口がある！'}`);
  for (const a of go) st.pos[a.id] = to(a);
  st.breaths++;
  ev.fx.targets = all.map((a) => a.id);
  for (const t of eat) {
    gulp(b, c, t, cf.eat.k, ev);
    const n = ev.lines.length;
    trap(b, t, c, NOMI_KIND, ev, cf.eat.turns);
    ev.lines.length = n; // 地われの 文は 使わない
    t.status.rift.away = true; // 敵から ねらわれない（battle-ch4.js の hiddenFrom）
    st.pos[t.id] = 2;
    st.eaten++;
  }
  if (eat.length) {
    if (!st.gut) st.gut = 0;
    const up = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * (cf.eat.feed || 0) * eat.length)); // 飲むたびに 傷が ふさがる
    c.hp += up;
    if (up) ev.results.push({ id: c.id, heal: up });
    ev.lines.push(`${eat.map((t) => t.name).join('と')}は、飲まれた！${up ? `${c.name}の傷が、少しふさがった。` : ''}`, freeAllies(b).some((a) => a.kind !== 'guest') ? '（強い一撃で、吐き出させよう）' : '（中で、こらえるしかない…）');
  }
  Object.assign(st, { air: 0, acts: 0, next: cf.breath.every });
  st.step = stepOf(b, st, cf);
  ev.c18nBreath = { id: c.id, ids: go.map((t) => t.id), eat: eat.map((t) => t.id) };
  ev.upd.push(c, ...all);
}
function hold(b, c, ev, st) {
  selfFx(c, ev);
  if (st) st.holds++;
  ev.lines.push(`${c.name}は、口を閉じたまま、動かない。腹の底で、鐘が鳴っている。`);
  ev.upd.push(c);
}
function cough(b, c, ev, st) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  ev.lines.push(`${c.name}は、せきこんでいる。`);
  ev.upd.push(c);
}
function brace(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  c.defending = true;
  const p = st && !st.won && st.kind === 'nomi' ? st.pos[c.id] || 0 : 0;
  if (st?.air && !st.held.includes(c.id)) st.held.push(c.id);
  if (p > 0) {
    st.pos[c.id] = p - 1;
    st.braces++;
    ev.lines.push(`${c.name}は、足に力を入れた。`, `（一歩もどった。今は「${PLACE[p - 1]}」）`);
    ev.c18nBrace = { id: c.id, pos: p - 1 };
    ev.upd.push(b.get(st.body));
  } else ev.lines.push(`${c.name}は、足に力を入れて、身を守った。`);
  ev.upd.push(c);
}
// 吐き出させた
function spit(b, ev, st, cf, g) {
  const ts = swallowed(b);
  for (const t of ts) { out(b, t, ev); t.atb = Math.max(t.atb, 60); }
  st.gut = 0;
  st.spits++;
  st.rest = cf.rest;
  push17(b, g);
  Object.assign(st, { air: 0 });
  post(ev).push(`${g.name}が、せきこんだ。`, `${ts.map((t) => t.name).join('と')}が、もどって来た！`);
  ev.c18nOut = { ids: ts.map((t) => t.id), self: 0 };
  ev.upd?.push(g);
}
// 次の 息で 口の 前を こえるか
const over = (st, a) => (st.pos[a.id] || 0) + st.step - 2;
function needs(b, c, st) {
  return st.air && over(st, c) > 0 && !st.held.includes(c.id) ? BRACE : null;
}
export const NOMI_KIT = {
  cmds: [BRACE],
  init: (b, cf) => {
    TRAP_KINDS[NOMI_KIND] = TEXT;
    NO_REACH.add(NOMI_KIND);
    return { pos: {}, step: 1, air: 0, held: [], next: cf.breath.first, gut: 0, breaths: 0, eaten: 0, spits: 0, holds: 0, braces: 0, near: [0, 0, 0] };
  },
  // かみ合わせ・たたく は、近い 人ほど ねらう
  setup: (b, body) => hide(body, 'decideHook', (bb, m) => {
    if (m.telegraph) return null;
    const list = m.actions.filter((a) => ABILITIES[a.id] && !(a.cond && m.recent.includes(a.cond.split(':')[1]))), a = bb.rng.weighted(list), one = ABILITIES[a.id].target === 'enemy';
    m.recent.push(a.id);
    if (m.recent.length > 3) m.recent.shift();
    const ts = one ? freeAllies(bb).map((t) => ({ w: [2, 3, 5][posOf(bb, t.id)], id: t.id })) : [];
    return { type: 'ability', id: a.id, ...(ts.length ? { target: bb.rng.weighted(ts).id } : {}) };
  }),
  hello: () => ['船呑みが、大きく息をすった。', '（近いほど、攻撃が効く。受ける傷も、深くなる。口の前で次の息が来ると、飲まれる。「ふんばる」で、一歩もどれる）'],
  tell: (b, st) => (st.air ? 'air18' : swallowed(b).length ? 'eat18' : null),
  next: (b, st, cf, stuck) => {
    if (st.rest) return COUGH;
    if (!people(b).length) return HOLD;
    if (st.air) return BREATH;
    if (stuck) return null;
    if (st.acts >= st.next) return AIR;
    st.acts++;
    return null;
  },
  fx: { c18nAir: air, c18nBreath: breath, c18nHold: hold, c18nCough: cough, c18Brace: brace },
  hit: (b, st, cf, c) => { const p = c.kind === 'guest' ? 1 : st.pos[c.id] || 0; if (c.kind !== 'guest') st.near[p]++; return (cf.give[p] ?? 1) * (st.rest ? cf.rested : 1); },
  taken: (b, st, cf, t) => cf.take[st.pos[t.id] || 0] ?? 1,
  dealt: (b, st, cf, n) => { if (swallowed(b).length) st.gut += n; },
  after: (b, c, ev, st, cf, g) => {
    for (const a of b.allies) if (!a.alive) st.pos[a.id] = 0; // 倒れた 人は、遠い 所から もどる
    if (!swallowed(b).length) st.gut = 0;
    else if (st.gut >= g.maxHp * cf.eat.spit) spit(b, ev, st, cf, g);
    if (!st.air && st.step === 1 && !st.deep && g.hp / g.maxHp <= cf.breath.deep) { st.deep = 1; st.step = 2; ev.c18nDeep = { id: g.id }; post(ev).push(`${g.name}の口が、さらに大きく開いた。（次の息は、二歩引かれる）`); ev.upd?.push(g); }
  },
  plan: (b, c, st, cf, decide) => {
    const id = c.knows9 === 'first' ? null : needs(b, c, st);
    if (!id) {
      const cmd = st.rest ? null : early(b, c, decide, 0.65);
      if (cmd) return cmd;
      // 「命大事に」の 人・弱って いる 人は、口の 前に とどまらない
      if ((st.pos[c.id] || 0) >= 2 && (c.tactics === 'heal' || (c.auto && c.hp / c.maxHp < 0.4))) { const x = base(b, c, decide); return careCmd(b, x) ? x : { type: 'ability', id: BRACE }; }
      return null;
    }
    // 倒れた 人が いて、いま 起こせる 人は、そちらが 先（飲まれても 仲間が 出せる）
    if (b.allies.some((x) => !x.alive && !x.fled) && freeAllies(b).length > 2) { const x = base(b, c, decide); if (healing(x)) return x; }
    return { type: 'ability', id };
  },
  needs,
  clear: (b, st, ev) => { for (const t of swallowed(b)) out(b, t, ev); Object.assign(st, { air: 0, rest: 0 }); },
  down: () => ['船呑みが、口を閉じた。', '雲の中へ、ゆっくり、もぐって行く…。'],
  // pos18 { id: 0〜2・3 口の 中 }・left18 息までの 番（0 … 次の 番に 引き寄せ）・step18 何歩・air18・gut18 吐き出すまでの わりあい・rest18・open18
  pub: (b, st, cf, c) => {
    const on = !st.won, eat = swallowed(b).map((a) => a.id);
    return {
      pos18: on ? Object.fromEntries(b.allies.filter((a) => a.kind !== 'guest').map((a) => [a.id, eat.includes(a.id) ? 3 : st.pos[a.id] || 0])) : {},
      left18: st.air ? 0 : Math.max(0, st.next - st.acts) + 1, step18: st.step, air18: on && st.air ? 1 : 0, risk18: on && st.air ? people(b).filter((a) => !st.held.includes(a.id) && over(st, a) > 0).map((a) => a.id) : [], eat18: on ? eat : [], gut18: on && eat.length ? Math.min(1, st.gut / (c.maxHp * cf.eat.spit)) : 0, rest18: on ? st.rest : 0, open18: on && st.rest ? 1 : 0,
    };
  },
};
