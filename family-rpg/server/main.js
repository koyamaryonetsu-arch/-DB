// きずなの紋章 ― 家族サーバー（本体）
// 起動は node server/index.js（新しい 版の チェックを してから、ここを 動かす）
// おなじ Wi-Fi の スマホ・タブレット・PC から ブラウザで つなげる
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { acceptUpgrade } from './ws.js';
import { FileStorage } from './storage.js';
import { fileSyncStore } from './syncstore.js';
import { fileMyStore } from './mystery-file.js';
import { clientAddress, isFromInternet, strongEnough, LoginGuard } from './guard.js';
import { createConnLog, maskIp, watchStalls, stallText } from './connlog.js';
import {
  findFunnelUrl, tailscaleState, tailscaleWarning, funnelPublicDns, funnelDnsWarning, funnelNameWarning,
  shouldRepairFunnel, repairFunnel, funnelRepairLines, REPAIR_WAIT_MS,
} from './funnel.js';
import { defaultDataDir, handOverOldSaves } from './savedir.js';
import { openConfig, writeSafe } from './datadir.js';
import { openSave, openSaveLines } from './savefile.js';
import { readVersion } from './update.js';
import { createErrorLog, captureConsole } from './errlog.js';
import { requestPath, decodePath } from './reqpath.js';
import { createStatic } from './static.js';
import { sleepSetting, sleepWarning } from './power.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { keepAllMy } from '../public/js/shared/world/mystery.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
// セーブは アプリの フォルダの 外（ホームの kizuna-save）。アプリを 入れかえても のこる
const CUSTOM_DIR = !!process.env.DATA_DIR;
const DATA_DIR = path.resolve(process.env.DATA_DIR || defaultDataDir());

fs.mkdirSync(DATA_DIR, { recursive: true });

// エラーの きろく（セーブの 場所の error-log.txt）。console.error・console.warn も ここに 書く
// （おなじ エラーが つづく ときは 1分に 1回だけ 黒い 画面に 出す）
const errlog = createErrorLog(DATA_DIR, { version: String(readVersion(ROOT)?.date || '').slice(0, 10) });
// つながりの きろく（connection-log.txt。スマホから つながらない ときに どこで 止まったかを 見る）
const connlog = createConnLog(DATA_DIR);
connlog.note(`家族サーバーを起動しました（版 ${readVersion(ROOT)?.date?.slice(0, 10) || '?'}${Number(process.env.KIZUNA_RESTARTS) > 0 ? `・自動でもう一度動かした ${process.env.KIZUNA_RESTARTS}回目` : ''}）`);
watchStalls((sec) => {
  connlog.note(stallText(sec));
});
captureConsole(errlog);

// せってい（合言葉 など）と セーブが 読めるか、いちばん はじめに 見る。こわれていたら 前の 物・控えから もどす
// （ひっこしより 先に。こわれた ままだと、むかしの フォルダの 古い セーブが 今の セーブに なって しまう）
const opened = openConfig(DATA_DIR);
if (opened.state === 'restored') console.error(`★ config.json が読めなかったので、前の設定（合言葉など）で動かします${opened.kept ? `（読めなかったファイル: ${opened.kept}）` : ''}`);
if (opened.state === 'unreadable') console.error(`★ config.json が読めないので、新しい合言葉を作りました（読めなかったファイル: ${opened.kept}）`);
const recovered = openSave(DATA_DIR);
for (const line of openSaveLines(recovered)) console.error(line);
if (opened.state === 'locked') console.error('★ ほかのソフトが config.json（合言葉）を使っていて、読めませんでした。少し待ってから、もう一度起動してね');
// 3 … 新しい 版の せいでは ない（前の 版に もどさない・入れなおさない）
if (recovered.state === 'locked' || opened.state === 'locked') {
  await new Promise((r) => { setTimeout(r, 300); }); // 上の 文字が 黒い 画面に 出るまで
  process.exit(3);
}

