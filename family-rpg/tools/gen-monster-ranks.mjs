// 魔物の ランクの 表を 作る（第43回 A。docs/plan-monsters.md の 2-2）
// つかいかた: node tools/gen-monster-ranks.mjs        … public/js/shared/data/monster-ranks.js を 書きなおす
//             node tools/gen-monster-ranks.mjs --show … 書かずに 点と ちらばりを 見る
//
// ランクの 点 ＝ 出やすさの 点（0〜4）＋ 仲間に なりにくさの 点（0〜4）
//   出やすさ: その 魔物が いちばん よく 出る 出現表の 中の わりあい（重み × むれの 中の 数の わりあい。下の memberShare）
//     30%いじょう 0点・20%いじょう 1点・12%いじょう 2点・6%いじょう 3点・それより 少ない 4点
//     夜だけ・宝の地図だけ・ひみつのダンジョンだけ（昼の 出現表に 出ない）は +1
//   なりにくさ: 図鑑の 4つの 段（data/companions.js の JOIN_TIERS。やすい 0点・ときどき 1点・なかなか 3点・滅多に 4点）
//   点 0〜1 → F・2 → E・3 → D・4 → C・5 → B・6 → A・7いじょう → S
// companions.js が encounters.js を 読みこむと じゅんかんに なるので、ランクは 決まった 表に して のこす
// これからの 章で 魔物を 足したら、これを 動かして 表を 作りなおす（test/monsters-r43a.test.js が「表に ない やせいの 魔物」を 見つける）
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { NIGHT_ZONES, NIGHT_ENCOUNTERS } from '../public/js/shared/data/night.js';
import { ENCOUNTERS_CH2 } from '../public/js/shared/data/encounters-ch2.js';
import { ENCOUNTERS_CH3 } from '../public/js/shared/data/encounters-ch3.js';
import { ENCOUNTERS_CH4, NIGHT_ZONES_CH4 } from '../public/js/shared/data/encounters-ch4.js';
import { ENCOUNTERS_TEMPLE } from '../public/js/shared/data/encounters-temple.js';
import { ENCOUNTERS_LAB } from '../public/js/shared/data/encounters-lab.js';
import { ENCOUNTERS_CH5 } from '../public/js/shared/data/encounters-ch5.js';
import { ENCOUNTERS_KUMOI } from '../public/js/shared/data/encounters-kumoi.js';
import { ENCOUNTERS_HOSHIYOMI } from '../public/js/shared/data/encounters-hoshiyomi.js';
import { ENCOUNTERS_EARTH } from '../public/js/shared/data/encounters-earth.js';
import { ENCOUNTERS_PHANTOM } from '../public/js/shared/data/encounters-phantom.js';
import { ENCOUNTERS_PAST } from '../public/js/shared/data/encounters-past.js';
import { ENCOUNTERS_ROAD } from '../public/js/shared/data/encounters-road.js';
import { ENCOUNTERS_TOKEI } from '../public/js/shared/data/encounters-tokei.js';
import { ENCOUNTERS_TOKEI6 } from '../public/js/shared/data/encounters-tokei6.js';
import { ENCOUNTERS_C7 } from '../public/js/shared/data/encounters-c7.js';
import { ENCOUNTERS_C7S } from '../public/js/shared/data/encounters-c7s.js';
import { ENCOUNTERS_C7I } from '../public/js/shared/data/encounters-c7i.js';
import { ENCOUNTERS_C8A } from '../public/js/shared/data/encounters-c8a.js';
import { ENCOUNTERS_C8B } from '../public/js/shared/data/encounters-c8b.js';
import { ENCOUNTERS_C8C } from '../public/js/shared/data/encounters-c8c.js';
import { ENCOUNTERS_C8R } from '../public/js/shared/data/encounters-c8r.js';
import { ENCOUNTERS_C9A } from '../public/js/shared/data/encounters-c9a.js';
import { ENCOUNTERS_C9B } from '../public/js/shared/data/encounters-c9b.js';
import { ENCOUNTERS_C9C } from '../public/js/shared/data/encounters-c9c.js';
import { ENCOUNTERS_C9D } from '../public/js/shared/data/encounters-c9d.js';
import { ENCOUNTERS_C10A } from '../public/js/shared/data/encounters-c10a.js';
import { ENCOUNTERS_C10B } from '../public/js/shared/data/encounters-c10b.js';
import { ENCOUNTERS_C10C } from '../public/js/shared/data/encounters-c10c.js';
import { ENCOUNTERS_C11A } from '../public/js/shared/data/encounters-c11a.js';
// 第102回 B班: 第3部 第3章 第2幕（うらの 町の 道・名前の 塔の おもて／うら）
import { ENCOUNTERS_C11B } from '../public/js/shared/data/encounters-c11b.js';
// 第103回 B班: 第3部 第3章 第3幕（はかりの 回ろう 1〜3階）
import { ENCOUNTERS_C11C } from '../public/js/shared/data/encounters-c11c.js';
// 第104回 B班: 第3部 第3章 第4幕（かがやきの 塔 1〜3階）
import { ENCOUNTERS_C11D } from '../public/js/shared/data/encounters-c11d.js';
// 第4部 第1章 第1幕 B班（ミドリナの 森の おく・砂に うもれた 船・月の わたの 島）
import { ENCOUNTERS_C12A } from '../public/js/shared/data/encounters-c12a.js';
// 第4部 第1章 第2幕 B班（大うずの 海・うず巻き貝の 館）
import { ENCOUNTERS_C12B } from '../public/js/shared/data/encounters-c12b.js';
// 第4部 第1章 第3幕 B班（かれ川の 道・大ダム）
import { ENCOUNTERS_C12C } from '../public/js/shared/data/encounters-c12c.js';
// 第4部 第1章 第4幕 B班（みなもとの 山の 洞窟・みなもと湖の まわり）
import { ENCOUNTERS_C12D } from '../public/js/shared/data/encounters-c12d.js';
// 第4部 第2章 第1幕 B班（ハーベスタへの 道・大食料庫・森の 洞窟）
import { ENCOUNTERS_C13A } from '../public/js/shared/data/encounters-c13a.js';
// 第4部 第2章 第2幕 B班（暗い 道・よいやみ村の まわり・古い 城）
import { ENCOUNTERS_C13B } from '../public/js/shared/data/encounters-c13b.js';
// 第4部 第2章 第3幕 B班（風の ない 高原・粉ひき村の まわり・たつまきの 塔）
import { ENCOUNTERS_C13C } from '../public/js/shared/data/encounters-c13c.js';
// 第4部 第2章 第4幕 B班（まんなかの湖・四つ角の塔）
import { ENCOUNTERS_C13D } from '../public/js/shared/data/encounters-c13d.js';
// 第4部 第3章 第1幕 B班（谷の道・空っぽの大倉）
import { ENCOUNTERS_C14A } from '../public/js/shared/data/encounters-c14a.js';
import { ENCOUNTERS_C14B } from '../public/js/shared/data/encounters-c14b.js';
import { ENCOUNTERS_C14C } from '../public/js/shared/data/encounters-c14c.js';
import { ENCOUNTERS_C14D } from '../public/js/shared/data/encounters-c14d.js';
// 第5部 第1章 第1幕（はじまりの 海岸・草の 海の 入口・貝がらの どうくつ）
import { ENCOUNTERS_C15A } from '../public/js/shared/data/encounters-c15a.js';
import { ENCOUNTERS_C15B } from '../public/js/shared/data/encounters-c15b.js';
import { ENCOUNTERS_C15C } from '../public/js/shared/data/encounters-c15c.js';
import { ENCOUNTERS_C15D } from '../public/js/shared/data/encounters-c15d.js';
import { ENCOUNTERS_C16A } from '../public/js/shared/data/encounters-c16a.js';
import { ENCOUNTERS_C16B, ENCOUNTERS_C16C } from '../public/js/shared/data/encounters-c16bc.js';
import { ENCOUNTERS_C16D } from '../public/js/shared/data/encounters-c16d.js';
import { ENCOUNTERS_C17A } from '../public/js/shared/data/encounters-c17a.js';
import { ENCOUNTERS_C17B } from '../public/js/shared/data/encounters-c17b.js';
import { ENCOUNTERS_C17C } from '../public/js/shared/data/encounters-c17c.js';
import { ENCOUNTERS_C17D } from '../public/js/shared/data/encounters-c17d.js';
import { ENCOUNTERS_C18A } from '../public/js/shared/data/encounters-c18a.js';
import { ENCOUNTERS_C18B } from '../public/js/shared/data/encounters-c18b.js';
import { ENCOUNTERS_C18C } from '../public/js/shared/data/encounters-c18c.js';
import { ENCOUNTERS_C18D } from '../public/js/shared/data/encounters-c18d.js';
import { ENCOUNTERS_C19A } from '../public/js/shared/data/encounters-c19a.js';
import { PART6_C19A_OPEN } from '../public/js/shared/maps/c19a-flags.js';
import { ENCOUNTERS_C19B } from '../public/js/shared/data/encounters-c19b.js';
import { PART6_C19B_OPEN } from '../public/js/shared/maps/c19b-flags.js';
import { MONSTER_FRIENDS, JOIN_TIERS, joinTier, RANKS } from '../public/js/shared/data/companions.js';
// 第120回 Z班: 第4部 第1章の 出現表（第4部 第1章 第1幕 B班が ENCOUNTERS_C12A を 足した）
export const PART4_C1_TABLES = [ENCOUNTERS_C12A, ENCOUNTERS_C12B, ENCOUNTERS_C12C, ENCOUNTERS_C12D];
// 第4部 第2章 第1幕 B班: 第4部 第2章の 出現表（四つの王国。幕を 足す ときは ここに 足す）
export const PART4_C2_TABLES = [ENCOUNTERS_C13A, ENCOUNTERS_C13B, ENCOUNTERS_C13C, ENCOUNTERS_C13D];
// 第4部 第3章 第1幕 B班: 第4部 第3章の 出現表（わけあう日。幕を 足す ときは ここに 足す）
export const PART4_C3_TABLES = [ENCOUNTERS_C14A, ENCOUNTERS_C14B, ENCOUNTERS_C14C, ENCOUNTERS_C14D];
// 第5部 第1章の 出現表（名もない大地。幕を 足す ときは ここに 足す）
export const PART5_C1_TABLES = [ENCOUNTERS_C15A, ENCOUNTERS_C15B, ENCOUNTERS_C15C, ENCOUNTERS_C15D];
// 第5部 第2章の 出現表（燃える氷。幕を 足す ときは ここに 足す）
export const PART5_C2_TABLES = [ENCOUNTERS_C16A, ENCOUNTERS_C16B, ENCOUNTERS_C16C, ENCOUNTERS_C16D];
// 第5部 第3章の 出現表（落ちてきた星。幕を 足す ときは ここに 足す）
export const PART5_C3_TABLES = [ENCOUNTERS_C17A, ENCOUNTERS_C17B, ENCOUNTERS_C17C, ENCOUNTERS_C17D];
// 第6部 第1章の 出現表（帰らずの嵐。幕を 足す ときは ここに 足す）
export const PART6_C1_TABLES = [ENCOUNTERS_C18A, ENCOUNTERS_C18B, ENCOUNTERS_C18C, ENCOUNTERS_C18D];
// 第6部 第2章の 出現表（ぬい閉じた空。幕が 開いて いない 間は 空。幕を 足す ときは ここに 足す）
//   開く 前に 表を 作り直す 時: node --import ./test/c19b-open-hook.mjs tools/gen-monster-ranks.mjs
export const PART6_C2_TABLES = [...(PART6_C19A_OPEN ? [ENCOUNTERS_C19A] : []), ...(PART6_C19B_OPEN ? [ENCOUNTERS_C19B] : [])];

