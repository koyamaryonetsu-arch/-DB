// 横から見る 冒険（famact）の 技・ゲージ・防御の 数（形・色・名前は どの ゲームでも 同じ 表 data/job-signs.js）。画面と サーバーで 同じ 物を 使う
// ゲージ（目安: 1回の 冒険で 1人 3〜5回）。満タンの 時だけ 使えて、使うと 0
//   hit 当てた・block 受けとめた・parry はじき返した・help 助けた・sec 1秒ごと・cheer 応援を もらった
export const GAUGE = { max: 100, hit: 2, block: 4, parry: 15, help: 12, sec: 0.7, cheer: 15 };

// 防御: just … かまえてから この 間に 受けると はじき返す ／ hold・block … たての 力の へり（1秒・1回）／ back … もどる 力（1秒・はなして rest ミリ秒 たってから）
//   break … 力が なくなると 目を 回す 時間 ／ again … はなしてから もう 一度 はじき返せる まで（連打では はじき返せない）
export const GUARD = { just: 170, hold: 0.34, block: 0.3, back: 0.5, rest: 450, break: 1100, again: 420, slow: 0.42 };
export const PARRY = { foe: 8, boss: 26 }; // はじき返した 時の 力

// 技の 動き（ミリ秒・マス）: ms 絵の 長さ ／ foe・boss 1発の 力 ／ n 何発 まで
export const RUSH = { wind: 200, go: 560, v: 17, ms: 1020, foe: 30, boss: 84, n: 1 };
export const SWEEP = { wind: 170, go: 260, r: 4.3, ms: 700, foe: 30, boss: 90, n: 1 };
export const SHOT = { wind: 330, v: 13.5, go: 900, r: 0.95, ms: 1330, foe: 30, boss: 90, n: 1 };
export const BEAM = { wind: 330, go: 750, len: 15, ms: 1250, foe: 30, boss: 18, n: 5, gap: 140 };
export const STORM = { wind: 420, go: 620, r: 11, ms: 1350, foe: 26, boss: 25, n: 3, gap: 200 };
export const DROP = { wind: 300, gap: 95, fly: 330, n: 7, r: 1.35, ms: 1720, foe: 30, boss: 13 };
export const COMBO = { wind: 160, gap: 95, r: 3.1, ms: 1050, foe: 12, boss: 16, n: 6 };
export const HEAL = { wind: 220, wave: 650, fly: 520, ms: 1450 };
export const WALL = { wind: 160, last: 6000, ms: 1100 }; // 家族 全員が、この間 当たらない
export const STOP = { wind: 260, r: 11, last: 4000, boss: 2600, ms: 1150, foe: 6, hit: 40, n: 1 };
export const CHEER = { wind: 260, last: 8000, up: 1.5, ms: 1150 }; // 家族 全員の 攻撃
export const MOVES = { rush: RUSH, sweep: SWEEP, shot: SHOT, storm: STORM, drop: DROP, combo: COMBO, heal: HEAL, guard: WALL, stop: STOP, cheer: CHEER };
// 「まっすぐ 飛ぶ」のうち、光線は 出つづける
export const moveOf = (K) => (K.form === 'shot' && K.skin === 'beam' ? BEAM : MOVES[K.form] || SWEEP);
// サーバー: 1回の 技で、1つの 相手に 入る 力の 上（数えまちがい・古い 知らせで ふえない）
export const powerOf = (K, boss) => { const M = moveOf(K); return boss ? (K.form === 'stop' ? M.hit : M.boss || 0) : M.foe || 0; };
export const HEAL_AT = HEAL.wind + HEAL.fly; // 使ってから 助かる まで
