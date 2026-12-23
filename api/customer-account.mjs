// 客先（劇場・本社）のログイン用アカウントを、菱熱が作る（2026-12-03 小山さん）
//   POST { action: 'status', emails: [...] } → { ok, users: { email: { exists, last_sign_in_at, created_at } } }
//   POST { action: 'create', emails: [...], password, overwrite } → { ok, results: [{ email, done: 'created'|'reset'|'skipped', why }] }
//     ・客先アカウント（customer_accounts）にあるアドレスだけ。パスワードは画面で菱熱が入れる（コード・記録には残さない）
//     ・もうあるアカウント: 劇場のアカウントは新しいパスワードにする／本社など（劇場なし）は overwrite の時だけ
//     ・劇場のアドレスは自分で新規登録できない（SETUP_ACCOUNT_INVITE.sql のしくみ）。ここで作る直前に account_create_allow に入れて通す
//   POST { action: 'invite', emails: [...] } → 本社の人（劇場なし）に「パスワードを決めるリンク」入りの招待メールを、会社のメールサーバーから送る（2026-12-16）
//     ・まだアカウントが無い人は招待（invite）、もうある人はパスワードの決め直し（recovery）のリンク。リンクは記録しない
//   POST { action: 'setpw-link', email }（ログインしていなくても使える）→ ログイン画面の「パスワードを決める・忘れた方」
//     ・本社の人（劇場なし・通知だけでない）と菱熱の人だけに送る。1人1時間に3通まで。だれのアドレスか分からないよう、いつも同じ返事
// 認証: Authorization: Bearer <Supabaseのユーザーaccess_token>（@ryonetsu.com だけ。setpw-link は要らない）
// 必須 ENV: SUPABASE_SERVICE_ROLE_KEY。メールは SMTP_HOST / SMTP_USER / SMTP_PASS（任意 SMTP_PORT・SMTP_FROM・APP_URL）
import { buildMessage } from '../lib/mail-mime.mjs';
import { smtpSend } from '../lib/smtp-client.mjs';
import { nodeSmtpConn } from '../lib/smtp-node.mjs';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://hykjpadvbficiiuockhj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh5a2pwYWR2YmZpY2lpdW9ja2hqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNDUyMTYsImV4cCI6MjA5NTcyMTIxNn0.xrFZ7SChyYBKIyQbVzNq9vToEAQxG6zveUr9B2lRbYY';
const enc = encodeURIComponent;
const svcHeaders = (extra) => { const k = process.env.SUPABASE_SERVICE_ROLE_KEY; return Object.assign({ apikey: k, Authorization: `Bearer ${k}`, 'Content-Type': 'application/json' }, extra || {}); };

async function ryonetsuUser(token) {
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` } });
    if (!r.ok) return null;
    const u = await r.json();
    return u && u.id && /@ryonetsu\.com$/i.test(String(u.email || '')) ? u : null;
  } catch (e) { return null; }
}
export async function listAuthUsers() {
  const out = {};
  for (let page = 1; page <= 20; page++) {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?page=${page}&per_page=500`, { headers: svcHeaders() });
    if (!r.ok) throw new Error(`アカウントの一覧を読めない (${r.status})`);
    const j = await r.json();
    const users = Array.isArray(j) ? j : (j.users || []);
    users.forEach((u) => { if (u.email) out[String(u.email).toLowerCase()] = { id: u.id, exists: true, last_sign_in_at: u.last_sign_in_at || null, created_at: u.created_at || null,
      invited_at: u.invited_at || null, pw_set_at: (u.user_metadata && u.user_metadata.pw_set_at) || null, via: (u.app_metadata && u.app_metadata.via) || '' }; });
    if (users.length < 500) break;
  }
  return out;
}