// 章の まとまり（どの 章の 出現表か。テストの「どの 章にも F〜C」にも 使う）
const CHAPTER_SRC = [
  ['第3・4章', [ENCOUNTERS_CH3, ENCOUNTERS_CH4, ENCOUNTERS_TEMPLE, ENCOUNTERS_LAB]],
  ['第5章', [ENCOUNTERS_CH5, ENCOUNTERS_KUMOI, ENCOUNTERS_HOSHIYOMI, ENCOUNTERS_EARTH, ENCOUNTERS_PHANTOM]],
  ['第6章', [ENCOUNTERS_PAST, ENCOUNTERS_ROAD, ENCOUNTERS_TOKEI, ENCOUNTERS_TOKEI6]],
  // 第2部 第7章（第1幕 緑の王国・みどりの水の神殿／第2幕 千年前の クモイの 海・しずむ前の島の灯台／第3幕 千年前の シロガネ・氷の竜の城）
  ['第7章', [ENCOUNTERS_C7, ENCOUNTERS_C7S, ENCOUNTERS_C7I]],
  // 第2部 第8章（第1幕 月の王宮の 地下迷宮／第2幕 よみの 海底神殿／第3幕 くろがねの 空中ようさい／第4幕 時のはざま）
  ['第8章', [ENCOUNTERS_C8A, ENCOUNTERS_C8B, ENCOUNTERS_C8C, ENCOUNTERS_C8R]],
  // 第3部 第1章（第1幕 星ふるえの森・星の石の地下道・第2幕 大地の下・大王の やしき・第3幕 地下の川・さかさのピラミッド・第4幕 ふたごの道）
  ['第3部 第1章', [ENCOUNTERS_C9A, ENCOUNTERS_C9B, ENCOUNTERS_C9C, ENCOUNTERS_C9D]],
  // 第3部 第2章（第1幕 炎の山の 下の 古い 道・大地の下の 根の国／第2幕 水鏡の うら。白の 見はりの 魔物は 手で きめた ランク）
  //   第3幕 空の 小島・少年の とりで）
  ['第3部 第2章', [ENCOUNTERS_C10A, ENCOUNTERS_C10B, ENCOUNTERS_C10C]],
  // 第3部 第3章（第1幕 星の海・星座の 島／第2幕 うらの 町の 道・名前の 塔／第3幕 はかりの 回ろう／第4幕 かがやきの 塔）
  ['第3部 第3章', [ENCOUNTERS_C11A, ENCOUNTERS_C11B, ENCOUNTERS_C11C, ENCOUNTERS_C11D]],
  // 第120回 Z班: 第4部 第1章（新しい 地方 region: 7。第1幕 森の おく・砂に うもれた 船・月の わたの 島）。
  //   B班が 出現表を 作ったら この 配列に 足す（例 import { ENCOUNTERS_C12A } … → PART4_C1_TABLES に ENCOUNTERS_C12A）
  ['第4部 第1章', PART4_C1_TABLES],
  // 第4部 第2章（四つの王国。第1幕 ハーベスタへの 道・大食料庫・森の 洞窟）
  ['第4部 第2章', PART4_C2_TABLES],
  // 第4部 第3章（わけあう日。第1幕 谷の道・空っぽの大倉）
  ['第4部 第3章', PART4_C3_TABLES],
  ['第5部 第1章', PART5_C1_TABLES],
  ['第5部 第2章', PART5_C2_TABLES],
  ['第5部 第3章', PART5_C3_TABLES],
  ['第6部 第1章', PART6_C1_TABLES],
  ['第6部 第2章', PART6_C2_TABLES],
];
// 章の まとまりの 名前（出現表が まだ ない 章は 出さない ＝ test/monsters-r43a.test.js の「どの 章にも F〜C」に まだ 入らない）
export const BANDS = ['第1・2章', ...CHAPTER_SRC.filter(([, list]) => list.length).map(([band]) => band)];
// 出現表が まだ ない 章も ふくめた 名前（第4部の わくが ある ことの たしかめ）
export const ALL_BANDS = ['第1・2章', ...CHAPTER_SRC.map(([band]) => band)];
export function zoneBand(zone) {
  for (const [band, list] of CHAPTER_SRC) if (list.some((t) => Object.prototype.hasOwnProperty.call(t, zone))) return band;
  return BANDS[0]; // はじめの 地方・第2章・夜の 出現表（night.js）
}
void ENCOUNTERS_CH2; void NIGHT_ENCOUNTERS;

