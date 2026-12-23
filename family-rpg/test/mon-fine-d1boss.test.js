// 第139回 D1: 第1部・第2部の ボスの こまかい 絵（render/mon-fine-d1boss*.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, IDLE, F, monBox, paintMon } from '../public/js/client/render/mon-fine.js';
import { fineOf, standKind, standShut, MONS } from '../public/js/client/render/mon-fine-cache.js';
import { D1BOSS } from '../public/js/client/render/mon-fine-d1boss.js';
import { ARGOS_EYES } from '../public/js/client/render/ch5-tower-art.js';
import { battleArt } from '../public/js/client/battle-gaia.js';
import { phantomDraw } from '../public/js/client/battle-phantom.js';

const ids = Object.keys(D1BOSS);
test('ボスの 絵が とうろくされ、部位・時のまぼろし・地図に 立つ すがたも おなじ 絵を つかう', () => {
  assert.equal(ids.length, 30);
  for (const id of ids) assert.equal(fineOf(id)?.art, id);
  assert.equal(new Set(ids.map((id) => D1BOSS[id].paint)).size, ids.length);
  // 戦いの ガイアイーターは 頭の 絵、図鑑は 体ぜんぶの 絵
  assert.equal(battleArt('gaia_eater'), 'gaia_head');
  assert.equal(battleArt('gaia_tail'), 'gaia_tail');
  assert.equal(fineOf(battleArt('gaia_eater')).art, 'gaia_head');
  for (const id of ['sand_clock', 'geardon', 'star_eater', 'pendula', 'carillon', 'zenmai']) { const o = fineOf(`toki_ph_${id}`); assert.equal(o?.art, id); assert.ok(o.tint); }
  assert.equal(fineOf('ss_gaia')?.art, 'gaia_head');
  assert.equal(fineOf('treant').art, 'dark_treant');
  assert.equal(fineOf('goldoon_sleep').art, 'goldoon');
  assert.ok(standShut('goldoon_sleep') && !standShut('treant') && standKind('lighthouse_lit') === null);
});

for (const part of [0, 1, 2]) test(`どの コマも わくの はしで 切れない（倒れた 時も。${part + 1}/3）`, () => {
  for (const id of ids.filter((_, i) => i % 3 === part)) for (let f = 0; f < FRAMES; f++) {
    const m = paintMon({ art: id, f }), at = (x, y) => m.rgba[(y * m.w + x) * 4 + 3] >= (id.startsWith('phantom') ? 200 : 250);
    let cut = 0;
    for (let x = 0; x < m.w; x++) cut += at(x, m.h - 1) + at(x, 0);
    for (let y = 0; y < m.h; y++) cut += at(0, y) + at(m.w - 1, y);
    assert.equal(cut, 0, `${id} コマ ${f}`);
  }
});

test('アルゴスの 3つの 目は、立つ・ためる 間 いつも 光を かさねる 場所（ARGOS_EYES）に ある', () => {
  const [w, h] = D1BOSS.argos.size, [px, pt] = D1BOSS.argos.pad, B = monBox('argos');
  for (const f of [0, 1, 2, 3, 4, 5, F.wind]) {
    const m = paintMon({ art: 'argos', f });
    for (const [ex, ey] of ARGOS_EYES) {
      const X = Math.round((px + ex * (w + 2)) * B.res), Y = Math.round((pt + ey * (h + 2)) * B.res);
      let n = 0;
      for (let y = Y - 14; y <= Y + 14; y++) for (let x = X - 14; x <= X + 14; x++) { const i = (y * m.w + x) * 4; if (m.rgba[i + 2] > 170 && m.rgba[i + 1] > 150 && m.rgba[i] < 160) n++; }
      assert.ok(n > 60, `コマ ${f} 目 ${ex},${ey}: ${n}`);
    }
  }
  assert.equal(IDLE, 6);
});

test('まぼろしの ざんぞうは、わくの 外へ はみ出す 分も あわせて かさなる（影絵の キャンバスは ふやさない）', () => {
  const calls = [], x = { drawImage: (...a) => calls.push(a), beginPath() {}, ellipse() {}, stroke() {} };
  const img = { mon: true, width: 10, height: 10 };
  const over = MONS.over('phantom_ignia');
  phantomDraw({ time: 0 }, x, { img, over }, { species: 'phantom_ignia', alive: true }, 100, 50, 90, 106, 1);
  assert.equal(calls.length, 2);
  assert.equal(calls[0][0], img);
  const [px, pt] = D1BOSS.phantom_ignia.pad;
  assert.ok(Math.abs(calls[0][1] - (100 - px)) < 0.01 && Math.abs(calls[0][3] - (90 + px * 2)) < 0.01);
  assert.ok(Math.abs(calls[0][2] - (50 - pt - 1)) < 0.01 && Math.abs(calls[0][4] - (106 + pt)) < 0.01);
});
