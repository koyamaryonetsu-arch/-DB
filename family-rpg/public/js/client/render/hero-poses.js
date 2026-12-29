// 横から見る 冒険（render/famact-swing.js）の 攻撃の 構え。1つの 構え = 主人公の 絵 1まい（hero-motion.js の act 'atk'）
//   hand … 武器の 手（かたから [前へ, 下へ]。単位は 絵の マス。うでの 長さは 7 くらい）／ ang … 武器の むき（ど。0 前・-90 上・90 下・180 後ろ）
//   lean … 前へ たおす ／ dip … 腰を おとす ／ feet … [ふみ出す 足, 後ろの 足] の [前へ, 上へ, かたむき]
//   off … もう 片方の 手（[前へ, 下へ] か、武器の 柄に そえる 'grip'）／ twist・flow … 体の ひねりと、髪・マントの なびき
//   dir … 'up' せなか・'down' 正面（回転切りの 間の 2まい。手の 数の 意味は hero-motion.js の SW.back・SW.front と おなじ）
const WIDE = [[3.4, 0], [-3.8, 0, 0.35]], LUNGE = [[5.4, 0], [-5.0, 0, 0.7]], CROUCH = [[4.4, 0], [-3.6, 0, 0.9]], TIP = [[1.8, 0, 0.3], [-2.4, 0, 0.8]], AIR = [[3.6, 3.4, -0.2], [-2.6, 4.6, 0.9]], TUCK = [[2.4, 4.6, 0.2], [-1.2, 5.6, 0.9]];
const P = {
  stand: { hand: [3.7, 5.9], ang: -52 },
  // ── ふり下ろす・切り上げる ──
  high: { hand: [-3.4, -5.6], ang: -142, lean: -1.4, dip: 0.2, feet: WIDE, off: [3.8, 1.6], twist: -1, flow: -0.6 }, // 肩ごしに ふりかぶる
  down: { hand: [6.6, 2.2], ang: 30, lean: 2.1, dip: 1.3, feet: LUNGE, off: [-3.6, 2.6], twist: 1, flow: 1.6 }, // ふり下ろした
  low: { hand: [3.4, 6.6], ang: 72, lean: 1.8, dip: 1.6, feet: LUNGE, off: [-3.2, 3.4], twist: 0.6, flow: 0.8 }, // ふり切った 先（下）
  under: { hand: [-3.0, 6.0], ang: 152, lean: 0.8, dip: 2.2, feet: CROUCH, off: [3.4, 3.4], twist: -1, flow: -0.4 }, // 下に 引いた
  rise: { hand: [5.6, -4.2], ang: -48, lean: 0.2, dip: -0.4, feet: TIP, off: [-3.0, 4.4], twist: 1, flow: -1.4 }, // 切り上げた
  peak: { hand: [1.6, -7.4], ang: -102, lean: -0.8, dip: -0.6, feet: TIP, off: [-2.6, 4.8], twist: 0.6, flow: -1 }, // 上へ ふり切った
  // ── 横へ ──
  back: { hand: [-5.4, 1.4], ang: 174, lean: -0.8, dip: 1.0, feet: WIDE, off: [4.4, 1.6], twist: -1, flow: -0.8 }, // 後ろへ ひねる
  side: { hand: [7.2, 0.8], ang: 2, lean: 1.5, dip: 1.2, feet: LUNGE, off: [-4.0, 1.4], twist: 1, flow: 1.6 }, // まよこに ふりぬく
  past: { hand: [4.2, -0.8], ang: -28, lean: 0.8, dip: 0.6, feet: WIDE, off: [-3.0, 2.8], twist: 0.7, flow: 0.7 },
  // ── 回る ──
  turnA: { dir: 'up', hand: [7.4, 23.4], ang: -6, lean: 0, dip: 0.9, step: 1, flow: 1.6 },
  turnB: { dir: 'down', hand: [5.8, 1.6], ang: 176, lean: 0, dip: 0.9, step: 1, flow: -1.6 },
  // ── とぶ ──
  leap: { hand: [-1.8, -7.0], ang: -128, lean: 0.6, dip: -0.4, feet: AIR, off: 'grip', twist: -1, flow: 1.4 }, // とび上がって 頭の 上に
  slam: { hand: [6.4, 4.6], ang: 40, lean: 2.6, dip: 2.8, feet: [[5.6, 0], [-4.8, 0, 1.0]], off: 'grip', twist: 1, flow: -1.8 }, // たたきつける
  // ── 両手の 重い 武器 ──
  high2: { hand: [-2.6, -5.8], ang: -148, lean: -1.6, dip: 0.6, feet: WIDE, off: 'grip', twist: -1, flow: -0.5 },
  down2: { hand: [6.0, 3.8], ang: 34, lean: 2.4, dip: 2.0, feet: LUNGE, off: 'grip', twist: 1, flow: 1.6 },
  back2: { hand: [-4.2, 2.2], ang: 168, lean: -1.0, dip: 1.4, feet: WIDE, off: 'grip', twist: -1, flow: -0.8 },
  side2: { hand: [6.6, 1.8], ang: 0, lean: 1.6, dip: 1.6, feet: LUNGE, off: 'grip', twist: 1, flow: 1.6 },
  under2: { hand: [-2.2, 6.2], ang: 146, lean: 1.0, dip: 2.6, feet: CROUCH, off: 'grip', twist: -1, flow: -0.4 },
  rise2: { hand: [4.6, -5.0], ang: -58, lean: -0.2, dip: -0.4, feet: TIP, off: 'grip', twist: 1, flow: -1.4 },
  // ── バット ──
  ready: { hand: [-3.0, -0.6], ang: -112, lean: -1.2, dip: 1.0, feet: [[2.6, 2.6, -0.2], [-3.2, 0]], off: 'grip', twist: -1, flow: -0.4 }, // 足を 上げて 待つ
  meet: { hand: [6.4, 1.4], ang: 4, lean: 1.0, dip: 1.2, feet: LUNGE, off: 'grip', twist: 1, flow: 1.4 }, // 当てる
  wrap: { hand: [-2.0, -4.8], ang: -196, lean: 0.4, dip: 0.6, feet: LUNGE, off: 'grip', twist: 1, flow: 1 }, // ふりぬいて 肩に まきつく
  // ── 槍 ──
  pull: { hand: [-3.6, 3.0], ang: 0, lean: -0.6, dip: 1.2, feet: WIDE, off: [3.6, 3.0], twist: -1, flow: -0.6 }, // 引いて ねらう
  thrust: { hand: [6.8, 0.6], ang: 0, lean: 2.0, dip: 1.4, feet: LUNGE, off: [-3.8, 1.2], twist: 1, flow: 1.6 },
  pullLow: { hand: [-3.0, 4.8], ang: 8, lean: 1.4, dip: 3.8, feet: CROUCH, off: [3.8, 3.2], twist: -1, flow: -0.4 },
  thrustLow: { hand: [6.2, 3.8], ang: 9, lean: 3.4, dip: 4.0, feet: [[5.8, 0], [-5.4, 0, 1.0]], off: [-2.8, 0.4], twist: 1, flow: 1.4 },
  butt: { hand: [3.6, -3.2], ang: -140, lean: 0.8, dip: 0.6, feet: WIDE, off: [3.6, 3.6], twist: 0.6, flow: 0.8 }, // 柄の 先で 払う
  thrustHi: { hand: [6.4, -2.0], ang: -9, lean: 1.4, dip: 0.6, feet: LUNGE, off: [-3.6, 1.8], twist: 1, flow: 1.2 },
  dash: { hand: [7.2, 0.8], ang: 0, lean: 3.0, dip: 2.4, feet: [[6.0, 0], [-5.8, 0.6, 1.2]], off: 'grip', twist: 1, flow: 2.6 }, // 体ごと
  // ── 鞭（手に 持つ 鞭は 画面の がわで かく。手首の 向きだけ）──
  coil: { hand: [-4.6, -4.4], ang: -160, lean: -1.6, dip: 0.4, feet: WIDE, off: [4.2, 1.0], twist: -1, flow: -0.6 },
  lash: { hand: [6.6, -0.6], ang: 4, lean: 1.8, dip: 1.0, feet: LUNGE, off: [-4.2, 1.8], twist: 1, flow: 1.5 },
  lashUp: { hand: [6.0, -3.0], ang: -20, lean: 0.8, dip: 0.2, feet: WIDE, off: [-3.4, 3.8], twist: 1, flow: -0.6 },
  lasso: { hand: [0.8, -7.8], ang: -90, lean: -0.4, dip: 0.4, feet: WIDE, off: [3.4, 2.8], twist: 0, flow: 0.6 },
  coilLow: { hand: [-4.8, 4.0], ang: 160, lean: -0.6, dip: 1.8, feet: CROUCH, off: [4.4, 0.8], twist: -1, flow: -0.6 },
  // ── 爪・こぶし ──
  clawR: { hand: [6.8, 0.8], ang: 28, lean: 1.8, dip: 1.0, feet: LUNGE, off: [-2.8, 1.6], twist: 1, flow: 1.2 },
  clawL: { hand: [-2.8, 2.0], ang: 60, lean: 1.8, dip: 1.0, feet: [[-3.8, 0, 0.6], [4.6, 0]], off: [6.8, 0.2], twist: -1, flow: 1.2 },
  open: { hand: [1.6, -6.6], ang: -60, lean: -0.6, dip: 0.4, feet: WIDE, off: [-1.0, -6.4], twist: 0, flow: -0.6 },
  cross: { hand: [5.6, 3.6], ang: 50, lean: 2.0, dip: 1.6, feet: LUNGE, off: [5.4, 1.4], twist: 0.4, flow: 1.4 },
  pounce: { hand: [7.0, -0.8], ang: 12, lean: 3.2, dip: 0.4, feet: [[-2.6, 2.6, 0.8], [-5.2, 2.0, 1.2]], off: [6.8, -2.2], twist: 0.4, flow: 2.6 },
  // ── 短剣 ──
  revHi: { hand: [-1.6, -4.6], ang: 38, lean: -0.8, dip: 0.8, feet: WIDE, off: [4.0, 2.0], twist: -1, flow: -0.4 }, // さかて
  revCut: { hand: [6.2, 2.0], ang: 128, lean: 1.8, dip: 1.6, feet: LUNGE, off: [-3.4, 2.4], twist: 1, flow: 1.4 },
  crossIn: { hand: [2.2, 1.4], ang: -160, lean: 0.8, dip: 1.6, feet: CROUCH, off: [2.6, 2.8], twist: -0.6, flow: -0.4 },
  skid: { hand: [-5.8, 1.6], ang: 176, lean: 2.6, dip: 2.8, feet: [[6.0, 0], [-5.6, 0, 1.0]], off: [5.0, 2.0], twist: -1, flow: 2.6 }, // かけぬけて、武器は 後ろに のこる
  // ── 杖 ──
  point: { hand: [6.4, -0.8], ang: -14, lean: 1.2, dip: 0.6, feet: WIDE, off: [-3.0, 3.0], twist: 1, flow: 0.8 },
  lift: { hand: [3.4, -6.0], ang: -78, lean: -0.6, dip: -0.2, feet: TIP, off: [3.6, -2.4], twist: 0, flow: -1.2 }, // かかげる
  sweepUp: { hand: [5.4, -3.6], ang: -40, lean: 0.4, dip: 0.2, feet: WIDE, off: [-3.4, 2.6], twist: 1, flow: -0.8 },
  cast2: { hand: [6.0, 0.4], ang: -30, lean: 2.0, dip: 1.6, feet: LUNGE, off: [6.0, -1.6], twist: 0.6, flow: 2.2 }, // 両手を つき出す
  // ── 投げる ──
  throwHi: { hand: [-4.4, -4.2], ang: -150, lean: -1.4, dip: 0.6, feet: [[3.6, 1.8, -0.2], [-3.4, 0]], off: [4.6, 0.6], twist: -1, flow: -0.6 },
  release: { hand: [6.6, 0.4], ang: 12, lean: 2.0, dip: 1.2, feet: LUNGE, off: [-3.8, 1.8], twist: 1, flow: 1.6 },
  throwSide: { hand: [-5.6, 2.2], ang: 178, lean: -0.8, dip: 1.8, feet: CROUCH, off: [4.6, 1.2], twist: -1, flow: -0.8 },
  releaseUp: { hand: [5.2, -4.0], ang: -42, lean: 0.6, dip: 0, feet: TIP, off: [-3.4, 3.4], twist: 1, flow: -1 },
  // ── 扇 ──
  fold: { hand: [-1.8, 0.4], ang: -140, lean: -0.6, dip: 0.6, feet: WIDE, off: [3.4, 3.6], twist: -1, flow: -0.6 }, // 胸の 前に よせる
  waft: { hand: [6.4, 0.2], ang: -18, lean: 1.0, dip: 0.6, feet: WIDE, off: [-3.6, 2.4], twist: 1, flow: 1.4 },
  waftUp: { hand: [5.0, -4.6], ang: -62, lean: -0.2, dip: -0.4, feet: TIP, off: [-3.4, 3.8], twist: 0.8, flow: -1.4 },
  waftLow: { hand: [5.6, 4.2], ang: 24, lean: 1.8, dip: 2.2, feet: CROUCH, off: [-3.4, 1.0], twist: 1, flow: 1.2 },
};
for (const k of Object.keys(P)) Object.freeze(P[k]);
export const POSES = Object.freeze(P);
