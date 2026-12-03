// 客先（劇場・本社）のログイン用アカウントを、菱熱が作る（2026-12-03 小山さん）
//   POST { action: 'status', emails: [...] } → { ok, users: { email: { exists, last_sign_in_at, created_at } } }
//   POST { action: 'create', emails: [...], password, overwrite } → { ok, results: [{ email, done: 'created'|'reset'|'skipped', why }] }
//     ・客先アカウント（customer_accounts）にあるアドレスだけ。パスワードは画面で菱熱が入れる（コード・記録には残さない）
//     ・もうあるアカウント: 劇場のアカウントは新しいパスワードにする／本社など（劇場なし）は overwrite の時だけ
//     ・劇場のアドレスは自分で新規登録できない（SETUP_ACCOUNT_INVITE.sql のしくみ）。ここで作る直前に account_create_allow に入れて通す
// 認証: Authorization: Bearer <Supabaseのユーザーaccess_token>（@ryonetsu.com だけ）
// 必須 ENV: SUPABASE_SERVICE_ROLE_KEY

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
    users.forEach((u) => { if (u.email) out[String(u.email).toLowerCase()] = { id: u.id, exists: true, last_sign_in_at: u.last_sign_in_at || null, created_at: u.created_at || null }; });
    if (users.length < 500) break;
  }
  return out;
}

export default async function handler(req, res, deps) {
  deps = deps || {};
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY 未設定' });
  const token = String(req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
  const me = token ? await (deps.user || ryonetsuUser)(token) : null;
  if (!me) return res.status(401).json({ error: '菱熱工業のアカウントだけが使えます' });
  const b = req.body || {};
  const emails = Array.from(new Set((Array.isArray(b.emails) ? b.emails : []).map((x) => String(x || '').trim().toLowerCase()).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)))).slice(0, 200);
  try {
    const users = await (deps.listUsers || listAuthUsers)();
    if (b.action === 'status') {
      const outU = {}; emails.forEach((e) => { const u = users[e]; outU[e] = u ? { exists: true, last_sign_in_at: u.last_sign_in_at, created_at: u.created_at } : { exists: false }; });
      return res.status(200).json({ ok: true, users: outU });
    }
    if (b.action !== 'create') return res.status(400).json({ error: 'action は status か create' });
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
