
import { Net } from './client/net.js?v=9507974a6014';
import { Game } from './client/game.js?v=9507974a6014';
import { readLinkHash } from './client/links.js?v=9507974a6014';
import { syncOnSite, confirmAskedServer } from './client/ui/syncui.js?v=9507974a6014';

async function boot() {

readLinkHash();
const net = await Net.create();
const game = new Game(net);
game.start();

document.getElementById('boot')?.remove();
window.kizunaStarted = true;

if (net.mode !== 'server') {
syncOnSite(game).catch((e) => console.error(e)).finally(() => confirmAskedServer(game));
}

try { sessionStorage.removeItem('kizuna_reload'); } catch { /* */ }
}

boot().catch((e) => {
console.error(e);
document.getElementById('boot')?.remove();
document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;background:#05071a;padding:2em;text-align:center">読み込みに失敗しました。<br>ページを読み込み直してね。<br><small>${String(e.message || e)}</small></div>`);
});