// 夜の 出現表（昼の ちいき → 夜の 出現表 の 夜の ほう）
const NIGHT_TABLES = new Set([...Object.values(NIGHT_ZONES), ...Object.values(NIGHT_ZONES_CH4 || {})]);
// めったに 出ない 表（はじめの 地方の 昼に 2.5%。world/monsters.js）は、表の 中の わりあいに この 数を かける
const TABLE_SCALE = { rare: 0.025 };

export const appearPts = (share) => (share >= 0.3 ? 0 : share >= 0.2 ? 1 : share >= 0.12 ? 2 : share >= 0.06 ? 3 : 4);
export const JOIN_PTS = { 4: 0, 3: 1, 2: 3, 1: 4 }; // JOIN_TIERS の level → 点
export const rankOfPts = (p) => (p <= 1 ? 0 : Math.min(6, p - 1)); // 0〜1 F・2 E … 7いじょう S

// やせいで 仲間に なる 魔物（配合だけ・ボス級・色ちがいは のぞく）
export function wildRecruits() {
  return Object.keys(MONSTER_FRIENDS).filter((sp) => MONSTERS[sp] && !MONSTER_FRIENDS[sp].breedOnly && MONSTER_FRIENDS[sp].rate > 0 && !MONSTER_FRIENDS[sp].rank);
}

