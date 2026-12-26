// 家族ダンジョンの 練習中の 小さな 札（画面の すみに いつも）。サーバーの 'self'・'enter' の prac で 出す・消す（横から見る 冒険・レース・戦いの 上にも）
//   左の ふちの たて書き（上の 数字・下の ボタンと 重ならない 所）。さわれない
const CSS = `
.prac-tag{position:absolute;z-index:70;left:0;top:44%;transform:translateY(-50%);pointer-events:none;writing-mode:vertical-rl;padding:7px 2px 6px calc(2px + var(--safe-l,0px));border-radius:0 8px 8px 0;font-size:13px;line-height:1.35;letter-spacing:.12em;color:#fff;background:rgba(20,96,92,.88);border:1px solid rgba(255,255,255,.75);border-left:0;white-space:nowrap}
@media (orientation:portrait){.prac-tag{top:25%}}`;
let el = null;
export function pracTag(on) {
  if (!on) { if (el) el.remove(); el = null; return; }
  if (el?.isConnected) return;
  el = document.createElement('div');
  el.className = 'prac-tag'; el.textContent = '練習';
  const st = document.createElement('style'); st.textContent = CSS; el.append(st);
  (document.getElementById('app') || document.body).append(el);
}