// むかしの 版の セーブ（アプリの フォルダの 中の data）を ひっこす
let handOver = { moved: [], from: [], config: false };
if (!CUSTOM_DIR) {
  try {
    handOver = handOverOldSaves({ root: ROOT, dataDir: DATA_DIR });
  } catch (e) {
    console.error('昔のセーブの引っ越しに失敗しました:', e.message);
  }
}

// ───────────── せってい ─────────────
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
// （ひっこしで 入った 時の ために、ない 時だけ もう一度 読む）
const config = opened.state === 'new' ? openConfig(DATA_DIR).config : opened.config;
let changed = false;
if (!config.password) {
  config.password = String(crypto.randomInt(100000, 999999));
  changed = true;
}
if (!config.port) { config.port = 3000; changed = true; }
if (!config.familyName) { config.familyName = 'わが家'; changed = true; }
if (changed) {
  const text = JSON.stringify({
    ...config,
    _memo: 'password = 家族の合言葉（好きな言葉に変えてOK）。port = ポート番号。変えたらサーバーを再起動してね。',
  }, null, 2);
  writeSafe(CONFIG_FILE, text);
  try { writeSafe(`${CONFIG_FILE}.bak`, text); } catch { /* */ }
}
const PASSWORD = String(process.env.FAMILY_PASSWORD || config.password);
let PORT = Number(process.env.PORT || config.port || 3000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  console.error(`★ config.json の port（${config.port}）は使えない番号なので、3000 で動かします`);
  PORT = 3000;
}
const HOST = process.env.HOST || '0.0.0.0';

// ───────────── せかい ─────────────
const storage = new FileStorage(DATA_DIR);
const myStore = fileMyStore(DATA_DIR);
const world = new GameWorld({
  storage,
  myStore, // 謎解きの扉の 続き（shared/world/mystery-save.js）
  // スマホと キャラを 合わせる ときの 版（kizuna-save/sync/）
  syncStore: fileSyncStore(path.join(DATA_DIR, 'sync')),
  offline: false,
  // 第105回: 戦いの 会話は 家族が 読み終わるまで 待つ（shared/battle-talk.js）
  talkWait: true,
  // 第143回: 天気（shared/world/weather.js）
  weather: true,
  familyName: config.familyName,
  checkPassword: (pw) => safeEqual(pw.normalize('NFKC').trim(), PASSWORD.normalize('NFKC').trim()),
  log: (...a) => {
    if (a[0] === 'save error') console.error('★ セーブを書けませんでした。すぐにもう一度書きます（続く時は、PCのディスクの空きを見てね）', a[1]?.message || a[1]);
    else console.log(...a);
  },
});

// 終わる 時: 謎解きの 続きも 書く（ここで 何が あっても、セーブには ひびかない）
function keepMystery() { try { keepAllMy(world); myStore.flush(); } catch (e) { console.error('謎解きの続きの記録に失敗しました', e.message); } }

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// 思いがけない エラー: きろくして、セーブして 終わる（見はり役の server/index.js が もう一度 動かす）
let crashed = false;
process.on('uncaughtException', (e) => {
  console.error('★ 思いがけないエラーで止まりました', e);
  if (crashed) process.exit(1);
  crashed = true;
  try {
    world.markDirty();
    world.saveNow();
  } catch (e2) {
    console.error('セーブに失敗しました', e2);
  }
  keepMystery();
  process.exit(1);
});
// Promise の エラーは きろくだけして 動きつづける
process.on('unhandledRejection', (e) => {
  console.error('★ 思いがけないエラー（そのまま続けます）', e);
});

let last = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = Math.max(0, Math.min(200, now - last));
  last = now;
  try {
    world.tick(dt);
  } catch (e) {
    console.error('tick error', e);
  }
}, 50);

// ───────────── ファイルを くばる ─────────────
// 圧縮・ETag／304・版つきの キャッシュ（server/static.js）
// sw.js の アドレスは client/net.js が 登録する ものと 同じに する（ちがうと 入れかわりが おきる）
const SW_URL = /^https:\/\//i.test(config.siteUrl || '') ? `sw.js?site=${encodeURIComponent(config.siteUrl)}` : 'sw.js';
const statics = createStatic({ root: PUBLIC, sha: readVersion(ROOT)?.sha || '', date: readVersion(ROOT)?.date || '', sw: SW_URL });

