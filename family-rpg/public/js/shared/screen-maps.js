// 画面の 版が 古い 人を、その 画面の 知らない 章の 地図へ 入れない（入ると 画面が 固まる）
// ・画面は はじめの あいさつ（hello）で、知って いる いちばん 新しい 章の 番号を 送る（maps: 15 など。client/net.js）。
//   地図の id から 自動で 数えるので、章が ふえても 書きたさなくて よい
// ・番号の ない あいさつ ＝ 第5部より 前の 画面。家族サーバー（server/main.js の conn.web）だけで 見る
//   （ひとりモードは 画面と サーバーが いつも 同じ 版。テストの 世界も 見ない）
// ・入れないだけで、データは なにも かえない
export const SCREEN_FROM = 15; // 第5部 第1章から
export const SCREEN_OLD_TEXT = '新しい冒険の前に、画面を開き直してね';

// 地図・台本の id の 章の 番号（'c15a_beach' → 15。章の ない id は 0）
export const chapterOfId = (id) => Number(/^c(\d+)/.exec(String(id || ''))?.[1] || 0);
export const knownChapter = (MAPS) => Object.keys(MAPS).reduce((n, id) => Math.max(n, chapterOfId(id)), 0);

// その 人の 画面が、その 地図・台本を まだ 知らないか
export function screenOld(s, id) {
  if (/^famdun_side/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fdSide; // その 2つ目（1つ目だけ 先に 届けても、古い 画面の 人を 入れない）
  if (/^famdun/.test(String(id || ''))) return !!s?.conn?.web && !s.conn.fd; // 家族ダンジョン（章の 番号が ない 地図）
  const need = chapterOfId(id);
  return need >= SCREEN_FROM && !!s?.conn?.web && !((s.conn.maps || 0) >= need);
}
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
