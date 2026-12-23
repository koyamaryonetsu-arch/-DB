// 第141回 B組: すごろくの 盤の 見た目（こまと マスが 札に かくれない・全部の マスに 絵が ある など）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SgBoardView } from '../public/js/client/render/sugoroku.js';
import { BOARDS } from '../public/js/shared/data/sugoroku.js';

// 絵を かかずに カメラだけ しらべる
const viewOf = (board, w, h, mode = 'follow', run = { bonus: 0 }) => Object.assign(Object.create(SgBoardView.prototype), {
  board, size: { w, h }, mode, run, zoom: 1, under: board.sq.filter((s) => s.under), tok: { x: 0, y: 0, lift: 0 },
});
// スマホ 縦・縦（低い）・横・PC の 盤の 大きさ
const SIZES = [[356, 430], [356, 300], [458, 320], [560, 410], [720, 640]];

test('こまと 1だん目の マスは、いつも 札（残り○回）の 下に 出る', () => {
  for (const b of BOARDS) for (const [w, h] of SIZES) for (const bonus of [0, 1]) for (const mode of ['follow', 'all']) {
    const v = viewOf(b, w, h, mode, { bonus });
    const c = v.cell();
    for (const s of b.sq) {
      Object.assign(v.tok, { x: s.x, y: s.y });
      const [cx, cy] = v.camAt(c);
      const ox = w / 2 - cx * c, oy = h / 2 - cy * c;
      const where = `${b.id} ${w}x${h} ${mode} ${s.key}`;
      const head = oy + (s.y - 0.45) * c, foot = oy + (s.y + 1) * c;
      assert.ok(head >= v.hudH() - 1, `${where} 頭 ${head} / 札 ${v.hudH()}`);
      assert.ok(foot <= h + 0.5, `${where} 足もと`);
      assert.ok(ox + s.x * c >= -0.5 && ox + (s.x + 1) * c <= w + 0.5, `${where} 横`);
      if (mode === 'all') assert.ok(oy >= v.hudH() && oy + b.h * c <= h, `${where} ぜんたい`);
    }
  }
});
