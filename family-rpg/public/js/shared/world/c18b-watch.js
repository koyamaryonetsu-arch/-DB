// 第6部 第1章 第2幕 より道3「夜の山番」（サーバー。しかけの 係）※ ネタバレ注意（docs/part6/serifu-c18b.txt の 寄り道3）
//   ・びんの 山 1階。夜に クガへ 話すと 始まる。5分の 間に、光る 群れを さがして しずめる（守る 物は 無い。こちらから 行く）。何度でも・いつでも 抜けられる
//   ・物語の 持ち主（リーダー）ごとに 1つ。山に いる 家族は みんな 入って いる（後から 来た 人も）。分かれて 別の 群れと 戦って よい
//   ・群れは ふつうの 魔物の しくみ（mapState の symbols）。山番を して いる 人にだけ 見える。その 間、ほかの 魔物は 見えない・ふれない
//   ・戦いは きまった 戦い 1つ（data/encounters-c18b-watch.js）。負けても お金は へらず、入口で 目を さます
//   ・必ず 終わる: 時間・抜ける・だれも 山に いない（GONE）・リーダーが いなく なった。どれも セーブに のこさない（サーバーを 入れ直すと、山番の 前）
import { MAPS } from '../maps/index.js';
import { C18B, C18B_MAP } from '../maps/c18b-flags.js';
import { BOTTLE_POS18B } from '../maps/c18b-rows.js';
import { MONSTERS } from '../data/monsters.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { YAMA_ENC, YAMA_MAX, YAMA_TABLE, YAMA_TALK, yamaNext } from '../data/encounters-c18b-watch.js';
import { battleSessions, startFixedBattle } from './battles.js';
import { mapState, rollGroup } from './monsters.js';
import { nushiReach } from './nushi.js';
import { addScenes } from './qv-scenes.js';

export const YAMA = { ms: 5 * 60 * 1000, need: [4, 5, 6], herds: [2, 3], from: 8, reach: 26, gone: 4000, glow: '#ffb45a' }; // 時間・よくできた の 数（1人・2人・3人から）・一度に いる 群れ（1人・2人から）・出る 所（人からの マス・歩いて 行ける 広さ）・だれも いない 時に 終わる まで
const MAP = C18B_MAP.b1, LIVE = new Map(); // 冒険の 持ち主の char.id → 山番
const ownerOf = (world, s) => world.hostOf?.(s) || s;
const key = (W) => `ym18_${W.id}_`;
export const yamaOf = (world, s) => { const W = LIVE.get(ownerOf(world, s)?.char?.id); return W?.world === world ? W : null; };
// 山番の 最中の 人か（終わりの 話の 間は ちがう）
export function watching18(world, s) { const W = s?.map === MAP ? yamaOf(world, s) : null; return W && W.ph !== 'end' ? W : null; }
const peopleOf = (W) => [...W.world.sessions.values()].filter((s) => s.inWorld && s.char && s.map === MAP && !s.flying && ownerOf(W.world, s).char?.id === W.id);
const herds = (W) => [...mapState(W.world, MAP).symbols.values()].filter((m) => m.ym === W);
const fightOf = (W, sym) => (sym.ymB ? W.world.battles.get(sym.ymB) : null);

export function startYama(world, s) {
  const os = ownerOf(world, s), id = os.char?.id; if (!id || s.map !== MAP || !world.worldFlags(s)[C18B.eater] || !ENCOUNTER_TABLES[YAMA_TABLE] || (yamaOf(world, s) && yamaOf(world, s).ph !== 'end')) return false;
  const W = { world, id, until: world.now() + YAMA.ms, kills: 0, ph: 'go', n: 0, t: 0, seen: world.now(), tell: ['夜の山番が、始まった！', 2600] }; LIVE.set(id, W);
  const n = peopleOf(W).length; W.need = YAMA.need[Math.min(YAMA.need.length, Math.max(1, n)) - 1]; return true;
}
const clear = (W, all = false) => { const ms = mapState(W.world, MAP); for (const m of herds(W)) if (!m.busy || (all && !fightOf(W, m))) ms.symbols.delete(m.id); }; // 戦って いる 群れは のこす
export function quitYama(world, s) { const W = watching18(world, s); if (!W) return false; W.ph = 'end'; clear(W, true); LIVE.delete(W.id); return true; } // 話の 中で 抜けた（文は 台本の 方）
function finish(W, how) { if (W.ph === 'end') return; clear(W); W.ph = 'end'; W.how = how; W.endAt = W.world.now(); W.told = false; for (const s of peopleOf(W)) if (!s.battleId) s.invuln = Math.max(s.invuln || 0, 4000); }

