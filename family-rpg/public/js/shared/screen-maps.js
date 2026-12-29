// 画面の 版が 古い 人を、その 画面の 知らない 章の 地図へ 入れない（入ると 画面が 固まる）
// ・画面は はじめの あいさつ（hello）で、知って いる いちばん 新しい 章の 番号を 送る（maps: 15 など。client/net.js）。
//   地図の id から 自動で 数えるので、章が ふえても 書きたさなくて よい
// ・番号の ない あいさつ ＝ 第5部より 前の 画面。家族サーバー（server/main.js の conn.web）だけで 見る
//   （ひとりモードは 画面と サーバーが いつも 同じ 版。テストの 世界も 見ない）
// ・入れないだけで、データは なにも かえない
import { PART5_C16A_OPEN, C16A } from './maps/c16a-flags.js';
import { PART5_C17A_OPEN, C17A } from './maps/c17a-flags.js';
import { PART6_C18A_OPEN, C18A } from './maps/c18a-flags.js';
import { PART6_C18B_OPEN } from './maps/c18b-flags.js';
import { PART6_C18C_OPEN } from './maps/c18c-flags.js';
import { PART6_C18D_OPEN } from './maps/c18d-flags.js';
import { PART6_C19B_OPEN } from './maps/c19b-flags.js';
import { C19A, PART6_C19A_OPEN } from './maps/c19a-flags.js';
import { C15A } from './maps/c15a-flags.js';

export const SCREEN_FROM = 15; // 第5部 第1章から
export const SCREEN_OLD_TEXT = '新しい冒険の前に、画面を開き直してね';

// 地図・台本の id の 章の 番号（'c15a_beach' → 15。章の ない id は 0）
export const chapterOfId = (id) => Number(/^c(\d+)/.exec(String(id || ''))?.[1] || 0);
// まだ 閉じて いる 章（地図は 入って いるが、台本・魔物は かくして ある）。閉じた 版の 画面は、その 章を「知らない」と 答える
//   ★ 章が ふえたら ここに 1行（開く 時は 旗だけ 変える）
const CHAPTER_OPEN = { 16: PART5_C16A_OPEN, 17: PART5_C17A_OPEN, 18: PART6_C18A_OPEN, 19: PART6_C19A_OPEN };
export const chapterShut = (id) => CHAPTER_OPEN[chapterOfId(id)] === false;
export const knownChapter = (MAPS) => Object.keys(MAPS).reduce((n, id) => (chapterShut(id) ? n : Math.max(n, chapterOfId(id))), 0);
// 章の はじまりの しるし。立つ までは、その 章の 店・場所の 名前（item-sources.js）と 配合の 子（data/companions.js）を 出さない
//   ★ 章が ふえたら ここにも 1行
export const CHAPTER_START = { 15: C15A.start, 16: C16A.start, 17: C17A.start, 18: C18A.start, 19: C19A.start };

// 第6部は 幕ごとに 届ける（章の 番号は 第1章の どの 幕も 18・第2章の どの 幕も 19）→ 2つ目からの 幕も 見分ける（1つ目の 幕は 章の 番号で 分かる）。画面は あいさつで、開いて いる 幕を 1つずつ 送る（c18b: 1 など。client/net.js）
//   番号だけの 画面・旗を 閉じた 版の 画面（c18b: 0）は、前の 幕まで。id は かならず c18b_…・c18c_… で 始める（前からの 人から 始まる 場面は 台本の sceneOf が 返す）
//   ★ 幕が ふえたら ここに 1行。第2章の 第2幕なら c19b（書きわすれても、その 幕を「知らない」に なる だけ）
const ACT_OPEN = { c18b: PART6_C18B_OPEN, c18c: PART6_C18C_OPEN, c18d: PART6_C18D_OPEN, c19b: PART6_C19B_OPEN };
export const SCREEN_ACTS = Object.keys(ACT_OPEN);
export const knownActs = () => Object.fromEntries(SCREEN_ACTS.map((k) => [k, ACT_OPEN[k] ? 1 : 0]));
const actOf = (id) => /^(c(?:1[89]|[2-9]\d)[b-z])_/.exec(String(id || ''))?.[1];

// その 人の 画面が、その 地図・台本を まだ 知らないか
export function screenOld(s, id) {
  if (/^famdun_side/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fdSide; // その 2つ目（1つ目だけ 先に 届けても、古い 画面の 人を 入れない）
  if (/^famdun_race/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fdRace; // 3つ目（レース）も 同じ
  if (/^famdun_my_/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fdMy; // 謎解きの扉
  if (/^famdun_tennis/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fdTennis; // 4つ目（テニス）も 同じ
  if (/^famdun_s/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fdStorm; // 同 ★5（あらしの森）
  if (/^famdun_n/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fdNight; // おいかけっこの森の ★4（夜の遊園地）も 同じ
  if (/^famdun/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fd; // 家族ダンジョン（章の 番号が ない 地図）
  const act = actOf(id); if (act) return !!s?.conn?.web && !s.conn[act]; // 第6部 第2幕から
  const need = chapterOfId(id);
  return need >= SCREEN_FROM && !!s?.conn?.web && !((s.conn.maps || 0) >= need);
}
// その 人の 画面が、今 開いて いる 一番 新しい 所を 知らない 版か（どの 場面・地図か 決まらない 時に 使う: 古い 画面だけに 見えて いる 人に 話した など）
const NEWEST = Math.max(SCREEN_FROM, ...Object.entries(CHAPTER_OPEN).filter(([, open]) => open).map(([n]) => Number(n)));
export const screenBehind = (s) => !!s?.conn?.web && ((s.conn.maps || 0) < NEWEST || SCREEN_ACTS.some((k) => ACT_OPEN[k] && !s.conn[k]));
// 知らせる（ふみなおす たびに 出さない ように 間を あける）
export function tellScreenOld(world, s) {
  const now = world.now();
  if (s.screenOldAt > now - 8000) return;
  s.screenOldAt = now;
  const text = SCREEN_OLD_TEXT.replace('、', '、\n'); // 2行に（1行だと、右の ボタンに 重なる）
  if (s.conn?.note) return world.send(s, { t: 'toast', text, ms: 8000, tap: true });
  // もっと 古い 画面: お知らせは いつも 3びょうほどで 消える → 消えた ところで もう1回（あわせて 6びょうほど）
  world.send(s, { t: 'toast', text, ms: 3200 });
  const conn = s.conn, t = setTimeout(() => { if (s.conn === conn && world.sessions.has(s.id)) world.send(s, { t: 'toast', text, ms: 3200 }); }, 3200);
  t.unref?.();
}
// 新しい 画面の 人へ: 開き直して ほしいのは だれか（リーダーの 画面が 古くて、いっしょの 場面を 始められない 時）
export function tellTheirScreenOld(world, s, who) {
  const now = world.now(), name = who.char?.name;
  if (s.storyHintAt > now - 8000 || !name) return;
  s.storyHintAt = now;
  world.send(s, { t: 'toast', text: `${name}の画面が、古いままだよ。\n開き直してもらおう`, ms: 6000 });
}
