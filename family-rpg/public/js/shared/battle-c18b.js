// 第6部 第1章 第2幕の 中ボス「綱切り」・ボス「声集め」の しかけ（土台は battle-c18.js。数は data/monsters-c18b.js の c18）※ ネタバレ注意
//
// ・綱切り（kind 'tsuna'）… しかけ「荷を重ねる」
//   1. hangs 回 動く ごとに、だれかの 頭の 上に 荷を 1つずつ つるす（ふだんの 攻撃の あと。1人の 上に 1つまで。1〜2人の 時は 1回りに 1つ）
//   2. つるし終わると「刃を上げる」（前ぶれ。次の 番まで wait のびる）→「綱を切る」… つるした 荷が ぜんぶ いっしょに 落ちる
//      人の 上 … 最大HPの fall.k（身を 守って いれば fall.guard）／ 綱切りの 上 … 1つ 最大HPの fall.boss ＋ ふらつく（rest 回 休み。重なった 数ほど よく 通る ＝ heavy）
//   3. 命令「引く」… 荷を 1つ 綱切りの 上へ 送る（だれでも。番を 使う）。どの 荷かは 自動（自分も ふくめ HPの 少ない 人の 上から）。引ける 荷が 無い 番は えらべない
// ・声集め（kind 'koe'）… しかけ「三本のびん」
//   1. every 回 動くと「栓を抜く」（前ぶれ。wait のびる）→「集めた声」… 全員に ダメージ ＋ その時 最後に 動いた 味方の 声が びんに 1本 入る
//      声は 3つ: 攻め（atk。攻撃・攻める 技）・いやし（heal。回復の 技と 薬）・守り（def。防御・強める 技・弱める 技）。技は 取られない
//   2. 三本 たまって、ちがう 声が 3つなら すぐ「響き合い」… ボスの 最大HPの chord.k ＋ rest 回 休み（chord.rested 倍 通る）
//      そろわなければ 次の 番に「びんを開ける」… 攻めの 数だけ 全員に ダメージ（open.atk。身を 守ると 半分）・いやしの 数だけ ボスが 回復（open.heal）・守りは 何も しない
import { ABILITIES } from './data/abilities.js';
import { ITEMS } from './data/items.js';
import { BLADE, FALL, DIZZY, PULL, CALL, SING, OPEN, CRACK } from './data/abilities-c18b.js';
import { atbRate } from './battle.js';
import { early } from './battle-c18a.js';
import { base } from './battle-c14c.js';
import { byN, freeAllies, healing, partsOf, people17 as people, post, push17, selfFx } from './battle-c17-kit.js';

export { PULL };
const names = (l) => l.map((a) => a.name).join('と');
// 倍率を かけない ダメージ（しかけの 決まった わりあい。倒れる ことも ある）
export function raw(b, c, t, k, ev) {
  const was = [c.dmgRate, c.dmgK];
  c.dmgRate = 0; c.dmgK = 0; b.c18raw = true;
  try { b.damage(c, t, Math.max(1, Math.round(t.maxHp * k)), ev, {}); } finally { [c.dmgRate, c.dmgK] = was; b.c18raw = false; }
}
// ボスが しかけで けずれる（HP 1 より 下には しない ＝ 終わりは いつも 人の 一撃）
export function wound(g, k, ev) {
  const n = Math.min(g.hp - 1, Math.round(g.maxHp * k));
  if (n <= 0) return 0;
  g.hp -= n;
  (ev.results = ev.results || []).push({ id: g.id, dmg: n });
  return n;
}
export const waiting = (b, id) => (b.queue || []).filter((q) => q.cmd?.id === id).length; // もう えらんだ（まだ 動いて いない）人

// ═════════════ 綱切り ═════════════
export const loaded = (b) => people(b).filter((a) => b.c18.loads[a.id]);
const hangN = (st, cf) => byN(cf.hangs, cf.n);
// 引く 荷: HPの わりあいが 少ない 人の 上から。身を 守って いる 人は あと回し
const pick = (b) => loaded(b).sort((p, q) => (p.defending ? 1 : 0) - (q.defending ? 1 : 0) || p.hp / p.maxHp - q.hp / q.maxHp)[0] || null;