// 群れを 1つ 出す（だれかから 歩いて 行ける、少し はなれた 所）
function addHerd(W, people) {
  const { world } = W, map = MAPS[MAP], ps = people.filter((p) => !p.away); if (!ps.length) return false;
  const from = world.rng.pick(ps), all = nushiReach(map, from, YAMA.reach).filter(([x, y]) => map.zoneAt(x, y) === YAMA_TABLE && ps.every((p) => Math.hypot(p.x - x - 0.5, p.y - y - 0.5) >= YAMA.from)); if (!all.length) return false;
  const open = all.filter(([x, y]) => herds(W).every((m) => Math.hypot(m.x - x, m.y - y) > 6)), [x, y] = world.rng.pick(open.length ? open : all);
  const group = [...rollGroup(world.rng, YAMA_TABLE), ...rollGroup(world.rng, YAMA_TABLE)].slice(0, YAMA_MAX), M = MONSTERS[group[0]], id = `${key(W)}${++W.n}`;
  mapState(world, MAP).symbols.set(id, { id, sp: group[0], group, table: YAMA_TABLE, zone: YAMA_TABLE, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, dir: 'down', vx: 0, vy: 0, t: 0, state: 'wander', busy: false, stun: 0, speed: 1.6 + Math.min(1, (M.agi || 10) / 50), aggro: true, level: M.lv, qvc: YAMA.glow, ym: W, only: (p) => watching18(world, p) === W });
  return true;
}
// ふれた（world.js の onTouch）。山番の 人が ほかの 魔物に ふれた 時も true（何も 起きない）
export function yamaTouch(world, s, sym) {
  const W = watching18(world, s); if (!sym.ym) return !!W; if (sym.ym !== W || W.ph !== 'go' || sym.busy) return true;
  const list = battleSessions(world, s); sym.busy = true; yamaNext.group = sym.group;
  const p = startFixedBattle(world, s, list, YAMA_ENC); yamaNext.group = null; const ctx = world.battles.get(s.battleId); sym.ymB = ctx?.id || null;
  p.then((res) => ended(W, sym, ctx, res)); return true;
}
function ended(W, sym, ctx, res) {
  const { world } = W, ms = mapState(world, MAP); if (sym.ymB !== ctx?.id) return; sym.ymB = null;
  if (res === 'win') { ms.symbols.delete(sym.id); if (W.ph !== 'end') { W.kills++; W.tell = ['一つ、しずまった！', 2200]; } return; }
  sym.busy = false; sym.stun = 4000; if (W.ph !== 'go') ms.symbols.delete(sym.id);
  if (res !== 'lose') return;
  const P = BOTTLE_POS18B[0].arrive, down = (ctx?.sids || []).map((id) => world.sessions.get(id)).filter((s) => s?.inWorld && s.map === MAP);
  down.forEach((s, i) => world.placeSession(s, MAP, P.x + 0.5 + [0, -1, 1, -2, 2][i % 5], P.y + 0.5, 'up', true));
  if (W.ph !== 'end' && !peopleOf(W).some((s) => !s.away && !down.includes(s))) finish(W, 'lost'); // ほかに まだ 山に いる 人が いれば、続く
}
// world.js の tick（魔物の すぐ 後）
export function tickYama18(world, dt) {
  for (const W of LIVE.values()) {
    if (W.world !== world) continue; const now = world.now(), people = peopleOf(W), leader = [...world.sessions.values()].some((s) => s.char?.id === W.id && s.inWorld);
    if (people.some((s) => !s.away)) W.seen = now;
    if (!leader || now - W.seen > YAMA.gone || (W.ph === 'end' && now - W.endAt > 90000)) { W.ph = 'end'; clear(W, true); LIVE.delete(W.id); continue; }
    if (W.ph === 'end') continue;
    for (const m of herds(W)) if (!m.busy || fightOf(W, m)) m.ymOff = 0; else if ((m.ymOff = (m.ymOff || 0) + 1) > 3) { m.busy = false; m.stun = 3000; m.ymB = null; } // 戦いが 途中で なくなった（みんな 切れた）。けっか（ended）は 同じ 時の 少し 後に 届くので、すこし 待つ
    if (W.ph === 'go' && now >= W.until) { W.ph = 'last'; clear(W); }
    if (W.ph === 'last') { if (!herds(W).length) finish(W, W.kills >= W.need ? 'good' : 'near'); continue; } // 戦って いる 群れは、終わるまで 待って 数える
    if ((W.t -= dt) > 0) continue; W.t = 1000;
    if (!W.late && W.until - now <= 60000) { W.late = true; W.tell = ['ガラスの音が、小さくなって来た。', 3400]; }
    if (herds(W).length < YAMA.herds[Math.min(2, Math.max(1, people.length)) - 1]) addHerd(W, people);
  }
}
// その 人に 送る 魔物: 山番の 人には 山番の 群れだけ・ほかの 人には 山番の 群れいがい
export function yamaSyms(world, p, syms) { if (p.map !== MAP) return syms; const W = watching18(world, p), k = W && key(W); return syms.filter((m) => (W ? m.id.startsWith(k) : !m.id.startsWith('ym18_'))); }

// 上の 帯（残りの 時間・しずめた 数）と、終わりの 話。文は data/story-c18b-play.js（YAMA_TALK.end）
const clock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
addScenes({
  c18b_yama: {
    map: MAP, want: (c) => LIVE.has(c.id),
    always(g) { const W = LIVE.get(g.os.char?.id); if (!W) return; if (W.tell) { g.k.say(...W.tell); W.tell = null; } if (W.ph === 'end' && !W.told && YAMA_TALK.end) { W.told = true; g.k.all([...YAMA_TALK.end(W.how), ['call', () => { if (LIVE.get(W.id) === W) LIVE.delete(W.id); }]]); } },
    hud(g) { const W = LIVE.get(g.os.char?.id); if (!W || W.ph === 'end') return {}; const left = W.until - W.world.now(); return { t: '夜の山番', n: clock(left), g: Math.max(0, left / YAMA.ms), c: YAMA.glow, s: `しずめた　${W.kills}／${W.need}\n${W.ph === 'last' ? '最後の戦いが、終わるのを待っている' : '光る群れを、さがそう'}` }; },
  },
});