// ひとりで遊ぶサイト（GitHub Pages）から「家族サーバーは動いている？」を 見られる ように する
const DEFAULT_SITE_ORIGIN = 'https://koyamaryonetsu-arch.github.io';
function siteOrigins() {
  const out = new Set([DEFAULT_SITE_ORIGIN]);
  try {
    if (config.siteUrl) out.add(new URL(config.siteUrl).origin);
  } catch { /* */ }
  return out;
}

// 外出先から つながる アドレス（config.json の publicUrl、または Tailscale Funnel）
let funnel = { installed: false, url: '' };
const publicUrl = () => String(config.publicUrl || funnel.url || '').replace(/\/+$/, '');

// へんじが できない ときの おわらせかた（エラーで 止まらない ように）
function failHttp(res, code) {
  try {
    if (!res.headersSent) res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end();
  } catch { /* */ }
}

// 1つの アクセスで エラーが おきても、サーバーは 止めない
const server = http.createServer((req, res) => {
  try {
    serveHttp(req, res);
  } catch (e) {
    console.error('http error', e);
    failHttp(res, 500);
  }
});

function serveHttp(req, res) {
  // こわれた アドレス（//a:b・%00 など）は 400（前は ここで サーバーが 止まって いた）
  const reqPath = requestPath(req.url);
  if (reqPath === null) {
    failHttp(res, 400);
    return;
  }
  // 外出先から（Funnel を 通って）ページを 開いた（スマホの 通信が この PC まで とどいた しるし）
  if ((reqPath === '/' || reqPath === '/index.html') && isFromInternet(req)) {
    const who = maskIp(clientAddress(req));
    connlog.noteOnce(`page:${who}`, `外出先からページが開かれました（${who}）`);
  }
  if (reqPath === '/api/info') {
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
    const origin = String(req.headers.origin || '');
    if (siteOrigins().has(origin)) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers.Vary = 'Origin';
    }
    // インターネットからは 家の 中の アドレスを 見せない
    const outside = isFromInternet(req);
    const urls = outside ? [] : [...lanAddresses(), ...tailnetAddresses()].map((a) => `http://${a}:${PORT}`);
    res.writeHead(200, headers);
    res.end(JSON.stringify({ app: 'kizuna', server: true, family: config.familyName, urls, public: strongEnough(PASSWORD) ? publicUrl() : '', site: config.siteUrl || '', version: readVersion(ROOT)?.date || '' }));
    return;
  }
  // まとめて 1回で 送る パック（Service Worker が 使う。server/static.js）
  if (reqPath === '/pack-manifest.json' || reqPath === '/pack.json') {
    const q = String(req.url || '');
    statics.servePack(req, res, reqPath.slice(1), q.includes('?') ? q.slice(q.indexOf('?') + 1).split('#')[0] : '');
    return;
  }
  // パックの うち、スマホが 持って いない ファイルだけ
  if (reqPath === '/pack-part.json') {
    const q = String(req.url || '');
    statics.servePart(req, res, q.includes('?') ? q.slice(q.indexOf('?') + 1).split('#')[0] : '');
    return;
  }
  // %xx を もどす（読めない・%00 が ある ときは 400）
  let p = decodePath(reqPath);
  if (p === null) {
    failHttp(res, 400);
    return;
  }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC + path.sep)) {
    failHttp(res, 403);
    return;
  }
  fs.stat(file, (err, st) => {
    try {
      if (err || !st.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('見つかりません');
        return;
      }
      const q = String(req.url || '');
      statics.serve(req, res, file, st, q.includes('?') ? q.slice(q.indexOf('?') + 1).split('#')[0] : '');
    } catch (e) {
      console.error('http error', e);
      failHttp(res, 500);
    }
  });
}

// ───────────── WebSocket ─────────────
// 合言葉の まちがいが 続いたら 待ってもらう（server/guard.js）。外からは きびしく、家の Wi-Fi からは やさしく
const guardNet = new LoginGuard();
const guardHome = new LoginGuard({ tries: 8, escalate: false });
const sockets = new Set();
let publicSeen = false;

