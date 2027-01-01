// レースで 使う 看板技の 働き（形 10種類。職業 → 形・色・名前は data/job-signs.js）。ゲージが たまった 時に 1回
//   自分に かかる 物は、使った 画面で すぐ。飛ぶ 物・落ちる 物は「いつ・どこから・どう 動く」だけで きまる（entAt）ので、どの 画面でも 同じ 所に ある
//   当たったかは、当てられた 人の 画面が 決める（相手役と ボスは サーバー）。守り・当たった すぐ あとは 当たらない
//   物 ent: { id, by, k, t0 当たり 始め, t1 終わり, t … 投げた 時, s, x, v, tx 横の ねらい, rx 横の 半分, rs たての 半分, kind 'spin' 回って 止まる | 'slow' おそく なる, hue, f 形 }
export const RACE_FORMS = {
  rush: { t: '突進', line: '大きく加速。ぶつかった相手をはじき飛ばす' },
  combo: { t: '連撃', line: '加速しながら、すぐ前へ3回切りつける' },
  sweep: { t: 'なぎ払い', line: '自分のまわりの相手を、まとめてはじく' },
  shot: { t: '飛び道具', line: '前の相手をねらって、まっすぐ飛ばす' },
  storm: { t: '広範囲', line: '前を走る全員の足もとに降りそそぐ' },
  drop: { t: '落下', line: '先頭とすぐ前の相手に、大きな一撃を落とす' },
  stop: { t: '足止め', line: '前の2人をおそくする。先頭なら後ろへわな' },
  heal: { t: '立て直し', line: 'すぐ立ち直り、離されているほど長く加速' },
  guard: { t: '守り', line: '5秒間、妨害を受けない。はね返すと加速' },
  cheer: { t: '鼓舞', line: '8秒間、最高の速さが上がる' },
};
export const BOLT_V = 34, HOLD_S = 2.4, WARD_S = 20; // WARD_S … 伝説・幻の 技の 守り（1回 防ぐと 消える。使わなくても この 秒で 消える）
// ボスは、少し 後ろ（BOSS_BACK m まで）に いても ねらえる（先へ 出た 人も 手伝える）。飛び道具は 後ろへ 飛ぶ
export const BOSS_BACK = 80;
// 使った 時の 物（T … 段の 効き目 data/job-tier.js の tierFx(職業)。一回り 大きく・足止めは 長く）。m … { i 番, n 何回目, form, t 今（サーバーの 時こく）, s, x, v, foes … 前の 相手 [[番, s, x]…]（近い じゅん。先頭なら 空） }
export function entsOf(m, w, hue = 'gold', T = null) { const l = plain(m, w, hue), z = T?.race || 1; return z > 1 ? l.map((e) => ({ ...e, z, rx: e.rx * z, rs: e.rs * z, ...(e.kind === 'slow' ? { hold: HOLD_S * z } : null) })) : l; }
function plain({ i, n, form, t, s, x, v, foes = [] }, w, hue) {
  const mk = (j, o) => ({ id: `${i}_${n}_${j}`, by: i, f: form, hue, t, x, v, rx: 1.7, rs: 2.6, kind: 'spin', ...o }), near = foes[0], top = foes[foes.length - 1];
  switch (form) {
    case 'shot': return [mk(0, { k: 'bolt', t0: t, t1: t + 3000, s: s + 4, v: near && near[1] < s ? v - BOLT_V * 0.9 : v + BOLT_V, tx: near ? near[2] : x })];
    case 'combo': return [0, 1, 2].map((j) => mk(j, { k: 'slash', t0: t + j * 420, t1: t + j * 420 + 260, s: s + 6, rx: 2.6, rs: 5 }));
    case 'sweep': return [mk(0, { k: 'ring', t0: t + 120, t1: t + 620, s, rx: w * 2 + 3, rs: 13 })];
    case 'storm': return foes.slice(0, 5).concat(foes.length ? [] : [[-1, s + 40, 0]]).flatMap((q, j) => [0, 1].map((o) => mk(j * 2 + o, { k: 'sky', t0: t + 1100 + j * 90, t1: t + 1350 + j * 90, s: q[1] + (o ? 6 : 0), x: o ? -Math.sign(q[2] || 1) * w * 0.55 : q[2], rx: 2.3, rs: 3.4 })));
    case 'drop': return (top ? (near === top ? [top] : [top, near]) : [[-1, s + 45, 0]]).map((q, j) => mk(j, { k: 'sky', big: 1, t0: t + 1300 + j * 150, t1: t + 1650 + j * 150, s: q[1], x: q[2], rx: 3.8, rs: 5.5 }));
    case 'stop': return foes.length ? foes.slice(0, 2).map((q, j) => mk(j, { k: 'hold', t0: t + 500, t1: t + 900, to: q[0], s: q[1], x: q[2], kind: 'slow' })) : [0, 1, 2].map((j) => mk(j, { k: 'trap', t0: t + 200, t1: t + 14000, s: s - 6 - j * 8, x: Math.max(-w + 1, Math.min(w - 1, x + [0, -3.6, 3.6][j])), v: 0, rs: 2 }));
    default: return [];
  }
}
// ある 時こくの 居場所
export function entAt(e, t) {
  const d = Math.max(0, t - e.t) / 1000, u = e.tx === undefined ? 0 : Math.min(1, d / 0.7);
  return { s: e.s + e.v * d, x: e.x + (e.tx === undefined ? 0 : (e.tx - e.x) * u * u * (3 - 2 * u)) };
}
// その 人（番 i・s・x・高さ y）に 当たって いるか。as … 見て いる 人の 番（自分の 物は 当たらない）
export function entHits(e, t, i, r) {
  if (e.by === i || e.dead || t < e.t0 || t > e.t1) return false;
  if (e.k === 'hold') return e.to === i;
  if ((e.k === 'ring' || e.k === 'trap' || e.k === 'sky') && r.y > 1.5) return false; // とんで いれば かわせる
  const p = entAt(e, t); return Math.abs(p.s - r.s) < e.rs && Math.abs(p.x - r.x) < e.rx;
}
// 使った 人 自身に かかる 物。gap … 1つ 前の 人までの 間（m）
//   T … 段の 効き目: 長さが race 倍・加速が again 秒 のびる・ゲージが keep だけ 残る・ward … 次の 妨害を 1回 防ぐ
export function selfSkill(r, form, gap = 0, T = null) {
  const z = T?.race || 1; r.gauge = T?.keep || 0; if (T?.ward) r.ward = WARD_S;
  const up = (s) => { r.boost = Math.max(r.boost, s * z + (T?.again || 0)); };
  if (form === 'rush') { up(2.1); r.ram = 2.1 * z; } else if (form === 'combo') up(1.3); else if (form === 'heal') { r.spin = r.slow = 0; r.safe = Math.max(r.safe, 2.5); up(1.4 + Math.min(1.1, gap / 110)); } else if (form === 'guard') { r.guard = 5 * z; up(0.5); } else if (form === 'cheer') { r.cheer = 8 * z; up(0.8); } else up(form === 'drop' ? 0.75 : 0.45);
}
