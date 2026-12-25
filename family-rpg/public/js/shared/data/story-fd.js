// 家族ダンジョンの 案内人・出口の だいほん（story.js で まぜる）。中みは world/family-dungeon.js
export const FD_HOOKS = { gate: async () => {}, out: async () => {} };
export const FD_SCRIPTS = {
  fd_gate: () => [['call', (run) => FD_HOOKS.gate(run)]],
  fd_out: () => [['call', (run) => FD_HOOKS.out(run)]],
};
