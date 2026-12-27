// 家族ダンジョンの 2つ目「横から見る 冒険」（移動・ジャンプ・攻撃だけ）の 表。★4・★5の 道と 敵は data/famact-high.js
//   動きと 当たりの 計算は shared/famact-phys.js・サーバーは world/famact.js・画面は client/famact.js（絵 render/famact-art.js・render/famact-bg.js）
import { FOES_HIGH, CHUNKS_HIGH, STARS_HIGH, WINDY, BOLTY, SKYLY, SKY, BOLT, WIND, rngOf } from './famact-high.js';
//   長さは マス（1マス = 人の はばくらい）、y は 下向き。強さは レベル・装備で 変わらない（人数と ★ だけ）
export const SIDE_MAPS = ['famdun_side', 'famdun_side2']; // 遊んで いる 間、人が 立って いる 事に なって いる 小さな 地図（run.slot）
export const SIDE_NAME = 'かけぬけろ！竜のとりで', SIDE_BOSS_NAME = 'とりでの主 ガオドン';
export const sideBoss = (star) => ['嵐の海竜 ネブラス', '黒翼の将 ガルザード'][star - 4] || SIDE_BOSS_NAME;
export const HEARTS = 3; // 4人・5人の ハート（前の 版の 画面も この 数）
export const HEARTS_N = [6, 4, 4, 3, 3]; // 1人あたりの ハート（1〜5人）。人数が 少ないほど 多い（ロボットで 測って、★3・★4の 勝ちやすさの 差が 小さく なる 数）
export const heartsOf = (n) => HEARTS_N[Math.max(1, Math.min(5, n)) - 1];
export const DOWN_MS = 5000; // 光の玉から 自分で もどる まで（前の 画面の 人の 輪）
export const DOWN = [9000, 14000, 20000, 22000, 24000]; // ★ごと。全員 光の玉に なったら、そこで 終わり
export const RED = [1, 2, 2, 2, 2]; // ボスの 赤い 攻撃（防げない）で へる ハート（★ごと）
const CROWD_FOE = [0, 0, 0, 0, 1], CROWD_TRAP = [[0, 0, 0, 1, 1], [0, 1, 1, 1, 1]], CROWD_BOSS = [[0, 0, 0, 0, 1], [0, 0, 0, 1, 1]]; // 1〜5人（道の 敵の 体当たり ／ しかけ: ★4・★5 ／ ボス: ★4・★5）
export const CROWD = (star, n, foe = false) => (star > 3 ? (foe === 'B' ? CROWD_BOSS[star > 4 ? 1 : 0] : foe ? CROWD_FOE : CROWD_TRAP[star > 4 ? 1 : 0])[Math.max(0, Math.min(4, n - 1))] : 0);
// CROWD … ★4から: 一撃が ハート いくつ分 重くなるか。人数が 多いと すぐ 助け合えて 楽なので、その分
export const HELP_HP = [3, 2, 1, 1, 1]; // 助けて もらった 時の ハート（★ごと。3人からは 1つ 少ない。いちばん 少なくて 1つ）
// ボスの 強さ: 体力・ひと休みの 長さ（★ごと × 人数ごと）・ひと休み なしで もう 1つ つづける わりあい [はじめ, 半分から]（★ごと）
// BOSS_HP … ★1〜3 の ボスの 体力（1〜5人。★4・★5 は data/famact-high.js）。ふつうの 家族（操作が 少し おそい ロボット。test/famact-play.js の folk）で、★1 95％・★2 85％・★3 70％・★4 55％・★5 40％ くらい 勝てて、60〜100秒 くらい かかる 数
export const BOSS_HP = [[1000, 2100, 3700, 4900, 6000], [800, 2200, 2900, 4200, 5300], [830, 1800, 3000, 5200, 8000]];
export const BOSS_REST = [1.9, 1.6, 1.25], BOSS_REST_N = [1.15, 1, 0.95, 0.82, 0.65], BOSS_CHAIN = [[0, 0.1, 0.2], [0.12, 0.25, 0.4]], BOSS_CHAIN_N = 0.05;
export const WAIT_SUM = 90000; // 同 1つの 冒険で 待つ 合計（だれの 分も 足す。切れては もどる くり返しで 終わらない、を ふせぐ）
export const WAIT_MS = 60000; // 回線が 切れた 家族（元気な まま）を 待つ 長さ（1回）。この 間は、のこりの 人が 倒れても 終わりに しない（自分で もどれる）
export const LAST_MS = 450; // 最後の 1人が たおれてから、終わりに 決まる まで（ほとんど 同時に 助けた・ボスを たおした を 待つ）
export const SEND_MS = 72; // 自分の ようすを 送る 間（1秒 14回まで）
export const SNAP_MS = 100; // サーバーが 全員へ 送る 間

