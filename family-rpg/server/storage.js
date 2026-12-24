// セーブデータを ファイルに ほぞんする（こわれないように いちど べつの ファイルに かいてから おきかえる）
import fs from 'node:fs';
import path from 'node:path';
import { SAVE_VERSION } from '../public/js/shared/world/save.js';
import { patient } from './datadir.js';
import { openSave, hasPeople, SAFE_FILE } from './savefile.js';

// 1日 1この 控え（その日の はじめの セーブ）を のこす 日数（遊んだ 日だけ 数える）
export const DAILY_KEEP = 30;
// ディスクに とどくまで たしかめた 控え（save-safe.json）を つくる 間（電源が 切れても もどれる ように）
const SAFE_EVERY_MS = 30 * 1000;

const dayOf = (now) => {
  const d = new Date(now);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export class FileStorage {
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, 'save.json');
    this.backupDir = path.join(dir, 'backups');
    this.lastBackup = 0;
    fs.mkdirSync(this.backupDir, { recursive: true });
  }

  // 読めない 時は、いちばん 新しい 正しい 控えから もどす（savefile.js）
  load() {
    const r = openSave(this.dir);
    this.opened = r;
    if (!r.text) return {};
    // むかしの 形の セーブは、新しい 形に する まえに まるごと とっておく（1回だけ）
    if ((Number(r.data.version) || 1) < SAVE_VERSION) this.backupOnce(`before-v${SAVE_VERSION}`, r.text);
    // きょう はじめての 起動なら、読んだ ままの 形で 1日 1この 控え（新しい 版が 書きかえる 前）
    if (hasPeople(r.data)) this.daily(r.text);
    return r.data;
  }

  // 1日 1この 控え: backups/save-daily-2026-12-24.json（30日分）
  daily(text, now = Date.now()) {
    const day = dayOf(now);
    if (this.day === day) return;
    this.day = day;
    try {
      const name = `save-daily-${day}.json`;
      const file = path.join(this.backupDir, name);
      if (fs.existsSync(file)) return;
      fs.writeFileSync(`${file}.tmp`, text);
      fs.renameSync(`${file}.tmp`, file);
      const files = fs.readdirSync(this.backupDir).filter((f) => /^save-daily-.*\.json$/.test(f) && f !== name).sort();
      while (files.length > DAILY_KEEP - 1) fs.unlinkSync(path.join(this.backupDir, files.shift()));
    } catch { /* */ }
  }

  // save-safe.json: ディスクに とどいた ことを たしかめてから 入れかえる（ゲームを 止めずに、うしろで 書く）
  // （save.json と .bak は 3秒ごとに 書くので、その しゅんかんに 電源が 切れると 両方 だめに なる ことが ある）
  async keepSafe(json, now = Date.now()) {
    if (this.safeBusy || now - (this.lastSafe || 0) < SAFE_EVERY_MS) return;
    this.safeBusy = true;
    this.lastSafe = now;
    const file = path.join(this.dir, SAFE_FILE);
    try {
      const h = await fs.promises.open(`${file}.tmp`, 'w');
      try {
        await h.writeFile(json);
        await h.sync();
      } finally {
        await h.close();
      }
      await fs.promises.rename(`${file}.tmp`, file);
    } catch { /* つぎの 回に */ } finally {
      this.safeBusy = false;
    }
  }

  // 終わる 時: 書いた セーブが ディスクに とどくまで まつ
  flush() {
    try {
      const fd = fs.openSync(this.file, 'r+');
      try {
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
    } catch { /* */ }
  }

  // その ときの バックアップ（引っこしコードで 入れかえる まえ など）
  backup(label, text) {
    try {
      const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
      fs.writeFileSync(path.join(this.backupDir, `save-${label}-${stamp}.json`), text);
      // スマホと 合わせる まえの バックアップは よく できるので、新しい 30こだけ のこす
      if (label === 'before-sync') {
        const files = fs.readdirSync(this.backupDir).filter((f) => f.startsWith('save-before-sync-')).sort();
        while (files.length > 30) fs.unlinkSync(path.join(this.backupDir, files.shift()));
      }
    } catch { /* */ }
  }

  // label の バックアップが まだ なければ つくる
  backupOnce(label, text) {
    try {
      if (fs.readdirSync(this.backupDir).some((f) => f.startsWith(`save-${label}`))) return;
      const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
      fs.writeFileSync(path.join(this.backupDir, `save-${label}-${stamp}.json`), text);
    } catch { /* */ }
  }

  save(data) {
    const json = JSON.stringify(data);
    const tmp = this.file + '.tmp';
    fs.writeFileSync(tmp, json);
    if (fs.existsSync(this.file)) {
      try { fs.copyFileSync(this.file, this.file + '.bak'); } catch { /* */ }
    }
    // Windows: ウイルス対策ソフトなどが つかんでいる 時は、少し まって もう一度
    patient(() => fs.renameSync(tmp, this.file));
    if (hasPeople(data)) {
      this.daily(json);
      this.keepSafe(json);
    }
    // 1じかんに 1かい バックアップ（さいしん 24こ）
    const now = Date.now();
    if (now - this.lastBackup > 60 * 60 * 1000) {
      this.lastBackup = now;
      const stamp = new Date(now).toISOString().replace(/[:T]/g, '-').slice(0, 16);
      try {
        fs.writeFileSync(path.join(this.backupDir, `save-${stamp}.json`), json);
        // じどうの バックアップ（save-2026-…）だけ 24こに へらす。ひっこし・バージョンアップ まえの ものは のこす
        const files = fs.readdirSync(this.backupDir).filter((f) => /^save-\d/.test(f)).sort();
        while (files.length > 24) fs.unlinkSync(path.join(this.backupDir, files.shift()));
      } catch { /* */ }
    }
  }
}
