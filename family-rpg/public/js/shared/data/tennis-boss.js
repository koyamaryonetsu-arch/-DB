// テニスの ボス戦の 表（world/tennis-boss.js が 進める。画面は 名前と 説明だけ つかう）
//   戦いは「場面」の つづき（1つ 7〜12秒）。同じ 場面は つづけて 出ない。ボスごとに 得意な 場面が ちがう
//   場面 { name 大きく 出す 名前, line 説明（はじめて 出た 時だけ）, ms 長さ, env しかけ }
export const SCENES = {
  rally: { name: '打ち合い', line: '光っている弱点をねらう', ms: 8500 },
  one: { name: '一球勝負', line: '返すほど威力がたまる', ms: 15000 },
  many: { name: '乱れ打ち', line: '小さい球が次々に来る', ms: 6500 },
  big: { name: '大玉', line: '強く打つか、続けて打って返す', ms: 9000 },
  shake: { name: 'ゆさぶり', line: '左右と前後に走らされる', ms: 8500 },
  lob: { name: '高い球', line: '前に出てスマッシュ', ms: 8000 },
  ghost: { name: '幻の球', line: '影のある球が本物', ms: 8500 },
  curve: { name: '曲がる球', line: '曲がった先に印が出る', ms: 8500 },
  wind: { name: '強い風', line: '風で体が流される', ms: 10500, env: 'wind' },
  ice: { name: '氷の床', line: '青い所はすべる', ms: 10500, env: 'ice' },
  half: { name: 'せまいコート', line: '外側に出られない', ms: 10500, env: 'half' },
};
// ★ごと: hp 体力（2人の 時）, dur ボスの 球が 着くまで, run 動く 人から ねらう 所までの 遠さ, wind 打つ 前の 動き, rest 打ち返す までの 間, more 球の 数を 足す, drop 大玉を 落とした 時の ハート
//   base はじめから 出る 場面 [名前, 重み]・half 体力が 半分から ふえる・last 4分の1から ふえる（さいしょの 1つは base の 先頭）
export const FIGHTS = [
  { hp: 78, dur: 1000, run: 3.9, wind: 720, rest: 260, more: 0, drop: 2, base: [['rally', 3], ['one', 3], ['lob', 2]], half: [['big', 4], ['many', 2]], last: [['shake', 3]] },
  { hp: 86, dur: 910, run: 4.2, wind: 680, rest: 230, more: 0, drop: 2, base: [['curve', 3], ['shake', 3], ['many', 3], ['rally', 1]], half: [['big', 4], ['one', 2]], last: [['lob', 2]] },
  { hp: 108, dur: 750, run: 4.8, wind: 640, rest: 240, more: 1, drop: 2, base: [['ghost', 3], ['lob', 2], ['one', 2]], half: [['big', 3], ['many', 3]], last: [['shake', 4]] },
  { hp: 124, dur: 750, run: 4.6, wind: 570, rest: 180, more: 1, drop: 3, base: [['ice', 3], ['wind', 3], ['shake', 2], ['one', 2]], half: [['big', 4], ['half', 3]], last: [['many', 4]] },
  { hp: 136, dur: 745, run: 4.7, wind: 580, rest: 220, more: 1, drop: 3, base: [['shake', 2], ['ghost', 3], ['wind', 2], ['one', 2], ['many', 2]], half: [['big', 5], ['half', 2], ['ice', 2]], last: [['lob', 3], ['curve', 3]] },
];
// 人数ごと（1〜5人）: 球の 数・ボスの 体力（2人を 1と して）
export const BALLS = [1, 2, 3, 3, 4], HP_N = [0.5, 1, 1.35, 1.65, 1.95];
export const HEARTS = [[5, 5, 5, 6, 6], [5, 4, 5, 6, 6], [5, 7, 9, 11, 11], [5, 5, 6, 6, 6], [5, 5, 7, 8, 9]]; // ★ごと・人数ごと（自動で 遊ぶ 人で はかった 数: test/tennis-play.js）
export const ballsOf = (star, n) => Math.min(4, BALLS[n - 1] + (n > 1 ? FIGHTS[star - 1].more : 0));
export const DIZZY_MS = 7500, DIZZY_AT = 0.5, LAST_AT = 0.25; // ボスが 目を 回す 所（体力の わりあい）・本気に なる 所
export const MAD = [1, 0.94, 0.88]; // 体力が へると 速く なる（はじめ・半分・4分の1）
// ボスに 当てた 分: 球の 強さ ×（弱点 … weak・ボスの いない 方 … open・目を 回して いる 時 … dizzy・燃えた 球 … fire）。big 大玉を 返した・one 一球勝負を 決めた・mini 小さい 球
export const DMG = { q: [0.5, 1, 1.5, 2.6], weak: 2.2, open: 1.7, dizzy: 0.5, fire: 1.25, big: 7, one: 6, mini: 0.6, serve: 1.6 };
// ドロップで くずす: 強い 球で ボスが 後ろへ 下がる（p わりあい・win その 時間・gap 次まで）。その 間に ドロップを 落とすと 前のめりに くずれ、次の 1球が よく 効く（ms の 間・dmg ばい）。下がって いない 時に 続けて（read 回）使うと 読まれて、速い 球が 来る
export const TRIP = { p: 0.4, win: 4600, gap: 8000, ms: 5000, dmg: 2.1, read: 2 };
export const PUSH = { need: 3, weak: 1, good: 1.6, just: 3 }; // 大玉: need まで たまると 返る（ふつうに 2回・ちょうど なら 1回）
export const POWER = [0.5, 1, 1.6, 2.4], POWER_AT = 3.6; // 一球勝負: たまる 分・決まる 所
export const WEAK_MS = 5200, WEAK_X = 1.9; // 弱点が かわる 間・右手と 左手の、体の まん中からの きょり
