import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gameFiles, checkFile, checkText, fixMix, GRADE4_KANJI, SCHOOL_KANJI } from '../tools/kanji-check.mjs';

test('文字: 学年別漢字配当表は 1〜4年で 642字、1〜6年で 1026字', () => {
  assert.equal(new Set(GRADE4_KANJI).size, 642);
  assert.equal(new Set(SCHOOL_KANJI).size, 1026);
});

test('文字: 画面に出る文字に まぜ書き・むずかしすぎる漢字が なく、ことばの間に スペースがない', () => {
  const bad = [];
  for (const f of gameFiles()) {
    for (const p of checkFile(f)) if (p.kind !== 'kana') bad.push(`${f.split('/public/').pop()}:${p.line} [${p.kind} ${p.detail}] ${p.text}`);
  }
  assert.deepEqual(bad, []);
});

test('文字: チェックの しくみ', () => {
  assert.equal(checkText('ソラはレベル3に上がった！').length, 0);
  assert.ok(checkText('ソラは レベル3に あがった！').some((p) => p.kind === 'space'));
  assert.ok(checkText('炎の呼吸のおく義！').some((p) => p.kind === 'mix' && p.detail === 'おく義→奥義'), 'まぜ書き');
  assert.ok(checkText('ぼう御が上がった').some((p) => p.kind === 'mix'), 'まぜ書き');
  assert.equal(checkText('鍵をあけて、奥義の魔法陣と紋章を見た').length, 0, '小学校で習わない漢字も 使ってよい');
  assert.ok(checkText('躑躅の花').some((p) => p.kind === 'hard'), 'むずかしすぎる漢字');
  assert.equal(checkText('話を聞いて回ろうぜ。').length, 0, '回ろう（うごき）は まぜ書きではない');
  assert.ok(checkText('はかりの回ろう').some((p) => p.kind === 'mix'), '回ろう（回廊）');
  assert.ok(checkText('どうくつの中').some((p) => p.kind === 'kana') === false, 'どうくつは --more の 時だけ');
  assert.ok(checkText('どうくつの中', { more: true }).some((p) => p.kind === 'kana'), 'どうくつ→洞窟');
  assert.equal(fixMix('炎の呼吸のおく義で、ぼう御を下げる'), '炎の呼吸の奥義で、防御を下げる');
  assert.ok(checkText('なかまが くわわった').some((p) => p.kind === 'kana'));
});
