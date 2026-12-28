// 横から見る 冒険（famact）の 技・ゲージ・防御の 数（形・色・名前は どの ゲームでも 同じ 表 data/job-signs.js）。画面と サーバーで 同じ 物を 使う
// ゲージ。満タンの 時だけ 使えて、使うと 0
//   hit 当てた・block 受けとめた・parry はじき返した・help 助けた・sec 1秒ごと・cheer 応援を もらった ／ boss … ボス戦では さらに 何倍
export const GAUGE = { max: 100, hit: 4, block: 8, parry: 28, help: 22, sec: 1.4, cheer: 25, boss: 1.35 };

// 絆技（ボス戦だけ）: 家族 みんなで 1つの 絆ゲージ。満タンの 時に だれか 1人が 押す → join ミリ秒 の 間に、ほかの 人も 押すと 参加 → 合わせた 1つの 大きな 技
//   たまり方: hit … ボスの 体力を 全部 けずる 間に たまる 量（わりあいなので、★や 人数で かわらない）・block・parry・help・skill（技を 使った）は 1回ごと（人数で わる）
//   go からの 時間: cut カットイン → fly みんなの 技が 集まる → （当たる）→ after。この 間と 押してから ずっと、家族は 当たらない・ボスは 止まる。daze … 終わった 後も、ボスは 少し 目を 回して いる。heal … 当たると、みんなの ハートが もどる わりあい（光の玉の 人も 起きる）
export const BOND = { max: 100, hit: 210, block: 3, parry: 9, help: 12, skill: 8, join: 3000, cut: 1750, fly: 950, after: 900, daze: 1500, heal: 0.34 };
export const BOND_NAMES = ['絆の一撃', '絆の二連撃', '絆の三連撃', '絆の大連携', '家族の絆・全開'];
// 力（ボスの 体力の わりあい）: signs … 参加した 人の 技の 表（jobSign）・n … いま いっしょに いる 人数。1人だけ 0.15 〜 全員 0.3
//   （上級職などの「段」で 強く する 時は、ここと 下の powerOf で signs・K の job から 足す）
export const bondPower = (signs, n) => (n < 2 ? 0.22 : 0.15 + (0.15 * (Math.min(n, signs.length) - 1)) / (n - 1));

// 防御: just … かまえてから この 間に 受けると はじき返す ／ hold・block … たての 力の へり（1秒・1回）／ back … もどる 力（1秒・はなして rest ミリ秒 たってから）
//   break … 力が なくなると 目を 回す 時間 ／ again … はなしてから もう 一度 はじき返せる まで（連打では はじき返せない）
export const GUARD = { just: 170, hold: 0.34, block: 0.3, back: 0.5, rest: 450, break: 1100, again: 420, slow: 0.42 };
export const PARRY = { foe: 8, boss: 26 }; // はじき返した 時の 力

// 技の 動き（ミリ秒・マス）: ms 絵の 長さ ／ foe・boss 1発の 力 ／ n 何発 まで
export const RUSH = { wind: 200, go: 560, v: 17, ms: 1020, foe: 30, boss: 98, n: 1 };
export const SWEEP = { wind: 170, go: 260, r: 4.3, ms: 700, foe: 30, boss: 90, n: 1 };
export const SHOT = { wind: 330, v: 13.5, go: 900, r: 0.95, ms: 1330, foe: 30, boss: 90, n: 1 };
export const BEAM = { wind: 330, go: 750, len: 15, ms: 1250, foe: 30, boss: 18, n: 5, gap: 140 };
export const STORM = { wind: 420, go: 620, r: 11, ms: 1350, foe: 30, boss: 30, n: 3, gap: 200 };
export const DROP = { wind: 300, gap: 95, fly: 330, n: 7, r: 1.35, ms: 1720, foe: 30, boss: 14, w: 7.4, bw: 5 }; // w・bw … 落ちる 所の はば（敵が いない 時・ボスの 上）
export const COMBO = { wind: 160, gap: 95, r: 3.1, ms: 1050, foe: 12, boss: 16, n: 6 };
export const HEAL = { wind: 220, wave: 650, fly: 520, ms: 1450, safe: 2000 }; // safe … 上級職からは、回復した 後 みんなが 守られる 間
export const WALL = { wind: 160, last: 6000, ms: 1100 }; // 家族 全員が、この間 当たらない
export const STOP = { wind: 260, r: 11, last: 4000, boss: 2600, ms: 1150, foe: 6, hit: 40, n: 1 };
export const CHEER = { wind: 260, last: 8000, up: 1.5, ms: 1150 }; export const cheerUp = (pow = 1) => Math.round((1 + (CHEER.up - 1) * pow) * 1000) / 1000; // pow … 段の 効き目（強く なる 分が ふえる）。 家族 全員の 攻撃
export const MOVES = { rush: RUSH, sweep: SWEEP, shot: SHOT, storm: STORM, drop: DROP, combo: COMBO, heal: HEAL, guard: WALL, stop: STOP, cheer: CHEER };
// 「まっすぐ 飛ぶ」のうち、光線は 出つづける
export const moveOf = (K) => (K.form === 'shot' && K.skin === 'beam' ? BEAM : MOVES[K.form] || SWEEP);
// サーバー: 1回の 技で、1つの 相手に 入る 力の 上（数えまちがい・古い 知らせで ふえない）
//   up … 段の 効き目（data/job-tier.js の tierFx(job).pow）
export const powerOf = (K, boss, up = 1) => { const M = moveOf(K); return Math.round((boss ? (K.form === 'stop' ? M.hit : M.boss || 0) : M.foe || 0) * up); };
export const HEART = { r: 9, late: 4500, gap: 25000 }; // 伝説・幻の 技: この きょりの 家族（自分も）の ハートが 1つ もどる（同じ 人は gap ミリ秒に 1つまで。何人も 使うと たおれなく なるため）。回復の 技は もう 満タンなので、late ミリ秒 後に 全員へ もう 1つ
export const HEAL_AT = HEAL.wind + HEAL.fly; // 使ってから 助かる まで
