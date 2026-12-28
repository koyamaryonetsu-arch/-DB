// 家族ダンジョンの 案内人・出口の だいほん（story.js で まぜる）。中みは world/family-dungeon.js
//   ここは ほかの 物を 読まない（読みこみの じゅんばんで こまらない ように、あとから 入れる 所だけ 置く）
export const FD_HOOKS = { door: async () => {}, bell: async () => {}, out: async () => {}, guide: async () => {}, look: () => null }; // look … 見た目装備（world.js の equipLook）
export const FD_GAMES = {}; // ダンジョンごとの 始める・入る・片づけ（world/family-dungeon.js の 頭）
export const FD_SCRIPTS = {
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`fd_door${i}`, () => [['call', (run) => FD_HOOKS.door(run, i)]]])), // 広間の 扉
  fd_bell: () => [['call', (run) => FD_HOOKS.bell(run)]], // 家族を 呼ぶ 鐘
  fd_guide: () => [['say', '案内人のポルカ', 'わいわいの門へ、ようこそ！\n扉の前で、行く所を選んでね。'], ['say', '案内人のポルカ', 'そこの鐘を鳴らすと、\n家族をここへ呼べるよ。'], ['call', (run) => FD_HOOKS.guide(run)]],
  fd_maru: () => [['say', 'チョロマル', 'ここまで、おいで！\nぼくを、つかまえられるかな？'], ['say', 'チョロマル', '森でぼくに勝つと、\nここの友達が増えるよ。']],
  fd_out: () => [['call', (run) => FD_HOOKS.out(run)]],
};
