// 「仲間に するか」の 窓（world/recruit-share.js）を 出して いる だけの 人を、家族の 場面・移動・戦いに 入れる ための 見方
//   何も 読みこまない（物語の 台本からも 使う ので、輪に ならない ように）
const askingRun = (world, s) => {
  const run = s?.busy === 'script' ? world.runs.get(s.runId) : null;
  return run?.meta.ask && run.init === s && !run.aborted ? run : null;
};
// 見る だけ（とじない）: 手が あいて いる か、「仲間に するか」の 窓だけの 人か
export const handsFree = (world, s) => !s.busy || !!askingRun(world, s);
// 家族の 戦い・物語・移動が 始まる: 「仲間に するか」を きいて いる だけの 人は、まどを とじて いっしょに 行ける
//   （魔物は ならびに のこって いるので、あとで また きく）。もどり値 … 手が あいて いるか
//   いっぱいの 人が「はい」の あと（だれと さよならするか・配合の 画面）は とじない
//   家族を 場面・移動・戦いに 入れる 所は、m.busy で はぶかずに これで 見る（はぶくと、窓を 出して いる 人だけ 置いて いかれる）
export function askLetGo(world, s) {
  if (!s?.busy) return true;
  const run = askingRun(world, s);
  if (!run) return false;
  s.befriendOffer = null;
  s.runId = null;
  s.busy = null;
  world.send(s, { t: 'scriptEnd', runId: run.id, cut: true });
  run.abort();
  world.resync(s, { freed: true });
  return true;
}
