// 家族サーバーと、スマホだけの ひとりモード（offline.js）の キャラの データを 合わせる（画面の がわ）
//
// ・家族サーバー: 「#sync=…」の リンクで とどいた データを、合言葉の あとで 合わせる（syncOnServer）
// ・ひとりモード: 「家族サーバーで遊ぶ」で、この スマホで 進んだ キャラを 持っていく
// どちらで 遊んだ ぶんも なくならない ように、合わせかたは shared/world/sync.js・merge.js
// （ひとりで遊ぶサイト（GitHub Pages）は やめたので、家族サーバーから サイトへ 行く 動きは ない）
import { el, toast, confirmBox, askText } from './dom.js';
import { downReason, DOWN_TEXT } from '../downreason.js';
import {
  familyServer, setFamilyServer, normalizeServer, isHomeAddress, takeAskServer, pendingSync, clearPendingSync, syncLink,
} from '../links.js';

// サーバー（家族サーバー・この ブラウザ）に たのんで、返事を まつ
export function request(game, msg, want, ms = 15000) {
  return new Promise((resolve) => {
    const w = (m) => {
      if (m.t !== want) return false;
      game.waiters.delete(w);
      clearTimeout(timer);
      resolve(m);
      return true;
    };
    const timer = setTimeout(() => {
      game.waiters.delete(w);
      resolve({ t: want, ok: false, timeout: true, text: '通信が遅れています' });
    }, ms);
    game.waiters.add(w);
    game.net.send(msg);
  });
}

// 「合わせています…」の まく（うまく いかない ときの ボタンつき）
function overlay(text, fallback) {
  document.querySelector('.sync-cover')?.remove();
  const box = el('div', { class: 'win col', style: { maxWidth: 'min(90vw, 460px)', gap: '0.6em', textAlign: 'center' } },
    el('div', { class: 'gold', text: '🔄 データを合わせています' }),
    el('div', { class: 'small', text }));
  const cover = el('div', { class: 'sync-cover' }, box);
  if (fallback) {
    const btn = el('button', { class: 'btn', text: fallback.label, onclick: fallback.run });
    btn.hidden = true;
    box.append(btn);
    setTimeout(() => { btn.hidden = false; }, 6000);
  }
  document.getElementById('app').append(cover);
  return cover;
}

function showLines(lines, ms = 7000) {
  if (lines?.length) toast(lines.join('\n'), ms);
}

// 家族サーバーは 動いているか（https の アドレス（Tailscale Funnel など）の ときだけ しらべられる）
// もどりち: true（動いている）/ false（お休み中）/ null（しらべられない: 家の Wi-Fi の http の アドレス）
export async function familyServerUp(url = familyServer()) {
  if (!/^https:\/\//i.test(url || '')) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3500);
    const r = await fetch(`${url}/api/info`, { cache: 'no-store', signal: ctrl.signal });
    clearTimeout(t);
    const j = await r.json();
    return !!(j && j.app === 'kizuna' && j.server);
  } catch {
    return false;
  }
}

// 家族サーバーの ページで、サーバーに つながらない ときの あんない
export function showServerDown(game, on) {
  const old = document.querySelector('.server-down');
  if (!on) {
    old?.remove();
    return;
  }
  if (old) return;
  // どこで 止まっているか（家の PC まで とどかない／PC には とどくが 家族サーバーが 動いていない）は、しらべてから 書きかえる
  const why = el('div', { class: 'small', text: DOWN_TEXT.unknown });
  const box = el('div', { class: 'win server-down col' },
    el('div', { class: 'gold', text: '家族サーバーにつながりません' }),
    why,
    el('div', { class: 'row', style: { gap: '0.5em', flexWrap: 'wrap' } },
      el('button', { class: 'btn primary', text: 'もう一度つなぐ', onclick: () => location.reload() })),
    el('div', { class: 'small muted', text: '家族サーバーが動いたら、自動でつながります' }));
  document.getElementById('app').append(box);
  downReason().then((r) => {
    if (box.isConnected) why.textContent = DOWN_TEXT[r] || DOWN_TEXT.unknown;
  });
}

// ─────────── ひとりモードの がわ ───────────

