// 第5部 第3章の より道（第159回）: その場で 遊ぶ 物（しくみは qv-scenes.js・話は data/quests-c17-scripts.js）※ ネタバレ注意
//   a29 風鈴合わせ … ① ロボが 鳴らした とおりに、葉を 鳴らす（3・4・5つ）② 好きに 6つ 鳴らして、じぶんたちの ふしを 作る → 野営地の 風鈴に のこる
//     ・しっぱいは ない: まちがえたら、鳴らした 人が「お手本を もう一度」か「手がかりを 聞く」を えらぶ（何度でも）。手がかりは 頼んだ 人の 画面にだけ 出る: 1回めは 順番の しるし・2回めからは 次の 葉が 光って、その人は まちがえても 続きから
//     ・だれが 鳴らしても よい（家族で 1つずつでも）。まねできた 分は 印に のこる
//   a30 ご先祖さがし … 番号の 札を 見て 5つの ゆりかごを さがす → 近づくと 影が 浮かぶ → 3つから 今の 竜を 当てる
//     ・まちがえた あとは「手がかりを 聞く」が えらべる（聞いた 人にだけ 見える・何度でも）。答えは いつも 3つから。家族が べつべつの 番号を 同時に さがして よい
import { addScenes, arrowTo } from './qv-scenes.js';
import { qvFlag, qvBits } from '../data/quests-v2.js';
import { LEAF29, ROBO29, TUNE_LEN, TUNE_SUB, packTune, toneOf, tuneText, way17, spot17, near17 } from '../c17side.js';
import { ASK29, MISS29, END_C17A, ANC30, HINT30, ask30, tale30, END_C17B } from '../data/quests-c17-scripts.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ready = (s) => !s.away && !s.busy && !s.battleId;
const on = (g) => !!g.os.char.flags?.[qvFlag.on(g.id)];

