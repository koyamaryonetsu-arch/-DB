// 家族ダンジョンの 終わりの 部屋（どの ダンジョンでも 同じ 物。endFd〈family-dungeon.js〉から）
//   ならんで 喜ぶ（家族の 大きな 絵 … client/fd-view.js）→ 宝箱（1人 1つ）→ 下の とびらから 町へ
import { addScenes } from './qv-scenes.js';
import { FD_HALLS, FD_LOBBY, FD_BOSS, fdOf, starMark, timeText } from '../data/family-dungeon.js';
import { hallBoss } from '../data/famact-dark.js';
import { MY_KEYS } from '../data/mystery.js';
import { HALL_ROOM } from '../maps/family-dungeon.js';
import { fdRunOf, prizeNow } from './family-dungeon.js';
import { inPrep } from './fd-kit.js';

const CHEER = 7000, VS = '対戦おつかれさま！';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const at = ([x, y]) => ({ x: HALL_ROOM.x + x, y: HALL_ROOM.y + y });
export const clock = (ms) => timeText(Math.max(0, Math.round(ms / 1000)));
const boxes = (h) => { const q = at(HALL_ROOM.chest); return Array.from({ length: h.boxes }, (_, i) => ({ i, x: q.x + (i - (h.boxes - 1) / 2) * 1.6, y: q.y })); };
const run = (g) => fdRunOf(g.k.world, g.os);
const looks = (r) => (r?.game === 'side' && hallBoss(r.star)) || null; // 竜のとりで: ★ごとの 主
const artOf = (r) => (MY_KEYS[r?.game] ? `my_${r.game === 'case' ? 'k' : 'g'}${r.star}` : fdOf(r?.game)?.art); // 謎解きの扉: ★ごとの 番人・正体
const hallMon = (g, q) => { const r = run(g), l = looks(r), o = { s: `mon:${artOf(r) || FD_BOSS}`, x: q.x + 5.2, y: q.y + 2, d: 'left', k: 1.25 }; if (r?.game === 'tennis') return [{ ...o, id: `tboss${r.star}`, k: 1 }]; return l ? l.map(([, , dx], i) => ({ ...o, id: `boss${r.star}${i ? 'b' : ''}`, x: o.x + dx, y: o.y - i * 0.8, k: 1 })) : [{ ...o, id: 'boss' }]; };
const D = {
  perHud: true, low: true, // low … 横長の 画面では 帯を 下に（qv-scene-view.js）
  want: (c, os) => FD_HALLS.includes(os.map),
  init(g) { g.live = true; g.st = run(g)?.hall || { ph: 'chest', t: 0, ms: 0, news: [], boxes: 1, open: {}, got: new Set(), people: [] }; },
  tick(g, dt, k) {
    const h = g.st;
    if (!h.t) k.sfx('win');
    h.t += dt;
    // とちゅうから 入った 人の 分も（開けて いない 人の 数だけ）
    h.boxes = Math.max(h.boxes, Object.keys(h.open).length + g.people.filter((s) => !h.got.has(s.charId)).length);
    if (h.ph !== 'cheer') return;
    if (h.t % 700 < dt) for (const s of k.parts) k.pop(s.x, s.y - 1.1, ['やったー！', '♪', 'わーい！'][Math.floor(h.t / 700 + s.x) % 3], 500);
    if (h.t > CHEER) { h.ph = 'chest'; h.t = 1; for (const t of h.news) for (const s of g.people) k.world.send(s, { t: 'toast', text: t, ms: 5000 }); }
  },
  use(g, s, p, k) {
    const h = g.st;
    if (h.ph !== 'chest') return false;
    const b = boxes(h).filter((q) => dist(q, p) < 1.1 || dist(q, s) < 1.5).sort((m, n) => (h.open[m.i] ? 9 : 0) + dist(m, s) - (h.open[n.i] ? 9 : 0) - dist(n, s))[0];
    if (!b) return false;
    if (h.open[b.i]) { k.world.send(s, { t: 'toast', text: 'からっぽだ' }); return true; }
    if (h.got.has(s.charId)) { k.world.send(s, { t: 'toast', text: '宝箱は、1人1つだよ' }); return true; }
    if (!run(g)) return false;
    h.open[b.i] = true; h.got.add(s.charId);
    k.sfx('chest');
    prizeNow(k.world, run(g), s, undefined, undefined, true);
    return true;
  },
  objs(g) { const q = at(HALL_ROOM.row); return [...boxes(g.st).map((b) => ({ id: `b${b.i}`, s: g.st.open[b.i] ? 'fd_box_open' : 'fd_box', x: b.x, y: b.y })), ...hallMon(g, q)]; },
  block: (g) => boxes(g.st).map((b) => [Math.floor(b.x), Math.floor(b.y)]),
  hud(g, k, s) {
    const h = g.st;
    return { ...(h.vs ? { t: VS } : { t: 'クリア！', n: clock(h.ms) }), s: h.ph === 'cheer' ? '' : s && h.got.has(s.charId) ? '下のとびらから、帰れるよ' : '宝箱を、1人1つ開けよう！' };
  },
  // 家族の 絵（画面いっぱい。だれが 見ても 同じ。bt … 人ごとの いちばん 速い タイム { charId: [文, 新記録] }）
  photo: (g) => { const r = run(g), d = fdOf(r?.game); return g.st.ph === 'cheer' && d ? { id: r.id, name: d.name, star: g.st.vs ? '' : starMark(r.star), time: g.st.vs ? '' : clock(g.st.ms), ...(g.st.vs ? { t: VS } : null), art: artOf(r), ...(r.game === 'tennis' ? { tb: r.star } : null), ...(looks(r) ? { arts: looks(r).map(([a]) => a) } : null), p: g.st.people, bt: Object.fromEntries(Object.entries(g.st.best || {}).filter(([, b]) => b[0]).map(([id, [sec, rec]]) => [id, [timeText(sec), rec]])) } : null; },
};
// 門の 広間: だれかが 扉の 前で ★を 選んで いる 間、ほかの 家族の 帯に（歩くのは 止めない）
addScenes({ [FD_LOBBY]: {
  map: FD_LOBBY, perHud: true, low: true,
  want: () => true,
  init() {},
  tick(g) { for (const s of g.people) if (s.fdPick && !s.busy) s.fdPick = null; }, // 話が とちゅうで 切れた
  hud(g, k, s) { const p = g.people.find((m) => m !== s && m.fdPick && m.busy && !m.away), q = !p && !inPrep(k.world, s) && g.people.find((m) => m !== s && !m.away && inPrep(k.world, m)); return p ? { t: p.fdPick, s: `${p.char.name}が選んでいます…` } : q ? { t: '職業と装備', s: `${q.char.name}が選んでいます…` } : {}; },
} });
addScenes(Object.fromEntries(FD_HALLS.map((map) => [map, { ...D, map }])));