// 1つの むれの 中で その 魔物が しめる わりあい（数は 最小と 最大の まん中。ぷるりん 2〜3 ＋ 〇〇 1 なら 〇〇は 1/3.5）
//   出る 魔物の 数で くらべる（むれに まじって 少し 出る だけの 魔物は めずらしい）
export function memberShare(group, sp) {
  const n = (g) => ((g[1] ?? 1) + (g[2] ?? 1)) / 2;
  const tot = group.reduce((t, g) => t + n(g), 0);
  const me = group.filter((g) => g[0] === sp).reduce((t, g) => t + n(g), 0);
  return tot > 0 ? me / tot : 0;
}

// その 魔物の 出やすさ（いちばん よく 出る 表の わりあい・昼に 出るか・章）
export function appearInfo(sp) {
  let best = 0, day = false, bestZone = null, firstBand = null;
  for (const [zone, table] of Object.entries(ENCOUNTER_TABLES)) {
    if (!Array.isArray(table)) continue;
    const W = table.reduce((t, e) => t + (e.w || 0), 0);
    if (!(W > 0)) continue;
    const mine = table.reduce((t, e) => t + (e.w || 0) * memberShare(e.group || [], sp), 0);
    if (!(mine > 0)) continue;
    const share = (mine / W) * (TABLE_SCALE[zone] ?? 1);
    if (!NIGHT_TABLES.has(zone)) day = true;
    const band = zoneBand(zone);
    if (!firstBand || BANDS.indexOf(band) < BANDS.indexOf(firstBand)) firstBand = band;
    if (share > best) { best = share; bestZone = zone; }
  }
  return { share: best, zone: bestZone, day, band: firstBand };
}

