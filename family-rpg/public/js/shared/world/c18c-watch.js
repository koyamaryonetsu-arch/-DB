// 第6部 第1章 第3幕 より道3「夜の屋根番」（サーバー。しかけの 係）※ ネタバレ注意（docs/part6/serifu-c18c.txt の 寄り道3）
//   ・帆の 上 1階。年寄りの 帆守りに 話すと 始まる。糸切り虫が、ぬい目 6つへ 歩いて 来て、糸を 食う。食い終わる 前に ふれて、戦って 追い払う
//   ・3つの 波・いちばん 長くて 5分。波の 虫が いなく なれば、すぐ 次の 波。何度でも・いつでも 抜けられる
//   ・物語の 持ち主（リーダー）ごとに 1つ。帆の 上に いる 家族は みんな 入って いる（後から 来た 人も）。分かれて 別の ぬい目を 守って よい
//   ・虫は ふつうの 魔物の しくみ（mapState の symbols）に のせるが、歩かせるのは ここ（own）。屋根番の 人にだけ 見える。その 間、ほかの 魔物は 見えない・ふれない
//   ・みんなが 戦って いる 間は、ほかの 虫は ゆっくり 食う（1人でも 守れる ように）
//   ・必ず 終わる: 3つの 波・時間・抜ける・だれも 帆の 上に いない・リーダーが いなく なった。どれも セーブに のこさない
import { MAPS } from '../maps/index.js';
import { C18C, C18C_MAP } from '../maps/c18c-flags.js';
import { MONSTERS } from '../data/monsters.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { YANE_ENC, YANE_NAME, YANE_TABLE, YANE_TALK, yaneNext } from '../data/encounters-c18c-watch.js';
import { battleSessions, startFixedBattle } from './battles.js';
import { mapState, rollGroup } from './monsters.js';
import { nushiReach } from './nushi.js';
import { addScenes, arrowTo } from './qv-scenes.js';

// 全部の 時間・波ごとの 虫（1人・2人・3人から）・波と 波の 間・歩く 速さ（マス／秒）・食い終わる まで・みんなが 戦って いる 間の 速さ・1つの 群れの 数・だれも いない 時に 終わる まで
export const YANE = { ms: 5 * 60 * 1000, waves: [[2, 2, 2], [3, 3, 4], [4, 4, 5]], gap: 3000, walk: 1.5, bite: 34000, busy: 0.3, size: 3, gone: 4000, from: 9, glow: '#ffe08a' };
const MAP = C18C_MAP.s1, LIVE = new Map(), KEY = 'yn18_'; // 冒険の 持ち主の char.id → 屋根番
const ownerOf = (world, s) => world.hostOf?.(s) || s, key = (W) => `${KEY}${W.id}_`;
export const yaneOf = (world, s) => { const W = LIVE.get(ownerOf(world, s)?.char?.id); return W?.world === world ? W : null; };
export function watchingYane(world, s) { const W = s?.map === MAP ? yaneOf(world, s) : null; return W && W.ph !== 'end' ? W : null; } // 最中の 人か（終わりの 話の 間は ちがう）
const peopleOf = (W) => [...W.world.sessions.values()].filter((s) => s.inWorld && s.char && s.map === MAP && !s.flying && ownerOf(W.world, s).char?.id === W.id);
const bugs = (W) => [...mapState(W.world, MAP).symbols.values()].filter((m) => m.yn === W);
const fightOf = (W, m) => (m.ynB ? W.world.battles.get(m.ynB) : null);
const clear = (W, all = false) => { const ms = mapState(W.world, MAP); for (const m of bugs(W)) if (!m.busy || (all && !fightOf(W, m))) ms.symbols.delete(m.id); };
export const keptOf = (W) => W.seams.filter((q) => q.hp > 0).length;

