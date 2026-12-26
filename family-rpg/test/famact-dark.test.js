// 竜のとりで（横から見る 冒険）★2・★3 の 見た目: 絵だけ かわり、強さ・大きさ・★1 は そのまま
import test from 'node:test';
import assert from 'node:assert/strict';
import { FOES, BOSS } from '../public/js/shared/data/famact.js';
import { foeLook, bossArt, bossMouth } from '../public/js/shared/data/famact-dark.js';
import { sideFine, monBox, paintMon, hasMonFine, F, IDLE } from '../public/js/client/render/mon-fine.js';

const KINDS = ['donguri', 'koumorin', 'pururin', 'penguin', 'goblin'];
test('★1の 見た目は 前の まま', () => {
  for (const k of KINDS) assert.equal(foeLook(k, 1), FOES[k]);
  assert.equal(bossArt(1), BOSS.art); assert.equal(bossMouth(1), null);
});
test('★2・★3は 絵の 名前だけ かわる（当たりの 大きさ・体力・はやさ・絵の 高さは おなじ）', () => {
  for (const s of [2, 3]) for (const k of KINDS) {
    const a = foeLook(k, s), { art, ...rest } = a, { art: old, ...was } = FOES[k];
    assert.deepEqual(rest, was); assert.notEqual(art, old); assert.ok(sideFine(art), art); assert.ok(!hasMonFine(art), '図鑑の 表には 入れない');
  }
});
test('主と 手下の 絵: どの コマも かける・左右と 上で 切れない・前の 絵より 大きすぎない', () => {
  for (const s of [2, 3]) for (const [art, old, fs] of [[bossArt(s), BOSS.art, [0, 3, F.wind, F.hit, F.hurt, F.down]], ...KINDS.map((k) => [foeLook(k, s).art, FOES[k].art, [0, IDLE - 1, F.hurt]])]) {
    const B = monBox(art), A = monBox(old), px = (b, q) => (b.w * b.h) / sideFine(q).size[1] ** 2;
    assert.ok(px(B, art) <= px(A, old) * 1.02, `${art} の 絵が 大きい`);
    for (const f of fs) {
      const m = paintMon({ art, f }); let n = 0, cut = 0;
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.rgba[(y * m.w + x) * 4 + 3] > 200) { n++; if (!y || !x || x === m.w - 1) cut++; }
      assert.ok(n > m.w * m.h * 0.2, `${art} ${f} が うすい`); assert.ok(cut < 12, `${art} ${f} が 切れて いる（${cut}）`);
    }
  }
});
test('★4・★5の 手下・強敵・主の 絵: どの コマも かける・切れない。図鑑の 表には 入れない', () => {
  const { shark, crow, bone, aqua, mer, shark2, bone2, knight, garg, wolf5, flame, imp5, knight2, wolf52 } = FOES;
  for (const art of [shark, crow, bone, aqua, mer, shark2, bone2, knight, garg, wolf5, flame, imp5, knight2, wolf52].map((o) => o.art)) {
    assert.ok(sideFine(art), art); assert.ok(!hasMonFine(art), art);
    for (const f of [0, 3, IDLE - 1, F.hurt]) {
      const m = paintMon({ art, f }); let n = 0, cut = 0;
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.rgba[(y * m.w + x) * 4 + 3] > 200) { n++; if (!y || !x || x === m.w - 1) cut++; }
      assert.ok(n > m.w * m.h * 0.15, `${art} ${f} が うすい`); assert.ok(cut < 12, `${art} ${f} が 切れて いる（${cut}）`);
    }
  }
  assert.ok(sideFine('side_kairyu')); assert.ok(sideFine('side_shou'));
});
