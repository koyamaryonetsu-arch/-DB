// 謎解きの扉の 土台（部屋・自分だけへ 送る 窓・手帳・人の 出入り・ヒント・話の 場面・ボス戦）。遊びの 中みは MY_MODES（mystery-escape.js・mystery-case.js）
//   ・秘密（だれが 何を 見つけたか・手帳・答え）は run.st の 中だけ。画面へは sendTo（その 人だけ）で しか 送らない。みんなに 送るのは qs（物・とおれない マス・上の 帯）と 話の 場面だけ
//   ・人は charId で おぼえる（切れて もどっても 手帳は 残る）。進み具合は 自動で 記録（mystery-save.js）。サーバーを 入れ直しても、扉から 続き
//   画面 → サーバー { t: 'my', k: 'in' 全部 送って | 'shut' 窓を 閉じた | 'act', id 窓, a, v | 'mark', id | 'book', v 手帳を 開いて いる | 'quit' }
//   サーバー → 画面 { t: 'my', k: 'st', … 全部 } ／ { k: 'card', card | null } ／ { k: 'note', note } ／ { k: 'hint', hint, hints } ／ { k: 'end' }
import { askLetGo } from './ask-free.js';
import { addScenes, pick } from './qv-scenes.js';
import { FD_GAMES } from '../data/story-fd.js';
import { fdRunOf, fdInside, seatOf, endFd, healAll, leaveFd, KEPT } from './family-dungeon.js';
import { FORM, recOf, bodyOf, enc, keepNow, keepTick, wonNow, toHall, wonBy, paidUp, outOf, rowsOf, liveRun } from './mystery-save.js';
import { startFixedBattle, readingResult, resultDone } from './battles.js';
import { myMap, placeOf, STRONG } from '../data/mystery.js';
import { MY_PLACES, MY_OFF, roomAt } from '../maps/mystery-maps.js';

export const MY_MODES = {};
export const modeOf = (r) => MY_MODES[(r.mode || r.game) + r.star] || MY_MODES[r.mode || r.game]; // その ★だけの 遊び（'case1' など）が あれば、そちら
//   flat … 地図を 歩かない 遊び ／ hello 全部 送り直す 時 ／ msg 画面からの k: 'sy' ／ last ボスに 勝った あとの 話を 自分で 見せる（world/mystery-story.js）
export const STALL = [180000, 90000, 90000, 90000]; // 進まない 時間 → ヒント（1つ目・2つ目…）
const AWAY = 8000; // 切れて これだけ たったら、その 人の 気づける 物を 残った 人へ
const LEFT = 120000; // 画面を 開いた まま、これだけ さわって いない 人の 分は、残った 人も 気づける（その 人の 分も そのまま）
const PASS = 30000; // ほかの 全員が 待って いる 時間（これで 先へ）
const SEATS = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0]];
const off = ([x, y]) => [x + MY_OFF, y + MY_OFF];

// ───── 送る（その 人だけ）─────
const inMy = (world, run) => fdInside(world, run).filter((s) => s.map === myMap(run.st.key, run.slot));
const sessOf = (M, id) => M.sess().find((s) => s.charId === id);
const sendTo = (M, id, m) => { const s = sessOf(M, id); if (s) M.world.send(s, { t: 'my', ...m }); };
const me = (st, id) => { let p = st.who.get(id); if (!p) st.who.set(id, (p = { notes: [], hints: [], seen: new Set(), calm: 0, idle: false, card: null, book: false, stall: 0, lv: 0, gone: 0 })); return p; };
const left = (st, id) => me(st, id).calm >= LEFT; // 画面を 開いた まま、放って ある
const shown = (M, id) => { const f = M.st.ph === 'play' ? modeOf(M).force?.(M, id) : null; return f ? { ...f, force: 1 } : me(M.st, id).card; };
function hello(M, id) {
  const st = M.st, p = me(st, id);
  sendTo(M, id, { k: 'st', run: M.run.id, mode: M.mode, star: M.star, key: st.key, name: M.place.name, ...(M.prac ? { prac: 1 } : {}), ph: st.ph, notes: p.notes, hints: p.hints, card: shown(M, id), rooms: Object.values(M.place.rooms).map((r) => r.name) });
  modeOf(M).hello?.(M, id);
}

