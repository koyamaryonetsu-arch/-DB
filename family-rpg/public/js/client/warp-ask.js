// リーダーが 飛んだ・洞窟から 出た 時の「一緒に行く？」の 窓（game.js の 'warpAsk'。きまりは shared/world/warp-ask.js）
//   ・話・場面・戦い・メニュー・お店・ほかの 窓（さそい・鐘・一緒に乗る？）の 間は 出さず、終わってから 出す
//   ・出て いる 間に 場面や 戦いが 始まったら いったん しまって、もう 一度 出す（つなぎ直しで 消えた 時も）
//   ・リーダーが もう 一度 飛んだら、新しい 行き先の 窓に かわる。20秒 答えなければ 残る
export const OPEN_MS = 20000;
// くらべる 時は wait・confirmBox・toast・now を 入れかえられる（test/warp-ask.test.js）
export async function warpAsk(game, m, wait, confirmBox, toast, now = () => performance.now()) {
  if (game.warpQ?.id === m.id) return; // つなぎ直しで もう 一度 来た
  game.warpQ = { id: m.id, text: m.text, who: game.lastCharId };
  if (game.warpRun) return;
  game.warpRun = true;
  const quiet = () => game.state === 'field' && !game.battle && !game.busy && !game.menuOpen && !game.fdAsk && !game.script?.running && !document.body.classList.contains('talking');
  try {
    while (game.warpQ) {
      const a = game.warpQ;
      if (a.who !== game.lastCharId) break;
      if (!quiet() || game.input.busy) { await wait(200); continue; }
      await wait(300); // 話の 終わりと 次の 話の 間で 出さない
      if (game.warpQ !== a || !quiet() || game.input.busy) continue;
      game.audio.sfx('join');
      const box = confirmBox(game.input, a.text, 'ついていく', '残る', (x) => game.audio.sfx(x));
      const end = now() + OPEN_MS;
      let ok = null, cut = '';
      box.then((v) => { ok = v; });
      game.warpBox = box;
      while (ok === null && !cut) { await wait(120); if (ok === null) cut = game.warpQ !== a ? 'gone' : !quiet() || !game.input.busy || box.shown?.() === false ? 'busy' : now() > end ? 'late' : ''; }
      game.warpBox = null;
      if (cut) { box.close(); await box; if (cut !== 'late') continue; }
      if (game.warpQ !== a) continue; // 答える 前に 消えた・かわった
      game.warpQ = null;
      const yes = !cut && !!ok;
      game.follow = yes;
      game.net.send({ t: 'warpAns', id: a.id, yes });
      if (!yes) toast(cut ? '答えがなかったので、その場に残った' : 'その場に残った');
    }
  } finally { game.warpQ = null; game.warpRun = false; }
}
// 窓を 消す（リーダーが 切れた・ぬけた・かわった・空の「一緒に乗る？」に かわった）
export function warpAskEnd(game, id = null) {
  if (!game.warpQ || (id && game.warpQ.id !== id)) return;
  game.warpQ = null;
  game.warpBox?.close();
}