// ───── 武器の 形（見た目だけ 今の 武器。強さは だいたい 同じ）─────
//   dmg・fin … ふつうの 一振り・5回目の 締めの 一振りの 力（締めの 後に 休む 分を、締めで 取り返す）
//   reach・up・low … 前・上・下へ とどく 長さ ／ cd … 次に ふれる まで ／ on … 当たる 時間 ／ fly … とび道具
export const ARMS = {
  sword: { dmg: 6, fin: 15, cd: 330, on: 150, reach: 1.9, up: 1.9, low: 0.2 }, // 前を なぎはらう
  spear: { dmg: 6, fin: 14, cd: 390, on: 170, reach: 2.9, up: 1.15, low: -0.3 }, // 長い
  claw: { dmg: 4, fin: 13, cd: 215, on: 110, reach: 1.45, up: 1.5, low: 0.1 }, // 速い
  shot: { dmg: 5, fin: 11, cd: 400, on: 0, fly: { v: 12.5, life: 560, r: 0.42 } }, // とび道具
};
const ARM_OF = { sword: 'sword', axe: 'sword', bat: 'sword', spear: 'spear', whip: 'spear', claw: 'claw', dagger: 'claw', staff: 'shot', boomerang: 'shot', fan: 'shot' };
// ───── つづけて ふれる 回数 ─────
//   n … 続けて ふれる 回数（最後の 1回は 締めの 一振り。力は ARMS の fin）／ rest … 締めの 後、攻撃が 出ない 間 ／ gap … ふり終わってから これだけ 空くと、1回目から 数え直す
export const COMBO5 = { n: 5, rest: 500, gap: 600 };
// 画面: つぎは 何回目か（q … 前の { k: 何回目, t: ふった 時こく }）
export const comboNext = (q, now, A) => (!q || q.k >= COMBO5.n || now - q.t > A.cd + COMBO5.gap ? 1 : q.k + 1);
// サーバー: 画面の 言う「k回目・時こく t」が 決まりに 合うか（時こくは どちらも その 人の 画面の 時計。とちゅうの 知らせが 消えて、数が とんでも よい）
export const comboOk = (q, k, t, A, slack = 25) => !q || t - q.t >= (k > q.k ? (k - q.k) * A.cd : k * A.cd + (q.k >= COMBO5.n ? COMBO5.rest : COMBO5.gap)) - slack;
export const armOf = (cat) => ARM_OF[cat] || 'claw';

