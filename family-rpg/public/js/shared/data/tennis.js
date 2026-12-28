// 家族ダンジョンの 4つ目「テニス」の 表（球と 動きの 計算 shared/tennis-ball.js・打った 球 tennis-shot.js・サーバー world/tennis.js・画面 client/tennis.js・絵 client/render/tennis-*.js）
//   コート … 横 x は -5〜5、たて y は -11〜11、ネットは y = 0。組 0 は y がマイナスの 側、組 1（と ボス）は プラスの 側。長さの 単位は マス・時間は ミリ秒
export const TENNIS_OPEN = 5; // ★いくつまで 開くか（1〜5。へらす 時は ここだけ）
export const TENNIS_MAPS = ['famdun_tennis', 'famdun_tennis2'], TENNIS_NAME = 'テニス';
export const HALF = 5, DEEP = 11, BOSS_Y = 12;
export const GOAL = 7, LIMIT_MS = 5 * 60000; // 対戦: 先に 7点（6対6 は 次の 1点）・5分を こえたら 今の 点で（同点なら 次の 1点）

// 打つ 時こく（ちょうどよい 時との 差）: just … ちょうどよい・good … ふつう・early/late … 弱い 返し（ここより 早い … 空振り・おそい … 落とす）
export const TIMING = { just: 95, good: 230, early: 400, late: 430 };
export const REACH = 1.1, LUNGE = 0.75, LONG = 1.2; // とどく きょり・もう少しで とどかない 時に 飛びつく 分（弱い 返しに なる）・救いの手の 分
export const fastOf = (G) => COURTS[G.star - 1].vs.fast * (G.on[0].length + G.on[1].length < 3 ? 0.9 : 1); // 対戦の 球の 速さ（1対1は 1人で ぜんぶ 走るので、少し ゆっくり）
export const DIVE_MS = 520; // 飛びついた 後、起き上がるまで 動けない 時間
// ネットの 近くで、はずむ 前に とる: deep … ボレーの できる 前からの きょり・smash … 高い 球なら ここまで・top とどく 高さ・hi これより 高ければ スマッシュ・low これより ひくいと 弱く なる・time 時こくの はば
export const AIR = { deep: 4.4, smash: 6, top: 3.1, hi: 1.6, low: 0.5, time: { just: 95, good: 200, early: 320, late: 190 } };
// 打った 球の 速さ（1秒に 何マス）・着くまでの いちばん 短い 時間 [ふつう, ボレー, スマッシュ]・サーブ [ふつう, ちょうど]
export const SHOT = { good: 20, just: 25, volley: 23, smash: 31, serve: [21, 27], least: [620, 480, 400] };
export const SPEED = 7.2, FAST = 1.3, SLOW = 0.55;

