// 家族ダンジョンの 案内人・出口の だいほん（story.js で まぜる）。中みは world/family-dungeon.js
//   ここは ほかの 物を 読まない（読みこみの じゅんばんで こまらない ように、あとから 入れる 所だけ 置く）
export const FD_HOOKS = { gate: async () => {}, out: async () => {}, look: () => null }; // look … 見た目装備（world.js の equipLook）
export const FD_GAMES = {}; // ダンジョンごとの 始める・入る・片づけ（world/family-dungeon.js の 頭）
export const FD_SCRIPTS = {
  fd_gate: () => [['call', (run) => FD_HOOKS.gate(run)]],
  fd_out: () => [['call', (run) => FD_HOOKS.out(run)]],
};
