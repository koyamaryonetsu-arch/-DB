// とどいた パーティーの さそい（セッションの 中だけ。セーブしない）
//   s.invitedBy … いちばん 新しい さそい・s.invitedOld … 答えを まだ もらって いない、ちがう 人からの 前の さそい
//   s.fdCall … 家族ダンジョンの 鐘（world/family-dungeon.js）。よその パーティーの 人を 呼ぶ 時の さそいは s.fdCall.inv（上の 2つとは まぜない）
const MAX = 8;
export function addInvite(s, inv) {
  const old = [...(s.invitedOld || []), ...(s.invitedBy ? [s.invitedBy] : [])];
  s.invitedOld = old.filter((v) => v.sid !== inv.sid).slice(-MAX);
  s.invitedBy = inv;
}
// この 答えは 鐘の 窓の 物か（fd … 鳴らした 人の sid）。前の 版の 画面は fd も sid も 送らないので、鐘を 待って いる 間なら 鐘の 答え
export const forBell = (s, msg) => (msg.fd ? s.fdCall?.sid === msg.fd : !msg.sid && !!s.fdCall);
// 答えた さそいを 取り出す（どの 窓の 答えも、その 窓の 人の さそいにだけ）。sid が ない 時（前の 版の 画面）は いちばん 新しい 物
export function takeInvite(s, { sid, fd }) {
  if (forBell(s, { sid, fd })) { const inv = s.fdCall.inv || null; s.fdCall.inv = null; return inv; }
  if (fd) return null; // もう 切れた 鐘
  if (sid && s.invitedBy?.sid !== sid) {
    const old = (s.invitedOld || []).find((v) => v.sid === sid) || null;
    if (old) s.invitedOld = s.invitedOld.filter((v) => v !== old);
    return old;
  }
  const inv = s.invitedBy;
  s.invitedBy = null;
  return inv;
}
// その 人の パーティーに 入った: 同じ 人からの さそいは もう いらない
export function dropInvite(s, sid) {
  if (s.invitedBy?.sid === sid) s.invitedBy = null;
  if (s.invitedOld) s.invitedOld = s.invitedOld.filter((v) => v.sid !== sid);
}
export const invitesOf = (s) => [...(s.invitedOld || []), ...(s.invitedBy ? [s.invitedBy] : [])];
