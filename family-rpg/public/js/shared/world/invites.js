// とどいた パーティーの さそい（セッションの 中だけ。セーブしない）
//   s.invitedBy … いちばん 新しい さそい（家族ダンジョンの 鐘も ここ）・s.invitedOld … 答えを まだ もらって いない、ちがう 人からの 前の さそい
const MAX = 8;
// inv が null … 鐘で 同じ パーティーの 人を 呼ぶ 時（前の さそいは old へ）
export function addInvite(s, inv) {
  const old = [...(s.invitedOld || []), ...(s.invitedBy && !s.fdCall ? [s.invitedBy] : [])];
  s.invitedOld = old.filter((v) => v.sid !== inv?.sid).slice(-MAX);
  s.invitedBy = inv;
}
// 答えた さそいを 取り出す。sid が ない 時（前の 版の 画面・鐘）は いちばん 新しい 物
export function takeInvite(s, sid) {
  if (sid && s.invitedBy?.sid !== sid) {
    const old = (s.invitedOld || []).find((v) => v.sid === sid) || null;
    if (old) s.invitedOld = s.invitedOld.filter((v) => v !== old);
    return old;
  }
  const inv = s.invitedBy;
  s.invitedBy = null;
  return inv;
}
export const invitesOf = (s) => [...(s.invitedOld || []), ...(s.invitedBy ? [s.invitedBy] : [])];
