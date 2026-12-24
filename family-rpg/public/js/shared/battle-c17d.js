// 第5部 第3章 第4幕の ボス「ゼロバン」の しかけ「番号札」（土台は battle-c17.js。数は data/monsters-c17d.js の c17）
//
//   1. warn.first（その あと warn.every）回 動くと、番号札を 付ける（tags。名前が 番号に 見える・ダメージと 回復が tag.weak 倍）
//      だれかが 命令「名前をよぶ」… 札が 外れて、その 人の つぎの 技が 大きく なる（big 倍）
//      よべる 人が いない（1人で 戦う など）時は、札の まま 1回 動いた あと、卵番と 相棒が よぶ
//   2. HP が stages[0] まで へると 二段め: 友だちが 1回ずつ 助けに 来る（家族が friend.every 回 動く たび。data/c17d-friends.js）
//   3. stages[1] まで へると 三段め: 全員に 札 → 音楽が 止まる（hush）→ 相棒の「…きゅ！」で 一人ずつ 名前が もどる（みんな big）
//   ・段の 境目で HP は いちど 止まる（つぎの ボスの 番で 段が かわる）＝ 大きな 技でも 三段めを とばさない
//   ・hush の 間は だれも 攻撃されない・札は かならず ぜんぶ 外れる ＝ どの 人数でも 進む
import { TAG, WHY, ALLTAG, KYU, STILL } from './data/abilities-c17d.js';
import { CALL } from './data/abilities-c17c.js';
import { FRIENDS17, friends17Of } from './data/c17d-friends.js';
import { palName } from './battle-c16bc.js';
import { CALL_ON, callers, orderOf } from './battle-c17c.js';
import { bodyOf17, byN, freeAllies, hide, live17, people17, post, rest17, selfFx, setBig } from './battle-c17-kit.js';

// 静かな 間の 長さ（ミリ秒）: 全員の 名前が 番号に なった あと・名前が 1人 もどる たび
export const QUIET = { all: 1500, one: 1300 };
export const keeperName = (b) => { const n = b?.hooks?.keeperName?.(); return typeof n === 'string' && n ? n : '卵番'; };
const tagged = (b, st = b.c17) => st.tags.map((id) => b.get(id)).filter((a) => a?.alive);

// 札が 外れる
function peel(b, ev, t, big = true) {
  const st = b.c17;
  st.tags = st.tags.filter((id) => id !== t.id);
  delete st.weakActs[t.id];
  if (big) setBig(b, t.id);
  ev.upd?.push(t, bodyOf17(b));
}
function stick(st, ts) { for (const t of ts) if (!st.tags.includes(t.id)) st.tags.push(t.id); }