// ───── 遊びへ わたす 道具 ─────
function kit(world, run) {
  const st = run.st, M = {
    world, run, st, mode: run.game, star: run.star, place: MY_PLACES[st.key], prac: !!run.prac, rng: () => world.rng.next(), now: () => world.now(),
    get G() { return st.G; },
    sess: () => inMy(world, run),
    send: (id, m) => sendTo(M, id, m), // その 人だけへ
    // いま 遊んで いる 人（切れて いる 人・画面を 開いた まま 長く さわって いない 人は 数えない。だれも いなければ、つながって いる 人）
    ids: () => { const l = M.sess().filter((s) => !s.away), on = l.filter((s) => !left(st, s.charId)); return (on.length ? on : l).map((s) => s.charId); },
    calm: (id) => me(st, id).calm, // さわって いない 時間
    wake() { for (const p of st.who.values()) p.calm = 0; }, // 全員の「さわって いない 時間」を 0から 数え直す（みんなで 集まる 時）
    name: (id) => sessOf(M, id)?.char.name || 'だれか',
    room: (id) => { const p = M.at(id); return p ? roomAt(M.place, p[0], p[1]) : ''; },
    at: (id) => { const s = sessOf(M, id); return s ? [s.x - MY_OFF, s.y - MY_OFF] : null; },
    put: (id, x, y, dir = 'up') => { const s = sessOf(M, id); if (s) world.placeSession(s, s.map, x + MY_OFF, y + MY_OFF, dir, true); },
    has: (id, nid) => me(st, id).notes.some((n) => n.id === nid),
    note(id, n) {
      const p = me(st, id), i = p.notes.findIndex((q) => q.id === n.id), v = { ...n, no: i < 0 ? ++st.no : p.notes[i].no, my: i < 0 ? 0 : p.notes[i].my };
      if (i < 0) { p.notes.push(v); p.stall = 0; } else p.notes[i] = v;
      sendTo(M, id, { k: 'note', note: v });
    },
    card(id, c) {
      me(st, id).card = c || null;
      if (c?.note) M.note(id, Object.fromEntries(['id', 'title', 'where', 'mark', 'art', 'face', 'lines', 'view', 'words', 'done'].filter((k) => c[k] !== undefined).map((k) => [k, c[k]])));
      sendTo(M, id, { k: 'card', card: shown(M, id) });
    },
    refresh() { for (const s of M.sess()) hello(M, s.charId); },
    step() { for (const p of st.who.values()) { p.stall = 0; p.lv = 0; } }, // 進んだ: みんなの ヒントの 時計を 0に
    tell: (id, text) => { const s = sessOf(M, id); if (s) world.send(s, { t: 'toast', text }); }, // その 人だけへ 短い 知らせ
    // 新しく 気づける 物が ふえた（spots … 置いた 物の id）: 「（見た）」を 消して 知らせる
    gain(id, spots) { const p = me(st, id); for (const x of spots) p.seen.delete(x); if (spots.length) M.tell(id, '新しく気づける物が、増えたようだ'); },
    solved(mark) { for (const [id, p] of st.who) for (const n of p.notes) if (n.mark === mark && !n.done) { n.done = 1; sendTo(M, id, { k: 'note', note: n }); } }, // 解けた 謎の 手がかり（手帳の 下へ）
    sfx: (n) => st.k?.sfx(n),
    say: (t, ms = 4000) => st.k?.say(t, ms),
    pop: (x, y, t, ms) => st.k?.pop(x + MY_OFF, y + MY_OFF, t, ms),
    // みんなで 見る 話。読み終わったら then（THEN か、その 遊びの then の 名前。記録から 続きに できる ように、関数では なく 名前。とちゅうで 切れても、だれも 読んで いない 時間が 続けば 進む）
    scene(lines, then) { shutAll(M); Object.assign(st, { ph: 'scene', t: 0, quiet: 0, lines, then, told: false, read: false, done: new Set(), late: 0 }); },
    boss({ strong = false } = {}) { shutAll(M); Object.assign(st, { ph: 'ready', t: 0, strong, clear: world.now() - run.t0 }); M.sfx('encounter'); },
  };
  return M;
}
export function myKit(world, run) { if (!run.st.M) Object.defineProperty(run.st, 'M', { value: kit(world, run), enumerable: false }); return run.st.M; }
function shutAll(M) { for (const [id, p] of M.st.who) { p.card = null; sendTo(M, id, { k: 'card', card: null }); } }

