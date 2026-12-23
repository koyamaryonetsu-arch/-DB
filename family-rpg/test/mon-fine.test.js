// 第138回: 魔物の こまかい 絵（render/mon-fine*.js・battle-mon.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { MON_FINE, FRAMES, IDLE, F, monState, monBox, paintMon } from '../public/js/client/render/mon-fine.js';
import { fineOf, MonCache } from '../public/js/client/render/mon-fine-cache.js';
import { monFrameAt } from '../public/js/client/battle-mon.js';
import { MONSTER_ART, monsterSize } from '../public/js/client/render/monsters.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ensureVariantId, variantId } from '../public/js/shared/data/variants.js';
import { HeroCache } from '../public/js/client/render/hero-cache.js';
import { workerJob } from '../public/js/client/render/hero-worker.js';

const ids = Object.keys(MON_FINE);
// 幻の主（第139回）: 後の 5ひきは 魔物の データが まだ 無い。前の 2ひきは データの わくが これから 大きく なる（あたらしい わくで 描いて ある）。どちらも きめた わくと くらべ、データが そろったら ほかの 魔物と おなじ たしかめに なる
const NUSHI = { nushi_ginga: [75, 70], nushi_sakura: [88, 94], nushi_tori: [96, 84], nushi_kujira: [104, 70], nushi_robo: [80, 96], nushi_ryu: [104, 86], nushi_futago: [100, 92] }, BEFORE = { nushi_ginga: '60,56', nushi_sakura: '60,64' };
const waiting = (id) => (!MONSTERS[id] || BEFORE[id] === String(monsterSize(id))) && NUSHI[id];
const same = (a, b) => a.rgba.length === b.rgba.length && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));

test('どの 絵も 今の 絵と おなじ わく（大きさが かわって 見えない）で、攻撃の かたちが きまって いる', () => {
  assert.ok(ids.length >= 41, String(ids.length));
  for (const id of ids) {
    const A = MON_FINE[id];
    assert.ok(waiting(id) || MONSTERS[id.replace(/~\w+$|_mad$/, '')] || Object.values(MONSTERS).some((m) => m.art === id) || { gaia_head: MONSTERS.ss_gaia, zen_gear: MONSTERS.zen_gear_fire }[id]?.art === id, id); // ガイアの 頭・ゼンマイの 歯車は art の 名前だけ
    assert.deepEqual(A.size, waiting(id) || MONSTER_ART[id]?.size || monsterSize(id), id); // 進化した 仲間は 親の 絵の 大きさ × artScale
    assert.ok(['dash', 'bite', 'swing', 'cast'].includes(A.kind), id);
    const B = monBox(id);
    assert.ok(B.h <= 1024, `${id} たかさ`); // hero-fine-canvas.js の poly の しごとば
    assert.ok(B.res >= 5 && B.res <= 8.2, `${id} ${B.res}`);
  }
});

for (const part of [0, 1, 2, 3]) {
  test(`どの コマも 絵が あり、わくの はしで 切れない（${part + 1}/4）`, () => {
    for (const id of ids.filter((_, i) => i % 4 === part)) {
      const B = monBox(id), seen = [], solid = MONSTER_ART[id]?.phantom ? 200 : 255; // まぼろしは 体も すこし すけて いる
      for (let f = 0; f < FRAMES; f++) {
        const m = paintMon({ art: id, f });
        assert.equal(m.w, B.w); assert.equal(m.h, B.h);
        let n = 0, edge = 0;
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.rgba[(y * m.w + x) * 4 + 3] >= solid) { n++; if (!x || !y || x === m.w - 1) edge++; }
        assert.ok(n > m.w * m.h * 0.08, `${id} ${f} からっぽ`);
        assert.equal(edge, 0, `${id} コマ ${f} が わくで 切れて いる`);
        seen.push(m);
      }
      assert.ok(!same(seen[0], seen[2]), `${id} 立つ`);
      for (const k of ['blink', 'wind', 'hit', 'hurt', 'down']) assert.ok(!same(seen[0], seen[F[k]]), `${id} ${k}`);
      assert.ok(same(seen[0], paintMon({ art: id, f: 0 })), `${id} いつも おなじ`);
    }
  });
}

