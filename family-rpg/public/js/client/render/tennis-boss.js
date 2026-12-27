// テニスの ボス 5体の 絵。体を 部品（頭・うで・ラケット・しっぽ など）に 分けて 1回だけ かき、動きは 部品を 回して 作る
//   pose … 'idle' 待つ・'move' 動く・'hurt' 当たった・'dizzy' 目を 回す・'down' 倒れる・'win' 勝った
//     打つ 前（u 0→1 で ためて、1で 打つ 所）: 'wind' ふつう・'high' 高い 球・'curve' 曲がる 球・'split' 分身の 球・'big' 大技
//     'hit' … ふりぬき（u 0→1。from: 'high' などを わたすと、その ためから つながる）
export const BOSSES = [null, { id: 'horn', name: '岩角のドルガン' }, { id: 'crab', name: '鬼甲羅のガザン' }, { id: 'mask', name: '月影のネムラ' }, { id: 'tusk', name: '氷牙のグラモス' }, { id: 'lion', name: '天輪のレグナード' }];
export const BOSS_TALL = 8; // 高さ（マス）の めやす
export function warmBoss() { return true; } // 部品の 絵を 先に 作る。できたら true
export function drawBoss(ctx, V, { star = 1, x = 0, y = 12, t = 0, pose = 'idle', u = 0 } = {}) {
  const [X, Y, k] = V.pt(x, y), H = 7 * k; ctx.save(); ctx.translate(X, Y + (pose === 'down' ? H * 0.5 * u : Math.sin(t / 400) * 0.1 * k));
  ctx.fillStyle = ['', '#8a6a48', '#c0483c', '#5a3c8a', '#6a94bc', '#c89a3c'][star]; ctx.beginPath(); ctx.ellipse(0, -H / 2, H * 0.45, H / 2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(k)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(pose, 0, -H / 2); ctx.fillText(u.toFixed(1), 0, -H / 2 + k);
  ctx.restore();
}
