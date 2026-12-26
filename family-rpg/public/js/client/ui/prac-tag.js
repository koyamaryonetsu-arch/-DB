// 家族ダンジョンの 練習中の 小さな 札（画面の すみに いつも）。サーバーの 'self'・'enter' の prac で 出す・消す（横から見る 冒険・レース・戦いの 上にも）
//   さわれない（下の ボタンの じゃまを しない）
const CSS = `
.prac-tag{position:absolute;z-index:70;left:50%;bottom:calc(6px + var(--safe-b,0px));transform:translateX(-50%);pointer-events:none;padding:1px 12px 2px;border-radius:999px;font-size:13px;line-height:1.5;letter-spacing:.12em;text-indent:.12em;color:#fff;background:rgba(20,96,92,.88);border:1px solid rgba(255,255,255,.75);white-space:nowrap}`;
let el = null;
export function pracTag(on) {
  if (!on) { if (el) el.remove(); el = null; return; }
  if (el?.isConnected) return;
  el = document.createElement('div');
  el.className = 'prac-tag'; el.textContent = '練習';
  const st = document.createElement('style'); st.textContent = CSS; el.append(st);
  (document.getElementById('app') || document.body).append(el);
}
