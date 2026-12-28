// 画面の 手が あいたら、サーバーに 1回 教える（'calmAsk' → 'calm'。world/recruit-share.js の checkBefriendWait）
//   メニュー・装備・地図・チャット・「職業と装備」などの 窓は、開いて いるか サーバーから 見えない。
//   その 裏に「仲間に するか」の 窓が 出て、見えない 方に 答えて しまわない ように、閉じるまで 待つ
const typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
// 画面を おおう 物（窓の 仕組みを 通らない 物も）
const covered = () => !!document.querySelector('#ui .panel, #ui .modal-back, #ui .win.choice');
export const calmNow = (g) => g.state === 'field' && !g.battle && !g.busy && !g.menuOpen && !g.battleClosing && !g.input.busy && !g.fdAsk && !g.warpBox && !g.fdKit?.w
  && !g.race?.live && !g.tennis?.live && !g.script?.running && !document.body.classList.contains('talking') && !typing() && !covered();
export async function calmAsk(g, wait, now = calmNow) {
  if (g.calmRun) return; // もう 待って いる
  g.calmRun = true;
  try {
    for (;;) {
      if (['title', 'login', 'select'].includes(g.state)) return; // もどったら、サーバーが また たのむ
      if (now(g)) {
        await wait(300); // 窓と 窓の 間で 教えない
        if (now(g)) { g.net.send({ t: 'calm' }); return; }
      }
      await wait(200);
    }
  } finally { g.calmRun = false; }
}
