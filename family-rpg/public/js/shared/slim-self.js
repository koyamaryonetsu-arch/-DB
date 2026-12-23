// 第137回 T: 'self'（自分の キャラの いまの ようす）を 軽く 送る
//   仲間 100 ＋ 預かり所 200 の セーブは、仲間だけで 1回 150KB ほど。'self' は 戦い・店・台本の たびに 送るので、
//   前に 送った 時から かわって いない 仲間は key（文字）だけに する。画面は 今 もって いる 仲間を そのまま 使う。
//   ・画面が hello で slim: 1 と 言った つなぎだけ（前の 版の 画面には 今までどおり 全部 送る）
//   ・'enter' は いつも 全部（送ったら おぼえなおす）。つなぎなおした 時も 新しい つなぎなので 全部から
//   ・おぼえは つなぎ（conn）ごと: 一覧の 名前 → key → 送った 時の JSON
const LISTS = ['companions', 'storage'];

// サーバー: 送る 形（char は かえない）
export function packSelf(conn, char) {
  if (!conn?.slim) return char;
  const first = conn.sentMates?.id !== char.id;
  const old = first ? {} : conn.sentMates;
  const now = { id: char.id };
  const out = { ...char };
  for (const k of LISTS) {
    const list = char[k];
    if (!Array.isArray(list)) continue;
    const m = (now[k] = new Map());
    out[k] = list.map((e) => {
      const json = JSON.stringify(e);
      const same = typeof e?.key === 'string' && !m.has(e.key) && old[k]?.get(e.key) === json;
      if (typeof e?.key === 'string') m.set(e.key, json);
      return same ? e.key : e;
    });
  }
  conn.sentMates = now;
  return out;
}

// サーバー: 全部 入った 物（'enter'）を 送った。おぼえを その 中みに する
export function noteAll(conn, char) {
  if (!conn?.slim) return;
  conn.sentMates = null;
  packSelf(conn, char);
}

// 画面: もとの 形に もどす（me … 今 もって いる キャラ）。もって いない 仲間が あれば null（全部 もらいなおす）
export function unpackSelf(char, me) {
  if (!char) return char;
  for (const k of LISTS) {
    if (!Array.isArray(char[k]) || !char[k].some((e) => typeof e === 'string')) continue;
    if (me?.id !== char.id) return null;
    const have = new Map((Array.isArray(me[k]) ? me[k] : []).map((e) => [e?.key, e]));
    const list = char[k].map((e) => (typeof e === 'string' ? have.get(e) : e));
    if (list.includes(undefined)) return null;
    char[k] = list;
  }
  return char;
}