server.on('upgrade', (req, socket, head) => {
  // Node は upgrade の とき、ソケットの エラーの うけとりを はずす（とちゅうで 切れても 止まらない ように）
  socket.on('error', () => {});
  try {
    upgradeWs(req, socket, head);
  } catch (e) {
    console.error('upgrade error', e);
    try { socket.destroy(); } catch { /* */ }
  }
});

function upgradeWs(req, socket, head) {
  if (requestPath(req.url) !== '/ws') {
    socket.destroy();
    return;
  }
  acceptUpgrade(req, socket, head, (ws) => {
    sockets.add(ws);
    // Tailscale Funnel などを 通って きた ときは、本当の アドレスで 見る
    const ip = clientAddress(req) || ws.remote || '?';
    const fromInternet = isFromInternet(req);
    const guard = fromInternet ? guardNet : guardHome;
    const openedAt = Date.now();
    if (fromInternet) connlog.note(`外出先からゲームにつながりました（${maskIp(ip)}）`);
    const conn = {
      web: true, // 本物の 画面（古い 版の ことが ある。shared/screen-maps.js）
      send: (msg) => {
        if (msg.t === 'helloFail' && !msg.code) guard.fail(ip);
        if (msg.t === 'welcome') guard.success(ip);
        ws.send(JSON.stringify(msg));
      },
      // 第152回: 何も とどいて いない 時間・つなぎを 閉じる（ねむった スマホ。shared/world/scripts.js の tickWaits）
      quietMs: () => Date.now() - ws.lastSeen,
      drop: () => ws.close(1001),
    };
    let session;
    try {
      session = world.connect(conn);
    } catch (e) {
      console.error('connect error', e);
      sockets.delete(ws);
      ws.close(1011);
      return;
    }
    const onMessage = (text) => {
      let msg;
      try {
        msg = JSON.parse(text);
      } catch {
        return;
      }
      if (msg?.t === 'hello') {
        const g = guard.check(ip);
        if (!g.ok) {
          if (fromInternet) connlog.noteOnce(`wait:${ip}`, `外出先から入れませんでした: 合言葉のまちがいが多いので待ち（${maskIp(ip)}）`);
          ws.send(JSON.stringify({ t: 'helloFail', code: 'wait', reason: `合言葉のまちがいが多いので、${Math.ceil(g.wait / 60000)}分待ってからもう一度入れてね` }));
          return;
        }
        // インターネットから（外出先から）は、合言葉が じゅうぶん 長い 時だけ
        if (fromInternet && !strongEnough(PASSWORD)) {
          if (!publicSeen) {
            publicSeen = true;
            console.log('\n  ★ 外出先からアクセスがありましたが、合言葉が短いので入れませんでした。');
            console.log(`    ${CONFIG_FILE} の password を、8文字以上（数字だけはだめ）に変えてサーバーを再起動してね。\n`);
          }
          ws.send(JSON.stringify({ t: 'helloFail', code: 'weak', reason: '外出先から遊ぶには、家のPCで合言葉を8文字以上（数字だけはだめ）に変えてもらってね' }));
          return;
        }
      }
      world.handle(session, msg, conn);
    };
    // 1つの メッセージで エラーが おきても、サーバーは 止めない
    ws.on('message', (text) => {
      try {
        onMessage(text);
      } catch (e) {
        console.error('message error', e);
      }
    });
    ws.on('close', () => {
      sockets.delete(ws);
      if (fromInternet) connlog.note(`外出先からのつながりが切れました（${maskIp(ip)}・${Math.round((Date.now() - openedAt) / 60000)}分）`);
      try {
        world.disconnect(session, conn);
      } catch (e) {
        console.error('disconnect error', e);
      }
    });
  });
}