// ───── 敵 ─────
//   move … 動き（famact-phys.js の foePos。walk 歩く・fly とぶ・hop はねる・stand 立って なげる）／ w・h … 当たる 大きさ ／ tall … 絵の 高さ（マス）
//   guard … たて: 前から この 回数 たたくと こわれる（うしろからは すぐ きく）
export const FOES = {
  donguri: { name: 'ドングリン', art: 'donguri', move: 'walk', hp: 10, v: 1.5, w: 0.9, h: 1.25, tall: 1.75 },
  koumorin: { name: 'コウモリン', art: 'koumorin', move: 'fly', hp: 6, v: 1.9, w: 0.9, h: 0.9, tall: 1.55, amp: 0.55 },
  pururin: { name: 'ぷるりん', art: 'pururin', move: 'hop', hp: 8, v: 1, w: 0.95, h: 1.05, tall: 1.6 },
  penguin: { name: 'ペンギン騎士', art: 'penguin_knight', move: 'walk', hp: 12, v: 1.05, w: 0.95, h: 1.5, tall: 2.25, guard: 5 },
  goblin: { name: 'ゴブリン', art: 'goblin', move: 'stand', hp: 10, v: 0, w: 0.95, h: 1.45, tall: 1.95 },
  ...FOES_HIGH,
};
export const HOP = { wait: 720, air: 760, len: 2.1, up: 1.7 }; // しゃがむ（前ぶれ）→ とぶ
// ばくだん（ミリ秒）: かまえる → なげる → とぶ → 地面で ピカピカ → はじける。どこに 落ちるかは かまえた 時から 見える
export const BOMB = { raise: 200, throw: 900, fly: 850, fuse: 600, burst: 300, r: 1.1, every: 2900, see: 9 };
export const PEOPLE_V = [1, 1.1, 1.22, 1.36, 1.46], PEOPLE_V5 = [1, 1.1, 1.22, 1.45, 1.75]; // 敵の はやさ（1〜5人。右 … ★5）
export const peopleV = (star, n) => (star > 4 ? PEOPLE_V5 : PEOPLE_V)[Math.max(0, Math.min(4, n - 1))];
const PEOPLE_HP = [0.6, 1, 1.2, 1.5, 1.8], PEOPLE_HP_HIGH = [0.6, 1, 1.4, 1.9, 2.4], PEOPLE_HP5 = [0.6, 1.2, 1.7, 2.3, 3.4]; // 1〜5人（★1〜3・★4・★5）
export const foeHp = (kind, n, star = 1) => Math.max(1, Math.round(FOES[kind].hp * (star > 4 ? PEOPLE_HP5 : star > 3 ? PEOPLE_HP_HIGH : PEOPLE_HP)[Math.max(0, Math.min(4, n - 1))]));
export const KB_MS = 340, KB_LEN = 1.1; // たたかれて 下がる

// ───── ボス ─────
//   動きは 3つ（どしん・火の玉・ほのお）。半分に なると「岩おとし」が ふえる。どれも 前ぶれ（wind）が 長い
export const BOSS = {
  art: 'great_dragon', tall: 6.2, w: 3.4, h: 4.7,
  rest: [2100, 1500], // ひと休み（はじめ・半分から）
  stomp: { wind: 950, air: 760, wave: 6.2, after: 1900, w: 0.75, h: 0.85 },
  fire: { wind: 950, gap: 480, fly: 1150, r: 0.95, burst: 280, n: 3 },
  breath: { wind: 1300, on: 1200, h: 2.3, after: 300 },
  tail: { wind: 700, gap: 620, on: 300, len: 6.4, h: 1.5, n: 2, after: 700 }, // しっぽの なぎはらい（2回 つづけて。防げる）
  rocks: { wind: 800, mark: 1100, drop: 420, r: 0.8, n: 4, after: 500 },
};

// ───── 動く 物 ─────
export const CRUM = { shake: 620, gone: 3400 }; // くずれる 板: 乗る → ゆれる → 落ちて なく なる → もどる
export const SPRING_V = 23; // はねる きのこ
export const ROCK = { w: 3, h: 2.95, v: [0, 0.5, 1.5, 2.1, 2.5, 2.9] }; // 大きな 岩（おす 人の 数 → はやさ）
export const GOAL = { wait: 3400, max: 14000, after: 3000, tall: 7.6 }; // 勝った あと: 旗が 立つ → みんなで とびつく

