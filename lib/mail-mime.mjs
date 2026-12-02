// メールの中身（MIME）を作る（2026-12-02）。Node・Cloudflare のどちらでもそのまま使える（外の部品を使わない）
//  ・本文は UTF-8 の base64、件名・名前・添付の名前は日本語でも文字化けしない書き方
//  ・Message-ID はこちらで決める（客先の返信の In-Reply-To で、どの案件の通知メールへの返信か見分けるため）

const enc = new TextEncoder();
function b64(bytes) {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s);
}
const isAscii = (s) => /^[\x20-\x7e]*$/.test(s);
// 76文字ごとに改行（base64 の本文・添付）
function wrap76(s) { return s.replace(/.{1,76}/g, '$&\r\n').replace(/\r\n$/, ''); }
// ヘッダーの日本語（件名・名前）: =?UTF-8?B?...?= を、1つ 75 文字を超えないように分ける（文字の途中では切らない）
export function encodeWord(text) {
  text = String(text == null ? '' : text);
  if (isAscii(text)) return text;
  const parts = []; let cur = '';
  for (const ch of Array.from(text)) {
    const next = cur + ch;
    if (enc.encode(next).length > 45) { parts.push(cur); cur = ch; } else cur = next;
  }
  if (cur) parts.push(cur);
  return parts.map((p) => '=?UTF-8?B?' + b64(enc.encode(p)) + '?=').join('\r\n ');
}
export function formatAddress(name, addr) {
  if (!name) return `<${addr}>`;
  return isAscii(name) && !/[",<>@;:\\]/.test(name) ? `"${name}" <${addr}>` : `${encodeWord(name)} <${addr}>`;
}
function rfc2231(name) { return "UTF-8''" + encodeURIComponent(name).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()); }
function rfcDate(d) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const j = new Date(d.getTime() + 9 * 3600e3), p = (n) => String(n).padStart(2, '0');
  return `${days[j.getUTCDay()]}, ${p(j.getUTCDate())} ${mons[j.getUTCMonth()]} ${j.getUTCFullYear()} ${p(j.getUTCHours())}:${p(j.getUTCMinutes())}:${p(j.getUTCSeconds())} +0900`;
}
function randId() {
  const a = new Uint8Array(12);
  (globalThis.crypto && globalThis.crypto.getRandomValues) ? globalThis.crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.floor(Math.random() * 256); });
  return Array.from(a, (x) => x.toString(16).padStart(2, '0')).join('');
}
export function newMessageId(fromAddr) { return `<cm.${Date.now().toString(36)}.${randId()}@${String(fromAddr).split('@')[1] || 'localhost'}>`; }

// m = { from, fromName, to:[...], cc:[...], replyTo, subject, text, attachments:[{ filename, contentType, content(base64) }], messageId, inReplyTo, references, date }
// 戻り値: { raw（送る全文・改行は CRLF）, messageId, recipients（RCPT TO に使う全員） }
export function buildMessage(m) {
  const messageId = m.messageId || newMessageId(m.from);
  const to = [].concat(m.to || []).filter(Boolean), cc = [].concat(m.cc || []).filter(Boolean);
  const h = [
    'From: ' + formatAddress(m.fromName, m.from),
    'To: ' + to.join(', '),
    cc.length ? 'Cc: ' + cc.join(', ') : '',
    m.replyTo ? 'Reply-To: ' + m.replyTo : '',
    'Subject: ' + encodeWord(m.subject || ''),
    'Date: ' + rfcDate(m.date || new Date()),
    'Message-ID: ' + messageId,
    m.inReplyTo ? 'In-Reply-To: ' + m.inReplyTo : '',
    m.references ? 'References: ' + m.references : '',
    'MIME-Version: 1.0'
  ].filter(Boolean);
  const textPart = ['Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', wrap76(b64(enc.encode(String(m.text || '').replace(/\r?\n/g, '\r\n'))))].join('\r\n');
  const atts = [].concat(m.attachments || []).filter((a) => a && a.content);
  let raw;
  if (!atts.length) raw = h.join('\r\n') + '\r\n' + textPart + '\r\n';
  else {
    const bd = '=_cm_' + randId();
    const parts = [textPart].concat(atts.map((a) => {
      const fn = String(a.filename || 'file');
      const nm = isAscii(fn) ? `"${fn.replace(/"/g, '')}"` : `"${encodeWord(fn).replace(/\r\n /g, '')}"`;
      return [`Content-Type: ${a.contentType || 'application/octet-stream'}; name=${nm}`, 'Content-Transfer-Encoding: base64',
        `Content-Disposition: attachment; filename=${nm}; filename*=${rfc2231(fn)}`, '', wrap76(String(a.content).replace(/\s+/g, ''))].join('\r\n');
    }));
    raw = h.concat([`Content-Type: multipart/mixed; boundary="${bd}"`]).join('\r\n') + '\r\n\r\n' +
      parts.map((p) => `--${bd}\r\n${p}\r\n`).join('') + `--${bd}--\r\n`;
  }
  return { raw, messageId, recipients: to.concat(cc).map((x) => (String(x).match(/<([^>]+)>/) || [null, x])[1].trim()) };
}