// ═════════════ a29 風鈴合わせ ═════════════
export const SPOT29 = [46, 48, 50, 52, 54].map((x) => ({ x: x + 0.5, y: 14.8 })); // 森の 奥の 空き地（ピカピカンが 寝て いた 所。南に 高い 木が なくて、よく 見える）
export const T29 = { step: 620, wait: 900, reach: 1.45, ask: 40000 }; // お手本の 1音・前の 間・とどく きょり・「いい？」を えらんで いて よい 間
const near29 = (s, p = s) => { let b = -1, bd = T29.reach; SPOT29.forEach((q, i) => { const d = Math.min(dist(q, s), dist(q, p) + 0.1); if (d < bd) { bd = d; b = i; } }); return b; };
const lit = (st, i) => { st.lit = i; st.litT = 420; };
function listen(st, tune, next) { st.ph = 'demo'; st.list = tune; st.j = 0; st.t = T29.wait; st.next = next; } // ロボ（森）が 鳴らす
function round(g) { const st = g.st; st.r = [0, 1, 2].findIndex((i) => !(st.bits & (1 << i))); st.help = new Map(); st.miss = null; if (st.r < 0) { st.ph = 'free'; st.tune = []; } else listen(st, ROBO29[st.r], 'play'); }
const help29 = (st, s) => st.help.get(s?.id) || 0; // この ふしで 頼んだ 手がかり（0 なし・1 しるし・2 葉も 光る）。人ごと
function again29(st, tok, v) { if (st.miss !== tok) return; st.miss = null; if (v) st.help.set(tok.id, Math.min(2, (st.help.get(tok.id) || 0) + 1)); listen(st, ROBO29[st.r], 'play'); }
const CHIME = {
  area: [42, 6, 18, 13], perHud: true,
  init(g) { g.live = true; g.st = { on: on(g), bits: on(g) ? qvBits(g.os.char, 'a29') : 7, lit: -1, litT: 0, tune: [], ask: null }; round(g); if (g.st.ph === 'demo') g.st.t = 1800; },
  block: () => SPOT29.map((q) => [Math.floor(q.x), Math.floor(q.y)]),
  tick(g, dt, k) {
    const st = g.st; if (st.litT > 0 && (st.litT -= dt) <= 0) st.lit = -1;
    if (st.ph === 'demo') {
      if ((st.t -= dt) > 0) return; const i = st.list[st.j];
      if (i === undefined) { st.ph = st.next; st.j = 0; return; }
      k.sfx(toneOf(i)); lit(st, i); st.j++; st.t = st.j < st.list.length ? T29.step : 700;
    } else if (st.ph === 'good') { if ((st.t -= dt) <= 0) round(g); }
    else if (st.ph === 'miss') { const a = st.miss, s = g.people.find((q) => q.id === a.id); a.t += dt; if ((s?.busy && !s.away && a.t < T29.ask) || a.t < 1200) return; again29(st, a, 0); } // えらぶ 人が 切れた・手を はなした: お手本から
    else if (st.ph === 'ask') { // 決める 人が いない・切れた・手を はなした 時は、ほかの 人に 聞く
      const a = st.ask; if (a) { a.t += dt; const s = g.people.find((q) => q.id === a.id); if (s?.busy && !s.away && a.t < T29.ask) return; if (a.t < 1200) return; st.ask = null; }
      const s = k.parts.find((q) => q.id === st.by && ready(q)) || k.parts.find(ready); if (!s) return;
      const tune = [...st.tune]; if (k.run(ASK29((v) => { if (st.ph !== 'ask') return; st.ask = null; if (v === 'yes') { k.put_(TUNE_SUB, packTune(tune)); st.ph = 'end'; k.finish(END_C17A.a29(tune, !st.on)); } else if (v === 'again') listen(st, tune, 'ask'); else { st.tune = []; st.ph = 'free'; } }, tune), s)) st.ask = { id: s.id, t: 0 };
    }
  },
  use(g, s, p, k) {
    const st = g.st, i = near29(s, p); if (i < 0) return false;
    if (st.ph === 'demo') { k.say('お手本の間は、鳴らせない', 1500); return true; } if (st.ph !== 'play' && st.ph !== 'free') return true;
    k.sfx(toneOf(i)); lit(st, i); k.pop(SPOT29[i].x, SPOT29[i].y - 1.8, `${LEAF29[i].mark}♪`, 700);
    if (st.ph === 'free') { st.tune.push(i); st.by = s.id; if (st.tune.length >= TUNE_LEN) { st.ask = null; listen(st, st.tune, 'ask'); } return true; }
    const l = ROBO29[st.r];
    if (i === l[st.j]) {
      if (++st.j < l.length) return true;
      st.bits |= 1 << st.r; if (st.on) k.addBit(1 << st.r); st.ph = 'good'; st.t = 1900; k.say(['ぴったり！　ロボが、むにゃっと笑った', 'ぴったり！　ロボが、こくりとうなずいた', 'ぴったり！　次は、自分たちのふしを作ろう'][st.r], 1900); k.sfx('sparkle'); return true;
    }
    if (help29(st, s) >= 2) { k.say('ちがう葉だ。光っている葉を鳴らそう', 1700); return true; } // 光って いる 人は、続きから
    const tok = st.miss = { id: s.id, t: 0 }; st.ph = 'miss'; if (!k.run(MISS29(help29(st, s), (v) => again29(st, tok, v)), s)) again29(st, tok, 0);
    return true;
  },
  objs(g, k, s) { const st = g.st, hint = st.ph === 'play' && st.r >= 0 && help29(st, s) >= 2 ? ROBO29[st.r][st.j] : -1; return SPOT29.map((q, i) => ({ id: `f${i}`, s: `c17sx_leaf${i + 1}${st.lit === i ? '_ring' : hint === i ? '_glow' : ''}`, x: q.x, y: q.y })); },
  look: () => ({ x: 50.5, y: 14 }),
  tag(g, s) { const i = near29(s); return i < 0 || !['play', 'free'].includes(g.st.ph) ? null : [SPOT29[i].x, SPOT29[i].y + 2.8, `${LEAF29[i].mark}　${LEAF29[i].name}`]; },
  hud(g, k, s) {
    const st = g.st, t = '風鈴合わせ'; if (st.ph === 'end') return {};
    if (st.r < 0) { const l = st.ph === 'free' ? st.tune : st.tune.length ? st.tune : [], left = TUNE_LEN - l.length; return { t, n: `${l.length}／${TUNE_LEN}`, g: l.length / TUNE_LEN, c: '#ffd890', s: `${[...l.map((i) => LEAF29[i].mark), ...Array(left).fill('・')].join(' ')}\n${st.ph === 'free' ? '好きな葉を鳴らして、ふしを作ろう' : 'できたふしを、聞いてみよう'}` }; }
    const l = ROBO29[st.r], show = help29(st, s) > 0, j = st.ph === 'good' ? l.length : st.ph === 'play' ? st.j : 0;
    return { t, n: `${st.r + 1}／3`, g: j / l.length, c: '#9ad0b0', s: `${l.map((i, a) => (a < j ? LEAF29[i].mark : show ? LEAF29[i].mark : '・')).join(' ')}\n${st.ph === 'demo' ? 'ロボのお手本を、聞こう' : st.ph === 'good' ? 'ぴったり！' : st.ph === 'miss' ? 'どう鳴らすか、選んでいる' : `同じ順番に鳴らそう（あと${l.length - j}つ）`}` };
  },
};