// コート（★）: sub … 対戦の コートの 説明・vs … 対戦（fast 球の 速さ・env しかけ）／ boss … ボスの 名前
//   b … ボス戦 { hp 体力（2人の 時）, dur ボスの 球が 着くまで, run 動く 人から ねらう 所までの 遠さ, wind 打つ 前の 動き, rest 打ち返す までの 間, more 球の 数を 足す, acts [打ち方, 重み]…, env しかけの 順, big 大技の 間 }
export const COURTS = [
  { star: 1, id: 'grass', name: '草原の村のコート', sub: 'くせのない、基本のコート', boss: '岩角のドルガン', vs: { fast: 1, env: [] },
    b: { hp: 205, dur: 1350, run: 3.2, wind: 840, rest: 260, more: 0, acts: [['hit', 5], ['high', 1]], env: [], big: 0 } },
  { star: 2, id: 'shore', name: '夕なぎの浜辺', sub: '潮風のコート。球が少し速い', boss: '鬼甲羅のガザン', vs: { fast: 1.04, env: [] },
    b: { hp: 210, dur: 1280, run: 3.4, wind: 800, rest: 220, more: 0, acts: [['hit', 3], ['curve', 4], ['drop', 2], ['high', 1]], env: [], big: 0 } },
  { star: 3, id: 'ruin', name: '月夜の遺跡', sub: '月明かりの下で、速い打ち合い', boss: '夢幻のネムラ', vs: { fast: 1.08, env: [] },
    b: { hp: 235, dur: 1230, run: 3.5, wind: 760, rest: 260, more: 1, acts: [['hit', 4], ['curve', 2], ['split', 3], ['drop', 1], ['high', 1]], env: [], big: 0 } },
  { star: 4, id: 'ice', name: '白い峰の氷の庭', sub: 'すべる氷と、球が流れる風', boss: '氷牙のグラモス', vs: { fast: 1.08, env: ['ice', 'wind'] },
    b: { hp: 245, dur: 1140, run: 3.7, wind: 730, rest: 240, more: 1, acts: [['hit', 3], ['curve', 3], ['drop', 2], ['high', 1]], env: ['ice', 'wind', 'half'], big: 0 } },
  { star: 5, id: 'sky', name: '雲海の闘技場', sub: 'いちばん速い球。風と氷も出る', boss: '天輪のソルヴァン', vs: { fast: 1.12, env: ['wind', 'ice'] },
    b: { hp: 260, dur: 1060, run: 3.9, wind: 700, rest: 230, more: 1, acts: [['hit', 3], ['curve', 3], ['split', 3], ['drop', 2], ['high', 1]], env: ['wind', 'ice', 'half'], big: 45000 } },
];
// 人数ごと（1〜5人）: 球の 数・ボスの 体力（2人を 1と して）
export const BALLS = [1, 2, 3, 3, 4], HP_N = [0.42, 1, 1.35, 1.5, 1.85];
export const HEARTS = [[8, 14, 19, 19, 23], [8, 15, 19, 21, 25], [9, 22, 28, 28, 35], [7, 17, 21, 21, 23], [9, 25, 33, 31, 38]]; // ★ごと・人数ごと（球の 数が ちがう ので。自動で 遊ぶ 人で はかった 数: test/tennis-play.js）
export const ballsOf = (star, n) => Math.min(5, BALLS[n - 1] + (n > 1 ? COURTS[star - 1].b.more : 0));
export const ENV_MS = 12000, ENV_GAP = 6000, ENV_WARN = 2000, NARROW = 3.5; // しかけ: 出て いる 時間・間・前ぶれ・せまい 時の はば
export const DIZZY_MS = 9000, DIZZY_AT = [0.66, 0.33]; // ボスが 目を 回す 所（体力の わりあい）
export const DMG = { weak: 0.5, good: 1, just: 1.5, open: 1.5, dizzy: 1.4, big: 5 }; // open … ボスの いない 方へ 打った 時の 倍・big … 大技を 返した 時（1人分）

// 看板技の 働き（形 10種類。職業 → 形・色・名前は data/job-signs.js）。ゲージが 満タンの 時に 1回
//   dmg … ボスへの 強さ
export const TENNIS_FORMS = {
  rush: { line: 'いちばん重い球。返した相手は弱い球になる', dmg: 4.5 },
  sweep: { line: 'コートの外へ逃げるように、大きく曲がる球', dmg: 4.5 },
  shot: { line: 'いちばん速い球で、奥をまっすぐつらぬく', dmg: 5 },
  storm: { line: '球が3つに分かれる。本物は1つだけ', dmg: 5 },
  drop: { line: '空高く消えて、急に真上から落ちる球', dmg: 5 },
  combo: { line: 'この後の3回は、いつ打っても強い球になる', dmg: 3 },
  heal: { line: '8秒間、味方の手が遠くまで届く。ボス戦はハートも1つ回復', dmg: 2 },
  guard: { line: '味方が落とした球を、1回だけ光の壁が返す', dmg: 2 },
  stop: { line: '少しの間、相手の動きをおそくする', dmg: 3 },
  cheer: { line: '8秒間、味方の足が速くなる。ゲージもたまる', dmg: 2.5 },
};
export const BUFF_MS = 8000, STOP_MS = 4500;
// ゲージの たまり方（1回 打つ ごと）・休みの 人の 応援（1回 おす ごと。1秒に 4回まで）
export const GAUGE = { just: 0.19, good: 0.13, weak: 0.08, cheer: 0.03, vs: 1.8 }; // vs … 対戦の 時の 倍（打つ 数が 少ない ので）
// 休みの 人が 送れる 声援
export const CHEERS = ['がんばれ！', 'ナイス！', 'いける！', 'ドンマイ！'];
// 足りない 所に 入る コンピューター（強さは 真ん中 くらい）
export const CPU = [
  { name: 'コンピューター', job: 'ballplayer', look: { body: 0, style: 'spiky', hcol: 'brown', tone: 'tan', face: 'brave', color: 4 } },
];
