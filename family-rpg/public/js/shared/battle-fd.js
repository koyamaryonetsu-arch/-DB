// 家族ダンジョンの 主「チョロマル」の 戦い（battle.js から 短い よびだしで。ほかの 戦いは かわらない）
//   1. はじめ … つかまった おどろきで 目を 回して いる（weak ミリ秒。動かない・ダメージ 1.5倍）。部屋で がんばるほど 長い
//   2. 1回目の 戦い（flee）… 体力が 半分に なると「にげた！」で 終わる（勝ち）。2回目は その 続きの 体力から
//      負けて もう一度の 時も、減った 体力の まま（left）
//   だれかが 選んで いる 間も 止めない（家族の 戦いの 今の きまり）
const WEAK_K = 1.5;
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });

export function setupFd(b, { weak = 5000, flee = false, left = null } = {}) {
  // ★3は 2体（どちらかが 半分に なると、2体とも にげる）
  for (const [i, e] of b.enemies.entries()) {
    hide(e, 'fd', { weak, flee, gone: false });
    if (!flee) e.hp = Math.max(1, Math.ceil(e.maxHp / 2));
    if (left?.[i]) e.hp = Math.max(1, Math.min(e.hp, Math.ceil(e.maxHp * left[i]))); // 負けた あとの もう一度
    e.atb = 0;
  }
  b.emit({ t: 'msg', lines: [`${b.enemies.map((e) => e.name).join('と')}は、目を回している！`, '今のうちに、みんなで攻撃だ！'] });
}
// ゲージが たまるか（目を 回して いる 間は たまらない。battle.js の advance）
export function fdHeld(b, c, dt, pub) {
  const f = c.fd;
  if (!f || f.weak <= 0) return false;
  f.weak -= dt;
  if (f.weak <= 0) { f.weak = 0; b.emit({ t: 'msg', lines: [`${c.name}は、元気になった！`], upd: [pub(c)] }); }
  return true;
}
// 受ける ダメージ（damageCore）
export function fdDamage(t, dmg) {
  const f = t.fd;
  if (!f || dmg <= 0) return dmg;
  if (f.weak > 0) dmg = Math.round(dmg * WEAK_K);
  if (f.flee) dmg = Math.min(dmg, Math.max(1, t.hp - Math.ceil(t.maxHp / 2)));
  return dmg;
}
// 体力が 半分（checkPhase）
export function fdPhase(b, t, ev) {
  const f = t.fd;
  if (!f?.flee || f.gone || b.pendingEnd || t.hp > Math.ceil(t.maxHp / 2)) return;
  for (const e of b.enemies) if (e.fd) e.fd.gone = true;
  (ev.postLines = ev.postLines || []).push(`${b.enemies.map((e) => e.name).join('と')}は、くるりと回って…`, 'にげた！');
  b.pendingEnd = { outcome: 'win' };
  b.queue = [];
}
export const fdPub = (c) => (c.fd ? { fdDizzy: c.fd.weak > 0 ? 1 : 0 } : {});
