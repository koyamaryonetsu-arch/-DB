// 家族ダンジョンの 4つ目「テニス」の 表（球と 動きの 計算 shared/tennis-ball.js・打った 球 tennis-shot.js・サーバー world/tennis.js・ボス戦は data/tennis-boss.js・画面 client/tennis.js・絵 client/render/tennis-*.js）
//   コート … 横 x は -5〜5、たて y は -11〜11、ネットは y = 0。組 0 は y がマイナスの 側、組 1（と ボス）は プラスの 側。長さの 単位は マス・時間は ミリ秒
export const TENNIS_OPEN = 5; // ★いくつまで 開くか（1〜5。へらす 時は ここだけ）
export const TENNIS_MAPS = ['famdun_tennis', 'famdun_tennis2'], TENNIS_NAME = 'テニス';
export const HALF = 5, DEEP = 11, BOSS_Y = 12;
export const GOAL = 7, LIMIT_MS = 5 * 60000; // 対戦: 先に 7点（6対6 は 次の 1点）・5分を こえたら 今の 点で（同点なら 次の 1点）

// 打つ 時こく（ちょうどよい 時との 差）: just … ちょうどよい・ahead … 先に おして ふつうの 球に なる 分・good … おそくても ふつう・early/late … 弱い 返し（ここより 早い … 空振り・おそい … 落とす）
//   先に おした 時は 引いて 待ち、球が いちばん 近くに 来た 時に ふる（強さは おした 時こくで きまる）
export const TIMING = { just: 95, ahead: 350, good: 260, early: 480, late: 430 };
export const MASH = { ms: 2000, n: 2, reach: [0.85, 0.55] }; // 連打: この 間に、空振りや 同じ球への おし直しが n 回 あると、つぎの 1球は 弱い 球に（1回だけの おし直しは かまわない）。ふり回して いて、うでも のびない（とどく きょり reach [n 回, もっと]・飛びつけない）
export const PULL = 0.85, ARM = 0.55; // ふった 時に 球へ 体が 吸いつく いちばん 長い きょり・これより 近ければ 吸いつかない
export const REACH = 1.7, LUNGE = 0.75, LONG = 1.2, REACH_CPU = 1.2; // とどく きょり・もう少しで とどかない 時に 飛びつく 分（弱い 返しに なる）・救いの手の 分・コンピューターの とどく きょり
// ドロップショット（kind 'soft'）: ネットの すぐ向こうへ ふわりと 落ちる。by … はずむ 所（ネットからの きょり。just・good・weak）・h 山の 高さ・bk・bp はずむ までの 時間と 道の わりあい・late 2回目に 落ちるまで・d 時間 [もと, 1マスごと]・deep … 相手が これより 後ろなら よく 効く
export const SOFT = { by: { just: 1.5, good: 2, weak: 3.4 }, h: { just: 2.3, good: 2.6, weak: 3.8 }, bk: 0.8, bp: 0.93, late: 170, d: [500, 28], deep: 6.5 };
export const fastOf = (G) => COURTS[G.star - 1].vs.fast; // 対戦の 球の 速さ
export const DIVE_MS = 520; // 飛びついた 後、起き上がるまで 動けない 時間
// ネットの 近くで、はずむ 前に とる: deep … ボレーの できる 前からの きょり・smash … 高い 球なら ここまで・top とどく 高さ・hi これより 高ければ スマッシュ・low これより ひくいと 弱く なる・time 時こくの はば
export const AIR = { deep: 4.4, smash: 6, top: 3.1, hi: 1.6, low: 0.5, mid: 8, time: { just: 95, ahead: 300, good: 220, early: 420, late: 210 } }; // mid … ここまで 下がって いても、はずむ 前の ひくい 球に 手が とどく（強さは「ふつう」まで）
// 打った 球の 速さ（1秒に 何マス）・着くまでの いちばん 短い 時間 [ふつう, ボレー, スマッシュ]・サーブ [ふつう, ちょうど]
export const SHOT = { good: 20, just: 25, volley: 23, smash: 31, serve: [21, 27], least: [690, 600, 440] };
export const SPEED = 8.2, FAST = 1.3, SLOW = 0.55, DASH = 1.35; // DASH … 遠い 球へ まっすぐ 走って いる 間（shared/tennis-ball.js の dashOf）

// コート（★）: sub … 対戦の コートの 説明・vs … 対戦（fast 球の 速さ・env しかけ）／ boss … ボスの 名前（強さは data/tennis-boss.js）
export const COURTS = [
  { star: 1, id: 'grass', name: '草原の村のコート', sub: 'くせのない、基本のコート', boss: '岩角のドルガン', vs: { fast: 1, env: [] } },
  { star: 2, id: 'shore', name: '夕なぎの浜辺', sub: '潮風のコート。球が少し速い', boss: '鬼甲羅のガザン', vs: { fast: 1.04, env: [] } },
  { star: 3, id: 'ruin', name: '月夜の遺跡', sub: '月明かりの下で、速い打ち合い', boss: '夢幻のネムラ', vs: { fast: 1.08, env: [] } },
  { star: 4, id: 'ice', name: '白い峰の氷の庭', sub: 'すべる氷と、球が流れる風', boss: '氷牙のグラモス', vs: { fast: 1.08, env: ['ice', 'wind'] } },
  { star: 5, id: 'sky', name: '雲海の闘技場', sub: 'いちばん速い球。風と氷も出る', boss: '天輪のソルヴァン', vs: { fast: 1.12, env: ['wind', 'ice'] } },
];
export const ENV_MS = 12000, ENV_GAP = 6000, ENV_WARN = 2000, NARROW = 3.5; // しかけ: 出て いる 時間・間・前ぶれ・せまい 時の はば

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
export const FIRE_AT = { vs: 8, boss: 10 }; // この 回数 続くと 球が 燃える（対戦 … 打ち合い・ボス戦 … 落とさず 返した 数）
export const GOLD = { vs: 0.1, boss: 0.08, gauge: 0.4, all: 0.25, gap: 14000 }; // 金の 球: 出る わりあい・取った 人の ゲージ・全員の ゲージ（ボス戦で ハートが 満タンの 時）・ボス戦の 間
export const BEHIND = 1.3; // 対戦で 2点より 多く 負けて いる 組の ゲージの たまり方
export const KMH = 6; // 球の 速さ 1秒に 1マス → 画面の 時速
export const GAUGE = { just: 0.19, good: 0.13, weak: 0.08, cheer: 0.03, vs: 1.8 }; // vs … 対戦の 時の 倍（打つ 数が 少ない ので）
// 休みの 人が 送れる 声援
export const CHEERS = ['がんばれ！', 'ナイス！', 'いける！', 'ドンマイ！'];
// 足りない 所に 入る コンピューター（強さは 真ん中 くらい）
export const CPU = [
  { name: 'コンピューター', job: 'ballplayer', look: { body: 0, style: 'spiky', hcol: 'brown', tone: 'tan', face: 'brave', color: 4 } },
];