function hang(b, g, ev, st) {
  const free = people(b).filter((a) => !st.loads[a.id]);
  if (!free.length) return;
  const t = b.rng.pick(free);
  st.loads[t.id] = 1 + (st.hung % 3); // 絵の 種類（1 たる・2 いかり・3 石）
  st.hung++;
  post(ev).push(`${t.name}の頭の上に、荷がつるされた！`, ...(st.hung === 1 ? ['（当たると、倒れるほど重い。落ちる前に、「引く」か、防御を！）'] : []));
  ev.c18tHang = { id: t.id, n: loaded(b).length, first: st.hung === 1 ? 1 : 0 };
  ev.upd?.push(g);
}
function blade(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}の刃が、ゆっくり開いた。`); return; }
  st.mode = 'blade';
  const ts = loaded(b);
  ev.lines.push(`${c.name}が、刃を上げた。綱が、張りつめる。`, ...(ts.length ? [`（次の番に、荷が全部落ちる。${names(ts)}の上だ。）`, '（当たると、倒れるほど重い。「引く」か、防御を！）'] : ['（次の番に、荷が全部落ちる。みんなの上には、もう無い！）']));
  ev.c18tBlade = { id: c.id, ids: ts.map((t) => t.id), over: st.over };
  ev.warn = true;
  ev.atbAfter = -cf.wait;
  ev.upd.push(c);
}
function fall(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}の刃が、何も無い所で閉じた。`); return; }
  const ts = loaded(b), n = st.over;
  ev.lines.push('綱が切れた。');
  ev.fx.targets = [...(n ? [c.id] : []), ...ts.map((t) => t.id)];
  if (n) { wound(c, cf.fall.boss * n, ev); ev.lines.push(n > 1 ? `荷が${n}つ、重なって、${c.name}の上に落ちた！` : `荷が、${c.name}の上に落ちた！`); }
  const safe = ts.filter((t) => t.defending);
  if (ts.length) ev.lines.push(`荷が、${names(ts)}の上に落ちた！`);
  for (const t of ts) raw(b, c, t, t.defending ? cf.fall.guard : cf.fall.k, ev);
  if (safe.length) ev.lines.push(`${names(safe)}は、受け止めた！`);
  if (!n && !ts.length) ev.lines.push('荷は、だれもいない甲板に落ちた。');
  Object.assign(st, { loads: {}, over: 0, mode: 'hang', acts: 0, pulls: 0 });
  st.falls++; st.hit += ts.length; st.back += n; if (n > 1) st.heaped++;
  if (n) {
    st.rest = cf.rest; st.k = byN(cf.heavy, n);
    ev.lines.push(n > 1 ? `${c.name}は、大きくふらついた！` : `${c.name}は、ふらついた。`);
  }
  ev.c18tFall = { id: c.id, ids: ts.map((t) => t.id), n };
  ev.upd.push(c, ...ts);
}
function dizzy(b, c, ev, st) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  ev.lines.push(`${c.name}は、ふらついている。`);
  ev.upd.push(c);
}
function pull(b, c, ev, st) {
  selfFx(c, ev, 'ally');
  const t = st && !st.won && st.kind === 'tsuna' ? pick(b) : null;
  if (!t) { // えらんだ あとに、ほかの 人が 引いて しまった
    ev.lines.push(`${c.name}は、綱に手をかけた。`, 'けれど、荷はもう、頭の上に無い。');
    ev.atbAfter = 60;
    return;
  }
  delete st.loads[t.id];
  st.over++; st.pulls++; st.pulled++;
  ev.lines.push(`${c.name}は、綱を引いた！`, st.over > 1 ? `荷が、綱切りの上に、${st.over}つ重なった。` : '荷が、綱切りの上へ動いた。');
  ev.c18tPull = { id: c.id, from: t.id, over: st.over };
  ev.upd.push(c, t, b.get(st.body));
}
export const TSUNA_KIT = {
  cmds: [PULL],
  init: () => ({ mode: 'hang', acts: 0, loads: {}, over: 0, rest: 0, k: 1, pulls: 0, hung: 0, falls: 0, hit: 0, back: 0, heaped: 0, pulled: 0 }),
  hello: () => ['綱切りの刃が、回り始めた。', '（頭の上に荷がつるされたら、「引く」で、綱切りの上へ送れる。重ねるほど、大きくふらつく）'],
  tell: (b, st) => (st.mode === 'blade' ? 'blade18' : null),
  next: (b, st, cf, stuck) => {
    if (st.rest) return DIZZY;
    if (st.mode === 'blade') return FALL;
    if (stuck) return null;
    return st.acts >= hangN(st, cf) ? BLADE : null;
  },
  // 引ける 荷が 無い 番の「引く」は 選べない（battle.js の validate から。c18Block）
  block: (b, st, cmd) => (cmd.id === PULL && !loaded(b).length ? '頭の上に、荷が無い' : null),
  fx: { c18tBlade: blade, c18tFall: fall, c18tDizzy: dizzy, c18tPull: pull },
  hit: (b, st) => (st.rest ? st.k : 1),
  after: (b, c, ev, st, cf, g) => {
    for (const a of b.allies) if (!a.alive || a.fled) delete st.loads[a.id]; // 倒れた 人の 上の 荷は、引き上げられる
    if (c?.id !== st.body || st.mode !== 'hang' || st.rest || !ev.ability || ABILITIES[ev.ability]?.effect.type.startsWith('c18')) return;
    st.acts++;
    hang(b, g, ev, st);
  },
  // オート: 刃が 上がったら、人の 上の 荷が 1つに なるまで 引く（だれも 引いて いない 時は、さいごの 1つも）。荷の 下の 人は 身を 守る
  plan: (b, c, st, cf, decide) => {
    if (st.mode !== 'blade') return st.rest ? null : early(b, c, decide, 0.62);
    const ts = loaded(b);
    if (!ts.length) return early(b, c, decide, 0.62);
    if (b.allies.some((x) => !x.alive && !x.fled) && freeAllies(b).length > 2) { const x = base(b, c, decide); if (healing(x)) return x; }
    if ((!st.pulls && !waiting(b, PULL)) || ts.length - waiting(b, PULL) > 1) return { type: 'ability', id: PULL };
    return st.loads[c.id] && waiting(b, PULL) < ts.length ? { type: 'defend' } : early(b, c, decide, 0.62);
  },
  // 知って いる 人: 刃が 上がるまで 待たず、つるされた 荷の 数だけ、手の 空いた 人が 引く
  needs: (b, c, st) => (loaded(b).length > waiting(b, PULL) && !st.rest ? PULL : null),
  clear: (b, st) => Object.assign(st, { loads: {}, over: 0, rest: 0, mode: 'hang' }),
  down: () => ['刃が、止まった。', '綱切りは、甲板の上に、そっと横になった。'],
  // load18 { id: 1 たる・2 いかり・3 石 }・over18 綱切りの 上の 数・left18 刃が 上がるまでの 番（0 … 次の 番に 落ちる）・blade18・rest18・heavy18・open18
  pub: (b, st, cf) => {
    const on = !st.won;
    return { load18: on ? { ...st.loads } : {}, over18: on ? st.over : 0, blade18: on && st.mode === 'blade' ? 1 : 0, left18: st.mode === 'blade' ? 0 : Math.max(0, hangN(st, cf) - st.acts) + 1, rest18: on ? st.rest : 0, heavy18: on && st.rest && st.k >= byN(cf.heavy, 2) ? 1 : 0, open18: on && st.rest ? 1 : 0 };
  },
};