// ───── 始める・入る・終わる ─────
function enter(world, run, s) {
  const st = run.st, P = MY_PLACES[st.key], [x, y] = off(['ready', 'fight', 'again', 'won'].includes(st.ph) ? P.boss : P.start), i = Math.max(0, seatOf(run, s)) % 5;
  world.placeSession(s, myMap(st.key, run.slot), x + SEATS[i][0], y + SEATS[i][1], 'up', true);
  hello(myKit(world, run), s.charId);
}
const GAME = {
  start(world, run, list, back = null) {
    if (back) { goOn(world, run, list, back); return; }
    run.st = { key: placeOf(run.game, run.star), ph: 'play', t: 0, no: 0, G: null, who: new Map(), seats: '', k: null };
    const M = myKit(world, run);
    const past = (world.myPast ||= new Map()), ids = list.map((s) => s.charId), G = (run.st.G = modeOf(run).make({ star: run.star, ids, rng: M.rng, place: M.place, past: new Set(ids.flatMap((id) => past.get(run.game + id) || [])) }));
    for (const id of ids) past.set(run.game + id, G.memo || []); // 前と 同じ 物を 続けない（memo … 遊びが 決める 印。世界の 中だけ・保存 しない）
    for (const s of list) enter(world, run, s);
    seats(M, true);
  },
  join(world, run, s) { if (run.st) enter(world, run, s); },
  owed: (world, run) => (run.st.ph === 'won' || run.st.outro ? { ms: world.now() - run.t0 } : null),
  stop(world, run) { if (run.st) for (const s of fdInside(world, run)) world.send(s, { t: 'my', k: 'end' }); },
  // 途中からの 続き（mystery-save.js）
  keep: (world, run, inn) => keepTick(world, run, inn, how(world, run)),
  left: (world, run) => (!(GAME.owed(world, run) && !run.prac) && keepNow(world, run, how(world, run)) && !world.myStore?.bad ? KEPT : ''),
  can: (world, id) => !!openRec(world, id),
  open: (world, id) => { const r = [...(world.fdRuns?.values() || [])].find((x) => x.rid === id); if (r) keepNow(world, r, how(world, r)); return openRec(world, id); }, // だれも いない まま のこって いる 冒険は、そこまでを 書いてから
  live: liveRun,
  wonBy, paid: paidUp, // 勝った 後: ★と 宝箱の 中身を わたしたら、続きから 名前を 外す
  fresh(world, { who, ids }) { for (const id of ids) outOf(world, id, who); },
  maps: (run) => [0, 1].map((slot) => myMap(placeOf(run.game, run.star), slot)), // family-dungeon.js の roomsOf
};
for (const g of ['escape', 'case']) FD_GAMES[g] = { ...GAME, saved: (world, s, star, prac) => rowsOf(world, s.charId, g, star, prac) };
// ───── 続きの 記録 ─────
// 残す 物（窓・立って いる 所・待つ 時計・戦いは 残さない）。戦いの 途中は、その 戦いの 始めから
function body(st) {
  const boss = ['ready', 'fight', 'again'].includes(st.ph), hp = st.ph !== 'fight' && st.foe ? ratio(st.foe) : st.left;
  return {
    key: st.key, no: st.no, G: st.G, ph: boss ? 'ready' : st.ph, who: new Map([...st.who].map(([id, p]) => [id, { notes: p.notes, hints: p.hints, seen: p.seen, stall: p.stall, lv: p.lv }])),
    ...(boss ? { strong: !!st.strong, hp, clear: st.clear } : st.ph === 'won' ? { clear: st.clear } : {}), ...(st.ph === 'scene' ? { lines: st.lines, then: st.then } : {}),
  };
}
const how = (world, run) => ({ body, where: (id) => (run.wonSt ? ((modeOf(run).last || modeOf(run).outro) && !run.wonSt.told ? '最後の話の手前' : '宝箱の部屋の手前') : ['ready', 'fight', 'again'].includes(run.st.ph) ? '最後の戦いの手前' : modeOf(run).where(myKit(world, run), id)) });
export function keepAllMy(world) { for (const r of world.fdRuns?.values() || []) if (MY_MODES[r.game]) keepNow(world, r, how(world, r)); } // サーバーが 終わる 時
// 中みから st へ。d … 書いた 時からの ずれ（時こくで 持って いる 物を 直す）
function revive(world, run, b, d) {
  run.st = {
    key: b.key, ph: b.ph, t: 0, no: b.no, G: b.G, seats: '', k: null, who: new Map([...b.who].map(([id, p]) => [id, { ...p, calm: 0, idle: false, card: null, book: false, gone: 0 }])),
    ...(b.ph === 'ready' ? { strong: b.strong, clear: b.clear, ...(b.hp === undefined ? {} : { left: b.hp }) } : {}), ...(b.ph === 'scene' ? { lines: b.lines, then: b.then, quiet: 0, told: false, read: false, done: new Set(), late: 0 } : {}),
    ...(b.ph === 'won' ? { clear: b.clear, ...(b.told ? { outro: 1 } : {}) } : {}), // もう 勝った: 終わりの 話の 始めから（見た 後なら、宝箱の 部屋へ）
  };
  modeOf(run).back?.(b.G, d); return myKit(world, run);
}
// 開けるか 確かめる: 今の 版の 場所・札と 合うか ＋ だれも いない 所で 1回 全部を 出して みる（落ちたら 開けない）
function openRec(world, id) {
  const r = recOf(world, id);
  try {
    if (!r || r.v !== FORM) return null;
    const b = bodyOf(r), P = MY_PLACES[b.key], run = { id: 'try', game: r.game, star: r.star, prac: !!r.prac, slot: 0, ids: new Set(), t0: world.now(), st: null }, F = modeOf(run);
    if (!P || b.key !== placeOf(r.game, r.star) || !['play', 'scene', 'ready', 'won'].includes(b.ph) || !(b.who instanceof Map) || !F.check(b.G, P)) return null;
    const M = revive(world, run, bodyOf(r), 0), ids = [...r.who.map(([x]) => x), 'だれか'];
    if (b.ph === 'scene' && (!thenOf(M, b.then) || !Array.isArray(b.lines))) return null;
    for (const x of ids) {
      hello(M, x); F.where(M, x); F.force?.(M, x); F.hud?.(M, x); F.objs?.(M, x); for (const lv of [1, 2, 3, 4]) F.hint?.(M, x, lv);
      if (!F.flat) for (const o of [...P.spots, ...F.spots(M, x)]) if (!o.id.startsWith('lever:')) F.look(M, x, o);
    }
    F.block?.(M); F.seats?.(M, ids);
    return { body: b, ms: Number(r.ms) || 0, at: r.at, id, from: r.from, paid: r.paid };
  } catch (e) { world.log?.('mystery open', e.message); return null; }
}
function goOn(world, run, list, back) {
  const now = world.now(), M = revive(world, run, back.body, now - back.at);
  Object.assign(run, { rid: back.id, t0: now - back.ms, ...(back.body.ph === 'won' ? { wonSt: enc(bodyOf(recOf(world, back.id))), from: back.from, paid: new Set(back.paid || []) } : {}) });
  for (const s of list) (world.myPast ||= new Map()).set(run.game + s.charId, run.st.G.memo || []);
  for (const s of list) enter(world, run, s);
  seats(M, true);
}
// 今 いる 人（切れて 8びょう いないなら 数えない）。かわったら、遊びへ 知らせる
function seats(M, now = false) {
  const ids = M.sess().filter((s) => !s.away || me(M.st, s.charId).gone < AWAY).map((s) => s.charId), key = [...ids].sort().join(), on = ids.some((id) => !left(M.st, id)), F = modeOf(M);
  if (ids.length && (now || key !== M.st.seats)) { M.st.seats = key; F.seats?.(M, ids); for (const id of ids) me(M.st, id).idle = false; }
  // 放って ある 人の 分は、残った 人も 気づける（1回だけ。人が かわったら もう 一度）
  for (const id of ids) { const p = me(M.st, id); if (!left(M.st, id)) p.idle = false; else if (on && !p.idle) { p.idle = true; F.idle?.(M, id); } }
}

