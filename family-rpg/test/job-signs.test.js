// 職業の 看板技の 表（家族ダンジョンの ミニゲームで 使う）: 全部の 職業に ちょうど 1つ・名前は 本当の 技の 名前
import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOB_SIGNS, FORMS, HUES, jobSign, signOf } from '../public/js/shared/data/job-signs.js';

test('全部の 職業に 看板技の 形・色・名前が ある', () => {
  assert.deepEqual(Object.keys(JOB_SIGNS).sort(), Object.keys(JOBS).sort());
  for (const id of Object.keys(JOBS)) {
    const q = jobSign(id);
    assert.ok(FORMS[q.form] && HUES[q.hue] && q.skin, id);
    assert.equal(JOBS[id].learn.filter((l) => l[0] === 10).length, 1, id);
    assert.equal(q.name, ABILITIES[signOf(id)].name, id);
  }
  assert.equal(jobSign('これからの職業').form, 'sweep', '表に ない 職業でも 止まらない');
});
test('同じ 職業を 2回 書いて いない', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync(new URL('../public/js/shared/data/job-signs.js', import.meta.url), 'utf8'), l = [...t.matchAll(/'[a-z]+\.[a-z]+': '([^']+)'/g)].flatMap((m) => m[1].split(' '));
  assert.equal(new Set(l).size, l.length); assert.equal(l.length, Object.keys(JOBS).length);
});