// ═════════════ 声集め ═════════════
export const VOICES = ['atk', 'heal', 'def'];
export const VOICE_NAME = { atk: '攻め', heal: 'いやし', def: '守り' };
const CARE = /heal|revive|regen|cure/i, SOFT = /^(debuff|buff|poison|sleep|confuse|blind|paralyze|silence|dispel|provoke|status)/;
const FOE = new Set(['enemy', 'enemies', 'group', 'randomEnemy']);
// その 行動は どの 声か。動けなかった 番は null
export function voiceOf(b, c, ev) {
  if (!ev || !c || c.side !== 'ally' || c.kind === 'guest') return null;
  const f = ev.fx?.type;
  if (['sleep', 'paralyze', 'fizzle', 'n1RiftTurn'].includes(f)) return null;
  if (f === 'defend') return 'def';
  if ((ev.results || []).some((r) => r.dmg > 0 && b.enemies.some((e) => e.id === r.id))) return 'atk';
  if (f === 'item') { const it = Object.values(ITEMS).find((x) => x.type === 'use' && x.name === ev.name && x.effect); return !it || partsOf(it.effect).some((p) => CARE.test(p.type || '')) ? 'heal' : 'def'; }
  const a = ev.ability ? ABILITIES[ev.ability] : null;
  if (!a) return f === 'attack' ? 'atk' : f ? 'def' : null;
  const ps = partsOf(a.effect);
  if (ps.some((p) => CARE.test(p.type || ''))) return 'heal';
  return FOE.has(a.target) && ps.some((p) => !SOFT.test(p.type || '')) ? 'atk' : 'def'; // かわされた 攻撃も 攻め
}
const missing = (st) => (new Set(st.jars).size < st.jars.length ? [] : VOICES.filter((v) => !st.jars.includes(v)));
// 入れて ほしい 声: そろえられる 間は、まだ 無い 声。もう そろわない 時は、害の 無い 守り
const wanted = (st) => { const m = missing(st); return m.length ? m : ['def']; };
// この 人が、歌の 前に 動く さいごの 味方か（行動ゲージで 見る）。slack … えらんで 動くまでの ゆとり（ミリ秒。ぎりぎりの 人は 間に合わないと 見る）
function lastOne(b, c, g, slack = 0) {
  const left = (x) => Math.max(0, 100 - x.atb) / Math.max(0.01, atbRate(x)), at = b.allies.indexOf(c), end = left(g);
  return !freeAllies(b).some((x) => x !== c && x.kind !== 'guest' && (x.ready ? b.allies.indexOf(x) > at : !x.queued && left(x) + slack < end));
}
// その 声を 出す 命令
function speak(b, c, decide, want) {
  if (want.includes('heal')) {
    const was = c.tactics;
    c.tactics = 'heal';
    try { const cmd = base(b, c, decide); if (cmd?.type === 'ability' && healing(cmd)) return cmd; } finally { c.tactics = was; }
    if (!want.includes('def')) { // だれも 傷ついて いなくても、声だけ 出す
      const id = c.abilities.find((x) => ABILITIES[x] && ['ally', 'allies'].includes(ABILITIES[x].target) && /heal/i.test(partsOf(ABILITIES[x].effect)[0]?.type || '') && b.validate(c, { type: 'ability', id: x }).ok);
      if (id) return { type: 'ability', id, target: c.id };
    }
  }
  if (want.includes('atk')) { const cmd = base(b, c, decide); return cmd && !healing(cmd) && cmd.type !== 'defend' ? cmd : { type: 'attack', target: b.c18.body }; }
  return want.includes('def') ? { type: 'defend' } : null; // いやしだけ 足りないのに 回復が 無い
}
function call(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}が、からのびんを、耳に当てている。`); return; }
  st.mode = 'call';
  ev.lines.push(`${c.name}が、びんの栓を抜いた。`, '（次の番に、最後に動いた人の声が、びんに入る）');
  ev.c18kCall = { id: c.id };
  ev.warn = true;
  ev.atbAfter = -cf.wait;
  ev.upd.push(c);
}
// 歌の 終わり: 声が 1本 入る
function cork(b, g, ev, st, cf) {
  const l = st.last;
  Object.assign(st, { mode: 'calm', acts: 0, last: null });
  ev.upd?.push(g);
  if (!l) { post(ev).push('びんは、空のままだ。'); ev.c18kCork = { id: g.id, voice: '' }; return; }
  st.jars.push(l.v);
  st.corks[l.v]++;
  post(ev).push(`${l.name}の「${l.skill}」が、びんに入った！（${VOICE_NAME[l.v]}の声）`);
  ev.c18kCork = { id: g.id, voice: l.v, n: st.jars.length };
  if (st.jars.length < 3) return;
  if (new Set(st.jars).size === 3) {
    st.chords++;
    st.jars = [];
    st.rest = cf.rest;
    push17(b, g);
    wound(g, cf.chord.k, ev);
    post(ev).push('三つの声が、響き合った！', `${g.name}が、聞きほれている。今だ！`);
    ev.c18kChord = { id: g.id };
    return;
  }
  st.mode = 'full';
  const n = st.jars.filter((v) => v === 'atk').length;
  post(ev).push(n ? '（三本たまった。次の番に開く。攻めの声が、跳ね返って来る。防御を！）' : '（三本たまった。次の番に、びんが開く）');
}
function open(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}が、からのびんを振っている。`); return; }
  const n = (v) => st.jars.filter((x) => x === v).length, atk = n('atk'), heal = n('heal'), def = n('def'), ts = b.aliveAllies().filter((a) => !a.status?.rift);
  ev.lines.push(`${c.name}が、三本のびんを開けた。`);
  if (atk) {
    ev.fx.targets = ts.map((t) => t.id);
    ev.lines.push(atk > 1 ? `攻めの声が${atk}つ、重なって返って来る！` : '攻めの声が、返って来る！');
    for (const t of ts) raw(b, c, t, byN(cf.open.atk, atk) * (t.defending ? 0.5 : 1), ev);
  }
  if (heal) {
    const up = Math.min(c.maxHp - c.hp, Math.round(c.maxHp * cf.open.heal * heal));
    c.hp += up;
    if (up) (ev.results = ev.results || []).push({ id: c.id, heal: up }); // 攻めの 声が 無い 時は、まだ 何も 入って いない
    ev.lines.push(`いやしの声が、${c.name}の傷をふさいだ。`);
  }
  if (def) ev.lines.push('守りの声は、静かに消えた。');
  Object.assign(st, { jars: [], mode: 'calm', acts: 0 });
  st.opens++;
  ev.c18kOpen = { id: c.id, atk, heal, def };
  ev.upd.push(c, ...ts);
}
function crack(b, c, ev, st) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  ev.lines.push(`${c.name}は、びんを胸に当てて、じっと聞いている。`);
  ev.upd.push(c);
}
export const KOE_KIT = {
  cmds: [],
  init: () => ({ mode: 'calm', acts: 0, jars: [], last: null, rest: 0, chords: 0, opens: 0, corks: { atk: 0, heal: 0, def: 0 } }),
  hello: () => ['声集めが、耳をすませた。', '（栓を抜いた次の番に、最後に動いた人の声が、びんに入る。攻め・いやし・守り。三つそろうと、響き合う）'],
  tell: (b, st) => (st.mode === 'call' ? 'call18' : st.mode === 'full' ? 'full18' : null),
  next: (b, st, cf, stuck) => {
    if (st.rest) return CRACK;
    if (st.mode === 'call') return SING;
    if (st.mode === 'full') return OPEN;
    if (stuck) return null;
    if (st.acts >= cf.every) return CALL;
    st.acts++;
    return null;
  },
  fx: { c18kCall: call, c18kOpen: open, c18kCrack: crack },
  hit: (b, st, cf) => (st.rest ? cf.chord.rested : 1),
  after: (b, c, ev, st, cf, g) => {
    if (c?.id === st.body) { if (st.mode === 'call' && ev.ability === SING) cork(b, g, ev, st, cf); return; }
    const v = voiceOf(b, c, ev);
    if (!v) return;
    st.last = { id: c.id, name: c.name, skill: ev.name || VOICE_NAME[v], v };
    ev.c18kVoice = { id: c.id, voice: v };
    ev.upd?.push(g);
  },
  // オート: 歌の 前の さいごの 1人だけが、足りない 声を 出す。三本 開く 前は、弱って いる 人が 身を 守る
  plan: (b, c, st, cf, decide) => {
    if (st.rest) return null;
    const cmd = early(b, c, decide, st.mode === 'call' ? 0.5 : 0.62);
    if (cmd) return cmd;
    if (st.mode === 'full') { const n = st.jars.filter((v) => v === 'atk').length; return n && c.hp / c.maxHp <= byN(cf.open.atk, n) + 0.08 ? { type: 'defend' } : null; }
    const g = b.get(st.body);
    return st.mode === 'call' && g && st.jars.length && lastOne(b, c, g) ? speak(b, c, decide, wanted(st)) : null; // 1本めは、どの 声でも よい
  },
  // 知って いる 人も、さいごの 1人だけ（ほかの 人は ふだん通り）。命令そのものを 返す
  needs: (b, c, st, cf, decide) => {
    const g = b.get(st.body);
    if (st.mode === 'full') { const n = st.jars.filter((v) => v === 'atk').length; return n && c.hp / c.maxHp <= byN(cf.open.atk, n) + 0.05 ? { type: 'defend' } : null; }
    return st.mode === 'call' && g && decide && st.jars.length && lastOne(b, c, g, 800) ? speak(b, c, decide, wanted(st)) : null;
  },
  clear: (b, st) => Object.assign(st, { jars: [], rest: 0, mode: 'calm', last: null }),
  down: () => ['栓が、一つずつ、抜けて行く。', '集まっていた声が、ほどけて、山の上へ上って行った…。'],
  // jars18 びんの 中み・last18 { id, name, v }・want18 そろえるのに 足りない 声・call18・full18・left18 栓を 抜くまでの 番・rest18・open18
  pub: (b, st, cf) => {
    const on = !st.won;
    return { jars18: on ? [...st.jars] : [], last18: on && st.last ? { id: st.last.id, name: st.last.name, v: st.last.v } : null, want18: on ? missing(st) : [], call18: on && st.mode === 'call' ? 1 : 0, full18: on && st.mode === 'full' ? 1 : 0, left18: st.mode === 'calm' ? Math.max(0, cf.every - st.acts) + 1 : 0, rest18: on ? st.rest : 0, open18: on && st.rest ? 1 : 0 };
  },
};