// ───── 場面 ─────
//   . なにも ない ／ # 地面 ／ = 下から 通れる 板 ／ 空の 行は 上に 足す（下が そろう）
//   s はじまり・F 旗・D 次の 場面への 門・* ハート・K たき火（休む 所）
//   敵: w 歩く・f とぶ・h はねる・g たて・b ばくだん（大文字〈とぶ 敵は Y〉 … 3人からか、★2からの 分）
//   L 2人で 乗る 床の 左はし（はば 3。T の 高さまで 上がる）／ V つた（ここと 右 2マスに 段が のびる）・P 上の ふむ 所
//   m → M よこに 動く 床（はば 3 の 左はし）／ u → U たてに 動く 床 ／ ~ くずれる 板（2マスで 1まい）／ o はねる きのこ（はば 2）／ R 大きな 岩（はば 3）→ r 落ちる 穴の 左はし
export const SIDE_H = 14;
const CHUNKS = { ...CHUNKS_HIGH,
  start: [
    '..................',
    '..................',
    '...s..........w...',
    '##################',
    '##################',
    '##################',
  ],
  hill: [
    '......................',
    '............W.........',
    '.........w......w.....',
    '......##############..',
    '...f..##############..',
    '...###################',
    '...###################',
    '######################',
    '######################',
    '######################',
  ],
  gap: [
    '....................',
    '......f.............',
    '....................',
    '.........===........',
    '....................',
    '...w............w...',
    '#######.....########',
    '#######.....########',
    '#######.....########',
  ],
  lift: [
    '................................',
    '................................',
    '..............T...w....W........',
    '.................#########......',
    '.................#########......',
    '.................##########.....',
    '.................###########....',
    '.................############...',
    '..............L..#############..',
    '################################',
    '################################',
    '################################',
  ],
  flag: [
    '..............',
    '......F...*...',
    '##############',
    '##############',
    '##############',
  ],
  holes: [
    '............................',
    '...........f.............f..',
    '............................',
    '....====......===...........',
    '............................',
    '..w......................w..',
    '#####...######...###########',
    '#####...######...###########',
    '#####...######...###########',
  ],
  shoulder: [
    '............................',
    '............................',
    '..................P..w......',
    '..............#########.....',
    '..............##########....',
    '..............###########...',
    '...........V..############..',
    '############################',
    '############################',
    '############################',
  ],
  last: [
    '......................',
    '.....W.....f..........',
    '......................',
    '.......w....w....F..D.',
    '######################',
    '######################',
    '######################',
  ],
  // ── つり橋 ──
  bStart: [
    '................',
    '...s............',
    '###########=====',
    '###########.....',
    '###########.....',
  ],
  deck: [
    '......f...........Y.......',
    '..........................',
    '..........................',
    '.......h........H....h....',
    '==========================',
    '..........................',
    '..........................',
  ],
  crumble: [
    '...............f..............',
    '..............................',
    '..............................',
    '...w......................h...',
    '=======~~~~~~~~~~~~===========',
    '..............................',
    '..............................',
  ],
  tower: [
    '...........h................',
    '.........######.............',
    '.........######.......*.....',
    '......===######===..........',
    '.........######.........w...',
    '=========######=============',
    '.........######.............',
    '.........######.............',
  ],
  mover: [
    '................f................',
    '.................................',
    '...................*.............',
    '..h..........................w...',
    '========m......M...====....======',
    '.................................',
    '.................................',
  ],
  bEnd: [
    '......................',
    '...F......h....W...D..',
    '====##################',
    '....##################',
    '....##################',
  ],
  // ★2・★3の 橋
  crumble2: [
    '..........f............f..........',
    '..................................',
    '..................................',
    '...h............h.............w...',
    '======~~~~..~~~~==~~~~..~~~~======',
    '..................................',
    '..................................',
  ],
  mover2: [
    '.............................b...........',
    '....................U...#######..........',
    '........................#######..........',
    '...........f............#######.....*....',
    '..w...............F.....#######........h.',
    '=======m......M..===u...#######..========',
    '........................#######..........',
    '........................#######..........',
  ],
  // ── 洞窟（天じょうは ひとりでに できる）──
  cStart: [
    '..................',
    '...s.........h....',
    '##################',
    '##################',
    '##################',
  ],
  cHop: [
    '..............H.............',
    '...........########.........',
    '..h.....###########.......w.',
    '####################...#####',
    '####################...#####',
    '####################...#####',
  ],
  spring: [
    '................g....*........',
    '.............###########......',
    '.............###########......',
    '.............###########......',
    '.............############.....',
    '..w........o.#############..f.',
    '##############################',
    '##############################',
    '##############################',
  ],
  shield: [
    '..............*...........',
    '............====..........',
    '..........................',
    '.......g............G.....',
    '##########################',
    '##########################',
    '##########################',
  ],
  cRock: [
    '#################################',
    '#################################',
    '#################################',
    '#################################',
    '....#########################....',
    '.....#######################.....',
    '......####################.......',
    '......####################.......',
    '.................................',
    '.................................',
    '.......R......h...r..........w...',
    '##################...############',
    '##################...############',
    '##################...############',
  ],
  cEnd: [
    '......................',
    '....h........g.....D..',
    '######################',
    '######################',
    '######################',
  ],
  spring2: [
    '......................b.........',
    '....................######......',
    '............*.......######......',
    '..........====......######......',
    '....................######......',
    '..h...o........h..o.######...g..',
    '########....####################',
    '########....####################',
    '########....####################',
  ],
  // ── 城の 中 ──
  kStart: [
    '..................',
    '...s............b.',
    '##################',
    '##################',
    '##################',
  ],
  stairs: [
    '....................b.......',
    '..................######....',
    '..............##########....',
    '..........##############....',
    '..w...H...##############..w.',
    '############################',
    '############################',
    '############################',
  ],
  kLift: [
    '................................',
    '..............T....g....B.......',
    '.................##########.....',
    '.................##########.....',
    '.................##########.....',
    '.................##########.....',
    '.................##########.....',
    '......w.......L..##########...h.',
    '################################',
    '################################',
    '################################',
  ],
  kMove: [
    '..........................b.......',
    '...................U..############',
    '......................############',
    '..........f...........############',
    '..h...................############',
    '########m....M..===u..############',
    '########..............############',
    '########..............############',
  ],
  hall: [
    '............f.............',
    '..........................',
    '..........====............',
    '....g............b....h...',
    '##########################',
    '##########################',
    '##########################',
  ],
  hall2: [
    '........f...........f...........',
    '.............b..................',
    '...........=====................',
    '................................',
    '....g............g.......b......',
    '#########~~~~~##################',
    '#########.....##################',
    '#########.....##################',
  ],
  rest: [
    '......................',
    '.......*..*..*........',
    '......................',
    '...F......K........D..',
    '######################',
    '######################',
    '######################',
  ],
  arena: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '...====..........====...',
    '........................',
    '..s.....................',
    '########################',
    '########################',
    '########################',
  ],
};
// ★ごと: 場面の ならび。theme … 色と 光（render/famact-bg.js）／ sub … 入った 時の 一言
const FORT = { theme: 'fort', name: '竜のとりで', parts: ['arena'], boss: true };
export const SIDE_STARS = [
  { v: 1, pair: [4, 9], stages: [
    { theme: 'forest', name: 'ざわざわの森', sub: '右へ進め！とりでは、この先だ', parts: ['start', 'hill', 'gap', 'lift', 'flag', 'holes', 'shoulder', 'last'] },
    { theme: 'bridge', name: '夕やけのつり橋', sub: '足もとに気をつけろ！', parts: ['bStart', 'deck', 'crumble', 'tower', 'flag', 'mover', 'bEnd'] },
    { theme: 'cave', name: 'きらきらの洞窟', sub: '大きな岩は、全員で押せ！', parts: ['cStart', 'cHop', 'spring', 'flag', 'shield', 'cRock', 'cEnd'] },
    { theme: 'castle', name: 'とりでの中', sub: '赤い印から離れろ！', parts: ['kStart', 'stairs', 'kLift', 'flag', 'kMove', 'hall', 'rest'] },
    FORT] },
  // ★2: 朝もやの 橋から。敵が ふえて 少し 速い
  { v: 1.2, pair: [3, 5], stages: [
    { theme: 'bridge2', name: '朝もやのつり橋', sub: '板がくずれる！止まるな！', parts: ['bStart', 'crumble', 'deck', 'crumble2', 'flag', 'tower', 'mover2', 'bEnd'] },
    { theme: 'cave', name: 'きらきらの洞窟', sub: 'きのこで、高くはねろ！', parts: ['cStart', 'spring2', 'shield', 'cRock', 'flag', 'cHop', 'spring', 'cEnd'] },
    { theme: 'forest2', name: '夕ぐれの森', sub: '力を合わせて、道を開け！', parts: ['start', 'holes', 'shoulder', 'flag', 'gap', 'lift', 'hill', 'last'] },
    { theme: 'castle', name: 'とりでの中', sub: '上からも、ばくだんが来る！', parts: ['kStart', 'kLift', 'hall2', 'flag', 'stairs', 'kMove', 'hall', 'rest'] },
    FORT] },
  // ★3: 夜。敵は 2ひき組も いる
  { v: 1.4, pair: [1, 3], stages: [
    { theme: 'cave', name: '深い洞窟', sub: '灯りをたよりに進め！', parts: ['cStart', 'spring2', 'cHop', 'cRock', 'flag', 'spring', 'shield', 'spring2', 'cEnd'] },
    { theme: 'forest3', name: 'ほたるの森', sub: '夜の森は、敵だらけだ！', parts: ['start', 'gap', 'holes', 'lift', 'flag', 'shoulder', 'hill', 'last'] },
    { theme: 'bridge3', name: '星空のつり橋', sub: '一気に走りぬけろ！', parts: ['bStart', 'crumble2', 'mover2', 'deck', 'flag', 'crumble', 'mover', 'bEnd'] },
    { theme: 'castle', name: 'とりでの中', sub: 'ボスは、もうすぐだ！', parts: ['kStart', 'hall2', 'kLift', 'kMove', 'flag', 'hall', 'stairs', 'hall2', 'rest'] },
    FORT] },
  ...STARS_HIGH, // ★4から（data/famact-high.js）。場面は 種で くみ立てる
];
export const themeBase = (id) => id.replace(/\d$/, '');
const KIND = { w: 'donguri', f: 'koumorin', h: 'pururin', g: 'penguin', b: 'goblin' };
const flies = (kind) => FOES[kind].move === 'fly';
// 上から 見て はじめの 立てる 所（ない … 0）
const topOf = (cols, X) => { const y = cols[X]?.findIndex((c) => c) ?? -1; return y < 0 ? 0 : y; };
// 雷の 落ちる 所: 足もとが 左右とも ある 所
const spots = (cols, a, b) => { const l = []; for (let X = Math.ceil(a); X < b - 0.5; X++) { const y = topOf(cols, X); if (y && topOf(cols, X - 1) === y && topOf(cols, X + 1) === y) l.push([X + 0.5, y]); } return l; };
// 竜の 動きの ある 所: { x0, x1, y 鉄球の 転がる 地面, ups 穴や 台を とびこえる 所 [{ a, b, h }] }
function skyOf(cols, x0, x1, y, o) {
  const ups = []; const kind = (X) => (!cols[X][y] ? 1 : cols[X][y - 1] === 1 ? 2 : 0);
  for (let X = x0; X < x1; X++) { const k = kind(X); if (!k) continue; let e = X; while (e + 1 < x1 && kind(e + 1)) e++; let top = y; for (let q = X; q <= e; q++) { let v = y; while (v > 0 && cols[q][v - 1] === 1) v--; top = Math.min(top, v); } ups.push({ a: X - 0.6, b: e + 1.6, h: 1.3 + (y - top) }); X = e; }
  return { x0, x1, y, ups, ...o };
}
const GAP = 12; // 場面と 場面の 間（見えない）
const memo = new Map();
// その ★で 出る ことの ある 敵 ぜんぶ（道を 組まずに。client/famact.js が 先に 絵を 描く）
export const kindsOf = (star) => { const S = SIDE_STARS[star - 1] || SIDE_STARS[0]; return [...Object.values(S.kind || KIND), ...Object.values(S.elite || {})]; };
// 1本の 長い 帯に ならべる: { w, h, cell, stages:[{ theme, name, x0, x1, boss }], foes, lifts, vines, flags, items, doors, starts, winds, bolts, chests }
//   seed … ★4から、道を きめる 種（★3までは いつも 同じ 道）
export function levelOf(star = 1, seed = 0) {
  const S = SIDE_STARS[star - 1] || SIDE_STARS[0], id = S.make ? `${star}:${seed}` : star, rng = rngOf(seed), kinds = S.kind || KIND;
  if (memo.has(id)) return memo.get(id);
  const stages = S.make ? S.make(rng) : S.stages, cols = [], L = { h: SIDE_H, star, winds: [], bolts: [], chests: [], parts: [], skies: [], v: S.v, stages: [], foes: [], lifts: [], vines: [], flags: [], items: [], doors: [], starts: [], moves: [], crums: [], springs: [], rocks: [], fires: [] };
  const tops = [];
  for (const q of stages) {
    const x0 = cols.length;
    for (const id of q.parts) {
      const rows = CHUNKS[id], wide = rows[0].length, up = SIDE_H - rows.length, at = cols.length; let pole = 0; L.parts.push({ id, x0: at, x1: at + wide });
      for (let x = 0; x < wide; x++) {
        const col = new Array(SIDE_H).fill(0);
        for (let j = 0; j < rows.length; j++) {
          const c = rows[j][x], y = up + j, X = at + x;
          if (c === '#') col[y] = 1;
          else if (c === '=') col[y] = 2;
          else if (c === 's') L.starts.push({ x: X + 0.5, y: y + 1 });
          else if (c === 'F') L.flags.push({ i: L.flags.length, x: X + 0.5, y: y + 1 });
          else if (c === '*') L.items.push({ i: L.items.length, x: X + 0.5, y: y + 0.5 });
          else if (c === 'D') L.doors.push({ x: X + 0.5, y: y + 1, to: L.stages.length + 1 });
          else if (c === 'T') tops.push({ x: X, y: y + 1 });
          else if (c === 'L') L.lifts.push({ id: `l${L.lifts.length}`, x0: X, x1: X + 3, low: y + 0.72, top: 0 });
          else if (c === 'V') L.vines.push({ id: `v${L.vines.length}`, x0: X, x1: X + 3, y: y - 1, base: y + 1, bx: 0, by: 0 });
          else if (c === 'P') { const v = L.vines[L.vines.length - 1]; v.bx = X + 0.5; v.by = y + 1; }
          else if (c === 'm' || c === 'u') { const m = { id: `m${L.moves.length}`, w: 3, x0: X, y0: y, x1: X, y1: y }; if (c === 'm') m.x1 = at + rows[j].indexOf('M', x); else m.y1 = up + rows.findIndex((r) => r[x] === 'U'); L.moves.push(m); }
          else if (c === '~') { if (!L.crums.some((q) => q.y === y && q.x1 > X)) L.crums.push({ id: `c${L.crums.length}`, x0: X, x1: X + 2, y }); }
          else if (c === 'o') L.springs.push({ id: `o${L.springs.length}`, x0: X, x1: X + 2, y: y + 0.35, base: y + 1 });
          else if (c === 'R') L.rocks.push({ id: `r${L.rocks.length}`, x: X, tx: at + rows[j].indexOf('r'), y: y + 1 });
          else if (c === 'K') L.fires.push({ x: X + 0.5, y: y + 1 });
          else if (c === 'A') pole = X + 0.5;
          else if (c === 'C') L.chests.push({ i: L.chests.length, x: X + 0.5, y: y + 1 });
          else if (c === 'Y' || kinds[c.toLowerCase()]) { const kind = c === 'Y' ? kinds.f : kinds[c.toLowerCase()]; L.foes.push({ id: L.foes.length, kind, x: X + 0.5, y: y + (flies(kind) ? 0.8 : 1), more: c !== c.toLowerCase() }); }
        }
        cols.push(col);
      }
      for (const f of L.foes) if (!flies(f.kind) && f.x >= at) while (f.y < SIDE_H - 1 && !cols[Math.floor(f.x)][f.y]) f.y++; // 地面の 上へ
      // つた の ふむ 所は、つた より 先に 読む 事も ある
      const P = rows.flatMap((r, j) => { const x = r.indexOf('P'); return x < 0 ? [] : [[at + x + 0.5, up + j + 1]]; })[0];
      if (P) { const v = L.vines[L.vines.length - 1]; v.bx = P[0]; v.by = P[1]; }
      if (WINDY.has(id)) L.winds.push({ x0: at, x1: at + wide, d: rng() < 0.72 ? -1 : 1, off: Math.floor(rng() * WIND.every), poles: Array.from({ length: Math.ceil((wide - 3) / 10) }, (_, i) => spots(cols, (pole || at + 1.5) - 0.5 + i * 10, at + wide)[0]).filter((p, i, l) => p && !l.slice(0, i).some((q) => q && q[0] === p[0])) }); // ふき流しは、いつも どれかが 見える ように
      if (SKYLY[id]) L.skies.push(skyOf(cols, at, at + wide, up + rows.length - 3, { kinds: SKYLY[id], key: Math.floor(rng() * 1e6), off: Math.floor(rng() * SKY.every * 2) }));
      if (BOLTY.has(id)) { const n = Math.round(wide / BOLT.slot), slots = Array.from({ length: n }, (_, i) => spots(cols, at + (wide * i) / n, at + (wide * (i + 1)) / n)).filter((l) => l.length); L.bolts.push({ x0: at, x1: at + wide, key: Math.floor(rng() * 1e6), off: Math.floor(rng() * BOLT.every), slots, w: WINDY.has(id) ? L.winds[L.winds.length - 1] : null }); }
    }
    if (themeBase(q.theme) === 'cave') roof(cols, x0);
    L.stages.push({ i: L.stages.length, sub: q.sub || '', theme: q.theme, name: q.name, boss: !!q.boss, x0, x1: cols.length });
    if (q !== stages[stages.length - 1]) for (let i = 0; i < GAP; i++) cols.push(new Array(SIDE_H).fill(1));
  }
  // ばくだんの ほかは 2ひき組に（ぎゃく向きに 歩く）。from … この 人数から 出る（1ひき おきの 分・のこりの 分）。★3の 1つめは 1人でも
  if (S.elite) { const l = L.foes.filter((f) => S.elite[f.kind] && f.x > 40 && !f.more), f = l[Math.floor(rng() * l.length)]; if (f) { f.kind = S.elite[f.kind]; L.elite = f.id; } } // 色ちがいの 強敵が 1体だけ
  const pair = S.pair; for (const f of L.foes.slice()) if (FOES[f.kind].move !== 'stand' && !FOES[f.kind].elite) L.foes.push({ ...f, id: L.foes.length, twin: true, from: pair[f.id % 2] });
  if (S.make) for (const f of L.foes.slice()) if (f.twin && S.trio[f.id % 2]) L.foes.push({ ...f, id: L.foes.length, x: f.x + 0.6, from: S.trio[f.id % 2] }); // ★4から: 人数が 多いと 3びき組に（0 … ならない）
  for (const l of L.lifts) l.top = tops.find((t) => Math.abs(t.x - l.x0) < 2)?.y ?? l.low - 5;
  L.w = cols.length;
  L.cell = Uint8Array.from({ length: L.w * SIDE_H }, (_, i) => cols[i % L.w][Math.floor(i / L.w)]);
  if (S.make) for (const k of [...memo.keys()].filter((k) => String(k).includes(':')).slice(0, -7)) memo.delete(k); // 古い 道は わすれる
  memo.set(id, L);
  return L;
}
// 洞窟の 天じょう: 立てる 所から 6マスより 上を、でこぼこに うめる
function roof(cols, x0) {
  const top = cols.slice(x0).map((c) => { let y = 0; while (y < SIDE_H && c[y] === 1) y++; while (y < SIDE_H && !c[y]) y++; return y; });
  for (let i = 0; i < top.length; i++) {
    let m = SIDE_H - 3; for (let k = Math.max(0, i - 3); k <= Math.min(top.length - 1, i + 3); k++) m = Math.min(m, top[k]);
    const wave = 3.2 + Math.sin(i * 0.31 + 1) * 1.5, y1 = Math.max(1, Math.min(m - 6, Math.round(wave)));
    for (let y = 0; y < y1; y++) cols[x0 + i][y] = 1;
  }
}