// ───── 画面から ─────
export function onMy(world, s, m) {
  const run = s.inWorld && s.char ? fdRunOf(world, s) : null;
  if (!run?.st?.who || !MY_MODES[run.game] || s.map !== myMap(run.st.key, run.slot)) { if (m.k === 'in') world.send(s, { t: 'my', k: 'end' }); return; }
  const M = myKit(world, run), id = s.charId, p = me(run.st, id);
  if (m.k !== 'read' && m.k !== 'in') p.calm = 0; // hi … さわった 知らせ
  switch (m.k) {
    case 'in': hello(M, id); break;
    case 'read': if (s.runId && m.run === s.runId) run.st.done?.add(id); break; // 話を 見て いる 人が、最後まで 読んだ
    case 'shut': p.card = null; break;
    case 'book': p.book = !!m.v; break;
    case 'sy': modeOf(run).msg?.(M, id, m); break;
    case 'mark': { const n = p.notes.find((q) => q.id === m.id); if (n) { n.my = n.my ? 0 : 1; sendTo(M, id, { k: 'note', note: n }); } break; }
    case 'quit': world.send(s, { t: 'my', k: 'end' }); leaveFd(world, s); break;
    case 'act': {
      const c = shown(M, id);
      if (run.st.ph !== 'play' || !c || c.id !== m.id) { sendTo(M, id, { k: 'card', card: c }); break; } // もう ない 窓
      const r = modeOf(run).act?.(M, id, String(m.a || ''), m.v, c.id);
      if (r === 'shut') M.card(id, null); else if (r) M.card(id, r);
      break;
    }
    default:
  }
}
const looking = (st, id) => { const p = st.who.get(id); return !!p && (!!p.card || p.book); };