// きれた つなぎを かたづける（スマホが スリープしたとき など）
setInterval(() => {
  const now = Date.now();
  for (const ws of sockets) {
    if (now - ws.lastSeen > 65000) ws.close(1001);
    else ws.ping();
  }
}, 20000);

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.error(`\n  ポート${PORT}は、ほかのアプリが使っています。`);
    console.error('  家族サーバーがもう動いていないか、確かめてね（2つめの画面が開いていないか）。');
    console.error(`  ポートを変えるときは ${CONFIG_FILE} の port を編集してね。\n`);
    // 3 … 新しい 版の せいでは ない（前の 版に もどさない）
    process.exit(3);
  }
  // Windows が その ポートを 使わせない・ポート番号が まちがい など（アプリを 入れなおしても なおらない）
  if (e.syscall === 'listen') {
    console.error(`\n  ポート${PORT}を使えませんでした（${e.code}）。PCを再起動してから、もう一度起動してね。`);
    console.error(`  それでもだめな時は、${CONFIG_FILE} の port を別の番号（3000〜9000）に変えてね。\n`);
    process.exit(3);
  }
  throw e;
});

server.listen(PORT, HOST, () => {
  // 見はり役（server/index.js）に「起動できた」と知らせる
  try {
    process.send?.({ t: 'ready' });
  } catch { /* */ }
  const urls = lanAddresses().map((a) => `http://${a}:${PORT}`);
  console.log('');
  console.log('  ★☆★ 「きずなの紋章」家族サーバーが動きました ★☆★');
  console.log('');
  console.log(`  このPCで遊ぶ:  http://localhost:${PORT}`);
  if (urls.length) {
    console.log('  同じ Wi-Fi のスマホ・タブレットから:');
    for (const u of urls) console.log(`     ${u}`);
  }
  console.log('');
  console.log(`  家族の合言葉:  ${PASSWORD}`);
  console.log(`  （変えるときは ${CONFIG_FILE} の password を編集）`);
  console.log('');
  const ver = readVersion(ROOT);
  if (ver?.date) console.log(`  アプリの版:    ${ver.date.slice(0, 10)}（起動のたびに新しい版を調べて、自動で新しくします）`);
  console.log(`  セーブの場所:  ${DATA_DIR}`);
  console.log('  （アプリを新しくしても、ここのセーブはそのまま使えます）');
  if (handOver.moved.length) {
    console.log(`  ★ 前の版のセーブを引っ越しました: ${handOver.moved.join('、')}`);
    for (const d of handOver.from) console.log(`     （${d} から。前のセーブも消さずに残してあります）`);
  }
  console.log('');
  console.log('  終わるときはこの画面で Ctrl + C をおしてね（自動でセーブされます）');
  if (process.platform === 'win32') {
    console.log('  ※ もし黒い画面の文字が止まって見えても、ゲームは動いています（Esc キーで表示がもどります）');
  }
  console.log(`  つながりの記録:  ${connlog.file}（スマホからつながらない時は、このファイルを見せてね）`);
  if (Number(process.env.KIZUNA_RESTARTS) > 0) {
    console.log(`  （エラーで止まったので、自動でもう一度動かしました。詳しくは ${errlog.file}）`);
  }
  console.log('');
  // 外出先から（スマホに アプリなしで）つながるか: Tailscale Funnel を しらべる
  checkFunnel(true).then(checkSleep);
  // 送る ファイルを ちぢめて おく（server/static.js）
  statics.warm();
});

// PC が スリープする 設定なら 知らせる（Windows。スリープ中は だれも つながれない）
async function checkSleep() {
  try {
    const lines = sleepWarning(await sleepSetting());
    if (!lines.length) return;
    for (const line of lines) console.log(`  ${line}`);
    console.log('');
  } catch { /* */ }
}