test('色ちがい・親の 絵を つかう 魔物も こまかく なり、色だけ かわる', () => {
  const g = fineOf('gold_dragon');
  assert.equal(g.art, 'great_dragon');
  assert.ok(g.tint);
  const a = paintMon({ art: 'great_dragon', f: 0 }), b = paintMon({ art: 'great_dragon', f: 0, tint: g.tint });
  let diff = 0;
  for (let i = 0; i < a.rgba.length; i += 4) { assert.equal(a.rgba[i + 3], b.rgba[i + 3]); if (a.rgba[i] !== b.rgba[i]) diff++; }
  assert.ok(diff > 1000);
  const v = variantId('pururin', 'dark');
  ensureVariantId(v);
  assert.equal(fineOf(v)?.art, 'pururin');
  assert.equal(fineOf('sky_guard'), null);
});

test('ぷるりんの 体を つかう 魔物は、ぜんぶ こまかい 絵（粗い 絵が まざらない）', () => {
  for (const id of ['pururin', 'pururin_beth', 'ice_pururin', 'kirakira', 'king_pururin', 'marine_slime', 'moon_pururin', 'glow_jelly', 'pururin_knight', 'snow_slime', 'ore_slime', 'magma_slime', 'sand_slime', 'hana_pururin', 'pururin_tower', 'silver_king', 'stardust_slime', 'c10r_slime', 'c12d_slime', 'c13a_jam', 'c13d_jelly', 'queen_pururin', 'gold_pururin', 'c11b_dim', 'tm_king', 'roulette_slime', 'medal_king']) assert.ok(fineOf(id), id);
});

test('ちいさい 絵は うらで ちぢめて わたす', () => {
  const m = workerJob({ id: 1, mon: { art: 'pururin', f: 0, W: 100, H: 80, res: 8 } });
  assert.equal(m.f.w, 100); assert.equal(m.f.h, 80); assert.equal(m.f.res, 8);
  assert.ok(m.f.rgba.some((v) => v));
});

test('コマの えらびかた: たおれる → 当てられた → こうげき → ねむり → 立つ', () => {
  const c = { alive: true, slot: 1, status: [] };
  assert.ok(monFrameAt(c, 0) < IDLE || monFrameAt(c, 0) === F.blink);
  assert.equal(monFrameAt({ ...c, act: { kind: 'lunge', age: 10, dur: 100 } }, 0), F.wind);
  assert.equal(monFrameAt({ ...c, act: { kind: 'lunge', age: 50, dur: 100 } }, 0), F.hit);
  assert.equal(monFrameAt({ ...c, act: { kind: 'lunge', age: 70, dur: 100 } }, 0), F.back);
  assert.equal(monFrameAt({ ...c, act: { kind: 'lunge', age: 50, dur: 100 }, flash: 10 }, 0), F.hurt);
  assert.equal(monFrameAt({ ...c, flash: 10, dead: 0.5 }, 0), F.down);
  assert.equal(monFrameAt({ ...c, status: ['sleep'] }, 0), F.blink);
  assert.equal(monState(F.down).shut, 1);
});

test('おそい きかい・まだの 間は null（これまでの 絵）', () => {
  const m = new MonCache();
  assert.equal(m.on(), false);
  const h = new HeroCache({ makeWorker: () => ({ postMessage() {}, terminate() {} }) });
  m.attach(h);
  assert.equal(m.on(), true);
  assert.equal(m.battle('pururin', 0), null);
  assert.equal(m.battle('goblin', 0), null);
  h.slow = 2; h.mode = 'auto';
  assert.equal(m.on(), false);
  h.slow = 0; h.mode = 4;
  assert.equal(m.on(), false);
  h.mode = 'auto';
  assert.equal(m.battleOn(2), false);
  for (let i = 0; i < 3; i++) m.fought(true);
  assert.equal(m.battleOn(4), false);
});

test('こまかい 魔物の どうぐを つかう ファイルは、読みこみの 行も ある（ぬけると その 場面が 止まる）', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const root = new URL('../public/js/client/', import.meta.url);
  const files = readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.js'));
  for (const name of ['monInto', 'MONS', 'monPut', 'monWhite', 'monFrameAt', 'monsterBox', 'monsterDrawn']) {
    const use = files.filter((f) => new RegExp(`\\b${name}\\b`).test(readFileSync(new URL(f, root), 'utf8')));
    assert.ok(use.length > 1, name);
    for (const f of use) assert.match(readFileSync(new URL(f, root), 'utf8'), new RegExp(`import .*\\b${name}\\b|(const|let|function) ${name}\\b`), `${f}: ${name}`);
  }
});