export function rankPoints(sp) {
  const a = appearInfo(sp);
  const t = joinTier(sp) || JOIN_TIERS[JOIN_TIERS.length - 1];
  const ap = appearPts(a.share) + (a.day ? 0 : 1);
  const jp = JOIN_PTS[t.level] ?? 4;
  return { ...a, ap, jp, pts: ap + jp, rank: RANKS[rankOfPts(ap + jp)] };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const show = process.argv.includes('--show');
  const rows = wildRecruits().map((sp) => ({ sp, ...rankPoints(sp) }));
  const byBand = {};
  for (const r of rows) (byBand[r.band || '（出現表にいない）'] = byBand[r.band || '（出現表にいない）'] || []).push(r);
  const count = (list) => RANKS.slice(0, 7).map((R) => `${R}${list.filter((x) => x.rank === R).length}`).join(' ');
  if (show) {
    for (const r of rows) console.log(r.sp.padEnd(20), (r.band || '-').padEnd(6), (r.zone || '-').padEnd(16), (r.share * 100).toFixed(1).padStart(5) + '%', r.day ? '昼' : '夜/他', `出${r.ap}+仲${r.jp}=${r.pts}`, r.rank);
    console.log('ぜんぶ', rows.length, count(rows));
    for (const b of Object.keys(byBand)) console.log(b, byBand[b].length, count(byBand[b]));
  } else {
    const lines = [
      '// 魔物の ランク（めずらしさ）の 表（第43回 A）。tools/gen-monster-ranks.mjs が 作る … 手で なおさないで、作りなおす',
      '// ランクの 点 ＝ 出やすさ（0〜4。夜だけ・宝の地図だけ・ひみつのダンジョンだけ は +1）＋ 仲間に なりにくさ（0〜4）',
      '//   0〜1 F・2 E・3 D・4 C・5 B・6 A・7いじょう S（data/companions.js の rankIdx が 使う）',
      '// やせいで 仲間に なる 魔物だけ。配合だけの 魔物は 親の きまり、ボス級（SS）は MONSTER_FRIENDS の rank',
      'export const MONSTER_RANKS = {',
    ];
    for (const b of [...BANDS, '（出現表にいない）']) {
      if (!byBand[b]) continue;
      lines.push(`  // ${b}（${count(byBand[b])}）`);
      for (const r of byBand[b]) lines.push(`  ${r.sp}: '${r.rank}', // 出${r.ap}＋仲${r.jp}`);
    }
    lines.push('};', '');
    const out = new URL('../public/js/shared/data/monster-ranks.js', import.meta.url);
    writeFileSync(out, lines.join('\n'));
    console.log('書いた:', fileURLToPath(out), rows.length, 'しゅ', count(rows));
  }
}