function tag(b, c, ev, st, cf) {
  selfFx(c, ev);
  const all = st && !st.won ? people17(b).filter((a) => !st.tags.includes(a.id)) : [], ts = [];
  for (let i = 0; i < (byN(cf.tag?.n?.[st?.stage || 0], cf.n) || 1) && all.length; i++) {
    const p = all.filter((a) => a.id !== st.last), t = b.rng.pick(p.length ? p : all);
    all.splice(all.indexOf(t), 1);
    ts.push(t);
  }
  if (!ts.length) { ev.lines.push(`${c.name}は、番号札の束を、そろえている。`); return; }
  ev.fx.targets = ts.map((t) => t.id);
  stick(st, ts);
  st.last = ts[0].id;
  st.waited = [];
  st.tagN += ts.length;
  ev.lines.push(`ぺたん。${ts.map((t) => t.name).join('と')}に、番号札が付いた！`, '（番号のままだと、力が、半分しか出ない！「名前をよぶ」と、札が外れて、次の技が大きくなるぞ！）');
  ev.c17dTag = { id: c.id, ids: ts.map((t) => t.id) };
  ev.warn = true;
  ev.atbAfter = -cf.warn.wait;
  ev.upd.push(c, ...ts);
}
// 二段め
function why(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}は、首をかしげている。`); return; }
  Object.assign(st, { stage: 1, due: 0, wait: Math.max(0, cf.friend.every - 1) });
  ev.lines.push(`${c.name}「なぜ、呼ぶのですか。番号の方が、早いのに。」`, '（遠くから、聞いた事のある足音が、近付いてくる！）');
  ev.c17dStage = { n: 1 };
  ev.atbAfter = -cf.warn.wait;
  ev.upd.push(c);
}
// 三段め: 全員に 札。みんなの ゲージも とまる
function all(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (!st || st.won) { ev.lines.push(`${c.name}は、番号札の束を、そろえている。`); return; }
  const ts = people17(b);
  void cf;
  Object.assign(st, { stage: 2, due: 0, hush: 1, waited: [] });
  stick(st, ts);
  for (const t of ts) if (!t.ready && !t.queued) t.atb = Math.min(t.atb, 0);
  ev.fx.targets = ts.map((t) => t.id);
  ev.lines.push(`${c.name}「全員に、番号を付けます。これで、まちがえません。」`, `${ts.map(() => 'ぺたん').join('、')}。だれの名前も、番号になった。`);
  ev.c17dStage = { n: 2 };
  ev.extraLock = (ev.extraLock || 0) + QUIET.all; // だれも おさなくて よい、静かな 間
  ev.atbAfter = 100;
  ev.upd.push(c, ...ts);
}
// 相棒の 小さな 声。一人ずつ 名前が もどる
function kyu(b, c, ev, st, cf) {
  selfFx(c, ev);
  const t = st ? tagged(b)[0] : null;
  if (t) {
    ev.fx.targets = [t.id];
    peel(b, ev, t);
    st.kyus++;
    ev.lines.push(`${palName(b)}「…きゅ！」`, `ぱりん！${t.name}の、名前がもどった！`);
    ev.c17dKyu = { id: t.id, name: palName(b), left: tagged(b).length };
    ev.extraLock = (ev.extraLock || 0) + QUIET.one;
  }
  if (st && !tagged(b).length) {
    st.hush = 0;
    st.acts = 0;
    st.tags = [];
    post(ev).push('ノクト「寝言で、呼ぶやつがあるか。」', '（みんなの、次の技が大きくなる！今だ！）');
    ev.c17dBack = { id: c.id };
    ev.atbAfter = -cf.warn.wait * 1.5;
  } else ev.atbAfter = 100;
  ev.upd.push(c);
}
function still(b, c, ev, st, cf) {
  selfFx(c, ev);
  if (st) st.rest = Math.max(0, st.rest - 1);
  const on = st?.rest || 0;
  ev.lines.push(`${c.name}は、びっくりして、固まっている。`, on ? '（まだ、動けないようだ！今のうちだ！）' : `${c.name}「…今のは、何番の声ですか。」`);
  if (on) ev.atbAfter = -(cf.restWait || 0);
  ev.c17Rest = { id: c.id, left: on };
  ev.upd.push(c);
}

// 命令「名前をよぶ」: えらんだ 人（なければ はじめに 札が 付いた 人）
CALL_ON.zero = (b, c, ev, st, cf) => {
  void cf;
  const list = live17(b) ? tagged(b).filter((t) => t.id !== c.id) : [], t = list.find((x) => x.id === b.curCmd?.target) || list[0];
  c.defending = true;
  if (!t) { ev.lines.push(`${c.name}は、みんなの名前を思い浮かべて、身を守った。`); ev.upd.push(c); return; }
  ev.fx.targets = [t.id];
  peel(b, ev, t);
  st.calls++;
  ev.lines.push(`${c.name}「${t.name}！」`, `ぱりん！札が外れた！${t.name}の、次の技が大きくなる！`);
  ev.c17dCall = { id: c.id, who: t.id };
  ev.upd.push(c);
};

// ───── 友だち（1回ずつ）─────
// ボスの HP を 直に へらす（段の 境目・1 より 下には ならない）
function bump(b, ev, k) {
  const g = bodyOf17(b), st = b.c17, n = Math.max(0, Math.min(Math.round(g.maxHp * k), g.hp - Math.max(floorOf(g, st), 1)));
  if (!n) return 0;
  g.hp -= n;
  (ev.results = ev.results || []).push({ id: g.id, dmg: n });
  mark(b, g, st);
  return n;
}
const DO = {
  guard: (b) => { for (const a of freeAllies(b)) a.defending = true; },
  stop: (b, ev, cf) => rest17(b, bodyOf17(b), cf.rest),
  hit3: (b, ev, cf) => { for (let i = 0; i < 3; i++) bump(b, ev, cf.friend.hit); },
  heal: (b, ev, cf) => heal(b, ev, cf.friend.heal),
  peel: (b, ev) => { for (const t of tagged(b)) peel(b, ev, t); },
  big: (b) => { for (const a of people17(b)) setBig(b, a.id); },
  barrel: (b, ev, cf) => { bump(b, ev, cf.friend.hit * 2); },
  warm: (b, ev, cf) => { bump(b, ev, cf.friend.hit); bump(b, ev, cf.friend.hit); },
};
function heal(b, ev, k) {
  for (const t of freeAllies(b)) { const n = Math.max(0, Math.min(t.maxHp - t.hp, Math.round(t.maxHp * k))); if (n) { t.hp += n; (ev.results = ev.results || []).push({ id: t.id, heal: n }); } }
}
function friend(b, ev, st, cf) {
  const id = st.friends.shift(), f = FRIENDS17.find((x) => x.id === id);
  if (!f) return;
  st.came++;
  DO[f.kind](b, ev, cf);
  post(ev).push(`${f.name}が、来てくれた！`, f.line);
  ev.c17dFriend = { id: f.id, name: f.name };
  ev.upd?.push(bodyOf17(b), ...freeAllies(b));
}

// ───── 段 ─────
const floorOf = (g, st) => (st.stage < 2 ? Math.ceil(g.maxHp * (st.stages[st.stage] || 0)) : 0);
function mark(b, g, st) {
  if (st.stage < 2 && !st.due && g.hp <= floorOf(g, st)) st.due = st.stage + 1;
}
function damage(b, c, t, dmg, info, ev, st) {
  const min = floorOf(t, st);
  if (st.stage >= 2 || t.hp - dmg > min) return dmg;
  // 境目で とまる（うまく 当たった 技に「0」や「ミス」は 出さない）
  st.due = st.stage + 1;
  return Math.max(1, Math.min(dmg, t.hp - min));
}
function after(b, c, ev, st, cf) {
  const g = bodyOf17(b);
  st.tags = st.tags.filter((id) => b.get(id)?.alive);
  if (st.due && !st.hurry) { st.hurry = 1; if (!g.queued && !g.ready && !st.rest) g.atb = Math.max(g.atb, 70); }
  if (!st.due) st.hurry = 0;
  if (c?.side !== 'ally' || c.kind === 'guest') return;
  if (st.tags.includes(c.id)) {
    if (ev._weak17) post(ev).push('（番号のままで、力が、半分しか出ない！）');
    // よべる 人が いない 時は、1回 動いた あとに 卵番と 相棒が よぶ
    st.weakActs[c.id] = (st.weakActs[c.id] || 0) + 1;
    if (!st.hush && st.weakActs[c.id] >= 1 && !callers(b, c).length) {
      peel(b, ev, c);
      st.keeps++;
      post(ev).push(`${keeperName(b)}「${c.name}！${c.name}です！」ゆりかごの中のしっぽが、ぱたん！`, `ぱりん！札が外れた！${c.name}の、次の技が大きくなる！`);
      ev.c17dKeep = { who: c.id };
    }
  }
  if (st.tags.length && !st.tags.includes(c.id) && !st.waited.includes(c.id)) st.waited.push(c.id);
  if (st.stage >= 1 && !st.hush && !st.due && st.friends.length && ++st.wait >= cf.friend.every + cf.n - 1) { st.wait = 0; friend(b, ev, st, cf); }
}

export const ZERO_KIT = {
  rest: STILL, cmds: [CALL],
  init: (b, cf) => ({ stage: 0, stages: cf.stages, due: 0, hurry: 0, hush: 0, tags: [], last: null, waited: [], weakActs: {}, wait: 0, friends: b.hooks?.friends17?.() || friends17Of(), came: 0, calls: 0, tagN: 0, keeps: 0, kyus: 0 }),
  hello: () => ['ゼロバン「確認します。みなさんは、何番ですか。」', '（番号札を付けられると、力が出ない！その人の「名前をよぶ」と、札が外れて、次の技が大きくなるぞ！）'],
  tell: (b, st) => (st.hush ? 'hush17' : st.tags.length ? 'tags17' : null),
  warn: () => TAG,
  next: (b, st) => (st.hush ? KYU : st.due === 1 ? WHY : st.due === 2 ? ALLTAG : null),
  fx: { c17dTag: tag, c17dWhy: why, c17dAll: all, c17dKyu: kyu, c17dStill: still },
  after, damage,
  power: (b, st, cf, c, ev) => { if (!st.tags.includes(c.id)) return 1; if (ev) hide(ev, '_weak17', true); return cf.tag.weak; },
  needs: (b, c, st) => {
    if (st.hush || !tagged(b).some((t) => t.id !== c.id)) return null;
    if (c.controller && !c.auto) return CALL;
    return freeAllies(b).some((a) => a !== c && a.controller && !a.auto) && !st.waited.includes(c.id) ? null : CALL;
  },
  clear: (b, st) => Object.assign(st, { tags: [], hush: 0, due: 0 }),
  down: () => ['ぺたん。…ひらり。札が、もう、くっつかない。', 'ゼロバン「番号が、付きません。」'],
  // tags17（札の 人の id）・nums17（その 番号）・stage17（段）・hush17（音楽が 止まる 間）・next17（次に 来る 友だち。絵を 先に たのむ ため）
  pub: (b, st, cf, on) => ({ tags17: on ? st.tags : [], nums17: on ? st.tags.map((id) => orderOf(b, b.get(id))) : [], stage17: st.stage, hush17: on ? st.hush : 0, next17: (on && st.stage < 2 && st.friends[0]) || '' }),
};