// ═════════════ a30 ご先祖さがし ═════════════
export const SPOT30 = ANC30.map((q) => ({ ...q, ...spot17(q.n) }));
export const T30 = { reach: 2, see: 3.4, hold: 45000 };
const left30 = (g) => SPOT30.map((_, i) => i).filter((i) => !g.st.done.has(i));
const FIND = {
  perHud: true,
  init(g, k) {
    g.live = true; const b = on(g) ? qvBits(g.os.char, 'a30') : 0;
    g.st = { on: on(g), done: new Set(SPOT30.map((_, i) => i).filter((i) => b & (1 << i))), busy: new Map(), miss: new Set(), hint: new Map(), tell: [], over: false };
    g.st.opts = SPOT30.map((q) => { const o = [q.a, ...q.no]; for (let j = 2; j > 0; j--) { const r = Math.floor(k.rng.next() * (j + 1)) % (j + 1); [o[j], o[r]] = [o[r], o[j]]; } return o; });
  },
  tick(g, dt, k) {
    const st = g.st;
    for (const [i, o] of st.busy) if ((o.t += dt) > T30.hold || !g.people.some((s) => s.id === o.id && s.busy && !s.away)) st.busy.delete(i); // 切れた・えらばない 人の 分は あける
    for (const o of [...st.tell]) { // 札の 裏の 字: 当てた 人と、そばに いる 人で 読む。15びょう 読めない 時は とばす（当てた しるしは もう ついて いる）
      o.t += dt; const s = g.people.find((q) => q.id === o.id && ready(q)), q = SPOT30[o.i], l = s && [s, ...k.parts.filter((m) => m !== s && ready(m) && dist(m, q) < 7)];
      if ((l && k.some(tale30(o.i), l)) || o.t > 15000) st.tell.splice(st.tell.indexOf(o), 1);
    }
    if (!st.over && !left30(g).length && !st.tell.length && !g.people.some((s) => s.busy && !s.away)) { st.over = true; k.finish(END_C17B.a30()); }
  },
  use(g, s, p, k) {
    const st = g.st, i = left30(g).find((n) => Math.min(dist(SPOT30[n], s), dist(SPOT30[n], p)) < T30.reach); if (i === undefined || !ready(s)) return false;
    if (st.busy.has(i)) { k.say('ほかの人が、答えている', 1800); return true; }
    const pick = (o) => {
      if (g.over || st.done.has(i)) return; if (st.busy.get(i)?.id === s.id) st.busy.delete(i);
      if (o !== SPOT30[i].a) { st.miss.add(i); k.sfx('c15b_rustle'); k.pop(SPOT30[i].x, SPOT30[i].y - 3, 'ちがう！', 1300); k.say('ちがう。影の形を、もう一度見よう', 1800); return; }
      st.done.add(i); if (st.on) k.addBit(1 << i); st.tell.push({ i, id: s.id, t: 0 });
    };
    const key = `${s.id}:${i}`, ask = async (run) => { // 手がかりは、頼んだ 人の えらぶ 所にだけ 出る（2つを くり返し 聞ける）
      for (let j = 0; j < 30 && !run.aborted; j++) {
        let v = null; await run.runSteps(ask30(i, st.hint.get(key) || 0, st.miss.has(i), st.opts[i], (o) => { v = o; })); if (run.aborted || !v) return;
        if (v !== HINT30) { pick(v); return; } st.hint.set(key, (st.hint.get(key) || 0) + 1); const o = st.busy.get(i); if (o?.id === s.id) o.t = 0;
      }
    };
    if (k.run([['look', SPOT30[i].x + 1.5, SPOT30[i].y + 0.6], ['call', ask], ['look']], s)) st.busy.set(i, { id: s.id, t: 0 }); return true;
  },
  // 影は、だれかが 近づいた ゆりかごに だけ 浮かぶ。当てた 所には 明かりが のこる
  objs: (g) => SPOT30.flatMap((q, i) => (g.st.done.has(i) && !g.st.tell.some((o) => o.i === i) ? [{ id: `l${i}`, s: 'c17bx_glow', x: q.x, y: q.y + 0.3, z: 0.5 }] : g.people.some((s) => dist(s, q) < T30.see) ? [{ id: `s${i}`, s: `shade17:${q.mon}`, x: q.x, y: q.y - 0.1, z: 1 }] : [])),
  glow: (g) => SPOT30.filter((q, i) => g.st.done.has(i) || g.people.some((s) => dist(s, q) < T30.see)).map((q) => [q.x, q.y, 2.4]),
  tag(g, s) { if (left30(g).some((i) => dist(SPOT30[i], s) < T30.see)) return null; const [n, d] = near17(s), q = spot17(n); return d > 1.9 ? null : [q.x, q.y - 1.6, `${n}番`]; }, // 影の 前では 帯に 出す
  hud(g, k, s) {
    const l = left30(g), a = SPOT30.length - l.length, h = { t: 'ご先祖探し', n: `${a}／${SPOT30.length}`, g: a / SPOT30.length, c: '#ffc878' }; if (!s || !l.length) return h; if (s.busy && [...g.st.busy.values()].some((o) => o.id === s.id)) return {}; // えらんで いる 人: 帯で 影を かくさない
    const by = l.find((i) => dist(SPOT30[i], s) < T30.see), i = by ?? l[0], q = SPOT30[i]; if (by !== undefined) return { ...h, s: dist(q, s) < T30.reach ? `${q.n}番だ！　調べて、影を当てよう` : `${arrowTo(s, q)}　影が見える！　${q.n}番だ` };
    return { ...h, s: `${arrowTo(s, way17(s, q))}　${q.n}番のゆりかごを、探そう\n今いる所は、${near17(s)[0]}番のそば` };
  },
};
addScenes({ a29: CHIME, a30: FIND });