// ぬい目から 歩いて 行ける 広さ（虫の 道しるべ。マスの 番号 → 歩数。1つの ぬい目に 1回だけ 計算する）
const fields = new Map();
function fieldTo(q) {
  const k = `${q.x},${q.y}`, m = MAPS[MAP]; let d = fields.get(k);
  if (!d) fields.set(k, d = new Map(nushiReach(m, q, 60).map(([x, y, n]) => [y * m.w + x, n]))); return d;
}

export function startYane(world, s) {
  const os = ownerOf(world, s), id = os.char?.id, m = MAPS[MAP]; if (!id || s.map !== MAP || !m?.watch18?.length || !world.worldFlags(s)[C18C.tear] || !ENCOUNTER_TABLES[YANE_TABLE] || (yaneOf(world, s) && yaneOf(world, s).ph !== 'end')) return false;
  const now = world.now(), W = { world, id, until: now + YANE.ms, ph: 'go', wave: 0, left: 0, next: now + YANE.gap, n: 0, beat: 0, seen: now, tell: ['ぬい目を守ろう！', 2600], seams: m.watch18.map((q) => ({ ...q, hp: YANE.bite })) };
  LIVE.set(id, W); return true;
}
export function quitYane(world, s) { const W = watchingYane(world, s); if (!W) return false; W.ph = 'end'; clear(W, true); LIVE.delete(W.id); return true; } // 話の 中で 抜けた（文は 台本の 方）
function finish(W, how) {
  if (W.ph === 'end') return; clear(W); const kept = keptOf(W); W.ph = 'end'; W.how = { how, kept, lost: W.seams.length - kept }; W.endAt = W.world.now(); W.told = false;
  for (const s of peopleOf(W)) if (!s.battleId) s.invuln = Math.max(s.invuln || 0, 4000);
}
const SP = () => Object.keys(MONSTERS).find((k) => MONSTERS[k].name === YANE_NAME);
function addBug(W, people) {
  const { world } = W, m = MAPS[MAP], taken = (q) => bugs(W).filter((b) => b.to === q).length, live = W.seams.filter((q) => q.hp > 0); if (!live.length) return false;
  const least = Math.min(...live.map(taken)), to = world.rng.pick(live.filter((q) => taken(q) === least)), d = fieldTo(to), ps = people.filter((p) => !p.away);
  const all = [...d].filter(([i, n]) => { const x = i % m.w, y = Math.floor(i / m.w); return n >= YANE.from && n <= YANE.from + 9 && (W.wave < 3 || y <= to.y) && !m.tears18?.some((t) => x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h) && ps.every((p) => Math.hypot(p.x - x, p.y - y) > 5); });
  const far = all.length ? all : [...d].filter(([, n]) => n >= 4), [i] = world.rng.pick(far.length ? far : [...d]), sp = SP(), group = sp ? Array(YANE.size).fill(sp) : rollGroup(world.rng, YANE_TABLE).slice(0, YANE.size), id = `${key(W)}${++W.n}`, x = i % m.w + 0.5, y = Math.floor(i / m.w) + 0.5;
  mapState(world, MAP).symbols.set(id, { id, sp: group[0], group, table: YANE_TABLE, zone: YANE_TABLE, x, y, hx: x, hy: y, dir: 'down', vx: 0, vy: 0, t: 0, state: 'wander', busy: false, stun: 0, speed: YANE.walk, aggro: false, level: MONSTERS[group[0]].lv, qvc: YANE.glow, own: true, yn: W, to, only: (p) => watchingYane(world, p) === W });
  return true;
}
// 虫を 歩かせる・食わせる（1コマ ぶん）
function moveBug(W, b, sec, k) {
  if (b.busy || b.stun > 0) { if (!b.busy) b.stun -= sec * 1000; b.eat = false; return; }
  if (!(b.to.hp > 0)) { const l = W.seams.filter((q) => q.hp > 0); if (!l.length) return; b.to = l.reduce((a, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? q : a)); }
  const m = MAPS[MAP], d = fieldTo(b.to), x = Math.floor(b.x), y = Math.floor(b.y), n = d.get(y * m.w + x);
  if (!n) { const dx = b.to.x + 0.5 - b.x, dy = b.to.y + 0.5 - b.y, l = Math.hypot(dx, dy); if (n === undefined || l < 0.15) { if (n === undefined) { b.x = b.to.x + 0.5; b.y = b.to.y + 0.5; } b.eat = true; b.to.hp = Math.max(0, b.to.hp - sec * 1000 * k); if (!b.to.hp) { W.tell = ['ぬい目が一つ、ほどけた！', 2200]; b.eat = false; } return; } b.x += dx / l * Math.min(l, YANE.walk * sec); b.y += dy / l * Math.min(l, YANE.walk * sec); return; }
  if (!b.step || b.step.k !== `${x},${y}`) { const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, c]) => [x + a, y + c]).filter(([a, c]) => (d.get(c * m.w + a) ?? 1e9) < n); b.step = { k: `${x},${y}`, to: o[(x + y) % Math.max(1, o.length)] || [b.to.x, b.to.y] }; }
  const dx = b.step.to[0] + 0.5 - b.x, dy = b.step.to[1] + 0.5 - b.y, l = Math.hypot(dx, dy) || 1, v = Math.min(l, YANE.walk * sec); b.x += dx / l * v; b.y += dy / l * v; b.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; b.eat = false;
}
// ふれた（world.js の onTouch）。屋根番の 人が ほかの 魔物に ふれた 時も true（何も 起きない）
export function touchYane(world, s, sym) {
  const W = watchingYane(world, s); if (!sym.yn) return !!W; if (sym.yn !== W || W.ph !== 'go' || sym.busy) return true;
  const list = battleSessions(world, s); sym.busy = true; yaneNext.group = sym.group;
  const p = startFixedBattle(world, s, list, YANE_ENC); yaneNext.group = null; const ctx = world.battles.get(s.battleId); sym.ynB = ctx?.id || null;
  p.then((res) => ended(W, sym, ctx, res)); return true;
}
function ended(W, sym, ctx, res) {
  const { world } = W, ms = mapState(world, MAP); if (sym.ynB !== ctx?.id) return; sym.ynB = null;
  if (res === 'win') { ms.symbols.delete(sym.id); W.beat++; return; }
  sym.busy = false; sym.stun = 4000; if (W.ph !== 'go') ms.symbols.delete(sym.id);
  if (res !== 'lose') return;
  const P = MAPS[MAP].watchHome18, down = (ctx?.sids || []).map((id) => world.sessions.get(id)).filter((s) => s?.inWorld && s.map === MAP);
  down.forEach((s, i) => world.placeSession(s, MAP, P.x + 0.5 + [0, -1, 1, -1, 1][i % 5] * 0.6, P.y + 0.5, 'up', true));
  if (W.ph !== 'end' && !peopleOf(W).some((s) => !s.away && !down.includes(s))) finish(W, 'down'); // ほかに まだ 上に いる 人が いれば、続く
}
export function tickYane18(world, dt) {
  for (const W of LIVE.values()) {
    if (W.world !== world) continue; const now = world.now(), people = peopleOf(W), leader = [...world.sessions.values()].some((s) => s.char?.id === W.id && s.inWorld);
    if (people.some((s) => !s.away)) W.seen = now;
    if (!leader || now - W.seen > YANE.gone || (W.ph === 'end' && now - W.endAt > 90000)) { W.ph = 'end'; clear(W, true); LIVE.delete(W.id); continue; }
    if (W.ph === 'end') continue;
    const l = bugs(W); for (const m of l) if (!m.busy || fightOf(W, m)) m.ynOff = 0; else if ((m.ynOff = (m.ynOff || 0) + 1) > 3) { m.busy = false; m.stun = 3000; m.ynB = null; } // 戦いが 途中で なくなった（みんな 切れた）。けっかは 同じ 時の 少し 後に 届くので、すこし 待つ
    if (W.ph === 'go' && now >= W.until) { W.ph = 'last'; clear(W); }
    if (W.ph === 'last') { if (!bugs(W).length) finish(W, keptOf(W) === W.seams.length ? 'all' : 'some'); continue; } // 戦って いる 群れは、終わるまで 待つ
    const all = people.length > 0 && people.every((s) => s.battleId || s.away || s.busy), k = all ? YANE.busy : 1;
    for (const m of l) moveBug(W, m, dt / 1000, k);
    if (!keptOf(W)) { finish(W, 'some'); continue; }
    if (W.left > 0) { if ((W.t = (W.t || 0) - dt) <= 0) { W.t = 2600; if (addBug(W, people)) W.left--; } continue; }
    if (l.length) { W.next = now + YANE.gap; continue; }
    if (now < W.next) continue;
    if (W.wave === 3) { finish(W, keptOf(W) === W.seams.length ? 'all' : 'some'); continue; }
    W.wave++; W.t = 0; W.left = YANE.waves[W.wave - 1][Math.min(3, Math.max(1, people.length)) - 1]; if (W.wave > 1) W.tell = [W.wave === 2 ? '羽の音が、増えた。' : '上から来る。月の方だ。', 3000];
  }
}
// その 人に 送る 魔物: 屋根番の 人には 糸を 食う 虫だけ・ほかの 人には それ いがい
export function yaneSyms(world, p, syms) { if (p.map !== MAP) return syms; const W = watchingYane(world, p), k = W && key(W); return syms.filter((m) => (W ? m.id.startsWith(k) : !m.id.startsWith(KEY))); }
// 画面へ: ぬい目の ようす [x, y, のこり 0〜100, 食われて いる]
export function yaneSnap(world, s) { const W = watchingYane(world, s); if (!W) return {}; const l = bugs(W); return { ya: W.seams.map((q) => [q.x, q.y, Math.ceil(q.hp / YANE.bite * 100), l.some((b) => b.eat && b.to === q) ? 1 : 0]) }; }

