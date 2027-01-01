// テニスの ボス戦の 表（world/tennis-boss.js が 進める。ボスへの 球・ボスの 足と 手の 計算は tennis-boss-ball.js）
//   きまり: ボスが 返せなかった 球だけが 効く。とどけば 強く 返す・いっぱいに のばして とどけば 浮いた 球に なる・とどかなければ 当たり
//   ★ごと: hp 体力（ふつうに 決めた 球 何本分か。2人の 時）, dur ボスの 球が 着くまで, run 動く 人から ねらう 所までの 遠さ, drop 重い 球を 落とした 時の ハート
//     side・fore・rear … 横・前・後ろへ 走る 速さ（1秒に 何マス）・back 待つ 所へ もどる 速さ, react 球を 見てから 走りだすまで, rest 打った 後 動けない 時間（big … 大きな 打ち方の 後・weak … のばして 返した 後）, turn 逆を つかれた 時に 止まる 時間
//     reach しっかり 打てる きょり, long のばして とどく 分, shell 強い 球は、のばしても しっかり 返す, home 待つ 所（ネットから）, rush 強く 打った 後に 前へ 出る わりあい, front 前に 出て 待つ 所, net 前に 出た 人の 頭の 上か 横を ぬく わりあい, cover 打った 後に 空いた 方へ 走る 所（走って いる 間は turn）, read 続けた ドロップの 分だけ 前で 待つ
//     hits 打ち方 [名前, 重み]（よゆうの ある 球の 時だけ）・half 体力が 半分から ふえる 分・env しかけ（はじめの 球の 時。体力が 半分からは 出やすい）
//   ボスごとの くせ: 1 横が おそく 前は 速い ／ 2 甲羅で 強い 球を 止める。前が おそい ／ 3 いちばん 速いが、大きく 打った 後に すきが できる ／ 4 すべって 急に 止まれない（逆を つく）／ 5 打つと 前へ 出て くる（頭の 上が あく）
export const FIGHTS = [
  { hp: 11, dur: 1120, run: 3.5, drop: 2, side: 3.1, fore: 8, rear: 2.6, back: 1.5, react: 280, rest: 260, big: 480, weak: 600, turn: 0, reach: 2.2, long: 0.7, shell: 0, home: 8.6, rush: 0, front: 4.4, net: 0.35, cover: 0, read: 1.2, hits: [['high', 2], ['curve', 2], ['big', 1]], half: [['drop', 3]], env: [] },
  { hp: 11, dur: 1100, run: 3.7, drop: 2, side: 5, fore: 3.7, rear: 3.8, back: 2, react: 290, rest: 250, big: 480, weak: 600, turn: 0, reach: 2.1, long: 0.55, shell: 1, home: 9.4, rush: 0, front: 4.4, net: 0.85, cover: 0, read: 1.9, hits: [['curve', 4], ['fast', 2], ['big', 1]], half: [['high', 2]], env: [] },
  { hp: 11.4, dur: 1070, run: 3.8, drop: 2, side: 4.9, fore: 5.6, rear: 4, back: 2.2, react: 260, rest: 200, big: 1200, weak: 560, turn: 0, reach: 2, long: 0.5, shell: 0, home: 8.4, rush: 0, front: 4.4, net: 0.9, cover: 0, read: 1.4, hits: [['split', 6], ['curve', 2], ['fast', 1]], half: [['big', 2], ['drop', 2]], env: [] },
  { hp: 14.5, dur: 960, run: 3.9, drop: 2, side: 4.5, fore: 7.4, rear: 4, back: 2.2, react: 260, rest: 210, big: 420, weak: 560, turn: 650, reach: 2, long: 0.45, shell: 0, home: 8.8, rush: 0, front: 4.4, net: 0.9, cover: 0.3, read: 1.4, hits: [['fast', 3], ['big', 2], ['high', 1]], half: [['drop', 2], ['curve', 2]], env: ['ice', 'wind'] },
  { hp: 14.5, dur: 980, run: 4, drop: 2, side: 4.4, fore: 8, rear: 2.4, back: 5, react: 250, rest: 190, big: 400, weak: 520, turn: 0, reach: 2, long: 0.5, shell: 0, home: 8.6, rush: 0.8, front: 4.2, net: 0.9, cover: 0, read: 1.2, hits: [['fast', 3], ['split', 2], ['curve', 2], ['big', 1]], half: [['drop', 2], ['high', 1]], env: ['wind', 'half', 'ice'] },
];
// 人数ごと（1〜5人）: 球の 数・ボスの 体力（2人を 1と して）・ボスの 足の 速さ・打った 後の すき（球が 2つの 時は 両方 返せる ように）・人を 走らせる 分
export const BALLS = [1, 1, 1, 2, 2], HP_N = [1, 1, 1.15, 2.2, 2.4], LEG_N = [1, 1, 1, 1.3, 1.3], REST_N = [1, 1, 1, 0.5, 0.5], RUN_N = [0.88, 1, 1, 1, 1];
export const HEARTS = [[7, 7, 7, 9, 9], [7, 7, 7, 9, 9], [8, 7, 8, 9, 10], [5, 6, 6, 9, 10], [6, 6, 6, 10, 10]]; // ★ごと・人数ごと（自動で 遊ぶ 人で はかった 数: tools/sim-tennis-boss.mjs）
export const TEMPO = { ball: [0.012, 1.3], boss: [0.045, 3], long: 10, more: 0.07 }; // 打ち合いが 1回 続く ごとに 速く なる 分・いちばん 速い 所（ball こちらの 球・boss ボスの 球。long 回を こえると、ボスの 球は さらに more ずつ）
export const GAP = 560, FEED = 640, HOLD = 430; // 決まってから 次の 球を かまえるまで・その かまえ・大きな 打ち方に いる よゆう
export const ENV = { ms: 9000, gap: 15000, p: 0.4 }; // しかけ: 長さ・間・出る わりあい
export const DIZZY_MS = 4600, DIZZY_AT = 0.5; // ボスが 目を 回す 間・所（体力の わりあい）
export const LAST = { from: 16, to: 26, late: 0.72 }; // 打ち合いが 長い 時（両方の 打った 数）: from から だんだん 遠くへ・早く なり、to で かならず とどかない 所へ（late … 走って 間に合う 時間の 何わりで 着くか）
export const READ = { keep: 14, need: [3, 2, 2], sure: 0.75, side: 2.3, front: 5.6, deep: 9.8 }; // ボスが 読む: おぼえて おく 球の 数・同じ 続き方が 何回 あれば 読むか（前の 1・2・3球を 見て）・その わりあい・読んだ 時に 待つ 所（横・手前の 球・高い 球）
export const LEAD = 150; // ボスが 打つ 少し 前に、つぎの 球を 知らせる（どの 画面でも、ラケットに 当たった 時に かわる）
// 決まった 球の 分: 球の 強さ pow 0〜3 ごと・smash・big 押し返した 重い 球・fire 燃えた 球（ばい）・form 看板技の 表の dmg 1つ ごと・dizzy 目を 回して いる 間（ばい。1人が 4回 当てて、決めた 球 1〜1.5本分）
export const DMG = { q: [1, 1, 1.1, 1.15], smash: 1.15, big: 1.4, fire: 1.1, form: 0.08, dizzy: 0.4 };
export const PUSH = { need: 3, weak: 1, good: 1.6, just: 3 }; // 重い 球: need まで たまると 返る（ふつうに 2回・ちょうど なら 1回）
// ボスへの 球: 速さ（1秒に 何マス）・いちばん 短い 時間・high 高い 球・drop ドロップ（by はずむ 所）・form 看板技の 球が 着くまで
export const TO_BOSS = { good: 18.5, just: 21, volley: 21, smash: 29, serve: 20, least: { smash: 450, volley: 560, ground: 690 }, high: { h: 5.4, bk: 0.92, just: 1100, good: 1180 }, drop: { by: { just: 1.7, good: 2.2, weak: 3.6 }, h: { just: 2.4, good: 2.7, weak: 3.8 }, d: [640, 26] }, form: { rush: 760, sweep: 800, shot: 600, storm: 860, drop: 1500 } };
export const STOP_BOSS = 4500; // 止める 技で、ボスの 足が おそく なる 間
export const SKILL = { heavy: 450, fooled: 450, lost: 0.7, slow: 0.8, fake: 0.6 }; // 看板技: 重い 球を 受けた 後の すき・分かれた 球に まよう 時間（fake … まよう わりあい）・空へ 消えた 球を 見つける 所（時間の わりあい）・おそく なった 時の 足
