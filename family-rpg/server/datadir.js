// セーブの 場所と、せってい（config.json）の 読み書き
// ★ この ファイルは ほかの ファイルを 読まない（Node の ものだけ）。
//   見はり役（index.js）と 起動できない 時の たすけ（rescue.js）が 使うので、
//   ゲームの ファイル（public/js/shared/）が 1つ こわれていても 動く ように して おく
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const SAVE_FOLDER = 'kizuna-save';
// こわれて 読めなかった ファイルを しまう 所（けさない）
export const BROKEN_FOLDER = 'broken';

export function defaultDataDir(home = os.homedir()) {
  return path.join(home, SAVE_FOLDER);
}

// ファイル名に つける 時こく（2026-12-24-10-05-09）
export const stampOf = (now = Date.now()) => new Date(now).toISOString().replace(/[:T]/g, '-').slice(0, 19);

const LOCKED = new Set(['EBUSY', 'EPERM', 'EACCES', 'EMFILE', 'ENFILE']);
export function pause(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
// ほかの ソフト（ウイルス対策・バックアップ など）が ちょっとだけ つかんでいる 時は、少し まって もう一度
export function patient(fn, { tries = 6, ms = 40 } = {}) {
  for (let i = 1; ; i++) {
    try {
      return fn();
    } catch (e) {
      if (i >= tries || !LOCKED.has(e?.code)) throw e;
      pause(ms * i);
    }
  }
}

export const isLocked = (e) => LOCKED.has(e?.code);
// たいせつな ファイル（セーブ・合言葉）を 読む。つかまれて いる だけの 時は、こわれた ことに しないで ながく まつ
// もどりち: { text, code }（読めなければ text は null。code … 'ENOENT'・'EBUSY' など）
export function readHeld(file, { waitMs = 60000, log = (t) => console.log(t) } = {}) {
  const until = performance.now() + waitMs; // PC の 時計が かわっても くるわない
  for (let said = false; ;) {
    try {
      return { text: patient(() => fs.readFileSync(file, 'utf8')), code: '' };
    } catch (e) {
      if (!isLocked(e) || performance.now() >= until) return { text: null, code: e?.code || 'ERROR' };
      if (!said) log(`  ${path.basename(file)} を、ほかのソフトが使っているようです。読めるまで待っています…（最大${Math.ceil(waitMs / 1000)}秒）`);
      said = true;
      pause(500);
    }
  }
}

// べつの ファイルに 書いてから 入れかえる（とちゅうで 電源が 切れても、前の ファイルが のこる）
//   sync … ディスクに とどくまで まつ（起動の 時・終わる 時・たまにしか 書かない 物だけ）
export function writeSafe(file, text, { sync = true } = {}) {
  const tmp = `${file}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  try {
    fs.writeFileSync(fd, text);
    if (sync) fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  patient(() => fs.renameSync(tmp, file));
}

// ファイル・フォルダを 消す（なければ 何も しない。消せなければ エラー）
// fs.rmSync だけだと、つかまれて いる 時に すぐ しっぱいする。フォルダは、消えた ことも たしかめる
export function dropFile(file) {
  try {
    patient(() => fs.unlinkSync(file), { tries: 10 });
  } catch (e) {
    if (e?.code !== 'ENOENT') throw e;
  }
}
export function dropTree(dir) {
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* 下で 1つずつ */ }
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) dropTree(path.join(dir, e.name));
    else dropFile(path.join(dir, e.name));
  }
  patient(() => fs.rmdirSync(dir), { tries: 10 });
}

// 控えを 新しい keep この だけ のこす（re に 合う 名前だけ さわる）
// 名前の 日づけが 今より 先の 物は、PC の 時計が くるって いた 日の 物。先に へらす
//   （新しい じゅんに 見えるので、そのままだと 今 つくった 控えの ほうが 消えて しまう）
export function pruneBackups(dir, re, keep, now = Date.now()) {
  const soon = stampOf(now + 48 * 60 * 60 * 1000);
  const ahead = (f) => ((f.match(/\d{4}-\d\d-\d\d.*(?=\.json$)/)?.[0] || '') > soon ? 0 : 1);
  const files = fs.readdirSync(dir).filter((f) => re.test(f)).sort((a, b) => ahead(a) - ahead(b) || (a < b ? -1 : 1));
  while (files.length > keep) fs.unlinkSync(path.join(dir, files.shift()));
}

// こわれた ファイルを broken/ に うつす（move: false なら うつし）。もどりち: 新しい 場所（できなければ null）
export function keepBroken(dir, file, { move = false, now = Date.now() } = {}) {
  try {
    const to = path.join(dir, BROKEN_FOLDER);
    fs.mkdirSync(to, { recursive: true });
    const base = `${stampOf(now)}-${path.basename(file)}`;
    let dest = path.join(to, base);
    for (let i = 2; fs.existsSync(dest); i++) dest = path.join(to, `${i}-${base}`);
    if (move) {
      try {
        patient(() => fs.renameSync(file, dest));
        return dest;
      } catch { /* うつせない 時は コピー */ }
    }
    patient(() => fs.copyFileSync(file, dest));
    return dest;
  } catch {
    return null;
  }
}

// 文字 → オブジェクト（メモ帳が はじめに つける しるし BOM は とる）。だめなら null
export function parseObject(text) {
  try {
    const d = JSON.parse(String(text).replace(/^\uFEFF/, ''));
    return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
  } catch {
    return null;
  }
}

// ───────────── config.json（合言葉・ポート・家族の 名前）─────────────
// 読めた 時に config.json.bak に うつして おき、こわれた 時・消えた 時は そこから 読む
//   （前は、読めないと 合言葉が 新しい 6けたの 数字に かわって、家族が 入れなく なって いた）
export function readConfig(dir) {
  for (const f of ['config.json', 'config.json.bak']) {
    try {
      const c = parseObject(patient(() => fs.readFileSync(path.join(dir, f), 'utf8')));
      if (c) return c;
    } catch { /* ない */ }
  }
  return {};
}

// 起動の 時に 1回（main.js）。もどりち: { config, state, kept }
//   state: 'ok' … そのまま / 'new' … まだ ない / 'restored' … 前の せっていで 動かす / 'unreadable' … 読めず、前の せっていも ない
//          'locked' … ほかの ソフトが つかんで いて 読めない・前の せっていも ない（新しい 合言葉で 上書きしない。main.js は 終わる）
export function openConfig(dir, { waitMs = 20000 } = {}) {
  const file = path.join(dir, 'config.json');
  const bak = `${file}.bak`;
  const read = (f) => {
    try {
      return patient(() => fs.readFileSync(f, 'utf8'));
    } catch {
      return null;
    }
  };
  const { text, code } = readHeld(file, { waitMs });
  const held = text === null && LOCKED.has(code);
  const config = text === null ? null : parseObject(text);
  if (config) {
    if (config.password && read(bak) !== text) {
      try { writeSafe(bak, text); } catch { /* 控えが 書けなくても 動く */ }
    }
    return { config, state: 'ok', kept: null };
  }
  const old = parseObject(read(bak) ?? '');
  const exists = fs.existsSync(file);
  if (!exists && !old) return { config: {}, state: 'new', kept: null };
  if (held) return old ? { config: old, state: 'restored', kept: null } : { config: {}, state: 'locked', kept: null };
  const kept = exists ? keepBroken(dir, file) : null;
  if (!old) return { config: {}, state: 'unreadable', kept };
  // 書きまちがい（「"」の わすれ など）なら、直せる ように その ままに して おく。空っぽ・消えた 時は もどす
  if (!text || !text.replace(/[\0\s]/g, '')) {
    try { writeSafe(file, read(bak)); } catch { /* */ }
  }
  return { config: old, state: 'restored', kept };
}