// 上の 帯（のこりの 時間・ぬい目・いちばん 近い 虫の 向き）と、終わりの 話。文は data/story-c18c-play.js（YANE_TALK.end）
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
addScenes({
  c18c_yane: {
    map: MAP, want: (c) => LIVE.has(c.id), perHud: true,
    always(g) { const W = LIVE.get(g.os.char?.id); if (!W) return; if (W.tell) { g.k.say(...W.tell); W.tell = null; } if (W.ph === 'end' && !W.told && YANE_TALK.end) { W.told = true; g.k.all([...YANE_TALK.end(W.how), ['call', () => { if (LIVE.get(W.id) === W) LIVE.delete(W.id); }]]); } },
    hud(g, k, s) {
      const W = LIVE.get(g.os.char?.id); if (!W || W.ph === 'end') return {}; const left = W.until - W.world.now(), l = s ? bugs(W).filter((b) => !b.busy) : [], b = l.length ? l.reduce((a, q) => ((q.eat ? 0 : 100) + Math.hypot(q.x - s.x, q.y - s.y) < (a.eat ? 0 : 100) + Math.hypot(a.x - s.x, a.y - s.y) ? q : a)) : null;
      return { t: `夜の屋根番　${Math.max(1, W.wave)}／3`, n: clock(left), g: Math.max(0, left / YANE.ms), c: YANE.glow, s: `ぬい目　${keptOf(W)}／${W.seams.length}\n${W.ph === 'last' ? '最後の戦いが、終わるのを待っている' : b ? `虫は、${arrowTo(s, b)} の方${b.eat ? '（食われている！）' : ''}` : '次の虫を、待っている'}` };
    },
  },
});
