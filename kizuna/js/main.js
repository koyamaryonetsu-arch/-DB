// きずなの紋章 ― はじまり
import { Net } from './client/net.js?v=e633d6df49b5';
import { Game } from './client/game.js?v=e633d6df49b5';
import { readLinkHash } from './client/links.js?v=e633d6df49b5';
import { syncOnSite, confirmAskedServer } from './client/ui/syncui.js?v=e633d6df49b5';

async function boot() {
  // 「連れていく」リンクで 開いた とき（#kizuna=…&server=…）
  readLinkHash();
  const net = await Net.create();
  const game = new Game(net);
  game.start();
  // 「読みこみ中」を 消す（index.html）。始まった しるし（index.html の 小さな script が 見る。第109回）
  document.getElementById('boot')?.remove();
  window.kizunaStarted = true;
  // ひとりで遊ぶサイト: 家族サーバーから とどいた データを 合わせる（#sync=…）
  if (net.mode !== 'server') {
    syncOnSite(game).catch((e) => console.error(e)).finally(() => confirmAskedServer(game));
  }
  // 読みこみ直しの しるしを 消す（ひとりで遊ぶサイトを 新しくした 直後の ため）
  try { sessionStorage.removeItem('kizuna_reload'); } catch { /* */ }
}

boot().catch((e) => {
  console.error(e);
  document.getElementById('boot')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;background:#05071a;padding:2em;text-align:center">読み込みに失敗しました。<br>ページを読み込み直してね。<br><small>${String(e.message || e)}</small></div>`);
});
