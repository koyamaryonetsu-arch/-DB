// ほかの プレイヤーの 見える いち（client/field.js）。通信の ゆれを ならして、同じ 速さで 歩いて 見える ように する。DOM を 使わない（test/smooth-party.test.js）
//   前は「さいごに とどいた 所へ、近い ほど ゆっくり 寄る」だった。0.1びょうごとに 速い・おそいを くり返して、家の 中の 回線でも カクカクした。
//   今は: とどいた 点を ならべて、少し 前（ふつう 0.15〜0.25びょう）の 所を 点と 点の 間で うめて 出す。
// ・点の 時刻（at）… 歩いた 人の 画面の 時計。move に つけて 送り、サーバーは そのまま 配る。前の 版の 画面・サーバーの 時は なし → とどいた 時刻で
// ・どれだけ 前を 出すか（off）… 「次の 点が とどいた 時に、前の 点が どれだけ 古かったか」の 大きい ほう（9わり）。回線が よければ 短く、ゆれると 長く。
//   たまに 長く 止まる 分には 合わせない（その 時は 止まって 見え、あとから 少し 速く 追いつく）
const KEEP = 40, OFF_MAX = 520; // おぼえる 点の 数・いちばん 前（ms）
const FAST = 1.3, SLOW = 0.85; // 追いつく・おくれる 時の 速さの はば
const STEP = 100; // 歩いて いる 間に 送る 間（field.js の moveTimer）
export const JUMP = 4; // これより 遠くへ とんだら、すべらせずに すぐ うつす（マス）

export const newPos = (x, y) => ({ buf: [], need: [], off: 0, play: 0, x, y });

const offOf = (need) => { const l = need.slice().sort((a, b) => a - b); return l[Math.floor((l.length - 1) * 0.9)]; };

// 点が とどいた。o.sm … newPos()。p … { x, y, at?, dir, mv, vh }・now … この 画面の 時計（ms）
export function notePos(o, p, now) {
  const s = o.sm || (o.sm = newPos(p.x, p.y)), L = s.buf[s.buf.length - 1];
  const own = Number.isFinite(p.at), near = L && Math.hypot(p.x - L.x, p.y - L.y);
  // 同じ 時刻・同じ 所: 新しい 点では ない（止まって いる・まだ 次が とどいて いない）
  if (L && near < 1e-6 && (own ? p.at === L.at : !p.mv === !L.mv)) { L.dir = p.dir; L.mv = p.mv; L.vh = p.vh; return; }
  let t = own ? p.at : now;
  // サーバーが うつした（出入り口・台本 など。時刻が そのまま）
  const moved = own && L && p.at === L.at;
  if (moved) t = L.t + STEP;
  const q = { t, now, own, at: p.at, x: p.x, y: p.y, dir: p.dir, mv: p.mv, vh: p.vh };
  // とんだ（ルーラ・階だん・台本）: 1びょうに 16マス より 速い（いちばん 速い 空の 旅でも 14マス ほど）。止まって いた 後は 1回分の 間で みる
  const fast = L && near > JUMP && near / (L.mv ? Math.min(400, Math.max(STEP, t - L.t)) : STEP) > 0.016;
  // 時計が かわった（開き直した・別の 機械に かわった・スマホが ねて いた）
  const anew = !L || t < L.t || own !== L.own || Math.abs(now - t - (L.now - L.t)) > 3000;
  if (anew || fast) { // はじめて・時計が かわった・とんだ: すぐ そこへ
    if (anew) { s.need = []; s.off = now - t + 150; }
    s.buf = [q]; s.play = t;
    return;
  }
  // 止まって いた 後の 歩きだし: 点の 間が あいて いても、ゆっくり すべらせない（歩きだす 前の 所を 足す）
  if (!L.mv && t - L.t > STEP * 1.6) { s.buf.push({ ...L, t: t - STEP, now }); if (s.play >= L.t) s.play = Math.max(s.play, Math.min(t - STEP, now - s.off)); }
  else if (!moved) { s.need.push(now - L.t); if (s.need.length > KEEP) s.need.shift(); s.off = Math.min(offOf(s.need) + 8, OFF_MAX + Math.min(...s.need)); }
  s.buf.push(q);
  if (s.buf.length > KEEP) s.buf.shift();
}

// 1フレーム: o.x・o.y・o.dir・o.moving・o.vh を きめる。動いたら true
export function stepPos(o, now, dt) {
  const s = o.sm, b = s?.buf;
  if (!b?.length) return false;
  const end = b[b.length - 1].t, want = now - s.off, late = want - s.play - dt;
  // 時計は 同じ 速さで 進める。ずれたら 少しだけ 速く・おそく（大きく おくれた 時は もっと 速く）
  const r = Math.max(SLOW, Math.min(late > 700 ? 3 : FAST, 1 + (Math.abs(late) < 12 ? 0 : late / 400)));
  s.play = late > 1200 ? Math.min(end, want) : Math.min(end, s.play + dt * r); // 画面を 消して いた・長く 切れた: 古い 道は たどらず、すぐ 今の 所へ
  while (b.length > 2 && b[1].t <= s.play) b.shift();
  const A = b[0], B = b[1], k = B ? Math.max(0, Math.min(1, (s.play - A.t) / Math.max(1, B.t - A.t))) : 0;
  const x = B ? A.x + (B.x - A.x) * k : A.x, y = B ? A.y + (B.y - A.y) * k : A.y;
  const go = Math.hypot(x - o.x, y - o.y), q = B && k > 0 ? B : A;
  o.x = x; o.y = y;
  o.dir = q.dir;
  // 絵の 足: 点が 切れて 止まって 見える 間（0.12びょう まで）は 歩いた まま
  s.still = go > 1e-4 ? 0 : (s.still || 0) + dt;
  o.moving = !!q.mv && (s.still < 120 || s.play < end);
  o.vh = q.vh || null;
  return go > 1e-4;
}
