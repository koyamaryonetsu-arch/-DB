// 家族ダンジョンの 鐘「わいわいの門で呼んでいるよ。行く？」の 窓（game.js の 'invite' の fd）
//   ・窓は 1つだけ（何回 鳴らされても 重ならない）
//   ・話・場面・戦い・メニュー・お店の とちゅうでは 出さない。終わってから出す。出して いる 間に 場面や 戦いが 始まったら いったん しまう
//   ・つなぎ直しなどで 窓が 画面ごと 消えた 時も、もう 一度 出す
//   ・答えには 鳴らした 人の sid（fd）を つける … ほかの 人の パーティーの さそいには ひびかない
//   ・2分 たっても 出せない・3分 答えが ない 時は、もう 出さない（サーバーへ 'late' … また 鳴らせば 出る）
import { FD_LOBBY } from '../shared/data/family-dungeon.js';

const WAIT = 120000, OPEN = 180000;
// くらべる 時は wait・confirmBox・now を 入れかえられる（test/fd-invite.test.js）
export async function fdInvite(game, m, wait, confirmBox, now = () => performance.now()) {
  if (game.fdAsk) { game.fdNext = m; return; }
  let until = now() + WAIT;
  const quiet = () => game.state === 'field' && !game.battle && !game.busy && !game.menuOpen && !game.script?.running && !game.race?.live && !game.tennis?.live && !document.body.classList.contains('talking');
  // 待って いる 間に 来た 鐘: 同じ 人なら そのまま・ちがう 人なら（前の 鐘は もう 切れて いる）入れかえる
  const swap = () => { const n = game.fdNext; game.fdNext = null; if (!n || n.sid === m.sid) return false; m = n; until = now() + WAIT; return true; };
  const reply = (action) => game.net.send({ t: 'party', action, fd: m.sid });
  game.fdAsk = true; game.fdNext = null;
  try {
    while ((swap() || now() < until) && game.field?.mapId !== FD_LOBBY) {
      if (game.race?.live || game.tennis?.live) until = Math.max(until, now() + 20000); // 練習の レース中に 呼ばれた: 終わって から 出す
      if (!quiet() || game.input.busy) { await wait(200); continue; }
      await wait(300); // 話の 終わりと 次の 話の 間で 出さない
      if (!quiet() || game.input.busy) continue;
      game.audio.sfx('join');
      const box = confirmBox(game.input, `カラーン、コローン…！\n${m.from}が、わいわいの門で呼んでいるよ。\n行く？${m.note ? `\n（${m.note}）` : ''}`, '行く！', '今はいい', (x) => game.audio.sfx(x));
      const end = now() + OPEN;
      let ok = null, cut = '';
      box.then((v) => { ok = v; });
      while (ok === null && !cut) { await wait(120); if (ok === null) cut = !quiet() || !game.input.busy || box.shown?.() === false || swap() ? 'busy' : now() > end ? 'late' : ''; }
      if (cut) { box.close(); await box; if (cut === 'late') break; continue; }
      reply(ok ? 'accept' : 'decline');
      return;
    }
    reply('late');
  } finally { game.fdAsk = false; }
}
