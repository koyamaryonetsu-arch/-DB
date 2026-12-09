// 通知メールを会社のメールサーバー（SMTP）から送る（2026-12-02）
// GAS（CaseMail.gs）が「送る方法＝会社のメールサーバー」の時に呼ぶ。認証は x-flush-key = SUPABASE_SERVICE_ROLE_KEY（flush-notifications と同じ）
//   POST { to:[], cc:[], subject, text, fromName, from（送り主・菱熱のアドレスだけ。2026-12-08）, attachments:[{ filename, contentType, content(base64) }] } → { ok, messageId, from, accepted, rejected }
//   POST ?check=1 → ログインできるか確かめる（送らない）→ { ok, configured, from }
// 必須 ENV（値は小山さんが Vercel に入れる）: SMTP_HOST / SMTP_USER / SMTP_PASS。任意: SMTP_PORT（既定 587）・SMTP_FROM（既定 SMTP_USER）
// 設定が無い時は { ok:false, notConfigured:true } を返す（GAS は今まで通り Gmail で送る）
import { buildMessage } from '../lib/mail-mime.mjs';
import { smtpSend } from '../lib/smtp-client.mjs';
import { nodeSmtpConn } from '../lib/smtp-node.mjs';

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
    const msg = buildMessage({ from, fromName: b.fromName || '菱熱工業', to, cc: b.cc || [], subject: b.subject || '', text: b.text || '', attachments: b.attachments || [] });
    const r = await smtpSend(connect(cfg), { user: cfg.user, pass: cfg.pass }, { from, recipients: msg.recipients, raw: msg.raw });
    return res.status(200).json({ ok: true, messageId: msg.messageId, from, accepted: r.accepted, rejected: r.rejected });
  } catch (e) {
    console.error('SMTP 送信エラー', e);
    return res.status(200).json({ ok: false, error: String(e.message || e), from: cfg.from });
  }
}