// ───── 話の 場面・ボス戦（どちらの 遊びも 同じ）─────
const strong = (b) => { for (const e of b.enemies) { e.maxHp = Math.round(e.maxHp * STRONG); e.hp = e.maxHp; for (const k of ['atk', 'mag']) e[k] = Math.round(e[k] * STRONG); } };
// 負けても、主の 減った 体力は そのまま 続きから（おいかけっこの森と 同じ。力が 足りない 家族でも、いつかは 勝てる）
const ratio = (b) => { const all = (k) => b.enemies.reduce((a, e) => a + Math.max(0, e[k]), 0); return all('hp') / (all('maxHp') || 1); };
function wound(st, b) { if (st.foe) st.left = ratio(st.foe); if (st.left !== undefined) for (const e of b.enemies) e.hp = Math.max(1, Math.round(e.maxHp * st.left)); st.foe = b; }
const THEN = { none() {}, won(M) { M.st.ph = 'won'; M.st.t = 0; } }; // 話の 後に する 事
const thenOf = (M, name) => modeOf(M).then?.[name] || THEN[name];
function fight(M, list) {
  const { world, run, st } = M, no = (st.fightNo = (st.fightNo || 0) + 1);
  st.ph = 'fight'; st.t = 0; st.gap = 0;
  startFixedBattle(world, list[0], list, `my_${st.key[0]}${run.star}`, { prac: !!run.prac, setup: (b) => { if (st.strong) strong(b); wound(st, b); } })
    .then((res) => { if (st.ph !== 'fight' || st.fightNo !== no) return; st.t = 0; st.ph = res === 'win' ? 'won' : 'again'; if (res === 'win') wonNow(world, run, how(world, run)); });
}
const busy = (M) => M.sess().some((s) => !s.away && (s.battleId || s.busy || (s.reading && s.invuln > 0)));
// だれか 1人が 放って おいても、みんなを 止めない
//   話 … 進める 人（始めた 人）の ほかが 全員 読み終わって 30びょう → 話を 閉じて 先へ（その 人の 画面の 窓も 閉じる）
function passOn(M, dt) {
  const { world, st } = M, r = [...world.runs.values()].find((x) => M.sess().some((s) => s.runId === x.id)); if (!r?.waiting) { st.late = 0; return; }
  const who = r.awaited, l = r.watchers.filter((s) => !s.hidden);
  st.late = l.length && l.every((s) => st.done.has(s.charId)) ? st.late + dt : 0;
  if (st.late < PASS) return;
  st.read = true; world.send(who, { t: 'scriptCut', runId: r.id }); M.tell(who.charId, 'みんなが待っていたので、話を先へ進めた'); r.abort();
}
//   戦いの 結果 … リーダーが 閉じないと、ほかの 人も 閉じられない → 30びょうで みんなの 窓を 閉じる
function closeResults(M, dt) {
  const st = M.st, l = M.sess().filter((s) => readingResult(s)); st.res = l.length ? (st.res || 0) + dt : 0;
  if (st.res < PASS) return;
  st.res = 0; for (const s of l) { M.world.send(s, { t: 'resultClose', all: 1 }); resultDone(M.world, s); }
}
const PH = {
  scene(M, dt, k) {
    const st = M.st;
    if (!st.told) { st.told = true; if (st.lines?.length) k.all([...st.lines.map(([n, t]) => ['say', n, t]), ['call', () => { st.read = true; }]]); else st.read = true; return; }
    st.quiet = busy(M) ? 0 : st.quiet + dt;
    if ((st.read && !busy(M)) || st.quiet > 4500) { const f = thenOf(M, st.then); st.then = null; st.ph = 'play'; f?.(M); }
  },
  ready(M) {
    if (M.st.t < 1800) return;
    const l = M.sess().filter((s) => !s.away && !s.battleId && askLetGo(M.world, s)); if (!l.length) return;
    healAll(M.world, M.sess()); fight(M, l);
  },
  // 戦いが なくなった（みんな 切れた など）: もう 一度
  fight(M, dt) { const st = M.st, on = [...M.world.battles.values()].some((c) => M.sess().some((s) => c.sids.includes(s.id))); st.gap = on ? 0 : st.gap + dt; if (st.gap > 2500) { st.ph = 'ready'; st.t = 0; } },
  again(M) {
    if (busy(M) && M.st.t < 15000) return;
    const P = M.place; M.sess().forEach((s, i) => M.put(s.charId, P.boss[0] + SEATS[i % 5][0], P.boss[1] + SEATS[i % 5][1]));
    healAll(M.world, M.sess()); M.say('みんな元気になった！　相手は弱っているぞ。もう一度！', 3200); M.st.ph = 'ready'; M.st.t = -1500;
  },
  won(M) {
    const { world, run } = M, st = M.st; if (busy(M) && st.t < PASS + 5000) return; // 結果の 窓は 30びょうで 閉じる（closeResults）。閉じてから 宝箱の 部屋へ
    if (modeOf(M).last && !st.outro) { st.outro = 1; st.ph = 'play'; modeOf(M).last(M, () => { st.ph = 'won'; st.t = 0; }); return; }
    if (modeOf(M).outro && !st.outro) { st.outro = 1; M.scene(modeOf(M).outro(M), 'won'); return; } // 勝った あとの 短い 話
    toHall(world, run, how(world, run));
    if (run.prac) for (const s of M.sess()) paidUp(world, run, s);
    endFd(world, run); world.saveNow({ urgent: true }); // ★は すぐ 書く。続きの 名前は、宝箱の 中身を もらってから 外す（paidUp）
  },
};