// ===== パスワードを決めるメール（招待・出し直し。2026-12-16） =====
async function sbRest(path, opt) {
  const o = opt || {};
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { method: o.method || 'GET', headers: svcHeaders(o.headers), body: o.body });
  if (!r.ok) throw new Error(`Supabase ${r.status}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
function smtpCfg() {
  const env = process.env;
  const host = (env.SMTP_HOST || '').trim(), user = (env.SMTP_USER || '').trim(), pass = env.SMTP_PASS || '';
  if (!host || !user || !pass) return null;
  return { host, port: Number(env.SMTP_PORT || 587), user, pass, from: (env.SMTP_FROM || user).trim().toLowerCase() };
}
const SENDER_DEFAULT = { 'TOHOシネマズ': 'tc-hvac-desk@ryonetsu.com' };
async function senderOf(company, cfg) {
  let want = SENDER_DEFAULT[company] || '';
  try { const r = await sbRest(`app_settings?key=eq.company_mail&select=value`); const v = r && r[0] && r[0].value; if (v && v[company] && v[company].sender) want = String(v[company].sender); } catch (e) {}
  want = String(want || '').trim().toLowerCase();
  return /^[^\s@]+@ryonetsu(-ai)?\.com$/.test(want) ? want : cfg.from;
}
export function appUrl(req) { return String(process.env.APP_URL || ('https://' + (req.headers['x-forwarded-host'] || req.headers.host || 'cinema-cases.vercel.app'))).replace(/\/+$/, ''); }
// 劇場・通知だけのアドレスは、菱熱が作る印（10分だけ有効）が無いとアカウントを作れない（SETUP_ADDRESS_BOOK.sql のしくみ）。招待で作る直前に入れる（2026-12-16）
async function allowCreate(deps, email) {
  if (deps.allow) return deps.allow(email);
  await fetch(`${SUPABASE_URL}/rest/v1/account_create_allow?on_conflict=email`, { method: 'POST', headers: svcHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify({ email, created_at: new Date().toISOString() }) });
}
async function genLink(email, exists, redirect) {
  const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/generate_link`, { method: 'POST', headers: svcHeaders(), body: JSON.stringify({ type: exists ? 'recovery' : 'invite', email, redirect_to: redirect }) });
  let j = {}; try { j = await r.json(); } catch (e) { j = {}; }
  if (!r.ok) throw new Error(`リンクを作れない (${r.status}${j.msg || j.message ? '：' + (j.msg || j.message) : ''})`);
  const link = j.action_link || (j.properties && j.properties.action_link) || '';
  if (!link) throw new Error('リンクを作れない（返事にリンクが無い）');
  return link;
}
export function pwMailText(kind, a, link, app) {
  const who = [a.company || '', a.person ? a.person + ' 様' : 'ご担当者様'].filter(Boolean).join(' ');
  const head = kind === 'invite'
    ? ['空調などの設備の案件の進み具合をご覧いただける「空調サポートリスト」に、ご招待いたします。', '', '下のリンクを開いて、ご自分のパスワードを決めてください。決めたあとは、そのままアプリをお使いいただけます。']
    : ['空調サポートリストの「パスワードを決める」のご依頼を受け付けました。', '', '下のリンクを開いて、パスワードを決めてください（今のパスワードは使えなくなります）。'];
  return {
    subject: kind === 'invite' ? '【菱熱工業】空調サポートリストへのご招待（パスワードを決めてください）' : '【菱熱工業】空調サポートリスト パスワードを決めるリンク',
    text: [who, '', 'いつもお世話になっております。菱熱工業株式会社です。'].concat(head, [link,
      '（このリンクは1時間だけ有効です。切れていた時は、アプリのログイン画面の「パスワードを決める・忘れた方」から、もう一度お送りできます）', '',
      '■ アプリの URL', app + '/', '■ ログインのメールアドレス', a.email, '',
      kind === 'invite' ? 'ご不明な点は、このメールにそのままご返信ください。' : 'お心当たりが無い時は、このメールは捨ててください（パスワードは変わりません）。', '', '菱熱工業株式会社']).join('\n')
  };
}
async function sendPwMail(deps, kind, a, link, app) {
  const m = pwMailText(kind, a, link, app);
  if (deps.sendMail) return deps.sendMail({ to: a.email, subject: m.subject, text: m.text, company: a.company });
  const cfg = smtpCfg();
  if (!cfg) throw new Error('会社のメールサーバーの設定（SMTP_HOST・SMTP_USER・SMTP_PASS）が Vercel にありません');
  const from = await senderOf(a.company || '', cfg);
  const msg = buildMessage({ from, fromName: '菱熱工業', to: [a.email], cc: [], subject: m.subject, text: m.text, attachments: [] });
  return smtpSend(nodeSmtpConn(cfg.host, cfg.port), { user: cfg.user, pass: cfg.pass }, { from, recipients: msg.recipients, raw: msg.raw });
}
async function logPwMail(deps, row) {
  if (deps.log) return deps.log(row);
  const body = Object.assign({ theater: '', sent_at: new Date().toISOString() }, row);
  try { await sbRest('account_mail_queue', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(body) }); }
  catch (e) { const b2 = Object.assign({}, body); delete b2.kind; try { await sbRest('account_mail_queue', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(b2) }); } catch (e2) {} }   // kind の列がまだ（SETUP_LOGIN_INVITE.sql の前）
}
async function mailLogs(deps, emails) {
  if (deps.logs) return deps.logs(emails);
  if (!emails.length) return [];
  const q = `email=in.(${emails.map((e) => enc('"' + e + '"')).join(',')})&order=created_at.desc&limit=2000`;
  try { return (await sbRest(`account_mail_queue?select=email,kind,created_at,sent_at,note&${q}`)) || []; }
  catch (e) { try { return (await sbRest(`account_mail_queue?select=email,created_at,sent_at,note&${q}`)) || []; } catch (e2) { return []; } }
}
const isInviteLog = (l) => l.kind === 'invite' || l.kind === 'setpw' || /招待|パスワードを決める/.test(String(l.note || ''));
async function accountsOf(deps, emails) {
  if (deps.accounts) return deps.accounts(emails);
  const acc = await sbRest(`customer_accounts?select=email,company,theater,person,notify_only&email=in.(${emails.map((e) => enc('"' + e + '"')).join(',')})`);
  const out = {}; (Array.isArray(acc) ? acc : []).forEach((a) => { out[String(a.email).toLowerCase()] = a; }); return out;
}
// ログイン画面の「パスワードを決める・忘れた方」（ログインしていない人も使う）
async function setpwLink(req, res, deps, b) {
  const same = { ok: true, message: '登録されている本社・菱熱工業のアドレスなら、パスワードを決めるメールを送りました（数分で届きます）。劇場のアドレスは共通のパスワードです。菱熱工業にお問い合わせください。' };
  const e = String(b.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return res.status(400).json({ error: 'メールアドレスを入れてください' });
  try {
    const users = await (deps.listUsers || listAuthUsers)();
    const u = users[e];
    const a = (await accountsOf(deps, [e]))[e];
    const isRyo = /@ryonetsu(-ai)?\.com$/.test(e);
    const ok = isRyo ? !!u : !!(a && !String(a.theater || '').trim() && (!a.notify_only || u));
    if (!ok) return res.status(200).json(same);
    const hour = new Date(Date.now() - 3600e3).toISOString();
    const recent = (await mailLogs(deps, [e])).filter((l) => l.kind === 'setpw' && String(l.created_at) > hour).length;
    if (recent >= 3) return res.status(200).json(same);
    const app = appUrl(req);
    const link = await genLink(e, !!u, app + '/');
    const who = a || { email: e, company: '', person: '' };
    await sendPwMail(deps, 'setpw', Object.assign({}, who, { email: e }), link, app);
    await logPwMail(deps, { email: e, company: (a && a.company) || '', created_by: '本人（ログイン画面）', kind: 'setpw', note: 'パスワードを決めるリンクを送った（本人がログイン画面から）' });
    return res.status(200).json(same);
  } catch (err) {
    console.error('setpw-link', err.message);
    return res.status(200).json(same);
  }
}

export default async function handler(req, res, deps) {
  deps = deps || {};
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY 未設定' });
  if ((req.body || {}).action === 'setpw-link') return setpwLink(req, res, deps, req.body || {});
  const token = String(req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
  const me = token ? await (deps.user || ryonetsuUser)(token) : null;
  if (!me) return res.status(401).json({ error: '菱熱工業のアカウントだけが使えます' });
  const b = req.body || {};
  const emails = Array.from(new Set((Array.isArray(b.emails) ? b.emails : []).map((x) => String(x || '').trim().toLowerCase()).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)))).slice(0, 200);
  try {
    const users = await (deps.listUsers || listAuthUsers)();
    if (b.action === 'status') {
      const logs = await mailLogs(deps, emails);
      const outU = {}; emails.forEach((e) => {
        const u = users[e];
        const inv = logs.find((l) => String(l.email).toLowerCase() === e && isInviteLog(l));
        const guide = logs.find((l) => String(l.email).toLowerCase() === e && !isInviteLog(l) && l.sent_at);
        const invitedAt = (inv && inv.created_at) || (u && u.invited_at) || null;
        // パスワードを決めた: 招待のリンクから決めた（pw_set_at）・菱熱が作った・自分で新規登録した（招待していない）
        const pwSet = !!(u && (u.pw_set_at || u.via === 'ryonetsu' || (!u.invited_at && !inv)));
        outU[e] = u ? { exists: true, last_sign_in_at: u.last_sign_in_at, created_at: u.created_at, invited_at: invitedAt, guide_at: guide ? guide.sent_at : null, pw_set: pwSet, pw_set_at: u.pw_set_at || null }
          : { exists: false, invited_at: invitedAt, guide_at: guide ? guide.sent_at : null, pw_set: false };
      });
      return res.status(200).json({ ok: true, users: outU });
    }
    if (b.action === 'invite') {
      if (!emails.length) return res.status(400).json({ error: 'アドレスがありません' });
      const accOf = await accountsOf(deps, emails);
      const app = appUrl(req);
      const results = [];
      for (const e of emails) {
        const a = accOf[e];
        if (!a) { results.push({ email: e, done: 'skipped', why: '客先アカウントにないアドレス' }); continue; }
        if (String(a.theater || '').trim()) { results.push({ email: e, done: 'skipped', why: '劇場のアドレスは共通のパスワード（🔑 で作る）' }); continue; }
        try {
          if (!users[e]) await allowCreate(deps, e);   // まだアカウントが無い人（通知だけの人など）は、作る印を入れてから
          const link = await genLink(e, !!users[e], app + '/');
          await sendPwMail(deps, 'invite', Object.assign({}, a, { email: e }), link, app);
          await logPwMail(deps, { email: e, company: a.company || '', created_by: String(me.email || ''), kind: 'invite', note: '招待メール（パスワードを決めるリンク）を送った' });
          results.push({ email: e, done: 'sent' });
        } catch (err) { results.push({ email: e, done: 'skipped', why: String(err.message || err) }); }
      }
      return res.status(200).json({ ok: true, results });
    }
    if (b.action !== 'create') return res.status(400).json({ error: 'action は status・create・invite のどれか' });
    const pw = String(b.password || '');
    if (pw.length < 6) return res.status(400).json({ error: 'パスワードは6文字以上にしてください' });
    if (!emails.length) return res.status(400).json({ error: 'アドレスがありません' });
    // 客先アカウントにあるアドレスだけ
    const acc = await (await fetch(`${SUPABASE_URL}/rest/v1/customer_accounts?select=email,theater&email=in.(${emails.map((e) => enc('"' + e + '"')).join(',')})`, { headers: svcHeaders() })).json();
    const accOf = {}; (Array.isArray(acc) ? acc : []).forEach((a) => { accOf[String(a.email).toLowerCase()] = a; });
    const results = [];
    for (const e of emails) {
      const a = accOf[e];
      if (!a) { results.push({ email: e, done: 'skipped', why: '客先アカウントにないアドレス' }); continue; }
      const isTheater = !!String(a.theater || '').trim();
      const u = users[e];
      if (u) {
        if (!isTheater && !b.overwrite) { results.push({ email: e, done: 'skipped', why: '本社などのアカウントは、もう本人が登録している（パスワードは変えない）' }); continue; }
        const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${enc(u.id)}`, { method: 'PUT', headers: svcHeaders(), body: JSON.stringify({ password: pw, email_confirm: true }) });
        results.push(r.ok ? { email: e, done: 'reset' } : { email: e, done: 'skipped', why: `パスワードを変えられない (${r.status})` });
        continue;
      }
      // 劇場のアドレスは自分で登録できないしくみなので、作る直前に「菱熱が作る」印を入れる
      await fetch(`${SUPABASE_URL}/rest/v1/account_create_allow?on_conflict=email`, { method: 'POST', headers: svcHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify({ email: e, created_at: new Date().toISOString(), created_by: String(me.email || '') }) });
      const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, { method: 'POST', headers: svcHeaders(), body: JSON.stringify({ email: e, password: pw, email_confirm: true, app_metadata: { via: 'ryonetsu' } }) });
      let why = ''; if (!r.ok) { try { why = (await r.json()).msg || ''; } catch (x) { why = ''; } }
      results.push(r.ok ? { email: e, done: 'created' } : { email: e, done: 'skipped', why: `作れない (${r.status}${why ? '：' + why : ''})` });
    }
    return res.status(200).json({ ok: true, results });
  } catch (e) {
    console.error('customer-account', e.message);
    return res.status(500).json({ error: String(e.message || e) });
  }
}
