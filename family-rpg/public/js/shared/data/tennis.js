// 家族ダンジョンの 4つ目「テニス」の 表（球と 動きの 計算 shared/tennis-ball.js・打った 球 tennis-shot.js・サーバー world/tennis.js・ボス戦は data/tennis-boss.js・画面 client/tennis.js・絵 client/render/tennis-*.js）
//   コート … 横 x は -5〜5、たて y は -11〜11、ネットは y = 0。組 0 は y がマイナスの 側、組 1（と ボス）は プラスの 側。長さの 単位は マス・時間は ミリ秒
export const TENNIS_OPEN = 5; // ★いくつまで 開くか（1〜5。へらす 時は ここだけ）
export const TENNIS_MAPS = ['famdun_tennis', 'famdun_tennis2'], TENNIS_NAME = 'テニス';
export const HALF = 5, DEEP = 11;
export const GOAL = 7, LIMIT_MS = 5 * 60000; // 対戦: 先に 7点（6対6 は 次の 1点）・5分を こえたら 今の 点で（同点なら 次の 1点）

// 打つ 時こく（ちょうどよい 時との 差）: just … ちょうどよい・ahead … 先に おして ふつうの 球に なる 分・good … おそくても ふつう・early/late … 弱い 返し（ここより 早い … 空振り・おそい … 落とす）
//   先に おした 時は 引いて 待ち、球が いちばん 近くに 来た 時に ふる（強さは おした 時こくで きまる）
export const TIMING = { just: 95, ahead: 350, good: 260, early: 480, late: 430 };
export const MASH = { ms: 2600, n: 2, reach: [0.85, 0.55] }; // 連打: この 間に、空振りや 同じ球への おし直しが n 回 あると、つぎの 1球は 弱い 球に（1回だけの おし直しは かまわない）。ふり回して いて、うでも のびない（とどく きょり reach [n 回, もっと]・飛びつけない）
export const PULL = 0.85, ARM = 0.55; // ふった 時に 球へ 体が 吸いつく いちばん 長い きょり・これより 近ければ 吸いつかない
export const REACH = 1.7, LUNGE = 0.75, LONG = 1.2, REACH_CPU = 1.2; // とどく きょり・もう少しで とどかない 時に 飛びつく 分（弱い 返しに なる）・救いの手の 分・コンピューターの とどく きょり
// ドロップショット（kind 'soft'）: ネットの すぐ向こうへ ふわりと 落ちる。by … はずむ 所（ネットからの きょり。just・good・weak）・h 山の 高さ・bk・bp はずむ までの 時間と 道の わりあい・late 2回目に 落ちるまで・d 時間 [もと, 1マスごと, いちばん 短い]・deep … 相手が これより 後ろなら よく 効く・dash … 走りだす 助け（DASH より 少し）・again … 続けて 使うと 1回ごとに [遠く, 高く, 長く（倍）] なる（3回分まで）
export const SOFT = { by: { just: 2, good: 2.5, weak: 3.6 }, h: { just: 2.5, good: 2.8, weak: 3.9 }, bk: 0.8, bp: 0.93, late: 180, d: [540, 26, 850], deep: 6.5, dash: 1.05, again: [0.35, 0.5, 0.08] };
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
//   line … 説明（対戦）・boss … ボス戦の 説明・dmg … ボスへの 強さ
export const TENNIS_FORMS = {
  rush: { line: '速くて重い球。返した相手は後ろへ押され、球が浮く', boss: 'いちばん重い球。やっと届いたボスは、しばらく動けない', dmg: 4.5 },
  sweep: { line: 'はずんだ後に急に曲がり、コートの外へ逃げる球', boss: 'コートの外へ大きく曲がり、ボスを端まで走らせる球', dmg: 4.5 },
  shot: { line: 'だれの球よりも速い。低く、奥までまっすぐ届く', boss: 'いちばん速い球。ボスのいない方の奥へ、まっすぐ届く', dmg: 5 },
  storm: { line: '速い球が3つに分かれる。本物は途中まで分からない', boss: '球が3つに分かれる。ボスが迷うと、走り出すのがおくれる', dmg: 5 },
  drop: { line: '空へ消えて真上から落ち、相手の頭の上まではね上がる', boss: '空へ消えて手前に落ちる。ボスは気づくのがおそい', dmg: 5 },
  combo: { line: 'この後の3回は、いつ打っても強く、速い球になる', boss: 'この後の3回は、いつ打っても強い球になる', dmg: 3 },
  heal: { line: '8秒間、遠くまで届き、弱い返しなし。ボス戦はハートも回復', boss: '8秒間、遠くまで届く。ハートも1つ回復（2回まで）', dmg: 2 },
  guard: { line: '3秒間の壁。落とした球を1回だけ、空いた所へ強く返す', boss: '味方が落とした球を、1回だけ光の壁が返す', dmg: 2 },
  stop: { line: '5秒間、相手の足は半分近くまでおそく、打つ球もおそくなる', boss: '少しの間、ボスの足も気づくのもおそくなる', dmg: 3 },
  cheer: { line: '8秒間、味方の足も球も速くなる。ゲージもたまる', boss: '8秒間、味方の足が速くなる。ゲージもたまる', dmg: 2.5 },
};
export const BUFF_MS = 8000, STOP_MS = 5000, WALL_MS = 3000; // 壁が 立って いる 時間（対戦。ボス戦は 使うまで）
export const SHOW = { fakes: 0.42, storm: 0.2, drop: 0.47 }; // 落ちる 印が 出るまで（飛ぶ 時間の わりあい）: ボスの 分身・技の 分身・空から 落ちる 技。ほかの 球は すぐ
// 対戦の 技の 球（ボス戦は tennis-shot.js の 中の 決まった 数）: v … 速さ（1秒に 何マス。SHOT と 同じ。長い 打ち合いや コートの 速さも かかる）・least … いちばん 短い 時間（長い 打ち合いでは もう 少し 短く。曲がる 球は このまま）・y … 落ちる 奥行き・h 山の 高さ
//   curve・bow … 曲がる 分と、曲がりが 後に よる わりあい・heavy … 重い（返すと 押し下げられて、短く 浮く）・hop … はずむと 頭の 上を こえて、印の 所で 落ちて くる（山の 高さ）・wave … 分身の はなれ方・own … 効き目の 技の 球
export const SKILL = {
  shot: { v: 41, least: 420, y: 10.5, h: 0.6 }, rush: { v: 30.5, least: 500, y: 9.4, h: 0.65, heavy: 1 }, sweep: { v: 27, least: 520, y: 7.6, x: 4.1, h: 0.75, curve: 2.7, bow: 1.6 },
  storm: { v: 26.5, least: 600, y: 9, x: 2.8, h: 0.75, wave: [4.8, 2.4] }, drop: { d: 1460, least: 900, y: 10.7, h: 9, hop: 2.4, bk: 0.66, bp: 0.84, late: 170 }, own: { v: 28, least: 560, y: 9.5, h: 0.75 },
};
export const QUICK = { combo: 1.26, cheer: 1.28, wall: 1.08, stop: 0.86 }; // 対戦で 球が 速く なる 倍: 連打の 3回・応援の 間・光の壁の 返し・足止め された 人（おそく なる）
export const PUSH_MS = 280, PUSH_BY = 1.8; // 重い 球を 返した 人が 押し下げられる 時間と きょり
// ゲージの たまり方（1回 打つ ごと）
export const FIRE_AT = { vs: 8, boss: 10 }; // この 回数 続くと 球が 燃える（対戦 … 打ち合い・ボス戦 … 落とさず 返した 数）
export const GOLD = { vs: 0.1, boss: 0.08, gauge: 0.4, all: 0.25, gap: 30000 }; // 金の 球: 出る わりあい・取った 人の ゲージ・全員の ゲージ（ボス戦で ハートが 満タンの 時）・ボス戦の 間
export const BEHIND = 1.3; // 対戦で 2点より 多く 負けて いる 組の ゲージの たまり方
export const KMH = 6; // 球の 速さ 1秒に 1マス → 画面の 時速
export const GAUGE = { just: 0.19, good: 0.13, weak: 0.08, vs: 1.8 }; // vs … 対戦の 時の 倍（打つ 数が 少ない ので）
// 足りない 所に 入る コンピューター（強さは えらぶ 人が 4段から。動きの 数は world/tennis-cpu.js の LV）
export const CPU_LV = ['よわい', 'ふつう', 'つよい', '最強'], CPU_MID = 1;
export const lvOf = (v) => (Number.isInteger(v) && CPU_LV[v] ? v : CPU_MID); // 知らない 値（前の 版の 画面や サーバー）は ふつう
export const CPU = [
  { name: 'コンピューター', job: 'ballplayer', look: { body: 0, style: 'spiky', hcol: 'brown', tone: 'tan', face: 'brave', color: 4 } },
];
