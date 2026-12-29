// パーティーの さそいの 窓（game.js の 'invite'。家族ダンジョンの 鐘は fd-invite.js）
//   ・話・選択・場面・戦い・メニュー・お店・レースの とちゅうでは 出さない。何分 かかっても 待って、終わってから 出す（さそいは なくならない）
//   ・名探偵の 物語の 画面が 出て いる 間も 出さない（game.myst.story）
//   ・出て いる 間に 場面や 戦いが 始まったら いったん しまって、終わってから もう 一度 出す
//   ・つなぎ直しなどで 窓が 画面ごと 消えた 時も、もう 一度 出す（消えた 窓の 答えを 待ち続けない）
//   ・窓は 1つずつ。同じ 人から 何回 来ても 1つ・ちがう 人からは、じゅんばんに
//   ・キャラを えらびなおしたら（しばらく 冒険の 外）、のこりは わすれる（つなぎ直しの 時は サーバーが もう 一度 送って くる）
const AWAY = 60000;
// くらべる 時は wait・confirmBox・now を 入れかえられる（test/party-invite.test.js）
export async function partyInvite(game, m, wait, confirmBox, now = () => performance.now()) {
  const list = (game.asks ||= []);
  const old = list.find((a) => a.sid === m.sid);
  if (old) { old.from = m.from; return; }
  list.push({ sid: m.sid, from: m.from, who: game.lastCharId });
  if (list.length > 1) return; // もう まわって いる 輪が、つづけて 出す
  const quiet = () => game.state === 'field' && !game.battle && !game.busy && !game.menuOpen && !game.fdAsk && !game.race?.live && !game.tennis?.live && !game.myst?.story?.on && !game.script?.running && !document.body.classList.contains('talking');
  const inParty = (a) => (game.party?.members || []).some((x) => x.sid === a.sid); // もう いっしょ
  let out = 0; // out … 冒険の 外に いる 間（たたかいは 外では ない）
  try {
    while (list.length) {
      if (['title', 'login', 'select'].includes(game.state)) { out ||= now(); if (now() - out > AWAY) break; await wait(200); continue; }
      out = 0;
      if (list[0].who !== game.lastCharId || inParty(list[0])) { list.shift(); continue; }
      if (!quiet() || game.input.busy) { await wait(200); continue; }
      await wait(300); // 話の 終わりと 次の 話の 間で 出さない
      if (!quiet() || game.input.busy) continue;
      const a = list[0];
      game.audio.sfx('join');
      const box = confirmBox(game.input, `${a.from}からパーティーのおさそいが来た！\n一緒に冒険する？\n（${a.from}のストーリーを手伝うよ。自分のストーリーは進まないけど、レベルやお金はもらえる）`, '入る！', '今はいい', (x) => game.audio.sfx(x));
      let ok = null, cut = false;
      box.then((v) => { ok = v; });
      while (ok === null && !cut) { await wait(120); if (ok === null) cut = !quiet() || !game.input.busy || box.shown?.() === false; }
      if (cut) { box.close(); await box; continue; }
      list.shift();
      game.net.send({ t: 'party', action: ok ? 'accept' : 'decline', sid: a.sid });
    }
  } finally { list.length = 0; }
}
