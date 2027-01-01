// テニスの 対戦: 技を 使った 側の 得点（短い 測り。長い 測りは tools/sim-tennis.mjs の forms）
import test from 'node:test';
import assert from 'node:assert/strict';
import { TENNIS_FORMS } from '../public/js/shared/data/tennis.js';
import { watchForm, jobOf } from '../tools/sim-tennis.mjs';

const share = async (f, job, N) => { const sum = { uses: 0, win: 0, lose: 0, all: [0, 0] }; for (let s = 1; s <= N; s++) await watchForm(f, job, { seed: s, sum }); return [sum.all[0] / (sum.all[0] + sum.all[1]), sum.uses]; };
test('どの 形の 技も、使った 点を 半分より はっきり 多く とる。かならず 決まる 技は ない（長い 測りでは 6わり〜7わり半）', async () => {
  const l = []; for (const f of Object.keys(TENNIS_FORMS)) { const [k, n] = await share(f, jobOf(f), 12); l.push(k); assert.ok(n > 35 && k > 0.52 && k < 0.86, `${f} ${k.toFixed(2)} (${n})`); } const all = l.reduce((a, b) => a + b) / l.length; assert.ok(all > 0.6 && all < 0.75, `${all}`);
});
