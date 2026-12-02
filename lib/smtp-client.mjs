// SMTP で送る（会社のメールサーバー・ポート 587・STARTTLS・ログイン）（2026-12-02）
// つなぎ方（conn）は外から渡す: Node は lib/smtp-node.mjs、Cloudflare に移す時はそちら用を作って渡す（ここは変えない）
//   conn = { readLine(): Promise<string>, write(str): Promise, startTls(): Promise, close() }

async function reply(conn) {
  const lines = [];
  for (;;) {
    const l = await conn.readLine();
    if (l == null) throw new Error('SMTP: サーバーが切断しました' + (lines.length ? '（' + lines.join(' / ') + '）' : ''));
    lines.push(l);
    if (/^\d{3} /.test(l) || /^\d{3}$/.test(l)) return { code: +l.slice(0, 3), text: lines.join('\n'), lines };
  }
}
async function cmd(conn, line, okCodes, label) {
  if (line != null) await conn.write(line + '\r\n');
  const r = await reply(conn);
  if (okCodes.indexOf(r.code) === -1) {
    const e = new Error(`SMTP ${label || line || '接続'} で失敗: ${r.text}`); e.smtpCode = r.code; throw e;
  }
  return r;
}
const b64 = (s) => (typeof Buffer !== 'undefined' ? Buffer.from(s, 'utf8').toString('base64') : btoa(unescape(encodeURIComponent(s))));

// opts = { user, pass, heloName, requireTls(既定 true) } / msg = { from, recipients, raw }
// verifyOnly=true の時はログインまでして送らない（設定の確かめ）
export async function smtpSend(conn, opts, msg, verifyOnly) {
  try {
    await cmd(conn, null, [220], '接続');
    const helo = opts.heloName || 'cinema-cases.local';
    let ehlo = await cmd(conn, 'EHLO ' + helo, [250]);
    if (/STARTTLS/i.test(ehlo.text)) {
      await cmd(conn, 'STARTTLS', [220]);
      await conn.startTls();
      ehlo = await cmd(conn, 'EHLO ' + helo, [250]);
    } else if (opts.requireTls !== false) {
      throw new Error('SMTP: サーバーが暗号化（STARTTLS）に対応していません（パスワードを送らないため止めました）');
    }
    if (opts.user) {
      const auth = (ehlo.text.match(/AUTH[ =]([^\n]*)/i) || [])[1] || '';
      if (/\bPLAIN\b/i.test(auth) || !/\bLOGIN\b/i.test(auth)) {
        await cmd(conn, 'AUTH PLAIN ' + b64('\0' + opts.user + '\0' + opts.pass), [235], 'ログイン（AUTH PLAIN）');
      } else {
        await cmd(conn, 'AUTH LOGIN', [334], 'ログイン');
        await cmd(conn, b64(opts.user), [334], 'ログイン（ユーザー名）');
        await cmd(conn, b64(opts.pass), [235], 'ログイン（パスワード）');
      }
    }
    if (verifyOnly) { try { await conn.write('QUIT\r\n'); } catch (e) {} return { ok: true, verified: true }; }
    await cmd(conn, `MAIL FROM:<${msg.from}>`, [250]);
    const accepted = [], rejected = [];
    for (const r of msg.recipients) {
      try { await cmd(conn, `RCPT TO:<${r}>`, [250, 251]); accepted.push(r); } catch (e) { rejected.push(r + '（' + e.message + '）'); }
    }
    if (!accepted.length) throw new Error('SMTP: 宛先がすべて断られました: ' + rejected.join(' / '));
    await cmd(conn, 'DATA', [354]);
    // 行頭の「.」は「..」にする（本文の途中で終わりと間違えられないように）
    const body = msg.raw.replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..');
    await conn.write(body + (body.endsWith('\r\n') ? '' : '\r\n') + '.\r\n');
    const done = await reply(conn);
    if (done.code !== 250) throw new Error('SMTP 送信で失敗: ' + done.text);
    try { await conn.write('QUIT\r\n'); } catch (e) {}
    return { ok: true, accepted, rejected, response: done.text };
  } finally {
    try { conn.close(); } catch (e) {}
  }
}
