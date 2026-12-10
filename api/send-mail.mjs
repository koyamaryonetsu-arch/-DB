// 通知メールを会社のメールサーバー（SMTP）から送る（2026-12-02）
// GAS（CaseMail.gs）が「送る方法＝会社のメールサーバー」の時に呼ぶ。認証は x-flush-key = SUPABASE_SERVICE_ROLE_KEY（flush-notifications と同じ）
//   POST { to:[], cc:[], subject, text, fromName, from（送り主・菱熱のアドレスだけ。2026-12-08）, attachments:[{ filename, contentType, content(base64) }] } → { ok, messageId, from, accepted, rejected }
//   POST ?check=1 → ログインできるか確かめる（送らない）→ { ok, configured, from }
// 必須 ENV（値は小山さんが Vercel に入れる）: SMTP_HOST / SMTP_USER / SMTP_PASS。任意: SMTP_PORT（既定 587）・SMTP_FROM（既定 SMTP_USER）
// 設定が無い時は { ok:false, notConfigured:true } を返す（GAS は今まで通り Gmail で送る）
import { buildMessage } from '../lib/mail-mime.mjs';
import { smtpSend } from '../lib/smtp-client.mjs';
import { nodeSmtpConn } from '../lib/smtp-node.mjs';
import { createHash } from 'node:crypto';

