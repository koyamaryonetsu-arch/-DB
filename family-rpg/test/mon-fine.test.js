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
// 第140回 C: 第4部 第3章 第1幕の 絵は 魔物の データ（B班）より 先に 入る。きめた わくと くらべ、データが 入ったら ほかの 魔物と おなじ たしかめに なる
const C14A = { c14a_plate: [36, 32], c14a_mist: [36, 34], c14a_sack: [36, 34], c14a_mouse: [36, 34], c14a_spoon: [34, 38], c14a_barrel: [38, 36], c14a_bigrat: [72, 62], c14a_piper: [56, 84],
  c14b_bean: [40, 32], c14b_vine: [38, 38], c14b_beetle: [38, 34], c14b_teapot: [42, 36], c14b_cushion: [42, 36], c14b_clock: [34, 38], c14b_goose: [72, 64], c14b_egg: [18, 18], c14b_gosling: [22, 26], c14b_giant: [84, 98],
  c14c_m_water: [38, 34], c14c_m_bread: [36, 28], c14c_m_lamp: [36, 36], c14c_m_wind: [38, 40], c14c_hw: [68, 78], c14c_hb: [68, 78], c14c_hl: [68, 78], c14c_hf: [68, 78], // 第2幕（第146回 C）・第3幕も おなじ
  c14d_m_plate: [40, 38], c14d_m_page: [46, 34], c14d_m_chair: [38, 34], c14d_m_mist: [40, 34], c14d_big: [128, 116], // 第4幕（第148回 C）も おなじ
  c15c_frog: [44, 38], c15c_vine: [42, 46], c15c_flower: [44, 42], c15c_toucan: [48, 42], c15c_leaf: [54, 30], c15c_otter: [58, 32], c15c_cage: [66, 64], // 第3幕（第153回）
  c15c_captain: [128, 116], c15c_ship: [128, 116], c15c_barrel: [34, 28], c15c_tick: [90, 88], // 第5部 第1章 第3幕の 船団（第153回 C2）
  c15d_skull: [56, 42], c15d_club: [62, 44], c15d_vulture: [56, 48], c15d_dust: [54, 40], c15d_beetle: [54, 34], c15d_raptor: [60, 44], c15d_pack: [112, 74], c15d_king: [150, 98], // 第5部 第1章 第4幕（第154回）
  c15a_runner: [48, 30], c15a_shellback: [46, 28], c15a_gullsaur: [48, 34], c15a_dome: [38, 41], c15a_armor: [60, 28], c15a_bug: [50, 40], c15a_snail: [48, 33], c15a_jelly: [26, 44], c15a_twin: [92, 50], c15a_twin2: [92, 50], c15a_hermit: [104, 76], // 第5部 第1章 第1幕（第150回）
  c15b_ostrich: [40, 46], c15b_lizard: [46, 30], c15b_flower: [46, 38], c15b_mole: [44, 36], c15b_seed: [38, 38], c15b_kite: [50, 36], c15b_wing: [132, 100], c15b_dosun: [140, 98], // 第2幕（第151回）
  c18c_tsugi: [112, 74], c18c_itokiri: [100, 44], c18c_yonabe: [100, 82], c18c_sakasa: [80, 92], c18c_nezu: [108, 66], c18c_nuke: [72, 92], c18c_hikui: [134, 116], c18c_hokorobi: [148, 124], // 第6部 第1章 第3幕
  c19a_jishi: [118, 74], c19a_hamaki: [80, 88], c19a_korogari: [92, 72], c19a_tamari: [72, 98], c19a_kasa: [86, 86], c19a_nagagutu: [88, 58], c19a_kagetori: [118, 52], c19a_sekitome: [128, 44], c19a_nekosogi: [148, 118], c19a_nagaame: [136, 112], // 第6部 第2章 第1幕
  c19b_otogai: [92, 98], c19b_shiotsuno: [108, 104], c19b_oumu: [100, 66], c19b_warekane: [112, 100], c19b_susu: [104, 62], c19b_kemuneko: [112, 74], c19b_futa: [84, 86], c19b_gotoku: [116, 62], c19b_nariyamazu: [148, 112], c19b_kusuburi: [136, 100] }; // 第2幕
const waiting = (id) => !MONSTERS[id.replace(/~\w+$/, '')] && C14A[id.replace(/~\w+$/, '')];
// 戦いの しかけの 小さい 絵（魔物では ない。client/battle-c18.js の fig が 立つ 絵の 1コマ目だけを 画面に おく）: 荷・びん・ひびき合いの 輪（姿ちがいも）。
//   魔物の 表に 無い・まばたき など ほかの コマは 動かなくて よい。びんは すけた ガラスなので、見える 濃さ（100 いじょう）で かぞえる。わく・はし・大きさの たしかめは 魔物と おなじ
const PROP = new Set(['c18b_load', 'c18b_vial', 'c18b_chord']);
const isProp = (id) => PROP.has(id.replace(/~\w+$/, ''));
const same = (a, b) => a.rgba.length === b.rgba.length && Buffer.from(a.rgba.buffer).equals(Buffer.from(b.rgba.buffer));

test('どの 絵も 今の 絵と おなじ わく（大きさが かわって 見えない）で、攻撃の かたちが きまって いる', () => {
  assert.ok(ids.length >= 41, String(ids.length));
  for (const id of ids) {
    const A = MON_FINE[id];
    if (isProp(id)) assert.ok(!MONSTERS[id.replace(/~\w+$/, '')], `${id} は 魔物の 表に ある（PROP から 外す）`);
    else assert.ok(/^fd_(mame|oni|yoru)/.test(id) /* 家族ダンジョンの にげる 小さい 魔物・追って くる 鬼（戦わない） */ || waiting(id) || MONSTERS[id.replace(/~\w+$|_mad$/, '')] || Object.values(MONSTERS).some((m) => m.art === id) || { gaia_head: MONSTERS.ss_gaia, zen_gear: MONSTERS.zen_gear_fire }[id]?.art === id, id); // ガイアの 頭・ゼンマイの 歯車は art の 名前だけ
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
      const B = monBox(id), seen = [], solid = isProp(id) ? 100 : MONSTER_ART[id]?.phantom ? 200 : 255; // まぼろしは 体も すこし すけて いる
      for (let f = 0; f < FRAMES; f++) {
        const m = paintMon({ art: id, f });
        assert.equal(m.w, B.w); assert.equal(m.h, B.h);
        let n = 0, edge = 0;
        for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.rgba[(y * m.w + x) * 4 + 3] >= solid) { n++; if (!x || !y || (x === m.w - 1 && id !== 'c15c_tick')) edge++; } // チクタクは 画面の 右の はしから 顔を 出す 絵
        assert.ok(n > m.w * m.h * 0.08, `${id} ${f} からっぽ`);
        assert.equal(edge, 0, `${id} コマ ${f} が わくで 切れて いる`);
        seen.push(m);
      }
      if (!isProp(id)) assert.ok(!same(seen[0], seen[2]), `${id} 立つ`);
      if (!isProp(id)) for (const k of ['blink', 'wind', 'hit', 'hurt', 'down']) assert.ok(!same(seen[0], seen[F[k]]), `${id} ${k}`);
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