// いま 黒い 画面に 出している Tailscale の 注意（かわった ときだけ 出しなおす）
let tsWarned = '';
// 外出先の アドレスを 自動で 登録しなおした 記録（server/funnel.js の shouldRepairFunnel）
const funnelRepair = { lastAt: 0, tries: 0, ok: false };
let lastDnsState = '';
async function checkFunnel(print) {
  try {
    funnel = await findFunnelUrl(PORT);
  } catch {
    funnel = { installed: false, url: '' };
  }
  // 外出先から つながる ようすか（Tailscale の ログインが 切れた・期限が ちかい・Funnel の アドレスが インターネットに 出ていない など）
  let warn = [];
  let ts = null;
  try {
    ts = await tailscaleState();
    warn = tailscaleWarning(ts);
  } catch {
    warn = [];
  }
  if (funnel.url) {
    try {
      // PC の 名前が かわって、外出先用の 設定が 古い 名前の まま
      const named = funnelNameWarning(funnel.url, ts?.dnsName);
      if (named.length) warn = [...warn, ...named];
      else {
        // 名前は 同じなのに、アドレスが インターネットに 出ていない
        const state = await funnelPublicDns(new URL(funnel.url).hostname);
        if (state !== lastDnsState) {
          connlog.note(state === 'ok'
            ? `外出先のアドレス（${funnel.url}）は、インターネットに出ています`
            : state === 'missing'
              ? `★ 外出先のアドレス（${funnel.url}）が、インターネットに出ていません（スマホから開けない状態。Tailscale ${ts?.state || '?'}）`
              : '外出先のアドレスが出ているか、調べられませんでした（このPCのインターネットが切れている？）');
          lastDnsState = state;
        }
        if (state === 'ok') funnelRepair.tries = 0;
        if (shouldRepairFunnel(state, ts, funnelRepair)) {
          // 許可は そろっているので、PC の Tailscale に 登録しなおしてもらう（funnel-off → funnel-on と おなじ）
          funnelRepair.lastAt = Date.now();
          funnelRepair.tries++;
          funnelRepair.ok = await repairFunnel(PORT);
          connlog.note(funnelRepair.ok ? '外出先のアドレスを、自動で登録しなおしました（funnel-off → funnel-on と同じ）' : '外出先のアドレスを、自動で登録しなおせませんでした');
          if (funnelRepair.ok) setTimeout(() => checkFunnel(false), 2 * 60 * 1000).unref();
        }
        const waiting = state === 'missing' && funnelRepair.ok && Date.now() - funnelRepair.lastAt < REPAIR_WAIT_MS;
        warn = [...warn, ...(waiting ? funnelRepairLines(funnel.url) : funnelDnsWarning(funnel.url, state, ts))];
      }
    } catch { /* */ }
  }
  if (print) {
    const pub = publicUrl();
    if (pub) {
      console.log('  ★ 外出先から（スマホにアプリはいりません）:');
      console.log(`     ${pub}`);
      if (!strongEnough(PASSWORD)) {
        console.log('     ※ いまの合言葉は短いので、外出先からは入れません。');
        console.log(`       ${CONFIG_FILE} の password を 8文字以上（数字だけはだめ）に変えて、サーバーを再起動してね。`);
      }
      console.log('');
    } else if (funnel.installed) {
      console.log('  （外出先からも遊ぶ時は、funnel-on をダブルクリック → サーバーを再起動）');
      console.log('');
    }
  }
  const key = warn.join('\n');
  if (key && (print || key !== tsWarned)) {
    if (!print) console.log('');
    for (const line of warn) console.log(`  ${line}`);
    console.log('');
  } else if (!key && tsWarned && !print) {
    console.log('\n  ★ 外出先から遊ぶ時のつながり（Tailscale）がもどりました。外出先から開けます\n');
  }
  tsWarned = key;
}
// あとから Funnel を ON に した ときも わかる ように
setInterval(() => checkFunnel(false), 5 * 60 * 1000).unref();

// Tailscale の アドレス（100.64.0.0/10）
const isTailnet = (ip) => {
  const [a, b] = ip.split('.').map(Number);
  return a === 100 && b >= 64 && b <= 127;
};

function ipv4s() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) out.push(a.address);
    }
  }
  return out;
}

// 家の Wi-Fi の アドレス
function lanAddresses() {
  return ipv4s().filter((ip) => !isTailnet(ip));
}

// 外出先から つながる アドレス（Tailscale）
function tailnetAddresses() {
  return ipv4s().filter(isTailnet);
}

function shutdown() {
  console.log('\n  セーブして終わります…');
  world.markDirty();
  world.saveNow();
  storage.flush();
  keepMystery();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
// 黒い 画面を とじた（Windows）・ターミナルを とじた（Mac）ときも セーブしてから 終わる
process.on('SIGHUP', shutdown);