// ───── 地図の 場面（qv-scenes.js）─────
const MOF = (g) => { const r = fdRunOf(g.k.world, g.os); return r?.st?.who && MY_MODES[r.game] ? myKit(g.k.world, r) : null; };
// 向いて いる 所か 足元の、いちばん 近い 物（横に 広い 物は、その はばで 見る）
function near(M, s, p) {
  const l = [...M.place.spots, ...(modeOf(M).spots?.(M, s.charId) || [])];
  return pick(l.map((o) => { const [x, y] = off(o.at), h = Math.max(0, (o.w || 1) / 2 - 0.4), q = (a) => Math.max(x - h, Math.min(x + h, a)); return { ...o, x: Math.abs(p.x - q(p.x)) <= Math.abs(s.x - q(s.x)) ? q(p.x) : q(s.x), y: o.wall ? y + 0.3 : y - 0.2 }; }), s, p, 1.15);
}
const AHEAD = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const D = {
  perHud: true, low: true,
  init(g) { g.live = true; },
  always(g, dt) { const M = MOF(g); if (!M || !g.people.length) return; closeResults(M, dt); if (M.st.ph === 'scene' && M.st.told) passOn(M, dt); },
  tick(g, dt, k) {
    const M = MOF(g); if (!M) return;
    const st = M.st; st.k = k; st.t += dt;
    for (const s of M.sess()) {
      const p = me(st, s.charId); p.gone = s.away ? p.gone + dt : 0;
      if (st.ph !== 'play' || s.away || p.x !== s.x || p.y !== s.y) p.calm = 0; else p.calm += dt;
      p.x = s.x; p.y = s.y;
      if (p.conn !== s.conn && !s.away) { if (p.conn) hello(M, s.charId); p.conn = s.conn; } // つなぎ直した
      if (st.ph !== 'play' || s.away || p.lv >= 4 || shown(M, s.charId)?.force) continue;
      p.stall += dt;
      if (p.stall < STALL[Math.min(p.lv, STALL.length - 1)]) continue;
      p.stall = 0; p.lv++;
      const h = modeOf(M).hint?.(M, s.charId, p.lv);
      if (h) { p.hints.push({ ...h, lv: p.lv }); if (p.hints.length > 12) p.hints.shift(); sendTo(M, s.charId, { k: 'hint', hint: p.hints[p.hints.length - 1], hints: p.hints }); }
    }
    seats(M);
    if (st.ph === 'play') modeOf(M).tick?.(M, dt); else PH[st.ph]?.(M, dt, k);
  },
  use(g, s, p) {
    const M = MOF(g); if (!M) return false;
    if (modeOf(M).flat || M.st.ph !== 'play' || shown(M, s.charId)?.force) return true;
    const o = near(M, s, p); if (!o) return false;
    const c = modeOf(M).look(M, s.charId, o);
    if (c) { me(M.st, s.charId).seen.add(o.id); M.card(s.charId, { id: o.id, where: M.place.rooms[o.room]?.name || '', art: o.art ? [o.art, { place: M.st.key }] : undefined, title: o.name, ...c }); }
    return true;
  },
  objs(g, k, s) {
    const M = MOF(g); if (!M || !s) return [];
    const l = (modeOf(M).objs?.(M, s.charId) || []).map((o) => ({ ...o, x: o.x + MY_OFF, y: o.y + MY_OFF }));
    for (const m of M.sess()) if (m !== s && looking(M.st, m.charId)) l.push({ id: `lk${m.id}`, s: 'mys_look', x: m.x, y: m.y, on: m.id, z: 1.75 }); // 調べて いる 姿（何を 見て いるかは 出さない）
    return l;
  },
  block(g) { const M = MOF(g); return M ? (modeOf(M).block?.(M) || []).map(off) : []; },
  tag(g, s) { // 近くの 物の 名前（自分の 画面だけ）
    const M = MOF(g); if (!M || modeOf(M).flat || M.st.ph !== 'play' || shown(M, s.charId)) return null;
    const [a, b] = AHEAD[s.dir] || [0, 0], o = near(M, s, { x: s.x + a * 0.8, y: s.y - 0.1 + b * 0.8 }); if (!o) return null;
    const [x, y] = off(o.at);
    return [x, y - (o.wall ? 0.9 : 1.5), `${o.name}${me(M.st, s.charId).seen.has(o.id) ? '（見た）' : ''}`];
  },
  hud(g, k, s) {
    const M = MOF(g); if (!M || !s) return {};
    const st = M.st, sec = Math.floor((['play', 'scene'].includes(st.ph) ? M.now() - M.run.t0 : st.clear || 0) / 1000), n = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    if (st.ph === 'fight') return { t: '戦っている！', s: '「戦いに入る」で、一緒に戦おう' };
    return { t: M.place.name, n, ...(st.ph === 'play' ? modeOf(M).hud?.(M, s.charId) || {} : {}) };
  },
};
addScenes(Object.fromEntries(Object.keys(MY_PLACES).flatMap((k) => [0, 1].map((slot) => { const map = myMap(k, slot); return [map, { ...D, want: (c, os) => os.map === map, map }]; }))));
