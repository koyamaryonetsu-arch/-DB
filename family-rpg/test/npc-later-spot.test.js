// 物語が 進むと 水・テント・壁に なる マス（gates）に、ずっと 立つ 人や 宝箱が いないか（話せなく・開けられなく ならない ように）
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';

const ORD = new Map(STORY_STEPS.map((f, i) => [f, i]));
// わざと そこに ある 物: 船台の 船（台の 上）・影の城（道が できる）・いすの 上の エプロン・溝の 分かれ道の 板（水が 来ても 来なくても 立つ）・台の 上の 大なべ・雪の 上の 船・ふろに 入って いる 竜
const OK = /^(c12a_ship|shadow_castle$|c14a_apronseat$|c14d_pot$|c17d_ship$|c16a_bather|c16_bath\d$|c19a_ita_a2k[LR]$)/;
const bad = (t) => (TILE_INFO[t]?.solid ?? true) || t === T.WATER || t === T.DEEP;
function can(yes, no) { // その 旗の 組が ありうるか（後の 幕の 旗が あれば、前の 幕の 旗も ある）
  if (yes.some((f) => no.includes(f))) return false;
  const hi = Math.max(-1, ...yes.map((f) => ORD.get(f) ?? -1));
  return !no.some((f) => ORD.has(f) && ORD.get(f) <= hi);
}
export function statesOf(g, base) {
  if (!g.levels) return g.invert ? [[g.open, [], [g.flag]], [g.closed, [g.flag], []]] : [[g.open, [g.flag], []], [base, [], [g.flag]]];
  const seen = [];
  return [...g.levels.map(([f, t]) => { const s = [t, [f], [...seen]]; seen.push(f); return s; }), [g.closed, [], seen]];
}
test('立てる マスが、出て いる 間に 立てない マスへ かわる 人・宝箱は いない', () => {
  const out = []; let n = 0;
  for (const m of Object.values(MAPS)) {
    const at = new Map((m.gates || []).map((g) => [g.y * m.w + g.x, g]));
    for (const e of [...m.npcs, ...m.chests]) {
      n++;
      const i = Math.floor(e.y) * m.w + Math.floor(e.x), g = at.get(i);
      if (!g || OK.test(e.id)) continue;
      const st = statesOf(g, m.tiles[i]).filter(([, y, x]) => can([...(e.show?.all || []), ...y], [...(e.show?.not || []), ...x]));
      if (st.some(([t]) => bad(t)) && st.some(([t]) => !bad(t))) out.push(`${m.id} ${e.id}`);
    }
  }
  assert.ok(n > 3000); assert.deepEqual(out, []);
});