// 同じメールを何度も送らないための歯止め（2026-12-10 テストの宛先に同じメールが何十通も届いた件）
//  ① 同じ宛先・件名・本文のメールは、1日1回だけ（2回目からは送らずに「送った」と返す＝GAS が送り直さない）
//  ② 1人に1時間で MAIL_HOURLY_CAP 通を超えて送らない（超えたら送らない。GAS は Gmail でも送り直さない）
export const MAIL_HOURLY_CAP = 12;
const jstDay = (d) => new Date(d.getTime() + 9 * 3600e3).toISOString().slice(0, 10);
export function mailSignature(to, subject, text, now) {
  const h = createHash('sha256').update([].concat(to).map((x) => String(x).toLowerCase()).sort().join(',') + '\n' + subject + '\n' + text).digest('hex').slice(0, 40);
  return `mail:${jstDay(now || new Date())}:${h}`;
}
async function sbJson(path, opt) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const base = process.env.SUPABASE_URL || 'https://hykjpadvbficiiuockhj.supabase.co';
  const o = opt || {};
  const r = await fetch(`${base}/rest/v1/${path}`, { method: o.method || 'GET', body: o.body, headers: Object.assign({ apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, o.headers || {}) });
  if (!r.ok) throw new Error(`Supabase ${r.status}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
// ① 1日1回: 署名を line_notify_log に入れる。もうあれば（＝同じメールを今日送った）false
export async function firstTimeToday(sig) {
  const rows = await sbJson('line_notify_log', { method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=representation' }, body: JSON.stringify({ signature: sig }) });
  return Array.isArray(rows) && rows.length > 0;
}
// ② この1時間に送った数（送った記録 case_mail_log の宛先から数える）。いちばん多い人の数と、その人
export async function hourlyMax(to, now) {
  const since = new Date((now || new Date()).getTime() - 3600e3).toISOString();
  const rows = await sbJson(`case_mail_log?direction=eq.out&created_at=gte.${encodeURIComponent(since)}&select=to_addrs&limit=1000`) || [];
  let max = 0, who = '';
  to.map((x) => String(x).toLowerCase()).forEach((e) => {
    const n = rows.filter((r) => String(r.to_addrs || '').toLowerCase().split(/[,\s]+/).indexOf(e) !== -1).length;
    if (n > max) { max = n; who = e; }
  });
  return { max, who };
}

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

export function smtpEnv(env) {
  env = env || process.env;
  const host = (env.SMTP_HOST || '').trim(), user = (env.SMTP_USER || '').trim(), pass = env.SMTP_PASS || '';
  if (!host || !user || !pass) return null;
  return { host, port: Number(env.SMTP_PORT || 587), user, pass, from: (env.SMTP_FROM || user).trim().toLowerCase() };
}

export default async function handler(req, res, deps) {
  deps = deps || {};
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || req.headers['x-flush-key'] !== key) return res.status(401).json({ error: 'Unauthorized' });
  // 止める（2026-12-09 小山さん）: アプリの「📨 メール通知設定」が「⏸ 止める」の間は、ここからは1通も送らない（ログインの確かめ ?check=1 は通す）
  const checkOnly = (req.query && req.query.check) || new URL(req.url || '/', 'http://x').searchParams.get('check');
  if (!checkOnly && !(deps && deps.skipStopCheck)) {
    try {
      const base = process.env.SUPABASE_URL || 'https://hykjpadvbficiiuockhj.supabase.co';
      const r = await fetch(`${base}/rest/v1/app_settings?key=eq.case_mail&select=value`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
      const rows = r.ok ? await r.json() : null;
      const mode = rows && rows[0] && rows[0].value && rows[0].value.mode;
      if (!rows || mode === 'off') return res.status(200).json({ ok: false, stopped: true, error: rows ? '通知メールは止めています（送りません）' : '設定を読めないので送りません' });
    } catch (e) { return res.status(200).json({ ok: false, stopped: true, error: '設定を読めないので送りません: ' + (e.message || e) }); }
  }
  const cfg = smtpEnv();
  if (!cfg) return res.status(200).json({ ok: false, notConfigured: true, error: '会社のメールサーバーの設定（SMTP_HOST・SMTP_USER・SMTP_PASS）が Vercel にありません' });
  const connect = deps.connect || ((c) => nodeSmtpConn(c.host, c.port));
  const check = (req.query && req.query.check) || new URL(req.url || '/', 'http://x').searchParams.get('check');
  try {
    if (check) {
      await smtpSend(connect(cfg), { user: cfg.user, pass: cfg.pass }, null, true);
      return res.status(200).json({ ok: true, configured: true, from: cfg.from });
    }
    const b = req.body || {};
    const to = [].concat(b.to || []).map((x) => String(x).trim()).filter(Boolean);
    if (!to.length) return res.status(400).json({ ok: false, error: '宛先がありません' });
    // 送り主は会社ごと（2026-12-08）: GAS が from を渡す。菱熱のアドレスだけ（Gmail の「他のアドレス」に登録が要る）。無い・違う時は SMTP_FROM
    const want = String(b.from || '').trim().toLowerCase();
    const from = /^[^\s@]+@ryonetsu(-ai)?\.com$/.test(want) ? want : cfg.from;
    // 歯止め（2026-12-10）: 調べられない時は送らない（送りすぎるより、送れない方を選ぶ）
    if (!deps.skipBrake) {
      let hm, first;
      try {
        hm = await (deps.hourlyMax || hourlyMax)(to);
        if (hm.max < MAIL_HOURLY_CAP) first = await (deps.firstTimeToday || firstTimeToday)(mailSignature(to, b.subject || '', b.text || ''));
      } catch (e) { return res.status(200).json({ ok: false, stopped: true, error: '送った数を調べられないので送りません: ' + (e.message || e) }); }
      if (hm.max >= MAIL_HOURLY_CAP) return res.status(200).json({ ok: false, capped: true, error: `1時間に ${MAIL_HOURLY_CAP} 通を超えるので送りません（同じ人に送りすぎ）` });
      if (!first) return res.status(200).json({ ok: true, duplicate: true, messageId: '', from, note: '同じメールを今日もう送ったので、送っていません' });
    }
    const msg = buildMessage({ from, fromName: b.fromName || '菱熱工業', to, cc: b.cc || [], subject: b.subject || '', text: b.text || '', attachments: b.attachments || [] });
    const r = await smtpSend(connect(cfg), { user: cfg.user, pass: cfg.pass }, { from, recipients: msg.recipients, raw: msg.raw });
    return res.status(200).json({ ok: true, messageId: msg.messageId, from, accepted: r.accepted, rejected: r.rejected });
  } catch (e) {
    console.error('SMTP 送信エラー', e);
    return res.status(200).json({ ok: false, error: String(e.message || e), from: cfg.from });
  }
}
