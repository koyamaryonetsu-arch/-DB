// 第6部: フウラと 飛ぶ（台本の 一行 ['fuuraFly', { id: 'c18a' }]。サーバーの 側）。中みは 飛ぶ 係が 作る（docs/plan-part6.md の「飛ぶ」）
//   約束: 終わるまで 待つ・失敗で 止まらない。true … 飛び終えた（台本は つづきへ）/ false … 台本が 止まった（run.abort を よんでから 返す）
//   今は 仮: すぐ 終わる
export async function fuuraFly(run, o) { // eslint-disable-line no-unused-vars
  const r = await run.flush(); // ここまでの 場面を 見せ終わってから
  if (r.aborted) { run.abort(); return false; }
  return true;
}