// 家族サーバーから とどいた データを 合わせる（back が あれば、この スマホの データを 持って もどる）
export async function syncOnSite(game) {
  const p = pendingSync();
  if (!p) return false;
  clearPendingSync();
  const back = normalizeServer(p.back);
  let cover = null;
  if (back) {
    cover = overlay('家族サーバーから来ました。このスマホのデータと合わせて、すぐにもどります…', { label: '家族サーバーにもどる', run: () => location.replace(back) });
  }
  let lines = [];
  if (p.text) {
    const r = await request(game, { t: 'syncIn', text: p.text }, 'syncResult', 20000);
    lines = r.lines || (r.ok === false ? [r.text] : []);
  }
  if (!back) {
    game.audio.sfx('join');
    showLines(lines.length ? lines : ['家族サーバーのデータと合わせました']);
    return true;
  }
  // 家の 中の アドレスでなければ、送って いいか 聞く
  if (!isHomeAddress(back) && back !== familyServer()) {
    cover.remove();
    const ok = await confirmBox(game.input, `このスマホのキャラのデータを\n${back}\nに送りますか？（家族サーバーのアドレスでなければ「やめる」）`, '送る', 'やめる', (x) => game.audio.sfx(x));
    if (!ok) {
      toast('やめました');
      return true;
    }
    overlay('家族サーバーにもどります…');
  }
  setFamilyServer(back);
  const out = await request(game, { t: 'syncOut', onlyChanged: true }, 'syncPayload', 20000);
  location.replace(syncLink(back, { text: out.text || '' }));
  return true;
}

// 「🏠 家族サーバーで遊ぶ」: この スマホで 進んだ キャラを 持って 家族サーバーへ
// もどりち: 家族サーバーへ 行く とき true
export async function goFamilyServer(game) {
  let server = familyServer();
  if (!server) {
    const typed = await askText(game.input, { title: '家族サーバーのアドレスを入れてください（PCの画面の「同じWi-Fiのスマホから」のアドレス）', placeholder: '192.168.1.23:3000', max: 80, initial: '' });
    if (typed === null) return false;
    server = setFamilyServer(typed);
    if (!server) {
      toast('アドレスの形がちがうみたい（例: 192.168.1.23:3000）', 5000);
      return false;
    }
  }
  overlay('このスマホで進めたキャラを持って、家族サーバーへ行きます…\n（家族サーバーが開かないときは、家のWi-Fiにつながっているか、PCがついているか確かめてください）');
  const out = await request(game, { t: 'syncOut', onlyChanged: true }, 'syncPayload', 20000);
  const url = out.text ? syncLink(server, { text: out.text }) : `${server}/`;
  if (game.net.local?.cloud?.inViewer) {
    document.querySelector('.sync-cover')?.remove();
    window.open(url, '_blank', 'noopener');
    return false;
  }
  location.assign(url);
  return true;
}

export async function changeServer(game) {
  const typed = await askText(game.input, { title: '家族サーバーのアドレス', placeholder: '192.168.1.23:3000', max: 80, initial: familyServer().replace(/^https?:\/\//, '') });
  if (typed === null) return;
  if (!setFamilyServer(typed)) toast('アドレスの形がちがうみたい', 4000);
  else toast(`家族サーバー: ${familyServer()}`);
}

// リンクで 家の 外の アドレスが とどいた ときは たしかめる
export async function confirmAskedServer(game) {
  const s = takeAskServer();
  if (!s) return;
  const ok = await confirmBox(game.input, `家族サーバーのアドレスを\n${s}\nにしますか？`, 'する', 'しない', (x) => game.audio.sfx(x));
  if (ok) setFamilyServer(s);
}

// ─────────── 家族サーバーの がわ ───────────

// リンクで とどいた データを 合わせる（ログインの あと）
export async function syncOnServer(game) {
  const p = pendingSync();
  if (!p) return false;
  clearPendingSync();
  if (!p.text) return true;
  const r = await request(game, { t: 'syncIn', text: p.text }, 'syncResult', 20000);
  if (r.ok === false) toast(r.text || '合わせられませんでした', 6000);
  else {
    game.audio.sfx('join');
    const lines = r.lines?.length ? r.lines : ['スマホのデータは、家族サーバーと同じでした'];
    showLines([...lines, '（家族サーバーに保存しました）']);
  }
  return true;
}
